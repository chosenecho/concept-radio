import { lazy, memo, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import type { DiagramKind, DisciplineId, HighlightPart } from '../types';
import type { DisciplineDiagramProps } from './diagrams/svgDsl';
import { DYNAMIC_INTUITION_DIAGRAMS, DynamicIntuitionCanvas } from './DynamicIntuitionCanvas';

type LazyDiagram = LazyExoticComponent<ComponentType<DisciplineDiagramProps>>;

const DISCIPLINE_DIAGRAMS: Partial<Record<DisciplineId, LazyDiagram>> = {
  electrical: lazy(() => import('./diagrams/ElectricalDiagrams').then((m) => ({ default: m.ElectricalDiagram }))),
  philosophy: lazy(() => import('./diagrams/PhilosophyDiagrams').then((m) => ({ default: m.PhilosophyDiagram }))),
  systems: lazy(() => import('./diagrams/SystemsDiagrams').then((m) => ({ default: m.SystemsDiagram }))),
  economics: lazy(() => import('./diagrams/EconomicsDiagrams').then((m) => ({ default: m.EconomicsDiagram }))),
  computing: lazy(() => import('./diagrams/ComputingDiagrams').then((m) => ({ default: m.ComputingDiagram }))),
  law: lazy(() => import('./diagrams/LawDiagrams').then((m) => ({ default: m.LawDiagram }))),
  psychology: lazy(() => import('./diagrams/PsychologyDiagrams').then((m) => ({ default: m.PsychologyDiagram }))),
  medicine: lazy(() => import('./diagrams/MedicineDiagrams').then((m) => ({ default: m.MedicineDiagram }))),
  physics: lazy(() => import('./diagrams/PhysicsDiagrams').then((m) => ({ default: m.PhysicsDiagram }))),
  math: lazy(() => import('./diagrams/MathDiagrams').then((m) => ({ default: m.MathDiagram }))),
  biology: lazy(() => import('./diagrams/BiologyDiagrams').then((m) => ({ default: m.BiologyDiagram }))),
  chemistry: lazy(() => import('./diagrams/ChemistryDiagrams').then((m) => ({ default: m.ChemistryDiagram }))),
  mechanics: lazy(() => import('./diagrams/MechanicsDiagrams').then((m) => ({ default: m.MechanicsDiagram }))),
  security: lazy(() => import('./diagrams/SecurityDiagrams').then((m) => ({ default: m.SecurityDiagram }))),
  sociology: lazy(() => import('./diagrams/SociologyDiagrams').then((m) => ({ default: m.SociologyDiagram }))),
  business: lazy(() => import('./diagrams/BusinessDiagrams').then((m) => ({ default: m.BusinessDiagram }))),
  design: lazy(() => import('./diagrams/DesignDiagrams').then((m) => ({ default: m.DesignDiagram }))),
  geopolitics: lazy(() => import('./diagrams/GeopoliticsDiagrams').then((m) => ({ default: m.GeopoliticsDiagram }))),
  vibecoding: lazy(() => import('./diagrams/VibeCodingDiagrams').then((m) => ({ default: m.VibeCodingDiagram }))),
};

export interface DiagramStageProps {
  discipline: DisciplineId;
  diagram: DiagramKind;
  activePart: HighlightPart;
  accent: string;
  termName?: string;
}

function StaticDiagramSvg({
  Diagram,
  diagram,
  activePart,
  accent,
}: {
  Diagram: LazyDiagram;
  diagram: DiagramKind;
  activePart: HighlightPart;
  accent: string;
}) {
  return (
    <svg viewBox="0 0 360 190" className="diagram-svg" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <Diagram diagram={diagram} activePart={activePart} accent={accent} />
    </svg>
  );
}

export const DiagramStage = memo(function DiagramStage({
  discipline,
  diagram,
  activePart,
  accent,
  termName = '',
}: DiagramStageProps) {
  const showDynamic = DYNAMIC_INTUITION_DIAGRAMS.has(diagram);
  const Diagram = DISCIPLINE_DIAGRAMS[discipline];

  return (
    <div
      className={`diagram-stage ${showDynamic ? 'is-dynamic' : ''}`}
      role="img"
      aria-label={`${termName} ${showDynamic ? '动态直观演进图' : '结构示意图'}`.trim()}
    >
      {showDynamic || !Diagram ? (
        <DynamicIntuitionCanvas discipline={discipline} diagram={diagram} activePart={activePart} accent={accent} />
      ) : (
        <Suspense fallback={<div className="diagram-svg-fallback" aria-hidden="true" />}>
          <StaticDiagramSvg Diagram={Diagram} diagram={diagram} activePart={activePart} accent={accent} />
        </Suspense>
      )}
    </div>
  );
});
