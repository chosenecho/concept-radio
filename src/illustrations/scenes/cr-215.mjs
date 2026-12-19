import { studio, ink, teal, red, gold, white, each } from '../core/studio.mjs'

export const alt = '植物基座最宽，草食层和捕食层逐层收窄，能量每级都只部分传递。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, path, arrow, label } = studio(ctx)
  each(4,i=>{const w=390*Math.pow(.58,i),x=320-w/2,y=78+i*67;path([[x,y],[x+w,y],[320+w*.26,y+57],[320-w*.26,y+57]],ink,3,[teal,'#98be70',gold,red][i]);if(i<3)arrow(320,y+58,320,y+67,ink,3,8);if(p*4>i&&p*4<i+1){const t=p*4-i,yy=y+14+39*t;dot(320+(t-.5)*w*.3,yy,7,gold,red,2)} else if(p*4>=i+1){dot(320,y+34,7,gold,ink,2)}});for(let i=0;i<5;i++)dot(250+i*35,112,5,white);for(let i=0;i<3;i++)dot(294+i*28,180,5,white);dot(320,247,6,white);label('能量逐层减少',320,365)
}
