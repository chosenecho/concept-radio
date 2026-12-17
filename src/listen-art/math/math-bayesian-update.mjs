import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '同一水平标尺分上中下三层：上方是宽而平的青色先验猜测分布山峰，中层右侧落下一簇密集的金色新证据圆点，下方后验分布山峰随证据从左侧滑向右侧，同时明显收窄变尖，与淡青色先验虚影形成鲜明对照。'
export const beats = [[0, 0], [2, .24], [4, .50], [6, .78]]

const X0 = 64, X1 = 576
const PRIOR_MU = 224
const EVID_MU = 442
const POST_MU = 408

// Deterministic cluster of 9 golden evidence samples concentrated on the right
const EVIDENCE_DOTS = [
  { x: 442, dy: 0 },
  { x: 422, dy: -6 },
  { x: 462, dy: -4 },
  { x: 432, dy: 6 },
  { x: 452, dy: 5 },
  { x: 408, dy: 1 },
  { x: 474, dy: 2 },
  { x: 438, dy: -12 },
  { x: 448, dy: -10 },
]

function drawBell(ctx, b, baseY, mu, sig, amp, fill, stroke, strokeW = 3, dashed = false) {
  const { paint } = b
  let area = `M${X0} ${baseY}`
  let top = ''
  for (let x = X0; x <= X1; x += 4) {
    const y = baseY - amp * Math.exp(-0.5 * ((x - mu) / sig) ** 2)
    area += `L${x} ${y.toFixed(1)}`
    top += (x === X0 ? 'M' : 'L') + `${x} ${y.toFixed(1)}`
  }
  area += `L${X1} ${baseY}Z`

  if (fill) paint(area, fill)
  ctx.save()
  if (dashed) ctx.setLineDash([6, 5])
  paint(top, null, stroke, strokeW)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Three horizontal tier cards sharing the exact same X scale
  const priorBase = 110
  const evidMid = 166
  const postBase = 308

  box(44, 24, 552, 98, 12, paper, '#c9b896', 2)
  box(44, 136, 552, 58, 12, '#faf3de', '#d8c59d', 2)
  box(44, 208, 552, 112, 12, paper, ink, 2.6)

  // Shared vertical alignment guides (prior center vs evidence center)
  ctx.save()
  ctx.setLineDash([4, 5])
  paint(`M${PRIOR_MU} 32V${postBase}`, null, '#32877c44', 1.8)
  const evidGuideA = ease(0.22, 0.36, p)
  if (evidGuideA > 0.01) {
    ctx.globalAlpha = evidGuideA
    paint(`M${EVID_MU} 138V${postBase}`, null, '#efae3988', 2)
  }
  ctx.restore()

  // --- TOP TIER: PRIOR (wide & flat teal bell, rock-steady reference) ---
  paint(`M${X0} ${priorBase}H${X1}`, null, '#203f3b55', 2)
  drawBell(ctx, b, priorBase, PRIOR_MU, 74, 58, '#32877c33', teal, 3)
  // Wide span bracket under prior peak indicating uncertainty
  paint(`M${PRIOR_MU - 74} ${priorBase - 26}H${PRIOR_MU + 74}`, null, '#32877c66', 2)
  oval(PRIOR_MU, priorBase - 58, 5, 5, teal, ink, 1.8)

  // --- MIDDLE TIER: NEW EVIDENCE (cluster of golden dots dropping on the right) ---
  paint(`M${X0} ${evidMid}H${X1}`, null, '#c9b896', 2)
  // Subtle funnel glow behind evidence cluster
  const clusterA = ease(0.24, 0.44, p)
  if (clusterA > 0.01) {
    ctx.save()
    ctx.globalAlpha = clusterA * 0.45
    oval(EVID_MU, evidMid, 52, 20, '#f5d27a')
    ctx.restore()
  }

  EVIDENCE_DOTS.forEach((d, i) => {
    const start = 0.14 + i * 0.028
    const dropU = ease(start, start + 0.14, p)
    if (dropU <= 0.01) return
    const y = evidMid + d.dy - (1 - dropU) * 38
    ctx.save()
    ctx.globalAlpha = Math.min(1, dropU * 1.4)
    oval(d.x, y, 7, 7, gold, ink, 2)
    oval(d.x - 2, y - 2, 2, 2, paper)
    ctx.restore()
  })

  // Downward golden pull arrows from evidence tier into posterior tier
  const pullA = ease(0.34, 0.48, p)
  if (pullA > 0.01) {
    ctx.save()
    ctx.globalAlpha = pullA
    paint(`M${EVID_MU} 192V214M${EVID_MU - 7} 207L${EVID_MU} 215L${EVID_MU + 7} 207`, null, gold, 3.4)
    ctx.restore()
  }

  // --- BOTTOM TIER: POSTERIOR (slides right & narrows sharply!) ---
  paint(`M${X0} ${postBase}H${X1}`, null, ink, 2.4)

  // Ghost dashed outline of prior in bottom tier for immediate side-by-side comparison
  drawBell(ctx, b, postBase, PRIOR_MU, 74, 58, '#32877c12', '#32877c88', 2.2, true)

  const shiftU = ease(0.36, 0.72, p)
  const curMu = PRIOR_MU + (POST_MU - PRIOR_MU) * shiftU
  const curSig = 74 + (29 - 74) * shiftU
  const curAmp = 58 + (86 - 58) * shiftU

  drawBell(
    ctx, b, postBase, curMu, curSig, curAmp,
    grad(curMu, postBase - curAmp, curMu, postBase, '#e07a52cc', '#efae3944'),
    red, 3.4
  )
  // Peak pin on posterior summit
  oval(curMu, postBase - curAmp, 6, 6, gold, ink, 2.2)

  // Horizontal shift arrow from prior peak to posterior peak
  if (shiftU > 0.18) {
    const arrowA = ease(0.44, 0.62, p)
    ctx.save()
    ctx.globalAlpha = arrowA
    const ay = postBase - 68
    const ax0 = PRIOR_MU + 14
    const ax1 = curMu - 36
    if (ax1 > ax0 + 14) {
      paint(`M${ax0} ${ay}H${ax1.toFixed(1)}M${(ax1 - 9).toFixed(1)} ${ay - 7}L${ax1.toFixed(1)} ${ay}L${(ax1 - 9).toFixed(1)} ${ay + 7}`, null, red, 3.2)
    }
    ctx.restore()
  }

  // Inward squeeze arrows around narrowed posterior peak once updated (solid at p=0.78)
  const squeezeA = ease(0.60, 0.74, p)
  if (squeezeA > 0.01) {
    ctx.save()
    ctx.globalAlpha = squeezeA
    const sy = postBase - 46
    const lx = curMu - curSig - 24
    const rx = curMu + curSig + 24
    paint(`M${lx.toFixed(1)} ${sy}H${(lx + 16).toFixed(1)}M${(lx + 10).toFixed(1)} ${sy - 5}L${(lx + 16).toFixed(1)} ${sy}L${(lx + 10).toFixed(1)} ${sy + 5}`, null, teal, 2.6)
    paint(`M${rx.toFixed(1)} ${sy}H${(rx - 16).toFixed(1)}M${(rx - 10).toFixed(1)} ${sy - 5}L${(rx - 16).toFixed(1)} ${sy}L${(rx - 10).toFixed(1)} ${sy + 5}`, null, teal, 2.6)
    ctx.restore()
  }

  // Bottom tabletop summary scale: wide teal bar -> narrow tall red-gold marker shifted right
  box(PRIOR_MU - 56, 354, 112, 12, 6, '#32877c44', teal, 2)
  const postBarA = ease(0.56, 0.72, p)
  if (postBarA > 0.01) {
    ctx.save()
    ctx.globalAlpha = postBarA
    paint(`M${PRIOR_MU + 64} 360H${POST_MU - 36}M${POST_MU - 43} 354L${POST_MU - 35} 360L${POST_MU - 43} 366`, null, gold, 3)
    box(POST_MU - 24, 351, 48, 18, 9, '#f3c5a6', red, 2.6)
    oval(POST_MU, 360, 5, 5, gold, ink, 1.8)
    ctx.restore()
  }
}
