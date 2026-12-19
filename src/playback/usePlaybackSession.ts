import { loadChapters, playbackKey, requestedTransport, revisionOf, selectChapter, type Chapter, type ChapterSource } from './chapters';
import { PlayedIntervals } from './playedIntervals';
import { useCallback, useEffect, useState } from 'react';
import {
  AUDIO_SENTENCE_TIMINGS,
  AUDIO_STAGE_STARTS,
  type SentenceSpan,
} from '../data/audioTimings';
import recordingTitles from '../data/recording-titles.json';
import type { DisciplineId, TermEntry } from '../types';
import {
  forgetMissingAudioUrl,
  hydrateAudioManifestOnce,
  isAudioUrlMissing,
  isTermRecorded,
  isWebSpeechAvailable,
  markAudioUrlMissing,
} from './audioAvailability';
import type {
  AudioAvailability,
  AudioEngineKind,
  InitialPlaybackPosition,
  PlaybackPosition,
  PlaybackState,
  SeekSentenceOptions,
  SleepTimerChoice,
  UsePlaybackSessionOptions,
  UsePlaybackSessionReturn,
} from './types';

export type { SentenceSpan };

/** @deprecated Only for consumers of the old hook. Use per-recording metadata. */
export const LEGACY_MERGED_TITLE_DISCIPLINES = new Set<DisciplineId>(['electrical', 'philosophy']);

function hasEmbeddedTitle(term: TermEntry): boolean {
  // A replacement body at another URL must supply its own recording metadata.
  return term.audioUrl === `/audio/${term.discipline}/${term.id}.mp3` &&
    recordingTitles[term.id as keyof typeof recordingTitles] === 'embedded';
}

const DEFAULT_ALBUM_NAME = '概念电台';
const SNAPSHOT_INTERVAL_MS = 2000;
const MIN_SPEECH_ELAPSED_MS = 80;
const PREFERRED_ZH_VOICES = [
  'Yunxi',
  'Xiaoxiao',
  'Natural',
  'Neural',
  'Online',
  'Tingting',
  'Yunjian',
];
const SPEECH_RATE_MULTIPLIER = 1.3;
const SPEECH_RATE_MAX_LOCAL = 2.6;
const SPEECH_RATE_MAX_REMOTE = 2.0;

const thresholdCache = new WeakMap<TermEntry, number[]>();
let sharedAudioCtx: AudioContext | null = null;

type TermWithOptionalTitleAudio = TermEntry & {
  spokenTitle?: string;
  titleAudioUrl?: string;
};

const normalizeRate = (r: number): number => (Number.isFinite(r) && r > 0 ? r : 1);

const scaleSpeechPause = (baseMs: number, rate: number): number =>
  Math.max(0, Math.round(baseMs / normalizeRate(rate)));

const getExactStarts = (term: TermEntry): number[] | undefined => {
  const s = term.episode?.stageStarts ?? term.recording?.stageStarts ?? AUDIO_STAGE_STARTS[term.id];
  return s && s.length === term.stages.length ? s : undefined;
};

const getExactSentenceTimings = (
  term: TermEntry
): readonly (readonly SentenceSpan[])[] | undefined => {
  const s = term.episode?.timings ?? term.recording?.timings ?? AUDIO_SENTENCE_TIMINGS[term.id];
  return s && s.length === term.stages.length ? s : undefined;
};

export function resolveSpokenTitle(term: TermWithOptionalTitleAudio): string {
  if (term.spokenTitle?.trim()) return term.spokenTitle.trim();
  return term.term
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/·/g, '、')
    .replace(/：/g, '，')
    .trim();
}

export function resolveTitleAudioUrl(term: TermWithOptionalTitleAudio): string {
  if (term.titleAudioUrl) return term.titleAudioUrl;
  return term.audioUrl.replace(/\.mp3$/i, '.title.mp3');
}

export function shouldAnnounceSplitTitle(
  term: TermEntry,
  startStage: number,
  skipTitle: boolean,
  announceTitle: boolean
): boolean {
  return (
    announceTitle &&
    startStage === 0 &&
    !skipTitle &&
    !term.episode && !term.recording &&
    !hasEmbeddedTitle(term)
  );
}

/**
 * Browser Web Speech Chinese voices have a noticeably slower baseline (~3.2–3.8 chars/s at 1.0x)
 * than pre-generated MiniMax MP3s (synthesized at 1.15x radio-host cadence).
 * Boost speech utterance rate to match MP3 pacing while clamping remote voices to <= 2.0.
 */
export function computeSpeechRate(
  rate: number,
  voice?: Pick<SpeechSynthesisVoice, 'localService'> | null
): number {
  const safe = normalizeRate(rate);
  const boosted = Math.round(safe * SPEECH_RATE_MULTIPLIER * 100) / 100;
  const maxRate = voice?.localService === true ? SPEECH_RATE_MAX_LOCAL : SPEECH_RATE_MAX_REMOTE;
  return Math.max(0.5, Math.min(maxRate, boosted));
}

export function splitSentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const parts = trimmed.match(/[^。！？；!?;]+[。！？；!?;]*[”’」』）】"']*/g) ?? [trimmed];
  return parts.map((p) => p.trim()).filter(Boolean);
}

function sentencesAt(term: TermEntry, stage: number) {
  return term.episode?.cues.filter(c => c.paragraph === stage).map(c => c.text)
    ?? term.recording?.sentences[stage] ?? splitSentences(term.stages[stage]?.spoken ?? '');
}

export function flattenSentenceCount(term: TermEntry | null | undefined): number {
  if (!term) return 0;
  if (term.episode) return term.episode.cues.length;
  if (term.recording) return term.recording.sentences.flat().length;
  let total = 0;
  for (const stage of term.stages) {
    total += splitSentences(stage.spoken).length;
  }
  return total;
}

export function toGlobalSentenceIndex(
  term: TermEntry | null | undefined,
  stageIndex: number,
  sentenceIndex: number
): number {
  if (!term || !term.stages.length) return 0;
  const clampedStage = Math.max(0, Math.min(stageIndex, term.stages.length - 1));
  let offset = 0;
  for (let i = 0; i < clampedStage; i++) {
    offset += sentencesAt(term, i).length;
  }
  const stageCount = sentencesAt(term, clampedStage).length;
  const clampedSent = Math.max(0, Math.min(sentenceIndex, Math.max(0, stageCount - 1)));
  return offset + clampedSent;
}

export function computePreviousSentenceTarget(
  term: TermEntry,
  stageIndex: number,
  sentenceIndex: number
): { stageIndex: number; sentenceIndex: number } {
  if (!term.stages.length) return { stageIndex: 0, sentenceIndex: 0 };
  const clampedStage = Math.max(0, Math.min(stageIndex, term.stages.length - 1));
  const counts = term.stages.map((_, i) => sentencesAt(term, i).length);
  const clampedSent = Math.max(0, Math.min(sentenceIndex, Math.max(0, counts[clampedStage] - 1)));

  if (clampedSent > 0) {
    return { stageIndex: clampedStage, sentenceIndex: clampedSent - 1 };
  }
  if (clampedStage === 0) {
    return { stageIndex: 0, sentenceIndex: 0 };
  }
  for (let s = clampedStage - 1; s >= 0; s--) {
    if (counts[s] > 0) {
      return { stageIndex: s, sentenceIndex: counts[s] - 1 };
    }
  }
  return { stageIndex: 0, sentenceIndex: 0 };
}

export function computeStageThresholds(term: TermEntry): number[] {
  const cached = thresholdCache.get(term);
  if (cached) return cached;
  const titleWeight = hasEmbeddedTitle(term)
    ? Math.max(4, term.term.replace(/[·\s（）()]/g, '').length) + 3.5
    : 0;
  const stageWeights = term.stages.map((s) => Math.max(8, s.spoken.length) + 4);
  const total = titleWeight + stageWeights.reduce((acc, w) => acc + w, 0);
  const starts: number[] = [];
  let cursor = titleWeight;
  for (let i = 0; i < stageWeights.length; i++) {
    starts.push(i === 0 ? 0 : cursor / total);
    cursor += stageWeights[i];
  }
  thresholdCache.set(term, starts);
  return starts;
}

export function computeJumpTargetSec(
  term: TermEntry,
  stageIdx: number,
  duration: number,
  exactStarts?: readonly number[]
): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  const clamped = Math.max(0, Math.min(stageIdx, Math.max(0, term.stages.length - 1)));
  const exact = exactStarts?.[clamped];
  const raw =
    exact !== undefined && Number.isFinite(exact)
      ? exact
      : duration * (computeStageThresholds(term)[clamped] ?? 0);
  return Math.max(0, Math.min(Math.max(0, duration - 0.15), raw));
}

export function computeSentenceSpan(
  term: TermEntry,
  stageIdx: number,
  sentIdx: number,
  duration: number,
  exactStarts?: readonly number[],
  exactSentenceTimings?: readonly (readonly SentenceSpan[])[]
): SentenceSpan | null {
  const exactStage = exactSentenceTimings?.[stageIdx];
  if (exactStage && exactStage[sentIdx]) {
    return exactStage[sentIdx];
  }
  if (!Number.isFinite(duration) || duration <= 0) return null;
  const stage = term.stages[stageIdx];
  if (!stage) return null;
  const sents = sentencesAt(term, stageIdx);
  if (!sents.length) return null;
  const clampedSent = Math.max(0, Math.min(sentIdx, sents.length - 1));
  const stageStart = computeJumpTargetSec(term, stageIdx, duration, exactStarts);
  const stageEnd =
    stageIdx + 1 < term.stages.length
      ? computeJumpTargetSec(term, stageIdx + 1, duration, exactStarts)
      : duration;
  const spanDur = Math.max(0.2, stageEnd - stageStart);
  const weights = sents.map((s) => Math.max(4, s.length) + 2);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let i = 0; i < clampedSent; i++) acc += weights[i];
  const start = stageStart + (acc / total) * spanDur;
  const end = stageStart + ((acc + weights[clampedSent]) / total) * spanDur;
  return [Math.max(0, start), Math.min(duration, end)];
}

