import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '中央大清单夹有三个待勾选复选框，周围坐着四个人。先短促示意一人点灯勾选后全员都能共享；随后切回现实，四人互相转头观望、虚线箭头彼此指向，窗外月亮升起，清单始终空白并亮起红棕问号警示。'
export const beats = [[0, 0], [2, .28], [4, .54], [6, .78]]

function drawMember(ctx, b, x, y, shirt, lookX, lookY, headTilt = 0, benefitGlow = 0) {
  const { box, oval } = b
  ctx.save()
  ctx.translate(x, y)

  // Soft glow when receiving shared checklist in the hypothetical beat
  if (benefitGlow > 0.01) {
    ctx.save()
    ctx.globalAlpha = benefitGlow * 0.45
    oval(0, 0, 34, 34, '#63c4b3')
    ctx.restore()
  }

  // Shadow
  oval(0, 29, 24, 6, '#203f3b22')
  // Shoulders
  box(-24, 6, 48, 25, [18, 18, 6, 6], shirt, ink, 2.4)
  // Head with slight tilt when looking sideways at others
  ctx.save()
  ctx.rotate(headTilt)
  oval(0, -10, 15, 15, '#f6d2ae', ink, 2.4)
  // Eyes clearly shift to show who they are looking at
  oval(-5 + lookX, -10 + lookY, 2.1, 2.6, ink)
  oval(5 + lookX, -10 + lookY, 2.1, 2.6, ink)
  ctx.restore()

  ctx.restore()
}

function drawDeskLamp(ctx, b, x, y, lit) {
  const { paint, oval, box } = b
  ctx.save()
  ctx.translate(x, y)
  // Base & neck
  box(-12, 14, 24, 6, 3, ink)
  paint('M-2 14L-8 -4L4 -14', null, ink, 3)
  // Warm light cone when lit
  if (lit > 0.01) {
    ctx.save()
    ctx.globalAlpha = lit * 0.45
    paint('M6 -10L34 18L-6 22Z', gold)
    ctx.restore()
  }
  // Lamp shade
  paint('M-2 -18L14 -10L6 -2L-8 -10Z', lit > 0.1 ? gold : '#9aaea9', ink, 2)
  if (lit > 0.1) oval(8, -7, 4, 4, paper)
  ctx.restore()
}

