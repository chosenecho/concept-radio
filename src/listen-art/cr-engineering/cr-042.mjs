import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '两口并排放在相同灶火上的锅：左边的薄锅点火就迅速沸腾、关火后立刻变凉；右边厚重的铸铁锅升温慢得多，但关掉灶火后锅壁依然余温滚烫、汤面持续冒着热气。'
export const beats = [[0, 0], [2, .26], [4, .52], [6, .78]]

// Deterministic temperature curves for thin pot vs thick cast-iron pot
// Flame is ON during p in [0.06, 0.44], OFF after p = 0.44
function thinTemp(t) {
  if (t <= 0.06) return 0.12
  if (t <= 0.44) {
    const u = Math.min(1, (t - 0.06) / 0.16)
    return 0.12 + 0.84 * (1 - Math.pow(1 - u, 3))
  }
  const u = Math.min(1, (t - 0.44) / 0.18)
  return 0.96 - 0.82 * (1 - Math.pow(1 - u, 2.5))
}

function thickTemp(t) {
  if (t <= 0.06) return 0.12
  if (t <= 0.44) {
    const u = (t - 0.06) / 0.38
    return 0.12 + 0.74 * (u * u * (3 - 2 * u))
  }
  // After flame turns OFF at 0.44, cast iron cools VERY slowly!
  const u = (t - 0.44) / 0.56
  return 0.86 - 0.22 * u
}

function tempColor(temp) {
  if (temp > 0.65) return red
  if (temp > 0.38) return gold
  return teal
}

function drawFlame(ctx, b, cx, y, intensity, phase) {
  if (intensity <= 0.02) return
  const { paint } = b
  const sway = Math.sin(phase) * 2.5
  for (let i = -2; i <= 2; i++) {
    const fx = cx + i * 20
    const h = (18 + (i % 2 === 0 ? 5 : 0)) * intensity
    paint(
      `M${fx - 6} ${y}Q${fx - 7} ${y - h * 0.6} ${fx + sway} ${y - h}Q${fx + 7} ${y - h * 0.6} ${fx + 6} ${y}Z`,
      '#e86a33', ink, 1.4
    )
    paint(
      `M${fx - 3} ${y}Q${fx} ${y - h * 0.55} ${fx + sway * 0.5} ${y - h * 0.62}Q${fx + 3} ${y - h * 0.55} ${fx + 3} ${y}Z`,
      '#ffdd75'
    )
  }
}

function drawSteam(ctx, b, cx, topY, strength, phase) {
  if (strength <= 0.05) return
  const { paint } = b
  ctx.save()
  ctx.globalAlpha = Math.min(1, strength)
  for (let i = -1; i <= 1; i++) {
    const sx = cx + i * 26
    const h = 24 + strength * 30
    const wave = Math.sin(phase + i * 1.4) * 5
    paint(
      `M${sx} ${topY}C${sx - 8 + wave} ${topY - h * 0.35}, ${sx + 8 - wave} ${topY - h * 0.7}, ${sx + wave * 0.5} ${topY - h}`,
      null, '#ffffff', 4.5
    )
    paint(
      `M${sx} ${topY}C${sx - 8 + wave} ${topY - h * 0.35}, ${sx + 8 - wave} ${topY - h * 0.7}, ${sx + wave * 0.5} ${topY - h}`,
      null, '#9db8b3', 1.8
    )
  }
  ctx.restore()
}

