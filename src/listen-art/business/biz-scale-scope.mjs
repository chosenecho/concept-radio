import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右对照：左侧固定大厂房模具把成本平摊到越来越多同款青箱上，单箱红色成本条被显著压矮（规模经济）；右侧同一条共享底座流水线同时产出青箱、金杯、红伞三种产品共用底座（范围经济）。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function drawTealCrate(ctx, b, cx, cy, size = 28) {
  const { box, paint } = b
  const h = size
  const w = size
  box(cx - w / 2, cy - h / 2, w, h, 5, '#46a195', ink, 2.2)
  box(cx - w / 2 + 4, cy - h / 2 + 4, w - 8, 6, 2, '#78c7bc')
  paint(`M${cx - w / 2 + 4} ${cy + 2}H${cx + w / 2 - 4}`, null, '#24665d', 1.8)
}

function drawGoldCup(ctx, b, cx, cy) {
  const { paint, box } = b
  // Cup handles
  paint(`M${cx - 14} ${cy - 10}C${cx - 24} ${cy - 10} ${cx - 24} ${cy + 4} ${cx - 12} ${cy + 4}`, null, ink, 2.4)
  paint(`M${cx + 14} ${cy - 10}C${cx + 24} ${cy - 10} ${cx + 24} ${cy + 4} ${cx + 12} ${cy + 4}`, null, ink, 2.4)
  // Chalice bowl
  paint(
    `M${cx - 16} ${cy - 15}H${cx + 16}L${cx + 11} ${cy + 4}Q${cx} ${cy + 12} ${cx - 11} ${cy + 4}Z`,
    gold, ink, 2.4
  )
  // Stem & base
  paint(`M${cx} ${cy + 9}V${cy + 17}`, null, ink, 3.2)
  box(cx - 11, cy + 16, 22, 6, 3, '#d49222', ink, 2.2)
  paint(`M${cx - 9} ${cy - 10}L${cx - 6} ${cy}`, null, '#fff5cc', 2.2)
}

