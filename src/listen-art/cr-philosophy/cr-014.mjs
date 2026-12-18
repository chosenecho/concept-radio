import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧地板上稳稳立着一张实木桌；中间是眼睛与触感手掌组成的感官框架；右侧心灵泡泡里呈现着经感官加工的经验木桌。闭眼时左侧实木桌依然稳立不消失，睁眼轻触后视觉光线与触感波穿过中间框架，在右侧概念网格里点亮经验中的木桌。'
export const beats = [[0, 0], [2, 0.28], [4, 0.56], [6, 0.78]]

function drawWoodTable(ctx, b, cx, topY, w, legH, style = 'real') {
  const { paint, box, grad } = b
  const x = cx - w / 2
  const topH = 18
  const legW = 12
  const isReal = style === 'real'

  // Floor contact shadow for real table
  if (isReal) {
    b.oval(cx, topY + topH + legH, w * 0.52, 8, '#cbb99888')
  }

  // Back legs (slightly recessed)
  const legDark = isReal ? '#7a5233' : '#588a82'
  const legFront = isReal ? '#9c6b43' : '#78b0a6'
  box(x + 22, topY + topH - 2, legW - 2, legH - 6, 3, legDark, ink, 2.2)
  box(x + w - 22 - (legW - 2), topY + topH - 2, legW - 2, legH - 6, 3, legDark, ink, 2.2)

  // Front legs resting firmly on floor
  box(x + 10, topY + topH - 2, legW, legH + 2, 3, legFront, ink, 2.5)
  box(x + w - 10 - legW, topY + topH - 2, legW, legH + 2, 3, legFront, ink, 2.5)

  // Apron bar under tabletop
  box(x + 14, topY + topH - 2, w - 28, 12, 2, isReal ? '#8b5d38' : '#659c92', ink, 2.2)

  // Tabletop slab
  const topFill = isReal
    ? grad(x, topY, x + w, topY + topH, '#c98e54', '#a86f3c')
    : grad(x, topY, x + w, topY + topH, '#f5c768', '#e3a53a')
  box(x - 6, topY, w + 12, topH, 5, topFill, ink, 2.6)

  // Wood grain or sensory facet lines on tabletop
  if (isReal) {
    paint(`M${x + 10} ${topY + 7}Q${cx} ${topY + 4} ${x + w - 12} ${topY + 8}`, null, '#7a4d28', 1.6)
    paint(`M${x + 26} ${topY + 13}Q${cx + 12} ${topY + 11} ${x + w - 24} ${topY + 13}`, null, '#7a4d28', 1.4)
  } else {
    // Sensory color-patch & hardness grid overlay representing perceived experience
    box(x + 2, topY + 3, 28, 12, 3, '#c04b2b55')
    box(x + 34, topY + 3, 34, 12, 3, '#efae3966')
    box(x + 72, topY + 3, 28, 12, 3, '#32877c55')
  }
}

