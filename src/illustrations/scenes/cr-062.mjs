import { pen, ink, teal, red, gold, paper, mist } from '../core/pen.mjs'

export const alt = '逐条翻目录要检查很多条目。按账号映射的位置后，几步就找到记录。两个账号偶然撞到同一个槽位时需要再比较。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, line, arrow, label, fade } = pen(c, p)
  rect(62,77,330,257,mist);for(let i=0;i<9;i++){rect(82,92+i*26,280,19,p>.62&&i===5?gold:paper,ink,1,3);label(101,101+i*26,'用户',ink,12)}
  rect(445,99,126,185,paper);for(let i=0;i<4;i++)rect(463,118+i*39,90,30,i===2?gold:teal);label(508,309,'哈希槽')
  const q=t(.2,.53);arrow(390,222,452,199,red,5);fade(q,()=>{line(464,197,553,197,red,4);label(509,226,'比较冲突',red,13)})
}
