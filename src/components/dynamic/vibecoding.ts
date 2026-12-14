import type { DisciplineDynamicMap } from './canvasUtils';

const BG = 'rgba(15,23,42,0.88)';
const bezier = (
  ctx: CanvasRenderingContext2D,
  pts: [number, number, number, number, number, number, number, number],
  stroke: string,
  width = 1.5,
  dash?: number[],
) => {
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  ctx.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
  if (dash) ctx.setLineDash([]);
};

export const vibecodingDynamic: DisciplineDynamicMap = {
  'vc-vibe-coding': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, bar, caption, pick } = dc;
    drawBox(18, 36, 86, 94, phase === 0 ? accent : rgba(0.55), BG, 8);
    drawText('人类导演', 61, 24, phase === 0 ? accent : muted(0.9), 10.5, 700);
    drawBox(26, 48, 70, 26, rgba(0.45 + (0.5 + 0.5 * Math.sin(t * 3.2)) * 0.45), rgba(0.14), 6);
    drawText('"按钮克制点"', 61, 61, '#f8fafc', 9, 600);
    drawText('定义意图', 61, 92, muted(0.95), 9.5, 500);
    drawText('把控品味', 61, 110, accent, 9.5, 600);
    drawBox(136, 36, 88, 94, phase === 1 ? gold(0.95) : rgba(0.5), BG, 8);
    drawText('LLM 代码生成', 180, 24, phase === 1 ? gold(0.95) : muted(0.9), 10.5, 700);
    for (let i = 0; i < 5; i++) bar(146, 48 + i * 15, 20 + ((t * 1.4 + i * 0.23) % 1) * 48, 7, i % 2 === 0 ? rgba(0.55) : gold(0.55), 3);
    drawBox(256, 36, 86, 94, phase === 2 ? emerald(0.95) : rgba(0.5), BG, 8);
    drawText('实时成品预览', 299, 24, phase === 2 ? emerald(0.95) : muted(0.9), 10.5, 700);
    const btnW = 36 + Math.sin(t * 2.1) * 8;
    drawBox(266, 48, 66, 42, emerald(0.65), 'rgba(52,211,153,0.1)', 5);
    bar(299 - btnW / 2, 64, btnW, 14, emerald(0.85), 7);
    drawText('UI 成型', 299, 71, '#070b14', 8.5, 700);
    drawText('秒级验收', 299, 108, emerald(0.9), 9.5, 600);
    drawArrow(104, 82, 134, 82, accent, 1.8);
    drawArrow(224, 82, 254, 82, gold(0.9), 1.8);
    drawGlowDot(104 + ((t * 0.9) % 1) * 30, 82, 2.8, accent);
    drawGlowDot(224 + ((t * 0.9 + 0.45) % 1) * 30, 82, 2.8, gold(1));
    bezier(ctx, [299, 130, 299, 156, 61, 156, 61, 132], phase === 2 ? emerald(0.85) : muted(0.45), phase === 2 ? 1.8 : 1.2, [4, 3]);
    const ret = (t * 0.55) % 1;
    drawGlowDot(299 - ret * 238, 130 + Math.sin(ret * Math.PI) * 20, 2.6, emerald(1));
    caption(pick('不再逐行手敲语法，用自然语言直接表达意图', '大模型批量生成前后端代码并实时点亮预览', '看效果口头微调迭代，开发者升维为产品导演'), muted(0.95), 175);
  },

  'vc-context-engineering': (dc) => {
    const { t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, bar, caption, pick } = dc;
    drawText('有限上下文窗口 (Context Window)', 180, 20, accent, 10.5, 700);
    drawBox(24, 34, 312, 46, rgba(0.75), BG, 8);
    const segs: [number, string, string][] = phase === 0
      ? [[46, rgba(0.4), 'Rules'], [72, rose(0.45), '旧日志噪音'], [60, rose(0.38), '无关文件'], [54, gold(0.45), '代码'], [66, rose(0.48), '重复报错']]
      : [[62, rgba(0.55), '系统 Rules'], [96, emerald(0.55), '核心源码 + Diff'], [74, gold(0.55), '精准报错栈'], [66, 'rgba(148,163,184,0.14)', '呼吸余量']];
    let cx = 30;
    for (const [w, color, label] of segs) {
      bar(cx, 42, w - 3, 30, color, 4);
      drawText(label, cx + (w - 3) / 2, 57, '#f8fafc', 8.5, 600);
      cx += w;
    }
    drawBox(24, 102, 138, 50, rgba(0.45), 'rgba(15,23,42,0.75)', 7);
    drawText('动态装配器', 93, 117, gold(0.95), 9.5, 700);
    drawText('剔除废话 · 留下高信噪比', 93, 136, muted(0.9), 8.5, 500);
    drawBox(198, 102, 138, 50, phase === 2 ? emerald(0.85) : rgba(0.5), 'rgba(15,23,42,0.75)', 7);
    const animSnr = pick(0.34, 0.78, 0.94) + Math.sin(t * 2.5) * 0.03;
    drawText(`信噪比 SNR ${Math.round(animSnr * 100)}%`, 267, 117, phase === 0 ? rose(0.95) : emerald(0.95), 9.5, 700);
    bar(212, 130, 110, 10, 'rgba(148,163,184,0.18)', 5);
    bar(212, 130, 110 * animSnr, 10, phase === 0 ? rose(0.85) : emerald(0.9), 5);
    for (let i = 0; i < 3; i++) drawGlowDot(65 + i * 28, 102 - ((t * 0.75 + i * 0.33) % 1) * 22, 2.5, phase === 0 ? rose(0.9) : emerald(0.95));
    caption(pick('窗口里堆满无关日志和废话，模型注意力会被瞬间稀释', '精准喂入 Rules、最小源码和报错栈，Token 每一枚都在刀刃上', '上下文信噪比拉满，才是大模型稳定输出高质代码的关键'), muted(0.95), 175);
  },

  'vc-rules-memory': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick } = dc;
    const layers: [number, string, string][] = [[32, 'Global · 个人审美', rgba(0.75)], [74, 'CLAUDE.md · 仓库规范', gold(0.9)], [116, 'Dir Rules · 模块禁区', emerald(0.85)]];
    layers.forEach(([y, label, color], i) => {
      const hi = phase === 0 || (phase === 1 && Math.floor(t * 1.5) % 3 === i);
      drawBox(22, y, 132, 30, hi ? color : muted(0.45), BG, 6);
      drawText(label, 88, y + 15, '#f8fafc', 9.5, 600);
      bezier(ctx, [154, y + 15, 186, y + 15, 192, 89, 218, 89], color, hi ? 1.9 : 1.1);
      const p = (t * 0.8 + i * 0.31) % 1;
      drawGlowDot(154 + p * 64, y + 15 + (89 - (y + 15)) * (p * p * (3 - 2 * p)), 2.5, color);
    });
    drawBox(220, 32, 118, 114, phase === 2 ? emerald(0.95) : accent, BG, 9);
    drawText(`新会话 #${(Math.floor(t * 0.4) % 9) + 1}`, 279, 50, accent, 10.5, 700);
    drawText('✓ 自动加载技术栈', 279, 76, '#f1f5f9', 9, 500);
    drawText('✓ 遵守团队命名法', 279, 96, '#f1f5f9', 9, 500);
    drawText('✓ 规避历史踩坑点', 279, 116, emerald(0.95), 9, 600);
    drawArrow(208, 89, 219, 89, accent, 1.8);
    caption(pick('把隐性规范写成三层规则文件，随 Git 仓库一起演进', '每次开启新对话自动注入 System Prompt，彻底告别失忆', '踩过一次坑就沉淀一条规则，变成全团队共享的工程复利'), muted(0.95), 175);
  },

  'vc-spec-driven': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, caption, pick } = dc;
    drawBox(20, 26, 74, 34, rose(0.75), 'rgba(244,63,94,0.12)', 6);
    drawText('模糊一句话', 57, 43, '#fda4af', 9.5, 700);
    const divergeYs = [22, 43, 64];
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    divergeYs.forEach((dy, idx) => {
      const y = dy + Math.sin(t * 3 + idx * 1.7) * 5;
      ctx.moveTo(94, 43);
      ctx.quadraticCurveTo(180, y, 268, y);
    });
    ctx.strokeStyle = phase === 0 ? rose(0.85) : rose(0.3);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
    if (phase === 0) {
      divergeYs.forEach((dy, idx) => {
        const y = dy + Math.sin(t * 3 + idx * 1.7) * 5;
        const f = (t * 0.7 + idx * 0.25) % 1;
        drawGlowDot(94 + f * 174, 43 + (y - 43) * f, 2.3, rose(0.95));
      });
    }
    drawText('乱猜发散 ✗', 306, 43, phase === 0 ? rose(0.95) : muted(0.6), 9.5, 700);
    drawBox(20, 92, 74, 54, phase >= 1 ? accent : rgba(0.6), BG, 7);
    drawText('Spec 规格书', 57, 108, accent, 9.5, 700);
    drawText('接口 / 状态', 57, 124, '#f1f5f9', 8.5, 500);
    drawText('边界 / 验收', 57, 137, gold(0.9), 8.5, 500);
    drawBox(148, 88, 74, 26, phase >= 1 ? emerald(0.85) : rgba(0.45), 'rgba(52,211,153,0.12)', 6);
    drawText('精准实现', 185, 101, '#f8fafc', 9.5, 600);
    drawBox(148, 122, 74, 26, phase >= 1 ? gold(0.85) : rgba(0.45), 'rgba(251,191,36,0.12)', 6);
    drawText('验收测试', 185, 135, '#f8fafc', 9.5, 600);
    ctx.beginPath();
    ctx.moveTo(94, 112); ctx.lineTo(148, 101);
    ctx.moveTo(94, 126); ctx.lineTo(148, 135);
    ctx.moveTo(222, 101); ctx.lineTo(270, 118);
    ctx.moveTo(222, 135); ctx.lineTo(270, 118);
    ctx.strokeStyle = phase >= 1 ? emerald(0.85) : muted(0.4);
    ctx.lineWidth = 1.7;
    ctx.stroke();
    const f1 = (t * 0.85) % 1, f2 = (t * 0.85 + 0.5) % 1;
    drawGlowDot(94 + f1 * 54, 112 - f1 * 11, 2.5, accent);
    drawGlowDot(94 + f1 * 54, 126 + f1 * 9, 2.5, gold(1));
    drawGlowDot(222 + f2 * 48, 101 + f2 * 17, 2.5, emerald(1));
    drawGlowDot(222 + f2 * 48, 135 - f2 * 17, 2.5, emerald(1));
    drawBox(272, 98, 68, 40, phase === 2 ? emerald(1) : rgba(0.55), 'rgba(52,211,153,0.18)', 8);
    drawText('一次对齐', 306, 114, emerald(0.95), 10, 700);
    drawText('PASS ✓', 306, 129, '#f8fafc', 9, 700);
    caption(pick('只给模糊一句话，AI 会脑补出十种偏离预期的实现', '先写清数据结构、状态机与验收红线，实现与测试双路齐发', 'Spec 成为唯一真相源，改需求先改规格书再同步生成'), muted(0.95), 175);
  },

  'vc-agentic-loop': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, caption, pick } = dc;
    const cx = 180, cy = 88, rx = 104, ry = 54;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(0.35);
    ctx.lineWidth = 2;
    ctx.stroke();
    const nodes: [number, string, string, string][] = [
      [-Math.PI / 2, 'Plan 规划', '拆解步骤', accent],
      [0, 'Act 改码', '调工具执行', gold(0.95)],
      [Math.PI / 2, 'Observe 观察', '读取真实报错', rose(0.95)],
      [Math.PI, 'Fix 自愈', '定位根因修正', emerald(0.95)],
    ];
    for (const [ang, title, sub, color] of nodes) {
      const nx = cx + Math.cos(ang) * rx, ny = cy + Math.sin(ang) * ry;
      drawBox(nx - 42, ny - 18, 84, 36, color, 'rgba(7,11,20,0.92)', 7);
      drawText(title, nx, ny - 5, color, 9.5, 700);
      drawText(sub, nx, ny + 9, muted(0.9), 8.2, 500);
    }
    const passed = phase === 2 || (t * 0.45) % 1 > 0.65;
    drawBox(cx - 44, cy - 19, 88, 38, passed ? emerald(0.95) : rose(0.9), passed ? 'rgba(52,211,153,0.16)' : 'rgba(244,63,94,0.16)', 9);
    drawText(passed ? 'TESTS PASS ✓' : 'ERR → RETRY', cx, cy - 3, passed ? emerald(1) : rose(1), 9.5, 700);
    drawText(passed ? '自治交付' : '自动回环修复', cx, cy + 10, '#f8fafc', 8.2, 500);
    const orbitAng = (t * 1.45 - Math.PI / 2) % (Math.PI * 2);
    drawGlowDot(cx + Math.cos(orbitAng) * rx, cy + Math.sin(orbitAng) * ry, 4, passed ? emerald(1) : gold(1));
    caption(pick('给大模型接上读写文件与终端工具，打破一问一答开环', '把真实编译与测试报错喂回下一轮，驱动 Agent 自主纠错', '持续感知-行动-修正，直到自动化测试亮起绿灯才交卷'), muted(0.95), 175);
  },

  'vc-mcp-protocol': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, caption, pick } = dc;
    const ys = [42, 86, 130];
    ['IDE Agent', 'CLI 代理', '桌面助手'].forEach((c, i) => {
      drawBox(18, ys[i] - 14, 72, 28, rgba(0.8), BG, 6);
      drawText(c, 54, ys[i], '#f8fafc', 9.5, 600);
    });
    ['GitHub', 'Postgres', 'Browser'].forEach((tool, i) => {
      drawBox(270, ys[i] - 14, 72, 28, emerald(0.8), BG, 6);
      drawText(tool, 306, ys[i], '#f8fafc', 9.5, 600);
    });
    if (phase === 0) {
      ctx.beginPath();
      for (const y1 of ys) for (const y2 of ys) { ctx.moveTo(90, y1); ctx.lineTo(270, y2); }
      ctx.strokeStyle = rose(0.35 + 0.12 * Math.sin(t * 3));
      ctx.lineWidth = 1.1;
      ctx.stroke();
      drawBox(138, 70, 84, 32, rose(0.9), 'rgba(7,11,20,0.92)', 8);
      drawText('M × N 胶水', 180, 86, rose(1), 10, 700);
    } else {
      ctx.beginPath();
      for (const y of [42, 130]) { ctx.moveTo(90, y); ctx.lineTo(146, 86); ctx.moveTo(214, 86); ctx.lineTo(270, y); }
      ctx.strokeStyle = rgba(0.65);
      ctx.lineWidth = 1.7;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(90, 86); ctx.lineTo(146, 86); ctx.moveTo(214, 86); ctx.lineTo(270, 86);
      ctx.strokeStyle = accent;
      ctx.stroke();
      ys.forEach((y, i) => {
        const f = (t * 0.85 + i * 0.3) % 1, f2 = (t * 0.85 + i * 0.3 + 0.5) % 1;
        drawGlowDot(90 + f * 56, y + (86 - y) * f, 2.5, accent);
        drawGlowDot(214 + f2 * 56, 86 + (y - 86) * f2, 2.5, emerald(1));
      });
      drawBox(146, 56, 68, 60, gold(0.95), 'rgba(15,23,42,0.95)', 10);
      drawText('MCP', 180, 78, gold(1), 12.5, 800);
      drawText('Type-C 总线', 180, 97, '#f8fafc', 8.8, 600);
    }
    caption(pick('没有统一标准时，M 个客户端连 N 个工具需维护 M×N 套私有胶水', 'MCP 统一工具发现与调用协议，瞬间降维成 M+N 即插即用', '模型无缝接管数据库与浏览器，同时必须配合最小权限沙箱'), muted(0.95), 175);
  },

  'vc-skills-progressive': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick } = dc;
    drawBox(18, 34, 88, 108, accent, BG, 8);
    drawText('L1 轻量目录', 62, 22, accent, 10, 700);
    const items = ['deploy-cf', 'web-perf', 'db-migrate', 'ui-audit'];
    const activeIdx = Math.floor(t * 0.6) % items.length;
    items.forEach((name, i) => {
      const y = 48 + i * 22, sel = i === activeIdx;
      drawBox(26, y, 72, 17, sel ? gold(0.95) : muted(0.35), sel ? 'rgba(251,191,36,0.18)' : 'rgba(15,23,42,0.5)', 4);
      drawText(name, 62, y + 8.5, sel ? gold(1) : muted(0.85), 8.5, sel ? 700 : 500);
    });
    const l2Open = phase >= 1;
    ctx.globalAlpha = l2Open ? 1 : 0.35;
    drawArrow(106, 86, 134, 86, gold(0.9), 1.8);
    if (l2Open) drawGlowDot(106 + ((t * 0.9) % 1) * 28, 86, 2.6, gold(1));
    drawBox(136, 34, 92, 108, gold(0.9), BG, 8);
    drawText('L2 SKILL.md', 182, 22, gold(0.95), 10, 700);
    drawText(items[activeIdx], 182, 54, gold(1), 9.5, 700);
    drawText('• 执行步骤 SOP', 182, 76, '#f1f5f9', 8.5, 500);
    drawText('• 最佳实践清单', 182, 96, '#f1f5f9', 8.5, 500);
    drawText('• 禁区与回滚', 182, 116, '#f1f5f9', 8.5, 500);
    const l3Open = phase === 2;
    ctx.globalAlpha = l3Open ? 1 : 0.32;
    drawArrow(228, 86, 254, 86, emerald(0.9), 1.8);
    if (l3Open) drawGlowDot(228 + ((t * 0.9 + 0.4) % 1) * 26, 86, 2.6, emerald(1));
    drawBox(256, 34, 86, 108, emerald(0.9), BG, 8);
    drawText('L3 脚本/手册', 299, 22, emerald(0.95), 10, 700);
    drawBox(266, 52, 66, 32, emerald(0.7), 'rgba(52,211,153,0.14)', 5);
    drawText('check.py', 299, 68, '#f8fafc', 9, 600);
    drawBox(266, 94, 66, 32, rgba(0.7), 'rgba(56,189,248,0.12)', 5);
    drawText('ref.md', 299, 110, '#f8fafc', 9, 600);
    ctx.globalAlpha = 1;
    caption(pick('平时只在窗口常驻极短的目录摘要，省下 95% 上下文空间', '任务命中关键词时，瞬间按需展开对应的 SKILL.md 完整剧本', '深入执行时再调用配套脚本与参考表，兼顾高信噪比与专家能力'), muted(0.95), 175);
  },

  'vc-harness-eval': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, caption, pick } = dc;
    drawBox(16, 56, 60, 56, accent, BG, 8);
    drawText('AI 补丁', 46, 79, accent, 10, 700);
    drawText('待验真', 46, 96, muted(0.9), 8.5, 500);
    drawBox(294, 56, 52, 56, emerald(0.9), 'rgba(52,211,153,0.14)', 8);
    drawText('PASS', 320, 79, emerald(1), 10.5, 800);
    drawText('合入', 320, 96, '#f8fafc', 8.8, 600);
    line(76, 84, 294, 84, rgba(0.35), 2);
    const prog = (t * 0.55) % 1;
    const isBuggy = phase === 1 && Math.floor(t * 0.55) % 2 === 0;
    const px = 76 + prog * ((isBuggy ? 208 : 294) - 76);
    ([['Type', 108], ['Lint', 158], ['Test', 208], ['UI', 258]] as const).forEach(([label, x], idx) => {
      const reached = px >= x, blocked = isBuggy && idx === 2 && prog > 0.82;
      const color = blocked ? rose(1) : reached ? emerald(0.95) : rgba(0.55);
      drawBox(x - 18, 42, 36, 84, color, blocked ? 'rgba(244,63,94,0.18)' : BG, 6);
      drawText(label, x, 56, color, 9.5, 700);
      drawText(blocked ? '✗' : reached ? '✓' : '·', x, 110, color, 11, 700);
    });
    if (isBuggy) {
      bezier(ctx, [208, 126, 208, 154, 46, 154, 46, 114], rose(0.85), 1.6, [4, 3]);
      drawText('报错弹回重修', 128, 146, rose(0.95), 9, 600);
    }
    drawGlowDot(px, 84, 4, isBuggy ? rose(1) : gold(1));
    caption(pick('不轻信 AI 口头说修好了，代码落地必须连过四道自动化闸门', '任一检查亮红灯立刻拦截并回传精准报错，逼迫 Agent 返工', '强验证 Harness 把概率抽卡锁进确定性工程护栏，全绿才放行'), muted(0.95), 175);
  },

  'vc-multi-agent-swarm': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot, bar, caption, pick } = dc;
    drawBox(16, 60, 72, 56, accent, BG, 8);
    drawText('主控 Agent', 52, 82, accent, 9.5, 700);
    drawText('拆包调度', 52, 99, muted(0.9), 8.5, 500);
    const lanes: [number, string, string][] = [[38, 'Worktree A · UI', rgba(0.9)], [88, 'Worktree B · API', gold(0.95)], [138, 'Worktree C · Test', emerald(0.95)]];
    ctx.beginPath();
    for (const [y] of lanes) { ctx.moveTo(234, y); ctx.bezierCurveTo(256, y, 256, 88, 276, 88); }
    ctx.strokeStyle = phase === 2 ? emerald(0.9) : muted(0.45);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    lanes.forEach(([y, name, color], i) => {
      bezier(ctx, [88, 88, 112, 88, 112, y, 134, y], color, 1.5);
      drawBox(134, y - 16, 100, 32, color, BG, 6);
      drawText(name, 184, y - 4, '#f8fafc', 8.8, 600);
      bar(144, y + 5, 80, 5, 'rgba(148,163,184,0.18)', 2.5);
      bar(144, y + 5, 80 * ((t * (0.45 + i * 0.12) + i * 0.3) % 1), 5, color, 2.5);
      const f1 = (t * 0.8 + i * 0.28) % 1;
      drawGlowDot(88 + f1 * 46, 88 + (y - 88) * f1, 2.4, color);
      if (phase >= 1) {
        const f2 = (t * 0.8 + i * 0.28 + 0.5) % 1;
        drawGlowDot(234 + f2 * 42, y + (88 - y) * f2, 2.4, emerald(1));
      }
    });
    drawBox(276, 60, 68, 56, phase === 2 ? emerald(1) : rgba(0.6), 'rgba(52,211,153,0.14)', 8);
    drawText('评审合并', 310, 82, emerald(0.95), 9.8, 700);
    drawText('main 分支', 310, 99, '#f8fafc', 8.5, 500);
    caption(pick('主控先把复杂任务按清晰接口边界拆成互不冲突的切片', '多个子代理在独立 Git Worktree 与干净上下文中并行狂飙', '干完统一评审合入主干，单人也能调度一支工程小队'), muted(0.95), 175);
  },

  'vc-context-rot': (dc) => {
    const { t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, poly, caption, pick } = dc;
    drawBox(26, 28, 308, 114, rgba(0.4), 'rgba(15,23,42,0.82)', 8);
    drawText('注意力召回曲线 (Attention Recall)', 180, 18, accent, 10, 700);
    const isCompact = phase === 2;
    const rot = pick(0.45 + 0.35 * Math.sin(t * 1.4), 0.88, 0.08);
    const pts: [number, number][] = [];
    for (let x = 38; x <= 322; x += 4) {
      const u = (x - 38) / 284;
      pts.push([x, 48 + Math.sin(u * Math.PI) * 70 * rot + (isCompact ? 0 : Math.sin(x * 0.35 + t * 5) * 4 * rot)]);
    }
    poly(pts, isCompact ? emerald(0.95) : rose(0.9), 2.4);
    drawText('开局指令', 64, 130, muted(0.85), 8.5, 600);
    drawText(isCompact ? '/compact 蒸馏后全域锐利' : '中段噪音淹没 · 遗忘塌陷', 180, 130, isCompact ? emerald(0.95) : rose(0.95), 9, 700);
    drawText('最新提问', 296, 130, muted(0.85), 8.5, 600);
    if (!isCompact) {
      for (let i = 0; i < 6; i++) drawGlowDot(112 + i * 26 + Math.sin(t * 2 + i) * 6, 74 + Math.cos(t * 2.5 + i * 1.3) * 18, 2.5, rose(0.85));
    } else {
      drawGlowDot(38 + ((t * 140) % 284), 50, 3.2, emerald(1));
      drawBox(134, 68, 92, 26, gold(0.95), 'rgba(251,191,36,0.16)', 13);
      drawText('/compact 满血', 180, 81, gold(1), 9.5, 700);
    }
    caption(pick('对话拉长后过时代码与报错堆积，模型注意力在中间段剧烈塌陷', '矛盾历史诱发死循环改错，并非模型退化而是上下文已腐烂', '执行 /compact 提纯摘要或提交后重开会话，智商瞬间满血恢复'), muted(0.95), 175);
  },

  'vc-ai-slop-debt': (dc) => {
    const { t, phase, accent, gold, rose, emerald, muted, drawText, drawGlowDot, line, poly, caption, pick } = dc;
    poly([[34, 24], [34, 148], [334, 148]], muted(0.5), 1.3);
    const p2 = phase === 2;
    const aiY = (u: number) => 138 - Math.pow(u, 1.55) * 104;
    const huY = (u: number) => (p2 ? 138 - u * 78 : 138 - u * 26 + u * u * 10);
    const aiPts: [number, number][] = [], huPts: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, x = 38 + u * 288;
      aiPts.push([x, aiY(u)]);
      huPts.push([x, huY(u)]);
    }
    poly([...aiPts, ...huPts.slice().reverse()], undefined, 0, p2 ? emerald(0.14) : rose(0.18), true);
    poly(aiPts, accent, 2.4);
    poly(huPts, p2 ? emerald(0.95) : gold(0.95), 2.2, undefined, false, [5, 3]);
    const scanU = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(t * 0.9));
    const mx = 38 + scanU * 288, myAi = aiY(scanU), myHu = huY(scanU);
    line(mx, myAi, mx, myHu, p2 ? emerald(0.9) : rose(0.95), 1.6);
    drawGlowDot(mx, myAi, 3, accent);
    drawGlowDot(mx, myHu, 3, p2 ? emerald(1) : gold(1));
    drawText('AI 生成代码量 ↑↑', 268, 32, accent, 9.5, 700);
    drawText(p2 ? '小步审查 + 重构拉齐理解' : '理解赤字裂谷 (AI Slop)', 210, 86, p2 ? emerald(0.95) : rose(0.95), 9.5, 700);
    drawText('人类心智理解度', 274, 134, p2 ? emerald(0.9) : gold(0.95), 9.5, 600);
    caption(pick('AI 写代码近乎零成本，但人类读懂与维护代码的速度有天然上限', '无人审阅的补丁越叠越厚，裂谷扩大成谁都不敢动的屎山', '死守模块边界、小步 Diff 审查并定期减法重构，稳稳拉齐掌控权'), muted(0.95), 175);
  },

  'vc-english-compiler': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot, caption, pick } = dc;
    const steps: [string, number, number, number, string][] = [
      ['01 机器码', 24, 126, 68, muted(0.6)], ['汇编 ASM', 74, 102, 72, muted(0.75)],
      ['C / Python', 126, 78, 76, rgba(0.85)], ['框架 / 云原生', 180, 54, 84, gold(0.9)],
      ['自然语言 + Spec', 232, 24, 108, emerald(1)],
    ];
    steps.forEach(([label, x, y, w, color], idx) => {
      const isTop = idx === 4, hi = isTop ? phase >= 1 : phase === 0 || idx === 2;
      drawBox(x, y, w, 22, hi ? color : muted(0.35), isTop ? 'rgba(52,211,153,0.18)' : BG, 5);
      drawText(label, x + w / 2, y + 11, isTop ? emerald(1) : '#f8fafc', isTop ? 9.5 : 8.8, isTop ? 700 : 600);
    });
    const idxF = ((t * 0.45) % 1) * 4, i0 = Math.min(3, Math.floor(idxF)), frac = idxF - i0;
    const s0 = steps[i0], s1 = steps[i0 + 1];
    drawGlowDot(s0[1] + s0[3] / 2 + (s1[1] + s1[3] / 2 - (s0[1] + s0[3] / 2)) * frac, s0[2] + 11 + (s1[2] - s0[2]) * frac, 3.6, emerald(1));
    if (phase >= 1) {
      bezier(ctx, [286, 46, 324, 96, 170, 146, 94, 137], accent, 1.6, [4, 3]);
      const bf = (t * 0.7) % 1;
      drawGlowDot(286 - bf * 192, 46 + bf * 91 + Math.sin(bf * Math.PI) * 28, 2.8, gold(1));
      drawText('LLM 概率编译', 268, 128, gold(0.95), 9.2, 700);
    }
    caption(pick('七十年计算机史，就是人类不断抬高编程抽象层的跃迁史', '大模型成为新一代概率编译器，把结构化意图直接编成软件', '语法记忆不再稀缺，清晰拆解与表达复杂问题才是新编程语言'), muted(0.95), 175);
  },
};
