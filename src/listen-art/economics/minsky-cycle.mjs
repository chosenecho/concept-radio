import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '晴朗无风时，在稳固青绿底座上不断叠起越来越窄、越来越偏的金色与红色脆弱债务积木，重心明显偏离中心虚线。左侧一缕轻风携一片小叶拂过塔顶，整座失衡的高塔便从腰部折断，轰然向右崩塌散落一桌。'
export const beats = [[0, 0], [2, .26], [4, .56], [6, .78]]

// Deterministic stacked tower blocks (bottom to top)
// First 2 blocks: sturdy wide teal foundation; next 5 blocks: narrower, increasingly off-center debt blocks
const blocks = [
  { id: 0, w: 124, h: 28, dx: 0,   color: teal,      s: .00, e: .06, stable: true },
  { id: 1, w: 112, h: 26, dx: 2,   color: '#469c90', s: .06, e: .16, stable: true },
  { id: 2, w: 92,  h: 26, dx: 12,  color: gold,      s: .18, e: .27, stable: false, fallX: 68,  fallY: 0,   rot: 0.42 },
  { id: 3, w: 78,  h: 25, dx: 24,  color: '#eb9636', s: .27, e: .36, stable: false, fallX: 138, fallY: 0,   rot: 1.18 },
  { id: 4, w: 66,  h: 24, dx: 36,  color: '#e07a32', s: .36, e: .44, stable: false, fallX: 204, fallY: 0,   rot: 2.05 },
  { id: 5, w: 56,  h: 23, dx: 48,  color: '#d2622e', s: .44, e: .51, stable: false, fallX: 256, fallY: -12, rot: 2.68 },
  { id: 6, w: 46,  h: 22, dx: 60,  color: red,       s: .51, e: .58, stable: false, fallX: 302, fallY: 0,   rot: 3.35 },
]

// Precompute stacked y coordinates from baseY = 352
const baseY = 352
const centerX = 246
let curY = baseY
for (const blk of blocks) {
  curY -= blk.h
  blk.stackY = curY
}

