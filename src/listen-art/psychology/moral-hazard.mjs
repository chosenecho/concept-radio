import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两套完全相同的高空钢丝。左侧下方是光秃秃的硬地，走钢丝的小人双手紧握平衡杆、屈膝小步稳稳前行；右侧下方一旦拉起厚实弹性的青绿安全网兜底，小人立刻抛开平衡杆、大幅倾身大步腾跃，钢丝被踩得深深弯折却有恃无恐。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawTower(ctx, b, x, topY, floorY) {
  const { paint, box } = b
  // Main post
  box(x - 7, topY, 14, floorY - topY, 4, '#5a7874', ink, 2.4)
  // Top cap
  box(x - 13, topY - 8, 26, 12, 4, '#3a5753', ink, 2.2)
  // Diagonal brace
  paint(`M${x - 7} ${floorY - 40}L${x - 20} ${floorY}M${x + 7} ${floorY - 40}L${x + 20} ${floorY}`, null, ink, 2.4)
}

function drawSafetyNet(ctx, b, x1, x2, y, deployT, bounce = 0) {
  if (deployT <= 0.01) return
  const { paint, oval } = b
  const midX = (x1 + x2) / 2
  const span = (x2 - x1) * deployT
  const sx = midX - span / 2
  const ex = midX + span / 2
  const sag = 34 * deployT + bounce * 16

  ctx.save()
  ctx.globalAlpha = Math.min(1, deployT * 1.4)

  // Soft translucent net body
  paint(
    `M${sx} ${y}Q${midX} ${y + sag} ${ex} ${y}L${ex} ${y + 18}Q${midX} ${y + sag + 22} ${sx} ${y + 18}Z`,
    '#6cc2b366',
    teal,
    3
  )

  // Crisp woven diamond/vertical mesh lines
  const cols = 8
  for (let i = 1; i < cols; i++) {
    const u = i / cols
    const mx = sx + (ex - sx) * u
    const curveY = y + 4 * u * (1 - u) * sag
    paint(`M${mx.toFixed(1)} ${curveY.toFixed(1)}L${mx.toFixed(1)} ${(curveY + 18).toFixed(1)}`, null, teal, 1.8)
  }
  // Horizontal mid-cord
  paint(`M${sx} ${y + 9}Q${midX} ${y + sag + 11} ${ex} ${y + 9}`, null, teal, 2)

  // Thick gold anchor rings on both towers
  oval(sx, y + 6, 6.5, 6.5, gold, ink, 2)
  oval(ex, y + 6, 6.5, 6.5, gold, ink, 2)

  ctx.restore()
}

function drawCarefulWalker(ctx, b, x, wireY, stepPhase) {
  const { paint, box, oval } = b
  ctx.save()
  ctx.translate(x, wireY)

  const sway = Math.sin(stepPhase * Math.PI * 2) * 0.045
  const stride = Math.sin(stepPhase * Math.PI * 4) * 5

  // Feet carefully placed on the wire
  paint(`M-3 -24L${-4 - stride} -2`, null, ink, 4.8)
  paint(`M3 -24L${4 + stride} -2`, null, ink, 4.8)

  // Slightly crouched careful torso
  ctx.save()
  ctx.translate(0, -24)
  ctx.rotate(sway)
  box(-11, -30, 22, 32, 9, teal, ink, 2.4)

  // Both arms holding long balancing pole steadily
  paint('M-10 -20L-26 -14M10 -20L26 -14', null, ink, 4)
  // Long golden balancing pole
  paint('M-64 -11Q0 -18 64 -11', null, gold, 4.2)
  paint('M-64 -11Q0 -18 64 -11', null, ink, 1.4)
  oval(-26, -14, 3.8, 3.8, '#f6d2ae', ink, 1.6)
  oval(26, -14, 3.8, 3.8, '#f6d2ae', ink, 1.6)

  // Focused head looking down at wire
  oval(0, -42, 12.5, 12.5, '#f6d2ae', ink, 2.4)
  oval(4, -40, 1.9, 2.2, ink)
  paint('M1 -46L8 -44', null, ink, 1.8)
  ctx.restore()

  ctx.restore()
}

