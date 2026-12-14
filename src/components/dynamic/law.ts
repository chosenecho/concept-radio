import type { DisciplineDynamicMap } from './canvasUtils';

export const lawDynamic: DisciplineDynamicMap = {
  'limited-liability': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, poly, bar, caption, pick }) => {
    drawBox(24, 42, 108, 86, rgba(0.85), 'rgba(15,23,42,0.9)', 8);
    drawText('公司独立财产', 78, 56, rgba(0.98), 10, 700);
    drawBox(38, 70, 80, 24, gold(0.65), 'rgba(251,191,36,0.12)', 5);
    drawText('出资额 100万', 78, 82, gold(0.95), 9.5, 600);
    drawText('债务上限', 78, 112, muted(0.85), 9, 600);

    const pierced = phase === 2;
    drawBox(228, 42, 108, 86, pierced ? rose(0.92) : emerald(0.85), pierced ? 'rgba(244,63,94,0.14)' : 'rgba(15,23,42,0.9)', 8);
    drawText('股东个人财产', 282, 56, pierced ? rose(0.98) : emerald(0.98), 10, 700);
    drawBox(242, 70, 80, 24, pierced ? rose(0.7) : emerald(0.6), 'rgba(15,23,42,0.7)', 5);
    drawText('房产 · 存款', 282, 82, pierced ? rose(0.95) : '#f1f5f9', 9.5, 600);
    drawText(pierced ? '连带清偿!' : '安全受保护', 282, 112, pierced ? rose(0.98) : emerald(0.92), 9, 700);

    const wx = 180;
    if (phase === 0) {
      bar(wx - 11, 31, 22, 108, emerald(0.12), 8);
      bar(wx - 7, 34, 14, 102, emerald(0.24), 5, emerald(0.92));
      drawText('法人防火墙', wx, 24, emerald(0.95), 9.5, 700);
      const b = (t * 0.9) % 1;
      const xEnd = b < 0.65 ? 136 + (b / 0.65) * 32 : 168 - ((b - 0.65) / 0.35) * 14;
      drawArrow(134, 68, xEnd, 68, rose(0.9), 1.7);
      drawArrow(134, 98, xEnd, 98, rose(0.9), 1.7);
      drawText('债务止步', 152, 142, rose(0.88), 8.5, 600);
    } else if (phase === 1) {
      bar(wx - 7, 34, 14, 102, gold(0.18), 5, gold(0.9));
      poly([[wx - 4, 58], [wx + 5, 74], [wx - 5, 90], [wx + 4, 108]], rose(0.95), 2);
      drawText('面纱出现裂痕', wx, 24, gold(0.98), 9.5, 700);
      drawGlowDot(136 + ((t * 55) % 88), 82, 4, gold(1));
      drawArrow(134, 70, 224, 70, gold(0.75), 1.3);
      drawArrow(224, 96, 134, 96, gold(0.75), 1.3);
      drawText('公私账目混同', wx, 144, gold(0.95), 9, 700);
    } else {
      line(wx, 34, wx, 60, rose(0.55), 1.5, [4, 4]);
      line(wx, 110, wx, 136, rose(0.55), 1.5, [4, 4]);
      drawText('刺破面纱!', wx, 24, rose(0.98), 9.5, 700);
      const p = (t * 0.85) % 1;
      for (const y of [70, 98]) {
        drawArrow(134, y, 224, y, rose(0.95), 2.1);
        drawGlowDot(136 + p * 88, y, 3.6, rose(1));
      }
      drawText('穿透追责', wx, 144, rose(0.98), 9, 700);
    }
    caption(pick('规范经营：法人防火墙挡住债务，股东个人财产安全', '公私混同：公司账与个人账不分，面纱出现裂痕', '刺破面纱：法庭击穿隔离墙，股东承担连带赔偿'), '#e2e8f0', 172);
  },

  'bona-fide': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick }) => {
    const ownerC = phase === 2;
    drawBox(22, 40, 82, 56, ownerC ? muted(0.6) : emerald(0.85), 'rgba(15,23,42,0.9)', 7);
    drawText('原主 A', 63, 56, '#f1f5f9', 10.5, 700);
    drawText(ownerC ? '丧失物权' : '所有权人', 63, 76, ownerC ? muted(0.8) : emerald(0.95), 9, 600);

    drawBox(139, 40, 82, 56, phase === 0 ? rgba(0.75) : rose(0.85), 'rgba(15,23,42,0.9)', 7);
    drawText('占有人 B', 180, 56, '#f1f5f9', 10.5, 700);
    drawText(phase === 0 ? '借用/保管' : '无权处分!', 180, 76, phase === 0 ? rgba(0.95) : rose(0.95), 9, 600);

    drawBox(256, 40, 82, 56, ownerC ? emerald(0.95) : gold(0.75), ownerC ? 'rgba(52,211,153,0.14)' : 'rgba(15,23,42,0.9)', 7);
    drawText('买家 C', 297, 56, '#f1f5f9', 10.5, 700);
    drawText(ownerC ? '合法获物 ✓' : '善意第三人', 297, 76, ownerC ? emerald(0.98) : gold(0.95), 9, 700);

    if (phase === 0) {
      drawArrow(106, 62, 136, 62, rgba(0.85), 1.6);
      drawText('交付借用', 121, 50, rgba(0.9), 8.5, 600);
      drawGlowDot(63, 30, 5, emerald(1));
      drawText('所有权在 A', 63, 18, emerald(0.95), 8.5, 700);
    } else if (phase === 1) {
      drawArrow(223, 56, 253, 56, rose(0.9), 1.6);
      drawText('擅自出卖', 238, 44, rose(0.95), 8.5, 600);
      drawArrow(253, 80, 223, 80, gold(0.9), 1.6);
      drawText('合理市价', 238, 92, gold(0.95), 8.5, 600);
      drawGlowDot(224 + ((t * 0.7) % 1) * 28, 56, 3.5, rose(1));
      ['✓ 善意不知情', '✓ 合理价格', '✓ 完成交付'].forEach((label, i) => {
        const cx = 74 + i * 106;
        drawBox(cx - 46, 118, 92, 24, emerald(0.75), 'rgba(52,211,153,0.12)', 12);
        drawText(label, cx, 130, emerald(0.98), 9, 700);
      });
    } else {
      drawGlowDot(297, 28, 5, emerald(1));
      drawText('所有权锁定 C', 297, 17, emerald(0.98), 8.5, 700);
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(63, 98);
      ctx.quadraticCurveTo(180, 148, 297, 98);
      ctx.strokeStyle = muted(0.5);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);
      drawText('✗ 不可向 C 追回', 236, 128, muted(0.85), 9, 600);
      drawArrow(78, 98, 166, 118, rose(0.95), 1.8);
      drawArrow(166, 118, 178, 98, rose(0.95), 1.8);
      drawText('A 向 B 索赔', 112, 126, rose(0.98), 9, 700);
    }
    caption(pick('原主 A 将物品借给 B，所有权仍属于 A', 'B 擅自转卖，C 不知情且按市价付款并收货', '善意取得成立：C 合法获物，A 只能向 B 追赔'), '#e2e8f0', 172);
  },

  'apparent-agency': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, caption, pick }) => {
    drawBox(22, 34, 86, 58, rgba(0.85), 'rgba(15,23,42,0.9)', 7);
    drawText('甲公司', 65, 52, '#f1f5f9', 10.5, 700);
    drawText('本人/被代理人', 65, 72, muted(0.85), 8.5, 600);

    drawBox(137, 34, 86, 58, rose(0.85), 'rgba(15,23,42,0.9)', 7);
    drawText('离职员工', 180, 50, '#f1f5f9', 10, 700);
    drawBox(149, 62, 62, 20, gold(0.85), 'rgba(251,191,36,0.16)', 4);
    drawText('持有真公章', 180, 72, gold(0.98), 8.5, 700);

    drawBox(252, 34, 86, 58, emerald(0.85), 'rgba(15,23,42,0.9)', 7);
    drawText('善意乙公司', 295, 52, '#f1f5f9', 10.5, 700);
    drawText('信赖外观签约', 295, 72, emerald(0.92), 8.5, 600);

    line(108, 63, 137, 63, rose(0.75), 1.5, [3, 3]);
    drawText('已撤权', 122, 48, rose(0.95), 8.5, 700);
    drawText('✕', 122, 63, rose(1), 11, 700);

    if (phase === 0) {
      drawGlowDot(180, 72, 4 + Math.sin(t * 4), gold(0.9));
      drawBox(90, 114, 180, 30, gold(0.75), 'rgba(251,191,36,0.1)', 6);
      drawText('隐患：公司疏忽未收回公章与介绍信', 180, 129, gold(0.98), 9.5, 600);
    } else if (phase === 1) {
      drawArrow(223, 63, 250, 63, gold(0.95), 1.8);
      drawGlowDot(225 + ((t * 36) % 24), 63, 3.5, gold(1));
      drawText('盖章签约', 237, 48, gold(0.95), 8.5, 700);
      drawBox(82, 114, 196, 30, emerald(0.75), 'rgba(52,211,153,0.1)', 6);
      drawText('乙公司查验公章无误，尽到合理注意义务', 180, 129, emerald(0.95), 9.5, 600);
    } else {
      ctx.beginPath();
      ctx.moveTo(65, 94);
      ctx.quadraticCurveTo(180, 146, 295, 94);
      ctx.strokeStyle = emerald(0.95);
      ctx.lineWidth = 2.2;
      ctx.stroke();
      const s = (t * 0.65) % 1;
      drawGlowDot((1 - s) * (1 - s) * 65 + 2 * (1 - s) * s * 180 + s * s * 295, (1 - s) * (1 - s) * 94 + 2 * (1 - s) * s * 146 + s * s * 94, 4, emerald(1));
      drawBox(118, 122, 124, 24, emerald(0.9), 'rgba(7,11,20,0.92)', 12);
      drawText('合同有效 · 甲公司履约', 180, 134, emerald(0.98), 9, 700);
      drawArrow(78, 94, 168, 108, rose(0.85), 1.4);
      drawText('事后追责', 112, 108, rose(0.9), 8.5, 600);
    }
    caption(pick('员工已离职无权代理，但公司未收回公章与介绍信', '相对人看到真实公章，有合理理由信赖并签约', '表见代理生效：合同约束公司，公司再向个人追偿'), '#e2e8f0', 172);
  },

  'burden-of-proof': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, poly, caption, pick }) => {
    const cx = 180;
    const fy = 122;
    const tilt = phase === 0 ? -0.16 : phase === 1 ? -0.18 + Math.sin(t * 5) * 0.02 : 0.16;
    const lx = cx - Math.cos(tilt) * 96;
    const ly = fy - 18 - Math.sin(tilt) * 96;
    const rx = cx + Math.cos(tilt) * 96;
    const ry = fy - 18 + Math.sin(tilt) * 96;

    poly([[cx, fy - 18], [cx - 14, fy + 8], [cx + 14, fy + 8]], muted(0.8), 1.4, muted(0.35), true);
    line(lx, ly, rx, ry, gold(0.9), 2.6);
    drawGlowDot(cx, fy - 18, 4, gold(1));

    drawBox(lx - 48, ly - 52, 96, 46, rgba(0.85), 'rgba(15,23,42,0.92)', 7);
    drawText('原告（受害人）', lx, ly - 38, '#f1f5f9', 9.5, 700);
    if (phase === 0) {
      drawBox(lx - 38, ly - 26, 76, 16, gold(0.9), 'rgba(251,191,36,0.2)', 4);
      drawText('举证重担', lx, ly - 18, gold(0.98), 8.5, 700);
    } else drawText(phase === 1 ? '拿不到内部数据' : '仅需证明受损', lx, ly - 19, phase === 1 ? rose(0.95) : emerald(0.95), 8.5, 700);

    drawBox(rx - 48, ry - 52, 96, 46, phase === 2 ? rose(0.9) : muted(0.75), 'rgba(15,23,42,0.92)', 7);
    drawText('被告（企业/医院）', rx, ry - 38, '#f1f5f9', 9.5, 700);
    if (phase === 0) drawText('等待原告举证', rx, ry - 19, muted(0.85), 8.5, 600);
    else {
      drawBox(rx - 38, ry - 26, 76, 16, phase === 1 ? rose(0.85) : gold(0.95), phase === 1 ? 'rgba(244,63,94,0.16)' : 'rgba(251,191,36,0.22)', 4);
      drawText(phase === 1 ? '手握专业证据' : '自证清白重担', rx, ry - 18, phase === 1 ? rose(0.95) : gold(0.98), 8.5, 700);
    }

    if (phase === 0) drawText('谁主张，谁举证', cx, 26, gold(0.95), 10.5, 700);
    else if (phase === 1) {
      drawText('信息严重不对称', cx, 26, rose(0.95), 10.5, 700);
      drawArrow(lx + 46, 38, rx - 46, 38, rose(0.7), 1.4);
    } else {
      ctx.beginPath();
      ctx.moveTo(lx + 10, 44);
      ctx.quadraticCurveTo(cx, 12, rx - 10, 44);
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 2;
      ctx.stroke();
      const s = (t * 0.8) % 1;
      drawGlowDot((1 - s) * (1 - s) * (lx + 10) + 2 * (1 - s) * s * cx + s * s * (rx - 10), (1 - s) * (1 - s) * 44 + 2 * (1 - s) * s * 12 + s * s * 44, 4.5, gold(1));
      drawText('举证责任倒置 →', cx, 24, gold(0.98), 10, 700);
      drawText('被告证不出无过错 = 败诉', cx, 148, rose(0.95), 9, 700);
    }
    caption(pick('一般原则“谁主张谁举证”：原告拿不出证据即败诉', '医疗、污染等场景下，关键证据全在强势方手中', '举证责任倒置：由被告自证清白，证不出则担责'), '#e2e8f0', 172);
  },

  'presumption-innocence': ({ t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot, line, bar, caption, pick }) => {
    const bx = 38;
    const by = 78;
    const bw = 284;
    const bh = 24;
    const threshX = bx + bw * 0.86;
    const stCol = phase === 1 ? gold(0.95) : emerald(0.95);
    drawBox(84, 24, 192, 26, stCol, 'rgba(15,23,42,0.9)', 13);
    drawText(pick('法律起点：推定无罪', '控方举证中：存在合理怀疑', '最终裁决：疑罪从无（无罪）'), 180, 37, stCol, 10, 700);
    drawBox(bx, by, bw, bh, muted(0.55), 'rgba(15,23,42,0.85)', 6);

    const fw = bw * (phase === 0 ? 0.04 : phase === 1 ? 0.62 + Math.sin(t * 2.5) * 0.04 : 0.62);
    bar(bx + 2, by + 2, Math.max(8, fw - 2), bh - 4, pick(emerald(0.7), gold(0.75), muted(0.45)), 4);
    if (phase >= 1) {
      bar(bx + fw, by + 2, threshX - (bx + fw), bh - 4, rose(0.22));
      drawText('怀疑缺口', (bx + fw + threshX) / 2, by + bh / 2, rose(0.95), 8.5, 700);
    }
    line(threshX, by - 14, threshX, by + bh + 16, rose(0.95), 1.8, [4, 3]);
    drawText('排除合理怀疑', threshX - 2, by - 20, rose(0.98), 8.5, 700);
    drawText('0% 无罪起点', bx + 28, by + bh + 14, emerald(0.9), 8.5, 600);
    drawText('定罪门槛', threshX, by + bh + 24, rose(0.9), 8.5, 600);

    if (phase === 0) {
      drawGlowDot(bx + 8, by + bh / 2, 4.5, emerald(1));
      drawText('被告无需自证清白，证明责任全在控方', 180, 144, rgba(0.92), 9.5, 600);
    } else if (phase === 1) {
      drawGlowDot(bx + fw, by + bh / 2, 4.5, gold(1));
      drawText('证据链有漏洞，未达法定定罪标准', 180, 144, gold(0.95), 9.5, 600);
    } else {
      drawBox(112, 128, 136, 26, emerald(0.95), 'rgba(52,211,153,0.16)', 13);
      drawText('✓ 判决无罪 · 防止冤案', 180, 141, emerald(0.98), 9.5, 700);
    }
    caption(pick('无罪推定：未经法院定罪，被告在法律上起点为无罪', '控方提出部分证据，但仍未跨过“排除合理怀疑”红线', '疑罪从无：证据链存疑即判无罪，防止冤假错案'), '#e2e8f0', 172);
  },

  'due-process': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, caption, pick }) => {
    drawBox(22, 68, 54, 42, rgba(0.85), 'rgba(15,23,42,0.9)', 6);
    drawText('公权力', 49, 82, '#f1f5f9', 9.5, 700);
    drawText('拟作处罚', 49, 97, muted(0.85), 8.5, 600);

    const valid = phase === 2;
    drawBox(284, 68, 54, 42, pick(rose(0.85), muted(0.65), emerald(0.95)), valid ? 'rgba(52,211,153,0.16)' : 'rgba(15,23,42,0.9)', 6);
    drawText(pick('裁决无效', '待生效', '合法生效'), 311, 82, pick(rose(0.98), muted(0.8), emerald(0.98)), 9.5, 700);
    drawText(pick('程序违法', '审核中', '具公信力'), 311, 97, pick(rose(0.9), muted(0.7), emerald(0.9)), 8.5, 600);

    line(76, 89, 284, 89, phase === 0 ? muted(0.35) : emerald(0.55), 2);
    const pktX = 76 + ((t * 0.45) % 1) * 208;
    const gates: Array<[number, string, string]> = [[112, '事先告知', '说明理由'], [180, '听取申辩', '陈述质证'], [248, '中立裁决', '回避偏见']];
    for (const [gx, label, sub] of gates) {
      const lit = valid || (phase === 1 && pktX >= gx - 6);
      drawBox(gx - 28, 66, 56, 46, lit ? emerald(0.95) : muted(0.6), lit ? 'rgba(52,211,153,0.16)' : 'rgba(15,23,42,0.92)', 7);
      drawText(label, gx, 82, lit ? emerald(0.98) : '#cbd5e1', 9.5, 700);
      drawText(sub, gx, 97, lit ? emerald(0.85) : muted(0.75), 8, 600);
    }

    if (phase === 0) {
      ctx.beginPath();
      ctx.moveTo(49, 66);
      ctx.quadraticCurveTo(180, 14, 294, 62);
      ctx.strokeStyle = rose(0.9);
      ctx.lineWidth = 2;
      ctx.stroke();
      drawText('✕ 跳过听证 · 直接处罚（被撤销）', 180, 30, rose(0.98), 9.5, 700);
      drawGlowDot(294, 62, 5, rose(1));
    } else if (phase === 1) {
      drawGlowDot(pktX, 89, 5, gold(1));
      drawText('逐关履行法定程序 →', 180, 36, gold(0.95), 10, 700);
    } else {
      drawArrow(76, 134, 282, 134, emerald(0.85), 1.6);
      drawText('看得见的正义：三道程序全绿灯通过 ✓', 180, 146, emerald(0.98), 9.5, 700);
    }
    caption(pick('跳过告知与听证直接处罚：程序违法，结果无效', '依次通过告知、申辩、中立裁决三道程序关口', '正当程序完备：过程公开公正，裁决才具公信力'), '#e2e8f0', 172);
  },
};
