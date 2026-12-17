import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧买家群与右侧商家群通过中央平台相连：左侧新涌入一批买家，经上方弧线引力吸引右侧新开多家商铺；商铺变多后又经下方弧线反过来吸进更多买家，双方滚雪球式同步壮大。'
export const beats = [[0, 0], [2, .28], [4, .56], [6, .78]]

function drawBuyer(ctx, b, x, y, scale) {
  if (scale <= 0.01) return
  const { oval, box, paint } = b
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  // Soft shadow
  oval(0, 22, 16, 4.5, '#8c765826')
  // Body coat
  paint('M-13 20Q-14 2 0 2Q14 2 13 20Z', teal, ink, 2.2)
  // Head
  oval(0, -8, 9.5, 9.5, '#f6cca8', ink, 2.2)
  // Little shopping bag in hand
  box(9, 4, 12, 14, 3, gold, ink, 2)
  paint('M12 4Q15 -2 18 4', null, ink, 1.8)
  ctx.restore()
}

function drawShop(ctx, b, x, y, scale) {
  if (scale <= 0.01) return
  const { box, oval, paint } = b
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  // Soft shadow
  oval(0, 22, 22, 4.5, '#8c765826')
  // Stall body
  box(-18, -4, 36, 24, 4, '#fff4dc', ink, 2.2)
  // Display window
  box(-11, 2, 14, 11, 2, '#cde3de', ink, 1.6)
  // Little door
  box(6, 4, 8, 16, 2, '#d8b482', ink, 1.6)
  // Striped awning roof
  paint('M-22 -4L-18 -16H18L22 -4Z', red, ink, 2.2)
  paint('M-9 -16L-11 -4M0 -16V-4M9 -16L11 -4', null, paper, 2.4)
  ctx.restore()
}

