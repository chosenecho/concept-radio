import { AUDIO_STAGE_STARTS } from '../data/audioTimings';
import { getEpisode } from '../episodes';
import { coverage, historyKey, mergePlayedRanges } from './coverage';
import type { PlayedRange } from './types';
import { useMemo, useSyncExternalStore } from 'react';
import { termByIdMap } from '../data';
import { parseCustomPlaylists, type CustomPlaylist } from './playlists';
import {
  exportPersonalBackup,
  loadOrMigrateLibrary,
  MAX_HISTORY_RECORDS,
  sanitizeAppearance,
  sanitizeHistoryList,
  sanitizePlaybackPreferences,
  sanitizeSessionV3,
  sanitizeTermIdListWithInvalid,
} from './migration';
import {
  APPEARANCE_KEY,
  getDefaultStorageAdapter,
  LISTENING_HISTORY_KEY,
  MASTERED_V3_KEY,
  PLAYLISTS_V3_KEY,
  PREFS_V3_KEY,
  SESSION_V3_KEY,
  STARS_V3_KEY,
  writeAndVerify,
  type StorageAdapter,
} from './storage';
import type {
  AppearanceSettings,
  HistoryRecord,
  LibraryState,
  ListeningPosition,
  PlaybackPreferences,
  SessionSnapshotV3,
} from './types';

/**
 * Minimum verified listening coverage ratio (0..1) required for a natural
 * playback end to increment `naturalCompletions`.
 */
export const MIN_NATURAL_COMPLETION_COVERAGE = 0.5;

export type SessionPatch = Partial<Omit<SessionSnapshotV3, 'version'>>;
export type CustomPlaylistsUpdater =
  | CustomPlaylist[]
  | ((prev: CustomPlaylist[]) => CustomPlaylist[]);

export interface PlaybackEvidence {
  termId: string;
  episodeId?: string;
  revision: string;
  position?: ListeningPosition;
  durationSec: number | null;
  ranges: PlayedRange[];
  event: 'snapshot' | 'end' | 'skip';
}

export interface LibraryActions {
  recordPlayback: (evidence: PlaybackEvidence) => void;
  saveSession: (patch: SessionPatch) => void;
  recordListeningProgress: (termId: string, pos: ListeningPosition) => void;
  recordNaturalCompletion: (termId: string, coverageRatio: number) => void;
  recordManualSkip: (termId: string) => void;
  toggleStar: (termId: string) => void;
  toggleMastered: (termId: string) => void;
  setCustomPlaylists: (next: CustomPlaylistsUpdater) => void;
  updatePrefs: (patch: Partial<PlaybackPreferences>) => void;
  updateAppearance: (patch: Partial<AppearanceSettings>) => void;
  clearHistory: () => HistoryRecord[];
  resetMastered: () => string[];
  restoreHistory: (snapshot: readonly HistoryRecord[]) => void;
  restoreMastered: (snapshot: readonly string[]) => void;
  exportBackup: () => string;
}

export interface LibraryController extends LibraryActions {
  getState: () => LibraryState;
  subscribe: (listener: () => void) => () => void;
}

