import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两套装置同时承受同样微小的资产下跌。左边无杠杆的本金只轻晃微降，离红色保证金线还很远；右边长臂高杠杆把微小跌幅放大数倍，直接击穿红色保证金线触发强平。'
export const beats = [[0, 0], [2, .22], [4, .50], [6, .72]]

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Warm paper editorial backdrop & desk
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#c9b595', 2.5)

  // Center divider between Unleveraged (Left) and High-Leverage (Right)
  ctx.save()
  ctx.setLineDash([6, 6])
  paint('M312 28V334', null, '#b7a68a', 2)
  ctx.restore()

  // Timings (fully settled by p = 0.72 so p = 0.78 static frame is 100% crisp)
  const dropU = ease(.18, .58, p)
  const breachU = ease(.54, .70, p)

  // Shared vertical coordinate scale for BOTH sides!
  const startY = 176       // Initial horizontal level for both arms
  const redLineY = 272     // Global margin liquidation red line (same ruler for both sides!)
  const smallDrop = 16     // Identical tiny asset drop (only 16px!) on BOTH sides

  // Global horizontal baseline (initial height) & red liquidation line across entire canvas
  ctx.save()
  ctx.setLineDash([4, 5])
  paint(`M32 ${startY}H608`, null, '#8b9995', 1.8)
  ctx.restore()

  // Margin liquidation red line + warning band below it
  box(26, redLineY, 588, 64, 0, '#c04b2b14')
  ctx.save()
  ctx.setLineDash([8, 5])
  paint(`M26 ${redLineY}H614`, null, red, 3.2)
  ctx.restore()
  // Red warning triangles on left & right edges of the red line
  paint(`M26 ${redLineY - 7}L38 ${redLineY}L26 ${redLineY + 7}Z`, red)
  paint(`M614 ${redLineY - 7}L602 ${redLineY}L614 ${redLineY + 7}Z`, red)

  // =========================================================================
  // LEFT SIDE: NO LEVERAGE (1:1 Direct Translation — same tiny 16px drop!)
  // =========================================================================
  const lWallX = 58
  const lInputX = 148
  const lOutX = 248
  const lCurY = startY + smallDrop * dropU

  // Fixed left anchor post
  box(lWallX - 12, 118, 24, 218, 6, '#d6c6ac', ink, 2.4)
  // Horizontal rail / direct 1:1 rigid bar (moves down uniformly by only 16px)
  paint(`M${lWallX + 12} ${lCurY}H${lOutX}`, null, ink, 6)
  paint(`M${lWallX + 12} ${lCurY}H${lOutX}`, null, '#7a9e97', 2.4)
  // Sliding collar on anchor post
  box(lWallX - 14, lCurY - 12, 28, 24, 5, paper, ink, 2.2)

  // Identical tiny downward shock arrow & asset weight on left
  if (dropU > 0.05) {
    ctx.save()
    ctx.globalAlpha = Math.min(1, dropU * 1.5)
    paint(`M${lInputX} ${startY - 68}V${lCurY - 24}`, null, red, 3)
    paint(`M${lInputX - 7} ${lCurY - 32}L${lInputX} ${lCurY - 22}L${lInputX + 7} ${lCurY - 32}`, null, red, 3)
    ctx.restore()
  }
  // Asset block (gold) on left bar
  box(lInputX - 20, lCurY - 18, 40, 24, 5, gold, ink, 2.2)

  // Equity block (teal) on left output — safely high above the red line!
  box(lOutX - 26, lCurY - 22, 52, 44, 8, teal, ink, 2.6)
  // Safe checkmark inside teal equity block
  paint(`M${lOutX - 9} ${lCurY + 1}L${lOutX - 2} ${lCurY + 8}L${lOutX + 10} ${lCurY - 6}`, null, paper, 3.2)

  // Visible safe margin clearance double-arrow between left equity bottom and red line
  const lSafeTop = lCurY + 26
  const lSafeBot = redLineY - 6
  paint(`M${lOutX} ${lSafeTop}V${lSafeBot}`, null, '#32877c88', 2.4)
  paint(`M${lOutX - 5} ${lSafeTop + 6}L${lOutX} ${lSafeTop}L${lOutX + 5} ${lSafeTop + 6}`, null, '#32877c88', 2)
  paint(`M${lOutX - 5} ${lSafeBot - 6}L${lOutX} ${lSafeBot}L${lOutX + 5} ${lSafeBot - 6}`, null, '#32877c88', 2)

  // =========================================================================
  // RIGHT SIDE: HIGH LEVERAGE (Same-direction hinged amplifier arm ~6×!)
  // =========================================================================
  // Hinged at left pivot; input sits close to pivot (34px away) and drops the EXACT same 16px!
  // Output sits at far end (212px away) -> drops 16 * (212 / 34) ≈ 100px, smashing straight through redLineY!
  const rPivotX = 352
  const rInputDist = 34
  const rOutDist = 212
  const rInputDrop = smallDrop * dropU
  const angle = Math.atan2(rInputDrop, rInputDist) // ~0.44 rad at full drop

  const rInputX = rPivotX + Math.cos(angle) * rInputDist
  const rInputY = startY + Math.sin(angle) * rInputDist
  const rOutX = rPivotX + Math.cos(angle) * rOutDist
  const rOutY = startY + Math.sin(angle) * rOutDist

  // Fixed fulcrum pillar on right side
  box(rPivotX - 12, 118, 24, 218, 6, '#d6c6ac', ink, 2.4)

  // Long lever arm pivoting downward around (rPivotX, startY)
  paint(`M${rPivotX} ${startY}L${rOutX} ${rOutY}`, null, ink, 7.5)
  paint(`M${rPivotX} ${startY}L${rOutX} ${rOutY}`, null, breachU > 0.3 ? red : gold, 3.2)

  // Pivot pin
  oval(rPivotX, startY, 10, 10, paper, ink, 2.6)
  oval(rPivotX, startY, 4, 4, ink)

  // Identical tiny downward shock arrow & asset weight on right (EXACT same 16px drop!)
  if (dropU > 0.05) {
    ctx.save()
    ctx.globalAlpha = Math.min(1, dropU * 1.5)
    paint(`M${rInputX} ${startY - 68}V${rInputY - 24}`, null, red, 3)
    paint(`M${rInputX - 7} ${rInputY - 32}L${rInputX} ${rInputY - 22}L${rInputX + 7} ${rInputY - 32}`, null, red, 3)
    ctx.restore()
  }
  // Asset block (gold) at short arm point — exact same size as left!
  at(rInputX, rInputY - 6, () => {
    box(-18, -12, 36, 22, 5, gold, ink, 2.2)
  }, angle)

  // Vertical dashed travel arc showing massive amplified plunge on right end
  if (dropU > 0.05) {
    ctx.save()
    ctx.setLineDash([4, 4])
    paint(`M${rPivotX + rOutDist} ${startY}Q${rPivotX + rOutDist + 8} ${(startY + rOutY) / 2} ${rOutX} ${rOutY}`, null, red, 2.4)
    ctx.restore()
  }

  // Right equity block: turns red & shatters upon crossing redLineY!
  const crossed = rOutY + 18 >= redLineY
  if (!crossed || breachU < 0.2) {
    at(rOutX, rOutY, () => {
      box(-26, -22, 52, 44, 8, dropU > 0.5 ? '#d97838' : teal, ink, 2.6)
    }, angle * 0.5)
  } else {
    // Liquidation impact burst at the red line intersection!
    const spread = 14 * breachU
    // Impact shockwave ring
    oval(rOutX, redLineY, 18 + 20 * breachU, 10 + 10 * breachU, null, '#c04b2b88', 2.8)
    // Shattered equity fragments below red line
    at(rOutX - spread, rOutY - 4, () => {
      paint('M-16 -14L8 -10L2 14L-18 10Z', '#e08971', red, 2.2)
    }, -0.35 * breachU)
    at(rOutX + spread, rOutY + 2, () => {
      paint('M-6 -14L18 -8L14 14L-10 10Z', '#c95e42', red, 2.2)
    }, 0.42 * breachU)
    // Bold red X liquidation seal right over the breach
    const cx = rOutX, cy = redLineY - 26
    oval(cx, cy, 18, 18, '#fdf0ec', red, 2.8)
    paint(`M${cx - 8} ${cy - 8}L${cx + 8} ${cy + 8}M${cx + 8} ${cy - 8}L${cx - 8} ${cy + 8}`, null, red, 3.4)
  }
}
