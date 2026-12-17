import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '书店的商城组和读书会预约组之间隔着断开的虚线，各自向下做出一张独立登记表。同一位顾客在左边填完两行资料，走到右边时资料被中间红叉挡住传不过去，只好把相同的两行再填一遍。'
export const beats = [[0, 0], [2, .22], [4, .44], [6, .62], [8, .82]]

function drawMiniPerson(b, x, y, shirt, scale = 1) {
  const { oval, paint, at } = b
  at(x, y, () => {
    paint('M-11 14Q-11 2 0 2Q11 2 11 14Z', shirt, ink, 2)
    oval(0, -6, 7.5, 7.5, '#ffdbb4', ink, 2)
  }, 0, scale)
}

function drawTeam(ctx, b, cx, cy, accent, badgeType) {
  const { oval, box, paint } = b
  // Soft circular enclosure for the team
  oval(cx, cy, 66, 44, accent === teal ? '#e4f1ee' : '#f8eed8', accent, 2.4)
  // Internal collaboration triangle
  paint(`M${cx - 28} ${cy + 12}L${cx} ${cy - 18}L${cx + 28} ${cy + 12}Z`, null, accent, 2.2)
  drawMiniPerson(b, cx - 28, cy + 12, accent, 0.95)
  drawMiniPerson(b, cx + 28, cy + 12, accent, 0.95)
  drawMiniPerson(b, cx, cy - 16, accent, 0.95)

  // Tiny icon badge on outer edge (shopping bag vs book club bookmark — zero text)
  const bx = badgeType === 'shop' ? cx - 64 : cx + 64
  const by = cy - 22
  oval(bx, by, 15, 15, paper, ink, 2)
  if (badgeType === 'shop') {
    box(bx - 7, by - 2, 14, 10, 2, teal, ink, 1.6)
    paint(`M${bx - 4} ${by - 2}Q${bx} ${by - 10} ${bx + 4} ${by - 2}`, null, ink, 1.8)
  } else {
    box(bx - 6, by - 7, 12, 14, 2, gold, ink, 1.6)
    paint(`M${bx - 1} ${by - 7}V${by + 3}L${bx + 2} ${by}L${bx + 5} ${by + 3}V${by - 7}`, red, null, 0)
  }
}

function drawForm(ctx, b, x, y, w, h, headerColor, row1Fill, row2Fill, doneAlpha, isDuplicate) {
  const { box, oval, paint } = b
  // Card shadow
  box(x + 4, y + 5, w, h, 12, '#1e3c371a')
  // Card body
  box(x, y, w, h, 12, paper, ink, 2.6)
  // Header strip
  box(x + 1.5, y + 1.5, w - 3, 24, 10, headerColor)
  box(x + 1.5, y + 14, w - 3, 12, 0, headerColor)
  paint(`M${x} ${y + 26}H${x + w}`, null, ink, 2)
  // Three decorative header dots
  oval(x + 16, y + 13, 3.5, 3.5, paper)
  oval(x + 28, y + 13, 3.5, 3.5, paper)

  // Row 1: Person silhouette icon (Name field) + Input bar
  const r1y = y + 48
  oval(x + 26, r1y + 5, 5, 5, '#d6ccb8', ink, 1.6)
  paint(`M${x + 18} ${r1y + 18}Q${x + 18} ${r1y + 11} ${x + 26} ${r1y + 11}Q${x + 34} ${r1y + 11} ${x + 34} ${r1y + 18}Z`, '#d6ccb8', ink, 1.6)
  box(x + 46, r1y, w - 64, 24, 6, '#f6efde', '#b8ac95', 1.8)
  if (row1Fill > 0.01) {
    // Identical two-segment pill fingerprint for "same personal info"
    const maxW = w - 76
    const seg1 = Math.min(1, row1Fill / 0.62)
    const seg2 = Math.max(0, (row1Fill - 0.68) / 0.32)
    if (seg1 > 0.01) box(x + 52, r1y + 6, Math.max(6, maxW * 0.56 * seg1), 12, 6, teal)
    if (seg2 > 0.01) box(x + 52 + maxW * 0.64, r1y + 6, Math.max(6, maxW * 0.34 * seg2), 12, 6, teal)
  }

  // Row 2: Handset icon (Phone field) + Input bar
  const r2y = y + 88
  paint(`M${x + 21} ${r2y + 4}Q${x + 18} ${r2y + 13} ${x + 29} ${r2y + 19}L${x + 33} ${r2y + 15}L${x + 29} ${r2y + 12}Q${x + 26} ${r2y + 13} ${x + 24} ${r2y + 9}L${x + 27} ${r2y + 6}Z`, '#d6ccb8', ink, 1.6)
  box(x + 46, r2y, w - 64, 24, 6, '#f6efde', '#b8ac95', 1.8)
  if (row2Fill > 0.01) {
    // Identical three-dot-dash rhythm fingerprint for phone number
    const maxW = w - 76
    const s1 = Math.min(1, row2Fill / 0.34)
    const s2 = Math.max(0, Math.min(1, (row2Fill - 0.36) / 0.32))
    const s3 = Math.max(0, (row2Fill - 0.70) / 0.30)
    if (s1 > 0.01) box(x + 52, r2y + 6, Math.max(6, maxW * 0.28 * s1), 12, 6, teal)
    if (s2 > 0.01) box(x + 52 + maxW * 0.34, r2y + 6, Math.max(6, maxW * 0.28 * s2), 12, 6, teal)
    if (s3 > 0.01) box(x + 52 + maxW * 0.68, r2y + 6, Math.max(6, maxW * 0.30 * s3), 12, 6, teal)
  }

  // Subtle duplicate outline pulse on right form once filled
  if (isDuplicate && doneAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = doneAlpha * 0.9
    box(x - 3, y - 3, w + 6, h + 6, 14, null, red, 2.5)
    ctx.restore()
  }

  // Checkmark badge on header corner when complete
  if (doneAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = doneAlpha
    oval(x + w - 16, y + 13, 10, 10, paper, ink, 1.8)
    paint(`M${x + w - 21} ${y + 13}L${x + w - 17} ${y + 17}L${x + w - 11} ${y + 9}`, null, isDuplicate ? red : teal, 2.6)
    ctx.restore()
  }
}

