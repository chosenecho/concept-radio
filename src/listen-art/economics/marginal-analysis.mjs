import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '桌面同基线上依次投入五步，每步左侧青绿柱代表新增收益且逐级变矮，右侧赤红柱代表新增成本且逐级变高。第四步两柱齐平，右侧金色总净收益柱触及最高虚线；强行投入第五步后红柱反超绿柱，总净收益柱顶部被赤红亏损啃掉一截。'
export const beats = [[0, 0], [2, .28], [4, .56], [6, .78]]

// 5 marginal steps: Marginal Benefit (teal) declines, Marginal Cost (red) rises
// Step 4 (index 3) is the exact optimum MB == MC; Step 5 (index 4) has MC > MB (loss!)
const steps = [
  { mb: 146, mc: 28,  s: .04, e: .15 }, // net +118
  { mb: 112, mc: 46,  s: .16, e: .27 }, // net +66
  { mb: 86,  mc: 66,  s: .28, e: .39 }, // net +20
  { mb: 74,  mc: 74,  s: .41, e: .53 }, // net 0 (OPTIMAL STOP)
  { mb: 50,  mc: 108, s: .58, e: .70 }, // net -58 (OVER-INVESTMENT LOSS)
]

function drawCrown(ctx, b, cx, cy, scale = 1, alpha = 1) {
  if (alpha <= 0.01) return
  const { paint } = b
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(cx, cy)
  ctx.scale(scale, scale)
  paint('M-15 9L-18 -7L-6 1L0 -11L6 1L18 -7L15 9Z', gold, ink, 2)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & unified desk baseline
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  const baseY = 352
  const startX = 46
  const stepGap = 76
  const barW = 28

  // Subtle vertical divider separating per-step marginal pairs (left) from total net pile (right)
  ctx.save()
  ctx.setLineDash([5, 6])
  paint('M444 48V352', null, '#bdae94', 2)
  ctx.setLineDash([])
  ctx.restore()

  // Compute cumulative net profit (scaled to pixels for the right total bar)
  const scaleNet = 0.88
  let cumNet = 0
  let peakNet = 0
  const maxPossiblePeak = (118 + 66 + 20) * scaleNet

  steps.forEach((st, idx) => {
    const u = ease(st.s, st.e, p)
    const gx = startX + idx * stepGap

    // Step pedestal tick on desk
    box(gx + 2, baseY + 10, barW * 2 + 2, 7, 3.5, u > 0.05 ? '#bfa988' : '#dacbb0')

    if (u <= 0.001) return

    const mbH = st.mb * u
    const mcH = st.mc * u
    const netDelta = (st.mb - st.mc) * u
    cumNet += netDelta * scaleNet
    if (idx <= 3) peakNet += Math.max(0, netDelta) * scaleNet

    // Subtle highlight card behind Step 4 (optimal) and Step 5 (overstep)
    if (idx === 3) {
      const optA = ease(.48, .58, p)
      ctx.save()
      ctx.globalAlpha = optA
      box(gx - 7, baseY - st.mb - 50, barW * 2 + 20, st.mb + 50, 12, '#fff9e6', gold, 2.6)
      ctx.restore()
    } else if (idx === 4) {
      const lossA = ease(.64, .74, p)
      ctx.save()
      ctx.globalAlpha = lossA
      box(gx - 7, baseY - st.mc - 24, barW * 2 + 20, st.mc + 24, 12, '#fdf0ec', red, 2.2)
      ctx.restore()
    }

    // Left bar of pair: Marginal Benefit (teal)
    box(gx, baseY - mbH, barW, mbH, [6, 6, 0, 0], teal, ink, 2.2)
    if (mbH > 16) {
      box(gx + 5, baseY - mbH + 5, barW - 10, 4, 2, '#ffffff44')
    }

    // Right bar of pair: Marginal Cost (red)
    const rx = gx + barW + 4
    box(rx, baseY - mcH, barW, mcH, [6, 6, 0, 0], red, ink, 2.2)
    if (mcH > 16) {
      box(rx + 5, baseY - mcH + 5, barW - 10, 4, 2, '#ffffff38')
    }

    // Step 4: horizontal equality dashed line + golden crown showing MB == MC
    if (idx === 3) {
      const eqA = ease(.50, .58, p)
      if (eqA > 0.01) {
        ctx.save()
        ctx.globalAlpha = eqA
        const eqY = baseY - st.mb
        ctx.setLineDash([4, 3])
        paint(`M${gx - 6} ${eqY}H${rx + barW + 6}`, null, gold, 2.6)
        ctx.setLineDash([])
        drawCrown(ctx, b, gx + barW + 2, eqY - 26, 0.92, eqA)
        ctx.restore()
      }
    }

    // Step 5: excess cost over benefit highlighted with downward warning arrow
    if (idx === 4 && u > 0.65) {
      const overA = ease(.66, .75, p)
      const excessTop = baseY - st.mc
      const mbTop = baseY - st.mb
      ctx.save()
      ctx.globalAlpha = overA
      // Dashed horizontal line at MB height across the taller MC bar
      ctx.setLineDash([4, 3])
      paint(`M${gx - 2} ${mbTop}H${rx + barW + 4}`, null, ink, 2)
      ctx.setLineDash([])
      // Bright warning hatch on the excess red portion
      for (let hy = excessTop + 8; hy < mbTop - 4; hy += 11) {
        paint(`M${rx + 4} ${hy + 6}L${rx + barW - 4} ${hy}`, null, '#ffdf8c', 2.2)
      }
      ctx.restore()
    }
  })

  // Subtle connecting trend curves across tops of MB (teal) and MC (red) once steps appear
  const trendA = ease(.44, .56, p)
  if (trendA > 0.01) {
    ctx.save()
    ctx.globalAlpha = trendA * 0.55
    let mbPath = ''
    let mcPath = ''
    steps.forEach((st, idx) => {
      const u = ease(st.s, st.e, p)
      if (u < 0.8) return
      const mx = startX + idx * stepGap + barW / 2
      const rx = startX + idx * stepGap + barW + 4 + barW / 2
      mbPath += (mbPath ? 'L' : 'M') + `${mx} ${baseY - st.mb - 6}`
      mcPath += (mcPath ? 'L' : 'M') + `${rx} ${baseY - st.mc - 6}`
    })
    if (mbPath) paint(mbPath, null, teal, 2.4)
    if (mcPath) paint(mcPath, null, red, 2.4)
    ctx.restore()
  }

  // --- Right Panel: Cumulative Total Net Profit Column (same baseline y = 352) ---
  const totX = 486
  const totW = 94
  const totH = Math.max(0, cumNet)
  const peakY = baseY - maxPossiblePeak

  // Background guide container for total column
  box(totX - 8, 128, totW + 16, baseY - 128, [12, 12, 0, 0], '#f6eedb', '#d3c4a8', 2)

  // Current cumulative net profit bar (gold)
  if (totH > 1) {
    box(totX, baseY - totH, totW, totH, [8, 8, 0, 0], gold, ink, 2.6)
    // Coin-like horizontal segment lines inside gold pile
    for (let sy = baseY - 22; sy > baseY - totH + 10; sy -= 22) {
      paint(`M${totX + 8} ${sy}H${totX + totW - 8}`, null, '#d48d1e', 1.8)
    }
    box(totX + 10, baseY - totH + 7, totW - 20, 5, 2.5, '#fff4c2aa')
  }

  // Peak line locked at Step 4 (optimal stop!)
  const peakLockA = ease(.48, .56, p)
  if (peakLockA > 0.01) {
    ctx.save()
    ctx.globalAlpha = peakLockA
    ctx.setLineDash([6, 4])
    paint(`M${totX - 24} ${peakY}H${totX + totW + 24}`, null, gold, 2.8)
    ctx.setLineDash([])
    // Small golden crown above peak line
    drawCrown(ctx, b, totX + totW / 2, peakY - 22, 0.9, peakLockA)
    ctx.restore()
  }

  // Loss bite carved out from the peak when Step 5 over-invests (crystal clear at p = 0.78!)
  const biteU = ease(.60, .74, p)
  if (biteU > 0.01) {
    const curTopY = baseY - totH
    const dropH = curTopY - peakY
    if (dropH > 2) {
      ctx.save()
      ctx.globalAlpha = biteU
      // Dashed hollow loss box showing the profit eroded by Step 5
      ctx.setLineDash([5, 4])
      box(totX + 2, peakY, totW - 4, dropH, [6, 6, 0, 0], '#c04b2b22', red, 2.4)
      ctx.setLineDash([])
      // Red downward arrow inside eroded region
      const ax = totX + totW / 2
      paint(`M${ax} ${peakY + 8}V${curTopY - 8}`, null, red, 3.4)
      paint(`M${ax - 9} ${curTopY - 17}L${ax} ${curTopY - 6}L${ax + 9} ${curTopY - 17}`, null, red, 3.2)

      // Curved causal arc from Step 5 excess red bar to the eroded total top
      const s5x = startX + 4 * stepGap + barW + 4 + barW / 2
      const s5y = baseY - steps[4].mc - 8
      ctx.setLineDash([6, 5])
      paint(`M${s5x} ${s5y}Q438 148 ${totX - 10} ${peakY + dropH * 0.45}`, null, red, 2.4)
      ctx.setLineDash([])
      paint(`M${totX - 18} ${peakY + dropH * 0.45 - 6}L${totX - 8} ${peakY + dropH * 0.45}L${totX - 17} ${peakY + dropH * 0.45 + 7}`, null, red, 2.6)
      ctx.restore()
    }
  }
}
