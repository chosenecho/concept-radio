import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '同尺坐标系中，青色虚线按固定增量缓慢爬坡；金色与红色叠加的复利柱前期比直线还低，中后期随着每期新增部分并入基数滚雪球般大幅跳升，最终撞上顶部红色现实上限横栏并放缓见顶，纯数学无限上冲虚线被横栏截断。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

const CARD_X = 26
const CARD_Y = 22
const CARD_W = 588
const CARD_H = 300
const BASE_Y = 294
const CEIL_Y = 66

// 8 compounding periods: previous base (gold) + newly added growth (red), bending under real-world ceiling
const BARS = [
  { x: 76,  baseH: 4,   addH: 4   }, // total 8   (tiny, below linear)
  { x: 142, baseH: 8,   addH: 7   }, // total 15  (still below linear)
  { x: 208, baseH: 15,  addH: 13  }, // total 28  (still below linear)
  { x: 274, baseH: 28,  addH: 26  }, // total 54  (catching up)
  { x: 340, baseH: 54,  addH: 50  }, // total 104 (surges past linear!)
  { x: 406, baseH: 104, addH: 88  }, // total 192 (huge leap: add ≈ prior total!)
  { x: 472, baseH: 192, addH: 22  }, // total 214 (hits real-world ceiling, slows)
  { x: 538, baseH: 214, addH: 8   }, // total 222 (flattens under ceiling at y=72)
]
const BAR_W = 42

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & tabletop
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Unified chart card
  box(CARD_X, CARD_Y, CARD_W, CARD_H, 16, paper, '#cbbca0', 2.4)

  const linearU = ease(0.04, 0.24, p)
  const ceilU = ease(0.56, 0.68, p)
  const curveU = ease(0.60, 0.74, p)

  // Soft ceiling constraint zone at top of chart (appears as growth approaches limit)
  if (ceilU > 0.01) {
    ctx.save()
    ctx.globalAlpha = ceilU
    box(CARD_X + 26, CARD_Y + 12, CARD_W - 52, CEIL_Y - (CARD_Y + 12), 8, '#fdf0ea')
    // Thick real-world ceiling beam
    box(CARD_X + 24, CEIL_Y - 6, CARD_W - 48, 9, 4, red, ink, 1.8)
    // Pure-math dashed exponential continuation blocked at the ceiling
    ctx.setLineDash([5, 5])
    paint(`M${BARS[5].x + BAR_W / 2} ${BASE_Y - 192}Q${BARS[6].x} ${CEIL_Y + 12} ${BARS[6].x + 14} ${CARD_Y + 14}`, null, '#c04b2b99', 2.4)
    ctx.setLineDash([])
    // Small red X on the ceiling where infinite math growth is blocked
    const bx = BARS[6].x + 4
    paint(`M${bx - 7} ${CEIL_Y - 16}L${bx + 7} ${CEIL_Y - 2}M${bx + 7} ${CEIL_Y - 16}L${bx - 7} ${CEIL_Y - 2}`, null, red, 2.8)
    ctx.restore()
  }

  // Linear (constant increment) dashed teal reference line across all 8 periods
  if (linearU > 0.01) {
    const x0 = BARS[0].x + BAR_W / 2
    const y0 = BASE_Y - 22
    const x1 = BARS[7].x + BAR_W / 2
    const y1 = BASE_Y - 126
    const curX = x0 + (x1 - x0) * linearU
    const curY = y0 + (y1 - y0) * linearU

    ctx.save()
    ctx.setLineDash([7, 5])
    paint(`M${x0} ${y0}L${curX} ${curY}`, null, teal, 3)
    ctx.setLineDash([])
    // Equal-increment dots along the linear line
    for (let i = 0; i < BARS.length; i++) {
      const frac = i / (BARS.length - 1)
      if (linearU < frac) continue
      const lx = x0 + (x1 - x0) * frac
      const ly = y0 + (y1 - y0) * frac
      oval(lx, ly, 4.2, 4.2, teal, ink, 1.4)
    }
    ctx.restore()
  }

  // Compounding bars (Periods 1..8)
  BARS.forEach((bar, i) => {
    // Periods 1-4 grow early (0.16..0.42), Periods 5-6 surge (0.42..0.58), Periods 7-8 cap (0.60..0.74)
    const startT = i < 4 ? 0.16 + i * 0.055 : i < 6 ? 0.40 + (i - 4) * 0.07 : 0.60 + (i - 6) * 0.06
    const endT = startT + 0.10
    const u = ease(startT, endT, p)
    if (u <= 0.01) return

    const curBaseH = bar.baseH * u
    const curAddH = bar.addH * u
    const totalH = curBaseH + curAddH
    const topY = BASE_Y - totalH

    // Previous accumulated base (warm gold)
    if (curBaseH > 1) {
      box(bar.x, BASE_Y - curBaseH, BAR_W, curBaseH, 4, gold, ink, 2)
    }
    // Newly added growth on top (coral red)
    if (curAddH > 1) {
      box(bar.x, topY, BAR_W, curAddH, 4, red, ink, 2)
    }
  })

  // Crisp S-curve connecting the tops of all 8 bars once fully formed
  if (curveU > 0.01) {
    ctx.save()
    ctx.globalAlpha = curveU
    ctx.beginPath()
    BARS.forEach((bar, i) => {
      const cx = bar.x + BAR_W / 2
      const cy = BASE_Y - (bar.baseH + bar.addH)
      if (i === 0) ctx.moveTo(cx, cy)
      else ctx.lineTo(cx, cy)
    })
    ctx.strokeStyle = ink
    ctx.lineWidth = 3
    ctx.lineJoin = 'round'
    ctx.stroke()

    BARS.forEach((bar) => {
      const cx = bar.x + BAR_W / 2
      const cy = BASE_Y - (bar.baseH + bar.addH)
      oval(cx, cy, 4.5, 4.5, paper, ink, 2)
    })
    ctx.restore()
  }

  // Horizontal baseline
  paint(`M${CARD_X + 24} ${BASE_Y}H${CARD_X + CARD_W - 24}`, null, ink, 2.8)

  // ================= BOTTOM TABLETOP 3-PHASE GLYPHS (ZERO TEXT) =================
  // Phase 1 (Early small start)
  const p1U = ease(0.24, 0.34, p)
  if (p1U > 0.01) {
    ctx.save()
    ctx.globalAlpha = p1U
    box(86, 372, 16, 10, 3, gold, ink, 1.8)
    box(110, 366, 16, 16, 3, gold, ink, 1.8)
    box(134, 358, 16, 24, 3, red, ink, 1.8)
    ctx.restore()
  }
  // Phase 2 (Mid-late surge arrow)
  const p2U = ease(0.46, 0.56, p)
  if (p2U > 0.01) {
    ctx.save()
    ctx.globalAlpha = p2U
    paint('M312 380Q340 378 358 348M347 352L359 346L362 360', null, red, 3.2)
    ctx.restore()
  }
  // Phase 3 (Ceiling flatten)
  if (ceilU > 0.01) {
    ctx.save()
    ctx.globalAlpha = ceilU
    paint('M472 350H564', null, red, 3.6)
    paint('M476 378Q504 358 558 358', null, ink, 2.8)
    ctx.restore()
  }
}
