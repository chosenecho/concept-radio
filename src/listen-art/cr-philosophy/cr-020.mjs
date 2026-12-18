import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上方左右两张纸面方案同样精美对称；箭头将两者分别投入下方真实课堂与长期实践检验：左侧方案的学生灯泡依然灰暗、幼苗停滞并标出红叉；右侧方案的学生灯泡依次亮起暖金光芒，树苗长成茂盛青绿大树并亮起青色对勾，展示实用主义以长期真实后果检验观念。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawBulb(b, cx, cy, litU) {
  const { oval, box, paint } = b
  // Glow halo when lit
  if (litU > 0.05) {
    oval(cx, cy - 4, 16, 16, '#ffe58066')
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI + (i * Math.PI) / 5
      const x1 = cx + Math.cos(a) * 12
      const y1 = cy - 4 + Math.sin(a) * 12
      const x2 = cx + Math.cos(a) * 18
      const y2 = cy - 4 + Math.sin(a) * 18
      paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, gold, 2.2)
    }
  }
  oval(cx, cy - 4, 9.5, 10, litU > 0.5 ? '#ffd859' : '#d8dfdd', ink, 2)
  box(cx - 4.5, cy + 5, 9, 5, 1.5, '#99a8a5', ink, 1.6)
}

function drawStudent(b, x, y, coat) {
  const { oval, paint, at } = b
  at(x, y, () => {
    paint('M-13 24Q-13 2 0 0Q13 2 13 24Z', coat, ink, 2.2)
    oval(0, -11, 9.5, 10, '#f4c79c', ink, 2.2)
    paint('M-9.5 -13Q0 -24 9.5 -13Q5 -17 0 -17Q-5 -17 -9.5 -13Z', ink)
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & warm tabletop
  box(0, 0, 640, 342, 0, grad(0, 0, 0, 342, '#ddeae2', '#f2efe0'))
  box(0, 342, 640, 58, 0, '#eadcc3')
  paint('M0 342H640', null, '#d4c3a4', 2.2)

  // Center subtle dashed comparison divider
  ctx.save()
  ctx.setLineDash([6, 6])
  paint('M320 26V334', null, '#b6bdb3', 2.2)
  ctx.restore()

  // Timeline:
  // 0.00..0.22: Top two polished proposal cards look equally impressive on paper
  // 0.22..0.40: Downward action arrows put both proposals into real-world practice
  // 0.36..0.72: Long-term real outcomes diverge sharply (Left: dim bulbs & stunted sprout; Right: bright bulbs & flourishing tree)
  const testU = ease(.20, .38, p)
  const growU = ease(.36, .70, p)
  const badgeU = ease(.56, .72, p)

  // =========================================================================
  // 1. TOP ROW: Two Equally Polished Proposal Blueprints (y=24..116)
  // =========================================================================
  // Left Proposal Card (ornate symmetrical rosette — looks grand on paper)
  box(44, 24, 240, 90, 12, paper, gold, 2.8)
  box(52, 32, 224, 74, 8, '#fdf7e3', '#dfc78e', 1.6)
  // Ornate symmetrical badge & ribbon
  oval(164, 65, 22, 22, gold, ink, 2.2)
  paint('M164 48L169 60L181 65L169 70L164 82L159 70L147 65L159 60Z', '#fff4c2', ink, 1.6)
  paint('M152 84L146 98L158 93L164 99L170 93L182 98L176 84', null, red, 2.4)
  // Symmetrical decorative side bars
  paint('M74 58H126M84 72H126M202 58H254M202 72H244', null, '#c7b281', 3)

  // Right Proposal Card (clean structured steps — also neat on paper)
  box(356, 24, 240, 90, 12, paper, teal, 2.8)
  box(364, 32, 224, 74, 8, '#edf7f4', '#a8ccc4', 1.6)
  // Clean 3-step ladder diagram
  box(392, 74, 36, 18, 4, '#cbe6e0', ink, 2)
  box(454, 60, 40, 32, 4, '#79bdb1', ink, 2)
  box(520, 44, 44, 48, 4, teal, ink, 2)
  paint('M428 74L450 66M494 60L516 50', null, ink, 2)

  // =========================================================================
  // 2. MIDDLE ARROWS: Putting Ideas into Action (y=120..158)
  // =========================================================================
  if (testU > 0.02) {
    ctx.save()
    ctx.globalAlpha = testU
    const arrowLen = 28 * testU
    // Left arrow
    paint(`M164 120V${120 + arrowLen}`, null, ink, 3.4)
    paint(`M155 ${112 + arrowLen}L164 ${122 + arrowLen}L173 ${112 + arrowLen}`, null, ink, 3.4)
    // Right arrow
    paint(`M476 120V${120 + arrowLen}`, null, teal, 3.4)
    paint(`M467 ${112 + arrowLen}L476 ${122 + arrowLen}L485 ${112 + arrowLen}`, null, teal, 3.4)
    ctx.restore()
  }

  // =========================================================================
  // 3. BOTTOM REAL-WORLD OUTCOME PANELS (y=164..332)
  // =========================================================================
  // --- LEFT PANEL: No real learning / stunted sprout ---
  box(44, 164, 240, 166, 14, paper, '#b9a88c', 2.8)
  // Classroom desk line
  paint('M60 306H268', null, '#bfa989', 3)

  // 3 students on left (bulbs remain dark & unlit)
  ;[90, 142, 194].forEach((sx) => {
    drawStudent(b, sx, 282, '#8b9c99')
    drawBulb(b, sx, 232, 0)
  })

  // Stunted pot & drooping tiny sprout on right side of left panel
  box(228, 286, 28, 20, 4, '#c78c62', ink, 2)
  paint('M242 286Q242 272 250 268', null, '#8f9668', 2.8)
  oval(252, 270, 6, 3.5, '#b8b279', ink, 1.5)

  // Left outcome badge (red X, upper-left corner clear of students & pot)
  if (badgeU > 0.02) {
    ctx.save()
    ctx.globalAlpha = badgeU
    oval(68, 188, 14, 14, '#fdf0ec', red, 2.4)
    paint('M62 182L74 194M74 182L62 194', null, red, 2.8)
    ctx.restore()
  }

  // --- RIGHT PANEL: Real mastery / bulbs light up + lush growing tree ---
  box(356, 164, 240, 166, 14, paper, teal, 3)
  paint('M372 306H580', null, '#9ec4bc', 3)

  // 3 students on right: bulbs illuminate sequentially as long-term practice pays off
  const studentXs = [398, 448, 498]
  studentXs.forEach((sx, idx) => {
    const lit = ease(.36 + idx * 0.1, .50 + idx * 0.1, p)
    drawStudent(b, sx, 282, teal)
    drawBulb(b, sx, 232, lit)
  })

  // Pot + flourishing tree growing taller with growU
  box(534, 286, 32, 20, 4, '#c78c62', ink, 2)
  const trunkH = 18 + growU * 56
  paint(`M550 286V${286 - trunkH}`, null, '#7a5436', 4.6)

  // Layered lush green canopy expanding cleanly inside the panel
  if (growU > 0.05) {
    const topY = 286 - trunkH
    const rMain = 10 + growU * 16
    oval(550, topY - 4, rMain, rMain * 0.9, teal, ink, 2.2)
    if (growU > 0.35) {
      const rSide = 7 + growU * 10
      oval(536, topY + 8, rSide, rSide * 0.88, '#4ba396', ink, 2)
      oval(564, topY + 8, rSide, rSide * 0.88, '#4ba396', ink, 2)
    }
    if (growU > 0.65) {
      // Golden fruits on flourishing tree
      oval(544, topY - 6, 4, 4, gold, ink, 1.4)
      oval(558, topY + 4, 4, 4, gold, ink, 1.4)
      oval(538, topY + 10, 3.8, 3.8, gold, ink, 1.4)
    }
  }

  // Right outcome badge (teal check, upper-left corner clear of tree canopy)
  if (badgeU > 0.02) {
    ctx.save()
    ctx.globalAlpha = badgeU
    oval(380, 188, 14, 14, teal, ink, 2.2)
    paint('M373 188L378 193L387 183', null, paper, 2.8)
    ctx.restore()
  }

  // =========================================================================
  // 4. BOTTOM LONG-TERM TIMELINE TRACK ON TABLETOP (zero text/numbers)
  // =========================================================================
  paint('M100 370H540', null, '#bfa989', 3.4)
  paint(`M100 370H${100 + 440 * Math.min(1, growU)}`, null, teal, 3.8)
  ;[100, 246, 393, 540].forEach((tx, idx) => {
    const reached = growU >= idx * 0.32
    oval(tx, 370, 6.5, 6.5, reached ? teal : paper, ink, 2.2)
  })
}
