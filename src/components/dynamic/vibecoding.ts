import type { DisciplineDynamicMap } from './canvasUtils';

export const vibecodingDynamic: DisciplineDynamicMap = {
  // 1. Vibe Coding: Natural Language Intent -> LLM Code Stream -> Live App Preview Loop
  'vc-vibe-coding': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    // Left: Human Director Intent
    drawBox(18, 36, 86, 94, phase === 0 ? accent : rgba(0.55), 'rgba(15,23,42,0.85)', 8);
    drawText('人类导演', 61, 24, phase === 0 ? accent : muted(0.9), 10.5, 700);
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
    drawBox(26, 48, 70, 26, rgba(0.45 + pulse * 0.45), rgba(0.14), 6);
    drawText('"按钮克制点"', 61, 61, '#f8fafc', 9, 600);
    drawText('定义意图', 61, 92, muted(0.95), 9.5, 500);
    drawText('把控品味', 61, 110, accent, 9.5, 600);

    // Center: LLM Generator with streaming code bars
    drawBox(136, 36, 88, 94, phase === 1 ? gold(0.95) : rgba(0.5), 'rgba(15,23,42,0.88)', 8);
    drawText('LLM 代码生成', 180, 24, phase === 1 ? gold(0.95) : muted(0.9), 10.5, 700);
    for (let i = 0; i < 5; i++) {
      const y = 48 + i * 15;
      const frac = ((t * 1.4 + i * 0.23) % 1);
      const barW = 20 + frac * 48;
      ctx.fillStyle = i % 2 === 0 ? rgba(0.55) : gold(0.55);
      ctx.beginPath();
      ctx.roundRect(146, y, barW, 7, 3);
      ctx.fill();
    }

    // Right: Live Preview Card
    drawBox(256, 36, 86, 94, phase === 2 ? emerald(0.95) : rgba(0.5), 'rgba(15,23,42,0.85)', 8);
    drawText('实时成品预览', 299, 24, phase === 2 ? emerald(0.95) : muted(0.9), 10.5, 700);
    // Mini UI mockup morphing smoothly
    const btnW = 36 + Math.sin(t * 2.1) * 8;
    drawBox(266, 48, 66, 42, emerald(0.65), 'rgba(52,211,153,0.1)', 5);
    ctx.fillStyle = emerald(0.85);
    ctx.beginPath();
    ctx.roundRect(299 - btnW / 2, 64, btnW, 14, 7);
    ctx.fill();
    drawText('UI 成型', 299, 71, '#070b14', 8.5, 700);
    drawText('秒级验收', 299, 108, emerald(0.9), 9.5, 600);

    // Forward arrows + glowing packets
    drawArrow(104, 82, 134, 82, accent, 1.8);
    drawArrow(224, 82, 254, 82, gold(0.9), 1.8);
    const p1 = (t * 0.9) % 1;
    drawGlowDot(104 + p1 * 30, 82, 2.8, accent, 9);
    const p2 = (t * 0.9 + 0.45) % 1;
    drawGlowDot(224 + p2 * 30, 82, 2.8, gold(1), 9);

    // Feedback return arc
    ctx.beginPath();
    ctx.moveTo(299, 130);
    ctx.bezierCurveTo(299, 156, 61, 156, 61, 132);
    ctx.strokeStyle = phase === 2 ? emerald(0.85) : muted(0.45);
    ctx.lineWidth = phase === 2 ? 1.8 : 1.2;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    const ret = (t * 0.55) % 1;
    const rx = 299 - ret * 238;
    const ry = 130 + Math.sin(ret * Math.PI) * 20;
    drawGlowDot(rx, ry, 2.6, emerald(1), 8);

    const caption =
      phase === 0
        ? '不再逐行手敲语法，用自然语言直接表达意图'
        : phase === 1
          ? '大模型批量生成前后端代码并实时点亮预览'
          : '看效果口头微调迭代，开发者升维为产品导演';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },

  // 2. Context Engineering: Token Budget Window with Signal vs Noise Filtering
  'vc-context-engineering': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    drawText('有限上下文窗口 (Context Window)', 180, 20, accent, 10.5, 700);

    // Main token budget bar
    drawBox(24, 34, 312, 46, rgba(0.75), 'rgba(15,23,42,0.88)', 8);

    if (phase === 0) {
      // Raw bloated noisy context
      const segments = [
        { w: 46, color: rgba(0.4), label: 'Rules' },
        { w: 72, color: rose(0.45), label: '旧日志噪音' },
        { w: 60, color: rose(0.38), label: '无关文件' },
        { w: 54, color: gold(0.45), label: '代码' },
        { w: 66, color: rose(0.48), label: '重复报错' },
      ];
      let cx = 30;
      segments.forEach((s) => {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.roundRect(cx, 42, s.w - 3, 30, 4);
        ctx.fill();
        drawText(s.label, cx + (s.w - 3) / 2, 57, '#f8fafc', 8.5, 600);
        cx += s.w;
      });
    } else {
      // Engineered crisp high-SNR context
      const segments = [
        { w: 62, color: rgba(0.55), label: '系统 Rules' },
        { w: 96, color: emerald(0.55), label: '核心源码 + Diff' },
        { w: 74, color: gold(0.55), label: '精准报错栈' },
        { w: 66, color: 'rgba(148,163,184,0.14)', label: '呼吸余量' },
      ];
      let cx = 30;
      segments.forEach((s) => {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.roundRect(cx, 42, s.w - 3, 30, 4);
        ctx.fill();
        drawText(s.label, cx + (s.w - 3) / 2, 57, '#f8fafc', 8.5, 600);
        cx += s.w;
      });
    }

    // Bottom: Incoming tokens filtered into signal vs discarded noise
    drawBox(24, 102, 138, 50, rgba(0.45), 'rgba(15,23,42,0.75)', 7);
    drawText('动态装配器', 93, 117, gold(0.95), 9.5, 700);
    drawText('剔除废话 · 留下高信噪比', 93, 136, muted(0.9), 8.5, 500);

    // Output gauge on right
    drawBox(198, 102, 138, 50, phase === 2 ? emerald(0.85) : rgba(0.5), 'rgba(15,23,42,0.75)', 7);
    const snr = phase === 0 ? 0.34 : phase === 1 ? 0.78 : 0.94;
    const animSnr = snr + Math.sin(t * 2.5) * 0.03;
    drawText(`信噪比 SNR ${Math.round(animSnr * 100)}%`, 267, 117, phase === 0 ? rose(0.95) : emerald(0.95), 9.5, 700);
    ctx.fillStyle = 'rgba(148,163,184,0.18)';
    ctx.beginPath();
    ctx.roundRect(212, 130, 110, 10, 5);
    ctx.fill();
    ctx.fillStyle = phase === 0 ? rose(0.85) : emerald(0.9);
    ctx.beginPath();
    ctx.roundRect(212, 130, 110 * animSnr, 10, 5);
    ctx.fill();

    // Animated particle streaming from assembler to window
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.75 + i * 0.33) % 1;
      const py = 102 - f * 22;
      const px = 65 + i * 28;
      drawGlowDot(px, py, 2.5, phase === 0 ? rose(0.9) : emerald(0.95), 8);
    }

    const caption =
      phase === 0
        ? '窗口里堆满无关日志和废话，模型注意力会被瞬间稀释'
        : phase === 1
          ? '精准喂入 Rules、最小源码和报错栈，Token 每一枚都在刀刃上'
          : '上下文信噪比拉满，才是大模型稳定输出高质代码的关键';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },

  // 3. Project Rules & Agent Memory: Layered Injection into Fresh Sessions
  'vc-rules-memory': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    const layers = [
      { y: 32, label: 'Global · 个人审美', color: rgba(0.75) },
      { y: 74, label: 'CLAUDE.md · 仓库规范', color: gold(0.9) },
      { y: 116, label: 'Dir Rules · 模块禁区', color: emerald(0.85) },
    ];

    layers.forEach((l, i) => {
      const hi = phase === 0 || (phase === 1 && Math.floor(t * 1.5) % 3 === i);
      drawBox(22, l.y, 132, 30, hi ? l.color : muted(0.45), 'rgba(15,23,42,0.85)', 6);
      drawText(l.label, 88, l.y + 15, '#f8fafc', 9.5, 600);

      // Flow line into session
      ctx.beginPath();
      ctx.moveTo(154, l.y + 15);
      ctx.bezierCurveTo(186, l.y + 15, 192, 89, 218, 89);
      ctx.strokeStyle = l.color;
      ctx.lineWidth = hi ? 1.9 : 1.1;
      ctx.stroke();

      const p = (t * 0.8 + i * 0.31) % 1;
      const px = 154 + p * 64;
      const py = l.y + 15 + (89 - (l.y + 15)) * (p * p * (3 - 2 * p));
      drawGlowDot(px, py, 2.5, l.color, 8);
    });

    // Right: Fresh Session Box
    drawBox(220, 32, 118, 114, phase === 2 ? emerald(0.95) : accent, 'rgba(15,23,42,0.9)', 9);
    const sessNum = Math.floor(t * 0.4) % 9 + 1;
    drawText(`新会话 #${sessNum}`, 279, 50, accent, 10.5, 700);
    drawText('✓ 自动加载技术栈', 279, 76, '#f1f5f9', 9, 500);
    drawText('✓ 遵守团队命名法', 279, 96, '#f1f5f9', 9, 500);
    drawText('✓ 规避历史踩坑点', 279, 116, emerald(0.95), 9, 600);
    drawArrow(208, 89, 219, 89, accent, 1.8);

    const caption =
      phase === 0
        ? '把隐性规范写成三层规则文件，随 Git 仓库一起演进'
        : phase === 1
          ? '每次开启新对话自动注入 System Prompt，彻底告别失忆'
          : '踩过一次坑就沉淀一条规则，变成全团队共享的工程复利';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },

  // 4. Spec-Driven Development: Chaotic Divergence vs Spec Convergence
  'vc-spec-driven': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    // Top lane: Vague Prompt -> Chaotic Fan-out
    drawBox(20, 26, 74, 34, rose(0.75), 'rgba(244,63,94,0.12)', 6);
    drawText('模糊一句话', 57, 43, '#fda4af', 9.5, 700);

    const divergeYs = [22, 43, 64];
    divergeYs.forEach((dy, idx) => {
      const wobble = Math.sin(t * 3 + idx * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(94, 43);
      ctx.quadraticCurveTo(180, dy + wobble, 268, dy + wobble);
      ctx.strokeStyle = phase === 0 ? rose(0.85) : rose(0.3);
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (phase === 0) {
        const f = (t * 0.7 + idx * 0.25) % 1;
        drawGlowDot(94 + f * 174, 43 + (dy + wobble - 43) * f, 2.3, rose(0.95), 7);
      }
    });
    drawText('乱猜发散 ✗', 306, 43, phase === 0 ? rose(0.95) : muted(0.6), 9.5, 700);

    // Bottom lane: Crisp Spec -> Convergent Code + Tests
    drawBox(20, 92, 74, 54, phase >= 1 ? accent : rgba(0.6), 'rgba(15,23,42,0.88)', 7);
    drawText('Spec 规格书', 57, 108, accent, 9.5, 700);
    drawText('接口 / 状态', 57, 124, '#f1f5f9', 8.5, 500);
    drawText('边界 / 验收', 57, 137, gold(0.9), 8.5, 500);

    drawBox(148, 88, 74, 26, phase >= 1 ? emerald(0.85) : rgba(0.45), 'rgba(52,211,153,0.12)', 6);
    drawText('精准实现', 185, 101, '#f8fafc', 9.5, 600);
    drawBox(148, 122, 74, 26, phase >= 1 ? gold(0.85) : rgba(0.45), 'rgba(251,191,36,0.12)', 6);
    drawText('验收测试', 185, 135, '#f8fafc', 9.5, 600);

    // Converging lines to target
    ctx.beginPath();
    ctx.moveTo(94, 112);
    ctx.lineTo(148, 101);
    ctx.moveTo(94, 126);
    ctx.lineTo(148, 135);
    ctx.moveTo(222, 101);
    ctx.lineTo(270, 118);
    ctx.moveTo(222, 135);
    ctx.lineTo(270, 118);
    ctx.strokeStyle = phase >= 1 ? emerald(0.85) : muted(0.4);
    ctx.lineWidth = 1.7;
    ctx.stroke();

    const f1 = (t * 0.85) % 1;
    drawGlowDot(94 + f1 * 54, 112 - f1 * 11, 2.5, accent, 8);
    drawGlowDot(94 + f1 * 54, 126 + f1 * 9, 2.5, gold(1), 8);
    const f2 = (t * 0.85 + 0.5) % 1;
    drawGlowDot(222 + f2 * 48, 101 + f2 * 17, 2.5, emerald(1), 8);
    drawGlowDot(222 + f2 * 48, 135 - f2 * 17, 2.5, emerald(1), 8);

    drawBox(272, 98, 68, 40, phase === 2 ? emerald(1) : rgba(0.55), 'rgba(52,211,153,0.18)', 8);
    drawText('一次对齐', 306, 114, emerald(0.95), 10, 700);
    drawText('PASS ✓', 306, 129, '#f8fafc', 9, 700);

    const caption =
      phase === 0
        ? '只给模糊一句话，AI 会脑补出十种偏离预期的实现'
        : phase === 1
          ? '先写清数据结构、状态机与验收红线，实现与测试双路齐发'
          : 'Spec 成为唯一真相源，改需求先改规格书再同步生成';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },

  // 5. Agentic Loop: Orbiting Plan -> Act -> Observe -> Fix Until Green
  'vc-agentic-loop': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    const cx = 180;
    const cy = 88;
    const rx = 104;
    const ry = 54;

    // Orbit ring
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(0.35);
    ctx.lineWidth = 2;
    ctx.stroke();

    const nodes = [
      { ang: -Math.PI / 2, title: 'Plan 规划', sub: '拆解步骤', color: accent },
      { ang: 0, title: 'Act 改码', sub: '调工具执行', color: gold(0.95) },
      { ang: Math.PI / 2, title: 'Observe 观察', sub: '读取真实报错', color: rose(0.95) },
      { ang: Math.PI, title: 'Fix 自愈', sub: '定位根因修正', color: emerald(0.95) },
    ];

    const orbitAng = (t * 1.45 - Math.PI / 2) % (Math.PI * 2);

    nodes.forEach((n) => {
      const nx = cx + Math.cos(n.ang) * rx;
      const ny = cy + Math.sin(n.ang) * ry;
      drawBox(nx - 42, ny - 18, 84, 36, n.color, 'rgba(7,11,20,0.92)', 7);
      drawText(n.title, nx, ny - 5, n.color, 9.5, 700);
      drawText(n.sub, nx, ny + 9, muted(0.9), 8.2, 500);
    });

    // Center status badge: cycles Red Error -> Green Pass
    const cycle = (t * 0.45) % 1;
    const passed = phase === 2 || cycle > 0.65;
    drawBox(cx - 44, cy - 19, 88, 38, passed ? emerald(0.95) : rose(0.9), passed ? 'rgba(52,211,153,0.16)' : 'rgba(244,63,94,0.16)', 9);
    drawText(passed ? 'TESTS PASS ✓' : 'ERR → RETRY', cx, cy - 3, passed ? emerald(1) : rose(1), 9.5, 700);
    drawText(passed ? '自治交付' : '自动回环修复', cx, cy + 10, '#f8fafc', 8.2, 500);

    // Orbiting energy dot
    const dotX = cx + Math.cos(orbitAng) * rx;
    const dotY = cy + Math.sin(orbitAng) * ry;
    drawGlowDot(dotX, dotY, 4, passed ? emerald(1) : gold(1), 14);

    const caption =
      phase === 0
        ? '给大模型接上读写文件与终端工具，打破一问一答开环'
        : phase === 1
          ? '把真实编译与测试报错喂回下一轮，驱动 Agent 自主纠错'
          : '持续感知-行动-修正，直到自动化测试亮起绿灯才交卷';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },

  // 6. MCP Protocol: M x N Spaghetti vs M + N Unified Type-C Hub
  'vc-mcp-protocol': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    const clients = ['IDE Agent', 'CLI 代理', '桌面助手'];
    const tools = ['GitHub', 'Postgres', 'Browser'];
    const ys = [42, 86, 130];

    clients.forEach((c, i) => {
      drawBox(18, ys[i] - 14, 72, 28, rgba(0.8), 'rgba(15,23,42,0.88)', 6);
      drawText(c, 54, ys[i], '#f8fafc', 9.5, 600);
    });

    tools.forEach((tool, i) => {
      drawBox(270, ys[i] - 14, 72, 28, emerald(0.8), 'rgba(15,23,42,0.88)', 6);
      drawText(tool, 306, ys[i], '#f8fafc', 9.5, 600);
    });

    if (phase === 0) {
      // M x N chaotic mesh
      ys.forEach((y1, i) => {
        ys.forEach((y2, j) => {
          ctx.beginPath();
          ctx.moveTo(90, y1);
          ctx.lineTo(270, y2);
          ctx.strokeStyle = rose(0.32 + 0.15 * Math.sin(t * 3 + i + j));
          ctx.lineWidth = 1.1;
          ctx.stroke();
        });
      });
      drawBox(138, 70, 84, 32, rose(0.9), 'rgba(7,11,20,0.92)', 8);
      drawText('M × N 胶水', 180, 86, rose(1), 10, 700);
    } else {
      // Unified MCP Type-C Hub
      ys.forEach((y, i) => {
        ctx.beginPath();
        ctx.moveTo(90, y);
        ctx.lineTo(146, 86);
        ctx.moveTo(214, 86);
        ctx.lineTo(270, y);
        ctx.strokeStyle = i === 1 ? accent : rgba(0.65);
        ctx.lineWidth = 1.7;
        ctx.stroke();

        const f = (t * 0.85 + i * 0.3) % 1;
        drawGlowDot(90 + f * 56, y + (86 - y) * f, 2.5, accent, 8);
        const f2 = (t * 0.85 + i * 0.3 + 0.5) % 1;
        drawGlowDot(214 + f2 * 56, 86 + (y - 86) * f2, 2.5, emerald(1), 8);
      });

      drawBox(146, 56, 68, 60, gold(0.95), 'rgba(15,23,42,0.95)', 10);
      drawText('MCP', 180, 78, gold(1), 12.5, 800);
      drawText('Type-C 总线', 180, 97, '#f8fafc', 8.8, 600);
    }

    const caption =
      phase === 0
        ? '没有统一标准时，M 个客户端连 N 个工具需维护 M×N 套私有胶水'
        : phase === 1
          ? 'MCP 统一工具发现与调用协议，瞬间降维成 M+N 即插即用'
          : '模型无缝接管数据库与浏览器，同时必须配合最小权限沙箱';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },

  // 7. Agent Skills & Progressive Disclosure: 3-Tier On-Demand Unfolding
  'vc-skills-progressive': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    // L1: Tiny Metadata Index (always loaded)
    drawBox(18, 34, 88, 108, accent, 'rgba(15,23,42,0.88)', 8);
    drawText('L1 轻量目录', 62, 22, accent, 10, 700);
    const items = ['deploy-cf', 'web-perf', 'db-migrate', 'ui-audit'];
    const activeIdx = Math.floor(t * 0.6) % items.length;
    items.forEach((name, i) => {
      const y = 48 + i * 22;
      const selected = i === activeIdx;
      drawBox(26, y, 72, 17, selected ? gold(0.95) : muted(0.35), selected ? 'rgba(251,191,36,0.18)' : 'rgba(15,23,42,0.5)', 4);
      drawText(name, 62, y + 8.5, selected ? gold(1) : muted(0.85), 8.5, selected ? 700 : 500);
    });

    // L2: Unfolded SKILL.md
    const l2Open = phase >= 1;
    ctx.save();
    ctx.globalAlpha = l2Open ? 1 : 0.35;
    drawArrow(106, 86, 134, 86, gold(0.9), 1.8);
    if (l2Open) {
      const p = (t * 0.9) % 1;
      drawGlowDot(106 + p * 28, 86, 2.6, gold(1), 8);
    }
    drawBox(136, 34, 92, 108, gold(0.9), 'rgba(15,23,42,0.88)', 8);
    drawText('L2 SKILL.md', 182, 22, gold(0.95), 10, 700);
    drawText(items[activeIdx], 182, 54, gold(1), 9.5, 700);
    drawText('• 执行步骤 SOP', 182, 76, '#f1f5f9', 8.5, 500);
    drawText('• 最佳实践清单', 182, 96, '#f1f5f9', 8.5, 500);
    drawText('• 禁区与回滚', 182, 116, '#f1f5f9', 8.5, 500);
    ctx.restore();

    // L3: Scripts & References
    const l3Open = phase === 2;
    ctx.save();
    ctx.globalAlpha = l3Open ? 1 : 0.32;
    drawArrow(228, 86, 254, 86, emerald(0.9), 1.8);
    if (l3Open) {
      const p = (t * 0.9 + 0.4) % 1;
      drawGlowDot(228 + p * 26, 86, 2.6, emerald(1), 8);
    }
    drawBox(256, 34, 86, 108, emerald(0.9), 'rgba(15,23,42,0.88)', 8);
    drawText('L3 脚本/手册', 299, 22, emerald(0.95), 10, 700);
    drawBox(266, 52, 66, 32, emerald(0.7), 'rgba(52,211,153,0.14)', 5);
    drawText('check.py', 299, 68, '#f8fafc', 9, 600);
    drawBox(266, 94, 66, 32, rgba(0.7), 'rgba(56,189,248,0.12)', 5);
    drawText('ref.md', 299, 110, '#f8fafc', 9, 600);
    ctx.restore();

    const caption =
      phase === 0
        ? '平时只在窗口常驻极短的目录摘要，省下 95% 上下文空间'
        : phase === 1
          ? '任务命中关键词时，瞬间按需展开对应的 SKILL.md 完整剧本'
          : '深入执行时再调用配套脚本与参考表，兼顾高信噪比与专家能力';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },

  // 8. Verification Harness: 4 Security Gates Intercepting Bugs & Passing Clean Code
  'vc-harness-eval': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    const gates = [
      { x: 108, label: 'Type' },
      { x: 158, label: 'Lint' },
      { x: 208, label: 'Test' },
      { x: 258, label: 'UI' },
    ];

    // Left: AI Patch source
    drawBox(16, 56, 60, 56, accent, 'rgba(15,23,42,0.9)', 8);
    drawText('AI 补丁', 46, 79, accent, 10, 700);
    drawText('待验真', 46, 96, muted(0.9), 8.5, 500);

    // Right: Ship target
    drawBox(294, 56, 52, 56, emerald(0.9), 'rgba(52,211,153,0.14)', 8);
    drawText('PASS', 320, 79, emerald(1), 10.5, 800);
    drawText('合入', 320, 96, '#f8fafc', 8.8, 600);

    // Track line
    ctx.beginPath();
    ctx.moveTo(76, 84);
    ctx.lineTo(294, 84);
    ctx.strokeStyle = rgba(0.35);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Moving patch packet
    const prog = (t * 0.55) % 1;
    const isBuggy = phase === 1 && Math.floor(t * 0.55) % 2 === 0;
    const maxPx = isBuggy ? 208 : 294;
    const px = 76 + prog * (maxPx - 76);

    gates.forEach((g, idx) => {
      const reached = px >= g.x;
      const blockedHere = isBuggy && idx === 2 && prog > 0.82;
      const color = blockedHere ? rose(1) : reached ? emerald(0.95) : rgba(0.55);
      drawBox(g.x - 18, 42, 36, 84, color, blockedHere ? 'rgba(244,63,94,0.18)' : 'rgba(15,23,42,0.88)', 6);
      drawText(g.label, g.x, 56, color, 9.5, 700);
      drawText(blockedHere ? '✗' : reached ? '✓' : '·', g.x, 110, color, 11, 700);
    });

    // Bounce-back arc for failed patch
    if (isBuggy) {
      ctx.beginPath();
      ctx.moveTo(208, 126);
      ctx.bezierCurveTo(208, 154, 46, 154, 46, 114);
      ctx.strokeStyle = rose(0.85);
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      drawText('报错弹回重修', 128, 146, rose(0.95), 9, 600);
    }

    drawGlowDot(px, 84, 4, isBuggy ? rose(1) : gold(1), 12);

    const caption =
      phase === 0
        ? '不轻信 AI 口头说修好了，代码落地必须连过四道自动化闸门'
        : phase === 1
          ? '任一检查亮红灯立刻拦截并回传精准报错，逼迫 Agent 返工'
          : '强验证 Harness 把概率抽卡锁进确定性工程护栏，全绿才放行';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },

  // 9. Multi-Agent & Worktree Swarm: Fan-out Parallel Subagents -> Merge
  'vc-multi-agent-swarm': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    // Coordinator
    drawBox(16, 60, 72, 56, accent, 'rgba(15,23,42,0.9)', 8);
    drawText('主控 Agent', 52, 82, accent, 9.5, 700);
    drawText('拆包调度', 52, 99, muted(0.9), 8.5, 500);

    const lanes = [
      { y: 38, name: 'Worktree A · UI', color: rgba(0.9) },
      { y: 88, name: 'Worktree B · API', color: gold(0.95) },
      { y: 138, name: 'Worktree C · Test', color: emerald(0.95) },
    ];

    lanes.forEach((l, i) => {
      // Fan-out curve
      ctx.beginPath();
      ctx.moveTo(88, 88);
      ctx.bezierCurveTo(112, 88, 112, l.y, 134, l.y);
      ctx.strokeStyle = l.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Fan-in curve
      ctx.beginPath();
      ctx.moveTo(234, l.y);
      ctx.bezierCurveTo(256, l.y, 256, 88, 276, 88);
      ctx.strokeStyle = phase === 2 ? emerald(0.9) : muted(0.45);
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Subagent box + progress bar
      drawBox(134, l.y - 16, 100, 32, l.color, 'rgba(15,23,42,0.9)', 6);
      drawText(l.name, 184, l.y - 4, '#f8fafc', 8.8, 600);
      const prog = ((t * (0.45 + i * 0.12) + i * 0.3) % 1);
      ctx.fillStyle = 'rgba(148,163,184,0.18)';
      ctx.beginPath();
      ctx.roundRect(144, l.y + 5, 80, 5, 2.5);
      ctx.fill();
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.roundRect(144, l.y + 5, 80 * prog, 5, 2.5);
      ctx.fill();

      // Glowing packets
      const f1 = (t * 0.8 + i * 0.28) % 1;
      drawGlowDot(88 + f1 * 46, 88 + (l.y - 88) * f1, 2.4, l.color, 7);
      if (phase >= 1) {
        const f2 = (t * 0.8 + i * 0.28 + 0.5) % 1;
        drawGlowDot(234 + f2 * 42, l.y + (88 - l.y) * f2, 2.4, emerald(1), 7);
      }
    });

    // Merge Target
    drawBox(276, 60, 68, 56, phase === 2 ? emerald(1) : rgba(0.6), 'rgba(52,211,153,0.14)', 8);
    drawText('评审合并', 310, 82, emerald(0.95), 9.8, 700);
    drawText('main 分支', 310, 99, '#f8fafc', 8.5, 500);

    const caption =
      phase === 0
        ? '主控先把复杂任务按清晰接口边界拆成互不冲突的切片'
        : phase === 1
          ? '多个子代理在独立 Git Worktree 与干净上下文中并行狂飙'
          : '干完统一评审合入主干，单人也能调度一支工程小队';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },

  // 10. Context Rot & Compaction: U-Shaped Attention Decay & /compact Distillation
  'vc-context-rot': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    // Chart area: x 30..330, y 32..140
    drawBox(26, 28, 308, 114, rgba(0.4), 'rgba(15,23,42,0.82)', 8);
    drawText('注意力召回曲线 (Attention Recall)', 180, 18, accent, 10, 700);

    const isCompact = phase === 2;
    const rotLevel = phase === 0 ? 0.45 + 0.35 * Math.sin(t * 1.4) : phase === 1 ? 0.88 : 0.08;

    // Draw U-shaped Lost-in-the-Middle curve
    ctx.beginPath();
    for (let x = 38; x <= 322; x += 4) {
      const u = (x - 38) / 284; // 0..1
      // U-shape dips in the middle when rotLevel is high
      const dip = Math.sin(u * Math.PI) * 70 * rotLevel;
      const noise = isCompact ? 0 : Math.sin(x * 0.35 + t * 5) * 4 * rotLevel;
      const y = 48 + dip + noise;
      if (x === 38) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = isCompact ? emerald(0.95) : rose(0.9);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Labels for start / middle / end
    drawText('开局指令', 64, 130, muted(0.85), 8.5, 600);
    drawText(isCompact ? '/compact 蒸馏后全域锐利' : '中段噪音淹没 · 遗忘塌陷', 180, 130, isCompact ? emerald(0.95) : rose(0.95), 9, 700);
    drawText('最新提问', 296, 130, muted(0.85), 8.5, 600);

    // Floating red noise dots in middle during rot
    if (!isCompact) {
      for (let i = 0; i < 6; i++) {
        const nx = 112 + i * 26 + Math.sin(t * 2 + i) * 6;
        const ny = 74 + Math.cos(t * 2.5 + i * 1.3) * 18;
        drawGlowDot(nx, ny, 2.5, rose(0.85), 7);
      }
    } else {
      // Crisp emerald scan dot
      const sx = 38 + ((t * 140) % 284);
      drawGlowDot(sx, 50, 3.2, emerald(1), 10);
      drawBox(134, 68, 92, 26, gold(0.95), 'rgba(251,191,36,0.16)', 13);
      drawText('/compact 满血', 180, 81, gold(1), 9.5, 700);
    }

    const caption =
      phase === 0
        ? '对话拉长后过时代码与报错堆积，模型注意力在中间段剧烈塌陷'
        : phase === 1
          ? '矛盾历史诱发死循环改错，并非模型退化而是上下文已腐烂'
          : '执行 /compact 提纯摘要或提交后重开会话，智商瞬间满血恢复';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },

  // 11. AI Slop & Comprehension Debt: Diverging Output vs Human Understanding
  'vc-ai-slop-debt': (dc) => {
    const { ctx, t, phase, accent, gold, rose, emerald, muted, drawText, drawGlowDot } = dc;

    // Axes
    ctx.strokeStyle = muted(0.5);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(34, 24);
    ctx.lineTo(34, 148);
    ctx.lineTo(334, 148);
    ctx.stroke();

    const scanU = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(t * 0.9));

    // Shaded debt chasm between curves
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const x = 38 + u * 288;
      const yAi = 138 - Math.pow(u, 1.55) * 104;
      if (i === 0) ctx.moveTo(x, yAi);
      else ctx.lineTo(x, yAi);
    }
    for (let i = 40; i >= 0; i--) {
      const u = i / 40;
      const x = 38 + u * 288;
      const yHuman = phase === 2 ? 138 - u * 78 : 138 - u * 26 + u * u * 10;
      ctx.lineTo(x, yHuman);
    }
    ctx.closePath();
    ctx.fillStyle = phase === 2 ? emerald(0.14) : rose(0.18);
    ctx.fill();

    // AI Output Curve
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const x = 38 + u * 288;
      const y = 138 - Math.pow(u, 1.55) * 104;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Human Comprehension Curve
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const x = 38 + u * 288;
      const y = phase === 2 ? 138 - u * 78 : 138 - u * 26 + u * u * 10;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = phase === 2 ? emerald(0.95) : gold(0.95);
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving measurement bar
    const mx = 38 + scanU * 288;
    const myAi = 138 - Math.pow(scanU, 1.55) * 104;
    const myHu = phase === 2 ? 138 - scanU * 78 : 138 - scanU * 26 + scanU * scanU * 10;
    ctx.beginPath();
    ctx.moveTo(mx, myAi);
    ctx.lineTo(mx, myHu);
    ctx.strokeStyle = phase === 2 ? emerald(0.9) : rose(0.95);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    drawGlowDot(mx, myAi, 3, accent, 8);
    drawGlowDot(mx, myHu, 3, phase === 2 ? emerald(1) : gold(1), 8);

    drawText('AI 生成代码量 ↑↑', 268, 32, accent, 9.5, 700);
    drawText(phase === 2 ? '小步审查 + 重构拉齐理解' : '理解赤字裂谷 (AI Slop)', 210, 86, phase === 2 ? emerald(0.95) : rose(0.95), 9.5, 700);
    drawText('人类心智理解度', 274, 134, phase === 2 ? emerald(0.9) : gold(0.95), 9.5, 600);

    const caption =
      phase === 0
        ? 'AI 写代码近乎零成本，但人类读懂与维护代码的速度有天然上限'
        : phase === 1
          ? '无人审阅的补丁越叠越厚，裂谷扩大成谁都不敢动的屎山'
          : '死守模块边界、小步 Diff 审查并定期减法重构，稳稳拉齐掌控权';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },

  // 12. Natural Language as New Compiler: 5-Tier Computing Abstraction Ladder
  'vc-english-compiler': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    const steps = [
      { label: '01 机器码', x: 24, y: 126, w: 68, color: muted(0.6) },
      { label: '汇编 ASM', x: 74, y: 102, w: 72, color: muted(0.75) },
      { label: 'C / Python', x: 126, y: 78, w: 76, color: rgba(0.85) },
      { label: '框架 / 云原生', x: 180, y: 54, w: 84, color: gold(0.9) },
      { label: '自然语言 + Spec', x: 232, y: 24, w: 108, color: emerald(1) },
    ];

    // Rising step ladder
    steps.forEach((s, idx) => {
      const isTop = idx === 4;
      const hi = isTop ? phase >= 1 : phase === 0 || idx === 2;
      drawBox(
        s.x,
        s.y,
        s.w,
        22,
        hi ? s.color : muted(0.35),
        isTop ? 'rgba(52,211,153,0.18)' : 'rgba(15,23,42,0.88)',
        5
      );
      drawText(s.label, s.x + s.w / 2, s.y + 11, isTop ? emerald(1) : '#f8fafc', isTop ? 9.5 : 8.8, isTop ? 700 : 600);
    });

    // Glowing elevator pulse climbing the abstraction ladder
    const climb = (t * 0.45) % 1;
    const idxF = climb * 4;
    const i0 = Math.min(3, Math.floor(idxF));
    const frac = idxF - i0;
    const px = steps[i0].x + steps[i0].w / 2 + (steps[i0 + 1].x + steps[i0 + 1].w / 2 - (steps[i0].x + steps[i0].w / 2)) * frac;
    const py = steps[i0].y + 11 + (steps[i0 + 1].y - steps[i0].y) * frac;
    drawGlowDot(px, py, 3.6, emerald(1), 12);

    // Downward compilation beam from Natural Language to Machine Code
    if (phase >= 1) {
      ctx.beginPath();
      ctx.moveTo(286, 46);
      ctx.bezierCurveTo(324, 96, 170, 146, 94, 137);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      const bf = (t * 0.7) % 1;
      const bx = 286 - bf * 192;
      const by = 46 + bf * 91 + Math.sin(bf * Math.PI) * 28;
      drawGlowDot(bx, by, 2.8, gold(1), 9);
      drawText('LLM 概率编译', 268, 128, gold(0.95), 9.2, 700);
    }

    const caption =
      phase === 0
        ? '七十年计算机史，就是人类不断抬高编程抽象层的跃迁史'
        : phase === 1
          ? '大模型成为新一代概率编译器，把结构化意图直接编成软件'
          : '语法记忆不再稀缺，清晰拆解与表达复杂问题才是新编程语言';
    drawText(caption, 180, 175, muted(0.95), 10.5, 500);
  },
};
