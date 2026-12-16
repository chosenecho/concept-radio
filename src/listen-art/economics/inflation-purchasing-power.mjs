import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右放着完全相同的同一张钞票与购物袋。左边物价上涨前，一张钞票能换满袋四个面包；右边物价抬升后，同样这张钞票只能换回两个面包，袋里空出一半。'
export const beats = [[0, 0], [2, .24], [4, .48], [6, .72]]

function drawBanknote(b, x, y, scale = 1) {
  const { box, oval, paint, at } = b
  at(x, y, () => {
    // Drop shadow
    box(-56, -24, 116, 56, 8, '#b8a68a66')
    // Outer banknote
    box(-58, -28, 116, 56, 8, '#55a093', ink, 2.6)
    // Inner paper frame
    box(-49, -20, 98, 40, 5, '#d9efe9', '#2b6f65', 1.8)
    // Center medallion (pure geometry, zero text or currency symbols)
    oval(0, 0, 15, 15, gold, ink, 2)
    oval(0, 0, 7, 7, paper)
    // Side decorative bars
    paint('M-38 -8H-24M-38 0H-24M-38 8H-24', null, '#2b6f65', 2.2)
    paint('M24 -8H38M24 0H38M24 8H38', null, '#2b6f65', 2.2)
  }, 0, scale)
}

function drawLoaf(b, x, y, scale = 1) {
  const { oval, paint, at } = b
  at(x, y, () => {
    paint('M-22 6C-22 -12 -11 -18 0 -18C11 -18 22 -12 22 6Q22 12 14 12H-14Q-22 12 -22 6Z', '#e49f46', ink, 2.2)
    paint('M-13 -7Q0 -15 13 -7', null, '#fde3a7', 3)
    paint('M-8 -9L-4 -1M0 -11L4 -2M8 -9L11 -2', null, '#9a5a22', 2)
  }, 0, scale)
}

function drawBagFront(b, x, y, w, h, accentColor) {
  const { box, paint } = b
  // Bag handle arch behind (drawn before loaves in main, front rim drawn here)
  box(x - w / 2, y, w, h, 10, accentColor, ink, 2.6)
  // Subtle ribbed creases on paper shopping bag
  paint(`M${x - w * 0.28} ${y + 12}V${y + h - 10}M${x} ${y + 12}V${y + h - 10}M${x + w * 0.28} ${y + 12}V${y + h - 10}`, null, '#203f3b28', 2.2)
}

