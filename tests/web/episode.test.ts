import { audio } from './fixtures/episode';
import './fixtures/install';
import './fixtures/single';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { termByIdMap } from '../../src/data';
import { input } from '../../src/episodes/builtin';
import { getEpisode, listeningTerm, episodeLocation, restorePosition, isOriginalSession, prepareEpisode } from '../../src/episodes';
import { resolveLessonViewState } from '../../src/lessons';
import { createLibraryController, createMemoryStorageAdapter } from '../../src/library';
import { classifySentence, classifyStage, splitSentences } from '../../src/playback';

const opportunity = getEpisode(input.series.steps[0].episodeId)!;
const base = termByIdMap.get(opportunity.termId)!;
const term = listeningTerm(base);

describe('versioned listening episode', () => {
  it('keeps the concept and original recording intact and binds the exact fixture audio bytes', () => {
    expect(base.audioUrl).toBe('/audio/economics/econ-opportunity-cost.mp3');
    expect(term.id).toBe(base.id);
    expect(term.term).toBe('机会成本');
    expect(term.audioUrl).toContain(opportunity.sha256.slice(0, 12));
    expect(createHash('sha256').update(readFileSync(audio)).digest('hex')).toBe(opportunity.sha256);
    expect(term.stages.flatMap(p => splitSentences(p.spoken))).toEqual(opportunity.cues.map(c => c.text));
    expect(opportunity.cues.some(c => /[?？]|猜一猜|想一想/.test(c.text))).toBe(false);
  });

  it('maps every cue to the same transcript sentence and retains the independent lab', () => {
    opportunity.cues.forEach((cue, index) => {
      const stageIndex = classifyStage(cue.start, opportunity.duration, opportunity.stageStarts);
      const sentenceIndex = classifySentence(cue.start, term, stageIndex, opportunity.duration,
        opportunity.stageStarts, opportunity.timings);
      const state = resolveLessonViewState({ term, stageIndex, sentenceIndex });
      expect(state.contentVersion).toBe(opportunity.revision);
      expect(state.hasExactTiming).toBe(true);
      expect(state.globalSentenceIndex).toBe(index);
      expect(state.currentSentenceText).toBe(cue.text);
      expect(state.sentences[index]).toMatchObject({ startSec: cue.start, endSec: cue.end });
      expect(state.lab?.kind).toBe('opportunity-cost-choice');
      expect(state).not.toHaveProperty('thinkingPrompt');
    });
  });

  it('recovers a late cue by version and offset and refuses unknown audio', () => {
    const storage = createMemoryStorageAdapter();
    const library = createLibraryController(storage);
    const cue = opportunity.cues.at(-1)!;
    const pos = { stageIndex: cue.paragraph, sentenceIndex: opportunity.timings.at(-1)!.length - 1,
      currentTimeSec: cue.start + 0.25, durationSec: opportunity.duration,
      globalSentenceIndex: opportunity.cues.length - 1, totalSentences: opportunity.cues.length, hasExactTiming: true };
    library.saveSession({ ...pos, ...episodeLocation(term, pos) });
    const { session } = createLibraryController(storage).getState();
    expect(session.stageIndex).toBe(cue.paragraph);
    expect(session.cueId).toBe(cue.id);
    expect(restorePosition(term, session)?.currentTimeSec).toBeCloseTo(pos.currentTimeSec);
    expect(restorePosition(term, { ...session, contentVersion: 'retired' })).toBeNull();
    expect(restorePosition(term, { ...session, cueId: 'unknown' })).toBeNull();
    const old = { ...session, episodeId: undefined, contentVersion: '1.0.0', currentTimeSec: 13.5 };
    expect(listeningTerm(base, isOriginalSession(old))).toBe(base);
    expect(restorePosition(base, old)?.currentTimeSec).toBe(13.5);
  });

  it('rejects duplicate IDs, overlapping spans and missing paragraphs', () => {
    const first = opportunity.cues[0];
    for (const patch of [{ id: first.id }, { start: 0 }, { paragraph: 3 }]) {
      expect(() => prepareEpisode({ ...input.episodes[0], cues: [first, { ...opportunity.cues[1], ...patch }, ...opportunity.cues.slice(2)] })).toThrow();
    }
  });
});
