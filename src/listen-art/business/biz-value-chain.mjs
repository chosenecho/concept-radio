import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '从左到右排列五个产业环节柱子：最左端研发设计灯泡与最右端品牌服务皇冠的金色利润柱高高耸起，中间代工组装齿轮柱低矮凹陷，五根柱顶连成一条清晰的金色微笑曲线。'
export const beats = [[0, 0], [2, .22], [4, .50], [6, .78]]

function drawLightbulb(ctx, b, cx, cy, glowU) {
  const { paint, box, oval } = b
  if (glowU > 0.02) {
    ctx.save()
    ctx.globalAlpha = glowU * 0.55
    oval(cx, cy - 4, 28, 28, '#ffe79488')
    ctx.restore()
    ctx.save()
    ctx.globalAlpha = glowU
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI + (i / 4) * Math.PI
      const x1 = cx + Math.cos(a) * 23
      const y1 = cy - 6 + Math.sin(a) * 23
      const x2 = cx + Math.cos(a) * 31
      const y2 = cy - 6 + Math.sin(a) * 31
      paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, gold, 2.8)
    }
    ctx.restore()
  }
  // Bulb glass
  paint(
    `M${cx - 14} ${cy - 4}C${cx - 14} ${cy - 20} ${cx + 14} ${cy - 20} ${cx + 14} ${cy - 4}C${cx + 14} ${cy + 5} ${cx + 8} ${cy + 9} ${cx + 7} ${cy + 15}H${cx - 7}C${cx - 8} ${cy + 9} ${cx - 14} ${cy + 5} ${cx - 14} ${cy - 4}Z`,
    glowU > 0.3 ? '#fff3b0' : paper, ink, 2.5
  )
  // Filament
  paint(`M${cx - 4} ${cy + 14}V${cy + 1}L${cx} ${cy - 4}L${cx + 4} ${cy + 1}V${cy + 14}`, null, '#c98718', 2)
  // Screw base
  box(cx - 7, cy + 15, 14, 7, 2, '#9cb4af', ink, 2.2)
  paint(`M${cx - 4} ${cy + 22}H${cx + 4}`, null, ink, 2.6)
}

function drawChip(ctx, b, cx, cy) {
  const { paint, box } = b
  // Side pins
  for (let i = -1; i <= 1; i++) {
    const off = i * 8
    paint(`M${cx - 20} ${cy + off}H${cx - 13}M${cx + 13} ${cy + off}H${cx + 20}`, null, ink, 2.4)
    paint(`M${cx + off} ${cy - 20}V${cy - 13}M${cx + off} ${cy + 13}V${cy + 20}`, null, ink, 2.4)
  }
  box(cx - 14, cy - 14, 28, 28, 5, '#4aa397', ink, 2.4)
  box(cx - 7, cy - 7, 14, 14, 2, paper, ink, 1.8)
}

function drawGear(ctx, b, cx, cy, angle) {
  const { paint, oval } = b
  b.at(cx, cy, () => {
    const teeth = 8
    const rOut = 18
    const rIn = 13
    let d = ''
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2
      const r = i % 2 === 0 ? rOut : rIn
      const px = Math.cos(a) * r
      const py = Math.sin(a) * r
      d += (i === 0 ? 'M' : 'L') + px.toFixed(1) + ' ' + py.toFixed(1)
    }
    d += 'Z'
    paint(d, '#d97a5e', ink, 2.4)
    oval(0, 0, 6.5, 6.5, paper, ink, 2.2)
  }, angle)
}

function drawParcel(ctx, b, cx, cy) {
  const { paint, box } = b
  box(cx - 16, cy - 13, 32, 26, 4, '#54a99d', ink, 2.4)
  paint(`M${cx - 16} ${cy - 4}H${cx + 16}`, null, ink, 2)
  box(cx - 5, cy - 13, 10, 12, 1, '#f3d27a', ink, 1.8)
}

