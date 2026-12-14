import type { DisciplineDynamicMap } from './canvasUtils';

export const mathDynamic: DisciplineDynamicMap = {
  'math-derivative-gradient': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, caption, pick }) => {
    const f = (x: number) => 102 - 36 * Math.sin((x - 42) / 46) - 10 * Math.cos((x - 42) / 28);
    const df = (x: number) => -(36 / 46) * Math.cos((x - 42) / 46) + (10 / 28) * Math.sin((x - 42) / 28);
    line(30, 144, 330, 144, muted(0.35), 1);
    ctx.beginPath();
    for (let x = 34; x <= 326; x += 3) {
      const y = f(x);
      if (x === 34) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(0.9);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    const u = phase === 0 ? 0.22 + Math.sin(t * 0.9) * 0.08 : (t * 0.16) % 1;
    const px = 54 + u * 250;
    const py = f(px);
    const ss = df(px);
    const ms = -ss;
    const badgeCol = Math.abs(ms) < 0.18 ? gold(0.95) : ms > 0 ? emerald(0.95) : rose(0.95);

    if (phase === 0) {
      const qx = px + 42;
      const qy = f(qx);
      line(px, py, qx, qy, gold(0.95), 2);
      drawGlowDot(qx, qy, 3.8, gold(0.95));
      drawText('割线 Δx', (px + qx) / 2, Math.min(py, qy) - 14, gold(0.95), 9.5, 700);
    } else {
      const norm = Math.hypot(1, ss);
      const vx = 46 / norm;
      const vy = (46 * ss) / norm;
      line(px - vx, py - vy, px + vx, py + vy, badgeCol, 2.2);
    }
    drawGlowDot(px, py, 5, '#ffffff');
    drawBox(222, 22, 112, 42, badgeCol, 'rgba(15,23,42,0.9)', 7);
    drawText(`斜率 ${ms >= 0 ? '+' : ''}${ms.toFixed(2)}`, 278, 36, '#ffffff', 10.5, 700);
    drawText(Math.abs(ms) < 0.18 ? '平顶 (导数=0)' : ms > 0 ? '上坡 (导数>0)' : '下坡 (导数<0)', 278, 53, badgeCol, 9.5, 700);
    caption(pick('先取两点连成割线，量出这一小段的平均坡度', '把两点距离无限缩小，割线就贴合成瞬时切线', '导数就是这一瞬间的陡峭度，梯度指向最陡上坡方向'), rgba(0.95), 172);
  },

  'math-integral-accumulation': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, poly, caption, pick }) => {
    const ax = 36;
    const baseY = 140;
    const chartW = 200;
    const curveY = (u: number) => baseY - (26 + 78 * Math.sin(u * Math.PI) + 14 * Math.sin(u * Math.PI * 2));
    poly([[ax, 34], [ax, baseY], [ax + chartW + 8, baseY]], muted(0.75), 1.4);

    const slices = pick(5, 14, 42);
    const sweep = Math.min(1, (t * 0.45) % 1.35);
    const drawn = Math.max(1, Math.round(slices * sweep));
    const sw = chartW / slices;
    ctx.fillStyle = phase === 2 ? rgba(0.45) : rgba(0.32);
    ctx.strokeStyle = gold(0.8);
    ctx.lineWidth = 1;
    for (let i = 0; i < drawn; i++) {
      const topY = curveY((i + 0.5) / slices);
      const x = ax + i * sw;
      ctx.fillRect(x, topY, sw - (phase === 2 ? 0.3 : 1.2), baseY - topY);
      if (phase < 2) ctx.strokeRect(x, topY, sw - 1.2, baseY - topY);
    }

    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const u = i / 50;
      if (i === 0) ctx.moveTo(ax + u * chartW, curveY(u));
      else ctx.lineTo(ax + u * chartW, curveY(u));
    }
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    drawBox(254, 38, 80, 102, phase === 2 ? emerald(0.85) : rgba(0.65), 'rgba(15,23,42,0.85)', 8);
    drawText('切分数', 294, 54, muted(0.95), 9.5, 700);
    drawText(phase === 2 ? 'n → ∞' : `n = ${slices}`, 294, 74, gold(0.98), 13, 800);
    drawText('累计面积', 294, 98, muted(0.95), 9.5, 700);
    drawText(`${Math.round(sweep * 100)}%`, 294, 118, emerald(0.95), 13, 800);
    caption(pick('曲边面积不好直接算，先用几根宽长方形粗略拼出来', '把长方形越切越细，锯齿误差迅速变小', '切成无穷多条细丝累加，就得到了精确的积分总量'), rgba(0.95), 172);
  },

  'math-bayesian-update': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawArrow, drawGlowDot, line, caption, pick }) => {
    const baseY = 140;
    line(32, baseY, 328, baseY, muted(0.5), 1.3);
    const bell = (mu: number, sig: number, amp: number, stroke: string, fill: string, dashed = false) => {
      if (dashed) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(36, baseY);
      for (let x = 36; x <= 324; x += 3) ctx.lineTo(x, baseY - amp * Math.exp(-0.5 * ((x - mu) / sig) ** 2));
      ctx.lineTo(324, baseY);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.beginPath();
      for (let x = 36; x <= 324; x += 3) {
        const y = baseY - amp * Math.exp(-0.5 * ((x - mu) / sig) ** 2);
        if (x === 36) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      if (dashed) ctx.setLineDash([]);
    };

    bell(124, 42, 56, muted(0.9), muted(0.14), phase >= 1);
    drawText('先验猜测', 98, 70, muted(0.95), 9.5, 700);
    if (phase >= 1) {
      line(236, 46, 236, baseY, gold(0.65 + (0.5 + 0.5 * Math.sin(t * 4)) * 0.3), 2);
      drawGlowDot(236, 46, 4.5, '#fbbf24');
      drawText('新证据', 262, 44, gold(0.98), 10, 700);
      const sh = phase === 1 ? 0.55 + Math.sin(t * 2) * 0.12 : 1;
      const mu = 124 + 82 * sh;
      const amp = 56 + 40 * sh;
      bell(mu, 42 - 20 * sh, amp, emerald(0.95), emerald(0.24));
      drawText('后验更新', mu, baseY - amp - 12, emerald(0.98), 10, 700);
      drawArrow(134, 86, mu - 18, baseY - amp * 0.72, gold(0.9), 1.6);
    }
    caption(pick('没看证据前，你心里只有一个宽泛模糊的先验猜测', '新证据突然出现，把你的判断往证据方向拉过去', '结合先验与证据，新信念更窄、更尖、也更笃定'), rgba(0.95), 172);
  },

  'math-markov-chain': ({ t, rgba, gold, emerald, muted, drawText, drawArrow, drawGlowDot, circle, caption, pick }) => {
    const nodes: Array<[string, number, number, string]> = [['晴天', 96, 58, gold(0.95)], ['多云', 264, 58, muted(0.95)], ['下雨', 180, 126, rgba(0.95)]];
    drawArrow(122, 52, 238, 52, muted(0.75), 1.5);
    drawText('0.3', 180, 41, muted(0.95), 9.5, 700);
    drawArrow(238, 64, 122, 64, gold(0.75), 1.5);
    drawText('0.4', 180, 75, gold(0.9), 9.5, 700);
    drawArrow(248, 76, 198, 112, rgba(0.8), 1.5);
    drawText('0.6', 238, 102, rgba(0.95), 9.5, 700);
    drawArrow(162, 112, 112, 76, emerald(0.8), 1.5);
    drawText('0.5', 120, 102, emerald(0.95), 9.5, 700);

    const cyc = (t * 0.75) % 3;
    const from = Math.floor(cyc);
    const to = (from + 1) % 3;
    const u = cyc - from;
    nodes.forEach(([label, x, y, col], i) => {
      const lit = (i === from && u < 0.35) || (i === to && u > 0.75);
      circle(x, y, 22, lit ? 'rgba(30,41,59,0.95)' : 'rgba(15,23,42,0.85)', col, lit ? 2.6 : 1.5);
      drawText(label, x, y, '#ffffff', 11, 700);
    });
    const mu = Math.max(0, Math.min(1, (u - 0.2) / 0.65));
    drawGlowDot(nodes[from][1] + (nodes[to][1] - nodes[from][1]) * mu, nodes[from][2] + (nodes[to][2] - nodes[from][2]) * mu, 5.2, '#ffffff');
    drawText(pick('按箭头概率随机跳转', '忘掉昨天 → 只看今天', '长期跳转收敛到稳态概率'), 180, 24, pick(rgba(0.95), gold(0.95), emerald(0.95)), 10, 700);
    caption(pick('天气在晴、阴、雨之间，按固定概率一步步跳转', '明天是否下雨只取决于今天，跟上周天气毫无关系', '这种“无记忆”跳转跑久了，各状态比例会趋于稳定'), rgba(0.95), 172);
  },

  'math-topological-homeomorphism': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, caption, pick }) => {
    const m = phase === 0 ? 0.05 + 0.05 * Math.sin(t * 2) : phase === 1 ? 0.5 + 0.45 * Math.sin(t * 1.6) : 0.95 + 0.05 * Math.sin(t * 2);
    const cx = 180;
    const cy = 92;
    drawText('甜甜圈', 62, 34, m < 0.5 ? gold(0.98) : muted(0.65), 10.5, 700);
    drawText('咖啡杯', 298, 34, m >= 0.5 ? gold(0.98) : muted(0.65), 10.5, 700);
    drawText('洞数 = 1 (拓扑不变量)', 180, 28, emerald(0.98), 10, 700);

    const bL = cx - 48 - m * 12;
    const bW = 96 - m * 24;
    const bT = cy - 36 - m * 4;
    const bH = 72 + m * 8;
    const hx = cx + m * 42;
    const hRx = 18 - m * 2;
    const hRy = 14 + m * 4;

    if (m > 0.15) {
      ctx.beginPath();
      ctx.ellipse(hx, cy, hRx + 11, hRy + 11, 0, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.strokeStyle = rgba(0.9);
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.roundRect(bL, bT, bW, bH, 36 * (1 - m) + 10 * m);
    ctx.fillStyle = rgba(0.32);
    ctx.fill();
    ctx.strokeStyle = rgba(0.95);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    if (m > 0.35) {
      ctx.beginPath();
      ctx.ellipse(bL + bW / 2, bT + 6, bW * 0.42, 7 * m, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(7,11,20,0.78)';
      ctx.fill();
      ctx.strokeStyle = muted(0.75);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      drawText('凹坑≠洞', bL + bW / 2, bT - 10, muted(0.9), 9, 600);
    }

    ctx.beginPath();
    ctx.ellipse(hx, cy, hRx, hRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#070b14';
    ctx.fill();
    ctx.strokeStyle = gold(0.98);
    ctx.lineWidth = 2.6;
    ctx.stroke();
    drawText('1个洞', hx, cy, gold(0.98), 9.5, 700);
    caption(pick('甜甜圈中间有一个贯通的洞，像一块橡皮泥', '不撕裂也不粘合，把一侧压出杯口、把洞挤到杯把', '洞的数量没变，在拓扑学眼里甜甜圈和咖啡杯完全一样'), rgba(0.95), 172);
  },

  'math-manifold-curvature': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, poly, circle, caption, pick }) => {
    const lx = 30;
    const ly = 38;
    const lw = 114;
    const lh = 104;
    drawText('局部放大：平面', lx + lw / 2, 26, emerald(0.95), 10, 700);
    drawBox(lx, ly, lw, lh, phase === 0 ? emerald(0.95) : muted(0.45), 'rgba(15,23,42,0.85)', 8);
    ctx.beginPath();
    for (let i = 1; i < 4; i++) {
      ctx.moveTo(lx + (lw / 4) * i, ly + 4);
      ctx.lineTo(lx + (lw / 4) * i, ly + lh - 4);
      ctx.moveTo(lx + 4, ly + (lh / 4) * i);
      ctx.lineTo(lx + lw - 4, ly + (lh / 4) * i);
    }
    ctx.strokeStyle = muted(0.22);
    ctx.lineWidth = 1;
    ctx.stroke();
    poly([[lx + 57, ly + 22], [lx + 24, ly + 78], [lx + 90, ly + 78]], emerald(0.95), 2, emerald(0.18), true);
    drawText('内角和 = 180°', lx + lw / 2, ly + 92, '#ffffff', 9.5, 700);

    const sx = 266;
    const sy = 90;
    drawText('全局视角：球面', sx, 26, gold(0.95), 10, 700);
    circle(sx, sy, 48, rgba(0.16), phase >= 1 ? rgba(0.95) : muted(0.55), 2);
    ctx.strokeStyle = muted(0.32);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(sx, sy, Math.max(8, 22 + Math.sin(t * 0.8) * 10), 48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx, sy, 48, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(sx, sy - 34);
    ctx.quadraticCurveTo(sx - 34, sy - 4, sx - 26, sy + 24);
    ctx.quadraticCurveTo(sx, sy + 38, sx + 26, sy + 24);
    ctx.quadraticCurveTo(sx + 34, sy - 4, sx, sy - 34);
    ctx.fillStyle = gold(0.22);
    ctx.fill();
    ctx.strokeStyle = gold(0.98);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawText('内角和 > 180°', sx, sy + 4, '#fef3c7', 9.5, 700);

    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(lx + lw, ly + 12);
    ctx.lineTo(sx - 34, sy - 10);
    ctx.moveTo(lx + lw, ly + lh - 12);
    ctx.lineTo(sx - 34, sy + 6);
    ctx.strokeStyle = rgba(0.55);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.setLineDash([]);
    caption(pick('站在地球上，你脚下一小块地看起来完全是平的', '飞到太空拉远看，整个表面其实是弯曲的球面', '局部像平面、全局却弯曲的空间，在数学上就叫流形'), rgba(0.95), 172);
  },
};
