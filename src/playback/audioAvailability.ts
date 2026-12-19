import { recordedIds } from '../data/recordings';
import { AUDIO_STAGE_STARTS } from '../data/audioTimings';
import type { DisciplineId, TermEntry } from '../types';
import type { AudioAvailability } from './types';

/**
 * Synchronous set of verified recorded term IDs backed by exact forced-alignment timestamps.
 * Never infers per-term availability from discipline-level presence.
 */
export const RECORDED_TERM_IDS: ReadonlySet<string> = new Set([...recordedIds, ...Object.keys(AUDIO_STAGE_STARTS)]);

/**
 * Disciplines observed in the audio manifest (kept for legacy UI badges only;
 * per-term playback decisions MUST use `isTermRecorded` / `getTermAudioAvailability`).
 */
export const MANIFEST_READY_DISCIPLINES = new Set<DisciplineId>();

const manifestAudioUrls = new Set<string>();
const manifestTermIds = new Set<string>();
const missingAudioCache = new Set<string>();
const missingTermIds = new Set<string>();

let manifestHydratePromise: Promise<void> | null = null;

interface AudioManifestV1 {
  files?: string[];
}

interface AudioManifestV2 {
  files?: string[];
  recordedTermIds?: string[];
  entries?: Array<{ id?: string; audioUrl?: string }>;
  terms?: Record<string, { audioUrl?: string; url?: string } | string>;
}

function extractTermIdFromAudioUrl(url: string): string | null {
  if (/\.title\.mp3$/i.test(url)) return null;
  const match = /\/([^/?#]+)\.mp3(?:[?#].*)?$/i.exec(url);
  return match?.[1] ?? null;
}

function extractDisciplineFromAudioUrl(url: string): DisciplineId | null {
  const match = /^\/audio\/([^/]+)\//.exec(url);
  return (match?.[1] as DisciplineId | undefined) ?? null;
}

function ingestAudioFileUrl(url: string): void {
  if (!url) return;
  manifestAudioUrls.add(url);
  const disc = extractDisciplineFromAudioUrl(url);
  if (disc) MANIFEST_READY_DISCIPLINES.add(disc);
  const termId = extractTermIdFromAudioUrl(url);
  if (termId) manifestTermIds.add(termId);
}

function ingestManifestPayload(data: AudioManifestV1 & AudioManifestV2): void {
  if (Array.isArray(data.files)) {
    for (const f of data.files) {
      if (typeof f === 'string') ingestAudioFileUrl(f);
    }
  }
  if (Array.isArray(data.recordedTermIds)) {
    for (const id of data.recordedTermIds) {
      if (typeof id === 'string' && id) manifestTermIds.add(id);
    }
  }
  if (Array.isArray(data.entries)) {
    for (const entry of data.entries) {
      if (entry?.id) manifestTermIds.add(entry.id);
      if (entry?.audioUrl) ingestAudioFileUrl(entry.audioUrl);
    }
  }
  if (data.terms && typeof data.terms === 'object') {
    for (const [id, value] of Object.entries(data.terms)) {
      if (!id) continue;
      manifestTermIds.add(id);
      if (typeof value === 'string') {
        ingestAudioFileUrl(value);
      } else if (value && typeof value === 'object') {
        const url = value.audioUrl ?? value.url;
        if (typeof url === 'string') ingestAudioFileUrl(url);
      }
    }
  }
}

async function fetchManifestJson(url: string): Promise<(AudioManifestV1 & AudioManifestV2) | null> {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as (AudioManifestV1 & AudioManifestV2) | null;
    return data && typeof data === 'object' ? data : null;
  } catch {
    return null;
  }
}

/**
 * Asynchronously hydrates recorded audio manifest from `/audio/manifest-v2.json`,
 * falling back to `/audio/manifest.json` with `cache: 'no-store'`.
 */
export function hydrateAudioManifestOnce(): Promise<void> {
  if (manifestHydratePromise) return manifestHydratePromise;
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    manifestHydratePromise = Promise.resolve();
    return manifestHydratePromise;
  }
  manifestHydratePromise = fetchManifestJson('/audio/manifest-v2.json')
    .then(async (v2) => {
      if (v2) {
        ingestManifestPayload(v2);
        return;
      }
      const v1 = await fetchManifestJson('/audio/manifest.json');
      if (v1) ingestManifestPayload(v1);
    })
    .catch(() => {});
  return manifestHydratePromise;
}

if (typeof window !== 'undefined' && typeof fetch === 'function') {
  void hydrateAudioManifestOnce();
}

export function markAudioUrlMissing(url: string): void {
  if (!url) return;
  missingAudioCache.add(url);
  const termId = extractTermIdFromAudioUrl(url);
  if (termId) missingTermIds.add(termId);
}

export function isAudioUrlMissing(url: string): boolean {
  return missingAudioCache.has(url);
}

// An explicit retry can recover a transient offline/404 failure. Keep unrelated failures cached.
export function forgetMissingAudioUrl(url: string): void {
  if (!missingAudioCache.delete(url)) return;
  const id = extractTermIdFromAudioUrl(url);
  if (id && !Array.from(missingAudioCache).some((item) => extractTermIdFromAudioUrl(item) === id)) {
    missingTermIds.delete(id);
  }
}

export function resetMissingAudioCache(): void {
  missingAudioCache.clear();
  missingTermIds.clear();
}

export function isTermRecorded(termId: string, audioUrl?: string): boolean {
  if (audioUrl && missingAudioCache.has(audioUrl)) return false;
  if (!audioUrl && missingTermIds.has(termId)) return false;
  if (RECORDED_TERM_IDS.has(termId)) return true;
  if (manifestTermIds.has(termId)) return true;
  if (audioUrl && manifestAudioUrls.has(audioUrl)) return true;
  return false;
}

export function isWebSpeechAvailable(): boolean {
  if (import.meta.env.MODE === 'reader') return false;
  if (typeof window === 'undefined') return false;
  const win = window as Window & {
    speechSynthesis?: SpeechSynthesis;
    SpeechSynthesisUtterance?: typeof SpeechSynthesisUtterance;
  };
  const synth = win.speechSynthesis;
  if (!synth || typeof synth.speak !== 'function') return false;
  const hasUtter =
    typeof globalThis.SpeechSynthesisUtterance === 'function' ||
    typeof win.SpeechSynthesisUtterance === 'function';
  return hasUtter;
}

export function getTermAudioAvailability(
  term: Pick<TermEntry, 'id' | 'audioUrl'>
): AudioAvailability {
  if (isTermRecorded(term.id, term.audioUrl)) return 'recorded';
  if (isWebSpeechAvailable()) return 'speech-only';
  return 'text-only';
}
