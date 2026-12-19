import type { TermEntry } from '../types';
import { AUDIO_SENTENCE_TIMINGS } from '../data/audioTimings';
import { splitSentences } from '../hooks/useConceptPlayer';
import { LESSON_EXTENSION_MAP } from './catalog';
import type {
  FitnessGenerationParams,
  FitnessGenerationResult,
  FlattenedSentence,
  LessonExtension,
  LessonViewState,
  OhmCircuitCurvePoint,
  OhmCircuitResult,
  OpportunityChoiceOption,
  OpportunityCostResult,
} from './types';

const BASE_CONTENT_VERSION = 'base';
const OHM_CURVE_SAMPLE_RESISTANCES = [0.5, 1, 2, 4, 6, 8, 10, 12, 16, 20, 24] as const;

export function getLessonExtension(termId: string): LessonExtension | null {
  return LESSON_EXTENSION_MAP.get(termId) ?? null;
}

export function flattenTermSentences(term: TermEntry): {
  sentences: FlattenedSentence[];
  hasExactTiming: boolean;
} {
  const stageSentences = term.stages.map((stage, i) =>
    term.episode ? term.episode.cues.filter(cue => cue.paragraph === i).map(cue => cue.text)
      : term.recording?.sentences[i] ?? splitSentences(stage.spoken));
  const rawTimings = term.episode?.timings ?? term.recording?.timings ?? AUDIO_SENTENCE_TIMINGS[term.id];

  let hasExactTiming = false;
  let lastEnd = 0;
  if (term.recording?.timingQuality !== 'estimated-review-required' && rawTimings && rawTimings.length === term.stages.length) {
    hasExactTiming = true;
    for (let stageIdx = 0; stageIdx < stageSentences.length; stageIdx++) {
      const stageSpans = rawTimings[stageIdx];
      const parts = stageSentences[stageIdx];
      if (!stageSpans || stageSpans.length !== parts.length) {
        hasExactTiming = false;
        break;
      }
      for (let sentIdx = 0; sentIdx < stageSpans.length; sentIdx++) {
        const span = stageSpans[sentIdx];
        if (!span || !Number.isFinite(span[0]) || !Number.isFinite(span[1]) || span[0] < lastEnd || span[1] <= span[0]) {
          hasExactTiming = false;
          break;
        }
        lastEnd = span[1];
      }
      if (!hasExactTiming) break;
    }
  }

  const sentences: FlattenedSentence[] = [];
  let globalIndex = 0;
  for (let stageIdx = 0; stageIdx < stageSentences.length; stageIdx++) {
    const parts = stageSentences[stageIdx];
    const stageSpans = hasExactTiming && rawTimings ? rawTimings[stageIdx] : undefined;
    for (let sentIdx = 0; sentIdx < parts.length; sentIdx++) {
      const span = stageSpans?.[sentIdx];
      sentences.push({
        globalIndex,
        stageIndex: stageIdx,
        sentenceIndex: sentIdx,
        text: parts[sentIdx],
        startSec: span ? span[0] : null,
        endSec: span ? span[1] : null,
      });
      globalIndex++;
    }
  }

  return { sentences, hasExactTiming };
}

function matchesExpectedSentenceCounts(
  extension: LessonExtension,
  term: TermEntry,
  sentences: readonly FlattenedSentence[]
): boolean {
  if (extension.expectedStageSentenceCounts.length !== term.stages.length) {
    return false;
  }
  const counts = new Array<number>(term.stages.length).fill(0);
  for (let i = 0; i < sentences.length; i++) {
    counts[sentences[i].stageIndex]++;
  }
  for (let stageIdx = 0; stageIdx < counts.length; stageIdx++) {
    if (counts[stageIdx] !== extension.expectedStageSentenceCounts[stageIdx]) {
      return false;
    }
  }
  return true;
}

export function resolveLessonViewState(params: {
  term: TermEntry;
  stageIndex: number;
  sentenceIndex: number;
  requestedVersion?: string | null;
}): LessonViewState {
  const { term, requestedVersion } = params;
  const { sentences, hasExactTiming } = flattenTermSentences(term);

  const stageCount = term.stages.length;
  const rawStage = Number.isFinite(params.stageIndex) ? Math.trunc(params.stageIndex) : 0;
  const clampedStageIndex = stageCount > 0 ? Math.max(0, Math.min(rawStage, stageCount - 1)) : 0;

  const stageSentences = sentences.filter((s) => s.stageIndex === clampedStageIndex);
  const rawSentence = Number.isFinite(params.sentenceIndex) ? Math.trunc(params.sentenceIndex) : 0;
  const clampedSentenceIndex =
    stageSentences.length > 0 ? Math.max(0, Math.min(rawSentence, stageSentences.length - 1)) : 0;

  const currentSentence = stageSentences[clampedSentenceIndex] ?? null;
  const globalSentenceIndex = currentSentence ? currentSentence.globalIndex : 0;
  const currentSentenceText = currentSentence
    ? currentSentence.text
    : (term.stages[clampedStageIndex]?.spoken ?? '');

  const extension = getLessonExtension(term.id);
  const normalizedRequestedVersion =
    typeof requestedVersion === 'string' && requestedVersion.trim().length > 0
      ? requestedVersion.trim()
      : null;

  let activeExtension: LessonExtension | null = null;
  let versionMismatchFallback = false;

  if (extension) {
    const countsMatch = Boolean(term.episode) || matchesExpectedSentenceCounts(extension, term, sentences);
    const versionMatches =
      normalizedRequestedVersion === null || normalizedRequestedVersion === (term.episode?.revision ?? extension.version);
    if (countsMatch && versionMatches) {
      activeExtension = extension;
    } else {
      versionMismatchFallback = true;
    }
  } else if (
    normalizedRequestedVersion !== null &&
    normalizedRequestedVersion !== BASE_CONTENT_VERSION
  ) {
    versionMismatchFallback = true;
  }

  return {
    termId: term.id,
    contentVersion: term.episode?.revision ?? activeExtension?.version ?? BASE_CONTENT_VERSION,
    hasExtension: activeExtension !== null,
    versionMismatchFallback,
    hasExactTiming,
    stageIndex: clampedStageIndex,
    sentenceIndex: clampedSentenceIndex,
    globalSentenceIndex,
    totalSentences: sentences.length,
    sentences,
    currentSentenceText,
    lab: activeExtension?.lab ?? null,
  };
}

