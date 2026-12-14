import type { DisciplineId, DisciplineMeta, TermEntry } from '../types';

export type CrossLinkRow = readonly [id: string, why: string];

export interface TermExtras {
  spokenTitle?: string;
  titleAudioUrl?: string;
}

export interface DefineTermsOptions {
  stage2Label?: string;
  levelLabels?: Readonly<Record<1 | 2 | 3, string>>;
}

export type TermRow = readonly [
  id: string,
  level: 1 | 2 | 3,
  term: string,
  enTerm: string,
  tagline: string,
  spoken: readonly [core: string, flow: string, system: string],
  deconstruct: readonly string[],
  relatedIds: readonly string[],
  formula: string,
  realWorld: string,
  pitfall: string,
  crossLinks: readonly CrossLinkRow[],
  diagramOrExtras?: string | TermExtras,
  extras?: TermExtras,
];

export type DisciplineRow = readonly [
  id: DisciplineId,
  name: string,
  subtitle: string,
  category: DisciplineMeta['category'],
  accent: string,
  description: string,
];

const LEVEL_LABELS: Readonly<Record<1 | 2 | 3, string>> = {
  1: '基石',
  2: '核心机制',
  3: '系统展开',
};

// Preserve original per-discipline key ordering for byte-identical serialization
const DIAGRAM_FIRST_DISCIPLINES: ReadonlySet<DisciplineId> = new Set<DisciplineId>([
  'electrical',
  'economics',
  'medicine',
  'physics',
  'biology',
  'chemistry',
  'business',
]);

export function defineTerms(
  discipline: DisciplineId,
  rows: readonly TermRow[],
  stage2LabelOrOptions: string | DefineTermsOptions = '怎么动',
): TermEntry[] {
  const stage2Label =
    typeof stage2LabelOrOptions === 'string'
      ? stage2LabelOrOptions
      : (stage2LabelOrOptions.stage2Label ?? '怎么动');
  const levelLabels =
    typeof stage2LabelOrOptions === 'string'
      ? LEVEL_LABELS
      : (stage2LabelOrOptions.levelLabels ?? LEVEL_LABELS);
  const diagramFirst = DIAGRAM_FIRST_DISCIPLINES.has(discipline);
  return rows.map((row) => {
    const [
      id,
      level,
      term,
      enTerm,
      tagline,
      spoken,
      deconstruct,
      relatedIds,
      formula,
      realWorld,
      pitfall,
      crossLinks,
      diagramOrExtras,
      trailingExtras,
    ] = row;

    const customDiagram = typeof diagramOrExtras === 'string' ? diagramOrExtras : undefined;
    const resolvedExtras =
      typeof diagramOrExtras === 'object' && diagramOrExtras !== null
        ? diagramOrExtras
        : trailingExtras;

    const levelLabel = levelLabels[level];
    const diagram = customDiagram ?? id;
    const audioUrl = `/audio/${discipline}/${id}.mp3`;
    const stages: TermEntry['stages'] = [
      { id: 'core', label: '一刀见血', spoken: spoken[0], highlightPart: 'core' },
      { id: 'flow', label: stage2Label, spoken: spoken[1], highlightPart: 'flow' },
      { id: 'system', label: '连到哪', spoken: spoken[2], highlightPart: 'system' },
    ];
    const deconstructList = [...deconstruct];
    const relatedList = [...relatedIds];
    const crossLinkList = crossLinks.map(([cid, why]) => ({ id: cid, why }));

    const extraFields: TermExtras = {};
    if (resolvedExtras?.spokenTitle !== undefined) {
      extraFields.spokenTitle = resolvedExtras.spokenTitle;
    }
    if (resolvedExtras?.titleAudioUrl !== undefined) {
      extraFields.titleAudioUrl = resolvedExtras.titleAudioUrl;
    }

    if (diagramFirst) {
      return {
        id,
        discipline,
        level,
        levelLabel,
        term,
        enTerm,
        tagline,
        diagram,
        audioUrl,
        stages,
        deconstruct: deconstructList,
        relatedIds: relatedList,
        formula,
        realWorld,
        pitfall,
        crossLinks: crossLinkList,
        ...extraFields,
      };
    }

    return {
      id,
      discipline,
      level,
      levelLabel,
      term,
      enTerm,
      tagline,
      formula,
      realWorld,
      pitfall,
      diagram,
      audioUrl,
      stages,
      deconstruct: deconstructList,
      relatedIds: relatedList,
      crossLinks: crossLinkList,
      ...extraFields,
    };
  });
}

export function defineDisciplines(rows: readonly DisciplineRow[]): DisciplineMeta[] {
  return rows.map(([id, name, subtitle, category, accent, description]) => ({
    id,
    name,
    subtitle,
    category,
    accent,
    description,
  }));
}
