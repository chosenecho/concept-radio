import { brushes, ease, ink, teal, red, gold } from '../design/_shared.mjs'

export const alt = '起伏的双山谷势能曲线有高耸的左右谷壁：小球落在左浅谷里被轻推，爬上半坡未过中间山脊便滑回原地；强推越过山脊门槛后，小球一口气滚进右侧更深更稳的闭合低谷底停住。'
export const beats = [[0, 0], [2, .25], [4, .65], [6, .78]]

// Smooth closed double-well landscape y(x) for x in [56, 584] (smaller y = higher potential wall!)
// Left high wall (x=56, y~80) -> Left shallow valley (x~194, y~216) -> Central ridge (x~306, y~132)
// -> Right deep valley (x~444, y~302) -> Right high wall (x=584, y~82)
function wellY(x) {
  const leftValley = 136 * Math.exp(-((x - 194) ** 2) / (2 * 56 * 56))
  const rightValley = 222 * Math.exp(-((x - 444) ** 2) / (2 * 60 * 60))
  const edgeLift = 16 * Math.pow((x - 320) / 264, 4)
  return 82 - edgeLift + leftValley + rightValley
}

function wellSlope(x) {
  return (wellY(x + 1) - wellY(x - 1)) / 2
}

// Find exact local minima (max y) and barrier peak (min y) deterministically
function findExtremum(xStart, xEnd, findPeak) {
  let bestX = xStart
  let bestY = wellY(xStart)
  for (let x = xStart; x <= xEnd; x += 0.5) {
    const y = wellY(x)
    if (findPeak ? y < bestY : y > bestY) {
      bestY = y
      bestX = x
    }
  }
  return { x: bestX, y: bestY }
}

const LEFT_MIN = findExtremum(120, 260, false)
const PEAK = findExtremum(240, 380, true)
const RIGHT_MIN = findExtremum(380, 520, false)

