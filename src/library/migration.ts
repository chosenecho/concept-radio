import { catalogVersion, getEpisode } from '../episodes';
import { historyKey, mergePlayedRanges } from './coverage';
import type { QueueReturnSnapshot, QueueSourceId } from '../queue/types';
import { LISTENING_SERIES } from '../queue/editorial';
import { firstAppendedStep, matchesGroupEnd } from '../queue/completion';
import {
  allTerms,
  DISCIPLINE_CATEGORIES,
  disciplineByIdMap,
  getTermsByDiscipline,
  termByIdMap,
} from '../data';
import {
  parseCustomPlaylists,
  resolveCustomPlaylistTerms,
  type CustomPlaylist,
} from './playlists';
import { parseThemePreference } from '../app/themes';
import type { DisciplineId } from '../types';
import {
  APPEARANCE_KEY,
  HISTORY_KEY,
  LISTENING_HISTORY_KEY,
  LEGACY_KEYS,
  MASTERED_V3_KEY,
  MIGRATION_V3_KEY,
  PLAYLISTS_V3_KEY,
  PREFS_V3_KEY,
  safeReadItem,
  SESSION_V3_KEY,
  STARS_V3_KEY,
  writeAndVerify,
  type StorageAdapter,
} from './storage';
import type {
  AppearanceSettings,
  ColorSchemePreference,
  HistoryRecord,
  LibraryState,
  MigrationMeta,
  NavLayoutMode,
  PersonalBackupPayload,
  PlaybackLoopMode,
  PlaybackPreferences,
  SessionSnapshotV3,
} from './types';

export const DEFAULT_NEW_USER_SOURCE_ID = !LISTENING_SERIES.steps.length && allTerms.length
  ? 'disc:' + allTerms[0].discipline : 'series:' + LISTENING_SERIES.id;
export const DEFAULT_NEW_USER_TERM_ID = LISTENING_SERIES.steps[0]?.termId ?? allTerms[0]?.id ?? '';
export const DEFAULT_CONTENT_VERSION = 'v1';
const STARTER_SERIES_TERM_IDS = LISTENING_SERIES.steps.map(step => step.episodeId ?? step.termId);

const VALID_CATEGORIES = new Set<string>(DISCIPLINE_CATEGORIES);
const VALID_COLOR_SCHEMES = new Set<ColorSchemePreference>(['system', 'light', 'dark']);
const VALID_NAV_MODES = new Set<NavLayoutMode>(['persistent', 'compact']);
const VALID_LOOP_MODES = new Set<PlaybackLoopMode>(['all', 'focus', 'single']);
export const VALID_PLAYBACK_RATES = new Set<number>([0.75, 0.8, 1, 1.2, 1.25, 1.5, 1.75, 2]);

export const MAX_HISTORY_RECORDS = 500;

export const DEFAULT_APPEARANCE: Readonly<AppearanceSettings> = {
  colorScheme: 'system',
  horizonTheme: 'auto',
  navMode: 'persistent',
  keepScreenAwake: false,
};

export const DEFAULT_PLAYBACK_PREFERENCES: Readonly<PlaybackPreferences> = {
  rate: 1,
  loopMode: 'all',
  chimeEnabled: false,
  announceTitle: false,
  skipMastered: true,
};

