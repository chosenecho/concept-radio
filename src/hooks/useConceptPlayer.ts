import { useCallback, useEffect, useRef, useState } from 'react';
import type { DisciplineId, TermEntry } from '../types';
import { AUDIO_STAGE_STARTS } from '../data/audioTimings';

export type LoopMode = 'all' | 'focus' | 'single';
export type AudioEngineKind = 'mp3' | 'speech';

export const MP3_READY_DISCIPLINES = new Set<DisciplineId>(['electrical', 'philosophy']);
/** Legacy MP3 sets that still have title baked into the main audio file. */
const LEGACY_MERGED_TITLE_DISCIPLINES = new Set<DisciplineId>(['electrical', 'philosophy']);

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

const missingAudioCache = new Set<string>();

export function resolveSpokenTitle(term: TermEntry): string {
  if (term.spokenTitle?.trim()) return term.spokenTitle.trim();
  return term.term
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/·/g, '、')
    .replace(/：/g, '，')
    .trim();
}

export function resolveTitleAudioUrl(term: TermEntry): string {
  if (term.titleAudioUrl) return term.titleAudioUrl;
  return term.audioUrl.replace(/\.mp3$/i, '.title.mp3');
}

function resolveEngineForTerm(term: TermEntry | undefined): AudioEngineKind {
  if (!term) return 'speech';
  return MP3_READY_DISCIPLINES.has(term.discipline) && !missingAudioCache.has(term.audioUrl)
    ? 'mp3'
    : 'speech';
}

/**
 * Character-weighted normalized start ratios [0..1) for each stage.
 * Only legacy merged MP3 sets include an opening title weight inside the body track.
 */
