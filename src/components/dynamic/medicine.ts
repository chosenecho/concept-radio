import type { DisciplineDynamicMap } from './canvasUtils';

export const medicineDynamic: DisciplineDynamicMap = {
  'med-homeostasis': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawArrow, drawGlowDot, line, bar, caption, pick }) => {
    const tx = 58;
    const midY = 88;
    drawBox(tx - 14, 34, 28, 108, muted(0.55), 'rgba(15,23,42,0.9)', 14);
    bar(tx - 11, midY - 9, 22, 18, emerald(0.22));
    const amp = Math.max(0.05, Math.min(0.95, 0.72 * Math.sin(t * 2.2) * 0.35 + 0.58));
    const dev = phase === 0 ? amp : phase === 1 ? -amp : 0.08 * Math.sin(t * 3.2);
    const my = midY - dev * 36;
    const col = dev > 0.22 ? rose(0.95) : dev < -0.22 ? rgba(0.95) : emerald(0.95);
    bar(tx - 6, my, 12, 136 - my, col, 6);
    drawGlowDot(tx, 134, 9, col);
    drawText(`${(37.0 + dev * 1.8).toFixed(1)}°C`, tx, 24, col, 10.5, 700);

    drawBox(104, 34, 228, 108, muted(0.35), 'rgba(15,23,42,0.72)', 8);
    bar(106, midY - 11, 224, 22, emerald(0.14));
    line(108, midY, 328, midY, emerald(0.75), 1.2, [4, 4]);
    drawText('37°C', 310, midY - 17, emerald(0.95), 9.5, 700);

    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const lx = u * 4.5 - t * 1.8;
      const yOff = phase === 2 ? 4.5 * Math.sin(lx * 1.4) : (phase === 0 ? -1 : 1) * (28 * Math.exp(-(((u - 0.35) * 3.2) ** 2)) + 8 * Math.sin(lx) * (1 - u * 0.6));
      if (i === 0) ctx.moveTo(114 + u * 202, midY + yOff);
      else ctx.lineTo(114 + u * 202, midY + yOff);
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    if (phase === 0) {
      drawArrow(186, midY - 34, 186, midY - 8, rose(0.95), 2);
      drawPill('出汗散热 ↓', 252, 52, rose(0.9));
    } else if (phase === 1) {
      drawArrow(186, midY + 34, 186, midY + 8, rgba(0.95), 2);
      drawPill('寒战产热 ↑', 252, 124, rgba(0.9));
    } else {
      drawGlowDot(316, midY + 4.5 * Math.sin(4.5 - t * 1.8), 4.5, emerald(0.98));
      drawPill('动态稳态锁定', 218, 52, emerald(0.9));
    }
    drawGlowDot(tx, midY, 2.5, gold(0.9));
    caption(pick('外界酷热打破平衡 → 下丘脑启动散热把体温拉回 37°C', '外界严寒导致失温 → 下丘脑触发产热把体温推回 37°C', '负反馈持续微调：偏离即纠正，内环境维持动态稳定'), pick(rose(0.95), rgba(0.95), emerald(0.95)), 172);
  },

  'med-action-potential': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, caption, pick }) => {
    drawBox(36, 41, 288, 18, muted(0.55), 'rgba(30,41,59,0.85)', 9);
    for (let i = 0; i < 4; i++) drawBox(58 + i * 68, 38, 46, 24, rgba(0.55), rgba(0.14), 6);
    drawText('神经轴突', 60, 26, '#e2e8f0', 9.5, 700);
    if (phase === 1) {
      const px = 46 + ((t * 0.95) % 1) * 268;
      drawGlowDot(px, 50, 6.5, gold(1));
      drawArrow(px, 26, px, 38, rose(0.95), 1.8);
      drawText('Na⁺ 内流', Math.min(300, Math.max(70, px + 34)), 26, rose(0.95), 9.5, 700);
    } else if (phase === 0) {
      drawGlowDot(54, 50, 4.25 + Math.sin(t * 5) * 0.75, muted(0.85));
      drawText('信号衰减消失', 274, 26, muted(0.9), 9.5, 600);
    } else drawText('K⁺ 外流复极化 · 不应期', 260, 26, emerald(0.95), 9.5, 700);

    drawBox(58, 80, 266, 72, muted(0.35), 'rgba(15,23,42,0.72)', 7);
    drawText('+30', 38, 92, gold(0.9), 9, 600);
    drawText('-55', 38, 123, rose(0.9), 9, 600);
    drawText('-70', 38, 136, muted(0.9), 9, 600);
    line(62, 123, 320, 123, rose(0.65), 1.1, [4, 4]);
    drawText('阈值 -55mV', 286, 115, rose(0.85), 8.5, 600);

    const vAt = (u: number) =>
      phase === 0
        ? 136 - Math.exp(-(((u - 0.32) / 0.1) ** 2)) * 9
        : 136 - Math.exp(-(((u - 0.36) / 0.065) ** 2)) * 44 + Math.exp(-(((u - 0.56) / 0.09) ** 2)) * 10;
    const col = pick(muted(0.9), gold(0.98), emerald(0.95));
    ctx.beginPath();
    for (let i = 0; i <= 70; i++) {
      const u = i / 70;
      if (i === 0) ctx.moveTo(66 + u * 250, vAt(u));
      else ctx.lineTo(66 + u * 250, vAt(u));
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    const ud = (t * 0.55) % 1;
    drawGlowDot(66 + ud * 250, vAt(ud), 4.2, pick(muted(1), gold(1), emerald(1)));
    caption(pick('弱刺激未达 -55mV 阈值：全或无定律，无法激发冲动', '突破阈值瞬间 Na⁺ 暴涌 → +30mV 尖峰沿轴突极速传导', 'K⁺ 外流回落并进入短暂不应期，确保信号单向传递'), col, 172);
  },

  'med-dopamine': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, bar, caption, pick }) => {
    const col = pick(gold(0.95), rgba(0.9), rose(0.95));
    drawBox(24, 34, 92, 114, muted(0.45), 'rgba(15,23,42,0.82)', 8);
    drawText('预期 vs 实际', 70, 48, '#f8fafc', 10, 700);
    bar(40, 90, 22, 38, muted(0.55));
    drawText('预期', 51, 138, muted(0.95), 9, 600);
    const actH = pick(64, 38, 14);
    bar(76, 128 - actH, 22, actH, col);
    drawText('实际', 87, 138, col, 9, 700);

    drawBox(142, 62, 62, 56, col, 'rgba(15,23,42,0.9)', 10);
    drawText('VTA', 173, 82, '#f8fafc', 11, 700);
    drawText('多巴胺源', 173, 100, col, 9.5, 600);
    drawArrow(118, 90, 140, 90, muted(0.8), 1.6);
    line(204, 90, 256, 90, col, 2.2);

    const cnt = pick(7, 3, 1);
    const spd = pick(1.35, 0.65, 0.3);
    for (let i = 0; i < cnt; i++) {
      const u = (t * spd + i / cnt) % 1;
      drawGlowDot(206 + u * 48, 90 + Math.sin(u * Math.PI * 2 + i) * (phase === 0 ? 6 : 2), phase === 0 ? 4 : 3, col);
    }

    drawBox(258, 34, 78, 114, col, 'rgba(15,23,42,0.85)', 8);
    drawText('伏隔核', 297, 48, '#f8fafc', 10, 700);
    drawBox(283, 62, 28, 66, muted(0.4), 'rgba(15,23,42,0.9)', 5);
    const fh = 66 * (phase === 0 ? 0.88 + 0.08 * Math.sin(t * 6) : phase === 1 ? 0.48 : 0.14);
    bar(285, 128 - fh, 24, fh, col, 4);
    line(278, 96.3, 316, 96.3, emerald(0.85), 1.2);
    drawText(pick('狂喜强化', '基线平淡', '失落骤降'), 297, 138, col, 9.5, 700);
    caption(pick('实际 > 预期（意外惊喜）：多巴胺爆发，强烈驱动重复', '实际 = 预期（习以为常）：多巴胺回归基线，快感钝化', '实际 < 预期（期望落空）：多巴胺跌破基线，产生戒断焦虑'), col, 172);
  },

  'med-cytokine-storm': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, bar, caption, pick }) => {
    const patCol = phase === 0 ? gold(0.95) : rose(0.95);
    drawBox(24, 58, 66, 60, patCol, 'rgba(15,23,42,0.85)', 8);
    drawGlowDot(57, 82, 8 + Math.sin(t * 5) * 1.5, patCol);
    drawText('病原体', 57, 105, patCol, 10, 700);

    const hubCol = phase === 0 ? emerald(0.95) : rose(0.98);
    drawBox(126, 52, 82, 72, hubCol, phase === 2 ? rose(0.18) : 'rgba(15,23,42,0.88)', 10);
    drawText('免疫细胞', 167, 72, '#f8fafc', 10.5, 700);
    drawText(pick('适度应答', '疯狂求援!', '全面暴走!'), 167, 94, hubCol, 9.5, 700);
    drawArrow(92, 88, 124, 88, patCol, 1.8);

    if (phase >= 1) {
      ctx.beginPath();
      ctx.arc(167, 50, 26, Math.PI * 1.12, Math.PI * 1.88);
      ctx.strokeStyle = rose(0.95);
      ctx.lineWidth = phase === 2 ? 2.6 : 2;
      ctx.stroke();
      const a = Math.PI * 1.12 + ((t * (phase === 2 ? 2.4 : 1.4)) % 1) * (Math.PI * 0.76);
      drawGlowDot(167 + Math.cos(a) * 26, 50 + Math.sin(a) * 26, 4, rose(1));
      drawText('细胞因子正反馈', 167, 20, rose(0.95), 9.5, 700);
    } else drawText('精准清除', 167, 28, emerald(0.95), 9.5, 700);

    const orgCol = pick(emerald(0.9), gold(0.9), rose(0.98));
    drawBox(244, 44, 90, 88, orgCol, phase === 2 ? rose(0.22) : 'rgba(15,23,42,0.85)', 10);
    drawText('肺/自身器官', 289, 60, '#f8fafc', 10, 700);
    const nDots = pick(3, 8, 16);
    for (let i = 0; i < nDots; i++) {
      const u = (t * (phase === 2 ? 1.5 : 0.85) + i / nDots) % 1;
      drawGlowDot(208 + u * (52 + (i % 4) * 18), 88 + Math.sin(i * 1.9 + t * 3) * (phase === 2 ? 22 : 12), phase === 2 ? 3.8 : 3, phase === 0 ? rgba(0.95) : rose(0.98));
    }
    const hp = phase === 0 ? 0.92 : phase === 1 ? 0.56 : 0.18 + 0.05 * Math.sin(t * 8);
    drawBox(256, 108, 66, 12, muted(0.5), 'rgba(15,23,42,0.9)', 4);
    bar(257, 109, 64 * hp, 10, orgCol, 3);
    drawText(pick('组织健康', '炎症加重', '器官衰竭!'), 289, 144, orgCol, 9.5, 700);
    caption(pick('正常免疫：局部精准歼敌，自身器官完好无损', '细胞因子疯狂呼叫增援，免疫信号进入正反馈失控', '红细胞因子风暴无差别轰炸，免疫系统反噬自身器官'), orgCol, 172);
  },

  'med-half-life': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, bar, caption, pick }) => {
    const gx = 52;
    const gw = 276;
    const baseY = 138;
    const maxH = 96;
    drawBox(gx, 30, gw, 116, muted(0.35), 'rgba(15,23,42,0.72)', 7);
    const toxicY = baseY - maxH * 0.84;
    line(gx + 4, toxicY, gx + gw - 4, toxicY, rose(0.8), 1.2, [4, 3]);
    drawText('中毒线', gx + gw - 26, toxicY - 8, rose(0.95), 8.5, 700);
    bar(gx + 2, baseY - maxH * 0.72, gw - 4, maxH * 0.36, emerald(0.16));
    drawText('有效治疗窗', gx + gw - 36, baseY - maxH * 0.54, emerald(0.9), 9, 700);

    ctx.beginPath();
    for (let k = 1; k <= 4; k++) {
      const tx = gx + 10 + (k / 4) * (gw - 24);
      ctx.moveTo(tx, 34);
      ctx.lineTo(tx, baseY);
      drawText(`${k}T½`, tx, baseY + 11, muted(0.85), 8.5, 600);
    }
    ctx.strokeStyle = muted(0.25);
    ctx.lineWidth = 1;
    ctx.stroke();
    drawText('浓度', 34, 46, muted(0.9), 9, 600);

    const conc = (u: number) => {
      const h = u * 4;
      if (phase === 0) return 0.76 * 0.5 ** h;
      if (phase === 1) return 0.36 * (2 - 0.5 ** Math.floor(h)) * 0.5 ** (h - Math.floor(h));
      const s = Math.floor(h * 1.5);
      return Math.min(1.02, ((0.42 * (1 - 0.63 ** (s + 1))) / 0.37) * 0.63 ** (h * 1.5 - s));
    };
    const col = pick(rgba(0.95), emerald(0.95), rose(0.95));
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const u = i / 100;
      if (i === 0) ctx.moveTo(gx + 10 + u * (gw - 24), baseY - conc(u) * maxH);
      else ctx.lineTo(gx + 10 + u * (gw - 24), baseY - conc(u) * maxH);
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const uc = (t * 0.36) % 1;
    drawGlowDot(gx + 10 + uc * (gw - 24), baseY - conc(uc) * maxH, 4.5, gold(1));
    if (phase === 0) {
      drawText('100%', gx + 22, baseY - 0.76 * maxH - 10, rgba(0.95), 8.5, 700);
      drawText('50%', gx + 10 + 0.25 * (gw - 24), baseY - 0.38 * maxH - 10, rgba(0.95), 8.5, 700);
      drawText('25%', gx + 10 + 0.5 * (gw - 24), baseY - 0.19 * maxH - 10, rgba(0.95), 8.5, 700);
    }
    caption(pick('单次给药：每过 1 个半衰期 T½，血药浓度精准减半', '按半衰期规律给药：浓度稳居绿色有效治疗窗内', '加倍或过频服药：药物来不及代谢，蓄积冲破中毒线'), col, 172);
  },

  'med-insulin-resistance': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, bar, caption, pick }) => {
    drawBox(28, 30, 304, 42, phase === 0 ? emerald(0.55) : rose(0.75), phase === 0 ? 'rgba(15,23,42,0.8)' : rose(0.12), 8);
    drawText('血管', 46, 42, '#f8fafc', 9.5, 700);
    drawText(phase === 0 ? '血糖正常' : '高血糖警戒!', 288, 42, phase === 0 ? emerald(0.95) : rose(0.95), 9.5, 700);
    line(28, 86, 332, 86, muted(0.7), 4);

    const gates = [104, 180, 256];
    for (const gx of gates) {
      if (phase === 0) {
        bar(gx - 12, 80, 24, 12, '#0f172a');
        drawBox(gx - 15, 78, 5, 16, emerald(0.95), emerald(0.5), 2);
        drawBox(gx + 10, 78, 5, 16, emerald(0.95), emerald(0.5), 2);
      } else {
        drawBox(gx - 13, 78, 26, 16, rose(0.95), rose(0.35), 4);
        drawText('✕', gx, 86.5, '#f8fafc', 10, 700);
      }
    }
    drawBox(28, 100, 304, 52, muted(0.4), 'rgba(15,23,42,0.72)', 8);
    drawText('细胞内部（吸收供能）', 92, 140, muted(0.9), 9.5, 600);

    const gCnt = phase === 0 ? 6 : 11;
    for (let i = 0; i < gCnt; i++) {
      const u = (t * 0.55 + i / gCnt) % 1;
      if (phase === 0) {
        const gx = gates[i % 3];
        drawGlowDot(u < 0.35 ? 60 + (u / 0.35) * (gx - 60) : gx + Math.sin(u * 8 + i) * 14, u < 0.35 ? 54 : 54 + ((u - 0.35) / 0.65) * 68, 4.2, gold(0.98));
      } else drawGlowDot(64 + ((u * 240 + i * 21) % 246), 54 + Math.sin(t * 4 + i * 1.7) * 9, 4.2, gold(0.98));
    }
    const iCnt = pick(3, 4, 10);
    for (let i = 0; i < iCnt; i++) {
      const gx = gates[i % 3];
      drawGlowDot(gx + (i - (iCnt - 1) / 2) * (phase === 2 ? 4 : 0), phase === 0 ? 74 : 72 - Math.abs(Math.sin(t * 3.5 + i * 1.2)) * 18, 3.2, rgba(0.98));
    }
    caption(pick('正常状态：胰岛素钥匙打开细胞门，血糖顺畅入胞供能', '胰岛素抵抗：细胞受体锁生锈失灵，血糖被拒之门外', '胰岛拼命过量分泌仍敲不开门 → 高胰岛素与高血糖并存'), pick(emerald(0.95), gold(0.98), rose(0.95)), 172);
  },
};
