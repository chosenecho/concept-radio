import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '中央核心主机四周吸附着云端、平板、手表与耳机四件配件，由青金色插槽和连线严密互连；右侧外围红爪竞品试图把耳机往外拔走，四条生态连线同时绷紧发亮将其牢牢拉回生态圈内。'
export const beats = [[0, 0], [2, .22], [4, .52], [6, .78]]

function drawCoreHost(ctx, b, cx, cy) {
  const { box, oval, grad } = b
  // Outer protective bevel
  box(cx - 34, cy - 48, 68, 96, 14, '#254b46', ink, 3)
  // Glowing screen face
  box(cx - 26, cy - 38, 52, 74, 8, grad(cx - 26, cy - 38, cx + 26, cy + 36, '#57b5a8', teal), ink, 2)
  // Golden central core hub emblem
  oval(cx, cy - 2, 14, 14, gold, ink, 2.2)
  oval(cx, cy - 2, 5, 5, paper)
  // 4 Teal-Gold Socket Ports on N/S/W/E edges
  const ports = [[cx, cy - 48], [cx, cy + 48], [cx - 34, cy], [cx + 34, cy]]
  ports.forEach(([px, py]) => {
    oval(px, py, 6.5, 6.5, gold, ink, 2.2)
    oval(px, py, 2.5, 2.5, teal)
  })
}

function drawCloud(ctx, b, cx, cy) {
  const { paint, oval } = b
  paint(
    `M${cx - 24} ${cy + 12}H${cx + 24}A12 12 0 0 0 ${cx + 22} ${cy - 10}A16 16 0 0 0 ${cx - 8} ${cy - 14}A13 13 0 0 0 ${cx - 24} ${cy + 12}Z`,
    paper, ink, 2.6
  )
  oval(cx, cy + 12, 5.5, 5.5, gold, ink, 2)
}

function drawTablet(ctx, b, cx, cy) {
  const { box, oval } = b
  box(cx - 28, cy - 20, 56, 40, 7, '#2d5852', ink, 2.6)
  box(cx - 22, cy - 14, 44, 28, 3, '#dff4f0', ink, 1.8)
  box(cx - 16, cy - 8, 16, 10, 2, gold)
  box(cx + 4, cy - 8, 12, 16, 2, '#57b5a8')
  oval(cx + 28, cy, 5.5, 5.5, gold, ink, 2)
}

function drawWatch(ctx, b, cx, cy) {
  const { box, oval, paint } = b
  // Watch straps
  box(cx - 10, cy - 28, 20, 56, 5, '#4c7570', ink, 2.2)
  // Round dial
  oval(cx, cy, 17, 17, paper, ink, 2.6)
  paint(`M${cx} ${cy}V${cy - 8}M${cx} ${cy}L${cx + 6} ${cy + 4}`, null, ink, 2.4)
  oval(cx, cy - 17, 5.5, 5.5, gold, ink, 2)
}

function drawHeadphones(ctx, b, cx, cy) {
  const { paint, box, oval } = b
  // Headband arc
  paint(`M${cx - 18} ${cy + 2}A18 20 0 0 1 ${cx + 18} ${cy + 2}`, null, ink, 5.5)
  paint(`M${cx - 18} ${cy + 2}A18 20 0 0 1 ${cx + 18} ${cy + 2}`, null, teal, 2.6)
  // Left & Right earcups
  box(cx - 24, cy - 2, 12, 22, 6, gold, ink, 2.4)
  box(cx + 12, cy - 2, 12, 22, 6, gold, ink, 2.4)
  // Inner dock socket
  oval(cx - 24, cy + 8, 5.5, 5.5, teal, ink, 2)
}

