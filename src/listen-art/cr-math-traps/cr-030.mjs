import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上方展示连续五次掷出红色正面硬币后，第六枚硬币依然是严格对半的红青五五开，没有反向补偿记忆；下方比例曲线从前期百分百正面出发，随着大量红青交替结果不断涌入并稀释偏差，曲线逐步贴近正中央的百分之五十理论期望虚线。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawHeadsCoin(b, cx, cy, r) {
  const { oval, paint } = b
  oval(cx, cy, r, r, red, ink, 2.4)
  oval(cx, cy, r * 0.72, r * 0.72, null, '#ffd8c9', 1.6)
  // Simple sun/diamond emblem for Heads (shape + color cue)
  const d = r * 0.36
  paint(`M${cx} ${cy - d}L${cx + d} ${cy}L${cx} ${cy + d}L${cx - d} ${cy}Z`, gold, ink, 1.4)
}

function drawTailsCoin(b, cx, cy, r) {
  const { oval, paint } = b
  oval(cx, cy, r, r, teal, ink, 2.2)
  oval(cx, cy, r * 0.72, r * 0.72, null, '#cdebe6', 1.4)
  paint(`M${cx - r * 0.32} ${cy}H${cx + r * 0.32}`, null, paper, 2.2)
}

function drawSplitCoin(ctx, b, cx, cy, r) {
  const { oval, paint } = b
  // Left half red (Heads)
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r, Math.PI * 0.5, Math.PI * 1.5)
  ctx.closePath()
  ctx.fillStyle = red
  ctx.fill()
  // Right half teal (Tails)
  ctx.beginPath()
  ctx.arc(cx, cy, r, -Math.PI * 0.5, Math.PI * 0.5)
  ctx.closePath()
  ctx.fillStyle = teal
  ctx.fill()
  ctx.restore()

  oval(cx, cy, r, r, null, ink, 2.6)
  paint(`M${cx} ${cy - r}V${cy + r}`, null, ink, 2.2)
}

// Deterministic sequence: starts with 5 Heads (1), followed by balanced independent-looking flips
const SEQUENCE = [
  1, 1, 1, 1, 1,
  0, 1, 0, 0, 1, 0, 0, 1, 0, 1,
  0, 0, 1, 0, 1, 0, 1, 0, 1, 0,
  0, 1, 0, 1, 1, 0, 0, 1, 0, 1,
  0, 1, 0, 0, 1, 1, 0, 0, 1, 0,
  1, 0, 1, 0, 0, 1, 0, 1, 0, 1,
]

