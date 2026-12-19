import { Pause, Play, RotateCw, SkipForward } from 'lucide-react';
import type { PlaybackStatus } from '../../playback/types';
import type { DisciplineMeta, TermEntry } from '../../types';

export interface MiniPlayerBarProps {
  term: TermEntry | null;
  discipline: DisciplineMeta | null;
  isPlaying: boolean;
  status: PlaybackStatus;
  progressRatio: number;
  seriesComplete?: boolean;
  onTogglePlay: () => void;
  onSkipNext: () => void;
  onReturnToListen: () => void;
}

function getStatusCue(status: PlaybackStatus, isPlaying: boolean): string {
  if (status === 'loading') return '加载中';
  if (status === 'error') return '播放异常';
  if (status === 'interrupted') return '已中断';
  if (isPlaying || status === 'playing') return '正在播放';
  if (status === 'ended') return '已播完';
  return '已暂停';
}

export function MiniPlayerBar({
  term,
  discipline,
  isPlaying,
  status,
  progressRatio,
  seriesComplete,
  onTogglePlay,
  onSkipNext,
  onReturnToListen,
}: MiniPlayerBarProps) {
  if (!term) return null;

  const clampedRatio = Number.isFinite(progressRatio)
    ? Math.max(0, Math.min(1, progressRatio))
    : 0;
  const statusCue = seriesComplete ? '本组已结束' : getStatusCue(status, isPlaying);

  return (
    <section className="mini-player-bar" role="region" aria-label="正在收听">
      <div className="mini-player-progress" aria-hidden="true">
        <div
          className="mini-player-progress-fill"
          style={{ width: `${Math.round(clampedRatio * 1000) / 10}%` }}
        />
      </div>

      <div className="mini-player-row">
        <button
          type="button"
          className="mini-player-main"
          onClick={onReturnToListen}
          aria-label={`回到收听页：${term.term}（${statusCue}）`}
        >
          <span
            className="tab-dot mini-player-dot"
            style={{ backgroundColor: discipline?.accent ?? 'var(--accent)' }}
            aria-hidden="true"
          />
          <span className="mini-player-meta">
            <span className="mini-player-title">{term.term}</span>
            <span className="mini-player-sub">
              {discipline ? `${discipline.name} · ` : ''}
              {statusCue}
            </span>
          </span>
        </button>

        <div className="mini-player-actions">
          <button
            type="button"
            className="mini-player-btn"
            onClick={onTogglePlay}
            aria-label={seriesComplete ? '从第一篇重新播放' : isPlaying ? '暂停播放' : '继续播放'}
            title={seriesComplete ? '重新收听本组' : isPlaying ? '暂停' : '播放'}
          >
            {seriesComplete ? (
              <RotateCw size={18} aria-hidden="true" />
            ) : isPlaying ? (
              <Pause size={18} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={18} fill="currentColor" style={{ marginLeft: 1 }} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="mini-player-btn"
            onClick={onSkipNext}
            disabled={seriesComplete}
            aria-label="跳过到下一条"
            title="下一条"
          >
            <SkipForward size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
