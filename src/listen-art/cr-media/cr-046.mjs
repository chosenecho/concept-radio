import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两幅对照场域里摆着同一组天平与两份完全相同的青色方案，右侧方案多佩一枚金色勋章。左图顶墙挂着同款金色圆章标准，金章方案压低天平并赢得金色资源；右图顶墙换成红色六角齿轮标准，同一枚金章黯淡失重，天平恢复水平。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function drawMedal(b, x, y, active) {
  const { oval, paint } = b
  const ribbonCol = active ? red : '#a79e93'
  const faceCol = active ? gold : '#cfc7ba'
  const strokeCol = active ? ink : '#7f786f'
  // Two trailing ribbons
  paint(`M${x - 5} ${y + 6}L${x - 9} ${y + 22}L${x - 2} ${y + 18}Z`, ribbonCol, strokeCol, 1.4)
  paint(`M${x + 5} ${y + 6}L${x + 9} ${y + 22}L${x + 2} ${y + 18}Z`, ribbonCol, strokeCol, 1.4)
  // Circular medal face
  oval(x, y, 10.5, 10.5, faceCol, strokeCol, 2)
  oval(x, y, 5, 5, active ? paper : '#e4ded3')
}

function drawProposal(b, x, y, hasMedal, medalActive) {
  const { box, paint } = b
  // Identical teal proposal folder (w=48, h=56)
  box(x - 24, y - 56, 48, 56, 6, paper, ink, 2.2)
  box(x - 24, y - 56, 48, 12, 5, teal, ink, 1.8)
  // Identical content lines (proving both proposals have identical substance!)
  paint(`M${x - 15} ${y - 34}H${x + 15}M${x - 15} ${y - 24}H${x + 15}M${x - 15} ${y - 14}H${x + 6}`, null, '#63857f', 2.4)
  if (hasMedal) {
    drawMedal(b, x + 20, y - 48, medalActive)
  }
}

function drawScale(ctx, b, cx, pivotY, tiltRad, medalActive, glowA) {
  const { box, oval, paint, at } = b
  const halfSpan = 82

  // Sturdy wooden/ink pedestal resting on panel floor (floor at pivotY + 86)
  box(cx - 44, pivotY + 74, 88, 12, 4, '#a68256', ink, 2.2)
  paint(`M${cx - 12} ${pivotY + 74}L${cx - 5} ${pivotY}H${cx + 5}L${cx + 12} ${pivotY + 74}Z`, '#c79f6d', ink, 2.2)

  // Tilted beam
  at(cx, pivotY, () => {
    box(-halfSpan - 6, -4, (halfSpan + 6) * 2, 8, 4, ink)
    oval(0, 0, 8, 8, gold, ink, 2)
  }, tiltRad)

  // Left & right pan anchor coordinates
  const lx = cx - Math.cos(tiltRad) * halfSpan
  const ly = pivotY - Math.sin(tiltRad) * halfSpan
  const rx = cx + Math.cos(tiltRad) * halfSpan
  const ry = pivotY + Math.sin(tiltRad) * halfSpan

  const panDrop = 44

  // Left Pan (Plain Proposal)
  paint(`M${lx} ${ly}L${lx - 26} ${ly + panDrop}M${lx} ${ly}L${lx + 26} ${ly + panDrop}`, null, ink, 1.8)
  box(lx - 32, ly + panDrop, 64, 8, 4, '#b89466', ink, 2)
  drawProposal(b, lx, ly + panDrop, false, false)

  // Right Pan (Identical Proposal + Gold Medal)
  if (glowA > 0.05 && medalActive) {
    ctx.save()
    ctx.globalAlpha = glowA * 0.28
    oval(rx, ry + panDrop - 28, 44, 44, gold)
    ctx.restore()
  }
  paint(`M${rx} ${ry}L${rx - 26} ${ry + panDrop}M${rx} ${ry}L${rx + 26} ${ry + panDrop}`, null, ink, 1.8)
  box(rx - 32, ry + panDrop, 64, 8, 4, '#b89466', ink, 2)
  drawProposal(b, rx, ry + panDrop, true, medalActive)

  return { rx, ry: ry + panDrop }
}

