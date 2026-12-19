import { brushes, ease, ink, teal, red, gold, paper } from '../core/shared.mjs'

export const alt = '两把水壶倒水对照。左边雕花繁复的短嘴壶一倾斜，水流顺着短嘴乱滴洒在桌上；右边去掉多余装饰并拉出修长鹅颈细嘴，水流精准稳定落进小杯中央。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawCup(ctx, b, cx, cy, fillLevel, steamU) {
  const { paint, oval } = b
  // Saucer shadow & saucer
  oval(cx, cy + 28, 42, 7, '#8c765833')
  oval(cx, cy + 24, 38, 8, '#f5ebd6', ink, 2.2)

  // Cup handle
  paint(`M${cx + 22} ${cy - 10}Q${cx + 38} ${cy - 10} ${cx + 38} ${cy + 4}Q${cx + 38} ${cy + 16} ${cx + 20} ${cy + 16}`, null, ink, 3.2)

  // Cup body
  paint(
    `M${cx - 24} ${cy - 18}L${cx + 24} ${cy - 18}Q${cx + 22} ${cy + 22} ${cx} ${cy + 22}Q${cx - 22} ${cy + 22} ${cx - 24} ${cy - 18}Z`,
    paper,
    ink,
    2.6
  )

  // Liquid surface inside cup rim
  const rimW = 22
  oval(cx, cy - 18, rimW, 6.5, '#e8dcc3', ink, 2)
  if (fillLevel > 0.02) {
    const ry = cy - 18 + (1 - fillLevel) * 5
    oval(cx, ry, rimW - 2, 5, '#469e92', '#266960', 1.6)
  }

  // Gentle rising steam wisps when cleanly filled
  if (steamU > 0.02) {
    ctx.save()
    ctx.globalAlpha = steamU * 0.65
    paint(`M${cx - 8} ${cy - 28}Q${cx - 13} ${cy - 40} ${cx - 6} ${cy - 52}`, null, '#fffae9', 2.8)
    paint(`M${cx + 8} ${cy - 26}Q${cx + 13} ${cy - 38} ${cx + 6} ${cy - 50}`, null, '#fffae9', 2.8)
    ctx.restore()
  }
}

function drawOrnateKettle(ctx, b, cx, cy, tiltU) {
  const { paint, oval, grad, at } = b
  const angle = tiltU * 0.48
  at(cx, cy, () => {
    // Oversized curly decorative handle
    paint('M-40 -14C-76 -36 -82 32 -42 36C-64 46 -78 24 -64 6', null, '#c98836', 4.5)
    paint('M-40 -14C-76 -36 -82 32 -42 36', null, ink, 2.2)

    // Stubby, flat, blunt spout (poor pouring geometry!)
    paint('M38 -14L62 -20L60 2L42 12Z', '#d48d46', ink, 2.6)

    // Bulbous over-ornamented body
    paint(
      'M-34 -34Q-56 0 -42 36Q0 48 42 36Q56 0 34 -34Z',
      grad(-46, -30, 46, 40, '#e8a85c', '#c76846', '#9e432a'),
      ink,
      2.8
    )

    // Excessive scalloped frills & curlicue ornaments on belly
    paint('M-44 6Q-32 -6 -20 6Q-8 -6 4 6Q16 -6 28 6Q36 -4 44 6', null, gold, 3.2)
    paint('M-38 22Q-24 12 -10 22Q4 12 18 22Q30 12 38 22', null, '#ffebaa', 2.4)
    oval(-16, -8, 9, 9, gold, ink, 1.8)
    oval(14, -8, 9, 9, gold, ink, 1.8)
    oval(0, -14, 7, 7, '#ffebaa', ink, 1.6)

    // Frilly dome lid with tall knobby finial
    paint('M-34 -34Q0 -56 34 -34Z', gold, ink, 2.4)
    oval(0, -52, 8, 8, '#e39a3b', ink, 2.2)
    oval(0, -61, 4, 4, gold, ink, 1.8)
  }, angle)
}

