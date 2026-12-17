import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '十五根从短到长排好序的竖条并排立在桌面：放大镜先戳正中一刀把左半排全部灰掉淘汰，再戳剩下一半正中又砍掉右半，仅三步便精准锁定发光的金色目标条。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function lerp(a, b, t) {
  return a + (b - a) * t
}

function drawStar(b, cx, cy, rOut, rIn, fill, stroke, w = 2) {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 === 0 ? rOut : rIn
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1)
  }
  d += 'Z'
  b.paint(d, fill, stroke, w)
}

function drawMagnifier(ctx, b, cx, cy, ringColor) {
  const { paint, oval } = b
  ctx.save()
  ctx.translate(cx, cy)
  // Handle angled down-right
  paint('M15 15L34 34', null, ink, 9)
  paint('M15 15L34 34', null, '#b87643', 4.5)
  // Lens glass
  oval(0, 0, 21, 21, '#ffffff44', ink, 3.2)
  oval(0, 0, 17, 17, null, ringColor, 3)
  // Lens specular arc
  paint('M-10 -6A12 12 0 0 1 -2 -12', null, '#ffffffcc', 2.6)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 318, 0, grad(0, 0, 0, 318, '#ddeae2', '#f2efe0'))
  box(0, 318, 640, 82, 0, '#eadcc3')
  paint('M0 318H640', null, '#d4c3a4', 2)

  // 15 sorted bars: index 0..14, target = 9 (found in exact 3 probes: 7 -> 11 -> 9)
  const count = 15
  const startX = 70
  const barW = 24
  const stepX = 34
  const baseY = 318
  const targetIdx = 9
  const barH = (i) => 36 + i * 12
  const barCx = (i) => startX + i * stepX + barW / 2
  const targetTopY = baseY - barH(targetIdx)

  // Stage timelines (100% settled by p = 0.74)
  const cut1 = ease(0.18, 0.28, p) // eliminate 0..7
  const cut2 = ease(0.42, 0.52, p) // eliminate 11..14
  const lock3 = ease(0.62, 0.74, p) // lock 9, dim 8 & 10

  // Target height reference swatch at top-left (visualizes comparison without numbers)
  const cardX = 38, cardY = 24, cardW = 68, cardH = 62
  box(cardX + 3, cardY + 4, cardW, cardH, 10, '#8c765824')
  box(cardX, cardY, cardW, cardH, 10, paper, ink, 2.4)
  // Mini golden target bar inside swatch
  box(cardX + 18, cardY + 18, 14, 34, 3, gold, ink, 2)
  drawStar(b, cardX + 49, cardY + 34, 10, 4.5, gold, ink, 1.8)

  // Faint horizontal target-height hairline across the array
  ctx.save()
  ctx.setLineDash([6, 5])
  paint(`M${startX - 8} ${targetTopY}H${startX + (count - 1) * stepX + barW + 8}`, null, '#efae3988', 2)
  ctx.restore()

  // Draw the 15 sorted bars
  for (let i = 0; i < count; i++) {
    const x = startX + i * stepX
    const h = barH(i)
    const y = baseY - h

    // Compute elimination amount for each bar
    let elim = 0
    if (i <= 7) elim = cut1
    else if (i >= 11) elim = cut2
    else if (i !== targetIdx) elim = lock3 * 0.72

    const isTarget = i === targetIdx
    const sink = elim * 7
    const curY = y + sink
    const curH = Math.max(12, h - sink)

    // Shadow on tabletop
    oval(x + barW / 2, baseY + 4, barW * 0.48, 3.5, elim > 0.5 ? '#8c765818' : '#8c765836')

    // Bar fill & stroke
    ctx.save()
    if (elim > 0.01) {
      ctx.globalAlpha = lerp(1, 0.34, elim)
    }
    const fill = isTarget && lock3 > 0.05
      ? grad(x, curY, x, baseY, '#f7cb5c', gold)
      : elim > 0.55
        ? '#cbc2ae'
        : grad(x, curY, x, baseY, '#4fa89d', teal)
    const stroke = isTarget && lock3 > 0.2 ? ink : elim > 0.55 ? '#8b8373' : ink
    box(x, curY, barW, curH, 4, fill, stroke, isTarget && lock3 > 0.2 ? 3 : 2.2)

    // Subtle specular stripe on active bars
    if (elim < 0.4) {
      paint(`M${x + 5} ${curY + 6}V${baseY - 6}`, null, '#ffffff44', 2.4)
    }
    ctx.restore()
  }

  // Vertical red slice markers showing the two halving cuts (persist cleanly at p = 0.78)
  if (cut1 > 0.01) {
    const sx1 = startX + 7 * stepX + barW + 5
    ctx.save()
    ctx.globalAlpha = cut1
    ctx.setLineDash([6, 4])
    paint(`M${sx1} 92V${baseY - 2}`, null, red, 3)
    ctx.restore()
    // Leftward discard arrow
    ctx.save()
    ctx.globalAlpha = cut1 * 0.85
    paint(`M${sx1 - 10} 112H${sx1 - 56}M${sx1 - 46} 105L${sx1 - 57} 112L${sx1 - 46} 119`, null, red, 2.8)
    ctx.restore()
  }

  if (cut2 > 0.01) {
    const sx2 = startX + 11 * stepX - 5
    ctx.save()
    ctx.globalAlpha = cut2
    ctx.setLineDash([6, 4])
    paint(`M${sx2} 76V${baseY - 2}`, null, red, 3)
    ctx.restore()
    // Rightward discard arrow
    ctx.save()
    ctx.globalAlpha = cut2 * 0.85
    paint(`M${sx2 + 10} 96H${sx2 + 56}M${sx2 + 46} 89L${sx2 + 57} 96L${sx2 + 46} 103`, null, red, 2.8)
    ctx.restore()
  }

  // Golden lock halo & star crown on bar 9 when found
  if (lock3 > 0.01) {
    const tx = barCx(targetIdx)
    ctx.save()
    ctx.globalAlpha = lock3
    oval(tx, targetTopY - 22, 18, 18, '#efae392c')
    drawStar(b, tx, targetTopY - 22, 12, 5.4, gold, ink, 2)
    ctx.restore()
  }

  // Magnifier trajectory: glides mid1(7) -> mid2(11) -> mid3(9)
  const move12 = ease(0.29, 0.40, p)
  const move23 = ease(0.53, 0.63, p)
  const mx1 = barCx(7), my1 = baseY - barH(7) - 30
  const mx2 = barCx(11), my2 = baseY - barH(11) - 30
  const mx3 = barCx(9), my3 = targetTopY + 26

  let magX = mx1, magY = my1
  if (p < 0.41) {
    magX = lerp(mx1, mx2, move12)
    magY = lerp(my1, my2, move12) - Math.sin(move12 * Math.PI) * 18
  } else {
    magX = lerp(mx2, mx3, move23)
    magY = lerp(my2, my3, move23) - Math.sin(move23 * Math.PI) * 18
  }
  const ringCol = lock3 > 0.35 ? gold : teal
  drawMagnifier(ctx, b, magX, magY, ringCol)

  // Active candidate range bracket underneath bars on tabletop
  const leftIdx = lerp(lerp(0, 8, cut1), 9, lock3)
  const rightIdx = lerp(lerp(14, 10, cut2), 9, lock3)
  const bxL = startX + leftIdx * stepX
  const bxR = startX + rightIdx * stepX + barW
  const brY = 336
  paint(`M${bxL} ${brY - 6}V${brY}H${bxR}V${brY - 6}`, null, lock3 > 0.5 ? gold : teal, 3.2)

  // 3-step probe indicator dots on tabletop
  const stepStates = [
    ease(0.06, 0.16, p),
    ease(0.36, 0.44, p),
    lock3,
  ]
  const dotY = 368
  paint('M272 368H368', null, '#c9b896', 2.4)
  stepStates.forEach((st, idx) => {
    const dx = 272 + idx * 48
    const col = st > 0.4 ? (idx === 2 ? gold : teal) : paper
    oval(dx, dotY, 10, 10, col, ink, 2.4)
    if (st > 0.6 && idx === 2) {
      oval(dx, dotY, 4, 4, paper)
    }
  })
}
