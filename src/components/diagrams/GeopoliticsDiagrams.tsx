import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function GeopoliticsDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'geo-sea-land-power':
      return (
        <g>
          {/* Land fortress & Sea fleet */}
          <g opacity={o('core')}>
            <rect x="22" y="42" width="112" height="90" rx="10" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="78" y="68" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">陆权腹地</text>
            <text x="78" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11">广袤纵深 · 重装堡垒</text>
            <line x1="36" y1="106" x2="120" y2="106" stroke={c('core')} strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="78" y="122" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">铁路网与内陆补给</text>

            <rect x="226" y="42" width="112" height="90" rx="10" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="282" y="68" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">海权洋面</text>
            <text x="282" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11">机动舰队 · 远洋贸易</text>
            <path d="M240 108 Q254 100 268 108 T296 108 T324 108" fill="none" stroke={c('core')} strokeWidth="1.6" />
            <text x="282" y="124" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">海峡基地与航道控制</text>
          </g>
          {/* Projection arrows */}
          <g opacity={o('flow')}>
            <path d="M136 74 H168" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="173,74 165,69 165,79" fill={c('flow')} />
            <path d="M224 102 H192" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="187,102 195,97 195,107" fill={c('flow')} />
            <text x="180" y="28" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">陆路外推 vs 海洋围堵</text>
          </g>
          {/* Rimland clash zone */}
          <g opacity={o('system')}>
            <rect x="150" y="46" width="60" height="82" rx="6" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="84" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">边缘</text>
            <text x="180" y="99" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">地带</text>
            <rect x="34" y="148" width="292" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">沿海边缘地带撞车 → 引爆海峡与缓冲区争夺</text>
          </g>
        </g>
      );

    case 'geo-chokepoint':
      return (
        <g>
          {/* Narrow strait landmasses */}
          <g opacity={o('core')}>
            <path d="M108 34 L152 68 L208 68 L252 34 Z" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M108 140 L152 106 L208 106 L252 140 Z" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="54" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">两岸陆地</text>
            <text x="180" y="130" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">咽喉海峡</text>
          </g>
          {/* Funneled global trade flow */}
          <g opacity={o('flow')}>
            <path d="M24 58 C84 58 118 82 180 82 C242 82 276 58 332 58" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <path d="M24 87 H332" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <path d="M24 116 C84 116 118 92 180 92 C242 92 276 116 332 116" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="338,87 328,81 328,93" fill={c('flow')} />
            <text x="58" y="44" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">能源 / 货柜</text>
            <text x="302" y="44" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">大洋航线</text>
          </g>
          {/* Lock & bypass */}
          <g opacity={o('system')}>
            <rect x="164" y="74" width="32" height="26" rx="5" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="91" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">卡口</text>
            <path d="M62 152 Q180 182 298 152" fill="none" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 4" />
            <polygon points="304,150 293,149 297,158" fill={c('system')} />
            <text x="180" y="176" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">陆路管道 / 替代铁路（绕开卡口）</text>
          </g>
        </g>
      );

    case 'geo-buffer-sphere':
      return (
        <g>
          {/* Power A, Buffer Zone, Power B */}
          <g opacity={o('core')}>
            <rect x="20" y="44" width="84" height="84" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="62" y="82" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">大国甲</text>
            <text x="62" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="10">核心腹地</text>

            <rect x="256" y="44" width="84" height="84" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="298" y="82" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">大国乙</text>
            <text x="298" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="10">核心腹地</text>

            <rect x="134" y="48" width="92" height="76" rx="8" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="5 3" />
            <text x="180" y="82" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">缓冲区</text>
            <text x="180" y="100" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">安全垫 / 夹缝</text>
          </g>
          {/* Influence reach & tug of war */}
          <g opacity={o('flow')}>
            <path d="M106 72 H128" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="133,72 125,67 125,77" fill={c('flow')} />
            <path d="M254 100 H232" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="227,100 235,95 235,105" fill={c('flow')} />
            <text x="180" y="28" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">势力范围拉扯 · 结盟或中立摇摆</text>
          </g>
          {/* Strategic perception clash */}
          <g opacity={o('system')}>
            <rect x="28" y="146" width="304" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="164" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">甲眼里的防御缓冲 = 乙眼里的扩张跳板</text>
          </g>
        </g>
      );

    case 'geo-balance-of-power':
      return (
        <g>
          {/* Balance beam & fulcrum */}
          <g opacity={o('core')}>
            <polygon points="180,104 166,134 194,134" fill={c('core')} fillOpacity="0.24" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="46" y1="100" x2="314" y2="100" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="44" y="60" width="76" height="36" rx="6" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth={w('core')} />
            <text x="82" y="82" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">崛起强权</text>

            <rect x="208" y="68" width="50" height="28" rx="5" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth="1.5" />
            <text x="233" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="11">联盟甲</text>
            <rect x="264" y="68" width="50" height="28" rx="5" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth="1.5" />
            <text x="289" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="11">联盟乙</text>
          </g>
          {/* Offshore balancer dropping counterweight */}
          <g opacity={o('flow')}>
            <rect x="224" y="20" width="84" height="24" rx="5" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="266" y="36" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">离岸平衡手</text>
            <path d="M266 46 V63" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="266,67 261,59 271,59" fill={c('flow')} />
            <text x="108" y="36" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">谁太强就帮另一边</text>
          </g>
          {/* Fragile peace bar */}
          <g opacity={o('system')}>
            <rect x="34" y="148" width="292" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">动态制衡维持和平 · 失衡或死盟则掀翻牌桌</text>
          </g>
        </g>
      );

    case 'geo-security-dilemma':
      return (
        <g>
          {/* Two sides */}
          <g opacity={o('core')}>
            <rect x="22" y="54" width="86" height="72" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="65" y="82" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">国家甲</text>
            <text x="65" y="102" textAnchor="middle" fill="var(--text-primary)" fontSize="11">自保装防盗门</text>

            <rect x="252" y="54" width="86" height="72" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="295" y="82" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">国家乙</text>
            <text x="295" y="102" textAnchor="middle" fill="var(--text-primary)" fontSize="11">误判为进攻信号</text>
          </g>
          {/* Escalation loop */}
          <g opacity={o('flow')}>
            <path d="M114 68 C148 34 212 34 246 68" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="249,71 240,68 247,61" fill={c('flow')} />
            <text x="180" y="34" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">加码军备求心安</text>

            <path d="M246 112 C212 146 148 146 114 112" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="111,109 120,112 113,119" fill={c('flow')} />
            <text x="180" y="140" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">恐惧驱动加倍反制</text>

            <text x="180" y="94" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">猜忌螺旋</text>
          </g>
          {/* System consequence */}
          <g opacity={o('system')}>
            <rect x="38" y="152" width="284" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">双双越武装越不安全 → 擦枪走火滑向对抗</text>
          </g>
        </g>
      );

    case 'geo-thucydides-trap':
      return (
        <g>
          {/* Axes & crossing power curves */}
          <g opacity={o('core')}>
            <path d="M36 148 H332 M36 148 V26" fill="none" stroke="var(--border)" strokeWidth="1.5" />
            <path d="M44 62 Q140 66 216 86 T322 108" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="92" y="52" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">守成老霸主</text>

            <path d="M44 138 Q134 128 202 86 T322 40" fill="none" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="6 3" />
            <text x="94" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">新兴强权</text>
          </g>
          {/* Intersection flashpoint */}
          <g opacity={o('flow')}>
            <circle cx="204" cy="85" r="18" fill={c('flow')} fillOpacity="0.2" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <circle cx="204" cy="85" r="5" fill={c('flow')} />
            <text x="182" y="54" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">交错红灯区</text>
            <text x="166" y="128" textAnchor="middle" fill={c('flow')} fontSize="10">摩擦放大为试探</text>
          </g>
          {/* Two diverging paths */}
          <g opacity={o('system')}>
            <rect x="238" y="24" width="104" height="24" rx="5" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <text x="290" y="40" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">管控：和平交棒</text>
            <rect x="238" y="118" width="104" height="24" rx="5" fill="#0d1320" stroke={c('system')} strokeWidth="1.4" strokeDasharray="4 2" />
            <text x="290" y="134" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">失控：爆发大战</text>
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">警示红灯而非必然宿命 · 关键在管住安全困境</text>
          </g>
        </g>
      );

    case 'geo-deterrence-mad':
      return (
        <g>
          {/* Two nuclear rivals */}
          <g opacity={o('core')}>
            <rect x="22" y="44" width="84" height="84" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="64" y="76" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">核大国甲</text>
            <text x="64" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">攥住起爆器</text>
            <text x="64" y="114" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">二次打击力</text>

            <rect x="254" y="44" width="84" height="84" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="296" y="76" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">核大国乙</text>
            <text x="296" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">攥住起爆器</text>
            <text x="296" y="114" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">二次打击力</text>
          </g>
          {/* Mutual assured strike arcs */}
          <g opacity={o('flow')}>
            <path d="M108 66 Q180 30 248 66" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="252,68 242,68 246,60" fill={c('flow')} />
            <text x="180" y="34" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">先手打击</text>

            <path d="M252 106 Q180 142 112 106" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="108,104 118,104 114,112" fill={c('flow')} />
            <text x="180" y="138" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">必然核报复（同归于尽）</text>
          </g>
          {/* Frozen stalemate center & grey zone */}
          <g opacity={o('system')}>
            <rect x="136" y="68" width="88" height="36" rx="6" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="84" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">恐怖平衡</text>
            <text x="180" y="98" textAnchor="middle" fill="var(--text-primary)" fontSize="10">冻住全面热战</text>

            <rect x="34" y="150" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="180" y="167" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">正面热战冻结 → 博弈转向代理人、科技与金融战</text>
          </g>
        </g>
      );

    case 'geo-triffin-currency':
      return (
        <g>
          {/* Hegemon currency hub */}
          <g opacity={o('core')}>
            <circle cx="180" cy="76" r="38" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="72" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">霸权货币</text>
            <text x="180" y="90" textAnchor="middle" fill="var(--text-primary)" fontSize="10">全球通用筹码</text>
          </g>
          {/* Two contradictory pulls */}
          <g opacity={o('flow')}>
            <rect x="18" y="48" width="96" height="56" rx="7" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="66" y="70" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">持续逆差印钞</text>
            <text x="66" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="10">喂饱全球流动性</text>
            <path d="M140 76 H118" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="114,76 122,71 122,81" fill={c('flow')} />

            <rect x="246" y="48" width="96" height="56" rx="7" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="294" y="70" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">国债雪球膨胀</text>
            <text x="294" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="10">侵蚀币值信用</text>
            <path d="M220 76 H242" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="246,76 238,71 238,81" fill={c('flow')} />
          </g>
          {/* Impossible tension */}
          <g opacity={o('system')}>
            <path d="M66 112 Q180 144 294 112" fill="none" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 3" />
            <text x="180" y="138" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">短期缺血 vs 长期挤兑</text>
            <rect x="34" y="150" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="167" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">收割铸币税与制裁权 · 却长期反噬财政根基</text>
          </g>
        </g>
      );

    case 'geo-weaponized-supply':
      return (
        <g>
          {/* Asymmetric hub-and-spoke network */}
          <g opacity={o('core')}>
            <circle cx="180" cy="78" r="30" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="74" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">独家枢纽</text>
            <text x="180" y="90" textAnchor="middle" fill="var(--text-primary)" fontSize="10">芯片·清算·稀土</text>

            <circle cx="54" cy="48" r="16" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth="1.5" />
            <text x="54" y="52" textAnchor="middle" fill="var(--text-primary)" fontSize="10">国甲</text>
            <circle cx="54" cy="112" r="16" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth="1.5" />
            <text x="54" y="116" textAnchor="middle" fill="var(--text-primary)" fontSize="10">国乙</text>
            <circle cx="306" cy="48" r="16" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth="1.5" />
            <text x="306" y="52" textAnchor="middle" fill="var(--text-primary)" fontSize="10">国丙</text>
            <circle cx="306" cy="112" r="16" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth="1.5" />
            <text x="306" y="116" textAnchor="middle" fill="var(--text-primary)" fontSize="10">目标</text>
          </g>
          {/* Chokehold & cut */}
          <g opacity={o('flow')}>
            <line x1="72" y1="54" x2="148" y2="72" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <line x1="72" y1="106" x2="148" y2="86" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <line x1="212" y1="72" x2="288" y2="54" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <line x1="212" y1="86" x2="246" y2="96" stroke={c('flow')} strokeWidth={w('flow')} />
            <line x1="242" y1="88" x2="258" y2="104" stroke={c('flow')} strokeWidth="2.4" />
            <line x1="258" y1="88" x2="242" y2="104" stroke={c('flow')} strokeWidth="2.4" />
            <text x="252" y="120" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">断供 / 踢群</text>
            <text x="180" y="28" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">踩下枢纽阀门：不放一枪精准卡喉</text>
          </g>
          {/* De-risking bypass */}
          <g opacity={o('system')}>
            <path d="M54 132 Q180 162 306 132" fill="none" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 4" />
            <polygon points="310,130 300,129 304,137" fill={c('system')} />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">用得越狠越倒逼各国建备胎 · 长期削弱枢纽霸权</text>
          </g>
        </g>
      );

    case 'geo-soft-power':
      return (
        <g>
          {/* Lighthouse / narrative source */}
          <g opacity={o('core')}>
            <polygon points="104,42 86,124 122,124" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="104" cy="40" r="10" fill={c('core')} fillOpacity="0.3" stroke={c('core')} strokeWidth={w('core')} />
            <text x="104" y="142" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">文化与标准灯塔</text>
          </g>
          {/* Broadcast waves & attraction */}
          <g opacity={o('flow')}>
            <path d="M126 30 A28 28 0 0 1 126 66" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <path d="M142 22 A46 46 0 0 1 142 78" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <path d="M158 18 A64 64 0 0 1 158 90" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />

            <rect x="208" y="34" width="124" height="24" rx="5" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.5" />
            <text x="270" y="50" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">定义正义与规则剧本</text>
            <rect x="208" y="68" width="124" height="24" rx="5" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.5" />
            <text x="270" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="11">高校·影视·媒体通道</text>
            <rect x="208" y="102" width="124" height="24" rx="5" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.5" />
            <text x="270" y="118" textAnchor="middle" fill="var(--text-primary)" fontSize="11">不战而赢得认同站队</text>
          </g>
          {/* Dependency on credibility */}
          <g opacity={o('system')}>
            <rect x="30" y="152" width="300" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">硬实力低成本放大器 · 一旦双标衰退光环秒碎</text>
          </g>
        </g>
      );

    case 'geo-imperial-overstretch':
      return (
        <g>
          {/* Core vs overstretched frontier */}
          <g opacity={o('core')}>
            <ellipse cx="180" cy="82" rx="142" ry="52" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="6 4" />
            <circle cx="180" cy="82" r="32" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="79" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">帝国本土</text>
            <text x="180" y="94" textAnchor="middle" fill="var(--text-primary)" fontSize="10">财政被抽血</text>

            <circle cx="52" cy="82" r="10" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth="1.4" />
            <circle cx="308" cy="82" r="10" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth="1.4" />
            <circle cx="102" cy="40" r="8" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth="1.4" />
            <circle cx="258" cy="40" r="8" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth="1.4" />
            <text x="180" y="24" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">战线拉满全球 · 基地与治安战无底洞</text>
          </g>
          {/* Outbound drain arrows */}
          <g opacity={o('flow')}>
            <path d="M146 82 H68" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="64,82 72,77 72,87" fill={c('flow')} />
            <path d="M214 82 H292" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="296,82 288,77 288,87" fill={c('flow')} />
            <text x="106" y="72" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">军费外流</text>
            <text x="254" y="72" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">国债滚雪球</text>
          </g>
          {/* Cost exceeds return */}
          <g opacity={o('system')}>
            <rect x="34" y="148" width="292" height="28" rx="6" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">维稳成本 &gt; 扩张收益 → 被自家摊子活活拖垮</text>
          </g>
        </g>
      );

    case 'geo-malthusian-trap':
      return (
        <g>
          {/* Axes & resource ceiling */}
          <g opacity={o('core')}>
            <path d="M36 150 H332 M36 150 V26" fill="none" stroke="var(--border)" strokeWidth="1.5" />
            <line x1="36" y1="82" x2="262" y2="74" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="6 3" />
            <text x="122" y="66" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">土地与粮食上限（缓增）</text>
            <text x="130" y="168" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">农业时代温饱线死循环</text>
          </g>
          {/* Population boom-and-crash sawtooth */}
          <g opacity={o('flow')}>
            <path
              d="M44 140 Q74 134 92 84 L108 136 Q138 130 158 80 L176 134 Q206 126 226 78 L244 130"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '8 4' : 'none'}
            />
            <text x="148" y="114" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">丰收猛生 → 饥荒战乱出清</text>
          </g>
          {/* Industrial revolution breakout */}
          <g opacity={o('system')}>
            <path d="M244 130 Q276 120 318 32" fill="none" stroke={c('system')} strokeWidth={w('system')} />
            <polygon points="320,26 311,33 321,37" fill={c('system')} />
            <rect x="234" y="42" width="104" height="24" rx="5" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.5" />
            <text x="286" y="58" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">工业革命砸碎天花板</text>
            <text x="286" y="168" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">生产力指数跃迁破局</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
