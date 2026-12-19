import { brushes, ease, ink, teal, red, gold, paper } from '../core/shared.mjs'

export const alt = '左右两条胶片里的第一格是完全不变的同一张中性人脸；左边并置一碗冒着热气的热汤，下方立刻浮现饥饿暖意联想；右边并置一束盛开的鲜花，下方则浮现明快愉悦联想。'
export const beats = [[0, 0], [2, .22], [4, .50], [6, .78]]

// Pixel-identical neutral face portrait used on BOTH strips — never changes expression!
function drawNeutralFace(ctx, b, cx, cy) {
  const { paint, box, oval } = b
  // Portrait studio backdrop
  box(cx - 52, cy - 58, 104, 116, 6, '#f6efe0', ink, 2)
  // Shoulders
  paint(`M${cx - 32} ${cy + 58}Q${cx - 28} ${cy + 30} ${cx} ${cy + 30}Q${cx + 28} ${cy + 30} ${cx + 32} ${cy + 58}Z`, '#5c7c77', ink, 2.2)
  // Neck
  box(cx - 8, cy + 18, 16, 16, 4, '#f2cba8', ink, 2)
  // Head oval
  oval(cx, cy - 2, 24, 28, '#f5d2b2', ink, 2.4)
  // Calm hair silhouette
  paint(`M${cx - 24} ${cy - 8}Q${cx - 24} ${cy - 34} ${cx} ${cy - 34}Q${cx + 24} ${cy - 34} ${cx + 24} ${cy - 8}Q${cx + 12} ${cy - 20} ${cx} ${cy - 18}Q${cx - 12} ${cy - 18} ${cx - 24} ${cy - 8}Z`, ink)
  // Straight neutral brows
  paint(`M${cx - 13} ${cy - 10}H${cx - 5}M${cx + 5} ${cy - 10}H${cx + 13}`, null, ink, 2)
  // Neutral dot eyes
  oval(cx - 9, cy - 3, 2.4, 2.4, ink)
  oval(cx + 9, cy - 3, 2.4, 2.4, ink)
  // Subtle nose tick
  paint(`M${cx} ${cy - 1}V${cy + 5}`, null, '#c2926f', 1.8)
  // Completely flat, neutral horizontal mouth
  paint(`M${cx - 8} ${cy + 13}H${cx + 8}`, null, ink, 2.4)
}

function drawHotSoup(ctx, b, cx, cy, p) {
  const { paint, box, oval, grad } = b
  // Warm dining backdrop
  box(cx - 52, cy - 58, 104, 116, 6, '#fdf0dc', ink, 2)
  // Table edge inside frame
  box(cx - 50, cy + 32, 100, 24, 0, '#e3cfa9')

  // Ceramic soup bowl
  paint(`M${cx - 32} ${cy + 8}Q${cx - 30} ${cy + 40} ${cx} ${cy + 40}Q${cx + 30} ${cy + 40} ${cx + 32} ${cy + 8}Z`, red, ink, 2.4)
  // Bowl base foot
  box(cx - 14, cy + 38, 28, 6, 2, '#99371c', ink, 2)
  // Golden broth surface
  oval(cx, cy + 8, 32, 9, grad(cx - 30, cy + 8, cx + 30, cy + 8, '#f7c85c', '#e69435'), ink, 2.2)
  // Tiny garnishes floating in broth
  oval(cx - 10, cy + 8, 5, 2.5, '#4b9669')
  oval(cx + 8, cy + 9, 4.5, 2.2, '#fffae9')

  // Gently rising deterministic steam wisps
  const sway = Math.sin(p * Math.PI * 4) * 3
  paint(`M${cx - 14} ${cy - 6}Q${cx - 18 + sway} ${cy - 20} ${cx - 12} ${cy - 34}`, null, '#d97a45', 2.6)
  paint(`M${cx} ${cy - 10}Q${cx + 5 - sway} ${cy - 26} ${cx - 1} ${cy - 42}`, null, '#d97a45', 2.8)
  paint(`M${cx + 14} ${cy - 6}Q${cx + 18 + sway} ${cy - 20} ${cx + 12} ${cy - 34}`, null, '#d97a45', 2.6)
}

