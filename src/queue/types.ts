import type { CustomPlaylist } from '../library/playlists';
import type { DisciplineId, DisciplineMeta } from '../types';

export type QueueSourceId =
  | `series:${string}`
  | `disc:${DisciplineId}`
  | `cat:${DisciplineMeta['category']}`
  | `custom:${string}`
  | 'preset:l1-core'
  | 'preset:random'
  | 'preset:stars';

export interface EditorialStep {
  episodeId?: string;
  termId: string;
  bridgeReason: string;
  prerequisiteNote?: string;
}

export interface EditorialSeries {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  estimatedMinutes: number;
  audioProfile: 'all-recorded' | 'mixed-or-speech';
  steps: readonly EditorialStep[];
}

export type QueueExhaustedReason =
  | 'completed'
  | 'all-filtered'
  | 'no-playable-audio'
  | 'empty';

export interface ResumePoint {
  key: string;
  revision: string;
  stageIndex: number;
  sentenceIndex: number;
  currentTimeSec: number;
}

export interface QueueReturnSnapshot {
  resumePoint?: ResumePoint;
  sourceId: QueueSourceId;
  queueTermIds: string[];
  cursorIndex: number;
  sourceLabel: string;
}

/** Queue keys are episode IDs for edited audio and concept IDs for legacy items. */
export interface QueueState {
  resumePoint?: ResumePoint;
  sourceId: QueueSourceId;
  queueTermIds: string[];
  cursorIndex: number;
  currentTermId: string;
  upNextIds: string[]; // user-queued "接着听" FIFO
  singleReturnSnapshot: QueueReturnSnapshot | null; // set when user taps "播放这条" without destroying original queue
  selectionReason: string;
  exhaustedReason: QueueExhaustedReason | null;
  exhaustedMessage: string | null;
  visitedInPass: string[]; // prevents spinning > 1 full pass
}

export interface QueueResolveContext {
  customPlaylists: readonly CustomPlaylist[];
  starredIds: readonly string[];
  masteredIds: readonly string[];
  skipMastered: boolean;
  recentPlayedIds: readonly string[];
  recordedTermIds: ReadonlySet<string>;
  preferRecordedInDefault?: boolean;
  canUseSpeech?: boolean;
  randomOrderIds?: readonly string[];
}

export interface SourceDescriptor {
  label: string;
  termIds: string[];
  isEditorial: boolean;
  isUserScoped: boolean;
  bridgeReasons: Map<string, string>;
  exhaustedReason: QueueExhaustedReason | null;
  exhaustedMessage: string | null;
}

export type QueueAdvanceMode = 'natural' | 'manual';

export interface QueueAdvanceResult {
  state: QueueState;
  didAdvance: boolean;
}

export interface QueueSwitchResult {
  nextState: QueueState;
  undoSnapshot: QueueState;
}

export type UpcomingItemSource =
  | 'up-next'
  | 'current-queue'
  | 'return-queue'
  | 'next-series';

export interface UpcomingQueueItem {
  revision?: string;
  termId: string;
  reason: string;
  source: UpcomingItemSource;
}
