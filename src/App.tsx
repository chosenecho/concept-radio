import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown, ArrowUp, ArrowUpRight, Bell, BellOff, Check, ChevronDown, Compass, Copy,
  Download, Gauge, Layers, ListMusic, MoreHorizontal, Palette, Pause, Pencil, Play, Plus, Radio,
  Repeat, Repeat1, RotateCcw, Search, Shuffle, SkipBack, SkipForward,
  Sparkles, Star, Trash2, Upload, X,
} from 'lucide-react';
import {
  allTerms, countMasteredByCategory, countMasteredByDiscipline, DISCIPLINE_CATEGORIES,
  disciplineByIdMap, disciplines, getTermsByDiscipline, searchTerms, termByIdMap,
} from './data';
import { DiagramStage } from './components/DiagramStage';
import { ModalDialog } from './components/ModalDialog';
import { PlaylistEditorModal, PlaylistImportModal } from './components/PlaylistEditorModal';
import { MP3_READY_DISCIPLINES, splitSentences, useConceptPlayer, type LoopMode } from './hooks/useConceptPlayer';
import {
  countCustomPlaylistTerms,
  createPlaylistId,
  CUSTOM_PLAYLISTS_KEY,
  exportPlaylistsToText,
  moveArrayItem,
  parseCustomPlaylists,
  resolveCustomPlaylistTerms,
  summarizePlaylistScope,
  type CustomPlaylist,
  type CustomPlaylistDraft,
} from './playlists';
import {
  HORIZON_THEMES,
  parseThemePreference,
  resolveHorizonTheme,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from './themes';
import type { DisciplineId, DisciplineMeta, TermEntry } from './types';

export type SourceId =
  | `disc:${DisciplineId}`
  | `cat:${DisciplineMeta['category']}`
  | `custom:${string}`
  | 'preset:l1-core'
  | 'preset:random'
  | 'preset:stars';

interface ToastState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const RATE_OPTIONS = [
  { value: 1, label: '1.0x', desc: '正常' },
  { value: 1.2, label: '1.2x', desc: '稍快' },
  { value: 1.5, label: '1.5x', desc: '快速' },
  { value: 2, label: '2.0x', desc: '极速' },
] as const;

const STAGE_DISPLAY_LABELS: Readonly<Record<string, string>> = {
  core: '核心定义',
  flow: '运作原理',
  system: '延伸关联',
};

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

export function isValidSourceId(id: unknown, customPlaylistIds?: ReadonlySet<string>): id is SourceId {
  if (typeof id !== 'string') return false;
  if (id === 'preset:l1-core' || id === 'preset:random' || id === 'preset:stars') return true;
  if (id.startsWith('cat:')) return VALID_CATEGORIES.has(id.slice(4));
  if (id.startsWith('disc:')) return disciplineByIdMap.has(id.slice(5) as DisciplineId);
  if (id.startsWith('custom:') && customPlaylistIds) {
    return customPlaylistIds.has(id.slice(7));
  }
  return false;
}

export function parseSession(
  raw: unknown,
  customPlaylistIds?: ReadonlySet<string>
): { sourceId: SourceId; termId: string } {
  let obj: unknown = raw;
  if (typeof raw === 'string') {
    try { obj = JSON.parse(raw); } catch { return DEFAULT_SESSION; }
  }
  if (!obj || typeof obj !== 'object') return DEFAULT_SESSION;
  const { sourceId, termId } = obj as { sourceId?: unknown; termId?: unknown };
  return {
    sourceId: isValidSourceId(sourceId, customPlaylistIds) ? sourceId : DEFAULT_SESSION.sourceId,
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

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export function App() {
  const [customPlaylists, setCustomPlaylists] = usePersistedState<CustomPlaylist[]>(
    CUSTOM_PLAYLISTS_KEY,
    () => parseCustomPlaylists(readStorage(CUSTOM_PLAYLISTS_KEY))
  );

  const initialSession = useMemo(() => {
    const customIds = new Set(parseCustomPlaylists(readStorage(CUSTOM_PLAYLISTS_KEY)).map((p) => p.id));
    return parseSession(readStorage(SESSION_KEY), customIds);
  }, []);

  const [sourceId, setSourceId] = useState<SourceId>(initialSession.sourceId);
  const [currentTermId, setCurrentTermId] = useState<string>(initialSession.termId);
  const [view, setView] = useState<'radio' | 'glossary'>('radio');
  const [showPicker, setShowPicker] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<CustomPlaylist | null>(null);
  const [showImport, setShowImport] = useState(false);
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
  const [themePref, setThemePref] = usePersistedState<ThemePreference>(
    THEME_STORAGE_KEY,
    () => parseThemePreference(readStorage(THEME_STORAGE_KEY)),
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
  const [confirmResetMastered, setConfirmResetMastered] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastRef = useRef<HTMLDivElement | null>(null);
  const subtitleRef = useRef<HTMLDivElement | null>(null);
  const resetConfirmTimerRef = useRef<number | null>(null);
  const slashTimerRef = useRef<number | null>(null);
  const slashEndTimerRef = useRef<number | null>(null);
  const sessionMountedRef = useRef(false);

  const starredSet = useMemo(() => new Set(starredIds), [starredIds]);
  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);
  const masteredByDiscipline = useMemo(() => countMasteredByDiscipline(masteredIds), [masteredIds]);
  const masteredByCategory = useMemo(() => countMasteredByCategory(masteredIds), [masteredIds]);
  const customPlaylistMap = useMemo(
    () => new Map<string, CustomPlaylist>(customPlaylists.map((p) => [p.id, p])),
    [customPlaylists]
  );

  const clearSlashTimers = useCallback(() => {
    if (slashTimerRef.current !== null) { window.clearTimeout(slashTimerRef.current); slashTimerRef.current = null; }
    if (slashEndTimerRef.current !== null) { window.clearTimeout(slashEndTimerRef.current); slashEndTimerRef.current = null; }
  }, []);

  useEffect(() => () => {
    clearSlashTimers();
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    if (resetConfirmTimerRef.current !== null) window.clearTimeout(resetConfirmTimerRef.current);
  }, [clearSlashTimers]);

  const showToast = (msg: string, action?: { label: string; onAction: () => void }, durationMs = 2200) => {
    setToast({ message: msg, actionLabel: action?.label, onAction: action?.onAction });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), action ? Math.max(durationMs, 4200) : durationMs);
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
  }, [toast, showDetails, showPicker, showEditor, showImport]);

  const { sourceName, rawSourceTerms } = useMemo(() => {
    if (sourceId === 'preset:l1-core') {
      return { sourceName: '全学科基础概念', rawSourceTerms: L1_CORE_TERMS };
    }
    if (sourceId === 'preset:random') {
      const ordered = randomOrder.map((id) => termByIdMap.get(id)).filter((t): t is TermEntry => Boolean(t));
      return { sourceName: '全站随机播放', rawSourceTerms: ordered.length ? ordered : allTerms };
    }
    if (sourceId === 'preset:stars') {
      const starred = starredIds.map((id) => termByIdMap.get(id)).filter((t): t is TermEntry => Boolean(t));
      return { sourceName: '我的收藏', rawSourceTerms: starred.length ? starred : getTermsByDiscipline('electrical') };
    }
    if (sourceId.startsWith('custom:')) {
      const custom = customPlaylistMap.get(sourceId.slice(7));
      if (custom) {
        const terms = resolveCustomPlaylistTerms(custom, randomOrder);
        return { sourceName: custom.name, rawSourceTerms: terms.length ? terms : allTerms };
      }
    }
    if (sourceId.startsWith('cat:')) {
      const cat = sourceId.slice(4) as DisciplineMeta['category'];
      return { sourceName: cat, rawSourceTerms: TERMS_BY_CATEGORY.get(cat) ?? allTerms };
    }
    const disc = disciplineByIdMap.get(sourceId.slice(5) as DisciplineId) ?? disciplines[0];
    return { sourceName: disc.name, rawSourceTerms: getTermsByDiscipline(disc.id) };
  }, [sourceId, randomOrder, starredIds, customPlaylistMap]);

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
  const activeHorizon = useMemo(
    () => resolveHorizonTheme(themePref, activeDiscipline.id),
    [themePref, activeDiscipline.id]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--horizon-base', activeHorizon.base);
    root.style.setProperty('--horizon-light', activeHorizon.light);
    root.style.setProperty('--horizon-mid', activeHorizon.mid);
    root.style.setProperty('--horizon-deep', activeHorizon.deep);
    root.style.setProperty('--accent', activeHorizon.light);
    root.style.setProperty('--accent-mid', activeHorizon.mid);
    root.style.setProperty('--accent-soft', `color-mix(in oklab, ${activeHorizon.light} 14%, transparent)`);
    root.style.setProperty('--disc-accent', activeDiscipline.accent);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', activeHorizon.base);
  }, [activeHorizon, activeDiscipline.accent]);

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
      if (showPicker || showDetails || showEditor || showImport) return;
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
  }, [advanceNext, advancePrev, isSourceCleared, showDetails, showEditor, showImport, showPicker, togglePlay, view]);

  const selectSource = (nextSource: SourceId, autoPlay = true) => {
    if (nextSource === 'preset:stars' && starredIds.length === 0) {
      return showToast('还没有收藏的词条，先点击「详情」收藏几个吧');
    }
    if (
      nextSource === 'preset:random' ||
      (nextSource.startsWith('custom:') && customPlaylistMap.get(nextSource.slice(7))?.order === 'random')
    ) {
      setRandomOrder(shuffleIds(allTerms));
    }
    clearSlashTimers();
    setIsSlashing(false);
    setPinnedTermId(null);
    setSourceId(nextSource);
    setLoopMode('all');
    setShowPicker(false);
    setView('radio');
    if (autoPlay) setIsPlaying(true);
  };

  const openCreatePlaylist = () => {
    setEditingPlaylist(null);
    setShowPicker(false);
    setShowEditor(true);
  };

  const openEditPlaylist = (pl: CustomPlaylist) => {
    setEditingPlaylist(pl);
    setShowPicker(false);
    setShowEditor(true);
  };

  const handleSaveCustomPlaylist = (draft: CustomPlaylistDraft, editingId: string | null) => {
    const now = Date.now();
    if (editingId) {
      setCustomPlaylists((prev) =>
        prev.map((p) => (p.id === editingId ? { ...p, ...draft, updatedAt: now } : p))
      );
      if (draft.order === 'random') setRandomOrder(shuffleIds(allTerms));
      setShowEditor(false);
      setEditingPlaylist(null);
      showToast(`已更新歌单「${draft.name}」`);
      return;
    }
    const created: CustomPlaylist = {
      id: createPlaylistId(),
      ...draft,
      createdAt: now,
      updatedAt: now,
    };
    setCustomPlaylists((prev) => [created, ...prev]);
    if (draft.order === 'random') setRandomOrder(shuffleIds(allTerms));
    setShowEditor(false);
    setEditingPlaylist(null);
    setSourceId(`custom:${created.id}`);
    setLoopMode('all');
    setView('radio');
    setIsPlaying(true);
    showToast(`已创建并开始播放「${created.name}」`);
  };

  const handleDeleteCustomPlaylist = (pl: CustomPlaylist) => {
    const backupList = customPlaylists;
    const prevSource = sourceId;
    setCustomPlaylists((prev) => prev.filter((item) => item.id !== pl.id));
    if (sourceId === `custom:${pl.id}`) {
      setSourceId('disc:electrical');
    }
    showToast(
      `已删除歌单「${pl.name}」`,
      {
        label: '撤销',
        onAction: () => {
          setCustomPlaylists(backupList);
          if (prevSource === `custom:${pl.id}`) setSourceId(prevSource);
          setToast(null);
        },
      },
      4500
    );
  };

  const handleMoveCustomPlaylist = (index: number, delta: -1 | 1) => {
    setCustomPlaylists((prev) => moveArrayItem(prev, index, index + delta));
  };

  const handleSharePlaylists = async (list: CustomPlaylist[], label: string) => {
    if (list.length === 0) return showToast('暂无可导出的自定义歌单');
    const text = exportPlaylistsToText(list);
    const ok = await copyTextToClipboard(text);
    showToast(ok ? `已复制「${label}」配置，可发送给他人导入` : '复制失败，请检查浏览器剪贴板权限');
  };

  const handleImportPlaylists = (imported: CustomPlaylist[]) => {
    setCustomPlaylists((prev) => [...imported, ...prev]);
    showToast(
      imported.length === 1
        ? `已导入歌单「${imported[0].name}」`
        : `已成功导入 ${imported.length} 个歌单`
    );
  };

  const toggleStar = (id: string) => {
    const removing = starredSet.has(id);
    if (removing && loopMode === 'focus' && id === currentTerm.id) setLoopMode('all');
    setStarredIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    showToast(removing ? '已取消收藏' : '已加入我的收藏');
  };

  const toggleMastered = (id: string) => {
    if (isSlashing && id === currentTerm.id) return;
    const termName = termByIdMap.get(id)?.term ?? '该词条';

    if (masteredSet.has(id)) {
      setMasteredIds((prev) => prev.filter((item) => item !== id));
      if (pinnedTermId === id) setPinnedTermId(null);
      return showToast(`已取消「${termName}」的已掌握标记`);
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
        showToast(`已掌握「${termName}」，当前歌单已全部学完`, { label: '撤销', onAction: undoMaster }, 4500);
        slashEndTimerRef.current = window.setTimeout(() => setIsSlashing(false), 350);
        return;
      }
      setPinnedTermId(id);
      showToast(`已掌握「${termName}」，自动跳至下一条`, { label: '撤销', onAction: undoMaster }, 4000);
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
      skipEffective ? `已掌握「${termName}」` : `已标为已掌握（当前模式仍会播放）`,
      { label: '撤销', onAction: undoMaster },
      4000
    );
  };

  const restoreAllMastered = () => {
    if (masteredIds.length === 0) return;
    const backup = [...masteredIds];
    setMasteredIds([]);
    showToast(`已重置全部 ${backup.length} 个已掌握词条`, {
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
    showToast(`播放语速已设为 ${Number.isInteger(nextRate) ? nextRate.toFixed(1) : nextRate}x`);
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

  useEffect(() => {
    if (subtitleRef.current) subtitleRef.current.scrollTop = 0;
  }, [currentTerm.id, stageIndex]);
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
        glossaryFilter === 'starred' ? '收藏中匹配' : glossaryFilter === 'mastered' ? '已掌握中匹配' : '搜索结果';
      return scoped.length ? [{ level: 0, title: `${scopeLabel}（${scoped.length}）`, items: scoped }] : [];
    }
    if (glossaryFilter === 'starred') {
      const s = starredIds.map((id) => termByIdMap.get(id)).filter((t): t is TermEntry => Boolean(t));
      return s.length ? [{ level: 0, title: `我的收藏（${s.length}）`, items: s }] : [];
    }
    if (glossaryFilter === 'mastered') {
      const m = [...masteredIds].reverse().map((id) => termByIdMap.get(id)).filter((t): t is TermEntry => Boolean(t));
      return m.length ? [{ level: 0, title: `已掌握词条（${m.length}）`, items: m }] : [];
    }
    return ([1, 2, 3] as const)
      .map((lvl) => ({
        level: lvl,
        title: lvl === 1 ? 'L1 基础概念' : lvl === 2 ? 'L2 核心机制' : 'L3 进阶延伸',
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
              title="选择歌单或学科"
            >
              <span className="tab-dot" style={{ backgroundColor: activeDiscipline.accent }} aria-hidden="true" />
              <span className="calm-channel-name">{sourceName}</span>
              <ChevronDown size={15} className="muted-icon" aria-hidden="true" />
            </button>
            <div className="calm-top-right">
              <button
                type="button"
                className={`calm-icon-btn ${isStarred ? 'is-starred' : ''}`}
                disabled={isSourceCleared}
                onClick={() => toggleStar(currentTerm.id)}
                aria-label={isStarred ? '取消收藏当前词条' : '收藏当前词条'}
                aria-pressed={isStarred}
                title={isStarred ? '取消收藏' : '加入收藏'}
              >
                <Star size={18} fill={isStarred ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="calm-icon-btn"
                onClick={() => setView('glossary')}
                aria-label="搜索与词表"
                title="搜索与词表"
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
                <div className="cleared-badge">全部已掌握</div>
                <h1 className="cleared-title">「{sourceName}」的 {rawSourceTerms.length} 个词条已全部掌握</h1>
                <p className="cleared-desc">
                  当前歌单中没有未掌握的词条了。你可以切换其他歌单，或关闭“跳过已掌握”重新复习一遍。
                </p>
                <div className="cleared-actions">
                  <button type="button" className="cleared-btn primary" onClick={() => setShowPicker(true)}>切换其他歌单</button>
                  <button type="button" className="cleared-btn" onClick={() => { setSkipMastered(false); setIsPlaying(true); }}>
                    重新播放全部词条
                  </button>
                </div>
              </div>
            ) : (
              <div key={currentTerm.id} className="calm-stage-grid">
                <div className="calm-visual-col">
                  <div className="calm-heading">
                    <div className="calm-kicker">
                      <span>{activeDiscipline.name} · 第 {currentIndex + 1} / {playlist.length} 条</span>
                      {isMastered && <span className="review-badge">已掌握 · 复习</span>}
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
                </div>
                <div className="calm-narrative-col">
                  <div className="narrative-bar">
                    <div className="beat-dots" role="tablist" aria-label="讲解段落">
                      {currentTerm.stages.map((st, idx) => {
                        const displayLabel = STAGE_DISPLAY_LABELS[st.id] ?? st.label;
                        return (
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
                            title={`跳转到「${displayLabel}」`}
                          >
                            {displayLabel}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      className={`sentence-loop-btn ${sentenceLoop ? 'active' : ''}`}
                      aria-pressed={sentenceLoop}
                      onClick={() => {
                        const next = !sentenceLoop;
                        toggleSentenceLoop();
                        if (next && !isPlaying) jumpToSentence(stageIndex, sentenceIndex, true);
                        showToast(next ? '已开启单句循环，点击其他句子可切换' : '已关闭单句循环');
                      }}
                      title={sentenceLoop ? '关闭单句循环' : '循环朗读当前句子'}
                    >
                      <Repeat1 size={13} aria-hidden="true" />
                      <span>{sentenceLoop ? '单句中' : '循环'}</span>
                    </button>
                  </div>
                  <div
                    ref={subtitleRef}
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
                              ? '点击重听这一句'
                              : '点击从这一句开始播放'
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

          <footer className="calm-controls" aria-label="播放控制栏">
            <div className="scrubber-block">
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
                  style={{
                    '--scrub-pct': `${playlist.length > 1 ? (((isSourceCleared ? 0 : (scrubIndex ?? currentIndex)) / (playlist.length - 1)) * 100) : 100}%`,
                  } as React.CSSProperties}
                  aria-label="拖动切换词条"
                  aria-valuetext={
                    isSourceCleared
                      ? '当前歌单已全部掌握'
                      : `第 ${(scrubIndex ?? currentIndex) + 1} / ${playlist.length} 条：${(scrubTerm ?? currentTerm).term}`
                  }
                  onChange={(e) => setScrubIndex(Number(e.target.value))}
                  onPointerUp={() => commitScrub(scrubIndex)}
                  onBlur={() => commitScrub(scrubIndex)}
                  onKeyUp={(e) => { if (SCRUB_COMMIT_KEYS.has(e.key)) commitScrub(scrubIndex); }}
                />
              </div>
              {!isSourceCleared && (
                <div className="scrubber-meta" aria-hidden="true">
                  <span className="scrubber-pos">
                    {String((scrubIndex ?? currentIndex) + 1).padStart(2, '0')} / {String(playlist.length).padStart(2, '0')}
                  </span>
                  <span className="scrubber-en">{(scrubTerm ?? currentTerm).enTerm}</span>
                </div>
              )}
            </div>
            <div className="transport-row">
              <button
                type="button" className={`side-btn labeled ${isMastered ? 'mastered' : ''}`}
                disabled={isSlashing || isSourceCleared} onClick={() => toggleMastered(currentTerm.id)}
                aria-label={isMastered ? '取消已掌握标记' : '标为已掌握并在播放中跳过'}
                aria-pressed={isMastered}
                title={isMastered ? '取消已掌握标记，重新加入播放' : '标为已掌握，后续自动跳过'}
              >
                {isMastered ? <RotateCcw size={18} aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}
                <span className="side-btn-label">{isMastered ? '取消掌握' : '已掌握'}</span>
              </button>
              <button
                type="button" className="skip-btn" disabled={isSourceCleared} onClick={advancePrev}
                aria-label="上一条" title="上一条 (←)"
              >
                <SkipBack size={24} aria-hidden="true" />
              </button>
              <button
                type="button" className="big-play-btn" disabled={isSourceCleared} onClick={togglePlay}
                aria-label={isPlaying ? '暂停' : '播放'} title={isPlaying ? '暂停 (空格)' : '播放 (空格)'}
              >
                {isPlaying
                  ? <Pause size={26} fill="currentColor" aria-hidden="true" />
                  : <Play size={26} fill="currentColor" style={{ marginLeft: 2 }} aria-hidden="true" />}
              </button>
              <button
                type="button" className="skip-btn" disabled={isSourceCleared} onClick={advanceNext}
                aria-label="下一条" title="下一条 (→)"
              >
                <SkipForward size={24} aria-hidden="true" />
              </button>
              <button
                type="button" className="side-btn labeled" onClick={() => setShowDetails(true)}
                aria-label="词条详情与播放设置" aria-expanded={showDetails} aria-haspopup="dialog"
                title="查看要点、相关概念与播放设置"
              >
                <MoreHorizontal size={18} aria-hidden="true" />
                <span className="side-btn-label">详情</span>
              </button>
            </div>
          </footer>
        </div>
      ) : (
        <div className="glossary-shell">
          <div className="glossary-sticky-head">
            <header className="calm-top">
              <button
                type="button" className="calm-channel-btn"
                onClick={() => { setSearchQuery(''); setConfirmResetMastered(false); setView('radio'); }}
                title="返回播放页"
              >
                <Radio size={15} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>返回播放</span>
              </button>
              <h1 className="glossary-page-title">搜索与词表</h1>
              <button
                type="button" className="calm-icon-btn" onClick={() => setShowPicker(true)}
                aria-label="选择歌单" aria-expanded={showPicker} aria-haspopup="dialog" title="选择歌单或学科"
              >
                <Layers size={17} aria-hidden="true" />
              </button>
            </header>

            <div className="search-box">
              <Search size={15} className="muted-icon" aria-hidden="true" />
              <input
                type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`在全部 ${allTerms.length} 个词条中搜索...`} aria-label="搜索词条"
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
                onClick={() => { setGlossaryFilter('all'); setConfirmResetMastered(false); }}
              >
                {trimmedQuery ? `全部词条(${allTerms.length})` : `${sourceName}(${rawSourceTerms.length})`}
              </button>
              <button
                type="button"
                className={`pill-btn ${glossaryFilter === 'starred' ? 'active' : ''}`}
                aria-pressed={glossaryFilter === 'starred'}
                onClick={() => { setGlossaryFilter('starred'); setConfirmResetMastered(false); }}
              >
                <Star size={12} fill={glossaryFilter === 'starred' ? 'currentColor' : 'none'} aria-hidden="true" />
                <span>收藏({starredIds.length})</span>
              </button>
              <button
                type="button"
                className={`pill-btn ${glossaryFilter === 'mastered' ? 'active' : ''}`}
                aria-pressed={glossaryFilter === 'mastered'}
                onClick={() => { setGlossaryFilter('mastered'); setConfirmResetMastered(false); }}
              >
                <Check size={12} aria-hidden="true" />
                <span>已掌握({masteredIds.length})</span>
              </button>
              {!trimmedQuery && glossaryFilter === 'mastered' && masteredIds.length > 0 && (
                <button
                  type="button"
                  className={`pill-btn restore-all-btn ${confirmResetMastered ? 'danger-confirm' : ''}`}
                  onClick={() => {
                    if (!confirmResetMastered) {
                      setConfirmResetMastered(true);
                      if (resetConfirmTimerRef.current !== null) window.clearTimeout(resetConfirmTimerRef.current);
                      resetConfirmTimerRef.current = window.setTimeout(() => setConfirmResetMastered(false), 3500);
                      return;
                    }
                    setConfirmResetMastered(false);
                    restoreAllMastered();
                  }}
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  <span>{confirmResetMastered ? '再次点击确认重置' : '全部重置'}</span>
                </button>
              )}
            </div>
          </div>

          <main className="glossary-view">
            {groupedGlossary.length === 0 ? (
              <div className="empty-note">
                <p className="empty-note-text">
                  {trimmedQuery ? `没有找到包含「${trimmedQuery}」的词条` : '当前筛选下暂无词条'}
                </p>
                <div className="empty-note-actions">
                  {trimmedQuery && (
                    <button type="button" className="pill-btn active" onClick={() => setSearchQuery('')}>
                      清空搜索
                    </button>
                  )}
                  {glossaryFilter !== 'all' && (
                    <button type="button" className="pill-btn" onClick={() => setGlossaryFilter('all')}>
                      查看全部词条
                    </button>
                  )}
                </div>
              </div>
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
                              {mastered && <span className="mastered-tag">已掌握</span>}
                            </div>
                            <div className="term-row-tag">{item.tagline}</div>
                          </button>
                          <button
                            type="button"
                            className={`mini-mark-btn ${mastered ? 'mastered' : ''}`}
                            onClick={() => toggleMastered(item.id)}
                            aria-label={mastered ? `取消「${item.term}」已掌握` : `将「${item.term}」标为已掌握`}
                            aria-pressed={mastered}
                            title={mastered ? '取消已掌握' : '标为已掌握'}
                          >
                            {mastered ? <RotateCcw size={14} aria-hidden="true" /> : <Check size={14} aria-hidden="true" />}
                          </button>
                          <button
                            type="button"
                            className={`mini-mark-btn ${starred ? 'starred' : ''}`}
                            onClick={() => toggleStar(item.id)}
                            aria-label={starred ? `取消收藏「${item.term}」` : `收藏「${item.term}」`}
                            aria-pressed={starred}
                            title={starred ? '取消收藏' : '加入收藏'}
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
              <span>{isStarred ? '已收藏' : '收藏'}</span>
            </button>
            <button
              type="button"
              className={`detail-action ${loopMode !== 'all' ? 'active' : ''}`}
              onClick={cycleLoopMode}
              title="点击切换：列表循环 / 仅播收藏 / 单条循环"
            >
              {loopMode === 'single' ? <Repeat1 size={16} aria-hidden="true" /> : <Repeat size={16} aria-hidden="true" />}
              <span>{loopMode === 'single' ? '单条循环' : loopMode === 'focus' ? '仅播收藏' : '列表循环'}</span>
            </button>
            <button
              type="button"
              className={`detail-action ${chimeEnabled ? 'active' : ''}`}
              aria-pressed={chimeEnabled}
              onClick={() => setChimeEnabled((c) => !c)}
              title="切换词条时播放短促提示音"
            >
              {chimeEnabled ? <Bell size={16} aria-hidden="true" /> : <BellOff size={16} aria-hidden="true" />}
              <span>{chimeEnabled ? '提示音：开' : '提示音：关'}</span>
            </button>
          </div>

          <div className="detail-section">
            <h3 className="meta-label">
              <Palette size={12} aria-hidden="true" />
              <span>
                氛围主题 · {themePref === 'auto' ? `随学科（${activeHorizon.name}）` : `${activeHorizon.name} ${activeHorizon.code}`}
              </span>
            </h3>
            <div className="horizon-swatch-grid" role="radiogroup" aria-label="选择氛围主题">
              <button
                type="button"
                role="radio"
                aria-checked={themePref === 'auto'}
                className={`horizon-swatch-pill ${themePref === 'auto' ? 'active' : ''}`}
                onClick={() => setThemePref('auto')}
                title="每个学科自动切换专属 Dark Horizon 氛围配色"
              >
                <span className="horizon-swatch-dot is-auto" aria-hidden="true" />
                <span className="horizon-swatch-name">随学科</span>
              </button>
              {HORIZON_THEMES.map((theme) => {
                const selected = themePref === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`horizon-swatch-pill ${selected ? 'active' : ''}`}
                    onClick={() => setThemePref(theme.id)}
                    title={`${theme.enName} (${theme.code}) — ${theme.tagline}`}
                  >
                    <span
                      className="horizon-swatch-dot"
                      style={{
                        background: `linear-gradient(135deg, ${theme.light} 0%, ${theme.mid} 55%, ${theme.deep} 100%)`,
                      }}
                      aria-hidden="true"
                    />
                    <span className="horizon-swatch-name">{theme.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="detail-section">
            <h3 className="meta-label">
              <Gauge size={12} aria-hidden="true" />
              <span>播放语速</span>
            </h3>
            <div className="rate-segmented" role="radiogroup" aria-label="选择播放语速">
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
            <span>
              播放时跳过已掌握的词条
              {usingFocusPool && <em className="skip-note">（收藏列表内暂不跳过）</em>}
            </span>
            <input type="checkbox" checked={skipMastered} disabled={usingFocusPool} onChange={(e) => setSkipMastered(e.target.checked)} />
          </label>

          <label className="skip-toggle-row">
            <span>播放前朗读词条名称</span>
            <input
              type="checkbox"
              checked={announceTitle}
              onChange={(e) => setAnnounceTitle(e.target.checked)}
            />
          </label>

          <div className="detail-section">
            <h3 className="meta-label">核心要点</h3>
            <ul className="deconstruct-list">
              {currentTerm.deconstruct.map((item) => <li key={item} className="deconstruct-item">{item}</li>)}
            </ul>
          </div>

          <div className="detail-section">
            <h3 className="meta-label">相关概念</h3>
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
            <h2 id="picker-dialog-title" className="modal-sheet-title">选择歌单</h2>
            <div className="modal-sheet-sub">已掌握 {masteredIds.length} / {allTerms.length} 个词条</div>
          </div>
          <button type="button" className="drawer-close" onClick={() => setShowPicker(false)} aria-label="关闭" title="关闭 (Esc)">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="picker-tabs" role="tablist" aria-label="歌单视图">
          <button
            type="button" role="tab" aria-selected={pickerTab === 'playlists'}
            className={`picker-tab ${pickerTab === 'playlists' ? 'active' : ''}`}
            onClick={() => setPickerTab('playlists')}
          >
            <Sparkles size={14} aria-hidden="true" /><span>全部歌单</span>
          </button>
          <button
            type="button" role="tab" aria-selected={pickerTab === 'disciplines'}
            className={`picker-tab ${pickerTab === 'disciplines' ? 'active' : ''}`}
            onClick={() => setPickerTab('disciplines')}
          >
            <Layers size={14} aria-hidden="true" /><span>按学科浏览（{disciplines.length}）</span>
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
              <section className="picker-section">
                <div className="picker-section-head">
                  <h3 className="channel-group-title">我的自定义歌单（{customPlaylists.length}）</h3>
                  <div className="picker-section-actions">
                    <button
                      type="button"
                      className="text-action-btn"
                      onClick={() => { setShowPicker(false); setShowImport(true); }}
                    >
                      <Upload size={12} aria-hidden="true" />
                      <span>导入</span>
                    </button>
                    {customPlaylists.length > 0 && (
                      <>
                        <button
                          type="button"
                          className="text-action-btn"
                          onClick={() => void handleSharePlaylists(customPlaylists, '全部自定义歌单')}
                        >
                          <Download size={12} aria-hidden="true" />
                          <span>导出全部</span>
                        </button>
                        <button type="button" className="text-action-btn primary" onClick={openCreatePlaylist}>
                          <Plus size={12} aria-hidden="true" />
                          <span>新建歌单</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {customPlaylists.length === 0 ? (
                  <div className="custom-empty-card">
                    <p>按学科、分类与难度自由组合，创建属于你的学习歌单。</p>
                    <button type="button" className="cleared-btn primary" onClick={openCreatePlaylist}>
                      <Plus size={14} aria-hidden="true" />
                      <span>新建第一个自定义歌单</span>
                    </button>
                  </div>
                ) : (
                  <div className="custom-playlist-list">
                    {customPlaylists.map((pl, idx) => {
                      const sid: SourceId = `custom:${pl.id}`;
                      const active = sourceId === sid;
                      const totalCount = countCustomPlaylistTerms(pl);
                      return (
                        <div key={pl.id} className={`custom-playlist-card ${active ? 'active' : ''}`}>
                          <button
                            type="button"
                            className="custom-playlist-main"
                            aria-current={active ? 'true' : undefined}
                            onClick={() => selectSource(sid)}
                          >
                            <div className="custom-playlist-title-row">
                              <ListMusic size={15} className="muted-icon" aria-hidden="true" />
                              <span className="preset-title">{pl.name}</span>
                              <span className="channel-count">{totalCount} 词</span>
                            </div>
                            <div className="preset-sub">{summarizePlaylistScope(pl)}</div>
                          </button>
                          <div className="custom-playlist-tools">
                            <button
                              type="button"
                              className="mini-icon-btn"
                              disabled={idx === 0}
                              onClick={() => handleMoveCustomPlaylist(idx, -1)}
                              aria-label={`上移歌单「${pl.name}」`}
                              title="上移"
                            >
                              <ArrowUp size={13} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="mini-icon-btn"
                              disabled={idx === customPlaylists.length - 1}
                              onClick={() => handleMoveCustomPlaylist(idx, 1)}
                              aria-label={`下移歌单「${pl.name}」`}
                              title="下移"
                            >
                              <ArrowDown size={13} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="mini-icon-btn"
                              onClick={() => void handleSharePlaylists([pl], pl.name)}
                              aria-label={`复制分享歌单「${pl.name}」`}
                              title="复制分享配置"
                            >
                              <Copy size={13} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="mini-icon-btn"
                              onClick={() => openEditPlaylist(pl)}
                              aria-label={`编辑歌单「${pl.name}」`}
                              title="编辑"
                            >
                              <Pencil size={13} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="mini-icon-btn danger"
                              onClick={() => handleDeleteCustomPlaylist(pl)}
                              aria-label={`删除歌单「${pl.name}」`}
                              title="删除"
                            >
                              <Trash2 size={13} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="picker-section">
                <h3 className="channel-group-title">系统推荐歌单</h3>
                <button
                  type="button"
                  className={`preset-card featured ${sourceId === 'preset:l1-core' ? 'active' : ''}`}
                  aria-current={sourceId === 'preset:l1-core' ? 'true' : undefined}
                  onClick={() => selectSource('preset:l1-core')}
                >
                  <div className="preset-icon"><Compass size={18} aria-hidden="true" /></div>
                  <div>
                    <div className="preset-title">全学科基础概念</div>
                    <div className="preset-sub">精选全部 {disciplines.length} 个学科的 L1 基础词条（{L1_CORE_TERMS.length} 词）</div>
                  </div>
                </button>
                <div className="preset-row-2">
                  <button
                    type="button"
                    className={`preset-mini ${sourceId === 'preset:random' ? 'active' : ''}`}
                    aria-current={sourceId === 'preset:random' ? 'true' : undefined}
                    onClick={() => selectSource('preset:random')}
                  >
                    <Shuffle size={15} aria-hidden="true" /><span>全站随机播放</span>
                  </button>
                  <button
                    type="button"
                    className={`preset-mini ${sourceId === 'preset:stars' ? 'active' : ''}`}
                    aria-current={sourceId === 'preset:stars' ? 'true' : undefined}
                    onClick={() => selectSource('preset:stars')}
                  >
                    <Star size={15} aria-hidden="true" /><span>我的收藏 ({starredIds.length})</span>
                  </button>
                </div>
              </section>

              <section className="picker-section">
                <h3 className="channel-group-title">按分类收听</h3>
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
                        <div className="channel-sub">已掌握 {masteredByCategory.get(cat) ?? 0}</div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <label className="skip-toggle-row">
                <span>播放时自动跳过已掌握的词条</span>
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
                            {MP3_READY_DISCIPLINES.has(d.id) && (
                              <span className="hd-badge" title="含预制语音音频">配音</span>
                            )}
                          </div>
                          <div className="channel-sub">已掌握 {masteredByDiscipline.get(d.id) ?? 0} / {terms.length}</div>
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

      <PlaylistEditorModal
        open={showEditor}
        editingPlaylist={editingPlaylist}
        onClose={() => { setShowEditor(false); setEditingPlaylist(null); }}
        onSave={handleSaveCustomPlaylist}
      />

      <PlaylistImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        onImport={handleImportPlaylists}
      />

      {toast && (
        <div
          ref={toastRef}
          popover="manual"
          className="snackbar-pill is-top"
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
