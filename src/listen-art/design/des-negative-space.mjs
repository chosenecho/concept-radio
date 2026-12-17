import { brushes, ease, ink, teal, red, gold, paper } from './_shared.mjs'

export const alt = '左右两个画框正中摆着同一只陶瓶。左框塞满杂乱的色块与装饰，陶瓶被淹没在背景里；右框陆续撤去多余物件，留出大片暖白留白，陶瓶立刻成为视觉中心。'
export const beats = [[0, 0], [2, .22], [4, .54], [6, .78]]

// Clutter pieces relative to each frame's center (cx, cy), with staggered wave & exit direction
const CLUTTER = [
  // Wave 0: outer corners
  { dx: -90, dy: -94, kind: 'rect', w: 48, h: 32, rot: -0.14, fill: '#d69956', wave: 0, ex: -1.1, ey: -0.9 },
  { dx: 84, dy: -92, kind: 'tri', s: 28, rot: 0.25, fill: '#7da199', wave: 0, ex: 1.1, ey: -0.9 },
  { dx: -86, dy: 92, kind: 'circle', r: 22, rot: 0, fill: '#c97e68', wave: 0, ex: -1.1, ey: 0.9 },
  { dx: 88, dy: 90, kind: 'rect', w: 46, h: 30, rot: 0.16, fill: '#c8b17b', wave: 0, ex: 1.1, ey: 0.9 },
  // Wave 1: top/bottom/side edges
  { dx: -4, dy: -98, kind: 'pill', w: 66, h: 20, rot: 0.05, fill: '#88a69e', wave: 1, ex: 0, ey: -1.2 },
  { dx: 4, dy: 98, kind: 'pill', w: 72, h: 20, rot: -0.04, fill: '#d49a5a', wave: 1, ex: 0, ey: 1.2 },
  { dx: -94, dy: -4, kind: 'diamond', s: 24, rot: 0.1, fill: '#be8c63', wave: 1, ex: -1.2, ey: 0 },
  { dx: 94, dy: 2, kind: 'circle', r: 21, rot: 0, fill: '#6c928b', wave: 1, ex: 1.2, ey: 0 },
  // Wave 2: inner ring crowding the hero vase
  { dx: -64, dy: -52, kind: 'star', s: 18, rot: 0.2, fill: '#e0a94f', wave: 2, ex: -0.9, ey: -0.7 },
  { dx: 64, dy: -50, kind: 'rect', w: 36, h: 26, rot: -0.22, fill: '#c76f57', wave: 2, ex: 0.9, ey: -0.7 },
  { dx: -64, dy: 52, kind: 'tri', s: 22, rot: -0.3, fill: '#789e96', wave: 2, ex: -0.9, ey: 0.7 },
  { dx: 62, dy: 54, kind: 'diamond', s: 20, rot: -0.12, fill: '#d69751', wave: 2, ex: 0.9, ey: 0.7 },
]

function drawClutterItem(ctx, b, cx, cy, item, clearU) {
  const alpha = 1 - clearU
  if (alpha <= 0.01) return
  const { paint, box, oval, at } = b
  const slide = clearU * 48
  const scale = 1 - clearU * 0.35
  ctx.save()
  ctx.globalAlpha = alpha
  at(cx + item.dx + item.ex * slide, cy + item.dy + item.ey * slide, () => {
    if (item.kind === 'rect') {
      box(-item.w / 2, -item.h / 2, item.w, item.h, 5, item.fill, ink, 2)
      paint(`M${-item.w * 0.3} 0H${item.w * 0.3}`, null, '#fffae999', 2)
    } else if (item.kind === 'pill') {
      box(-item.w / 2, -item.h / 2, item.w, item.h, 10, item.fill, ink, 2)
      oval(-item.w * 0.25, 0, 3.5, 3.5, paper)
      oval(0, 0, 3.5, 3.5, paper)
      oval(item.w * 0.25, 0, 3.5, 3.5, paper)
    } else if (item.kind === 'circle') {
      oval(0, 0, item.r, item.r, item.fill, ink, 2)
      oval(0, 0, item.r * 0.48, item.r * 0.48, null, '#fffae9aa', 2)
    } else if (item.kind === 'tri') {
      const s = item.s
      paint(`M0 ${-s}L${s * 0.9} ${s * 0.75}L${-s * 0.9} ${s * 0.75}Z`, item.fill, ink, 2)
    } else if (item.kind === 'diamond') {
      const s = item.s
      paint(`M0 ${-s}L${s * 0.82} 0L0 ${s}L${-s * 0.82} 0Z`, item.fill, ink, 2)
    } else if (item.kind === 'star') {
      const r1 = item.s, r2 = item.s * 0.48
      let d = ''
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5
        const r = i % 2 === 0 ? r1 : r2
        d += `${i === 0 ? 'M' : 'L'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`
      }
      paint(d + 'Z', item.fill, ink, 2)
    }
  }, item.rot + clearU * 0.4, scale)
  ctx.restore()
}

