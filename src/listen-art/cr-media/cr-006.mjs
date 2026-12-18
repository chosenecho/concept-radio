import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧真实业主卡片里青方与红方各占四人（4比4均衡）；右侧业主群手机里前四条青色发言接连刷屏，红方输入框里打好的红色草稿被逐格删空，左侧红方居民随之闭嘴沉默但内心红点仍在，底部桌面对照显示真实分布4比4而公开声量4比0。'
export const beats = [[0, 0], [2, .24], [4, .52], [6, .78]]

function drawResident(ctx, b, x, y, opts) {
  const { oval, paint, box } = b
  const { coat, isRed, silentU = 0, speakWave = 0 } = opts

  // Thought / true-stance badge above head (NEVER changes color — proves true 4:4 split!)
  oval(x, y - 34, 8.5, 8.5, paper, ink, 1.8)
  oval(x, y - 34, 4.5, 4.5, isRed ? red : teal)

  // Shoulders / torso
  paint(`M${x - 16} ${y + 24}Q${x - 15} ${y + 3} ${x} ${y + 2}Q${x + 15} ${y + 3} ${x + 16} ${y + 24}Z`, coat, ink, 2.2)

  // Head
  oval(x, y - 10, 11.5, 12, '#f5cea4', ink, 2.2)
  // Hair cap
  paint(`M${x - 11.5} ${y - 12}Q${x} ${y - 27} ${x + 11.5} ${y - 12}Q${x + 5} ${y - 18} ${x} ${y - 17}Q${x - 5} ${y - 18} ${x - 11.5} ${y - 12}Z`, ink)

  // Eyes (shift slightly right when observing the phone)
  const lookX = isRed ? silentU * 2.2 : 1.5
  oval(x - 4 + lookX, y - 10, 1.5, 1.5, ink)
  oval(x + 4 + lookX, y - 10, 1.5, 1.5, ink)

  // Mouth: speaking open oval vs silent flat sealed line
  if (!isRed) {
    const openR = 2.6 + speakWave * 1.1
    oval(x + 1, y - 3.5, 3.2, openR, ink)
  } else {
    if (silentU < 0.45) {
      const openR = 2.2 * (1 - silentU * 2)
      oval(x + 1, y - 3.5, 2.8, Math.max(0.8, openR), ink)
    } else {
      paint(`M${x - 4} ${y - 3.5}H${x + 5}`, null, ink, 2.2)
    }
    // Small muted lock/silence bar tucked below chin when silenced
    if (silentU > 0.65) {
      const barA = Math.min(1, (silentU - 0.65) / 0.35)
      ctx.save()
      ctx.globalAlpha *= barA
      box(x - 10, y + 10, 20, 4, 2, '#d5c7b2')
      ctx.restore()
    }
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop + desk surface
  box(0, 0, 640, 338, 0, grad(0, 0, 0, 338, '#ddeae2', '#f2efe0'))
  box(0, 338, 640, 62, 0, '#eadcc3')
  paint('M0 338H640', null, '#d2bf9f', 2)

  // =========================================================================
  // LEFT CARD: TRUE PRIVATE OPINIONS (Fixed 4 Teal vs 4 Red)
  // =========================================================================
  const lx = 26, ly = 24, lw = 264, lh = 296
  oval(lx + lw / 2, ly + lh + 12, 118, 8, '#8c76582a')
  box(lx, ly, lw, lh, 16, paper, ink, 2.8)

  // Subtle divider between top row (4 teal) and bottom row (4 red)
  box(lx + 14, ly + 14, lw - 28, 126, 10, '#eaf4f0', '#b8d7ce', 1.5)
  box(lx + 14, ly + 154, lw - 28, 128, 10, '#f9ede7', '#e1bfb2', 1.5)

  const colXs = [lx + 46, lx + 104, lx + 162, lx + 220]
  const speakPulse = p < 0.72 ? 0.5 + 0.5 * Math.sin(p * Math.PI * 10) : 0.7

  // Top row: 4 Teal residents actively voicing
  for (let i = 0; i < 4; i++) {
    const wave = ease(0.06 + i * 0.06, 0.16 + i * 0.06, p)
    drawResident(ctx, b, colXs[i], ly + 96, {
      coat: teal,
      isRed: false,
      silentU: 0,
      speakWave: wave * speakPulse,
    })
    // Active teal voice arc above shoulder
    if (wave > 0.05) {
      ctx.save()
      ctx.globalAlpha = wave
      paint(`M${colXs[i] + 15} ${ly + 80}Q${colXs[i] + 22} ${ly + 86} ${colXs[i] + 15} ${ly + 92}`, null, teal, 2.2)
      ctx.restore()
    }
  }

  // Bottom row: 4 Red residents observing & falling silent one by one
  for (let i = 0; i < 4; i++) {
    const silentU = ease(0.28 + i * 0.08, 0.44 + i * 0.08, p)
    drawResident(ctx, b, colXs[i], ly + 238, {
      coat: silentU > 0.5 ? '#c77c67' : red,
      isRed: true,
      silentU,
      speakWave: 0,
    })
  }

  // =========================================================================
  // CENTER BRIDGE: TEAL MESSAGES STREAM IN; RED DRAFT RETRACTS
  // =========================================================================
  // Teal voice stream (top bridge)
  const streamU = ease(0.10, 0.36, p)
  if (streamU > 0.01) {
    ctx.save()
    ctx.globalAlpha = streamU
    paint('M296 104H346', null, teal, 3.6)
    paint('M338 96L348 104L338 112', null, teal, 3.6)
    // Small flying teal bubble dots
    for (let i = 0; i < 2; i++) {
      const bx = 304 + ((p * 2.2 + i * 0.5) % 1) * 32
      if (p < 0.74) {
        oval(bx, 88, 5, 5, teal, ink, 1.4)
      }
    }
    if (p >= 0.74) {
      oval(314, 88, 5.5, 5.5, teal, ink, 1.4)
      oval(332, 88, 5.5, 5.5, teal, ink, 1.4)
    }
    ctx.restore()
  }

  // Red hesitation & retraction (bottom bridge)
  const redOut = ease(0.18, 0.34, p)
  const redBack = ease(0.40, 0.58, p)
  const redReach = redOut * (1 - redBack)
  if (redReach > 0.02) {
    const rx = 298 + redReach * 44
    ctx.save()
    ctx.globalAlpha = Math.min(1, redReach * 1.4)
    paint(`M298 250H${rx}`, null, red, 3)
    oval(rx, 250, 6, 6, red, ink, 1.6)
    ctx.restore()
  }
  // Retraction return arrow once silenced (solid at p=0.78)
  const retreatA = ease(0.52, 0.66, p)
  if (retreatA > 0.01) {
    ctx.save()
    ctx.globalAlpha = retreatA
    paint('M346 250H300', null, red, 3)
    paint('M309 242L299 250L309 258', null, red, 3)
    // Small stop slash at phone border
    paint('M348 240V260', null, red, 2.8)
    ctx.restore()
  }

  // =========================================================================
  // RIGHT: GROUP CHAT SMARTPHONE (Public Feed Appears 100% Teal)
  // =========================================================================
  const px = 358, py = 24, pw = 252, ph = 296
  oval(px + pw / 2, py + ph + 12, 114, 8, '#8c76582a')
  // Phone outer chassis
  box(px, py, pw, ph, 22, ink, ink, 2)
  // Phone inner screen
  box(px + 10, py + 12, pw - 20, ph - 24, 14, paper, '#3b5954', 1.6)

  // Chat header bar
  box(px + 10, py + 12, pw - 20, 34, 10, '#d8e9e3')
  paint(`M${px + 10} ${py + 46}H${px + pw - 10}`, null, '#b4cec6', 1.6)
  // Group avatar dots in header
  oval(px + 30, py + 29, 7, 7, teal, ink, 1.6)
  oval(px + 44, py + 29, 7, 7, gold, ink, 1.6)
  oval(px + 58, py + 29, 7, 7, '#d98972', ink, 1.6)
  box(px + 78, py + 24, 72, 10, 5, '#6d9189')

  // 4 Teal chat bubbles stacking sequentially
  const bubbleY0 = py + 58
  const bubbleGap = 42
  const bubbleWidths = [144, 162, 136, 156]
  for (let i = 0; i < 4; i++) {
    const bu = ease(0.10 + i * 0.08, 0.22 + i * 0.08, p)
    if (bu > 0.01) {
      const by = bubbleY0 + i * bubbleGap + (1 - bu) * 10
      const isRightSide = i % 2 === 1
      const bw = bubbleWidths[i]
      const bx = isRightSide ? px + pw - 22 - bw : px + 22
      ctx.save()
      ctx.globalAlpha = bu
      // Sender mini dot
      if (!isRightSide) {
        oval(bx + 10, by + 15, 8, 8, teal, ink, 1.6)
        box(bx + 24, by, bw - 24, 30, 10, teal, ink, 2)
        box(bx + 36, by + 9, bw - 54, 5, 2.5, paper)
        box(bx + 36, by + 18, (bw - 54) * 0.65, 4, 2, '#b9e3db')
      } else {
        box(bx, by, bw - 24, 30, 10, '#2a756b', ink, 2)
        box(bx + 12, by + 9, bw - 52, 5, 2.5, paper)
        box(bx + 12, by + 18, (bw - 52) * 0.72, 4, 2, '#b9e3db')
        oval(bx + bw - 10, by + 15, 8, 8, '#2a756b', ink, 1.6)
      }
      ctx.restore()
    }
  }

  // Bottom input bar inside phone (Red draft typed, then deleted!)
  const inX = px + 20, inY = py + ph - 52, inW = pw - 40, inH = 30
  box(inX, inY, inW, inH, 15, '#f2ecdc', ink, 2)

  // Typing phase (p = 0.22..0.40) then backspacing phase (p = 0.42..0.60)
  const typeU = ease(0.22, 0.40, p)
  const eraseU = ease(0.42, 0.60, p)
  const draftFrac = Math.max(0, typeU - eraseU)

  if (draftFrac > 0.02) {
    const dw = draftFrac * 126
    box(inX + 12, inY + 9, dw, 12, 6, red)
    // Blinking cursor line at end of draft
    paint(`M${inX + 16 + dw} ${inY + 7}V${inY + 23}`, null, ink, 2)
  } else {
    // Empty quiet cursor when deleted
    const cursorX = inX + 14
    paint(`M${cursorX} ${inY + 8}V${inY + 22}`, null, '#9daea8', 1.8)
  }

  // Send button (turns muted gray once draft is deleted)
  const canSend = draftFrac > 0.15
  oval(inX + inW - 16, inY + 15, 10, 10, canSend ? red : '#c9c4b5', ink, 1.6)
  paint(`M${inX + inW - 20} ${inY + 15}H${inX + inW - 12}M${inX + inW - 15} ${inY + 11}L${inX + inW - 11} ${inY + 15}L${inX + inW - 15} ${inY + 19}`, null, paper, 1.8)

  // Active backspace flash indicator while deleting (p = 0.42..0.60)
  if (p > 0.42 && p < 0.62) {
    const delA = Math.sin(((p - 0.42) / 0.20) * Math.PI)
    ctx.save()
    ctx.globalAlpha = delA
    box(inX + inW - 58, inY - 20, 26, 16, 4, red, ink, 1.6)
    paint(`M${inX + inW - 49} ${inY - 15}L${inX + inW - 41} ${inY - 9}M${inX + inW - 41} ${inY - 15}L${inX + inW - 49} ${inY - 9}`, null, paper, 2)
    ctx.restore()
  }

  // =========================================================================
  // BOTTOM DESK COMPARISON METERS (Same Scale: True 4:4 vs Public 4:0)
  // =========================================================================
  // Left meter (under true residents): 4 Teal + 4 Red equal blocks
  box(lx + 18, 352, 228, 34, 10, paper, ink, 2.2)
  for (let i = 0; i < 4; i++) {
    box(lx + 30 + i * 24, 360, 18, 18, 4, teal, ink, 1.6)
    box(lx + 136 + i * 24, 360, 18, 18, 4, red, ink, 1.6)
  }
  paint(`M${lx + 130} 358V380`, null, '#b8a88d', 1.8)

  // Right meter (under public phone): 4 Teal + 4 Hollow/Silenced slots
  box(px + 12, 352, 228, 34, 10, paper, ink, 2.2)
  const meterReveal = ease(0.30, 0.64, p)
  for (let i = 0; i < 4; i++) {
    const slotOn = ease(0.12 + i * 0.08, 0.22 + i * 0.08, p)
    box(px + 24 + i * 24, 360, 18, 18, 4, slotOn > 0.4 ? teal : '#e3ddd0', ink, 1.6)
    // Empty muted dashed/hollow slots on right side showing 0 public red voices
    ctx.save()
    ctx.setLineDash([3, 3])
    box(px + 130 + i * 24, 360, 18, 18, 4, meterReveal > 0.5 ? '#f2ece0' : '#f4d9d0', '#b59d93', 1.5)
    ctx.restore()
  }
  paint(`M${px + 124} 358V380`, null, '#b8a88d', 1.8)
}
