import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '图表上方高悬着精致庞大的红色老巨头，沿高端缓坡缓慢前行；左下角一只简陋轻巧的青色小苗不断迭代爬坡，顺着陡峭曲线冲破主流需求线并反超，把高位巨头甩在身后。'
export const beats = [[0, 0], [2, .28], [4, .56], [6, .78]]

function drawRedGiant(ctx, b, x, y) {
  const { box, oval, paint } = b
  ctx.save()
  ctx.translate(x, y)
  // Soft shadow underneath floating giant
  oval(0, 32, 46, 8, '#8c765824')
  // Ornate heavy red citadel / bloated flagship body
  box(-42, -16, 84, 34, 8, red, ink, 2.8)
  // Excess gold trim & decorative battlements
  box(-34, -28, 22, 14, 3, '#d95b38', ink, 2.2)
  box(-8, -34, 24, 20, 3, '#d95b38', ink, 2.2)
  box(20, -26, 16, 12, 3, '#d95b38', ink, 2.2)
  // Heavy gold crown ornament on top
  paint('M-10 -34L-6 -46L2 -39L10 -46L14 -34Z', gold, ink, 2)
  // Three porthole windows
  oval(-22, 1, 5.5, 5.5, '#ffefa8', ink, 1.8)
  oval(0, 1, 5.5, 5.5, '#ffefa8', ink, 1.8)
  oval(22, 1, 5.5, 5.5, '#ffefa8', ink, 1.8)
  // Heavy bottom thruster/pillars
  box(-30, 18, 12, 8, 2, '#9e381d', ink, 2)
  box(18, 18, 12, 8, 2, '#9e381d', ink, 2)
  ctx.restore()
}

function drawTealSprout(ctx, b, x, y, growthU) {
  const { oval, paint } = b
  ctx.save()
  ctx.translate(x, y)
  const sc = 0.72 + 0.52 * growthU
  ctx.scale(sc, sc)

  // Glowing golden aura once it breaks through mainstream
  if (growthU > 0.65) {
    ctx.save()
    ctx.globalAlpha = (growthU - 0.65) / 0.35 * 0.55
    oval(0, -8, 26, 26, '#efae3955', gold, 2)
    ctx.restore()
  }

  // Stem
  paint('M0 10Q2 -4 0 -18', null, ink, 3.6)
  paint('M0 10Q2 -4 0 -18', null, teal, 2)
  // Left leaf
  paint('M0 -2Q-18 -14 -20 -2Q-14 8 0 0Z', teal, ink, 2.2)
  // Right leaf
  paint('M0 -6Q18 -18 20 -6Q14 4 0 -4Z', '#45a699', ink, 2.2)

  // Extra upper leaves & golden blossom as it iterates up
  if (growthU > 0.35) {
    const u2 = Math.min(1, (growthU - 0.35) / 0.4)
    ctx.save()
    ctx.scale(u2, u2)
    paint('M0 -14Q-14 -26 -14 -14Q-8 -8 0 -12Z', '#45a699', ink, 2)
    paint('M0 -16Q14 -28 14 -16Q8 -10 0 -14Z', teal, ink, 2)
    // Bright golden bloom at tip
    oval(0, -23, 6.5, 6.5, gold, ink, 2)
    ctx.restore()
  }
  ctx.restore()
}