function drawHeroVase(ctx, b, cx, cy, clarity) {
  const { paint, oval, grad, at } = b
  at(cx, cy, () => {
    // Soft warm breathing halo that appears only as negative space opens up
    if (clarity > 0.02) {
      ctx.save()
      ctx.globalAlpha = clarity * 0.28
      oval(0, 6, 56 + clarity * 14, 56 + clarity * 14, gold)
      ctx.restore()
    }

    // Subtle tabletop shadow under vase
    oval(0, 48, 28, 6, clarity > 0.4 ? '#203f3b38' : '#203f3b22')

    // Single botanical stem + leaves emerging from vase neck
    paint('M0 -18Q-6 -38 -16 -52', null, teal, 3.2)
    paint('M-16 -52Q-30 -54 -28 -40Q-18 -38 -16 -52Z', teal, ink, 2)
    paint('M-2 -28Q12 -42 22 -44', null, teal, 2.8)
    paint('M22 -44Q28 -32 14 -30Q10 -40 22 -44Z', '#4ca396', ink, 2)
    // Golden bud at top
    oval(-16, -54, 6.5, 6.5, gold, ink, 2)

    // Ceramic vase body (identical size and shape in both frames!)
    paint(
      'M-11 -22L11 -22L9 -8Q29 4 27 26Q25 46 0 46Q-25 46 -27 26Q-29 4 -9 -8Z',
      grad(-26, -10, 26, 44, '#d96343', red, '#9b361c'),
      ink,
      2.8
    )
    // Vase rim
    oval(0, -22, 13, 4.5, '#e87a59', ink, 2.4)
    // Specular glaze highlight
    paint('M-14 6Q-18 19 -12 31', null, '#fffae9aa', 3.2)
    // Decorative waist band
    paint('M-24 22Q0 28 24 22', null, gold, 3)
  })
}

function drawFrame(ctx, b, x, y, w, h, clearP, showFocusGuides) {
  const { box, paint, oval } = b
  const cx = x + w / 2
  const cy = y + h / 2

  // Wall shadow
  box(x + 6, y + 8, w, h, 12, '#8c765833')
  // Wooden outer frame
  box(x, y, w, h, 12, '#d8c39e', ink, 3)
  // Inner warm-paper mat
  const pad = 14
  box(x + pad, y + pad, w - pad * 2, h - pad * 2, 6, paper, '#b9a584', 2)

  // Clip interior so departing clutter exits cleanly inside the frame
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x + pad + 1, y + pad + 1, w - pad * 2 - 2, h - pad * 2 - 2, 5)
  ctx.clip()

  // Subtle breathing-space corner brackets when cleared
  if (showFocusGuides > 0.02) {
    ctx.save()
    ctx.globalAlpha = showFocusGuides * 0.45
    const gx = x + pad + 18, gy = y + pad + 18
    const gw = w - (pad + 18) * 2, gh = h - (pad + 18) * 2
    paint(`M${gx} ${gy + 16}V${gy}H${gx + 16}`, null, teal, 2.4)
    paint(`M${gx + gw - 16} ${gy}H${gx + gw}V${gy + 16}`, null, teal, 2.4)
    paint(`M${gx} ${gy + gh - 16}V${gy + gh}H${gx + 16}`, null, teal, 2.4)
    paint(`M${gx + gw - 16} ${gy + gh}H${gx + gw}V${gy + gh - 16}`, null, teal, 2.4)
    ctx.restore()
  }

  // Clutter pieces
  CLUTTER.forEach((item) => {
    let u = 0
    if (clearP > 0) {
      const start = 0.14 + item.wave * 0.15
      u = ease(start, start + 0.18, clearP)
    }
    drawClutterItem(ctx, b, cx, cy, item, u)
  })

  // Hero vase (always identical size & position)
  drawHeroVase(ctx, b, cx, cy + 4, showFocusGuides)

  ctx.restore()

  // Tiny hanging nail above frame
  oval(cx, y - 10, 3.5, 3.5, ink)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, grad, paint, oval } = b

  // Backdrop & warm tabletop
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  const focusClarity = ease(.54, .74, p)

  // Left frame: permanently crowded control
  drawFrame(ctx, b, 46, 36, 250, 268, 0, 0)

  // Right frame: starts identically crowded, clears out waves 0->1->2 into pure negative space
  drawFrame(ctx, b, 344, 36, 250, 268, p, focusClarity)

  // Bottom status badges on the table (zero text)
  const leftMarkA = ease(.06, .18, p)
  if (leftMarkA > 0.01) {
    ctx.save()
    ctx.globalAlpha = leftMarkA
    oval(171, 360, 18, 18, '#fdf0ec', red, 2.6)
    paint('M164 353L178 367M178 353L164 367', null, red, 3.2)
    ctx.restore()
  }

  const rightMarkA = ease(.64, .75, p)
  if (rightMarkA > 0.01) {
    ctx.save()
    ctx.globalAlpha = rightMarkA
    oval(469, 360, 18, 18, '#e8f6f3', teal, 2.6)
    paint('M460 360L466 367L479 353', null, teal, 3.4)
    ctx.restore()
  }
}
