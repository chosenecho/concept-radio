import type { DisciplineDynamicMap } from './canvasUtils';

export const systemsDynamic: DisciplineDynamicMap = {
  'sys-stock-flow': ({ ctx, t, rgba, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot, poly, bar, caption, pick }) => {
    const inflow = pick(0.95, 0.55, 0.25);
    const outflow = pick(0.25, 0.55, 0.9);
    const level = Math.max(0.14, Math.min(0.86, pick(0.68, 0.52, 0.26) + Math.sin(t * 1.4) * 0.08));

    ctx.lineCap = 'round';
    poly([[28, 46], [96, 46], [96, 56]], emerald(0.7), 6);
    drawText(`流入 ${Math.round(inflow * 10)}L/s`, 62, 30, emerald(0.95), 10, 700);
    drawArrow(36, 46, 80, 46, '#ffffff', 1.3);

    const waterH = 84 * level;
    const waterTop = 136 - waterH;
    const dCnt = Math.max(2, Math.round(inflow * 5));
    for (let i = 0; i < dCnt; i++) {
      const p = (t * (1.2 + inflow) + i / dCnt) % 1;
      drawGlowDot(96 + Math.sin(p * 4) * 1.5, 58 + p * Math.max(8, waterTop - 58), 2.4 + inflow, emerald(0.9));
    }

    bar(110, waterTop, 140, waterH - 2, rgba(0.35));
    ctx.beginPath();
    for (let x = 110; x <= 250; x += 4) {
      const wy = waterTop + Math.sin((x - 108) * 0.09 + t * 4) * 2.2;
      if (x === 110) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.strokeStyle = rgba(0.95);
    ctx.lineWidth = 2;
    ctx.stroke();

    poly([[108, 52], [108, 136], [252, 136], [252, 52]], muted(0.85), 2.4);
    drawText('存量 (水位)', 180, 30, '#f8fafc', 10.5, 700);
    drawText(`${Math.round(level * 100)}%`, 180, Math.min(124, waterTop + waterH * 0.52), '#ffffff', 12, 700);

    poly([[252, 122], [318, 122], [318, 132]], rose(0.75), 6);
    drawText(`流出 ${Math.round(outflow * 10)}L/s`, 292, 104, rose(0.95), 10, 700);
    drawArrow(262, 122, 304, 122, '#ffffff', 1.3);
    const oCnt = Math.max(2, Math.round(outflow * 5));
    for (let i = 0; i < oCnt; i++) drawGlowDot(318, 134 + ((t * (1.2 + outflow) + i / oCnt) % 1) * 18, 2.2 + outflow, rose(0.9));
    drawText(pick('流入 > 流出：水位上升', '流入 = 流出：动态平衡', '流入 < 流出：水位下降'), 180, 152, pick(emerald(0.9), gold(0.95), rose(0.9)), 9.5, 700);
    caption(pick('水龙头开得比下水口大，浴缸里的存量就会不断上涨', '进水速度刚好等于排水速度，水位看似静止其实在流动', '排水大于进水，存量持续消耗直至见底'), rgba(0.95), 172);
  },

  'sys-positive-feedback': ({ ctx, t, phase, rgba, gold, rose, muted, drawText, drawGlowDot, poly, circle, caption, pick }) => {
    poly([[30, 48], [226, 144], [30, 144]], undefined, 0, rgba(0.11), true);
    poly([[30, 48], [226, 144]], rgba(0.75), 2);

    const raw = (t * pick(0.25, 0.42, 0.6)) % 1;
    const u = phase === 0 ? raw * 0.45 : phase === 1 ? 0.15 + raw * 0.65 : raw;
    const e = u * u;
    const sx = 44 + e * 164;
    const r = 6 + e * 18;
    const cy = 48 + ((sx - 30) / 196) * 96 - r - 1;

    for (let i = 1; i <= 5; i++) {
      const tu = Math.max(0, e - i * 0.08);
      const tx = 44 + tu * 164;
      circle(tx, 48 + ((tx - 30) / 196) * 96 - (6 + tu * 18), Math.max(2, (6 + tu * 18) * 0.45), rgba(0.18 - i * 0.025));
    }
    ctx.save();
    ctx.translate(sx, cy);
    ctx.rotate(e * 14);
    circle(0, 0, r, 'rgba(241,245,249,0.92)', phase === 2 ? rose(0.95) : gold(0.95), 2);
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, 0);
    ctx.lineTo(r * 0.55, 0);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(0, r * 0.55);
    ctx.strokeStyle = muted(0.5);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    drawText('滚雪球加速', 112, 30, '#f8fafc', 10.5, 700);
    drawText(`体积 ×${(1 + e * 8).toFixed(1)}`, 112, 134, gold(0.95), 9.5, 700);
    circle(286, 86, 30, undefined, phase === 2 ? rose(0.85) : gold(0.85), 2);
    const a = t * (2 + phase * 1.2);
    drawGlowDot(286 + Math.cos(a) * 30, 86 + Math.sin(a) * 30, 4, rose(0.95));
    drawText('+', 286, 86, rose(0.98), 18, 800);
    drawText('雪球变大', 286, 42, '#f8fafc', 10, 700);
    drawText('粘雪更快', 286, 130, gold(0.95), 10, 700);
    caption(pick('起初只是一小团雪，滚得慢、粘上的新雪也少', '表面积变大后粘雪更快，结果反过来放大了原因', '正反馈不断自我强化，最终引爆指数级失控增长'), rgba(0.95), 172);
  },

  'sys-negative-feedback': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, caption, pick }) => {
    const cyc = (t * 0.45) % 1;
    const temp = 24 + (phase === 0 ? 5.2 : Math.exp(-cyc * 3.2) * Math.cos(cyc * Math.PI * 4.5) * 6);
    drawBox(24, 34, 78, 108, rgba(0.65), 'rgba(15,23,42,0.9)', 8);
    drawText('空调温控', 63, 49, muted(0.95), 9.5, 700);
    drawText(`${temp.toFixed(1)}°C`, 63, 74, '#ffffff', 14, 700);
    drawText('目标 24°C', 63, 94, emerald(0.95), 9.5, 700);
    drawText(temp > 24.4 ? '强力制冷 ↓' : temp < 23.6 ? '轻微回温 ↑' : '恒温稳定 ✓', 63, 120, temp > 24.4 ? rgba(0.95) : temp < 23.6 ? rose(0.95) : emerald(0.95), 9.5, 700);

    const midY = 88;
    drawBox(116, 34, 218, 108, muted(0.35), 'rgba(15,23,42,0.55)', 6);
    line(122, midY, 328, midY, emerald(0.85), 1.4, [4, 4]);
    drawText('24°C 目标线', 296, midY - 10, emerald(0.95), 9, 700);

    const prog = phase === 0 ? 0.22 : phase === 1 ? 0.58 + cyc * 0.35 : 0.98;
    let tipX = 126;
    let tipY = midY - 34;
    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const u = (i / 50) * prog;
      tipX = 126 + u * 196;
      tipY = midY - Math.exp(-u * 3.8) * Math.cos(u * Math.PI * 5) * 38;
      if (i === 0) ctx.moveTo(tipX, tipY);
      else ctx.lineTo(tipX, tipY);
    }
    ctx.strokeStyle = gold(0.95);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawGlowDot(tipX, tipY, 4.5, '#fbbf24');
    drawText(phase >= 1 ? '偏差越大 → 纠偏越强' : '室温偏高：触发负反馈', 225, 24, phase >= 1 ? rgba(0.95) : rose(0.95), 9.5, 700);
    caption(pick('室温冲到 29°C，传感器立刻发现偏离了 24°C 目标', '负反馈反向施力拉回偏差，波动幅度一轮比一轮小', '最终稳稳锁死在 24°C，这就是系统自我稳定的秘密'), rgba(0.95), 172);
  },

  'sys-delay-oscillation': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, circle, caption, pick }) => {
    const ka = Math.sin(t * 2.2) * 0.9;
    const hot = ka > 0;
    circle(56, 68, 20, 'rgba(15,23,42,0.9)', hot ? rose(0.9) : rgba(0.9), 2);
    line(56, 68, 56 + Math.sin(ka) * 15, 68 - Math.cos(ka) * 15, '#ffffff', 2.5);
    drawText('调水温', 56, 34, '#f8fafc', 10, 700);
    drawText(hot ? '拧热' : '拧冷', 56, 102, hot ? rose(0.95) : rgba(0.95), 9.5, 700);

    ctx.lineCap = 'round';
    line(80, 68, 188, 68, muted(0.5), 10);
    drawText('管道延迟 Δt', 134, 48, gold(0.95), 9.5, 700);
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.55 + i / 6) % 1;
      drawGlowDot(86 + u * 96, 68, 3.6, Math.sin((t - u * 1.8) * 2.2) > 0 ? rose(0.95) : rgba(0.95));
    }

    const midY = 87;
    drawBox(202, 34, 132, 106, muted(0.35), 'rgba(15,23,42,0.55)', 6);
    line(208, midY, 328, midY, emerald(0.8), 1.2, [3, 3]);
    drawText('过烫', 226, 47, rose(0.9), 9, 700);
    drawText('过冷', 226, 128, rgba(0.9), 9, 700);
    const amp = pick(14, 30, 38);
    let lx = 210;
    let ly = midY;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      lx = 210 + u * 116;
      ly = midY - Math.sin(u * Math.PI * 4 - t * 2.2) * amp;
      if (i === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    }
    ctx.strokeStyle = phase === 2 ? rose(0.95) : gold(0.95);
    ctx.lineWidth = 2;
    ctx.stroke();
    drawGlowDot(lx, ly, 4, '#ffffff');
    drawText('动作太急 + 反馈太慢', 112, 130, muted(0.9), 9.5, 600);
    caption(pick('拧开热水后冷水还在管子里，你以为没拧够继续加大', '几秒后滚烫热水突然冲出，你又慌忙猛拧到最冷', '反馈延迟叠加过度纠偏，系统就会反复剧烈振荡'), rgba(0.95), 172);
  },

  'sys-emergence': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawGlowDot, circle, caption, pick }) => {
    const cx = 180;
    const cy = 88;
    if (phase === 2) circle(cx, cy, 46, undefined, gold(0.35 + Math.sin(t * 3) * 0.12), 8);

    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i < 20; i++) {
      const s = i * 2.39996;
      if (phase === 0) {
        pts.push([44 + ((i * 53 + Math.sin(t * 1.1 + s) * 28 + 300) % 272), 38 + ((i * 37 + Math.cos(t * 1.3 + s * 1.7) * 22 + 200) % 100), Math.atan2(Math.cos(t * 1.3 + s * 1.7), Math.sin(t * 1.1 + s))]);
      } else if (phase === 1) {
        const b = i % 3;
        pts.push([74 + b * 106 + Math.cos(t * 1.5 + i) * 24, 88 + Math.sin(t * 1.8 + i * 0.9) * 32, Math.sin(t * 1.2 + b) * 0.4]);
      } else {
        const a = (i / 20) * Math.PI * 2 + t * 1.15;
        const r = 46 + Math.sin(a * 3 + t * 2) * 5;
        pts.push([cx + Math.cos(a) * r * 1.35, cy + Math.sin(a) * r * 0.85, a + Math.PI / 2]);
      }
    }

    // Batched neighbor links (1 stroke instead of up to 190)
    if (phase >= 1) {
      ctx.beginPath();
      for (let i = 0; i < 20; i++) {
        for (let j = i + 1; j < 20; j++) {
          const dx = pts[i][0] - pts[j][0];
          const dy = pts[i][1] - pts[j][1];
          if (dx * dx + dy * dy < 1600) {
            ctx.moveTo(pts[i][0], pts[i][1]);
            ctx.lineTo(pts[j][0], pts[j][1]);
          }
        }
      }
      ctx.strokeStyle = phase === 1 ? emerald(0.35) : rgba(0.28);
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const col = pick(rgba(0.9), emerald(0.9), gold(0.95));
    ctx.beginPath();
    for (const [x, y, ang] of pts) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * 7, y + Math.sin(ang) * 7);
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    for (const [x, y] of pts) drawGlowDot(x, y, 3.2, col);

    drawText(pick('个体无序漫游', '仅看邻居对齐', '宏观秩序涌现'), 180, 26, phase === 2 ? gold(0.98) : '#f8fafc', 10.5, 700);
    if (phase === 2) drawText('整体 > 部分之和', cx, cy, muted(0.95), 9.5, 700);
    caption(pick('每只鸟只管自己飞，没有头领也没有总指挥', '只要遵循简单局部规则：别撞上、跟紧身边的同伴', '无数个体互动竟自发涌现出宏观旋涡，个体本身并不具备'), rgba(0.95), 172);
  },

  'sys-tipping-point': ({ ctx, t, phase, rgba, gold, rose, muted, drawText, drawBox, drawGlowDot, line, poly, bar, caption, pick }) => {
    const temp = phase === 0 ? 55 + Math.sin(t * 1.4) * 8 : phase === 1 ? 96 + Math.sin(t * 3) * 2.5 : 100 + Math.abs(Math.sin(t * 4)) * 3;
    const boil = phase === 2;
    bar(50, 80, 110, 52, boil ? rgba(0.45) : rgba(0.32));
    poly([[48, 64], [48, 134], [162, 134], [162, 64]], muted(0.9), 2.4);

    const fCnt = phase === 0 ? 3 : 5;
    ctx.fillStyle = boil ? rose(0.95) : gold(0.9);
    ctx.beginPath();
    for (let i = 0; i < fCnt; i++) {
      const fx = 68 + (i / (fCnt - 1)) * 74;
      const fh = (phase === 0 ? 7 : 12) + Math.sin(t * 12 + i * 2) * 2.5;
      ctx.moveTo(fx - 5, 148);
      ctx.quadraticCurveTo(fx, 148 - fh * 1.8, fx + 5, 148);
    }
    ctx.fill();

    if (phase >= 1) {
      const bCnt = boil ? 12 : 4;
      for (let i = 0; i < bCnt; i++) {
        const u = (t * (boil ? 1.4 : 0.6) + i / bCnt) % 1;
        const by = 126 - u * (boil ? 102 : 44);
        drawGlowDot(62 + ((i * 29) % 86) + Math.sin(t * 5 + i) * 3, Math.max(24, by), boil ? 3.2 : 2.2, by < 80 ? 'rgba(248,250,252,0.85)' : rgba(0.95));
      }
    }
    drawText(boil ? '剧烈沸腾!' : '液态水', 105, 106, '#ffffff', 10.5, 700);

    drawBox(204, 34, 128, 108, boil ? rose(0.85) : muted(0.4), 'rgba(15,23,42,0.65)', 8);
    drawText('温度计', 268, 50, muted(0.95), 9.5, 700);
    drawText(`${Math.round(temp)}°C`, 268, 72, boil ? rose(0.98) : gold(0.95), 16, 800);
    bar(218, 96, 100, 12, 'rgba(30,41,59,0.9)', 6);
    bar(218, 96, 100 * Math.min(1, temp / 110), 12, boil ? rose(0.95) : gold(0.9), 6);
    const tx = 218 + 100 * (100 / 110);
    line(tx, 92, tx, 112, '#ffffff', 1.6);
    drawText('临界点 100°C', 268, 126, boil ? rose(0.95) : '#f8fafc', 9.5, 700);
    caption(pick('从 50°C 烧到 90°C，水面依然平静，只有量变', '逼近 99°C 临界点，气泡蠢蠢欲动但仍维持液态', '跨过 100°C 最后一度，瞬间质变沸腾化为蒸汽'), rgba(0.95), 172);
  },
};
