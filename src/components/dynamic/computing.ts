import type { DisciplineDynamicMap } from './canvasUtils';

export const computingDynamic: DisciplineDynamicMap = {
  'stack-heap': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    // Left container: Stack (x: 36..148, y: 34..148)
    drawBox(36, 34, 112, 114, rgba(0.75), 'rgba(15,23,42,0.8)', 8);
    drawText('栈 Stack (LIFO)', 92, 23, accent, 10.5, 700);

    // Right container: Heap (x: 196..328, y: 34..148)
    drawBox(196, 34, 132, 114, gold(0.75), 'rgba(15,23,42,0.8)', 8);
    drawText('堆 Heap (动态内存)', 262, 23, gold(0.95), 10.5, 700);

    // Stack frames (bottom-up)
    const bob = Math.sin(t * 3.5) * 1.5;
    drawBox(46, 118, 92, 22, rgba(0.8), 'rgba(56,189,248,0.16)', 5);
    drawText('main()', 92, 129, '#f1f5f9', 10, 600);

    drawBox(46, 90, 92, 22, rgba(0.85), 'rgba(56,189,248,0.2)', 5);
    drawText('ptr → 0x4F', 92, 101, gold(0.95), 10, 600);

    // Top frame animates push (phase 0), active (phase 1), pop out (phase 2)
    const topY = phase === 2 ? 42 - ((t * 18) % 16) : 62 + bob;
    const topAlpha = phase === 2 ? Math.max(0.2, 1 - ((t * 0.9) % 1)) : 1;
    ctx.save();
    ctx.globalAlpha = topAlpha;
    drawBox(46, topY, 92, 22, emerald(0.9), 'rgba(52,211,153,0.18)', 5);
    drawText('calc() 帧', 92, topY + 11, emerald(0.95), 10, 600);
    ctx.restore();

    // SP pointer arrow
    const spY = phase === 2 ? 101 : 73;
    drawArrow(20, spY, 42, spY, emerald(0.9), 1.8);
    drawText('SP', 26, spY - 12, emerald(0.9), 9, 700);

    // Heap scattered blocks
    drawBox(208, 46, 52, 26, gold(0.85), 'rgba(251,191,36,0.16)', 5);
    drawText('Obj A', 234, 59, gold(1), 9.5, 600);

    drawBox(268, 76, 48, 32, phase === 1 ? emerald(0.95) : gold(0.75), 'rgba(251,191,36,0.14)', 5);
    drawText('0x4F', 292, 92, '#f8fafc', 9.5, 700);

    drawBox(208, 112, 62, 24, phase === 2 ? rose(0.85) : muted(0.5), phase === 2 ? 'rgba(244,63,94,0.16)' : 'rgba(148,163,184,0.1)', 5);
    drawText(phase === 2 ? '待 GC 回收' : 'Array[ ]', 239, 124, phase === 2 ? rose(0.95) : muted(0.9), 9.5, 600);

    // Pointer curve from stack ptr to heap 0x4F
    ctx.beginPath();
    ctx.moveTo(138, 101);
    ctx.bezierCurveTo(174, 101, 212, 92, 264, 92);
    ctx.strokeStyle = gold(0.85);
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    const pFrac = (t * 0.7) % 1;
    const dotX = 138 + pFrac * 126;
    const dotY = 101 - pFrac * 9;
    drawGlowDot(dotX, dotY, 2.8, gold(1), 8);

    const caption =
      phase === 0
        ? '栈按后进先出(LIFO)连续压栈，寻址极快'
        : phase === 1
          ? '大对象动态分配在堆上，栈中仅保存指向堆的指针'
          : '函数返回时栈帧秒级弹出，堆内存需 GC 或手动释放';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'tcp-handshake': (dc) => {
    const { ctx, t, phase, accent, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    const lx = 72;
    const rx = 288;

    // Endpoints
    drawBox(32, 22, 80, 26, accent, 'rgba(56,189,248,0.15)', 6);
    drawText('Client 客户端', lx, 35, '#f8fafc', 10, 700);

    drawBox(248, 22, 80, 26, gold(0.9), 'rgba(251,191,36,0.15)', 6);
    drawText('Server 服务端', rx, 35, '#f8fafc', 10, 700);

    // Vertical lifelines
    ctx.strokeStyle = muted(0.45);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(lx, 48);
    ctx.lineTo(lx, 150);
    ctx.moveTo(rx, 48);
    ctx.lineTo(rx, 150);
    ctx.stroke();
    ctx.setLineDash([]);

    const prog = (t * 0.85) % 1;

    // Step 1: SYN (lx, 62 -> rx, 78)
    const s1Active = phase === 0;
    drawArrow(lx + 4, 62, rx - 4, 78, s1Active ? accent : muted(0.55), s1Active ? 2.2 : 1.4);
    drawText('① SYN (请求连接)', 180, 58, s1Active ? accent : muted(0.75), 10, 700);
    if (s1Active) {
      drawGlowDot(lx + 4 + prog * (rx - lx - 8), 62 + prog * 16, 4, accent, 12);
    }

    // Step 2: SYN-ACK (rx, 92 -> lx, 108)
    if (phase >= 1) {
      const s2Active = phase === 1;
      drawArrow(rx - 4, 92, lx + 4, 108, s2Active ? gold(0.95) : muted(0.55), s2Active ? 2.2 : 1.4);
      drawText('② SYN-ACK (同意并确认)', 180, 88, s2Active ? gold(0.95) : muted(0.75), 10, 700);
      if (s2Active) {
        drawGlowDot(rx - 4 - prog * (rx - lx - 8), 92 + prog * 16, 4, gold(1), 12);
      }
    }

    // Step 3: ACK (lx, 122 -> rx, 138)
    if (phase === 2) {
      drawArrow(lx + 4, 122, rx - 4, 138, emerald(0.95), 2.2);
      drawText('③ ACK → 双向连接建立!', 180, 118, emerald(0.95), 10, 700);
      drawGlowDot(lx + 4 + prog * (rx - lx - 8), 122 + prog * 16, 4, emerald(1), 12);
    }

    const caption =
      phase === 0
        ? '第 1 次握手：客户端发 SYN，确认己方发送能力'
        : phase === 1
          ? '第 2 次握手：服务端回 SYN-ACK，确认收发均正常'
          : '第 3 次握手：客户端回 ACK，双方同步序号正式通信';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'async-event-loop': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot } = dc;

    // Left: Call Stack
    drawBox(26, 36, 94, 108, rgba(0.8), 'rgba(15,23,42,0.85)', 8);
    drawText('Call Stack', 73, 25, accent, 10, 700);

    // Top-right: Async I/O
    drawBox(166, 32, 166, 44, gold(0.8), 'rgba(15,23,42,0.85)', 8);
    drawText('Web API / 异步 I/O', 249, 46, gold(0.95), 10, 700);

    // Bottom-right: Task Queue
    drawBox(166, 102, 166, 42, emerald(0.8), 'rgba(15,23,42,0.85)', 8);
    drawText('Task Queue 任务队列', 249, 115, emerald(0.95), 10, 700);

    // Stack item
    if (phase === 0) {
      drawBox(36, 112, 74, 22, rgba(0.9), 'rgba(56,189,248,0.2)', 5);
      drawText('同步任务', 73, 123, '#f8fafc', 9.5, 600);
      drawArrow(120, 56, 162, 54, gold(0.9), 1.8);
      const u = (t * 0.85) % 1;
      drawGlowDot(120 + u * 42, 56 - u * 2, 3.5, gold(1), 10);
    } else if (phase === 1) {
      drawText('栈已空闲', 73, 90, muted(0.75), 9.5, 500);
      // I/O spinner + arrow down to Queue
      const ang = t * 5;
      ctx.beginPath();
      ctx.arc(204, 62, 7, ang, ang + Math.PI * 1.4);
      ctx.strokeStyle = gold(0.95);
      ctx.lineWidth = 2;
      ctx.stroke();
      drawText('fetch 完成', 260, 62, gold(0.9), 9.5, 600);
      drawArrow(249, 76, 249, 98, emerald(0.9), 1.8);
      const u = (t * 0.9) % 1;
      drawGlowDot(249, 76 + u * 22, 3.5, emerald(1), 10);
      drawBox(186, 124, 58, 16, emerald(0.9), 'rgba(52,211,153,0.2)', 4);
      drawText('回调 cb', 215, 132, '#f8fafc', 9, 600);
    } else {
      // Phase 2: Event Loop pulls callback into stack
      drawBox(36, 112, 74, 22, emerald(0.95), 'rgba(52,211,153,0.24)', 5);
      drawText('执行回调 cb', 73, 123, emerald(0.95), 9.5, 700);
      drawArrow(162, 124, 124, 124, emerald(0.95), 2);
      const u = (t * 0.9) % 1;
      drawGlowDot(162 - u * 38, 124, 3.5, emerald(1), 10);
    }

    // Center rotating Event Loop badge
    const lx = 143;
    const ly = 90;
    const rot = t * 2.5;
    ctx.beginPath();
    ctx.arc(lx, ly, 14, rot, rot + Math.PI * 1.5);
    ctx.strokeStyle = phase === 2 ? emerald(0.95) : rgba(0.75);
    ctx.lineWidth = 2;
    ctx.stroke();
    drawText('Loop', lx, ly, '#f8fafc', 8.5, 700);

    const caption =
      phase === 0
        ? '主线程执行同步代码，耗时 I/O 丢给后台不阻塞'
        : phase === 1
          ? '后台 I/O 完成后，将回调函数排入任务队列等待'
          : '调用栈一空，Event Loop 立即拉取回调进栈执行';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'gradient-descent': (dc) => {
    const { ctx, t, phase, accent, gold, rose, emerald, muted, drawText, drawArrow, drawGlowDot } = dc;

    // Loss curve function: y = 136 - 0.0046 * (x - 192)^2  (valley at x=192, y=136)
    const lossY = (x: number) => 136 - 0.0042 * (x - 192) * (x - 192);
    const slope = (x: number) => -0.0084 * (x - 192); // dy/dx in canvas coords

    // Axes
    ctx.strokeStyle = muted(0.45);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(42, 32);
    ctx.lineTo(42, 148);
    ctx.lineTo(332, 148);
    ctx.stroke();
    drawText('Loss 损失', 70, 32, muted(0.9), 9.5, 600);
    drawText('参数 w', 316, 138, muted(0.9), 9.5, 600);

    // Draw valley curve
    ctx.beginPath();
    for (let x = 52; x <= 324; x += 2) {
      const y = lossY(x);
      if (x === 52) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Target minimum marker
    drawGlowDot(192, 136, 4, emerald(0.95), 12);
    drawText('最低点', 192, 155, emerald(0.95), 9.5, 700);

    // Ball x position per phase
    const u = (t * 0.55) % 1;
    let bx = 76;
    if (phase === 0) {
      bx = 76 + Math.sin(t * 2) * 8;
    } else if (phase === 1) {
      bx = 82 + u * 86;
    } else {
      bx = 168 + Math.min(1, u * 1.4) * 24;
    }
    const by = lossY(bx);

    // Tangent line at ball
    const m = slope(bx);
    const dx = 28;
    ctx.beginPath();
    ctx.moveTo(bx - dx, by - m * dx);
    ctx.lineTo(bx + dx, by + m * dx);
    ctx.strokeStyle = rose(0.8);
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Step arrow toward minimum
    if (Math.abs(192 - bx) > 8) {
      drawArrow(bx + 6, by + 4, bx + 32, by + m * 26 + 4, gold(0.95), 2);
      drawText('-η·∇L', bx + 28, by - 14, gold(0.95), 9.5, 700);
    }

    // Rolling ball
    drawGlowDot(bx, by, 6, phase === 2 ? emerald(1) : gold(1), 14);

    const caption =
      phase === 0
        ? '在损失曲面求导计算斜率，找到最陡下坡方向'
        : phase === 1
          ? '沿负梯度方向迭代更新参数，误差一步步缩小'
          : '随着坡度变缓，步长自然收敛于全局最优解';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  backprop: (dc) => {
    const { ctx, t, phase, accent, rgba, gold, rose, emerald, muted, drawText, drawBox, drawPill, drawGlowDot } = dc;

    drawPill(
      phase === 0 ? '① 前向传播：计算预测与误差' : phase === 1 ? '② 反向传播：链式法则回传梯度' : '③ 更新权重：误差显著收敛',
      180,
      24,
      phase === 1 ? rose(0.9) : phase === 2 ? emerald(0.9) : rgba(0.85)
    );

    const layers = [
      [
        { x: 60, y: 74 },
        { x: 60, y: 118 },
      ],
      [
        { x: 148, y: 58 },
        { x: 148, y: 96 },
        { x: 148, y: 134 },
      ],
      [
        { x: 236, y: 74 },
        { x: 236, y: 118 },
      ],
    ];

    const u = (t * 0.9) % 1;

    // Draw edges & flowing signals
    for (let l = 0; l < 2; l++) {
      for (const a of layers[l]) {
        for (const b of layers[l + 1]) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = phase === 2 ? emerald(0.65) : phase === 1 ? rose(0.45) : muted(0.4);
          ctx.lineWidth = phase === 2 ? 2.1 : 1.2;
          ctx.stroke();

          // Signal pulses
          if (phase === 0) {
            const px = a.x + (b.x - a.x) * u;
            const py = a.y + (b.y - a.y) * u;
            drawGlowDot(px, py, 2.4, accent, 7);
          } else if (phase === 1) {
            const px = b.x + (a.x - b.x) * u;
            const py = b.y + (a.y - b.y) * u;
            drawGlowDot(px, py, 2.6, rose(1), 9);
          }
        }
      }
    }

    // Draw nodes
    const layerNames = ['输入层', '隐藏层', '输出层'];
    layers.forEach((nodes, idx) => {
      drawText(layerNames[idx], nodes[0].x, 152, muted(0.85), 9.5, 600);
      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fill();
        ctx.strokeStyle = phase === 1 ? rose(0.9) : phase === 2 ? emerald(0.95) : accent;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    });

    // Loss box on right
    const lossH = phase === 2 ? 26 : 42;
    const lossY = 96 - lossH / 2;
    drawBox(278, lossY, 54, lossH, phase === 2 ? emerald(0.9) : rose(0.9), phase === 2 ? 'rgba(52,211,153,0.16)' : 'rgba(244,63,94,0.18)', 6);
    drawText('Loss', 305, 96 - 5, '#f8fafc', 10, 700);
    drawText(phase === 2 ? '0.04 ↓' : '0.82', 305, 96 + 7, phase === 2 ? emerald(0.95) : rose(0.95), 9.5, 700);

    // Connect output to Loss
    ctx.strokeStyle = phase === 1 ? rose(0.9) : muted(0.5);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(244, 74);
    ctx.lineTo(278, 92);
    ctx.moveTo(244, 118);
    ctx.lineTo(278, 100);
    ctx.stroke();

    if (phase === 1) {
      drawText('∂L/∂w', 192, 46, gold(0.95), 10, 700);
    }

    const caption =
      phase === 0
        ? '数据从左向右前向传播，算出预测值与误差 Loss'
        : phase === 1
          ? '误差从右向左反向传播，精准追责每个权重责任'
          : '各层权重按梯度微调，网络预测越来越准';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },

  'attention-transformer': (dc) => {
    const { ctx, t, phase, accent, rgba, gold, emerald, muted, drawText, drawBox, drawPill, drawGlowDot } = dc;

    const tokens = [
      { label: '猫', x: 64, weight: 0.78 },
      { label: '追', x: 138, weight: 0.08 },
      { label: '老鼠', x: 214, weight: 0.14 },
      { label: '它', x: 294, weight: 1.0 },
    ];
    const ty = 46;

    // Draw token boxes
    tokens.forEach((tk, i) => {
      const isQuery = i === 3;
      const isTarget = i === 0 && phase >= 1;
      const stroke = isQuery ? gold(0.95) : isTarget ? emerald(0.95) : rgba(0.75);
      const fill = isQuery
        ? 'rgba(251,191,36,0.18)'
        : isTarget
          ? 'rgba(52,211,153,0.2)'
          : 'rgba(15,23,42,0.85)';
      drawBox(tk.x - 24, ty - 14, 48, 28, stroke, fill, 6);
      drawText(tk.label, tk.x, ty, '#f8fafc', 11.5, 700);
    });
    drawText('Query', 294, 23, gold(0.95), 9.5, 700);

    // Curved attention arcs from "它" (x=294) to each previous token
    const u = (t * 0.75) % 1;
    for (let i = 0; i < 3; i++) {
      const tk = tokens[i];
      const w = phase === 0 ? 0.33 : tk.weight;
      const arcDepth = 36 + (2 - i) * 18;
      const midX = (tk.x + 294) / 2;
      const midY = ty + 14 + arcDepth;

      ctx.beginPath();
      ctx.moveTo(294, ty + 14);
      ctx.quadraticCurveTo(midX, midY, tk.x, ty + 14);
      ctx.strokeStyle = i === 0 && phase >= 1 ? gold(0.95) : i === 0 ? accent : muted(0.35 + w);
      ctx.lineWidth = 1 + w * 3.8;
      ctx.stroke();

      // Animated pulse on strong arc(s)
      if (phase === 0 || i === 0) {
        const inv = 1 - u;
        const px = inv * inv * 294 + 2 * inv * u * midX + u * u * tk.x;
        const py = inv * inv * (ty + 14) + 2 * inv * u * midY + u * u * (ty + 14);
        drawGlowDot(px, py, i === 0 ? 3.8 : 2.5, i === 0 && phase >= 1 ? gold(1) : accent, 10);
      }

      // Weight readout below each target token
      if (phase >= 1) {
        drawText(
          `${Math.round(tk.weight * 100)}%`,
          tk.x,
          ty + 26,
          i === 0 ? emerald(0.95) : muted(0.75),
          9.5,
          i === 0 ? 700 : 500
        );
      }
    }

    // Bottom formula pipeline pill
    drawPill(
      phase === 0 ? 'Q · Kᵀ 计算所有词的相关度' : phase === 1 ? 'Softmax 聚焦："它" 78% 指向 "猫"' : '加权融合 V → 并行捕获长距语义',
      180,
      142,
      phase === 2 ? emerald(0.9) : phase === 1 ? gold(0.9) : rgba(0.85)
    );

    const caption =
      phase === 0
        ? '每个词向全句广播 Query，并行比对所有 Key'
        : phase === 1
          ? '注意力权重自动聚焦关键实体（“它”强关联“猫”）'
          : '无需逐词排队，一步融合全局上下文语义';
    drawText(caption, 180, 172, muted(0.95), 10.5, 500);
  },
};
