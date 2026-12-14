import type { DisciplineDynamicMap } from './canvasUtils';

export const sociologyDynamic: DisciplineDynamicMap = {
  'soc-strong-weak-ties': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawGlowDot, line, poly, circle, caption, pick }) => {
    const L: Array<[number, number]> = [[64, 54], [118, 58], [114, 116], [56, 112]];
    const R: Array<[number, number]> = [[244, 62], [304, 56], [298, 118], [248, 114]];

    ctx.setLineDash([3, 3]);
    circle(88, 85, 52, undefined, rgba(0.35), 1.2);
    circle(274, 86, 52, undefined, gold(0.35), 1.2);
    ctx.setLineDash([]);
    drawText('强关系熟人圈', 88, 24, rgba(0.9), 10, 700);
    drawText('异质新圈层', 274, 24, gold(0.9), 10, 700);

    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        ctx.moveTo(L[i][0], L[i][1]);
        ctx.lineTo(L[j][0], L[j][1]);
      }
    }
    ctx.strokeStyle = rgba(0.75);
    ctx.lineWidth = 2;
    ctx.stroke();

    poly(R, gold(0.45), 1.5, undefined, true);
    line(L[1][0], L[1][1], R[0][0], R[0][1], phase >= 1 ? emerald(0.95) : muted(0.3), phase >= 1 ? 2.2 : 1.2, [5, 4]);
    drawText('弱关系桥', 181, 46, phase >= 1 ? emerald(0.95) : muted(0.55), 9.5, 700);

    L.forEach(([x, y], i) => drawGlowDot(x, y, phase === 2 && i === 1 ? 6.5 : 5, phase === 2 && i === 1 ? gold(1) : rgba(0.95)));
    R.forEach(([x, y]) => drawGlowDot(x, y, 4.8, gold(0.9)));

    if (phase === 0) {
      const u = (t * 1.4) % 4;
      const i = Math.floor(u);
      const f = u - i;
      const a = L[i];
      const b = L[(i + 1) % 4];
      drawGlowDot(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 3.8, '#e2e8f0');
      drawText('信息内循环', 88, 148, muted(0.85), 9.5, 600);
      drawText('新机会', 274, 86, gold(0.95), 10, 700);
    } else if (phase === 1) {
      const p = (t * 0.9) % 1;
      drawGlowDot(R[0][0] + (L[1][0] - R[0][0]) * p, R[0][1] + (L[1][1] - R[0][1]) * p, 5, gold(1));
      drawText('跨圈新信息 ←', 181, 76, gold(0.95), 9.5, 700);
    } else {
      const ring = 8 + ((t * 18) % 18);
      circle(L[1][0], L[1][1], ring, undefined, gold(Math.max(0, 1 - (ring - 8) / 18)), 1.6);
      drawText('打破信息茧房!', 181, 102, emerald(0.95), 10.5, 700);
    }
    caption(pick('① 强关系圈内：彼此太熟，信息高度同质化', '② 弱关系搭桥：点头之交跨越边界，带来跨圈新信息', '③ 弱关系的力量：真正的新机遇常来自异质圈层'), muted(0.95), 172);
  },

  'soc-dramaturgy': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, poly, circle, caption, pick }) => {
    drawBox(24, 28, 150, 118, phase === 0 ? gold(0.85) : rgba(0.45), 'rgba(15,23,42,0.8)', 8);
    drawBox(186, 28, 150, 118, phase === 1 ? emerald(0.85) : muted(0.4), 'rgba(15,23,42,0.65)', 8);
    drawText('前台（表演区）', 99, 41, gold(0.95), 10, 700);
    drawText('后台（真实区）', 261, 41, emerald(0.9), 10, 700);
    line(180, 26, 180, 148, rose(0.85), 3);
    drawText('幕布', 180, 155, rose(0.85), 9, 700);
    poly([[99, 48], [54, 134], [144, 134]], undefined, 0, gold(phase === 0 ? 0.16 : 0.08), true);
    for (let i = 0; i < 4; i++) drawGlowDot(62 + i * 24, 134, 3.2, rgba(0.8));

    const face = (fx: number, fy: number, mask: boolean) => {
      circle(fx, fy, 18, mask ? gold(0.24) : emerald(0.18), mask ? gold(0.95) : emerald(0.9), 1.8);
      if (mask) {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(fx - 6, fy - 4, 2, 0, Math.PI * 2);
        ctx.arc(fx + 6, fy - 4, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(fx, fy + 2, 7, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.strokeStyle = gold(1);
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(fx - 9, fy - 4);
        ctx.lineTo(fx - 3, fy - 4);
        ctx.moveTo(fx + 3, fy - 4);
        ctx.lineTo(fx + 9, fy - 4);
        ctx.moveTo(fx - 6, fy + 7);
        ctx.lineTo(fx + 6, fy + 5);
        ctx.stroke();
      }
    };
    if (phase === 0) {
      face(99, 86, true);
      drawText('戴微笑面具', 99, 114, gold(0.95), 9.5, 600);
      drawText('（幕后休息）', 261, 88, muted(0.45), 9.5, 500);
    } else if (phase === 1) {
      face(99, 86, true);
      face(261, 86, false);
      drawText('卸妆 · 真实松弛', 261, 116, emerald(0.95), 9.5, 600);
    } else {
      const ax = 180 + Math.sin(t * 2.2) * 76;
      const front = ax < 180;
      face(ax, 86, front);
      drawText(front ? '切换：专业人设' : '切换：卸下伪装', ax, 116, front ? gold(0.95) : emerald(0.95), 9.5, 700);
    }
    caption(pick('① 前台表演：聚光灯与观众注视下，戴上面具维系人设', '② 后台卸妆：退回幕后私密空间，释放真实疲惫与情绪', '③ 人生如戏：跨越前台与后台的瞬间，角色无缝切换'), muted(0.95), 172);
  },

  'soc-matthew-stratification': ({ t, phase, rgba, gold, rose, muted, drawText, drawArrow, drawGlowDot, line, bar, caption, pick }) => {
    const baseY = 146;
    const xs = [68, 134, 200, 266];
    const anim = Math.min(1, (t % 2.4) / 1.8);
    const heights = phase === 0 ? [34, 28, 24, 21] : phase === 1 ? [34 + anim * 72, 28 + anim * 22, 24 + anim * 6, 21 + anim * 2] : [108, 52, 30, 23];
    line(36, baseY, 324, baseY, muted(0.35), 1.2);
    if (phase >= 1) {
      drawText('社会资源池', 180, 24, gold(0.9), 10, 700);
      for (let i = 0; i < 4; i++) {
        const p = (t * 1.1 + i * 0.25) % 1;
        const idx = i < 3 ? 0 : 1;
        drawGlowDot(180 + (xs[idx] + 16 - 180) * p, 32 + (baseY - heights[idx] - 32) * p, 3, gold(1));
      }
    }
    heights.forEach((h, i) => {
      const col = i === 0 ? gold : i === 1 ? rgba : muted;
      bar(xs[i], baseY - h, 34, h, col(i === 0 ? 0.28 : i === 1 ? 0.2 : 0.14), 5, col(i === 0 ? 0.95 : i === 1 ? 0.85 : 0.6));
      drawText(['A', 'B', 'C', 'D'][i], xs[i] + 17, baseY + 11, i === 0 ? gold(0.95) : muted(0.85), 10, 700);
    });
    if (phase === 2) {
      line(118, 82, 322, 82, rose(0.95), 2, [6, 4]);
      drawText('阶层壁垒', 284, 72, rose(0.95), 9.5, 700);
      drawArrow(217, baseY - 34, 217, 88 + Math.abs(Math.sin(t * 4)) * 12, rose(0.8), 1.6);
    }
    caption(pick('① 微小领先：起点差距不大，A 仅比他人多一点优势', '② 滚雪球效应：优势者吸走大部分资源，差距骤然拉大', '③ 强者愈强：先发优势固化为阶层壁垒，底层跃迁极难'), muted(0.95), 172);
  },

  'soc-collective-action': ({ t, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, bar, caption, pick }) => {
    const people: Array<[number, number]> = [[64, 46], [122, 36], [180, 32], [238, 36], [296, 46]];
    const riders = pick(0, 3, 4);
    const level = pick(0.86, 0.44, 0.14);
    const pCol = pick(emerald, gold, rose);
    drawBox(110, 86, 140, 56, pCol(0.9), 'rgba(15,23,42,0.85)', 8);
    const fh = Math.max(6, 50 * level);
    bar(113, 139 - fh, 134, fh, pCol(0.32), 5);
    drawText(`公共利益池 ${Math.round(level * 100)}%`, 180, 114, '#f8fafc', 10.5, 700);

    people.forEach(([x, y], i) => {
      const fr = i < riders;
      const col = fr ? rose(0.95) : emerald(0.95);
      drawGlowDot(x, y, 7, col);
      drawText(fr ? '搭便车' : '出力', x, y + 16, col, 8.5, 600);
      const p = (t * 0.9 + i * 0.18) % 1;
      const tx = 140 + i * 20;
      drawGlowDot(fr ? tx + (x - tx) * p : x + (tx - x) * p, fr ? 86 + (y - 76) * p : y + 10 + (76 - y) * p, 2.5, col);
    });
    caption(pick('① 理想协作：人人出力投入，公共利益池充盈共享', '② 搭便车蔓延：个体盘算“别人会干”，只索取不付出', '③ 集体失灵：人人都想占便宜，最终公共利益枯竭'), muted(0.95), 172);
  },

  'soc-conways-law': ({ t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, caption, pick }) => {
    drawText('组织架构', 44, 50, rgba(0.9), 9.5, 700);
    drawText('系统架构', 44, 124, gold(0.9), 9.5, 700);
    if (phase <= 1) {
      ['A', 'B', 'C'].forEach((k, i) => {
        drawBox(84 + i * 86, 30, 68, 38, rgba(0.9), rgba(0.18), 6);
        drawText(`部门 ${k}`, 118 + i * 86, 49, '#f8fafc', 10, 700);
      });
      line(152, 49, 170, 49, muted(0.5), 1.2, [3, 3]);
      line(238, 49, 256, 49, muted(0.5), 1.2, [3, 3]);
      if (phase === 1) {
        const p = (t * 0.9) % 1;
        ['A', 'B', 'C'].forEach((k, i) => {
          const cx = 118 + i * 86;
          drawArrow(cx, 70, cx, 102, gold(0.85), 1.5);
          drawGlowDot(cx, 70 + p * 30, 2.8, gold(1));
          drawBox(84 + i * 86, 106, 68, 38, gold(0.9), gold(0.18), 6);
          drawText(`模块 ${k}`, cx, 125, '#fef08a', 10, 700);
        });
        drawText('同构映射', 44, 86, gold(0.85), 9, 600);
      } else {
        drawBox(84, 106, 240, 38, muted(0.3), 'rgba(15,23,42,0.4)', 6);
        drawText('待设计的软件系统...', 204, 125, muted(0.6), 10, 500);
      }
    } else {
      drawBox(84, 30, 146, 38, emerald(0.95), emerald(0.2), 6);
      drawText('融合团队 A+B', 157, 49, '#f8fafc', 10.5, 700);
      drawBox(246, 30, 78, 38, rgba(0.9), rgba(0.18), 6);
      drawText('部门 C', 285, 49, '#f8fafc', 10, 700);
      drawArrow(157, 70, 157, 102, emerald(0.9), 1.8);
      drawArrow(285, 70, 285, 102, rgba(0.85), 1.6);
      drawBox(84, 106, 146, 38, emerald(0.95), emerald(0.2), 6);
      drawText('一体化核心服务', 157, 125, '#a7f3d0', 10.5, 700);
      drawBox(246, 106, 78, 38, rgba(0.9), rgba(0.18), 6);
      drawText('模块 C', 285, 125, '#f8fafc', 10, 700);
    }
    caption(pick('① 组织分工：公司按部门切分成 3 个独立孤岛', '② 结构同构：部门怎么切，做出的系统模块就怎么切', '③ 康威定律：想重构系统架构，往往先要重构团队结构'), muted(0.95), 172);
  },

  'soc-goodharts-law': ({ ctx, t, phase, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, bar, caption, pick }) => {
    const anim = Math.min(1, (t % 2.4) / 1.6);
    const rv = phase === 0 ? 0.68 : phase === 1 ? 0.68 - anim * 0.36 : 0.22;
    const kv = phase === 0 ? 0.68 : phase === 1 ? 0.68 + anim * 0.28 : 0.98;
    const rCol = phase === 2 ? rose : emerald;
    const kCol = phase === 0 ? emerald : gold;

    drawBox(76, 44, 56, 92, muted(0.4), 'rgba(15,23,42,0.8)', 6);
    const rh = Math.max(8, 86 * rv);
    bar(79, 133 - rh, 50, rh, rCol(0.45), 4);
    drawText(`${Math.round(rv * 100)}%`, 104, 126 - rh, rCol(0.95), 10, 700);
    drawText('真实价值', 104, 150, '#f8fafc', 10, 700);

    drawBox(228, 44, 56, 92, phase >= 1 ? rose(0.9) : muted(0.4), 'rgba(15,23,42,0.8)', 6);
    const kh = Math.max(8, 86 * kv);
    bar(231, 133 - kh, 50, kh, kCol(0.45), 4);
    drawText(`${Math.round(kv * 100)}%`, 256, 126 - kh, kCol(0.95), 10, 700);
    drawText('考核指标', 256, 150, '#f8fafc', 10, 700);

    if (phase === 0) {
      drawText('同步反映', 180, 84, emerald(0.95), 10, 700);
      line(140, 96, 220, 96, emerald(0.7), 1.6);
    } else {
      ctx.strokeStyle = rose(0.95);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(256, 30, 8, 0, Math.PI * 2);
      ctx.moveTo(244, 30);
      ctx.lineTo(268, 30);
      ctx.moveTo(256, 18);
      ctx.lineTo(256, 42);
      ctx.stroke();
      drawText('KPI 锁定', 306, 30, rose(0.95), 9, 700);
      const p = (t * 1.4) % 1;
      drawGlowDot(164 + p * 64, 72 - Math.sin(p * Math.PI) * 18, 3.2, gold(1));
      drawText(phase === 1 ? '捷径刷分 →' : '指标彻底失真!', 180, 92, rose(0.95), 10, 700);
    }
    caption(pick('① 指标有效：考核指标最初如实反映真实价值', '② 沦为目标：一旦与奖惩强绑定，人开始专门刷指标', '③ 古德哈特定律：当衡量标准成为目标，它就不再是好标准'), muted(0.95), 172);
  },
};
