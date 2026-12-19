import type { Lesson, Phase } from '../types';

function Electric({ shown, playing }: { shown: boolean; playing: boolean }) {
  const wire = 'M112 88H58Q36 88 36 110V152Q36 174 58 174H304Q326 174 326 152V110Q326 88 304 88H248';
  return (
    <>
      <defs>
        <linearGradient id="aMetal" x2="0" y2="1">
          <stop stopColor="#8a908d" />
          <stop offset=".22" stopColor="#ffffef" />
          <stop offset=".65" stopColor="#b8bdb9" />
          <stop offset=".95" stopColor="#686e6a" />
        </linearGradient>
        <linearGradient id="aBody" x2="0" y2="1">
          <stop stopColor="#1d443f" />
          <stop offset=".2" stopColor="#48807a" />
          <stop offset=".54" stopColor="#245852" />
          <stop offset="1" stopColor="#122e2c" />
        </linearGradient>
        <linearGradient id="aCeramic" x2="0" y2="1">
          <stop stopColor="#ad7c48" />
          <stop offset=".25" stopColor="#ffedc8" />
          <stop offset=".6" stopColor="#ebce9d" />
          <stop offset="1" stopColor="#986737" />
        </linearGradient>
        <pattern
          id="aHatch"
          width="3"
          height="3"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(40)"
        >
          <path d="M0 0V4" stroke="#102f29" strokeWidth=".7" />
        </pattern>
        <path id="aWire" d={wire} />
      </defs>
      <use href="#aWire" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <use href="#aWire" stroke="var(--pa)" strokeWidth="1.4" fill="none" />
      <use
        href="#aWire"
        stroke="var(--red)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="0.1 27.9"
        fill="none"
        className="pa-charge"
        style={{
          animationDuration: shown ? '3.6s' : '1.8s',
          animationPlayState: playing ? 'running' : 'paused',
        }}
      />
      <path d="M29 131l7 8 7-8m276 4 7-8 7 8" fill="var(--pa)" stroke="var(--red)" strokeWidth="2.5" />
      <g stroke="#233732" strokeWidth="1.2">
        <rect x="105" y="76" width="150" height="24" rx="3" fill="url(#aMetal)" />
        <rect x="114" y="59" width="132" height="58" rx="6" fill="url(#aBody)" />
        <path d="M120 59h30v58h-30q-6 0-6-6V65q0-6 6-6" fill="#ce512f" />
        <path d="M115 68h129" stroke="#fff" opacity=".36" />
        <path d="M115 104h129v11H116z" stroke="none" fill="url(#aHatch)" opacity=".75" />
        <path d="M119 59v58m122-58v58" stroke="url(#aMetal)" strokeWidth="5" />
        <path d="M130 88h13m-6.5-6.5v13m85-6.5h12" stroke="#fff8dd" strokeWidth="2" />
      </g>
      <text x="185" y="96" fontSize="24" fontFamily="Georgia,serif" fill="#fff5dd">
        12 V
      </text>
      <g stroke="#573e27">
        <path
          d="M118 164q1-11 11-11h13l12 5h52l12-5h13q10 0 11 11v20q-1 11-11 11h-13l-12-5h-52l-12 5h-13q-10 0-11-11z"
          fill="url(#aCeramic)"
        />
        <path d="M125 185h110v4H125Z" fill="url(#aHatch)" stroke="none" />
        <path d="M134 154v40" stroke={shown ? '#7a7873' : '#f4bf23'} strokeWidth="10" />
        <path d="M160 159v30" stroke="#26231d" strokeWidth="9" />
        <path d="M186 159v30m40-35v40" stroke="#aa7c1a" strokeWidth="8" />
        <path d="M120 166h120" opacity=".5" stroke="white" strokeWidth="3" />
      </g>
      <g stroke="currentColor" opacity=".66" strokeWidth=".8" fill="none">
        <path d="M190 52V29h42M110 183l-18 31H66M289 95l-14 25h-32" strokeDasharray="3 2" />
      </g>
      <g fontSize="14" fill="currentColor">
        <text x="265" y="34">
          恒定电压
        </text>
        <text x="46" y="219">
          {shown ? '8 Ω' : '4 Ω'}
        </text>
      </g>
      <text x="270" y="142" fill="var(--red)" fontSize="19" fontWeight="600">
        {shown ? '1.5 A' : '3 A'}
      </text>
      <text x="180" y="226" fill="currentColor" fontFamily="Georgia" fontSize="18" fontStyle="italic">
        I = U / R
      </text>
    </>
  );
}

