import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '顶部左边是看重守约的握手与对勾，右边是没去帮朋友搬家的沙发与缺席叉号，两者之间迸出红金色冲突闪电；随后向下分叉为两条缓解路径：左边在气泡里想象那边人手已经够多，右边拿起电话并搬着纸箱赶去补救，冲突闪电随之缓和。'
export const beats = [[0, 0], [2, .22], [4, .48], [6, .78]]

function drawMovingBox(b, x, y, w, h, alpha = 1, dashed = false) {
  const { box, paint } = b
  if (dashed) {
    box(x, y, w, h, 4, '#fdf4ed', red, 2.2)
    paint(`M${x + w * 0.5} ${y}V${y + h * 0.45}`, null, red, 1.8)
  } else {
    box(x, y, w, h, 4, '#dfb074', ink, 2.2)
    // Packing tape strip down center
    box(x + w * 0.38, y + 1, w * 0.24, h * 0.45, 1.5, '#f4ddb2')
    paint(`M${x + 2} ${y + h * 0.34}H${x + w - 2}`, null, '#b38249', 1.8)
  }
}

function drawMiniPerson(b, x, y, coat, scale = 1) {
  const { oval, paint, at } = b
  at(x, y, () => {
    paint('M-11 18Q-11 2 0 1Q11 2 11 18Z', coat, ink, 2)
    oval(0, -8, 8, 8.5, '#f4c79c', ink, 2)
    paint('M-8 -10Q0 -20 8 -10Q4 -13 0 -13Q-4 -13 -8 -10Z', ink)
  }, 0, scale)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Backdrop
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))
  // Subtle warm editorial desk strip at bottom
  box(0, 356, 640, 44, 0, '#eadcc3')

  // Progression timings
  const conflictIn = ease(.14, .26, p)
  const reliefLeft = ease(.50, .66, p)
  const reliefRight = ease(.58, .74, p)
  const calmProgress = 0.5 * ease(.64, .88, p) + 0.5 * ease(.72, .94, p)
  // Tension peaks in the middle, then clearly eases (still visible at p = 0.78!)
  const tension = conflictIn * (1 - calmProgress * 0.62)
  const jitter = tension > 0.45 ? Math.sin(p * Math.PI * 26) * 2.2 * (tension - 0.45) : 0

  // =========================================================================
  // 1. TOP-LEFT CARD: Promise Kept (Handshake + Teal Check)
  // =========================================================================
  at(34 - jitter, 24, () => {
    box(0, 0, 224, 122, 14, paper, teal, 3)
    box(4, 4, 216, 26, 10, '#e2f2ee')
    // Handshake icon centered
    // Left sleeve (teal) & hand
    paint('M24 56L70 52L76 80L24 88Z', teal, ink, 2.4)
    // Right sleeve (gold) & hand
    paint('M194 56L148 52L142 80L194 88Z', gold, ink, 2.4)
    // Clasped hands in center
    paint('M68 54Q96 42 122 58L146 56L142 82Q114 96 86 84L72 78Z', '#f4c79c', ink, 2.4)
    // Interlocked finger lines
    paint('M94 74L108 82M106 68L120 76M116 62L129 70', null, ink, 2.2)
    // Teal checkmark badge in upper-right corner
    oval(196, 26, 15, 15, teal, ink, 2.2)
    paint('M188 26L194 32L205 20', null, paper, 3.2)
  })

  // =========================================================================
  // 2. TOP-RIGHT CARD: Reality — Stayed on Sofa, Missed Moving (Red Cross)
  // =========================================================================
  at(382 + jitter, 24, () => {
    box(0, 0, 224, 122, 14, paper, red, 3)
    box(4, 4, 216, 26, 10, '#fbece7')
    // Cozy sofa on left half of card
    box(22, 74, 90, 32, 8, '#d9a773', ink, 2.4)
    box(16, 78, 16, 28, 6, '#c7915c', ink, 2.2)
    box(102, 78, 16, 28, 6, '#c7915c', ink, 2.2)
    // Person lounging/sitting on sofa
    oval(64, 54, 12, 13, '#f4c79c', ink, 2.2)
    paint('M52 52Q64 38 76 52Q70 47 64 47Q58 47 52 52Z', ink)
    paint('M48 84Q48 68 64 68Q80 68 82 84Z', '#5c7c77', ink, 2.2)
    // Right half of card: Unattended moving box + dashed absent outline
    ctx.save()
    ctx.setLineDash([4, 3])
    drawMovingBox(b, 144, 62, 44, 40, 1, true)
    ctx.restore()
    // Red X badge in upper-right corner
    oval(196, 26, 15, 15, red, ink, 2.2)
    paint('M189 19L203 33M203 19L189 33', null, paper, 3.2)
  })

  // =========================================================================
  // 3. CENTER CONFLICT ZONE: Gold/Red Lightning + Tension Ripples
  // =========================================================================
  if (conflictIn > 0.01) {
    ctx.save()
    // Outer jagged red tension ripples (fade out more strongly as tension eases)
    const rippleAlpha = Math.max(0, (tension - 0.22) * 1.15)
    if (rippleAlpha > 0.02) {
      ctx.save()
      ctx.globalAlpha = rippleAlpha
      paint('M272 52Q264 85 272 118M368 52Q376 85 368 118', null, red, 3)
      paint('M284 62Q278 85 284 108M356 62Q362 85 356 108', null, gold, 2.6)
      ctx.restore()
    }
    // Central lightning bolt (stays visible at ~0.55 at p=0.78 so static frame shows the conflict!)
    ctx.globalAlpha = Math.max(0.28, tension)
    const boltScale = 0.85 + tension * 0.2
    at(320, 84, () => {
      paint('M8 -42L-24 4H-3L-14 42L24 -6H4Z', gold, red, 3.2)
      paint('M4 -28L-13 0H0L-6 26L14 -4H2Z', '#fff4c2')
    }, 0, boltScale)
    ctx.restore()
  }

  // Soft calming teal aura rising into center once relief paths activate
  if (calmProgress > 0.05) {
    ctx.save()
    ctx.globalAlpha = calmProgress * 0.55
    oval(320, 84, 34 + calmProgress * 12, 34 + calmProgress * 12, null, teal, 2.6)
    ctx.restore()
  }

  // =========================================================================
  // 4. FORK CONNECTORS (Y-branch from center tension to the two relief paths)
  // =========================================================================
  const forkU = ease(.40, .54, p)
  if (forkU > 0.01) {
    ctx.save()
    ctx.globalAlpha = forkU
    // Stem down from conflict
    paint(`M320 140V${140 + 26 * forkU}`, null, ink, 3)
    // Left arm
    const lx = 320 - 155 * forkU
    paint(`M320 166H${lx}`, null, ink, 3)
    if (forkU > 0.7) {
      const dropU = ease(.48, .56, p)
      paint(`M165 166V${166 + 34 * dropU}`, null, ink, 3)
      paint('M158 193L165 202L172 193', null, ink, 3)
    }
    // Right arm
    const rx = 320 + 155 * forkU
    paint(`M320 166H${rx}`, null, ink, 3)
    if (forkU > 0.7) {
      const dropU = ease(.52, .60, p)
      paint(`M475 166V${166 + 34 * dropU}`, null, ink, 3)
      paint('M468 193L475 202L482 193', null, ink, 3)
    }
    ctx.restore()
  }

  // =========================================================================
  // 5. BOTTOM-LEFT PATH: Rationalize (Thought bubble imagining plenty of helpers)
  // =========================================================================
  if (reliefLeft > 0.01) {
    ctx.save()
    ctx.globalAlpha = reliefLeft
    const lift = (1 - reliefLeft) * 14
    at(34, 206 + lift, () => {
      box(0, 0, 262, 166, 14, paper, gold, 3)
      // Seated thinker on bottom-left of card
      drawMiniPerson(b, 44, 128, '#5c7c77', 1.15)
      // Thought bubble trail dots
      oval(70, 108, 4.5, 4.5, '#fff9e6', ink, 2)
      oval(84, 96, 6.5, 6.5, '#fff9e6', ink, 2)
      // Fluffy thought cloud
      paint(
        'M114 26Q134 10 162 20Q192 8 214 26Q244 28 244 56Q248 88 220 96Q200 108 168 100Q138 110 116 96Q90 92 94 64Q90 36 114 26Z',
        '#fff9e6',
        ink,
        2.5
      )
      // Inside thought bubble: 3 helpers carrying a moving box together ("plenty of hands!")
      drawMiniPerson(b, 126, 66, teal, 0.78)
      drawMiniPerson(b, 168, 60, gold, 0.78)
      drawMiniPerson(b, 210, 66, teal, 0.78)
      drawMovingBox(b, 150, 66, 36, 26)

      // Calming exhale / relief wave at bottom-right
      const calmL = ease(.62, .76, p)
      if (calmL > 0.02) {
        ctx.save()
        ctx.globalAlpha *= calmL
        oval(230, 138, 15, 15, '#e2f2ee', teal, 2.4)
        paint('M220 138Q225 132 230 138Q235 144 240 138', null, teal, 2.8)
        ctx.restore()
      }
    })
    ctx.restore()
  }

  // =========================================================================
  // 6. BOTTOM-RIGHT PATH: Action / Repair (Call + Bring Box to Help)
  // =========================================================================
  if (reliefRight > 0.01) {
    ctx.save()
    ctx.globalAlpha = reliefRight
    const lift = (1 - reliefRight) * 14
    at(344, 206 + lift, () => {
      box(0, 0, 262, 166, 14, paper, teal, 3)

      // Left side of card: Telephone handset + outgoing teal signal waves
      at(44, 78, () => {
        // Classic curved telephone handset
        paint('M-16 -24Q-24 -2 0 22Q8 28 18 22L24 12Q18 6 10 10Q0 2 -6 -10Q-2 -18 -8 -24Z', teal, ink, 2.4)
        // Signal arcs
        paint('M10 -20Q22 -18 24 -6', null, teal, 2.6)
        paint('M16 -28Q32 -24 35 -6', null, gold, 2.6)
      })

      // Crisp rightward action arrow
      paint('M86 78H120M112 70L121 78L112 86', null, teal, 3.2)

      // Right side of card: Helper carrying a taped moving box briskly toward friend
      const carryStep = ease(.64, .82, p)
      const hx = 148 + carryStep * 20
      // Person walking with moving box
      at(hx, 88, () => {
        // Legs mid-stride
        paint('M-5 24L-12 46M5 24L14 44', null, ink, 4.2)
        // Torso
        paint('M-13 26Q-13 0 0 -2Q13 0 13 26Z', teal, ink, 2.4)
        // Head
        oval(2, -16, 10, 10.5, '#f4c79c', ink, 2.2)
        paint('M-8 -18Q2 -30 12 -18Q7 -22 2 -22Q-3 -22 -8 -18Z', ink)
        // Arms holding moving box in front
        paint('M6 4L22 10', null, ink, 4)
        drawMovingBox(b, 14, -4, 34, 28)
      })

      // Open doorway / friend's home on far right
      box(222, 46, 26, 84, 3, '#e2f2ee', ink, 2.2)
      paint('M222 130H252', null, ink, 2.4)

      // Calming checkmark badge at bottom-right
      const calmR = ease(.70, .82, p)
      if (calmR > 0.02) {
        ctx.save()
        ctx.globalAlpha *= calmR
        oval(230, 142, 15, 15, teal, ink, 2.2)
        paint('M222 142L228 148L239 136', null, paper, 3.2)
        ctx.restore()
      }
    })
    ctx.restore()
  }
}