function drawCrown(ctx, b, cx, cy, glowU) {
  const { paint, oval } = b
  if (glowU > 0.02) {
    ctx.save()
    ctx.globalAlpha = glowU * 0.55
    oval(cx, cy, 29, 24, '#ffe79488')
    ctx.restore()
    ctx.save()
    ctx.globalAlpha = glowU
    const sparks = [[cx - 26, cy - 14], [cx, cy - 26], [cx + 26, cy - 14]]
    sparks.forEach(([sx, sy]) => {
      paint(`M${sx} ${sy - 6}V${sy + 6}M${sx - 6} ${sy}H${sx + 6}`, null, gold, 2.6)
    })
    ctx.restore()
  }
  paint(
    `M${cx - 20} ${cy + 14}L${cx - 23} ${cy - 8}L${cx - 9} ${cy + 2}L${cx} ${cy - 14}L${cx + 9} ${cy + 2}L${cx + 23} ${cy - 8}L${cx + 20} ${cy + 14}Z`,
    gold, ink, 2.6
  )
  paint(`M${cx - 18} ${cy + 14}H${cx + 18}`, null, '#c28114', 4)
  oval(cx - 23, cy - 10, 3.2, 3.2, paper, ink, 1.8)
  oval(cx, cy - 16, 3.6, 3.6, paper, ink, 1.8)
  oval(cx + 23, cy - 10, 3.2, 3.2, paper, ink, 1.8)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper wall & desk
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  const baseY = 326
  const xs = [96, 208, 320, 432, 544]
  const startH = 82
  const endHs = [184, 108, 36, 108, 190]

  const shiftU = ease(0.14, 0.52, p)
  const curveU = ease(0.46, 0.72, p)
  const glowU = ease(0.56, 0.76, p)

  // Subtle dashed equal-baseline reference line so high vs sunken columns are instantly measurable
  ctx.save()
  ctx.strokeStyle = '#7e969266'
  ctx.lineWidth = 2
  ctx.setLineDash([6, 5])
  ctx.beginPath()
  ctx.moveTo(46, baseY - startH)
  ctx.lineTo(594, baseY - startH)
  ctx.stroke()
  ctx.restore()

  // Compute current heights
  const hs = endHs.map((eh) => startH + (eh - startH) * shiftU)
  const tops = hs.map((h) => baseY - h)

  // Soft golden smile backdrop wash under curve once formed
  if (curveU > 0.05) {
    ctx.save()
    ctx.globalAlpha = curveU * 0.22
    paint(
      `M${xs[0]} ${baseY}V${tops[0]}Q320 ${tops[2] + 54} ${xs[4]} ${tops[4]}V${baseY}Z`,
      grad(0, 120, 0, baseY, '#efae3966', '#efae3900')
    )
    ctx.restore()
  }

  // Draw 5 value-chain columns
  const colW = 64
  for (let i = 0; i < 5; i++) {
    const cx = xs[i]
    const h = hs[i]
    const topY = tops[i]
    const isEnd = i === 0 || i === 4
    const isMid = i === 2

    // Desk contact shadow
    oval(cx, baseY + 6, 38, 7, '#8c765833')

    // Column body fill transitions clearly by role
    const colFill = isEnd
      ? grad(cx - 32, topY, cx + 32, baseY, '#f8d270', gold)
      : isMid
        ? grad(cx - 32, topY, cx + 32, baseY, '#dc7b60', red)
        : grad(cx - 32, topY, cx + 32, baseY, '#66b5a9', teal)

    box(cx - colW / 2, topY, colW, h, 8, colFill, ink, 2.8)

    // Value stack bars inside tall golden end columns
    if (isEnd && shiftU > 0.15) {
      ctx.save()
      ctx.globalAlpha = ease(0.15, 0.75, shiftU) * 0.55
      const rungs = Math.floor((h - 24) / 26)
      for (let r = 1; r <= rungs; r++) {
        const ry = baseY - r * 24
        paint(`M${cx - 20} ${ry}H${cx + 20}`, null, '#fff3c4', 2.4)
      }
      ctx.restore()
    }

    // Subtle specular highlight strip on left edge of column
    if (h > 30) {
      box(cx - colW / 2 + 7, topY + 10, 7, h - 20, 3, '#ffffff44')
    }

    // Top cap plate
    box(cx - colW / 2 - 4, topY - 4, colW + 8, 10, 4, isEnd ? '#ffe49e' : isMid ? '#f2b8a7' : '#a8dad3', ink, 2.2)

    // Stage icon seated neatly above each column
    const iconY = topY - 34
    if (i === 0) drawLightbulb(ctx, b, cx, iconY - 4, glowU)
    else if (i === 1) drawChip(ctx, b, cx, iconY)
    else if (i === 2) drawGear(ctx, b, cx, iconY, p * Math.PI * 1.4)
    else if (i === 3) drawParcel(ctx, b, cx, iconY)
    else drawCrown(ctx, b, cx, iconY, glowU)
  }

  // Downward squeeze chevron above the sunken center OEM gear to emphasize margin compression
  if (shiftU > 0.35) {
    const sqA = ease(0.35, 0.68, shiftU)
    ctx.save()
    ctx.globalAlpha = sqA
    const cy = tops[2] - 74
    paint(`M320 ${cy - 22}V${cy + 4}M311 ${cy - 5}L320 ${cy + 5}L329 ${cy - 5}`, null, red, 3.6)
    ctx.restore()
  }

  // Bold Golden Smile Curve connecting the 5 column peaks left-to-right
  if (curveU > 0.01) {
    const steps = 48
    const maxStep = Math.max(1, Math.floor(steps * curveU))
    const x0 = xs[0], y0 = tops[0] + 1
    const x2 = xs[4], y2 = tops[4] + 1
    // Control point tuned so quadratic curve passes right through (320, tops[2] + 1) at u = 0.5
    const ctrlY = 2 * (tops[2] + 1) - 0.5 * (y0 + y2)

    ctx.save()
    ctx.beginPath()
    for (let s = 0; s <= maxStep; s++) {
      const u = s / steps
      const qx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * 320 + u * u * x2
      const qy = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * ctrlY + u * u * y2
      if (s === 0) ctx.moveTo(qx, qy)
      else ctx.lineTo(qx, qy)
    }
    // Outer ink stroke for crisp contrast on warm paper
    ctx.strokeStyle = ink
    ctx.lineWidth = 8.5
    ctx.stroke()
    // Inner luminous gold smile curve
    ctx.strokeStyle = gold
    ctx.lineWidth = 4.5
    ctx.stroke()
    ctx.restore()

    // Anchor nodes at the 5 column tops as the curve sweeps past them
    for (let i = 0; i < 5; i++) {
      const threshold = i / 4
      if (curveU >= threshold - 0.04) {
        const nodeA = ease(Math.max(0, threshold - 0.04), Math.min(1, threshold + 0.08), curveU)
        ctx.save()
        ctx.globalAlpha = nodeA
        const isEnd = i === 0 || i === 4
        const isMid = i === 2
        oval(xs[i], tops[i] + 1, isEnd ? 8.5 : 6.5, isEnd ? 8.5 : 6.5, isMid ? red : gold, ink, 2.4)
        if (isEnd) oval(xs[i], tops[i] + 1, 3, 3, paper)
        ctx.restore()
      }
    }
  }

  // Desk status medallions under the two high-profit ends and sunken middle
  if (glowU > 0.05) {
    ctx.save()
    ctx.globalAlpha = glowU
    // Left peak upward arrow badge
    oval(xs[0], 362, 16, 16, '#fff5d6', gold, 2.6)
    paint(`M${xs[0]} 370V354M${xs[0] - 6} 360L${xs[0]} 353L${xs[0] + 6} 360`, null, ink, 2.6)
    // Center sunken downward arrow badge
    oval(xs[2], 362, 16, 16, '#fdf2ee', red, 2.6)
    paint(`M${xs[2]} 354V370M${xs[2] - 6} 364L${xs[2]} 371L${xs[2] + 6} 364`, null, red, 2.6)
    // Right peak upward arrow badge
    oval(xs[4], 362, 16, 16, '#fff5d6', gold, 2.6)
    paint(`M${xs[4]} 370V354M${xs[4] - 6} 360L${xs[4]} 353L${xs[4] + 6} 360`, null, ink, 2.6)
    ctx.restore()
  }
}
