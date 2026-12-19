import './fixtures/install';
import './fixtures/single';
import { describe, expect, it } from 'vitest';
import { AUDIO_SENTENCE_TIMINGS, AUDIO_STAGE_STARTS } from '../../src/data/audioTimings';
import { termByIdMap } from '../../src/data/index';
import {
  classifySentence,
  classifyStage,
  splitSentences,
} from '../../src/hooks/useConceptPlayer';
import {
  LESSON_EXTENSIONS,
  computeOhmCircuit,
  evaluateOpportunityCost,
  flattenTermSentences,
  getLessonExtension,
  resolveLessonViewState,
  simulateFitnessGeneration,
} from '../../src/lessons';

describe('Lesson extension catalog invariants', () => {
  it('validates every LessonExtension against real TermEntry data and sentence splits', () => {
    expect(LESSON_EXTENSIONS.length).toBe(3);

    const seenIds = new Set<string>();
    for (const ext of LESSON_EXTENSIONS) {
      expect(seenIds.has(ext.termId)).toBe(false);
      seenIds.add(ext.termId);

      const term = termByIdMap.get(ext.termId);
      expect(term, `term ${ext.termId} must exist in termByIdMap`).toBeDefined();
      if (!term) continue;

      const actualCounts = term.stages.map((stage) => splitSentences(stage.spoken).length);
      expect(
        ext.expectedStageSentenceCounts,
        `${ext.termId} expectedStageSentenceCounts must match splitSentences`
      ).toEqual(actualCounts);

      expect(ext.lab?.title).toBeTruthy();
      expect(ext).not.toHaveProperty('thinkingPrompt');
    }
  });

  it('wires flagship labs and exact timing flags accurately', () => {
    const ohmTerm = termByIdMap.get('elec-ohm')!;
    const oppTerm = termByIdMap.get('econ-opportunity-cost')!;
    const bioTerm = termByIdMap.get('bio-natural-selection')!;

    expect(getLessonExtension('elec-ohm')?.lab?.kind).toBe('ohm-circuit');
    expect(getLessonExtension('econ-opportunity-cost')?.lab?.kind).toBe('opportunity-cost-choice');
    expect(getLessonExtension('bio-natural-selection')?.lab?.kind).toBe('fitness-landscape');

    const ohmFlat = flattenTermSentences(ohmTerm);
    expect(ohmFlat.hasExactTiming).toBe(true);
    expect(ohmFlat.sentences.every((s) => s.startSec !== null && s.endSec !== null)).toBe(true);

    const oppFlat = flattenTermSentences(oppTerm);
    expect(oppFlat.hasExactTiming).toBe(true);

    const bioFlat = flattenTermSentences(bioTerm);
    expect(bioFlat.hasExactTiming).toBe(false);
    expect(bioFlat.sentences.every((s) => s.startSec === null && s.endSec === null)).toBe(true);
  });
});

