// Server-only. All providers expose an OpenAI-compatible chat completions API.
// Tried in order Groq, OpenRouter, NVIDIA; the next takes over if one fails.

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface CompletionParams {
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
  response_format?: { type: "json_object" };
}

// Stay under the routes' 60s maxDuration, leaving room for the fallback.
const TOTAL_TIMEOUT_MS = 55_000;
const FIRST_TIMEOUT_MS = 35_000;

function providers() {
  return [
    {
      name: "Groq",
      url: "https://api.groq.com/openai/v1/chat/completions",
      key: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      // gpt-oss always reasons, and reasoning counts against max_tokens: add room,
      // but stay low enough for the free tier's 8,000 tokens per minute.
      extra: (p: CompletionParams) => ({
        reasoning_effort: "low",
        include_reasoning: false,
        max_tokens: Math.min((p.max_tokens ?? 1500) + 800, 4000),
      }),
    },
    {
      name: "OpenRouter",
      url: "https://openrouter.ai/api/v1/chat/completions",
      key: process.env.OPENROUTER_API_KEY,
      model: process.env.OPENROUTER_MODEL || "nvidia/nemotron-3.5-super-vl:free",
      // Reasoning would eat the max_tokens budget and slow every request.
      extra: () => ({ reasoning: { enabled: false } }),
    },
    {
      name: "NVIDIA",
      url: "https://integrate.api.nvidia.com/v1/chat/completions",
      key: process.env.NVIDIA_API_KEY,
      model: process.env.NVIDIA_MODEL || "moonshotai/kimi-k3.1-pro",
      extra: () => ({ reasoning_effort: "low", stream: false }),
    },
  ].filter((p) => p.key);
}

/** Message is safe to show to users. */
export class AiError extends Error {}

export function isAiConfigured(): boolean {
  return providers().length > 0;
}

// The providers' strict JSON mode is not used: on the Nemotron model it returned
// mangled objects every time. Ask in plain words and extract the object instead.
const JSON_ONLY: ChatMessage = {
  role: "system",
  content: "Reply with one valid JSON object only: no markdown, no text before or after it.",
};

/** Strip code fences / chatter around a JSON object; throws if none is valid. */
function extractJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  const json = text.slice(start, end + 1);
  JSON.parse(json);
  return json;
}

export async function createCompletion(params: CompletionParams) {
  const available = providers();
  if (!available.length) throw new Error("No AI provider key is configured");

  const deadline = Date.now() + TOTAL_TIMEOUT_MS;
  const failures: string[] = [];
  const retried = new Set<string>();

  for (let i = 0; i < available.length; i++) {
    const provider = available[i];
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    const timeout = i < available.length - 1 ? Math.min(FIRST_TIMEOUT_MS, remaining) : remaining;

    try {
      const res = await fetch(provider.url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${provider.key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: provider.model,
          messages: params.response_format ? [JSON_ONLY, ...params.messages] : params.messages,
          temperature: params.temperature,
          max_tokens: params.max_tokens,
          ...provider.extra(params),
        }),
        signal: AbortSignal.timeout(timeout),
        cache: "no-store",
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);

      const body = await res.json();
      let content: string = body.choices?.[0]?.message?.content?.trim() ?? "";
      if (!content) throw new Error(body.error?.message ?? "empty response");
      if (params.response_format) content = extractJson(content);

      return { choices: [{ message: { content } }] };
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      console.error(`[ai] ${provider.name} (${provider.model}) failed:`, reason);
      failures.push(`${provider.name}: ${reason}`);
      // Malformed JSON is usually a one-off: ask the same provider once more.
      if (error instanceof SyntaxError && !retried.has(provider.name)) {
        retried.add(provider.name);
        i--;
      }
    }
  }

  // Some routes show this message to users; provider details stay in the server log.
  throw new AiError(
    failures.every((f) => /per[- ]day/.test(f))
      ? "The daily AI limit has been reached. Please try again tomorrow."
      : "The AI service is unavailable right now. Please try again in a moment."
  );
}
