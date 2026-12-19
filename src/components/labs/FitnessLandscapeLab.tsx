import { useId, useMemo, useState, type CSSProperties } from 'react';
import { RotateCcw } from 'lucide-react';
import { simulateFitnessGeneration } from '../../lessons';

const MAX_GENERATION = 20;
const INITIAL_RESISTANT_WITH_ANTIBIOTIC = 0.05;
const INITIAL_RESISTANT_WITHOUT_ANTIBIOTIC = 0.6;
const POPULATION_DOT_COUNT = 12;

type SliderStyle = CSSProperties & {
  '--attr-min': string;
  '--attr-max': string;
  '--control-value': string;
};

interface LandscapePoint {
  x: number;
  y: number;
}

function sampleLandscapeY(x: number, antibioticActive: boolean): number {
  const baseline = 110;
  // Left hill (sensitive trait region around x = 76)
  const sensitiveAmp = antibioticActive ? 16 : 68;
  const sensitivePeak = sensitiveAmp * Math.exp(-Math.pow((x - 76) / 34, 2));

  // Center-right hill (resistant local peak around x = 186)
  const resistantAmp = antibioticActive ? 64 : 46;
  const resistantPeak = resistantAmp * Math.exp(-Math.pow((x - 186) / 34, 2));

  // Far-right higher peak across deep valley (around x = 282)
  const distantPeak = 84 * Math.exp(-Math.pow((x - 282) / 26, 2));

  return baseline - Math.max(sensitivePeak, resistantPeak, distantPeak);
}