function drawCustomer(ctx, b, cx, footY, walkPhase, writingPulse) {
  const { oval, paint, at } = b
  const stride = Math.sin(walkPhase * Math.PI * 4) * (walkPhase > 0 && walkPhase < 1 ? 1 : 0)
  const bob = Math.abs(stride) * 3.5

  // Ground shadow
  oval(cx, footY + 2, 24, 6, '#1c3a3524')

  at(cx, footY - bob, () => {
    // Legs (grounded cleanly at footY when stationary)
    const lFootX = -8 + stride * 10
    const rFootX = 8 - stride * 10
    const lFootY = Math.min(0, -stride * 4)
    const rFootY = Math.min(0, stride * 4)
    paint(`M-7 -24L${lFootX} ${lFootY}`, null, ink, 5.5)
    paint(`M7 -24L${rFootX} ${rFootY}`, null, ink, 5.5)

    // Torso (distinct warm gold sweater so audience recognizes SAME customer!)
    paint('M-19 -20Q-20 -52 0 -52Q20 -52 19 -20Z', gold, ink, 2.6)
    // Collar detail
    paint('M-7 -50Q0 -44 7 -50', null, paper, 2.4)

    // Writing arm raised toward form when writingPulse > 0
    const armLift = writingPulse * 30
    const handWiggle = Math.sin(writingPulse * Math.PI * 6) * 4 * writingPulse
    paint(`M16 -40Q${26 + handWiggle} ${-48 - armLift * 0.5} ${12 + handWiggle} ${-56 - armLift}`, null, ink, 4.5)
    oval(12 + handWiggle, -56 - armLift, 4.5, 4.5, '#ffdbb4', ink, 1.8)
    // Left resting arm
    paint('M-16 -40Q-24 -30 -18 -22', null, ink, 4.5)

    // Head + hair bun (distinct silhouette)
    oval(0, -68, 15, 15, '#ffdbb4', ink, 2.5)
    paint('M-15 -70Q-14 -86 0 -86Q14 -86 15 -70Q6 -76 -15 -70Z', ink, ink, 1.5)
    oval(0, -86, 6.5, 5.5, ink)
    // Eyes
    oval(-5, -67, 1.8, 2.1, ink)
    oval(5, -67, 1.8, 2.1, ink)
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop + tabletop floor
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 344, '#ddeae2', '#f2efe0'))
  box(0, 344, 640, 56, 0, '#eadcc3')
  paint('M0 344H640', null, '#c7b59a', 2.5)

  // --- TOP: Two separate teams with broken communication gap ---
  drawTeam(ctx, b, 175, 70, teal, 'shop')
  drawTeam(ctx, b, 465, 70, gold, 'club')

  // Broken dashed communication line between teams
  ctx.save()
  ctx.strokeStyle = '#9aa8a4'
  ctx.lineWidth = 2.8
  ctx.setLineDash([7, 6])
  paint('M248 70H300', null, '#8f9e9a', 2.8)
  paint('M340 70H392', null, '#8f9e9a', 2.8)
  ctx.setLineDash([])
  // Vertical gap barrier marks
  paint('M313 54V86M327 54V86', null, red, 2.8)
  ctx.restore()

  // --- DOWNWARD PROJECTION ARROWS (Team structure -> System structure) ---
  const proj = ease(.10, .22, p)
  if (proj > 0.01) {
    const arrowY2 = 120 + proj * 30
    for (const cx of [175, 465]) {
      const col = cx < 320 ? teal : gold
      paint(`M${cx} 118V${arrowY2}`, null, col, 3.2)
      if (proj > 0.5) {
        paint(`M${cx - 7} ${arrowY2 - 7}L${cx} ${arrowY2 + 2}L${cx + 7} ${arrowY2 - 7}`, null, col, 3.2)
      }
    }
  }

  // --- MIDDLE: Two disconnected forms ---
  const formReveal = ease(.14, .24, p)
  const leftR1 = ease(.25, .32, p)
  const leftR2 = ease(.33, .40, p)
  const leftDone = ease(.40, .44, p)

  const rightR1 = ease(.62, .69, p)
  const rightR2 = ease(.70, .77, p)
  const rightDone = ease(.77, .82, p)

  if (formReveal > 0.01) {
    ctx.save()
    ctx.globalAlpha = formReveal
    drawForm(ctx, b, 68, 156, 214, 134, teal, leftR1, leftR2, leftDone, false)
    drawForm(ctx, b, 358, 156, 214, 134, gold, rightR1, rightR2, rightDone, true)

    // Broken pipe / disconnected bridge between the two forms
    paint('M282 223H301', null, ink, 3)
    paint('M339 223H358', null, ink, 3)
    paint('M301 215V231M339 215V231', null, ink, 3)

    // Red X at the break point (pulses when transfer fails around p=0.50..0.58)
    const blockPulse = ease(.48, .53, p) * (1 - ease(.56, .62, p))
    const xScale = 1 + blockPulse * 0.28
    b.at(320, 223, () => {
      oval(0, 0, 15, 15, '#fdf0ec', red, 2.6)
      paint('M-6 -6L6 6M6 -6L-6 6', null, red, 3.2)
    }, 0, xScale)
    ctx.restore()
  }

  // --- FAILED DATA TRANSFER PACKET (p = 0.44..0.58) ---
  // Shows customer's filled data trying to cross from left form to right form, hitting the red X and bouncing back!
  if (p >= .44 && p < .60) {
    const go = ease(.44, .51, p)
    const bounce = ease(.51, .59, p)
    const pktX = 278 + go * 28 - bounce * 22
    const pktAlpha = (1 - ease(.55, .60, p)) * ease(.44, .47, p)
    if (pktAlpha > 0.01) {
      ctx.save()
      ctx.globalAlpha = pktAlpha
      box(pktX - 16, 207, 32, 32, 6, paper, red, 2.2)
      box(pktX - 10, 214, 20, 5, 2.5, teal)
      box(pktX - 10, 224, 14, 5, 2.5, teal)
      ctx.restore()
    }
  }

  // --- FOOTPRINT TRAIL FROM LEFT TO RIGHT (persistent cue that it's the SAME customer!) ---
  const walkU = ease(.43, .59, p)
  if (walkU > 0.05) {
    ctx.save()
    ctx.strokeStyle = '#9c8a72'
    ctx.lineWidth = 2.4
    ctx.setLineDash([5, 6])
    const trailEnd = 175 + walkU * 260
    paint(`M185 378H${Math.min(445, trailEnd)}`, null, '#9c8a72', 2.4)
    ctx.setLineDash([])
    if (walkU > 0.85) {
      paint('M438 372L446 378L438 384', null, '#9c8a72', 2.4)
    }
    ctx.restore()
  }

  // --- SAME CUSTOMER WALKING FROM LEFT FORM TO RIGHT FORM ---
  const custX = 175 + walkU * 290
  const writeLeft = ease(.24, .27, p) * (1 - ease(.40, .43, p))
  const writeRight = ease(.61, .64, p) * (1 - ease(.78, .81, p))
  drawCustomer(ctx, b, custX, 384, walkU, Math.max(writeLeft, writeRight))
}
