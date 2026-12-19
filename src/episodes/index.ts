import type { TermEntry } from '../types';
import type { SessionSnapshotV3 } from '../library/types';
import type { PlaybackPosition } from '../playback/types';
import { createCatalog } from './catalog';
import { withRecording } from '../data/recordings';
import { input } from './builtin';

export { prepareEpisode, createCatalog } from './catalog';
export const { approvedSeries, alternates, catalogVersion, getEpisode, episodesForTerm, resolveListeningTerm: resolveBase } = createCatalog(input);

export function resolveListeningTerm(key: string, revision?: string) {
  const term = resolveBase(key, revision);
  return term && withRecording(term, revision);
}

export function listeningTerm(base: TermEntry, original = false): TermEntry {
  if (original || base.episode) return base;
  const episode = episodesForTerm(base.id)[0];
  return episode ? resolveListeningTerm(episode.episodeId)! : base;
}

export function isOriginalSession(saved: SessionSnapshotV3) {
  return !saved.episodeId && (saved.contentVersion === '1.0.0' || saved.contentVersion === 'base');
}

export function restorePosition(term: TermEntry, saved: SessionSnapshotV3) {
  const e = term.episode;
  if (saved.currentTermId !== term.id && saved.currentTermId !== e?.episodeId) return null;
  if (saved.episodeId && saved.episodeId !== e?.episodeId) return null;
  if (e && saved.contentVersion !== e.revision) return null;
  const sec = saved.currentTimeSec ?? 0;
  if (!Number.isFinite(sec) || sec < 0 || (e && sec >= e.duration)) return null;
  if (e && saved.cueId) {
    const cue = e.cues.find(c => c.id === saved.cueId);
    if (!cue) return null;
    const offset = saved.cueOffsetSec ?? (sec - cue.start);
    if (!Number.isFinite(offset) || offset < 0 || cue.start + offset >= cue.end) return null;
    return { stageIndex: cue.paragraph,
      sentenceIndex: e.timings[cue.paragraph].findIndex(([start]) => start === cue.start),
      currentTimeSec: cue.start + offset };
  }
  return { stageIndex: saved.stageIndex, sentenceIndex: saved.sentenceIndex, currentTimeSec: sec };
}

export function episodeLocation(term: TermEntry, pos?: PlaybackPosition) {
  const episode = term.episode;
  const cue = pos && episode?.cues[pos.globalSentenceIndex];
  return { episodeId: episode?.episodeId, cueId: cue?.id,
    cueOffsetSec: cue && pos ? Math.max(0, pos.currentTimeSec - cue.start) : undefined };
}
