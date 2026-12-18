import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上下两套相同的双缝光学台对照：上方无观测时，发射源发出的波穿过双缝互相干涉，在右侧屏幕打出五道明暗相间的干涉条纹；下方在狭缝旁架起红色探测眼盯住路径后，干涉波消失，粒子沿两条直线穿过狭缝，屏幕退化为仅与双缝对齐的两条粒子竖带。'
export const beats = [[0, 0], [2, .25], [4, .54], [6, .78]]

function drawApparatus(ctx, b, cy, slitX, scrX) {
  const { box, oval, paint } = b
  const slitGap = 22
  const halfOpen = 8
  const topY = cy - 54
  const botY = cy + 54

  // Optical rail base
  box(44, botY - 2, 552, 8, 4, '#d8ccb4', ink, 2)

  // Emitter lamp housing on left
  box(54, cy - 16, 30, 32, 6, '#5c6b68', ink, 2.4)
  box(82, cy - 9, 10, 18, 3, gold, ink, 2)
  oval(92, cy, 4.5, 7, '#fff4cc', ink, 1.8)

  // Double-slit barrier wall (3 solid segments leaving 2 crisp slits)
  const s1 = cy - slitGap
  const s2 = cy + slitGap
  box(slitX - 5, topY, 10, (s1 - halfOpen) - topY, 2, '#4a5c58', ink, 2.2)
  box(slitX - 5, s1 + halfOpen, 10, (s2 - halfOpen) - (s1 + halfOpen), 2, '#4a5c58', ink, 2.2)
  box(slitX - 5, s2 + halfOpen, 10, botY - (s2 + halfOpen), 2, '#4a5c58', ink, 2.2)

  // Projection screen plate
  box(scrX - 4, topY, 10, botY - topY, 3, paper, ink, 2.4)
  // Screen intensity baseline
  paint(`M${scrX + 12} ${topY + 2}V${botY - 2}`, null, '#9fb0ab', 1.6)

  return { s1, s2, topY, botY }
}

