import { brushes, ease, ink, teal, red, gold, paper } from './_shared.mjs'

export const alt = '左右两台四眼炉灶对照。左灶四个旋钮排成一字横排，拧动左二旋钮却意外点亮对角右上灶眼并打叉；右灶旋钮按灶眼空间位置错落排布，拧动左下旋钮精准点亮对应左下灶眼并打勾。'
export const beats = [[0, 0], [2, .28], [4, .56], [6, .78]]

function drawBurner(ctx, b, cx, cy, litU, isMismatch) {
  const { oval, paint } = b
  // Outer burner grate
  oval(cx, cy, 32, 32, '#2d4845', ink, 2.4)
  oval(cx, cy, 22, 22, '#3d5c58', ink, 1.8)
  // Cross grate spokes
  paint(`M${cx - 30} ${cy}H${cx - 12}M${cx + 12} ${cy}H${cx + 30}`, null, ink, 2.6)
  paint(`M${cx} ${cy - 30}V${cy - 12}M${cx} ${cy + 12}V${cy + 30}`, null, ink, 2.6)
  // Center cap
  oval(cx, cy, 10, 10, '#5a7874', ink, 1.8)

  // Ignited flame ring
  if (litU > 0.02) {
    ctx.save()
    ctx.globalAlpha = litU
    const glowColor = isMismatch ? red : gold
    const outerR = 26 + litU * 6
    ctx.globalAlpha = litU * 0.32
    oval(cx, cy, outerR + 8, outerR + 8, glowColor)
    ctx.globalAlpha = litU
    // Flame ring & tongues
    oval(cx, cy, 24, 24, null, glowColor, 4.5)
    oval(cx, cy, 19, 19, null, '#ffe47a', 2.4)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      const x1 = cx + Math.cos(a) * 20
      const y1 = cy + Math.sin(a) * 20
      const x2 = cx + Math.cos(a) * (27 + litU * 4)
      const y2 = cy + Math.sin(a) * (27 + litU * 4)
      paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, isMismatch ? '#e05b38' : '#f4a825', 3.4)
    }
    ctx.restore()
  }
}

function drawKnob(ctx, b, cx, cy, turnU, activeColor) {
  const { oval, paint, at } = b
  // Active halo behind turned knob
  if (turnU > 0.05) {
    ctx.save()
    ctx.globalAlpha = turnU * 0.4
    oval(cx, cy, 18, 18, activeColor)
    ctx.restore()
  }
  // Knob base
  oval(cx, cy, 13, 13, paper, ink, 2.4)
  // Rotating pointer ridge (rotates 90 deg clockwise when turned)
  at(cx, cy, () => {
    paint('M0 -10V0', null, turnU > 0.2 ? activeColor : ink, 3.2)
    oval(0, 0, 3.5, 3.5, turnU > 0.2 ? activeColor : ink)
  }, turnU * 1.45)
}

