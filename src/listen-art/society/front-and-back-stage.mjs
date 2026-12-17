import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两幅同款教室对照。左图家长未到，门关着、三把椅子空着，青衣主讲老师与红衣同事放松倾身对稿试讲；右图门开后家长依次坐满前排，同事退场，同一位青衣老师站直回到低讲台中央面向家长发出整齐青色声波。'
export const beats = [[0, 0], [2, .22], [4, .48], [6, .78]]

function drawRoomShell(b, doorOpen, spotlightAlpha, warmAlpha, ctx) {
  const { box, oval, paint } = b
  // Room wall background
  box(0, 0, 270, 336, 14, '#f5f0e2')
  // Ambient mood wash (warm backstage vs crisp teal frontstage)
  if (warmAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha *= warmAlpha
    box(0, 0, 270, 232, 14, gold)
    ctx.restore()
  }
  if (spotlightAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha *= spotlightAlpha
    paint('M56 0H184L236 232H18Z', teal)
    ctx.restore()
  }

  // Stage floor (identical y = 232 in both rooms)
  box(0, 232, 270, 104, 0, '#eadcc3')
  // Clip bottom rounded corners cleanly via outer border later; add subtle floor line
  paint('M2 232H268', null, ink, 2.4)
  paint('M4 264H266M4 298H266', null, '#d6c3a3', 1.4)

  // Identical Blackboard (proves SAME classroom!)
  box(18, 16, 184, 92, 7, '#b98e5d', ink, 2.4)
  box(25, 23, 170, 78, 4, '#2b544c', ink, 1.8)
  // Purely graphical chalk sketch (zero text/numbers)
  paint('M42 84H96M42 84V44', null, '#dfeee7', 2.2)
  box(50, 68, 10, 16, 1.5, '#9fd0c4')
  box(66, 58, 10, 26, 1.5, gold)
  box(82, 48, 10, 36, 1.5, '#9fd0c4')
  for (let i = 0; i < 3; i++) {
    const by = 48 + i * 14
    oval(116, by, 3, 3, gold)
    paint(`M126 ${by}H${178 - i * 10}`, null, '#dfeee7', 2.4)
  }
  // Chalk tray + eraser
  box(14, 105, 192, 8, 3, '#9f7649', ink, 2)
  box(164, 100, 20, 5, 1.5, red, ink, 1.2)

  // Identical Door on right wall
  box(214, 28, 42, 204, 3, '#8d6840', ink, 2.4)
  box(218, 32, 34, 200, 2, '#fff5d6')
  if (doorOpen > 0.02) {
    ctx.save()
    ctx.globalAlpha *= doorOpen * 0.45
    paint('M218 232H252L214 266H168Z', '#ffefb8')
    ctx.restore()
  }
  const leafW = Math.max(8, 34 * (1 - doorOpen * 0.78))
  box(218, 32, leafW, 200, 2, '#c79b68', ink, 2)
  if (leafW > 14) {
    oval(218 + leafW - 6, 134, 3.2, 3.2, gold, ink, 1.4)
  }
}

function drawTeacher(ctx, b, x, y, opts) {
  const { box, oval, paint, at } = b
  const { coat, lean = 0, facing = 0, armRaise = 0, clipboard = false, alpha = 1 } = opts
  if (alpha <= 0.01) return
  ctx.save()
  ctx.globalAlpha *= alpha
  at(x, y, () => {
    // Lower legs standing firmly on floor (y + 56 = 232 when y = 176)
    box(-11, 20, 9, 36, 4, '#3b5250', ink, 2)
    box(2, 20, 9, 36, 4, '#3b5250', ink, 2)
    // Torso pivoting naturally from waist (y = 20)
    at(0, 20, () => {
      // Full visible upper body / coat (sits ABOVE the low podium!)
      paint('M-20 4Q-21 -34 0 -36Q21 -34 20 4L16 14H-16Z', coat, ink, 2.6)
      // Distinct white collar + lapel so teacher identity is unmistakable
      paint('M-8 -35L0 -20L8 -35', paper, ink, 2)

      const dir = facing === 0 ? 1 : facing
      const gx = dir * 18
      const gy = -24
      // Gesturing arm
      paint(
        `M${gx} ${gy}Q${gx + dir * (13 + armRaise * 6)} ${gy + 6 - armRaise * 14} ${gx + dir * (21 + armRaise * 5)} ${gy - 4 - armRaise * 18}`,
        null,
        ink,
        5
      )
      paint(
        `M${gx} ${gy}Q${gx + dir * (13 + armRaise * 6)} ${gy + 6 - armRaise * 14} ${gx + dir * (21 + armRaise * 5)} ${gy - 4 - armRaise * 18}`,
        null,
        coat,
        2.4
      )
      oval(gx + dir * (22 + armRaise * 5), gy - 5 - armRaise * 18, 4.8, 4.8, '#f4c79c', ink, 1.8)

      // Second arm (clipboard in backstage, or poised forward/resting on low podium in frontstage)
      if (clipboard) {
        paint(`M${-dir * 18} -24Q${-dir * 22} -6 ${-dir * 8} -4`, null, ink, 4.6)
        paint(`M${-dir * 18} -24Q${-dir * 22} -6 ${-dir * 8} -4`, null, coat, 2.2)
        box(-dir * 11 - 7, -14, 14, 18, 2.5, paper, ink, 1.8)
        paint(`M${-dir * 11 - 3} -8H${-dir * 11 + 3}M${-dir * 11 - 3} -3H${-dir * 11 + 2}`, null, '#8fa39e', 1.6)
      } else if (facing === 0) {
        // Upright formal frontstage: left arm cleanly poised on/near podium
        paint('M-18 -24Q-24 -6 -14 4', null, ink, 4.8)
        paint('M-18 -24Q-24 -6 -14 4', null, coat, 2.2)
        oval(-13, 5, 4.6, 4.6, '#f4c79c', ink, 1.8)
      } else {
        paint(`M${-dir * 18} -24Q${-dir * 22} -6 ${-dir * 14} 6`, null, ink, 4.6)
        paint(`M${-dir * 18} -24Q${-dir * 22} -6 ${-dir * 14} 6`, null, coat, 2.2)
      }

      // Head & hair
      oval(facing * 2, -50, 14.5, 15.5, '#f4c79c', ink, 2.4)
      paint(
        `M${-14.5 + facing * 2} -52Q${facing * 2} -72 ${14.5 + facing * 2} -52Q${7 + facing * 2} -60 ${facing * 2} -59Q${-7 + facing * 2} -60 ${-14.5 + facing * 2} -52Z`,
        ink
      )
    }, lean)
  })
  ctx.restore()
}