function drawHexStandard(b, cx, cy, r) {
  const { paint, oval } = b
  const pts = []
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6
    pts.push(`${i === 0 ? 'M' : 'L'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`)
  }
  paint(`${pts.join(' ')}Z`, red, ink, 2.4)
  oval(cx, cy, r * 0.42, r * 0.42, paper, ink, 1.8)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop + desk base
  box(0, 0, 640, 356, 0, grad(0, 0, 0, 356, '#ddeae2', '#f2efe0'))
  box(0, 356, 640, 44, 0, '#eadcc3')
  paint('M0 356H640', null, '#d2bf9f', 2)

  const panelW = 282, panelH = 326, panelY = 22
  const leftX = 22, rightX = 336

  // =========================================================================
  // LEFT PANEL: FIELD A (RECOGNIZES THE GOLD MEDAL STANDARD)
  // =========================================================================
  oval(leftX + panelW / 2, panelY + panelH + 10, 128, 8, '#8c76582a')
  box(leftX, panelY, panelW, panelH, 16, paper, teal, 3)
  // Inner floor strip
  box(leftX + 3, panelY + panelH - 36, panelW - 6, 33, 12, '#efe3ce')
  paint(`M${leftX + 3} ${panelY + panelH - 36}H${leftX + panelW - 3}`, null, '#c9b391', 1.8)

  // Top Field A Standard Wall Emblem: Matching Gold Circular Seal!
  const lcx = leftX + panelW / 2
  box(lcx - 56, panelY + 14, 112, 54, 10, '#ebf5f1', teal, 2)
  oval(lcx, panelY + 41, 18, 18, gold, ink, 2.4)
  oval(lcx, panelY + 41, 8.5, 8.5, paper, ink, 1.6)

  const leftTiltU = ease(0.14, 0.42, p)
  const leftTilt = leftTiltU * 0.28 // decisively sinks right pan!

  // Matching resonance beam connecting Field A's gold seal -> Right pan's gold medal
  if (leftTiltU > 0.1) {
    ctx.save()
    ctx.globalAlpha = leftTiltU * 0.75
    paint(`M${lcx + 14} ${panelY + 56}L${lcx + 98} ${panelY + 168}`, null, gold, 3.2)
    ctx.restore()
  }

  const leftRightPan = drawScale(ctx, b, lcx, panelY + 204, leftTilt, true, leftTiltU)

  // Resource / trust gold tokens stacking above winning side in Field A (p = 0.30..0.48)
  const resU = ease(0.30, 0.48, p)
  if (resU > 0.02) {
    ctx.save()
    ctx.globalAlpha = resU
    for (let i = 0; i < 3; i++) {
      const tx = leftRightPan.rx - 18 + i * 18
      const ty = leftRightPan.ry - 74 - (1 - resU) * 18
      oval(tx, ty, 7.5, 7.5, gold, ink, 1.8)
    }
    ctx.restore()
  }

  // =========================================================================
  // CENTER TRANSITION ARROW (Field A -> Field B)
  // =========================================================================
  const arrowU = ease(0.42, 0.54, p)
  if (arrowU > 0.01) {
    ctx.save()
    ctx.globalAlpha = arrowU
    paint('M308 186H332', null, ink, 3.6)
    paint('M324 178L333 186L324 194', null, ink, 3.6)
    ctx.restore()
  }

  // =========================================================================
  // RIGHT PANEL: FIELD B (DIFFERENT STANDARD — MEDAL DISCOUNTS TO ZERO)
  // =========================================================================
  oval(rightX + panelW / 2, panelY + panelH + 10, 128, 8, '#8c76582a')
  box(rightX, panelY, panelW, panelH, 16, paper, red, 3)
  // Inner floor strip
  box(rightX + 3, panelY + panelH - 36, panelW - 6, 33, 12, '#efe3ce')
  paint(`M${rightX + 3} ${panelY + panelH - 36}H${rightX + panelW - 3}`, null, '#c9b391', 1.8)

  // Top Field B Standard Wall Emblem: Different Red Hexagonal Standard!
  const rcx = rightX + panelW / 2
  box(rcx - 56, panelY + 14, 112, 54, 10, '#faeae4', red, 2)
  drawHexStandard(b, rcx, panelY + 41, 18)

  // Right scale briefly dips slightly at p=0.48..0.58 then rebounds flat to 0 deg by p=0.72!
  const enterB = ease(0.46, 0.58, p)
  const levelOut = ease(0.58, 0.74, p)
  const rightTilt = enterB * (1 - levelOut) * 0.12
  const medalStillBright = levelOut < 0.45

  // Mismatch dashed line + crisp red X between Field B hex emblem and the gold medal
  const mismatchU = ease(0.54, 0.72, p)
  if (mismatchU > 0.02) {
    ctx.save()
    ctx.globalAlpha = mismatchU
    ctx.setLineDash([5, 5])
    paint(`M${rcx + 14} ${panelY + 58}L${rcx + 92} ${panelY + 150}`, null, '#b88576', 2.4)
    ctx.setLineDash([])
    // Small mismatch X badge in the gap
    oval(rcx + 54, panelY + 104, 11, 11, paper, red, 2)
    paint(`M${rcx + 49} ${panelY + 99}L${rcx + 59} ${panelY + 109}M${rcx + 59} ${panelY + 99}L${rcx + 49} ${panelY + 109}`, null, red, 2.2)
    ctx.restore()
  }

  drawScale(ctx, b, rcx, panelY + 204, rightTilt, medalStillBright, 0)

  // Horizontal level indicator dots under Right Scale once leveled (proves 0 weight difference!)
  if (levelOut > 0.45) {
    const eqA = ease(0.45, 0.76, levelOut)
    ctx.save()
    ctx.globalAlpha = eqA
    paint(`M${rcx - 16} ${panelY + 306}H${rcx + 16}M${rcx - 16} ${panelY + 313}H${rcx + 16}`, null, ink, 2.6)
    ctx.restore()
  }
}
