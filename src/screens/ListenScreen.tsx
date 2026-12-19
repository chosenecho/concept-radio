import { tracksFor, revisionFor } from '../data/recordings';
import { conceptScenes } from '../components/conceptScenes';
import { resolveListeningTerm } from '../episodes';
import '../styles/timer.css';
import { flattenTermSentences } from '../lessons/sync';
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  BellOff,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  FlaskConical,
  Gauge,
  ListMusic,
  MoreHorizontal,
  Pause,
  Play,
  Repeat,
  Repeat1,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Star,
  Timer,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { BRAND } from '../app/brand';
import { Mark } from '../components/Mark';
import { ListenArt } from '../components/illustrations/ListenArt';
import { ModalDialog } from '../components/dialogs/ModalDialog';
import { useReading } from '../hooks/useReading';
import { ReadingStatus } from '../components/ReadingStatus';
import { ConceptExample } from '../components/ConceptExample';
import { disciplineByIdMap, termByIdMap } from '../data';
import type { FlattenedSentence, LessonViewState } from '../lessons/types';
import type { NavLayoutMode } from '../library/types';
import type {
  AudioAvailability,
  LoopMode,
  PlaybackState,
  SeekSentenceOptions,
  SleepTimerChoice,
} from '../playback/types';
import type {
  QueueExhaustedReason,
  UpcomingItemSource,
  UpcomingQueueItem,
} from '../queue/types';
import type { DisciplineMeta, TermEntry } from '../types';

export interface ListenScreenProps {
  storageUnavailable?: boolean;
  term: TermEntry | null;
  discipline: DisciplineMeta | null;
  sourceLabel: string;
  selectionReason: string;
  navMode: NavLayoutMode;
  playback: PlaybackState;
  onSetSleepTimer: (choice: SleepTimerChoice) => void;
  lessonState: LessonViewState | null;
  upNextIds: readonly string[];
  upcomingItems: readonly UpcomingQueueItem[];
  queueExhaustedReason?: QueueExhaustedReason | null;
  seriesComplete?: boolean;
  queueExhaustedMessage: string | null;
  isStarred: boolean;
  isMastered: boolean;
  rate: number;
  loopMode: LoopMode;
  chimeEnabled: boolean;
  announceTitle: boolean;
  onPlay: () => void;
  onTogglePlay: () => void;
  onSeekToTime: (sec: number) => void;
  onSeekToSentence: (stageIdx: number, sentIdx: number, opts?: SeekSentenceOptions) => void;
  onReplayPreviousSentence: () => void;
  onSkipNext: () => void;
  onSkipPrev: () => void;
  onRetry: () => void;
  onToggleSentenceLoop: () => void;
  onOpenLab: () => void;
  onReplayQueue: () => void;
  onGoExplore: () => void;
  onGoProfile?: () => void;
  onRemoveUpNext: (termId: string) => void;
  onSelectRelatedTerm?: (termId: string) => void;
  onToggleStar: () => void;
  onToggleMastered: () => void;
  onChangeVoice?: (revision: string) => void;
  onChangeRate: (rate: number) => void;
  onChangeLoopMode: (mode: LoopMode) => void;
  onToggleChime: () => void;
  onToggleAnnounceTitle: () => void;
}

type ScrubberSliderStyle = CSSProperties & {
  '--attr-min': string;
  '--attr-max': string;
  '--control-value': string;
};

const AVAILABILITY_LABELS: Readonly<Record<AudioAvailability, string>> = {
  recorded: '已录音',
  'speech-only': '系统朗读',
  'text-only': '纯阅读',
};

const EXHAUSTED_BADGE_LABELS: Readonly<Record<QueueExhaustedReason, string>> = {
  completed: '已到队列末尾',
  'all-filtered': '已全部掌握',
  'no-playable-audio': '暂无可播音频',
  empty: '队列为空',
};

const UPCOMING_SOURCE_LABELS: Readonly<Record<UpcomingItemSource, string>> = {
  'up-next': '接着听',
  'current-queue': '本组后续',
  'return-queue': '返回原队列',
  'next-series': '下一专题',
};

