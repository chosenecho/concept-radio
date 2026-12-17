import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '桌面上的密闭玻璃箱中间插着金色隔板，左侧整齐排着十六颗红热粒子、右侧空白；金色隔板向上抽走后，红热粒子迅速向整只箱子自发扩散，最终均匀散满左右两侧且不再自动聚回左半边。'
export const beats = [[0, 0], [2, .24], [4, .52], [6, .78]]

// 16 deterministic dispersed targets strictly inside inner tank walls [116..524, 102..282]
const TARGETS = [
  { x: 132, y: 118 }, { x: 204, y: 108 }, { x: 274, y: 132 }, { x: 356, y: 112 },
  { x: 432, y: 126 }, { x: 506, y: 114 }, { x: 158, y: 178 }, { x: 242, y: 194 },
  { x: 324, y: 176 }, { x: 404, y: 198 }, { x: 486, y: 174 }, { x: 128, y: 262 },
  { x: 214, y: 268 }, { x: 298, y: 254 }, { x: 392, y: 266 }, { x: 498, y: 258 },
]

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Tank geometry (rests solidly on tabletop y=326)
  const tx = 88
  const ty = 78
  const tw = 464
  const th = 228
  const midX = tx + tw / 2 // 320
  const inL = tx + 10
  const inR = tx + tw - 10
  const inT = ty + 10
  const inB = ty + th - 10

  // Contact shadow & heavy tabletop base under glass tank
  oval(midX, 328, 244, 11, '#8c765833')
  box(tx - 10, ty + th, tw + 20, 18, 6, '#5c5347', ink, 2.6)
  box(tx - 2, ty + th - 4, tw + 4, 8, 3, '#8c7e6c', ink, 2)

  // Glass tank interior fill (warm pale tint on left before mixing, clear pale glass on right)
  const lift = ease(0.20, 0.36, p)
  const spread = ease(0.28, 0.72, p)

  box(tx, ty, tw, th, 10, '#f7f5ea', null)
  // Subtle warm tint showing heat concentration spreading from left half to whole tank
  ctx.save()
  ctx.globalAlpha = 0.24 * (1 - spread * 0.65)
  box(inL, inT, (midX - inL) + (inR - midX) * spread, inB - inT, 6, '#efae39')
  ctx.restore()

  // Subtle center slot guide marks on tank floor & ceiling
  paint(`M${midX} ${inT}V${inT + 8}M${midX} ${inB - 8}V${inB}`, null, '#b8a990', 2.4)

  // 16 red thermal particles: neat 4x4 grid on left -> uniform disordered gas across full tank
  const r = 9.5
  for (let i = 0; i < 16; i++) {
    const col = i % 4
    const row = Math.floor(i / 4)
    const sx = 136 + col * 48
    const sy = 126 + row * 44
    const tg = TARGETS[i]

    // Deterministic gentle thermal jiggle (small when ordered, lively when spreading, steady after)
    const jx = Math.sin(p * Math.PI * 10 + i * 2.17) * (2.2 + spread * 3.2)
    const jy = Math.cos(p * Math.PI * 8 + i * 1.63) * (2.2 + spread * 3.2)

    // Smooth curved drift arc during expansion
    const arcLift = Math.sin(spread * Math.PI) * ((i % 2 === 0 ? -1 : 1) * 14)
    const rawX = sx + (tg.x - sx) * spread + jx
    const rawY = sy + (tg.y - sy) * spread + arcLift + jy

    // Strict clamping inside inner glass walls (never penetrates glass or divider while closed)
    const maxAllowedX = lift < 0.35 ? midX - r - 6 : inR - r - 3
    const px = Math.max(inL + r + 3, Math.min(maxAllowedX, rawX))
    const py = Math.max(inT + r + 3, Math.min(inB - r - 3, rawY))

    // Subtle motion wake only during active spreading (cleanly gone by p=0.72)
    if (spread > 0.05 && spread < 0.70) {
      const wakeA = Math.sin(((spread - 0.05) / 0.65) * Math.PI) * 0.38
      const prevS = Math.max(0, spread - 0.08)
      const wx = Math.max(inL + r + 3, Math.min(inR - r - 3, sx + (tg.x - sx) * prevS))
      const wy = Math.max(inT + r + 3, Math.min(inB - r - 3, sy + (tg.y - sy) * prevS))
      ctx.save()
      ctx.globalAlpha = wakeA
      paint(`M${wx.toFixed(1)} ${wy.toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}`, null, red, 3)
      ctx.restore()
    }

    // Crisp red hot particle with warm specular dot
    oval(px, py, r, r, grad(px - r, py - r, px + r, py + r, '#e26a48', red), ink, 2.2)
    oval(px - 3, py - 3, 2.6, 2.6, '#fff0d6cc')
  }

  // Removable golden brass divider plate (slides smoothly upward into top slot housing)
  const plateTop = ty - 2 - lift * 42
  const plateBot = inB - lift * (inB - ty + 4)
  if (plateBot > plateTop + 4) {
    box(midX - 5, plateTop, 10, plateBot - plateTop, 3, gold, ink, 2.4)
  }
  // Top brass pull-handle ring (always stays inside y >= 14)
  const handleY = Math.max(16, plateTop - 16)
  oval(midX, handleY, 13, 9, null, ink, 3)
  oval(midX, handleY, 13, 9, null, gold, 1.6)
  paint(`M${midX} ${handleY + 9}V${plateTop + 2}`, null, ink, 3)

  // Upward pull cue arrow next to handle during lift
  const pullCueA = ease(0.18, 0.24, p) * (1 - ease(0.36, 0.44, p))
  if (pullCueA > 0.01) {
    ctx.save()
    ctx.globalAlpha = pullCueA
    paint(`M${midX + 26} 62V30M${midX + 19} 38L${midX + 26} 29L${midX + 33} 38`, null, gold, 3.2)
    ctx.restore()
  }

  // Sealed glass tank outer rim & specular highlights
  box(tx, ty, tw, th, 10, null, ink, 3.2)
  paint(`M${tx + 14} ${ty + 22}V${ty + 96}`, null, '#ffffffb0', 4.5)
  paint(`M${tx + tw - 14} ${ty + 18}V${ty + 68}`, null, '#ffffff80', 3.5)
  // Top slot collar around divider
  box(midX - 18, ty - 6, 36, 10, 4, '#8c7e6c', ink, 2.2)

  // ================= TABLETOP BOTTOM: IRREVERSIBILITY & DISORDER METER =================
  // Left iconic state: neat 2x2 red cluster
  box(116, 344, 40, 38, 8, paper, ink, 2)
  for (let r0 = 0; r0 < 2; r0++) {
    for (let c0 = 0; c0 < 2; c0++) {
      oval(128 + c0 * 14, 356 + r0 * 14, 4.2, 4.2, red, ink, 1.2)
    }
  }

  // Forward arrow (spontaneous) + crossed-out return arrow (irreversible)
  const arrowA = ease(0.42, 0.56, p)
  if (arrowA > 0.01) {
    ctx.save()
    ctx.globalAlpha = arrowA
    // Top forward teal arrow: ->
    paint('M168 355H224M216 349L225 355L216 361', null, teal, 3)
    // Bottom backward dashed arrow with red X: <-X
    ctx.save()
    ctx.setLineDash([4, 4])
    paint('M224 373H168', null, '#9e8f78', 2.2)
    ctx.restore()
    paint('M176 368L167 373L176 378', null, '#9e8f78', 2.2)
    // Red X over return arrow
    paint('M190 366L204 380M204 366L190 380', null, red, 3)
    ctx.restore()
  }

  // Right iconic state: spread-out 4 dots
  box(236, 344, 56, 38, 8, paper, ink, 2)
  oval(248, 355, 3.8, 3.8, red, ink, 1.2)
  oval(276, 353, 3.8, 3.8, red, ink, 1.2)
  oval(256, 372, 3.8, 3.8, red, ink, 1.2)
  oval(282, 370, 3.8, 3.8, red, ink, 1.2)

  // Entropy gauge bar on lower-right tabletop (fills smoothly from low to high)
  const gx = 336
  const gy = 351
  const gw = 188
  const gh = 24
  box(gx, gy, gw, gh, 12, paper, ink, 2.4)
  const entFill = 0.14 + spread * 0.80
  box(gx + 4, gy + 4, (gw - 8) * entFill, gh - 8, 8, grad(gx, gy, gx + gw, gy, teal, gold, red))
  // 4 subtle gauge tick marks
  for (let i = 1; i <= 3; i++) {
    const mx = gx + (gw * i) / 4
    paint(`M${mx} ${gy + 3}V${gy + gh - 3}`, null, '#203f3b44', 1.6)
  }
}