function Tickets({ shown }: { shown: boolean }) {
  return (
    <>
      <defs>
        <pattern
          id="aLines"
          width="4"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0v5" stroke="#fff" opacity=".3" />
        </pattern>
      </defs>
      {['省运费', '做兼职', '接副业'].map((name, i) => {
        const x = 180 + (i - 1) * 104;
        const y = i === 1 ? 24 : 54;
        return (
          <g key={name} transform={'translate(' + x + ' ' + y + ') rotate(' + (i - 1) * 11 + ')'}>
            <path
              d="M-49 0H49V107a7 7 0 0 0 0 14v32h-98v-32a7 7 0 0 0 0-14Z"
              fill={['#b34024', '#215851', '#90622b'][i]}
            />
            <path d="M-45 5h90v98h-90Z" fill="url(#aLines)" stroke="#fff4dd" strokeWidth=".7" />
            <path d="M-39 114h78" stroke="#fdf0da" strokeDasharray="3 4" />
            <g fill="#fff6df">
              <text y="33" fontSize="15">
                {name}
              </text>
              <text y="78" fontFamily="Georgia" fontSize="29">
                ¥{[30, 200, 120][i]}
              </text>
              <text y="139" fontSize="12">
                {i === 0 ? '已选择' : i === 1 && shown ? '机会成本' : '已放弃'}
              </text>
            </g>
            {i === 1 && shown && (
              <path d="M-54 -5h108v163H-54z" fill="none" stroke="var(--red)" strokeWidth="2" />
            )}
          </g>
        );
      })}
      <text y="237" x="180" fill="currentColor" fontSize="14">
        {shown ? '放弃的最佳选择 · 200 元' : '同样两小时，只能选一项'}
      </text>
    </>
  );
}

function Beetles({ shown }: { shown: boolean }) {
  return (
    <>
      <defs>
        <clipPath id="bark">
          <ellipse cx="180" cy="118" rx="148" ry="94" />
        </clipPath>
        <g id="beetle" stroke="#201f18" strokeWidth="1.7" strokeLinecap="round">
          <path
            d="M-4-9l-8-4-4-8m12 21-12-1-3 4m15 4-9 5-2 7M4-9l8-4 4-8M4 0l12-1 3 4M4 7l9 5 2 7M-3-15l-6-7M3-15l6-7"
            fill="none"
          />
          <ellipse cy="-10" rx="7" ry="7" fill="#232720" />
          <ellipse cy="3" rx="11" ry="14" fill="currentColor" stroke="#26241c" />
          <path d="M0-11v27m-5-21q-5 6-1 14" stroke="#fff" fill="none" opacity=".43" />
        </g>
      </defs>
      <g clipPath="url(#bark)">
        <rect width="360" height="225" fill="#695141" />
        {Array.from({ length: 40 }, (_, i) => (
          <path
            key={i}
            transform={'translate(' + i * 9 + ' ' + (i % 3) * -9 + ')'}
            d="M0 0Q-17 46 0 69t-9 66q-20 39 12 94"
            fill="none"
            stroke={i % 3 ? '#3f352b' : '#957451'}
            strokeWidth={(i % 4) + 1.5}
            opacity=".72"
          />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <use
            key={i}
            href="#beetle"
            color={(shown ? i === 3 || i === 8 : i % 2 === 0) ? '#ffdfa1' : '#212c25'}
            transform={
              'translate(' +
              (99 + (i % 4) * 54) +
              ' ' +
              (62 + Math.floor(i / 4) * 54) +
              ') rotate(' +
              (((i * 71) % 160) - 80) +
              ')'
            }
          />
        ))}
      </g>
      <text x="180" y="238" fill="currentColor" fontSize="14">
        {shown ? '多代以后 · 深色占比上升' : '深色树干上的两种体色'}
      </text>
    </>
  );
}

export function Plate({ id, phase, playing }: { id: Lesson['id']; phase: Phase; playing: boolean }) {
  const shown = phase === 'result' || phase === 'outro';
  return (
    <svg
      className="pa-plate"
      viewBox="0 0 360 252"
      textAnchor="middle"
      role="img"
      aria-label={
        id === 'ohm'
          ? '十二伏电路与电阻'
          : id === 'cost'
            ? '三张互斥的选择票据'
            : '深色树皮上的深浅甲虫，数量仅示意'
      }
    >
      {id === 'ohm' ? (
        <Electric shown={shown} playing={playing} />
      ) : id === 'cost' ? (
        <Tickets shown={shown} />
      ) : (
        <Beetles shown={shown} />
      )}
    </svg>
  );
}