function drawCurvedArrow(ctx, x1, y1, cx, cy, x2, y2, color, width, progress, dashed = true) {
  if (progress <= 0.01) return
  ctx.save()
  ctx.globalAlpha *= progress
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (dashed) ctx.setLineDash([7, 6])
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.quadraticCurveTo(cx, cy, x2, y2)
  ctx.stroke()
  ctx.setLineDash([])

  // Arrowhead aligned with tangent at end point (x2 - cx, y2 - cy)
  const ang = Math.atan2(y2 - cy, x2 - cx)
  const head = 10
  ctx.beginPath()
  ctx.moveTo(x2 - head * Math.cos(ang - 0.52), y2 - head * Math.sin(ang - 0.52))
  ctx.lineTo(x2, y2)
  ctx.lineTo(x2 - head * Math.cos(ang + 0.52), y2 - head * Math.sin(ang + 0.52))
  ctx.stroke()
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // --- Phase Timing ---
  // 0.05..0.34: Brief hypothetical ("If one person lights a lamp and checks the list, everyone shares it")
  // 0.34..0.42: Fade hypothetical back to reality
  // 0.44..1.00: Reality ("Everyone waits and looks at each other while the moon rises; list stays blank + warning")
  const hypoIn = ease(.05, .11, p)
  const hypoOut = 1 - ease(.34, .41, p)
  const hypoA = hypoIn * hypoOut

  const check1 = ease(.11, .16, p) * hypoOut
  const check2 = ease(.15, .20, p) * hypoOut
  const check3 = ease(.19, .24, p) * hypoOut
  const shareA = ease(.23, .30, p) * hypoOut

  const nightU = ease(.42, .80, p)      // Moon rises & dusk settles monotonically
  const waitU = ease(.45, .60, p)       // Everyone turns head to watch others
  const warnA = ease(.68, .77, p)       // Blank boxes turn warning red + geometric question badge (clear at p=0.78)

  // Warm editorial backdrop + subtle evening tint as night falls
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  if (nightU > 0.01) {
    ctx.save()
    ctx.globalAlpha = nightU * 0.24
    box(0, 0, 640, 336, 0, '#2a4d54')
    ctx.restore()
  }
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#c9b695', 2)

  // --- Evening Window (Top Right) showing monotonic passage of the night ---
  const wx = 532, wy = 20, ww = 84, wh = 66
  box(wx, wy, ww, wh, 10, '#24464b', ink, 2.4)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(wx + 2, wy + 2, ww - 4, wh - 4, 8)
  ctx.clip()
  // Rising crescent moon (strictly rises with nightU)
  const moonY = wy + wh + 14 - nightU * 48
  const moonX = wx + 32
  oval(moonX, moonY, 13, 13, gold)
  oval(moonX + 6, moonY - 4, 11, 11, '#24464b')
  // Two tiny stars twinkling steadily on once night deepens
  const starA = ease(.56, .72, p)
  if (starA > 0.01) {
    ctx.globalAlpha = starA
    oval(wx + 60, wy + 20, 2.5, 2.5, paper)
    oval(wx + 68, wy + 38, 2, 2, gold)
  }
  ctx.restore()
  // Window mullion cross
  paint(`M${wx + ww / 2} ${wy}V${wy + wh}M${wx} ${wy + wh / 2}H${wx + ww}`, null, '#41696e', 1.8)

  // --- Member Positions around the Central Checklist ---
  const members = [
    { x: 118, y: 140, shirt: teal },     // 0: Top-Left (hypothetical volunteer)
    { x: 522, y: 140, shirt: '#5b8a82' },// 1: Top-Right
    { x: 118, y: 294, shirt: '#7a9476' },// 2: Bottom-Left
    { x: 522, y: 294, shirt: '#b58453' },// 3: Bottom-Right
  ]

  // Desk lamp beside Top-Left member
  drawDeskLamp(ctx, b, 62, 132, hypoA)

  // --- Hypothetical Share Rays (0.23..0.34): One person's list radiates to all 3 others ---
  if (shareA > 0.01) {
    const cx = 320, cy = 196
    drawCurvedArrow(ctx, cx + 68, cy - 34, 444, 146, 488, 142, teal, 3.2, shareA, false)
    drawCurvedArrow(ctx, cx - 68, cy + 36, 200, 266, 152, 286, teal, 3.2, shareA, false)
    drawCurvedArrow(ctx, cx + 68, cy + 36, 440, 266, 488, 286, teal, 3.2, shareA, false)
    // Effort ray from volunteer (member 0) into checklist
    drawCurvedArrow(ctx, 152, 142, 204, 146, cx - 68, cy - 34, gold, 3.4, hypoA, false)
  }

  // --- Reality Mutual-Waiting Loop Arrows (Clockwise around perimeter, avoiding checklist) ---
  if (waitU > 0.01) {
    // 0 -> 1 (Top: Left looks right)
    drawCurvedArrow(ctx, 160, 116, 320, 48, 480, 116, red, 3.0, ease(.46, .56, p), true)
    // 1 -> 3 (Right: Top-Right looks down)
    drawCurvedArrow(ctx, 542, 178, 566, 218, 542, 256, red, 3.0, ease(.50, .60, p), true)
    // 3 -> 2 (Bottom: Bottom-Right looks left)
    drawCurvedArrow(ctx, 480, 318, 320, 366, 160, 318, red, 3.0, ease(.54, .64, p), true)
    // 2 -> 0 (Left: Bottom-Left looks up)
    drawCurvedArrow(ctx, 98, 256, 74, 218, 98, 178, red, 3.0, ease(.58, .68, p), true)
  }

  // --- Draw Four Members with Clear Gaze Shifts ---
  // Hypothetical: member 0 looks at list; others look at list
  // Reality: 0 looks right (->1), 1 looks down (->3), 3 looks left (->2), 2 looks up (->0)
  const gazes = [
    { hx: 2.5, hy: 1.0, wx: 3.6, wy: -0.4, tilt: 0.08 },
    { hx: -2.4, hy: 1.0, wx: 0.4, wy: 3.4, tilt: 0.06 },
    { hx: 2.4, hy: -1.0, wx: -0.4, wy: -3.4, tilt: -0.06 },
    { hx: -2.4, hy: -1.0, wx: -3.6, wy: 0.4, tilt: -0.08 },
  ]

  members.forEach((m, i) => {
    const g = gazes[i]
    const lookX = g.hx * (1 - waitU) + g.wx * waitU
    const lookY = g.hy * (1 - waitU) + g.wy * waitU
    const tilt = g.tilt * waitU
    const glow = i === 0 ? hypoA * 0.6 : shareA
    drawMember(ctx, b, m.x, m.y, m.shirt, lookX, lookY, tilt, glow)
  })

  // --- Central Large Clipboard with 3 Checkboxes ---
  const bx = 252, by = 104, bw = 136, bh = 186
  // Drop shadow
  box(bx + 5, by + 7, bw, bh, 14, '#203f3b22')
  // Wooden clipboard backing
  box(bx, by, bw, bh, 14, '#cfa875', ink, 2.8)
  // Paper sheet
  box(bx + 10, by + 16, bw - 20, bh - 26, 8, paper, ink, 2)
  // Top metal clip
  box(bx + 42, by - 8, 52, 22, 6, '#5c7c77', ink, 2.4)
  oval(bx + 68, by + 2, 4, 4, paper)

  // Three checkboxes + placeholder lines (zero text!)
  const checks = [check1, check2, check3]
  const rowYs = [by + 48, by + 94, by + 140]
  rowYs.forEach((ry, idx) => {
    const cVal = checks[idx]
    const boxStroke = cVal > 0.2 ? teal : warnA > 0.2 ? red : ink
    const boxFill = cVal > 0.2 ? '#e0f4f0' : warnA > 0.2 ? '#fdf0ec' : '#fffdf6'
    box(bx + 24, ry - 13, 26, 26, 5, boxFill, boxStroke, 2.4)

    // Placeholder item bar
    box(bx + 60, ry - 5, 52, 10, 4, cVal > 0.2 ? '#a5d4cb' : '#dfd4be')

    // Checkmark during hypothetical beat only
    if (cVal > 0.02) {
      ctx.save()
      ctx.globalAlpha = cVal
      paint(
        `M${bx + 29} ${ry}L${bx + 35} ${ry + 7}L${bx + 46} ${ry - 8}`,
        null,
        teal,
        3.6
      )
      ctx.restore()
    }
  })

  // --- Warning Question Emblem (Pure Geometric Path, Zero Text) when list stays blank ---
  if (warnA > 0.01) {
    ctx.save()
    ctx.globalAlpha = warnA
    const qx = 320
    const qy = 294
    const s = 0.8 + 0.2 * warnA
    ctx.translate(qx, qy)
    ctx.scale(s, s)
    // Red-rust warning badge
    oval(0, 0, 24, 24, red, paper, 3)
    // Pure geometric question mark curve + dot (no fillText)
    paint('M-7 -6C-7 -13 7 -13 7 -5C7 0 0 1 0 6', null, paper, 3.8)
    oval(0, 12.5, 2.5, 2.5, paper)
    ctx.restore()
  }
}
