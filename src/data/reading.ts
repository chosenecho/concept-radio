import type { TermEntry } from '../types.ts';

export type Reading = Pick<TermEntry, 'deconstruct' | 'formula' | 'pitfall' | 'realWorld' | 'crossLinks'>;
export type Readings = Record<string, Reading>;

// Narration, cue lookup, search and queue resolution stay synchronous.
export function separateReadings(terms: readonly TermEntry[]) {
  const groups = new Map<string, Readings>();
  const core = terms.map(({ deconstruct, formula, pitfall, realWorld, crossLinks, ...term }) => {
    const notes = groups.get(term.discipline) ?? {};
    notes[term.id] = { deconstruct, formula, pitfall, realWorld, crossLinks };
    groups.set(term.discipline, notes);
    return { ...term, deconstruct: [] };
  });
  return { core, groups };
}

const files = new Map<string, Promise<Readings>>();

export function loadReadings(url: string, requiredId?: string): Promise<Readings> {
  const cached = files.get(url);
  const request = cached ?? fetch(url).then(async response => {
    if (!response.ok) throw Error('Reading request failed');
    const result = await response.json() as Readings;
    if (!result || typeof result !== 'object' || Array.isArray(result) || !Object.keys(result).length ||
        !Object.values(result).every(r => Array.isArray(r.deconstruct) &&
          r.deconstruct.every(item => typeof item === 'string') &&
          (r.crossLinks === undefined || Array.isArray(r.crossLinks) &&
            r.crossLinks.every(link => typeof link.id === 'string' && typeof link.why === 'string')) &&
          [r.realWorld, r.pitfall, r.formula].every(item => item === undefined || typeof item === 'string'))) {
      throw Error('Invalid reading data');
    }
    return result;
  }).catch(error => {
    files.delete(url);
    throw error;
  });
  files.set(url, request);
  if (requiredId) return request.then(notes => {
    if (Object.hasOwn(notes, requiredId)) return notes;
    // A valid but incomplete file must not poison the retry cache.
    if (files.get(url) === request) files.delete(url);
    throw Error('Missing reading');
  });
  return request;
}