export function classifySentence(
  currentTime: number,
  term: TermEntry,
  stageIdx: number,
  duration: number,
  exactStarts?: readonly number[],
  exactSentenceTimings?: readonly (readonly SentenceSpan[])[]
): number {
  const stage = term.stages[stageIdx];
  if (!stage) return 0;
  const exactStage = exactSentenceTimings?.[stageIdx];
  if (exactStage && exactStage.length > 0) {
    for (let i = exactStage.length - 1; i >= 0; i--) {
      if (currentTime >= exactStage[i][0] - 0.05) return i;
    }
    return 0;
  }
  const sents = sentencesAt(term, stageIdx);
  if (sents.length <= 1 || !Number.isFinite(duration) || duration <= 0) return 0;
  for (let i = sents.length - 1; i >= 0; i--) {
    const span = computeSentenceSpan(term, stageIdx, i, duration, exactStarts);
    if (span && currentTime >= span[0]) return i;
  }
  return 0;
}

export function classifyStage(
  currentTime: number,
  duration: number,
  exactStarts?: readonly number[],
  thresholds?: readonly number[]
): number {
  if (!Number.isFinite(currentTime) || currentTime <= 0) return 0;
  if (exactStarts && exactStarts.length > 0) {
    for (let i = exactStarts.length - 1; i >= 0; i--) {
      if (currentTime >= exactStarts[i]) return i;
    }
    return 0;
  }
  if (!Number.isFinite(duration) || duration <= 0 || !thresholds?.length) return 0;
  const ratio = currentTime / duration;
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (ratio >= thresholds[i]) return i;
  }
  return 0;
}

export function computeReadingTimerMs(charCount: number, rate: number): number {
  const safeChars = Number.isFinite(charCount) && charCount > 0 ? charCount : 0;
  return Math.max(2400, Math.round((safeChars * 235) / normalizeRate(rate)));
}

export function splitSpeechChunks(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const rawParts = trimmed.match(/[^。！？；.!?;]+[。！？；.!?;]*/g) ?? [trimmed];
  const chunks: string[] = [];
  let buf = '';
  for (const part of rawParts) {
    const clean = part.trim();
    if (!clean) continue;
    if (buf && buf.length + clean.length > 38) {
      chunks.push(buf);
      buf = clean;
    } else {
      buf += clean;
    }
  }
  if (buf) chunks.push(buf);
  return chunks.length ? chunks : [trimmed];
}

export function shouldBlacklistAudioError(mediaErrorCode?: number | null): boolean {
  return mediaErrorCode === 4;
}

function playTransitionChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') sharedAudioCtx = new Ctx();
    const ctx = sharedAudioCtx;
    const triggerOsc = () => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const now = ctx.currentTime;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      } catch {
        // Ignore audio context restrictions
      }
    };
    if (ctx.state === 'suspended') {
      ctx.resume().then(triggerOsc).catch(() => {});
    } else {
      triggerOsc();
    }
  } catch {
    // Ignore audio context restrictions
  }
}

export interface AudioElementLike {
  src: string;
  preload: string;
  currentTime: number;
  readonly duration: number;
  readonly muted?: boolean;
  readonly volume?: number;
  readonly played?: TimeRanges;
  readonly seeking?: boolean;
  onseeking?: (() => void) | null;
  onseeked?: (() => void) | null;
  onwaiting?: (() => void) | null;
  onvolumechange?: (() => void) | null;
  readonly ended: boolean;
  readonly paused: boolean;
  readonly readyState: number;
  playbackRate: number;
  defaultPlaybackRate: number;
  readonly error: { code?: number } | null;
  onended: (() => void) | null;
  onerror: (() => void) | null;
  ontimeupdate: (() => void) | null;
  onloadedmetadata: (() => void) | null;
  onpause: (() => void) | null;
  onplaying: (() => void) | null;
  play: () => Promise<void>;
  pause: () => void;
  load: () => void;
}

export interface SpeechUtteranceLike {
  text: string;
  lang: string;
  rate: number;
  pitch: number;
  voice: SpeechSynthesisVoice | null;
  onend: (() => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onboundary: (() => void) | null;
}

export interface SpeechSynthesisLike {
  speak: (utterance: SpeechUtteranceLike) => void;
  cancel: () => void;
  getVoices?: () => SpeechSynthesisVoice[];
  addEventListener?: (type: string, listener: () => void) => void;
}

export interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export interface PlaybackEnvironment {
  createAudio: () => AudioElementLike;
  isSpeechAvailable: () => boolean;
  getSpeechSynthesis: () => SpeechSynthesisLike | null;
  createUtterance: (text: string) => SpeechUtteranceLike;
  now: () => number;
  setTimeout: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimeout: (id: ReturnType<typeof setTimeout>) => void;
  setInterval: (fn: () => void, ms: number) => ReturnType<typeof setInterval>;
  clearInterval: (id: ReturnType<typeof setInterval>) => void;
  playChime: () => void;
  prefetchAudio: (url: string, signal: AbortSignal) => void;
  requestWakeLock: () => Promise<WakeLockSentinelLike | null>;
  getVisibilityState: () => DocumentVisibilityState | 'visible';
  embeddedAndroid?: boolean;
  subscribeVisibilityChange: (listener: () => void) => () => void;
  getMediaSession: () => MediaSession | null;
  createMediaMetadata: (init: MediaMetadataInit) => MediaMetadata | null;
}

function createBrowserEnvironment(): PlaybackEnvironment {
  return {
    createAudio: () => new Audio() as unknown as AudioElementLike,
    isSpeechAvailable: () => isWebSpeechAvailable(),
    getSpeechSynthesis: () =>
      typeof window !== 'undefined' && 'speechSynthesis' in window
        ? (window.speechSynthesis as unknown as SpeechSynthesisLike)
        : null,
    createUtterance: (text: string) =>
      new SpeechSynthesisUtterance(text) as unknown as SpeechUtteranceLike,
    now: () => Date.now(),
    setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
    clearTimeout: (id) => globalThis.clearTimeout(id),
    setInterval: (fn, ms) => globalThis.setInterval(fn, ms),
    clearInterval: (id) => globalThis.clearInterval(id),
    playChime: () => playTransitionChime(),
    prefetchAudio: (url, signal) => {
      if (typeof window === 'undefined' || typeof fetch !== 'function') return;
      void fetch(url, { signal }).then(r => r.ok ? r.blob() : undefined).catch(() => {});
    },
    requestWakeLock: async () => {
      if (typeof navigator === 'undefined') return null;
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
      };
      if (!nav.wakeLock) return null;
      try {
        return await nav.wakeLock.request('screen');
      } catch {
        return null;
      }
    },
    embeddedAndroid: typeof navigator !== 'undefined' &&
      /\bAndroid\b.*;\s*wv[;)]/i.test(navigator.userAgent),
    getVisibilityState: () =>
      typeof document !== 'undefined' ? document.visibilityState : 'visible',
    subscribeVisibilityChange: (listener) => {
      if (typeof document === 'undefined') return () => {};
      document.addEventListener('visibilitychange', listener);
      window.addEventListener('pagehide', listener);
      window.addEventListener('pageshow', listener);
      return () => {
        window.removeEventListener('pageshow', listener);
        window.removeEventListener('pagehide', listener);
        document.removeEventListener('visibilitychange', listener);
      };
    },
    getMediaSession: () =>
      typeof navigator !== 'undefined' && 'mediaSession' in navigator
        ? navigator.mediaSession
        : null,
    createMediaMetadata: (init) =>
      typeof MediaMetadata !== 'undefined' ? new MediaMetadata(init) : null,
  };
}

// Empty lists are common before voiceschanged. Only reject a known incompatible list.
function pickBestZhVoice(voices: SpeechSynthesisVoice[]) {
  const zh = voices.filter(v => /^(zh|cmn|yue)(?:[-_]|$)/i.test(v.lang));
  for (const kw of PREFERRED_ZH_VOICES) {
    const match = zh.find((v) => v.name.includes(kw));
    if (match) return match;
  }
  return zh.find(v => /^zh[-_]CN$/i.test(v.lang)) ?? zh[0] ?? null;
}

function computeInitialPosition(
  term: TermEntry | null,
  engine: AudioEngineKind,
  initialPosition?: InitialPlaybackPosition | null
): PlaybackPosition {
  if (!term) {
    return {
      stageIndex: 0,
      sentenceIndex: 0,
      globalSentenceIndex: 0,
      totalSentences: 0,
      currentTimeSec: 0,
      durationSec: null,
      hasExactTiming: false,
    };
  }

  const totalSentences = flattenSentenceCount(term);
  const exactStarts = getExactStarts(term);
  const exactSentences = getExactSentenceTimings(term);
  const hasExactTiming = Boolean(exactStarts && engine === 'mp3');

  let stageIndex = 0;
  let sentenceIndex = 0;
  let currentTimeSec = 0;

  if (initialPosition) {
    const rawTime = initialPosition.currentTimeSec;
    if (typeof rawTime === 'number' && Number.isFinite(rawTime) && rawTime > 0) {
      currentTimeSec = rawTime;
    }

    if (typeof initialPosition.stageIndex === 'number' && Number.isFinite(initialPosition.stageIndex)) {
      stageIndex = Math.max(0, Math.min(Math.trunc(initialPosition.stageIndex), Math.max(0, term.stages.length - 1)));
      const sents = sentencesAt(term, stageIndex);
      const rawSent =
        typeof initialPosition.sentenceIndex === 'number' && Number.isFinite(initialPosition.sentenceIndex)
          ? Math.trunc(initialPosition.sentenceIndex)
          : 0;
      sentenceIndex = Math.max(0, Math.min(rawSent, Math.max(0, sents.length - 1)));
      // A fresh track begins at zero, even when narration starts after its recorded title.
      if (currentTimeSec === 0 && hasExactTiming && (stageIndex > 0 || sentenceIndex > 0)) {
        const span = exactSentences?.[stageIndex]?.[sentenceIndex];
        if (span) currentTimeSec = span[0];
        else if (exactStarts?.[stageIndex]) currentTimeSec = exactStarts[stageIndex];
      }
    } else if (currentTimeSec > 0 && exactStarts) {
      stageIndex = classifyStage(currentTimeSec, 0, exactStarts, computeStageThresholds(term));
      sentenceIndex = classifySentence(
        currentTimeSec,
        term,
        stageIndex,
        0,
        exactStarts,
        exactSentences
      );
    }
  }

  return {
    stageIndex,
    sentenceIndex,
    globalSentenceIndex: toGlobalSentenceIndex(term, stageIndex, sentenceIndex),
    totalSentences,
    currentTimeSec,
    durationSec: term.episode?.duration ?? term.recording?.duration ?? null,
    hasExactTiming,
  };
}

