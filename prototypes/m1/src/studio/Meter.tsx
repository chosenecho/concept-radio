import { useId } from 'react';
import type { Phase } from '../types';

// The ammeter runs from 0 to 4 A. The scale and the pointer use the same
// mapping so even a paused or scrubbed frame has a meaningful reading.
const angle = (amps: number) => -60 + amps * 30;
const face = '#f8f6e7';
const ink = '#162235';
const live = '#fa5728';
const neutral = '#144ab6';

function Jack({ x, color, symbol }: { x: number; color: string; symbol: string }) {
  return <g transform={`translate(${x} 151)`}>
    <circle r="14" fill="#8c9aa4" />
    <circle r="13" fill="#121c27" />
    <circle r="10.5" fill={color} stroke="#fff" strokeOpacity=".25" strokeWidth="1.4" />
    <circle r="7" fill="#1a2332" />
    <text x={x < 160 ? 23 : -23} y="5" fill="#ecf2f6" fontSize="16" fontWeight="600">{symbol}</text>
  </g>;
}

function Lead({ path, color, dashDuration }: { path: string; color: string; dashDuration: number }) {
  return <g strokeLinecap="round" fill="none">
    <path d={path} stroke="#071021" strokeOpacity=".17" strokeWidth="11" transform="translate(0 3)" />
    <path d={path} stroke="#121d2e" strokeWidth="9.5" />
    <path d={path} stroke={color} strokeWidth="8" />
    <path d={path} stroke="#fff" strokeOpacity=".24" strokeWidth="2" transform="translate(0 -1.6)" />
    <path className="zx-c-tracer" d={path} stroke="#fff" strokeWidth="3.5" strokeDasharray="1 30"
      style={{ animationDuration: `${dashDuration}s` }} />
  </g>;
}

export function Meter({ phase }: { phase: Phase }) {
  const uid = useId();
  const url = (name: string) => `url(#${uid}-${name})`;
  const next = phase === 'result' || phase === 'outro';
  const resistance = next ? 8 : 4;
  const amps = 12 / resistance;
  const speed = 1.8 / amps;
  return <svg role="img" aria-label={`12 伏电源，${resistance} 欧电阻，电流表读数 ${amps} 安`}
    className="zx-c-meter" viewBox="0 0 360 254" textAnchor="middle">
    <defs>
      <linearGradient id={`${uid}-case`} x1="0" y1="0" x2=".4" y2="1">
        <stop stopColor="#445267" /><stop offset=".45" stopColor="#303f53" /><stop offset="1" stopColor="#202e42" />
      </linearGradient>
      <linearGradient id={`${uid}-steel`} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#697681" /><stop offset=".22" stopColor="#fff" /><stop offset=".51" stopColor="#b5bdc3" /><stop offset="1" stopColor="#505d68" />
      </linearGradient>
      <linearGradient id={`${uid}-cell`} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#fba75b" /><stop offset=".18" stopColor="#ffce75" /><stop offset=".45" stopColor="#ffad32" /><stop offset=".88" stopColor="#f8911d" /><stop offset="1" stopColor="#c35f0d" />
      </linearGradient>
      <linearGradient id={`${uid}-ceramic`} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#3786e7" /><stop offset=".2" stopColor="#9edfff" /><stop offset=".55" stopColor="#59b3f4" /><stop offset="1" stopColor="#2365bd" />
      </linearGradient>
      <linearGradient id={`${uid}-glass`} x1=".2" y1="0" x2=".8" y2="1">
        <stop stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <filter id={`${uid}-shadow`} x="-.25" y="-.3" width="1.5" height="1.7">
        <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#102039" floodOpacity=".27" />
      </filter>
    </defs>
    <g filter={url('shadow')}>
      <rect x="72" y="10" width="216" height="172" rx="23" fill="#111d2b" />
      <rect x="72" y="5" width="216" height="170" rx="22" fill={url('case')} stroke="#101d30" />
      <rect x="74" y="7" width="212" height="165" rx="20" stroke="#718296" strokeOpacity=".6" fill="none" />
      <rect x="82" y="15" width="196" height="116" rx="14" fill="#101c2c" stroke="#728291" />
      <rect x="86" y="19" width="188" height="108" rx="11" fill={face} />
      <g fill={ink} fontSize="12" fontWeight="600">
        {Array.from({ length: 41 }, (_, tick) => {
          const rotation = angle(tick / 10);
          const major = tick % 10 === 0;
          return <g key={tick} transform={`rotate(${rotation} 180 112)`}>
            <path d={`M180 46v${major ? 10 : tick % 5 === 0 ? 7 : 4}`}
              stroke={tick >= 35 ? '#cf3f19' : ink} strokeWidth={major ? 2.2 : 1} />
            {major && <text transform={`rotate(${-rotation} 180 34)`} x="180" y="38">{tick / 10}</text>}
          </g>;
        })}
        <path d="M122.84 79A66 66 0 0 1 237.16 79" stroke={ink} strokeWidth="1.2" fill="none" />
        <text x="180" y="82" fontSize="20" fontWeight="800">A</text>
        <text x="180" y="96" fontSize="9" letterSpacing="1">DC</text>
      </g>
      <g className="zx-c-pointer" style={{ transform: `rotate(${angle(amps)}deg)` }}>
        <path d="M180 41L182.1 115H177.9Z" fill={live} stroke="#af370d" strokeWidth=".5" />
      </g>
      <circle cx="180" cy="112" r="10" fill={ink} />
      <circle cx="180" cy="112" r="5" fill={url('steel')} />
      <path d="M98 20H240L157 127H96Q86 126 86 116V32Q86 20 98 20" fill={url('glass')} opacity=".42" />
      <Jack x={104} color={live} symbol="+" />
      <Jack x={256} color={neutral} symbol="−" />
      <rect x="143" y="136" width="74" height="30" rx="5" fill="#101d29" stroke="#5a6c7e" />
      <text x="180" y="157" fill="#b8fbcc" fontSize="18" fontWeight="700" fontFamily="monospace">{`${amps.toFixed(1)} A`}</text>
    </g>
    <Lead path="M64 218H45C6 218 11 124 39 124C66 124 43 195 91 178Q104 174 104 151" color={live} dashDuration={speed} />
    <Lead path="M256 151C256 188 296 197 302 151C308 82 360 150 331 203Q323 218 304 218H295" color={neutral} dashDuration={speed} />
    <Lead path="M207 218H154" color={neutral} dashDuration={speed} />
    <g filter={url('shadow')} fill={url('steel')}>
      <rect x="54" y="210" width="22" height="16" rx="3" />
      <rect x="140" y="200" width="21" height="36" rx="4" />
      <rect x="62" y="197" width="95" height="42" rx="6" fill={url('cell')} stroke="#b6540e" />
      <path d="M82 197V239" stroke="#9d4917" strokeWidth="1.5" />
      <g fill="#361c09" fontWeight="700">
        <text x="72" y="223" fontSize="16">+</text>
        <text x="112" y="224" fontSize="18">12 V</text>
        <text x="145" y="223" fontSize="16">−</text>
      </g>
      <rect x="193" y="213" width="114" height="10" rx="3" />
      <rect x="205" y="200" width="91" height="36" rx="12" fill={url('ceramic')} stroke="#1e5795" />
      {[214, 282].map(x => <rect key={x} x={x} y="200" width="5" height="36" fill="#0e3975" opacity=".8" />)}
      <text x="250" y="224" fill="#082953" fontWeight="800" fontSize="18">{resistance} Ω</text>
    </g>
  </svg>;
}