function safeParseUnknown(raw: unknown): { ok: boolean; value: unknown } {
  if (typeof raw === 'string') {
    try {
      return { ok: true, value: JSON.parse(raw) as unknown };
    } catch {
      return { ok: false, value: undefined };
    }
  }
  return { ok: true, value: raw };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function toNonNegativeInt(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const floored = Math.floor(value);
  return floored >= 0 ? floored : fallback;
}

function toNonNegativeNumber(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return fallback;
  return value;
}

function clamp01(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function parseLegacyBool(raw: string | null, fallback: boolean): boolean {
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  return fallback;
}

export function isValidSourceIdV3(
  id: unknown,
  customPlaylistIds?: ReadonlySet<string>,
): id is string {
  if (typeof id !== 'string' || id.length === 0) return false;
  if (id === 'preset:l1-core' || id === 'preset:random' || id === 'preset:stars') return true;
  if (id.startsWith('series:') && id.length > 'series:'.length) return true;
  if (id.startsWith('cat:')) return VALID_CATEGORIES.has(id.slice(4));
  if (id.startsWith('disc:')) return disciplineByIdMap.has(id.slice(5) as DisciplineId);
  if (id.startsWith('custom:') && customPlaylistIds) {
    return customPlaylistIds.has(id.slice(7));
  }
  return false;
}

export function sanitizeTermIdListWithInvalid(raw: unknown): {
  validIds: string[];
  invalidIds: string[];
} {
  const parsed = safeParseUnknown(raw);
  if (!parsed.ok || !Array.isArray(parsed.value)) {
    return { validIds: [], invalidIds: [] };
  }
  const seenValid = new Set<string>();
  const seenInvalid = new Set<string>();
  const validIds: string[] = [];
  const invalidIds: string[] = [];

  for (const item of parsed.value) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    if (termByIdMap.has(trimmed)) {
      if (!seenValid.has(trimmed)) {
        seenValid.add(trimmed);
        validIds.push(trimmed);
      }
    } else if (!seenInvalid.has(trimmed)) {
      seenInvalid.add(trimmed);
      invalidIds.push(trimmed);
    }
  }
  return { validIds, invalidIds };
}

function getStarterQueueIds(): string[] {
  const valid = STARTER_SERIES_TERM_IDS.filter(isQueueKey);
  if (valid.length > 0) return valid;
  return allTerms.length ? getTermsByDiscipline(allTerms[0].discipline).map(t => t.id) : [];
}

export function createDefaultSession(now = Date.now()): SessionSnapshotV3 {
  const starterQueue = getStarterQueueIds();
  const cursorIndex = starterQueue.length ? 0 : -1;
  const first = starterQueue.length ? getEpisode(starterQueue[0]) : undefined;
  return {
    version: 3,
    sourceId: DEFAULT_NEW_USER_SOURCE_ID,
    queueTermIds: starterQueue,
    cursorIndex,
    currentTermId: DEFAULT_NEW_USER_TERM_ID,
    catalogVersion,
    contentVersion: first?.revision ?? DEFAULT_CONTENT_VERSION,
    episodeId: first?.episodeId,
    stageIndex: 0,
    sentenceIndex: 0,
    currentTimeSec: null,
    upNextIds: [],
    updatedAt: now,
  };
}

function resolveInitialQueueForSource(
  sourceId: string,
  customPlaylists: readonly CustomPlaylist[],
  starredIds: readonly string[],
): string[] {
  if (sourceId === DEFAULT_NEW_USER_SOURCE_ID) {
    return getStarterQueueIds();
  }
  if (sourceId.startsWith('disc:')) {
    const discId = sourceId.slice(5) as DisciplineId;
    return getTermsByDiscipline(discId).map((t) => t.id);
  }
  if (sourceId.startsWith('cat:')) {
    const cat = sourceId.slice(4);
    return allTerms
      .filter((t) => disciplineByIdMap.get(t.discipline)?.category === cat)
      .map((t) => t.id);
  }
  if (sourceId === 'preset:l1-core') {
    return allTerms.filter((t) => t.level === 1).map((t) => t.id);
  }
  if (sourceId === 'preset:stars') {
    return [...starredIds];
  }
  if (sourceId === 'preset:random') {
    return allTerms.map((t) => t.id);
  }
  if (sourceId.startsWith('custom:')) {
    const plId = sourceId.slice(7);
    const playlist = customPlaylists.find((p) => p.id === plId);
    if (playlist) {
      return resolveCustomPlaylistTerms(playlist).map((t) => t.id);
    }
  }
  return [];
}

/**
 * Pure sanitizer for HistoryRecord lists.
 * - Accepts JSON string or unknown value; never throws.
 * - Filters out unknown termIds, deduplicates by concept, episode and revision.
 * - Orders most-recent-first (`lastPlayedAt` descending).
 */
export function sanitizeHistoryList(raw: unknown): HistoryRecord[] {
  const parsed = safeParseUnknown(raw);
  if (!parsed.ok || !Array.isArray(parsed.value)) return [];

  const byRecording = new Map<string, HistoryRecord>();

  for (const item of parsed.value) {
    if (!isPlainRecord(item)) continue;
    const termId = typeof item.termId === 'string' ? item.termId.trim() : '';
    if (!termId || !termByIdMap.has(termId)) continue;

    const term = termByIdMap.get(termId);
    const episodeId = typeof item.episodeId === 'string' && item.episodeId ? item.episodeId : undefined;
    const revision = typeof item.revision === 'string' && item.revision ? item.revision : undefined;
    const episode = episodeId ? getEpisode(episodeId, revision) : undefined;
    // Removed cuts may remain in history. Never let an episode reference
    // impersonate a concept or restore another concept's position.
    const owner = episode?.termId ?? (episodeId ? getEpisode(episodeId)?.termId : undefined);
    if (episodeId && (termByIdMap.has(episodeId) || (owner && owner !== termId))) continue;
    const maxStage = (episode?.stageStarts.length ?? term?.stages.length ?? 1) - 1;
    const lastPlayedAt = toNonNegativeNumber(item.lastPlayedAt, 0);
    const lastStageIndex = Math.min(toNonNegativeInt(item.lastStageIndex, 0), maxStage);
    const lastSentenceIndex = toNonNegativeInt(item.lastSentenceIndex, 0);
    const lastTimeSec =
      typeof item.lastTimeSec === 'number' &&
      Number.isFinite(item.lastTimeSec) &&
      item.lastTimeSec >= 0
        ? item.lastTimeSec
        : null;
    const naturalCompletions = toNonNegativeInt(item.naturalCompletions, 0);
    const manualSkips = toNonNegativeInt(item.manualSkips, 0);
    const maxCoverageRatio = clamp01(item.maxCoverageRatio, 0);

    const candidate: HistoryRecord = {
      termId,
      ...(episodeId ? { episodeId } : {}),
      ...(revision ? {
        revision, playedRanges: mergePlayedRanges(item.playedRanges, episode?.duration),
        passRanges: mergePlayedRanges(item.passRanges, episode?.duration),
        naturalEnds: toNonNegativeInt(item.naturalEnds),
      } : {}),
      lastPlayedAt,
      lastStageIndex,
      lastSentenceIndex,
      lastTimeSec,
      naturalCompletions,
      manualSkips,
      maxCoverageRatio,
    };

    const key = historyKey(candidate);
    const existing = byRecording.get(key);
    if (!existing) {
      byRecording.set(key, candidate);
    } else {
      const newer = candidate.lastPlayedAt >= existing.lastPlayedAt ? candidate : existing;
      byRecording.set(key, {
        ...newer,
        lastPlayedAt: Math.max(existing.lastPlayedAt, candidate.lastPlayedAt),
        lastStageIndex: newer.lastStageIndex,
        lastSentenceIndex: newer.lastSentenceIndex,
        lastTimeSec: newer.lastTimeSec,
        naturalCompletions: Math.max(existing.naturalCompletions, candidate.naturalCompletions),
        manualSkips: Math.max(existing.manualSkips, candidate.manualSkips),
        maxCoverageRatio: Math.max(existing.maxCoverageRatio, candidate.maxCoverageRatio),
      });
    }
  }

  return Array.from(byRecording.values())
    .sort((a, b) => b.lastPlayedAt - a.lastPlayedAt)
    .slice(0, MAX_HISTORY_RECORDS);
}

/**
 * Pure sanitizer for AppearanceSettings.
 */
export function sanitizeAppearance(raw: unknown): AppearanceSettings {
  const parsed = safeParseUnknown(raw);
  if (!parsed.ok || !isPlainRecord(parsed.value)) {
    return { ...DEFAULT_APPEARANCE };
  }
  const obj = parsed.value;
  const colorScheme: ColorSchemePreference =
    typeof obj.colorScheme === 'string' &&
    VALID_COLOR_SCHEMES.has(obj.colorScheme as ColorSchemePreference)
      ? (obj.colorScheme as ColorSchemePreference)
      : DEFAULT_APPEARANCE.colorScheme;

  const horizonTheme = parseThemePreference(obj.horizonTheme);

  const navMode: NavLayoutMode =
    typeof obj.navMode === 'string' && VALID_NAV_MODES.has(obj.navMode as NavLayoutMode)
      ? (obj.navMode as NavLayoutMode)
      : DEFAULT_APPEARANCE.navMode;

  const keepScreenAwake =
    typeof obj.keepScreenAwake === 'boolean'
      ? obj.keepScreenAwake
      : DEFAULT_APPEARANCE.keepScreenAwake;

  return {
    colorScheme,
    horizonTheme,
    navMode,
    keepScreenAwake,
  };
}

/**
 * Pure sanitizer for PlaybackPreferences.
 */
export function sanitizePlaybackPreferences(raw: unknown): PlaybackPreferences {
  const parsed = safeParseUnknown(raw);
  if (!parsed.ok || !isPlainRecord(parsed.value)) {
    return { ...DEFAULT_PLAYBACK_PREFERENCES };
  }
  const obj = parsed.value;
  const rateNum = typeof obj.rate === 'number' ? obj.rate : Number(obj.rate);
  const rate = VALID_PLAYBACK_RATES.has(rateNum) ? rateNum : DEFAULT_PLAYBACK_PREFERENCES.rate;

  const loopMode: PlaybackLoopMode =
    typeof obj.loopMode === 'string' && VALID_LOOP_MODES.has(obj.loopMode as PlaybackLoopMode)
      ? (obj.loopMode as PlaybackLoopMode)
      : DEFAULT_PLAYBACK_PREFERENCES.loopMode;

  const chimeEnabled =
    typeof obj.chimeEnabled === 'boolean'
      ? obj.chimeEnabled
      : DEFAULT_PLAYBACK_PREFERENCES.chimeEnabled;

  const announceTitle =
    typeof obj.announceTitle === 'boolean'
      ? obj.announceTitle
      : DEFAULT_PLAYBACK_PREFERENCES.announceTitle;

  const skipMastered =
    typeof obj.skipMastered === 'boolean'
      ? obj.skipMastered
      : DEFAULT_PLAYBACK_PREFERENCES.skipMastered;

  return {
    rate,
    loopMode,
    chimeEnabled,
    announceTitle,
    skipMastered,
  };
}

function isQueueKey(key: unknown): key is string {
  return typeof key === 'string' && (termByIdMap.has(key) || Boolean(getEpisode(key)));
}

function queueKeys(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter(isQueueKey))] : [];
}

