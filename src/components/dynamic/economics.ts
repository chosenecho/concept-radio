import type { DisciplineDynamicMap } from './canvasUtils';

export const economicsDynamic: DisciplineDynamicMap = {
  'supply-demand': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot }) => {
    const ox = 54;
    const oy = 142;
    const axW = 166;
    const axH = 108;

    // Axes
    drawArrow(ox, oy, ox, oy - axH, muted(0.75), 1.4);
    drawArrow(ox, oy, ox + axW, oy, muted(0.75), 1.4);
    drawText('价格 P', ox - 2, oy - axH - 10, muted(0.9), 9.5, 600);
    drawText('数量 Q', ox + axW + 14, oy, muted(0.9), 9.5, 600);

    // Demand shift amount
    const shift =
      phase === 0
        ? 0
        : phase === 1
          ? 24 + Math.sin(t * 2.6) * 5
          : 34;

    // Supply curve S: (ox+18, oy-14) -> (ox+142, oy-94)
    const sx1 = ox + 18;
    const sy1 = oy - 14;
    const sx2 = ox + 142;
    const sy2 = oy - 94;
    ctx.beginPath();
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);
    ctx.strokeStyle = emerald(0.9);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawText('供给 S', sx2 + 12, sy2 - 4, emerald(0.95), 9.5, 700);

    // Base Demand curve D0: (ox+22, oy-94) -> (ox+136, oy-14)
    const dx1 = ox + 22;
    const dy1 = oy - 94;
    const dx2 = ox + 136;
    const dy2 = oy - 14;
    ctx.save();
    if (shift > 1) ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(dx1, dy1);
    ctx.lineTo(dx2, dy2);
    ctx.strokeStyle = rgba(shift > 1 ? 0.35 : 0.9);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    drawText('D', dx2 + 6, dy2 + 2, rgba(shift > 1 ? 0.45 : 0.95), 9.5, 700);

    // Shifted Demand D'
    if (shift > 1) {
      ctx.beginPath();
      ctx.moveTo(dx1 + shift, dy1);
      ctx.lineTo(dx2 + shift, dy2);
      ctx.strokeStyle = rgba(0.95);
      ctx.lineWidth = 2.2;
      ctx.stroke();
      drawText("D'", dx2 + shift + 8, dy2 + 2, rgba(0.98), 9.5, 700);
      drawArrow(ox + 56, oy - 74, ox + 56 + shift - 4, oy - 74, gold(0.85), 1.4);
    }

    // Equilibrium points (approximate linear intersection)
    const e0x = ox + 79;
    const e0y = oy - 53;
    const eqShiftX = shift * 0.48;
    const eqShiftY = shift * 0.31;
    const ex = e0x + eqShiftX;
    const ey = e0y - eqShiftY;

    // Dashed projections
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(ox, ey);
    ctx.lineTo(ex, ey);
    ctx.lineTo(ex, oy);
    ctx.strokeStyle = gold(0.65);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    drawText(phase === 0 ? 'P0' : 'P1', ox - 14, ey, gold(0.95), 9.5, 700);
    drawText(phase === 0 ? 'Q0' : 'Q1', ex, oy + 10, gold(0.95), 9.5, 700);

    if (phase === 1) {
      // Shortage gap at P0
      ctx.beginPath();
      ctx.moveTo(e0x, e0y);
      ctx.lineTo(e0x + shift, e0y);
      ctx.strokeStyle = rose(0.95);
      ctx.lineWidth = 2.6;
      ctx.stroke();
      drawText('抢购缺口', e0x + shift * 0.5, e0y + 12, rose(0.95), 9, 700);
    }

    drawGlowDot(ex, ey, 4.5, phase === 1 ? rose(1) : gold(1), 12);

    // Right price signal dashboard
    drawBox(246, 36, 90, 98, phase === 0 ? muted(0.45) : gold(0.7), 'rgba(15, 23, 42, 0.86)', 8);
    drawText('价格信号', 291, 51, '#f8fafc', 10.5, 700);
    const barMax = 44;
    const fillH = phase === 0 ? 18 : phase === 1 ? 30 + Math.sin(t * 3) * 4 : 40;
    drawBox(279, 64, 24, barMax, muted(0.4), 'rgba(30, 41, 59, 0.7)', 4);
    ctx.fillStyle = phase === 0 ? rgba(0.8) : phase === 1 ? rose(0.85) : gold(0.9);
    ctx.beginPath();
    ctx.roundRect(281, 64 + barMax - fillH, 20, fillH, 3);
    ctx.fill();
    drawText(
      phase === 0 ? '供需平衡' : phase === 1 ? '涨价预警 ↑' : '吸引扩产',
      291,
      122,
      phase === 0 ? emerald(0.9) : phase === 1 ? rose(0.95) : gold(0.95),
      9.5,
      700
    );

    drawText(
      phase === 0
        ? '供需相交形成均衡价格，买方与卖方刚好出清'
        : phase === 1
          ? '需求突然右移造成短缺，价格被向上推高'
          : '高价激励供给扩张、抑制过剩需求，达成新均衡',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'money-multiplier': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    const rounds = [
      { label: '银行1', val: 100, h: 66 },
      { label: '银行2', val: 80, h: 53 },
      { label: '银行3', val: 64, h: 42 },
      { label: '银行4', val: 51, h: 34 },
    ];
    const baseY = 144;
    const xs = [54, 134, 214, 294];
    const activeCount = phase === 0 ? 1 : phase === 1 ? 3 : 4;

    // Top total supply banner
    const totalVal = phase === 0 ? '¥100' : phase === 1 ? '¥244...' : '¥500 (5×)';
    drawBox(86, 20, 188, 22, phase === 2 ? gold(0.85) : rgba(0.6), 'rgba(15, 23, 42, 0.9)', 11);
    drawText(`准备金率 20%  ·  总货币 ${totalVal}`, 180, 31, phase === 2 ? gold(0.98) : '#f8fafc', 10, 700);

    // Draw bank bars
    rounds.forEach((r, i) => {
      const x = xs[i];
      const active = i < activeCount;
      const bw = 42;
      const topY = baseY - r.h;

      drawBox(
        x - bw / 2,
        topY,
        bw,
        r.h,
        active ? rgba(0.85) : muted(0.3),
        active ? 'rgba(15, 23, 42, 0.85)' : 'rgba(15, 23, 42, 0.35)',
        6
      );

      if (active) {
        // Reserve 20% (bottom locked rose)
        const resH = Math.max(8, r.h * 0.22);
        ctx.fillStyle = rose(0.72);
        ctx.beginPath();
        ctx.roundRect(x - bw / 2 + 2, baseY - resH, bw - 4, resH - 1, 3);
        ctx.fill();

        // Loanable 80% (upper emerald/gold)
        const loanH = r.h - resH - 3;
        ctx.fillStyle = emerald(0.45);
        ctx.beginPath();
        ctx.roundRect(x - bw / 2 + 2, topY + 2, bw - 4, loanH, 3);
        ctx.fill();

        drawText(`¥${r.val}`, x, topY - 9, gold(0.95), 9.5, 700);
      } else {
        drawText(`¥${r.val}`, x, topY - 9, muted(0.45), 9, 600);
      }

      drawText(r.label, x, baseY + 11, active ? '#e2e8f0' : muted(0.5), 9.5, 600);
    });

    // Animated lending arcs between banks
    for (let i = 0; i < activeCount - 1; i++) {
      const x1 = xs[i] + 22;
      const y1 = baseY - rounds[i].h * 0.6;
      const x2 = xs[i + 1] - 22;
      const y2 = baseY - rounds[i + 1].h * 0.65;
      const cx = (x1 + x2) * 0.5;
      const cy = Math.min(y1, y2) - 22;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.strokeStyle = gold(0.75);
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Traveling loan pulse
      const u = (t * 0.85 + i * 0.28) % 1;
      const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * x2;
      const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * y2;
      drawGlowDot(px, py, 3.2, gold(1), 8);
      drawText('贷80%', cx, cy + 4, gold(0.9), 8.5, 700);
    }

    // Legend tags
    drawText('■ 留存20%准备金', 92, 54, rose(0.9), 9, 600);
    drawText('■ 放贷80%再存款', 268, 54, emerald(0.9), 9, 600);

    drawText(
      phase === 0
        ? '央行注入 ¥100 基础货币，存入第一家商业银行'
        : phase === 1
          ? '银行留存 20% 准备金，将 80% 放贷形成下一轮存款'
          : '信用层层派生，¥100 基础货币最终放大成 ¥500 货币总量',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'inflation-purchasing-power': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow }) => {
    const bills = phase === 0 ? 3 : phase === 1 ? 5 : 6;
    const price = phase === 0 ? '¥10' : phase === 1 ? '¥16' : '¥20';
    const powerRatio = phase === 0 ? 1 : phase === 1 ? 0.62 : 0.45;

    // Left: Money supply box
    drawBox(28, 28, 126, 92, phase === 0 ? rgba(0.6) : gold(0.85), 'rgba(15, 23, 42, 0.86)', 8);
    drawText('货币总量', 91, 42, '#f8fafc', 10.5, 700);
    for (let i = 0; i < bills; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const bx = 42 + col * 34;
      const by = 56 + row * 26 + (i >= 3 ? Math.sin(t * 4 + i) * 1.8 : 0);
      drawBox(bx, by, 28, 18, gold(0.9), 'rgba(251, 191, 36, 0.2)', 3);
      drawText('¥', bx + 14, by + 9.5, gold(0.98), 9.5, 700);
    }
    drawText(
      phase === 0 ? '1× 正常供给' : phase === 1 ? '增发印钞 ↑' : '2× 货币泛滥',
      91,
      110,
      phase === 0 ? emerald(0.9) : gold(0.95),
      9,
      700
    );

    // Center arrow
    drawArrow(160, 74, 194, 74, phase === 0 ? muted(0.7) : rose(0.9), 2);
    drawText('追逐', 177, 62, muted(0.9), 9, 600);

    // Right: Fixed goods box
    drawBox(200, 28, 132, 92, emerald(0.7), 'rgba(15, 23, 42, 0.86)', 8);
    drawText('商品总量（不变）', 266, 42, '#f8fafc', 10.5, 700);
    for (let i = 0; i < 3; i++) {
      const gx = 216 + i * 36;
      const gy = 60;
      drawBox(gx, gy, 28, 28, emerald(0.85), 'rgba(52, 211, 153, 0.16)', 5);
      drawText('货', gx + 14, gy + 14, emerald(0.95), 10, 700);
    }
    drawText(`单价：${price}`, 266, 108, phase === 0 ? emerald(0.95) : rose(0.95), 10.5, 700);

    // Bottom purchasing power shrink bar
    drawBox(46, 132, 268, 22, muted(0.45), 'rgba(15, 23, 42, 0.85)', 6);
    const barW = 166;
    const fillW = Math.round(barW * powerRatio);
    drawText('单张购买力', 88, 143, '#e2e8f0', 9.5, 600);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.8)';
    ctx.beginPath();
    ctx.roundRect(132, 137, barW, 12, 4);
    ctx.fill();
    ctx.fillStyle = phase === 0 ? emerald(0.85) : phase === 1 ? gold(0.85) : rose(0.9);
    ctx.beginPath();
    ctx.roundRect(132, 137, fillW, 12, 4);
    ctx.fill();
    drawText(
      phase === 0 ? '100%' : phase === 1 ? '62%' : '45% 缩水',
      132 + fillW * 0.5,
      143,
      '#070b14',
      8.5,
      800
    );

    drawText(
      phase === 0
        ? '货币与商品数量匹配，物价稳定在 ¥10'
        : phase === 1
          ? '货币超发但商品没变多，更多钱追逐同样多的货'
          : '物价翻倍上涨，你手里每一块钱的购买力被悄悄稀释',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'leverage-liquidation': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    // Left: 10x Lever Seesaw
    const fulcrumX = 88;
    const fulcrumY = 114;
    const tilt =
      phase === 0
        ? Math.sin(t * 1.8) * 0.04
        : phase === 1
          ? 0.24 + Math.sin(t * 3.5) * 0.04
          : 0.44;

    // Fulcrum triangle
    ctx.beginPath();
    ctx.moveTo(fulcrumX, fulcrumY);
    ctx.lineTo(fulcrumX - 14, fulcrumY + 24);
    ctx.lineTo(fulcrumX + 14, fulcrumY + 24);
    ctx.closePath();
    ctx.fillStyle = muted(0.5);
    ctx.fill();
    drawText('10× 杠杆支点', fulcrumX, fulcrumY + 34, muted(0.9), 9, 600);

    // Seesaw beam
    ctx.save();
    ctx.translate(fulcrumX, fulcrumY);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-48, 0);
    ctx.lineTo(116, 0);
    ctx.strokeStyle = phase === 2 ? rose(0.95) : gold(0.9);
    ctx.lineWidth = 4;
    ctx.stroke();

    // Left short arm: Asset drop
    drawBox(-52, -26, 42, 22, rgba(0.85), 'rgba(15, 23, 42, 0.9)', 4);
    drawText(phase === 0 ? '资产0%' : phase === 1 ? '跌-6%' : '跌-10%', -31, -15, '#f8fafc', 9, 700);

    // Right long arm: Equity swing
    drawBox(74, -26, 48, 22, phase === 2 ? rose(0.95) : emerald(0.85), 'rgba(15, 23, 42, 0.9)', 4);
    drawText(
      phase === 0 ? '本金0%' : phase === 1 ? '亏-60%' : '亏-100%',
      98,
      -15,
      phase === 2 ? rose(0.98) : phase === 1 ? gold(0.95) : emerald(0.95),
      9,
      700
    );
    ctx.restore();

    // Right: Margin / Equity Tank
    const tx = 236;
    const ty = 26;
    const tw = 96;
    const th = 114;
    drawBox(tx, ty, tw, th, phase === 2 ? rose(0.95) : muted(0.55), 'rgba(15, 23, 42, 0.86)', 8);
    drawText('账户保证金', tx + tw / 2, ty + 14, '#f8fafc', 10, 700);

    // Debt block (bottom 65%)
    drawBox(tx + 12, ty + 62, tw - 24, 42, muted(0.5), 'rgba(100, 116, 139, 0.25)', 4);
    drawText('借入 90%', tx + tw / 2, ty + 83, muted(0.9), 9.5, 600);

    // Equity block (drains from 30px to 0px)
    const eqH = phase === 0 ? 30 : phase === 1 ? 12 : 0;
    if (eqH > 0) {
      ctx.fillStyle = phase === 0 ? emerald(0.75) : gold(0.85);
      ctx.beginPath();
      ctx.roundRect(tx + 12, ty + 60 - eqH, tw - 24, eqH, 3);
      ctx.fill();
      if (eqH >= 14) {
        drawText('本金', tx + tw / 2, ty + 60 - eqH / 2, '#070b14', 9, 800);
      }
    }

    // Liquidation line
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(tx + 6, ty + 61);
    ctx.lineTo(tx + tw - 6, ty + 61);
    ctx.strokeStyle = rose(0.95);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    if (phase === 2) {
      const pulse = 0.7 + Math.sin(t * 6) * 0.3;
      drawGlowDot(tx + tw / 2, ty + 42, 4, rose(pulse), 14);
      drawText('强平爆仓!', tx + tw / 2, ty + 42, rose(1), 10.5, 800);
    } else {
      drawText('强平线', tx + tw / 2, ty + 28, rose(0.8), 8.5, 600);
    }

    drawText(
      phase === 0
        ? '10 倍杠杆：用 ¥10 自有本金撬动 ¥100 资产'
        : phase === 1
          ? '资产仅微跌 6%，亏损全由本金承担，已腰斩 60%'
          : '资产下跌 10% 即击穿强平线，本金瞬间清零爆仓',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'short-hedge': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    const lx = 34;
    const lw = 190;

    // Top track: Long spot position
    drawBox(lx, 24, lw, 56, rose(0.6), 'rgba(15, 23, 42, 0.84)', 7);
    drawText('现货多头（持有资产）', lx + 64, 36, '#f8fafc', 9.5, 700);
    drawText(phase === 0 ? '波动 -20%' : '-20%', lx + lw - 30, 36, rose(0.95), 9.5, 700);

    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const x = lx + 12 + u * (lw - 24);
      const drop = u * 22 + Math.sin(u * 8 + t * 2.2) * 3.5;
      const y = 48 + drop;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rose(0.9);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Bottom track: Short hedge position
    const hedgeActive = phase >= 1;
    drawBox(lx, 90, lw, 56, hedgeActive ? emerald(0.75) : muted(0.3), 'rgba(15, 23, 42, 0.84)', 7);
    drawText('做空对冲（反向合约）', lx + 64, 102, hedgeActive ? '#f8fafc' : muted(0.55), 9.5, 700);
    drawText(hedgeActive ? '+20%' : '未开启', lx + lw - 28, 102, hedgeActive ? emerald(0.95) : muted(0.5), 9.5, 700);

    if (hedgeActive) {
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = lx + 12 + u * (lw - 24);
        const rise = u * 22 + Math.sin(u * 8 + t * 2.2) * 3.5;
        const y = 136 - rise;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = emerald(0.95);
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      drawText('下跌时无保护', lx + lw / 2, 124, muted(0.55), 9.5, 600);
    }

    // Right card: Net Portfolio
    const rx = 238;
    drawBox(rx, 36, 98, 98, phase === 2 ? emerald(0.9) : rgba(0.6), 'rgba(15, 23, 42, 0.9)', 8);
    drawText('组合净值', rx + 49, 52, '#f8fafc', 10.5, 700);

    // Net curve
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = rx + 14 + u * 70;
      const y =
        phase === 0
          ? 74 + u * 26 + Math.sin(u * 6 + t * 2.2) * 3
          : phase === 1
            ? 86 + Math.sin(u * 6 + t * 2.2) * 2
            : 86;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = phase === 0 ? rose(0.9) : emerald(0.95);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    const dotY = phase === 0 ? 100 : 86;
    drawGlowDot(rx + 84, dotY, 4, phase === 0 ? rose(1) : emerald(1), 10);

    drawText(
      phase === 0 ? '净亏 -20%' : phase === 1 ? '盈亏互抵' : '波动归零 ✓',
      rx + 49,
      118,
      phase === 0 ? rose(0.95) : phase === 1 ? gold(0.95) : emerald(0.95),
      9.5,
      700
    );

    drawText(
      phase === 0
        ? '只做多现货，市场下跌时账户净值直接受损'
        : phase === 1
          ? '加入等额做空头寸：现货跌多少，空单就赚多少'
          : '涨跌风险彼此抵消，锁定平稳净值这就是对冲',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },

  'minsky-cycle': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawGlowDot }) => {
    const x0 = 34;
    const baseY = 142;

    // Baseline
    ctx.beginPath();
    ctx.moveTo(x0, baseY);
    ctx.lineTo(328, baseY);
    ctx.strokeStyle = muted(0.45);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Curve helper: x in [0..1] -> y
    const getPoint = (u: number): [number, number] => {
      const x = 40 + u * 280;
      let y = 128;
      if (u < 0.4) {
        // Steady hedge finance climb
        y = 128 - u * 75;
      } else if (u < 0.72) {
        // Steep Ponzi bubble climb
        const k = (u - 0.4) / 0.32;
        y = 98 - Math.pow(k, 1.45) * 62;
      } else {
        // Minsky cliff crash
        const k = (u - 0.72) / 0.28;
        y = 36 + Math.pow(k, 0.75) * 102;
      }
      return [x, y];
    };

    // Draw 3 colored segments
    const drawSeg = (uStart: number, uEnd: number, color: string) => {
      ctx.beginPath();
      for (let i = 0; i <= 30; i++) {
        const u = uStart + (uEnd - uStart) * (i / 30);
        const [x, y] = getPoint(u);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    };

    drawSeg(0, 0.4, emerald(0.9));
    drawSeg(0.4, 0.72, gold(0.95));
    drawSeg(0.72, 1, rose(0.95));

    // Phase labels on curve
    drawText('稳健繁荣', 86, 126, emerald(0.9), 9.5, 700);
    drawText('加杠杆泡沫', 184, 58, gold(0.95), 9.5, 700);
    drawText('明斯基时刻', 274, 34, rose(0.98), 10, 700);
    drawText('抛售踩踏', 298, 122, rose(0.9), 9.5, 700);

    // Animated tracker dot along the active phase region
    const anim = (t * 0.35) % 1;
    const uDot =
      phase === 0
        ? anim * 0.38
        : phase === 1
          ? 0.4 + anim * 0.32
          : 0.72 + anim * 0.27;
    const [dx, dy] = getPoint(uDot);
    const dotColor = phase === 0 ? emerald(1) : phase === 1 ? gold(1) : rose(1);
    drawGlowDot(dx, dy, 5, dotColor, 14);

    // Peak trigger marker
    const [px, py] = getPoint(0.72);
    ctx.beginPath();
    ctx.arc(px, py, 7 + Math.sin(t * 5) * 2, 0, Math.PI * 2);
    ctx.strokeStyle = rose(phase === 2 ? 0.85 : 0.35);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    drawText(
      phase === 0
        ? '长期稳定让人放松警惕，温和借贷推动经济上行'
        : phase === 1
          ? '乐观情绪催生高杠杆投机，靠借新债还旧债维持'
          : '微小冲击刺破信心，资产暴跌与债务踩踏瞬间爆发',
      180,
      172,
      rgba(0.95),
      10.5
    );
  },
};
