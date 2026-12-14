import type { DisciplineDynamicMap } from './canvasUtils';

export const chemistryDynamic: DisciplineDynamicMap = {
  // 1. 化学键（离子键电子转移 vs 共价键电子共享）
  'chem-bond': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawPill, drawArrow, drawGlowDot } = dc;

    const cy = 92;
    const sep = phase === 0 ? 116 : phase === 1 ? 94 : 68;
    const x1 = 180 - sep / 2;
    const x2 = 180 + sep / 2;
    const rShell = 42;

    // Mode title pill
    if (phase === 0) {
      drawPill('两原子靠近', 180, 28, muted(0.85));
    } else if (phase === 1) {
      drawPill('离子键：电子彻底转移', 180, 28, rose(0.95));
    } else {
      drawPill('共价键：电子对共同拥有', 180, 28, emerald(0.95));
    }

    // Outer electron shells
    ctx.beginPath();
    ctx.arc(x1, cy, rShell, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(0.55);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x2, cy, rShell, 0, Math.PI * 2);
    ctx.strokeStyle = phase === 1 ? rose(0.65) : emerald(0.65);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Nuclei
    drawGlowDot(x1, cy, 13, rgba(0.9), 10);
    drawText(phase === 1 ? 'Na⁺' : 'A', x1, cy + 0.5, '#0f172a', 10, 800);

    drawGlowDot(x2, cy, 13, phase === 1 ? rose(0.92) : emerald(0.9), 10);
    drawText(phase === 1 ? 'Cl⁻' : 'B', x2, cy + 0.5, '#0f172a', 10, 800);

    if (phase === 0) {
      // Independent valence electrons orbiting each atom
      const e1x = x1 + Math.cos(t * 2.5) * rShell;
      const e1y = cy + Math.sin(t * 2.5) * rShell;
      const e2x = x2 + Math.cos(-t * 2.5 + 1) * rShell;
      const e2y = cy + Math.sin(-t * 2.5 + 1) * rShell;
      drawGlowDot(e1x, e1y, 4.5, gold(1), 10);
      drawGlowDot(e2x, e2y, 4.5, gold(1), 10);
      drawText('外层电子尚未稳定，原子靠近寻找稳定结构', 180, 172, muted(0.95), 10, 600);
    } else if (phase === 1) {
      // Ionic transfer: electron jumps from Na to Cl, electrostatic attraction binds them
      const u = (t * 0.9) % 1;
      const jumpX = x1 + 18 + u * (x2 - x1 - 36);
      const jumpY = cy - 28 - Math.sin(u * Math.PI) * 18;
      drawArrow(x1 + 16, cy - 30, x2 - 16, cy - 30, gold(0.9), 1.6);
      drawGlowDot(jumpX, jumpY, 4.8, gold(1), 12);
      drawText('e⁻ 转移', 180, cy - 52, gold(0.98), 9, 700);

      // Attraction dashed line between + and -
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x1 + 16, cy);
      ctx.lineTo(x2 - 16, cy);
      ctx.strokeStyle = rose(0.9);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
      drawText('正负静电吸引', 180, cy + 20, rose(0.95), 9, 700);
      drawText('离子键：一方交出电子变正离子，正负相吸紧紧锁住', 180, 172, rose(0.95), 10, 600);
    } else {
      // Covalent: figure-8 shared electron pair orbiting both nuclei
      for (let k = 0; k < 2; k++) {
        const ang = t * 2.8 + k * Math.PI;
        const px = 180 + Math.sin(ang) * (sep / 2 + 22);
        const py = cy + Math.sin(ang * 2) * 20;
        drawGlowDot(px, py, 4.8, gold(1), 12);
      }
      drawText('共用电子对', 180, cy + 32, gold(0.98), 9.5, 700);
      drawText('共价键：双方共享电子对，像握手一样把原子绑在一起', 180, 172, emerald(0.95), 10, 600);
    }
  },

  // 2. 活化能与催化剂：砍低能垒高山，让反应物小球轻松翻越滚落成产物
  'chem-catalyst': (dc) => {
    const { ctx, t, phase, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot } = dc;

    const xL = 36;
    const xR = 324;
    const baseY = 144;

    const curveY = (x: number, catalyzed: boolean): number => {
      const u = (x - xL) / (xR - xL);
      const slope = 114 + u * 22; // reactant 114 -> product 136
      const height = catalyzed ? 36 : 84;
      const hill = height * Math.exp(-Math.pow((u - 0.48) / 0.16, 2));
      return slope - hill;
    };

    // High uncatalyzed barrier (rose)
    ctx.beginPath();
    for (let x = xL; x <= xR; x += 4) {
      const y = curveY(x, false);
      if (x === xL) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = phase === 0 ? rose(0.95) : rose(0.4);
    ctx.lineWidth = phase === 0 ? 2.4 : 1.6;
    ctx.stroke();

    // Lower catalyzed barrier (emerald) in phase 1 & 2
    if (phase >= 1) {
      ctx.beginPath();
      for (let x = xL; x <= xR; x += 4) {
        const y = curveY(x, true);
        if (x === xL) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = emerald(0.98);
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Downward arrow showing ΔEa drop
      drawArrow(174, 44, 174, 84, emerald(0.95), 2);
      drawText('催化剂降低活化能', 252, 62, emerald(0.95), 9.5, 700);
    } else {
      drawText('高能垒 Ea', 174, 30, rose(0.95), 9.5, 700);
    }

    drawText('反应物', 54, 132, gold(0.95), 9.5, 700);
    drawText('产物', 306, 150, emerald(0.95), 9.5, 700);

    // Baseline
    ctx.strokeStyle = muted(0.3);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xL, baseY);
    ctx.lineTo(xR, baseY);
    ctx.stroke();

    // Rolling reactant balls
    if (phase === 0) {
      // Balls climb halfway up the steep rose hill and roll back down
      for (let i = 0; i < 3; i++) {
        const cycle = (t * 0.75 + i * 0.33) % 1;
        const climb = Math.sin(cycle * Math.PI) * 0.34;
        const bx = xL + 16 + climb * (xR - xL);
        const by = curveY(bx, false) - 6;
        drawGlowDot(bx, by, 5, gold(0.95), 9);
      }
      drawText('无催化剂：活化能山峰太高，分子能量不足频频滑落', 180, 172, rose(0.95), 10, 600);
    } else {
      // Balls smoothly roll right over the emerald low pass into products
      const nBalls = phase === 2 ? 6 : 3;
      for (let i = 0; i < nBalls; i++) {
        const u = (t * (phase === 2 ? 0.65 : 0.42) + i / nBalls) % 1;
        const bx = xL + 12 + u * (xR - xL - 24);
        const by = curveY(bx, true) - 6;
        drawGlowDot(bx, by, 5, u > 0.52 ? emerald(0.98) : gold(0.98), 10);
      }
      if (phase === 1) {
        drawText('加入催化剂：另辟低能捷径，大大降低反应门槛', 180, 172, emerald(0.95), 10, 600);
      } else {
        drawText('分子轻松翻越低能垒，反应速率飙升且催化剂自身不消耗', 180, 172, emerald(0.98), 10, 600);
      }
    }
  },

  // 3. 化学平衡与勒夏特列：双向等速流动，外部扰动触发反向抵消
  'chem-equilibrium': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    const tankW = 94;
    const tankH = 98;
    const tankY = 44;
    const leftX = 36;
    const rightX = 230;

    // Liquid levels in A and B
    const lvlA = phase === 0 ? 0.52 : phase === 1 ? 0.84 : 0.64;
    const lvlB = phase === 0 ? 0.52 : phase === 1 ? 0.54 + 0.08 * Math.sin(t * 3) : 0.64;

    // Left tank (Reactant A)
    drawBox(leftX, tankY, tankW, tankH, rgba(0.85), 'rgba(15, 23, 42, 0.82)', 8);
    ctx.fillStyle = rgba(0.28);
    ctx.beginPath();
    ctx.roundRect(leftX + 3, tankY + tankH * (1 - lvlA), tankW - 6, tankH * lvlA - 3, 5);
    ctx.fill();
    drawText('反应物 A', leftX + tankW / 2, 32, rgba(0.95), 10, 700);

    // Right tank (Product B)
    drawBox(rightX, tankY, tankW, tankH, emerald(0.85), 'rgba(15, 23, 42, 0.82)', 8);
    ctx.fillStyle = emerald(0.28);
    ctx.beginPath();
    ctx.roundRect(rightX + 3, tankY + tankH * (1 - lvlB), tankW - 6, tankH * lvlB - 3, 5);
    ctx.fill();
    drawText('产物 B', rightX + tankW / 2, 32, emerald(0.95), 10, 700);

    // Phase 1: External injection pouring into A
    if (phase === 1) {
      drawArrow(leftX + tankW / 2, 18, leftX + tankW / 2, 42, rose(0.95), 2.2);
      drawText('+ 注入 A', leftX + tankW / 2 + 42, 24, rose(0.95), 9, 700);
    }

    // Forward (top) and Reverse (bottom) flow arrows
    const fwdStrong = phase === 1;
    drawArrow(136, 74, 224, 74, fwdStrong ? gold(1) : rgba(0.9), fwdStrong ? 2.8 : 1.8);
    drawArrow(224, 112, 136, 112, emerald(0.9), 1.8);
    drawText(fwdStrong ? '正反应加速!' : 'v正', 180, 62, fwdStrong ? gold(1) : rgba(0.9), 9, 700);
    drawText('v逆', 180, 126, emerald(0.9), 9, 700);

    // Flowing balls
    const fwdCount = fwdStrong ? 5 : 3;
    for (let i = 0; i < fwdCount; i++) {
      const u = (t * (fwdStrong ? 1.3 : 0.75) + i / fwdCount) % 1;
      drawGlowDot(140 + u * 80, 74, fwdStrong ? 4 : 3.2, fwdStrong ? gold(1) : rgba(0.95), 8);
    }
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.75 + i / 3) % 1;
      drawGlowDot(220 - u * 80, 112, 3.2, emerald(0.95), 7);
    }

    // Equilibrium badge
    drawText(
      phase === 1 ? 'v正 > v逆' : 'v正 = v逆',
      180,
      93,
      phase === 1 ? gold(0.98) : muted(0.95),
      9.5,
      700
    );

    if (phase === 0) {
      drawText('动态平衡：正逆反应仍在不停进行，但速率相等总量不变', 180, 172, rgba(0.95), 10, 600);
    } else if (phase === 1) {
      drawText('勒夏特列原理：强行增加 A，系统加速向右消耗掉多余 A', 180, 172, gold(0.98), 10, 600);
    } else {
      drawText('扰动被部分抵消后，两槽在更高水位上重新达成动态平衡', 180, 172, emerald(0.95), 10, 600);
    }
  },

  // 4. 表面张力与交界面：表层分子向内拉紧形成弹性膜，水滴自动缩成球
  'chem-surface-tension': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawArrow, drawGlowDot } = dc;

    if (phase < 2) {
      const surfY = 74;
      const dip = phase === 1 ? 14 + Math.sin(t * 4) * 2.5 : 0;

      // Water body fill
      ctx.beginPath();
      ctx.moveTo(36, 150);
      ctx.lineTo(36, surfY);
      ctx.quadraticCurveTo(180, surfY + dip * 2, 324, surfY);
      ctx.lineTo(324, 150);
      ctx.closePath();
      ctx.fillStyle = rgba(0.18);
      ctx.fill();

      // Taut elastic surface film
      ctx.beginPath();
      ctx.moveTo(36, surfY);
      ctx.quadraticCurveTo(180, surfY + dip * 2, 324, surfY);
      ctx.strokeStyle = rgba(0.95);
      ctx.lineWidth = 2.6;
      ctx.stroke();

      drawText('空气', 56, 46, muted(0.85), 9.5, 600);
      drawText('水体', 56, 134, rgba(0.9), 9.5, 600);

      if (phase === 0) {
        // Surface molecule (unbalanced inward pull) vs Bulk molecule (balanced 6-way pull)
        const sx = 148;
        const sy = surfY;
        drawGlowDot(sx, sy, 6, gold(1), 10);
        drawArrow(sx, sy, sx - 24, sy, gold(0.9), 1.5);
        drawArrow(sx, sy, sx + 24, sy, gold(0.9), 1.5);
        drawArrow(sx, sy, sx, sy + 26, gold(0.95), 2);
        drawText('表层：净力向内拉紧', 148, 48, gold(0.98), 9.5, 700);

        const bx = 248;
        const by = 118;
        drawGlowDot(bx, by, 6, emerald(1), 8);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2;
          drawArrow(bx, by, bx + Math.cos(ang) * 20, by + Math.sin(ang) * 20, emerald(0.85), 1.3);
        }
        drawText('内部：合力为 0', 248, 145, emerald(0.95), 9, 700);
        drawText('表层分子缺少上方拉扯，被向内拉紧成一张弹性薄膜', 180, 172, gold(0.98), 10, 600);
      } else {
        // Water strider / metal pin resting gently on the dimpled elastic surface
        const pinY = surfY + dip - 5;
        ctx.strokeStyle = gold(0.98);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(156, pinY);
        ctx.lineTo(204, pinY);
        ctx.stroke();
        drawGlowDot(180, pinY, 5, gold(1), 10);
        drawArrow(148, surfY + 4, 130, surfY - 8, emerald(0.9), 1.6);
        drawArrow(212, surfY + 4, 230, surfY - 8, emerald(0.9), 1.6);
        drawText('张力托起轻物', 180, 42, gold(0.98), 10, 700);
        drawText('表面张力如绷紧的蹦床，能稳稳托起水黾与回形针', 180, 172, rgba(0.95), 10, 600);
      }
    } else {
      // Phase 2: Water droplet contracting into a minimal-surface sphere
      const morph = 0.5 + 0.5 * Math.sin(t * 2.2);
      const rx = 44 - morph * 10;
      const ry = 28 + morph * 6;
      ctx.beginPath();
      ctx.ellipse(180, 88, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = rgba(0.28);
      ctx.fill();
      ctx.strokeStyle = rgba(0.98);
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Inward shrinking arrows around perimeter
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        const ox = 180 + Math.cos(ang) * (rx + 18);
        const oy = 88 + Math.sin(ang) * (ry + 18);
        const ix = 180 + Math.cos(ang) * (rx + 4);
        const iy = 88 + Math.sin(ang) * (ry + 4);
        drawArrow(ox, oy, ix, iy, gold(0.9), 1.5);
      }
      drawText('最小表面积', 180, 88, '#f8fafc', 10, 700);
      drawText('向内收缩力使液滴自动卷成表面积最小的圆润水珠', 180, 172, emerald(0.95), 10, 600);
    }
  },

  // 5. 高分子链与交联：单体成链 → 线性链受力滑移 → 交联成网弹性回弹
  'chem-polymer': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot } = dc;

    const rows = [52, 88, 124];
    const beads = 8;

    if (phase === 0) {
      // Monomers snapping together into long polymer chains
      const join = Math.min(1, ((t * 0.65) % 1) * 1.4);
      for (let r = 0; r < rows.length; r++) {
        const y0 = rows[r];
        for (let i = 0; i < beads; i++) {
          const scatter = (1 - join) * Math.sin(i * 2.3 + r) * 14;
          const bx = 60 + i * 32;
          const by = y0 + scatter + Math.sin(i * 0.9 + t * 2) * 3;
          if (i > 0 && join > 0.35) {
            const pScatter = (1 - join) * Math.sin((i - 1) * 2.3 + r) * 14;
            const pbx = 60 + (i - 1) * 32;
            const pby = y0 + pScatter + Math.sin((i - 1) * 0.9 + t * 2) * 3;
            ctx.beginPath();
            ctx.moveTo(pbx, pby);
            ctx.lineTo(bx, by);
            ctx.strokeStyle = rgba(join * 0.9);
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          drawGlowDot(bx, by, 4.5, rgba(0.95), 7);
        }
      }
      drawText('小分子单体首尾相连，聚合成超长高分子链', 180, 172, rgba(0.95), 10, 600);
    } else if (phase === 1) {
      // Uncrosslinked linear chains sliding past each other under tension
      const slide = ((t * 0.55) % 1) * 44;
      for (let r = 0; r < rows.length; r++) {
        const y0 = rows[r];
        const shift = (r - 1) * slide * 0.85;
        ctx.beginPath();
        for (let i = 0; i < beads; i++) {
          const bx = 56 + i * 28 + shift;
          const by = y0 + Math.sin(i * 1.1) * 4;
          if (i === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx, by);
        }
        ctx.strokeStyle = rose(0.85);
        ctx.lineWidth = 2.2;
        ctx.stroke();
        for (let i = 0; i < beads; i++) {
          drawGlowDot(56 + i * 28 + shift, y0 + Math.sin(i * 1.1) * 4, 4, rose(0.95), 5);
        }
      }
      drawArrow(296, 88, 332, 88, rose(0.95), 2.2);
      drawText('拉扯滑移', 310, 72, rose(0.95), 9, 700);
      drawText('未交联线性链：链间无抓手，一拉就错位滑移、永久变形', 180, 172, rose(0.95), 10, 600);
    } else {
      // Crosslinked 3D network: stretches elastically and snaps back!
      const stretch = Math.sin(t * 3.2) * 0.5 + 0.5; // 0..1 elastic oscillation
      const spacing = 26 + stretch * 8;
      const startX = 52;

      // Horizontal chains
      for (let r = 0; r < rows.length; r++) {
        const y0 = rows[r];
        ctx.beginPath();
        for (let i = 0; i < beads; i++) {
          const bx = startX + i * spacing;
          const by = y0 + Math.sin(i * 1.2) * (5 * (1 - stretch * 0.6));
          if (i === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx, by);
        }
        ctx.strokeStyle = emerald(0.95);
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // Gold vertical crosslinks locking chains into a resilient mesh
      const linkCols = [1, 3, 5, 6];
      for (const c of linkCols) {
        const lx = startX + c * spacing;
        ctx.strokeStyle = gold(0.98);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(lx, rows[0]);
        ctx.lineTo(lx, rows[2]);
        ctx.stroke();
      }

      for (let r = 0; r < rows.length; r++) {
        for (let i = 0; i < beads; i++) {
          const bx = startX + i * spacing;
          const by = rows[r] + Math.sin(i * 1.2) * (5 * (1 - stretch * 0.6));
          drawGlowDot(bx, by, 4, linkCols.includes(i) ? gold(1) : emerald(0.95), 7);
        }
      }
      drawArrow(294, 88, 330, 88, gold(0.95), 2);
      drawText('弹性回弹', 310, 72, emerald(0.95), 9, 700);
      drawText('交联成网：金色化学键把长链锁成渔网，拉扯后迅速回弹', 180, 172, emerald(0.95), 10, 600);
    }
    // Keep muted referenced for subtle visual framing
    drawText(phase === 0 ? '聚合' : phase === 1 ? '塑形滑移' : '交联橡胶', 54, 24, muted(0.9), 9.5, 700);
  },

  // 6. 半导体能带与掺杂：本征难越带隙 → 掺杂注入载流子实现精准导电
  'chem-semiconductor': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    const bx = 46;
    const bw = 268;

    // Top: Conduction band
    const condActive = phase >= 1;
    drawBox(bx, 30, bw, 36, condActive ? rgba(0.95) : muted(0.5), condActive ? rgba(0.16) : 'rgba(15, 23, 42, 0.78)', 6);
    drawText('导带（自由导电区）', 180, 40, condActive ? rgba(0.98) : muted(0.85), 9.5, 700);

    // Middle: Band gap
    drawText('禁带（带隙）', 90, 84, muted(0.7), 9, 600);

    // Bottom: Valence band
    drawBox(bx, 102, bw, 38, phase === 2 ? rose(0.9) : muted(0.6), 'rgba(15, 23, 42, 0.85)', 6);
    drawText('价带（束缚电子区）', 180, 130, muted(0.9), 9.5, 700);

    if (phase === 0) {
      // Electrons trapped in valence band
      for (let i = 0; i < 8; i++) {
        const ex = bx + 22 + i * 32 + Math.sin(t * 2 + i) * 2;
        drawGlowDot(ex, 114, 4.2, muted(0.85), 4);
      }
      // One electron tries to jump but falls short
      const hop = Math.sin((t * 1.4) % Math.PI) * 20;
      drawGlowDot(240, 114 - hop, 4.2, gold(0.9), 7);
      drawText('跨不过带隙', 252, 84, rose(0.9), 9, 700);
      drawText('纯净本征半导体：电子锁在价带难越禁带，几乎不导电', 180, 172, muted(0.95), 10, 600);
    } else if (phase === 1) {
      // N-type doping: gold donor level just below conduction band
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(bx + 16, 74);
      ctx.lineTo(bx + bw - 16, 74);
      ctx.strokeStyle = gold(0.9);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
      drawText('N 型掺杂（施主能级）', 240, 86, gold(0.98), 9, 700);

      // Easy hop arrows up to conduction band
      drawArrow(160, 74, 160, 60, gold(0.95), 1.8);
      drawArrow(212, 74, 212, 60, gold(0.95), 1.8);

      // Free electrons zooming rightward in conduction band
      for (let i = 0; i < 6; i++) {
        const u = (t * 0.85 + i / 6) % 1;
        drawGlowDot(bx + 12 + u * (bw - 24), 55, 4.5, rgba(1), 10);
      }
      for (let i = 0; i < 8; i++) {
        drawGlowDot(bx + 22 + i * 32, 114, 3.8, muted(0.75), 3);
      }
      drawText('N 型掺杂：紧贴导带送入多余电子，轻松跃迁形成电流', 180, 172, rgba(0.95), 10, 600);
    } else {
      // P-type + N-type dual carrier conduction: electrons right, holes left
      for (let i = 0; i < 6; i++) {
        const u = (t * 0.95 + i / 6) % 1;
        drawGlowDot(bx + 12 + u * (bw - 24), 55, 4.5, rgba(1), 10);
      }
      // Positive holes (hollow rose rings) drifting leftward in valence band
      for (let i = 0; i < 5; i++) {
        const u = (t * 0.75 + i / 5) % 1;
        const hx = bx + bw - 14 - u * (bw - 28);
        ctx.beginPath();
        ctx.arc(hx, 114, 5, 0, Math.PI * 2);
        ctx.strokeStyle = rose(0.98);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      drawArrow(228, 84, 274, 84, rgba(0.95), 1.6);
      drawText('电子 →', 250, 74, rgba(0.95), 8.5, 700);
      drawArrow(274, 94, 228, 94, rose(0.95), 1.6);
      drawText('← 空穴', 250, 150, rose(0.95), 8.5, 700);
      drawText('精准掺杂同时调控电子与空穴，成就芯片的导电开关', 180, 172, emerald(0.95), 10, 600);
    }
  },
};
