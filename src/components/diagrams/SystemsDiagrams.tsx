import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function SystemsDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'sys-stock-flow':
      return (
        <g>
          {/* Stock tank */}
          <g opacity={o('core')}>
            <rect x="128" y="54" width="104" height="86" rx="8" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="132" y="88" width="96" height="48" rx="4" fill={c('core')} fillOpacity="0.22" />
            <text x="180" y="42" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">存量（浴缸水位）</text>
            <text x="180" y="116" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">积累与惯性</text>
          </g>
          {/* Inflow & Outflow */}
          <g opacity={o('flow')}>
            <path d="M24 78 H118" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="124,78 114,72 114,84" fill={c('flow')} />
            <polygon points="62,70 78,86 78,70 62,86" fill="none" stroke={c('flow')} strokeWidth="1.6" />
            <text x="70" y="60" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">进水流量 (+)</text>

            <path d="M234 116 H328" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="336,116 326,110 326,122" fill={c('flow')} />
            <polygon points="276,108 292,124 292,108 276,124" fill="none" stroke={c('flow')} strokeWidth="1.6" />
            <text x="284" y="98" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">出水流量 (-)</text>
          </g>
          {/* System balance bar */}
          <g opacity={o('system')}>
            <rect x="44" y="152" width="272" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">进 &gt; 出：水位涨 · 进 &lt; 出：水位降 · 关阀仍有余量</text>
          </g>
        </g>
      );

    case 'sys-positive-feedback':
      return (
        <g>
          {/* Reinforcing loop */}
          <g opacity={o('core')}>
            <path d="M76 82 A44 44 0 0 1 156 82" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="158,86 150,76 162,76" fill={c('core')} />
            <path d="M156 106 A44 44 0 0 1 76 106" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="74,102 82,112 70,112" fill={c('core')} />
            <text x="116" y="92" textAnchor="middle" fill={c('core')} fontSize="18" fontWeight="800">+R</text>
            <text x="116" y="109" textAnchor="middle" fill="var(--text-primary)" fontSize="11">增强回路</text>
            <text x="116" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="600">原因放大结果</text>
            <text x="116" y="164" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="600">结果再喂大原因</text>
          </g>
          {/* Exponential curve */}
          <g opacity={o('flow')}>
            <path d="M198 150 H338 M198 150 V34" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <path d="M204 146 Q266 144 294 110 T328 46" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="330,42 321,49 332,53" fill={c('flow')} />
            <text x="262" y="84" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">滚雪球指数狂飙</text>
          </g>
          {/* Ceiling limit */}
          <g opacity={o('system')}>
            <line x1="198" y1="44" x2="340" y2="44" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 4" />
            <circle cx="328" cy="44" r="5" fill={c('system')} />
            <text x="268" y="28" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">资源天花板 / 临界点</text>
          </g>
        </g>
      );

    case 'sys-negative-feedback':
      return (
        <g>
          {/* Balancing loop */}
          <g opacity={o('core')}>
            <path d="M64 84 A42 42 0 0 1 144 84" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="146,88 138,78 150,78" fill={c('core')} />
            <path d="M144 108 A42 42 0 0 1 64 108" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="62,104 70,114 58,114" fill={c('core')} />
            <text x="104" y="94" textAnchor="middle" fill={c('core')} fontSize="18" fontWeight="800">-B</text>
            <text x="104" y="111" textAnchor="middle" fill="var(--text-primary)" fontSize="11">调节回路</text>
            <text x="104" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="600">偏离即反向纠偏</text>
          </g>
          {/* Damped wave returning to target */}
          <g opacity={o('flow')}>
            <line x1="184" y1="92" x2="342" y2="92" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M188 46 Q208 148 228 92 Q246 58 264 92 Q280 112 296 92 Q310 82 324 92 H340" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <text x="264" y="36" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">拉偏多少就往回拽多少</text>
            <text x="322" y="84" textAnchor="middle" fill={c('flow')} fontSize="10">目标线</text>
          </g>
          {/* System stabilizer */}
          <g opacity={o('system')}>
            <rect x="184" y="148" width="156" height="28" rx="6" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="262" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">稳态守门员（恒温器）</text>
          </g>
        </g>
      );

    case 'sys-boundary-blackbox':
      return (
        <g>
          {/* Boundary & Blackbox */}
          <g opacity={o('core')}>
            <rect x="98" y="24" width="164" height="118" rx="14" fill="none" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="6 4" />
            <text x="180" y="43" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">系统边界（圈内）</text>
            <rect x="130" y="58" width="100" height="62" rx="8" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="700">黑箱</text>
            <text x="180" y="106" textAnchor="middle" fill={c('core')} fontSize="10">内部细节暂不纠结</text>
          </g>
          {/* Inputs & Outputs */}
          <g opacity={o('flow')}>
            <path d="M22 76 H122 M22 102 H122" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="128,76 118,71 118,81" fill={c('flow')} />
            <polygon points="128,102 118,97 118,107" fill={c('flow')} />
            <text x="56" y="64" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">输入 Input</text>

            <path d="M232 76 H330 M232 102 H330" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="336,76 326,71 326,81" fill={c('flow')} />
            <polygon points="336,102 326,97 326,107" fill={c('flow')} />
            <text x="300" y="64" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">输出 Output</text>
          </g>
          {/* External environment / spillover */}
          <g opacity={o('system')}>
            <path d="M208 120 Q230 148 272 150" fill="none" stroke={c('system')} strokeWidth="1.8" strokeDasharray="4 3" />
            <polygon points="278,150 268,145 268,155" fill={c('system')} />
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">外部环境：圈画太小，副作用会外溢到边界外</text>
          </g>
        </g>
      );

    case 'sys-delay-oscillation':
      return (
        <g>
          {/* Action -> Delay -> Result */}
          <g opacity={o('core')}>
            <rect x="24" y="28" width="82" height="34" rx="6" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="65" y="49" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">猛拧阀门</text>

            <path d="M106 45 H134" fill="none" stroke={c('core')} strokeWidth="1.8" />
            <polygon points="139,45 131,40 131,50" fill={c('core')} />

            <rect x="140" y="24" width="80" height="42" rx="6" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="174" y1="30" x2="174" y2="44" stroke={c('core')} strokeWidth="2.2" />
            <line x1="186" y1="30" x2="186" y2="44" stroke={c('core')} strokeWidth="2.2" />
            <text x="180" y="59" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">延迟 τ</text>

            <path d="M220 45 H248" fill="none" stroke={c('core')} strokeWidth="1.8" />
            <polygon points="253,45 245,40 245,50" fill={c('core')} />

            <rect x="254" y="28" width="82" height="34" rx="6" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="295" y="49" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">水温滞后</text>
          </g>
          {/* Oscillation wave */}
          <g opacity={o('flow')}>
            <line x1="28" y1="122" x2="332" y2="122" stroke="var(--border)" strokeWidth="1.4" strokeDasharray="4 4" />
            <path d="M32 122 Q64 78 96 122 T160 122 T224 122 T288 122 T332 122" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <text x="64" y="92" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">过热烫脚</text>
            <text x="128" y="156" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">过冷打颤</text>
            <text x="256" y="92" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">来回狂甩</text>
          </g>
          {/* System lesson */}
          <g opacity={o('system')}>
            <text x="180" y="178" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">负反馈 + 长延迟 = 剧烈振荡（先稳住别乱加码）</text>
          </g>
        </g>
      );

    case 'sys-emergence':
      return (
        <g>
          {/* Simple local units */}
          <g opacity={o('core')}>
            <circle cx="52" cy="68" r="8" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="90" cy="56" r="8" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="104" cy="96" r="8" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="64" cy="116" r="8" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="40" cy="96" r="8" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <text x="72" y="32" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">简单个体</text>
            <text x="72" y="148" textAnchor="middle" fill={c('core')} fontSize="11">各自只有局部规则</text>
          </g>
          {/* Interaction bridge */}
          <g opacity={o('flow')}>
            <path d="M124 88 H186" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="192,88 182,82 182,94" fill={c('flow')} />
            <text x="156" y="74" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">海量交互</text>
            <text x="156" y="108" textAnchor="middle" fill={c('flow')} fontSize="10">连接规则</text>
          </g>
          {/* Emergent macro structure */}
          <g opacity={o('system')}>
            <circle cx="268" cy="88" r="46" fill={c('system')} fillOpacity="0.08" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 3" />
            <polygon points="268,52 300,70 300,106 268,124 236,106 236,70" fill="none" stroke={c('system')} strokeWidth="1.8" />
            <line x1="268" y1="52" x2="268" y2="124" stroke={c('system')} strokeWidth="1.2" opacity="0.65" />
            <line x1="236" y1="70" x2="300" y2="106" stroke={c('system')} strokeWidth="1.2" opacity="0.65" />
            <line x1="300" y1="70" x2="236" y2="106" stroke={c('system')} strokeWidth="1.2" opacity="0.65" />
            <circle cx="268" cy="88" r="7" fill={c('system')} />
            <text x="268" y="30" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">涌现高阶特性</text>
            <text x="268" y="156" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">整体 &gt; 部分之和</text>
          </g>
        </g>
      );

    case 'sys-tipping-point':
      return (
        <g>
          {/* Potential well & crest */}
          <g opacity={o('core')}>
            <path d="M24 114 Q70 150 112 110 T178 66 T248 128 Q290 162 336 116" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="178" cy="56" r="8" fill={c('core')} />
            <line x1="178" y1="68" x2="178" y2="144" stroke={c('core')} strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="178" y="30" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">临界点（最后一根稻草）</text>
          </g>
          {/* Phase transition cascade */}
          <g opacity={o('flow')}>
            <path d="M116 94 Q146 48 166 52" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <polygon points="169,53 160,46 159,57" fill={c('flow')} />
            <path d="M192 58 Q228 74 260 120" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="264,125 262,114 253,120" fill={c('flow')} />
            <text x="264" y="68" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">跨线相变滑落</text>
          </g>
          {/* Old vs New state */}
          <g opacity={o('system')}>
            <rect x="26" y="148" width="112" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth="1.4" />
            <text x="82" y="165" textAnchor="middle" fill={c('system')} fontSize="11">旧稳态（量变潜伏）</text>

            <rect x="220" y="148" width="118" height="26" rx="6" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth={w('system')} />
            <text x="279" y="165" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">新稳态（难原路回退）</text>
          </g>
        </g>
      );

    case 'sys-dissipative-entropy':
      return (
        <g>
          {/* Ordered open core */}
          <g opacity={o('core')}>
            <rect x="132" y="54" width="96" height="80" rx="10" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            {[154, 180, 206].map((x) =>
              [74, 94, 114].map((y) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill={c('core')} />
              ))
            )}
            <text x="180" y="40" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">耗散结构（局部有序）</text>
          </g>
          {/* Energy in & Waste out */}
          <g opacity={o('flow')}>
            <path d="M22 94 H122" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="128,94 118,88 118,100" fill={c('flow')} />
            <text x="72" y="78" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">吸进低熵能量</text>

            <path d="M234 94 H330" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="336,94 326,88 326,100" fill={c('flow')} />
            <text x="286" y="78" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">排出高熵混乱</text>
          </g>
          {/* Open vs Closed rule */}
          <g opacity={o('system')}>
            <rect x="38" y="150" width="284" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="167" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">封闭必熵增腐朽 · 持续开放换能才能保住秩序</text>
          </g>
        </g>
      );

    case 'sys-robustness-resilience':
      return (
        <g>
          {/* Robustness: rigid wall */}
          <g opacity={o('core')}>
            <rect x="46" y="58" width="76" height="66" rx="4" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="46" y1="58" x2="122" y2="124" stroke={c('core')} strokeWidth="1.2" opacity="0.6" />
            <line x1="122" y1="58" x2="46" y2="124" stroke={c('core')} strokeWidth="1.2" opacity="0.6" />
            <path d="M16 91 H38" fill="none" stroke={c('core')} strokeWidth="2.2" />
            <polygon points="44,91 35,86 35,96" fill={c('core')} />
            <text x="84" y="42" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">鲁棒性（硬碉堡）</text>
            <text x="84" y="144" textAnchor="middle" fill={c('core')} fontSize="11">小冲击纹丝不动</text>
          </g>
          {/* Resilience: bending bamboo */}
          <g opacity={o('flow')}>
            <path d="M198 88 H228" fill="none" stroke={c('flow')} strokeWidth="2.2" />
            <polygon points="234,88 225,83 225,93" fill={c('flow')} />
            <path d="M244 128 Q264 90 296 66" fill="none" stroke={c('flow')} strokeWidth="1.8" strokeDasharray="4 3" />
            <path d="M244 128 Q242 90 244 52" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <path d="M288 64 Q270 46 252 52" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="247,54 257,48 255,58" fill={c('flow')} />
            <text x="266" y="40" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">韧性（弯腰回弹）</text>
            <text x="266" y="144" textAnchor="middle" fill={c('flow')} fontSize="11">变形缓冲后自愈复原</text>
          </g>
          {/* Combined principle */}
          <g opacity={o('system')}>
            <line x1="164" y1="42" x2="164" y2="144" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="4 4" />
            <text x="180" y="174" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">硬盾抗小震，软韧扛大劫 · 纯刚性遇超标冲击易脆断</text>
          </g>
        </g>
      );

    case 'sys-antifragility':
      return (
        <g>
          {/* Axes + Fragile & Resilient baselines */}
          <g opacity={o('core')}>
            <path d="M46 144 H326 M46 144 V28" fill="none" stroke="var(--border)" strokeWidth="1.5" />
            <text x="320" y="158" textAnchor="end" fill="var(--svg-muted)" fontSize="10">波动 / 冲击 →</text>
            <text x="42" y="34" textAnchor="end" fill="var(--svg-muted)" fontSize="10">收益</text>
            <path d="M54 104 Q174 108 312 138" fill="none" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="4 3" />
            <text x="286" y="132" textAnchor="middle" fill={c('core')} fontSize="11">脆弱（怕摔）</text>
            <line x1="54" y1="104" x2="312" y2="104" stroke={c('core')} strokeWidth="1.6" />
            <text x="286" y="96" textAnchor="middle" fill={c('core')} fontSize="11">韧性（摔不坏）</text>
          </g>
          {/* Antifragile convex curve */}
          <g opacity={o('flow')}>
            <path d="M54 104 Q194 98 308 36" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="313,33 302,34 307,43" fill={c('flow')} />
            <text x="218" y="54" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">反脆弱（越折腾越强）</text>
          </g>
          {/* Barbell strategy */}
          <g opacity={o('system')}>
            <rect x="44" y="160" width="276" height="24" rx="6" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="182" y="176" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">杠铃策略：九成绝对稳妥 + 一成小额高频试错</text>
          </g>
        </g>
      );

    case 'sys-leverage-points':
      return (
        <g>
          {/* Lever + System mass + Fulcrum */}
          <g opacity={o('core')}>
            <polygon points="146,154 166,120 186,154" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} strokeLinejoin="round" />
            <line x1="42" y1="142" x2="318" y2="90" stroke={c('core')} strokeWidth={w('core')} strokeLinecap="round" />
            <rect x="38" y="96" width="60" height="40" rx="6" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="68" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">复杂系统</text>
            <text x="166" y="170" textAnchor="middle" fill={c('core')} fontSize="11">支点</text>
          </g>
          {/* Low vs High leverage forces */}
          <g opacity={o('flow')}>
            <path d="M214 78 V104" fill="none" stroke="var(--svg-muted)" strokeWidth="1.8" />
            <polygon points="214,109 209,100 219,100" fill="var(--svg-muted)" />
            <text x="214" y="72" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">调参数（费力）</text>

            <path d="M294 38 V84" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 3' : 'none'} />
            <polygon points="294,90 288,79 300,79" fill={c('flow')} />
            <text x="286" y="30" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">改规则/目标（省力）</text>
          </g>
          {/* Leverage ladder */}
          <g opacity={o('system')}>
            <rect x="14" y="18" width="176" height="44" rx="8" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="102" y="36" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">杠杆阶梯（由低到高）</text>
            <text x="102" y="53" textAnchor="middle" fill="var(--text-primary)" fontSize="10">参数 → 信息流 → 规则 → 目标</text>
          </g>
        </g>
      );

    case 'sys-power-law-network':
      return (
        <g>
          {/* Power-law curve */}
          <g opacity={o('core')}>
            <path d="M24 144 H154 M24 144 V36" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <path d="M30 44 Q38 130 148 140" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="90" y="28" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">幂律分布（极度不均）</text>
            <text x="82" y="66" textAnchor="middle" fill={c('core')} fontSize="10">极少数头部</text>
            <text x="118" y="130" textAnchor="middle" fill={c('core')} fontSize="10">长尾多数</text>
          </g>
          {/* Scale-free hub network */}
          <g opacity={o('flow')}>
            <text x="266" y="28" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">无标度网络（超级枢纽）</text>
            {/* Spokes from Hub 1 (240, 76) */}
            <g stroke={c('flow')} strokeWidth="1.5" className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'}>
              <line x1="240" y1="76" x2="296" y2="112" />
              <line x1="240" y1="76" x2="202" y2="54" />
              <line x1="240" y1="76" x2="198" y2="96" />
              <line x1="240" y1="76" x2="232" y2="124" />
              <line x1="240" y1="76" x2="274" y2="48" />
              {/* Spokes from Hub 2 (296, 112) */}
              <line x1="296" y1="112" x2="332" y2="86" />
              <line x1="296" y1="112" x2="332" y2="136" />
              <line x1="296" y1="112" x2="272" y2="142" />
            </g>
            {/* Satellites */}
            {[
              [202, 54],
              [198, 96],
              [232, 124],
              [274, 48],
              [332, 86],
              [332, 136],
              [272, 142],
            ].map(([cx, cy]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" fill="var(--svg-muted)" />
            ))}
            {/* Hubs */}
            <circle cx="240" cy="76" r="13" fill={c('flow')} fillOpacity="0.25" stroke={c('flow')} strokeWidth={w('flow')} />
            <circle cx="296" cy="112" r="9" fill={c('flow')} fillOpacity="0.25" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="240" y="80" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">枢纽</text>
          </g>
          {/* Vulnerability summary */}
          <g opacity={o('system')}>
            <rect x="34" y="156" width="292" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">随机坏小节点毫发无伤 · 精准敲掉枢纽全网瘫痪</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
