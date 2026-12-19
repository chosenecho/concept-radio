import { pen, ink, red, gold, grey, sin, floor } from './_pen.mjs'

export const alt = '规模很小的岛上甲虫以红黑各半开始。抽样偶然让红色比例剧烈变化，换成大群体后波动幅度明显变小。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, arrow, label, line, rect } = pen(c, p)
  for(let g=0;g<2;g++){
   const x=g?390:170,n=g?48:12,noise=t(.12,.85),amp=g?.1:.4
   for(let i=0;i<n;i++){const redBug=i<Math.round(n*.5);dot(x+(i%8)*21,112+floor(i/8)*24,5,redBug?red:ink)}
   label(x+74,276,g?'大群體 · N=48':'小群體 · N=12')
   line(x-10,373,x+161,373,grey,2);line(x-10,298,x-10,373,grey,2)
   for(let j=0;j<7;j++){const wiggle=sin(j*8+g*2)*amp*noise;const v=Math.max(.08,Math.min(.92,.5+wiggle));const xx=x+j*25;dot(xx,373-75*v,4,red);if(j)line(xx-25,373-75*Math.max(.08,Math.min(.92,.5+sin((j-1)*8+g*2)*amp*noise)),xx,373-75*v,g?gold:red,2)}
  }
  arrow(265,192,350,192,gold,5);label(310,87,'隨機抽樣造成漂變')
}
