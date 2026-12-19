import { ChevronDown, Compass, FlaskConical, Headphones, Pause, Play, RotateCcw, SkipForward, UserRound } from 'lucide-react';
import { Mark } from '../../../../src/components/Mark';
import type { SceneProps } from '../types';
import { Sky } from './Sky';
import './nocturne.css';

const digits = (n: number) => String(Math.floor(n)).padStart(2, '0');
const clock = (s: number) => digits(s / 60) + ':' + digits(s % 60);
const bars = Array.from({ length: 91 }, (_, i) => {
  const x = 3 + i * 3.6;
  const h = 2 + Math.abs(3 * Math.sin(0.3 * i + 8) + 4 * Math.sin(i * 0.45) + 7 * Math.cos(i * 5));
  return `M${x.toFixed(1)} ${(15 - h).toFixed(1)}V${(15 + h).toFixed(1)}`;
}).join('');

function Timeline({ lesson, time, onSeek }: Pick<SceneProps, 'lesson' | 'time' | 'onSeek'>) {
  const pct = Math.min(100, Math.max(0, 100 * time / lesson.duration));
  return (
    <div className="n-timeline">
      <div className="n-range">
        <svg aria-hidden="true" viewBox="0 0 330 30" preserveAspectRatio="none" strokeWidth="1.9" strokeLinecap="round">
          <path d={bars} stroke="currentColor" opacity=".3" />
          <path d={bars} stroke="var(--n-cool)" style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }} />
        </svg>
        <span className="n-cursor" style={{ left: pct + '%' }} />
        <input type="range" min={0} step="0.01" max={lesson.duration} value={time}
          aria-label="播放进度" aria-valuetext={clock(time) + ' / ' + clock(lesson.duration)}
          onChange={e => onSeek(e.currentTarget.valueAsNumber)} />
      </div>
      <div className="n-clock" aria-hidden="true"><span>{clock(time)}</span><span>{clock(lesson.duration)}</span></div>
    </div>
  );
}

function keepUnits(text: string) {
  return text.split(/(\d+(?:\.\d+)? (?:V|Ω|A|元)|除以)/g).map((s, i) =>
    i % 2 ? <span key={i} style={{ whiteSpace: 'nowrap' }}>{s}</span> : s);
}

function Narration({ lesson, cue }: Pick<SceneProps, 'lesson' | 'cue'>) {
  return (
    <section className="n-caption" aria-label="本句讲解">
      <span className="n-divider">{lesson.subject}</span>
      <p data-m1={cue.phase}>{keepUnits(cue.text)}</p>
    </section>
  );
}

export default function Nocturne(props: SceneProps) {
  const { compact, playing, lesson, dark, cue, onSettings, onExplore, onProfile, onLab, onReplay, onPlay, onNext } = props;
  return (
    <section className="m1-nocturne" data-night={dark} data-playing={playing}>
      <header className="n-header">
        <button type="button" className="n-brand" aria-label="知响 · 外观设置" onClick={onSettings}>
          <Mark size={26} />知响<ChevronDown size={14} />
        </button>
        {compact && <button type="button" onClick={onExplore}><Compass size={18} />探索</button>}
        <button type="button" aria-label="打开实验" onClick={onLab}><FlaskConical size={17} />实验</button>
      </header>
      <h1>{lesson.title}</h1>
      <div className="n-plate"><Sky topic={lesson.id} phase={cue.phase} /></div>
      <Narration {...props} />
      <Timeline {...props} />
      <div className="n-player">
        <button type="button" aria-label="重听上一句" onClick={onReplay}>
          <RotateCcw size={23} strokeWidth={1.75} />重听
        </button>
        <button type="button" className="n-play" aria-label={playing ? '暂停' : '播放'} onClick={onPlay}>
          {playing ? <Pause size={25} fill="currentColor" /> : <Play size={25} fill="currentColor" />}
        </button>
        <button type="button" aria-label="下一条" onClick={onNext}>
          <SkipForward size={23} strokeWidth={1.75} />下一条
        </button>
      </div>
      {!compact && (
        <nav className="n-nav" aria-label="主导航">
          <button type="button" aria-current="page" onClick={e => e.currentTarget.closest('.m1-nocturne')?.scrollTo({ top: 0 })}>
            <Headphones size={19} />收听
          </button>
          <button type="button" onClick={onExplore}><Compass size={19} />探索</button>
          <button type="button" onClick={onProfile}><UserRound size={19} />我的</button>
        </nav>
      )}
    </section>
  );
}
