import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧木架秋千从左侧最高点荡过最低点加速再荡向右侧，因转轴摩擦与空气阻力略低于初始高度并散出微热红点；右侧势能柱与动能柱此消彼长，堆叠总能量柱算上热能后顶端始终紧贴金色守恒线。'
export const beats = [[0, 0], [2, .22], [5, .48], [7, .78]]

function drawArrow(paint, x1, y1, x2, y2, color, width = 3.8, head = 9.5) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len < 2) return
  const ux = dx / len
  const uy = dy / len
  const px = -uy
  const py = ux
  const bx = x2 - ux * head
  const by = y2 - uy * head
  paint(
    `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}` +
    `M${(bx + px * head * 0.55).toFixed(1)} ${(by + py * head * 0.55).toFixed(1)}` +
    `L${x2.toFixed(1)} ${y2.toFixed(1)}` +
    `L${(bx - px * head * 0.55).toFixed(1)} ${(by - py * head * 0.55).toFixed(1)}`,
    null,
    color,
    width
  )
}

export function draw(ctx, p) {
  const { box, oval, grad, paint, at } = brushes(ctx)

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Swing geometry (strictly inside x: 46..414, y: 44..326)
  const pivotX = 228
  const pivotY = 62
  const ropeL = 194
  const maxTheta = 0.90 // ~51.6 deg
  const endTheta = 0.765 // ~43.8 deg (slightly lower due to friction/air drag)

  // Swing progress: holds briefly at left peak -> swings through bottom -> stops cleanly at right peak by p = 0.72
  const u = ease(0.14, 0.72, p)
  const amp = maxTheta + (endTheta - maxTheta) * u
  const theta = -amp * Math.cos(Math.PI * u)

  // Exact energy conservation math (normalized to E0 = 1)
  const h0 = 1 - Math.cos(maxTheta)
  const hEnd = 1 - Math.cos(endTheta)
  const heatLossMax = 1 - hEnd / h0 // ~0.264
  const eHeat = heatLossMax * u
  const ePotRaw = (1 - Math.cos(theta)) / h0
  const ePot = Math.min(1 - eHeat, ePotRaw)
  const eKin = Math.max(0, 1 - eHeat - ePot)

  // Wooden A-frame swing set legs grounded solidly on y = 326
  paint(`M${pivotX - 108} 326L${pivotX - 12} ${pivotY}M${pivotX + 108} 326L${pivotX + 12} ${pivotY}`, null, '#8c6b4f', 9)
  paint(`M${pivotX - 108} 326L${pivotX - 12} ${pivotY}M${pivotX + 108} 326L${pivotX + 12} ${pivotY}`, null, ink, 2.2)
  // Top crossbar & ground anchors
  box(pivotX - 42, pivotY - 8, 84, 14, 6, '#a37e5d', ink, 2.4)
  box(pivotX - 118, 320, 22, 8, 3, '#5c5347', ink, 1.8)
  box(pivotX + 96, 320, 22, 8, 3, '#5c5347', ink, 1.8)

  // Dashed circular arc trajectory
  ctx.save()
  ctx.setLineDash([5, 5])
  const arcPath = new Path2D()
  arcPath.arc(pivotX, pivotY, ropeL, Math.PI * 0.5 - maxTheta, Math.PI * 0.5 + maxTheta)
  paint(arcPath, null, '#203f3b44', 2)
  ctx.restore()

  // Initial peak height reference line (gold dashed) so height drop on right is unmistakable
  const initPeakY = pivotY + ropeL * Math.cos(maxTheta)
  const initLeftX = pivotX - ropeL * Math.sin(maxTheta)
  const endRightX = pivotX + ropeL * Math.sin(endTheta)
  const endRightY = pivotY + ropeL * Math.cos(endTheta)

  ctx.save()
  ctx.setLineDash([6, 4])
  paint(`M${(initLeftX - 10).toFixed(1)} ${initPeakY.toFixed(1)}H${(endRightX + 26).toFixed(1)}`, null, gold, 2.2)
  ctx.restore()
  // Ghost dot at initial left peak
  oval(initLeftX, initPeakY, 6, 6, '#efae3966', gold, 1.8)

  // Height gap bracket on right side once swing approaches/reaches right peak (shows lost mechanical height -> heat)
  const gapA = ease(0.62, 0.72, p)
  if (gapA > 0.01) {
    ctx.save()
    ctx.globalAlpha = gapA
    const bx = endRightX + 20
    paint(`M${bx.toFixed(1)} ${initPeakY.toFixed(1)}V${endRightY.toFixed(1)}`, null, red, 3)
    paint(`M${(bx - 5).toFixed(1)} ${initPeakY.toFixed(1)}H${(bx + 5).toFixed(1)}M${(bx - 5).toFixed(1)} ${endRightY.toFixed(1)}H${(bx + 5).toFixed(1)}`, null, red, 2.2)
    ctx.restore()
  }

  // Swing seat & bob position
  const seatX = pivotX + ropeL * Math.sin(theta)
  const seatY = pivotY + ropeL * Math.cos(theta)

  // Rope
  paint(`M${pivotX} ${pivotY}L${seatX.toFixed(1)} ${seatY.toFixed(1)}`, null, ink, 3)

  // Pivot bearing & friction heat dots radiating near pivot
  oval(pivotX, pivotY, 8.5, 8.5, gold, ink, 2.2)
  if (eHeat > 0.04) {
    const heatDots = [
      { dx: -20, dy: -16, r: 4.2 },
      { dx: 18, dy: -18, r: 4.6 },
      { dx: 2, dy: -26, r: 3.8 },
    ]
    ctx.save()
    ctx.globalAlpha = Math.min(1, eHeat * 4)
    for (let i = 0; i < heatDots.length; i++) {
      const d = heatDots[i]
      const rise = u * 8
      oval(pivotX + d.dx, pivotY + d.dy - rise, d.r, d.r, red, ink, 1.4)
    }
    ctx.restore()
  }

  // Swing plank & passenger silhouette tilted cleanly along rope
  at(seatX, seatY, () => {
    // Wooden seat plank
    box(-22, -4, 44, 10, 4, '#c77a3a', ink, 2.4)
    // Compact rider sitting on swing
    box(-10, -34, 20, 30, 8, teal, ink, 2.4)
    oval(0, -44, 10, 10, '#f2cfa7', ink, 2.2)
  }, -theta)

  // Kinetic velocity arrow tangent to arc when moving near bottom
  if (eKin > 0.06) {
    const speedMag = Math.sqrt(eKin) * 68
    const tx = Math.cos(theta)
    const ty = -Math.sin(theta)
    drawArrow(paint, seatX + tx * 22, seatY + ty * 22, seatX + tx * (22 + speedMag), seatY + ty * (22 + speedMag), teal, 4, 9.5)
  }

  // ================= RIGHT PANEL: ENERGY CONSERVATION BARS =================
  // Three side-by-side vertical meters sitting on tabletop y = 326:
  // Col 1: Potential Energy (gold)
  // Col 2: Kinetic Energy (teal)
  // Col 3: Total Energy = Potential (gold) + Kinetic (teal) + Heat (red) -> CONSTANT TOP!
  const panelX = 436
  const barTop = 86
  const barBot = 304
  const barH = barBot - barTop // 218px = 100% total energy
  const barW = 40
  const gap = 16

  // Panel backdrop card
  box(panelX - 12, 54, 184, 272, 12, '#fffcf2cc', ink, 2.2)

  // Golden horizontal total-energy conservation ceiling line across all 3 columns
  ctx.save()
  ctx.setLineDash([5, 4])
  paint(`M${panelX - 4} ${barTop}H${panelX + barW * 3 + gap * 2 + 4}`, null, gold, 2.4)
  ctx.restore()

  const xs = [panelX, panelX + barW + gap, panelX + (barW + gap) * 2]

  // Empty recessed slots
  for (const bx of xs) {
    box(bx, barTop, barW, barH, 6, '#ebe5d3', ink, 1.8)
  }

  // Bar 1: Potential Energy (gold)
  const hPot = barH * ePot
  if (hPot > 2) {
    box(xs[0] + 2, barBot - hPot, barW - 4, hPot, 4, gold, ink, 1.6)
  }

  // Bar 2: Kinetic Energy (teal)
  const hKin = barH * eKin
  if (hKin > 2) {
    box(xs[1] + 2, barBot - hKin, barW - 4, hKin, 4, teal, ink, 1.6)
  }

  // Bar 3: Total Energy stacked (bottom: gold PE, middle: teal KE, top: red Heat)
  const hHeat = barH * eHeat
  if (hPot > 1) {
    box(xs[2] + 2, barBot - hPot, barW - 4, hPot, 3, gold, ink, 1.4)
  }
  if (hKin > 1) {
    box(xs[2] + 2, barBot - hPot - hKin, barW - 4, hKin, 3, teal, ink, 1.4)
  }
  if (hHeat > 1) {
    box(xs[2] + 2, barTop, barW - 4, hHeat, 3, red, ink, 1.4)
  }
  // Solid cap on Total Energy bar showing constant total height
  paint(`M${xs[2] - 2} ${barTop}H${xs[2] + barW + 2}`, null, ink, 3.2)

  // Bottom tabletop legend icons under each bar (no text, pure iconic cues)
  // Under Col 1 (Height/PE): stepped hill icon
  box(xs[0] + 4, 340, 32, 36, 7, paper, ink, 1.8)
  paint(`M${xs[0] + 10} 368L${xs[0] + 20} 348L${xs[0] + 30} 368Z`, gold, ink, 1.8)

  // Under Col 2 (Speed/KE): motion arrow icon
  box(xs[1] + 4, 340, 32, 36, 7, paper, ink, 1.8)
  drawArrow(paint, xs[1] + 10, 358, xs[1] + 30, 358, teal, 3.2, 7)

  // Under Col 3 (Total = PE + KE + Heat): stacked 3-color block icon
  box(xs[2] + 4, 340, 32, 36, 7, paper, ink, 1.8)
  box(xs[2] + 11, 346, 18, 7, 2, red, ink, 1.2)
  box(xs[2] + 11, 354, 18, 7, 2, teal, ink, 1.2)
  box(xs[2] + 11, 362, 18, 8, 2, gold, ink, 1.2)

  // Left tabletop summary pill: initial peak -> bottom speed -> slight heat loss
  box(54, 340, 332, 36, 10, paper, ink, 2)
  oval(94, 358, 9, 9, gold, ink, 1.8)
  drawArrow(paint, 114, 358, 166, 358, ink, 2.4, 6.5)
  oval(190, 358, 9, 9, teal, ink, 1.8)
  drawArrow(paint, 210, 358, 262, 358, ink, 2.4, 6.5)
  oval(286, 358, 9, 9, gold, ink, 1.8)
  // Plus tiny red heat bead
  paint('M308 358H320M314 352V364', null, ink, 2.2)
  oval(342, 358, 7.5, 7.5, red, ink, 1.8)
}