export function FitnessLandscapeLab() {
  const [antibioticActive, setAntibioticActive] = useState<boolean>(true);
  const [generation, setGeneration] = useState<number>(0);

  const sliderId = useId();
  const areaGradientId = useId();

  const initialResistantRatio = antibioticActive
    ? INITIAL_RESISTANT_WITH_ANTIBIOTIC
    : INITIAL_RESISTANT_WITHOUT_ANTIBIOTIC;

  const result = useMemo(
    () =>
      simulateFitnessGeneration({
        antibioticActive,
        generation,
        initialResistantRatio,
      }),
    [antibioticActive, generation, initialResistantRatio]
  );

  const sliderStyle: SliderStyle = {
    '--attr-min': '0',
    '--attr-max': String(MAX_GENERATION),
    '--control-value': String(generation),
  };

  const { curvePath, areaPath } = useMemo(() => {
    const pts: LandscapePoint[] = [];
    for (let x = 12; x <= 308; x += 4) {
      pts.push({ x, y: sampleLandscapeY(x, antibioticActive) });
    }
    const line = pts
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
      .join(' ');
    const area = `${line} L308,116 L12,116 Z`;
    return { curvePath: line, areaPath: area };
  }, [antibioticActive]);

  const populationDots = useMemo(() => {
    const resistantCount = Math.round(result.resistantRatio * POPULATION_DOT_COUNT);
    const sensitiveCount = POPULATION_DOT_COUNT - resistantCount;
    const progress = generation / MAX_GENERATION;

    const dots: Array<{
      id: string;
      x: number;
      y: number;
      isResistant: boolean;
    }> = [];

    for (let i = 0; i < resistantCount; i++) {
      const spread = resistantCount > 1 ? (i / (resistantCount - 1) - 0.5) * 34 : 0;
      const drift = antibioticActive ? (1 - progress) * -10 : progress * 8;
      const x = Math.max(150, Math.min(220, 186 + spread + drift));
      const y = sampleLandscapeY(x, antibioticActive) - 5 - (i % 2) * 4;
      dots.push({ id: `res-${i}`, x, y, isResistant: true });
    }

    for (let i = 0; i < sensitiveCount; i++) {
      const spread = sensitiveCount > 1 ? (i / (sensitiveCount - 1) - 0.5) * 38 : 0;
      const drift = antibioticActive ? progress * 6 : (1 - progress) * 8;
      const x = Math.max(38, Math.min(114, 76 + spread + drift));
      const y = sampleLandscapeY(x, antibioticActive) - 5 - (i % 2) * 4;
      dots.push({ id: `sen-${i}`, x, y, isResistant: false });
    }

    return dots;
  }, [antibioticActive, generation, result.resistantRatio]);

  const resistantPct = (result.resistantRatio * 100).toFixed(1);
  const sensitivePct = (result.sensitiveRatio * 100).toFixed(1);
  const meanFitnessPct = Math.round(result.meanFitness * 100);

  const handleSwitchEnvironment = (nextAntibioticActive: boolean) => {
    setAntibioticActive(nextAntibioticActive);
    setGeneration(0);
  };

  const handleStep = (delta: number) => {
    setGeneration((prev) => Math.max(0, Math.min(MAX_GENERATION, prev + delta)));
  };

  const svgAriaLabel = `适应度地形图：当前处于${antibioticActive ? '持续使用抗生素' : '停用抗生素无药'}环境，第 ${result.generation} 代，耐药性状占比 ${resistantPct}%，敏感性状占比 ${sensitivePct}%，种群平均适应度 ${meanFitnessPct}%。${result.peakNote}`;

  return (
    <div className="lab-panel" data-lab-kind="fitness-landscape">
      <div className="lab-control-row">
        <div className="lab-control-head">
          <span className="lab-control-label">环境选择压力</span>
          <span className="lab-control-value">
            起点耐药 {Math.round(initialResistantRatio * 100)}%
          </span>
        </div>
        <div className="lab-presets" role="group" aria-label="抗生素环境切换">
          <button
            type="button"
            className={`lab-preset-btn${antibioticActive ? ' is-active' : ''}`}
            aria-pressed={antibioticActive}
            onClick={() => handleSwitchEnvironment(true)}
          >
            持续使用抗生素
          </button>
          <button
            type="button"
            className={`lab-preset-btn${!antibioticActive ? ' is-active' : ''}`}
            aria-pressed={!antibioticActive}
            onClick={() => handleSwitchEnvironment(false)}
          >
            停用抗生素（无药环境）
          </button>
        </div>
      </div>

      <div className="lab-control-row">
        <div className="lab-control-head">
          <label htmlFor={sliderId} className="lab-control-label">
            演化世代
          </label>
          <span className="lab-control-value">
            第 {result.generation} / {MAX_GENERATION} 代
          </span>
        </div>
        <input
          id={sliderId}
          type="range"
          className="lab-slider"
          min={0}
          max={MAX_GENERATION}
          step={1}
          value={generation}
          aria-valuetext={`第 ${result.generation} 代`}
          style={sliderStyle}
          onChange={(e) => setGeneration(Number(e.target.value))}
        />
        <div className="lab-presets lab-presets-actions" role="group" aria-label="世代步进控制">
          <button
            type="button"
            className="lab-preset-btn"
            disabled={generation >= MAX_GENERATION}
            onClick={() => handleStep(1)}
          >
            +1 代
          </button>
          <button
            type="button"
            className="lab-preset-btn"
            disabled={generation >= MAX_GENERATION}
            onClick={() => handleStep(5)}
          >
            +5 代
          </button>
          <button
            type="button"
            className="lab-preset-btn lab-preset-subtle"
            disabled={generation === 0}
            onClick={() => setGeneration(0)}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>重置第 0 代</span>
          </button>
        </div>
      </div>

      <div className="lab-chart-wrap">
        <svg
          className="lab-chart-svg"
          viewBox="0 0 320 135"
          role="img"
          aria-label={svgAriaLabel}
        >
          <defs>
            <linearGradient id={areaGradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.26" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Landscape baseline */}
          <line
            x1="12"
            y1="116"
            x2="308"
            y2="116"
            stroke="var(--border)"
            strokeWidth="1"
          />

          {/* Fitness valley barrier marker */}
          <line
            x1="236"
            y1="30"
            x2="236"
            y2="116"
            stroke="var(--border)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text
            x="236"
            y="128"
            textAnchor="middle"
            fontSize="8.5"
            fill="var(--text-secondary)"
          >
            适应度低谷
          </text>

          {/* Landscape filled area & ridge line */}
          <path d={areaPath} fill={`url(#${areaGradientId})`} />
          <path
            d={curvePath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Peak labels */}
          <text
            x="76"
            y="128"
            textAnchor="middle"
            fontSize="9"
            fontWeight={antibioticActive ? '400' : '600'}
            fill={antibioticActive ? 'var(--text-secondary)' : 'var(--text-primary)'}
          >
            敏感性状峰
          </text>
          <text
            x="186"
            y="128"
            textAnchor="middle"
            fontSize="9"
            fontWeight={antibioticActive ? '600' : '400'}
            fill={antibioticActive ? 'var(--text-primary)' : 'var(--text-secondary)'}
          >
            耐药局部峰
          </text>
          <text
            x="282"
            y="14"
            textAnchor="middle"
            fontSize="8.5"
            fill="var(--text-secondary)"
          >
            更高远峰
          </text>
          <text
            x="282"
            y="24"
            textAnchor="middle"
            fontSize="8"
            fill="var(--text-secondary)"
          >
            (难跨低谷)
          </text>

          {/* Population individuals: diamonds = resistant, circles = sensitive */}
          {populationDots.map((dot) =>
            dot.isResistant ? (
              <rect
                key={dot.id}
                x={(dot.x - 3.2).toFixed(1)}
                y={(dot.y - 3.2).toFixed(1)}
                width="6.4"
                height="6.4"
                transform={`rotate(45 ${dot.x.toFixed(1)} ${dot.y.toFixed(1)})`}
                fill="var(--accent)"
                stroke="var(--surface-2)"
                strokeWidth="1"
              />
            ) : (
              <circle
                key={dot.id}
                cx={dot.x.toFixed(1)}
                cy={dot.y.toFixed(1)}
                r="3.4"
                fill="var(--surface-2)"
                stroke="var(--text-primary)"
                strokeWidth="1.4"
              />
            )
          )}

          {/* Legend */}
          <g transform="translate(14, 10)">
            <rect
              x="0"
              y="0"
              width="6"
              height="6"
              transform="rotate(45 3 3)"
              fill="var(--accent)"
            />
            <text x="11" y="6" fontSize="8.5" fill="var(--text-primary)">
              耐药个体
            </text>
            <circle
              cx="60"
              cy="3"
              r="3"
              fill="var(--surface-2)"
              stroke="var(--text-primary)"
              strokeWidth="1.3"
            />
            <text x="68" y="6" fontSize="8.5" fill="var(--text-secondary)">
              敏感个体
            </text>
          </g>
        </svg>
      </div>

      <div className="lab-ratio-bars" aria-live="polite">
        <div className="lab-ratio-row">
          <div className="lab-ratio-head">
            <span className="lab-ratio-label">◆ 耐药性状占比</span>
            <strong className="lab-ratio-value">{resistantPct}%</strong>
          </div>
          <div className="lab-ratio-track" aria-hidden="true">
            <div
              className="lab-ratio-fill is-resistant"
              style={{ width: `${resistantPct}%` }}
            />
          </div>
        </div>

        <div className="lab-ratio-row">
          <div className="lab-ratio-head">
            <span className="lab-ratio-label">○ 敏感性状占比</span>
            <strong className="lab-ratio-value">{sensitivePct}%</strong>
          </div>
          <div className="lab-ratio-track" aria-hidden="true">
            <div
              className="lab-ratio-fill is-sensitive"
              style={{ width: `${sensitivePct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="lab-readout-grid" aria-live="polite">
        <div className="lab-readout-card is-accent">
          <span className="lab-readout-label">种群平均适应度</span>
          <strong className="lab-readout-value">{meanFitnessPct}%</strong>
        </div>
        <div className="lab-readout-card">
          <span className="lab-readout-label">当前观察世代</span>
          <strong className="lab-readout-value">第 {result.generation} 代</strong>
        </div>
      </div>

      <div className="lab-peak-note" aria-live="polite">
        {result.peakNote}
      </div>

      <p className="lab-assumption">
        采用确定性离散世代复制者模型，假设大种群且忽略基因漂变与新突变输入；自然选择只能沿眼前上坡微调，无法先跨越低谷再爬向远处更高峰。
      </p>
    </div>
  );
}
