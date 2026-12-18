import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '二维象限图上，左下红海区域挤满七个灰红竞品圆点互相碰撞；一颗青金新星主动跃出拥挤红海，沿着清晰轨迹精准落入右上空白蓝海象限并亮起金色光环。'
export const beats = [[0, 0], [2, .22], [4, .54], [6, .78]]

function drawStar(ctx, b, cx, cy, rOut, rIn, fill, stroke) {
  const { paint } = b
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2
    const r = i % 2 === 0 ? rOut : rIn
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1)
  }
  d += 'Z'
  paint(d, fill, stroke, 2.4)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + desk
  box(0, 0, 640, 344, 0, grad(0, 0, 0, 344, '#ddeae2', '#f2efe0'))
  box(0, 344, 640, 56, 0, '#eadcc3')
  paint('M0 344H640', null, '#d4c3a4', 2)

  // Quadrant Board Frame
  const bx = 86, by = 28, bw = 468, bh = 316
  const cx = bx + bw / 2 // 320
  const cy = by + bh / 2 // 186

  // Board shadow on desk
  oval(320, 352, 232, 9, '#8c765833')
  box(bx - 6, by - 6, bw + 12, bh + 12, 14, '#d9cbb2', ink, 3)
  box(bx, by, bw, bh, 10, paper, ink, 2)

  // Quadrant fills: Bottom-Left = Crowded Red Sea, Top-Right = Open Blue Ocean
  box(bx + 2, cy, bw / 2 - 2, bh / 2 - 2, 0, '#f5d8cf88')
  box(cx, by + 2, bw / 2 - 2, bh / 2 - 2, 0, '#d2eee988')

  // Subtle grid ticks inside quadrants
  ctx.save()
  ctx.strokeStyle = '#c4b79e44'
  ctx.lineWidth = 1.4
  for (let gx = bx + 58; gx < bx + bw; gx += 58) {
    if (Math.abs(gx - cx) < 6) continue
    ctx.beginPath()
    ctx.moveTo(gx, by + 8)
    ctx.lineTo(gx, by + bh - 8)
    ctx.stroke()
  }
  for (let gy = by + 40; gy < by + bh; gy += 40) {
    if (Math.abs(gy - cy) < 6) continue
    ctx.beginPath()
    ctx.moveTo(bx + 8, gy)
    ctx.lineTo(bx + bw - 8, gy)
    ctx.stroke()
  }
  ctx.restore()

  // Main X & Y quadrant axes with crisp arrowheads
  paint(`M${bx + 14} ${cy}H${bx + bw - 14}`, null, ink, 2.8)
  paint(`M${bx + bw - 23} ${cy - 7}L${bx + bw - 13} ${cy}L${bx + bw - 23} ${cy + 7}`, null, ink, 2.8)
  paint(`M${cx} ${by + bh - 14}V${by + 14}`, null, ink, 2.8)
  paint(`M${cx - 7} ${by + 23}L${cx} ${by + 13}L${cx + 7} ${by + 23}`, null, ink, 2.8)

  // Subtle crowding danger ripple in bottom-left Red Sea
  oval(202, 266, 76, 56, '#c04b2b18', '#c04b2b44', 1.8)

  // 7 Crowded Gray-Red Competitor Dots bumping in the bottom-left Red Sea
  const competitors = [
    { x: 158, y: 244, r: 17, col: '#b8766c', ph: 0.2 },
    { x: 196, y: 234, r: 16, col: '#c7624e', ph: 1.4 },
    { x: 234, y: 244, r: 16, col: '#9e7c76', ph: 2.6 },
    { x: 148, y: 280, r: 16, col: '#a96f65', ph: 3.5 },
    { x: 186, y: 274, r: 18, col: '#c04b2b', ph: 4.4 },
    { x: 224, y: 284, r: 17, col: '#b47c73', ph: 5.1 },
    { x: 260, y: 272, r: 15, col: '#9b746d', ph: 0.9 },
  ]
  const jostleAmp = p < 0.72 ? 4.2 : 1.6
  competitors.forEach((c) => {
    const jx = Math.sin(p * Math.PI * 10 + c.ph) * jostleAmp
    const jy = Math.cos(p * Math.PI * 8 + c.ph * 1.3) * jostleAmp * 0.75
    oval(c.x + jx, c.y + jy, c.r, c.r, c.col, ink, 2.4)
    oval(c.x + jx - c.r * 0.3, c.y + jy - c.r * 0.3, c.r * 0.24, c.r * 0.18, '#ffffff44')
  })

  // Crisp red collision sparks between the crowded competitors (remain visible at p=0.78!)
  const sparks = [[178, 254], [214, 262], [244, 258]]
  sparks.forEach(([sx, sy], i) => {
    const sAng = i * 0.7
    b.at(sx, sy, () => {
      paint('M-6 -5L-2 -1M6 -5L2 -1M-5 5L-1 2M5 5L1 2', null, red, 2.2)
    }, sAng)
  })

  // New Teal-Gold Star leaping out of Red Sea -> landing in Open Top-Right Blue Ocean
  const startX = 248, startY = 236
  const endX = 438, endY = 108
  const ctrlX = 278, ctrlY = 76
  const leapU = ease(0.20, 0.58, p)
  const haloU = ease(0.54, 0.74, p)

  // Dashed trajectory arc left behind as the star jumps
  if (leapU > 0.02) {
    const steps = 36
    const maxS = Math.max(1, Math.floor(steps * leapU))
    ctx.save()
    ctx.strokeStyle = teal
    ctx.lineWidth = 3.2
    ctx.setLineDash([7, 6])
    ctx.beginPath()
    for (let s = 0; s <= maxS; s++) {
      const u = s / steps
      const tx = (1 - u) * (1 - u) * startX + 2 * (1 - u) * u * ctrlX + u * u * endX
      const ty = (1 - u) * (1 - u) * startY + 2 * (1 - u) * u * ctrlY + u * u * endY
      if (s === 0) ctx.moveTo(tx, ty)
      else ctx.lineTo(tx, ty)
    }
    ctx.stroke()
    ctx.restore()

    // Small origin ring left in Red Sea showing where it escaped from
    oval(startX, startY, 6, 6, paper, teal, 2.2)
  }

  // Compute current star position along quadratic arc
  const sx = (1 - leapU) * (1 - leapU) * startX + 2 * (1 - leapU) * leapU * ctrlX + leapU * leapU * endX
  const sy = (1 - leapU) * (1 - leapU) * startY + 2 * (1 - leapU) * leapU * ctrlY + leapU * leapU * endY

  // Luminous golden & teal halo blooming in the open Blue Ocean quadrant upon landing
  if (haloU > 0.01) {
    ctx.save()
    ctx.globalAlpha = haloU * 0.35
    oval(endX, endY, 56 * haloU, 56 * haloU, '#ffe794')
    ctx.restore()
    ctx.save()
    ctx.globalAlpha = haloU * 0.85
    oval(endX, endY, 44 * haloU, 44 * haloU, null, gold, 3)
    oval(endX, endY, 58 * haloU, 58 * haloU, null, '#32877c66', 2.2)
    // 8 radiant rays around the star
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8
      const r1 = 30
      const r2 = 40 + (i % 2) * 8
      paint(
        `M${(endX + Math.cos(a) * r1).toFixed(1)} ${(endY + Math.sin(a) * r1).toFixed(1)}L${(endX + Math.cos(a) * r2).toFixed(1)} ${(endY + Math.sin(a) * r2).toFixed(1)}`,
        null, gold, 2.6
      )
    }
    ctx.restore()
  }

  // The Teal-Gold New Star medallion
  const starScale = 0.88 + leapU * 0.22 + Math.sin(leapU * Math.PI) * 0.14
  b.at(sx, sy, () => {
    oval(0, 0, 22, 22, teal, ink, 2.8)
    drawStar(ctx, b, 0, 0, 15, 7, gold, ink)
    oval(0, 0, 3.5, 3.5, paper)
  }, leapU * Math.PI * 0.4, starScale)

  // Bottom-left Red X and Top-right Teal Check corner markers on the frame
  if (haloU > 0.05) {
    ctx.save()
    ctx.globalAlpha = haloU
    // Red X in bottom-left corner
    oval(122, 314, 14, 14, '#fdf2ee', red, 2.4)
    paint('M116 308L128 320M128 308L116 320', null, red, 2.8)
    // Teal check in top-right corner
    oval(518, 60, 15, 15, '#eaf7f4', teal, 2.6)
    paint('M510 60L516 66L527 53', null, teal, 3)
    ctx.restore()
  }
}
