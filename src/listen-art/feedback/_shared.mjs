export const ink = '#193f3f', milk = '#fff9e9', tau = 2*Math.PI
export function step(p, a, b) {
  const k = Math.max(0, Math.min(1, (p-a)/(b-a)))
  return k*k*(3-2*k)
}
export function brushes(ctx) {
  ctx.lineCap = ctx.lineJoin = 'round'
  function shape(d, fill, stroke, width=3) {
    const path = typeof d === 'string' ? new Path2D(d) : d
    if (fill) {ctx.fillStyle = fill; ctx.fill(path)}
    if (stroke) {ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path)}
  }
  function oval(x, y, w, h, ...style) {
    const path = new Path2D()
    path.ellipse(x,y,w,h,0,0,tau)
    shape(path,...style)
  }
  function box(x,y,w,h,r,...style) {
    const path = new Path2D()
    path.roundRect(x,y,w,h,r)
    shape(path,...style)
  }
  function grad(x,y,u,v,...colors) {
    const g = ctx.createLinearGradient(x,y,u,v)
    colors.forEach((c,i) => g.addColorStop(i/(colors.length-1),c))
    return g
  }
  function local(x,y,angle,fn) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    fn()
    ctx.restore()
  }
  return {shape,oval,box,grad,local}
}
