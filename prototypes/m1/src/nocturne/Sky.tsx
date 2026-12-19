import { memo, useId } from 'react';
import type { Lesson, Phase } from '../types';

// Static samples keep the engraved lines stable as the playback clock advances.
const tau = Math.PI * 2;
const series = (n: number) => Array.from({ length: n }, (_, i) => i);
const sample = (i: number) => ((Math.sin(i * 907.33 + 41.7) * 723.11) % 1 + 1) % 1;
const asPath = (coords: number[][]) => coords.map(([x, y], i) =>
  (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2)).join('');

const flux = series(46).map(k => {
  const f = k / 45;
  return asPath(series(151).map(i => {
    const a = i / 150 * tau;
    const r = 86 + f * (22 + 15 * Math.cos(3 * a - 1.2 + f) + 8 * Math.cos(a + f * 4));
    return [180 + 1.076 * r * Math.cos(a), 119 + 0.95 * r * Math.sin(a)];
  })) + 'Z';
});

const dust = series(162).map(i => (
  <circle key={i} cx={360 * sample(i)} cy={246 * sample(i + 275)}
    r={0.2 + 0.7 * sample(i + 485)} fill="currentColor" opacity={sample(i + 786) * 0.55} />
));

function Filament({ id }: { id: string }) {
  const wire = 'M165 104l4 -9 5 9 6 -9 6 9 5 -9 4 9';
  return (
    <g fill="none" stroke="var(--n-gold)" strokeLinecap="round" strokeLinejoin="round">
      <path d="M167 135C167 121 147 119 147 94a33 33 0 0 1 66 0C213 119 193 121 193 135Z" strokeWidth="1.4" />
      <path d="M165 104l9 30m21 -30 -9 30 M166 141h28 M169 147h22 M175 153h10" />
      <ellipse cx="180" cy="100" rx="16" ry="10" fill="var(--n-gold)" opacity=".53" filter={`url(#${id}-blur)`} />
      <path d={wire} strokeWidth="2" stroke="var(--n-ink)" />
      <text x="180" y="176" textAnchor="middle" stroke="none" fill="var(--n-gold)" fontSize="13">灯丝升温</text>
    </g>
  );
}

function Current({ id, phase }: { id: string; phase: Phase }) {
  const result = phase === 'result';
  const value = result ? '1.5' : '3';
  return (
    <>
      <g fill="none" stroke={`url(#${id}-wave)`}>
        {flux.map((d, i) => <path key={i} d={d} opacity={0.72 - 0.012 * i} strokeWidth={0.6} />)}
        <path d={flux[10]} strokeWidth="6" filter={`url(#${id}-blur)`} opacity=".8" />
        <path d={flux[19]} strokeWidth=".8" />
      </g>
      <circle cx="180" cy="119" r="76" fill={`url(#${id}-core)`} />
      <g transform="translate(180 119)" fill="none" stroke="var(--n-cool)">
        {series(72).map(i => <path d={i % 6 ? 'M0 -77v2' : 'M0 -78v5'}
          opacity={i % 6 ? '.37' : '.8'} key={i} transform={`rotate(${i * 5})`} />)}
      </g>
      <g className="n-traces" data-half={result}
        fill="none" strokeLinecap="round" stroke="var(--n-ink)">
        <path d={flux[8]} strokeWidth="4.5" pathLength="360" strokeDasharray=".1 179.9" />
        <path d={flux[28]} strokeWidth="2.2" pathLength="360" strokeDasharray=".1 119.9" />
        <path d={flux[22]} strokeWidth="1" pathLength="360" strokeDasharray="6 114" />
      </g>
      {phase === 'outro' ? <Filament id={id} /> : <g textAnchor="middle">
        <text x="180" y="87" fontSize="13" letterSpacing="3" fill="var(--n-cool)">电流</text>
        <text x="180" y="137" fill="var(--n-ink)" fontSize="55" className="n-figure">
          {value}<tspan fontSize="21" dx="5">A</tspan>
        </text>
        <text x="180" y="163" className="n-figure" fontSize="16" fill="var(--n-ink)">
          12 V / {result ? 8 : 4} Ω
        </text>
      </g>}
    </>
  );
}

const options = [
  { text: '省运费', value: 30, x: 60, y: 133, radius: 36 },
  { text: '兼职', value: 200, x: 180, y: 85, radius: 53 },
  { text: '副业', value: 120, x: 300, y: 129, radius: 43 },
];

