export type {
  FitnessGenerationParams,
  FitnessGenerationResult,
  FlattenedSentence,
  LabKind,
  LessonExtension,
  LessonLabSpec,
  LessonViewState,
  OhmCircuitCurvePoint,
  OhmCircuitResult,
  OpportunityChoiceOption,
  OpportunityCostResult,
} from './types';

export { LESSON_EXTENSIONS, LESSON_EXTENSION_MAP } from './catalog';

export {
  computeOhmCircuit,
  evaluateOpportunityCost,
  flattenTermSentences,
  getLessonExtension,
  resolveLessonViewState,
  simulateFitnessGeneration,
} from './sync';
