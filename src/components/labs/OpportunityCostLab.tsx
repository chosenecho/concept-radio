import { useId, useMemo, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { evaluateOpportunityCost, type OpportunityChoiceOption } from '../../lessons';

interface OpportunityPreset {
  id: string;
  label: string;
  options: readonly OpportunityChoiceOption[];
  defaultChosenId: string;
}

const OPPORTUNITY_PRESETS: readonly OpportunityPreset[] = [
  {
    id: 'classic',
    label: '经典两小时',
    defaultChosenId: 'choice-a',
    options: [
      { id: 'choice-a', label: '绕远路排队省运费', explicitValue: 30 },
      { id: 'choice-b', label: '原时段兼职工作', explicitValue: 200 },
      { id: 'choice-c', label: '接一单副业', explicitValue: 120 },
    ],
  },
  {
    id: 'weekend',
    label: '周六下午',
    defaultChosenId: 'choice-a',
    options: [
      { id: 'choice-a', label: '在家休息（主观值）', explicitValue: 80 },
      { id: 'choice-b', label: '帮朋友剪辑视频', explicitValue: 260 },
      { id: 'choice-c', label: '去打零工', explicitValue: 180 },
    ],
  },
  {
    id: 'side-hustle-surge',
    label: '副业暴涨',
    defaultChosenId: 'choice-a',
    options: [
      { id: 'choice-a', label: '绕远路排队省运费', explicitValue: 30 },
      { id: 'choice-b', label: '原时段兼职工作', explicitValue: 200 },
      { id: 'choice-c', label: '接一单加急副业', explicitValue: 260 },
    ],
  },
];

const OPTION_LETTERS = ['A', 'B', 'C'] as const;
const VALUE_STEP = 20;
const MIN_VALUE = 0;
const MAX_VALUE = 500;

function formatSignedYuan(amount: number): string {
  if (amount > 0) return `+${amount} 元`;
  if (amount < 0) return `-${Math.abs(amount)} 元`;
  return '0 元';
}

function getNetStatusText(amount: number): string {
  if (amount > 0) return '净赚（优于最佳替代）';
  if (amount < 0) return '净亏（低于最佳替代）';
  return '持平（等于最佳替代）';
}

export function OpportunityCostLab() {
  const [activePresetId, setActivePresetId] = useState<string>(OPPORTUNITY_PRESETS[0].id);
  const [options, setOptions] = useState<OpportunityChoiceOption[]>(() =>
    OPPORTUNITY_PRESETS[0].options.map((opt) => ({ ...opt }))
  );
  const [chosenId, setChosenId] = useState<string>(OPPORTUNITY_PRESETS[0].defaultChosenId);

  const hatchPatternId = useId();
  const dotPatternId = useId();

  const evaluation = useMemo(
    () => evaluateOpportunityCost(options, chosenId),
    [options, chosenId]
  );

  const maxOptionValue = useMemo(() => {
    let maxVal = 100;
    for (let i = 0; i < options.length; i++) {
      if (options[i].explicitValue > maxVal) {
        maxVal = options[i].explicitValue;
      }
    }
    return maxVal;
  }, [options]);

  const applyPreset = (preset: OpportunityPreset) => {
    setActivePresetId(preset.id);
    setOptions(preset.options.map((opt) => ({ ...opt })));
    setChosenId(preset.defaultChosenId);
  };

  const adjustOptionValue = (optionId: string, delta: number) => {
    setActivePresetId('custom');
    setOptions((prev) =>
      prev.map((opt) =>
        opt.id === optionId
          ? {
              ...opt,
              explicitValue: Math.max(MIN_VALUE, Math.min(MAX_VALUE, opt.explicitValue + delta)),
            }
          : opt
      )
    );
  };

  const netToneClass =
    evaluation.economicNetGain > 0
      ? 'is-ok'
      : evaluation.economicNetGain < 0
        ? 'is-danger'
        : 'is-neutral';

  const svgAriaLabel = `三选一机会成本条形图：当前选择「${evaluation.chosen.label}」收益 ${evaluation.chosen.explicitValue} 元；最佳替代项「${evaluation.bestForgone.label}」即机会成本为 ${evaluation.opportunityCost} 元；其余落选不重复叠加（误算总和为 ${evaluation.allForgoneSum} 元）；经济学净得失 ${formatSignedYuan(evaluation.economicNetGain)}`;

  return (
    <div className="lab-panel" data-lab-kind="opportunity-cost-choice">
      <div className="lab-control-row">
        <div className="lab-control-head">
          <span className="lab-control-label">情景预设</span>
          <span className="lab-control-value">三项互斥，任选其一</span>
        </div>
        <div className="lab-presets" role="group" aria-label="机会成本情景预设">
          {OPPORTUNITY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`lab-preset-btn${activePresetId === preset.id ? ' is-active' : ''}`}
              aria-pressed={activePresetId === preset.id}
              onClick={() => applyPreset(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-choice-grid" role="group" aria-label="选择三个互斥方案之一">
        {options.map((opt, idx) => {
          const isChosen = opt.id === evaluation.chosen.id;
          const isBestForgone = !isChosen && opt.id === evaluation.bestForgone.id;
          const roleBadge = isChosen
            ? '已选'
            : isBestForgone
              ? '最佳替代（机会成本）'
              : '次要落选（不计入）';
          const roleClass = isChosen
            ? 'is-chosen'
            : isBestForgone
              ? 'is-best-forgone'
              : 'is-minor-forgone';

          return (
            <div key={opt.id} className={`lab-choice-item ${roleClass}`}>
              <button
                type="button"
                className={`lab-choice-card ${roleClass}`}
                aria-pressed={isChosen}
                onClick={() => setChosenId(opt.id)}
              >
                <span className="lab-choice-head">
                  <span className="lab-choice-letter">{OPTION_LETTERS[idx] ?? idx + 1}</span>
                  <span className="lab-choice-role">{roleBadge}</span>
                </span>
                <span className="lab-choice-label">{opt.label}</span>
                <strong className="lab-choice-value">显性收益 {opt.explicitValue} 元</strong>
              </button>

              <div className="lab-choice-stepper" aria-label={`微调${opt.label}收益`}>
                <button
                  type="button"
                  className="lab-stepper-btn"
                  aria-label={`减少${opt.label}收益 ${VALUE_STEP} 元`}
                  disabled={opt.explicitValue <= MIN_VALUE}
                  onClick={() => adjustOptionValue(opt.id, -VALUE_STEP)}
                >
                  <Minus size={14} aria-hidden="true" />
                  <span>{VALUE_STEP}</span>
                </button>
                <span className="lab-stepper-readout">{opt.explicitValue} 元</span>
                <button
                  type="button"
                  className="lab-stepper-btn"
                  aria-label={`增加${opt.label}收益 ${VALUE_STEP} 元`}
                  disabled={opt.explicitValue >= MAX_VALUE}
                  onClick={() => adjustOptionValue(opt.id, VALUE_STEP)}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>{VALUE_STEP}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="lab-readout-grid lab-readout-grid-3" aria-live="polite">
        <div className="lab-readout-card is-accent">
          <span className="lab-readout-label">当前选择收益</span>
          <strong className="lab-readout-value">{evaluation.chosen.explicitValue} 元</strong>
          <span className="lab-readout-sub">{evaluation.chosen.label}</span>
        </div>
        <div className="lab-readout-card is-forgone">
          <span className="lab-readout-label">真正机会成本（仅最佳替代项）</span>
          <strong className="lab-readout-value">{evaluation.opportunityCost} 元</strong>
          <span className="lab-readout-sub">{evaluation.bestForgone.label}</span>
        </div>
        <div className={`lab-readout-card ${netToneClass}`}>
          <span className="lab-readout-label">经济学净得失</span>
          <strong className="lab-readout-value">
            {formatSignedYuan(evaluation.economicNetGain)}
          </strong>
          <span className="lab-readout-sub">{getNetStatusText(evaluation.economicNetGain)}</span>
        </div>
      </div>

      <div className="lab-contrast-badge" aria-live="polite">
        <strong>关键区分：</strong>
        <span>
          机会成本只计入单一最佳替代项（{evaluation.opportunityCost} 元），不是把其余全部落选相加（误算总和为 {evaluation.allForgoneSum} 元）。
        </span>
      </div>

      <div className="lab-chart-wrap">
        <svg
          className="lab-chart-svg"
          viewBox="0 0 320 144"
          role="img"
          aria-label={svgAriaLabel}
        >
          <defs>
            <pattern
              id={hatchPatternId}
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke="var(--danger)"
                strokeWidth="2.4"
              />
            </pattern>
            <pattern
              id={dotPatternId}
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.1" fill="var(--text-secondary)" />
            </pattern>
          </defs>

          {options.map((opt, idx) => {
            const isChosen = opt.id === evaluation.chosen.id;
            const isBestForgone = !isChosen && opt.id === evaluation.bestForgone.id;
            const rowY = 12 + idx * 42;
            const barMaxWidth = 228;
            const barWidth = Math.max(8, (opt.explicitValue / maxOptionValue) * barMaxWidth);

            const statusTag = isChosen
              ? '已选'
              : isBestForgone
                ? '最佳替代（机会成本）'
                : '次要落选（不计入）';
            const fillValue = isChosen
              ? 'var(--accent)'
              : isBestForgone
                ? `url(#${hatchPatternId})`
                : `url(#${dotPatternId})`;
            const strokeValue = isChosen
              ? 'var(--accent)'
              : isBestForgone
                ? 'var(--danger)'
                : 'var(--border)';

            return (
              <g key={opt.id} transform={`translate(10, ${rowY})`}>
                <text
                  x="0"
                  y="10"
                  fontSize="10"
                  fontWeight="600"
                  fill="var(--text-primary)"
                >
                  {OPTION_LETTERS[idx]} · {opt.label}
                </text>
                <text
                  x="300"
                  y="10"
                  textAnchor="end"
                  fontSize="9.5"
                  fontWeight="600"
                  fill={
                    isChosen
                      ? 'var(--accent)'
                      : isBestForgone
                        ? 'var(--danger)'
                        : 'var(--text-secondary)'
                  }
                >
                  {statusTag}
                </text>

                <rect
                  x="0"
                  y="16"
                  width={barMaxWidth}
                  height="16"
                  rx="4"
                  fill="var(--surface-2)"
                  stroke="var(--border)"
                  strokeWidth="1"
                />
                <rect
                  x="0"
                  y="16"
                  width={barWidth.toFixed(1)}
                  height="16"
                  rx="4"
                  fill={fillValue}
                  stroke={strokeValue}
                  strokeWidth="1.4"
                />
                <text
                  x={barMaxWidth + 8}
                  y="28"
                  fontSize="10.5"
                  fontWeight="600"
                  fill="var(--text-primary)"
                >
                  {opt.explicitValue} 元
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="lab-assumption">
        假设三个选项在同一时段严格互斥、无法兼得，且显性收益与主观效用已折算为同一货币口径。
      </p>
    </div>
  );
}
