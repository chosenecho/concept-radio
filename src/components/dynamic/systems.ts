import type { DisciplineDynamicMap } from './canvasUtils';

export const systemsDynamic: DisciplineDynamicMap = {
  // 1. 存量与流量：浴缸进水、蓄水与排水
  'sys-stock-flow': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot } = dc;

    const inflow = phase === 0 ? 0.95 : phase === 1 ? 0.55 : 0.25;
    const outflow = phase === 0 ? 0.25 : phase === 1 ? 0.55 : 0.9;
    const baseLevel = phase === 0 ? 0.68 : phase === 1 ? 0.52 : 0.26;
    const level = Math.max(0.14, Math.min(0.86, baseLevel + Math.sin(t * 1.4) * 0.08));

    // Left inflow pipe
    ctx.strokeStyle = emerald(0.7);
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(28, 46);
    ctx.lineTo(96, 46);
    ctx.lineTo(96, 56);
    ctx.stroke();
    drawText(`流入 ${Math.round(inflow * 10)}L/s`, 62, 30, emerald(0.95), 10, 700);
    drawArrow(36, 46, 80, 46, '#ffffff', 1.3);

    // Falling water droplets from faucet
    const tankX = 108;
    const tankY = 52;
    const tankW = 144;
    const tankH = 84;
    const waterH = tankH * level;
    const waterTop = tankY + tankH - waterH;

    const dropCount = Math.max(2, Math.round(inflow * 5));
    for (let i = 0; i < dropCount; i++) {
      const p = (t * (1.2 + inflow) + i / dropCount) % 1;
      const dy = 58 + p * Math.max(8, waterTop - 58);
      drawGlowDot(96 + Math.sin(p * 4) * 1.5, dy, 2.4 + inflow, emerald(0.9), 6);
    }

    // Bathtub / Stock tank water fill
    ctx.save();
    ctx.beginPath();
    ctx.rect(tankX + 2, waterTop, tankW - 4, waterH - 2);
    ctx.clip();
    const waterGrad = ctx.createLinearGradient(0, waterTop, 0, tankY + tankH);
    waterGrad.addColorStop(0, rgba(0.55));
    waterGrad.addColorStop(1, rgba(0.22));
    ctx.fillStyle = waterGrad;
    ctx.fillRect(tankX + 2, waterTop, tankW - 4, waterH);
    ctx.restore();

    // Animated water surface wave
    ctx.beginPath();
    for (let x = tankX + 2; x <= tankX + tankW - 2; x += 4) {
      const wy = waterTop + Math.sin((x - tankX) * 0.09 + t * 4) * 2.2;
      if (x === tankX + 2) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.strokeStyle = rgba(0.95);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Open-top bathtub outline
    ctx.beginPath();
    ctx.moveTo(tankX, tankY);
    ctx.lineTo(tankX, tankY + tankH);
    ctx.lineTo(tankX + tankW, tankY + tankH);
    ctx.lineTo(tankX + tankW, tankY);
    ctx.strokeStyle = muted(0.85);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    drawText('存量 (水位)', 180, 30, '#f8fafc', 10.5, 700);
    drawText(`${Math.round(level * 100)}%`, 180, Math.min(124, waterTop + waterH * 0.52), '#ffffff', 12, 700);

    // Right outflow pipe
    ctx.strokeStyle = rose(0.75);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(tankX + tankW, 122);
    ctx.lineTo(318, 122);
    ctx.lineTo(318, 132);
    ctx.stroke();
    drawText(`流出 ${Math.round(outflow * 10)}L/s`, 292, 104, rose(0.95), 10, 700);
    drawArrow(262, 122, 304, 122, '#ffffff', 1.3);

    const outCount = Math.max(2, Math.round(outflow * 5));
    for (let i = 0; i < outCount; i++) {
      const p = (t * (1.2 + outflow) + i / outCount) % 1;
      const dy = 134 + p * 18;
      drawGlowDot(318, dy, 2.2 + outflow, rose(0.9), 6);
    }

    // Balance badge
    const diffText =
      phase === 0 ? '流入 > 流出：水位上升' : phase === 1 ? '流入 = 流出：动态平衡' : '流入 < 流出：水位下降';
    const diffColor = phase === 0 ? emerald(0.9) : phase === 1 ? gold(0.95) : rose(0.9);
    drawText(diffText, 180, 152, diffColor, 9.5, 700);

    drawText(
      phase === 0
        ? '水龙头开得比下水口大，浴缸里的存量就会不断上涨'
        : phase === 1
          ? '进水速度刚好等于排水速度，水位看似静止其实在流动'
          : '排水大于进水，存量持续消耗直至见底',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 2. 正反馈与增强回路：雪球滚下山坡越滚越大
  'sys-positive-feedback': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, muted, drawText, drawGlowDot } = dc;

    // Snowy mountain slope
    ctx.beginPath();
    ctx.moveTo(30, 48);
    ctx.lineTo(226, 144);
    ctx.lineTo(30, 144);
    ctx.closePath();
    const slopeGrad = ctx.createLinearGradient(30, 48, 226, 144);
    slopeGrad.addColorStop(0, rgba(0.18));
    slopeGrad.addColorStop(1, rgba(0.05));
    ctx.fillStyle = slopeGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(30, 48);
    ctx.lineTo(226, 144);
    ctx.strokeStyle = rgba(0.75);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rolling snowball progress
    const speed = phase === 0 ? 0.25 : phase === 1 ? 0.42 : 0.6;
    const rawU = (t * speed) % 1;
    const u = phase === 0 ? rawU * 0.45 : phase === 1 ? 0.15 + rawU * 0.65 : rawU;
    const eased = u * u; // accelerating!

    const sx = 44 + eased * 164;
    const sySlope = 48 + ((sx - 30) / (226 - 30)) * (144 - 48);
    const radius = 6 + eased * 18;
    const cy = sySlope - radius - 1;

    // Snow trail
    for (let i = 1; i <= 5; i++) {
      const tu = Math.max(0, eased - i * 0.08);
      const tx = 44 + tu * 164;
      const ty = 48 + ((tx - 30) / (226 - 30)) * (144 - 48) - (6 + tu * 18);
      ctx.beginPath();
      ctx.arc(tx, ty, Math.max(2, (6 + tu * 18) * 0.45), 0, Math.PI * 2);
      ctx.fillStyle = rgba(0.18 - i * 0.025);
      ctx.fill();
    }

    // Snowball body + spin marks
    ctx.save();
    ctx.translate(sx, cy);
    ctx.rotate(eased * 14);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
    ctx.fill();
    ctx.strokeStyle = phase === 2 ? rose(0.95) : gold(0.95);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-radius * 0.55, 0);
    ctx.lineTo(radius * 0.55, 0);
    ctx.moveTo(0, -radius * 0.55);
    ctx.lineTo(0, radius * 0.55);
    ctx.strokeStyle = muted(0.5);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    drawText('滚雪球加速', 112, 30, '#f8fafc', 10.5, 700);
    drawText(`体积 ×${(1 + eased * 8).toFixed(1)}`, 112, 134, gold(0.95), 9.5, 700);

    // Right side "+" reinforcing loop diagram
    const lx = 286;
    const ly = 86;
    const lr = 30;
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    ctx.strokeStyle = phase === 2 ? rose(0.85) : gold(0.85);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Orbiting pulse dot on loop
    const ang = t * (2 + phase * 1.2);
    drawGlowDot(lx + Math.cos(ang) * lr, ly + Math.sin(ang) * lr, 4, rose(0.95), 10);

    drawText('+', lx, ly, rose(0.98), 18, 800);
    drawText('雪球变大', lx, ly - 44, '#f8fafc', 10, 700);
    drawText('粘雪更快', lx, ly + 44, gold(0.95), 10, 700);

    drawText(
      phase === 0
        ? '起初只是一小团雪，滚得慢、粘上的新雪也少'
        : phase === 1
          ? '表面积变大后粘雪更快，结果反过来放大了原因'
          : '正反馈不断自我强化，最终引爆指数级失控增长',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 3. 负反馈与调节回路：空调恒温器稳定在 24°C
  'sys-negative-feedback': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    // Live damped oscillation temperature
    const cycle = (t * 0.45) % 1;
    const damp = Math.exp(-cycle * 3.2);
    const curOffset = damp * Math.cos(cycle * Math.PI * 4.5) * 6;
    const curTemp = 24 + (phase === 0 ? 5.2 : curOffset);

    // Left thermostat card
    drawBox(24, 34, 78, 108, rgba(0.65), 'rgba(15, 23, 42, 0.9)', 8);
    drawText('空调温控', 63, 49, muted(0.95), 9.5, 700);
    drawText(`${curTemp.toFixed(1)}°C`, 63, 74, '#ffffff', 14, 700);
    drawText('目标 24°C', 63, 94, emerald(0.95), 9.5, 700);

    const status =
      curTemp > 24.4 ? '强力制冷 ↓' : curTemp < 23.6 ? '轻微回温 ↑' : '恒温稳定 ✓';
    const statusColor =
      curTemp > 24.4 ? rgba(0.95) : curTemp < 23.6 ? rose(0.95) : emerald(0.95);
    drawText(status, 63, 120, statusColor, 9.5, 700);

    // Right temperature convergence chart
    const gx = 116;
    const gy = 34;
    const gw = 218;
    const gh = 108;
    const midY = gy + gh / 2;

    drawBox(gx, gy, gw, gh, muted(0.35), 'rgba(15, 23, 42, 0.55)', 6);

    // Target 24°C dashed line
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(gx + 6, midY);
    ctx.lineTo(gx + gw - 6, midY);
    ctx.strokeStyle = emerald(0.85);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
    drawText('24°C 目标线', gx + gw - 38, midY - 10, emerald(0.95), 9, 700);

    // Damped curve
    const progress = phase === 0 ? 0.22 : phase === 1 ? 0.58 + (cycle * 0.35) : 0.98;
    ctx.beginPath();
    let tipX = gx + 10;
    let tipY = midY - 34;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * progress;
      const x = gx + 10 + u * (gw - 22);
      const y = midY - Math.exp(-u * 3.8) * Math.cos(u * Math.PI * 5) * 38;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      tipX = x;
      tipY = y;
    }
    ctx.strokeStyle = gold(0.95);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawGlowDot(tipX, tipY, 4.5, '#fbbf24', 10);

    // Restoring arrows pulling back to target
    if (phase >= 1) {
      drawText('偏差越大 → 纠偏越强', gx + gw / 2, 24, rgba(0.95), 9.5, 700);
    } else {
      drawText('室温偏高：触发负反馈', gx + gw / 2, 24, rose(0.95), 9.5, 700);
    }

    drawText(
      phase === 0
        ? '室温冲到 29°C，传感器立刻发现偏离了 24°C 目标'
        : phase === 1
          ? '负反馈反向施力拉回偏差，波动幅度一轮比一轮小'
          : '最终稳稳锁死在 24°C，这就是系统自我稳定的秘密',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 4. 系统延迟与振荡：洗澡调水温，管道延迟导致过烫过冷
  'sys-delay-oscillation': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    const knobAngle = Math.sin(t * 2.2) * 0.9;
    const isTurningHot = knobAngle > 0;

    // Left shower valve knob
    const kx = 56;
    const ky = 68;
    ctx.beginPath();
    ctx.arc(kx, ky, 20, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fill();
    ctx.strokeStyle = isTurningHot ? rose(0.9) : rgba(0.9);
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.lineTo(kx + Math.sin(knobAngle) * 15, ky - Math.cos(knobAngle) * 15);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    drawText('调水温', kx, 34, '#f8fafc', 10, 700);
    drawText(isTurningHot ? '拧热' : '拧冷', kx, 102, isTurningHot ? rose(0.95) : rgba(0.95), 9.5, 700);

    // Delay pipe from valve to shower head
    const px1 = 80;
    const px2 = 188;
    ctx.beginPath();
    ctx.moveTo(px1, ky);
    ctx.lineTo(px2, ky);
    ctx.strokeStyle = muted(0.5);
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.stroke();
    drawText('管道延迟 Δt', (px1 + px2) / 2, 48, gold(0.95), 9.5, 700);

    // Thermal packets traveling through the delayed pipe
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.55 + i / 6) % 1;
      const px = px1 + 6 + u * (px2 - px1 - 12);
      const waveVal = Math.sin((t - u * 1.8) * 2.2);
      const col = waveVal > 0 ? rose(0.95) : rgba(0.95);
      drawGlowDot(px, ky, 3.6, col, 6);
    }

    // Right shower temperature oscillation graph
    const gx = 202;
    const gy = 34;
    const gw = 132;
    const gh = 106;
    const midY = gy + gh / 2;
    drawBox(gx, gy, gw, gh, muted(0.35), 'rgba(15, 23, 42, 0.55)', 6);

    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(gx + 6, midY);
    ctx.lineTo(gx + gw - 6, midY);
    ctx.strokeStyle = emerald(0.8);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    drawText('过烫', gx + 24, gy + 13, rose(0.9), 9, 700);
    drawText('过冷', gx + 24, gy + gh - 12, rgba(0.9), 9, 700);

    const amp = phase === 0 ? 14 : phase === 1 ? 30 : 38;
    ctx.beginPath();
    let lastX = gx + 8;
    let lastY = midY;
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const x = gx + 8 + u * (gw - 16);
      const y = midY - Math.sin(u * Math.PI * 4 - t * 2.2) * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      lastX = x;
      lastY = y;
    }
    ctx.strokeStyle = phase === 2 ? rose(0.95) : gold(0.95);
    ctx.lineWidth = 2;
    ctx.stroke();
    drawGlowDot(lastX, lastY, 4, '#ffffff', 8);

    // Bottom left hint
    drawText('动作太急 + 反馈太慢', 112, 130, muted(0.9), 9.5, 600);

    drawText(
      phase === 0
        ? '拧开热水后冷水还在管子里，你以为没拧够继续加大'
        : phase === 1
          ? '几秒后滚烫热水突然冲出，你又慌忙猛拧到最冷'
          : '反馈延迟叠加过度纠偏，系统就会反复剧烈振荡',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 5. 涌现：简单个体规则自发形成宏观鸟群旋涡
  'sys-emergence': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawGlowDot } = dc;

    const cx = 180;
    const cy = 88;
    const count = 20;

    // Macro emergent ring halo in phase 2
    if (phase === 2) {
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.strokeStyle = gold(0.35 + Math.sin(t * 3) * 0.12);
      ctx.lineWidth = 8;
      ctx.stroke();
    }

    const pts: Array<{ x: number; y: number; ang: number }> = [];
    for (let i = 0; i < count; i++) {
      const seed = i * 2.39996;
      if (phase === 0) {
        // Scattered individual random motion
        const x = 44 + ((i * 53 + Math.sin(t * 1.1 + seed) * 28 + 300) % 272);
        const y = 38 + ((i * 37 + Math.cos(t * 1.3 + seed * 1.7) * 22 + 200) % 100);
        const ang = Math.atan2(Math.cos(t * 1.3 + seed * 1.7), Math.sin(t * 1.1 + seed));
        pts.push({ x, y, ang });
      } else if (phase === 1) {
        // Local neighbor alignment bands
        const band = i % 3;
        const bx = 74 + band * 106 + Math.cos(t * 1.5 + i) * 24;
        const by = 88 + Math.sin(t * 1.8 + i * 0.9) * 32;
        pts.push({ x: bx, y: by, ang: Math.sin(t * 1.2 + band) * 0.4 });
      } else {
        // Coherent swirling flock ring
        const a = (i / count) * Math.PI * 2 + t * 1.15;
        const r = 46 + Math.sin(a * 3 + t * 2) * 5;
        const x = cx + Math.cos(a) * r * 1.35;
        const y = cy + Math.sin(a) * r * 0.85;
        pts.push({ x, y, ang: a + Math.PI / 2 });
      }
    }

    // Draw local interaction links in phase 1 & 2
    if (phase >= 1) {
      ctx.strokeStyle = phase === 1 ? emerald(0.35) : rgba(0.28);
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          if (dx * dx + dy * dy < 1600) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
    }

    // Draw individual birds / agents
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const col = phase === 2 ? gold(0.95) : phase === 1 ? emerald(0.9) : rgba(0.9);
      drawGlowDot(p.x, p.y, 3.2, col, 6);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + Math.cos(p.ang) * 7, p.y + Math.sin(p.ang) * 7);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Top status pill
    const badge = phase === 0 ? '个体无序漫游' : phase === 1 ? '仅看邻居对齐' : '宏观秩序涌现';
    drawText(badge, 180, 26, phase === 2 ? gold(0.98) : '#f8fafc', 10.5, 700);
    if (phase === 2) {
      drawText('整体 > 部分之和', cx, cy, muted(0.95), 9.5, 700);
    }

    drawText(
      phase === 0
        ? '每只鸟只管自己飞，没有头领也没有总指挥'
        : phase === 1
          ? '只要遵循简单局部规则：别撞上、跟紧身边的同伴'
          : '无数个体互动竟自发涌现出宏观旋涡，个体本身并不具备',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 6. 临界点与相变：水加热到 100°C 瞬间沸腾气化
  'sys-tipping-point': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, muted, drawText, drawBox, drawGlowDot } = dc;

    const temp =
      phase === 0
        ? 55 + Math.sin(t * 1.4) * 8
        : phase === 1
          ? 96 + Math.sin(t * 3) * 2.5
          : 100 + Math.abs(Math.sin(t * 4)) * 3;
    const isBoiling = phase === 2;

    // Pot body
    const px = 48;
    const py = 64;
    const pw = 114;
    const ph = 70;

    // Water inside pot
    ctx.fillStyle = isBoiling ? rgba(0.45) : rgba(0.32);
    ctx.fillRect(px + 2, py + 16, pw - 4, ph - 18);

    // Pot walls
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.lineTo(px + pw, py);
    ctx.strokeStyle = muted(0.9);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Flame beneath pot
    const flameCount = phase === 0 ? 3 : 5;
    for (let i = 0; i < flameCount; i++) {
      const fx = px + 20 + (i / (flameCount - 1)) * (pw - 40);
      const fh = (phase === 0 ? 7 : 12) + Math.sin(t * 12 + i * 2) * 2.5;
      ctx.beginPath();
      ctx.moveTo(fx - 5, py + ph + 14);
      ctx.quadraticCurveTo(fx, py + ph + 14 - fh * 1.8, fx + 5, py + ph + 14);
      ctx.fillStyle = phase === 2 ? rose(0.95) : gold(0.9);
      ctx.fill();
    }

    // Bubbles & steam eruption
    if (phase >= 1) {
      const bubbleCount = isBoiling ? 12 : 4;
      for (let i = 0; i < bubbleCount; i++) {
        const u = (t * (isBoiling ? 1.4 : 0.6) + i / bubbleCount) % 1;
        const bx = px + 14 + ((i * 29) % (pw - 28));
        const by = isBoiling ? py + ph - 8 - u * 102 : py + ph - 8 - u * 44;
        const col = by < py + 16 ? 'rgba(248, 250, 252, 0.85)' : rgba(0.95);
        drawGlowDot(bx + Math.sin(t * 5 + i) * 3, Math.max(24, by), isBoiling ? 3.2 : 2.2, col, 6);
      }
    }

    drawText(isBoiling ? '剧烈沸腾!' : '液态水', px + pw / 2, py + 42, '#ffffff', 10.5, 700);

    // Right thermometer & tipping point bar
    const bx = 204;
    const by = 34;
    const bw = 128;
    const bh = 108;
    drawBox(bx, by, bw, bh, isBoiling ? rose(0.85) : muted(0.4), 'rgba(15, 23, 42, 0.65)', 8);
    drawText('温度计', bx + bw / 2, by + 16, muted(0.95), 9.5, 700);
    drawText(`${Math.round(temp)}°C`, bx + bw / 2, by + 38, isBoiling ? rose(0.98) : gold(0.95), 16, 800);

    // Progress bar with 100°C threshold marker
    const barX = bx + 14;
    const barY = by + 62;
    const barW = bw - 28;
    const barH = 12;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 6);
    ctx.fill();

    const fillRatio = Math.min(1, temp / 110);
    ctx.fillStyle = isBoiling ? rose(0.95) : gold(0.9);
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * fillRatio, barH, 6);
    ctx.fill();

    // 100°C threshold tick
    const tickX = barX + barW * (100 / 110);
    ctx.beginPath();
    ctx.moveTo(tickX, barY - 4);
    ctx.lineTo(tickX, barY + barH + 4);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    drawText('临界点 100°C', bx + bw / 2, by + 92, isBoiling ? rose(0.95) : '#f8fafc', 9.5, 700);

    drawText(
      phase === 0
        ? '从 50°C 烧到 90°C，水面依然平静，只有量变'
        : phase === 1
          ? '逼近 99°C 临界点，气泡蠢蠢欲动但仍维持液态'
          : '跨过 100°C 最后一度，瞬间质变沸腾化为蒸汽',
      180,
      172,
      rgba(0.95),
      10
    );
  },
};
