import { brushes, ease, ink, teal, red, gold, paper } from './_shared.mjs'

export const alt = '左页散落着大小不一、边缘错位的卡片显得杂乱；右页浮现柔和的竖向三栏栅格线后，六张卡片平滑吸附对齐列宽与等间距，瞬间整齐富有韵律。'
export const beats = [[0, 0], [2, .22], [4, .54], [6, .78]]

// Page geometry helper
const PW = 264, PH = 274
const PAD = 18, GUTTER = 12
const COL_W = (PW - PAD * 2 - GUTTER * 2) / 3 // 68px per column

// 6 cards: messy coordinates (relative to page top-left) -> snapped 3-column grid coordinates
const CARDS = [
  {
    // Row 1 Col 0
    mx: 12, my: 18, mw: 76, mh: 88, mrot: -0.05,
    gx: PAD, gy: 24, gw: COL_W, gh: 102,
    fill: '#f4dfad', accent: gold, kind: 'bar',
  },
  {
    // Row 1 Col 1
    mx: 96, my: 32, mw: 62, mh: 96, mrot: 0.04,
    gx: PAD + COL_W + GUTTER, gy: 24, gw: COL_W, gh: 102,
    fill: '#cde4df', accent: teal, kind: 'dot',
  },
  {
    // Row 1 Col 2
    mx: 170, my: 14, mw: 82, mh: 78, mrot: -0.03,
    gx: PAD + (COL_W + GUTTER) * 2, gy: 24, gw: COL_W, gh: 102,
    fill: '#f3d2c6', accent: red, kind: 'bar',
  },
  {
    // Row 2 Col 0
    mx: 22, my: 138, mw: 60, mh: 104, mrot: 0.06,
    gx: PAD, gy: 142, gw: COL_W, gh: 108,
    fill: '#cde4df', accent: teal, kind: 'dot',
  },
  {
    // Row 2 Col 1
    mx: 92, my: 156, mw: 82, mh: 84, mrot: -0.05,
    gx: PAD + COL_W + GUTTER, gy: 142, gw: COL_W, gh: 108,
    fill: '#f4dfad', accent: gold, kind: 'bar',
  },
  {
    // Row 2 Col 2
    mx: 184, my: 124, mw: 66, mh: 112, mrot: 0.04,
    gx: PAD + (COL_W + GUTTER) * 2, gy: 142, gw: COL_W, gh: 108,
    fill: '#e7dec9', accent: ink, kind: 'dot',
  },
]

function drawCard(ctx, b, px, py, c, snapU) {
  const { box, oval, at } = b
  const x = px + c.mx + (c.gx - c.mx) * snapU
  const y = py + c.my + (c.gy - c.my) * snapU
  const w = c.mw + (c.gw - c.mw) * snapU
  const h = c.mh + (c.gh - c.mh) * snapU
  const rot = c.mrot * (1 - snapU)

  at(x + w / 2, y + h / 2, () => {
    box(-w / 2, -h / 2, w, h, 8, c.fill, ink, 2.2)
    // Minimal graphic interior (zero text)
    if (c.kind === 'bar') {
      box(-w / 2 + 9, -h / 2 + 12, w - 18, h * 0.34, 4, c.accent)
      box(-w / 2 + 9, -h / 2 + 12 + h * 0.34 + 10, w - 22, 6, 3, '#203f3b66')
      box(-w / 2 + 9, -h / 2 + 12 + h * 0.34 + 22, w - 32, 6, 3, '#203f3b44')
    } else {
      oval(0, -h * 0.16, 13, 13, c.accent, ink, 1.8)
      box(-w / 2 + 10, h * 0.10, w - 20, 6, 3, '#203f3b66')
      box(-w / 2 + 14, h * 0.24, w - 28, 6, 3, '#203f3b44')
    }
  }, rot)
}

function drawPage(ctx, b, px, py, gridAlpha, snapP, rhythmAlpha) {
  const { box, paint } = b

  // Page shadow & paper sheet
  box(px + 6, py + 8, PW, PH, 12, '#8c765833')
  box(px, py, PW, PH, 12, paper, ink, 3)

  // Soft vertical 3-column grid bands & horizontal rhythm baselines
  if (gridAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = gridAlpha
    for (let col = 0; col < 3; col++) {
      const cx = px + PAD + col * (COL_W + GUTTER)
      box(cx, py + 8, COL_W, PH - 16, 4, '#32877c1c')
      ctx.setLineDash([5, 4])
      paint(`M${cx} ${py + 8}V${py + PH - 8}`, null, '#32877c66', 1.4)
      paint(`M${cx + COL_W} ${py + 8}V${py + PH - 8}`, null, '#32877c66', 1.4)
      ctx.setLineDash([])
    }
    // Row baselines
    ctx.setLineDash([4, 4])
    paint(`M${px + 10} ${py + 24}H${px + PW - 10}`, null, '#32877c55', 1.4)
    paint(`M${px + 10} ${py + 126}H${px + PW - 10}`, null, '#32877c55', 1.4)
    paint(`M${px + 10} ${py + 142}H${px + PW - 10}`, null, '#32877c55', 1.4)
    paint(`M${px + 10} ${py + 250}H${px + PW - 10}`, null, '#32877c55', 1.4)
    ctx.setLineDash([])
    ctx.restore()
  }

  // Draw 6 cards with slightly staggered snap timing for rhythmic feel
  CARDS.forEach((c, i) => {
    const start = 0.34 + i * 0.032
    const u = snapP > 0 ? ease(start, start + 0.18, snapP) : 0
    drawCard(ctx, b, px, py, c, u)
  })

  // Equal gutter spacing ticks at bottom margin once aligned
  if (rhythmAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = rhythmAlpha
    const ty = py + PH - 13
    for (let g = 0; g < 2; g++) {
      const gx = px + PAD + COL_W + g * (COL_W + GUTTER)
      paint(`M${gx + 1} ${ty}H${gx + GUTTER - 1}`, null, teal, 3)
    }
    ctx.restore()
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & warm tabletop
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  const gridAlpha = ease(.18, .34, p)
  const rhythmAlpha = ease(.64, .75, p)

  // Left page: permanently misaligned chaotic control
  drawPage(ctx, b, 38, 32, 0, 0, 0)

  // Right page: grid emerges -> 6 cards snap into crisp 3-column rhythm
  drawPage(ctx, b, 338, 32, gridAlpha, p, rhythmAlpha)

  // Bottom tabletop badges (zero text)
  const leftMarkA = ease(.06, .18, p)
  if (leftMarkA > 0.01) {
    ctx.save()
    ctx.globalAlpha = leftMarkA
    oval(170, 360, 18, 18, '#fdf0ec', red, 2.6)
    paint('M163 353L177 367M177 353L163 367', null, red, 3.2)
    ctx.restore()
  }

  if (rhythmAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = rhythmAlpha
    oval(470, 360, 18, 18, '#e8f6f3', teal, 2.6)
    paint('M461 360L467 367L480 353', null, teal, 3.4)
    ctx.restore()
  }
}
