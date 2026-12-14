import type { DisciplineDynamicMap } from './canvasUtils';

export const electricalDynamic: DisciplineDynamicMap = {
  'voltage-current-resistance': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawPill, drawArrow, drawGlowDot } = dc;

    // Phase-dependent parameters: 0=normal, 1=high R (narrow), 2=high U (fast)
    const throatHalf = phase === 1 ? 8 : 16;
    const speed = phase === 1 ? 0.24 : phase === 2 ? 0.62 : 0.4;
    const particleCount = phase === 1 ? 6 : phase === 2 ? 12 : 9;

    // Top formula pill
    const pillLabel =
      phase === 0 ? 'I = U / R  (稳态导通)' : phase === 1 ? 'R 增大 → 通道变窄，电流受阻' : 'U 增大 → 推力增强，电流变大';
    drawPill(pillLabel, 180, 26, phase === 1 ? rose(0.85) : phase === 2 ? gold(0.9) : rgba(0.85));

    // Pipe walls (x: 42..318, centered at y=96)
    const cy = 96;
    const wideHalf = 28;
    const drawWall = (sign: -1 | 1) => {
      ctx.beginPath();
      ctx.moveTo(42, cy + sign * wideHalf);
      ctx.lineTo(132, cy + sign * wideHalf);
      ctx.bezierCurveTo(146, cy + sign * wideHalf, 148, cy + sign * throatHalf, 160, cy + sign * throatHalf);
      ctx.lineTo(200, cy + sign * throatHalf);
      ctx.bezierCurveTo(212, cy + sign * throatHalf, 214, cy + sign * wideHalf, 228, cy + sign * wideHalf);
      ctx.lineTo(318, cy + sign * wideHalf);
      ctx.strokeStyle = phase === 1 ? rose(0.8) : muted(0.65);
      ctx.lineWidth = 2.2;
      ctx.stroke();
    };
    drawWall(-1);
    drawWall(1);

    // Subtle pipe interior fill
    ctx.beginPath();
    ctx.moveTo(42, cy - wideHalf);
    ctx.lineTo(132, cy - wideHalf);
    ctx.bezierCurveTo(146, cy - wideHalf, 148, cy - throatHalf, 160, cy - throatHalf);
    ctx.lineTo(200, cy - throatHalf);
    ctx.bezierCurveTo(212, cy - throatHalf, 214, cy - wideHalf, 228, cy - wideHalf);
    ctx.lineTo(318, cy - wideHalf);
    ctx.lineTo(318, cy + wideHalf);
    ctx.lineTo(228, cy + wideHalf);
    ctx.bezierCurveTo(214, cy + wideHalf, 212, cy + throatHalf, 200, cy + throatHalf);
    ctx.lineTo(160, cy + throatHalf);
    ctx.bezierCurveTo(148, cy + throatHalf, 146, cy + wideHalf, 132, cy + wideHalf);
    ctx.lineTo(42, cy + wideHalf);
    ctx.closePath();
    ctx.fillStyle = rgba(0.08);
    ctx.fill();

    // Resistance squeeze arrows & label
    const rColor = phase === 1 ? rose(0.95) : muted(0.85);
    drawArrow(180, 48, 180, cy - throatHalf - 4, rColor, 1.8);
    drawArrow(180, 144, 180, cy + throatHalf + 4, rColor, 1.8);
    drawText('电阻 R', 180, 154, rColor, 10, 600);

    // Voltage pressure arrows on left
    const uColor = phase === 2 ? gold(1) : gold(0.85);
    drawText('高压 U+', 56, 56, uColor, 10, 700);
    drawArrow(26, cy, 50, cy, uColor, phase === 2 ? 2.6 : 1.8);
    drawText('低压 U-', 304, 56, muted(0.85), 10, 600);

    // Flowing charge particles
    for (let i = 0; i < particleCount; i++) {
      const u = (t * speed + i / particleCount) % 1;
      const x = 48 + u * 264;
      const lane = ((i % 3) - 1) * 0.65;
      // Narrow factor around x=180
      const dist = Math.abs(x - 180);
      const localHalf = dist < 24 ? throatHalf : dist < 48 ? throatHalf + ((dist - 24) / 24) * (wideHalf - throatHalf) : wideHalf;
      const y = cy + lane * (localHalf - 5);
      const dotColor = phase === 2 ? gold(0.95) : phase === 1 && dist < 28 ? rose(0.95) : accent;
      drawGlowDot(x, y, 3.2, dotColor, 9);
    }

    // Current readout on right
    const iColor = phase === 1 ? rose(0.9) : phase === 2 ? emerald(0.95) : accent;
    drawText(phase === 1 ? '电流 I ↓' : phase === 2 ? '电流 I ↑↑' : '电流 I →', 302, 144, iColor, 10, 700);

    // Caption
    const caption =
      phase === 0
        ? '电压像水压推动电荷流动，形成持续电流'
        : phase === 1
          ? '电阻变大如同管道变窄，限制了电流通过'
          : '提高电压可突破阻力，单位时间流量大增';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'ac-dc-wave': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    // Top lane: DC (y: 26..76)
    drawBox(26, 26, 308, 50, phase === 0 ? emerald(0.85) : muted(0.35), 'rgba(15,23,42,0.75)', 8);
    drawText('DC 直流', 58, 44, emerald(0.95), 10.5, 700);
    drawText('方向恒定', 58, 60, muted(0.85), 9.5, 500);

    // DC zero line & flat voltage line
    ctx.strokeStyle = muted(0.3);
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(96, 62);
    ctx.lineTo(318, 62);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = emerald(0.95);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(96, 40);
    ctx.lineTo(318, 40);
    ctx.stroke();

    // Moving DC charge dots
    for (let i = 0; i < 4; i++) {
      const px = 100 + ((t * 58 + i * 54) % 216);
      drawGlowDot(px, 40, 2.8, emerald(1), 8);
    }
    drawArrow(294, 51, 314, 51, emerald(0.85), 1.5);

    // Bottom lane: AC (y: 86..152)
    drawBox(26, 86, 308, 66, phase >= 1 ? rgba(0.85) : muted(0.35), 'rgba(15,23,42,0.75)', 8);
    drawText('AC 交流', 58, 108, accent, 10.5, 700);
    const acSign = Math.sin(t * 3.2) >= 0;
    drawText(acSign ? '正向 (+)' : '反向 (-)', 58, 126, acSign ? accent : rose(0.95), 9.5, 700);

    // AC zero axis
    const acCy = 119;
    ctx.strokeStyle = muted(0.35);
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(96, acCy);
    ctx.lineTo(318, acCy);
    ctx.stroke();
    ctx.setLineDash([]);

    // AC sine wave
    const amp = phase === 2 ? 23 : 19;
    const freq = phase === 2 ? 0.055 : 0.045;
    for (let x = 96; x < 318; x += 2) {
      const y1 = acCy - Math.sin((x - 96) * freq - t * 3.2) * amp;
      const y2 = acCy - Math.sin((x + 2 - 96) * freq - t * 3.2) * amp;
      ctx.beginPath();
      ctx.moveTo(x, y1);
      ctx.lineTo(x + 2, y2);
      ctx.strokeStyle = (y1 + y2) / 2 <= acCy ? accent : rose(0.9);
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    // Live indicator dot on AC wave
    const sampleX = 206;
    const sampleY = acCy - Math.sin((sampleX - 96) * freq - t * 3.2) * amp;
    drawGlowDot(sampleX, sampleY, 3.8, sampleY <= acCy ? gold(1) : rose(1), 12);

    // Alternating direction arrow
    if (acSign) {
      drawArrow(44, 141, 72, 141, accent, 1.6);
    } else {
      drawArrow(72, 141, 44, 141, rose(0.95), 1.6);
    }

    const caption =
      phase === 0
        ? '直流电(DC)电压大小与方向恒定，如电池供电'
        : phase === 1
          ? '交流电(AC)大小与方向按正弦规律周期反转'
          : '交流电易于通过变压器升降压，适合远距输电';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'electromagnetic-induction': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawGlowDot } = dc;

    // Motion speed varies by phase
    const omega = phase === 2 ? 3.8 : 2.1;
    const disp = Math.sin(t * omega) * 26;
    const vel = Math.cos(t * omega) * (phase === 2 ? 1.0 : 0.65);

    drawPill(
      phase === 0 ? '磁铁往复运动 → 磁通量变化' : phase === 1 ? '方向反转 → 感应电流反向' : '切割越快 → 感应电动势越大',
      180,
      24,
      phase === 2 ? gold(0.9) : rgba(0.85)
    );

    // Bar magnet (moves horizontally)
    const mx = 46 + disp;
    const my = 76;
    drawBox(mx, my, 32, 26, muted(0.6), 'rgba(56, 189, 248, 0.22)', 4);
    drawBox(mx + 32, my, 32, 26, rose(0.8), 'rgba(244, 63, 94, 0.28)', 4);
    drawText('S', mx + 16, my + 13, accent, 11, 700);
    drawText('N', mx + 48, my + 13, rose(0.95), 11, 700);

    // Magnetic flux arcs from N pole
    ctx.strokeStyle = rose(0.35);
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 3]);
    for (const dy of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(mx + 64, my + 13);
      ctx.quadraticCurveTo(mx + 98, my + 13 + dy * 1.4, mx + 122, my + 13 + dy * 0.7);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Copper coil (x: 152..224, cy: 89)
    const coilX = 158;
    const coilCy = 89;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(coilX + i * 14, coilCy, 8, 28, 0, 0, Math.PI * 2);
      ctx.strokeStyle = gold(0.85);
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    drawText('闭合线圈', 186, 132, gold(0.9), 10, 600);

    // Wires to galvanometer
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

    // Flowing induced current dot on wire when |vel| > 0.15
    if (Math.abs(vel) > 0.12) {
      const dir = vel > 0 ? 1 : -1;
      const frac = ((t * (1.2 + Math.abs(vel)) * dir) % 1 + 1) % 1;
      const dotX = coilX + frac * (286 - coilX);
      drawGlowDot(dotX, 148, 3.2, dir > 0 ? emerald(1) : accent, 10);
    }

    // Galvanometer dial (cx=286, cy=90, r=28)
    ctx.beginPath();
    ctx.arc(286, 90, 28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fill();
    ctx.strokeStyle = Math.abs(vel) > 0.5 ? emerald(0.9) : muted(0.6);
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Scale ticks
    ctx.beginPath();
    ctx.arc(286, 94, 20, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = muted(0.5);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Swinging needle
    const needleAng = -Math.PI / 2 + vel * 0.95;
    ctx.beginPath();
    ctx.moveTo(286, 96);
    ctx.lineTo(286 + Math.cos(needleAng) * 20, 96 + Math.sin(needleAng) * 20);
    ctx.strokeStyle = vel >= 0 ? emerald(0.95) : accent;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawGlowDot(286, 96, 3, gold(0.95), 6);
    drawText('电流表 G', 286, 132, muted(0.9), 10, 600);

    const caption =
      phase === 0
        ? '磁铁移动改变线圈磁通量，电路立即产生感应电流'
        : phase === 1
          ? '磁铁拔出与插入方向相反，指针随之反向偏转'
          : '磁通量变化率越大，感应电流峰值越强（法拉第定律）';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'three-phase': (dc) => {
    const { ctx, t, phase, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot } = dc;

    const omega = t * 2.4;
    const colors = [gold(0.95), emerald(0.95), rose(0.95)];
    const labels = ['U', 'V', 'W'];
    const offsets = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

    // Left rotating phasor circle (cx=74, cy=90, r=36)
    const cx = 74;
    const cy = 90;
    const r = 36;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = muted(0.35);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    drawText('120° 旋转矢量', cx, 36, muted(0.9), 10, 600);
    drawText('U + V + W = 0', cx, 144, phase === 1 ? gold(0.95) : muted(0.85), 10, 600);

    for (let k = 0; k < 3; k++) {
      const ang = -omega + offsets[k];
      const vx = cx + Math.cos(ang) * r;
      const vy = cy + Math.sin(ang) * r;
      drawArrow(cx, cy, vx, vy, colors[k], 2);
      drawGlowDot(vx, vy, 3, colors[k], 8);
      const lx = cx + Math.cos(ang) * (r + 11);
      const ly = cy + Math.sin(ang) * (r + 11);
      drawText(labels[k], lx, ly, colors[k], 9.5, 700);
    }

    // Right 3-phase waveforms (x: 138..332, cy: 90)
    ctx.strokeStyle = muted(0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(138, cy);
    ctx.lineTo(334, cy);
    ctx.stroke();

    drawText('三相正弦波形 (相隔 120°)', 236, 36, muted(0.9), 10, 600);

    const amp = 34;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      for (let x = 138; x <= 332; x += 2) {
        const y = cy + Math.sin((x - 138) * 0.045 - omega + offsets[k]) * amp;
        if (x === 138) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = colors[k];
      ctx.lineWidth = phase === 0 && k === 0 ? 2.6 : 1.8;
      ctx.stroke();

      // Synced dot at left edge of wave
      const y0 = cy + Math.sin(-omega + offsets[k]) * amp;
      drawGlowDot(138, y0, 3.2, colors[k], 8);
    }

    // Highlight vertical sum line in phase 1
    if (phase === 1) {
      ctx.strokeStyle = gold(0.6);
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(236, 50);
      ctx.lineTo(236, 130);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const caption =
      phase === 0
        ? '三根火线相位互差 120°，轮流达到峰值输出'
        : phase === 1
          ? '任意时刻三相电流之和为零，极大节省输电导线'
          : '天然产生旋转磁场，直接驱动工业电机平稳运转';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'relay-self-lock': (dc) => {
    const { ctx, t, phase, accent, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawGlowDot } = dc;

    // Phase 0: Start pressed -> Coil energized, self-lock closes
    // Phase 1: Start released -> Self-lock holds coil energized!
    // Phase 2: Stop pressed -> Circuit breaks, coil off
    const energized = phase === 0 || phase === 1;
    const sb1Closed = phase === 0;
    const sb2Closed = phase !== 2;
    const kmClosed = energized;

    drawPill(
      phase === 0 ? '① 按下启动 SB1 → 线圈得电' : phase === 1 ? '② 松开 SB1 → 触点 KM 自锁维持' : '③ 按下停止 SB2 → 断电解锁',
      180,
      24,
      phase === 2 ? rose(0.9) : emerald(0.9)
    );

    // Main rails: Left +24V (x=36), Right 0V (x=324)
    ctx.strokeStyle = muted(0.5);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(36, 48);
    ctx.lineTo(36, 146);
    ctx.moveTo(324, 48);
    ctx.lineTo(324, 146);
    ctx.stroke();
    drawText('24V', 36, 38, gold(0.9), 9.5, 700);
    drawText('0V', 324, 38, muted(0.8), 9.5, 700);

    // Top control wire: 36 -> SB2 (64..96) -> junction (114) -> SB1 (126..160) -> junction (182) -> KM coil (206..250) -> 324
    const drawWire = (x1: number, y1: number, x2: number, y2: number, active: boolean) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = active ? emerald(0.9) : muted(0.45);
      ctx.lineWidth = active ? 2.2 : 1.5;
      ctx.stroke();
    };

    // Segment before SB2
    drawWire(36, 72, 64, 72, true);
    // SB2 Stop switch (normally closed, opens in phase 2)
    ctx.beginPath();
    ctx.moveTo(64, 72);
    ctx.lineTo(96, sb2Closed ? 72 : 56);
    ctx.strokeStyle = sb2Closed ? emerald(0.9) : rose(0.95);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    drawText('停止 SB2', 80, 50, sb2Closed ? muted(0.85) : rose(0.95), 9.5, 600);

    // After SB2 to branch junction
    drawWire(96, 72, 126, 72, sb2Closed);

    // SB1 Start switch (top branch y=72)
    ctx.beginPath();
    ctx.moveTo(126, 72);
    ctx.lineTo(162, sb1Closed ? 72 : 58);
    ctx.strokeStyle = sb1Closed ? gold(0.95) : muted(0.6);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    drawText('启动 SB1', 144, 50, sb1Closed ? gold(0.95) : muted(0.85), 9.5, 600);
    drawWire(162, 72, 206, 72, energized);

    // Self-lock branch (bottom branch y=120)
    drawWire(110, 72, 110, 120, sb2Closed);
    drawWire(110, 120, 126, 120, sb2Closed);
    ctx.beginPath();
    ctx.moveTo(126, 120);
    ctx.lineTo(162, kmClosed ? 120 : 106);
    ctx.strokeStyle = kmClosed ? emerald(0.95) : muted(0.55);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    drawText('KM 自锁触点', 144, 138, kmClosed ? emerald(0.95) : muted(0.8), 9.5, 600);
    drawWire(162, 120, 182, 120, energized);
    drawWire(182, 120, 182, 72, energized);

    // KM Relay coil box
    drawBox(206, 54, 48, 36, energized ? gold(0.95) : muted(0.5), energized ? 'rgba(251,191,36,0.16)' : 'rgba(15,23,42,0.85)', 6);
    drawText('线圈 KM', 230, 72, energized ? gold(1) : muted(0.85), 10, 700);
    drawWire(254, 72, 324, 72, energized);

    // Dashed mechanical link from coil to self-lock contact
    ctx.strokeStyle = energized ? gold(0.6) : muted(0.3);
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(230, 90);
    ctx.lineTo(230, 120);
    ctx.lineTo(162, 120);
    ctx.stroke();
    ctx.setLineDash([]);

    // Output motor indicator on right-bottom
    const mCx = 286;
    const mCy = 120;
    ctx.beginPath();
    ctx.arc(mCx, mCy, 18, 0, Math.PI * 2);
    ctx.fillStyle = energized ? 'rgba(52,211,153,0.18)' : 'rgba(15,23,42,0.85)';
    ctx.fill();
    ctx.strokeStyle = energized ? emerald(0.95) : muted(0.5);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    if (energized) {
      const rot = t * 5;
      for (let i = 0; i < 3; i++) {
        const a = rot + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.moveTo(mCx, mCy);
        ctx.lineTo(mCx + Math.cos(a) * 12, mCy + Math.sin(a) * 12);
        ctx.strokeStyle = emerald(0.9);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    drawText(energized ? '运行中' : '已停机', mCx, 148, energized ? emerald(0.95) : muted(0.75), 9.5, 600);

    // Live current flow dot
    if (energized) {
      const frac = (t * 0.65) % 1;
      const useLower = phase === 1;
      let px = 36 + frac * 288;
      let py = 72;
      if (useLower && px > 110 && px < 182) {
        py = 120;
      }
      drawGlowDot(px, py, 3.2, accent, 10);
    }

    const caption =
      phase === 0
        ? '按下启动键，线圈 KM 吸合并同步闭合自锁触点'
        : phase === 1
          ? '松开启动键后，电流改走 KM 自锁支路保持运行'
          : '按下停止键切断回路，线圈失电释放所有触点';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'pwm-modulation': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawPill, drawGlowDot } = dc;

    const duty = phase === 0 ? 0.25 : phase === 1 ? 0.5 : 0.85;
    const pctText = phase === 0 ? '占空比 25%' : phase === 1 ? '占空比 50%' : '占空比 85%';
    drawPill(`PWM ${pctText}  →  等效电压 ${Math.round(duty * 100)}%`, 180, 24, phase === 2 ? gold(0.95) : rgba(0.85));

    // Waveform box area (x: 34..242, y: 48..134)
    const x0 = 34;
    const xEnd = 242;
    const yHigh = 56;
    const yLow = 126;
    const period = 52;
    const shift = (t * 38) % period;

    // Baseline
    ctx.strokeStyle = muted(0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, yLow);
    ctx.lineTo(xEnd, yLow);
    ctx.stroke();

    // Draw scrolling square wave clipped to [x0, xEnd]
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, 44, xEnd - x0, 92);
    ctx.clip();

    ctx.beginPath();
    for (let cycle = -1; cycle <= 5; cycle++) {
      const sx = x0 + cycle * period - shift;
      const highEnd = sx + period * duty;
      const nextSx = sx + period;
      if (cycle === -1) ctx.moveTo(sx, yLow);
      ctx.lineTo(sx, yHigh);
      ctx.lineTo(highEnd, yHigh);
      ctx.lineTo(highEnd, yLow);
      ctx.lineTo(nextSx, yLow);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // Equivalent average voltage dashed line
    const yAvg = yLow - (yLow - yHigh) * duty;
    ctx.strokeStyle = gold(0.9);
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x0, yAvg);
    ctx.lineTo(xEnd, yAvg);
    ctx.stroke();
    ctx.setLineDash([]);
    drawText('等效平均电压', 86, yAvg - 9, gold(0.95), 9.5, 600);

    // Right side: LED / load output reacting to duty cycle
    const lx = 294;
    const ly = 90;
    const glowR = 16 + duty * 14;
    ctx.beginPath();
    ctx.arc(lx, ly, glowR, 0, Math.PI * 2);
    ctx.fillStyle = gold(0.08 + duty * 0.28);
    ctx.fill();

    drawGlowDot(lx, ly, 11, gold(0.35 + duty * 0.65), 6 + duty * 18);
    ctx.beginPath();
    ctx.arc(lx, ly, 14, 0, Math.PI * 2);
    ctx.strokeStyle = duty > 0.7 ? gold(0.95) : emerald(0.75);
    ctx.lineWidth = 1.8;
    ctx.stroke();

    drawText(phase === 0 ? '微亮 / 低速' : phase === 1 ? '中亮 / 中速' : '高亮 / 全速', lx, 132, gold(0.95), 10, 700);
    drawText('负载输出', lx, 52, muted(0.85), 9.5, 600);

    const caption =
      phase === 0
        ? '高速开关仅 25% 时间导通，输出较低平均功率'
        : phase === 1
          ? '开关各占一半时间，负载获得 50% 等效电压'
          : '拉宽脉冲至 85%，无级调速调光且几乎不发热';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },
};
