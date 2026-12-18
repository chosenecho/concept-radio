import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '冰面舞台上左右对照同一位花样滑冰选手：左侧双臂平展、质量远离转轴，旋转半径大且转速较慢；右侧双臂向胸前收拢、质量贴近转轴，旋转半径骤缩而转速成倍加快，金色竖直转轴始终笔直稳定。'
export const beats = [[0, 0], [2, .24], [5, .56], [7, .78]]

function drawSpinArcs(paint, cx, cy, rx, ry, phase, count, color, width) {
  for (let i = 0; i < count; i++) {
    const a0 = phase + (i * Math.PI * 2) / count
    const span = count > 2 ? 1.15 : 1.35
    const a1 = a0 + span
    const steps = 10
    let d = ''
    for (let s = 0; s <= steps; s++) {
      const a = a0 + (span * s) / steps
      const x = cx + Math.cos(a) * rx
      const y = cy + Math.sin(a) * ry
      d += (s === 0 ? 'M' : 'L') + `${x.toFixed(1)} ${y.toFixed(1)}`
    }
    paint(d, null, color, width)
    // Arrowhead at end of spin arc
    const ex = cx + Math.cos(a1) * rx
    const ey = cy + Math.sin(a1) * ry
    const tx = -Math.sin(a1) * rx
    const ty = Math.cos(a1) * ry
    const tlen = Math.hypot(tx, ty) || 1
    const ux = tx / tlen
    const uy = ty / tlen
    const px = -uy
    const py = ux
    const h = 7.5
    paint(
      `M${(ex - ux * h + px * h * 0.55).toFixed(1)} ${(ey - uy * h + py * h * 0.55).toFixed(1)}` +
      `L${ex.toFixed(1)} ${ey.toFixed(1)}` +
      `L${(ex - ux * h - px * h * 0.55).toFixed(1)} ${(ey - uy * h - py * h * 0.55).toFixed(1)}`,
      null,
      color,
      width
    )
  }
}

