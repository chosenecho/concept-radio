import { useId, useMemo, useState, type CSSProperties } from 'react';
import { AlertTriangle, RotateCcw, Zap } from 'lucide-react';
import { computeOhmCircuit } from '../../lessons';

const VOLTAGE_PRESETS = [6, 12, 24] as const;
const RESISTANCE_MIN = 1;
const RESISTANCE_MAX = 24;
const RESISTANCE_STEP = 0.5;
const SHORT_CIRCUIT_RESISTANCE = 0.2;
const PLOT_LEFT = 42;
const PLOT_RIGHT = 304;
const PLOT_TOP = 18;
const PLOT_BOTTOM = 112;
const PLOT_WIDTH = PLOT_RIGHT - PLOT_LEFT;
const PLOT_HEIGHT = PLOT_BOTTOM - PLOT_TOP;
const PLOT_MAX_R = 24;
const PLOT_MAX_I = 16;

type SliderStyle = CSSProperties & {
  '--attr-min': string;
  '--attr-max': string;
  '--control-value': string;
};

function formatMeasure(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '0';
  if (Math.abs(value) >= 100) return value.toFixed(0);
  const rounded = Number(value.toFixed(digits));
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(digits === 1 ? 1 : 2).replace(/0$/, '');
}

function mapRToX(r: number): number {
  const clamped = Math.max(0, Math.min(PLOT_MAX_R, r));
  return PLOT_LEFT + (clamped / PLOT_MAX_R) * PLOT_WIDTH;
}

function mapIToY(i: number): number {
  const clamped = Math.max(0, Math.min(PLOT_MAX_I, i));
  return PLOT_BOTTOM - (clamped / PLOT_MAX_I) * PLOT_HEIGHT;
}

