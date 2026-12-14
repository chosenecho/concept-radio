import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  BellOff,
  Check,
  ChevronDown,
  Compass,
  Gauge,
  Layers,
  MoreHorizontal,
  Pause,
  Play,
  Radio,
  Repeat,
  Repeat1,
  RotateCcw,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  allTerms,
  DISCIPLINE_CATEGORIES,
  disciplines,
  getTermById,
  getTermsByDiscipline,
} from './data';
import { DiagramStage } from './components/DiagramStage';
import {
  MP3_READY_DISCIPLINES,
  useConceptPlayer,
  type LoopMode,
} from './hooks/useConceptPlayer';
import type { DisciplineId, DisciplineMeta, TermEntry } from './types';

const RATE_OPTIONS: { value: number; label: string; desc: string }[] = [
  { value: 1, label: '1.0x', desc: '原速' },
  { value: 1.2, label: '1.2x', desc: '默认推荐' },
  { value: 1.5, label: '1.5x', desc: '高频速通' },
  { value: 2, label: '2.0x', desc: '极限刷耳' },
];
const RATES = RATE_OPTIONS.map((r) => r.value);
const STAR_STORAGE_KEY = 'concept-radio-stars-v1';
const MASTERED_STORAGE_KEY = 'concept-radio-mastered-v1';
const SKIP_MASTERED_STORAGE_KEY = 'concept-radio-skip-mastered-v1';
const ANNOUNCE_TITLE_STORAGE_KEY = 'concept-radio-announce-title-v1';
const SESSION_STORAGE_KEY = 'concept-radio-session-v2';
const RATE_STORAGE_KEY = 'concept-radio-rate-v1';

interface ToastState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

function loadSkipMastered(): boolean {
  try {
    const raw = localStorage.getItem(SKIP_MASTERED_STORAGE_KEY);
    if (raw === 'false') return false;
  } catch {
    // ignore
  }
  return true;
}

function loadAnnounceTitle(): boolean {
  try {
    return localStorage.getItem(ANNOUNCE_TITLE_STORAGE_KEY) === 'true';
  } catch {
    // ignore
  }
  return false;
}

function loadRate(): number {
  try {
    const raw = localStorage.getItem(RATE_STORAGE_KEY);
    const num = raw ? Number(raw) : NaN;
    if (RATES.includes(num)) return num;
  } catch {
    // ignore
  }
  return 1.2;
}

type SourceId =
  | `disc:${DisciplineId}`
  | `cat:${DisciplineMeta['category']}`
  | 'preset:l1-core'
  | 'preset:random'
  | 'preset:stars';

interface SavedSession {
  sourceId: SourceId;
  termId: string;
}

function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

function loadSession(): SavedSession {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return { sourceId: 'disc:electrical', termId: 'elec-vcr' };
    const parsed = JSON.parse(raw) as Partial<SavedSession>;
    if (typeof parsed.sourceId === 'string' && typeof parsed.termId === 'string') {
      return { sourceId: parsed.sourceId as SourceId, termId: parsed.termId };
    }
  } catch {
    // ignore
  }
  return { sourceId: 'disc:electrical', termId: 'elec-vcr' };
}

