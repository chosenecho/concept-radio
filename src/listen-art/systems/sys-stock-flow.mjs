import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上方粗进水管往透明水箱注水，下方细排水管稳定出水。把上方进水阀门拧小一半后，进水柱仍明显比出水柱粗，水箱里的液面和漂浮的小木船继续越过转折水位虚线向上攀升，只是上升速度变慢。'
export const beats = [[0, 0], [2, .25], [4, .50], [6, .78]]

// Smooth deterministic water level: fast rise before valve turns down (p <= 0.42),
// smooth deceleration through turn (0.42..0.50), slower but unmistakable continued rise (0.50..1.0).
function waterLevelAt(p) {
  const t = Math.max(0, Math.min(1, p))
  const vFast = 0.90
  const vSlow = 0.52
  const a = 0.40
  const b = 0.50
  let integral = 0
  if (t <= a) {
    integral = vFast * t
  } else if (t <= b) {
    const u = (t - a) / (b - a)
    // Integral of smoothstep(u) = u^3 - 0.5*u^4
    const sInt = (b - a) * (u * u * u - 0.5 * u * u * u * u)
    integral = vFast * t - (vFast - vSlow) * sInt
  } else {
    const midInt = (b - a) * 0.5
    integral = vFast * a + vFast * (b - a) - (vFast - vSlow) * midInt + vSlow * (t - b)
  }
  return 0.16 + integral * 1.02
}

function drawBoat(ctx, b, cx, cy, tilt) {
  const { paint, at } = b
  at(cx, cy, () => {
    // Mast & small red sail/flag
    paint('M0 -2V-34', null, ink, 2.8)
    paint('M2 -32L24 -22L2 -13Z', red, ink, 2)
    // Hull resting on waterline
    paint('M-30 -6H30L21 9H-21Z', '#d98a4c', ink, 2.4)
    paint('M-24 -2H24', null, paper, 1.8)
  }, tilt)
}

