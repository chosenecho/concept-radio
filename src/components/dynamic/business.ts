import type { DisciplineDynamicMap } from './canvasUtils';

export const businessDynamic: DisciplineDynamicMap = {
  'biz-network-effect': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot }) => {
    const cx = 112;
    const cy = 88;
    const r = 46;
    const n = phase === 0 ? 3 : phase === 1 ? 6 : 8;
    const links = (n * (n - 1)) / 2;

    const pts: Array<[number, number]> = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }

    // Draw all pairwise connections
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const pulse = 0.25 + 0.35 * Math.sin(t * 2.5 + i + j);
        ctx.beginPath();
        ctx.moveTo(pts[i][0], pts[i][1]);
        ctx.lineTo(pts[j][0], pts[j][1]);
        ctx.strokeStyle = phase === 2 ? rgba(pulse + 0.25) : rgba(0.45);
        ctx.lineWidth = phase === 2 ? 1.1 : 1.3;
        ctx.stroke();
      }
    }

    // Draw user nodes
    pts.forEach(([x, y], idx) => {
      drawGlowDot(x, y, 4.2, idx === n - 1 ? gold(1) : emerald(1), 9);
    });

    drawText(`${n} 用户 → ${links} 条连接`, cx, 148, gold(0.95), 9.5, 700);

    // Right: V ~ N^2 curve card
    const gx = 216;
    const gy = 136;
    const gw = 112;
    const gh = 96;
    drawBox(gx - 8, gy - gh - 12, gw + 18, gh + 32, rgba(0.45), 'rgba(15, 23, 42, 0.84)', 8);
    drawArrow(gx + 6, gy, gx + 6, gy - gh + 8, muted(0.7), 1.2);
    drawArrow(gx + 6, gy, gx + gw, gy, muted(0.7), 1.2);
    drawText('网络价值 V ∝ N²', gx + 58, gy - gh + 2, '#f8fafc', 9.5, 700);

    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = gx + 8 + u * (gw - 16);
      const y = gy - 4 - u * u * (gh - 26);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(0.95);
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const uNow = phase === 0 ? 0.35 : phase === 1 ? 0.7 : 0.96;
    const dotX = gx + 8 + uNow * (gw - 16);
    const dotY = gy - 4 - uNow * uNow * (gh - 26);
    drawGlowDot(dotX, dotY, 4.5, gold(1), 12);
    drawText('用户数 N', gx + gw - 14, gy + 10, muted(0.85), 8.5, 600);

    drawText(
      phase === 0
        ? '用户很少时连接稀疏，网络整体价值有限'
        : phase === 1
          ? '每多 1 个新用户，都能与所有老用户产生新连接'
          : '连接数按 N² 平方级爆发，形成强者恒强的网络壁垒',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'biz-two-sided-market': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    const leftCount = phase === 0 ? 1 : phase === 1 ? 4 : 5;
    const rightCount = phase === 0 ? 1 : phase === 1 ? 3 : 5;

    // Left: Supply side
    drawBox(28, 36, 94, 98, phase >= 1 ? emerald(0.85) : muted(0.4), 'rgba(15, 23, 42, 0.86)', 8);
    drawText('供给侧', 75, 50, '#f8fafc', 10.5, 700);
    drawText('商家 / 司机', 75, 63, muted(0.85), 8.5, 600);
    for (let i = 0; i < leftCount; i++) {
      const px = 44 + (i % 3) * 28;
      const py = 84 + Math.floor(i / 3) * 24;
      drawGlowDot(px, py, 5, emerald(0.95), 8);
    }

    // Center: Platform hub
    drawBox(146, 58, 68, 54, rgba(0.9), 'rgba(15, 23, 42, 0.92)', 10);
    drawText('平台撮合', 180, 78, '#f8fafc', 10.5, 700);
    drawText(
      phase === 0 ? '冷启动僵局' : phase === 1 ? '补贴破冰' : '双向自转',
      180,
      96,
      phase === 0 ? muted(0.8) : phase === 1 ? gold(0.95) : emerald(0.95),
      9,
      700
    );

    // Right: Demand side
    drawBox(238, 36, 94, 98, phase >= 2 ? rgba(0.9) : muted(0.45), 'rgba(15, 23, 42, 0.86)', 8);
    drawText('需求侧', 285, 50, '#f8fafc', 10.5, 700);
    drawText('买家 / 乘客', 285, 63, muted(0.85), 8.5, 600);
    for (let i = 0; i < rightCount; i++) {
      const px = 254 + (i % 3) * 28;
      const py = 84 + Math.floor(i / 3) * 24;
      drawGlowDot(px, py, 5, rgba(0.95), 8);
    }

    // Curved cross-side feedback arcs (top & bottom)
    const active = phase >= 1;
    ctx.save();
    if (!active) ctx.setLineDash([4, 4]);
    // Top arc: Left -> Right
    ctx.beginPath();
    ctx.moveTo(124, 52);
    ctx.quadraticCurveTo(180, 16, 236, 52);
    ctx.strokeStyle = active ? emerald(0.85) : muted(0.4);
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Bottom arc: Right -> Left
    ctx.beginPath();
    ctx.moveTo(236, 118);
    ctx.quadraticCurveTo(180, 154, 124, 118);
    ctx.strokeStyle = phase === 2 ? rgba(0.9) : muted(0.4);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    drawText('供给多吸引需求', 180, 26, active ? emerald(0.95) : muted(0.55), 9, 600);
    drawText('需求多吸引供给', 180, 146, phase === 2 ? rgba(0.95) : muted(0.55), 9, 600);

    // Animated pulses along arcs
    if (active) {
      const u1 = (t * (phase === 2 ? 0.9 : 0.55)) % 1;
      const x1 = (1 - u1) * (1 - u1) * 124 + 2 * (1 - u1) * u1 * 180 + u1 * u1 * 236;
      const y1 = (1 - u1) * (1 - u1) * 52 + 2 * (1 - u1) * u1 * 16 + u1 * u1 * 52;
      drawGlowDot(x1, y1, 3.6, gold(1), 10);
    }
    if (phase === 2) {
      const u2 = (t * 0.9 + 0.5) % 1;
      const x2 = (1 - u2) * (1 - u2) * 236 + 2 * (1 - u2) * u2 * 180 + u2 * u2 * 124;
      const y2 = (1 - u2) * (1 - u2) * 118 + 2 * (1 - u2) * u2 * 154 + u2 * u2 * 118;
      drawGlowDot(x2, y2, 3.6, rgba(1), 10);
    }

    drawText(
      phase === 0
        ? '没商家就没买家、没买家就没商家，陷入鸡生蛋僵局'
        : phase === 1
          ? '先用补贴撬动供给侧，跨边引力开始吸引需求涌入'
          : '双边跨过临界点后互相拉动，平台进入自发增长飞轮',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'biz-flywheel': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    const cx = 180;
    const cy = 88;
    const r = 46;
    const speed = phase === 0 ? 0.55 : phase === 1 ? 1.45 : 3.0;
    const angle = t * speed;

    // Outer flywheel ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = phase === 2 ? gold(0.9) : rgba(0.75);
    ctx.lineWidth = phase === 2 ? 3.2 : 2.2;
    ctx.stroke();

    // Rotating spokes inside wheel
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
      ctx.strokeStyle = phase === 2 ? gold(0.45) : muted(0.35);
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();

    // Center hub
    drawBox(cx - 24, cy - 13, 48, 26, phase === 2 ? gold(0.9) : rgba(0.8), 'rgba(7, 11, 20, 0.94)', 13);
    drawText(phase === 0 ? '1×' : phase === 1 ? '3×' : '10×', cx, cy, phase === 2 ? gold(1) : '#f8fafc', 11, 800);

    // Orbiting momentum pulses
    const dotCount = phase === 0 ? 1 : phase === 1 ? 2 : 4;
    for (let i = 0; i < dotCount; i++) {
      const a = angle + (i / dotCount) * Math.PI * 2;
      drawGlowDot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 4, phase === 2 ? gold(1) : emerald(1), 12);
    }

    // 4 concrete flywheel nodes placed cleanly outside the ring
    const nodes: Array<{ label: string; x: number; y: number; color: string }> = [
      { label: '体验更好', x: 180, y: 26, color: emerald(0.9) },
      { label: '流量增长', x: 278, y: 88, color: rgba(0.95) },
      { label: '规模降本', x: 180, y: 150, color: gold(0.95) },
      { label: '价格更低', x: 82, y: 88, color: emerald(0.9) },
    ];
    nodes.forEach((n) => {
      drawBox(n.x - 34, n.y - 11, 68, 22, n.color, 'rgba(15, 23, 42, 0.9)', 11);
      drawText(n.label, n.x, n.y + 0.5, '#f8fafc', 9.5, 700);
    });

    drawText(
      phase === 0
        ? '静止的重飞轮最难推动，前几圈需要持续费力投入'
        : phase === 1
          ? '低价带来流量，流量换来规模降本，环环相扣加速'
          : '动量不断叠加，飞轮靠自身惯性越转越快停不下来',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'biz-moat-switching': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    // Left: Current ecosystem castle
    drawBox(26, 36, 98, 96, emerald(0.85), 'rgba(15, 23, 42, 0.86)', 8);
    drawText('现有生态', 75, 52, '#f8fafc', 10.5, 700);
    drawText('习惯 · 数据 · 关系', 75, 68, emerald(0.85), 8.5, 600);

    // Center: Deep Moat (Switching Cost)
    const mx = 136;
    const mw = 88;
    drawBox(mx, 44, mw, 88, rose(0.75), 'rgba(244, 63, 94, 0.12)', 6);
    drawText('转换成本沟壑', 180, 32, rose(0.95), 9.5, 700);
    const walls = ['数据迁移成本', '重新学习成本', '社交关系断裂'];
    walls.forEach((w, idx) => {
      drawBox(mx + 6, 52 + idx * 25, mw - 12, 20, rose(0.65), 'rgba(15, 23, 42, 0.85)', 4);
      drawText(w, 180, 62 + idx * 25, '#fecdd3', 8.5, 600);
    });

    // Right: Rival platform
    drawBox(236, 36, 98, 96, gold(0.8), 'rgba(15, 23, 42, 0.86)', 8);
    drawText('竞争对手', 285, 52, '#f8fafc', 10.5, 700);
    drawText(phase === 2 ? '10× 颠覆体验' : '便宜 10%', 285, 70, gold(0.95), 9.5, 700);

    // Animated user dot attempting to jump
    const u = (t * 0.7) % 1;
    let ux = 75;
    let uy = 104;
    if (phase === 0) {
      ux = 75 + Math.sin(t * 2) * 8;
      uy = 104;
    } else if (phase === 1) {
      // Jumps toward moat, bounces back!
      const ping = Math.sin(u * Math.PI);
      ux = 75 + ping * 62;
      uy = 104 - Math.sin(ping * Math.PI) * 28;
    } else {
      // Stays firmly locked inside castle with shield ring
      ux = 75;
      uy = 104;
      ctx.beginPath();
      ctx.arc(ux, uy, 14 + Math.sin(t * 3) * 2, 0, Math.PI * 2);
      ctx.strokeStyle = emerald(0.75);
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    drawGlowDot(ux, uy, 5.5, phase === 1 ? gold(1) : emerald(1), 12);
    drawText('用户', ux, uy + 14, '#f8fafc', 8.5, 700);

    if (phase === 1) {
      drawText('迁移太麻烦 ↩', 180, 144, rose(0.95), 9, 700);
    } else {
      drawText(phase === 0 ? '竞品抛出小优惠' : '高转换成本锁定留存', 180, 144, muted(0.85), 9, 600);
    }

    drawText(
      phase === 0
        ? '竞争对手试图用便宜 10% 的优惠撬走老用户'
        : phase === 1
          ? '用户一算数据、习惯与社交迁移代价，果断退回原地'
          : '把转换成本做高，就为业务挖出了最难跨越的护城河',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'biz-disruptive-innovation': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawArrow, drawGlowDot }) => {
    const ox = 46;
    const oy = 142;
    const w = 274;
    const h = 108;

    // Axes
    drawArrow(ox, oy, ox, oy - h, muted(0.7), 1.4);
    drawArrow(ox, oy, ox + w, oy, muted(0.7), 1.4);
    drawText('性能', ox - 2, oy - h - 10, muted(0.9), 9.5, 600);
    drawText('时间', ox + w + 12, oy, muted(0.9), 9.5, 600);

    // Mainstream demand band (gentle slope)
    ctx.beginPath();
    ctx.moveTo(ox + 10, oy - 48);
    ctx.lineTo(ox + w - 12, oy - 68);
    ctx.strokeStyle = muted(0.55);
    ctx.lineWidth = 12;
    ctx.stroke();
    drawText('主流用户够用线', ox + 216, oy - 74, muted(0.9), 9, 600);

    // Incumbent trajectory (overshoots into high-end)
    ctx.beginPath();
    ctx.moveTo(ox + 12, oy - 68);
    ctx.lineTo(ox + w - 16, oy - 104);
    ctx.strokeStyle = gold(0.85);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawText('老巨头（性能过剩）', ox + 104, oy - 96, gold(0.95), 9.5, 700);

    // Disruptor trajectory (starts low-end, climbs steeply)
    const uMax = phase === 0 ? 0.36 : phase === 1 ? 0.68 : 1;
    const x1 = ox + 16;
    const y1 = oy - 12;
    const x2 = ox + 16 + (w - 36) * uMax;
    const y2 = oy - 12 - 86 * uMax;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = emerald(0.95);
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Animated pulse riding disruptor line
    const pulseU = ((t * 0.45) % 1) * uMax;
    const px = ox + 16 + (w - 36) * pulseU;
    const py = oy - 12 - 86 * pulseU;
    drawGlowDot(px, py, 4.5, emerald(1), 12);

    drawText('颠覆者（低端切入）', ox + 98, oy - 14, emerald(0.95), 9.5, 700);

    if (phase === 2) {
      // Crossing point highlight
      const crossX = ox + 16 + (w - 36) * 0.62;
      const crossY = oy - 12 - 86 * 0.62;
      drawGlowDot(crossX, crossY, 5.5, rgba(1), 14);
      drawText('颠覆拐点!', crossX + 34, crossY + 14, rgba(0.98), 9.5, 700);
    }

    drawText(
      phase === 0
        ? '老巨头追逐高利润高端市场，颠覆者从简陋低端市场切入'
        : phase === 1
          ? '颠覆者迭代速度极快，性能迅速逼近主流用户够用线'
          : '一旦跨过够用线，更便宜好用的颠覆者便横扫主流市场',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'biz-unit-economics': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    const baseY = 136;

    // Left: CAC bar
    drawBox(34, 28, 76, 120, rose(0.65), 'rgba(15, 23, 42, 0.85)', 8);
    drawText('获客 CAC', 72, 42, '#f8fafc', 10, 700);
    ctx.fillStyle = rose(0.8);
    ctx.beginPath();
    ctx.roundRect(54, baseY - 36, 36, 36, 4);
    ctx.fill();
    drawText('-¥100', 72, baseY - 46, rose(0.95), 10, 700);

    // Center: Monthly payback flow
    drawBox(122, 28, 114, 120, phase === 1 ? gold(0.8) : muted(0.45), 'rgba(15, 23, 42, 0.85)', 8);
    drawText('按月回本', 179, 42, '#f8fafc', 10, 700);
    const months = phase === 0 ? 1 : phase === 1 ? 4 : 12;
    const shown = Math.min(4, months);
    for (let i = 0; i < 4; i++) {
      const mx = 138 + i * 24;
      const active = i < shown;
      ctx.fillStyle = active ? gold(0.82) : muted(0.22);
      ctx.beginPath();
      ctx.roundRect(mx, baseY - (i + 1) * 14, 16, (i + 1) * 14, 3);
      ctx.fill();
    }
    drawText(
      phase === 0 ? '首月未回本' : phase === 1 ? '第4月回本 ✓' : '持续产生毛利',
      179,
      62,
      phase === 0 ? muted(0.8) : gold(0.95),
      9,
      700
    );

    // Right: LTV stacked bar
    const ltvH = phase === 0 ? 18 : phase === 1 ? 42 : 84;
    drawBox(248, 28, 82, 120, phase === 2 ? emerald(0.9) : rgba(0.6), 'rgba(15, 23, 42, 0.85)', 8);
    drawText('总价值 LTV', 289, 42, '#f8fafc', 10, 700);
    ctx.fillStyle = emerald(0.82);
    ctx.beginPath();
    ctx.roundRect(271, baseY - ltvH, 36, ltvH, 4);
    ctx.fill();
    const ltvLabel = phase === 0 ? '¥30' : phase === 1 ? '¥120' : '¥360';
    drawText(ltvLabel, 289, baseY - ltvH - 10, emerald(0.95), 10, 700);

    // Animated coin flowing from CAC -> Payback -> LTV
    if (phase >= 1) {
      const u = (t * 0.75) % 1;
      const fx = 110 + u * 138;
      drawGlowDot(fx, 108, 3.8, gold(1), 10);
    }

    if (phase === 2) {
      drawBox(128, 122, 102, 20, emerald(0.9), 'rgba(7, 11, 20, 0.94)', 10);
      drawText('LTV / CAC = 3.6×', 179, 132.5, emerald(0.98), 9.5, 800);
    }

    drawText(
      phase === 0
        ? '拉来一个新客要先花掉 ¥100 获客成本（CAC）'
        : phase === 1
          ? '靠留存与复购按月贡献毛利，4 个月收回获客投入'
          : '单客总价值 LTV > 3× CAC，单位模型跑通才值得扩张',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },
};
