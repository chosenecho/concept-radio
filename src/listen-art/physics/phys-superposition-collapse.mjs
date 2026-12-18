import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧未观测时，青金双态叠加云包裹着旋转硬币与交错波包，同时呈现青色与金色两种可能；右侧红色探测眼睁开并射出测量光束照向叠加云，云团瞬间向中心收束坍缩，最终定格为一颗边缘锐利、完全实心的单一金色圆球。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawSuperpositionCloud(ctx, b, cx, cy, p, scale = 1, alpha = 1) {
  if (alpha <= 0.01 || scale <= 0.02) return
  const { oval, paint } = b
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(scale, scale)
  ctx.globalAlpha = alpha

  // Outer soft dual-hue probability cloud halos
  const breath = 1 + Math.sin(p * Math.PI * 4) * 0.05
  oval(-14, -4, 64 * breath, 54 * breath, '#32877c26')
  oval(16, 4, 62 * breath, 52 * breath, '#efae392e')

  // Dashed quantum wave rings (teal + gold)
  ctx.save()
  ctx.setLineDash([7, 6])
  oval(-12, 0, 52, 44, null, teal, 2.2)
  oval(12, 0, 52, 44, null, gold, 2.2)
  ctx.restore()

  // Sinusoidal wave-packet ribbon weaving through both states
  ctx.beginPath()
  for (let x = -54; x <= 54; x += 3) {
    const env = Math.exp(-(x * x) / 1450)
    const y = Math.sin(x * 0.18 - p * Math.PI * 6) * 20 * env
    if (x === -54) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.strokeStyle = ink
  ctx.lineWidth = 2.2
  ctx.stroke()

  // Twin overlapping semi-transparent state orbs (teal left lobe & gold right lobe)
  const osc = Math.sin(p * Math.PI * 4) * 6
  oval(-22, osc, 28, 28, '#32877c88', teal, 2.4)
  oval(22, -osc, 28, 28, '#efae3999', gold, 2.4)

  // Center spinning dual-faced coin (ensure non-edge-on angle at p=0.78)
  const spin = Math.cos(p * Math.PI * 5 + 0.55)
  const rx = Math.max(6, Math.abs(spin) * 24)
  const frontCol = spin >= 0 ? gold : teal
  oval(0, 0, rx, 24, frontCol, ink, 2.4)
  if (rx > 10) {
    oval(0, 0, rx * 0.52, 13, '#ffffff55')
  }

  ctx.restore()
}

function drawDetectorEye(ctx, b, x, y, openU) {
  const { oval, box, paint } = b
  // Brass mounting stand connecting down to tabletop right edge
  paint(`M${x + 16} ${y + 12}L${x + 28} 326`, null, '#8c7e6c', 6)
  paint(`M${x + 16} ${y + 12}L${x + 28} 326`, null, ink, 2.2)
  box(x + 12, 316, 32, 10, 4, '#5c5347', ink, 2.2)

  // Eye housing
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(-0.55)
  const lid = 2 + openU * 15
  paint(`M-26 0Q0 ${-lid.toFixed(1)} 26 0Q0 ${lid.toFixed(1)} -26 0Z`, paper, ink, 2.8)
  if (openU > 0.15) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(-24, 0)
    ctx.quadraticCurveTo(0, -lid, 24, 0)
    ctx.quadraticCurveTo(0, lid, -24, 0)
    ctx.clip()
    oval(-2, 0, 9.5, 9.5, red, ink, 2)
    oval(-3, 0, 4, 4, ink)
    oval(-5.5, -2.5, 2, 2, '#ffffff')
    ctx.restore()
  }
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Subtle vertical divider
  paint('M316 44V326', null, '#cfc0a6', 1.8)

  // ================= LEFT: UNOBSERVED SUPERPOSITION CLOUD =================
  const lx = 158
  const cy = 186
  // Diffuse soft shadow on tabletop
  oval(lx, 314, 72, 9, '#8c76582a')
  drawSuperpositionCloud(ctx, b, lx, cy, p, 1, 1)

  // Center transformation arrow across divider
  paint('M292 186H342M332 178L343 186L332 194', null, ink, 3.2)

  // ================= RIGHT: MEASUREMENT BEAM -> INSTANT COLLAPSE =================
  const rx = 462
  const eyeX = 562
  const eyeY = 82

  const eyeOpen = ease(0.28, 0.44, p)
  const beamOn = ease(0.40, 0.50, p)
  const collapse = ease(0.46, 0.68, p)
  const locked = ease(0.60, 0.72, p)

  // Tabletop shadow sharpens & tightens as the diffuse cloud collapses into one solid sphere
  oval(rx, 314, 72 - collapse * 34, 9, collapse > 0.5 ? '#8c765848' : '#8c765828')

  // Measurement light cone from Detector Eye onto the right cloud/sphere
  if (beamOn > 0.01) {
    ctx.save()
    ctx.globalAlpha = beamOn * 0.24
    paint(
      `M${eyeX - 10} ${eyeY + 12}L${rx - 32} ${cy - 22}L${rx + 28} ${cy + 34}Z`,
      grad(eyeX, eyeY, rx, cy, '#c04b2bcc', '#efae3922')
    )
    ctx.restore()
    // Crisp central sightline ray
    ctx.save()
    ctx.globalAlpha = beamOn * 0.9
    ctx.setLineDash([6, 5])
    paint(`M${eyeX - 14} ${eyeY + 14}L${rx + 22} ${cy - 22}`, null, red, 2.4)
    ctx.restore()
  }

  // Right superposition cloud shrinks and vanishes completely by p=0.68 (zero ghost at p=0.78!)
  if (collapse < 0.99) {
    drawSuperpositionCloud(ctx, b, rx, cy, p, 1 - collapse * 0.65, 1 - collapse)
  }

  // Implosion shock chevrons during active collapse (vanish cleanly by p=0.72)
  const burstA = ease(0.46, 0.54, p) * (1 - ease(0.64, 0.72, p))
  if (burstA > 0.01) {
    const rad = 74 - collapse * 34
    ctx.save()
    ctx.globalAlpha = burstA
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4
      const x1 = rx + Math.cos(a) * (rad + 14)
      const y1 = cy + Math.sin(a) * (rad + 14)
      const x2 = rx + Math.cos(a) * rad
      const y2 = cy + Math.sin(a) * rad
      paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, red, 3)
    }
    ctx.restore()
  }

  // Collapsed 100% solid single-state Gold Sphere!
  if (locked > 0.01) {
    const r = 18 + locked * 18 // reaches solid r=36
    ctx.save()
    ctx.globalAlpha = locked
    oval(rx, cy, r, r, grad(rx - 16, cy - 18, rx + 20, cy + 20, '#ffe8a3', gold, '#c77f1d'), ink, 3.2)
    oval(rx - 11, cy - 12, 8.5, 5.5, '#ffffffcc')
    // Sharp lock-on corner reticle brackets emphasizing definite state
    const br = r + 12
    const bl = 10
    paint(
      `M${rx - br} ${cy - br + bl}V${cy - br}H${rx - br + bl}` +
      `M${rx + br - bl} ${cy - br}H${rx + br}V${cy - br + bl}` +
      `M${rx - br} ${cy + br - bl}V${cy + br}H${rx - br + bl}` +
      `M${rx + br - bl} ${cy + br}H${rx + br}V${cy + br - bl}`,
      null, ink, 2.6
    )
    ctx.restore()
  }

  // Detector eye drawn on top
  drawDetectorEye(ctx, b, eyeX, eyeY, eyeOpen)

  // Tabletop summary icons: dual overlapping dots (left) vs single locked solid dot (right)
  box(116, 344, 84, 36, 18, paper, ink, 2.2)
  oval(146, 362, 10, 10, '#32877cbb', ink, 1.8)
  oval(168, 362, 10, 10, '#efae39bb', ink, 1.8)

  const rightPillA = ease(0.62, 0.74, p)
  if (rightPillA > 0.01) {
    ctx.save()
    ctx.globalAlpha = rightPillA
    box(420, 344, 84, 36, 18, paper, ink, 2.2)
    oval(462, 362, 11, 11, gold, ink, 2.2)
    ctx.restore()
  }
}