export class PlaybackSessionController {
  private options: UsePlaybackSessionOptions;
  private readonly env: PlaybackEnvironment;
  private state: PlaybackState;
  private readonly listeners = new Set<() => void>();

  private sessionSeq = 0;
  private endedCommittedSeq = -1;
  private audio: AudioElementLike | null = null;
  private loadedBodyTermId: string | null = null;
  private isTitlePhase = false;
  private internalPauseGuard = false;
  private titleAnnouncedTermId: string | null = null;
  private readonly coveredSentences = new Set<number>();
  private readonly activeTimerIds = new Set<ReturnType<typeof setTimeout>>();
  private snapshotIntervalId: ReturnType<typeof setInterval> | null = null;
  // Separate from per-recording timers: a wall deadline survives pause, retry and track changes.
  private sleepTimeout: ReturnType<typeof setTimeout> | null = null;
  private readonly intervals = new PlayedIntervals();
  private chapterSource: ChapterSource | null = null;
  private chapter: Chapter | null = null;
  private chapterFetch: AbortController | null = null;
  private chapterDisabled = false;
  private askedForBlob = false;
  private prefetchedUrl = '';
  private prefetchAbort: AbortController | null = null;
  private continueAfterEnd = false;
  private activeUtterance: SpeechUtteranceLike | null = null;
  private wakeLock: WakeLockSentinelLike | null = null;
  private wakeLockRequestSeq = 0;
  private unsubscribeVisibility: (() => void) | null = null;
  private disposed = false;

  constructor(options: UsePlaybackSessionOptions, envOverrides?: Partial<PlaybackEnvironment>, deferBinding = false) {
    this.options = { ...options, rate: normalizeRate(options.rate) };
    this.env = { ...createBrowserEnvironment(), ...envOverrides };

    const availability = this.resolveAvailability(options.term);
    const engine = this.defaultEngineFor(availability);
    const position = computeInitialPosition(options.term, engine, options.initialPosition);

    this.state = {
      foregroundPlayback: this.env.embeddedAndroid ? 'required' : undefined,
      sleepTimer: null,
      sleepStop: null,
      status: 'idle',
      isPlaying: false,
      engine,
      availability,
      position,
      sentenceLoop: false,
      error: null,
      resumeAfterLabAvailable: false,
      pausedByLabPosition: null,
    };

    // React StrictMode can discard an initializer. Only the mounted controller
    // should install global listeners or write snapshots on pagehide.
    if (deferBinding) this.disposed = true;
    else {
      this.bindVisibilityListener();
      this.syncMediaSession();
    }
  }

  private bindVisibilityListener(): void {
    if (this.unsubscribeVisibility) return;
    this.unsubscribeVisibility = this.env.subscribeVisibilityChange(() => {
      if (this.disposed || this.expireSleepTimer()) return;
      const vis = this.env.getVisibilityState();
      if (this.state.status === 'playing' && !this.audio?.seeking) this.audio?.ontimeupdate?.();
      // A stock Android 17 WebView can keep firing timeupdate and ended after
      // the OS has muted the host. Pause at the last visible media position.
      if (vis === 'hidden' && this.env.embeddedAndroid && this.state.isPlaying) {
        this.pausePlayback(true);
        return;
      }
      if (this.state.status !== 'ended') this.emitPositionSnapshot();
      if (vis === 'visible') {
        this.syncWakeLock();
      }
    });
  }

  revive(): void {
    if (!this.disposed) return;
    this.disposed = false;
    this.bindVisibilityListener();
    this.syncMediaSession();
    this.syncWakeLock();
  }