describe('resolveLessonViewState', () => {
  const ohmTerm = termByIdMap.get('elec-ohm')!;
  const oppTerm = termByIdMap.get('econ-opportunity-cost')!;
  const bioTerm = termByIdMap.get('bio-natural-selection')!;
  const baseTerm = termByIdMap.get('elec-series-parallel')!;

  it('keeps labs independent from sentence position and has no question state', () => {
    for (const stageIndex of [2, 1, 0]) {
      const state = resolveLessonViewState({ term: ohmTerm, stageIndex, sentenceIndex: 0 });
      expect(state.lab?.kind).toBe('ohm-circuit');
      expect(state).not.toHaveProperty('thinkingPhase');
      expect(state).not.toHaveProperty('thinkingPrompt');
    }
  });

  it('maintains identical position-driven state across 1.0x, 1.5x, and 2.0x playback rates', () => {
    const exactStarts = AUDIO_STAGE_STARTS[oppTerm.id];
    const exactSentenceTimings = AUDIO_SENTENCE_TIMINGS[oppTerm.id];
    const totalDuration = 41;
    const sampleAudioPositions = [2.0, 15.0, 20.5, 25.0, 32.0];
    const rates = [1.0, 1.5, 2.0];

    for (const audioTimeSec of sampleAudioPositions) {
      const statesByRate = rates.map((rate) => {
        // Real audio position reached after wallTime = audioTimeSec / rate at playback rate
        const wallTimeSec = audioTimeSec / rate;
        const resolvedAudioTime = wallTimeSec * rate;
        const stageIndex = classifyStage(resolvedAudioTime, totalDuration, exactStarts);
        const sentenceIndex = classifySentence(
          resolvedAudioTime,
          oppTerm,
          stageIndex,
          totalDuration,
          exactStarts,
          exactSentenceTimings
        );
        return resolveLessonViewState({
          term: oppTerm,
          stageIndex,
          sentenceIndex,
        });
      });

      expect(statesByRate[1]).toEqual(statesByRate[0]);
      expect(statesByRate[2]).toEqual(statesByRate[0]);
    }
  });

  it('falls back cleanly on requestedVersion mismatch', () => {
    const mismatched = resolveLessonViewState({
      term: ohmTerm,
      stageIndex: 1,
      sentenceIndex: 1,
      requestedVersion: '9.9.9',
    });

    expect(mismatched.versionMismatchFallback).toBe(true);
    expect(mismatched.hasExtension).toBe(false);
    expect(mismatched.contentVersion).toBe('base');
    expect(mismatched.lab).toBeNull();
    expect(mismatched.totalSentences).toBe(9);
    expect(mismatched.currentSentenceText.length).toBeGreaterThan(0);
  });

  it('falls back cleanly if spoken sentence counts diverge from expectedStageSentenceCounts', () => {
    const mutatedTerm = {
      ...bioTerm,
      stages: bioTerm.stages.map((stage, idx) =>
        idx === 1 ? { ...stage, spoken: `${stage.spoken}新增一句测试文本。` } : stage
      ),
    };

    const drifted = resolveLessonViewState({
      term: mutatedTerm,
      stageIndex: 1,
      sentenceIndex: 0,
    });

    expect(drifted.versionMismatchFallback).toBe(true);
    expect(drifted.hasExtension).toBe(false);
    expect(drifted.lab).toBeNull();
  });

  it('returns base state cleanly for terms without extension data and clamps invalid indices', () => {
    const state = resolveLessonViewState({
      term: baseTerm,
      stageIndex: 99,
      sentenceIndex: -10,
    });

    expect(state.hasExtension).toBe(false);
    expect(state.versionMismatchFallback).toBe(false);
    expect(state.lab).toBeNull();
    expect(state.stageIndex).toBe(baseTerm.stages.length - 1);
    expect(state.sentenceIndex).toBe(0);
    expect(state.totalSentences).toBeGreaterThan(0);
    expect(state.currentSentenceText).toBe(state.sentences[state.globalSentenceIndex].text);
  });
});

