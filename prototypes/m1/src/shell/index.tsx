// M1 comparison prototype. Kept separate from the live library and session.
import { useRef, useState, useEffect, type ReactNode } from 'react';
import {
  ArrowRight,
  Check,
  X,
  Moon,
  Sun,
  Play,
  BookOpen,
  AudioLines,
  Gauge,
  ChevronRight,
} from 'lucide-react';
import './shell.css';
import { lessons } from '../content';
import { Mark } from '../../../../src/components/Mark';
import Reader from '../reader';
import Nocturne from '../nocturne';
import Studio from '../studio';
import Lab from './Lab';
import type { Phase } from '../types';

const designs = [
  { key: 'a', name: '人文科学读物', note: '纸页、插图与随声翻动的短句', Icon: BookOpen, Scene: Reader },
  { key: 'b', name: '沉浸视听', note: '在深色声场里跟随一道光', Icon: AudioLines, Scene: Nocturne },
  { key: 'c', name: '交互科学探索', note: '观察仪表读数，亲手改变条件', Icon: Gauge, Scene: Studio },
];
const params = new URLSearchParams(location.search);
const stages: [Phase, string][] = [
  ['intro', '开场'],
  ['explain', '原理'],
  ['result', '推演'],
  ['outro', '延伸'],
];
const firstIndex = Math.max(
  0,
  lessons.findIndex((l) => l.id === params.get('lesson')),
);
const initial = lessons[firstIndex]?.cues.find((c) => c.phase === params.get('stage'))?.start ?? 0;
const audioFiles = (window as Window & { m1Audio?: Record<string, string> }).m1Audio;
type Panel = 'lab' | 'explore' | 'settings' | 'profile';

