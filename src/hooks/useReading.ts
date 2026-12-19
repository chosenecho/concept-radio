import { useEffect, useState } from 'react';
import { loadReadings, type Readings } from '../data/reading';
import { readingFiles } from '../data/terms';
import type { TermEntry } from '../types';

export function useReading(term: TermEntry | null | undefined, active: boolean) {
  const url = active && term && !term.episode ? readingFiles[term.discipline] : undefined;
  const id = term?.id;
  const [result, setResult] = useState<{ url: string; data?: Readings }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!url) return;
    let current = true;
    loadReadings(url, id).then(
      data => { if (current) setResult({ url, data }); },
      () => { if (current) setResult({ url }); },
    );
    return () => { current = false; };
  }, [url, id, attempt]);

  const pending = Boolean(url && result?.url !== url);
  const notes = url && term && result?.url === url ? result.data?.[term.id] : undefined;
  return {
    notes, pending, failed: Boolean(url && !pending && !notes),
    retry: () => { setResult(undefined); setAttempt(n => n + 1); },
  };
}
