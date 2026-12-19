import { studio, ink, teal, red, gold, stone, step, each } from '../core/studio.mjs'
export const alt='商户间的信任支持赊账交易。失信消息沿声誉网络扩散后，多个伙伴停止交货，显示信任机制与排斥风险。'
export const beats=[]
export function draw(ctx,p){
 const {line,person,dot,box,arrow,label}=studio(ctx)
 const r=step(p,.48,.91)
 each(7,i=>{const a=i*Math.PI*2/7,x=320+173*Math.cos(a),y=192+111*Math.sin(a);line(320,192,x,y,stone,3);person(x,y,i===0?red:teal,.76)})
 dot(320,192,25,teal,ink);box(300,151,40,24,gold,ink,4);label('月底结账',320,337)
 if(p<.55){arrow(328,191,354,193,teal,4);dot(353,193,8,gold);if(p>.3)line(320,216,320,260,teal,4)}
 if(p>.42){line(308,180,332,204,red,5);line(332,180,308,204,red,5);each(7,i=>{const a=i*Math.PI*2/7,x=320+173*Math.cos(a),y=192+111*Math.sin(a);if(i<Math.floor(7*r))dot(x,y,18,null,red,4)});label('失信消息传开',320,68,red)}
}
