import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上下对照两条被同时拨动的绷紧琴弦与右侧波形图：上方无阻尼琴弦持续等幅震荡停不下来；下方装配红色阻尼器的琴弦振幅按金色包络迅速衰减归零，并将机械能转化为微热红点使结构彻底稳住。'
export const beats = [[0, 0], [2, .24], [5, .56], [7, .78]]

function drawArrow(paint, x1, y1, x2, y2, color, width = 3.2, head = 8) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len < 2) return
  const ux = dx / len
  const uy = dy / len
  const px = -uy
  const py = ux
  const bx = x2 - ux * head
  const by = y2 - uy * head
  paint(
    `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}` +
    `M${(bx + px * head * 0.55).toFixed(1)} ${(by + py * head * 0.55).toFixed(1)}` +
    `L${x2.toFixed(1)} ${y2.toFixed(1)}` +
    `L${(bx - px * head * 0.55).toFixed(1)} ${(by - py * head * 0.55).toFixed(1)}`,
    null,
    color,
    width
  )
}

export function draw(ctx, p) {
  const { box, oval, grad, paint } = brushes(ctx)

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Plucking phase:
  // 0.00 - 0.14: taut strings pulled down slightly by golden pick
  // 0.14 - 0.74: release & oscillation! Top = undamped (constant amp), Bottom = damped (decays to 0)
  // 0.74 - 1.00: crisp final comparison (p = 0.78 100% solid)
  const pull = ease(0.02, 0.12, p) * (1 - ease(0.12, 0.16, p))
  const oscT = Math.max(0, Math.min(1, (p - 0.14) / 0.60))

  // Two horizontal wooden soundboard bays (top: undamped y=104, bottom: damped y=242)
  const topY = 104
  const botY = 242
  const strL = 56
  const strR = 278
  const strMid = (strL + strR) / 2 // 167

  // Background soundboard cards for strings (left) and wave recorders (right)
  box(36, 44, 260, 120, 12, paper, ink, 2.2)
  box(36, 182, 260, 124, 12, '#fff9ea', ink, 2.2)
  box(314, 44, 290, 120, 12, paper, ink, 2.2)
  box(314, 182, 290, 124, 12, '#fff9ea', ink, 2.2)

  // Wooden bridge posts for both strings
  for (const sy of [topY, botY]) {
    box(strL - 10, sy - 16, 14, 32, 4, '#8c6b4f', ink, 2)
    box(strR - 4, sy - 16, 14, 32, 4, '#8c6b4f', ink, 2)
    // Center rest line
    ctx.save()
    ctx.setLineDash([4, 4])
    paint(`M${strL + 4} ${sy}H${strR - 4}`, null, '#203f3b33', 1.6)
    ctx.restore()
  }

  // Current string displacements
  const maxAmp = 34
  const freq = Math.PI * 10 // 5 full cycles across oscT in [0..1]
  const topDisp = p < 0.14
    ? pull * maxAmp
    : Math.cos(oscT * freq) * maxAmp
  const dampFactor = Math.exp(-4.4 * oscT)
  const botDisp = p < 0.14
    ? pull * maxAmp
    : Math.cos(oscT * freq) * maxAmp * dampFactor

  // Subtle vibration ghost envelope on TOP (undamped) string to show persistent ringing
  if (oscT > 0.04) {
    ctx.save()
    ctx.globalAlpha = 0.22
    paint(`M${strL + 4} ${topY}Q${strMid} ${topY - maxAmp * 1.45} ${strR - 4} ${topY}`, null, teal, 2.2)
    paint(`M${strL + 4} ${topY}Q${strMid} ${topY + maxAmp * 1.45} ${strR - 4} ${topY}`, null, teal, 2.2)
    ctx.restore()
  }

  // Draw TOP string (undamped: teal)
  paint(
    `M${strL + 4} ${topY}Q${strMid} ${(topY + topDisp * 1.45).toFixed(1)} ${strR - 4} ${topY}`,
    null,
    teal,
    3.6
  )

  // Draw DAMPING PISTON / FRICTION PAD attached beneath bottom string (at x = 212)
  const dampX = 212
  const dampStrY = botY + botDisp * 0.72
  // Damper cylinder anchored on bottom board
  box(dampX - 11, botY + 26, 22, 26, 4, '#d9cdb6', ink, 2)
  // Piston rod moving with string
  paint(`M${dampX} ${dampStrY.toFixed(1)}V${(dampStrY + 34).toFixed(1)}`, null, ink, 3.2)
  box(dampX - 8, dampStrY + 30, 16, 7, 2, red, ink, 1.8)
  // Warm red heat dots dissipated from damper as energy converts to heat
  const heatA = ease(0.20, 0.62, p)
  if (heatA > 0.01) {
    ctx.save()
    ctx.globalAlpha = heatA
    oval(dampX + 20, botY + 32, 4.2, 4.2, red, ink, 1.2)
    oval(dampX + 30, botY + 22, 3.6, 3.6, red, ink, 1.2)
    oval(dampX + 24, botY + 44, 3.4, 3.4, gold, ink, 1.2)
    ctx.restore()
  }

  // Draw BOTTOM string (damped: ink/red, settles flat & stable!)
  paint(
    `M${strL + 4} ${botY}Q${strMid} ${(botY + botDisp * 1.45).toFixed(1)} ${strR - 4} ${botY}`,
    null,
    oscT > 0.85 ? ink : red,
    3.6
  )

  // Golden plucking pick cue only during initial pluck (cleanly gone before p = 0.20)
  if (pull > 0.02) {
    ctx.save()
    ctx.globalAlpha = pull
    for (const sy of [topY, botY]) {
      const pick = new Path2D()
      pick.moveTo(strMid, sy + pull * maxAmp + 4)
      pick.lineTo(strMid - 9, sy + pull * maxAmp + 20)
      pick.lineTo(strMid + 9, sy + pull * maxAmp + 20)
      pick.closePath()
      paint(pick, gold, ink, 1.8)
    }
    ctx.restore()
  }

  // ================= RIGHT PANELS: REAL-TIME WAVEFORM & DECAY ENVELOPE =================
  const waveL = 332
  const waveW = 254
  const waveAmp = 36

  // Horizontal center axes in both waveform monitors
  for (const wy of [topY, botY]) {
    paint(`M${waveL} ${wy}H${waveL + waveW}`, null, '#203f3b33', 1.8)
  }

  // Draw waveforms up to current oscT (100% complete & crisp at p = 0.78!)
  const samples = 96
  const maxIdx = Math.max(1, Math.floor(oscT * samples))

  if (oscT > 0.01) {
    // 1) Top undamped waveform (constant amplitude)
    let dTop = ''
    for (let i = 0; i <= maxIdx; i++) {
      const u = i / samples
      const wx = waveL + u * waveW
      const wy = topY - Math.cos(u * freq) * waveAmp
      dTop += (i === 0 ? 'M' : 'L') + `${wx.toFixed(1)} ${wy.toFixed(1)}`
    }
    paint(dTop, null, teal, 3)

    // Top flat envelope dashed lines (amplitude never shrinks)
    ctx.save()
    ctx.setLineDash([5, 4])
    paint(`M${waveL} ${topY - waveAmp}H${(waveL + oscT * waveW).toFixed(1)}`, null, '#32877c77', 1.8)
    paint(`M${waveL} ${topY + waveAmp}H${(waveL + oscT * waveW).toFixed(1)}`, null, '#32877c77', 1.8)
    ctx.restore()

    // 2) Bottom damped waveform (exponential decay -> flat calm line!)
    let dBot = ''
    let envUpper = ''
    let envLower = ''
    for (let i = 0; i <= maxIdx; i++) {
      const u = i / samples
      const wx = waveL + u * waveW
      const env = Math.exp(-4.4 * u) * waveAmp
      const wy = botY - Math.cos(u * freq) * env
      dBot += (i === 0 ? 'M' : 'L') + `${wx.toFixed(1)} ${wy.toFixed(1)}`
      envUpper += (i === 0 ? 'M' : 'L') + `${wx.toFixed(1)} ${(botY - env).toFixed(1)}`
      envLower += (i === 0 ? 'M' : 'L') + `${wx.toFixed(1)} ${(botY + env).toFixed(1)}`
    }
    // Golden exponential decay envelope curves
    ctx.save()
    ctx.setLineDash([5, 4])
    paint(envUpper, null, gold, 2.2)
    paint(envLower, null, gold, 2.2)
    ctx.restore()

    // Crisp damped red wave
    paint(dBot, null, red, 3.2)

    // Stability checkmark dot at the calm end of damped wave once settled
    if (oscT > 0.85) {
      const endX = waveL + waveW
      oval(endX, botY, 7.5, 7.5, teal, ink, 2)
      paint(`M${endX - 3.5} ${botY}L${endX - 1} ${botY + 3}L${endX + 4} ${botY - 3}`, null, paper, 2.2)
    }
  }

  // ================= TABLETOP BOTTOM: MECHANICAL ENERGY -> HEAT -> STABILITY =================
  box(52, 336, 536, 52, 10, paper, ink, 2.2)

  // Mechanical vibration energy bar (teal, shrinks as damping absorbs energy)
  const mechFrac = Math.exp(-3.4 * oscT)
  const heatFrac = 1 - mechFrac

  // Left meter: Mechanical Energy (teal)
  box(74, 350, 152, 24, 7, '#e8e2d0', ink, 1.8)
  if (mechFrac > 0.03) {
    box(77, 353, Math.max(8, 146 * mechFrac), 18, 5, teal, ink, 1.4)
  }

  // Middle conversion arrow
  drawArrow(paint, 244, 362, 294, 362, gold, 3.8, 9)

  // Right meter: Dissipated Heat Energy (red, grows synchronously)
  box(312, 350, 152, 24, 7, '#e8e2d0', ink, 1.8)
  if (heatFrac > 0.03) {
    box(315, 353, Math.max(8, 146 * heatFrac), 18, 5, red, ink, 1.4)
  }

  // Far right stability icon: flat horizontal calm beam + green check
  paint('M492 362H538', null, ink, 3.2)
  oval(556, 362, 11, 11, '#d8efe6', teal, 2.2)
  paint('M551 362L555 366L562 358', null, teal, 2.4)
}
