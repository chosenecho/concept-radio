import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function LawDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'legal-person':
      return (
        <g>
          {/* Natural person & Legal person */}
          <g opacity={o('core')}>
            <rect x="18" y="24" width="90" height="106" rx="10" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="63" cy="52" r="12" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <path d="M43 84 C43 70 83 70 83 84" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="63" y="106" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">自然人</text>
            <text x="63" y="121" textAnchor="middle" fill="var(--text-primary)" fontSize="10">老板个人钱包</text>

            <rect x="138" y="24" width="94" height="106" rx="10" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="167" y="42" width="36" height="40" rx="4" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <line x1="177" y1="54" x2="193" y2="54" stroke={c('core')} strokeWidth="1.6" />
            <line x1="177" y1="64" x2="193" y2="64" stroke={c('core')} strokeWidth="1.6" />
            <line x1="177" y1="74" x2="193" y2="74" stroke={c('core')} strokeWidth="1.6" />
            <text x="185" y="106" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">法人（公司）</text>
            <text x="185" y="121" textAnchor="middle" fill="var(--text-primary)" fontSize="10">法律拟制主体</text>
          </g>

          {/* Independent actions */}
          <g opacity={o('flow')}>
            <path d="M232 46 H262 M232 77 H262 M232 108 H262" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} className={anim('flow')} />
            <polygon points="264,46 256,41 256,51" fill={c('flow')} />
            <polygon points="264,77 256,72 256,82" fill={c('flow')} />
            <polygon points="264,108 256,103 256,113" fill={c('flow')} />

            <rect x="266" y="33" width="76" height="26" rx="6" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="304" y="50" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">独立签合同</text>

            <rect x="266" y="64" width="76" height="26" rx="6" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="304" y="81" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">独立持资产</text>

            <rect x="266" y="95" width="76" height="26" rx="6" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="304" y="112" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">独立打官司</text>
          </g>

          {/* Asset separation wall */}
          <g opacity={o('system')}>
            <line x1="123" y1="20" x2="123" y2="136" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 4" />
            <rect x="22" y="148" width="316" height="28" rx="7" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">财产一刀切开 · 为有限责任筑起第一道护甲</text>
          </g>
        </g>
      );

    case 'limited-liability':
      return (
        <g>
          {/* Shareholder & Shield */}
          <g opacity={o('core')}>
            <rect x="18" y="38" width="84" height="76" rx="9" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="60" y="64" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">股东个人</text>
            <text x="60" y="82" textAnchor="middle" fill="var(--text-primary)" fontSize="11">出资 100 万</text>
            <text x="60" y="99" textAnchor="middle" fill="var(--text-primary)" fontSize="10">家产在墙后</text>

            <path d="M126 26 L176 18 L226 26 V86 C226 112 176 128 176 128 C176 128 126 112 126 86 Z" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="176" y="62" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">有限责任</text>
            <text x="176" y="80" textAnchor="middle" fill="var(--text-primary)" fontSize="11">防弹衣</text>
            <text x="176" y="98" textAnchor="middle" fill="var(--text-primary)" fontSize="10">亏光本金封顶</text>
          </g>

          {/* Debt storm blocked */}
          <g opacity={o('flow')}>
            <rect x="256" y="38" width="88" height="76" rx="9" fill={c('flow')} fillOpacity="0.1" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="300" y="64" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">公司债务</text>
            <text x="300" y="82" textAnchor="middle" fill="var(--text-primary)" fontSize="11">负债 100 亿</text>
            <text x="300" y="99" textAnchor="middle" fill="var(--text-primary)" fontSize="10">被盾牌挡住</text>
            <path d="M256 76 H232" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} className={anim('flow')} />
            <polygon points="229,76 237,71 237,81" fill={c('flow')} />
          </g>

          {/* Piercing the veil */}
          <g opacity={o('system')}>
            <path d="M300 114 V150 H60 V118" fill="none" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="6 4" className={anim('system')} />
            <polygon points="60,115 55,123 65,123" fill={c('system')} />
            <rect x="86" y="138" width="188" height="24" rx="6" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="154" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">公私混同 → 刺破面纱直追个人</text>
            <text x="180" y="178" textAnchor="middle" fill="var(--text-primary)" fontSize="10">鼓励冒险，但绝不保护恶意逃债</text>
          </g>
        </g>
      );

    case 'offer-acceptance':
      return (
        <g>
          {/* Invitation vs Offer */}
          <g opacity={o('core')}>
            <rect x="18" y="16" width="102" height="44" rx="8" fill="none" stroke={c('core')} strokeWidth="1.4" strokeDasharray="4 4" />
            <text x="69" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="600">要约邀请</text>
            <text x="69" y="50" textAnchor="middle" fill="var(--text-primary)" fontSize="10">广告传单（不算数）</text>

            <rect x="18" y="76" width="102" height="58" rx="9" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="69" y="99" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="700">要约 Offer</text>
            <text x="69" y="118" textAnchor="middle" fill="var(--text-primary)" fontSize="10">明确底牌 · 愿受约束</text>
          </g>

          {/* Acceptance */}
          <g opacity={o('flow')}>
            <path d="M120 105 H228" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} className={anim('flow')} />
            <polygon points="232,105 223,100 223,110" fill={c('flow')} />
            <text x="175" y="95" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">扫码 / 拍板</text>

            <rect x="234" y="76" width="108" height="58" rx="9" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="288" y="99" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="700">承诺</text>
            <text x="288" y="118" textAnchor="middle" fill="var(--text-primary)" fontSize="10">一拍即合 · 不可反悔</text>
          </g>

          {/* Contract locked */}
          <g opacity={o('system')}>
            <rect x="28" y="148" width="304" height="28" rx="7" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">合同在此刻锁死 → 违背即触发违约责任</text>
          </g>
        </g>
      );

    case 'property-claim':
      return (
        <g>
          {/* Property right */}
          <g opacity={o('core')}>
            <rect x="18" y="20" width="148" height="114" rx="10" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="92" y="40" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">物权（对世绝对权）</text>
            <rect x="66" y="54" width="52" height="32" rx="6" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth={w('core')} />
            <text x="92" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">房产/物</text>
            <path d="M62 70 H34 M122 70 H150 M92 90 V106" stroke={c('core')} strokeWidth="1.6" />
            <text x="92" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="10">过户交付 · 全天下都得认</text>
          </g>

          {/* Claim right */}
          <g opacity={o('flow')}>
            <rect x="194" y="20" width="148" height="114" rx="10" fill={c('flow')} fillOpacity="0.1" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="268" y="40" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">债权（对人相对权）</text>
            <circle cx="226" cy="76" r="16" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="226" y="80" textAnchor="middle" fill="var(--text-primary)" fontSize="11">甲</text>
            <circle cx="310" cy="76" r="16" fill="none" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="310" y="80" textAnchor="middle" fill="var(--text-primary)" fontSize="11">乙</text>
            <path d="M244 76 H290" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} className={anim('flow')} />
            <polygon points="293,76 285,71 285,81" fill={c('flow')} />
            <text x="268" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="10">一纸合同 · 只找特定人要</text>
          </g>

          {/* Priority rule */}
          <g opacity={o('system')}>
            <rect x="24" y="148" width="312" height="28" rx="7" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">民法铁律：物权优先于债权（一房二卖过户者赢）</text>
          </g>
        </g>
      );

    case 'bona-fide':
      return (
        <g>
          {/* Three parties */}
          <g opacity={o('core')}>
            <rect x="18" y="20" width="88" height="48" rx="8" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="62" y="40" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">原主人</text>
            <text x="62" y="56" textAnchor="middle" fill="var(--text-primary)" fontSize="10">相机失主</text>

            <rect x="134" y="20" width="92" height="48" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="40" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">无权转卖者</text>
            <text x="180" y="56" textAnchor="middle" fill="var(--text-primary)" fontSize="10">偷卖他人之物</text>

            <path d="M106 44 H130" stroke={c('core')} strokeWidth="1.6" strokeDasharray="3 3" />
          </g>

          {/* Good faith transfer & 3 conditions */}
          <g opacity={o('flow')}>
            <path d="M226 44 H254" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} className={anim('flow')} />
            <polygon points="258,44 250,39 250,49" fill={c('flow')} />

            <rect x="260" y="20" width="84" height="48" rx="8" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="302" y="40" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">善意买家</text>
            <text x="302" y="56" textAnchor="middle" fill="var(--text-primary)" fontSize="10">合法拿走物权</text>

            <rect x="18" y="84" width="326" height="42" rx="8" fill={c('flow')} fillOpacity="0.1" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="181" y="101" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">三要件缺一不可</text>
            <text x="181" y="118" textAnchor="middle" fill="var(--text-primary)" fontSize="11">① 买时不知情   ② 合理市场价   ③ 已交付/过户</text>
          </g>

          {/* System balance */}
          <g opacity={o('system')}>
            <rect x="18" y="142" width="326" height="32" rx="7" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="181" y="162" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">保市场交易安全：买家得物权 · 原主找转卖者索赔</text>
          </g>
        </g>
      );

    case 'apparent-agency':
      return (
        <g>
          {/* Principal & unauthorized agent with real seal */}
          <g opacity={o('core')}>
            <rect x="18" y="24" width="88" height="62" rx="8" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="62" y="48" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">公司老板</text>
            <text x="62" y="66" textAnchor="middle" fill="var(--text-primary)" fontSize="10">未收回印章</text>

            <line x1="106" y1="55" x2="136" y2="55" stroke={c('core')} strokeWidth="1.6" strokeDasharray="3 3" />
            <text x="121" y="48" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">✕</text>

            <rect x="136" y="24" width="90" height="62" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="181" y="48" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">离职采购</text>
            <text x="181" y="66" textAnchor="middle" fill="var(--text-primary)" fontSize="10">实际已无权</text>

            <rect x="124" y="96" width="114" height="24" rx="6" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="181" y="112" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">权利外观：真公章/合同</text>
          </g>

          {/* Third party relying on appearance */}
          <g opacity={o('flow')}>
            <path d="M226 55 H254" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} className={anim('flow')} />
            <polygon points="258,55 250,50 250,60" fill={c('flow')} />

            <rect x="260" y="24" width="84" height="62" rx="8" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="302" y="48" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">善意供应商</text>
            <text x="302" y="66" textAnchor="middle" fill="var(--text-primary)" fontSize="10">深信有权签约</text>
          </g>

          {/* Company bound */}
          <g opacity={o('system')}>
            <path d="M302 86 V152 H62 V90" fill="none" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="6 4" className={anim('system')} />
            <polygon points="62,87 57,95 67,95" fill={c('system')} />
            <rect x="78" y="140" width="204" height="24" rx="6" fill="#0d1320" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="156" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">合同有效 · 公司必须先付钱兜底</text>
            <text x="180" y="179" textAnchor="middle" fill="var(--text-primary)" fontSize="10">内部管理漏洞自己吞，事后再追责前员工</text>
          </g>
        </g>
      );

    case 'breach-force-majeure':
      return (
        <g>
          {/* Strict breach liability */}
          <g opacity={o('core')}>
            <rect x="18" y="26" width="88" height="64" rx="8" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="62" y="51" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">未按约履行</text>
            <text x="62" y="70" textAnchor="middle" fill="var(--text-primary)" fontSize="10">迟交 / 毁约</text>

            <path d="M106 58 H134" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="138,58 130,53 130,63" fill={c('core')} />

            <rect x="140" y="26" width="92" height="64" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="186" y="51" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">违约责任</text>
            <text x="186" y="70" textAnchor="middle" fill="var(--text-primary)" fontSize="10">赔钱 / 违约金</text>
          </g>

          {/* Force majeure shield */}
          <g opacity={o('flow')}>
            <rect x="252" y="18" width="92" height="80" rx="10" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="298" y="40" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">不可抗力</text>
            <text x="298" y="58" textAnchor="middle" fill="var(--text-primary)" fontSize="10">地震 / 战争</text>
            <text x="298" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="10">不能预见避免</text>
            <text x="298" y="90" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">法定免责</text>
            <path d="M252 58 H234" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} className={anim('flow')} />
          </g>

          {/* Boundary */}
          <g opacity={o('system')}>
            <rect x="18" y="118" width="154" height="54" rx="8" fill={c('system')} fillOpacity="0.08" stroke={c('system')} strokeWidth={w('system')} />
            <text x="95" y="140" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">商业涨价 ≠ 不可抗力</text>
            <text x="95" y="158" textAnchor="middle" fill="var(--text-primary)" fontSize="10">行情波动照样得赔</text>

            <rect x="188" y="118" width="156" height="54" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="266" y="140" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">严守契约 + 极端逃生门</text>
            <text x="266" y="158" textAnchor="middle" fill="var(--text-primary)" fontSize="10">共同稳住商业信用</text>
          </g>
        </g>
      );

    case 'liability-principles':
      return (
        <g>
          {/* Fault liability */}
          <g opacity={o('core')}>
            <rect x="18" y="18" width="324" height="44" rx="8" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="34" y="37" fill={c('core')} fontSize="12" fontWeight="700">过错责任（常规）</text>
            <text x="34" y="53" fill="var(--text-primary)" fontSize="10">走路撞人 · 证明对方有错才赔钱</text>
            <rect x="242" y="28" width="86" height="24" rx="5" fill={c('core')} fillOpacity="0.18" />
            <text x="285" y="44" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">有错 → 赔</text>
          </g>

          {/* Strict liability */}
          <g opacity={o('flow')}>
            <rect x="18" y="74" width="324" height="46" rx="8" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="34" y="94" fill={c('flow')} fontSize="12" fontWeight="700">无过错责任（高危 / 产品缺陷）</text>
            <text x="34" y="110" fill="var(--text-primary)" fontSize="10">核电 / 爆炸伤人 · 合规也得先赔</text>
            <rect x="242" y="85" width="86" height="24" rx="5" fill={c('flow')} fillOpacity="0.22" stroke={c('flow')} strokeWidth="1.2" strokeDasharray={active === 'flow' ? '5 3' : 'none'} className={anim('flow')} />
            <text x="285" y="101" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">没错 → 也赔</text>
          </g>

          {/* Risk-reward balance */}
          <g opacity={o('system')}>
            <rect x="18" y="134" width="324" height="38" rx="8" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="150" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">谁赚高危红利，谁扛兜底成本</text>
            <text x="180" y="165" textAnchor="middle" fill="var(--text-primary)" fontSize="10">配合举证倒置，把弱势受害者拉回同一起跑线</text>
          </g>
        </g>
      );

    case 'burden-of-proof':
      return (
        <g>
          {/* Normal rule */}
          <g opacity={o('core')}>
            <rect x="18" y="18" width="324" height="50" rx="8" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="34" y="37" fill={c('core')} fontSize="12" fontWeight="700">常态：谁主张，谁举证</text>
            <text x="34" y="55" fill="var(--text-primary)" fontSize="10">原告拿借条/转账 → 拿不出直接判输</text>
            <path d="M242 43 H320" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="324,43 316,38 316,48" fill={c('core')} />
          </g>

          {/* Reversal */}
          <g opacity={o('flow')}>
            <rect x="18" y="80" width="324" height="52" rx="8" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="34" y="99" fill={c('flow')} fontSize="12" fontWeight="700">倒置：化工厂排污 / 高空抛物</text>
            <text x="34" y="118" fill="var(--text-primary)" fontSize="10">换强势方自证清白 ← 证不清就赔钱</text>
            <path d="M324 106 H246" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} className={anim('flow')} />
            <polygon points="242,106 250,101 250,111" fill={c('flow')} />
          </g>

          {/* Non liquet */}
          <g opacity={o('system')}>
            <rect x="18" y="146" width="324" height="28" rx="7" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="164" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">真相查不清时：负举证责任的一方吞下败诉</text>
          </g>
        </g>
      );

    case 'presumption-innocence':
      return (
        <g>
          {/* Baseline innocence */}
          <g opacity={o('core')}>
            <rect x="18" y="26" width="96" height="96" rx="9" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="66" y="54" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">无罪推定</text>
            <text x="66" y="76" textAnchor="middle" fill="var(--text-primary)" fontSize="10">宣判前默认清白</text>
            <text x="66" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">无需自证没犯罪</text>
          </g>

          {/* Evidence threshold */}
          <g opacity={o('flow')}>
            <rect x="130" y="26" width="104" height="96" rx="9" fill={c('flow')} fillOpacity="0.1" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="182" y="46" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">控方铁证门槛</text>
            <rect x="144" y="60" width="76" height="16" rx="4" fill="none" stroke={c('flow')} strokeWidth="1.4" />
            <rect x="146" y="62" width="52" height="12" rx="3" fill={c('flow')} fillOpacity="0.45" />
            <line x1="220" y1="54" x2="220" y2="82" stroke={c('flow')} strokeWidth="2" strokeDasharray="3 2" />
            <text x="182" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">必须排除合理怀疑</text>
            <text x="182" y="112" textAnchor="middle" fill={c('flow')} fontSize="10">差一点都不算</text>
          </g>

          {/* In dubio pro reo */}
          <g opacity={o('system')}>
            <rect x="250" y="26" width="92" height="96" rx="9" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="296" y="54" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">疑罪从无</text>
            <text x="296" y="76" textAnchor="middle" fill="var(--text-primary)" fontSize="10">证据存疑</text>
            <text x="296" y="96" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">当庭放人</text>

            <rect x="18" y="140" width="324" height="30" rx="7" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="159" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">宁放真凶 · 绝不冤杀（防止国家机器误伤普通人）</text>
          </g>
        </g>
      );

    case 'due-process':
      return (
        <g>
          {/* Three procedural gates */}
          <g opacity={o('core')}>
            <rect x="18" y="24" width="88" height="54" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="62" y="47" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">① 提前告知</text>
            <text x="62" y="65" textAnchor="middle" fill="var(--text-primary)" fontSize="10">说明理由依据</text>

            <path d="M106 51 H132" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="135,51 127,46 127,56" fill={c('core')} />

            <rect x="136" y="24" width="88" height="54" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="47" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">② 听取申辩</text>
            <text x="180" y="65" textAnchor="middle" fill="var(--text-primary)" fontSize="10">允许当场反驳</text>

            <path d="M224 51 H250" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="253,51 245,46 245,56" fill={c('core')} />

            <rect x="254" y="24" width="88" height="54" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="298" y="47" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">③ 中立裁判</text>
            <text x="298" y="65" textAnchor="middle" fill="var(--text-primary)" fontSize="10">回避利益冲突</text>
          </g>

          {/* Exclusionary rule */}
          <g opacity={o('flow')}>
            <rect x="34" y="96" width="292" height="36" rx="8" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} className={anim('flow')} />
            <text x="180" y="118" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">非法证据排除：刑讯逼供 = 毒树之果，真话也作废</text>
          </g>

          {/* Process guards justice */}
          <g opacity={o('system')}>
            <rect x="18" y="146" width="324" height="28" rx="7" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="164" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">程序脏了结果归零 · 绝不许靠犯规去抓犯规的人</text>
          </g>
        </g>
      );

    case 'proportionality-retroactivity':
      return (
        <g>
          {/* Proportionality */}
          <g opacity={o('core')}>
            <rect x="18" y="20" width="152" height="114" rx="10" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <text x="94" y="40" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">比例原则</text>
            <rect x="34" y="54" width="46" height="28" rx="6" fill="none" stroke={c('core')} strokeWidth="1.5" />
            <text x="57" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="10">小过错</text>
            <text x="94" y="72" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">≠</text>
            <rect x="108" y="54" width="46" height="28" rx="6" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth="1.5" />
            <text x="131" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="10">大炮轰</text>
            <text x="94" y="104" textAnchor="middle" fill="var(--text-primary)" fontSize="10">罚当其过 · 禁止大炮打蚊子</text>
            <text x="94" y="121" textAnchor="middle" fill={c('core')} fontSize="10">选伤害最小的手段</text>
          </g>

          {/* Non-retroactivity */}
          <g opacity={o('flow')}>
            <rect x="190" y="20" width="152" height="114" rx="10" fill={c('flow')} fillOpacity="0.1" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="266" y="40" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">法不溯及既往</text>
            <line x1="206" y1="74" x2="326" y2="74" stroke="var(--border)" strokeWidth="1.5" />
            <line x1="266" y1="56" x2="266" y2="90" stroke={c('flow')} strokeWidth="2" />
            <text x="266" y="53" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">今日新法</text>

            {/* Backward blocked */}
            <path d="M262 74 H216" stroke={c('flow')} strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="234" y="68" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">✕ 昨天</text>

            {/* Forward active */}
            <path d="M270 74 H322" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} className={anim('flow')} />
            <polygon points="326,74 318,69 318,79" fill={c('flow')} />
            <text x="298" y="68" textAnchor="middle" fill="var(--text-primary)" fontSize="10">明天 →</text>

            <text x="266" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="10">新规只管以后，不罚旧账</text>
            <text x="266" y="123" textAnchor="middle" fill={c('flow')} fontSize="10">禁止秋后算账</text>
          </g>

          {/* Predictability */}
          <g opacity={o('system')}>
            <rect x="18" y="148" width="324" height="28" rx="7" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="166" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">两把铁锁关住公权力 · 给全社会稳稳的可预期性</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
