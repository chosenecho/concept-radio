import type { DisciplineDynamicMap } from './canvasUtils';

export const biologyDynamic: DisciplineDynamicMap = {
  'bio-natural-selection': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawGlowDot, line, bar, caption, pick }) => {
    const baseY = 148;
    const hillY = (x: number) =>
      baseY - 36 * Math.exp(-(((x - 108) / 42) ** 2)) - 96 * Math.exp(-(((x - 246) / 56) ** 2));

    ctx.beginPath();
    ctx.moveTo(32, baseY);
    for (let x = 32; x <= 328; x += 4) ctx.lineTo(x, hillY(x));
    ctx.lineTo(328, baseY);
    ctx.closePath();
    ctx.fillStyle = emerald(0.18);
    ctx.fill();

    ctx.beginPath();
    for (let x = 32; x <= 328; x += 4) {
      const y = hillY(x);
      if (x === 32) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = emerald(0.85);
    ctx.lineWidth = 2;
    ctx.stroke();

    drawText('高适应度峰顶', 246, 36, emerald(0.95), 9.5, 700);
    drawText('低适应度谷底', 102, 134, muted(0.85), 9, 600);
    if (phase === 1) {
      bar(32, 112, 296, baseY - 112, rose(0.14));
      line(32, 112, 328, 112, rose(0.85), 1.3, [4, 4]);
      drawText('环境淘汰线', 66, 103, rose(0.95), 9, 700);
    }

    const seeds = [52, 74, 96, 118, 140, 162, 184, 202, 218, 232, 246, 260, 278, 300];
    seeds.forEach((bx, i) => {
      let x = bx;
      let col = i % 3 === 0 ? gold(0.95) : i % 3 === 1 ? rgba(0.95) : emerald(0.95);
      if (phase === 0) x = bx + Math.sin(t * 2.2 + i * 1.3) * 8;
      else if (phase === 1) {
        if (hillY(bx) > 110) col = rose(0.2 + 0.15 * Math.sin(t * 6 + i));
        else {
          x = bx + (246 - bx) * 0.35 + Math.sin(t * 2 + i) * 4;
          col = emerald(0.98);
        }
      } else {
        x = 246 + ((i - 6.5) / 6.5) * 34 + Math.sin(t * 2.5 + i) * 3;
        col = emerald(0.98);
      }
      drawGlowDot(x, hillY(x) - 5, phase === 2 ? 4.2 : 3.6, col);
    });
    caption(pick('随机变异产生丰富性状，个体分散在适应度地形各处', '环境筛选无情淘汰低谷个体，高适应性状得以繁衍', '代际累积选择，种群整体攀上高适应度峰顶'), pick(gold(0.95), rose(0.95), emerald(0.95)), 172);
  },

  'bio-central-dogma': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, poly, caption, pick }) => {
    const dnaCol = phase === 0 ? emerald(0.98) : rgba(0.75);
    drawBox(24, 42, 84, 96, dnaCol, 'rgba(15,23,42,0.85)', 8);
    drawText('DNA 蓝图', 66, 30, dnaCol, 10, 700);
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const px = 66 + Math.sin(u * Math.PI * 3 + t * 2.5 + s * Math.PI) * 18;
        const py = 54 + u * 72;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = s === 0 ? dnaCol : gold(0.8);
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    drawArrow(110, 90, 134, 90, phase === 0 ? gold(1) : muted(0.8), phase === 0 ? 2.2 : 1.5);
    drawText('转录', 122, 75, phase === 0 ? gold(0.98) : muted(0.85), 9, 700);

    const rnaCol = phase === 1 ? gold(0.98) : rgba(0.85);
    drawBox(136, 56, 82, 68, rnaCol, 'rgba(15,23,42,0.85)', 8);
    drawText('mRNA 信使', 177, 30, rnaCol, 10, 700);
    ctx.beginPath();
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const px = 146 + u * 62;
      const py = 90 + Math.sin(u * Math.PI * 4 - t * 4) * 11;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = rnaCol;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    const uc = (t * 0.8) % 1;
    drawGlowDot(146 + uc * 62, 90 + Math.sin(uc * Math.PI * 4 - t * 4) * 11, 4, gold(1));

    drawArrow(220, 90, 244, 90, phase === 1 ? gold(1) : muted(0.8), phase === 1 ? 2.2 : 1.5);
    drawText('翻译', 232, 75, phase === 1 ? gold(0.98) : muted(0.85), 9, 700);

    const protCol = phase === 2 ? emerald(0.98) : rgba(0.8);
    drawBox(246, 42, 90, 96, protCol, 'rgba(15,23,42,0.85)', 8);
    drawText('蛋白质成品', 291, 30, protCol, 10, 700);
    const beads: Array<[number, number]> = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + (phase === 2 ? t * 1.4 : 0);
      return [291 + Math.cos(a) * (phase === 2 ? 18 : 22), 90 + Math.sin(a) * (phase === 2 ? 18 : 11)];
    });
    poly(beads, protCol, 2);
    beads.forEach(([bx, by], i) => drawGlowDot(bx, by, 4, i % 2 === 0 ? emerald(0.98) : gold(0.95)));
    caption(pick('第一步 转录：以 DNA 双链为模板抄录出单链 mRNA', '第二步 翻译：核糖体读取 mRNA 密码子串联氨基酸', '遗传信息单向流动：肽链折叠成蛋白质执行生命功能'), pick(emerald(0.95), gold(0.98), emerald(0.95)), 172);
  },

  'bio-red-queen': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawGlowDot, line, caption, pick }) => {
    const speed = pick(1.2, 2.8, 5.0);
    const beltY = 116;
    drawPill(pick('进化速率: 1×', '进化速率: 3×', '进化速率: MAX!'), 108, 32, phase === 2 ? rose(0.95) : gold(0.9));
    drawPill('相对优势: 0（不变）', 248, 32, muted(0.85));
    drawBox(48, beltY, 264, 20, muted(0.65), 'rgba(15,23,42,0.9)', 10);

    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const cx = 64 + ((((i * 30 - t * speed * 38) % 240) + 240) % 240);
      ctx.moveTo(cx + 6, beltY + 5);
      ctx.lineTo(cx, beltY + 10);
      ctx.lineTo(cx + 6, beltY + 15);
    }
    ctx.strokeStyle = rgba(0.75);
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (phase >= 1) {
      const cnt = phase === 2 ? 7 : 3;
      const len = phase === 2 ? 24 : 14;
      ctx.beginPath();
      for (let i = 0; i < cnt; i++) {
        const sx = 320 - ((t * speed * 65 + i * 47) % 270);
        const sy = 56 + (i % 4) * 14;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - len, sy);
      }
      ctx.strokeStyle = muted(0.45);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    const bob1 = Math.abs(Math.sin(t * speed * 3.2)) * 8;
    const bob2 = Math.abs(Math.sin(t * speed * 3.2 + 1.1)) * 8;
    drawGlowDot(128, beltY - 18 - bob1, 11, rose(0.95));
    drawText('捕食者/病毒', 128, beltY - 40 - bob1, rose(0.95), 9.5, 700);
    drawGlowDot(232, beltY - 18 - bob2, 11, emerald(0.95));
    drawText('猎物/宿主', 232, beltY - 40 - bob2, emerald(0.95), 9.5, 700);
    line(142, beltY - 18, 218, beltY - 18, gold(0.85), 1.3, [3, 3]);
    drawText('距离锁定', 180, beltY - 26, gold(0.95), 8.5, 700);
    caption(pick('初代博弈：捕食者与猎物在进化跑步机上同步小跑', '军备竞赛加速：一方演化出更强武器，另一方立刻升级防御', '红皇后效应：拼尽全力加速进化，只为了留在原地不被淘汰'), pick(rgba(0.95), gold(0.95), rose(0.95)), 172);
  },

  'bio-food-web': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick }) => {
    const tiers = [
      { label: '生产者（植物） · 1000 J', w: 236, y: 122, col: emerald(0.92), fill: emerald(0.18) },
      { label: '植食动物 · 100 J', w: 176, y: 94, col: rgba(0.92), fill: rgba(0.18) },
      { label: '肉食动物 · 10 J', w: 120, y: 66, col: gold(0.92), fill: gold(0.18) },
      { label: '顶级捕食者 · 1 J', w: 74, y: 38, col: rose(0.95), fill: rose(0.22) },
    ];
    tiers.forEach((tr, i) => {
      const hi = (phase === 0 && i === 0) || (phase === 2 && i === 3);
      drawBox(180 - tr.w / 2, tr.y, tr.w, 22, tr.col, hi ? tr.fill : 'rgba(15,23,42,0.82)', 5);
      drawText(tr.label, 180, tr.y + 11.5, '#f8fafc', 9.5, 700);
    });

    const dots = phase === 0 ? 4 : 6;
    for (let i = 0; i < dots; i++) {
      const u = (t * 0.55 + i / dots) % 1;
      drawGlowDot(180 + Math.sin(i * 2.1 + u * 6) * (1 - u) * 26, 140 - u * 96, 3.2, gold(0.95));
    }

    if (phase >= 1) {
      for (let i = 0; i < 3; i++) {
        const y = 118 - i * 28;
        const hw = tiers[i].w / 2;
        drawArrow(178 - hw, y, 154 - hw, y - 8, muted(0.75), 1.4);
        drawArrow(182 + hw, y, 206 + hw, y - 8, muted(0.75), 1.4);
      }
      drawText('90% 散热流失', 50, 56, muted(0.9), 9, 600);
      drawText('仅传 10%', 308, 56, gold(0.95), 9.5, 700);
    } else {
      drawArrow(46, 133, 60, 133, gold(0.95), 2);
      drawText('阳光', 34, 133, gold(0.95), 9.5, 700);
    }
    caption(pick('植物固定太阳能作为能量底座，支撑整个生态金字塔', '十分之一法则：每上升一级约 90% 能量散热流失', '顶级捕食者能量极少、种群稀缺，底层波动会引发级联崩溃'), pick(emerald(0.95), gold(0.95), rose(0.95)), 172);
  },

  'bio-herd-immunity': ({ ctx, t, phase, gold, rose, emerald, muted, drawText, drawGlowDot, circle, caption, pick }) => {
    const startX = 64;
    const startY = 38;
    const gapX = 46;
    const gapY = 32;
    const isImmune = (r: number, c: number) =>
      !((r === 1 && c === 0) || (r === 2 && c === 4) || (r === 0 && c === 1) || (r === 3 && c === 1) || (r === 1 && c === 5));

    // Batched contact grid (1 draw call instead of 38)
    ctx.beginPath();
    for (let r = 0; r < 4; r++) {
      ctx.moveTo(startX, startY + r * gapY);
      ctx.lineTo(startX + 5 * gapX, startY + r * gapY);
    }
    for (let c = 0; c < 6; c++) {
      ctx.moveTo(startX + c * gapX, startY);
      ctx.lineTo(startX + c * gapX, startY + 3 * gapY);
    }
    ctx.strokeStyle = muted(0.18);
    ctx.lineWidth = 1;
    ctx.stroke();

    const p0x = startX;
    const p0y = startY + gapY;
    const waveR = ((t * 95) % 280) + 12;
    if (phase === 0) circle(p0x, p0y, waveR, undefined, rose(Math.max(0.1, 0.7 - waveR / 320)), 1.8);
    else {
      const br = ((t * 36) % 34) + 10;
      circle(p0x, p0y, br, undefined, rose(0.65 - br / 70), 1.6);
    }

    if (phase >= 1) {
      ctx.beginPath();
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
          if (!isImmune(r, c)) continue;
          const x = startX + c * gapX;
          const y = startY + r * gapY;
          ctx.moveTo(x + 9.5, y);
          ctx.arc(x, y, 9.5, 0, Math.PI * 2);
        }
      }
      ctx.strokeStyle = emerald(0.75);
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        const x = startX + c * gapX;
        const y = startY + r * gapY;
        if (r === 1 && c === 0) {
          drawGlowDot(x, y, 7.5, rose(1));
          drawText('源', x, y + 0.5, '#ffffff', 8.5, 700);
        } else if (phase === 0) {
          const inf = Math.hypot(x - p0x, y - p0y) < waveR;
          drawGlowDot(x, y, inf ? 6.5 : 5, inf ? rose(0.95) : muted(0.65));
        } else if (isImmune(r, c)) {
          drawGlowDot(x, y, 5, emerald(0.95));
        } else if (r === 2 && c === 4) {
          drawGlowDot(x, y, 7, gold(1));
          if (phase === 2) drawText('脆弱者安全', x, y - 15, gold(0.98), 9, 700);
        } else {
          drawGlowDot(x, y, 5, muted(0.7));
        }
      }
    }
    caption(pick('缺乏免疫屏障：病毒无阻扩散，整片群体迅速沦陷', '高比例接种形成绿色防火墙，病毒撞墙后传播链断裂', '群体免疫：即便无法接种的金色脆弱个体也因隔离而安全'), pick(rose(0.95), emerald(0.95), gold(0.98)), 172);
  },

  'bio-genetic-drift': ({ ctx, t, phase, rgba, gold, rose, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick }) => {
    drawBox(28, 38, 112, 104, muted(0.55), 'rgba(15,23,42,0.85)', 12);
    drawText('原种群 (50% : 50%)', 84, 26, '#f8fafc', 9.5, 700);
    ctx.beginPath();
    ctx.moveTo(140, 68);
    ctx.lineTo(166, 80);
    ctx.lineTo(194, 80);
    ctx.lineTo(220, 68);
    ctx.moveTo(140, 112);
    ctx.lineTo(166, 100);
    ctx.lineTo(194, 100);
    ctx.lineTo(220, 112);
    ctx.strokeStyle = phase === 1 ? rose(0.9) : muted(0.65);
    ctx.lineWidth = 2;
    ctx.stroke();
    drawText('随机瓶颈', 180, 64, phase === 1 ? rose(0.95) : muted(0.85), 9, 700);

    drawBox(220, 38, 112, 104, phase === 2 ? gold(0.9) : muted(0.55), 'rgba(15,23,42,0.85)', 12);
    drawText(phase === 2 ? '新种群 (83% 金)' : '幸存后代', 276, 26, phase === 2 ? gold(0.98) : muted(0.9), 9.5, 700);

    for (let i = 0; i < 12; i++) {
      drawGlowDot(48 + (i % 4) * 24 + Math.sin(t * 2.2 + i) * 4, 58 + Math.floor(i / 4) * 28 + Math.cos(t * 2.4 + i) * 4, 5.2, i % 2 === 0 ? rgba(0.95) : gold(0.95));
    }
    if (phase === 1) {
      [gold(1), gold(1), rgba(1), gold(1)].forEach((c, i) => {
        const u = (t * 0.65 + i * 0.25) % 1;
        drawGlowDot(142 + u * 78, 90 + Math.sin(i * 2 + u * 5) * 4, 5.2, c);
      });
      drawArrow(162, 122, 198, 122, rose(0.9), 1.8);
    } else if (phase === 2) {
      for (let i = 0; i < 12; i++) {
        drawGlowDot(240 + (i % 4) * 24 + Math.sin(t * 2 + i) * 4, 58 + Math.floor(i / 4) * 28 + Math.cos(t * 2.2 + i) * 4, 5.2, i !== 2 && i !== 9 ? gold(0.98) : rgba(0.95));
      }
    } else drawText('等待抽样', 276, 90, muted(0.65), 10, 600);
    caption(pick('大种群中蓝金基因势均力敌（1:1），多样性充足', '突发瓶颈随机挤过极少数幸存者：纯靠运气，无关优劣', '基因漂变：小样本繁衍后金色基因意外占绝对主导'), pick(rgba(0.95), rose(0.95), gold(0.98)), 172);
  },
};