export function computeOhmCircuit(voltageV: number, resistanceOhm: number): OhmCircuitResult {
  const finiteV = Number.isFinite(voltageV) ? voltageV : 12;
  const safeV = Math.max(1, Math.min(48, finiteV));
  const finiteR = Number.isFinite(resistanceOhm) ? resistanceOhm : 1;
  const safeR = Math.max(0.1, finiteR);

  const currentA = safeV / safeR;
  const powerW = safeV * currentA;
  const isShortCircuitRisk = safeR <= 0.5;

  const curvePoints: OhmCircuitCurvePoint[] = OHM_CURVE_SAMPLE_RESISTANCES.map((r) => ({
    r,
    i: safeV / r,
  }));

  return {
    voltageV: safeV,
    resistanceOhm: safeR,
    currentA,
    powerW,
    isShortCircuitRisk,
    curvePoints,
  };
}

export function evaluateOpportunityCost(
  options: readonly OpportunityChoiceOption[],
  chosenId: string
): OpportunityCostResult {
  if (options.length === 0) {
    throw new Error('evaluateOpportunityCost requires at least one option');
  }

  const normalized: OpportunityChoiceOption[] = options.map((opt) => ({
    id: opt.id,
    label: opt.label,
    explicitValue: Number.isFinite(opt.explicitValue) ? opt.explicitValue : 0,
  }));

  const chosen = normalized.find((opt) => opt.id === chosenId) ?? normalized[0];
  const unchosen = normalized.filter((opt) => opt.id !== chosen.id);

  let bestForgone: OpportunityChoiceOption;
  let allForgoneSum = 0;

  if (unchosen.length === 0) {
    bestForgone = { id: 'none', label: '无替代项', explicitValue: 0 };
  } else {
    bestForgone = unchosen[0];
    for (let i = 0; i < unchosen.length; i++) {
      const candidate = unchosen[i];
      allForgoneSum += candidate.explicitValue;
      if (candidate.explicitValue > bestForgone.explicitValue) {
        bestForgone = candidate;
      }
    }
  }

  const opportunityCost = bestForgone.explicitValue;
  const economicNetGain = chosen.explicitValue - opportunityCost;

  return {
    chosen,
    bestForgone,
    allForgoneSum,
    opportunityCost,
    economicNetGain,
  };
}

export function simulateFitnessGeneration(
  params: FitnessGenerationParams
): FitnessGenerationResult {
  const rawGen = Number.isFinite(params.generation) ? Math.round(params.generation) : 0;
  const generation = Math.max(0, Math.min(20, rawGen));

  const rawInitial =
    params.initialResistantRatio !== undefined && Number.isFinite(params.initialResistantRatio)
      ? params.initialResistantRatio
      : 0.05;
  let resistantRatio = Math.max(0, Math.min(1, rawInitial));

  const wResistant = params.antibioticActive ? 1.0 : 0.88;
  const wSensitive = params.antibioticActive ? 0.25 : 1.0;

  for (let g = 0; g < generation; g++) {
    const sensitiveRatioStep = 1 - resistantRatio;
    const meanW = resistantRatio * wResistant + sensitiveRatioStep * wSensitive;
    if (meanW > 0) {
      resistantRatio = Math.max(0, Math.min(1, (resistantRatio * wResistant) / meanW));
    }
  }

  const sensitiveRatio = Math.max(0, Math.min(1, 1 - resistantRatio));
  const meanFitness = Math.max(
    0,
    Math.min(1, resistantRatio * wResistant + sensitiveRatio * wSensitive)
  );

  let peakNote: string;
  if (params.antibioticActive) {
    if (resistantRatio >= 0.85) {
      peakNote = '抗生素持续施压下，耐药变异已沿局部上坡占据菌群主导，平均适应度逼近当前峰顶。';
    } else if (resistantRatio >= 0.3) {
      peakNote = '敏感菌大量被淘汰，原本罕见的耐药个体靠更高繁殖胜率迅速抬升占比。';
    } else {
      peakNote = '抗生素刚刚改写适应度地形，少数预存耐药变异开始获得繁殖优势。';
    }
  } else if (resistantRatio <= 0.15) {
    peakNote = '停用抗生素后，无耐药代价的敏感菌占据适应度高地，耐药占比回落至低位。';
  } else {
    peakNote = '缺少抗生素压力时，耐药代谢代价拉低相对胜率，敏感菌逐步重新夺回优势。';
  }

  return {
    generation,
    resistantRatio,
    sensitiveRatio,
    meanFitness,
    peakNote,
  };
}
