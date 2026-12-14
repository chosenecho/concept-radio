import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function BusinessDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'biz-value-chain':
      return (
        <g>
          {/* Profit pool bars & key nodes */}
          <g opacity={o('core')}>
            <rect x="24" y="30" width="64" height="26" rx="6" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="56" y="47" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">核心研发</text>

            <rect x="106" y="30" width="64" height="26" rx="6" fill="#0d1320" stroke="var(--border)" strokeWidth="1.4" />
            <text x="138" y="47" textAnchor="middle" fill="var(--text-primary)" fontSize="11">制造组装</text>

            <rect x="190" y="30" width="64" height="26" rx="6" fill="#0d1320" stroke="var(--border)" strokeWidth="1.4" />
            <text x="222" y="47" textAnchor="middle" fill="var(--text-primary)" fontSize="11">物流履约</text>

            <rect x="272" y="30" width="64" height="26" rx="6" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="304" y="47" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">品牌渠道</text>

            {/* Profit bars */}
            <rect x="40" y="76" width="32" height="62" rx="4" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth={w('core')} />
            <text x="56" y="110" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">高利</text>

            <rect x="122" y="114" width="32" height="24" rx="4" fill="var(--svg-muted)" fillOpacity="0.2" stroke="var(--border)" strokeWidth="1.3" />
            <text x="138" y="130" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">微利</text>

            <rect x="206" y="116" width="32" height="22" rx="4" fill="var(--svg-muted)" fillOpacity="0.2" stroke="var(--border)" strokeWidth="1.3" />
            <text x="222" y="131" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">微利</text>

            <rect x="288" y="72" width="32" height="66" rx="4" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth={w('core')} />
            <text x="304" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">暴利</text>
          </g>

          {/* Value flow & smiling curve */}
          <g opacity={o('flow')}>
            <path d="M88 43 H102" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <polygon points="106,43 99,39 99,47" fill={c('flow')} />
            <path d="M170 43 H186" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <polygon points="190,43 183,39 183,47" fill={c('flow')} />
            <path d="M254 43 H268" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <polygon points="272,43 265,39 265,47" fill={c('flow')} />

            <path d="M56 72 Q180 144 304 68" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : '4 3'} />
            <text x="180" y="96" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">微笑曲线利润分布</text>
          </g>

          {/* System summary */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">利润集中于卡脖子环节 · 选对站位再筑壁垒</text>
          </g>
        </g>
      );

    case 'biz-unit-economics':
      return (
        <g>
          {/* CAC vs LTV bars */}
          <g opacity={o('core')}>
            <line x1="26" y1="136" x2="188" y2="136" stroke="var(--border)" strokeWidth="1.4" />
            <rect x="42" y="92" width="52" height="44" rx="5" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="68" y="118" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">获客成本</text>
            <text x="68" y="84" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">先掏本钱</text>

            <rect x="116" y="42" width="52" height="94" rx="5" fill={c('core')} fillOpacity="0.26" stroke={c('core')} strokeWidth={w('core')} />
            <text x="142" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">终身毛利</text>
            <text x="142" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">持续回报</text>
          </g>

          {/* Payback curve */}
          <g opacity={o('flow')}>
            <path d="M206 136 H338 M206 136 V34" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <line x1="206" y1="92" x2="336" y2="92" stroke="var(--svg-muted)" strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="334" y="87" textAnchor="end" fill="var(--svg-muted)" fontSize="10">回本线</text>

            <path d="M210 128 Q248 110 274 88 T332 42" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <circle cx="270" cy="92" r="4" fill={c('flow')} />
            <text x="272" y="114" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">复购回本点</text>
            <text x="272" y="34" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">单客现金流曲线</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">单笔账算得过才配扩张 · 亏本放量只会加速烧死</text>
          </g>
        </g>
      );

    case 'biz-scale-scope':
      return (
        <g>
          {/* Economies of Scale */}
          <g opacity={o('core')}>
            <rect x="20" y="24" width="150" height="118" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="95" y="42" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">规模经济</text>
            <path d="M36 124 H156 M36 124 V54" fill="none" stroke="var(--border)" strokeWidth="1.3" />
            <path d="M42 60 Q76 112 150 118" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="108" y="82" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">单件成本暴跌</text>
            <text x="96" y="136" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">同款放量摊薄固定投入</text>
          </g>

          {/* Economies of Scope */}
          <g opacity={o('flow')}>
            <rect x="190" y="24" width="150" height="118" rx="8" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="265" y="42" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">范围经济</text>

            <rect x="202" y="54" width="36" height="22" rx="4" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth="1.4" />
            <text x="220" y="69" textAnchor="middle" fill="var(--text-primary)" fontSize="10">品A</text>
            <rect x="247" y="54" width="36" height="22" rx="4" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth="1.4" />
            <text x="265" y="69" textAnchor="middle" fill="var(--text-primary)" fontSize="10">品B</text>
            <rect x="292" y="54" width="36" height="22" rx="4" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth="1.4" />
            <text x="310" y="69" textAnchor="middle" fill="var(--text-primary)" fontSize="10">品C</text>

            <path d="M265 104 L220 78 M265 104 V78 M265 104 L310 78" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />

            <rect x="206" y="104" width="118" height="26" rx="5" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.6" />
            <text x="265" y="121" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">共用品牌 / 渠道 / 物流</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">低成本优势赋能价格战与研发，化作护城河与飞轮燃料</text>
          </g>
        </g>
      );

    case 'biz-positioning':
      return (
        <g>
          {/* Narrow mind shelf */}
          <g opacity={o('core')}>
            <rect x="176" y="26" width="160" height="114" rx="10" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="256" y="44" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">顾客心智货架（极窄）</text>

            <rect x="190" y="54" width="132" height="24" rx="5" fill={c('core')} fillOpacity="0.26" stroke={c('core')} strokeWidth={w('core')} />
            <text x="256" y="70" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">第一联想：心智钉子</text>

            <rect x="190" y="84" width="132" height="20" rx="4" fill="var(--svg-muted)" fillOpacity="0.12" stroke="var(--border)" strokeWidth="1.2" />
            <text x="256" y="98" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">第二顺位：备选品牌</text>

            <rect x="190" y="110" width="132" height="20" rx="4" fill="none" stroke="var(--border)" strokeWidth="1" strokeDasharray="3 3" />
            <text x="256" y="124" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">其余全被大脑自动过滤</text>
          </g>

          {/* Sharp wedge vs noisy pitches */}
          <g opacity={o('flow')}>
            <path d="M24 66 H166" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="174,66 162,59 162,73" fill={c('flow')} />
            <text x="94" y="54" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">聚焦单一尖锐卖点</text>

            <path d="M26 102 L146 96" fill="none" stroke="var(--svg-muted)" strokeWidth="1.3" strokeDasharray="3 3" />
            <path d="M26 116 L146 118" fill="none" stroke="var(--svg-muted)" strokeWidth="1.3" strokeDasharray="3 3" />
            <path d="M150 92 L162 104 M162 92 L150 104" stroke="var(--svg-muted)" strokeWidth="1.6" />
            <text x="86" y="134" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">什么都想卖 = 谁都记不住</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">钉死第一联想：大幅降获客费，成为品牌护城河前哨</text>
          </g>
        </g>
      );

    case 'biz-moat-switching':
      return (
        <g>
          {/* Castle & moat */}
          <g opacity={o('core')}>
            <rect x="116" y="34" width="96" height="58" rx="7" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="164" y="59" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">核心利润城</text>
            <text x="164" y="77" textAnchor="middle" fill="var(--text-primary)" fontSize="10">长期超额回报</text>

            <path d="M98 62 V114 Q164 134 230 114 V62" fill="none" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="5 3" />
            <text x="164" y="114" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">结构性护城河</text>

            {/* Blocked competitor */}
            <path d="M24 68 H84" fill="none" stroke="var(--svg-muted)" strokeWidth="1.6" />
            <path d="M84 60 L94 76 M94 60 L84 76" stroke={c('core')} strokeWidth="2.2" />
            <text x="54" y="54" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">低价抄袭</text>
            <text x="54" y="88" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">被挡在门外</text>
          </g>

          {/* Switching cost tethers */}
          <g opacity={o('flow')}>
            <rect x="272" y="48" width="66" height="44" rx="8" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="305" y="67" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">老客户</text>
            <text x="305" y="83" textAnchor="middle" fill="var(--text-primary)" fontSize="10">懒得搬家</text>

            <path d="M214 54 H270" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <path d="M214 70 H270" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <path d="M214 86 H270" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <text x="242" y="46" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">数据</text>
            <text x="242" y="67" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">习惯</text>
            <text x="242" y="100" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">接口锁定</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">外防对手抄家 + 内锁迁移代价 = 长期定价权</text>
          </g>
        </g>
      );

    case 'biz-network-effect':
      return (
        <g>
          {/* Sparse vs Dense mesh */}
          <g opacity={o('core')}>
            <line x1="40" y1="76" x2="90" y2="76" stroke="var(--svg-muted)" strokeWidth="1.6" />
            <circle cx="40" cy="76" r="8" fill="#0d1320" stroke="var(--svg-muted)" strokeWidth="1.6" />
            <circle cx="90" cy="76" r="8" fill="#0d1320" stroke="var(--svg-muted)" strokeWidth="1.6" />
            <text x="65" y="106" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">2人 = 1条线</text>
            <text x="65" y="122" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">冷清低价值</text>

            {/* 5-node full mesh */}
            <path
              d="M174 36 L220 68 L202 120 L146 120 L128 68 Z M174 36 L202 120 M174 36 L146 120 M220 68 L146 120 M220 68 L128 68 M202 120 L128 68"
              fill="none"
              stroke={c('core')}
              strokeWidth={active === 'core' ? 1.8 : 1.1}
              opacity="0.75"
            />
            <circle cx="174" cy="36" r="7" fill={c('core')} />
            <circle cx="220" cy="68" r="7" fill={c('core')} />
            <circle cx="202" cy="120" r="7" fill={c('core')} />
            <circle cx="146" cy="120" r="7" fill={c('core')} />
            <circle cx="128" cy="68" r="7" fill={c('core')} />
            <text x="174" y="140" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">5人 = 10条线（越多人越香）</text>
          </g>

          {/* Exponential value curve */}
          <g opacity={o('flow')}>
            <path d="M254 128 H340 M254 128 V38" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <path d="M258 124 Q298 118 318 82 T336 42" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="338,38 330,45 340,48" fill={c('flow')} />
            <text x="296" y="34" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">连接数暴涨</text>
            <text x="296" y="140" textAnchor="middle" fill={c('flow')} fontSize="10">新人抬高全网价值</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">跨过临界规模后强者恒强，极易走向赢家通吃</text>
          </g>
        </g>
      );

    case 'biz-two-sided-market':
      return (
        <g>
          {/* Two sides & platform */}
          <g opacity={o('core')}>
            <rect x="22" y="54" width="84" height="50" rx="8" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="64" y="75" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">供给端</text>
            <text x="64" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="10">商家 / 司机</text>

            <rect x="138" y="58" width="84" height="42" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="83" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">撮合平台</text>

            <rect x="254" y="54" width="84" height="50" rx="8" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="296" y="75" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">需求端</text>
            <text x="296" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="10">买家 / 乘客</text>
          </g>

          {/* Cross-side loops & cold start */}
          <g opacity={o('flow')}>
            <path d="M96 50 Q180 18 264 50" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="268,52 258,44 256,54" fill={c('flow')} />
            <text x="180" y="28" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">供给越全 → 吸来更多买家</text>

            <path d="M264 108 Q180 140 96 108" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="92,106 102,114 104,104" fill={c('flow')} />
            <text x="180" y="136" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">客流越旺 → 引来更多商家</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">冷启动破局：先砸穿单边或局部高密度，再点燃双边</text>
          </g>
        </g>
      );

    case 'biz-flywheel':
      return (
        <g>
          {/* 4-node closed flywheel */}
          <g opacity={o('core')}>
            <circle cx="180" cy="84" r="24" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="88" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">惯性</text>

            <rect x="130" y="20" width="100" height="24" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="36" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">更低价与好体验</text>

            <rect x="246" y="72" width="94" height="24" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="293" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">客流暴涨</text>

            <rect x="130" y="124" width="100" height="24" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="140" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">更多商家与品类</text>

            <rect x="20" y="72" width="94" height="24" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="67" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">摊薄物流成本</text>
          </g>

          {/* Clockwise reinforcing arrows */}
          <g opacity={o('flow')}>
            <path d="M234 34 Q282 40 290 66" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="291,70 284,61 295,60" fill={c('flow')} />

            <path d="M290 100 Q282 128 236 134" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="232,135 241,129 242,139" fill={c('flow')} />

            <path d="M126 134 Q78 128 70 102" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="69,98 76,107 65,108" fill={c('flow')} />

            <path d="M70 68 Q78 40 124 34" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="128,33 119,39 118,29" fill={c('flow')} />
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="156" width="312" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">每步输出喂给下一步：前期极费力，转顺后自加速</text>
          </g>
        </g>
      );

    case 'biz-pmf':
      return (
        <g>
          {/* Before PMF: hard push */}
          <g opacity={o('core')}>
            <rect x="20" y="26" width="144" height="114" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.5" />
            <text x="92" y="44" textAnchor="middle" fill="var(--svg-muted)" fontSize="11" fontWeight="700">匹配前：费力硬推</text>

            <rect x="34" y="66" width="52" height="34" rx="5" fill="var(--svg-muted)" fillOpacity="0.16" stroke="var(--svg-muted)" strokeWidth="1.4" />
            <text x="60" y="87" textAnchor="middle" fill="var(--text-primary)" fontSize="10">产品</text>

            <path d="M90 83 H118" fill="none" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="3 3" />
            <polygon points="122,83 114,78 114,88" fill={c('core')} />
            <circle cx="140" cy="83" r="12" fill="none" stroke="var(--svg-muted)" strokeWidth="1.4" />
            <text x="140" y="87" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">客</text>

            <text x="92" y="124" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">停广告就凉 · 留存见底</text>
          </g>

          {/* After PMF: market pull */}
          <g opacity={o('flow')}>
            <rect x="196" y="26" width="144" height="114" rx="8" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="268" y="44" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">匹配后：市场狂抢</text>

            <rect x="242" y="66" width="52" height="34" rx="6" fill={c('flow')} fillOpacity="0.24" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="268" y="87" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">产品</text>

            <path d="M206 66 L236 76" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <path d="M206 100 L236 90" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <path d="M330 66 L300 76" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <path d="M330 100 L300 90" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />

            <text x="268" y="124" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">自然留存 + 口碑拉新</text>
          </g>

          {/* Divider arrow */}
          <path d="M168 83 H190" fill="none" stroke={c('core')} strokeWidth="1.8" />
          <polygon points="194,83 186,78 186,88" fill={c('core')} />

          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">增长分水岭：先踩中真需求，再放手砸钱推飞轮</text>
          </g>
        </g>
      );

    case 'biz-mvp-iteration':
      return (
        <g>
          {/* Big waterfall gamble */}
          <g opacity={o('core')}>
            <rect x="20" y="28" width="116" height="112" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="4 3" />
            <text x="78" y="48" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">闭门憋大招</text>
            <rect x="34" y="60" width="88" height="32" rx="5" fill="var(--svg-muted)" fillOpacity="0.14" stroke="var(--border)" strokeWidth="1.3" />
            <text x="78" y="80" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">耗时三年造航母</text>
            <text x="78" y="114" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">下水无人买单</text>
            <text x="78" y="130" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">一次豪赌归零</text>
          </g>

          {/* Lean MVP loop */}
          <g opacity={o('flow')}>
            <rect x="154" y="24" width="186" height="118" rx="8" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="247" y="42" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">极简试错闭环</text>

            <rect x="206" y="50" width="82" height="24" rx="5" fill={c('flow')} fillOpacity="0.2" stroke={c('flow')} strokeWidth="1.5" />
            <text x="247" y="66" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">极简版本下水</text>

            <rect x="256" y="106" width="74" height="24" rx="5" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.4" />
            <text x="293" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="10">测真实数据</text>

            <rect x="164" y="106" width="74" height="24" rx="5" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.4" />
            <text x="201" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="10">加码或掉头</text>

            <path d="M290 66 Q308 82 298 102" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="296,105 294,96 303,99" fill={c('flow')} />

            <path d="M254 118 H242" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <polygon points="238,118 245,114 245,122" fill={c('flow')} />

            <path d="M196 104 Q186 82 204 66" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="207,63 198,65 204,72" fill={c('flow')} />
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">用最小试错成本买最贵认知，在烧光子弹前撞上匹配</text>
          </g>
        </g>
      );

    case 'biz-disruptive-innovation':
      return (
        <g>
          {/* Axes & Incumbent trajectory */}
          <g opacity={o('core')}>
            <path d="M44 138 H334 M44 138 V26" fill="none" stroke="var(--border)" strokeWidth="1.5" />
            <text x="34" y="36" textAnchor="end" fill="var(--svg-muted)" fontSize="10">性能</text>
            <text x="334" y="132" textAnchor="end" fill="var(--svg-muted)" fontSize="10">时间</text>

            {/* Mainstream demand band */}
            <path d="M48 92 L326 62" fill="none" stroke="var(--svg-muted)" strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="128" y="78" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">主流用户够用线</text>

            {/* Incumbent overshooting */}
            <path d="M52 68 L318 32" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="324,31 314,28 316,37" fill={c('core')} />
            <text x="234" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">老巨头追逐高端溢价</text>
          </g>

          {/* Disruptor climbing from low end */}
          <g opacity={o('flow')}>
            <path d="M56 130 Q162 122 296 48" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="302,45 291,45 296,54" fill={c('flow')} />

            <circle cx="232" cy="72" r="5" fill={c('flow')} />
            <text x="272" y="88" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">跨过够用线洗牌</text>
            <text x="112" y="128" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">低端/空白切入（便宜省事）</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">现有高利润包袱绑住巨头手脚，新物种从脚底完成抄家</text>
          </g>
        </g>
      );

    case 'biz-ecosystem-lockin':
      return (
        <g>
          {/* Ecosystem web */}
          <g opacity={o('core')}>
            <circle cx="118" cy="84" r="54" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="5 3" />
            <circle cx="118" cy="84" r="24" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="118" y="82" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">底层</text>
            <text x="118" y="94" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">平台</text>

            <rect x="96" y="20" width="44" height="20" rx="4" fill="#0d1320" stroke={c('core')} strokeWidth="1.4" />
            <text x="118" y="34" textAnchor="middle" fill="var(--text-primary)" fontSize="10">硬件</text>

            <rect x="154" y="74" width="44" height="20" rx="4" fill="#0d1320" stroke={c('core')} strokeWidth="1.4" />
            <text x="176" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="10">开发者</text>

            <rect x="96" y="128" width="44" height="20" rx="4" fill="#0d1320" stroke={c('core')} strokeWidth="1.4" />
            <text x="118" y="142" textAnchor="middle" fill="var(--text-primary)" fontSize="10">服务</text>

            <rect x="38" y="74" width="44" height="20" rx="4" fill="#0d1320" stroke={c('core')} strokeWidth="1.4" />
            <text x="60" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="10">用户</text>
          </g>

          {/* Toll / Take rate pipe */}
          <g opacity={o('flow')}>
            <path d="M214 68 H332" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="338,68 329,63 329,73" fill={c('flow')} />
            <text x="276" y="56" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">全生态交易流水</text>

            <rect x="254" y="58" width="44" height="20" rx="4" fill="#0d1320" stroke={c('flow')} strokeWidth="1.6" />
            <text x="276" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="10">关卡</text>

            <path d="M276 78 V116" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <polygon points="276,122 271,113 281,113" fill={c('flow')} />
            <rect x="228" y="122" width="96" height="22" rx="5" fill={c('flow')} fillOpacity="0.2" stroke={c('flow')} strokeWidth="1.5" />
            <text x="276" y="137" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">按比例抽成过路费</text>
          </g>

          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="154" width="312" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="170" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">顶级利润池 · 但抽水过狠会逼反伙伴并引来监管</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
