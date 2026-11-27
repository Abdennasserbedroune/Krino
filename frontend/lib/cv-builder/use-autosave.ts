"use client";

import { useEffect, useRef, useCallback } from "react";
import { useCvBuilderStore } from "./store";
import type { CvDraft } from "./types";

const DEBOUNCE_MS = 900;

const saveRequest = (d: CvDraft) => ({
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    title: d.title,
    data: d.data,
    design: d.design,
    section_order: d.sectionOrder,
  }),
});

export function useAutosave() {
  const draft = useCvBuilderStore((s) => s.draft);
  const isDirty = useCvBuilderStore((s) => s.isDirty);
  const markSaved = useCvBuilderStore((s) => s.markSaved);
  const setIsSaving = useCvBuilderStore((s) => s.setIsSaving);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = useCallback(async () => {
    const d = useCvBuilderStore.getState().draft;
    if (!d?.id) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/cv-builder/drafts/${d.id}`, saveRequest(d));
      if (!res.ok) throw new Error(`save failed (${res.status})`);
      // Edits made while saving are still unsaved; the next run picks them up.
      if (useCvBuilderStore.getState().draft === d) markSaved();
      else setIsSaving(false);
    } catch (err) {
      console.error("[autosave] failed:", err);
      setIsSaving(false);
    }
  }, [markSaved, setIsSaving]);

  useEffect(() => {
    if (!isDirty) return;
    timerRef.current = setTimeout(persist, DEBOUNCE_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isDirty, persist, draft]);

  // Leaving the editor or closing the tab inside the debounce window still saves.
  useEffect(() => {
    const flush = () => {
      const { isDirty, draft } = useCvBuilderStore.getState();
      if (isDirty && draft?.id) {
        void fetch(`/api/cv-builder/drafts/${draft.id}`, { ...saveRequest(draft), keepalive: true });
      }
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);
}
