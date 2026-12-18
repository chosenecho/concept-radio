import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '下方火焰持续加热透明容器，左侧温度柱同步阶梯跃升；容器内十六颗粒子从紧密排列的固态晶格，融化坍落为贴底流动的液态水珠，最终沸腾为冲满整个空间的飞散蒸汽。'
export const beats = [[0, 0], [2, .25], [4, .54], [6, .78]]

// Deterministic triangle wave in [0, 1] for bouncing particles inside chamber walls
function triWave(v) {
  const m = ((v % 2) + 2) % 2
  return m <= 1 ? m : 2 - m
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

// 16 particles arranged as 4x4 lattice in solid state, with deterministic liquid & gas kinematics
const PARTICLES = Array.from({ length: 16 }, (_, i) => {
  const row = Math.floor(i / 4)
  const col = i % 4
  return {
    row,
    col,
    // Solid lattice (centered cleanly near vessel floor)
    sx: 326 + col * 34,
    sy: 158 + row * 32,
    // Liquid resting zone (2 dense undulating layers hugging the bottom)
    lxBase: 266 + (i % 8) * 31 + (Math.floor(i / 8) === 0 ? 6 : 18),
    lyBase: 222 + Math.floor(i / 8) * 28,
    // Deterministic gas phase offsets & speeds
    gx0: (i * 0.37 + 0.13) % 1,
    gy0: (i * 0.53 + 0.21) % 1,
    gvx: 1.15 + (i % 4) * 0.32,
    gvy: 1.05 + ((i * 3) % 5) * 0.28,
    phase: i * 1.47,
  }
})

function drawFlame(paint, cx, baseY, intensity, p) {
  const h = 16 + intensity * 30
  const w = 14 + intensity * 18
  const sway = Math.sin(p * Math.PI * 10) * 3.5 * intensity
  // Outer red flame
  paint(
    `M${cx - w} ${baseY}Q${cx - w * 0.9} ${baseY - h * 0.55} ${cx + sway} ${baseY - h}Q${cx + w * 0.9} ${baseY - h * 0.55} ${cx + w} ${baseY}Z`,
    red, ink, 2.2
  )
  // Middle gold flame
  const h2 = h * 0.68, w2 = w * 0.62
  paint(
    `M${cx - w2} ${baseY}Q${cx - w2 * 0.8} ${baseY - h2 * 0.55} ${cx + sway * 0.6} ${baseY - h2}Q${cx + w2 * 0.8} ${baseY - h2 * 0.55} ${cx + w2} ${baseY}Z`,
    gold
  )
  // Inner warm white core
  const h3 = h * 0.35, w3 = w * 0.32
  paint(
    `M${cx - w3} ${baseY}Q${cx} ${baseY - h3} ${cx + w3} ${baseY}Z`,
    paper
  )
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall + lab table
  box(0, 0, 640, 340, 0, grad(0, 0, 0, 340, '#ddeae2', '#f2efe0'))
  box(0, 340, 640, 60, 0, '#eadcc3')
  paint('M0 340H640', null, '#d4c3a4', 2)

  // Phase transition progress:
  // Solid: 0..0.24 -> Melt to Liquid: 0.24..0.46 -> Boil to Gas: 0.50..0.72 -> Full Gas steady: 0.72..1.0
  const meltU = ease(0.22, 0.44, p)
  const boilU = ease(0.48, 0.72, p)

  // Stepwise temperature climb (with subtle phase-change plateaus!)
  const tempU = Math.min(1,
    0.16 +
    0.26 * ease(0.04, 0.22, p) +
    0.06 * ease(0.22, 0.42, p) + // melting plateau
    0.26 * ease(0.42, 0.54, p) +
    0.05 * ease(0.54, 0.66, p) + // boiling plateau
    0.21 * ease(0.66, 0.76, p)
  )

  // --- LEFT: THERMOMETER + STEPWISE PHASE LADDER ---
  const tx = 104
  const tubeTop = 66
  const tubeBot = 286
  const tubeH = tubeBot - tubeTop

  // Thermometer backing plaque
  box(58, 48, 134, 292, 14, '#f7f1de', ink, 2.8)
  // Glass stem + bulb
  box(tx - 11, tubeTop, 22, tubeH + 10, 11, paper, ink, 2.6)
  oval(tx, 304, 23, 23, paper, ink, 2.6)

  // Mercury color transitions smoothly from cool teal -> warm gold -> hot red
  const mercCol = boilU > 0.35 ? red : meltU > 0.4 ? gold : teal
  const mercTop = tubeBot - tempU * (tubeH - 12)
  box(tx - 6, mercTop, 12, tubeBot - mercTop + 14, 6, mercCol)
  oval(tx, 304, 16, 16, mercCol)
  oval(tx - 5, 298, 4, 3, '#ffffff66')

  // Three phase-tier indicator icons to the right of thermometer (bottom=solid, mid=liquid, top=gas)
  const tierX = 156
  // Threshold dashed lines
  ctx.save()
  ctx.setLineDash([4, 4])
  paint(`M${tx + 14} 222H182`, null, '#b5a68c', 1.6)
  paint(`M${tx + 14} 144H182`, null, '#b5a68c', 1.6)
  ctx.restore()

  // Tier 1 (bottom): Solid 2x2 grid badge
  const solidActive = meltU < 0.6
  box(tierX - 14, 240, 28, 28, 6, solidActive ? '#d5ece7' : '#ece5d4', solidActive ? teal : '#b5a68c', 2)
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      oval(tierX - 5 + c * 10, 249 + r * 10, 3, 3, solidActive ? teal : '#9ca8a4')
    }
  }

  // Tier 2 (middle): Liquid wave badge
  const liqActive = meltU >= 0.4 && boilU < 0.6
  box(tierX - 14, 170, 28, 28, 6, liqActive ? '#fdf1d2' : '#ece5d4', liqActive ? gold : '#b5a68c', 2)
  paint(`M${tierX - 9} 184Q${tierX - 4} 178 ${tierX} 184Q${tierX + 4} 190 ${tierX + 9} 184`, null, liqActive ? '#c9881c' : '#9ca8a4', 2.4)
  paint(`M${tierX - 8} 191Q${tierX - 3} 186 ${tierX + 1} 191Q${tierX + 5} 195 ${tierX + 8} 191`, null, liqActive ? '#c9881c' : '#9ca8a4', 2)

  // Tier 3 (top): Gas dispersed dots badge
  const gasActive = boilU >= 0.4
  box(tierX - 14, 96, 28, 28, 6, gasActive ? '#f9e3dc' : '#ece5d4', gasActive ? red : '#b5a68c', 2)
  oval(tierX - 6, 106, 2.8, 2.8, gasActive ? red : '#9ca8a4')
  oval(tierX + 6, 104, 2.8, 2.8, gasActive ? red : '#9ca8a4')
  oval(tierX, 115, 2.8, 2.8, gasActive ? red : '#9ca8a4')

  // --- RIGHT: GLASS CHAMBER ABOVE BURNER FLAME ---
  const vx = 236, vy = 56, vw = 312, vh = 216
  // Inner safe bounds for particles (radius 9, strictly inside walls)
  const inMinX = vx + 18, inMaxX = vx + vw - 18
  const inMinY = vy + 20, inMaxY = vy + vh - 16

  // Burner stand resting firmly on y = 340
  box(326, 316, 132, 24, 6, '#5b6c68', ink, 2.6)
  box(364, 304, 56, 14, 4, '#889994', ink, 2.2)
  // Support legs from vessel corners down to table y = 340
  paint(`M${vx + 16} ${vy + vh}V340M${vx + vw - 16} ${vy + vh}V340`, null, ink, 4)
  paint(`M${vx + 10} ${vy + vh + 2}H${vx + vw - 10}`, null, '#7a6f5d', 4.5)

  // Heating flame growing with phase
  const flamePower = 0.25 + 0.35 * ease(0.16, 0.36, p) + 0.40 * ease(0.44, 0.66, p)
  drawFlame(paint, vx + vw / 2, 304, flamePower, p)

  // Heat glow rising under glass floor
  ctx.save()
  ctx.globalAlpha = 0.14 + flamePower * 0.22
  oval(vx + vw / 2, vy + vh - 4, 108, 16, red)
  ctx.restore()

  // Glass chamber interior backdrop
  box(vx, vy, vw, vh, 14, grad(vx, vy, vx, vy + vh, '#fbf8ee', '#f0ead8'), ink, 3.2)
  // Sealed glass lid on top (keeps steam clearly enclosed!)
  box(vx - 8, vy - 10, vw + 16, 14, 6, '#d8e6e2', ink, 2.8)

  // Soft liquid pool tint when in liquid state (fades in with meltU, evaporates with boilU)
  const liquidPoolA = meltU * (1 - boilU * 0.88)
  if (liquidPoolA > 0.02) {
    ctx.save()
    ctx.globalAlpha = liquidPoolA * 0.42
    const surfY = 202 + boilU * 26
    let waveD = `M${vx + 4} ${surfY.toFixed(1)}`
    for (let x = vx + 4; x <= vx + vw - 4; x += 12) {
      const wy = surfY + Math.sin(x * 0.06 + p * Math.PI * 8) * 4.5
      waveD += `L${x} ${wy.toFixed(1)}`
    }
    waveD += `L${vx + vw - 4} ${vy + vh - 4}L${vx + 4} ${vy + vh - 4}Z`
    paint(waveD, '#72bfb4')
    ctx.restore()
  }

  // Compute current particle positions cleanly inside [inMinX..inMaxX, inMinY..inMaxY]
  const pts = PARTICLES.map((pt) => {
    // Solid position (slight thermal vibration)
    const vib = (1 - meltU) * (1.2 + ease(0, 0.22, p) * 2.2)
    const sx = pt.sx + Math.sin(p * Math.PI * 16 + pt.phase) * vib
    const sy = pt.sy + Math.cos(p * Math.PI * 14 + pt.phase * 1.3) * vib

    // Liquid position (flowing gently along bottom)
    const lx = Math.max(inMinX, Math.min(inMaxX, pt.lxBase + Math.sin(p * Math.PI * 6 + pt.phase) * 16))
    const ly = Math.max(206, Math.min(inMaxY, pt.lyBase + Math.cos(p * Math.PI * 5 + pt.phase * 1.2) * 8))

    // Gas position (fast deterministic bounce filling the entire chamber!)
    const gx = inMinX + triWave(pt.gx0 + p * pt.gvx * 2.2) * (inMaxX - inMinX)
    const gy = inMinY + triWave(pt.gy0 + p * pt.gvy * 2.2) * (inMaxY - inMinY)
    // Velocity estimate for short motion tail in gas state
    const gxPrev = inMinX + triWave(pt.gx0 + (p - 0.018) * pt.gvx * 2.2) * (inMaxX - inMinX)
    const gyPrev = inMinY + triWave(pt.gy0 + (p - 0.018) * pt.gvy * 2.2) * (inMaxY - inMinY)

    const xSL = lerp(sx, lx, meltU)
    const ySL = lerp(sy, ly, meltU)
    const x = Math.max(inMinX, Math.min(inMaxX, lerp(xSL, gx, boilU)))
    const y = Math.max(inMinY, Math.min(inMaxY, lerp(ySL, gy, boilU)))
    return { x, y, dx: gx - gxPrev, dy: gy - gyPrev, row: pt.row, col: pt.col }
  })

  // Solid lattice bonds (visible when meltU < 0.85, breaking as solid melts)
  if (meltU < 0.85) {
    ctx.save()
    ctx.globalAlpha = (1 - meltU) * 0.85
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]
      if (a.col < 3) {
        const right = pts[i + 1]
        paint(`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${right.x.toFixed(1)} ${right.y.toFixed(1)}`, null, '#5a9c93', 2.4)
      }
      if (a.row < 3) {
        const down = pts[i + 4]
        paint(`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${down.x.toFixed(1)} ${down.y.toFixed(1)}`, null, '#5a9c93', 2.4)
      }
    }
    ctx.restore()
  }

  // Gas motion tails (appear as particles vaporize and fly across the chamber)
  if (boilU > 0.25) {
    ctx.save()
    ctx.globalAlpha = ease(0.25, 0.7, boilU) * 0.65
    for (const pt of pts) {
      const tx2 = Math.max(inMinX, Math.min(inMaxX, pt.x - pt.dx * 1.4))
      const ty2 = Math.max(inMinY, Math.min(inMaxY, pt.y - pt.dy * 1.4))
      paint(`M${pt.x.toFixed(1)} ${pt.y.toFixed(1)}L${tx2.toFixed(1)} ${ty2.toFixed(1)}`, null, gold, 3)
    }
    ctx.restore()
  }

  // Draw all 16 particles with phase-coded fills
  const pCol = boilU > 0.5 ? red : meltU > 0.5 ? '#3d998d' : teal
  for (const pt of pts) {
    oval(pt.x, pt.y, 9, 9, pCol, ink, 2.2)
    oval(pt.x - 2.6, pt.y - 2.6, 2.5, 2, '#ffffff66')
  }

  // Subtle vertical glass specular highlight on left chamber wall
  paint(`M${vx + 12} ${vy + 18}V${vy + vh - 18}`, null, '#ffffff88', 3.5)
}
