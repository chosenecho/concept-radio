import { lazy, memo, Suspense, useState, type ComponentType, type LazyExoticComponent } from 'react';
import type { DiagramKind, DisciplineId, HighlightPart } from '../types';
import type { DisciplineDiagramProps } from './diagrams/svgDsl';
import { DYNAMIC_INTUITION_DIAGRAMS, DynamicIntuitionCanvas } from './DynamicIntuitionCanvas';

type LazyDiagram = LazyExoticComponent<ComponentType<DisciplineDiagramProps>>;

const DISCIPLINE_DIAGRAMS: Record<DisciplineId, LazyDiagram> = {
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

const DIAGRAM_MODE_KEY = 'concept-radio-diagram-mode-v1';

function loadPreferStatic(): boolean {
  try {
    return localStorage.getItem(DIAGRAM_MODE_KEY) === 'static';
  } catch {
    return false;
  }
}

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
  const hasDynamic = DYNAMIC_INTUITION_DIAGRAMS.has(diagram);
  const [preferStatic, setPreferStatic] = useState<boolean>(loadPreferStatic);
  const showDynamic = hasDynamic && !preferStatic;
  const Diagram = DISCIPLINE_DIAGRAMS[discipline];

  const toggleMode = () => {
    setPreferStatic((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(DIAGRAM_MODE_KEY, next ? 'static' : 'dynamic');
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  return (
    <div className="diagram-stage-shell">
      {hasDynamic && (
        <div className="diagram-stage-toolbar">
          <button
            type="button"
            className="stage-mode-pill"
            onClick={toggleMode}
            aria-pressed={!showDynamic}
            title="切换精密动态直观与静态结构图"
          >
            {showDynamic ? '✦ 动态直观 · 切骨架' : '◇ 静态骨架 · 切动态'}
          </button>
        </div>
      )}
      <div
        className={`diagram-stage ${showDynamic ? 'is-dynamic' : ''}`}
        role="img"
        aria-label={`${termName} ${showDynamic ? '动态直观演进图' : '结构示意图'}`.trim()}
      >
        {showDynamic ? (
          <DynamicIntuitionCanvas discipline={discipline} diagram={diagram} activePart={activePart} accent={accent} />
        ) : (
          <Suspense fallback={<div className="diagram-svg-fallback" aria-hidden="true" />}>
            <StaticDiagramSvg Diagram={Diagram} diagram={diagram} activePart={activePart} accent={accent} />
          </Suspense>
        )}
      </div>
    </div>
  );
});
