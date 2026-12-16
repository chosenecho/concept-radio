import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '跷跷板左侧压着一块稳定的配重块，上方漏斗依次落下六颗完全同样大小的圆球。前五颗落下时跷跷板几乎纹丝不动，直到最后同样大小的第六颗落下，瞬间突破临界点，整块木板向右剧烈倾覆，所有圆球顺势翻滚散落。'
export const beats = [[0, 0], [2, .25], [4, .56], [6, .78]]

// 6 IDENTICAL balls drop at evenly spaced progress moments.
// Balls 0..4 (first 5) cause only tiny micro-tremors; Ball 5 (6th, identical size!) tips the system!
const DROP_START = [0.05, 0.15, 0.25, 0.35, 0.45, 0.56]
const DROP_LAND  = [0.13, 0.23, 0.33, 0.43, 0.53, 0.65]
const BALL_R = 13

// Resting slots inside the right tray (local coordinates relative to board pivot)
const TRAY_SLOTS = [
  [124, -18],
  [152, -18],
  [180, -18],
  [138, -41],
  [166, -41],
  [152, -64], // 6th identical ball lands on top of the neat pile and triggers collapse!
]

// Board angle in radians: ~0 (level, resting on left stopper) until p=0.65,
// then sudden phase-change collapse to +0.44 rad (~25 deg) rightward!
function boardAngleAt(p) {
  // Subtle damped tremor each time one of the first 5 balls lands
  let tremor = 0
  for (let i = 0; i < 5; i++) {
    const dt = p - DROP_LAND[i]
    if (dt >= 0 && dt < 0.08) {
      tremor += Math.sin((dt / 0.08) * Math.PI) * (0.014 + i * 0.005)
    }
  }
  // Tipping collapse starts right when the 6th identical ball touches down (p = 0.65)
  const tipU = ease(0.65, 0.84, p)
  // Accelerating snap-over curve
  const collapse = Math.pow(tipU, 1.35) * 0.44
  return tremor + collapse
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  const pivotX = 310
  const pivotY = 264
  const ang = boardAngleAt(p)
  const tipU = ease(0.65, 0.84, p)
  const spilled = ease(0.67, 0.96, p)

  // --- Horizontal Equilibrium Reference Line (proves how flat & still the board was before tipping!) ---
  ctx.save()
  ctx.setLineDash([7, 5])
  paint(`M74 ${pivotY}H566`, null, '#94a7a1', 2.2)
  ctx.setLineDash([])
  ctx.restore()

  // --- Overhead Hopper / Funnel on Right (dispensing identical balls one by one) ---
  const hopperX = pivotX + 152
  paint(`M${hopperX - 34} 22H${hopperX + 34}L${hopperX + 18} 68H${hopperX - 18}Z`, '#90a6a1', ink, 2.6)
  box(hopperX - 18, 66, 36, 12, 3, '#6d8782', ink, 2.2)
  // Peek of next identical ball waiting inside hopper if not all dropped yet
  if (p < DROP_START[5]) {
    oval(hopperX, 34, BALL_R, BALL_R, gold, ink, 2.2)
  }

  // --- Left Stopper Block on Tabletop (holds left end level before tipping) ---
  box(106, pivotY + 8, 36, 352 - (pivotY + 8), [6, 6, 0, 0], '#cbb899', ink, 2.2)

  // --- Fulcrum Triangle ---
  paint(`M${pivotX} ${pivotY + 2}L${pivotX - 34} 352H${pivotX + 34}Z`, ink, ink, 2.8)
  paint(`M${pivotX} ${pivotY + 14}L${pivotX - 20} 346H${pivotX + 20}Z`, '#2f5953')

  // --- Critical Tipping Flash / Tension Ripples at Pivot (at tipping moment p >= 0.65) ---
  if (p >= 0.64) {
    const burst = ease(0.64, 0.72, p) * (1 - ease(0.86, 1.0, p) * 0.45)
    ctx.save()
    ctx.globalAlpha = burst
    // Crisp radial tension arcs around pivot
    const r1 = 22 + ease(0.64, 0.80, p) * 18
    oval(pivotX, pivotY, r1, r1, null, red, 3.4)
    // Action burst rays above pivot
    for (let i = -2; i <= 2; i++) {
      const ra = -Math.PI / 2 + i * 0.42
      const x1 = pivotX + Math.cos(ra) * 20
      const y1 = pivotY + Math.sin(ra) * 20
      const x2 = pivotX + Math.cos(ra) * (34 + ease(0.64, 0.78, p) * 12)
      const y2 = pivotY + Math.sin(ra) * (34 + ease(0.64, 0.78, p) * 12)
      paint(`M${x1} ${y1}L${x2} ${y2}`, null, red, 3)
    }
    ctx.restore()
  }

  // --- Tilting Seesaw Plank + Left Counterweight + Right Tray Lip ---
  at(pivotX, pivotY, () => {
    // Sturdy wooden plank spanning [-216, +216]
    box(-216, -8, 432, 16, 6, '#d9a462', ink, 2.8)
    // Wood grain highlight
    paint('M-202 -2H202', null, '#f3d2a2', 2.4)

    // Left heavy counterweight block (lifts dramatically into the air when tipped!)
    box(-198, -70, 74, 62, 8, teal, ink, 2.8)
    // Recessed heavy-block bevel
    box(-186, -58, 50, 38, 4, '#277066', '#56a69b', 1.8)

    // Right shallow retaining rim (left inner wall only, open on far right so balls spill out!)
    box(100, -24, 10, 16, 3, '#8b6844', ink, 2)
  }, ang)

  // Pivot pin cap
  oval(pivotX, pivotY, 8, 8, paper, ink, 2.4)

  // --- All 6 IDENTICAL Balls (Falling -> Resting on Tray -> Spilling & Rolling Off!) ---
  for (let i = 0; i < 6; i++) {
    if (p < DROP_START[i]) continue

    const [slotX, slotY] = TRAY_SLOTS[i]
    // World coordinates of this ball's tray slot at current board angle
    const cosA = Math.cos(ang)
    const sinA = Math.sin(ang)
    const worldSlotX = pivotX + slotX * cosA - slotY * sinA
    const worldSlotY = pivotY + slotX * sinA + slotY * cosA

    let bx = worldSlotX
    let by = worldSlotY
    let isLast = i === 5

    if (p < DROP_LAND[i]) {
      // Falling smoothly with gravity acceleration from hopper nozzle (hopperX, 78) to slot
      const f = (p - DROP_START[i]) / (DROP_LAND[i] - DROP_START[i])
      const grav = f * f
      bx = hopperX + (worldSlotX - hopperX) * f
      by = 78 + (worldSlotY - 78) * grav
    } else if (spilled > 0.001) {
      // Once board tips past critical point, all 6 balls slide & tumble off the tilted plank to the right!
      // Stagger slightly so they cascade naturally like a real avalanche
      const delay = (5 - i) * 0.05
      const s = Math.max(0, Math.min(1, (spilled - delay) / (1 - delay)))
      const slideDist = Math.pow(s, 1.35) * (105 + (i % 3) * 32)
      const tumbleY = Math.pow(s, 1.8) * (76 + (i % 2) * 18)
      bx = worldSlotX + Math.cos(ang) * slideDist
      by = Math.min(352 - BALL_R, worldSlotY + Math.sin(ang) * slideDist + tumbleY)
    }

    // Draw ball (ALL 6 HAVE IDENTICAL RADIUS = BALL_R = 13!)
    // Subtle crimson outline glow ONLY on impact of 6th ball to draw the eye without making it bigger!
    if (isLast && p >= 0.63 && p <= 0.86) {
      ctx.save()
      ctx.globalAlpha = ease(0.63, 0.68, p) * (1 - ease(0.80, 0.86, p))
      oval(bx, by, BALL_R + 6, BALL_R + 6, null, red, 3)
      ctx.restore()
    }

    oval(bx, by, BALL_R, BALL_R, gold, ink, 2.4)
    // Specular dot so every ball looks crisp & solid
    oval(bx - 4, by - 4, 3.6, 3.6, '#fff6d6')
  }

  // --- Curved Collapse Motion Arc on Right End (shows violent downward sweep at p=0.78!) ---
  if (tipU > 0.08) {
    ctx.save()
    ctx.globalAlpha = ease(0.66, 0.74, p) * 0.85
    ctx.strokeStyle = red
    ctx.lineWidth = 3.2
    ctx.beginPath()
    ctx.arc(pivotX, pivotY, 232, -0.02, ang)
    ctx.stroke()
    // Arrowhead at leading end of sweep arc
    const ex = pivotX + Math.cos(ang) * 232
    const ey = pivotY + Math.sin(ang) * 232
    paint(`M${ex - 9} ${ey - 9}L${ex} ${ey}L${ex + 9} ${ey - 8}`, null, red, 3.2)
    ctx.restore()
  }
}
