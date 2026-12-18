import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '医院手术室无影灯同时连着左侧主电源和右侧独立备用发电机。主电源线路突然断开后，中间切换开关立刻倒向右侧独立发电机，无影灯持续明亮、生命体征波形平稳不断。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawBolt(ctx, b, cx, cy, scale, fill) {
  const { paint } = b
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(scale, scale)
  paint('M2 -14L-10 2H0L-3 14L10 -2H0Z', fill, ink, 2)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall & hospital floor
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  // Timeline phases
  const failU = ease(.26, .34, p)       // Main power snaps!
  const switchU = ease(.34, .48, p)     // Transfer switch flips from Left to Right
  const backupOn = ease(.44, .56, p)    // Backup generator ramps to 100% power
  // Brief subtle dip only during the transfer gap (0.28..0.44), back to 100% by 0.50!
  const dip = Math.sin(ease(.28, .44, p) * Math.PI) * 0.28
  const lampPower = 1 - dip

  // --- OPERATING ROOM CEILING & SURGICAL LAMP (Top Center) ---
  // Ceiling arm
  box(312, 16, 16, 30, 3, '#7b9490', ink, 2.4)
  oval(320, 48, 12, 8, '#9cb4af', ink, 2.2)

  // Warm surgical light cone (stays brightly lit through backup takeover!)
  ctx.save()
  ctx.globalAlpha = 0.25 + lampPower * 0.55
  paint(
    'M258 84L382 84L448 232L192 232Z',
    grad(320, 84, 320, 232, '#ffe88acc', '#ffe88a00')
  )
  ctx.restore()

  // Surgical lamp dome
  paint('M252 84Q256 48 320 48Q384 48 388 84Z', '#eef5f3', ink, 2.8)
  // Glowing lens underside
  oval(320, 84, 64, 11, lampPower > 0.8 ? '#fff4b8' : '#e6d8a2', ink, 2.4)
  // Individual lamp LED pods
  for (let i = -2; i <= 2; i++) {
    oval(320 + i * 20, 84, 5.5, 3.2, gold, ink, 1.4)
  }

  // Operating table + steady vital monitor inside the illuminated zone
  // Hospital bed / table silhouette
  box(264, 212, 112, 16, 6, paper, ink, 2.4)
  box(308, 228, 24, 18, 3, '#97a6a1', ink, 2.2)
  // Heartbeat / vital sign monitor screen (proves zero blackout!)
  box(264, 146, 112, 54, 8, '#1e3a37', ink, 2.6)
  // Steady ECG pulse waveform across screen (always unbroken!)
  const pulseColor = backupOn > 0.5 ? '#5be0c2' : '#4fd1b5'
  paint(
    'M274 176H294L301 160L309 190L317 156L325 182L331 176H366',
    null, pulseColor, 2.8
  )
  // Steady green/teal status dot on monitor corner
  oval(364, 156, 4, 4, '#5be0c2')

  // --- TRANSFER SWITCH HUB (Center, y=276) ---
  const swX = 320, swY = 286
  // Vertical power conduit from Transfer Switch UP to Surgical Lamp
  paint(`M${swX} ${swY - 26}V246`, null, '#5a7370', 8)
  paint(`M${swX} ${swY - 26}V246`, null, lampPower > 0.8 ? gold : '#b5a87a', 3.5)

  // --- LEFT POWER SOURCE: MAIN GRID POWER (x=118) ---
  const lx = 118, ly = 236
  oval(lx, 336, 64, 9, '#8c76582a')
  // Main power box
  box(lx - 48, ly, 96, 94, 10, failU > 0.5 ? '#ded8cb' : paper, failU > 0.5 ? '#8e8a80' : ink, 2.8)
  // Utility grid header bar
  box(lx - 38, ly + 10, 76, 18, 4, failU > 0.5 ? '#b3ada1' : teal, ink, 2)
  // Power bolt emblem
  drawBolt(ctx, b, lx, ly + 56, 1.15, failU > 0.5 ? '#a39e93' : gold)

  // Left cable from Main Power to Transfer Switch (breaks cleanly when failU > 0!)
  const gap = failU * 20
  const leftWireColor = failU > 0.3 ? '#8e9694' : teal
  // Left segment (from box to break point x=224)
  paint(`M${lx + 48} ${swY}H${224 - gap}`, null, ink, 7)
  paint(`M${lx + 48} ${swY}H${224 - gap}`, null, leftWireColor, 3.6)
  // Right segment (from break point x=224 to switch)
  paint(`M${224 + gap} ${swY}H${swX - 36}`, null, ink, 7)
  paint(`M${224 + gap} ${swY}H${swX - 36}`, null, leftWireColor, 3.6)

  // Severed cable fault mark + red X badge (solid by p=0.40, stays solid at p=0.78!)
  if (failU > 0.01) {
    ctx.save()
    ctx.globalAlpha = failU
    // Jagged broken tips
    paint(`M${224 - gap} ${swY - 6}L${224 - gap + 6} ${swY}L${224 - gap} ${swY + 6}`, null, red, 2.4)
    paint(`M${224 + gap} ${swY - 6}L${224 + gap - 6} ${swY}L${224 + gap} ${swY + 6}`, null, red, 2.4)
    // Red X fault badge above broken wire
    oval(224, swY - 26, 15, 15, '#fdf2ee', red, 2.6)
    paint('M217 253L231 267M231 253L217 267', null, red, 3)
    ctx.restore()
  }

  // --- RIGHT POWER SOURCE: INDEPENDENT BACKUP GENERATOR (x=522) ---
  const rx = 522, ry = 232
  oval(rx, 336, 68, 9, '#8c76582a')
  // Independent concrete plinth (visually emphasizes independence!)
  box(rx - 56, 320, 112, 12, 4, '#c7b89c', ink, 2.2)
  // Exhaust pipe on top-right
  box(rx + 28, ry - 22, 12, 24, 3, '#7e9692', ink, 2.2)
  box(rx + 24, ry - 26, 20, 6, 2, '#5c7571', ink, 2)
  // Generator housing
  box(rx - 50, ry, 100, 88, 10, backupOn > 0.5 ? '#e6f5f1' : '#e8e4d8', ink, 2.8)
  // Cooling vents on left side of generator
  for (let i = 0; i < 4; i++) {
    paint(`M${rx - 38} ${ry + 18 + i * 11}H${rx - 14}`, null, ink, 2.4)
  }
  // Rotating flywheel / dynamo circle on right side of generator
  const flyAngle = backupOn * p * Math.PI * 10
  oval(rx + 18, ry + 44, 21, 21, backupOn > 0.5 ? gold : '#cfc9bc', ink, 2.4)
  for (let i = 0; i < 3; i++) {
    const a = flyAngle + (i * Math.PI * 2) / 3
    paint(
      `M${rx + 18} ${ry + 44}L${(rx + 18 + Math.cos(a) * 16).toFixed(1)} ${(ry + 44 + Math.sin(a) * 16).toFixed(1)}`,
      null, ink, 2.2
    )
  }
  oval(rx + 18, ry + 44, 5.5, 5.5, paper, ink, 2)
  // Status LED on generator top-left
  oval(rx - 36, ry + 70, 5.5, 5.5, backupOn > 0.5 ? teal : '#a8a499', ink, 1.8)

  // Right independent cable from Backup Generator to Transfer Switch
  const rightWireColor = backupOn > 0.4 ? teal : '#b5b2a6'
  paint(`M${swX + 36} ${swY}H${rx - 50}`, null, ink, 7)
  paint(`M${swX + 36} ${swY}H${rx - 50}`, null, rightWireColor, 3.6)

  // Active energy pulse dots along whichever line is live
  if (failU < 0.25) {
    const t = (p * 5) % 1
    const px = lx + 56 + t * (swX - 44 - (lx + 56))
    oval(px, swY, 5, 5, gold, ink, 1.5)
  } else if (backupOn > 0.5) {
    const t = (p * 5) % 1
    const px = rx - 58 - t * (rx - 58 - (swX + 44))
    oval(px, swY, 5, 5, gold, ink, 1.5)
  }

  // --- AUTOMATIC TRANSFER SWITCH BOX (Drawn on top of cable junctions) ---
  box(swX - 38, swY - 26, 76, 52, 10, paper, ink, 2.8)
  // Left & Right contact terminals
  oval(swX - 22, swY, 6, 6, failU > 0.5 ? '#b3ada1' : teal, ink, 2)
  oval(swX + 22, swY, 6, 6, backupOn > 0.5 ? teal : '#c7c2b4', ink, 2)
  // Top output terminal
  oval(swX, swY - 14, 5.5, 5.5, gold, ink, 2)
  // Pivoting switch blade: swings from Left terminal (-22, 0) to Right terminal (+22, 0)
  const tipX = swX - 22 + switchU * 44
  paint(`M${swX} ${swY - 14}L${tipX.toFixed(1)} ${swY}`, null, ink, 4.5)
  paint(`M${swX} ${swY - 14}L${tipX.toFixed(1)} ${swY}`, null, gold, 2)

  // Bottom status badges on floor (solid by p=0.60, crystal clear at p=0.78)
  const doneU = ease(.54, .66, p)
  if (doneU > 0.01) {
    ctx.save()
    ctx.globalAlpha = doneU
    // Left: Main power down badge
    oval(lx, 362, 15, 15, '#fdf2ee', red, 2.6)
    paint(`M${lx - 7} 355L${lx + 7} 369M${lx + 7} 355L${lx - 7} 369`, null, red, 3)
    // Center: Surgical room protected checkmark
    oval(swX, 362, 16, 16, '#eaf7f4', teal, 2.8)
    paint(`M${swX - 8} 362L${swX - 2} 368L${swX + 9} 355`, null, teal, 3.2)
    // Right: Independent backup active badge
    oval(rx, 362, 15, 15, '#eaf7f4', teal, 2.6)
    paint(`M${rx - 7} 362L${rx - 2} 367L${rx + 8} 356`, null, teal, 3)
    ctx.restore()
  }
}
