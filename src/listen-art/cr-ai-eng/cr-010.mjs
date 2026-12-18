import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两套完全相同的AI处理器都在写周报：左侧托盘塞满杂乱无章的聊天记录与无关碎片，输出的周报歪斜凌乱并亮起红叉；右侧经过上下文工程筛选，滤除灰色噪音、只整齐放入任务清单、版式模板与关键数据三张核心卡片，输出清晰齐整的周报并亮起青色对勾。'
export const beats = [[0, 0], [2, .25], [5, .55], [6, .78]]

function drawCheck(paint, cx, cy, s, col) {
  paint(`M${cx - 7 * s} ${cy + 1 * s}L${cx - 2 * s} ${cy + 6 * s}L${cx + 8 * s} ${cy - 6 * s}`, null, col, 3)
}

function drawCross(paint, cx, cy, s, col) {
  paint(`M${cx - 6 * s} ${cy - 6 * s}L${cx + 6 * s} ${cy + 6 * s}M${cx + 6 * s} ${cy - 6 * s}L${cx - 6 * s} ${cy + 6 * s}`, null, col, 3)
}

function drawProcessor(paint, box, oval, cx, cy, accent) {
  box(cx - 32, cy - 18, 64, 36, 10, '#294c48', ink, 2.5)
  oval(cx, cy, 11, 11, accent, paper, 2)
  paint(`M${cx - 22} ${cy}H${cx - 14}M${cx + 14} ${cy}H${cx + 22}`, null, paper, 2.2)
}

