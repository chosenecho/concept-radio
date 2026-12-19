import { allTerms, searchTerms } from '../data';
import { episodesForTerm, resolveListeningTerm } from '../episodes';
import type { TermEntry } from '../types';

function nameRank(term: TermEntry, query: string) {
  const names = [term.term, term.enTerm].map(name => name.toLowerCase());
  if (names.includes(query)) return 0;
  if (names.some(name => name.startsWith(query))) return 1;
  return names.some(name => name.includes(query)) ? 2 : 3;
}

// Keep the library entry available for reading and starring. A shared concept
// cannot stand in for one particular recording, even when its title matches.
export function createEpisodeSearch(recordedTermIds: ReadonlySet<string>) {
  const recordedConcepts = new Set(recordedTermIds);
  const single = new Map<string, string>();
  const episodes = new Map<string, TermEntry[]>();
  for (const term of allTerms) {
    const primary = episodesForTerm(term.id).filter(e => e.termId === term.id);
    if (!primary.length) continue;
    recordedConcepts.add(term.id);
    if (primary.length === 1) single.set(term.id, primary[0].episodeId);
    episodes.set(term.id, primary.map(e => ({
      ...resolveListeningTerm(e.episodeId)!, tagline: e.cues[0].text,
    })));
  }

  const keyFor = (term: TermEntry) => term.episode?.episodeId ?? single.get(term.id) ?? term.id;
  const hasAudio = (term: TermEntry) => !!term.episode || single.has(term.id) || recordedTermIds.has(term.id);
  function rowsFor(term: TermEntry) {
    const related = episodes.get(term.id);
    return related && related.length > 1 ? [term, ...related] : [term];
  }

  function search(input: string, recordedOnly: boolean) {
    const query = input.trim().toLowerCase();
    const results = new Map<string, TermEntry>();
    const concepts = searchTerms(query);
    const matchedConcepts = new Set(concepts.map(term => term.id));
    for (const term of concepts) {
      if (!recordedOnly || hasAudio(term)) results.set(keyFor(term), term);
    }
    for (const [id, rows] of episodes) {
      const exact = rows.filter(row => !query || nameRank(row, query) < 3);
      const matches = exact.length || !matchedConcepts.has(id) ? exact : rows;
      for (const row of matches) {
        if (!results.has(keyFor(row))) results.set(keyFor(row), row);
      }
    }
    const ranked = [...results.values()];
    // On equally good title matches, offer the playable cut before its reading entry.
    return query ? ranked.sort((a, b) => nameRank(a, query) - nameRank(b, query)
      || Number(Boolean(b.episode)) - Number(Boolean(a.episode))) : ranked;
  }
  return { recordedConcepts, keyFor, hasAudio, rowsFor, search };
}