describe('Lab simulation engines', () => {
  describe('computeOhmCircuit', () => {
    it('halves current when linear resistance doubles under constant voltage', () => {
      const at4Ohm = computeOhmCircuit(12, 4);
      const at8Ohm = computeOhmCircuit(12, 8);

      expect(at4Ohm.voltageV).toBe(12);
      expect(at4Ohm.resistanceOhm).toBe(4);
      expect(at4Ohm.currentA).toBeCloseTo(3, 6);
      expect(at4Ohm.powerW).toBeCloseTo(36, 6);
      expect(at4Ohm.isShortCircuitRisk).toBe(false);

      expect(at8Ohm.currentA).toBeCloseTo(at4Ohm.currentA / 2, 6);
      expect(at8Ohm.currentA).toBeCloseTo(1.5, 6);
      expect(at8Ohm.powerW).toBeCloseTo(18, 6);
      expect(at8Ohm.curvePoints.length).toBeGreaterThan(0);
    });

    it('clamps extreme, zero, negative, and non-finite inputs safely with zero NaN/Infinity', () => {
      const cases = [
        computeOhmCircuit(12, 0),
        computeOhmCircuit(12, -100),
        computeOhmCircuit(12, Number.NaN),
        computeOhmCircuit(Number.NaN, Number.POSITIVE_INFINITY),
        computeOhmCircuit(-5, 0.2),
        computeOhmCircuit(500, 0.001),
      ];

      for (const result of cases) {
        expect(Number.isFinite(result.voltageV)).toBe(true);
        expect(result.voltageV).toBeGreaterThanOrEqual(1);
        expect(result.voltageV).toBeLessThanOrEqual(48);

        expect(Number.isFinite(result.resistanceOhm)).toBe(true);
        expect(result.resistanceOhm).toBeGreaterThanOrEqual(0.1);

        expect(Number.isFinite(result.currentA)).toBe(true);
        expect(Number.isFinite(result.powerW)).toBe(true);
        expect(result.currentA).toBeGreaterThan(0);
        expect(result.powerW).toBeGreaterThan(0);

        for (const pt of result.curvePoints) {
          expect(Number.isFinite(pt.r) && pt.r > 0).toBe(true);
          expect(Number.isFinite(pt.i) && pt.i > 0).toBe(true);
        }
      }

      expect(computeOhmCircuit(12, 0).resistanceOhm).toBe(0.1);
      expect(computeOhmCircuit(12, 0).isShortCircuitRisk).toBe(true);
      expect(computeOhmCircuit(12, 0.5).isShortCircuitRisk).toBe(true);
      expect(computeOhmCircuit(12, 1).isShortCircuitRisk).toBe(false);
    });
  });

  describe('evaluateOpportunityCost', () => {
    const flagshipOptions = [
      { id: 'queue', label: 'A：排队省 30 元运费', explicitValue: 30 },
      { id: 'parttime', label: 'B：兼职赚 200 元', explicitValue: 200 },
      { id: 'sidejob', label: 'C：做副业赚 120 元', explicitValue: 120 },
    ] as const;

    it('counts ONLY the single best forgone alternative, never the sum of all unchosen options', () => {
      const result = evaluateOpportunityCost(flagshipOptions, 'queue');

      expect(result.chosen.id).toBe('queue');
      expect(result.bestForgone.id).toBe('parttime');
      expect(result.allForgoneSum).toBe(320);
      expect(result.opportunityCost).toBe(200);
      expect(result.opportunityCost).not.toBe(result.allForgoneSum);
      expect(result.economicNetGain).toBe(-170);
    });

    it('computes positive economic net gain when choosing the highest-value alternative', () => {
      const result = evaluateOpportunityCost(flagshipOptions, 'parttime');

      expect(result.bestForgone.id).toBe('sidejob');
      expect(result.opportunityCost).toBe(120);
      expect(result.allForgoneSum).toBe(150);
      expect(result.economicNetGain).toBe(80);
    });
  });

  describe('simulateFitnessGeneration', () => {
    it('increases resistant ratio monotonically under active antibiotic pressure within [0, 1]', () => {
      let prevRatio = -1;
      for (let gen = 0; gen <= 20; gen++) {
        const res = simulateFitnessGeneration({
          antibioticActive: true,
          generation: gen,
          initialResistantRatio: 0.05,
        });

        expect(res.generation).toBe(gen);
        expect(Number.isFinite(res.resistantRatio)).toBe(true);
        expect(Number.isFinite(res.sensitiveRatio)).toBe(true);
        expect(Number.isFinite(res.meanFitness)).toBe(true);
        expect(res.resistantRatio).toBeGreaterThanOrEqual(0);
        expect(res.resistantRatio).toBeLessThanOrEqual(1);
        expect(res.sensitiveRatio).toBeGreaterThanOrEqual(0);
        expect(res.sensitiveRatio).toBeLessThanOrEqual(1);
        expect(res.meanFitness).toBeGreaterThanOrEqual(0);
        expect(res.meanFitness).toBeLessThanOrEqual(1);
        expect(res.resistantRatio + res.sensitiveRatio).toBeCloseTo(1, 6);
        expect(res.resistantRatio).toBeGreaterThanOrEqual(prevRatio);
        expect(res.peakNote.length).toBeGreaterThan(0);
        prevRatio = res.resistantRatio;
      }

      const gen0 = simulateFitnessGeneration({ antibioticActive: true, generation: 0 });
      const gen10 = simulateFitnessGeneration({ antibioticActive: true, generation: 10 });
      expect(gen10.resistantRatio).toBeGreaterThan(0.95);
      expect(gen10.meanFitness).toBeGreaterThan(gen0.meanFitness);
    });

    it('decreases resistant ratio when antibiotics are inactive and clamps extreme inputs safely', () => {
      const gen0 = simulateFitnessGeneration({
        antibioticActive: false,
        generation: 0,
        initialResistantRatio: 0.6,
      });
      const gen15 = simulateFitnessGeneration({
        antibioticActive: false,
        generation: 15,
        initialResistantRatio: 0.6,
      });
      expect(gen15.resistantRatio).toBeLessThan(gen0.resistantRatio);

      const extremeCases = [
        simulateFitnessGeneration({ antibioticActive: true, generation: -10, initialResistantRatio: -0.5 }),
        simulateFitnessGeneration({ antibioticActive: true, generation: 999, initialResistantRatio: 2.5 }),
        simulateFitnessGeneration({ antibioticActive: false, generation: Number.NaN, initialResistantRatio: Number.NaN }),
      ];

      for (const res of extremeCases) {
        expect(res.generation).toBeGreaterThanOrEqual(0);
        expect(res.generation).toBeLessThanOrEqual(20);
        expect(Number.isFinite(res.resistantRatio)).toBe(true);
        expect(res.resistantRatio).toBeGreaterThanOrEqual(0);
        expect(res.resistantRatio).toBeLessThanOrEqual(1);
        expect(res.sensitiveRatio).toBeGreaterThanOrEqual(0);
        expect(res.sensitiveRatio).toBeLessThanOrEqual(1);
        expect(res.meanFitness).toBeGreaterThanOrEqual(0);
        expect(res.meanFitness).toBeLessThanOrEqual(1);
      }
    });
  });
});
