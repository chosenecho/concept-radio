import type { DisciplineDynamicMap } from './canvasUtils';

export const mathDynamic: DisciplineDynamicMap = {
  // 1. 导数与梯度：山坡曲线上的瞬时切线斜率
  'math-derivative-gradient': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    const f = (x: number) => 102 - 36 * Math.sin((x - 42) / 46) - 10 * Math.cos((x - 42) / 28);
    const df = (x: number) =>
      -(36 / 46) * Math.cos((x - 42) / 46) + (10 / 28) * Math.sin((x - 42) / 28);

    // Subtle baseline
    ctx.beginPath();
    ctx.moveTo(30, 144);
    ctx.lineTo(330, 144);
    ctx.strokeStyle = muted(0.35);
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw smooth hill curve
    ctx.beginPath();
    for (let x = 34; x <= 326; x += 3) {
      const y = f(x);
      if (x === 34) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(0.9);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Moving point along curve
    const u = phase === 0 ? 0.22 + Math.sin(t * 0.9) * 0.08 : (t * 0.16) % 1;
    const px = 54 + u * 250;
    const py = f(px);
    const slopeScreen = df(px); // dy/dx in screen coords (down is positive)
    const mathSlope = -slopeScreen; // intuitive upward slope

    // Secant vs tangent illustration
    if (phase === 0) {
      const dx = 42;
      const qx = px + dx;
      const qy = f(qx);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(qx, qy);
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 2;
      ctx.stroke();
      drawGlowDot(qx, qy, 3.8, gold(0.95), 8);
      drawText('割线 Δx', (px + qx) / 2, Math.min(py, qy) - 14, gold(0.95), 9.5, 700);
    } else {
      const len = 46;
      const norm = Math.hypot(1, slopeScreen);
      const vx = len / norm;
      const vy = (len * slopeScreen) / norm;
      const lineCol =
        Math.abs(mathSlope) < 0.18 ? gold(0.98) : mathSlope > 0 ? emerald(0.95) : rose(0.95);
      ctx.beginPath();
      ctx.moveTo(px - vx, py - vy);
      ctx.lineTo(px + vx, py + vy);
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    drawGlowDot(px, py, 5, '#ffffff', 12);

    // Top-right live slope readout box
    const badgeColor =
      Math.abs(mathSlope) < 0.18 ? gold(0.95) : mathSlope > 0 ? emerald(0.95) : rose(0.95);
    const dirLabel =
      Math.abs(mathSlope) < 0.18 ? '平顶 (导数=0)' : mathSlope > 0 ? '上坡 (导数>0)' : '下坡 (导数<0)';
    drawBox(222, 22, 112, 42, badgeColor, 'rgba(15, 23, 42, 0.9)', 7);
    drawText(`斜率 ${mathSlope >= 0 ? '+' : ''}${mathSlope.toFixed(2)}`, 278, 36, '#ffffff', 10.5, 700);
    drawText(dirLabel, 278, 53, badgeColor, 9.5, 700);

    drawText(
      phase === 0
        ? '先取两点连成割线，量出这一小段的平均坡度'
        : phase === 1
          ? '把两点距离无限缩小，割线就贴合成瞬时切线'
          : '导数就是这一瞬间的陡峭度，梯度指向最陡上坡方向',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 2. 积分累积：把曲线下面积切得越细，累加越精确
  'math-integral-accumulation': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox } = dc;

    const ax = 36;
    const baseY = 140;
    const chartW = 200;
    const curveY = (u: number) => baseY - (26 + 78 * Math.sin(u * Math.PI) + 14 * Math.sin(u * Math.PI * 2));

    // Axes
    ctx.beginPath();
    ctx.moveTo(ax, 34);
    ctx.lineTo(ax, baseY);
    ctx.lineTo(ax + chartW + 8, baseY);
    ctx.strokeStyle = muted(0.75);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Number of Riemann slices based on phase
    const slices = phase === 0 ? 5 : phase === 1 ? 14 : 42;
    const activeSweep = Math.min(1, ((t * 0.45) % 1.35));
    const drawnSlices = Math.max(1, Math.round(slices * activeSweep));
    const sliceW = chartW / slices;

    for (let i = 0; i < drawnSlices; i++) {
      const uMid = (i + 0.5) / slices;
      const topY = curveY(uMid);
      const x = ax + i * sliceW;
      ctx.fillStyle = phase === 2 ? rgba(0.45) : rgba(0.32);
      ctx.fillRect(x, topY, sliceW - (phase === 2 ? 0.3 : 1.2), baseY - topY);
      if (phase < 2) {
        ctx.strokeStyle = gold(0.8);
        ctx.lineWidth = 1;
        ctx.strokeRect(x, topY, sliceW - 1.2, baseY - topY);
      }
    }

    // Smooth curve on top
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const x = ax + u * chartW;
      const y = curveY(u);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Right accumulation meter
    drawBox(254, 38, 80, 102, phase === 2 ? emerald(0.85) : rgba(0.65), 'rgba(15, 23, 42, 0.85)', 8);
    drawText('切分数', 294, 54, muted(0.95), 9.5, 700);
    drawText(phase === 2 ? 'n → ∞' : `n = ${slices}`, 294, 74, gold(0.98), 13, 800);
    drawText('累计面积', 294, 98, muted(0.95), 9.5, 700);
    const pct = Math.round(activeSweep * 100);
    drawText(`${pct}%`, 294, 118, emerald(0.95), 13, 800);

    drawText(
      phase === 0
        ? '曲边面积不好直接算，先用几根宽长方形粗略拼出来'
        : phase === 1
          ? '把长方形越切越细，锯齿误差迅速变小'
          : '切成无穷多条细丝累加，就得到了精确的积分总量',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 3. 贝叶斯更新：新证据到来，先验分布更新为更笃定的后验分布
  'math-bayesian-update': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawArrow, drawGlowDot } = dc;

    const baseY = 140;
    ctx.beginPath();
    ctx.moveTo(32, baseY);
    ctx.lineTo(328, baseY);
    ctx.strokeStyle = muted(0.5);
    ctx.lineWidth = 1.3;
    ctx.stroke();

    const drawBell = (
      mu: number,
      sigma: number,
      amp: number,
      stroke: string,
      fill: string,
      dashed = false
    ) => {
      ctx.save();
      if (dashed) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(36, baseY);
      for (let x = 36; x <= 324; x += 3) {
        const z = (x - mu) / sigma;
        const y = baseY - amp * Math.exp(-0.5 * z * z);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(324, baseY);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();

      ctx.beginPath();
      for (let x = 36; x <= 324; x += 3) {
        const z = (x - mu) / sigma;
        const y = baseY - amp * Math.exp(-0.5 * z * z);
        if (x === 36) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    };

    // Prior curve (wide, uncertain)
    drawBell(124, 42, 56, muted(0.9), muted(0.14), phase >= 1);
    drawText('先验猜测', 98, 70, muted(0.95), 9.5, 700);

    // Evidence pulse at x = 236
    const evX = 236;
    if (phase >= 1) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 4);
      ctx.beginPath();
      ctx.moveTo(evX, 46);
      ctx.lineTo(evX, baseY);
      ctx.strokeStyle = gold(0.65 + pulse * 0.3);
      ctx.lineWidth = 2;
      ctx.stroke();
      drawGlowDot(evX, 46, 4.5, '#fbbf24', 10);
      drawText('新证据', evX + 26, 44, gold(0.98), 10, 700);
    }

    // Posterior curve morphing toward evidence & sharpening
    const shift = phase === 0 ? 0 : phase === 1 ? 0.55 + Math.sin(t * 2) * 0.12 : 1;
    if (shift > 0) {
      const mu = 124 + (206 - 124) * shift;
      const sigma = 42 - (42 - 22) * shift;
      const amp = 56 + (96 - 56) * shift;
      drawBell(mu, sigma, amp, emerald(0.95), emerald(0.24), false);
      drawText('后验更新', mu, baseY - amp - 12, emerald(0.98), 10, 700);
      drawArrow(134, 86, mu - 18, baseY - amp * 0.72, gold(0.9), 1.6);
    }

    drawText(
      phase === 0
        ? '没看证据前，你心里只有一个宽泛模糊的先验猜测'
        : phase === 1
          ? '新证据突然出现，把你的判断往证据方向拉过去'
          : '结合先验与证据，新信念更窄、更尖、也更笃定',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 4. 马尔可夫链：晴/阴/雨状态跳转，下一步只看现在
  'math-markov-chain': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawArrow, drawGlowDot } = dc;

    const nodes = [
      { label: '晴天', x: 96, y: 58, col: gold(0.95) },
      { label: '多云', x: 264, y: 58, col: muted(0.95) },
      { label: '下雨', x: 180, y: 126, col: rgba(0.95) },
    ];

    // Transition edges
    drawArrow(122, 52, 238, 52, muted(0.75), 1.5);
    drawText('0.3', 180, 41, muted(0.95), 9.5, 700);

    drawArrow(238, 64, 122, 64, gold(0.75), 1.5);
    drawText('0.4', 180, 75, gold(0.9), 9.5, 700);

    drawArrow(248, 76, 198, 112, rgba(0.8), 1.5);
    drawText('0.6', 238, 102, rgba(0.95), 9.5, 700);

    drawArrow(162, 112, 112, 76, emerald(0.8), 1.5);
    drawText('0.5', 120, 102, emerald(0.95), 9.5, 700);

    // Deterministic hop sequence: 0 -> 1 -> 2 -> 0
    const cycle = (t * 0.75) % 3;
    const fromIdx = Math.floor(cycle);
    const toIdx = (fromIdx + 1) % 3;
    const segU = cycle - fromIdx;

    // Draw state circles
    nodes.forEach((n, idx) => {
      const isCurrent = idx === fromIdx && segU < 0.35;
      const isNext = idx === toIdx && segU > 0.75;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
      ctx.fillStyle = isCurrent || isNext ? 'rgba(30, 41, 59, 0.95)' : 'rgba(15, 23, 42, 0.85)';
      ctx.fill();
      ctx.strokeStyle = n.col;
      ctx.lineWidth = isCurrent || isNext ? 2.6 : 1.5;
      ctx.stroke();
      drawText(n.label, n.x, n.y, '#ffffff', 11, 700);
    });

    // Moving state token
    const moveU = Math.max(0, Math.min(1, (segU - 0.2) / 0.65));
    const tx = nodes[fromIdx].x + (nodes[toIdx].x - nodes[fromIdx].x) * moveU;
    const ty = nodes[fromIdx].y + (nodes[toIdx].y - nodes[fromIdx].y) * moveU;
    drawGlowDot(tx, ty, 5.2, '#ffffff', 12);

    // Memoryless tag
    if (phase === 1) {
      drawText('忘掉昨天 → 只看今天', 180, 24, gold(0.95), 10, 700);
    } else if (phase === 2) {
      drawText('长期跳转收敛到稳态概率', 180, 24, emerald(0.95), 10, 700);
    } else {
      drawText('按箭头概率随机跳转', 180, 24, rgba(0.95), 10, 700);
    }

    drawText(
      phase === 0
        ? '天气在晴、阴、雨之间，按固定概率一步步跳转'
        : phase === 1
          ? '明天是否下雨只取决于今天，跟上周天气毫无关系'
          : '这种“无记忆”跳转跑久了，各状态比例会趋于稳定',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 5. 拓扑同胚：甜甜圈连续揉捏成咖啡杯，唯一的洞始终不变
  'math-topological-homeomorphism': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText } = dc;

    // Smooth morph factor m: 0 = donut, 1 = coffee mug
    const m =
      phase === 0
        ? 0.05 + 0.05 * Math.sin(t * 2)
        : phase === 1
          ? 0.5 + 0.45 * Math.sin(t * 1.6)
          : 0.95 + 0.05 * Math.sin(t * 2);

    const cx = 180;
    const cy = 92;

    // Labels on left & right
    drawText('甜甜圈', 62, 34, m < 0.5 ? gold(0.98) : muted(0.65), 10.5, 700);
    drawText('咖啡杯', 298, 34, m >= 0.5 ? gold(0.98) : muted(0.65), 10.5, 700);
    drawText('洞数 = 1 (拓扑不变量)', 180, 28, emerald(0.98), 10, 700);

    // Draw morphing outer body (torus -> mug cylinder)
    const bodyLeft = cx - 48 - m * 12;
    const bodyRight = cx + 48 - m * 36;
    const bodyTop = cy - 36 - m * 4;
    const bodyBot = cy + 36 + m * 4;
    const bodyW = bodyRight - bodyLeft;
    const bodyH = bodyBot - bodyTop;
    const cornerR = 36 * (1 - m) + 10 * m;

    // Handle / right side loop emerging as m -> 1
    const holeCx = cx + m * 42;
    const holeCy = cy;
    const holeRx = 18 * (1 - m) + 16 * m;
    const holeRy = 14 * (1 - m) + 18 * m;

    // Draw handle outer arc when mug forms
    if (m > 0.15) {
      ctx.beginPath();
      ctx.ellipse(holeCx, holeCy, holeRx + 11, holeRy + 11, 0, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.strokeStyle = rgba(0.9);
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Main body shape
    ctx.beginPath();
    ctx.roundRect(bodyLeft, bodyTop, bodyW, bodyH, cornerR);
    ctx.fillStyle = rgba(0.32);
    ctx.fill();
    ctx.strokeStyle = rgba(0.95);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Mug top rim depression (not a hole!)
    if (m > 0.35) {
      ctx.beginPath();
      ctx.ellipse(bodyLeft + bodyW / 2, bodyTop + 6, bodyW * 0.42, 7 * m, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(7, 11, 20, 0.78)';
      ctx.fill();
      ctx.strokeStyle = muted(0.75);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      drawText('凹坑≠洞', bodyLeft + bodyW / 2, bodyTop - 10, muted(0.9), 9, 600);
    }

    // The ONE invariant hole (highlighted in glowing gold!)
    ctx.beginPath();
    ctx.ellipse(holeCx, holeCy, holeRx, holeRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#070b14';
    ctx.fill();
    ctx.strokeStyle = gold(0.98);
    ctx.lineWidth = 2.6;
    ctx.stroke();
    drawText('1个洞', holeCx, holeCy, gold(0.98), 9.5, 700);

    drawText(
      phase === 0
        ? '甜甜圈中间有一个贯通的洞，像一块橡皮泥'
        : phase === 1
          ? '不撕裂也不粘合，把一侧压出杯口、把洞挤到杯把'
          : '洞的数量没变，在拓扑学眼里甜甜圈和咖啡杯完全一样',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 6. 流形与非欧曲率：局部放大是平面，全局视角是球面
  'math-manifold-curvature': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox } = dc;

    // Left: Local flat Euclidean patch
    const lx = 30;
    const ly = 38;
    const lw = 114;
    const lh = 104;
    drawText('局部放大：平面', lx + lw / 2, 26, emerald(0.95), 10, 700);
    drawBox(lx, ly, lw, lh, phase === 0 ? emerald(0.95) : muted(0.45), 'rgba(15, 23, 42, 0.85)', 8);

    // Flat grid inside left box
    ctx.strokeStyle = muted(0.22);
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(lx + (lw / 4) * i, ly + 4);
      ctx.lineTo(lx + (lw / 4) * i, ly + lh - 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(lx + 4, ly + (lh / 4) * i);
      ctx.lineTo(lx + lw - 4, ly + (lh / 4) * i);
      ctx.stroke();
    }

    // Flat triangle
    ctx.beginPath();
    ctx.moveTo(lx + 57, ly + 22);
    ctx.lineTo(lx + 24, ly + 78);
    ctx.lineTo(lx + 90, ly + 78);
    ctx.closePath();
    ctx.fillStyle = emerald(0.18);
    ctx.fill();
    ctx.strokeStyle = emerald(0.95);
    ctx.lineWidth = 2;
    ctx.stroke();
    drawText('内角和 = 180°', lx + lw / 2, ly + 92, '#ffffff', 9.5, 700);

    // Right: Global curved sphere
    const sx = 266;
    const sy = 90;
    const sr = 48;
    drawText('全局视角：球面', sx, 26, gold(0.95), 10, 700);

    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = rgba(0.16);
    ctx.fill();
    ctx.strokeStyle = phase >= 1 ? rgba(0.95) : muted(0.55);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rotating longitude ellipses
    const spin = Math.sin(t * 0.8) * 10;
    ctx.strokeStyle = muted(0.32);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(sx, sy, Math.max(8, 22 + spin), sr, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx, sy, sr, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Curved spherical triangle (bulging sides!)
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

    // Connecting zoom lines from small patch on globe to left box
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = rgba(0.55);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lx + lw, ly + 12);
    ctx.lineTo(sx - 34, sy - 10);
    ctx.moveTo(lx + lw, ly + lh - 12);
    ctx.lineTo(sx - 34, sy + 6);
    ctx.stroke();
    ctx.restore();

    drawText(
      phase === 0
        ? '站在地球上，你脚下一小块地看起来完全是平的'
        : phase === 1
          ? '飞到太空拉远看，整个表面其实是弯曲的球面'
          : '局部像平面、全局却弯曲的空间，在数学上就叫流形',
      180,
      172,
      rgba(0.95),
      10
    );
  },
};
