import type { DisciplineDynamicMap } from './canvasUtils';

export const medicineDynamic: DisciplineDynamicMap = {
  // 1. 内环境稳态：体温负反馈恒温器（受热/受冷偏离后自动拉回 37.0°C）
  'med-homeostasis': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawArrow, drawGlowDot } = dc;

    // Left thermometer housing
    const tx = 58;
    const topY = 34;
    const botY = 142;
    const midY = 88; // 37.0°C

    drawBox(tx - 14, topY, 28, botY - topY, muted(0.55), 'rgba(15, 23, 42, 0.9)', 14);
    // Target green band on thermometer
    ctx.fillStyle = emerald(0.22);
    ctx.fillRect(tx - 11, midY - 9, 22, 18);

    // Compute current temperature deviation (-1..+1)
    let dev = 0;
    if (phase === 0) {
      // Heat spike then cooling recovery
      dev = Math.max(0.05, Math.min(0.95, 0.72 * Math.sin(t * 2.2) * 0.35 + 0.58));
    } else if (phase === 1) {
      // Cold drop then shivering recovery
      dev = -Math.max(0.05, Math.min(0.95, 0.72 * Math.sin(t * 2.2) * 0.35 + 0.58));
    } else {
      // Steady homeostasis around 37.0°C
      dev = 0.08 * Math.sin(t * 3.2);
    }

    const mercuryY = midY - dev * 36;
    const tempVal = (37.0 + dev * 1.8).toFixed(1);
    const barColor = dev > 0.22 ? rose(0.95) : dev < -0.22 ? rgba(0.95) : emerald(0.95);

    // Mercury column
    ctx.fillStyle = barColor;
    ctx.beginPath();
    ctx.roundRect(tx - 6, mercuryY, 12, botY - mercuryY - 6, 6);
    ctx.fill();
    drawGlowDot(tx, botY - 8, 9, barColor, 10);
    drawText(`${tempVal}°C`, tx, 24, barColor, 10.5, 700);

    // Right live curve panel
    const gx = 104;
    const gw = 228;
    const gy = 34;
    const gh = 108;
    drawBox(gx, gy, gw, gh, muted(0.35), 'rgba(15, 23, 42, 0.72)', 8);

    // Safe 37°C green zone
    ctx.fillStyle = emerald(0.14);
    ctx.fillRect(gx + 2, midY - 11, gw - 4, 22);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(gx + 4, midY);
    ctx.lineTo(gx + gw - 4, midY);
    ctx.strokeStyle = emerald(0.75);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
    drawText('37°C', gx + gw - 22, midY - 17, emerald(0.95), 9.5, 700);

    // Scrolling waveform
    ctx.beginPath();
    for (let i = 0; i <= 70; i++) {
      const u = i / 70;
      const px = gx + 10 + u * (gw - 26);
      const localX = u * 4.5 - t * 1.8;
      let yOff = 0;
      if (phase === 0) {
        yOff = -28 * Math.exp(-Math.pow((u - 0.35) * 3.2, 2)) - 8 * Math.sin(localX) * (1 - u * 0.6);
      } else if (phase === 1) {
        yOff = 28 * Math.exp(-Math.pow((u - 0.35) * 3.2, 2)) + 8 * Math.sin(localX) * (1 - u * 0.6);
      } else {
        yOff = 4.5 * Math.sin(localX * 1.4);
      }
      const py = midY + yOff;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = barColor;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Feedback arrow & pill
    if (phase === 0) {
      drawArrow(gx + 82, midY - 34, gx + 82, midY - 8, rose(0.95), 2);
      drawPill('出汗散热 ↓', gx + 148, 52, rose(0.9));
      drawText('外界酷热打破平衡 → 下丘脑启动散热把体温拉回 37°C', 180, 172, rose(0.95), 10, 600);
    } else if (phase === 1) {
      drawArrow(gx + 82, midY + 34, gx + 82, midY + 8, rgba(0.95), 2);
      drawPill('寒战产热 ↑', gx + 148, 124, rgba(0.9));
      drawText('外界严寒导致失温 → 下丘脑触发产热把体温推回 37°C', 180, 172, rgba(0.95), 10, 600);
    } else {
      drawGlowDot(gx + gw - 16, midY + 4.5 * Math.sin(4.5 - t * 1.8), 4.5, emerald(0.98), 10);
      drawPill('动态稳态锁定', gx + 114, 52, emerald(0.9));
      drawText('负反馈持续微调：偏离即纠正，内环境维持动态稳定', 180, 172, emerald(0.95), 10, 600);
    }
    // Reference gold lightly for threshold indicator
    drawGlowDot(tx, midY, 2.5, gold(0.9), 4);
  },

  // 2. 动作电位：全或无脉冲沿轴突高速传导
  'med-action-potential': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    // Top: Axon tube with myelin sheaths
    const axL = 36;
    const axR = 324;
    const axY = 50;
    drawBox(axL, axY - 9, axR - axL, 18, muted(0.55), 'rgba(30, 41, 59, 0.85)', 9);
    for (let i = 0; i < 4; i++) {
      const mx = axL + 22 + i * 68;
      drawBox(mx, axY - 12, 46, 24, rgba(0.55), rgba(0.14), 6);
    }
    drawText('神经轴突', 60, 26, '#e2e8f0', 9.5, 700);

    // Traveling electric impulse in phase 1
    if (phase === 1) {
      const u = (t * 0.95) % 1;
      const px = axL + 10 + u * (axR - axL - 20);
      drawGlowDot(px, axY, 6.5, gold(1), 16);
      drawArrow(px, axY - 24, px, axY - 12, rose(0.95), 1.8);
      drawText('Na⁺ 内流', Math.min(300, Math.max(70, px + 34)), 26, rose(0.95), 9.5, 700);
    } else if (phase === 0) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);
      drawGlowDot(axL + 18, axY, 3.5 + pulse * 1.5, muted(0.85), 6);
      drawText('信号衰减消失', 274, 26, muted(0.9), 9.5, 600);
    } else {
      drawText('K⁺ 外流复极化 · 不应期', 260, 26, emerald(0.95), 9.5, 700);
    }

    // Bottom: Membrane potential graph (-70mV to +30mV)
    const gx = 58;
    const gw = 266;
    const gy = 80;
    const gh = 72;
    drawBox(gx, gy, gw, gh, muted(0.35), 'rgba(15, 23, 42, 0.72)', 7);

    const restY = 136; // -70mV
    const threshY = 123; // -55mV
    const peakY = 92; // +30mV

    drawText('+30', 38, peakY, gold(0.9), 9, 600);
    drawText('-55', 38, threshY, rose(0.9), 9, 600);
    drawText('-70', 38, restY, muted(0.9), 9, 600);

    // Threshold dashed line
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(gx + 4, threshY);
    ctx.lineTo(gx + gw - 4, threshY);
    ctx.strokeStyle = rose(0.65);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
    drawText('阈值 -55mV', gx + gw - 38, threshY - 8, rose(0.85), 8.5, 600);

    // Draw membrane voltage curve
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const u = i / 80;
      const px = gx + 8 + u * (gw - 16);
      let py = restY;
      if (phase === 0) {
        // Sub-threshold bump that fails to trigger
        const bump = Math.exp(-Math.pow((u - 0.32) / 0.1, 2));
        py = restY - bump * 9;
      } else {
        // Full action potential spike + undershoot
        const spike = Math.exp(-Math.pow((u - 0.36) / 0.065, 2));
        const undershoot = Math.exp(-Math.pow((u - 0.56) / 0.09, 2));
        py = restY - spike * (restY - peakY) + undershoot * 10;
      }
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = phase === 0 ? muted(0.9) : phase === 1 ? gold(0.98) : emerald(0.95);
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Moving tracer dot along curve
    const uDot = (t * 0.55) % 1;
    const dotX = gx + 8 + uDot * (gw - 16);
    let dotY = restY;
    if (phase === 0) {
      dotY = restY - Math.exp(-Math.pow((uDot - 0.32) / 0.1, 2)) * 9;
    } else {
      dotY =
        restY -
        Math.exp(-Math.pow((uDot - 0.36) / 0.065, 2)) * (restY - peakY) +
        Math.exp(-Math.pow((uDot - 0.56) / 0.09, 2)) * 10;
    }
    drawGlowDot(dotX, dotY, 4.2, phase === 0 ? muted(1) : phase === 1 ? gold(1) : emerald(1), 10);

    if (phase === 0) {
      drawText('弱刺激未达 -55mV 阈值：全或无定律，无法激发冲动', 180, 172, muted(0.95), 10, 600);
    } else if (phase === 1) {
      drawText('突破阈值瞬间 Na⁺ 暴涌 → +30mV 尖峰沿轴突极速传导', 180, 172, gold(0.98), 10, 600);
    } else {
      drawText('K⁺ 外流回落并进入短暂不应期，确保信号单向传递', 180, 172, emerald(0.95), 10, 600);
    }
  },

  // 3. 多巴胺奖赏回路：奖赏预测误差（惊喜飙升 · 习惯平淡 · 落空骤降）
  'med-dopamine': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    // Left: Expected vs Actual reward comparison box
    drawBox(24, 34, 92, 114, muted(0.45), 'rgba(15, 23, 42, 0.82)', 8);
    drawText('预期 vs 实际', 70, 48, '#f8fafc', 10, 700);

    const expH = 38;
    const actH = phase === 0 ? 64 : phase === 1 ? 38 : 14;
    const actCol = phase === 0 ? gold(0.95) : phase === 1 ? rgba(0.9) : rose(0.95);

    // Expected bar
    ctx.fillStyle = muted(0.55);
    ctx.fillRect(40, 128 - expH, 22, expH);
    drawText('预期', 51, 138, muted(0.95), 9, 600);

    // Actual bar
    ctx.fillStyle = actCol;
    ctx.fillRect(76, 128 - actH, 22, actH);
    drawText('实际', 87, 138, actCol, 9, 700);

    // Center: VTA neuron
    drawBox(142, 62, 62, 56, actCol, 'rgba(15, 23, 42, 0.9)', 10);
    drawText('VTA', 173, 82, '#f8fafc', 11, 700);
    drawText('多巴胺源', 173, 100, actCol, 9.5, 600);

    drawArrow(118, 90, 140, 90, muted(0.8), 1.6);

    // Pathway from VTA to NAc with animated dopamine vesicles
    ctx.beginPath();
    ctx.moveTo(204, 90);
    ctx.lineTo(256, 90);
    ctx.strokeStyle = actCol;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const count = phase === 0 ? 7 : phase === 1 ? 3 : 1;
    const speed = phase === 0 ? 1.35 : phase === 1 ? 0.65 : 0.3;
    for (let i = 0; i < count; i++) {
      const u = (t * speed + i / count) % 1;
      const px = 206 + u * 48;
      const py = 90 + Math.sin(u * Math.PI * 2 + i) * (phase === 0 ? 6 : 2);
      drawGlowDot(px, py, phase === 0 ? 4 : 3, actCol, phase === 0 ? 10 : 5);
    }

    // Right: NAc Drive / Motivation meter
    drawBox(258, 34, 78, 114, actCol, 'rgba(15, 23, 42, 0.85)', 8);
    drawText('伏隔核', 297, 48, '#f8fafc', 10, 700);

    const meterY = 62;
    const meterH = 66;
    drawBox(283, meterY, 28, meterH, muted(0.4), 'rgba(15, 23, 42, 0.9)', 5);
    const fillRatio = phase === 0 ? 0.88 + 0.08 * Math.sin(t * 6) : phase === 1 ? 0.48 : 0.14;
    const fillH = meterH * fillRatio;
    ctx.fillStyle = actCol;
    ctx.beginPath();
    ctx.roundRect(285, meterY + meterH - fillH, 24, fillH, 4);
    ctx.fill();

    // Baseline marker
    ctx.strokeStyle = emerald(0.85);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(278, meterY + meterH * 0.52);
    ctx.lineTo(316, meterY + meterH * 0.52);
    ctx.stroke();
    drawText(phase === 0 ? '狂喜强化' : phase === 1 ? '基线平淡' : '失落骤降', 297, 138, actCol, 9.5, 700);

    if (phase === 0) {
      drawText('实际 > 预期（意外惊喜）：多巴胺爆发，强烈驱动重复', 180, 172, gold(0.98), 10, 600);
    } else if (phase === 1) {
      drawText('实际 = 预期（习以为常）：多巴胺回归基线，快感钝化', 180, 172, rgba(0.95), 10, 600);
    } else {
      drawText('实际 < 预期（期望落空）：多巴胺跌破基线，产生戒断焦虑', 180, 172, rose(0.95), 10, 600);
    }
  },

  // 4. 炎症与细胞因子风暴：正反馈免疫失控淹没自身器官
  'med-cytokine-storm': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    // Left: Pathogen
    const patCol = phase === 0 ? gold(0.95) : rose(0.95);
    drawBox(24, 58, 66, 60, patCol, 'rgba(15, 23, 42, 0.85)', 8);
    drawGlowDot(57, 82, 8 + Math.sin(t * 5) * 1.5, patCol, 10);
    drawText('病原体', 57, 105, patCol, 10, 700);

    // Center: Immune cells hub
    const hubCol = phase === 0 ? emerald(0.95) : rose(0.98);
    drawBox(126, 52, 82, 72, hubCol, phase === 2 ? rose(0.18) : 'rgba(15, 23, 42, 0.88)', 10);
    drawText('免疫细胞', 167, 72, '#f8fafc', 10.5, 700);
    drawText(phase === 0 ? '适度应答' : phase === 1 ? '疯狂求援!' : '全面暴走!', 167, 94, hubCol, 9.5, 700);

    drawArrow(92, 88, 124, 88, patCol, 1.8);

    // Positive feedback self-loop arc above center hub in phase 1 & 2
    if (phase >= 1) {
      ctx.beginPath();
      ctx.arc(167, 50, 26, Math.PI * 1.12, Math.PI * 1.88);
      ctx.strokeStyle = rose(0.95);
      ctx.lineWidth = phase === 2 ? 2.6 : 2;
      ctx.stroke();
      const ang = Math.PI * 1.12 + ((t * (phase === 2 ? 2.4 : 1.4)) % 1) * (Math.PI * 0.76);
      drawGlowDot(167 + Math.cos(ang) * 26, 50 + Math.sin(ang) * 26, 4, rose(1), 10);
      drawText('细胞因子正反馈', 167, 20, rose(0.95), 9.5, 700);
    } else {
      drawText('精准清除', 167, 28, emerald(0.95), 9.5, 700);
    }

    // Right: Organ tissue box + health bar
    const orgX = 244;
    const orgY = 44;
    const orgW = 90;
    const orgH = 88;
    const orgCol = phase === 0 ? emerald(0.9) : phase === 1 ? gold(0.9) : rose(0.98);
    drawBox(orgX, orgY, orgW, orgH, orgCol, phase === 2 ? rose(0.22) : 'rgba(15, 23, 42, 0.85)', 10);
    drawText('肺/自身器官', orgX + orgW / 2, 60, '#f8fafc', 10, 700);

    // Swarming immune dots moving from hub to organ
    const nDots = phase === 0 ? 3 : phase === 1 ? 8 : 16;
    for (let i = 0; i < nDots; i++) {
      const u = (t * (phase === 2 ? 1.5 : 0.85) + i / nDots) % 1;
      const sx = 208 + u * (orgX + 16 + (i % 4) * 18 - 208);
      const sy = 88 + Math.sin(i * 1.9 + t * 3) * (phase === 2 ? 22 : 12);
      drawGlowDot(sx, sy, phase === 2 ? 3.8 : 3, phase === 0 ? rgba(0.95) : rose(0.98), phase === 2 ? 9 : 6);
    }

    // Organ health bar inside right box
    const hp = phase === 0 ? 0.92 : phase === 1 ? 0.56 : 0.18 + 0.05 * Math.sin(t * 8);
    drawBox(orgX + 12, 108, 66, 12, muted(0.5), 'rgba(15, 23, 42, 0.9)', 4);
    ctx.fillStyle = orgCol;
    ctx.beginPath();
    ctx.roundRect(orgX + 13, 109, 64 * hp, 10, 3);
    ctx.fill();
    drawText(phase === 0 ? '组织健康' : phase === 1 ? '炎症加重' : '器官衰竭!', orgX + orgW / 2, 144, orgCol, 9.5, 700);

    if (phase === 0) {
      drawText('正常免疫：局部精准歼敌，自身器官完好无损', 180, 172, emerald(0.95), 10, 600);
    } else if (phase === 1) {
      drawText('细胞因子疯狂呼叫增援，免疫信号进入正反馈失控', 180, 172, gold(0.95), 10, 600);
    } else {
      drawText('红细胞因子风暴无差别轰炸，免疫系统反噬自身器官', 180, 172, rose(0.98), 10, 600);
    }
  },

  // 5. 药物半衰期与血药浓度：每过一个 T½ 浓度减半，按时服药稳居治疗窗
  'med-half-life': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    const gx = 52;
    const gw = 276;
    const gy = 30;
    const gh = 116;
    drawBox(gx, gy, gw, gh, muted(0.35), 'rgba(15, 23, 42, 0.72)', 7);

    const baseY = gy + gh - 8; // 0%
    const maxH = gh - 20;
    const toxicY = baseY - maxH * 0.84;
    const winTopY = baseY - maxH * 0.72;
    const winBotY = baseY - maxH * 0.36;

    // Toxic threshold line
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(gx + 4, toxicY);
    ctx.lineTo(gx + gw - 4, toxicY);
    ctx.strokeStyle = rose(0.8);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
    drawText('中毒线', gx + gw - 26, toxicY - 8, rose(0.95), 8.5, 700);

    // Therapeutic green window
    ctx.fillStyle = emerald(0.16);
    ctx.fillRect(gx + 2, winTopY, gw - 4, winBotY - winTopY);
    drawText('有效治疗窗', gx + gw - 36, (winTopY + winBotY) / 2, emerald(0.9), 9, 700);

    // Vertical T½ ticks (4 intervals)
    for (let k = 1; k <= 4; k++) {
      const tx = gx + 10 + (k / 4) * (gw - 24);
      ctx.strokeStyle = muted(0.25);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx, gy + 4);
      ctx.lineTo(tx, baseY);
      ctx.stroke();
      drawText(`${k}T½`, tx, baseY + 11, muted(0.85), 8.5, 600);
    }
    drawText('浓度', 34, gy + 16, muted(0.9), 9, 600);

    // Compute concentration curve c(u) in [0..1] over 4 half-lives
    const getConc = (u: number): number => {
      const h = u * 4; // number of half-lives elapsed
      if (phase === 0) {
        // Single dose: 0.76 * 0.5^h
        return 0.76 * Math.pow(0.5, h);
      } else if (phase === 1) {
        // Periodic dosing every 1 T½ with dose 0.36 -> steady state in [0.36, 0.72]
        const step = Math.floor(h);
        const frac = h - step;
        const startC = 0.36 * (2 - Math.pow(0.5, step));
        return startC * Math.pow(0.5, frac);
      } else {
        // Too-frequent / double dosing -> exceeds toxic line
        const step = Math.floor(h * 1.5);
        const frac = h * 1.5 - step;
        const startC = 0.42 * (1 - Math.pow(0.63, step + 1)) / (1 - 0.63);
        return Math.min(1.02, startC * Math.pow(0.63, frac));
      }
    };

    const curveCol = phase === 0 ? rgba(0.95) : phase === 1 ? emerald(0.95) : rose(0.95);
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const px = gx + 10 + u * (gw - 24);
      const py = baseY - getConc(u) * maxH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = curveCol;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Animated dot along the decay/dosing curve
    const uCur = (t * 0.36) % 1;
    const curX = gx + 10 + uCur * (gw - 24);
    const curY = baseY - getConc(uCur) * maxH;
    drawGlowDot(curX, curY, 4.5, gold(1), 10);

    if (phase === 0) {
      // Halving badges
      drawText('100%', gx + 22, baseY - 0.76 * maxH - 10, rgba(0.95), 8.5, 700);
      drawText('50%', gx + 10 + 0.25 * (gw - 24), baseY - 0.38 * maxH - 10, rgba(0.95), 8.5, 700);
      drawText('25%', gx + 10 + 0.5 * (gw - 24), baseY - 0.19 * maxH - 10, rgba(0.95), 8.5, 700);
      drawText('单次给药：每过 1 个半衰期 T½，血药浓度精准减半', 180, 172, rgba(0.95), 10, 600);
    } else if (phase === 1) {
      drawText('按半衰期规律给药：浓度稳居绿色有效治疗窗内', 180, 172, emerald(0.95), 10, 600);
    } else {
      drawText('加倍或过频服药：药物来不及代谢，蓄积冲破中毒线', 180, 172, rose(0.95), 10, 600);
    }
  },

  // 6. 胰岛素抵抗：钥匙插不进生锈受体锁，血糖滞留血管爆表
  'med-insulin-resistance': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    // Top: Blood vessel
    const vesselCol = phase === 0 ? emerald(0.55) : rose(0.75);
    drawBox(28, 30, 304, 42, vesselCol, phase === 0 ? 'rgba(15, 23, 42, 0.8)' : rose(0.12), 8);
    drawText('血管', 46, 42, '#f8fafc', 9.5, 700);
    drawText(phase === 0 ? '血糖正常' : '高血糖警戒!', 288, 42, phase === 0 ? emerald(0.95) : rose(0.95), 9.5, 700);

    // Middle: Cell membrane with 3 insulin receptor gates
    const memY = 86;
    ctx.strokeStyle = muted(0.7);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(28, memY);
    ctx.lineTo(332, memY);
    ctx.stroke();

    const gateXs = [104, 180, 256];
    const gateOpen = phase === 0;
    for (const gx of gateXs) {
      if (gateOpen) {
        // Open emerald channel
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(gx - 12, memY - 6, 24, 12);
        drawBox(gx - 15, memY - 8, 5, 16, emerald(0.95), emerald(0.5), 2);
        drawBox(gx + 10, memY - 8, 5, 16, emerald(0.95), emerald(0.5), 2);
      } else {
        // Rusted closed rose lock
        drawBox(gx - 13, memY - 8, 26, 16, rose(0.95), rose(0.35), 4);
        drawText('✕', gx, memY + 0.5, '#f8fafc', 10, 700);
      }
    }

    // Bottom: Cell interior
    drawBox(28, 100, 304, 52, muted(0.4), 'rgba(15, 23, 42, 0.72)', 8);
    drawText('细胞内部（吸收供能）', 92, 140, muted(0.9), 9.5, 600);

    // Moving glucose (gold) and insulin (cyan) particles
    const glucoseCount = phase === 0 ? 6 : 11;
    for (let i = 0; i < glucoseCount; i++) {
      const u = (t * 0.55 + i / glucoseCount) % 1;
      if (phase === 0) {
        // Smoothly enters cell through gates
        const gx = gateXs[i % 3];
        const px = u < 0.35 ? 60 + (u / 0.35) * (gx - 60) : gx + Math.sin(u * 8 + i) * 14;
        const py = u < 0.35 ? 54 : 54 + ((u - 0.35) / 0.65) * 68;
        drawGlowDot(px, py, 4.2, gold(0.98), 8);
      } else {
        // Trapped and piling up in blood vessel
        const px = 64 + ((u * 240 + i * 21) % 246);
        const py = 54 + Math.sin(t * 4 + i * 1.7) * 9;
        drawGlowDot(px, py, 4.2, gold(0.98), 8);
      }
    }

    // Insulin keys (cyan)
    const insCount = phase === 0 ? 3 : phase === 1 ? 4 : 10;
    for (let i = 0; i < insCount; i++) {
      const gx = gateXs[i % 3];
      const bounce = Math.abs(Math.sin(t * 3.5 + i * 1.2));
      const ix = gx + (i - (insCount - 1) / 2) * (phase === 2 ? 4 : 0);
      const iy = phase === 0 ? memY - 12 : memY - 14 - bounce * 18;
      drawGlowDot(ix, iy, 3.2, rgba(0.98), 7);
    }

    if (phase === 0) {
      drawText('正常状态：胰岛素钥匙打开细胞门，血糖顺畅入胞供能', 180, 172, emerald(0.95), 10, 600);
    } else if (phase === 1) {
      drawText('胰岛素抵抗：细胞受体锁生锈失灵，血糖被拒之门外', 180, 172, gold(0.98), 10, 600);
    } else {
      drawText('胰岛拼命过量分泌仍敲不开门 → 高胰岛素与高血糖并存', 180, 172, rose(0.95), 10, 600);
    }
  },
};
