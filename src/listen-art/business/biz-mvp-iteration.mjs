import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上下两条跑道对照：上方瀑布路径花漫长时间憋大招造豪车，只拼出散装零件和半成品车壳，半路搁浅打叉；下方MVP路径从滑板、自行车、摩托到小汽车，每一步都能立刻载人上路，快速迭代直达终点旗打勾。'
export const beats = [[0, 0], [2, .24], [4, .52], [6, .78]]

function drawFinishFlag(ctx, b, x, roadY) {
  const { paint, box } = b
  paint(`M${x} ${roadY}V${roadY - 56}`, null, ink, 3)
  box(x, roadY - 56, 30, 20, 2, paper, ink, 2)
  // Checkered squares
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      if ((r + c) % 2 === 0) {
        box(x + c * 10, roadY - 56 + r * 10, 10, 10, 0, ink)
      }
    }
  }
}

function drawRider(ctx, b, cx, hipY, lean = 0, happy = true) {
  const { paint, oval } = b
  // Torso
  paint(`M${cx} ${hipY}L${cx + lean} ${hipY - 22}`, null, ink, 3.4)
  // Head
  oval(cx + lean, hipY - 30, 7.5, 7.5, happy ? '#f6cfa9' : '#e5c1a4', ink, 2.2)
  // Forward arm
  paint(`M${cx + lean * 0.7} ${hipY - 16}L${cx + lean + 11} ${hipY - 11}`, null, ink, 2.6)
}

function drawWheel(ctx, b, cx, cy, r, ang = 0) {
  const { oval, paint } = b
  oval(cx, cy, r, r, '#405855', ink, 2.4)
  oval(cx, cy, r * 0.45, r * 0.45, paper, ink, 1.8)
  b.at(cx, cy, () => {
    paint(`M${-r * 0.4} 0H${r * 0.4}M0 ${-r * 0.4}V${r * 0.4}`, null, ink, 1.4)
  }, ang)
}

function drawSkateboard(ctx, b, cx, roadY, ang) {
  const { box, paint } = b
  drawWheel(ctx, b, cx - 15, roadY - 5, 5, ang)
  drawWheel(ctx, b, cx + 15, roadY - 5, 5, ang)
  box(cx - 24, roadY - 14, 48, 6, 3, gold, ink, 2.2)
  // Rider legs standing on deck
  paint(`M${cx - 8} ${roadY - 14}L${cx - 2} ${roadY - 30}L${cx + 8} ${roadY - 14}`, null, ink, 2.8)
  drawRider(ctx, b, cx - 2, roadY - 30, 4, true)
}

function drawBicycle(ctx, b, cx, roadY, ang) {
  const { paint } = b
  drawWheel(ctx, b, cx - 20, roadY - 12, 12, ang)
  drawWheel(ctx, b, cx + 20, roadY - 12, 12, ang)
  // Frame triangle + handlebars
  paint(`M${cx - 20} ${roadY - 12}L${cx - 4} ${roadY - 28}H${cx + 12}L${cx + 20} ${roadY - 12}M${cx - 4} ${roadY - 28}L${cx + 2} ${roadY - 12}L${cx + 12} ${roadY - 28}`, null, teal, 2.8)
  paint(`M${cx + 10} ${roadY - 32}H${cx + 18}`, null, ink, 2.6)
  // Rider seated
  paint(`M${cx - 5} ${roadY - 30}L${cx + 2} ${roadY - 16}`, null, ink, 2.8)
  drawRider(ctx, b, cx - 5, roadY - 30, 8, true)
}

function drawMotorcycle(ctx, b, cx, roadY, ang) {
  const { paint, box } = b
  drawWheel(ctx, b, cx - 22, roadY - 13, 13, ang)
  drawWheel(ctx, b, cx + 22, roadY - 13, 13, ang)
  // Sleek body + windshield
  paint(`M${cx - 24} ${roadY - 16}L${cx - 10} ${roadY - 28}H${cx + 14}L${cx + 26} ${roadY - 18}L${cx + 12} ${roadY - 12}H${cx - 16}Z`, teal, ink, 2.4)
  box(cx - 12, roadY - 31, 18, 6, 3, gold, ink, 2)
  paint(`M${cx + 12} ${roadY - 28}L${cx + 19} ${roadY - 38}`, null, ink, 2.8)
  // Rider leaning forward
  paint(`M${cx - 5} ${roadY - 31}L${cx + 4} ${roadY - 19}`, null, ink, 2.8)
  drawRider(ctx, b, cx - 5, roadY - 31, 10, true)
}

