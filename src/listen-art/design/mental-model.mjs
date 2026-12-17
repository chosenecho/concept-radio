import { brushes, ease, ink, teal, red, gold, paper } from './_shared.mjs'

export const alt = '在同一家网上书店搜索同一本旅行指南。在童书专区搜索框里只扫描童书架，结果为空；切回全店首页搜索，扫描全部书架立刻找到那本书。'
export const beats = [[0, 0], [2, .24], [4, .56], [6, .84]]

function drawBook(ctx, b, x, y, w, h, color, isTravel = false) {
  const { box, oval, paint } = b
  box(x, y, w, h, 3, color, ink, 1.8)
  if (isTravel) {
    // Tiny compass/sun emblem on the travel guide cover (zero text!)
    oval(x + w / 2, y + h * 0.38, 6, 6, gold, ink, 1.4)
    paint(`M${x + 6} ${y + h * 0.72}L${x + w / 2} ${y + h * 0.54}L${x + w - 6} ${y + h * 0.72}Z`, paper)
  } else {
    box(x + 4, y + 6, w - 8, 4, 1.5, '#ffffff66')
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))

  // Browser / Online Bookstore Window
  box(38, 22, 564, 356, 16, paper, ink, 3)
  // Top window bar
  box(38, 22, 564, 34, 16, '#e6dbc5')
  box(38, 42, 564, 14, 0, '#e6dbc5')
  paint('M38 56H602', null, ink, 2)
  oval(62, 39, 5, 5, red)
  oval(80, 39, 5, 5, gold)
  oval(98, 39, 5, 5, teal)

  // Mode toggle tabs in top bar: Left = Kids Section (active p < 0.50), Right = Full Store (active p >= 0.50)
  const switchU = ease(.48, .56, p)
  const tabX = 148 + switchU * 114
  box(144, 29, 228, 22, 11, '#d9cdb5')
  box(tabX, 31, 110, 18, 9, switchU > 0.5 ? teal : red)
  // Tiny visual icons inside tabs: Left = 1 small shelf block; Right = 3 shelf blocks (full store!)
  box(191, 36, 16, 8, 2, switchU < 0.5 ? paper : '#6e7e7b')
  for (let i = 0; i < 3; i++) {
    box(296 + i * 11, 36, 8, 8, 1.5, switchU >= 0.5 ? paper : '#6e7e7b')
  }

  // Search bar with the SAME travel-guide mini icon inside!
  box(130, 72, 380, 40, 20, '#fffdf6', ink, 2.4)
  // Magnifying glass
  oval(156, 90, 8, 8, null, ink, 2.4)
  paint('M162 96L169 103', null, ink, 2.8)
  // Same target query badge: travel guide mini book icon
  drawBook(ctx, b, 184, 78, 22, 28, teal, true)
  box(216, 87, 94, 8, 4, '#d9ceb8')

  // Three bookstore shelves below:
  // Shelf 1 (Left): Kids Section (warm pastel/gold books)
  // Shelf 2 (Middle): Travel Section (contains the target teal travel guide!)
  // Shelf 3 (Right): History/General Section
  const shelfY = 140, shelfH = 148, shelfW = 160
  const shelves = [
    { x: 64, color: '#f3d8a3', active: true },
    { x: 240, color: '#cce4e0', active: switchU > 0.5 },
    { x: 416, color: '#e6d8c3', active: switchU > 0.5 },
  ]

  shelves.forEach((s, idx) => {
    const dim = idx > 0 ? (1 - switchU * 0.72) : 0
    ctx.save()
    box(s.x, shelfY, shelfW, shelfH, 10, '#f5ecd9', '#d2c4aa', 2)
    // Wooden shelf plank
    box(s.x + 10, shelfY + 122, shelfW - 20, 8, 3, '#c8b392')

    if (idx === 0) {
      // Kids books (short, colorful, NO travel guide)
      const cols = ['#e89c54', '#d97a6c', '#e6c25b', '#a8b878']
      cols.forEach((c, bi) => {
        drawBook(ctx, b, s.x + 18 + bi * 32, shelfY + 58 + (bi % 2) * 10, 26, 64 - (bi % 2) * 10, c, false)
      })
    } else if (idx === 1) {
      // Travel shelf — holds the target book!
      drawBook(ctx, b, s.x + 18, shelfY + 48, 28, 74, '#799993', false)
      const foundPop = ease(.64, .74, p)
      drawBook(ctx, b, s.x + 56, shelfY + 38 - foundPop * 16, 36, 84, teal, true)
      if (foundPop > 0.05) {
        ctx.save()
        ctx.strokeStyle = gold
        ctx.lineWidth = 3.5
        ctx.globalAlpha = foundPop
        ctx.beginPath()
        ctx.roundRect(s.x + 51, shelfY + 33 - foundPop * 16, 46, 94, 7)
        ctx.stroke()
        ctx.restore()
      }
      drawBook(ctx, b, s.x + 102, shelfY + 52, 28, 70, '#8ba6a0', false)
    } else {
      // General shelf
      const cols = ['#7f9995', '#a68c74', '#6d8a84', '#b89f82']
      cols.forEach((c, bi) => {
        drawBook(ctx, b, s.x + 18 + bi * 32, shelfY + 46 + (bi % 2) * 8, 26, 76 - (bi % 2) * 8, c, false)
      })
    }

    // Veil over unsearched shelves in Kids-only mode!
    if (dim > 0.05) {
      ctx.fillStyle = `rgba(245, 236, 217, ${dim * 0.78})`
      ctx.beginPath()
      ctx.roundRect(s.x, shelfY, shelfW, shelfH, 10)
      ctx.fill()
    }
    ctx.restore()
  })

  // Phase 1 (0.12..0.38): Scan beam ONLY sweeps Shelf 1 (Kids section), leaving Shelves 2 & 3 untouched -> Empty result!
  if (p >= .12 && p < .48) {
    const scan1 = ease(.12, .32, p)
    const beamX = 72 + scan1 * (shelfW - 20)
    if (p < .34) {
      ctx.save()
      ctx.fillStyle = 'rgba(192, 75, 43, 0.22)'
      ctx.fillRect(beamX - 8, shelfY + 4, 16, shelfH - 8)
      paint(`M${beamX} ${shelfY + 4}V${shelfY + shelfH - 4}`, null, red, 3)
      ctx.restore()
    }
    // Red scope border around Shelf 1 ONLY
    ctx.save()
    ctx.strokeStyle = red
    ctx.lineWidth = 3
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.roundRect(62, shelfY - 2, shelfW + 4, shelfH + 4, 12)
    ctx.stroke()
    ctx.restore()

    // Empty result box below
    const emptyA = ease(.32, .40, p) * (1 - ease(.44, .48, p))
    if (emptyA > 0.01) {
      ctx.save()
      ctx.globalAlpha = emptyA
      box(264, 304, 112, 54, 10, '#fdf2ee', red, 2.4)
      // Dashed empty book outline + X
      ctx.setLineDash([4, 3])
      box(296, 312, 26, 38, 3, null, red, 2)
      ctx.setLineDash([])
      paint('M334 323L350 339M350 323L334 339', null, red, 3.2)
      ctx.restore()
    }
  }

  // Phase 2 (0.56..1.0): Full-store scope border covers ALL 3 shelves; scan sweeps across and finds the Travel Guide!
  if (p >= .54) {
    const scopeA = ease(.54, .60, p)
    ctx.save()
    ctx.globalAlpha = scopeA
    ctx.strokeStyle = teal
    ctx.lineWidth = 3
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.roundRect(60, shelfY - 4, 520, shelfH + 8, 12)
    ctx.stroke()
    ctx.restore()

    if (p >= .56 && p < .72) {
      const scan2 = ease(.56, .70, p)
      const beamX = 72 + scan2 * 490
      ctx.save()
      ctx.fillStyle = 'rgba(50, 135, 124, 0.22)'
      ctx.fillRect(beamX - 8, shelfY + 4, 16, shelfH - 8)
      paint(`M${beamX} ${shelfY + 4}V${shelfY + shelfH - 4}`, null, teal, 3)
      ctx.restore()
    }

    // Found result box below — fully opaque by p=0.74 so p=0.78 static frame is 100% crisp
    const foundA = ease(.67, .74, p)
    if (foundA > 0.01) {
      ctx.save()
      ctx.globalAlpha = foundA
      box(264, 304, 112, 54, 10, '#eaf7f4', teal, 2.4)
      drawBook(ctx, b, 286, 312, 26, 38, teal, true)
      paint('M328 332L337 341L354 321', null, teal, 3.6)
      ctx.restore()
    }
  }
}
