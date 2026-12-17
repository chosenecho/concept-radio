import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

import { still } from '../design/_sample-static.mjs'
export const drawStill = ctx => still(ctx, 'weak')

export const alt = '左侧紧密好友圈里三位好友先后递来完全相同的青色通知卡，叠成一叠仍是同一份消息；右侧远圈里的点头之交沿细虚线弱连接跨圈送来一张全新的金色星徽信封。'
export const beats = [[0, 0], [2, .22], [4, .54], [6, .78]]

function drawPerson(ctx, b, x, y, shirt, scale = 1, lookX = 0, lookY = 0) {
  const { box, oval } = b
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  // Soft drop shadow
  oval(0, 22, 18, 5, '#203f3b22')
  // Shoulders
  box(-18, 4, 36, 20, [14, 14, 5, 5], shirt, ink, 2.2)
  // Head
  oval(0, -8, 12, 12, '#f7d5b2', ink, 2.2)
  // Eyes showing gaze direction
  oval(-4 + lookX, -8 + lookY, 1.8, 2.2, ink)
  oval(4 + lookX, -8 + lookY, 1.8, 2.2, ink)
  ctx.restore()
}

function drawSameCard(ctx, b, x, y, scale = 1, alpha = 1) {
  if (alpha <= 0.01) return
  const { box, paint, oval } = b
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  // Teal duplicate notice card
  box(-26, -18, 52, 36, 6, '#dff2ee', teal, 2.4)
  // Envelope flap crease
  paint('M-24 -16L0 1L24 -16', null, teal, 2)
  // Identical small circular seal & 2 bars (zero text)
  oval(-13, 7, 5, 5, teal)
  paint('M-2 5H17M-2 11H12', null, teal, 2.4)
  ctx.restore()
}

