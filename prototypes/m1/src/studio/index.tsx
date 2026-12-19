import { ArrowUpRight, Compass, FlaskConical, Headphones, Pause, Play, RotateCcw, SkipForward, UserRound } from 'lucide-react';
import type { SceneProps } from '../types';
import { Mark } from '../../../../src/components/Mark';
import { Meter } from './Meter';
import { CoinScale, Specimens } from './Samples';
import './studio.css';

const instruments = { ohm: Meter, cost: CoinScale, nature: Specimens };
const subjects = { ohm: '01', cost: '02', nature: '03' };

function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function caption(text: string) {
  return text.split(/(\d+(?:\.\d+)? [AVΩ元]|除以)/u).map((part, index) =>
    index % 2 ? <span key={index} style={{ whiteSpace: 'nowrap' }}>{part}</span> : part
  );
}

export default function Studio({
  lesson, cue, time, playing, dark, compact, onPlay, onReplay, onNext, onSeek,
  onLab, onExplore, onProfile, onSettings,
}: SceneProps) {
  const Instrument = instruments[lesson.id];
  const elapsed = Math.min(lesson.duration, Math.max(time, 0));
  const fill = lesson.duration > 0 ? elapsed / lesson.duration * 100 : 0;
  return <article className="zx-c" data-dark={dark} data-playing={playing}>
    <div className="zx-c-layout">
      <header>
        <button type="button" className="zx-c-brand" aria-label="知响，外观设置" onClick={onSettings}>
          <Mark size={28} />知响
        </button>
        {compact ? (
          <div className="zx-c-links">
            <button type="button" onClick={onExplore}><Compass size={17}/>探索</button>
            <button type="button" aria-label="我的" onClick={onProfile}><UserRound size={19}/></button>
          </div>
        ) : (
          <span className="zx-c-index">{lesson.subject}<span />{subjects[lesson.id]} / 03</span>
        )}
      </header>
      <section className="zx-c-heading">
        <h1>{lesson.title}</h1>
        <button type="button" onClick={onLab} aria-label="打开实验">
          <FlaskConical size={17}/>做实验<ArrowUpRight size={15} />
        </button>
      </section>
      <div className="zx-c-plate">
        <Instrument phase={cue.phase} />
      </div>
      <section className="zx-c-legend" aria-live="polite">
        <div className="zx-c-stat">
          <i />{playing ? '正在讲解' : time > 0 ? '讲解暂停' : '声音导览'}
        </div>
        <p data-m1={cue.phase}>{caption(cue.text)}</p>
      </section>
      <footer>
        <div className="zx-c-scrub">
          <span>{clock(elapsed)}</span>
          <input type="range" aria-label="播放进度" min={0} max={lesson.duration} step={.1} value={elapsed}
            aria-valuetext={`${clock(elapsed)} / ${clock(lesson.duration)}`}
            style={{ backgroundImage: `linear-gradient(to right, var(--c-blue) ${fill}%,var(--c-line) ${fill}%)` }}
            onChange={event => onSeek(event.currentTarget.valueAsNumber)}/>
          <span>{clock(lesson.duration)}</span>
        </div>
        <div className="zx-c-controls">
          <button type="button" aria-label="重听上一句" onClick={onReplay}><RotateCcw size={23} strokeWidth={2.4}/></button>
          <button type="button" aria-label={playing ? '暂停' : '播放'} className="zx-c-press" onClick={onPlay}>
            {playing ? <Pause fill="currentColor" size={25}/> : <Play fill="currentColor" size={25}/>}
          </button>
          <button type="button" aria-label="下一条" onClick={onNext}><SkipForward size={23} fill="currentColor" /></button>
        </div>
      </footer>
      {!compact && <nav aria-label="主导航">
        <button type="button" aria-current="page" onClick={e => e.currentTarget.closest('article')?.scrollTo(0, 0)}><Headphones size={19}/>收听</button>
        <button type="button" onClick={onExplore}><Compass size={19}/>探索</button>
        <button type="button" onClick={onProfile}><UserRound size={19}/>我的</button>
      </nav>}
    </div>
  </article>;
}
