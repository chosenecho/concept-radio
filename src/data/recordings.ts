import data from './qwen.json';
import type { TermEntry } from '../types';

type Track = { voice: string; gender: string; audioUrl: string; sha256: string; ends: number[][]; lengths: number[]; timingQuality?: string };
const tracks: Record<string, Track[]> = data;
export const recordedIds = Object.keys(tracks);
export const revisionFor = (track: Track) => 'qwen-' + track.voice + '-' + track.sha256.slice(0, 16);
export const tracksFor = (id: string) => tracks[id] ?? [];

export function withRecording(term: TermEntry, revision?: string): TermEntry {
  const pair = tracksFor(term.id);
  if (term.episode || !pair.length) return term;
  const track = pair.find(t => revisionFor(t) === revision) ?? pair[0];
  let last = 0, index = 0;
  const timings = track.ends.map(group => group.map(end => {
    const span: [number, number] = [last, end];
    last = end;
    return span;
  }));
  const sentences = term.stages.map((stage, i) => {
    const chars = Array.from(stage.spoken);
    return timings[i].map(() => chars.splice(0, track.lengths[index++]).join(''));
  });
  return { ...term, audioUrl: track.audioUrl, recording: { revision: revisionFor(track),
    duration: last, stageStarts: timings.map(group => group[0][0]), timings, sentences, timingQuality: track.timingQuality } };
}
