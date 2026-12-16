import { brushes, cream, ease, gold, ink, red, skin, teal } from './_shared.mjs'

export const alt = '看房人先想象安静的夜晚，听到左邻说睡得好就点头，却摆手忽略右邻说的车声。'
export const beats = [[0, 0], [2, .12], [3, .25], [4, .34], [5, .54], [6, .81]]

export function draw(ctx, p) {
  const { at, fill, line, oval, box, grad } = brushes(ctx)
  const agree = ease(p, .34, .415)
  const protest = ease(p, .545, .612)
  const reject = ease(p, .673, .777)
  const look = -ease(p, .255, .318) + 2 * ease(p, .508, .564) - 2 * reject
  const smile = ease(p, .408, .464) - ease(p, .54, .601) + reject
  const nod = Math.sin(Math.PI * 2 * ease(p, .412, .515))
  box(grad(0, 0, 0, 400, '#9bbbbb', '#f6d7a8'), 0, 0, 640, 400)
  fill('#fff4cb77', 'M-5 90Q10 73 39 80Q61 48 98 72Q123 69 135 90Z M473 73Q490 60 516 62Q547 27 583 58Q605 54 642 73Z')
  box('#d39b69', 0, 166, 640, 234)
  box('#e8bf8f', 0, 176, 640, 224)
  box('#ac6244', 0, 146, 640, 23)
  box('#d78354', 0, 146, 640, 12)
  for (const x of [7, 191, 416, 600]) {
    box('#dba979', x, 189, 34, 10, 3)
    box('#dba979', x + 12, 205, 34, 10, 3)
  }

  // Two equally placed neighbours. Neither report is marked right or wrong.
  for (const side of [-1, 1]) {
    const x = 320 + 209 * side
    const left = side === -1
    const speech = left ? agree : protest
    const hair = left ? '#6b3a28' : ink
    const face = left ? skin : '#e4966b'
    at(x, 283, 0, () => {
      box('#b17852', -85, -83, 170, 158, 11)
      box(cream, -80, -80, 160, 154, 8)
      box('#476963', -70, -70, 140, 132, 3)
      fill('#74a28e', 'M-70 -70H-32Q-42 -8 -70 12ZM70 -70H32Q42 -8 70 12Z')
      box(left ? teal : red, -54, 19, 108, 50, [41, 41, 0, 0])
      oval(cream, 0, 26, 16, 10)
      if (left) oval(hair, -28, -46, 16)
      oval(hair, 0, -13, 45, 45)
      oval(face, -37, -4, 9)
      oval(face, 37, -4, 9)
      oval(face, 0, -7, 39, 38)
      fill(hair, 'M-40 -6Q-44 -51 -6 -51Q34 -56 40 -9Q25 -11 16 -31Q-4 -15 -24 -19L-21 -24Z')
      for (const s of [-1, 1]) {
        const u = 15 * s - 5 * side
        oval(ink, u, -7, 3.4, Math.cos(24 * p + side) > .988 ? 1 : 5)
        oval('#bf553974', s * 23, 6, 8, 5)
        if (!left && protest > .2) line(ink, 3, 'M' + u + ' -21l' + (-8 * s) + ' -3')
      }
      if (speech > .13 && speech < .99) oval('#763628', -3 * side, 11, 6, 7)
      else line('#763628', 3.5, 'M' + (-10 - 3 * side) + ' 11q10 ' + (left ? 8 : -7 * speech) + ' 20 0')
      box('#ad704e', -96, 67, 192, 18, 4)
      box(cream, -96, 57, 192, 16, 4)
      for (const s of [-1, 1]) box(face, 38 * s - 12, 50, 24, 17, 9)
    })
  }

  function moon() {
    fill(gold, 'M13 -43A44 44 0 1 0 42 15Q-13 18 13 -43')
    line('#773d26', 4, 'M-27 7q7 8 14 0')
    oval('#e77a36', -23, 19, 7, 4)
    fill('#ffe28b', 'M35 -47L40 -34L53 -30L40 -25L35 -12L30 -25L17 -30L30 -34Z')
  }
  function car() {
    box(red, -62, -5, 101, 35, 12)
    fill(red, 'M-56 0L-45 -23Q-42 -29 -34 -29H-7Q4 -29 20 0')
    fill('#acdee0', 'M-44 -5L-36 -21H-9L7 -5Z')
    box(gold, 23, 4, 14, 10, 4)
    for (const x of [-40, 17]) {
      oval(ink, x, 30, 13)
      oval(cream, x, 30, 6)
    }
    line(red, 7, 'M39 -8L53 -19M46 7H64M25 -19L30 -33')
  }
  for (const side of [-1, 1]) {
    const amount = side < 0 ? agree : protest
    if (!amount) continue
    const dismiss = side > 0 ? reject : 0
    at(320 + side * 209, 91 + dismiss * 47, 0, () => {
      ctx.globalAlpha *= 1 - .59 * dismiss
      oval('#39554844', 0, 6, 98, 68)
      fill(cream, 'M-36 47L-4 103L12 51Z')
      oval(cream, 0, 0, 98, 68)
      if (side < 0) moon()
      else car()
    }, amount * (1 - .4 * dismiss))
  }

  // The matching crescent is in the buyer's thought before either neighbour speaks.
  const headX = 320 + 17 * look
  const headY = 258 + 9 * nod
  box(teal, 192, 318, 256, 156, 80)
  fill('#26665a', 'M199 400Q219 312 304 323L350 339Q266 328 232 400')
  oval('#ffde9a', 320, 334, 51, 27)
  oval('#dc8556', 320, 320, 41, 31)
  at(headX, headY, .086 * look, () => {
    oval(ink, 0, -15, 94, 95)
    oval(skin, -80, 3, 18)
    oval(skin, 80, 3, 18)
    oval(skin, 0, 0, 83, 79)
    fill(ink, 'M-84 11Q-99 -93 -8 -97Q74 -101 86 4L64 -5L50 -43Q20 -23 -21 -32L-8 -42Q-28 -28 -60 -29L-70 8Z')
    fill(ink, 'M-60 -70Q-93 -115 -49 -104Q-24 -94 1 -102L32 -81Z')
    at(look * 21, 2 + nod * 4, 0, () => {
      for (const s of [-1, 1]) {
        const u = s * 31
        oval('#ef8765', 44 * s, 20, 15, 9)
        if (smile > .68) line(ink, 6, 'M' + (u - 11) + ' 4q11 -17 22 0')
        else oval(ink, u, 0, 7, Math.cos(22 * p + .4) > .987 ? 2 : 11)
        line(ink, 5, 'M' + (u - 9) + ' -20q10 -4 19 ' + (protest - reject) * s * 9)
      }
      line('#813829', 6, 'M-17 31q17 ' + (21 * smile - 9 * (protest - reject)) + ' 34 0')
    })
  })
  at(320, 68, 0, () => {
    oval(cream, 29, 92, 8)
    oval(cream, 14, 70, 12)
    oval(cream, 0, -4, 68, 55)
    oval(cream, -49, 9, 34)
    oval(cream, 49, 9, 34)
    oval(cream, 0, 26, 54, 29)
    moon()
  })
  const stop = ease(p, .625, .715)
  if (stop) {
    const wave = Math.sin(62 * p) * (1 - ease(p, .795, .89))
    at(424 + 5 * wave, 475 - 176 * stop, .08 + .22 * wave, () => {
      line('#246d62', 51, 'M-6 133L0 53')
      const fingers = [[-21, -48], [-7, -57], [7, -53], [21, -38]]
      line('#c26340', 41, 'M0 59V7')
      box('#c26340', -31, -14, 62, 59, 23)
      for (const [u, v] of fingers) line('#c26340', 19, 'M' + u + ' 2V' + v)
      line('#c26340', 24, 'M-16 22L-42 -7')
      line(skin, 35, 'M0 59V7')
      box(skin, -28, -11, 56, 53, 21)
      for (const [u, v] of fingers) {
        line(skin, 13, 'M' + u + ' 2V' + v)
      }
      line(skin, 18, 'M-16 22L-42 -7')
      line('#e38b60', 3, 'M-24 7Q-16 10 -15 25')
    })
  }
}
