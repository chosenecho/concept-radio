import { brushes, ease, ink, teal, red, gold, paper } from './_shared.mjs'

export const alt = '一幅海面孤舟风景画，起初地平线正中平分画面、小船与太阳僵硬居中；随后浮现三分虚线网格，地平线降至下三分线，小船与太阳分别平移落到黄金交点，画面瞬间舒展平衡。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function drawBoat(ctx, b, x, y, facing) {
  const { paint, at } = b
  at(x, y, () => {
    // Water ripple under hull
    paint('M-34 11Q0 17 34 11', null, '#fffae9aa', 2.4)
    // Hull
    paint('M-28 0L28 0L20 11Q0 14 -20 11Z', ink, ink, 2)
    paint('M-24 2L24 2L18 8Q0 10 -18 8Z', '#8a5236')
    // Mast
    paint('M-2 0V-44', null, ink, 3)
    // Main sail (warm crimson)
    paint('M0 -42Q19 -22 22 -4L0 -4Z', red, ink, 2.2)
    // Secondary jib sail (cream paper)
    paint('M-4 -34L-21 -5L-4 -5Z', paper, ink, 2)
  }, 0, 1)
  void facing
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & warm tabletop
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  // Painting frame geometry
  const fx = 76, fy = 28, fw = 488, fh = 278
  const pad = 16
  const ix = fx + pad, iy = fy + pad, iw = fw - pad * 2, ih = fh - pad * 2

  // Frame shadow & wooden border
  box(fx + 7, fy + 9, fw, fh, 14, '#8c765836')
  box(fx, fy, fw, fh, 14, '#d8c39e', ink, 3)
  box(ix - 3, iy - 3, iw + 6, ih + 6, 6, paper, '#b9a584', 2)

  // Animation phases
  const stiffFade = 1 - ease(.22, .32, p)
  const gridAlpha = ease(.24, .38, p)
  const moveU = ease(.36, .68, p)
  const lockAlpha = ease(.64, .75, p)

  // Thirds coordinates inside canvas
  const x1 = ix + iw / 3
  const x2 = ix + (iw * 2) / 3
  const y1 = iy + ih / 3
  const y2 = iy + (ih * 2) / 3
  const midX = ix + iw / 2
  const midY = iy + ih / 2

  // Interpolated seascape positions: dead-center -> rule-of-thirds power points
  const horizonY = midY + (y2 - midY) * moveU
  const boatX = midX + (x1 - midX) * moveU
  const boatY = horizonY - 2
  const sunX = midX + (x2 - midX) * moveU
  const sunY = (iy + ih * 0.25) + (y1 - (iy + ih * 0.25)) * moveU

  // Clip inside painting canvas
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(ix, iy, iw, ih, 4)
  ctx.clip()

  // Sky gradient
  box(ix, iy, iw, horizonY - iy + 2, 0, grad(ix, iy, ix, horizonY, '#cfe3de', '#f7edd2'))

  // Soft distant clouds (drift subtly with open sky)
  ctx.save()
  ctx.globalAlpha = 0.65
  oval(ix + iw * 0.22, iy + ih * 0.20, 38, 11, paper)
  oval(ix + iw * 0.27, iy + ih * 0.18, 26, 9, paper)
  oval(ix + iw * 0.78, iy + ih * 0.16 + moveU * 10, 32, 9, paper)
  ctx.restore()

  // Distant low mountain silhouette on far horizon
  paint(
    `M${ix} ${horizonY}Q${ix + iw * 0.18} ${horizonY - 24} ${ix + iw * 0.36} ${horizonY}Q${ix + iw * 0.64} ${horizonY - 18} ${ix + iw * 0.88} ${horizonY - 8}L${ix + iw} ${horizonY}Z`,
    '#9ec1ba'
  )

  // Sun glow & sun disc
  ctx.save()
  ctx.globalAlpha = 0.28 + moveU * 0.14
  oval(sunX, sunY, 34, 34, gold)
  ctx.restore()
  oval(sunX, sunY, 19, 19, '#f7c548', '#d48d28', 2.2)

  // Sea gradient below horizon
  box(ix, horizonY, iw, iy + ih - horizonY, 0, grad(ix, horizonY, ix, iy + ih, '#4b978d', '#28645e'))
  paint(`M${ix} ${horizonY}H${ix + iw}`, null, '#245852', 2)

  // Golden sun shimmer reflection on water
  for (let i = 0; i < 4; i++) {
    const ry = horizonY + 12 + i * 15
    if (ry < iy + ih - 4) {
      const rw = 26 - i * 4
      paint(`M${sunX - rw} ${ry}H${sunX + rw}`, null, '#f8d57899', 3.2 - i * 0.4)
    }
  }

  // Gentle sea wave strokes
  paint(`M${ix + 24} ${horizonY + 26}Q${ix + 58} ${horizonY + 22} ${ix + 92} ${horizonY + 26}`, null, '#8bc4bc66', 2)
  paint(`M${ix + iw - 110} ${horizonY + 42}Q${ix + iw - 72} ${horizonY + 38} ${ix + iw - 34} ${horizonY + 42}`, null, '#8bc4bc66', 2)

  // Solitary sailboat
  drawBoat(ctx, b, boatX, boatY, 1)

  // Initial rigid 50/50 center crosshair (fades out before thirds grid arrives)
  if (stiffFade > 0.02) {
    ctx.save()
    ctx.globalAlpha = stiffFade * 0.55
    ctx.setLineDash([6, 5])
    paint(`M${midX} ${iy}V${iy + ih}`, null, red, 2)
    paint(`M${ix} ${midY}H${ix + iw}`, null, red, 2)
    ctx.setLineDash([])
    ctx.restore()
  }

  // Soft Rule-of-Thirds dashed grid
  if (gridAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = gridAlpha * 0.72
    ctx.setLineDash([7, 6])
    paint(`M${x1} ${iy}V${iy + ih}`, null, paper, 2.2)
    paint(`M${x2} ${iy}V${iy + ih}`, null, paper, 2.2)
    paint(`M${ix} ${y1}H${ix + iw}`, null, paper, 2.2)
    paint(`M${ix} ${y2}H${ix + iw}`, null, paper, 2.2)
    ctx.setLineDash([])

    // Subtle secondary dark hairline so dashed grid reads crisply on both light sky and dark sea
    ctx.globalAlpha = gridAlpha * 0.35
    ctx.setLineDash([7, 6])
    paint(`M${x1} ${iy}V${iy + ih}`, null, ink, 1.2)
    paint(`M${x2} ${iy}V${iy + ih}`, null, ink, 1.2)
    paint(`M${ix} ${y1}H${ix + iw}`, null, ink, 1.2)
    paint(`M${ix} ${y2}H${ix + iw}`, null, ink, 1.2)
    ctx.setLineDash([])

    // 4 intersection nodes
    const pts = [[x1, y1], [x2, y1], [x1, y2], [x2, y2]]
    pts.forEach(([px, py], idx) => {
      const isTarget = idx === 1 || idx === 2
      ctx.globalAlpha = gridAlpha * (isTarget ? 0.95 : 0.45)
      oval(px, py, isTarget ? 6 : 4, isTarget ? 6 : 4, isTarget ? gold : paper, ink, 1.8)
    })
    ctx.restore()
  }

  // Target intersection lock rings once boat & sun land on the golden intersections
  if (lockAlpha > 0.02) {
    ctx.save()
    ctx.globalAlpha = lockAlpha * 0.9
    oval(x1, y2, 16 + (1 - lockAlpha) * 8, 16 + (1 - lockAlpha) * 8, null, gold, 2.8)
    oval(x2, y1, 25 + (1 - lockAlpha) * 8, 25 + (1 - lockAlpha) * 8, null, gold, 2.8)
    // Delicate connecting balance diagonal between boat and sun
    ctx.globalAlpha = lockAlpha * 0.38
    ctx.setLineDash([4, 6])
    paint(`M${x1 + 14} ${y2 - 12}L${x2 - 20} ${y1 + 16}`, null, paper, 2)
    ctx.setLineDash([])
    ctx.restore()
  }

  ctx.restore()

  // Bottom tabletop indicator: starts as stiff center red X, transitions cleanly to balanced teal check
  const badA = ease(.04, .14, p) * (1 - ease(.30, .40, p))
  if (badA > 0.01) {
    ctx.save()
    ctx.globalAlpha = badA
    oval(320, 360, 18, 18, '#fdf0ec', red, 2.6)
    paint('M313 353L327 367M327 353L313 367', null, red, 3.2)
    ctx.restore()
  }

  if (lockAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = lockAlpha
    oval(320, 360, 18, 18, '#e8f6f3', teal, 2.6)
    paint('M311 360L317 367L330 353', null, teal, 3.4)
    ctx.restore()
  }
}