function Paths({ id, result }: { id: string; result: boolean }) {
  return (
    <>
      {options.map(({ x, y, radius, text, value }, i) => {
        const strongest = i === 1 && result;
        const hue = i === 0 ? 'var(--n-cool)' : strongest ? 'var(--n-gold)' : 'var(--n-quiet)';
        return (
          <g key={text} textAnchor="middle">
            {series(12).map(j => (
              <path key={j} stroke={hue} strokeWidth=".48" opacity=".35" fill="none"
                d={`M180 228 C${180 + (j - 6) * 7} 194 ${x + (j - 6) * 8} ${y + radius + 57} ${x} ${y + radius}`} />
            ))}
            <g transform={`translate(${x} ${y})`}>
              <circle r={radius} fill={`url(#${id}-core)`} stroke={hue} strokeWidth="1.3" />
              <circle r={radius} stroke={hue} fill="none" opacity=".5" strokeWidth="6" filter={`url(#${id}-blur)`} />
              <g className="n-orbit">
                <circle r={radius + 7} stroke={hue} strokeDasharray="1 5" fill="none" />
                <circle cx={radius + 7} r={strongest ? 3.4 : 2} fill={hue} />
              </g>
              <text fill={hue} y={-radius - 18} fontSize="12">{i === 0 ? '已选' : strongest ? '最佳替代' : '放弃'}</text>
              <text y="-6" fontSize="13" fill="var(--n-ink)">{text}</text>
              <text className="n-figure" fill={hue} fontSize="21" y="18">¥{value}</text>
            </g>
          </g>
        );
      })}
      <circle cx="180" cy="228" r="3.5" fill="var(--n-ink)" />
    </>
  );
}

const trunk = series(59).map(i => {
  const offset = 28 + 5.1 * i;
  return asPath(series(71).map(j => {
    const y = (j - 3) * 4;
    const swell = (Math.sin(i * 0.99 + j * 0.24) + Math.sin(i * 0.64 - j * 0.35)) * 2.3;
    return [offset + 12 * Math.sin(j * 0.1 + i / 10) + swell, y];
  }));
});

function Beetles({ id, result }: { id: string; result: boolean }) {
  const beetles = [
    [104, 68, 25], [179, 42, -22], [258, 84, 16], [143, 124, -38],
    [212, 145, 26], [86, 164, 12], [268, 182, -10], [172, 192, 28],
  ];
  return (
    <>
      <g mask={`url(#${id}-fade)`}>
        {trunk.map((d, i) => <path key={i} d={d} fill="none" stroke="var(--n-cool)"
          strokeWidth={0.5 + 1.3 * sample(i)} opacity={0.1 + sample(i) * 0.28} />)}
      </g>
      {beetles.map(([x, y, angle], i) => {
        const light = i === 1 || (!result && [2, 3, 5].includes(i));
        const shell = light ? 'var(--n-gold)' : 'var(--n-deep)';
        const edge = light ? 'var(--n-ink)' : 'var(--n-cool)';
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
            <g className="n-beetle" style={{ animationDelay: `${-i * 0.46}s` }}>
              <g stroke={edge} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2">
                {[-1, 1].map(k => <path key={k} transform={`scale(${k} 1)`}
                  d="M3 -11Q5 -17 8 -18 M7 -5l6 -5 1 -3 M8 0l6 -1 3 -2 M7 6l6 4 1 4" />)}
                <ellipse cy="-9" rx="5.5" ry="5" fill={shell} />
                <ellipse cy="2" rx="10" ry="13" fill={shell} />
                <path d="M0 -6v20 M-8 -6Q0 -8 8 -6 M-6 1v4 M6 1v4" stroke={light ? 'var(--n-deep)' : edge} />
              </g>
            </g>
          </g>
        );
      })}
      <text x="180" y="238" textAnchor="middle" fill="var(--n-quiet)" fontSize="13">
        {result ? '多代以后 · 深色甲虫占比上升' : '深色树干 · 初始种群'}
      </text>
    </>
  );
}

export const Sky = memo(function Sky({ topic, phase }: { topic: Lesson['id']; phase: Phase }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const result = phase === 'result' || phase === 'outro';
  const label = {
    ohm: phase === 'outro' ? '白炽灯的灯丝升温，电阻发生变化' : result
      ? '电阻增至 8 欧，电流减至 1.5 安' : '12 伏除以 4 欧，电流为 3 安',
    cost: '选了省运费 30 元，放弃兼职 200 元和副业 120 元' + (result ? '，最佳替代项是兼职' : ''),
    nature: result ? '多代以后，深色甲虫占比上升' : '深色树干上有浅色和深色甲虫',
  };
  return (
    <svg className="n-sky" viewBox="0 0 360 246" role="img" aria-label={label[topic]}>
      <defs>
        <linearGradient id={id + '-wave'} gradientUnits="userSpaceOnUse" x1="66" y1="193" x2="284" y2="49">
          <stop stopColor="var(--n-cool)" />
          <stop offset=".25" stopColor="var(--n-glow)" />
          <stop offset=".54" stopColor="var(--n-violet)" />
          <stop offset=".87" stopColor="var(--n-gold)" />
          <stop offset="1" stopColor="var(--n-ink)" />
        </linearGradient>
        <radialGradient id={id + '-core'}>
          <stop stopColor="var(--n-deep)" />
          <stop offset=".82" stopColor="var(--n-deep)" stopOpacity=".88" />
          <stop offset="1" stopColor="var(--n-glow)" stopOpacity=".22" />
        </radialGradient>
        <radialGradient id={id + '-soft'}>
          <stop offset=".67" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id={id + '-fade'}><ellipse cx="180" cy="111" rx="177" ry="127" fill={`url(#${id}-soft)`} /></mask>
        <filter id={id + '-blur'} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      {dust}
      {topic === 'ohm' ? <Current id={id} phase={phase} />
        : topic === 'cost' ? <Paths id={id} result={result} /> : <Beetles id={id} result={result} />}
    </svg>
  );
});