function drawEyeLens(ctx, b, cx, cy, blinkT) {
  const { paint, box, oval } = b
  // Outer sensory frame ring (concept/perception lens)
  box(cx - 44, cy - 52, 88, 104, 16, '#edf5f1', teal, 3)
  box(cx - 36, cy - 44, 72, 88, 11, paper, '#9ec4bc', 1.8)

  // Eye opening height controlled by blinkT (0 = open, 1 = closed)
  const openH = 22 * (1 - blinkT)
  const eyeY = cy - 10

  if (openH > 2.5) {
    // Open almond eye
    const eyePath = `M${cx - 26} ${eyeY}Q${cx} ${eyeY - openH * 1.45} ${cx + 26} ${eyeY}Q${cx} ${eyeY + openH * 1.45} ${cx - 26} ${eyeY}Z`
    paint(eyePath, '#ffffff', ink, 2.6)
    // Iris & pupil
    const rIris = Math.min(10, openH * 0.62)
    oval(cx - 3, eyeY, rIris, rIris, teal, ink, 2)
    oval(cx - 3, eyeY, rIris * 0.45, rIris * 0.45, ink)
    oval(cx - 6, eyeY - 3, 2.2, 2.2, '#ffffff')
  } else {
    // Firmly closed eyelid curve + eyelashes
    paint(`M${cx - 25} ${eyeY}Q${cx} ${eyeY + 12} ${cx + 25} ${eyeY}`, null, ink, 3)
    paint(`M${cx - 14} ${eyeY + 5}L${cx - 18} ${eyeY + 11}M${cx} ${eyeY + 6}L${cx} ${eyeY + 13}M${cx + 14} ${eyeY + 5}L${cx + 18} ${eyeY + 11}`, null, ink, 2)
  }

  // Lower tactile palm icon inside the same sensory frame
  const handY = cy + 25
  const handAlpha = 1 - blinkT * 0.72
  ctx.save()
  ctx.globalAlpha = handAlpha
  paint(
    `M${cx - 12} ${handY + 8}L${cx - 12} ${handY - 4}Q${cx - 12} ${handY - 8} ${cx - 8} ${handY - 8}Q${cx - 4} ${handY - 8} ${cx - 4} ${handY - 4}L${cx - 4} ${handY - 7}Q${cx - 4} ${handY - 11} ${cx} ${handY - 11}Q${cx + 4} ${handY - 11} ${cx + 4} ${handY - 7}L${cx + 4} ${handY - 4}Q${cx + 4} ${handY - 8} ${cx + 8} ${handY - 8}Q${cx + 12} ${handY - 8} ${cx + 12} ${handY - 4}L${cx + 12} ${handY + 7}Q${cx + 12} ${handY + 14} ${cx} ${handY + 14}Q${cx - 12} ${handY + 14} ${cx - 12} ${handY + 8}Z`,
    '#f4c7a3', ink, 2
  )
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm editorial backdrop + wooden floor
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  // Phase 1 (0.14..0.38): Close eyes & pull back -> left real table stays 100% solid!
  // Phase 2 (0.42..0.72): Reopen eyes & touch table -> sight + touch flow through sensory lens -> construct experience table in mind bubble.
  const closeU = ease(0.14, 0.24, p) * (1 - ease(0.36, 0.46, p))
  const senseFlow = ease(0.46, 0.68, p)
  const mindBuild = ease(0.54, 0.74, p)
  const settledBadge = ease(0.66, 0.76, p)

  // --- LEFT: INDEPENDENT REAL WOOD TABLE (never disappears, even when eyes close!) ---
  const tableCx = 138
  drawWoodTable(ctx, b, tableCx, 204, 146, 102, 'real')

  // Subtle solid existence anchor bracket under the real table
  paint('M58 344H218', null, ink, 3.2)
  paint('M58 338V350M218 338V350', null, ink, 2.8)
  oval(138, 364, 13, 13, '#eaf7f4', teal, 2.6)
  paint('M131 364L136 369L146 358', null, teal, 2.8)

  // When eyes are closed (around p=0.25), add a crisp golden stability halo around the real table
  // so viewers immediately see: closing eyes does NOT make the real table vanish.
  if (closeU > 0.02) {
    ctx.save()
    ctx.globalAlpha = closeU
    box(52, 184, 172, 148, 14, null, gold, 3)
    ctx.restore()
  }

  // --- TOUCHING HAND REACHING TO TABLE EDGE (withdraws when eyes close, rests on edge at p>=0.52) ---
  const handReach = (1 - closeU) * (p < 0.4 ? 1 : ease(0.44, 0.56, p))
  const hx = 224 + (1 - handReach) * 18
  const hy = 213 + (1 - handReach) * 14
  // Hand & wrist first, then sleeve snugly overlapping the wrist so they never detach
  box(hx - 10, hy - 6, 36, 20, 9, '#f4c7a3', ink, 2.2)
  paint(
    `M${hx + 17} ${hy - 4}L${hx + 45} ${hy + 12}L${hx + 39} ${hy + 28}L${hx + 11} ${hy + 13}Z`,
    '#3b6461', ink, 2.2
  )
  // Contact ripple when hand touches table
  if (handReach > 0.75) {
    const rippleA = ease(0.75, 0.98, handReach)
    ctx.save()
    ctx.globalAlpha = rippleA
    paint('M212 194Q204 204 212 214', null, teal, 2.4)
    paint('M205 188Q194 204 205 220', null, teal, 2)
    ctx.restore()
  }

  // --- SENSORY FLOW LINES: TABLE -> LENS -> MIND BUBBLE ---
  const baseFlow = p < 0.36 ? (1 - closeU) * 0.85 : senseFlow
  if (baseFlow > 0.02) {
    ctx.save()
    ctx.globalAlpha = baseFlow
    // Visual ray (gold) from tabletop to eye lens
    paint('M192 198Q234 146 270 162', null, gold, 3.2)
    paint('M260 154L271 162L259 169', null, gold, 2.8)
    // Tactile ray (teal) from table edge to hand in lens
    paint('M226 218Q252 216 270 202', null, teal, 3.2)
    paint('M260 196L271 202L262 211', null, teal, 2.8)
    ctx.restore()
  }

  // --- CENTER: SENSORY & CONCEPTUAL LENS ---
  drawEyeLens(ctx, b, 316, 174, closeU)

  // Output stream from lens into mind bubble
  if (senseFlow > 0.02) {
    ctx.save()
    ctx.globalAlpha = senseFlow
    paint('M362 158Q386 150 404 156', null, gold, 3.2)
    paint('M394 149L405 156L394 164', null, gold, 2.8)
    paint('M362 190Q386 198 404 190', null, teal, 3.2)
    paint('M394 183L405 190L395 198', null, teal, 2.8)
    ctx.restore()
  }

  // --- RIGHT: MIND / EXPERIENCE BUBBLE (contains the perceived table inside a conceptual grid) ---
  const bx = 412, by = 68, bw = 194, bh = 204
  // Thought bubble connector dots
  oval(392, 246, 6, 6, paper, ink, 2.2)
  oval(404, 232, 9, 9, paper, ink, 2.4)

  // Mind bubble frame
  box(bx, by, bw, bh, 26, paper, ink, 3)

  // Conceptual grid inside mind bubble (shows perception always passes through a mental frame)
  ctx.save()
  ctx.strokeStyle = '#d3dfd9'
  ctx.lineWidth = 1.4
  for (let gx = bx + 28; gx < bx + bw - 16; gx += 28) {
    paint(`M${gx} ${by + 16}V${by + bh - 16}`, null, '#d3dfd9', 1.4)
  }
  for (let gy = by + 28; gy < by + bh - 16; gy += 28) {
    paint(`M${bx + 16} ${gy}H${bx + bw - 16}`, null, '#d3dfd9', 1.4)
  }
  ctx.restore()

  // Perceived table inside mind bubble (fades out when eyes close, builds crisply at 100% solid by p=0.74)
  const expAlpha = p < 0.4 ? (1 - closeU) : mindBuild
  if (expAlpha > 0.02) {
    ctx.save()
    ctx.globalAlpha = expAlpha
    drawWoodTable(ctx, b, bx + bw / 2, by + 64, 114, 74, 'experience')
    // Three small sensory-property dots (color=red, warmth=gold, hardness=teal) above the experience table
    oval(bx + 62, by + 36, 7, 7, red, ink, 1.8)
    oval(bx + 97, by + 36, 7, 7, gold, ink, 1.8)
    oval(bx + 132, by + 36, 7, 7, teal, ink, 1.8)
    ctx.restore()
  } else {
    // Empty dashed silhouette inside mind bubble while eyes are closed (contrasts with solid left table!)
    ctx.save()
    ctx.setLineDash([6, 6])
    box(bx + 44, by + 84, 106, 66, 8, null, '#a9b8b2', 2.2)
    ctx.restore()
  }

  // Bottom right summary icon: framed table badge (experience mediated by mind frame)
  if (settledBadge > 0.01) {
    ctx.save()
    ctx.globalAlpha = settledBadge
    // Connecting arrow on floor from real anchor -> lens -> experience frame
    paint('M254 364H378', null, '#94a8a2', 2.6)
    paint('M368 357L379 364L368 371', null, '#94a8a2', 2.6)
    // Framed experience icon on right floor
    box(464, 344, 90, 38, 8, paper, teal, 2.6)
    box(482, 354, 54, 7, 2, gold, ink, 1.8)
    paint('M488 361V374M530 361V374', null, ink, 2.2)
    ctx.restore()
  }
}
