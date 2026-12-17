import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧工厂烟囱持续运转、门口金色利润币越堆越高；同时滚滚暗灰浓烟越过中间木栅栏，笼罩在右侧邻居原本洁净的屋顶与白衣晾衣绳上，衣服染灰、小花枯垂，邻居门前被迫堆起赤红的外部代价块。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

// Deterministic smoke puffs drifting from factory chimney (198, 92) over fence to neighbor roof (445..540)
const puffs = [
  { s: .10, e: .54, r0: 12, r1: 30, tx: 420, ty: 168 },
  { s: .18, e: .62, r0: 13, r1: 34, tx: 468, ty: 158 },
  { s: .26, e: .70, r0: 12, r1: 32, tx: 512, ty: 170 },
  { s: .34, e: .78, r0: 14, r1: 36, tx: 446, ty: 162 },
  { s: .42, e: .86, r0: 13, r1: 34, tx: 494, ty: 164 },
  { s: .50, e: .94, r0: 14, r1: 36, tx: 460, ty: 156 },
  { s: .58, e: 1.0, r0: 12, r1: 32, tx: 524, ty: 172 },
  { s: .66, e: 1.08, r0: 13, r1: 30, tx: 432, ty: 166 },
]

function drawCoinPile(ctx, b, cx, baseY, count) {
  const { box, paint } = b
  const full = Math.floor(count)
  const frac = count - full
  const total = frac > 0.05 ? full + 1 : full
  for (let i = 0; i < total; i++) {
    const scale = i === full ? frac : 1
    const h = 11 * scale
    const y = baseY - (i + 1) * 11 + (1 - scale) * 11
    box(cx - 24, y, 48, h, 4, gold, ink, 1.9)
    if (h > 5) {
      paint(`M${cx - 16} ${y + h * 0.5}H${cx + 16}`, null, '#fff2b8', 1.5)
    }
  }
}

