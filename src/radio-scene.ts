import { conceptScenes } from './components/conceptScenes'
import { illustrationFor } from './listen-art'
import { progressAt } from './listen-art/scene'

type Entry = { id:string, duration:number, lines:{start:number}[] }
let cleanup:()=>void=()=>{}
const selected = new Map<string,number>()

export function mountScene(canvas:HTMLCanvasElement|null, entry:Entry, audio:HTMLAudioElement, visible:()=>boolean, position:()=>number) {
  cleanup()
  if (!canvas) return
  const target=canvas, ctx=canvas.getContext('2d')
  if (!ctx) return
  const ids=conceptScenes(entry.id), reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const episode={cues:entry.lines,duration:entry.duration}
  let active=true, frame=0, start=performance.now()
  const show=(index:number) => {
    cancelAnimationFrame(frame)
    selected.set(entry.id,index);target.hidden=true
    void illustrationFor(ids[index])?.().then(scene=>{
      if(!scene||!active||!target.isConnected||selected.get(entry.id)!==index)return
      target.setAttribute('aria-label',scene.alt);target.dataset.scene=ids[index]
      const paint=(now:number)=>{
        if(!active||!target.isConnected)return
        if(!target.hidden&&visible()){
          const elapsed=audio.paused?0:Math.min(.35,(now-start)/1000)
          const time=(audio.readyState?audio.currentTime:position())+elapsed*audio.playbackRate
          ctx.save()
          try{ctx.setTransform(1.25,0,0,1.25,0,0);ctx.fillStyle='#f9f3e6';ctx.fillRect(0,0,640,400);scene.draw(ctx,Math.min(1,Math.max(0,progressAt(scene,episode,time))))}
          catch(error){console.warn('场景渲染失败',entry.id,error)}
          finally{ctx.restore()}
          start=now
        }
        frame=requestAnimationFrame(paint)
      }
      target.hidden=reduced.matches;frame=requestAnimationFrame(paint)
    }).catch(error=>console.warn('保留静态图',entry.id,error))
  }
  let button=target.parentElement?.querySelector('button') as HTMLButtonElement|null
  if(ids.length>1){
    if(!button){button=document.createElement('button');target.after(button)}
    button.textContent='换个图解';button.hidden=false
    button.onclick=()=>show(((selected.get(entry.id)??0)+1)%ids.length)
  } else if(button) button.hidden=true
  const onReduced=()=>{target.hidden=reduced.matches;start=performance.now()}
  reduced.addEventListener('change',onReduced)
  void show(selected.get(entry.id)??0)
  cleanup=()=>{active=false;cancelAnimationFrame(frame);reduced.removeEventListener('change',onReduced)}
  return cleanup
}
