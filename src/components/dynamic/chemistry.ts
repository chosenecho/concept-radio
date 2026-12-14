import type { DisciplineDynamicMap } from './canvasUtils';

export const chemistryDynamic: DisciplineDynamicMap = {
  'chem-bond': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawPill, drawArrow, drawGlowDot, line, circle, caption, pick }) => {
    const cy = 92;
    const sep = pick(116, 94, 68);
    const x1 = 180 - sep / 2;
    const x2 = 180 + sep / 2;
    drawPill(pick('两原子靠近', '离子键：电子彻底转移', '共价键：电子对共同拥有'), 180, 28, pick(muted(0.85), rose(0.95), emerald(0.95)));
    circle(x1, cy, 42, undefined, rgba(0.55), 1.5);
    circle(x2, cy, 42, undefined, phase === 1 ? rose(0.65) : emerald(0.65), 1.5);
    drawGlowDot(x1, cy, 13, rgba(0.9));
    drawText(phase === 1 ? 'Na⁺' : 'A', x1, cy + 0.5, '#0f172a', 10, 800);
    drawGlowDot(x2, cy, 13, phase === 1 ? rose(0.92) : emerald(0.9));
    drawText(phase === 1 ? 'Cl⁻' : 'B', x2, cy + 0.5, '#0f172a', 10, 800);

    if (phase === 0) {
      drawGlowDot(x1 + Math.cos(t * 2.5) * 42, cy + Math.sin(t * 2.5) * 42, 4.5, gold(1));
      drawGlowDot(x2 + Math.cos(-t * 2.5 + 1) * 42, cy + Math.sin(-t * 2.5 + 1) * 42, 4.5, gold(1));
    } else if (phase === 1) {
      const u = (t * 0.9) % 1;
      drawArrow(x1 + 16, cy - 30, x2 - 16, cy - 30, gold(0.9), 1.6);
      drawGlowDot(x1 + 18 + u * (x2 - x1 - 36), cy - 28 - Math.sin(u * Math.PI) * 18, 4.8, gold(1));
      drawText('e⁻ 转移', 180, cy - 52, gold(0.98), 9, 700);
      line(x1 + 16, cy, x2 - 16, cy, rose(0.9), 1.8, [4, 3]);
      drawText('正负静电吸引', 180, cy + 20, rose(0.95), 9, 700);
    } else {
      for (let k = 0; k < 2; k++) {
        const a = t * 2.8 + k * Math.PI;
        drawGlowDot(180 + Math.sin(a) * (sep / 2 + 22), cy + Math.sin(a * 2) * 20, 4.8, gold(1));
      }
      drawText('共用电子对', 180, cy + 32, gold(0.98), 9.5, 700);
    }
    caption(pick('外层电子尚未稳定，原子靠近寻找稳定结构', '离子键：一方交出电子变正离子，正负相吸紧紧锁住', '共价键：双方共享电子对，像握手一样把原子绑在一起'), pick(muted(0.95), rose(0.95), emerald(0.95)), 172);
  },

  'chem-catalyst': ({ ctx, t, phase, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot, line, caption, pick }) => {
    const xL = 36;
    const xR = 324;
    const curveY = (x: number, cat: boolean) => {
      const u = (x - xL) / (xR - xL);
      return 114 + u * 22 - (cat ? 36 : 84) * Math.exp(-(((u - 0.48) / 0.16) ** 2));
    };
    const trace = (cat: boolean, col: string, w: number) => {
      ctx.beginPath();
      for (let x = xL; x <= xR; x += 4) {
        const y = curveY(x, cat);
        if (x === xL) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.stroke();
    };
    trace(false, phase === 0 ? rose(0.95) : rose(0.4), phase === 0 ? 2.4 : 1.6);
    if (phase >= 1) {
      trace(true, emerald(0.98), 2.6);
      drawArrow(174, 44, 174, 84, emerald(0.95), 2);
      drawText('催化剂降低活化能', 252, 62, emerald(0.95), 9.5, 700);
    } else drawText('高能垒 Ea', 174, 30, rose(0.95), 9.5, 700);

    drawText('反应物', 54, 132, gold(0.95), 9.5, 700);
    drawText('产物', 306, 150, emerald(0.95), 9.5, 700);
    line(xL, 144, xR, 144, muted(0.3), 1);

    if (phase === 0) {
      for (let i = 0; i < 3; i++) {
        const bx = xL + 16 + Math.sin(((t * 0.75 + i * 0.33) % 1) * Math.PI) * 0.34 * (xR - xL);
        drawGlowDot(bx, curveY(bx, false) - 6, 5, gold(0.95));
      }
    } else {
      const n = phase === 2 ? 6 : 3;
      for (let i = 0; i < n; i++) {
        const u = (t * (phase === 2 ? 0.65 : 0.42) + i / n) % 1;
        const bx = xL + 12 + u * (xR - xL - 24);
        drawGlowDot(bx, curveY(bx, true) - 6, 5, u > 0.52 ? emerald(0.98) : gold(0.98));
      }
    }
    caption(pick('无催化剂：活化能山峰太高，分子能量不足频频滑落', '加入催化剂：另辟低能捷径，大大降低反应门槛', '分子轻松翻越低能垒，反应速率飙升且催化剂自身不消耗'), pick(rose(0.95), emerald(0.95), emerald(0.98)), 172);
  },

  'chem-equilibrium': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, bar, caption, pick }) => {
    const lvlA = pick(0.52, 0.84, 0.64);
    const lvlB = phase === 0 ? 0.52 : phase === 1 ? 0.54 + 0.08 * Math.sin(t * 3) : 0.64;
    drawBox(36, 44, 94, 98, rgba(0.85), 'rgba(15,23,42,0.82)', 8);
    bar(39, 44 + 98 * (1 - lvlA), 88, 98 * lvlA - 3, rgba(0.28), 5);
    drawText('反应物 A', 83, 32, rgba(0.95), 10, 700);

    drawBox(230, 44, 94, 98, emerald(0.85), 'rgba(15,23,42,0.82)', 8);
    bar(233, 44 + 98 * (1 - lvlB), 88, 98 * lvlB - 3, emerald(0.28), 5);
    drawText('产物 B', 277, 32, emerald(0.95), 10, 700);

    if (phase === 1) {
      drawArrow(83, 18, 83, 42, rose(0.95), 2.2);
      drawText('+ 注入 A', 125, 24, rose(0.95), 9, 700);
    }
    const fwd = phase === 1;
    drawArrow(136, 74, 224, 74, fwd ? gold(1) : rgba(0.9), fwd ? 2.8 : 1.8);
    drawArrow(224, 112, 136, 112, emerald(0.9), 1.8);
    drawText(fwd ? '正反应加速!' : 'v正', 180, 62, fwd ? gold(1) : rgba(0.9), 9, 700);
    drawText('v逆', 180, 126, emerald(0.9), 9, 700);

    const n = fwd ? 5 : 3;
    for (let i = 0; i < n; i++) drawGlowDot(140 + ((t * (fwd ? 1.3 : 0.75) + i / n) % 1) * 80, 74, fwd ? 4 : 3.2, fwd ? gold(1) : rgba(0.95));
    for (let i = 0; i < 3; i++) drawGlowDot(220 - ((t * 0.75 + i / 3) % 1) * 80, 112, 3.2, emerald(0.95));
    drawText(fwd ? 'v正 > v逆' : 'v正 = v逆', 180, 93, fwd ? gold(0.98) : muted(0.95), 9.5, 700);
    caption(pick('动态平衡：正逆反应仍在不停进行，但速率相等总量不变', '勒夏特列原理：强行增加 A，系统加速向右消耗掉多余 A', '扰动被部分抵消后，两槽在更高水位上重新达成动态平衡'), pick(rgba(0.95), gold(0.98), emerald(0.95)), 172);
  },

  'chem-surface-tension': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawArrow, drawGlowDot, line, caption, pick }) => {
    if (phase < 2) {
      const surfY = 74;
      const dip = phase === 1 ? 14 + Math.sin(t * 4) * 2.5 : 0;
      ctx.beginPath();
      ctx.moveTo(36, 150);
      ctx.lineTo(36, surfY);
      ctx.quadraticCurveTo(180, surfY + dip * 2, 324, surfY);
      ctx.lineTo(324, 150);
      ctx.closePath();
      ctx.fillStyle = rgba(0.18);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(36, surfY);
      ctx.quadraticCurveTo(180, surfY + dip * 2, 324, surfY);
      ctx.strokeStyle = rgba(0.95);
      ctx.lineWidth = 2.6;
      ctx.stroke();
      drawText('空气', 56, 46, muted(0.85), 9.5, 600);
      drawText('水体', 56, 134, rgba(0.9), 9.5, 600);

      if (phase === 0) {
        drawGlowDot(148, surfY, 6, gold(1));
        drawArrow(148, surfY, 124, surfY, gold(0.9), 1.5);
        drawArrow(148, surfY, 172, surfY, gold(0.9), 1.5);
        drawArrow(148, surfY, 148, surfY + 26, gold(0.95), 2);
        drawText('表层：净力向内拉紧', 148, 48, gold(0.98), 9.5, 700);
        drawGlowDot(248, 118, 6, emerald(1));
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          drawArrow(248, 118, 248 + Math.cos(a) * 20, 118 + Math.sin(a) * 20, emerald(0.85), 1.3);
        }
        drawText('内部：合力为 0', 248, 145, emerald(0.95), 9, 700);
      } else {
        const py = surfY + dip - 5;
        line(156, py, 204, py, gold(0.98), 3);
        drawGlowDot(180, py, 5, gold(1));
        drawArrow(148, surfY + 4, 130, surfY - 8, emerald(0.9), 1.6);
        drawArrow(212, surfY + 4, 230, surfY - 8, emerald(0.9), 1.6);
        drawText('张力托起轻物', 180, 42, gold(0.98), 10, 700);
      }
    } else {
      const m = 0.5 + 0.5 * Math.sin(t * 2.2);
      const rx = 44 - m * 10;
      const ry = 28 + m * 6;
      ctx.beginPath();
      ctx.ellipse(180, 88, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = rgba(0.28);
      ctx.fill();
      ctx.strokeStyle = rgba(0.98);
      ctx.lineWidth = 2.4;
      ctx.stroke();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        drawArrow(180 + Math.cos(a) * (rx + 18), 88 + Math.sin(a) * (ry + 18), 180 + Math.cos(a) * (rx + 4), 88 + Math.sin(a) * (ry + 4), gold(0.9), 1.5);
      }
      drawText('最小表面积', 180, 88, '#f8fafc', 10, 700);
    }
    caption(pick('表层分子缺少上方拉扯，被向内拉紧成一张弹性薄膜', '表面张力如绷紧的蹦床，能稳稳托起水黾与回形针', '向内收缩力使液滴自动卷成表面积最小的圆润水珠'), pick(gold(0.98), rgba(0.95), emerald(0.95)), 172);
  },

  'chem-polymer': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot, caption, pick }) => {
    const rows = [52, 88, 124];
    if (phase === 0) {
      const join = Math.min(1, ((t * 0.65) % 1) * 1.4);
      if (join > 0.35) {
        ctx.beginPath();
        rows.forEach((y0, r) => {
          for (let i = 0; i < 8; i++) {
            const x = 60 + i * 32;
            const y = y0 + (1 - join) * Math.sin(i * 2.3 + r) * 14 + Math.sin(i * 0.9 + t * 2) * 3;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        });
        ctx.strokeStyle = rgba(join * 0.9);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      rows.forEach((y0, r) => {
        for (let i = 0; i < 8; i++) {
          drawGlowDot(60 + i * 32, y0 + (1 - join) * Math.sin(i * 2.3 + r) * 14 + Math.sin(i * 0.9 + t * 2) * 3, 4.5, rgba(0.95));
        }
      });
    } else if (phase === 1) {
      const slide = ((t * 0.55) % 1) * 44;
      ctx.beginPath();
      rows.forEach((y0, r) => {
        const sh = (r - 1) * slide * 0.85;
        for (let i = 0; i < 8; i++) {
          const x = 56 + i * 28 + sh;
          const y = y0 + Math.sin(i * 1.1) * 4;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      });
      ctx.strokeStyle = rose(0.85);
      ctx.lineWidth = 2.2;
      ctx.stroke();
      rows.forEach((y0, r) => {
        const sh = (r - 1) * slide * 0.85;
        for (let i = 0; i < 8; i++) drawGlowDot(56 + i * 28 + sh, y0 + Math.sin(i * 1.1) * 4, 4, rose(0.95));
      });
      drawArrow(296, 88, 332, 88, rose(0.95), 2.2);
      drawText('拉扯滑移', 310, 72, rose(0.95), 9, 700);
    } else {
      const st = Math.sin(t * 3.2) * 0.5 + 0.5;
      const sp = 26 + st * 8;
      ctx.beginPath();
      rows.forEach((y0) => {
        for (let i = 0; i < 8; i++) {
          const x = 52 + i * sp;
          const y = y0 + Math.sin(i * 1.2) * 5 * (1 - st * 0.6);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      });
      ctx.strokeStyle = emerald(0.95);
      ctx.lineWidth = 2.2;
      ctx.stroke();

      const links = [1, 3, 5, 6];
      ctx.beginPath();
      for (const c of links) {
        ctx.moveTo(52 + c * sp, rows[0]);
        ctx.lineTo(52 + c * sp, rows[2]);
      }
      ctx.strokeStyle = gold(0.98);
      ctx.lineWidth = 2.4;
      ctx.stroke();
      rows.forEach((y0) => {
        for (let i = 0; i < 8; i++) drawGlowDot(52 + i * sp, y0 + Math.sin(i * 1.2) * 5 * (1 - st * 0.6), 4, links.includes(i) ? gold(1) : emerald(0.95));
      });
      drawArrow(294, 88, 330, 88, gold(0.95), 2);
      drawText('弹性回弹', 310, 72, emerald(0.95), 9, 700);
    }
    drawText(pick('聚合', '塑形滑移', '交联橡胶'), 54, 24, muted(0.9), 9.5, 700);
    caption(pick('小分子单体首尾相连，聚合成超长高分子链', '未交联线性链：链间无抓手，一拉就错位滑移、永久变形', '交联成网：金色化学键把长链锁成渔网，拉扯后迅速回弹'), pick(rgba(0.95), rose(0.95), emerald(0.95)), 172);
  },

  'chem-semiconductor': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, caption, pick }) => {
    const bx = 46;
    const bw = 268;
    drawBox(bx, 30, bw, 36, phase >= 1 ? rgba(0.95) : muted(0.5), phase >= 1 ? rgba(0.16) : 'rgba(15,23,42,0.78)', 6);
    drawText('导带（自由导电区）', 180, 40, phase >= 1 ? rgba(0.98) : muted(0.85), 9.5, 700);
    drawText('禁带（带隙）', 90, 84, muted(0.7), 9, 600);
    drawBox(bx, 102, bw, 38, phase === 2 ? rose(0.9) : muted(0.6), 'rgba(15,23,42,0.85)', 6);
    drawText('价带（束缚电子区）', 180, 130, muted(0.9), 9.5, 700);

    if (phase === 0) {
      for (let i = 0; i < 8; i++) drawGlowDot(bx + 22 + i * 32 + Math.sin(t * 2 + i) * 2, 114, 4.2, muted(0.85));
      drawGlowDot(240, 114 - Math.sin((t * 1.4) % Math.PI) * 20, 4.2, gold(0.9));
      drawText('跨不过带隙', 252, 84, rose(0.9), 9, 700);
    } else if (phase === 1) {
      line(bx + 16, 74, bx + bw - 16, 74, gold(0.9), 1.4, [4, 3]);
      drawText('N 型掺杂（施主能级）', 240, 86, gold(0.98), 9, 700);
      drawArrow(160, 74, 160, 60, gold(0.95), 1.8);
      drawArrow(212, 74, 212, 60, gold(0.95), 1.8);
      for (let i = 0; i < 6; i++) drawGlowDot(bx + 12 + ((t * 0.85 + i / 6) % 1) * (bw - 24), 55, 4.5, rgba(1));
      for (let i = 0; i < 8; i++) drawGlowDot(bx + 22 + i * 32, 114, 3.8, muted(0.75));
    } else {
      for (let i = 0; i < 6; i++) drawGlowDot(bx + 12 + ((t * 0.95 + i / 6) % 1) * (bw - 24), 55, 4.5, rgba(1));
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const hx = bx + bw - 14 - ((t * 0.75 + i / 5) % 1) * (bw - 28);
        ctx.moveTo(hx + 5, 114);
        ctx.arc(hx, 114, 5, 0, Math.PI * 2);
      }
      ctx.strokeStyle = rose(0.98);
      ctx.lineWidth = 2;
      ctx.stroke();
      drawArrow(228, 84, 274, 84, rgba(0.95), 1.6);
      drawText('电子 →', 250, 74, rgba(0.95), 8.5, 700);
      drawArrow(274, 94, 228, 94, rose(0.95), 1.6);
      drawText('← 空穴', 250, 150, rose(0.95), 8.5, 700);
    }
    caption(pick('纯净本征半导体：电子锁在价带难越禁带，几乎不导电', 'N 型掺杂：紧贴导带送入多余电子，轻松跃迁形成电流', '精准掺杂同时调控电子与空穴，成就芯片的导电开关'), pick(muted(0.95), rgba(0.95), emerald(0.95)), 172);
  },
};