function sanitizeReturn(raw: unknown, customIds?: ReadonlySet<string>): QueueReturnSnapshot | null {
  if (!isPlainRecord(raw) || !isValidSourceIdV3(raw.sourceId, customIds)) return null;
  const queueTermIds = queueKeys(raw.queueTermIds);
  if (!queueTermIds.length) return null;
  const snapshot: QueueReturnSnapshot = {
    sourceId: raw.sourceId as QueueSourceId,
    queueTermIds,
    cursorIndex: Math.min(toNonNegativeInt(raw.cursorIndex), queueTermIds.length - 1),
    sourceLabel: typeof raw.sourceLabel === 'string' ? raw.sourceLabel : '',
  };
  const point = raw.resumePoint;
  if (isPlainRecord(point) && isQueueKey(point.key) && typeof point.revision === 'string') {
    snapshot.resumePoint = {
      key: point.key, revision: point.revision,
      stageIndex: toNonNegativeInt(point.stageIndex),
      sentenceIndex: toNonNegativeInt(point.sentenceIndex),
      currentTimeSec: toNonNegativeNumber(point.currentTimeSec),
    };
  }
  return snapshot;
}

/**
 * Pure sanitizer for SessionSnapshotV3.
 * Always returns a valid v3 session snapshot, falling back to the brand-new user starter session.
 */
