import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '家庭配电箱分出左侧厨房支路和右侧客厅与冰箱支路。厨房多台大功率电器同时开启导致电流越过红线，厨房支路空气开关主动跳闸断电，右侧客厅灯与冰箱继续稳定供电。'
export const beats = [[0, 0], [2, .28], [4, .54], [6, .78]]

function drawHeatWaves(ctx, b, cx, topY, active, phase) {
  if (!active) return
  const { paint } = b
  const dy = Math.sin(phase) * 2
  for (let i = -1; i <= 1; i++) {
    const x = cx + i * 11
    paint(
      `M${x} ${topY + dy}Q${x - 4} ${topY - 7 + dy} ${x} ${topY - 14 + dy}Q${x + 4} ${topY - 21 + dy} ${x} ${topY - 26 + dy}`,
      null, red, 2.2
    )
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall & counter floor
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Phases
  const app2On = p >= .20 && p < .52     // 2nd kitchen appliance turns on
  const app3On = p >= .32 && p < .52     // 3rd kitchen appliance turns on -> OVERLOAD!
  const tripU = ease(.48, .58, p)        // Kitchen breaker trips OPEN!
  const kitchenLive = tripU < 0.5
  const overloadU = ease(.32, .44, p) * (1 - ease(.50, .60, p))
  const doneU = ease(.62, .72, p)        // Verdict badges 100% solid before p=0.78

  // Main current load level (0..1, threshold at 0.72):
  // Normal: 0.38 -> App2: 0.60 -> App3 overload: 0.94 -> After trip: drops cleanly to 0.30!
  const loadLevel =
    0.38
    + ease(.18, .26, p) * 0.22
    + ease(.30, .42, p) * 0.34
    - ease(.50, .62, p) * 0.64

  // =========================================================================
  // TOP CENTER: MAIN DISTRIBUTION / BREAKER PANEL (x = 224..416, y = 26..132)
  // =========================================================================
  const bx = 224, by = 26, bw = 192, bh = 104
  box(bx, by, bw, bh, 12, '#eef2ec', ink, 2.8)
  box(bx + 10, by + 10, bw - 20, bh - 20, 6, '#d9e3df', ink, 2)

  // Horizontal Current Load Meter across top of breaker panel (zero numbers!)
  const mx = bx + 22, my = by + 20, mw = bw - 44, mh = 16
  box(mx, my, mw, mh, 4, '#243c39', ink, 2)
  const fillW = Math.max(8, (mw - 4) * loadLevel)
  const meterCol = loadLevel > 0.72 ? red : (loadLevel > 0.55 ? gold : teal)
  box(mx + 2, my + 2, fillW, mh - 4, 2, meterCol)
  // Red overload threshold notch at 72%
  const threshX = mx + mw * 0.72
  paint(`M${threshX} ${my - 4}V${my + mh + 4}`, null, red, 3)

  // Left Branch Breaker Switch (Kitchen): flips UP (ON, teal) -> DOWN (TRIPPED, red)
  const lbX = bx + 44, swY = by + 56
  box(lbX, swY, 36, 42, 5, paper, ink, 2.2)
  // Switch status indicator dot
  oval(lbX + 18, swY + 9, 4, 4, kitchenLive ? (overloadU > 0.4 ? red : teal) : red)
  // Toggle lever: slides from top (y+18) down to bottom (y+30) when tripped
  const leftToggleY = swY + 18 + tripU * 12
  box(lbX + 6, leftToggleY, 24, 9, 3, kitchenLive ? '#3b5c58' : red, ink, 2)

  // Right Branch Breaker Switch (Living Room & Fridge): stays solidly UP (ON, teal)
  const rbX = bx + 112
  box(rbX, swY, 36, 42, 5, paper, ink, 2.2)
  oval(rbX + 18, swY + 9, 4, 4, teal)
  box(rbX + 6, swY + 18, 24, 9, 3, teal, ink, 2)

  // =========================================================================
  // BRANCH WIRING
  // =========================================================================
  // LEFT WIRE (Kitchen branch): shows physical open break gap when tripped!
  const lWireCol = kitchenLive ? (overloadU > 0.35 ? red : gold) : '#9ba6a3'
  const lWireW = kitchenLive ? (overloadU > 0.35 ? 5.2 : 3.6) : 3
  // Segment from breaker left side out to x=156, then down to kitchen counter
  paint(`M${bx} 92H186`, null, ink, 7)
  paint(`M${bx} 92H186`, null, lWireCol, lWireW)
  // Breaker air-gap zone between x=156 and x=186 when tripped!
  const gapShift = tripU * 14
  if (tripU < 0.05) {
    paint('M150 92H186', null, ink, 7)
    paint('M150 92H186', null, lWireCol, lWireW)
  } else {
    // Open angled switch-cut arm showing deliberate circuit disconnect
    paint(`M186 92L${(186 - 26).toFixed(1)} ${(92 - gapShift * 1.4).toFixed(1)}`, null, red, 3.8)
    oval(186, 92, 4, 4, paper, ink, 2)
    oval(150, 92, 4, 4, paper, ink, 2)
  }
  paint('M150 92H144V174', null, ink, 7)
  paint('M150 92H144V174', null, lWireCol, lWireW)

  // RIGHT WIRE (Living Room & Fridge core branch): stays continuous, bright teal!
  paint(`M${bx + bw} 92H492V174`, null, ink, 7)
  paint(`M${bx + bw} 92H492V174`, null, teal, 3.8)

  // =========================================================================
  // LEFT ROOM: KITCHEN HIGH-POWER APPLIANCES (x = 40..286, y = 174..326)
  // =========================================================================
  box(40, 174, 246, 152, 10, kitchenLive ? '#f8f2e4' : '#d6d4cc', ink, 2.6)
  // Kitchen counter ledge
  box(48, 286, 230, 14, 3, '#c9b89c', ink, 2)

  // Appliance 1: Electric Kettle (x=88, always on until trip)
  const k1Active = kitchenLive
  paint('M68 286L74 236H104L110 286Z', k1Active ? '#f5c26b' : '#9ba3a0', ink, 2.4)
  paint('M106 244Q120 244 120 262Q120 276 108 276', null, ink, 3)
  box(74, 230, 30, 7, 3, '#576f6b', ink, 2)
  oval(89, 266, 4.5, 4.5, k1Active ? red : '#6c7572')
  drawHeatWaves(ctx, b, 89, 224, k1Active && overloadU > 0.3, p * 16)

  // Appliance 2: Toaster / Oven (x=166, turns on at p=0.20, shuts off at trip)
  const k2Active = app2On && kitchenLive
  box(134, 234, 64, 52, 7, k2Active ? '#f7b296' : '#a7aeab', ink, 2.4)
  box(144, 246, 44, 24, 4, k2Active ? '#e05a33' : '#6b7572', ink, 2)
  if (k2Active) {
    paint('M150 258H182', null, '#fff0b3', 3)
  }
  drawHeatWaves(ctx, b, 166, 228, k2Active, p * 16 + 1)

  // Appliance 3: Induction Cooker + Pot (x=242, turns on at p=0.32 -> triggers overload!)
  const k3Active = app3On && kitchenLive
  box(212, 272, 60, 14, 4, '#445956', ink, 2.2)
  if (k3Active) {
    box(220, 274, 44, 4, 2, red)
  }
  // Cooking pot on induction stove
  box(220, 244, 44, 28, 4, k3Active ? '#e88b5a' : '#96a09d', ink, 2.4)
  box(214, 252, 6, 6, 2, ink)
  box(264, 252, 6, 6, 2, ink)
  drawHeatWaves(ctx, b, 242, 238, k3Active, p * 16 + 2)

  // =========================================================================
  // RIGHT ROOM: LIVING ROOM LAMP + FRIDGE CORE CIRCUIT (x = 354..600, y = 174..326)
  // =========================================================================
  box(354, 174, 246, 152, 10, '#f9f5e6', ink, 2.6)

  // Warm pendant lamp cone (ALWAYS bright & uninterrupted!)
  ctx.save()
  ctx.globalAlpha = 0.65
  paint('M404 226L456 226L490 322L370 322Z', grad(430, 226, 430, 322, '#ffe88acc', '#ffe88a00'))
  ctx.restore()
  // Pendant cord & shade
  paint('M430 174V204', null, ink, 2.6)
  paint('M402 226Q408 202 430 202Q452 202 458 226Z', gold, ink, 2.6)
  oval(430, 226, 10, 6, '#fff8cf', ink, 1.8)

  // Upright Refrigerator (ALWAYS running cool & steady!)
  box(506, 204, 68, 118, 8, '#eef8f6', ink, 2.6)
  paint('M506 250H574', null, ink, 2.4)
  // Handles
  box(514, 222, 5, 18, 2, '#7b9490', ink, 1.5)
  box(514, 264, 5, 28, 2, '#7b9490', ink, 1.5)
  // Cool running indicator light on fridge door
  oval(558, 218, 5, 5, teal, ink, 1.6)

  // =========================================================================
  // FLOOR VERDICT BADGES (100% solid before p=0.78!)
  // =========================================================================
  if (doneU > 0.01) {
    ctx.save()
    ctx.globalAlpha = doneU
    // Left: Controlled local cutoff (Red power-off circle with vertical bar)
    oval(163, 362, 16, 16, '#fdf2ee', red, 2.8)
    paint('M163 353V363', null, red, 3.2)
    paint('M155 357A9 9 0 1 0 171 357', null, red, 2.6)

    // Right: Core circuit uninterrupted (Teal checkmark)
    oval(477, 362, 16, 16, '#eaf7f4', teal, 2.8)
    paint('M469 362L475 368L486 355', null, teal, 3.2)
    ctx.restore()
  }
}
