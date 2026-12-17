import { brushes, ease, ink, teal, red, gold } from '../design/_shared.mjs'

export const alt = '起伏的势能曲线有左浅右深两个山谷：小球落在左浅谷里被轻推，爬上半坡又滑回原地；强推越过中间山脊门槛后，小球一口气滚进右侧更深更稳的低谷停住。'
export const beats = [[0, 0], [2, .25], [4, .56], [6, .78]]

// Smooth, continuous double-well landscape y(x) for x in [56, 584]
// Shallow left valley bottom ~ (196, 224), central barrier peak ~ (318, 152), deep right valley bottom ~ (456, 304)
function wellY(x) {
  const u = (x - 320) / 140
  // Base rising walls + tilted double well
  const base = 152 + 128 * (0.28 * u * u * u * u - 0.85 * u * u + 0.36 * u)
  // Smooth outer containment clamp so edges stay gracefully inside [78, 320]
  return Math.max(76, Math.min(316, base))
}

function wellSlope(x) {
  return (wellY(x + 1) - wellY(x - 1)) / 2
}

// Find exact local minima and barrier peak deterministically
function findExtremum(xStart, xEnd, findMax) {
  let bestX = xStart
  let bestY = wellY(xStart)
  for (let x = xStart; x <= xEnd; x += 0.5) {
    const y = wellY(x)
    if (findMax ? y < bestY : y > bestY) {
      bestY = y
      bestX = x
    }
  }
  return { x: bestX, y: bestY }
}

const LEFT_MIN = findExtremum(120, 270, false)
const PEAK = findExtremum(250, 380, true)
const RIGHT_MIN = findExtremum(380, 530, false)

