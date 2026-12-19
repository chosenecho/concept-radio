import { approvedSourceId } from '../queue/completion';
import { resolveListeningTerm } from '../episodes';
import { queueSnapshot, recordingRevision, restoreQueue, resumePoint } from '../queue/session';
import type { HistoryRecord, PlayedRange } from '../library/types';
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { BRAND } from './brand';
import { BottomNav, type AppTab } from '../components/navigation/BottomNav';
import { MiniPlayerBar } from '../components/navigation/MiniPlayerBar';
import { ExploreLoader, PlaylistLoader, ProfileLoader } from '../components/navigation/ScreenLoader';
import {
  allTerms,
  DISCIPLINE_CATEGORIES,
  disciplineByIdMap,
  disciplines,
  termByIdMap,
} from '../data';
import { resolveLessonViewState } from '../lessons';
import { useLibrary } from '../library';
import type { PlaybackPosition } from '../playback';
import {
  isWebSpeechAvailable,
  RECORDED_TERM_IDS,
  usePlaybackSession,
} from '../playback';
import {
  createPlaylistId,
  exportPlaylistsToText,
  moveArrayItem,
  type CustomPlaylist,
  type CustomPlaylistDraft,
} from '../library/playlists';
import {
  advanceQueueNext,
  advanceQueuePrev,
  enqueueUpNext,
  getUpcomingItems,
  handleCustomPlaylistDeleted,
  playSingleTerm,
  removeUpNext,
  replayCurrentQueue,
  resolveSourceDescriptor,
  switchQueueSource,
  type QueueAdvanceMode,
  type QueueResolveContext,
  type QueueSourceId,
  type QueueState,
} from '../queue';
import { ListenScreen } from '../screens/ListenScreen';
import { resolveHorizonTheme } from './themes';
import type { DisciplineId, DisciplineMeta, TermEntry } from '../types';

const ConceptLabModal = lazy(() =>
  import('../components/labs/ConceptLabModal').then(m => ({ default: m.ConceptLabModal })),
);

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

const VALID_CATEGORIES = new Set<string>(DISCIPLINE_CATEGORIES);
const SKIP_SHORTCUT_TAGS = new Set(['INPUT', 'TEXTAREA', 'BUTTON', 'SELECT']);

function isSeriesComplete(q: QueueState) {
  return q.exhaustedReason === 'completed' && q.sourceId === approvedSourceId;
}

function clearCompletion(q: QueueState): QueueState {
  return q.exhaustedReason === 'completed'
    ? { ...q, exhaustedReason: null, exhaustedMessage: null } : q;
}

const DEFAULT_SESSION: { sourceId: SourceId; termId: string } = {
  sourceId: allTerms.length ? `disc:${allTerms[0].discipline}` : 'preset:l1-core',
  termId: allTerms[0]?.id ?? '',
};

const TAB_TITLES: Readonly<Record<AppTab, string>> = {
  listen: BRAND.name,
  explore: `探索 · ${BRAND.name}`,
  profile: `我的 · ${BRAND.name}`,
};

