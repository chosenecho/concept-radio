import { useState } from 'react';
import type { Lesson } from '../types';

function Ohm() {
  const [r, set] = useState(4);
  const i = 12 / r;
  return (
    <>
      <p>电压固定在 12 V。把电阻调大，看电流表怎样变化。</p>
      <div className="lab-viz">
        <svg viewBox="0 0 300 142" role="img" aria-label={'电流为' + i.toFixed(2) + '安培'}>
          <path d="M42 119A108 108 0 0 1 258 119" fill="none" stroke="currentColor" opacity=".35" />
          {Array.from({ length: 31 }, (_, k) => (
            <g key={k} transform={'rotate(' + (k * 6 - 90) + ' 150 119)'}>
              <path
                d={k % 5 ? 'M150 11v5' : 'M150 11v12'}
                stroke="currentColor"
                strokeWidth={k % 5 ? 1 : 2}
              />
              {k % 5 === 0 && (
                <text
                  x="150"
                  y="40"
                  textAnchor="middle"
                  fill="currentColor"
                  transform={'rotate(' + (90 - k * 6) + ' 150 35)'}
                >
                  {k / 5}
                </text>
              )}
            </g>
          ))}
          <g
            style={{
              transformOrigin: '150px 119px',
              transform: 'rotate(' + (i * 30 - 90) + 'deg)',
              transition: 'transform .2s',
            }}
          >
            <path d="M146 119l4-94 4 94Z" fill="var(--tone)" />
            <circle cx="150" cy="119" r="7" fill="var(--tone)" />
          </g>
        </svg>
        <output>
          12 V ÷ {r} Ω = {Number(i.toFixed(2))} A
        </output>
      </div>
      <label className="lab-range">
        电阻 · {r} Ω
        <input
          aria-label="电阻"
          type="range"
          min="2"
          max="12"
          step="1"
          value={r}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <div className="mx-group">
        {[4, 8, 12].map((n) => (
          <button key={n} aria-pressed={r === n} onClick={() => set(n)}>
            {n} Ω
          </button>
        ))}
      </div>
      <p>对这只线性电阻，电压不变，电阻翻倍，电流减半。</p>
    </>
  );
}
function Cost() {
  const [choice, set] = useState(0);
  const options = ['取货', '兼职', '副业'];
  const values = [30, 200, 120];
  const best = values.indexOf(Math.max(...values.filter((_, i) => choice !== i)));
  return (
    <>
      <p>只有两小时。换一个选择，看看你放弃的最佳机会是什么。</p>
      <div className="lab-cost">
        {options.map((label, i) => (
          <button key={i} onClick={() => set(i)} aria-pressed={i === choice}>
            <span>
              {label}
              <b>{values[i]} 元</b>
            </span>
            <i style={{ width: values[i] / 2 + '%' }} />
          </button>
        ))}
      </div>
      <div className="lab-viz">
        <small>选择{options[choice]}的机会成本</small>
        <output>{values[best]} 元</output>
        <p>
          如果不去{options[choice]}，剩下的两项里，{options[best]}最划算。
        </p>
      </div>
    </>
  );
}
function Nature() {
  const [light, set] = useState(false);
  const [gen, change] = useState(0);
  const fraction = 1 / (1 + Math.pow(light ? 1.25 : 0.8, gen));
  return (
    <>
      <p>假设体色可以遗传，容易被鸟看见的一群，每代留下的后代比另一群少 20%。</p>
      <div className="mx-group">
        {['深色树干', '浅色树干'].map((name, i) => (
          <button key={name} aria-pressed={+light === i} onClick={() => set(i === 1)}>
            {name}
          </button>
        ))}
      </div>
      <div className="lab-beetles" style={{ background: light ? '#e2c894' : '#60493c' }} aria-hidden="true">
        {Array.from({ length: 50 }, (_, i) => (
          <i
            key={i}
            style={{
              background: (i * 17) % 50 < Math.round(fraction * 50) ? '#212b25' : '#ffeaba',
              transform: 'rotate(' + i * 47 + 'deg)',
            }}
          />
        ))}
      </div>
      <output>深色个体占比约 {Math.round(fraction * 100)}%</output>
      <label className="lab-range">
        第 {gen} 代
        <input
          type="range"
          aria-label="世代"
          min={0}
          max={12}
          value={gen}
          onChange={(e) => change(+e.target.value)}
        />
      </label>
      <p>滑动查看世代变化。模型从各占一半开始，展示群体比例变化，单只甲虫的颜色保持不变。</p>
    </>
  );
}
export default function Lab({ lesson }: { lesson: Lesson }) {
  return lesson.id === 'ohm' ? <Ohm /> : lesson.id === 'cost' ? <Cost /> : <Nature />;
}
