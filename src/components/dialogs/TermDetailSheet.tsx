import { ConceptExample } from '../ConceptExample';
import { episodesForTerm } from '../../episodes';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  FlaskConical,
  Headphones,
  ListPlus,
  Play,
  Star,
  X,
} from 'lucide-react';
import { disciplineByIdMap, termByIdMap } from '../../data';
import { LESSON_EXTENSION_MAP } from '../../lessons';
import type { TermEntry } from '../../types';
import { ModalDialog } from './ModalDialog';
import { useReading } from '../../hooks/useReading';
import { ReadingStatus } from '../ReadingStatus';
import { isWebSpeechAvailable } from '../../playback/audioAvailability';

export interface TermDetailSheetProps {
  term: TermEntry | null;
  open: boolean;
  onClose: () => void;
  isRecorded: boolean;
  isStarred: boolean;
  isMastered: boolean;
  isUpNext: boolean;
  upNextSet?: ReadonlySet<string>;
  currentPlaybackId?: string;
  isCurrent?: boolean;
  onPlaySingle: (termId: string) => void;
  onEnqueueNext: (termId: string) => void;
  onToggleStar: (termId: string) => void;
  onToggleMastered: (termId: string) => void;
  onOpenLab?: (termId: string) => void;
  onSelectRelatedTerm?: (termId: string) => void;
}

const STAGE_DISPLAY_LABELS: Readonly<Record<string, string>> = {
  core: '核心定义',
  flow: '运作原理',
  system: '延伸关联',
};