function drawCompactCar(ctx, b, cx, roadY, ang) {
  const { paint, box, oval } = b
  // Car body
  paint(
    `M${cx - 42} ${roadY - 12}V${roadY - 28}Q${cx - 40} ${roadY - 34} ${cx - 26} ${roadY - 34}L${cx - 14} ${roadY - 52}H${cx + 16}L${cx + 30} ${roadY - 34}H${cx + 38}Q${cx + 44} ${roadY - 34} ${cx + 44} ${roadY - 26}V${roadY - 12}Z`,
    teal, ink, 2.6
  )
  // Cabin window with happy rider inside
  paint(`M${cx - 12} ${roadY - 48}H${cx + 13}L${cx + 23} ${roadY - 35}H${cx - 20}Z`, '#dff4f0', ink, 2)
  oval(cx + 2, roadY - 42, 6, 6, '#f6cfa9', ink, 1.8)
  // Golden racing stripe & headlight
  box(cx - 38, roadY - 25, 76, 6, 2, gold)
  oval(cx + 41, roadY - 24, 3.5, 4.5, '#fff4b8', ink, 1.6)
  // Wheels
  drawWheel(ctx, b, cx - 24, roadY - 12, 12, ang)
  drawWheel(ctx, b, cx + 24, roadY - 12, 12, ang)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + ground
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // ==================== TOP TRACK: BIG-BANG FAILURE PATH (憋大招造豪车半路搁浅) ====================
  const topRoadY = 166
  // Upper road strip
  box(36, topRoadY, 568, 12, 6, '#d9cbb2', ink, 2)
  drawFinishFlag(ctx, b, 562, topRoadY)

  // Dashed unreached road gap ahead of stalled shell
  ctx.save()
  ctx.strokeStyle = '#c04b2b77'
  ctx.lineWidth = 2.4
  ctx.setLineDash([6, 6])
  ctx.beginPath()
  ctx.moveTo(418, topRoadY - 18)
  ctx.lineTo(548, topRoadY - 18)
  ctx.stroke()
  ctx.restore()

  const top1A = ease(0.04, 0.14, p)
  const top2A = ease(0.16, 0.28, p)
  const top3A = ease(0.28, 0.42, p)
  const topFailA = ease(0.38, 0.48, p)

  // Stage 1: Single unusable loose wheel
  if (top1A > 0.01) {
    ctx.save()
    ctx.globalAlpha = top1A
    drawWheel(ctx, b, 98, topRoadY - 13, 13, 0)
    paint('M124 148H154M148 143L155 148L148 153', null, '#9c8f78', 2.2)
    ctx.restore()
  }

  // Stage 2: Bare chassis frame (still unrideable)
  if (top2A > 0.01) {
    ctx.save()
    ctx.globalAlpha = top2A
    box(176, topRoadY - 22, 64, 9, 3, '#b8a88e', ink, 2.2)
    drawWheel(ctx, b, 190, topRoadY - 11, 11, 0)
    drawWheel(ctx, b, 226, topRoadY - 11, 11, 0)
    paint('M252 148H282M276 143L283 148L276 153', null, '#9c8f78', 2.2)
    ctx.restore()
  }

  // Stage 3: Heavy half-built luxury shell stuck on jack stands (stalled halfway!)
  if (top3A > 0.01) {
    ctx.save()
    ctx.globalAlpha = top3A
    const sx = 354
    // Jack stands holding up unmovable shell
    paint(`M${sx - 28} ${topRoadY}L${sx - 22} ${topRoadY - 14}M${sx + 28} ${topRoadY}L${sx + 22} ${topRoadY - 14}`, null, ink, 3)
    // Heavy unfinished red-brown car shell (missing wheels & windows!)
    paint(
      `M${sx - 48} ${topRoadY - 14}V${topRoadY - 34}L${sx - 24} ${topRoadY - 56}H${sx + 20}L${sx + 40} ${topRoadY - 34}H${sx + 48}V${topRoadY - 14}Z`,
      '#d97b62', ink, 2.6
    )
    // Empty wheel arches
    oval(sx - 26, topRoadY - 14, 11, 10, '#ddeae2', ink, 2)
    oval(sx + 26, topRoadY - 14, 11, 10, '#ddeae2', ink, 2)

    // Stranded rider standing on foot beside the stalled shell
    paint(`M${sx - 64} ${topRoadY}L${sx - 60} ${topRoadY - 16}L${sx - 56} ${topRoadY}`, null, ink, 2.6)
    drawRider(ctx, b, sx - 60, topRoadY - 16, 0, false)
    ctx.restore()
  }

  // Stalled smoke puffs & Red X at the unreachable top finish
  if (topFailA > 0.02) {
    ctx.save()
    ctx.globalAlpha = topFailA
    // Stalled smoke clouds above engine hood
    oval(406, topRoadY - 50, 9, 7, '#c7bfb1', ink, 1.8)
    oval(418, topRoadY - 62, 12, 9, '#d8d0c2', ink, 1.8)
    // Red X badge above top finish flag
    oval(562, 82, 17, 17, '#fdf2ee', red, 2.8)
    paint('M554 74L570 90M570 74L554 90', null, red, 3.2)
    ctx.restore()
  }

  // Subtle horizontal track divider
  ctx.save()
  ctx.strokeStyle = '#b9aa8e88'
  ctx.lineWidth = 1.8
  ctx.setLineDash([7, 7])
  ctx.beginPath()
  ctx.moveTo(36, 206)
  ctx.lineTo(604, 206)
  ctx.stroke()
  ctx.restore()

  // ==================== BOTTOM TRACK: MVP ITERATION PATH (每一步都能立刻载人跑起来) ====================
  const botRoadY = 336
  drawFinishFlag(ctx, b, 562, botRoadY)

  const mvp1U = ease(0.12, 0.24, p)
  const mvp2U = ease(0.26, 0.38, p)
  const mvp3U = ease(0.40, 0.54, p)
  const mvp4U = ease(0.54, 0.72, p)
  const botDoneA = ease(0.68, 0.76, p)
  const spin = p * Math.PI * 10

  // Step 1: Skateboard (already riding!)
  if (mvp1U > 0.01) {
    ctx.save()
    ctx.globalAlpha = mvp1U
    const x1 = 76 + mvp1U * 22
    drawSkateboard(ctx, b, x1, botRoadY, spin)
    // Speed lines showing immediate usability
    paint(`M${x1 - 36} ${botRoadY - 22}H${x1 - 24}M${x1 - 40} ${botRoadY - 14}H${x1 - 28}`, null, teal, 2.2)
    ctx.restore()
  }

  // Evolution arrow 1 -> 2
  if (mvp2U > 0.05) {
    ctx.save()
    ctx.globalAlpha = mvp2U
    paint('M132 308Q150 296 168 308', null, gold, 3)
    paint('M162 301L170 308L161 313', null, gold, 3)
    const x2 = 188 + mvp2U * 24
    drawBicycle(ctx, b, x2, botRoadY, spin)
    ctx.restore()
  }

  // Evolution arrow 2 -> 3
  if (mvp3U > 0.05) {
    ctx.save()
    ctx.globalAlpha = mvp3U
    paint('M252 304Q272 290 292 304', null, gold, 3)
    paint('M286 297L294 304L285 309', null, gold, 3)
    const x3 = 314 + mvp3U * 24
    drawMotorcycle(ctx, b, x3, botRoadY, spin)
    ctx.restore()
  }

  // Evolution arrow 3 -> 4 + Compact Car arriving right at the finish flag!
  if (mvp4U > 0.05) {
    ctx.save()
    ctx.globalAlpha = mvp4U
    paint('M380 300Q400 286 420 300', null, gold, 3)
    paint('M414 293L422 300L413 305', null, gold, 3)
    const x4 = 448 + mvp4U * 42
    drawCompactCar(ctx, b, x4, botRoadY, spin)
    ctx.restore()
  }

  // Teal Checkmark badge above bottom finish flag + celebratory golden rays
  if (botDoneA > 0.02) {
    ctx.save()
    ctx.globalAlpha = botDoneA
    oval(562, 246, 17, 17, '#eaf7f4', teal, 2.8)
    paint('M553 246L560 253L573 238', null, teal, 3.4)
    // Little golden sparks around finish flag
    paint('M596 270L604 264M598 282H607M542 264L534 258', null, gold, 2.6)
    ctx.restore()
  }
}
