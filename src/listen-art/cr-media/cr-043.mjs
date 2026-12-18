import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧现实世界里红圆、青方、金菱三个议题大小完全相同；中间资讯首页连日将红色议题放大置顶并把青金挤成细条；右侧公众心智排序随之被重排成红条占满头条、青金缩到最底。'
export const beats = [[0, 0], [2, .24], [4, .52], [6, .78]]

function lerp(a, b, u) {
  return a + (b - a) * u
}

function drawIssueSymbol(b, cx, cy, r, kind) {
  const { oval, box, paint } = b
  if (kind === 0) {
    // Red circle issue
    oval(cx, cy, r, r, red, ink, 2)
    oval(cx, cy, r * 0.42, r * 0.42, paper)
  } else if (kind === 1) {
    // Teal square issue
    box(cx - r * 0.9, cy - r * 0.9, r * 1.8, r * 1.8, 4, teal, ink, 2)
    box(cx - r * 0.38, cy - r * 0.38, r * 0.76, r * 0.76, 2, paper)
  } else {
    // Gold diamond issue
    paint(`M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z`, gold, ink, 2)
    oval(cx, cy, r * 0.34, r * 0.34, paper)
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop + desk surface
  box(0, 0, 640, 344, 0, grad(0, 0, 0, 344, '#ddeae2', '#f2efe0'))
  box(0, 344, 640, 56, 0, '#eadcc3')
  paint('M0 344H640', null, '#d2bf9f', 2)

  // =========================================================================
  // LEFT COLUMN: REAL WORLD (3 Equally Sized Issues — Fixed Reference)
  // =========================================================================
  const lx = 24, ly = 34, lw = 158, lh = 292
  oval(lx + lw / 2, ly + lh + 10, 70, 7, '#8c76582a')
  box(lx, ly, lw, lh, 14, paper, ink, 2.6)
  // Subtle header strip (3 equal neutral dots)
  box(lx + 12, ly + 12, lw - 24, 22, 6, '#e5eee9')
  oval(lx + 61, ly + 23, 4, 4, red)
  oval(lx + 79, ly + 23, 4, 4, teal)
  oval(lx + 97, ly + 23, 4, 4, gold)

  // 3 identical-size issue cards (same height = 66, same width = 130)
  const realCardYs = [ly + 50, ly + 130, ly + 210]
  const realFills = ['#faeae4', '#e6f3ef', '#fbf3dc']
  const realBorders = [red, teal, gold]
  for (let i = 0; i < 3; i++) {
    const cy = realCardYs[i]
    box(lx + 14, cy, 130, 66, 10, realFills[i], realBorders[i], 2.2)
    drawIssueSymbol(b, lx + 42, cy + 33, 14, i)
    // Equal-length graphical bars proving equal intrinsic weight
    box(lx + 66, cy + 20, 62, 10, 4, realBorders[i])
    box(lx + 66, cy + 38, 48, 8, 4, '#b8c4bf')
  }

  // Arrow Left -> Center
  const arr1 = ease(0.14, 0.28, p)
  if (arr1 > 0.01) {
    ctx.save()
    ctx.globalAlpha = arr1
    paint('M188 180H214', null, ink, 3.4)
    paint('M206 172L216 180L206 188', null, ink, 3.4)
    ctx.restore()
  }

  // =========================================================================
  // CENTER COLUMN: NEWS FRONT PAGE (Media Gatekeeper Amplifies Red Issue)
  // =========================================================================
  const cx = 222, cy = 24, cw = 196, ch = 308
  oval(cx + cw / 2, cy + ch + 10, 88, 8, '#8c76582a')
  // Device / front-page bezel
  box(cx, cy, cw, ch, 18, ink, ink, 2)
  box(cx + 8, cy + 10, cw - 16, ch - 20, 12, paper, '#3b5954', 1.4)

  // Front page masthead bar
  box(cx + 16, cy + 18, cw - 32, 22, 6, '#2e554e')
  box(cx + 26, cy + 25, 68, 8, 4, paper)
  oval(cx + cw - 30, cy + 29, 5, 5, gold)

  const pushU = ease(0.18, 0.50, p)

  // Hero Red Slot: expands from normal (64px) to giant front-page takeover (166px)
  const rH = lerp(64, 166, pushU)
  const rY = cy + 50
  box(cx + 16, rY, cw - 32, rH, 10, '#fbe6de', red, 2.8)

  // Inside Hero Red Slot: giant red headline symbol + repeated push bars
  const symR = lerp(14, 24, pushU)
  const symY = rY + lerp(32, 46, pushU)
  drawIssueSymbol(b, cx + cw / 2, symY, symR, 0)

  // Spotlight rings around red hero when amplified
  if (pushU > 0.35) {
    const ringA = ease(0.35, 0.54, p)
    ctx.save()
    ctx.globalAlpha = ringA * 0.45
    oval(cx + cw / 2, symY, 34, 34, null, red, 2.2)
    ctx.restore()
  }

  // Stacked red headline strips appearing as Red takes over the feed
  box(cx + 30, rY + lerp(50, 86, pushU), cw - 60, lerp(8, 14, pushU), 5, red)
  if (pushU > 0.25) {
    const extraA = ease(0.25, 0.50, p)
    ctx.save()
    ctx.globalAlpha = extraA
    box(cx + 30, rY + 108, cw - 76, 11, 4, '#d97659')
    box(cx + 30, rY + 126, cw - 60, 11, 4, '#d97659')
    box(cx + 30, rY + 144, cw - 92, 9, 4, '#e7a996')
    ctx.restore()
  }

  // Teal Slot: squished down into a tiny bottom sliver
  const tY = rY + rH + 10
  const tH = lerp(64, 28, pushU)
  box(cx + 16, tY, cw - 32, tH, 6, '#edf3f0', '#9fbab2', 1.6)
  drawIssueSymbol(b, cx + 36, tY + tH / 2, lerp(13, 7, pushU), 1)
  box(cx + 54, tY + tH / 2 - 4, lerp(92, 64, pushU), 8, 4, '#9fbab2')

  // Gold Slot: squished down into the very bottom margin
  const gY = tY + tH + 8
  const gH = lerp(64, 26, pushU)
  box(cx + 16, gY, cw - 32, gH, 6, '#f7f3e4', '#cbb989', 1.6)
  drawIssueSymbol(b, cx + 36, gY + gH / 2, lerp(13, 7, pushU), 2)
  box(cx + 54, gY + gH / 2 - 4, lerp(92, 52, pushU), 8, 4, '#cbb989')

  // Arrow Center -> Right
  const arr2 = ease(0.42, 0.56, p)
  if (arr2 > 0.01) {
    ctx.save()
    ctx.globalAlpha = arr2
    paint('M424 180H450', null, ink, 3.4)
    paint('M442 172L452 180L442 188', null, ink, 3.4)
    ctx.restore()
  }

  // =========================================================================
  // RIGHT COLUMN: PUBLIC IMPORTANCE RANKING (Reordered by Media Exposure)
  // =========================================================================
  const rx = 458, ry = 34, rw = 158, rh = 292
  oval(rx + rw / 2, ry + rh + 10, 70, 7, '#8c76582a')
  box(rx, ry, rw, rh, 14, paper, ink, 2.6)

  // Public silhouette header (3 small listener heads at top of panel)
  box(rx + 12, ry + 12, rw - 24, 34, 8, '#e8efe9')
  for (let i = 0; i < 3; i++) {
    const hx = rx + 44 + i * 35
    oval(hx, ry + 26, 6.5, 6.5, ink)
    paint(`M${hx - 10} ${ry + 44}Q${hx} ${ry + 33} ${hx + 10} ${ry + 44}Z`, teal)
  }

  const mindU = ease(0.46, 0.74, p)

  // Public Priority #1: Red grows HUGE & dominates top of mind
  const m1Y = ry + 60
  const m1H = lerp(64, 134, mindU)
  box(rx + 14, m1Y, rw - 28, m1H, 10, '#fae5dd', red, 2.6)
  drawIssueSymbol(b, rx + 42, m1Y + m1H / 2, lerp(13, 19, mindU), 0)
  // Priority bar grows long & thick
  box(rx + 68, m1Y + m1H / 2 - lerp(6, 12, mindU), lerp(52, 64, mindU), lerp(12, 24, mindU), 6, red)
  // Top-priority gold star dot once reordered
  if (mindU > 0.5) {
    ctx.save()
    ctx.globalAlpha = ease(0.5, 0.74, mindU)
    oval(rx + rw - 26, m1Y + 16, 7.5, 7.5, gold, ink, 1.6)
    ctx.restore()
  }

  // Public Priority #2: Teal shrinks & drops
  const m2Y = m1Y + m1H + 12
  const m2H = lerp(64, 34, mindU)
  box(rx + 14, m2Y, rw - 28, m2H, 8, '#eef3f1', '#9eb5ae', 1.6)
  drawIssueSymbol(b, rx + 36, m2Y + m2H / 2, lerp(13, 8, mindU), 1)
  box(rx + 54, m2Y + m2H / 2 - 4, lerp(52, 24, mindU), 8, 4, '#9eb5ae')

  // Public Priority #3: Gold shrinks & fades to bottom
  const m3Y = m2Y + m2H + 10
  const m3H = lerp(64, 30, mindU)
  box(rx + 14, m3Y, rw - 28, m3H, 8, '#f5f2e6', '#c5b892', 1.6)
  drawIssueSymbol(b, rx + 36, m3Y + m3H / 2, lerp(13, 7.5, mindU), 2)
  box(rx + 54, m3Y + m3H / 2 - 4, lerp(52, 18, mindU), 8, 4, '#c5b892')

  // =========================================================================
  // BOTTOM DESK SUMMARY: EQUAL 1:1:1 vs SKEWED BIG-SMALL-SMALL
  // =========================================================================
  // Left desk strip: 3 equal bars
  box(lx + 24, 360, 32, 16, 4, red, ink, 1.6)
  box(lx + 63, 360, 32, 16, 4, teal, ink, 1.6)
  box(lx + 102, 360, 32, 16, 4, gold, ink, 1.6)

  // Right desk strip: skewed bars (Red huge, Teal & Gold tiny)
  const rBarW = lerp(32, 74, mindU)
  const tBarW = lerp(32, 14, mindU)
  const gBarW = lerp(32, 12, mindU)
  box(rx + 24, 360, rBarW, 16, 4, red, ink, 1.6)
  box(rx + 24 + rBarW + 6, 363, tBarW, 10, 3, '#8fb2a8', ink, 1.4)
  box(rx + 24 + rBarW + 6 + tBarW + 6, 364, gBarW, 8, 3, '#c8b377', ink, 1.4)
}
