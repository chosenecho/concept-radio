import { brushes, ease, ink, teal, red, paper } from '../design/_shared.mjs'

export const alt = '左侧平直网格纸板上画出一个直边三角形，三只瘦窄青色内角拼在下方半圆尺里严丝合缝；右侧立体球面经纬网上画出一个三条边向外鼓起的大三角形，三只暖红内角明显撑大变胖，拼在同尺寸半圆尺里远远溢出半圆。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

// Draws an interior angle sector wedge at vertex (vx, vy) between angles a0 and a1
function drawSector(ctx, vx, vy, r, a0, a1, fill, stroke) {
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(vx, vy)
  ctx.arc(vx, vy, r, a0, a1, false)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = stroke
  ctx.lineWidth = 2.2
  ctx.stroke()
  ctx.restore()
}

function drawFlatPanel(ctx, b, p) {
  const { paint, box, oval } = b
  const px = 46, py = 46, pw = 232, ph = 244

  // Flat sheet with crisp shadow
  box(px + 6, py + 8, pw, ph, 12, '#8c765833')
  box(px, py, pw, ph, 12, paper, ink, 3)

  // Clean orthogonal flat grid
  const step = 32
  for (let x = px + 20; x < px + pw - 10; x += step) {
    paint(`M${x} ${py + 12}V${py + ph - 12}`, null, '#32877c26', 1.4)
  }
  for (let y = py + 22; y < py + ph - 10; y += step) {
    paint(`M${px + 12} ${y}H${px + pw - 12}`, null, '#32877c26', 1.4)
  }

  // Equilateral straight-edged triangle
  const v0 = { x: px + pw * 0.5, y: py + 44 }
  const v1 = { x: px + 42, y: py + 204 }
  const v2 = { x: px + pw - 42, y: py + 204 }

  const triA = ease(0.04, 0.24, p)
  if (triA > 0.01) {
    ctx.save()
    ctx.globalAlpha = triA
    paint(`M${v0.x} ${v0.y}L${v1.x} ${v1.y}L${v2.x} ${v2.y}Z`, '#32877c24', teal, 3.6)

    // Three slim 60° interior angle wedges
    const r = 28
    const ang01 = Math.atan2(v1.y - v0.y, v1.x - v0.x)
    const ang02 = Math.atan2(v2.y - v0.y, v2.x - v0.x)
    drawSector(ctx, v0.x, v0.y, r, ang02, ang01, '#32877c77', ink)

    const ang10 = Math.atan2(v0.y - v1.y, v0.x - v1.x)
    const ang12 = Math.atan2(v2.y - v1.y, v2.x - v1.x)
    drawSector(ctx, v1.x, v1.y, r, ang10, ang12, '#32877c77', ink)

    const ang21 = Math.atan2(v1.y - v2.y, v1.x - v2.x)
    const ang20 = Math.atan2(v0.y - v2.y, v0.x - v2.x)
    drawSector(ctx, v2.x, v2.y, r, ang21, ang20, '#32877c77', ink)

    // Crisp vertices
    for (const v of [v0, v1, v2]) oval(v.x, v.y, 4.5, 4.5, paper, ink, 2)
    ctx.restore()
  }
}