function drawStove(ctx, b, x, y, w, h, staggered, activeKnobIdx, activeBurnerIdx, turnU, litU, isMismatch) {
  const { box, paint } = b

  // Shadow & stove body
  box(x + 6, y + 8, w, h, 14, '#8c765833')
  box(x, y, w, h, 14, '#e5dac3', ink, 3)

  // Top cooking surface (2x2 burners)
  const topH = 176
  box(x + 12, y + 12, w - 24, topH, 10, '#f7f1e1', '#bfb094', 2)

  const burners = [
    { cx: x + 76, cy: y + 58 },  // 0: Back-Left
    { cx: x + 188, cy: y + 58 }, // 1: Back-Right
    { cx: x + 76, cy: y + 142 }, // 2: Front-Left
    { cx: x + 188, cy: y + 142 }, // 3: Front-Right
  ]

  burners.forEach((bn, idx) => {
    drawBurner(ctx, b, bn.cx, bn.cy, idx === activeBurnerIdx ? litU : 0, isMismatch)
  })

  // Bottom control panel
  const py = y + topH + 20
  const ph = h - topH - 32
  box(x + 12, py, w - 24, ph, 8, '#d9ccb2', '#b5a485', 2)

  // Knob positions:
  // Linear (bad): 4 knobs in a flat horizontal row
  // Staggered (good): spatial 2x2 correspondence matching back/front + left/right burners
  const knobs = staggered
    ? [
        { cx: x + 54, cy: py + 22 },  // 0: Back-Left (higher)
        { cx: x + 98, cy: py + 44 },  // 1: Front-Left (lower)
        { cx: x + 166, cy: py + 44 }, // 2: Front-Right (lower)
        { cx: x + 210, cy: py + 22 }, // 3: Back-Right (higher)
      ]
    : [
        { cx: x + 52, cy: py + 33 },
        { cx: x + 104, cy: py + 33 },
        { cx: x + 160, cy: py + 33 },
        { cx: x + 212, cy: py + 33 },
      ]

  // Subtle grouping divider on staggered panel to emphasize left-pair / right-pair spatial mapping
  if (staggered) {
    paint(`M${x + w / 2} ${py + 12}V${py + ph - 12}`, null, '#b2a182', 1.8)
  }

  // Draw connection line between turned knob and ignited burner BEFORE knobs so knob sits cleanly on top
  if (litU > 0.02) {
    const k = knobs[activeKnobIdx]
    const bn = burners[activeBurnerIdx]
    ctx.save()
    ctx.globalAlpha = litU * 0.92
    if (isMismatch) {
      // Unexpected diagonal dashed red line crossing from Knob 1 (left-center) to Back-Right burner!
      ctx.setLineDash([7, 5])
      paint(
        `M${k.cx} ${k.cy - 14}Q${k.cx + 18} ${y + 152} ${bn.cx - 18} ${bn.cy + 24}`,
        null,
        red,
        3.4
      )
      ctx.setLineDash([])
    } else {
      // Direct short vertical teal line from Front-Left knob straight up to Front-Left burner!
      paint(
        `M${k.cx} ${k.cy - 14}Q${k.cx - 8} ${y + 196} ${bn.cx + 6} ${bn.cy + 32}`,
        null,
        teal,
        3.6
      )
    }
    ctx.restore()
  }

  knobs.forEach((kn, idx) => {
    const isAct = idx === activeKnobIdx
    drawKnob(ctx, b, kn.cx, kn.cy, isAct ? turnU : 0, isMismatch ? red : teal)
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & warm tabletop
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  // Left stove sequence: turn Knob 1 (2nd from left) -> unexpectedly lights Back-Right diagonal burner (idx 1)
  const leftTurn = ease(.10, .24, p)
  const leftLit = ease(.20, .34, p)
  const leftBadge = ease(.30, .40, p)

  // Right stove sequence: turn Front-Left staggered knob (idx 1) -> directly lights Front-Left burner (idx 2)
  const rightTurn = ease(.44, .58, p)
  const rightLit = ease(.54, .68, p)
  const rightBadge = ease(.64, .74, p)

  // Left stove: linear 4-in-a-row knobs (mismatch)
  drawStove(ctx, b, 36, 30, 264, 274, false, 1, 1, leftTurn, leftLit, true)

  // Right stove: staggered spatial knobs (natural mapping)
  drawStove(ctx, b, 340, 30, 264, 274, true, 1, 2, rightTurn, rightLit, false)

  // Bottom tabletop badges (zero text)
  if (leftBadge > 0.01) {
    ctx.save()
    ctx.globalAlpha = leftBadge
    oval(168, 360, 18, 18, '#fdf0ec', red, 2.6)
    paint('M161 353L175 367M175 353L161 367', null, red, 3.2)
    ctx.restore()
  }

  if (rightBadge > 0.01) {
    ctx.save()
    ctx.globalAlpha = rightBadge
    oval(472, 360, 18, 18, '#e8f6f3', teal, 2.6)
    paint('M463 360L469 367L482 353', null, teal, 3.4)
    ctx.restore()
  }
}