function drawLowPodium(b, x, hasNotes) {
  const { box, paint } = b
  // Waist-high low podium (y = 196..234): leaves teacher's ENTIRE teal upper torso & collar visible!
  box(x - 28, 200, 56, 34, 4, '#c79b68', ink, 2.4)
  box(x - 34, 193, 68, 9, 3, '#a87d4b', ink, 2.2)
  if (hasNotes) {
    paint(`M${x - 14} 193L${x - 9} 186H${x + 9}L${x + 14} 193Z`, paper, ink, 1.8)
  }
}

function drawChair(b, x, y) {
  const { box, paint } = b
  paint(`M${x - 20} ${y + 34}V${y + 52}M${x + 20} ${y + 34}V${y + 52}`, null, ink, 2.8)
  box(x - 26, y, 52, 36, 8, '#d6b68a', ink, 2.4)
  // Cutout slot makes empty chairs unmistakable
  box(x - 16, y + 9, 32, 10, 3.5, '#eadcc3', '#a6855a', 1.6)
}

function drawSeatedParent(ctx, b, x, y, enterU, tint) {
  if (enterU <= 0.01) return
  const { paint, oval } = b
  const dx = (1 - enterU) * 76
  const dy = (1 - enterU) * -10 + Math.sin(enterU * Math.PI) * -5
  ctx.save()
  ctx.globalAlpha *= Math.min(1, enterU * 1.45)
  paint(
    `M${x + dx - 26} ${y + dy + 38}Q${x + dx - 24} ${y + dy + 4} ${x + dx} ${y + dy + 2}Q${x + dx + 24} ${y + dy + 4} ${x + dx + 26} ${y + dy + 38}Z`,
    tint,
    ink,
    2.4
  )
  oval(x + dx, y + dy - 12, 13, 14, ink)
  paint(`M${x + dx - 8} ${y + dy - 19}Q${x + dx} ${y + dy - 24} ${x + dx + 8} ${y + dy - 19}`, null, '#4c756f', 1.8)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Outer warm-paper editorial backdrop
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))
  box(0, 364, 640, 36, 0, '#eadcc3')

  const chairXs = [54, 135, 216]
  const chairY = 276

  // =========================================================================
  // LEFT PANEL: BACKSTAGE (Same classroom, closed door, empty chairs, 2 teachers rehearsing)
  // =========================================================================
  at(22, 26, () => {
    ctx.save()
    // Clip cleanly inside rounded panel
    ctx.beginPath()
    ctx.roundRect(0, 0, 270, 336, 14)
    ctx.clip()

    drawRoomShell(b, 0, 0, 0.14, ctx)

    // Relaxed rehearsal gesture (active during p < 0.44, calm steady hold thereafter so p=0.78 stays crisp)
    const chatWave = p < .44 ? Math.sin(p * Math.PI * 10) : 0.35

    // Teal Main Teacher leaning casually toward colleague with clipboard
    drawTeacher(ctx, b, 78, 176, {
      coat: teal,
      lean: 0.16,
      facing: 1,
      armRaise: 0.3 + 0.22 * Math.max(0, chatWave),
      clipboard: true,
      alpha: 1,
    })

    // Red Colleague Teacher leaning in to coach/rehearse
    drawTeacher(ctx, b, 156, 176, {
      coat: red,
      lean: -0.16,
      facing: -1,
      armRaise: 0.3 + 0.22 * Math.max(0, -chatWave),
      clipboard: false,
      alpha: 1,
    })

    // Warm chat bubble + mutual tip arrow between the two teachers
    const chatIn = ease(.06, .16, p)
    if (chatIn > 0.01) {
      ctx.save()
      ctx.globalAlpha *= chatIn
      const dotPulse = p < .44 ? Math.sin(p * Math.PI * 12) : 0.4
      box(95, 114, 42, 22, 11, '#fff6df', red, 2)
      oval(107, 125, 2.8, 2.8, dotPulse > 0 ? red : gold)
      oval(116, 125, 2.8, 2.8, gold)
      oval(125, 125, 2.8, 2.8, dotPulse <= 0 ? red : gold)
      paint('M94 142Q116 134 138 142', null, red, 2.2)
      paint('M133 138L139 142L134 146', null, red, 2.2)
      ctx.restore()
    }

    // Identical low podium (same x = 112 in both rooms!)
    drawLowPodium(b, 112, false)

    // 3 EMPTY foreground chairs (unmistakably unoccupied!)
    chairXs.forEach((cx) => drawChair(b, cx, chairY))

    ctx.restore()
    // Crisp panel border (warm terracotta/red accent for Backstage)
    box(0, 0, 270, 336, 14, null, red, 3.2)
  })

  // =========================================================================
  // CENTER TRANSITION ARROW (Connects Left Backstage -> Right Frontstage)
  // =========================================================================
  const arrowU = ease(.36, .48, p)
  if (arrowU > 0.01) {
    ctx.save()
    ctx.globalAlpha = arrowU
    const ax = 298 + arrowU * 40
    paint(`M298 194H${ax}`, null, ink, 4)
    paint(`M${ax - 10} 184L${ax + 2} 194L${ax - 10} 204`, null, ink, 4)
    ctx.restore()
  }

  // =========================================================================
  // RIGHT PANEL: FRONTSTAGE (Same classroom, door opens, parents sit, SAME teal teacher upright!)
  // =========================================================================
  const rightActive = ease(.38, .50, p)
  const rightAlpha = 0.22 + 0.78 * rightActive

  at(348, 26, () => {
    ctx.save()
    ctx.globalAlpha *= rightAlpha
    ctx.beginPath()
    ctx.roundRect(0, 0, 270, 336, 14)
    ctx.clip()

    const doorOpen = ease(.44, .54, p) * (1 - ease(.68, .76, p))
    const spotAlpha = 0.14 * ease(.56, .68, p)
    drawRoomShell(b, doorOpen, spotAlpha, 0.14 * (1 - ease(.46, .60, p)), ctx)

    // Colleague steps out rightward as door opens
    const colExit = ease(.46, .60, p)
    drawTeacher(ctx, b, 156 + colExit * 95, 176, {
      coat: red,
      lean: -0.14 * (1 - colExit),
      facing: -1,
      armRaise: 0.15 * (1 - colExit),
      clipboard: false,
      alpha: 1 - ease(.52, .62, p),
    })

    // SAME Teal Main Teacher straightens up (lean -> 0) and centers behind low podium (x: 78 -> 112)
    const straighten = ease(.48, .64, p)
    const speakU = ease(.66, .76, p)
    drawTeacher(ctx, b, 78 + straighten * 34, 176, {
      coat: teal,
      lean: (1 - straighten) * 0.16,
      facing: straighten > 0.55 ? 0 : 1,
      armRaise: 0.36 * speakU,
      clipboard: straighten < 0.5,
      alpha: 1,
    })

    // Identical low podium (x = 112): teacher's entire teal torso + white collar clearly visible above it!
    drawLowPodium(b, 112, straighten > 0.45)

    // Orderly teal formal sound waves radiating forward from the upright teacher toward the seated parents
    if (speakU > 0.01) {
      ctx.save()
      const baseA = ctx.globalAlpha
      const wavePhase = (p - .66) * 3.0
      for (let i = 0; i < 3; i++) {
        const r = 18 + i * 13
        const wa = speakU * (0.88 - i * 0.16) * (0.8 + 0.2 * Math.sin(wavePhase * Math.PI * 2 - i * 1.1))
        ctx.globalAlpha = baseA * Math.max(0.35 * speakU, wa)
        paint(
          `M${112 - r * 0.82} ${178 + r * 0.48}Q112 ${192 + r * 0.85} ${112 + r * 0.82} ${178 + r * 0.48}`,
          null,
          teal,
          3.2 - i * 0.45
        )
      }
      ctx.restore()
    }

    // 3 Parents glide in from doorway and sit in the 3 foreground chairs
    const tints = ['#32877c', '#286c64', '#3d7d74']
    chairXs.forEach((cx, i) => {
      const tStart = .48 + i * .05
      const enterU = ease(tStart, tStart + .11, p)
      drawSeatedParent(ctx, b, cx, chairY - 10, enterU, tints[i])
    })
    // Chair backs in front of seated parents
    chairXs.forEach((cx) => drawChair(b, cx, chairY))

    ctx.restore()
    // Crisp panel border (teal accent for Frontstage)
    ctx.save()
    ctx.globalAlpha *= rightAlpha
    box(0, 0, 270, 336, 14, null, teal, 3.2)
    ctx.restore()
  })
}