function drawEye(ctx, b, x, y, openU) {
  if (openU <= 0.01) return
  const { oval, paint } = b
  ctx.save()
  ctx.globalAlpha = openU
  ctx.translate(x, y)
  // Outer almond eye shape
  paint('M-20 0Q0 -15 20 0Q0 15 -20 0Z', paper, ink, 2.6)
  // Red iris & dark pupil
  oval(0, 0, 7.5, 7.5, red, ink, 2)
  oval(0, 0, 3.2, 3.2, ink)
  oval(-2.2, -2.2, 1.6, 1.6, '#ffffff')
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Subtle horizontal divider between wave (top) and particle (bottom) benches
  ctx.save()
  ctx.setLineDash([7, 6])
  paint('M36 168H604', null, '#c6b89e', 1.8)
  ctx.restore()

  const srcX = 94
  const slitX = 224
  const scrX = 460

  // ================= TOP BENCH: UNOBSERVED -> WAVE INTERFERENCE =================
  const topCy = 98
  const top = drawApparatus(ctx, b, topCy, slitX, scrX)
  const waveGrow = ease(0.02, 0.34, p)
  const fringeGrow = ease(0.14, 0.40, p)

  // Incident circular wavefronts from source to slits (clipped strictly between srcX and slitX-6)
  ctx.save()
  ctx.beginPath()
  ctx.rect(srcX + 2, top.topY, slitX - srcX - 8, top.botY - top.topY)
  ctx.clip()
  for (let i = 0; i < 4; i++) {
    const r = ((p * 220 + i * 32) % 128) + 8
    const alpha = Math.max(0.18, 0.9 - r / 150) * waveGrow
    if (alpha > 0.02) {
      ctx.beginPath()
      ctx.arc(srcX, topCy, r, -0.52, 0.52)
      ctx.strokeStyle = teal
      ctx.globalAlpha = alpha
      ctx.lineWidth = 2.6
      ctx.stroke()
    }
  }
  ctx.restore()

  // Diffracted overlapping wavefronts from both slits (clipped between slitX+6 and scrX-5)
  ctx.save()
  ctx.beginPath()
  ctx.rect(slitX + 6, top.topY, scrX - slitX - 11, top.botY - top.topY)
  ctx.clip()
  for (let i = 0; i < 6; i++) {
    const r = ((p * 260 + i * 38) % 228) + 10
    const alpha = Math.max(0.15, 0.88 - r / 260) * waveGrow
    if (alpha > 0.02) {
      ctx.lineWidth = 2.4
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(slitX, top.s1, r, -0.62, 0.62)
      ctx.strokeStyle = teal
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(slitX, top.s2, r, -0.62, 0.62)
      ctx.strokeStyle = gold
      ctx.stroke()
    }
  }
  ctx.restore()

  // 5 alternating bright/dark interference fringes on top screen
  const fringeOffsets = [-40, -20, 0, 20, 40]
  const fringeLengths = [26, 62, 92, 62, 26]
  for (let i = 0; i < fringeOffsets.length; i++) {
    const fy = topCy + fringeOffsets[i]
    const w = fringeLengths[i] * fringeGrow
    if (w > 1) {
      // Bright dot on screen face
      box(scrX - 3, fy - 4.5, 8, 9, 2, teal)
      // Intensity bar extending right
      box(scrX + 14, fy - 5.5, w, 11, 4, i === 2 ? teal : '#58a89d', ink, 1.8)
    }
  }

  // ================= BOTTOM BENCH: OBSERVED BY EYE -> TWO PARTICLE BANDS =================
  const botCy = 248
  const bot = drawApparatus(ctx, b, botCy, slitX, scrX)

  const eyeAppear = ease(0.38, 0.50, p)
  const beamAppear = ease(0.46, 0.56, p)
  const bandGrow = ease(0.54, 0.74, p)

  // Detector eye mounted right beside the bottom double-slit barrier
  const eyeX = slitX + 44
  const eyeY = bot.topY + 14
  if (beamAppear > 0.01) {
    ctx.save()
    ctx.globalAlpha = beamAppear * 0.22
    paint(`M${eyeX - 10} ${eyeY + 6}L${slitX + 5} ${bot.s1 - 6}L${slitX + 5} ${bot.s2 + 6}Z`, red)
    ctx.restore()
    ctx.save()
    ctx.globalAlpha = beamAppear
    ctx.setLineDash([5, 4])
    paint(`M${eyeX - 12} ${eyeY + 5}L${slitX + 6} ${bot.s1}`, null, red, 2)
    paint(`M${eyeX - 10} ${eyeY + 8}L${slitX + 6} ${bot.s2}`, null, red, 2)
    ctx.restore()
  }
  drawEye(ctx, b, eyeX, eyeY, eyeAppear)

  // Straight particle paths (2 crisp dashed guides + streaming solid gold particles)
  const pathAppear = ease(0.48, 0.60, p)
  if (pathAppear > 0.01) {
    ctx.save()
    ctx.globalAlpha = pathAppear * 0.55
    ctx.setLineDash([6, 5])
    paint(`M${srcX + 4} ${botCy}L${slitX} ${bot.s1}H${scrX - 6}`, null, gold, 2.2)
    paint(`M${srcX + 4} ${botCy}L${slitX} ${bot.s2}H${scrX - 6}`, null, gold, 2.2)
    ctx.restore()

    // 6 deterministic particles travelling along the two straight slit tracks
    for (let i = 0; i < 6; i++) {
      const u = (p * 2.1 + i / 6) % 1
      const targetY = i % 2 === 0 ? bot.s1 : bot.s2
      const slitRatio = (slitX - srcX) / (scrX - 8 - srcX)
      const px = srcX + 4 + u * (scrX - 10 - srcX)
      const py = u < slitRatio
        ? botCy + (targetY - botCy) * (u / slitRatio)
        : targetY
      ctx.save()
      ctx.globalAlpha = pathAppear
      oval(px, py, 5.2, 5.2, gold, ink, 1.8)
      ctx.restore()
    }
  }

  // Only 2 solid particle bands directly aligned with the two slits (no central peak!)
  const bandW = 86 * bandGrow
  if (bandW > 1) {
    for (const sy of [bot.s1, bot.s2]) {
      box(scrX - 3, sy - 6, 8, 12, 2, red)
      box(scrX + 14, sy - 7, bandW, 14, 4, gold, ink, 2)
    }
  }

  // Tabletop summary contrast pills (purely iconic: wave icon on left, eye+two-dot icon on right)
  const summaryA = ease(0.64, 0.74, p)
  if (summaryA > 0.01) {
    ctx.save()
    ctx.globalAlpha = summaryA
    // Left pill: wave -> 5 dots
    box(116, 344, 168, 36, 18, paper, ink, 2.2)
    paint('M136 362Q144 351 152 362T168 362T184 362', null, teal, 3)
    paint('M196 362H214M208 356L215 362L208 368', null, ink, 2.4)
    for (let i = 0; i < 5; i++) {
      oval(228 + i * 10, 362, i === 2 ? 3.8 : 2.6, i === 2 ? 3.8 : 2.6, teal)
    }

    // Right pill: eye -> 2 bars
    box(356, 344, 168, 36, 18, paper, ink, 2.2)
    paint('M374 362Q388 352 402 362Q388 372 374 362Z', '#fdeee9', red, 2.2)
    oval(388, 362, 3.6, 3.6, red)
    paint('M414 362H432M426 356L433 362L426 368', null, ink, 2.4)
    box(448, 353, 12, 18, 3, gold, ink, 1.8)
    box(470, 353, 12, 18, 3, gold, ink, 1.8)
    ctx.restore()
  }
}
