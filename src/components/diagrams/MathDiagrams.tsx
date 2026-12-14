import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function MathDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'math-function-mapping':
      return (
        <g>
          {/* Domain & Codomain */}
          <g opacity={o('core')}>
            <ellipse cx="86" cy="86" rx="46" ry="52" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="86" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">定义域 X</text>
            <circle cx="86" cy="58" r="4.5" fill={c('core')} />
            <text x="66" y="62" textAnchor="end" fill="var(--text-primary)" fontSize="11">x₁</text>
            <circle cx="86" cy="86" r="4.5" fill={c('core')} />
            <text x="66" y="90" textAnchor="end" fill="var(--text-primary)" fontSize="11">x₂</text>
            <circle cx="86" cy="114" r="4.5" fill={c('core')} />
            <text x="66" y="118" textAnchor="end" fill="var(--text-primary)" fontSize="11">x₃</text>

            <ellipse cx="274" cy="86" rx="46" ry="52" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="274" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">值域 Y</text>
            <circle cx="274" cy="68" r="4.5" fill={c('core')} />
            <text x="294" y="72" textAnchor="start" fill="var(--text-primary)" fontSize="11">y₁</text>
            <circle cx="274" cy="108" r="4.5" fill={c('core')} />
            <text x="294" y="112" textAnchor="start" fill="var(--text-primary)" fontSize="11">y₂</text>
          </g>
          {/* Mapping arrows */}
          <g opacity={o('flow')}>
            <path d="M94 58 Q180 48 264 66" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="268,67 258,61 259,72" fill={c('flow')} />
            <path d="M94 86 Q180 82 264 70" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="268,69 258,66 260,76" fill={c('flow')} />
            <path d="M94 114 Q180 116 264 109" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="268,108 258,104 259,114" fill={c('flow')} />
            <rect x="158" y="34" width="44" height="20" rx="4" fill="#0d1320" stroke={c('flow')} strokeWidth="1.2" />
            <text x="180" y="48" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">f(x)</text>
          </g>
          {/* Rule bar */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">多对一合法 · 一对多严禁 · 确定输出规则</text>
          </g>
        </g>
      );

    case 'math-derivative-gradient':
      return (
        <g>
          {/* 1D Derivative tangent */}
          <g opacity={o('core')}>
            <path d="M26 134 H164 M26 134 V32" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <path d="M34 124 Q84 120 114 78 T156 42" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="72" y1="118" x2="146" y2="48" stroke={c('core')} strokeWidth="1.8" strokeDasharray="5 3" />
            <circle cx="109" cy="83" r="4.5" fill={c('core')} />
            <text x="95" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">一维导数：切线斜率</text>
            <text x="64" y="76" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">dy/dx</text>
          </g>
          {/* 2D Gradient on contours */}
          <g opacity={o('flow')}>
            <ellipse cx="268" cy="84" rx="62" ry="42" fill="none" stroke="var(--border)" strokeWidth="1.2" />
            <ellipse cx="268" cy="84" rx="42" ry="28" fill="none" stroke="var(--border)" strokeWidth="1.2" />
            <ellipse cx="268" cy="84" rx="20" ry="13" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth="1.4" />
            <path d="M222 114 L254 92" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="259,88 248,90 254,98" fill={c('flow')} />
            <circle cx="222" cy="114" r="3.5" fill={c('flow')} />
            <text x="268" y="24" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">高维梯度：最陡上坡</text>
            <text x="292" y="114" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">∇f</text>
          </g>
          {/* Optimization bar */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">局部以直代曲 · 沿负梯度下滑寻找最低谷</text>
          </g>
        </g>
      );

    case 'math-integral-accumulation':
      return (
        <g>
          {/* Curve and Riemann bars */}
          <g opacity={o('core')}>
            <path d="M40 132 H324 M40 132 V28" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <rect x="66" y="102" width="24" height="30" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth="1.2" />
            <rect x="92" y="88" width="24" height="44" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth="1.2" />
            <rect x="118" y="72" width="24" height="60" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth="1.2" />
            <rect x="144" y="60" width="24" height="72" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth="1.2" />
            <rect x="170" y="54" width="24" height="78" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth="1.2" />
            <rect x="196" y="62" width="24" height="70" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth="1.2" />
            <rect x="222" y="78" width="24" height="54" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth="1.2" />
            <path d="M52 114 Q146 38 190 52 T270 98" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="164" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">微元切片累加求总面积</text>
          </g>
          {/* Limit flow dx -> 0 */}
          <g opacity={o('flow')}>
            <rect x="266" y="42" width="70" height="42" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="301" y="59" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">Δx → 0</text>
            <text x="301" y="75" textAnchor="middle" fill="var(--text-primary)" fontSize="11">Σ → ∫ f dx</text>
            <path d="M246 72 L262 64" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
          </g>
          {/* Fundamental theorem bar */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">导数切分瞬间 · 积分封账求和 · 互为逆运算</text>
          </g>
        </g>
      );

    case 'math-vector-space':
      return (
        <g>
          {/* Orthogonal basis e1, e2 */}
          <g opacity={o('core')}>
            <line x1="68" y1="132" x2="210" y2="132" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="216,132 206,127 206,137" fill={c('core')} />
            <line x1="68" y1="132" x2="68" y2="34" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="68,28 63,38 73,38" fill={c('core')} />
            <polyline points="68,120 80,120 80,132" fill="none" stroke={c('core')} strokeWidth="1.5" />
            <text x="218" y="136" textAnchor="start" fill={c('core')} fontSize="11" fontWeight="700">e₁</text>
            <text x="54" y="34" textAnchor="end" fill={c('core')} fontSize="11" fontWeight="700">e₂</text>
            <text x="96" y="116" textAnchor="start" fill="var(--text-primary)" fontSize="10">90°</text>
          </g>
          {/* Vector v and orthogonal projections */}
          <g opacity={o('flow')}>
            <line x1="68" y1="132" x2="178" y2="54" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="183,50 172,52 178,61" fill={c('flow')} />
            <line x1="178" y1="54" x2="178" y2="132" stroke={c('flow')} strokeWidth="1.4" strokeDasharray="4 3" />
            <line x1="178" y1="54" x2="68" y2="54" stroke={c('flow')} strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="192" y="54" textAnchor="start" fill={c('flow')} fontSize="12" fontWeight="700">v</text>
            <rect x="242" y="46" width="96" height="62" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth="1.4" />
            <text x="290" y="66" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">正交分解</text>
            <text x="290" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="11">v = a·e₁ + b·e₂</text>
            <text x="290" y="100" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">e₁ · e₂ = 0</text>
          </g>
          {/* System summary */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">线性运算封闭 · 正交基底互不干涉独立投影</text>
          </g>
        </g>
      );

    case 'math-eigenvalue-eigenvector':
      return (
        <g>
          {/* Eigen axis and vector */}
          <g opacity={o('core')}>
            <line x1="36" y1="132" x2="196" y2="132" stroke="var(--border)" strokeWidth="1.2" />
            <line x1="68" y1="142" x2="68" y2="28" stroke="var(--border)" strokeWidth="1.2" />
            <line x1="48" y1="144" x2="192" y2="48" stroke={c('core')} strokeWidth="1.3" strokeDasharray="4 3" />
            <line x1="68" y1="132" x2="122" y2="96" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="127,92 116,94 122,102" fill={c('core')} />
            <text x="108" y="116" textAnchor="start" fill={c('core')} fontSize="11" fontWeight="700">v</text>
            <text x="116" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">特征轴：方向纹丝不动</text>
          </g>
          {/* Scaled eigen vector vs rotated normal vector */}
          <g opacity={o('flow')}>
            <line x1="126" y1="93" x2="176" y2="59" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="182,55 171,57 177,65" fill={c('flow')} />
            <text x="186" y="56" textAnchor="start" fill={c('flow')} fontSize="11" fontWeight="700">λv</text>

            {/* Normal vector gets rotated */}
            <line x1="68" y1="132" x2="90" y2="62" stroke="var(--svg-muted)" strokeWidth="1.5" strokeDasharray="3 3" />
            <line x1="68" y1="132" x2="132" y2="62" stroke={c('flow')} strokeWidth="1.6" />
            <path d="M90 74 Q110 66 122 72" fill="none" stroke={c('flow')} strokeWidth="1.3" />
            <text x="276" y="64" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">矩阵变换 A</text>
            <rect x="224" y="72" width="106" height="46" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth="1.4" />
            <text x="277" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">A·v = λ·v</text>
            <text x="277" y="109" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">普通向量会被拧歪</text>
          </g>
          {/* System summary */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">提取矩阵主骨架 · 主成分降维与共振分析核心</text>
          </g>
        </g>
      );

    case 'math-bayesian-update':
      return (
        <g>
          {/* Prior belief */}
          <g opacity={o('core')}>
            <rect x="24" y="46" width="84" height="72" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="66" y="68" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">先验信念</text>
            <text x="66" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11">P(H)</text>
            <text x="66" y="106" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">旧底牌判断</text>
          </g>
          {/* Evidence likelihood update */}
          <g opacity={o('flow')}>
            <path d="M112 82 H138" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="142,82 134,77 134,87" fill={c('flow')} />
            <rect x="144" y="42" width="76" height="80" rx="8" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="182" y="64" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">新证据校正</text>
            <text x="182" y="85" textAnchor="middle" fill="var(--text-primary)" fontSize="11">P(E | H)</text>
            <line x1="158" y1="92" x2="206" y2="92" stroke={c('flow')} strokeWidth="1.2" />
            <text x="182" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="11">P(E)</text>
            <path d="M224 82 H248" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="252,82 244,77 244,87" fill={c('flow')} />
          </g>
          {/* Posterior belief */}
          <g opacity={o('system')}>
            <rect x="254" y="46" width="84" height="72" rx="8" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth={w('system')} />
            <text x="296" y="68" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">后验概率</text>
            <text x="296" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11">P(H | E)</text>
            <text x="296" y="106" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">迭代新起点</text>
            <path d="M296 122 C296 142 66 142 66 124" fill="none" stroke={c('system')} strokeWidth="1.4" strokeDasharray="4 3" />
            <polygon points="66,120 61,128 71,128" fill={c('system')} />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">后验变下一轮先验 · 证据越硬修正越猛</text>
          </g>
        </g>
      );

    case 'math-normal-fat-tail':
      return (
        <g>
          {/* Normal bell curve */}
          <g opacity={o('core')}>
            <line x1="28" y1="132" x2="332" y2="132" stroke="var(--border)" strokeWidth="1.4" />
            <line x1="180" y1="132" x2="180" y2="28" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="3 3" />
            <path d="M40 131 C110 131 140 36 180 36 C220 36 250 131 320 131" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">正态钟形（温和收敛）</text>
          </g>
          {/* Fat tail curve */}
          <g opacity={o('flow')}>
            <path d="M36 118 C94 114 142 74 180 68 C218 74 266 114 324 118" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <path d="M262 110 C286 114 306 117 324 118 L324 132 L262 132 Z" fill={c('flow')} fillOpacity="0.28" />
            <path d="M36 118 C54 117 74 114 98 110 L98 132 L36 132 Z" fill={c('flow')} fillOpacity="0.28" />
            <text x="76" y="96" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">肥厚左尾</text>
            <text x="284" y="96" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">肥厚右尾</text>
          </g>
          {/* Risk warning bar */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">正态尾巴骤降 · 厚尾极端黑天鹅频发掀桌</text>
          </g>
        </g>
      );

    case 'math-markov-chain':
      return (
        <g>
          {/* State nodes */}
          <g opacity={o('core')}>
            <circle cx="180" cy="48" r="22" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="52" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">S₁</text>

            <circle cx="88" cy="116" r="22" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="88" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">S₂</text>

            <circle cx="272" cy="116" r="22" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="272" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">S₃</text>
          </g>
          {/* Transition probability edges */}
          <g opacity={o('flow')}>
            <path d="M162 60 Q124 72 104 96" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="101,100 103,90 110,96" fill={c('flow')} />
            <text x="116" y="70" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">0.7</text>

            <path d="M200 58 Q238 70 256 96" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="259,100 250,96 257,90" fill={c('flow')} />
            <text x="244" y="70" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">0.3</text>

            <path d="M112 116 H244" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="249,116 240,111 240,121" fill={c('flow')} />
            <text x="180" y="108" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">0.6</text>

            <path d="M250 126 Q180 144 114 126" fill="none" stroke={c('flow')} strokeWidth="1.5" strokeDasharray="4 3" />
            <polygon points="109,125 118,122 116,131" fill={c('flow')} />
            <text x="180" y="144" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">0.4</text>
          </g>
          {/* Steady state bar */}
          <g opacity={o('system')}>
            <rect x="34" y="156" width="292" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">无记忆跳转 · 长期演化收敛至稳态分布 π</text>
          </g>
        </g>
      );

    case 'math-group-symmetry':
      return (
        <g>
          {/* Symmetric triangle */}
          <g opacity={o('core')}>
            <polygon points="106,36 52,126 160,126" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="106" y1="30" x2="106" y2="132" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="3 3" />
            <circle cx="106" cy="94" r="3.5" fill={c('core')} />
            <text x="106" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">保形对称操作</text>
            <text x="116" y="42" textAnchor="start" fill="var(--text-primary)" fontSize="10">A</text>
            <text x="44" y="130" textAnchor="end" fill="var(--text-primary)" fontSize="10">B</text>
            <text x="168" y="130" textAnchor="start" fill="var(--text-primary)" fontSize="10">C</text>
          </g>
          {/* Group operations cycle */}
          <g opacity={o('flow')}>
            <path d="M126 84 A22 22 0 1 1 88 84" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="86,80 83,90 93,86" fill={c('flow')} />
            <rect x="90" y="103" width="32" height="14" rx="3" fill="#0d1320" />
            <text x="106" y="114" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">120°</text>

            <rect x="200" y="40" width="136" height="86" rx="8" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="268" y="60" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">群公理四铁律</text>
            <text x="268" y="78" textAnchor="middle" fill="var(--text-primary)" fontSize="10">1. 封闭性：a∘b ∈ G</text>
            <text x="268" y="94" textAnchor="middle" fill="var(--text-primary)" fontSize="10">2. 结合律 · 3. 单位元 e</text>
            <text x="268" y="110" textAnchor="middle" fill="var(--text-primary)" fontSize="10">4. 可逆元：a∘a⁻¹ = e</text>
          </g>
          {/* System summary */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">对称即变换下的不变性 · 物理守恒律的代数根基</text>
          </g>
        </g>
      );

    case 'math-topological-homeomorphism':
      return (
        <g>
          {/* Torus / Donut */}
          <g opacity={o('core')}>
            <ellipse cx="86" cy="86" rx="50" ry="34" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <ellipse cx="86" cy="86" rx="18" ry="10" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="86" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">甜甜圈（1个洞）</text>
            <text x="86" y="138" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">亏格 g = 1</text>
          </g>
          {/* Continuous deformation arrow */}
          <g opacity={o('flow')}>
            <path d="M144 86 H204" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="210,86 200,81 200,91" fill={c('flow')} />
            <polygon points="140,86 150,81 150,91" fill={c('flow')} />
            <text x="175" y="72" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">≃</text>
            <text x="175" y="106" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">连续揉捏</text>
          </g>
          {/* Coffee mug */}
          <g opacity={o('system')}>
            <rect x="224" y="54" width="54" height="64" rx="8" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth={w('system')} />
            <ellipse cx="251" cy="56" rx="27" ry="7" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <path d="M278 68 C310 68 310 104 278 104" fill="none" stroke={c('system')} strokeWidth={w('system') + 1.5} />
            <text x="266" y="34" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">马克杯（1个洞）</text>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">不撕裂不戳洞不粘连 · 连通性与孔洞数守恒</text>
          </g>
        </g>
      );

    case 'math-manifold-curvature':
      return (
        <g>
          {/* Curved sphere with geodesic triangle */}
          <g opacity={o('core')}>
            <circle cx="112" cy="86" r="50" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <ellipse cx="112" cy="86" rx="50" ry="18" fill="none" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="3 3" />
            <ellipse cx="112" cy="86" rx="18" ry="50" fill="none" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="3 3" />
            {/* Geodesic triangle on sphere */}
            <path d="M112 44 Q138 66 144 92 Q112 102 82 90 Q88 66 112 44 Z" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth="1.8" />
            <text x="112" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">整体弯曲：Σ内角 &gt; 180°</text>
          </g>
          {/* Local flat Euclidean patch */}
          <g opacity={o('flow')}>
            <rect x="128" y="66" width="14" height="14" fill="none" stroke={c('flow')} strokeWidth="1.8" />
            <path d="M142 66 L220 44" fill="none" stroke={c('flow')} strokeWidth="1.3" strokeDasharray="4 3" />
            <path d="M142 80 L220 116" fill="none" stroke={c('flow')} strokeWidth="1.3" strokeDasharray="4 3" />
            <polygon points="222,46 318,46 334,116 238,116" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <line x1="254" y1="46" x2="270" y2="116" stroke="var(--border)" strokeWidth="1" />
            <line x1="286" y1="46" x2="302" y2="116" stroke="var(--border)" strokeWidth="1" />
            <line x1="230" y1="81" x2="326" y2="81" stroke="var(--border)" strokeWidth="1" />
            <text x="278" y="34" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">局部平直坐标片 R²</text>
            <text x="282" y="134" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">光滑拼接可做微积分</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">局部欧氏 · 整体非欧 · 广义相对论与高维流形</text>
          </g>
        </g>
      );

    case 'math-godel-incompleteness':
      return (
        <g>
          {/* Outer realm: All true statements */}
          <g opacity={o('system')}>
            <rect x="26" y="26" width="308" height="114" rx="12" fill={c('system')} fillOpacity="0.08" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 3" />
            <text x="180" y="44" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">全部数学真命题（真理边界）</text>
          </g>
          {/* Inner realm: Provable within axioms */}
          <g opacity={o('core')}>
            <rect x="44" y="56" width="144" height="70" rx="8" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="116" y="82" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">公理可证命题</text>
            <text x="116" y="102" textAnchor="middle" fill="var(--text-primary)" fontSize="10">一致的形式系统 S</text>
          </g>
          {/* Self-referential Gödel sentence G */}
          <g opacity={o('flow')}>
            <rect x="210" y="56" width="108" height="70" rx="8" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="264" y="78" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">哥德尔句 G</text>
            <text x="264" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">“G 在 S 中不可证”</text>
            <text x="264" y="114" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">真 · 但证不到</text>
            <path d="M210 91 H194" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '4 3' : 'none'} />
            <line x1="192" y1="84" x2="202" y2="98" stroke={c('flow')} strokeWidth="2" />
          </g>
          {/* Bottom bar */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">一致性与完备性不可兼得 · 系统无法自证清白</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
