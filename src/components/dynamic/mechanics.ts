import type { DisciplineDynamicMap } from './canvasUtils';

function drawGear(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, teeth: number, angle: number, stroke: string, fill: string) {
  const outer = r + 5;
  const inner = r - 4;
  const step = (Math.PI * 2) / teeth;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = angle + i * step;
    const x0 = cx + Math.cos(a) * inner;
    const y0 = cy + Math.sin(a) * inner;
    if (i === 0) ctx.moveTo(x0, y0);
    else ctx.lineTo(x0, y0);
    ctx.lineTo(cx + Math.cos(a + step * 0.22) * outer, cy + Math.sin(a + step * 0.22) * outer);
    ctx.lineTo(cx + Math.cos(a + step * 0.5) * outer, cy + Math.sin(a + step * 0.5) * outer);
    ctx.lineTo(cx + Math.cos(a + step * 0.72) * inner, cy + Math.sin(a + step * 0.72) * inner);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15,23,42,0.95)';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export const mechanicsDynamic: DisciplineDynamicMap = {
  'mech-gear-torque': ({ ctx, t, accent, gold, emerald, muted, drawText, drawPill, caption, pick }) => {
    const ang1 = t * 2.2;
    drawPill(pick('小轮驱动 (8齿)：高转速', '大轮输出 (16齿)：扭矩 ×2', '功率守恒：P = 扭矩 × 转速'), 180, 24, pick(accent, gold(0.95), emerald(0.9)));
    drawGear(ctx, 134, 92, 24, 8, ang1, accent, 'rgba(56,189,248,0.16)');
    drawGear(ctx, 206, 92, 48, 16, -ang1 * 0.5 + Math.PI / 16, gold(0.95), 'rgba(251,191,36,0.14)');
    drawText('主动小轮', 58, 70, accent, 10, 700);
    drawText('转速 2×', 58, 88, '#f8fafc', 10, 600);
    drawText('扭矩 1×', 58, 104, muted(0.85), 9.5, 500);
    drawText('从动大轮', 304, 70, gold(0.95), 10, 700);
    drawText('转速 1×', 304, 88, muted(0.85), 9.5, 500);
    drawText('扭矩 2×', 304, 104, emerald(0.95), 10.5, 700);
    caption(pick('小齿轮高速旋转，通过齿面啮合带动大齿轮', '大齿轮转速减半，但输出扭矩成倍放大', '能量守恒：牺牲速度换取巨力（如汽车低速爬坡）'), muted(0.95), 172);
  },

  'mech-hydraulic-pascal': ({ ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, poly, caption, pick }) => {
    const cyc = (Math.sin(t * 2.2) + 1) * 0.5;
    const y1 = 64 + cyc * 24;
    const y2 = 86 - cyc * 10;
    poly([[74, y1], [106, y1], [106, 126], [206, 126], [206, y2], [294, y2], [294, 148], [74, 148]], undefined, 0, rgba(0.26), true);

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

    drawBox(75, y1 - 8, 30, 8, accent, 'rgba(56,189,248,0.65)', 2);
    drawArrow(90, y1 - 32, 90, y1 - 12, accent, 2);
    drawText('小力 F₁', 50, 54, accent, 10, 700);
    drawText('面积 A₁', 90, 158, muted(0.85), 9, 500);

    drawBox(207, y2 - 8, 86, 8, gold(0.95), 'rgba(251,191,36,0.65)', 2);
    drawBox(222, y2 - 36, 56, 26, gold(0.95), 'rgba(251,191,36,0.22)', 5);
    drawText('重物', 250, y2 - 23, gold(1), 10, 700);
    drawArrow(314, y2 + 4, 314, y2 - 26, emerald(0.95), 2.8);
    drawText('巨力 F₂', 322, 54, emerald(0.95), 10, 700);
    drawText('面积 A₂ (3×)', 250, 158, muted(0.85), 9, 500);

    for (let i = 0; i < 4; i++) drawGlowDot(90 + ((t * 0.6 + i * 0.25) % 1) * 160, 137, 2.8, phase === 1 ? gold(1) : accent);
    drawText('压强 P 处处相等', 156, 114, phase === 1 ? gold(0.95) : muted(0.9), 9.5, 600);
    caption(pick('小活塞向下施力 F₁，在密闭液体中产生压强 P', '帕斯卡定律：压强 P 向各方向无损传递至大活塞', '大面积把压强放大为巨力 F₂，代价是行程按比例缩短'), muted(0.95), 172);
  },

  'mech-resonance-damping': ({ ctx, t, phase, accent, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawGlowDot, line, caption, pick }) => {
    const col = pick(accent, rose(0.95), emerald(0.95));
    drawPill(pick('非共振频率：小幅平稳振动', '触发共振！振幅剧烈放大', '加入阻尼：能量耗散迅速衰减'), 180, 24, col);
    const cy = 94;
    const amp = phase === 1 ? 30 : phase === 2 ? 22 * Math.exp(-((t * 0.7) % 1) * 2.2) : 10;
    const massY = cy + Math.sin(t * (phase === 1 ? 5.2 : 4.0)) * amp;

    line(44, 44, 96, 44, muted(0.75), 2.4);
    ctx.beginPath();
    ctx.moveTo(70, 44);
    for (let i = 1; i < 7; i++) ctx.lineTo(70 + (i % 2 === 0 ? -10 : 10), 44 + ((massY - 56) * i) / 7);
    ctx.lineTo(70, massY - 12);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    drawBox(52, massY - 12, 36, 24, phase === 1 ? rose(0.95) : gold(0.9), 'rgba(15,23,42,0.9)', 5);
    drawText('m', 70, massY, '#f8fafc', 11, 700);
    line(132, cy, 330, cy, muted(0.35), 1, [3, 3]);
    if (phase === 1) {
      line(132, cy - 32, 330, cy - 32, rose(0.45), 1);
      line(132, cy + 32, 330, cy + 32, rose(0.45), 1);
    }

    ctx.beginPath();
    for (let x = 132; x <= 330; x += 2) {
      const f = (x - 132) / 198;
      const env = phase === 1 ? 10 + f * 24 : phase === 2 ? 30 * Math.exp(-f * 2.8) : 10;
      const y = cy + Math.sin(f * 24 - t * 4.5) * env;
      if (x === 132) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawGlowDot(132, massY, 3.6, pick(gold(1), rose(1), emerald(1)));
    caption(pick('外力频率远离固有频率时，系统仅小幅晃动', '频率吻合引发共振，微小推力叠加成破坏性巨振', '阻尼器吸收振动能量，使振幅按指数迅速平稳'), muted(0.95), 172);
  },

  'mech-bernoulli': ({ ctx, t, accent, rgba, gold, rose, emerald, muted, drawText, drawGlowDot, caption, pick }) => {
    const cy = 116;
    const pipeHalf = (x: number) => {
      const d = Math.abs(x - 180);
      return d < 26 ? 12 : d < 62 ? 12 + 14 * (0.5 - 0.5 * Math.cos(((d - 26) / 36) * Math.PI)) : 26;
    };
    ctx.beginPath();
    for (let x = 34; x <= 326; x += 4) {
      if (x === 34) ctx.moveTo(x, cy - pipeHalf(x));
      else ctx.lineTo(x, cy - pipeHalf(x));
    }
    for (let x = 326; x >= 34; x -= 4) ctx.lineTo(x, cy + pipeHalf(x));
    ctx.closePath();
    ctx.fillStyle = rgba(0.12);
    ctx.fill();

    ctx.beginPath();
    for (const s of [-1, 1] as const) {
      for (let x = 34; x <= 326; x += 4) {
        if (x === 34) ctx.moveTo(x, cy + s * pipeHalf(x));
        else ctx.lineTo(x, cy + s * pipeHalf(x));
      }
    }
    ctx.strokeStyle = muted(0.75);
    ctx.lineWidth = 2;
    ctx.stroke();

    const gauge = (gx: number, baseY: number, h: number, col: string, label: string) => {
      ctx.strokeStyle = muted(0.6);
      ctx.lineWidth = 1.4;
      ctx.strokeRect(gx - 8, 30, 16, baseY - 30);
      ctx.fillStyle = col;
      ctx.fillRect(gx - 6, baseY - h, 12, h);
      drawText(label, gx, 21, col, 9.5, 700);
    };
    const p = Math.sin(t * 3) * 1.5;
    gauge(88, cy - 26, 48 + p, emerald(0.85), '高压 P₁');
    gauge(180, cy - 12, 18 - p, rose(0.9), '低压 P₂');

    for (let i = 0; i < 12; i++) {
      const x = 40 + ((t * 0.42 + i / 12) % 1) * 280;
      const inT = Math.abs(x - 180) < 34;
      drawGlowDot(x, cy + ((i % 3) - 1) * 0.58 * (pipeHalf(x) - 4), inT ? 3.4 : 2.6, inT ? gold(1) : accent);
    }
    drawText('慢速 v₁', 88, 154, muted(0.9), 9.5, 600);
    drawText('高速 v₂ ↑', 180, 154, gold(0.95), 10, 700);
    drawText('慢速 v₁', 274, 154, muted(0.9), 9.5, 600);
    caption(pick('流体经过缩窄管口，截面积变小被迫猛然加速', '流速越快压强越低，中间测压液柱明显跌落', '压能转化为动能，这正是飞机机翼升力的来源'), muted(0.95), 172);
  },

  'mech-reynolds-flow': ({ ctx, t, phase, gold, rose, emerald, muted, drawPill, drawGlowDot, caption, pick }) => {
    const col = pick(emerald(0.85), gold(0.85), rose(0.85));
    drawPill(pick('Re < 2300 · 层流 (平滑有序)', 'Re ≈ 3000 · 过渡流 (开始失稳)', 'Re > 4000 · 湍流 (剧烈涡旋)'), 180, 24, pick(emerald(0.9), gold(0.9), rose(0.95)));
    ctx.strokeStyle = muted(0.65);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(34, 46);
    ctx.lineTo(326, 46);
    ctx.moveTo(34, 142);
    ctx.lineTo(326, 142);
    ctx.stroke();

    const lanes = [62, 78, 94, 110, 126];
    const dyAt = (x: number, idx: number) => {
      if (phase === 1) return Math.sin(x * 0.065 - t * 5 + idx) * (2 + ((x - 38) / 284) * 7);
      if (phase === 2) return Math.sin(x * 0.09 - t * 7.5 + idx * 1.7) * 9 + Math.cos(x * 0.17 + t * 5.2 - idx) * 6;
      return 0;
    };
    ctx.beginPath();
    lanes.forEach((by, i) => {
      for (let x = 38; x <= 322; x += 4) {
        const y = Math.max(51, Math.min(137, by + dyAt(x, i)));
        if (x === 38) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    });
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.7;
    ctx.stroke();

    const spd = pick(55, 82, 118);
    lanes.forEach((by, i) => {
      const px = 40 + ((t * spd + i * 54) % 280);
      drawGlowDot(px, Math.max(51, Math.min(137, by + dyAt(px, i))), 2.8, col);
    });
    if (phase === 2) {
      ctx.strokeStyle = gold(0.8);
      ctx.lineWidth = 1.5;
      for (const [ex, ey] of [[152, 74], [232, 112], [278, 76]]) {
        ctx.beginPath();
        ctx.arc(ex, ey, 9, t * 6 + ex, t * 6 + ex + Math.PI * 1.45);
        ctx.stroke();
      }
    }
    caption(pick('粘性力占主导，流体分层平行滑行、阻力极小', '流速加快接近临界雷诺数，扰动开始放大', '惯性力压倒粘性力，形成混沌涡旋与剧烈混合'), muted(0.95), 172);
  },

  'mech-carnot-efficiency': ({ ctx, t, phase, accent, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, poly, circle, caption, pick }) => {
    drawBox(42, 24, 96, 26, rose(0.9), 'rgba(244,63,94,0.18)', 6);
    drawText('高温热源 T_H', 90, 37, rose(0.95), 10, 700);
    circle(90, 88, 20, 'rgba(15,23,42,0.9)', gold(0.9), 2);
    drawText('热机', 90, 88, '#f8fafc', 10, 700);
    drawBox(42, 128, 96, 26, accent, 'rgba(56,189,248,0.16)', 6);
    drawText('低温冷源 T_C', 90, 141, accent, 10, 700);

    drawArrow(90, 50, 90, 66, rose(0.9), 2);
    drawArrow(90, 108, 90, 125, accent, 2);
    drawArrow(110, 88, 152, 88, emerald(0.95), 2.4);
    drawText('做功 W', 136, 75, emerald(0.95), 9.5, 700);
    drawText('废热 Q_C', 120, 118, accent, 9, 600);
    const u = (t * 0.85) % 1;
    drawGlowDot(90, 50 + u * 16, 3, rose(1));
    drawGlowDot(90, 108 + u * 17, 2.8, accent);
    drawGlowDot(110 + u * 40, 88, 3.2, emerald(1));

    poly([[196, 34], [196, 134], [328, 134]], muted(0.45), 1.2);
    drawText('P', 188, 38, muted(0.9), 9.5, 700);
    drawText('V', 326, 144, muted(0.9), 9.5, 700);

    const pts: Array<[number, number]> = [[214, 48], [280, 66], [312, 112], [234, 100], [214, 48]];
    ctx.beginPath();
    ctx.moveTo(214, 48);
    ctx.quadraticCurveTo(246, 62, 280, 66);
    ctx.quadraticCurveTo(298, 90, 312, 112);
    ctx.quadraticCurveTo(270, 110, 234, 100);
    ctx.quadraticCurveTo(222, 76, 214, 48);
    ctx.fillStyle = 'rgba(52,211,153,0.14)';
    ctx.fill();
    ctx.strokeStyle = gold(0.9);
    ctx.lineWidth = 1.8;
    ctx.stroke();

    const s = ((t * 0.6) % 1) * 4;
    const i = Math.floor(s);
    const f = s - i;
    drawGlowDot(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, 3.8, phase === 2 ? emerald(1) : gold(1));
    drawText('η = 1 - T_C / T_H', 264, 150, phase === 2 ? emerald(0.95) : gold(0.95), 10, 700);
    caption(pick('热机从高温热源吸热膨胀，推动活塞对外做功', '受热力学第二定律限制，必须向冷源排放废热', '温差越大效率上限越高，绝不可能达到 100%'), muted(0.95), 172);
  },
};
