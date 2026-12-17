import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上方始终是同一位顾客拿到打包好的三本书，真实服务量从未增加。下方左侧按顾客记账，只盖一枚青色人像章；右侧亮出按次发金币的规则后，同一批三本书被拆成三条红线，盖出三枚红色书本章并换得三枚金币，但上方顾客仍是同一人。'
export const beats = [[0, 0], [2, .16], [4, .38], [6, .56], [8, .80]]

function drawCustomer(b, cx, cy) {
  const { oval, paint, at } = b
  at(cx, cy, () => {
    oval(0, 42, 28, 7, '#1d3c371c')
    // Torso
    paint('M-23 38Q-24 4 0 4Q24 4 23 38Z', teal, ink, 2.6)
    paint('M-8 6Q0 13 8 6', null, paper, 2.4)
    // Head
    oval(0, -14, 18, 18, '#ffdbb4', ink, 2.5)
    paint('M-18 -16Q-17 -35 0 -35Q17 -35 18 -16Q7 -23 -18 -16Z', ink, ink, 1.5)
    oval(-6, -13, 2.1, 2.3, ink)
    oval(6, -13, 2.1, 2.3, ink)
    paint('M-5 -5Q0 -1 5 -5', null, ink, 2.1)
  })
}

function drawBook(b, x, y, w, h, color, lift = 0) {
  const { box, paint } = b
  const yy = y - lift
  box(x + 3, y + h - 3, w - 2, 6, 3, '#1e3c3718')
  box(x, yy, w, h, 5, color, ink, 2.2)
  paint(`M${x + 10} ${yy + 1}V${yy + h - 1}`, null, ink, 1.8)
  box(x + 16, yy + 14, w - 24, 7, 3, paper)
  box(x + 16, yy + 26, w - 30, 5, 2.5, '#ffffff88')
  box(x + 4, yy + h - 12, w - 6, 9, 3, paper, ink, 1.6)
  paint(`M${x + w - 16} ${yy + h - 3}V${yy + h + 9}L${x + w - 12} ${yy + h + 5}L${x + w - 8} ${yy + h + 9}V${yy + h - 3}Z`, gold, ink, 1.5)
}

function drawCoin(b, cx, cy, r = 13) {
  const { oval, paint } = b
  oval(cx, cy + 2, r, r, '#b5741f')
  oval(cx, cy, r, r, gold, ink, 2)
  oval(cx, cy, r * 0.65, r * 0.65, null, '#fff2b2', 1.7)
  paint(`M${cx} ${cy - 4.5}L${cx + 3.8} ${cy}L${cx} ${cy + 4.5}L${cx - 3.8} ${cy}Z`, paper)
}

function drawPersonStamp(ctx, b, cx, cy, filled) {
  const { box, oval, paint, at } = b
  // Single complete ledger card — NO empty sibling slots!
  box(cx - 32, cy - 32, 64, 64, 12, '#eef7f5', teal, 2.4)
  if (filled > 0.01) {
    const scale = 0.65 + 0.35 * filled + Math.sin(filled * Math.PI) * 0.12
    ctx.save()
    ctx.globalAlpha = Math.min(1, filled * 1.4)
    at(cx, cy, () => {
      oval(0, 0, 22, 22, teal, ink, 2.2)
      oval(0, 0, 17, 17, null, paper, 1.5)
      // Mini customer silhouette inside the 1 stamp
      oval(0, -5, 5.5, 5.5, paper)
      paint('M-9 10Q-9 2 0 2Q9 2 9 10Z', paper)
    }, 0, scale)
    ctx.restore()
  }
}

