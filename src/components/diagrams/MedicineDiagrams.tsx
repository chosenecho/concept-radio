import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function MedicineDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'med-homeostasis':
      return (
        <g>
          {/* Core: narrow safe zone */}
          <g opacity={o('core')}>
            <rect x="28" y="68" width="304" height="46" rx="6" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="28" y1="91" x2="332" y2="91" stroke={c('core')} strokeWidth="1.2" strokeDasharray="5 4" />
            <rect x="76" y="79" width="208" height="24" rx="12" fill="#0d1320" fillOpacity="0.92" />
            <text x="180" y="95" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">稳态安全窗（体温 · 血糖 · pH）</text>
          </g>
          {/* Flow: deviation + negative feedback pull-back */}
          <g opacity={o('flow')}>
            <path
              d="M36 91 Q78 30 120 91 T204 91 Q246 152 288 91 T324 91"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '8 4' : 'none'}
            />
            <line x1="78" y1="42" x2="78" y2="66" stroke={c('flow')} strokeWidth="2" />
            <polygon points="78,68 73,59 83,59" fill={c('flow')} />
            <line x1="246" y1="140" x2="246" y2="116" stroke={c('flow')} strokeWidth="2" />
            <polygon points="246,114 241,123 251,123" fill={c('flow')} />
            <text x="132" y="42" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">偏高 → 反向压回</text>
            <text x="292" y="148" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">偏低 → 反向拉起</text>
          </g>
          {/* System: sensor & effector loop */}
          <g opacity={o('system')}>
            <rect x="196" y="14" width="136" height="28" rx="6" fill="none" stroke={c('system')} strokeWidth={w('system')} />
            <text x="264" y="32" textAnchor="middle" fill="var(--text-primary)" fontSize="11">传感器监测 · 即时报警</text>
            <rect x="28" y="148" width="144" height="28" rx="6" fill="none" stroke={c('system')} strokeWidth={w('system')} />
            <text x="100" y="166" textAnchor="middle" fill="var(--text-primary)" fontSize="11">负反馈纠偏 · 生理总地基</text>
          </g>
        </g>
      );

    case 'med-action-potential':
      return (
        <g>
          {/* Core: resting & threshold + sub-threshold fail */}
          <g opacity={o('core')}>
            <line x1="22" y1="126" x2="224" y2="126" stroke={c('core')} strokeWidth="1.4" />
            <line x1="22" y1="100" x2="224" y2="100" stroke={c('core')} strokeWidth="1.6" strokeDasharray="5 4" />
            <path d="M32 126 Q48 112 64 126" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="52" y="92" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">阈值 -55mV</text>
            <text x="52" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="10">未达阈值·装死</text>
          </g>
          {/* Flow: Na+ spike + K+ repolarization */}
          <g opacity={o('flow')}>
            <path
              d="M74 126 L98 100 L118 26 L142 144 Q158 148 176 126 H216"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '8 4' : 'none'}
            />
            <text x="118" y="18" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">+30mV 全功率点火</text>
            <text x="90" y="64" textAnchor="end" fill={c('flow')} fontSize="10">Na+ 涌入</text>
            <text x="148" y="64" textAnchor="start" fill={c('flow')} fontSize="10">K+ 复位</text>
          </g>
          {/* System: axon propagation without attenuation */}
          <g opacity={o('system')}>
            <rect x="234" y="42" width="110" height="106" rx="8" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <path d="M244 102 L254 66 L264 102 L274 102 L284 66 L294 102 L304 102 L314 66 L324 102 H336" fill="none" stroke={c('system')} strokeWidth="2" />
            <text x="289" y="56" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">沿轴突狂飙</text>
            <text x="289" y="124" textAnchor="middle" fill="var(--text-primary)" fontSize="10">等幅不衰减</text>
            <text x="289" y="139" textAnchor="middle" fill={c('system')} fontSize="10">传向突触 →</text>
          </g>
        </g>
      );

    case 'med-synapse':
      return (
        <g>
          {/* Core: presynaptic bulb + cleft + postsynaptic membrane */}
          <g opacity={o('core')}>
            <path d="M24 62 H86 C116 62 128 46 134 46 C140 46 144 64 144 84 C144 104 140 122 134 122 C128 122 116 106 86 106 H24" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M218 42 C206 58 206 110 218 126" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M218 42 H334 M218 126 H334" stroke={c('core')} strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="74" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">突触前膜</text>
            <text x="278" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">突触后膜</text>
            <text x="176" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">突触间隙（窄沟）</text>
          </g>
          {/* Flow: vesicles + neurotransmitters crossing to receptors */}
          <g opacity={o('flow')}>
            <circle cx="122" cy="70" r="8" fill="none" stroke={c('flow')} strokeWidth="1.6" />
            <circle cx="122" cy="96" r="8" fill="none" stroke={c('flow')} strokeWidth="1.6" />
            <circle cx="158" cy="68" r="3.5" fill={c('flow')} />
            <circle cx="174" cy="82" r="3.5" fill={c('flow')} />
            <circle cx="162" cy="98" r="3.5" fill={c('flow')} />
            <circle cx="190" cy="74" r="3.5" fill={c('flow')} />
            <circle cx="188" cy="94" r="3.5" fill={c('flow')} />
            <path d="M148 84 H202" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray="5 3" />
            <rect x="204" y="64" width="10" height="10" rx="2" fill={c('flow')} fillOpacity="0.3" stroke={c('flow')} strokeWidth="1.5" />
            <rect x="204" y="92" width="10" height="10" rx="2" fill={c('flow')} fillOpacity="0.3" stroke={c('flow')} strokeWidth="1.5" />
            <text x="176" y="132" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">递质跨沟插锁孔</text>
          </g>
          {/* System: electrical -> chemical -> electrical */}
          <g opacity={o('system')}>
            <rect x="28" y="148" width="304" height="30" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="167" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">电信号 → 化学信使 → 电信号（核心药物靶点）</text>
          </g>
        </g>
      );

    case 'med-autonomic':
      return (
        <g>
          {/* Core: central organs */}
          <g opacity={o('core')}>
            <circle cx="180" cy="84" r="34" fill={c('core')} fillOpacity="0.15" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="81" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">内脏心率</text>
            <text x="180" y="97" textAnchor="middle" fill="var(--text-primary)" fontSize="10">自动运转</text>
          </g>
          {/* Flow: sympathetic gas vs parasympathetic brake */}
          <g opacity={o('flow')}>
            <rect x="18" y="34" width="96" height="96" rx="10" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="66" y="58" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">交感神经</text>
            <text x="66" y="76" textAnchor="middle" fill="var(--text-primary)" fontSize="11">踩油门</text>
            <text x="66" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">心跳↑ 瞳孔↑</text>
            <text x="66" y="114" textAnchor="middle" fill={c('flow')} fontSize="10">战斗 · 逃跑</text>
            <path d="M114 84 H142" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="145,84 136,79 136,89" fill={c('flow')} />

            <rect x="246" y="34" width="96" height="96" rx="10" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="294" y="58" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">副交感神经</text>
            <text x="294" y="76" textAnchor="middle" fill="var(--text-primary)" fontSize="11">踩刹车</text>
            <text x="294" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">心跳↓ 肠胃↑</text>
            <text x="294" y="114" textAnchor="middle" fill={c('flow')} fontSize="10">消化 · 回血</text>
            <path d="M246 84 H218" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="215,84 224,79 224,89" fill={c('flow')} />
          </g>
          {/* System: balance beam */}
          <g opacity={o('system')}>
            <line x1="66" y1="154" x2="294" y2="154" stroke={c('system')} strokeWidth={w('system')} />
            <polygon points="180,154 170,170 190,170" fill={c('system')} />
            <text x="180" y="146" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">动态跷跷板：油门焊死必致慢性透支</text>
          </g>
        </g>
      );

    case 'med-dopamine':
      return (
        <g>
          {/* Core: VTA -> NAc reward hub */}
          <g opacity={o('core')}>
            <rect x="24" y="42" width="94" height="46" rx="8" fill={c('core')} fillOpacity="0.15" stroke={c('core')} strokeWidth={w('core')} />
            <text x="71" y="62" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">奖赏中枢</text>
            <text x="71" y="78" textAnchor="middle" fill="var(--text-primary)" fontSize="10">渴望通缉令</text>
          </g>
          {/* Flow: prediction error surge vs habituation drop */}
          <g opacity={o('flow')}>
            <path
              d="M118 65 Q176 22 232 48"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '8 4' : 'none'}
            />
            <polygon points="236,50 226,44 229,54" fill={c('flow')} />
            <rect x="238" y="26" width="102" height="42" rx="8" fill={c('flow')} fillOpacity="0.15" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="289" y="45" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">实际 &gt; 预期</text>
            <text x="289" y="60" textAnchor="middle" fill="var(--text-primary)" fontSize="10">多巴胺狂飙打鸡血</text>

            <path d="M118 76 Q176 112 232 96" fill="none" stroke={c('flow')} strokeWidth="1.5" strokeDasharray="4 4" />
            <rect x="238" y="78" width="102" height="38" rx="8" fill="none" stroke={c('flow')} strokeWidth="1.4" />
            <text x="289" y="95" textAnchor="middle" fill="var(--text-primary)" fontSize="10">习以为常</text>
            <text x="289" y="109" textAnchor="middle" fill={c('flow')} fontSize="10">分泌断崖下跌</text>
          </g>
          {/* System: reinforcement loop */}
          <g opacity={o('system')}>
            <rect x="28" y="136" width="304" height="38" rx="19" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="159" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">刺激触发 → 强烈渴望 → 追逐行为 → 强化回路</text>
          </g>
        </g>
      );

    case 'med-immunity':
      return (
        <g>
          {/* Core: innate shield */}
          <g opacity={o('core')}>
            <circle cx="34" cy="78" r="10" fill="none" stroke={c('core')} strokeWidth="1.6" strokeDasharray="3 2" />
            <text x="34" y="104" textAnchor="middle" fill="var(--text-primary)" fontSize="10">病原体</text>
            <path d="M72 34 L126 34 L126 88 Q99 114 72 88 Z" fill={c('core')} fillOpacity="0.15" stroke={c('core')} strokeWidth={w('core')} />
            <text x="99" y="64" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">先天免疫</text>
            <text x="99" y="81" textAnchor="middle" fill="var(--text-primary)" fontSize="10">巡逻保安</text>
            <text x="99" y="124" textAnchor="middle" fill={c('core')} fontSize="10">秒速出警·见谁都打</text>
          </g>
          {/* Flow: antigen presentation -> adaptive sniper */}
          <g opacity={o('flow')}>
            <path d="M128 72 H198" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 3' : 'none'} />
            <polygon points="202,72 192,67 192,77" fill={c('flow')} />
            <text x="165" y="62" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">递交通缉画像</text>
            <rect x="206" y="34" width="128" height="72" rx="10" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="270" y="58" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">适应性免疫</text>
            <text x="270" y="76" textAnchor="middle" fill="var(--text-primary)" fontSize="10">特种狙击手</text>
            <text x="270" y="94" textAnchor="middle" fill={c('flow')} fontSize="10">定制抗体精准点杀</text>
          </g>
          {/* System: immune memory */}
          <g opacity={o('system')}>
            <rect x="64" y="142" width="232" height="32" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="162" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">免疫记忆永久存档 · 疫苗提前演习二次秒杀</text>
          </g>
        </g>
      );

    case 'med-cytokine-storm':
      return (
        <g>
          {/* Core: normal inflammation */}
          <g opacity={o('core')}>
            <circle cx="64" cy="88" r="30" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="64" y="84" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">适度炎症</text>
            <text x="64" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="10">局部清场</text>
          </g>
          {/* Flow: runaway positive feedback */}
          <g opacity={o('flow')}>
            <path d="M96 88 H134" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="138,88 129,83 129,93" fill={c('flow')} />
            <circle cx="182" cy="88" r="42" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} className={anim('flow')} />
            <circle cx="182" cy="88" r="30" fill="none" stroke={c('flow')} strokeWidth="1.6" />
            <text x="182" y="84" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">细胞因子</text>
            <text x="182" y="99" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">正反馈风暴</text>
            <text x="182" y="34" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">狂发求援信号 · 越滚越疯</text>
          </g>
          {/* System: self-organ damage */}
          <g opacity={o('system')}>
            <path d="M226 88 H254" stroke={c('system')} strokeWidth={w('system')} />
            <polygon points="258,88 249,83 249,93" fill={c('system')} />
            <rect x="260" y="48" width="84" height="80" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <path d="M286 64 L318 96 M318 64 L286 96" stroke={c('system')} strokeWidth="2.4" />
            <text x="302" y="116" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">敌我不分</text>
            <text x="180" y="164" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">免疫杀红眼反噬 → 炸毁自家肺与血管</text>
          </g>
        </g>
      );

    case 'med-insulin-resistance':
      return (
        <g>
          {/* Core: bloodstream glucose + rusted cell lock */}
          <g opacity={o('core')}>
            <rect x="20" y="30" width="112" height="88" rx="8" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="76" y="48" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">血管（高血糖）</text>
            <circle cx="48" cy="70" r="5" fill={c('core')} />
            <circle cx="72" cy="84" r="5" fill={c('core')} />
            <circle cx="52" cy="98" r="5" fill={c('core')} />
            <circle cx="96" cy="72" r="5" fill={c('core')} />
            <circle cx="104" cy="96" r="5" fill={c('core')} />

            <rect x="224" y="30" width="116" height="88" rx="12" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="282" y="68" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">细胞内部</text>
            <text x="282" y="88" textAnchor="middle" fill={c('core')} fontSize="10">缺糖喊饿</text>
          </g>
          {/* Flow: insulin knocking on rusted lock */}
          <g opacity={o('flow')}>
            <path d="M134 74 H204" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <rect x="208" y="58" width="22" height="32" rx="4" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth={w('flow')} />
            <path d="M213 68 L225 80 M225 68 L213 80" stroke={c('flow')} strokeWidth="2" />
            <text x="172" y="54" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">胰岛素敲门</text>
            <text x="172" y="106" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">门锁生锈·拒收</text>
          </g>
          {/* System: pancreas overload -> collapse */}
          <g opacity={o('system')}>
            <rect x="24" y="138" width="144" height="34" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="96" y="159" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">胰腺加倍分泌硬顶</text>
            <path d="M168 155 H196" stroke={c('system')} strokeWidth="2" />
            <polygon points="200,155 191,150 191,160" fill={c('system')} />
            <rect x="202" y="138" width="136" height="34" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="270" y="159" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">糖泡血管 · 胰腺累垮</text>
          </g>
        </g>
      );

    case 'med-compensation':
      return (
        <g>
          {/* Core: flat surface during compensation */}
          <g opacity={o('core')}>
            <line x1="26" y1="54" x2="210" y2="54" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="34" y="66" width="166" height="44" rx="6" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth="1.4" />
            <text x="117" y="44" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">表面指标风平浪静</text>
            <text x="117" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">代偿期：器官加班透支</text>
            <text x="117" y="100" textAnchor="middle" fill={c('core')} fontSize="10">储备库存持续见底</text>
          </g>
          {/* Flow: tipping point cliff -> decompensation crash */}
          <g opacity={o('flow')}>
            <line x1="210" y1="24" x2="210" y2="132" stroke={c('flow')} strokeWidth="1.8" strokeDasharray="5 4" />
            <text x="210" y="18" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">临界点</text>
            <path
              d="M210 54 Q236 56 254 96 T326 126"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '8 4' : 'none'}
            />
            <polygon points="330,127 320,121 322,131" fill={c('flow')} />
            <text x="284" y="76" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">断崖式失代偿</text>
            <text x="284" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="10">症状瞬间雪崩</text>
          </g>
          {/* System: timeline bar */}
          <g opacity={o('system')}>
            <rect x="26" y="144" width="308" height="30" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="163" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">健康储备 → 隐秘代偿耗尽 → 慢病总清算</text>
          </g>
        </g>
      );

    case 'med-half-life':
      return (
        <g>
          {/* Core: therapeutic safe window */}
          <g opacity={o('core')}>
            <line x1="30" y1="42" x2="334" y2="42" stroke={c('core')} strokeWidth="1.6" strokeDasharray="5 3" />
            <rect x="30" y="42" width="304" height="58" fill={c('core')} fillOpacity="0.14" />
            <line x1="30" y1="100" x2="334" y2="100" stroke={c('core')} strokeWidth="1.6" strokeDasharray="5 3" />
            <text x="330" y="36" textAnchor="end" fill={c('core')} fontSize="10" fontWeight="700">中毒红线</text>
            <text x="330" y="114" textAnchor="end" fill={c('core')} fontSize="10" fontWeight="700">起效底线</text>
            <text x="86" y="74" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">有效安全窗</text>
          </g>
          {/* Flow: sawtooth dosing reaching steady state */}
          <g opacity={o('flow')}>
            <line x1="30" y1="146" x2="334" y2="146" stroke="var(--border)" strokeWidth="1.4" />
            <path
              d="M36 146 L56 96 Q74 118 92 124 L112 72 Q130 92 148 96 L168 58 Q186 78 204 82 L224 54 Q242 74 260 78 L280 54 Q298 74 316 78"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '8 4' : 'none'}
            />
            <text x="234" y="34" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">4~5 个半衰期达稳态</text>
            <text x="74" y="138" textAnchor="middle" fill={c('flow')} fontSize="10">t½ 减半</text>
          </g>
          {/* System: clinical dosing warnings */}
          <g opacity={o('system')}>
            <rect x="26" y="154" width="146" height="26" rx="6" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="99" y="171" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">漏服 → 跌出底线白吃</text>
            <rect x="188" y="154" width="146" height="26" rx="6" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="261" y="171" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">加倍 → 冲破红线中毒</text>
          </g>
        </g>
      );

    case 'med-placebo':
      return (
        <g>
          {/* Core: inert pill -> brain belief */}
          <g opacity={o('core')}>
            <rect x="22" y="54" width="76" height="36" rx="18" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="60" y1="54" x2="60" y2="90" stroke={c('core')} strokeWidth="1.6" />
            <text x="60" y="108" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">面粉丸</text>
            <text x="60" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="10">无药理成分</text>
          </g>
          {/* Flow: brain expectation -> endogenous pharmacy */}
          <g opacity={o('flow')}>
            <path d="M98 72 H130" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="134,72 125,67 125,77" fill={c('flow')} />
            <rect x="136" y="34" width="102" height="76" rx="14" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="187" y="58" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">大脑预期开闸</text>
            <text x="187" y="76" textAnchor="middle" fill="var(--text-primary)" fontSize="10">分泌内啡肽</text>
            <text x="187" y="94" textAnchor="middle" fill="var(--text-primary)" fontSize="10">调动多巴胺</text>
          </g>
          {/* System: real relief + need for RCT */}
          <g opacity={o('system')}>
            <path d="M238 72 H262" stroke={c('system')} strokeWidth={w('system')} />
            <polygon points="266,72 257,67 257,77" fill={c('system')} />
            <rect x="268" y="42" width="74" height="60" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="305" y="68" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">痛感真降</text>
            <text x="305" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="10">真实生理改变</text>
            <rect x="40" y="142" width="280" height="30" rx="8" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="161" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">自愈干扰力极强 → 必须用双盲对照扣水分</text>
          </g>
        </g>
      );

    case 'med-ebm-rct':
      return (
        <g>
          {/* Core: random split */}
          <g opacity={o('core')}>
            <rect x="16" y="66" width="58" height="44" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="45" y="85" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">受试者</text>
            <text x="45" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="10">随机分组</text>
            <path d="M74 88 L108 54 M74 88 L108 122" stroke={c('core')} strokeWidth={w('core')} />
          </g>
          {/* Flow: double-blind parallel arms */}
          <g opacity={o('flow')}>
            <rect x="108" y="34" width="110" height="36" rx="8" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="163" y="56" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">真药实验组</text>

            <rect x="108" y="106" width="110" height="36" rx="8" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="163" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">安慰剂对照组</text>

            <rect x="122" y="76" width="82" height="24" rx="12" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth="1.5" />
            <text x="163" y="92" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">双盲·皆不知情</text>

            <path d="M218 52 H250 M218 124 H250" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
          </g>
          {/* System: hard evidence comparison */}
          <g opacity={o('system')}>
            <rect x="254" y="32" width="90" height="112" rx="8" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="299" y="50" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">硬核对照</text>
            <rect x="272" y="64" width="20" height="62" rx="3" fill={c('system')} />
            <rect x="304" y="98" width="20" height="28" rx="3" fill="var(--svg-muted)" fillOpacity="0.55" />
            <text x="282" y="139" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">真药</text>
            <text x="314" y="139" textAnchor="middle" fill="var(--text-primary)" fontSize="11">安慰剂</text>
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">挤干自愈与偏见水分 · 现代医学金标准</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
