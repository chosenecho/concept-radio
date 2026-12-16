import { brushes, ease, ink, teal, red, gold, paper } from './_shared.mjs'

export const alt = '左卡采用高饱和红配绿但明度相近，去色帘扫过后红绿糊成一片相近的灰色难以辨认；右卡拉开深墨与浅纸的明度反差，即使去色后图形依然锐利清晰。'
export const beats = [[0, 0], [2, .26], [4, .56], [6, .78]]

// Shared graphic poster motif drawn inside each card (zero text!)
function drawPosterMotif(ctx, b, x, y, w, h, palette) {
  const { box, oval, paint } = b
  const cx = x + w / 2

  // Card background fill
  box(x, y, w, h, 12, palette.bg, palette.border, 3)

  // Top emblem area: stylized sun/mountain geometric badge
  const ey = y + 96
  oval(cx, ey, 56, 56, palette.badgeBg, palette.fg, 2.6)
  // Mountain peaks inside badge
  paint(
    `M${cx - 42} ${ey + 24}L${cx - 12} ${ey - 18}L${cx + 10} ${ey + 8}L${cx + 24} ${ey - 8}L${cx + 42} ${ey + 24}Z`,
    palette.fg
  )
  // Sun disc in badge
  oval(cx + 18, ey - 24, 10, 10, palette.accent)

  // Visual hierarchy bars below emblem (simulating title + subtitle + CTA block)
  box(x + 36, y + 174, w - 72, 18, 9, palette.fg)
  box(x + 54, y + 204, w - 108, 11, 5.5, palette.fgSub)
  box(x + 76, y + 228, w - 152, 22, 11, palette.accent, palette.fg, 2)
}

const LEFT_COLOR = {
  // Saturated mid-value green background & saturated mid-value red foreground (~equal luminance!)
  bg: '#3f8f5c',
  border: '#2d6b44',
  badgeBg: '#4c8c58',
  fg: '#cb5143',
  fgSub: '#b85c48',
  accent: '#a97434',
}

const LEFT_GRAY = {
  // Desaturated equivalent: almost identical mid-gray values -> unreadable mud!
  bg: '#747474',
  border: '#666666',
  badgeBg: '#777777',
  fg: '#7b7b7b',
  fgSub: '#787878',
  accent: '#7c7c7c',
}

const RIGHT_COLOR = {
  // High luminance contrast: warm light paper vs deep ink + golden accent
  bg: paper,
  border: ink,
  badgeBg: '#efe5cc',
  fg: ink,
  fgSub: '#3b645f',
  accent: gold,
}

const RIGHT_GRAY = {
  // Desaturated equivalent: bright off-white vs deep charcoal -> razor-sharp!
  bg: '#f5f5f5',
  border: '#2c2c2c',
  badgeBg: '#e4e4e4',
  fg: '#2e2e2e',
  fgSub: '#555555',
  accent: '#bdbdbd',
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & warm tabletop
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  const lx = 44, rx = 342, cy = 32, cw = 254, ch = 272

  // Card shadows
  box(lx + 6, cy + 8, cw, ch, 12, '#8c765833')
  box(rx + 6, cy + 8, cw, ch, 12, '#8c765833')

  // Full color base layer for both cards
  drawPosterMotif(ctx, b, lx, cy, cw, ch, LEFT_COLOR)
  drawPosterMotif(ctx, b, rx, cy, cw, ch, RIGHT_COLOR)

  // Grayscale desaturation curtain sweeps upward from bottom to 68% height (p = 0.24..0.66)
  // Stopping at 68% leaves the top strip in original color while the main body is desaturated,
  // making the cause-and-effect unmistakable even on the p = 0.78 static frame!
  const wipeU = ease(.24, .66, p)
  if (wipeU > 0.005) {
    const splitY = cy + ch - wipeU * (ch * 0.68)

    ctx.save()
    ctx.beginPath()
    ctx.rect(28, splitY, 584, cy + ch - splitY + 8)
    ctx.clip()

    drawPosterMotif(ctx, b, lx, cy, cw, ch, LEFT_GRAY)
    drawPosterMotif(ctx, b, rx, cy, cw, ch, RIGHT_GRAY)
    ctx.restore()

    // Crisp horizontal grayscale lens bar spanning across both cards
    paint(`M32 ${splitY}H608`, null, ink, 3)
    paint(`M32 ${splitY + 2}H608`, null, '#fffae9cc', 1.6)

    // Center slider handle showing half-color / half-grayscale circle (zero text)
    oval(320, splitY, 15, 15, paper, ink, 2.6)
    ctx.save()
    ctx.beginPath()
    ctx.arc(320, splitY, 10, Math.PI, Math.PI * 2)
    ctx.fillStyle = gold
    ctx.fill()
    ctx.beginPath()
    ctx.arc(320, splitY, 10, 0, Math.PI)
    ctx.fillStyle = '#757575'
    ctx.fill()
    ctx.restore()
    paint(`M310 ${splitY}H330`, null, ink, 1.8)
  }

  // Bottom tabletop luminance-gap meter & pass/fail badges
  const endA = ease(.62, .74, p)
  if (endA > 0.01) {
    ctx.save()
    ctx.globalAlpha = endA

    // Left: two nearly identical gray swatches pressed together + red X
    box(92, 348, 26, 22, 5, '#747474', ink, 2)
    box(122, 348, 26, 22, 5, '#7b7b7b', ink, 2)
    oval(192, 359, 17, 17, '#fdf0ec', red, 2.6)
    paint('M185 352L199 366M199 352L185 366', null, red, 3.2)

    // Right: bright light swatch vs deep dark swatch with wide gap arrow + teal check
    box(384, 348, 26, 22, 5, '#f5f5f5', ink, 2)
    paint('M416 359H440', null, teal, 2.6)
    box(446, 348, 26, 22, 5, '#2e2e2e', ink, 2)
    oval(510, 359, 17, 17, '#e8f6f3', teal, 2.6)
    paint('M501 359L507 366L520 352', null, teal, 3.4)

    ctx.restore()
  }
}
