import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '封闭的深墨逻辑框内，底部铺着青色公理砖块，一层层向上推演出满墙定理砖并搭起阶梯与推演探测线，却全部被厚实的逻辑框顶盖牢牢挡住；框外正上方高悬着一颗璀璨的金色真实星星，证明系统外仍有真实命题无法在框内自证。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawStar(ctx, cx, cy, outerR, innerR, fill, stroke, width = 2.6) {
  ctx.save()
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  if (fill) { ctx.fillStyle = fill; ctx.fill() }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.stroke() }
  ctx.restore()
}

function drawBrick(ctx, b, x, y, w, h, fill, stroke, prog) {
  if (prog <= 0.01) return
  const { box } = b
  const dy = (1 - prog) * 10
  ctx.save()
  ctx.globalAlpha = prog
  box(x, y + dy, w, h, 4, fill, stroke, 2)
  // Subtle top bevel highlight
  ctx.fillStyle = '#ffffff44'
  ctx.fillRect(x + 4, y + dy + 2.5, w - 8, 3.5)
  ctx.restore()
}

function drawUpProbe(ctx, x, yStart, yTopLimit, prog, blockedProg) {
  if (prog <= 0.01) return
  const yTip = yStart - (yStart - yTopLimit) * prog

  ctx.save()
  ctx.setLineDash([6, 4])
  ctx.strokeStyle = red
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, yStart)
  ctx.lineTo(x, yTip)
  ctx.stroke()
  ctx.setLineDash([])

  // Arrowhead pointing up
  ctx.fillStyle = red
  ctx.beginPath()
  ctx.moveTo(x, yTip - 4)
  ctx.lineTo(x - 7, yTip + 7)
  ctx.lineTo(x + 7, yTip + 7)
  ctx.closePath()
  ctx.fill()

  // Deflection / ceiling-block spark & cross right under the lid
  if (blockedProg > 0.05) {
    ctx.globalAlpha = blockedProg
    ctx.strokeStyle = red
    ctx.lineWidth = 2.8
    // Horizontal stop bar pressed right beneath the ceiling
    ctx.beginPath()
    ctx.moveTo(x - 16, yTopLimit - 3)
    ctx.lineTo(x + 16, yTopLimit - 3)
    ctx.stroke()
    // Rebound sparks bouncing downward left & right
    ctx.beginPath()
    ctx.moveTo(x - 12, yTopLimit + 3)
    ctx.lineTo(x - 20, yTopLimit + 13)
    ctx.moveTo(x + 12, yTopLimit + 3)
    ctx.lineTo(x + 20, yTopLimit + 13)
    ctx.stroke()
  }
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & warm tabletop
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // ================= TOP OUTSIDE-THE-BOX REALM: UNREACHABLE TRUE GOLD STAR =================
  const starX = 320
  const starY = 58
  const starPulse = 1 + 0.06 * Math.sin(p * Math.PI * 4)

  // Soft wide golden truth horizon arc spanning above the closed box
  ctx.save()
  ctx.setLineDash([7, 6])
  ctx.strokeStyle = '#d2a64888'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(320, 290, 268, -Math.PI * 0.78, -Math.PI * 0.22)
  ctx.stroke()
  ctx.restore()

  // Warm concentric truth halos around the gold star
  oval(starX, starY, 36 * starPulse, 36 * starPulse, '#efae3922')
  oval(starX, starY, 24 * starPulse, 24 * starPulse, '#efae3938')

  // 8 subtle radial rays around the star
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const x1 = starX + Math.cos(a) * 28
    const y1 = starY + Math.sin(a) * 28
    const x2 = starX + Math.cos(a) * 35
    const y2 = starY + Math.sin(a) * 35
    paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, '#d99c2b', 2.2)
  }
  drawStar(ctx, starX, starY, 23, 10, gold, ink, 2.6)

  // ================= CLOSED FORMAL SYSTEM BOX (SITS FIRMLY ON TABLETOP y=336) =================
  const boxX = 116
  const boxY = 122
  const boxW = 408
  const boxH = 214 // bottom = 336, exact tabletop contact!

  // Interior warm paper cavity
  box(boxX, boxY, boxW, boxH, 10, paper, null, 0)

  // Row 0 (y = 298..328): 4 solid Teal Axiom foundation bricks (always grounded)
  const axiomW = 86
  const axiomGap = 10
  const axiomStartX = boxX + 17
  for (let i = 0; i < 4; i++) {
    const ax = axiomStartX + i * (axiomW + axiomGap)
    drawBrick(ctx, b, ax, 298, axiomW, 30, teal, ink, 1)
    // Axiom anchor rivet
    oval(ax + axiomW / 2, 313, 3.8, 3.8, '#b6e6de', ink, 1.4)
  }

  // Theorem brick rows derived upward layer by layer from axioms
  const rowSpecs = [
    // Row 1 (y = 264)
    { y: 264, start: 0.12, end: 0.24, bricks: [[134, 68], [210, 68], [286, 68], [362, 68], [438, 68]], fill: '#88c1b8' },
    // Row 2 (y = 230)
    { y: 230, start: 0.22, end: 0.34, bricks: [[154, 74], [236, 74], [330, 74], [412, 74]], fill: '#a9d3cc' },
    // Row 3 (y = 196)
    { y: 196, start: 0.32, end: 0.44, bricks: [[138, 72], [218, 66], [356, 66], [430, 72]], fill: '#c4e2dc' },
    // Row 4 (y = 162) — leaves central shaft for the logical ladder
    { y: 162, start: 0.42, end: 0.54, bricks: [[154, 70], [416, 70]], fill: '#d6ece8' },
  ]

  rowSpecs.forEach((row) => {
    const rowProg = ease(row.start, row.end, p)
    row.bricks.forEach(([bx, bw]) => {
      drawBrick(ctx, b, bx, row.y, bw, 26, row.fill, ink, rowProg)
    })
  })

  // Central wooden/brass deduction ladder climbing up from Row 1 toward the ceiling
  const ladderProg = ease(0.30, 0.56, p)
  const ladX1 = 296
  const ladX2 = 344
  const ladBot = 296
  const ladTop = 132 // stops strictly 10px below ceiling y=122, never pierces wall!
  const curTop = ladBot - (ladBot - ladTop) * ladderProg

  if (ladderProg > 0.02) {
    paint(`M${ladX1} ${ladBot}V${curTop.toFixed(1)}`, null, '#9d712e', 5)
    paint(`M${ladX2} ${ladBot}V${curTop.toFixed(1)}`, null, '#9d712e', 5)
    paint(`M${ladX1} ${ladBot}V${curTop.toFixed(1)}`, null, ink, 1.8)
    paint(`M${ladX2} ${ladBot}V${curTop.toFixed(1)}`, null, ink, 1.8)
    for (let ry = ladBot - 18; ry >= curTop + 8; ry -= 22) {
      paint(`M${ladX1 + 2} ${ry}H${ladX2 - 2}`, null, '#c9933c', 4.2)
    }
  }

  // Upward proof probes shooting toward the gold star — all blocked cold at ceiling y=122!
  const probeMid = ease(0.50, 0.64, p)
  const probeSide = ease(0.56, 0.70, p)
  const blockMid = ease(0.62, 0.70, p)
  const blockSide = ease(0.68, 0.75, p)

  drawUpProbe(ctx, 320, 180, boxY + 12, probeMid, blockMid)
  drawUpProbe(ctx, 189, 162, boxY + 12, probeSide, blockSide)
  drawUpProbe(ctx, 451, 162, boxY + 12, probeSide, blockSide)

  // Thick sealed outer walls & heavy impassable ceiling beam of the formal system
  box(boxX, boxY, boxW, boxH, 10, null, ink, 4.5)
  // Reinforced top ceiling bar (visually unmistakable barrier separating inside from gold star)
  box(boxX - 6, boxY - 6, boxW + 12, 14, 6, ink, '#3b5954', 2)
  // Corner lock rivets on the sealed ceiling beam
  oval(boxX + 10, boxY + 1, 3.2, 3.2, gold)
  oval(boxX + boxW - 10, boxY + 1, 3.2, 3.2, gold)

  // Crisp red "blocked" X badge right on top of the ceiling barrier below the gold star
  if (blockMid > 0.05) {
    ctx.save()
    ctx.globalAlpha = blockMid
    oval(320, 106, 13, 13, '#fdf0ec', red, 2.4)
    paint('M315 101L325 111M325 101L315 111', null, red, 2.8)
    ctx.restore()
  }

  // ================= BOTTOM TABLETOP LEGEND (ZERO TEXT) =================
  // Left: sealed mini box with stacked teal bricks (provable inside)
  box(144, 350, 136, 36, 10, '#f6eedc', '#ccbba0', 2)
  box(164, 356, 46, 24, 4, paper, ink, 2.2)
  box(170, 369, 15, 7, 2, teal)
  box(189, 369, 15, 7, 2, teal)
  box(179, 360, 16, 7, 2, '#88c1b8')
  paint('M236 368L242 374L254 361', null, teal, 3.2)

  // Right: barrier bar + gold star floating unreachable above (true outside)
  box(360, 350, 136, 36, 10, '#f6eedc', '#ccbba0', 2)
  paint('M384 378H434', null, ink, 3.5)
  drawStar(ctx, 409, 364, 10, 4.5, gold, ink, 1.8)
  paint('M456 362L468 374M468 362L456 374', null, red, 3.2)
}