function drawGooseneckKettle(ctx, b, cx, cy, frillFade, neckExtend, tiltU) {
  const { paint, oval, grad, at } = b
  const angle = tiltU * 0.44
  at(cx, cy, () => {
    // Ghosted decorative frills peeling/fading away during simplification
    if (frillFade > 0.02) {
      ctx.save()
      ctx.globalAlpha = frillFade * 0.65
      const drift = (1 - frillFade) * 18
      oval(-16 - drift, -10 - drift * 0.5, 8, 8, gold, ink, 1.6)
      oval(14 + drift, -10 - drift * 0.5, 8, 8, gold, ink, 1.6)
      paint(`M${-34} ${8 + drift}Q0 ${-4 + drift} ${34} ${8 + drift}`, null, gold, 2.8)
      ctx.restore()
    }

    // Ergonomic minimal handle
    paint('M-32 -24L-54 -20Q-62 4 -50 28L-36 28', null, ink, 6)
    paint('M-32 -24L-54 -20Q-62 4 -50 28L-36 28', null, '#3c625e', 2.6)

    // Slender S-curve gooseneck spout extending smoothly outward
    const sx = 34 + neckExtend * 54
    const sy = -10 - neckExtend * 22
    paint(
      `M34 24C${48 + neckExtend * 14} 24 ${50 + neckExtend * 22} ${6 - neckExtend * 14} ${sx} ${sy}`,
      null,
      ink,
      9.5
    )
    paint(
      `M34 24C${48 + neckExtend * 14} 24 ${50 + neckExtend * 22} ${6 - neckExtend * 14} ${sx} ${sy}`,
      null,
      teal,
      4.5
    )

    // Clean, minimal tapered matte-teal kettle body
    paint(
      'M-28 -36L28 -36L38 36Q0 42 -38 36Z',
      grad(-36, -34, 38, 38, '#4ba296', teal, '#215d56'),
      ink,
      2.8
    )
    // Subtle clean specular highlight strip
    paint('M-18 -26L-24 26', null, '#fffae955', 4)

    // Flush minimal lid & tiny wooden knob
    paint('M-30 -36H30', null, ink, 3.2)
    oval(0, -42, 7, 5, '#b8824a', ink, 2)
  }, angle)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & warm tabletop
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  // Left sequence: ornate stubby-spout kettle tilts (0.10..0.30), dribbles & spills puddle (0.22..0.44)
  const leftTilt = ease(.10, .30, p)
  const leftPour = ease(.20, .36, p)
  const leftSpill = ease(.26, .46, p)
  const leftBadge = ease(.38, .48, p)

  // Right sequence: strip frills (0.12..0.28), extend gooseneck (0.18..0.36), tilt (0.38..0.54), pour cleanly (0.48..0.72)
  const rightFrill = 1 - ease(.10, .28, p)
  const rightNeck = ease(.16, .36, p)
  const rightTilt = ease(.38, .54, p)
  const rightPour = ease(.48, .62, p)
  const rightFill = ease(.54, .74, p)
  const rightBadge = ease(.64, .75, p)

  // Spilled water puddle on left table (outside the cup!)
  if (leftSpill > 0.02) {
    ctx.save()
    ctx.globalAlpha = leftSpill * 0.78
    oval(188, 326, 46 * leftSpill, 9 * leftSpill, '#58a3ad')
    oval(152, 332, 22 * leftSpill, 5 * leftSpill, '#58a3ad')
    ctx.restore()
  }

  // Two identical teacups resting on the table
  drawCup(ctx, b, 238, 294, leftSpill * 0.14, 0)
  drawCup(ctx, b, 542, 294, rightFill, ease(.64, .76, p))

  // Left messy dribbling stream running off the blunt spout & splashing outside cup
  const lAngle = leftTilt * 0.48
  const lTipX = 130 + 60 * Math.cos(lAngle) - (-4) * Math.sin(lAngle)
  const lTipY = 166 + 60 * Math.sin(lAngle) + (-4) * Math.cos(lAngle)
  if (leftPour > 0.02) {
    ctx.save()
    ctx.globalAlpha = leftPour
    // Irregular clinging dribble dropping down onto table around x=188 (missing cup at x=238!)
    paint(`M${lTipX.toFixed(1)} ${lTipY.toFixed(1)}Q${(lTipX - 5).toFixed(1)} 234 ${(lTipX + 2).toFixed(1)} 274Q${(lTipX + 5).toFixed(1)} 300 188 322`, null, '#4d9aa6', 6.5)
    paint(`M${(lTipX + 2).toFixed(1)} ${(lTipY + 4).toFixed(1)}Q${(lTipX + 14).toFixed(1)} 230 ${(lTipX + 22).toFixed(1)} 262`, null, '#6bb5bf', 3.5)
    // Scattered stray droplets splashing onto table
    const drops = [
      [172, 248, 4.5],
      [198, 286, 5],
      [166, 296, 4],
      [212, 272, 3.8],
      [178, 314, 4.5],
    ]
    drops.forEach(([dx, dy, dr]) => {
      oval(dx, dy, dr, dr * 1.25, '#58a3ad', '#2b6b73', 1.2)
    })
    ctx.restore()
  }

  // Right clean laminar gooseneck stream landing dead-center in the cup (x=542, y=276)!
  const rAngle = rightTilt * 0.44
  const rsx = 34 + rightNeck * 54
  const rsy = -10 - rightNeck * 22
  const rTipX = 434 + rsx * Math.cos(rAngle) - rsy * Math.sin(rAngle)
  const rTipY = 166 + rsx * Math.sin(rAngle) + rsy * Math.cos(rAngle)
  if (rightPour > 0.02) {
    ctx.save()
    ctx.globalAlpha = rightPour
    paint(`M${rTipX.toFixed(1)} ${rTipY.toFixed(1)}Q${(rTipX + 14).toFixed(1)} ${(rTipY + 20).toFixed(1)} 542 276`, null, '#3e9690', 5.2)
    paint(`M${(rTipX + 1).toFixed(1)} ${(rTipY + 2).toFixed(1)}Q${(rTipX + 12).toFixed(1)} ${(rTipY + 22).toFixed(1)} 541 274`, null, '#9be0d8', 2)
    // Tiny centered ripple where stream enters teacup
    oval(542, 276, 8 * rightPour, 2.8 * rightPour, null, paper, 1.8)
    ctx.restore()
  }

  // Draw both kettles
  drawOrnateKettle(ctx, b, 130, 166, leftTilt)
  drawGooseneckKettle(ctx, b, 434, 166, rightFrill, rightNeck, rightTilt)

  // Bottom tabletop badges (zero text)
  if (leftBadge > 0.01) {
    ctx.save()
    ctx.globalAlpha = leftBadge
    oval(170, 366, 17, 17, '#fdf0ec', red, 2.6)
    paint('M163 359L177 373M177 359L163 373', null, red, 3.2)
    ctx.restore()
  }

  if (rightBadge > 0.01) {
    ctx.save()
    ctx.globalAlpha = rightBadge
    oval(482, 366, 17, 17, '#e8f6f3', teal, 2.6)
    paint('M473 366L479 373L492 359', null, teal, 3.4)
    ctx.restore()
  }
}