function drawRecklessWalker(ctx, b, x, y, recklessT, jumpPhase) {
  const { paint, box, oval } = b
  ctx.save()
  ctx.translate(x, y)

  const tilt = recklessT * (0.34 + Math.sin(jumpPhase * Math.PI * 2) * 0.12)
  const stride = recklessT * 18

  // Wild wide-striding / leaping legs
  paint(`M-3 -24L${-12 - stride * 0.5} ${-4 - recklessT * 6}`, null, ink, 4.8)
  paint(`M4 -24L${14 + stride * 0.6} ${-2}`, null, ink, 4.8)

  ctx.save()
  ctx.translate(0, -24)
  ctx.rotate(tilt)
  box(-11, -30, 22, 32, 9, red, ink, 2.4)

  // Arms flung high and carefree (no pole!)
  paint('M-10 -22L-28 -36M10 -22L30 -32', null, ink, 4.2)
  oval(-28, -36, 4, 4, '#f6d2ae', ink, 1.6)
  oval(30, -32, 4, 4, '#f6d2ae', ink, 1.6)

  // Carefree tilted head
  oval(2, -42, 12.5, 12.5, '#f6d2ae', ink, 2.4)
  oval(6, -43, 1.9, 2.2, ink)
  // Wide carefree grin
  paint('M2 -37Q6 -34 9 -37', null, ink, 1.8)
  ctx.restore()

  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop + hard floor
  box(0, 0, 640, 330, 0, grad(0, 0, 0, 330, '#ddeae2', '#f2efe0'))
  box(0, 330, 640, 70, 0, '#eadcc3')
  paint('M0 330H640', null, '#c9b695', 2.4)

  // Subtle vertical center divider separating the two identical high-wire rigs
  ctx.save()
  ctx.strokeStyle = '#c2b69e'
  ctx.lineWidth = 2
  ctx.setLineDash([6, 6])
  ctx.beginPath()
  ctx.moveTo(320, 28)
  ctx.lineTo(320, 380)
  ctx.stroke()
  ctx.restore()

  const wireY = 186
  const floorY = 330

  // =========================================================================
  // LEFT STAGE: NO SAFETY NET -> Slow, careful, steady walk with balancing pole
  // =========================================================================
  const lx1 = 56, lx2 = 282
  drawTower(ctx, b, lx1, wireY - 12, floorY)
  drawTower(ctx, b, lx2, wireY - 12, floorY)

  // Bare hard ground warning pebbles under left wire (emphasizing real fall hazard)
  oval(128, floorY + 10, 14, 5, '#c7a987', ink, 1.6)
  oval(196, floorY + 14, 18, 6, '#c7a987', ink, 1.6)
  oval(236, floorY + 8, 10, 4, '#c7a987', ink, 1.6)

  // Left walker progresses steadily and cautiously from left to right
  const leftU = 0.18 + ease(.04, .88, p) * 0.64
  const leftX = lx1 + (lx2 - lx1) * leftU
  const leftSag = 4
  const leftWalkY = wireY + 4 * leftU * (1 - leftU) * leftSag

  // Taut, nearly straight wire
  paint(`M${lx1} ${wireY}Q${leftX} ${leftWalkY + 2} ${lx2} ${wireY}`, null, ink, 3)
  drawCarefulWalker(ctx, b, leftX, leftWalkY, p * 2.2)

  // Calm steady-balance arc indicator above left walker
  ctx.save()
  ctx.globalAlpha = 0.75
  paint(`M${leftX - 24} ${leftWalkY - 82}Q${leftX} ${leftWalkY - 92} ${leftX + 24} ${leftWalkY - 82}`, null, teal, 2.6)
  ctx.restore()

  // =========================================================================
  // RIGHT STAGE: THICK SAFETY NET DEPLOYED -> Discards pole, leaps recklessly!
  // =========================================================================
  const rx1 = 358, rx2 = 584
  drawTower(ctx, b, rx1, wireY - 12, floorY)
  drawTower(ctx, b, rx2, wireY - 12, floorY)

  // Phase timing on right side:
  // 0.00..0.32: Starts cautious with pole (identical to left)
  // 0.30..0.48: Thick safety net deploys & latches firmly below wire
  // 0.46..0.60: Throws away balancing pole, shifts into reckless leaping posture
  // 0.56..0.90: Bounds boldly across wire, bending wire deeply with red risk sparks (clearly visible at p = 0.78!)
  const netDeploy = ease(.30, .48, p)
  const recklessT = ease(.48, .62, p)
  const poleDrop = ease(.46, .66, p)
  const leapWave = ease(.54, .92, p)

  // Net bounces gently if reckless walker leaps hard
  const netBounce = recklessT * Math.abs(Math.sin(leapWave * Math.PI * 3)) * 0.35
  drawSafetyNet(ctx, b, rx1 + 8, rx2 - 8, 266, netDeploy, netBounce)

  // Right walker horizontal position: slow at first, then big reckless bounds
  const rightU = 0.18 + ease(.04, .46, p) * 0.18 + ease(.48, .86, p) * 0.48
  const rightX = rx1 + (rx2 - rx1) * rightU

  // Deep wire deflection + big reckless hop above wire once net is up
  const deepSag = 4 + recklessT * 28
  const wireUnderRight = wireY + 4 * rightU * (1 - rightU) * deepSag
  const hopHeight = recklessT * Math.abs(Math.sin(leapWave * Math.PI * 2.4)) * 34
  const rightWalkY = wireUnderRight - hopHeight

  // Wire bends sharply under reckless leaps
  paint(`M${rx1} ${wireY}Q${rightX} ${wireUnderRight + 4} ${rx2} ${wireY}`, null, recklessT > 0.4 ? red : ink, 3.2)

  // Discarded balancing pole tumbling down into the net / off to the side
  if (poleDrop > 0.01 && poleDrop < 0.99) {
    ctx.save()
    ctx.globalAlpha = 1 - ease(.82, .99, p)
    const px = rightX - 24 - poleDrop * 44
    const py = wireY - 30 + poleDrop * poleDrop * 124
    ctx.translate(px, py)
    ctx.rotate(-0.2 - poleDrop * 1.1)
    paint('M-46 0H46', null, gold, 4)
    paint('M-46 0H46', null, ink, 1.4)
    ctx.restore()
  }

  // Render right walker: careful before net, reckless after net!
  if (recklessT < 0.35) {
    drawCarefulWalker(ctx, b, rightX, wireUnderRight, p * 2.2)
  } else {
    drawRecklessWalker(ctx, b, rightX, rightWalkY, recklessT, leapWave)
  }

  // Red reckless-motion / danger arcs around right walker once net is up (clear at p = 0.78)
  if (recklessT > 0.4) {
    ctx.save()
    ctx.globalAlpha = (recklessT - 0.4) / 0.6
    // Motion / danger streaks around tilting body
    paint(`M${rightX - 38} ${rightWalkY - 58}Q${rightX - 48} ${rightWalkY - 40} ${rightX - 36} ${rightWalkY - 22}`, null, red, 3)
    paint(`M${rightX + 38} ${rightWalkY - 62}Q${rightX + 50} ${rightWalkY - 44} ${rightX + 40} ${rightWalkY - 24}`, null, red, 3)
    // Exclamation burst above reckless walker (pure geometric, zero text)
    paint(`M${rightX + 2} ${rightWalkY - 94}L${rightX + 5} ${rightWalkY - 78}`, null, red, 4)
    oval(rightX + 1, rightWalkY - 70, 2.8, 2.8, red)
    ctx.restore()
  }
}
