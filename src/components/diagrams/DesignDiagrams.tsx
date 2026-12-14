import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function DesignDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'des-gestalt':
      return (
        <g>
          {/* Proximity: two distinct dot clusters */}
          <g opacity={o('core')}>
            <rect x="20" y="34" width="100" height="106" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.2" />
            <rect x="30" y="54" width="34" height="66" rx="6" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="4 3" />
            <rect x="76" y="54" width="34" height="66" rx="6" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="4 3" />
            <circle cx="47" cy="69" r="5" fill={c('core')} />
            <circle cx="47" cy="87" r="5" fill={c('core')} />
            <circle cx="47" cy="105" r="5" fill={c('core')} />
            <circle cx="93" cy="69" r="5" fill={c('core')} />
            <circle cx="93" cy="87" r="5" fill={c('core')} />
            <circle cx="93" cy="105" r="5" fill={c('core')} />
            <text x="70" y="25" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">接近性 · 成组</text>
          </g>
          {/* Closure: implied triangle from corner arcs */}
          <g opacity={o('flow')}>
            <rect x="130" y="34" width="100" height="106" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.2" />
            <path d="M180 56 L172 70 M180 56 L188 70" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <path d="M150 112 L166 112 M150 112 L158 98" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <path d="M210 112 L194 112 M210 112 L202 98" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <polygon points="180,58 152,110 208,110" fill={c('flow')} fillOpacity="0.15" stroke={c('flow')} strokeWidth="1.5" strokeDasharray="5 4" className={anim('flow')} />
            <text x="180" y="25" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">闭合性 · 脑补</text>
          </g>
          {/* Similarity + system bar */}
          <g opacity={o('system')}>
            <rect x="240" y="34" width="100" height="106" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.2" />
            <circle cx="264" cy="62" r="5.5" fill="var(--svg-muted)" />
            <circle cx="290" cy="62" r="5.5" fill="var(--svg-muted)" />
            <circle cx="316" cy="62" r="5.5" fill="var(--svg-muted)" />
            <rect x="258" y="81" width="12" height="12" rx="2" fill={c('system')} />
            <rect x="284" y="81" width="12" height="12" rx="2" fill={c('system')} />
            <rect x="310" y="81" width="12" height="12" rx="2" fill={c('system')} />
            <circle cx="264" cy="112" r="5.5" fill="var(--svg-muted)" />
            <circle cx="290" cy="112" r="5.5" fill="var(--svg-muted)" />
            <circle cx="316" cy="112" r="5.5" fill="var(--svg-muted)" />
            <text x="290" y="25" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">相似性 · 归类</text>
            <rect x="26" y="152" width="308" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">无需硬画框线 · 大脑自动打包建立秩序</text>
          </g>
        </g>
      );

    case 'des-negative-space':
      return (
        <g>
          {/* Crowded layout vs breathing transition */}
          <g opacity={o('flow')}>
            <rect x="20" y="34" width="136" height="106" rx="8" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <rect x="26" y="40" width="60" height="28" rx="3" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth="1.2" />
            <rect x="90" y="40" width="60" height="28" rx="3" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth="1.2" />
            <rect x="26" y="72" width="124" height="26" rx="3" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth="1.2" />
            <rect x="26" y="102" width="40" height="32" rx="3" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth="1.2" />
            <rect x="70" y="102" width="38" height="32" rx="3" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth="1.2" />
            <rect x="112" y="102" width="38" height="32" rx="3" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth="1.2" />
            <text x="88" y="25" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">塞满窒息 · 无处落眼</text>
            <path d="M162 87 H194" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="198,87 190,82 190,92" fill={c('flow')} />
          </g>
          {/* Generous whitespace spotlighting the hero */}
          <g opacity={o('core')}>
            <rect x="204" y="34" width="136" height="106" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="272" cy="80" r="18" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="250" y1="112" x2="294" y2="112" stroke={c('core')} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="272" y1="40" x2="272" y2="56" stroke={c('core')} strokeWidth="1.2" strokeDasharray="3 3" />
            <line x1="214" y1="80" x2="246" y2="80" stroke={c('core')} strokeWidth="1.2" strokeDasharray="3 3" />
            <line x1="298" y1="80" x2="330" y2="80" stroke={c('core')} strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="272" y="25" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">留白清场 · 主角凸显</text>
          </g>
          {/* System summary */}
          <g opacity={o('system')}>
            <rect x="26" y="152" width="308" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">正空间放主体 · 负空间给视线氧气与高级感</text>
          </g>
        </g>
      );

    case 'des-visual-hierarchy':
      return (
        <g>
          {/* Page hierarchy blocks */}
          <g opacity={o('core')}>
            <rect x="24" y="26" width="186" height="118" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.4" />
            <rect x="38" y="38" width="136" height="22" rx="4" fill={c('core')} fillOpacity="0.32" stroke={c('core')} strokeWidth={w('core')} />
            <text x="106" y="53" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">一级主标题</text>
            <rect x="38" y="70" width="106" height="14" rx="3" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth="1.2" />
            <line x1="38" y1="96" x2="178" y2="96" stroke="var(--svg-muted)" strokeWidth="2" />
            <line x1="38" y1="106" x2="152" y2="106" stroke="var(--svg-muted)" strokeWidth="2" />
            <rect x="132" y="118" width="64" height="18" rx="4" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth={w('core')} />
            <text x="164" y="131" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">行动钮</text>
          </g>
          {/* Eye-flow Z/F trajectory */}
          <g opacity={o('flow')}>
            <path d="M52 49 H182 L54 77 H144 L122 127" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : '4 3'} />
            <circle cx="52" cy="49" r="8" fill="#0d1320" stroke={c('flow')} strokeWidth="2" />
            <text x="52" y="53" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">1</text>
            <circle cx="54" cy="77" r="8" fill="#0d1320" stroke={c('flow')} strokeWidth="2" />
            <text x="54" y="81" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">2</text>
            <circle cx="122" cy="127" r="8" fill="#0d1320" stroke={c('flow')} strokeWidth="2" />
            <text x="122" y="131" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">3</text>
          </g>
          {/* Right legend + bottom system bar */}
          <g opacity={o('system')}>
            <rect x="224" y="26" width="116" height="118" rx="8" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <text x="282" y="48" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">阅读动线排序</text>
            <text x="282" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="10">1. 先抓最大最亮</text>
            <text x="282" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">2. 再扫次级说明</text>
            <text x="282" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="10">3. 稳落行动终点</text>
            <rect x="26" y="154" width="308" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="180" y="170" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">层级定主次 · 动线牵视线 · 三秒抓住重点</text>
          </g>
        </g>
      );

    case 'des-thirds-golden-ratio':
      return (
        <g>
          {/* Rule of Thirds */}
          <g opacity={o('core')}>
            <rect x="22" y="34" width="144" height="104" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="70" y1="34" x2="70" y2="138" stroke={c('core')} strokeWidth="1.2" strokeDasharray="4 3" />
            <line x1="118" y1="34" x2="118" y2="138" stroke={c('core')} strokeWidth="1.2" strokeDasharray="4 3" />
            <line x1="22" y1="68" x2="166" y2="68" stroke={c('core')} strokeWidth="1.2" strokeDasharray="4 3" />
            <line x1="22" y1="104" x2="166" y2="104" stroke={c('core')} strokeWidth="1.2" strokeDasharray="4 3" />
            <circle cx="70" cy="68" r="3.5" fill="var(--svg-muted)" />
            <circle cx="70" cy="104" r="3.5" fill="var(--svg-muted)" />
            <circle cx="118" cy="104" r="3.5" fill="var(--svg-muted)" />
            <circle cx="118" cy="68" r="9" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth="2.2" />
            <circle cx="118" cy="68" r="3.5" fill={c('core')} />
            <text x="94" y="25" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">三分法 · 井字交点</text>
          </g>
          {/* Golden Ratio Spiral */}
          <g opacity={o('flow')}>
            <rect x="192" y="34" width="146" height="104" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <line x1="282" y1="34" x2="282" y2="138" stroke="var(--border)" strokeWidth="1.2" />
            <line x1="282" y1="90" x2="338" y2="90" stroke="var(--border)" strokeWidth="1.2" />
            <line x1="304" y1="90" x2="304" y2="138" stroke="var(--border)" strokeWidth="1.2" />
            <path d="M192 138 A90 90 0 0 1 282 48 A56 56 0 0 1 338 104 A34 34 0 0 1 304 138 A22 22 0 0 1 282 116 A14 14 0 0 1 296 102" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <circle cx="296" cy="102" r="4" fill={c('flow')} />
            <text x="265" y="25" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">黄金螺旋 · 1 : 1.618</text>
          </g>
          {/* System balance bar */}
          <g opacity={o('system')}>
            <rect x="26" y="152" width="308" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">避开正中呆板 · 用比例在稳定与张力间找平衡</text>
          </g>
        </g>
      );

    case 'des-color-value':
      return (
        <g>
          {/* Value tonal scale (grayscale skeleton) */}
          <g opacity={o('core')}>
            <rect x="22" y="36" width="150" height="102" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="32" y="50" width="24" height="54" rx="3" fill={c('core')} fillOpacity="0.1" stroke="var(--border)" strokeWidth="1" />
            <rect x="59" y="50" width="24" height="54" rx="3" fill={c('core')} fillOpacity="0.28" stroke="var(--border)" strokeWidth="1" />
            <rect x="86" y="50" width="24" height="54" rx="3" fill={c('core')} fillOpacity="0.52" stroke="var(--border)" strokeWidth="1" />
            <rect x="113" y="50" width="24" height="54" rx="3" fill={c('core')} fillOpacity="0.76" stroke="var(--border)" strokeWidth="1" />
            <rect x="140" y="50" width="24" height="54" rx="3" fill={c('core')} fillOpacity="0.96" stroke="var(--border)" strokeWidth="1" />
            <text x="44" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="10">暗</text>
            <text x="98" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="10">明度阶梯</text>
            <text x="152" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="10">亮</text>
            <text x="97" y="25" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">明度骨架 · 黑白过关</text>
          </g>
          {/* Hue / Complementary tension wheel */}
          <g opacity={o('flow')}>
            <rect x="192" y="36" width="146" height="102" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.2" />
            <circle cx="265" cy="87" r="36" fill="none" stroke="var(--border)" strokeWidth="1.6" strokeDasharray="5 4" />
            <circle cx="235" cy="69" r="10" fill={c('flow')} fillOpacity="0.32" stroke={c('flow')} strokeWidth="2" />
            <text x="235" y="73" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">暖</text>
            <circle cx="295" cy="105" r="10" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth="2" />
            <text x="295" y="109" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">冷</text>
            <path d="M244 74 L286 100" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <text x="265" y="25" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">互补与冷暖 · 情绪冲突</text>
          </g>
          {/* System summary */}
          <g opacity={o('system')}>
            <rect x="24" y="152" width="312" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">明度撑骨架 · 饱和调音量 · 色相定性格</text>
          </g>
        </g>
      );

    case 'des-grid-rhythm':
      return (
        <g>
          {/* Underlying 4-column grid scaffold */}
          <g opacity={o('core')}>
            <rect x="22" y="34" width="316" height="106" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.2" />
            <rect x="34" y="42" width="66" height="90" fill={c('core')} fillOpacity="0.09" stroke={c('core')} strokeWidth="1" strokeDasharray="3 3" />
            <rect x="110" y="42" width="66" height="90" fill={c('core')} fillOpacity="0.09" stroke={c('core')} strokeWidth="1" strokeDasharray="3 3" />
            <rect x="186" y="42" width="66" height="90" fill={c('core')} fillOpacity="0.09" stroke={c('core')} strokeWidth="1" strokeDasharray="3 3" />
            <rect x="262" y="42" width="66" height="90" fill={c('core')} fillOpacity="0.09" stroke={c('core')} strokeWidth="1" strokeDasharray="3 3" />
            <text x="104" y="25" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">隐形分栏 · 统一节拍</text>
          </g>
          {/* Snapped rhythm cards + intentional breakout card */}
          <g opacity={o('flow')}>
            <rect x="34" y="48" width="142" height="32" rx="4" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth="1.6" />
            <text x="105" y="68" textAnchor="middle" fill="var(--text-primary)" fontSize="10">跨两栏主视觉</text>
            <rect x="186" y="48" width="66" height="32" rx="4" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.4" />
            <rect x="262" y="48" width="66" height="32" rx="4" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.4" />
            <rect x="34" y="90" width="66" height="34" rx="4" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.4" />
            <rect x="110" y="90" width="66" height="34" rx="4" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.4" />
            {/* Deliberate breakout card */}
            <rect x="196" y="84" width="124" height="44" rx="5" fill={c('flow')} fillOpacity="0.3" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} />
            <text x="258" y="110" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">刻意破格焦点</text>
            <text x="266" y="25" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">对齐韵律 · 破格惊喜</text>
          </g>
          {/* System summary */}
          <g opacity={o('system')}>
            <rect x="26" y="152" width="308" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">先严守工业秩序 · 再在关键处打破常规</text>
          </g>
        </g>
      );

    case 'des-affordance':
      return (
        <g>
          {/* Physical affordance: Pull handle vs Push plate */}
          <g opacity={o('core')}>
            <rect x="20" y="34" width="150" height="106" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            {/* Pull handle */}
            <rect x="44" y="54" width="34" height="58" rx="4" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <path d="M56 68 H68 V98 H56" fill="none" stroke={c('core')} strokeWidth="3" strokeLinecap="round" />
            <text x="61" y="128" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">拉把</text>
            {/* Push plate */}
            <rect x="108" y="54" width="34" height="58" rx="4" fill="none" stroke="var(--border)" strokeWidth="1.4" />
            <rect x="116" y="66" width="18" height="34" rx="2" fill={c('core')} fillOpacity="0.32" stroke={c('core')} strokeWidth="1.8" />
            <text x="125" y="128" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">推板</text>
            <text x="95" y="25" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">物理可供性 · 形状即用法</text>
          </g>
          {/* Digital signifier: elevated button + cursor */}
          <g opacity={o('flow')}>
            <rect x="190" y="34" width="150" height="106" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.2" />
            {/* Shadow + button face */}
            <rect x="220" y="71" width="94" height="32" rx="7" fill={c('flow')} fillOpacity="0.16" />
            <rect x="216" y="66" width="94" height="32" rx="7" fill={c('flow')} fillOpacity="0.28" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="263" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">立即提交</text>
            {/* Cursor & click ripple */}
            <polygon points="300,90 300,112 307,106 314,114 318,111 311,103 318,101" fill={c('flow')} />
            <circle cx="300" cy="90" r="10" fill="none" stroke={c('flow')} strokeWidth="1.4" strokeDasharray="3 3" className={anim('flow')} />
            <text x="265" y="25" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">界面示能 · 阴影暗示可点</text>
          </g>
          {/* System summary */}
          <g opacity={o('system')}>
            <rect x="26" y="152" width="308" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">好交互靠视觉线索自解释 · 绝不靠贴说明书</text>
          </g>
        </g>
      );

    case 'des-mental-model':
      return (
        <g>
          {/* Mental model: familiar icons matching user expectation */}
          <g opacity={o('core')}>
            <rect x="20" y="34" width="150" height="106" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            {/* Trash can icon */}
            <rect x="44" y="60" width="24" height="28" rx="3" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth="1.8" />
            <line x1="40" y1="60" x2="72" y2="60" stroke={c('core')} strokeWidth="2" />
            <line x1="51" y1="54" x2="61" y2="54" stroke={c('core')} strokeWidth="2" />
            <text x="56" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="10">删除</text>
            {/* Toggle switch */}
            <rect x="102" y="64" width="44" height="22" rx="11" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth="1.8" />
            <circle cx="135" cy="75" r="7.5" fill={c('core')} />
            <text x="124" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="10">开关</text>
            <text x="95" y="128" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="600">顺应大脑旧脚本</text>
            <text x="95" y="25" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">心智模型 · 零学习成本</text>
          </g>
          {/* Poka-yoke keyed plug */}
          <g opacity={o('flow')}>
            <rect x="190" y="34" width="150" height="106" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.2" />
            {/* Keyed plug */}
            <path d="M206 72 H242 V64 H256 V84 H242 V100 H206 Z" fill={c('flow')} fillOpacity="0.24" stroke={c('flow')} strokeWidth={w('flow')} />
            {/* Flow arrow */}
            <path d="M262 84 H284" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="288,84 281,79 281,89" fill={c('flow')} />
            {/* Matching asymmetric socket */}
            <path d="M294 60 H326 V108 H294 V92 H308 V76 H294 Z" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="265" y="128" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">异形防呆 · 插反进不去</text>
            <text x="265" y="25" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">防错设计 · 物理卡死错路</text>
          </g>
          {/* System summary */}
          <g opacity={o('system')}>
            <rect x="26" y="152" width="308" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">猜得准靠心智模型 · 错不了靠防错约束</text>
          </g>
        </g>
      );

    case 'des-depth-focal':
      return (
        <g>
          {/* Shallow Depth of Field optical plane */}
          <g opacity={o('core')}>
            <rect x="22" y="22" width="316" height="72" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.2" />
            {/* Lens */}
            <ellipse cx="48" cy="54" rx="8" ry="20" fill={c('core')} fillOpacity="0.24" stroke={c('core')} strokeWidth="2" />
            {/* Light rays focusing on sharp plane */}
            <path d="M56 40 L182 54 L310 38 M56 68 L182 54 L310 70" fill="none" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="4 3" />
            {/* Blurred foreground */}
            <circle cx="114" cy="54" r="10" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="114" y="84" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">前景虚</text>
            {/* Sharp subject */}
            <line x1="182" y1="30" x2="182" y2="74" stroke={c('core')} strokeWidth="1.5" strokeDasharray="3 2" />
            <circle cx="182" cy="54" r="10" fill={c('core')} fillOpacity="0.4" stroke={c('core')} strokeWidth={w('core')} />
            <text x="182" y="86" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">焦点锐利</text>
            {/* Blurred background */}
            <circle cx="282" cy="54" r="14" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="282" y="84" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">背景奶油虚化</text>
          </g>
          {/* Wide vs Telephoto focal compression */}
          <g opacity={o('flow')}>
            {/* Wide angle */}
            <rect x="22" y="102" width="150" height="44" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <path d="M36 124 L154 108 M36 124 L154 140" fill="none" stroke={c('flow')} strokeWidth="1.4" className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <circle cx="72" cy="124" r="8" fill={c('flow')} fillOpacity="0.35" />
            <polygon points="136,132 146,118 156,132" fill="var(--svg-muted)" />
            <text x="97" y="116" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">广角 · 拉大纵深</text>
            {/* Telephoto */}
            <rect x="188" y="102" width="150" height="44" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <path d="M202 124 L324 116 M202 124 L324 132" fill="none" stroke={c('flow')} strokeWidth="1.4" className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <circle cx="272" cy="126" r="7" fill={c('flow')} fillOpacity="0.35" />
            <polygon points="282,138 302,108 322,138" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth="1.2" />
            <text x="260" y="116" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">长焦 · 压扁空间</text>
          </g>
          {/* System summary */}
          <g opacity={o('system')}>
            <rect x="26" y="154" width="308" height="24" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="170" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">光学手段重塑空间距离 · 强控视觉层级</text>
          </g>
        </g>
      );

    case 'des-chiaroscuro':
      return (
        <g>
          {/* Sphere with light/shadow modeling & cast shadow */}
          <g opacity={o('core')}>
            {/* Cast shadow on ground */}
            <ellipse cx="206" cy="130" rx="44" ry="9" fill={c('core')} fillOpacity="0.16" stroke="var(--border)" strokeWidth="1" />
            {/* Main sphere */}
            <circle cx="180" cy="92" r="36" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            {/* Lit crescent on upper-left */}
            <path d="M150 74 A36 36 0 0 1 196 60 A30 30 0 0 0 156 106 A36 36 0 0 1 150 74 Z" fill={c('core')} fillOpacity="0.36" />
            {/* Core shadow band */}
            <path d="M188 126 A36 36 0 0 0 214 82 A28 28 0 0 1 174 124 Z" fill={c('core')} fillOpacity="0.1" />
            {/* Specular highlight dot */}
            <circle cx="164" cy="74" r="6" fill={c('core')} />
            <text x="180" y="42" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">亮面 · 明暗交界 · 投影</text>
          </g>
          {/* Three-point lighting rays */}
          <g opacity={o('flow')}>
            {/* Key light */}
            <circle cx="62" cy="46" r="10" fill={c('flow')} fillOpacity="0.3" stroke={c('flow')} strokeWidth="2" />
            <path d="M74 52 L140 74" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="144,75 135,69 133,77" fill={c('flow')} />
            <text x="62" y="72" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">主光</text>
            {/* Fill light */}
            <circle cx="62" cy="116" r="8" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.6" />
            <path d="M74 114 L138 104" fill="none" stroke={c('flow')} strokeWidth="1.4" strokeDasharray="4 4" />
            <text x="62" y="138" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">辅光</text>
            {/* Rim / Back light */}
            <circle cx="298" cy="52" r="9" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth="1.8" />
            <path d="M286 58 L220 80" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <path d="M208 69 A36 36 0 0 1 215 100" fill="none" stroke={c('flow')} strokeWidth="3" strokeLinecap="round" />
            <text x="298" y="78" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">轮廓光</text>
          </g>
          {/* System summary */}
          <g opacity={o('system')}>
            <rect x="26" y="152" width="308" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">主光立骨 · 辅光透气 · 轮廓光切出立体感</text>
          </g>
        </g>
      );

    case 'des-montage-kuleshov':
      return (
        <g>
          {/* Shot A: Neutral face */}
          <g opacity={o('core')}>
            <rect x="20" y="42" width="84" height="88" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="62" cy="82" r="22" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth="1.8" />
            <circle cx="54" cy="77" r="2.2" fill={c('core')} />
            <circle cx="70" cy="77" r="2.2" fill={c('core')} />
            <line x1="54" y1="92" x2="70" y2="92" stroke={c('core')} strokeWidth="2" />
            <text x="62" y="121" textAnchor="middle" fill="var(--text-primary)" fontSize="10">面无表情</text>
            <text x="62" y="30" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">镜头 A</text>
          </g>
          {/* Shot B branches: Soup vs Coffin */}
          <g opacity={o('flow')}>
            <path d="M106 86 H122 V58 H134 M122 86 V114 H134" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            {/* Soup frame */}
            <rect x="136" y="36" width="80" height="42" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <path d="M158 60 H194 A18 12 0 0 1 158 60 Z" fill={c('flow')} fillOpacity="0.3" stroke={c('flow')} strokeWidth="1.5" />
            <path d="M168 54 Q170 48 168 44 M182 54 Q184 48 182 44" fill="none" stroke={c('flow')} strokeWidth="1.4" />
            <text x="176" y="30" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">+ 镜头 B</text>
            {/* Coffin frame */}
            <rect x="136" y="92" width="80" height="42" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <polygon points="154,113 164,104 196,104 202,113 196,122 164,122" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth="1.5" />
            <text x="176" y="117" textAnchor="middle" fill="var(--text-primary)" fontSize="10">棺材</text>
          </g>
          {/* Third meaning inferred by audience */}
          <g opacity={o('system')}>
            <path d="M218 57 H240 M218 113 H240" fill="none" stroke={c('system')} strokeWidth={w('system')} />
            <polygon points="244,57 236,52 236,62" fill={c('system')} />
            <polygon points="244,113 236,108 236,118" fill={c('system')} />
            <rect x="246" y="38" width="94" height="38" rx="6" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth={w('system')} />
            <text x="293" y="61" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">脑补：饥饿</text>
            <rect x="246" y="94" width="94" height="38" rx="6" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth={w('system')} />
            <text x="293" y="117" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">脑补：悲痛</text>
            <text x="293" y="30" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">第三含义</text>
            <rect x="26" y="152" width="308" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">时间维度的格式塔 · 情绪诞生在剪辑缝隙里</text>
          </g>
        </g>
      );

    case 'des-form-follows-function':
      return (
        <g>
          {/* Function & physical constraints */}
          <g opacity={o('core')}>
            <rect x="20" y="36" width="122" height="102" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            {/* Airfoil cross-section + wind vectors */}
            <path d="M40 94 Q72 64 124 88 Q82 98 40 94 Z" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth="2" />
            <path d="M30 74 Q74 54 128 74" fill="none" stroke={c('core')} strokeWidth="1.3" strokeDasharray="4 3" />
            <path d="M30 106 Q78 106 128 102" fill="none" stroke={c('core')} strokeWidth="1.3" strokeDasharray="4 3" />
            <text x="81" y="126" textAnchor="middle" fill="var(--text-primary)" fontSize="10">气动与受力约束</text>
            <text x="81" y="25" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">先定功能目的</text>
          </g>
          {/* Pruning ornament -> pure form */}
          <g opacity={o('flow')}>
            <path d="M148 87 H208" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="214,87 205,81 205,93" fill={c('flow')} />
            <text x="180" y="74" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">砍掉冗饰</text>
            <text x="180" y="106" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">去花边炫技</text>
          </g>
          {/* Pure timeless form + system summary */}
          <g opacity={o('system')}>
            <rect x="218" y="36" width="122" height="102" rx="8" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <rect x="242" y="56" width="74" height="50" rx="14" fill={c('system')} fillOpacity="0.22" stroke={c('system')} strokeWidth="2" />
            <circle cx="279" cy="81" r="10" fill={c('system')} fillOpacity="0.4" />
            <text x="279" y="126" textAnchor="middle" fill="var(--text-primary)" fontSize="10">克制比例自生美</text>
            <text x="279" y="25" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">形式自然长成</text>
            <rect x="26" y="152" width="308" height="26" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">极致顺手自带永恒美感 · 一切形式替目的干活</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