function drawSkaterSpin(ctx, b, cx, iceY, armSpread, phase, isFast) {
  const { box, oval, paint } = b

  // Ice contact disc & radius ring showing mass distribution radius
  const ringRx = 34 + armSpread * 56 // 90px wide -> 34px tight
  const ringRy = 13 + armSpread * 11 // 24px -> 13px
  oval(cx, iceY, ringRx, ringRy, '#d6ebe6aa', isFast ? teal : '#7d9990', 2.4)

  // Stable vertical rotation axis (golden line stays dead straight!)
  paint(`M${cx} 44V${iceY + 6}`, null, gold, 2.8)
  // Top axis stability chevron
  paint(`M${cx - 6} 52L${cx} 42L${cx + 6} 52`, null, gold, 2.6)

  // Spin motion arcs around waist/feet
  const arcColor = isFast ? red : teal
  const arcCount = isFast ? 3 : 2
  drawSpinArcs(paint, cx, iceY - 4, ringRx + 10, ringRy + 4, phase, arcCount, arcColor, isFast ? 3.2 : 2.6)
  if (isFast) {
    // Extra upper-body high-speed swirl rings
    drawSpinArcs(paint, cx, 178, 44, 12, phase * 1.4 + 0.8, 3, red, 2.8)
    drawSpinArcs(paint, cx, 146, 36, 10, phase * 1.4 + 2.1, 2, gold, 2.4)
  }

  // Skate pivot blade on ice center
  paint(`M${cx - 10} ${iceY}H${cx + 10}`, null, ink, 3.6)
  // Standing leg + slightly tucked free leg
  paint(`M${cx} ${iceY - 2}V${iceY - 68}`, null, ink, 7.5)
  paint(`M${cx} ${iceY - 64}L${cx + 12} ${iceY - 42}L${cx + 3} ${iceY - 26}`, null, '#385854', 6)

  // Flared skating skirt (subtle rotation sway)
  const skirtSway = Math.sin(phase) * 3
  const skirt = new Path2D()
  skirt.moveTo(cx - 11, iceY - 82)
  skirt.lineTo(cx + 11, iceY - 82)
  skirt.lineTo(cx + 22 + skirtSway, iceY - 56)
  skirt.lineTo(cx - 22 + skirtSway, iceY - 56)
  skirt.closePath()
  paint(skirt, isFast ? red : teal, ink, 2.4)

  // Torso
  box(cx - 12, iceY - 126, 24, 46, 10, isFast ? red : teal, ink, 2.4)

  // Arms + weighted golden hands (visually highlights mass radius R!)
  const shY = iceY - 116
  const armReachX = 16 + armSpread * 66 // 82px when extended -> 16px when tucked!
  const handY = shY + (1 - armSpread) * 14
  const elbowX = 14 + armSpread * 34
  const elbowY = shY + (1 - armSpread) * 18

  // Left arm
  paint(`M${cx - 10} ${shY}L${(cx - elbowX).toFixed(1)} ${elbowY.toFixed(1)}L${(cx - armReachX).toFixed(1)} ${handY.toFixed(1)}`, null, ink, 6.2)
  // Right arm
  paint(`M${cx + 10} ${shY}L${(cx + elbowX).toFixed(1)} ${elbowY.toFixed(1)}L${(cx + armReachX).toFixed(1)} ${handY.toFixed(1)}`, null, ink, 6.2)

  // Golden mass-marker spheres at hands (makes radius contraction impossible to miss!)
  oval(cx - armReachX, handY, 8.5, 8.5, gold, ink, 2.2)
  oval(cx + armReachX, handY, 8.5, 8.5, gold, ink, 2.2)

  // Radius caliper line placed cleanly ABOVE head/bun (y = iceY - 180 = 98, zero contact with head contour)
  const caliperY = iceY - 180
  ctx.save()
  ctx.setLineDash([4, 3])
  paint(`M${cx} ${caliperY}H${(cx + armReachX).toFixed(1)}`, null, ink, 2)
  ctx.restore()
  paint(`M${(cx + armReachX).toFixed(1)} ${caliperY - 5}V${caliperY + 5}`, null, ink, 2.2)

  // Head
  oval(cx, iceY - 144, 14, 14, '#f2cfa7', ink, 2.5)
  const hair = new Path2D()
  hair.arc(cx, iceY - 147, 14, Math.PI, Math.PI * 2)
  paint(hair, ink, ink, 1.8)
  // Hair bun
  oval(cx, iceY - 161, 6, 5, ink)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Ice stage platform
  const iceY = 278
  box(32, iceY - 10, 576, 36, 14, grad(32, iceY - 10, 32, iceY + 26, '#e0f2ee', '#b9ded8'), ink, 2.4)

  // Transition progress: right skater pulls arms in smoothly from p = 0.22 to 0.56
  const tuck = ease(0.22, 0.56, p)
  const rightSpread = 1 - tuck

  // Deterministic spin phases:
  // Left skater stays arms-wide -> slow constant angular speed
  const slowPhase = p * Math.PI * 2.4
  // Right skater accelerates cleanly as arms tuck in (3x speed once tucked!)
  const fastPhase = p * Math.PI * 2.4 + Math.max(0, p - 0.22) * Math.PI * 6.8 * tuck

  // Draw Left (Wide arms, slow spin) & Right (Tucked arms, fast spin)
  drawSkaterSpin(ctx, b, 174, iceY, 1, slowPhase, false)
  drawSkaterSpin(ctx, b, 466, iceY, rightSpread, fastPhase, tuck > 0.55)

  // Center transformation arrow (left wide -> right tucked)
  const arrowA = ease(0.18, 0.36, p)
  if (arrowA > 0.01) {
    ctx.save()
    ctx.globalAlpha = arrowA
    paint('M292 178H348M339 170L349 178L339 186', null, gold, 4.2)
    // Inward tuck chevron cues above arrow
    paint('M304 152L315 158L304 164M336 152L325 158L336 164', null, ink, 2.4)
    ctx.restore()
  }

  // ================= TABLETOP BOTTOM: ANGULAR MOMENTUM (R x omega = CONST) =================
  // Left box: Wide Radius (88px) x Low Speed (20px) = area 1760
  // Right box: Narrow Radius (34px) x High Speed (52px -> capped neatly at 40px height, 44px width -> area 1760)
  box(66, 336, 508, 54, 10, paper, ink, 2.2)

  // Left conserved rectangle (wide & short: large radius, slow spin)
  box(130, 362, 88, 20, 4, teal, ink, 2)
  // Radius width marker bar underneath
  paint('M130 385H218', null, gold, 3)

  // Equal sign in center (angular momentum conserved!)
  paint('M306 357H334M306 369H334', null, ink, 3.6)

  // Right conserved rectangle (morphs smoothly from wide&short to narrow&tall, keeping EXACT same area 1760!)
  const rw = 88 - 44 * tuck // 88 -> 44
  const rh = 1760 / rw // 20 -> 40
  const rx = 466 - rw / 2
  const ry = 382 - rh
  box(rx, ry, rw, rh, 4, tuck > 0.55 ? red : teal, ink, 2)
  paint(`M${rx.toFixed(1)} 385H${(rx + rw).toFixed(1)}`, null, gold, 3)

  // Small rotational stability dot indicators on far left and far right
  oval(94, 363, 10, 10, '#ddeae2', teal, 2.2)
  paint('M94 351V375', null, gold, 2.4)
  oval(546, 363, 10, 10, '#fbe4dd', red, 2.2)
  paint('M546 351V375', null, gold, 2.4)
}
