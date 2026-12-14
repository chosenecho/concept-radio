import type { DisciplineDynamicMap } from './canvasUtils';

export const philosophyDynamic: DisciplineDynamicMap = {
  /** 现象与本质：同一圆柱在两个正交光源下投出“圆”与“方”两种表象 */
  'phenomenon-essence': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);

    // 左侧投影屏（圆形表象）
    drawBox(24, 34, 72, 92, phase === 0 ? rgba(0.9) : rgba(0.45), 'rgba(15,23,42,0.75)', 6);
    drawText('表象 A', 60, 46, rgba(0.9), 10, 600);
    ctx.beginPath();
    ctx.arc(60, 84, 22, 0, Math.PI * 2);
    ctx.fillStyle = rgba(phase === 0 ? 0.35 + pulse * 0.15 : 0.22);
    ctx.fill();
    ctx.strokeStyle = rgba(0.9);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    drawText('圆形', 60, 116, '#e2e8f0', 10, 600);

    // 右侧投影屏（矩形表象）
    drawBox(264, 34, 72, 92, phase === 0 ? rose(0.9) : rose(0.45), 'rgba(15,23,42,0.75)', 6);
    drawText('表象 B', 300, 46, rose(0.9), 10, 600);
    ctx.fillStyle = rose(phase === 0 ? 0.35 + pulse * 0.15 : 0.22);
    ctx.strokeStyle = rose(0.9);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.rect(282, 62, 36, 44);
    ctx.fill();
    ctx.stroke();
    drawText('方形', 300, 116, '#e2e8f0', 10, 600);

    // 投影光线（phase 1 & 2 清晰连线）
    if (phase >= 1) {
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = rgba(0.55);
      ctx.lineWidth = 1.2;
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
      ctx.restore();

      // 光子沿投影线流动
      const prog = (t * 0.9) % 1;
      drawGlowDot(156 - prog * 74, 84, 2.5, rgba(0.95), 8);
      drawGlowDot(204 + prog * 78, 84, 2.5, rose(0.95), 8);
    }

    // 中央本体：圆柱体
    const cx = 180;
    const cy = 84;
    if (phase === 0) {
      drawBox(146, 48, 68, 72, muted(0.45), 'rgba(30,41,59,0.55)', 10);
      drawText('?', cx, cy - 2, muted(0.85), 24, 700);
      drawText('未见本体', cx, cy + 22, muted(0.75), 9, 500);
    } else {
      const glowAlpha = phase === 2 ? 0.35 + pulse * 0.2 : 0.22;
      const tilt = Math.sin(t * 2) * 3;
      // 圆柱主体
      ctx.save();
      ctx.fillStyle = gold(glowAlpha);
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 20, 22, 8 + tilt * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 22, cy - 20);
      ctx.lineTo(cx - 22, cy + 20);
      ctx.ellipse(cx, cy + 20, 22, 8 + tilt * 0.25, 0, Math.PI, 0, true);
      ctx.lineTo(cx + 22, cy - 20);
      ctx.fillStyle = gold(glowAlpha * 0.7);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawText('本质：圆柱', cx, 134, gold(0.95), 11, 700);
      if (phase === 2) {
        drawText('一物两象 · 统一解释', cx, 32, emerald(0.95), 10, 700);
      }
    }

    const captions = [
      '① 表象矛盾：同一物体，侧面看是圆，正面看是方',
      '② 穿透表象：不同视角的投影，源自同一内核',
      '③ 本质统一：抓住圆柱本体，同时解释圆与方',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 理智直观：串行逐字推理 vs 并行全景瞬间点亮 */
  'intellectual-intuition': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.5);

    // 左侧：概念推理（串行慢步）
    drawBox(22, 24, 146, 126, phase === 0 ? rgba(0.85) : muted(0.4), 'rgba(15,23,42,0.75)', 8);
    drawText('概念推理（串行）', 95, 38, rgba(0.95), 10, 700);

    const steps = ['前提', '定义', '演绎', '结论'];
    const activeIdx = Math.floor(t * 1.4) % steps.length;
    steps.forEach((label, i) => {
      const y = 55 + i * 23;
      const isLit = i === activeIdx;
      const isDone = i < activeIdx;
      drawBox(
        48,
        y,
        94,
        16,
        isLit ? rgba(1) : isDone ? rgba(0.5) : muted(0.3),
        isLit ? rgba(0.28) : 'rgba(15,23,42,0.6)',
        4
      );
      drawText(label, 95, y + 8, isLit ? '#f8fafc' : muted(0.75), 9.5, isLit ? 700 : 500);
      if (i < steps.length - 1) {
        drawArrow(95, y + 16, 95, y + 22, isDone ? rgba(0.8) : muted(0.35), 1.2);
      }
    });

    // 中间对比标识
    drawText('VS', 180, 86, muted(0.7), 11, 700);

    // 右侧：理智直观（并行全图）
    const rightActive = phase >= 1;
    drawBox(192, 24, 146, 126, rightActive ? gold(0.9) : muted(0.35), 'rgba(15,23,42,0.75)', 8);
    drawText('理智直观（并行）', 265, 38, rightActive ? gold(0.95) : muted(0.6), 10, 700);

    const nodes = [
      { x: 265, y: 88 },
      { x: 265, y: 56 },
      { x: 297, y: 74 },
      { x: 293, y: 112 },
      { x: 237, y: 112 },
      { x: 233, y: 74 },
    ];

    // 全部连线瞬间同时亮起
    const netAlpha = rightActive ? (phase === 2 ? 0.75 + pulse * 0.25 : 0.65 + pulse * 0.2) : 0.15;
    ctx.strokeStyle = rightActive ? gold(netAlpha * 0.65) : muted(0.2);
    ctx.lineWidth = 1.3;
    for (let i = 1; i < nodes.length; i++) {
      ctx.beginPath();
      ctx.moveTo(nodes[0].x, nodes[0].y);
      ctx.lineTo(nodes[i].x, nodes[i].y);
      ctx.stroke();

      const next = i === nodes.length - 1 ? 1 : i + 1;
      ctx.beginPath();
      ctx.moveTo(nodes[i].x, nodes[i].y);
      ctx.lineTo(nodes[next].x, nodes[next].y);
      ctx.stroke();
    }

    if (rightActive) {
      // 全景冲击波光环
      const ringR = 14 + ((t * 28) % 34);
      const ringA = Math.max(0, 1 - (ringR - 14) / 34) * 0.45;
      ctx.beginPath();
      ctx.arc(265, 88, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = gold(ringA);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    nodes.forEach((n, idx) => {
      if (rightActive) {
        drawGlowDot(n.x, n.y, idx === 0 ? 5.5 : 3.8, idx === 0 ? emerald(0.95) : gold(0.95), 10);
      } else {
        drawGlowDot(n.x, n.y, 3, muted(0.35), 0);
      }
    });

    if (phase === 2) {
      drawText('一眼把握全景', 265, 138, emerald(0.95), 10, 700);
    }

    const captions = [
      '① 概念推理：像读长文一样逐字串行推导',
      '② 理智直观：一瞬间并行照亮整体结构',
      '③ 串行 vs 并行：推理慢而稳，直观洞见一眼通透',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 辩证法（正·反·合）：正题与反题碰撞扬弃，跃迁至更高阶合题 */
  dialectics: (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;
    const wave = Math.sin(t * 4);

    // 底层与高层台阶线
    ctx.strokeStyle = muted(0.28);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(30, 144);
    ctx.lineTo(330, 144);
    ctx.stroke();

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = phase === 2 ? gold(0.45) : muted(0.18);
    ctx.beginPath();
    ctx.moveTo(95, 76);
    ctx.lineTo(265, 76);
    ctx.stroke();
    ctx.setLineDash([]);

    if (phase === 0) {
      // 正题站稳，反题逼近
      const shift = Math.min(1, (t % 2.4) / 1.8);
      drawBox(54, 108, 78, 34, rgba(0.95), rgba(0.2), 6);
      drawText('正题', 93, 121, '#f8fafc', 11, 700);
      drawText('旧方案', 93, 134, rgba(0.9), 9, 500);

      const antiX = 250 - shift * 44;
      drawBox(antiX, 108, 78, 34, rose(0.95), rose(0.2), 6);
      drawText('反题', antiX + 39, 121, '#f8fafc', 11, 700);
      drawText('反例/矛盾', antiX + 39, 134, rose(0.9), 9, 500);

      drawArrow(antiX - 4, 125, 138, 125, rose(0.85), 1.6);
    } else if (phase === 1) {
      // 剧烈碰撞 + 火花
      const shake = wave * 2.5;
      drawBox(100 + shake, 108, 76, 34, rgba(0.9), rgba(0.24), 6);
      drawText('正题', 138 + shake, 125, '#f8fafc', 11, 700);

      drawBox(184 - shake, 108, 76, 34, rose(0.9), rose(0.24), 6);
      drawText('反题', 222 - shake, 125, '#f8fafc', 11, 700);

      // 碰撞中心火花
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3 + t * 2.5;
        const dist = 8 + ((t * 24 + i * 5) % 18);
        drawGlowDot(180 + Math.cos(ang) * dist, 125 + Math.sin(ang) * dist * 0.7, 2.3, gold(0.95), 8);
      }
      drawText('冲突 · 扬弃缺陷', 180, 88, gold(0.95), 10.5, 700);
    } else {
      // 螺旋跃迁至高层合题
      drawBox(56, 114, 62, 26, rgba(0.35), 'rgba(15,23,42,0.5)', 5);
      drawText('旧正题', 87, 127, muted(0.65), 9.5, 500);

      drawBox(242, 114, 62, 26, rose(0.35), 'rgba(15,23,42,0.5)', 5);
      drawText('旧反题', 273, 127, muted(0.65), 9.5, 500);

      // 汇聚上升箭头
      drawArrow(102, 112, 152, 74, rgba(0.8), 1.6);
      drawArrow(258, 112, 208, 74, rose(0.8), 1.6);

      const lift = Math.sin(t * 3) * 2;
      drawBox(122, 34 + lift, 116, 40, gold(0.95), gold(0.22), 8);
      drawText('合题（更高统一）', 180, 49 + lift, '#fef08a', 11, 700);
      drawText('保留精华 · 化解矛盾', 180, 64 + lift, emerald(0.95), 9, 600);
      drawGlowDot(180, 34 + lift, 3.2, gold(1), 12);
    }

    const captions = [
      '① 正题确立，但内部矛盾与反例开始逼近',
      '② 正反碰撞：暴露旧缺陷，激烈交锋并扬弃',
      '③ 螺旋上升：保留精华化解矛盾，跃迁至更高合题',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 诠释学循环：局部词句与整体语境双向循环照亮，理解层层加深 */
  'hermeneutic-circle': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot } = dc;
    const clarity = phase === 0 ? 0.45 : phase === 1 ? 0.72 : 1;

    // 左侧：局部（单个词句）
    drawBox(30, 56, 98, 66, rgba(0.4 + clarity * 0.55), rgba(0.1 + clarity * 0.14), 8);
    drawText('局部', 79, 74, rgba(0.95), 12, 700);
    drawText(phase === 0 ? '孤立词句 (?)' : phase === 1 ? '语境重释' : '豁然贯通', 79, 94, '#f8fafc', 10, 600);
    drawText('细节 / 片段', 79, 110, muted(0.8), 9, 500);

    // 右侧：整体（全文语境）
    drawBox(232, 56, 98, 66, gold(0.35 + clarity * 0.6), gold(0.08 + clarity * 0.16), 8);
    drawText('整体', 281, 74, gold(0.95), 12, 700);
    drawText(phase === 0 ? '拼出轮廓' : phase === 1 ? '反哺细节' : '完整图景', 281, 94, '#f8fafc', 10, 600);
    drawText('语境 / 全文', 281, 110, muted(0.8), 9, 500);

    // 上弧线：局部 -> 整体
    ctx.beginPath();
    ctx.moveTo(128, 68);
    ctx.quadraticCurveTo(180, 26, 232, 68);
    ctx.strokeStyle = phase === 0 || phase === 2 ? rgba(0.9) : muted(0.35);
    ctx.lineWidth = phase === 0 || phase === 2 ? 2.2 : 1.3;
    ctx.stroke();
    drawText('局部拼出整体 →', 180, 34, phase === 0 || phase === 2 ? rgba(0.95) : muted(0.6), 9.5, 600);

    // 下弧线：整体 -> 局部
    ctx.beginPath();
    ctx.moveTo(232, 110);
    ctx.quadraticCurveTo(180, 152, 128, 110);
    ctx.strokeStyle = phase >= 1 ? gold(0.9) : muted(0.3);
    ctx.lineWidth = phase >= 1 ? 2.2 : 1.3;
    ctx.stroke();
    drawText('← 整体照亮局部', 180, 144, phase >= 1 ? gold(0.95) : muted(0.55), 9.5, 600);

    // 沿二次贝塞尔曲线奔跑的光点
    const quadPt = (p0x: number, p0y: number, cx: number, cy: number, p2x: number, p2y: number, u: number) => {
      const inv = 1 - u;
      return {
        x: inv * inv * p0x + 2 * inv * u * cx + u * u * p2x,
        y: inv * inv * p0y + 2 * inv * u * cy + u * u * p2y,
      };
    };

    const uTop = (t * (phase === 2 ? 0.95 : 0.65)) % 1;
    if (phase === 0 || phase === 2) {
      const p = quadPt(128, 68, 180, 26, 232, 68, uTop);
      drawGlowDot(p.x, p.y, 4, rgba(1), 12);
    }
    if (phase >= 1) {
      const uBot = (t * (phase === 2 ? 0.95 : 0.65) + 0.5) % 1;
      const p = quadPt(232, 110, 180, 152, 128, 110, uBot);
      drawGlowDot(p.x, p.y, 4, gold(1), 12);
    }

    // 中央理解深度指示器
    const depthR = phase === 0 ? 11 : phase === 1 ? 15 : 19 + Math.sin(t * 4) * 1.5;
    ctx.beginPath();
    ctx.arc(180, 89, depthR, 0, Math.PI * 2);
    ctx.fillStyle = emerald(0.14 + clarity * 0.14);
    ctx.fill();
    ctx.strokeStyle = emerald(0.8);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    drawText(`理解 ${phase === 0 ? '35%' : phase === 1 ? '70%' : '100%'}`, 180, 89, emerald(0.95), 9, 700);

    const captions = [
      '① 从局部读整体：由单个词句拼出全文轮廓',
      '② 以整体解局部：结合语境重新看懂字面深意',
      '③ 螺旋深化：局部与整体互相照亮，理解层层升级',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 异化：人创造工具/系统，系统膨胀反过来束缚并支配人 */
  alienation: (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow } = dc;

    // 绘制简化齿轮函数
    const drawGear = (gx: number, gy: number, r: number, rot: number, color: string, fill: string) => {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(rot);
      ctx.beginPath();
      const teeth = 8;
      for (let i = 0; i < teeth * 2; i++) {
        const ang = (i * Math.PI) / teeth;
        const rad = i % 2 === 0 ? r : r * 0.78;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    // 绘制简笔人物
    const drawHuman = (hx: number, hy: number, color: string, trapped: boolean) => {
      if (trapped) {
        drawBox(hx - 24, hy - 34, 48, 68, rose(0.85), rose(0.1), 5);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, hy - 18, 8, 0, Math.PI * 2);
      ctx.stroke();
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
      // 人主导创造小齿轮
      drawHuman(88, 84, emerald(0.95), false);
      drawText('人（创造者）', 88, 130, emerald(0.95), 10, 700);
      drawArrow(116, 84, 212, 84, emerald(0.9), 2);
      drawText('自主打造 →', 164, 70, emerald(0.9), 10, 600);

      drawGear(254, 84, 22, t * 1.4, rgba(0.95), rgba(0.22));
      drawText('工具 / 产物', 254, 126, rgba(0.95), 10, 600);
    } else if (phase === 1) {
      // 产物膨胀变红，反向施压
      drawHuman(84, 84, gold(0.9), false);
      drawText('人', 84, 130, gold(0.9), 10, 700);

      drawArrow(196, 84, 114, 84, rose(0.95), 2.2);
      drawText('← 反向支配', 156, 68, rose(0.95), 10, 700);

      drawGear(252, 84, 38, -t * 2.2, rose(0.95), rose(0.24));
      drawText('失控的庞大系统', 252, 136, rose(0.95), 10, 700);
    } else {
      // 主客倒置：人被框进工位随机器节拍机械摆动
      const mechShift = Math.sin(t * 5) * 4;
      drawHuman(84 + mechShift, 84, muted(0.85), true);
      drawText('沦为“螺丝钉”', 84, 134, rose(0.9), 10, 700);

      // 传动链条控制人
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

      drawGear(254, 84, 42, -t * 2.8, rose(0.95), rose(0.26));
      drawText('主宰者（造物）', 254, 140, rose(0.95), 10, 700);
    }

    const captions = [
      '① 初始创造：人按自身意志打造工具与产物',
      '② 产物反噬：系统膨胀脱离掌控，反向支配人',
      '③ 主客倒置：人沦为自己造物的附庸，丧失主体性',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 范式转移：旧范式积累反常直至崩裂，新范式无缝收编所有反常 */
  'paradigm-shift': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    if (phase === 0) {
      // 旧范式：规整蓝点 + 2个格格不入的红点反常
      drawBox(80, 32, 200, 110, rgba(0.85), 'rgba(15,23,42,0.78)', 8);
      drawText('旧范式（常规科学）', 180, 46, rgba(0.95), 10.5, 700);

      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          drawGlowDot(114 + c * 44, 76 + r * 36, 4.5, rgba(0.9), 6);
        }
      }
      // 两个反常红点在边缘跳动
      const jitter = Math.sin(t * 6) * 2;
      drawGlowDot(256 + jitter, 64, 5, rose(0.95), 10);
      drawGlowDot(104 - jitter, 126, 5, rose(0.95), 10);
      drawText('偶发反常', 298, 64, rose(0.9), 9.5, 600);
    } else if (phase === 1) {
      // 危机：反常暴增，旧框架抖动开裂
      const shake = Math.sin(t * 22) * 2.2;
      drawBox(80 + shake, 32, 200, 110, rose(0.9), rose(0.1), 8);
      drawText('范式危机（补丁失效）', 180 + shake, 46, rose(0.95), 10.5, 700);

      // 裂纹线
      ctx.strokeStyle = rose(0.85);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(145 + shake, 32);
      ctx.lineTo(162 + shake, 74);
      ctx.lineTo(148 + shake, 102);
      ctx.lineTo(175 + shake, 142);
      ctx.moveTo(220 + shake, 32);
      ctx.lineTo(205 + shake, 86);
      ctx.lineTo(226 + shake, 142);
      ctx.stroke();

      const anomalies = [
        [110, 74], [148, 86], [190, 68], [234, 80], [254, 116], [126, 120], [186, 122],
      ];
      anomalies.forEach(([ax, ay], idx) => {
        const jx = Math.sin(t * 8 + idx) * 2.5;
        drawGlowDot(ax + jx, ay, 4.8, rose(0.95), 10);
      });
    } else {
      // 新范式：旧框退隐左侧，新金色/绿色广域框架吸收全部点位
      drawBox(24, 54, 72, 66, muted(0.35), 'rgba(15,23,42,0.45)', 6);
      drawText('旧范式', 60, 82, muted(0.6), 9.5, 600);
      drawText('淘汰', 60, 98, muted(0.45), 9, 500);

      drawBox(118, 28, 218, 116, emerald(0.95), emerald(0.1), 10);
      drawText('新范式（底层重构）', 227, 44, emerald(0.95), 11, 700);

      // 所有原本红点与蓝点齐整落在新轨道上
      ctx.strokeStyle = emerald(0.28);
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(134, 68 + i * 28);
        ctx.lineTo(320, 68 + i * 28);
        ctx.stroke();
      }
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          const isFormerAnomaly = (r + c) % 2 === 1;
          drawGlowDot(152 + c * 50, 68 + r * 28, 4.5, isFormerAnomaly ? gold(0.95) : emerald(0.95), 8);
        }
      }
    }

    const captions = [
      '① 常规期：旧范式解释多数现象，偶发反常靠打补丁',
      '② 范式危机：反常不断累积，旧理论框架开始崩裂',
      '③ 科学革命：新范式重构规则，昔日反常化为常态',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },
};
