import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '行驶的地铁车厢内乘客原本直立、吊环垂直；列车突然刹车，车轮红光减速、鞋底随地板停稳，乘客上半身与吊环仍按原速度向前倾；下方并排对照站台视角与车厢视角，说明惯性与视在惯性力的区别。'
export const beats = [[0, 0], [2, .28], [5, .58], [7, .78]]

function drawArrow(paint, x1, y1, x2, y2, color, width = 3.2, head = 9) {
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

  // Phases:
  // 0.00 - 0.28: uniform cruise to the right
  // 0.28 - 0.62: sudden braking, upper body & straps lean forward
  // 0.62 - 1.00: steady crisp comparison frame (100% solid at p = 0.78)
  const brake = ease(0.28, 0.58, p)
  const settle = ease(0.58, 0.72, p)

  // Smooth deterministic ground scroll (fast during cruise, slows to halt during brake)
  const cruiseT = Math.min(p, 0.28)
  const decelT = Math.max(0, Math.min(p, 0.62) - 0.28) / 0.34
  const scrollDist = cruiseT * 320 + (decelT - 0.5 * decelT * decelT) * 108

  // Railway track bed resting solidly above tabletop y = 326
  box(24, 304, 592, 16, 4, '#c7b89c', ink, 2)
  for (let i = 0; i < 15; i++) {
    const sx = 34 + ((i * 42 - (scrollDist % 42) + 42) % 588)
    if (sx < 596) {
      box(sx, 307, 18, 10, 2, '#9e8d72', ink, 1.4)
    }
  }
  paint('M24 303H616', null, '#6b6257', 3.5)

  // Subway car geometry (strictly inside safe area x: 74..566, y: 42..292)
  const carX = 76
  const carY = 44
  const carW = 488
  const carH = 236
  const floorY = carY + carH - 18 // 262

  // Undercarriage & wheels resting on rail y = 303
  box(carX + 26, carY + carH - 4, carW - 52, 14, 4, '#5c5347', ink, 2.2)
  const wheelXs = [148, 206, 434, 492]
  const wheelAngle = scrollDist * 0.075
  for (const wx of wheelXs) {
    oval(wx, 290, 13, 13, '#7a7062', ink, 2.4)
    oval(wx, 290, 5, 5, '#d4c8b4', ink, 1.6)
    const sx = Math.cos(wheelAngle) * 9
    const sy = Math.sin(wheelAngle) * 9
    paint(`M${(wx - sx).toFixed(1)} ${(290 - sy).toFixed(1)}L${(wx + sx).toFixed(1)} ${(290 + sy).toFixed(1)}`, null, ink, 2)

    // Red brake shoe clamping on wheel during & after braking
    if (brake > 0.05) {
      ctx.save()
      ctx.globalAlpha = Math.min(1, brake * 1.4)
      box(wx - 17, 283, 6, 14, 2, red, ink, 1.6)
      // Friction spark arcs near rail contact
      paint(`M${wx - 14} 301L${wx - 22} 296M${wx - 12} 302L${wx - 19} 302`, null, red, 2.2)
      ctx.restore()
    }
  }

  // Car body outer shell
  box(carX, carY, carW, carH, 16, paper, ink, 3.2)
  // Upper accent stripe & floor deck
  box(carX + 3, carY + 3, carW - 6, 20, 12, '#3a6e67', null)
  box(carX + 3, floorY, carW - 6, 15, 6, '#b8a990', ink, 2)

  // Large subway windows with passing station pillars (clip strictly inside windows)
  const winY = carY + 46
  const winH = 114
  const windows = [
    { x: carX + 24, w: 132 },
    { x: carX + 178, w: 132 },
    { x: carX + 332, w: 132 },
  ]
  for (const win of windows) {
    ctx.save()
    const wPath = new Path2D()
    wPath.roundRect(win.x, winY, win.w, winH, 10)
    ctx.fillStyle = '#d3e5df'
    ctx.fill(wPath)
    ctx.clip(wPath)

    // Distant station wall band
    box(win.x, winY + 76, win.w, 40, 0, '#e3d9c3')
    paint(`M${win.x} ${winY + 76}H${win.x + win.w}`, null, '#b8aa90', 2)

    // Passing station pillars (move left relative to car; halt cleanly as car brakes)
    const period = 110
    const offset = scrollDist % period
    for (let k = -1; k < 3; k++) {
      const px = win.x + k * period - offset + 40
      box(px, winY - 4, 18, winH + 8, 2, '#9eb5ad', '#627d75', 1.8)
      box(px + 3, winY + 26, 12, 18, 2, '#efae3966')
    }
    ctx.restore()
    box(win.x, winY, win.w, winH, 10, null, ink, 2.4)
  }

  // Overhead grab rail
  const railY = carY + 34
  paint(`M${carX + 18} ${railY}H${carX + carW - 18}`, null, '#5c5347', 4)

  // Hanging hand straps (swing forward to the right on braking due to inertia)
  const leanAngle = brake * 0.44 - settle * 0.04 // ~23 deg forward tilt at p = 0.78
  const strapXs = [156, 224, 426, 492]
  for (const sx of strapXs) {
    at(sx, railY, () => {
      paint('M0 0V28', null, ink, 2.6)
      oval(0, 38, 9, 10, null, gold, 3.6)
      oval(0, 38, 9, 10, null, ink, 1.6)
    }, -leanAngle) // negative canvas angle swings bottom to the RIGHT (+x)
  }

  // Standing passenger anchored at floorY = 262 (feet firmly planted, no sliding)
  const footX = 314
  const footY = floorY
  const bodyTilt = brake * 0.34 - settle * 0.02 // ~18.5 deg forward lean at p = 0.78

  // Subtle vertical reference line showing upright posture before braking
  ctx.save()
  ctx.setLineDash([4, 4])
  paint(`M${footX} ${footY - 12}V${footY - 148}`, null, '#203f3b40', 1.8)
  ctx.restore()

  // Shoes planted firmly on the car floor (decelerating with the floor)
  box(footX - 18, footY - 9, 20, 9, 4, ink)
  box(footX + 4, footY - 9, 20, 9, 4, ink)

  // Passenger body pivoting smoothly around ankles (footX, footY - 8)
  at(footX, footY - 8, () => {
    // Legs
    paint('M-7 0L-5 -54M11 0L7 -54', null, ink, 8.5)
    // Torso coat
    const torso = new Path2D()
    torso.roundRect(-16, -108, 34, 58, 12)
    paint(torso, teal, ink, 2.8)
    // Coat lapel highlight
    paint('M1 -104V-54', null, '#203f3b66', 2)
    // Arms (one raised near strap, one forward for balance)
    paint('M-10 -96L-24 -68L-16 -52', null, ink, 6.5)
    paint('M12 -96L30 -82L42 -92', null, ink, 6.5)
    oval(43, -93, 5, 5, '#f2cfa7', ink, 1.8)
    // Head
    oval(1, -126, 15, 16, '#f2cfa7', ink, 2.6)
    // Hair cap
    const hair = new Path2D()
    hair.arc(1, -129, 15, Math.PI * 1.05, Math.PI * 1.98)
    paint(hair, ink, ink, 2)
  }, bodyTilt)

  // Force & Inertia cues inside car:
  // 1) During cruise: steady teal velocity arrow above car roof
  const cruiseCueA = 1 - ease(0.26, 0.36, p)
  if (cruiseCueA > 0.01) {
    ctx.save()
    ctx.globalAlpha = cruiseCueA
    drawArrow(paint, 260, 26, 380, 26, teal, 3.6, 10)
    ctx.restore()
  }

  // 2) Braking cues (100% solid by p = 0.58, stays solid at p = 0.78):
  const cueA = ease(0.32, 0.54, p)
  if (cueA > 0.01) {
    ctx.save()
    ctx.globalAlpha = cueA
    // Red backward braking force at floor/shoes (shoes decelerate with floor)
    drawArrow(paint, footX - 24, footY - 4, footX - 88, footY - 4, red, 3.6, 9)
    // Teal forward inertia continuation arrow strictly outside rotated head contour (>= 10px clearance)
    const headWorldX = footX + Math.cos(bodyTilt) + 126 * Math.sin(bodyTilt)
    const headWorldY = (footY - 8) + Math.sin(bodyTilt) - 126 * Math.cos(bodyTilt)
    const arrowStartX = headWorldX + 26
    drawArrow(paint, arrowStartX, headWorldY, arrowStartX + 74, headWorldY, teal, 3.8, 10)
    // Braking deceleration cue above car (leftward red)
    drawArrow(paint, 372, 26, 276, 26, red, 3.6, 10)
    ctx.restore()
  }

  // ================= TABLETOP BOTTOM: TWO REFERENCE FRAMES COMPARISON =================
  // Left frame card (Station / Ground frame): car slows (red <-), person continues (teal ->)
  const cardA = ease(0.50, 0.68, p)
  if (cardA > 0.01) {
    ctx.save()
    ctx.globalAlpha = cardA

    // Left Card: Ground / Platform Observer Frame (x: 42..304, y: 336..390)
    box(42, 336, 262, 54, 10, paper, ink, 2.2)
    // Fixed platform pillar icon on far left
    box(58, 344, 10, 38, 2, '#7d9990', ink, 1.8)
    paint('M52 382H74', null, ink, 2.2)
    // Mini car slowing down + mini person leaning right
    box(92, 366, 86, 14, 4, '#c7b89c', ink, 1.8)
    drawArrow(paint, 148, 373, 104, 373, red, 2.6, 6.5)
    // Mini upright->forward inertia arrow at top
    oval(142, 349, 5.5, 5.5, teal, ink, 1.6)
    paint('M140 355L136 366', null, ink, 2.6)
    drawArrow(paint, 152, 350, 212, 350, teal, 3, 7.5)
    // Ground observer eye icon
    oval(266, 363, 14, 9, '#ddeae2', ink, 2)
    oval(266, 363, 4.5, 4.5, ink)

    // Divider vs-dot
    oval(320, 363, 4, 4, '#8c7e6c')

    // Right Card: Decelerating Car Frame (x: 336..598, y: 336..390)
    box(336, 336, 262, 54, 10, '#fff4dc', ink, 2.2)
    // Fixed car grab pole (stationary in car frame)
    paint('M360 343V383', null, '#5c5347', 3.5)
    box(350, 376, 20, 6, 2, '#8c7e6c', ink, 1.5)
    // Passenger leaning right with dashed golden "apparent inertial force" arrow
    oval(438, 350, 5.5, 5.5, teal, ink, 1.6)
    paint('M435 356L425 380', null, ink, 2.8)
    ctx.save()
    ctx.setLineDash([5, 4])
    paint('M450 356H516', null, gold, 3.4)
    ctx.restore()
    paint('M509 350L518 356L509 362', null, gold, 3.2)
    // Ghostly empty push-origin ring (no real pusher behind)
    ctx.save()
    ctx.setLineDash([3, 3])
    oval(396, 358, 10, 10, null, red, 2)
    ctx.restore()
    paint('M391 353L401 363M401 353L391 363', null, red, 2.2)
    // Inside observer eye icon
    oval(562, 363, 14, 9, '#f7e5be', ink, 2)
    oval(562, 363, 4.5, 4.5, ink)

    ctx.restore()
  }
}