export interface UseLibraryResult extends LibraryState, LibraryActions {
  state: LibraryState;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function clampStageIndex(termId: string, stageIndex: number): number {
  const term = termByIdMap.get(termId);
  const maxStage = Math.max(0, (term?.stages.length ?? 1) - 1);
  if (!Number.isFinite(stageIndex) || stageIndex < 0) return 0;
  return Math.min(Math.floor(stageIndex), maxStage);
}

function sanitizeSentenceIndex(sentenceIndex: number): number {
  if (!Number.isFinite(sentenceIndex) || sentenceIndex < 0) return 0;
  return Math.floor(sentenceIndex);
}

function sanitizeTimeSec(timeSec: number | null): number | null {
  if (timeSec === null || !Number.isFinite(timeSec) || timeSec < 0) return null;
  return timeSec;
}

function upsertHistoryRecord(
  history: readonly HistoryRecord[],
  termId: string,
  updater: (existing: HistoryRecord | undefined) => HistoryRecord,
): HistoryRecord[] {
  const existing = history.find((item) => !item.revision && !item.episodeId && item.termId === termId);
  const updated = updater(existing);
  const rest = history.filter((item) => item.revision || item.episodeId || item.termId !== termId);
  return [updated, ...rest].slice(0, MAX_HISTORY_RECORDS);
}

/**
 * Pure, React-agnostic library store controller backed by a StorageAdapter.
 * Powers `useLibrary` and allows direct unit testing without DOM dependencies.
 */
export function createLibraryController(adapter: StorageAdapter): LibraryController {
  let state: LibraryState = loadOrMigrateLibrary(adapter).state;
  const listeners = new Set<() => void>();

  const notify = (): void => {
    for (const listener of listeners) {
      listener();
    }
  };

  const failedWrites = new Set<string>();
  const commit = (next: LibraryState, key: string, payload: unknown): void => {
    const ok = writeAndVerify(adapter, key, JSON.stringify(payload));
    if (ok) failedWrites.delete(key);
    else failedWrites.add(key);
    state = { ...next, storageUnavailable: failedWrites.size > 0 };
    notify();
  };

  const saveSession = (patch: SessionPatch): void => {
    const customPlaylistIds = new Set(state.customPlaylists.map((p) => p.id));
    const merged: SessionSnapshotV3 = sanitizeSessionV3(
      {
        ...state.session,
        ...patch,
        version: 3,
        updatedAt: patch.updatedAt ?? Date.now(),
      },
      customPlaylistIds,
    );
    commit({ ...state, session: merged }, SESSION_V3_KEY, merged);
  };

  const recordPlayback = (evidence: PlaybackEvidence): void => {
    const { termId, episodeId, revision, event, position } = evidence;
    if (!termByIdMap.has(termId)) return;
    const episode = episodeId ? getEpisode(episodeId, revision) : undefined;
    if (episodeId && episode?.termId !== termId) return;

    const key = historyKey(evidence);
    const old = state.history.find(item => historyKey(item) === key);
    const duration = episode?.duration ?? evidence.durationSec;
    const bodyStart = episode ? 0 : AUDIO_STAGE_STARTS[termId]?.[0] ?? 0;
    const bodyDuration = duration === null ? null : duration - bodyStart;
    const ranges = mergePlayedRanges(evidence.ranges.map(([a, b]) => [Math.max(a, bodyStart), b]), duration ?? Infinity);
    if (event === 'snapshot' && !ranges.length && !old) return;
    const playedRanges = mergePlayedRanges([...(old?.playedRanges ?? []), ...ranges]);
    const passRanges = mergePlayedRanges([...(old?.passRanges ?? []), ...ranges]);
    const ended = event === 'end';
    const complete = ended && coverage(passRanges, bodyDuration) >= 0.9;
    const record: HistoryRecord = {
      termId, episodeId, revision, playedRanges, passRanges: ended ? [] : passRanges,
      lastPlayedAt: Date.now(),
      lastStageIndex: ended ? 0 : position?.stageIndex ?? old?.lastStageIndex ?? 0,
      lastSentenceIndex: ended ? 0 : position?.sentenceIndex ?? old?.lastSentenceIndex ?? 0,
      lastTimeSec: ended ? 0 : position?.currentTimeSec ?? old?.lastTimeSec ?? null,
      naturalCompletions: (old?.naturalCompletions ?? 0) + Number(complete),
      naturalEnds: (old?.naturalEnds ?? 0) + Number(ended),
      manualSkips: (old?.manualSkips ?? 0) + Number(event === 'skip'),
      maxCoverageRatio: Math.max(old?.maxCoverageRatio ?? 0, coverage(playedRanges, bodyDuration)),
    };
    const history = [record, ...state.history.filter(item => historyKey(item) !== key)].slice(0, MAX_HISTORY_RECORDS);
    commit({ ...state, history }, LISTENING_HISTORY_KEY, history);
  };

  const recordListeningProgress = (termId: string, pos: ListeningPosition): void => {
    if (!termByIdMap.has(termId)) return;
    const now = Date.now();
    const nextHistory = upsertHistoryRecord(state.history, termId, (existing) => {
      const nextCoverage =
        typeof pos.coverageRatio === 'number' && Number.isFinite(pos.coverageRatio)
          ? Math.max(existing?.maxCoverageRatio ?? 0, clamp01(pos.coverageRatio))
          : (existing?.maxCoverageRatio ?? 0);

      return {
        termId,
        lastPlayedAt: now,
        lastStageIndex: clampStageIndex(termId, pos.stageIndex),
        lastSentenceIndex: sanitizeSentenceIndex(pos.sentenceIndex),
        lastTimeSec: sanitizeTimeSec(pos.currentTimeSec),
        naturalCompletions: existing?.naturalCompletions ?? 0,
        manualSkips: existing?.manualSkips ?? 0,
        maxCoverageRatio: nextCoverage,
      };
    });
    commit({ ...state, history: nextHistory }, LISTENING_HISTORY_KEY, nextHistory);
  };

  const recordNaturalCompletion = (termId: string, coverageRatio: number): void => {
    if (!termByIdMap.has(termId)) return;
    const now = Date.now();
    const ratio = clamp01(coverageRatio);
    const hasRealCoverage = ratio >= MIN_NATURAL_COMPLETION_COVERAGE;

    // Section 3.3 #4: NEVER automatically mark mastered on completion!
    const nextHistory = upsertHistoryRecord(state.history, termId, (existing) => ({
      termId,
      lastPlayedAt: now,
      lastStageIndex: existing?.lastStageIndex ?? 0,
      lastSentenceIndex: existing?.lastSentenceIndex ?? 0,
      lastTimeSec: existing?.lastTimeSec ?? null,
      naturalCompletions: (existing?.naturalCompletions ?? 0) + (hasRealCoverage ? 1 : 0),
      manualSkips: existing?.manualSkips ?? 0,
      maxCoverageRatio: Math.max(existing?.maxCoverageRatio ?? 0, ratio),
    }));
    commit({ ...state, history: nextHistory }, LISTENING_HISTORY_KEY, nextHistory);
  };

  const recordManualSkip = (termId: string): void => {
    if (!termByIdMap.has(termId)) return;
    const now = Date.now();
    const nextHistory = upsertHistoryRecord(state.history, termId, (existing) => ({
      termId,
      lastPlayedAt: now,
      lastStageIndex: existing?.lastStageIndex ?? 0,
      lastSentenceIndex: existing?.lastSentenceIndex ?? 0,
      lastTimeSec: existing?.lastTimeSec ?? null,
      naturalCompletions: existing?.naturalCompletions ?? 0,
      manualSkips: (existing?.manualSkips ?? 0) + 1,
      maxCoverageRatio: existing?.maxCoverageRatio ?? 0,
    }));
    commit({ ...state, history: nextHistory }, LISTENING_HISTORY_KEY, nextHistory);
  };

  const toggleStar = (termId: string): void => {
    if (!termByIdMap.has(termId)) return;
    const exists = state.starredIds.includes(termId);
    const nextStarred = exists
      ? state.starredIds.filter((id) => id !== termId)
      : [...state.starredIds, termId];
    commit({ ...state, starredIds: nextStarred }, STARS_V3_KEY, nextStarred);
  };

  const toggleMastered = (termId: string): void => {
    if (!termByIdMap.has(termId)) return;
    const exists = state.masteredIds.includes(termId);
    const nextMastered = exists
      ? state.masteredIds.filter((id) => id !== termId)
      : [...state.masteredIds, termId];
    commit({ ...state, masteredIds: nextMastered }, MASTERED_V3_KEY, nextMastered);
  };

  const setCustomPlaylists = (next: CustomPlaylistsUpdater): void => {
    const resolved = typeof next === 'function' ? next(state.customPlaylists) : next;
    const sanitized = parseCustomPlaylists(resolved);
    commit({ ...state, customPlaylists: sanitized }, PLAYLISTS_V3_KEY, sanitized);
  };

  const updatePrefs = (patch: Partial<PlaybackPreferences>): void => {
    const nextPrefs = sanitizePlaybackPreferences({ ...state.prefs, ...patch });
    commit({ ...state, prefs: nextPrefs }, PREFS_V3_KEY, nextPrefs);
  };

  const updateAppearance = (patch: Partial<AppearanceSettings>): void => {
    const nextAppearance = sanitizeAppearance({ ...state.appearance, ...patch });
    commit({ ...state, appearance: nextAppearance }, APPEARANCE_KEY, nextAppearance);
  };

  // === Separate Destructive Actions with Undo Snapshots (Section 3.2) ===

  const clearHistory = (): HistoryRecord[] => {
    const snapshot = state.history.map((item) => ({ ...item }));
    commit({ ...state, history: [] }, LISTENING_HISTORY_KEY, []);
    return snapshot;
  };

  const resetMastered = (): string[] => {
    const snapshot = [...state.masteredIds];
    commit({ ...state, masteredIds: [] }, MASTERED_V3_KEY, []);
    return snapshot;
  };

  const restoreHistory = (snapshot: readonly HistoryRecord[]): void => {
    const restored = sanitizeHistoryList(snapshot);
    commit({ ...state, history: restored }, LISTENING_HISTORY_KEY, restored);
  };

  const restoreMastered = (snapshot: readonly string[]): void => {
    const restored = sanitizeTermIdListWithInvalid(snapshot).validIds;
    commit({ ...state, masteredIds: restored }, MASTERED_V3_KEY, restored);
  };

  const exportBackup = (): string => exportPersonalBackup(state);

  return {
    getState: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    saveSession,
    recordPlayback,
    recordListeningProgress,
    recordNaturalCompletion,
    recordManualSkip,
    toggleStar,
    toggleMastered,
    setCustomPlaylists,
    updatePrefs,
    updateAppearance,
    clearHistory,
    resetMastered,
    restoreHistory,
    restoreMastered,
    exportBackup,
  };
}

export function useLibrary(adapter?: StorageAdapter): UseLibraryResult {
  const controller = useMemo(
    () => createLibraryController(adapter ?? getDefaultStorageAdapter()),
    [adapter],
  );

  const state = useSyncExternalStore(
    controller.subscribe,
    controller.getState,
    controller.getState,
  );

  return useMemo(
    () => ({
      ...state,
      state,
      saveSession: controller.saveSession,
      recordPlayback: controller.recordPlayback,
      recordListeningProgress: controller.recordListeningProgress,
      recordNaturalCompletion: controller.recordNaturalCompletion,
      recordManualSkip: controller.recordManualSkip,
      toggleStar: controller.toggleStar,
      toggleMastered: controller.toggleMastered,
      setCustomPlaylists: controller.setCustomPlaylists,
      updatePrefs: controller.updatePrefs,
      updateAppearance: controller.updateAppearance,
      clearHistory: controller.clearHistory,
      resetMastered: controller.resetMastered,
      restoreHistory: controller.restoreHistory,
      restoreMastered: controller.restoreMastered,
      exportBackup: controller.exportBackup,
    }),
    [state, controller],
  );
}