const RATE_OPTIONS = [
  { value: 1, label: '1.0x', desc: '正常' },
  { value: 1.2, label: '1.2x', desc: '稍快' },
  { value: 1.5, label: '1.5x', desc: '快速' },
  { value: 2, label: '2.0x', desc: '极速' },
] as const;

const LOOP_MODE_OPTIONS: ReadonlyArray<{ mode: LoopMode; label: string }> = [
  { mode: 'all', label: '列表循环' },
  { mode: 'focus', label: '仅播收藏' },
  { mode: 'single', label: '单条循环' },
];

function formatDurationMMSS(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function Transcript({
  sentences, current, following, onDetach, onSeek, children,
}: {
  sentences: readonly FlattenedSentence[];
  current: number;
  following: boolean;
  onDetach: () => void;
  onSeek: (sentence: FlattenedSentence) => void;
  children: React.ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const active = useRef<HTMLSpanElement>(null);
  const followTop = useRef(0);

  useLayoutEffect(() => {
    const box = panel.current;
    const line = active.current;
    if (!following || !box || !line) return;
    // Compare against the actual clamped position to distinguish user scrolling
    // (including keyboard or scrollbar) from our own immediate scroll.
    box.scrollTop += line.getBoundingClientRect().top - box.getBoundingClientRect().top
      - box.clientHeight * 0.26;
    followTop.current = box.scrollTop;
  }, [current, following]);

  const paragraphs: FlattenedSentence[][] = [];
  for (const sentence of sentences) {
    if (paragraphs.at(-1)?.[0]?.stageIndex !== sentence.stageIndex) paragraphs.push([]);
    paragraphs[paragraphs.length - 1].push(sentence);
  }
  return (
    <div
      className="listen-transcript"
      ref={panel}
      tabIndex={0}
      role="region"
      aria-label="完整讲稿"
      onScroll={(event) => {
        if (following && Math.abs(event.currentTarget.scrollTop - followTop.current) > 1) onDetach();
      }}
    >
      {paragraphs.map((paragraph) => (
        <p key={paragraph[0].stageIndex}>
          {paragraph.map((sentence) => {
            const selected = sentence.globalIndex === current;
            return (
              <span
                key={sentence.globalIndex}
                ref={selected ? active : undefined}
                className="listen-sentence"
                role="button"
                tabIndex={0}
                aria-current={selected ? 'true' : undefined}
                onClick={() => onSeek(sentence)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSeek(sentence);
                  }
                }}
              >{sentence.text}</span>
            );
          })}
        </p>
      ))}
      {children}
    </div>
  );
}

