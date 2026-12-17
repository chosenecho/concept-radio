import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两块面板经历同样幅度的资产下跌。左边只持有资产，金色净值线跟着一路大跌远离水平基准线；右边配上了反向做空对冲，资产跌多少、对冲仓位就涨多少，一跌一涨互相抵消，金色净值稳稳贴在水平线上。'
export const beats = [[0, 0], [2, .22], [4, .48], [6, .72]]

// Smooth deterministic market drop curve u in [0, 1] -> normalized drop in [0, 1]
function marketDrop(u) {
  return u * 0.82 + Math.sin(u * Math.PI * 2.5) * 0.08 * u + u * u * 0.18
}

function strokeCurve(ctx, x0, w, fn, progress, color, width, dash = null) {
  const steps = Math.max(2, Math.round(40 * progress))
  ctx.save()
  if (dash) ctx.setLineDash(dash)
  ctx.beginPath()
  for (let i = 0; i <= steps; i++) {
    const u = (i / steps) * progress
    const x = x0 + u * w
    const y = fn(u)
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & desk
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#c9b595', 2.5)

  // Timings (fully drawn by p = 0.72 so p = 0.78 static frame is 100% crisp)
  const prog = ease(.14, .68, p)
  const badgeU = ease(.64, .74, p)

  // Two side-by-side panels on identical vertical scale!
  const panelY = 44, panelH = 272, panelW = 270
  const leftX = 34, rightX = 336
  const baseY = 198 // Shared horizontal baseline (leaves generous headroom below header badges)
  const maxDropPx = 68

  // Draw Left & Right warm paper cards
  box(leftX, panelY, panelW, panelH, 16, paper, ink, 2.8)
  box(rightX, panelY, panelW, panelH, 16, paper, ink, 2.8)

  // Shared horizontal dashed baseline across BOTH panels
  ctx.save()
  ctx.setLineDash([6, 5])
  paint(`M${leftX + 18} ${baseY}H${leftX + panelW - 18}`, null, '#8f9d99', 2)
  paint(`M${rightX + 18} ${baseY}H${rightX + panelW - 18}`, null, '#8f9d99', 2)
  ctx.restore()

  // Top header visual icons (zero text!):
  // Left header: single red downward-sloping chip (unhedged long only)
  box(leftX + 20, panelY + 14, 52, 24, 12, '#fbeae4', red, 2)
  paint(`M${leftX + 32} ${panelY + 22}L${leftX + 58} ${panelY + 30}`, null, red, 3)

  // Right header: paired red downward chip + teal upward chip linked together (hedged!)
  box(rightX + 20, panelY + 14, 52, 24, 12, '#fbeae4', red, 2)
  paint(`M${rightX + 32} ${panelY + 22}L${rightX + 58} ${panelY + 30}`, null, red, 3)
  paint(`M${rightX + 78} ${panelY + 26}H${rightX + 90}M${rightX + 84} ${panelY + 20}V${panelY + 32}`, null, ink, 2.4)
  box(rightX + 96, panelY + 14, 52, 24, 12, '#e3f4f0', teal, 2)
  paint(`M${rightX + 108} ${panelY + 30}L${rightX + 134} ${panelY + 22}`, null, teal, 3)

  // Chart horizontal span inside each panel
  const chartPadL = 28, chartW = 204
  const lChartX = leftX + chartPadL
  const rChartX = rightX + chartPadL

  const curDrop = marketDrop(prog) * maxDropPx

  // =========================================================================
  // LEFT PANEL: UNHEDGED (Asset drops -> Net worth drops right along with it)
  // =========================================================================
  const lEndX = lChartX + prog * chartW
  const lEndY = baseY + curDrop

  // Shaded red loss area between baseline and dropping curve
  if (prog > 0.02) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(lChartX, baseY)
    const steps = Math.max(2, Math.round(36 * prog))
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * prog
      ctx.lineTo(lChartX + u * chartW, baseY + marketDrop(u) * maxDropPx)
    }
    ctx.lineTo(lEndX, baseY)
    ctx.closePath()
    ctx.fillStyle = '#c04b2b22'
    ctx.fill()
    ctx.restore()
  }

  // Asset / Net worth dropping curve (red outer + gold net-worth core)
  if (prog > 0.01) {
    strokeCurve(ctx, lChartX, chartW, (u) => baseY + marketDrop(u) * maxDropPx, prog, red, 6)
    strokeCurve(ctx, lChartX, chartW, (u) => baseY + marketDrop(u) * maxDropPx, prog, gold, 2.6)
  }

  // Vertical red loss drop bar at current tip
  if (prog > 0.05) {
    paint(`M${lEndX} ${baseY}V${lEndY - 8}`, null, red, 2.8)
    paint(`M${lEndX - 6} ${lEndY - 15}L${lEndX} ${lEndY - 7}L${lEndX + 6} ${lEndY - 15}`, null, red, 2.6)
  }

  // Start anchor & moving net worth puck (left)
  oval(lChartX, baseY, 5.5, 5.5, ink)
  oval(lEndX, lEndY, 10, 10, gold, ink, 2.6)
  oval(lEndX, lEndY, 4, 4, red)

  // Left outcome badge (red downward icon)
  if (badgeU > 0.02) {
    ctx.save()
    ctx.globalAlpha = badgeU
    oval(leftX + panelW - 32, panelY + 26, 14, 14, '#fbeae4', red, 2.4)
    paint(`M${leftX + panelW - 32} ${panelY + 20}V${panelY + 32}M${leftX + panelW - 37} ${panelY + 27}L${leftX + panelW - 32} ${panelY + 33}L${leftX + panelW - 27} ${panelY + 27}`, null, red, 2.6)
    ctx.restore()
  }

  // =========================================================================
  // RIGHT PANEL: HEDGED (Exact same red drop + exact mirror teal short gain = flat gold net worth!)
  // =========================================================================
  const rEndX = rChartX + prog * chartW
  const rDownY = baseY + curDrop
  const rUpY = baseY - curDrop

  // Mirror shaded envelopes (red below, teal above — visibly equal & opposite!)
  if (prog > 0.02) {
    const steps = Math.max(2, Math.round(36 * prog))
    // Lower red shade
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(rChartX, baseY)
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * prog
      ctx.lineTo(rChartX + u * chartW, baseY + marketDrop(u) * maxDropPx)
    }
    ctx.lineTo(rEndX, baseY)
    ctx.closePath()
    ctx.fillStyle = '#c04b2b18'
    ctx.fill()
    ctx.restore()

    // Upper teal shade
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(rChartX, baseY)
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * prog
      ctx.lineTo(rChartX + u * chartW, baseY - marketDrop(u) * maxDropPx)
    }
    ctx.lineTo(rEndX, baseY)
    ctx.closePath()
    ctx.fillStyle = '#32877c1d'
    ctx.fill()
    ctx.restore()
  }

  // 1) Same dropping asset curve (red dashed/solid)
  if (prog > 0.01) {
    strokeCurve(ctx, rChartX, chartW, (u) => baseY + marketDrop(u) * maxDropPx, prog, red, 3.4, [6, 4])
    // 2) Mirror rising short-hedge curve (teal)
    strokeCurve(ctx, rChartX, chartW, (u) => baseY - marketDrop(u) * maxDropPx, prog, teal, 3.4, [6, 4])
    // 3) Resulting FLAT combined net worth line (bold gold with dark ink halo!)
    paint(`M${rChartX} ${baseY}H${rEndX}`, null, ink, 7.2)
    paint(`M${rChartX} ${baseY}H${rEndX}`, null, gold, 4)
  }

  // Equal & opposite vertical cancellation vectors at the current x!
  if (prog > 0.05) {
    // Downward red force arrow from baseline to asset
    paint(`M${rEndX} ${baseY + 12}V${rDownY - 5}`, null, red, 2.4)
    oval(rEndX, rDownY, 6, 6, red, ink, 1.8)
    // Upward teal force arrow from baseline to short hedge
    paint(`M${rEndX} ${baseY - 12}V${rUpY + 5}`, null, teal, 2.4)
    oval(rEndX, rUpY, 6, 6, teal, ink, 1.8)
  }

  // Start anchor & rock-steady gold net worth puck riding the flat horizontal line!
  oval(rChartX, baseY, 5.5, 5.5, ink)
  oval(rEndX, baseY, 10.5, 10.5, gold, ink, 2.6)
  oval(rEndX, baseY, 4, 4, teal)

  // Right outcome badge (teal check circle)
  if (badgeU > 0.02) {
    ctx.save()
    ctx.globalAlpha = badgeU
    oval(rightX + panelW - 32, panelY + 26, 14, 14, teal, ink, 2.2)
    paint(`M${rightX + panelW - 38} ${panelY + 26}L${rightX + panelW - 33} ${panelY + 31}L${rightX + panelW - 25} ${panelY + 21}`, null, paper, 2.8)
    ctx.restore()
  }
}
