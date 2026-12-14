import type { DisciplineDynamicMap } from './canvasUtils';

export const sociologyDynamic: DisciplineDynamicMap = {
  /** 强关系与弱关系：熟人圈内信息同质循环，弱关系桥接跨圈新机会 */
  'soc-strong-weak-ties': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawGlowDot } = dc;

    // 左侧强关系密网（4节点两两全连接）
    const leftNodes = [
      { x: 64, y: 54 },
      { x: 118, y: 58 },
      { x: 114, y: 116 },
      { x: 56, y: 112 },
    ];
    // 右侧异质圈层
    const rightNodes = [
      { x: 244, y: 62 },
      { x: 304, y: 56 },
      { x: 298, y: 118 },
      { x: 248, y: 114 },
    ];

    // 圈层背景虚线圆
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = rgba(0.35);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(88, 85, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = gold(0.35);
    ctx.beginPath();
    ctx.arc(274, 86, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    drawText('强关系熟人圈', 88, 24, rgba(0.9), 10, 700);
    drawText('异质新圈层', 274, 24, gold(0.9), 10, 700);

    // 左侧粗实线（强关系）
    ctx.strokeStyle = rgba(0.75);
    ctx.lineWidth = 2;
    for (let i = 0; i < leftNodes.length; i++) {
      for (let j = i + 1; j < leftNodes.length; j++) {
        ctx.beginPath();
        ctx.moveTo(leftNodes[i].x, leftNodes[i].y);
        ctx.lineTo(leftNodes[j].x, leftNodes[j].y);
        ctx.stroke();
      }
    }

    // 右侧连线
    ctx.strokeStyle = gold(0.45);
    ctx.lineWidth = 1.5;
    for (let i = 0; i < rightNodes.length; i++) {
      const next = (i + 1) % rightNodes.length;
      ctx.beginPath();
      ctx.moveTo(rightNodes[i].x, rightNodes[i].y);
      ctx.lineTo(rightNodes[next].x, rightNodes[next].y);
      ctx.stroke();
    }

    // 弱关系桥（连接 leftNodes[1] 与 rightNodes[0]）
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = phase >= 1 ? emerald(0.95) : muted(0.3);
    ctx.lineWidth = phase >= 1 ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(leftNodes[1].x, leftNodes[1].y);
    ctx.lineTo(rightNodes[0].x, rightNodes[0].y);
    ctx.stroke();
    ctx.restore();
    drawText('弱关系桥', 181, 46, phase >= 1 ? emerald(0.95) : muted(0.55), 9.5, 700);

    // 绘制节点
    leftNodes.forEach((n, idx) => {
      const lit = phase === 2 && idx === 1;
      drawGlowDot(n.x, n.y, lit ? 6.5 : 5, lit ? gold(1) : rgba(0.95), lit ? 14 : 6);
    });
    rightNodes.forEach((n) => drawGlowDot(n.x, n.y, 4.8, gold(0.9), 6));

    if (phase === 0) {
      // 旧信息在左侧圈内打转
      const u = (t * 1.4) % 4;
      const i = Math.floor(u);
      const frac = u - i;
      const a = leftNodes[i];
      const b = leftNodes[(i + 1) % 4];
      drawGlowDot(a.x + (b.x - a.x) * frac, a.y + (b.y - a.y) * frac, 3.8, '#e2e8f0', 10);
      drawText('信息内循环', 88, 148, muted(0.85), 9.5, 600);
      drawText('新机会', 274, 86, gold(0.95), 10, 700);
    } else if (phase === 1) {
      // 金色新机会沿弱关系桥跨圈飞来
      const prog = (t * 0.9) % 1;
      const px = rightNodes[0].x + (leftNodes[1].x - rightNodes[0].x) * prog;
      const py = rightNodes[0].y + (leftNodes[1].y - rightNodes[0].y) * prog;
      drawGlowDot(px, py, 5, gold(1), 14);
      drawText('跨圈新信息 ←', 181, 76, gold(0.95), 9.5, 700);
    } else {
      // 左侧接住新机会并向外发光
      const ring = 8 + ((t * 18) % 18);
      ctx.beginPath();
      ctx.arc(leftNodes[1].x, leftNodes[1].y, ring, 0, Math.PI * 2);
      ctx.strokeStyle = gold(Math.max(0, 1 - (ring - 8) / 18));
      ctx.lineWidth = 1.6;
      ctx.stroke();
      drawText('打破信息茧房!', 181, 102, emerald(0.95), 10.5, 700);
    }

    const captions = [
      '① 强关系圈内：彼此太熟，信息高度同质化',
      '② 弱关系搭桥：点头之交跨越边界，带来跨圈新信息',
      '③ 弱关系的力量：真正的新机遇常来自异质圈层',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 拟剧论（前台与后台）：幕布隔开聚光灯下的微笑面具与后台卸妆放松 */
  'soc-dramaturgy': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    // 舞台区域框：左前台，右后台
    drawBox(24, 28, 150, 118, phase === 0 ? gold(0.85) : rgba(0.45), 'rgba(15,23,42,0.8)', 8);
    drawBox(186, 28, 150, 118, phase === 1 ? emerald(0.85) : muted(0.4), 'rgba(15,23,42,0.65)', 8);

    drawText('前台（表演区）', 99, 41, gold(0.95), 10, 700);
    drawText('后台（真实区）', 261, 41, emerald(0.9), 10, 700);

    // 中央红色幕布分隔线
    ctx.strokeStyle = rose(0.85);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(180, 26);
    ctx.lineTo(180, 148);
    ctx.stroke();
    drawText('幕布', 180, 155, rose(0.85), 9, 700);

    // 前台聚光灯光束
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(99, 48);
    ctx.lineTo(54, 134);
    ctx.lineTo(144, 134);
    ctx.closePath();
    ctx.fillStyle = gold(phase === 0 ? 0.16 : 0.08);
    ctx.fill();
    ctx.restore();

    // 观众小圆点（前台底部）
    for (let i = 0; i < 4; i++) {
      drawGlowDot(62 + i * 24, 134, 3.2, rgba(0.8), 4);
    }

    // 绘制表情头象函数
    const drawFace = (fx: number, fy: number, mode: 'mask' | 'real') => {
      ctx.beginPath();
      ctx.arc(fx, fy, 18, 0, Math.PI * 2);
      ctx.fillStyle = mode === 'mask' ? gold(0.24) : emerald(0.18);
      ctx.fill();
      ctx.strokeStyle = mode === 'mask' ? gold(0.95) : emerald(0.9);
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // 眼睛
      ctx.fillStyle = '#f8fafc';
      if (mode === 'mask') {
        ctx.beginPath();
        ctx.arc(fx - 6, fy - 4, 2, 0, Math.PI * 2);
        ctx.arc(fx + 6, fy - 4, 2, 0, Math.PI * 2);
        ctx.fill();
        // 灿烂微笑
        ctx.beginPath();
        ctx.arc(fx, fy + 2, 7, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.strokeStyle = gold(1);
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else {
        // 疲惫松弛的一字眼与平嘴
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
      drawFace(99, 86, 'mask');
      drawText('戴微笑面具', 99, 114, gold(0.95), 9.5, 600);
      drawText('（幕后休息）', 261, 88, muted(0.45), 9.5, 500);
    } else if (phase === 1) {
      drawFace(99, 86, 'mask');
      drawFace(261, 86, 'real');
      drawText('卸妆 · 真实松弛', 261, 116, emerald(0.95), 9.5, 600);
    } else {
      // 角色在幕布两侧来回穿梭，过线瞬间切换面具/素颜
      const actorX = 180 + Math.sin(t * 2.2) * 76;
      const isFront = actorX < 180;
      drawFace(actorX, 86, isFront ? 'mask' : 'real');
      drawText(isFront ? '切换：专业人设' : '切换：卸下伪装', actorX, 116, isFront ? gold(0.95) : emerald(0.95), 9.5, 700);
    }

    const captions = [
      '① 前台表演：聚光灯与观众注视下，戴上面具维系人设',
      '② 后台卸妆：退回幕后私密空间，释放真实疲惫与情绪',
      '③ 人生如戏：跨越前台与后台的瞬间，角色无缝切换',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 马太效应与阶层固化：微小领先滚雪球吸走资源，最终筑起阶层壁垒 */
  'soc-matthew-stratification': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, muted, drawText, drawArrow, drawGlowDot } = dc;

    const baseY = 146;
    const xs = [68, 134, 200, 266];
    const labels = ['A', 'B', 'C', 'D'];
    const anim = Math.min(1, (t % 2.4) / 1.8);

    // 4根柱子的高度随阶段拉开差距
    const heights =
      phase === 0
        ? [34, 28, 24, 21]
        : phase === 1
          ? [34 + anim * 72, 28 + anim * 22, 24 + anim * 6, 21 + anim * 2]
          : [108, 52, 30, 23];

    // 底部基准线
    ctx.strokeStyle = muted(0.35);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(36, baseY);
    ctx.lineTo(324, baseY);
    ctx.stroke();

    // 顶部资源雨滴流向最高柱 A
    if (phase >= 1) {
      drawText('社会资源池', 180, 24, gold(0.9), 10, 700);
      for (let i = 0; i < 4; i++) {
        const p = (t * 1.1 + i * 0.25) % 1;
        const targetX = i < 3 ? xs[0] + 16 : xs[1] + 16;
        const startX = 180;
        const curX = startX + (targetX - startX) * p;
        const curY = 32 + (baseY - heights[i < 3 ? 0 : 1] - 32) * p;
        drawGlowDot(curX, curY, 3, gold(1), 8);
      }
    }

    // 绘制4根资源柱
    heights.forEach((h, i) => {
      const x = xs[i];
      const y = baseY - h;
      const isTop = i === 0;
      const stroke = isTop ? gold(0.95) : i === 1 ? rgba(0.85) : muted(0.6);
      const fill = isTop ? gold(0.28) : i === 1 ? rgba(0.2) : muted(0.14);
      ctx.beginPath();
      ctx.roundRect(x, y, 34, h, [5, 5, 0, 0]);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      drawText(labels[i], x + 17, baseY + 11, isTop ? gold(0.95) : muted(0.85), 10, 700);
    });

    // Phase 2: 阶层固化壁垒 + 底层跃迁受阻
    if (phase === 2) {
      const wallY = 82;
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = rose(0.95);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(118, wallY);
      ctx.lineTo(322, wallY);
      ctx.stroke();
      ctx.restore();
      drawText('阶层壁垒', 284, wallY - 10, rose(0.95), 9.5, 700);

      // 底层向上冲击被弹回
      const bounce = Math.abs(Math.sin(t * 4)) * 12;
      drawArrow(217, baseY - 34, 217, wallY + 6 + bounce, rose(0.8), 1.6);
    }

    const captions = [
      '① 微小领先：起点差距不大，A 仅比他人多一点优势',
      '② 滚雪球效应：优势者吸走大部分资源，差距骤然拉大',
      '③ 强者愈强：先发优势固化为阶层壁垒，底层跃迁极难',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 集体行动困境：个体理性选择“搭便车”，导致公共池水位枯竭 */
  'soc-collective-action': (dc) => {
    const { ctx, t, phase, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    // 5个参与者弧形排布在上方
    const people = [
      { x: 64, y: 46 },
      { x: 122, y: 36 },
      { x: 180, y: 32 },
      { x: 238, y: 36 },
      { x: 296, y: 46 },
    ];
    const freeRiderCount = phase === 0 ? 0 : phase === 1 ? 3 : 4;

    // 中央下方：公共利益水池
    const poolX = 110;
    const poolY = 86;
    const poolW = 140;
    const poolH = 56;
    const level = phase === 0 ? 0.86 : phase === 1 ? 0.44 : 0.14;
    const poolColor = phase === 0 ? emerald : phase === 1 ? gold : rose;

    drawBox(poolX, poolY, poolW, poolH, poolColor(0.9), 'rgba(15,23,42,0.85)', 8);
    // 水位填充
    const fillH = Math.max(6, (poolH - 6) * level);
    ctx.beginPath();
    ctx.roundRect(poolX + 3, poolY + poolH - 3 - fillH, poolW - 6, fillH, 5);
    ctx.fillStyle = poolColor(0.32);
    ctx.fill();
    drawText(
      `公共利益池 ${Math.round(level * 100)}%`,
      180,
      poolY + poolH / 2,
      '#f8fafc',
      10.5,
      700
    );

    // 绘制每个人 + 投入/索取粒子流
    people.forEach((p, idx) => {
      const isFreeRider = idx < freeRiderCount;
      const col = isFreeRider ? rose(0.95) : emerald(0.95);
      drawGlowDot(p.x, p.y, 7, col, 8);
      drawText(isFreeRider ? '搭便车' : '出力', p.x, p.y + 16, col, 8.5, 600);

      const prog = (t * 0.9 + idx * 0.18) % 1;
      const tx = 140 + idx * 20;
      const ty = poolY;
      if (!isFreeRider) {
        // 绿色贡献流向水池
        const dx = p.x + (tx - p.x) * prog;
        const dy = p.y + 10 + (ty - p.y - 10) * prog;
        drawGlowDot(dx, dy, 2.5, emerald(0.95), 6);
      } else {
        // 红色粒子反向从池中抽水
        const dx = tx + (p.x - tx) * prog;
        const dy = ty + (p.y + 10 - ty) * prog;
        drawGlowDot(dx, dy, 2.5, rose(0.95), 6);
      }
    });

    const captions = [
      '① 理想协作：人人出力投入，公共利益池充盈共享',
      '② 搭便车蔓延：个体盘算“别人会干”，只索取不付出',
      '③ 集体失灵：人人都想占便宜，最终公共利益枯竭',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 康威定律：组织沟通结构直接投射并决定软件/系统架构 */
  'soc-conways-law': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    drawText('组织架构', 44, 50, rgba(0.9), 9.5, 700);
    drawText('系统架构', 44, 124, gold(0.9), 9.5, 700);

    if (phase <= 1) {
      // 上半部：3个隔离部门
      const teams = ['部门 A', '部门 B', '部门 C'];
      teams.forEach((name, i) => {
        const x = 84 + i * 86;
        drawBox(x, 30, 68, 38, rgba(0.9), rgba(0.18), 6);
        drawText(name, x + 34, 49, '#f8fafc', 10, 700);
      });

      // 部门间脆弱虚线沟通
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = muted(0.5);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(152, 49);
      ctx.lineTo(170, 49);
      ctx.moveTo(238, 49);
      ctx.lineTo(256, 49);
      ctx.stroke();
      ctx.restore();

      if (phase === 1) {
        // 向下投射光束，刻出完全同构的3个割裂模块
        const prog = (t * 0.9) % 1;
        for (let i = 0; i < 3; i++) {
          const cx = 118 + i * 86;
          drawArrow(cx, 70, cx, 102, gold(0.85), 1.5);
          drawGlowDot(cx, 70 + prog * 30, 2.8, gold(1), 8);

          drawBox(84 + i * 86, 106, 68, 38, gold(0.9), gold(0.18), 6);
          drawText(`模块 ${['A', 'B', 'C'][i]}`, cx, 125, '#fef08a', 10, 700);
        }
        drawText('同构映射', 44, 86, gold(0.85), 9, 600);
      } else {
        drawBox(84, 106, 240, 38, muted(0.3), 'rgba(15,23,42,0.4)', 6);
        drawText('待设计的软件系统...', 204, 125, muted(0.6), 10, 500);
      }
    } else {
      // Phase 2: 组织合并为2个融合团队 -> 系统架构随之合并重构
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

    const captions = [
      '① 组织分工：公司按部门切分成 3 个独立孤岛',
      '② 结构同构：部门怎么切，做出的系统模块就怎么切',
      '③ 康威定律：想重构系统架构，往往先要重构团队结构',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 古德哈特定律：考核指标被锁定为目标后，刷分飙升而真实价值暴跌 */
  'soc-goodharts-law': (dc) => {
    const { ctx, t, phase, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    const anim = Math.min(1, (t % 2.4) / 1.6);
    const realVal = phase === 0 ? 0.68 : phase === 1 ? 0.68 - anim * 0.36 : 0.22;
    const kpiVal = phase === 0 ? 0.68 : phase === 1 ? 0.68 + anim * 0.28 : 0.98;

    const barTop = 44;
    const barH = 92;

    // 左侧柱：真实价值
    const realCol = phase === 2 ? rose : emerald;
    drawBox(76, barTop, 56, barH, muted(0.4), 'rgba(15,23,42,0.8)', 6);
    const rh = Math.max(8, (barH - 6) * realVal);
    ctx.beginPath();
    ctx.roundRect(79, barTop + barH - 3 - rh, 50, rh, 4);
    ctx.fillStyle = realCol(0.45);
    ctx.fill();
    drawText(`${Math.round(realVal * 100)}%`, 104, barTop + barH - rh - 10, realCol(0.95), 10, 700);
    drawText('真实价值', 104, 150, '#f8fafc', 10, 700);

    // 右侧柱：考核指标 (KPI)
    const kpiCol = phase === 0 ? emerald : gold;
    drawBox(228, barTop, 56, barH, phase >= 1 ? rose(0.9) : muted(0.4), 'rgba(15,23,42,0.8)', 6);
    const kh = Math.max(8, (barH - 6) * kpiVal);
    ctx.beginPath();
    ctx.roundRect(231, barTop + barH - 3 - kh, 50, kh, 4);
    ctx.fillStyle = kpiCol(0.45);
    ctx.fill();
    drawText(`${Math.round(kpiVal * 100)}%`, 256, barTop + barH - kh - 10, kpiCol(0.95), 10, 700);
    drawText('考核指标', 256, 150, '#f8fafc', 10, 700);

    // 中央关系指示
    if (phase === 0) {
      drawText('同步反映', 180, 84, emerald(0.95), 10, 700);
      ctx.strokeStyle = emerald(0.7);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(140, 96);
      ctx.lineTo(220, 96);
      ctx.stroke();
    } else {
      // 红色准星锁定右侧 KPI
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

      // 刷分粒子直接灌入 KPI
      const p = (t * 1.4) % 1;
      drawGlowDot(164 + p * 64, 72 - Math.sin(p * Math.PI) * 18, 3.2, gold(1), 10);
      drawText(phase === 1 ? '捷径刷分 →' : '指标彻底失真!', 180, 92, rose(0.95), 10, 700);
    }

    const captions = [
      '① 指标有效：考核指标最初如实反映真实价值',
      '② 沦为目标：一旦与奖惩强绑定，人开始专门刷指标',
      '③ 古德哈特定律：当衡量标准成为目标，它就不再是好标准',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },
};
