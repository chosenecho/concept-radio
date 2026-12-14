import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight, Bell, BellOff, Check, ChevronDown, Compass, Gauge, Layers, MoreHorizontal,
  Pause, Play, Radio, Repeat, Repeat1, RotateCcw, Search, Shuffle, SkipBack, SkipForward,
  Sparkles, Star, X,
} from 'lucide-react';
import {
  allTerms, countMasteredByCategory, countMasteredByDiscipline, DISCIPLINE_CATEGORIES,
  disciplineByIdMap, disciplines, getTermsByDiscipline, searchTerms, termByIdMap,
} from './data';
import { DiagramStage } from './components/DiagramStage';
import { MP3_READY_DISCIPLINES, splitSentences, useConceptPlayer, type LoopMode } from './hooks/useConceptPlayer';
import type { DisciplineId, DisciplineMeta, TermEntry } from './types';

export type SourceId =
  | `disc:${DisciplineId}`
  | `cat:${DisciplineMeta['category']}`
  | 'preset:l1-core'
  | 'preset:random'
  | 'preset:stars';

interface ToastState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const RATE_OPTIONS = [
  { value: 1, label: '1.0x', desc: '原速' },
  { value: 1.2, label: '1.2x', desc: '默认推荐' },
  { value: 1.5, label: '1.5x', desc: '高频速通' },
  { value: 2, label: '2.0x', desc: '极限刷耳' },
] as const;
const VALID_RATES = new Set<number>(RATE_OPTIONS.map((r) => r.value));
const VALID_CATEGORIES = new Set<string>(DISCIPLINE_CATEGORIES);
const SKIP_SHORTCUT_TAGS = new Set(['INPUT', 'TEXTAREA', 'BUTTON', 'SELECT']);
const SCRUB_COMMIT_KEYS = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown',
]);

const STAR_KEY = 'concept-radio-stars-v1';
const MASTERED_KEY = 'concept-radio-mastered-v1';
const SKIP_MASTERED_KEY = 'concept-radio-skip-mastered-v1';
const ANNOUNCE_TITLE_STORAGE_KEY = 'concept-radio-announce-title-v1';
const SESSION_KEY = 'concept-radio-session-v2';
const RATE_KEY = 'concept-radio-rate-v1';
const LOOP_MODE_KEY = 'concept-radio-loop-v1';
const CHIME_KEY = 'concept-radio-chime-v1';
const VALID_LOOP_MODES = new Set<LoopMode>(['all', 'focus', 'single']);
const DEFAULT_SESSION: { sourceId: SourceId; termId: string } = {
  sourceId: 'disc:electrical',
  termId: 'elec-vcr',
};

const L1_CORE_TERMS = allTerms.filter((t) => t.level === 1);
const DISCIPLINES_BY_CATEGORY = new Map<DisciplineMeta['category'], DisciplineMeta[]>(
  DISCIPLINE_CATEGORIES.map((cat) => [cat, disciplines.filter((d) => d.category === cat)])
);
const TERMS_BY_CATEGORY = new Map<DisciplineMeta['category'], TermEntry[]>(
  DISCIPLINE_CATEGORIES.map((cat) => {
    const ids = new Set((DISCIPLINES_BY_CATEGORY.get(cat) ?? []).map((d) => d.id));
    return [cat, allTerms.filter((t) => ids.has(t.discipline))];
  })
);

export function isValidSourceId(id: unknown): id is SourceId {
  if (typeof id !== 'string') return false;
  if (id === 'preset:l1-core' || id === 'preset:random' || id === 'preset:stars') return true;
  if (id.startsWith('cat:')) return VALID_CATEGORIES.has(id.slice(4));
  if (id.startsWith('disc:')) return disciplineByIdMap.has(id.slice(5) as DisciplineId);
  return false;
}

export function parseSession(raw: unknown): { sourceId: SourceId; termId: string } {
  let obj: unknown = raw;
  if (typeof raw === 'string') {
    try { obj = JSON.parse(raw); } catch { return DEFAULT_SESSION; }
  }
  if (!obj || typeof obj !== 'object') return DEFAULT_SESSION;
  const { sourceId, termId } = obj as { sourceId?: unknown; termId?: unknown };
  return {
    sourceId: isValidSourceId(sourceId) ? sourceId : DEFAULT_SESSION.sourceId,
    termId: typeof termId === 'string' && termByIdMap.has(termId) ? termId : DEFAULT_SESSION.termId,
  };
}

