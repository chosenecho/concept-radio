import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

import { still } from '../design/_sample-static.mjs'
export const drawStill = ctx => still(ctx, 'delay')

export const alt = '左侧淋浴调温旋钮连着一根长长的蜿蜒水管通向右侧花洒。因为管道延迟，拧向热水后花洒出的仍是冷水，手等不及继续猛拧，结果滚烫热水迟迟涌出又慌忙猛拧冷水。温度柱和波形在目标虚线上下剧烈来回过冲。'
export const beats = [[0, 0], [2, .26], [4, .56], [6, .78]]

// Pipe transport delay in progress units
const DELAY = 0.20

// Deterministic impatient user knob control in [-1 (max cold), +1 (max hot)]
// Starts cold (-0.7), cranks hot (+0.95) impatiently, then panics back to cold (-0.98) when scalding hits,
// then cranks hot again (+1.0), creating sustained/growing overshoot oscillation.
function knobAt(t) {
  if (t <= 0) return -0.72
  // Smooth impatient over-correction wave with growing amplitude
  const amp = 0.72 + Math.min(0.28, t * 0.42)
  const raw = -Math.cos(t * Math.PI * 3.85)
  // Slight flat-top saturation mimicking cranking hard to the stop
  const sat = Math.tanh(raw * 1.65) / Math.tanh(1.65)
  return amp * sat
}

// Map temperature v in [-1, 1] to warm-editorial color: teal (cold) -> gold (comfort) -> red (scalding)
function tempColor(v) {
  if (v > 0.28) return red
  if (v < -0.28) return teal
  return gold
}

