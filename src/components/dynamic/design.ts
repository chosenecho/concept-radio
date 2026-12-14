import type { DisciplineDynamicMap } from './canvasUtils';

export const designDynamic: DisciplineDynamicMap = {
  'des-gestalt': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot, line, caption, pick }) => {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.5);
    drawText('接近性', 96, 26, phase >= 1 ? rgba(0.95) : muted(0.6), 10, 700);
    const sc = [[48, 52], [86, 48], [134, 58], [62, 92], [110, 84], [142, 114], [54, 128], [102, 126]];
    const gr = [[54, 58], [76, 58], [54, 80], [76, 80], [114, 102], [136, 102], [114, 124], [136, 124]];
    if (phase === 2) {
      drawBox(40, 44, 50, 50, rgba(0.85), rgba(0.12), 8);
      drawBox(100, 88, 50, 50, emerald(0.85), emerald(0.12), 8);
    }
    for (let i = 0; i < 8; i++) {
      const p = phase === 0 ? sc[i] : gr[i];
      drawGlowDot(p[0], p[1], 4.5, phase === 2 && i >= 4 ? emerald(0.95) : rgba(0.95));
    }
    line(176, 32, 176, 144, muted(0.22), 1);

    drawText('闭合性', 264, 26, phase >= 1 ? gold(0.95) : muted(0.6), 10, 700);
    const corners: Array<[number, number, number]> = [[232, 60, 0], [296, 60, Math.PI / 2], [296, 124, Math.PI], [232, 124, Math.PI * 1.5]];
    ctx.fillStyle = gold(phase >= 1 ? 0.85 : 0.4);
    corners.forEach(([x, y, tgt], i) => {
      const a = phase === 0 ? tgt + 1.4 + i * 0.7 : tgt;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, 16, a + Math.PI / 2, a + Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    });
    if (phase === 2) {
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = `rgba(248,250,252,${0.65 + pulse * 0.35})`;
      ctx.fillStyle = `rgba(248,250,252,${0.08 + pulse * 0.08})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.rect(232, 60, 64, 64);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      drawText('脑补方块', 264, 92, '#f8fafc', 9.5, 700);
    }
    caption(pick('① 零散碎片：未排列的点与缺口，起初毫无秩序', '② 自动归组：靠近的元素成组，缺口朝向对齐中心', '③ 整体大于部分：大脑自动补全并不存在的完整图形'), muted(0.95), 172);
  },

  'des-visual-hierarchy': ({ t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot, poly, caption, pick }) => {
    drawBox(54, 24, 252, 128, muted(0.45), 'rgba(15,23,42,0.85)', 8);
    if (phase === 0) {
      for (let i = 0; i < 4; i++) drawBox(72, 38 + i * 26, 216, 16, muted(0.45), muted(0.15), 4);
      const wx = 180 + Math.sin(t * 3.1) * 86;
      const wy = 88 + Math.cos(t * 4.3) * 34;
      drawGlowDot(wx, wy, 4.5, gold(0.95));
      drawText('?', wx, wy - 12, gold(0.95), 11, 700);
    } else {
      drawBox(72, 36, 170, 26, rgba(0.95), rgba(0.24), 5);
      drawText('① 核心主标题', 157, 49, '#f8fafc', 12, 700);
      drawBox(72, 72, 130, 14, muted(0.35), muted(0.12), 3);
      drawText('② 次要说明文字', 137, 79, muted(0.75), 9, 500);
      drawBox(72, 92, 104, 12, muted(0.28), muted(0.08), 3);
      drawBox(194, 108, 96, 28, gold(0.95), gold(0.28), 6);
      drawText('③ 立即行动', 242, 122, '#fef08a', 10.5, 700);
      if (phase === 2) {
        const pts: Array<[number, number]> = [[100, 49], [214, 49], [120, 84], [242, 122]];
        poly(pts, emerald(0.85), 1.8, undefined, false, [4, 3]);
        const seg = (t * 1.3) % 3;
        const i = Math.floor(seg);
        const f = seg - i;
        drawGlowDot(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, 4.5, emerald(1));
      }
    }
    caption(pick('① 缺乏层级：所有元素一样大，视线迷失不知先看哪', '② 拉开对比：用字号、明暗与色彩明确主次权重', '③ 引导动线：视线沿 ①→②→③ 自然流动，直达行动按钮'), muted(0.95), 172);
  },

  'des-affordance': ({ ctx, t, phase, gold, rose, emerald, muted, drawText, drawBox, drawArrow, caption, pick }) => {
    const lOn = phase !== 1;
    drawBox(38, 30, 114, 114, lOn ? rose(0.85) : muted(0.35), 'rgba(15,23,42,0.8)', 6);
    drawText('诺曼门（反例）', 95, 43, rose(0.9), 9.5, 700);
    drawBox(62, 54, 66, 76, muted(0.6), 'rgba(30,41,59,0.9)', 4);
    drawBox(76, 62, 38, 16, rose(0.8), rose(0.18), 3);
    drawText('推', 95, 70, '#f8fafc', 10, 700);
    ctx.strokeStyle = gold(0.95);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(112, 82, 8, 28, 3);
    ctx.stroke();
    if (phase === 0) {
      const tug = Math.sin(t * 8) * 3;
      drawArrow(142 + tug, 96, 124 + tug, 96, rose(0.95), 2);
      drawText('× 本能去拉', 95, 138, rose(0.95), 9.5, 700);
    } else if (phase === 2) drawText('× 需贴字补救', 95, 138, rose(0.95), 9.5, 700);

    const rOn = phase >= 1;
    drawBox(208, 30, 114, 114, rOn ? emerald(0.9) : muted(0.35), 'rgba(15,23,42,0.8)', 6);
    drawText('好设计（正例）', 265, 43, rOn ? emerald(0.95) : muted(0.6), 9.5, 700);
    const sh = rOn ? Math.sin(t * 2.5) * 4 + 4 : 0;
    drawBox(232, 54, 66 - sh, 76, rOn ? emerald(0.85) : muted(0.5), 'rgba(30,41,59,0.9)', 4);
    drawBox(274 - sh, 80, 14, 30, emerald(0.9), emerald(0.28), 2);
    if (rOn) {
      drawArrow(200, 95, 228, 95, emerald(0.95), 2);
      drawText('✓ 一推即开', 265, 138, emerald(0.95), 9.5, 700);
    }
    caption(pick('① 意符冲突：装了拉手却要推，违背直觉导致撞门', '② 可供性匹配：平坦推板无法抓握，自然引导去推', '③ 好设计无需说明：造型本身就是最好的使用指南'), muted(0.95), 172);
  },

  'des-depth-focal': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot, poly, circle, caption, pick }) => {
    drawBox(24, 28, 144, 120, muted(0.4), 'rgba(15,23,42,0.75)', 8);
    drawText(phase === 0 ? '小光圈 f/16' : '大光圈 f/1.4', 96, 40, phase === 0 ? rgba(0.95) : gold(0.95), 10, 700);
    const ap = phase === 0 ? 7 : 22;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(42, 54);
    ctx.lineTo(42, 88 - ap);
    ctx.moveTo(42, 88 + ap);
    ctx.lineTo(42, 126);
    ctx.stroke();

    poly([[42, 88 - ap], [110, 88], [152, 88 + ap * 0.72], [152, 88 - ap * 0.72], [110, 88], [42, 88 + ap]], phase === 0 ? rgba(0.8) : gold(0.85), 1.2, phase === 0 ? rgba(0.18) : gold(0.2), true);
    drawGlowDot(110, 88, 4.5, emerald(1));
    drawText('焦平面', 110, 136, emerald(0.9), 9, 600);
    drawText('背景', 150, 136, muted(0.75), 9, 500);

    drawBox(184, 28, 152, 120, phase === 2 ? emerald(0.85) : rgba(0.5), 'rgba(15,23,42,0.9)', 8);
    drawText('取景器成像', 260, 40, '#e2e8f0', 10, 700);
    const blur = pick(0, 0.55, 1);
    ([[210, 74, rgba], [308, 70, gold], [224, 118, gold], [302, 116, rgba]] as const).forEach(([x, y, col], i) => {
      circle(x + Math.sin(t * 2 + i) * 1.5, y, 6 + blur * 12, col(0.32 - blur * 0.16), blur < 0.3 ? col(0.9) : undefined, 1.4);
    });
    circle(260, 82, 11, emerald(0.35), emerald(1), 2);
    ctx.beginPath();
    ctx.arc(260, 114, 18, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = emerald(1);
    ctx.lineWidth = 2;
    ctx.stroke();
    drawText(phase === 2 ? '主体锐利突出' : '主体合焦', 260, 136, emerald(0.95), 9.5, 700);
    caption(pick('① 小光圈 f/16：景深很长，主体与背景全都清晰', '② 大光圈 f/1.4：光锥变宽，仅焦平面精准合焦', '③ 浅景深虚化：背景化为柔和光斑，视线瞬间锁定主角'), muted(0.95), 172);
  },

  'des-chiaroscuro': ({ ctx, t, phase, gold, muted, drawText, drawGlowDot, line, circle, caption, pick }) => {
    const cx = 180;
    const cy = 92;
    const r = 40;
    line(48, 136, 312, 136, muted(0.25), 1);
    if (phase === 0) {
      circle(cx, cy, r, '#475569', muted(0.6), 1.4);
      drawText('2D 平涂色块', cx, 36, muted(0.85), 10.5, 700);
    } else {
      const ang = phase === 1 ? -Math.PI * 0.78 + Math.sin(t * 1.4) * 0.18 : -Math.PI * 0.72 + Math.sin(t * 1.6) * 0.25;
      const lx = cx + Math.cos(ang) * 110;
      const ly = cy + Math.sin(ang) * 70;
      const sx = -Math.cos(ang) * 32;
      ctx.beginPath();
      ctx.ellipse(cx + sx, 134, 42, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(2,6,23,0.72)';
      ctx.fill();

      const hx = cx + Math.cos(ang) * 18;
      const hy = cy + Math.sin(ang) * 18;
      const g = ctx.createRadialGradient(hx, hy, 4, cx, cy, r * 1.15);
      g.addColorStop(0, '#fef9c3');
      g.addColorStop(0.28, '#94a3b8');
      g.addColorStop(0.68, '#1e293b');
      g.addColorStop(0.9, '#0f172a');
      g.addColorStop(1, '#334155');
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();

      drawGlowDot(lx, ly, 7, gold(1));
      drawText('光源', lx, ly - 14, gold(0.95), 9.5, 700);
      line(lx, ly, hx, hy, gold(0.45), 1.2, [4, 4]);
      if (phase === 2) {
        drawText('← 高光', cx + 56, cy - 22, gold(0.95), 9.5, 600);
        drawText('← 明暗交界线', cx + 78, cy + 6, '#e2e8f0', 9.5, 600);
        drawText('← 投影', cx + sx + 60, 134, muted(0.9), 9.5, 600);
      }
    }
    caption(pick('① 无光影：均匀平涂的圆形，看起来只是扁平纸片', '② 引入定向光：亮部、暗部与地面投影随之浮现', '③ 明暗塑形：高光、交界线与投影让平面立出三维体积'), muted(0.95), 172);
  },

  'des-montage-kuleshov': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, line, poly, circle, caption, pick }) => {
    ctx.fillStyle = muted(0.18);
    for (let x = 28; x <= 328; x += 20) {
      ctx.fillRect(x, 22, 10, 5);
      ctx.fillRect(x, 146, 10, 5);
    }
    drawBox(28, 36, 86, 98, rgba(0.75), 'rgba(15,23,42,0.88)', 6);
    drawText('镜头 1（不变）', 71, 48, rgba(0.9), 9, 600);
    circle(71, 86, 20, 'rgba(148,163,184,0.18)', '#cbd5e1', 1.6);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(64, 82, 2, 0, Math.PI * 2);
    ctx.arc(78, 82, 2, 0, Math.PI * 2);
    ctx.fill();
    line(64, 94, 78, 94, '#cbd5e1', 1.6);
    drawText('面无表情', 71, 122, muted(0.85), 9.5, 600);
    drawText('+', 127, 86, '#f8fafc', 16, 700);

    const col = pick(gold, rose, emerald);
    drawBox(140, 36, 86, 98, col(0.9), col(0.12), 6);
    drawText('镜头 2（切换）', 183, 48, col(0.95), 9, 600);
    if (phase === 0) {
      ctx.beginPath();
      ctx.arc(183, 92, 18, 0, Math.PI);
      ctx.fillStyle = gold(0.35);
      ctx.fill();
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      const st = Math.sin(t * 4) * 2;
      ctx.beginPath();
      ctx.moveTo(176, 84);
      ctx.quadraticCurveTo(173 + st, 74, 177, 66);
      ctx.moveTo(190, 84);
      ctx.quadraticCurveTo(193 - st, 74, 189, 66);
      ctx.stroke();
      drawText('一碗热汤', 183, 122, gold(0.95), 9.5, 700);
    } else if (phase === 1) {
      poly([[173, 66], [193, 66], [199, 82], [191, 108], [175, 108], [167, 82]], rose(0.9), 1.8, rose(0.26), true);
      drawText('肃穆棺木', 183, 122, rose(0.95), 9.5, 700);
    } else {
      circle(183, 86, 16, emerald(0.24), emerald(0.95), 1.8);
      ctx.beginPath();
      ctx.arc(183, 88, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = emerald(0.95);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      drawText('玩耍孩童', 183, 122, emerald(0.95), 9.5, 700);
    }
    drawText('=', 239, 86, '#f8fafc', 16, 700);
    drawBox(252, 48, 80, 74, col(0.95), col(0.22), 8);
    drawText('观众读出', 292, 66, muted(0.9), 9, 600);
    drawText(pick('饥饿', '悲伤', '慈爱'), 292, 92, '#f8fafc', 16, 700);
    caption(pick('① 同一张无表情脸 + 热汤 → 观众瞬间读出“饥饿”', '② 同一张无表情脸 + 棺木 → 观众瞬间读出“悲伤”', '③ 同一张无表情脸 + 孩童 → 观众读出“慈爱”：意义生于并置'), muted(0.95), 172);
  },
};
