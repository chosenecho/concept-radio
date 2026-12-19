import {
  Compass,
  Headphones,
  UserRound,
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  SlidersHorizontal,
  ArrowUpRight,
} from 'lucide-react';
import { Mark } from '../../../../src/components/Mark';
import type { SceneProps } from '../types';
import { Plate } from './Plates';
import './reader.css';

const stamp = (t: number) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function typeset(text: string) {
  return text.split(/(\d+(?:\.\d+)? [AVΩ元]|除以)/u).map((part, i) =>
    i % 2 ? <span key={i} style={{ whiteSpace: 'nowrap' }}>{part}</span> : part
  );
}
export default function Reader(p: SceneProps) {
  const { lesson: l, cue } = p;
  const number = { ohm: '01', cost: '02', nature: '03' }[l.id];
  return (
    <article className={'paper' + (p.dark ? ' pa-night' : '')}>
      <header>
        <span className="pa-brand">
          <Mark size={29} />
          知响
        </span>
        {p.compact && (
          <button className="pa-explore" onClick={p.onExplore}>
            <Compass size={18} />
            探索
          </button>
        )}
        <button aria-label="收听设置" onClick={p.onSettings}>
          <SlidersHorizontal size={21} strokeWidth={1.6} />
        </button>
      </header>
      <div className="pa-head">
        <div className="pa-index">
          <span>第 {number} 篇</span>
          <i />
          {l.subject}
        </div>
        <h1>{l.title}</h1>
      </div>
      <div className="pa-image">
        <Plate id={l.id} phase={cue.phase} playing={p.playing} />
      </div>
      <div className="pa-legend">
        <span>图 {number}</span>
        <i />
        <button aria-label="打开实验" onClick={p.onLab}>
          动手试试 <ArrowUpRight size={16} />
        </button>
      </div>
      <section className="pa-text" aria-live="polite" key={l.id + cue.phase}>
        <p data-m1={cue.phase}>{typeset(cue.text)}</p>
      </section>
      <div className="pa-time">
        <span>{stamp(p.time)}</span>
        <input
          type="range"
          min={0}
          max={l.duration}
          step=".1"
          value={p.time}
          aria-label="播放进度"
          style={{
            background:
              'linear-gradient(to right,var(--red) ' +
              (100 * p.time) / l.duration +
              '%,var(--line) 0) center / 100% 3px no-repeat',
          }}
          onChange={(e) => p.onSeek(+e.target.value)}
        />
        <span>{stamp(l.duration)}</span>
      </div>
      <div className="pa-controls">
        <button onClick={p.onReplay} aria-label="重听上一句">
          <RotateCcw size={24} strokeWidth={1.8} />
        </button>
        <button onClick={p.onPlay} aria-label={p.playing ? '暂停' : '播放'}>
          {p.playing ? <Pause fill="currentColor" size={24} /> : <Play fill="currentColor" size={24} />}
        </button>
        <button onClick={p.onNext} aria-label="下一条">
          <SkipForward size={23} fill="currentColor" strokeWidth={1.5} />
        </button>
      </div>
      {!p.compact && (
        <nav aria-label="主导航">
          <span aria-current="page">
            <Headphones />
            收听
          </span>
          <button onClick={p.onExplore}>
            <Compass />
            探索
          </button>
          <button onClick={p.onProfile}>
            <UserRound />
            我的
          </button>
        </nav>
      )}
    </article>
  );
}
