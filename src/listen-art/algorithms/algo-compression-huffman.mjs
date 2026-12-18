import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

import { still } from '../design/_sample-static.mjs'
export const drawStill = ctx => still(ctx, 'compression')

export const alt = '上方是一串出现频率悬殊的十颗彩珠，包含七颗常见青珠、两颗次常见金珠和一颗罕见红珠；中间等长编码每颗珠子都占两格，总长二十格；下方哈夫曼压缩编码让常见青珠只占一格、金珠占两格、红珠占三格，总长缩减到十四格，右侧空出的六格表示省下的六位。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop & desk
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Main warm-paper stage card
  box(28, 20, 584, 302, 16, paper, '#cbbca0', 2.4)

  // 10 symbols: 7 common teal ('T'), 2 medium gold ('G'), 1 rare red ('R')
  const seq = ['T', 'T', 'G', 'T', 'T', 'T', 'R', 'T', 'G', 'T']
  const colorOf = (s) => (s === 'T' ? teal : s === 'G' ? gold : red)
  const huffUnits = (s) => (s === 'T' ? 1 : 2)

  const unitW = 24 // Exact same unit ruler for both bars!
  const fixedW = 2 * unitW // 48px per bead -> 10 * 48 = 480px total (x: 80..560)
  const barX = 80
  const beadY = 66
  const fixedY = 144
  const huffY = 236
  const barH = 38

  const fixedU = ease(0.06, 0.24, p)
  const compU = ease(0.26, 0.64, p)
  const saveU = ease(0.60, 0.76, p)

  // ================= TOP ROW: 10 COLORFUL BEADS ON STRING =================
  paint(`M${barX + 24} ${beadY}H${barX + 9 * fixedW + 24}`, null, '#b6a88e', 2.6)
  seq.forEach((sym, i) => {
    const bx = barX + i * fixedW + fixedW / 2
    const fill = colorOf(sym)
    oval(bx, beadY, 15, 15, fill, ink, 2.4)
    oval(bx - 4, beadY - 4, 3.6, 2.8, '#ffffff78')
    // Subtle vertical drop guide from bead to fixed-length bar
    if (fixedU > 0.05) {
      ctx.save()
      ctx.globalAlpha = fixedU * 0.4
      ctx.setLineDash([3, 4])
      paint(`M${bx} ${beadY + 18}V${fixedY - 4}`, null, '#8b9994', 1.6)
      ctx.setLineDash([])
      ctx.restore()
    }
  })

  // ================= MIDDLE ROW: FIXED-LENGTH EQUAL-WIDTH CODE BAR (20 UNITS) =================
  // Outer track frame (exact 20-unit = 480px ruler)
  box(barX - 4, fixedY - 4, 20 * unitW + 8, barH + 8, 10, '#f1e9d6', '#cbbca0', 1.8)
  if (fixedU > 0.02) {
    seq.forEach((sym, i) => {
      const sx = barX + i * fixedW
      const dropY = beadY + (fixedY - beadY) * fixedU
      ctx.save()
      ctx.globalAlpha = fixedU
      box(sx + 1, dropY, fixedW - 2, barH, 6, colorOf(sym), ink, 2)
      // Center unit tick showing each equal block costs 2 units
      paint(`M${sx + unitW} ${dropY + 7}V${dropY + barH - 7}`, null, '#fffae977', 1.6)
      ctx.restore()
    })
  }

  // ================= BOTTOM ROW: HUFFMAN VARIABLE-LENGTH CODE BAR (13 UNITS) =================
  // Same 20-unit outer reference track so the saved 7 units are unmistakably visible!
  box(barX - 4, huffY - 4, 20 * unitW + 8, barH + 8, 10, '#f1e9d6', '#cbbca0', 1.8)
  // Unit ruler ticks inside the empty right side of the reference track
  for (let u = 1; u < 20; u++) {
    const tx = barX + u * unitW
    paint(`M${tx} ${huffY + 4}V${huffY + barH - 4}`, null, '#ddd1b8', 1.2)
  }

  // Compute cumulative Huffman positions (total = 7*1 + 2*2 + 1*2 = 13 units = 312px)
  let huffCursor = barX
  const huffRects = seq.map((sym) => {
    const w = huffUnits(sym) * unitW
    const r = { x: huffCursor, w, sym }
    huffCursor += w
    return r
  })

  // Draw tapered flow ribbons from fixed-length blocks -> compressed Huffman blocks
  if (compU > 0.05) {
    seq.forEach((sym, i) => {
      const fx1 = barX + i * fixedW + 2
      const fx2 = barX + (i + 1) * fixedW - 2
      const hr = huffRects[i]
      const hx1 = hr.x + 1
      const hx2 = hr.x + hr.w - 1
      const midY = (fixedY + barH + huffY) / 2
      ctx.save()
      ctx.globalAlpha = compU * 0.22
      paint(
        `M${fx1} ${fixedY + barH}C${fx1} ${midY} ${hx1} ${midY} ${hx1} ${huffY}L${hx2} ${huffY}C${hx2} ${midY} ${fx2} ${midY} ${fx2} ${fixedY + barH}Z`,
        colorOf(sym)
      )
      ctx.restore()
    })
  }

  // Draw compressed Huffman blocks animating from fixed-length positions/widths into compact form
  if (compU > 0.02) {
    seq.forEach((sym, i) => {
      const fx = barX + i * fixedW
      const hr = huffRects[i]
      const curX = fx + (hr.x - fx) * compU
      const curW = fixedW + (hr.w - fixedW) * compU
      const curY = fixedY + (huffY - fixedY) * compU

      ctx.save()
      ctx.globalAlpha = Math.min(1, compU * 1.4)
      box(curX + 1, curY, Math.max(10, curW - 2), barH, 6, colorOf(sym), ink, 2)
      // Unit ticks inside 2-unit gold and red bars
      const units = huffUnits(sym)
      for (let u = 1; u < units; u++) {
        const tx = curX + (curW / units) * u
        paint(`M${tx.toFixed(1)} ${curY + 7}V${curY + barH - 7}`, null, '#fffae988', 1.6)
      }
      ctx.restore()
    })
  }

  // ================= SAVED SPACE HIGHLIGHT (x = 392..560, 7 UNITS = 168PX SAVED!) =================
  const huffEnd = huffCursor // 392
  const fixedEnd = barX + 20 * unitW // 560
  if (saveU > 0.02) {
    ctx.save()
    ctx.globalAlpha = saveU
    // Dashed vertical comparison drops from both bar endpoints
    ctx.setLineDash([4, 4])
    paint(`M${fixedEnd} ${fixedY + barH + 4}V${huffY + barH + 14}`, null, ink, 1.8)
    paint(`M${huffEnd} ${huffY - 10}V${huffY + barH + 14}`, null, teal, 2)
    ctx.setLineDash([])

    // Highlighted saved-space zone inside the bottom reference track
    box(huffEnd + 3, huffY + 2, fixedEnd - huffEnd - 6, barH - 4, 6, '#32877c20', teal, 2)
    // Leftward compression arrow inside the saved zone
    const ay = huffY + barH / 2
    paint(`M${fixedEnd - 16} ${ay}H${huffEnd + 16}`, null, teal, 3)
    paint(`M${huffEnd + 26} ${ay - 7}L${huffEnd + 15} ${ay}L${huffEnd + 26} ${ay + 7}`, null, teal, 3)
    ctx.restore()
  }

  // ================= DESK: VISUAL CODEBOOK LEGEND (ZERO TEXT) =================
  // [Teal bead] -> [1-unit]   |   [Gold bead] -> [2-unit]   |   [Red bead] -> [2-unit]
  const legY = 368
  box(74, 349, 492, 38, 19, paper, ink, 2.2)

  // Teal: 1 unit
  oval(108, legY, 10, 10, teal, ink, 2)
  paint('M124 368H142M137 364L143 368L137 372', null, ink, 2)
  box(150, 358, unitW, 20, 5, teal, ink, 2)

  // Gold: 2 units
  oval(246, legY, 10, 10, gold, ink, 2)
  paint('M262 368H280M275 364L281 368L275 372', null, ink, 2)
  box(288, 358, 2 * unitW, 20, 5, gold, ink, 2)
  paint(`M${288 + unitW} 361V375`, null, '#fffae988', 1.6)

  // Red: 2 units
  oval(412, legY, 10, 10, red, ink, 2)
  paint('M428 368H446M441 364L447 368L441 372', null, ink, 2)
  box(454, 358, 2 * unitW, 20, 5, red, ink, 2)
  paint(`M${454 + unitW} 361V375`, null, '#fffae988', 1.6)
}
