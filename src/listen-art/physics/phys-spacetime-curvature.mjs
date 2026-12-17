import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '绷紧的弹性时空网格起初完全平坦，青色小球沿笔直虚线匀速滚过；随后一颗沉重的金色大天体落到网格中央并压出深凹陷，再次出发的小球顺着弯曲斜坡自然拐出一条明显偏离直线的弧线轨道。'
export const beats = [[0, 0], [2, .26], [4, .52], [6, .78]]

// Map normalized grid coordinates (u, v) in [0, 1] to 3D-perspective trampoline canvas coordinates
function gridPoint(u, v, wellDepth) {
  // Mild perspective trapezoid: narrower at back (v=0), wider at front (v=1)
  const topLeft = 98
  const topW = 444
  const botLeft = 56
  const botW = 528
  const y0 = 104 + v * 158
  const x0 = topLeft + (botLeft - topLeft) * v + u * (topW + (botW - topW) * v)

  // Radial pull + vertical Gaussian gravity well centered at (u=0.5, v=0.48)
  const du = u - 0.5
  const dv = v - 0.48
  const d2 = (du * du) / 0.042 + (dv * dv) / 0.055
  const g = Math.exp(-d2)
  const x = x0 - du * wellDepth * 0.32 * g
  const y = y0 + wellDepth * g
  return { x, y }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Phase timings:
  // 1) p=0.02..0.28: First marble rolls straight across flat grid, leaving straight dashed reference
  // 2) p=0.28..0.48: Heavy golden star descends onto center, depressing grid into a deep well
  // 3) p=0.48..0.75: Second marble enters from same left spot and bends along the warped slope
  const straightU = ease(0.02, 0.28, p)
  const dropU = ease(0.28, 0.48, p)
  const wellDepth = dropU * 76
  const curveU = ease(0.48, 0.75, p)

  // Corner support legs standing on tabletop (y=326)
  const tl = gridPoint(0, 0, 0)
  const tr = gridPoint(1, 0, 0)
  const bl = gridPoint(0, 1, 0)
  const br = gridPoint(1, 1, 0)

  // Back support posts
  box(tl.x - 4, tl.y, 8, 222, 3, '#b5a489', ink, 2)
  box(tr.x - 4, tr.y, 8, 222, 3, '#b5a489', ink, 2)
  // Soft shadow of elastic membrane on tabletop
  oval(320, 324, 246, 14, '#8c76582a')

  // Elastic membrane surface polygon (follows warped edges)
  const edgePath = []
  const steps = 20
  for (let i = 0; i <= steps; i++) {
    const pt = gridPoint(i / steps, 0, wellDepth)
    edgePath.push(`${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
  }
  for (let i = 1; i <= steps; i++) {
    const pt = gridPoint(1, i / steps, wellDepth)
    edgePath.push(`L${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
  }
  for (let i = steps - 1; i >= 0; i--) {
    const pt = gridPoint(i / steps, 1, wellDepth)
    edgePath.push(`L${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
  }
  for (let i = steps - 1; i >= 1; i--) {
    const pt = gridPoint(0, i / steps, wellDepth)
    edgePath.push(`L${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
  }
  edgePath.push('Z')
  paint(edgePath.join(''), grad(320, 104, 320, 290, '#f8f5e8ee', '#e3efe8dd'), ink, 2.6)

  // Subtle funnel shading inside the depression
  if (wellDepth > 2) {
    const cPt = gridPoint(0.5, 0.48, wellDepth)
    ctx.save()
    ctx.globalAlpha = dropU * 0.24
    oval(cPt.x, cPt.y - 10, 96, 42, '#203f3b')
    ctx.restore()
  }

  // Draw warped spacetime grid lines (9 horizontal, 13 vertical)
  ctx.save()
  ctx.beginPath()
  for (let r = 1; r < 8; r++) {
    const v = r / 8
    for (let s = 0; s <= 28; s++) {
      const pt = gridPoint(s / 28, v, wellDepth)
      if (s === 0) ctx.moveTo(pt.x, pt.y)
      else ctx.lineTo(pt.x, pt.y)
    }
  }
  for (let c = 1; c < 12; c++) {
    const u = c / 12
    for (let s = 0; s <= 20; s++) {
      const pt = gridPoint(u, s / 20, wellDepth)
      if (s === 0) ctx.moveTo(pt.x, pt.y)
      else ctx.lineTo(pt.x, pt.y)
    }
  }
  ctx.strokeStyle = '#32877c88'
  ctx.lineWidth = 1.6
  ctx.stroke()
  ctx.restore()

  // Front support posts standing cleanly on tabletop (y=326)
  box(bl.x - 5, bl.y, 10, 326 - bl.y, 3, '#9a896e', ink, 2.2)
  box(br.x - 5, br.y, 10, 326 - br.y, 3, '#9a896e', ink, 2.2)
  oval(bl.x, bl.y, 6, 6, gold, ink, 2)
  oval(br.x, br.y, 6, 6, gold, ink, 2)
  oval(tl.x, tl.y, 5.5, 5.5, gold, ink, 2)
  oval(tr.x, tr.y, 5.5, 5.5, gold, ink, 2)

  // ================= STRAIGHT FLAT-SPACETIME REFERENCE PATH =================
  // Runs along v=0.22 (straight line before mass arrives; stays as dashed ruler!)
  const flatY = 104 + 0.22 * 158 // ~138.8
  const flatX0 = 96
  const flatX1 = 544
  if (straightU > 0.01) {
    const curFlatX = flatX0 + (flatX1 - flatX0) * straightU
    ctx.save()
    ctx.setLineDash([8, 6])
    paint(`M${flatX0} ${flatY.toFixed(1)}H${curFlatX.toFixed(1)}`, null, '#6b857f', 2.8)
    ctx.restore()
    // Small hollow arrow tip on straight reference line
    if (straightU > 0.92) {
      paint(`M${flatX1 - 9} ${(flatY - 6).toFixed(1)}L${flatX1 + 1} ${flatY.toFixed(1)}L${flatX1 - 9} ${(flatY + 6).toFixed(1)}`, null, '#6b857f', 2.6)
    }
    // Phase 1 rolling marble (exits cleanly once straightU reaches 1)
    if (p < 0.30) {
      oval(curFlatX, flatY - 4, 10, 10, teal, ink, 2.2)
      oval(curFlatX - 3, flatY - 7, 2.8, 2.8, '#ffffffcc')
    }
  }

  // ================= HEAVY GOLDEN CELESTIAL MASS =================
  if (dropU > 0.01) {
    const starTargetY = 180 + wellDepth * 0.42 // sits snugly inside the funnel (~212)
    const starY = 58 + (starTargetY - 58) * dropU
    const starR = 32
    // Subtle warm halo
    oval(320, starY, starR + 7, starR + 7, '#efae3940')
    // Contact shadow inside well
    if (dropU > 0.5) {
      oval(320, starY + starR - 4, starR * 0.82, 8, '#203f3b33')
    }
    // Heavy golden sphere
    oval(320, starY, starR, starR, grad(304, starY - 22, 342, starY + 26, '#ffe596', gold, '#c77f1d'), ink, 2.8)
    oval(309, starY - 11, 8, 5, '#ffffffaa')
  }

  // ================= CURVED GEODESIC PATH AROUND THE WELL =================
  // Starts at the exact same entry (flatX0, flatY) and bends strongly downward along the slope!
  function curvedPos(t) {
    // Smooth deflected path: enters at (96, 138.8), curves down around the front-slope of the mass to (538, 250)
    const x = flatX0 + t * (536 - flatX0)
    // Deflection grows smoothly once approaching the gravity well (t > 0.18)
    const bend = Math.pow(Math.max(0, (t - 0.12) / 0.88), 1.65)
    const y = flatY + bend * 110 + Math.sin(t * Math.PI) * 14 * dropU
    return { x, y }
  }

  if (curveU > 0.01) {
    // Draw bold solid curved geodesic trail up to curveU
    const segs = 36
    const maxSeg = Math.max(1, Math.floor(segs * curveU))
    ctx.save()
    ctx.beginPath()
    for (let i = 0; i <= maxSeg; i++) {
      const t = (i / segs) * (curveU / (maxSeg / segs))
      const pt = curvedPos(Math.min(curveU, t))
      if (i === 0) ctx.moveTo(pt.x, pt.y)
      else ctx.lineTo(pt.x, pt.y)
    }
    ctx.strokeStyle = teal
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.restore()

    // Deflection gap indicator arrow between straight dashed path and curved exit path
    const gapA = ease(0.68, 0.75, p)
    if (gapA > 0.01) {
      const endPt = curvedPos(1)
      ctx.save()
      ctx.globalAlpha = gapA
      ctx.setLineDash([4, 4])
      paint(`M${endPt.x.toFixed(1)} ${(flatY + 8).toFixed(1)}V${(endPt.y - 18).toFixed(1)}`, null, red, 2.6)
      ctx.restore()
      ctx.save()
      ctx.globalAlpha = gapA
      paint(`M${(endPt.x - 6).toFixed(1)} ${(endPt.y - 24).toFixed(1)}L${endPt.x.toFixed(1)} ${(endPt.y - 15).toFixed(1)}L${(endPt.x + 6).toFixed(1)} ${(endPt.y - 24).toFixed(1)}`, null, red, 2.8)
      ctx.restore()
    }

    // Rolling teal marble on the curved path
    const ball = curvedPos(curveU)
    oval(ball.x, ball.y + 7, 9, 3.5, '#203f3b33')
    oval(ball.x, ball.y - 2, 11, 11, grad(ball.x - 6, ball.y - 8, ball.x + 8, ball.y + 8, '#5bc4b6', teal), ink, 2.4)
    oval(ball.x - 3.2, ball.y - 5.5, 3, 3, '#ffffffcc')
  }

  // Tabletop minimal legend pills: straight dashed line vs curved solid line
  const pillA = ease(0.64, 0.74, p)
  if (pillA > 0.01) {
    ctx.save()
    ctx.globalAlpha = pillA
    box(134, 344, 152, 36, 18, paper, ink, 2.2)
    ctx.save()
    ctx.setLineDash([6, 5])
    paint('M156 362H264', null, '#6b857f', 3)
    ctx.restore()

    box(354, 344, 152, 36, 18, paper, ink, 2.2)
    paint('M376 353Q432 354 476 373', null, teal, 3.4)
    oval(482, 374, 5.5, 5.5, teal, ink, 1.8)
    ctx.restore()
  }
}
