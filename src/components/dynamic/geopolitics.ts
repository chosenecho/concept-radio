import type { DisciplineDynamicMap } from './canvasUtils';

export const geopoliticsDynamic: DisciplineDynamicMap = {
  'geo-chokepoint': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, poly, bar, caption, pick }) => {
    bar(22, 24, 316, 124, rgba(0.08));
    poly([[118, 24], [242, 24], [206, 68], [154, 68]], muted(0.75), 1.4, 'rgba(30,41,59,0.95)', true);
    poly([[132, 130], [228, 130], [206, 98], [154, 98]], muted(0.75), 1.4, 'rgba(30,41,59,0.95)', true);
    drawText('咽喉海峡', 180, 46, gold(0.95), 9.5, 700);
    drawText('产油/制造区', 64, 42, rgba(0.92), 9, 600);
    drawText('全球消费市场', 292, 42, phase === 1 ? rose(0.9) : emerald(0.92), 9, 600);

    if (phase === 0) {
      line(32, 83, 328, 83, rgba(0.45), 2);
      for (let i = 0; i < 6; i++) drawGlowDot(32 + ((t * 0.35 + i / 6) % 1) * 296, 83, 4, emerald(1));
      drawText('全球能源与货轮高速通行 →', 180, 140, emerald(0.95), 9, 600);
    } else if (phase === 1) {
      line(180, 68, 180, 98, rose(0.98), 3.2);
      drawText('✕ 封锁', 180, 114, rose(0.98), 9.5, 700);
      for (let i = 0; i < 6; i++) drawGlowDot(64 + i * 16 + Math.sin(t * 4 + i) * 2, 83 + (i % 2 === 0 ? -5 : 5), 3.8, gold(1));
      drawText('货轮积压', 96, 108, gold(0.95), 9, 700);
      drawBox(242, 70, 86, 26, rose(0.9), 'rgba(244,63,94,0.16)', 6);
      drawText('下游能源断供!', 285, 83, rose(0.98), 9, 700);
    } else {
      line(180, 68, 180, 98, rose(0.95), 3);
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(42, 84);
      ctx.quadraticCurveTo(180, 166, 318, 84);
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 4; i++) {
        const s = (t * 0.3 + i / 4) % 1;
        drawGlowDot((1 - s) * (1 - s) * 42 + 2 * (1 - s) * s * 180 + s * s * 318, (1 - s) * (1 - s) * 84 + 2 * (1 - s) * s * 166 + s * s * 84, 3.8, gold(1));
      }
      drawText('被迫绕行 · 航程与运价暴涨', 180, 146, gold(0.98), 9.5, 700);
    }
    caption(pick('全球能源与贸易航线高度汇聚于狭窄的咽喉海峡', '一旦要道受阻或被封锁，上游船只瞬间积压、下游断供', '被迫长途绕行导致运价与通胀飙升，极小地理撬动全局'), '#e2e8f0', 172);
  },

  'geo-balance-of-power': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, poly, caption, pick }) => {
    const cx = 180;
    const fy = 128;
    const tilt = phase === 1 ? -0.22 + Math.sin(t * 3) * 0.015 : Math.sin(t * 2) * 0.02;
    const lx = cx - Math.cos(tilt) * 98;
    const ly = fy - 18 - Math.sin(tilt) * 98;
    const rx = cx + Math.cos(tilt) * 98;
    const ry = fy - 18 + Math.sin(tilt) * 98;

    poly([[cx, fy - 18], [cx - 15, fy + 10], [cx + 15, fy + 10]], muted(0.8), 1.4, muted(0.35), true);
    line(lx, ly, rx, ry, phase === 1 ? rose(0.92) : emerald(0.92), 2.8);
    drawGlowDot(cx, fy - 18, 4.5, phase === 1 ? rose(1) : emerald(1));

    const sz = phase === 0 ? 46 : 74;
    drawBox(lx - sz / 2, ly - sz - 4, sz, sz, phase === 0 ? rgba(0.9) : rose(0.95), phase === 0 ? 'rgba(56,189,248,0.16)' : 'rgba(244,63,94,0.22)', 7);
    drawText(phase === 0 ? '强国 A' : '扩张强权 A', lx, ly - sz / 2 - 4, '#f1f5f9', phase === 0 ? 9.5 : 10, 700);

    if (phase < 2) {
      drawBox(rx - 24, ry - 50, 48, 46, emerald(0.85), 'rgba(52,211,153,0.14)', 7);
      drawText('邻国 B', rx, ry - 27, '#f1f5f9', 9.5, 700);
    } else {
      drawBox(rx - 44, ry - 40, 40, 36, emerald(0.9), 'rgba(52,211,153,0.18)', 6);
      drawText('国 B', rx - 24, ry - 22, '#f1f5f9', 9, 700);
      drawBox(rx + 2, ry - 40, 40, 36, gold(0.9), 'rgba(251,191,36,0.18)', 6);
      drawText('国 C', rx + 22, ry - 22, '#f1f5f9', 9, 700);
      drawBox(rx - 21, ry - 78, 42, 34, rgba(0.92), 'rgba(56,189,248,0.18)', 6);
      drawText('国 D', rx, ry - 61, '#f1f5f9', 9, 700);
    }
    const col = phase === 1 ? rose(0.95) : emerald(0.95);
    drawBox(102, 20, 156, 24, col, 'rgba(15,23,42,0.9)', 12);
    drawText(pick('初始均势：势均力敌', '单极扩张：均势失衡!', '合纵结盟：重回均势 ✓'), cx, 32, col, 9.5, 700);
    caption(pick('各主要力量体量相当，国际体系维持动态平衡', '某一强权急速扩张打破均势，引发周边普遍不安', '其余国家自动结盟对冲，重新把天平拉回均势'), '#e2e8f0', 172);
  },

  'geo-security-dilemma': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, caption, pick }) => {
    const levels = pick(1, 2, 4);
    drawText('甲国军备', 70, 148, rgba(0.95), 9.5, 700);
    drawText('乙国军备', 290, 148, gold(0.95), 9.5, 700);
    for (let i = 0; i < levels; i++) {
      const y = 136 - (i + 1) * 22;
      const col = i >= 2 ? rose(0.9) : i === 1 ? gold(0.88) : emerald(0.85);
      drawBox(43, y + 2, 54, 18, col, 'rgba(15,23,42,0.9)', 4);
      drawText(i === 0 ? '防御盾' : `扩军+${i}`, 70, y + 11, col, 8.5, 700);
      if (phase > 0) {
        drawBox(263, y + 2, 54, 18, col, 'rgba(15,23,42,0.9)', 4);
        drawText(i === 0 ? '反制' : `加码+${i}`, 290, y + 11, col, 8.5, 700);
      }
    }
    if (phase === 0) {
      drawBox(263, 116, 54, 18, muted(0.55), 'rgba(15,23,42,0.7)', 4);
      drawText('观望中', 290, 125, muted(0.8), 8.5, 600);
      drawText('甲：仅作自卫防御', 180, 68, emerald(0.95), 10, 700);
    } else if (phase === 1) {
      drawArrow(102, 114, 256, 102, gold(0.92), 1.8);
      drawText('乙误判为进攻威胁 →', 180, 92, gold(0.98), 9, 700);
      drawArrow(256, 84, 102, 74, rose(0.92), 1.8);
      drawText('← 乙加倍扩军回应', 180, 64, rose(0.95), 9, 700);
    } else {
      for (let i = 0; i < 3; i++) {
        const y1 = 140 - (i + 1) * 22;
        if (i % 2 === 0) drawArrow(102, y1, 256, y1 - 14, rose(0.85), 1.6);
        else drawArrow(256, y1, 102, y1 - 14, rose(0.85), 1.6);
      }
      const p = (t * 0.85) % 1;
      drawGlowDot(180 + Math.sin(p * Math.PI * 4) * 56, 116 - p * 64, 4, rose(1));
      drawBox(112, 20, 136, 26, rose(0.95), 'rgba(244,63,94,0.18)', 13);
      drawText('军费飙升 · 安全感暴跌!', 180, 33, rose(0.98), 9.5, 700);
    }
    line(180, 50, 180, 138, muted(0.25), 1, [2, 3]);
    caption(pick('甲国出于自卫增强军备，本意并非进攻邻国', '乙国无法看透意图，将其视为威胁并加倍扩军回应', '安全困境：双方陷入军备螺旋，投入剧增却都更不安全'), '#e2e8f0', 172);
  },

  'geo-thucydides-trap': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot, line, circle, caption, pick }) => {
    const ox = 46;
    const oy = 142;
    drawArrow(ox, oy, ox, oy - 112, muted(0.75), 1.4);
    drawArrow(ox, oy, ox + 276, oy, muted(0.75), 1.4);
    drawText('国力', ox - 16, oy - 106, muted(0.9), 9, 600);
    drawText('时间', ox + 288, oy, muted(0.9), 9, 600);

    const maxP = pick(0.36, 0.62, 0.94);
    const ix = ox + 12 + maxP * 250;
    const iy = oy - 84 + maxP * 18;
    const ry = oy - 16 - maxP * 82;
    line(ox + 12, oy - 84, ix, iy, gold(0.92), 2.4);
    line(ox + 12, oy - 16, ix, ry, rgba(0.95), 2.4);
    drawGlowDot(ix, iy, 4, gold(1));
    drawGlowDot(ix, ry, 4, rgba(1));
    drawText('守成大国', ox + 46, oy - 96, gold(0.98), 9.5, 700);
    drawText('崛起大国', ox + 46, oy - 10, rgba(0.98), 9.5, 700);

    if (phase === 1) {
      line(ix, iy, ix, ry, rose(0.9), 1.6, [3, 3]);
      drawText('实力逼近 · 结构性焦虑', ix + 12, (iy + ry) / 2 - 22, rose(0.95), 9, 700);
    } else if (phase === 2) {
      const cx = ox + 12 + 0.68 * 250;
      const cy = oy - 84 + 0.68 * 18;
      const r = 10 + ((t * 24) % 18);
      circle(cx, cy, r, undefined, rose(Math.max(0.15, 1 - (r - 10) / 18)), 2);
      drawGlowDot(cx, cy, 5, rose(1));
      drawText('权力交替高危点', cx, cy - 24, rose(0.98), 9.5, 700);
      drawText('冲突或管控?', cx + 56, cy + 34, emerald(0.92), 8.5, 700);
    }
    caption(pick('守成大国遥遥领先，既有国际秩序相对稳定', '新兴大国快速崛起逼近，引发守成方结构性恐惧', '实力交叉点成为高危区：若缺乏管控极易滑向冲突'), '#e2e8f0', 172);
  },

  'geo-deterrence-mad': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, caption, pick }) => {
    drawBox(22, 54, 78, 64, rgba(0.85), 'rgba(15,23,42,0.92)', 8);
    drawText('甲国核力量', 61, 74, '#f1f5f9', 9.5, 700);
    drawText('二次反击就绪', 61, 96, emerald(0.9), 8, 600);
    drawBox(260, 54, 78, 64, gold(0.85), 'rgba(15,23,42,0.92)', 8);
    drawText('乙国核力量', 299, 74, '#f1f5f9', 9.5, 700);
    drawText('二次反击就绪', 299, 96, emerald(0.9), 8, 600);

    const s = (t * 0.65) % 1;
    const arc = (x0: number, y0: number, cy: number, x2: number, col: string, w: number, dash?: number[]) => {
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(180, cy, x2, y0);
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.stroke();
      if (dash) ctx.setLineDash([]);
      return [(1 - s) * (1 - s) * x0 + 2 * (1 - s) * s * 180 + s * s * x2, (1 - s) * (1 - s) * y0 + 2 * (1 - s) * s * cy + s * s * y0] as const;
    };
    if (phase === 0) {
      const [bx, by] = arc(100, 68, 16, 260, rose(0.92), 2.2);
      drawGlowDot(bx, by, 4.5, rose(1));
      drawText('先发核打击 →', 180, 30, rose(0.98), 9.5, 700);
    } else if (phase === 1) {
      const [x1, y1] = arc(100, 68, 22, 260, rose(0.8), 1.8);
      const [x2, y2] = arc(260, 104, 152, 100, gold(0.95), 2.2);
      drawGlowDot(x1, y1, 4, rose(1));
      drawGlowDot(x2, y2, 4.5, gold(1));
      drawText('← 确保摧毁·二次反击', 180, 144, gold(0.98), 9.5, 700);
    } else {
      arc(100, 68, 24, 260, muted(0.55), 1.5, [4, 4]);
      arc(260, 104, 148, 100, muted(0.55), 1.5, [4, 4]);
      drawBox(118, 62, 124, 48, emerald(0.95), 'rgba(52,211,153,0.14)', 10);
      drawText('🛡 恐怖平衡生效', 180, 78, emerald(0.98), 10, 700);
      drawText('先开火 = 同归于尽', 180, 96, rose(0.95), 8.5, 700);
    }
    caption(pick('若一方试图发动先发核打击，企图瘫痪对手', '对手凭借隐蔽的二次反击力量，仍能发动毁灭性报复', '先开火等于自杀：相互确保摧毁反而锁定了脆弱和平'), '#e2e8f0', 172);
  },

  'geo-triffin-currency': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, bar, caption, pick }) => {
    drawBox(22, 40, 88, 86, rgba(0.85), 'rgba(15,23,42,0.92)', 8);
    drawText('货币发行国', 66, 56, '#f1f5f9', 9.5, 700);
    drawText(phase === 2 ? '收紧逆差' : '贸易逆差', 66, 74, phase === 1 ? rose(0.98) : gold(0.95), 9, 600);
    drawBox(34, 92, 64, 14, muted(0.6), 'rgba(7,11,20,0.9)', 3);
    bar(36, 94, 60 * pick(0.35, 0.95, 0.45), 10, phase === 1 ? rose(0.95) : gold(0.85));
    drawText('逆差债务', 66, 116, muted(0.85), 8, 600);

    drawBox(250, 40, 88, 86, phase === 2 ? rose(0.9) : emerald(0.85), 'rgba(15,23,42,0.92)', 8);
    drawText('全球贸易圈', 294, 56, '#f1f5f9', 9.5, 700);
    drawText(phase === 2 ? '流动性枯竭!' : '结算繁荣', 294, 74, phase === 2 ? rose(0.98) : emerald(0.95), 9, 600);
    drawBox(262, 92, 64, 14, muted(0.6), 'rgba(7,11,20,0.9)', 3);
    bar(264, 94, 60 * (phase === 2 ? 0.16 : 0.85), 10, phase === 2 ? rose(0.95) : emerald(0.9));
    drawText('全球流动性', 294, 116, muted(0.85), 8, 600);

    const p = (t * 0.65) % 1;
    if (phase < 2) {
      const cnt = phase === 0 ? 3 : 5;
      const col = phase === 0 ? gold : rose;
      drawArrow(112, 74, 246, 74, col(0.92), phase === 0 ? 2 : 2.4);
      for (let i = 0; i < cnt; i++) drawGlowDot(116 + ((p + i / cnt) % 1) * 126, 74, 3.8, col(1));
      drawText(phase === 0 ? '输出货币供血 →' : '超发外流 →', 180, 58, col(0.96), 9, 700);
      if (phase === 0) drawText('信用尚稳 ✓', 180, 104, emerald(0.95), 9, 700);
      else {
        drawBox(134, 96, 92, 24, rose(0.95), 'rgba(244,63,94,0.16)', 12);
        drawText('⚠ 货币信用动摇', 180, 108, rose(0.98), 8.5, 700);
      }
    } else {
      line(112, 74, 246, 74, muted(0.5), 1.6, [3, 3]);
      drawBox(146, 60, 68, 28, rose(0.95), 'rgba(244,63,94,0.2)', 6);
      drawText('✕ 关闸止血', 180, 74, rose(0.98), 8.5, 700);
      drawText('保信用 ↔ 保流动性 两难', 180, 144, gold(0.98), 9.5, 700);
    }
    caption(pick('全球贸易需要霸权货币，发行国必须靠逆差向外供血', '长期巨额逆差推高债务，动摇市场对该货币的信用', '特里芬死结：收紧逆差保信用，全球就会陷入钱荒'), '#e2e8f0', 172);
  },
};