function ballCenterAt(x, r) {
  const y = wellY(x)
  const dy = wellSlope(x)
  const len = Math.hypot(dy, -1)
  // Unit normal pointing upward (negative y)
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

  // Horizontal level reference guides (shallow valley depth, ridge height, deep valley depth)
  ctx.save()
  ctx.setLineDash([6, 6])
  paint(`M${LEFT_MIN.x - 42} ${LEFT_MIN.y.toFixed(1)}H${594}`, null, '#b8a88d', 1.6)
  paint(`M${PEAK.x - 36} ${PEAK.y.toFixed(1)}H${PEAK.x + 36}`, null, gold, 2)
  paint(`M${RIGHT_MIN.x - 44} ${RIGHT_MIN.y.toFixed(1)}H${594}`, null, teal, 1.8)
  ctx.restore()

  // Build smooth closed double-well cross-section from x=56 to x=584 down to floor y=342
  let curveD = ''
  for (let x = 56; x <= 584; x += 4) {
    const y = wellY(x)
    curveD += (x === 56 ? `M${x} ${y.toFixed(1)}` : `L${x} ${y.toFixed(1)}`)
  }
  const fillD = `${curveD}L584 342L56 342Z`
  paint(fillD, grad(0, 74, 0, 342, '#efe3c6', '#d9c39b'))

  // Subtle contour strata inside terrain
  ctx.save()
  ctx.globalAlpha = 0.34
  let strataD = ''
  for (let x = 68; x <= 572; x += 6) {
    const y = Math.min(334, wellY(x) + 18)
    strataD += (x === 68 ? `M${x} ${y.toFixed(1)}` : `L${x} ${y.toFixed(1)}`)
  }
  paint(strataD, null, '#b89f74', 2)
  ctx.restore()

  // Crisp top rail stroke + vertical end walls meeting floor cleanly
  paint(curveD, null, ink, 3.8)
  paint(`M56 ${wellY(56).toFixed(1)}V342M584 ${wellY(584).toFixed(1)}V342`, null, ink, 3)

  // Depth comparison bracket on the far right showing Deep Well clearly lower than Shallow Well
  const brX = 600
  paint(`M${brX - 5} ${LEFT_MIN.y.toFixed(1)}H${brX + 5}M${brX} ${LEFT_MIN.y.toFixed(1)}V${RIGHT_MIN.y.toFixed(1)}M${brX - 5} ${RIGHT_MIN.y.toFixed(1)}H${brX + 5}`, null, teal, 2.4)
  paint(`M${brX - 5} ${(RIGHT_MIN.y - 10).toFixed(1)}L${brX} ${(RIGHT_MIN.y - 2).toFixed(1)}L${brX + 5} ${(RIGHT_MIN.y - 10).toFixed(1)}`, null, teal, 2.4)

  const r = 15

  // --- BALL MOTION TIMELINE ---
  // p=0.00..0.10: Rest at LEFT_MIN (x ~ 194, y ~ 216)
  // p=0.10..0.25: Small push climbs halfway up left slope toward x = 248 (stops well short of ridge PEAK x ~ 306!)
  // p=0.25..0.40: Rolls back into LEFT_MIN and settles
  // p=0.42..0.58: Strong push clears PEAK ridge (x ~ 318)
  // p=0.58..0.74: Speeds down right slope (at p=0.65: rolling down right wall at x ~ 388) into RIGHT_MIN (x ~ 444)
  // p=0.74..1.00: Firmly settled at RIGHT_MIN deep valley bottom!
  const turnX = LEFT_MIN.x + (PEAK.x - LEFT_MIN.x) * 0.50 // halfway up slope
  let bx = LEFT_MIN.x
  let isStable = false
  if (p < 0.10) {
    bx = LEFT_MIN.x
  } else if (p < 0.25) {
    const u = ease(0.10, 0.25, p)
    bx = LEFT_MIN.x + u * (turnX - LEFT_MIN.x)
  } else if (p < 0.40) {
    const u = ease(0.25, 0.40, p)
    const back = (turnX - LEFT_MIN.x) * (1 - u)
    const wobble = Math.sin(u * Math.PI * 2) * (1 - u) * 12
    bx = LEFT_MIN.x + back + wobble
  } else if (p < 0.58) {
    const u = ease(0.42, 0.58, p)
    bx = LEFT_MIN.x + u * (PEAK.x + 12 - LEFT_MIN.x)
  } else if (p < 0.74) {
    const u = ease(0.58, 0.74, p)
    bx = PEAK.x + 12 + u * (RIGHT_MIN.x - (PEAK.x + 12))
    isStable = u > 0.22
  } else {
    bx = RIGHT_MIN.x
    isStable = true
  }

  // 1) Clean rebound cue ONLY during the failed small-push phase (fades out cleanly before p=0.45 so p=0.65/0.78 have ZERO overlapping arrows!)
  const smallCueA = ease(0.14, 0.22, p) * (1 - ease(0.38, 0.45, p))
  if (smallCueA > 0.01) {
    const cFrom = ballCenterAt(turnX - 6, r + 26)
    const cBack = ballCenterAt(LEFT_MIN.x + 12, r + 28)
    const ctrlX = (cFrom.x + cBack.x) * 0.5
    const ctrlY = Math.min(cFrom.y, cBack.y) - 24
    ctx.save()
    ctx.globalAlpha = smallCueA
    paint(
      `M${cFrom.x.toFixed(1)} ${cFrom.y.toFixed(1)}Q${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${cBack.x.toFixed(1)} ${cBack.y.toFixed(1)}`,
      null, red, 3
    )
    // Clean arrowhead pointing back toward left shallow valley
    paint(
      `M${(cBack.x + 11).toFixed(1)} ${(cBack.y - 6).toFixed(1)}L${cBack.x.toFixed(1)} ${cBack.y.toFixed(1)}L${(cBack.x + 8).toFixed(1)} ${(cBack.y + 8).toFixed(1)}`,
      null, red, 3
    )
    ctx.restore()
  }

  // 2) Ghost outline at initial shallow-well bottom once ball climbs out
  const leftGhostA = ease(0.46, 0.58, p)
  if (leftGhostA > 0.01) {
    const gc = ballCenterAt(LEFT_MIN.x, r)
    ctx.save()
    ctx.globalAlpha = leftGhostA * 0.45
    ctx.setLineDash([4, 4])
    oval(gc.x, gc.y, r, r, '#c04b2b18', red, 2.2)
    ctx.restore()
  }

  // 3) Single clean teal vaulting arc over the central barrier into the deep valley (100% crisp & uncluttered at p=0.65 & p=0.78!)
  const overArcA = ease(0.46, 0.62, p)
  if (overArcA > 0.01) {
    const cStart = ballCenterAt(LEFT_MIN.x + 8, r + 30)
    const cTop = { x: PEAK.x + 4, y: PEAK.y - r - 34 }
    const cEnd = ballCenterAt(RIGHT_MIN.x - 16, r + 34)
    ctx.save()
    ctx.globalAlpha = overArcA
    paint(
      `M${cStart.x.toFixed(1)} ${cStart.y.toFixed(1)}C${(cStart.x + 42).toFixed(1)} ${(cTop.y + 10).toFixed(1)}, ${(cTop.x - 36).toFixed(1)} ${cTop.y.toFixed(1)}, ${cTop.x.toFixed(1)} ${cTop.y.toFixed(1)}C${(cTop.x + 56).toFixed(1)} ${cTop.y.toFixed(1)}, ${(cEnd.x - 24).toFixed(1)} ${(cEnd.y - 52).toFixed(1)}, ${cEnd.x.toFixed(1)} ${cEnd.y.toFixed(1)}`,
      null, teal, 3.4
    )
    // Crisp arrowhead pointing down into deep valley bottom
    paint(
      `M${(cEnd.x - 11).toFixed(1)} ${(cEnd.y - 9).toFixed(1)}L${cEnd.x.toFixed(1)} ${cEnd.y.toFixed(1)}L${(cEnd.x + 3).toFixed(1)} ${(cEnd.y - 13).toFixed(1)}`,
      null, teal, 3.4
    )
    ctx.restore()
  }

  // Active strong-push impulse cue behind ball (fades out cleanly before p=0.56)
  const strongPushA = ease(0.40, 0.45, p) * (1 - ease(0.50, 0.56, p))
  if (strongPushA > 0.01) {
    const pc = ballCenterAt(LEFT_MIN.x - 24, r + 4)
    ctx.save()
    ctx.globalAlpha = strongPushA
    paint(`M${(pc.x - 30).toFixed(1)} ${(pc.y - 6).toFixed(1)}L${(pc.x + 4).toFixed(1)} ${(pc.y + 4).toFixed(1)}`, null, gold, 4.8)
    paint(`M${(pc.x - 8).toFixed(1)} ${(pc.y - 6).toFixed(1)}L${(pc.x + 6).toFixed(1)} ${(pc.y + 4).toFixed(1)}L${(pc.x - 10).toFixed(1)} ${(pc.y + 11).toFixed(1)}`, null, gold, 3.8)
    ctx.restore()
  }

  // Settled stability aura in the deep valley bottom
  const settledA = ease(0.70, 0.77, p)
  if (settledA > 0.01) {
    const rc = ballCenterAt(RIGHT_MIN.x, r)
    ctx.save()
    ctx.globalAlpha = settledA * 0.26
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

  // Floor badge below deep valley confirming stable state at p=0.78
  if (settledA > 0.01) {
    ctx.save()
    ctx.globalAlpha = settledA
    oval(RIGHT_MIN.x, 370, 15, 15, '#eaf7f4', teal, 2.6)
    paint(`M${(RIGHT_MIN.x - 7).toFixed(1)} 370L${(RIGHT_MIN.x - 2).toFixed(1)} 375L${(RIGHT_MIN.x + 8).toFixed(1)} 364`, null, teal, 3)
    ctx.restore()
  }
}
