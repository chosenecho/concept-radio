import type { DisciplineDynamicMap } from './canvasUtils';

export const biologyDynamic: DisciplineDynamicMap = {
  // 1. 自然选择与适应度地形：随机变异 → 环境淘汰低谷 → 适者爬上峰顶
  'bio-natural-selection': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawGlowDot } = dc;

    const baseY = 148;
    const hillY = (x: number): number => {
      const peak1 = 36 * Math.exp(-Math.pow((x - 108) / 42, 2));
      const peak2 = 96 * Math.exp(-Math.pow((x - 246) / 56, 2));
      return baseY - peak1 - peak2;
    };

    // Fitness mountain silhouette
    ctx.beginPath();
    ctx.moveTo(32, baseY);
    for (let x = 32; x <= 328; x += 4) {
      ctx.lineTo(x, hillY(x));
    }
    ctx.lineTo(328, baseY);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 42, 0, baseY);
    grad.addColorStop(0, emerald(0.32));
    grad.addColorStop(1, rgba(0.06));
    ctx.fillStyle = grad;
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

    // Selection danger line in phase 1
    if (phase === 1) {
      const cutY = 112;
      ctx.fillStyle = rose(0.14);
      ctx.fillRect(32, cutY, 296, baseY - cutY);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(32, cutY);
      ctx.lineTo(328, cutY);
      ctx.strokeStyle = rose(0.85);
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
      drawText('环境淘汰线', 66, cutY - 9, rose(0.95), 9, 700);
    }

    // 14 organism dots
    const seeds = [52, 74, 96, 118, 140, 162, 184, 202, 218, 232, 246, 260, 278, 300];
    for (let i = 0; i < seeds.length; i++) {
      const baseX = seeds[i];
      let x = baseX;
      let alpha = 0.95;
      let col = i % 3 === 0 ? gold(0.95) : i % 3 === 1 ? rgba(0.95) : emerald(0.95);

      if (phase === 0) {
        x = baseX + Math.sin(t * 2.2 + i * 1.3) * 8;
      } else if (phase === 1) {
        const y0 = hillY(baseX);
        if (y0 > 110) {
          // Fading out in valley
          alpha = 0.2 + 0.15 * Math.sin(t * 6 + i);
          col = rose(alpha);
        } else {
          // Climbing toward peak
          x = baseX + (246 - baseX) * 0.35 + Math.sin(t * 2 + i) * 4;
          col = emerald(0.98);
        }
      } else {
        // Clustered tightly at summit
        const offset = ((i - 6.5) / 6.5) * 34;
        x = 246 + offset + Math.sin(t * 2.5 + i) * 3;
        col = emerald(0.98);
      }

      const y = hillY(x) - 5;
      drawGlowDot(x, y, phase === 2 ? 4.2 : 3.6, col, alpha > 0.5 ? 9 : 2);
    }

    if (phase === 0) {
      drawText('随机变异产生丰富性状，个体分散在适应度地形各处', 180, 172, gold(0.95), 10, 600);
    } else if (phase === 1) {
      drawText('环境筛选无情淘汰低谷个体，高适应性状得以繁衍', 180, 172, rose(0.95), 10, 600);
    } else {
      drawText('代际累积选择，种群整体攀上高适应度峰顶', 180, 172, emerald(0.95), 10, 600);
    }
  },

  // 2. 中心法则：DNA → mRNA → 蛋白质 单向信息流水线
  'bio-central-dogma': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    // Station 1: DNA double helix (left)
    const dnaCol = phase === 0 ? emerald(0.98) : rgba(0.75);
    drawBox(24, 42, 84, 96, dnaCol, 'rgba(15, 23, 42, 0.85)', 8);
    drawText('DNA 蓝图', 66, 30, dnaCol, 10, 700);

    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const py = 54 + u * 72;
        const px = 66 + Math.sin(u * Math.PI * 3 + t * 2.5 + s * Math.PI) * 18;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = s === 0 ? dnaCol : gold(0.8);
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Arrow 1: Transcription
    drawArrow(110, 90, 134, 90, phase === 0 ? gold(1) : muted(0.8), phase === 0 ? 2.2 : 1.5);
    drawText('转录', 122, 75, phase === 0 ? gold(0.98) : muted(0.85), 9, 700);

    // Station 2: mRNA single strand (middle)
    const rnaCol = phase === 1 ? gold(0.98) : rgba(0.85);
    drawBox(136, 56, 82, 68, rnaCol, 'rgba(15, 23, 42, 0.85)', 8);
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

    // Moving codon dot on mRNA
    const uCodon = (t * 0.8) % 1;
    drawGlowDot(146 + uCodon * 62, 90 + Math.sin(uCodon * Math.PI * 4 - t * 4) * 11, 4, gold(1), 9);

    // Arrow 2: Translation
    drawArrow(220, 90, 244, 90, phase === 1 ? gold(1) : muted(0.8), phase === 1 ? 2.2 : 1.5);
    drawText('翻译', 232, 75, phase === 1 ? gold(0.98) : muted(0.85), 9, 700);

    // Station 3: Ribosome & Folding Protein (right)
    const protCol = phase === 2 ? emerald(0.98) : rgba(0.8);
    drawBox(246, 42, 90, 96, protCol, 'rgba(15, 23, 42, 0.85)', 8);
    drawText('蛋白质成品', 291, 30, protCol, 10, 700);

    // Beaded protein chain folding into a functional 3D-like loop
    const beads = 8;
    for (let i = 0; i < beads; i++) {
      const ang = (i / beads) * Math.PI * 2 + (phase === 2 ? t * 1.4 : 0);
      const r = phase === 2 ? 18 : 22;
      const bx = 291 + Math.cos(ang) * r;
      const by = 90 + Math.sin(ang) * (phase === 2 ? 18 : 11);
      if (i > 0) {
        const prevAng = ((i - 1) / beads) * Math.PI * 2 + (phase === 2 ? t * 1.4 : 0);
        ctx.beginPath();
        ctx.moveTo(291 + Math.cos(prevAng) * r, 90 + Math.sin(prevAng) * (phase === 2 ? 18 : 11));
        ctx.lineTo(bx, by);
        ctx.strokeStyle = protCol;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      drawGlowDot(bx, by, 4, i % 2 === 0 ? emerald(0.98) : gold(0.95), phase === 2 ? 9 : 4);
    }

    if (phase === 0) {
      drawText('第一步 转录：以 DNA 双链为模板抄录出单链 mRNA', 180, 172, emerald(0.95), 10, 600);
    } else if (phase === 1) {
      drawText('第二步 翻译：核糖体读取 mRNA 密码子串联氨基酸', 180, 172, gold(0.98), 10, 600);
    } else {
      drawText('遗传信息单向流动：肽链折叠成蛋白质执行生命功能', 180, 172, emerald(0.95), 10, 600);
    }
  },

  // 3. 协同进化与红皇后效应：跑步机上越跑越快，相对位置却寸步未进
  'bio-red-queen': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawGlowDot } = dc;

    const speed = phase === 0 ? 1.2 : phase === 1 ? 2.8 : 5.0;
    const beltX = 48;
    const beltW = 264;
    const beltY = 116;

    // Top telemetry pills
    const speedLabel = phase === 0 ? '进化速率: 1×' : phase === 1 ? '进化速率: 3×' : '进化速率: MAX!';
    drawPill(speedLabel, 108, 32, phase === 2 ? rose(0.95) : gold(0.9));
    drawPill('相对优势: 0（不变）', 248, 32, muted(0.85));

    // Treadmill belt
    drawBox(beltX, beltY, beltW, 20, muted(0.65), 'rgba(15, 23, 42, 0.9)', 10);
    // Moving chevrons on treadmill belt scrolling left
    for (let i = 0; i < 9; i++) {
      const cx = beltX + 16 + (((i * 30 - t * speed * 38) % (beltW - 24)) + (beltW - 24)) % (beltW - 24);
      ctx.beginPath();
      ctx.moveTo(cx + 6, beltY + 5);
      ctx.lineTo(cx, beltY + 10);
      ctx.lineTo(cx + 6, beltY + 15);
      ctx.strokeStyle = rgba(0.75);
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Speed wind streaks in phase 1 & 2
    if (phase >= 1) {
      const streakCount = phase === 2 ? 7 : 3;
      for (let i = 0; i < streakCount; i++) {
        const sx = 320 - ((t * speed * 65 + i * 47) % 270);
        const sy = 56 + (i % 4) * 14;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - (phase === 2 ? 24 : 14), sy);
        ctx.strokeStyle = muted(0.45);
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    // Predator (rose, left) and Prey (emerald, right) bobbing in place
    const predX = 128;
    const preyX = 232;
    const bob1 = Math.abs(Math.sin(t * speed * 3.2)) * 8;
    const bob2 = Math.abs(Math.sin(t * speed * 3.2 + 1.1)) * 8;

    drawGlowDot(predX, beltY - 18 - bob1, 11, rose(0.95), phase === 2 ? 14 : 8);
    drawText('捕食者/病毒', predX, beltY - 40 - bob1, rose(0.95), 9.5, 700);

    drawGlowDot(preyX, beltY - 18 - bob2, 11, emerald(0.95), phase === 2 ? 14 : 8);
    drawText('猎物/宿主', preyX, beltY - 40 - bob2, emerald(0.95), 9.5, 700);

    // Fixed gap measurement bracket
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(predX + 14, beltY - 18);
    ctx.lineTo(preyX - 14, beltY - 18);
    ctx.strokeStyle = gold(0.85);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();
    drawText('距离锁定', 180, beltY - 26, gold(0.95), 8.5, 700);

    if (phase === 0) {
      drawText('初代博弈：捕食者与猎物在进化跑步机上同步小跑', 180, 172, rgba(0.95), 10, 600);
    } else if (phase === 1) {
      drawText('军备竞赛加速：一方演化出更强武器，另一方立刻升级防御', 180, 172, gold(0.95), 10, 600);
    } else {
      drawText('红皇后效应：拼尽全力加速进化，只为了留在原地不被淘汰', 180, 172, rose(0.95), 10, 600);
    }
  },

  // 4. 食物网与营养级：能量金字塔逐级 10% 传递，90% 呼吸散热流失
  'bio-food-web': (dc) => {
    const { t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    const tiers = [
      { label: '生产者（植物）', energy: '1000 J', w: 236, y: 122, col: emerald(0.92), fill: emerald(0.18) },
      { label: '植食动物', energy: '100 J', w: 176, y: 94, col: rgba(0.92), fill: rgba(0.18) },
      { label: '肉食动物', energy: '10 J', w: 120, y: 66, col: gold(0.92), fill: gold(0.18) },
      { label: '顶级捕食者', energy: '1 J', w: 74, y: 38, col: rose(0.95), fill: rose(0.22) },
    ];

    // Draw 4 pyramid tiers
    for (let i = 0; i < tiers.length; i++) {
      const tr = tiers[i];
      const highlight = (phase === 0 && i === 0) || (phase === 2 && i === 3);
      drawBox(180 - tr.w / 2, tr.y, tr.w, 22, tr.col, highlight ? tr.fill : 'rgba(15, 23, 42, 0.82)', 5);
      drawText(`${tr.label} · ${tr.energy}`, 180, tr.y + 11.5, '#f8fafc', 9.5, 700);
    }

    // Rising energy dots (10% transmitted upward)
    const dotCount = phase === 0 ? 4 : 6;
    for (let i = 0; i < dotCount; i++) {
      const u = (t * 0.55 + i / dotCount) % 1;
      const py = 140 - u * 96;
      const spread = (1 - u) * 26;
      const px = 180 + Math.sin(i * 2.1 + u * 6) * spread;
      drawGlowDot(px, py, 3.2, gold(0.95), 7);
    }

    // Heat loss side arrows (90% dissipated)
    if (phase >= 1) {
      for (let i = 0; i < 3; i++) {
        const y = 118 - i * 28;
        const leftEdge = 180 - tiers[i].w / 2;
        const rightEdge = 180 + tiers[i].w / 2;
        drawArrow(leftEdge - 2, y, leftEdge - 26, y - 8, muted(0.75), 1.4);
        drawArrow(rightEdge + 2, y, rightEdge + 26, y - 8, muted(0.75), 1.4);
      }
      drawText('90% 散热流失', 50, 56, muted(0.9), 9, 600);
      drawText('仅传 10%', 308, 56, gold(0.95), 9.5, 700);
    } else {
      // Sunlight arrow into producers
      drawArrow(46, 133, 60, 133, gold(0.95), 2);
      drawText('阳光', 34, 133, gold(0.95), 9.5, 700);
    }

    if (phase === 0) {
      drawText('植物固定太阳能作为能量底座，支撑整个生态金字塔', 180, 172, emerald(0.95), 10, 600);
    } else if (phase === 1) {
      drawText('十分之一法则：每上升一级约 90% 能量散热流失', 180, 172, gold(0.95), 10, 600);
    } else {
      drawText('顶级捕食者能量极少、种群稀缺，底层波动会引发级联崩溃', 180, 172, rose(0.95), 10, 600);
    }
  },

  // 5. 群体免疫：高比例疫苗节点构成防火墙，阻断病毒保护脆弱个体
  'bio-herd-immunity': (dc) => {
    const { ctx, t, phase, gold, rose, emerald, muted, drawText, drawGlowDot } = dc;

    const cols = 6;
    const rows = 4;
    const startX = 64;
    const startY = 38;
    const gapX = 46;
    const gapY = 32;

    // Deterministic immune mask (18 of 24 = 75% vaccinated in phase 1 & 2)
    const isImmune = (r: number, c: number): boolean => {
      if (r === 1 && c === 0) return false; // Patient zero
      if (r === 2 && c === 4) return false; // Vulnerable unprotected person
      if (r === 0 && c === 1) return false;
      if (r === 3 && c === 1) return false;
      if (r === 1 && c === 5) return false;
      return true;
    };

    // Draw subtle contact grid lines
    ctx.strokeStyle = muted(0.18);
    ctx.lineWidth = 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = startX + c * gapX;
        const y = startY + r * gapY;
        if (c < cols - 1) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + gapX, y);
          ctx.stroke();
        }
        if (r < rows - 1) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + gapY);
          ctx.stroke();
        }
      }
    }

    // Spreading wave radius from Patient Zero (row 1, col 0)
    const p0x = startX;
    const p0y = startY + gapY;
    const waveR = ((t * 95) % 280) + 12;

    if (phase === 0) {
      ctx.beginPath();
      ctx.arc(p0x, p0y, waveR, 0, Math.PI * 2);
      ctx.strokeStyle = rose(Math.max(0.1, 0.7 - waveR / 320));
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else {
      // Blocked short ripple around Patient Zero
      const blockedR = ((t * 36) % 34) + 10;
      ctx.beginPath();
      ctx.arc(p0x, p0y, blockedR, 0, Math.PI * 2);
      ctx.strokeStyle = rose(0.65 - blockedR / 70);
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Render all 24 individuals
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = startX + c * gapX;
        const y = startY + r * gapY;
        const dist = Math.hypot(x - p0x, y - p0y);

        if (r === 1 && c === 0) {
          drawGlowDot(x, y, 7.5, rose(1), 12);
          drawText('源', x, y + 0.5, '#ffffff', 8.5, 700);
        } else if (phase === 0) {
          const infected = dist < waveR;
          drawGlowDot(x, y, infected ? 6.5 : 5, infected ? rose(0.95) : muted(0.65), infected ? 9 : 2);
        } else {
          const immune = isImmune(r, c);
          if (immune) {
            // Emerald vaccinated firewall node
            ctx.beginPath();
            ctx.arc(x, y, 9.5, 0, Math.PI * 2);
            ctx.strokeStyle = emerald(0.75);
            ctx.lineWidth = 1.4;
            ctx.stroke();
            drawGlowDot(x, y, 5, emerald(0.95), 6);
          } else if (r === 2 && c === 4) {
            // Unvaccinated vulnerable individual safely protected in center-right
            drawGlowDot(x, y, 7, gold(1), phase === 2 ? 14 : 8);
            if (phase === 2) {
              drawText('脆弱者安全', x, y - 15, gold(0.98), 9, 700);
            }
          } else {
            drawGlowDot(x, y, 5, muted(0.7), 2);
          }
        }
      }
    }

    if (phase === 0) {
      drawText('缺乏免疫屏障：病毒无阻扩散，整片群体迅速沦陷', 180, 172, rose(0.95), 10, 600);
    } else if (phase === 1) {
      drawText('高比例接种形成绿色防火墙，病毒撞墙后传播链断裂', 180, 172, emerald(0.95), 10, 600);
    } else {
      drawText('群体免疫：即便无法接种的金色脆弱个体也因隔离而安全', 180, 172, gold(0.98), 10, 600);
    }
  },

  // 6. 基因漂变：小种群瓶颈随机抽样，无关优劣却导致基因频率剧变
  'bio-genetic-drift': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    // Left jar: Original 50:50 population
    drawBox(28, 38, 112, 104, muted(0.55), 'rgba(15, 23, 42, 0.85)', 12);
    drawText('原种群 (50% : 50%)', 84, 26, '#f8fafc', 9.5, 700);

    // Bottleneck funnel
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

    // Right jar: New drifted population
    drawBox(220, 38, 112, 104, phase === 2 ? gold(0.9) : muted(0.55), 'rgba(15, 23, 42, 0.85)', 12);
    drawText(phase === 2 ? '新种群 (83% 金)' : '幸存后代', 276, 26, phase === 2 ? gold(0.98) : muted(0.9), 9.5, 700);

    // 12 balanced balls (6 cyan, 6 gold) in left jar
    for (let i = 0; i < 12; i++) {
      const col = i % 2 === 0 ? rgba(0.95) : gold(0.95);
      const bx = 48 + (i % 4) * 24 + Math.sin(t * 2.2 + i) * 4;
      const by = 58 + Math.floor(i / 4) * 28 + Math.cos(t * 2.4 + i) * 4;
      drawGlowDot(bx, by, 5.2, col, 6);
    }

    // Phase 1: 4 random balls squeezing through bottleneck (3 gold, 1 cyan)
    if (phase === 1) {
      const luckyCols = [gold(1), gold(1), rgba(1), gold(1)];
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.65 + i * 0.25) % 1;
        const bx = 142 + u * 78;
        const by = 90 + Math.sin(i * 2 + u * 5) * 4;
        drawGlowDot(bx, by, 5.2, luckyCols[i], 9);
      }
      drawArrow(162, 122, 198, 122, rose(0.9), 1.8);
    }

    // Phase 2: Right jar dominated by gold (10 gold, 2 cyan)
    if (phase === 2) {
      for (let i = 0; i < 12; i++) {
        const isGold = i !== 2 && i !== 9;
        const bx = 240 + (i % 4) * 24 + Math.sin(t * 2 + i) * 4;
        const by = 58 + Math.floor(i / 4) * 28 + Math.cos(t * 2.2 + i) * 4;
        drawGlowDot(bx, by, 5.2, isGold ? gold(0.98) : rgba(0.95), isGold ? 8 : 5);
      }
    } else if (phase === 0) {
      drawText('等待抽样', 276, 90, muted(0.65), 10, 600);
    }

    if (phase === 0) {
      drawText('大种群中蓝金基因势均力敌（1:1），多样性充足', 180, 172, rgba(0.95), 10, 600);
    } else if (phase === 1) {
      drawText('突发瓶颈随机挤过极少数幸存者：纯靠运气，无关优劣', 180, 172, rose(0.95), 10, 600);
    } else {
      drawText('基因漂变：小样本繁衍后金色基因意外占绝对主导', 180, 172, gold(0.98), 10, 600);
    }
  },
};
