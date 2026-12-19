import { resolveListeningTerm } from '../episodes';
import { createEpisodeSearch } from '../library/episodeSearch';
import { useDeferredValue, useLayoutEffect, useMemo, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  FlaskConical,
  Headphones,
  Star,
  LibraryBig,
  ListMusic,
  ListPlus,
  Play,
  Radio,
  Search,
  X,
} from 'lucide-react';
import { TermDetailSheet } from '../components/dialogs/TermDetailSheet';
import { isWebSpeechAvailable } from '../playback/audioAvailability';
import {
  allTerms,
  DISCIPLINE_CATEGORIES,
  disciplineByIdMap,
  disciplines,
  getTermsByDiscipline,
  termByIdMap,
} from '../data';
import { LESSON_EXTENSION_MAP } from '../lessons';
import { EDITORIAL_SERIES, LISTENING_SERIES } from '../queue/editorial';
import type { QueueSourceId } from '../queue/types';
import type { DisciplineId, DisciplineMeta, TermEntry } from '../types';

const reader = import.meta.env.MODE === 'reader';
const views = [
  { label: '收藏', icon: Star },
  { label: '节目', icon: Radio },
  { label: '已录音', icon: Headphones },
  { label: '全库', icon: LibraryBig },
] as const;
type View = typeof views[number]['label'];

const featured = [LISTENING_SERIES, ...EDITORIAL_SERIES].filter(item => item.steps.length);

export interface ExploreScreenProps {
  activeSourceId: QueueSourceId;
  currentTermId: string;
  starredSet: ReadonlySet<string>;
  masteredSet: ReadonlySet<string>;
  upNextSet: ReadonlySet<string>;
  recordedTermIds: ReadonlySet<string>;
  onPlaySingle: (termId: string) => void;
  onEnqueueNext: (termId: string) => void;
  onSwitchSource: (sourceId: QueueSourceId, startTermId?: string) => void;
  onToggleStar: (termId: string) => void;
  onToggleMastered: (termId: string) => void;
  onOpenLabForTerm?: (termId: string) => void;
}

type CategoryFilter = '全部' | DisciplineMeta['category'];

const CATEGORY_FILTERS: readonly CategoryFilter[] = ['全部', ...DISCIPLINE_CATEGORIES];

function formatDisciplineRecordedRatio(
  recordedCount: number,
  totalCount: number,
): string {
  if (!recordedCount) return isWebSpeechAvailable() ? '朗读 / 阅读' : '阅读';
  return recordedCount === totalCount ? '全部已录音' : `已录音 ${recordedCount}/${totalCount}`;
}

interface TermRowCardProps {
  term: TermEntry;
  playbackId: string;
  discipline: DisciplineMeta | undefined;
  isCurrent: boolean;
  isRecorded: boolean;
  isMastered: boolean;
  isUpNext: boolean;
  hasExtension: boolean;
  onInspect: (termId: string) => void;
  onPlaySingle: (termId: string) => void;
  onEnqueueNext: (termId: string) => void;
}