function ballCenterAt(x, r) {
  const y = wellY(x)
  const dy = wellSlope(x)
  const len = Math.hypot(dy, -1)
  // Normal pointing upward (negative y)
  const nx = dy / len
  const ny = -1 / len
  return { x: x + nx * r, y: y + ny * r }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper sky + wooden floor
  box(0, 0, 640, 342, 0, grad(0, 0, 0, 342, '#ddeae2', '#f2efe0'))
  box(0, 342, 640, 58, 0, '#eadcc3')
  paint('M0 342H640', null, '#d4c3a4', 2)

  // Horizontal level reference guides (barrier height, shallow floor, deep floor)
  ctx.save()
  ctx.setLineDash([6, 6])
  paint(`M${LEFT_MIN.x - 42} ${LEFT_MIN.y}H${LEFT_MIN.x + 58}`, null, '#b09f84', 1.8)
  paint(`M${PEAK.x - 48} ${PEAK.y}H${PEAK.x + 48}`, null, gold, 2)
  paint(`M${RIGHT_MIN.x - 52} ${RIGHT_MIN.y}H${RIGHT_MIN.x + 56}`, null, teal, 1.8)
  ctx.restore()

  // Build smooth terrain cross-section path from x=54 to x=586 down to floor y=342
  let curveD = ''
  for (let x = 54; x <= 586; x += 4) {
    const y = wellY(x)
    curveD += (x === 54 ? `M${x} ${y.toFixed(1)}` : `L${x} ${y.toFixed(1)}`)
  }
  const fillD = `${curveD}L586 342L54 342Z`
  paint(fillD, grad(0, 96, 0, 342, '#efe3c6', '#d9c39b'))

  // Subtle contour strata inside terrain for editorial depth
  ctx.save()
  ctx.globalAlpha = 0.35
  let strataD = ''
  for (let x = 68; x <= 572; x += 6) {
    const y = Math.min(336, wellY(x) + 18)
    strataD += (x === 68 ? `M${x} ${y.toFixed(1)}` : `L${x} ${y.toFixed(1)}`)
  }
  paint(strataD, null, '#b89f74', 2)
  ctx.restore()

  // Crisp top rail stroke of the potential curve
  paint(curveD, null, ink, 3.8)
  // Vertical end caps meeting floor cleanly
  paint(`M54 ${wellY(54).toFixed(1)}V342M586 ${wellY(586).toFixed(1)}V342`, null, ink, 3)

  // Depth comparison bracket on the far right showing Deep Well < Shallow Well
  const brX = 598
  paint(`M${brX - 5} ${LEFT_MIN.y}H${brX + 5}M${brX} ${LEFT_MIN.y}V${RIGHT_MIN.y}M${brX - 5} ${RIGHT_MIN.y}H${brX + 5}`, null, teal, 2.4)
  paint(`M${brX - 5} ${RIGHT_MIN.y - 10}L${brX} ${RIGHT_MIN.y - 2}L${brX + 5} ${RIGHT_MIN.y - 10}`, null, teal, 2.4)

  const r = 15

  // --- BALL MOTION TIMELINE ---
  // Phase 1 (0..0.12): Rest in shallow left valley
  // Phase 2 (0.12..0.38): Small push up left slope to x ~ PEAK.x - 42, fails to clear barrier, rolls back & oscillates
  // Phase 3 (0.42..0.74): Strong push clears PEAK, speeds down into deep right valley, settles at RIGHT_MIN
  let bx = LEFT_MIN.x
  let isStable = false
  if (p < 0.12) {
    bx = LEFT_MIN.x
  } else if (p < 0.24) {
    const u = ease(0.12, 0.24, p)
    bx = LEFT_MIN.x + u * (PEAK.x - 46 - LEFT_MIN.x)
  } else if (p < 0.39) {
    const u = ease(0.24, 0.39, p)
    const back = (PEAK.x - 46 - LEFT_MIN.x) * (1 - u)
    const wobble = Math.sin(u * Math.PI * 2.5) * (1 - u) * 16
    bx = LEFT_MIN.x + back + wobble
  } else if (p < 0.56) {
    const u = ease(0.41, 0.56, p)
    bx = LEFT_MIN.x + u * (PEAK.x + 12 - LEFT_MIN.x)
  } else if (p < 0.74) {
    const u = ease(0.56, 0.74, p)
    // Roll down steep slope with one natural overshoot & settle
    const baseRoll = PEAK.x + 12 + u * (RIGHT_MIN.x - (PEAK.x + 12))
    const overshoot = Math.sin(u * Math.PI * 2) * (1 - u) * 28
    bx = baseRoll + overshoot
    isStable = u > 0.45
  } else {
    bx = RIGHT_MIN.x
    isStable = true
  }

  // Persistent visual cues (cleanly visible at p=0.78!)
  // 1) Small-push rebound loop cue in shallow valley
  const smallCueA = ease(0.14, 0.24, p)
  if (smallCueA > 0.01) {
    ctx.save()
    ctx.globalAlpha = smallCueA * (p > 0.44 ? 0.55 : 0.92)
    const pStart = ballCenterAt(LEFT_MIN.x + 8, r + 12)
    const pTurn = ballCenterAt(PEAK.x - 52, r + 14)
    paint(
      `M${pStart.x.toFixed(1)} ${pStart.y.toFixed(1)}Q${((pStart.x + pTurn.x) / 2).toFixed(1)} ${(pTurn.y - 16).toFixed(1)} ${pTurn.x.toFixed(1)} ${pTurn.y.toFixed(1)}`,
      null, red, 2.8
    )
    // Rebound hook arrow curving back into shallow valley
    paint(
      `M${pTurn.x.toFixed(1)} ${pTurn.y.toFixed(1)}Q${(pTurn.x - 16).toFixed(1)} ${(pTurn.y - 26).toFixed(1)} ${(pTurn.x - 30).toFixed(1)} ${(pTurn.y - 10).toFixed(1)}`,
      null, red, 2.6
    )
    paint(
      `M${(pTurn.x - 20).toFixed(1)} ${(pTurn.y - 14).toFixed(1)}L${(pTurn.x - 31).toFixed(1)} ${(pTurn.y - 9).toFixed(1)}L${(pTurn.x - 24).toFixed(1)} ${(pTurn.y - 1).toFixed(1)}`,
      null, red, 2.6
    )
    ctx.restore()
  }

  // 2) Ghost outline of initial shallow-well position once ball leaves
  const leftGhostA = ease(0.46, 0.58, p)
  if (leftGhostA > 0.01) {
    const gc = ballCenterAt(LEFT_MIN.x, r)
    ctx.save()
    ctx.globalAlpha = leftGhostA * 0.45
    ctx.setLineDash([4, 4])
    oval(gc.x, gc.y, r, r, '#c04b2b18', red, 2.2)
    ctx.restore()
  }

  // 3) Bold teal vaulting arc over the barrier peak into the deep valley (100% crisp at p=0.78!)
  const overArcA = ease(0.45, 0.64, p)
  if (overArcA > 0.01) {
    const c1 = ballCenterAt(LEFT_MIN.x + 10, r + 24)
    const cTop = { x: PEAK.x, y: PEAK.y - r - 38 }
    const c2 = ballCenterAt(RIGHT_MIN.x - 18, r + 26)
    ctx.save()
    ctx.globalAlpha = overArcA
    paint(
      `M${c1.x.toFixed(1)} ${c1.y.toFixed(1)}C${(c1.x + 56).toFixed(1)} ${(cTop.y + 8).toFixed(1)}, ${(cTop.x - 32).toFixed(1)} ${cTop.y.toFixed(1)}, ${cTop.x.toFixed(1)} ${cTop.y.toFixed(1)}C${(cTop.x + 56).toFixed(1)} ${cTop.y.toFixed(1)}, ${(c2.x - 32).toFixed(1)} ${(c2.y - 44).toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}`,
      null, teal, 3.4
    )
    // Arrowhead pointing down into deep valley
    paint(
      `M${(c2.x - 12).toFixed(1)} ${(c2.y - 9).toFixed(1)}L${c2.x.toFixed(1)} ${c2.y.toFixed(1)}L${(c2.x + 2).toFixed(1)} ${(c2.y - 14).toFixed(1)}`,
      null, teal, 3.4
    )
    // Golden threshold star-burst at barrier crest
    oval(PEAK.x, PEAK.y - 4, 6, 6, gold, ink, 1.8)
    ctx.restore()
  }

  // Active push impulse arrow behind ball during the strong push (exits cleanly before p=0.58)
  const strongPushA = ease(0.39, 0.44, p) * (1 - ease(0.50, 0.56, p))
  if (strongPushA > 0.01) {
    const pc = ballCenterAt(LEFT_MIN.x - 24, r + 4)
    ctx.save()
    ctx.globalAlpha = strongPushA
    paint(`M${(pc.x - 34).toFixed(1)} ${(pc.y - 6).toFixed(1)}L${(pc.x + 4).toFixed(1)} ${(pc.y + 4).toFixed(1)}`, null, gold, 5)
    paint(`M${(pc.x - 8).toFixed(1)} ${(pc.y - 6).toFixed(1)}L${(pc.x + 6).toFixed(1)} ${(pc.y + 4).toFixed(1)}L${(pc.x - 10).toFixed(1)} ${(pc.y + 11).toFixed(1)}`, null, gold, 4)
    ctx.restore()
  }

  // Settled stability aura in the deep valley
  const settledA = ease(0.66, 0.76, p)
  if (settledA > 0.01) {
    const rc = ballCenterAt(RIGHT_MIN.x, r)
    ctx.save()
    ctx.globalAlpha = settledA * 0.28
    oval(rc.x, rc.y, r + 14, r + 14, teal)
    ctx.restore()
  }

  // Draw the ball strictly tangent to the curve
  const bc = ballCenterAt(bx, r)
  const ballFill = isStable
    ? grad(bc.x - 8, bc.y - 8, bc.x + 10, bc.y + 10, '#54b4a8', teal)
    : grad(bc.x - 8, bc.y - 8, bc.x + 10, bc.y + 10, '#e36f4d', red)
  oval(bc.x, bc.y, r, r, ballFill, ink, 3)
  oval(bc.x - 5, bc.y - 5, 4.5, 3.2, '#ffffff66')

  // Subtle floor badge below deep valley confirming stable state at p=0.78
  if (settledA > 0.01) {
    ctx.save()
    ctx.globalAlpha = settledA
    oval(RIGHT_MIN.x, 370, 15, 15, '#eaf7f4', teal, 2.6)
    paint(`M${(RIGHT_MIN.x - 7).toFixed(1)} 370L${(RIGHT_MIN.x - 2).toFixed(1)} 375L${(RIGHT_MIN.x + 8).toFixed(1)} 364`, null, teal, 3)
    ctx.restore()
  }
}
