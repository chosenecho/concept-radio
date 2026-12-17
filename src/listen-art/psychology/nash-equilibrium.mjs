import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '十位泳客均匀排在阳光海滩上，青色和红棕色两家冷饮摊起初分居左右两端各服务五人。青摊先往中间挪抢走客流，红摊随即跟进反抢，直到两家背靠背挤在海滩正中。红摊试探独自退开时立刻丢掉客人被弹回，正中亮起金色挂锁将两摊稳稳锁死在中间。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function drawStall(b, cx, y, roofColor, stripeColor, facing) {
  const { box, oval, paint } = b
  // Shadow
  oval(cx, y + 36, 32, 7, '#203f3b22')
  // Cart body
  box(cx - 24, y + 2, 48, 28, 6, paper, ink, 2.4)
  // Counter band
  box(cx - 21, y + 10, 42, 9, 3, roofColor)
  // Wheels
  oval(cx - 14, y + 32, 7, 7, ink, paper, 1.8)
  oval(cx + 14, y + 32, 7, 7, ink, paper, 1.8)
  // Canopy poles
  paint(`M${cx - 20} ${y + 2}V${y - 24}M${cx + 20} ${y + 2}V${y - 24}`, null, ink, 2.6)
  // Striped awning canopy
  paint(`M${cx - 32} ${y - 18}L${cx - 24} ${y - 38}H${cx + 24}L${cx + 32} ${y - 18}Z`, roofColor, ink, 2.4)
  // Vertical stripes on canopy
  paint(`M${cx - 10} ${y - 37}L${cx - 13} ${y - 19}M${cx + 10} ${y - 37}L${cx + 13} ${y - 19}`, null, stripeColor, 4)
  // Tiny ice-cream cone emblem on counter (pure geometric, zero text)
  const coneX = cx + facing * 8
  paint(`M${coneX - 4} ${y - 2}L${coneX} ${y + 7}L${coneX + 4} ${y - 2}Z`, gold, ink, 1.6)
  oval(coneX, y - 5, 4.5, 4.5, paper, ink, 1.6)
}

function drawBeachgoer(b, cx, y, ownerColor) {
  const { box, oval } = b
  // Towel mat tinted with the stall they walk to
  box(cx - 14, y + 18, 28, 8, 4, ownerColor, ink, 1.8)
  // Seated beachgoer silhouette
  oval(cx, y + 10, 10, 9, ownerColor, ink, 2)
  oval(cx, y - 3, 7, 7, '#f5cfa8', ink, 2)
}

