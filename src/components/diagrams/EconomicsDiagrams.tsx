import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function EconomicsDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'opportunity-cost':
      return (
        <g>
          {/* Scarce resource */}
          <g opacity={o('core')}>
            <rect x="18" y="54" width="90" height="72" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="63" y="84" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">稀缺资源</text>
            <text x="63" y="104" textAnchor="middle" fill="var(--text-primary)" fontSize="11">时间·资金有限</text>
          </g>
          {/* Forking paths */}
          <g opacity={o('flow')}>
            <path d="M108 76 C134 76 140 48 168 48" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="172,48 163,43 163,53" fill={c('flow')} />
            <rect x="174" y="24" width="166" height="46" rx="8" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="257" y="44" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">选中的路 A</text>
            <text x="257" y="61" textAnchor="middle" fill="var(--text-primary)" fontSize="11">获得眼前显性收益</text>

            <path d="M108 106 C134 106 140 132 168 132" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 4" />
            <polygon points="172,132 163,127 163,137" fill={c('flow')} />
            <rect x="174" y="106" width="166" height="46" rx="8" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="4 3" />
            <text x="257" y="126" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">放弃的最优备胎 B</text>
            <text x="257" y="143" textAnchor="middle" fill="var(--text-primary)" fontSize="11">机会成本 = 隐形账单</text>
          </g>
          {/* System bottom summary */}
          <g opacity={o('system')}>
            <rect x="18" y="162" width="322" height="22" rx="6" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth="1.2" />
            <text x="179" y="177" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">真正代价 = 显性支出 + 放弃的最好选项</text>
          </g>
        </g>
      );

    case 'marginal-analysis':
      return (
        <g>
          {/* Axes */}
          <path d="M44 24 V148 H326" fill="none" stroke="var(--border)" strokeWidth="1.5" />
          <text x="44" y="16" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">效用/成本</text>
          <text x="330" y="163" textAnchor="end" fill="var(--svg-muted)" fontSize="10">新增数量 Q</text>

          {/* Diminishing Marginal Utility */}
          <g opacity={o('core')}>
            <path d="M58 36 Q148 54 306 134" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="110" y="34" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">边际效用 MU ↓</text>
            <text x="98" y="50" textAnchor="middle" fill="var(--text-primary)" fontSize="10">越往后越不香</text>
          </g>

          {/* Rising Marginal Cost */}
          <g opacity={o('flow')}>
            <path d="M58 132 Q186 116 306 38" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <text x="272" y="32" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">边际成本 MC ↑</text>
            <text x="272" y="138" textAnchor="middle" fill={c('flow')} fontSize="10">多赚 &gt; 多花 → 加码</text>
          </g>

          {/* Optimal stopping point */}
          <g opacity={o('system')}>
            <line x1="196" y1="89" x2="196" y2="148" stroke={c('system')} strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="196" cy="89" r="5.5" fill={c('system')} />
            <rect x="116" y="158" width="160" height="24" rx="6" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="196" y="174" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">最优刹车点：MB = MC</text>
          </g>
        </g>
      );

    case 'supply-demand':
      return (
        <g>
          {/* Axes */}
          <path d="M38 22 V154 H222" fill="none" stroke="var(--border)" strokeWidth="1.5" />
          <text x="38" y="15" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">价格 P</text>
          <text x="222" y="169" textAnchor="end" fill="var(--svg-muted)" fontSize="10">数量 Q</text>

          {/* Demand & Supply Cross */}
          <g opacity={o('core')}>
            <line x1="54" y1="36" x2="206" y2="140" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="54" y1="140" x2="206" y2="36" stroke={c('core')} strokeWidth={w('core')} />
            <text x="64" y="32" fill={c('core')} fontSize="11" fontWeight="700">需求 D</text>
            <text x="198" y="32" textAnchor="end" fill={c('core')} fontSize="11" fontWeight="700">供给 S</text>
            <circle cx="130" cy="88" r="5" fill={c('core')} />
            <text x="130" y="168" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="600">均衡出清点 E</text>
          </g>

          {/* Price signal */}
          <g opacity={o('flow')}>
            <line x1="42" y1="54" x2="216" y2="54" stroke={c('flow')} strokeWidth="1.3" strokeDasharray="4 3" />
            <line x1="42" y1="122" x2="216" y2="122" stroke={c('flow')} strokeWidth="1.3" strokeDasharray="4 3" />
            <path d="M130 58 V77" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} />
            <path d="M130 118 V99" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} />
            <rect x="236" y="24" width="110" height="60" rx="8" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="291" y="44" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">价格红绿灯</text>
            <text x="291" y="61" textAnchor="middle" fill="var(--text-primary)" fontSize="10">缺货涨价吸产能</text>
            <text x="291" y="75" textAnchor="middle" fill="var(--text-primary)" fontSize="10">过剩跌价清库存</text>
          </g>

          {/* Price control distortion */}
          <g opacity={o('system')}>
            <rect x="236" y="102" width="110" height="62" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="291" y="122" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">硬按价格</text>
            <text x="291" y="139" textAnchor="middle" fill="var(--text-primary)" fontSize="10">信号灯失灵</text>
            <text x="291" y="154" textAnchor="middle" fill="var(--text-primary)" fontSize="10">催生排队与黑市</text>
          </g>
        </g>
      );

    case 'comparative-advantage':
      return (
        <g>
          {/* Two agents */}
          <g opacity={o('core')}>
            <rect x="16" y="24" width="108" height="58" rx="8" fill={c('core')} fillOpacity="0.13" stroke={c('core')} strokeWidth={w('core')} />
            <text x="70" y="45" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">律师（全能更强）</text>
            <text x="70" y="64" textAnchor="middle" fill="var(--text-primary)" fontSize="10">专攻高价值辩护</text>

            <rect x="16" y="106" width="108" height="58" rx="8" fill={c('core')} fillOpacity="0.13" stroke={c('core')} strokeWidth={w('core')} />
            <text x="70" y="127" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">助理（成本更低）</text>
            <text x="70" y="146" textAnchor="middle" fill="var(--text-primary)" fontSize="10">专攻高效打字</text>
          </g>

          {/* Specialization & Exchange */}
          <g opacity={o('flow')}>
            <path d="M124 53 H146 V82" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <path d="M124 135 H146 V106" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <rect x="140" y="66" width="76" height="56" rx="10" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="178" y="90" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">分工交换</text>
            <text x="178" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="10">比机会成本</text>
            <path d="M216 94 H238" stroke={c('flow')} strokeWidth={w('flow')} />
            <polygon points="242,94 233,89 233,99" fill={c('flow')} />
          </g>

          {/* Bigger pie */}
          <g opacity={o('system')}>
            <rect x="244" y="34" width="102" height="120" rx="10" fill={c('system')} fillOpacity="0.13" stroke={c('system')} strokeWidth={w('system')} />
            <circle cx="295" cy="76" r="24" fill={c('system')} fillOpacity="0.22" stroke={c('system')} strokeWidth="1.6" />
            <path d="M295 76 L295 52 A24 24 0 0 1 317 86 Z" fill={c('system')} fillOpacity="0.5" />
            <text x="295" y="120" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">总蛋糕变大</text>
            <text x="295" y="138" textAnchor="middle" fill="var(--text-primary)" fontSize="10">壁垒 = 退回低效</text>
          </g>
        </g>
      );

    case 'inflation-purchasing-power':
      return (
        <g>
          {/* Soup pot metaphor */}
          <g opacity={o('core')}>
            <rect x="20" y="48" width="96" height="92" rx="10" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="24" y="66" width="88" height="70" rx="6" fill={c('core')} fillOpacity="0.18" />
            <circle cx="46" cy="116" r="7" fill={c('core')} fillOpacity="0.6" />
            <circle cx="68" cy="112" r="7" fill={c('core')} fillOpacity="0.6" />
            <circle cx="90" cy="118" r="7" fill={c('core')} fillOpacity="0.6" />
            <text x="68" y="36" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">好汤疯狂兑水</text>
            <text x="68" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="10">商品(肉)没变多</text>
            <text x="68" y="158" textAnchor="middle" fill={c('core')} fontSize="11">汤稀 = 购买力缩水</text>
          </g>

          {/* Money flooding in */}
          <g opacity={o('flow')}>
            <path d="M122 94 H212" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="216,94 207,88 207,100" fill={c('flow')} />
            <text x="168" y="76" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">钞票增速 &gt; 商品</text>
            <text x="168" y="114" textAnchor="middle" fill="var(--text-primary)" fontSize="10">物价全面起飞</text>
          </g>

          {/* Purchasing power bars */}
          <g opacity={o('system')}>
            <rect x="224" y="34" width="120" height="122" rx="10" fill={c('system')} fillOpacity="0.08" stroke={c('system')} strokeWidth={w('system')} />
            <text x="284" y="54" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">100元实际购买力</text>
            <rect x="242" y="68" width="84" height="16" rx="4" fill={c('system')} fillOpacity="0.24" stroke={c('system')} strokeWidth="1.2" />
            <text x="248" y="80" fill="var(--text-primary)" fontSize="10" fontWeight="600">现在 100%</text>
            <rect x="242" y="92" width="60" height="16" rx="4" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth="1.2" />
            <text x="248" y="104" fill="var(--text-primary)" fontSize="10">5年后缩水</text>
            <rect x="242" y="116" width="38" height="16" rx="4" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth="1.2" />
            <text x="286" y="128" fill="var(--text-secondary)" fontSize="10">10年后</text>
            <text x="284" y="148" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">死拿现金 = 隐形税</text>
          </g>
        </g>
      );

    case 'money-multiplier':
      return (
        <g>
          {/* Central Bank Base */}
          <g opacity={o('core')}>
            <rect x="16" y="52" width="82" height="84" rx="8" fill={c('core')} fillOpacity="0.15" stroke={c('core')} strokeWidth={w('core')} />
            <text x="57" y="80" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">央行基础</text>
            <text x="57" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="800">100 元</text>
            <text x="57" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="10">第一桶水</text>
          </g>

          {/* Deposit -> Reserve -> Loan cascade */}
          <g opacity={o('flow')}>
            <path d="M98 94 H114" stroke={c('flow')} strokeWidth={w('flow')} />
            <rect x="116" y="22" width="128" height="36" rx="7" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="44" textAnchor="middle" fill="var(--text-primary)" fontSize="11">存100 → 留10 · 贷90</text>

            <path d="M180 58 V74" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '4 3' : 'none'} />
            <rect x="116" y="76" width="128" height="36" rx="7" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="98" textAnchor="middle" fill="var(--text-primary)" fontSize="11">存90 → 留9 · 贷81</text>

            <path d="M180 112 V128" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '4 3' : 'none'} />
            <rect x="116" y="130" width="128" height="36" rx="7" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="4 3" />
            <text x="180" y="152" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">存贷循环滚雪球 ...</text>
          </g>

          {/* Credit Expansion Total */}
          <g opacity={o('system')}>
            <path d="M244 94 H260" stroke={c('system')} strokeWidth={w('system')} />
            <polygon points="264,94 256,89 256,99" fill={c('system')} />
            <rect x="266" y="30" width="80" height="128" rx="8" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth={w('system')} />
            <text x="306" y="56" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">广义货币</text>
            <text x="306" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="16" fontWeight="800">1000元</text>
            <text x="306" y="108" textAnchor="middle" fill={c('system')} fontSize="11">乘数 ×10</text>
            <text x="306" y="134" textAnchor="middle" fill="var(--text-primary)" fontSize="10">没人借贷</text>
            <text x="306" y="148" textAnchor="middle" fill="var(--text-primary)" fontSize="10">瞬间熄火</text>
          </g>
        </g>
      );

    case 'discount-rate':
      return (
        <g>
          {/* Present Value Box */}
          <g opacity={o('core')}>
            <rect x="18" y="34" width="92" height="106" rx="10" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="64" y="64" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">今日现值</text>
            <text x="64" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="18" fontWeight="800">PV</text>
            <text x="64" y="114" textAnchor="middle" fill="var(--text-primary)" fontSize="10">今天100块</text>
            <text x="64" y="128" textAnchor="middle" fill={c('core')} fontSize="10">&gt; 十年后100块</text>
          </g>

          {/* Future cash flows discounted back */}
          <g opacity={o('flow')}>
            <rect x="148" y="82" width="44" height="58" rx="5" fill={c('flow')} fillOpacity="0.24" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="170" y="116" textAnchor="middle" fill="var(--text-primary)" fontSize="11">Y1</text>

            <rect x="216" y="66" width="44" height="74" rx="5" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="238" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="11">Y2</text>

            <rect x="284" y="48" width="44" height="92" rx="5" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="306" y="98" textAnchor="middle" fill="var(--text-primary)" fontSize="11">Y10</text>

            <path d="M306 46 Q210 14 114 54" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="110,56 120,57 116,48" fill={c('flow')} />
            <text x="228" y="24" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">按贴现率 r 层层打折折回今天</text>
          </g>

          {/* Rate hike impact */}
          <g opacity={o('system')}>
            <rect x="18" y="152" width="322" height="28" rx="6" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="179" y="170" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">央行加息 → 贴现率 r ↑ → 远期大饼估值直接打骨折</text>
          </g>
        </g>
      );

    case 'liquidity-trap':
      return (
        <g>
          {/* Liquidity spectrum */}
          <g opacity={o('core')}>
            <rect x="18" y="20" width="324" height="46" rx="8" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="38" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">流动性光谱（变现顺滑度）</text>
            <text x="72" y="56" textAnchor="middle" fill="var(--text-primary)" fontSize="11">现金 · 秒变现</text>
            <text x="180" y="56" textAnchor="middle" fill={c('core')} fontSize="11">→ 股票 → 房产 →</text>
            <text x="288" y="56" textAnchor="middle" fill="var(--text-primary)" fontSize="11">偏远厂房 · 卡死</text>
          </g>

          {/* Liquidity crunch */}
          <g opacity={o('flow')}>
            <rect x="18" y="84" width="150" height="88" rx="8" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="93" y="106" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">恐慌与枯竭</text>
            <text x="93" y="126" textAnchor="middle" fill="var(--text-primary)" fontSize="11">踩踏抛售抢现金</text>
            <text x="93" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="11">打骨折无人接盘</text>
            <text x="93" y="162" textAnchor="middle" fill={c('flow')} fontSize="10">央行被迫降息放水</text>

            <path d="M168 128 H188" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '4 3' : 'none'} />
            <polygon points="192,128 184,123 184,133" fill={c('flow')} />
          </g>

          {/* Liquidity trap */}
          <g opacity={o('system')}>
            <rect x="194" y="84" width="148" height="88" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="268" y="106" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">流动性陷阱</text>
            <text x="268" y="126" textAnchor="middle" fill="var(--text-primary)" fontSize="11">利率跌到地板≈0</text>
            <text x="268" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="11">死攥现金不花不借</text>
            <text x="268" y="162" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">货币失效 → 靠财政</text>
          </g>
        </g>
      );

    case 'leverage-liquidation':
      return (
        <g>
          {/* Leverage Fulcrum */}
          <g opacity={o('core')}>
            <line x1="20" y1="108" x2="116" y2="80" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="54,100 44,126 64,126" fill={c('core')} fillOpacity="0.25" stroke={c('core')} strokeWidth="1.5" />
            <rect x="20" y="78" width="24" height="24" rx="4" fill={c('core')} fillOpacity="0.7" />
            <rect x="78" y="42" width="38" height="38" rx="5" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth="1.6" />
            <text x="68" y="28" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">10× 杠杆撬动</text>
            <text x="32" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="10">本金10%</text>
            <text x="96" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="10">总仓100%</text>
            <text x="68" y="164" textAnchor="middle" fill={c('core')} fontSize="10">涨10% → 本金翻倍</text>
          </g>

          {/* Margin call / Liquidation line */}
          <g opacity={o('flow')}>
            <rect x="134" y="34" width="104" height="126" rx="8" fill="none" stroke={c('flow')} strokeWidth="1.4" />
            <text x="186" y="54" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">跌穿警戒线</text>
            <line x1="142" y1="102" x2="230" y2="102" stroke={c('flow')} strokeWidth="2" strokeDasharray="4 3" />
            <path d="M186 64 V134" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="186,140 180,130 192,130" fill={c('flow')} />
            <text x="186" y="96" textAnchor="middle" fill={c('flow')} fontSize="10">强平线 (-10%)</text>
            <text x="186" y="152" textAnchor="middle" fill="var(--text-primary)" fontSize="10">强制贱卖 · 爆仓</text>
          </g>

          {/* Domino cascade */}
          <g opacity={o('system')}>
            <rect x="252" y="34" width="94" height="126" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="299" y="56" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">连环踩踏</text>
            <rect x="268" y="70" width="14" height="36" rx="3" fill={c('system')} fillOpacity="0.35" transform="rotate(14 275 88)" />
            <rect x="292" y="74" width="14" height="36" rx="3" fill={c('system')} fillOpacity="0.55" transform="rotate(24 299 92)" />
            <rect x="316" y="80" width="14" height="36" rx="3" fill={c('system')} fillOpacity="0.8" transform="rotate(34 323 98)" />
            <text x="299" y="134" textAnchor="middle" fill="var(--text-primary)" fontSize="10">强平砸低价格</text>
            <text x="299" y="150" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">引爆下一批杠杆</text>
          </g>
        </g>
      );

    case 'short-hedge':
      return (
        <g>
          {/* Short selling 3 steps */}
          <g opacity={o('core')}>
            <rect x="18" y="24" width="90" height="54" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="63" y="45" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">1. 借货高卖</text>
            <text x="63" y="64" textAnchor="middle" fill="var(--text-primary)" fontSize="11">100元卖出</text>

            <path d="M108 51 H130" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="134,51 126,46 126,56" fill={c('core')} />

            <rect x="136" y="24" width="90" height="54" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="181" y="45" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">2. 跌后低买</text>
            <text x="181" y="64" textAnchor="middle" fill="var(--text-primary)" fontSize="11">60元买回</text>

            <path d="M226 51 H248" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="252,51 244,46 244,56" fill={c('core')} />

            <rect x="254" y="24" width="90" height="54" rx="8" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth={w('core')} />
            <text x="299" y="45" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">3. 还货赚差</text>
            <text x="299" y="64" textAnchor="middle" fill="var(--text-primary)" fontSize="11">净赚 +40元</text>
          </g>

          {/* Naked short squeeze risk */}
          <g opacity={o('flow')}>
            <rect x="18" y="102" width="152" height="72" rx="8" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <text x="94" y="124" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">裸做空风险</text>
            <text x="94" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="11">上涨理论无上限</text>
            <text x="94" y="162" textAnchor="middle" fill={c('flow')} fontSize="10">极易遭逼空轧爆</text>
          </g>

          {/* Hedging balance */}
          <g opacity={o('system')}>
            <rect x="190" y="102" width="154" height="72" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="267" y="124" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">多空对冲（买保险）</text>
            <text x="267" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="11">做多优股 + 做空大盘</text>
            <text x="267" y="162" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">抵消暴跌 · 锁死敞口</text>
          </g>
        </g>
      );

    case 'externality-failure':
      return (
        <g>
          {/* Negative Externality */}
          <g opacity={o('core')}>
            <rect x="18" y="20" width="154" height="78" rx="8" fill={c('core')} fillOpacity="0.13" stroke={c('core')} strokeWidth={w('core')} />
            <text x="95" y="42" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">负外部性（工厂排污）</text>
            <text x="95" y="63" textAnchor="middle" fill="var(--text-primary)" fontSize="11">私人赚走全部利润</text>
            <text x="95" y="82" textAnchor="middle" fill={c('core')} fontSize="11">下游全村兜底买单</text>
          </g>

          {/* Positive Externality */}
          <g opacity={o('flow')}>
            <rect x="188" y="20" width="154" height="78" rx="8" fill={c('flow')} fillOpacity="0.13" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="265" y="42" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">正外部性（接种疫苗）</text>
            <text x="265" y="63" textAnchor="middle" fill="var(--text-primary)" fontSize="11">私人掏钱承担成本</text>
            <text x="265" y="82" textAnchor="middle" fill={c('flow')} fontSize="11">全小区免费搭便车</text>
          </g>

          {/* Market Failure & Internalization */}
          <g opacity={o('system')}>
            <path d="M95 98 V116 M265 98 V116" stroke={c('system')} strokeWidth="1.6" strokeDasharray="3 3" />
            <rect x="18" y="116" width="324" height="60" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="138" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">市场失灵：坏事干过头 · 好事没人干</text>
            <text x="180" y="160" textAnchor="middle" fill="var(--text-primary)" fontSize="11">纠偏手段：征排污税 · 发补贴 · 明晰产权（外部账内部化）</text>
          </g>
        </g>
      );

    case 'minsky-cycle':
      return (
        <g>
          {/* Baseline */}
          <line x1="20" y1="146" x2="342" y2="146" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="4 4" />

          {/* Boom climb */}
          <g opacity={o('core')}>
            <path d="M24 134 C72 130 112 106 154 78 C178 62 198 44 214 36" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="64" cy="126" r="3.5" fill={c('core')} />
            <text x="64" y="114" textAnchor="middle" fill="var(--text-primary)" fontSize="10">复苏稳健</text>
            <circle cx="136" cy="88" r="3.5" fill={c('core')} />
            <text x="122" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="10">过热加杠杆</text>
            <text x="166" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">狂欢·庞氏融资</text>
          </g>

          {/* Minsky Moment Cliff */}
          <g opacity={o('flow')}>
            <path d="M214 36 L252 142" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <circle cx="214" cy="36" r="5.5" fill={c('flow')} />
            <text x="282" y="42" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">明斯基时刻</text>
            <text x="286" y="60" textAnchor="middle" fill="var(--text-primary)" fontSize="10">信用断链</text>
            <text x="286" y="75" textAnchor="middle" fill="var(--text-primary)" fontSize="10">资产断崖暴跌</text>
          </g>

          {/* Clearing & Restart */}
          <g opacity={o('system')}>
            <path d="M252 142 Q292 142 336 116" fill="none" stroke={c('system')} strokeWidth={w('system')} />
            <text x="304" y="138" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">出清重启</text>
            <rect x="20" y="158" width="322" height="24" rx="6" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth="1.2" />
            <text x="181" y="174" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">长期稳定孕育疯狂杠杆 → 反转引爆全系统雪崩</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
