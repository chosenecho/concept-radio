import { Pause, X } from 'lucide-react';
import type { LessonLabSpec } from '../../lessons';
import { ModalDialog } from '../dialogs/ModalDialog';
import { FitnessLandscapeLab } from './FitnessLandscapeLab';
import { OhmLawLab } from './OhmLawLab';
import { OpportunityCostLab } from './OpportunityCostLab';

export interface ConceptLabModalProps {
  open: boolean;
  lab: LessonLabSpec | null;
  termName: string;
  pausedPositionLabel: string;
  onClose: () => void;
}

function renderLabBody(lab: LessonLabSpec) {
  switch (lab.kind) {
    case 'ohm-circuit':
      return <OhmLawLab />;
    case 'opportunity-cost-choice':
      return <OpportunityCostLab />;
    case 'fitness-landscape':
      return <FitnessLandscapeLab />;
  }
}

export function ConceptLabModal({
  open,
  lab,
  termName,
  pausedPositionLabel,
  onClose,
}: ConceptLabModalProps) {
  const isOpen = open && lab !== null;

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      labelledBy="concept-lab-title"
      className="detail-sheet lab-modal"
    >
      {lab ? (
        <>
          <div className="modal-sheet-head lab-modal-head">
            <div className="lab-modal-title-group">
              <span className="lab-modal-term">{termName}</span>
              <h2 id="concept-lab-title" className="modal-sheet-title lab-modal-title">
                {lab.title}
              </h2>
              {lab.subtitle ? (
                <p className="modal-sheet-sub lab-modal-subtitle">{lab.subtitle}</p>
              ) : null}
            </div>
            <button
              type="button"
              className="drawer-close lab-close-btn"
              onClick={onClose}
              aria-label="退出实验"
              title="退出实验 (Esc)"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="lab-pause-banner" role="status">
            <Pause size={14} aria-hidden="true" />
            <span>
              讲解已暂停在 {pausedPositionLabel} · 退出后点“继续讲解”恢复，不会突然出声
            </span>
          </div>

          <div className="modal-sheet-body lab-modal-body" key={lab.kind}>
            {renderLabBody(lab)}
          </div>

          <div className="lab-modal-footer">
            <button type="button" className="lab-done-btn" onClick={onClose}>
              完成实验，返回收听
            </button>
          </div>
        </>
      ) : null}
    </ModalDialog>
  );
}