function drawSun(ctx, b, cx, cy, calmAlpha) {
  const { oval, paint } = b
  ctx.save()
  ctx.globalAlpha = calmAlpha
  oval(cx, cy, 34, 34, '#ffdf7938')
  oval(cx, cy, 22, 22, gold, '#d99124', 2)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const x1 = cx + Math.cos(a) * 28
    const y1 = cy + Math.sin(a) * 28
    const x2 = cx + Math.cos(a) * 36
    const y2 = cy + Math.sin(a) * 36
    paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, '#dfa032', 2.4)
  }
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Warm paper editorial backdrop & unified desk baseline
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  // Calm sun in top-left (shows tranquil environment, NOT a giant storm)
  drawSun(ctx, b, 86, 68, 0.92 - ease(.60, .74, p) * 0.25)

  // Subtle vertical plumb-line at foundation center (fixed reference!)
  ctx.save()
  ctx.setLineDash([6, 6])
  paint(`M${centerX} 92V352`, null, '#7a948e', 1.8)
  ctx.setLineDash([])
  ctx.restore()

  // Phase controls
  const wobbleBuild = ease(.32, .62, p)
  const windU = ease(.56, .74, p)
  const collapseU = ease(.63, .78, p)
  const settleU = ease(.78, .92, p)

  // Subtle sway before collapse (deterministic sine, grows with tower fragility)
  const swayAngle = collapseU < 0.01
    ? Math.sin(p * Math.PI * 18) * 0.038 * wobbleBuild
    : 0

  // Foundation shadow on desk
  oval(centerX, baseY + 4, 78, 8, '#203f3b24')

  // Off-center danger bracket before collapse (shows center-of-mass drift clearly)
  const driftA = ease(.44, .56, p) * (1 - ease(.63, .68, p))
  if (driftA > 0.01) {
    ctx.save()
    ctx.globalAlpha = driftA
    const topCenterX = centerX + 60
    const topY = blocks[6].stackY - 14
    paint(`M${centerX} ${topY}H${topCenterX}`, null, red, 2.6)
    paint(`M${topCenterX - 7} ${topY - 5}L${topCenterX} ${topY}L${topCenterX - 7} ${topY + 5}`, null, red, 2.4)
    // Plumb dot on top block center
    oval(topCenterX, topY, 4.5, 4.5, red)
    ctx.restore()
  }

  // Draw stable foundation blocks (0 and 1) — always anchored on desk
  for (let i = 0; i < 2; i++) {
    const blk = blocks[i]
    const drop = ease(blk.s, blk.e, p)
    if (drop <= 0.001) continue
    const y = blk.stackY - (1 - drop) * 44
    const x = centerX + blk.dx - blk.w / 2
    box(x, y, blk.w, blk.h, 5, blk.color, ink, 2.4)
    // Solid masonry highlight
    box(x + 8, y + 6, blk.w - 16, 4, 2, '#ffffff44')
  }

  // Draw fragile upper debt blocks (2..6)
  // Before collapse: they pivot slightly around the top of block 1 (centerX + 18, blocks[1].stackY)
  const pivotX = centerX + 18
  const pivotY = blocks[1].stackY

  for (let i = 2; i < blocks.length; i++) {
    const blk = blocks[i]
    const drop = ease(blk.s, blk.e, p)
    if (drop <= 0.001) continue

    const bx = centerX + blk.dx
    const by = blk.stackY + blk.h / 2 - (1 - drop) * 56

    if (collapseU < 0.001) {
      // Intact but increasingly precarious & swaying
      const heightFactor = (i - 1) / 5
      ctx.save()
      ctx.translate(pivotX, pivotY)
      ctx.rotate(swayAngle * (0.5 + heightFactor * 0.8))
      ctx.translate(-pivotX, -pivotY)

      const rx = bx - blk.w / 2
      const ry = by - blk.h / 2
      box(rx, ry, blk.w, blk.h, 4, blk.color, ink, 2.4)
      // Hollow/fragile diagonal hatch stripe inside debt blocks to signal hollowness
      paint(
        `M${rx + 8} ${ry + blk.h - 4}L${rx + 18} ${ry + 4}M${rx + blk.w - 18} ${ry + blk.h - 4}L${rx + blk.w - 8} ${ry + 4}`,
        null,
        '#203f3b38',
        1.8
      )
      ctx.restore()
    } else {
      // Collapsing: staggered tipping & tumbling to the right onto the desk!
      const delay = (i - 2) * 0.06
      const t = Math.max(0, Math.min(1, (collapseU - delay) / (1 - delay)))
      // Smooth ballistic arc (gravity-like y, linear x)
      const easeOutX = 1 - (1 - t) * (1 - t)
      const fallT = t * t
      const landY = baseY - blk.h / 2 + blk.fallY
      const curX = bx + blk.fallX * easeOutX + settleU * 4 * (i - 1)
      const curCenterY = by + (landY - by) * fallT - Math.sin(t * Math.PI) * (16 + i * 3)
      const angle = blk.rot * easeOutX + settleU * 0.04

      // Soft ground shadow as block lands
      if (t > 0.35) {
        oval(curX, baseY + 3, blk.w * 0.42 * t, 5 * t, '#203f3b1e')
      }

      at(curX, curCenterY, () => {
        box(-blk.w / 2, -blk.h / 2, blk.w, blk.h, 4, blk.color, ink, 2.4)
        paint(
          `M${-blk.w / 2 + 8} ${blk.h / 2 - 4}L${-blk.w / 2 + 18} ${-blk.h / 2 + 4}`,
          null,
          '#203f3b38',
          1.8
        )
      }, angle)
    }
  }

  // Stress cracks / wobble arcs near the weak waist just before collapse
  const stressA = ease(.48, .60, p) * (1 - ease(.64, .70, p))
  if (stressA > 0.01) {
    ctx.save()
    ctx.globalAlpha = stressA
    paint(`M${centerX - 36} 214Q${centerX - 46} 226 ${centerX - 36} 238`, null, red, 2.4)
    paint(`M${centerX + 94} 188Q${centerX + 106} 202 ${centerX + 94} 216`, null, red, 2.4)
    ctx.restore()
  }

  // Gentle small breeze + tiny leaf from the left (explicitly SMALL trigger!)
  if (windU > 0.01) {
    const breezeAlpha = windU < 0.75 ? Math.min(1, windU * 3) : Math.max(0.35, 1 - (windU - 0.75) * 2.2)
    const wx = 84 + windU * 204
    ctx.save()
    ctx.globalAlpha = breezeAlpha
    // Two delicate curl wisps
    paint(
      `M${wx - 52} 174Q${wx - 22} 166 ${wx} 174Q${wx + 12} 178 ${wx + 6} 168`,
      null,
      teal,
      2.6
    )
    paint(
      `M${wx - 38} 190Q${wx - 12} 184 ${wx + 10} 190`,
      null,
      '#6aa89e',
      2.2
    )
    // Tiny falling leaf carried by the gentle puff
    const lx = wx + 18
    const ly = 166 + Math.sin(windU * Math.PI * 2) * 8 + settleU * 42
    at(lx, ly, () => {
      paint('M-9 0Q0 -8 10 0Q0 8 -9 0Z', '#7bb36e', ink, 1.8)
      paint('M-7 0H7', null, ink, 1.2)
    }, -0.3 + windU * 0.9)
    ctx.restore()
  }

  // Collapse impact dust clouds & fracture burst (clearly visible at p = 0.78!)
  if (collapseU > 0.45) {
    const dustU = ease(.69, .80, p)
    const dustFade = 1 - ease(.84, 1.0, p) * 0.45
    ctx.save()
    ctx.globalAlpha = dustU * dustFade
    // Fracture spark arcs at the waist where the tower snapped
    paint(`M${centerX + 46} 264L${centerX + 66} 252M${centerX + 54} 276L${centerX + 78} 272`, null, red, 2.8)
    // Soft warm dust puffs on the desk around fallen blocks
    oval(364, baseY - 10, 26 * dustU, 14 * dustU, '#d9cbb0cc')
    oval(438, baseY - 12, 32 * dustU, 16 * dustU, '#d9cbb0cc')
    oval(516, baseY - 8, 22 * dustU, 12 * dustU, '#d9cbb0cc')
    // Curved fall trajectory dashed arc from tower top to wreckage
    ctx.setLineDash([6, 5])
    paint(`M${centerX + 62} 182Q406 184 486 306`, null, red, 2.4)
    ctx.setLineDash([])
    paint('M477 298L487 308L492 294', null, red, 2.6)
    ctx.restore()
  }
}
