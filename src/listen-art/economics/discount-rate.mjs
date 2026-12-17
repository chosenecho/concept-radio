import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '右侧未来区域上下各放一箱完全等大的金币。上方低贴现率通道宽缓，未来金币折回今天仍堆得很高；下方高贴现率通道被赤红压杆陡峭收窄，同样那箱未来金币折回今天只剩矮矮一小堆，左侧虚线标出悬殊的现值落差。'
export const beats = [[0, 0], [2, .26], [4, .56], [6, .78]]

function drawCoinStack(ctx, b, cx, baseY, count, coinW, coinH, alpha = 1) {
  if (count <= 0 || alpha <= 0.01) return
  const { box, oval, paint } = b
  ctx.save()
  ctx.globalAlpha *= alpha
  const full = Math.floor(count)
  const frac = count - full
  const total = frac > 0.05 ? full + 1 : full
  for (let i = 0; i < total; i++) {
    const scale = i === full ? frac : 1
    const y = baseY - (i + 1) * coinH + (1 - scale) * coinH
    const h = coinH * scale
    box(cx - coinW / 2, y, coinW, h, 4, gold, ink, 2)
    if (h > 5) {
      paint(`M${cx - coinW / 2 + 8} ${y + h * 0.5}H${cx + coinW / 2 - 8}`, null, '#fff2b8', 1.6)
    }
  }
  // Top coin rim sheen
  if (total > 0) {
    const topY = baseY - count * coinH
    oval(cx, topY + 2, coinW * 0.44, 3.5, '#ffea99')
  }
  ctx.restore()
}

