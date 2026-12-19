import { studio, ink, teal, red, gold, clay, step } from '../core/studio.mjs'

export const alt = '第一幕醒目的枪留在墙上，后续镜头取下它并用于推动事件，形成铺垫和兑现。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, line, arrow, label, star } = studio(ctx)
  box(102,64,436,239,'#e8d8bf',ink,8);line(104,118,536,118,clay,9);line(198,83,198,166,ink,10);line(190,82,222,82,ink,6);line(198,152,172,172,ink,5);const q=step(p,.05,.77);if(q<.6)star(234,124,10+12*q,gold);const x=198+188*q,y=179+64*q;line(x-18,y,x+35,y-17,red,8);line(x+34,y-17,x+44,y+5,red,5);if(q>.55)arrow(x+43,y+3,476,276,red,6);label('铺垫',198,204,teal);label(q>.65?'兑现':'注意',454,201,gold)
}