export function TermDetailSheet({
  term: baseTerm,
  open,
  onClose,
  isRecorded,
  isStarred,
  isMastered,
  isUpNext,
  upNextSet,
  currentPlaybackId,
  isCurrent = false,
  onPlaySingle,
  onEnqueueNext,
  onToggleStar,
  onToggleMastered,
  onOpenLab,
  onSelectRelatedTerm,
}: TermDetailSheetProps) {
  const reading = useReading(baseTerm, open);
  const term = baseTerm && reading.notes ? { ...baseTerm, ...reading.notes } : baseTerm;
  const episodes = term ? episodesForTerm(term.id) : [];
  const readOnly = !isRecorded && !isWebSpeechAvailable();
  const isOpen = open && term !== null;
  const discipline = term ? disciplineByIdMap.get(term.discipline) : undefined;
  const extension = term ? LESSON_EXTENSION_MAP.get(term.id) : undefined;

  const relatedTerms = term
    ? term.relatedIds
        .map((id) => termByIdMap.get(id))
        .filter((entry): entry is TermEntry => entry !== undefined)
    : [];

  const crossLinks = term?.crossLinks
    ? term.crossLinks
        .map((link) => {
          const target = termByIdMap.get(link.id);
          if (!target) return null;
          return {
            term: target,
            discipline: disciplineByIdMap.get(target.discipline),
            why: link.why,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
    : [];

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      labelledBy="term-detail-title"
      className="detail-sheet"
    >
      {term ? (
        <>
          <div className="modal-sheet-head detail-sheet-head">
            <div className="detail-sheet-title-group">
              <div className="detail-sheet-meta-row">
                {discipline && (
                  <span className="detail-disc-pill">
                    <span
                      className="tab-dot"
                      style={{ backgroundColor: discipline.accent }}
                      aria-hidden="true"
                    />
                    <span>{discipline.name}</span>
                  </span>
                )}
                <span className={`audio-badge ${isRecorded ? 'is-recorded' : 'is-fallback'}`}>
                  {isRecorded ? (
                    <Headphones size={12} aria-hidden="true" />
                  ) : (
                    <BookOpen size={12} aria-hidden="true" />
                  )}
                  <span>{isRecorded ? '已录音' : episodes.length ? '有录音节目' : readOnly ? '仅阅读' : '朗读/阅读'}</span>
                </span>
                {isCurrent && <span className="current-badge">当前收听</span>}
              </div>
              <h2 id="term-detail-title" className="modal-sheet-title">
                {term.term}
              </h2>
              <div className="modal-sheet-sub">{term.enTerm}</div>
            </div>
            <button
              type="button"
              className="drawer-close"
              onClick={onClose}
              aria-label="关闭概念详情"
              style={{ minWidth: 44, minHeight: 44 }}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="detail-body" key={term.id}>
            <ConceptExample key={term.id} term={term} />
            <p className="detail-tagline">{term.tagline}</p>

            {!isRecorded && extension?.listeningNote && (
              <p className="detail-listening-note" role="note">
                {extension.listeningNote}
              </p>
            )}

            {episodes.map(episode => {
              const queued = upNextSet?.has(episode.episodeId) ?? false;
              const current = currentPlaybackId === episode.episodeId;
              return (
                <div key={episode.episodeId} className="detail-actions-row">
                  <button className="detail-action" type="button" aria-current={current || undefined}
                    onClick={() => onPlaySingle(episode.episodeId)}>
                    <Play size={15} aria-hidden="true" />节目 · {episode.title}
                  </button>
                  <button className="detail-action" type="button" onClick={() => onEnqueueNext(episode.episodeId)}
                    disabled={current} aria-pressed={queued}
                    aria-label={current ? `正在收听「${episode.title}」` : queued ? `「${episode.title}」已在队列` : `将「${episode.title}」加入接着听`}>
                    {queued ? <Check size={15} aria-hidden="true" /> : <ListPlus size={15} aria-hidden="true" />}
                    {current ? '当前收听' : queued ? '已在队列' : '接着听'}
                  </button>
                </div>
              );
            })}
            {!isRecorded && <p className="detail-listening-note">
              {readOnly ? '本篇暂无录音，可在下方阅读全文。' : '原条目可直接阅读。系统朗读使用设备语音，部分设备需要联网。'}
            </p>}
            <div className="detail-actions-row" role="group" aria-label="概念操作">
              {!readOnly && <button
                type="button"
                className="detail-action primary"
                onClick={() => onPlaySingle(term.id)}
                style={{ minWidth: 44, minHeight: 44 }}
              >
                <Play size={15} aria-hidden="true" />
                <span>{episodes.length ? (isRecorded ? '播放原条目' : '朗读原条目') : isRecorded ? '播放这条' : '系统朗读'}</span>
              </button>}

              {!readOnly && <button
                type="button"
                className={`detail-action ${isUpNext ? 'active' : ''}`}
                aria-pressed={isUpNext}
                onClick={() => onEnqueueNext(term.id)}
                style={{ minWidth: 44, minHeight: 44 }}
              >
                {isUpNext ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <ListPlus size={15} aria-hidden="true" />
                )}
                <span>{isUpNext ? '已在队列' : episodes.length ? '原条目接着听' : '接着听'}</span>
              </button>}

              <button
                type="button"
                className={`detail-action ${isStarred ? 'starred' : ''}`}
                aria-pressed={isStarred}
                onClick={() => onToggleStar(term.id)}
                style={{ minWidth: 44, minHeight: 44 }}
              >
                <Star
                  size={15}
                  fill={isStarred ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>{isStarred ? '已收藏' : '收藏'}</span>
              </button>

              <button
                type="button"
                className={`detail-action ${isMastered ? 'active mastered' : ''}`}
                aria-pressed={isMastered}
                aria-label={isMastered ? `取消「${term.term}」已掌握` : `将「${term.term}」标为已掌握`}
                onClick={() => onToggleMastered(term.id)}
                style={{ minWidth: 44, minHeight: 44 }}
              >
                <Check size={15} aria-hidden="true" />
                <span>已掌握</span>
              </button>

              {extension?.lab && onOpenLab && (
                <button
                  type="button"
                  className="detail-action detail-lab-btn"
                  onClick={() => onOpenLab(term.id)}
                  aria-label={`打开互动实验：${extension.lab.title}`}
                  style={{ minWidth: 44, minHeight: 44 }}
                >
                  <FlaskConical size={15} aria-hidden="true" />
                  <span>互动实验</span>
                </button>
              )}
            </div>

            <section className="detail-section" aria-labelledby="detail-stages-heading">
              <h3 id="detail-stages-heading" className="meta-label">
                三段完整讲解
              </h3>
              <ol className="detail-stages-list">
                {term.stages.map((stage, idx) => (
                  <li key={stage.id} className="detail-stage-card">
                    <div className="detail-stage-head">
                      <span className="detail-stage-index">0{idx + 1}</span>
                      <span className="detail-stage-label">
                        {STAGE_DISPLAY_LABELS[stage.id] ?? stage.label}
                      </span>
                    </div>
                    <p className="detail-stage-text">{stage.spoken}</p>
                  </li>
                ))}
              </ol>
            </section>

            <ReadingStatus reading={reading} />
            {term.deconstruct.length > 0 && term.deconstruct.join('') !== term.stages.map(s => s.spoken).join('') && <section className="detail-section" aria-labelledby="detail-deconstruct-heading">
              <h3 id="detail-deconstruct-heading" className="meta-label">
                核心要点
              </h3>
              <ul className="deconstruct-list">
                {term.deconstruct.map((item) => (
                  <li key={item} className="deconstruct-item">
                    {item}
                  </li>
                ))}
              </ul>
            </section>}

            {term.formula && (
              <section className="detail-section" aria-labelledby="detail-formula-heading">
                <h3 id="detail-formula-heading" className="meta-label">
                  核心公式 / 规律
                </h3>
                <p className="detail-formula">{term.formula}</p>
              </section>
            )}

            {term.realWorld && (
              <section className="detail-section" aria-labelledby="detail-realworld-heading">
                <h3 id="detail-realworld-heading" className="meta-label">
                  现实映射
                </h3>
                <p className="detail-prose">{term.realWorld}</p>
              </section>
            )}

            {term.pitfall && (
              <section className="detail-section" aria-labelledby="detail-pitfall-heading">
                <h3 id="detail-pitfall-heading" className="meta-label">
                  常见误区
                </h3>
                <p className="detail-prose detail-pitfall">{term.pitfall}</p>
              </section>
            )}

            {relatedTerms.length > 0 && (
              <section className="detail-section" aria-labelledby="detail-related-heading">
                <h3 id="detail-related-heading" className="meta-label">
                  同科相关概念
                </h3>
                <div className="chip-row">
                  {relatedTerms.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      className="related-btn"
                      onClick={() => onSelectRelatedTerm?.(rel.id)}
                      style={{ minHeight: 44 }}
                    >
                      <span>{rel.term}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {crossLinks.length > 0 && (
              <section className="detail-section" aria-labelledby="detail-cross-heading">
                <h3 id="detail-cross-heading" className="meta-label">
                  跨学科同构关联
                </h3>
                <div className="cross-links-list">
                  {crossLinks.map((link) => (
                    <button
                      key={link.term.id}
                      type="button"
                      className="cross-link-btn"
                      onClick={() => onSelectRelatedTerm?.(link.term.id)}
                      style={{ minHeight: 44 }}
                    >
                      <div className="cross-link-top">
                        {link.discipline && (
                          <span className="cross-link-disc">
                            <span
                              className="tab-dot"
                              style={{ backgroundColor: link.discipline.accent }}
                              aria-hidden="true"
                            />
                            <span>{link.discipline.name}</span>
                          </span>
                        )}
                        <span className="cross-link-term">{link.term.term}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </div>
                      <span className="cross-link-why">{link.why}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </>
      ) : null}
    </ModalDialog>
  );
}
