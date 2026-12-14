import type { DisciplineDynamicMap } from './canvasUtils';

export const designDynamic: DisciplineDynamicMap = {
  /** 格式塔完形原则：左“接近性”成组，右“闭合性”卡尼萨错觉方块 */
  'des-gestalt': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot } = dc;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.5);

    // 左侧：接近性（散点聚拢成两组）
    drawText('接近性', 96, 26, phase >= 1 ? rgba(0.95) : muted(0.6), 10, 700);
    const scattered = [
      [48, 52], [86, 48], [134, 58], [62, 92], [110, 84], [142, 114], [54, 128], [102, 126],
    ];
    const grouped = [
      [54, 58], [76, 58], [54, 80], [76, 80],
      [114, 102], [136, 102], [114, 124], [136, 124],
    ];
    const lerp = phase === 0 ? 0 : 1;

    if (phase === 2) {
      drawBox(40, 44, 50, 50, rgba(0.85), rgba(0.12), 8);
      drawBox(100, 88, 50, 50, emerald(0.85), emerald(0.12), 8);
    }

    for (let i = 0; i < 8; i++) {
      const px = scattered[i][0] + (grouped[i][0] - scattered[i][0]) * lerp;
      const py = scattered[i][1] + (grouped[i][1] - scattered[i][1]) * lerp;
      const col = phase === 2 && i >= 4 ? emerald(0.95) : rgba(0.95);
      drawGlowDot(px, py, 4.5, col, phase >= 1 ? 8 : 3);
    }

    // 中央分隔线
    ctx.strokeStyle = muted(0.22);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(176, 32);
    ctx.lineTo(176, 144);
    ctx.stroke();

    // 右侧：闭合性（4个缺口圆旋转对准中心，脑补出发光方块）
    drawText('闭合性', 264, 26, phase >= 1 ? gold(0.95) : muted(0.6), 10, 700);
    const corners = [
      { x: 232, y: 60, targetAngle: 0 },
      { x: 296, y: 60, targetAngle: Math.PI / 2 },
      { x: 296, y: 124, targetAngle: Math.PI },
      { x: 232, y: 124, targetAngle: (Math.PI * 3) / 2 },
    ];

    corners.forEach((c, idx) => {
      const startAng = phase === 0 ? c.targetAngle + 1.4 + idx * 0.7 : c.targetAngle;
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.arc(c.x, c.y, 16, startAng + Math.PI / 2, startAng + Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = gold(phase >= 1 ? 0.85 : 0.4);
      ctx.fill();
    });

    if (phase === 2) {
      // 脑补出来的完整发光方块
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = `rgba(248, 250, 252, ${0.65 + pulse * 0.35})`;
      ctx.fillStyle = `rgba(248, 250, 252, ${0.08 + pulse * 0.08})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.rect(232, 60, 64, 64);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawText('脑补方块', 264, 92, '#f8fafc', 9.5, 700);
    }

    const captions = [
      '① 零散碎片：未排列的点与缺口，起初毫无秩序',
      '② 自动归组：靠近的元素成组，缺口朝向对齐中心',
      '③ 整体大于部分：大脑自动补全并不存在的完整图形',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 视觉层级与动线：扁平混乱 -> 拉开权重 -> 视线沿 ①→②→③ 顺滑直达按钮 */
  'des-visual-hierarchy': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    // 模拟海报/界面卡片
    drawBox(54, 24, 252, 128, muted(0.45), 'rgba(15,23,42,0.85)', 8);

    if (phase === 0) {
      // 无层级：全部一样灰、一样大
      for (let i = 0; i < 4; i++) {
        drawBox(72, 38 + i * 26, 216, 16, muted(0.45), muted(0.15), 4);
      }
      // 迷茫乱转的视线红点
      const wx = 180 + Math.sin(t * 3.1) * 86;
      const wy = 88 + Math.cos(t * 4.3) * 34;
      drawGlowDot(wx, wy, 4.5, gold(0.95), 10);
      drawText('?', wx, wy - 12, gold(0.95), 11, 700);
    } else {
      // 建立清晰的 1-2-3 视觉层级
      // ① 主标题（大而亮）
      drawBox(72, 36, 170, 26, rgba(0.95), rgba(0.24), 5);
      drawText('① 核心主标题', 157, 49, '#f8fafc', 12, 700);

      // ② 辅助信息（小而弱）
      drawBox(72, 72, 130, 14, muted(0.35), muted(0.12), 3);
      drawText('② 次要说明文字', 137, 79, muted(0.75), 9, 500);
      drawBox(72, 92, 104, 12, muted(0.28), muted(0.08), 3);

      // ③ CTA 行动按钮（金色高饱和，落于右下视觉终点）
      drawBox(194, 108, 96, 28, gold(0.95), gold(0.28), 6);
      drawText('③ 立即行动', 242, 122, '#fef08a', 10.5, 700);

      if (phase === 2) {
        // 顺滑 Z 字形视线扫描动线
        const pts = [
          { x: 100, y: 49 },
          { x: 214, y: 49 },
          { x: 120, y: 84 },
          { x: 242, y: 122 },
        ];
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = emerald(0.85);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
        ctx.restore();

        const seg = (t * 1.3) % 3;
        const idx = Math.floor(seg);
        const frac = seg - idx;
        const gx = pts[idx].x + (pts[idx + 1].x - pts[idx].x) * frac;
        const gy = pts[idx].y + (pts[idx + 1].y - pts[idx].y) * frac;
        drawGlowDot(gx, gy, 4.5, emerald(1), 12);
      }
    }

    const captions = [
      '① 缺乏层级：所有元素一样大，视线迷失不知先看哪',
      '② 拉开对比：用字号、明暗与色彩明确主次权重',
      '③ 引导动线：视线沿 ①→②→③ 自然流动，直达行动按钮',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 可供性与意符：诺曼门对比——装拉手却要推 vs 平板推门一推即开 */
  'des-affordance': (dc) => {
    const { ctx, t, phase, gold, rose, emerald, muted, drawText, drawBox, drawArrow } = dc;

    // 左门：错误意符（装了突出拉手，却贴着“推”）
    const leftActive = phase === 0 || phase === 2;
    drawBox(38, 30, 114, 114, leftActive ? rose(0.85) : muted(0.35), 'rgba(15,23,42,0.8)', 6);
    drawText('诺曼门（反例）', 95, 43, rose(0.9), 9.5, 700);
    // 门板 + 突出拉手
    drawBox(62, 54, 66, 76, muted(0.6), 'rgba(30,41,59,0.9)', 4);
    drawBox(76, 62, 38, 16, rose(0.8), rose(0.18), 3);
    drawText('推', 95, 70, '#f8fafc', 10, 700);
    // 突出的大拉手
    ctx.strokeStyle = gold(0.95);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(112, 82, 8, 28, 3);
    ctx.stroke();

    if (phase === 0) {
      const tug = Math.sin(t * 8) * 3;
      drawArrow(142 + tug, 96, 124 + tug, 96, rose(0.95), 2);
      drawText('× 本能去拉', 95, 138, rose(0.95), 9.5, 700);
    } else if (phase === 2) {
      drawText('× 需贴字补救', 95, 138, rose(0.95), 9.5, 700);
    }

    // 右门：正确意符（平板推板，只能推）
    const rightActive = phase >= 1;
    drawBox(208, 30, 114, 114, rightActive ? emerald(0.9) : muted(0.35), 'rgba(15,23,42,0.8)', 6);
    drawText('好设计（正例）', 265, 43, rightActive ? emerald(0.95) : muted(0.6), 9.5, 700);

    // 门板推开微透视
    const openShift = rightActive ? Math.sin(t * 2.5) * 4 + 4 : 0;
    drawBox(232, 54, 66 - openShift, 76, rightActive ? emerald(0.85) : muted(0.5), 'rgba(30,41,59,0.9)', 4);
    // 平整金属推板（无抓手）
    drawBox(274 - openShift, 80, 14, 30, emerald(0.9), emerald(0.28), 2);

    if (phase >= 1) {
      drawArrow(200, 95, 228, 95, emerald(0.95), 2);
      drawText('✓ 一推即开', 265, 138, emerald(0.95), 9.5, 700);
    }

    const captions = [
      '① 意符冲突：装了拉手却要推，违背直觉导致撞门',
      '② 可供性匹配：平坦推板无法抓握，自然引导去推',
      '③ 好设计无需说明：造型本身就是最好的使用指南',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 景深与焦段压缩：小光圈全景清晰 -> 大光圈光锥变宽，背景化为柔和虚化光斑 */
  'des-depth-focal': (dc) => {
    const { ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawGlowDot } = dc;

    // 左侧光路示意（x: 24..168）
    drawBox(24, 28, 144, 120, muted(0.4), 'rgba(15,23,42,0.75)', 8);
    drawText(phase === 0 ? '小光圈 f/16' : '大光圈 f/1.4', 96, 40, phase === 0 ? rgba(0.95) : gold(0.95), 10, 700);

    // 镜头光圈孔径
    const apertureR = phase === 0 ? 7 : 22;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(42, 54);
    ctx.lineTo(42, 88 - apertureR);
    ctx.moveTo(42, 88 + apertureR);
    ctx.lineTo(42, 126);
    ctx.stroke();

    // 光锥汇聚到主体（x=110），再发散到背景（x=152）
    ctx.beginPath();
    ctx.moveTo(42, 88 - apertureR);
    ctx.lineTo(110, 88);
    ctx.lineTo(152, 88 + apertureR * 0.72);
    ctx.lineTo(152, 88 - apertureR * 0.72);
    ctx.lineTo(110, 88);
    ctx.lineTo(42, 88 + apertureR);
    ctx.closePath();
    ctx.fillStyle = phase === 0 ? rgba(0.18) : gold(0.2);
    ctx.fill();
    ctx.strokeStyle = phase === 0 ? rgba(0.8) : gold(0.85);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 主体焦平面标记
    drawGlowDot(110, 88, 4.5, emerald(1), 8);
    drawText('焦平面', 110, 136, emerald(0.9), 9, 600);
    drawText('背景', 150, 136, muted(0.75), 9, 500);

    // 右侧取景框实拍效果（x: 184..336）
    drawBox(184, 28, 152, 120, phase === 2 ? emerald(0.85) : rgba(0.5), 'rgba(15,23,42,0.9)', 8);
    drawText('取景器成像', 260, 40, '#e2e8f0', 10, 700);

    // 背景元素（f/16 时锐利小圆；f/1.4 时柔和散景大光斑）
    const bokehSpots = [
      { x: 210, y: 74, col: rgba },
      { x: 308, y: 70, col: gold },
      { x: 224, y: 118, col: gold },
      { x: 302, y: 116, col: rgba },
    ];
    const blurAmt = phase === 0 ? 0 : phase === 1 ? 0.55 : 1;
    bokehSpots.forEach((b, idx) => {
      const drift = Math.sin(t * 2 + idx) * 1.5;
      const r = 6 + blurAmt * 12;
      ctx.beginPath();
      ctx.arc(b.x + drift, b.y, r, 0, Math.PI * 2);
      ctx.fillStyle = b.col(0.32 - blurAmt * 0.16);
      ctx.fill();
      if (blurAmt < 0.3) {
        ctx.strokeStyle = b.col(0.9);
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    });

    // 中央主体人物（始终锐利聚焦）
    ctx.beginPath();
    ctx.arc(260, 82, 11, 0, Math.PI * 2);
    ctx.fillStyle = emerald(0.35);
    ctx.fill();
    ctx.strokeStyle = emerald(1);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(260, 114, 18, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    drawText(phase === 2 ? '主体锐利突出' : '主体合焦', 260, 136, emerald(0.95), 9.5, 700);

    const captions = [
      '① 小光圈 f/16：景深很长，主体与背景全都清晰',
      '② 大光圈 f/1.4：光锥变宽，仅焦平面精准合焦',
      '③ 浅景深虚化：背景化为柔和光斑，视线瞬间锁定主角',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 光影明暗塑造：扁平圆在定向光源下浮现高光、明暗交界线与投影，立出 3D 体积 */
  'des-chiaroscuro': (dc) => {
    const { ctx, t, phase, gold, muted, drawText, drawGlowDot } = dc;

    const cx = 180;
    const cy = 92;
    const r = 40;

    // 地面参考线
    ctx.strokeStyle = muted(0.25);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(48, 136);
    ctx.lineTo(312, 136);
    ctx.stroke();

    if (phase === 0) {
      // 无光影平涂圆
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#475569';
      ctx.fill();
      ctx.strokeStyle = muted(0.6);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      drawText('2D 平涂色块', cx, 36, muted(0.85), 10.5, 700);
    } else {
      // 光源沿上方弧线缓慢移动
      const lightAng = phase === 1 ? -Math.PI * 0.78 + Math.sin(t * 1.4) * 0.18 : -Math.PI * 0.72 + Math.sin(t * 1.6) * 0.25;
      const lx = cx + Math.cos(lightAng) * 110;
      const ly = cy + Math.sin(lightAng) * 70;

      // 投影（位于光源反方向地面）
      const shadowOffsetX = -Math.cos(lightAng) * 32;
      ctx.beginPath();
      ctx.ellipse(cx + shadowOffsetX, 134, 42, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.fill();

      // 球体三维径向渐变（高光 -> 灰面 -> 明暗交界线 -> 暗部反光）
      const hx = cx + Math.cos(lightAng) * 18;
      const hy = cy + Math.sin(lightAng) * 18;
      const grad = ctx.createRadialGradient(hx, hy, 4, cx, cy, r * 1.15);
      grad.addColorStop(0, '#fef9c3');
      grad.addColorStop(0.28, '#94a3b8');
      grad.addColorStop(0.68, '#1e293b');
      grad.addColorStop(0.9, '#0f172a');
      grad.addColorStop(1, '#334155'); // 边缘反光

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // 光源图标与光线
      drawGlowDot(lx, ly, 7, gold(1), 16);
      drawText('光源', lx, ly - 14, gold(0.95), 9.5, 700);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = gold(0.45);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(hx, hy);
      ctx.stroke();
      ctx.restore();

      if (phase === 2) {
        drawText('← 高光', cx + 56, cy - 22, gold(0.95), 9.5, 600);
        drawText('← 明暗交界线', cx + 78, cy + 6, '#e2e8f0', 9.5, 600);
        drawText('← 投影', cx + shadowOffsetX + 60, 134, muted(0.9), 9.5, 600);
      }
    }

    const captions = [
      '① 无光影：均匀平涂的圆形，看起来只是扁平纸片',
      '② 引入定向光：亮部、暗部与地面投影随之浮现',
      '③ 明暗塑形：高光、交界线与投影让平面立出三维体积',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },

  /** 蒙太奇剪辑与库里肖夫效应：同一张面无表情的脸 + 不同画面 = 观众脑补出不同情绪 */
  'des-montage-kuleshov': (dc) => {
    const { ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox } = dc;

    // 胶片齿孔装饰条
    ctx.fillStyle = muted(0.18);
    for (let x = 28; x <= 328; x += 20) {
      ctx.fillRect(x, 22, 10, 5);
      ctx.fillRect(x, 146, 10, 5);
    }

    // 镜1：永远一成不变的“面无表情的脸”
    drawBox(28, 36, 86, 98, rgba(0.75), 'rgba(15,23,42,0.88)', 6);
    drawText('镜头 1（不变）', 71, 48, rgba(0.9), 9, 600);
    ctx.beginPath();
    ctx.arc(71, 86, 20, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(148,163,184,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // 毫无波澜的双眼与水平一字嘴
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(64, 82, 2, 0, Math.PI * 2);
    ctx.arc(78, 82, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(64, 94);
    ctx.lineTo(78, 94);
    ctx.stroke();
    drawText('面无表情', 71, 122, muted(0.85), 9.5, 600);

    // 加号
    drawText('+', 127, 86, '#f8fafc', 16, 700);

    // 镜2：随阶段切换的情境镜头（热汤 / 棺木 / 孩童）
    const sceneColors = [gold, rose, emerald];
    const col = sceneColors[phase];
    drawBox(140, 36, 86, 98, col(0.9), col(0.12), 6);
    drawText('镜头 2（切换）', 183, 48, col(0.95), 9, 600);

    if (phase === 0) {
      // 热汤碗 + 袅袅热气
      ctx.beginPath();
      ctx.arc(183, 92, 18, 0, Math.PI);
      ctx.fillStyle = gold(0.35);
      ctx.fill();
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      const steam = Math.sin(t * 4) * 2;
      ctx.beginPath();
      ctx.moveTo(176, 84);
      ctx.quadraticCurveTo(173 + steam, 74, 177, 66);
      ctx.moveTo(190, 84);
      ctx.quadraticCurveTo(193 - steam, 74, 189, 66);
      ctx.stroke();
      drawText('一碗热汤', 183, 122, gold(0.95), 9.5, 700);
    } else if (phase === 1) {
      // 肃穆棺木轮廓
      ctx.beginPath();
      ctx.moveTo(173, 66);
      ctx.lineTo(193, 66);
      ctx.lineTo(199, 82);
      ctx.lineTo(191, 108);
      ctx.lineTo(175, 108);
      ctx.lineTo(167, 82);
      ctx.closePath();
      ctx.fillStyle = rose(0.26);
      ctx.fill();
      ctx.strokeStyle = rose(0.9);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      drawText('肃穆棺木', 183, 122, rose(0.95), 9.5, 700);
    } else {
      // 笑脸孩童
      ctx.beginPath();
      ctx.arc(183, 86, 16, 0, Math.PI * 2);
      ctx.fillStyle = emerald(0.24);
      ctx.fill();
      ctx.strokeStyle = emerald(0.95);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(183, 88, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      drawText('玩耍孩童', 183, 122, emerald(0.95), 9.5, 700);
    }

    // 等号
    drawText('=', 239, 86, '#f8fafc', 16, 700);

    // 观众脑补结果
    const emotions = ['饥饿', '悲伤', '慈爱'];
    drawBox(252, 48, 80, 74, col(0.95), col(0.22), 8);
    drawText('观众读出', 292, 66, muted(0.9), 9, 600);
    drawText(emotions[phase], 292, 92, '#f8fafc', 16, 700);

    const captions = [
      '① 同一张无表情脸 + 热汤 → 观众瞬间读出“饥饿”',
      '② 同一张无表情脸 + 棺木 → 观众瞬间读出“悲伤”',
      '③ 同一张无表情脸 + 孩童 → 观众读出“慈爱”：意义生于并置',
    ];
    drawText(captions[phase], 180, 172, muted(0.95), 11, 600);
  },
};