export function draw(ctx, p) {
  const { paint, box, oval, grad, at } = brushes(ctx)

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 314, 0, grad(0, 0, 0, 314, '#ddeae2', '#f2efe0'))
  box(0, 314, 640, 86, 0, '#eadcc3')
  paint('M0 314H640', null, '#d4c3a4', 2)

  // Center subtle divider separating Left (Raw Dump) vs Right (Context Engineering)
  paint('M320 26V376', null, '#c7b89c', 2)

  // Phase curves (all 100% settled by p = 0.76)
  const loadLeftU = ease(0.06, 0.34, p)
  const outLeftU = ease(0.36, 0.58, p)
  const outRightU = ease(0.52, 0.75, p)

  // ========================================================
  // LEFT LANE: Overflowing Unfiltered Chat Dump -> Messy Report
  // ========================================================
  const lx = 160
  // Input tray frame (x: 52..268, y: 36..152)
  box(52, 36, 216, 116, 14, '#e9e2ce', ink, 2.5)

  // Cluttered gray/beige chat scraps piled strictly inside left tray borders
  const scraps = [
    { x: 96, y: 68, w: 52, h: 22, a: -0.16, c: '#bfb8a6' },
    { x: 156, y: 64, w: 58, h: 24, a: 0.14, c: '#c8bfa9' },
    { x: 218, y: 78, w: 50, h: 22, a: -0.20, c: '#b3ad9c' },
    { x: 98, y: 108, w: 56, h: 22, a: 0.18, c: '#c2b9a3' },
    { x: 164, y: 112, w: 54, h: 22, a: -0.12, c: '#b8b19f' },
    { x: 134, y: 86, w: 48, h: 22, a: 0.24, c: '#aba595' },
    { x: 216, y: 118, w: 48, h: 20, a: 0.16, c: '#c9c1ad' },
  ]
  scraps.forEach((s, i) => {
    const u = ease(0.04 + i * 0.03, 0.22 + i * 0.03, p)
    if (u <= 0.01) return
    ctx.save()
    ctx.globalAlpha = u
    at(s.x, s.y - (1 - u) * 26, () => {
      box(-s.w / 2, -s.h / 2, s.w, s.h, 6, s.c, ink, 1.8)
      paint(`M${-s.w / 2 + 8} -2H${s.w / 2 - 12}M${-s.w / 2 + 8} 4H${s.w / 2 - 20}`, null, '#6b675c', 1.8)
    }, s.a)
    ctx.restore()
  })

  // One buried useful teal card half-hidden under the scraps
  if (loadLeftU > 0.1) {
    ctx.save()
    ctx.globalAlpha = Math.min(1, loadLeftU)
    at(126, 94, () => {
      box(-20, -13, 40, 26, 5, '#6ba59c', ink, 1.8)
      paint('M-11 -3H11M-11 4H5', null, paper, 2)
    }, -0.28)
    ctx.restore()
  }

  // Funnel arrow down to Left AI processor
  paint(`M${lx} 152V182M${lx - 6} 175L${lx} 183L${lx + 6} 175`, null, '#8f846f', 2.6)
  drawProcessor(paint, box, oval, lx, 204, outLeftU > 0.4 ? red : '#9ab2ab')
  paint(`M${lx} 222V250M${lx - 6} 243L${lx} 251L${lx + 6} 243`, null, outLeftU > 0.4 ? red : '#8f846f', 2.6)

  // Left Output: Crooked, Smudged Weekly Report on tabletop
  const repLY = 262
  box(lx - 70, repLY + 6, 140, 104, 10, '#8c765824')
  at(lx, repLY + 54, () => {
    box(-68, -50, 136, 100, 10, paper, ink, 2.5)
    if (outLeftU > 0.01) {
      ctx.save()
      ctx.globalAlpha = outLeftU
      // Crooked smudged lines & red blotches
      paint('M-50 -30L18 -24M-46 -12L36 -18M-52 8L22 14M-44 26L14 20', null, '#9a9280', 3.4)
      paint('M-48 -2L30 -6', null, red, 3.2)
      oval(-26, 22, 14, 7, '#c04b2b44')
      // Red X badge
      oval(44, -26, 15, 15, '#f6ded6', red, 2.4)
      drawCross(paint, 44, -26, 0.9, red)
      ctx.restore()
    }
  }, outLeftU * -0.05)

  // ========================================================
  // RIGHT LANE: Curated 3-Card Tray (Noise Filtered Out) -> Crisp Report
  // ========================================================
  const rx = 468
  // Clean 3-slot structured tray
  box(356, 36, 224, 116, 14, '#e6f2ee', ink, 2.5)

  // Filtered-out gray noise scraps deflected to far right chute
  const rejectU = ease(0.24, 0.48, p)
  if (rejectU > 0.01) {
    const dropX = 598
    const dropY1 = 68 + rejectU * 48
    const dropY2 = 96 + rejectU * 54
    ctx.save()
    ctx.globalAlpha = 1
    at(dropX, dropY1, () => {
      box(-14, -9, 28, 18, 4, '#beb7a4', ink, 1.6)
    }, 0.35)
    at(dropX - 4, dropY2, () => {
      box(-13, -8, 26, 16, 4, '#b3ad9c', ink, 1.6)
    }, -0.25)
    // Deflection arc arrow
    paint('M578 58Q596 58 598 76', null, '#9a8e79', 2)
    ctx.restore()
  }

  // 3 Curated Context Cards sliding cleanly into their 3 slots:
  // Card 1: Weekly Tasks (Checklist)
  const c1U = ease(0.24, 0.38, p)
  if (c1U > 0.01) {
    const dy = (1 - c1U) * -18
    ctx.save()
    ctx.globalAlpha = c1U
    box(368, 52 + dy, 60, 84, 8, paper, ink, 2.2)
    box(368, 52 + dy, 60, 16, 8, teal, ink, 2)
    for (let i = 0; i < 3; i++) {
      const cy = 82 + i * 18 + dy
      oval(381, cy, 4.5, 4.5, teal, ink, 1.5)
      paint(`M391 ${cy}H417`, null, ink, 2.2)
    }
    ctx.restore()
  }

  // Card 2: Format Template (Grid Layout)
  const c2U = ease(0.32, 0.46, p)
  if (c2U > 0.01) {
    const dy = (1 - c2U) * -18
    ctx.save()
    ctx.globalAlpha = c2U
    box(438, 52 + dy, 60, 84, 8, paper, ink, 2.2)
    box(438, 52 + dy, 60, 16, 8, gold, ink, 2)
    box(446, 76 + dy, 44, 16, 4, '#f3e8c8', ink, 1.6)
    box(446, 98 + dy, 20, 28, 4, '#dfece7', ink, 1.6)
    box(470, 98 + dy, 20, 28, 4, '#dfece7', ink, 1.6)
    ctx.restore()
  }

  // Card 3: Key Data (Bar Chart)
  const c3U = ease(0.40, 0.54, p)
  if (c3U > 0.01) {
    const dy = (1 - c3U) * -18
    ctx.save()
    ctx.globalAlpha = c3U
    box(508, 52 + dy, 60, 84, 8, paper, ink, 2.2)
    box(508, 52 + dy, 60, 16, 8, teal, ink, 2)
    box(517, 108 + dy, 10, 18, 3, '#7cb2a8', ink, 1.6)
    box(533, 94 + dy, 10, 32, 3, gold, ink, 1.6)
    box(549, 80 + dy, 10, 46, 3, teal, ink, 1.6)
    ctx.restore()
  }

  // Funnel arrow down to Right AI processor (identical processor!)
  paint(`M${rx} 152V182M${rx - 6} 175L${rx} 183L${rx + 6} 175`, null, teal, 2.6)
  drawProcessor(paint, box, oval, rx, 204, outRightU > 0.4 ? teal : '#9ab2ab')
  paint(`M${rx} 222V250M${rx - 6} 243L${rx} 251L${rx + 6} 243`, null, outRightU > 0.4 ? teal : '#8f846f', 2.6)

  // Right Output: Crisp, Structured Weekly Report on tabletop
  box(rx - 70, repLY + 6, 140, 104, 10, '#8c765824')
  box(rx - 68, repLY + 4, 136, 100, 10, paper, ink, 2.5)
  if (outRightU > 0.01) {
    ctx.save()
    ctx.globalAlpha = outRightU
    // Crisp header bar
    box(rx - 56, repLY + 16, 72, 12, 5, teal, ink, 1.8)
    // Neat left bullet lines
    paint(`M${rx - 56} ${repLY + 42}H${rx - 8}M${rx - 56} ${repLY + 56}H${rx - 14}M${rx - 56} ${repLY + 70}H${rx - 10}M${rx - 56} ${repLY + 84}H${rx - 22}`, null, ink, 2.6)
    // Neat right mini bar chart
    box(rx + 6, repLY + 68, 12, 20, 3, '#7cb2a8', ink, 1.6)
    box(rx + 22, repLY + 56, 12, 32, 3, gold, ink, 1.6)
    box(rx + 38, repLY + 46, 12, 42, 3, teal, ink, 1.6)
    // Teal Check badge
    oval(rx + 46, repLY + 24, 15, 15, '#dff2ec', teal, 2.4)
    drawCheck(paint, rx + 46, repLY + 24, 0.9, teal)
    ctx.restore()
  }
}