export function OhmLawLab() {
  const [voltageV, setVoltageV] = useState<number>(12);
  const [resistanceOhm, setResistanceOhm] = useState<number>(4);

  const sliderId = useId();
  const clipId = useId();

  const circuit = useMemo(
    () => computeOhmCircuit(voltageV, resistanceOhm),
    [voltageV, resistanceOhm]
  );

  const sliderValue = Math.max(RESISTANCE_MIN, Math.min(RESISTANCE_MAX, resistanceOhm));
  const sliderStyle: SliderStyle = {
    '--attr-min': String(RESISTANCE_MIN),
    '--attr-max': String(RESISTANCE_MAX),
    '--control-value': String(sliderValue),
  };

  const curvePath = useMemo(() => {
    const densePoints: Array<{ r: number; i: number }> = [];
    const basePoints = circuit.curvePoints;
    for (let idx = 0; idx < basePoints.length; idx++) {
      const curr = basePoints[idx];
      densePoints.push(curr);
      const next = basePoints[idx + 1];
      if (next && next.r - curr.r >= 1) {
        const midR = (curr.r + next.r) / 2;
        densePoints.push({ r: midR, i: circuit.voltageV / midR });
      }
    }
    return densePoints
      .map((pt, idx) => {
        const x = mapRToX(pt.r).toFixed(1);
        const y = (PLOT_BOTTOM - (pt.i / PLOT_MAX_I) * PLOT_HEIGHT).toFixed(1);
        return `${idx === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ');
  }, [circuit.curvePoints, circuit.voltageV]);

  const pointX = mapRToX(circuit.resistanceOhm);
  const isOverflowCurrent = circuit.currentA > PLOT_MAX_I;
  const pointY = isOverflowCurrent ? PLOT_TOP + 5 : mapIToY(circuit.currentA);

  const badgeText = isOverflowCurrent
    ? `⚠ ${formatMeasure(circuit.currentA, 1)}A ↑`
    : `${formatMeasure(circuit.currentA, 2)}A · ${formatMeasure(circuit.resistanceOhm, 1)}Ω`;
  const badgeWidth = Math.max(82, badgeText.length * 7 + 16);
  const badgeHeight = 20;
  const badgeX =
    pointX + 10 + badgeWidth <= PLOT_RIGHT
      ? pointX + 10
      : Math.max(PLOT_LEFT + 4, pointX - 10 - badgeWidth);
  const badgeY =
    pointY - 26 >= PLOT_TOP
      ? pointY - 26
      : Math.min(PLOT_BOTTOM - badgeHeight - 4, pointY + 10);

  const handleDoubleResistance = () => {
    setResistanceOhm((prev) => {
      const next = Math.min(RESISTANCE_MAX, Math.round(prev * 2 * 10) / 10);
      return next;
    });
  };

  const handleHalveResistance = () => {
    setResistanceOhm((prev) => {
      const next = Math.max(SHORT_CIRCUIT_RESISTANCE, Math.round((prev / 2) * 10) / 10);
      return next;
    });
  };

  const handleNearShortCircuit = () => {
    setResistanceOhm(SHORT_CIRCUIT_RESISTANCE);
  };

  const handleReset = () => {
    setVoltageV(12);
    setResistanceOhm(4);
  };

  const svgAriaLabel = `欧姆定律反比曲线图：当前电源电压 ${circuit.voltageV} 伏，电阻 ${formatMeasure(circuit.resistanceOhm, 1)} 欧姆，电流 ${formatMeasure(circuit.currentA, 2)} 安培，功率 ${formatMeasure(circuit.powerW, 1)} 瓦${circuit.isShortCircuitRisk ? '，处于短路过流风险区' : ''}`;

  return (
    <div className="lab-panel" data-lab-kind="ohm-circuit">
      <div className="lab-control-row">
        <div className="lab-control-head">
          <span className="lab-control-label">恒定电压 U</span>
          <span className="lab-control-value">{circuit.voltageV} V</span>
        </div>
        <div className="lab-presets" role="group" aria-label="恒定电压预设">
          {VOLTAGE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className={`lab-preset-btn${voltageV === preset ? ' is-active' : ''}`}
              aria-pressed={voltageV === preset}
              onClick={() => setVoltageV(preset)}
            >
              {preset}V
            </button>
          ))}
        </div>
      </div>

      <div className="lab-control-row">
        <div className="lab-control-head">
          <label htmlFor={sliderId} className="lab-control-label">
            正电阻 R（拖动调节）
          </label>
          <span className="lab-control-value">
            {formatMeasure(circuit.resistanceOhm, 1)} Ω
            {circuit.isShortCircuitRisk ? ' · 极低阻值' : ''}
          </span>
        </div>
        <input
          id={sliderId}
          type="range"
          className="lab-slider"
          min={RESISTANCE_MIN}
          max={RESISTANCE_MAX}
          step={RESISTANCE_STEP}
          value={sliderValue}
          aria-valuetext={`${formatMeasure(circuit.resistanceOhm, 1)} 欧姆`}
          style={sliderStyle}
          onChange={(e) => setResistanceOhm(Number(e.target.value))}
        />
        <div className="lab-presets lab-presets-actions" role="group" aria-label="电阻快捷实验">
          <button
            type="button"
            className="lab-preset-btn"
            onClick={handleDoubleResistance}
          >
            电阻翻倍 (×2)
          </button>
          <button
            type="button"
            className="lab-preset-btn"
            onClick={handleHalveResistance}
          >
            电阻减半 (÷2)
          </button>
          <button
            type="button"
            className={`lab-preset-btn lab-preset-danger${circuit.isShortCircuitRisk ? ' is-active' : ''}`}
            aria-pressed={circuit.isShortCircuitRisk}
            onClick={handleNearShortCircuit}
          >
            <Zap size={14} aria-hidden="true" />
            <span>接近短路 (0.2Ω)</span>
          </button>
          <button
            type="button"
            className="lab-preset-btn lab-preset-subtle"
            onClick={handleReset}
            aria-label="重置为 12V 与 4Ω"
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>重置</span>
          </button>
        </div>
      </div>

      <div className="lab-chart-wrap">
        <svg
          className="lab-chart-svg"
          viewBox="0 0 320 140"
          role="img"
          aria-label={svgAriaLabel}
        >
          <defs>
            <clipPath id={clipId}>
              <rect
                x={PLOT_LEFT}
                y={PLOT_TOP - 2}
                width={PLOT_WIDTH}
                height={PLOT_HEIGHT + 4}
              />
            </clipPath>
          </defs>

          {/* Grid lines */}
          {[4, 8, 12, 16].map((tickI) => {
            const y = mapIToY(tickI);
            return (
              <g key={`i-${tickI}`}>
                <line
                  x1={PLOT_LEFT}
                  y1={y}
                  x2={PLOT_RIGHT}
                  y2={y}
                  stroke="var(--border)"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
                <text
                  x={PLOT_LEFT - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="var(--text-secondary)"
                >
                  {tickI}
                </text>
              </g>
            );
          })}

          {[4, 8, 12, 16, 20, 24].map((tickR) => {
            const x = mapRToX(tickR);
            return (
              <g key={`r-${tickR}`}>
                <line
                  x1={x}
                  y1={PLOT_TOP}
                  x2={x}
                  y2={PLOT_BOTTOM}
                  stroke="var(--border)"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
                <text
                  x={x}
                  y={PLOT_BOTTOM + 12}
                  textAnchor="middle"
                  fontSize="9"
                  fill="var(--text-secondary)"
                >
                  {tickR}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line
            x1={PLOT_LEFT}
            y1={PLOT_TOP}
            x2={PLOT_LEFT}
            y2={PLOT_BOTTOM}
            stroke="var(--text-secondary)"
            strokeWidth="1.2"
          />
          <line
            x1={PLOT_LEFT}
            y1={PLOT_BOTTOM}
            x2={PLOT_RIGHT}
            y2={PLOT_BOTTOM}
            stroke="var(--text-secondary)"
            strokeWidth="1.2"
          />

          {/* Axis labels */}
          <text
            x={PLOT_LEFT - 4}
            y={11}
            textAnchor="start"
            fontSize="10"
            fontWeight="600"
            fill="var(--text-primary)"
          >
            I (A)
          </text>
          <text
            x={PLOT_RIGHT}
            y={135}
            textAnchor="end"
            fontSize="10"
            fontWeight="600"
            fill="var(--text-primary)"
          >
            R (Ω)
          </text>
          <text
            x={PLOT_LEFT - 6}
            y={PLOT_BOTTOM + 12}
            textAnchor="end"
            fontSize="9"
            fill="var(--text-secondary)"
          >
            0
          </text>

          {/* Hyperbola curve I = U / R */}
          <path
            d={curvePath}
            fill="none"
            stroke={circuit.isShortCircuitRisk ? 'var(--danger)' : 'var(--accent)'}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            clipPath={`url(#${clipId})`}
          />

          {/* Reference dashed crosshairs */}
          <line
            x1={pointX}
            y1={pointY}
            x2={pointX}
            y2={PLOT_BOTTOM}
            stroke={circuit.isShortCircuitRisk ? 'var(--danger)' : 'var(--text-secondary)'}
            strokeWidth="1"
            strokeDasharray="3 2"
          />
          <line
            x1={PLOT_LEFT}
            y1={pointY}
            x2={pointX}
            y2={pointY}
            stroke={circuit.isShortCircuitRisk ? 'var(--danger)' : 'var(--text-secondary)'}
            strokeWidth="1"
            strokeDasharray="3 2"
          />

          {/* Operating point marker */}
          <circle
            cx={pointX}
            cy={pointY}
            r="7"
            fill="none"
            stroke={circuit.isShortCircuitRisk ? 'var(--danger)' : 'var(--accent)'}
            strokeWidth="1.4"
            strokeDasharray={circuit.isShortCircuitRisk ? '2 2' : undefined}
          />
          <circle
            cx={pointX}
            cy={pointY}
            r="3.8"
            fill={circuit.isShortCircuitRisk ? 'var(--danger)' : 'var(--accent)'}
            stroke="var(--surface-2)"
            strokeWidth="1.2"
          />

          {/* Numeric badge */}
          <g transform={`translate(${badgeX.toFixed(1)}, ${badgeY.toFixed(1)})`}>
            <rect
              x="0"
              y="0"
              width={badgeWidth}
              height={badgeHeight}
              rx="6"
              fill="var(--surface-2)"
              stroke={circuit.isShortCircuitRisk ? 'var(--danger)' : 'var(--border)'}
              strokeWidth="1.2"
            />
            <text
              x={badgeWidth / 2}
              y="13.5"
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill={circuit.isShortCircuitRisk ? 'var(--danger)' : 'var(--text-primary)'}
            >
              {badgeText}
            </text>
          </g>
        </svg>
      </div>

      <div className="lab-readout-grid" aria-live="polite">
        <div className="lab-readout-card">
          <span className="lab-readout-label">电压 U</span>
          <strong className="lab-readout-value">{formatMeasure(circuit.voltageV, 1)} V</strong>
        </div>
        <div className="lab-readout-card">
          <span className="lab-readout-label">电阻 R</span>
          <strong className="lab-readout-value">{formatMeasure(circuit.resistanceOhm, 1)} Ω</strong>
        </div>
        <div
          className={`lab-readout-card${circuit.isShortCircuitRisk ? ' is-danger' : ' is-accent'}`}
        >
          <span className="lab-readout-label">电流 I = U / R</span>
          <strong className="lab-readout-value">{formatMeasure(circuit.currentA, 2)} A</strong>
        </div>
        <div className="lab-readout-card">
          <span className="lab-readout-label">功率 P = U·I</span>
          <strong className="lab-readout-value">{formatMeasure(circuit.powerW, 1)} W</strong>
        </div>
      </div>

      {circuit.isShortCircuitRisk && (
        <div className="lab-warning" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>阻值趋近于零，电流急剧飙升，现实电路会触发短路过热或跳闸</span>
        </div>
      )}

      <p className="lab-assumption">
        仅适用于阻值恒定的线性导体；二极管、LED 与白炽灯丝通电后阻值随电压和温度剧变，不能直接套用直线比例。
      </p>
    </div>
  );
}