export function parseTermIdList(raw: unknown): string[] {
  let arr: unknown = raw;
  if (typeof raw === 'string') {
    try { arr = JSON.parse(raw); } catch { return []; }
  }
  if (!Array.isArray(arr)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of arr) {
    if (typeof item === 'string' && !seen.has(item) && termByIdMap.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function wouldTriggerGlobalShortcut(params: {
  code: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  view: 'radio' | 'glossary';
  tagName: string;
  isContentEditable?: boolean;
  isSourceCleared: boolean;
}): boolean {
  if (params.view !== 'radio' || params.isSourceCleared) return false;
  if (params.ctrlKey || params.metaKey || params.altKey || params.isContentEditable) return false;
  if (SKIP_SHORTCUT_TAGS.has(params.tagName.toUpperCase())) return false;
  return params.code === 'Space' || params.code === 'ArrowRight' || params.code === 'ArrowLeft';
}

export function resolveNextAfterSlash(
  playlist: readonly TermEntry[],
  currentIndex: number,
  masteredSet: ReadonlySet<string>,
  slashingId: string
): TermEntry | null {
  const len = playlist.length;
  if (len === 0) return null;
  const start = ((currentIndex % len) + len) % len;
  for (let step = 1; step <= len; step++) {
    const cand = playlist[(start + step) % len];
    if (cand && cand.id !== slashingId && !masteredSet.has(cand.id)) return cand;
  }
  return null;
}

function readStorage(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

function loadBool(key: string, fallback: boolean): boolean {
  const raw = readStorage(key);
  return raw === null ? fallback : raw === 'true';
}

function usePersistedState<T>(key: string, init: () => T, serialize: (v: T) => string = JSON.stringify) {
  const [state, setState] = useState<T>(init);
  const mountedRef = useRef(false);
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    try { localStorage.setItem(key, serialize(state)); } catch { /* ignore */ }
  }, [key, serialize, state]);
  return [state, setState] as const;
}

function shuffleIds(terms: readonly TermEntry[]): string[] {
  const arr = terms.map((t) => t.id);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function ModalDialog({
  open,
  onClose,
  labelledBy,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  className: string;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const invokerRef = useRef<HTMLElement | null>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        const active = document.activeElement;
        invokerRef.current = active instanceof HTMLElement ? active : null;
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
      }
    } else if (dialog.open) {
      dialog.close();
      const invoker = invokerRef.current;
      invokerRef.current = null;
      if (invoker && invoker.isConnected) {
        invoker.focus();
      }
    }
  }, [open]);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return (
    <dialog
      ref={dialogRef}
      className={`native-modal-dialog ${className}`}
      aria-labelledby={open ? labelledBy : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutside(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutside(e)) onClose();
        pressedOutsideRef.current = false;
      }}
    >
      {open ? children : null}
    </dialog>
  );
}

