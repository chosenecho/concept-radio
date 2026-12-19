import { useId } from 'react';
import type { Phase } from '../types';

const choices = [
  { label: '取货省运费', value: 30 },
  { label: '做兼职', value: 200 },
  { label: '接副业', value: 120 },
];

export function CoinScale({ phase }: { phase: Phase }) {
  const uid = useId();
  const result = phase === 'result' || phase === 'outro';
  const chosen = phase !== 'intro';
  return <svg role="img" aria-label={`取货省 30 元，做兼职赚 200 元，接副业赚 120 元。${result ? '放弃的最高收入为 200 元。' : ''}`}
    viewBox="0 0 360 254" textAnchor="middle">
    <defs>
      <linearGradient id={`${uid}-edge`}>
        <stop stopColor="#b76a0a"/><stop offset=".15" stopColor="#ffa615"/><stop offset=".32" stopColor="#ffdb57"/>
        <stop offset=".8" stopColor="#e59114"/><stop offset="1" stopColor="#a25612"/>
      </linearGradient>
      <linearGradient id={`${uid}-top`} x2=".8" y2=".9">
        <stop stopColor="#fff29c"/><stop offset="1" stopColor="#ffc441"/>
      </linearGradient>
      <g id={`${uid}-coin`} stroke="#a6600e" strokeWidth=".7">
        <path d="M-32 0 Q0 -22 32 0 V6 Q32 17 0 17 T-32 6Z" fill={`url(#${uid}-edge)`} />
        <ellipse rx="32" ry="11" fill={`url(#${uid}-top)`} />
        <ellipse rx="28" ry="8" fill="none" stroke="#e69b26" />
        <text transform="scale(1.5 .7)" y="7" fontSize="20" fontWeight="800" fill="#ad6712" stroke="none">¥</text>
      </g>
    </defs>
    {choices.map(({ label, value }, i) => {
      const count = value / 10;
      const featured = i === 1 && result;
      const qualifier = featured ? '最佳替代' : i === 0 && chosen ? '已选择' : '';
      return <g key={label} transform={`translate(${68 + i * 112} 0)`}>
        <ellipse cx="0" cy="196" rx="40" ry="14" fill="#102442" opacity=".15" />
        <path d="M-41 189Q0 174 41 189V193Q41 208 0 208T-41 193Z" fill="#1a2a49"/>
        <ellipse cy="189" rx="41" ry="14" fill={featured ? '#ff6026' : '#4664b1'} />
        {Array.from({length:count}, (_, n) => <use key={n} href={`#${uid}-coin`} x={Math.sin(n * 17) * 1.6} y={182 - n * 6} />)}
        <text y={166 - count * 6} fill="currentColor" fontSize="20" fontWeight="800">{value} 元</text>
        <text y="237" fill="currentColor" fontWeight="600" fontSize="15">{label}</text>
        {qualifier && <g transform={`translate(0 ${141 - count * 6})`}>
          <rect x="-38" y="-15" width="76" height="23" rx="4" fill={featured ? '#ff7d40' : '#2048ad'} />
          <text y="1" fill={featured ? '#17212e' : '#fff'} fontSize="13" fontWeight="700">{qualifier}</text>
        </g>}
      </g>;
    })}
  </svg>;
}

const specimens = [
  [103, 86, -35], [147, 51, -24], [192, 56, 30], [238, 83, 120], [136, 118, 75],
  [184, 106, -140], [232, 132, 25], [117, 159, 35], [161, 180, 81], [199, 154, 140],
];

export function Specimens({ phase }: { phase: Phase }) {
  const uid = useId();
  const result = phase === 'result' || phase === 'outro';
  return <svg role="img" aria-label={`深色树干上的深色和浅色甲虫。${result ? '多代后深色甲虫所占比例提高。' : ''}`}
    viewBox="0 0 360 254" textAnchor="middle">
    <defs>
      <clipPath id={`${uid}-lens`}><circle cx="173" cy="109" r="94"/></clipPath>
      <linearGradient id={`${uid}-chrome`} x1="0" x2=".9" y1="0" y2=".7">
        <stop stopColor="#607c98"/><stop offset=".2" stopColor="#f7ffff"/><stop offset=".53" stopColor="#667886"/><stop offset=".85" stopColor="#e3e9ea"/><stop offset="1" stopColor="#5d6e82"/>
      </linearGradient>
      <linearGradient id={`${uid}-body`}><stop stopColor="#fff" stopOpacity=".04"/><stop offset=".3" stopColor="#fff" stopOpacity=".33"/><stop offset=".7" stopColor="#fff" stopOpacity=".02"/><stop offset="1" stopColor="#000" stopOpacity=".25"/></linearGradient>
    </defs>
    <g transform="rotate(-48 173 109)">
      <rect x="163" y="190" width="20" height="93" rx="4" fill={`url(#${uid}-chrome)`} stroke="#1b2840" />
      <rect x="155" y="220" width="36" height="70" rx="12" fill="#fc6c30" stroke="#a4350e" strokeWidth="2" />
      <rect x="156" y="222" width="34" height="65" rx="12" fill={`url(#${uid}-body)`}/>
      {[232, 238, 244, 250].map(y => <path key={y} d={`M159 ${y}h28`} stroke="#a4350e" strokeWidth="2" />)}
    </g>
    <circle cx="173" cy="109" r="103" fill={`url(#${uid}-chrome)`} stroke="#314059" strokeWidth="3" />
    <circle cx="173" cy="109" r="95" fill="#5f433a" stroke="#192335" strokeWidth="4"/>
    <g clipPath={`url(#${uid}-lens)`}>
      {Array.from({length:25}, (_, i) => <path key={i}
        transform={`translate(${i * 9 + 58},${Math.sin(i * 6) * 31})`}
        d={`M0 -33q${i%4*6} 37 1 71t5 75t2 72t2 80`} fill="none"
        stroke={i % 3 === 1 ? '#402b28' : '#745349'} strokeWidth={i % 5 + 2} />)}
      <g transform={result ? 'rotate(35 173 109)' : undefined}>
      {specimens.map(([x, y, rotation], i) => {
        const light = result ? i === 1 || i === 8 : i % 2 === 0;
        return <g key={i} transform={`translate(${x},${y}) rotate(${rotation})`} stroke="#150e0c" strokeWidth="1.3">
          <path d="M-4 -9L-9 -17M4 -9L9 -17M-4 -5L-10 -10H-14M4 -5L10 -10H14M-6 1L-12 -2L-14 1M6 1L12 -2L14 1M-5 7L-11 11V15M5 7L11 11V15" fill="none" />
          <ellipse cy="-8" rx="5" ry="5" fill="#1e1512" />
          <ellipse cy="3" rx="8.2" ry="11" fill={light ? '#ffe39c' : '#36251f'} />
          <ellipse cy="3" rx="8" ry="10.5" fill={`url(#${uid}-body)`} stroke="none" />
          <path d="M0 -7V14" />
        </g>;
      })}
      </g>
      <path d="M82 122Q92 34 181 18" fill="none" stroke="#fff" strokeWidth="15" opacity=".14"/>
    </g>
    <text x="173" y="241" fontSize="15" fontWeight="600" fill="currentColor">{result ? '多代之后' : '最初的种群'}</text>
  </svg>;
}
