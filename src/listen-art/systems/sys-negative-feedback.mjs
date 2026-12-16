import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '带有浮球杠杆阀的水箱与右侧目标虚线同高。水位最初偏高时，浮球上浮顶起连杆自动关闭进水阀，水位回落；水位略低于目标线时，浮球下沉拉低连杆打开阀门补水。波动逐轮收敛，最终稳稳停在目标水平虚线上。'
export const beats = [[0, 0], [2, .25], [4, .55], [6, .78]]

// Damped oscillation around target level 0 (in [-1, +1] normalized deviation)
// Starts clearly above target (+0.85), dips below (-0.42), rebounds (+0.18), settles cleanly onto 0 by p >= 0.74
function deviationAt(p) {
  const t = Math.max(0, Math.min(1, p))
  const decay = Math.exp(-t * 4.4)
  const osc = Math.cos(t * Math.PI * 4.2)
  // Gently damp residual tail near the end so settling is visibly rock-steady
  const settle = 1 - ease(.72, .90, t) * 0.85
  return 0.86 * decay * osc * settle
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  // Shared target water level Y across BOTH tank and right-hand convergence chart!
  const targetY = 216
  const maxSwing = 62

  const dev = deviationAt(p)
  const waterY = targetY - dev * maxSwing

  // Valve opening: when dev > 0 (water too high), valve closes (0); when dev < 0 (too low), valve opens wide;
  // at steady equilibrium (dev = 0), valve stays narrowly cracked open (0.22) so inflow matches thin steady drain.
  const valveOpen = Math.max(0, Math.min(1, 0.22 - dev * 0.95))

  // --- Tank Geometry (Left-Center) ---
  const tankX = 112
  const tankY = 104
  const tankW = 248
  const tankH = 248
  const tankBottom = tankY + tankH

  // --- Tank Back Glass (drawn BEFORE internal inflow pipe so pipe enters cleanly into the tank!) ---
  box(tankX, tankY, tankW, tankH, [6, 6, 14, 14], '#f8f6ec', null)

  // --- Inflow Pipe extending through top-left wall into tank with downward nozzle ---
  const pipeY = 128
  const nozzleX = tankX + 48
  const nozzleBottomY = pipeY + 22
  // Horizontal pipe run from outside wall straight into tank interior
  box(24, pipeY - 10, nozzleX - 24 + 8, 20, 5, '#90a6a1', ink, 2.5)
  // Downward elbow & nozzle inside tank
  box(nozzleX - 10, pipeY - 10, 20, 32, 5, '#90a6a1', ink, 2.5)
  // Pipe flange collar right at nozzle mouth
  box(nozzleX - 14, nozzleBottomY - 6, 28, 7, 3, '#6d8782', ink, 2.2)

  // --- Inflow Stream emerging directly from nozzle mouth (narrowly balanced at steady state!) ---
  if (valveOpen > 0.05) {
    // At steady state (valveOpen ≈ 0.22), sw ≈ 4.6px matching the 4.5px bottom drain!
    // When water dips low (valveOpen ≈ 0.6..1.0), stream widens visibly to 10..14px to refill.
    const sw = 2.0 + valveOpen * 12.0
    const sy = nozzleBottomY
    const sh = Math.max(4, waterY - sy + 4)
    box(nozzleX - sw / 2, sy, sw, sh, 2.5, '#48a69b')
    // Flowing highlights
    for (let i = 0; i < 3; i++) {
      const f = (p * 7.5 + i / 3) % 1
      const dy = sy + 6 + f * Math.max(8, sh - 16)
      paint(`M${nozzleX} ${dy}V${Math.min(waterY, dy + 9)}`, null, '#daf5f0', 1.8)
    }
  }

  // --- Water Body Inside Tank ---
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(tankX + 3, tankY + 3, tankW - 6, tankH - 6, [4, 4, 11, 11])
  ctx.clip()

  ctx.beginPath()
  ctx.moveTo(tankX, tankBottom)
  ctx.lineTo(tankX, waterY)
  for (let x = tankX; x <= tankX + tankW; x += 8) {
    const amp = 1.0 + Math.abs(dev) * 2.6
    const wy = waterY + Math.sin((x - tankX) * 0.06 + p * 18) * amp
    ctx.lineTo(x, wy)
  }
  ctx.lineTo(tankX + tankW, tankBottom)
  ctx.closePath()
  ctx.fillStyle = grad(0, waterY, 0, tankBottom, '#5cb8ac', '#2e8076')
  ctx.fill()

  ctx.beginPath()
  for (let x = tankX; x <= tankX + tankW; x += 8) {
    const amp = 1.0 + Math.abs(dev) * 2.6
    const wy = waterY + Math.sin((x - tankX) * 0.06 + p * 18) * amp
    if (x === tankX) ctx.moveTo(x, wy)
    else ctx.lineTo(x, wy)
  }
  ctx.strokeStyle = '#e0f7f3'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.restore()

  // --- Small Steady Drain Pipe at Bottom-Left of Tank (drains cleanly into saucer sitting ON ground line y=352) ---
  const drainY = tankBottom - 36
  const drainSpoutX = tankX - 42
  const drainMouthY = drainY + 14
  const saucerTopY = 344
  box(drainSpoutX, drainY - 6, 44, 12, 3, '#90a6a1', ink, 2.2)
  box(drainSpoutX - 4, drainY - 6, 12, 20, 3, '#90a6a1', ink, 2.2)
  // Thin steady drain stream (4.5px wide, stops cleanly inside saucer above y=352)
  const drainCenterX = drainSpoutX + 2
  box(drainCenterX - 2.25, drainMouthY, 4.5, saucerTopY - drainMouthY + 1, 2, '#48a69b')
  // Moving droplet highlight inside drain stream (strictly above saucerTopY)
  for (let i = 0; i < 2; i++) {
    const df = (p * 6.5 + i * 0.5) % 1
    oval(drainCenterX, drainMouthY + 2 + df * (saucerTopY - drainMouthY - 5), 1.6, 2.4, '#daf5f0')
  }
  // Small catch saucer resting strictly on ground line y = 352
  paint(`M${drainCenterX - 18} ${saucerTopY}H${drainCenterX + 18}L${drainCenterX + 13} 352H${drainCenterX - 13}Z`, '#d9c6a3', ink, 2)
  oval(drainCenterX, saucerTopY, 13, 2.4, '#54ada2')

  // --- Float Ball + Mechanical Lever Arm + Valve Plug (Direct Sealing at Nozzle Mouth!) ---
  const pivotX = tankX + 106
  const floatX = tankX + 194
  const floatY = waterY

  // Plug seals tightly against nozzleBottomY when valveOpen === 0, and opens downward by up to 16px when valveOpen > 0
  const plugGap = valveOpen * 16
  const plugTopY = nozzleBottomY + plugGap - 1
  const plugCenterY = plugTopY + 5

  // Compute exact pivotY so the rigid rod from plugCenterY -> pivotY -> floatY stays naturally pivoted
  const pivotY = nozzleBottomY + 20

  // Pivot bracket fixed to tank interior
  paint(`M${pivotX - 9} ${pivotY - 12}H${pivotX + 9}L${pivotX} ${pivotY + 4}Z`, '#6d8782', ink, 2)

  // Rigid lever rod connecting valve plug -> pivot -> float ball
  paint(`M${nozzleX} ${plugCenterY}L${pivotX} ${pivotY}L${floatX} ${floatY}`, null, ink, 5.2)
  paint(`M${nozzleX} ${plugCenterY}L${pivotX} ${pivotY}L${floatX} ${floatY}`, null, '#d9c59e', 2.2)

  // Pivot pin
  oval(pivotX, pivotY, 6, 6, paper, ink, 2.2)

  // Red Valve Plug directly facing nozzle mouth (seals flush when closed, cracks open when refilling)
  const sealed = valveOpen < 0.06
  box(nozzleX - 13, plugTopY, 26, 10, 4.5, sealed ? red : '#d96b43', ink, 2.2)

  // Golden Buoyant Float Ball riding right on the water surface
  oval(floatX, floatY, 21, 21, gold, ink, 2.6)
  oval(floatX - 6, floatY - 6, 6, 4.5, '#fff6d6')

  // Restoring force arrow on float when off-target (points BACK toward targetY!)
  if (Math.abs(dev) > 0.14) {
    const dir = dev > 0 ? 1 : -1 // if above target, push down; if below, push up
    const ax = floatX + 34
    const ay1 = floatY - dir * 18
    const ay2 = floatY + dir * 18
    paint(`M${ax} ${ay1}V${ay2}`, null, red, 3.2)
    paint(`M${ax - 7} ${ay2 - dir * 8}L${ax} ${ay2}L${ax + 7} ${ay2 - dir * 8}`, null, red, 3.2)
  }

  // --- Tank Front Glass Rim ---
  paint(
    `M${tankX} ${tankY}V${tankBottom - 12}Q${tankX} ${tankBottom} ${tankX + 12} ${tankBottom}H${tankX + tankW - 12}Q${tankX + tankW} ${tankBottom} ${tankX + tankW} ${tankBottom - 12}V${tankY}`,
    null,
    ink,
    3.4
  )
  paint(`M${tankX + 12} ${tankY + 14}V${tankBottom - 22}`, null, '#ffffff66', 4)

  // --- Right-Side Convergence Trace Panel (Same targetY horizon!) ---
  const chartX = 404
  const chartY = 104
  const chartW = 204
  const chartH = 224
  box(chartX, chartY, chartW, chartH, 14, paper, '#c8baa0', 2.4)

  // Unified Target Level Dashed Line spanning across Tank AND Trace Panel
  ctx.save()
  ctx.setLineDash([7, 5])
  paint(`M${tankX - 14} ${targetY}H${chartX + chartW - 10}`, null, teal, 2.4)
  ctx.setLineDash([])
  ctx.restore()

  // Small teal target pointer triangle on left of tank
  paint(`M${tankX - 24} ${targetY - 7}L${tankX - 12} ${targetY}L${tankX - 24} ${targetY + 7}Z`, teal, ink, 1.8)

  // Damped convergence curve drawn deterministically from 0 to p
  const plotLeft = chartX + 16
  const plotW = chartW - 32
  const samples = 64
  const maxIdx = Math.max(1, Math.round(p * samples))

  ctx.save()
  ctx.beginPath()
  let tipX = plotLeft
  let tipY = targetY - deviationAt(0) * maxSwing
  for (let i = 0; i <= maxIdx; i++) {
    const u = (i / samples)
    const x = plotLeft + u * plotW
    const y = targetY - deviationAt(u) * maxSwing
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
    tipX = x
    tipY = y
  }
  ctx.strokeStyle = red
  ctx.lineWidth = 3.2
  ctx.stroke()

  // Live dot at tip of trace
  const settled = Math.abs(dev) < 0.08 && p > 0.65
  oval(tipX, tipY, 6.5, 6.5, settled ? teal : gold, ink, 2.2)

  // Subtle green equilibrium checkmark badge when stabilized (clearly visible at p=0.78!)
  const stableA = ease(.68, .76, p)
  if (stableA > 0.01) {
    ctx.globalAlpha = stableA
    oval(chartX + chartW - 28, chartY + 28, 16, 16, '#e6f5f2', teal, 2.4)
    paint(`M${chartX + chartW - 35} ${chartY + 28}L${chartX + chartW - 30} ${chartY + 33}L${chartX + chartW - 20} ${chartY + 22}`, null, teal, 3.2)
  }
  ctx.restore()
}