function computeStageThresholds(term: TermEntry): number[] {
  const hasEmbeddedTitle = LEGACY_MERGED_TITLE_DISCIPLINES.has(term.discipline);
  const titleWeight = hasEmbeddedTitle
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
  announceTitle,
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
  const titleAudioRef = useRef<HTMLAudioElement | null>(null);
  const playSessionRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);
  const stageIndexRef = useRef(stageIndex);

  const rateRef = useRef(rate);
  const loopModeRef = useRef(loopMode);
  const chimeRef = useRef(chimeEnabled);
  const announceTitleRef = useRef(announceTitle);
  const playlistRef = useRef(playlist);
  const currentIndexRef = useRef(currentIndex);
  const onIndexChangeRef = useRef(onIndexChange);

  stageIndexRef.current = stageIndex;
  rateRef.current = rate;
  loopModeRef.current = loopMode;
  chimeRef.current = chimeEnabled;
  announceTitleRef.current = announceTitle;
  playlistRef.current = playlist;
  currentIndexRef.current = currentIndex;
  onIndexChangeRef.current = onIndexChange;

  // Live playbackRate update for MP3 without restarting
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
    if (titleAudioRef.current) {
      titleAudioRef.current.playbackRate = rate;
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
    for (const ref of [titleAudioRef, audioRef]) {
      if (ref.current) {
        ref.current.pause();
        ref.current.onended = null;
        ref.current.onerror = null;
        ref.current.ontimeupdate = null;
        ref.current.onloadedmetadata = null;
        ref.current.removeAttribute('src');
        ref.current.load();
      }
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
    (term: TermEntry, startStage: number, sessionId: number, skipTitle = false) => {
      setEngine('speech');

      const speakTextSegment = (
        text: string,
        onComplete: () => void,
        pauseAfterMs: number
      ) => {
        const advanceByTimer = () => {
          const ms = Math.max(1200, Math.round((text.length * 165) / rateRef.current));
          clearScheduled();
          timerRef.current = window.setTimeout(() => {
            if (playSessionRef.current !== sessionId) return;
            onComplete();
          }, ms);
        };

        if (!speechSupported) {
          advanceByTimer();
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
          const elapsed = Date.now() - startedAt;
          if (elapsed < 350 && text.length > 8) {
            advanceByTimer();
            return;
          }
          clearScheduled();
          timerRef.current = window.setTimeout(() => {
            if (playSessionRef.current !== sessionId) return;
            onComplete();
          }, pauseAfterMs);
        };

        utter.onerror = (ev) => {
          if (ev.error === 'interrupted' || ev.error === 'canceled') return;
          if (done || playSessionRef.current !== sessionId) return;
          done = true;
          advanceByTimer();
        };

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      };

      const speakStage = (idx: number) => {
        if (playSessionRef.current !== sessionId) return;
        if (idx >= term.stages.length) {
          scheduleAfterTermEnd(sessionId, () => speakWithWebSpeech(term, 0, sessionId, true));
          return;
        }

        setStageIndex(idx);
        const stage = term.stages[idx];
        speakTextSegment(stage.spoken, () => speakStage(idx + 1), 280);
      };

      const shouldAnnounceTitle = startStage === 0 && announceTitleRef.current && !skipTitle;
      const titleText = resolveSpokenTitle(term);
      if (shouldAnnounceTitle && titleText) {
        setStageIndex(0);
        speakTextSegment(titleText, () => speakStage(0), 220);
      } else {
        speakStage(startStage);
      }
    },
    [clearScheduled, scheduleAfterTermEnd, speechSupported]
  );

  const playCurrentTerm = useCallback(
    (term: TermEntry, startStage = 0, skipTitle = false) => {
      stopPlaybackResources();
      const sessionId = playSessionRef.current;

      const hasPrebuiltMp3 =
        MP3_READY_DISCIPLINES.has(term.discipline) && !missingAudioCache.has(term.audioUrl);

      if (!hasPrebuiltMp3) {
        speakWithWebSpeech(term, startStage, sessionId, skipTitle);
        return;
      }

      const exactStarts = AUDIO_STAGE_STARTS[term.id];
      const thresholds = computeStageThresholds(term);
      const audio = audioRef.current ?? new Audio();
      audioRef.current = audio;

      let fellBack = false;
      let didSeek = startStage <= 0;

      const fallbackToSpeech = (cacheMissing: boolean) => {
        if (fellBack || playSessionRef.current !== sessionId) return;
        fellBack = true;
        if (cacheMissing) {
          missingAudioCache.add(term.audioUrl);
        }
        speakWithWebSpeech(term, startStage, sessionId, skipTitle);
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

      const startBodyMp3 = () => {
        if (playSessionRef.current !== sessionId) return;
        if (audio.src !== new URL(term.audioUrl, window.location.href).href) {
          audio.src = term.audioUrl;
        }
        audio.playbackRate = rateRef.current;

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
          scheduleAfterTermEnd(sessionId, () => playCurrentTerm(term, 0, true));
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
      };

      // Separate title track playback when enabled (skip for legacy merged MP3 sets)
      const titleUrl = resolveTitleAudioUrl(term);
      const shouldPlaySplitTitle =
        startStage === 0 &&
        announceTitleRef.current &&
        !skipTitle &&
        !LEGACY_MERGED_TITLE_DISCIPLINES.has(term.discipline) &&
        !missingAudioCache.has(titleUrl);

      if (!shouldPlaySplitTitle) {
        startBodyMp3();
        return;
      }

      // Preload body track while short title clip plays for gapless handoff
      audio.preload = 'auto';
      audio.src = term.audioUrl;
      audio.load();

      const titleAudio = titleAudioRef.current ?? new Audio();
      titleAudioRef.current = titleAudio;
      titleAudio.src = titleUrl;
      titleAudio.playbackRate = rateRef.current;

      let titleHandled = false;
      const finishTitle = (cacheTitleMissing: boolean) => {
        if (titleHandled || playSessionRef.current !== sessionId) return;
        titleHandled = true;
        if (cacheTitleMissing) missingAudioCache.add(titleUrl);
        if (cacheTitleMissing) {
          startBodyMp3();
        } else {
          clearScheduled();
          timerRef.current = window.setTimeout(() => {
            if (playSessionRef.current !== sessionId) return;
            startBodyMp3();
          }, 180);
        }
      };

      titleAudio.onended = () => finishTitle(false);
      titleAudio.onerror = () => finishTitle(true);

      setStageIndex(0);
      titleAudio
        .play()
        .then(() => {
          if (playSessionRef.current === sessionId) setEngine('mp3');
        })
        .catch((err: unknown) => {
          if (playSessionRef.current !== sessionId) return;
          const errName = (err as { name?: string } | null)?.name;
          if (errName === 'AbortError') return;
          if (errName === 'NotAllowedError') {
            setIsPlaying(false);
            return;
          }
          finishTitle(errName === 'NotSupportedError');
        });
    },
    [clearScheduled, scheduleAfterTermEnd, speakWithWebSpeech, stopPlaybackResources]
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
        if (titleAudioRef.current) {
          titleAudioRef.current.pause();
          titleAudioRef.current.onended = null;
          titleAudioRef.current.onerror = null;
        }
        const thresholds = computeStageThresholds(currentTerm);
        const ratio = thresholds[idx] ?? 0;
        audioRef.current.currentTime = Math.min(
          audioRef.current.duration * 0.96,
          audioRef.current.duration * ratio
        );
        audioRef.current.play().catch(() => {});
      } else {
        playCurrentTerm(currentTerm, idx, true);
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
