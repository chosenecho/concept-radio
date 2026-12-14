import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function MechanicsDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'mech-stress-strain':
      return (
        <g>
          {/* Core: Stress = F / A */}
          <g opacity={o('core')}>
            <text x="180" y="26" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              应力 σ = F / A（单位面积分摊的内力）
            </text>
            {/* Left force arrow */}
            <path d="M62 64 H26" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="22,64 32,58 32,70" fill={c('core')} />
            <text x="42" y="52" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">F</text>
            {/* Right force arrow */}
            <path d="M298 64 H334" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="338,64 328,58 328,70" fill={c('core')} />
            <text x="318" y="52" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">F</text>
            {/* Bar & cross-section */}
            <rect x="64" y="48" width="232" height="32" rx="4" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <ellipse cx="180" cy="64" rx="7" ry="16" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth="1.8" />
            <text x="180" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">横截面积 A</text>
          </g>

          {/* Flow: Strain = ΔL / L */}
          <g opacity={o('flow')}>
            {/* Original length dashed outline */}
            <rect x="64" y="108" width="200" height="22" rx="3" fill="none" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="4 3" />
            {/* Stretched bar */}
            <rect x="64" y="111" width="236" height="16" rx="3" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth={w('flow')} />
            {/* Delta L highlight */}
            <rect x="264" y="111" width="36" height="16" rx="2" fill={c('flow')} fillOpacity="0.4" />
            <path d="M264 136 H300" fill="none" stroke={c('flow')} strokeWidth="1.8" className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <text x="164" y="123" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">原长 L</text>
            <text x="282" y="146" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">+ΔL</text>
            <text x="132" y="146" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">应变 ε = ΔL / L</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="34" y="154" width="292" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="170" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">
              同样拉力：细杆应力爆表 · 粗杆摊薄载荷才稳
            </text>
          </g>
        </g>
      );

    case 'mech-yield-elastic':
      return (
        <g>
          {/* Axes */}
          <path d="M46 142 H334 M46 142 V28" fill="none" stroke="var(--border)" strokeWidth="1.4" />
          <text x="330" y="136" textAnchor="end" fill="var(--svg-muted)" fontSize="10">应变 ε</text>
          <text x="52" y="34" textAnchor="start" fill="var(--svg-muted)" fontSize="10">应力 σ</text>

          {/* Core: Elastic linear zone + Yield point */}
          <g opacity={o('core')}>
            <polygon points="46,142 146,142 146,62" fill={c('core')} fillOpacity="0.16" />
            <line x1="46" y1="142" x2="146" y2="62" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="146" cy="62" r="5" fill={c('core')} />
            <text x="146" y="48" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">屈服极限 σy</text>
            <text x="106" y="132" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="600">弹性区（可复原）</text>
          </g>

          {/* Flow: Plastic deformation & permanent set */}
          <g opacity={o('flow')}>
            <path d="M146 62 Q184 64 214 54 T294 44 L322 58" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <line x1="234" y1="50" x2="164" y2="142" stroke={c('flow')} strokeWidth="1.4" strokeDasharray="4 3" />
            <circle cx="322" cy="58" r="3.5" fill={c('flow')} />
            <text x="252" y="34" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">塑性滑移（永久歪斜）</text>
            <text x="242" y="132" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">卸载留残余变形</text>
          </g>

          {/* System: Safety line */}
          <g opacity={o('system')}>
            <line x1="46" y1="90" x2="330" y2="90" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 4" />
            <text x="272" y="84" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">许用安全红线</text>
            <rect x="34" y="154" width="292" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="170" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">
              工作应力死压在屈服线之下，绝不跨过永久变形点
            </text>
          </g>
        </g>
      );

    case 'mech-bending-shear':
      return (
        <g>
          {/* Supports */}
          <polygon points="44,108 32,126 56,126" fill="none" stroke="var(--border)" strokeWidth="1.6" />
          <polygon points="316,108 304,126 328,126" fill="none" stroke="var(--border)" strokeWidth="1.6" />

          {/* Core: Bending moment (top compression, bottom tension) */}
          <g opacity={o('core')}>
            {/* Downward load F */}
            <path d="M180 28 V68" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="180,74 174,64 186,64" fill={c('core')} />
            <text x="180" y="22" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">载荷 F（弯矩最大）</text>
            {/* Bent beam */}
            <path d="M44 82 Q180 106 316 82 L316 106 Q180 130 44 106 Z" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            {/* Compression arrows top */}
            <path d="M138 82 H164 M222 82 H196" fill="none" stroke={c('core')} strokeWidth="1.6" />
            <polygon points="168,82 160,78 160,86" fill={c('core')} />
            <polygon points="192,82 200,78 200,86" fill={c('core')} />
            <text x="180" y="101" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">顶面受压 · 底面受拉</text>
          </g>

          {/* Flow: Shear force near supports */}
          <g opacity={o('flow')}>
            {/* Left shear pair */}
            <path d="M74 72 V114" fill="none" stroke={c('flow')} strokeWidth="1.6" strokeDasharray="3 2" />
            <path d="M64 114 V82" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} />
            <polygon points="64,76 59,85 69,85" fill={c('flow')} />
            <path d="M84 78 V110" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} />
            <polygon points="84,116 79,107 89,107" fill={c('flow')} />
            <text x="74" y="64" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">剪力错动</text>
            {/* Right shear pair */}
            <path d="M286 72 V114" fill="none" stroke={c('flow')} strokeWidth="1.6" strokeDasharray="3 2" />
            <path d="M276 78 V110" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} />
            <polygon points="276,116 271,107 281,107" fill={c('flow')} />
            <path d="M296 114 V82" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} />
            <polygon points="296,76 291,85 301,85" fill={c('flow')} />
            <text x="286" y="64" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">支座高剪力</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="34" y="148" width="292" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              工字钢：上下翼缘扛弯矩 · 中间腹板扛剪力
            </text>
          </g>
        </g>
      );

    case 'mech-truss-stability':
      return (
        <g>
          {/* Core: Unstable square vs stable triangle */}
          <g opacity={o('core')}>
            <text x="72" y="28" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">方框：一推就歪</text>
            {/* Tilted parallelogram */}
            <polygon points="44,122 104,122 118,58 58,58" fill="none" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="4 3" />
            <path d="M22 58 H48" fill="none" stroke={c('core')} strokeWidth="2" />
            <polygon points="54,58 45,53 45,63" fill={c('core')} />
            <circle cx="44" cy="122" r="3" fill={c('core')} />
            <circle cx="104" cy="122" r="3" fill={c('core')} />
            <circle cx="118" cy="58" r="3" fill={c('core')} />
            <circle cx="58" cy="58" r="3" fill={c('core')} />
          </g>

          {/* Flow: Triangular truss bridge */}
          <g opacity={o('flow')}>
            <text x="242" y="28" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">三角形桁架：节点锁死</text>
            {/* Bottom chord (tension) */}
            <line x1="154" y1="122" x2="330" y2="122" stroke={c('flow')} strokeWidth={w('flow')} />
            {/* Top chord (compression) */}
            <line x1="184" y1="58" x2="300" y2="58" stroke={c('flow')} strokeWidth={w('flow')} />
            {/* Diagonals */}
            <path d="M154 122 L184 58 L213 122 L242 58 L271 122 L300 58 L330 122" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 3' : 'none'} />
            {/* Pin nodes */}
            {[
              [154, 122], [213, 122], [271, 122], [330, 122],
              [184, 58], [242, 58], [300, 58],
            ].map(([nx, ny], i) => (
              <circle key={i} cx={nx} cy={ny} r="3.5" fill="#0d1320" stroke={c('flow')} strokeWidth="1.8" />
            ))}
            <text x="242" y="48" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">上弦受压</text>
            <text x="242" y="138" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">下弦受拉（纯轴向力）</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              化弯为直：杆件只扛纯拉压 · 最轻钢材跨最大江河
            </text>
          </g>
        </g>
      );

    case 'mech-gear-torque':
      return (
        <g>
          {/* Core: Small driving gear + Large driven gear */}
          <g opacity={o('core')}>
            {/* Small gear */}
            <circle cx="88" cy="88" r="28" fill="#0d1320" stroke={c('core')} strokeWidth="5" strokeDasharray="6 4" />
            <circle cx="88" cy="88" r="22" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="88" cy="88" r="6" fill={c('core')} />
            <text x="88" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">小齿（主动）</text>
            <text x="88" y="48" textAnchor="middle" fill="var(--text-primary)" fontSize="10">高转速 · 小扭矩</text>

            {/* Large gear */}
            <circle cx="176" cy="88" r="52" fill="#0d1320" stroke={c('core')} strokeWidth="5.5" strokeDasharray="7 4" />
            <circle cx="176" cy="88" r="45" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="176" cy="88" r="9" fill={c('core')} />
            <text x="176" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">大齿（从动）</text>
          </g>

          {/* Flow: Rotation arrows & power budget */}
          <g opacity={o('flow')}>
            {/* Clockwise arrow on small gear */}
            <path d="M72 72 A22 22 0 0 1 104 72" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="107,76 99,70 108,66" fill={c('flow')} />
            {/* Counter-clockwise arrow on large gear */}
            <path d="M196 62 A34 34 0 0 0 156 62" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="152,66 155,56 162,62" fill={c('flow')} />
            <text x="176" y="114" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">低转速 · 大扭矩</text>
          </g>

          {/* System: Tradeoff box */}
          <g opacity={o('system')}>
            <rect x="246" y="46" width="96" height="82" rx="8" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="294" y="68" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">功率守恒</text>
            <text x="294" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">P = T × ω</text>
            <text x="294" y="108" textAnchor="middle" fill={c('system')} fontSize="10">低档换蛮力</text>
            <text x="294" y="122" textAnchor="middle" fill={c('system')} fontSize="10">高档换极速</text>

            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              齿数比即杠杆：速度降几倍，输出扭矩就翻几倍
            </text>
          </g>
        </g>
      );

    case 'mech-hydraulic-pascal':
      return (
        <g>
          {/* Core: U-tube hydraulic chamber & pistons */}
          <g opacity={o('core')}>
            {/* Fluid fill */}
            <path d="M68 78 H108 V120 H212 V94 H304 V138 H68 Z" fill={c('core')} fillOpacity="0.16" />
            {/* Chamber walls */}
            <path d="M68 48 V138 H304 V54 M108 48 V120 H212 V54" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            {/* Small piston */}
            <rect x="68" y="68" width="40" height="10" fill={c('core')} />
            <path d="M88 30 V60" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="88,66 82,56 94,56" fill={c('core')} />
            <text x="88" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">小力 F₁ (A₁)</text>
            {/* Large piston */}
            <rect x="212" y="84" width="92" height="10" fill={c('core')} />
            <path d="M258 82 V46" fill="none" stroke={c('core')} strokeWidth="3.2" />
            <polygon points="258,38 249,50 267,50" fill={c('core')} />
            <text x="258" y="28" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">大力 F₂ (A₂ = 10A₁)</text>
          </g>

          {/* Flow: Equal pressure transmission */}
          <g opacity={o('flow')}>
            <path d="M88 84 V129 H258 V100" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="258,95 252,104 264,104" fill={c('flow')} />
            <text x="160" y="114" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">P₁ = P₂ 等压传递</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <text x="42" y="84" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">长行程</text>
            <text x="328" y="84" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">短行程</text>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              液体杠杆：用小活塞长行程，换大活塞移山巨力
            </text>
          </g>
        </g>
      );

    case 'mech-resonance-damping':
      return (
        <g>
          {/* Axes */}
          <path d="M44 138 H332 M44 138 V26" fill="none" stroke="var(--border)" strokeWidth="1.4" />
          <text x="328" y="132" textAnchor="end" fill="var(--svg-muted)" fontSize="10">频率 f</text>
          <text x="50" y="34" textAnchor="start" fill="var(--svg-muted)" fontSize="10">振幅 A</text>

          {/* Core: Undamped resonance peak */}
          <g opacity={o('core')}>
            <line x1="178" y1="30" x2="178" y2="138" stroke={c('core')} strokeWidth="1.3" strokeDasharray="4 3" />
            <path d="M52 132 Q144 128 164 62 Q178 16 192 62 Q212 128 318 134" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="178" cy="36" r="4.5" fill={c('core')} />
            <text x="242" y="40" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">无阻尼：共振暴走</text>
            <text x="178" y="149" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">固有频率 f₀</text>
          </g>

          {/* Flow: Damped curve */}
          <g opacity={o('flow')}>
            <path d="M52 134 Q138 130 178 92 Q218 130 318 135" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <path d="M178 46 V82" fill="none" stroke={c('flow')} strokeWidth="2" />
            <polygon points="178,88 173,79 183,79" fill={c('flow')} />
            <text x="260" y="96" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">加阻尼：吃掉振动变热</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="34" y="154" width="292" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="170" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">
              调频避峰 + 阻尼耗能：大桥与高楼的抗振保命符
            </text>
          </g>
        </g>
      );

    case 'mech-fatigue-fracture':
      return (
        <g>
          {/* Core: Cyclic stress below yield line */}
          <g opacity={o('core')}>
            <text x="96" y="26" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">交变应力 &lt; 屈服红线</text>
            <line x1="24" y1="42" x2="168" y2="42" stroke={c('core')} strokeWidth="1.5" strokeDasharray="5 3" />
            <text x="164" y="38" textAnchor="end" fill={c('core')} fontSize="10">屈服极限 σy</text>
            <path d="M24 90 Q36 56 48 90 T72 90 T96 90 T120 90 T144 90 T168 90" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="96" y="134" textAnchor="middle" fill="var(--text-primary)" fontSize="10">百万次反复微震</text>
          </g>

          {/* Flow: Crack propagation in part */}
          <g opacity={o('flow')}>
            <text x="264" y="26" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">微裂纹步步蚕食</text>
            {/* Metal bar */}
            <rect x="206" y="54" width="116" height="58" rx="4" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            {/* Growing crack zig-zag */}
            <path d="M264 54 L260 66 L268 78 L258 92 L264 100" fill="none" stroke={c('flow')} strokeWidth="2.4" className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            {/* Remaining ligament */}
            <line x1="264" y1="100" x2="264" y2="112" stroke="var(--border)" strokeWidth="1.4" strokeDasharray="2 2" />
            {/* Pull arrows */}
            <path d="M202 83 H184 M326 83 H344" fill="none" stroke={c('flow')} strokeWidth="1.8" />
            <polygon points="180,83 188,78 188,88" fill={c('flow')} />
            <polygon points="348,83 340,78 340,88" fill={c('flow')} />
            <text x="264" y="134" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">萌生 → 扩展 → 瞬时脆断</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              圆角去尖槽 + 定期探伤，专防无征兆疲劳断轴
            </text>
          </g>
        </g>
      );

    case 'mech-bernoulli':
      return (
        <g>
          {/* Core: Venturi pipe & pressure standpipes */}
          <g opacity={o('core')}>
            {/* Pipe contour */}
            <path d="M26 74 H104 C132 74 142 90 162 90 H198 C218 90 228 74 256 74 H334" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M26 136 H104 C132 136 142 120 162 120 H198 C218 120 228 136 256 136 H334" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            {/* Left standpipe (High pressure) */}
            <rect x="68" y="24" width="16" height="50" fill="#0d1320" stroke={c('core')} strokeWidth="1.4" />
            <rect x="70" y="34" width="12" height="40" fill={c('core')} fillOpacity="0.38" />
            <text x="76" y="20" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">慢 · 高压</text>
            {/* Middle standpipe (Low pressure) */}
            <rect x="172" y="40" width="16" height="50" fill="#0d1320" stroke={c('core')} strokeWidth="1.4" />
            <rect x="174" y="72" width="12" height="18" fill={c('core')} fillOpacity="0.38" />
            <text x="180" y="34" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">快 · 低压</text>
            {/* Right standpipe */}
            <rect x="276" y="24" width="16" height="50" fill="#0d1320" stroke={c('core')} strokeWidth="1.4" />
            <rect x="278" y="38" width="12" height="36" fill={c('core')} fillOpacity="0.38" />
            <text x="284" y="20" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">慢 · 高压</text>
          </g>

          {/* Flow: Streamlines accelerating through throat */}
          <g opacity={o('flow')}>
            <path d="M32 92 H104 C132 92 142 100 162 100 H198 C218 100 228 92 256 92 H324" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <path d="M32 105 H324" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <path d="M32 118 H104 C132 118 142 110 162 110 H198 C218 110 228 118 256 118 H324" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="330,105 320,100 320,110" fill={c('flow')} />
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              动能压能守恒：流速暴涨必换静压暴跌，托起机翼升力
            </text>
          </g>
        </g>
      );

    case 'mech-reynolds-flow':
      return (
        <g>
          {/* Core: Laminar flow (top) */}
          <g opacity={o('core')}>
            <text x="180" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">层流（低 Re · 黏性力主导 · 丝滑平行）</text>
            <rect x="34" y="32" width="292" height="40" rx="4" fill="#0d1320" stroke={c('core')} strokeWidth="1.4" />
            <line x1="46" y1="42" x2="310" y2="42" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="46" y1="52" x2="314" y2="52" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="46" y1="62" x2="310" y2="62" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="320,52 311,47 311,57" fill={c('core')} />
          </g>

          {/* Flow: Turbulent flow (bottom) */}
          <g opacity={o('flow')}>
            <text x="180" y="90" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">湍流（高 Re · 惯性力主导 · 漩涡翻滚）</text>
            <rect x="34" y="98" width="292" height="42" rx="4" fill="#0d1320" stroke={c('flow')} strokeWidth="1.4" />
            <path d="M46 110 Q72 100 94 118 T146 112 T200 124 T258 108 T314 118" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 3' : 'none'} />
            <path d="M46 126 Q80 134 112 114 T174 128 T232 108 T290 126" fill="none" stroke={c('flow')} strokeWidth="1.6" className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            {/* Eddies */}
            <circle cx="128" cy="119" r="6" fill="none" stroke={c('flow')} strokeWidth="1.4" />
            <circle cx="218" cy="116" r="7" fill="none" stroke={c('flow')} strokeWidth="1.4" />
            <circle cx="284" cy="122" r="5" fill="none" stroke={c('flow')} strokeWidth="1.4" />
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              Re = 惯性力 / 黏性力 · 主宰阻力、油耗与散热效率
            </text>
          </g>
        </g>
      );

    case 'mech-carnot-efficiency':
      return (
        <g>
          {/* Core: Hot reservoir, Engine, Cold reservoir */}
          <g opacity={o('core')}>
            <rect x="108" y="20" width="144" height="26" rx="6" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="37" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">高温热源 T热</text>

            <circle cx="180" cy="84" r="22" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">热机</text>

            <rect x="108" y="122" width="144" height="24" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth="1.6" />
            <text x="180" y="138" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">低温冷源 T冷</text>
          </g>

          {/* Flow: Heat in, Work out, Waste heat out */}
          <g opacity={o('flow')}>
            {/* Q_in */}
            <path d="M180 46 V58" fill="none" stroke={c('flow')} strokeWidth="3" className={anim('flow')} />
            <polygon points="180,62 174,54 186,54" fill={c('flow')} />
            <text x="148" y="57" textAnchor="end" fill={c('flow')} fontSize="10" fontWeight="700">吸热 Q吸</text>
            {/* Work out */}
            <path d="M202 84 H268" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 3' : 'none'} />
            <polygon points="274,84 264,78 264,90" fill={c('flow')} />
            <text x="308" y="88" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">机械功 W</text>
            {/* Waste heat */}
            <path d="M180 106 V118" fill="none" stroke={c('flow')} strokeWidth="2.2" className={anim('flow')} />
            <polygon points="180,122 175,114 185,114" fill={c('flow')} />
            <text x="148" y="117" textAnchor="end" fill={c('flow')} fontSize="10" fontWeight="600">必排废热 Q排</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="34" y="154" width="292" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="170" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">
              卡诺天花板 η = 1 - T冷/T热 · 拉大温差才能榨出更多功
            </text>
          </g>
        </g>
      );

    case 'mech-tolerance-fit':
      return (
        <g>
          {/* Core: Tolerance band */}
          <g opacity={o('core')}>
            <text x="88" y="26" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">公差带（合法区间）</text>
            <line x1="28" y1="84" x2="62" y2="84" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="4 3" />
            <line x1="114" y1="84" x2="148" y2="84" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="4 3" />
            <rect x="44" y="64" width="88" height="40" rx="4" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="88" y="56" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="600">上极限尺寸</text>
            <text x="88" y="118" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="600">下极限尺寸</text>
            <text x="88" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">允许误差</text>
          </g>

          {/* Flow: Clearance vs Interference fit */}
          <g opacity={o('flow')}>
            {/* Clearance fit */}
            <text x="258" y="26" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">间隙配合（孔 &gt; 轴）</text>
            <rect x="184" y="34" width="148" height="36" rx="4" fill="#0d1320" stroke="var(--border)" strokeWidth="1.4" />
            <rect x="192" y="42" width="132" height="20" rx="3" fill={c('flow')} fillOpacity="0.25" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="258" y="56" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">留空隙 · 丝滑转动</text>

            {/* Interference fit */}
            <text x="258" y="92" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">过盈配合（轴 &gt; 孔）</text>
            <rect x="184" y="102" width="148" height="28" rx="4" fill="#0d1320" stroke="var(--border)" strokeWidth="1.4" />
            <rect x="192" y="98" width="132" height="36" rx="3" fill={c('flow')} fillOpacity="0.32" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} className={anim('flow')} />
            <text x="258" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">硬挤咬合 · 传大扭矩</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              公差越严成本飙升 · 尺寸契约撑起全球零件互换
            </text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
