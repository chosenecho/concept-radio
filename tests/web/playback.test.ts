import './fixtures/install';
import './fixtures/single';
import { listeningTerm } from '../../src/episodes';
import { createLibraryController, createMemoryStorageAdapter } from '../../src/library';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { termByIdMap } from '../../src/data';
import { AUDIO_SENTENCE_TIMINGS, AUDIO_STAGE_STARTS } from '../../src/data/audioTimings';
import {
  computePreviousSentenceTarget,
  createPlaybackSessionController,
  flattenSentenceCount,
  LEGACY_MERGED_TITLE_DISCIPLINES,
  PlaybackSessionController,
  resetMissingAudioCache,
  resolveTitleAudioUrl,
  splitSentences,
  type AudioElementLike,
  type NaturalEndPayload,
  type PlaybackEnvironment,
  type PlaybackPosition,
  type SpeechSynthesisLike,
  type SpeechUtteranceLike,
  type UsePlaybackSessionOptions,
  type WakeLockSentinelLike,
} from '../../src/playback';
import type { TermEntry } from '../../src/types';

function mustGetTerm(id: string): TermEntry {
  const term = termByIdMap.get(id);
  if (!term) {
    throw new Error(`Missing expected term: ${id}`);
  }
  return term;
}

class FakeAudioElement implements AudioElementLike {
  src = '';
  preload = '';
  currentTime = 0;
  duration = Number.NaN;
  ended = false;
  paused = true;
  readyState = 0;
  playbackRate = 1;
  defaultPlaybackRate = 1;
  error: { code?: number } | null = null;

  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  ontimeupdate: (() => void) | null = null;
  onloadedmetadata: (() => void) | null = null;
  onpause: (() => void) | null = null;
  onplaying: (() => void) | null = null;

  playCalls: string[] = [];
  pauseCalls = 0;
  loadCalls = 0;
  playImplementation: ((audio: FakeAudioElement) => Promise<void>) | null = null;

  play = (): Promise<void> => {
    this.playCalls.push(this.src);
    this.paused = false;
    this.ended = false;
    if (this.playImplementation) {
      return this.playImplementation(this);
    }
    return Promise.resolve();
  };

  pause = (): void => {
    this.pauseCalls += 1;
    this.paused = true;
  };

  load = (): void => {
    this.loadCalls += 1;
  };

  emitLoadedMetadata(durationSec: number): void {
    this.duration = durationSec;
    this.readyState = 4;
    this.onloadedmetadata?.();
  }

  emitTimeUpdate(timeSec: number): void {
    this.currentTime = timeSec;
    this.ontimeupdate?.();
  }

  emitEnded(): void {
    this.ended = true;
    this.paused = true;
    this.onended?.();
  }

  emitError(code = 4): void {
    this.error = { code };
    this.onerror?.();
  }

  emitExternalPause(): void {
    this.paused = true;
    this.ended = false;
    this.onpause?.();
  }
}

class FakeSpeechSynthesis implements SpeechSynthesisLike {
  utterances: SpeechUtteranceLike[] = [];
  canceledCount = 0;
  voices: SpeechSynthesisVoice[] = [
    {
      name: 'Microsoft Yunxi Online (Natural) - Chinese (Mainland)',
      lang: 'zh-CN',
      localService: false,
      default: true,
      voiceURI: 'yunxi',
    } as SpeechSynthesisVoice,
  ];
  onSpeak: ((utterance: SpeechUtteranceLike) => void) | null = null;

  speak = (utterance: SpeechUtteranceLike): void => {
    this.utterances.push(utterance);
    this.onSpeak?.(utterance);
  };

  cancel = (): void => {
    this.canceledCount += 1;
  };

  getVoices = (): SpeechSynthesisVoice[] => this.voices;
}

class FakeMediaSession {
  metadata: MediaMetadata | null = null;
  playbackState: MediaSessionPlaybackState = 'none';
  handlers = new Map<MediaSessionAction, MediaSessionActionHandler | null>();

  setActionHandler = (
    action: MediaSessionAction,
    handler: MediaSessionActionHandler | null
  ): void => {
    this.handlers.set(action, handler);
  };
}

interface FakeHarness {
  audio: FakeAudioElement;
  speech: FakeSpeechSynthesis;
  mediaSession: FakeMediaSession;
  wakeLockSentinel: WakeLockSentinelLike;
  wakeLockReleaseSpy: ReturnType<typeof vi.fn<() => Promise<void>>>;
  requestWakeLockSpy: ReturnType<typeof vi.fn<() => Promise<WakeLockSentinelLike | null>>>;
  playChimeSpy: ReturnType<typeof vi.fn<() => void>>;
  prefetchSpy: ReturnType<typeof vi.fn<(url: string, signal: AbortSignal) => void>>;
  speechAvailable: boolean;
  hasSpeechSynth: boolean;
  visibilityState: DocumentVisibilityState;
  setVisibility: (next: DocumentVisibilityState) => void;
  env: Partial<PlaybackEnvironment>;
}

function createFakeHarness(): FakeHarness {
  const audio = new FakeAudioElement();
  const speech = new FakeSpeechSynthesis();
  const mediaSession = new FakeMediaSession();
  const wakeLockReleaseSpy = vi.fn<() => Promise<void>>(async () => {});
  const wakeLockSentinel: WakeLockSentinelLike = { release: wakeLockReleaseSpy };
  const requestWakeLockSpy = vi.fn<() => Promise<WakeLockSentinelLike | null>>(
    async () => wakeLockSentinel
  );
  const playChimeSpy = vi.fn<() => void>();
  const prefetchSpy = vi.fn<(url: string, signal: AbortSignal) => void>();
  const visibilityListeners = new Set<() => void>();

  const harness: FakeHarness = {
    audio,
    speech,
    mediaSession,
    wakeLockSentinel,
    wakeLockReleaseSpy,
    requestWakeLockSpy,
    playChimeSpy,
    prefetchSpy,
    speechAvailable: true,
    hasSpeechSynth: true,
    visibilityState: 'visible',
    setVisibility: (next) => {
      harness.visibilityState = next;
      for (const listener of visibilityListeners) {
        listener();
      }
    },
    env: {
      createAudio: () => audio,
      isSpeechAvailable: () => harness.speechAvailable,
      getSpeechSynthesis: () => (harness.hasSpeechSynth ? speech : null),
      createUtterance: (text: string): SpeechUtteranceLike => ({
        text,
        lang: 'zh-CN',
        rate: 1,
        pitch: 1,
        voice: null,
        onend: null,
        onerror: null,
        onboundary: null,
      }),
      now: () => Date.now(),
      setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
      clearTimeout: (id) => globalThis.clearTimeout(id),
      setInterval: (fn, ms) => globalThis.setInterval(fn, ms),
      clearInterval: (id) => globalThis.clearInterval(id),
      playChime: playChimeSpy,
      prefetchAudio: prefetchSpy,
      requestWakeLock: requestWakeLockSpy,
      getVisibilityState: () => harness.visibilityState,
      subscribeVisibilityChange: (listener) => {
        visibilityListeners.add(listener);
        return () => {
          visibilityListeners.delete(listener);
        };
      },
      getMediaSession: () => mediaSession as unknown as MediaSession,
      createMediaMetadata: (init) => init as unknown as MediaMetadata,
    },
  };

  return harness;
}