function drawCrowdDot(ctx, b, x, y, convertedU) {
  const { oval, paint } = b
  const fill = convertedU > 0.5 ? teal : '#c7b89c'
  paint(`M${x - 7} ${y + 11}Q${x - 8} ${y + 2} ${x} ${y + 2}Q${x + 8} ${y + 2} ${x + 7} ${y + 11}Z`, fill, ink, 1.8)
  oval(x, y - 4, 4.8, 4.8, convertedU > 0.5 ? '#ffefa8' : paper, ink, 1.8)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm editorial backdrop + desk surface
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Ground shadow under main chart board
  oval(320, 330, 266, 9, '#8c765830')

  // Main warm-paper chart board (x: 38..602, y: 28..316)
  box(38, 28, 564, 288, 16, paper, ink, 3)

  // Chart coordinate box inside board
  const ox = 80, oy = 286, gw = 486, gh = 228

  // --- MAINSTREAM DEMAND BAND (gently rising zone across the middle) ---
  // Left edge: (ox+10, oy-94) -> Right edge: (ox+gw-8, oy-132)
  const mY0 = oy - 94, mY1 = oy - 132
  paint(
    `M${ox + 10} ${mY0 - 16}L${ox + gw - 8} ${mY1 - 16}L${ox + gw - 8} ${mY1 + 16}L${ox + 10} ${mY0 + 16}Z`,
    '#efae3926'
  )
  ctx.save()
  ctx.setLineDash([8, 6])
  paint(`M${ox + 10} ${mY0}L${ox + gw - 8} ${mY1}`, null, '#c88d1c', 2.8)
  ctx.restore()

  // Axes (Performance Y-axis & Time X-axis, zero text)
  paint(`M${ox} ${oy}V${oy - gh}`, null, ink, 2.8)
  paint(`M${ox - 7} ${oy - gh + 12}L${ox} ${oy - gh - 2}L${ox + 7} ${oy - gh + 12}`, null, ink, 2.8)
  paint(`M${ox} ${oy}H${ox + gw}`, null, ink, 2.8)
  paint(`M${ox + gw - 12} ${oy - 7}L${ox + gw + 2} ${oy}L${ox + gw - 12} ${oy + 7}`, null, ink, 2.8)

  // --- RED INCUMBENT GIANT TRAJECTORY (High-end, slow flat slope, overshooting mainstream) ---
  const giantU = ease(.04, .74, p)
  const gx0 = ox + 36, gy0 = oy - 162
  const gx1 = ox + 320, gy1 = oy - 196
  const gxNow = gx0 + (gx1 - gx0) * giantU
  const gyNow = gy0 + (gy1 - gy0) * giantU

  // Faint red trail behind the giant
  ctx.save()
  ctx.setLineDash([5, 5])
  paint(`M${gx0} ${gy0}L${gxNow.toFixed(1)} ${gyNow.toFixed(1)}`, null, '#c04b2b88', 3)
  ctx.restore()

  // --- TEAL DISRUPTOR STEEP TRAJECTORY (Starts tiny in bottom-left, climbs steep, breaks mainstream!) ---
  const dispU = ease(.06, .74, p)
  // Parametric steep accelerating curve: x goes from ox+28 to ox+446 (overtaking giant's x=320!)
  // y goes from oy-22 steeply up to oy-206!
  const dispPt = (u) => ({
    x: ox + 28 + 418 * u,
    y: oy - 22 - 186 * Math.pow(u, 1.48),
  })

  // Draw the steep teal trajectory curve up to dispU
  if (dispU > 0.01) {
    const steps = 28
    const segs = []
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * dispU
      const pt = dispPt(u)
      segs.push(`${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    }
    paint(segs.join(''), null, '#32877c33', 9)
    paint(segs.join(''), null, teal, 4.2)
  }

  // Iteration milestone dots along the steep climb (evenly spaced before the breakthrough)
  const milestones = [0.18, 0.36, 0.52]
  milestones.forEach((mu) => {
    if (dispU >= mu) {
      const pt = dispPt(mu)
      oval(pt.x, pt.y, 5.5, 5.5, paper, teal, 2.6)
    }
  })

  // Inflection breakthrough burst right where teal curve pierces the mainstream demand line (u = 0.635)
  const crossU = ease(.46, .56, p)
  const crossPt = dispPt(0.635)
  if (crossU > 0.02) {
    ctx.save()
    ctx.globalAlpha = crossU
    oval(crossPt.x, crossPt.y, 18, 18, '#efae3944', gold, 2.8)
    oval(crossPt.x, crossPt.y, 7, 7, gold, ink, 2.2)
    ctx.restore()
  }

  // Mainstream crowd silhouettes sitting along the mainstream demand line with generous spacing around crossPt
  // Once the disruptor crosses the line, mainstream users turn teal!
  const crowdXs = [ox + 88, ox + 178, ox + 356, ox + 436]
  crowdXs.forEach((cx, idx) => {
    const frac = (cx - (ox + 10)) / (gw - 18)
    const cy = mY0 + (mY1 - mY0) * frac
    const convU = idx >= 2 ? ease(.50 + (idx - 2) * 0.06, .62 + (idx - 2) * 0.06, p) : ease(.56, .66, p)
    drawCrowdDot(ctx, b, cx, cy, convU)
  })

  // Draw the Red Incumbent Giant (stranded high & left behind)
  drawRedGiant(ctx, b, gxNow, gyNow)

  // Draw the Teal Disruptor Sprout (climbing and blooming at the frontier!)
  const nowPt = dispPt(dispU)
  drawTealSprout(ctx, b, nowPt.x, nowPt.y, dispU)

  // --- OVERTAKE GAP CUE ON DESK (clear static contrast at p=0.78) ---
  const overtakeU = ease(.62, .75, p)
  if (overtakeU > 0.02) {
    ctx.save()
    ctx.globalAlpha = overtakeU
    // Crisp dashed vertical comparison drops on desk strip showing teal ahead of red
    oval(270, 358, 14, 14, '#fdf2ee', red, 2.6)
    oval(270, 358, 5, 5, red)
    paint('M294 358H356M346 350L358 358L346 366', null, teal, 3.2)
    oval(382, 358, 16, 16, '#eaf7f4', teal, 2.8)
    paint('M374 358L380 364L392 350', null, teal, 3.2)
    ctx.restore()
  }
}
