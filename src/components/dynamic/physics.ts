import type { DisciplineDynamicMap } from './canvasUtils';

export const physicsDynamic: DisciplineDynamicMap = {
  // 1. 波粒二象性：双缝干涉（不观测是波，观测后变粒子）
  'phys-wave-particle': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, muted, drawText, drawGlowDot } = dc;

    const observed = phase === 2;
    const srcX = 40;
    const slitX = 136;
    const scrX = 286;
    const midY = 88;
    const slit1Y = 70;
    const slit2Y = 106;

    // Source
    drawGlowDot(srcX, midY, 6, gold(0.95), 12);
    drawText('光源', srcX, 114, gold(0.95), 9.5, 700);

    // Double-slit barrier wall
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
      // Incoming wave arcs from source
      for (let i = 0; i < 4; i++) {
        const r = ((t * 42 + i * 24) % 94) + 6;
        ctx.beginPath();
        ctx.arc(srcX, midY, r, -0.55, 0.55);
        ctx.strokeStyle = rgba(Math.max(0.15, 0.85 - r / 110));
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      // Two interfering wave fronts from slits
      for (let i = 0; i < 5; i++) {
        const r = ((t * 44 + i * 30) % 150) + 6;
        const alpha = Math.max(0.1, 0.75 - r / 170);
        ctx.beginPath();
        ctx.arc(slitX, slit1Y, r, -0.65, 0.65);
        ctx.strokeStyle = rgba(alpha);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(slitX, slit2Y, r, -0.65, 0.65);
        ctx.strokeStyle = gold(alpha * 0.9);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    } else {
      // Detector eye watching the slits
      drawGlowDot(slitX + 16, 44, 5, rose(0.95), 10);
      drawText('探测器观测!', slitX + 54, 44, rose(0.95), 9.5, 700);

      // Straight particle bullets through either slit
      for (let i = 0; i < 6; i++) {
        const u = (t * 0.9 + i / 6) % 1;
        const targetY = i % 2 === 0 ? slit1Y : slit2Y;
        const px = srcX + u * (scrX - srcX);
        const py = u < 0.4 ? midY + (targetY - midY) * (u / 0.4) : targetY;
        drawGlowDot(px, py, 3.4, gold(0.98), 8);
      }
    }

    // Right detector screen & intensity pattern
    ctx.beginPath();
    ctx.moveTo(scrX, 34);
    ctx.lineTo(scrX, 142);
    ctx.strokeStyle = muted(0.85);
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Intensity bars to the right of screen
    for (let y = 38; y <= 138; y += 4) {
      let intensity: number;
      if (!observed) {
        const dy = y - midY;
        intensity = Math.pow(Math.cos(dy * 0.14), 2) * Math.exp(-(dy * dy) / 2200);
      } else {
        const d1 = y - slit1Y;
        const d2 = y - slit2Y;
        intensity = Math.exp(-(d1 * d1) / 90) + Math.exp(-(d2 * d2) / 90);
      }
      const barW = Math.min(34, intensity * 32);
      ctx.fillStyle = observed ? gold(0.88) : rgba(0.9);
      ctx.fillRect(scrX + 3, y - 1.5, barW, 3);
    }
    drawText(observed ? '两条亮纹' : '干涉条纹', 310, 24, observed ? gold(0.95) : rgba(0.95), 9.5, 700);

    drawText(
      phase === 0
        ? '不偷看路径时，粒子像水波一样同时穿过两条缝'
        : phase === 1
          ? '两列波在屏幕前互相叠加抵消，画出明暗干涉条纹'
          : '一旦架起探测器偷看，波性瞬间消失只剩两条粒子带',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 2. 热力学熵增：隔板抽开后，红蓝气体自发混合变无序
  'phys-entropy': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, muted, drawText, drawBox, drawGlowDot } = dc;

    const bx = 36;
    const by = 36;
    const bw = 196;
    const bh = 104;
    const midX = bx + bw / 2;

    drawBox(bx, by, bw, bh, muted(0.6), 'rgba(15, 23, 42, 0.8)', 8);

    // Middle divider lifts up in phase 1 & 2
    const openRatio = phase === 0 ? 0 : phase === 1 ? 0.55 : 1;
    const divBottom = by + bh * (1 - openRatio);
    if (openRatio < 0.98) {
      ctx.beginPath();
      ctx.moveTo(midX, by + 2);
      ctx.lineTo(midX, divBottom);
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // 16 bouncing gas molecules (8 rose, 8 cyan)
    const mix = phase === 0 ? 0 : phase === 1 ? 0.52 : 1;
    for (let i = 0; i < 16; i++) {
      const isLeftType = i < 8;
      const seed = i * 1.73;
      const vx = Math.sin(t * (1.6 + (i % 3) * 0.4) + seed);
      const vy = Math.cos(t * (1.9 + (i % 4) * 0.3) + seed * 1.3);

      let px: number;
      if (mix === 0) {
        px = isLeftType
          ? bx + 14 + (vx * 0.5 + 0.5) * (bw / 2 - 26)
          : midX + 12 + (vx * 0.5 + 0.5) * (bw / 2 - 26);
      } else {
        const homeX = isLeftType ? bx + 48 : midX + 48;
        const fullX = bx + 14 + (vx * 0.5 + 0.5) * (bw - 28);
        px = homeX * (1 - mix) + fullX * mix;
      }
      const py = by + 14 + (vy * 0.5 + 0.5) * (bh - 28);
      drawGlowDot(px, py, 3.6, isLeftType ? rose(0.95) : rgba(0.95), 7);
    }

    drawText(phase === 0 ? '隔板封锁：左右分明' : '隔板抽开：自发扩散', bx + bw / 2, 24, '#f8fafc', 10, 700);

    // Right entropy meter
    const mx = 252;
    const my = 36;
    const mw = 82;
    const mh = 104;
    const entropy = phase === 0 ? 0.2 : phase === 1 ? 0.62 : 0.94;

    drawBox(mx, my, mw, mh, phase === 2 ? rose(0.85) : muted(0.45), 'rgba(15, 23, 42, 0.8)', 8);
    drawText('混乱度(熵)', mx + mw / 2, my + 16, muted(0.95), 9.5, 700);

    // Vertical gauge
    const gx = mx + 31;
    const gy = my + 30;
    const gw = 20;
    const gh = 52;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, 5);
    ctx.fill();

    const fillH = gh * entropy;
    ctx.fillStyle = phase === 2 ? rose(0.92) : phase === 1 ? gold(0.9) : rgba(0.9);
    ctx.beginPath();
    ctx.roundRect(gx, gy + gh - fillH, gw, fillH, 5);
    ctx.fill();

    drawText(
      phase === 0 ? '低熵·有序' : phase === 1 ? '熵增中 ↑' : '高熵·不可逆',
      mx + mw / 2,
      my + 94,
      phase === 2 ? rose(0.95) : gold(0.95),
      9,
      700
    );

    drawText(
      phase === 0
        ? '红蓝气体被隔板整齐分开，秩序井然，此时熵很低'
        : phase === 1
          ? '抽开隔板后分子随机碰撞，迅速向整间屋子扩散'
          : '孤立系统只会自发从有序走向混乱，绝不会自动分回原样',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 3. 光速不变与时间膨胀：静止光钟 vs 高速飞船斜向光钟
  'phys-time-dilation': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    const topY = 54;
    const botY = 114;

    // Left: Stationary light clock
    drawBox(26, 36, 128, 108, emerald(0.75), 'rgba(15, 23, 42, 0.75)', 8);
    drawText('静止时钟 (v = 0)', 90, 24, emerald(0.95), 10, 700);

    // Mirrors
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(68, topY);
    ctx.lineTo(112, topY);
    ctx.moveTo(68, botY);
    ctx.lineTo(112, botY);
    ctx.stroke();

    // Vertical photon bounce
    const bounce1 = Math.abs(((t * 1.4) % 2) - 1); // 0..1..0
    const py1 = botY - bounce1 * (botY - topY);
    ctx.beginPath();
    ctx.moveTo(90, topY + 2);
    ctx.lineTo(90, botY - 2);
    ctx.strokeStyle = emerald(0.35);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawGlowDot(90, py1, 4.5, '#fbbf24', 10);
    drawText(`滴答 ${Math.floor(t * 1.4)} 次`, 90, 131, emerald(0.95), 9.5, 700);

    // Right: Fast-moving spaceship light clock (v = 0.8c -> gamma = 1.67)
    drawBox(172, 36, 162, 108, gold(0.75), 'rgba(15, 23, 42, 0.75)', 8);
    drawText('高速飞船 (v = 0.8c)', 253, 24, gold(0.95), 10, 700);

    // Diagonal zig-zag light path (same speed c, longer diagonal!)
    const segW = 36;
    const startX = 186;
    ctx.beginPath();
    ctx.moveTo(startX, botY);
    ctx.lineTo(startX + segW, topY);
    ctx.lineTo(startX + segW * 2, botY);
    ctx.lineTo(startX + segW * 3, topY);
    ctx.lineTo(startX + segW * 4 - 8, botY);
    ctx.strokeStyle = gold(0.45);
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Slower ticks because light travels diagonal at fixed speed c
    const slowRate = phase === 0 ? 1.4 : 0.84;
    const shipU = (t * slowRate) % 4;
    const segIdx = Math.floor(shipU);
    const segF = shipU - segIdx;
    const px2 = startX + shipU * segW;
    const py2 = segIdx % 2 === 0 ? botY - segF * (botY - topY) : topY + segF * (botY - topY);

    // Moving mirror pair following photon x
    const mx = Math.max(194, Math.min(312, px2));
    ctx.strokeStyle = muted(0.9);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx - 14, topY);
    ctx.lineTo(mx + 14, topY);
    ctx.moveTo(mx - 14, botY);
    ctx.lineTo(mx + 14, botY);
    ctx.stroke();

    drawGlowDot(Math.min(324, px2), py2, 4.5, '#fbbf24', 10);
    drawText(`滴答 ${Math.floor(t * slowRate)} 次 (更慢!)`, 253, 131, gold(0.98), 9.5, 700);

    drawText(
      phase === 0
        ? '光在上下两面镜子间往返一次，就记作时钟滴答一秒'
        : phase === 1
          ? '飞船高速飞奔时，光子必须走更长的斜线才能追上镜子'
          : '因为光速 c 绝对不变，路变长了，飞船的时间就真的变慢了',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 4. 时空弯曲与广义相对论：恒星压弯时空弹性网，行星沿凹槽滑行
  'phys-spacetime-curvature': (dc) => {
    const { ctx, t, phase, rgba, gold, drawText, drawGlowDot } = dc;

    const cx = 180;
    const cy = 78;
    const wellDepth = phase === 0 ? 6 : phase === 1 ? 30 : 34;

    const warp = (x: number, y: number) => {
      const dx = x - cx;
      const dy = (y - cy) * 1.9;
      const dist = Math.hypot(dx, dy);
      const dip = wellDepth * Math.exp(-(dist * dist) / 3600);
      return { x, y: y + dip };
    };

    // Draw warped spacetime rubber-sheet grid
    ctx.strokeStyle = rgba(0.42);
    ctx.lineWidth = 1.1;

    // Horizontal grid lines
    for (let gy = 40; gy <= 122; gy += 16) {
      ctx.beginPath();
      for (let gx = 40; gx <= 320; gx += 10) {
        const p = warp(gx, gy);
        if (gx === 40) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    // Vertical grid lines
    for (let gx = 40; gx <= 320; gx += 28) {
      ctx.beginPath();
      for (let gy = 40; gy <= 122; gy += 8) {
        const p = warp(gx, gy);
        if (gy === 40) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    // Orbit path on curved funnel
    if (phase >= 1) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + wellDepth * 0.25, 92, 30, 0, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(0.65);
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    // Central massive star
    const starY = cy + wellDepth * 0.65 - 6;
    drawGlowDot(cx, starY, phase === 0 ? 10 : 14, gold(0.98), 20);
    drawText('大质量恒星', cx, 26, gold(0.95), 10, 700);

    // Orbiting planet gliding along curved space
    if (phase >= 1) {
      const ang = t * 1.5;
      const px = cx + Math.cos(ang) * 92;
      const py = cy + wellDepth * 0.25 + Math.sin(ang) * 30;
      drawGlowDot(px, py, 5.2, '#38bdf8', 12);
      drawText('行星', px, py - 12, '#e0f2fe', 9, 700);
    }

    drawText(
      phase === 0
        ? '没有大质量物体时，时空网格像绷紧的弹簧床一样平坦'
        : phase === 1
          ? '放上一颗重恒星，它会把周围的时空网格压出一个大凹坑'
          : '引力不是无形绳索，而是行星顺着弯曲时空自然滑行',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 5. 量子叠加与坍缩：观测前 0/1 概率云共存，观测瞬间坍缩为唯一态
  'phys-superposition-collapse': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawGlowDot } = dc;

    const p0x = 112;
    const p1x = 220;
    const cy = 90;

    if (phase < 2) {
      // Superposition fuzzy probability cloud oscillating between |0> and |1>
      const osc = 0.5 + 0.5 * Math.sin(t * 3.5);
      const r0 = 26 + osc * 10;
      const r1 = 26 + (1 - osc) * 10;

      // Connecting wave bridge
      ctx.beginPath();
      for (let x = p0x; x <= p1x; x += 4) {
        const wy = cy + Math.sin((x - p0x) * 0.14 - t * 6) * 12;
        if (x === p0x) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.strokeStyle = rgba(0.8);
      ctx.lineWidth = 2;
      ctx.stroke();

      // Two overlapping probability clouds
      ctx.beginPath();
      ctx.arc(p0x, cy, r0, 0, Math.PI * 2);
      ctx.fillStyle = rgba(0.24 + osc * 0.16);
      ctx.fill();
      ctx.strokeStyle = rgba(0.85);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(p1x, cy, r1, 0, Math.PI * 2);
      ctx.fillStyle = gold(0.22 + (1 - osc) * 0.16);
      ctx.fill();
      ctx.strokeStyle = gold(0.85);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      drawText('|0⟩', p0x, cy, '#ffffff', 13, 800);
      drawText('|1⟩', p1x, cy, '#fef3c7', 13, 800);
      drawText('0 与 1 同时叠加', 166, 30, rgba(0.98), 10.5, 700);
    }

    // Measurement beam in phase 1 & 2
    if (phase >= 1) {
      const beamX = 304;
      drawGlowDot(beamX, cy, 7, rose(0.95), 14);
      drawText('观测', beamX, cy + 20, rose(0.95), 10, 700);

      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(beamX - 10, cy);
      ctx.lineTo(p1x + 18, cy);
      ctx.strokeStyle = rose(0.9);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Collapsed definite state in phase 2
    if (phase === 2) {
      // Vanished ghost of |0>
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(p0x, cy, 22, 0, Math.PI * 2);
      ctx.strokeStyle = muted(0.35);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
      drawText('|0⟩ 消失', p0x, cy, muted(0.55), 9.5, 600);

      // Sharp collapsed |1>
      drawGlowDot(p1x, cy, 18, emerald(0.95), 18);
      drawText('|1⟩', p1x, cy, '#070b14', 13, 800);
      drawText('瞬间坍缩为确定态!', 166, 30, emerald(0.98), 10.5, 700);
    }

    drawText(
      phase === 0
        ? '没观测时，量子不是二选一，而是以概率云同时处于 0 和 1'
        : phase === 1
          ? '外部仪器发射测量信号，强行追问它到底在哪一边'
          : '被观测的瞬间概率云坍缩，只留下一个唯一确定的结果',
      180,
      172,
      rgba(0.95),
      10
    );
  },

  // 6. 量子隧穿：波函数穿透能量高墙，粒子神奇“穿墙而出”
  'phys-tunneling': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    const wallX = 160;
    const wallW = 40;
    const midY = 92;

    // Potential barrier wall
    drawBox(wallX, 38, wallW, 102, rose(0.85), 'rgba(244, 63, 94, 0.22)', 5);
    drawText('能量高墙', wallX + wallW / 2, 26, rose(0.95), 10, 700);

    // Baseline
    ctx.beginPath();
    ctx.moveTo(28, midY);
    ctx.lineTo(332, midY);
    ctx.strokeStyle = muted(0.35);
    ctx.lineWidth = 1;
    ctx.stroke();

    // Left incoming wave (x: 32 .. wallX)
    ctx.beginPath();
    for (let x = 32; x <= wallX; x += 2) {
      const y = midY + Math.sin(x * 0.18 - t * 5.2) * 24;
      if (x === 32) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(0.95);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawText('入射波', 94, 48, rgba(0.95), 9.5, 700);

    // Phase 0: Classical ball bouncing back off the wall
    if (phase === 0) {
      const bounce = Math.abs(((t * 1.1) % 2) - 1);
      const bx = 46 + bounce * (wallX - 54);
      drawGlowDot(bx, midY, 5.5, gold(0.95), 10);
      drawText('经典小球：撞墙弹回', 94, 134, gold(0.95), 9.5, 700);
    }

    // Exponential decay inside the barrier (phase 1 & 2)
    if (phase >= 1) {
      ctx.beginPath();
      for (let x = wallX; x <= wallX + wallW; x += 2) {
        const u = (x - wallX) / wallW;
        const env = 24 * Math.exp(-u * 1.55);
        const y = midY + Math.sin(x * 0.18 - t * 5.2) * env;
        if (x === wallX) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    // Transmitted wave + emerging particle on right (phase 2)
    if (phase === 2) {
      ctx.beginPath();
      for (let x = wallX + wallW; x <= 330; x += 2) {
        const y = midY + Math.sin(x * 0.18 - t * 5.2) * 6.5;
        if (x === wallX + wallW) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = emerald(0.95);
      ctx.lineWidth = 2.2;
      ctx.stroke();

      const tx = wallX + wallW + ((t * 58) % 120);
      drawGlowDot(tx, midY + Math.sin(tx * 0.18 - t * 5.2) * 6.5, 4.5, emerald(0.98), 10);
      drawText('穿墙而出!', 268, 48, emerald(0.98), 10, 700);
    } else {
      drawText(phase === 0 ? '墙后空白' : '波在墙内衰减', 268, 48, muted(0.85), 9.5, 600);
    }

    drawText(
      phase === 0
        ? '按经典物理，能量不够高的小球绝不可能翻过这堵高墙'
        : phase === 1
          ? '但微观粒子是概率波，它的波尾会渗进墙内慢慢衰减'
          : '只要墙不是无限厚，粒子就有一定概率直接“瞬移”到墙外',
      180,
      172,
      rgba(0.95),
      10
    );
  },
};