function drawLock(ctx, b, cx, cy, alpha) {
  if (alpha <= 0.01) return
  const { box, oval, paint, at } = b
  ctx.save()
  ctx.globalAlpha = alpha
  const s = 0.78 + 0.22 * alpha
  at(cx, cy, () => {
    // Glowing halo
    oval(0, 0, 26, 26, '#fff5d1', gold, 2.6)
    // Shackle
    paint('M-8 -4V-11C-8 -16 8 -16 8 -11V-4', null, ink, 3.6)
    // Lock body
    box(-12, -4, 24, 18, 4, gold, ink, 2.4)
    // Keyhole
    oval(0, 3, 2.8, 2.8, ink)
    paint('M0 5V9', null, ink, 2.4)
  }, 0, s)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Sky & Sea backdrop
  box(0, 0, 640, 134, 0, grad(0, 0, 0, 134, '#ddeae2', '#eef1e4'))
  // Calm sea strip with subtle wave
  box(0, 134, 640, 50, 0, grad(0, 134, 0, 184, '#92c7be', '#b5dcd4'))
  paint('M0 156Q80 148 160 156T320 156T480 156T640 156', null, '#ffffff77', 2.4)
  paint('M0 174Q80 168 160 174T320 174T480 174T640 174', null, '#ffffff99', 2.4)

  // Warm sandy beach
  box(0, 184, 640, 216, 0, '#eadcc3')
  paint('M0 184H640', null, '#d4c19e', 2.4)
  // Soft sun in upper left
  oval(76, 56, 22, 22, '#f6d88a', '#e8b94d', 2)

  // --- Positions of the Two Stalls (strictly deterministic from p) ---
  // Beach active span: x in [56, 584], center = 320
  // Initial: Teal at 146 (1/4), Red at 494 (3/4)
  // Step 1 (0.16..0.34): Teal moves right toward center (146 -> 278) to grab middle customers!
  // Step 2 (0.32..0.52): Red counter-moves left toward center (494 -> 352) to steal back!
  // Step 3 (0.48..0.56): Teal nudges right to 288, back-to-back with Red at 352!
  // Step 4 (0.56..0.64): Red tests moving unilaterally right (352 -> 464) -> loses customer!
  // Step 5 (0.67..0.74): Red snaps straight back to 352 -> LOCKED at center!
  const tealX = 146
    + ease(.16, .34, p) * 132
    + ease(.46, .55, p) * 10

  const redTestOut = ease(.56, .64, p)
  const redTestBack = ease(.67, .74, p)
  const redX = 494
    - ease(.32, .52, p) * 142
    + (redTestOut - redTestBack) * 112

  const midX = (tealX + redX) / 2
  const lockA = ease(.73, .78, p)

  // --- 10 Uniformly Spaced Beachgoers (Fixed Ruler along y = 312) ---
  const visitors = []
  let tealCount = 0
  let redCount = 0
  for (let i = 0; i < 10; i++) {
    const vx = 68 + i * 56
    const isTeal = vx <= midX
    if (isTeal) tealCount++
    else redCount++
    visitors.push({ x: vx, isTeal })
  }

  // --- Customer Share Bar at Top Center (Same-Scale Count Comparison!) ---
  const barX = 170, barY = 36, barW = 300, barH = 26
  box(barX - 4, barY - 4, barW + 8, barH + 8, 12, paper, ink, 2.4)
  const tealW = (tealCount / 10) * barW
  const redW = (redCount / 10) * barW
  if (tealW > 0) box(barX, barY, tealW, barH, [8, 0, 0, 8], teal)
  if (redW > 0) box(barX + tealW, barY, redW, barH, [0, 8, 8, 0], red)
  // 10 subtle unit notches so counts (5v5, 7v3, 5v5) are immediately countable without digits!
  for (let i = 1; i < 10; i++) {
    const nx = barX + i * (barW / 10)
    paint(`M${nx} ${barY + 3}V${barY + barH - 3}`, null, '#fffae988', i === 5 ? 2.6 : 1.4)
  }

  // --- Territory Tint Bands on the Sand ---
  box(44, 286, Math.max(0, midX - 44), 62, [10, 0, 0, 10], '#32877c26')
  box(midX, 286, Math.max(0, 596 - midX), 62, [0, 10, 10, 0], '#c04b2b26')

  // Moving territory divider line
  ctx.save()
  ctx.setLineDash([7, 5])
  paint(`M${midX} 194V356`, null, ink, 2.4)
  ctx.restore()

  // --- Draw Beachgoers ---
  visitors.forEach((v) => {
    drawBeachgoer(b, v.x, 314, v.isTeal ? teal : red)
  })

  // --- Unilateral Deviation Cue:
  // 1) While Red is out testing (p ∈ [0.60, 0.70]): show floating Red X cleanly ABOVE its roof (zero overlap!)
  const testWarnA = ease(.60, .64, p) * (1 - ease(.67, .70, p))
  if (testWarnA > 0.02) {
    ctx.save()
    ctx.globalAlpha = testWarnA
    oval(redX, 160, 14, 14, red, paper, 2.2)
    paint(`M${redX - 5.5} 154.5L${redX + 5.5} 165.5M${redX + 5.5} 154.5L${redX - 5.5} 165.5`, null, paper, 2.8)
    ctx.restore()
  }

  // 2) Once Red snaps back past x <= 426 (p >= 0.71): leave dashed ghost + X at x=464 & curved return arrow
  //    Arrow tip stops cleanly at (396, 174), leaving wide clearance from Red canopy top-right (376, 190)!
  const devGhost = ease(.71, .76, p)
  if (devGhost > 0.02) {
    ctx.save()
    ctx.globalAlpha = devGhost * 0.78
    // Dashed ghost outline of Red's failed unilateral retreat position (x ∈ [440, 488])
    ctx.setLineDash([5, 4])
    box(440, 200, 48, 50, 8, '#fae5de55', red, 2.2)
    ctx.setLineDash([])
    // Curved arrow showing "move away -> lose customers -> snap back!" with clean margin above canopy
    paint('M464 188Q432 152 396 174', null, red, 3)
    paint('M403 163L394 175L409 175', null, red, 3)
    // Red X centered inside the vacated retreat zone
    oval(464, 224, 13, 13, red, paper, 2)
    paint('M459 219L469 229M469 219L459 229', null, paper, 2.6)
    ctx.restore()
  }

  // --- Movement Direction Arrows during Convergence (0.16..0.54) ---
  const moveCue = ease(.16, .22, p) * (1 - ease(.50, .56, p))
  if (moveCue > 0.02) {
    ctx.save()
    ctx.globalAlpha = moveCue
    paint(`M${tealX + 36} 226H${tealX + 60}`, null, teal, 3.2)
    paint(`M${tealX + 52} 219L${tealX + 62} 226L${tealX + 52} 233`, null, teal, 3.2)
    if (p > 0.30) {
      paint(`M${redX - 36} 226H${redX - 60}`, null, red, 3.2)
      paint(`M${redX - 52} 219L${redX - 62} 226L${redX - 52} 233`, null, red, 3.2)
    }
    ctx.restore()
  }

  // --- Draw Both Ice-Cream Stalls ---
  drawStall(b, tealX, 228, teal, '#7ec2b7', 1)
  drawStall(b, redX, 228, red, '#e69f88', -1)

  // --- Golden Equilibrium Lock between Back-to-Back Stalls (clear at p = 0.78) ---
  drawLock(ctx, b, 320, 146, lockA)
}
