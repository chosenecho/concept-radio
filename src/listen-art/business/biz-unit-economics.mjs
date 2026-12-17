import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两张单位经济对比卡使用同一高度标尺：左卡红色获客成本柱明显高于青色客户回报柱，天平向亏本一侧倾倒并亮起红叉；右卡青色客户回报柱高达红色获客成本柱的三倍，健康盈利并亮起青色对勾。'
export const beats = [[0, 0], [2, .28], [4, .54], [6, .78]]

function drawCoinStackIcon(ctx, b, cx, cy, col) {
  const { oval, box } = b
  box(cx - 11, cy - 2, 22, 7, 3, col, ink, 1.8)
  oval(cx, cy - 2, 11, 3.5, '#ffefa8', ink, 1.6)
}

function drawUnitBar(ctx, b, x, baseY, w, h, fill, isThreeTier) {
  if (h <= 1) return
  const { box, paint } = b
  const y = baseY - h
  box(x, y, w, h, 8, fill, ink, 2.6)
  // Soft inner highlight strip
  if (h > 14) {
    box(x + 6, y + 6, 7, Math.max(4, h - 12), 3, '#ffffff3d')
  }
  // If 3-tier LTV bar, show crisp horizontal tier dividers every 50px so 3x is visually countable!
  if (isThreeTier) {
    if (h > 52) paint(`M${x + 3} ${baseY - 50}H${x + w - 3}`, null, '#ffffffaa', 2.4)
    if (h > 102) paint(`M${x + 3} ${baseY - 100}H${x + w - 3}`, null, '#ffffffaa', 2.4)
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm editorial backdrop + desk surface
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Two side-by-side comparison cards resting on the desk
  const cardY = 34, cardW = 266, cardH = 280
  const leftX = 38, rightX = 336

  oval(leftX + cardW / 2, 330, 122, 9, '#8c765830')
  oval(rightX + cardW / 2, 330, 122, 9, '#8c765830')

  box(leftX, cardY, cardW, cardH, 16, paper, ink, 3)
  box(rightX, cardY, cardW, cardH, 16, paper, ink, 3)

  // Color-coded card header strips (zero text)
  box(leftX + 18, cardY + 16, 44, 7, 3.5, red)
  box(leftX + 68, cardY + 16, 22, 7, 3.5, '#d9c9b2')
  box(rightX + 18, cardY + 16, 44, 7, 3.5, teal)
  box(rightX + 68, cardY + 16, 22, 7, 3.5, gold)

  // Shared ruler geometry across BOTH cards (1 unit = 50px, 3 units = 150px)
  const baseY = 268
  const unitH = 50
  const barW = 62

  // Draw identical horizontal ruler lines (1x, 2x, 3x) inside both cards
  ;[leftX, rightX].forEach((cx0) => {
    for (let u = 1; u <= 3; u++) {
      const gy = baseY - u * unitH
      ctx.save()
      ctx.setLineDash([5, 5])
      paint(`M${cx0 + 24} ${gy}H${cx0 + cardW - 24}`, null, '#d5c9b0', 1.6)
      ctx.restore()
    }
    // Baseline floor inside card
    paint(`M${cx0 + 20} ${baseY}H${cx0 + cardW - 20}`, null, ink, 2.8)
  })

  // =========================================================================
  // LEFT CARD: UNHEALTHY UNIT ECONOMICS (Red CAC > Teal LTV -> Loss / Red X)
  // =========================================================================
  const lCacU = ease(.06, .22, p)
  const lLtvU = ease(.14, .30, p)
  const lJudgeU = ease(.28, .38, p)

  const lCacX = leftX + 48
  const lLtvX = leftX + 156
  const lCacH = 114 * lCacU   // > 2 units tall (heavy acquisition cost!)
  const lLtvH = 50 * lLtvU    // only 1 unit tall (weak return!)

  drawUnitBar(ctx, b, lCacX, baseY, barW, lCacH, grad(lCacX, baseY - 114, lCacX, baseY, '#d95b38', red), false)
  drawUnitBar(ctx, b, lLtvX, baseY, barW, lLtvH, grad(lLtvX, baseY - 50, lLtvX, baseY, '#49a69a', teal), false)

  // Small top icons above left bars (red outbound arrow for CAC, teal coin for LTV)
  if (lCacU > 0.4) {
    const ty = baseY - lCacH - 18
    oval(lCacX + barW / 2, ty, 11, 11, '#fdf2ee', red, 2.2)
    paint(`M${lCacX + barW / 2} ${ty + 5}V${ty - 5}M${lCacX + barW / 2 - 4} ${ty - 1}L${lCacX + barW / 2} ${ty - 6}L${lCacX + barW / 2 + 4} ${ty - 1}`, null, red, 2.2)
  }
  if (lLtvU > 0.4) {
    drawCoinStackIcon(ctx, b, lLtvX + barW / 2, baseY - lLtvH - 12, teal)
  }

  // Tilted red imbalance beam connecting the two bar tops (clearly tilted down toward right deficit!)
  if (lJudgeU > 0.02) {
    ctx.save()
    ctx.globalAlpha = lJudgeU
    const x1 = lCacX + barW / 2, y1 = baseY - lCacH - 2
    const x2 = lLtvX + barW / 2, y2 = baseY - lLtvH - 2
    // Dashed horizontal overhang from tall red bar showing the loss deficit
    ctx.setLineDash([4, 4])
    paint(`M${lCacX + barW + 2} ${baseY - 114}H${lLtvX + barW}`, null, red, 2)
    ctx.setLineDash([])
    // Downward red deficit arrow inside the shortfall zone
    paint(`M${x2} ${baseY - 108}V${baseY - 70}M${x2 - 8} ${baseY - 80}L${x2} ${baseY - 68}L${x2 + 8} ${baseY - 80}`, null, red, 3.2)
    // Subtle baseline fulcrum dot
    oval((x1 + x2) / 2, baseY + 14, 14, 4, '#c04b2b33')
    ctx.restore()
  }

  // Small icon legend pips below left card baseline (red dot left, teal dot right)
  oval(lCacX + barW / 2, 290, 6.5, 6.5, red, ink, 1.8)
  oval(lLtvX + barW / 2, 290, 6.5, 6.5, teal, ink, 1.8)

  // Red X verdict badge on the desk below left card
  if (lJudgeU > 0.02) {
    ctx.save()
    ctx.globalAlpha = lJudgeU
    const lx = leftX + cardW / 2
    oval(lx, 358, 19, 19, '#fdf2ee', red, 3)
    paint(`M${lx - 8} 350L${lx + 8} 366M${lx + 8} 350L${lx - 8} 366`, null, red, 3.4)
    ctx.restore()
  }

  // =========================================================================
  // RIGHT CARD: HEALTHY UNIT ECONOMICS (Teal LTV = 3x Red CAC -> Teal Check!)
  // =========================================================================
  const rCacU = ease(.40, .52, p)
  const rLtvU = ease(.46, .70, p)
  const rJudgeU = ease(.66, .76, p)

  const rCacX = rightX + 48
  const rLtvX = rightX + 156
  const rCacH = unitH * rCacU         // exact 1 unit (50px)
  const rLtvH = unitH * 3 * rLtvU     // exact 3 units (150px = 3x CAC!)

  drawUnitBar(ctx, b, rCacX, baseY, barW, rCacH, grad(rCacX, baseY - 50, rCacX, baseY, '#d95b38', red), false)
  drawUnitBar(ctx, b, rLtvX, baseY, barW, rLtvH, grad(rLtvX, baseY - 150, rLtvX, baseY, '#49a69a', teal), true)

  // Dashed 1x baseline reference line from red CAC top across the 3-tier teal LTV bar
  if (rCacU > 0.6) {
    ctx.save()
    ctx.globalAlpha = ease(.46, .58, p)
    ctx.setLineDash([4, 4])
    paint(`M${rCacX + barW + 2} ${baseY - unitH}H${rLtvX - 2}`, null, ink, 2)
    ctx.setLineDash([])
    ctx.restore()
  }

  // Top icons above right bars
  if (rCacU > 0.4) {
    const ty = baseY - rCacH - 18
    oval(rCacX + barW / 2, ty, 11, 11, '#fdf2ee', red, 2.2)
    paint(`M${rCacX + barW / 2} ${ty + 5}V${ty - 5}M${rCacX + barW / 2 - 4} ${ty - 1}L${rCacX + barW / 2} ${ty - 6}L${rCacX + barW / 2 + 4} ${ty - 1}`, null, red, 2.2)
  }
  if (rLtvU > 0.35) {
    drawCoinStackIcon(ctx, b, rLtvX + barW / 2, baseY - rLtvH - 12, gold)
  }

  // Golden rising profit spark & 3-tier indicator pips alongside the towering LTV bar
  if (rJudgeU > 0.02) {
    ctx.save()
    ctx.globalAlpha = rJudgeU
    // 3 little golden pips stacked beside the 3 tiers of LTV to visually emphasize 3x!
    for (let k = 0; k < 3; k++) {
      oval(rLtvX + barW + 14, baseY - 25 - k * unitH, 4.5, 4.5, gold, ink, 1.6)
    }
    // Upward golden profit arrow between CAC top and LTV top
    const mx = rightX + 132
    paint(`M${mx} ${baseY - unitH - 8}V${baseY - unitH * 3 + 6}M${mx - 7} ${baseY - unitH * 3 + 16}L${mx} ${baseY - unitH * 3 + 4}L${mx + 7} ${baseY - unitH * 3 + 16}`, null, gold, 3.2)
    ctx.restore()
  }

  // Small icon legend pips below right card baseline
  oval(rCacX + barW / 2, 290, 6.5, 6.5, red, ink, 1.8)
  oval(rLtvX + barW / 2, 290, 6.5, 6.5, teal, ink, 1.8)

  // Teal Checkmark verdict badge on the desk below right card
  if (rJudgeU > 0.02) {
    ctx.save()
    ctx.globalAlpha = rJudgeU
    const rx = rightX + cardW / 2
    oval(rx, 358, 19, 19, '#eaf7f4', teal, 3)
    paint(`M${rx - 9} 358L${rx - 2} 365L${rx + 10} 350`, null, teal, 3.6)
    ctx.restore()
  }
}
