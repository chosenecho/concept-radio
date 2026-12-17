import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧水龙头手轮不断旋大，粗壮水流倾泻进中间的银行玻璃大水池，水位涨满至池口且金币在水池里原地打转；但右侧通往实体水槽的水管被赤红重闸死死卡住，下游管内滴水未进，右侧实体水槽干涸见底、小苗蔫头低垂。'
export const beats = [[0, 0], [2, .24], [4, .52], [6, .78]]

function drawSprout(ctx, b, cx, baseY, droop) {
  const { paint, oval } = b
  ctx.save()
  ctx.translate(cx, baseY)
  // Soil mound
  oval(0, 0, 26, 7, '#a88c67', ink, 1.8)
  // Drooping stem & leaves (droop 0..1)
  const bendX = 6 + droop * 14
  const tipY = -36 + droop * 18
  paint(`M0 -3Q${bendX * 0.4} ${tipY * 0.6} ${bendX} ${tipY}`, null, '#7a9465', 3.4)
  // Left & right drooping leaves
  paint(
    `M${bendX * 0.6} ${tipY * 0.6}Q${bendX * 0.6 - 16} ${tipY * 0.6 - 4 + droop * 10} ${bendX * 0.6 - 18} ${tipY * 0.6 + 8 + droop * 8}Q${bendX * 0.6 - 6} ${tipY * 0.6 + 6} ${bendX * 0.6} ${tipY * 0.6}Z`,
    '#9bb078',
    ink,
    1.8
  )
  paint(
    `M${bendX} ${tipY}Q${bendX + 16} ${tipY - 2 + droop * 12} ${bendX + 18} ${tipY + 10 + droop * 8}Q${bendX + 6} ${tipY + 6} ${bendX} ${tipY}Z`,
    '#9bb078',
    ink,
    1.8
  )
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Warm paper editorial backdrop & unified desk baseline
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#c9b695', 2.4)

  // Phase controls
  const valveOpen = ease(.04, .56, p)      // Faucet turns all the way open
  const fillU = ease(.06, .74, p)          // Bank reservoir fills up to brim
  const overflowU = ease(.62, .78, p)      // Water reaches the rim and churns/spills
  const gateStrain = ease(.32, .72, p)     // Pressure builds against the locked red gate

  // --- Tank & Pipe Geometry ---
  const bankX = 128, bankY = 148, bankW = 226, bankH = 204
  const realX = 458, realY = 212, realW = 136, realH = 140
  const pipeY = 290, pipeH = 34
  const gateX = 398 // Right in the middle of the connecting pipe

  // --- Connecting Pipe between Bank Tank and Real Economy Tank ---
  box(bankX + bankW - 4, pipeY, realX - (bankX + bankW) + 8, pipeH, 0, '#f3ecda', ink, 2.6)

  // Water trapped ONLY in the LEFT half of the pipe (up to the closed red gate!)
  const pipeFill = ease(.14, .42, p)
  if (pipeFill > 0.01) {
    const pw = (gateX - (bankX + bankW - 2)) * pipeFill
    box(bankX + bankW - 2, pipeY + 3, pw, pipeH - 6, 0, '#55b5ad')
    // Pressure ripples hitting the closed gate
    if (gateStrain > 0.1) {
      ctx.save()
      ctx.globalAlpha = gateStrain * 0.85
      const wobble = Math.sin(p * Math.PI * 16) * 2
      paint(`M${gateX - 10} ${pipeY + 8 + wobble}Q${gateX - 16} ${pipeY + 17} ${gateX - 10} ${pipeY + 26 + wobble}`, null, paper, 2.2)
      ctx.restore()
    }
  }

  // --- RIGHT TANK: Real Economy Basin (Bone Dry / Parched!) ---
  box(realX, realY, realW, realH, [8, 8, 0, 0], '#f9f3e3', ink, 3)
  // Tiny shallow puddle at very bottom that stays stagnant/dry
  const dryH = 14 - ease(.20, .70, p) * 5
  box(realX + 3, realY + realH - dryH, realW - 6, dryH - 2, 0, '#9ebdb8')
  // Cracked dry ground lines & drooping sprout inside/on top of real economy tank
  paint(`M${realX + 24} ${realY + realH - 18}L${realX + 38} ${realY + realH - 12}L${realX + 46} ${realY + realH - 18}`, null, '#b8a586', 1.8)
  paint(`M${realX + 92} ${realY + realH - 20}L${realX + 104} ${realY + realH - 13}L${realX + 112} ${realY + realH - 19}`, null, '#b8a586', 1.8)
  drawSprout(ctx, b, realX + realW * 0.5, realY + realH - dryH, 0.45 + ease(.24, .74, p) * 0.55)
  // Little house silhouette perched on the right shelf beside/above to signal real-world activity
  box(realX + 18, realY - 40, 44, 40, 3, '#f6ebd2', ink, 2.2)
  paint(`M${realX + 12} ${realY - 38}L${realX + 40} ${realY - 62}L${realX + 68} ${realY - 38}Z`, '#d9a48f', ink, 2.2)
  box(realX + 33, realY - 22, 14, 22, 2, '#c5b498', ink, 1.6)
  // Dim/unlit window
  box(realX + 22, realY - 32, 8, 8, 1.5, '#bfb5a2', ink, 1.4)

  // --- MIDDLE TANK: Bank Reservoir (Filling to the Brim & Swirling in Place) ---
  box(bankX, bankY, bankW, bankH, [10, 10, 0, 0], '#f8f5ea', ink, 3)

  // Water level inside Bank Reservoir (rises from 34px up to 192px — right at the rim!)
  const waterH = 34 + fillU * 158
  const waterTopY = bankY + bankH - waterH
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(bankX + 3, bankY + 3, bankW - 6, bankH - 6, [8, 8, 0, 0])
  ctx.clip()

  // Main water body
  const waveShift = p * Math.PI * 12
  const wavePath = new Path2D()
  wavePath.moveTo(bankX, bankY + bankH)
  wavePath.lineTo(bankX, waterTopY)
  for (let x = bankX; x <= bankX + bankW; x += 14) {
    const wy = waterTopY + Math.sin((x - bankX) * 0.045 + waveShift) * (2.5 + valveOpen * 2.5)
    wavePath.lineTo(x, wy)
  }
  wavePath.lineTo(bankX + bankW, bankY + bankH)
  wavePath.closePath()
  paint(wavePath, grad(0, waterTopY, 0, bankY + bankH, '#6cc7be', teal))

  // Bright surface crest highlight
  paint(
    `M${bankX + 8} ${waterTopY + 5}Q${bankX + bankW * 0.5} ${waterTopY + 11} ${bankX + bankW - 8} ${waterTopY + 5}`,
    null,
    '#d9f7f3aa',
    3.5
  )

  // Trapped swirling vortex arcs & spinning gold coins INSIDE the bank tank (money just loops in circles!)
  const swirlCx = bankX + bankW * 0.56
  const swirlCy = Math.max(waterTopY + 46, bankY + bankH - 74)
  const spin = p * Math.PI * 6.5

  at(swirlCx, swirlCy, () => {
    // Two concentric dashed/curved swirl arrows
    ctx.strokeStyle = '#e8fbf8aa'
    ctx.lineWidth = 2.8
    for (let k = 0; k < 2; k++) {
      const r = 34 + k * 22
      const a0 = spin + k * 1.4
      ctx.beginPath()
      ctx.arc(0, 0, r, a0, a0 + Math.PI * 1.25)
      ctx.stroke()
      // Arrowhead at end of arc
      const ex = Math.cos(a0 + Math.PI * 1.25) * r
      const ey = Math.sin(a0 + Math.PI * 1.25) * r
      oval(ex, ey, 3.2, 3.2, '#e8fbf8')
    }
    // 4 gold coins orbiting endlessly inside the bank tank
    for (let i = 0; i < 4; i++) {
      const a = spin * 0.9 + (i * Math.PI) / 2
      const r = 24 + (i % 2) * 20
      const cx = Math.cos(a) * r
      const cy = Math.sin(a) * r * 0.72
      oval(cx, cy, 10, 10, gold, ink, 1.8)
      oval(cx, cy, 5, 5, '#ffea9e')
    }
  })

  ctx.restore()

  // Re-stroke tank glass rim cleanly over clipped water
  box(bankX, bankY, bankW, bankH, [10, 10, 0, 0], null, ink, 3)
  // Glass specular vertical highlight
  paint(`M${bankX + 12} ${bankY + 18}V${bankY + bankH - 22}`, null, '#ffffff66', 4)

  // Rim overflow drops on the LEFT edge of bank tank when full (proves water is brimming!)
  if (overflowU > 0.05) {
    ctx.save()
    ctx.globalAlpha = overflowU
    for (let i = 0; i < 3; i++) {
      const dt = (p * 3.5 + i * 0.33) % 1
      const dy = bankY + 12 + dt * 168
      oval(bankX - 9 - i * 3, dy, 4.5, 7, '#6cc7be', teal, 1.4)
    }
    ctx.restore()
  }

  // --- LEFT: Central Bank Faucet & Turning Valve Wheel ---
  // Main incoming pipe from left wall
  box(0, 62, 168, 28, 0, '#c8b89b', ink, 2.6)
  // Curved spout aiming down into the bank reservoir
  box(156, 62, 34, 62, [0, 16, 6, 6], '#c8b89b', ink, 2.6)
  box(150, 118, 46, 12, 4, '#a89678', ink, 2.2)

  // Golden valve wheel on top of faucet — turns steadily as policy eases!
  const wheelCx = 94, wheelCy = 44
  box(88, 46, 12, 18, 2, '#9a896c', ink, 2)
  at(wheelCx, wheelCy, () => {
    oval(0, 0, 22, 22, null, gold, 6)
    oval(0, 0, 22, 22, null, ink, 1.8)
    paint('M-19 0H19M0 -19V19', null, gold, 4.5)
    paint('M-19 0H19M0 -19V19', null, ink, 1.4)
    oval(0, 0, 7, 7, red, ink, 1.8)
  }, -valveOpen * Math.PI * 2.5)

  // Pouring water stream from spout into Bank Reservoir (thickens as valve opens!)
  const streamW = 10 + valveOpen * 22
  const streamBottom = Math.min(bankY + bankH - 6, waterTopY + 10)
  box(173 - streamW / 2, 130, streamW, streamBottom - 130, 4, grad(0, 130, 0, streamBottom, '#78d4ca', '#43a99f'))
  // Vertical flow streaks inside stream
  const streakShift = (p * 180) % 24
  for (let sy = 136 + streakShift; sy < streamBottom - 12; sy += 24) {
    paint(`M173 ${sy}V${sy + 10}`, null, '#e8fbf8aa', 2.4)
  }
  // Splash foam where stream hits water surface
  oval(173, waterTopY + 2, streamW * 0.78, 6, '#e2faf6cc')

  // --- CLOSED RED CREDIT GATE (The Trap!) ---
  // Gate housing frame above pipe
  box(gateX - 10, pipeY - 36, 20, 38, 4, '#d9cbb0', ink, 2.2)
  // Thick solid red sluice gate slammed all the way down across the pipe
  box(gateX - 9, pipeY - 6, 18, pipeH + 12, 4, red, ink, 2.8)
  // Diagonal white warning stripes on the red gate
  paint(`M${gateX - 5} ${pipeY + 4}L${gateX + 5} ${pipeY + 12}M${gateX - 5} ${pipeY + 18}L${gateX + 5} ${pipeY + 26}`, null, paper, 2.2)

  // Bold padlock / X seal right above the closed gate (crystal clear at p = 0.78)
  const lockA = ease(.24, .40, p)
  if (lockA > 0.01) {
    ctx.save()
    ctx.globalAlpha = lockA
    oval(gateX, pipeY - 56, 18, 18, '#fdf0ec', red, 2.8)
    paint(`M${gateX - 8} ${pipeY - 64}L${gateX + 8} ${pipeY - 48}M${gateX + 8} ${pipeY - 64}L${gateX - 8} ${pipeY - 48}`, null, red, 3.2)
    ctx.restore()
  }
}
