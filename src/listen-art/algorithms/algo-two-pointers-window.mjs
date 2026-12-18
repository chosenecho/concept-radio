import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '一排彩块上方套着可伸缩的青色玻璃取景框：右边框先向右扩张纳入新块，左边框随后跟进收窄踢出旧块，一路单调滑过数列并稳稳框住目标红金子段。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function drawStar(b, cx, cy, rOut, rIn, fill, stroke, w = 1.8) {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 === 0 ? rOut : rIn
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1)
  }
  d += 'Z'
  b.paint(d, fill, stroke, w)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 314, 0, grad(0, 0, 0, 314, '#ddeae2', '#f2efe0'))
  box(0, 314, 640, 86, 0, '#eadcc3')
  paint('M0 314H640', null, '#d4c3a4', 2)

  // 10 colored blocks along a wooden rail; indices 5, 6, 7 form the red-gold target subsegment
  const blocks = [
    { h: 56, col: '#9cb7af', target: false },
    { h: 72, col: '#cbb896', target: false },
    { h: 48, col: '#9cb7af', target: false },
    { h: 78, col: '#8aaea4', target: false },
    { h: 52, col: '#cbb896', target: false },
    { h: 98, col: red, target: true },
    { h: 114, col: gold, target: true },
    { h: 96, col: red, target: true },
    { h: 60, col: '#9cb7af', target: false },
    { h: 70, col: '#cbb896', target: false },
  ]

  const startX = 55
  const blockW = 44
  const stepX = 54
  const railY = 282

  // Smooth telescoping window keyframes: [0,2] -> [0,4] -> [2,4] -> [2,7] -> [5,7]
  const rExp1 = ease(0.06, 0.22, p)
  const lCon1 = ease(0.24, 0.38, p)
  const rExp2 = ease(0.40, 0.56, p)
  const lCon2 = ease(0.58, 0.72, p)
  const lockU = ease(0.68, 0.76, p)

  const curL = 0 + lCon1 * 2 + lCon2 * 3
  const curR = 2 + rExp1 * 2 + rExp2 * 3

  // Wooden base rail under blocks
  box(38, railY, 564, 14, 6, '#d6c3a3', ink, 2.4)

  // Draw blocks (passed blocks to the left of curL dim slightly)
  blocks.forEach((blk, i) => {
    const x = startX + i * stepX
    const y = railY - blk.h
    const inWin = i >= curL - 0.35 && i <= curR + 0.35
    const passed = i < curL - 0.35

    ctx.save()
    if (passed) ctx.globalAlpha = 0.42
    else if (!inWin) ctx.globalAlpha = 0.76

    box(x, y, blockW, blk.h, 7, blk.col, ink, inWin ? 2.8 : 2.1)
    // Specular edge highlight
    paint(`M${x + 7} ${y + 8}V${railY - 8}`, null, '#ffffff55', 2.6)

    // Subtle jewel dot on the red-gold target blocks
    if (blk.target) {
      oval(x + blockW / 2, y + 18, 5, 5, paper, ink, 1.8)
    }
    ctx.restore()
  })

  // Telescoping teal glass viewfinder frame
  const frameX = startX + curL * stepX - 9
  const frameRight = startX + curR * stepX + blockW + 9
  const frameW = frameRight - frameX
  const frameY = 128
  const frameH = 166

  // Translucent glass pane + diagonal sheen clipped inside frame
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(frameX, frameY, frameW, frameH, 12)
  ctx.clip()
  box(
    frameX, frameY, frameW, frameH, 0,
    lockU > 0.3 ? 'rgba(239, 174, 57, 0.16)' : 'rgba(50, 135, 124, 0.14)'
  )
  // Diagonal glass reflection ribbons
  paint(
    `M${frameX - 20} ${frameY + 90}L${frameX + 80} ${frameY - 10}L${frameX + 106} ${frameY - 10}L${frameX + 6} ${frameY + 90}Z`,
    '#ffffff3d'
  )
  paint(
    `M${frameX + 60} ${frameY + 180}L${frameX + 180} ${frameY + 60}L${frameX + 196} ${frameY + 60}L${frameX + 76} ${frameY + 180}Z`,
    '#ffffff2a'
  )
  ctx.restore()

  // Crisp outer viewfinder border
  const frameStroke = lockU > 0.4 ? gold : teal
  box(frameX, frameY, frameW, frameH, 12, null, ink, 5.2)
  box(frameX, frameY, frameW, frameH, 12, null, frameStroke, 2.8)

  // Left clamp handle (teal) & Right clamp handle (gold)
  const clampH = 54
  const clampY = frameY + (frameH - clampH) / 2
  box(frameX - 7, clampY, 14, clampH, 6, teal, ink, 2.4)
  box(frameRight - 7, clampY, 14, clampH, 6, gold, ink, 2.4)

  // Pointer triangles riding the top rail of the frame
  paint(`M${frameX + 2} ${frameY - 4}L${frameX - 9} ${frameY - 20}L${frameX + 13} ${frameY - 20}Z`, teal, ink, 2.2)
  paint(`M${frameRight - 2} ${frameY - 4}L${frameRight - 13} ${frameY - 20}L${frameRight + 9} ${frameY - 20}Z`, gold, ink, 2.2)

  // Motion arrows beside handles when actively expanding or contracting
  const expanding = (p > 0.06 && p < 0.22) || (p > 0.40 && p < 0.56)
  const contracting = (p > 0.24 && p < 0.38) || (p > 0.58 && p < 0.72)
  if (expanding) {
    const ax = frameRight + 14
    const ay = frameY + frameH / 2
    paint(`M${ax} ${ay}H${ax + 22}M${ax + 14} ${ay - 7}L${ax + 23} ${ay}L${ax + 14} ${ay + 7}`, null, gold, 3.2)
  }
  if (contracting) {
    const ax = frameX - 36
    const ay = frameY + frameH / 2
    paint(`M${ax} ${ay}H${ax + 22}M${ax + 14} ${ay - 7}L${ax + 23} ${ay}L${ax + 14} ${ay + 7}`, null, teal, 3.2)
  }

  // Golden lock star & corner glow when [5..7] is framed cleanly
  if (lockU > 0.01) {
    const midX = (frameX + frameRight) / 2
    ctx.save()
    ctx.globalAlpha = lockU
    oval(midX, frameY - 26, 17, 17, '#efae3933')
    drawStar(b, midX, frameY - 26, 12, 5.2, gold, ink, 2)
    ctx.restore()
  }

  // Top live window-value gauge (fills up as window captures taller target blocks)
  const gx = 196, gy = 38, gw = 248, gh = 22
  box(gx + 3, gy + 4, gw, gh, 11, '#8c765822')
  box(gx, gy, gw, gh, 11, paper, ink, 2.4)
  // Compute normalized height sum inside current fractional window
  let sumH = 0
  blocks.forEach((blk, i) => {
    const overlap = Math.max(0, Math.min(curR + 0.5, i + 0.5) - Math.max(curL - 0.5, i - 0.5))
    sumH += overlap * blk.h
  })
  const fillFrac = Math.min(1, sumH / 340)
  const fillW = Math.max(16, (gw - 8) * fillFrac)
  box(gx + 4, gy + 4, fillW, gh - 8, 7, lockU > 0.4 ? grad(gx, gy, gx + gw, gy, red, gold) : teal)
  // Target notch on gauge
  const notchX = gx + 4 + (gw - 8) * (308 / 340)
  paint(`M${notchX} ${gy - 4}V${gy + gh + 4}`, null, ink, 2.6)
  oval(notchX, gy - 6, 4.5, 4.5, gold, ink, 1.6)

  // Bottom tabletop one-way progress tracks (L and R only ever advance rightward)
  const ty1 = 344, ty2 = 370
  const trackX0 = startX + 22, trackX1 = startX + 9 * stepX + 22
  // L track (teal)
  paint(`M${trackX0} ${ty1}H${trackX1}`, null, '#c9b896', 3)
  const lPos = startX + curL * stepX + 22
  paint(`M${trackX0} ${ty1}H${lPos}`, null, teal, 4.4)
  oval(lPos, ty1, 7.5, 7.5, teal, ink, 2.2)
  // R track (gold)
  paint(`M${trackX0} ${ty2}H${trackX1}`, null, '#c9b896', 3)
  const rPos = startX + curR * stepX + 22
  paint(`M${trackX0} ${ty2}H${rPos}`, null, gold, 4.4)
  oval(rPos, ty2, 7.5, 7.5, gold, ink, 2.2)
}
