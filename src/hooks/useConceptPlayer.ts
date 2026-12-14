import { useCallback, useEffect, useRef, useState } from 'react';
import type { DisciplineId, TermEntry } from '../types';
import { AUDIO_STAGE_STARTS } from '../data/audioTimings';

export type LoopMode = 'all' | 'focus' | 'single';
export type AudioEngineKind = 'mp3' | 'speech';

export const MP3_READY_DISCIPLINES = new Set<DisciplineId>(['electrical', 'philosophy']);

interface UseConceptPlayerOptions {
  playlist: TermEntry[];
  currentIndex: number;
  onIndexChange: (nextIndex: number) => void;
  loopMode: LoopMode;
  rate: number;
  chimeEnabled: boolean;
  disciplineName: string;
}

const missingAudioCache = new Set<string>();

function resolveEngineForTerm(term: TermEntry | undefined): AudioEngineKind {
  if (!term) return 'speech';
  return MP3_READY_DISCIPLINES.has(term.discipline) && !missingAudioCache.has(term.audioUrl)
    ? 'mp3'
    : 'speech';
}

/**
 * Character-weighted normalized start ratios [0..1) for each stage,
 * accounting for the opening title announcement + inter-stage pauses.
 */
function computeStageThresholds(term: TermEntry): number[] {
  const titleWeight = Math.max(4, term.term.replace(/[·\s（）()]/g, '').length) + 3.5;
  const stageWeights = term.stages.map((s) => Math.max(8, s.spoken.length) + 4);
  const total = titleWeight + stageWeights.reduce((acc, w) => acc + w, 0);

  const starts: number[] = [];
  let cursor = titleWeight;
  for (let i = 0; i < stageWeights.length; i++) {
    starts.push(i === 0 ? 0 : cursor / total);
    cursor += stageWeights[i];
  }
  return starts;
}

function playTransitionChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 350);
  } catch {
    // Ignore audio context restrictions
  }
}

function pickBestZhVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const zhVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('zh'));
  if (!zhVoices.length) return null;

  const preferredKeywords = ['Yunxi', 'Xiaoxiao', 'Natural', 'Neural', 'Online', 'Tingting', 'Yunjian'];
  for (const kw of preferredKeywords) {
    const match = zhVoices.find((v) => v.name.includes(kw));
    if (match) return match;
  }
  return zhVoices.find((v) => v.lang.toLowerCase() === 'zh-cn') || zhVoices[0];
}

