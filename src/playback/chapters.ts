import type { TermEntry } from '../types';
import type { UsePlaybackSessionOptions } from './types';

export interface Chapter {
  key: string;
  termId: string;
  revision: string;
  url: string;
  sha256: string;
  start: number;
  end: number;
}

export interface ChapterSource {
  url: string;
  chapters: Chapter[];
}

export const playbackKey = (term: TermEntry) => term.episode?.episodeId ?? term.id;
export const revisionOf = (term: TermEntry) => term.episode?.revision ?? term.recording?.revision ?? '1.0.0';

function matches(c: Chapter | undefined, term?: TermEntry | null) {
  if (!term || !c) return !term && !c;
  return c.key === playbackKey(term) && c.termId === term.id &&
    c.url === term.audioUrl && c.revision === revisionOf(term) &&
    (!term.episode || (c.sha256 === term.episode.sha256 &&
      Math.abs(c.end - c.start - term.episode.duration) < 0.2));
}

// A changed queue or recording can never inherit an offset from a different cut.
export function selectChapter(source: ChapterSource | null, opts: UsePlaybackSessionOptions) {
  const { term, nextTerm, chapterOrder } = opts;
  if (!source || !term || !chapterOrder || opts.allowChapters === false || opts.loopMode === 'single') return null;
  const { chapters } = source;
  const index = chapterOrder.indexOf(playbackKey(term));
  if (index < 0 || chapters.length !== chapterOrder.length ||
      chapters.some((c, i) => c.key !== chapterOrder[i]) ||
      !matches(chapters[index], term) || !matches(chapters[index + 1], nextTerm)) return null;
  return chapters[index];
}

export function requestedTransport() {
  const mode = typeof location !== 'undefined' && new URLSearchParams(location.search).get('transport');
  return mode === 'blob' || mode === 'merged' ? mode : null;
}

export async function loadChapters(mode: 'blob' | 'merged', opts: UsePlaybackSessionOptions,
  signal: AbortSignal): Promise<ChapterSource> {
  const res = await fetch('/m1b-chapters/index.json', { signal, cache: 'no-store' });
  if (!res.ok) throw new Error('Missing chapter index');
  const index: ChapterSource & { version: number; sha256: string; bytes: number } = await res.json();
  if (index.version !== 1 || !/^[a-f0-9]{64}$/.test(index.sha256) ||
      index.url !== '/m1b-chapters/' + index.sha256.slice(0, 16) + '.mp3' ||
      !Array.isArray(index.chapters) || index.chapters.some((c, i, a) =>
        c.start !== (i ? a[i - 1].end : 0) || !Number.isFinite(c.end) || c.end <= c.start) ||
      !selectChapter(index, opts)) throw new Error('Incompatible chapter index');
  if (mode === 'merged') return index;
  const response = await fetch(index.url, { signal });
  if (!response.ok) throw new Error('Missing chapter audio');
  const blob = await response.blob();
  if (blob.size !== index.bytes) throw new Error('Truncated chapter audio');
  if (globalThis.crypto?.subtle) {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()));
    if (Array.from(digest, n => n.toString(16).padStart(2, '0')).join('') !== index.sha256)
      throw new Error('Mismatched chapter audio');
  }
  signal.throwIfAborted();
  return { chapters: index.chapters, url: URL.createObjectURL(blob) };
}
