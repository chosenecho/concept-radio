import { brushes, ease, ink, teal, red, gold, paper } from '../core/shared.mjs'

export const alt = '左侧卡片里五个灰条一样大、一样灰，视线漫无目的地来回打转；右侧同一批色块经主标题放大加深、正文缩细淡化、底部按钮提亮后，视线瞬间按从主到次的顺序直达行动按钮。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function lerp(a, b, u) {
  return a + (b - a) * u
}

function drawEyeCursor(ctx, b, x, y, ringColor, alpha = 1) {
  if (alpha <= 0.01) return
  const { oval } = b
  ctx.save()
  ctx.globalAlpha = alpha
  oval(x, y, 13, 13, '#fffdf5cc', ringColor, 2.6)
  oval(x, y, 5, 5, ringColor)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm editorial backdrop + desk surface
  box(0, 0, 640, 330, 0, grad(0, 0, 0, 330, '#ddeae2', '#f2efe0'))
  box(0, 330, 640, 70, 0, '#eadcc3')
  paint('M0 330H640', null, '#d4c3a4', 2)

  const cardW = 240, cardH = 278, cardY = 34
  const leftX = 48, rightX = 352

  // Card ground shadows
  oval(leftX + cardW / 2, cardY + cardH + 14, 110, 10, '#8c765830')
  oval(rightX + cardW / 2, cardY + cardH + 14, 110, 10, '#8c765830')

  // Card frames
  box(leftX, cardY, cardW, cardH, 16, paper, ink, 3)
  box(rightX, cardY, cardW, cardH, 16, paper, ink, 3)

  // --- LEFT CARD: NO HIERARCHY (5 identical flat gray blocks) ---
  const flatBarX = leftX + 26
  const flatBarW = 188
  const flatBarH = 28
  const flatYs = [62, 108, 154, 200, 246]
  const flatColor = '#bcc5c0'
  const flatStroke = '#9aa6a0'

  for (let i = 0; i < 5; i++) {
    box(flatBarX, flatYs[i], flatBarW, flatBarH, 6, flatColor, flatStroke, 1.8)
  }

  // Aimless wandering gaze trail on left card (p = 0.06..0.44, stays faintly visible after)
  const wanderU = ease(.06, .42, p)
  const wanderPts = [
    [leftX + 120, 168],
    [leftX + 76, 76],
    [leftX + 180, 214],
    [leftX + 64, 260],
    [leftX + 178, 122],
    [leftX + 102, 168],
  ]
  if (wanderU > 0.01) {
    const totalSegs = wanderPts.length - 1
    const segPos = wanderU * totalSegs
    const activeSeg = Math.min(totalSegs - 1, Math.floor(segPos))
    const segFrac = segPos - activeSeg

    ctx.save()
    ctx.strokeStyle = red
    ctx.lineWidth = 2.4
    ctx.setLineDash([5, 5])
    ctx.globalAlpha = p < .46 ? 0.85 : 0.45
    ctx.beginPath()
    ctx.moveTo(wanderPts[0][0], wanderPts[0][1])
    for (let i = 0; i < activeSeg; i++) {
      ctx.lineTo(wanderPts[i + 1][0], wanderPts[i + 1][1])
    }
    const cx = lerp(wanderPts[activeSeg][0], wanderPts[activeSeg + 1][0], segFrac)
    const cy = lerp(wanderPts[activeSeg][1], wanderPts[activeSeg + 1][1], segFrac)
    ctx.lineTo(cx, cy)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()

    // Eye cursor active during left scan, softly resting after
    drawEyeCursor(ctx, b, cx, cy, red, p < .46 ? 1 : 0.55)
  }

  // --- RIGHT CARD: CLEAR VISUAL HIERARCHY ---
  // Starts identical to left card, then morphs cleanly (p = 0.24..0.52)
  const morphU = ease(.24, .52, p)

  // Block 1: Hero Headline (grows tall, deep ink, gold left accent)
  const b1x = rightX + 26
  const b1y = lerp(62, 56, morphU)
  const b1w = lerp(188, 188, morphU)
  const b1h = lerp(28, 56, morphU)
  box(b1x, b1y, b1w, b1h, 8, morphU > 0.45 ? ink : flatColor, ink, lerp(1.8, 2.8, morphU))
  if (morphU > 0.35) {
    const accA = ease(.35, .52, p)
    ctx.save()
    ctx.globalAlpha = accA
    box(b1x + 8, b1y + 10, 8, b1h - 20, 4, gold)
    box(b1x + 26, b1y + 14, 118, 12, 5, '#fffdf5e6')
    box(b1x + 26, b1y + 32, 82, 9, 4, '#b8d6d0cc')
    ctx.restore()
  }

  // Block 2 & 3: Quiet secondary body lines (shrink, soften, tuck neatly)
  const b2y = lerp(108, 134, morphU)
  const b2w = lerp(188, 172, morphU)
  const b2h = lerp(28, 13, morphU)
  box(rightX + 26, b2y, b2w, b2h, 5, morphU > 0.45 ? '#cdd6d1' : flatColor, morphU > 0.45 ? '#b3c0b9' : flatStroke, 1.5)

  const b3y = lerp(154, 158, morphU)
  const b3w = lerp(188, 146, morphU)
  const b3h = lerp(28, 13, morphU)
  box(rightX + 26, b3y, b3w, b3h, 5, morphU > 0.45 ? '#d5ddd8' : flatColor, morphU > 0.45 ? '#bcc7c1' : flatStroke, 1.5)

  // Block 4: Tertiary muted caption strip
  const b4y = lerp(200, 182, morphU)
  const b4w = lerp(188, 102, morphU)
  const b4h = lerp(28, 10, morphU)
  box(rightX + 26, b4y, b4w, b4h, 4, morphU > 0.45 ? '#dfe5e1' : flatColor, morphU > 0.45 ? '#c8d1cc' : flatStroke, 1.4)

  // Block 5: Vivid CTA Action Button (compact red pill anchored bottom-right)
  const b5x = lerp(rightX + 26, rightX + 94, morphU)
  const b5y = lerp(246, 234, morphU)
  const b5w = lerp(188, 120, morphU)
  const b5h = lerp(28, 44, morphU)
  const ctaGlow = ease(.70, .78, p)
  if (ctaGlow > 0.01) {
    ctx.save()
    ctx.globalAlpha = ctaGlow * 0.35
    box(b5x - 6, b5y - 6, b5w + 12, b5h + 12, 26, red)
    ctx.restore()
  }
  box(b5x, b5y, b5w, b5h, lerp(6, 22, morphU), morphU > 0.45 ? red : flatColor, ink, lerp(1.8, 2.6, morphU))
  // Crisp right-pointing chevron inside CTA (zero text)
  if (morphU > 0.5) {
    ctx.save()
    ctx.globalAlpha = ease(.50, .62, p)
    const midX = b5x + b5w / 2
    const midY = b5y + b5h / 2
    paint(`M${midX - 16} ${midY}H${midX + 12}M${midX + 4} ${midY - 8}L${midX + 13} ${midY}L${midX + 4} ${midY + 8}`, null, paper, 3.2)
    ctx.restore()
  }

  // --- RIGHT CARD: CLEAN 1 -> 2 -> 3 GUIDED GAZE PATH (p = 0.54..0.76) ---
  const pathU = ease(.54, .76, p)
  const stops = [
    { x: rightX + 120, y: 84, r: 14 },  // Hero headline
    { x: rightX + 100, y: 152, r: 10 }, // Secondary body
    { x: rightX + 154, y: 256, r: 12 }, // Vivid CTA
  ]

  if (pathU > 0.01) {
    const seg1 = Math.min(1, pathU * 2)
    const seg2 = Math.max(0, (pathU - 0.5) * 2)

    ctx.save()
    ctx.strokeStyle = teal
    ctx.lineWidth = 3.2
    ctx.beginPath()
    ctx.moveTo(stops[0].x, stops[0].y)
    const p1x = lerp(stops[0].x, stops[1].x, seg1)
    const p1y = lerp(stops[0].y, stops[1].y, seg1)
    ctx.lineTo(p1x, p1y)
    let curX = p1x, curY = p1y
    if (seg2 > 0) {
      curX = lerp(stops[1].x, stops[2].x, seg2)
      curY = lerp(stops[1].y, stops[2].y, seg2)
      ctx.lineTo(curX, curY)
    }
    ctx.stroke()

    // Stop anchor rings (sized by hierarchy weight: large -> medium -> bright target)
    oval(stops[0].x, stops[0].y, stops[0].r, stops[0].r, '#32877c33', teal, 2.8)
    oval(stops[0].x, stops[0].y, 5, 5, gold)

    if (seg1 >= 0.95) {
      oval(stops[1].x, stops[1].y, stops[1].r, stops[1].r, '#32877c26', teal, 2.4)
      oval(stops[1].x, stops[1].y, 4, 4, teal)
    }
    if (seg2 >= 0.92) {
      oval(stops[2].x, stops[2].y, stops[2].r, stops[2].r, '#fffae955', gold, 3)
    }
    ctx.restore()

    drawEyeCursor(ctx, b, curX, curY, teal, 1)
  }

  // Bottom desk summary badges (Left: chaotic squiggle; Right: clean descending 3-step bars)
  const badgeA = ease(.64, .76, p)
  if (badgeA > 0.01) {
    ctx.save()
    ctx.globalAlpha = badgeA
    // Left: tangled red scribble
    paint('M134 364Q150 344 166 364Q182 382 198 358Q184 342 164 368', null, red, 3)
    // Right: clean 3-dot hierarchy arrow
    oval(434, 362, 8, 8, ink)
    paint('M446 362H460', null, teal, 2.6)
    oval(472, 362, 5.5, 5.5, '#8fa39e')
    paint('M482 362H496', null, teal, 2.6)
    oval(508, 362, 7.5, 7.5, red)
    ctx.restore()
  }
}