export function useConceptPlayer({
  playlist,
  currentIndex,
  onIndexChange,
  loopMode,
  rate,
  chimeEnabled,
  disciplineName,
}: UseConceptPlayerOptions) {
  const currentTerm = playlist[currentIndex] ?? playlist[0];

  const [isPlaying, setIsPlaying] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [engine, setEngine] = useState<AudioEngineKind>(() => resolveEngineForTerm(currentTerm));
  const [speechSupported] = useState(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playSessionRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const stageIndexRef = useRef(stageIndex);

  const rateRef = useRef(rate);
  const loopModeRef = useRef(loopMode);
  const chimeRef = useRef(chimeEnabled);
  const playlistRef = useRef(playlist);
  const currentIndexRef = useRef(currentIndex);
  const onIndexChangeRef = useRef(onIndexChange);

  stageIndexRef.current = stageIndex;
  rateRef.current = rate;
  loopModeRef.current = loopMode;
  chimeRef.current = chimeEnabled;
  playlistRef.current = playlist;
  currentIndexRef.current = currentIndex;
  onIndexChangeRef.current = onIndexChange;

  // Live playbackRate update for MP3 without restarting
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  const clearScheduled = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopPlaybackResources = useCallback(() => {
    playSessionRef.current += 1;
    clearScheduled();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.onloadedmetadata = null;
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [clearScheduled]);

  const advanceNext = useCallback(() => {
    const list = playlistRef.current;
    if (!list.length) return;
    const nextIdx = (currentIndexRef.current + 1) % list.length;
    onIndexChangeRef.current(nextIdx);
  }, []);

  const advancePrev = useCallback(() => {
    const list = playlistRef.current;
    if (!list.length) return;
    const prevIdx = (currentIndexRef.current - 1 + list.length) % list.length;
    onIndexChangeRef.current(prevIdx);
  }, []);

  const scheduleAfterTermEnd = useCallback(
    (sessionId: number, replayCurrent: () => void) => {
      clearScheduled();
      timerRef.current = window.setTimeout(() => {
        if (playSessionRef.current !== sessionId) return;
        if (chimeRef.current) playTransitionChime();
        timerRef.current = window.setTimeout(() => {
          if (playSessionRef.current !== sessionId) return;
          if (loopModeRef.current === 'single') {
            replayCurrent();
          } else {
            advanceNext();
          }
        }, 420);
      }, 600);
    },
    [advanceNext, clearScheduled]
  );

  const speakWithWebSpeech = useCallback(
    (term: TermEntry, startStage: number, sessionId: number) => {
      setEngine('speech');

      const advanceByReadingTimer = (idx: number, spokenText: string) => {
        const ms = Math.max(2400, Math.round((spokenText.length * 165) / rateRef.current));
        clearScheduled();
        timerRef.current = window.setTimeout(() => {
          if (playSessionRef.current !== sessionId) return;
          speakStage(idx + 1);
        }, ms);
      };

      const speakStage = (idx: number) => {
        if (playSessionRef.current !== sessionId) return;
        if (idx >= term.stages.length) {
          scheduleAfterTermEnd(sessionId, () => speakWithWebSpeech(term, 0, sessionId));
          return;
        }

        setStageIndex(idx);
        const stage = term.stages[idx];
        const prefix = idx === 0 ? `${term.term.replace(/·/g, '、')}。` : '';
        const text = `${prefix}${stage.spoken}`;

        if (!speechSupported) {
          advanceByReadingTimer(idx, text);
          return;
        }

        const startedAt = Date.now();
        let done = false;
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'zh-CN';
        utter.rate = rateRef.current;
        utter.pitch = 1.0;
        const voice = pickBestZhVoice();
        if (voice) utter.voice = voice;

        utter.onend = () => {
          if (done || playSessionRef.current !== sessionId) return;
          done = true;
          // Guard against headless/missing-TTS browsers firing instant onend (< 350ms)
          const elapsed = Date.now() - startedAt;
          if (elapsed < 350 && text.length > 8) {
            advanceByReadingTimer(idx, text);
            return;
          }
          clearScheduled();
          timerRef.current = window.setTimeout(() => {
            speakStage(idx + 1);
          }, 280);
        };

        utter.onerror = (ev) => {
          if (ev.error === 'interrupted' || ev.error === 'canceled') return;
          if (done || playSessionRef.current !== sessionId) return;
          done = true;
          advanceByReadingTimer(idx, text);
        };

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      };

      speakStage(startStage);
    },
    [clearScheduled, scheduleAfterTermEnd, speechSupported]
  );

  const playCurrentTerm = useCallback(
    (term: TermEntry, startStage = 0) => {
      stopPlaybackResources();
      const sessionId = playSessionRef.current;

      const hasPrebuiltMp3 =
        MP3_READY_DISCIPLINES.has(term.discipline) && !missingAudioCache.has(term.audioUrl);

      if (!hasPrebuiltMp3) {
        speakWithWebSpeech(term, startStage, sessionId);
        return;
      }

      const exactStarts = AUDIO_STAGE_STARTS[term.id];
      const thresholds = computeStageThresholds(term);
      const audio = audioRef.current ?? new Audio();
      audioRef.current = audio;
      audio.src = term.audioUrl;
      audio.playbackRate = rateRef.current;

      let fellBack = false;
      let didSeek = startStage <= 0;

      const fallbackToSpeech = (cacheMissing: boolean) => {
        if (fellBack || playSessionRef.current !== sessionId) return;
        fellBack = true;
        if (cacheMissing) {
          missingAudioCache.add(term.audioUrl);
        }
        speakWithWebSpeech(term, startStage, sessionId);
      };

      const seekToStartStage = () => {
        if (didSeek || startStage <= 0 || !audio.duration || Number.isNaN(audio.duration)) return;
        didSeek = true;
        const targetSec =
          exactStarts && exactStarts[startStage] !== undefined
            ? exactStarts[startStage]
            : audio.duration * (thresholds[startStage] ?? 0);
        audio.currentTime = Math.min(audio.duration * 0.96, targetSec);
      };

      audio.onloadedmetadata = () => {
        if (playSessionRef.current !== sessionId) return;
        seekToStartStage();
      };

      audio.ontimeupdate = () => {
        if (playSessionRef.current !== sessionId) return;
        if (startStage > 0 && !didSeek) return;
        if (!audio.duration || Number.isNaN(audio.duration)) return;
        let computed = 0;
        if (exactStarts && exactStarts.length === term.stages.length) {
          const cur = audio.currentTime;
          for (let i = exactStarts.length - 1; i >= 0; i--) {
            if (cur >= exactStarts[i]) {
              computed = i;
              break;
            }
          }
        } else {
          const ratio = audio.currentTime / audio.duration;
          for (let i = thresholds.length - 1; i >= 0; i--) {
            if (ratio >= thresholds[i]) {
              computed = i;
              break;
            }
          }
        }
        setStageIndex(computed);
      };

      audio.onended = () => {
        if (playSessionRef.current !== sessionId) return;
        scheduleAfterTermEnd(sessionId, () => playCurrentTerm(term, 0));
      };

      audio.onerror = () => {
        fallbackToSpeech(true);
      };

      setStageIndex(startStage);
      audio
        .play()
        .then(() => {
          if (playSessionRef.current === sessionId) {
            setEngine('mp3');
            seekToStartStage();
          }
        })
        .catch((err: unknown) => {
          if (playSessionRef.current !== sessionId) return;
          const errName = (err as { name?: string } | null)?.name;
          if (errName === 'AbortError') return;
          if (errName === 'NotAllowedError') {
            setIsPlaying(false);
            return;
          }
          fallbackToSpeech(errName === 'NotSupportedError');
        });
    },
    [scheduleAfterTermEnd, speakWithWebSpeech, stopPlaybackResources]
  );

  // Sync engine badge & play/stop whenever active term or play state changes
  const prevTermIdRef = useRef<string | undefined>(currentTerm?.id);
  useEffect(() => {
    const termChanged = prevTermIdRef.current !== currentTerm?.id;
    prevTermIdRef.current = currentTerm?.id;

    setEngine(resolveEngineForTerm(currentTerm));

    if (!isPlaying || !currentTerm) {
      stopPlaybackResources();
      if (termChanged) setStageIndex(0);
      return;
    }

    const startFrom = termChanged ? 0 : stageIndexRef.current;
    playCurrentTerm(currentTerm, startFrom);
    return () => {
      stopPlaybackResources();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, currentTerm?.id]);

  // Silently preload the next term's MP3 safely (unbind onerror before cleanup!)
  useEffect(() => {
    if (!isPlaying || playlist.length < 2) return;
    const nextTerm = playlist[(currentIndex + 1) % playlist.length];
    if (
      !nextTerm ||
      !MP3_READY_DISCIPLINES.has(nextTerm.discipline) ||
      missingAudioCache.has(nextTerm.audioUrl)
    ) {
      return;
    }
    const preloader = new Audio();
    preloader.preload = 'auto';
    preloader.src = nextTerm.audioUrl;
    preloader.onerror = () => {
      missingAudioCache.add(nextTerm.audioUrl);
    };
    return () => {
      preloader.onerror = null;
      preloader.removeAttribute('src');
      preloader.load();
    };
  }, [isPlaying, currentIndex, playlist]);

  // Screen Wake Lock while playing (guarded against async resolve after pause)
  useEffect(() => {
    if (!isPlaying) {
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
      return;
    }
    let cancelled = false;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    nav.wakeLock
      ?.request('screen')
      .then((lock) => {
        if (cancelled) {
          lock.release().catch(() => {});
        } else {
          wakeLockRef.current = lock;
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    };
  }, [isPlaying]);

  // Media Session API for lock screen & earbud controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !currentTerm) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentTerm.term,
      artist: `${disciplineName} · ${currentTerm.levelLabel}`,
      album: '黑话视听电台',
    });
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    navigator.mediaSession.setActionHandler('play', () => setIsPlaying(true));
    navigator.mediaSession.setActionHandler('pause', () => setIsPlaying(false));
    navigator.mediaSession.setActionHandler('nexttrack', () => advanceNext());
    navigator.mediaSession.setActionHandler('previoustrack', () => advancePrev());
  }, [advanceNext, advancePrev, currentTerm, disciplineName, isPlaying]);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const jumpToStage = useCallback(
    (idx: number) => {
      setStageIndex(idx);
      if (!isPlaying || !currentTerm) return;

      if (engine === 'mp3' && audioRef.current && audioRef.current.duration) {
        const thresholds = computeStageThresholds(currentTerm);
        const ratio = thresholds[idx] ?? 0;
        audioRef.current.currentTime = Math.min(
          audioRef.current.duration * 0.96,
          audioRef.current.duration * ratio
        );
        audioRef.current.play().catch(() => {});
      } else {
        playCurrentTerm(currentTerm, idx);
      }
    },
    [currentTerm, engine, isPlaying, playCurrentTerm]
  );

  return {
    isPlaying,
    setIsPlaying,
    togglePlay,
    stageIndex,
    jumpToStage,
    engine,
    speechSupported,
    advanceNext,
    advancePrev,
  };
}
