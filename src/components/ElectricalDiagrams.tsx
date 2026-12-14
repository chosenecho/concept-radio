import type { DiagramKind, HighlightPart } from '../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function ElectricalDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.42);
  const w = (part: HighlightPart) => (active === part ? 2.8 : 1.6);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'voltage-current-resistance':
      return (
        <g>
          <g opacity={o('core')}>
            <rect x="24" y="34" width="74" height="114" rx="8" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="28" y="54" width="66" height="90" rx="4" fill={c('core')} fillOpacity="0.24" />
            <text x="61" y="24" textAnchor="middle" fill={c('core')} fontSize="14" fontWeight="700">高压 U+</text>
            <text x="61" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="600">落差</text>
          </g>
          <g opacity={o('flow')}>
            <path
              d="M98 92 H144 L152 74 L166 110 L180 74 L194 110 L208 74 L216 92 H258"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '8 4' : 'none'}
            />
            <polygon points="260,92 248,85 248,99" fill={c('flow')} />
            <text x="180" y="56" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">电阻 R（发热）</text>
            <text x="180" y="132" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="600">电流 I →</text>
          </g>
          <g opacity={o('system')}>
            <rect x="266" y="84" width="70" height="64" rx="8" fill="none" stroke={c('system')} strokeWidth={w('system')} />
            <rect x="270" y="114" width="62" height="30" rx="4" fill={c('system')} fillOpacity="0.24" />
            <text x="301" y="74" textAnchor="middle" fill={c('system')} fontSize="14" fontWeight="700">低压 U-</text>
            <path d="M301 148 V174 H61 V148" fill="none" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 4" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">闭合回路</text>
          </g>
        </g>
      );

    case 'ohms-law':
      return (
        <g>
          <g opacity={o('core')}>
            <polygon points="180,20 266,158 94,158" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth={w('core')} strokeLinejoin="round" />
            <line x1="132" y1="96" x2="228" y2="96" stroke={c('core')} strokeWidth="2" />
            <line x1="180" y1="96" x2="180" y2="158" stroke={c('core')} strokeWidth="2" />
            <text x="180" y="76" textAnchor="middle" fill={c('core')} fontSize="26" fontWeight="800">U</text>
            <text x="148" y="138" textAnchor="middle" fill="var(--text-primary)" fontSize="23" fontWeight="700">I</text>
            <text x="212" y="138" textAnchor="middle" fill="var(--text-primary)" fontSize="23" fontWeight="700">R</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M24 132 L46 66 L64 96 L88 46" fill="none" stroke="#f43f5e" strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <text x="54" y="34" textAnchor="middle" fill="#f43f5e" fontSize="13" fontWeight="700">R → 0 短路</text>
            <text x="54" y="156" textAnchor="middle" fill="var(--text-primary)" fontSize="12">电流暴冲</text>
          </g>
          <g opacity={o('system')}>
            <rect x="266" y="54" width="82" height="58" rx="10" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="307" y="78" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">交流升级</text>
            <text x="307" y="99" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="600">R → Z</text>
          </g>
        </g>
      );

    case 'series-parallel':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="90" y="28" textAnchor="middle" fill={c('core')} fontSize="14" fontWeight="700">串联（单行道）</text>
            <path d="M18 88 H38 M92 88 H110 M164 88 H174" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="38" y="70" width="54" height="36" rx="6" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="110" y="70" width="54" height="36" rx="6" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="65" y="93" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="700">开关</text>
            <text x="137" y="93" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="700">负载</text>
            <text x="92" y="138" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="600">一断全断</text>
          </g>
          <line x1="184" y1="22" x2="184" y2="156" stroke="var(--border)" strokeDasharray="4 4" />
          <g opacity={o('flow')}>
            <text x="272" y="28" textAnchor="middle" fill={c('flow')} fontSize="14" fontWeight="700">并联（多车道）</text>
            <path
              d="M198 88 H222 V56 H244 M222 88 V120 H244 M302 56 H324 V120 H302 M324 88 H346"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '6 3' : 'none'}
            />
            <rect x="244" y="40" width="58" height="32" rx="6" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <rect x="244" y="104" width="58" height="32" rx="6" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="273" y="61" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">插座 A</text>
            <text x="273" y="125" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600">插座 B</text>
          </g>
          <g opacity={o('system')}>
            <rect x="34" y="154" width="292" height="28" rx="14" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="173" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">开关串联控总路 · 家电并联各拿 220V</text>
          </g>
        </g>
      );

    case 'ac-dc-wave':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="28" y="34" fill={c('core')} fontSize="14" fontWeight="700">DC 直流（恒定单向）</text>
            <line x1="28" y1="68" x2="332" y2="68" stroke="var(--border)" strokeDasharray="3 3" />
            <line x1="28" y1="48" x2="328" y2="48" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="332,48 318,41 318,55" fill={c('core')} />
          </g>
          <g opacity={o('flow')}>
            <text x="28" y="104" fill={c('flow')} fontSize="14" fontWeight="700">AC 交流（50Hz 周期往复）</text>
            <line x1="28" y1="142" x2="332" y2="142" stroke="var(--border)" strokeDasharray="3 3" />
            <path
              d="M28 142 Q66 98 104 142 T180 142 T256 142 T332 142"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '8 4' : 'none'}
            />
          </g>
          <g opacity={o('system')}>
            <rect x="24" y="158" width="144" height="26" rx="8" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="96" y="176" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">电网跑 AC 易变压</text>
            <rect x="192" y="158" width="144" height="26" rx="8" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="264" y="176" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">芯片跑 DC 搞计算</text>
          </g>
        </g>
      );

    case 'capacitor-inductor':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="92" y="30" textAnchor="middle" fill={c('core')} fontSize="14" fontWeight="700">电容 C（蓄水池）</text>
            <line x1="28" y1="88" x2="78" y2="88" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="78" y1="54" x2="78" y2="122" stroke={c('core')} strokeWidth="4" />
            <line x1="104" y1="54" x2="104" y2="122" stroke={c('core')} strokeWidth="4" />
            <line x1="104" y1="88" x2="156" y2="88" stroke={c('core')} strokeWidth={w('core')} />
            <text x="92" y="148" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="700">稳电压 · 隔直通交</text>
          </g>
          <line x1="180" y1="22" x2="180" y2="156" stroke="var(--border)" strokeDasharray="4 4" />
          <g opacity={o('flow')}>
            <text x="268" y="30" textAnchor="middle" fill={c('flow')} fontSize="14" fontWeight="700">电感 L（重飞轮）</text>
            <path
              d="M200 88 H218 C218 60 240 60 240 88 C240 60 262 60 262 88 C262 60 284 60 284 88 C284 60 306 60 306 88 H332"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
            />
            <text x="268" y="148" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="700">稳电流 · 通直阻高频</text>
          </g>
          <g opacity={o('system')}>
            <rect x="44" y="160" width="272" height="24" rx="12" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="177" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">惯性抗拒变化 → 相位差与滤波之源</text>
          </g>
        </g>
      );

    case 'phase-impedance':
      return (
        <g>
          <g opacity={o('core')}>
            <line x1="24" y1="98" x2="336" y2="98" stroke="var(--border)" />
            <path d="M24 98 Q68 34 112 98 T200 98 T288 98" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="68" y="28" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">电压 U</text>
          </g>
          <g opacity={o('flow')}>
            <path
              d="M68 98 Q112 34 156 98 T244 98 T332 98"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              strokeDasharray="6 4"
              className={anim('flow')}
            />
            <line x1="68" y1="54" x2="112" y2="54" stroke={c('flow')} strokeWidth="2.4" />
            <text x="188" y="28" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">电流 I（滞后 φ）</text>
            <text x="90" y="48" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">φ</text>
          </g>
          <g opacity={o('system')}>
            <rect x="46" y="150" width="268" height="30" rx="8" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="170" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">总阻抗 Z = 电阻 R + 感抗/容抗 X</text>
          </g>
        </g>
      );

    case 'electromagnetic-induction':
      return (
        <g>
          <g opacity={o('core')}>
            <rect x="24" y="64" width="88" height="48" rx="8" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="68" y1="64" x2="68" y2="112" stroke={c('core')} strokeWidth="1.6" />
            <text x="46" y="94" textAnchor="middle" fill="var(--text-primary)" fontSize="16" fontWeight="700">S</text>
            <text x="90" y="94" textAnchor="middle" fill={c('core')} fontSize="16" fontWeight="700">N</text>
            <text x="68" y="48" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">磁铁运动 ↔</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M118 88 H164" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 3" className={anim('flow')} />
            <polygon points="166,88 154,81 154,95" fill={c('flow')} />
            <text x="142" y="72" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">ΔΦ 变化</text>
            <ellipse cx="204" cy="88" rx="18" ry="40" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <ellipse cx="222" cy="88" rx="18" ry="40" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <ellipse cx="240" cy="88" rx="18" ry="40" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
          </g>
          <g opacity={o('system')}>
            <path d="M258 74 H308 V102 H258" fill="none" stroke={c('system')} strokeWidth={w('system')} />
            <circle cx="308" cy="88" r="22" fill={c('system')} fillOpacity="0.2" stroke={c('system')} strokeWidth={w('system')} />
            <text x="308" y="94" textAnchor="middle" fill={c('system')} fontSize="15" fontWeight="800">电</text>
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">发电机 · 电机 · 变压器同源</text>
          </g>
        </g>
      );

    case 'transformer':
      return (
        <g>
          <g opacity={o('core')}>
            <rect x="112" y="34" width="136" height="108" rx="10" fill="none" stroke={c('core')} strokeWidth="10" strokeOpacity="0.32" />
            <rect x="112" y="34" width="136" height="108" rx="10" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="84" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">闭合铁芯</text>
            <text x="180" y="104" textAnchor="middle" fill="var(--text-primary)" fontSize="12">交变磁场</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M36 52 H106 M106 58 C84 58 84 74 106 74 C84 74 84 90 106 90 C84 90 84 106 106 106 C84 106 84 122 106 122 H36" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="64" y="36" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">初级 N1</text>
            <path d="M324 52 H254 M254 66 C276 66 276 92 254 92 C276 92 276 118 254 118 H324" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="296" y="36" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">次级 N2</text>
          </g>
          <g opacity={o('system')}>
            <rect x="34" y="154" width="292" height="28" rx="14" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="180" y="173" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">U1 / U2 = N1 / N2 · 高压小电流省损</text>
          </g>
        </g>
      );

    case 'three-phase':
      return (
        <g>
          <g opacity={o('core')}>
            <line x1="20" y1="92" x2="340" y2="92" stroke="var(--border)" />
            <path d="M20 92 Q62 32 104 92 T188 92 T272 92" fill="none" stroke="#38bdf8" strokeWidth={w('core')} />
            <path d="M68 92 Q110 32 152 92 T236 92 T320 92" fill="none" stroke="#f59e0b" strokeWidth={w('core')} />
            <path d="M116 92 Q158 32 200 92 T284 92" fill="none" stroke="#f43f5e" strokeWidth={w('core')} />
            <text x="58" y="28" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">L1 0°</text>
            <text x="150" y="28" textAnchor="middle" fill="#f59e0b" fontSize="13" fontWeight="700">L2 120°</text>
            <text x="248" y="28" textAnchor="middle" fill="#f43f5e" fontSize="13" fontWeight="700">L3 240°</text>
          </g>
          <g opacity={o('flow')}>
            <rect x="24" y="144" width="144" height="32" rx="8" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.4" />
            <text x="96" y="165" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">火对零 = 220V</text>
            <rect x="192" y="144" width="144" height="32" rx="8" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth="1.4" />
            <text x="264" y="165" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">火对火 = 380V</text>
          </g>
          <g opacity={o('system')}>
            <circle cx="316" cy="54" r="20" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 3" className={anim('system')} />
            <text x="316" y="59" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">旋磁</text>
          </g>
        </g>
      );

    case 'power-factor':
      return (
        <g>
          <g opacity={o('core')}>
            <polygon points="40,148 214,148 214,42" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="128" y="170" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">有功 P（真干活的酒）</text>
            <text x="108" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600" transform="rotate(-31 108 84)">视在 S（整杯）</text>
          </g>
          <g opacity={o('flow')}>
            <line x1="214" y1="42" x2="214" y2="148" stroke={c('flow')} strokeWidth={w('flow') + 1} />
            <path d="M84 148 A44 44 0 0 0 76 126" fill="none" stroke={c('flow')} strokeWidth="2.8" />
            <text x="96" y="138" fill={c('flow')} fontSize="14" fontWeight="800">φ</text>
            <text x="284" y="78" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">无功 Q</text>
            <text x="284" y="98" textAnchor="middle" fill="var(--text-primary)" fontSize="12">建磁场泡沫</text>
          </g>
          <g opacity={o('system')}>
            <rect x="234" y="122" width="114" height="44" rx="10" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth={w('system')} />
            <text x="291" y="142" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">并电容柜</text>
            <text x="291" y="159" textAnchor="middle" fill="var(--text-primary)" fontSize="12">消泡沫提效</text>
          </g>
        </g>
      );

    case 'grounding-rcd':
      return (
        <g>
          <g opacity={o('core')}>
            <line x1="20" y1="54" x2="218" y2="54" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="20" y1="104" x2="218" y2="104" stroke={c('core')} strokeWidth={w('core')} />
            <text x="48" y="42" fill={c('core')} fontSize="13" fontWeight="700">火线 L →</text>
            <text x="48" y="124" fill={c('core')} fontSize="13" fontWeight="700">← 零线 N</text>
            <rect x="218" y="40" width="84" height="78" rx="10" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="260" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="700">电器外壳</text>
          </g>
          <g opacity={o('flow')}>
            <ellipse cx="148" cy="79" rx="18" ry="42" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="148" y="26" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">RCD 查账环</text>
            <text x="116" y="162" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">进出差 ≥30mA 秒跳闸</text>
          </g>
          <g opacity={o('system')}>
            <path d="M260 118 V150" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 3" className={anim('system')} />
            <line x1="238" y1="150" x2="282" y2="150" stroke={c('system')} strokeWidth="3" />
            <line x1="246" y1="158" x2="274" y2="158" stroke={c('system')} strokeWidth="2.4" />
            <line x1="254" y1="166" x2="266" y2="166" stroke={c('system')} strokeWidth="2" />
            <text x="320" y="156" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">PE 接地</text>
          </g>
        </g>
      );

    case 'breaker-overload':
      // Redrawn: physical bimetallic strip bending + electromagnet kicking open lever
      return (
        <g>
          <g opacity={o('core')}>
            {/* Main switch lever breaking open */}
            <line x1="32" y1="42" x2="128" y2="42" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="128" y1="42" x2="216" y2="18" stroke={c('core')} strokeWidth={w('core') + 1} />
            <circle cx="128" cy="42" r="5" fill={c('core')} />
            <circle cx="224" cy="42" r="5" fill="none" stroke={c('core')} strokeWidth="2" />
            <line x1="224" y1="42" x2="328" y2="42" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="64" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">机械脱扣 · 强断电路</text>
          </g>
          <g opacity={o('flow')}>
            {/* Left: curved bimetallic strip (thermal) */}
            <path d="M74 150 Q62 114 96 86" fill="none" stroke="#f59e0b" strokeWidth={w('flow') + 1} />
            <path d="M80 150 Q68 116 102 89" fill="none" stroke={c('flow')} strokeWidth="2" />
            <text x="86" y="172" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">双金属片受热弯（慢）</text>
            {/* Right: solenoid coil kicking up (magnetic) */}
            <path d="M234 142 C234 126 254 126 254 142 C254 126 274 126 274 142 C274 126 294 126 294 142" fill="none" stroke="#f43f5e" strokeWidth={w('flow')} />
            <path d="M264 124 V82" stroke="#f43f5e" strokeWidth={w('flow')} strokeDasharray="5 3" className={anim('flow')} />
            <polygon points="264,78 257,90 271,90" fill="#f43f5e" />
            <text x="268" y="172" textAnchor="middle" fill="#f43f5e" fontSize="13" fontWeight="700">电磁铁秒踹（快）</text>
          </g>
          <g opacity={o('system')}>
            <rect x="134" y="92" width="92" height="44" rx="10" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="112" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">保电线</text>
            <text x="180" y="129" textAnchor="middle" fill="var(--text-primary)" fontSize="12">不着火</text>
          </g>
        </g>
      );

    case 'relay-self-lock':
      return (
        <g>
          <g opacity={o('core')}>
            <rect x="20" y="30" width="76" height="34" rx="8" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="58" y="52" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="600">停 SB1</text>
            <line x1="96" y1="47" x2="122" y2="47" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="122" y="30" width="84" height="34" rx="8" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="164" y="52" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">启 SB2</text>
          </g>
          <g opacity={o('flow')}>
            <path
              d="M108 47 V108 H122 M206 47 V108 H220 V47"
              fill="none"
              stroke={c('flow')}
              strokeWidth={w('flow')}
              className={anim('flow')}
              strokeDasharray={active === 'flow' ? '6 3' : 'none'}
            />
            <rect x="122" y="90" width="84" height="36" rx="8" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="164" y="113" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">KM 自锁</text>
            <line x1="206" y1="47" x2="254" y2="47" stroke={c('flow')} strokeWidth={w('flow')} />
            <circle cx="288" cy="47" r="30" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="288" y="52" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="700">KM 线圈</text>
          </g>
          <g opacity={o('system')}>
            <path d="M288 77 V118" stroke={c('system')} strokeWidth="2" strokeDasharray="4 3" />
            <rect x="234" y="118" width="108" height="40" rx="10" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth={w('system')} />
            <text x="288" y="143" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">强电主电机</text>
            <text x="118" y="162" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="600">PLC 梯形图物理鼻祖</text>
          </g>
        </g>
      );

    case 'rectifier-inverter':
      // Redrawn: real waveform evolution AC -> pulsating DC -> flat DC -> variable AC
      return (
        <g>
          <g opacity={o('core')}>
            <text x="60" y="30" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">输入 AC</text>
            <path d="M22 76 Q41 42 60 76 T98 76" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="24" y="106" width="72" height="34" rx="8" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth="1.6" />
            <text x="60" y="128" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">整流桥</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M100 76 H126" stroke={c('flow')} strokeWidth="2" />
            <text x="180" y="30" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">脉动 → 平直 DC</text>
            <path d="M132 82 Q148 48 164 82 Q180 48 196 82" fill="none" stroke={c('flow')} strokeWidth="1.6" strokeDasharray="4 3" />
            <line x1="132" y1="54" x2="228" y2="54" stroke={c('flow')} strokeWidth={w('flow')} />
            <rect x="140" y="106" width="80" height="34" rx="8" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth="1.6" />
            <text x="180" y="128" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">电容滤波</text>
            <path d="M232 76 H256" stroke={c('flow')} strokeWidth="2" />
          </g>
          <g opacity={o('system')}>
            <text x="300" y="30" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">可控变频 AC</text>
            <path
              d="M262 76 Q272 44 282 76 T302 76 T322 76 T342 76"
              fill="none"
              stroke={c('system')}
              strokeWidth={w('system')}
              className={anim('system')}
              strokeDasharray={active === 'system' ? '6 3' : 'none'}
            />
            <rect x="262" y="106" width="76" height="34" rx="8" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth="1.8" />
            <text x="300" y="128" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">逆变调速</text>
            <text x="180" y="172" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">交 → 直 → 交 = 变频器心脏</text>
          </g>
        </g>
      );

    case 'pwm-modulation':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="26" y="32" fill={c('core')} fontSize="13" fontWeight="700">30% 占空比（低功率）</text>
            <path d="M26 78 H48 V44 H80 V78 H148 V44 H180 V78 H248 V44 H280 V78 H334" fill="none" stroke={c('core')} strokeWidth={w('core')} />
          </g>
          <g opacity={o('flow')}>
            <text x="26" y="108" fill={c('flow')} fontSize="13" fontWeight="700">80% 占空比（高功率）</text>
            <path d="M26 152 H40 V118 H120 V152 H140 V118 H220 V152 H240 V118 H320 V152 H334" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
          </g>
          <g opacity={o('system')}>
            <line x1="26" y1="68" x2="334" y2="68" stroke={c('system')} strokeWidth="2" strokeDasharray="6 4" />
            <line x1="26" y1="126" x2="334" y2="126" stroke={c('system')} strokeWidth="2" strokeDasharray="6 4" />
            <text x="180" y="178" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">虚线 = 负载感受到的平滑平均能量</text>
          </g>
        </g>
      );

    case 'plc-control-loop':
    default:
      return (
        <g>
          <g opacity={o('core')}>
            <rect x="122" y="24" width="116" height="46" rx="12" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="52" textAnchor="middle" fill={c('core')} fontSize="14" fontWeight="800">PLC 大脑</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M238 47 H302 V92" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <rect x="248" y="92" width="96" height="42" rx="10" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="296" y="118" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="600">电机/阀门</text>
            <rect x="16" y="92" width="96" height="42" rx="10" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="64" y="118" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="600">传感器</text>
            <path d="M64 92 V47 H122" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
          </g>
          <g opacity={o('system')}>
            <path d="M248 113 H116" fill="none" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 4" className={anim('system')} />
            <polygon points="112,113 124,106 124,120" fill={c('system')} />
            <text x="180" y="142" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">误差负反馈闭环</text>
          </g>
        </g>
      );
  }
}