function drawFutureCrate(ctx, b, x, y, w, h) {
  const { box, paint } = b
  // Wooden crate holding identical future gold coins
  box(x, y, w, h, 8, '#f6ebd2', ink, 2.4)
  // Full stack of 7 identical gold coins inside
  drawCoinStack(ctx, b, x + w / 2, y + h - 8, 7, w - 24, 11.5, 1)
  // Front wooden slats framing the coins (identical on top & bottom)
  box(x + 4, y + h - 14, w - 8, 10, 3, '#d7b98b', ink, 1.8)
  paint(`M${x + 4} ${y + 12}H${x + w - 4}`, null, '#c9ab7e', 2)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Warm paper editorial backdrop & unified desk baseline
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  // Phase controls
  const dialU = ease(.14, .32, p)     // Discount-rate gate/slope sets into position
  const flowU = ease(.30, .72, p)     // Future coins travel left through the funnels into Present
  const compareA = ease(.68, .77, p)  // Final present-value height comparison callout

  // --- Vertical dashed boundary between TODAY (left) and FUTURE (right) ---
  ctx.save()
  ctx.setLineDash([6, 6])
  paint('M196 28V352', null, '#b6a88f', 2)
  paint('M466 28V352', null, '#b6a88f', 2)
  ctx.setLineDash([])
  ctx.restore()

  // Subtle top icon cues (zero text!): Left = solid sun/clock dot (Today), Right = distant horizon clock/arc (Future)
  oval(112, 34, 11, 11, paper, ink, 2.2)
  paint('M112 34V27M112 34L117 37', null, ink, 2.2)
  // Right: hourglass / future time icon
  paint('M530 24H552L541 35L552 46H530L541 35Z', '#f6ebd2', ink, 2)

  // Two horizontal lanes: Top = Low Discount Rate (teal), Bottom = High Discount Rate (red)
  const topBaseY = 178
  const botBaseY = 336

  // Lane shelves
  box(36, topBaseY, 568, 8, 4, '#d9cbb0', ink, 1.8)
  box(36, botBaseY, 568, 8, 4, '#d9cbb0', ink, 1.8)

  // --- RIGHT: Two IDENTICAL Future Gold Crates (same size, same 7 coins!) ---
  const crateX = 492, crateW = 96, crateH = 98
  drawFutureCrate(ctx, b, crateX, topBaseY - crateH, crateW, crateH)
  drawFutureCrate(ctx, b, crateX, botBaseY - crateH, crateW, crateH)

  // Equality ticks on the right edge linking both crates to prove identical future value
  paint(`M596 ${topBaseY - crateH}H604V${topBaseY}H596`, null, '#7a948e', 2)
  paint(`M596 ${botBaseY - crateH}H604V${botBaseY}H596`, null, '#7a948e', 2)

  // --- MIDDLE: Two Discounting Funnels / Perspective Convergers ---
  // Top funnel (Low discount rate): gentle taper from 88px (right) to 68px (left)
  const fRightX = 460, fLeftX = 212
  const topRightH = 88
  const topLeftH = 88 - dialU * 18 // 70px wide at left
  const topFunnelPath = `M${fRightX} ${topBaseY}L${fRightX} ${topBaseY - topRightH}L${fLeftX} ${topBaseY - topLeftH}L${fLeftX} ${topBaseY}Z`
  paint(topFunnelPath, '#32877c24', teal, 2.6)

  // Bottom funnel (High discount rate): steep aggressive compression from 88px (right) to 28px (left)
  const botRightH = 88
  const botLeftH = 88 - dialU * 60 // 28px narrow at left!
  const botFunnelPath = `M${fRightX} ${botBaseY}L${fRightX} ${botBaseY - botRightH}L${fLeftX} ${botBaseY - botLeftH}L${fLeftX} ${botBaseY}Z`
  paint(botFunnelPath, '#c04b2b22', red, 2.6)

  // Mechanical tilt-press arm above each funnel to show the rate setting physically
  // Top gentle teal press arm
  at(fRightX, topBaseY - topRightH, () => {
    const angle = Math.atan2(topRightH - topLeftH, fRightX - fLeftX)
    ctx.rotate(-angle)
    box(-252, -7, 252, 7, 3.5, teal, ink, 1.8)
    oval(0, -3, 7, 7, paper, ink, 2)
  })
  // Bottom steep red press arm + heavy weight pressing it down!
  at(fRightX, botBaseY - botRightH, () => {
    const angle = Math.atan2(botRightH - botLeftH, fRightX - fLeftX)
    ctx.rotate(-angle)
    box(-252, -8, 252, 8, 4, red, ink, 2)
    oval(0, -4, 7, 7, paper, ink, 2)
  })
  // Heavy red downward pressure chevron above bottom funnel slope
  if (dialU > 0.15) {
    ctx.save()
    ctx.globalAlpha = dialU
    paint('M318 226V254M309 245L318 256L327 245', null, red, 3.4)
    ctx.restore()
  }

  // --- Coins sliding right-to-left through both funnels ---
  const coinPackets = [0, 0.22, 0.44, 0.66]
  coinPackets.forEach((offset) => {
    const t = (flowU - offset) / 0.34
    if (t <= 0.02 || t >= 0.98) return
    const x = fRightX - t * (fRightX - fLeftX)
    const alpha = Math.sin(t * Math.PI)

    // Top coin: retains almost full size
    const topScale = 1 - t * 0.18 * dialU
    ctx.save()
    ctx.globalAlpha = alpha
    oval(x, topBaseY - 26 * topScale - 8, 14 * topScale, 9 * topScale, gold, ink, 1.8)
    ctx.restore()

    // Bottom coin: shrinks dramatically through steep red funnel!
    const botScale = 1 - t * 0.56 * dialU
    ctx.save()
    ctx.globalAlpha = alpha
    oval(x, botBaseY - 18 * botScale - 6, 14 * botScale, 9 * botScale, gold, ink, 1.8)
    ctx.restore()
  })

  // --- LEFT: Present Value Coin Piles (Today) ---
  // Top pile (low rate): accumulates up to 5.6 coins (tall!)
  // Bottom pile (high rate): accumulates up to only 2.0 coins (short!)
  const topCoins = flowU * 5.6
  const botCoins = flowU * 2.0

  // Reference ghost outline of the original 7-coin future height on BOTH left trays
  const fullH = 7 * 11.5
  ctx.save()
  ctx.setLineDash([4, 4])
  box(74, topBaseY - fullH, 76, fullH, 6, null, '#8ca39e', 1.8)
  box(74, botBaseY - fullH, 76, fullH, 6, null, '#8ca39e', 1.8)
  ctx.setLineDash([])
  ctx.restore()

  drawCoinStack(ctx, b, 112, topBaseY, topCoins, 64, 11.5, 1)
  drawCoinStack(ctx, b, 112, botBaseY, botCoins, 64, 11.5, 1)

  // --- Visual Shrinkage Comparison Callout (Crisp at p = 0.78) ---
  if (compareA > 0.01) {
    ctx.save()
    ctx.globalAlpha = compareA
    // Small gap on top (mild discounting)
    const topCurY = topBaseY - topCoins * 11.5
    const topFullY = topBaseY - fullH
    paint(`M56 ${topFullY}V${topCurY}`, null, teal, 3)
    paint(`M50 ${topCurY - 6}L56 ${topCurY}L62 ${topCurY - 6}`, null, teal, 2.4)

    // Huge shrinkage gap on bottom (steep discounting!)
    const botCurY = botBaseY - botCoins * 11.5
    const botFullY = botBaseY - fullH
    box(76, botFullY + 2, 72, botCurY - botFullY - 4, 4, '#c04b2b1a')
    paint(`M56 ${botFullY + 2}V${botCurY - 2}`, null, red, 3.6)
    paint(`M48 ${botCurY - 11}L56 ${botCurY - 1}L64 ${botCurY - 11}`, null, red, 3.2)
    ctx.restore()
  }
}