function drawBurdenPile(ctx, b, cx, baseY, count) {
  const { box, paint } = b
  const full = Math.floor(count)
  const frac = count - full
  const total = frac > 0.05 ? full + 1 : full
  for (let i = 0; i < total; i++) {
    const scale = i === full ? frac : 1
    const h = 13 * scale
    const y = baseY - (i + 1) * 13 + (1 - scale) * 13
    box(cx - 24, y, 48, h, 3, red, ink, 1.9)
    if (h > 6) {
      paint(`M${cx - 14} ${y + h - 3}L${cx - 6} ${y + 3}M${cx + 6} ${y + h - 3}L${cx + 14} ${y + 3}`, null, '#ffdf8c88', 1.6)
    }
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & unified ground baseline
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  const baseY = 352

  // Phase controls
  const prodU = ease(.04, .78, p)         // Factory production & profit growth
  const sootU = ease(.26, .76, p)         // Soot accumulation on neighbor's home & laundry
  const burdenU = ease(.32, .78, p)       // Unpaid external burden piling up at neighbor's side

  // --- LEFT: Factory Building + Chimney ---
  // Tall brick chimney
  paint('M182 96H212L218 220H176Z', '#b85a40', ink, 2.4)
  box(178, 92, 38, 10, 3, '#964630', ink, 2)
  // Sawtooth factory hall
  paint('M42 214L86 184V214L130 184V214L174 184V352H42Z', '#e4d5ba', ink, 2.6)
  // Bright warm lit factory windows (business is booming!)
  for (let i = 0; i < 3; i++) {
    box(58 + i * 38, 236, 24, 24, 3, '#ffdf78', ink, 2)
  }
  // Factory loading door & mini conveyor outputting teal goods crates
  box(56, 294, 44, 58, [6, 6, 0, 0], '#4e6c67', ink, 2.2)
  box(100, 332, 92, 10, 4, '#7d8f8b', ink, 2)
  // Two deterministic moving product boxes on conveyor
  for (let i = 0; i < 2; i++) {
    const u = (p * 2.2 + i * 0.5) % 1
    const gx = 104 + u * 66
    box(gx, 310, 22, 22, 3, teal, ink, 2)
    paint(`M${gx + 11} 310V332`, null, '#bce6df', 1.6)
  }

  // Factory's Private Profit Coin Pile (right in front of factory, growing tall!)
  drawCoinPile(ctx, b, 244, baseY, 1 + prodU * 7.2)

  // --- MIDDLE: Property Fence (Shows Neighbor is an Unrelated Third Party!) ---
  for (let fx = 290; fx <= 326; fx += 12) {
    box(fx, 304, 8, 48, [3, 3, 0, 0], '#d4bc94', ink, 1.8)
  }
  box(286, 316, 52, 7, 2, '#c4a87c', ink, 1.6)
  box(286, 334, 52, 7, 2, '#c4a87c', ink, 1.6)

  // --- RIGHT: Neighbor's Clean Home + Laundry Line + Garden Flowers + External Burden Pile ---
  const hx = 420, hy = 228, hw = 120, hh = 124
  // House body (subtle darkening as soot settles)
  box(hx, hy, hw, hh, 4, paper, ink, 2.6)
  if (sootU > 0.02) {
    ctx.save()
    ctx.globalAlpha = sootU * 0.34
    box(hx + 2, hy + 2, hw - 4, hh - 4, 3, '#4c4643')
    ctx.restore()
  }

  // Pitched roof (starts warm terracotta, gets coated in dark gray soot!)
  paint(`M${hx - 12} ${hy + 2}L${hx + hw / 2} ${hy - 54}L${hx + hw + 12} ${hy + 2}Z`, '#d47459', ink, 2.6)
  if (sootU > 0.02) {
    ctx.save()
    ctx.globalAlpha = sootU * 0.78
    paint(`M${hx - 9} ${hy}L${hx + hw / 2} ${hy - 51}L${hx + hw + 9} ${hy}Z`, '#5c5755')
    ctx.restore()
  }

  // Neighbor's door & window (frowning/closed shutters as smoke arrives)
  box(hx + 18, hy + 68, 28, 56, [5, 5, 0, 0], '#8b6f56', ink, 2)
  box(hx + 66, hy + 38, 36, 36, 4, sootU > 0.4 ? '#6e7675' : '#cce8e3', ink, 2)
  paint(`M${hx + 84} ${hy + 38}V${hy + 74}M${hx + 66} ${hy + 56}H${hx + 102}`, null, ink, 1.8)

  // Laundry line between fence post and neighbor's house wall (100% unobstructed!)
  paint(`M344 270Q382 282 420 270`, null, ink, 2)
  paint('M344 270V352', null, '#8f795b', 3.5)
  const shirts = [362, 398]
  shirts.forEach((sx) => {
    // Clean white shirt base
    paint(
      `M${sx - 12} 276H${sx + 12}L${sx + 16} 288L${sx + 10} 290V310H${sx - 10}V290L${sx - 16} 288Z`,
      '#fffdf7',
      ink,
      1.8
    )
    // Soot stain creeping over the white shirts!
    if (sootU > 0.05) {
      ctx.save()
      ctx.globalAlpha = sootU * 0.78
      oval(sx - 2, 294, 9 * sootU, 7 * sootU, '#5f5856')
      oval(sx + 5, 302, 6 * sootU, 5 * sootU, '#5f5856')
      ctx.restore()
    }
  })

  // Garden flowers in the clear yard below the laundry line — start upright & bright, wilt under soot!
  const flowers = [364, 396]
  flowers.forEach((fx, i) => {
    const wilt = sootU
    const bend = wilt * (9 + i * 3)
    const topY = baseY - 28 + wilt * 11
    paint(`M${fx} ${baseY}Q${fx + bend * 0.4} ${baseY - 14} ${fx + bend} ${topY}`, null, '#5b8a57', 2.6)
    oval(fx + bend, topY, 5.5, 5.5, wilt > 0.5 ? '#a3897a' : gold, ink, 1.6)
  })

  // Neighbor's Unpaid External Burden Pile on the FAR RIGHT clear space (same baseline, zero overlap!)
  if (burdenU > 0.02) {
    drawBurdenPile(ctx, b, 586, baseY, burdenU * 6.2)
  }

  // --- Drifting Dark Smoke Plume Crossing Over the Fence ---
  puffs.forEach((pf) => {
    if (p < pf.s || p > pf.e) return
    const t = ease(pf.s, pf.e, p)
    const sx = 197, sy = 88
    // High arch over the property fence into neighbor's airspace
    const cx = 326, cy = 44
    const x = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * pf.tx
    const y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * pf.ty
    const r = pf.r0 + (pf.r1 - pf.r0) * t
    const alpha = Math.min(1, t * 4) * (1 - Math.max(0, (t - 0.78) / 0.22) * 0.35)

    ctx.save()
    ctx.globalAlpha = alpha * 0.85
    oval(x, y, r * 1.15, r * 0.85, '#686260', '#453f3e', 1.8)
    oval(x - r * 0.35, y - r * 0.2, r * 0.55, r * 0.45, '#827b79')
    ctx.restore()
  })

  // Persistent hovering dark soot cloud settled over neighbor's roof (crisp at p = 0.78!)
  if (sootU > 0.12) {
    ctx.save()
    ctx.globalAlpha = sootU * 0.88
    oval(468, 152, 38, 24, '#625c5a', '#3f3a39', 2)
    oval(512, 158, 34, 22, '#625c5a', '#3f3a39', 2)
    oval(490, 144, 32, 22, '#736c6a')
    // Falling soot specks descending onto roof & laundry
    for (let i = 0; i < 5; i++) {
      const dropT = (p * 2.6 + i * 0.21) % 1
      const dx = 442 + i * 26
      const dy = 172 + dropT * 68
      oval(dx, dy, 3.2, 3.2, red)
    }
    ctx.restore()
  }

  // --- Subtle Causal Spillover Arrow over the Fence (Gold stays left, Red spills right!) ---
  const arrowA = ease(.48, .62, p)
  if (arrowA > 0.01) {
    ctx.save()
    ctx.globalAlpha = arrowA
    ctx.setLineDash([6, 5])
    paint('M226 110Q336 62 448 134', null, red, 2.8)
    ctx.setLineDash([])
    paint('M438 136L450 135L445 123', null, red, 2.8)
    ctx.restore()
  }
}
