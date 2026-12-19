import { useCallback, useEffect, useRef } from 'react';
import type { TermEntry } from '../types';
import {
  MANIFEST_READY_DISCIPLINES,
  usePlaybackSession,
  type AudioEngineKind,
  type LoopMode,
  type SentenceSpan,
} from '../playback';

export {
  classifySentence,
  classifyStage,
  computeJumpTargetSec,
  computeReadingTimerMs,
  computeSentenceSpan,
  computeSpeechRate,
  computeStageThresholds,
  LEGACY_MERGED_TITLE_DISCIPLINES,
  resolveSpokenTitle,
  resolveTitleAudioUrl,
  shouldAnnounceSplitTitle,
  shouldBlacklistAudioError,
  splitSentences,
  splitSpeechChunks,
} from '../playback';

export type { AudioEngineKind, LoopMode, SentenceSpan };

export const MP3_READY_DISCIPLINES = MANIFEST_READY_DISCIPLINES;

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

export function useConceptPlayer(options: UseConceptPlayerOptions) {
  const { playlist, currentIndex, rate, disciplineName, loopMode, chimeEnabled, announceTitle } =
    options;
  const currentTerm = playlist[currentIndex] ?? playlist[0] ?? null;
  const nextTerm =
    playlist.length > 1 ? (playlist[(currentIndex + 1) % playlist.length] ?? null) : null;

  const optsRef = useRef(options);
  useEffect(() => {
    optsRef.current = options;
  }, [options]);

  const advanceNext = useCallback(() => {
    const { playlist: list, currentIndex: idx, onIndexChange } = optsRef.current;
    if (list.length) onIndexChange((idx + 1) % list.length);
  }, []);

  const advancePrev = useCallback(() => {
    const { playlist: list, currentIndex: idx, onIndexChange } = optsRef.current;
    if (list.length) onIndexChange((idx - 1 + list.length) % list.length);
  }, []);

  const session = usePlaybackSession({
    term: currentTerm,
    nextTerm,
    disciplineName,
    rate,
    loopMode: playlist.length <= 1 ? 'single' : loopMode,
    chimeEnabled,
    announceTitle,
    keepScreenAwake: false,
    onNaturalEnd: advanceNext,
    onSkipNext: advanceNext,
    onSkipPrev: advancePrev,
  });

  const {
    isPlaying,
    sentenceLoop,
    play,
    pause,
    togglePlay,
    seekToSentence,
    toggleSentenceLoop,
    position,
  } = session;

  const isPlayingRef = useRef(isPlaying);
  const sentenceLoopRef = useRef(sentenceLoop);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
    sentenceLoopRef.current = sentenceLoop;
  }, [isPlaying, sentenceLoop]);

  const setIsPlaying = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const resolved = typeof next === 'function' ? next(isPlayingRef.current) : next;
      if (resolved) play();
      else pause();
    },
    [pause, play]
  );

  const jumpToSentence = useCallback(
    (stageIdx: number, sentIdx: number, autoPlay = true) => {
      seekToSentence(stageIdx, sentIdx, { autoPlay });
    },
    [seekToSentence]
  );

  const jumpToStage = useCallback(
    (idx: number) => {
      if (sentenceLoopRef.current) toggleSentenceLoop();
      seekToSentence(idx, 0, { autoPlay: isPlayingRef.current });
    },
    [seekToSentence, toggleSentenceLoop]
  );

  return {
    isPlaying,
    setIsPlaying,
    togglePlay,
    stageIndex: position.stageIndex,
    sentenceIndex: position.sentenceIndex,
    sentenceLoop,
    toggleSentenceLoop,
    jumpToStage,
    jumpToSentence,
    advanceNext,
    advancePrev,
  };
}
