import { brushes, cream, ease, gold, ink, red, skin, teal } from './_shared.mjs'

export const alt = '家人的视频图标依次亮起。原来空着的手机屏幕上，先出现爸妈，又接入了奶奶。'
export const beats = [[0, 0], [2, .12], [3, .24], [4, .38], [5, .53], [6, .59]]

export function draw(ctx, p) {
  const { at, fill, line, oval, box, grad } = brushes(ctx)
  const joined = [ease(p, .27, .35), ease(p, .595, .645)]
  const calls = [ease(p, .39, .5), ease(p, .682, .775)]
  const shift = ease(p, .664, .753)
  const blink = id => Math.cos(2 * Math.PI * (p * 3 + .17 * id)) > .99
  box(grad(0, 0, 640, 390, '#f4d39c', '#fff4d7', '#f5dfbb'), 0, 0, 640, 400)
  fill('#fffbea70', 'M0 0H103L476 400H363Z M147 0H218L593 400H520Z')

  function camera(x, y, r, color) {
    at(x, y, 0, () => {
      oval(color, 0, 0, 29)
      box(cream, -17, -10, 23, 20, 5)
      fill(cream, 'M7 -4L17 -11V11L7 4Z')
    }, r)
  }

  function person(id, x, y, scale, connected) {
    const grandma = id === 2
    const hair = grandma ? '#e4e1d1' : id === 1 ? '#723c2a' : ink
    const shirt = [teal, red, '#91517a', gold][id]
    const tone = id === 0 ? '#e59a68' : skin
    const nod = Math.sin(Math.PI * p * 9 + id) * connected
    at(x, y, 0, () => {
      if (id === 1) oval(hair, 0, -1, 46, 47)
      box(shirt, -49, 33, 98, 83, [34, 34, 4, 4])
      oval(cream, 0, 34, 17, 11)
      oval('#df895d', 0, 32, 13, 9)
      at(0, 2 * nod, .065 * nod, () => {
        if (grandma) oval(hair, 14, -40, 19)
        oval(hair, 0, -7, 42, 41)
        oval(tone, -35, 5, 9)
        oval(tone, 35, 5, 9)
        oval(tone, 0, 0, 37, 36)
        fill(hair, 'M-38 1Q-40 -42 -3 -43Q38 -47 38 1Q29 -5 23 -23Q7 -9 -16 -11L-9 -17Q-30 -8 -38 1')
        if (id === 0) fill(hair, 'M-31 -24Q-40 -37 -31 -46Q-20 -39 2 -46L24 -29Z')
        for (const s of [-1, 1]) {
          const u = 15 * s
          if (grandma || id === 0) {
            oval(ink, u, 3, 13)
            oval('#ffcd96', u, 3, 10)
            line(ink, 3, 'M-4 2H4')
          }
          if (blink(id)) line(ink, 3, 'M' + (u - 4) + ' 4q4 -4 8 0')
          else oval(ink, u, 3, 3, 4.5)
          oval('#ed8666', 23 * s, 15, 7, 4)
          if (id === 1) oval(gold, 39 * s, 14, 5)
        }
        line('#803824', 3, 'M-8 19q8 ' + (1 + 9 * connected) + ' 16 0')
      })
    }, scale)
  }

  // Use the same portraits on both ends of the call.
  function family(i, t) {
    if (i === 0) {
      person(0, -42, -1, .94, t)
      person(1, 42, 0, .94, t)
    } else person(2, 0, 3, 1.13, t)
  }
  function viewport(x, y, w, h, r, bg, draw) {
    box(bg, x - w / 2, y - h / 2, w, h, r)
    ctx.save()
    ctx.clip()
    at(x, y, 0, draw)
    ctx.restore()
  }

  for (let i = 0; i < 2; i++) {
    const y = 105 + i * 193
    const a = joined[i], call = calls[i]
    const path = 'M422 ' + y + 'H284'
    ctx.setLineDash([5, 14])
    line('#c8b18c', 6, path)
    ctx.setLineDash([])
    if (a) {
      const u = ease(p, i ? .636 : .34, i ? .695 : .415)
      line(teal, 8, 'M422 ' + y + 'h-' + (138 * u))
      oval(teal, 422 - 138 * u, y, 11)
      oval(cream, 422 - 138 * u, y, 5)
    }
    oval('#92663336', 504, y + 6, 107, 86)
    viewport(504, y, 213, 170, 83, cream, () => {
      viewport(0, 0, 199, 156, 77, i ? '#95c9b3' : '#ffcf77', () => family(i, call))
    })
    camera(391, y, 1.17, '#998f7a')
    if (a) {
      const pulse = Math.sin(a * Math.PI)
      camera(391, y, 1.17 + pulse * .32, '#128568')
      at(391, y, 0, () => {
        ctx.globalAlpha *= pulse
        line('#16896b', 6, 'M0 -50V-62M-36 -36L-45 -45M-50 0H-62M-36 36L-45 45M0 50V62')
      })
    }
  }

  box('#9067373d', 55, 19, 255, 373, 42)
  box('#427365', 46, 15, 254, 372, 42)
  box(ink, 46, 10, 254, 372, 42)
  box('#d9eadc', 58, 22, 230, 348, 31)
  if (calls[0] < 1) {
    ctx.save()
    ctx.globalAlpha *= 1 - calls[0]
    const ring = (p * 12) % 1
    at(173, 193, 0, () => {
      ctx.globalAlpha *= (1 - ring) * (1 - joined[0])
      oval('#8fc2aa', 0, 0, 74 + 29 * ring)
    })
    oval('#b5d4c4', 173, 193, 74)
    oval('#f7fae7', 173, 174, 26)
    box('#f7fae7', 127, 207, 92, 34, [33, 33, 12, 12])
    camera(218, 237, .97, '#128568')
    ctx.restore()
  }
  const h = 308 - 151 * shift
  if (calls[0]) {
    viewport(173, 45 + h / 2, 218, h, 24, '#ffd585', () => {
      at(0, -10 + shift * 11, 0, () => {
        family(0, calls[0])
        box(teal, -88, 73, 92, 105)
        box(red, -4, 73, 92, 105)
      }, 1.25)
      ctx.globalAlpha *= 1 - calls[0]
      box('#d9eadc', -109, -h / 2, 218, h)
    })
  }
  if (calls[1]) {
    viewport(173, 280, 218, 143, 24, '#95c9b3', () => {
      at(0, 8, 0, () => family(1, calls[1]), 1.09)
      ctx.globalAlpha *= 1 - calls[1]
      box('#d9eadc', -109, -72, 218, 144)
    })
  }
  box(ink, 138, 28, 70, 10, 5)
  oval('#8cb7a0', 194, 33, 3)
  viewport(100, 321, 62, 70, 14, '#8eb5aa', () => person(3, 0, -4, .64, calls[0]))
  box(red, 137, 322, 72, 38, 22)
  fill(cream, 'M152 344Q150 331 173 331Q196 331 194 344L182 346L180 339H166L164 346Z')
}
