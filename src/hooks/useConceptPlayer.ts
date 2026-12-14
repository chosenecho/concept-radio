import { useCallback, useEffect, useRef, useState } from 'react';
import type { DisciplineId, TermEntry } from '../types';
import { AUDIO_SENTENCE_TIMINGS, AUDIO_STAGE_STARTS, type SentenceSpan } from '../data/audioTimings';

export type { SentenceSpan };

export type LoopMode = 'all' | 'focus' | 'single';
export type AudioEngineKind = 'mp3' | 'speech';
export const MP3_READY_DISCIPLINES = new Set<DisciplineId>();
/** Legacy MP3 sets that still have title baked into the main audio file. */
export const LEGACY_MERGED_TITLE_DISCIPLINES = new Set<DisciplineId>(['electrical', 'philosophy']);
const availableAudioManifest = new Set<string>();
let manifestPromise: Promise<void> | null = null;

function loadAudioManifestOnce(): Promise<void> {
  if (manifestPromise) return manifestPromise;
  if (typeof window === 'undefined') {
    manifestPromise = Promise.resolve();
    return manifestPromise;
  }
  manifestPromise = fetch('/audio/manifest.json', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((data: { files?: string[] } | null) => {
      if (data?.files) {
        for (const f of data.files) {
          availableAudioManifest.add(f);
          const m = /^\/audio\/([^/]+)\//.exec(f);
          if (m?.[1]) MP3_READY_DISCIPLINES.add(m[1] as DisciplineId);
        }
      }
    })
    .catch(() => {});
  return manifestPromise;
}
void loadAudioManifestOnce();

interface UseConceptPlayerOptions {
  playlist: TermEntry[];
  currentIndex: number;
  onIndexChange: (nextIndex: number) => void;
  loopMode: LoopMode;
  rate: number;
  chimeEnabled: boolean;
  announceTitle: boolean;
  disciplineName: string;
}

type TermWithOptionalTitleAudio = TermEntry & {
  spokenTitle?: string;
  titleAudioUrl?: string;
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
    !LEGACY_MERGED_TITLE_DISCIPLINES.has(term.discipline)
  );
}

const missingAudioCache = new Set<string>();
const thresholdCache = new WeakMap<TermEntry, number[]>();
const PREFERRED_ZH_VOICES = ['Yunxi', 'Xiaoxiao', 'Natural', 'Neural', 'Online', 'Tingting', 'Yunjian'];
let sharedAudioCtx: AudioContext | null = null;
let cachedZhVoice: SpeechSynthesisVoice | null | undefined;
let voiceListenerBound = false;

const SPEECH_RATE_MULTIPLIER = 1.3;
const SPEECH_RATE_MAX_LOCAL = 2.6;
const SPEECH_RATE_MAX_REMOTE = 2.0;

const normalizeRate = (r: number) => (Number.isFinite(r) && r > 0 ? r : 1);

/**
 * Browser Web Speech Chinese voices have a noticeably slower baseline (~3.2–3.8 chars/s at 1.0x)
 * than our pre-generated MiniMax MP3s (synthesized at 1.15x radio-host cadence).
 * Boost speech utterance rate to match MP3 pacing while clamping remote voices to <= 2.0
 * (Chromium remote voices can stall or drop `onend` above 2.0).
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

const scaleSpeechPause = (baseMs: number, rate: number) =>
  Math.max(0, Math.round(baseMs / normalizeRate(rate)));
const hasSpeech = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
const getExactStarts = (term: TermEntry) => {
  const s = AUDIO_STAGE_STARTS[term.id];
  return s && s.length === term.stages.length ? s : undefined;
};
const getExactSentenceTimings = (term: TermEntry) => {
  const s = AUDIO_SENTENCE_TIMINGS[term.id];
  return s && s.length === term.stages.length ? s : undefined;
};

export function splitSentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const parts = trimmed.match(/[^。！？；!?;]+[。！？；!?;]*[”’」』）】"']*/g) ?? [trimmed];
  return parts.map((p) => p.trim()).filter(Boolean);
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
  const sents = splitSentences(stage.spoken);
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
  const sents = splitSentences(stage.spoken);
  if (sents.length <= 1 || !Number.isFinite(duration) || duration <= 0) return 0;
  for (let i = sents.length - 1; i >= 0; i--) {
    const span = computeSentenceSpan(term, stageIdx, i, duration, exactStarts);
    if (span && currentTime >= span[0]) return i;
  }
  return 0;
}

