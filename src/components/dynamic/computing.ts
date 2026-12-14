import type { DisciplineDynamicMap } from './canvasUtils';

export const computingDynamic: DisciplineDynamicMap = {
  'stack-heap': ({ ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick }) => {
    drawBox(36, 34, 112, 114, rgba(0.75), 'rgba(15,23,42,0.8)', 8);
    drawText('栈 Stack (LIFO)', 92, 23, accent, 10.5, 700);
    drawBox(196, 34, 132, 114, gold(0.75), 'rgba(15,23,42,0.8)', 8);
    drawText('堆 Heap (动态内存)', 262, 23, gold(0.95), 10.5, 700);

    drawBox(46, 118, 92, 22, rgba(0.8), 'rgba(56,189,248,0.16)', 5);
    drawText('main()', 92, 129, '#f1f5f9', 10, 600);
    drawBox(46, 90, 92, 22, rgba(0.85), 'rgba(56,189,248,0.2)', 5);
    drawText('ptr → 0x4F', 92, 101, gold(0.95), 10, 600);

    const topY = phase === 2 ? 42 - ((t * 18) % 16) : 62 + Math.sin(t * 3.5) * 1.5;
    const prevA = ctx.globalAlpha;
    ctx.globalAlpha = phase === 2 ? Math.max(0.2, 1 - ((t * 0.9) % 1)) : 1;
    drawBox(46, topY, 92, 22, emerald(0.9), 'rgba(52,211,153,0.18)', 5);
    drawText('calc() 帧', 92, topY + 11, emerald(0.95), 10, 600);
    ctx.globalAlpha = prevA;

    const spY = phase === 2 ? 101 : 73;
    drawArrow(20, spY, 42, spY, emerald(0.9), 1.8);
    drawText('SP', 26, spY - 12, emerald(0.9), 9, 700);

    drawBox(208, 46, 52, 26, gold(0.85), 'rgba(251,191,36,0.16)', 5);
    drawText('Obj A', 234, 59, gold(1), 9.5, 600);
    drawBox(268, 76, 48, 32, phase === 1 ? emerald(0.95) : gold(0.75), 'rgba(251,191,36,0.14)', 5);
    drawText('0x4F', 292, 92, '#f8fafc', 9.5, 700);
    drawBox(208, 112, 62, 24, phase === 2 ? rose(0.85) : muted(0.5), phase === 2 ? 'rgba(244,63,94,0.16)' : 'rgba(148,163,184,0.1)', 5);
    drawText(phase === 2 ? '待 GC 回收' : 'Array[ ]', 239, 124, phase === 2 ? rose(0.95) : muted(0.9), 9.5, 600);

    ctx.beginPath();
    ctx.moveTo(138, 101);
    ctx.bezierCurveTo(174, 101, 212, 92, 264, 92);
    ctx.strokeStyle = gold(0.85);
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    const f = (t * 0.7) % 1;
    drawGlowDot(138 + f * 126, 101 - f * 9, 2.8, gold(1));
    caption(pick('栈按后进先出(LIFO)连续压栈，寻址极快', '大对象动态分配在堆上，栈中仅保存指向堆的指针', '函数返回时栈帧秒级弹出，堆内存需 GC 或手动释放'), muted(0.95), 172);
  },

  'tcp-handshake': ({ t, phase, accent, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, line, caption, pick }) => {
    const lx = 72;
    const rx = 288;
    drawBox(32, 22, 80, 26, accent, 'rgba(56,189,248,0.15)', 6);
    drawText('Client 客户端', lx, 35, '#f8fafc', 10, 700);
    drawBox(248, 22, 80, 26, gold(0.9), 'rgba(251,191,36,0.15)', 6);
    drawText('Server 服务端', rx, 35, '#f8fafc', 10, 700);
    line(lx, 48, lx, 150, muted(0.45), 1.5, [4, 4]);
    line(rx, 48, rx, 150, muted(0.45), 1.5, [4, 4]);

    const p = (t * 0.85) % 1;
    drawArrow(lx + 4, 62, rx - 4, 78, phase === 0 ? accent : muted(0.55), phase === 0 ? 2.2 : 1.4);
    drawText('① SYN (请求连接)', 180, 58, phase === 0 ? accent : muted(0.75), 10, 700);
    if (phase === 0) drawGlowDot(lx + 4 + p * (rx - lx - 8), 62 + p * 16, 4, accent);
    if (phase >= 1) {
      drawArrow(rx - 4, 92, lx + 4, 108, phase === 1 ? gold(0.95) : muted(0.55), phase === 1 ? 2.2 : 1.4);
      drawText('② SYN-ACK (同意并确认)', 180, 88, phase === 1 ? gold(0.95) : muted(0.75), 10, 700);
      if (phase === 1) drawGlowDot(rx - 4 - p * (rx - lx - 8), 92 + p * 16, 4, gold(1));
    }
    if (phase === 2) {
      drawArrow(lx + 4, 122, rx - 4, 138, emerald(0.95), 2.2);
      drawText('③ ACK → 双向连接建立!', 180, 118, emerald(0.95), 10, 700);
      drawGlowDot(lx + 4 + p * (rx - lx - 8), 122 + p * 16, 4, emerald(1));
    }
    caption(pick('第 1 次握手：客户端发 SYN，确认己方发送能力', '第 2 次握手：服务端回 SYN-ACK，确认收发均正常', '第 3 次握手：客户端回 ACK，双方同步序号正式通信'), muted(0.95), 172);
  },

  'async-event-loop': ({ ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot, caption, pick }) => {
    drawBox(26, 36, 94, 108, rgba(0.8), 'rgba(15,23,42,0.85)', 8);
    drawText('Call Stack', 73, 25, accent, 10, 700);
    drawBox(166, 32, 166, 44, gold(0.8), 'rgba(15,23,42,0.85)', 8);
    drawText('Web API / 异步 I/O', 249, 46, gold(0.95), 10, 700);
    drawBox(166, 102, 166, 42, emerald(0.8), 'rgba(15,23,42,0.85)', 8);
    drawText('Task Queue 任务队列', 249, 115, emerald(0.95), 10, 700);

    if (phase === 0) {
      drawBox(36, 112, 74, 22, rgba(0.9), 'rgba(56,189,248,0.2)', 5);
      drawText('同步任务', 73, 123, '#f8fafc', 9.5, 600);
      drawArrow(120, 56, 162, 54, gold(0.9), 1.8);
      const u = (t * 0.85) % 1;
      drawGlowDot(120 + u * 42, 56 - u * 2, 3.5, gold(1));
    } else if (phase === 1) {
      drawText('栈已空闲', 73, 90, muted(0.75), 9.5, 500);
      ctx.beginPath();
      ctx.arc(204, 62, 7, t * 5, t * 5 + Math.PI * 1.4);
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 2;
      ctx.stroke();
      drawText('fetch 完成', 260, 62, gold(0.9), 9.5, 600);
      drawArrow(249, 76, 249, 98, emerald(0.9), 1.8);
      drawGlowDot(249, 76 + ((t * 0.9) % 1) * 22, 3.5, emerald(1));
      drawBox(186, 124, 58, 16, emerald(0.9), 'rgba(52,211,153,0.2)', 4);
      drawText('回调 cb', 215, 132, '#f8fafc', 9, 600);
    } else {
      drawBox(36, 112, 74, 22, emerald(0.95), 'rgba(52,211,153,0.24)', 5);
      drawText('执行回调 cb', 73, 123, emerald(0.95), 9.5, 700);
      drawArrow(162, 124, 124, 124, emerald(0.95), 2);
      drawGlowDot(162 - ((t * 0.9) % 1) * 38, 124, 3.5, emerald(1));
    }

    ctx.beginPath();
    ctx.arc(143, 90, 14, t * 2.5, t * 2.5 + Math.PI * 1.5);
    ctx.strokeStyle = phase === 2 ? emerald(0.95) : rgba(0.75);
    ctx.lineWidth = 2;
    ctx.stroke();
    drawText('Loop', 143, 90, '#f8fafc', 8.5, 700);
    caption(pick('主线程执行同步代码，耗时 I/O 丢给后台不阻塞', '后台 I/O 完成后，将回调函数排入任务队列等待', '调用栈一空，Event Loop 立即拉取回调进栈执行'), muted(0.95), 172);
  },

  'gradient-descent': ({ ctx, t, phase, accent, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot, line, poly, caption, pick }) => {
    const lossY = (x: number) => 136 - 0.0042 * (x - 192) ** 2;
    const slope = (x: number) => -0.0084 * (x - 192);
    poly([[42, 32], [42, 148], [332, 148]], muted(0.45), 1.2);
    drawText('Loss 损失', 70, 32, muted(0.9), 9.5, 600);
    drawText('参数 w', 316, 138, muted(0.9), 9.5, 600);

    ctx.beginPath();
    for (let x = 52; x <= 324; x += 2) {
      const y = lossY(x);
      if (x === 52) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    drawGlowDot(192, 136, 4, emerald(0.95));
    drawText('最低点', 192, 155, emerald(0.95), 9.5, 700);

    const u = (t * 0.55) % 1;
    const bx = phase === 0 ? 76 + Math.sin(t * 2) * 8 : phase === 1 ? 82 + u * 86 : 168 + Math.min(1, u * 1.4) * 24;
    const by = lossY(bx);
    const m = slope(bx);
    line(bx - 28, by - m * 28, bx + 28, by + m * 28, rose(0.8), 1.4, [3, 3]);
    if (Math.abs(192 - bx) > 8) {
      drawArrow(bx + 6, by + 4, bx + 32, by + m * 26 + 4, gold(0.95), 2);
      drawText('-η·∇L', bx + 28, by - 14, gold(0.95), 9.5, 700);
    }
    drawGlowDot(bx, by, 6, phase === 2 ? emerald(1) : gold(1));
    caption(pick('在损失曲面求导计算斜率，找到最陡下坡方向', '沿负梯度方向迭代更新参数，误差一步步缩小', '随着坡度变缓，步长自然收敛于全局最优解'), muted(0.95), 172);
  },

  backprop: ({ ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawGlowDot, circle, caption, pick }) => {
    drawPill(pick('① 前向传播：计算预测与误差', '② 反向传播：链式法则回传梯度', '③ 更新权重：误差显著收敛'), 180, 24, pick(rgba(0.85), rose(0.9), emerald(0.9)));
    const layers: Array<Array<[number, number]>> = [[[60, 74], [60, 118]], [[148, 58], [148, 96], [148, 134]], [[236, 74], [236, 118]]];
    const u = (t * 0.9) % 1;

    ctx.beginPath();
    for (let l = 0; l < 2; l++) {
      for (const [ax, ay] of layers[l]) {
        for (const [bx, by] of layers[l + 1]) {
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
        }
      }
    }
    ctx.strokeStyle = pick(muted(0.4), rose(0.45), emerald(0.65));
    ctx.lineWidth = phase === 2 ? 2.1 : 1.2;
    ctx.stroke();

    if (phase < 2) {
      for (let l = 0; l < 2; l++) {
        for (const [ax, ay] of layers[l]) {
          for (const [bx, by] of layers[l + 1]) {
            const px = phase === 0 ? ax + (bx - ax) * u : bx + (ax - bx) * u;
            const py = phase === 0 ? ay + (by - ay) * u : by + (ay - by) * u;
            drawGlowDot(px, py, phase === 0 ? 2.4 : 2.6, phase === 0 ? accent : rose(1));
          }
        }
      }
    }

    ['输入层', '隐藏层', '输出层'].forEach((name, i) => {
      drawText(name, layers[i][0][0], 152, muted(0.85), 9.5, 600);
      for (const [x, y] of layers[i]) circle(x, y, 8, 'rgba(15,23,42,0.95)', pick(accent, rose(0.9), emerald(0.95)), 1.8);
    });

    const lh = phase === 2 ? 26 : 42;
    drawBox(278, 96 - lh / 2, 54, lh, phase === 2 ? emerald(0.9) : rose(0.9), phase === 2 ? 'rgba(52,211,153,0.16)' : 'rgba(244,63,94,0.18)', 6);
    drawText('Loss', 305, 91, '#f8fafc', 10, 700);
    drawText(phase === 2 ? '0.04 ↓' : '0.82', 305, 103, phase === 2 ? emerald(0.95) : rose(0.95), 9.5, 700);
    ctx.beginPath();
    ctx.moveTo(244, 74);
    ctx.lineTo(278, 92);
    ctx.moveTo(244, 118);
    ctx.lineTo(278, 100);
    ctx.strokeStyle = phase === 1 ? rose(0.9) : muted(0.5);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (phase === 1) drawText('∂L/∂w', 192, 46, gold(0.95), 10, 700);
    caption(pick('数据从左向右前向传播，算出预测值与误差 Loss', '误差从右向左反向传播，精准追责每个权重责任', '各层权重按梯度微调，网络预测越来越准'), muted(0.95), 172);
  },

  'attention-transformer': ({ ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawPill, drawGlowDot, caption, pick }) => {
    const tokens: Array<[string, number, number]> = [['猫', 64, 0.78], ['追', 138, 0.08], ['老鼠', 214, 0.14], ['它', 294, 1]];
    const ty = 46;
    tokens.forEach(([label, x], i) => {
      const q = i === 3;
      const tgt = i === 0 && phase >= 1;
      drawBox(x - 24, ty - 14, 48, 28, q ? gold(0.95) : tgt ? emerald(0.95) : rgba(0.75), q ? 'rgba(251,191,36,0.18)' : tgt ? 'rgba(52,211,153,0.2)' : 'rgba(15,23,42,0.85)', 6);
      drawText(label, x, ty, '#f8fafc', 11.5, 700);
    });
    drawText('Query', 294, 23, gold(0.95), 9.5, 700);

    const u = (t * 0.75) % 1;
    for (let i = 0; i < 3; i++) {
      const [, tx, tw] = tokens[i];
      const w = phase === 0 ? 0.33 : tw;
      const mx = (tx + 294) / 2;
      const my = ty + 50 + (2 - i) * 18;
      ctx.beginPath();
      ctx.moveTo(294, ty + 14);
      ctx.quadraticCurveTo(mx, my, tx, ty + 14);
      ctx.strokeStyle = i === 0 && phase >= 1 ? gold(0.95) : i === 0 ? accent : muted(0.35 + w);
      ctx.lineWidth = 1 + w * 3.8;
      ctx.stroke();
      if (phase === 0 || i === 0) {
        const inv = 1 - u;
        drawGlowDot(inv * inv * 294 + 2 * inv * u * mx + u * u * tx, inv * inv * (ty + 14) + 2 * inv * u * my + u * u * (ty + 14), i === 0 ? 3.8 : 2.5, i === 0 && phase >= 1 ? gold(1) : accent);
      }
      if (phase >= 1) drawText(`${Math.round(tw * 100)}%`, tx, ty + 26, i === 0 ? emerald(0.95) : muted(0.75), 9.5, i === 0 ? 700 : 500);
    }
    drawPill(pick('Q · Kᵀ 计算所有词的相关度', 'Softmax 聚焦："它" 78% 指向 "猫"', '加权融合 V → 并行捕获长距语义'), 180, 142, pick(rgba(0.85), gold(0.9), emerald(0.9)));
    caption(pick('每个词向全句广播 Query，并行比对所有 Key', '注意力权重自动聚焦关键实体（“它”强关联“猫”）', '无需逐词排队，一步融合全局上下文语义'), muted(0.95), 172);
  },
};
