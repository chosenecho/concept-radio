import type { TermEntry } from '../types';

export type PlaybackStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'interrupted'
  | 'ended'
  | 'error';

export type AudioEngineKind = 'mp3' | 'speech' | 'text-only';

export type AudioAvailability = 'recorded' | 'speech-only' | 'text-only';

export type LoopMode = 'all' | 'focus' | 'single';

export type SleepTimerChoice = 'end' | 15 | 30 | 60 | null;
export type SleepTimer = { mode: 'end' } |
  { mode: 'minutes'; minutes: 15 | 30 | 60; deadline: number };

export type PlaybackErrorKind =
  | 'no-audio'
  | 'speech-unavailable'
  | 'network'
  | 'autoplay-blocked'
  | 'unknown';

export interface PlaybackError {
  kind: PlaybackErrorKind;
  message: string;
  recoverable: boolean;
}

export interface PlaybackPosition {
  stageIndex: number;
  sentenceIndex: number;
  globalSentenceIndex: number;
  totalSentences: number;
  currentTimeSec: number;
  durationSec: number | null;
  hasExactTiming: boolean;
}

export interface NaturalEndPayload {
  sleepTimerStopped?: boolean;
  termId: string;
  coverageRatio: number;
  coveredSentences: number[];
  totalSentences: number;
}

export interface PlaybackState {
  /** The embedded Android host can silence background audio without pausing the media clock. */
  foregroundPlayback?: 'required' | 'paused';
  /** Visible only after asking this page to preload a whole group. */
  groupAudio?: 'fetching' | 'ready' | 'separate';
  sleepTimer: SleepTimer | null;
  sleepStop: 'end' | 'minutes' | null;
  status: PlaybackStatus;
  isPlaying: boolean;
  engine: AudioEngineKind;
  availability: AudioAvailability;
  position: PlaybackPosition;
  sentenceLoop: boolean;
  error: PlaybackError | null;
  resumeAfterLabAvailable: boolean;
  pausedByLabPosition: PlaybackPosition | null;
}

export interface InitialPlaybackPosition {
  stageIndex?: number;
  sentenceIndex?: number;
  currentTimeSec?: number;
}

export interface SeekSentenceOptions {
  autoPlay?: boolean;
}

export interface UsePlaybackSessionOptions {
  term: TermEntry | null;
  sessionKey?: string | number;
  autoPlayOnChange?: boolean;
  allowChapters?: boolean;
  chapterOrder?: readonly string[];
  onPlayedInterval?: (key: string, revision: string, startSec: number, endSec: number) => void;
  nextTerm?: TermEntry | null;
  disciplineName: string;
  albumName?: string;
  rate: number;
  loopMode: LoopMode;
  chimeEnabled: boolean;
  announceTitle: boolean;
  keepScreenAwake?: boolean;
  initialPosition?: InitialPlaybackPosition | null;
  onNaturalEnd: (payload: NaturalEndPayload) => void;
  onContinueAfterSleep?: () => void;
  onSingleLoopEnd?: (termId: string, restartPosition: PlaybackPosition) => void;
  onSkipNext: () => void;
  onSkipPrev: (alreadyEnded?: boolean) => void;
  onPositionSnapshot?: (termId: string, pos: PlaybackPosition) => void;
}

export interface PlaybackSessionActions {
  setSleepTimer: (choice: SleepTimerChoice) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seekToTime: (sec: number) => void;
  seekToSentence: (stageIdx: number, sentIdx: number, opts?: SeekSentenceOptions) => void;
  replayPreviousSentence: () => void;
  pauseForLab: () => void;
  exitLab: () => void;
  retry: () => void;
  clearError: () => void;
  toggleSentenceLoop: () => void;
  skipNext: () => void;
  skipPrev: () => void;
}

export type UsePlaybackSessionReturn = PlaybackState & PlaybackSessionActions;