function drawSpherePanel(ctx, b, p) {
  const { paint, oval, grad } = b
  const cx = 474, cy = 168, R = 118

  // Sphere ground shadow
  oval(cx + 4, cy + R + 6, 86, 12, '#8c765836')

  // Main warm editorial sphere body
  oval(cx, cy, R, R, grad(cx - 56, cy - 64, cx + 82, cy + 88, '#fffdf2', '#d7e3dc'), ink, 3)

  // Spherical latitude & longitude grid lines clipped to sphere
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, R - 1.5, 0, Math.PI * 2)
  ctx.clip()

  // Meridians
  for (const rx of [32, 74, 104]) {
    oval(cx, cy, rx, R, null, '#203f3b22', 1.4)
  }
  // Parallels (equator & upper/lower arcs)
  for (const dy of [-52, 0, 52]) {
    paint(`M${cx - R} ${cy + dy}Q${cx} ${cy + dy + 28} ${cx + R} ${cy + dy}`, null, '#203f3b22', 1.4)
  }
  ctx.restore()

  // Bulging spherical triangle: North pole -> left equator -> right equator
  // Each geodesic edge bows unmistakably outward!
  const top = { x: cx, y: cy - 92 }
  const bl = { x: cx - 84, y: cy + 44 }
  const br = { x: cx + 84, y: cy + 44 }

  // Outward quadratic control points along the curved surface
  const cpL = { x: cx - 88, y: cy - 42 }
  const cpR = { x: cx + 88, y: cy - 42 }
  const cpB = { x: cx, y: cy + 92 }

  const sphA = ease(0.30, 0.56, p)
  if (sphA > 0.01) {
    ctx.save()
    ctx.globalAlpha = sphA
    const bulgePath =
      `M${top.x} ${top.y}` +
      `Q${cpL.x} ${cpL.y} ${bl.x} ${bl.y}` +
      `Q${cpB.x} ${cpB.y} ${br.x} ${br.y}` +
      `Q${cpR.x} ${cpR.y} ${top.x} ${top.y}Z`
    paint(bulgePath, '#c04b2b2a', red, 3.8)

    // Fat swollen ~95°-100° interior angle wedges matching the outward-bowed tangents!
    const rw = 30
    // Top vertex tangents toward cpR and cpL
    const tR = Math.atan2(cpR.y - top.y, cpR.x - top.x)
    const tL = Math.atan2(cpL.y - top.y, cpL.x - top.x)
    drawSector(ctx, top.x, top.y, rw, tR, tL, '#efae39aa', red)

    // Bottom-left vertex tangents toward cpL and cpB
    const blUp = Math.atan2(cpL.y - bl.y, cpL.x - bl.x)
    const blRt = Math.atan2(cpB.y - bl.y, cpB.x - bl.x)
    drawSector(ctx, bl.x, bl.y, rw, blUp, blRt, '#efae39aa', red)

    // Bottom-right vertex tangents toward cpB and cpR
    const brLt = Math.atan2(cpB.y - br.y, cpB.x - br.x)
    const brUp = Math.atan2(cpR.y - br.y, cpR.x - br.x)
    drawSector(ctx, br.x, br.y, rw, brLt, brUp, '#efae39aa', red)

    for (const v of [top, bl, br]) oval(v.x, v.y, 4.8, 4.8, paper, ink, 2)
    ctx.restore()
  }
}

// Identical semicircular angle-sum ruler on tabletop: flat = exact 180°, sphere = overflows past 180°!
function drawAngleSumGauge(ctx, b, cx, cy, totalRad, fill, stroke, alpha) {
  if (alpha <= 0.01) return
  const { paint } = b
  const r = 28
  ctx.save()
  ctx.globalAlpha = alpha

  // Base flat 180° reference semicircle outline
  ctx.beginPath()
  ctx.arc(cx, cy, r, Math.PI, 0, false)
  ctx.closePath()
  ctx.fillStyle = '#f6eed9'
  ctx.fill()
  ctx.setLineDash([4, 3])
  ctx.strokeStyle = '#8b7a5e'
  ctx.lineWidth = 1.8
  ctx.stroke()
  ctx.setLineDash([])

  // Filled summed angles starting from left horizontal (π) sweeping clockwise
  const a0 = Math.PI
  const a1 = Math.PI + totalRad
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.arc(cx, cy, r, a0, a1, false)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = stroke
  ctx.lineWidth = 2.4
  ctx.stroke()

  // Divide into the 3 contributing wedges
  const seg = totalRad / 3
  for (let k = 1; k <= 2; k++) {
    const a = a0 + seg * k
    paint(`M${cx} ${cy}L${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`, null, ink, 1.5)
  }

  // Highlight overflow wedge beyond 180° in bold red if curved
  if (totalRad > Math.PI + 0.05) {
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, r + 3, 0, totalRad - Math.PI, false)
    ctx.closePath()
    ctx.fillStyle = '#c04b2bcc'
    ctx.fill()
    ctx.strokeStyle = ink
    ctx.lineWidth = 2
    ctx.stroke()
  }

  // Flat baseline bar
  paint(`M${cx - r - 10} ${cy}H${cx + r + 10}`, null, ink, 2.4)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, grad } = b

  // Backdrop & warm tabletop
  box(0, 0, 640, 322, 0, grad(0, 0, 0, 322, '#ddeae2', '#f2efe0'))
  box(0, 322, 640, 78, 0, '#eadcc3')
  paint('M0 322H640', null, '#d4c3a4', 2)

  // Center subtle divider line separating flat vs curved worlds
  paint('M316 54V286', null, '#203f3b22', 2)

  drawFlatPanel(ctx, b, p)
  drawSpherePanel(ctx, b, p)

  // Tabletop same-ruler angle-sum gauges (both 100% solid by p=0.74, strictly within y ∈ [332, 391]!)
  const leftGaugeA = ease(0.18, 0.34, p)
  drawAngleSumGauge(ctx, b, 162, 360, Math.PI, '#32877c88', teal, leftGaugeA)

  const rightGaugeA = ease(0.56, 0.72, p)
  const overflowGrow = ease(0.58, 0.74, p)
  const sphereSum = Math.PI + Math.PI * 0.42 * overflowGrow
  drawAngleSumGauge(ctx, b, 474, 360, sphereSum, '#efae39bb', red, rightGaugeA)
}
