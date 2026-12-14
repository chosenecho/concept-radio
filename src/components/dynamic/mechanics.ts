import type { DisciplineDynamicMap } from './canvasUtils';

function drawGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  teeth: number,
  angle: number,
  stroke: string,
  fill: string
) {
  const outer = r + 5;
  const inner = r - 4;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = angle + (i * Math.PI * 2) / teeth;
    const step = (Math.PI * 2) / teeth;
    const pts: [number, number][] = [
      [cx + Math.cos(a0) * inner, cy + Math.sin(a0) * inner],
      [cx + Math.cos(a0 + step * 0.22) * outer, cy + Math.sin(a0 + step * 0.22) * outer],
      [cx + Math.cos(a0 + step * 0.5) * outer, cy + Math.sin(a0 + step * 0.5) * outer],
      [cx + Math.cos(a0 + step * 0.72) * inner, cy + Math.sin(a0 + step * 0.72) * inner],
    ];
    if (i === 0) ctx.moveTo(pts[0][0], pts[0][1]);
    else ctx.lineTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.lineTo(pts[3][0], pts[3][1]);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Center hub
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export const mechanicsDynamic: DisciplineDynamicMap = {
  'mech-gear-torque': (dc) => {
    const { ctx, t, phase, accent, gold, emerald, muted, drawText, drawPill } = dc;

    // 1:2 gear ratio (8 teeth vs 16 teeth, pitch r=24 & r=48, center distance=72)
    const ang1 = t * 2.2;
    const ang2 = -ang1 * 0.5 + Math.PI / 16;

    drawPill(
      phase === 0 ? '小轮驱动 (8齿)：高转速' : phase === 1 ? '大轮输出 (16齿)：扭矩 ×2' : '功率守恒：P = 扭矩 × 转速',
      180,
      24,
      phase === 1 ? gold(0.95) : phase === 2 ? emerald(0.9) : accent
    );

    drawGear(ctx, 134, 92, 24, 8, ang1, accent, 'rgba(56,189,248,0.16)');
    drawGear(ctx, 206, 92, 48, 16, ang2, gold(0.95), 'rgba(251,191,36,0.14)');

    // Side callouts (well clear of gears)
    drawText('主动小轮', 58, 70, accent, 10, 700);
    drawText('转速 2×', 58, 88, '#f8fafc', 10, 600);
    drawText('扭矩 1×', 58, 104, muted(0.85), 9.5, 500);

    drawText('从动大轮', 304, 70, gold(0.95), 10, 700);
    drawText('转速 1×', 304, 88, muted(0.85), 9.5, 500);
    drawText('扭矩 2×', 304, 104, emerald(0.95), 10.5, 700);

    const caption =
      phase === 0
        ? '小齿轮高速旋转，通过齿面啮合带动大齿轮'
        : phase === 1
          ? '大齿轮转速减半，但输出扭矩成倍放大'
          : '能量守恒：牺牲速度换取巨力（如汽车低速爬坡）';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'mech-hydraulic-pascal': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    const cycle = (Math.sin(t * 2.2) + 1) * 0.5; // 0..1
    const dy1 = cycle * 24;
    const dy2 = -cycle * 10; // wider area => shorter stroke

    // U-shaped hydraulic fluid channel
    const y1 = 64 + dy1;
    const y2 = 86 + dy2;

    ctx.beginPath();
    ctx.moveTo(74, y1);
    ctx.lineTo(106, y1);
    ctx.lineTo(106, 126);
    ctx.lineTo(206, 126);
    ctx.lineTo(206, y2);
    ctx.lineTo(294, y2);
    ctx.lineTo(294, 148);
    ctx.lineTo(74, 148);
    ctx.closePath();
    ctx.fillStyle = rgba(0.26);
    ctx.fill();

    // Cylinder walls
    ctx.strokeStyle = muted(0.75);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(74, 42);
    ctx.lineTo(74, 148);
    ctx.lineTo(294, 148);
    ctx.lineTo(294, 42);
    ctx.moveTo(106, 42);
    ctx.lineTo(106, 126);
    ctx.lineTo(206, 126);
    ctx.lineTo(206, 42);
    ctx.stroke();

    // Small piston (left)
    drawBox(75, y1 - 8, 30, 8, accent, 'rgba(56,189,248,0.65)', 2);
    drawArrow(90, y1 - 32, 90, y1 - 12, accent, 2);
    drawText('小力 F₁', 50, 54, accent, 10, 700);
    drawText('面积 A₁', 90, 158, muted(0.85), 9, 500);

    // Large piston (right) + Heavy load
    drawBox(207, y2 - 8, 86, 8, gold(0.95), 'rgba(251,191,36,0.65)', 2);
    drawBox(222, y2 - 36, 56, 26, gold(0.95), 'rgba(251,191,36,0.22)', 5);
    drawText('重物', 250, y2 - 23, gold(1), 10, 700);
    drawArrow(314, y2 + 4, 314, y2 - 26, emerald(0.95), 2.8);
    drawText('巨力 F₂', 322, 54, emerald(0.95), 10, 700);
    drawText('面积 A₂ (3×)', 250, 158, muted(0.85), 9, 500);

    // Pressure transmission dots
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.6 + i * 0.25) % 1;
      const px = 90 + u * 160;
      drawGlowDot(px, 137, 2.8, phase === 1 ? gold(1) : accent, 8);
    }
    drawText('压强 P 处处相等', 156, 114, phase === 1 ? gold(0.95) : muted(0.9), 9.5, 600);

    const caption =
      phase === 0
        ? '小活塞向下施力 F₁，在密闭液体中产生压强 P'
        : phase === 1
          ? '帕斯卡定律：压强 P 向各方向无损传递至大活塞'
          : '大面积把压强放大为巨力 F₂，代价是行程按比例缩短';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'mech-resonance-damping': (dc) => {
    const { ctx, t, phase, accent, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawGlowDot } = dc;

    const pillText =
      phase === 0 ? '非共振频率：小幅平稳振动' : phase === 1 ? '触发共振！振幅剧烈放大' : '加入阻尼：能量耗散迅速衰减';
    drawPill(pillText, 180, 24, phase === 1 ? rose(0.95) : phase === 2 ? emerald(0.9) : accent);

    // Left: Spring + Mass block (x: 42..106)
    const cy = 94;
    const amp = phase === 1 ? 30 : phase === 2 ? 22 * Math.exp(-((t * 0.7) % 1) * 2.2) : 10;
    const disp = Math.sin(t * (phase === 1 ? 5.2 : 4.0)) * amp;
    const massY = cy + disp;

    // Top anchor bar
    ctx.strokeStyle = muted(0.75);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(44, 44);
    ctx.lineTo(96, 44);
    ctx.stroke();

    // Zigzag spring from y=44 to massY - 12
    const coils = 7;
    const topY = 44;
    const botY = massY - 12;
    ctx.beginPath();
    ctx.moveTo(70, topY);
    for (let i = 1; i < coils; i++) {
      const sy = topY + ((botY - topY) * i) / coils;
      const sx = 70 + (i % 2 === 0 ? -10 : 10);
      ctx.lineTo(sx, sy);
    }
    ctx.lineTo(70, botY);
    ctx.strokeStyle = phase === 1 ? rose(0.9) : phase === 2 ? emerald(0.9) : accent;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Mass block
    drawBox(52, massY - 12, 36, 24, phase === 1 ? rose(0.95) : gold(0.9), 'rgba(15,23,42,0.9)', 5);
    drawText('m', 70, massY, '#f8fafc', 11, 700);

    // Right: Real-time waveform plotter (x: 132..330, cy: 94)
    ctx.strokeStyle = muted(0.35);
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(132, cy);
    ctx.lineTo(330, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Danger bounds in resonance phase
    if (phase === 1) {
      ctx.strokeStyle = rose(0.45);
      ctx.beginPath();
      ctx.moveTo(132, cy - 32);
      ctx.lineTo(330, cy - 32);
      ctx.moveTo(132, cy + 32);
      ctx.lineTo(330, cy + 32);
      ctx.stroke();
    }

    ctx.beginPath();
    for (let x = 132; x <= 330; x += 2) {
      const frac = (x - 132) / 198;
      let env = 10;
      if (phase === 1) env = 10 + frac * 24;
      else if (phase === 2) env = 30 * Math.exp(-frac * 2.8);
      const y = cy + Math.sin(frac * 24 - t * 4.5) * env;
      if (x === 132) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = phase === 1 ? rose(0.95) : phase === 2 ? emerald(0.95) : accent;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Live connector dot
    drawGlowDot(132, massY, 3.6, phase === 1 ? rose(1) : phase === 2 ? emerald(1) : gold(1), 10);

    const caption =
      phase === 0
        ? '外力频率远离固有频率时，系统仅小幅晃动'
        : phase === 1
          ? '频率吻合引发共振，微小推力叠加成破坏性巨振'
          : '阻尼器吸收振动能量，使振幅按指数迅速平稳';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'mech-bernoulli': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawGlowDot } = dc;

    const cy = 116;
    const wideH = 26;
    const narrowH = 12;

    // Venturi tube top & bottom walls (x: 34..326)
    const pipeHalf = (x: number) => {
      const d = Math.abs(x - 180);
      if (d < 26) return narrowH;
      if (d < 62) {
        const k = (d - 26) / 36;
        return narrowH + (wideH - narrowH) * (0.5 - 0.5 * Math.cos(k * Math.PI));
      }
      return wideH;
    };

    // Fill tube
    ctx.beginPath();
    for (let x = 34; x <= 326; x += 4) {
      const y = cy - pipeHalf(x);
      if (x === 34) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let x = 326; x >= 34; x -= 4) {
      ctx.lineTo(x, cy + pipeHalf(x));
    }
    ctx.closePath();
    ctx.fillStyle = rgba(0.12);
    ctx.fill();

    // Stroke tube walls
    for (const sign of [-1, 1] as const) {
      ctx.beginPath();
      for (let x = 34; x <= 326; x += 4) {
        const y = cy + sign * pipeHalf(x);
        if (x === 34) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = muted(0.75);
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Two vertical pressure gauges: Wide (x=88) and Narrow (x=180)
    const drawGauge = (gx: number, baseY: number, colH: number, color: string, label: string) => {
      const topY = 30;
      ctx.strokeStyle = muted(0.6);
      ctx.lineWidth = 1.4;
      ctx.strokeRect(gx - 8, topY, 16, baseY - topY);
      ctx.fillStyle = color;
      ctx.fillRect(gx - 6, baseY - colH, 12, colH);
      drawText(label, gx, 21, color, 9.5, 700);
    };

    const pulse = Math.sin(t * 3) * 1.5;
    drawGauge(88, cy - wideH, 48 + pulse, emerald(0.85), '高压 P₁');
    drawGauge(180, cy - narrowH, 18 - pulse, rose(0.9), '低压 P₂');

    // Streamline particles accelerating in the throat
    for (let i = 0; i < 12; i++) {
      const lane = ((i % 3) - 1) * 0.58;
      // Non-linear x mapping so particles visually speed up in center
      const raw = (t * 0.42 + i / 12) % 1;
      const x = 40 + raw * 280;
      const h = pipeHalf(x);
      const y = cy + lane * (h - 4);
      const inThroat = Math.abs(x - 180) < 34;
      drawGlowDot(x, y, inThroat ? 3.4 : 2.6, inThroat ? gold(1) : accent, inThroat ? 10 : 6);
    }

    drawText('慢速 v₁', 88, 154, muted(0.9), 9.5, 600);
    drawText('高速 v₂ ↑', 180, 154, gold(0.95), 10, 700);
    drawText('慢速 v₁', 274, 154, muted(0.9), 9.5, 600);

    const caption =
      phase === 0
        ? '流体经过缩窄管口，截面积变小被迫猛然加速'
        : phase === 1
          ? '流速越快压强越低，中间测压液柱明显跌落'
          : '压能转化为动能，这正是飞机机翼升力的来源';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'mech-reynolds-flow': (dc) => {
    const { ctx, t, phase, gold, rose, emerald, muted, drawText, drawPill, drawGlowDot } = dc;

    const pillText =
      phase === 0 ? 'Re < 2300 · 层流 (平滑有序)' : phase === 1 ? 'Re ≈ 3000 · 过渡流 (开始失稳)' : 'Re > 4000 · 湍流 (剧烈涡旋)';
    drawPill(pillText, 180, 24, phase === 0 ? emerald(0.9) : phase === 1 ? gold(0.9) : rose(0.95));

    // Pipe walls (x: 34..326, y: 46..142)
    ctx.strokeStyle = muted(0.65);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(34, 46);
    ctx.lineTo(326, 46);
    ctx.moveTo(34, 142);
    ctx.lineTo(326, 142);
    ctx.stroke();

    // 5 streamlines
    const lanes = [62, 78, 94, 110, 126];
    const lineColor = phase === 0 ? emerald(0.85) : phase === 1 ? gold(0.85) : rose(0.85);

    lanes.forEach((baseY, idx) => {
      ctx.beginPath();
      for (let x = 38; x <= 322; x += 4) {
        const prog = (x - 38) / 284;
        let dy = 0;
        if (phase === 1) {
          dy = Math.sin(x * 0.065 - t * 5 + idx) * (2 + prog * 7);
        } else if (phase === 2) {
          dy =
            Math.sin(x * 0.09 - t * 7.5 + idx * 1.7) * 9 +
            Math.cos(x * 0.17 + t * 5.2 - idx) * 6;
        }
        const y = Math.max(51, Math.min(137, baseY + dy));
        if (x === 38) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1.7;
      ctx.stroke();

      // Moving fluid tracer dot on each lane
      const speed = phase === 0 ? 55 : phase === 1 ? 82 : 118;
      const px = 40 + ((t * speed + idx * 54) % 280);
      const prog = (px - 38) / 284;
      let dy = 0;
      if (phase === 1) dy = Math.sin(px * 0.065 - t * 5 + idx) * (2 + prog * 7);
      else if (phase === 2)
        dy = Math.sin(px * 0.09 - t * 7.5 + idx * 1.7) * 9 + Math.cos(px * 0.17 + t * 5.2 - idx) * 6;
      drawGlowDot(px, Math.max(51, Math.min(137, baseY + dy)), 2.8, lineColor, 8);
    });

    // Extra eddy swirls in turbulent phase
    if (phase === 2) {
      for (const [ex, ey] of [
        [152, 74],
        [232, 112],
        [278, 76],
      ]) {
        const ang = t * 6 + ex;
        ctx.beginPath();
        ctx.arc(ex, ey, 9, ang, ang + Math.PI * 1.45);
        ctx.strokeStyle = gold(0.8);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    const caption =
      phase === 0
        ? '粘性力占主导，流体分层平行滑行、阻力极小'
        : phase === 1
          ? '流速加快接近临界雷诺数，扰动开始放大'
          : '惯性力压倒粘性力，形成混沌涡旋与剧烈混合';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'mech-carnot-efficiency': (dc) => {
    const { ctx, t, phase, accent, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    // Left side: Heat Engine flow (x: 34..166)
    drawBox(42, 24, 96, 26, rose(0.9), 'rgba(244,63,94,0.18)', 6);
    drawText('高温热源 T_H', 90, 37, rose(0.95), 10, 700);

    // Engine circle
    const ex = 90;
    const ey = 88;
    ctx.beginPath();
    ctx.arc(ex, ey, 20, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15,23,42,0.9)';
    ctx.fill();
    ctx.strokeStyle = gold(0.9);
    ctx.lineWidth = 2;
    ctx.stroke();
    drawText('热机', ex, ey, '#f8fafc', 10, 700);

    // Cold reservoir
    drawBox(42, 128, 96, 26, accent, 'rgba(56,189,248,0.16)', 6);
    drawText('低温冷源 T_C', 90, 141, accent, 10, 700);

    // Arrows: Q_H down, Q_C down, W right
    drawArrow(90, 50, 90, 66, rose(0.9), 2);
    drawArrow(90, 108, 90, 125, accent, 2);
    drawArrow(110, 88, 152, 88, emerald(0.95), 2.4);
    drawText('做功 W', 136, 75, emerald(0.95), 9.5, 700);
    drawText('废热 Q_C', 120, 118, accent, 9, 600);

    // Animated heat/work energy dots
    const u = (t * 0.85) % 1;
    drawGlowDot(90, 50 + u * 16, 3, rose(1), 8);
    drawGlowDot(90, 108 + u * 17, 2.8, accent, 8);
    drawGlowDot(110 + u * 40, 88, 3.2, emerald(1), 10);

    // Right side: P-V Carnot loop (x: 186..332, y: 30..146)
    ctx.strokeStyle = muted(0.45);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(196, 34);
    ctx.lineTo(196, 134);
    ctx.lineTo(328, 134);
    ctx.stroke();
    drawText('P', 188, 38, muted(0.9), 9.5, 700);
    drawText('V', 326, 144, muted(0.9), 9.5, 700);

    // 4-point Carnot loop
    const p1 = { x: 214, y: 48 };
    const p2 = { x: 280, y: 66 };
    const p3 = { x: 312, y: 112 };
    const p4 = { x: 234, y: 100 };

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.quadraticCurveTo(246, 62, p2.x, p2.y);
    ctx.quadraticCurveTo(298, 90, p3.x, p3.y);
    ctx.quadraticCurveTo(270, 110, p4.x, p4.y);
    ctx.quadraticCurveTo(222, 76, p1.x, p1.y);
    ctx.fillStyle = 'rgba(52,211,153,0.14)';
    ctx.fill();
    ctx.strokeStyle = gold(0.9);
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Moving state dot tracing the 4 strokes
    const seg = (t * 0.6) % 1;
    const pts = [p1, p2, p3, p4, p1];
    const idx = Math.floor(seg * 4);
    const local = seg * 4 - idx;
    const dx = pts[idx].x + (pts[idx + 1].x - pts[idx].x) * local;
    const dy = pts[idx].y + (pts[idx + 1].y - pts[idx].y) * local;
    drawGlowDot(dx, dy, 3.8, phase === 2 ? emerald(1) : gold(1), 10);

    drawText('η = 1 - T_C / T_H', 264, 150, phase === 2 ? emerald(0.95) : gold(0.95), 10, 700);

    const caption =
      phase === 0
        ? '热机从高温热源吸热膨胀，推动活塞对外做功'
        : phase === 1
          ? '受热力学第二定律限制，必须向冷源排放废热'
          : '温差越大效率上限越高，绝不可能达到 100%';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },
};