function drawCompetitorClaw(ctx, b, x, cy, gripOpen) {
  const { box, paint, oval } = b
  const spread = 12 + gripOpen * 10
  // Red rival arm/body on right
  box(x + 18, cy - 24, 52, 48, 10, red, ink, 2.8)
  oval(x + 44, cy, 10, 10, '#f9d8ce', ink, 2)
  // Pincer jaws reaching left toward the accessory
  paint(`M${x + 20} ${cy - 12}L${x + 2} ${cy - spread}L${x - 14} ${cy - spread + 7}`, null, ink, 5.5)
  paint(`M${x + 20} ${cy - 12}L${x + 2} ${cy - spread}L${x - 14} ${cy - spread + 7}`, null, '#e36f52', 2.4)
  paint(`M${x + 20} ${cy + 12}L${x + 2} ${cy + spread}L${x - 14} ${cy + spread - 7}`, null, ink, 5.5)
  paint(`M${x + 20} ${cy + 12}L${x + 2} ${cy + spread}L${x - 14} ${cy + spread - 7}`, null, '#e36f52', 2.4)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + desk
  box(0, 0, 640, 344, 0, grad(0, 0, 0, 344, '#ddeae2', '#f2efe0'))
  box(0, 344, 640, 56, 0, '#eadcc3')
  paint('M0 344H640', null, '#d4c3a4', 2)

  const cx = 272
  const cy = 196

  // Timing phases:
  // 0.00..0.22: Ecosystem locks in
  // 0.24..0.48: Red competitor grabs Headphones and yanks right (+42px) -> all 4 tethers pull taut!
  // 0.48..0.66: Snap-back! Headphones snaps right back into ecosystem ring, competitor recoils with red X
  // 0.66..0.78+: Ecosystem lock-in glows solidly with inward pull-back arrows
  const setupU = ease(0.02, 0.20, p)
  const pullOut = ease(0.26, 0.48, p)
  const snapBack = ease(0.48, 0.64, p)
  const lockA = ease(0.62, 0.75, p)

  // Damped spring settle right after snap-back (settles cleanly to 0 by p = 0.74)
  let settle = 0
  if (p > 0.60 && p < 0.75) {
    const u = (p - 0.60) / 0.15
    settle = -Math.sin(u * Math.PI * 2) * (1 - u) * 7
  }
  const tension = Math.max(0, pullOut - snapBack)
  const headDx = tension * 44 + settle

  // Subtle counter-lean of the other 3 accessories during tug-of-war
  const counterDx = tension * 5

  // Ecosystem boundary aura ring
  oval(cx, cy, 138, 138, '#32877c14', null)
  ctx.save()
  ctx.strokeStyle = lockA > 0.2 ? teal : '#32877c88'
  ctx.lineWidth = lockA > 0.2 ? 3.2 : 2.2
  ctx.setLineDash([8, 6])
  ctx.beginPath()
  ctx.arc(cx, cy, 138, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()

  // Accessory coordinates
  const cloudPos = [cx + counterDx, 86]
  const tabPos = [156 + counterDx, cy]
  const watchPos = [cx + counterDx, 306]
  const headPos = [388 + headDx, cy]

  // 1) Outer mesh interconnect lines between the 4 accessories (Cloud-Tablet-Watch-Headphones)
  const tautColor = tension > 0.15 ? gold : teal
  const tautWidth = 2.8 + tension * 2.4

  // Back-left mesh links (Cloud-Tablet, Tablet-Watch)
  ctx.save()
  ctx.globalAlpha = setupU
  paint(`M${cloudPos[0]} ${cloudPos[1] + 12}Q${cx - 86} ${cy - 76} ${tabPos[0] + 18} ${tabPos[1] - 12}`, null, teal, 2.6)
  paint(`M${tabPos[0] + 18} ${tabPos[1] + 12}Q${cx - 86} ${cy + 76} ${watchPos[0]} ${watchPos[1] - 17}`, null, teal, 2.6)

  // Right-side taut tethers connected to Headphones (pull STRAIGHT & GOLD under tension!)
  const sag = (1 - tension) * 24
  // Cloud -> Headphones tether
  paint(
    `M${cloudPos[0] + 8} ${cloudPos[1] + 12}Q${cx + 84 - sag * 0.4} ${cy - 72 + sag * 0.4} ${headPos[0] - 14} ${headPos[1] - 8}`,
    null, ink, tautWidth + 2.4
  )
  paint(
    `M${cloudPos[0] + 8} ${cloudPos[1] + 12}Q${cx + 84 - sag * 0.4} ${cy - 72 + sag * 0.4} ${headPos[0] - 14} ${headPos[1] - 8}`,
    null, tautColor, tautWidth
  )
  // Watch -> Headphones tether
  paint(
    `M${watchPos[0] + 8} ${watchPos[1] - 17}Q${cx + 84 - sag * 0.4} ${cy + 72 - sag * 0.4} ${headPos[0] - 14} ${headPos[1] + 14}`,
    null, ink, tautWidth + 2.4
  )
  paint(
    `M${watchPos[0] + 8} ${watchPos[1] - 17}Q${cx + 84 - sag * 0.4} ${cy + 72 - sag * 0.4} ${headPos[0] - 14} ${headPos[1] + 14}`,
    null, tautColor, tautWidth
  )

  // 2) Core Hub direct socket cables to all 4 accessories (4 primary teal-gold interlock lines!)
  const hubLinks = [
    [cx, cy - 48, cloudPos[0], cloudPos[1] + 12, false],
    [cx - 34, cy, tabPos[0] + 28, tabPos[1], false],
    [cx, cy + 48, watchPos[0], watchPos[1] - 17, false],
    [cx + 34, cy, headPos[0] - 24, headPos[1] + 8, true],
  ]
  hubLinks.forEach(([x1, y1, x2, y2, isTarget]) => {
    const w = isTarget ? 4.2 + tension * 2.4 : 3.6 + tension * 1.4
    const col = tension > 0.15 ? gold : teal
    paint(`M${x1} ${y1}L${x2} ${y2}`, null, ink, w + 2.6)
    paint(`M${x1} ${y1}L${x2} ${y2}`, null, col, w)
  })
  ctx.restore()

  // Draw Core Host + 4 Accessories
  drawCoreHost(ctx, b, cx, cy)
  drawCloud(ctx, b, cloudPos[0], cloudPos[1])
  drawTablet(ctx, b, tabPos[0], tabPos[1])
  drawWatch(ctx, b, watchPos[0], watchPos[1])
  drawHeadphones(ctx, b, headPos[0], headPos[1])

  // External Red Competitor Claw reaching from right -> yanking -> slipping & recoiling!
  const reachIn = ease(0.18, 0.28, p)
  const recoil = ease(0.49, 0.62, p)
  const clawRestX = 536
  const clawGrabX = 434 + headDx
  const clawX = clawRestX - (clawRestX - clawGrabX) * reachIn * (1 - recoil) + recoil * 14
  const gripOpen = Math.max(1 - reachIn, recoil)
  drawCompetitorClaw(ctx, b, clawX, cy, gripOpen)

  // Red strain sparks during the tug-of-war (p = 0.28..0.52)
  if (tension > 0.25) {
    ctx.save()
    ctx.globalAlpha = ease(0.25, 0.6, tension)
    const sx = headPos[0] + 28
    paint(`M${sx} ${cy - 22}L${sx + 8} ${cy - 30}M${sx + 2} ${cy + 24}L${sx + 10} ${cy + 32}`, null, red, 2.8)
    ctx.restore()
  }

  // Final lock-in causal cues (100% solid at p = 0.78!):
  // - Inward golden pull-back chevron showing ecosystem retention
  // - Red X above recoiled competitor claw showing failed extraction
  // - Teal checkmark badge under ecosystem ring
  if (lockA > 0.02) {
    ctx.save()
    ctx.globalAlpha = lockA
    // Bold inward return arrow pulling from right edge back toward core
    paint('M468 196H428M438 188L427 196L438 204', null, gold, 3.8)
    // Outer golden lock ring shimmer
    oval(cx, cy, 146, 146, null, '#efae3988', 2.4)

    // Red X badge above recoiled competitor on right
    oval(576, 136, 16, 16, '#fdf2ee', red, 2.6)
    paint('M568 128L584 144M584 128L568 144', null, red, 3)

    // Teal checkmark badge on desk beneath locked ecosystem
    oval(cx, 370, 16, 16, '#eaf7f4', teal, 2.6)
    paint(`M${cx - 8} 370L${cx - 2} 376L${cx + 10} 363`, null, teal, 3.2)
    ctx.restore()
  }
}
