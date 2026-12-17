import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '一笔原始存款存入第一家银行，银行留下一小份红色准备金，将其余大部分贷出流进下一家银行。逐轮传递后，右侧叠加出的总货币柱远远高于代表初始金额的基准虚线。'
export const beats = [[0, 0], [2, .22], [4, .48], [6, .72]]

function drawBankPillar(b, x, baseY, pillarW, pillarH, depositH, fillU, splitU) {
  const { box, paint, oval } = b
  const topY = baseY - pillarH

  // Classical pediment roof (simple geometric bank icon, zero text)
  paint(`M${x - pillarW / 2 - 6} ${topY}L${x} ${topY - 22}L${x + pillarW / 2 + 6} ${topY}Z`, '#d9cab0', ink, 2.4)
  oval(x, topY - 8, 4, 4, gold, ink, 1.5)

  // Transparent vault container
  box(x - pillarW / 2, topY, pillarW, pillarH, 6, paper, ink, 2.4)

  if (fillU > 0.01) {
    const curH = depositH * fillU
    const innerX = x - pillarW / 2 + 5
    const innerW = pillarW - 10
    const resH = Math.max(8, curH * 0.22)
    const loanH = Math.max(0, curH - resH)

    // Bottom 20% locked reserve (red)
    const resColor = splitU > 0.2 ? red : gold
    box(innerX, baseY - 4 - resH, innerW, resH, 3, resColor, ink, 1.6)

    // Upper 80% loanable portion (teal when split/lent, gold before split)
    if (loanH > 2) {
      const loanColor = splitU > 0.2 ? teal : gold
      box(innerX, baseY - 6 - curH, innerW, loanH, 3, loanColor, ink, 1.6)
    }

    // Reserve divider bar
    if (splitU > 0.1) {
      paint(`M${innerX - 2} ${baseY - 5 - resH}H${innerX + innerW + 2}`, null, ink, 2.2)
    }
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & desk
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#c9b595', 2.5)

  const baseY = 326
  const pillarW = 68
  const pillarH = 148
  const bankXs = [84, 190, 296, 402]
  // Geometric decay (0.8^k) scaled to clear visual heights
  const heights = [62, 50, 40, 32]

  // Round timings — fully cumulative, never resets; completely settled by p = 0.72
  const r1In = ease(.02, .14, p)
  const r1Split = ease(.14, .22, p)
  const flow12 = ease(.16, .28, p)

  const r2In = ease(.24, .34, p)
  const r2Split = ease(.34, .41, p)
  const flow23 = ease(.36, .46, p)

  const r3In = ease(.42, .51, p)
  const r3Split = ease(.51, .57, p)
  const flow34 = ease(.53, .62, p)

  const r4In = ease(.58, .66, p)
  const r4Split = ease(.66, .72, p)
  const tailExt = ease(.66, .74, p)

  const ins = [r1In, r2In, r3In, r4In]
  const splits = [r1Split, r2Split, r3Split, r4Split]
  const flows = [flow12, flow23, flow34]

  // Initial coin stack dropping into Bank 1 at the start
  if (p < .14) {
    const dropU = ease(0, .12, p)
    const cy = 62 + dropU * (baseY - 40 - 62)
    oval(bankXs[0], cy, 18, 9, gold, ink, 2.2)
    oval(bankXs[0], cy - 8, 18, 9, '#f7ca62', ink, 2.2)
  }

  // Draw the 4 banks
  bankXs.forEach((bx, i) => {
    drawBankPillar(b, bx, baseY, pillarW, pillarH, heights[i], ins[i], splits[i])
  })

  // Draw lending arcs between banks (Bank i -> Bank i+1)
  flows.forEach((fu, i) => {
    if (fu <= 0.01) return
    const x1 = bankXs[i] + pillarW / 2 - 4
    const y1 = baseY - heights[i] * 0.65
    const x2 = bankXs[i + 1] - pillarW / 2 + 4
    const y2 = baseY - heights[i + 1] * 0.65
    const cx = (x1 + x2) / 2
    const cy = 112 - i * 4

    ctx.save()
    ctx.globalAlpha = Math.min(1, fu * 1.5)
    paint(`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`, null, gold, 3.2)
    // Arrowhead at destination
    paint(`M${x2 - 9} ${y2 - 9}L${x2} ${y2}L${x2 - 1} ${y2 - 12}`, null, gold, 3)

    // Traveling gold coin packet along quadratic Bezier
    if (fu < 0.98) {
      const u = fu
      const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * x2
      const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * y2
      oval(px, py, 10, 10, gold, ink, 2.2)
      oval(px - 2, py - 2, 3, 3, paper)
    }
    ctx.restore()
  })

  // Outgoing ripple arrow from Bank 4 toward the tapering top of the total money column
  if (tailExt > 0.02) {
    ctx.save()
    ctx.globalAlpha = tailExt
    ctx.setLineDash([5, 4])
    paint(`M${bankXs[3] + pillarW / 2 + 4} ${baseY - 26}Q460 190 486 122`, null, teal, 2.6)
    ctx.setLineDash([])
    paint('M477 128L486 120L489 132', null, teal, 2.6)
    ctx.restore()
  }

  // Right side: Total Cumulative Money Column (same baseline y = 326!)
  const totX = 496, totW = 96, totTop = 50, totH = baseY - totTop
  box(totX, totTop, totW, totH, 14, paper, ink, 2.8)

  // Stacked layers in total column — strictly monotonically decreasing!
  // First 4 solid blocks match the exact heights of Banks 1..4 (62 > 50 > 40 > 32)
  const layerColors = [gold, '#46a094', '#e8a238', '#32877c']
  const innerX = totX + 10, innerW = totW - 20
  const layerData = [
    { h: heights[0], u: r1In },
    { h: heights[1], u: r2In },
    { h: heights[2], u: r3In },
    { h: heights[3], u: r4In },
  ]

  let cursorY = baseY - 6
  layerData.forEach((layer, idx) => {
    if (layer.u <= 0.01) return
    const lh = layer.h * layer.u
    const ly = cursorY - lh
    box(innerX, ly, innerW, Math.max(4, lh - 2), 4, layerColors[idx], ink, 1.8)
    cursorY = ly
  })

  // Tapering dashed cap slices representing subsequent diminishing rounds (18 > 12 > 8, all strictly < 32!)
  if (tailExt > 0.02) {
    const tailSlices = [18, 12, 8]
    tailSlices.forEach((sh, i) => {
      const sliceU = ease(.66 + i * .02, .72 + i * .02, p)
      if (sliceU <= 0.01) return
      const lh = sh * sliceU
      const ly = cursorY - lh
      ctx.save()
      ctx.globalAlpha = sliceU * (0.82 - i * 0.16)
      ctx.setLineDash([4, 3])
      box(innerX + i * 2, ly, innerW - i * 4, Math.max(3, lh - 2), 3, i % 2 === 0 ? '#f2c15a88' : '#46a09488', ink, 1.5)
      ctx.restore()
      cursorY = ly
    })
  }

  // Global horizontal dashed reference line for the ORIGINAL 1× deposit height!
  const base1xY = baseY - 6 - heights[0]
  ctx.save()
  ctx.setLineDash([6, 4])
  paint(`M44 ${base1xY}H${totX + totW + 12}`, null, red, 2.2)
  ctx.restore()
  // Small reference marker triangle on the right of total column at 1x height
  paint(`M${totX + totW + 14} ${base1xY}L${totX + totW + 24} ${base1xY - 6}V${base1xY + 6}Z`, red)

  // Bottom legend strip on desk (pure geometric color chips, zero text)
  // Red chip = locked reserve; Teal chip = lent & re-deposited
  box(52, 348, 22, 16, 4, red, ink, 1.8)
  paint('M82 356H122', null, ink, 2.2)
  box(156, 348, 22, 16, 4, teal, ink, 1.8)
  paint('M186 356H226', null, ink, 2.2)
  // Curved arrow icon next to teal chip to denote circulation
  paint('M232 360Q246 344 260 356', null, gold, 2.6)
  paint('M254 356L261 356L259 349', null, gold, 2.4)
}