function Sheet({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="sheet-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="mx-body">
        <header>
          <h2 id="sheet-title">{title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X size={21} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export default function App() {
  const [variant, setVariant] = useState(
    Math.max(
      0,
      designs.findIndex((d) => d.key === (params.get('v') ?? 'a')),
    ),
  );
  const [dark, setDark] = useState(params.get('night') === '1');
  const [compact, setCompact] = useState(params.get('nav') === 'compact');
  const [panel, open] = useState<Panel | null>(null);
  const [index, setIndex] = useState(firstIndex);
  const [time, setTime] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const [problem, setProblem] = useState(false);
  const [seen, mark] = useState<number[]>([]);
  const player = useRef<HTMLAudioElement>(null);
  const pending = useRef(initial);
  const lesson = lessons[index];
  const cueIndex = Math.max(
    0,
    lesson.cues.findLastIndex((c) => c.start <= time + 0.001),
  );
  const cue = lesson.cues[cueIndex];
  const { Scene } = designs[variant];
  const source = (n: number) => audioFiles?.[lessons[n].id] ?? lessons[n].audio;
  function play() {
    const a = player.current!;
    setProblem(false);
    void a.play().catch((e) => {
      if (e.name !== 'AbortError') {
        setPlaying(false);
        setProblem(true);
      }
    });
  }
  function seek(t: number) {
    const a = player.current!;
    const s = Math.max(0, Math.min(lesson.duration - 0.01, t));
    pending.current = s;
    if (a.readyState) a.currentTime = s;
    setTime(s);
  }
  function change(n: number, autoplay: boolean) {
    const a = player.current!;
    a.pause();
    pending.current = 0;
    setTime(0);
    setIndex(n);
    open(null);
    setProblem(false);
    a.src = source(n);
    if (autoplay) play();
  }
  function replay() {
    seek(lesson.cues[Math.max(0, cueIndex - 1)].start);
    play();
  }
  function jump(phase: Phase) {
    seek(lesson.cues.find((c) => c.phase === phase)!.start);
    open(null);
  }
  function show(k: Panel) {
    if (k === 'lab') player.current?.pause();
    open(k);
  }
  function next(autoplay: boolean) {
    change((index + 1) % lessons.length, autoplay);
  }
  const settings = (
    <>
      <div className="mx-list">
        {designs.map(({ key, name, note, Icon }, n) => (
          <button
            key={key}
            aria-pressed={n === variant}
            onClick={() => {
              setVariant(n);
              open(null);
            }}
          >
            <Icon size={23} />
            <span>
              <b>{name}</b>
              <small>{note}</small>
            </span>
            {n === variant ? <Check size={18} /> : <ArrowRight size={17} />}
          </button>
        ))}
      </div>
      <h3>跳到讲解片段</h3>
      <div className="mx-group">
        {stages.map(([phase, label]) => (
          <button key={phase} aria-pressed={cue.phase === phase} onClick={() => jump(phase)}>
            {label}
          </button>
        ))}
      </div>
      <h3>外观与导航</h3>
      <div className="mx-group">
        <button aria-pressed={!dark} onClick={() => setDark(false)}>
          <Sun size={16} />
          日间
        </button>
        <button aria-pressed={dark} onClick={() => setDark(true)}>
          <Moon size={16} />
          夜间
        </button>
      </div>
      <div className="mx-group">
        <button aria-pressed={!compact} onClick={() => setCompact(false)}>
          常驻导航
        </button>
        <button aria-pressed={compact} onClick={() => setCompact(true)}>
          精简导航
        </button>
      </div>
    </>
  );
  const tracks = (indices: number[]) => (
    <div className="mx-list">
      {indices.map((n) => (
        <button key={n} onClick={() => change(n, true)}>
          <span>
            <b>{lessons[n].title}</b>
            <small>
              {lessons[n].subject} · {Math.round(lessons[n].duration)} 秒
            </small>
          </span>
          <Play size={18} />
        </button>
      ))}
    </div>
  );
  return (
    <main className={'mx-root mx-' + designs[variant].key + (dark ? ' mx-night' : '')}>
      {/* change() takes over src synchronously inside the touch gesture. */}
      <audio
        ref={player}
        preload="auto"
        src={source(firstIndex)}
        onLoadedMetadata={(e) => {
          if (pending.current > 0) e.currentTarget.currentTime = pending.current;
        }}
        onTimeUpdate={(e) => {
          if (e.currentTarget.readyState > 0) setTime(e.currentTarget.currentTime);
        }}
        onPlaying={() => {
          setPlaying(true);
          mark((v) => [index, ...v.filter((i) => i !== index)]);
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          if (index < lessons.length - 1) next(true);
          else {
            setPlaying(false);
            seek(0);
          }
        }}
        onError={() => setProblem(true)}
      />
      <aside className="mx-desk">
        <div className="mx-sign">
          <Mark size={34} />
          知响 <small>移动端原型　/　M1</small>
        </div>
        <h2>同一堂课，三种听法</h2>
        {settings}
        <button className="mx-link" onClick={() => show('explore')}>
          {lesson.title}　·　切换样例 <ChevronRight size={17} />
        </button>
      </aside>
      <div className="mx-device">
        <Scene
          key={lesson.id}
          lesson={lesson}
          playing={playing}
          dark={dark}
          compact={compact}
          cue={cue}
          time={time}
          onPlay={() => (playing ? player.current?.pause() : play())}
          onNext={() => next(playing)}
          onReplay={replay}
          onSeek={seek}
          onLab={() => show('lab')}
          onExplore={() => show('explore')}
          onProfile={() => show('profile')}
          onSettings={() => show('settings')}
        />
        {problem && (
          <button
            className="mx-error"
            role="alert"
            onClick={() => {
              player.current?.load();
              play();
            }}
          >
            音频暂不可用，点此重试
          </button>
        )}
      </div>
      {panel && (
        <Sheet
          key={panel}
          title={
            {
              lab: lesson.title + ' · 实验',
              explore: '探索',
              settings: '知响 · 原型设置',
              profile: '我的',
            }[panel]
          }
          close={() => open(null)}
        >
          {panel === 'settings' && (
            <>
              {settings}
              <button className="mx-link" onClick={() => show('profile')}>
                我的收听记录 <ChevronRight size={16} />
              </button>
            </>
          )}
          {panel === 'explore' && (
            <>
              <p>选择一个概念，听完会接着播放下一篇。</p>
              {tracks([0, 1, 2])}
            </>
          )}
          {panel === 'profile' && (
            <>
              <h3>本次收听</h3>
              {seen.length ? tracks(seen) : <p>播放过的概念会出现在这里。</p>}
              <button className="mx-link" onClick={() => show('settings')}>
                切换方案与导航 <ChevronRight size={18} />
              </button>
            </>
          )}
          {panel === 'lab' && <Lab lesson={lesson} />}
          <button className="mx-close" onClick={() => open(null)}>
            {panel === 'lab' ? '完成实验，返回收听' : '返回收听'}
          </button>
        </Sheet>
      )}
    </main>
  );
}
