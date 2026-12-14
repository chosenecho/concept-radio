import type { DiagramKind, HighlightPart } from '../../types';

interface Props {
  kind: DiagramKind;
  active: HighlightPart;
  accent: string;
}

export function ComputingDiagram({ kind, active, accent }: Props) {
  const c = (part: HighlightPart) => (active === part ? accent : 'var(--svg-muted)');
  const o = (part: HighlightPart) => (active === part ? 1 : 0.45);
  const w = (part: HighlightPart) => (active === part ? 2.6 : 1.5);
  const anim = (part: HighlightPart) => (active === part ? 'svg-flow' : '');

  switch (kind) {
    case 'binary-gates':
      return (
        <g>
          {/* High/Low voltage square wave */}
          <g opacity={o('core')}>
            <rect x="16" y="34" width="96" height="114" rx="8" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth={w('core')} />
            <text x="64" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">电平 1 / 0</text>
            <path d="M26 112 H44 V66 H66 V112 H84 V66 H102" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <text x="55" y="58" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">1</text>
            <text x="75" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">0</text>
            <text x="64" y="166" textAnchor="middle" fill={c('core')} fontSize="11">有电 / 没电</text>
          </g>
          {/* Logic gate */}
          <g opacity={o('flow')}>
            <path d="M112 72 H152 M112 110 H152" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <path d="M152 58 H182 A32 33 0 0 1 182 124 H152 Z" fill={c('flow')} fillOpacity="0.14" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="176" y="95" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">AND</text>
            <path d="M214 91 H252" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="252,91 243,86 243,96" fill={c('flow')} />
            <text x="182" y="24" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">与 / 或 / 非 门</text>
            <text x="182" y="166" textAnchor="middle" fill={c('flow')} fontSize="11">拼出加法器</text>
          </g>
          {/* CPU / System */}
          <g opacity={o('system')}>
            <rect x="258" y="42" width="86" height="98" rx="10" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <line x1="274" y1="32" x2="274" y2="42" stroke={c('system')} strokeWidth="1.6" />
            <line x1="301" y1="32" x2="301" y2="42" stroke={c('system')} strokeWidth="1.6" />
            <line x1="328" y1="32" x2="328" y2="42" stroke={c('system')} strokeWidth="1.6" />
            <line x1="274" y1="140" x2="274" y2="150" stroke={c('system')} strokeWidth="1.6" />
            <line x1="301" y1="140" x2="301" y2="150" stroke={c('system')} strokeWidth="1.6" />
            <line x1="328" y1="140" x2="328" y2="150" stroke={c('system')} strokeWidth="1.6" />
            <text x="301" y="84" textAnchor="middle" fill={c('system')} fontSize="13" fontWeight="700">百亿晶体管</text>
            <text x="301" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="11">一切算力底座</text>
            <text x="301" y="166" textAnchor="middle" fill={c('system')} fontSize="11">代码 → 机器</text>
          </g>
        </g>
      );

    case 'stack-heap':
      return (
        <g>
          {/* Stack */}
          <g opacity={o('core')}>
            <text x="78" y="24" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">栈 Stack（贴身快）</text>
            <rect x="28" y="34" width="100" height="122" rx="8" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <rect x="38" y="46" width="80" height="26" rx="5" fill={c('core')} fillOpacity="0.24" stroke={c('core')} strokeWidth="1.4" />
            <text x="78" y="63" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="600">帧 3 · 顶</text>
            <rect x="38" y="80" width="80" height="26" rx="5" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth="1.2" />
            <text x="78" y="97" textAnchor="middle" fill="var(--text-primary)" fontSize="11">帧 2 · 指针</text>
            <rect x="38" y="114" width="80" height="26" rx="5" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth="1.2" />
            <text x="78" y="131" textAnchor="middle" fill="var(--text-primary)" fontSize="11">帧 1 · main</text>
            <text x="78" y="174" textAnchor="middle" fill={c('core')} fontSize="11">后进先出 · 自动弹</text>
          </g>
          {/* Reference flow */}
          <g opacity={o('flow')}>
            <path d="M118 93 C152 93, 168 72, 214 72" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="214,72 205,67 205,77" fill={c('flow')} />
            <text x="170" y="60" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">指针引用</text>
            <path d="M150 132 H194" stroke={c('flow')} strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="172" y="124" textAnchor="middle" fill={c('flow')} fontSize="10">压栈 / 弹出</text>
          </g>
          {/* Heap */}
          <g opacity={o('system')}>
            <text x="278" y="24" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">堆 Heap（大仓库）</text>
            <rect x="216" y="34" width="124" height="122" rx="8" fill={c('system')} fillOpacity="0.06" stroke={c('system')} strokeWidth={w('system')} strokeDasharray="5 3" />
            <rect x="226" y="48" width="60" height="36" rx="6" fill={c('system')} fillOpacity="0.22" stroke={c('system')} strokeWidth="1.4" />
            <text x="256" y="70" textAnchor="middle" fill="var(--text-primary)" fontSize="11">大对象 A</text>
            <rect x="294" y="64" width="38" height="34" rx="6" fill={c('system')} fillOpacity="0.15" stroke={c('system')} strokeWidth="1.2" />
            <text x="313" y="85" textAnchor="middle" fill="var(--text-primary)" fontSize="10">Obj B</text>
            <rect x="234" y="106" width="90" height="36" rx="6" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth="1.2" />
            <text x="279" y="128" textAnchor="middle" fill="var(--text-primary)" fontSize="11">动态数组 / 共享</text>
            <text x="278" y="174" textAnchor="middle" fill={c('system')} fontSize="11">防泄漏 · 靠 GC 清理</text>
          </g>
        </g>
      );

    case 'hash-index':
      return (
        <g>
          {/* Key */}
          <g opacity={o('core')}>
            <text x="58" y="32" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">关键词 Key</text>
            <rect x="18" y="68" width="80" height="46" rx="8" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="58" y="95" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">&quot;订单#42&quot;</text>
            <text x="58" y="140" textAnchor="middle" fill={c('core')} fontSize="11">不逐行翻书</text>
          </g>
          {/* Hash function */}
          <g opacity={o('flow')}>
            <path d="M98 91 H126" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <rect x="126" y="64" width="76" height="54" rx="26" fill={c('flow')} fillOpacity="0.15" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="164" y="88" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">Hash(k)</text>
            <text x="164" y="104" textAnchor="middle" fill="var(--text-primary)" fontSize="10">算门牌号</text>
            <path d="M202 91 H238" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="238,91 229,86 229,96" fill={c('flow')} />
            <text x="164" y="156" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="600">一步直达 O(1)</text>
          </g>
          {/* Buckets */}
          <g opacity={o('system')}>
            <text x="292" y="24" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">抽屉桶 / 索引</text>
            {[0, 1, 2, 3].map((i) => {
              const y = 36 + i * 32;
              const hit = i === 1;
              return (
                <g key={i}>
                  <rect
                    x="242"
                    y={y}
                    width="52"
                    height="26"
                    rx="4"
                    fill={hit ? c('system') : 'none'}
                    fillOpacity={hit ? 0.25 : 0}
                    stroke={c('system')}
                    strokeWidth={hit ? w('system') : 1.3}
                  />
                  <text x="268" y={y + 17} textAnchor="middle" fill="var(--text-primary)" fontSize="11">
                    桶 [{i}]
                  </text>
                </g>
              );
            })}
            <path d="M294 81 H310" stroke={c('system')} strokeWidth="1.6" />
            <rect x="310" y="68" width="36" height="26" rx="4" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth="1.3" />
            <text x="328" y="85" textAnchor="middle" fill="var(--text-primary)" fontSize="10">挂链</text>
            <text x="292" y="176" textAnchor="middle" fill={c('system')} fontSize="11">撞桶拉链解决</text>
          </g>
        </g>
      );

    case 'cache-locality':
      return (
        <g>
          {/* Memory hierarchy */}
          <g opacity={o('core')}>
            <text x="114" y="22" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">速度金字塔</text>
            <rect x="74" y="32" width="80" height="24" rx="5" fill={c('core')} fillOpacity="0.28" stroke={c('core')} strokeWidth={w('core')} />
            <text x="114" y="48" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">L1 极速 1ns</text>
            <rect x="52" y="64" width="124" height="24" rx="5" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth="1.5" />
            <text x="114" y="80" textAnchor="middle" fill="var(--text-primary)" fontSize="11">L2 / L3 贴身缓存</text>
            <rect x="26" y="96" width="176" height="26" rx="5" fill={c('core')} fillOpacity="0.08" stroke={c('core')} strokeWidth="1.4" />
            <text x="114" y="113" textAnchor="middle" fill="var(--text-primary)" fontSize="11">主内存 RAM（慢百倍）</text>
          </g>
          {/* Hit/Miss flow */}
          <g opacity={o('flow')}>
            <rect x="224" y="34" width="118" height="36" rx="7" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="283" y="56" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">命中 Hit → 秒出</text>
            <path d="M164 44 H224" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <rect x="224" y="84" width="118" height="36" rx="7" fill="none" stroke={c('flow')} strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="283" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="11">未中 Miss → 干等</text>
            <path d="M202 108 H224" stroke={c('flow')} strokeWidth="1.5" />
          </g>
          {/* Spatial locality strip */}
          <g opacity={o('system')}>
            <text x="180" y="144" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="600">局部性原理：刚用过的 + 隔壁邻居整行预取</text>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const x = 42 + i * 46;
              const hot = i >= 1 && i <= 3;
              return (
                <g key={i}>
                  <rect
                    x={x}
                    y="152"
                    width="42"
                    height="24"
                    rx="4"
                    fill={hot ? c('system') : 'none'}
                    fillOpacity={hot ? 0.24 : 0}
                    stroke={c('system')}
                    strokeWidth={hot ? w('system') : 1.2}
                  />
                  <text x={x + 21} y="168" textAnchor="middle" fill="var(--text-primary)" fontSize="10">
                    A[{i}]
                  </text>
                </g>
              );
            })}
          </g>
        </g>
      );

    case 'process-thread':
      return (
        <g>
          {/* Process A container */}
          <g opacity={o('core')}>
            <rect x="18" y="30" width="212" height="134" rx="10" fill={c('core')} fillOpacity="0.07" stroke={c('core')} strokeWidth={w('core')} />
            <text x="124" y="22" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">进程 A（独立毛坯房）</text>
            <circle cx="72" cy="68" r="22" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth={w('core')} />
            <text x="72" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">线程 1</text>
            <circle cx="176" cy="68" r="22" fill={c('core')} fillOpacity="0.2" stroke={c('core')} strokeWidth={w('core')} />
            <text x="176" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">线程 2</text>
          </g>
          {/* Shared resource + Lock */}
          <g opacity={o('flow')}>
            <path d="M84 88 L106 116 M164 88 L142 116" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <rect x="64" y="116" width="120" height="34" rx="6" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="124" y="137" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">共享堆 · 上锁防抢</text>
            <text x="124" y="178" textAnchor="middle" fill={c('flow')} fontSize="11">同屋并发 · 防死锁</text>
          </g>
          {/* Isolated Process B */}
          <g opacity={o('system')}>
            <line x1="242" y1="32" x2="242" y2="162" stroke={c('system')} strokeWidth="1.8" strokeDasharray="5 4" />
            <rect x="256" y="42" width="88" height="110" rx="10" fill={c('system')} fillOpacity="0.1" stroke={c('system')} strokeWidth={w('system')} />
            <text x="300" y="76" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">进程 B</text>
            <text x="300" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="11">独立内存墙</text>
            <text x="300" y="122" textAnchor="middle" fill="var(--text-primary)" fontSize="11">崩溃不传染</text>
            <text x="300" y="178" textAnchor="middle" fill={c('system')} fontSize="11">进程隔离</text>
          </g>
        </g>
      );

    case 'tcp-handshake':
      return (
        <g>
          {/* Client & Server lifelines */}
          <g opacity={o('core')}>
            <rect x="22" y="18" width="76" height="28" rx="6" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="60" y="36" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">客户端</text>
            <line x1="60" y1="46" x2="60" y2="148" stroke={c('core')} strokeWidth="1.8" />

            <rect x="262" y="18" width="76" height="28" rx="6" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            <text x="300" y="36" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">服务端</text>
            <line x1="300" y1="46" x2="300" y2="148" stroke={c('core')} strokeWidth="1.8" />
          </g>
          {/* 3-way arrows */}
          <g opacity={o('flow')}>
            {/* 1: SYN */}
            <path d="M64 60 L294 74" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="294,74 284,69 285,79" fill={c('flow')} />
            <text x="180" y="61" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">1. SYN（在吗？）</text>
            {/* 2: SYN+ACK */}
            <path d="M296 92 L66 106" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="66,106 76,101 75,111" fill={c('flow')} />
            <text x="180" y="93" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">2. SYN+ACK（在，听见吗？）</text>
            {/* 3: ACK */}
            <path d="M64 124 L294 138" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '7 4' : 'none'} />
            <polygon points="294,138 284,133 285,143" fill={c('flow')} />
            <text x="180" y="125" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">3. ACK（听见了，开干）</text>
          </g>
          {/* Established channel */}
          <g opacity={o('system')}>
            <rect x="44" y="152" width="272" height="26" rx="13" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="169" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">可靠双向通道拉通 · 防旧包诈尸</text>
          </g>
        </g>
      );

    case 'async-event-loop':
      return (
        <g>
          {/* Main thread */}
          <g opacity={o('core')}>
            <rect x="16" y="42" width="94" height="98" rx="8" fill={c('core')} fillOpacity="0.14" stroke={c('core')} strokeWidth={w('core')} />
            <text x="63" y="30" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">主线程</text>
            <text x="63" y="84" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">拿号先跑</text>
            <text x="63" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="11">绝不死等</text>
            <text x="63" y="166" textAnchor="middle" fill={c('core')} fontSize="11">单线程不卡死</text>
          </g>
          {/* Event loop circle */}
          <g opacity={o('flow')}>
            <circle cx="178" cy="92" r="42" fill={c('flow')} fillOpacity="0.1" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 5' : 'none'} />
            <polygon points="178,46 186,52 176,56" fill={c('flow')} />
            <polygon points="178,138 170,132 180,128" fill={c('flow')} />
            <text x="178" y="88" textAnchor="middle" fill={c('flow')} fontSize="12" fontWeight="700">事件循环</text>
            <text x="178" y="105" textAnchor="middle" fill="var(--text-primary)" fontSize="10">叫号员</text>
            <path d="M110 72 H140" stroke={c('flow')} strokeWidth="1.6" />
            <path d="M140 112 H110" stroke={c('flow')} strokeWidth="1.6" />
            <text x="178" y="166" textAnchor="middle" fill={c('flow')} fontSize="11">完成即捞回执行</text>
          </g>
          {/* Async IO & Queue */}
          <g opacity={o('system')}>
            <rect x="242" y="34" width="102" height="44" rx="7" fill={c('system')} fillOpacity="0.12" stroke={c('system')} strokeWidth={w('system')} />
            <text x="293" y="54" textAnchor="middle" fill={c('system')} fontSize="11" fontWeight="700">底层异步 I/O</text>
            <text x="293" y="70" textAnchor="middle" fill="var(--text-primary)" fontSize="10">网络 / 磁盘读写</text>
            <path d="M293 78 V106" stroke={c('system')} strokeWidth="1.6" />
            <polygon points="293,106 288,98 298,98" fill={c('system')} />
            <rect x="242" y="108" width="102" height="42" rx="7" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth={w('system')} />
            <text x="293" y="133" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">回调任务队列</text>
            <path d="M242 124 H216" stroke={c('system')} strokeWidth="1.6" />
            <text x="293" y="168" textAnchor="middle" fill={c('system')} fontSize="11">扛数万高并发</text>
          </g>
        </g>
      );

    case 'cap-consensus':
      return (
        <g>
          {/* CAP triangle */}
          <g opacity={o('core')}>
            <polygon points="180,34 114,146 246,146" fill={c('core')} fillOpacity="0.07" stroke={c('core')} strokeWidth="1.6" />
            <circle cx="180" cy="34" r="19" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="180" y="38" textAnchor="middle" fill={c('core')} fontSize="13" fontWeight="800">P</text>
            <circle cx="114" cy="146" r="19" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="114" y="150" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="800">C</text>
            <circle cx="246" cy="146" r="19" fill="#0d1320" stroke={c('core')} strokeWidth={w('core')} />
            <text x="246" y="150" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="800">A</text>
            <text x="180" y="178" textAnchor="middle" fill={c('core')} fontSize="11">一致性 C · 可用性 A · 断网容错 P</text>
          </g>
          {/* Partition choice flow */}
          <g opacity={o('flow')}>
            <path d="M167 50 L125 128" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <path d="M193 50 L235 128" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <text x="180" y="102" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">断网发生</text>
            <text x="180" y="118" textAnchor="middle" fill={c('flow')} fontSize="11">C / A 二选一</text>
          </g>
          {/* CP vs AP real-world badges */}
          <g opacity={o('system')}>
            <rect x="12" y="64" width="90" height="46" rx="7" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="57" y="83" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">选 CP</text>
            <text x="57" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="10">银行 · 强一致</text>

            <rect x="258" y="64" width="90" height="46" rx="7" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="303" y="83" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">选 AP</text>
            <text x="303" y="100" textAnchor="middle" fill="var(--text-primary)" fontSize="10">社交 · 随时可用</text>
          </g>
        </g>
      );

    case 'gradient-descent':
      return (
        <g>
          {/* Loss valley curve */}
          <g opacity={o('core')}>
            <path d="M34 34 Q180 248 326 34" fill="none" stroke={c('core')} strokeWidth={w('core')} />
            <circle cx="180" cy="141" r="6" fill={c('core')} />
            <text x="180" y="164" textAnchor="middle" fill={c('core')} fontSize="12" fontWeight="700">损失最低点（谷底）</text>
            <text x="64" y="24" textAnchor="middle" fill={c('core')} fontSize="11">误差高</text>
          </g>
          {/* Rolling steps down */}
          <g opacity={o('flow')}>
            <circle cx="78" cy="76" r="7" fill={c('flow')} />
            <path d="M84 82 Q108 106 128 118" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <circle cx="132" cy="121" r="5" fill={c('flow')} fillOpacity="0.7" />
            <path d="M138 125 Q156 136 172 140" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            <polygon points="174,140 165,135 166,144" fill={c('flow')} />
            <text x="72" y="128" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">沿最陡负梯度</text>
            <text x="72" y="144" textAnchor="middle" fill={c('flow')} fontSize="11">一步步下坡</text>
          </g>
          {/* Learning rate callout */}
          <g opacity={o('system')}>
            <rect x="218" y="34" width="128" height="50" rx="8" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <text x="282" y="54" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">步长（学习率）</text>
            <text x="282" y="73" textAnchor="middle" fill="var(--text-primary)" fontSize="10">太大震荡 · 太小太慢</text>
          </g>
        </g>
      );

    case 'backprop':
      return (
        <g>
          {/* 3-layer network */}
          <g opacity={o('core')}>
            {/* Forward light connections */}
            <g stroke={c('core')} strokeWidth="1.2" opacity="0.55">
              <line x1="56" y1="62" x2="152" y2="46" />
              <line x1="56" y1="62" x2="152" y2="92" />
              <line x1="56" y1="62" x2="152" y2="138" />
              <line x1="56" y1="122" x2="152" y2="46" />
              <line x1="56" y1="122" x2="152" y2="92" />
              <line x1="56" y1="122" x2="152" y2="138" />
              <line x1="152" y1="46" x2="246" y2="92" />
              <line x1="152" y1="92" x2="246" y2="92" />
              <line x1="152" y1="138" x2="246" y2="92" />
            </g>
            {[62, 122].map((y) => (
              <circle key={y} cx="56" cy={y} r="13" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            ))}
            {[46, 92, 138].map((y) => (
              <circle key={y} cx="152" cy={y} r="13" fill={c('core')} fillOpacity="0.18" stroke={c('core')} strokeWidth={w('core')} />
            ))}
            <circle cx="246" cy="92" r="14" fill={c('core')} fillOpacity="0.24" stroke={c('core')} strokeWidth={w('core')} />
            <text x="56" y="156" textAnchor="middle" fill={c('core')} fontSize="11">输入层</text>
            <text x="152" y="168" textAnchor="middle" fill={c('core')} fontSize="11">隐藏权重</text>
            <text x="246" y="128" textAnchor="middle" fill={c('core')} fontSize="11">输出</text>
          </g>
          {/* Backward error flow */}
          <g opacity={o('flow')}>
            <path d="M278 24 H64" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '8 4' : 'none'} />
            <polygon points="60,24 70,19 70,29" fill={c('flow')} />
            <text x="170" y="18" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">← 误差倒传 · 链式法则精准分锅</text>
          </g>
          {/* Loss & Update */}
          <g opacity={o('system')}>
            <rect x="284" y="66" width="62" height="52" rx="8" fill={c('system')} fillOpacity="0.18" stroke={c('system')} strokeWidth={w('system')} />
            <text x="315" y="88" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">误差</text>
            <text x="315" y="106" textAnchor="middle" fill="var(--text-primary)" fontSize="11">Loss</text>
            <path d="M260 92 H284" stroke={c('system')} strokeWidth="1.6" />
            <text x="288" y="168" textAnchor="middle" fill={c('system')} fontSize="11">驱动梯度下降</text>
          </g>
        </g>
      );

    case 'attention-transformer':
      return (
        <g>
          {/* Tokens */}
          <g opacity={o('core')}>
            {['我', '吃', '苹果', '真甜'].map((tok, i) => {
              const x = 28 + i * 82;
              return (
                <g key={tok}>
                  <rect x={x} y="24" width="58" height="30" rx="6" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
                  <text x={x + 29} y="43" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
                    {tok}
                  </text>
                </g>
              );
            })}
            <text x="180" y="16" textAnchor="middle" fill={c('core')} fontSize="11" fontWeight="600">整句并行 · 一眼扫全场</text>
          </g>
          {/* Attention arcs */}
          <g opacity={o('flow')}>
            {/* Strong arc: 苹果 <-> 真甜 */}
            <path d="M221 54 Q262 112 303 54" fill="none" stroke={c('flow')} strokeWidth={w('flow') + 0.8} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            {/* Medium arc: 吃 <-> 苹果 */}
            <path d="M139 54 Q180 104 221 54" fill="none" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 3' : 'none'} />
            {/* Light arc: 我 <-> 苹果 */}
            <path d="M57 54 Q139 118 221 54" fill="none" stroke={c('flow')} strokeWidth="1.3" opacity="0.65" />
            <rect x="114" y="96" width="132" height="24" rx="12" fill={c('flow')} fillOpacity="0.16" stroke={c('flow')} strokeWidth="1.5" />
            <text x="180" y="112" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">Q · K 配对 → V 加权</text>
          </g>
          {/* Transformer stack */}
          <g opacity={o('system')}>
            <rect x="44" y="136" width="272" height="38" rx="8" fill={c('system')} fillOpacity="0.16" stroke={c('system')} strokeWidth={w('system')} />
            <text x="180" y="159" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">Transformer 并行堆叠 → 现代大模型基座</text>
          </g>
        </g>
      );

    case 'quant-distill':
      return (
        <g>
          {/* Quantization top row */}
          <g opacity={o('core')}>
            <rect x="18" y="24" width="96" height="46" rx="7" fill={c('core')} fillOpacity="0.16" stroke={c('core')} strokeWidth={w('core')} />
            <text x="66" y="44" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">FP16 巨兽</text>
            <text x="66" y="60" textAnchor="middle" fill={c('core')} fontSize="10">高精度 · 占显存</text>
            <path d="M114 47 H144" stroke={c('core')} strokeWidth={w('core')} />
            <polygon points="144,47 136,42 136,52" fill={c('core')} />
            <rect x="148" y="28" width="76" height="38" rx="7" fill={c('core')} fillOpacity="0.26" stroke={c('core')} strokeWidth={w('core')} />
            <text x="186" y="46" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">INT4 量化</text>
            <text x="186" y="60" textAnchor="middle" fill={c('core')} fontSize="10">体积砍 75%</text>
          </g>
          {/* Distillation bottom row */}
          <g opacity={o('flow')}>
            <circle cx="56" cy="134" r="30" fill={c('flow')} fillOpacity="0.15" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="56" y="131" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">大模型</text>
            <text x="56" y="146" textAnchor="middle" fill={c('flow')} fontSize="10">老师</text>
            <path d="M88 134 H154" stroke={c('flow')} strokeWidth={w('flow')} className={anim('flow')} strokeDasharray={active === 'flow' ? '6 4' : 'none'} />
            <polygon points="154,134 145,129 145,139" fill={c('flow')} />
            <text x="121" y="124" textAnchor="middle" fill={c('flow')} fontSize="11" fontWeight="700">蒸馏</text>
            <circle cx="186" cy="134" r="24" fill={c('flow')} fillOpacity="0.24" stroke={c('flow')} strokeWidth={w('flow')} />
            <text x="186" y="131" textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">小模型</text>
            <text x="186" y="145" textAnchor="middle" fill={c('flow')} fontSize="10">徒弟</text>
          </g>
          {/* Edge deployment */}
          <g opacity={o('system')}>
            <path d="M224 47 L254 78 M210 134 L254 108" stroke={c('system')} strokeWidth="1.5" strokeDasharray="4 3" />
            <rect x="256" y="34" width="88" height="124" rx="14" fill={c('system')} fillOpacity="0.14" stroke={c('system')} strokeWidth={w('system')} />
            <rect x="286" y="44" width="28" height="4" rx="2" fill={c('system')} />
            <text x="300" y="88" textAnchor="middle" fill={c('system')} fontSize="12" fontWeight="700">端侧口袋</text>
            <text x="300" y="108" textAnchor="middle" fill="var(--text-primary)" fontSize="11">离线可用</text>
            <text x="300" y="126" textAnchor="middle" fill="var(--text-primary)" fontSize="11">毫秒响应</text>
            <circle cx="300" cy="146" r="5" fill="none" stroke={c('system')} strokeWidth="1.5" />
          </g>
        </g>
      );

    default:
      return null;
  }
}