export function computeStageThresholds(term: TermEntry): number[] {
  const cached = thresholdCache.get(term);
  if (cached) return cached;
  const titleWeight = LEGACY_MERGED_TITLE_DISCIPLINES.has(term.discipline)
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

function playTransitionChime() {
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

function pickBestZhVoice(): SpeechSynthesisVoice | null {
  if (!hasSpeech()) return null;
  if (!voiceListenerBound) {
    voiceListenerBound = true;
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      cachedZhVoice = undefined;
    });
  }
  if (cachedZhVoice !== undefined) return cachedZhVoice;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const zh = voices.filter((v) => v.lang.toLowerCase().startsWith('zh'));
  if (!zh.length) return (cachedZhVoice = null);
  for (const kw of PREFERRED_ZH_VOICES) {
    const match = zh.find((v) => v.name.includes(kw));
    if (match) return (cachedZhVoice = match);
  }
  return (cachedZhVoice = zh.find((v) => v.lang.toLowerCase() === 'zh-cn') ?? zh[0]);
}

export function useConceptPlayer(options: UseConceptPlayerOptions) {
  const { playlist, currentIndex, rate, disciplineName } = options;
  const currentTerm = playlist[currentIndex] ?? playlist[0];

  const [isPlaying, setIsPlaying] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [sentenceLoop, setSentenceLoop] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const titleAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const bodyActiveRef = useRef(false);
  const activeEngineRef = useRef<AudioEngineKind>('speech');
  const playSessionRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const stageIndexRef = useRef(stageIndex);
  const sentenceIndexRef = useRef(sentenceIndex);
  const sentenceLoopRef = useRef(sentenceLoop);
  const pendingStartRef = useRef<{ stage: number; sentence: number } | null>(null);
  const optsRef = useRef({ ...options, rate: normalizeRate(rate) });

  stageIndexRef.current = stageIndex;
  sentenceIndexRef.current = sentenceIndex;
  sentenceLoopRef.current = sentenceLoop;
  optsRef.current = { ...options, rate: normalizeRate(rate) };

  const updateStageIndex = useCallback((next: number) => {
    if (next !== stageIndexRef.current) {
      stageIndexRef.current = next;
      setStageIndex(next);
    }
  }, []);

  const updateSentenceIndex = useCallback((next: number) => {
    if (next !== sentenceIndexRef.current) {
      sentenceIndexRef.current = next;
      setSentenceIndex(next);
    }
  }, []);

  const prevRateRef = useRef(normalizeRate(rate));

  const clearScheduled = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopPlaybackResources = useCallback(() => {
    playSessionRef.current += 1;
    bodyActiveRef.current = false;
    activeUtteranceRef.current = null;
    clearScheduled();
    for (const ref of [titleAudioRef, audioRef]) {
      const audio = ref.current;
      if (audio) {
        audio.pause();
        audio.onended = audio.onerror = audio.ontimeupdate = audio.onloadedmetadata = null;
        audio.removeAttribute('src');
        audio.load();
      }
    }
    if (hasSpeech()) window.speechSynthesis.cancel();
  }, [clearScheduled]);

  const advanceNext = useCallback(() => {
    const { playlist: list, currentIndex: idx, onIndexChange } = optsRef.current;
    if (list.length) onIndexChange((idx + 1) % list.length);
  }, []);

  const advancePrev = useCallback(() => {
    const { playlist: list, currentIndex: idx, onIndexChange } = optsRef.current;
    if (list.length) onIndexChange((idx - 1 + list.length) % list.length);
  }, []);

  const scheduleAfterTermEnd = useCallback(
    (sessionId: number) => {
      clearScheduled();
      timerRef.current = window.setTimeout(() => {
        if (playSessionRef.current !== sessionId) return;
        if (optsRef.current.chimeEnabled) playTransitionChime();
        timerRef.current = window.setTimeout(() => {
          if (playSessionRef.current !== sessionId) return;
          if (optsRef.current.loopMode === 'single' || optsRef.current.playlist.length <= 1) {
            setReplayNonce((n) => n + 1);
          } else {
            advanceNext();
          }
        }, 420);
      }, 600);
    },
    [advanceNext, clearScheduled]
  );

  const speakWithWebSpeech = useCallback(
    (term: TermEntry, startStage: number, sessionId: number, skipTitle = false, startSentence = 0) => {
      activeEngineRef.current = 'speech';
      bodyActiveRef.current = false;

      const speakSingleChunk = (
        chunk: string,
        onChunkDone: () => void,
        pauseAfterMs: number,
        isTitle = false
      ) => {
        const advanceByTimer = () => {
          clearScheduled();
          const ms = isTitle
            ? Math.max(1200, Math.round((chunk.length * 235) / optsRef.current.rate))
            : computeReadingTimerMs(chunk.length, optsRef.current.rate);
          timerRef.current = window.setTimeout(() => {
            if (playSessionRef.current === sessionId) onChunkDone();
          }, ms);
        };

        if (!hasSpeech()) return advanceByTimer();

        const startedAt = Date.now();
        let done = false;
        const voice = pickBestZhVoice();
        const speechRate = computeSpeechRate(optsRef.current.rate, voice);
        const utter = new SpeechSynthesisUtterance(chunk);
        utter.lang = 'zh-CN';
        utter.rate = speechRate;
        utter.pitch = 1.0;
        if (voice) utter.voice = voice;
        activeUtteranceRef.current = utter;

        const watchdogMs = Math.max(
          4000,
          Math.round(computeReadingTimerMs(chunk.length, speechRate) * 2.2) + 2000
        );
        let watchdogId: number | null = window.setTimeout(() => {
          watchdogId = null;
          if (done || playSessionRef.current !== sessionId) return;
          done = true;
          if (activeUtteranceRef.current === utter) activeUtteranceRef.current = null;
          try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
          onChunkDone();
        }, watchdogMs);
        const clearWatchdog = () => {
          if (watchdogId !== null) {
            window.clearTimeout(watchdogId);
            watchdogId = null;
          }
        };

        utter.onend = () => {
          clearWatchdog();
          if (done || playSessionRef.current !== sessionId) return;
          done = true;
          if (activeUtteranceRef.current === utter) activeUtteranceRef.current = null;
          const minElapsed = chunk.length > 8 ? Math.max(160, Math.round(450 / speechRate)) : 100;
          if (Date.now() - startedAt < minElapsed) return advanceByTimer();
          clearScheduled();
          if (pauseAfterMs <= 0) {
            onChunkDone();
          } else {
            timerRef.current = window.setTimeout(() => {
              if (playSessionRef.current === sessionId) onChunkDone();
            }, pauseAfterMs);
          }
        };
        utter.onerror = (ev) => {
          clearWatchdog();
          if (ev.error === 'interrupted' || ev.error === 'canceled') return;
          if (done || playSessionRef.current !== sessionId) return;
          done = true;
          if (activeUtteranceRef.current === utter) activeUtteranceRef.current = null;
          advanceByTimer();
        };

        window.speechSynthesis.speak(utter);
      };

      const speakTextSegment = (
        text: string,
        onComplete: () => void,
        pauseAfterMs: number,
        isTitle = false
      ) => {
        const chunks = isTitle ? [text] : splitSpeechChunks(text);
        if (!chunks.length) {
          onComplete();
          return;
        }
        const runChunk = (chunkIdx: number) => {
          if (playSessionRef.current !== sessionId) return;
          const isLast = chunkIdx === chunks.length - 1;
          speakSingleChunk(
            chunks[chunkIdx],
            () => (isLast ? onComplete() : runChunk(chunkIdx + 1)),
            isLast ? pauseAfterMs : 0,
            isTitle
          );
        };
        runChunk(0);
      };

      const speakStage = (idx: number, initialSent = 0) => {
        if (playSessionRef.current !== sessionId) return;
        if (idx >= term.stages.length) return scheduleAfterTermEnd(sessionId);

        updateStageIndex(idx);
        const sents = splitSentences(term.stages[idx].spoken);
        if (!sents.length) return speakStage(idx + 1, 0);

        const clampedSent = Math.max(0, Math.min(initialSent, sents.length - 1));
        const runSentence = (sIdx: number) => {
          if (playSessionRef.current !== sessionId) return;
          if (sIdx >= sents.length) return speakStage(idx + 1, 0);
          updateSentenceIndex(sIdx);
          const isLastSent = sIdx === sents.length - 1;
          speakTextSegment(
            sents[sIdx],
            () => {
              if (playSessionRef.current !== sessionId) return;
              if (sentenceLoopRef.current) {
                runSentence(sIdx);
              } else if (isLastSent) {
                speakStage(idx + 1, 0);
              } else {
                runSentence(sIdx + 1);
              }
            },
            scaleSpeechPause(sentenceLoopRef.current ? 240 : isLastSent ? 180 : 80, optsRef.current.rate)
          );
        };
        runSentence(clampedSent);
      };

      const titleText = resolveSpokenTitle(term);
      if (
        startSentence === 0 &&
        shouldAnnounceSplitTitle(term, startStage, skipTitle, optsRef.current.announceTitle) &&
        titleText
      ) {
        updateStageIndex(0);
        updateSentenceIndex(0);
        speakTextSegment(titleText, () => speakStage(0, 0), scaleSpeechPause(150, optsRef.current.rate), true);
      } else {
        speakStage(startStage, startSentence);
      }
    },
    [clearScheduled, scheduleAfterTermEnd, updateSentenceIndex, updateStageIndex]
  );

  const playCurrentTerm = useCallback(
    (term: TermEntry, startStage = 0, skipTitle = false, startSentence = 0) => {
      stopPlaybackResources();
      const sessionId = playSessionRef.current;
      const clampedStart = Math.max(0, Math.min(startStage, Math.max(0, term.stages.length - 1)));
      const stageSents = splitSentences(term.stages[clampedStart]?.spoken ?? '');
      const clampedSent = Math.max(0, Math.min(startSentence, Math.max(0, stageSents.length - 1)));
      const needsExplicitSeek = clampedStart > 0 || clampedSent > 0;

      const startWithResolvedManifest = () => {
        if (playSessionRef.current !== sessionId) return;
        const hasMp3 =
          (availableAudioManifest.has(term.audioUrl) ||
            MP3_READY_DISCIPLINES.has(term.discipline)) &&
          !missingAudioCache.has(term.audioUrl);
        if (!hasMp3) return speakWithWebSpeech(term, clampedStart, sessionId, skipTitle, clampedSent);
        startMp3Playback();
      };

      const startMp3Playback = () => {

      const exactStarts = getExactStarts(term);
      const exactSentences = getExactSentenceTimings(term);
      const thresholds = computeStageThresholds(term);
      const audio = audioRef.current ?? new Audio();
      audioRef.current = audio;

      const applyRate = (el: HTMLAudioElement) => {
        el.defaultPlaybackRate = optsRef.current.rate;
        el.playbackRate = optsRef.current.rate;
      };

      let fellBack = false;
      let didSeek = !needsExplicitSeek;
      let bodyPreloaded = false;
      const fallbackToSpeech = (cacheMissing: boolean) => {
        if (fellBack || playSessionRef.current !== sessionId) return;
        fellBack = true;
        bodyActiveRef.current = false;
        if (cacheMissing) missingAudioCache.add(term.audioUrl);
        speakWithWebSpeech(term, clampedStart, sessionId, skipTitle, clampedSent);
      };
      const seekToStartPosition = () => {
        if (didSeek || !needsExplicitSeek || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
        didSeek = true;
        if (clampedSent > 0 || exactSentences?.[clampedStart]?.[clampedSent]) {
          const span = computeSentenceSpan(
            term,
            clampedStart,
            clampedSent,
            audio.duration,
            exactStarts,
            exactSentences
          );
          if (span) {
            audio.currentTime = Math.max(0, Math.min(Math.max(0, audio.duration - 0.15), span[0]));
            return;
          }
        }
        audio.currentTime = computeJumpTargetSec(term, clampedStart, audio.duration, exactStarts);
      };

      const startBodyMp3 = () => {
        if (playSessionRef.current !== sessionId) return;
        bodyActiveRef.current = true;
        if (!bodyPreloaded) audio.src = term.audioUrl;
        applyRate(audio);

        audio.onloadedmetadata = () => {
          if (playSessionRef.current !== sessionId) return;
          applyRate(audio);
          seekToStartPosition();
        };
        audio.ontimeupdate = () => {
          if (playSessionRef.current !== sessionId || (needsExplicitSeek && !didSeek)) return;
          if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
          if (sentenceLoopRef.current) {
            const loopSpan = computeSentenceSpan(
              term,
              stageIndexRef.current,
              sentenceIndexRef.current,
              audio.duration,
              exactStarts,
              exactSentences
            );
            if (loopSpan && audio.currentTime >= loopSpan[1] - 0.03) {
              audio.currentTime = loopSpan[0];
              return;
            }
          }
          const nextStage = classifyStage(audio.currentTime, audio.duration, exactStarts, thresholds);
          updateStageIndex(nextStage);
          const nextSent = classifySentence(
            audio.currentTime,
            term,
            nextStage,
            audio.duration,
            exactStarts,
            exactSentences
          );
          updateSentenceIndex(nextSent);
        };
        audio.onended = () => {
          if (playSessionRef.current !== sessionId) return;
          if (sentenceLoopRef.current && Number.isFinite(audio.duration) && audio.duration > 0) {
            const loopSpan = computeSentenceSpan(
              term,
              stageIndexRef.current,
              sentenceIndexRef.current,
              audio.duration,
              exactStarts,
              exactSentences
            );
            if (loopSpan) {
              audio.currentTime = loopSpan[0];
              audio.play().catch(() => {});
              return;
            }
          }
          scheduleAfterTermEnd(sessionId);
        };
        audio.onerror = () => fallbackToSpeech(shouldBlacklistAudioError(audio.error?.code));

        updateStageIndex(clampedStart);
        updateSentenceIndex(clampedSent);
        audio
          .play()
          .then(() => {
            if (playSessionRef.current === sessionId) {
              activeEngineRef.current = 'mp3';
              applyRate(audio);
              seekToStartPosition();
            }
          })
          .catch((err: unknown) => {
            if (playSessionRef.current !== sessionId) return;
            const errName = (err as { name?: string } | null)?.name;
            if (errName === 'AbortError') return;
            if (errName === 'NotAllowedError') return setIsPlaying(false);
            fallbackToSpeech(errName === 'NotSupportedError' || shouldBlacklistAudioError(audio.error?.code));
          });
      };

      const titleUrl = resolveTitleAudioUrl(term);
      const shouldPlaySplitTitle =
        clampedSent === 0 &&
        shouldAnnounceSplitTitle(term, clampedStart, skipTitle, optsRef.current.announceTitle) &&
        !missingAudioCache.has(titleUrl);

      if (!shouldPlaySplitTitle) {
        startBodyMp3();
        return;
      }

      // Preload body track silently while short title clip plays for gapless handoff
      bodyPreloaded = true;
      audio.preload = 'auto';
      audio.src = term.audioUrl;
      audio.load();

      const titleAudio = titleAudioRef.current ?? new Audio();
      titleAudioRef.current = titleAudio;
      titleAudio.src = titleUrl;
      applyRate(titleAudio);

      let titleHandled = false;
      const finishTitle = (immediate: boolean, blacklistTitle = false) => {
        if (titleHandled || playSessionRef.current !== sessionId) return;
        titleHandled = true;
        titleAudio.onended = titleAudio.onerror = titleAudio.onloadedmetadata = null;
        if (blacklistTitle) missingAudioCache.add(titleUrl);
        if (immediate) {
          startBodyMp3();
        } else {
          clearScheduled();
          timerRef.current = window.setTimeout(() => {
            if (playSessionRef.current !== sessionId) return;
            startBodyMp3();
          }, 180);
        }
      };

      titleAudio.onloadedmetadata = () => {
        if (playSessionRef.current === sessionId) applyRate(titleAudio);
      };
      titleAudio.onended = () => finishTitle(false, false);
      titleAudio.onerror = () => finishTitle(true, shouldBlacklistAudioError(titleAudio.error?.code));

      updateStageIndex(0);
      titleAudio
        .play()
        .then(() => {
          if (playSessionRef.current === sessionId) {
            activeEngineRef.current = 'mp3';
            applyRate(titleAudio);
          }
        })
        .catch((err: unknown) => {
          if (playSessionRef.current !== sessionId) return;
          const errName = (err as { name?: string } | null)?.name;
          if (errName === 'AbortError') return;
          if (errName === 'NotAllowedError') return setIsPlaying(false);
          finishTitle(true, errName === 'NotSupportedError');
        });
      };

      void loadAudioManifestOnce().then(startWithResolvedManifest);
    },
    [clearScheduled, scheduleAfterTermEnd, speakWithWebSpeech, stopPlaybackResources, updateSentenceIndex, updateStageIndex]
  );

  useEffect(() => {
    const safeRate = normalizeRate(rate);
    const rateChanged = prevRateRef.current !== safeRate;
    prevRateRef.current = safeRate;
    for (const audio of [audioRef.current, titleAudioRef.current]) {
      if (audio) {
        audio.defaultPlaybackRate = safeRate;
        audio.playbackRate = safeRate;
      }
    }
    if (rateChanged && isPlaying && activeEngineRef.current === 'speech' && currentTerm) {
      playCurrentTerm(currentTerm, stageIndexRef.current, true, sentenceIndexRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rate]);

  const prevTermIdRef = useRef<string | undefined>(currentTerm?.id);
  const prevReplayNonceRef = useRef(replayNonce);
  useEffect(() => {
    const termChanged = prevTermIdRef.current !== currentTerm?.id;
    const replayed = prevReplayNonceRef.current !== replayNonce;
    prevTermIdRef.current = currentTerm?.id;
    prevReplayNonceRef.current = replayNonce;

    if (termChanged) {
      setSentenceLoop(false);
    }

    if (!isPlaying || !currentTerm) {
      stopPlaybackResources();
      if (termChanged) {
        updateStageIndex(0);
        updateSentenceIndex(0);
      }
      return;
    }
    const pending = pendingStartRef.current;
    pendingStartRef.current = null;
    if (pending && !termChanged) {
      playCurrentTerm(currentTerm, pending.stage, true, pending.sentence);
    } else {
      playCurrentTerm(
        currentTerm,
        termChanged || replayed ? 0 : stageIndexRef.current,
        replayed,
        termChanged || replayed ? 0 : sentenceIndexRef.current
      );
    }
    return stopPlaybackResources;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, currentTerm?.id, replayNonce]);

  useEffect(() => {
    if (!isPlaying || playlist.length < 2) return;
    const nextTerm = playlist[(currentIndex + 1) % playlist.length];
    if (
      !nextTerm ||
      (!availableAudioManifest.has(nextTerm.audioUrl) && !MP3_READY_DISCIPLINES.has(nextTerm.discipline)) ||
      missingAudioCache.has(nextTerm.audioUrl)
    ) {
      return;
    }
    const preloader = new Audio();
    preloader.preload = 'auto';
    preloader.src = nextTerm.audioUrl;
    preloader.onerror = () => {
      if (shouldBlacklistAudioError(preloader.error?.code)) missingAudioCache.add(nextTerm.audioUrl);
    };
    return () => {
      preloader.onerror = null;
      preloader.removeAttribute('src');
      preloader.load();
    };
  }, [isPlaying, currentIndex, playlist]);

  useEffect(() => {
    const releaseLock = () => {
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };
    if (!isPlaying) return releaseLock();
    let cancelled = false;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    const acquire = () => {
      if (cancelled || document.visibilityState !== 'visible') return;
      nav.wakeLock
        ?.request('screen')
        .then((lock) => {
          if (cancelled) lock.release().catch(() => {});
          else wakeLockRef.current = lock;
        })
        .catch(() => {});
    };
    acquire();
    const onVis = () => document.visibilityState === 'visible' && acquire();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
      releaseLock();
    };
  }, [isPlaying]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !currentTerm) return;
    const ms = navigator.mediaSession;
    ms.metadata = new MediaMetadata({
      title: currentTerm.term,
      artist: `${disciplineName} · ${currentTerm.levelLabel}`,
      album: '黑话视听电台',
    });
    ms.playbackState = isPlaying ? 'playing' : 'paused';
    ms.setActionHandler('play', () => setIsPlaying(true));
    ms.setActionHandler('pause', () => setIsPlaying(false));
    ms.setActionHandler('nexttrack', advanceNext);
    ms.setActionHandler('previoustrack', advancePrev);
    return () => {
      ms.setActionHandler('play', null);
      ms.setActionHandler('pause', null);
      ms.setActionHandler('nexttrack', null);
      ms.setActionHandler('previoustrack', null);
    };
  }, [advanceNext, advancePrev, currentTerm, disciplineName, isPlaying]);

  const togglePlay = useCallback(() => setIsPlaying((p) => !p), []);

  const jumpToSentence = useCallback(
    (stageIdx: number, sentIdx: number, autoPlay = true) => {
      if (!currentTerm) return;
      const clampedStage = Math.max(0, Math.min(stageIdx, Math.max(0, currentTerm.stages.length - 1)));
      const sents = splitSentences(currentTerm.stages[clampedStage]?.spoken ?? '');
      const clampedSent = Math.max(0, Math.min(sentIdx, Math.max(0, sents.length - 1)));
      updateStageIndex(clampedStage);
      updateSentenceIndex(clampedSent);

      if (!isPlaying) {
        if (autoPlay) {
          pendingStartRef.current = { stage: clampedStage, sentence: clampedSent };
          setIsPlaying(true);
        }
        return;
      }

      clearScheduled();
      const titleAudio = titleAudioRef.current;
      if (titleAudio) {
        titleAudio.pause();
        titleAudio.onended = titleAudio.onerror = titleAudio.onloadedmetadata = null;
      }
      const audio = audioRef.current;
      if (
        activeEngineRef.current === 'mp3' &&
        bodyActiveRef.current &&
        audio &&
        Number.isFinite(audio.duration) &&
        audio.duration > 0
      ) {
        const exactStarts = getExactStarts(currentTerm);
        const exactSentences = getExactSentenceTimings(currentTerm);
        const span = computeSentenceSpan(
          currentTerm,
          clampedStage,
          clampedSent,
          audio.duration,
          exactStarts,
          exactSentences
        );
        if (span) {
          audio.currentTime = Math.max(0, Math.min(Math.max(0, audio.duration - 0.15), span[0]));
          audio.play().catch(() => {});
          return;
        }
      }
      playCurrentTerm(currentTerm, clampedStage, true, clampedSent);
    },
    [clearScheduled, currentTerm, isPlaying, playCurrentTerm, updateSentenceIndex, updateStageIndex]
  );

  const jumpToStage = useCallback(
    (idx: number) => {
      if (!currentTerm) return;
      const clamped = Math.max(0, Math.min(idx, Math.max(0, currentTerm.stages.length - 1)));
      setSentenceLoop(false);
      updateStageIndex(clamped);
      updateSentenceIndex(0);
      if (!isPlaying) return;
      jumpToSentence(clamped, 0, true);
    },
    [currentTerm, isPlaying, jumpToSentence, updateSentenceIndex, updateStageIndex]
  );

  const toggleSentenceLoop = useCallback(() => {
    setSentenceLoop((prev) => !prev);
  }, []);

  return {
    isPlaying,
    setIsPlaying,
    togglePlay,
    stageIndex,
    sentenceIndex,
    sentenceLoop,
    toggleSentenceLoop,
    jumpToStage,
    jumpToSentence,
    advanceNext,
    advancePrev,
  };
}