export function sanitizeSessionV3(
  raw: unknown,
  customPlaylistIds?: ReadonlySet<string>,
  now = Date.now(),
): SessionSnapshotV3 {
  const parsed = safeParseUnknown(raw);
  if (!parsed.ok || !isPlainRecord(parsed.value)) {
    return createDefaultSession(now);
  }
  const obj = parsed.value;
  const fallback = createDefaultSession(now);
  if (!fallback.currentTermId) return fallback;
  const appended = firstAppendedStep(obj);
  if (appended) {
    const { index, next } = appended;
    return {
      ...fallback, cursorIndex: index, currentTermId: next.termId,
      episodeId: next.episodeId, contentVersion: next.revision,
      cueId: getEpisode(next.episodeId)!.cues[0].id, cueOffsetSec: 0, currentTimeSec: 0,
      updatedAt: toNonNegativeNumber(obj.updatedAt, now),
    };
  }

  const sourceId = isValidSourceIdV3(obj.sourceId, customPlaylistIds)
    ? obj.sourceId
    : fallback.sourceId;

  let queueTermIds = queueKeys(obj.queueTermIds);
  const upNextIds = queueKeys(obj.upNextIds);

  const rawTermId = typeof obj.currentTermId === 'string' ? obj.currentTermId.trim() : '';
  const savedEpisode = typeof obj.episodeId === 'string'
    ? getEpisode(obj.episodeId, typeof obj.contentVersion === 'string' ? obj.contentVersion : undefined)
      ?? getEpisode(obj.episodeId)
    : undefined;
  // Upgrade the single-item M1a list. Old library sessions keep their original recordings.
  const upgradeSingle = sourceId === DEFAULT_NEW_USER_SOURCE_ID && !obj.catalogVersion && savedEpisode &&
    queueTermIds.length === 1 && queueTermIds[0] === savedEpisode.termId;
  if (upgradeSingle) {
    queueTermIds = getStarterQueueIds();
  }
  const rawCursor = toNonNegativeInt(obj.cursorIndex, 0);

  let currentTermId: string;
  if (rawTermId && termByIdMap.has(rawTermId)) {
    currentTermId = rawTermId;
  } else if (queueTermIds[rawCursor]) {
    currentTermId = getEpisode(queueTermIds[rawCursor])?.termId ?? queueTermIds[rawCursor];
  } else if (queueTermIds.length > 0) {
    currentTermId = getEpisode(queueTermIds[0])?.termId ?? queueTermIds[0];
  } else {
    currentTermId = fallback.currentTermId;
  }

  const finalQueue = queueTermIds.length > 0 ? queueTermIds : [currentTermId];
  let cursorIndex: number;
  // A removed item before the cursor changes its numeric offset. Preserve the
  // original queue anchor even when the current recording is a detour.
  const anchor = !upgradeSingle && Array.isArray(obj.queueTermIds) &&
    Number.isInteger(obj.cursorIndex) && obj.cursorIndex === rawCursor
    ? obj.queueTermIds[rawCursor] : undefined;
  if (isQueueKey(anchor) && finalQueue.includes(anchor)) {
    cursorIndex = finalQueue.indexOf(anchor);
  } else {
    const idx = finalQueue.indexOf(savedEpisode?.episodeId ?? currentTermId);
    cursorIndex = idx >= 0 ? idx : 0;
  }

  const term = termByIdMap.get(currentTermId);
  const maxStage = (savedEpisode?.stageStarts.length ?? term?.stages.length ?? 1) - 1;
  const stageIndex = Math.min(toNonNegativeInt(obj.stageIndex, 0), maxStage);
  const sentenceIndex = toNonNegativeInt(obj.sentenceIndex, 0);
  const currentTimeSec =
    typeof obj.currentTimeSec === 'number' &&
    Number.isFinite(obj.currentTimeSec) &&
    obj.currentTimeSec >= 0
      ? obj.currentTimeSec
      : null;

  const contentVersion =
    typeof obj.contentVersion === 'string' && obj.contentVersion.trim().length > 0
      ? obj.contentVersion.trim()
      : DEFAULT_CONTENT_VERSION;

  const updatedAt = toNonNegativeNumber(obj.updatedAt, now);

  return {
    version: 3,
    sourceId,
    ...(obj.version === 3 && obj.completed === true && matchesGroupEnd(obj) ? { completed: true } : {}),
    catalogVersion: typeof obj.catalogVersion === 'string' ? obj.catalogVersion : undefined,
    visitedInPass: Array.isArray(obj.visitedInPass) ? queueKeys(obj.visitedInPass) : undefined,
    ...(obj.singleReturnSnapshot ? { singleReturnSnapshot: sanitizeReturn(obj.singleReturnSnapshot, customPlaylistIds) } : {}),
    queueTermIds: finalQueue,
    cursorIndex,
    currentTermId,
    contentVersion,
    ...(typeof obj.episodeId === 'string' && obj.episodeId ? { episodeId: obj.episodeId } : {}),
    ...(typeof obj.cueId === 'string' && obj.cueId ? { cueId: obj.cueId } : {}),
    ...(typeof obj.cueOffsetSec === 'number' && Number.isFinite(obj.cueOffsetSec) && obj.cueOffsetSec >= 0
      ? { cueOffsetSec: obj.cueOffsetSec } : {}),
    stageIndex,
    sentenceIndex,
    currentTimeSec,
    upNextIds,
    updatedAt,
  };
}