function shuffleIds(terms: TermEntry[]): string[] {
  const arr = terms.map((t) => t.id);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function App() {
  const initialSession = useMemo(loadSession, []);

  const [sourceId, setSourceId] = useState<SourceId>(initialSession.sourceId);
  const [currentTermId, setCurrentTermId] = useState<string>(initialSession.termId);
  const [view, setView] = useState<'radio' | 'glossary'>('radio');
  const [showPicker, setShowPicker] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showRateMenu, setShowRateMenu] = useState(false);
  const [pickerTab, setPickerTab] = useState<'playlists' | 'disciplines'>('playlists');
  const [activeCategory, setActiveCategory] = useState<'全部' | DisciplineMeta['category']>('全部');
  const [starredIds, setStarredIds] = useState<string[]>(() => loadStringArray(STAR_STORAGE_KEY));
  const [masteredIds, setMasteredIds] = useState<string[]>(() =>
    loadStringArray(MASTERED_STORAGE_KEY)
  );
  const [skipMastered, setSkipMastered] = useState<boolean>(loadSkipMastered);
  const [announceTitle, setAnnounceTitle] = useState<boolean>(loadAnnounceTitle);
  const [pinnedTermId, setPinnedTermId] = useState<string | null>(null);
  const [isSlashing, setIsSlashing] = useState<boolean>(false);
  const [loopMode, setLoopMode] = useState<LoopMode>('all');
  const [rate, setRate] = useState<number>(loadRate);

  useEffect(() => {
    try {
      localStorage.setItem(RATE_STORAGE_KEY, String(rate));
    } catch {
      // ignore
    }
  }, [rate]);

  useEffect(() => {
    try {
      localStorage.setItem(SKIP_MASTERED_STORAGE_KEY, String(skipMastered));
    } catch {
      // ignore
    }
  }, [skipMastered]);

  useEffect(() => {
    try {
      localStorage.setItem(ANNOUNCE_TITLE_STORAGE_KEY, String(announceTitle));
    } catch {
      // ignore
    }
  }, [announceTitle]);

  const [chimeEnabled, setChimeEnabled] = useState<boolean>(true);
  const [glossaryFilter, setGlossaryFilter] = useState<'all' | 'starred' | 'mastered'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [randomOrder, setRandomOrder] = useState<string[]>(() => shuffleIds(allTerms));
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const slashTimerRef = useRef<number | null>(null);

  const showToast = (msg: string, action?: { label: string; onAction: () => void }, durationMs = 2000) => {
    setToast({ message: msg, actionLabel: action?.label, onAction: action?.onAction });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), action ? Math.max(durationMs, 4000) : durationMs);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STAR_STORAGE_KEY, JSON.stringify(starredIds));
    } catch {
      // ignore
    }
  }, [starredIds]);

  useEffect(() => {
    try {
      localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify(masteredIds));
    } catch {
      // ignore
    }
  }, [masteredIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ sourceId, termId: currentTermId })
      );
    } catch {
      // ignore
    }
  }, [sourceId, currentTermId]);

  useEffect(() => {
    if (!showPicker && !showDetails) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPicker(false);
        setShowDetails(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showDetails, showPicker]);

  const { sourceName, rawSourceTerms } = useMemo(() => {
    if (sourceId === 'preset:l1-core') {
      return {
        sourceName: '18科基石速通',
        rawSourceTerms: allTerms.filter((t) => t.level === 1),
      };
    }
    if (sourceId === 'preset:random') {
      const termMap = new Map(allTerms.map((t) => [t.id, t]));
      const ordered = randomOrder
        .map((id) => termMap.get(id))
        .filter((t): t is TermEntry => Boolean(t));
      return {
        sourceName: '全站随机漫游',
        rawSourceTerms: ordered.length ? ordered : allTerms,
      };
    }
    if (sourceId === 'preset:stars') {
      const starred = allTerms.filter((t) => starredIds.includes(t.id));
      return {
        sourceName: '我的重点池',
        rawSourceTerms: starred.length ? starred : allTerms.slice(0, 16),
      };
    }
    if (sourceId.startsWith('cat:')) {
      const cat = sourceId.slice(4) as DisciplineMeta['category'];
      const discIds = new Set(disciplines.filter((d) => d.category === cat).map((d) => d.id));
      return {
        sourceName: `${cat}`,
        rawSourceTerms: allTerms.filter((t) => discIds.has(t.discipline)),
      };
    }
    const discId = sourceId.slice(5) as DisciplineId;
    const disc = disciplines.find((d) => d.id === discId) ?? disciplines[0];
    return {
      sourceName: disc.name,
      rawSourceTerms: getTermsByDiscipline(disc.id),
    };
  }, [sourceId, randomOrder, starredIds]);

  const starredInSource = useMemo(
    () => rawSourceTerms.filter((t) => starredIds.includes(t.id)),
    [rawSourceTerms, starredIds]
  );

  const usingFocusPool =
    (loopMode === 'focus' && starredInSource.length > 0) ||
    (sourceId === 'preset:stars' && starredIds.length > 0);
  const skipEffective = skipMastered && !usingFocusPool;

  const { playlist, isSourceCleared } = useMemo(() => {
    const base =
      loopMode === 'focus' && starredInSource.length > 0 ? starredInSource : rawSourceTerms;
    if (skipEffective) {
      const filtered = base.filter(
        (t) => !masteredIds.includes(t.id) || t.id === pinnedTermId
      );
      if (filtered.length > 0) {
        return { playlist: filtered, isSourceCleared: false };
      }
      return {
        playlist: base.length ? base : allTerms,
        isSourceCleared: base.length > 0,
      };
    }
    return {
      playlist: base.length ? base : allTerms,
      isSourceCleared: false,
    };
  }, [loopMode, masteredIds, pinnedTermId, rawSourceTerms, skipEffective, starredInSource]);

  useEffect(() => {
    if (loopMode === 'focus' && starredInSource.length === 0) {
      setLoopMode('all');
    }
  }, [loopMode, starredInSource.length]);

  const currentIndex = useMemo(() => {
    const idx = playlist.findIndex((t) => t.id === currentTermId);
    return idx >= 0 ? idx : 0;
  }, [playlist, currentTermId]);

  const currentTerm = playlist[currentIndex] ?? playlist[0];

  useEffect(() => {
    if (currentTerm && currentTerm.id !== currentTermId) {
      setCurrentTermId(currentTerm.id);
    }
  }, [currentTerm, currentTermId]);

  const activeDiscipline = useMemo(
    () => disciplines.find((d) => d.id === currentTerm.discipline) ?? disciplines[0],
    [currentTerm.discipline]
  );

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', activeDiscipline.accent);
    document.documentElement.style.setProperty(
      '--accent-soft',
      `color-mix(in oklab, ${activeDiscipline.accent} 16%, transparent)`
    );
  }, [activeDiscipline.accent]);

  const handleIndexChange = (nextIdx: number) => {
    const next = playlist[nextIdx];
    if (next) {
      if (pinnedTermId && next.id !== pinnedTermId) setPinnedTermId(null);
      setCurrentTermId(next.id);
    }
  };

  const {
    isPlaying,
    setIsPlaying,
    togglePlay,
    stageIndex,
    jumpToStage,
    advanceNext,
    advancePrev,
  } = useConceptPlayer({
    playlist,
    currentIndex,
    onIndexChange: handleIndexChange,
    loopMode,
    rate,
    chimeEnabled,
    announceTitle,
    disciplineName: activeDiscipline.name,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showPicker || showDetails) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        advanceNext();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        advancePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advanceNext, advancePrev, showDetails, showPicker, togglePlay]);

  const selectSource = (nextSource: SourceId, autoPlay = true) => {
    if (nextSource === 'preset:stars' && starredIds.length === 0) {
      showToast('先标几颗 ⭐ 重点词再开启');
      return;
    }
    if (nextSource === 'preset:random') {
      setRandomOrder(shuffleIds(allTerms));
    }
    setPinnedTermId(null);
    setSourceId(nextSource);
    setLoopMode('all');
    setShowPicker(false);
    setView('radio');
    if (autoPlay) setIsPlaying(true);
  };

  const toggleStar = (id: string) => {
    const removing = starredIds.includes(id);
    if (removing && loopMode === 'focus' && id === currentTerm.id) {
      setLoopMode('all');
    }
    setStarredIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    showToast(removing ? '已取消重点' : '已加入 ⭐ 重点');
  };

  const toggleMastered = (id: string) => {
    if (isSlashing && id === currentTerm.id) return;
    const termObj = getTermById(id);
    const termName = termObj?.term ?? '该词条';
    const already = masteredIds.includes(id);

    if (already) {
      setMasteredIds((prev) => prev.filter((item) => item !== id));
      if (pinnedTermId === id) setPinnedTermId(null);
      showToast(`已恢复「${termName}」`);
      return;
    }

    const prevTermId = currentTerm.id;
    const wasPlaying = isPlaying;

    const undoMaster = () => {
      if (slashTimerRef.current !== null) {
        window.clearTimeout(slashTimerRef.current);
        slashTimerRef.current = null;
      }
      setIsSlashing(false);
      setMasteredIds((prev) => prev.filter((item) => item !== id));
      setCurrentTermId(prevTermId);
      setToast(null);
      if (wasPlaying) setIsPlaying(true);
    };

    const remainingAfter = playlist.filter((t) => t.id !== id && !masteredIds.includes(t.id));
    const willClearAll = skipEffective && remainingAfter.length === 0;

    if (id === currentTerm.id && skipEffective) {
      setIsSlashing(true);
      if (willClearAll) {
        setMasteredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
        setPinnedTermId(null);
        setIsPlaying(false);
        showToast(`已斩「${termName}」· 本频道已全斩！`, { label: '撤销', onAction: undoMaster }, 4500);
        slashTimerRef.current = window.setTimeout(() => setIsSlashing(false), 350);
        return;
      }

      const nextTarget =
        playlist[(currentIndex + 1) % playlist.length]?.id === id
          ? remainingAfter[0]
          : playlist[(currentIndex + 1) % playlist.length];

      showToast(`已斩「${termName}」`, { label: '撤销', onAction: undoMaster }, 4000);
      slashTimerRef.current = window.setTimeout(() => {
        setMasteredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
        if (pinnedTermId === id) setPinnedTermId(null);
        if (nextTarget && nextTarget.id !== id) {
          setCurrentTermId(nextTarget.id);
        }
        window.setTimeout(() => setIsSlashing(false), 140);
      }, 220);
      return;
    }

    setMasteredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    showToast(
      skipEffective ? `已斩「${termName}」` : `已标「${termName}」为已斩（当前模式仍保留）`,
      { label: '撤销', onAction: undoMaster },
      4000
    );
  };

  const restoreAllMastered = () => {
    if (masteredIds.length === 0) return;
    const backup = [...masteredIds];
    setMasteredIds([]);
    showToast(`已恢复全部 ${backup.length} 个已斩词`, {
      label: '撤销',
      onAction: () => {
        setMasteredIds(backup);
        setToast(null);
      },
    }, 4000);
  };

  const jumpToTerm = (id: string, autoPlay = false) => {
    const target = getTermById(id);
    if (!target) return;
    const inCurrentRaw = rawSourceTerms.some((t) => t.id === id);
    if (!inCurrentRaw) {
      setSourceId(`disc:${target.discipline}`);
      setLoopMode('all');
    }
    if (masteredIds.includes(id) && skipMastered) {
      setPinnedTermId(id);
    } else {
      setPinnedTermId(null);
    }
    setCurrentTermId(id);
    setView('radio');
    setShowPicker(false);
    setShowDetails(false);
    if (autoPlay) setIsPlaying(true);
  };

  const selectRate = (nextRate: number) => {
    setRate(nextRate);
    setShowRateMenu(false);
    showToast(`语速已调至 ${Number.isInteger(nextRate) ? nextRate.toFixed(1) : nextRate}x`);
  };

  const cycleLoopMode = () => {
    if (loopMode === 'all') {
      setLoopMode(starredInSource.length > 0 ? 'focus' : 'single');
    } else if (loopMode === 'focus') {
      setLoopMode('single');
    } else {
      setLoopMode('all');
    }
  };

  const onStageTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onStageTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) advanceNext();
      else advancePrev();
    }
  };

  const activeStage = currentTerm.stages[stageIndex] ?? currentTerm.stages[0];
  const isStarred = starredIds.includes(currentTerm.id);
  const isMastered = masteredIds.includes(currentTerm.id);
  const scrubTerm = scrubIndex !== null ? playlist[scrubIndex] : null;

  const filteredCategories = useMemo(
    () => (activeCategory === '全部' ? DISCIPLINE_CATEGORIES : [activeCategory]),
    [activeCategory]
  );

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const groupedGlossary = useMemo(() => {
    if (trimmedQuery) {
      const hits = allTerms.filter(
        (t) =>
          t.term.toLowerCase().includes(trimmedQuery) ||
          t.enTerm.toLowerCase().includes(trimmedQuery) ||
          t.tagline.toLowerCase().includes(trimmedQuery)
      );
      return hits.length
        ? [{ level: 0, title: `命中 (${hits.length})`, items: hits }]
        : [];
    }
    if (glossaryFilter === 'starred') {
      const s = allTerms.filter((t) => starredIds.includes(t.id));
      return s.length ? [{ level: 0, title: `重点词 (${s.length})`, items: s }] : [];
    }
    if (glossaryFilter === 'mastered') {
      const termMap = new Map(allTerms.map((t) => [t.id, t]));
      const m = [...masteredIds]
        .reverse()
        .map((id) => termMap.get(id))
        .filter((t): t is TermEntry => Boolean(t));
      return m.length ? [{ level: 0, title: `最近已斩 (${m.length})`, items: m }] : [];
    }
    return [1, 2, 3]
      .map((lvl) => ({
        level: lvl,
        title: lvl === 1 ? 'L1 基石' : lvl === 2 ? 'L2 机制' : 'L3 展开',
        items: rawSourceTerms.filter((t) => t.level === lvl),
      }))
      .filter((g) => g.items.length > 0);
  }, [glossaryFilter, masteredIds, rawSourceTerms, starredIds, trimmedQuery]);

  return (
    <div className="mobile-frame">
      {view === 'radio' ? (
        <div
          className="calm-player"
          onTouchStart={onStageTouchStart}
          onTouchEnd={onStageTouchEnd}
        >
          {/* 1. Ultra-calm Top Bar: just Channel & Search */}
          <header className="calm-top">
            <button
              type="button"
              className="calm-channel-btn"
              onClick={() => setShowPicker(true)}
            >
              <span
                className="tab-dot"
                style={{ backgroundColor: activeDiscipline.accent }}
                aria-hidden="true"
              />
              <span className="calm-channel-name">{sourceName}</span>
              <ChevronDown size={15} className="muted-icon" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="calm-icon-btn"
              onClick={() => setView('glossary')}
              aria-label="搜词与词表"
            >
              <Search size={18} aria-hidden="true" />
            </button>
          </header>

          {/* 2. Breathing Center Stage: Term + Diagram + 3 tiny dots + 1 clean line */}
          <main className={`calm-stage ${isSlashing ? 'slashing' : ''}`}>
            {isSourceCleared ? (
              <div className="cleared-card">
                <div className="cleared-badge">🎉 频道已清空</div>
                <h1 className="cleared-title">已斩完「{sourceName}」全部 {rawSourceTerms.length} 词</h1>
                <p className="cleared-desc">
                  这一轮的核心黑话已经全部吃透。你可以直接切去下一个学科，或者关闭「跳过已斩」再整体复盘一遍。
                </p>
                <div className="cleared-actions">
                  <button
                    type="button"
                    className="cleared-btn primary"
                    onClick={() => setShowPicker(true)}
                  >
                    换个频道继续听
                  </button>
                  <button
                    type="button"
                    className="cleared-btn"
                    onClick={() => {
                      setSkipMastered(false);
                      setIsPlaying(true);
                    }}
                  >
                    全量复盘本频道
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="calm-heading">
                  <div className="calm-kicker">
                    {activeDiscipline.name} · {currentIndex + 1} / {playlist.length}
                  </div>
                  <h1 className="calm-title">{currentTerm.term}</h1>
                </div>

                <div className="calm-diagram-wrap">
                  <DiagramStage
                    discipline={currentTerm.discipline}
                    diagram={currentTerm.diagram}
                    activePart={activeStage.highlightPart}
                    accent={activeDiscipline.accent}
                    termName={currentTerm.term}
                  />
                </div>

                <div className="beat-dots" role="tablist" aria-label="播报节拍">
                  {currentTerm.stages.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === stageIndex}
                      aria-label={st.label}
                      className={`beat-dot ${idx === stageIndex ? 'active' : ''}`}
                      onClick={() => jumpToStage(idx)}
                    />
                  ))}
                </div>

                <p className="calm-subtitle" aria-live={isPlaying ? 'off' : 'polite'}>
                  {activeStage.spoken}
                </p>
              </>
            )}
          </main>

          {/* 3. Pure Bottom Controls (Spotify-style: thin line + 5 balanced buttons) */}
          <footer className="calm-controls" aria-label="播控栏">
            <div className="scrubber-wrap">
              {scrubTerm && (
                <div className="scrubber-preview">
                  {(scrubIndex ?? 0) + 1}/{playlist.length} · {scrubTerm.term}
                </div>
              )}
              <input
                type="range"
                className="scrubber-range"
                min={0}
                max={Math.max(0, playlist.length - 1)}
                value={scrubIndex ?? currentIndex}
                aria-label="拖动切词"
                onChange={(e) => setScrubIndex(Number(e.target.value))}
                onPointerUp={() => {
                  if (scrubIndex !== null) {
                    const target = playlist[scrubIndex];
                    if (target) setCurrentTermId(target.id);
                    setScrubIndex(null);
                  }
                }}
                onTouchEnd={() => {
                  if (scrubIndex !== null) {
                    const target = playlist[scrubIndex];
                    if (target) setCurrentTermId(target.id);
                    setScrubIndex(null);
                  }
                }}
              />
            </div>

            <div className="transport-row">
              <button
                type="button"
                className={`side-btn labeled ${isMastered ? 'mastered' : ''}`}
                disabled={isSlashing || isSourceCleared}
                onClick={() => toggleMastered(currentTerm.id)}
                aria-label={isMastered ? '恢复该词' : '斩词并跳过'}
                title={isMastered ? '恢复到连播列表' : '听懂了就斩掉，4秒内可一键撤销'}
              >
                {isMastered ? (
                  <RotateCcw size={18} aria-hidden="true" />
                ) : (
                  <Check size={18} aria-hidden="true" />
                )}
                <span className="side-btn-label">{isMastered ? '恢复' : '斩词'}</span>
              </button>

              <button
                type="button"
                className="skip-btn"
                onClick={advancePrev}
                aria-label="上一词"
              >
                <SkipBack size={24} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="big-play-btn"
                onClick={togglePlay}
                aria-label={isPlaying ? '暂停' : '播放'}
              >
                {isPlaying ? (
                  <Pause size={26} fill="currentColor" aria-hidden="true" />
                ) : (
                  <Play size={26} fill="currentColor" style={{ marginLeft: 2 }} aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                className="skip-btn"
                onClick={advanceNext}
                aria-label="下一词"
              >
                <SkipForward size={24} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="side-btn labeled"
                onClick={() => setShowDetails(true)}
                aria-label="展开体系与设置"
              >
                <MoreHorizontal size={18} aria-hidden="true" />
                <span className="side-btn-label">更多</span>
              </button>
            </div>
          </footer>
        </div>
      ) : (
        <div className="glossary-shell">
          <header className="calm-top">
            <button
              type="button"
              className="calm-channel-btn"
              onClick={() => setView('radio')}
            >
              <Radio size={15} style={{ color: 'var(--accent)' }} aria-hidden="true" />
              <span>返回电台</span>
            </button>
            <button
              type="button"
              className="calm-icon-btn"
              onClick={() => setShowPicker(true)}
              aria-label="切换歌单"
            >
              <Layers size={17} aria-hidden="true" />
            </button>
          </header>

          <main className="glossary-view">
            <div className="search-box">
              <Search size={15} className="muted-icon" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`搜 ${allTerms.length} 个词条...`}
                aria-label="搜索词条"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="清空"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </div>

            {!trimmedQuery && (
              <div className="filter-pills">
                <button
                  type="button"
                  className={`pill-btn ${glossaryFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setGlossaryFilter('all')}
                >
                  {sourceName} ({rawSourceTerms.length})
                </button>
                <button
                  type="button"
                  className={`pill-btn ${glossaryFilter === 'starred' ? 'active' : ''}`}
                  onClick={() => setGlossaryFilter('starred')}
                >
                  ⭐ 重点 ({starredIds.length})
                </button>
                <button
                  type="button"
                  className={`pill-btn ${glossaryFilter === 'mastered' ? 'active' : ''}`}
                  onClick={() => setGlossaryFilter('mastered')}
                >
                  ✓ 已斩 ({masteredIds.length})
                </button>
                {glossaryFilter === 'mastered' && masteredIds.length > 0 && (
                  <button
                    type="button"
                    className="pill-btn restore-all-btn"
                    onClick={restoreAllMastered}
                  >
                    <RotateCcw size={12} aria-hidden="true" />
                    <span>全部恢复</span>
                  </button>
                )}
              </div>
            )}

            {groupedGlossary.length === 0 ? (
              <div className="empty-note">暂无词条</div>
            ) : (
              groupedGlossary.map((group) => (
                <section key={group.level} className="level-group">
                  <h2 className="level-heading">{group.title}</h2>
                  <div className="term-list">
                    {group.items.map((item) => {
                      const active = item.id === currentTerm.id;
                      const starred = starredIds.includes(item.id);
                      const mastered = masteredIds.includes(item.id);
                      const disc = disciplines.find((d) => d.id === item.discipline);
                      return (
                        <div
                          key={item.id}
                          className={`term-row ${active ? 'current' : ''} ${mastered ? 'is-mastered' : ''}`}
                        >
                          <button
                            type="button"
                            className="term-row-main"
                            onClick={() => jumpToTerm(item.id, isPlaying)}
                          >
                            <div className="term-row-title">
                              {disc && (
                                <span
                                  className="tab-dot"
                                  style={{ backgroundColor: disc.accent }}
                                  aria-hidden="true"
                                />
                              )}
                              <span>{item.term}</span>
                            </div>
                            <div className="term-row-tag">{item.tagline}</div>
                          </button>

                          <button
                            type="button"
                            className={`mini-mark-btn ${mastered ? 'mastered' : ''}`}
                            onClick={() => toggleMastered(item.id)}
                            aria-label={mastered ? '恢复' : '斩了'}
                          >
                            {mastered ? (
                              <RotateCcw size={14} aria-hidden="true" />
                            ) : (
                              <Check size={14} aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            className={`mini-mark-btn ${starred ? 'starred' : ''}`}
                            onClick={() => toggleStar(item.id)}
                            aria-label="重点"
                          >
                            <Star
                              size={14}
                              fill={starred ? 'currentColor' : 'none'}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))
            )}
          </main>
        </div>
      )}

      {/* Quiet "More / Expand System & Settings" Sheet (hidden until tapped!) */}
      {showDetails && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="词条体系与播放设置"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowDetails(false);
              setShowRateMenu(false);
            }
          }}
        >
          <div className="detail-sheet">
            <div className="modal-sheet-head">
              <div>
                <div className="modal-sheet-title">{currentTerm.term}</div>
                <div className="modal-sheet-sub">{currentTerm.enTerm}</div>
              </div>
              <button
                type="button"
                className="drawer-close"
                onClick={() => {
                  setShowDetails(false);
                  setShowRateMenu(false);
                }}
                aria-label="关闭"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="detail-body">
              <div className="detail-actions-grid">
                <button
                  type="button"
                  className={`detail-action ${isStarred ? 'starred' : ''}`}
                  onClick={() => toggleStar(currentTerm.id)}
                >
                  <Star size={16} fill={isStarred ? 'currentColor' : 'none'} aria-hidden="true" />
                  <span>{isStarred ? '已重点' : '加重点'}</span>
                </button>
                <div className="rate-menu-anchor">
                  <button
                    type="button"
                    className={`detail-action ${showRateMenu ? 'active' : ''}`}
                    onClick={() => setShowRateMenu((v) => !v)}
                    aria-haspopup="menu"
                    aria-expanded={showRateMenu}
                  >
                    <Gauge size={16} aria-hidden="true" />
                    <span>{Number.isInteger(rate) ? rate.toFixed(1) : rate}x 语速</span>
                    <ChevronDown size={14} aria-hidden="true" />
                  </button>
                  {showRateMenu && (
                    <div className="rate-popover" role="menu" aria-label="选择语速档位">
                      {RATE_OPTIONS.map((opt) => {
                        const selected = opt.value === rate;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="menuitemradio"
                            aria-checked={selected}
                            className={`rate-option ${selected ? 'selected' : ''}`}
                            onClick={() => selectRate(opt.value)}
                          >
                            <span className="rate-opt-val">{opt.label}</span>
                            <span className="rate-opt-desc">{opt.desc}</span>
                            {selected && <Check size={14} className="rate-opt-check" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className={`detail-action ${loopMode !== 'all' ? 'active' : ''}`}
                  onClick={cycleLoopMode}
                >
                  {loopMode === 'single' ? (
                    <Repeat1 size={16} aria-hidden="true" />
                  ) : (
                    <Repeat size={16} aria-hidden="true" />
                  )}
                  <span>
                    {loopMode === 'single'
                      ? '单词循环'
                      : loopMode === 'focus'
                        ? '仅播重点'
                        : '顺序连播'}
                  </span>
                </button>
                <button
                  type="button"
                  className={`detail-action ${chimeEnabled ? 'active' : ''}`}
                  onClick={() => setChimeEnabled((c) => !c)}
                >
                  {chimeEnabled ? (
                    <Bell size={16} aria-hidden="true" />
                  ) : (
                    <BellOff size={16} aria-hidden="true" />
                  )}
                  <span>{chimeEnabled ? '提示音开' : '提示音关'}</span>
                </button>
              </div>

              <label className="skip-toggle-row">
                <span>
                  连播自动跳过「已斩」词
                  {usingFocusPool && <em className="skip-note">（重点池中暂不跳过）</em>}
                </span>
                <input
                  type="checkbox"
                  checked={skipMastered}
                  disabled={usingFocusPool}
                  onChange={(e) => setSkipMastered(e.target.checked)}
                />
              </label>

              <label className="skip-toggle-row">
                <span>
                  开场报幕词条名
                  <em className="skip-note">（独立音轨，关闭直奔正文）</em>
                </span>
                <input
                  type="checkbox"
                  checked={announceTitle}
                  onChange={(e) => setAnnounceTitle(e.target.checked)}
                />
              </label>

              <div className="detail-section">
                <div className="meta-label">智性分解</div>
                <div className="chip-row">
                  {currentTerm.deconstruct.map((item) => (
                    <span key={item} className="deconstruct-chip">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="detail-section">
                <div className="meta-label">体系展开 · 跳去关联词</div>
                <div className="chip-row">
                  {currentTerm.relatedIds.map((rid) => {
                    const rel = getTermById(rid);
                    if (!rel) return null;
                    return (
                      <button
                        key={rid}
                        type="button"
                        className="related-btn"
                        onClick={() => jumpToTerm(rid, isPlaying)}
                      >
                        <span>{rel.term}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Channel & Playlist Picker Sheet */}
      {showPicker && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="切换歌单或学科"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPicker(false);
          }}
        >
          <div className="modal-sheet">
            <div className="modal-sheet-head">
              <div>
                <div className="modal-sheet-title">选一个直接听</div>
                <div className="modal-sheet-sub">
                  已斩 {masteredIds.length} / {allTerms.length} 词
                </div>
              </div>
              <button
                type="button"
                className="drawer-close"
                onClick={() => setShowPicker(false)}
                aria-label="关闭"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="picker-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={pickerTab === 'playlists'}
                className={`picker-tab ${pickerTab === 'playlists' ? 'active' : ''}`}
                onClick={() => setPickerTab('playlists')}
              >
                <Sparkles size={14} aria-hidden="true" />
                <span>快捷歌单</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={pickerTab === 'disciplines'}
                className={`picker-tab ${pickerTab === 'disciplines' ? 'active' : ''}`}
                onClick={() => setPickerTab('disciplines')}
              >
                <Layers size={14} aria-hidden="true" />
                <span>18 学科</span>
              </button>
            </div>

            {pickerTab === 'disciplines' && (
              <div className="modal-sheet-cats">
                <div className="category-pills" role="tablist">
                  {(['全部', ...DISCIPLINE_CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={activeCategory === cat}
                      className={`cat-pill ${activeCategory === cat ? 'active' : ''}`}
                      onClick={() => setActiveCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="modal-sheet-body">
              {pickerTab === 'playlists' ? (
                <div className="preset-list">
                  <button
                    type="button"
                    className={`preset-card featured ${sourceId === 'preset:l1-core' ? 'active' : ''}`}
                    onClick={() => selectSource('preset:l1-core')}
                  >
                    <div className="preset-icon">
                      <Compass size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <div className="preset-title">18科基石速通</div>
                      <div className="preset-sub">只听每科最底层核心词，先通全图</div>
                    </div>
                  </button>

                  <div className="preset-row-2">
                    <button
                      type="button"
                      className={`preset-mini ${sourceId === 'preset:random' ? 'active' : ''}`}
                      onClick={() => selectSource('preset:random')}
                    >
                      <Shuffle size={15} aria-hidden="true" />
                      <span>随机漫游</span>
                    </button>
                    <button
                      type="button"
                      className={`preset-mini ${sourceId === 'preset:stars' ? 'active' : ''}`}
                      onClick={() => selectSource('preset:stars')}
                    >
                      <Star size={15} aria-hidden="true" />
                      <span>重点池 ({starredIds.length})</span>
                    </button>
                  </div>

                  <div className="channel-grid">
                    {DISCIPLINE_CATEGORIES.map((cat) => {
                      const catDiscs = disciplines.filter((d) => d.category === cat);
                      const catDiscIds = new Set(catDiscs.map((d) => d.id));
                      const catTerms = allTerms.filter((t) => catDiscIds.has(t.discipline));
                      const catMastered = catTerms.filter((t) => masteredIds.includes(t.id)).length;
                      return (
                        <button
                          key={cat}
                          type="button"
                          className={`channel-card ${sourceId === `cat:${cat}` ? 'active' : ''}`}
                          style={{ '--card-accent': catDiscs[0]?.accent } as React.CSSProperties}
                          onClick={() => selectSource(`cat:${cat}`)}
                        >
                          <div className="channel-card-top">
                            <span className="channel-name">{cat}</span>
                            <span className="channel-count">{catTerms.length}词</span>
                          </div>
                          <div className="channel-sub">已斩 {catMastered}</div>
                        </button>
                      );
                    })}
                  </div>

                  <label className="skip-toggle-row">
                    <span>连播自动跳过「已斩」词</span>
                    <input
                      type="checkbox"
                      checked={skipMastered}
                      onChange={(e) => setSkipMastered(e.target.checked)}
                    />
                  </label>
                </div>
              ) : (
                <div className="channel-groups">
                  {filteredCategories.map((cat) => {
                    const catItems = disciplines.filter((d) => d.category === cat);
                    return (
                      <div key={cat} className="channel-group">
                        <div className="channel-group-title">{cat}</div>
                        <div className="channel-grid">
                          {catItems.map((d) => {
                            const terms = getTermsByDiscipline(d.id);
                            const mastered = terms.filter((t) => masteredIds.includes(t.id)).length;
                            const hasHd = MP3_READY_DISCIPLINES.has(d.id);
                            return (
                              <button
                                key={d.id}
                                type="button"
                                className={`channel-card ${sourceId === `disc:${d.id}` ? 'active' : ''}`}
                                style={{ '--card-accent': d.accent } as React.CSSProperties}
                                onClick={() => selectSource(`disc:${d.id}`)}
                              >
                                <div className="channel-card-top">
                                  <span
                                    className="tab-dot"
                                    style={{ backgroundColor: d.accent }}
                                    aria-hidden="true"
                                  />
                                  <span className="channel-name">{d.name}</span>
                                  {hasHd && <span className="hd-badge">HD</span>}
                                </div>
                                <div className="channel-sub">
                                  已斩 {mastered}/{terms.length}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="snackbar-pill" role="status" aria-live="polite">
          <span className="snackbar-text">{toast.message}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              className="snackbar-action"
              onClick={toast.onAction}
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
