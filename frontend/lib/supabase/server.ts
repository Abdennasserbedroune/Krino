import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Server-side Supabase client for Route Handlers and Server Components.
 * Reads/writes the session from HTTP-only cookies — never localStorage.
 *
 * Two usage patterns supported:
 *
 * 1. Async factory (new code — preferred):
 *    import { createSupabaseServerClient } from '@/lib/supabase/server'
 *    const supabase = await createSupabaseServerClient()
 *
 * 2. Named createClient export (matches pattern used by existing API routes):
 *    import { createClient } from '@/lib/supabase/server'
 *    const supabase = await createClient()
 *
 * Both patterns produce a correctly cookie-backed server client.
 */
export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    throw new Error(
      '[Pathwise] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. ' +
      'Add them to your .env.local and Vercel environment variables.'
    )
  }

  const cookieStore = await cookies()

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // Called from a Server Component — safe to ignore.
          // Middleware will refresh the session cookie.
        }
      },
    },
  })
}

/**
 * Alias kept for the `createClient()` import pattern used by API routes.
 * Must be awaited: cookies() is async in Next.js 15+.
 */
export async function createClient() {
  return createSupabaseServerClient()
}
