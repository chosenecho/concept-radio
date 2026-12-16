export const ink = '#213f39', rust = '#b93f2a', paper = '#fff6d8'
export function ease(p, a, b) {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export function tools(c) {
  c.lineJoin = c.lineCap = 'round'
  function at(x, y, s, angle, render) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(s, s)
    render()
    c.restore()
  }
  function box(fill, x, y, w, h, r = 0) {
    c.fillStyle = fill
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  function oval(fill, x, y, w, h = w) {
    c.fillStyle = fill
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
    c.fill()
  }
  function path(d, fill, stroke, width = 4) {
    const shape = new Path2D(d)
    if (fill) { c.fillStyle = fill; c.fill(shape) }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(shape) }
  }
  function loaf() {
    path('M-94 18C-102 -26 -52 -55 0 -55S99 -28 94 18Q92 43 67 43H-67Q-92 43 -94 18', '#b65b28')
    path('M-94 11C-96 -29 -53 -55 0 -55S96 -29 94 11Q93 32 69 32H-69Q-93 32 -94 11', '#f3a340')
    path('M-79 -16Q-52 -52 1 -52Q55 -52 77 -15Q0 -41 -79 -16', '#ffcb66')
    for (const x of [-47, 0, 47]) at(x, x ? -35 : -46, 1, .1, () => {
      path('M-10 0Q-2 -9 13 1Q1 14 -5 34Q-18 24 -10 0', '#ffe3a0')
      path('M-5 34Q-5 14 13 1Q6 24 -5 34', '#c66a30')
    })
    for (const [x, y] of [[-66,8],[-56,14],[25,8],[34,3],[61,16],[-27,4]]) oval('#ffdb83', x, y, 4, 2)
  }
  return { at, box, oval, path, loaf }
}
