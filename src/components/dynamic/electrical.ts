import type { DisciplineDynamicMap } from './canvasUtils';

export const electricalDynamic: DisciplineDynamicMap = {
  'voltage-current-resistance': ({ ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawPill, drawArrow, drawGlowDot, caption, pick }) => {
    const throat = phase === 1 ? 8 : 16;
    const speed = pick(0.4, 0.24, 0.62);
    const count = pick(9, 6, 12);
    const cy = 96;
    const wide = 28;
    drawPill(pick('I = U / R  (稳态导通)', 'R 增大 → 通道变窄，电流受阻', 'U 增大 → 推力增强，电流变大'), 180, 26, pick(rgba(0.85), rose(0.85), gold(0.9)));

    const traceWall = (s: -1 | 1, rev = false) => {
      if (!rev) {
        ctx.moveTo(42, cy + s * wide);
        ctx.lineTo(132, cy + s * wide);
        ctx.bezierCurveTo(146, cy + s * wide, 148, cy + s * throat, 160, cy + s * throat);
        ctx.lineTo(200, cy + s * throat);
        ctx.bezierCurveTo(212, cy + s * throat, 214, cy + s * wide, 228, cy + s * wide);
        ctx.lineTo(318, cy + s * wide);
      } else {
        ctx.lineTo(318, cy + s * wide);
        ctx.lineTo(228, cy + s * wide);
        ctx.bezierCurveTo(214, cy + s * wide, 212, cy + s * throat, 200, cy + s * throat);
        ctx.lineTo(160, cy + s * throat);
        ctx.bezierCurveTo(148, cy + s * throat, 146, cy + s * wide, 132, cy + s * wide);
        ctx.lineTo(42, cy + s * wide);
      }
    };
    ctx.beginPath();
    traceWall(-1);
    traceWall(1, true);
    ctx.closePath();
    ctx.fillStyle = rgba(0.08);
    ctx.fill();

    ctx.beginPath();
    traceWall(-1);
    traceWall(1);
    ctx.strokeStyle = phase === 1 ? rose(0.8) : muted(0.65);
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const rCol = phase === 1 ? rose(0.95) : muted(0.85);
    drawArrow(180, 48, 180, cy - throat - 4, rCol, 1.8);
    drawArrow(180, 144, 180, cy + throat + 4, rCol, 1.8);
    drawText('电阻 R', 180, 154, rCol, 10, 600);
    const uCol = phase === 2 ? gold(1) : gold(0.85);
    drawText('高压 U+', 56, 56, uCol, 10, 700);
    drawArrow(26, cy, 50, cy, uCol, phase === 2 ? 2.6 : 1.8);
    drawText('低压 U-', 304, 56, muted(0.85), 10, 600);

    for (let i = 0; i < count; i++) {
      const x = 48 + ((t * speed + i / count) % 1) * 264;
      const dist = Math.abs(x - 180);
      const localHalf = dist < 24 ? throat : dist < 48 ? throat + ((dist - 24) / 24) * (wide - throat) : wide;
      const y = cy + ((i % 3) - 1) * 0.65 * (localHalf - 5);
      drawGlowDot(x, y, 3.2, phase === 2 ? gold(0.95) : phase === 1 && dist < 28 ? rose(0.95) : accent);
    }
    drawText(pick('电流 I →', '电流 I ↓', '电流 I ↑↑'), 302, 144, pick(accent, rose(0.9), emerald(0.95)), 10, 700);
    caption(pick('电压像水压推动电荷流动，形成持续电流', '电阻变大如同管道变窄，限制了电流通过', '提高电压可突破阻力，单位时间流量大增'), muted(0.95), 172);
  },

  'ac-dc-wave': ({ ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, caption, pick }) => {
    drawBox(26, 26, 308, 50, phase === 0 ? emerald(0.85) : muted(0.35), 'rgba(15,23,42,0.75)', 8);
    drawText('DC 直流', 58, 44, emerald(0.95), 10.5, 700);
    drawText('方向恒定', 58, 60, muted(0.85), 9.5, 500);
    line(96, 62, 318, 62, muted(0.3), 1, [3, 3]);
    line(96, 40, 318, 40, emerald(0.95), 2.2);
    for (let i = 0; i < 4; i++) drawGlowDot(100 + ((t * 58 + i * 54) % 216), 40, 2.8, emerald(1));
    drawArrow(294, 51, 314, 51, emerald(0.85), 1.5);

    drawBox(26, 86, 308, 66, phase >= 1 ? rgba(0.85) : muted(0.35), 'rgba(15,23,42,0.75)', 8);
    drawText('AC 交流', 58, 108, accent, 10.5, 700);
    const acSign = Math.sin(t * 3.2) >= 0;
    drawText(acSign ? '正向 (+)' : '反向 (-)', 58, 126, acSign ? accent : rose(0.95), 9.5, 700);
    const acCy = 119;
    line(96, acCy, 318, acCy, muted(0.35), 1, [3, 3]);

    // Batched AC sine wave: 2 stroke calls instead of 111
    const amp = phase === 2 ? 23 : 19;
    const freq = phase === 2 ? 0.055 : 0.045;
    ctx.lineWidth = 2.2;
    for (const pos of [true, false]) {
      ctx.beginPath();
      for (let x = 96; x < 318; x += 2) {
        const y1 = acCy - Math.sin((x - 96) * freq - t * 3.2) * amp;
        const y2 = acCy - Math.sin((x + 2 - 96) * freq - t * 3.2) * amp;
        if (((y1 + y2) * 0.5 <= acCy) === pos) {
          ctx.moveTo(x, y1);
          ctx.lineTo(x + 2, y2);
        }
      }
      ctx.strokeStyle = pos ? accent : rose(0.9);
      ctx.stroke();
    }

    const sampleY = acCy - Math.sin(110 * freq - t * 3.2) * amp;
    drawGlowDot(206, sampleY, 3.8, sampleY <= acCy ? gold(1) : rose(1));
    if (acSign) drawArrow(44, 141, 72, 141, accent, 1.6);
    else drawArrow(72, 141, 44, 141, rose(0.95), 1.6);
    caption(pick('直流电(DC)电压大小与方向恒定，如电池供电', '交流电(AC)大小与方向按正弦规律周期反转', '交流电易于通过变压器升降压，适合远距输电'), muted(0.95), 172);
  },

  'electromagnetic-induction': ({ ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawGlowDot, line, circle, caption, pick }) => {
    const omega = phase === 2 ? 3.8 : 2.1;
    const disp = Math.sin(t * omega) * 26;
    const vel = Math.cos(t * omega) * (phase === 2 ? 1.0 : 0.65);
    drawPill(pick('磁铁往复运动 → 磁通量变化', '方向反转 → 感应电流反向', '切割越快 → 感应电动势越大'), 180, 24, phase === 2 ? gold(0.9) : rgba(0.85));

    const mx = 46 + disp;
    const my = 76;
    drawBox(mx, my, 32, 26, muted(0.6), 'rgba(56,189,248,0.22)', 4);
    drawBox(mx + 32, my, 32, 26, rose(0.8), 'rgba(244,63,94,0.28)', 4);
    drawText('S', mx + 16, my + 13, accent, 11, 700);
    drawText('N', mx + 48, my + 13, rose(0.95), 11, 700);

    ctx.strokeStyle = rose(0.35);
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    for (const dy of [-14, 0, 14]) {
      ctx.moveTo(mx + 64, my + 13);
      ctx.quadraticCurveTo(mx + 98, my + 13 + dy * 1.4, mx + 122, my + 13 + dy * 0.7);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    const coilX = 158;
    const coilCy = 89;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      ctx.moveTo(coilX + i * 14 + 8, coilCy);
      ctx.ellipse(coilX + i * 14, coilCy, 8, 28, 0, 0, Math.PI * 2);
    }
    ctx.strokeStyle = gold(0.85);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawText('闭合线圈', 186, 132, gold(0.9), 10, 600);

    ctx.strokeStyle = muted(0.6);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(coilX, coilCy + 28);
    ctx.lineTo(coilX, 148);
    ctx.lineTo(286, 148);
    ctx.lineTo(286, 118);
    ctx.moveTo(coilX + 56, coilCy - 28);
    ctx.lineTo(coilX + 56, 48);
    ctx.lineTo(286, 48);
    ctx.lineTo(286, 62);
    ctx.stroke();

    if (Math.abs(vel) > 0.12) {
      const dir = vel > 0 ? 1 : -1;
      const frac = (((t * (1.2 + Math.abs(vel)) * dir) % 1) + 1) % 1;
      drawGlowDot(coilX + frac * (286 - coilX), 148, 3.2, dir > 0 ? emerald(1) : accent);
    }

    circle(286, 90, 28, 'rgba(15,23,42,0.9)', Math.abs(vel) > 0.5 ? emerald(0.9) : muted(0.6), 1.6);
    ctx.beginPath();
    ctx.arc(286, 94, 20, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = muted(0.5);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    const ang = -Math.PI / 2 + vel * 0.95;
    line(286, 96, 286 + Math.cos(ang) * 20, 96 + Math.sin(ang) * 20, vel >= 0 ? emerald(0.95) : accent, 2.2);
    drawGlowDot(286, 96, 3, gold(0.95));
    drawText('电流表 G', 286, 132, muted(0.9), 10, 600);
    caption(pick('磁铁移动改变线圈磁通量，电路立即产生感应电流', '磁铁拔出与插入方向相反，指针随之反向偏转', '磁通量变化率越大，感应电流峰值越强（法拉第定律）'), muted(0.95), 172);
  },

  'three-phase': ({ ctx, t, phase, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot, line, circle, caption, pick }) => {
    const omega = t * 2.4;
    const colors = [gold(0.95), emerald(0.95), rose(0.95)];
    const labels = ['U', 'V', 'W'];
    const offsets = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
    const cx = 74;
    const cy = 90;
    const r = 36;
    circle(cx, cy, r, undefined, muted(0.35), 1.2);
    drawText('120° 旋转矢量', cx, 36, muted(0.9), 10, 600);
    drawText('U + V + W = 0', cx, 144, phase === 1 ? gold(0.95) : muted(0.85), 10, 600);

    for (let k = 0; k < 3; k++) {
      const ang = -omega + offsets[k];
      const vx = cx + Math.cos(ang) * r;
      const vy = cy + Math.sin(ang) * r;
      drawArrow(cx, cy, vx, vy, colors[k], 2);
      drawGlowDot(vx, vy, 3, colors[k]);
      drawText(labels[k], cx + Math.cos(ang) * (r + 11), cy + Math.sin(ang) * (r + 11), colors[k], 9.5, 700);
    }

    line(138, cy, 334, cy, muted(0.35), 1);
    drawText('三相正弦波形 (相隔 120°)', 236, 36, muted(0.9), 10, 600);
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      for (let x = 138; x <= 332; x += 2) {
        const y = cy + Math.sin((x - 138) * 0.045 - omega + offsets[k]) * 34;
        if (x === 138) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = colors[k];
      ctx.lineWidth = phase === 0 && k === 0 ? 2.6 : 1.8;
      ctx.stroke();
      drawGlowDot(138, cy + Math.sin(-omega + offsets[k]) * 34, 3.2, colors[k]);
    }
    if (phase === 1) line(236, 50, 236, 130, gold(0.6), 1.2, [3, 3]);
    caption(pick('三根火线相位互差 120°，轮流达到峰值输出', '任意时刻三相电流之和为零，极大节省输电导线', '天然产生旋转磁场，直接驱动工业电机平稳运转'), muted(0.95), 172);
  },

  'relay-self-lock': ({ ctx, t, phase, accent, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawGlowDot, line, poly, circle, caption, pick }) => {
    const energized = phase < 2;
    const sb1 = phase === 0;
    const sb2 = phase !== 2;
    drawPill(pick('① 按下启动 SB1 → 线圈得电', '② 松开 SB1 → 触点 KM 自锁维持', '③ 按下停止 SB2 → 断电解锁'), 180, 24, phase === 2 ? rose(0.9) : emerald(0.9));

    line(36, 48, 36, 146, muted(0.5), 1.8);
    line(324, 48, 324, 146, muted(0.5), 1.8);
    drawText('24V', 36, 38, gold(0.9), 9.5, 700);
    drawText('0V', 324, 38, muted(0.8), 9.5, 700);

    const wire = (x1: number, y1: number, x2: number, y2: number, on: boolean) =>
      line(x1, y1, x2, y2, on ? emerald(0.9) : muted(0.45), on ? 2.2 : 1.5);

    wire(36, 72, 64, 72, true);
    line(64, 72, 96, sb2 ? 72 : 56, sb2 ? emerald(0.9) : rose(0.95), 2.4);
    drawText('停止 SB2', 80, 50, sb2 ? muted(0.85) : rose(0.95), 9.5, 600);
    wire(96, 72, 126, 72, sb2);

    line(126, 72, 162, sb1 ? 72 : 58, sb1 ? gold(0.95) : muted(0.6), 2.4);
    drawText('启动 SB1', 144, 50, sb1 ? gold(0.95) : muted(0.85), 9.5, 600);
    wire(162, 72, 206, 72, energized);

    wire(110, 72, 110, 120, sb2);
    wire(110, 120, 126, 120, sb2);
    line(126, 120, 162, energized ? 120 : 106, energized ? emerald(0.95) : muted(0.55), 2.4);
    drawText('KM 自锁触点', 144, 138, energized ? emerald(0.95) : muted(0.8), 9.5, 600);
    wire(162, 120, 182, 120, energized);
    wire(182, 120, 182, 72, energized);

    drawBox(206, 54, 48, 36, energized ? gold(0.95) : muted(0.5), energized ? 'rgba(251,191,36,0.16)' : 'rgba(15,23,42,0.85)', 6);
    drawText('线圈 KM', 230, 72, energized ? gold(1) : muted(0.85), 10, 700);
    wire(254, 72, 324, 72, energized);
    poly([[230, 90], [230, 120], [162, 120]], energized ? gold(0.6) : muted(0.3), 1.4, undefined, false, [3, 3]);

    circle(286, 120, 18, energized ? 'rgba(52,211,153,0.18)' : 'rgba(15,23,42,0.85)', energized ? emerald(0.95) : muted(0.5), 1.8);
    if (energized) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = t * 5 + (i * Math.PI * 2) / 3;
        ctx.moveTo(286, 120);
        ctx.lineTo(286 + Math.cos(a) * 12, 120 + Math.sin(a) * 12);
      }
      ctx.strokeStyle = emerald(0.9);
      ctx.lineWidth = 2;
      ctx.stroke();
      const px = 36 + ((t * 0.65) % 1) * 288;
      drawGlowDot(px, phase === 1 && px > 110 && px < 182 ? 120 : 72, 3.2, accent);
    }
    drawText(energized ? '运行中' : '已停机', 286, 148, energized ? emerald(0.95) : muted(0.75), 9.5, 600);
    caption(pick('按下启动键，线圈 KM 吸合并同步闭合自锁触点', '松开启动键后，电流改走 KM 自锁支路保持运行', '按下停止键切断回路，线圈失电释放所有触点'), muted(0.95), 172);
  },

  'pwm-modulation': ({ ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawPill, drawGlowDot, line, circle, caption, pick }) => {
    const duty = pick(0.25, 0.5, 0.85);
    drawPill(`PWM 占空比 ${Math.round(duty * 100)}%  →  等效电压 ${Math.round(duty * 100)}%`, 180, 24, phase === 2 ? gold(0.95) : rgba(0.85));

    const x0 = 34;
    const xEnd = 242;
    const yHigh = 56;
    const yLow = 126;
    const period = 52;
    const shift = (t * 38) % period;
    line(x0, yLow, xEnd, yLow, muted(0.35), 1);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, 44, xEnd - x0, 92);
    ctx.clip();
    ctx.beginPath();
    for (let c = -1; c <= 5; c++) {
      const sx = x0 + c * period - shift;
      if (c === -1) ctx.moveTo(sx, yLow);
      ctx.lineTo(sx, yHigh);
      ctx.lineTo(sx + period * duty, yHigh);
      ctx.lineTo(sx + period * duty, yLow);
      ctx.lineTo(sx + period, yLow);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    const yAvg = yLow - (yLow - yHigh) * duty;
    line(x0, yAvg, xEnd, yAvg, gold(0.9), 1.6, [5, 4]);
    drawText('等效平均电压', 86, yAvg - 9, gold(0.95), 9.5, 600);

    circle(294, 90, 16 + duty * 14, gold(0.08 + duty * 0.28));
    drawGlowDot(294, 90, 11, gold(0.35 + duty * 0.65));
    circle(294, 90, 14, undefined, duty > 0.7 ? gold(0.95) : emerald(0.75), 1.8);
    drawText(pick('微亮 / 低速', '中亮 / 中速', '高亮 / 全速'), 294, 132, gold(0.95), 10, 700);
    drawText('负载输出', 294, 52, muted(0.85), 9.5, 600);
    caption(pick('高速开关仅 25% 时间导通，输出较低平均功率', '开关各占一半时间，负载获得 50% 等效电压', '拉宽脉冲至 85%，无级调速调光且几乎不发热'), muted(0.95), 172);
  },
};