// S-shaped winding pipe centerline between knob (x=136) and shower head (x=378)
function pipePoint(u) {
  // Smooth S-curve with 2 tall loops so long transport delay is visually obvious
  const x = 136 + u * 238
  const y = 176 + Math.sin(u * Math.PI * 3) * 66
  return [x, y]
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  const curKnob = knobAt(p)
  const outTemp = knobAt(p - DELAY)

  // --- 1. Left Shower Mixer Dial ---
  const kx = 88, ky = 176, kr = 46
  // Backplate shadow & body
  oval(kx, ky + 4, kr + 6, kr + 6, '#203f3b1c')
  oval(kx, ky, kr + 6, kr + 6, paper, ink, 2.8)

  // Cold arc (left, teal) & Hot arc (right, red) & Comfort zone (top, gold)
  ctx.save()
  ctx.lineWidth = 10
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.strokeStyle = teal
  ctx.arc(kx, ky, kr - 7, Math.PI * 0.78, Math.PI * 1.38)
  ctx.stroke()

  ctx.beginPath()
  ctx.strokeStyle = red
  ctx.arc(kx, ky, kr - 7, -Math.PI * 0.38, Math.PI * 0.22)
  ctx.stroke()

  ctx.beginPath()
  ctx.strokeStyle = gold
  ctx.arc(kx, ky, kr - 7, -Math.PI * 0.58, -Math.PI * 0.42)
  ctx.stroke()
  ctx.restore()

  // Rotating knob handle pointing to curKnob (-1 = left cold, +1 = right hot)
  const knobAngle = curKnob * 1.25 // radians from top (0 = straight up comfort)
  at(kx, ky, () => {
    oval(0, 0, 22, 22, '#e8dec8', ink, 2.4)
    // Bold pointer wedge
    paint('M-5 -6L0 -32L5 -6Z', tempColor(curKnob), ink, 2)
    oval(0, 0, 7, 7, ink)
  }, knobAngle)

  // Small impatient turn-direction curved arrow above knob
  const knobVel = knobAt(p + 0.015) - knobAt(p - 0.015)
  if (Math.abs(knobVel) > 0.015) {
    const dir = knobVel > 0 ? 1 : -1
    ctx.save()
    ctx.strokeStyle = dir > 0 ? red : teal
    ctx.lineWidth = 2.8
    ctx.beginPath()
    ctx.arc(kx, ky, kr + 18, -Math.PI * 0.68, -Math.PI * 0.32)
    ctx.stroke()
    const ax = kx + Math.cos(dir > 0 ? -Math.PI * 0.32 : -Math.PI * 0.68) * (kr + 18)
    const ay = ky + Math.sin(dir > 0 ? -Math.PI * 0.32 : -Math.PI * 0.68) * (kr + 18)
    paint(
      dir > 0
        ? `M${ax - 8} ${ay - 4}L${ax + 1} ${ay + 1}L${ax - 5} ${ay + 8}`
        : `M${ax + 8} ${ay - 4}L${ax - 1} ${ay + 1}L${ax + 5} ${ay + 8}`,
      null,
      dir > 0 ? red : teal,
      2.8
    )
    ctx.restore()
  }

  // --- 2. Long Winding Transparent Delay Pipe ---
  ctx.save()
  ctx.beginPath()
  const pipeSteps = 60
  for (let i = 0; i <= pipeSteps; i++) {
    const [px, py] = pipePoint(i / pipeSteps)
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  // Outer ink border
  ctx.strokeStyle = ink
  ctx.lineWidth = 22
  ctx.stroke()
  // Inner glass hollow
  ctx.strokeStyle = '#f6f2e5'
  ctx.lineWidth = 16
  ctx.stroke()
  ctx.restore()

  // Traveling water slugs inside the pipe: each slug at position u shows knobAt(p - u * DELAY)!
  // This visibly proves the pipe holds OLD water while the user is already cranking the opposite way!
  const slugCount = 24
  for (let i = 0; i < slugCount; i++) {
    const u = ((p * 2.4 + i / slugCount) % 1)
    const [sx, sy] = pipePoint(u)
    const slugTemp = knobAt(p - u * DELAY)
    oval(sx, sy, 6.2, 6.2, tempColor(slugTemp), '#ffffff66', 1.2)
  }

  // Subtle top highlight along glass pipe
  ctx.save()
  ctx.beginPath()
  for (let i = 0; i <= pipeSteps; i++) {
    const [px, py] = pipePoint(i / pipeSteps)
    if (i === 0) ctx.moveTo(px, py - 4)
    else ctx.lineTo(px, py - 4)
  }
  ctx.strokeStyle = '#ffffff66'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.restore()

  // --- 3. Shower Head & Spray Output (Right-Center) ---
  const headX = 398, headY = 164
  // Connecting elbow from pipe end (374, 176) up to shower head
  paint('M372 176Q398 176 398 152', null, ink, 14)
  paint('M372 176Q398 176 398 152', null, '#90a6a1', 9)
  // Shower bell nozzle
  paint(`M${headX - 10} ${headY - 12}H${headX + 10}L${headX + 24} ${headY + 10}H${headX - 24}Z`, '#90a6a1', ink, 2.6)

  // Spray streams colored by DELAYED outTemp!
  const sprayCol = tempColor(outTemp)
  for (let i = -2; i <= 2; i++) {
    const x1 = headX + i * 8
    const x2 = headX + i * 16
    const y1 = headY + 13
    const y2 = 296
    paint(`M${x1} ${y1}L${x2} ${y2}`, null, sprayCol, 3)
    // Moving droplets along each spray line
    const dPhase = (p * 9 + (i + 2) * 0.21) % 1
    const dx = x1 + (x2 - x1) * dPhase
    const dy = y1 + (y2 - y1) * dPhase
    oval(dx, dy, 3.2, 4.8, sprayCol, paper, 1)
  }

  // Hot steam puffs when scalding (outTemp > 0.35), or crisp chilly mist circles when freezing (outTemp < -0.35)
  if (outTemp > 0.35) {
    const steamA = Math.min(1, (outTemp - 0.35) / 0.45)
    ctx.save()
    ctx.globalAlpha = steamA * 0.85
    for (let i = 0; i < 3; i++) {
      const sp = (p * 5 + i / 3) % 1
      const sx = headX - 26 + i * 26 + Math.sin(sp * 6 + i) * 6
      const sy = 248 - sp * 46
      oval(sx, sy, 8 + sp * 5, 7 + sp * 4, '#fff8ed', red, 1.6)
    }
    ctx.restore()
  } else if (outTemp < -0.35) {
    const coldA = Math.min(1, (-outTemp - 0.35) / 0.45)
    ctx.save()
    ctx.globalAlpha = coldA * 0.85
    for (let i = 0; i < 3; i++) {
      const cp = (p * 5 + i / 3) % 1
      const cx = headX - 24 + i * 24
      const cy = 224 + cp * 52
      // Small diamond frost crystal
      paint(`M${cx} ${cy - 6}L${cx + 5} ${cy}L${cx} ${cy + 6}L${cx - 5} ${cy}Z`, '#e3f6f3', teal, 1.8)
    }
    ctx.restore()
  }

  // Catch tray under shower spray
  box(headX - 42, 296, 84, 14, 6, '#d9c6a3', ink, 2.2)

  // --- 4. Right Thermometer Column + Overshooting Oscillation Chart ---
  const cardX = 460, cardY = 66, cardW = 152, cardH = 250
  box(cardX, cardY, cardW, cardH, 14, paper, '#c8baa0', 2.4)

  const midY = cardY + cardH * 0.5
  const swingH = 82

  // Target comfort dashed line across both thermometer & chart
  ctx.save()
  ctx.setLineDash([6, 4])
  paint(`M${cardX + 10} ${midY}H${cardX + cardW - 10}`, null, gold, 2.4)
  ctx.setLineDash([])
  ctx.restore()

  // Left inside card: Live Thermometer Column
  const tx = cardX + 26
  const tubeTop = cardY + 26
  const tubeH = cardH - 64
  box(tx - 7, tubeTop, 14, tubeH, 7, '#efe7d4', ink, 2.2)
  // Fill column from bottom up to current delayed outTemp
  const normTemp = 0.5 + outTemp * 0.44
  const fillTop = tubeTop + tubeH * (1 - normTemp)
  box(tx - 4.5, fillTop, 9, tubeTop + tubeH - fillTop, 4, sprayCol)
  // Thermometer bulb at bottom
  oval(tx, tubeTop + tubeH + 6, 13, 13, sprayCol, ink, 2.2)
  oval(tx - 3.5, tubeTop + tubeH + 2.5, 3.5, 3.5, '#ffffff88')

  // Right inside card: Growing/Sustained Overshoot Waveform (proves violent oscillation!)
  const plotLeft = cardX + 50
  const plotW = cardW - 64
  const samples = 56
  const maxIdx = Math.max(1, Math.round(p * samples))

  ctx.save()
  ctx.beginPath()
  let tipX = plotLeft
  let tipY = midY - knobAt(-DELAY) * swingH
  for (let i = 0; i <= maxIdx; i++) {
    const u = i / samples
    const x = plotLeft + u * plotW
    const y = midY - knobAt(u - DELAY) * swingH
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
    tipX = x
    tipY = y
  }
  ctx.strokeStyle = ink
  ctx.lineWidth = 3
  ctx.stroke()

  // Color-coded peak/trough markers to highlight repeated overshoots above/below target line
  for (let i = 2; i < maxIdx - 1; i++) {
    const u0 = (i - 1) / samples
    const u1 = i / samples
    const u2 = (i + 1) / samples
    const v0 = knobAt(u0 - DELAY)
    const v1 = knobAt(u1 - DELAY)
    const v2 = knobAt(u2 - DELAY)
    if ((v1 > v0 && v1 >= v2 && v1 > 0.5) || (v1 < v0 && v1 <= v2 && v1 < -0.5)) {
      const px = plotLeft + u1 * plotW
      const py = midY - v1 * swingH
      oval(px, py, 5, 5, v1 > 0 ? red : teal, paper, 1.5)
    }
  }

  // Live dot at current output
  oval(tipX, tipY, 6, 6, sprayCol, ink, 2)
  ctx.restore()
}