function drawFlowerBouquet(ctx, b, cx, cy, p) {
  const { paint, box, oval } = b
  // Fresh bright sunlit backdrop
  box(cx - 52, cy - 58, 104, 116, 6, '#e7f5f0', ink, 2)

  // Stems & ribbon wrap
  paint(`M${cx - 16} ${cy - 8}L${cx} ${cy + 42}M${cx + 16} ${cy - 6}L${cx} ${cy + 42}M${cx} ${cy - 18}V${cy + 42}`, null, '#2e7568', 3)
  // Leaves
  paint(`M${cx - 2} ${cy + 16}Q${cx - 32} ${cy + 10} ${cx - 34} ${cy - 10}Q${cx - 12} ${cy - 2} ${cx - 2} ${cy + 16}Z`, teal, ink, 2)
  paint(`M${cx + 2} ${cy + 16}Q${cx + 32} ${cy + 10} ${cx + 34} ${cy - 10}Q${cx + 12} ${cy - 2} ${cx + 2} ${cy + 16}Z`, teal, ink, 2)
  // Kraft paper cone wrap + gold ribbon
  paint(`M${cx - 18} ${cy + 14}L${cx + 18} ${cy + 14}L${cx + 8} ${cy + 46}L${cx - 8} ${cy + 46}Z`, '#edd9b2', ink, 2.2)
  box(cx - 12, cy + 26, 24, 6, 3, gold, ink, 1.6)

  // 3 cheerful blossoms (subtle gentle sway)
  const bob = Math.sin(p * Math.PI * 3) * 1.5
  const flowers = [
    { x: cx - 18, y: cy - 12 + bob, col: gold, center: red },
    { x: cx + 18, y: cy - 10 - bob, col: '#f28466', center: gold },
    { x: cx, y: cy - 26 + bob * 0.5, col: '#fffae9', center: gold },
  ]
  flowers.forEach((f) => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2
      oval(f.x + Math.cos(a) * 9, f.y + Math.sin(a) * 9, 6.5, 6.5, f.col, ink, 1.8)
    }
    oval(f.x, f.y, 6, 6, f.center, ink, 1.6)
  })
}