function drawRedUmbrella(ctx, b, cx, cy) {
  const { paint } = b
  // J-handle shaft
  paint(`M${cx} ${cy - 18}V${cy + 15}Q${cx} ${cy + 22} ${cx - 6} ${cy + 22}Q${cx - 11} ${cy + 22} ${cx - 11} ${cy + 17}`, null, ink, 2.6)
  // Red dome canopy
  paint(
    `M${cx - 22} ${cy + 1}A22 20 0 0 1 ${cx + 22} ${cy + 1}Q${cx + 11} ${cy - 5} ${cx} ${cy + 1}Q${cx - 11} ${cy - 5} ${cx - 22} ${cy + 1}Z`,
    red, ink, 2.4
  )
  // Canopy ribs
  paint(`M${cx} ${cy - 19}Q${cx - 8} ${cy - 9} ${cx - 9} ${cy}`, null, '#8f2e16', 1.6)
  paint(`M${cx} ${cy - 19}Q${cx + 8} ${cy - 9} ${cx + 9} ${cy}`, null, '#8f2e16', 1.6)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + desk
  box(0, 0, 640, 330, 0, grad(0, 0, 0, 330, '#ddeae2', '#f2efe0'))
  box(0, 330, 640, 70, 0, '#eadcc3')
  paint('M0 330H640', null, '#d4c3a4', 2)

  // Center split divider
  ctx.save()
  ctx.strokeStyle = '#b9aa8e'
  ctx.lineWidth = 2
  ctx.setLineDash([6, 6])
  ctx.beginPath()
  ctx.moveTo(320, 26)
  ctx.lineTo(320, 320)
  ctx.stroke()
  ctx.restore()

  // ==================== LEFT: ECONOMIES OF SCALE (固定模具平摊到更多青箱) ====================
  const scaleU = ease(0.10, 0.44, p)
  const leftDoneA = ease(0.38, 0.48, p)

  // Fixed large Factory / Mold block at top-left (size NEVER changes = fixed cost!)
  const fx = 52, fy = 52, fw = 220, fh = 64
  // Sawtooth factory roof
  paint(
    `M${fx} ${fy}L${fx + 36} ${fy - 22}V${fy}L${fx + 74} ${fy - 22}V${fy}L${fx + 112} ${fy - 22}V${fy}L${fx + 150} ${fy - 22}V${fy}H${fx + fw}V${fy + fh}H${fx}Z`,
    '#d9cbb2', ink, 2.6
  )
  // Heavy golden fixed mold beam inside factory
  box(fx + 14, fy + 12, fw - 28, 38, 6, grad(fx, fy + 12, fx, fy + 50, '#f5cc66', gold), ink, 2.4)
  // Mold press bolt accents
  oval(fx + 28, fy + 31, 4, 4, ink)
  oval(fx + fw - 28, fy + 31, 4, 4, ink)
  box(fx + 66, fy + 22, fw - 132, 18, 4, '#fff2c2', ink, 1.8)

  // Row of identical Teal Crates produced (grows from 1 crate -> 6 identical crates)
  const crateXs = [58, 100, 142, 184, 226, 268]
  const crateY = 182
  const crateCount = 1 + Math.floor(scaleU * 5.01)

  // Distribution lines fanning from fixed mold down to every active crate
  for (let i = 0; i < crateCount; i++) {
    const cx = crateXs[i]
    const itemA = i === 0 ? 1 : ease((i - 1) / 5, i / 5, scaleU)
    ctx.save()
    ctx.globalAlpha = itemA
    paint(`M162 ${fy + fh}L${cx} ${crateY - 18}`, null, '#b88322', 2.2)
    drawTealCrate(ctx, b, cx, crateY, 30)
    ctx.restore()
  }

  // Conveyor rail beneath crates
  box(38, crateY + 18, 250, 10, 5, '#c5b497', ink, 2.2)

  // Per-unit Cost Meter panel (Bottom-left: 1 mini crate + shrinking Red Cost Bar!)
  const meterX = 64, meterY = 228, meterW = 196, meterH = 88
  box(meterX, meterY, meterW, meterH, 10, paper, '#c4b599', 2.2)

  // Single-unit crate icon on left of meter
  drawTealCrate(ctx, b, meterX + 42, meterY + 46, 34)
  // Equals / separator dashes
  paint(`M${meterX + 72} ${meterY + 42}H${meterX + 84}M${meterX + 72} ${meterY + 50}H${meterX + 84}`, null, ink, 2.6)

  // Red unit-cost bar with dashed original tall height ghost
  const barX = meterX + 102
  const barBaseY = meterY + 76
  const maxBarH = 62
  const minBarH = 14
  const curBarH = maxBarH - (maxBarH - minBarH) * scaleU

  // Dashed ghost outline of original high unit cost
  ctx.save()
  ctx.strokeStyle = '#c04b2b88'
  ctx.lineWidth = 2
  ctx.setLineDash([4, 3])
  ctx.strokeRect(barX, barBaseY - maxBarH, 34, maxBarH)
  ctx.restore()

  // Actual shrinking red unit-cost bar
  box(barX, barBaseY - curBarH, 34, curBarH, 4, grad(barX, barBaseY - curBarH, barX, barBaseY, '#df6c4f', red), ink, 2.4)

  // Crisp downward compression arrow next to the bar
  if (scaleU > 0.08) {
    const arrA = ease(0.08, 0.35, scaleU)
    ctx.save()
    ctx.globalAlpha = arrA
    const ax = barX + 54
    const ayTop = barBaseY - maxBarH + 4
    const ayBot = barBaseY - curBarH + 2
    paint(`M${ax} ${ayTop}V${ayBot}M${ax - 8} ${ayBot - 9}L${ax} ${ayBot + 1}L${ax + 8} ${ayBot - 9}`, null, red, 3.4)
    ctx.restore()
  }

  // Desk badge for Scale (left)
  if (leftDoneA > 0.02) {
    ctx.save()
    ctx.globalAlpha = leftDoneA
    oval(162, 364, 17, 17, '#eaf7f4', teal, 2.6)
    paint('M153 364L160 371L173 356', null, teal, 3.2)
    ctx.restore()
  }

  // ==================== RIGHT: ECONOMIES OF SCOPE (同一底座共用产出三类产品) ====================
  const baseOn = ease(0.36, 0.48, p)
  const item1U = ease(0.42, 0.54, p)
  const item2U = ease(0.50, 0.62, p)
  const item3U = ease(0.58, 0.70, p)
  const rightDoneA = ease(0.68, 0.76, p)

  // Shared single Conveyor/Platform Base at bottom-right
  const bx = 356, by = 246, bw = 244, bh = 54
  oval(478, 314, 118, 9, '#8c765833')

  // Platform chassis
  box(bx, by, bw, bh, 14, grad(bx, by, bx, by + bh, '#4aa397', teal), ink, 2.8)
  // Golden shared core bar running through the entire base
  box(bx + 18, by + 15, bw - 36, 22, 8, grad(bx, by + 15, bx + bw, by + 15, '#f5cc66', gold), ink, 2.2)

  // 4 rotating conveyor rollers along the shared base
  const rollerXs = [bx + 36, bx + 92, bx + 152, bx + 208]
  rollerXs.forEach((rx) => {
    const ang = p * Math.PI * 5 * baseOn
    oval(rx, by + bh - 4, 11, 11, paper, ink, 2.2)
    b.at(rx, by + bh - 4, () => {
      paint('M-6 0H6M0 -6V6', null, ink, 1.8)
    }, ang)
  })

  // 3 branching feeder chutes rising from the SINGLE shared base to 3 distinct products
  const prodXs = [398, 478, 558]
  const prodY = 128
  const prodUs = [item1U, item2U, item3U]

  for (let i = 0; i < 3; i++) {
    const px = prodXs[i]
    const u = prodUs[i]
    if (u <= 0.01) continue

    ctx.save()
    ctx.globalAlpha = u
    // Curved feeder conduit from shared base center-ish socket up to each product pedestal
    const startX = 478 + (i - 1) * 52
    const pathStr = `M${startX} ${by}C${startX} ${by - 42} ${px} ${prodY + 56} ${px} ${prodY + 34}`
    paint(pathStr, null, ink, 7.5)
    paint(pathStr, null, i === 0 ? '#78c7bc' : i === 1 ? '#f8d679' : '#e68c74', 3.5)

    // Pedestal tray
    box(px - 28, prodY + 26, 56, 12, 5, '#e8dcc3', ink, 2.2)

    // Product gently settling down onto the pedestal from above (zero clipping through tray at any p!)
    const settleY = prodY - (1 - u) * 26
    if (i === 0) drawTealCrate(ctx, b, px, settleY + 6, 38)
    else if (i === 1) drawGoldCup(ctx, b, px, settleY + 3)
    else drawRedUmbrella(ctx, b, px, settleY + 3)

    // Socket ring on shared base proving all 3 draw from the same platform
    oval(startX, by + 2, 7, 7, gold, ink, 2.2)
    ctx.restore()
  }

  // Subtle upward synergy arc above the 3 products once all 3 are active
  if (rightDoneA > 0.02) {
    ctx.save()
    ctx.globalAlpha = rightDoneA
    paint('M398 76Q478 46 558 76', null, gold, 3.2)
    oval(398, 76, 5, 5, teal, ink, 2)
    oval(478, 61, 6, 6, gold, ink, 2)
    oval(558, 76, 5, 5, red, ink, 2)

    // Desk checkmark badge for Scope (right)
    oval(478, 364, 17, 17, '#eaf7f4', teal, 2.6)
    paint('M469 364L476 371L489 356', null, teal, 3.2)
    ctx.restore()
  }
}
