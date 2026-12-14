import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function BiologyDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'bio-natural-selection':
      return (
        <g>
          {/* Fitness landscape terrain */}
          <g opacity={o('core')}>
            <line x1="22" y1="148" x2="338" y2="148" stroke="var(--border)" strokeWidth="1.2" />
            <path
              d="M28 144 C56 142 78 72 112 72 C146 72 162 134 190 134 C218 134 240 42 272 42 C304 42 320 120 334 144"
              fill={c('core')}
              fillOpacity="0.12"
              stroke={c('core')}
              strokeWidth={w('core')}
            />
            <text x="112" y="58" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">局部最优峰</text>
            <text x="272" y="28" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">全局更高峰</text>
            <text x="190" y="124" textAnchor="middle" fill="var(--text-primary)" fontSize="10">适应度低谷</text>
          </g>
          {/* Climbing population */}
          <g opacity={o('flow')}>
            <circle cx="62" cy="126" r="4" fill={c('flow')} />
            <circle cx="78" cy="102" r="4.5" fill={c('flow')} />
            <circle cx="96" cy="80" r="5" fill={c('flow')} />
            <path
              d="M54 114 Q74 84 98 68"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '6 4' : 'none'}
            />
            <polygon points="103,65 93,64 98,74" fill={c('flow')} />
            <text x="56" y="72" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">顺坡爬升</text>
          </g>
          {/* Valley trap */}
          <g opacity={o('system')}>
            <path
              d="M124 68 Q190 32 254 42"
              fill="none"
              stroke={c('system')}
              strokeWidth={w('system')}
              strokeDasharray="4 4"
            />
            <text x="190" y="42" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">难以下谷跨越</text>
            <rect x="34" y="156" width="292" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">只认眼前高坡 · 易卡局部最优 · 破局靠突变与漂变</text>
          </g>
        </g>
      );

    case 'bio-mutation-redundancy':
      return (
        <g>
          {/* Original & redundant copies */}
          <g opacity={o('core')}>
            <rect x="26" y="34" width="144" height="34" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="98" y="55" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">正本基因 A</text>

            <rect x="26" y="88" width="144" height="34" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="4 3" />
            <rect x="114" y="92" width="46" height="26" rx="4" fill={c('core')} fillOpacity="0.28" />
            <text x="72" y="109" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">冗余备份</text>
            <text x="137" y="109" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">突变</text>
          </g>
          {/* Functional outcomes */}
          <g opacity={o('flow')}>
            <path d="M174 51 H216" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="222,51 213,46 213,56" fill={c('flow')} />
            <rect x="226" y="34" width="110" height="34" rx="6" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="281" y="55" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">照常干活保命</text>

            <path d="M174 105 H216" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="222,105 213,100 213,110" fill={c('flow')} />
            <rect x="226" y="88" width="110" height="34" rx="6" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="281" y="109" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">试错撞新功能</text>
          </g>
          {/* System buffer bar */}
          <g opacity={o('system')}>
            <rect x="30" y="144" width="300" height="30" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="163" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">突变提供原材料 · 冗余当安全垫 · 兜住试错代价</text>
          </g>
        </g>
      );

    case 'bio-central-dogma':
      return (
        <g>
          {/* Three nodes */}
          <g opacity={o('core')}>
            <rect x="20" y="50" width="84" height="54" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="62" y="73" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">DNA 原稿</text>
            <text x="62" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="10">锁在细胞核</text>

            <rect x="138" y="50" width="84" height="54" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="73" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">RNA 工单</text>
            <text x="180" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="10">信使抄本</text>

            <rect x="256" y="50" width="84" height="54" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="298" y="73" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">蛋白质</text>
            <text x="298" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="10">干活零件</text>
          </g>
          {/* Forward transcription & translation */}
          <g opacity={o('flow')}>
            <path d="M44 48 C44 26 80 26 80 48" fill="none" stroke={c('flow')} strokeWidth="1.6" />
            <polygon points="80,50 75,42 84,43" fill={c('flow')} />
            <text x="62" y="24" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">复制</text>

            <path d="M106 77 H131" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="136,77 128,72 128,82" fill={c('flow')} />
            <text x="121" y="66" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">转录</text>

            <path d="M224 77 H249" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="254,77 246,72 246,82" fill={c('flow')} />
            <text x="239" y="66" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">翻译</text>
          </g>
          {/* Reverse transcription exception & forbidden protein->gene */}
          <g opacity={o('system')}>
            <path d="M168 108 Q121 130 74 108" fill="none" stroke={c('system')} strokeWidth="1.5" strokeDasharray="3 3" />
            <polygon points="71,106 79,106 76,114" fill={c('system')} />
            <text x="121" y="136" textAnchor="middle" fill="var(--text-primary)" fontSize="10">逆转录(病毒特例)</text>

            <path d="M286 108 Q239 130 192 108" fill="none" stroke={c('system')} strokeWidth="1.5" strokeDasharray="3 3" />
            <line x1="233" y1="114" x2="245" y2="126" stroke={c('system')} strokeWidth="2.4" />
            <line x1="245" y1="114" x2="233" y2="126" stroke={c('system')} strokeWidth="2.4" />
            <text x="242" y="138" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">严禁倒流</text>

            <rect x="34" y="152" width="292" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">单向铁律：蛋白质绝不能反过来改写基因序列</text>
          </g>
        </g>
      );

    case 'bio-genetic-drift':
      return (
        <g>
          {/* Original balanced population */}
          <g opacity={o('core')}>
            <circle cx="66" cy="88" r="40" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="52" cy="72" r="5" fill={c('core')} />
            <circle cx="76" cy="70" r="5" fill="var(--text-primary)" />
            <circle cx="62" cy="88" r="5" fill={c('core')} />
            <circle cx="82" cy="92" r="5" fill="var(--text-primary)" />
            <circle cx="50" cy="102" r="5" fill="var(--text-primary)" />
            <circle cx="72" cy="108" r="5" fill={c('core')} />
            <text x="66" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">原种群(各半)</text>
          </g>
          {/* Bottleneck random sampling */}
          <g opacity={o('flow')}>
            <path d="M112 66 L152 80 H198 L228 66" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <path d="M112 110 L152 96 H198 L228 110" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <path d="M126 88 H212" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="218,88 209,83 209,93" fill={c('flow')} />
            <circle cx="162" cy="88" r="4.5" fill={c('flow')} />
            <circle cx="178" cy="88" r="4.5" fill={c('flow')} />
            <text x="172" y="56" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">瓶颈随机抽签</text>
            <text x="172" y="124" textAnchor="middle" fill="var(--text-primary)" fontSize="10">纯靠运气不看强弱</text>
          </g>
          {/* Drifted new population */}
          <g opacity={o('system')}>
            <circle cx="282" cy="88" r="40" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <circle cx="268" cy="72" r="5" fill={c('system')} />
            <circle cx="292" cy="70" r="5" fill={c('system')} />
            <circle cx="278" cy="88" r="5" fill={c('system')} />
            <circle cx="298" cy="92" r="5" fill={c('system')} />
            <circle cx="266" cy="104" r="5" fill={c('system')} />
            <circle cx="288" cy="108" r="5" fill={c('system')} />
            <text x="282" y="34" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">后代单基因霸屏</text>

            <rect x="34" y="150" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="167" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">种群越小漂变越猛 · 瓶颈与奠基者效应改写基因库</text>
          </g>
        </g>
      );

    case 'bio-epigenetics':
      return (
        <g>
          {/* Unchanged DNA script */}
          <g opacity={o('core')}>
            <text x="180" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">同一份 DNA 剧本（序列一字未改）</text>
            <line x1="26" y1="68" x2="334" y2="68" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="44" y="56" width="66" height="24" rx="5" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="77" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">基因 A</text>

            <rect x="147" y="56" width="66" height="24" rx="5" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">基因 B</text>

            <rect x="250" y="56" width="66" height="24" rx="5" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="283" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">基因 C</text>
          </g>
          {/* Epigenetic tags */}
          <g opacity={o('flow')}>
            <line x1="77" y1="56" x2="77" y2="44" stroke={c('flow')} strokeWidth="1.8" />
            <rect x="46" y="30" width="62" height="16" rx="4" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth="1.2" />
            <text x="77" y="42" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">甲基化关</text>

            <line x1="180" y1="56" x2="180" y2="44" stroke={c('flow')} strokeWidth="1.8" />
            <rect x="149" y="30" width="62" height="16" rx="4" fill={c('flow')} fillOpacity="0.28" stroke={c('flow')} strokeWidth="1.5" />
            <text x="180" y="42" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">松开高读</text>

            <line x1="283" y1="56" x2="283" y2="44" stroke={c('flow')} strokeWidth="1.8" />
            <rect x="252" y="30" width="62" height="16" rx="4" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth="1.2" />
            <text x="283" y="42" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">沉默跳过</text>
          </g>
          {/* Differentiated cells */}
          <g opacity={o('system')}>
            <path d="M150 84 L104 122" fill="none" stroke={c('system')} strokeWidth={w('system')} className={anim('system')} strokeDasharray={active === 'system' ? '5 3' : 'none'} />
            <path d="M210 84 L256 122" fill="none" stroke={c('system')} strokeWidth={w('system')} className={anim('system')} strokeDasharray={active === 'system' ? '5 3' : 'none'} />
            <text x="180" y="108" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">不同开关组合</text>

            <rect x="34" y="124" width="128" height="48" rx="8" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="98" y="145" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">肝细胞</text>
            <text x="98" y="163" textAnchor="middle" fill="var(--text-primary)" fontSize="10">开启代谢与解毒</text>

            <rect x="198" y="124" width="128" height="48" rx="8" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="262" y="145" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">脑细胞</text>
            <text x="262" y="163" textAnchor="middle" fill="var(--text-primary)" fontSize="10">开启神经信号传导</text>
          </g>
        </g>
      );

    case 'bio-red-queen':
      return (
        <g>
          {/* Two competing species */}
          <g opacity={o('core')}>
            <text x="180" y="24" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">拼命狂奔，只为停在原地</text>
            <circle cx="80" cy="82" r="36" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="80" y="79" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">宿主 / 猎物</text>
            <text x="80" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">守住防线</text>

            <circle cx="280" cy="82" r="36" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="280" y="79" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">寄生虫 / 天敌</text>
            <text x="280" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">寻找破口</text>
          </g>
          {/* Arms race loop */}
          <g opacity={o('flow')}>
            <path
              d="M118 62 Q180 34 242 62"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '6 4' : 'none'}
            />
            <polygon points="246,64 236,64 241,55" fill={c('flow')} />
            <text x="180" y="46" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">升级抗体 / 提速变向</text>

            <path
              d="M242 102 Q180 130 118 102"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '6 4' : 'none'}
            />
            <polygon points="114,100 124,100 119,109" fill={c('flow')} />
            <text x="180" y="128" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">快速变异 / 换新马甲</text>
          </g>
          {/* Sexual reproduction & system */}
          <g opacity={o('system')}>
            <rect x="30" y="148" width="300" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">永不停歇的军备竞赛 · 逼出有性生殖每代洗牌基因</text>
          </g>
        </g>
      );

    case 'bio-ecological-niche':
      return (
        <g>
          {/* Overlapping niches */}
          <g opacity={o('core')}>
            <path d="M32 134 H172 M32 134 V32" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <text x="102" y="146" textAnchor="middle" fill="var(--text-primary)" fontSize="10">食谱资源</text>
            <text x="48" y="26" textAnchor="middle" fill="var(--text-primary)" fontSize="10">作息/温度</text>

            <ellipse cx="82" cy="84" rx="34" ry="26" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <ellipse cx="122" cy="84" rx="34" ry="26" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="4 3" />
            <text x="68" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">种 A</text>
            <text x="136" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">种 B</text>
            <text x="102" y="48" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">完全撞车</text>
          </g>
          {/* Competitive exclusion arrow */}
          <g opacity={o('flow')}>
            <path d="M178 84 H214" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="220,84 211,79 211,89" fill={c('flow')} />
            <text x="198" y="72" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">竞争排斥</text>
            <text x="198" y="102" textAnchor="middle" fill="var(--text-primary)" fontSize="10">迫使分家</text>
          </g>
          {/* Partitioned niches */}
          <g opacity={o('system')}>
            <rect x="228" y="34" width="110" height="100" rx="8" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <ellipse cx="264" cy="64" rx="24" ry="18" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth="1.6" />
            <text x="264" y="68" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">昼行吃果</text>
            <ellipse cx="302" cy="106" rx="24" ry="18" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth="1.6" />
            <text x="302" y="110" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">夜行捕虫</text>

            <rect x="34" y="156" width="292" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">生态位分化切分生存缝隙 · 撑起庞大生物多样性</text>
          </g>
        </g>
      );

    case 'bio-endosymbiosis':
      return (
        <g>
          {/* Host cell engulfing bacterium */}
          <g opacity={o('core')}>
            <path
              d="M92 64 A38 38 0 1 0 92 104 Q78 84 92 64 Z"
              fill="#0d1320"
              stroke={c('core')}
              strokeWidth={w('core')}
            />
            <text x="58" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">大宿主</text>
            <ellipse cx="118" cy="84" rx="16" ry="9" fill={c('core')} fillOpacity="0.25" stroke={c('core')} strokeWidth={w('core')} />
            <text x="118" y="64" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">好氧细菌</text>
            <text x="72" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">吞并却未消化</text>
          </g>
          {/* Symbiotic merger flow */}
          <g opacity={o('flow')}>
            <path d="M144 84 H200" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="206,84 197,79 197,89" fill={c('flow')} />
            <text x="174" y="70" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">招安合体</text>
            <text x="174" y="104" textAnchor="middle" fill="var(--text-primary)" fontSize="10">安全屋换电力</text>
          </g>
          {/* Modern eukaryotic cell with mitochondrion */}
          <g opacity={o('system')}>
            <circle cx="274" cy="84" r="46" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            {/* Double-membrane mitochondrion */}
            <ellipse cx="274" cy="78" rx="26" ry="14" fill="#0d1320" stroke={c('system')} strokeWidth="2" />
            <ellipse cx="274" cy="78" rx="21" ry="10" fill="none" stroke={c('system')} strokeWidth="1.2" strokeDasharray="3 2" />
            <circle cx="274" cy="78" r="4.5" fill="none" stroke="var(--text-primary)" strokeWidth="1.2" />
            <text x="274" y="30" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">真核细胞</text>
            <text x="274" y="112" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">线粒体(双层膜)</text>

            <rect x="34" y="150" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="167" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">双层膜与独立环状基因留铁证 · 跨物种并购开启跃迁</text>
          </g>
        </g>
      );

    case 'bio-phenotypic-plasticity':
      return (
        <g>
          {/* Identical genotype */}
          <g opacity={o('core')}>
            <rect x="20" y="56" width="90" height="58" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="65" y="80" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">同一基因型</text>
            <text x="65" y="99" textAnchor="middle" fill="var(--text-primary)" fontSize="10">图纸完全相同</text>
          </g>
          {/* Environmental cue branches */}
          <g opacity={o('flow')}>
            <path d="M112 74 Q156 50 220 50" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="226,50 217,45 217,55" fill={c('flow')} />
            <text x="168" y="42" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">安全环境信号</text>

            <path d="M112 96 Q156 120 220 120" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="226,120 217,115 217,125" fill={c('flow')} />
            <text x="168" y="136" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">天敌气味信号</text>
          </g>
          {/* Distinct phenotypes */}
          <g opacity={o('system')}>
            <rect x="230" y="28" width="110" height="44" rx="8" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="285" y="47" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">圆头水蚤</text>
            <text x="285" y="63" textAnchor="middle" fill={c('system')} fontSize="10">省能耗多繁殖</text>

            <rect x="230" y="98" width="110" height="44" rx="8" fill={c('system')} fillOpacity="0.2" stroke={c('system')} strokeWidth={w('system')} />
            <text x="285" y="117" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">头盔尖刺水蚤</text>
            <text x="285" y="133" textAnchor="middle" fill="var(--text-primary)" fontSize="10">当场变身防捕食</text>

            <rect x="34" y="154" width="292" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="170" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">单代内看菜下碟救急 · 为自然选择争取缓冲时间</text>
          </g>
        </g>
      );

    case 'bio-food-web':
      return (
        <g>
          {/* Trophic pyramid */}
          <g opacity={o('core')}>
            <polygon points="116,28 84,64 148,64" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth={w('core')} />
            <text x="116" y="56" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">猛兽 1%</text>

            <polygon points="80,70 152,70 174,104 58,104" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="116" y="91" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">草食动物 10%</text>

            <polygon points="54,110 178,110 202,144 30,144" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="116" y="131" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">生产者 · 植物 100%</text>
          </g>
          {/* 90% energy dissipation */}
          <g opacity={o('flow')}>
            <path d="M188 124 Q212 118 224 106" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="227,102 218,105 224,111" fill={c('flow')} />
            <path d="M164 84 Q194 78 214 68" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="218,66 209,66 213,73" fill={c('flow')} />
            <text x="202" y="54" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">散热损耗 90%</text>
          </g>
          {/* Trophic cascade box */}
          <g opacity={o('system')}>
            <rect x="234" y="34" width="106" height="108" rx="8" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <text x="287" y="55" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">抽掉关键种</text>
            <text x="287" y="75" textAnchor="middle" fill="var(--text-primary)" fontSize="10">狼群消失</text>
            <text x="287" y="93" textAnchor="middle" fill={c('system')} fontSize="10">↓</text>
            <text x="287" y="109" textAnchor="middle" fill="var(--text-primary)" fontSize="10">鹿群暴涨</text>
            <text x="287" y="129" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">植被级联崩塌</text>

            <rect x="34" y="154" width="292" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="170" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">能量每升一级烧掉九成 · 顶层关键种牵动整张大网</text>
          </g>
        </g>
      );

    case 'bio-herd-immunity':
      return (
        <g>
          {/* Unprotected spread */}
          <g opacity={o('core')}>
            <text x="86" y="26" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">低免疫 · 链式爆发</text>
            <rect x="22" y="36" width="128" height="104" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.2" />
            <circle cx="48" cy="88" r="10" fill={c('core')} />
            <text x="48" y="92" textAnchor="middle" fill="#0d1320" fontSize="10" fontWeight="700">源</text>
            <circle cx="96" cy="60" r="9" fill={c('core')} fillOpacity="0.35" stroke={c('core')} strokeWidth="1.5" />
            <circle cx="96" cy="114" r="9" fill={c('core')} fillOpacity="0.35" stroke={c('core')} strokeWidth="1.5" />
            <circle cx="132" cy="88" r="9" fill={c('core')} fillOpacity="0.35" stroke={c('core')} strokeWidth="1.5" />
            <line x1="58" y1="82" x2="86" y2="65" stroke={c('core')} strokeWidth="1.8" />
            <line x1="58" y1="94" x2="86" y2="109" stroke={c('core')} strokeWidth="1.8" />
            <line x1="105" y1="64" x2="124" y2="81" stroke={c('core')} strokeWidth="1.8" />
            <line x1="105" y1="110" x2="124" y2="95" stroke={c('core')} strokeWidth="1.8" />
          </g>
          {/* Threshold transition */}
          <g opacity={o('flow')}>
            <path d="M156 88 H198" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="204,88 195,83 195,93" fill={c('flow')} />
            <text x="180" y="74" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">越过阈值</text>
            <text x="180" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="10">建防火带</text>
          </g>
          {/* Herd immunity firewall */}
          <g opacity={o('system')}>
            <text x="274" y="26" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">高免疫 · 护住弱势者</text>
            <rect x="210" y="36" width="128" height="104" rx="8" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <circle cx="234" cy="88" r="10" fill="var(--svg-muted)" />
            <text x="234" y="92" textAnchor="middle" fill="#0d1320" fontSize="10" fontWeight="700">源</text>

            {/* Immune shield ring */}
            <circle cx="276" cy="58" r="10" fill={c('system')} fillOpacity="0.25" stroke={c('system')} strokeWidth="2" />
            <text x="276" y="62" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">盾</text>
            <circle cx="276" cy="88" r="10" fill={c('system')} fillOpacity="0.25" stroke={c('system')} strokeWidth="2" />
            <text x="276" y="92" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">盾</text>
            <circle cx="276" cy="118" r="10" fill={c('system')} fillOpacity="0.25" stroke={c('system')} strokeWidth="2" />
            <text x="276" y="122" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">盾</text>

            {/* Blocked path */}
            <line x1="246" y1="88" x2="262" y2="88" stroke={c('system')} strokeWidth="1.6" strokeDasharray="3 2" />
            <line x1="252" y1="83" x2="258" y2="93" stroke={c('system')} strokeWidth="2" />
            <line x1="258" y1="83" x2="252" y2="93" stroke={c('system')} strokeWidth="2" />

            {/* Protected vulnerable node */}
            <circle cx="316" cy="88" r="10" fill="none" stroke="var(--text-primary)" strokeWidth="1.8" strokeDasharray="3 2" />
            <text x="316" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="10">安</text>

            <rect x="34" y="152" width="292" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">免疫防火带截断传播链 · 病毒同时被迫加速变异逃逸</text>
          </g>
        </g>
      );

    case 'bio-ess':
      return (
        <g>
          {/* Hawk, Dove & ESS Equilibrium */}
          <g opacity={o('core')}>
            <rect x="24" y="34" width="94" height="48" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="71" y="55" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">鹰策略</text>
            <text x="71" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="10">强硬抢夺</text>

            <rect x="242" y="34" width="94" height="48" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="289" y="55" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">鸽策略</text>
            <text x="289" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="10">温和分享</text>

            <circle cx="180" cy="58" r="26" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="55" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="800">ESS</text>
            <text x="180" y="70" textAnchor="middle" fill="var(--text-primary)" fontSize="10">稳定比例</text>
          </g>
          {/* Frequency-dependent pushback */}
          <g opacity={o('flow')}>
            <path d="M71 86 Q96 122 152 78" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="156,74 147,76 153,84" fill={c('flow')} />
            <text x="86" y="124" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">全鹰必两败俱伤</text>

            <path d="M289 86 Q264 122 208 78" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="204,74 213,76 207,84" fill={c('flow')} />
            <text x="274" y="124" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">全鸽被鹰通吃</text>
          </g>
          {/* System lock-in */}
          <g opacity={o('system')}>
            <rect x="30" y="144" width="300" height="32" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="164" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="600">任何稀有叛徒都占不到便宜 · 锁死个体博弈均衡</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