function parseMigrationMeta(raw: string | null): MigrationMeta | null {
  if (raw === null) return null;
  const parsed = safeParseUnknown(raw);
  if (!parsed.ok || !isPlainRecord(parsed.value)) return null;
  const obj = parsed.value;
  if (obj.version !== 3) return null;

  const invalidSet = new Set<string>();
  if (Array.isArray(obj.invalidLegacyIds)) {
    for (const item of obj.invalidLegacyIds) {
      if (typeof item === 'string' && item.trim().length > 0) {
        invalidSet.add(item.trim());
      }
    }
  }

  return {
    version: 3,
    migratedAt: toNonNegativeNumber(obj.migratedAt, 0),
    fromLegacy: typeof obj.fromLegacy === 'boolean' ? obj.fromLegacy : false,
    invalidLegacyIds: Array.from(invalidSet),
  };
}

function isPersistedSessionV3Valid(raw: string | null): boolean {
  if (raw === null) return false;
  const parsed = safeParseUnknown(raw);
  if (!parsed.ok || !isPlainRecord(parsed.value)) return false;
  const obj = parsed.value;
  return (
    obj.version === 3 &&
    typeof obj.sourceId === 'string' &&
    typeof obj.currentTermId === 'string'
  );
}

function readLegacyPrefs(
  adapter: StorageAdapter,
): { prefs: PlaybackPreferences; hadAny: boolean; readFailed: boolean } {
  const rRate = safeReadItem(adapter, LEGACY_KEYS.RATE);
  const rLoop = safeReadItem(adapter, LEGACY_KEYS.LOOP_MODE);
  const rChime = safeReadItem(adapter, LEGACY_KEYS.CHIME);
  const rAnnounce = safeReadItem(adapter, LEGACY_KEYS.ANNOUNCE_TITLE);
  const rSkip = safeReadItem(adapter, LEGACY_KEYS.SKIP_MASTERED);

  const readFailed = !rRate.ok || !rLoop.ok || !rChime.ok || !rAnnounce.ok || !rSkip.ok;
  const hadAny =
    rRate.value !== null ||
    rLoop.value !== null ||
    rChime.value !== null ||
    rAnnounce.value !== null ||
    rSkip.value !== null;

  const parsedRate = rRate.value !== null ? Number(rRate.value) : NaN;
  const rate = VALID_PLAYBACK_RATES.has(parsedRate)
    ? parsedRate
    : DEFAULT_PLAYBACK_PREFERENCES.rate;

  const loopMode: PlaybackLoopMode =
    rLoop.value !== null && VALID_LOOP_MODES.has(rLoop.value as PlaybackLoopMode)
      ? (rLoop.value as PlaybackLoopMode)
      : DEFAULT_PLAYBACK_PREFERENCES.loopMode;

  return {
    prefs: {
      rate,
      loopMode,
      chimeEnabled: parseLegacyBool(rChime.value, DEFAULT_PLAYBACK_PREFERENCES.chimeEnabled),
      announceTitle: parseLegacyBool(rAnnounce.value, DEFAULT_PLAYBACK_PREFERENCES.announceTitle),
      skipMastered: parseLegacyBool(rSkip.value, DEFAULT_PLAYBACK_PREFERENCES.skipMastered),
    },
    hadAny,
    readFailed,
  };
}

