import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function SecurityDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'sec-crypto-keys':
      return (
        <g>
          {/* Core: Symmetric vs Asymmetric */}
          <g opacity={o('core')}>
            <rect x="20" y="24" width="144" height="48" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="92" y="44" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">对称加密（同把钥匙）</text>
            <text x="92" y="61" textAnchor="middle" fill="var(--text-primary)" fontSize="10">加解密极快 · 怕配送泄密</text>

            <rect x="20" y="84" width="144" height="50" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="92" y="104" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">非对称（公钥+私钥）</text>
            <text x="92" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="10">公钥公开锁 · 私钥独开</text>
          </g>
          {/* Flow: Hybrid handshake */}
          <g opacity={o('flow')}>
            <rect x="192" y="24" width="148" height="44" rx="8" fill={c('flow')} fillOpacity="0.1" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="266" y="43" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">① 非对称握手</text>
            <text x="266" y="59" textAnchor="middle" fill="var(--text-primary)" fontSize="10">安全传递临时会话密钥</text>

            <path d="M266 70 V84" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="266,89 261,81 271,81" fill={c('flow')} />

            <rect x="192" y="90" width="148" height="44" rx="8" fill={c('flow')} fillOpacity="0.1" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="266" y="109" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">② 对称高速传输</text>
            <text x="266" y="125" textAnchor="middle" fill="var(--text-primary)" fontSize="10">会话密钥锁定海量数据</text>

            <path d="M166 48 H186 M166 109 H186" fill="none" stroke={c('flow')} strokeWidth="1.5" strokeDasharray="3 3" />
          </g>
          {/* System: Foundation bar */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">双轨混搭：既安全握手，又兼顾传输速度</text>
          </g>
        </g>
      );

    case 'sec-hash-avalanche':
      return (
        <g>
          {/* Core: Inputs & One-way Hash box */}
          <g opacity={o('core')}>
            <rect x="18" y="32" width="90" height="36" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="63" y="48" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">原文 A</text>
            <text x="63" y="62" textAnchor="middle" fill={c('core')} fontSize="10">hello!</text>

            <rect x="18" y="92" width="90" height="36" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="63" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">微改 1 字符</text>
            <text x="63" y="122" textAnchor="middle" fill={c('core')} fontSize="10">hello?</text>

            <rect x="132" y="52" width="84" height="56" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="174" y="76" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">单向哈希</text>
            <text x="174" y="94" textAnchor="middle" fill="var(--text-primary)" fontSize="10">不可逆榨汁</text>
          </g>
          {/* Flow: Avalanche outputs */}
          <g opacity={o('flow')}>
            <path d="M110 50 H128 M110 110 H128" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <path d="M218 68 L244 50 M218 92 L244 110" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="247,48 238,49 243,56" fill={c('flow')} />
            <polygon points="247,112 243,104 238,111" fill={c('flow')} />

            <rect x="250" y="32" width="92" height="36" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="296" y="48" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">9F3A...E10C</text>
            <text x="296" y="62" textAnchor="middle" fill="var(--text-primary)" fontSize="10">定长指纹 A</text>

            <rect x="250" y="92" width="92" height="36" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="296" y="108" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">2C8B...74D9</text>
            <text x="296" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="10">雪崩面目全非</text>
          </g>
          {/* System: Collision resistance */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">抗碰撞 · 存密、验真、区块链账本基石</text>
          </g>
        </g>
      );

    case 'sec-digital-signature':
      return (
        <g>
          {/* Core: Sign & Verify */}
          <g opacity={o('core')}>
            <rect x="20" y="26" width="84" height="44" rx="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="62" y="45" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">文件指纹</text>
            <text x="62" y="60" textAnchor="middle" fill={c('core')} fontSize="10">防篡改源头</text>

            <path d="M106 48 H130" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="134,48 126,43 126,53" fill={c('core')} />

            <rect x="136" y="26" width="88" height="44" rx="7" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="45" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">私钥盖章</text>
            <text x="180" y="60" textAnchor="middle" fill="var(--text-primary)" fontSize="10">不可抵赖</text>

            <path d="M226 48 H250" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="254,48 246,43 246,53" fill={c('core')} />

            <rect x="256" y="26" width="84" height="44" rx="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="298" y="45" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">公钥验真</text>
            <text x="298" y="60" textAnchor="middle" fill={c('core')} fontSize="10">公开核验</text>
          </g>
          {/* Flow: Certificate Chain */}
          <g opacity={o('flow')}>
            <rect x="20" y="94" width="84" height="38" rx="6" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="62" y="117" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">根证书</text>

            <path d="M106 113 H132" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="136,113 128,108 128,118" fill={c('flow')} />

            <rect x="138" y="94" width="84" height="38" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="117" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">中间背书</text>

            <path d="M224 113 H250" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="254,113 246,108 246,118" fill={c('flow')} />

            <rect x="256" y="94" width="84" height="38" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="298" y="117" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">站点公钥</text>
          </g>
          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">权威层层背书 · 破解伪造公钥与中间人冒充</text>
          </g>
        </g>
      );

    case 'sec-least-privilege':
      return (
        <g>
          {/* Core: Least Privilege checklist */}
          <g opacity={o('core')}>
            <rect x="20" y="26" width="134" height="108" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="87" y="46" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">最小权限清单</text>
            <line x1="34" y1="54" x2="140" y2="54" stroke="var(--border)" strokeWidth="1" />
            <text x="87" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="10">✓ 读取自身配置</text>
            <text x="87" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">✓ 写入临时日志</text>
            <text x="87" y="118" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">✕ 禁止触碰内核</text>
          </g>
          {/* Flow: Sandbox isolation */}
          <g opacity={o('flow')}>
            <rect x="176" y="26" width="164" height="108" rx="8" fill="none" stroke="var(--border)" strokeWidth="1.6" strokeDasharray="5 4" />
            <text x="258" y="44" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">宿主机核心资源</text>

            <rect x="198" y="54" width="120" height="66" rx="8" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="258" y="76" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">沙箱玻璃房</text>
            <text x="258" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10">异常越权被墙拦截</text>

            <path d="M156 86 H192" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="196,86 188,81 188,91" fill={c('flow')} />
          </g>
          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">假设必有失守 · 把爆炸半径锁死在单间里</text>
          </g>
        </g>
      );

    case 'sec-mitm':
      return (
        <g>
          {/* Core: Three parties with attacker in center */}
          <g opacity={o('core')}>
            <rect x="20" y="48" width="76" height="58" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.6" />
            <text x="58" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">用户</text>
            <text x="58" y="92" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">以为直连</text>

            <rect x="136" y="38" width="88" height="78" rx="8" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="64" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">中间人</text>
            <text x="180" y="83" textAnchor="middle" fill="var(--text-primary)" fontSize="10">左冒充银行</text>
            <text x="180" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="10">右冒充用户</text>

            <rect x="264" y="48" width="76" height="58" rx="8" fill="#0d1320" stroke="var(--border)" strokeWidth="1.6" />
            <text x="302" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">服务器</text>
            <text x="302" y="92" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">照常响应</text>
          </g>
          {/* Flow: Intercepted traffic */}
          <g opacity={o('flow')}>
            <path d="M98 64 H132" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="135,64 127,59 127,69" fill={c('flow')} />
            <path d="M226 64 H260" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="263,64 255,59 255,69" fill={c('flow')} />

            <path d="M262 92 H228" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="225,92 233,87 233,97" fill={c('flow')} />
            <path d="M134 92 H100" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="97,92 105,87 105,97" fill={c('flow')} />

            <text x="180" y="28" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">静默窃听 · 中途篡改明文</text>
          </g>
          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">克星：数字证书链验明正身 + 端到端指纹核对</text>
          </g>
        </g>
      );

    case 'sec-social-engineering':
      return (
        <g>
          {/* Core: Hard tech wall bypassed */}
          <g opacity={o('core')}>
            <rect x="110" y="22" width="140" height="40" rx="7" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="40" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">加密与防火墙</text>
            <text x="180" y="54" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">铜墙铁壁 · 直接绕开</text>
          </g>
          {/* Flow: Human bypass path */}
          <g opacity={o('flow')}>
            <rect x="20" y="84" width="112" height="50" rx="8" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="76" y="105" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">心理诱饵</text>
            <text x="76" y="123" textAnchor="middle" fill="var(--text-primary)" fontSize="10">冒充权威·制造紧迫</text>

            <path d="M134 109 Q180 86 222 109" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="226,111 217,111 221,103" fill={c('flow')} />
            <text x="180" y="88" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="600">攻破心理防线</text>

            <rect x="228" y="84" width="112" height="50" rx="8" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="284" y="105" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">内部人员</text>
            <text x="284" y="123" textAnchor="middle" fill={c('flow')} fontSize="10">亲手交出钥匙</text>
          </g>
          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">最脆漏洞在人 · 需多因素核验与最小权限兜底</text>
          </g>
        </g>
      );

    case 'sec-injection':
      return (
        <g>
          {/* Core: Data + Malicious command mixed */}
          <g opacity={o('core')}>
            <rect x="20" y="32" width="136" height="98" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="88" y="52" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">输入混拼（边界失守）</text>
            <rect x="32" y="62" width="112" height="24" rx="4" fill="var(--border)" fillOpacity="0.35" />
            <text x="88" y="78" textAnchor="middle" fill="var(--text-primary)" fontSize="10">普通数据：用户名</text>
            <rect x="32" y="94" width="112" height="24" rx="4" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth="1" />
            <text x="88" y="110" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">+ 夹带恶意指令</text>
          </g>
          {/* Flow: Parser executes payload */}
          <g opacity={o('flow')}>
            <path d="M158 82 H194" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="198,82 190,77 190,87" fill={c('flow')} />

            <rect x="202" y="32" width="138" height="98" rx="8" fill={c('flow')} fillOpacity="0.12" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="271" y="56" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">解析器照单执行</text>
            <line x1="216" y1="66" x2="326" y2="66" stroke="var(--border)" strokeWidth="1" />
            <text x="271" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="10">拖走整张用户表</text>
            <text x="271" y="110" textAnchor="middle" fill="var(--text-primary)" fontSize="10">或偷跑跨站脚本</text>
          </g>
          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">根治：参数化查询与转义，把数据与代码焊开</text>
          </g>
        </g>
      );

    case 'sec-ddos-flood':
      return (
        <g>
          {/* Core: Botnet nodes */}
          <g opacity={o('core')}>
            <rect x="20" y="24" width="88" height="28" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="64" y="42" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">肉鸡节点 A</text>

            <rect x="20" y="64" width="88" height="28" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="64" y="82" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">肉鸡节点 B</text>

            <rect x="20" y="104" width="88" height="28" rx="6" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="64" y="122" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">受控设备群</text>
          </g>
          {/* Flow: Converging flood into server */}
          <g opacity={o('flow')}>
            <path d="M110 38 L222 72" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <path d="M110 78 H222" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <path d="M110 118 L222 84" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="227,78 218,72 218,84" fill={c('flow')} />
            <text x="166" y="42" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">海量垃圾洪泛</text>

            <rect x="230" y="40" width="110" height="76" rx="8" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="285" y="66" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">目标服务器</text>
            <text x="285" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="10">带宽连接榨干</text>
            <text x="285" y="104" textAnchor="middle" fill="var(--text-primary)" fontSize="10">正常用户挤不进</text>
          </g>
          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">打瘫可用性 · 靠云端清洗中心与边缘节点泄洪</text>
          </g>
        </g>
      );

    case 'sec-zero-day':
      return (
        <g>
          {/* Core: Unknown hidden crack / 0-day window */}
          <g opacity={o('core')}>
            <rect x="20" y="30" width="144" height="100" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="92" y="54" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">0 天修补窗口</text>
            <line x1="36" y1="64" x2="148" y2="64" stroke="var(--border)" strokeWidth="1" />
            <text x="92" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="10">厂商尚未察觉暗门</text>
            <text x="92" y="108" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="600">无补丁 · 无公开记录</text>
          </g>
          {/* Flow: Bypassing signature AV */}
          <g opacity={o('flow')}>
            <rect x="196" y="30" width="144" height="42" rx="7" fill="#0d1320" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="268" y="49" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">传统特征库杀毒</text>
            <text x="268" y="64" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">无记录 · 直接失效</text>

            <path d="M166 104 H204" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="208,104 200,99 200,109" fill={c('flow')} />

            <rect x="210" y="84" width="130" height="46" rx="7" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="275" y="104" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">静默穿透防线</text>
            <text x="275" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="10">高价值目标遭突袭</text>
          </g>
          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">纵深兜底：沙箱隔离 + 最小权限 + 异常行为监测</text>
          </g>
        </g>
      );

    case 'sec-e2ee':
      return (
        <g>
          {/* Core: Endpoints hold keys */}
          <g opacity={o('core')}>
            <rect x="18" y="40" width="94" height="78" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="65" y="66" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">发送端</text>
            <text x="65" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="10">本地焊死铁盒</text>
            <text x="65" y="104" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">仅端侧持密</text>

            <rect x="248" y="40" width="94" height="78" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="295" y="66" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">接收端</text>
            <text x="295" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="10">本地私钥开箱</text>
            <text x="295" y="104" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">还原明文</text>
          </g>
          {/* Flow: Blind relay server */}
          <g opacity={o('flow')}>
            <rect x="136" y="46" width="88" height="66" rx="8" fill="#0d1320" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="4 3" />
            <text x="180" y="72" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">云端平台</text>
            <text x="180" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="10">全程只见天书</text>

            <path d="M114 79 H132 M226 79 H244" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="135,79 128,74 128,84" fill={c('flow')} />
            <polygon points="247,79 240,74 240,84" fill={c('flow')} />
            <text x="180" y="30" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">端侧协商密钥 · 全程密文穿行</text>
          </g>
          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">防拖库防内鬼 · 代价：丢密钥即永久丢消息</text>
          </g>
        </g>
      );

    case 'sec-zero-trust':
      return (
        <g>
          {/* Core: Old castle perimeter abandoned */}
          <g opacity={o('core')}>
            <rect x="20" y="34" width="106" height="96" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} strokeDasharray="4 3" />
            <text x="73" y="58" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">旧边界失效</text>
            <text x="73" y="80" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">进了内网</text>
            <text x="73" y="98" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">不再默认安全</text>
            <line x1="34" y1="114" x2="112" y2="114" stroke={c('core')} strokeWidth="1.6" />
          </g>
          {/* Flow: Per-request continuous verification */}
          <g opacity={o('flow')}>
            <rect x="148" y="34" width="192" height="96" rx="8" fill={c('flow')} fillOpacity="0.1" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="244" y="54" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">每次请求重新查证</text>

            <rect x="160" y="64" width="76" height="52" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth="1.4" />
            <text x="198" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">身份+设备</text>
            <text x="198" y="102" textAnchor="middle" fill={c('flow')} fontSize="10">实时鉴权</text>

            <path d="M238 90 H256" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="260,90 253,85 253,95" fill={c('flow')} />

            <rect x="262" y="64" width="68" height="52" rx="6" fill="#0d1320" stroke={c('flow')} strokeWidth="1.4" />
            <text x="296" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">单次最小</text>
            <text x="296" y="102" textAnchor="middle" fill={c('flow')} fontSize="10">精准放行</text>
          </g>
          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">永不信任 · 始终验证 · 微隔离锁死横向移动</text>
          </g>
        </g>
      );

    case 'sec-zkp':
      return (
        <g>
          {/* Core: Prover & Verifier */}
          <g opacity={o('core')}>
            <rect x="18" y="38" width="102" height="84" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="69" y="62" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">证明方</text>
            <text x="69" y="82" textAnchor="middle" fill="var(--text-primary)" fontSize="10">手握秘密口令</text>
            <text x="69" y="102" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">绝不透露原文</text>

            <rect x="240" y="38" width="102" height="84" rx="8" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="291" y="62" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">验证方</text>
            <text x="291" y="82" textAnchor="middle" fill="var(--text-primary)" fontSize="10">只确认真伪 ✓</text>
            <text x="291" y="102" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">套不出半点秘密</text>
          </g>
          {/* Flow: Challenge & Mathematical Proof */}
          <g opacity={o('flow')}>
            <path d="M236 62 H126" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="122,62 130,57 130,67" fill={c('flow')} />
            <text x="180" y="52" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">随机出题挑战</text>

            <path d="M124 98 H234" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="238,98 230,93 230,103" fill={c('flow')} />
            <text x="180" y="114" textAnchor="middle" fill={c('flow')} fontSize="10" fontWeight="700">数学凭证（零泄露）</text>
          </g>
          {/* System */}
          <g opacity={o('system')}>
            <rect x="24" y="150" width="312" height="28" rx="6" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="4 3" />
            <text x="180" y="168" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">验证真伪与暴露隐私彻底解耦 · 隐私计算明珠</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