function drawBookStamp(ctx, b, cx, cy, filled, accentBookColor) {
  const { box, oval, at } = b
  box(cx - 32, cy - 32, 64, 64, 12, '#fdf2ee', '#d9a494', 2.2)
  if (filled > 0.01) {
    const scale = 0.65 + 0.35 * filled + Math.sin(filled * Math.PI) * 0.12
    ctx.save()
    ctx.globalAlpha = Math.min(1, filled * 1.4)
    at(cx, cy, () => {
      oval(0, 0, 22, 22, red, ink, 2.2)
      oval(0, 0, 17, 17, null, paper, 1.5)
      // Mini book icon inside each split stamp (matching the book above!)
      box(-7, -9, 14, 18, 2.5, paper, ink, 1.4)
      box(-4, -6, 8, 4, 1, accentBookColor)
    }, 0, scale)
    ctx.restore()
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))

  // --- TOP CONSTANT REALITY CARD: 1 Customer ALREADY receiving ALL 3 books as 1 bundle ---
  box(36, 16, 568, 136, 16, paper, ink, 2.8)

  // Lock-in teal halo around the 1 customer (lights up by p=0.68 so it's 100% clear at p=0.78!)
  const lockRing = ease(.56, .68, p)
  if (lockRing > 0.01) {
    ctx.save()
    ctx.globalAlpha = lockRing
    oval(126, 84, 52, 52, '#def1ed', teal, 3)
    ctx.save()
    ctx.setLineDash([6, 4])
    oval(126, 84, 59, 59, null, teal, 2)
    ctx.restore()
    ctx.restore()
  }
  drawCustomer(b, 126, 84)

  // Unified bundle tray holding ALL 3 books — already handed to the 1 customer from p = 0!
  box(264, 28, 320, 112, 12, '#eef6f4', '#8eb6ae', 2.2)
  // Arrow pointing from the 3-book bundle TO the customer (all 3 books already delivered!)
  paint('M262 84H198', null, teal, 3.2)
  paint('M206 76L196 84L206 92', null, teal, 3.2)

  // Three books stay in the exact same bundle; pop gently only when individually tallied on the right
  const b1Pop = ease(.52, .56, p) * (1 - ease(.57, .62, p)) * 8
  const b2Pop = ease(.60, .64, p) * (1 - ease(.65, .70, p)) * 8
  const b3Pop = ease(.68, .72, p) * (1 - ease(.73, .78, p)) * 8
  const bookXs = [288, 394, 500]
  const bookColors = [teal, gold, red]
  const bookPops = [b1Pop, b2Pop, b3Pop]
  for (let i = 0; i < 3; i++) {
    drawBook(b, bookXs[i], 42, 60, 78, bookColors[i], bookPops[i])
  }

  // --- BOTTOM LEFT PANEL: Before (1 Customer = 1 Single Complete Stamp) ---
  box(36, 178, 264, 202, 16, paper, teal, 2.8)

  // Rule pill inside left panel: [mini customer] -> [1 teal stamp] (no coin)
  box(84, 194, 168, 44, 22, '#eaf5f2', '#9ec5bd', 1.8)
  oval(126, 211, 6, 6, '#ffdbb4', ink, 1.6)
  paint('M116 226Q116 218 126 218Q136 218 136 226Z', teal, ink, 1.6)
  paint('M148 216H176', null, teal, 2.6)
  paint('M171 211L177 216L171 221', null, teal, 2.6)
  oval(204, 216, 13, 13, teal, ink, 1.8)
  oval(204, 216, 9, 9, null, paper, 1.2)

  // Single teal line from the 1 customer above into the left panel
  const leftLink = ease(.10, .20, p)
  if (leftLink > 0.01) {
    ctx.save()
    ctx.globalAlpha = leftLink
    paint('M126 152C126 165 168 164 168 178', null, teal, 3.4)
    paint('M161 170L168 178L175 170', null, teal, 3.2)
    ctx.restore()
  }

  // ONE single complete stamp card (same size & baseline y=326 as right panel, zero empty slots!)
  const leftStamp = ease(.18, .28, p)
  drawPersonStamp(ctx, b, 168, 326, leftStamp)

  // --- BOTTOM RIGHT PANEL: After Bonus Linked to Count (Split Same 3 Books -> 3 Stamps + 3 Coins) ---
  const rightReveal = ease(.34, .44, p)
  ctx.save()
  ctx.globalAlpha = 0.20 + 0.80 * rightReveal
  box(336, 178, 268, 202, 16, '#fffbf0', red, 2.8)

  // Incentive rule pill at top of right panel: [1 red stamp] -> [1 gold coin]
  const bonusOn = ease(.40, .50, p)
  if (bonusOn > 0.01) {
    ctx.save()
    ctx.globalAlpha = bonusOn
    box(386, 194, 168, 44, 22, '#fef2d6', gold, 2.4)
    // Mini red stamp
    oval(426, 216, 13, 13, red, ink, 1.8)
    oval(426, 216, 9, 9, null, paper, 1.2)
    // Golden reward arrow
    paint('M448 216H482', null, gold, 3.4)
    paint('M476 210L484 216L476 222', null, gold, 3.2)
    // Gold coin
    drawCoin(b, 512, 216, 14)
    ctx.restore()
  }

  // Three red split lines from the exact same 3 books above -> 3 red stamps + 3 coins!
  const rSlots = [398, 470, 542]
  const rStamps = [
    ease(.53, .60, p),
    ease(.61, .68, p),
    ease(.69, .76, p),
  ]
  for (let i = 0; i < 3; i++) {
    const linkU = ease(.50 + i * 0.08, .56 + i * 0.08, p)
    if (linkU > 0.01) {
      const bx = bookXs[i] + 30
      ctx.save()
      ctx.globalAlpha = linkU
      paint(`M${bx} 152C${bx} 166 ${rSlots[i]} 164 ${rSlots[i]} 178`, null, red, 2.8)
      paint(`M${rSlots[i] - 5} 171L${rSlots[i]} 178L${rSlots[i] + 5} 171`, null, red, 2.6)
      ctx.restore()
    }
    drawBookStamp(ctx, b, rSlots[i], 326, rStamps[i], bookColors[i])

    // 1-to-1 gold coin pops directly above each stamped slot
    const coinU = ease(.56 + i * 0.08, .63 + i * 0.08, p)
    if (coinU > 0.01) {
      ctx.save()
      ctx.globalAlpha = coinU
      drawCoin(b, rSlots[i], 274 - (1 - coinU) * 10, 13)
      ctx.restore()
    }
  }
  ctx.restore()

  // Center transition arrow between left (1 stamp) and right (3 stamps)
  if (rightReveal > 0.2) {
    ctx.save()
    ctx.globalAlpha = rightReveal
    paint('M308 326H328', null, ink, 3)
    paint('M322 320L329 326L322 332', null, ink, 3)
    ctx.restore()
  }
}
