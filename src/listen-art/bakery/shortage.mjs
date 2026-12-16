import { tools, ink, paper, rust, ease } from './_shared.mjs'
export const alt = '最后一个面包被买走了。视线移到货架旁，才发现还有一位拿着钱却买不到面包的顾客。'
export const beats = [[0, 0], [2, .15], [3, .28], [4, .58], [5, .9]]

export function draw(c, p) {
  const { at, box, oval, path, loaf } = tools(c)
  const reach = ease(p, .24, .33), lift = ease(p, .33, .41), leave = ease(p, .41, .56), pan = ease(p, .58, .81)
  const ask = ease(p, .74, .87), sad = ease(p, .83, .93)
  box('#fae0b9', 0, 0, 640, 400)
  c.translate(-258 * pan, 0)
  box('#e7bf90', 0, 76, 920, 14)
  box('#40746b', 68, 79, 498, 269, 24)
  box('#22544f', 85, 100, 464, 185, 14)
  for (let i = 0; i < 13; i++) {
    const color = i % 2 ? paper : '#d66340'
    box(color, i * 76, 0, 76, 46)
    oval(color, i * 76 + 38, 42, 38, 29)
  }
  path('M109 110H170L98 224V131Z M190 110H215L99 276V247Z', '#ffffff10')
  box('#cb9260', 0, 309, 905, 94)
  box('#f6cb89', 0, 308, 905, 12)
  box('#925533', 108, 248, 420, 35, 12)
  box('#e9ac5c', 108, 245, 420, 20, 9)
  oval('#e5ae69', 317, 279, 35, 30)
  oval(paper, 317, 279, 30)
  c.fillStyle = ink
  c.font = 'bold 31px sans-serif'
  c.textAlign = 'center'
  c.fillText('¥5', 317, 290)
  const x = 317 - 485 * leave, y = 209 - 49 * lift + 23 * leave
  at(x, y, .88, -.12 * lift, loaf)
  // Outstretched hand carries away the last loaf, out of view to the left.
  at(x - 390 * (1 - reach) - 46, y + 42, 1, -.08, () => {
    path('M-331 13L-50 7L-43 53L-330 88Z', '#5faaa0')
    box(paper, -65, 3, 25, 58, 5)
    path('M-40 8L-13 -15Q-1 -24 4 -13L-3 -2H98Q111 1 103 13L47 44Q32 54 -40 50Z', '#f8ae75')
  })
  // A second customer is already waiting beyond the original framing.
  at(761, 218, 1, 0, () => {
    box('#236d67', -75, 49, 166, 190, 67)
    path('M-33 54Q0 126 37 55', paper)
    oval(ink, 2, -22, 85, 91)
    oval('#ffbd88', -8, -3, 75, 78)
    oval('#ffbd88', 64, 7, 22)
    path('M-85 -38Q-72 -123 17 -114Q86 -102 78 0L60 6Q35 -19 26 -58Q-13 -22 -85 -38', ink)
    oval(rust, 31, -114, 24)
    path('M-81 -78Q-26 -167 70 -100L94 -46L-84 -57Z', '#eb7848')
    box(rust, -99, -72, 202, 30, 15)
    oval(ink, -59, -1, 6, 8)
    oval(ink, -3, -2, 6, 8)
    oval('#f58c68', 14, 18, 15, 8)
    path('M-46 35Q-30 ' + (44 - 33 * sad) + ' -14 35', null, ink, 5)
    path('M-68 -19l17 ' + (-7 * sad) + ' M-12 ' + (-19 - 7 * sad) + 'l20 ' + (7 * sad), null, ink, 5)
    at(-53 - 91 * ask, 148 - 43 * ask, 1, -.2 - .18 * ask, () => {
      path('M143 44Q110 87 0 22', null, '#318e81', 46)
      box('#8fca88', -39, -71, 85, 57, 4)
      box('#398352', -32, -65, 71, 44, 3)
      oval('#d3e596', 3, -43, 19)
      c.fillStyle = ink
      c.font = 'bold 27px sans-serif'
      c.fillText('5', 3, -34)
      box('#ffbd88', -23, -26, 57, 55, 22)
      box('#ffbd88', 13, -41, 19, 47, 9)
    })
  })
}
