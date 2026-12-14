import type { DisciplineDynamicMap } from './canvasUtils';

export const economicsDynamic: DisciplineDynamicMap = {
  'supply-demand': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, poly, bar, caption, pick }) => {
    const ox = 54;
    const oy = 142;
    drawArrow(ox, oy, ox, oy - 108, muted(0.75), 1.4);
    drawArrow(ox, oy, ox + 166, oy, muted(0.75), 1.4);
    drawText('价格 P', ox - 2, oy - 118, muted(0.9), 9.5, 600);
    drawText('数量 Q', ox + 180, oy, muted(0.9), 9.5, 600);

    const shift = phase === 0 ? 0 : phase === 1 ? 24 + Math.sin(t * 2.6) * 5 : 34;
    line(ox + 18, oy - 14, ox + 142, oy - 94, emerald(0.9), 2.2);
    drawText('供给 S', ox + 154, oy - 98, emerald(0.95), 9.5, 700);
    line(ox + 22, oy - 94, ox + 136, oy - 14, rgba(shift > 1 ? 0.35 : 0.9), 2, shift > 1 ? [4, 3] : undefined);
    drawText('D', ox + 142, oy - 12, rgba(shift > 1 ? 0.45 : 0.95), 9.5, 700);
    if (shift > 1) {
      line(ox + 22 + shift, oy - 94, ox + 136 + shift, oy - 14, rgba(0.95), 2.2);
      drawText("D'", ox + 144 + shift, oy - 12, rgba(0.98), 9.5, 700);
      drawArrow(ox + 56, oy - 74, ox + 52 + shift, oy - 74, gold(0.85), 1.4);
    }

    const ex = ox + 79 + shift * 0.48;
    const ey = oy - 53 - shift * 0.31;
    poly([[ox, ey], [ex, ey], [ex, oy]], gold(0.65), 1.2, undefined, false, [3, 3]);
    drawText(phase === 0 ? 'P0' : 'P1', ox - 14, ey, gold(0.95), 9.5, 700);
    drawText(phase === 0 ? 'Q0' : 'Q1', ex, oy + 10, gold(0.95), 9.5, 700);
    if (phase === 1) {
      line(ox + 79, oy - 53, ox + 79 + shift, oy - 53, rose(0.95), 2.6);
      drawText('抢购缺口', ox + 79 + shift * 0.5, oy - 41, rose(0.95), 9, 700);
    }
    drawGlowDot(ex, ey, 4.5, phase === 1 ? rose(1) : gold(1));

    drawBox(246, 36, 90, 98, phase === 0 ? muted(0.45) : gold(0.7), 'rgba(15,23,42,0.86)', 8);
    drawText('价格信号', 291, 51, '#f8fafc', 10.5, 700);
    const fillH = phase === 0 ? 18 : phase === 1 ? 30 + Math.sin(t * 3) * 4 : 40;
    drawBox(279, 64, 24, 44, muted(0.4), 'rgba(30,41,59,0.7)', 4);
    bar(281, 108 - fillH, 20, fillH, pick(rgba(0.8), rose(0.85), gold(0.9)), 3);
    drawText(pick('供需平衡', '涨价预警 ↑', '吸引扩产'), 291, 122, pick(emerald(0.9), rose(0.95), gold(0.95)), 9.5, 700);
    caption(pick('供需相交形成均衡价格，买方与卖方刚好出清', '需求突然右移造成短缺，价格被向上推高', '高价激励供给扩张、抑制过剩需求，达成新均衡'), rgba(0.95), 172);
  },

  'money-multiplier': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, bar, caption, pick }) => {
    const rounds: Array<[string, number, number]> = [['银行1', 100, 66], ['银行2', 80, 53], ['银行3', 64, 42], ['银行4', 51, 34]];
    const xs = [54, 134, 214, 294];
    const activeCount = pick(1, 3, 4);
    drawBox(86, 20, 188, 22, phase === 2 ? gold(0.85) : rgba(0.6), 'rgba(15,23,42,0.9)', 11);
    drawText(`准备金率 20%  ·  总货币 ${pick('¥100', '¥244...', '¥500 (5×)')}`, 180, 31, phase === 2 ? gold(0.98) : '#f8fafc', 10, 700);

    rounds.forEach(([label, val, h], i) => {
      const x = xs[i];
      const on = i < activeCount;
      const topY = 144 - h;
      drawBox(x - 21, topY, 42, h, on ? rgba(0.85) : muted(0.3), on ? 'rgba(15,23,42,0.85)' : 'rgba(15,23,42,0.35)', 6);
      if (on) {
        const resH = Math.max(8, h * 0.22);
        bar(x - 19, 144 - resH, 38, resH - 1, rose(0.72), 3);
        bar(x - 19, topY + 2, 38, h - resH - 3, emerald(0.45), 3);
      }
      drawText(`¥${val}`, x, topY - 9, on ? gold(0.95) : muted(0.45), on ? 9.5 : 9, on ? 700 : 600);
      drawText(label, x, 155, on ? '#e2e8f0' : muted(0.5), 9.5, 600);
    });

    for (let i = 0; i < activeCount - 1; i++) {
      const x1 = xs[i] + 22;
      const y1 = 144 - rounds[i][2] * 0.6;
      const x2 = xs[i + 1] - 22;
      const y2 = 144 - rounds[i + 1][2] * 0.65;
      const cx = (x1 + x2) * 0.5;
      const cy = Math.min(y1, y2) - 22;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.strokeStyle = gold(0.75);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      const u = (t * 0.85 + i * 0.28) % 1;
      drawGlowDot((1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * x2, (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * y2, 3.2, gold(1));
      drawText('贷80%', cx, cy + 4, gold(0.9), 8.5, 700);
    }
    drawText('■ 留存20%准备金', 92, 54, rose(0.9), 9, 600);
    drawText('■ 放贷80%再存款', 268, 54, emerald(0.9), 9, 600);
    caption(pick('央行注入 ¥100 基础货币，存入第一家商业银行', '银行留存 20% 准备金，将 80% 放贷形成下一轮存款', '信用层层派生，¥100 基础货币最终放大成 ¥500 货币总量'), rgba(0.95), 172);
  },

  'inflation-purchasing-power': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, bar, caption, pick }) => {
    const bills = pick(3, 5, 6);
    drawBox(28, 28, 126, 92, phase === 0 ? rgba(0.6) : gold(0.85), 'rgba(15,23,42,0.86)', 8);
    drawText('货币总量', 91, 42, '#f8fafc', 10.5, 700);
    for (let i = 0; i < bills; i++) {
      const bx = 42 + (i % 3) * 34;
      const by = 56 + Math.floor(i / 3) * 26 + (i >= 3 ? Math.sin(t * 4 + i) * 1.8 : 0);
      drawBox(bx, by, 28, 18, gold(0.9), 'rgba(251,191,36,0.2)', 3);
      drawText('¥', bx + 14, by + 9.5, gold(0.98), 9.5, 700);
    }
    drawText(pick('1× 正常供给', '增发印钞 ↑', '2× 货币泛滥'), 91, 110, phase === 0 ? emerald(0.9) : gold(0.95), 9, 700);
    drawArrow(160, 74, 194, 74, phase === 0 ? muted(0.7) : rose(0.9), 2);
    drawText('追逐', 177, 62, muted(0.9), 9, 600);

    drawBox(200, 28, 132, 92, emerald(0.7), 'rgba(15,23,42,0.86)', 8);
    drawText('商品总量（不变）', 266, 42, '#f8fafc', 10.5, 700);
    for (let i = 0; i < 3; i++) {
      drawBox(216 + i * 36, 60, 28, 28, emerald(0.85), 'rgba(52,211,153,0.16)', 5);
      drawText('货', 230 + i * 36, 74, emerald(0.95), 10, 700);
    }
    drawText(`单价：${pick('¥10', '¥16', '¥20')}`, 266, 108, phase === 0 ? emerald(0.95) : rose(0.95), 10.5, 700);

    drawBox(46, 132, 268, 22, muted(0.45), 'rgba(15,23,42,0.85)', 6);
    drawText('单张购买力', 88, 143, '#e2e8f0', 9.5, 600);
    const fillW = Math.round(166 * pick(1, 0.62, 0.45));
    bar(132, 137, 166, 12, 'rgba(30,41,59,0.8)', 4);
    bar(132, 137, fillW, 12, pick(emerald(0.85), gold(0.85), rose(0.9)), 4);
    drawText(pick('100%', '62%', '45% 缩水'), 132 + fillW * 0.5, 143, '#070b14', 8.5, 800);
    caption(pick('货币与商品数量匹配，物价稳定在 ¥10', '货币超发但商品没变多，更多钱追逐同样多的货', '物价翻倍上涨，你手里每一块钱的购买力被悄悄稀释'), rgba(0.95), 172);
  },

  'leverage-liquidation': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, poly, bar, caption, pick }) => {
    const fx = 88;
    const fy = 114;
    const tilt = phase === 0 ? Math.sin(t * 1.8) * 0.04 : phase === 1 ? 0.24 + Math.sin(t * 3.5) * 0.04 : 0.44;
    poly([[fx, fy], [fx - 14, fy + 24], [fx + 14, fy + 24]], undefined, 0, muted(0.5), true);
    drawText('10× 杠杆支点', fx, fy + 34, muted(0.9), 9, 600);

    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(tilt);
    line(-48, 0, 116, 0, phase === 2 ? rose(0.95) : gold(0.9), 4);
    drawBox(-52, -26, 42, 22, rgba(0.85), 'rgba(15,23,42,0.9)', 4);
    drawText(pick('资产0%', '跌-6%', '跌-10%'), -31, -15, '#f8fafc', 9, 700);
    drawBox(74, -26, 48, 22, phase === 2 ? rose(0.95) : emerald(0.85), 'rgba(15,23,42,0.9)', 4);
    drawText(pick('本金0%', '亏-60%', '亏-100%'), 98, -15, pick(emerald(0.95), gold(0.95), rose(0.98)), 9, 700);
    ctx.restore();

    drawBox(236, 26, 96, 114, phase === 2 ? rose(0.95) : muted(0.55), 'rgba(15,23,42,0.86)', 8);
    drawText('账户保证金', 284, 40, '#f8fafc', 10, 700);
    drawBox(248, 88, 72, 42, muted(0.5), 'rgba(100,116,139,0.25)', 4);
    drawText('借入 90%', 284, 109, muted(0.9), 9.5, 600);
    const eqH = pick(30, 12, 0);
    if (eqH > 0) {
      bar(248, 86 - eqH, 72, eqH, phase === 0 ? emerald(0.75) : gold(0.85), 3);
      if (eqH >= 14) drawText('本金', 284, 86 - eqH / 2, '#070b14', 9, 800);
    }
    line(242, 87, 326, 87, rose(0.95), 1.6, [4, 3]);
    if (phase === 2) {
      drawGlowDot(284, 68, 4, rose(0.7 + Math.sin(t * 6) * 0.3));
      drawText('强平爆仓!', 284, 68, rose(1), 10.5, 800);
    } else drawText('强平线', 284, 54, rose(0.8), 8.5, 600);
    caption(pick('10 倍杠杆：用 ¥10 自有本金撬动 ¥100 资产', '资产仅微跌 6%，亏损全由本金承担，已腰斩 60%', '资产下跌 10% 即击穿强平线，本金瞬间清零爆仓'), rgba(0.95), 172);
  },

  'short-hedge': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, caption, pick }) => {
    const plot = (x0: number, w: number, fn: (u: number) => number, col: string, lw = 2) => {
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const u = i / 32;
        if (i === 0) ctx.moveTo(x0 + u * w, fn(u));
        else ctx.lineTo(x0 + u * w, fn(u));
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    drawBox(34, 24, 190, 56, rose(0.6), 'rgba(15,23,42,0.84)', 7);
    drawText('现货多头（持有资产）', 98, 36, '#f8fafc', 9.5, 700);
    drawText(phase === 0 ? '波动 -20%' : '-20%', 194, 36, rose(0.95), 9.5, 700);
    plot(46, 166, (u) => 48 + u * 22 + Math.sin(u * 8 + t * 2.2) * 3.5, rose(0.9));

    const on = phase >= 1;
    drawBox(34, 90, 190, 56, on ? emerald(0.75) : muted(0.3), 'rgba(15,23,42,0.84)', 7);
    drawText('做空对冲（反向合约）', 98, 102, on ? '#f8fafc' : muted(0.55), 9.5, 700);
    drawText(on ? '+20%' : '未开启', 196, 102, on ? emerald(0.95) : muted(0.5), 9.5, 700);
    if (on) plot(46, 166, (u) => 136 - (u * 22 + Math.sin(u * 8 + t * 2.2) * 3.5), emerald(0.95));
    else drawText('下跌时无保护', 129, 124, muted(0.55), 9.5, 600);

    drawBox(238, 36, 98, 98, phase === 2 ? emerald(0.9) : rgba(0.6), 'rgba(15,23,42,0.9)', 8);
    drawText('组合净值', 287, 52, '#f8fafc', 10.5, 700);
    plot(252, 70, (u) => (phase === 0 ? 74 + u * 26 + Math.sin(u * 6 + t * 2.2) * 3 : phase === 1 ? 86 + Math.sin(u * 6 + t * 2.2) * 2 : 86), phase === 0 ? rose(0.9) : emerald(0.95), 2.4);
    drawGlowDot(322, phase === 0 ? 100 : 86, 4, phase === 0 ? rose(1) : emerald(1));
    drawText(pick('净亏 -20%', '盈亏互抵', '波动归零 ✓'), 287, 118, pick(rose(0.95), gold(0.95), emerald(0.95)), 9.5, 700);
    caption(pick('只做多现货，市场下跌时账户净值直接受损', '加入等额做空头寸：现货跌多少，空单就赚多少', '涨跌风险彼此抵消，锁定平稳净值这就是对冲'), rgba(0.95), 172);
  },

  'minsky-cycle': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawGlowDot, line, circle, caption, pick }) => {
    line(34, 142, 328, 142, muted(0.45), 1.2);
    const pt = (u: number): [number, number] => [
      40 + u * 280,
      u < 0.4 ? 128 - u * 75 : u < 0.72 ? 98 - ((u - 0.4) / 0.32) ** 1.45 * 62 : 36 + ((u - 0.72) / 0.28) ** 0.75 * 102,
    ];
    const seg = (a: number, b: number, col: string) => {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const [x, y] = pt(a + (b - a) * (i / 24));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    };
    seg(0, 0.4, emerald(0.9));
    seg(0.4, 0.72, gold(0.95));
    seg(0.72, 1, rose(0.95));
    drawText('稳健繁荣', 86, 126, emerald(0.9), 9.5, 700);
    drawText('加杠杆泡沫', 184, 58, gold(0.95), 9.5, 700);
    drawText('明斯基时刻', 274, 34, rose(0.98), 10, 700);
    drawText('抛售踩踏', 298, 122, rose(0.9), 9.5, 700);

    const a = (t * 0.35) % 1;
    const [dx, dy] = pt(phase === 0 ? a * 0.38 : phase === 1 ? 0.4 + a * 0.32 : 0.72 + a * 0.27);
    drawGlowDot(dx, dy, 5, pick(emerald(1), gold(1), rose(1)));
    const [px, py] = pt(0.72);
    circle(px, py, 7 + Math.sin(t * 5) * 2, undefined, rose(phase === 2 ? 0.85 : 0.35), 1.4);
    caption(pick('长期稳定让人放松警惕，温和借贷推动经济上行', '乐观情绪催生高杠杆投机，靠借新债还旧债维持', '微小冲击刺破信心，资产暴跌与债务踩踏瞬间爆发'), rgba(0.95), 172);
  },
};
