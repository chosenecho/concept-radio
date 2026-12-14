import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function ChemistryDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'chem-orbital':
      return (
        <g>
          {/* Electron cloud */}
          <g opacity={o('core')}>
            <circle cx="96" cy="92" r="52" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth="1.2" strokeDasharray="3 4" />
            <circle cx="96" cy="92" r="34" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="4 3" />
            <circle cx="96" cy="92" r="18" fill={c('core')} fillOpacity="0.28" />
            <circle cx="96" cy="92" r="8" fill={c('core')} />
            <text x="96" y="96" textAnchor="middle" fill="#0d1320" fontSize="11" fontWeight="800">+</text>
            {/* Cloud probability dots */}
            <circle cx="72" cy="74" r="2.2" fill={c('core')} />
            <circle cx="118" cy="70" r="2.2" fill={c('core')} />
            <circle cx="64" cy="108" r="2.2" fill={c('core')} />
            <circle cx="122" cy="112" r="2.2" fill={c('core')} />
            <circle cx="104" cy="54" r="2" fill={c('core')} />
            <text x="96" y="26" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">概率电子云</text>
          </g>
          {/* Energy shells & jump */}
          <g opacity={o('flow')}>
            <text x="260" y="26" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">能级分层与跃迁</text>
            <line x1="196" y1="54" x2="324" y2="54" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="4 3" />
            <line x1="196" y1="92" x2="324" y2="92" stroke={c('flow')} strokeWidth={w('flow')} />
            <line x1="196" y1="130" x2="324" y2="130" stroke={c('flow')} strokeWidth={w('flow')} />
            <circle cx="220" cy="130" r="5" fill={c('flow')} />
            <circle cx="240" cy="130" r="5" fill={c('flow')} />
            <circle cx="220" cy="92" r="5" fill={c('flow')} />
            <circle cx="294" cy="54" r="5" fill="none" stroke={c('flow')} strokeWidth="2" />
            <path d="M294 122 V64" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="294,58 288,68 300,68" fill={c('flow')} />
            <text x="260" y="79" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">吸能跃迁</text>
            <text x="210" y="46" textAnchor="start" fill="var(--text-primary)" fontSize="10">外层空位</text>
            <text x="256" y="122" textAnchor="start" fill="var(--text-primary)" fontSize="10">低能前排</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="28" y="152" width="304" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">最外层电子排布 → 决定成键脾气与化合价</text>
          </g>
        </g>
      );

    case 'chem-bond':
      return (
        <g>
          {/* Ionic bond */}
          <g opacity={o('core')}>
            <rect x="20" y="26" width="150" height="114" rx="8" fill={c('core')} fillOpacity="0.06" stroke={c('core')} strokeWidth={w('core')} />
            <text x="95" y="44" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">离子键：明抢电子</text>
            <circle cx="58" cy="92" r="18" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="58" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">Na⁺</text>
            <circle cx="132" cy="92" r="18" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth={w('core')} />
            <text x="132" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">Cl⁻</text>
            <path d="M74 74 Q95 56 114 72" fill="none" stroke={c('core')} strokeWidth="1.8" />
            <polygon points="118,75 109,73 114,66" fill={c('core')} />
            <text x="95" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="10">正负静电强吸</text>
          </g>
          {/* Covalent bond */}
          <g opacity={o('flow')}>
            <rect x="190" y="26" width="150" height="114" rx="8" fill={c('flow')} fillOpacity="0.06" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="265" y="44" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">共价键：合租共享</text>
            <circle cx="244" cy="90" r="24" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <circle cx="286" cy="90" r="24" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <text x="234" y="94" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">H</text>
            <text x="296" y="94" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">H</text>
            <circle cx="265" cy="84" r="3.2" fill={c('flow')} />
            <circle cx="265" cy="96" r="3.2" fill={c('flow')} />
            <text x="265" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="10">电子对共用拉牢</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">键型与键强 → 决定脆盐、软塑料或金刚石</text>
          </g>
        </g>
      );

    case 'chem-hydrogen-bond':
      return (
        <g>
          {/* Two water molecules (strong covalent inside) */}
          <g opacity={o('core')}>
            <text x="86" y="30" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">分子内：强共价键</text>
            <line x1="74" y1="80" x2="48" y2="108" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="74" y1="80" x2="112" y2="92" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="74" cy="80" r="14" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <text x="74" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">O</text>
            <circle cx="48" cy="108" r="10" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="48" y="112" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">H</text>
            <circle cx="112" cy="92" r="10" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="112" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">H</text>

            <line x1="252" y1="92" x2="286" y2="66" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="252" y1="92" x2="288" y2="116" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="252" cy="92" r="14" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <text x="252" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">O</text>
            <circle cx="286" cy="66" r="10" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="286" y="70" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">H</text>
            <circle cx="288" cy="116" r="10" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="288" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">H</text>
          </g>
          {/* Hydrogen bond bridge */}
          <g opacity={o('flow')}>
            <line x1="126" y1="92" x2="234" y2="92" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray="6 5" />
            <text x="114" y="74" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">δ+</text>
            <text x="250" y="70" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">δ−</text>
            <text x="180" y="56" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">氢键（隐形魔术贴）</text>
            <text x="180" y="114" textAnchor="middle" fill="var(--text-primary)" fontSize="10">单根弱 · 成片极稳</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="24" y="148" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">液态水高沸点 · 冰蓬松漂浮 · 生命双螺旋</text>
          </g>
        </g>
      );

    case 'chem-redox':
      return (
        <g>
          {/* Oxidation & Reduction poles */}
          <g opacity={o('core')}>
            <circle cx="78" cy="88" r="34" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="78" y="84" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">被氧化</text>
            <text x="78" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="10">失电子 · 价升</text>
            <text x="78" y="38" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="600">掏钱方（还原剂）</text>

            <circle cx="282" cy="88" r="34" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="282" y="84" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">被还原</text>
            <text x="282" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="10">得电子 · 价降</text>
            <text x="282" y="38" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="600">收钱方（氧化剂）</text>
          </g>
          {/* Electron transfer arrow */}
          <g opacity={o('flow')}>
            <path d="M118 82 H238" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="244,82 234,76 234,88" fill={c('flow')} />
            <rect x="142" y="56" width="76" height="20" rx="10" fill={c('flow')} fillOpacity="0.2" stroke={c('flow')} strokeWidth="1.4" />
            <text x="180" y="70" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">电子转账</text>
            <text x="180" y="112" textAnchor="middle" fill="var(--text-primary)" fontSize="10">同步发生 · 有出必有入</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="24" y="148" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">铁生锈 · 燃烧 · 锂电池充放电 · 呼吸供能</text>
          </g>
        </g>
      );

    case 'chem-catalyst':
      return (
        <g>
          {/* Uncatalyzed high barrier */}
          <g opacity={o('core')}>
            <path d="M36 140 H332 M36 140 V26" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <path d="M44 96 H98 Q180 -6 262 122 H322" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="28" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">无催化：高活化能山峰</text>
            <text x="68" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="10">反应物</text>
            <text x="294" y="114" textAnchor="middle" fill="var(--text-primary)" fontSize="10">生成物</text>
          </g>
          {/* Catalyzed tunnel */}
          <g opacity={o('flow')}>
            <path d="M98 96 Q180 48 262 122" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray="7 4" />
            <line x1="180" y1="42" x2="180" y2="74" stroke={c('flow')} strokeWidth="1.8" />
            <polygon points="180,78 175,69 185,69" fill={c('flow')} />
            <text x="180" y="106" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">催化剂挖低门槛隧道</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="28" y="152" width="304" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">起终点高度不变 · 速率暴涨 · 自身零损耗</text>
          </g>
        </g>
      );

    case 'chem-equilibrium':
      return (
        <g>
          {/* Dynamic equilibrium */}
          <g opacity={o('core')}>
            <rect x="26" y="54" width="90" height="44" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="71" y="80" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">反应物</text>

            <rect x="244" y="54" width="90" height="44" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="289" y="80" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">生成物</text>

            <line x1="124" y1="68" x2="230" y2="68" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="236,68 226,62 226,74" fill={c('core')} />
            <line x1="236" y1="86" x2="130" y2="86" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="124,86 134,80 134,92" fill={c('core')} />
            <text x="180" y="38" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">正逆速率打平（动态平衡）</text>
          </g>
          {/* Le Chatelier pushback */}
          <g opacity={o('flow')}>
            <path d="M52 124 H146" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="152,124 142,118 142,130" fill={c('flow')} />
            <text x="96" y="114" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">外界施压 / 升温</text>

            <path d="M308 124 H214" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="208,124 218,118 218,130" fill={c('flow')} />
            <text x="264" y="114" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">体系反向抵消</text>
            <text x="180" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">VS</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="24" y="148" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">勒夏特列原理 → 合成氨高压增产 · 血液缓冲</text>
          </g>
        </g>
      );

    case 'chem-gibbs':
      return (
        <g>
          {/* Balance beam: H vs TS */}
          <g opacity={o('core')}>
            <text x="180" y="26" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="800">ΔG = ΔH − TΔS</text>
            <line x1="74" y1="86" x2="286" y2="66" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="30" y="88" width="96" height="36" rx="7" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="78" y="104" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">焓 ΔH</text>
            <text x="78" y="118" textAnchor="middle" fill="var(--text-primary)" fontSize="10">求稳 · 放热</text>

            <rect x="234" y="68" width="96" height="36" rx="7" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="282" y="84" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">熵 TΔS</text>
            <text x="282" y="98" textAnchor="middle" fill="var(--text-primary)" fontSize="10">撒欢 · 混乱</text>
          </g>
          {/* Temperature fulcrum */}
          <g opacity={o('flow')}>
            <polygon points="180,78 164,116 196,116" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="108" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="800">T</text>
            <path d="M196 52 Q232 42 264 56" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="268,58 259,58 263,50" fill={c('flow')} />
            <text x="180" y="134" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">升温 T → 放大混乱度权重</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="26" y="150" width="308" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">ΔG &lt; 0 自发进行 → 冰融化 · 蛋白折叠 · 电池做功</text>
          </g>
        </g>
      );

    case 'chem-allotrope':
      return (
        <g>
          {/* Graphite layered */}
          <g opacity={o('core')}>
            <rect x="20" y="28" width="148" height="110" rx="8" fill={c('core')} fillOpacity="0.06" stroke={c('core')} strokeWidth={w('core')} />
            <text x="94" y="46" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">石墨：层状滑移</text>
            <line x1="42" y1="68" x2="146" y2="68" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="42" y1="90" x2="146" y2="90" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="42" y1="112" x2="146" y2="112" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="56" cy="68" r="3.2" fill={c('core')} />
            <circle cx="94" cy="68" r="3.2" fill={c('core')} />
            <circle cx="132" cy="68" r="3.2" fill={c('core')} />
            <circle cx="56" cy="90" r="3.2" fill={c('core')} />
            <circle cx="94" cy="90" r="3.2" fill={c('core')} />
            <circle cx="132" cy="90" r="3.2" fill={c('core')} />
            <line x1="94" y1="72" x2="94" y2="86" stroke={c('core')} strokeWidth="1.2" strokeDasharray="2 3" />
            <line x1="94" y1="94" x2="94" y2="108" stroke={c('core')} strokeWidth="1.2" strokeDasharray="2 3" />
            <text x="94" y="130" textAnchor="middle" fill="var(--text-primary)" fontSize="10">片间易滑 · 导电</text>
          </g>
          {/* Diamond 3D lattice */}
          <g opacity={o('flow')}>
            <rect x="192" y="28" width="148" height="110" rx="8" fill={c('flow')} fillOpacity="0.06" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="266" y="46" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">金刚石：立体锁死</text>
            <path d="M266 58 L234 86 L266 112 L298 86 Z M266 58 V112 M234 86 H298" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <circle cx="266" cy="58" r="4" fill={c('flow')} />
            <circle cx="234" cy="86" r="4" fill={c('flow')} />
            <circle cx="298" cy="86" r="4" fill={c('flow')} />
            <circle cx="266" cy="112" r="4" fill={c('flow')} />
            <circle cx="266" cy="86" r="4.5" fill={c('flow')} />
            <text x="266" y="130" textAnchor="middle" fill="var(--text-primary)" fontSize="10">三维刚架 · 极硬绝缘</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">同为纯碳 · 空间排列图纸决定材料命运</text>
          </g>
        </g>
      );

    case 'chem-crystal-amorphous':
      return (
        <g>
          {/* Crystalline grid */}
          <g opacity={o('core')}>
            <rect x="22" y="34" width="144" height="104" rx="8" fill={c('core')} fillOpacity="0.06" stroke={c('core')} strokeWidth={w('core')} />
            <text x="94" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">晶体：阅兵方阵</text>
            {[54, 80, 106, 132].map((x) => (
              <line key={`cv-${x}`} x1={x} y1="50" x2={x} y2="108" stroke={c('core')} strokeWidth="1.2" opacity="0.55" />
            ))}
            {[50, 79, 108].map((y) => (
              <line key={`ch-${y}`} x1="54" y1={y} x2="132" y2={y} stroke={c('core')} strokeWidth="1.2" opacity="0.55" />
            ))}
            {[54, 80, 106, 132].map((x) =>
              [50, 79, 108].map((y) => (
                <circle key={`cn-${x}-${y}`} cx={x} cy={y} r="4.2" fill={c('core')} />
              )),
            )}
            <text x="94" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="10">慢冷归队 · 固定熔点</text>
          </g>
          {/* Amorphous frozen disorder */}
          <g opacity={o('flow')}>
            <rect x="194" y="34" width="144" height="104" rx="8" fill={c('flow')} fillOpacity="0.06" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="266" y="24" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">非晶态：急冻人群</text>
            <path d="M220 56 L250 48 L280 64 L310 52 M226 84 L256 76 L286 94 L314 82 M220 56 L226 84 L244 108 L278 106 L310 102" fill="none" stroke={c('flow')} strokeWidth="1.4" className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            {[
              [220, 56], [250, 48], [280, 64], [310, 52],
              [226, 84], [256, 76], [286, 94], [314, 82],
              [244, 108], [278, 106], [310, 102],
            ].map(([x, y], i) => (
              <circle key={`an-${i}`} cx={x} cy={y} r="4.2" fill={c('flow')} />
            ))}
            <text x="266" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="10">急冻定格 · 逐渐软化</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="22" y="150" width="316" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">秩序定性格 → 单晶硅芯片 vs 玻璃与非晶合金</text>
          </g>
        </g>
      );

    case 'chem-surface-tension':
      return (
        <g>
          {/* Liquid interface forces */}
          <g opacity={o('core')}>
            <rect x="26" y="62" width="166" height="76" rx="6" fill={c('core')} fillOpacity="0.1" stroke="var(--border)" strokeWidth="1.2" />
            <line x1="26" y1="62" x2="192" y2="62" stroke={c('core')} strokeWidth={w('core')} />
            <text x="109" y="34" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">表层受力不均 → 绷紧成膜</text>
            {/* Surface molecule */}
            <circle cx="109" cy="62" r="6" fill={c('core')} />
            <line x1="84" y1="62" x2="134" y2="62" stroke={c('core')} strokeWidth="2" />
            <line x1="109" y1="68" x2="109" y2="86" stroke={c('core')} strokeWidth="2.2" />
            <polygon points="109,90 104,82 114,82" fill={c('core')} />
            {/* Bulk molecule */}
            <circle cx="109" cy="114" r="6" fill={c('core')} fillOpacity="0.7" />
            <line x1="91" y1="114" x2="127" y2="114" stroke={c('core')} strokeWidth="1.5" />
            <line x1="109" y1="96" x2="109" y2="132" stroke={c('core')} strokeWidth="1.5" />
            <text x="158" y="118" textAnchor="middle" fill="var(--text-primary)" fontSize="10">内部平衡</text>
          </g>
          {/* Droplet & Surfactant */}
          <g opacity={o('flow')}>
            <text x="276" y="34" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">缩成球与拆膜</text>
            <circle cx="276" cy="76" r="24" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <text x="276" y="80" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">最小面积</text>
            <line x1="232" y1="116" x2="320" y2="116" stroke={c('flow')} strokeWidth="1.6" strokeDasharray="4 4" />
            <text x="276" y="132" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">表面活性剂松弛张力</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="26" y="150" width="308" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">荷叶滚水珠 · 洗洁精去油 · 肺泡防塌陷</text>
          </g>
        </g>
      );

    case 'chem-polymer':
      return (
        <g>
          {/* Linear chains */}
          <g opacity={o('core')}>
            <rect x="20" y="34" width="148" height="104" rx="8" fill={c('core')} fillOpacity="0.06" stroke={c('core')} strokeWidth={w('core')} />
            <text x="94" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">线性长链（热塑）</text>
            <path d="M34 58 Q58 46 82 58 T130 58 T156 58" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M34 82 Q60 94 86 82 T134 82 T156 82" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M34 106 Q58 94 84 106 T132 106 T156 106" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="94" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="10">纠缠滑移 · 遇热可重塑</text>
          </g>
          {/* Cross-linked network */}
          <g opacity={o('flow')}>
            <rect x="192" y="34" width="148" height="104" rx="8" fill={c('flow')} fillOpacity="0.06" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="266" y="24" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">交联成网（弹力）</text>
            <path d="M206 58 Q230 46 254 58 T302 58 T328 58" fill="none" stroke={c('flow')} strokeWidth="1.8" />
            <path d="M206 82 Q232 94 258 82 T306 82 T328 82" fill="none" stroke={c('flow')} strokeWidth="1.8" />
            <path d="M206 106 Q230 94 256 106 T304 106 T328 106" fill="none" stroke={c('flow')} strokeWidth="1.8" />
            {/* Cross-link bridges */}
            <line x1="234" y1="54" x2="234" y2="86" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '4 3' : 'none'} />
            <line x1="276" y1="58" x2="276" y2="104" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '4 3' : 'none'} />
            <line x1="308" y1="82" x2="308" y2="106" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '4 3' : 'none'} />
            <circle cx="234" cy="54" r="3" fill={c('flow')} />
            <circle cx="234" cy="86" r="3" fill={c('flow')} />
            <circle cx="276" cy="58" r="3" fill={c('flow')} />
            <circle cx="276" cy="104" r="3" fill={c('flow')} />
            <text x="266" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="10">横向钉死 · 拉完回弹</text>
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="22" y="150" width="316" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">调链长与交联度 → 保鲜膜 · 轮胎橡胶 · 防弹纤维</text>
          </g>
        </g>
      );

    case 'chem-semiconductor':
      return (
        <g>
          {/* Band gap structure */}
          <g opacity={o('core')}>
            <text x="90" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">能带与禁带门槛</text>
            <rect x="30" y="34" width="120" height="28" rx="5" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="90" y="52" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">导带（空位）</text>
            <line x1="90" y1="66" x2="90" y2="98" stroke={c('core')} strokeWidth="1.5" strokeDasharray="3 3" />
            <rect x="64" y="74" width="52" height="16" rx="3" fill="#0d1320" />
            <text x="90" y="86" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">禁带门槛</text>
            <rect x="30" y="102" width="120" height="28" rx="5" fill={c('core')} fillOpacity="0.26" stroke={c('core')} strokeWidth={w('core')} />
            <text x="90" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">价带（满电子）</text>
          </g>
          {/* Doping N / P junction */}
          <g opacity={o('flow')}>
            <text x="256" y="24" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">微量掺杂与单向结</text>
            <rect x="178" y="34" width="78" height="96" rx="6" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <rect x="256" y="34" width="78" height="96" rx="6" fill={c('flow')} fillOpacity="0.06" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="217" y="52" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">多电子区</text>
            <text x="295" y="52" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">多空穴区</text>
            <circle cx="204" cy="76" r="4" fill={c('flow')} />
            <circle cx="226" cy="96" r="4" fill={c('flow')} />
            <circle cx="286" cy="76" r="4" fill="none" stroke={c('flow')} strokeWidth="2" />
            <circle cx="308" cy="96" r="4" fill="none" stroke={c('flow')} strokeWidth="2" />
            <path d="M220 116 H292" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="298,116 288,110 288,122" fill={c('flow')} />
          </g>
          {/* System bar */}
          <g opacity={o('system')}>
            <rect x="26" y="148" width="308" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">可控导电阀门 → 晶体管 · 发光二极管 · 芯片</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