/**
 * Loads v3 library state if already migrated, or safely migrates from legacy v2 keys.
 * - Never deletes or overwrites any legacy storage key (safe rollback).
 * - Deduplicates IDs and records invalid/stale legacy IDs in `migrationMeta.invalidLegacyIds`.
 * - Verifies v3 writes via read-back before writing `MIGRATION_V3_KEY`.
 * - Never throws on corrupted JSON or storage quota/security errors.
 */
export function loadOrMigrateLibrary(
  adapter: StorageAdapter,
): { state: LibraryState; storageUnavailable: boolean } {
  const now = Date.now();
  let readFailed = false;

  const read = (key: string): string | null => {
    const res = safeReadItem(adapter, key);
    if (!res.ok) readFailed = true;
    return res.value;
  };

  const rawMigrationMeta = read(MIGRATION_V3_KEY);
  const rawSessionV3 = read(SESSION_V3_KEY);
  const existingMigrationMeta = parseMigrationMeta(rawMigrationMeta);
  const hasValidSessionV3 = isPersistedSessionV3Valid(rawSessionV3);

  // === Fast Path: Already migrated to v3 ===
  if (existingMigrationMeta && hasValidSessionV3) {
    const rawPlaylistsV3 = read(PLAYLISTS_V3_KEY);
    const customPlaylists = parseCustomPlaylists(
      rawPlaylistsV3 !== null ? rawPlaylistsV3 : read(LEGACY_KEYS.CUSTOM_PLAYLISTS),
    );
    const customPlaylistIds = new Set(customPlaylists.map((p) => p.id));

    const session = sanitizeSessionV3(rawSessionV3, customPlaylistIds, now);
    const history = sanitizeHistoryList(read(LISTENING_HISTORY_KEY) ?? read(HISTORY_KEY));

    const rawStarsV3 = read(STARS_V3_KEY);
    const starredIds = sanitizeTermIdListWithInvalid(
      rawStarsV3 !== null ? rawStarsV3 : read(LEGACY_KEYS.STARS),
    ).validIds;

    const rawMasteredV3 = read(MASTERED_V3_KEY);
    const masteredIds = sanitizeTermIdListWithInvalid(
      rawMasteredV3 !== null ? rawMasteredV3 : read(LEGACY_KEYS.MASTERED),
    ).validIds;

    const rawPrefsV3 = read(PREFS_V3_KEY);
    let prefs: PlaybackPreferences;
    if (rawPrefsV3 !== null) {
      prefs = sanitizePlaybackPreferences(rawPrefsV3);
    } else {
      const legacyPrefs = readLegacyPrefs(adapter);
      if (legacyPrefs.readFailed) readFailed = true;
      prefs = legacyPrefs.prefs;
    }

    const rawAppearance = read(APPEARANCE_KEY);
    const appearance =
      rawAppearance !== null
        ? sanitizeAppearance(rawAppearance)
        : {
            ...DEFAULT_APPEARANCE,
            horizonTheme: parseThemePreference(read(LEGACY_KEYS.HORIZON_THEME)),
          };

    const storageUnavailable = readFailed;
    const state: LibraryState = {
      session,
      history,
      starredIds,
      masteredIds,
      customPlaylists,
      prefs,
      appearance,
      migrationMeta: existingMigrationMeta,
      storageUnavailable,
    };
    return { state, storageUnavailable };
  }

  // === Migration / Brand-New Initialization Path ===
  const rawLegacySession = read(LEGACY_KEYS.SESSION_V2);
  const rawLegacyStars = read(LEGACY_KEYS.STARS);
  const rawLegacyMastered = read(LEGACY_KEYS.MASTERED);
  const rawLegacyPlaylists = read(LEGACY_KEYS.CUSTOM_PLAYLISTS);
  const rawLegacyTheme = read(LEGACY_KEYS.HORIZON_THEME);
  const legacyPrefsResult = readLegacyPrefs(adapter);
  if (legacyPrefsResult.readFailed) readFailed = true;

  // Preserve any surviving v3 auxiliary records if migration marker was missing/corrupted
  const rawHistoryV3 = read(LISTENING_HISTORY_KEY) ?? read(HISTORY_KEY);
  const rawAppearanceV3 = read(APPEARANCE_KEY);
  const rawPrefsV3 = read(PREFS_V3_KEY);
  const rawStarsV3 = read(STARS_V3_KEY);
  const rawMasteredV3 = read(MASTERED_V3_KEY);
  const rawPlaylistsV3 = read(PLAYLISTS_V3_KEY);

  const hasLegacyData =
    rawLegacySession !== null ||
    rawLegacyStars !== null ||
    rawLegacyMastered !== null ||
    rawLegacyPlaylists !== null ||
    rawLegacyTheme !== null ||
    legacyPrefsResult.hadAny;

  const invalidLegacyIdSet = new Set<string>();

  const customPlaylists = parseCustomPlaylists(
    rawPlaylistsV3 !== null ? rawPlaylistsV3 : rawLegacyPlaylists,
  );
  const customPlaylistIds = new Set(customPlaylists.map((p) => p.id));

  const legacyStarsParsed = sanitizeTermIdListWithInvalid(rawLegacyStars);
  for (const id of legacyStarsParsed.invalidIds) invalidLegacyIdSet.add(id);
  const starredIds =
    rawStarsV3 !== null
      ? sanitizeTermIdListWithInvalid(rawStarsV3).validIds
      : legacyStarsParsed.validIds;

  const legacyMasteredParsed = sanitizeTermIdListWithInvalid(rawLegacyMastered);
  for (const id of legacyMasteredParsed.invalidIds) invalidLegacyIdSet.add(id);
  const masteredIds =
    rawMasteredV3 !== null
      ? sanitizeTermIdListWithInvalid(rawMasteredV3).validIds
      : legacyMasteredParsed.validIds;

  const prefs =
    rawPrefsV3 !== null ? sanitizePlaybackPreferences(rawPrefsV3) : legacyPrefsResult.prefs;

  const appearance: AppearanceSettings =
    rawAppearanceV3 !== null
      ? sanitizeAppearance(rawAppearanceV3)
      : {
          ...DEFAULT_APPEARANCE,
          horizonTheme: parseThemePreference(rawLegacyTheme),
        };

  const history = sanitizeHistoryList(rawHistoryV3);

  // Build SessionSnapshotV3
  let session: SessionSnapshotV3;
  if (hasValidSessionV3) {
    session = sanitizeSessionV3(rawSessionV3, customPlaylistIds, now);
  } else {
    session = migrateLegacySessionV2(
      rawLegacySession,
      customPlaylists,
      customPlaylistIds,
      starredIds,
      invalidLegacyIdSet,
      now,
    );
  }

  const migrationMeta: MigrationMeta = {
    version: 3,
    migratedAt: now,
    fromLegacy: hasLegacyData,
    invalidLegacyIds: Array.from(invalidLegacyIdSet),
  };

  // Write v3 keys via writeAndVerify — NEVER touch any legacy key!
  const sessionOk = writeAndVerify(adapter, SESSION_V3_KEY, JSON.stringify(session));
  let allWritesOk = sessionOk;

  if (sessionOk) {
    const auxiliaryWrites: Array<[string, string]> = [
      [LISTENING_HISTORY_KEY, JSON.stringify(history)],
      [APPEARANCE_KEY, JSON.stringify(appearance)],
      [PREFS_V3_KEY, JSON.stringify(prefs)],
      [STARS_V3_KEY, JSON.stringify(starredIds)],
      [MASTERED_V3_KEY, JSON.stringify(masteredIds)],
      [PLAYLISTS_V3_KEY, JSON.stringify(customPlaylists)],
    ];
    for (const [key, serialized] of auxiliaryWrites) {
      if (!writeAndVerify(adapter, key, serialized)) {
        allWritesOk = false;
      }
    }
    // Only record migration complete after session & v3 writes verify cleanly
    if (allWritesOk) {
      const metaOk = writeAndVerify(adapter, MIGRATION_V3_KEY, JSON.stringify(migrationMeta));
      if (!metaOk) allWritesOk = false;
    }
  }

  const storageUnavailable = readFailed || !allWritesOk;
  const state: LibraryState = {
    session,
    history,
    starredIds,
    masteredIds,
    customPlaylists,
    prefs,
    appearance,
    migrationMeta,
    storageUnavailable,
  };

  return { state, storageUnavailable };
}