function drawNewCard(ctx, b, x, y, scale = 1, alpha = 1, glow = 0) {
  if (alpha <= 0.01) return
  const { box, paint, oval } = b
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  if (glow > 0.01) {
    ctx.save()
    ctx.globalAlpha *= glow * 0.45
    oval(0, 0, 42 + glow * 8, 30 + glow * 6, gold)
    ctx.restore()
  }
  // Distinct warm gold/rust new message envelope
  box(-28, -19, 56, 38, 7, '#fff2c9', red, 2.6)
  // Envelope flap
  paint('M-26 -17L0 1L26 -17', null, red, 2.2)
  // Bright star emblem in center (clearly different shape + color from teal notice)
  paint(
    'M0 -8L2.8 -2.2L9.2 -1.4L4.4 3L5.6 9.2L0 6.1L-5.6 9.2L-4.4 3L-9.2 -1.4L-2.8 -2.2Z',
    gold,
    red,
    1.6
  )
  ctx.restore()
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop + desk surface
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Key node coordinates
  const hero = { x: 320, y: 296 }
  const leftTray = { x: 184, y: 344 }
  const rightTray = { x: 456, y: 344 }

  const closeFriends = [
    { x: 118, y: 102 },
    { x: 222, y: 102 },
    { x: 170, y: 178 },
  ]
  const farAcquaintance = { x: 456, y: 152 }
  const farPeers = [
    { x: 504, y: 80 },
    { x: 554, y: 142 },
  ]

  // --- Left Cluster: Tight-knit Neighborhood Circle ---
  oval(170, 134, 108, 92, '#32877c18', '#32877c55', 2)
  // Thick solid strong-tie edges inside close circle
  paint(
    `M${closeFriends[0].x} ${closeFriends[0].y}L${closeFriends[1].x} ${closeFriends[1].y}` +
    `L${closeFriends[2].x} ${closeFriends[2].y}Z`,
    null,
    teal,
    4.5
  )
  // Thick solid strong-tie edges connecting close circle to hero
  paint(`M${closeFriends[1].x} ${closeFriends[1].y}L${hero.x} ${hero.y}`, null, '#32877caa', 4)
  paint(`M${closeFriends[2].x} ${closeFriends[2].y}L${hero.x} ${hero.y}`, null, teal, 4.5)

  // --- Right Cluster: Distant Independent Circle ---
  const farActive = ease(.52, .62, p)
  oval(
    504,
    124,
    88,
    76,
    farActive > 0.05 ? `rgba(239, 174, 57, ${0.12 + farActive * 0.14})` : '#c04b2b12',
    farActive > 0.05 ? '#c04b2b88' : '#b89f8288',
    2
  )
  // Internal edges of far circle
  paint(
    `M${farAcquaintance.x} ${farAcquaintance.y}L${farPeers[0].x} ${farPeers[0].y}` +
    `L${farPeers[1].x} ${farPeers[1].y}Z`,
    null,
    '#b68255',
    3
  )

  // --- Weak-Tie Bridge (Long thin dashed line across clusters) ---
  ctx.save()
  ctx.setLineDash([7, 6])
  paint(
    `M${farAcquaintance.x} ${farAcquaintance.y}Q404 236 ${hero.x} ${hero.y}`,
    null,
    farActive > 0.1 ? red : '#8c7d6b',
    2.6
  )
  ctx.setLineDash([])
  ctx.restore()

  // Subtle bridge pulse when weak-tie message travels
  const bridgeTravel = ease(.56, .74, p)
  if (bridgeTravel > 0.01 && bridgeTravel < 0.99) {
    const t = bridgeTravel
    const bx = (1 - t) * (1 - t) * farAcquaintance.x + 2 * (1 - t) * t * 404 + t * t * hero.x
    const by = (1 - t) * (1 - t) * farAcquaintance.y + 2 * (1 - t) * t * 236 + t * t * hero.y
    oval(bx, by, 7, 7, gold, red, 1.8)
  }

  // --- People ---
  closeFriends.forEach((f) => {
    drawPerson(ctx, b, f.x, f.y, teal, 0.96, 1.6, 1.2)
  })
  farPeers.forEach((fp) => {
    drawPerson(ctx, b, fp.x, fp.y, '#c9975b', 0.84, -1.2, 0.8)
  })
  drawPerson(ctx, b, farAcquaintance.x, farAcquaintance.y, red, 0.96, -2.0, 1.4)

  // Hero at bottom center; gaze shifts from left stack to right new card
  const heroLookX = lerp(-2.2, 2.6, ease(.58, .72, p))
  drawPerson(ctx, b, hero.x, hero.y, '#2a5f58', 1.18, heroLookX, 0.5)

  // --- Left & Right Receiving Trays on the Desk (Same Scale Comparison) ---
  box(leftTray.x - 58, leftTray.y - 26, 116, 48, 12, '#f6eedc', '#b7a98e', 2.2)
  box(rightTray.x - 58, rightTray.y - 26, 116, 48, 12, '#f6eedc', farActive > 0.5 ? red : '#b7a98e', 2.2)

  // Connector ticks from trays to hero
  paint(`M${leftTray.x + 58} ${leftTray.y - 6}L${hero.x - 32} ${hero.y + 18}`, null, '#b7a98e', 2)
  paint(`M${rightTray.x - 58} ${rightTray.y - 6}L${hero.x + 32} ${hero.y + 18}`, null, farActive > 0.5 ? red : '#b7a98e', 2)

  // --- Phase 1: Three identical teal cards sent sequentially from Close Circle ---
  const deliveries = [
    { from: closeFriends[0], start: .10, end: .23 },
    { from: closeFriends[1], start: .24, end: .37 },
    { from: closeFriends[2], start: .38, end: .51 },
  ]

  let stackedCount = 0
  deliveries.forEach((d, idx) => {
    const t = ease(d.start, d.end, p)
    if (t >= 1) {
      stackedCount = idx + 1
    }
  })

  // Draw already-landed identical cards tightly stacked (only tiny offset edges show they are duplicates)
  for (let i = 0; i < stackedCount; i++) {
    const offset = i * 3.5
    drawSameCard(ctx, b, leftTray.x - 4 + offset, leftTray.y - 2 - offset * 0.7, 0.96, 1)
  }

  // Draw currently in-flight teal card
  deliveries.forEach((d, idx) => {
    if (p > d.start && p < d.end) {
      const t = ease(d.start, d.end, p)
      const destX = leftTray.x - 4 + idx * 3.5
      const destY = leftTray.y - 2 - idx * 2.45
      // Arc smoothly from friend down to left tray
      const midX = (d.from.x + destX) * 0.5 + (idx === 0 ? -24 : 18)
      const midY = (d.from.y + destY) * 0.5 - 12
      const cx = (1 - t) * (1 - t) * d.from.x + 2 * (1 - t) * t * midX + t * t * destX
      const cy = (1 - t) * (1 - t) * d.from.y + 2 * (1 - t) * t * midY + t * t * destY
      drawSameCard(ctx, b, cx, cy, 0.84 + 0.12 * t, 1)
    }
  })

  // Subtle duplicate-stack indicator dots beside left stack once >= 2 identical cards pile up
  if (stackedCount >= 2) {
    const dupAlpha = ease(.36, .46, p)
    ctx.save()
    ctx.globalAlpha = dupAlpha
    for (let i = 0; i < stackedCount; i++) {
      box(leftTray.x - 46, leftTray.y - 12 + i * 9, 10, 5, 2, teal)
    }
    ctx.restore()
  }

  // --- Phase 2: One brand-new gold/rust card sent across Weak-Tie Bridge ---
  const newStart = .56
  const newEnd = .75
  if (p > newStart) {
    const t = ease(newStart, newEnd, p)
    const glow = ease(.72, .84, p)
    if (t < 1) {
      const cx = (1 - t) * (1 - t) * farAcquaintance.x + 2 * (1 - t) * t * 408 + t * t * rightTray.x
      const cy = (1 - t) * (1 - t) * farAcquaintance.y + 2 * (1 - t) * t * 256 + t * t * (rightTray.y - 2)
      drawNewCard(ctx, b, cx, cy, 0.86 + 0.2 * t, 1, 0.25)
    } else {
      // Settled on right tray, glowing and clearly distinct from left duplicate stack
      drawNewCard(ctx, b, rightTray.x, rightTray.y - 3, 1.06, 1, glow)
    }
  }

  // Radiating sparkle rays around right new card once settled (clear at p = 0.78)
  const sparkA = ease(.73, .82, p)
  if (sparkA > 0.01) {
    ctx.save()
    ctx.globalAlpha = sparkA
    const sx = rightTray.x
    const sy = rightTray.y - 3
    paint(
      `M${sx - 44} ${sy - 20}L${sx - 52} ${sy - 26}` +
      `M${sx + 44} ${sy - 20}L${sx + 52} ${sy - 26}` +
      `M${sx} ${sy - 31}V${sy - 41}`,
      null,
      gold,
      3.4
    )
    ctx.restore()
  }
}
