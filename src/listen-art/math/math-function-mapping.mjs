import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上方合法函数映射中，左侧定义域的每个输入点都只连出唯一一条实线指向右侧值域（允许不同输入汇合到同一输出），右侧盖上青色对勾；下方非法一对多映射中，同一个输入点同时分叉出两条红色箭头指向两个不同输出，右侧盖上红色叉号。'
export const beats = [[0, 0], [2, .28], [4, .56], [6, .78]]

function drawArrowSegment(ctx, x1, y1, x2, y2, u, color, width = 3) {
  if (u <= 0.01) return
  const ex = x1 + (x2 - x1) * u
  const ey = y1 + (y2 - y1) * u
  const ang = Math.atan2(y2 - y1, x2 - x1)
  const head = 10

  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(ex, ey)
  ctx.stroke()

  if (u > 0.16) {
    ctx.beginPath()
    ctx.moveTo(ex, ey)
    ctx.lineTo(ex - head * Math.cos(ang - 0.44), ey - head * Math.sin(ang - 0.44))
    ctx.lineTo(ex - head * Math.cos(ang + 0.44), ey - head * Math.sin(ang + 0.44))
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

function drawPulseDot(b, x1, y1, x2, y2, u, color) {
  const { oval } = b
  const px = x1 + (x2 - x1) * u
  const py = y1 + (y2 - y1) * u
  oval(px, py, 4.5, 4.5, paper, color, 2.2)
}

function drawBadgeCheck(ctx, b, cx, cy, alpha) {
  if (alpha <= 0.01) return
  const { oval, paint } = b
  ctx.save()
  ctx.globalAlpha = alpha
  oval(cx, cy, 24, 24, '#e6f5f2', teal, 3)
  paint(`M${cx - 10} ${cy + 1}L${cx - 3} ${cy + 9}L${cx + 12} ${cy - 8}`, null, teal, 4)
  ctx.restore()
}

function drawBadgeCross(ctx, b, cx, cy, alpha) {
  if (alpha <= 0.01) return
  const { oval, paint } = b
  ctx.save()
  ctx.globalAlpha = alpha
  oval(cx, cy, 24, 24, '#fdf0ec', red, 3)
  paint(`M${cx - 9} ${cy - 9}L${cx + 9} ${cy + 9}M${cx + 9} ${cy - 9}L${cx - 9} ${cy + 9}`, null, red, 4)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop & tabletop
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Two stacked comparison cards: Top = Valid Function, Bottom = Invalid One-to-Many
  box(34, 18, 572, 148, 16, paper, '#cbbca0', 2.4)
  box(34, 178, 572, 148, 16, paper, '#cbbca0', 2.4)

  const leftX = 114
  const rightX = 436
  const badgeX = 550

  // ================= TOP CARD: VALID FUNCTION (UNIQUE OUTPUT PER INPUT) =================
  const topCy = 92
  const topYs = [topCy - 38, topCy, topCy + 38]

  // Domain & Codomain capsules
  box(70, topCy - 58, 88, 116, 26, '#edf4f1', '#95b8b0', 2.2)
  box(392, topCy - 58, 88, 116, 26, '#edf4f1', '#95b8b0', 2.2)

  const tEdge0 = ease(0.06, 0.20, p)
  const tEdge1 = ease(0.14, 0.28, p)
  const tEdge2 = ease(0.22, 0.36, p)
  const topCheck = ease(0.32, 0.42, p)

  // Valid arrows: 0 -> 0 (teal), 1 -> 0 (gold, many-to-one is valid!), 2 -> 2 (teal)
  drawArrowSegment(ctx, leftX + 14, topYs[0], rightX - 15, topYs[0], tEdge0, teal, 3.2)
  drawArrowSegment(ctx, leftX + 14, topYs[1], rightX - 15, topYs[0] + 6, tEdge1, gold, 3.2)
  drawArrowSegment(ctx, leftX + 14, topYs[2], rightX - 15, topYs[2], tEdge2, teal, 3.2)

  // Deterministic signal beads flowing along completed valid arrows
  if (tEdge0 >= 0.99) drawPulseDot(b, leftX + 16, topYs[0], rightX - 20, topYs[0], (p * 1.45) % 1, teal)
  if (tEdge1 >= 0.99) drawPulseDot(b, leftX + 16, topYs[1], rightX - 20, topYs[0] + 6, (p * 1.45 + 0.33) % 1, gold)
  if (tEdge2 >= 0.99) drawPulseDot(b, leftX + 16, topYs[2], rightX - 20, topYs[2], (p * 1.45 + 0.66) % 1, teal)

  // Highlight ring on shared valid target y0
  if (tEdge1 > 0.75) {
    oval(rightX, topYs[0], 16, 16, null, gold, 2.2)
  }

  // Top nodes
  topYs.forEach((y, i) => {
    const lFill = i === 1 ? gold : teal
    oval(leftX, y, 11, 11, lFill, ink, 2.4)
    oval(leftX - 3, y - 3, 2.6, 2, '#ffffff99')

    const rFill = i === 1 ? '#d8d5c8' : (i === 0 ? teal : teal)
    const rStroke = i === 1 ? '#8a918b' : ink
    oval(rightX, y, 11, 11, rFill, rStroke, 2.4)
    if (i !== 1) oval(rightX - 3, y - 3, 2.6, 2, '#ffffff99')
  })

  drawBadgeCheck(ctx, b, badgeX, topCy, topCheck)

  // ================= BOTTOM CARD: INVALID ONE-TO-MANY (FORKING INPUT) =================
  const botCy = 252
  const botYs = [botCy - 38, botCy, botCy + 38]

  // Domain & Codomain capsules
  box(70, botCy - 58, 88, 116, 26, '#f6efeb', '#cfa698', 2.2)
  box(392, botCy - 58, 88, 116, 26, '#f6efeb', '#cfa698', 2.2)

  const bEdgeOk = ease(0.36, 0.48, p)
  const bFork1 = ease(0.46, 0.64, p)
  const bFork2 = ease(0.50, 0.68, p)
  const botCross = ease(0.64, 0.74, p)

  // Normal muted edge 0 -> 0
  drawArrowSegment(ctx, leftX + 14, botYs[0], rightX - 15, botYs[0] - 4, bEdgeOk, '#8fa39d', 2.4)

  // Illegal forked red edges from the SAME input node 1 -> output 0 and output 2
  drawArrowSegment(ctx, leftX + 14, botYs[1] - 3, rightX - 15, botYs[0] + 6, bFork1, red, 3.6)
  drawArrowSegment(ctx, leftX + 14, botYs[1] + 3, rightX - 15, botYs[2] - 2, bFork2, red, 3.6)

  if (bFork1 >= 0.99) drawPulseDot(b, leftX + 16, botYs[1] - 3, rightX - 20, botYs[0] + 6, (p * 1.65 + 0.1) % 1, red)
  if (bFork2 >= 0.99) drawPulseDot(b, leftX + 16, botYs[1] + 3, rightX - 20, botYs[2] - 2, (p * 1.65 + 0.1) % 1, red)

  // Conflict fork highlight ring around input node 1
  if (bFork1 > 0.1) {
    const pulse = 1 + 0.08 * Math.sin(p * Math.PI * 6)
    ctx.save()
    ctx.globalAlpha = Math.min(1, bFork1 * 1.2)
    oval(leftX, botYs[1], 19 * pulse, 19 * pulse, '#c04b2b1a', red, 2.4)
    // Fork split indicator wedge right beside node 1
    paint(`M${leftX + 34} ${botYs[1] - 11}L${leftX + 43} ${botYs[1]}L${leftX + 34} ${botYs[1] + 11}`, null, red, 2.4)
    ctx.restore()
  }

  // Bottom nodes
  botYs.forEach((y, i) => {
    const isForkSrc = i === 1 && bFork1 > 0.05
    const lFill = isForkSrc ? red : (i === 0 ? '#9ab0aa' : '#d8d5c8')
    const lStroke = isForkSrc ? ink : '#6b7e79'
    oval(leftX, y, 11, 11, lFill, lStroke, 2.4)
    if (isForkSrc) oval(leftX - 3, y - 3, 2.8, 2.2, '#ffffff99')

    const isForkDst = (i === 0 || i === 2) && bFork2 > 0.55
    const rFill = isForkDst ? red : '#d8d5c8'
    const rStroke = isForkDst ? ink : '#8a918b'
    oval(rightX, y, 11, 11, rFill, rStroke, 2.4)
    if (isForkDst) oval(rightX - 3, y - 3, 2.6, 2, '#ffffff99')
  })

  drawBadgeCross(ctx, b, badgeX, botCy, botCross)

  // ================= BOTTOM TABLETOP LEGEND STRIP (ZERO TEXT) =================
  // Left legend: single arrow -> check
  box(106, 350, 172, 36, 12, '#f6eedc', '#ccbba0', 2)
  oval(134, 368, 7, 7, teal, ink, 2)
  drawArrowSegment(ctx, 145, 368, 206, 368, 1, teal, 3)
  oval(216, 368, 7, 7, teal, ink, 2)
  paint('M244 368L250 374L261 362', null, teal, 3.2)

  // Right legend: forked double red arrow -> cross
  box(362, 350, 172, 36, 12, '#f6eedc', '#ccbba0', 2)
  oval(390, 368, 7, 7, red, ink, 2)
  drawArrowSegment(ctx, 400, 366, 460, 358, 1, red, 2.8)
  drawArrowSegment(ctx, 400, 370, 460, 378, 1, red, 2.8)
  oval(470, 358, 5.5, 5.5, red, ink, 1.8)
  oval(470, 378, 5.5, 5.5, red, ink, 1.8)
  paint('M500 362L512 374M512 362L500 374', null, red, 3.2)
}
