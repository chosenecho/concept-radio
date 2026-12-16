import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '中央一片绿油油的公共草地四周坐落着四户农舍。起初每家只放一头羊，草地茂盛；为了多赚一份私利，四家接连加放羊群，十六头羊挤满草地把草啃光成干裂荒土，最后所有羊都垂头无草可吃。'
export const beats = [[0, 0], [2, .25], [4, .55], [6, .78]]

function lerpColor(hexA, hexB, t) {
  const a = parseInt(hexA.slice(1), 16)
  const b = parseInt(hexB.slice(1), 16)
  const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t)
  const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t)
  const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t)
  return `rgb(${r},${g},${bl})`
}

function drawHouse(ctx, b, x, y, roofColor, coins, dimmed = 0) {
  const { paint, box, oval } = b
  ctx.save()
  ctx.translate(x, y)

  // Shadow
  oval(0, 24, 30, 7, '#203f3b22')
  // Walls
  box(-22, -4, 44, 28, 4, paper, ink, 2.2)
  // Roof
  paint('M-28 -2L0 -24L28 -2Z', roofColor, ink, 2.4)
  // Door
  box(-6, 8, 12, 16, [4, 4, 0, 0], '#a57c52', ink, 1.8)

  // Private gain coin stack beside house (grows as each farmer adds sheep, dims when pasture collapses)
  if (coins > 0.05) {
    ctx.save()
    ctx.globalAlpha = 1 - dimmed * 0.55
    const count = Math.ceil(coins)
    for (let i = 0; i < count; i++) {
      const cy = 20 - i * 5.5
      oval(30, cy, 8, 3.6, dimmed > 0.5 ? '#b6a78b' : gold, ink, 1.5)
    }
    ctx.restore()
  }

  ctx.restore()
}

function drawSheep(ctx, b, x, y, dir, scale, hungry = 0) {
  const { paint, oval } = b
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(dir * scale, scale)

  // Shadow
  oval(0, 12, 16, 4.5, '#203f3b24')
  // Legs
  paint('M-9 5V12M-4 6V12M5 6V12M10 5V12', null, ink, 2.6)

  // Fluffy wool body (slightly duller/thinner when hungry)
  const wool = hungry > 0.5 ? '#e4dfd0' : '#fffdf5'
  const ry = 10 - hungry * 1.6
  oval(-7, -2, 10, ry, wool, ink, 2.2)
  oval(5, -3, 10, ry, wool, ink, 2.2)
  oval(-1, -7, 10, ry * 0.9, wool, ink, 2.2)
  oval(-1, -1, 14, ry * 0.9, wool)

  // Head drops lower when hungry / looking at barren dirt
  const headY = -2 + hungry * 8
  const headX = 14 - hungry * 2
  oval(headX, headY, 6.5, 5.2, '#435854', ink, 2)
  // Ear
  oval(headX - 3, headY - 4, 3.5, 2, '#435854', ink, 1.5)
  // Eye
  oval(headX + 2.5, headY - 1, 1.2, 1.2, paper)

  ctx.restore()
}

