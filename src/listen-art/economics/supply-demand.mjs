import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '货架原本摆着三个面包、三位顾客刚好买完，价格水位停在基准线。需求突然倍增后出现三个空位缺口，价格水位随之上扬并发出信号，吸引三个新面包补齐货架达成新平衡。'
export const beats = [[0, 0], [2, .22], [4, .46], [6, .72]]

function drawLoaf(b, x, y, scale = 1, isNew = false) {
  const { oval, paint, at } = b
  at(x, y, () => {
    if (isNew) {
      oval(0, 6, 26, 15, '#32877c33')
    }
    // Loaf shadow & body
    oval(0, 8, 22, 9, '#b88a5044')
    paint('M-22 6C-22 -12 -11 -18 0 -18C11 -18 22 -12 22 6Q22 12 14 12H-14Q-22 12 -22 6Z', '#e49f46', ink, 2.2)
    // Highlight dome
    paint('M-14 -7Q0 -15 14 -7', null, '#fde3a7', 3.2)
    // Three bakery score marks
    paint('M-9 -9L-5 -1M0 -11L4 -2M9 -9L12 -2', null, '#9a5a22', 2.2)
  }, 0, scale)
}

function drawBuyer(b, x, y, satisfied, isExtra) {
  const { box, oval, paint, at } = b
  at(x, y, () => {
    // Tray / hand reaching up toward the shelf
    const trayColor = satisfied ? teal : red
    box(-18, -32, 36, 7, 3.5, trayColor, ink, 1.8)
    // Person bust (warm editorial silhouette, zero text)
    oval(0, -10, 12, 12, isExtra ? '#f4c794' : '#f7d5a8', ink, 2.2)
    paint('M-19 24C-19 5 -11 1 0 1C11 1 19 5 19 24Z', satisfied ? '#3b8279' : '#c96245', ink, 2.2)
    // Small status pip on chest
    oval(0, 13, 3.5, 3.5, paper)
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & desk
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#c9b595', 2.5)

  // Phase timings (fully settled by p = 0.72 so p = 0.78 is crisp)
  const demandIn = ease(.16, .34, p)
  const priceRise = ease(.34, .52, p)
  const supplyIn = ease(.52, .70, p)
  const priceSettle = ease(.64, .74, p)

  // Left main stage: Bakery shelf frame (6 equal slots)
  const shelfX = 36, shelfY = 148, shelfW = 396, shelfH = 74
  box(shelfX, shelfY, shelfW, shelfH, 12, paper, ink, 2.8)
  // Wooden plank bottom
  box(shelfX + 8, shelfY + 54, shelfW - 16, 12, 5, '#d5b282', ink, 2)

  // Slot centers for 6 loaves
  const slotXs = [72, 136, 200, 264, 328, 392]
  const loafY = shelfY + 40

  // Draw 6 shelf slots
  slotXs.forEach((sx, i) => {
    if (i < 3) {
      // Original 3 loaves always present
      drawLoaf(b, sx, loafY, 1, false)
    } else {
      // Right 3 slots: become red shortage gaps when extra demand arrives, then filled by new supply
      const idx = i - 3
      const localSupply = ease(.52 + idx * .05, .64 + idx * .04, p)
      const gapAlpha = demandIn * (1 - localSupply)

      if (gapAlpha > 0.02) {
        ctx.save()
        ctx.globalAlpha = gapAlpha
        ctx.setLineDash([5, 4])
        box(sx - 23, shelfY + 14, 46, 36, 8, '#c04b2b18', red, 2.4)
        ctx.setLineDash([])
        // Small red shortage pulse dot in empty slot
        oval(sx, shelfY + 32, 5, 5, red)
        ctx.restore()
      }

      if (localSupply > 0.01) {
        // New loaf drops along a smooth arc from upper supply chute into the empty slot
        const dropY = (shelfY - 72) + (loafY - (shelfY - 72)) * localSupply
        const dropX = sx + (1 - localSupply) * 28
        ctx.save()
        ctx.globalAlpha = Math.min(1, localSupply * 1.4)
        drawLoaf(b, dropX, dropY, 0.85 + 0.15 * localSupply, true)
        ctx.restore()
      }
    }
  })

  // Upper supply chute / delivery tray (lights up when high price signals more supply)
  const chuteY = 58
  box(228, chuteY, 198, 34, 10, '#f5ecd9', supplyIn > 0.05 ? teal : '#c9b595', 2.4)
  // Three conveyor rollers inside chute
  for (let i = 0; i < 4; i++) {
    oval(252 + i * 50, chuteY + 17, 7, 7, supplyIn > 0.05 ? teal : '#c9b595', ink, 1.6)
  }
  // Downward delivery arrows from chute to right 3 shelf slots when supply responds
  if (supplyIn > 0.05) {
    ctx.save()
    ctx.globalAlpha = Math.min(1, supplyIn * 1.3)
    for (let i = 3; i < 6; i++) {
      const sx = slotXs[i]
      paint(`M${sx} ${chuteY + 38}V${shelfY - 8}`, null, teal, 2.6)
      paint(`M${sx - 6} ${shelfY - 15}L${sx} ${shelfY - 6}L${sx + 6} ${shelfY - 15}`, null, teal, 2.6)
    }
    ctx.restore()
  }

  // Lower demand row: 3 initial buyers + 3 newly arriving buyers
  const buyerY = 296
  for (let i = 0; i < 3; i++) {
    drawBuyer(b, slotXs[i], buyerY, true, false)
    // Subtle match tick between buyer and shelf
    paint(`M${slotXs[i]} ${shelfY + shelfH + 6}V${buyerY - 38}`, null, '#32877c66', 2)
  }

  if (demandIn > 0.01) {
    for (let i = 3; i < 6; i++) {
      const idx = i - 3
      const enter = ease(.16 + idx * .045, .30 + idx * .045, p)
      const localSupply = ease(.52 + idx * .05, .64 + idx * .04, p)
      const bx = slotXs[i] + (1 - enter) * 44
      const by = buyerY + (1 - enter) * 32
      ctx.save()
      ctx.globalAlpha = enter
      const satisfied = localSupply > 0.78
      drawBuyer(b, bx, by, satisfied, true)
      if (satisfied) {
        paint(`M${slotXs[i]} ${shelfY + shelfH + 6}V${buyerY - 38}`, null, teal, 2.4)
      } else {
        ctx.setLineDash([4, 4])
        paint(`M${slotXs[i]} ${shelfY + shelfH + 6}V${buyerY - 38}`, null, red, 2.4)
        ctx.setLineDash([])
      }
      ctx.restore()
    }
  }

  // Right side: Price Signal Column (thermometer / level gauge)
  const colX = 486, colY = 64, colW = 92, colH = 262
  box(colX, colY, colW, colH, 16, paper, ink, 2.8)

  // Inner glass tube
  const tubeX = colX + 28, tubeY = colY + 26, tubeW = 36, tubeH = 204
  box(tubeX, tubeY, tubeW, tubeH, 18, '#f0e6d2', '#c8b89b', 2)

  // Price level: starts at 0.36 (baseline), surges to 0.84, settles at 0.72 (higher new equilibrium)
  const baseFrac = 0.36
  const priceFrac = baseFrac + 0.48 * priceRise - 0.12 * priceSettle
  const fillH = Math.max(16, (tubeH - 8) * priceFrac)
  const fillY = tubeY + tubeH - 4 - fillH
  const baseLineY = tubeY + tubeH - 4 - (tubeH - 8) * baseFrac

  // Column liquid color transitions from calm gold to urgent red-gold when surging, then bright gold
  const colGrad = priceRise > 0.2 && supplyIn < 0.7
    ? grad(tubeX, fillY, tubeX, tubeY + tubeH, red, gold)
    : grad(tubeX, fillY, tubeX, tubeY + tubeH, '#e58e35', gold)
  box(tubeX + 4, fillY, tubeW - 8, fillH, 14, colGrad)

  // Fixed baseline dashed reference line across the gauge (always visible!)
  ctx.save()
  ctx.setLineDash([5, 4])
  paint(`M${colX + 10} ${baseLineY}H${colX + colW - 10}`, null, ink, 2.2)
  ctx.restore()
  oval(colX + 12, baseLineY, 4, 4, ink)

  // Floating price beacon bulb at top of liquid
  oval(tubeX + tubeW / 2, fillY, 11, 11, paper, ink, 2.4)
  oval(tubeX + tubeW / 2, fillY, 5.5, 5.5, priceRise > 0.2 ? red : teal)

  // Upward arrow indicator beside tube showing price rose above baseline
  if (priceRise > 0.15) {
    ctx.save()
    ctx.globalAlpha = Math.min(1, priceRise * 1.4)
    const ax = colX + colW - 14
    paint(`M${ax} ${baseLineY - 6}V${fillY + 8}`, null, red, 2.6)
    paint(`M${ax - 5} ${fillY + 14}L${ax} ${fillY + 6}L${ax + 5} ${fillY + 14}`, null, red, 2.6)
    ctx.restore()
  }

  // Signal arc radiating from high price gauge -> upper supply chute (causal link!)
  const signalStrength = ease(.42, .56, p)
  if (signalStrength > 0.02) {
    ctx.save()
    ctx.globalAlpha = signalStrength
    ctx.setLineDash([6, 5])
    paint(`M${colX - 2} ${fillY}Q${452} ${fillY - 22} ${430} ${chuteY + 18}`, null, gold, 3.2)
    ctx.setLineDash([])
    // Arrowhead pointing into supply chute
    paint(`M438 ${chuteY + 11}L428 ${chuteY + 18}L439 ${chuteY + 25}`, null, gold, 3)
    // Signal ripple ring around price beacon
    const r = 16 + 8 * ease(.42, .62, p)
    oval(tubeX + tubeW / 2, fillY, r, r, null, '#efae3988', 2.2)
    ctx.restore()
  }

  // Equilibrium check badge at bottom of price column once new balance settles
  const eqDone = ease(.68, .74, p)
  if (eqDone > 0.02) {
    ctx.save()
    ctx.globalAlpha = eqDone
    oval(colX + colW / 2, colY + colH - 14, 14, 14, teal, ink, 2)
    paint(`M${colX + colW / 2 - 6} ${colY + colH - 14}L${colX + colW / 2 - 1} ${colY + colH - 9}L${colX + colW / 2 + 7} ${colY + colH - 19}`, null, paper, 2.8)
    ctx.restore()
  }
}
