import type { Episode, TermEntry } from '../types';
import { termByIdMap } from '../data';

export type EpisodeInput = Omit<Episode, 'stageStarts' | 'timings'> & {
  approval: 'approved';
  quality: 'checked';
  titleMode: 'none';
};
type Selection = { episodeId: string; revision: string; bridgeReason: string };
export interface CatalogInput {
  schema: 1;
  scope: 'internal' | 'fixture' | 'public';
  version: string;
  series: { id: string; title: string; subtitle: string; summary: string; steps: Selection[] };
  alternates: Selection[];
  episodes: EpisodeInput[];
}

const validText = (s: string) => typeof s === 'string' && s.trim().length > 0;
const validId = (s: string) => typeof s === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(s);
const validHash = (s: string) => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);

// Reconstruct public data explicitly. Production notes and unrecognised fields stay off the client.
export function prepareEpisode(input: EpisodeInput): Episode {
  const { episodeId, termId, termIds, title, enTerm, revision, audioUrl, duration, sha256, scriptSha256 } = input;
  if (input.approval !== 'approved' || input.quality !== 'checked' || input.titleMode !== 'none' ||
      !validId(episodeId) || termByIdMap.has(episodeId) || !validId(revision) ||
      !Array.isArray(termIds) || termIds[0] !== termId || new Set(termIds).size !== termIds.length ||
      !termIds.every(id => termByIdMap.has(id)) || !validText(title) ||
      (enTerm !== undefined && !validText(enTerm)) || !Number.isFinite(duration) || duration <= 0 ||
      !validHash(sha256) || !validHash(scriptSha256) || audioUrl !== '/episodes/' + episodeId + '.' + sha256.slice(0,16) + '.mp3' ||
      !Array.isArray(input.deconstruct) || !input.deconstruct.every(validText) ||
      !Array.isArray(input.sources) || !input.sources.length || !Array.isArray(input.cues) || !input.cues.length) {
    throw Error('Invalid episode metadata: ' + episodeId);
  }
  const sources = input.sources.map(({ title, url }) => {
    const parsed = new URL(url);
    if (!validText(title) || !validText(url) || parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      throw Error('Invalid source: ' + episodeId);
    }
    return { title, url };
  });
  const timings: Episode['timings'] = [];
  const ids = new Set<string>();
  let last = 0;
  const cues = input.cues.map(({id, paragraph, text, start, end}) => {
    if (!validId(id) || ids.has(id) || !validText(text) ||
        !Number.isInteger(paragraph) || paragraph < 0 || paragraph < timings.length - 1 || paragraph > timings.length ||
        !Number.isFinite(end) || start !== last || end <= start || end > duration) {
      throw Error('Invalid episode cue: ' + episodeId + '/' + id);
    }
    (timings[paragraph] ??= []).push([start, end]);
    ids.add(id);
    last = end;
    return { id, paragraph, text, start, end };
  });
  if (last !== duration) throw Error('Incomplete episode: ' + episodeId);
  const parts = input.diagramParts;
  if (parts !== undefined && (!Array.isArray(parts) || parts.length !== timings.length ||
      !parts.every(part => ['core', 'flow', 'system'].includes(part)))) {
    throw Error('Invalid paragraph diagram mapping: ' + episodeId);
  }
  return { episodeId, termId, termIds, title, enTerm, revision, audioUrl, duration, sha256, scriptSha256,
    ...(parts ? { diagramParts: [...parts] } : {}),
    deconstruct: input.deconstruct, sources, cues, timings, stageStarts: timings.map(p => p[0][0]) };
}

export function createCatalog(input: CatalogInput) {
  const { series, version, scope } = input;
  if (input.schema !== 1 || !['internal', 'public', 'fixture'].includes(scope) || !validId(version) ||
      !validId(series.id) || ![series.title, series.subtitle, series.summary].every(validText) ||
      !Array.isArray(series.steps) || (!series.steps.length && !(scope === 'internal' && version === 'empty' &&
        input.episodes?.length === 0 && input.alternates?.length === 0)) || !Array.isArray(input.alternates) || !Array.isArray(input.episodes)) {
    throw Error('Invalid listening catalog');
  }
  const versions = new Map<string, Map<string, Episode>>();
  const active = new Map<string, Episode>();
  for (const row of input.episodes) {
    const e = prepareEpisode(row);
    const bucket = versions.get(e.episodeId) ?? new Map<string, Episode>();
    if (bucket.has(e.revision) || (bucket.size && bucket.values().next().value?.termId !== e.termId)) {
      throw Error('Duplicate or reassigned episode: ' + e.episodeId);
    }
    bucket.set(e.revision, e);
    versions.set(e.episodeId, bucket);
  }
  const audio = new Set<string>();
  function select({ episodeId, revision, bridgeReason }: Selection) {
    const e = versions.get(episodeId)?.get(revision);
    if (!e || active.has(episodeId) || audio.has(e.sha256) || !validText(bridgeReason)) {
      throw Error('Invalid or repeated selection: ' + episodeId);
    }
    active.set(episodeId, e);
    audio.add(e.sha256);
    return { episodeId, revision, termId: e.termId, bridgeReason };
  }
  const { id, title, subtitle, summary } = series;
  const approvedSeries = { id, title, subtitle, summary, steps: series.steps.map(select) };
  const alternates = input.alternates.map(select);
  if (active.size !== versions.size) throw Error('Unlisted episode in catalog');

  function getEpisode(episodeId: string, revision?: string) {
    return revision === undefined ? active.get(episodeId) : versions.get(episodeId)?.get(revision);
  }
  function episodesForTerm(termId: string) {
    return [...active.values()].filter(e => e.termIds.includes(termId));
  }
  function resolveListeningTerm(key: string, revision?: string): TermEntry | undefined {
    // The caller decides whether to retry with a different revision and reset the position.
    const episode = getEpisode(key, revision);
    if (!episode) return termByIdMap.get(key);
    const base = termByIdMap.get(episode.termId)!;
    const stages: TermEntry['stages'] = episode.stageStarts.map((_, i) => ({
      id: 'paragraph-' + i, label: '第 ' + (i + 1) + ' 段', highlightPart: episode.diagramParts?.[i] ?? 'core', spoken: '',
    }));
    for (const cue of episode.cues) stages[cue.paragraph].spoken += cue.text;
    return { ...base, episode, term: episode.title, enTerm: episode.enTerm ?? '', stages, audioUrl: episode.audioUrl,
      deconstruct: [...episode.deconstruct], formula: undefined, pitfall: undefined, realWorld: undefined };
  }
  return { approvedSeries, alternates, catalogVersion: version, getEpisode, episodesForTerm, resolveListeningTerm };
}