  getState(): PlaybackState {
    return this.state;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  private setState(patch: Partial<PlaybackState>): void {
    if (this.disposed) return;
    this.state = { ...this.state, ...patch };
    if (this.env.embeddedAndroid && (patch.isPlaying || patch.status === 'idle')) {
      this.state.foregroundPlayback = 'required';
    }
    if (this.askedForBlob) this.state.groupAudio = this.groupAudioState();
    this.syncMediaSession();
    this.syncWakeLock();
    this.emit();
  }

  private groupAudioState(): PlaybackState['groupAudio'] {
    if (!this.options.term?.episode || this.state.error) return;
    // A page may still hold a blob while a loop, sleep timer or different
    // queue uses an individual URL. Only the active group can be ready.
    if (this.chapterDisabled || this.state.sleepTimer?.mode === 'end' || this.state.sentenceLoop ||
        this.options.loopMode === 'single' || this.options.allowChapters === false) return 'separate';
    if (this.chapterSource?.url.startsWith('blob:')) {
      return selectChapter(this.chapterSource, this.options) ? 'ready' : 'separate';
    }
    if (this.chapterFetch && this.state.status === 'loading') return 'fetching';
  }

  private updatePosition(patch: Partial<PlaybackPosition>): void {
    if (this.disposed) return;
    this.state = {
      ...this.state,
      position: { ...this.state.position, ...patch },
    };
    this.emit();
  }

  private resolveAvailability(term: TermEntry | null): AudioAvailability {
    if (!term) return 'text-only';
    if (term.episode || isTermRecorded(term.id, term.audioUrl) || isAudioUrlMissing(term.audioUrl)) return 'recorded';
    if (!term.episode && this.env.isSpeechAvailable()) return 'speech-only';
    return 'text-only';
  }

  private defaultEngineFor(availability: AudioAvailability): AudioEngineKind {
    if (availability === 'recorded') return 'mp3';
    if (availability === 'speech-only') return 'speech';
    return 'text-only';
  }

  private ensureAudioElement(): AudioElementLike {
    if (!this.audio) {
      this.audio = this.env.createAudio();
    }
    return this.audio;
  }

  private scheduleTimer(fn: () => void, ms: number): ReturnType<typeof setTimeout> {
    const id = this.env.setTimeout(() => {
      this.activeTimerIds.delete(id);
      fn();
    }, ms);
    this.activeTimerIds.add(id);
    return id;
  }

  private clearTimers(): void {
    for (const id of this.activeTimerIds) {
      this.env.clearTimeout(id);
    }
    this.activeTimerIds.clear();
  }

  private clearSleepTimeout(): void {
    if (this.sleepTimeout !== null) this.env.clearTimeout(this.sleepTimeout);
    this.sleepTimeout = null;
  }

  setSleepTimer = (choice: SleepTimerChoice): void => {
    if (this.disposed) return;
    this.clearSleepTimeout();
    if (choice === null) {
      this.setState({ sleepTimer: null });
      if (this.state.isPlaying) this.triggerNextTermPrefetch();
      return;
    }
    if (choice === 'end') {
      this.setState({ sleepTimer: { mode: 'end' }, sentenceLoop: false });
      this.abortPrefetch();
      // An uninterrupted merged file can run past the chapter while JS is frozen.
      // Use its individual recording so the native boundary also enforces the stop.
      if (this.chapter || (this.chapterFetch && !this.chapterSource && this.state.status === 'loading')) {
        if (this.state.status === 'playing' && !this.audio?.seeking) this.audio?.ontimeupdate?.();
        if (this.state.sleepTimer?.mode === 'end') {
          this.chapter = null;
          this.loadedBodyTermId = null;
          const p = this.state.position;
          if (this.state.isPlaying && this.options.term) {
            this.startPlaybackFrom(this.options.term, p.stageIndex, p.sentenceIndex, p.currentTimeSec, true);
          }
        }
      }
      return;
    }
    const timer = { mode: 'minutes' as const, minutes: choice, deadline: this.env.now() + choice * 60000 };
    this.setState({ sleepTimer: timer });
    const check = () => {
      if (this.disposed || this.state.sleepTimer !== timer) return;
      if (!this.expireSleepTimer()) {
        this.sleepTimeout = this.env.setTimeout(check, Math.max(1, timer.deadline - this.env.now()));
      }
    };
    check();
  };

  private sleepDue(): boolean {
    const timer = this.state.sleepTimer;
    return timer?.mode === 'minutes' && this.env.now() >= timer.deadline;
  }

  private expireSleepTimer(): boolean {
    if (!this.sleepDue()) return false;
    this.clearSleepTimeout();
    const active = this.state.isPlaying;
    this.setState({ sleepTimer: null });
    if (!active) return true;
    // Pull the native clock before detaching, without running chapter or loop transitions.
    const audio = this.audio;
    const term = this.options.term;
    if (audio && term && this.state.status === 'playing' && this.state.engine === 'mp3' &&
        !audio.seeking && !this.isTitlePhase && this.loadedBodyTermId === term.id) {
      const seconds = this.localTime(audio);
      const duration = this.localDuration(audio);
      if (Number.isFinite(seconds) && seconds >= 0 && Number.isFinite(duration) && duration > 0) {
        const starts = getExactStarts(term);
        const stageIndex = classifyStage(seconds, duration, starts, computeStageThresholds(term));
        const sentenceIndex = classifySentence(seconds, term, stageIndex, duration, starts, getExactSentenceTimings(term));
        this.updatePosition({ currentTimeSec: seconds, stageIndex, sentenceIndex,
          globalSentenceIndex: toGlobalSentenceIndex(term, stageIndex, sentenceIndex) });
      }
    }
    this.pause();
    this.setState({ sleepStop: 'minutes' });
    return true;
  }

  private startSnapshotInterval(): void {
    this.stopSnapshotInterval();
    this.snapshotIntervalId = this.env.setInterval(() => {
      if (this.disposed || this.state.status !== 'playing') return;
      this.emitPositionSnapshot();
    }, SNAPSHOT_INTERVAL_MS);
  }

  private stopSnapshotInterval(): void {
    if (this.snapshotIntervalId !== null) {
      this.env.clearInterval(this.snapshotIntervalId);
      this.snapshotIntervalId = null;
    }
  }

  private abortPrefetch(): void {
    if (this.prefetchAbort) {
      this.prefetchedUrl = '';
      this.prefetchAbort.abort();
      this.prefetchAbort = null;
    }
  }

  private triggerNextTermPrefetch(): void {
    const next = this.options.nextTerm;
    if (next && this.prefetchedUrl === next.audioUrl) return;
    this.abortPrefetch();
    if (!next || !this.state.isPlaying || this.chapter || this.options.loopMode === 'single' ||
        this.state.sleepTimer?.mode === 'end') return;
    if (!next.episode && !isTermRecorded(next.id, next.audioUrl)) return;
    this.prefetchedUrl = next.audioUrl;
    if (typeof AbortController === 'undefined') return;
    const ac = new AbortController();
    this.prefetchAbort = ac;
    this.env.prefetchAudio(next.audioUrl, ac.signal);
  }

  private detachAudioHandlers(): void {
    if (!this.audio) return;
    this.audio.onseeking = this.audio.onseeked = this.audio.onwaiting = this.audio.onvolumechange = null;
    this.audio.onended = null;
    this.audio.onerror = null;
    this.audio.ontimeupdate = null;
    this.audio.onloadedmetadata = null;
    this.audio.onpause = null;
    this.audio.onplaying = null;
  }

  private pauseAudioSilently(): void {
    if (!this.audio) return;
    this.internalPauseGuard = true;
    try {
      this.detachAudioHandlers();
      this.audio.pause();
    } finally {
      this.internalPauseGuard = false;
    }
  }

  private cancelSpeech(): void {
    this.activeUtterance = null;
    const synth = this.env.getSpeechSynthesis();
    if (synth) {
      try {
        synth.cancel();
      } catch {
        // Ignore speech cancellation errors
      }
    }
  }

  private invalidateActiveSession(continuous = false): number {
    this.intervals.reset();
    this.chapterFetch?.abort();
    this.chapterFetch = null;
    this.sessionSeq += 1;
    this.clearTimers();
    this.stopSnapshotInterval();
    this.abortPrefetch();
    if (continuous) this.detachAudioHandlers();
    else this.pauseAudioSilently();
    this.cancelSpeech();
    return this.sessionSeq;
  }

  private emitPositionSnapshot(): void {
    const term = this.options.term;
    if (!term || !this.options.onPositionSnapshot) return;
    this.options.onPositionSnapshot(playbackKey(term), { ...this.state.position });
  }

  private applyRateToAudio(audio: AudioElementLike): void {
    const safeRate = normalizeRate(this.options.rate);
    audio.defaultPlaybackRate = safeRate;
    audio.playbackRate = safeRate;
  }

  private syncWakeLock(): void {
    const shouldHold =
      !this.disposed && this.options.keepScreenAwake === true && this.state.isPlaying;
    if (!shouldHold) {
      this.wakeLockRequestSeq += 1;
      if (this.wakeLock) {
        const current = this.wakeLock;
        this.wakeLock = null;
        void current.release().catch(() => {});
      }
      return;
    }
    if (this.wakeLock || this.env.getVisibilityState() !== 'visible') return;
    const reqSeq = ++this.wakeLockRequestSeq;
    void this.env
      .requestWakeLock()
      .then((sentinel) => {
        if (!sentinel) return;
        if (this.disposed || reqSeq !== this.wakeLockRequestSeq) {
          void sentinel.release().catch(() => {});
          return;
        }
        this.wakeLock = sentinel;
      })
      .catch(() => {});
  }

  private syncMediaSession(): void {
    const ms = this.env.getMediaSession();
    if (!ms) return;
    const term = this.options.term;
    if (!term) {
      ms.playbackState = 'none';
      this.clearMediaSessionHandlers(ms);
      return;
    }
    const meta = this.env.createMediaMetadata({
      title: term.term,
      artist: `${this.options.disciplineName} · ${term.levelLabel}`,
      album: this.options.albumName ?? DEFAULT_ALBUM_NAME,
    });
    if (meta) ms.metadata = meta;

    if (this.state.status === 'playing' || this.state.status === 'loading') {
      ms.playbackState = 'playing';
    } else if (this.state.status === 'paused' || this.state.status === 'interrupted') {
      ms.playbackState = 'paused';
    } else {
      ms.playbackState = 'none';
    }

    const { durationSec, currentTimeSec } = this.state.position;
    try {
      if (durationSec && Number.isFinite(durationSec)) {
        ms.setPositionState?.({ duration: durationSec,
          position: Math.max(0, Math.min(durationSec, currentTimeSec)), playbackRate: this.options.rate });
      } else ms.setPositionState?.();
    } catch {
      // The platform may expose position state only for local playback.
    }
    const bind = (action: MediaSessionAction, handler: MediaSessionActionHandler) => {
      try { ms.setActionHandler(action, handler); } catch { /* Independent platform support. */ }
    };
    bind('play', this.play);
    bind('pause', this.pause);
    bind('previoustrack', this.skipPrev);
    bind('nexttrack', this.skipNext);
    bind('seekbackward', this.replayPreviousSentence);
    bind('seekforward', details => this.seekToTime(this.state.position.currentTimeSec + (details.seekOffset ?? 10)));
    bind('seekto', details => {
      if (typeof details?.seekTime === 'number') this.seekToTime(details.seekTime);
    });
  }

  private clearMediaSessionHandlers(ms: MediaSession): void {
    for (const action of ['play', 'pause', 'previoustrack', 'nexttrack', 'seekto', 'seekbackward', 'seekforward'] as const) {
      try {
        ms.setActionHandler(action, null);
      } catch {
        // Ignore unsupported actions
      }
    }
  }

  updateOptions(next: UsePlaybackSessionOptions): void {
    if (this.disposed) return;
    const prevTermId = this.options.term?.id ?? null;
    const audioChanged = this.options.term?.audioUrl !== next.term?.audioUrl ||
      this.options.term?.episode?.episodeId !== next.term?.episode?.episodeId ||
      this.options.term?.episode?.revision !== next.term?.episode?.revision ||
      this.options.sessionKey !== next.sessionKey;
    const nextTermId = next.term?.id ?? null;
    const prevRate = normalizeRate(this.options.rate);
    const nextRate = normalizeRate(next.rate);
    const prevNextTermId = this.options.nextTerm?.audioUrl ?? null;
    const nextNextTermId = next.nextTerm?.audioUrl ?? null;
    const loopChanged = this.options.loopMode !== next.loopMode;
    const prevKeepAwake = this.options.keepScreenAwake === true;
    const nextKeepAwake = next.keepScreenAwake === true;

    this.options = { ...next, rate: nextRate };

    if (prevTermId !== nextTermId || audioChanged) {
      const expired = this.sleepDue();
      if (expired) this.clearSleepTimeout();
      const shouldContinue = !expired && !this.backgroundBlocked() && (next.autoPlayOnChange ?? (
        this.state.status === 'playing' ||
        this.state.status === 'loading' ||
        this.continueAfterEnd));
      const chapter = selectChapter(this.chapterSource, next);
      const continuous = !!(shouldContinue && this.continueAfterEnd && this.chapter && chapter &&
        this.chapter.end === chapter.start && this.audio && this.audio.currentTime >= chapter.start &&
        !next.initialPosition?.currentTimeSec);
      this.invalidateActiveSession(continuous);
      this.chapter = null;
      this.loadedBodyTermId = null;
      this.isTitlePhase = false;
      this.titleAnnouncedTermId = null;
      this.coveredSentences.clear();
      this.continueAfterEnd = false;

      const availability = this.resolveAvailability(next.term);
      const engine = this.defaultEngineFor(availability);
      const position = computeInitialPosition(
        next.term,
        engine,
        next.initialPosition
      );

      this.setState({
        sleepTimer: !expired && this.state.sleepTimer?.mode === 'minutes' ? this.state.sleepTimer : null,
        sleepStop: expired ? 'minutes' : null,
        status: 'idle',
        isPlaying: false,
        engine,
        availability,
        position,
        sentenceLoop: false,
        error: null,
        resumeAfterLabAvailable: false,
        pausedByLabPosition: null,
      });

      if (shouldContinue && next.term) {
        if (continuous && chapter) {
          this.chapter = chapter;
          this.startMp3Playback(next.term, 0, 0, 0, true, this.sessionSeq, true);
        } else this.play();
      }
      return;
    }

    if (this.chapter && !selectChapter(this.chapterSource, next)) {
      this.fallbackToSeparate();
      return;
    }
    if (prevRate !== nextRate) {
      this.intervals.reset();
      if (this.audio) this.applyRateToAudio(this.audio);
      if (
        (this.state.status === 'playing' || this.state.status === 'loading') &&
        this.state.engine === 'speech' &&
        this.options.term
      ) {
        this.startPlaybackFrom(
          this.options.term,
          this.state.position.stageIndex,
          this.state.position.sentenceIndex,
          0,
          true
        );
      }
    }

    if (loopChanged) this.abortPrefetch();
    if ((loopChanged || prevNextTermId !== nextNextTermId) && this.state.status === 'playing') {
      this.triggerNextTermPrefetch();
    }

    if (prevKeepAwake !== nextKeepAwake) {
      this.syncWakeLock();
    }

    this.syncMediaSession();
  }

  play = (): void => {
    if (this.disposed || this.backgroundBlocked()) return;
    const wasPlaying = this.state.isPlaying;
    if (this.expireSleepTimer() && wasPlaying) return;
    const term = this.options.term;
    if (!term) return;
    // Changing a playing source can already have started the new request when
    // the view delivers its deferred play command in the same render.
    if (this.state.status === 'playing' || this.state.status === 'loading') return;

    if (this.state.sleepStop === 'end' && this.options.nextTerm && this.options.onContinueAfterSleep) {
      this.options.onContinueAfterSleep();
      return;
    }
    if (this.state.sleepStop) this.setState({ sleepStop: null });

    this.continueAfterEnd = false;
    if (this.state.error) forgetMissingAudioUrl(term.audioUrl);
    const wasEnded = this.state.status === 'ended';

    if (wasEnded) {
      this.coveredSentences.clear();
      this.titleAnnouncedTermId = null;
      const availability = this.resolveAvailability(term);
      const engine = this.defaultEngineFor(availability);
      const resetPos = computeInitialPosition(term, engine, null);
      this.setState({
        position: resetPos,
        error: null,
        resumeAfterLabAvailable: false,
        pausedByLabPosition: null,
      });
      this.startPlaybackFrom(term, 0, 0, 0, false);
      return;
    }

    const pos = this.state.position;
    const isMidTerm =
      pos.stageIndex > 0 ||
      pos.sentenceIndex > 0 ||
      pos.currentTimeSec > 0 ||
      this.titleAnnouncedTermId === term.id;

    this.setState({
      error: null,
      resumeAfterLabAvailable: false,
      pausedByLabPosition: null,
    });
    this.startPlaybackFrom(term, pos.stageIndex, pos.sentenceIndex, pos.currentTimeSec, isMidTerm);
  };

  private backgroundBlocked(): boolean {
    return !!this.env.embeddedAndroid && this.env.getVisibilityState() === 'hidden';
  }

  private pausePlayback(background: boolean): void {
    if (this.disposed) return;
    this.continueAfterEnd = false;
    this.invalidateActiveSession();
    this.setState({
      status: 'paused',
      isPlaying: false,
      foregroundPlayback: background ? 'paused' : this.state.foregroundPlayback,
    });
    this.emitPositionSnapshot();
  }

  pause = (): void => this.pausePlayback(false);

  togglePlay = (): void => {
    if (this.state.status === 'playing' || this.state.status === 'loading') {
      this.pause();
    } else {
      this.play();
    }
  };

  seekToTime = (sec: number): void => {
    if (this.disposed) return;
    const term = this.options.term;
    if (!term || !Number.isFinite(sec)) return;
    if (this.state.sleepStop) this.setState({ sleepStop: null });

    const audioDur =
      this.audio &&
      this.loadedBodyTermId === term.id &&
      !this.isTitlePhase &&
      Number.isFinite(this.localDuration(this.audio)) &&
      this.localDuration(this.audio) > 0
        ? this.localDuration(this.audio)
        : null;
    const dur = audioDur ?? this.state.position.durationSec;
    const targetSec =
      dur !== null && dur > 0 ? Math.max(0, Math.min(dur, sec)) : Math.max(0, sec);

    const exactStarts = getExactStarts(term);
    const exactSentences = getExactSentenceTimings(term);
    const thresholds = computeStageThresholds(term);
    const nextStage = classifyStage(targetSec, dur ?? 0, exactStarts, thresholds);
    const nextSent = classifySentence(
      targetSec,
      term,
      nextStage,
      dur ?? 0,
      exactStarts,
      exactSentences
    );
    const globalSentenceIndex = toGlobalSentenceIndex(term, nextStage, nextSent);

    this.updatePosition({
      stageIndex: nextStage,
      sentenceIndex: nextSent,
      globalSentenceIndex,
      currentTimeSec: targetSec,
      durationSec: dur,
    });

    const isActive = this.state.status === 'playing' || this.state.status === 'loading';
    if (!isActive) {
      if (this.state.status === 'ended') {
        this.continueAfterEnd = false;
        this.setState({ status: 'paused' });
      }
      this.emitPositionSnapshot();
      if (this.audio && this.loadedBodyTermId === term.id && !this.isTitlePhase) {
        this.seekAudio(this.audio, targetSec);
      }
      return;
    }

    if (this.state.engine === 'mp3') {
      if (this.audio && this.audio.readyState >= 1 && this.loadedBodyTermId === term.id && !this.isTitlePhase) {
        const safeAudioTime =
          dur !== null && dur > 0 ? Math.min(Math.max(0, dur - 0.05), targetSec) : targetSec;
        this.seekAudio(this.audio, safeAudioTime);
      } else {
        this.startPlaybackFrom(term, nextStage, nextSent, targetSec, true);
      }
    } else if (this.state.engine === 'speech') {
      this.startPlaybackFrom(term, nextStage, nextSent, 0, true);
    }
  };

  seekToSentence = (stageIdx: number, sentIdx: number, opts?: SeekSentenceOptions): void => {
    if (this.disposed) return;
    const term = this.options.term;
    if (!term || !term.stages.length) return;
    if (this.state.sleepStop) this.setState({ sleepStop: null });

    const clampedStage = Math.max(0, Math.min(Math.trunc(stageIdx), term.stages.length - 1));
    const sents = sentencesAt(term, clampedStage);
    const clampedSent = Math.max(0, Math.min(Math.trunc(sentIdx), Math.max(0, sents.length - 1)));

    const exactStarts = getExactStarts(term);
    const exactSentences = getExactSentenceTimings(term);
    const audioDur =
      this.audio &&
      this.loadedBodyTermId === term.id &&
      !this.isTitlePhase &&
      Number.isFinite(this.localDuration(this.audio)) &&
      this.localDuration(this.audio) > 0
        ? this.localDuration(this.audio)
        : null;
    const dur = audioDur ?? this.state.position.durationSec;

    const span = computeSentenceSpan(
      term,
      clampedStage,
      clampedSent,
      dur ?? 0,
      exactStarts,
      exactSentences
    );
    const targetSec = span
      ? span[0]
      : dur !== null && dur > 0
        ? computeJumpTargetSec(term, clampedStage, dur, exactStarts)
        : (exactStarts?.[clampedStage] ?? 0);

    const globalSentenceIndex = toGlobalSentenceIndex(term, clampedStage, clampedSent);

    this.updatePosition({
      stageIndex: clampedStage,
      sentenceIndex: clampedSent,
      globalSentenceIndex,
      currentTimeSec: targetSec,
      durationSec: dur,
    });

    const wasActive = this.state.status === 'playing' || this.state.status === 'loading';
    const shouldPlay = opts?.autoPlay === true || (opts?.autoPlay === undefined && wasActive);

    if (shouldPlay) {
      this.continueAfterEnd = false;
      this.setState({
        error: null,
        resumeAfterLabAvailable: false,
        pausedByLabPosition: null,
      });
      if (
        wasActive &&
        this.state.engine === 'mp3' &&
        this.audio && this.audio.readyState >= 1 &&
        this.loadedBodyTermId === term.id &&
        !this.isTitlePhase &&
        dur !== null &&
        dur > 0
      ) {
        this.seekAudio(this.audio, Math.max(0, Math.min(Math.max(0, dur - 0.15), targetSec)));
        this.setState({ status: 'playing', isPlaying: true });
      } else {
        this.startPlaybackFrom(term, clampedStage, clampedSent, targetSec, true);
      }
      return;
    }

    if (wasActive) {
      this.pause();
      return;
    }

    if (this.state.status === 'ended') {
      this.continueAfterEnd = false;
      this.setState({ status: 'paused' });
    }
    this.emitPositionSnapshot();
    if (this.audio && this.loadedBodyTermId === term.id && !this.isTitlePhase) {
      this.seekAudio(this.audio, targetSec);
    }
  };

  replayPreviousSentence = (): void => {
    if (this.disposed) return;
    const term = this.options.term;
    if (!term) return;
    const target = computePreviousSentenceTarget(
      term,
      this.state.position.stageIndex,
      this.state.position.sentenceIndex
    );
    this.seekToSentence(target.stageIndex, target.sentenceIndex, { autoPlay: true });
  };

  pauseForLab = (): void => {
    if (this.disposed) return;
    const snapshot: PlaybackPosition = { ...this.state.position };
    this.continueAfterEnd = false;
    this.invalidateActiveSession();
    this.setState({
      status: 'paused',
      isPlaying: false,
      resumeAfterLabAvailable: true,
      pausedByLabPosition: snapshot,
    });
    this.emitPositionSnapshot();
  };

  exitLab = (): void => {
    if (this.disposed) return;
    this.continueAfterEnd = false;
    if (this.state.status === 'playing' || this.state.status === 'loading') {
      this.invalidateActiveSession();
    }
    this.setState({
      status: 'paused',
      isPlaying: false,
      resumeAfterLabAvailable: this.state.resumeAfterLabAvailable || this.state.pausedByLabPosition !== null,
    });
  };

  retry = (): void => {
    if (this.disposed) return;
    if (this.options.term) forgetMissingAudioUrl(this.options.term.audioUrl);
    this.setState({ error: null });
    this.play();
  };

  clearError = (): void => {
    if (this.disposed) return;
    this.setState({
      error: null,
      status: this.state.status === 'error' ? 'paused' : this.state.status,
      isPlaying: this.state.status === 'error' ? false : this.state.isPlaying,
    });
  };

  toggleSentenceLoop = (): void => {
    if (this.disposed) return;
    if (this.state.sleepTimer?.mode === 'end') this.setSleepTimer(null);
    this.setState({ sentenceLoop: !this.state.sentenceLoop });
    if (this.chapter && this.state.sentenceLoop) this.fallbackToSeparate();
  };

  skipNext = (): void => {
    if (this.disposed) return;
    if (this.state.sleepStop === 'end' && this.options.onContinueAfterSleep) {
      if (this.options.nextTerm) this.options.onContinueAfterSleep();
      return;
    }
    this.emitPositionSnapshot();
    this.options.onSkipNext();
  };

  skipPrev = (): void => {
    if (this.disposed) return;
    if (this.state.sleepStop === 'end') {
      this.options.onSkipPrev(true);
      return;
    }
    this.emitPositionSnapshot();
    this.options.onSkipPrev();
  };

  dispose(): void {
    if (this.disposed) return;
    this.clearSleepTimeout();
    this.state = { ...this.state, sleepTimer: null, sleepStop: null };
    this.disposed = true;
    this.releaseChapters();
    this.invalidateActiveSession();
    if (this.unsubscribeVisibility) {
      this.unsubscribeVisibility();
      this.unsubscribeVisibility = null;
    }
    const ms = this.env.getMediaSession();
    if (ms) this.clearMediaSessionHandlers(ms);
    if (this.wakeLock) {
      const current = this.wakeLock;
      this.wakeLock = null;
      void current.release().catch(() => {});
    }
    this.listeners.clear();
  }

  private releaseChapters() {
    if (this.chapterSource?.url.startsWith('blob:')) URL.revokeObjectURL(this.chapterSource.url);
    this.chapterSource = null;
    this.chapter = null;
  }

  private fallbackToSeparate() {
    this.chapterDisabled = true;
    this.loadedBodyTermId = null;
    this.releaseChapters();
    const term = this.options.term;
    if (term && this.state.isPlaying) {
      const p = this.state.position;
      this.startPlaybackFrom(term, p.stageIndex, p.sentenceIndex, p.currentTimeSec, true);
    } else if (this.askedForBlob) this.setState({});
  }

  private localDuration(audio: AudioElementLike) {
    return this.chapter ? this.chapter.end - this.chapter.start : audio.duration;
  }

  private localTime(audio: AudioElementLike) {
    return this.chapter
      ? Math.max(0, Math.min(audio.currentTime, this.chapter.end) - this.chapter.start)
      : audio.currentTime;
  }

  private seekAudio(audio: AudioElementLike, sec: number) {
    this.intervals.reset();
    audio.currentTime = (this.chapter?.start ?? 0) + sec;
  }

  private startPlaybackFrom(
    term: TermEntry,
    startStage: number,
    startSentence: number,
    startTimeSec: number,
    skipTitle: boolean
  ): void {
    if (this.backgroundBlocked()) {
      this.pausePlayback(true);
      return;
    }
    const seq = this.invalidateActiveSession();
    const clampedStage = Math.max(0, Math.min(startStage, Math.max(0, term.stages.length - 1)));
    const stageSents = sentencesAt(term, clampedStage);
    const clampedSent = Math.max(0, Math.min(startSentence, Math.max(0, stageSents.length - 1)));
    const safeStartTime = Number.isFinite(startTimeSec) && startTimeSec > 0 ? startTimeSec : 0;

    if (this.resolveAvailability(term) === 'recorded') {
      const start = () => {
        if (this.disposed || this.sessionSeq !== seq) return;
        const chapter = this.state.sentenceLoop || this.state.sleepTimer?.mode === 'end'
          ? null : selectChapter(this.chapterSource, this.options);
        if (this.chapter !== chapter) this.loadedBodyTermId = null;
        this.chapter = chapter;
        this.startMp3Playback(term, clampedStage, clampedSent, safeStartTime, skipTitle, seq);
      };
      const mode = requestedTransport();
      if (mode && !this.chapterDisabled && !this.chapterSource && !this.state.sentenceLoop && this.state.sleepTimer?.mode !== 'end' &&
          this.options.loopMode !== 'single' && this.options.allowChapters !== false && this.options.chapterOrder?.length) {
        const ac = new AbortController();
        this.chapterFetch = ac;
        this.askedForBlob = mode === 'blob';
        this.setState({ status: 'loading', isPlaying: true });
        this.scheduleTimer(() => ac.abort(), 60000);
        void loadChapters(mode, this.options, ac.signal).then(source => {
          if (this.disposed || this.sessionSeq !== seq) {
            if (source.url.startsWith('blob:')) URL.revokeObjectURL(source.url);
            return;
          }
          this.chapterFetch = null;
          this.chapterSource = source;
          start();
        }, () => {
          if (this.sessionSeq !== seq || this.disposed) return;
          this.chapterFetch = null;
          this.chapterDisabled = true;
          start();
        });
      } else start();
      return;
    }

    if (!term.episode && this.env.isSpeechAvailable()) {
      this.startSpeechPlayback(term, clampedStage, clampedSent, skipTitle, seq);
      return;
    }

    this.setState({
      status: 'error',
      isPlaying: false,
      engine: 'text-only',
      availability: 'text-only',
      position: {
        ...this.state.position,
        stageIndex: clampedStage,
        sentenceIndex: clampedSent,
        globalSentenceIndex: toGlobalSentenceIndex(term, clampedStage, clampedSent),
        totalSentences: flattenSentenceCount(term),
        durationSec: null,
        hasExactTiming: false,
      },
      error: {
        kind: 'no-audio',
        message: '当前词条暂无录音，且浏览器不支持系统朗读，可阅读文字或跳过。',
        recoverable: true,
      },
    });
  }

  private handleExternalInterruption(seq: number): void {
    if (this.disposed || this.sessionSeq !== seq) return;
    this.sessionSeq++;
    this.intervals.reset();
    this.clearTimers();
    this.stopSnapshotInterval();
    this.abortPrefetch();
    this.detachAudioHandlers();
    this.setState({
      status: 'interrupted',
      isPlaying: false,
    });
    this.emitPositionSnapshot();
  }

  private startMp3Playback(
    term: TermEntry,
    stageIdx: number,
    sentIdx: number,
    startTimeSec: number,
    skipTitle: boolean,
    seq: number,
    continuous = false
  ): void {
    const audio = this.ensureAudioElement();
    const exactStarts = getExactStarts(term);
    const exactSentences = getExactSentenceTimings(term);
    const thresholds = computeStageThresholds(term);

    const canReuseLoadedBody =
      continuous || (this.loadedBodyTermId === term.id && !this.isTitlePhase && skipTitle);
    const titleUrl = resolveTitleAudioUrl(term);
    const shouldPlaySplitTitle =
      !canReuseLoadedBody &&
      sentIdx === 0 &&
      startTimeSec <= 0 &&
      shouldAnnounceSplitTitle(term, stageIdx, skipTitle, this.options.announceTitle) &&
      this.titleAnnouncedTermId !== term.id &&
      !isAudioUrlMissing(titleUrl);

    let failed = false;
    const handleMp3Failure = (isMissing: boolean) => {
      if (failed || this.disposed || this.sessionSeq !== seq) return;
      failed = true;
      if (this.chapter) {
        this.fallbackToSeparate();
        return;
      }
      this.clearTimers();
      this.abortPrefetch();
      this.pauseAudioSilently();
      this.loadedBodyTermId = null;
      this.isTitlePhase = false;
      this.detachAudioHandlers();
      this.stopSnapshotInterval();

      if (isMissing && !term.episode) markAudioUrlMissing(term.audioUrl);

      this.setState({
        status: 'error',
        isPlaying: false,
        engine: 'mp3',
        availability: 'recorded',
        error: {
          kind: isMissing ? 'no-audio' : 'network',
          message: '录音加载失败，请检查网络后重试。',
          recoverable: true,
        },
      });
      this.emitPositionSnapshot();
    };

    const startBodyMp3 = () => {
      if (this.disposed || this.sessionSeq !== seq || this.expireSleepTimer()) return;
      this.isTitlePhase = false;
      this.titleAnnouncedTermId = term.id;

      const needsExplicitSeek = !continuous && (
        stageIdx > 0 || sentIdx > 0 || startTimeSec > 0 || (this.chapter?.start ?? 0) > 0 ||
        (canReuseLoadedBody && this.localTime(audio) > 0.1));
      let didSeek = !needsExplicitSeek;

      const computeTargetSec = (duration: number): number => {
        if (startTimeSec > 0) {
          return Math.max(0, Math.min(Math.max(0, duration - 0.15), startTimeSec));
        }
        if (stageIdx === 0 && sentIdx === 0) {
          return 0;
        }
        const span = computeSentenceSpan(
          term,
          stageIdx,
          sentIdx,
          duration,
          exactStarts,
          exactSentences
        );
        if (span) {
          return Math.max(0, Math.min(Math.max(0, duration - 0.15), span[0]));
        }
        return computeJumpTargetSec(term, stageIdx, duration, exactStarts);
      };

      const applyPendingSeek = () => {
        if (didSeek || !needsExplicitSeek) return;
        if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
        didSeek = true;
        const sec = computeTargetSec(this.localDuration(audio));
        this.seekAudio(audio, sec);
      };

      if (!canReuseLoadedBody) {
        this.pauseAudioSilently();
        audio.preload = 'auto';
        audio.src = this.chapter ? this.chapterSource!.url : term.audioUrl;
      }
      this.loadedBodyTermId = term.id;
      this.applyRateToAudio(audio);

      const knownDur =
        Number.isFinite(this.localDuration(audio)) && this.localDuration(audio) > 0
          ? this.localDuration(audio)
          : this.state.position.durationSec;

      if (canReuseLoadedBody && knownDur !== null && knownDur > 0 && needsExplicitSeek) {
        applyPendingSeek();
      }

      const initialSpan = computeSentenceSpan(
        term,
        stageIdx,
        sentIdx,
        knownDur ?? 0,
        exactStarts,
        exactSentences
      );
      // A failed load can be retried before the first timeupdate. Keep the file
      // start distinct from an explicit jump to the first spoken sentence.
      const displayTimeSec = startTimeSec > 0 || (stageIdx === 0 && sentIdx === 0)
        ? startTimeSec
        : (initialSpan?.[0] ?? exactStarts?.[stageIdx] ?? 0);

      const globalSentenceIndex = toGlobalSentenceIndex(term, stageIdx, sentIdx);

      this.setState({
        status: canReuseLoadedBody && audio.readyState >= 2 ? 'playing' : 'loading',
        isPlaying: true,
        engine: 'mp3',
        availability: 'recorded',
        error: null,
        position: {
          stageIndex: stageIdx,
          sentenceIndex: sentIdx,
          globalSentenceIndex,
          totalSentences: flattenSentenceCount(term),
          currentTimeSec: displayTimeSec,
          durationSec: knownDur,
          hasExactTiming: Boolean(exactStarts),
        },
      });

      audio.onloadedmetadata = () => {
        if (this.disposed || this.sessionSeq !== seq) return;
        if (this.chapter && this.chapterSource &&
            Math.abs(audio.duration - this.chapterSource.chapters.at(-1)!.end) > 0.25) {
          this.fallbackToSeparate();
          return;
        }
        this.applyRateToAudio(audio);
        if (Number.isFinite(this.localDuration(audio)) && this.localDuration(audio) > 0) {
          this.updatePosition({ durationSec: this.localDuration(audio) });
        }
        applyPendingSeek();
      };

      let waitId: ReturnType<typeof setTimeout> | null = null;
      const stopWaiting = () => {
        if (waitId !== null) {
          this.env.clearTimeout(waitId);
          this.activeTimerIds.delete(waitId);
          waitId = null;
        }
      };
      const waitForData = () => {
        this.intervals.reset();
        if (waitId === null) waitId = this.scheduleTimer(() => handleMp3Failure(false), 20000);
      };
      const observe = () => {
        if (this.state.status !== 'playing' || !didSeek || !this.options.onPlayedInterval) return;
        const offset = this.chapter?.start ?? 0;
        const body = term.episode ? 0 : (exactStarts?.[0] ?? 0);
        this.intervals.observe(audio, this.env.now(), (from, to) => {
          const start = Math.max(body, from - offset);
          const end = Math.min(this.localDuration(audio), to - offset);
          if (end > start) this.options.onPlayedInterval?.(playbackKey(term), revisionOf(term), start, end);
        });
      };
      audio.onseeking = audio.onvolumechange = () => this.intervals.reset();
      audio.onseeked = () => {
        this.intervals.reset();
        if (!audio.paused) observe();
      };
      audio.onwaiting = waitForData;
      audio.onplaying = () => {
        if (this.disposed || this.sessionSeq !== seq || failed || this.expireSleepTimer()) return;
        stopWaiting();
        this.coveredSentences.add(this.state.position.globalSentenceIndex);
        this.setState({ status: 'playing', isPlaying: true });
        this.startSnapshotInterval();
        this.triggerNextTermPrefetch();
        observe();
      };

      audio.ontimeupdate = () => {
        if (this.disposed || this.sessionSeq !== seq || this.expireSleepTimer()) return;
        if (needsExplicitSeek && !didSeek) {
          applyPendingSeek();
          if (!didSeek) return;
        }
        const dur =
          Number.isFinite(this.localDuration(audio)) && this.localDuration(audio) > 0
            ? this.localDuration(audio)
            : this.state.position.durationSec;
        if (dur === null || dur <= 0) return;
        if (!audio.paused && !audio.seeking) observe();

        if (this.state.sentenceLoop) {
          const loopSpan = computeSentenceSpan(
            term,
            this.state.position.stageIndex,
            this.state.position.sentenceIndex,
            dur,
            exactStarts,
            exactSentences
          );
          if (loopSpan && this.localTime(audio) >= loopSpan[1] - 0.03) {
            this.seekAudio(audio, loopSpan[0]);
            return;
          }
        }

        const nextStage = classifyStage(this.localTime(audio), dur, exactStarts, thresholds);
        const nextSent = classifySentence(
          this.localTime(audio),
          term,
          nextStage,
          dur,
          exactStarts,
          exactSentences
        );
        const nextGlobal = toGlobalSentenceIndex(term, nextStage, nextSent);
        this.coveredSentences.add(nextGlobal);

        this.updatePosition({
          stageIndex: nextStage,
          sentenceIndex: nextSent,
          globalSentenceIndex: nextGlobal,
          currentTimeSec: this.localTime(audio),
          durationSec: dur,
          hasExactTiming: Boolean(exactStarts),
        });
        if (this.chapter && (audio.currentTime >= this.chapter.end || audio.ended) && !audio.seeking &&
            this.chapter !== this.chapterSource?.chapters.at(-1)) {
          this.detachAudioHandlers();
          this.commitNaturalEnd(seq);
        }
      };

      audio.onended = () => {
        if (this.disposed || this.sessionSeq !== seq) return;
        if (this.state.sentenceLoop && this.expireSleepTimer()) return;
        const dur =
          Number.isFinite(this.localDuration(audio)) && this.localDuration(audio) > 0
            ? this.localDuration(audio)
            : this.state.position.durationSec;

        if (this.state.sentenceLoop && dur !== null && dur > 0) {
          const loopSpan = computeSentenceSpan(
            term,
            this.state.position.stageIndex,
            this.state.position.sentenceIndex,
            dur,
            exactStarts,
            exactSentences
          );
          if (loopSpan) {
            this.seekAudio(audio, loopSpan[0]);
            void audio.play().catch(() => {});
            return;
          }
        }

        observe();
        this.coveredSentences.add(this.state.position.globalSentenceIndex);
        this.commitNaturalEnd(seq);
      };

      audio.onpause = () => {
        if (this.disposed || this.sessionSeq !== seq) return;
        if (this.internalPauseGuard || audio.ended || !audio.paused) return;
        // A background pause may be delivered before the pending timeupdate.
        if (this.state.status === 'playing' && !audio.seeking && didSeek) {
          audio.ontimeupdate?.();
          if (this.endedCommittedSeq === seq) return;
        }
        this.handleExternalInterruption(seq);
      };

      audio.onerror = () => {
        handleMp3Failure(shouldBlacklistAudioError(audio.error?.code));
      };

      if (continuous) {
        if (!audio.paused) audio.onplaying();
        // If the browser suspended JS, advance one queue item at a time until
        // local position agrees with the running media clock.
        queueMicrotask(() => {
          if (this.sessionSeq !== seq || this.disposed) return;
          audio.ontimeupdate?.();
          if (audio.ended) audio.onended?.();
          else if (audio.paused) audio.onpause?.();
        });
        return;
      }
      waitForData();
      void audio
        .play()
        .then(() => {
          if (this.disposed || this.sessionSeq !== seq || failed || this.endedCommittedSeq === seq) return;
          this.applyRateToAudio(audio);
          applyPendingSeek();
          stopWaiting();
          if (this.state.status !== 'playing' || !this.snapshotIntervalId) audio.onplaying?.();
        })
        .catch((err: unknown) => {
          if (this.disposed || this.sessionSeq !== seq) return;
          const errName = (err as { name?: string } | null)?.name;
          stopWaiting();
          if (failed) return;
          if (errName === 'NotAllowedError') {
            this.detachAudioHandlers();
            this.stopSnapshotInterval();
            this.setState({
              status: 'paused',
              isPlaying: false,
              error: {
                kind: 'autoplay-blocked',
                message: '浏览器限制自动播放，点一下开始收听',
                recoverable: true,
              },
            });
            return;
          }
          handleMp3Failure(
            errName === 'NotSupportedError' || shouldBlacklistAudioError(audio.error?.code)
          );
        });
    };

    if (!shouldPlaySplitTitle) {
      startBodyMp3();
      return;
    }

    // Play split title clip on the SAME persistent HTMLAudioElement
    this.titleAnnouncedTermId = term.id;
    this.isTitlePhase = true;
    this.loadedBodyTermId = null;
    this.pauseAudioSilently();
    audio.preload = 'auto';
    audio.src = titleUrl;
    this.applyRateToAudio(audio);

    this.setState({
      status: 'loading',
      isPlaying: true,
      engine: 'mp3',
      availability: 'recorded',
      error: null,
      position: {
        ...this.state.position,
        stageIndex: 0,
        sentenceIndex: 0,
        globalSentenceIndex: 0,
        totalSentences: flattenSentenceCount(term),
        currentTimeSec: 0,
        hasExactTiming: Boolean(exactStarts),
      },
    });

    let titleHandled = false;
    const finishTitle = (immediate: boolean, blacklistTitle: boolean) => {
      if (titleHandled || this.disposed || this.sessionSeq !== seq) return;
      titleHandled = true;
      this.detachAudioHandlers();
      if (blacklistTitle) markAudioUrlMissing(titleUrl);
      if (immediate) {
        startBodyMp3();
      } else {
        this.scheduleTimer(() => {
          if (this.sessionSeq === seq) startBodyMp3();
        }, 160);
      }
    };

    audio.onloadedmetadata = () => {
      if (this.sessionSeq === seq) this.applyRateToAudio(audio);
    };
    audio.onplaying = () => {
      if (this.sessionSeq === seq) this.setState({ status: 'playing', isPlaying: true });
    };
    audio.onended = () => finishTitle(false, false);
    audio.onerror = () => finishTitle(true, shouldBlacklistAudioError(audio.error?.code));
    audio.onpause = () => {
      if (this.disposed || this.sessionSeq !== seq) return;
      if (this.internalPauseGuard || audio.ended) return;
      this.handleExternalInterruption(seq);
    };

    void audio
      .play()
      .then(() => {
        if (this.disposed || this.sessionSeq !== seq || titleHandled) return;
        this.applyRateToAudio(audio);
        this.setState({ status: 'playing', isPlaying: true });
      })
      .catch((err: unknown) => {
        if (this.disposed || this.sessionSeq !== seq) return;
        const errName = (err as { name?: string } | null)?.name;
        if (errName === 'AbortError') return;
        if (errName === 'NotAllowedError') {
          this.detachAudioHandlers();
          this.isTitlePhase = false;
          this.titleAnnouncedTermId = null;
          this.setState({
            status: 'paused',
            isPlaying: false,
            error: {
              kind: 'autoplay-blocked',
              message: '浏览器限制自动播放，点一下开始收听',
              recoverable: true,
            },
          });
          return;
        }
        finishTitle(true, errName === 'NotSupportedError');
      });
  }

  private startSpeechPlayback(
    term: TermEntry,
    startStage: number,
    startSentence: number,
    skipTitle: boolean,
    seq: number
  ): void {
    const synth = this.env.getSpeechSynthesis();
    if (!this.env.isSpeechAvailable() || !synth) {
      this.setState({
        status: 'error',
        isPlaying: false,
        engine: 'text-only',
        availability: 'text-only',
        position: {
          ...this.state.position,
          stageIndex: startStage,
          sentenceIndex: startSentence,
          globalSentenceIndex: toGlobalSentenceIndex(term, startStage, startSentence),
          totalSentences: flattenSentenceCount(term),
          durationSec: null,
          hasExactTiming: false,
        },
        error: {
          kind: 'speech-unavailable',
          message: '当前浏览器不支持系统朗读，可阅读文字讲解或跳过。',
          recoverable: true,
        },
      });
      return;
    }

    this.cancelSpeech();

    const totalSentences = flattenSentenceCount(term);
    this.setState({
      status: 'playing',
      isPlaying: true,
      engine: 'speech',
      availability: isTermRecorded(term.id, term.audioUrl) ? 'recorded' : 'speech-only',
      error: null,
      position: {
        stageIndex: startStage,
        sentenceIndex: startSentence,
        globalSentenceIndex: toGlobalSentenceIndex(term, startStage, startSentence),
        totalSentences,
        currentTimeSec: 0,
        durationSec: null,
        hasExactTiming: false,
      },
    });
    this.startSnapshotInterval();

    const failSpeechInPlace = (message: string) => {
      if (this.disposed || this.sessionSeq !== seq) return;
      this.invalidateActiveSession();
      this.setState({
        status: 'error',
        isPlaying: false,
        error: {
          kind: 'speech-unavailable',
          message,
          recoverable: true,
        },
      });
    };

    const speakSingleChunk = (
      chunk: string,
      onChunkDone: () => void,
      pauseAfterMs: number
    ) => {
      if (this.disposed || this.sessionSeq !== seq || this.expireSleepTimer()) return;
      const currentSynth = this.env.getSpeechSynthesis();
      if (!this.env.isSpeechAvailable() || !currentSynth) {
        failSpeechInPlace('系统朗读不可用，可重试、阅读文字或跳过。');
        return;
      }

      const startedAt = this.env.now();
      let done = false;
      let hadBoundary = false;

      const voices = currentSynth.getVoices?.() ?? [];
      const voice = pickBestZhVoice(voices);
      if (!voice && voices.length) {
        failSpeechInPlace('未找到中文语音。可展开全文阅读，或安装中文语音后重试。');
        return;
      }
      const speechRate = computeSpeechRate(this.options.rate, voice);
      const utter = this.env.createUtterance(chunk);
      utter.lang = 'zh-CN';
      utter.rate = speechRate;
      utter.pitch = 1.0;
      if (voice) utter.voice = voice;
      this.activeUtterance = utter;

      const watchdogMs = Math.max(
        12000,
        Math.round(computeReadingTimerMs(chunk.length, speechRate) * 3) + 4000
      );
      const watchdogId = this.scheduleTimer(() => {
        if (done || this.sessionSeq !== seq) return;
        done = true;
        if (this.activeUtterance === utter) this.activeUtterance = null;
        failSpeechInPlace('系统朗读无响应，请重试、阅读文字或跳过。');
      }, watchdogMs);

      const clearWatchdog = () => {
        if (this.activeTimerIds.has(watchdogId)) {
          this.env.clearTimeout(watchdogId);
          this.activeTimerIds.delete(watchdogId);
        }
      };

      utter.onboundary = () => {
        hadBoundary = true;
      };

      utter.onend = () => {
        clearWatchdog();
        if (done || this.disposed || this.sessionSeq !== seq) return;
        done = true;
        if (this.activeUtterance === utter) this.activeUtterance = null;

        const elapsed = this.env.now() - startedAt;
        if (elapsed < MIN_SPEECH_ELAPSED_MS && !hadBoundary) {
          failSpeechInPlace('系统朗读未能正常发声，请重试、阅读文字或跳过。');
          return;
        }

        if (pauseAfterMs <= 0) {
          onChunkDone();
        } else {
          this.scheduleTimer(() => {
            if (this.sessionSeq === seq) onChunkDone();
          }, pauseAfterMs);
        }
      };

      utter.onerror = (ev) => {
        clearWatchdog();
        if (ev?.error === 'canceled' || ev?.error === 'interrupted') return;
        if (done || this.disposed || this.sessionSeq !== seq) return;
        done = true;
        if (this.activeUtterance === utter) this.activeUtterance = null;
        failSpeechInPlace('系统朗读发生错误，请重试、阅读文字或跳过。');
      };

      try {
        currentSynth.speak(utter);
      } catch {
        clearWatchdog();
        failSpeechInPlace('系统朗读启动失败，请重试、阅读文字或跳过。');
      }
    };

    const speakTextSegment = (
      text: string,
      onComplete: () => void,
      pauseAfterMs: number,
      isTitle: boolean
    ) => {
      const chunks = isTitle ? [text] : splitSpeechChunks(text);
      if (!chunks.length) {
        onComplete();
        return;
      }
      const runChunk = (chunkIdx: number) => {
        if (this.disposed || this.sessionSeq !== seq) return;
        const isLast = chunkIdx === chunks.length - 1;
        speakSingleChunk(
          chunks[chunkIdx],
          () => (isLast ? onComplete() : runChunk(chunkIdx + 1)),
          isLast ? pauseAfterMs : 0
        );
      };
      runChunk(0);
    };

    const speakStage = (stageIdx: number, initialSent: number) => {
      if (this.disposed || this.sessionSeq !== seq) return;
      if (stageIdx >= term.stages.length) {
        this.commitNaturalEnd(seq);
        return;
      }

      const sents = sentencesAt(term, stageIdx);
      if (!sents.length) {
        speakStage(stageIdx + 1, 0);
        return;
      }

      const clampedSent = Math.max(0, Math.min(initialSent, sents.length - 1));
      const runSentence = (sIdx: number) => {
        if (this.disposed || this.sessionSeq !== seq) return;
        if (sIdx >= sents.length) {
          speakStage(stageIdx + 1, 0);
          return;
        }

        const globalIdx = toGlobalSentenceIndex(term, stageIdx, sIdx);
        this.updatePosition({
          stageIndex: stageIdx,
          sentenceIndex: sIdx,
          globalSentenceIndex: globalIdx,
        });

        const isLastSent = sIdx === sents.length - 1;
        speakTextSegment(
          sents[sIdx],
          () => {
            if (this.disposed || this.sessionSeq !== seq) return;
            this.coveredSentences.add(globalIdx);
            if (this.state.sentenceLoop) {
              runSentence(sIdx);
            } else if (isLastSent) {
              speakStage(stageIdx + 1, 0);
            } else {
              runSentence(sIdx + 1);
            }
          },
          scaleSpeechPause(
            this.state.sentenceLoop ? 240 : isLastSent ? 180 : 80,
            this.options.rate
          ),
          false
        );
      };

      runSentence(clampedSent);
    };

    const titleText = resolveSpokenTitle(term);
    const shouldSpeakTitle =
      startSentence === 0 &&
      shouldAnnounceSplitTitle(term, startStage, skipTitle, this.options.announceTitle) &&
      this.titleAnnouncedTermId !== term.id &&
      Boolean(titleText);

    this.titleAnnouncedTermId = term.id;

    if (shouldSpeakTitle) {
      speakTextSegment(
        titleText,
        () => speakStage(0, 0),
        scaleSpeechPause(150, this.options.rate),
        true
      );
    } else {
      speakStage(startStage, startSentence);
    }
  }

  private commitNaturalEnd(seq: number): void {
    if (this.disposed || this.sessionSeq !== seq) return;
    if (this.endedCommittedSeq === seq) return;
    this.endedCommittedSeq = seq;

    const term = this.options.term;
    if (!term) return;

    this.clearTimers();
    this.stopSnapshotInterval();
    this.detachAudioHandlers();

    const sleepTimerStopped = this.state.sleepTimer?.mode === 'end' || this.sleepDue();
    if (sleepTimerStopped) {
      this.clearSleepTimeout();
      this.pauseAudioSilently();
      this.abortPrefetch();
    }
    if (!sleepTimerStopped && this.options.loopMode === 'single') {
      if (this.options.chimeEnabled) this.env.playChime();
      this.coveredSentences.clear();
      this.updatePosition({
        stageIndex: 0,
        sentenceIndex: 0,
        globalSentenceIndex: 0,
        currentTimeSec: 0,
      });
      this.options.onSingleLoopEnd?.(playbackKey(term), { ...this.state.position });
      this.startPlaybackFrom(term, 0, 0, 0, true);
      return;
    }

    const totalSentences = flattenSentenceCount(term);
    const coveredSentences = Array.from(this.coveredSentences)
      .filter((i) => i >= 0 && i < totalSentences)
      .sort((a, b) => a - b);
    const coverageRatio =
      totalSentences > 0 ? Math.min(1, coveredSentences.length / totalSentences) : 1;

    if (!sleepTimerStopped && this.options.chimeEnabled) this.env.playChime();

    this.intervals.reset();
    this.emitPositionSnapshot();
    this.continueAfterEnd = !sleepTimerStopped;
    this.setState({
      sleepTimer: sleepTimerStopped ? null : this.state.sleepTimer,
      sleepStop: sleepTimerStopped ? 'end' : null,
      status: 'ended',
      isPlaying: false,
    });

    if (!sleepTimerStopped && this.chapter && this.chapter !== this.chapterSource?.chapters.at(-1)) {
      // An application refusing advancement must not leave detached audio playing.
      this.scheduleTimer(() => {
        if (this.sessionSeq === seq && this.state.status === 'ended') this.pauseAudioSilently();
      }, 3000);
    }
    this.options.onNaturalEnd({
      ...(sleepTimerStopped ? { sleepTimerStopped: true } : {}),
      termId: playbackKey(term),
      coverageRatio,
      coveredSentences,
      totalSentences,
    });
  }
}

export function createPlaybackSessionController(
  options: UsePlaybackSessionOptions,
  envOverrides?: Partial<PlaybackEnvironment>
): PlaybackSessionController {
  return new PlaybackSessionController(options, envOverrides);
}

export function usePlaybackSession(options: UsePlaybackSessionOptions): UsePlaybackSessionReturn {
  const [controller] = useState(() => new PlaybackSessionController(options, undefined, true));

  const [state, setState] = useState<PlaybackState>(() => controller.getState());

  useEffect(() => {
    controller.revive();
    void hydrateAudioManifestOnce();
    const unsubscribe = controller.subscribe(() => {
      setState(controller.getState());
    });
    return () => {
      unsubscribe();
      controller.dispose();
    };
  }, [controller]);

  useEffect(() => {
    controller.updateOptions(options);
  }, [controller, options]);

  const play = useCallback(() => controller.play(), [controller]);
  const pause = useCallback(() => controller.pause(), [controller]);
  const togglePlay = useCallback(() => controller.togglePlay(), [controller]);
  const seekToTime = useCallback((sec: number) => controller.seekToTime(sec), [controller]);
  const seekToSentence = useCallback(
    (stageIdx: number, sentIdx: number, opts?: SeekSentenceOptions) =>
      controller.seekToSentence(stageIdx, sentIdx, opts),
    [controller]
  );
  const replayPreviousSentence = useCallback(
    () => controller.replayPreviousSentence(),
    [controller]
  );
  const pauseForLab = useCallback(() => controller.pauseForLab(), [controller]);
  const exitLab = useCallback(() => controller.exitLab(), [controller]);
  const retry = useCallback(() => controller.retry(), [controller]);
  const clearError = useCallback(() => controller.clearError(), [controller]);
  const toggleSentenceLoop = useCallback(() => controller.toggleSentenceLoop(), [controller]);
  const skipNext = useCallback(() => controller.skipNext(), [controller]);
  const skipPrev = useCallback(() => controller.skipPrev(), [controller]);

  return {
    ...state,
    setSleepTimer: controller.setSleepTimer,
    play,
    pause,
    togglePlay,
    seekToTime,
    seekToSentence,
    replayPreviousSentence,
    pauseForLab,
    exitLab,
    retry,
    clearError,
    toggleSentenceLoop,
    skipNext,
    skipPrev,
  };
}
