import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function VibeCodingDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'vc-vibe-coding':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="64" y="26" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">人类导演</text>
            <rect x="18" y="42" width="92" height="96" rx="10" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="28" y="56" width="72" height="26" rx="6" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth="1.2" />
            <text x="64" y="73" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="600">&quot;做个酷炫卡片&quot;</text>
            <text x="64" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="10">描述意图 / 品味</text>
            <text x="64" y="124" textAnchor="middle" fill={c('core')} fontSize="10">不逐行敲语法</text>
            <text x="64" y="162" textAnchor="middle" fill={c('core')} fontSize="11">自然语言输入</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M110 86 H142" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="142,86 134,81 134,91" fill={c('flow')} />
            <rect x="146" y="46" width="76" height="86" rx="10" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="184" y="70" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">LLM 引擎</text>
            <text x="184" y="92" textAnchor="middle" fill="var(--text-primary)" fontSize="10">TS / CSS / API</text>
            <text x="184" y="110" textAnchor="middle" fill="var(--text-primary)" fontSize="10">批量生成代码</text>
            <path d="M222 86 H252" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="252,86 244,81 244,91" fill={c('flow')} />
            <text x="184" y="26" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">AI 生成流</text>
          </g>
          <g opacity={o('system')}>
            <text x="298" y="26" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">实时预览</text>
            <rect x="256" y="42" width="84" height="96" rx="10" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <rect x="266" y="54" width="64" height="44" rx="5" fill={c('system')} fillOpacity="0.22" stroke={c('system')} strokeWidth="1.2" />
            <text x="298" y="80" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">App 成品</text>
            <text x="298" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="10">看效果点拨</text>
            <path d="M298 138 C298 172, 64 172, 64 138" fill="none" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 3" />
            <polygon points="64,138 59,147 69,147" fill={c('system')} />
            <text x="184" y="176" textAnchor="middle" fill={c('system')} fontSize="11">多轮对话快速验收迭代</text>
          </g>
        </g>
      );

    case 'vc-context-engineering':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="64" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">信息素材池</text>
            <rect x="18" y="36" width="92" height="24" rx="5" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth="1.4" />
            <text x="64" y="52" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">系统 Rules</text>
            <rect x="18" y="68" width="92" height="24" rx="5" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth="1.4" />
            <text x="64" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">关键源码 / Diff</text>
            <rect x="18" y="100" width="92" height="24" rx="5" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth="1.2" />
            <text x="64" y="116" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">报错堆栈</text>
            <rect x="18" y="132" width="92" height="24" rx="5" fill="none" stroke="var(--svg-muted)" strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="64" y="148" textAnchor="middle" fill="var(--svg-muted)" fontSize="10">无关废话 (剔除)</text>
          </g>
          <g opacity={o('flow')}>
            <text x="166" y="24" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">精选装配</text>
            <path d="M110 48 L142 74 M110 80 L142 86 M110 112 L142 98" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="142,60 190,74 190,114 142,128" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="166" y="98" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700">提纯</text>
            <path d="M190 94 H222" stroke={c('flow')} strokeWidth={w('flow')} />
            <polygon points="222,94 214,89 214,99" fill={c('flow')} />
            <text x="166" y="168" textAnchor="middle" fill={c('flow')} fontSize="10.5">高信噪比 Token</text>
          </g>
          <g opacity={o('system')}>
            <text x="284" y="24" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">有限上下文窗口</text>
            <rect x="226" y="36" width="116" height="120" rx="10" fill={c('system')} fillOpacity="0.08" stroke={c('system')} strokeWidth={w('system')} />
            <rect x="236" y="48" width="96" height="22" rx="4" fill={c('system')} fillOpacity="0.28" stroke={c('system')} strokeWidth="1.2" />
            <text x="284" y="63" textAnchor="middle" fill="var(--text-primary)" fontSize="10">Rules 锚点</text>
            <rect x="236" y="76" width="96" height="28" rx="4" fill={c('system')} fillOpacity="0.2" stroke={c('system')} strokeWidth="1.2" />
            <text x="284" y="94" textAnchor="middle" fill="var(--text-primary)" fontSize="10">最小相关代码</text>
            <rect x="236" y="110" width="96" height="22" rx="4" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth="1.2" />
            <text x="284" y="125" textAnchor="middle" fill="var(--text-primary)" fontSize="10">明确目标任务</text>
            <text x="284" y="172" textAnchor="middle" fill={c('system')} fontSize="10.5">精准输出 · 远离幻觉</text>
          </g>
        </g>
      );

    case 'vc-rules-memory':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="86" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">分层规则文件</text>
            <rect x="22" y="38" width="128" height="30" rx="6" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth="1.4" />
            <text x="86" y="57" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="600">Global · 个人风格偏好</text>
            <rect x="22" y="76" width="128" height="30" rx="6" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <text x="86" y="95" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700">CLAUDE.md / AGENTS.md</text>
            <rect x="22" y="114" width="128" height="30" rx="6" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth="1.4" />
            <text x="86" y="133" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">目录级 · 模块红线</text>
            <text x="86" y="166" textAnchor="middle" fill={c('core')} fontSize="10.5">随 Git 演进的活说明书</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M150 53 C178 53, 182 88, 214 88" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <path d="M150 91 H214" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <path d="M150 129 C178 129, 182 94, 214 94" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="214,91 206,86 206,96" fill={c('flow')} />
            <text x="184" y="42" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">自动注入</text>
          </g>
          <g opacity={o('system')}>
            <text x="282" y="24" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">任意新会话</text>
            <rect x="220" y="40" width="124" height="106" rx="10" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="282" y="66" textAnchor="middle" fill={c('system')} fontSize="11.5" fontWeight="700">开局即懂规矩</text>
            <text x="282" y="90" textAnchor="middle" fill="var(--text-primary)" fontSize="10">✓ 技术栈与构建命令</text>
            <text x="282" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="10">✓ 架构边界与禁区</text>
            <text x="282" y="126" textAnchor="middle" fill="var(--text-primary)" fontSize="10">✓ 历史踩坑不再复发</text>
            <text x="282" y="166" textAnchor="middle" fill={c('system')} fontSize="10.5">团队共享工程复利</text>
          </g>
        </g>
      );

    case 'vc-spec-driven':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="68" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">Spec 规格书</text>
            <rect x="18" y="36" width="100" height="114" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="68" y="60" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700">1. 数据结构</text>
            <text x="68" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700">2. 状态转换</text>
            <text x="68" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700">3. 异常边界</text>
            <text x="68" y="132" textAnchor="middle" fill={c('core')} fontSize="10.5" fontWeight="700">4. 验收红线</text>
            <text x="68" y="170" textAnchor="middle" fill={c('core')} fontSize="10.5">唯一真相源</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M118 68 H162" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="162,68 154,63 154,73" fill={c('flow')} />
            <path d="M118 118 H162" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="162,118 154,113 154,123" fill={c('flow')} />
            <rect x="166" y="46" width="76" height="44" rx="7" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="204" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">生成实现</text>
            <rect x="166" y="98" width="76" height="44" rx="7" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="204" y="124" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">生成测试</text>
            <text x="204" y="24" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">双路对齐</text>
          </g>
          <g opacity={o('system')}>
            <path d="M242 68 L274 92 M242 120 L274 98" stroke={c('system')} strokeWidth={w('system')} />
            <rect x="276" y="56" width="68" height="76" rx="10" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth={w('system')} />
            <text x="310" y="88" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">精准收敛</text>
            <text x="310" y="110" textAnchor="middle" fill="var(--text-primary)" fontSize="10">告别猜需求</text>
            <text x="310" y="170" textAnchor="middle" fill={c('system')} fontSize="10.5">改需求先改 Spec</text>
          </g>
        </g>
      );

    case 'vc-agentic-loop':
      return (
        <g>
          <g opacity={o('core')}>
            <rect x="130" y="18" width="100" height="36" rx="8" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="40" textAnchor="middle" fill="var(--text-primary)" fontSize="11.5" fontWeight="700">1. Plan 规划</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M230 36 C276 36, 286 56, 286 74" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="286,74 281,66 291,66" fill={c('flow')} />
            <rect x="236" y="76" width="104" height="38" rx="8" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="288" y="99" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">2. Act 改码/执行</text>
            <path d="M286 114 C286 144, 256 154, 232 154" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="232,154 240,149 240,159" fill={c('flow')} />
            <rect x="128" y="136" width="104" height="36" rx="8" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="158" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">3. Observe 看报错</text>
          </g>
          <g opacity={o('system')}>
            <path d="M128 154 C84 154, 74 134, 74 116" fill="none" stroke={c('system')} strokeWidth={w('system')} className={anim('system')} strokeDasharray={active === 'system' ? '5 3' : 'none'} />
            <polygon points="74,116 69,124 79,124" fill={c('system')} />
            <rect x="20" y="76" width="104" height="38" rx="8" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth={w('system')} />
            <text x="72" y="99" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">4. Fix 自愈闭环</text>
            <path d="M74 76 C74 46, 102 36, 128 36" fill="none" stroke={c('system')} strokeWidth={w('system')} />
            <polygon points="128,36 120,31 120,41" fill={c('system')} />
            <text x="180" y="99" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">直到测试全绿</text>
          </g>
        </g>
      );

    case 'vc-mcp-protocol':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="58" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">AI 客户端</text>
            <rect x="18" y="38" width="80" height="28" rx="6" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth="1.4" />
            <text x="58" y="56" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">IDE Agent</text>
            <rect x="18" y="78" width="80" height="28" rx="6" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth="1.4" />
            <text x="58" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">CLI 代理</text>
            <rect x="18" y="118" width="80" height="28" rx="6" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth="1.4" />
            <text x="58" y="136" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">桌面助手</text>
            <text x="58" y="168" textAnchor="middle" fill={c('core')} fontSize="10.5">M 个宿主</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M98 52 L144 84 M98 92 H144 M98 132 L144 100" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <rect x="144" y="56" width="72" height="72" rx="12" fill={c('flow')} fillOpacity="0.2" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="180" y="88" textAnchor="middle" fill={c('flow')} fontSize="13" fontWeight="800">MCP</text>
            <text x="180" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="10">Type-C 标准</text>
            <path d="M216 84 L262 52 M216 92 H262 M216 100 L262 132" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <text x="180" y="24" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">M + N 统一总线</text>
          </g>
          <g opacity={o('system')}>
            <text x="302" y="24" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">外部工具</text>
            <rect x="262" y="38" width="80" height="28" rx="6" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="302" y="56" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">GitHub / Git</text>
            <rect x="262" y="78" width="80" height="28" rx="6" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="302" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">数据库 / API</text>
            <rect x="262" y="118" width="80" height="28" rx="6" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.4" />
            <text x="302" y="136" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">浏览器 / Figma</text>
            <text x="302" y="168" textAnchor="middle" fill={c('system')} fontSize="10.5">N 个能力插槽</text>
          </g>
        </g>
      );

    case 'vc-skills-progressive':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="64" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">L1 轻目录</text>
            <rect x="18" y="38" width="92" height="108" rx="8" fill={c('core')} fillOpacity="0.12" stroke={c('core')} strokeWidth={w('core')} />
            <text x="64" y="60" textAnchor="middle" fill="var(--text-primary)" fontSize="10">• deploy-cf</text>
            <text x="64" y="80" textAnchor="middle" fill={c('core')} fontSize="10" fontWeight="700">• web-perf ★</text>
            <text x="64" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="10">• db-migrate</text>
            <text x="64" y="120" textAnchor="middle" fill="var(--text-primary)" fontSize="10">• ui-audit</text>
            <text x="64" y="168" textAnchor="middle" fill={c('core')} fontSize="10.5">常驻 · 极省 Token</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M110 78 H138" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="138,78 130,73 130,83" fill={c('flow')} />
            <text x="186" y="24" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">L2 按需展开</text>
            <rect x="140" y="38" width="92" height="108" rx="8" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="186" y="62" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">SKILL.md</text>
            <text x="186" y="86" textAnchor="middle" fill="var(--text-primary)" fontSize="10">步骤清单</text>
            <text x="186" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="10">最佳实践</text>
            <text x="186" y="126" textAnchor="middle" fill="var(--text-primary)" fontSize="10">避坑红线</text>
            <text x="186" y="168" textAnchor="middle" fill={c('flow')} fontSize="10.5">命中任务才翻开</text>
          </g>
          <g opacity={o('system')}>
            <path d="M232 92 H256" stroke={c('system')} strokeWidth={w('system')} className={anim('system')} strokeDasharray={active === 'system' ? '5 3' : 'none'} />
            <polygon points="256,92 248,87 248,97" fill={c('system')} />
            <text x="300" y="24" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">L3 深度执行</text>
            <rect x="258" y="38" width="84" height="108" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <rect x="268" y="54" width="64" height="32" rx="5" fill={c('system')} fillOpacity="0.22" stroke={c('system')} strokeWidth="1.2" />
            <text x="300" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="10">校验脚本</text>
            <rect x="268" y="98" width="64" height="32" rx="5" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth="1.2" />
            <text x="300" y="118" textAnchor="middle" fill="var(--text-primary)" fontSize="10">参考文档</text>
            <text x="300" y="168" textAnchor="middle" fill={c('system')} fontSize="10.5">无限扩展专家力</text>
          </g>
        </g>
      );

    case 'vc-harness-eval':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="52" y="26" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">AI 产出</text>
            <rect x="16" y="52" width="72" height="72" rx="8" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="52" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">代码补丁</text>
            <text x="52" y="104" textAnchor="middle" fill={c('core')} fontSize="10">默认不可信</text>
          </g>
          <g opacity={o('flow')}>
            <text x="184" y="26" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">四道自动化安检门</text>
            <path d="M88 88 H114" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <rect x="114" y="42" width="140" height="94" rx="8" fill={c('flow')} fillOpacity="0.08" stroke={c('flow')} strokeWidth={w('flow')} />
            <rect x="124" y="50" width="120" height="16" rx="4" fill={c('flow')} fillOpacity="0.22" />
            <text x="184" y="61.5" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="600">1. TypeCheck 类型锁</text>
            <rect x="124" y="71" width="120" height="16" rx="4" fill={c('flow')} fillOpacity="0.22" />
            <text x="184" y="82.5" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="600">2. Lint 静态规范</text>
            <rect x="124" y="92" width="120" height="16" rx="4" fill={c('flow')} fillOpacity="0.22" />
            <text x="184" y="103.5" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="600">3. Unit Test 逻辑断言</text>
            <rect x="124" y="113" width="120" height="16" rx="4" fill={c('flow')} fillOpacity="0.22" />
            <text x="184" y="124.5" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="600">4. Browser 视觉验收</text>
          </g>
          <g opacity={o('system')}>
            <path d="M254 88 H280" stroke={c('system')} strokeWidth={w('system')} />
            <polygon points="280,88 272,83 272,93" fill={c('system')} />
            <rect x="282" y="56" width="62" height="64" rx="8" fill={c('system')} fillOpacity="0.2" stroke={c('system')} strokeWidth={w('system')} />
            <text x="313" y="84" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="800">PASS</text>
            <text x="313" y="104" textAnchor="middle" fill="var(--text-primary)" fontSize="10">允许合入</text>
            <path d="M184 136 C184 166, 52 166, 52 126" fill="none" stroke={c('system')} strokeWidth="1.6" strokeDasharray="4 3" />
            <polygon points="52,126 47,134 57,134" fill={c('system')} />
            <text x="148" y="172" textAnchor="middle" fill={c('system')} fontSize="10.5">任一红灯自动弹回返工</text>
          </g>
        </g>
      );

    case 'vc-multi-agent-swarm':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="56" y="26" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">主控调度</text>
            <rect x="16" y="60" width="80" height="64" rx="10" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="56" y="88" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">Coordinator</text>
            <text x="56" y="108" textAnchor="middle" fill={c('core')} fontSize="10">拆包 / 划边界</text>
          </g>
          <g opacity={o('flow')}>
            <text x="186" y="24" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">Worktree 并行蜂群</text>
            <path d="M96 80 L134 48 M96 92 H134 M96 104 L134 136" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <rect x="136" y="34" width="102" height="30" rx="6" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth="1.4" />
            <text x="187" y="53" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">Agent A · UI 分支</text>
            <rect x="136" y="77" width="102" height="30" rx="6" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth="1.4" />
            <text x="187" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">Agent B · API 分支</text>
            <rect x="136" y="120" width="102" height="30" rx="6" fill={c('flow')} fillOpacity="0.18" stroke={c('flow')} strokeWidth="1.4" />
            <text x="187" y="139" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5">Agent C · 测试分支</text>
            <text x="186" y="170" textAnchor="middle" fill={c('flow')} fontSize="10.5">独立上下文 · 互不踩脚</text>
          </g>
          <g opacity={o('system')}>
            <path d="M238 49 L274 84 M238 92 H274 M238 135 L274 100" stroke={c('system')} strokeWidth={w('system')} />
            <rect x="276" y="58" width="68" height="68" rx="10" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth={w('system')} />
            <text x="310" y="88" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">评审合并</text>
            <text x="310" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="10">单人带小队</text>
          </g>
        </g>
      );

    case 'vc-context-rot':
      return (
        <g>
          <g opacity={o('core')}>
            <text x="82" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">超长会话腐烂</text>
            <rect x="18" y="38" width="128" height="106" rx="8" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="28" y="48" width="108" height="16" rx="3" fill={c('core')} fillOpacity="0.28" />
            <text x="82" y="59.5" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5">原始目标 (头)</text>
            <rect x="28" y="69" width="108" height="44" rx="3" fill="#f43f5e" fillOpacity="0.18" stroke="#f43f5e" strokeWidth="1" strokeDasharray="3 2" />
            <text x="82" y="87" textAnchor="middle" fill="#fda4af" fontSize="9.5">50 轮废话 / 旧报错</text>
            <text x="82" y="102" textAnchor="middle" fill="#fda4af" fontSize="9">中段注意力塌陷</text>
            <rect x="28" y="118" width="108" height="16" rx="3" fill={c('core')} fillOpacity="0.22" />
            <text x="82" y="129.5" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5">最新提问 (尾)</text>
            <text x="82" y="166" textAnchor="middle" fill={c('core')} fontSize="10.5">信噪比暴跌 · 越聊越笨</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M148 92 H208" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="208,92 200,87 200,97" fill={c('flow')} />
            <rect x="152" y="64" width="52" height="20" rx="10" fill={c('flow')} fillOpacity="0.2" stroke={c('flow')} strokeWidth="1.2" />
            <text x="178" y="77.5" textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700">/compact</text>
            <text x="178" y="112" textAnchor="middle" fill={c('flow')} fontSize="10">蒸馏提纯</text>
          </g>
          <g opacity={o('system')}>
            <text x="278" y="24" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">干净新窗口</text>
            <rect x="214" y="46" width="128" height="90" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <rect x="224" y="58" width="108" height="22" rx="4" fill={c('system')} fillOpacity="0.26" />
            <text x="278" y="73" textAnchor="middle" fill="var(--text-primary)" fontSize="10">当前代码真相</text>
            <rect x="224" y="86" width="108" height="22" rx="4" fill={c('system')} fillOpacity="0.2" />
            <text x="278" y="101" textAnchor="middle" fill="var(--text-primary)" fontSize="10">明确待办清单</text>
            <text x="278" y="124" textAnchor="middle" fill={c('system')} fontSize="10" fontWeight="700">智商满血复活</text>
            <text x="278" y="166" textAnchor="middle" fill={c('system')} fontSize="10.5">里程碑即提交重启</text>
          </g>
        </g>
      );

    case 'vc-ai-slop-debt':
      return (
        <g>
          <line x1="34" y1="150" x2="334" y2="150" stroke="var(--svg-muted)" strokeWidth="1.4" />
          <line x1="34" y1="30" x2="34" y2="150" stroke="var(--svg-muted)" strokeWidth="1.4" />
          <text x="326" y="168" textAnchor="end" fill="var(--svg-muted)" fontSize="10">迭代时间 →</text>
          <g opacity={o('core')}>
            <path d="M40 140 Q140 120 220 68 T322 36" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="268" y="34" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="700">AI 生成代码量 ↑↑</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M40 138 Q130 132 220 124 T322 128" fill="none" stroke={c('flow')} strokeWidth={w('flow')} strokeDasharray="5 3" />
            <text x="268" y="142" textAnchor="middle" fill={c('flow')} fontSize="10.5" fontWeight="700">人类理解上限</text>
          </g>
          <g opacity={o('system')}>
            <path d="M180 96 L180 126 M240 60 L240 124 M296 42 L296 126" stroke={c('system')} strokeWidth="1.8" strokeDasharray="3 3" />
            <rect x="190" y="76" width="108" height="32" rx="6" fill={c('system')} fillOpacity="0.2" stroke={c('system')} strokeWidth={w('system')} />
            <text x="244" y="96" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">理解赤字裂谷</text>
            <text x="176" y="172" textAnchor="middle" fill={c('system')} fontSize="10.5">靠小步 Diff + 模块边界填坑</text>
          </g>
        </g>
      );

    case 'vc-english-compiler':
      return (
        <g>
          <g opacity={o('core')}>
            <rect x="28" y="128" width="96" height="28" rx="5" fill={c('core')} fillOpacity="0.1" stroke={c('core')} strokeWidth="1.2" />
            <text x="76" y="146" textAnchor="middle" fill="var(--text-primary)" fontSize="10">01 机器码</text>
            <rect x="46" y="94" width="96" height="28" rx="5" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth="1.4" />
            <text x="94" y="112" textAnchor="middle" fill="var(--text-primary)" fontSize="10">汇编 Assembly</text>
            <rect x="64" y="60" width="96" height="28" rx="5" fill={c('core')} fillOpacity="0.22" stroke={c('core')} strokeWidth={w('core')} />
            <text x="112" y="78" textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700">C / Python / TS</text>
            <text x="86" y="174" textAnchor="middle" fill={c('core')} fontSize="10.5">传统确定性抽象阶梯</text>
          </g>
          <g opacity={o('flow')}>
            <path d="M164 74 C194 74, 198 52, 224 52" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '5 3' : 'none'} />
            <polygon points="224,52 216,47 216,57" fill={c('flow')} />
            <text x="194" y="34" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">抽象再跃迁</text>
          </g>
          <g opacity={o('system')}>
            <rect x="226" y="28" width="114" height="52" rx="9" fill={c('system')} fillOpacity="0.22" stroke={c('system')} strokeWidth={w('system')} />
            <text x="283" y="50" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="800">自然语言 + Spec</text>
            <text x="283" y="68" textAnchor="middle" fill="var(--text-primary)" fontSize="10">最新一代高级语言</text>
            <rect x="226" y="96" width="114" height="58" rx="8" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth="1.3" strokeDasharray="4 3" />
            <text x="283" y="118" textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700">概率编译器 LLM</text>
            <text x="283" y="138" textAnchor="middle" fill="var(--text-primary)" fontSize="10">思考清晰 = 编程力</text>
            <text x="283" y="174" textAnchor="middle" fill={c('system')} fontSize="10.5">单人杠杆放大百倍</text>
          </g>
        </g>
      );

    default:
      return null;
  }
}