function drawPriceTag(b, x, y, coinsCount, isHigh) {
  const { box, oval, paint, at } = b
  at(x, y, () => {
    // Tag body
    paint('M-46 -18H36Q46 -18 46 -8V8Q46 18 36 18H-46L-60 0Z', isHigh ? '#fbe9e3' : paper, isHigh ? red : ink, 2.4)
    oval(-45, 0, 4, 4, '#ddeae2', ink, 1.8)
    // Price represented purely by stacked gold/red coin dots (1 vs 2 coins per loaf)
    for (let i = 0; i < coinsCount; i++) {
      const cx = -18 + i * 24
      oval(cx, 0, 9, 9, isHigh ? red : gold, ink, 2)
      oval(cx - 2, -2, 2.5, 2.5, paper)
    }
    // Upward arrow when inflated
    if (isHigh) {
      paint('M30 8V-8M24 -2L30 -9L36 -2', null, red, 2.8)
    }
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & desk
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))
  box(0, 316, 640, 84, 0, '#eadcc3')
  paint('M0 316H640', null, '#c9b595', 2.5)

  // Center vertical divider separating Before (Left) and After (Right)
  ctx.save()
  ctx.setLineDash([6, 6])
  paint('M320 34V378', null, '#b7a68a', 2.2)
  ctx.restore()

  // Timings (all settled by p = 0.72 so p = 0.78 static frame is 100% crisp)
  const leftLoad = ease(0, .20, p)
  const rightEnter = ease(.20, .36, p)
  const inflate = ease(.38, .60, p)
  const settle = ease(.60, .72, p)

  // Shared geometry for Left and Right sides (strictly identical scale!)
  const leftX = 160, rightX = 480
  const bagTopY = 186, bagW = 196, bagH = 82
  const loafOffsets = [
    [-64, -10],
    [-22, -10],
    [22, -10],
    [64, -10],
  ]

  // --- LEFT SIDE: BEFORE INFLATION (Stable Reference: 1 Note -> 4 Loaves) ---
  // Price tag above left bag (1 coin)
  drawPriceTag(b, leftX, 66, 1, false)

  // Bag back & handle
  paint(`M${leftX - 42} ${bagTopY}C${leftX - 42} ${bagTopY - 62} ${leftX + 42} ${bagTopY - 62} ${leftX + 42} ${bagTopY}`, null, ink, 5)
  box(leftX - bagW / 2, bagTopY - 12, bagW, 30, 8, '#c7a474', ink, 2.4)

  // 4 loaves sitting full across the left bag
  loafOffsets.forEach(([ox, oy], i) => {
    const drop = ease(i * .03, .14 + i * .03, p)
    const ly = (bagTopY + oy) - (1 - drop) * 34
    ctx.save()
    ctx.globalAlpha = Math.max(0.2, drop)
    drawLoaf(b, leftX + ox, ly, 0.94)
    ctx.restore()
  })

  // Bag front panel
  drawBagFront(b, leftX, bagTopY, bagW, bagH, '#d9b583')

  // Upward exchange connector from banknote to bag
  paint(`M${leftX} 302V276`, null, teal, 3)
  paint(`M${leftX - 7} 284L${leftX} 274L${leftX + 7} 284`, null, teal, 3)

  // Same banknote on left desk
  drawBanknote(b, leftX, 346, 1)

  // --- RIGHT SIDE: AFTER INFLATION (Exact Same Note -> Only 2 Loaves + 2 Empty Slots) ---
  if (rightEnter > 0.01) {
    ctx.save()
    ctx.globalAlpha = rightEnter

    // Price tag rises & doubles from 1 coin to 2 red coins!
    const tagY = 66 - inflate * 14
    drawPriceTag(b, rightX, tagY, inflate > 0.35 ? 2 : 1, inflate > 0.35)

    // Bag back & handle (exact same size & height as left!)
    paint(`M${rightX - 42} ${bagTopY}C${rightX - 42} ${bagTopY - 62} ${rightX + 42} ${bagTopY - 62} ${rightX + 42} ${bagTopY}`, null, ink, 5)
    box(rightX - bagW / 2, bagTopY - 12, bagW, 30, 8, '#c7a474', ink, 2.4)

    // First 2 loaves remain; last 2 loaves shrink/fade out leaving 2 unmistakable red dashed empty slots!
    loafOffsets.forEach(([ox, oy], i) => {
      const lx = rightX + ox
      const ly = bagTopY + oy
      if (i < 2) {
        drawLoaf(b, lx, ly, 0.94)
      } else {
        // Dashed empty slot appears as inflation pushes the 2 loaves out
        if (inflate > 0.15) {
          ctx.save()
          ctx.globalAlpha = Math.min(1, inflate * 1.3)
          ctx.setLineDash([4, 4])
          box(lx - 19, ly - 16, 38, 28, 7, '#c04b2b18', red, 2.2)
          ctx.setLineDash([])
          // Small red X inside lost loaf slot
          paint(`M${lx - 6} ${ly - 7}L${lx + 6} ${ly + 3}M${lx + 6} ${ly - 7}L${lx - 6} ${ly + 3}`, null, red, 2.2)
          ctx.restore()
        }
        // Loaves fading upward and away as price rises
        const stay = 1 - ease(.38 + (i - 2) * .06, .58 + (i - 2) * .06, p)
        if (stay > 0.02) {
          ctx.save()
          ctx.globalAlpha = stay
          drawLoaf(b, lx, ly - (1 - stay) * 38, 0.94 * (0.7 + 0.3 * stay))
          ctx.restore()
        }
      }
    })

    // Bag front panel (same size as left)
    drawBagFront(b, rightX, bagTopY, bagW, bagH, '#d9b583')

    // Subtle fullness gauge bar right on the front of both bags (4 pips left vs 2 pips right!)
    // Left bag pips (drawn here so they sit cleanly on the front face)
    for (let i = 0; i < 4; i++) {
      oval(leftX - 42 + i * 28, bagTopY + 42, 7.5, 7.5, teal, ink, 1.8)
    }
    // Right bag pips: 2 filled + 2 hollow red
    for (let i = 0; i < 4; i++) {
      const filled = i < 2 || inflate < 0.45
      oval(rightX - 42 + i * 28, bagTopY + 42, 7.5, 7.5, filled ? teal : '#f7e7df', filled ? ink : red, 2)
    }

    // Exchange arrow from banknote to bag
    paint(`M${rightX} 302V276`, null, inflate > 0.4 ? red : teal, 3)
    paint(`M${rightX - 7} 284L${rightX} 274L${rightX + 7} 284`, null, inflate > 0.4 ? red : teal, 3)

    // Exact same banknote sliding in from center to right desk
    const noteX = rightX - (1 - rightEnter) * 90
    drawBanknote(b, noteX, 346, 1)

    ctx.restore()
  } else {
    // Draw left bag fullness pips even before right side enters
    for (let i = 0; i < 4; i++) {
      const pipA = ease(i * .03, .14 + i * .03, p)
      if (pipA > 0.1) {
        oval(leftX - 42 + i * 28, bagTopY + 42, 7.5, 7.5, teal, ink, 1.8)
      }
    }
  }

  // Center bridge arrow showing time progression (Before -> After)
  if (settle > 0.05 || rightEnter > 0.3) {
    const a = Math.min(1, rightEnter * 1.4)
    ctx.save()
    ctx.globalAlpha = a
    oval(320, 346, 18, 18, paper, ink, 2.2)
    paint('M312 346H328M322 340L329 346L322 352', null, ink, 2.6)
    ctx.restore()
  }
}