function quadPoint(u, x0, y0, cx, cy, x1, y1) {
  const m = 1 - u
  return {
    x: m * m * x0 + 2 * m * u * cx + u * u * x1,
    y: m * m * y0 + 2 * m * u * cy + u * u * y1,
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm editorial backdrop + desk surface
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Shadows under cards and central platform
  oval(120, 330, 76, 8, '#8c765830')
  oval(320, 330, 56, 7, '#8c765826')
  oval(520, 330, 76, 8, '#8c765830')

  // Left card: Buyers (x: 34..206, y: 50..316)
  box(34, 50, 172, 266, 16, paper, ink, 3)
  // Right card: Merchants / Shops (x: 434..606, y: 50..316)
  box(434, 50, 172, 266, 16, paper, ink, 3)

  // Card header accents (zero text)
  box(52, 66, 48, 8, 4, teal)
  box(106, 66, 20, 8, 4, '#b8d7d1')
  box(452, 66, 48, 8, 4, red)
  box(506, 66, 20, 8, 4, '#e6b8aa')

  // --- SNOWBALL TIMELINE ---
  // Stage 0 (p=0..0.12): 1 buyer, 1 shop
  // Stage 1 (p=0.12..0.26): +2 buyers arrive -> top arc lights up
  // Stage 2 (p=0.28..0.44): +2 shops open -> bottom arc lights up
  // Stage 3 (p=0.46..0.60): +3 buyers rush in
  // Stage 4 (p=0.60..0.74): +3 shops open -> full 6v6 thriving platform
  const buyerU = [
    1,
    ease(.12, .22, p),
    ease(.18, .28, p),
    ease(.48, .57, p),
    ease(.53, .62, p),
    ease(.58, .66, p),
  ]
  const shopU = [
    1,
    ease(.30, .40, p),
    ease(.36, .46, p),
    ease(.60, .68, p),
    ease(.64, .72, p),
    ease(.68, .75, p),
  ]

  const topArcU = ease(.20, .34, p)
  const botArcU = ease(.40, .54, p)
  const hubGlowU = ease(.56, .74, p)

  // --- UPPER ATTRACTION ARC (Buyers -> attract -> Shops) ---
  // Spans cleanly from x=212 to x=428 above the central hub
  ctx.save()
  if (topArcU < 0.05) {
    ctx.setLineDash([6, 6])
    paint('M214 102Q320 42 424 102', null, '#b7c2bc', 2.4)
    ctx.setLineDash([])
  } else {
    // Base faint track
    paint('M214 102Q320 42 424 102', null, '#32877c33', 6)
    paint('M214 102Q320 42 424 102', null, teal, 3.6)
    // Arrowhead pointing into right Shops card
    paint('M411 90L426 103L408 106', null, teal, 3.6)
  }
  ctx.restore()

  // --- LOWER ATTRACTION ARC (Shops -> attract -> Buyers) ---
  // Spans cleanly from x=428 to x=212 below the central hub
  ctx.save()
  if (botArcU < 0.05) {
    ctx.setLineDash([6, 6])
    paint('M426 270Q320 322 216 270', null, '#b7c2bc', 2.4)
    ctx.setLineDash([])
  } else {
    paint('M426 270Q320 322 216 270', null, '#c04b2b30', 6)
    paint('M426 270Q320 322 216 270', null, red, 3.6)
    // Arrowhead pointing into left Buyers card
    paint('M229 282L214 269L232 266', null, red, 3.6)
  }
  ctx.restore()

  // Traveling attraction pulses along upper & lower arcs
  if (topArcU > 0.1) {
    for (let k = 0; k < 2; k++) {
      const u = (p * 2.2 + k * 0.5) % 1
      const pt = quadPoint(u, 214, 102, 320, 42, 424, 102)
      oval(pt.x, pt.y, 6, 6, gold, ink, 2)
    }
  }
  if (botArcU > 0.1) {
    for (let k = 0; k < 2; k++) {
      const u = (p * 2.2 + k * 0.5 + 0.25) % 1
      const pt = quadPoint(u, 426, 270, 320, 322, 216, 270)
      oval(pt.x, pt.y, 6, 6, gold, ink, 2)
    }
  }

  // --- CENTRAL PLATFORM HUB (x: 262..378, y: 132..242) ---
  // Horizontal bridge connectors into left & right cards
  box(206, 180, 56, 12, 0, '#d9cbb2', ink, 2.2)
  box(378, 180, 56, 12, 0, '#d9cbb2', ink, 2.2)

  // Warm golden aura around platform once flywheel kicks in
  if (hubGlowU > 0.02) {
    ctx.save()
    ctx.globalAlpha = hubGlowU * 0.45
    oval(320, 186, 68, 60, '#efae3955', gold, 2.4)
    ctx.restore()
  }

  // Platform pavilion box
  box(264, 138, 112, 96, 18, grad(264, 138, 264, 234, '#fff8e2', '#f3e1b4'), ink, 3)
  // Pavilion roof cap
  paint('M258 144L272 122H368L382 144Z', gold, ink, 2.8)
  paint('M286 122L282 144M320 122V144M354 122L358 144', null, '#fff8e2', 2.4)

  // Interlocking matching rings inside the central platform (teal + red = two-sided match!)
  oval(307, 190, 20, 20, null, teal, 4.5)
  oval(333, 190, 20, 20, null, red, 4.5)
  // Golden spark at center overlap
  oval(320, 190, 6.5, 6.5, gold, ink, 2)

  // --- DRAW BUYERS (2x3 grid in left card) ---
  const buyerGrid = [
    [84, 122], [154, 122],
    [84, 194], [154, 194],
    [84, 266], [154, 266],
  ]
  buyerGrid.forEach(([bx, by], i) => {
    drawBuyer(ctx, b, bx, by, buyerU[i])
  })

  // --- DRAW SHOPS (2x3 grid in right card) ---
  const shopGrid = [
    [482, 122], [556, 122],
    [482, 194], [556, 194],
    [482, 266], [556, 266],
  ]
  shopGrid.forEach(([sx, sy], i) => {
    drawShop(ctx, b, sx, sy, shopU[i])
  })

  // Desk growth indicators under both cards (6 pips each, filling in sync!)
  for (let i = 0; i < 6; i++) {
    oval(55 + i * 26, 358, 6.5, 6.5, buyerU[i] > 0.5 ? teal : '#dfd3bc', ink, 1.8)
    oval(455 + i * 26, 358, 6.5, 6.5, shopU[i] > 0.5 ? red : '#dfd3bc', ink, 1.8)
  }
}