// Precompute cumulative Heads proportion at every trial index
const RATIOS = []
let headsSum = 0
for (let i = 0; i < SEQUENCE.length; i++) {
  headsSum += SEQUENCE[i]
  RATIOS.push(headsSum / (i + 1))
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & tabletop
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // ================= TOP PANEL: 5 HEADS STREAK -> 6TH FLIP IS STILL 50/50 =================
  box(24, 18, 592, 102, 16, paper, '#cbbca0', 2.4)

  // 5 consecutive Red Heads coins on the left
  for (let i = 0; i < 5; i++) {
    const u = ease(0.02 + i * 0.036, 0.10 + i * 0.036, p)
    if (u <= 0.01) continue
    const cx = 64 + i * 50
    const cy = 69 - (1 - u) * 14
    ctx.save()
    ctx.globalAlpha = u
    drawHeadsCoin(b, cx, cy, 18)
    ctx.restore()
  }

  // Independent separator (dashed divider + forward arrow showing zero memory)
  const sepU = ease(0.22, 0.30, p)
  if (sepU > 0.01) {
    ctx.save()
    ctx.globalAlpha = sepU
    ctx.setLineDash([4, 4])
    paint('M318 32V106', null, '#a99d87', 2)
    ctx.setLineDash([])
    paint('M334 69H374M364 60L376 69L364 78', null, ink, 3.2)
    ctx.restore()
  }

  // 6th coin: strict 50/50 split coin + equal 50/50 balance bar
  const sixthU = ease(0.26, 0.40, p)
  if (sixthU > 0.01) {
    ctx.save()
    ctx.globalAlpha = sixthU
    const spinScaleX = 0.25 + 0.75 * sixthU
    ctx.translate(422, 69)
    ctx.scale(spinScaleX, 1)
    drawSplitCoin(ctx, b, 0, 0, 26)
    ctx.restore()

    // Balanced 50/50 probability bar beside the 6th coin
    ctx.save()
    ctx.globalAlpha = ease(0.32, 0.42, p)
    const bx = 472, by = 56, bw = 120, bh = 26
    box(bx, by, bw, bh, 13, '#e5dac3', ink, 2.2)
    box(bx + 2, by + 2, (bw - 4) / 2, bh - 4, 10, red)
    box(bx + 2 + (bw - 4) / 2, by + 2, (bw - 4) / 2, bh - 4, 10, teal)
    paint(`M${bx + bw / 2} ${by - 4}V${by + bh + 4}`, null, ink, 2.4)
    ctx.restore()
  }

  // ================= BOTTOM PANEL: LAW OF LARGE NUMBERS (DILUTION TO 50%) =================
  const botX = 24, botY = 134, botW = 592, botH = 188
  box(botX, botY, botW, botH, 16, paper, '#cbbca0', 2.4)

  const plotL = 82
  const plotR = 592
  const topY = 158   // 100% Heads
  const midY = 216   // 50% Expected
  const lowY = 274   // 0% Heads

  // Left axis coin anchors (top = red Heads, bottom = teal Tails, zero text)
  drawHeadsCoin(b, 52, topY, 11)
  drawTailsCoin(b, 52, lowY, 11)

  // Horizontal 50% theoretical expectation dashed line
  ctx.save()
  ctx.setLineDash([6, 5])
  paint(`M${plotL} ${midY}H${plotR}`, null, '#4d736d', 2.4)
  ctx.restore()
  // Soft target band around 50%
  box(plotL, midY - 8, plotR - plotL, 16, 4, '#32877c18')

  // Left vertical axis & bottom horizontal axis
  paint(`M${plotL} ${topY - 8}V${lowY + 8}`, null, '#b8ac95', 2)
  paint(`M${plotL} ${lowY + 8}H${plotR}`, null, '#b8ac95', 2)

  // Progressive running proportion curve from trial 5 -> trial 55
  const curveProg = ease(0.38, 0.74, p)
  const startIdx = 4 // starts right after the 5-heads streak (ratio = 1.0)
  const totalSteps = SEQUENCE.length - 1 - startIdx
  const curFloat = startIdx + curveProg * totalSteps
  const curMaxIdx = Math.floor(curFloat)

  // Initial point at trial 5 (100% Heads) appears with the 5 coins
  const initDotU = ease(0.16, 0.24, p)
  if (initDotU > 0.01) {
    ctx.save()
    ctx.globalAlpha = initDotU
    oval(plotL, topY, 6, 6, red, ink, 2)
    ctx.restore()
  }

  if (curveProg > 0.005) {
    ctx.save()
    ctx.beginPath()
    for (let i = startIdx; i <= curMaxIdx; i++) {
      const frac = (i - startIdx) / totalSteps
      const x = plotL + frac * (plotR - plotL)
      const y = lowY - RATIOS[i] * (lowY - topY)
      if (i === startIdx) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    if (curMaxIdx < SEQUENCE.length - 1) {
      const sub = curFloat - curMaxIdx
      const x0 = plotL + ((curMaxIdx - startIdx) / totalSteps) * (plotR - plotL)
      const x1 = plotL + ((curMaxIdx + 1 - startIdx) / totalSteps) * (plotR - plotL)
      const y0 = lowY - RATIOS[curMaxIdx] * (lowY - topY)
      const y1 = lowY - RATIOS[curMaxIdx + 1] * (lowY - topY)
      ctx.lineTo(x0 + (x1 - x0) * sub, y0 + (y1 - y0) * sub)
    }
    ctx.strokeStyle = ink
    ctx.lineWidth = 3.2
    ctx.lineJoin = 'round'
    ctx.stroke()

    // Leading dot at current curve tip
    const tipRatio = curMaxIdx < SEQUENCE.length - 1
      ? RATIOS[curMaxIdx] + (RATIOS[curMaxIdx + 1] - RATIOS[curMaxIdx]) * (curFloat - curMaxIdx)
      : RATIOS[SEQUENCE.length - 1]
    const tipX = plotL + curveProg * (plotR - plotL)
    const tipY = lowY - tipRatio * (lowY - topY)
    oval(tipX, tipY, 6.5, 6.5, gold, ink, 2.2)
    ctx.restore()
  }

  // Diluting trial bead ribbon along bottom of chart: 5 red beads on left + growing red/teal stream
  const ribbonY = 301
  const beadCount = 5 + Math.floor(curveProg * (SEQUENCE.length - 5))
  const beadStep = (plotR - plotL) / (SEQUENCE.length - 1)
  for (let i = 0; i < beadCount; i++) {
    if (i < 5 && initDotU <= 0.05) continue
    const bx = plotL + i * beadStep
    const isHead = SEQUENCE[i] === 1
    oval(bx, ribbonY, 3.6, 3.6, isHead ? red : teal, ink, 1)
  }

  // ================= BOTTOM TABLETOP RATIO COMPARISON =================
  // Left bar: Early 5 trials (100% Red)
  const earlyBarU = ease(0.16, 0.26, p)
  if (earlyBarU > 0.01) {
    ctx.save()
    ctx.globalAlpha = earlyBarU
    box(52, 355, 134, 24, 12, '#e5dac3', ink, 2)
    box(54, 357, 130, 20, 10, red)
    ctx.restore()
  }

  // Arrow showing dilution from small sample to large sample
  if (curveProg > 0.15) {
    ctx.save()
    ctx.globalAlpha = ease(0.42, 0.54, p)
    paint('M204 367H242M232 359L244 367L232 375', null, ink, 3)
    ctx.restore()
  }

  // Right bar: Large-sample accumulated ratio converging toward 50/50 center tick
  const finalRatio = curMaxIdx >= startIdx ? RATIOS[curMaxIdx] : 1
  const rBarX = 260, rBarY = 355, rBarW = 328, rBarH = 24
  box(rBarX, rBarY, rBarW, rBarH, 12, '#e5dac3', ink, 2)
  if (curveProg > 0.01) {
    const innerW = rBarW - 4
    const redW = innerW * finalRatio
    const tealW = innerW - redW
    box(rBarX + 2, rBarY + 2, Math.max(8, redW), rBarH - 4, 10, red)
    if (tealW > 4) {
      box(rBarX + 2 + redW, rBarY + 2, tealW, rBarH - 4, 10, teal)
    }
    paint(`M${rBarX + rBarW / 2} ${rBarY - 4}V${rBarY + rBarH + 4}`, null, ink, 2.6)
  }
}
