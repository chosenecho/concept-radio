import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '一颗小雪球从雪坡顶端滚下，沿途不断粘起坡面新雪并在身后留出越来越宽的雪沟。雪球每滚一圈体积就增大一截、滚动越来越快，从比小树还小一路暴涨为冲向坡底的巨型雪球。'
export const beats = [[0, 0], [2, .26], [4, .56], [6, .78]]

// Slope geometry from top-left to bottom-right (meets ground cleanly before right-side reference trees)
const SX0 = 42, SY0 = 96
const SX1 = 548, SY1 = 352
const SLOPE_DX = SX1 - SX0
const SLOPE_DY = SY1 - SY0
const SLOPE_LEN = Math.hypot(SLOPE_DX, SLOPE_DY)
const SLOPE_ANG = Math.atan2(SLOPE_DY, SLOPE_DX)
const NX = SLOPE_DY / SLOPE_LEN   // outward normal pointing up-right from slope
const NY = -SLOPE_DX / SLOPE_LEN

function stateAt(u) {
  // Nonlinear runaway acceleration & exponential-like radius growth
  const distFrac = 0.04 + 0.84 * (0.16 * u + 0.84 * Math.pow(u, 1.95))
  const r = 12 + 56 * (0.12 * u + 0.88 * Math.pow(u, 1.80))
  const px = SX0 + SLOPE_DX * distFrac
  const py = SY0 + SLOPE_DY * distFrac
  const cx = px + NX * r
  const cy = py + NY * r
  // Monotonic roll angle
  const angle = distFrac * 18.5
  return { distFrac, r, px, py, cx, cy, angle }
}

function drawPineTree(ctx, b, x, y, scale) {
  const { paint, box, at } = b
  at(x, y, () => {
    // Trunk sits strictly on y = 0 (ground line) and never penetrates below it
    box(-4, -14, 8, 14, 1.5, '#8d6c4d', ink, 1.8)
    paint('M0 -54L-18 -26H18Z', '#4d8f85', ink, 2)
    paint('M0 -40L-22 -12H22Z', '#3b7c72', ink, 2)
    // Little snow cap on tree
    paint('M0 -54L-7 -43Q0 -40 7 -43Z', paper)
  }, 0, scale)
}

