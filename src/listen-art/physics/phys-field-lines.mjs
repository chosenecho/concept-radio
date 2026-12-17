import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '实验台上红青双磁极周围布满二十四枚小指南针；拨杆开启磁场前指针杂乱无章，开启后两极亮起，所有小指针顺着弯曲磁感线整齐偏转排齐，显露出看不见的空间方向场。'
export const beats = [[0, 0], [2, .25], [4, .55], [6, .78]]

// 24 deterministic compass positions around the two poles (206, 180) and (434, 180)
const COMPASSES = [
  // Top row (y = 82)
  { x: 112, y: 82, a0: 2.1 },
  { x: 186, y: 82, a0: -1.4 },
  { x: 262, y: 82, a0: 0.7 },
  { x: 320, y: 78, a0: -2.6 },
  { x: 378, y: 82, a0: 1.8 },
  { x: 454, y: 82, a0: -0.5 },
  { x: 528, y: 82, a0: 2.8 },
  // Upper-mid row (y = 132)
  { x: 112, y: 132, a0: -0.9 },
  { x: 274, y: 130, a0: 2.4 },
  { x: 320, y: 126, a0: -1.9 },
  { x: 366, y: 130, a0: 0.4 },
  { x: 528, y: 132, a0: -2.2 },
  // Center horizontal flanks (y = 180)
  { x: 112, y: 180, a0: 1.3 },
  { x: 280, y: 180, a0: -2.7 },
  { x: 320, y: 180, a0: 1.6 },
  { x: 360, y: 180, a0: -0.8 },
  { x: 528, y: 180, a0: 2.5 },
  // Lower-mid row (y = 228)
  { x: 112, y: 228, a0: -1.7 },
  { x: 274, y: 230, a0: 0.9 },
  { x: 320, y: 234, a0: -2.4 },
  { x: 366, y: 230, a0: 1.5 },
  { x: 528, y: 228, a0: -0.4 },
  // Bottom row (y = 278)
  { x: 186, y: 278, a0: 2.6 },
  { x: 454, y: 278, a0: -1.2 },
]

function wrapAngle(a) {
  let r = a
  while (r > Math.PI) r -= Math.PI * 2
  while (r < -Math.PI) r += Math.PI * 2
  return r
}

function dipoleAngle(x, y, x1, y1, x2, y2) {
  const dx1 = x - x1, dy1 = y - y1
  const r1 = Math.hypot(dx1, dy1) + 0.001
  const dx2 = x - x2, dy2 = y - y2
  const r2 = Math.hypot(dx2, dy2) + 0.001
  const bx = dx1 / (r1 * r1 * r1) - dx2 / (r2 * r2 * r2)
  const by = dy1 / (r1 * r1 * r1) - dy2 / (r2 * r2 * r2)
  return Math.atan2(by, bx)
}

