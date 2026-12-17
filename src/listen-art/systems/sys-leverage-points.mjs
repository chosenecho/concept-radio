import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '一块巨石压在翘板左端。先在靠近支点处使劲向下推，巨石纹丝不动；再把施力点移到长臂末端轻轻一按，巨石立刻被轻松撬起悬在半空。'
export const beats = [[0, 0], [2, .28], [4, .56], [6, .78]]

function drawBoulder(ctx, b, cx, cy, angle) {
  const { paint } = b
  b.at(cx, cy, () => {
    // Heavy faceted stone silhouette
    paint(
      'M-46 18L-52 -8L-34 -34L-4 -42L32 -34L50 -10L46 18L24 30H-28Z',
      '#7d847e', ink, 3
    )
    // Top-left lighter rock facet
    paint('M-46 -6L-32 -30L-4 -38L10 -16L-20 -4Z', '#9fa69f')
    // Dark underside shadow facet
    paint('M-44 16L-18 6L24 12L44 16L24 28H-26Z', '#5c635d')
    // Subtle surface crack lines
    paint('M-16 -20L-4 -8L8 -14', null, ink, 1.8)
  }, angle)
}

function drawPressHand(ctx, b, x, y, strain, color) {
  const { paint, box } = b
  ctx.save()
  ctx.translate(x, y)
  // Forearm / sleeve above
  paint('M-16 -78L16 -78L13 -30L-13 -30Z', color, ink, 2.4)
  // Palm pressing downward onto plank
  paint(
    'M-18 -32H18Q24 -32 24 -22V-8Q24 0 14 0H-14Q-24 0 -24 -8V-22Q-24 -32 -18 -32Z',
    '#f4c7a3', ink, 2.5
  )
  // Finger knuckles
  box(-14, -9, 8, 7, 2, '#fae1cc', ink, 1.3)
  box(-4, -9, 8, 7, 2, '#fae1cc', ink, 1.3)
  box(6, -9, 8, 7, 2, '#fae1cc', ink, 1.3)
  // Strain lines if pushing hard
  if (strain > 0.1) {
    ctx.globalAlpha = strain
    paint('M-34 -28L-44 -34M-36 -16L-48 -16M34 -28L44 -34M36 -16L48 -16', null, red, 2.6)
  }
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & ground
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Fulcrum geometry: raised stone wedge so right plank tip stays cleanly above groundY=326 at max press
  const fx = 216
  const fy = 256
  const groundY = 326

  // Phase 1 (0.06..0.40): Push HARD near fulcrum (arm = +54px). Plank barely shudders!
  const hardPush = ease(0.10, 0.22, p) * (1 - ease(0.36, 0.44, p))
  const hardJitter = hardPush > 0.1 ? Math.sin(p * Math.PI * 48) * 0.012 * hardPush : 0

  // Phase 2 (0.44..0.78): Move push point to far right tip (arm = +298px), press gently -> boulder lifts!
  const moveHand = ease(0.44, 0.56, p)
  const lift = ease(0.58, 0.76, p)

  // Plank angle around fulcrum (negative = left end down, positive = left end lifted UP)
  // At endAng = 0.185, right tip bottom corner y = 256 + 324*sin(0.185) + 8*cos(0.185) = 323.5 <= 326 (never penetrates ground!)
  const startAng = -0.22
  const endAng = 0.185
  const plankAng = startAng + (endAng - startAng) * lift + hardJitter

  // Helper to get point on top of plank at signed distance d from fulcrum
  const plankPt = (d, offsetY = -8) => ({
    x: fx + Math.cos(plankAng) * d - Math.sin(plankAng) * offsetY,
    y: fy + Math.sin(plankAng) * d + Math.cos(plankAng) * offsetY,
  })

  // Ground shadow under boulder (shrinks & softens as boulder lifts into air!)
  const bPos = plankPt(-94, -38)
  const liftHeight = Math.max(0, Math.min(1, (240 - bPos.y) / 42))
  oval(bPos.x, groundY + 6, 56 * (1 - liftHeight * 0.35), 10 * (1 - liftHeight * 0.35), '#8c765833')

  // Ground shadow under fulcrum
  oval(fx, groundY + 6, 40, 8, '#8c765833')

  // Draw wooden lever plank rotated around (fx, fy): left=-124, right=+324 (width=448)
  b.at(fx, fy, () => {
    box(-124, -8, 448, 16, 5, grad(0, -8, 0, 8, '#d9ab6e', '#b98344'), ink, 2.8)
    // Subtle tick marks along the right lever arm showing distance from fulcrum
    for (let d = 54; d <= 298; d += 61) {
      paint(`M${d.toFixed(1)} -7V7`, null, '#7a522666', 2)
    }
    // Pivot pin
    oval(0, 0, 5.5, 5.5, paper, ink, 2)
  }, plankAng)

  // Draw sturdy triangular fulcrum wedge
  paint(
    `M${fx} ${fy + 4}L${fx - 34} ${groundY}H${fx + 34}Z`,
    grad(fx, fy, fx, groundY, '#496b67', '#2b4744'), ink, 3
  )
  oval(fx, fy + 4, 7, 7, gold, ink, 2.2)

  // Draw massive boulder resting on left end of plank
  drawBoulder(ctx, b, bPos.x, bPos.y, plankAng * 0.85)

  // Lift arc indicator on the left when boulder rises
  if (lift > 0.08) {
    ctx.save()
    ctx.globalAlpha = ease(0.08, 0.45, lift)
    paint('M46 254Q34 214 50 176', null, teal, 3.2)
    paint('M42 185L50 174L58 186', null, teal, 3.2)
    ctx.restore()
  }

  // Persistent faint red marker at the failed short-arm point (d = 54) once Phase 1 happened
  const shortPt = plankPt(54, -10)
  if (p > 0.14) {
    const fade = p < 0.44 ? 1 : 0.55
    ctx.save()
    ctx.globalAlpha = ease(0.14, 0.22, p) * fade
    // Small red X ring on plank where pushing hard failed
    oval(shortPt.x, shortPt.y - 10, 12, 12, '#fdf2ee', red, 2.2)
    paint(
      `M${(shortPt.x - 5).toFixed(1)} ${(shortPt.y - 15).toFixed(1)}L${(shortPt.x + 5).toFixed(1)} ${(shortPt.y - 5).toFixed(1)}M${(shortPt.x + 5).toFixed(1)} ${(shortPt.y - 15).toFixed(1)}L${(shortPt.x - 5).toFixed(1)} ${(shortPt.y - 5).toFixed(1)}`,
      null, red, 2.4
    )
    ctx.restore()
  }

  // Dotted teal path showing the shift of leverage point from short arm (54) -> far tip (298)
  if (moveHand > 0.02) {
    const farPt = plankPt(298, -26)
    const startTrail = plankPt(54, -26)
    const curX = startTrail.x + (farPt.x - startTrail.x) * moveHand
    const curY = startTrail.y + (farPt.y - startTrail.y) * moveHand - Math.sin(moveHand * Math.PI) * 32
    ctx.save()
    ctx.strokeStyle = teal
    ctx.lineWidth = 2.6
    ctx.setLineDash([6, 5])
    ctx.beginPath()
    ctx.moveTo(startTrail.x, startTrail.y - 14)
    ctx.quadraticCurveTo((startTrail.x + farPt.x) / 2, Math.min(startTrail.y, farPt.y) - 56, curX, curY - 14)
    ctx.stroke()
    ctx.restore()
  }

  // Heavy red effort arrows during Phase 1 (3 thick downward arrows = huge effort, zero movement!)
  if (hardPush > 0.05) {
    ctx.save()
    ctx.globalAlpha = hardPush
    const ax = shortPt.x
    const ay = shortPt.y - 98
    for (let i = -1; i <= 1; i++) {
      const ox = ax + i * 16
      paint(`M${ox.toFixed(1)} ${ay.toFixed(1)}V${(ay + 30).toFixed(1)}M${(ox - 5).toFixed(1)} ${(ay + 24).toFixed(1)}L${ox.toFixed(1)} ${(ay + 31).toFixed(1)}L${(ox + 5).toFixed(1)} ${(ay + 24).toFixed(1)}`, null, red, 3.2)
    }
    ctx.restore()
  }

  // Single slim gentle teal effort arrow during Phase 2 (tiny effort -> huge lift!)
  if (p >= 0.56) {
    const gentleA = ease(0.56, 0.64, p)
    const farPt = plankPt(298, -10)
    ctx.save()
    ctx.globalAlpha = gentleA
    const ax = farPt.x
    const ay = farPt.y - 106
    paint(`M${ax.toFixed(1)} ${ay.toFixed(1)}V${(ay + 22).toFixed(1)}M${(ax - 5).toFixed(1)} ${(ay + 16).toFixed(1)}L${ax.toFixed(1)} ${(ay + 23).toFixed(1)}L${(ax + 5).toFixed(1)} ${(ay + 16).toFixed(1)}`, null, teal, 2.8)
    ctx.restore()
  }

  // Draw the single hand: presses hard at short arm, glides to far tip, presses gently
  const handAlpha = ease(0.05, 0.11, p)
  if (handAlpha > 0.01) {
    const dHand = 54 + moveHand * (298 - 54)
    const pt = plankPt(dHand, -10)
    const hoverLift = Math.sin(moveHand * Math.PI) * 38
    const pressDown = p < 0.44 ? hardPush * 4 : ease(0.56, 0.64, p) * 3
    const handColor = p < 0.48 ? red : teal
    ctx.save()
    ctx.globalAlpha = handAlpha
    drawPressHand(ctx, b, pt.x, pt.y - hoverLift + pressDown, hardPush, handColor)
    ctx.restore()
  }
}