export function isValidSourceId(
  id: unknown,
  customPlaylistIds?: ReadonlySet<string>,
): id is SourceId {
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
  customPlaylistIds?: ReadonlySet<string>,
): { sourceId: SourceId; termId: string } {
  let obj: unknown = raw;
  if (typeof raw === 'string') {
    try {
      obj = JSON.parse(raw);
    } catch {
      return DEFAULT_SESSION;
    }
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
    try {
      arr = JSON.parse(raw);
    } catch {
      return [];
    }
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
  slashingId: string,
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

function shuffleIds(terms: readonly TermEntry[]): string[] {
  const arr = terms.map((t) => t.id);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatTimeLabel(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatPausedPositionLabel(pos: PlaybackPosition, hasExactTiming: boolean): string {
  if (hasExactTiming && pos.currentTimeSec > 0) {
    return formatTimeLabel(pos.currentTimeSec);
  }
  return `第 ${pos.stageIndex + 1} 段 · 第 ${pos.sentenceIndex + 1} 句`;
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
  if (typeof document === 'undefined') return false;
  const previousFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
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

function triggerJsonDownload(filename: string, content: string): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return false;
  try {
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export function App() {
  const library = useLibrary();

  const [activeTab, setActiveTab] = useState<AppTab>('listen');
  const [randomOrderIds, setRandomOrderIds] = useState<string[]>(() => shuffleIds(allTerms));
  const [canUseSpeech] = useState<boolean>(() => isWebSpeechAvailable());

  const queueCtx = useMemo<QueueResolveContext>(
    () => ({
      customPlaylists: library.customPlaylists,
      starredIds: library.starredIds,
      masteredIds: library.masteredIds,
      skipMastered: library.prefs.skipMastered,
      recentPlayedIds: library.history.map((h) => h.episodeId ?? h.termId),
      recordedTermIds: RECORDED_TERM_IDS,
      preferRecordedInDefault: true,
      canUseSpeech,
      randomOrderIds,
    }),
    [
      library.customPlaylists,
      library.starredIds,
      library.masteredIds,
      library.prefs.skipMastered,
      library.history,
      canUseSpeech,
      randomOrderIds,
    ],
  );

  const [startup] = useState(() => restoreQueue(queueCtx, library.session));
  const [queueState, setQueueState] = useState<QueueState>(startup.state);
  const seriesComplete = isSeriesComplete(queueState);
  const [autoPlayKey, setAutoPlayKey] = useState<string | null>(null);

  const [labOpen, setLabOpen] = useState(false);
  const [labPausedLabel, setLabPausedLabel] = useState('第 1 段 · 第 1 句');
  const [showEditor, setShowEditor] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<CustomPlaylist | null>(null);
  const [showImport, setShowImport] = useState(false);
  const closePlaylistDialog = () => {
    setShowEditor(false);
    setShowImport(false);
    setEditingPlaylist(null);
  };

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const toastRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const pendingLabTermIdRef = useRef<string | null>(null);

  const queueStateRef = useRef(queueState);
  const queueCtxRef = useRef(queueCtx);

  const starredSet = useMemo(() => new Set(library.starredIds), [library.starredIds]);
  const masteredSet = useMemo(() => new Set(library.masteredIds), [library.masteredIds]);
  const upNextSet = useMemo(() => new Set(queueState.upNextIds), [queueState.upNextIds]);
  const customPlaylistMap = useMemo(
    () => new Map<string, CustomPlaylist>(library.customPlaylists.map((p) => [p.id, p])),
    [library.customPlaylists],
  );

  const key = queueState.currentTermId;
  const revision = queueState.resumePoint?.key === key ? queueState.resumePoint.revision : undefined;
  const currentTerm = useMemo(
    () => resolveListeningTerm(key, revision) ?? resolveListeningTerm(key)!, [key, revision],
  );
  const activeDiscipline = useMemo(
    () => disciplineByIdMap.get(currentTerm.discipline) ?? disciplines[0],
    [currentTerm.discipline],
  );
  const currentTermRef = useRef(currentTerm);

  useLayoutEffect(() => {
    queueStateRef.current = queueState;
    queueCtxRef.current = queueCtx;
    currentTermRef.current = currentTerm;
  }, [queueState, queueCtx, currentTerm]);

  const sourceDescriptor = useMemo(
    () => resolveSourceDescriptor(queueState.sourceId, queueCtx),
    [queueState.sourceId, queueCtx],
  );
  const upcomingItems = useMemo(
    () => getUpcomingItems(queueState, queueCtx, 5),
    [queueState, queueCtx],
  );
  const nextKey = upcomingItems[0]?.termId;
  const nextRevision = upcomingItems[0]?.revision;
  const nextTerm = useMemo(
    () => nextKey ? resolveListeningTerm(nextKey, nextRevision) ?? resolveListeningTerm(nextKey) : null,
    [nextKey, nextRevision],
  );
  const initialPosition = revision === recordingRevision(currentTerm) ? queueState.resumePoint : null;
  const versionChanged = startup.changed;
  const [toast, setToast] = useState<ToastState | null>(() =>
    versionChanged ? { message: '内容已更新，将从头播放' } : null);

  const showToast = useCallback(
    (message: string, action?: { label: string; onAction: () => void }, durationMs = 2400) => {
      setToast({ message, actionLabel: action?.label, onAction: action?.onAction });
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(
        () => {
          toastTimerRef.current = null;
          setToast(null);
        },
        action ? Math.max(durationMs, 4200) : durationMs,
      );
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = toastRef.current;
    if (!el || !toast) return;
    if (typeof el.showPopover === 'function') {
      try {
        if (!el.matches(':popover-open')) el.showPopover();
      } catch {
        // Ignore unsupported popover states
      }
    }
  }, [toast, labOpen, showEditor, showImport]);

  useEffect(() => {
    if (!versionChanged) return;
    const timer = window.setTimeout(() => {
      setToast(current => current?.message === '内容已更新，将从头播放' ? null : current);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [versionChanged]);

  const { recordPlayback, saveSession } = library;
  const intervals = useRef<PlayedRange[]>([]);
  const playbackPosRef = useRef<PlaybackPosition | null>(null);
  const onPlayedInterval = useCallback((id: string, version: string, start: number, end: number) => {
    if (queueStateRef.current.currentTermId !== id || recordingRevision(currentTermRef.current) !== version) return;
    // A Media Session play command may bypass the on-screen controls.
    if (isSeriesComplete(queueStateRef.current)) setQueueState(clearCompletion);
    intervals.current.push([start, end]);
  }, []);

  const flush = useCallback((event: 'snapshot' | 'skip' | 'end', pos = playbackPosRef.current) => {
    const term = currentTermRef.current;
    recordPlayback({
      termId: term.id, episodeId: term.episode?.episodeId, revision: recordingRevision(term),
      ranges: intervals.current.splice(0), durationSec: pos?.durationSec ?? null, position: pos ?? undefined, event,
    });
  }, [recordPlayback]);

  const handlePositionSnapshot = useCallback((id: string, pos: PlaybackPosition) => {
    const q = queueStateRef.current;
    if (id !== q.currentTermId) return;
    if (q.exhaustedReason === 'completed' && pos.durationSec && pos.currentTimeSec >= pos.durationSec) return;
    // A restored, idle player emits a zero-time snapshot on visibility changes.
    // Only an actual seek into the recording should replace the completed session.
    const completed = isSeriesComplete(q);
    if (completed) {
      if (!pos.currentTimeSec) return;
      setQueueState(clearCompletion);
    }
    playbackPosRef.current = pos;
    saveSession(queueSnapshot(completed ? clearCompletion(q) : q, currentTermRef.current, pos));
    flush('snapshot', pos);
  }, [flush, saveSession]);

  const advanceNext = useCallback((mode: QueueAdvanceMode, sleep?: 'stop' | 'continue') => {
    const q = queueStateRef.current;
    const res = advanceQueueNext(q, queueCtxRef.current, mode);
    if (!res.didAdvance && mode === 'manual') return;
    if (sleep !== 'continue') flush(mode === 'natural' ? 'end' : 'skip');
    if (sleep === 'stop' && res.didAdvance) {
      // Commit this end once. Keep the cursor, FIFO and any return point untouched
      // until the listener explicitly continues, then resolve the live queue again.
      setAutoPlayKey(null);
      saveSession(queueSnapshot({ ...q, resumePoint: undefined }, currentTermRef.current));
      return;
    }
    setAutoPlayKey(sleep === 'continue' && res.didAdvance ? res.state.currentTermId : null);
    setQueueState(res.state);
    if (!res.didAdvance && res.state.exhaustedReason !== 'completed' && res.state.exhaustedMessage) {
      showToast(res.state.exhaustedMessage);
    }
  }, [flush, showToast, saveSession]);

  const advancePrev = useCallback((alreadyEnded = false) => {
    const res = advanceQueuePrev(queueStateRef.current, queueCtxRef.current);
    if (!res.didAdvance) return showToast('已经是当前队列第一条');
    if (!alreadyEnded) flush('skip');
    setAutoPlayKey(null);
    setQueueState(res.state);
  }, [flush, showToast]);

  const playback = usePlaybackSession({
    term: currentTerm,
    nextTerm,
    chapterOrder: queueState.queueTermIds,
    allowChapters: !queueState.singleReturnSnapshot && queueState.upNextIds.length === 0,
    autoPlayOnChange: seriesComplete || (revision && !initialPosition) ? false : autoPlayKey === key ? true : undefined,
    onPlayedInterval,
    disciplineName: activeDiscipline.name,
    albumName: BRAND.album,
    rate: library.prefs.rate,
    loopMode: library.prefs.loopMode,
    chimeEnabled: library.prefs.chimeEnabled,
    announceTitle: library.prefs.announceTitle,
    keepScreenAwake: library.appearance.keepScreenAwake,
    initialPosition,
    onSingleLoopEnd: (id, restartPosition) => {
      const q = queueStateRef.current;
      if (id !== q.currentTermId) return;
      playbackPosRef.current = restartPosition;
      flush('end', restartPosition);
      saveSession(queueSnapshot(q, currentTermRef.current, restartPosition));
    },
    onNaturalEnd: (payload) => {
      if (payload.termId !== queueStateRef.current.currentTermId) return;
      advanceNext('natural', payload.sleepTimerStopped ? 'stop' : undefined);
    },
    onContinueAfterSleep: () => advanceNext('natural', 'continue'),
    onSkipNext: () => advanceNext('manual'),
    onSkipPrev: advancePrev,
    onPositionSnapshot: handlePositionSnapshot,
  });

  const lessonState = useMemo(
    () =>
      resolveLessonViewState({
        term: currentTerm,
        stageIndex: playback.position.stageIndex,
        sentenceIndex: playback.position.sentenceIndex,
      }),
    [currentTerm, playback.position.stageIndex, playback.position.sentenceIndex],
  );

  // Fulfill deferred lab opening when triggered for a non-current term
  useEffect(() => {
    if (pendingLabTermIdRef.current === currentTerm.id) {
      pendingLabTermIdRef.current = null;
      playback.pauseForLab();
      setLabPausedLabel(
        formatPausedPositionLabel(playback.position, lessonState.hasExactTiming),
      );
      setLabOpen(true);
    }
  }, [currentTerm.id, lessonState.hasExactTiming, playback]);

  // Commit the incoming identity before the player changes source. Its first
  // render can still expose the previous track's clock until updateOptions runs.
  const lastQueue = useRef(queueState);
  const lastTerm = useRef(currentTerm);
  useLayoutEffect(() => {
    const prev = lastQueue.current;
    lastQueue.current = queueState;
    if (prev === queueState) return;
    const changed = prev.currentTermId !== key || recordingRevision(lastTerm.current) !== recordingRevision(currentTerm);
    lastTerm.current = currentTerm;
    if (changed) intervals.current = [];
    if (changed && revision && revision !== recordingRevision(currentTerm)) {
      showToast('内容已更新，将从头播放');
    }
    if (changed || queueState.exhaustedReason === 'completed') {
      saveSession(queueSnapshot(queueState.exhaustedReason === 'completed'
        ? { ...queueState, resumePoint: undefined } : queueState, currentTerm));
    } else if (isSeriesComplete(prev)) {
      // On same-track replay the last committed clock can still be at the end.
      saveSession(queueSnapshot(queueState, currentTerm, playback.status === 'ended' ? undefined : playback.position));
    } else {
      saveSession(queueSnapshot(queueState, currentTerm, playbackPosRef.current ?? undefined));
    }
  }, [key, queueState, currentTerm, saveSession, showToast, revision, playback.status, playback.position]);

  useEffect(() => {
    playbackPosRef.current = playback.position;
  }, [playback.position]);

  // Listen to OS color-scheme changes cleanly
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setSystemPrefersDark(mq.matches);
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  const resolvedScheme: 'light' | 'dark' =
    library.appearance.colorScheme === 'system'
      ? systemPrefersDark
        ? 'dark'
        : 'light'
      : library.appearance.colorScheme;

  const activeHorizon = useMemo(
    () => resolveHorizonTheme(library.appearance.horizonTheme, activeDiscipline.id),
    [library.appearance.horizonTheme, activeDiscipline.id],
  );

  // Sync light/dark theme, color-scheme, horizon tokens, and theme-color meta
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedScheme;
    root.style.colorScheme =
      library.appearance.colorScheme === 'system'
        ? 'light dark'
        : library.appearance.colorScheme;

    const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaColorScheme) {
      metaColorScheme.setAttribute(
        'content',
        library.appearance.colorScheme === 'system'
          ? 'light dark'
          : library.appearance.colorScheme,
      );
    }

    root.style.setProperty('--horizon-base', activeHorizon.base);
    root.style.setProperty('--horizon-light', activeHorizon.light);
    root.style.setProperty('--horizon-mid', activeHorizon.mid);
    root.style.setProperty('--horizon-deep', activeHorizon.deep);
    if (resolvedScheme === 'dark') {
      root.style.setProperty('--accent', activeHorizon.light);
      root.style.setProperty('--accent-mid', activeHorizon.mid);
      root.style.setProperty(
        '--accent-soft',
        `color-mix(in oklab, ${activeHorizon.light} 14%, transparent)`,
      );
    } else {
      root.style.removeProperty('--accent');
      root.style.removeProperty('--accent-mid');
      root.style.removeProperty('--accent-soft');
    }
    root.style.setProperty('--disc-accent', activeDiscipline.accent);

    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        resolvedScheme === 'light' ? BRAND.themeColorLight : activeHorizon.base,
      );
    }
  }, [
    resolvedScheme,
    library.appearance.colorScheme,
    activeHorizon,
    activeDiscipline.accent,
  ]);

  // Sync document.title
  useEffect(() => {
    document.title =
      activeTab === 'listen'
        ? `${currentTerm.term} · ${BRAND.name}`
        : TAB_TITLES[activeTab];
  }, [activeTab, currentTerm.term]);

  // Global keyboard shortcuts on Listen tab
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (labOpen || showEditor || showImport) return;
      if (document.querySelector('[role="dialog"]')) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[role="tablist"]')) return;
      if (
        !wouldTriggerGlobalShortcut({
          code: e.code,
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          altKey: e.altKey,
          view: activeTab === 'listen' ? 'radio' : 'glossary',
          tagName: target?.tagName ?? '',
          isContentEditable: target?.isContentEditable ?? false,
          isSourceCleared:
            queueState.exhaustedReason === 'empty' ||
            queueState.exhaustedReason === 'all-filtered',
        })
      ) {
        return;
      }
      e.preventDefault();
      if (e.code === 'Space') {
        if (seriesComplete) setQueueState(clearCompletion);
        playback.togglePlay();
      }
      else if (e.code === 'ArrowRight') playback.skipNext();
      else if (e.code === 'ArrowLeft') playback.skipPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, labOpen, playback, queueState.exhaustedReason, seriesComplete, showEditor, showImport]);

  const handleSwitchSource = useCallback(
    (sourceId: QueueSourceId, startTermId?: string) => {
      if (sourceId === 'preset:stars' && library.starredIds.length === 0) {
        showToast('还没有收藏的词条，可先去探索或收听并收藏');
        return;
      }
      let nextCtx = queueCtx;
      if (
        sourceId === 'preset:random' ||
        (sourceId.startsWith('custom:') &&
          customPlaylistMap.get(sourceId.slice(7))?.order === 'random')
      ) {
        const nextRandom = shuffleIds(allTerms);
        setRandomOrderIds(nextRandom);
        nextCtx = { ...queueCtx, randomOrderIds: nextRandom };
      }
      const startPreview = sourceId === approvedSourceId;
      const { nextState, undoSnapshot } = switchQueueSource(
        queueStateRef.current,
        sourceId,
        nextCtx,
        startTermId,
      );
      const previousPoint = resumePoint(currentTermRef.current, playback.position);
      if (!seriesComplete) flush('snapshot');
      setAutoPlayKey(startPreview ? nextState.currentTermId : null);
      setQueueState(nextState);
      setActiveTab('listen');
      if (startPreview && nextState.queueTermIds.length > 0) {
        if (queueStateRef.current.currentTermId === nextState.currentTermId) playback.play();
      }
      const nextLabel = resolveSourceDescriptor(nextState.sourceId, nextCtx).label;
      showToast(
        `已切换至「${nextLabel}」`,
        {
          label: '撤销',
          onAction: () => {
            flush('snapshot');
            setAutoPlayKey(null);
            if (isSeriesComplete(undoSnapshot)) {
              playback.pause();
              setQueueState(undoSnapshot);
            } else {
              setQueueState({ ...undoSnapshot, resumePoint: previousPoint });
            }
            setToast(null);
          },
        },
        4500,
      );
    },
    [customPlaylistMap, library.starredIds.length, queueCtx, showToast, playback, flush, seriesComplete],
  );

  const startListening = useCallback(() => {
    setQueueState(clearCompletion);
    playback.play();
  }, [playback]);

  const handlePlaySingle = useCallback(
    (termId: string, history?: HistoryRecord) => {
      const target = resolveListeningTerm(termId, history?.revision) ?? resolveListeningTerm(termId);
      if (!target || (history && (history.termId !== target.id || history.episodeId !== target.episode?.episodeId))) {
        return showToast('内容已更新，请重新选择篇目');
      }
      setActiveTab('listen');
      if (queueStateRef.current.currentTermId === termId &&
          (!history?.revision || history.revision === recordingRevision(currentTermRef.current))) return startListening();
      if (!seriesComplete) flush('snapshot', playback.position);
      const next = { ...playSingleTerm(queueStateRef.current, termId, queueCtxRef.current,
        seriesComplete || playback.status === 'ended' ? undefined : resumePoint(currentTermRef.current, playback.position)) };
      const mismatch = history && (history.episodeId || history.revision) && history.revision !== recordingRevision(target);
      if (history && !mismatch) {
        next.resumePoint = {
          key: termId, revision: recordingRevision(target), stageIndex: history.lastStageIndex,
          sentenceIndex: history.lastSentenceIndex, currentTimeSec: history.lastTimeSec ?? 0,
        };
      }
      setAutoPlayKey(termId);
      if (mismatch) {
        next.resumePoint = { key: termId, revision: recordingRevision(target), stageIndex: 0, sentenceIndex: 0, currentTimeSec: 0 };
      }
      setQueueState(next);
      showToast(mismatch ? '内容已更新，将从头播放' : '单篇结束后回到原队列');
    },
    [playback, showToast, flush, seriesComplete, startListening],
  );

  const handleEnqueueNext = useCallback(
    (termId: string) => {
      if (!resolveListeningTerm(termId)) return;
      if (queueStateRef.current.currentTermId === termId) return showToast('正在收听这一篇');
      setQueueState((prev) => enqueueUpNext(prev, termId));
      showToast('已加入「接着听」');
    },
    [showToast],
  );

  const handleRemoveUpNext = useCallback((termId: string) => {
    setQueueState((prev) => removeUpNext(prev, termId));
  }, []);

  const handleReplayQueue = useCallback(() => {
    const nextState = replayCurrentQueue(queueStateRef.current, queueCtxRef.current);
    setQueueState(nextState);
    if (nextState.queueTermIds.length > 0) {
      if (queueStateRef.current.currentTermId === nextState.currentTermId) {
        if (seriesComplete) playback.play();
        else playback.seekToSentence(0, 0, { autoPlay: true });
      } else {
        setAutoPlayKey(nextState.currentTermId);
      }
    }
    if (!seriesComplete) showToast('已重新开始当前队列');
  }, [playback, showToast, seriesComplete]);

  const handleOpenLab = useCallback(
    (forTermId?: string) => {
      if (forTermId && forTermId !== currentTermRef.current.id) {
        if (!termByIdMap.has(forTermId)) return;
        playback.pause();
        pendingLabTermIdRef.current = forTermId;
        const point = seriesComplete ? undefined : resumePoint(currentTermRef.current, playback.position);
        setAutoPlayKey(null);
        setQueueState((prev) => playSingleTerm(prev, forTermId, queueCtxRef.current, point));
        setActiveTab('listen');
        return;
      }
      playback.pauseForLab();
      setLabPausedLabel(
        formatPausedPositionLabel(playback.position, lessonState.hasExactTiming),
      );
      setLabOpen(true);
    },
    [lessonState.hasExactTiming, playback, seriesComplete],
  );

  const handleCloseLab = useCallback(() => {
    playback.exitLab();
    setLabOpen(false);
  }, [playback]);

  const handleToggleStar = useCallback(
    (termId: string) => {
      if (!termByIdMap.has(termId)) return;
      const removing = starredSet.has(termId);
      library.toggleStar(termId);
      if (removing && library.prefs.loopMode === 'focus' && library.starredIds.length <= 1) {
        library.updatePrefs({ loopMode: 'all' });
      }
      showToast(removing ? '已取消收藏' : '已加入我的收藏');
    },
    [library, showToast, starredSet],
  );

  const handleToggleMastered = useCallback(
    (termId: string) => {
      if (!termByIdMap.has(termId)) return;
      const termName = termByIdMap.get(termId)?.term ?? '该词条';
      const wasMastered = masteredSet.has(termId);

      if (wasMastered) {
        library.toggleMastered(termId);
        showToast(`已取消「${termName}」的已掌握标记`);
        return;
      }

      const prevQueue = queueStateRef.current;
      library.toggleMastered(termId);

      const undoMaster = () => {
        library.toggleMastered(termId);
        setQueueState(prevQueue);
        setToast(null);
      };

      const shouldAutoAdvance =
        termId === currentTermRef.current.id &&
        library.prefs.skipMastered &&
        prevQueue.sourceId !== 'preset:stars';

      if (shouldAutoAdvance) {
        const nextCtx: QueueResolveContext = {
          ...queueCtxRef.current,
          masteredIds: [...library.masteredIds, termId],
        };
        const res = advanceQueueNext(prevQueue, nextCtx, 'manual');
        if (res.didAdvance || prevQueue.sourceId !== approvedSourceId) {
          setQueueState(res.state);
        }
        showToast(
          res.didAdvance
            ? `已掌握「${termName}」，自动跳至下一条`
            : `已掌握「${termName}」，当前队列已全部学完`,
          { label: '撤销', onAction: undoMaster },
          4200,
        );
        return;
      }

      showToast(`已掌握「${termName}」`, { label: '撤销', onAction: undoMaster }, 4000);
    },
    [library, masteredSet, showToast],
  );

  const handleSaveCustomPlaylist = useCallback(
    (draft: CustomPlaylistDraft, editingId: string | null) => {
      const now = Date.now();
      if (editingId) {
        library.setCustomPlaylists((prev) =>
          prev.map((p) => (p.id === editingId ? { ...p, ...draft, updatedAt: now } : p)),
        );
        if (draft.order === 'random') {
          setRandomOrderIds(shuffleIds(allTerms));
        }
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
      const nextPlaylists = [created, ...library.customPlaylists];
      library.setCustomPlaylists(nextPlaylists);

      const nextRandom = draft.order === 'random' ? shuffleIds(allTerms) : randomOrderIds;
      if (draft.order === 'random') {
        setRandomOrderIds(nextRandom);
      }

      const nextCtx: QueueResolveContext = {
        ...queueCtxRef.current,
        customPlaylists: nextPlaylists,
        randomOrderIds: nextRandom,
      };
      const { nextState } = switchQueueSource(
        queueStateRef.current,
        `custom:${created.id}`,
        nextCtx,
      );
      setQueueState(nextState);
      setShowEditor(false);
      setEditingPlaylist(null);
      setActiveTab('listen');
      if (nextState.queueTermIds.length > 0) {
        if (queueStateRef.current.currentTermId === nextState.currentTermId) {
          playback.play();
        } else {
          setAutoPlayKey(nextState.currentTermId);
        }
      }
      showToast(`已创建并开始播放「${created.name}」`);
    },
    [library, playback, randomOrderIds, showToast],
  );

  const handleDeleteCustomPlaylist = useCallback(
    (playlist: CustomPlaylist) => {
      const prevPlaylists = library.customPlaylists;
      const prevQueue = queueStateRef.current;
      library.setCustomPlaylists((prev) => prev.filter((item) => item.id !== playlist.id));
      setQueueState((prev) => handleCustomPlaylistDeleted(prev, playlist.id, queueCtxRef.current));
      showToast(
        `已删除歌单「${playlist.name}」`,
        {
          label: '撤销',
          onAction: () => {
            library.setCustomPlaylists(prevPlaylists);
            setQueueState(prevQueue);
            setToast(null);
          },
        },
        4500,
      );
    },
    [library, showToast],
  );

  const handleMoveCustomPlaylist = useCallback(
    (index: number, delta: -1 | 1) => {
      library.setCustomPlaylists((prev) => moveArrayItem(prev, index, index + delta));
    },
    [library],
  );

  const handleExportPlaylists = useCallback(async () => {
    if (library.customPlaylists.length === 0) {
      showToast('暂无可导出的自定义歌单');
      return;
    }
    const text = exportPlaylistsToText(library.customPlaylists);
    const copied = await copyTextToClipboard(text);
    if (copied) {
      showToast('已复制自定义歌单配置，可发送给他人导入');
      return;
    }
    const downloaded = triggerJsonDownload('concept-radio-playlists.json', text);
    showToast(
      downloaded
        ? '已下载自定义歌单配置文件'
        : '导出失败，请检查浏览器剪贴板或下载权限',
    );
  }, [library.customPlaylists, showToast]);

  const handleImportPlaylists = useCallback(
    (imported: CustomPlaylist[]) => {
      library.setCustomPlaylists((prev) => [...imported, ...prev]);
      showToast(
        imported.length === 1
          ? `已导入歌单「${imported[0].name}」`
          : `已成功导入 ${imported.length} 个歌单`,
      );
    },
    [library, showToast],
  );

  const handleExportPersonalBackup = useCallback(async () => {
    const backupJson = library.exportBackup();
    const copied = await copyTextToClipboard(backupJson);
    if (copied) {
      showToast('已复制个人学习与播放备份（JSON）到剪贴板');
      return;
    }
    const dateStamp = new Date().toISOString().slice(0, 10);
    const downloaded = triggerJsonDownload(
      `concept-radio-backup-${dateStamp}.json`,
      backupJson,
    );
    showToast(
      downloaded
        ? '已导出个人学习与播放备份文件'
        : '备份导出失败，请检查浏览器剪贴板或下载权限',
    );
  }, [library, showToast]);

  const handleClearHistory = useCallback(() => {
    const snapshot = library.clearHistory();
    showToast(
      `已清空 ${snapshot.length} 条收听历史`,
      {
        label: '撤销',
        onAction: () => {
          library.restoreHistory(snapshot);
          setToast(null);
        },
      },
      4500,
    );
  }, [library, showToast]);

  const handleResetMastered = useCallback(() => {
    const snapshot = library.resetMastered();
    showToast(
      `已重置全部 ${snapshot.length} 个已掌握词条`,
      {
        label: '撤销',
        onAction: () => {
          library.restoreMastered(snapshot);
          setToast(null);
        },
      },
      4500,
    );
  }, [library, showToast]);

  const handleResumeListening = useCallback(() => {
    setActiveTab('listen');
    if (seriesComplete) handleReplayQueue();
    else if (!playback.isPlaying) {
      playback.play();
    }
  }, [playback, seriesComplete, handleReplayQueue]);

  const resumePositionLabel = useMemo(() => {
    const stageLabel =
      currentTerm.stages[playback.position.stageIndex]?.label ??
      `第 ${playback.position.stageIndex + 1} 段`;
    if (playback.position.hasExactTiming && playback.position.currentTimeSec > 0) {
      return `${stageLabel} · ${formatTimeLabel(playback.position.currentTimeSec)}`;
    }
    if (playback.position.sentenceIndex > 0 || playback.position.stageIndex > 0) {
      return `${stageLabel} · 第 ${playback.position.sentenceIndex + 1} 句`;
    }
    return `${stageLabel} · 准备就绪`;
  }, [currentTerm.stages, playback.position]);

  const miniPlayerProgressRatio = useMemo(() => {
    const pos = playback.position;
    if (pos.durationSec !== null && pos.durationSec > 0) {
      return Math.max(0, Math.min(1, pos.currentTimeSec / pos.durationSec));
    }
    if (pos.totalSentences > 0) {
      return Math.max(0, Math.min(1, pos.globalSentenceIndex / pos.totalSentences));
    }
    return 0;
  }, [playback.position]);

  const playbackStateOnly = useMemo(
    () => ({
      foregroundPlayback: playback.foregroundPlayback,
      groupAudio: playback.groupAudio,
      sleepTimer: playback.sleepTimer,
      sleepStop: playback.sleepStop,
      status: playback.status,
      isPlaying: playback.isPlaying,
      engine: playback.engine,
      availability: playback.availability,
      position: playback.position,
      sentenceLoop: playback.sentenceLoop,
      error: playback.error,
      resumeAfterLabAvailable: playback.resumeAfterLabAvailable,
      pausedByLabPosition: playback.pausedByLabPosition,
    }),
    [
      playback.foregroundPlayback,
      playback.groupAudio,
      playback.sleepTimer,
      playback.sleepStop,
      playback.status,
      playback.isPlaying,
      playback.engine,
      playback.availability,
      playback.position,
      playback.sentenceLoop,
      playback.error,
      playback.resumeAfterLabAvailable,
      playback.pausedByLabPosition,
    ],
  );

  return (
    <div
      className="mobile-frame app-shell"
      style={{ '--disc-accent': activeDiscipline.accent } as CSSProperties}
    >
      <main id="main-content" className="app-main">
        {activeTab === 'listen' ? (
          <ListenScreen
            term={currentTerm}
            discipline={activeDiscipline}
            sourceLabel={sourceDescriptor.label}
            storageUnavailable={library.storageUnavailable}
            selectionReason={queueState.selectionReason}
            navMode={library.appearance.navMode}
            playback={playbackStateOnly}
            onSetSleepTimer={playback.setSleepTimer}
            lessonState={lessonState}
            upNextIds={queueState.upNextIds}
            upcomingItems={upcomingItems}
            queueExhaustedReason={queueState.exhaustedReason}
            seriesComplete={seriesComplete}
            queueExhaustedMessage={queueState.exhaustedReason === 'completed' && playback.status !== 'ended' ? null : queueState.exhaustedMessage}
            isStarred={starredSet.has(currentTerm.id)}
            isMastered={masteredSet.has(currentTerm.id)}
            rate={library.prefs.rate}
            loopMode={library.prefs.loopMode}
            chimeEnabled={library.prefs.chimeEnabled}
            announceTitle={library.prefs.announceTitle}
            onPlay={startListening}
            onTogglePlay={playback.isPlaying ? playback.pause : startListening}
            onSeekToTime={(sec) => {
              if (seriesComplete) setQueueState(clearCompletion);
              playback.seekToTime(sec);
            }}
            onSeekToSentence={(stage, sentence, opts) => {
              if (seriesComplete) setQueueState(clearCompletion);
              playback.seekToSentence(stage, sentence, opts);
            }}
            onReplayPreviousSentence={playback.replayPreviousSentence}
            onSkipNext={playback.skipNext}
            onSkipPrev={playback.skipPrev}
            onRetry={playback.retry}
            onToggleSentenceLoop={playback.toggleSentenceLoop}
            onOpenLab={() => handleOpenLab()}
            onReplayQueue={handleReplayQueue}
            onGoExplore={() => setActiveTab('explore')}
            onGoProfile={() => setActiveTab('profile')}
            onRemoveUpNext={handleRemoveUpNext}
            onSelectRelatedTerm={handlePlaySingle}
            onToggleStar={() => handleToggleStar(currentTerm.id)}
            onToggleMastered={() => handleToggleMastered(currentTerm.id)}
            onChangeVoice={version => {
              const target = resolveListeningTerm(key, version);
              if (!target?.recording || target.recording.revision !== version) return;
              const { stageIndex, sentenceIndex } = playback.position;
              const span = target.recording.timings[stageIndex]?.[sentenceIndex];
              if (!span) return;
              flush('snapshot', playback.position);
              setAutoPlayKey(playback.isPlaying ? key : null);
              setQueueState(q => ({ ...clearCompletion(q), resumePoint: {
                key, revision: version, stageIndex, sentenceIndex, currentTimeSec: span[0],
              } }));
            }}
            onChangeRate={(rate) => {
              library.updatePrefs({ rate });
              showToast(`播放语速已设为 ${Number.isInteger(rate) ? rate.toFixed(1) : rate}x`);
            }}
            onChangeLoopMode={(mode) => {
              if (mode === 'focus' && library.starredIds.length === 0) {
                showToast('还没有收藏的词条，先收藏几个吧');
                return;
              }
              library.updatePrefs({ loopMode: mode });
            }}
            onToggleChime={() =>
              library.updatePrefs({ chimeEnabled: !library.prefs.chimeEnabled })
            }
            onToggleAnnounceTitle={() =>
              library.updatePrefs({ announceTitle: !library.prefs.announceTitle })
            }
          />
        ) : activeTab === 'explore' ? (
          <ExploreLoader label="探索">
            {({ ExploreScreen }) => (
              <ExploreScreen
                activeSourceId={queueState.sourceId}
                currentTermId={key}
                starredSet={starredSet}
                masteredSet={masteredSet}
                upNextSet={upNextSet}
                recordedTermIds={RECORDED_TERM_IDS}
                onPlaySingle={handlePlaySingle}
                onEnqueueNext={handleEnqueueNext}
                onSwitchSource={handleSwitchSource}
                onToggleStar={handleToggleStar}
                onToggleMastered={handleToggleMastered}
                onOpenLabForTerm={(termId) => handleOpenLab(termId)}
              />
            )}
          </ExploreLoader>
        ) : (
          <ProfileLoader label="我的">
            {({ ProfileScreen }) => (
              <ProfileScreen
                currentTermId={key}
                currentRevision={recordingRevision(currentTerm)}
                upNextSet={upNextSet}
                currentSourceLabel={sourceDescriptor.label}
                seriesComplete={seriesComplete}
                resumePositionLabel={seriesComplete ? '本组已结束' : resumePositionLabel}
                isPlaying={playback.isPlaying}
                history={library.history}
                starredIds={library.starredIds}
                masteredIds={library.masteredIds}
                customPlaylists={library.customPlaylists}
                prefs={library.prefs}
                appearance={library.appearance}
                storageUnavailable={library.storageUnavailable}
                invalidLegacyIds={library.migrationMeta.invalidLegacyIds}
                recordedTermIds={RECORDED_TERM_IDS}
                onResumeListening={handleResumeListening}
                onPlayTerm={handlePlaySingle}
                onEnqueueNext={handleEnqueueNext}
                onSelectSource={(sourceId) => handleSwitchSource(sourceId)}
                onToggleStar={handleToggleStar}
                onToggleMastered={handleToggleMastered}
                onCreatePlaylist={() => {
                  setEditingPlaylist(null);
                  setShowEditor(true);
                }}
                onEditPlaylist={(playlist) => {
                  setEditingPlaylist(playlist);
                  setShowEditor(true);
                }}
                onDeletePlaylist={handleDeleteCustomPlaylist}
                onMovePlaylist={handleMoveCustomPlaylist}
                onExportPlaylists={handleExportPlaylists}
                onImportPlaylists={() => setShowImport(true)}
                onExportPersonalBackup={handleExportPersonalBackup}
                onUpdatePrefs={(patch) => library.updatePrefs(patch)}
                onUpdateAppearance={(patch) => library.updateAppearance(patch)}
                onClearHistory={handleClearHistory}
                onResetMastered={handleResetMastered}
              />
            )}
          </ProfileLoader>
        )}
      </main>

      {activeTab !== 'listen' && (
        <MiniPlayerBar
          term={currentTerm}
          discipline={activeDiscipline}
          isPlaying={playback.isPlaying}
          status={playback.status}
          seriesComplete={seriesComplete}
          progressRatio={seriesComplete ? 1 : miniPlayerProgressRatio}
          onTogglePlay={seriesComplete ? handleResumeListening : playback.togglePlay}
          onSkipNext={playback.skipNext}
          onReturnToListen={() => setActiveTab('listen')}
        />
      )}

      <BottomNav
        activeTab={activeTab}
        navMode={library.appearance.navMode}
        onChangeTab={setActiveTab}
        upNextCount={queueState.upNextIds.length}
      />

      {labOpen && <Suspense fallback={null}>
        <ConceptLabModal
          open={labOpen}
          lab={lessonState.lab}
          termName={currentTerm.term}
          pausedPositionLabel={labPausedLabel}
          onClose={handleCloseLab}
        />
      </Suspense>}

      {(showEditor || showImport) && (
        <PlaylistLoader
          label={showImport ? '导入歌单' : editingPlaylist ? '编辑歌单' : '新建歌单'}
          onClose={closePlaylistDialog}
        >
          {({ PlaylistEditorModal, PlaylistImportModal }) => showEditor ? (
            <PlaylistEditorModal
              open
              editingPlaylist={editingPlaylist}
              onClose={closePlaylistDialog}
              onSave={handleSaveCustomPlaylist}
            />
          ) : (
            <PlaylistImportModal open onClose={closePlaylistDialog} onImport={handleImportPlaylists} />
          )}
        </PlaylistLoader>
      )}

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
            <button type="button" className="snackbar-action" onClick={toast.onAction}>
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