function drawArrowHead(paint, x, y, ang, size, fill) {
  const x1 = x + Math.cos(ang) * size
  const y1 = y + Math.sin(ang) * size
  const x2 = x + Math.cos(ang + 2.45) * (size * 0.85)
  const y2 = y + Math.sin(ang + 2.45) * (size * 0.85)
  const x3 = x + Math.cos(ang - 2.45) * (size * 0.85)
  const y3 = y + Math.sin(ang - 2.45) * (size * 0.85)
  paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${x3.toFixed(1)} ${y3.toFixed(1)}Z`, fill)
}

function drawCompass(ctx, b, x, y, angle, activeU) {
  const { paint, oval, at } = b
  // Subtle drop shadow + dial casing
  oval(x + 1.5, y + 2, 13.5, 13.5, '#8a7a6028')
  oval(x, y, 13.5, 13.5, paper, activeU > 0.2 ? '#4d6b66' : '#9aa6a1', 2)
  // Tiny cardinal ticks on bezel
  paint(`M${x} ${y - 11.5}V${y - 9}M${x} ${y + 9}V${y + 11.5}M${x - 11.5} ${y}H${x - 9}M${x + 9} ${y}H${x + 11.5}`, null, '#c2b8a3', 1.2)

  at(x, y, () => {
    // Red pointer tip (+x) and teal tail (-x)
    paint('M0 -3.2L10.5 0L0 3.2Z', red, ink, 1.1)
    paint('M0 -3.2L-10.5 0L0 3.2Z', teal, ink, 1.1)
    oval(0, 0, 2.3, 2.3, gold, ink, 1)
  }, angle)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + wooden lab table
  box(0, 0, 640, 332, 0, grad(0, 0, 0, 332, '#ddeae2', '#f2efe0'))
  box(0, 332, 640, 68, 0, '#eadcc3')
  paint('M0 332H640', null, '#d4c3a4', 2)

  // Framed wooden lab board resting on the table
  box(58, 36, 524, 290, 16, '#d9cbb2', ink, 3)
  box(70, 48, 500, 266, 10, paper, '#c6b79c', 2)
  // Support feet firmly on y=332
  box(106, 326, 38, 8, 3, '#b8a484', ink, 2.2)
  box(496, 326, 38, 8, 3, '#b8a484', ink, 2.2)

  const xN = 206, yN = 180
  const xS = 434, yS = 180

  // Animation timelines
  const switchU = ease(0.14, 0.26, p)
  const fieldOn = ease(0.18, 0.42, p)
  const linesU = ease(0.42, 0.70, p)

  // Expanding field activation ripples from both poles
  if (p > 0.16 && p < 0.54) {
    const rip = ease(0.16, 0.52, p)
    ctx.save()
    ctx.globalAlpha = (1 - rip) * 0.42
    oval(xN, yN, 26 + rip * 105, 26 + rip * 92, null, red, 2.2)
    oval(xS, yS, 26 + rip * 105, 26 + rip * 92, null, teal, 2.2)
    ctx.restore()
  }

  // Soft aura halos around active poles
  if (fieldOn > 0.01) {
    ctx.save()
    ctx.globalAlpha = fieldOn * 0.22
    oval(xN, yN, 48, 48, red)
    oval(xS, yS, 48, 48, teal)
    ctx.restore()
  }

  // Curved dipole field lines (emerging smoothly after needles start aligning)
  if (linesU > 0.01) {
    ctx.save()
    ctx.globalAlpha = linesU * 0.85
    const arcs = [-108, -56, 0, 56, 108]
    for (let i = 0; i < arcs.length; i++) {
      const cy = 180 + arcs[i]
      const strong = Math.abs(arcs[i]) <= 56
      ctx.beginPath()
      ctx.moveTo(xN + 22, yN)
      ctx.quadraticCurveTo(320, cy, xS - 22, yS)
      ctx.strokeStyle = strong ? '#3b7e74' : '#7ea29a'
      ctx.lineWidth = strong ? 2.4 : 1.7
      ctx.stroke()

      // Midpoint direction arrow pointing from Red pole (left) to Teal pole (right)
      const midY = 0.25 * yN + 0.5 * cy + 0.25 * yS
      drawArrowHead(paint, 320, midY, 0, strong ? 6.5 : 5.2, strong ? teal : '#5f8b82')
    }

    // Subtle outer open field loops curving back toward the poles (clipped cleanly inside board)
    const outerCurves = [
      `M${xN - 12} ${yN - 18}C140 74, 240 58, 320 58C400 58, 500 74, ${xS + 12} ${yS - 18}`,
      `M${xN - 12} ${yN + 18}C140 286, 240 302, 320 302C400 302, 500 286, ${xS + 12} ${yS + 18}`,
    ]
    for (const d of outerCurves) {
      paint(d, null, '#8eb0a8', 1.6)
    }
    drawArrowHead(paint, 320, 58, 0, 5.2, '#5f8b82')
    drawArrowHead(paint, 320, 302, 0, 5.2, '#5f8b82')

    // Gentle deterministic flux beads gliding along the central 3 curves at p > 0.55
    if (p > 0.52) {
      const flowA = ease(0.52, 0.68, p)
      ctx.globalAlpha = flowA * 0.9
      const flowArcs = [-56, 0, 56]
      for (let i = 0; i < flowArcs.length; i++) {
        const u = (p * 1.6 + i * 0.31) % 1
        const omt = 1 - u
        const cy = 180 + flowArcs[i]
        const bx = omt * omt * (xN + 22) + 2 * omt * u * 320 + u * u * (xS - 22)
        const by = omt * omt * yN + 2 * omt * u * cy + u * u * yS
        oval(bx, by, 3.2, 3.2, gold, ink, 1)
      }
    }
    ctx.restore()
  }

  // Draw all 24 compass needles smoothly rotating into dipole tangents
  for (let i = 0; i < COMPASSES.length; i++) {
    const c = COMPASSES[i]
    const target = dipoleAngle(c.x, c.y, xN, yN, xS, yS)
    const diff = wrapAngle(target - c.a0)
    // Staggered radial wave from poles outward
    const dist = Math.min(Math.hypot(c.x - xN, c.y - yN), Math.hypot(c.x - xS, c.y - yS))
    const delay = (dist / 220) * 0.14
    const localU = ease(0.20 + delay, 0.56 + delay, p)
    const settleBounce = localU > 0.15 && localU < 0.99 ? Math.sin(localU * Math.PI * 3) * (1 - localU) * 0.16 : 0
    const ang = c.a0 + diff * localU + settleBounce
    drawCompass(ctx, b, c.x, c.y, ang, fieldOn)
  }

  // Left Red Magnetic Pole (cylindrical puck, no letters)
  oval(xN + 2, yN + 5, 28, 28, '#7a352233')
  oval(xN, yN, 27, 27, fieldOn > 0.1 ? grad(xN - 18, yN - 18, xN + 20, yN + 20, '#df6b4a', red) : '#c9b7aa', ink, 3)
  oval(xN - 7, yN - 7, 7, 5, '#ffffff44')
  // Pure geometric outward cross/plus-like radiating dot rings (no text)
  oval(xN, yN, 7, 7, paper, ink, 2)

  // Right Teal Magnetic Pole (cylindrical puck, no letters)
  oval(xS + 2, yS + 5, 28, 28, '#1f4d4733')
  oval(xS, yS, 27, 27, fieldOn > 0.1 ? grad(xS - 18, yS - 18, xS + 20, yS + 20, '#52aba0', teal) : '#b5c2be', ink, 3)
  oval(xS - 7, yS - 7, 7, 5, '#ffffff44')
  oval(xS, yS, 7, 7, paper, ink, 2)

  // Mechanical power toggle switch mounted on the bottom table bezel
  box(266, 344, 108, 36, 18, '#d9cbb2', ink, 2.6)
  box(276, 352, 62, 20, 10, switchU > 0.5 ? '#c8e4dd' : '#c7bda8', ink, 2)
  const knobX = 286 + switchU * 42
  oval(knobX, 362, 11, 11, switchU > 0.5 ? gold : paper, ink, 2.4)
  // Indicator lamp next to switch
  oval(356, 362, 8, 8, switchU > 0.5 ? gold : '#a89f8d', ink, 2)
  if (switchU > 0.5) {
    oval(354, 360, 2.6, 2.6, '#fff8d6')
  }
}
