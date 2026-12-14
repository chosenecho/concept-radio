import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function PsychologyDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'dual-system':
      return (
        <g>
          {/* Two drivers */}
          <g opacity={o('core')}>
            <rect x="20" y="24" width="128" height="58" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="84" y="47" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">系统 1 · 快思考</text>
            <text x="84" y="67" textAnchor="middle" fill="var(--text-primary)" fontSize="11">本能自动驾驶 · 省油</text>

            <rect x="20" y="106" width="128" height="58" rx="8" fill="none" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="4 3" />
            <text x="84" y="129" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">系统 2 · 慢思考</text>
            <text x="84" y="149" textAnchor="middle" fill="var(--text-primary)" fontSize="11">手动挡 · 极度爱偷懒</text>
          </g>
          {/* Routing flow */}
          <g opacity={o('flow')}>
            <path d="M148 53 C186 53, 192 86, 226 86" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="228,86 218,80 218,92" fill={c('flow')} />
            <text x="190" y="42" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">90% 抢方向盘</text>

            <path d="M148 135 C186 135, 192 102, 226 102" fill="none" stroke={c('flow')} strokeWidth="1.5" strokeDasharray="4 4" />
            <polygon points="228,102 218,96 218,108" fill={c('flow')} />
            <text x="190" y="152" textAnchor="middle" fill={c('flow')} fontSize="10">撞墙才接管</text>
          </g>
          {/* Output / bias root */}
          <g opacity={o('system')}>
            <rect x="234" y="44" width="108" height="98" rx="10" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="288" y="70" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">决策输出</text>
            <text x="288" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="11">系统2常替冲动</text>
            <text x="288" y="109" textAnchor="middle" fill="var(--text-primary)" fontSize="11">写理性辩护词</text>
            <text x="288" y="131" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">偏误共同源头</text>
          </g>
        </g>
      );

    case 'confirmation-bias':
      return (
        <g>
          {/* Central bias filter */}
          <g opacity={o('core')}>
            <text x="174" y="22" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">偏心滤镜（先射箭再画靶）</text>
            <polygon points="142,34 206,34 190,144 158,144" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} strokeLinejoin="round" />
            <text x="174" y="84" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">预设</text>
            <text x="174" y="102" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">立场</text>
          </g>
          {/* Incoming evidence */}
          <g opacity={o('flow')}>
            <rect x="16" y="42" width="88" height="30" rx="6" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="60" y="61" textAnchor="middle" fill="var(--text-primary)" fontSize="11">顺耳证据 ✓</text>
            <path d="M104 57 H242" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="244,57 234,51 234,63" fill={c('flow')} />
            <text x="224" y="47" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">放大放行</text>

            <rect x="16" y="108" width="88" height="30" rx="6" fill="none" stroke={c('flow')} strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="60" y="127" textAnchor="middle" fill="var(--text-primary)" fontSize="11">打脸反证 ✗</text>
            <path d="M104 123 H146 L124 148" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="116" y="164" textAnchor="middle" fill={c('flow')} fontSize="10">直接拉黑弹开</text>
          </g>
          {/* Echo chamber */}
          <g opacity={o('system')}>
            <circle cx="294" cy="84" r="44" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <circle cx="294" cy="84" r="32" fill="none" stroke={c('system')} strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="294" y="80" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">信息茧房</text>
            <text x="294" y="98" textAnchor="middle" fill="var(--text-primary)" fontSize="10">越查越偏激</text>
            <text x="276" y="164" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">破局：主动找反证</text>
          </g>
        </g>
      );

    case 'anchoring':
      return (
        <g>
          {/* Iron anchor */}
          <g opacity={o('core')}>
            <rect x="20" y="28" width="96" height="84" rx="10" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="68" cy="50" r="8" fill="none" stroke={c('core')} strokeWidth="2" />
            <path d="M68 58 V82 M54 74 C54 86, 82 86, 82 74" fill="none" stroke={c('core')} strokeWidth="2" strokeLinecap="round" />
            <text x="68" y="102" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">第一眼铁锚</text>
            <text x="68" y="20" textAnchor="middle" fill="var(--text-primary)" fontSize="11">如：原价 999</text>
          </g>
          {/* Tethered adjustment */}
          <g opacity={o('flow')}>
            <line x1="116" y1="70" x2="334" y2="70" stroke="var(--border)" strokeWidth="2" />
            <path d="M116 70 H194" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : '4 3'} />
            <circle cx="198" cy="70" r="10" fill={c('flow')} fillOpacity="0.25" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="198" y="48" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">微调判断</text>
            <text x="198" y="96" textAnchor="middle" fill={c('flow')} fontSize="10">永远调不到位</text>

            <circle cx="316" cy="70" r="7" fill="none" stroke={c('flow')} strokeWidth="1.6" strokeDasharray="2 2" />
            <text x="316" y="48" textAnchor="middle" fill="var(--text-primary)" fontSize="11">真实价值</text>
            <text x="316" y="96" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">触不到</text>
          </g>
          {/* Pricing power & break */}
          <g opacity={o('system')}>
            <rect x="44" y="124" width="272" height="48" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="144" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">先出价者抢占定价权</text>
            <text x="180" y="162" textAnchor="middle" fill="var(--text-primary)" fontSize="11">破局：心里先砍断对方铁锚，独立重算</text>
          </g>
        </g>
      );

    case 'loss-aversion':
      return (
        <g>
          {/* Prospect theory asymmetric curve */}
          <g opacity={o('core')}>
            <line x1="22" y1="84" x2="210" y2="84" stroke="var(--border)" strokeWidth="1.4" />
            <line x1="116" y1="22" x2="116" y2="164" stroke="var(--border)" strokeWidth="1.4" />
            <path d="M116 84 Q156 56, 204 46" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M116 84 Q92 132, 46 158" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="172" y="38" textAnchor="middle" fill="var(--text-primary)" fontSize="11">+100 浅喜</text>
            <text x="64" y="142" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">-100 剧痛</text>
            <text x="64" y="158" textAnchor="middle" fill={c('core')} fontSize="10">痛感 ≈ 2 倍</text>
          </g>
          {/* Sunk cost vortex */}
          <g opacity={o('flow')}>
            <circle cx="288" cy="68" r="38" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <text x="288" y="64" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">沉没成本</text>
            <text x="288" y="81" textAnchor="middle" fill="var(--text-primary)" fontSize="10">死不认赔</text>
            <text x="288" y="96" textAnchor="middle" fill={c('flow')} fontSize="10">继续往里砸</text>
          </g>
          {/* Cut loss */}
          <g opacity={o('system')}>
            <rect x="228" y="124" width="118" height="46" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="287" y="144" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">一刀斩断止损</text>
            <text x="287" y="161" textAnchor="middle" fill="var(--text-primary)" fontSize="10">只看未来值不值</text>
          </g>
        </g>
      );

    case 'cognitive-dissonance':
      return (
        <g>
          {/* Clash between belief and action */}
          <g opacity={o('core')}>
            <rect x="22" y="26" width="112" height="50" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="78" y="48" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">脑中信念</text>
            <text x="78" y="65" textAnchor="middle" fill="var(--text-primary)" fontSize="11">我是理性聪明人</text>

            <rect x="226" y="26" width="112" height="50" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="282" y="48" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">实际行为</text>
            <text x="282" y="65" textAnchor="middle" fill="var(--text-primary)" fontSize="11">冲动买单踩了坑</text>

            <path d="M144 51 L162 41 L156 54 L176 44 L170 57 L190 48 L216 51" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="22" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">拧巴 · 灼烧感</text>
          </g>
          {/* Default escape: rationalize */}
          <g opacity={o('flow')}>
            <path d="M168 70 Q132 96, 106 118" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="104,120 115,116 108,108" fill={c('flow')} />
            <rect x="22" y="122" width="144" height="50" rx="8" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="94" y="143" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">默认逃生：篡改想法</text>
            <text x="94" y="161" textAnchor="middle" fill="var(--text-primary)" fontSize="10">编借口圆谎 · 吃不到说酸</text>
          </g>
          {/* Real growth: change behavior */}
          <g opacity={o('system')}>
            <path d="M192 70 Q228 96, 254 118" fill="none" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <polygon points="256,120 245,116 252,108" fill={c('system')} />
            <rect x="194" y="122" width="144" height="50" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="266" y="143" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">真成长：忍痛改行为</text>
            <text x="266" y="161" textAnchor="middle" fill="var(--text-primary)" fontSize="10">不自我洗脑 · 打破偏误</text>
          </g>
        </g>
      );

    case 'learned-helplessness':
      return (
        <g>
          {/* Cage with repeated shocks */}
          <g opacity={o('core')}>
            <text x="86" y="22" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">连续不可控受挫</text>
            <path d="M26 34 H146 V64 M146 122 V146 H26 V34" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="56" y1="34" x2="56" y2="146" stroke={c('core')} strokeWidth="1.2" opacity="0.5" />
            <line x1="86" y1="34" x2="86" y2="146" stroke={c('core')} strokeWidth="1.2" opacity="0.5" />
            <line x1="116" y1="34" x2="116" y2="146" stroke={c('core')} strokeWidth="1.2" opacity="0.5" />
            <circle cx="86" cy="110" r="16" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <text x="86" y="114" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">认命</text>
          </g>
          {/* Open door yet paralyzed */}
          <g opacity={o('flow')}>
            <line x1="146" y1="64" x2="178" y2="44" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="184" y="38" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">牢门已大开</text>
            <path d="M112 94 H198" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : '4 4'} />
            <polygon points="200,94 190,88 190,100" fill={c('flow')} />
            <text x="148" y="168" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">绝望焊成习惯 · 连试都不敢</text>
          </g>
          {/* Micro wins recovery */}
          <g opacity={o('system')}>
            <rect x="220" y="108" width="122" height="32" rx="6" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="281" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="11">1. 微小可控胜利</text>

            <rect x="220" y="64" width="122" height="32" rx="6" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth={w('system')} />
            <text x="281" y="84" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">2. 重启掌控感</text>

            <path d="M281 108 V98" stroke={c('system')} strokeWidth="2" />
            <text x="281" y="52" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">破局阶梯 ↑</text>
          </g>
        </g>
      );

    case 'prisoners-dilemma':
      return (
        <g>
          {/* 2x2 Payoff Matrix */}
          <g opacity={o('core')}>
            <text x="122" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">B 合作</text>
            <text x="196" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">B 背叛</text>
            <text x="48" y="68" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">A 合作</text>
            <text x="48" y="122" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">A 背叛</text>

            <rect x="84" y="34" width="150" height="112" rx="6" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="159" y1="34" x2="159" y2="146" stroke={c('core')} strokeWidth="1.4" />
            <line x1="84" y1="90" x2="234" y2="90" stroke={c('core')} strokeWidth="1.4" />

            <text x="122" y="60" textAnchor="middle" fill="var(--text-primary)" fontSize="11">轻判 · 轻判</text>
            <text x="122" y="76" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">(-1, -1)</text>
            <text x="196" y="66" textAnchor="middle" fill="var(--text-primary)" fontSize="11">(-10, 0)</text>
            <text x="122" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="11">(0, -10)</text>
            <text x="196" y="114" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">重判 · 重判</text>
            <text x="196" y="130" textAnchor="middle" fill={c('core')} fontSize="10">(-5, -5)</text>
          </g>
          {/* Dominant strategy convergence */}
          <g opacity={o('flow')}>
            <rect x="161" y="92" width="71" height="52" rx="4" fill={c('flow')} fillOpacity="0.2" stroke={c('flow')} strokeWidth={w('flow')} />
            <path d="M122 82 V102 M148 118 H166" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <text x="159" y="168" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">各自算私账 → 锁死双输</text>
          </g>
          {/* Repeated game solution */}
          <g opacity={o('system')}>
            <rect x="250" y="38" width="94" height="108" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="297" y="62" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">破局之道</text>
            <text x="297" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="11">变长期重复</text>
            <text x="297" y="102" textAnchor="middle" fill="var(--text-primary)" fontSize="11">加背叛惩罚</text>
            <text x="297" y="126" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">信任才长出</text>
          </g>
        </g>
      );

    case 'nash-equilibrium':
      return (
        <g>
          {/* Central locked equilibrium */}
          <g opacity={o('core')}>
            <circle cx="180" cy="76" r="42" fill={c('core')} fillOpacity="0.15" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="72" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">纳什均衡</text>
            <text x="180" y="90" textAnchor="middle" fill="var(--text-primary)" fontSize="11">原地死锁</text>
          </g>
          {/* Unilateral deviation bounces back */}
          <g opacity={o('flow')}>
            <path d="M136 62 C92 38, 66 56, 66 76 C66 96, 92 110, 134 90" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="136,89 125,86 129,96" fill={c('flow')} />
            <text x="64" y="34" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">A 单方变招</text>
            <text x="64" y="116" textAnchor="middle" fill="var(--text-primary)" fontSize="10">更吃亏 · 弹回</text>

            <path d="M224 62 C268 38, 294 56, 294 76 C294 96, 268 110, 226 90" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="224,89 235,86 231,96" fill={c('flow')} />
            <text x="296" y="34" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">B 单方变招</text>
            <text x="296" y="116" textAnchor="middle" fill="var(--text-primary)" fontSize="10">更吃亏 · 弹回</text>
          </g>
          {/* Break bad equilibrium */}
          <g opacity={o('system')}>
            <rect x="36" y="134" width="288" height="40" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="151" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">稳定 ≠ 过得好（烂局也能稳如泰山）</text>
            <text x="180" y="166" textAnchor="middle" fill="var(--text-primary)" fontSize="10">打破坏均衡：靠外力改规则，引入新奖惩</text>
          </g>
        </g>
      );

    case 'tragedy-of-commons':
      return (
        <g>
          {/* Shared pasture */}
          <g opacity={o('core')}>
            <ellipse cx="180" cy="86" rx="70" ry="34" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <ellipse cx="180" cy="86" rx="44" ry="18" fill="none" stroke={c('core')} strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="180" y="83" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">公共草场</text>
            <text x="180" y="99" textAnchor="middle" fill="var(--text-primary)" fontSize="10">免费开放 · 越啃越秃</text>
          </g>
          {/* Individual rational extraction */}
          <g opacity={o('flow')}>
            <rect x="22" y="22" width="74" height="28" rx="6" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="59" y="40" textAnchor="middle" fill="var(--text-primary)" fontSize="10">牧民 A +羊</text>
            <path d="M96 42 L126 62" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />

            <rect x="264" y="22" width="74" height="28" rx="6" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="301" y="40" textAnchor="middle" fill="var(--text-primary)" fontSize="10">牧民 B +羊</text>
            <path d="M264 42 L234 62" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />

            <rect x="22" y="102" width="74" height="28" rx="6" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="59" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="10">牧民 C +羊</text>
            <path d="M96 112 L120 100" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />

            <rect x="264" y="102" width="74" height="28" rx="6" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="301" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="10">牧民 D +羊</text>
            <path d="M264 112 L240 100" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />

            <text x="180" y="34" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">收益独吞 · 成本公摊</text>
          </g>
          {/* Governance fix */}
          <g opacity={o('system')}>
            <rect x="28" y="142" width="304" height="34" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="163" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">多人囚徒困境 → 治本：明晰产权 · 硬核限额</text>
          </g>
        </g>
      );

    case 'adverse-selection':
      return (
        <g>
          {/* Pre-contract hidden info */}
          <g opacity={o('core')}>
            <rect x="18" y="34" width="96" height="106" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="66" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">签约前暗箱</text>
            <text x="66" y="64" textAnchor="middle" fill="var(--text-primary)" fontSize="11">★ 好车（优品）</text>
            <text x="66" y="92" textAnchor="middle" fill={c('core')} fontSize="18" fontWeight="800">?</text>
            <text x="66" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="11">▲ 事故车（次品）</text>
          </g>
          {/* Lemon market downward loop */}
          <g opacity={o('flow')}>
            <rect x="130" y="34" width="108" height="30" rx="6" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="184" y="53" textAnchor="middle" fill="var(--text-primary)" fontSize="11">买家怕坑只出低价</text>

            <path d="M184 64 V82" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '4 3' : 'none'} />
            <polygon points="184,84 179,76 189,76" fill={c('flow')} />

            <rect x="130" y="84" width="108" height="30" rx="6" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="184" y="103" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">好车亏本退出市场</text>

            <path d="M184 114 V132" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '4 3' : 'none'} />
            <polygon points="184,134 179,126 189,126" fill={c('flow')} />

            <rect x="130" y="134" width="108" height="30" rx="6" fill={c('flow')} fillOpacity="0.2" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="184" y="153" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">只剩满地次品</text>
          </g>
          {/* Signaling & certification */}
          <g opacity={o('system')}>
            <rect x="254" y="34" width="88" height="130" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="298" y="60" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">照亮暗箱</text>
            <text x="298" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="11">第三方认证</text>
            <text x="298" y="110" textAnchor="middle" fill="var(--text-primary)" fontSize="11">质保承诺</text>
            <text x="298" y="134" textAnchor="middle" fill="var(--text-primary)" fontSize="11">信号传递</text>
          </g>
        </g>
      );

    case 'moral-hazard':
      return (
        <g>
          {/* Principal & Agent */}
          <g opacity={o('core')}>
            <rect x="22" y="28" width="114" height="54" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="79" y="50" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">委托人（老板）</text>
            <text x="79" y="68" textAnchor="middle" fill="var(--text-primary)" fontSize="11">掏钱 · 扛兜底</text>

            <rect x="224" y="28" width="114" height="54" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="281" y="50" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">代理人（干活）</text>
            <text x="281" y="68" textAnchor="middle" fill="var(--text-primary)" fontSize="11">操作 · 拿奖金</text>

            <line x1="136" y1="55" x2="224" y2="55" stroke={c('core')} strokeWidth="1.6" strokeDasharray="4 3" />
            <text x="180" y="45" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">签约后</text>
          </g>
          {/* Post-contract hidden action & risk transfer */}
          <g opacity={o('flow')}>
            <path d="M281 82 C281 116, 224 116, 180 116 C136 116, 79 116, 79 86" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="79,84 73,94 85,94" fill={c('flow')} />
            <text x="180" y="106" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">爽归自己 · 爆雷全甩给委托人</text>
          </g>
          {/* Incentive alignment */}
          <g opacity={o('system')}>
            <rect x="26" y="134" width="308" height="40" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="152" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">靠人品管不住 → 把利益焊死</text>
            <text x="180" y="167" textAnchor="middle" fill="var(--text-primary)" fontSize="10">股权绑定 · 免赔额共担 · 透明监督</text>
          </g>
        </g>
      );

    case 'path-dependence':
      return (
        <g>
          {/* Early fork */}
          <g opacity={o('core')}>
            <circle cx="38" cy="88" r="9" fill={c('core')} fillOpacity="0.25" stroke={c('core')} strokeWidth={w('core')} />
            <text x="38" y="68" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">偶然起点</text>
            <path d="M47 84 C94 56, 152 44, 236 44" fill="none" stroke={c('core')} strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="156" y="36" textAnchor="middle" fill="var(--svg-muted)" fontSize="11">更优的新路（转不过去）</text>
            <path d="M47 92 C92 118, 146 132, 238 132" fill="none" stroke={c('core')} strokeWidth={w('core')} />
          </g>
          {/* Deepening rut / positive feedback */}
          <g opacity={o('flow')}>
            <path d="M88 112 C132 134, 184 142, 238 142" fill="none" stroke={c('flow')} strokeWidth="4.2" opacity="0.35" />
            <path d="M88 112 C132 130, 184 134, 238 134" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="242,134 232,128 232,140" fill={c('flow')} />
            <text x="148" y="106" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">正反馈加深老车辙</text>
            <text x="148" y="162" textAnchor="middle" fill={c('flow')} fontSize="10">切换成本滚成雪球</text>
          </g>
          {/* Lock-in & generational leap */}
          <g opacity={o('system')}>
            <rect x="248" y="34" width="96" height="124" rx="10" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="296" y="58" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">锁定效应</text>
            <text x="296" y="82" textAnchor="middle" fill="var(--text-primary)" fontSize="10">沉没成本</text>
            <text x="296" y="98" textAnchor="middle" fill="var(--text-primary)" fontSize="10">× 纳什均衡</text>
            <line x1="264" y1="112" x2="328" y2="112" stroke="var(--border)" strokeWidth="1" />
            <text x="296" y="132" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">破局靠</text>
            <text x="296" y="148" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">代际跃迁</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
