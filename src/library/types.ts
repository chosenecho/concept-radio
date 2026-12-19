import type { CustomPlaylist } from './playlists';
import type { ThemePreference } from '../app/themes';

export type ColorSchemePreference = 'system' | 'light' | 'dark';

export type NavLayoutMode = 'persistent' | 'compact';

export type PlaybackLoopMode = 'all' | 'focus' | 'single';


export interface AppearanceSettings {
  colorScheme: ColorSchemePreference;
  horizonTheme: ThemePreference;
  navMode: NavLayoutMode;
  keepScreenAwake: boolean;
}

export interface PlaybackPreferences {
  rate: number;
  loopMode: PlaybackLoopMode;
  chimeEnabled: boolean;
  announceTitle: boolean;
  skipMastered: boolean;
}

export interface SessionSnapshotV3 {
  /** Natural end of the approved series, independent of listening coverage. */
  completed?: boolean;
  catalogVersion?: string;
  singleReturnSnapshot?: import('../queue/types').QueueReturnSnapshot | null;
  visitedInPass?: string[];
  version: 3;
  sourceId: string;
  queueTermIds: string[];
  cursorIndex: number;
  currentTermId: string;
  contentVersion: string;
  episodeId?: string;
  cueId?: string;
  cueOffsetSec?: number;
  stageIndex: number;
  sentenceIndex: number;
  currentTimeSec: number | null;
  upNextIds: string[];
  updatedAt: number;
}

export interface ListeningPosition {
  stageIndex: number;
  sentenceIndex: number;
  currentTimeSec: number | null;
  coverageRatio?: number;
}

export type PlayedRange = [number, number];

export interface HistoryRecord {
  /** Absent on legacy sentence-based history. */
  revision?: string;
  episodeId?: string;
  playedRanges?: PlayedRange[];
  passRanges?: PlayedRange[];
  naturalEnds?: number;
  termId: string;
  lastPlayedAt: number;
  lastStageIndex: number;
  lastSentenceIndex: number;
  lastTimeSec: number | null;
  /** Incremented only on natural playback completion with verified coverage. */
  naturalCompletions: number;
  manualSkips: number;
  /** Maximum verified listening coverage ratio in [0, 1]. */
  maxCoverageRatio: number;
}

export interface MigrationMeta {
  version: 3;
  migratedAt: number;
  fromLegacy: boolean;
  invalidLegacyIds: string[];
}

export interface LibraryState {
  session: SessionSnapshotV3;
  /** Ordered most-recent-first, deduplicated by concept, episode and recording revision. */
  history: HistoryRecord[];
  starredIds: string[];
  masteredIds: string[];
  customPlaylists: CustomPlaylist[];
  prefs: PlaybackPreferences;
  appearance: AppearanceSettings;
  migrationMeta: MigrationMeta;
  storageUnavailable: boolean;
}

export interface PersonalBackupPayload {
  app: 'concept-radio';
  schemaVersion: 3;
  exportedAt: string;
  session: SessionSnapshotV3;
  starredIds: string[];
  masteredIds: string[];
  customPlaylists: CustomPlaylist[];
  history: HistoryRecord[];
  prefs: PlaybackPreferences;
  appearance: AppearanceSettings;
}
