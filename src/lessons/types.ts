export type LabKind =
  | 'ohm-circuit'
  | 'opportunity-cost-choice'
  | 'fitness-landscape';

export interface LessonLabSpec {
  kind: LabKind;
  title: string;
  subtitle: string;
  assumptionNote: string;
  launchLabel: string;
}

export interface LessonExtension {
  termId: string;
  version: string;
  expectedStageSentenceCounts: readonly number[];
  lab?: LessonLabSpec;
  listeningNote?: string;
}

export interface FlattenedSentence {
  globalIndex: number;
  stageIndex: number;
  sentenceIndex: number;
  text: string;
  startSec: number | null;
  endSec: number | null;
}


export interface LessonViewState {
  termId: string;
  contentVersion: string;
  hasExtension: boolean;
  versionMismatchFallback: boolean;
  hasExactTiming: boolean;
  stageIndex: number;
  sentenceIndex: number;
  globalSentenceIndex: number;
  totalSentences: number;
  sentences: readonly FlattenedSentence[];
  currentSentenceText: string;
  lab: LessonLabSpec | null;
}

export interface OhmCircuitCurvePoint {
  r: number;
  i: number;
}

export interface OhmCircuitResult {
  voltageV: number;
  resistanceOhm: number;
  currentA: number;
  powerW: number;
  isShortCircuitRisk: boolean;
  curvePoints: readonly OhmCircuitCurvePoint[];
}

export interface OpportunityChoiceOption {
  id: string;
  label: string;
  explicitValue: number;
}

export interface OpportunityCostResult {
  chosen: OpportunityChoiceOption;
  bestForgone: OpportunityChoiceOption;
  allForgoneSum: number;
  opportunityCost: number;
  economicNetGain: number;
}

export interface FitnessGenerationParams {
  antibioticActive: boolean;
  generation: number;
  initialResistantRatio?: number;
}

export interface FitnessGenerationResult {
  generation: number;
  resistantRatio: number;
  sensitiveRatio: number;
  meanFitness: number;
  peakNote: string;
}
