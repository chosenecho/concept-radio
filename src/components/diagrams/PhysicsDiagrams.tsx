import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function PhysicsDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'phys-field-lines':
      return (
        <g>
          {/* Core: source charges + static field lines */}
          <g opacity={o('core')}>
            <text x="180" y="22" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              场 = 充满空间的隐形受力网
            </text>
            <path d="M98 76 C140 32, 220 32, 262 76" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M104 86 C146 60, 214 60, 256 86" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M104 106 C146 132, 214 132, 256 106" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M98 116 C140 160, 220 160, 262 116" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="84" cy="96" r="20" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="84" y="101" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="800">
              +Q
            </text>
            <circle cx="276" cy="96" r="20" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="276" y="101" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="800">
              −Q
            </text>
          </g>

          {/* Flow: ripples propagating at c */}
          <g opacity={o('flow')}>
            <circle cx="84" cy="96" r="30" fill="none" stroke={c('flow')} strokeWidth="1.4" strokeDasharray="5 4" className={anim('flow')} />
            <circle cx="84" cy="96" r="42" fill="none" stroke={c('flow')} strokeWidth="1.2" strokeDasharray="4 4" className={anim('flow')} />
            <line x1="106" y1="96" x2="250" y2="96" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} className={anim('flow')} />
            <polygon points="254,96 244,91 244,101" fill={c('flow')} />
            <text x="180" y="90" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">
              场涟漪以光速传递
            </text>
          </g>

          {/* System: unified field worldview */}
          <g opacity={o('system')}>
            <rect x="34" y="156" width="292" height="24" rx="12" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              电磁场 · 引力场 · 量子场（力全部升级为场）
            </text>
          </g>
        </g>
      );

    case 'phys-wave-particle':
      return (
        <g>
          {/* Core: incoming probability wave */}
          <g opacity={o('core')}>
            <text x="64" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              波性传播
            </text>
            <path d="M22 96 Q38 68, 54 96 T86 96 T118 96" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="132" y1="34" x2="132" y2="66" stroke={c('core')} strokeWidth="3" />
            <line x1="132" y1="82" x2="132" y2="110" stroke={c('core')} strokeWidth="3" />
            <line x1="132" y1="126" x2="132" y2="156" stroke={c('core')} strokeWidth="3" />
            <text x="64" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="11">
              单光子概率云
            </text>
          </g>

          {/* Flow: double-slit interference arcs */}
          <g opacity={o('flow')}>
            <text x="196" y="24" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">
              双缝干涉叠加
            </text>
            <path d="M138 74 A26 26 0 0 1 164 100" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 3" className={anim('flow')} />
            <path d="M138 56 A44 44 0 0 1 182 100" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 3" className={anim('flow')} />
            <path d="M138 40 A64 64 0 0 1 202 104" fill="none" stroke={c('flow')} strokeWidth="1.6" strokeDasharray="5 3" className={anim('flow')} />
            <path d="M138 118 A26 26 0 0 0 164 92" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 3" className={anim('flow')} />
            <path d="M138 136 A44 44 0 0 0 182 92" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 3" className={anim('flow')} />
            <path d="M138 152 A64 64 0 0 0 202 88" fill="none" stroke={c('flow')} strokeWidth="1.6" strokeDasharray="5 3" className={anim('flow')} />
            <text x="196" y="144" textAnchor="middle" fill={c('flow')} fontSize="11">
              自己跟自己干涉
            </text>
          </g>

          {/* System: particle screen hits forming fringes */}
          <g opacity={o('system')}>
            <text x="298" y="24" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">
              粒性落点
            </text>
            <rect x="260" y="36" width="76" height="120" rx="8" fill={c('system')} fillOpacity="0.08" stroke={c('system')} strokeWidth={w('system')} />
            <rect x="272" y="48" width="18" height="10" rx="3" fill={c('system')} fillOpacity="0.45" />
            <rect x="272" y="70" width="38" height="12" rx="3" fill={c('system')} fillOpacity="0.7" />
            <rect x="272" y="92" width="52" height="14" rx="3" fill={c('system')} fillOpacity="0.9" />
            <rect x="272" y="114" width="38" height="12" rx="3" fill={c('system')} fillOpacity="0.7" />
            <rect x="272" y="136" width="18" height="10" rx="3" fill={c('system')} fillOpacity="0.45" />
            <circle cx="298" cy="99" r="2.5" fill="var(--text-primary)" />
            <circle cx="288" cy="76" r="2.5" fill="var(--text-primary)" />
            <circle cx="292" cy="120" r="2.5" fill="var(--text-primary)" />
            <text x="180" y="178" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              量子世界总开关：没撞屏前是波，撞上那刻是点
            </text>
          </g>
        </g>
      );

    case 'phys-symmetry-conservation':
      return (
        <g>
          {/* Core: symmetries */}
          <g opacity={o('core')}>
            <text x="86" y="22" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              物理规则对称性
            </text>
            <rect x="22" y="34" width="128" height="32" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="86" y="54" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">
              时间平移不变
            </text>
            <rect x="22" y="76" width="128" height="32" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="86" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">
              空间平移不变
            </text>
            <rect x="22" y="118" width="128" height="32" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="86" y="138" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">
              空间旋转不变
            </text>
          </g>

          {/* Flow: Noether bridge */}
          <g opacity={o('flow')}>
            <text x="180" y="22" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">
              诺特定理
            </text>
            <line x1="154" y1="50" x2="202" y2="50" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} className={anim('flow')} />
            <polygon points="206,50 197,45 197,55" fill={c('flow')} />
            <line x1="154" y1="92" x2="202" y2="92" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} className={anim('flow')} />
            <polygon points="206,92 197,87 197,97" fill={c('flow')} />
            <line x1="154" y1="134" x2="202" y2="134" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} className={anim('flow')} />
            <polygon points="206,134 197,129 197,139" fill={c('flow')} />
          </g>

          {/* System: conservation laws */}
          <g opacity={o('system')}>
            <text x="274" y="22" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">
              铁打守恒律
            </text>
            <rect x="210" y="34" width="128" height="32" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="274" y="54" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
              能量守恒
            </text>
            <rect x="210" y="76" width="128" height="32" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="274" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
              动量守恒
            </text>
            <rect x="210" y="118" width="128" height="32" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="274" y="138" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
              角动量守恒
            </text>
            <text x="180" y="176" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              先猜对称性，再倒推基本定律——现代物理总骨架
            </text>
          </g>
        </g>
      );

    case 'phys-potential-well':
      return (
        <g>
          {/* Core: potential well walls */}
          <g opacity={o('core')}>
            <path d="M74 28 V152 H268 V28" fill="none" stroke={c('core')} strokeWidth={w('core')} strokeLinejoin="round" />
            <rect x="52" y="28" width="22" height="124" fill={c('core')} fillOpacity="0.12" />
            <rect x="268" y="28" width="22" height="124" fill={c('core')} fillOpacity="0.12" />
            <text x="34" y="92" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">
              势阱壁
            </text>
            <text x="171" y="22" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              能量凹槽把粒子波困在坑内
            </text>
          </g>

          {/* Flow: quantized standing waves */}
          <g opacity={o('flow')}>
            {/* n=3 */}
            <line x1="76" y1="54" x2="266" y2="54" stroke="var(--border)" strokeDasharray="3 3" />
            <path d="M76 54 Q92 36, 108 54 T140 54 T172 54 T204 54 T236 54 T266 54" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="314" y="58" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">
              n=3
            </text>

            {/* n=2 */}
            <line x1="76" y1="94" x2="266" y2="94" stroke="var(--border)" strokeDasharray="3 3" />
            <path d="M76 94 Q124 72, 171 94 T266 94" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="314" y="98" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">
              n=2
            </text>

            {/* n=1 */}
            <line x1="76" y1="134" x2="266" y2="134" stroke="var(--border)" strokeDasharray="3 3" />
            <path d="M76 134 Q171 108, 266 134" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="314" y="138" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">
              n=1
            </text>
          </g>

          {/* System: level jump & photon */}
          <g opacity={o('system')}>
            <line x1="171" y1="58" x2="171" y2="124" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" className={anim('system')} />
            <polygon points="171,128 166,119 176,119" fill={c('system')} />
            <text x="171" y="176" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              只能整格跃迁 · 撑起原子稳定、激光与芯片能带
            </text>
          </g>
        </g>
      );

    case 'phys-entropy':
      return (
        <g>
          {/* Core: low entropy ordered box */}
          <g opacity={o('core')}>
            <text x="76" y="26" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              低熵 · 有序集中
            </text>
            <rect x="24" y="36" width="104" height="98" rx="10" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="44" cy="56" r="5" fill={c('core')} />
            <circle cx="62" cy="56" r="5" fill={c('core')} />
            <circle cx="80" cy="56" r="5" fill={c('core')} />
            <circle cx="44" cy="74" r="5" fill={c('core')} />
            <circle cx="62" cy="74" r="5" fill={c('core')} />
            <circle cx="80" cy="74" r="5" fill={c('core')} />
            <circle cx="44" cy="92" r="5" fill={c('core')} />
            <circle cx="62" cy="92" r="5" fill={c('core')} />
            <circle cx="80" cy="92" r="5" fill={c('core')} />
            <text x="76" y="124" textAnchor="middle" fill="var(--text-primary)" fontSize="11">
              摆法极少
            </text>
          </g>

          {/* Flow: irreversible entropy arrow */}
          <g opacity={o('flow')}>
            <text x="180" y="68" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="800">
              ΔS ≥ 0
            </text>
            <line x1="138" y1="84" x2="216" y2="84" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} className={anim('flow')} />
            <polygon points="222,84 211,78 211,90" fill={c('flow')} />
            <text x="180" y="106" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">
              单向不可逆
            </text>
          </g>

          {/* System: high entropy disordered box + arrow of time */}
          <g opacity={o('system')}>
            <text x="284" y="26" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">
              高熵 · 弥散混乱
            </text>
            <rect x="232" y="36" width="104" height="98" rx="10" fill={c('system')} fillOpacity="0.08" stroke={c('system')} strokeWidth={w('system')} />
            <circle cx="248" cy="52" r="5" fill={c('system')} />
            <circle cx="294" cy="48" r="5" fill={c('system')} />
            <circle cx="320" cy="68" r="5" fill={c('system')} />
            <circle cx="266" cy="76" r="5" fill={c('system')} />
            <circle cx="304" cy="92" r="5" fill={c('system')} />
            <circle cx="246" cy="108" r="5" fill={c('system')} />
            <circle cx="282" cy="116" r="5" fill={c('system')} />
            <circle cx="318" cy="112" r="5" fill={c('system')} />
            <circle cx="260" cy="58" r="5" fill={c('system')} />
            <rect x="26" y="152" width="308" height="26" rx="13" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              宇宙时间箭头 · 生命靠吃低熵排废热维持局部有序
            </text>
          </g>
        </g>
      );

    case 'phys-phase-transition':
      return (
        <g>
          {/* Core: order parameter curve with cliff */}
          <g opacity={o('core')}>
            <line x1="42" y1="146" x2="330" y2="146" stroke="var(--border)" strokeWidth="1.5" />
            <line x1="42" y1="30" x2="42" y2="146" stroke="var(--border)" strokeWidth="1.5" />
            <path d="M46 54 H158 Q174 54, 178 96 Q182 142, 198 142 H324" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="22" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              临界点 Tc 瞬间翻盘
            </text>
            <text x="24" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="11">
              序
            </text>
          </g>

          {/* Flow: critical fluctuation zone */}
          <g opacity={o('flow')}>
            <rect x="158" y="34" width="44" height="112" rx="6" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.4" strokeDasharray="4 3" />
            <circle cx="170" cy="78" r="4" fill={c('flow')} />
            <circle cx="190" cy="96" r="4" fill={c('flow')} />
            <circle cx="172" cy="116" r="4" fill={c('flow')} />
            <path d="M170 78 L190 96 L172 116" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} />
            <text x="180" y="160" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">
              临界涨落全局串联
            </text>
          </g>

          {/* System: ordered vs disordered phases */}
          <g opacity={o('system')}>
            <rect x="54" y="78" width="90" height="44" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth="1.4" />
            <text x="99" y="97" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">
              有序相
            </text>
            <text x="99" y="113" textAnchor="middle" fill="var(--text-primary)" fontSize="10">
              冰 · 铁磁 · 超导
            </text>
            <rect x="216" y="78" width="108" height="44" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth="1.4" />
            <text x="270" y="97" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">
              无序相
            </text>
            <text x="270" y="113" textAnchor="middle" fill="var(--text-primary)" fontSize="10">
              水汽 · 顺磁 · 常态
            </text>
            <text x="180" y="180" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              微小扰动撬动整锅物质集体倒戈
            </text>
          </g>
        </g>
      );

    case 'phys-time-dilation':
      return (
        <g>
          {/* Core: constant c + stationary light clock */}
          <g opacity={o('core')}>
            <rect x="34" y="14" width="292" height="22" rx="11" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth="1.4" />
            <text x="180" y="29" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">
              真空光速 c 绝对不变（宇宙硬天花板）
            </text>
            <line x1="48" y1="60" x2="108" y2="60" stroke={c('core')} strokeWidth="3" />
            <line x1="48" y1="136" x2="108" y2="136" stroke={c('core')} strokeWidth="3" />
            <line x1="78" y1="64" x2="78" y2="132" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="78" cy="98" r="5" fill={c('core')} />
            <text x="78" y="154" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">
              静止光钟 · 1秒
            </text>
          </g>

          {/* Flow: moving light clock diagonal zigzag */}
          <g opacity={o('flow')}>
            <line x1="164" y1="60" x2="320" y2="60" stroke={c('flow')} strokeWidth="2.5" strokeDasharray="8 4" />
            <line x1="164" y1="136" x2="320" y2="136" stroke={c('flow')} strokeWidth="2.5" strokeDasharray="8 4" />
            <path d="M174 134 L242 64 L310 134" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} className={anim('flow')} />
            <circle cx="242" cy="64" r="5" fill={c('flow')} />
            <text x="242" y="52" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">
              高速飞船 v → c
            </text>
            <text x="242" y="154" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">
              光走斜线更长 → 动钟变慢
            </text>
          </g>

          {/* System: GPS correction */}
          <g opacity={o('system')}>
            <text x="180" y="178" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              导航卫星每日必做相对论校时 · 否则定位漂出十几公里
            </text>
          </g>
        </g>
      );

    case 'phys-spacetime-curvature':
      return (
        <g>
          {/* Core: curved spacetime grid + central mass */}
          <g opacity={o('core')}>
            <text x="180" y="22" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              大质量把时空蹦床压出深坑
            </text>
            {/* Horizontal warped grid lines */}
            <path d="M28 56 Q180 72, 332 56" fill="none" stroke={c('core')} strokeWidth="1.2" opacity="0.7" />
            <path d="M28 84 Q180 124, 332 84" fill="none" stroke={c('core')} strokeWidth="1.4" opacity="0.85" />
            <path d="M28 112 Q180 162, 332 112" fill="none" stroke={c('core')} strokeWidth="1.4" opacity="0.85" />
            <path d="M28 140 Q180 174, 332 140" fill="none" stroke={c('core')} strokeWidth="1.2" opacity="0.7" />
            {/* Vertical warped grid lines */}
            <path d="M90 48 Q116 100, 90 150" fill="none" stroke={c('core')} strokeWidth="1.2" opacity="0.6" />
            <path d="M180 44 V156" fill="none" stroke={c('core')} strokeWidth="1.2" opacity="0.6" />
            <path d="M270 48 Q244 100, 270 150" fill="none" stroke={c('core')} strokeWidth="1.2" opacity="0.6" />
            {/* Heavy mass */}
            <circle cx="180" cy="96" r="22" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="101" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="800">
              质量 M
            </text>
          </g>

          {/* Flow: bent geodesic path */}
          <g opacity={o('flow')}>
            <path d="M32 66 Q178 134, 322 72" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} className={anim('flow')} />
            <polygon points="326,70 315,69 320,78" fill={c('flow')} />
            <circle cx="106" cy="92" r="5" fill={c('flow')} />
            <text x="278" y="54" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">
              顺弯曲滑行（测地线）
            </text>
          </g>

          {/* System: GR consequences */}
          <g opacity={o('system')}>
            <text x="180" y="178" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              引力 = 时空几何 · 催生黑洞、引力波与宇宙膨胀
            </text>
          </g>
        </g>
      );

    case 'phys-superposition-collapse':
      return (
        <g>
          {/* Core: superposition cloud */}
          <g opacity={o('core')}>
            <text x="78" y="26" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              观测前：叠加态
            </text>
            <circle cx="78" cy="94" r="42" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="5 4" />
            <text x="64" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="800">
              |0⟩
            </text>
            <text x="78" y="99" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              +
            </text>
            <text x="92" y="112" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="800">
              |1⟩
            </text>
            <text x="78" y="152" textAnchor="middle" fill={c('core')} fontSize="11">
              旋转硬币同时占正反
            </text>
          </g>

          {/* Flow: measurement & collapse */}
          <g opacity={o('flow')}>
            <rect x="148" y="70" width="64" height="48" rx="10" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="91" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">
              测量
            </text>
            <text x="180" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="11">
              瞬间坍缩
            </text>
            <line x1="122" y1="94" x2="145" y2="94" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} />
            <line x1="214" y1="94" x2="246" y2="70" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} className={anim('flow')} />
            <polygon points="250,67 240,68 245,76" fill={c('flow')} />
          </g>

          {/* System: collapsed definite outcome + quantum computing */}
          <g opacity={o('system')}>
            <text x="292" y="26" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">
              唯一确定结果
            </text>
            <rect x="246" y="48" width="92" height="36" rx="8" fill={c('system')} fillOpacity="0.2" stroke={c('system')} strokeWidth={w('system')} />
            <text x="292" y="70" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="800">
              |1⟩ 拍扁落地
            </text>
            <rect x="252" y="104" width="80" height="32" rx="8" fill="none" stroke="var(--border)" strokeDasharray="4 4" />
            <text x="292" y="124" textAnchor="middle" fill="var(--svg-muted)" fontSize="11">
              |0⟩ 消失
            </text>
            <text x="180" y="176" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              量子计算：叠加并行演进 + 干涉筛选正确答案
            </text>
          </g>
        </g>
      );

    case 'phys-uncertainty':
      return (
        <g>
          {/* Core: narrow position spike */}
          <g opacity={o('core')}>
            <rect x="22" y="38" width="144" height="106" rx="10" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth={w('core')} />
            <text x="94" y="56" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              位置钉死（窄 Δx）
            </text>
            <line x1="36" y1="126" x2="152" y2="126" stroke="var(--border)" strokeWidth="1.2" />
            <path d="M40 126 H78 Q94 64, 110 126 H148" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
          </g>

          {/* Flow: momentum spread */}
          <g opacity={o('flow')}>
            <text x="180" y="24" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="800">
              Δx · Δp ≥ ħ / 2（波的天然死结）
            </text>
            <rect x="194" y="38" width="144" height="106" rx="10" fill={c('flow')} fillOpacity="0.08" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="266" y="56" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">
              动量散架（宽 Δp）
            </text>
            <line x1="208" y1="126" x2="324" y2="126" stroke="var(--border)" strokeWidth="1.2" />
            <path d="M210 126 Q266 86, 322 126" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} className={anim('flow')} />
            <text x="180" y="96" textAnchor="middle" fill={c('flow')} fontSize="16" fontWeight="800">
              ↔
            </text>
          </g>

          {/* System: zero-point energy & vacuum fluctuations */}
          <g opacity={o('system')}>
            <rect x="28" y="156" width="304" height="24" rx="12" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              无法同时归零 → 原子不塌陷 · 真空涨落 · 量子隧穿
            </text>
          </g>
        </g>
      );

    case 'phys-tunneling':
      return (
        <g>
          {/* Core: high energy barrier */}
          <g opacity={o('core')}>
            <line x1="20" y1="142" x2="340" y2="142" stroke="var(--border)" strokeWidth="1.5" />
            <rect x="148" y="38" width="64" height="104" rx="4" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="26" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              能量高墙 V &gt; E
            </text>
            <text x="180" y="70" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">
              经典禁区
            </text>
          </g>

          {/* Flow: wave decays through barrier and emerges */}
          <g opacity={o('flow')}>
            {/* Incoming wave */}
            <path d="M24 96 Q40 62, 56 96 T88 96 T120 96 T148 96" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            {/* Exponential decay inside barrier */}
            <path d="M148 96 Q176 122, 212 128" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 3" className={anim('flow')} />
            {/* Transmitted smaller wave */}
            <path d="M212 128 Q228 116, 244 128 T276 128 T308 128 T334 128" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} />
            <text x="82" y="56" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">
              入射概率波
            </text>
            <text x="278" y="104" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">
              直接穿墙现身 →
            </text>
          </g>

          {/* System: real-world applications */}
          <g opacity={o('system')}>
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              太阳核聚变 · 先进芯片防漏电 · 扫描隧道显微镜
            </text>
          </g>
        </g>
      );

    case 'phys-entanglement':
      return (
        <g>
          {/* Core: entangled pair sharing one wavefunction */}
          <g opacity={o('core')}>
            <text x="180" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">
              相隔光年 · 共用同一份联合波函数
            </text>
            <circle cx="72" cy="88" r="24" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="72" y="93" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="800">
              粒子 A
            </text>
            <circle cx="288" cy="88" r="24" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="288" y="93" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="800">
              粒子 B
            </text>
            <path d="M98 88 Q126 68, 154 88 T210 88 T262 88" fill="none" stroke={c('core')} strokeWidth={w('core')} />
          </g>

          {/* Flow: instant correlated lock-in */}
          <g opacity={o('flow')}>
            <rect x="34" y="122" width="76" height="24" rx="6" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth="1.5" />
            <text x="72" y="138" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">
              一测 → ↑上旋
            </text>
            <rect x="250" y="122" width="76" height="24" rx="6" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth="1.5" />
            <text x="288" y="138" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">
              瞬锁 → ↓下旋
            </text>
            <line x1="114" y1="134" x2="246" y2="134" stroke={c('flow')} strokeWidth="1.8" strokeDasharray="6 4" className={anim('flow')} />
            <text x="180" y="126" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">
              随机配对 · 不传超光速情报
            </text>
          </g>

          {/* System: quantum tech applications */}
          <g opacity={o('system')}>
            <text x="180" y="176" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">
              打破局部独立 · 量子加密 · 隐形传态 · 量子纠错
            </text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