function drawThermometer(ctx, b, x, topY, h, temp) {
  const { box, oval } = b
  const col = tempColor(temp)
  // Glass tube
  box(x - 7, topY, 14, h, 7, paper, ink, 2.2)
  // Mercury column
  const fillH = Math.max(8, (h - 14) * temp)
  box(x - 4, topY + h - 8 - fillH, 8, fillH + 4, 4, col)
  // Bottom bulb
  oval(x, topY + h - 2, 12, 12, col, ink, 2.2)
  oval(x - 3, topY + h - 5, 3, 3, '#ffffffaa')
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop kitchen wall & countertop
  box(0, 0, 640, 290, 0, grad(0, 0, 0, 290, '#ddeae2', '#f2efe0'))
  box(0, 290, 640, 110, 0, '#eadcc3')
  paint('M0 290H640', null, '#d4c3a4', 2)

  // Flame intensity: ON during [0.06, 0.44], completely OFF by p=0.48!
  const flameOn = ease(.04, .10, p) * (1 - ease(.42, .48, p))
  const tThin = thinTemp(p)
  const tThick = thickTemp(p)

  // =========================================================================
  // LEFT STOVE + THIN-WALLED POT (x = 166)
  // =========================================================================
  const lx = 166, stoveY = 266
  // Stove burner base & grates
  box(lx - 72, stoveY, 144, 24, 6, '#506662', ink, 2.4)
  // Stove knob (points UP when ON, sideways OFF when OFF)
  oval(lx - 48, stoveY + 12, 7, 7, paper, ink, 1.8)
  const knobAng = flameOn > 0.5 ? -Math.PI / 2 : 0
  paint(
    `M${lx - 48} ${stoveY + 12}L${(lx - 48 + Math.cos(knobAng) * 6).toFixed(1)} ${(stoveY + 12 + Math.sin(knobAng) * 6).toFixed(1)}`,
    null, flameOn > 0.5 ? red : ink, 2.4
  )
  // Flame
  drawFlame(ctx, b, lx, stoveY - 2, flameOn, p * 28)

  // Thin-walled pot (cross-section showing VERY THIN 4px metal walls!)
  const potTop = 168, potH = 82, potW = 116
  // Outer thin shell
  box(lx - potW / 2, potTop, potW, potH, 6, '#d9e3e0', ink, 2.4)
  // Thin handles
  paint(`M${lx - potW / 2} ${potTop + 18}H${lx - potW / 2 - 14}V${potTop + 26}H${lx - potW / 2}`, null, ink, 2.4)
  paint(`M${lx + potW / 2} ${potTop + 18}H${lx + potW / 2 + 14}V${potTop + 26}H${lx + potW / 2}`, null, ink, 2.4)
  // Soup interior (fills almost the entire width -> visibly thin walls!)
  const thinSoupCol = tThin > 0.65 ? '#eb8f47' : (tThin > 0.35 ? '#e6c57a' : '#8fb5b0')
  box(lx - potW / 2 + 5, potTop + 16, potW - 10, potH - 21, 3, thinSoupCol, ink, 1.6)
  // Boiling bubbles when hot
  if (tThin > 0.68) {
    oval(lx - 22, potTop + 28, 4.5, 4.5, '#fff6d6', ink, 1.2)
    oval(lx + 12, potTop + 24, 5.5, 5.5, '#fff6d6', ink, 1.2)
    oval(lx + 28, potTop + 34, 3.5, 3.5, '#fff6d6', ink, 1.2)
  }
  // Steam (only when hot -> completely gone at p=0.78!)
  drawSteam(ctx, b, lx, potTop - 4, Math.max(0, (tThin - 0.45) / 0.5), p * 12)
  // Thermometer beside thin pot
  drawThermometer(ctx, b, 68, 128, 124, tThin)

  // =========================================================================
  // RIGHT STOVE + THICK HEAVY CAST-IRON POT (x = 456)
  // =========================================================================
  const rx = 456
  box(rx - 72, stoveY, 144, 24, 6, '#506662', ink, 2.4)
  oval(rx - 48, stoveY + 12, 7, 7, paper, ink, 1.8)
  paint(
    `M${rx - 48} ${stoveY + 12}L${(rx - 48 + Math.cos(knobAng) * 6).toFixed(1)} ${(stoveY + 12 + Math.sin(knobAng) * 6).toFixed(1)}`,
    null, flameOn > 0.5 ? red : ink, 2.4
  )
  drawFlame(ctx, b, rx, stoveY - 2, flameOn, p * 28 + 1)

  // Thick cast-iron pot (cross-section showing HEAVY 18px thick heat-retaining walls!)
  const ironGlow = Math.max(0, (tThick - 0.35) / 0.55)
  const ironCol = ironGlow > 0.45 ? '#753c2e' : '#3b4a48'
  const ironEdge = ironGlow > 0.45 ? red : ink
  // Heavy thick cast-iron body
  box(rx - potW / 2 - 4, potTop - 4, potW + 8, potH + 4, 12, ironCol, ironEdge, 3.2)
  // Warm stored-heat inner wall glow band inside the thick iron walls
  if (ironGlow > 0.25) {
    box(rx - potW / 2 + 4, potTop + 6, potW - 8, potH - 12, 8, '#c95e36')
  }
  // Thick sturdy cast-iron loop handles
  box(rx - potW / 2 - 18, potTop + 14, 14, 12, 4, ironCol, ink, 2.4)
  box(rx + potW / 2 + 4, potTop + 14, 14, 12, 4, ironCol, ink, 2.4)
  // Soup interior (visibly narrower cavity framed by the thick heat-storing walls!)
  const thickSoupCol = tThick > 0.60 ? '#eb8f47' : (tThick > 0.35 ? '#e6c57a' : '#8fb5b0')
  box(rx - potW / 2 + 18, potTop + 16, potW - 36, potH - 34, 4, thickSoupCol, ink, 2)
  // Simmering bubbles still active at p=0.78 even after flame is OFF!
  if (tThick > 0.58) {
    oval(rx - 14, potTop + 26, 4.5, 4.5, '#fff6d6', ink, 1.2)
    oval(rx + 14, potTop + 30, 5, 5, '#fff6d6', ink, 1.2)
  }
  // Persistent rich steam rising from cast-iron pot even after flame is OFF!
  drawSteam(ctx, b, rx, potTop - 8, Math.max(0, (tThick - 0.40) / 0.48), p * 12 + 2)
  // Thermometer beside cast-iron pot
  drawThermometer(ctx, b, 572, 128, 124, tThick)

  // =========================================================================
  // BOTTOM SHARED TEMPERATURE-TIME CURVE STRIP (y = 308..384, ZERO TEXT!)
  // =========================================================================
  const gx = 86, gy = 306, gw = 468, gh = 76
  box(gx, gy, gw, gh, 10, paper, ink, 2.2)

  // Flame-ON shaded band (from t=0.06 to t=0.44)
  const onX0 = gx + 14 + 0.06 * (gw - 28)
  const onX1 = gx + 14 + 0.44 * (gw - 28)
  box(onX0, gy + 8, onX1 - onX0, gh - 16, 4, '#fae3d2')
  // Vertical flame-off divider line
  paint(`M${onX1.toFixed(1)} ${gy + 8}V${gy + gh - 8}`, null, '#c9936e', 2)

  // Plot both curves deterministically up to current progress p
  const steps = Math.max(2, Math.floor(p * 64))
  let thinD = ''
  let thickD = ''
  for (let i = 0; i <= steps; i++) {
    const t = (i / 64)
    const cx = gx + 14 + t * (gw - 28)
    const yThin = gy + gh - 12 - thinTemp(t) * (gh - 24)
    const yThick = gy + gh - 12 - thickTemp(t) * (gh - 24)
    thinD += (i === 0 ? 'M' : 'L') + cx.toFixed(1) + ' ' + yThin.toFixed(1)
    thickD += (i === 0 ? 'M' : 'L') + cx.toFixed(1) + ' ' + yThick.toFixed(1)
  }
  // Thin pot curve (sharp rise, sharp drop -> teal/blue-gray)
  paint(thinD, null, teal, 2.8)
  // Thick cast-iron pot curve (slow rise, stays high long after flame off -> bold red-amber)
  paint(thickD, null, red, 4.2)

  // Current time marker dots on both curves
  const curX = gx + 14 + p * (gw - 28)
  const curYThin = gy + gh - 12 - tThin * (gh - 24)
  const curYThick = gy + gh - 12 - tThick * (gh - 24)
  oval(curX, curYThin, 5, 5, teal, ink, 1.8)
  oval(curX, curYThick, 6, 6, red, ink, 2)
}
