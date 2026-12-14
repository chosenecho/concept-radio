import { lazy, Suspense, useEffect, useState } from 'react';
import type { DisciplineId, DiagramKind, HighlightPart } from '../types';
import {
  DYNAMIC_INTUITION_DIAGRAMS,
  DynamicIntuitionCanvas,
} from './DynamicIntuitionCanvas';

const ElectricalDiagram = lazy(() =>
  import('./ElectricalDiagrams').then((m) => ({ default: m.ElectricalDiagram }))
);
const PhilosophyDiagram = lazy(() =>
  import('./PhilosophyDiagrams').then((m) => ({ default: m.PhilosophyDiagram }))
);
const SystemsDiagram = lazy(() =>
  import('./diagrams/SystemsDiagrams').then((m) => ({ default: m.SystemsDiagram }))
);
const EconomicsDiagram = lazy(() =>
  import('./diagrams/EconomicsDiagrams').then((m) => ({ default: m.EconomicsDiagram }))
);
const ComputingDiagram = lazy(() =>
  import('./diagrams/ComputingDiagrams').then((m) => ({ default: m.ComputingDiagram }))
);
const LawDiagram = lazy(() =>
  import('./diagrams/LawDiagrams').then((m) => ({ default: m.LawDiagram }))
);
const PsychologyDiagram = lazy(() =>
  import('./diagrams/PsychologyDiagrams').then((m) => ({ default: m.PsychologyDiagram }))
);
const MedicineDiagram = lazy(() =>
  import('./diagrams/MedicineDiagrams').then((m) => ({ default: m.MedicineDiagram }))
);
const PhysicsDiagram = lazy(() =>
  import('./diagrams/PhysicsDiagrams').then((m) => ({ default: m.PhysicsDiagram }))
);
const MathDiagram = lazy(() =>
  import('./diagrams/MathDiagrams').then((m) => ({ default: m.MathDiagram }))
);
const BiologyDiagram = lazy(() =>
  import('./diagrams/BiologyDiagrams').then((m) => ({ default: m.BiologyDiagram }))
);
const ChemistryDiagram = lazy(() =>
  import('./diagrams/ChemistryDiagrams').then((m) => ({ default: m.ChemistryDiagram }))
);
const MechanicsDiagram = lazy(() =>
  import('./diagrams/MechanicsDiagrams').then((m) => ({ default: m.MechanicsDiagram }))
);
const SecurityDiagram = lazy(() =>
  import('./diagrams/SecurityDiagrams').then((m) => ({ default: m.SecurityDiagram }))
);
const SociologyDiagram = lazy(() =>
  import('./diagrams/SociologyDiagrams').then((m) => ({ default: m.SociologyDiagram }))
);
const BusinessDiagram = lazy(() =>
  import('./diagrams/BusinessDiagrams').then((m) => ({ default: m.BusinessDiagram }))
);
const DesignDiagram = lazy(() =>
  import('./diagrams/DesignDiagrams').then((m) => ({ default: m.DesignDiagram }))
);
const GeopoliticsDiagram = lazy(() =>
  import('./diagrams/GeopoliticsDiagrams').then((m) => ({ default: m.GeopoliticsDiagram }))
);
const VibeCodingDiagram = lazy(() =>
  import('./diagrams/VibeCodingDiagrams').then((m) => ({ default: m.VibeCodingDiagram }))
);

interface DiagramStageProps {
  discipline: DisciplineId;
  diagram: DiagramKind;
  activePart: HighlightPart;
  accent: string;
  termName: string;
}

export function DiagramStage({
  discipline,
  diagram,
  activePart,
  accent,
  termName,
}: DiagramStageProps) {
  const hasDynamic = DYNAMIC_INTUITION_DIAGRAMS.has(diagram);
  const [preferStatic, setPreferStatic] = useState(false);

  useEffect(() => {
    setPreferStatic(false);
  }, [diagram]);

  const showDynamic = hasDynamic && !preferStatic;

  const renderDiagram = () => {
    switch (discipline) {
      case 'electrical':
        return <ElectricalDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'philosophy':
        return <PhilosophyDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'systems':
        return <SystemsDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'economics':
        return <EconomicsDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'computing':
        return <ComputingDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'law':
        return <LawDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'psychology':
        return <PsychologyDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'medicine':
        return <MedicineDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'physics':
        return <PhysicsDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'math':
        return <MathDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'biology':
        return <BiologyDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'chemistry':
        return <ChemistryDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'mechanics':
        return <MechanicsDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'security':
        return <SecurityDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'sociology':
        return <SociologyDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'business':
        return <BusinessDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'design':
        return <DesignDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'geopolitics':
        return <GeopoliticsDiagram kind={diagram} active={activePart} accent={accent} />;
      case 'vibecoding':
        return <VibeCodingDiagram kind={diagram} active={activePart} accent={accent} />;
    }
  };

  return (
    <div
      className={`diagram-stage ${showDynamic ? 'is-dynamic' : ''}`}
      role="img"
      aria-label={`${termName} ${showDynamic ? '动态直观演进图' : '结构示意图'}`}
    >
      {hasDynamic && (
        <button
          type="button"
          className="stage-mode-pill"
          onClick={() => setPreferStatic((v) => !v)}
          title="切换精密动态直观与静态结构图"
        >
          {showDynamic ? '✦ 动态直观 · 切骨架' : '◇ 静态骨架 · 切动态'}
        </button>
      )}

      {showDynamic ? (
        <DynamicIntuitionCanvas
          discipline={discipline}
          diagram={diagram}
          activePart={activePart}
          accent={accent}
        />
      ) : (
        <svg
          viewBox="0 0 360 190"
          className="diagram-svg"
          preserveAspectRatio="xMidYMid meet"
        >
          <Suspense fallback={null}>{renderDiagram()}</Suspense>
        </svg>
      )}
    </div>
  );
}
