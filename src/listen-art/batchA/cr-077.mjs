import { pen, ink, teal, red, gold, mist } from './_pen.mjs'

export const alt = '兩種商品都同幅度漲價。縱軸表示售出數量，橫軸比較漲價前後。食鹽柱高度幾乎不變，奶茶售出杯數大幅下降，直接比較需求價格彈性的差異。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label, arrow } = pen(c, p)
  for(let i=0;i<2;i++){
   const x=83+i*280,drop=t(.18,.8),before=i?12:12,after=i?Math.round(12*(1-.72*drop)):Math.round(12*(1-.08*drop));label(x+83,56,i?'奶茶':'食鹽')
   line(x+10,314,x+226,314,ink,3);line(x+10,86,x+10,314,ink,3);label(x+13,78,'售出件數',ink,14)
   for(let j=0;j<12;j++){const col=j<before?teal:mist;rect(x+35+j*12,128,9,22,col,null,0,2)}
   label(x+110,169,'漲價前',ink,16)
   for(let j=0;j<12;j++){const col=j<after?gold:mist;rect(x+35+j*12,214,9,22,col,null,0,2)}
   label(x+110,255,'漲價後',ink,16);arrow(x+211,174,x+211,204,i?red:teal,3);label(x+109,353,i?'少賣更多 · 高彈性':'少量變化 · 低彈性',ink,16)
  }
}
