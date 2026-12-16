import { brushes, ease, ink, teal, gold, red, paper, skin } from './_shared.mjs'

export const alt = '观众打着哈欠想起身，看到电影票根又坐下。最后人走了，撕过的票根仍留在座位上。'
export const beats = [[0, 0], [1, .1], [2, .21], [3, .36], [4, .57], [5, .71], [6, .78]]

export function draw(ctx, p) {
  const { fill, box, line, oval, at, gradient } = brushes(ctx)
  const { sin, cos, PI, sqrt, hypot } = Math
  box(gradient(0, 0, 380, 280, '#446a6b', '#192f39'), 0, 0, 640, 400)
  fill('#fff6cc18', 'M640 15L0 38V297L640 56Z')

  // The screening continues whether the seat is occupied or not.
  const screen = new Path2D('M-3 28L272 56V227L-3 259Z')
  line('#10272e', 21, screen)
  fill(gradient(0, 25, 0, 190, '#79bfce', '#fff4c5'), screen)
  ctx.save()
  ctx.clip(screen)
  oval('#ffcb54', 186, 125, 28)
  at(187 - 55 * p, 84, 0, () => fill(paper, 'M-56 13Q-45 -1 -29 4C-21 -17 17 -21 23 4Q45 0 51 13Z'))
  fill('#709d8a', 'M0 163L84 129L164 168L235 130L284 164V196H0')
  box('#428d93', -4, 158, 290, 106)
  line('#fddca0', 4, 'M176 166H207M156 176H192M168 188H213M153 200H184')
  at(44 + p * 109, 193 + sin(10 * PI * p) * 2, .04 * sin(10 * PI * p), () => {
    fill(paper, 'M-33 -8L2 -87V-8Z M9 -64L39 -10H9Z')
    line(ink, 4, 'M4 -86V-3')
    fill(red, 'M5 -84L-19 -79L5 -74Z')
    fill('#714332', 'M-40 -3H42L28 12H-27Z')
    line(paper, 3, 'M-74 13H32M-46 20H-18')
  })
  ctx.restore()
  line('#f6e4b888', 3, screen)
  for (let i = -1; i < 7; i++) {
    box('#442337', i * 106, 254 - 5 * i, 101, 162, 22)
    box('#763338', i * 106 + 4, 258 - 5 * i, 88, 133, 22)
    box('#9a423e', i * 106 + 8, 263 - 5 * i, 81, 21, 12)
  }
  box('#162630', 0, 332, 640, 68)
  box('#682430', 476, 130, 149, 287, 58)
  box('#bc4031', 459, 127, 131, 275, 48)
  box('#ee7044', 462, 127, 108, 205, 41)
  box('#c8442a', 460, 133, 107, 206, 41)
  box('#e25b39', 325, 354, 227, 84, 22)

  const yawn = ease(p, .21, .275) - ease(p, .315, .37)
  const doubt = ease(p, .36, .44) - ease(p, .485, .57)
  const leave = ease(p, .78, .853)
  const rise = .47 * doubt + leave
  const look = ease(p, .4, .48) - ease(p, .62, .72)
  const lay = ease(p, .624, .734)
  const release = ease(p, .734, .8)
  const walk = ease(p, .842, 1)
  const phase = walk * 4.5 * PI
  const hipX = 433 - 89 * rise - walk * 447
  const hipY = 340 - 83 * rise - 6 * sin(phase) ** 2
  const lean = -(.4 - .14 * doubt) * sin(PI * rise) - .15 * leave + .15 * yawn
  const shoulderX = hipX + 105 * sin(lean)
  const shoulderY = hipY - 105 * cos(lean)
  for (const s of [-1, 1]) {
    const kneeX = hipX - (108 + s * 13) * (1 - rise) + 55 * s * sin(phase)
    const kneeY = hipY + 84 * rise + 5 * s
    const trouser = s === 1 ? '#263b42' : '#172c35'
    line(trouser, 63, 'M' + hipX + ' ' + hipY + 'L' + kneeX + ' ' + kneeY + 'l' + (-22 - 36 * s * sin(phase)) + ' 116')
  }
  at(hipX, hipY, lean, () => {
    fill(teal, 'M-61 -4L-49 -92Q-44 -129 -15 -131H17Q48 -126 51 -92L61 0Q0 11 -61 -4Z')
    line('#63b3a0', 6, 'M-56 -13Q-18 -4 57 -12')
    line('#db7b4f', 37, 'M0 -125V-149')
    line(gold, 13, 'M-28 -132Q-8 -108 20 -131')
    at(-8, -175, .13 + .32 * yawn - .52 * look - .15 * leave, () => {
      oval('#132932', 7, -2, 67, 66)
      fill(skin, 'M51 -23Q29 -75 -51 -39L-57 -3L-70 10Q-70 16 -56 17Q-54 56 -20 56H15Q51 52 51 -23')
      fill('#132932', 'M-66 -32Q-43 -37 -54 -61Q47 -88 66 -18L48 25L19 20L10 -14Q-8 -5 -37 -23Q-44 -13 -61 -14Z')
      oval(skin, 29, 17, 16, 17)
      line('#d88051', 4, 'M22 16Q27 5 35 11')
      oval('#f28b60', -7, 19, 14, 8)
      line(ink, 5, 'M-45 -12Q-35 -9 -24 -15')
      if (yawn > .28) line(ink, 5, 'M-43 5Q-34 -3 -25 5')
      else {
        oval(ink, -36, 4 + look * 3, 6, 5 + 4 * (look + leave))
        if (!leave && !look) line(ink, 4, 'M-45 0H-24')
      }
      if (leave > .66) line('#a14e32', 4, 'M-49 28Q-38 37 -26 25')
      else {
        oval('#843527', -40, 32, 10 + 3 * yawn, 3 + 13 * yawn)
        if (yawn > .5) oval('#ef825b', -39, 39, 8 * yawn, 5 * yawn)
      }
    })
  })

  // Leave the torn ticket on the near armrest, still visible after standing up.
  box('#692831', 382, 350, 233, 75, 25)
  box('#df5840', 369, 341, 245, 41, 19)
  box('#f1794a', 382, 342, 217, 9, 5)
  const ticketX = 294 - 36 * look - 65 * doubt + 182 * lay
  const ticketY = 286 - 74 * look + 60 * lay
  const turn = -.1 + .23 * look + .1 * lay
  at(ticketX, ticketY, turn, () => {
    const ticket = 'M-75 -39H73L65 -26L74 -15L65 0L72 15L65 27L74 39H-75V12A12 12 0 0 0 -75 -12Z'
    fill('#ffcf56', ticket)
    line('#844733', 4, ticket)
    line('#b86629', 3, 'M-58 -29H49M-58 29H49M31 -24V-17M31 -9V-2M31 6V13M31 19V24')
    fill(red, 'M-13 -24L-5 -8L14 -7L0 6L4 24L-13 15L-30 24L-26 6L-40 -7L-21 -8Z')
  })

  const wx = (ticketX + 53) * (1 - release) + release * (shoulderX + 14 + 76 * sin(phase))
  const wy = (ticketY + 18) * (1 - release) + release * (shoulderY + 159 - 21 * sin(phase) ** 2)
  const dx = wx - shoulderX, dy = wy - shoulderY
  const h = sqrt(Math.max(0, 88 ** 2 - (dx * dx + dy * dy) / 4)) / hypot(dx, dy)
  const ex = shoulderX + dx / 2 + h * dy, ey = shoulderY + dy / 2 - h * dx
  line(skin, 32, 'M' + ex + ' ' + ey + 'L' + wx + ' ' + wy)
  line('#227365', 54, 'M' + (shoulderX + 4) + ' ' + shoulderY + 'L' + ex + ' ' + ey)
  line('#45a38d', 43, 'M' + shoulderX + ' ' + shoulderY + 'L' + (ex - 3) + ' ' + (ey - 4))
  at(wx, wy, -release * 1.37, () => {
    oval(skin, 0, 0, 25, 19)
    line(skin, 13, 'M-3 -13L-19 -19')
    line('#d87c50', 2, 'M-21 0L-11 2M-18 8L-9 10')
  })
  for (const x of [-85, 107]) {
    box('#522130', x, 306, 160, 169, 44)
    box('#963132', x, 309, 143, 151, 40)
    line('#df6447', 6, 'M' + (x + 16) + ' 335q4 -17 26 -17h62')
  }
}
