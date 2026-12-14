import type { DisciplineDynamicMap } from './canvasUtils';

export const psychologyDynamic: DisciplineDynamicMap = {
  'dual-system': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    const startX = 96;
    const endX = 312;
    const trapX = 226;

    // Top lane: System 1 (Fast intuition)
    drawBox(28, 26, 304, 54, gold(0.75), 'rgba(15, 23, 42, 0.86)', 8);
    drawText('系统 1', 58, 45, gold(0.98), 10.5, 700);
    drawText('快 · 直觉', 58, 61, muted(0.85), 8.5, 600);

    ctx.beginPath();
    ctx.moveTo(startX, 53);
    ctx.lineTo(endX, 53);
    ctx.strokeStyle = gold(0.4);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Illusion trap on System 1 lane
    drawBox(trapX - 24, 41, 48, 24, rose(0.85), 'rgba(244, 63, 94, 0.2)', 5);
    drawText('错觉陷阱', trapX, 53, rose(0.98), 8.5, 700);

    // Fast pulse
    const u1 = (t * 1.45) % 1;
    const x1 = phase === 2 ? Math.min(trapX, startX + u1 * (endX - startX)) : startX + u1 * (endX - startX);
    drawGlowDot(x1, 53, 5, phase === 2 && x1 >= trapX - 2 ? rose(1) : gold(1), 12);

    // Bottom lane: System 2 (Slow logic)
    drawBox(28, 92, 304, 54, rgba(0.8), 'rgba(15, 23, 42, 0.86)', 8);
    drawText('系统 2', 58, 111, rgba(0.98), 10.5, 700);
    drawText('慢 · 理性', 58, 127, muted(0.85), 8.5, 600);

    // Detour path around trap
    ctx.beginPath();
    ctx.moveTo(startX, 119);
    ctx.lineTo(trapX - 30, 119);
    ctx.quadraticCurveTo(trapX, 100, trapX + 30, 119);
    ctx.lineTo(endX, 119);
    ctx.strokeStyle = rgba(0.5);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Slow pulse
    const u2 = phase === 0 ? 0.08 : (t * 0.42) % 1;
    const x2 = startX + u2 * (endX - startX);
    const y2 =
      Math.abs(x2 - trapX) < 30
        ? 119 - Math.cos(((x2 - trapX) / 30) * (Math.PI / 2)) * 10
        : 119;
    drawGlowDot(x2, y2, 4.8, emerald(1), 10);
    drawText('正解 ✓', endX - 6, 134, emerald(0.95), 8.5, 700);

    drawText(
      phase === 0
        ? '系统 1 靠直觉瞬间反应，极省脑力且自动运行'
        : phase === 1
          ? '系统 2 逻辑严密但耗能高，平时倾向于偷懒待机'
          : '遇到复杂陷阱时系统 1 易踩坑，必须唤醒系统 2 纠偏',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  anchoring: ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    const scaleY = 104;
    const leftX = 42;
    const rightX = 318;
    const trueX = 114;
    const anchorX = 286;

    // Horizontal valuation axis
    ctx.beginPath();
    ctx.moveTo(leftX, scaleY);
    ctx.lineTo(rightX, scaleY);
    ctx.strokeStyle = muted(0.6);
    ctx.lineWidth = 2;
    ctx.stroke();

    // True value marker
    ctx.beginPath();
    ctx.moveTo(trueX, scaleY - 8);
    ctx.lineTo(trueX, scaleY + 8);
    ctx.strokeStyle = emerald(0.95);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    drawText('真实价值 ¥300', trueX, scaleY + 24, emerald(0.95), 9.5, 700);

    // Anchor drop marker
    drawBox(anchorX - 32, 28, 64, 26, rose(0.9), 'rgba(244, 63, 94, 0.16)', 6);
    drawText('原价 ¥999', anchorX, 41, rose(0.98), 10, 700);

    // Heavy anchor line dropping down
    const anchorDropY = phase === 0 ? 54 + Math.min(1, (t % 2)) * 50 : scaleY;
    ctx.beginPath();
    ctx.moveTo(anchorX, 54);
    ctx.lineTo(anchorX, anchorDropY);
    ctx.strokeStyle = rose(0.85);
    ctx.lineWidth = 2;
    ctx.stroke();
    drawGlowDot(anchorX, anchorDropY, 5.5, rose(1), 12);
    drawText('锚点', anchorX, scaleY + 24, rose(0.95), 9.5, 700);

    // Judgment slider pulled by elastic tether toward anchor
    const pull = phase === 0 ? 0 : phase === 1 ? 0.55 + Math.sin(t * 3) * 0.08 : 0.72;
    const estX = trueX + (anchorX - trueX) * pull;

    if (phase >= 1) {
      // Elastic chain pulling judgment toward anchor
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(estX, scaleY - 14);
      ctx.lineTo(anchorX, scaleY - 14);
      ctx.strokeStyle = gold(0.9);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      drawText('锚定拉力', (estX + anchorX) * 0.5, scaleY - 26, gold(0.95), 8.5, 700);
    }

    drawGlowDot(estX, scaleY, 6, gold(1), 14);
    drawBox(estX - 38, scaleY - 56, 76, 22, gold(0.9), 'rgba(15, 23, 42, 0.92)', 11);
    const estVal = phase === 0 ? '¥300' : phase === 1 ? '¥620' : '¥720 (觉得值)';
    drawText(`心理估价 ${estVal}`, estX, scaleY - 45, '#f8fafc', 8.5, 700);

    drawText(
      phase === 0
        ? '先抛出的高价 ¥999 像重锚一样砸进大脑形成参照'
        : phase === 1
          ? '就算你想往下调低估价，也会被锚点死死拉住'
          : '最终估价严重偏离真实价值，折扣价因此显得超值',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'loss-aversion': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot }) => {
    const ox = 180;
    const oy = 78;

    // Cross axes
    drawArrow(44, oy, 322, oy, muted(0.65), 1.3);
    drawArrow(ox, 148, ox, 24, muted(0.65), 1.3);
    drawText('收益 +', 310, oy - 12, emerald(0.9), 9, 600);
    drawText('损失 -', 56, oy - 12, rose(0.9), 9, 600);
    drawText('心理感受', ox + 32, 28, muted(0.85), 9, 600);

    // Gain curve (right: shallow concave)
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const x = ox + u * 116;
      const y = oy - Math.pow(u, 0.65) * 32;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = emerald(0.95);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Loss curve (left: steep 2.2x plunge!)
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const x = ox - u * 116;
      const y = oy + Math.pow(u, 0.72) * 66;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rose(0.95);
    ctx.lineWidth = 2.6;
    ctx.stroke();

    const anim = phase === 2 ? 0.85 : 0.65 + Math.sin(t * 2.2) * 0.2;
    const gx = ox + anim * 100;
    const gy = oy - Math.pow(anim, 0.65) * 30;
    const lx = ox - anim * 100;
    const ly = oy + Math.pow(anim, 0.72) * 62;

    // Gain projection
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(gx, oy);
    ctx.lineTo(gx, gy);
    ctx.strokeStyle = emerald(0.8);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    drawGlowDot(gx, gy, 4.5, emerald(1), 10);
    drawText('+¥100 → +1×快乐', gx - 10, gy - 12, emerald(0.95), 9, 700);

    // Loss projection
    if (phase >= 1) {
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(lx, oy);
      ctx.lineTo(lx, ly);
      ctx.strokeStyle = rose(0.9);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
      drawGlowDot(lx, ly, 5, rose(1), 12);
      drawText('-¥100 → -2.2×痛苦!', lx + 12, ly + 10, rose(0.98), 9.5, 700);
    }

    if (phase === 2) {
      drawText('痛苦深度 > 快乐 2 倍', 264, 126, gold(0.95), 9.5, 700);
    }

    drawText(
      phase === 0
        ? '白赚 ¥100 带来的快乐曲线相对平缓（+1×）'
        : phase === 1
          ? '同样亏掉 ¥100，心理痛苦曲线陡峭下坠（-2.2×）'
          : '失去的痛感约是得到快乐的两倍，让人极度厌恶亏损',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'prisoners-dilemma': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot }) => {
    const mx = 48;
    const my = 38;
    const cw = 84;
    const ch = 48;

    // Headers
    drawText('乙合作', mx + cw * 0.5, my - 12, emerald(0.9), 9.5, 700);
    drawText('乙背叛', mx + cw * 1.5, my - 12, rose(0.9), 9.5, 700);
    drawText('甲合作', mx - 18, my + ch * 0.5, emerald(0.9), 9, 700);
    drawText('甲背叛', mx - 18, my + ch * 1.5, rose(0.9), 9, 700);

    // 4 cells
    // Top-left: Cooperate / Cooperate (Pareto best)
    drawBox(mx, my, cw, ch, phase === 0 ? emerald(0.95) : emerald(0.45), phase === 0 ? 'rgba(52, 211, 153, 0.18)' : 'rgba(15, 23, 42, 0.8)', 6);
    drawText('双合作', mx + cw * 0.5, my + 16, emerald(0.95), 9.5, 700);
    drawText('各判 1 年', mx + cw * 0.5, my + 33, '#e2e8f0', 9, 600);

    // Top-right: A Coop / B Defect
    drawBox(mx + cw + 4, my, cw, ch, phase === 1 ? gold(0.85) : muted(0.35), 'rgba(15, 23, 42, 0.8)', 6);
    drawText('乙独逃', mx + cw * 1.5 + 4, my + 16, gold(0.95), 9.5, 700);
    drawText('甲5年 / 乙0年', mx + cw * 1.5 + 4, my + 33, muted(0.9), 8.5, 600);

    // Bottom-left: A Defect / B Coop
    drawBox(mx, my + ch + 4, cw, ch, phase === 1 ? gold(0.85) : muted(0.35), 'rgba(15, 23, 42, 0.8)', 6);
    drawText('甲独逃', mx + cw * 0.5, my + ch + 20, gold(0.95), 9.5, 700);
    drawText('甲0年 / 乙5年', mx + cw * 0.5, my + ch + 37, muted(0.9), 8.5, 600);

    // Bottom-right: Defect / Defect (Nash trap!)
    drawBox(
      mx + cw + 4,
      my + ch + 4,
      cw,
      ch,
      phase === 2 ? rose(0.98) : rose(0.45),
      phase === 2 ? 'rgba(244, 63, 94, 0.24)' : 'rgba(15, 23, 42, 0.8)',
      6
    );
    drawText('双背叛陷阱', mx + cw * 1.5 + 4, my + ch + 20, rose(0.98), 9.5, 700);
    drawText('各判 3 年', mx + cw * 1.5 + 4, my + ch + 37, '#fecdd3', 9, 700);

    // Temptation arrows in Phase 1-2
    if (phase >= 1) {
      drawArrow(mx + cw - 8, my + 24, mx + cw + 14, my + 24, gold(0.95), 1.8);
      drawArrow(mx + 42, my + ch - 6, mx + 42, my + ch + 14, gold(0.95), 1.8);
    }

    // Right side summary box
    drawBox(234, 38, 102, 100, phase === 2 ? rose(0.85) : rgba(0.6), 'rgba(15, 23, 42, 0.86)', 8);
    drawText('博弈推演', 285, 54, '#f8fafc', 10, 700);
    const pulseY = phase === 0 ? 78 : phase === 1 ? 94 + Math.sin(t * 4) * 4 : 114;
    drawGlowDot(285, pulseY, 5, phase === 0 ? emerald(1) : phase === 1 ? gold(1) : rose(1), 12);
    drawText(
      phase === 0 ? '集体最优' : phase === 1 ? '背叛更划算' : '滑入双输',
      285,
      130,
      phase === 0 ? emerald(0.95) : phase === 1 ? gold(0.95) : rose(0.98),
      9.5,
      700
    );

    drawText(
      phase === 0
        ? '双方保持沉默合作，总体刑期最短（各 1 年）'
        : phase === 1
          ? '但每人都在想：不管对方选什么，我背叛都更划算'
          : '个体理性叠加导致集体非理性，双双锁定在各判 3 年',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'nash-equilibrium': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot }) => {
    const cx = 180;
    const valleyY = 128;

    // U-shaped stability valley
    ctx.beginPath();
    for (let i = -110; i <= 110; i += 4) {
      const x = cx + i;
      const y = valleyY - (i * i) / 145;
      if (i === -110) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(0.85);
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Valley floor label
    drawText('纳什均衡点', cx, valleyY + 18, emerald(0.95), 10, 700);
    drawText('玩家 A 单方变招', 76, 36, rose(0.9), 9.5, 600);
    drawText('玩家 B 单方变招', 284, 36, rose(0.9), 9.5, 600);

    // Ball position
    let offset = 0;
    if (phase === 0) {
      offset = Math.sin(t * 1.6) * 6;
    } else if (phase === 1) {
      // Tries deviating left & right, gets pushed right back!
      offset = Math.sin(t * 2.4) * 66;
    } else {
      offset = Math.sin(t * 6) * 1.5;
    }
    const bx = cx + offset;
    const by = valleyY - (offset * offset) / 145 - 6;

    // Restoring arrows when deviating
    if (phase === 1) {
      drawArrow(96, 72, 134, 102, rose(0.9), 1.8);
      drawArrow(264, 72, 226, 102, rose(0.9), 1.8);
      drawText('收益变差 ↘', 98, 56, rose(0.95), 9, 700);
      drawText('↙ 收益变差', 262, 56, rose(0.95), 9, 700);
    } else if (phase === 2) {
      ctx.beginPath();
      ctx.arc(cx, valleyY - 6, 14 + Math.sin(t * 3.5) * 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = emerald(0.8);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      drawText('无人愿独自改变 ✓', cx, 54, emerald(0.95), 10.5, 700);
    }

    drawGlowDot(bx, by, 6.5, phase === 1 && Math.abs(offset) > 22 ? gold(1) : emerald(1), 14);

    // Subtle baseline
    ctx.beginPath();
    ctx.moveTo(46, valleyY + 6);
    ctx.lineTo(314, valleyY + 6);
    ctx.strokeStyle = muted(0.3);
    ctx.lineWidth = 1;
    ctx.stroke();

    drawText(
      phase === 0
        ? '多方博弈各自选定应对策略，系统落入谷底均衡'
        : phase === 1
          ? '只要有一方独自变招，收益立刻变差并被弹回原点'
          : '谁单方面改变都吃亏，局面便稳稳锁死在纳什均衡',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'path-dependence': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawGlowDot }) => {
    const startX = 36;
    const forkX = 104;
    const endX = 322;
    const midY = 88;
    const goodY = 44;
    const rutY = 126;

    // Common starting track
    ctx.beginPath();
    ctx.moveTo(startX, midY);
    ctx.lineTo(forkX, midY);
    ctx.strokeStyle = muted(0.75);
    ctx.lineWidth = 3;
    ctx.stroke();

    // Upper path: Better alternative (clean emerald)
    ctx.beginPath();
    ctx.moveTo(forkX, midY);
    ctx.quadraticCurveTo(144, goodY, endX, goodY);
    ctx.strokeStyle = emerald(0.8);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    drawText('更优新方案（效率更高）', 238, goodY - 12, emerald(0.95), 9.5, 700);

    // Lower path: Deepening historical rut
    const rutDepth = phase === 0 ? 4 : phase === 1 ? 10 : 15;
    ctx.beginPath();
    ctx.moveTo(forkX, midY);
    ctx.quadraticCurveTo(144, rutY, endX, rutY);
    ctx.strokeStyle = phase === 2 ? rose(0.35) : gold(0.28);
    ctx.lineWidth = rutDepth;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(forkX, midY);
    ctx.quadraticCurveTo(144, rutY, endX, rutY);
    ctx.strokeStyle = phase === 2 ? rose(0.95) : gold(0.95);
    ctx.lineWidth = 2.6;
    ctx.stroke();
    drawText(
      phase === 0 ? '历史旧路径' : phase === 1 ? '车辙越压越深' : '深度路径锁定',
      238,
      rutY + 18,
      phase === 2 ? rose(0.95) : gold(0.95),
      9.5,
      700
    );

    // Wall / ridge between paths in Phase 2
    if (phase >= 1) {
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(148, 84);
      ctx.lineTo(318, 84);
      ctx.strokeStyle = rose(0.75);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      drawText('高昂切换高墙', 238, 76, rose(0.9), 8.5, 700);
    }

    // Animated cart rolling along the lower rut
    const u = (t * 0.55) % 1;
    let cx = startX + u * (endX - startX);
    let cy = midY;
    if (cx > forkX) {
      const k = (cx - forkX) / (endX - forkX);
      cy = midY + (rutY - midY) * Math.min(1, k * 2.1);
      // In Phase 2, cart tries climbing up toward better path then slips back
      if (phase === 2 && k > 0.35 && k < 0.72) {
        const bump = Math.sin(((k - 0.35) / 0.37) * Math.PI);
        cy -= bump * 24;
      }
    }
    drawGlowDot(cx, cy, 5.5, phase === 2 ? rose(1) : gold(1), 12);

    // Fork marker
    drawGlowDot(forkX, midY, 4, rgba(1), 8);
    drawText('早期偶然选择', forkX - 18, midY + 18, rgba(0.9), 8.5, 600);

    drawText(
      phase === 0
        ? '早期一次偶然选择，让系统先走上了下方轨道'
        : phase === 1
          ? '配套生态与习惯不断加码，把旧轨道压成深深的车辙'
          : '就算上方出现更优新方案，切换壁垒也让人被锁在旧路上',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },
};