function makeOptions(overrides: Partial<UsePlaybackSessionOptions> = {}): UsePlaybackSessionOptions {
  return {
    term: mustGetTerm('elec-ohm'),
    nextTerm: null,
    disciplineName: '电工原理',
    rate: 1,
    loopMode: 'all',
    chimeEnabled: false,
    announceTitle: true,
    keepScreenAwake: false,
    initialPosition: null,
    onNaturalEnd: vi.fn<(payload: NaturalEndPayload) => void>(),
    onSkipNext: vi.fn<() => void>(),
    onSkipPrev: vi.fn<() => void>(),
    onPositionSnapshot: vi.fn<(termId: string, pos: PlaybackPosition) => void>(),
    ...overrides,
  };
}

function makeSyntheticUnrecordedTerm(id = 'synthetic-unrecorded'): TermEntry {
  return {
    id,
    discipline: 'biology',
    level: 1,
    levelLabel: 'L1',
    term: '合成测试词条',
    enTerm: 'Synthetic Unrecorded',
    tagline: '用于测试无录音与语音回退路径',
    diagram: 'ohm',
    audioUrl: `/audio/biology/${id}.mp3`,
    stages: [
      {
        id: 's0',
        label: '直觉',
        spoken: '第一阶段第一句。第一阶段第二句。',
        highlightPart: 'core',
      },
      {
        id: 's1',
        label: '机制',
        spoken: '第二阶段第一句。第二阶段第二句。',
        highlightPart: 'flow',
      },
      {
        id: 's2',
        label: '应用',
        spoken: '第三阶段第一句。',
        highlightPart: 'system',
      },
    ],
    deconstruct: [],
    relatedIds: [],
  };
}

async function flushMicrotasks(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
}

