import type { DisciplineId, DisciplineMeta, TermEntry } from '../types';
import { disciplines } from './content';
import { allTerms } from './terms';
export { allTerms, disciplines };

export const DISCIPLINE_CATEGORIES: DisciplineMeta['category'][] = [
  '工程与硬件',
  '数理与自然',
  '商业与法政',
  '人文与认知',
];

// === O(1) Pre-Indexed Lookups ===
const _disciplineById = new Map<DisciplineId, DisciplineMeta>();
for (let i = 0; i < disciplines.length; i++) {
  const meta = disciplines[i];
  _disciplineById.set(meta.id, meta);
}
export const disciplineByIdMap: ReadonlyMap<DisciplineId, DisciplineMeta> = _disciplineById;

const _termById = new Map<string, TermEntry>();
const _termsByDiscipline = new Map<DisciplineId, TermEntry[]>();
for (let i = 0; i < allTerms.length; i++) {
  const term = allTerms[i];
  _termById.set(term.id, term);
  let bucket = _termsByDiscipline.get(term.discipline);
  if (!bucket) {
    bucket = [];
    _termsByDiscipline.set(term.discipline, bucket);
  }
  bucket.push(term);
}

export const termByIdMap: ReadonlyMap<string, TermEntry> = _termById;
export const termsByDisciplineMap: ReadonlyMap<DisciplineId, readonly TermEntry[]> =
  _termsByDiscipline;

const EMPTY_TERMS: TermEntry[] = [];

export function getTermsByDiscipline(id: DisciplineId): TermEntry[] {
  return _termsByDiscipline.get(id) ?? EMPTY_TERMS;
}

export function getTermById(id: string): TermEntry | undefined {
  return _termById.get(id);
}

export function getDisciplineMeta(id: DisciplineId): DisciplineMeta | undefined {
  return _disciplineById.get(id);
}

// Index only on the first non-empty search. Starting playback does not need it.
function buildSearchIndex() {
  const searchBlobs: string[] = new Array(allTerms.length);
  const charIndex = new Map<string, number[]>();
  const bigramIndex = new Map<string, number[]>();

  for (let i = 0; i < allTerms.length; i++) {
    const t = allTerms[i];
    const blob = `${t.term}\0${t.enTerm}\0${t.tagline}`.toLowerCase();
    searchBlobs[i] = blob;

    const seenChars = new Set<string>();
    const seenBigrams = new Set<string>();
    for (let k = 0; k < blob.length; k++) {
      const c = blob[k];
      if (c === '\0') continue;
      if (!seenChars.has(c)) {
        seenChars.add(c);
        let list = charIndex.get(c);
        if (!list) {
          list = [];
          charIndex.set(c, list);
        }
        list.push(i);
      }
      if (k + 1 < blob.length && blob[k + 1] !== '\0') {
        const bg = blob.slice(k, k + 2);
        if (!seenBigrams.has(bg)) {
          seenBigrams.add(bg);
          let list = bigramIndex.get(bg);
          if (!list) {
            list = [];
            bigramIndex.set(bg, list);
          }
          list.push(i);
        }
      }
    }
  }
  return { searchBlobs, charIndex, bigramIndex };
}

let searchIndex: ReturnType<typeof buildSearchIndex> | undefined;
const SEARCH_CACHE_LIMIT = 128;
const searchCache = new Map<string, readonly TermEntry[]>();

function cacheSearchResult(key: string, value: readonly TermEntry[]): readonly TermEntry[] {
  if (searchCache.size >= SEARCH_CACHE_LIMIT) {
    const oldest = searchCache.keys().next().value;
    if (oldest !== undefined) searchCache.delete(oldest);
  }
  searchCache.set(key, value);
  return value;
}

export function searchTerms(query: string): readonly TermEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return allTerms;

  const cached = searchCache.get(q);
  if (cached) return cached;

  if (q.includes('\0')) return cacheSearchResult(q, EMPTY_TERMS);

  const { searchBlobs, charIndex, bigramIndex } = searchIndex ??= buildSearchIndex();
  if (q.length === 1) {
    const indices = charIndex.get(q);
    if (!indices) return cacheSearchResult(q, EMPTY_TERMS);
    const out: TermEntry[] = new Array(indices.length);
    for (let i = 0; i < indices.length; i++) out[i] = allTerms[indices[i]];
    return cacheSearchResult(q, out);
  }

  let candidates = bigramIndex.get(q.slice(0, 2));
  if (!candidates) return cacheSearchResult(q, EMPTY_TERMS);

  if (q.length === 2) {
    const out: TermEntry[] = new Array(candidates.length);
    for (let i = 0; i < candidates.length; i++) out[i] = allTerms[candidates[i]];
    return cacheSearchResult(q, out);
  }

  // Pick the rarest bigram among start, middle, and end to minimize scans
  const endCandidates = bigramIndex.get(q.slice(q.length - 2));
  if (!endCandidates) return cacheSearchResult(q, EMPTY_TERMS);
  if (endCandidates.length < candidates.length) candidates = endCandidates;

  if (q.length >= 4) {
    const mid = q.length >> 1;
    const midCandidates = bigramIndex.get(q.slice(mid - 1, mid + 1));
    if (!midCandidates) return cacheSearchResult(q, EMPTY_TERMS);
    if (midCandidates.length < candidates.length) candidates = midCandidates;
  }

  const out: TermEntry[] = [];
  for (let i = 0; i < candidates.length; i++) {
    const idx = candidates[i];
    if (searchBlobs[idx].includes(q)) {
      out.push(allTerms[idx]);
    }
  }
  return cacheSearchResult(q, out);
}

// === O(M) Single-Pass Mastery Aggregators ===
export function countMasteredByDiscipline(
  masteredIds: readonly string[],
): ReadonlyMap<DisciplineId, number> {
  const counts = new Map<DisciplineId, number>();
  const seen = new Set<string>();
  for (let i = 0; i < masteredIds.length; i++) {
    const id = masteredIds[i];
    if (seen.has(id)) continue;
    seen.add(id);
    const term = _termById.get(id);
    if (term) {
      counts.set(term.discipline, (counts.get(term.discipline) ?? 0) + 1);
    }
  }
  return counts;
}

export function countMasteredByCategory(
  masteredIds: readonly string[],
): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  const seen = new Set<string>();
  for (let i = 0; i < masteredIds.length; i++) {
    const id = masteredIds[i];
    if (seen.has(id)) continue;
    seen.add(id);
    const term = _termById.get(id);
    if (term) {
      const meta = _disciplineById.get(term.discipline);
      if (meta) {
        counts.set(meta.category, (counts.get(meta.category) ?? 0) + 1);
      }
    }
  }
  return counts;
}