function TermRowCard({
  term,
  playbackId,
  discipline,
  isCurrent,
  isRecorded,
  isMastered,
  isUpNext,
  hasExtension,
  onInspect,
  onPlaySingle,
  onEnqueueNext,
}: TermRowCardProps) {
  const readOnly = !isRecorded && !isWebSpeechAvailable();
  const action = isRecorded ? '播放这条' : readOnly ? '阅读原文' : '系统朗读';
  return (
    <li
      className={`term-row-card ${isCurrent ? 'is-current' : ''} ${isMastered ? 'is-mastered' : ''}`}
    >
      <button
        type="button"
        className="term-row-card-main"
        onClick={() => onInspect(term.id)}
        style={{ minHeight: 44 }}
      >
        <div className="term-row-card-head">
          <span className="term-row-card-title">{term.term}</span>
          {discipline && (
            <span className="term-row-card-disc">
              <span
                className="tab-dot"
                style={{ backgroundColor: discipline.accent }}
                aria-hidden="true"
              />
              <span>{discipline.name}</span>
            </span>
          )}
        </div>
        <div className="term-row-card-badges">
          <span className={`audio-badge ${isRecorded ? 'is-recorded' : 'is-fallback'}`}>
            {isRecorded ? (
              <Headphones size={12} aria-hidden="true" />
            ) : (
              <BookOpen size={12} aria-hidden="true" />
            )}
            <span>{isRecorded ? '已录音' : readOnly ? '仅阅读' : '朗读/阅读'}</span>
          </span>
          {hasExtension && (
            <span className="extension-badge">
              <FlaskConical size={12} aria-hidden="true" />
              <span>含实验</span>
            </span>
          )}
          {isCurrent && <span className="current-badge">当前收听</span>}
          {isMastered && <span className="mastered-tag">已掌握</span>}
        </div>
        <p className="term-row-card-tagline">{term.tagline}</p>
      </button>

      <div className="term-row-card-actions">
        <button
          type="button"
          className="term-action-btn primary"
          onClick={() => readOnly ? onInspect(term.id) : onPlaySingle(playbackId)}
          aria-label={`${action}：${term.term}`}
          style={{ minWidth: 44, minHeight: 44 }}
        >
          {readOnly ? <BookOpen size={18} aria-hidden="true" /> : <Play size={18} fill="currentColor" aria-hidden="true" />}
          <span>{action}</span>
        </button>
        {!readOnly && <button
          type="button"
          className={`term-action-btn ${isUpNext ? 'is-queued' : ''}`}
          aria-pressed={isUpNext}
          onClick={() => onEnqueueNext(playbackId)}
          aria-label={isUpNext ? `${term.term} 已在队列` : `接着听：${term.term}`}
          style={{ minWidth: 44, minHeight: 44 }}
        >
          {isUpNext ? (
            <Check size={20} aria-hidden="true" />
          ) : (
            <ListPlus size={20} aria-hidden="true" />
          )}
          <span>{isUpNext ? '已在队列' : '接着听'}</span>
        </button>}
      </div>
    </li>
  );
}