function drawGrassTuft(ctx, b, x, y, health) {
  if (health <= 0.04) return
  const { paint } = b
  const h = 13 * health
  const col = health > 0.5 ? '#2f8a5b' : '#969c46'
  paint(`M${x} ${y}Q${x - 4} ${y - h * 0.6} ${x - 7} ${y - h}`, null, col, 2.2)
  paint(`M${x} ${y}Q${x} ${y - h * 0.7} ${x + 1} ${y - h * 1.15}`, null, col, 2.4)
  paint(`M${x} ${y}Q${x + 4} ${y - h * 0.6} ${x + 7} ${y - h * 0.95}`, null, col, 2.2)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))

  // --- Monotonic progression ---
  // Wave 1 (4 sheep): already on pasture by p = 0.08
  // Wave 2 (+4 = 8 sheep): 0.16..0.30
  // Wave 3 (+4 = 12 sheep): 0.30..0.46
  // Wave 4 (+4 = 16 sheep): 0.46..0.60
  // Pasture depletion: 0.24..0.72 (lush green -> yellow -> barren cracked earth)
  // Hungry collapse: 0.64..0.76 (fully readable at p = 0.78)
  const deplete = ease(.24, .72, p)
  const barren = ease(.56, .74, p)
  const hungry = ease(.64, .76, p)

  // --- Central Shared Commons Pasture ---
  const cx = 320, cy = 208, rx = 198, ry = 114
  const pastureColor = deplete < 0.5
    ? lerpColor('#88c991', '#d6c678', deplete * 2)
    : lerpColor('#d6c678', '#c89b6e', (deplete - 0.5) * 2)

  // Outer dirt rim + main meadow oval
  oval(cx, cy + 5, rx + 8, ry + 7, '#b59d7a66')
  oval(cx, cy, rx, ry, pastureColor, ink, 3)

  // Subtle inner meadow contour
  if (deplete < 0.85) {
    ctx.save()
    ctx.globalAlpha = (1 - deplete / 0.85) * 0.45
    oval(cx, cy - 4, rx * 0.78, ry * 0.74, '#a6da9d')
    ctx.restore()
  }

  // Open wooden fence posts around perimeter (with 4 wide open gaps — no gatekeeper!)
  const postAngles = [
    -2.1, -1.75, -1.39, -1.04,
    -0.25, 0.0, 0.25,
    1.04, 1.39, 1.75, 2.1,
    2.89, 3.14, -2.89
  ]
  postAngles.forEach(a => {
    const px = cx + Math.cos(a) * (rx + 4)
    const py = cy + Math.sin(a) * (ry + 4)
    box(px - 3.5, py - 11, 7, 16, 2, '#b98d5c', ink, 1.8)
  })

  // Grass tufts gradually eaten away as sheep crowd in
  const tufts = [
    [220, 175], [275, 148], [335, 142], [405, 162], [450, 198],
    [195, 224], [258, 204], [322, 198], [382, 212], [434, 244],
    [242, 268], [312, 276], [376, 268], [290, 236], [356, 176],
  ]
  tufts.forEach(([tx, ty], i) => {
    const vanishStart = 0.22 + (i % 5) * 0.07
    const health = 1 - ease(vanishStart, vanishStart + 0.22, p)
    drawGrassTuft(ctx, b, tx, ty, health)
  })

  // Cracked dry earth lines appearing as pasture turns barren
  if (barren > 0.02) {
    ctx.save()
    ctx.globalAlpha = barren * 0.85
    const cracks = [
      'M228 192L250 202L264 194M250 202L254 222',
      'M346 164L368 176L388 168M368 176L362 194',
      'M296 248L318 258L340 246M318 258L322 276',
      'M404 224L426 234L442 222M426 234L418 248',
      'M192 232L214 240L226 254',
    ]
    cracks.forEach(d => paint(d, null, '#7a5234', 2.2))
    ctx.restore()
  }

  // --- Four corner farms (each rationally adds more sheep) ---
  const farms = [
    { x: 64, y: 74, roof: teal, entryX: 170, entryY: 146 },
    { x: 576, y: 74, roof: '#5b8a82', entryX: 470, entryY: 146 },
    { x: 64, y: 334, roof: '#7a9476', entryX: 170, entryY: 274 },
    { x: 576, y: 334, roof: '#b58453', entryX: 470, entryY: 274 },
  ]

  const waves = [
    { start: 0.00, end: 0.08 },
    { start: 0.16, end: 0.28 },
    { start: 0.30, end: 0.44 },
    { start: 0.46, end: 0.58 },
  ]

  // Count how many sheep each farm has added so far (drives private coin stack)
  const coinCount = waves.reduce((acc, w) => acc + ease(w.start, w.end, p), 0)

  // Subtle dashed trails from each farm into the commons
  farms.forEach(f => {
    ctx.save()
    ctx.strokeStyle = '#9b8869'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.moveTo(f.x + (f.x < 320 ? 30 : -30), f.y + (f.y < 200 ? 18 : -14))
    ctx.lineTo(f.entryX, f.entryY)
    ctx.stroke()
    ctx.restore()
  })

  farms.forEach(f => drawHouse(ctx, b, f.x, f.y, f.roof, coinCount, hungry))

  // --- 16 Sheep (4 waves × 4 farms) ---
  // Target resting spots inside the oval, sorted by y later for clean depth overlap
  const targets = [
    // Wave 1 (4 sheep, well-spaced)
    { farm: 0, tx: 236, ty: 162, dir: 1 },
    { farm: 1, tx: 404, ty: 162, dir: -1 },
    { farm: 2, tx: 238, ty: 256, dir: 1 },
    { farm: 3, tx: 402, ty: 256, dir: -1 },
    // Wave 2 (+4)
    { farm: 0, tx: 292, ty: 146, dir: 1 },
    { farm: 1, tx: 350, ty: 148, dir: -1 },
    { farm: 2, tx: 290, ty: 274, dir: 1 },
    { farm: 3, tx: 354, ty: 272, dir: -1 },
    // Wave 3 (+4)
    { farm: 0, tx: 186, ty: 206, dir: 1 },
    { farm: 1, tx: 454, ty: 204, dir: -1 },
    { farm: 2, tx: 266, ty: 214, dir: 1 },
    { farm: 3, tx: 374, ty: 212, dir: -1 },
    // Wave 4 (+4, packed tight in center)
    { farm: 0, tx: 318, ty: 186, dir: 1 },
    { farm: 1, tx: 330, ty: 232, dir: -1 },
    { farm: 2, tx: 218, ty: 230, dir: 1 },
    { farm: 3, tx: 422, ty: 228, dir: -1 },
  ]

  const activeSheep = []
  targets.forEach((s, idx) => {
    const waveIdx = Math.floor(idx / 4)
    const w = waves[waveIdx]
    const moveT = waveIdx === 0 ? 1 : ease(w.start, w.end, p)
    if (moveT <= 0.01) return

    const farm = farms[s.farm]
    const sx = farm.x + (farm.x < 320 ? 28 : -28)
    const sy = farm.y + (farm.y < 200 ? 18 : -12)
    const x = sx + (s.tx - sx) * moveT
    const y = sy + (s.ty - sy) * moveT - Math.sin(moveT * Math.PI * 3) * (1 - moveT) * 5
    const scale = 0.84 + 0.16 * moveT
    activeSheep.push({ x, y, dir: s.dir, scale })
  })

  // Sort by y for clean painterly overlap
  activeSheep.sort((a, b) => a.y - b.y)
  activeSheep.forEach(s => drawSheep(ctx, b, s.x, s.y, s.dir, s.scale, hungry))

  // --- Collapse / Hunger Indicator Badge at top center (pure geometric icon, zero text) ---
  if (hungry > 0.05) {
    ctx.save()
    ctx.globalAlpha = hungry
    const bx = 320, by = 52
    oval(bx, by, 24, 24, red, paper, 3)
    // Crossed-out grass blade / exclamation mark (pure geometric)
    paint(`M${bx} ${by - 10}V${by + 3}`, null, paper, 4)
    oval(bx, by + 10, 2.6, 2.6, paper)
    ctx.restore()
  }
}
