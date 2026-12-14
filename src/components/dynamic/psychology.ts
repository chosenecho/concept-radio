import type { DisciplineDynamicMap } from './canvasUtils';

export const psychologyDynamic: DisciplineDynamicMap = {
  'dual-system': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, caption, pick }) => {
    const startX = 96;
    const endX = 312;
    const trapX = 226;
    drawBox(28, 26, 304, 54, gold(0.75), 'rgba(15,23,42,0.86)', 8);
    drawText('系统 1', 58, 45, gold(0.98), 10.5, 700);
    drawText('快 · 直觉', 58, 61, muted(0.85), 8.5, 600);
    line(startX, 53, endX, 53, gold(0.4), 2);
    drawBox(trapX - 24, 41, 48, 24, rose(0.85), 'rgba(244,63,94,0.2)', 5);
    drawText('错觉陷阱', trapX, 53, rose(0.98), 8.5, 700);
    const x1 = phase === 2 ? Math.min(trapX, startX + ((t * 1.45) % 1) * (endX - startX)) : startX + ((t * 1.45) % 1) * (endX - startX);
    drawGlowDot(x1, 53, 5, phase === 2 && x1 >= trapX - 2 ? rose(1) : gold(1));

    drawBox(28, 92, 304, 54, rgba(0.8), 'rgba(15,23,42,0.86)', 8);
    drawText('系统 2', 58, 111, rgba(0.98), 10.5, 700);
    drawText('慢 · 理性', 58, 127, muted(0.85), 8.5, 600);
    ctx.beginPath();
    ctx.moveTo(startX, 119);
    ctx.lineTo(trapX - 30, 119);
    ctx.quadraticCurveTo(trapX, 100, trapX + 30, 119);
    ctx.lineTo(endX, 119);
    ctx.strokeStyle = rgba(0.5);
    ctx.lineWidth = 2;
    ctx.stroke();

    const x2 = startX + (phase === 0 ? 0.08 : (t * 0.42) % 1) * (endX - startX);
    const y2 = Math.abs(x2 - trapX) < 30 ? 119 - Math.cos(((x2 - trapX) / 30) * (Math.PI / 2)) * 10 : 119;
    drawGlowDot(x2, y2, 4.8, emerald(1));
    drawText('正解 ✓', endX - 6, 134, emerald(0.95), 8.5, 700);
    caption(pick('系统 1 靠直觉瞬间反应，极省脑力且自动运行', '系统 2 逻辑严密但耗能高，平时倾向于偷懒待机', '遇到复杂陷阱时系统 1 易踩坑，必须唤醒系统 2 纠偏'), rgba(0.95), 172);
  },

  anchoring: ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, caption, pick }) => {
    const sy = 104;
    const trueX = 114;
    const ancX = 286;
    line(42, sy, 318, sy, muted(0.6), 2);
    line(trueX, sy - 8, trueX, sy + 8, emerald(0.95), 2.4);
    drawText('真实价值 ¥300', trueX, sy + 24, emerald(0.95), 9.5, 700);

    drawBox(ancX - 32, 28, 64, 26, rose(0.9), 'rgba(244,63,94,0.16)', 6);
    drawText('原价 ¥999', ancX, 41, rose(0.98), 10, 700);
    const dropY = phase === 0 ? 54 + Math.min(1, t % 2) * 50 : sy;
    line(ancX, 54, ancX, dropY, rose(0.85), 2);
    drawGlowDot(ancX, dropY, 5.5, rose(1));
    drawText('锚点', ancX, sy + 24, rose(0.95), 9.5, 700);

    const pull = phase === 0 ? 0 : phase === 1 ? 0.55 + Math.sin(t * 3) * 0.08 : 0.72;
    const estX = trueX + (ancX - trueX) * pull;
    if (phase >= 1) {
      line(estX, sy - 14, ancX, sy - 14, gold(0.9), 2, [4, 3]);
      drawText('锚定拉力', (estX + ancX) * 0.5, sy - 26, gold(0.95), 8.5, 700);
    }
    drawGlowDot(estX, sy, 6, gold(1));
    drawBox(estX - 38, sy - 56, 76, 22, gold(0.9), 'rgba(15,23,42,0.92)', 11);
    drawText(`心理估价 ${pick('¥300', '¥620', '¥720 (觉得值)')}`, estX, sy - 45, '#f8fafc', 8.5, 700);
    caption(pick('先抛出的高价 ¥999 像重锚一样砸进大脑形成参照', '就算你想往下调低估价，也会被锚点死死拉住', '最终估价严重偏离真实价值，折扣价因此显得超值'), rgba(0.95), 172);
  },

  'loss-aversion': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot, line, caption, pick }) => {
    const ox = 180;
    const oy = 78;
    drawArrow(44, oy, 322, oy, muted(0.65), 1.3);
    drawArrow(ox, 148, ox, 24, muted(0.65), 1.3);
    drawText('收益 +', 310, oy - 12, emerald(0.9), 9, 600);
    drawText('损失 -', 56, oy - 12, rose(0.9), 9, 600);
    drawText('心理感受', ox + 32, 28, muted(0.85), 9, 600);

    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      if (i === 0) ctx.moveTo(ox + u * 116, oy - u ** 0.65 * 32);
      else ctx.lineTo(ox + u * 116, oy - u ** 0.65 * 32);
    }
    ctx.strokeStyle = emerald(0.95);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      if (i === 0) ctx.moveTo(ox - u * 116, oy + u ** 0.72 * 66);
      else ctx.lineTo(ox - u * 116, oy + u ** 0.72 * 66);
    }
    ctx.strokeStyle = rose(0.95);
    ctx.lineWidth = 2.6;
    ctx.stroke();

    const a = phase === 2 ? 0.85 : 0.65 + Math.sin(t * 2.2) * 0.2;
    const gx = ox + a * 100;
    const gy = oy - a ** 0.65 * 30;
    line(gx, oy, gx, gy, emerald(0.8), 1.6, [3, 3]);
    drawGlowDot(gx, gy, 4.5, emerald(1));
    drawText('+¥100 → +1×快乐', gx - 10, gy - 12, emerald(0.95), 9, 700);

    if (phase >= 1) {
      const lx = ox - a * 100;
      const ly = oy + a ** 0.72 * 62;
      line(lx, oy, lx, ly, rose(0.9), 1.8, [3, 3]);
      drawGlowDot(lx, ly, 5, rose(1));
      drawText('-¥100 → -2.2×痛苦!', lx + 12, ly + 10, rose(0.98), 9.5, 700);
    }
    if (phase === 2) drawText('痛苦深度 > 快乐 2 倍', 264, 126, gold(0.95), 9.5, 700);
    caption(pick('白赚 ¥100 带来的快乐曲线相对平缓（+1×）', '同样亏掉 ¥100，心理痛苦曲线陡峭下坠（-2.2×）', '失去的痛感约是得到快乐的两倍，让人极度厌恶亏损'), rgba(0.95), 172);
  },

  'prisoners-dilemma': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick }) => {
    const mx = 48;
    const my = 38;
    const cw = 84;
    const ch = 48;
    drawText('乙合作', mx + 42, my - 12, emerald(0.9), 9.5, 700);
    drawText('乙背叛', mx + 126, my - 12, rose(0.9), 9.5, 700);
    drawText('甲合作', mx - 18, my + 24, emerald(0.9), 9, 700);
    drawText('甲背叛', mx - 18, my + 72, rose(0.9), 9, 700);

    drawBox(mx, my, cw, ch, phase === 0 ? emerald(0.95) : emerald(0.45), phase === 0 ? 'rgba(52,211,153,0.18)' : 'rgba(15,23,42,0.8)', 6);
    drawText('双合作', mx + 42, my + 16, emerald(0.95), 9.5, 700);
    drawText('各判 1 年', mx + 42, my + 33, '#e2e8f0', 9, 600);

    drawBox(mx + cw + 4, my, cw, ch, phase === 1 ? gold(0.85) : muted(0.35), 'rgba(15,23,42,0.8)', 6);
    drawText('乙独逃', mx + 130, my + 16, gold(0.95), 9.5, 700);
    drawText('甲5年 / 乙0年', mx + 130, my + 33, muted(0.9), 8.5, 600);

    drawBox(mx, my + ch + 4, cw, ch, phase === 1 ? gold(0.85) : muted(0.35), 'rgba(15,23,42,0.8)', 6);
    drawText('甲独逃', mx + 42, my + ch + 20, gold(0.95), 9.5, 700);
    drawText('甲0年 / 乙5年', mx + 42, my + ch + 37, muted(0.9), 8.5, 600);

    drawBox(mx + cw + 4, my + ch + 4, cw, ch, phase === 2 ? rose(0.98) : rose(0.45), phase === 2 ? 'rgba(244,63,94,0.24)' : 'rgba(15,23,42,0.8)', 6);
    drawText('双背叛陷阱', mx + 130, my + ch + 20, rose(0.98), 9.5, 700);
    drawText('各判 3 年', mx + 130, my + ch + 37, '#fecdd3', 9, 700);

    if (phase >= 1) {
      drawArrow(mx + cw - 8, my + 24, mx + cw + 14, my + 24, gold(0.95), 1.8);
      drawArrow(mx + 42, my + ch - 6, mx + 42, my + ch + 14, gold(0.95), 1.8);
    }
    drawBox(234, 38, 102, 100, phase === 2 ? rose(0.85) : rgba(0.6), 'rgba(15,23,42,0.86)', 8);
    drawText('博弈推演', 285, 54, '#f8fafc', 10, 700);
    drawGlowDot(285, phase === 0 ? 78 : phase === 1 ? 94 + Math.sin(t * 4) * 4 : 114, 5, pick(emerald(1), gold(1), rose(1)));
    drawText(pick('集体最优', '背叛更划算', '滑入双输'), 285, 130, pick(emerald(0.95), gold(0.95), rose(0.98)), 9.5, 700);
    caption(pick('双方保持沉默合作，总体刑期最短（各 1 年）', '但每人都在想：不管对方选什么，我背叛都更划算', '个体理性叠加导致集体非理性，双双锁定在各判 3 年'), rgba(0.95), 172);
  },

  'nash-equilibrium': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot, line, circle, caption, pick }) => {
    const cx = 180;
    const vy = 128;
    ctx.beginPath();
    for (let i = -110; i <= 110; i += 4) {
      if (i === -110) ctx.moveTo(cx + i, vy - (i * i) / 145);
      else ctx.lineTo(cx + i, vy - (i * i) / 145);
    }
    ctx.strokeStyle = rgba(0.85);
    ctx.lineWidth = 2.6;
    ctx.stroke();

    drawText('纳什均衡点', cx, vy + 18, emerald(0.95), 10, 700);
    drawText('玩家 A 单方变招', 76, 36, rose(0.9), 9.5, 600);
    drawText('玩家 B 单方变招', 284, 36, rose(0.9), 9.5, 600);

    const off = phase === 0 ? Math.sin(t * 1.6) * 6 : phase === 1 ? Math.sin(t * 2.4) * 66 : Math.sin(t * 6) * 1.5;
    if (phase === 1) {
      drawArrow(96, 72, 134, 102, rose(0.9), 1.8);
      drawArrow(264, 72, 226, 102, rose(0.9), 1.8);
      drawText('收益变差 ↘', 98, 56, rose(0.95), 9, 700);
      drawText('↙ 收益变差', 262, 56, rose(0.95), 9, 700);
    } else if (phase === 2) {
      circle(cx, vy - 6, 14 + Math.sin(t * 3.5) * 2.5, undefined, emerald(0.8), 1.6);
      drawText('无人愿独自改变 ✓', cx, 54, emerald(0.95), 10.5, 700);
    }
    drawGlowDot(cx + off, vy - (off * off) / 145 - 6, 6.5, phase === 1 && Math.abs(off) > 22 ? gold(1) : emerald(1));
    line(46, vy + 6, 314, vy + 6, muted(0.3), 1);
    caption(pick('多方博弈各自选定应对策略，系统落入谷底均衡', '只要有一方独自变招，收益立刻变差并被弹回原点', '谁单方面改变都吃亏，局面便稳稳锁死在纳什均衡'), rgba(0.95), 172);
  },

  'path-dependence': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawGlowDot, line, caption, pick }) => {
    line(36, 88, 104, 88, muted(0.75), 3);
    ctx.beginPath();
    ctx.moveTo(104, 88);
    ctx.quadraticCurveTo(144, 44, 322, 44);
    ctx.strokeStyle = emerald(0.8);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    drawText('更优新方案（效率更高）', 238, 32, emerald(0.95), 9.5, 700);

    ctx.beginPath();
    ctx.moveTo(104, 88);
    ctx.quadraticCurveTo(144, 126, 322, 126);
    ctx.strokeStyle = phase === 2 ? rose(0.35) : gold(0.28);
    ctx.lineWidth = pick(4, 10, 15);
    ctx.stroke();
    ctx.strokeStyle = phase === 2 ? rose(0.95) : gold(0.95);
    ctx.lineWidth = 2.6;
    ctx.stroke();
    drawText(pick('历史旧路径', '车辙越压越深', '深度路径锁定'), 238, 144, phase === 2 ? rose(0.95) : gold(0.95), 9.5, 700);

    if (phase >= 1) {
      line(148, 84, 318, 84, rose(0.75), 2, [5, 4]);
      drawText('高昂切换高墙', 238, 76, rose(0.9), 8.5, 700);
    }
    const cx = 36 + ((t * 0.55) % 1) * 286;
    let cy = 88;
    if (cx > 104) {
      const k = (cx - 104) / 218;
      cy = 88 + 38 * Math.min(1, k * 2.1);
      if (phase === 2 && k > 0.35 && k < 0.72) cy -= Math.sin(((k - 0.35) / 0.37) * Math.PI) * 24;
    }
    drawGlowDot(cx, cy, 5.5, phase === 2 ? rose(1) : gold(1));
    drawGlowDot(104, 88, 4, rgba(1));
    drawText('早期偶然选择', 86, 106, rgba(0.9), 8.5, 600);
    caption(pick('早期一次偶然选择，让系统先走上了下方轨道', '配套生态与习惯不断加码，把旧轨道压成深深的车辙', '就算上方出现更优新方案，切换壁垒也让人被锁在旧路上'), rgba(0.95), 172);
  },
};