export function ExploreScreen({
  activeSourceId,
  currentTermId,
  starredSet,
  masteredSet,
  upNextSet,
  recordedTermIds,
  onPlaySingle,
  onEnqueueNext,
  onSwitchSource,
  onToggleStar,
  onToggleMastered,
  onOpenLabForTerm,
}: ExploreScreenProps) {
  const [view, setView] = useState<View>('节目');
  const [searchInput, setSearchInput] = useState('');
  const deferredQuery = useDeferredValue(searchInput);
  const activeQuery = searchInput.trim() === '' ? '' : deferredQuery.trim();
  const isSearchMode = activeQuery.length > 0;
  const activeView = isSearchMode && view === '节目' ? '全库' : view;

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('全部');
  const [selectedDisciplineId, setSelectedDisciplineId] = useState<DisciplineId | null>(null);
  const [detailTermId, setDetailTermId] = useState<string | null>(null);

  const index = useMemo(() => createEpisodeSearch(recordedTermIds), [recordedTermIds]);
  const recordings = index.recordedConcepts;
  const searchResults = useMemo(() => {
    const rows = index.search(activeQuery, view === '已录音');
    if (view === '收藏') return rows.filter(t => starredSet.has(t.id));
    return rows;
  }, [activeQuery, view, index, starredSet]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [activeQuery, view, selectedDisciplineId]);

  const filteredDisciplines = useMemo(
    () =>
      selectedCategory === '全部'
        ? disciplines
        : disciplines.filter((disc) => disc.category === selectedCategory),
    [selectedCategory],
  );

  const selectedDiscipline = selectedDisciplineId
    ? disciplineByIdMap.get(selectedDisciplineId)
    : undefined;
  const drillDownTerms = selectedDiscipline
    ? getTermsByDiscipline(selectedDiscipline.id)
    : [];

  const detailTerm = detailTermId ? (termByIdMap.get(detailTermId) ?? null) : null;

  function renderTerm(term: TermEntry) {
    const playbackId = index.keyFor(term);
    return (
      <TermRowCard
        key={playbackId}
        term={term}
        playbackId={playbackId}
        discipline={disciplineByIdMap.get(term.discipline)}
        isCurrent={playbackId === currentTermId}
        isRecorded={index.hasAudio(term)}
        isMastered={masteredSet.has(term.id)}
        isUpNext={upNextSet.has(playbackId)}
        hasExtension={Boolean(LESSON_EXTENSION_MAP.get(term.id)?.lab)}
        onInspect={setDetailTermId}
        onPlaySingle={onPlaySingle}
        onEnqueueNext={onEnqueueNext}
      />
    );
  }

  return (
    <div className="explore-screen">
      <header className="discovery-head">
        <h1>{reader ? '概念电台' : '探索'}</h1>
        <span>{allTerms.length} 个概念 · {reader ? '离线阅读' : recordings.size + ' 个已录音'}</span>
      </header>
      {/* 1. Search */}
      <div className="explore-search-bar">
        <label htmlFor="explore-search" className="visually-hidden">
          搜索概念
        </label>
        <div className="search-box explore-search-box">
          <Search size={16} className="muted-icon" aria-hidden="true" />
          <input
            id="explore-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="搜索概念、英文名或关键词"
            enterKeyHint="search"
            autoComplete="off"
          />
          {searchInput.length > 0 && (
            <button
              type="button"
              className="search-clear explore-search-clear"
              onClick={() => setSearchInput('')}
              aria-label="清空搜索"
              style={{ minWidth: 44, minHeight: 44 }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="discovery-views" role="group" aria-label="浏览范围">
        {views.map(({ label, icon: Icon }) => {
          if (label === '收藏' && !reader) return null;
          if (label === '已录音' && !recordings.size) return null;
          if (isSearchMode && label === '节目') return null;
          return (
            <button type="button" key={label} aria-pressed={activeView === label}
              onClick={() => { setSelectedDisciplineId(null); setView(label); }}>
              <Icon size={17} aria-hidden="true" />{label}
            </button>
          );
        })}
      </div>

      {isSearchMode || view === '已录音' || view === '收藏' ? (
        <section className="explore-section explore-search-results" aria-labelledby="explore-search-heading">
          <div className="explore-section-head">
            <h2 id="explore-search-heading" className="explore-section-title">
              {view === '收藏' ? '我的收藏' : isSearchMode ? '搜索结果' : '已录音概念与节目'}
            </h2>
            <span className="explore-section-meta" role="status" aria-live="polite">
              共 {searchResults.length} 条
            </span>
          </div>

          {searchResults.length === 0 ? (
            <div className="empty-note">
              <p className="empty-note-text">{!activeQuery ? '还没有收藏，在概念详情中点星标即可收藏。' : '没有找到匹配「' + activeQuery + '」的内容'}</p>
              <button
                type="button"
                className="pill-btn active"
                onClick={() => view === '已录音' || !activeQuery ? setView('全库') : setSearchInput('')}
                style={{ minHeight: 44 }}
              >
                {!activeQuery ? '浏览全库' : view === '已录音' ? '在全库搜索' : '清除关键词'}
              </button>
            </div>
          ) : (
            <ul className="term-row-list">
              {searchResults.map(renderTerm)}
            </ul>
          )}
        </section>
      ) : selectedDiscipline ? (
        <section className="disc-drill" aria-labelledby="disc-drill-title">
          <div className="disc-drill-nav">
            <button
              type="button"
              className="disc-drill-back-btn"
              onClick={() => setSelectedDisciplineId(null)}
              style={{ minWidth: 44, minHeight: 44 }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>返回全部主题</span>
            </button>

            {!reader && <button
              type="button"
              className="disc-drill-listen-btn"
              onClick={() => onSwitchSource(`disc:${selectedDiscipline.id}`)}
              style={{ minWidth: 44, minHeight: 44 }}
            >
              <Play size={15} aria-hidden="true" />
              <span>收听整科</span>
            </button>}
          </div>

          <header
            className="disc-drill-header"
            style={{ '--card-accent': selectedDiscipline.accent } as CSSProperties}
          >
            <div className="disc-drill-title-row">
              <span
                className="tab-dot"
                style={{ backgroundColor: selectedDiscipline.accent }}
                aria-hidden="true"
              />
              <h2 id="disc-drill-title" className="disc-drill-title">
                {selectedDiscipline.name}
              </h2>
              {activeSourceId === `disc:${selectedDiscipline.id}` && (
                <span className="series-active-badge" aria-current="true">
                  当前队列
                </span>
              )}
            </div>
            <p className="disc-drill-subtitle">{selectedDiscipline.subtitle}</p>
            <p className="disc-drill-desc">{selectedDiscipline.description}</p>
            <div className="disc-drill-stats">
              {(() => {
                const recCount = drillDownTerms.filter((t) => recordings.has(t.id)).length;
                const allRec = drillDownTerms.length > 0 && recCount === drillDownTerms.length;
                return (
                  <span className={`audio-badge ${allRec ? 'is-recorded' : 'is-fallback'}`}>
                    {allRec ? (
                      <Headphones size={12} aria-hidden="true" />
                    ) : (
                      <BookOpen size={12} aria-hidden="true" />
                    )}
                    <span>{formatDisciplineRecordedRatio(recCount, drillDownTerms.length)}</span>
                  </span>
                );
              })()}
              <span className="disc-drill-count">共 {drillDownTerms.length} 个概念</span>
            </div>
          </header>

          <ul className="term-row-list">
            {drillDownTerms.flatMap(index.rowsFor).map(renderTerm)}
          </ul>
        </section>
      ) : view === '节目' ? (
        <section className="explore-section" aria-labelledby="explore-series-heading">
          <div className="explore-section-head">
            <h2 id="explore-series-heading" className="explore-section-title">
              <span>精选专题</span>
            </h2>
            <span className="explore-section-meta">{featured.length} 组</span>
          </div>

          <div className="series-grid">
            {featured.map((series) => {
              const sourceId: QueueSourceId = `series:${series.id}`;
              const isActive = activeSourceId === sourceId;
              const recordedCount = series.steps.filter((step) =>
                step.episodeId || recordedTermIds.has(step.termId),
              ).length;
              const allRecorded =
                series.steps.length > 0 &&
                recordedCount === series.steps.length &&
                series.audioProfile === 'all-recorded';

              return (
                <article
                  key={series.id}
                  className={`series-card ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <div className="series-card-head">
                    <div className="series-card-titles">
                      <h3 className="series-card-title">
                        <button type="button" aria-controls={series.id + '-directory'}
                          onClick={() => document.getElementById(series.id + '-directory')?.querySelector('summary')?.click()}>
                          {series.title}
                        </button>
                      </h3>
                      {recordedCount > 0 && <p className="series-card-subtitle">{series.subtitle}</p>}
                    </div>
                    {!reader && <button
                      type="button"
                      className="series-listen-btn"
                      aria-label={series === LISTENING_SERIES ? '收听专题' : `切换到专题「${series.title}」`}
                      onClick={() => onSwitchSource(sourceId)}
                    >
                      {series === LISTENING_SERIES ? (
                        <><Play size={18} fill="currentColor" aria-hidden="true" />收听专题</>
                      ) : <ListMusic size={19} aria-hidden="true" />}
                    </button>}
                  </div>
                  <details className="series-directory" id={series.id + '-directory'}>
                    <summary>
                      <span>{series.steps.length} 篇{recordedCount > 0 && ' · 约 ' + series.estimatedMinutes + ' 分钟'}</span>
                      <span>{allRecorded ? '全部已录音' : isWebSpeechAvailable() ? '含朗读 / 阅读' : '阅读'}</span>
                      <span>目录 <ChevronDown size={15} aria-hidden="true" /></span>
                    </summary>
                    <ol className="series-step-list">
                      {series.steps.map((step, index) => {
                        const term = resolveListeningTerm(step.episodeId ?? step.termId);
                        if (!term) return null;
                        const stepRecorded = term.episode || recordedTermIds.has(term.id);
                        return (
                          <li key={step.episodeId ?? step.termId} className="series-step-item">
                            <button
                              type="button"
                              className="series-concept-chip"
                              onClick={() => step.episodeId ? onSwitchSource(sourceId, step.episodeId) : setDetailTermId(term.id)}
                              style={{ minHeight: 44 }}
                            >
                              <div className="series-concept-top">
                                <span className="series-step-num">{index + 1}</span>
                                <span className="series-concept-name">{term.term}</span>
                                <span
                                  className={`audio-badge compact ${
                                    stepRecorded ? 'is-recorded' : 'is-fallback'
                                  }`}
                                >
                                  {stepRecorded ? '已录音' : isWebSpeechAvailable() ? '朗读/阅读' : '阅读'}
                                </span>
                              </div>
                              <span className="series-bridge-reason">{term.id.startsWith('cr-') ? term.tagline : step.bridgeReason}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </details>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="explore-section" aria-labelledby="explore-disc-heading">
          <div className="explore-section-head">
            <h2 id="explore-disc-heading" className="explore-section-title">
              按学科浏览
            </h2>
            <span className="explore-section-meta">
              {disciplines.length} 学科 · {allTerms.length} 概念
            </span>
          </div>

          <div className="filter-pills explore-cat-pills" role="group" aria-label="按学科分类筛选">
            {CATEGORY_FILTERS.map((category) => {
              const pressed = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  className={`cat-pill ${pressed ? 'active' : ''}`}
                  aria-pressed={pressed}
                  onClick={() => setSelectedCategory(category)}
                  style={{ minHeight: 44 }}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="disc-grid">
            {filteredDisciplines.map((disc) => {
              const terms = getTermsByDiscipline(disc.id);
              const recordedCount = terms.filter((t) => recordings.has(t.id)).length;
              const masteredCount = terms.filter((t) => masteredSet.has(t.id)).length;
              const isDiscActive = activeSourceId === `disc:${disc.id}`;
              const allRecorded = terms.length > 0 && recordedCount === terms.length;

              return (
                <button
                  key={disc.id}
                  type="button"
                  className={`disc-card ${isDiscActive ? 'is-active' : ''}`}
                  onClick={() => setSelectedDisciplineId(disc.id)}
                  style={{ '--card-accent': disc.accent, minHeight: 44 } as CSSProperties}
                >
                  <div className="disc-card-top">
                    <span
                      className="tab-dot"
                      style={{ backgroundColor: disc.accent }}
                      aria-hidden="true"
                    />
                    <span className="disc-card-name">{disc.name}</span>
                    {isDiscActive && <span className="series-active-badge">当前队列</span>}
                  </div>
                  <div className="disc-card-subtitle">{disc.subtitle}</div>
                  <div className="disc-card-footer">
                    <span className={`audio-badge ${allRecorded ? 'is-recorded' : 'is-fallback'}`}>
                      {formatDisciplineRecordedRatio(recordedCount, terms.length)}
                    </span>
                    <span className="disc-card-mastered">
                      {masteredCount ? `已掌握 ${masteredCount}/${terms.length}` : `${terms.length} 个概念`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
      <TermDetailSheet
        term={detailTerm}
        open={detailTerm !== null}
        onClose={() => setDetailTermId(null)}
        isRecorded={detailTerm ? recordedTermIds.has(detailTerm.id) : false}
        isStarred={detailTerm ? starredSet.has(detailTerm.id) : false}
        isMastered={detailTerm ? masteredSet.has(detailTerm.id) : false}
        isUpNext={detailTerm ? upNextSet.has(detailTerm.id) : false}
        upNextSet={upNextSet}
        currentPlaybackId={currentTermId}
        isCurrent={detailTerm ? detailTerm.id === currentTermId : false}
        onPlaySingle={onPlaySingle}
        onEnqueueNext={onEnqueueNext}
        onToggleStar={onToggleStar}
        onToggleMastered={onToggleMastered}
        onOpenLab={onOpenLabForTerm}
        onSelectRelatedTerm={(relatedId) => setDetailTermId(relatedId)}
      />
    </div>
  );
}
