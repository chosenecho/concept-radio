import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function SociologyDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'soc-bureaucracy-iron-cage':
      return (
        <g>
          {/* Bureaucratic hierarchy */}
          <g opacity={o('core')}>
            <rect x="136" y="24" width="88" height="24" rx="5" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="40" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">顶层指令</text>

            <rect x="64" y="68" width="82" height="24" rx="5" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="105" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">中层审批</text>

            <rect x="214" y="68" width="82" height="24" rx="5" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="255" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">中层考核</text>

            <rect x="38" y="112" width="76" height="24" rx="5" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="76" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="10">岗位齿轮</text>

            <rect x="142" y="112" width="76" height="24" rx="5" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="10">岗位齿轮</text>

            <rect x="246" y="112" width="76" height="24" rx="5" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="284" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="10">岗位齿轮</text>
          </g>

          {/* Rule & approval flow */}
          <g opacity={o('flow')}>
            <path
              d="M180 48 V58 H105 V66 M180 58 H255 V66 M105 92 V102 H76 V110 M105 102 H180 V110 M255 92 V102 H284 V110"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '6 4' : 'none'}
            />
            <text x="180" y="84" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">按章留痕</text>
          </g>

          {/* Iron cage frame */}
          <g opacity={o('system')}>
            <rect x="24" y="16" width="312" height="128" rx="6" fill="none" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="6 3" />
            <line x1="24" y1="16" x2="24" y2="144" stroke={c('system')} strokeWidth="3" />
            <line x1="336" y1="16" x2="336" y2="144" stroke={c('system')} strokeWidth="3" />
            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">工具理性反噬 → 流程反客为主的铁笼</text>
          </g>
        </g>
      );

    case 'soc-strong-weak-ties':
      return (
        <g>
          {/* Dense strong-tie clusters */}
          <g opacity={o('core')}>
            <circle cx="84" cy="86" r="46" fill={c('core')} fillOpacity="0.08" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="84" y="28" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">强关系熟人圈</text>
            <line x1="56" y1="68" x2="112" y2="68" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="56" y1="68" x2="66" y2="108" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="112" y1="68" x2="106" y2="108" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="66" y1="108" x2="106" y2="108" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="56" y1="68" x2="106" y2="108" stroke={c('core')} strokeWidth="1.4" />
            <line x1="112" y1="68" x2="66" y2="108" stroke={c('core')} strokeWidth="1.4" />
            <circle cx="56" cy="68" r="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="112" cy="68" r="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="66" cy="108" r="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="106" cy="108" r="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="84" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="10">高信任 · 信息冗余</text>

            <circle cx="276" cy="86" r="46" fill={c('core')} fillOpacity="0.08" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="276" y="28" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">外部新圈层</text>
            <line x1="248" y1="68" x2="304" y2="68" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="248" y1="68" x2="254" y2="108" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="304" y1="68" x2="296" y2="108" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="254" y1="108" x2="296" y2="108" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="248" cy="68" r="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="304" cy="68" r="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="254" cy="108" r="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="296" cy="108" r="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="276" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="10">异质情报池</text>
          </g>

          {/* Weak tie bridge */}
          <g opacity={o('flow')}>
            <path
              d="M120 68 H234"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray="6 4"
            />
            <polygon points="240,68 230,63 230,73" fill={c('flow')} />
            <text x="180" y="56" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">弱关系桥梁</text>
            <text x="180" y="92" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">递来跨界机会</text>
          </g>

          {/* System insight */}
          <g opacity={o('system')}>
            <rect x="30" y="154" width="300" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="170" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">强关系兜底情绪 · 弱关系打通信息差</text>
          </g>
        </g>
      );

    case 'soc-dramaturgy':
      return (
        <g>
          {/* Front stage vs Back stage */}
          <g opacity={o('core')}>
            <rect x="24" y="34" width="142" height="104" rx="8" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="95,34 52,138 138,138" fill={c('core')} fillOpacity="0.08" />
            <text x="95" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">前台（聚光灯下）</text>
            <circle cx="95" cy="76" r="16" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M88 78 Q95 85 102 78" fill="none" stroke={c('core')} strokeWidth="1.8" />
            <circle cx="89" cy="72" r="1.8" fill={c('core')} />
            <circle cx="101" cy="72" r="1.8" fill={c('core')} />
            <text x="95" y="112" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">戴面具 · 管人设</text>
            <text x="95" y="128" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">观众注视区</text>

            <rect x="194" y="34" width="142" height="104" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.6" />
            <text x="265" y="24" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">后台（私域角落）</text>
            <circle cx="265" cy="76" r="16" fill="#0d1320" stroke="var(--svg-muted)" strokeWidth="1.6" />
            <line x1="258" y1="80" x2="272" y2="80" stroke="var(--svg-muted)" strokeWidth="1.8" />
            <line x1="257" y1="72" x2="262" y2="72" stroke="var(--svg-muted)" strokeWidth="1.6" />
            <line x1="268" y1="72" x2="273" y2="72" stroke="var(--svg-muted)" strokeWidth="1.6" />
            <text x="265" y="112" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">卸妆松气 · 排练</text>
            <text x="265" y="128" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">无观众区</text>
          </g>

          {/* Curtain boundary collapse */}
          <g opacity={o('system')}>
            <line x1="180" y1="30" x2="180" y2="142" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 4" />
            <rect x="28" y="152" width="304" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">幕布失守（私聊截屏）→ 人设当场穿帮</text>
          </g>

          {/* Switching across curtain */}
          <g opacity={o('flow')}>
            <path d="M192 66 H168" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="164,66 172,61 172,71" fill={c('flow')} />
            <path d="M168 96 H192" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="196,96 188,91 188,101" fill={c('flow')} />
            <rect x="164" y="42" width="32" height="16" rx="3" fill="#0d1320" />
            <text x="180" y="54" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">登台</text>
            <rect x="164" y="104" width="32" height="16" rx="3" fill="#0d1320" />
            <text x="180" y="116" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">退场</text>
          </g>
        </g>
      );

    case 'soc-symbolic-interaction':
      return (
        <g>
          {/* Actors and central symbol */}
          <g opacity={o('core')}>
            <circle cx="62" cy="84" r="22" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="62" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">个体甲</text>

            <circle cx="298" cy="84" r="22" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="298" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">个体乙</text>

            <polygon points="180,52 214,84 180,116 146,84" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="81" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">符号</text>
            <text x="180" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">意义标签</text>
          </g>

          {/* Back-and-forth interpretation */}
          <g opacity={o('flow')}>
            <path
              d="M84 68 Q180 20 272 68"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '7 4' : 'none'}
            />
            <polygon points="276,70 266,69 271,61" fill={c('flow')} />
            <text x="180" y="34" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">发出头衔 · 眼神 · 黑话</text>

            <path
              d="M276 100 Q180 148 88 100"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '7 4' : 'none'}
            />
            <polygon points="84,98 94,99 89,107" fill={c('flow')} />
            <text x="180" y="138" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">读懂潜台词并回应</text>
          </g>

          {/* System consensus */}
          <g opacity={o('system')}>
            <rect x="30" y="152" width="300" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">意义在往复互动中捏成型，改标签即改秩序</text>
          </g>
        </g>
      );

    case 'soc-matthew-stratification':
      return (
        <g>
          {/* Unequal starting advantage & stacking */}
          <g opacity={o('core')}>
            <text x="86" y="26" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">筹码滚雪球</text>
            <rect x="26" y="38" width="120" height="26" rx="5" fill={c('core')} fillOpacity="0.24" stroke={c('core')} strokeWidth={w('core')} />
            <text x="86" y="55" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">头部赢家（加码）</text>

            <rect x="46" y="74" width="80" height="22" rx="5" fill="#0d1320" stroke={c('core')} strokeWidth="1.5" />
            <text x="86" y="89" textAnchor="middle" fill="var(--text-primary)" fontSize="10">中层竞争</text>

            <rect x="62" y="106" width="48" height="22" rx="5" fill="#0d1320" stroke="var(--border)" strokeWidth="1.4" />
            <text x="86" y="121" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">后排</text>
          </g>

          {/* Upward resource concentration */}
          <g opacity={o('flow')}>
            <path
              d="M150 112 Q188 82 154 52"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '6 4' : 'none'}
            />
            <polygon points="150,49 160,50 155,58" fill={c('flow')} />
            <text x="178" y="86" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">资源扎堆</text>
          </g>

          {/* Stratified locked elevator */}
          <g opacity={o('system')}>
            <text x="276" y="26" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">阶层固化墙</text>
            <rect x="218" y="38" width="116" height="90" rx="6" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <line x1="218" y1="68" x2="334" y2="68" stroke={c('system')} strokeWidth="2.2" strokeDasharray="5 3" />
            <line x1="218" y1="98" x2="334" y2="98" stroke={c('system')} strokeWidth="2.2" strokeDasharray="5 3" />
            <text x="276" y="57" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">财富 · 学区 · 人脉</text>
            <text x="276" y="87" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">上升电梯卡死</text>
            <text x="276" y="117" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">流动性枯竭</text>

            <rect x="30" y="150" width="300" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="167" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">先手优势滚雪球 → 代际继承焊死阶层</text>
          </g>
        </g>
      );

    case 'soc-manifest-latent-functions':
      return (
        <g>
          {/* Above waterline: Manifest function */}
          <g opacity={o('core')}>
            <polygon points="180,22 114,78 246,78" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="54" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">显功能</text>
            <text x="180" y="70" textAnchor="middle" fill="var(--text-primary)" fontSize="10">明面说明书：教知识 / 定方案</text>
          </g>

          {/* Waterline & submerged latent function */}
          <g opacity={o('flow')}>
            <line x1="24" y1="84" x2="336" y2="84" stroke="var(--border)" strokeWidth="1.6" strokeDasharray="6 4" />
            <polygon points="104,90 256,90 296,142 64,142" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="112" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">潜功能（暗面大账）</text>
            <text x="180" y="130" textAnchor="middle" fill="var(--text-primary)" fontSize="10">筛圈层 · 排座次 · 维系真实需求</text>
          </g>

          {/* Reform trap */}
          <g opacity={o('system')}>
            <rect x="28" y="152" width="304" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">只拆明面痛点不解暗账 → 旧制度换皮复活</text>
          </g>
        </g>
      );

    case 'soc-collective-action':
      return (
        <g>
          {/* Public good */}
          <g opacity={o('core')}>
            <rect x="98" y="20" width="164" height="34" rx="8" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="36" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">公共利益池</text>
            <text x="180" y="49" textAnchor="middle" fill="var(--text-primary)" fontSize="10">人人平分 · 无法排他</text>
          </g>

          {/* Free riding vs single contributor */}
          <g opacity={o('flow')}>
            <circle cx="58" cy="118" r="16" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="58" y="122" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">实干</text>
            <path d="M58 100 V60" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="58,54 53,63 63,63" fill={c('flow')} />
            <text x="92" y="84" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">独扛成本</text>

            {[148, 224, 300].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="118" r="16" fill="#0d1320" stroke="var(--border)" strokeWidth="1.5" />
                <text x={cx} y="122" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">观望</text>
                <path
                  d={`M${cx} 56 V96`}
                  fill="none"
                  stroke={c('flow')}
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <polygon points={`${cx},102 ${cx - 4},93 ${cx + 4},93`} fill={c('flow')} />
              </g>
            ))}
            <text x="224" y="82" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">理性搭便车 → 满盘冷场</text>
          </g>

          {/* Selective incentive solution */}
          <g opacity={o('system')}>
            <rect x="28" y="150" width="304" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">破局：拆小群体 + 奖惩绑定个人利益</text>
          </g>
        </g>
      );

    case 'soc-cultural-hegemony':
      return (
        <g>
          {/* Ideological apparatus */}
          <g opacity={o('core')}>
            <rect x="78" y="20" width="204" height="32" rx="7" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="40" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">教材 · 影视 · 热搜 · 成功学</text>
          </g>

          {/* Manufacturing consent funnel */}
          <g opacity={o('flow')}>
            <path d="M104 52 L134 86 H226 L256 52" fill={c('flow')} fillOpacity="0.1" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="74" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">包装成“天经地义的常识”</text>

            <path d="M180 86 V106 M148 86 L92 108 M212 86 L268 108" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />

            <rect x="46" y="110" width="76" height="24" rx="12" fill="#0d1320" stroke={c('flow')} strokeWidth="1.5" />
            <text x="84" y="126" textAnchor="middle" fill="var(--text-primary)" fontSize="10">自觉认同</text>

            <rect x="142" y="110" width="76" height="24" rx="12" fill="#0d1320" stroke={c('flow')} strokeWidth="1.5" />
            <text x="180" y="126" textAnchor="middle" fill="var(--text-primary)" fontSize="10">主动维护</text>

            <rect x="238" y="110" width="76" height="24" rx="12" fill="#0d1320" stroke={c('flow')} strokeWidth="1.5" />
            <text x="276" y="126" textAnchor="middle" fill="var(--text-primary)" fontSize="10">不再质疑</text>
          </g>

          {/* System lock */}
          <g opacity={o('system')}>
            <rect x="28" y="150" width="304" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">不用棍棒逼迫，靠内化常识焊死既有秩序</text>
          </g>
        </g>
      );

    case 'soc-institutional-isomorphism':
      return (
        <g>
          {/* Diverse start -> Uniform clones */}
          <g opacity={o('core')}>
            <text x="52" y="24" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">多元初态</text>
            <circle cx="52" cy="48" r="13" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="52,72 66,96 38,96" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="52,108 66,120 52,132 38,120" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />

            <text x="308" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">同质克隆</text>
            <rect x="292" y="36" width="32" height="24" rx="5" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="292" y="72" width="32" height="24" rx="5" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="292" y="108" width="32" height="24" rx="5" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
          </g>

          {/* 3 isomorphic pressures */}
          <g opacity={o('flow')}>
            <path d="M80 48 H278" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="284,48 275,43 275,53" fill={c('flow')} />
            <rect x="112" y="36" width="136" height="22" rx="4" fill="#0d1320" stroke={c('flow')} strokeWidth="1.3" />
            <text x="180" y="51" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">强制同构（监管红线）</text>

            <path d="M80 84 H278" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="284,84 275,79 275,89" fill={c('flow')} />
            <rect x="112" y="72" width="136" height="22" rx="4" fill="#0d1320" stroke={c('flow')} strokeWidth="1.3" />
            <text x="180" y="87" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">模仿同构（抄老大）</text>

            <path d="M80 120 H278" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="284,120 275,115 275,125" fill={c('flow')} />
            <rect x="112" y="108" width="136" height="22" rx="4" fill="#0d1320" stroke={c('flow')} strokeWidth="1.3" />
            <text x="180" y="123" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">规范同构（行规标准）</text>
          </g>

          {/* Systemic fragility */}
          <g opacity={o('system')}>
            <rect x="28" y="150" width="304" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">显得合规压倒真好用 → 风向一变集体翻车</text>
          </g>
        </g>
      );

    case 'soc-conways-law':
      return (
        <g>
          {/* Organization silos */}
          <g opacity={o('core')}>
            <text x="84" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">组织沟通结构</text>
            <rect x="56" y="34" width="56" height="22" rx="4" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="84" y="49" textAnchor="middle" fill="var(--text-primary)" fontSize="10">总汇报线</text>

            <path d="M84 56 V70 H40 V82 M84 70 V82 M84 70 H128 V82" fill="none" stroke={c('core')} strokeWidth="1.5" />

            <rect x="22" y="84" width="36" height="44" rx="4" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="40" y="110" textAnchor="middle" fill="var(--text-primary)" fontSize="10">甲组</text>

            <rect x="66" y="84" width="36" height="44" rx="4" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="84" y="110" textAnchor="middle" fill="var(--text-primary)" fontSize="10">乙组</text>

            <rect x="110" y="84" width="36" height="44" rx="4" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="128" y="110" textAnchor="middle" fill="var(--text-primary)" fontSize="10">丙组</text>
          </g>

          {/* Mirror mapping arrow */}
          <g opacity={o('flow')}>
            <path d="M154 92 H202" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="208,92 198,86 198,98" fill={c('flow')} />
            <text x="180" y="78" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">原样拓印</text>
            <text x="180" y="112" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">部门墙映射</text>
          </g>

          {/* Mirrored software architecture */}
          <g opacity={o('system')}>
            <text x="276" y="24" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">产品系统架构</text>
            <rect x="214" y="34" width="124" height="94" rx="6" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <rect x="222" y="84" width="32" height="36" rx="4" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.5" />
            <text x="238" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="10">模块1</text>

            <rect x="260" y="84" width="32" height="36" rx="4" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.5" />
            <text x="276" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="10">模块2</text>

            <rect x="298" y="84" width="32" height="36" rx="4" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.5" />
            <text x="314" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="10">模块3</text>

            <line x1="257" y1="72" x2="257" y2="122" stroke={c('system')} strokeWidth="1.6" strokeDasharray="3 3" />
            <line x1="295" y1="72" x2="295" y2="122" stroke={c('system')} strokeWidth="1.6" strokeDasharray="3 3" />
            <text x="276" y="60" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">硬拼接断层</text>

            <rect x="28" y="150" width="304" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">部门墙砌在哪，产品断层就裂在哪</text>
          </g>
        </g>
      );

    case 'soc-goodharts-law':
      return (
        <g>
          {/* Metric skyrocketing */}
          <g opacity={o('core')}>
            <text x="82" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">考核指标狂飙</text>
            <path d="M30 126 H134 M30 126 V38" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <path d="M36 118 L72 94 L104 62 L128 42" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="132,38 122,41 128,48" fill={c('core')} />
            <text x="88" y="114" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="600">数字一片大好</text>
          </g>

          {/* Gaming the metric */}
          <g opacity={o('flow')}>
            <rect x="142" y="60" width="76" height="44" rx="7" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="79" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">猛搓温度计</text>
            <text x="180" y="95" textAnchor="middle" fill="var(--text-primary)" fontSize="10">全员刷分</text>
            <path d="M126 82 H138 M222 82 H234" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '4 3' : 'none'} />
          </g>

          {/* Real quality crashing */}
          <g opacity={o('system')}>
            <text x="278" y="24" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">真实体验崩塌</text>
            <path d="M226 126 H330 M226 126 V38" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <path d="M234 48 L268 68 L296 98 L322 118" fill="none" stroke={c('system')} strokeWidth={w('system')} />
            <polygon points="326,122 316,120 322,113" fill={c('system')} />
            <text x="280" y="62" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">正事被掏空</text>

            <rect x="28" y="150" width="304" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">尺子一旦绑定奖惩，立刻沦为博弈靶子</text>
          </g>
        </g>
      );

    case 'soc-institutional-rent-seeking':
      return (
        <g>
          {/* Real producer & market */}
          <g opacity={o('core')}>
            <rect x="22" y="54" width="88" height="58" rx="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="66" y="79" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">实干创新者</text>
            <text x="66" y="97" textAnchor="middle" fill="var(--text-primary)" fontSize="10">做大蛋糕</text>

            <rect x="250" y="54" width="88" height="58" rx="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="294" y="79" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">市场与用户</text>
            <text x="294" y="97" textAnchor="middle" fill="var(--text-primary)" fontSize="10">真实需求</text>
          </g>

          {/* Tollgate & rent extraction */}
          <g opacity={o('flow')}>
            <rect x="136" y="34" width="88" height="96" rx="7" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="56" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">规则收费站</text>
            <text x="180" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="10">牌照 · 审批权</text>
            <text x="180" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="10">挡住竞争对手</text>
            <text x="180" y="114" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">坐地抽成</text>

            <path d="M110 83 H132" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="136,83 128,78 128,88" fill={c('flow')} />

            <path d="M224 83 H246" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="250,83 242,78 242,88" fill={c('flow')} />
          </g>

          {/* Systemic drain */}
          <g opacity={o('system')}>
            <rect x="28" y="150" width="304" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">抢关口比创新来钱快 → 抽干社会活力</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
