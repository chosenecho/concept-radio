export type DisciplineId =
  | 'electrical'
  | 'philosophy'
  | 'systems'
  | 'economics'
  | 'computing'
  | 'law'
  | 'psychology'
  | 'medicine'
  | 'physics'
  | 'math'
  | 'biology'
  | 'chemistry'
  | 'mechanics'
  | 'security'
  | 'sociology'
  | 'business'
  | 'design'
  | 'geopolitics'
  | 'vibecoding'
  | 'frontend'
  | 'backend'
  | 'swe'
  | 'cs-systems'
  | 'algorithms';

export type DiagramKind = string;

export type HighlightPart = 'core' | 'flow' | 'system';

export interface TermStage {
  id: string;
  label: string;
  spoken: string;
  highlightPart: HighlightPart;
}

export interface CrossLink {
  id: string;
  why: string;
}

export interface TermEntry {
  id: string;
  discipline: DisciplineId;
  level: 1 | 2 | 3;
  levelLabel: string;
  term: string;
  enTerm: string;
  tagline: string;
  formula?: string;
  pitfall?: string;
  realWorld?: string;
  diagram: DiagramKind;
  audioUrl: string;
  stages: TermStage[];
  deconstruct: string[];
  relatedIds: string[];
  crossLinks?: CrossLink[];
}

export interface DisciplineMeta {
  id: DisciplineId;
  name: string;
  subtitle: string;
  category: '工程与硬件' | '数理与自然' | '商业与法政' | '人文与认知';
  accent: string;
  description: string;
}
