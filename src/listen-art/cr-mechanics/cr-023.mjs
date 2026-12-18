import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '跑道上起跑者双脚蹬在起跑器上，蹬出瞬间同时产生一对等长反向的力箭头：红色作用力向左推起跑器，青色反作用力向右推起跑者，使起跑者顺势前冲；下方对比同一物体受力抵消与不同物体受力不抵消。'
export const beats = [[0, 0], [2, .24], [5, .56], [7, .78]]

function drawArrow(paint, x1, y1, x2, y2, color, width = 4, head = 10) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len < 2) return
  const ux = dx / len
  const uy = dy / len
  const px = -uy
  const py = ux
  const bx = x2 - ux * head
  const by = y2 - uy * head
  paint(
    `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}` +
    `M${(bx + px * head * 0.55).toFixed(1)} ${(by + py * head * 0.55).toFixed(1)}` +
    `L${x2.toFixed(1)} ${y2.toFixed(1)}` +
    `L${(bx - px * head * 0.55).toFixed(1)} ${(by - py * head * 0.55).toFixed(1)}`,
    null,
    color,
    width
  )
}

export function draw(ctx, p) {
  const { box, oval, grad, paint } = brushes(ctx)

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Running track surface (y = 286..314)
  const trackY = 286
  box(28, trackY, 584, 24, 6, '#d6a488', ink, 2.4)
  paint(`M46 ${trackY + 12}H594`, null, '#fff5e688', 2.4)

  // Phases:
  // 0.00 - 0.22: crouched ready on starting block
  // 0.22 - 0.50: explosive push-off, equal & opposite force pair peaks
  // 0.50 - 0.74: runner launches forward along track; bottom comparison locks solid
  // 0.74 - 1.00: crisp final comparison frame (p = 0.78 100% solid)
  const push = ease(0.22, 0.42, p)
  const launch = ease(0.36, 0.72, p)

  // Starting block anchored on track (recoils slightly left under backward kick)
  const blockX = 188 - push * 6
  const blockY = trackY

  // Ground anchor pins & recoil shock lines behind block
  box(blockX - 46, blockY - 10, 68, 10, 3, '#6b6257', ink, 2.2)
  // Angled push pedal
  const pedal = new Path2D()
  pedal.moveTo(blockX - 24, blockY - 10)
  pedal.lineTo(blockX - 8, blockY - 44)
  pedal.lineTo(blockX + 8, blockY - 40)
  pedal.lineTo(blockX - 2, blockY - 10)
  pedal.closePath()
  paint(pedal, gold, ink, 2.4)

  // Recoil impact ripples on starting block when kicked
  if (push > 0.1) {
    ctx.save()
    ctx.globalAlpha = push
    paint(`M${blockX - 52} ${blockY - 24}Q${blockX - 60} ${blockY - 16} ${blockX - 52} ${blockY - 8}`, null, red, 2.6)
    paint(`M${blockX - 62} ${blockY - 28}Q${blockX - 72} ${blockY - 16} ${blockX - 62} ${blockY - 4}`, null, red, 2.2)
    ctx.restore()
  }

  // Sprinter geometry: transitions from crouched start -> powerful forward drive
  const runnerDx = launch * 204
  const runnerDy = -Math.sin(launch * Math.PI) * 16 - launch * 14
  const hipX = 256 + runnerDx
  const hipY = 216 + runnerDy

  // Motion trail behind sprinter during & after launch
  if (launch > 0.08) {
    ctx.save()
    ctx.globalAlpha = 0.28 + 0.32 * launch
    paint(`M210 ${trackY - 22}Q${(210 + hipX) * 0.5} ${trackY - 56} ${hipX - 28} ${hipY + 12}`, null, teal, 3.2)
    ctx.restore()
  }

  // Limb endpoints interpolated smoothly between crouched start and sprinting stride
  const backFootX = 192 + launch * 148
  const backFootY = trackY - 22 - launch * 26
  const backKneeX = (hipX + backFootX) * 0.5 + 8 - launch * 10
  const backKneeY = (hipY + backFootY) * 0.5 + 10

  const frontFootX = 278 + launch * 218
  const frontFootY = trackY - 6 - launch * 22
  const frontKneeX = hipX + 34 + launch * 14
  const frontKneeY = hipY + 26 - launch * 12

  const shX = hipX + 44 - launch * 12
  const shY = hipY - 28 - launch * 26
  const headX = shX + 20 - launch * 2
  const headY = shY - 16 - launch * 6

  // Back leg (teal shorts -> dark leg -> shoe)
  paint(`M${hipX.toFixed(1)} ${hipY.toFixed(1)}L${backKneeX.toFixed(1)} ${backKneeY.toFixed(1)}L${backFootX.toFixed(1)} ${backFootY.toFixed(1)}`, null, ink, 10)
  oval(backFootX, backFootY, 9, 5, red, ink, 2)

  // Back arm
  const bHandX = shX - 18 - launch * 26
  const bHandY = shY + 46 - launch * 22
  paint(`M${shX.toFixed(1)} ${shY.toFixed(1)}L${bHandX.toFixed(1)} ${bHandY.toFixed(1)}`, null, '#385854', 7.5)

  // Front leg
  paint(`M${hipX.toFixed(1)} ${hipY.toFixed(1)}L${frontKneeX.toFixed(1)} ${frontKneeY.toFixed(1)}L${frontFootX.toFixed(1)} ${frontFootY.toFixed(1)}`, null, ink, 10.5)
  oval(frontFootX, frontFootY, 9, 5, red, ink, 2)

  // Torso
  paint(`M${hipX.toFixed(1)} ${hipY.toFixed(1)}L${shX.toFixed(1)} ${shY.toFixed(1)}`, null, teal, 19)
  paint(`M${hipX.toFixed(1)} ${hipY.toFixed(1)}L${shX.toFixed(1)} ${shY.toFixed(1)}`, null, ink, 2.5)

  // Front arm driving forward
  const fElbowX = shX + 16 + launch * 16
  const fElbowY = shY + 34 - launch * 20
  const fHandX = shX + 42 + launch * 26
  const fHandY = shY + 56 - launch * 58
  paint(`M${shX.toFixed(1)} ${shY.toFixed(1)}L${fElbowX.toFixed(1)} ${fElbowY.toFixed(1)}L${fHandX.toFixed(1)} ${fHandY.toFixed(1)}`, null, ink, 8)
  oval(fHandX, fHandY, 5, 5, '#f2cfa7', ink, 1.8)

  // Head
  oval(headX, headY, 15, 15, '#f2cfa7', ink, 2.6)
  const cap = new Path2D()
  cap.arc(headX, headY - 2, 15, Math.PI * 0.95, Math.PI * 1.95)
  paint(cap, ink, ink, 1.8)

  // ================= EQUAL & OPPOSITE FORCE PAIR (ACTION / REACTION) =================
  // Displayed solidly from push onset and preserved as clear causal diagram near push-off point
  if (push > 0.02) {
    ctx.save()
    ctx.globalAlpha = push
    const fLen = 96 * push
    // Contact origin at pedal face (x = 188, y = 262)
    // 1. Action force: foot pushes block LEFT (red, anchored on block)
    const actX1 = blockX - 6
    const actY1 = blockY - 28
    drawArrow(paint, actX1, actY1, actX1 - fLen, actY1, red, 5, 11)
    oval(actX1, actY1, 5.5, 5.5, red, ink, 1.8)

    // 2. Reaction force: block pushes runner RIGHT (teal, anchored on runner/launch vector)
    const reaX1 = blockX + 14 + launch * 102
    const reaY1 = blockY - 46 - launch * 38
    drawArrow(paint, reaX1, reaY1, reaX1 + fLen, reaY1, teal, 5, 11)
    oval(reaX1, reaY1, 5.5, 5.5, teal, ink, 1.8)

    // Equal-length bracket ticks on both arrows
    paint(
      `M${(actX1 - fLen).toFixed(1)} ${actY1 - 8}V${actY1 + 8}` +
      `M${(reaX1 + fLen).toFixed(1)} ${reaY1 - 8}V${reaY1 + 8}`,
      null,
      ink,
      2
    )
    ctx.restore()
  }

  // ================= TABLETOP BOTTOM: WHY THEY DO NOT CANCEL =================
  const compA = ease(0.46, 0.66, p)
  if (compA > 0.01) {
    ctx.save()
    ctx.globalAlpha = compA

    // Left panel: SAME object (forces cancel -> stays still, red X)
    box(46, 336, 256, 54, 10, paper, ink, 2.2)
    // Single block in center
    box(156, 350, 36, 26, 5, '#c7b89c', ink, 2)
    // Opposing equal arrows on the SAME block
    drawArrow(paint, 152, 363, 106, 363, red, 3.4, 8)
    drawArrow(paint, 196, 363, 242, 363, teal, 3.4, 8)
    // Red X badge on left indicating "cancel / no motion"
    oval(76, 363, 13, 13, '#fbe4dd', red, 2)
    paint('M71 358L81 368M81 358L71 368', null, red, 2.6)

    // Right panel: TWO DIFFERENT objects (heavy left, light right -> do NOT cancel!)
    box(338, 336, 256, 54, 10, '#fff4dc', ink, 2.2)
    // Heavy object (left) gets equal red arrow left -> tiny shift
    box(412, 348, 34, 30, 5, '#8c6b4f', ink, 2)
    drawArrow(paint, 408, 363, 366, 363, red, 3.4, 8)
    // Separation gap bar
    ctx.save()
    ctx.setLineDash([3, 3])
    paint('M466 342V384', null, '#203f3b55', 1.8)
    ctx.restore()
    // Light object (right) gets equal teal arrow right -> big acceleration!
    oval(498, 363, 11, 11, teal, ink, 2)
    drawArrow(paint, 513, 363, 555, 363, teal, 3.4, 8)
    // Green check badge on right
    oval(575, 363, 11, 11, '#d8efe6', teal, 2)
    paint('M570 363L574 367L581 359', null, teal, 2.4)

    ctx.restore()
  }
}