function migrateLegacySessionV2(
  rawLegacySession: string | null,
  customPlaylists: readonly CustomPlaylist[],
  customPlaylistIds: ReadonlySet<string>,
  starredIds: readonly string[],
  invalidLegacyIdSet: Set<string>,
  now: number,
): SessionSnapshotV3 {
  if (rawLegacySession === null) {
    return createDefaultSession(now);
  }

  const parsed = safeParseUnknown(rawLegacySession);
  if (!parsed.ok || !isPlainRecord(parsed.value)) {
    return createDefaultSession(now);
  }

  const obj = parsed.value;
  const rawSourceId = typeof obj.sourceId === 'string' ? obj.sourceId.trim() : '';
  const rawTermId = typeof obj.termId === 'string' ? obj.termId.trim() : '';

  const hasValidTerm = rawTermId.length > 0 && termByIdMap.has(rawTermId);
  if (rawTermId.length > 0 && !hasValidTerm) {
    invalidLegacyIdSet.add(rawTermId);
  }

  const hasValidSource = isValidSourceIdV3(rawSourceId, customPlaylistIds);

  // If neither sourceId nor termId is valid, treat as unrecoverable legacy session -> starter default
  if (!hasValidSource && !hasValidTerm) {
    return createDefaultSession(now);
  }

  let sourceId: string;
  if (hasValidSource) {
    sourceId = rawSourceId;
  } else {
    const term = termByIdMap.get(rawTermId);
    sourceId = term ? `disc:${term.discipline}` : DEFAULT_NEW_USER_SOURCE_ID;
  }

  const resolvedQueue = resolveInitialQueueForSource(sourceId, customPlaylists, starredIds);
  let currentTermId: string;
  if (hasValidTerm) {
    currentTermId = rawTermId;
  } else if (resolvedQueue.length > 0) {
    currentTermId = resolvedQueue[0];
  } else {
    currentTermId = DEFAULT_NEW_USER_TERM_ID;
  }

  if (!currentTermId) return createDefaultSession(now);
  const queueTermIds = resolvedQueue.length > 0 ? resolvedQueue : [currentTermId];
  const foundIdx = queueTermIds.indexOf(currentTermId);
  const cursorIndex = foundIdx >= 0 ? foundIdx : 0;

  // Legacy v2 has no second-level timestamp -> always start at stage 0, sentence 0, time null
  return {
    version: 3,
    sourceId,
    queueTermIds,
    cursorIndex,
    currentTermId,
    contentVersion: DEFAULT_CONTENT_VERSION,
    stageIndex: 0,
    sentenceIndex: 0,
    currentTimeSec: null,
    upNextIds: [],
    updatedAt: now,
  };
}

/**
 * Exports a human-readable JSON backup of personal records (playlists, stars,
 * mastered, history, session, prefs, appearance) for pre-rollback export.
 */
export function exportPersonalBackup(state: LibraryState): string {
  const payload: PersonalBackupPayload = {
    app: 'concept-radio',
    schemaVersion: 3,
    exportedAt: new Date().toISOString(),
    session: state.session,
    starredIds: [...state.starredIds],
    masteredIds: [...state.masteredIds],
    customPlaylists: state.customPlaylists.map((p) => ({
      ...p,
      disciplines: [...p.disciplines],
      levels: [...p.levels],
    })),
    history: state.history.map((h) => ({ ...h })),
    prefs: { ...state.prefs },
    appearance: { ...state.appearance },
  };
  return JSON.stringify(payload, null, 2);
}