describe('usePlaybackSession / PlaybackSessionController', () => {
  const controllers: PlaybackSessionController[] = [];

  function trackController(
    options: UsePlaybackSessionOptions,
    harness: FakeHarness
  ): PlaybackSessionController {
    const ctrl = createPlaybackSessionController(options, harness.env);
    controllers.push(ctrl);
    return ctrl;
  }

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
    resetMissingAudioCache();
  });

  afterEach(() => {
    while (controllers.length > 0) {
      controllers.pop()?.dispose();
    }
    resetMissingAudioCache();
    vi.useRealTimers();
  });

  describe('Android WebView background audio', () => {
    it('saves the visible position, ignores stale completions and resumes only after a tap', async () => {
      const h = createFakeHarness();
      h.env.embeddedAndroid = true;
      const save = vi.fn();
      const opts = makeOptions({ announceTitle: false, onPositionSnapshot: save });
      const c = trackController(opts, h);
      expect(c.getState().foregroundPlayback).toBe('required');
      c.play();
      await flushMicrotasks();
      h.audio.emitLoadedMetadata(60);
      h.audio.emitTimeUpdate(5);
      const oldEnd = h.audio.onended;
      h.audio.currentTime = 5.24;
      h.setVisibility('hidden');
      expect(h.audio.paused).toBe(true);
      expect(c.getState()).toMatchObject({ status: 'paused', foregroundPlayback: 'paused' });
      expect(save).toHaveBeenLastCalledWith(opts.term!.id, expect.objectContaining({ currentTimeSec: 5.24 }));
      oldEnd?.();
      c.play();
      await vi.advanceTimersByTimeAsync(90000);
      h.setVisibility('visible');
      expect(h.audio.playCalls).toHaveLength(1);
      expect(opts.onNaturalEnd).not.toHaveBeenCalled();
      expect(c.getState().position.currentTimeSec).toBeCloseTo(5.24);
      c.play();
      await flushMicrotasks();
      expect(h.audio.currentTime).toBeCloseTo(5.24);
      expect(h.audio.playCalls).toHaveLength(2);
      expect(c.getState().foregroundPlayback).toBe('required');
    });

    it('cancels a pending preload and blocks hidden auto-play on a new episode', async () => {
      const h = createFakeHarness();
      h.env.embeddedAndroid = true;
      const a = mustGetTerm('elec-ohm');
      const b = mustGetTerm('econ-opportunity-cost');
      const options = makeOptions({ term: a, nextTerm: b, chapterOrder: [a.id, b.id], announceTitle: false });
      const c = trackController(options, h);
      let pending: AbortSignal | undefined;
      vi.stubGlobal('location', { search: '?transport=blob' });
      vi.stubGlobal('fetch', vi.fn((_url: string, init: RequestInit) => new Promise((_resolve, reject) => {
        pending = init.signal ?? undefined;
        pending?.addEventListener('abort', () => reject(new Error('Cancelled')));
      })));
      try {
        c.play();
        expect(c.getState().status).toBe('loading');
        h.setVisibility('hidden');
        expect(pending?.aborted).toBe(true);
        c.updateOptions({ ...options, term: b, nextTerm: null, autoPlayOnChange: true });
        await flushMicrotasks();
        h.setVisibility('visible');
        expect(c.getState().isPlaying).toBe(false);
        expect(h.audio.playCalls).toHaveLength(0);
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it.each([
      ['Android 10; K; wv', true], ['Android 14; Pixel 8', false], ['X11; Linux x86_64', false],
    ])('keeps ordinary browser behavior separate for %s', async (platform, embedded) => {
      vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (' + platform + ') Chrome/145.0.0.0' });
      try {
        const h = createFakeHarness();
        const c = trackController(makeOptions({ announceTitle: false }), h);
        c.play();
        await flushMicrotasks();
        h.setVisibility('hidden');
        expect(h.audio.paused).toBe(embedded);
        expect(c.getState().isPlaying).toBe(!embedded);
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });

  describe('sleep timer', () => {
    it('uses the current chapter offset when enforcing a native file end', async () => {
      const h = createFakeHarness();
      const a = mustGetTerm('elec-ohm');
      const b = mustGetTerm('econ-opportunity-cost');
      const d = mustGetTerm('econ-comparative-advantage');
      const index = {
        version: 1, sha256: 'a'.repeat(64), url: '/m1b-chapters/aaaaaaaaaaaaaaaa.mp3',
        chapters: [a, b, d].map((term, i) => ({ key: term.id, termId: term.id, url: term.audioUrl,
          start: i * 40, end: (i + 1) * 40, revision: '1.0.0', sha256: 'b'.repeat(64) })),
      };
      vi.stubGlobal('location', { search: '?transport=merged' });
      vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => index })));
      try {
        const opts = makeOptions({ term: b, nextTerm: d, chapterOrder: [a.id, b.id, d.id], announceTitle: false });
        const c = trackController(opts, h);
        c.play();
        await vi.advanceTimersByTimeAsync(0);
        expect(h.audio.src).toBe(index.url);
        h.audio.emitLoadedMetadata(120);
        h.audio.emitTimeUpdate(46.25);
        c.setSleepTimer('end');
        await flushMicrotasks();
        expect(h.audio.src).toBe(b.audioUrl);
        h.audio.emitLoadedMetadata(40);
        expect(h.audio.currentTime).toBeCloseTo(6.25);
        h.audio.emitEnded();
        expect(c.getState().sleepStop).toBe('end');
        expect(opts.onNaturalEnd).toHaveBeenCalledTimes(1);
        expect(h.audio.paused).toBe(true);
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it('holds the real end once, suppresses looping and chimes, and continues only on request', async () => {
      const h = createFakeHarness();
      const opts = makeOptions({ announceTitle: false, loopMode: 'single', chimeEnabled: true,
        nextTerm: mustGetTerm('elec-vcr'), onSingleLoopEnd: vi.fn(), onContinueAfterSleep: vi.fn() });
      const c = trackController(opts, h);
      expect(c.getState().sleepTimer).toBeNull();
      c.play();
      await flushMicrotasks();
      c.toggleSentenceLoop();
      c.setSleepTimer('end');
      expect(c.getState().sentenceLoop).toBe(false);
      h.audio.emitLoadedMetadata(35);
      const stale = h.audio.onended;
      h.audio.emitEnded();
      stale?.();
      expect(c.getState()).toMatchObject({ status: 'ended', isPlaying: false, sleepTimer: null, sleepStop: 'end' });
      expect(opts.onNaturalEnd).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ sleepTimerStopped: true }));
      expect(opts.onSingleLoopEnd).not.toHaveBeenCalled();
      expect(opts.onSkipNext).not.toHaveBeenCalled();
      expect(h.playChimeSpy).not.toHaveBeenCalled();
      expect(h.audio.playCalls).toHaveLength(1);
      expect(opts.onContinueAfterSleep).not.toHaveBeenCalled();
      c.play();
      expect(opts.onContinueAfterSleep).toHaveBeenCalledTimes(1);
      c.updateOptions({ ...opts, term: opts.nextTerm!, nextTerm: null, autoPlayOnChange: true });
      await flushMicrotasks();
      expect(c.getState().sleepStop).toBeNull();
      h.audio.emitEnded();
      expect(opts.onSingleLoopEnd).toHaveBeenCalledTimes(1);
    });

    it('cancels the episode timer on actual manual transition and ignores stale events', async () => {
      const h = createFakeHarness();
      const opts = makeOptions({ announceTitle: false });
      const c = trackController(opts, h);
      c.play();
      await flushMicrotasks();
      const stale = h.audio.onended;
      c.setSleepTimer('end');
      c.skipNext();
      c.updateOptions({ ...opts, term: mustGetTerm('elec-vcr') });
      stale?.();
      expect(opts.onNaturalEnd).not.toHaveBeenCalled();
      expect(c.getState().sleepTimer).toBeNull();
      expect(c.getState().isPlaying).toBe(true);
    });

    it('keeps the wall deadline across pause, rate and track changes and persists the latest real time', async () => {
      const h = createFakeHarness();
      const opts = makeOptions({ announceTitle: false });
      const c = trackController(opts, h);
      c.setSleepTimer(15);
      const deadline = Date.now() + 900000;
      c.play();
      await flushMicrotasks();
      vi.advanceTimersByTime(300000);
      c.pause();
      vi.advanceTimersByTime(300000);
      c.play();
      c.updateOptions({ ...opts, rate: 1.5, term: mustGetTerm('elec-vcr') });
      await flushMicrotasks();
      h.audio.emitLoadedMetadata(60);
      h.audio.emitTimeUpdate(11);
      vi.advanceTimersByTime(299999);
      expect(c.getState()).toMatchObject({ isPlaying: true, sleepTimer: { deadline } });
      h.audio.currentTime = 15.75;
      vi.advanceTimersByTime(1);
      expect(c.getState()).toMatchObject({ status: 'paused', sleepTimer: null, sleepStop: 'minutes' });
      expect(h.audio.paused).toBe(true);
      expect(opts.onPositionSnapshot).toHaveBeenLastCalledWith('elec-vcr', expect.objectContaining({ currentTimeSec: 15.75 }));
      expect(opts.onSkipNext).not.toHaveBeenCalled();
      expect(opts.onNaturalEnd).not.toHaveBeenCalled();
      c.play();
      expect(h.audio.currentTime).toBe(15.75);
      expect(c.getState().sleepStop).toBeNull();
    });

    it.each(['visible', 'timeupdate', 'ended'])('checks absolute time after suspended JS on %s', async event => {
      const h = createFakeHarness();
      const opts = makeOptions({ announceTitle: false, loopMode: 'single' });
      const c = trackController(opts, h);
      c.play();
      await flushMicrotasks();
      h.audio.emitLoadedMetadata(40);
      c.setSleepTimer(30);
      h.setVisibility('hidden');
      vi.setSystemTime(Date.now() + 1801000);
      h.audio.currentTime = 22;
      if (event === 'visible') h.setVisibility('visible');
      else if (event === 'timeupdate') h.audio.emitTimeUpdate(22);
      else h.audio.emitEnded();
      expect(c.getState().sleepTimer).toBeNull();
      expect(c.getState().isPlaying).toBe(false);
      expect(h.audio.playCalls).toHaveLength(1);
      if (event !== 'ended') expect(c.getState().position.currentTimeSec).toBe(22);
      else expect(opts.onNaturalEnd).toHaveBeenCalledWith(expect.objectContaining({ sleepTimerStopped: true }));
    });

    it('replaces and cancels deadlines, leaves errors intact, and cleans up on dispose', async () => {
      const h = createFakeHarness();
      const c = trackController(makeOptions({ announceTitle: false }), h);
      c.setSleepTimer(15);
      c.setSleepTimer(60);
      vi.advanceTimersByTime(900000);
      expect(c.getState().sleepTimer).toMatchObject({ minutes: 60 });
      c.setSleepTimer(null);
      expect(vi.getTimerCount()).toBe(0);
      c.play();
      await flushMicrotasks();
      c.setSleepTimer(15);
      h.audio.emitError(2);
      vi.advanceTimersByTime(900000);
      expect(c.getState()).toMatchObject({ status: 'error', error: { kind: 'network' }, sleepTimer: null });
      c.setSleepTimer(60);
      c.dispose();
      expect(vi.getTimerCount()).toBe(0);
      expect(trackController(makeOptions(), h).getState().sleepTimer).toBeNull();
    });

    it('stops a pending play request without late resurrection', async () => {
      const h = createFakeHarness();
      const c = trackController(makeOptions({ announceTitle: false }), h);
      c.setSleepTimer(15);
      vi.advanceTimersByTime(899999);
      c.play();
      vi.advanceTimersByTime(1);
      await flushMicrotasks();
      expect(c.getState()).toMatchObject({ status: 'paused', isPlaying: false, sleepTimer: null });
      expect(h.audio.paused).toBe(true);
    });
  });

  // --------------------------------------------------------------------------
  // 1. computePreviousSentenceTarget
  // --------------------------------------------------------------------------
  describe('1. computePreviousSentenceTarget', () => {
    it('stays at (0,0), steps back within stage, and crosses stage boundaries to previous stage last sentence', () => {
      const term = mustGetTerm('cs-async-event-loop');
      const stage0Sents = splitSentences(term.stages[0].spoken);
      const stage1Sents = splitSentences(term.stages[1].spoken);
      expect(stage0Sents.length).toBeGreaterThan(1);
      expect(stage1Sents.length).toBeGreaterThan(1);

      expect(computePreviousSentenceTarget(term, 0, 0)).toEqual({
        stageIndex: 0,
        sentenceIndex: 0,
      });

      expect(computePreviousSentenceTarget(term, 1, 2)).toEqual({
        stageIndex: 1,
        sentenceIndex: 1,
      });
      expect(computePreviousSentenceTarget(term, 1, 1)).toEqual({
        stageIndex: 1,
        sentenceIndex: 0,
      });

      expect(computePreviousSentenceTarget(term, 1, 0)).toEqual({
        stageIndex: 0,
        sentenceIndex: stage0Sents.length - 1,
      });

      expect(computePreviousSentenceTarget(term, 2, 0)).toEqual({
        stageIndex: 1,
        sentenceIndex: stage1Sents.length - 1,
      });
    });

    it('skips empty spoken stages when stepping backward across stages', () => {
      const termWithEmptyStage: TermEntry = {
        ...makeSyntheticUnrecordedTerm('empty-stage-term'),
        stages: [
          { id: 's0', label: 'S0', spoken: '甲句。乙句。', highlightPart: 'core' },
          { id: 's1', label: 'S1', spoken: '   ', highlightPart: 'flow' },
          { id: 's2', label: 'S2', spoken: '丙句。', highlightPart: 'system' },
        ],
      };

      expect(computePreviousSentenceTarget(termWithEmptyStage, 2, 0)).toEqual({
        stageIndex: 0,
        sentenceIndex: 1,
      });
    });
  });

  // --------------------------------------------------------------------------
  // 2. Rapid track switching invalidates stale callbacks
  // --------------------------------------------------------------------------
  describe('2. rapid track switching invalidates stale callbacks', () => {
    it('ignores stale MP3 onended, onerror, and deferred play resolution from an old term after switching', async () => {
      const harness = createFakeHarness();
      const termA = mustGetTerm('elec-ohm');
      const termB = mustGetTerm('elec-ac-dc');
      const onNaturalEnd = vi.fn<(payload: NaturalEndPayload) => void>();

      let resolveDeferredPlayA!: () => void;
      harness.audio.playImplementation = () =>
        new Promise<void>((resolve) => {
          resolveDeferredPlayA = resolve;
        });

      const optsA = makeOptions({ term: termA, onNaturalEnd });
      const ctrl = trackController(optsA, harness);

      ctrl.play();
      const staleOnEnded = harness.audio.onended;
      const staleOnError = harness.audio.onerror;
      expect(staleOnEnded).toBeTypeOf('function');
      expect(staleOnError).toBeTypeOf('function');

      // Switch rapidly to termB while termA's play() promise is still pending
      harness.audio.playImplementation = null;
      ctrl.updateOptions(makeOptions({ term: termB, onNaturalEnd }));
      await flushMicrotasks();

      expect(ctrl.getState().status).toBe('playing');
      expect(harness.audio.src).toBe(termB.audioUrl);

      // Fire stale callbacks from termA
      resolveDeferredPlayA();
      await flushMicrotasks();
      staleOnEnded?.();
      staleOnError?.();
      await flushMicrotasks();

      expect(onNaturalEnd).not.toHaveBeenCalled();
      expect(ctrl.getState().status).toBe('playing');
      expect(ctrl.getState().error).toBeNull();
      expect(ctrl.getState().position.totalSentences).toBe(flattenSentenceCount(termB));
      expect(harness.audio.src).toBe(termB.audioUrl);
      expect(harness.audio.paused).toBe(false);
      expect(harness.audio.onended).toBeTypeOf('function');
    });

    it('ignores stale speech utterance onend and onerror from an old term after switching', async () => {
      const harness = createFakeHarness();
      const termA = makeSyntheticUnrecordedTerm('speech-a');
      const termB = makeSyntheticUnrecordedTerm('speech-b');
      const onNaturalEnd = vi.fn<(payload: NaturalEndPayload) => void>();

      const optsA = makeOptions({ term: termA, announceTitle: false, onNaturalEnd });
      const ctrl = trackController(optsA, harness);

      ctrl.play();
      expect(harness.speech.utterances.length).toBe(1);
      const staleUtteranceA = harness.speech.utterances[0];

      // Switch to termB
      ctrl.updateOptions(makeOptions({ term: termB, announceTitle: false, onNaturalEnd }));
      expect(harness.speech.utterances.length).toBe(2);
      const posAfterSwitch = ctrl.getState().position;

      // Advance time past MIN_SPEECH_ELAPSED_MS and trigger stale utterance callbacks
      await vi.advanceTimersByTimeAsync(200);
      staleUtteranceA.onend?.();
      staleUtteranceA.onerror?.({ error: 'synthesis-failed' });
      await vi.advanceTimersByTimeAsync(500);

      expect(onNaturalEnd).not.toHaveBeenCalled();
      expect(ctrl.getState().status).toBe('playing');
      expect(ctrl.getState().error).toBeNull();
      expect(ctrl.getState().position.stageIndex).toBe(posAfterSwitch.stageIndex);
      expect(ctrl.getState().position.sentenceIndex).toBe(posAfterSwitch.sentenceIndex);
    });
  });

  // --------------------------------------------------------------------------
  // 3. Natural end commits ONCE per session
  // --------------------------------------------------------------------------
  describe('3. natural end commits strictly once per session', () => {
    it('settles each single loop separately without advancing or combining complementary halves', async () => {
      const harness = createFakeHarness();
      const term = mustGetTerm('elec-ohm');
      const library = createLibraryController(createMemoryStorageAdapter());
      const onNaturalEnd = vi.fn();
      const onSingleLoopEnd = vi.fn((termId: string, position: PlaybackPosition) => {
        library.recordPlayback({
          termId, revision: 'test', position, durationSec: position.durationSec, event: 'end',
          ranges: library.getState().history.length ? [[23, 46.68]] : [[0, 23]],
        });
      });
      const ctrl = trackController(makeOptions({
        term, loopMode: 'single', announceTitle: false, onNaturalEnd, onSingleLoopEnd,
      }), harness);
      ctrl.play();
      for (let round = 1; round <= 2; round++) {
        await flushMicrotasks();
        harness.audio.emitLoadedMetadata(46.68);
        const end = harness.audio.onended;
        end?.();
        end?.();
        expect(onSingleLoopEnd).toHaveBeenCalledTimes(round);
        expect(onSingleLoopEnd).toHaveBeenLastCalledWith(term.id, expect.objectContaining({
          currentTimeSec: 0, stageIndex: 0, sentenceIndex: 0, durationSec: 46.68,
        }));
      }
      expect(onNaturalEnd).not.toHaveBeenCalled();
      expect(library.getState().history[0]).toMatchObject({
        naturalEnds: 2, naturalCompletions: 0, passRanges: [], maxCoverageRatio: 1,
      });
    });

    it('invokes onNaturalEnd strictly once even if MP3 onended fires twice', async () => {
      const harness = createFakeHarness();
      const term = mustGetTerm('elec-ohm');
      const onNaturalEnd = vi.fn<(payload: NaturalEndPayload) => void>();
      const ctrl = trackController(makeOptions({ term, onNaturalEnd }), harness);

      ctrl.play();
      await flushMicrotasks();
      harness.audio.emitLoadedMetadata(46.68);

      const endHandler = harness.audio.onended;
      expect(endHandler).toBeTypeOf('function');

      endHandler?.();
      endHandler?.();

      expect(onNaturalEnd).toHaveBeenCalledTimes(1);
      expect(onNaturalEnd.mock.calls[0][0].termId).toBe(term.id);
      expect(ctrl.getState().status).toBe('ended');
      expect(ctrl.getState().isPlaying).toBe(false);
    });
  });

  // --------------------------------------------------------------------------
  // 4. Coverage tracking: no double-counting on replay
  // --------------------------------------------------------------------------
  describe('4. coverage tracking prevents double-counting when sentences are replayed', () => {
    it('keeps coverageRatio <= 1 and coveredSentences unique across repeated playback', async () => {
      const harness = createFakeHarness();
      const term = mustGetTerm('elec-ohm');
      const totalSentences = flattenSentenceCount(term);
      expect(totalSentences).toBeGreaterThan(3);

      const onNaturalEnd = vi.fn<(payload: NaturalEndPayload) => void>();
      const ctrl = trackController(makeOptions({ term, onNaturalEnd }), harness);

      ctrl.play();
      await flushMicrotasks();
      harness.audio.emitLoadedMetadata(46.68);

      const exactTimings = AUDIO_SENTENCE_TIMINGS[term.id];
      const sent0Mid = (exactTimings[0][0][0] + exactTimings[0][0][1]) / 2;

      // Replay sentence 0 many times via timeupdates and seekToSentence
      for (let i = 0; i < 6; i++) {
        harness.audio.emitTimeUpdate(sent0Mid);
        ctrl.seekToSentence(0, 0, { autoPlay: true });
      }
      await flushMicrotasks();

      harness.audio.emitEnded();

      expect(onNaturalEnd).toHaveBeenCalledTimes(1);
      const payload = onNaturalEnd.mock.calls[0][0];
      expect(payload.totalSentences).toBe(totalSentences);
      expect(payload.coveredSentences).toEqual([0]);
      expect(new Set(payload.coveredSentences).size).toBe(payload.coveredSentences.length);
      expect(payload.coverageRatio).toBeLessThanOrEqual(1);
      expect(payload.coverageRatio).toBeCloseTo(1 / totalSentences, 5);
    });

    it('bounds coverageRatio to 1 when all sentences are visited and replayed', async () => {
      const harness = createFakeHarness();
      const term = mustGetTerm('elec-ohm');
      const totalSentences = flattenSentenceCount(term);
      const exactTimings = AUDIO_SENTENCE_TIMINGS[term.id];

      const onNaturalEnd = vi.fn<(payload: NaturalEndPayload) => void>();
      const ctrl = trackController(makeOptions({ term, onNaturalEnd }), harness);

      ctrl.play();
      await flushMicrotasks();
      harness.audio.emitLoadedMetadata(46.68);

      // Visit every sentence twice
      for (let pass = 0; pass < 2; pass++) {
        for (const stageSpans of exactTimings) {
          for (const [start, end] of stageSpans) {
            harness.audio.emitTimeUpdate((start + end) / 2);
          }
        }
      }

      harness.audio.emitEnded();

      expect(onNaturalEnd).toHaveBeenCalledTimes(1);
      const payload = onNaturalEnd.mock.calls[0][0];
      expect(payload.coveredSentences).toHaveLength(totalSentences);
      expect(new Set(payload.coveredSentences).size).toBe(totalSentences);
      expect(payload.coverageRatio).toBe(1);
    });
  });

  // --------------------------------------------------------------------------
  // 5. No silent fake timer advancement on failure / no-audio
  // --------------------------------------------------------------------------
  describe('5. no silent timer advancement on no-audio or speech failure', () => {
    it('stops on an incompatible voice list and picks up a newly installed voice on retry', async () => {
      const harness = createFakeHarness();
      const [chinese] = harness.speech.voices;
      harness.speech.voices = [{ ...chinese, name: 'English', lang: 'en-US' }];
      const onNaturalEnd = vi.fn();
      const ctrl = trackController(makeOptions({
        term: makeSyntheticUnrecordedTerm('missing-zh'),
        initialPosition: { stageIndex: 1, sentenceIndex: 1 }, onNaturalEnd,
      }), harness);
      ctrl.play();
      await vi.advanceTimersByTimeAsync(30_000);
      expect(ctrl.getState().error?.message).toContain('未找到中文语音');
      expect(ctrl.getState().position).toMatchObject({ stageIndex: 1, sentenceIndex: 1 });
      expect(harness.speech.utterances).toHaveLength(0);
      expect(onNaturalEnd).not.toHaveBeenCalled();
      harness.speech.voices.push(chinese);
      ctrl.play();
      expect(harness.speech.utterances[0].voice).toBe(chinese);
    });

    it('still requests Chinese when the browser has not enumerated voices yet', () => {
      const harness = createFakeHarness();
      harness.speech.voices = [];
      const ctrl = trackController(makeOptions({ term: makeSyntheticUnrecordedTerm('pending-zh') }), harness);
      ctrl.play();
      expect(harness.speech.utterances[0].lang).toBe('zh-CN');
    });

    it('stops in error state in place and never advances or skips when term has no MP3 and speech is unavailable', async () => {
      const harness = createFakeHarness();
      harness.speechAvailable = false;
      harness.hasSpeechSynth = false;

      const unrecorded = makeSyntheticUnrecordedTerm('no-audio-1');
      const onNaturalEnd = vi.fn<(payload: NaturalEndPayload) => void>();
      const onSkipNext = vi.fn<() => void>();

      const ctrl = trackController(
        makeOptions({
          term: unrecorded,
          initialPosition: { stageIndex: 1, sentenceIndex: 1 },
          onNaturalEnd,
          onSkipNext,
        }),
        harness
      );

      ctrl.play();
      const state = ctrl.getState();
      expect(state.status).toBe('error');
      expect(state.isPlaying).toBe(false);
      expect(state.engine).toBe('text-only');
      expect(state.error?.kind).toBe('no-audio');
      expect(state.position.stageIndex).toBe(1);
      expect(state.position.sentenceIndex).toBe(1);

      await vi.advanceTimersByTimeAsync(120_000);

      expect(onNaturalEnd).not.toHaveBeenCalled();
      expect(onSkipNext).not.toHaveBeenCalled();
      expect(ctrl.getState().status).toBe('error');
      expect(ctrl.getState().position.stageIndex).toBe(1);
      expect(ctrl.getState().position.sentenceIndex).toBe(1);
    });

    it('stops in place when MP3 fails and speech is unavailable, without firing onNaturalEnd or onSkipNext', async () => {
      const harness = createFakeHarness();
      harness.speechAvailable = false;

      const term = mustGetTerm('elec-ohm');
      const onNaturalEnd = vi.fn<(payload: NaturalEndPayload) => void>();
      const onSkipNext = vi.fn<() => void>();

      const ctrl = trackController(
        makeOptions({
          term,
          initialPosition: { stageIndex: 1, sentenceIndex: 2 },
          onNaturalEnd,
          onSkipNext,
        }),
        harness
      );

      ctrl.play();
      await flushMicrotasks();
      harness.audio.emitError(4);

      const state = ctrl.getState();
      expect(state.status).toBe('error');
      expect(state.isPlaying).toBe(false);
      expect(state.error?.kind).toBe('no-audio');
      expect(state.position.stageIndex).toBe(1);
      expect(state.position.sentenceIndex).toBe(2);

      await vi.advanceTimersByTimeAsync(120_000);

      expect(onNaturalEnd).not.toHaveBeenCalled();
      expect(onSkipNext).not.toHaveBeenCalled();
      expect(ctrl.getState().position.stageIndex).toBe(1);
      expect(ctrl.getState().position.sentenceIndex).toBe(2);
    });

    it('starts only once when a playing original is switched to the edited version', async () => {
      const base = mustGetTerm('econ-opportunity-cost');
      const term = listeningTerm(base);
      const harness = createFakeHarness();
      const ctrl = trackController(makeOptions({ term: base, announceTitle: false }), harness);
      ctrl.play();
      await flushMicrotasks();
      ctrl.updateOptions(makeOptions({ term, announceTitle: false }));
      ctrl.play();
      await flushMicrotasks();
      expect(harness.audio.playCalls).toEqual([base.audioUrl, term.audioUrl]);
    });

    it('never substitutes system speech or a title clip for a failed edited episode', async () => {
      const term = listeningTerm(mustGetTerm('econ-opportunity-cost'));
      const harness = createFakeHarness();
      harness.speechAvailable = true;
      const ctrl = trackController(makeOptions({ term, announceTitle: true }), harness);
      ctrl.play();
      await flushMicrotasks();
      harness.audio.emitError(4);
      expect(ctrl.getState().status).toBe('error');
      expect(harness.speech.utterances).toHaveLength(0);
      ctrl.retry();
      await flushMicrotasks();
      expect(harness.audio.playCalls).toEqual([term.audioUrl, term.audioUrl]);
      expect(ctrl.getState().position.currentTimeSec).toBe(0);
    });

    it('retains the episode clock when play is used to recover from a recording error', async () => {
      const term = listeningTerm(mustGetTerm('econ-opportunity-cost'));
      const harness = createFakeHarness();
      const ctrl = trackController(makeOptions({ term }), harness);
      ctrl.play();
      await flushMicrotasks();
      harness.audio.emitLoadedMetadata(term.episode!.duration);
      harness.audio.emitTimeUpdate(51.8);
      harness.audio.emitError(4);
      expect(ctrl.getState().position.currentTimeSec).toBeCloseTo(51.8);
      expect(ctrl.getState().position.hasExactTiming).toBe(true);
      ctrl.play();
      await flushMicrotasks();
      harness.audio.emitLoadedMetadata(term.episode!.duration);
      expect(harness.audio.playCalls).toEqual([term.audioUrl, term.audioUrl]);
      expect(harness.audio.currentTime).toBeCloseTo(51.8);
    });

    it('retries an unavailable recording from the saved position on explicit retry', async () => {
      const term = mustGetTerm('elec-ohm');
      const harness = createFakeHarness();
      harness.speechAvailable = false;
      const ctrl = trackController(makeOptions({ term }), harness);
      ctrl.play();
      await flushMicrotasks();
      harness.audio.emitLoadedMetadata(46.84);
      harness.audio.emitTimeUpdate(17.3);
      harness.audio.emitError(4);
      expect(ctrl.getState().status).toBe('error');
      ctrl.retry();
      await flushMicrotasks();
      harness.audio.emitLoadedMetadata(46.84);
      expect(harness.audio.playCalls).toEqual([term.audioUrl, term.audioUrl]);
      expect(ctrl.getState().position.currentTimeSec).toBeCloseTo(17.3);
      expect(ctrl.getState().status).toBe('playing');
    });

    it('stops in error state in place when speech fires a non-canceled error', async () => {
      const harness = createFakeHarness();
      const unrecorded = makeSyntheticUnrecordedTerm('speech-err-1');
      const onNaturalEnd = vi.fn<(payload: NaturalEndPayload) => void>();
      const onSkipNext = vi.fn<() => void>();

      const ctrl = trackController(
        makeOptions({
          term: unrecorded,
          announceTitle: false,
          initialPosition: { stageIndex: 1, sentenceIndex: 1 },
          onNaturalEnd,
          onSkipNext,
        }),
        harness
      );

      ctrl.play();
      expect(harness.speech.utterances).toHaveLength(1);
      const utter = harness.speech.utterances[0];

      utter.onerror?.({ error: 'synthesis-failed' });

      const state = ctrl.getState();
      expect(state.status).toBe('error');
      expect(state.isPlaying).toBe(false);
      expect(state.error?.kind).toBe('speech-unavailable');
      expect(state.position.stageIndex).toBe(1);
      expect(state.position.sentenceIndex).toBe(1);

      await vi.advanceTimersByTimeAsync(120_000);

      expect(onNaturalEnd).not.toHaveBeenCalled();
      expect(onSkipNext).not.toHaveBeenCalled();
      expect(ctrl.getState().status).toBe('error');
      expect(ctrl.getState().position.stageIndex).toBe(1);
      expect(ctrl.getState().position.sentenceIndex).toBe(1);
    });
  });

  // --------------------------------------------------------------------------
  // 6. User pause stays paused
  // --------------------------------------------------------------------------
  describe('6. user pause stays paused across async callbacks and timers', () => {
    it('stays paused if user pauses during split-title transition timer or deferred play()', async () => {
      const harness = createFakeHarness();
      const splitTerm = { ...mustGetTerm('cs-async-event-loop'), audioUrl: '/audio/test/split.mp3' };
      expect(LEGACY_MERGED_TITLE_DISCIPLINES.has(splitTerm.discipline)).toBe(false);

      const ctrl = trackController(makeOptions({ term: splitTerm, announceTitle: true }), harness);

      // Start playing split title clip
      ctrl.play();
      await flushMicrotasks();
      expect(harness.audio.src).toBe(resolveTitleAudioUrl(splitTerm));
      const playCallsAfterTitleStart = harness.audio.playCalls.length;

      // Title ends -> schedules 160ms timer before starting body MP3
      harness.audio.emitEnded();
      // User pauses before 160ms timer fires
      ctrl.pause();

      await vi.advanceTimersByTimeAsync(5000);

      expect(ctrl.getState().status).toBe('paused');
      expect(ctrl.getState().isPlaying).toBe(false);
      expect(harness.audio.playCalls).toHaveLength(playCallsAfterTitleStart);

      // Also test deferred play() resolving after user pause
      let resolveDeferredPlay!: () => void;
      harness.audio.playImplementation = () =>
        new Promise<void>((resolve) => {
          resolveDeferredPlay = resolve;
        });

      ctrl.play();
      ctrl.pause();
      resolveDeferredPlay();
      await flushMicrotasks();

      expect(ctrl.getState().status).toBe('paused');
      expect(ctrl.getState().isPlaying).toBe(false);
    });

    it('stays paused when stale speech utterance callbacks fire after pause()', async () => {
      const harness = createFakeHarness();
      const unrecorded = makeSyntheticUnrecordedTerm('speech-pause');
      const ctrl = trackController(
        makeOptions({ term: unrecorded, announceTitle: false }),
        harness
      );

      ctrl.play();
      expect(harness.speech.utterances).toHaveLength(1);
      const utter = harness.speech.utterances[0];

      ctrl.pause();
      expect(ctrl.getState().status).toBe('paused');
      expect(ctrl.getState().isPlaying).toBe(false);

      await vi.advanceTimersByTimeAsync(300);
      utter.onend?.();
      await vi.advanceTimersByTimeAsync(5000);

      expect(ctrl.getState().status).toBe('paused');
      expect(ctrl.getState().isPlaying).toBe(false);
      expect(harness.speech.utterances).toHaveLength(1);
    });
  });

  // --------------------------------------------------------------------------
  // 7. Mid-term resume does NOT replay split title
  // --------------------------------------------------------------------------
  describe('7. mid-term resume does not replay split title', () => {
    it.each(['elec-ohm', 'econ-comparative-advantage', 'cs-async-event-loop'])(
      'starts embedded recording %s at zero without requesting a second title',
      async (id) => {
        const harness = createFakeHarness();
        const term = mustGetTerm(id);
        const ctrl = trackController(makeOptions({ term, announceTitle: true,
          initialPosition: { stageIndex: 0, sentenceIndex: 0, currentTimeSec: 0 },
        }), harness);
        expect(ctrl.getState().position.currentTimeSec).toBe(0);
        ctrl.play();
        await flushMicrotasks();
        harness.audio.emitLoadedMetadata(50);
        expect(ctrl.getState().position.currentTimeSec).toBe(0);
        expect(harness.audio.playCalls).toEqual([term.audioUrl]);
        expect(harness.audio.currentTime).toBe(0);
      },
    );
    it('resumes MP3 body directly without replaying .title.mp3 when paused mid-term or initialized mid-term', async () => {
      const harness = createFakeHarness();
      const splitTerm = { ...mustGetTerm('cs-async-event-loop'), audioUrl: '/audio/test/split.mp3' };
      const titleUrl = resolveTitleAudioUrl(splitTerm);
      expect(LEGACY_MERGED_TITLE_DISCIPLINES.has(splitTerm.discipline)).toBe(false);

      const ctrl = trackController(makeOptions({ term: splitTerm, announceTitle: true }), harness);

      // Initial play from (0, 0) plays title first
      ctrl.play();
      await flushMicrotasks();
      expect(harness.audio.src).toBe(titleUrl);

      // Finish title -> 160ms transition -> body MP3 starts
      harness.audio.emitEnded();
      await vi.advanceTimersByTimeAsync(160);
      await flushMicrotasks();
      expect(harness.audio.src).toBe(splitTerm.audioUrl);

      harness.audio.emitLoadedMetadata(48.12);
      harness.audio.emitTimeUpdate(18.0);
      ctrl.pause();

      const playCallsBeforeResume = harness.audio.playCalls.length;
      ctrl.play();
      await flushMicrotasks();

      expect(harness.audio.playCalls.length).toBeGreaterThan(playCallsBeforeResume);
      expect(harness.audio.src).toBe(splitTerm.audioUrl);
      expect(harness.audio.playCalls.slice(playCallsBeforeResume)).not.toContain(titleUrl);

      // Also verify fresh session initialized mid-term skips split title
      const ctrlMid = trackController(
        makeOptions({
          term: splitTerm,
          announceTitle: true,
          initialPosition: { stageIndex: 1, sentenceIndex: 0 },
        }),
        harness
      );
      const callsBeforeMid = harness.audio.playCalls.length;
      ctrlMid.play();
      await flushMicrotasks();

      expect(harness.audio.src).toBe(splitTerm.audioUrl);
      expect(harness.audio.playCalls.slice(callsBeforeMid)).not.toContain(titleUrl);
    });

    it('skips spoken title in speech mode when starting mid-term', () => {
      const harness = createFakeHarness();
      const unrecorded = makeSyntheticUnrecordedTerm('speech-mid-term');
      const ctrl = trackController(
        makeOptions({
          term: unrecorded,
          announceTitle: true,
          initialPosition: { stageIndex: 1, sentenceIndex: 0 },
        }),
        harness
      );

      ctrl.play();
      expect(harness.speech.utterances).toHaveLength(1);
      expect(harness.speech.utterances[0].text).not.toBe(unrecorded.term);
      expect(harness.speech.utterances[0].text).toContain('第二阶段第一句');
    });
  });

  // --------------------------------------------------------------------------
  // 8. seekToTime(sec) while paused stays paused & updates position
  // --------------------------------------------------------------------------
  describe('8. seekToTime while paused stays paused and updates position accurately', () => {
    it('updates currentTimeSec, stageIndex, and sentenceIndex without resuming or switching tracks', async () => {
      const harness = createFakeHarness();
      const term = mustGetTerm('cs-async-event-loop');
      const stageStarts = AUDIO_STAGE_STARTS[term.id];
      const exactTimings = AUDIO_SENTENCE_TIMINGS[term.id];
      // Stage 1 sentence 1: [21.24, 27.16], Stage 2 sentence 1: [36.44, 48.12]
      expect(stageStarts[1]).toBe(16.76);
      expect(exactTimings[1][1][0]).toBe(21.24);
      expect(exactTimings[2][1][0]).toBe(36.44);

      const onSkipNext = vi.fn<() => void>();
      const onSkipPrev = vi.fn<() => void>();
      const onNaturalEnd = vi.fn<(payload: NaturalEndPayload) => void>();

      const ctrl = trackController(
        makeOptions({
          term,
          announceTitle: false,
          onSkipNext,
          onSkipPrev,
          onNaturalEnd,
        }),
        harness
      );

      ctrl.play();
      await flushMicrotasks();
      harness.audio.emitLoadedMetadata(48.12);
      ctrl.pause();

      const playCallsWhenPaused = harness.audio.playCalls.length;

      ctrl.seekToTime(22.0);
      let state = ctrl.getState();
      expect(state.status).toBe('paused');
      expect(state.isPlaying).toBe(false);
      expect(state.position.currentTimeSec).toBe(22.0);
      expect(state.position.stageIndex).toBe(1);
      expect(state.position.sentenceIndex).toBe(1);
      expect(harness.audio.currentTime).toBe(22.0);

      ctrl.seekToTime(37.0);
      state = ctrl.getState();
      expect(state.status).toBe('paused');
      expect(state.isPlaying).toBe(false);
      expect(state.position.currentTimeSec).toBe(37.0);
      expect(state.position.stageIndex).toBe(2);
      expect(state.position.sentenceIndex).toBe(1);
      expect(harness.audio.currentTime).toBe(37.0);

      expect(harness.audio.playCalls).toHaveLength(playCallsWhenPaused);
      expect(onSkipNext).not.toHaveBeenCalled();
      expect(onSkipPrev).not.toHaveBeenCalled();
      expect(onNaturalEnd).not.toHaveBeenCalled();
    });
  });

  // --------------------------------------------------------------------------
  // 9. replayPreviousSentence() jumps to previous sentence AND starts playing
  // --------------------------------------------------------------------------
  describe('9. replayPreviousSentence jumps to previous sentence and explicitly starts playing', () => {
    it('steps back from paused (1, 1) to (1, 0) and from (1, 0) to last sentence of stage 0 while starting playback', async () => {
      const harness = createFakeHarness();
      const term = mustGetTerm('cs-async-event-loop');
      const stage0Count = splitSentences(term.stages[0].spoken).length;

      const ctrl = trackController(
        makeOptions({
          term,
          announceTitle: false,
          initialPosition: { stageIndex: 1, sentenceIndex: 1 },
        }),
        harness
      );

      expect(ctrl.getState().status).toBe('idle');
      expect(ctrl.getState().isPlaying).toBe(false);

      ctrl.replayPreviousSentence();
      await flushMicrotasks();

      expect(ctrl.getState().position.stageIndex).toBe(1);
      expect(ctrl.getState().position.sentenceIndex).toBe(0);
      expect(ctrl.getState().isPlaying).toBe(true);
      expect(ctrl.getState().status).toBe('playing');

      ctrl.pause();
      expect(ctrl.getState().status).toBe('paused');
      expect(ctrl.getState().isPlaying).toBe(false);

      ctrl.replayPreviousSentence();
      await flushMicrotasks();

      expect(ctrl.getState().position.stageIndex).toBe(0);
      expect(ctrl.getState().position.sentenceIndex).toBe(stage0Count - 1);
      expect(ctrl.getState().isPlaying).toBe(true);
      expect(ctrl.getState().status).toBe('playing');
    });
  });

  // --------------------------------------------------------------------------
  // 10. pauseForLab() and exitLab()
  // --------------------------------------------------------------------------
  describe('10. pauseForLab and exitLab lifecycle', () => {
    it('saves position on pauseForLab and stays paused with resumeAfterLabAvailable=true on exitLab without auto-playing', async () => {
      const harness = createFakeHarness();
      const term = mustGetTerm('elec-ohm');
      const ctrl = trackController(makeOptions({ term }), harness);

      ctrl.play();
      await flushMicrotasks();
      harness.audio.emitLoadedMetadata(46.68);
      harness.audio.emitTimeUpdate(20.0);

      const posBeforeLab = { ...ctrl.getState().position };
      expect(posBeforeLab.stageIndex).toBe(1);
      expect(posBeforeLab.currentTimeSec).toBe(20.0);

      ctrl.pauseForLab();

      let state = ctrl.getState();
      expect(state.status).toBe('paused');
      expect(state.isPlaying).toBe(false);
      expect(state.resumeAfterLabAvailable).toBe(true);
      expect(state.pausedByLabPosition).toEqual(posBeforeLab);

      const playCallsBeforeExit = harness.audio.playCalls.length;
      const speechCallsBeforeExit = harness.speech.utterances.length;

      ctrl.exitLab();
      await flushMicrotasks();
      await vi.advanceTimersByTimeAsync(5000);

      state = ctrl.getState();
      expect(state.status).toBe('paused');
      expect(state.isPlaying).toBe(false);
      expect(state.resumeAfterLabAvailable).toBe(true);
      expect(state.pausedByLabPosition).toEqual(posBeforeLab);
      expect(harness.audio.playCalls).toHaveLength(playCallsBeforeExit);
      expect(harness.speech.utterances).toHaveLength(speechCallsBeforeExit);

      // Explicit play() resumes from saved position and clears lab resume banner
      ctrl.play();
      await flushMicrotasks();
      state = ctrl.getState();
      expect(state.isPlaying).toBe(true);
      expect(state.resumeAfterLabAvailable).toBe(false);
      expect(state.pausedByLabPosition).toBeNull();
      expect(state.position.stageIndex).toBe(posBeforeLab.stageIndex);
      expect(state.position.sentenceIndex).toBe(posBeforeLab.sentenceIndex);
    });
  });

  // --------------------------------------------------------------------------
  // 11. keepScreenAwake defaults to false
  // --------------------------------------------------------------------------
  describe('11. keepScreenAwake wake lock behavior', () => {
    it('defaults to false and does not request wakeLock unless explicitly enabled', async () => {
      const harness = createFakeHarness();
      const term = mustGetTerm('elec-ohm');

      // Omitting keepScreenAwake (undefined) should behave as false
      const opts = makeOptions({ term });
      delete opts.keepScreenAwake;

      const ctrl = trackController(opts, harness);
      ctrl.play();
      await flushMicrotasks();

      expect(ctrl.getState().status).toBe('playing');
      expect(harness.requestWakeLockSpy).not.toHaveBeenCalled();

      // Enabling keepScreenAwake while playing requests wakeLock once
      ctrl.updateOptions({ ...opts, keepScreenAwake: true });
      await flushMicrotasks();

      expect(harness.requestWakeLockSpy).toHaveBeenCalledTimes(1);
      expect(harness.wakeLockReleaseSpy).not.toHaveBeenCalled();

      // Pausing releases wakeLock
      ctrl.pause();
      await flushMicrotasks();

      expect(harness.wakeLockReleaseSpy).toHaveBeenCalledTimes(1);
    });
  });
});
