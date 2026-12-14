import type { DisciplineDynamicMap } from './canvasUtils';

export const businessDynamic: DisciplineDynamicMap = {
  'biz-network-effect': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick }) => {
    const cx = 112;
    const cy = 88;
    const n = pick(3, 6, 8);
    const pts: Array<[number, number]> = Array.from({ length: n }, (_, i) => {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      return [cx + Math.cos(a) * 46, cy + Math.sin(a) * 46];
    });

    // Batched pairwise connections (2 draw calls max instead of 28)
    ctx.lineWidth = phase === 2 ? 1.1 : 1.3;
    for (let parity = 0; parity < (phase === 2 ? 2 : 1); parity++) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (phase === 2 && ((i + j) & 1) !== parity) continue;
          ctx.moveTo(pts[i][0], pts[i][1]);
          ctx.lineTo(pts[j][0], pts[j][1]);
        }
      }
      ctx.strokeStyle = phase === 2 ? rgba(0.5 + 0.3 * Math.sin(t * 2.5 + parity * 2)) : rgba(0.45);
      ctx.stroke();
    }
    pts.forEach(([x, y], i) => drawGlowDot(x, y, 4.2, i === n - 1 ? gold(1) : emerald(1)));
    drawText(`${n} 用户 → ${(n * (n - 1)) / 2} 条连接`, cx, 148, gold(0.95), 9.5, 700);

    const gx = 216;
    const gy = 136;
    const gw = 112;
    const gh = 96;
    drawBox(gx - 8, gy - gh - 12, gw + 18, gh + 32, rgba(0.45), 'rgba(15,23,42,0.84)', 8);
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
    const uNow = pick(0.35, 0.7, 0.96);
    drawGlowDot(gx + 8 + uNow * (gw - 16), gy - 4 - uNow * uNow * (gh - 26), 4.5, gold(1));
    drawText('用户数 N', gx + gw - 14, gy + 10, muted(0.85), 8.5, 600);
    caption(pick('用户很少时连接稀疏，网络整体价值有限', '每多 1 个新用户，都能与所有老用户产生新连接', '连接数按 N² 平方级爆发，形成强者恒强的网络壁垒'), rgba(0.95), 172);
  },

  'biz-two-sided-market': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot, caption, pick }) => {
    const leftCount = pick(1, 4, 5);
    const rightCount = pick(1, 3, 5);
    drawBox(28, 36, 94, 98, phase >= 1 ? emerald(0.85) : muted(0.4), 'rgba(15,23,42,0.86)', 8);
    drawText('供给侧', 75, 50, '#f8fafc', 10.5, 700);
    drawText('商家 / 司机', 75, 63, muted(0.85), 8.5, 600);
    for (let i = 0; i < leftCount; i++) drawGlowDot(44 + (i % 3) * 28, 84 + Math.floor(i / 3) * 24, 5, emerald(0.95));

    drawBox(146, 58, 68, 54, rgba(0.9), 'rgba(15,23,42,0.92)', 10);
    drawText('平台撮合', 180, 78, '#f8fafc', 10.5, 700);
    drawText(pick('冷启动僵局', '补贴破冰', '双向自转'), 180, 96, pick(muted(0.8), gold(0.95), emerald(0.95)), 9, 700);

    drawBox(238, 36, 94, 98, phase >= 2 ? rgba(0.9) : muted(0.45), 'rgba(15,23,42,0.86)', 8);
    drawText('需求侧', 285, 50, '#f8fafc', 10.5, 700);
    drawText('买家 / 乘客', 285, 63, muted(0.85), 8.5, 600);
    for (let i = 0; i < rightCount; i++) drawGlowDot(254 + (i % 3) * 28, 84 + Math.floor(i / 3) * 24, 5, rgba(0.95));

    const active = phase >= 1;
    if (!active) ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(124, 52);
    ctx.quadraticCurveTo(180, 16, 236, 52);
    ctx.strokeStyle = active ? emerald(0.85) : muted(0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(236, 118);
    ctx.quadraticCurveTo(180, 154, 124, 118);
    ctx.strokeStyle = phase === 2 ? rgba(0.9) : muted(0.4);
    ctx.stroke();
    if (!active) ctx.setLineDash([]);

    drawText('供给多吸引需求', 180, 26, active ? emerald(0.95) : muted(0.55), 9, 600);
    drawText('需求多吸引供给', 180, 146, phase === 2 ? rgba(0.95) : muted(0.55), 9, 600);
    const quad = (u: number, x0: number, y0: number, cy: number, x2: number) =>
      [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * 180 + u * u * x2, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y0] as const;
    if (active) {
      const [x1, y1] = quad((t * (phase === 2 ? 0.9 : 0.55)) % 1, 124, 52, 16, 236);
      drawGlowDot(x1, y1, 3.6, gold(1));
    }
    if (phase === 2) {
      const [x2, y2] = quad((t * 0.9 + 0.5) % 1, 236, 118, 154, 124);
      drawGlowDot(x2, y2, 3.6, rgba(1));
    }
    caption(pick('没商家就没买家、没买家就没商家，陷入鸡生蛋僵局', '先用补贴撬动供给侧，跨边引力开始吸引需求涌入', '双边跨过临界点后互相拉动，平台进入自发增长飞轮'), rgba(0.95), 172);
  },

  'biz-flywheel': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot, circle, caption, pick }) => {
    const cx = 180;
    const cy = 88;
    const r = 46;
    const angle = t * pick(0.55, 1.45, 3.0);
    circle(cx, cy, r, undefined, phase === 2 ? gold(0.9) : rgba(0.75), phase === 2 ? 3.2 : 2.2);

    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = angle + (i / 6) * Math.PI * 2;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
    }
    ctx.strokeStyle = phase === 2 ? gold(0.45) : muted(0.35);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    drawBox(cx - 24, cy - 13, 48, 26, phase === 2 ? gold(0.9) : rgba(0.8), 'rgba(7,11,20,0.94)', 13);
    drawText(pick('1×', '3×', '10×'), cx, cy, phase === 2 ? gold(1) : '#f8fafc', 11, 800);

    const dots = pick(1, 2, 4);
    for (let i = 0; i < dots; i++) {
      const a = angle + (i / dots) * Math.PI * 2;
      drawGlowDot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 4, phase === 2 ? gold(1) : emerald(1));
    }

    const nodes: Array<[string, number, number, string]> = [
      ['体验更好', 180, 26, emerald(0.9)],
      ['流量增长', 278, 88, rgba(0.95)],
      ['规模降本', 180, 150, gold(0.95)],
      ['价格更低', 82, 88, emerald(0.9)],
    ];
    for (const [label, x, y, col] of nodes) {
      drawBox(x - 34, y - 11, 68, 22, col, 'rgba(15,23,42,0.9)', 11);
      drawText(label, x, y + 0.5, '#f8fafc', 9.5, 700);
    }
    caption(pick('静止的重飞轮最难推动，前几圈需要持续费力投入', '低价带来流量，流量换来规模降本，环环相扣加速', '动量不断叠加，飞轮靠自身惯性越转越快停不下来'), rgba(0.95), 172);
  },

  'biz-moat-switching': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, circle, caption, pick }) => {
    drawBox(26, 36, 98, 96, emerald(0.85), 'rgba(15,23,42,0.86)', 8);
    drawText('现有生态', 75, 52, '#f8fafc', 10.5, 700);
    drawText('习惯 · 数据 · 关系', 75, 68, emerald(0.85), 8.5, 600);

    drawBox(136, 44, 88, 88, rose(0.75), 'rgba(244,63,94,0.12)', 6);
    drawText('转换成本沟壑', 180, 32, rose(0.95), 9.5, 700);
    ['数据迁移成本', '重新学习成本', '社交关系断裂'].forEach((w, i) => {
      drawBox(142, 52 + i * 25, 76, 20, rose(0.65), 'rgba(15,23,42,0.85)', 4);
      drawText(w, 180, 62 + i * 25, '#fecdd3', 8.5, 600);
    });

    drawBox(236, 36, 98, 96, gold(0.8), 'rgba(15,23,42,0.86)', 8);
    drawText('竞争对手', 285, 52, '#f8fafc', 10.5, 700);
    drawText(phase === 2 ? '10× 颠覆体验' : '便宜 10%', 285, 70, gold(0.95), 9.5, 700);

    let ux = 75;
    let uy = 104;
    if (phase === 0) ux += Math.sin(t * 2) * 8;
    else if (phase === 1) {
      const ping = Math.sin(((t * 0.7) % 1) * Math.PI);
      ux = 75 + ping * 62;
      uy = 104 - Math.sin(ping * Math.PI) * 28;
    } else circle(ux, uy, 14 + Math.sin(t * 3) * 2, undefined, emerald(0.75), 1.6);

    drawGlowDot(ux, uy, 5.5, phase === 1 ? gold(1) : emerald(1));
    drawText('用户', ux, uy + 14, '#f8fafc', 8.5, 700);
    drawText(pick('竞品抛出小优惠', '迁移太麻烦 ↩', '高转换成本锁定留存'), 180, 144, phase === 1 ? rose(0.95) : muted(0.85), 9, phase === 1 ? 700 : 600);
    caption(pick('竞争对手试图用便宜 10% 的优惠撬走老用户', '用户一算数据、习惯与社交迁移代价，果断退回原地', '把转换成本做高，就为业务挖出了最难跨越的护城河'), rgba(0.95), 172);
  },

  'biz-disruptive-innovation': ({ t, phase, rgba, gold, emerald, muted, drawText, drawArrow, drawGlowDot, line, caption, pick }) => {
    const ox = 46;
    const oy = 142;
    const w = 274;
    const h = 108;
    drawArrow(ox, oy, ox, oy - h, muted(0.7), 1.4);
    drawArrow(ox, oy, ox + w, oy, muted(0.7), 1.4);
    drawText('性能', ox - 2, oy - h - 10, muted(0.9), 9.5, 600);
    drawText('时间', ox + w + 12, oy, muted(0.9), 9.5, 600);

    line(ox + 10, oy - 48, ox + w - 12, oy - 68, muted(0.55), 12);
    drawText('主流用户够用线', ox + 216, oy - 74, muted(0.9), 9, 600);
    line(ox + 12, oy - 68, ox + w - 16, oy - 104, gold(0.85), 2.2);
    drawText('老巨头（性能过剩）', ox + 104, oy - 96, gold(0.95), 9.5, 700);

    const uMax = pick(0.36, 0.68, 1);
    line(ox + 16, oy - 12, ox + 16 + (w - 36) * uMax, oy - 12 - 86 * uMax, emerald(0.95), 2.6);
    const pu = ((t * 0.45) % 1) * uMax;
    drawGlowDot(ox + 16 + (w - 36) * pu, oy - 12 - 86 * pu, 4.5, emerald(1));
    drawText('颠覆者（低端切入）', ox + 98, oy - 14, emerald(0.95), 9.5, 700);

    if (phase === 2) {
      const cx = ox + 16 + (w - 36) * 0.62;
      const cy = oy - 12 - 86 * 0.62;
      drawGlowDot(cx, cy, 5.5, rgba(1));
      drawText('颠覆拐点!', cx + 34, cy + 14, rgba(0.98), 9.5, 700);
    }
    caption(pick('老巨头追逐高利润高端市场，颠覆者从简陋低端市场切入', '颠覆者迭代速度极快，性能迅速逼近主流用户够用线', '一旦跨过够用线，更便宜好用的颠覆者便横扫主流市场'), rgba(0.95), 172);
  },

  'biz-unit-economics': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, bar, caption, pick }) => {
    const baseY = 136;
    drawBox(34, 28, 76, 120, rose(0.65), 'rgba(15,23,42,0.85)', 8);
    drawText('获客 CAC', 72, 42, '#f8fafc', 10, 700);
    bar(54, baseY - 36, 36, 36, rose(0.8), 4);
    drawText('-¥100', 72, baseY - 46, rose(0.95), 10, 700);

    drawBox(122, 28, 114, 120, phase === 1 ? gold(0.8) : muted(0.45), 'rgba(15,23,42,0.85)', 8);
    drawText('按月回本', 179, 42, '#f8fafc', 10, 700);
    const shown = pick(1, 4, 4);
    for (let i = 0; i < 4; i++) bar(138 + i * 24, baseY - (i + 1) * 14, 16, (i + 1) * 14, i < shown ? gold(0.82) : muted(0.22), 3);
    drawText(pick('首月未回本', '第4月回本 ✓', '持续产生毛利'), 179, 62, phase === 0 ? muted(0.8) : gold(0.95), 9, 700);

    const ltvH = pick(18, 42, 84);
    drawBox(248, 28, 82, 120, phase === 2 ? emerald(0.9) : rgba(0.6), 'rgba(15,23,42,0.85)', 8);
    drawText('总价值 LTV', 289, 42, '#f8fafc', 10, 700);
    bar(271, baseY - ltvH, 36, ltvH, emerald(0.82), 4);
    drawText(pick('¥30', '¥120', '¥360'), 289, baseY - ltvH - 10, emerald(0.95), 10, 700);

    if (phase >= 1) drawGlowDot(110 + ((t * 0.75) % 1) * 138, 108, 3.8, gold(1));
    if (phase === 2) {
      drawBox(128, 122, 102, 20, emerald(0.9), 'rgba(7,11,20,0.94)', 10);
      drawText('LTV / CAC = 3.6×', 179, 132.5, emerald(0.98), 9.5, 800);
    }
    caption(pick('拉来一个新客要先花掉 ¥100 获客成本（CAC）', '靠留存与复购按月贡献毛利，4 个月收回获客投入', '单客总价值 LTV > 3× CAC，单位模型跑通才值得扩张'), rgba(0.95), 172);
  },
};
