import type { DisciplineDynamicMap } from './canvasUtils';

export const physicsDynamic: DisciplineDynamicMap = {
  'phys-wave-particle': ({ ctx, t, phase, rgba, gold, rose, muted, drawText, drawGlowDot, line, caption, pick }) => {
    const observed = phase === 2;
    const srcX = 40;
    const slitX = 136;
    const scrX = 286;
    const midY = 88;
    const slit1Y = 70;
    const slit2Y = 106;

    drawGlowDot(srcX, midY, 6, gold(0.95));
    drawText('光源', srcX, 114, gold(0.95), 9.5, 700);
    ctx.strokeStyle = muted(0.9);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(slitX, 34);
    ctx.lineTo(slitX, slit1Y - 6);
    ctx.moveTo(slitX, slit1Y + 6);
    ctx.lineTo(slitX, slit2Y - 6);
    ctx.moveTo(slitX, slit2Y + 6);
    ctx.lineTo(slitX, 142);
    ctx.stroke();
    drawText('双缝', slitX, 24, '#f8fafc', 10, 700);

    if (!observed) {
      for (let i = 0; i < 4; i++) {
        const r = ((t * 42 + i * 24) % 94) + 6;
        ctx.beginPath();
        ctx.arc(srcX, midY, r, -0.55, 0.55);
        ctx.strokeStyle = rgba(Math.max(0.15, 0.85 - r / 110));
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      for (let i = 0; i < 5; i++) {
        const r = ((t * 44 + i * 30) % 150) + 6;
        const a = Math.max(0.1, 0.75 - r / 170);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(slitX, slit1Y, r, -0.65, 0.65);
        ctx.strokeStyle = rgba(a);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(slitX, slit2Y, r, -0.65, 0.65);
        ctx.strokeStyle = gold(a * 0.9);
        ctx.stroke();
      }
    } else {
      drawGlowDot(slitX + 16, 44, 5, rose(0.95));
      drawText('探测器观测!', slitX + 54, 44, rose(0.95), 9.5, 700);
      for (let i = 0; i < 6; i++) {
        const u = (t * 0.9 + i / 6) % 1;
        const ty = i % 2 === 0 ? slit1Y : slit2Y;
        drawGlowDot(srcX + u * (scrX - srcX), u < 0.4 ? midY + (ty - midY) * (u / 0.4) : ty, 3.4, gold(0.98));
      }
    }

    line(scrX, 34, scrX, 142, muted(0.85), 2.5);
    ctx.fillStyle = observed ? gold(0.88) : rgba(0.9);
    for (let y = 38; y <= 138; y += 4) {
      const intensity = observed
        ? Math.exp(-(((y - slit1Y) ** 2) / 90)) + Math.exp(-(((y - slit2Y) ** 2) / 90))
        : Math.cos((y - midY) * 0.14) ** 2 * Math.exp(-(((y - midY) ** 2) / 2200));
      ctx.fillRect(scrX + 3, y - 1.5, Math.min(34, intensity * 32), 3);
    }
    drawText(observed ? '两条亮纹' : '干涉条纹', 310, 24, observed ? gold(0.95) : rgba(0.95), 9.5, 700);
    caption(pick('不偷看路径时，粒子像水波一样同时穿过两条缝', '两列波在屏幕前互相叠加抵消，画出明暗干涉条纹', '一旦架起探测器偷看，波性瞬间消失只剩两条粒子带'), rgba(0.95), 172);
  },

  'phys-entropy': ({ t, phase, rgba, gold, rose, muted, drawText, drawBox, drawGlowDot, line, bar, caption, pick }) => {
    const bx = 36;
    const by = 36;
    const bw = 196;
    const bh = 104;
    const midX = bx + bw / 2;
    drawBox(bx, by, bw, bh, muted(0.6), 'rgba(15,23,42,0.8)', 8);

    const open = pick(0, 0.55, 1);
    if (open < 0.98) line(midX, by + 2, midX, by + bh * (1 - open), gold(0.95), 3);

    const mix = pick(0, 0.52, 1);
    for (let i = 0; i < 16; i++) {
      const left = i < 8;
      const vx = Math.sin(t * (1.6 + (i % 3) * 0.4) + i * 1.73) * 0.5 + 0.5;
      const vy = Math.cos(t * (1.9 + (i % 4) * 0.3) + i * 2.25) * 0.5 + 0.5;
      const px = mix === 0
        ? (left ? bx + 14 : midX + 12) + vx * (bw / 2 - 26)
        : (left ? bx + 48 : midX + 48) * (1 - mix) + (bx + 14 + vx * (bw - 28)) * mix;
      drawGlowDot(px, by + 14 + vy * (bh - 28), 3.6, left ? rose(0.95) : rgba(0.95));
    }
    drawText(phase === 0 ? '隔板封锁：左右分明' : '隔板抽开：自发扩散', midX, 24, '#f8fafc', 10, 700);

    const ent = pick(0.2, 0.62, 0.94);
    drawBox(252, 36, 82, 104, phase === 2 ? rose(0.85) : muted(0.45), 'rgba(15,23,42,0.8)', 8);
    drawText('混乱度(熵)', 293, 52, muted(0.95), 9.5, 700);
    bar(283, 66, 20, 52, 'rgba(30,41,59,0.9)', 5);
    bar(283, 66 + 52 * (1 - ent), 20, 52 * ent, pick(rgba(0.9), gold(0.9), rose(0.92)), 5);
    drawText(pick('低熵·有序', '熵增中 ↑', '高熵·不可逆'), 293, 130, phase === 2 ? rose(0.95) : gold(0.95), 9, 700);
    caption(pick('红蓝气体被隔板整齐分开，秩序井然，此时熵很低', '抽开隔板后分子随机碰撞，迅速向整间屋子扩散', '孤立系统只会自发从有序走向混乱，绝不会自动分回原样'), rgba(0.95), 172);
  },

  'phys-time-dilation': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot, line, poly, caption, pick }) => {
    const topY = 54;
    const botY = 114;
    drawBox(26, 36, 128, 108, emerald(0.75), 'rgba(15,23,42,0.75)', 8);
    drawText('静止时钟 (v = 0)', 90, 24, emerald(0.95), 10, 700);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(68, topY);
    ctx.lineTo(112, topY);
    ctx.moveTo(68, botY);
    ctx.lineTo(112, botY);
    ctx.stroke();

    const py1 = botY - Math.abs(((t * 1.4) % 2) - 1) * (botY - topY);
    line(90, topY + 2, 90, botY - 2, emerald(0.35), 1.5);
    drawGlowDot(90, py1, 4.5, '#fbbf24');
    drawText(`滴答 ${Math.floor(t * 1.4)} 次`, 90, 131, emerald(0.95), 9.5, 700);

    drawBox(172, 36, 162, 108, gold(0.75), 'rgba(15,23,42,0.75)', 8);
    drawText('高速飞船 (v = 0.8c)', 253, 24, gold(0.95), 10, 700);
    poly([[186, botY], [222, topY], [258, botY], [294, topY], [322, botY]], gold(0.45), 1.6);

    const slowRate = phase === 0 ? 1.4 : 0.84;
    const shipU = (t * slowRate) % 4;
    const segIdx = Math.floor(shipU);
    const segF = shipU - segIdx;
    const px2 = 186 + shipU * 36;
    const py2 = segIdx % 2 === 0 ? botY - segF * (botY - topY) : topY + segF * (botY - topY);
    const mx = Math.max(194, Math.min(312, px2));
    ctx.strokeStyle = muted(0.9);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx - 14, topY);
    ctx.lineTo(mx + 14, topY);
    ctx.moveTo(mx - 14, botY);
    ctx.lineTo(mx + 14, botY);
    ctx.stroke();
    drawGlowDot(Math.min(324, px2), py2, 4.5, '#fbbf24');
    drawText(`滴答 ${Math.floor(t * slowRate)} 次 (更慢!)`, 253, 131, gold(0.98), 9.5, 700);
    caption(pick('光在上下两面镜子间往返一次，就记作时钟滴答一秒', '飞船高速飞奔时，光子必须走更长的斜线才能追上镜子', '因为光速 c 绝对不变，路变长了，飞船的时间就真的变慢了'), rgba(0.95), 172);
  },

  'phys-spacetime-curvature': ({ ctx, t, phase, rgba, gold, drawText, drawGlowDot, caption, pick }) => {
    const cx = 180;
    const cy = 78;
    const well = pick(6, 30, 34);
    const warpY = (x: number, y: number) => y + well * Math.exp(-((x - cx) ** 2 + ((y - cy) * 1.9) ** 2) / 3600);

    // Batched warped grid (1 stroke instead of 17)
    ctx.beginPath();
    for (let gy = 40; gy <= 122; gy += 16) {
      for (let gx = 40; gx <= 320; gx += 10) {
        const wy = warpY(gx, gy);
        if (gx === 40) ctx.moveTo(gx, wy);
        else ctx.lineTo(gx, wy);
      }
    }
    for (let gx = 40; gx <= 320; gx += 28) {
      for (let gy = 40; gy <= 122; gy += 8) {
        const wy = warpY(gx, gy);
        if (gy === 40) ctx.moveTo(gx, wy);
        else ctx.lineTo(gx, wy);
      }
    }
    ctx.strokeStyle = rgba(0.42);
    ctx.lineWidth = 1.1;
    ctx.stroke();

    if (phase >= 1) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + well * 0.25, 92, 30, 0, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(0.65);
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    drawGlowDot(cx, cy + well * 0.65 - 6, phase === 0 ? 10 : 14, gold(0.98));
    drawText('大质量恒星', cx, 26, gold(0.95), 10, 700);
    if (phase >= 1) {
      const px = cx + Math.cos(t * 1.5) * 92;
      const py = cy + well * 0.25 + Math.sin(t * 1.5) * 30;
      drawGlowDot(px, py, 5.2, '#38bdf8');
      drawText('行星', px, py - 12, '#e0f2fe', 9, 700);
    }
    caption(pick('没有大质量物体时，时空网格像绷紧的弹簧床一样平坦', '放上一颗重恒星，它会把周围的时空网格压出一个大凹坑', '引力不是无形绳索，而是行星顺着弯曲时空自然滑行'), rgba(0.95), 172);
  },

  'phys-superposition-collapse': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawGlowDot, line, circle, caption, pick }) => {
    const p0x = 112;
    const p1x = 220;
    const cy = 90;
    if (phase < 2) {
      const osc = 0.5 + 0.5 * Math.sin(t * 3.5);
      ctx.beginPath();
      for (let x = p0x; x <= p1x; x += 4) {
        const wy = cy + Math.sin((x - p0x) * 0.14 - t * 6) * 12;
        if (x === p0x) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.strokeStyle = rgba(0.8);
      ctx.lineWidth = 2;
      ctx.stroke();

      circle(p0x, cy, 26 + osc * 10, rgba(0.24 + osc * 0.16), rgba(0.85), 1.6);
      circle(p1x, cy, 26 + (1 - osc) * 10, gold(0.22 + (1 - osc) * 0.16), gold(0.85), 1.6);
      drawText('|0⟩', p0x, cy, '#ffffff', 13, 800);
      drawText('|1⟩', p1x, cy, '#fef3c7', 13, 800);
      drawText('0 与 1 同时叠加', 166, 30, rgba(0.98), 10.5, 700);
    }
    if (phase >= 1) {
      drawGlowDot(304, cy, 7, rose(0.95));
      drawText('观测', 304, cy + 20, rose(0.95), 10, 700);
      line(294, cy, p1x + 18, cy, rose(0.9), 2, [4, 3]);
    }
    if (phase === 2) {
      ctx.setLineDash([3, 3]);
      circle(p0x, cy, 22, undefined, muted(0.35), 1.2);
      ctx.setLineDash([]);
      drawText('|0⟩ 消失', p0x, cy, muted(0.55), 9.5, 600);
      drawGlowDot(p1x, cy, 18, emerald(0.95));
      drawText('|1⟩', p1x, cy, '#070b14', 13, 800);
      drawText('瞬间坍缩为确定态!', 166, 30, emerald(0.98), 10.5, 700);
    }
    caption(pick('没观测时，量子不是二选一，而是以概率云同时处于 0 和 1', '外部仪器发射测量信号，强行追问它到底在哪一边', '被观测的瞬间概率云坍缩，只留下一个唯一确定的结果'), rgba(0.95), 172);
  },

  'phys-tunneling': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, caption, pick }) => {
    const wallX = 160;
    const wallW = 40;
    const midY = 92;
    drawBox(wallX, 38, wallW, 102, rose(0.85), 'rgba(244,63,94,0.22)', 5);
    drawText('能量高墙', wallX + 20, 26, rose(0.95), 10, 700);
    line(28, midY, 332, midY, muted(0.35), 1);

    const drawWave = (x1: number, x2: number, ampFn: (x: number) => number, col: string) => {
      ctx.beginPath();
      for (let x = x1; x <= x2; x += 2) {
        const y = midY + Math.sin(x * 0.18 - t * 5.2) * ampFn(x);
        if (x === x1) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    };
    drawWave(32, wallX, () => 24, rgba(0.95));
    drawText('入射波', 94, 48, rgba(0.95), 9.5, 700);

    if (phase === 0) {
      drawGlowDot(46 + Math.abs(((t * 1.1) % 2) - 1) * (wallX - 54), midY, 5.5, gold(0.95));
      drawText('经典小球：撞墙弹回', 94, 134, gold(0.95), 9.5, 700);
    }
    if (phase >= 1) drawWave(wallX, wallX + wallW, (x) => 24 * Math.exp(-((x - wallX) / wallW) * 1.55), gold(0.95));
    if (phase === 2) {
      drawWave(wallX + wallW, 330, () => 6.5, emerald(0.95));
      const tx = wallX + wallW + ((t * 58) % 120);
      drawGlowDot(tx, midY + Math.sin(tx * 0.18 - t * 5.2) * 6.5, 4.5, emerald(0.98));
      drawText('穿墙而出!', 268, 48, emerald(0.98), 10, 700);
    } else drawText(phase === 0 ? '墙后空白' : '波在墙内衰减', 268, 48, muted(0.85), 9.5, 600);
    caption(pick('按经典物理，能量不够高的小球绝不可能翻过这堵高墙', '但微观粒子是概率波，它的波尾会渗进墙内慢慢衰减', '只要墙不是无限厚，粒子就有一定概率直接“瞬移”到墙外'), rgba(0.95), 172);
  },
};
