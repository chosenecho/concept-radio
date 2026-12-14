import type { DisciplineDynamicMap } from './canvasUtils';

export const geopoliticsDynamic: DisciplineDynamicMap = {
  'geo-chokepoint': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    // Sea background band
    ctx.fillStyle = rgba(0.08);
    ctx.fillRect(22, 24, 316, 124);

    // Top landmass peninsula squeezing into narrow strait
    ctx.beginPath();
    ctx.moveTo(118, 24);
    ctx.lineTo(242, 24);
    ctx.lineTo(206, 68);
    ctx.lineTo(154, 68);
    ctx.closePath();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
    ctx.fill();
    ctx.strokeStyle = muted(0.75);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Bottom landmass peninsula
    ctx.beginPath();
    ctx.moveTo(132, 130);
    ctx.lineTo(228, 130);
    ctx.lineTo(206, 98);
    ctx.lineTo(154, 98);
    ctx.closePath();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
    ctx.fill();
    ctx.strokeStyle = muted(0.75);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    drawText('咽喉海峡', 180, 46, gold(0.95), 9.5, 700);
    drawText('产油/制造区', 64, 42, rgba(0.92), 9, 600);
    drawText('全球消费市场', 292, 42, phase === 1 ? rose(0.9) : emerald(0.92), 9, 600);

    if (phase === 0) {
      // Smooth cargo ships sailing through the narrow strait
      ctx.beginPath();
      ctx.moveTo(32, 83);
      ctx.lineTo(328, 83);
      ctx.strokeStyle = rgba(0.45);
      ctx.lineWidth = 2;
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const p = (t * 0.35 + i / 6) % 1;
        const sx = 32 + p * 296;
        drawGlowDot(sx, 83, 4, emerald(1), 8);
      }
      drawText('全球能源与货轮高速通行 →', 180, 140, emerald(0.95), 9, 600);
    } else if (phase === 1) {
      // Blockade across strait
      ctx.strokeStyle = rose(0.98);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(180, 68);
      ctx.lineTo(180, 98);
      ctx.stroke();
      drawText('✕ 封锁', 180, 114, rose(0.98), 9.5, 700);

      // Ships backed up on left
      for (let i = 0; i < 6; i++) {
        const j = Math.sin(t * 4 + i) * 2;
        const sx = 64 + i * 16 + j;
        const sy = 83 + (i % 2 === 0 ? -5 : 5);
        drawGlowDot(sx, sy, 3.8, gold(1), 6);
      }
      drawText('货轮积压', 96, 108, gold(0.95), 9, 700);
      drawBox(242, 70, 86, 26, rose(0.9), 'rgba(244, 63, 94, 0.16)', 6);
      drawText('下游能源断供!', 285, 83, rose(0.98), 9, 700);
    } else {
      // Blockade stays + huge detour arc around bottom
      ctx.strokeStyle = rose(0.95);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(180, 68);
      ctx.lineTo(180, 98);
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(42, 84);
      ctx.quadraticCurveTo(180, 166, 318, 84);
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      for (let i = 0; i < 4; i++) {
        const s = (t * 0.3 + i / 4) % 1;
        const bx = (1 - s) * (1 - s) * 42 + 2 * (1 - s) * s * 180 + s * s * 318;
        const by = (1 - s) * (1 - s) * 84 + 2 * (1 - s) * s * 166 + s * s * 84;
        drawGlowDot(bx, by, 3.8, gold(1), 8);
      }
      drawText('被迫绕行 · 航程与运价暴涨', 180, 146, gold(0.98), 9.5, 700);
    }

    const captions = [
      '全球能源与贸易航线高度汇聚于狭窄的咽喉海峡',
      '一旦要道受阻或被封锁，上游船只瞬间积压、下游断供',
      '被迫长途绕行导致运价与通胀飙升，极小地理撬动全局',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },

  'geo-balance-of-power': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    const cx = 180;
    const fy = 128;
    const tilt =
      phase === 0
        ? Math.sin(t * 2) * 0.02
        : phase === 1
          ? -0.22 + Math.sin(t * 3) * 0.015
          : Math.sin(t * 2) * 0.02;

    const half = 98;
    const lx = cx - Math.cos(tilt) * half;
    const ly = fy - 18 - Math.sin(tilt) * half;
    const rx = cx + Math.cos(tilt) * half;
    const ry = fy - 18 + Math.sin(tilt) * half;

    // Fulcrum
    ctx.beginPath();
    ctx.moveTo(cx, fy - 18);
    ctx.lineTo(cx - 15, fy + 10);
    ctx.lineTo(cx + 15, fy + 10);
    ctx.closePath();
    ctx.fillStyle = muted(0.35);
    ctx.fill();
    ctx.strokeStyle = muted(0.8);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Beam
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(rx, ry);
    ctx.strokeStyle = phase === 1 ? rose(0.92) : emerald(0.92);
    ctx.lineWidth = 2.8;
    ctx.stroke();
    drawGlowDot(cx, fy - 18, 4.5, phase === 1 ? rose(1) : emerald(1), 10);

    // Left block: Rising hegemon A
    const aSize = phase === 0 ? 46 : 74;
    drawBox(
      lx - aSize / 2,
      ly - aSize - 4,
      aSize,
      aSize,
      phase === 0 ? rgba(0.9) : rose(0.95),
      phase === 0 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(244, 63, 94, 0.22)',
      7
    );
    drawText(phase === 0 ? '强国 A' : '扩张强权 A', lx, ly - aSize / 2 - 4, '#f1f5f9', phase === 0 ? 9.5 : 10, 700);

    // Right side: B alone (phase 0 & 1) -> B + C + D coalition (phase 2)
    if (phase < 2) {
      drawBox(rx - 24, ry - 50, 48, 46, emerald(0.85), 'rgba(52, 211, 153, 0.14)', 7);
      drawText('邻国 B', rx, ry - 27, '#f1f5f9', 9.5, 700);
    } else {
      // Coalition blocks stacked/grouped on right
      drawBox(rx - 44, ry - 40, 40, 36, emerald(0.9), 'rgba(52, 211, 153, 0.18)', 6);
      drawText('国 B', rx - 24, ry - 22, '#f1f5f9', 9, 700);

      drawBox(rx + 2, ry - 40, 40, 36, gold(0.9), 'rgba(251, 191, 36, 0.18)', 6);
      drawText('国 C', rx + 22, ry - 22, '#f1f5f9', 9, 700);

      drawBox(rx - 21, ry - 78, 42, 34, rgba(0.92), 'rgba(56, 189, 248, 0.18)', 6);
      drawText('国 D', rx, ry - 61, '#f1f5f9', 9, 700);
    }

    // Status pill at top
    const title = phase === 0 ? '初始均势：势均力敌' : phase === 1 ? '单极扩张：均势失衡!' : '合纵结盟：重回均势 ✓';
    const col = phase === 1 ? rose(0.95) : emerald(0.95);
    drawBox(102, 20, 156, 24, col, 'rgba(15, 23, 42, 0.9)', 12);
    drawText(title, cx, 32, col, 9.5, 700);

    const captions = [
      '各主要力量体量相当，国际体系维持动态平衡',
      '某一强权急速扩张打破均势，引发周边普遍不安',
      '其余国家自动结盟对冲，重新把天平拉回均势',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },

  'geo-security-dilemma': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot }) => {
    const levels = phase === 0 ? 1 : phase === 1 ? 2 : 4;
    const baseY = 136;
    const barW = 54;
    const stepH = 22;

    // Country A (left) and Country B (right)
    drawText('甲国军备', 70, 148, rgba(0.95), 9.5, 700);
    drawText('乙国军备', 290, 148, gold(0.95), 9.5, 700);

    for (let i = 0; i < levels; i++) {
      const y = baseY - (i + 1) * stepH;
      const col = i >= 2 ? rose(0.9) : i === 1 ? gold(0.88) : emerald(0.85);
      // Left A block
      drawBox(43, y + 2, barW, stepH - 4, col, 'rgba(15, 23, 42, 0.9)', 4);
      drawText(i === 0 ? '防御盾' : `扩军+${i}`, 70, y + stepH / 2, col, 8.5, 700);

      // Right B block (in phase 0, B hasn't escalated yet)
      if (phase > 0 || i === 0) {
        const bShown = phase === 0 ? false : true;
        if (bShown) {
          drawBox(263, y + 2, barW, stepH - 4, col, 'rgba(15, 23, 42, 0.9)', 4);
          drawText(i === 0 ? '反制' : `加码+${i}`, 290, y + stepH / 2, col, 8.5, 700);
        }
      }
    }

    if (phase === 0) {
      drawBox(263, baseY - stepH + 2, barW, stepH - 4, muted(0.55), 'rgba(15, 23, 42, 0.7)', 4);
      drawText('观望中', 290, baseY - stepH / 2, muted(0.8), 8.5, 600);
      drawText('甲：仅作自卫防御', 180, 68, emerald(0.95), 10, 700);
    } else if (phase === 1) {
      drawArrow(102, 114, 256, 102, gold(0.92), 1.8);
      drawText('乙误判为进攻威胁 →', 180, 92, gold(0.98), 9, 700);
      drawArrow(256, 84, 102, 74, rose(0.92), 1.8);
      drawText('← 乙加倍扩军回应', 180, 64, rose(0.95), 9, 700);
    } else {
      // Climbing spiral arrows
      const prog = (t * 0.85) % 1;
      for (let i = 0; i < 3; i++) {
        const y1 = baseY - (i + 1) * stepH + 4;
        const y2 = y1 - 14;
        const leftToRight = i % 2 === 0;
        if (leftToRight) {
          drawArrow(102, y1, 256, y2, rose(0.85), 1.6);
        } else {
          drawArrow(256, y1, 102, y2, rose(0.85), 1.6);
        }
      }
      const sy = baseY - 20 - prog * 64;
      drawGlowDot(180 + Math.sin(prog * Math.PI * 4) * 56, sy, 4, rose(1), 10);

      drawBox(112, 20, 136, 26, rose(0.95), 'rgba(244, 63, 94, 0.18)', 13);
      drawText('军费飙升 · 安全感暴跌!', 180, 33, rose(0.98), 9.5, 700);
    }

    // Center subtle divider axis
    ctx.save();
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(180, 50);
    ctx.lineTo(180, 138);
    ctx.strokeStyle = muted(0.25);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    const captions = [
      '甲国出于自卫增强军备，本意并非进攻邻国',
      '乙国无法看透意图，将其视为威胁并加倍扩军回应',
      '安全困境：双方陷入军备螺旋，投入剧增却都更不安全',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },

  'geo-thucydides-trap': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot }) => {
    const ox = 46;
    const oy = 142;
    const w = 276;
    const h = 112;

    // Axes
    drawArrow(ox, oy, ox, oy - h, muted(0.75), 1.4);
    drawArrow(ox, oy, ox + w, oy, muted(0.75), 1.4);
    drawText('国力', ox - 16, oy - h + 6, muted(0.9), 9, 600);
    drawText('时间', ox + w + 12, oy, muted(0.9), 9, 600);

    const maxP = phase === 0 ? 0.36 : phase === 1 ? 0.62 : 0.94;
    const crossP = 0.68;

    const getIncumbent = (p: number) => ({
      x: ox + 12 + p * (w - 26),
      y: oy - 84 + p * 18,
    });
    const getRising = (p: number) => ({
      x: ox + 12 + p * (w - 26),
      y: oy - 16 - p * 82,
    });

    // Draw Incumbent curve (gold)
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const p = (i / 30) * maxP;
      const pt = getIncumbent(p);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = gold(0.92);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Draw Rising curve (accent)
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const p = (i / 30) * maxP;
      const pt = getRising(p);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = rgba(0.95);
    ctx.lineWidth = 2.4;
    ctx.stroke();

    const endInc = getIncumbent(maxP);
    const endRis = getRising(maxP);
    drawGlowDot(endInc.x, endInc.y, 4, gold(1), 8);
    drawGlowDot(endRis.x, endRis.y, 4, rgba(1), 8);

    drawText('守成大国', ox + 46, oy - 96, gold(0.98), 9.5, 700);
    drawText('崛起大国', ox + 46, oy - 10, rgba(0.98), 9.5, 700);

    if (phase === 1) {
      // Narrowing gap anxiety zone
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(endInc.x, endInc.y);
      ctx.lineTo(endRis.x, endRis.y);
      ctx.strokeStyle = rose(0.9);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
      drawText('实力逼近 · 结构性焦虑', endInc.x + 12, (endInc.y + endRis.y) / 2 - 22, rose(0.95), 9, 700);
    } else if (phase === 2) {
      // Crossing shockwave ring
      const cp = getIncumbent(crossP);
      const r = 10 + ((t * 24) % 18);
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = rose(Math.max(0.15, 1 - (r - 10) / 18));
      ctx.lineWidth = 2;
      ctx.stroke();
      drawGlowDot(cp.x, cp.y, 5, rose(1), 14);
      drawText('权力交替高危点', cp.x, cp.y - 24, rose(0.98), 9.5, 700);
      drawText('冲突或管控?', cp.x + 56, cp.y + 34, emerald(0.92), 8.5, 700);
    }

    const captions = [
      '守成大国遥遥领先，既有国际秩序相对稳定',
      '新兴大国快速崛起逼近，引发守成方结构性恐惧',
      '实力交叉点成为高危区：若缺乏管控极易滑向冲突',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },

  'geo-deterrence-mad': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    // Left Silo (A) & Right Silo (B)
    drawBox(22, 54, 78, 64, rgba(0.85), 'rgba(15, 23, 42, 0.92)', 8);
    drawText('甲国核力量', 61, 74, '#f1f5f9', 9.5, 700);
    drawText('二次反击就绪', 61, 96, emerald(0.9), 8, 600);

    drawBox(260, 54, 78, 64, gold(0.85), 'rgba(15, 23, 42, 0.92)', 8);
    drawText('乙国核力量', 299, 74, '#f1f5f9', 9.5, 700);
    drawText('二次反击就绪', 299, 96, emerald(0.9), 8, 600);

    const s = (t * 0.65) % 1;

    if (phase === 0) {
      // Top arc: A launches first strike toward B
      ctx.beginPath();
      ctx.moveTo(100, 68);
      ctx.quadraticCurveTo(180, 16, 260, 68);
      ctx.strokeStyle = rose(0.92);
      ctx.lineWidth = 2.2;
      ctx.stroke();
      const bx = (1 - s) * (1 - s) * 100 + 2 * (1 - s) * s * 180 + s * s * 260;
      const by = (1 - s) * (1 - s) * 68 + 2 * (1 - s) * s * 16 + s * s * 68;
      drawGlowDot(bx, by, 4.5, rose(1), 12);
      drawText('先发核打击 →', 180, 30, rose(0.98), 9.5, 700);
    } else if (phase === 1) {
      // Top arc + immediate bottom counter-strike arc from B's hardened sub/silo
      ctx.beginPath();
      ctx.moveTo(100, 68);
      ctx.quadraticCurveTo(180, 22, 260, 68);
      ctx.strokeStyle = rose(0.8);
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(260, 104);
      ctx.quadraticCurveTo(180, 152, 100, 104);
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 2.2;
      ctx.stroke();

      const bx1 = (1 - s) * (1 - s) * 100 + 2 * (1 - s) * s * 180 + s * s * 260;
      const by1 = (1 - s) * (1 - s) * 68 + 2 * (1 - s) * s * 22 + s * s * 68;
      const bx2 = (1 - s) * (1 - s) * 260 + 2 * (1 - s) * s * 180 + s * s * 100;
      const by2 = (1 - s) * (1 - s) * 104 + 2 * (1 - s) * s * 152 + s * s * 104;
      drawGlowDot(bx1, by1, 4, rose(1), 10);
      drawGlowDot(bx2, by2, 4.5, gold(1), 12);
      drawText('← 确保摧毁·二次反击', 180, 144, gold(0.98), 9.5, 700);
    } else {
      // Both arcs frozen dashed -> MAD deterrence lock in center
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(100, 68);
      ctx.quadraticCurveTo(180, 24, 260, 68);
      ctx.moveTo(260, 104);
      ctx.quadraticCurveTo(180, 148, 100, 104);
      ctx.strokeStyle = muted(0.55);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      drawBox(118, 62, 124, 48, emerald(0.95), 'rgba(52, 211, 153, 0.14)', 10);
      drawText('🛡 恐怖平衡生效', 180, 78, emerald(0.98), 10, 700);
      drawText('先开火 = 同归于尽', 180, 96, rose(0.95), 8.5, 700);
    }

    const captions = [
      '若一方试图发动先发核打击，企图瘫痪对手',
      '对手凭借隐蔽的二次反击力量，仍能发动毁灭性报复',
      '先开火等于自杀：相互确保摧毁反而锁定了脆弱和平',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },

  'geo-triffin-currency': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot }) => {
    // Left: Issuing Country, Right: Global Trade
    drawBox(22, 40, 88, 86, rgba(0.85), 'rgba(15, 23, 42, 0.92)', 8);
    drawText('货币发行国', 66, 56, '#f1f5f9', 9.5, 700);
    drawText(phase === 2 ? '收紧逆差' : '贸易逆差', 66, 74, phase === 1 ? rose(0.98) : gold(0.95), 9, 600);

    // Deficit/debt bar inside issuer
    const debt = phase === 0 ? 0.35 : phase === 1 ? 0.95 : 0.45;
    drawBox(34, 92, 64, 14, muted(0.6), 'rgba(7, 11, 20, 0.9)', 3);
    ctx.fillStyle = phase === 1 ? rose(0.95) : gold(0.85);
    ctx.fillRect(36, 94, 60 * debt, 10);
    drawText('逆差债务', 66, 116, muted(0.85), 8, 600);

    drawBox(250, 40, 88, 86, phase === 2 ? rose(0.9) : emerald(0.85), 'rgba(15, 23, 42, 0.92)', 8);
    drawText('全球贸易圈', 294, 56, '#f1f5f9', 9.5, 700);
    drawText(phase === 2 ? '流动性枯竭!' : '结算繁荣', 294, 74, phase === 2 ? rose(0.98) : emerald(0.95), 9, 700);

    // Liquidity bar inside global market
    const liq = phase === 2 ? 0.16 : 0.85;
    drawBox(262, 92, 64, 14, muted(0.6), 'rgba(7, 11, 20, 0.9)', 3);
    ctx.fillStyle = phase === 2 ? rose(0.95) : emerald(0.9);
    ctx.fillRect(264, 94, 60 * liq, 10);
    drawText('全球流动性', 294, 116, muted(0.85), 8, 600);

    // Center: Currency flow & Credit gauge
    const prog = (t * 0.65) % 1;
    if (phase === 0) {
      drawArrow(112, 74, 246, 74, gold(0.95), 2);
      for (let i = 0; i < 3; i++) {
        const px = 116 + ((prog + i / 3) % 1) * 126;
        drawGlowDot(px, 74, 4, gold(1), 8);
      }
      drawText('输出货币供血 →', 180, 58, gold(0.98), 9, 700);
      drawText('信用尚稳 ✓', 180, 104, emerald(0.95), 9, 700);
    } else if (phase === 1) {
      drawArrow(112, 74, 246, 74, rose(0.9), 2.4);
      for (let i = 0; i < 5; i++) {
        const px = 116 + ((prog + i / 5) % 1) * 126;
        drawGlowDot(px, 74, 3.8, rose(1), 8);
      }
      drawText('超发外流 →', 180, 58, rose(0.95), 9, 700);
      drawBox(134, 96, 92, 24, rose(0.95), 'rgba(244, 63, 94, 0.16)', 12);
      drawText('⚠ 货币信用动摇', 180, 108, rose(0.98), 8.5, 700);
    } else {
      // Valve closed
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(112, 74);
      ctx.lineTo(246, 74);
      ctx.strokeStyle = muted(0.5);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
      drawBox(146, 60, 68, 28, rose(0.95), 'rgba(244, 63, 94, 0.2)', 6);
      drawText('✕ 关闸止血', 180, 74, rose(0.98), 8.5, 700);
      drawText('保信用 ↔ 保流动性 两难', 180, 144, gold(0.98), 9.5, 700);
    }

    const captions = [
      '全球贸易需要霸权货币，发行国必须靠逆差向外供血',
      '长期巨额逆差推高债务，动摇市场对该货币的信用',
      '特里芬死结：收紧逆差保信用，全球就会陷入钱荒',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },
};