function drawValveWheel(ctx, b, cx, cy, angle, highlight) {
  const { oval, paint, at } = b
  // Outer glow ring while turning
  if (highlight > 0.02) {
    ctx.save()
    ctx.globalAlpha = highlight * 0.45
    oval(cx, cy, 29, 29, null, gold, 4.5)
    ctx.restore()
  }
  at(cx, cy, () => {
    oval(0, 0, 20, 20, null, red, 4.5)
    oval(0, 0, 20, 20, null, ink, 1.8)
    paint('M-18 0H18M0 -18V18', null, red, 3.6)
    paint('M-18 0H18M0 -18V18', null, ink, 1.4)
    oval(0, 0, 6.5, 6.5, paper, ink, 2)
  }, angle)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & unified tabletop
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  // Valve turn progress: 0 -> 1 between p=0.38 and p=0.50
  const turnU = ease(.38, .50, p)
  const turnActive = Math.sin(turnU * Math.PI)
  const valveAngle = turnU * Math.PI * 0.55

  // Qualitative stream widths: inflow narrows from 34px to 18px (still >2.5x outflow's 7px!)
  const inStreamW = 34 - turnU * 16
  const outStreamW = 7

  // Tank geometry
  const tankX = 186
  const tankY = 128
  const tankW = 248
  const tankH = 224
  const tankBottom = tankY + tankH

  const level0 = waterLevelAt(0)
  const levelTurn = waterLevelAt(0.45)
  const levelNow = waterLevelAt(p)

  const waterH = tankH * Math.min(0.90, levelNow)
  const waterTop = tankBottom - waterH
  const yStartRef = tankBottom - tankH * level0
  const yTurnRef = tankBottom - tankH * levelTurn

  // --- Top Inflow Pipe (Wide, bold) ---
  const inPipeX = 250
  box(34, 46, 232, 30, 8, '#90a6a1', ink, 2.8)
  box(inPipeX - 15, 46, 30, 56, 8, '#90a6a1', ink, 2.8)
  // Pipe flange collar at nozzle
  box(inPipeX - 21, 96, 42, 11, 4, '#6d8782', ink, 2.4)
  // Pipe shine
  paint('M46 54H244', null, '#ffffff55', 3)

  // Valve body & stem on top pipe
  box(144, 40, 28, 42, 6, '#6d8782', ink, 2.4)
  paint('M158 40V26', null, ink, 4)
  drawValveWheel(ctx, b, 158, 28, valveAngle, turnActive)

  // Turning motion arc hint around valve once turning starts
  if (p >= .36 && p <= .62) {
    const arcA = ease(.36, .42, p) * (1 - ease(.54, .62, p))
    ctx.save()
    ctx.globalAlpha = arcA
    ctx.strokeStyle = red
    ctx.lineWidth = 2.6
    ctx.beginPath()
    ctx.arc(158, 28, 28, -Math.PI * 0.85, -Math.PI * 0.25)
    ctx.stroke()
    paint('M174 8L181 12L177 19', null, red, 2.6)
    ctx.restore()
  }

  // --- Tank Back Glass ---
  box(tankX, tankY, tankW, tankH, [6, 6, 14, 14], '#f8f6ec', null)

  // --- Falling Inflow Water Column (inside tank, behind front glass rim) ---
  const streamTop = 107
  const streamH = Math.max(8, waterTop - streamTop + 4)
  box(
    inPipeX - inStreamW / 2,
    streamTop,
    inStreamW,
    streamH,
    4,
    grad(inPipeX - inStreamW / 2, 0, inPipeX + inStreamW / 2, 0, '#2c7e74', '#58b3a7', '#2c7e74')
  )
  // Flowing streaks inside inflow column
  const inStreakCount = turnU > 0.5 ? 3 : 5
  ctx.save()
  ctx.strokeStyle = '#d8f4ef'
  ctx.lineWidth = 2.2
  for (let i = 0; i < inStreakCount; i++) {
    const offsetX = ((i / Math.max(1, inStreakCount - 1)) - 0.5) * (inStreamW - 6)
    const phase = (p * (turnU > 0.5 ? 5.2 : 7.0) + i * 0.37) % 1
    const sy = streamTop + 6 + phase * Math.max(10, streamH - 22)
    paint(`M${inPipeX + offsetX} ${sy}V${Math.min(waterTop, sy + 14)}`, null, '#d8f4ef', 2)
  }
  ctx.restore()

  // --- Water Body Inside Tank (Clipped to inner glass) ---
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(tankX + 3, tankY + 3, tankW - 6, tankH - 6, [4, 4, 11, 11])
  ctx.clip()

  // Main water fill with gentle surface wave
  ctx.beginPath()
  ctx.moveTo(tankX, tankBottom)
  ctx.lineTo(tankX, waterTop)
  for (let x = tankX; x <= tankX + tankW; x += 8) {
    const wave = Math.sin((x - tankX) * 0.055 + p * 16) * (2.6 - turnU * 0.8)
    ctx.lineTo(x, waterTop + wave)
  }
  ctx.lineTo(tankX + tankW, tankBottom)
  ctx.closePath()
  ctx.fillStyle = grad(0, waterTop, 0, tankBottom, '#5ab6aa', '#2d7f75')
  ctx.fill()

  // Crisp bright surface foam line
  ctx.beginPath()
  for (let x = tankX; x <= tankX + tankW; x += 8) {
    const wave = Math.sin((x - tankX) * 0.055 + p * 16) * (2.6 - turnU * 0.8)
    if (x === tankX) ctx.moveTo(x, waterTop + wave)
    else ctx.lineTo(x, waterTop + wave)
  }
  ctx.strokeStyle = '#dff7f3'
  ctx.lineWidth = 3
  ctx.stroke()

  // Splash ripples where inflow hits water
  const ripR = 6 + ((p * 8) % 1) * (inStreamW * 0.75)
  ctx.globalAlpha = 1 - ((p * 8) % 1)
  oval(inPipeX, waterTop + 2, ripR, 4, null, '#e5f8f5', 2)
  ctx.restore()

  // --- Floating Wooden Boat on Water Surface ---
  const boatX = tankX + tankW * 0.68
  const boatBob = Math.sin(p * 16 + 1.1) * 1.8
  const boatTilt = Math.cos(p * 16 + 1.1) * 0.055
  drawBoat(ctx, b, boatX, waterTop + boatBob - 2, boatTilt)

  // --- Bottom Thin Outflow Pipe (Steady, clearly narrow) ---
  const outPipeY = 324
  box(tankX + tankW - 2, outPipeY - 7, 86, 14, 4, '#90a6a1', ink, 2.4)
  box(tankX + tankW + 76, outPipeY - 7, 14, 24, 4, '#90a6a1', ink, 2.4)

  // Thin steady outflow stream into catch basin
  const outX = tankX + tankW + 83
  const outStartY = outPipeY + 17
  const basinY = 342
  box(outX - outStreamW / 2, outStartY, outStreamW, basinY - outStartY, 2, '#3d988d')
  // Small moving droplets along thin outflow
  for (let i = 0; i < 3; i++) {
    const u = (p * 6.5 + i / 3) % 1
    oval(outX, outStartY + u * (basinY - outStartY - 4), 2.4, 3.6, '#d8f4ef')
  }
  // Small catch saucer on tabletop
  paint(`M${outX - 28} 342H${outX + 28}L${outX + 20} 352H${outX - 20}Z`, '#d9c6a3', ink, 2.2)
  oval(outX, 342, 22, 3.5, '#54ada2')

  // --- Tank Front Glass Outline & Subtle Specular Reflection ---
  paint(
    `M${tankX} ${tankY}V${tankBottom - 12}Q${tankX} ${tankBottom} ${tankX + 12} ${tankBottom}H${tankX + tankW - 12}Q${tankX + tankW} ${tankBottom} ${tankX + tankW} ${tankBottom - 12}V${tankY}`,
    null,
    ink,
    3.4
  )
  paint(`M${tankX + 12} ${tankY + 14}V${tankBottom - 22}`, null, '#ffffff66', 4)

  // --- Left Reference Markers (No text, pure visual proof of continued rise!) ---
  // 1) Initial level tick
  ctx.save()
  ctx.setLineDash([5, 4])
  paint(`M116 ${yStartRef}H${tankX - 6}`, null, '#7e938e', 2.2)
  ctx.setLineDash([])
  oval(116, yStartRef, 4.5, 4.5, '#7e938e', ink, 1.5)

  // 2) Turn-point level dashed line (appears once valve turns down, proving level keeps rising above it!)
  const turnMarkerA = ease(.42, .50, p)
  if (turnMarkerA > 0.01) {
    ctx.globalAlpha = turnMarkerA
    ctx.setLineDash([6, 4])
    paint(`M116 ${yTurnRef}H${tankX + tankW + 10}`, null, gold, 2.6)
    ctx.setLineDash([])
    // Gold diamond pin on left
    paint(`M116 ${yTurnRef - 7}L123 ${yTurnRef}L116 ${yTurnRef + 7}L109 ${yTurnRef}Z`, gold, ink, 1.8)

    // Upward continued-rise arrow from turn-point line to current water level
    if (waterTop < yTurnRef - 10) {
      const ax = 152
      paint(`M${ax} ${yTurnRef - 3}V${waterTop + 5}`, null, teal, 3.2)
      paint(`M${ax - 7} ${waterTop + 12}L${ax} ${waterTop + 4}L${ax + 7} ${waterTop + 12}`, null, teal, 3)
      // Current level horizontal pointer
      paint(`M${ax - 12} ${waterTop}H${tankX - 6}`, null, teal, 2.4)
    }
  }
  ctx.restore()

  // --- Qualitative Width Comparison Bracket (Top-Right): Inflow vs Outflow bars ---
  // Shows at a glance even in static frame p=0.78 that inflow bar is still >2x outflow bar!
  const cmpX = 486
  const cmpY = 82
  box(cmpX, cmpY, 114, 108, 12, paper, '#cbbca0', 2.2)
  // Upper bar = current inflow thickness (teal, shrinks from 76px to 44px)
  const inBarW = 76 - turnU * 32
  box(cmpX + 18, cmpY + 24, inBarW, 18, 5, teal, ink, 2)
  // Small downward inflow chevron beside bar
  paint(`M${cmpX + 18 + inBarW + 10} ${cmpY + 28}V${cmpY + 38}M${cmpX + 18 + inBarW + 6} ${cmpY + 34}L${cmpX + 18 + inBarW + 10} ${cmpY + 39}L${cmpX + 18 + inBarW + 14} ${cmpY + 34}`, null, teal, 2.2)
  // Divider
  paint(`M${cmpX + 14} ${cmpY + 56}H${cmpX + 100}`, null, '#d8cab0', 1.8)
  // Lower bar = constant thin outflow thickness (red, stays 18px)
  box(cmpX + 18, cmpY + 70, 18, 18, 5, red, ink, 2)
  paint(`M${cmpX + 46} ${cmpY + 74}V${cmpY + 84}M${cmpX + 42} ${cmpY + 80}L${cmpX + 46} ${cmpY + 85}L${cmpX + 50} ${cmpY + 80}`, null, red, 2.2)
}