export function App() {
  const initialSession = useMemo(() => parseSession(readStorage(SESSION_KEY)), []);

  const [sourceId, setSourceId] = useState<SourceId>(initialSession.sourceId);
  const [currentTermId, setCurrentTermId] = useState<string>(initialSession.termId);
  const [view, setView] = useState<'radio' | 'glossary'>('radio');
  const [showPicker, setShowPicker] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [pickerTab, setPickerTab] = useState<'playlists' | 'disciplines'>('playlists');
  const [activeCategory, setActiveCategory] = useState<'全部' | DisciplineMeta['category']>('全部');
  const [starredIds, setStarredIds] = usePersistedState<string[]>(STAR_KEY, () => parseTermIdList(readStorage(STAR_KEY)));
  const [masteredIds, setMasteredIds] = usePersistedState<string[]>(MASTERED_KEY, () => parseTermIdList(readStorage(MASTERED_KEY)));
  const [skipMastered, setSkipMastered] = usePersistedState<boolean>(
    SKIP_MASTERED_KEY,
    () => loadBool(SKIP_MASTERED_KEY, true),
    String
  );
  const [announceTitle, setAnnounceTitle] = usePersistedState<boolean>(
    ANNOUNCE_TITLE_STORAGE_KEY,
    () => loadBool(ANNOUNCE_TITLE_STORAGE_KEY, false),
    String
  );
  const [rate, setRate] = usePersistedState<number>(
    RATE_KEY,
    () => {
      const n = Number(readStorage(RATE_KEY));
      return VALID_RATES.has(n) ? n : 1.2;
    },
    String
  );
  const [loopMode, setLoopMode] = usePersistedState<LoopMode>(
    LOOP_MODE_KEY,
    () => {
      const raw = readStorage(LOOP_MODE_KEY) as LoopMode | null;
      return raw && VALID_LOOP_MODES.has(raw) ? raw : 'all';
    },
    String
  );
  const [chimeEnabled, setChimeEnabled] = usePersistedState<boolean>(
    CHIME_KEY,
    () => loadBool(CHIME_KEY, true),
    String
  );

  const [pinnedTermId, setPinnedTermId] = useState<string | null>(null);
  const [isSlashing, setIsSlashing] = useState(false);
  const [glossaryFilter, setGlossaryFilter] = useState<'all' | 'starred' | 'mastered'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);
  const [randomOrder, setRandomOrder] = useState<string[]>(() => shuffleIds(allTerms));
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastRef = useRef<HTMLDivElement | null>(null);
  const slashTimerRef = useRef<number | null>(null);
  const slashEndTimerRef = useRef<number | null>(null);
  const sessionMountedRef = useRef(false);

  const starredSet = useMemo(() => new Set(starredIds), [starredIds]);
  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);
  const masteredByDiscipline = useMemo(() => countMasteredByDiscipline(masteredIds), [masteredIds]);
  const masteredByCategory = useMemo(() => countMasteredByCategory(masteredIds), [masteredIds]);

  const clearSlashTimers = useCallback(() => {
    if (slashTimerRef.current !== null) { window.clearTimeout(slashTimerRef.current); slashTimerRef.current = null; }
    if (slashEndTimerRef.current !== null) { window.clearTimeout(slashEndTimerRef.current); slashEndTimerRef.current = null; }
  }, []);

  useEffect(() => () => {
    clearSlashTimers();
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
  }, [clearSlashTimers]);

  const showToast = (msg: string, action?: { label: string; onAction: () => void }, durationMs = 2000) => {
    setToast({ message: msg, actionLabel: action?.label, onAction: action?.onAction });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), action ? Math.max(durationMs, 4000) : durationMs);
  };

  useEffect(() => {
    if (!sessionMountedRef.current) { sessionMountedRef.current = true; return; }
    try { localStorage.setItem(SESSION_KEY, JSON.stringify({ sourceId, termId: currentTermId })); } catch { /* ignore */ }
  }, [sourceId, currentTermId]);

  useEffect(() => {
    if (sourceId === 'preset:stars' && starredIds.length === 0) setSourceId('disc:electrical');
  }, [sourceId, starredIds.length]);

  useEffect(() => {
    const el = toastRef.current;
    if (!el || !toast) return;
    if (typeof el.showPopover === 'function') {
      try {
        if (!el.matches(':popover-open')) el.showPopover();
      } catch {
        /* ignore */
      }
    }
  }, [toast, showDetails, showPicker]);

  const { sourceName, rawSourceTerms } = useMemo(() => {
    if (sourceId === 'preset:l1-core') return { sourceName: `${disciplines.length}科基石速通`, rawSourceTerms: L1_CORE_TERMS };
    if (sourceId === 'preset:random') {
      const ordered = randomOrder.map((id) => termByIdMap.get(id)).filter((t): t is TermEntry => Boolean(t));
      return { sourceName: '全站随机漫游', rawSourceTerms: ordered.length ? ordered : allTerms };
    }
    if (sourceId === 'preset:stars') {
      const starred = starredIds.map((id) => termByIdMap.get(id)).filter((t): t is TermEntry => Boolean(t));
      return { sourceName: '我的重点池', rawSourceTerms: starred.length ? starred : getTermsByDiscipline('electrical') };
    }
    if (sourceId.startsWith('cat:')) {
      const cat = sourceId.slice(4) as DisciplineMeta['category'];
      return { sourceName: cat, rawSourceTerms: TERMS_BY_CATEGORY.get(cat) ?? allTerms };
    }
    const disc = disciplineByIdMap.get(sourceId.slice(5) as DisciplineId) ?? disciplines[0];
    return { sourceName: disc.name, rawSourceTerms: getTermsByDiscipline(disc.id) };
  }, [sourceId, randomOrder, starredIds]);

  const starredInSource = useMemo(() => rawSourceTerms.filter((t) => starredSet.has(t.id)), [rawSourceTerms, starredSet]);
  const usingFocusPool =
    (loopMode === 'focus' && starredInSource.length > 0) || (sourceId === 'preset:stars' && starredIds.length > 0);
  const skipEffective = skipMastered && !usingFocusPool;

  const { playlist, isSourceCleared } = useMemo(() => {
    const base = loopMode === 'focus' && starredInSource.length > 0 ? starredInSource : rawSourceTerms;
    if (skipEffective) {
      const filtered = base.filter((t) => !masteredSet.has(t.id) || t.id === pinnedTermId);
      if (filtered.length > 0) return { playlist: filtered, isSourceCleared: false };
      return { playlist: base.length ? base : allTerms, isSourceCleared: base.length > 0 };
    }
    return { playlist: base.length ? base : allTerms, isSourceCleared: false };
  }, [loopMode, masteredSet, pinnedTermId, rawSourceTerms, skipEffective, starredInSource]);

  useEffect(() => {
    if (loopMode === 'focus' && starredInSource.length === 0) setLoopMode('all');
  }, [loopMode, setLoopMode, starredInSource.length]);

  const currentIndex = useMemo(() => {
    const idx = playlist.findIndex((t) => t.id === currentTermId);
    return idx >= 0 ? idx : 0;
  }, [playlist, currentTermId]);
  const currentTerm = playlist[currentIndex] ?? playlist[0];

  useEffect(() => {
    if (currentTerm && currentTerm.id !== currentTermId) setCurrentTermId(currentTerm.id);
  }, [currentTerm, currentTermId]);

  const activeDiscipline = disciplineByIdMap.get(currentTerm.discipline) ?? disciplines[0];
  useEffect(() => {
    document.documentElement.style.setProperty('--accent', activeDiscipline.accent);
    document.documentElement.style.setProperty('--accent-soft', `color-mix(in oklab, ${activeDiscipline.accent} 16%, transparent)`);
  }, [activeDiscipline.accent]);

  const handleIndexChange = useCallback(
    (nextIdx: number) => {
      const next = playlist[nextIdx];
      if (!next) return;
      clearSlashTimers();
      setIsSlashing(false);
      if (pinnedTermId && next.id !== pinnedTermId) setPinnedTermId(null);
      setCurrentTermId(next.id);
    },
    [clearSlashTimers, pinnedTermId, playlist]
  );

  const {
    isPlaying, setIsPlaying, togglePlay, stageIndex, sentenceIndex, sentenceLoop,
    toggleSentenceLoop, jumpToStage, jumpToSentence, advanceNext, advancePrev,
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
    if (isSourceCleared && isPlaying) setIsPlaying(false);
  }, [isPlaying, isSourceCleared, setIsPlaying]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showPicker || showDetails) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[role="tablist"]')) return;
      if (
        !wouldTriggerGlobalShortcut({
          code: e.code, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey,
          view, tagName: target?.tagName ?? '', isContentEditable: target?.isContentEditable ?? false, isSourceCleared,
        })
      ) return;
      e.preventDefault();
      if (e.code === 'Space') togglePlay();
      else if (e.code === 'ArrowRight') advanceNext();
      else if (e.code === 'ArrowLeft') advancePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advanceNext, advancePrev, isSourceCleared, showDetails, showPicker, togglePlay, view]);

  const selectSource = (nextSource: SourceId, autoPlay = true) => {
    if (nextSource === 'preset:stars' && starredIds.length === 0) return showToast('先标几颗 ⭐ 重点词再开启');
    if (nextSource === 'preset:random') setRandomOrder(shuffleIds(allTerms));
    clearSlashTimers();
    setIsSlashing(false);
    setPinnedTermId(null);
    setSourceId(nextSource);
    setLoopMode('all');
    setShowPicker(false);
    setView('radio');
    if (autoPlay) setIsPlaying(true);
  };

  const toggleStar = (id: string) => {
    const removing = starredSet.has(id);
    if (removing && loopMode === 'focus' && id === currentTerm.id) setLoopMode('all');
    setStarredIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    showToast(removing ? '已取消重点' : '已加入 ⭐ 重点');
  };

  const toggleMastered = (id: string) => {
    if (isSlashing && id === currentTerm.id) return;
    const termName = termByIdMap.get(id)?.term ?? '该词条';

    if (masteredSet.has(id)) {
      setMasteredIds((prev) => prev.filter((item) => item !== id));
      if (pinnedTermId === id) setPinnedTermId(null);
      return showToast(`已恢复「${termName}」`);
    }

    const prevTermId = currentTerm.id;
    const prevSourceId = sourceId;
    const wasPlaying = isPlaying;
    const undoMaster = () => {
      clearSlashTimers();
      setIsSlashing(false);
      setPinnedTermId(null);
      setMasteredIds((prev) => prev.filter((item) => item !== id));
      setSourceId(prevSourceId);
      setCurrentTermId(prevTermId);
      setToast(null);
      if (wasPlaying) setIsPlaying(true);
    };

    const nextTarget = resolveNextAfterSlash(playlist, currentIndex, masteredSet, id);
    if (id === currentTerm.id && skipEffective) {
      clearSlashTimers();
      setIsSlashing(true);
      setMasteredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      if (nextTarget === null) {
        setPinnedTermId(null);
        setIsPlaying(false);
        showToast(`已斩「${termName}」· 本频道已全斩！`, { label: '撤销', onAction: undoMaster }, 4500);
        slashEndTimerRef.current = window.setTimeout(() => setIsSlashing(false), 350);
        return;
      }
      setPinnedTermId(id);
      showToast(`已斩「${termName}」`, { label: '撤销', onAction: undoMaster }, 4000);
      slashTimerRef.current = window.setTimeout(() => {
        slashTimerRef.current = null;
        setPinnedTermId((curr) => (curr === id ? null : curr));
        if (nextTarget.id !== id) setCurrentTermId(nextTarget.id);
        slashEndTimerRef.current = window.setTimeout(() => { slashEndTimerRef.current = null; setIsSlashing(false); }, 140);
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
      onAction: () => { setMasteredIds((prev) => Array.from(new Set([...prev, ...backup]))); setToast(null); },
    }, 4000);
  };

  const jumpToTerm = (id: string, autoPlay = false) => {
    const target = termByIdMap.get(id);
    if (!target) return;
    clearSlashTimers();
    setIsSlashing(false);
    const inCurrentRaw = rawSourceTerms.some((t) => t.id === id);
    if (!inCurrentRaw) { setSourceId(`disc:${target.discipline}`); setLoopMode('all'); }
    else if (loopMode === 'focus' && !starredSet.has(id)) { setLoopMode('all'); }
    setPinnedTermId(masteredSet.has(id) && skipMastered ? id : null);
    setCurrentTermId(id);
    setSearchQuery('');
    setView('radio');
    setShowPicker(false);
    setShowDetails(false);
    if (autoPlay) setIsPlaying(true);
  };

  const selectRate = (nextRate: number) => {
    setRate(nextRate);
    showToast(`语速已调至 ${Number.isInteger(nextRate) ? nextRate.toFixed(1) : nextRate}x`);
  };

  const cycleLoopMode = () => {
    setLoopMode(loopMode === 'all' ? (starredInSource.length > 0 ? 'focus' : 'single') : loopMode === 'focus' ? 'single' : 'all');
  };

  const commitScrub = (idx: number | null) => {
    if (idx === null) return;
    handleIndexChange(idx);
    setScrubIndex(null);
  };

  const onStageTouchStart = (e: React.TouchEvent) => {
    if (isSourceCleared) return;
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onStageTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (isSourceCleared || !start) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) advanceNext(); else advancePrev();
    }
  };

  const activeStage = currentTerm.stages[stageIndex] ?? currentTerm.stages[0];
  const activeSentences = useMemo(() => splitSentences(activeStage.spoken), [activeStage.spoken]);
  const isStarred = starredSet.has(currentTerm.id);
  const isMastered = masteredSet.has(currentTerm.id);
  const scrubTerm = scrubIndex !== null ? playlist[scrubIndex] : null;
  const filteredCategories = useMemo(
    () => (activeCategory === '全部' ? DISCIPLINE_CATEGORIES : [activeCategory]),
    [activeCategory]
  );

  const trimmedQuery = deferredQuery.trim();
  const groupedGlossary = useMemo(() => {
    if (trimmedQuery) {
      const hits = searchTerms(trimmedQuery);
      const scoped =
        glossaryFilter === 'starred'
          ? hits.filter((t) => starredSet.has(t.id))
          : glossaryFilter === 'mastered'
            ? hits.filter((t) => masteredSet.has(t.id))
            : hits;
      const scopeLabel =
        glossaryFilter === 'starred' ? '重点中命中' : glossaryFilter === 'mastered' ? '已斩中命中' : '全站命中';
      return scoped.length ? [{ level: 0, title: `${scopeLabel} (${scoped.length})`, items: scoped }] : [];
    }
    if (glossaryFilter === 'starred') {
      const s = starredIds.map((id) => termByIdMap.get(id)).filter((t): t is TermEntry => Boolean(t));
      return s.length ? [{ level: 0, title: `重点词 (${s.length})`, items: s }] : [];
    }
    if (glossaryFilter === 'mastered') {
      const m = [...masteredIds].reverse().map((id) => termByIdMap.get(id)).filter((t): t is TermEntry => Boolean(t));
      return m.length ? [{ level: 0, title: `最近已斩 (${m.length})`, items: m }] : [];
    }
    return ([1, 2, 3] as const)
      .map((lvl) => ({
        level: lvl,
        title: lvl === 1 ? 'L1 基石' : lvl === 2 ? 'L2 机制' : 'L3 展开',
        items: rawSourceTerms.filter((t) => t.level === lvl),
      }))
      .filter((g) => g.items.length > 0);
  }, [glossaryFilter, masteredIds, masteredSet, rawSourceTerms, starredIds, starredSet, trimmedQuery]);

  const closeDetails = () => setShowDetails(false);

  const handleBeatKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = currentTerm.stages.length;
    if (count <= 1) return;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      e.stopPropagation();
      jumpToStage(nextIdx);
      const container = (e.currentTarget as HTMLElement).parentElement;
      const buttons = container?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
      buttons?.[nextIdx]?.focus();
    }
  };

  return (
    <div className="mobile-frame">
      {view === 'radio' ? (
        <div className="calm-player">
          <header className="calm-top">
            <button
              type="button"
              className="calm-channel-btn"
              onClick={() => setShowPicker(true)}
              aria-expanded={showPicker}
              aria-haspopup="dialog"
              title="切换歌单或学科频道"
            >
              <span className="tab-dot" style={{ backgroundColor: activeDiscipline.accent }} aria-hidden="true" />
              <span className="calm-channel-name">{sourceName}</span>
              <ChevronDown size={15} className="muted-icon" aria-hidden="true" />
            </button>
            <div className="calm-top-right">
              <span className="brand-badge" aria-hidden="true">黑话电台</span>
              <button
                type="button"
                className="calm-icon-btn"
                onClick={() => setView('glossary')}
                aria-label="搜词与词表"
                title="搜词与词表"
              >
                <Search size={18} aria-hidden="true" />
              </button>
            </div>
          </header>

          <main
            className={`calm-stage ${isSlashing ? 'slashing' : ''}`}
            onTouchStart={onStageTouchStart}
            onTouchEnd={onStageTouchEnd}
          >
            {isSourceCleared ? (
              <div className="cleared-card">
                <div className="cleared-badge">🎉 频道已清空</div>
                <h1 className="cleared-title">已斩完「{sourceName}」全部 {rawSourceTerms.length} 词</h1>
                <p className="cleared-desc">
                  这一轮的核心黑话已经全部吃透。你可以直接切去下一个学科，或者关闭「跳过已斩」再整体复盘一遍。
                </p>
                <div className="cleared-actions">
                  <button type="button" className="cleared-btn primary" onClick={() => setShowPicker(true)}>换个频道继续听</button>
                  <button type="button" className="cleared-btn" onClick={() => { setSkipMastered(false); setIsPlaying(true); }}>
                    全量复盘本频道
                  </button>
                </div>
              </div>
            ) : (
              <div className="calm-stage-grid">
                <div className="calm-visual-col">
                  <div className="calm-heading">
                    <div className="calm-kicker">{activeDiscipline.name} · {currentIndex + 1} / {playlist.length}</div>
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
                </div>
                <div className="calm-narrative-col">
                  <div className="narrative-bar">
                    <div className="beat-dots" role="tablist" aria-label="播报节拍">
                      {currentTerm.stages.map((st, idx) => (
                        <button
                          key={st.id}
                          id={`beat-tab-${st.id}`}
                          type="button"
                          role="tab"
                          aria-selected={idx === stageIndex}
                          aria-controls="calm-subtitle-panel"
                          tabIndex={idx === stageIndex ? 0 : -1}
                          className={`beat-pill ${idx === stageIndex ? 'active' : ''}`}
                          onClick={() => jumpToStage(idx)}
                          onKeyDown={(e) => handleBeatKeyDown(e, idx)}
                          title={`切换到「${st.label}」讲解`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={`sentence-loop-btn ${sentenceLoop ? 'active' : ''}`}
                      aria-pressed={sentenceLoop}
                      onClick={() => {
                        const next = !sentenceLoop;
                        toggleSentenceLoop();
                        if (next && !isPlaying) jumpToSentence(stageIndex, sentenceIndex, true);
                        showToast(next ? '已开启单句复读（点其他句可切换复读句）' : '已关闭单句复读');
                      }}
                      title={sentenceLoop ? '关闭单句循环复读' : '循环复读当前高亮这一句'}
                    >
                      <Repeat1 size={13} aria-hidden="true" />
                      <span>{sentenceLoop ? '复读中' : '复读本句'}</span>
                    </button>
                  </div>
                  <div
                    id="calm-subtitle-panel"
                    role="tabpanel"
                    aria-labelledby={`beat-tab-${activeStage.id}`}
                    className={`calm-subtitle ${isPlaying || sentenceLoop ? 'is-live' : ''}`}
                    aria-live={isPlaying ? 'off' : 'polite'}
                  >
                    {activeSentences.map((sentence, sIdx) => {
                      const isCurrentSent = sIdx === sentenceIndex;
                      return (
                        <button
                          key={`${activeStage.id}-${sIdx}`}
                          type="button"
                          className={`sentence-btn ${isCurrentSent ? 'is-active' : ''}`}
                          aria-current={isCurrentSent && (isPlaying || sentenceLoop) ? 'true' : undefined}
                          onClick={() => jumpToSentence(stageIndex, sIdx, true)}
                          title={
                            isCurrentSent && isPlaying
                              ? '点击重读这一句'
                              : '点击从这一句开始读'
                          }
                        >
                          {sentence}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </main>

          <footer className="calm-controls" aria-label="播控栏">
            <div className="scrubber-wrap">
              {scrubTerm && (
                <div className="scrubber-preview">{(scrubIndex ?? 0) + 1}/{playlist.length} · {scrubTerm.term}</div>
              )}
              <input
                type="range"
                className="scrubber-range"
                min={0}
                max={Math.max(0, playlist.length - 1)}
                value={isSourceCleared ? 0 : (scrubIndex ?? currentIndex)}
                disabled={isSourceCleared}
                aria-label="拖动切词"
                aria-valuetext={
                  isSourceCleared
                    ? '频道已清空'
                    : `第 ${(scrubIndex ?? currentIndex) + 1} / ${playlist.length} 词：${(scrubTerm ?? currentTerm).term}`
                }
                onChange={(e) => setScrubIndex(Number(e.target.value))}
                onPointerUp={() => commitScrub(scrubIndex)}
                onBlur={() => commitScrub(scrubIndex)}
                onKeyUp={(e) => { if (SCRUB_COMMIT_KEYS.has(e.key)) commitScrub(scrubIndex); }}
              />
            </div>
            <div className="transport-row">
              <button
                type="button" className={`side-btn labeled ${isMastered ? 'mastered' : ''}`}
                disabled={isSlashing || isSourceCleared} onClick={() => toggleMastered(currentTerm.id)}
                aria-label={isMastered ? '恢复：放回连播列表' : '斩词：标记已掌握并跳过'}
                aria-pressed={isMastered}
                title={isMastered ? '恢复到连播列表' : '标记已掌握并在连播中跳过，4秒内可一键撤销'}
              >
                {isMastered ? <RotateCcw size={18} aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}
                <span className="side-btn-label">{isMastered ? '恢复' : '斩词'}</span>
              </button>
              <button
                type="button" className="skip-btn" disabled={isSourceCleared} onClick={advancePrev}
                aria-label="上一词" title="上一词 (←)"
              >
                <SkipBack size={24} aria-hidden="true" />
              </button>
              <button
                type="button" className="big-play-btn" disabled={isSourceCleared} onClick={togglePlay}
                aria-label={isPlaying ? '暂停' : '播放'} title={isPlaying ? '暂停 (Space)' : '播放 (Space)'}
              >
                {isPlaying
                  ? <Pause size={26} fill="currentColor" aria-hidden="true" />
                  : <Play size={26} fill="currentColor" style={{ marginLeft: 2 }} aria-hidden="true" />}
              </button>
              <button
                type="button" className="skip-btn" disabled={isSourceCleared} onClick={advanceNext}
                aria-label="下一词" title="下一词 (→)"
              >
                <SkipForward size={24} aria-hidden="true" />
              </button>
              <button
                type="button" className="side-btn labeled" onClick={() => setShowDetails(true)}
                aria-label="更多：展开体系与设置" aria-expanded={showDetails} aria-haspopup="dialog"
                title="展开词条体系与播放设置"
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
              type="button" className="calm-channel-btn"
              onClick={() => { setSearchQuery(''); setView('radio'); }}
              title="返回电台播放页"
            >
              <Radio size={15} style={{ color: 'var(--accent)' }} aria-hidden="true" />
              <span>返回电台</span>
            </button>
            <h1 className="glossary-page-title">词表与检索</h1>
            <button
              type="button" className="calm-icon-btn" onClick={() => setShowPicker(true)}
              aria-label="切换歌单" aria-expanded={showPicker} aria-haspopup="dialog" title="切换歌单或学科"
            >
              <Layers size={17} aria-hidden="true" />
            </button>
          </header>

          <main className="glossary-view">
            <div className="search-box">
              <Search size={15} className="muted-icon" aria-hidden="true" />
              <input
                type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`搜 ${allTerms.length} 个词条...`} aria-label="搜索词条"
              />
              {searchQuery && (
                <button type="button" className="search-clear" onClick={() => setSearchQuery('')} aria-label="清空搜索" title="清空搜索">
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="filter-pills" role="group" aria-label="词表筛选">
              <button
                type="button"
                className={`pill-btn ${glossaryFilter === 'all' ? 'active' : ''}`}
                aria-pressed={glossaryFilter === 'all'}
                onClick={() => setGlossaryFilter('all')}
              >
                {trimmedQuery ? '全站' : `${sourceName} (${rawSourceTerms.length})`}
              </button>
              <button
                type="button"
                className={`pill-btn ${glossaryFilter === 'starred' ? 'active' : ''}`}
                aria-pressed={glossaryFilter === 'starred'}
                onClick={() => setGlossaryFilter('starred')}
              >
                <Star size={12} fill={glossaryFilter === 'starred' ? 'currentColor' : 'none'} aria-hidden="true" />
                <span>重点 ({starredIds.length})</span>
              </button>
              <button
                type="button"
                className={`pill-btn ${glossaryFilter === 'mastered' ? 'active' : ''}`}
                aria-pressed={glossaryFilter === 'mastered'}
                onClick={() => setGlossaryFilter('mastered')}
              >
                <Check size={12} aria-hidden="true" />
                <span>已斩 ({masteredIds.length})</span>
              </button>
              {!trimmedQuery && glossaryFilter === 'mastered' && masteredIds.length > 0 && (
                <button type="button" className="pill-btn restore-all-btn" onClick={restoreAllMastered}>
                  <RotateCcw size={12} aria-hidden="true" /><span>全部恢复</span>
                </button>
              )}
            </div>

            {groupedGlossary.length === 0 ? (
              <div className="empty-note">{trimmedQuery ? `没有找到包含「${trimmedQuery}」的词条` : '暂无词条'}</div>
            ) : (
              groupedGlossary.map((group) => (
                <section key={group.level} className="level-group">
                  <h2 className="level-heading">{group.title}</h2>
                  <div className="term-list">
                    {group.items.map((item) => {
                      const active = item.id === currentTerm.id;
                      const starred = starredSet.has(item.id);
                      const mastered = masteredSet.has(item.id);
                      const disc = disciplineByIdMap.get(item.discipline);
                      return (
                        <div key={item.id} className={`term-row ${active ? 'current' : ''} ${mastered ? 'is-mastered' : ''}`}>
                          <button type="button" className="term-row-main" onClick={() => jumpToTerm(item.id, isPlaying)}>
                            <div className="term-row-title">
                              {disc && <span className="tab-dot" style={{ backgroundColor: disc.accent }} aria-hidden="true" />}
                              <span>{item.term}</span>
                              {mastered && <span className="mastered-tag">已斩</span>}
                            </div>
                            <div className="term-row-tag">{item.tagline}</div>
                          </button>
                          <button
                            type="button"
                            className={`mini-mark-btn ${mastered ? 'mastered' : ''}`}
                            onClick={() => toggleMastered(item.id)}
                            aria-label={mastered ? `恢复「${item.term}」` : `斩词「${item.term}」`}
                            aria-pressed={mastered}
                            title={mastered ? '恢复该词' : '标记已斩'}
                          >
                            {mastered ? <RotateCcw size={14} aria-hidden="true" /> : <Check size={14} aria-hidden="true" />}
                          </button>
                          <button
                            type="button"
                            className={`mini-mark-btn ${starred ? 'starred' : ''}`}
                            onClick={() => toggleStar(item.id)}
                            aria-label={starred ? `取消重点「${item.term}」` : `加入重点「${item.term}」`}
                            aria-pressed={starred}
                            title={starred ? '取消重点' : '加入重点'}
                          >
                            <Star size={14} fill={starred ? 'currentColor' : 'none'} aria-hidden="true" />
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

      <ModalDialog open={showDetails} onClose={closeDetails} labelledBy="details-dialog-title" className="detail-sheet">
        <div className="modal-sheet-head">
          <div>
            <h2 id="details-dialog-title" className="modal-sheet-title">{currentTerm.term}</h2>
            <div className="modal-sheet-sub">{currentTerm.enTerm}</div>
          </div>
          <button type="button" className="drawer-close" onClick={closeDetails} aria-label="关闭" title="关闭 (Esc)">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="detail-body">
          <div className="detail-actions-grid">
            <button
              type="button"
              className={`detail-action ${isStarred ? 'starred' : ''}`}
              aria-pressed={isStarred}
              onClick={() => toggleStar(currentTerm.id)}
            >
              <Star size={16} fill={isStarred ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{isStarred ? '已重点' : '加重点'}</span>
            </button>
            <button
              type="button"
              className={`detail-action ${loopMode !== 'all' ? 'active' : ''}`}
              onClick={cycleLoopMode}
              title="切换连播模式：顺序连播 / 仅播重点 / 单词循环"
            >
              {loopMode === 'single' ? <Repeat1 size={16} aria-hidden="true" /> : <Repeat size={16} aria-hidden="true" />}
              <span>{loopMode === 'single' ? '单词循环' : loopMode === 'focus' ? '仅播重点' : '顺序连播'}</span>
            </button>
            <button
              type="button"
              className={`detail-action ${chimeEnabled ? 'active' : ''}`}
              aria-pressed={chimeEnabled}
              onClick={() => setChimeEnabled((c) => !c)}
            >
              {chimeEnabled ? <Bell size={16} aria-hidden="true" /> : <BellOff size={16} aria-hidden="true" />}
              <span>{chimeEnabled ? '提示音开' : '提示音关'}</span>
            </button>
          </div>

          <div className="detail-section">
            <h3 className="meta-label">
              <Gauge size={12} aria-hidden="true" />
              <span>播报语速</span>
            </h3>
            <div className="rate-segmented" role="radiogroup" aria-label="选择语速档位">
              {RATE_OPTIONS.map((opt) => {
                const selected = opt.value === rate;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`rate-seg-btn ${selected ? 'selected' : ''}`}
                    onClick={() => selectRate(opt.value)}
                  >
                    <span className="rate-seg-val">{opt.label}</span>
                    <span className="rate-seg-desc">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="skip-toggle-row">
            <span>连播自动跳过「已斩」词{usingFocusPool && <em className="skip-note">（重点池中暂不跳过）</em>}</span>
            <input type="checkbox" checked={skipMastered} disabled={usingFocusPool} onChange={(e) => setSkipMastered(e.target.checked)} />
          </label>

          <label className="skip-toggle-row">
            <span>关闭词条播报</span>
            <input
              type="checkbox"
              checked={!announceTitle}
              onChange={(e) => setAnnounceTitle(!e.target.checked)}
            />
          </label>

          <div className="detail-section">
            <h3 className="meta-label">智性分解</h3>
            <ul className="deconstruct-list">
              {currentTerm.deconstruct.map((item) => <li key={item} className="deconstruct-item">{item}</li>)}
            </ul>
          </div>

          <div className="detail-section">
            <h3 className="meta-label">体系展开 · 跳去关联词</h3>
            <div className="chip-row">
              {currentTerm.relatedIds.map((rid) => {
                const rel = termByIdMap.get(rid);
                if (!rel) return null;
                return (
                  <button key={rid} type="button" className="related-btn" onClick={() => jumpToTerm(rid, isPlaying)}>
                    <span>{rel.term}</span><ArrowUpRight size={13} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </ModalDialog>

      <ModalDialog open={showPicker} onClose={() => setShowPicker(false)} labelledBy="picker-dialog-title" className="modal-sheet">
        <div className="modal-sheet-head">
          <div>
            <h2 id="picker-dialog-title" className="modal-sheet-title">选一个直接听</h2>
            <div className="modal-sheet-sub">已斩 {masteredIds.length} / {allTerms.length} 词</div>
          </div>
          <button type="button" className="drawer-close" onClick={() => setShowPicker(false)} aria-label="关闭" title="关闭 (Esc)">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="picker-tabs" role="tablist" aria-label="选择视图">
          <button
            type="button" role="tab" aria-selected={pickerTab === 'playlists'}
            className={`picker-tab ${pickerTab === 'playlists' ? 'active' : ''}`}
            onClick={() => setPickerTab('playlists')}
          >
            <Sparkles size={14} aria-hidden="true" /><span>快捷歌单</span>
          </button>
          <button
            type="button" role="tab" aria-selected={pickerTab === 'disciplines'}
            className={`picker-tab ${pickerTab === 'disciplines' ? 'active' : ''}`}
            onClick={() => setPickerTab('disciplines')}
          >
            <Layers size={14} aria-hidden="true" /><span>{disciplines.length} 学科</span>
          </button>
        </div>

        {pickerTab === 'disciplines' && (
          <div className="modal-sheet-cats">
            <div className="category-pills" role="tablist" aria-label="学科分类">
              {(['全部', ...DISCIPLINE_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat} type="button" role="tab" aria-selected={activeCategory === cat}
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
                aria-current={sourceId === 'preset:l1-core' ? 'true' : undefined}
                onClick={() => selectSource('preset:l1-core')}
              >
                <div className="preset-icon"><Compass size={18} aria-hidden="true" /></div>
                <div>
                  <div className="preset-title">{disciplines.length}科基石速通</div>
                  <div className="preset-sub">只听每科最底层核心词，先通全图</div>
                </div>
              </button>
              <div className="preset-row-2">
                <button
                  type="button"
                  className={`preset-mini ${sourceId === 'preset:random' ? 'active' : ''}`}
                  aria-current={sourceId === 'preset:random' ? 'true' : undefined}
                  onClick={() => selectSource('preset:random')}
                >
                  <Shuffle size={15} aria-hidden="true" /><span>随机漫游</span>
                </button>
                <button
                  type="button"
                  className={`preset-mini ${sourceId === 'preset:stars' ? 'active' : ''}`}
                  aria-current={sourceId === 'preset:stars' ? 'true' : undefined}
                  onClick={() => selectSource('preset:stars')}
                >
                  <Star size={15} aria-hidden="true" /><span>重点池 ({starredIds.length})</span>
                </button>
              </div>
              <div className="channel-grid">
                {DISCIPLINE_CATEGORIES.map((cat) => {
                  const catDiscs = DISCIPLINES_BY_CATEGORY.get(cat) ?? [];
                  const catTerms = TERMS_BY_CATEGORY.get(cat) ?? [];
                  return (
                    <button
                      key={cat} type="button" className={`channel-card ${sourceId === `cat:${cat}` ? 'active' : ''}`}
                      aria-current={sourceId === `cat:${cat}` ? 'true' : undefined}
                      style={{ '--card-accent': catDiscs[0]?.accent } as React.CSSProperties}
                      onClick={() => selectSource(`cat:${cat}`)}
                    >
                      <div className="channel-card-top">
                        <span className="channel-name">{cat}</span>
                        <span className="channel-count">{catTerms.length} 词</span>
                      </div>
                      <div className="channel-sub">已斩 {masteredByCategory.get(cat) ?? 0}</div>
                    </button>
                  );
                })}
              </div>
              <label className="skip-toggle-row">
                <span>连播自动跳过「已斩」词</span>
                <input type="checkbox" checked={skipMastered} onChange={(e) => setSkipMastered(e.target.checked)} />
              </label>
            </div>
          ) : (
            <div className="channel-groups">
              {filteredCategories.map((cat) => (
                <div key={cat} className="channel-group">
                  <h3 className="channel-group-title">{cat}</h3>
                  <div className="channel-grid">
                    {(DISCIPLINES_BY_CATEGORY.get(cat) ?? []).map((d) => {
                      const terms = getTermsByDiscipline(d.id);
                      return (
                        <button
                          key={d.id} type="button" className={`channel-card ${sourceId === `disc:${d.id}` ? 'active' : ''}`}
                          aria-current={sourceId === `disc:${d.id}` ? 'true' : undefined}
                          style={{ '--card-accent': d.accent } as React.CSSProperties}
                          onClick={() => selectSource(`disc:${d.id}`)}
                        >
                          <div className="channel-card-top">
                            <span className="tab-dot" style={{ backgroundColor: d.accent }} aria-hidden="true" />
                            <span className="channel-name">{d.name}</span>
                            {MP3_READY_DISCIPLINES.has(d.id) && <span className="hd-badge">HD</span>}
                          </div>
                          <div className="channel-sub">已斩 {masteredByDiscipline.get(d.id) ?? 0} / {terms.length}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </ModalDialog>

      {toast && (
        <div
          ref={toastRef}
          popover="manual"
          className={`snackbar-pill ${showDetails || showPicker ? 'is-top' : ''}`}
          role="status"
          aria-live="polite"
        >
          <span className="snackbar-text">{toast.message}</span>
          {toast.actionLabel && toast.onAction && (
            <button type="button" className="snackbar-action" onClick={toast.onAction}>{toast.actionLabel}</button>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