function drawFilmStripShell(ctx, b, x, y, w, h) {
  const { box } = b
  // Filmstrip outer body
  box(x, y, w, h, 10, ink, ink, 2)
  // Top & bottom sprocket perforations
  for (let sx = x + 12; sx < x + w - 16; sx += 24) {
    box(sx, y + 7, 12, 8, 2, paper)
    box(sx, y + h - 15, 12, 8, 2, paper)
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm backdrop + desk surface
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  const stripY = 60, stripW = 276, stripH = 166
  const leftX = 24, rightX = 340
  const frameCy = stripY + stripH / 2

  // Ground shadows under strips
  oval(leftX + stripW / 2, stripY + stripH + 14, 124, 9, '#8c765826')
  oval(rightX + stripW / 2, stripY + stripH + 14, 124, 9, '#8c765826')

  // Filmstrip bodies
  drawFilmStripShell(ctx, b, leftX, stripY, stripW, stripH)
  drawFilmStripShell(ctx, b, rightX, stripY, stripW, stripH)

  // --- FRAME 1 ON BOTH STRIPS: IDENTICAL NEUTRAL PORTRAIT ---
  drawNeutralFace(ctx, b, leftX + 74, frameCy)
  drawNeutralFace(ctx, b, rightX + 74, frameCy)

  // Persistent subtle "=" bridge above showing the two faces are 100% identical
  const eqA = ease(.06, .18, p)
  if (eqA > 0.01) {
    ctx.save()
    ctx.globalAlpha = eqA
    // Dotted arc linking Left Face 1 to Right Face 1
    ctx.setLineDash([5, 5])
    paint(`M${leftX + 74} 54Q256 14 ${rightX + 74} 54`, null, ink, 2.2)
    ctx.setLineDash([])
    // "=" badge at apex of arc
    oval(256, 34, 16, 16, paper, ink, 2.4)
    paint('M248 30H264M248 38H264', null, ink, 3)
    ctx.restore()
  }

  // --- LEFT FRAME 2: HOT SOUP SLIDES IN (p = 0.22..0.42) ---
  const soupIn = ease(.22, .42, p)
  // Empty film frame placeholder before splice
  box(leftX + 150, frameCy - 58, 104, 116, 6, '#30524d', '#496e68', 2)
  if (soupIn > 0.01) {
    ctx.save()
    ctx.globalAlpha = soupIn
    ctx.translate((1 - soupIn) * 18, 0)
    drawHotSoup(ctx, b, leftX + 202, frameCy, p)
    ctx.restore()
  }

  // --- RIGHT FRAME 2: FLOWER BOUQUET SLIDES IN (p = 0.48..0.68) ---
  const flowerIn = ease(.48, .68, p)
  box(rightX + 150, frameCy - 58, 104, 116, 6, '#30524d', '#496e68', 2)
  if (flowerIn > 0.01) {
    ctx.save()
    ctx.globalAlpha = flowerIn
    ctx.translate((1 - flowerIn) * 18, 0)
    drawFlowerBouquet(ctx, b, rightX + 202, frameCy, p)
    ctx.restore()
  }

  // --- EMOTION / PERCEPTION AURA CARDS BELOW EACH STRIP ---
  // Left result: Warm hunger/appetite perception (p = 0.38..0.52)
  const leftMood = ease(.38, .52, p)
  if (leftMood > 0.01) {
    ctx.save()
    ctx.globalAlpha = leftMood
    // Connector arrow from strip down to thought bubble
    paint(`M${leftX + stripW / 2} 234V258M${leftX + stripW / 2 - 8} 250L${leftX + stripW / 2} 259L${leftX + stripW / 2 + 8} 250`, null, red, 3)

    // Warm appetite thought card
    const bx = leftX + 34, by = 268, bw = 208, bh = 94
    box(bx, by, bw, bh, 20, grad(bx, by, bx + bw, by + bh, '#fff3e0', '#f9d4b4'), red, 2.8)

    // Cozy warmth aura ripples + glowing spoon & warm steam-heart icon (zero text)
    const mcx = bx + bw / 2, mcy = by + bh / 2
    oval(mcx, mcy, 58, 32, '#efae3928')
    // Stylized warm bowl + rising heart-steam silhouette
    paint(`M${mcx - 32} ${mcy + 8}Q${mcx - 28} ${mcy + 28} ${mcx} ${mcy + 28}Q${mcx + 28} ${mcy + 28} ${mcx + 32} ${mcy + 8}Z`, red, ink, 2.2)
    // Warm rising appetite arcs
    paint(`M${mcx - 14} ${mcy - 2}Q${mcx - 18} ${mcy - 14} ${mcx - 12} ${mcy - 24}`, null, '#d96b27', 3)
    paint(`M${mcx} ${mcy - 4}Q${mcx + 4} ${mcy - 16} ${mcx} ${mcy - 28}`, null, red, 3.2)
    paint(`M${mcx + 14} ${mcy - 2}Q${mcx + 18} ${mcy - 14} ${mcx + 12} ${mcy - 24}`, null, '#d96b27', 3)
    // Little warm glow dots flanking
    oval(mcx - 58, mcy, 6, 6, gold)
    oval(mcx + 58, mcy, 6, 6, gold)
    ctx.restore()
  }

  // Right result: Bright joy/delight perception (p = 0.62..0.76)
  const rightMood = ease(.62, .76, p)
  if (rightMood > 0.01) {
    ctx.save()
    ctx.globalAlpha = rightMood
    // Connector arrow from strip down to thought bubble
    paint(`M${rightX + stripW / 2} 234V258M${rightX + stripW / 2 - 8} 250L${rightX + stripW / 2} 259L${rightX + stripW / 2 + 8} 250`, null, teal, 3)

    // Fresh joy thought card
    const bx = rightX + 34, by = 268, bw = 208, bh = 94
    box(bx, by, bw, bh, 20, grad(bx, by, bx + bw, by + bh, '#edf9f5', '#c8ebe1'), teal, 2.8)

    // Cheerful radiant sun-smile & blooming sparkle icon (zero text)
    const mcx = bx + bw / 2, mcy = by + bh / 2
    oval(mcx, mcy, 28, 28, gold, ink, 2.4)
    // Happy curved eyes + warm smile inside the perceived emotion emblem
    paint(`M${mcx - 12} ${mcy - 4}Q${mcx - 9} ${mcy - 9} ${mcx - 6} ${mcy - 4}`, null, ink, 2.4)
    paint(`M${mcx + 6} ${mcy - 4}Q${mcx + 9} ${mcy - 9} ${mcx + 12} ${mcy - 4}`, null, ink, 2.4)
    paint(`M${mcx - 10} ${mcy + 6}Q${mcx} ${mcy + 17} ${mcx + 10} ${mcy + 6}`, null, ink, 2.6)
    // Radiant joy rays around emblem
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const x1 = mcx + Math.cos(a) * 36
      const y1 = mcy + Math.sin(a) * 36
      const x2 = mcx + Math.cos(a) * 44
      const y2 = mcy + Math.sin(a) * 44
      paint(`M${x1} ${y1}L${x2} ${y2}`, null, teal, 2.8)
    }
    // Flanking tiny petals
    oval(mcx - 62, mcy - 10, 5, 5, '#f28466')
    oval(mcx + 62, mcy + 10, 5, 5, '#f28466')
    ctx.restore()
  }
}
