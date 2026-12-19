import { expect, it } from 'vitest';
import { allTerms } from '../../src/data';
import { tracksFor, revisionFor } from '../../src/data/recordings';
import { resolveListeningTerm } from '../../src/episodes';
import { flattenTermSentences } from '../../src/lessons/sync';
import { recordingRevision } from '../../src/queue/session';
import { flattenSentenceCount } from '../../src/playback/usePlaybackSession';

it('binds both voices to their respective recordings and sentence timelines', () => {
  const urls = new Set<string>();
  for (const term of allTerms) {
    const pair = tracksFor(term.id);
    expect(pair.map(t => t.voice).sort()).toEqual(['Ryan', 'Serena']);
    expect(resolveListeningTerm(term.id)?.audioUrl).toBe(pair[0].audioUrl);
    expect(pair.map(t => t.gender)).toEqual(['male', 'female']);
    for (const track of pair) {
      const current = resolveListeningTerm(term.id, revisionFor(track))!;
      expect(recordingRevision(current)).toBe(revisionFor(track));
      expect(current.audioUrl).toBe(track.audioUrl);
      urls.add(current.audioUrl);
      const info = current.recording!;
      expect(info.sentences.map(group => group.join(''))).toEqual(term.stages.map(s => s.spoken));
      expect(flattenTermSentences(current).hasExactTiming).toBe(track.timingQuality !== 'estimated-review-required');
      expect(flattenSentenceCount(current)).toBe(track.lengths.length);
      expect(info.timings.map(group => group.map(span => span[1]))).toEqual(track.ends);
      expect(info.duration).toBe(track.ends.flat().at(-1));
    }
  }
  expect(urls.size).toBe(2 * allTerms.length);
});
