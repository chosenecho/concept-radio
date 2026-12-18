import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右对照展示产品市场契合：左侧方形榫头反复塞进圆形市场槽，棱角撞击槽口屡屡弹回并打叉；右侧产品修整圆角变成圆榫后严丝合缝卡入圆槽，瞬间迸发金色契合光环与向上增长箭头并打勾。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function drawMarketSocket(ctx, b, cx, topY, baseY, fitGlow) {
  const { paint, box, oval } = b
  const w = 212
  const x = cx - w / 2
  const r = 46

  // Contact shadow on desk
  oval(cx, baseY + 6, w * 0.48, 8, '#8c765833')

  // Market block with deep semicircular U-socket carved out of top center
  const d = [
    `M${x} ${topY}`,
    `H${cx - r}`,
    `A${r} ${r} 0 0 0 ${cx + r} ${topY}`,
    `H${x + w}`,
    `V${baseY}`,
    `H${x}`,
    'Z',
  ].join('')

  paint(d, '#d6c8ae', ink, 2.8)
  // Subtle recessed inner wall shading on the two shoulders
  box(x + 12, topY + 14, 40, baseY - topY - 28, 5, '#cab99b')
  box(x + w - 52, topY + 14, 40, baseY - topY - 28, 5, '#cab99b')

  // Highlighted circular socket rim
  paint(
    `M${cx - r} ${topY}A${r} ${r} 0 0 0 ${cx + r} ${topY}`,
    null, fitGlow > 0.1 ? gold : '#4b6864', fitGlow > 0.1 ? 4.5 : 3.2
  )
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + desk
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Center vertical divider
  ctx.save()
  ctx.strokeStyle = '#b9aa8e'
  ctx.lineWidth = 2
  ctx.setLineDash([6, 6])
  ctx.beginPath()
  ctx.moveTo(320, 26)
  ctx.lineTo(320, 316)
  ctx.stroke()
  ctx.restore()

  const topY = 216
  const baseY = 326
  const rSlot = 46

  // ==================== LEFT: SQUARE PEG vs ROUND SOCKET (方榫塞不进圆卯) ====================
  const lx = 166
  drawMarketSocket(ctx, b, lx, topY, baseY, 0)

  // Two failed downward push-and-rebound attempts, then resting bounced above the rim
  const try1Down = ease(0.05, 0.13, p)
  const try1Up = ease(0.13, 0.21, p)
  const try2Down = ease(0.22, 0.30, p)
  const try2Up = ease(0.30, 0.38, p)
  const pushDepth = (try1Down - try1Up) + (try2Down - try2Up)
  const hitFlash = Math.max(
    p > 0.11 && p < 0.18 ? Math.sin(ease(0.11, 0.18, p) * Math.PI) : 0,
    p > 0.28 && p < 0.35 ? Math.sin(ease(0.28, 0.35, p) * Math.PI) : 0
  )
  const leftFailA = ease(0.28, 0.38, p)

  // Rigid square tenon (width = 96 > circular chord below rim, so its sharp bottom corners slam the rim!)
  const sqW = 96
  const sqH = 70
  const sqRestY = 104
  const sqY = sqRestY + pushDepth * 42
  const sqTilt = hitFlash * 0.045

  b.at(lx, sqY + sqH / 2, () => {
    // Handle cap on top
    box(-24, -sqH / 2 - 14, 48, 16, 4, '#a6452a', ink, 2.4)
    // Sharp-cornered square tenon body
    box(-sqW / 2, -sqH / 2, sqW, sqH, 2, grad(-sqW / 2, -sqH / 2, sqW / 2, sqH / 2, '#dc7457', red), ink, 2.8)
    // Subtle corner brackets highlighting rigid square corners
    paint(`M${-sqW / 2 + 8} ${sqH / 2 - 16}V${sqH / 2 - 6}H${-sqW / 2 + 18}`, null, '#ffded4', 2.4)
    paint(`M${sqW / 2 - 8} ${sqH / 2 - 16}V${sqH / 2 - 6}H${sqW / 2 - 18}`, null, '#ffded4', 2.4)
  }, sqTilt)

  // Impact sparks at the two rim collision points (also kept subtly visible at p=0.78 as causal proof)
  const sparkA = Math.max(hitFlash, leftFailA * 0.85)
  if (sparkA > 0.02) {
    ctx.save()
    ctx.globalAlpha = sparkA
    // Left corner collision marks
    paint(`M${lx - rSlot - 10} ${topY - 8}L${lx - rSlot - 2} ${topY - 2}M${lx - rSlot - 12} ${topY + 4}L${lx - rSlot - 4} ${topY + 2}`, null, red, 2.6)
    // Right corner collision marks
    paint(`M${lx + rSlot + 10} ${topY - 8}L${lx + rSlot + 2} ${topY - 2}M${lx + rSlot + 12} ${topY + 4}L${lx + rSlot + 4} ${topY + 2}`, null, red, 2.6)
    ctx.restore()
  }

  // Persistent rebound arrow & Red X badge on desk
  if (leftFailA > 0.02) {
    ctx.save()
    ctx.globalAlpha = leftFailA
    // Curved red bounce-back arrow beside the square peg
    paint(`M${lx + 62} ${topY - 12}Q${lx + 78} ${topY - 38} ${lx + 62} ${topY - 62}`, null, red, 3.2)
    paint(`M${lx + 54} ${topY - 53}L${lx + 62} ${topY - 64}L${lx + 71} ${topY - 54}`, null, red, 3.2)

    // Red X badge on desk
    oval(lx, 362, 17, 17, '#fdf2ee', red, 2.8)
    paint(`M${lx - 8} 354L${lx + 8} 370M${lx + 8} 354L${lx - 8} 370`, null, red, 3.2)
    ctx.restore()
  }

  // ==================== RIGHT: TRIMMED TO ROUND PEG -> FLUSH PMF FIT ====================
  const rx = 474
  const trimU = ease(0.34, 0.50, p)
  const dropU = ease(0.50, 0.64, p)
  const fitU = ease(0.62, 0.76, p)

  // Golden fit aura behind socket once snapped in
  if (fitU > 0.01) {
    ctx.save()
    ctx.globalAlpha = fitU * 0.42
    oval(rx, topY + 8, 92 * fitU, 64 * fitU, '#ffe794')
    ctx.restore()
  }

  drawMarketSocket(ctx, b, rx, topY, baseY, fitU)

  // Product morphing from square bottom -> smooth circular tenon (r = 45) -> sliding flush into socket!
  const pegW = 92
  const pegR = 45 * trimU + 2 * (1 - trimU)
  const pegStartY = 104
  // When seated flush: bottom of semicircular peg aligns with topY + rSlot = 262, so flat top is at topY - 26 = 190
  const pegEndY = topY - 26
  const pegY = pegStartY + (pegEndY - pegStartY) * dropU
  const pegH = 72 // flat top + 46px semicircle bottom => bottom sits at pegY + 72 = 262 = topY + 46!

  // Build smooth morphing tenon path: flat top + rounded bottom corners up to full semicircle
  const xL = rx - pegW / 2
  const xR = rx + pegW / 2
  const yT = pegY
  const yB = pegY + pegH
  const dPeg = [
    `M${xL} ${yT}`,
    `H${xR}`,
    `V${yB - pegR}`,
    `Q${xR} ${yB} ${xR - pegR} ${yB}`,
    `H${xL + pegR}`,
    `Q${xL} ${yB} ${xL} ${yB - pegR}`,
    'Z',
  ].join('')

  // Handle cap on top
  box(rx - 24, yT - 14, 48, 16, 4, trimU > 0.4 ? '#236e64' : '#7b8e8b', ink, 2.4)
  // Tenon body transitions from rough muted slate to gleaming teal-gold as it fits!
  const pegFill = trimU > 0.4
    ? grad(xL, yT, xR, yB, '#58b7aa', teal)
    : grad(xL, yT, xR, yB, '#9eb3af', '#748e8a')
  paint(dPeg, pegFill, ink, 2.8)
  // Inner golden emblem on the fitted product
  if (trimU > 0.3) {
    ctx.save()
    ctx.globalAlpha = ease(0.3, 0.8, trimU)
    oval(rx, yT + 38, 14, 14, gold, ink, 2.2)
    oval(rx, yT + 38, 5, 5, paper)
    ctx.restore()
  }

  // Trimmed corner shavings puffing away cleanly during p = 0.36..0.54 (gone well before p = 0.78!)
  if (p > 0.36 && p < 0.56) {
    const shU = ease(0.36, 0.56, p)
    ctx.save()
    ctx.globalAlpha = (1 - shU) * 0.9
    const drift = shU * 34
    const drop = shU * shU * 28
    paint(`M${xL - 6 - drift} ${yB - 14 + drop}L${xL - 16 - drift} ${yB - 2 + drop}L${xL - 2 - drift} ${yB + drop}Z`, '#d99a7e', ink, 1.8)
    paint(`M${xR + 6 + drift} ${yB - 14 + drop}L${xR + 16 + drift} ${yB - 2 + drop}L${xR + 2 + drift} ${yB + drop}Z`, '#d99a7e', ink, 1.8)
    ctx.restore()
  }

  // Golden Fit Halo + Bold Upward-Right Growth Arrow + Teal Checkmark
  if (fitU > 0.02) {
    ctx.save()
    ctx.globalAlpha = fitU
    // Crisp golden fit arcs hugging the flush circular seam
    paint(`M${rx - 58} ${topY + 4}A58 58 0 0 0 ${rx + 58} ${topY + 4}`, null, gold, 3.6)
    // Radiant golden sparkles above seam
    const sparks = [[rx - 66, topY - 22], [rx - 44, topY - 56], [rx + 46, topY - 52]]
    sparks.forEach(([sx, sy]) => {
      paint(`M${sx} ${sy - 7}V${sy + 7}M${sx - 7} ${sy}H${sx + 7}`, null, gold, 2.6)
    })

    // Bold Growth Arrow surging up and right from the locked product
    const gx0 = rx + 26, gy0 = yT - 22
    const gx1 = rx + 114, gy1 = 68
    const curGx = gx0 + (gx1 - gx0) * fitU
    const curGy = gy0 + (gy1 - gy0) * fitU
    paint(`M${gx0} ${gy0}Q${rx + 64} ${gy0 - 18} ${curGx.toFixed(1)} ${curGy.toFixed(1)}`, null, ink, 8.5)
    paint(`M${gx0} ${gy0}Q${rx + 64} ${gy0 - 18} ${curGx.toFixed(1)} ${curGy.toFixed(1)}`, null, gold, 4.5)
    if (fitU > 0.35) {
      paint(
        `M${(curGx - 17).toFixed(1)} ${(curGy + 4).toFixed(1)}L${curGx.toFixed(1)} ${curGy.toFixed(1)}L${(curGx - 5).toFixed(1)} ${(curGy + 17).toFixed(1)}`,
        null, ink, 5.2
      )
      paint(
        `M${(curGx - 17).toFixed(1)} ${(curGy + 4).toFixed(1)}L${curGx.toFixed(1)} ${curGy.toFixed(1)}L${(curGx - 5).toFixed(1)} ${(curGy + 17).toFixed(1)}`,
        null, gold, 2.6
      )
    }

    // Teal checkmark badge on desk
    oval(rx, 362, 17, 17, '#eaf7f4', teal, 2.8)
    paint(`M${rx - 9} 362L${rx - 2} 369L${rx + 11} 354`, null, teal, 3.4)
    ctx.restore()
  }
}