export function ListenScreen({
  storageUnavailable,
  term,
  discipline,
  sourceLabel,
  selectionReason,
  navMode,
  playback,
  onSetSleepTimer,
  lessonState,
  upNextIds,
  upcomingItems,
  queueExhaustedReason,
  seriesComplete,
  queueExhaustedMessage,
  isStarred,
  isMastered,
  rate,
  loopMode,
  chimeEnabled,
  announceTitle,
  onPlay,
  onTogglePlay,
  onSeekToTime,
  onSeekToSentence,
  onReplayPreviousSentence,
  onSkipNext,
  onSkipPrev,
  onRetry,
  onToggleSentenceLoop,
  onOpenLab,
  onReplayQueue,
  onGoExplore,
  onGoProfile,
  onRemoveUpNext,
  onSelectRelatedTerm,
  onToggleStar,
  onToggleMastered,
  onChangeVoice,
  onChangeRate,
  onChangeLoopMode,
  onToggleChime,
  onToggleAnnounceTitle,
}: ListenScreenProps) {
  const [transcriptExpanded, setTranscriptExpanded] = useState(false);
  const reading = useReading(term, transcriptExpanded);
  const notes = reading.notes ?? term;
  const [following, setFollowing] = useState(true);
  const [showMoreSheet, setShowMoreSheet] = useState(false);
  const [showQueueSheet, setShowQueueSheet] = useState(false);
  const [scrubPreviewSec, setScrubPreview] = useState<number | null>(null);
  const isPointerScrubbingRef = useRef(false);
  const trackId = term?.episode ? JSON.stringify([term.episode.episodeId, term.episode.revision]) : term?.id;
  const next = upcomingItems[0] && resolveListeningTerm(upcomingItems[0].termId, upcomingItems[0].revision);
  const [previousId, setPreviousId] = useState(trackId);
  if (previousId !== trackId) {
    setPreviousId(trackId);
    setTranscriptExpanded(false);
    setFollowing(true);
    setScrubPreview(null);
  }

  const upNextCount = upNextIds.length;
  const availabilityLabel = AVAILABILITY_LABELS[playback.availability];
  const resolvedDiscipline =
    discipline ?? (term ? (disciplineByIdMap.get(term.discipline) ?? null) : null);

  const sentences: readonly FlattenedSentence[] = lessonState
    ? lessonState.sentences
    : term
      ? flattenTermSentences(term).sentences
      : [];

  const stageCount = term?.stages.length ?? 0;
  const rawStageIdx = lessonState ? lessonState.stageIndex : playback.position.stageIndex;
  const activeStageIndex =
    stageCount > 0 ? Math.max(0, Math.min(rawStageIdx, stageCount - 1)) : 0;
  const activeStage = term?.stages[activeStageIndex] ?? null;
  const hasExample = term && conceptScenes(term.id).length > 0;
  const textOnly = playback.availability === 'text-only';

  const activeGlobalSentenceIndex = (() => {
    if (sentences.length === 0) return 0;
    if (seriesComplete) return sentences.length - 1;
    const candidate = lessonState
      ? lessonState.globalSentenceIndex
      : playback.position.globalSentenceIndex;
    return Math.max(0, Math.min(candidate, sentences.length - 1));
  })();

  const currentSentence = sentences[activeGlobalSentenceIndex] ?? null;
  const prevSentence =
    activeGlobalSentenceIndex > 0 ? sentences[activeGlobalSentenceIndex - 1] : null;
  const nextSentence =
    activeGlobalSentenceIndex + 1 < sentences.length
      ? sentences[activeGlobalSentenceIndex + 1]
      : null;

  const currentSentenceText =
    currentSentence?.text || lessonState?.currentSentenceText || activeStage?.spoken || '';

  const excerpt = useRef<HTMLElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const atEnd = seriesComplete || playback.status === 'ended';
  const timer = playback.sleepTimer;
  const waitingForNext = playback.sleepStop === 'end' && Boolean(next) && !seriesComplete;
  const timerLabel = timer?.mode === 'end' ? '本篇播完后暂停'
    : timer?.mode === 'minutes'
      ? new Date(timer.deadline).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }) + ' 暂停'
      : '未开启';
  const showEnd = Boolean(!term?.episode && queueExhaustedMessage && atEnd && !transcriptExpanded && !waitingForNext);
  useLayoutEffect(() => {
    const box = excerpt.current;
    const line = caption.current;
    if (!box || !line) return;
    // At larger type sizes, drop a context sentence instead of showing half a line.
    const fit = () => {
      const adjacent = box.querySelectorAll<HTMLElement>('.listen-context');
      adjacent.forEach((element) => { element.hidden = false; });
      for (const element of adjacent) {
        if (box.scrollHeight <= box.clientHeight) break;
        element.hidden = true;
      }
      const offset = line.getBoundingClientRect().top - box.getBoundingClientRect().top;
      box.scrollTop += offset - Math.max(0, (box.clientHeight - line.clientHeight) / 2);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, [trackId, activeGlobalSentenceIndex, currentSentenceText, transcriptExpanded, showEnd]);

  const totalSentences = sentences.length || playback.position.totalSentences || 1;
  const hasExactDuration =
    playback.position.hasExactTiming &&
    playback.position.durationSec !== null &&
    playback.position.durationSec > 0;
  const durationSec = hasExactDuration ? (playback.position.durationSec as number) : 0;
  const liveSec = hasExactDuration
    ? Math.max(0, Math.min(durationSec, playback.position.currentTimeSec))
    : 0;
  const displayedSec =
    scrubPreviewSec !== null && hasExactDuration
      ? Math.max(0, Math.min(durationSec, scrubPreviewSec))
      : seriesComplete ? durationSec : liveSec;

  const scrubberStyle: ScrubberSliderStyle = {
    '--attr-min': '0',
    '--attr-max': String(durationSec || 1),
    '--control-value': String(displayedSec),
  };

  const commitPointerScrub = (overrideVal?: number) => {
    if (!isPointerScrubbingRef.current) return;
    isPointerScrubbingRef.current = false;
    const target = overrideVal ?? scrubPreviewSec;
    setScrubPreview(null);
    if (target !== null && hasExactDuration) {
      onSeekToTime(target);
    }
  };

  const relatedTerms = (() => {
    if (!term) return [];
    const out: TermEntry[] = [];
    for (const rid of term.relatedIds) {
      const rel = termByIdMap.get(rid);
      if (rel) out.push(rel);
    }
    return out;
  })();

  return (
    <div className="listen-screen">
      <header className="listen-mast">
        <div className="listen-brand"><Mark size={29} />{BRAND.shortName}</div>
        {navMode === 'compact' && (
          <>
            <button type="button" onClick={onGoExplore}>探索</button>
            {onGoProfile && <button type="button" onClick={onGoProfile}>我的</button>}
          </>
        )}
        {term && (
          <button type="button" aria-label={isStarred ? '取消收藏' : '收藏'} aria-pressed={isStarred} onClick={onToggleStar}>
            <Star size={21} strokeWidth={1.65} fill={isStarred ? 'currentColor' : 'none'} />
          </button>
        )}
        <button type="button" aria-label="更多播放选项" aria-haspopup="dialog"
          aria-expanded={showMoreSheet} onClick={() => setShowMoreSheet(true)}>
          <MoreHorizontal size={24} />
        </button>
      </header>

      {term && (
        <div className={transcriptExpanded ? 'listen-heading compact' : 'listen-heading'}>
          {!transcriptExpanded && (
            <div className="listen-subject">
              {resolvedDiscipline?.name}
              {playback.availability !== 'recorded' && ' · ' + availabilityLabel}
              {playback.sentenceLoop && ' · 单句循环'}
              {timer && ' · ' + timerLabel}
            </div>
          )}
          <h1>{term.term}</h1>
          {seriesComplete ? (
            <div className="listen-finished" role="status">本组已结束</div>
          ) : waitingForNext ? (
            <div className="listen-finished" role="status">已定时停止 · 点播放继续下一篇</div>
          ) : playback.sleepStop === 'minutes' ? (
            <div className="listen-finished" role="status">已定时暂停 · 点播放继续收听</div>
          ) : atEnd && term.episode ? (
            <div className="listen-finished" role="status">{next ? '本篇已结束' : '已到队列末尾'}</div>
          ) : !transcriptExpanded && (
            next && loopMode !== 'single' && !playback.sentenceLoop
              ? <div className="listen-english listen-next-title">下一篇 · {next.term}</div>
              : <div className="listen-english" lang="en">{term.enTerm}</div>
          )}
        </div>
      )}
      {storageUnavailable && !playback.error && (
        <p className="listen-alert-banner" role="status">无法保存进度，离开后可能需要重新定位。</p>
      )}
      {playback.error && (
        <div className="listen-alert-banner" role="alert">
          <AlertCircle size={19} aria-hidden="true" />
          <p className="listen-alert-msg">{playback.error.message}</p>
          <button type="button" onClick={onRetry}>重试</button>
        </div>
      )}

      {!term || showEnd ? (
        <section className="listen-end" role="status">
          <strong>{queueExhaustedReason ? EXHAUSTED_BADGE_LABELS[queueExhaustedReason] : '暂无下一篇'}</strong>
          <p>{queueExhaustedMessage ?? '当前队列为空，可前往探索选择专题。'}</p>
          <button type="button" onClick={onReplayQueue}>重新收听本组</button>
          <button type="button" onClick={onGoExplore}>去探索换专题</button>
        </section>
      ) : transcriptExpanded ? (
        <Transcript
          sentences={sentences}
          current={activeGlobalSentenceIndex}
          following={following}
          onDetach={() => setFollowing(false)}
          onSeek={(sentence) => onSeekToSentence(sentence.stageIndex, sentence.sentenceIndex, {
            autoPlay: playback.isPlaying,
          })}
        >
          {lessonState?.versionMismatchFallback && (
            <p role="note">内容已更新，当前以基础图文与讲解句序呈现。</p>
          )}
          <section className="listen-notes" onClick={() => setFollowing(false)} aria-label="延伸阅读">
            {term.episode?.sources?.length ? (
              <details>
                <summary>参考来源</summary>
                {term.episode.sources.map((source) => (
                  <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                    {source.title} <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                ))}
              </details>
            ) : null}
            {(reading.failed || notes?.formula || notes?.pitfall || notes?.realWorld ||
              (notes?.deconstruct.length && notes.deconstruct.join('') !== term.stages.map(s => s.spoken).join(''))) ? <details>
              <summary>补充说明</summary>
              <ReadingStatus reading={reading} />
              {notes?.deconstruct.map((bullet) => <p key={bullet}>{bullet}</p>)}
              {notes?.formula && <p>{notes.formula}</p>}
              {notes?.pitfall && <p>{notes.pitfall}</p>}
              {notes?.realWorld && <p>{notes.realWorld}</p>}
            </details> : null}
            {relatedTerms.length > 0 && (
              <details>
                <summary>相关概念</summary>
                {relatedTerms.map((rel) => (
                  <button key={rel.id} type="button" disabled={!onSelectRelatedTerm}
                    onClick={() => onSelectRelatedTerm?.(rel.id)}>
                    {rel.term}<ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                ))}
              </details>
            )}
            {lessonState?.lab && (
              <button type="button" onClick={onOpenLab}>
                <FlaskConical size={17} aria-hidden="true" />互动实验 · {lessonState.lab.title}
              </button>
            )}
            <button type="button" aria-pressed={isStarred} onClick={onToggleStar}>
              <Star size={17} aria-hidden="true" />{isStarred ? '已收藏' : '收藏概念'}
            </button>
          </section>
        </Transcript>
      ) : (
        <section ref={excerpt} className="listen-excerpt" aria-label="听读" key={trackId}>
          {term && !term.episode && hasExample && <div className="listen-art concept-preview">
            <ConceptExample term={term} compact />
          </div>}
          {term?.episode && <ListenArt episode={term.episode} seconds={displayedSec}
            running={playback.status === 'playing' && scrubPreviewSec === null} rate={rate} />}
          <div className="listen-lines">
            {prevSentence && <p className="listen-context">{prevSentence.text}</p>}
            <p ref={caption} className="listen-caption-current">{currentSentenceText}</p>
            {nextSentence && <p className="listen-context">{nextSentence.text}</p>}
          </div>
        </section>
      )}

      {seriesComplete && (
        <div className="listen-replay-actions">
          <button type="button" onClick={onReplayQueue}>
            <RotateCw size={17} aria-hidden="true" />重新收听本组
          </button>
          <button type="button" onClick={onGoExplore}>
            <Compass size={17} aria-hidden="true" />去探索
          </button>
        </div>
      )}
      {term && (
        <footer className="listen-dock" aria-label="播放控制区">
          {(playback.groupAudio || playback.foregroundPlayback) && !seriesComplete && (
            <div className="listen-group-audio" role="status">
              {playback.foregroundPlayback === 'paused' ? '离开页面时已暂停，点播放继续' : (
                <>
                  {playback.groupAudio === 'fetching' ? '正在预载整组音频，点暂停可取消'
                    : playback.groupAudio === 'ready' ? '整组音频已预载，仅本页有效'
                      : playback.groupAudio === 'separate' ? '当前逐篇播放，断网可能中断' : null}
                  {playback.foregroundPlayback && <div>在此内置浏览器中，锁屏或切换应用会暂停</div>}
                </>
              )}
            </div>
          )}
          <div className="listen-reader-actions">
            {transcriptExpanded && !following && (
              <button type="button" onClick={() => setFollowing(true)}>回到当前句</button>
            )}
            <button type="button" className="listen-expand-btn" aria-expanded={transcriptExpanded}
              onClick={() => {
                setTranscriptExpanded(!transcriptExpanded);
                setFollowing(true);
              }}>
              <BookOpen size={17} aria-hidden="true" />
              {transcriptExpanded ? '收起全文' : '展开全文'}
              {transcriptExpanded ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
            </button>
          </div>
          {hasExactDuration ? (
            <div className="listen-time-readout">
              <span>{formatDurationMMSS(displayedSec)}</span>
              <input
                id="track-scrubber" type="range" className="listen-scrubber"
                min={0} max={durationSec} step={0.1} value={displayedSec}
                aria-label="播放进度" style={scrubberStyle}
                aria-valuetext={formatDurationMMSS(displayedSec) + ' / ' + formatDurationMMSS(durationSec)}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  isPointerScrubbingRef.current = true;
                }}
                onChange={(e) => {
                  const value = e.target.valueAsNumber;
                  if (isPointerScrubbingRef.current) setScrubPreview(value);
                  else onSeekToTime(value);
                }}
                onPointerUp={(e) => commitPointerScrub(e.currentTarget.valueAsNumber)}
                onPointerCancel={() => commitPointerScrub()}
                onBlur={() => commitPointerScrub()}
              />
              <span>{formatDurationMMSS(durationSec)}</span>
            </div>
          ) : (
            <div className="listen-time-readout">
              <span>第 {activeGlobalSentenceIndex + 1} 句</span>
              <progress aria-label="讲解句序进度" max={totalSentences} value={activeGlobalSentenceIndex + 1} />
              <span>共 {totalSentences} 句</span>
            </div>
          )}
          <div className="listen-transport-row">
            <button type="button" aria-label="队列" aria-haspopup="dialog" aria-expanded={showQueueSheet}
              onClick={() => setShowQueueSheet(true)}>
              <ListMusic size={22} strokeWidth={1.65} />
            </button>
            <button type="button" disabled={textOnly} aria-label="重听" title="重听上一句" onClick={() => {
              setFollowing(true);
              const target = prevSentence ?? currentSentence;
              if (seriesComplete && target) {
                onSeekToSentence(target.stageIndex, target.sentenceIndex, { autoPlay: true });
              } else onReplayPreviousSentence();
            }}>
              <RotateCcw size={25} strokeWidth={1.8} />
              <span>重听</span>
            </button>
            <button type="button" className="listen-play-btn"
              onClick={() => {
                if (textOnly) { setTranscriptExpanded(!transcriptExpanded); return; }
                if (atEnd) setFollowing(true);
                if (atEnd || (playback.resumeAfterLabAvailable && !playback.isPlaying)) onPlay();
                else onTogglePlay();
              }}
              aria-label={textOnly ? (transcriptExpanded ? '返回概览' : '阅读原文') : waitingForNext ? '继续收听下一篇' : seriesComplete ? '重播本篇' : atEnd ? '从头重播' : playback.isPlaying ? '暂停' : '开始播放'}>
              {textOnly ? <BookOpen size={27} /> : atEnd && !waitingForNext ? <RotateCw size={28} />
                : playback.isPlaying ? <Pause size={27} fill="currentColor" /> : <Play size={27} fill="currentColor" />}
            </button>
            <button type="button" aria-label="下一篇" disabled={upcomingItems.length === 0} onClick={onSkipNext}>
              <SkipForward size={24} fill="currentColor" strokeWidth={1.5} />
              <span>下一篇</span>
            </button>
            <button type="button" aria-label="播放倍速" aria-haspopup="dialog" aria-expanded={showMoreSheet}
              onClick={() => setShowMoreSheet(true)}>
              {rate.toFixed(1)}×
            </button>
          </div>
        </footer>
      )}

      {/* 更多选项弹窗 */}
      <ModalDialog
        open={showMoreSheet}
        onClose={() => setShowMoreSheet(false)}
        labelledBy="listen-more-dialog-title"
        className="detail-sheet"
      >
        <div className="modal-sheet-head">
          <div>
            <h2 id="listen-more-dialog-title" className="modal-sheet-title">
              更多选项
            </h2>
            {term ? <div className="modal-sheet-sub">{term.term}</div> : null}
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={() => setShowMoreSheet(false)}
            aria-label="关闭"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="detail-body">
          {term?.recording && onChangeVoice && (
            <section className="detail-section" aria-label="本篇声线">
              <h3 className="meta-label">本篇声线</h3>
              <div className="sleep-timer-choices">
                {tracksFor(term.id).map(track => {
                  const selected = term.recording?.revision === revisionFor(track);
                  return <button key={track.voice} type="button" aria-pressed={selected}
                    className={selected ? 'detail-action active' : 'detail-action'}
                    onClick={() => { if (!selected) onChangeVoice(revisionFor(track)); }}>
                    {track.gender === 'male' ? '男声 · Ryan' : '女声 · Serena'}
                  </button>;
                })}
              </div>
            </section>
          )}
          <section className="detail-section sleep-timer" aria-labelledby="sleep-timer-title">
            <div className="sleep-timer-head">
              <h3 className="meta-label" id="sleep-timer-title">
                <Timer size={15} aria-hidden="true" />定时关闭
              </h3>
              <span role="status">{timerLabel}</span>
              <button type="button" disabled={!timer} onClick={() => onSetSleepTimer(null)}>关闭定时</button>
            </div>
            <div className="sleep-timer-choices">
              {(['end', 15, 30, 60] as const).map(choice => {
                const selected = choice === 'end' ? timer?.mode === 'end' :
                  timer?.mode === 'minutes' && timer.minutes === choice;
                return (
                  <button key={choice} type="button" aria-pressed={selected}
                    className={selected ? 'detail-action active' : 'detail-action'}
                    onClick={() => onSetSleepTimer(choice)}>
                    {choice === 'end' ? '本篇结束' : choice + ' 分钟'}
                  </button>
                );
              })}
            </div>
            {timer && <p>{timer.mode === 'end'
              ? '主动换篇或开启单句循环会取消定时。'
              : '暂停和换篇时继续计时。刷新页面会取消定时。'}</p>}
          </section>
          <div className="listen-more-quick-row">
            <button
              type="button"
              className="detail-action"
              onClick={() => {
                setShowMoreSheet(false);
                onSkipPrev();
              }}
            >
              <SkipBack size={16} aria-hidden="true" />
              <span>上一篇</span>
            </button>
            <button
              type="button"
              className={`detail-action${playback.sentenceLoop ? ' active' : ''}`}
              aria-pressed={playback.sentenceLoop}
              onClick={onToggleSentenceLoop}
            >
              <Repeat1 size={16} aria-hidden="true" />
              <span>{playback.sentenceLoop ? '单句循环：开' : '单句循环'}</span>
            </button>
            <button
              type="button"
              className="detail-action"
              onClick={() => {
                setShowMoreSheet(false);
                setShowQueueSheet(true);
              }}
            >
              <ListMusic size={16} aria-hidden="true" />
              <span>队列预览</span>
            </button>
          </div>

          <div className="listen-more-quick-row">
            <button
              type="button"
              className={`detail-action${isStarred ? ' starred' : ''}`}
              aria-pressed={isStarred}
              onClick={onToggleStar}
            >
              <Star size={16} fill={isStarred ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{isStarred ? '已收藏' : '收藏'}</span>
            </button>
            <button
              type="button"
              className={`detail-action${isMastered ? ' active' : ''}`}
              aria-pressed={isMastered}
              onClick={onToggleMastered}
            >
              <Check size={16} aria-hidden="true" />
              <span>{isMastered ? '已掌握' : '标为已掌握'}</span>
            </button>
            <button
              type="button"
              className={`detail-action${chimeEnabled ? ' active' : ''}`}
              aria-pressed={chimeEnabled}
              onClick={onToggleChime}
            >
              {chimeEnabled ? (
                <Bell size={16} aria-hidden="true" />
              ) : (
                <BellOff size={16} aria-hidden="true" />
              )}
              <span>{chimeEnabled ? '提示音：开' : '提示音：关'}</span>
            </button>
          </div>

          <div className="detail-section">
            <h3 className="meta-label">
              <Gauge size={12} aria-hidden="true" />
              <span>语速选择</span>
            </h3>
            <div className="rate-segmented" role="radiogroup" aria-label="播放语速">
              {RATE_OPTIONS.map((opt) => {
                const selected = rate === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`rate-seg-btn${selected ? ' selected' : ''}`}
                    onClick={() => onChangeRate(opt.value)}
                  >
                    <span className="rate-seg-val">{opt.label}</span>
                    <span className="rate-seg-desc">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="detail-section">
            <h3 className="meta-label">
              <Repeat size={12} aria-hidden="true" />
              <span>循环模式</span>
            </h3>
            <div className="listen-loop-segmented" role="radiogroup" aria-label="循环模式">
              {LOOP_MODE_OPTIONS.map((opt) => {
                const selected = loopMode === opt.mode;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`detail-action${selected ? ' active' : ''}`}
                    onClick={() => onChangeLoopMode(opt.mode)}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="skip-toggle-row">
            <span>播报条目前朗读标题</span>
            <input
              type="checkbox"
              checked={announceTitle}
              onChange={onToggleAnnounceTitle}
            />
          </label>

          <div className="listen-more-nav-row">
            <button
              type="button"
              className="detail-action"
              onClick={() => {
                setShowMoreSheet(false);
                onGoExplore();
              }}
            >
              <Compass size={16} aria-hidden="true" />
              <span>探索专题</span>
            </button>
            {onGoProfile ? (
              <button
                type="button"
                className="detail-action"
                onClick={() => {
                  setShowMoreSheet(false);
                  onGoProfile();
                }}
              >
                <User size={16} aria-hidden="true" />
                <span>我的</span>
              </button>
            ) : null}
          </div>
        </div>
      </ModalDialog>

      {/* 待播与队列预览弹窗 */}
      <ModalDialog
        open={showQueueSheet}
        onClose={() => setShowQueueSheet(false)}
        labelledBy="listen-queue-dialog-title"
        className="modal-sheet"
      >
        <div className="modal-sheet-head">
          <div>
            <h2 id="listen-queue-dialog-title" className="modal-sheet-title">
              {sourceLabel}
            </h2>
            <div className="modal-sheet-sub">{selectionReason}</div>
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={() => setShowQueueSheet(false)}
            aria-label="关闭"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-sheet-body">
          <div className="listen-queue-sheet-content">
            <section className="detail-section">
              <h3 className="meta-label">接着听（{upNextCount}）</h3>
              {upNextCount === 0 ? (
                <p className="listen-queue-empty">暂无手动插入的待播概念，可在探索页点「接着听」。</p>
              ) : (
                <ul className="listen-queue-list">
                  {upNextIds.map((id) => {
                    const queuedTerm = resolveListeningTerm(id);
                    if (!queuedTerm) return null;
                    const queuedDisc = disciplineByIdMap.get(queuedTerm.discipline);
                    return (
                      <li key={id} className="listen-queue-item">
                        <div className="listen-queue-item-info">
                          <div className="listen-queue-item-title">
                            {queuedDisc ? (
                              <span
                                className="tab-dot"
                                style={{ backgroundColor: queuedDisc.accent }}
                                aria-hidden="true"
                              />
                            ) : null}
                            <span>{queuedTerm.term}</span>
                          </div>
                          <div className="listen-queue-item-sub">{queuedTerm.tagline}</div>
                        </div>
                        <button
                          type="button"
                          className="mini-icon-btn danger"
                          onClick={() => onRemoveUpNext(id)}
                          aria-label={`从待播移除「${queuedTerm.term}」`}
                          title="移除"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="detail-section">
              <h3 className="meta-label">接下来将播</h3>
              {upcomingItems.length === 0 ? (
                <p className="listen-queue-empty">本组后续暂无更多概念。</p>
              ) : (
                <ul className="listen-queue-list">
                  {upcomingItems.map((item, idx) => {
                    const itemTerm = resolveListeningTerm(item.termId, item.revision);
                    if (!itemTerm) return null;
                    const itemDisc = disciplineByIdMap.get(itemTerm.discipline);
                    return (
                      <li key={`${item.source}-${item.termId}-${idx}`} className="listen-queue-item">
                        <div className="listen-queue-item-info">
                          <div className="listen-queue-item-title">
                            {itemDisc ? (
                              <span
                                className="tab-dot"
                                style={{ backgroundColor: itemDisc.accent }}
                                aria-hidden="true"
                              />
                            ) : null}
                            <span>{itemTerm.term}</span>
                            <span className="listen-queue-source-tag">
                              {UPCOMING_SOURCE_LABELS[item.source]}
                            </span>
                          </div>
                          <div className="listen-queue-item-sub">{item.reason}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <div className="listen-queue-footer">
              <button
                type="button"
                className="cleared-btn primary"
                onClick={() => {
                  setShowQueueSheet(false);
                  onGoExplore();
                }}
              >
                去探索换专题
              </button>
            </div>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
