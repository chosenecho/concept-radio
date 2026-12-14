import type { DisciplineDynamicMap } from './canvasUtils';

export const philosophyDynamic: DisciplineDynamicMap = {
  'phenomenon-essence': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, circle, bar, caption, pick }) => {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
    drawBox(24, 34, 72, 92, phase === 0 ? rgba(0.9) : rgba(0.45), 'rgba(15,23,42,0.75)', 6);
    drawText('表象 A', 60, 46, rgba(0.9), 10, 600);
    circle(60, 84, 22, rgba(phase === 0 ? 0.35 + pulse * 0.15 : 0.22), rgba(0.9), 1.8);
    drawText('圆形', 60, 116, '#e2e8f0', 10, 600);

    drawBox(264, 34, 72, 92, phase === 0 ? rose(0.9) : rose(0.45), 'rgba(15,23,42,0.75)', 6);
    drawText('表象 B', 300, 46, rose(0.9), 10, 600);
    bar(282, 62, 36, 44, rose(phase === 0 ? 0.35 + pulse * 0.15 : 0.22), 0, rose(0.9));
    drawText('方形', 300, 116, '#e2e8f0', 10, 600);

    if (phase >= 1) {
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = rgba(0.55);
      ctx.beginPath();
      ctx.moveTo(156, 62);
      ctx.lineTo(82, 62);
      ctx.moveTo(156, 106);
      ctx.lineTo(82, 106);
      ctx.stroke();
      ctx.strokeStyle = rose(0.55);
      ctx.beginPath();
      ctx.moveTo(204, 62);
      ctx.lineTo(282, 62);
      ctx.moveTo(204, 106);
      ctx.lineTo(282, 106);
      ctx.stroke();
      ctx.setLineDash([]);
      const p = (t * 0.9) % 1;
      drawGlowDot(156 - p * 74, 84, 2.5, rgba(0.95));
      drawGlowDot(204 + p * 78, 84, 2.5, rose(0.95));
    }

    if (phase === 0) {
      drawBox(146, 48, 68, 72, muted(0.45), 'rgba(30,41,59,0.55)', 10);
      drawText('?', 180, 82, muted(0.85), 24, 700);
      drawText('未见本体', 180, 106, muted(0.75), 9, 500);
    } else {
      const ga = phase === 2 ? 0.35 + pulse * 0.2 : 0.22;
      const ry = 8 + Math.sin(t * 2) * 0.75;
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(180, 64, 22, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = gold(ga);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(158, 64);
      ctx.lineTo(158, 104);
      ctx.ellipse(180, 104, 22, ry, 0, Math.PI, 0, true);
      ctx.lineTo(202, 64);
      ctx.fillStyle = gold(ga * 0.7);
      ctx.fill();
      ctx.stroke();
      drawText('本质：圆柱', 180, 134, gold(0.95), 11, 700);
      if (phase === 2) drawText('一物两象 · 统一解释', 180, 32, emerald(0.95), 10, 700);
    }
    caption(pick('① 表象矛盾：同一物体，侧面看是圆，正面看是方', '② 穿透表象：不同视角的投影，源自同一内核', '③ 本质统一：抓住圆柱本体，同时解释圆与方'), muted(0.95), 172);
  },

  'intellectual-intuition': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, circle, caption, pick }) => {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.5);
    drawBox(22, 24, 146, 126, phase === 0 ? rgba(0.85) : muted(0.4), 'rgba(15,23,42,0.75)', 8);
    drawText('概念推理（串行）', 95, 38, rgba(0.95), 10, 700);
    const active = Math.floor(t * 1.4) % 4;
    ['前提', '定义', '演绎', '结论'].forEach((s, i) => {
      const y = 55 + i * 23;
      const lit = i === active;
      drawBox(48, y, 94, 16, lit ? rgba(1) : i < active ? rgba(0.5) : muted(0.3), lit ? rgba(0.28) : 'rgba(15,23,42,0.6)', 4);
      drawText(s, 95, y + 8, lit ? '#f8fafc' : muted(0.75), 9.5, lit ? 700 : 500);
      if (i < 3) drawArrow(95, y + 16, 95, y + 22, i < active ? rgba(0.8) : muted(0.35), 1.2);
    });
    drawText('VS', 180, 86, muted(0.7), 11, 700);

    const on = phase >= 1;
    drawBox(192, 24, 146, 126, on ? gold(0.9) : muted(0.35), 'rgba(15,23,42,0.75)', 8);
    drawText('理智直观（并行）', 265, 38, on ? gold(0.95) : muted(0.6), 10, 700);
    const nodes: Array<[number, number]> = [[265, 88], [265, 56], [297, 74], [293, 112], [237, 112], [233, 74]];
    ctx.beginPath();
    for (let i = 1; i < 6; i++) {
      ctx.moveTo(nodes[0][0], nodes[0][1]);
      ctx.lineTo(nodes[i][0], nodes[i][1]);
      const nxt = i === 5 ? 1 : i + 1;
      ctx.moveTo(nodes[i][0], nodes[i][1]);
      ctx.lineTo(nodes[nxt][0], nodes[nxt][1]);
    }
    ctx.strokeStyle = on ? gold((0.65 + pulse * 0.25) * 0.65) : muted(0.2);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    if (on) {
      const r = 14 + ((t * 28) % 34);
      circle(265, 88, r, undefined, gold(Math.max(0, 1 - (r - 14) / 34) * 0.45), 1.5);
    }
    nodes.forEach(([x, y], i) => drawGlowDot(x, y, on ? (i === 0 ? 5.5 : 3.8) : 3, on ? (i === 0 ? emerald(0.95) : gold(0.95)) : muted(0.35)));
    if (phase === 2) drawText('一眼把握全景', 265, 138, emerald(0.95), 10, 700);
    caption(pick('① 概念推理：像读长文一样逐字串行推导', '② 理智直观：一瞬间并行照亮整体结构', '③ 串行 vs 并行：推理慢而稳，直观洞见一眼通透'), muted(0.95), 172);
  },

  dialectics: ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, caption, pick }) => {
    line(30, 144, 330, 144, muted(0.28), 1.2);
    line(95, 76, 265, 76, phase === 2 ? gold(0.45) : muted(0.18), 1.2, [4, 4]);
    if (phase === 0) {
      drawBox(54, 108, 78, 34, rgba(0.95), rgba(0.2), 6);
      drawText('正题', 93, 121, '#f8fafc', 11, 700);
      drawText('旧方案', 93, 134, rgba(0.9), 9, 500);
      const ax = 250 - Math.min(1, (t % 2.4) / 1.8) * 44;
      drawBox(ax, 108, 78, 34, rose(0.95), rose(0.2), 6);
      drawText('反题', ax + 39, 121, '#f8fafc', 11, 700);
      drawText('反例/矛盾', ax + 39, 134, rose(0.9), 9, 500);
      drawArrow(ax - 4, 125, 138, 125, rose(0.85), 1.6);
    } else if (phase === 1) {
      const sh = Math.sin(t * 4) * 2.5;
      drawBox(100 + sh, 108, 76, 34, rgba(0.9), rgba(0.24), 6);
      drawText('正题', 138 + sh, 125, '#f8fafc', 11, 700);
      drawBox(184 - sh, 108, 76, 34, rose(0.9), rose(0.24), 6);
      drawText('反题', 222 - sh, 125, '#f8fafc', 11, 700);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + t * 2.5;
        const d = 8 + ((t * 24 + i * 5) % 18);
        drawGlowDot(180 + Math.cos(a) * d, 125 + Math.sin(a) * d * 0.7, 2.3, gold(0.95));
      }
      drawText('冲突 · 扬弃缺陷', 180, 88, gold(0.95), 10.5, 700);
    } else {
      drawBox(56, 114, 62, 26, rgba(0.35), 'rgba(15,23,42,0.5)', 5);
      drawText('旧正题', 87, 127, muted(0.65), 9.5, 500);
      drawBox(242, 114, 62, 26, rose(0.35), 'rgba(15,23,42,0.5)', 5);
      drawText('旧反题', 273, 127, muted(0.65), 9.5, 500);
      drawArrow(102, 112, 152, 74, rgba(0.8), 1.6);
      drawArrow(258, 112, 208, 74, rose(0.8), 1.6);
      const lift = Math.sin(t * 3) * 2;
      drawBox(122, 34 + lift, 116, 40, gold(0.95), gold(0.22), 8);
      drawText('合题（更高统一）', 180, 49 + lift, '#fef08a', 11, 700);
      drawText('保留精华 · 化解矛盾', 180, 64 + lift, emerald(0.95), 9, 600);
      drawGlowDot(180, 34 + lift, 3.2, gold(1));
    }
    caption(pick('① 正题确立，但内部矛盾与反例开始逼近', '② 正反碰撞：暴露旧缺陷，激烈交锋并扬弃', '③ 螺旋上升：保留精华化解矛盾，跃迁至更高合题'), muted(0.95), 172);
  },

  'hermeneutic-circle': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot, circle, caption, pick }) => {
    const cl = pick(0.45, 0.72, 1);
    drawBox(30, 56, 98, 66, rgba(0.4 + cl * 0.55), rgba(0.1 + cl * 0.14), 8);
    drawText('局部', 79, 74, rgba(0.95), 12, 700);
    drawText(pick('孤立词句 (?)', '语境重释', '豁然贯通'), 79, 94, '#f8fafc', 10, 600);
    drawText('细节 / 片段', 79, 110, muted(0.8), 9, 500);

    drawBox(232, 56, 98, 66, gold(0.35 + cl * 0.6), gold(0.08 + cl * 0.16), 8);
    drawText('整体', 281, 74, gold(0.95), 12, 700);
    drawText(pick('拼出轮廓', '反哺细节', '完整图景'), 281, 94, '#f8fafc', 10, 600);
    drawText('语境 / 全文', 281, 110, muted(0.8), 9, 500);

    const topOn = phase !== 1;
    ctx.beginPath();
    ctx.moveTo(128, 68);
    ctx.quadraticCurveTo(180, 26, 232, 68);
    ctx.strokeStyle = topOn ? rgba(0.9) : muted(0.35);
    ctx.lineWidth = topOn ? 2.2 : 1.3;
    ctx.stroke();
    drawText('局部拼出整体 →', 180, 34, topOn ? rgba(0.95) : muted(0.6), 9.5, 600);

    ctx.beginPath();
    ctx.moveTo(232, 110);
    ctx.quadraticCurveTo(180, 152, 128, 110);
    ctx.strokeStyle = phase >= 1 ? gold(0.9) : muted(0.3);
    ctx.lineWidth = phase >= 1 ? 2.2 : 1.3;
    ctx.stroke();
    drawText('← 整体照亮局部', 180, 144, phase >= 1 ? gold(0.95) : muted(0.55), 9.5, 600);

    const spd = phase === 2 ? 0.95 : 0.65;
    if (topOn) {
      const u = (t * spd) % 1;
      drawGlowDot((1 - u) * (1 - u) * 128 + 2 * (1 - u) * u * 180 + u * u * 232, (1 - u) * (1 - u) * 68 + 2 * (1 - u) * u * 26 + u * u * 68, 4, rgba(1));
    }
    if (phase >= 1) {
      const u = (t * spd + 0.5) % 1;
      drawGlowDot((1 - u) * (1 - u) * 232 + 2 * (1 - u) * u * 180 + u * u * 128, (1 - u) * (1 - u) * 110 + 2 * (1 - u) * u * 152 + u * u * 110, 4, gold(1));
    }
    circle(180, 89, phase === 0 ? 11 : phase === 1 ? 15 : 19 + Math.sin(t * 4) * 1.5, emerald(0.14 + cl * 0.14), emerald(0.8), 1.4);
    drawText(`理解 ${pick('35%', '70%', '100%')}`, 180, 89, emerald(0.95), 9, 700);
    caption(pick('① 从局部读整体：由单个词句拼出全文轮廓', '② 以整体解局部：结合语境重新看懂字面深意', '③ 螺旋深化：局部与整体互相照亮，理解层层升级'), muted(0.95), 172);
  },

  alienation: ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, circle, caption, pick }) => {
    const gear = (gx: number, gy: number, r: number, rot: number, col: string, fill: string) => {
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = rot + (i * Math.PI) / 8;
        const rad = i % 2 === 0 ? r : r * 0.78;
        if (i === 0) ctx.moveTo(gx + Math.cos(a) * rad, gy + Math.sin(a) * rad);
        else ctx.lineTo(gx + Math.cos(a) * rad, gy + Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      circle(gx, gy, r * 0.32, '#0f172a', col, 1.6);
    };
    const human = (hx: number, hy: number, col: string, trapped: boolean) => {
      if (trapped) drawBox(hx - 24, hy - 34, 48, 68, rose(0.85), rose(0.1), 5);
      circle(hx, hy - 18, 8, undefined, col, 2);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx, hy - 10);
      ctx.lineTo(hx, hy + 12);
      ctx.moveTo(hx - 12, hy - 2);
      ctx.lineTo(hx + 12, hy - 2);
      ctx.moveTo(hx, hy + 12);
      ctx.lineTo(hx - 9, hy + 26);
      ctx.moveTo(hx, hy + 12);
      ctx.lineTo(hx + 9, hy + 26);
      ctx.stroke();
    };

    if (phase === 0) {
      human(88, 84, emerald(0.95), false);
      drawText('人（创造者）', 88, 130, emerald(0.95), 10, 700);
      drawArrow(116, 84, 212, 84, emerald(0.9), 2);
      drawText('自主打造 →', 164, 70, emerald(0.9), 10, 600);
      gear(254, 84, 22, t * 1.4, rgba(0.95), rgba(0.22));
      drawText('工具 / 产物', 254, 126, rgba(0.95), 10, 600);
    } else if (phase === 1) {
      human(84, 84, gold(0.9), false);
      drawText('人', 84, 130, gold(0.9), 10, 700);
      drawArrow(196, 84, 114, 84, rose(0.95), 2.2);
      drawText('← 反向支配', 156, 68, rose(0.95), 10, 700);
      gear(252, 84, 38, -t * 2.2, rose(0.95), rose(0.24));
      drawText('失控的庞大系统', 252, 136, rose(0.95), 10, 700);
    } else {
      human(84 + Math.sin(t * 5) * 4, 84, muted(0.85), true);
      drawText('沦为“螺丝钉”', 84, 134, rose(0.9), 10, 700);
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = rose(0.85);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(108, 66);
      ctx.lineTo(208, 52);
      ctx.moveTo(108, 102);
      ctx.lineTo(208, 116);
      ctx.stroke();
      ctx.setLineDash([]);
      drawText('强制节拍', 156, 84, rose(0.9), 9.5, 700);
      gear(254, 84, 42, -t * 2.8, rose(0.95), rose(0.26));
      drawText('主宰者（造物）', 254, 140, rose(0.95), 10, 700);
    }
    caption(pick('① 初始创造：人按自身意志打造工具与产物', '② 产物反噬：系统膨胀脱离掌控，反向支配人', '③ 主客倒置：人沦为自己造物的附庸，丧失主体性'), muted(0.95), 172);
  },

  'paradigm-shift': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, caption, pick }) => {
    if (phase === 0) {
      drawBox(80, 32, 200, 110, rgba(0.85), 'rgba(15,23,42,0.78)', 8);
      drawText('旧范式（常规科学）', 180, 46, rgba(0.95), 10.5, 700);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) drawGlowDot(114 + c * 44, 76 + r * 36, 4.5, rgba(0.9));
      const j = Math.sin(t * 6) * 2;
      drawGlowDot(256 + j, 64, 5, rose(0.95));
      drawGlowDot(104 - j, 126, 5, rose(0.95));
      drawText('偶发反常', 298, 64, rose(0.9), 9.5, 600);
    } else if (phase === 1) {
      const sh = Math.sin(t * 22) * 2.2;
      drawBox(80 + sh, 32, 200, 110, rose(0.9), rose(0.1), 8);
      drawText('范式危机（补丁失效）', 180 + sh, 46, rose(0.95), 10.5, 700);
      ctx.strokeStyle = rose(0.85);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(145 + sh, 32);
      ctx.lineTo(162 + sh, 74);
      ctx.lineTo(148 + sh, 102);
      ctx.lineTo(175 + sh, 142);
      ctx.moveTo(220 + sh, 32);
      ctx.lineTo(205 + sh, 86);
      ctx.lineTo(226 + sh, 142);
      ctx.stroke();
      [[110, 74], [148, 86], [190, 68], [234, 80], [254, 116], [126, 120], [186, 122]].forEach(([ax, ay], i) =>
        drawGlowDot(ax + Math.sin(t * 8 + i) * 2.5, ay, 4.8, rose(0.95))
      );
    } else {
      drawBox(24, 54, 72, 66, muted(0.35), 'rgba(15,23,42,0.45)', 6);
      drawText('旧范式', 60, 82, muted(0.6), 9.5, 600);
      drawText('淘汰', 60, 98, muted(0.45), 9, 500);
      drawBox(118, 28, 218, 116, emerald(0.95), emerald(0.1), 10);
      drawText('新范式（底层重构）', 227, 44, emerald(0.95), 11, 700);
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        ctx.moveTo(134, 68 + i * 28);
        ctx.lineTo(320, 68 + i * 28);
      }
      ctx.strokeStyle = emerald(0.28);
      ctx.lineWidth = 1;
      ctx.stroke();
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) drawGlowDot(152 + c * 50, 68 + r * 28, 4.5, (r + c) % 2 === 1 ? gold(0.95) : emerald(0.95));
    }
    caption(pick('① 常规期：旧范式解释多数现象，偶发反常靠打补丁', '② 范式危机：反常不断累积，旧理论框架开始崩裂', '③ 科学革命：新范式重构规则，昔日反常化为常态'), muted(0.95), 172);
  },
};
