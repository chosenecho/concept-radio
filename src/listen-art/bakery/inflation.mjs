import { tools, ink, paper, rust, ease } from './_shared.mjs'
export const alt = '面包涨了一成，但它只占家庭账单的一部分。加上房租、电费和交通，同一篮子开支合计只涨了百分之二。'
export const beats = [[0, 0], [1, .19], [3, .32], [4, .59], [6, .74], [7, .93]]

export function draw(c, p) {
  const { box, at, path, oval, loaf } = tools(c)
  const pull = ease(p, .19, .38)
  const sum = ease(p, .69, .81)
  const tag = (label, color) => {
    path('M-72 -31H59Q70 -31 70 -20V20Q70 31 59 31H-72L-97 0Z', color)
    oval(paper, -73, 0, 6)
    c.font = 'bold 40px sans-serif'
    c.textAlign = 'center'
    c.fillStyle = '#fff9eb'
    c.fillText(label, -1, 14)
  }
  box('#e1ecd9', 0, 0, 640, 400)
  oval('#fff3be', 66, 40, 117)
  path('M0 260Q131 175 280 260Q489 154 640 202V400H0Z', '#a2c8b1')
  box('#efce93', 0, 308, 640, 100)
  oval('#c79c62', 315, 344, 258, 22)
  function bill(x, angle, t, draw) {
    const enter = ease(p, t, t + .12)
    at(x, 374 - 232 * enter, .94, angle, () => {
      box('#dbba86', -65, -83, 130, 182, 11)
      box('#fffbea', -65, -89, 130, 182, 11)
      draw()
      box('#d8c9ad', -39, 38, 78, 6, 3)
      box('#d8c9ad', -39, 53, 38, 6, 3)
    })
  }
  at(0, 410 * (1 - pull), 1, 0, () => {
    path('M158 241V137C158 -22 482 -22 482 137V241', null, '#24564a', 20)
    box('#184d46', 59, 210, 522, 80, 21)
    c.clip(new Path2D('M0 0H640V224H0Z'))
    bill(279, -.12, .30, () => {
      box('#db9052', -33, -30, 66, 52)
      path('M-47 -24L0 -65L47 -24Z', rust)
      box(ink, -10, -9, 20, 31, 2)
    })
    bill(393, .05, .38, () => {
      oval('#f5ad34', 0, -31, 36)
      box(ink, -15, 2, 30, 14, 7)
      path('M5 -61L-20 -23H-4L-9 -3L20 -40H5Z', paper)
    })
    bill(505, .2, .46, () => {
      box('#267a75', -34, -63, 68, 74, 14)
      box('#bde1d8', -25, -47, 50, 29, 5)
      for (const x of [-19, 19]) {
        oval('#ffd575', x, -4, 6)
        box(ink, x - 6, 9, 12, 13, 4)
      }
    })
  })
  at(303 - 147 * pull, 230 - 71 * pull, 1.99 - 1.12 * pull, -.18, loaf)
  at(431 - 258 * pull, 96 - 26 * pull, (.83 + .17 * ease(p, .01, .09)) * (1 - .25 * pull), -.07,
    () => tag('+10%', rust))
  at(0, 410 * (1 - pull), 1, 0, () => {
    path('M67 214H573L546 316Q543 339 513 339H127Q99 339 94 316Z', '#297165')
    box('#409588', 47, 196, 546, 32, 16)
    for (let x = 135; x < 535; x += 46) box('#195149', x, 247, 20, 67, 10)
    if (sum > 0) at(320, 278, 1.35 * sum, 0, () => {
      box('#fff6d8', -86, -38, 172, 76, 13)
      c.font = 'bold 52px sans-serif'
      c.textAlign = 'center'
      c.fillStyle = ink
      c.fillText('+2%', 0, 19)
    })
  })
}
