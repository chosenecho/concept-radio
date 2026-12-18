import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '饮料装瓶流水线依次经过灌装、封口和最慢的贴标站。即使把左端灌装站提速加倍，半成品也只会在狭窄的贴标站前越堆越多，右端成品出口的产出节奏依然稀疏不变。'
export const beats = [[0, 0], [2, .26], [4, .56], [6, .78]]

function drawGear(ctx, b, cx, cy, r, teeth, angle, fill) {
  const { paint, oval } = b
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(angle)
  let d = ''
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i * Math.PI) / teeth
    const rad = i % 2 === 0 ? r : r * 0.74
    const x = Math.cos(a) * rad
    const y = Math.sin(a) * rad
    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1)
  }
  d += 'Z'
  paint(d, fill, ink, 2)
  oval(0, 0, r * 0.3, r * 0.3, paper, ink, 1.8)
  ctx.restore()
}

function drawBottle(ctx, b, x, y, { filled = false, capped = false, labeled = false, tilt = 0 } = {}) {
  const { paint, box } = b
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)
  // Bottle body (origin at bottom center)
  const bodyPath = 'M-10 0L-10 -24Q-10 -31 -5 -35L-5 -44L5 -44L5 -35Q10 -31 10 -24L10 0Z'
  paint(bodyPath, '#f7fbfa', ink, 2.2)
  // Liquid inside
  if (filled) {
    paint('M-8 -2L-8 -23Q-8 -27 -4 -29L4 -29Q8 -27 8 -23L8 -2Z', teal)
    box(-6, -24, 3, 18, 1.5, '#6bb5aa')
  }
  // Bottle outline re-stroked crisp on top
  paint(bodyPath, null, ink, 2.2)
  // Cap
  if (capped) {
    box(-6.5, -49, 13, 6.5, 2, gold, ink, 2)
  }
  // Label band
  if (labeled) {
    box(-9.5, -19, 19, 11, 2, paper, ink, 1.8)
    paint('M-6 -13.5H6', null, red, 2.4)
  }
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall & factory floor
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Phases
  const boostU = ease(.28, .44, p)      // Station 1 speeds up
  const jamU = ease(.36, .70, p)        // Bottles pile up before Station 3
  const alertU = ease(.62, .74, p)      // Solid bottleneck indicators by p=0.74

  // Conveyor belt support legs & base
  const beltY = 278
  box(58, beltY + 18, 14, 48, 3, '#97a6a1', ink, 2.4)
  box(296, beltY + 18, 14, 48, 3, '#97a6a1', ink, 2.4)
  box(568, beltY + 18, 14, 48, 3, '#97a6a1', ink, 2.4)
  oval(320, 336, 286, 10, '#8c76582a')

  // Conveyor belt body
  box(32, beltY, 576, 24, 12, '#4c6864', ink, 2.8)
  box(40, beltY + 4, 560, 6, 3, '#678580')

  // Belt rollers (deterministic rotation)
  const rollAngle = p * Math.PI * 8
  for (let i = 0; i < 9; i++) {
    const rx = 54 + i * 66
    oval(rx, beltY + 12, 6.5, 6.5, '#d9cbb2', ink, 1.8)
    const dx = Math.cos(rollAngle) * 3.5
    const dy = Math.sin(rollAngle) * 3.5
    paint(`M${(rx - dx).toFixed(1)} ${(beltY + 12 - dy).toFixed(1)}L${(rx + dx).toFixed(1)} ${(beltY + 12 + dy).toFixed(1)}`, null, ink, 1.6)
  }

  // Overhead support rail connecting the 3 stations
  box(66, 56, 424, 12, 5, '#6b8580', ink, 2.6)
  box(66, 56, 12, 222, 4, '#889f9a', ink, 2.4)
  box(478, 56, 12, 222, 4, '#889f9a', ink, 2.4)

  // --- STATION 1: FILLING (Left, fast -> boosted 2x!) ---
  const s1x = 122
  box(s1x - 36, 70, 72, 62, 10, boostU > 0.5 ? '#d7f0eb' : paper, ink, 2.6)
  // Tank / liquid window
  box(s1x - 24, 80, 48, 22, 4, teal, ink, 2)
  // Filling nozzle
  box(s1x - 9, 132, 18, 28, 3, '#97a6a1', ink, 2.4)
  paint(`M${s1x - 5} 160L${s1x - 3} 172L${s1x + 3} 172L${s1x + 5} 160Z`, '#6b8580', ink, 2)
  // Speed gear on Station 1 (rotates much faster after boostU)
  const gear1Angle = p * Math.PI * 6 + boostU * p * Math.PI * 10
  drawGear(ctx, b, s1x, 114, 15, 8, gear1Angle, boostU > 0.2 ? teal : '#88a8a2')

  // Double-speed chevron badge above Station 1 when boosted (solid at p=0.78)
  if (boostU > 0.01) {
    ctx.save()
    ctx.globalAlpha = boostU
    box(s1x - 30, 26, 60, 24, 12, teal, ink, 2.2)
    paint(`M${s1x - 12} 32L${s1x - 4} 38L${s1x - 12} 44M${s1x + 2} 32L${s1x + 10} 38L${s1x + 2} 44`, null, paper, 2.8)
    ctx.restore()
  }

  // Liquid stream pouring into bottle under Station 1
  const pourPulse = 0.5 + 0.5 * Math.sin(p * Math.PI * 14)
  paint(`M${s1x} 173V${226 + pourPulse * 4}`, null, teal, 4.5 + boostU * 2.5)

  // --- STATION 2: CAPPING (Middle, medium speed) ---
  const s2x = 248
  box(s2x - 32, 70, 64, 56, 10, paper, ink, 2.6)
  // Cap hopper & press piston
  box(s2x - 14, 126, 28, 16, 3, '#c8b99e', ink, 2.2)
  const capPress = Math.sin(p * Math.PI * 10) * 6 + 6
  box(s2x - 7, 142, 14, 24 + capPress, 2, '#97a6a1', ink, 2.2)
  box(s2x - 15, 164 + capPress, 30, 8, 3, gold, ink, 2)
  drawGear(ctx, b, s2x, 98, 14, 8, p * Math.PI * 4.5, gold)

  // --- STATION 3: LABELING (Right-center, NARROW BOTTLENECK!) ---
  const s3x = 434
  // Heavy narrow bottleneck housing in warning red/cream
  box(s3x - 34, 70, 68, 66, 10, '#fae8e1', red, 3)
  // Narrow funnel choke walls descending close to conveyor so bottleneck is physically obvious!
  paint(`M${s3x - 34} 136L${s3x - 17} 198L${s3x - 17} 224L${s3x - 29} 224L${s3x - 34} 196Z`, '#d97a5e', ink, 2.4)
  paint(`M${s3x + 34} 136L${s3x + 17} 198L${s3x + 17} 224L${s3x + 29} 224L${s3x + 34} 196Z`, '#d97a5e', ink, 2.4)
  // Slow tiny red gear
  drawGear(ctx, b, s3x, 102, 14, 8, p * Math.PI * 1.8, red)
  // Label roll + arm
  oval(s3x + 16, 148, 10, 10, paper, ink, 2)
  oval(s3x + 16, 148, 4, 4, red)

  // Narrow squeeze arrows flanking Station 3 chute (solid by p=0.74)
  if (alertU > 0.01) {
    ctx.save()
    ctx.globalAlpha = alertU
    // Warning triangle above Station 3 (zero text, just exclamation bar + dot)
    paint(`M${s3x} 24L${s3x + 16} 50L${s3x - 16} 50Z`, red, ink, 2.2)
    paint(`M${s3x} 33V41`, null, paper, 2.8)
    oval(s3x, 45.5, 1.8, 1.8, paper)
    ctx.restore()
  }

  // --- BOTTLES ON THE CONVEYOR ---
  // 1. Incoming empty bottle on far left (entering Station 1)
  drawBottle(ctx, b, 68, beltY, { filled: false, capped: false, labeled: false })
  // 2. Bottle currently being filled under Station 1
  drawBottle(ctx, b, s1x, beltY, { filled: true, capped: false, labeled: false })

  // 3. Bottles between Station 1 and Station 2 (faster stream when boosted)
  drawBottle(ctx, b, 174, beltY, { filled: true, capped: false, labeled: false })
  if (boostU > 0.25) {
    const extraX = 148 + (1 - ease(.28, .52, p)) * -20
    drawBottle(ctx, b, extraX, beltY, { filled: true, capped: false, labeled: false })
  }
  drawBottle(ctx, b, 206, beltY, { filled: true, capped: false, labeled: false })

  // 4. Bottle at Station 2 (capping)
  drawBottle(ctx, b, s2x, beltY, { filled: true, capped: true, labeled: false })

  // 5. QUEUE / PILEUP ZONE between Station 2 (x=248) and Station 3 narrow gate (x=412)
  // Initially 2 calmly spaced bottles; as Station 1 speeds up (jamU), 6 bottles pack tightly shoulder-to-shoulder + 2 overflow on top!
  const baseQueue = [
    { x0: 320, x1: 392, tilt: 0 },
    { x0: 374, x1: 368, tilt: 0 },
  ]
  for (const q of baseQueue) {
    const bx = q.x0 + (q.x1 - q.x0) * jamU
    drawBottle(ctx, b, bx, beltY, { filled: true, capped: true, labeled: false, tilt: q.tilt })
  }

  // Extra jammed bottles accumulating as jamU grows (fully solid by p=0.70)
  const extraQueue = [
    { start: .34, end: .46, x: 344, y: beltY, tilt: 0 },
    { start: .42, end: .54, x: 320, y: beltY, tilt: 0 },
    { start: .50, end: .62, x: 296, y: beltY, tilt: -0.05 },
    { start: .56, end: .68, x: 356, y: beltY - 46, tilt: 0.14 },
    { start: .60, end: .72, x: 330, y: beltY - 46, tilt: -0.16 },
  ]
  for (const eq of extraQueue) {
    const u = ease(eq.start, eq.end, p)
    if (u > 0.01) {
      const startX = eq.x - (1 - u) * 38
      const startY = eq.y - (1 - u) * 14
      ctx.save()
      ctx.globalAlpha = u
      drawBottle(ctx, b, startX, startY, { filled: true, capped: true, labeled: false, tilt: eq.tilt * u })
      ctx.restore()
    }
  }

  // Red backlog bracket highlighting the pileup right before Station 3 (solid by p=0.74)
  if (alertU > 0.01) {
    ctx.save()
    ctx.globalAlpha = alertU
    paint('M286 184V176H402V184', null, red, 3)
    // Downward pointer arrow onto jammed pile
    paint('M344 162V174M338 168L344 175L350 168', null, red, 2.8)
    ctx.restore()
  }

  // 6. Bottle inside Station 3 (being labeled slowly)
  drawBottle(ctx, b, s3x, beltY, { filled: true, capped: true, labeled: true })

  // 7. OUTPUT ZONE (Right of Station 3: x = 480 .. 596)
  // Stays SPARSE and SLOW — only 2 widely spaced finished bottles moving slowly, unchanged despite left speed-up!
  const outShift = (p * 42) % 62
  const outPositions = [504 + outShift * 0.65, 568 + outShift * 0.45]
  for (const ox of outPositions) {
    if (ox <= 596) {
      drawBottle(ctx, b, ox, beltY, { filled: true, capped: true, labeled: true })
    }
  }

  // Bottom flow-comparison bar on the floor:
  // Left input: 5 fast teal dots; Right output: only 2 sparse dots (same slow rhythm!)
  const summaryY = 362
  // Left input rhythm indicator (fast, crowded teal dots)
  box(66, summaryY - 14, 152, 28, 14, '#e9f4f1', teal, 2.2)
  const leftDotCount = boostU > 0.5 ? 6 : 3
  for (let i = 0; i < leftDotCount; i++) {
    const dx = 86 + i * (112 / Math.max(1, leftDotCount - 1))
    oval(dx, summaryY, 5.5, 5.5, teal, ink, 1.5)
  }

  // Center arrow into bottleneck
  paint('M232 362H312M303 355L313 362L303 369', null, red, 3)
  // Small red bottleneck hourglass icon in center
  paint('M332 350H356L347 362L356 374H332L341 362Z', '#fae8e1', red, 2.4)
  paint('M372 362H452M443 355L453 362L443 369', null, '#7e9692', 3)

  // Right output rhythm indicator (still only 2 sparse dots!)
  box(468, summaryY - 14, 118, 28, 14, paper, '#7e9692', 2.2)
  oval(502, summaryY, 5.5, 5.5, gold, ink, 1.5)
  oval(552, summaryY, 5.5, 5.5, gold, ink, 1.5)
}
