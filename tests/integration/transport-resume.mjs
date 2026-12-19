import {launch} from './browser.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:4198/';
mkdirSync('.vitest/m2six',{recursive:true});
const index=await (await fetch(origin+'m1b-chapters/index.json')).json();
const browser=await launch();
const report={corrupted:0,passed:false,cases:[],errors:[]};
try{
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  p.on('pageerror',e=>report.errors.push(e.message));
  p.setDefaultTimeout(10000);
  await p.addInitScript(()=>{
    window.starts=[];
    window.Audio=new Proxy(window.Audio,{construct(T,args){const a=new T(...args);a.addEventListener('play',()=>{window.a=a;window.starts.push(a.currentSrc)});return a;}});
  });
  const tap=name=>p.getByRole('button',{name,exact:true}).tap();
  await p.goto(origin);
  await tap('开始播放');
  await p.waitForFunction(()=>window.a?.currentTime>.25);
  await tap('下一篇');
  await p.waitForFunction(()=>window.a?.currentSrc.includes('opportunity-cost.')&&window.a.currentTime>=2);
  await tap('暂停');
  const offset=await p.evaluate(()=>window.a.currentTime);
  for(const mode of ['blob','individual','corrupt']){
    if(mode==='corrupt')await p.route('**/m1b-chapters/*.mp3',async r=>{
      const bytes=Buffer.from(await (await r.fetch()).body());
      bytes[100]^=1; report.corrupted++;
      await r.fulfill({body:bytes,contentType:'audio/mpeg'});
    });
    await p.goto(origin+(mode==='individual'?'':'?transport=blob'));
    await p.getByRole('button',{name:'开始播放',exact:true}).waitFor();
    assert.deepEqual(await p.evaluate(()=>window.starts),[]);
    await tap('开始播放');
    await p.waitForFunction(()=>window.a?.currentTime>0&&!window.a.paused);
    await p.waitForTimeout(150);
    await tap('暂停');
    const state=await p.evaluate(()=>({src:window.a.currentSrc, clock:window.a.currentTime, starts:window.starts, snapshot:JSON.parse(localStorage.getItem('concept-radio-session-v3'))}));
    report.cases.push({mode,...state});
    assert.equal(state.snapshot.episodeId,'opportunity-cost');
    assert.equal(state.starts.length,1);
    if(mode==='blob') assert(state.src.startsWith('blob:'));
    else assert(state.src.includes('opportunity-cost.'));
    const local=state.clock-(mode==='blob'?index.chapters[1].start:0);
    assert(local>=offset-.35 && local<offset+2,JSON.stringify({local,offset}));
    console.log(mode, local);
  }
  assert.deepEqual(report.errors,[]);
  assert.equal(report.corrupted,1);report.passed=true;
}finally{
  writeFileSync('.vitest/m2six/live-report.json',JSON.stringify(report,null,2));await browser.close()
}