function drawSnowball(ctx, b, cx, cy, r, angle) {
  const { oval, paint, at } = b
  at(cx, cy, () => {
    // Base snow sphere with subtle warm-cool shading
    oval(0, 0, r, r, '#fffdf7', ink, 2.8)
    // Inner snow crescent shadow (fixed relative to world light? Keep inside rotated or subtle)
    ctx.save()
    ctx.beginPath()
    ctx.arc(0, 0, Math.max(1, r - 1.5), 0, Math.PI * 2)
    ctx.clip()
    oval(-r * 0.18, -r * 0.22, r * 0.95, r * 0.95, '#ffffff')
    oval(r * 0.35, r * 0.35, r * 0.85, r * 0.85, '#dce9e488')
    ctx.restore()

    // Rotating spiral snow layers & embedded pebbles so spin speed is unmistakable
    ctx.save()
    ctx.rotate(angle)
    ctx.strokeStyle = '#9bb5ae'
    ctx.lineWidth = Math.max(1.6, r * 0.048)
    ctx.beginPath()
    const turns = 2.1
    const steps = 32
    for (let i = 0; i <= steps; i++) {
      const f = i / steps
      const a = f * Math.PI * 2 * turns
      const rad = f * r * 0.78
      const x = Math.cos(a) * rad
      const y = Math.sin(a) * rad
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    // A few embedded twigs/pebbles rotating with the snowball
    const specks = [
      [0.45, 0.2, 0.11, gold],
      [-0.38, 0.42, 0.09, teal],
      [0.12, -0.56, 0.10, red],
      [-0.52, -0.24, 0.08, '#7d928d'],
    ]
    specks.forEach(([fx, fy, fr, col]) => {
      oval(fx * r, fy * r, Math.max(2, fr * r), Math.max(2, fr * r), col, ink, 1.2)
    })
    ctx.restore()

    // Re-stroke crisp outer rim
    oval(0, 0, r, r, null, ink, 2.8)
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper sky & ground
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  // Distant soft hills for depth
  paint('M0 352V244Q130 198 280 250T640 230V352Z', '#d6e3da')

  // --- Main Hillside Body ---
  paint(
    `M0 96L${SX0} ${SY0}L${SX1} ${SY1}H0Z`,
    grad(0, 100, 0, 352, '#d8cfb8', '#cbbda0'),
    ink,
    2.6
  )

  // Thick fresh snow blanket lying on the slope (gets scooped up behind the snowball!)
  const u = Math.max(0, Math.min(1, p))
  const cur = stateAt(u)

  // Remaining unrolled snow ahead of snowball
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(cur.px, cur.py)
  ctx.lineTo(SX1, SY1)
  ctx.lineTo(SX1 + NX * 10, SY1 + NY * 10)
  ctx.lineTo(cur.px + NX * 10, cur.py + NY * 10)
  ctx.closePath()
  ctx.fillStyle = '#fffdf6'
  ctx.fill()
  ctx.strokeStyle = '#9bb5ae'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.restore()

  // Scale reference pine trees standing cleanly on flat ground (y = 352) to the right of the slope foot,
  // rendered ABOVE the snow layer so they are never clipped or sliced by the slope!
  drawPineTree(ctx, b, 574, 352, 0.68)
  drawPineTree(ctx, b, 608, 352, 0.94)

  // Scooped snow furrow behind the snowball — gets progressively deeper & bolder as ball grows!
  const startS = stateAt(0)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(startS.px, startS.py)
  ctx.lineTo(cur.px, cur.py)
  const depth = 4 + (cur.r - 12) * 0.24
  ctx.lineTo(cur.px - NX * depth, cur.py - NY * depth)
  ctx.lineTo(startS.px - NX * 2, startS.py - NY * 2)
  ctx.closePath()
  ctx.fillStyle = '#b9ab8d'
  ctx.fill()
  ctx.restore()

  // --- Dashed Ghost Silhouettes at Earlier Milestones (makes exponential growth unmistakable even at p=0.78!) ---
  const ghosts = [0.0, 0.34, 0.56]
  ghosts.forEach((gu, idx) => {
    if (u <= gu + 0.08) return
    const gs = stateAt(gu)
    const alpha = ease(gu + 0.08, gu + 0.16, u) * (idx === 0 ? 0.8 : 0.55)
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.setLineDash([5, 4])
    oval(gs.cx, gs.cy, gs.r, gs.r, '#fffae955', idx === 0 ? teal : '#6d8a84', 2.2)
    ctx.setLineDash([])
    ctx.restore()
  })

  // --- Speed & Snow-Scoop Action Lines behind/under the growing ball ---
  if (u > 0.20) {
    const speedIntensity = ease(.20, .85, u)
    ctx.save()
    ctx.globalAlpha = speedIntensity * 0.85
    const lines = 3
    for (let i = 0; i < lines; i++) {
      const back = cur.r + 14 + i * 16
      const len = 18 + speedIntensity * 46 - i * 8
      const lift = (i - 1) * (cur.r * 0.42)
      const lx1 = cur.cx - Math.cos(SLOPE_ANG) * back + NX * lift
      const ly1 = cur.cy - Math.sin(SLOPE_ANG) * back + NY * lift
      const lx2 = lx1 - Math.cos(SLOPE_ANG) * len
      const ly2 = ly1 - Math.sin(SLOPE_ANG) * len
      paint(`M${lx1} ${ly1}L${lx2} ${ly2}`, null, red, 2.4 + speedIntensity * 1.4)
    }
    ctx.restore()
  }

  // --- Snowflakes / Powder Spray kicked up as it scoops snow ---
  const sprayCount = 6
  for (let i = 0; i < sprayCount; i++) {
    const phase = (u * 7.5 + i * 0.19) % 1
    const spread = (i - 2.5) * 0.22
    const sprayR = (2.2 + (cur.r / 68) * 4.5) * (1 - phase * 0.5)
    const sx = cur.px - Math.cos(SLOPE_ANG + spread) * (8 + phase * (16 + cur.r * 0.9)) + NX * (6 + phase * (18 + cur.r * 0.4))
    const sy = cur.py - Math.sin(SLOPE_ANG + spread) * (8 + phase * (16 + cur.r * 0.9)) + NY * (6 + phase * (18 + cur.r * 0.4))
    ctx.save()
    ctx.globalAlpha = Math.sin(phase * Math.PI) * (0.35 + 0.65 * ease(.15, .65, u))
    oval(sx, sy, sprayR, sprayR, '#ffffff', '#8ba6a0', 1.2)
    ctx.restore()
  }

  // --- Soft Ground Contact Shadow ---
  ctx.save()
  ctx.translate(cur.px, cur.py)
  ctx.rotate(SLOPE_ANG)
  oval(0, 2, cur.r * 0.82, Math.max(4, cur.r * 0.16), '#203f3b30')
  ctx.restore()

  // --- Hero Snowball ---
  drawSnowball(ctx, b, cur.cx, cur.cy, cur.r, cur.angle)

  // --- Small Self-Reinforcing Loop Emblem (Top-Right Sky, zero text, grows & pulses with ball) ---
  const loopX = 528, loopY = 92
  const loopR = 24 + ease(.1, .85, u) * 16
  ctx.save()
  ctx.strokeStyle = red
  ctx.lineWidth = 3 + ease(.2, .85, u) * 2
  ctx.beginPath()
  ctx.arc(loopX, loopY, loopR, -Math.PI * 0.78, Math.PI * 0.85)
  ctx.stroke()
  // Arrowhead on circular feedback loop
  const headA = Math.PI * 0.85
  const hx = loopX + Math.cos(headA) * loopR
  const hy = loopY + Math.sin(headA) * loopR
  paint(`M${hx - 6} ${hy - 7}L${hx} ${hy}L${hx + 8} ${hy - 4}`, null, red, 3.2)
  // Expanding inner concentric pulse dot
  oval(loopX, loopY, 6 + ease(0, 1, u) * 10, 6 + ease(0, 1, u) * 10, gold, ink, 2)
  ctx.restore()
}
