import type { DiagramKind, HighlightPart } from '../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function PhilosophyDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.42);
  const w = (part: HighlightPart) => (active === part ? 2.8 : 1.6);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'ontology-epistemology':
      return (
        <g>
          <g opacity={o('core')}>
            <circle cx="106" cy="88" r="50" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="106" y="84" textAnchor="middle" fill={c('core')} fontSize="15" fontWeight="800">本体论</text>
            <text x="106" y="105" textAnchor="middle" fill="var(--text-primary)" fontSize="12">世界是什么</text>
          </g>
          <g opacity={o('flow')}>
            <circle cx="254" cy="88" r="50" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="254" y="84" textAnchor="middle" fill={c('flow')} fontSize="15" fontWeight="800">认识论</text>
            <text x="254" y="105" textAnchor="middle" fill="var(--text-primary)" fontSize="12">凭什么知道</text>
            <path d="M158 88 H200" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 3" className={anim('flow')} />
            <polygon points="204,88 192,81 192,95" fill={c('flow')} />
          </g>
          <g opacity={o('system')}>
            <line x1="180" y1="20" x2="180" y2="156" stroke={c('system')} strokeWidth="1.6" strokeDasharray="5 4" />
            <rect x="52" y="154" width="256" height="26" rx="13" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">两把坐标尺 → 定位所有哲学流派</text>
          </g>
        </g>
      );

    case 'phenomenon-essence':
      // Redrawn: layered 3D peel (surface wave -> structural wireframe -> core nodes)
      return (
        <g>
          <g opacity={o('core')}>
            <polygon points="88,26 272,26 244,62 60,62" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M88 46 Q128 36 168 46 T248 46" fill="none" stroke={c('core')} strokeWidth="1.8" />
            <text x="304" y="49" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">表层现象</text>
          </g>
          <g opacity={o('flow')}>
            <polygon points="88,78 272,78 244,114 60,114" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 3" />
            <line x1="120" y1="78" x2="104" y2="114" stroke={c('flow')} strokeWidth="1.4" />
            <line x1="170" y1="78" x2="154" y2="114" stroke={c('flow')} strokeWidth="1.4" />
            <line x1="220" y1="78" x2="204" y2="114" stroke={c('flow')} strokeWidth="1.4" />
            <text x="304" y="101" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">透视结构</text>
          </g>
          <g opacity={o('system')}>
            <polygon points="88,130 272,130 244,166 60,166" fill={c('system')} fillOpacity="0.2" stroke={c('system')} strokeWidth={w('system')} />
            <circle cx="122" cy="148" r="6" fill={c('system')} />
            <circle cx="166" cy="148" r="6" fill={c('system')} />
            <circle cx="210" cy="148" r="6" fill={c('system')} />
            <line x1="122" y1="148" x2="210" y2="148" stroke={c('system')} strokeWidth="2.4" />
            <text x="304" y="153" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">深层本质</text>
          </g>
        </g>
      );

    case 'a-priori-empirical':
      return (
        <g>
          <g opacity={o('core')}>
            {/* Scattered sensory dots */}
            <circle cx="44" cy="64" r="5" fill={c('core')} />
            <circle cx="70" cy="52" r="4" fill={c('core')} />
            <circle cx="56" cy="96" r="5" fill={c('core')} />
            <circle cx="82" cy="84" r="4" fill={c('core')} />
            <circle cx="42" cy="122" r="4" fill={c('core')} />
            <circle cx="76" cy="116" r="5" fill={c('core')} />
            <text x="62" y="150" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">杂乱经验</text>
          </g>
          <g opacity={o('flow')}>
            <line x1="98" y1="88" x2="128" y2="88" stroke={c('flow')} strokeWidth={w('flow')} />
            <polygon points="180,30 232,88 180,146 128,88" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="84" textAnchor="middle" fill={c('flow')} fontSize="14" fontWeight="800">先验模具</text>
            <text x="180" y="104" textAnchor="middle" fill="var(--text-primary)" fontSize="12">时空·因果</text>
          </g>
          <g opacity={o('system')}>
            <line x1="232" y1="88" x2="258" y2="88" stroke={c('system')} strokeWidth={w('system')} />
            {/* Ordered 2x2 grid */}
            <rect x="262" y="54" width="32" height="32" rx="6" fill={c('system')} fillOpacity="0.2" stroke={c('system')} strokeWidth="1.8" />
            <rect x="300" y="54" width="32" height="32" rx="6" fill={c('system')} fillOpacity="0.2" stroke={c('system')} strokeWidth="1.8" />
            <rect x="262" y="92" width="32" height="32" rx="6" fill={c('system')} fillOpacity="0.2" stroke={c('system')} strokeWidth="1.8" />
            <rect x="300" y="92" width="32" height="32" rx="6" fill={c('system')} fillOpacity="0.2" stroke={c('system')} strokeWidth="1.8" />
            <text x="297" y="150" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">有序世界</text>
          </g>
        </g>
      );

    case 'intellectual-intuition':
      return (
        <g>
          <g opacity={o('core')}>
            <circle cx="180" cy="92" r="28" fill={c('core')} fillOpacity="0.24" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="98" textAnchor="middle" fill={c('core')} fontSize="15" fontWeight="800">一词</text>
          </g>
          <g opacity={o('flow')}>
            {[
              [72, 42, '结构'],
              [288, 42, '受力'],
              [72, 142, '边界'],
              [288, 142, '演化'],
            ].map(([x, y, label]) => (
              <g key={String(label)}>
                <line x1="180" y1="92" x2={Number(x)} y2={Number(y)} stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 3" className={anim('flow')} />
                <rect x={Number(x) - 34} y={Number(y) - 16} width="68" height="32" rx="16" fill="var(--surface-2)" stroke={c('flow')} strokeWidth={w('flow')} />
                <text x={Number(x)} y={Number(y) + 5} textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="700">{label}</text>
              </g>
            ))}
          </g>
          <g opacity={o('system')}>
            <circle cx="180" cy="92" r="80" fill="none" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="6 4" className={anim('system')} />
          </g>
        </g>
      );

    case 'subject-object':
      return (
        <g>
          <g opacity={o('core')}>
            <circle cx="84" cy="92" r="44" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="84" y="88" textAnchor="middle" fill={c('core')} fontSize="15" fontWeight="800">主体</text>
            <text x="84" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="12">观察者“我”</text>
          </g>
          <g opacity={o('flow')}>
            <line x1="180" y1="26" x2="180" y2="156" stroke={c('flow')} strokeWidth="3.5" strokeDasharray="7 4" />
            <text x="180" y="18" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">主客玻璃墙</text>
            <rect x="228" y="48" width="94" height="86" rx="12" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="275" y="88" textAnchor="middle" fill={c('flow')} fontSize="15" fontWeight="800">客体</text>
            <text x="275" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="12">被测量之物</text>
          </g>
          <g opacity={o('system')}>
            <path d="M132 92 H224" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 4" className={anim('system')} />
            <text x="180" y="176" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">现象学目标：砸碎玻璃墙</text>
          </g>
        </g>
      );

    case 'metaphysics':
      return (
        <g>
          <g opacity={o('core')}>
            <rect x="40" y="22" width="280" height="54" rx="12" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="46" textAnchor="middle" fill={c('core')} fontSize="14" fontWeight="800">形而上学（物理学之后）</text>
            <text x="180" y="65" textAnchor="middle" fill="var(--text-primary)" fontSize="12">存在 · 时间 · 因果 · 自由</text>
          </g>
          <g opacity={o('flow')}>
            <rect x="40" y="92" width="132" height="44" rx="10" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="106" y="119" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">古典：第一哲学</text>
            <rect x="188" y="92" width="132" height="44" rx="10" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="254" y="119" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">批判：静止思维</text>
          </g>
          <g opacity={o('system')}>
            <rect x="40" y="150" width="280" height="28" rx="14" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">一词双义 · 先辨语境再读辩证法</text>
          </g>
        </g>
      );

    case 'dialectics':
      return (
        <g>
          <g opacity={o('core')}>
            <circle cx="84" cy="134" r="30" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="84" y="140" textAnchor="middle" fill={c('core')} fontSize="14" fontWeight="800">正题</text>
            <circle cx="276" cy="134" r="30" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="276" y="140" textAnchor="middle" fill={c('core')} fontSize="14" fontWeight="800">反题</text>
          </g>
          <g opacity={o('flow')}>
            <line x1="116" y1="134" x2="244" y2="134" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="6 3" className={anim('flow')} />
            <text x="180" y="124" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">矛盾对撞</text>
            <path d="M102 108 L156 68 M258 108 L204 68" stroke={c('flow')} strokeWidth={w('flow')} />
          </g>
          <g opacity={o('system')}>
            <circle cx="180" cy="48" r="32" fill={c('system')} fillOpacity="0.22" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="46" textAnchor="middle" fill={c('system')} fontSize="14" fontWeight="800">合题</text>
            <text x="180" y="64" textAnchor="middle" fill="var(--text-primary)" fontSize="12">扬弃跃升</text>
          </g>
        </g>
      );

    case 'signifier-signified':
      // Redrawn: literal split coin/card (soundwave glyph vs visual tree) inside relational network
      return (
        <g>
          <g opacity={o('core')}>
            <rect x="96" y="24" width="168" height="50" rx="10" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="47" textAnchor="middle" fill={c('core')} fontSize="14" fontWeight="800">能指："树" / shù</text>
            <text x="180" y="65" textAnchor="middle" fill="var(--text-primary)" fontSize="12">声音与文字外壳</text>
          </g>
          <g opacity={o('flow')}>
            <line x1="88" y1="86" x2="272" y2="86" stroke={c('flow')} strokeWidth="2.4" strokeDasharray="6 4" />
            <rect x="96" y="98" width="168" height="50" rx="10" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="121" textAnchor="middle" fill={c('flow')} fontSize="14" fontWeight="800">所指：脑中树冠图像</text>
            <text x="180" y="139" textAnchor="middle" fill="var(--text-primary)" fontSize="12">任意约定绑定</text>
          </g>
          <g opacity={o('system')}>
            <circle cx="38" cy="86" r="18" fill="none" stroke={c('system')} strokeWidth={w('system')} />
            <text x="38" y="91" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">草</text>
            <circle cx="322" cy="86" r="18" fill="none" stroke={c('system')} strokeWidth={w('system')} />
            <text x="322" y="91" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">林</text>
            <line x1="56" y1="86" x2="96" y2="86" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" className={anim('system')} />
            <line x1="264" y1="86" x2="304" y2="86" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" className={anim('system')} />
            <text x="180" y="174" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">意义来自整张差异网络</text>
          </g>
        </g>
      );

    case 'existence-essence':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="90" y="30" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">器物（先图纸）</text>
            <rect x="30" y="44" width="120" height="36" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="90" y="67" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="600">预设本质</text>
            <line x1="90" y1="80" x2="90" y2="104" stroke={c('core')} strokeWidth="2" />
            <rect x="30" y="104" width="120" height="36" rx="8" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="90" y="127" textAnchor="middle" fill="var(--text-primary)" fontSize="13">被造存在</text>
          </g>
          <g opacity={o('flow')}>
            <text x="270" y="30" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">人（先出场）</text>
            <rect x="210" y="44" width="120" height="36" rx="8" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="270" y="67" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">先被抛入存在</text>
            <line x1="270" y1="80" x2="270" y2="104" stroke={c('flow')} strokeWidth="2.6" />
            <rect x="210" y="104" width="120" height="36" rx="8" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="270" y="127" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">选择刻出本质</text>
          </g>
          <g opacity={o('system')}>
            <rect x="44" y="154" width="272" height="26" rx="13" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">无预设剧本 → 彻底自由，彻底负责</text>
          </g>
        </g>
      );

    case 'being-in-the-world':
      return (
        <g>
          <g opacity={o('core')}>
            <circle cx="180" cy="88" r="66" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="6 4" />
            <circle cx="180" cy="88" r="28" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="93" textAnchor="middle" fill={c('core')} fontSize="14" fontWeight="800">此在</text>
          </g>
          <g opacity={o('flow')}>
            <text x="84" y="62" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">工具</text>
            <text x="276" y="62" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">他人</text>
            <text x="84" y="118" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">语言</text>
            <text x="276" y="118" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">时间</text>
            <line x1="106" y1="66" x2="154" y2="80" stroke={c('flow')} strokeWidth={w('flow')} />
            <line x1="254" y1="66" x2="206" y2="80" stroke={c('flow')} strokeWidth={w('flow')} />
            <line x1="106" y1="112" x2="154" y2="96" stroke={c('flow')} strokeWidth={w('flow')} />
            <line x1="254" y1="112" x2="206" y2="96" stroke={c('flow')} strokeWidth={w('flow')} />
          </g>
          <g opacity={o('system')}>
            <rect x="44" y="160" width="272" height="24" rx="12" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="177" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">顺手用时合一（上手）· 坏了才变客体</text>
          </g>
        </g>
      );

    case 'hermeneutic-circle':
      return (
        <g>
          <g opacity={o('core')}>
            <rect x="26" y="66" width="110" height="46" rx="23" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="81" y="94" textAnchor="middle" fill={c('core')} fontSize="14" fontWeight="800">整体地图</text>
          </g>
          <g opacity={o('flow')}>
            <rect x="224" y="66" width="110" height="46" rx="23" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="279" y="94" textAnchor="middle" fill={c('flow')} fontSize="14" fontWeight="800">单个黑话</text>
            <path d="M132 68 Q180 26 228 68" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="230,70 218,65 224,56" fill={c('flow')} />
            <text x="180" y="38" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">全局照亮局部</text>
          </g>
          <g opacity={o('system')}>
            <path d="M228 110 Q180 154 132 110" fill="none" stroke={c('system')} strokeWidth={w('system')} className={anim('system')} strokeDasharray={active === 'system' ? '6 3' : 'none'} />
            <polygon points="130,108 142,113 136,122" fill={c('system')} />
            <text x="180" y="158" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">局部反修全局 · 螺旋上升</text>
          </g>
        </g>
      );

    case 'alienation':
      return (
        <g>
          <g opacity={o('core')}>
            <circle cx="84" cy="88" r="38" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="84" y="93" textAnchor="middle" fill={c('core')} fontSize="14" fontWeight="800">创造者</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M122 68 Q180 32 232 68" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="42" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">亲手造出</text>
            <rect x="232" y="50" width="98" height="76" rx="12" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="281" y="84" textAnchor="middle" fill={c('flow')} fontSize="14" fontWeight="800">工具/KPI</text>
            <text x="281" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="12">脱离掌控</text>
          </g>
          <g opacity={o('system')}>
            <path d="M232 108 Q180 152 122 108" fill="none" stroke="#f43f5e" strokeWidth={w('system')} className={anim('system')} strokeDasharray="6 3" />
            <polygon points="120,106 134,108 127,118" fill="#f43f5e" />
            <text x="180" y="152" textAnchor="middle" fill="#f43f5e" fontSize="13" fontWeight="700">反噬并支配主体</text>
          </g>
        </g>
      );

    case 'categorical-imperative':
      return (
        <g>
          <g opacity={o('core')}>
            <circle cx="72" cy="84" r="34" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="72" y="81" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="800">我撒谎</text>
            <text x="72" y="99" textAnchor="middle" fill="var(--text-primary)" fontSize="12">个人准则</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M110 84 H158" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 3" className={anim('flow')} />
            <polygon points="162,84 150,77 150,91" fill={c('flow')} />
            <text x="134" y="72" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">×80亿</text>
            <circle cx="250" cy="84" r="56" fill="#f43f5e" fillOpacity="0.14" stroke="#f43f5e" strokeWidth={w('flow')} strokeDasharray="6 4" />
            <text x="250" y="78" textAnchor="middle" fill="#f43f5e" fontSize="14" fontWeight="800">信任崩盘</text>
            <text x="250" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="12">× 压测不通过</text>
          </g>
          <g opacity={o('system')}>
            <rect x="44" y="154" width="272" height="26" rx="13" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">铁律：永远把人当目的，而非纯工具</text>
          </g>
        </g>
      );

    case 'falsifiability':
      // Redrawn: cluster of white swans + 1 highlighted black swan breaking the hypothesis line
      return (
        <g>
          <g opacity={o('core')}>
            <text x="98" y="30" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">一万只白天鹅（证不死）</text>
            {[
              [48, 66], [84, 58], [120, 68], [62, 102], [100, 96], [136, 104],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="11" fill="#e2e8f0" fillOpacity="0.85" stroke={c('core')} strokeWidth="1.5" />
            ))}
          </g>
          <g opacity={o('flow')}>
            <path d="M164 84 H216" stroke="#f43f5e" strokeWidth={w('flow')} strokeDasharray="5 3" className={anim('flow')} />
            <polygon points="220,84 208,77 208,91" fill="#f43f5e" />
            <circle cx="268" cy="84" r="34" fill="#0b0f17" stroke="#f43f5e" strokeWidth={w('flow') + 1} />
            <text x="268" y="81" textAnchor="middle" fill="#f43f5e" fontSize="13" fontWeight="800">黑天鹅</text>
            <text x="268" y="99" textAnchor="middle" fill="var(--text-primary)" fontSize="12">一剑封喉</text>
          </g>
          <g opacity={o('system')}>
            <rect x="34" y="148" width="292" height="28" rx="14" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="167" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">敢亮出打脸条件 = 科学 · 万金油 = 伪科学</text>
          </g>
        </g>
      );

    case 'paradigm-shift':
      // Redrawn: old axis grid cracked by anomaly -> new rotated coordinate grid
      return (
        <g>
          <g opacity={o('core')}>
            <line x1="28" y1="126" x2="118" y2="126" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="28" y1="126" x2="28" y2="42" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="58" cy="96" r="5" fill={c('core')} />
            <circle cx="84" cy="76" r="5" fill={c('core')} />
            <text x="74" y="152" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">旧坐标系</text>
          </g>
          <g opacity={o('flow')}>
            <polygon points="180,44 214,86 180,128 146,86" fill="#f43f5e" fillOpacity="0.18" stroke="#f43f5e" strokeWidth={w('flow')} />
            <text x="180" y="91" textAnchor="middle" fill="#f43f5e" fontSize="13" fontWeight="800">反常爆雷</text>
          </g>
          <g opacity={o('system')}>
            <g transform="rotate(-14 286 86)">
              <line x1="242" y1="126" x2="334" y2="126" stroke={c('system')} strokeWidth={w('system')} />
              <line x1="242" y1="126" x2="242" y2="40" stroke={c('system')} strokeWidth={w('system')} />
              <circle cx="272" cy="94" r="5" fill={c('system')} />
              <circle cx="298" cy="74" r="5" fill={c('system')} />
              <circle cx="318" cy="56" r="5" fill={c('system')} />
            </g>
            <text x="288" y="152" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">掀桌换新坐标系</text>
          </g>
        </g>
      );

    case 'deconstruction':
    default:
      return (
        <g>
          <g opacity={o('core')}>
            <rect x="30" y="34" width="118" height="42" rx="10" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="89" y="60" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">中心 / 理性 (高)</text>
            <rect x="30" y="98" width="118" height="42" rx="10" fill="none" stroke="var(--svg-muted)" strokeWidth="1.6" />
            <text x="89" y="124" textAnchor="middle" fill="var(--text-secondary)" fontSize="13">边缘 / 感性 (低)</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M156 88 H206" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray="5 3" />
            <polygon points="210,88 198,81 198,95" fill={c('flow')} />
            <text x="182" y="74" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">撬裂缝</text>
          </g>
          <g opacity={o('system')}>
            <circle cx="256" cy="88" r="36" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth={w('system')} />
            <circle cx="296" cy="88" r="36" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth={w('system')} />
            <text x="276" y="93" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="800">互相寄生</text>
          </g>
        </g>
      );
  }
}
