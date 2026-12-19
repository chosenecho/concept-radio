// Verify the standalone preview, with optional GIF export from its actual timeline.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from '../../tools/series/browser.mjs';

const dir=resolve(process.argv[2]);
const publishFrames=process.argv.includes('--export');
const ids=['swing','ice','gym'];
const pageFile=join(dir,'index.html');
const hash=data=>createHash('sha256').update(data).digest('hex');
const report={sha256: hash(readFileSync(pageFile)),scenes:[],errors:[]};
const browser=await launch();
try {
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,reducedMotion:'no-preference'});
  page.on('pageerror', e=>report.errors.push(e.message));
  page.on('request', r=>{if (!r.url().startsWith('file:')) report.errors.push(r.url())});
  await page.context().setOffline(true);
  page.setDefaultTimeout(4500);
  const stage=page.locator('#stage'), progress=page.locator('#seek');
  const waitForMotion=()=>page.waitForFunction(()=>Number(document.querySelector('#seek').value)>25);
  const capture=async()=>stage.evaluate(c=>c.toDataURL().split(',')[1]);
  const seek=async value=>progress.evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input'))},value);
  await page.goto(pathToFileURL(pageFile).href);
  await waitForMotion();
  await page.locator('#play').click();
  const paused=await capture();
  await page.waitForTimeout(180);
  assert.equal(await capture(),paused);
  await page.locator('#restart').click();
  await waitForMotion();
  await seek(410);
  for(const [width,height] of [[320,568],[360,720],[390,844],[430,932],[667,375],[768,1024],[1280,800]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    if(width<=430){
      const box=await stage.boundingBox();
      assert(box.width<=360.1 && box.height<=Math.min(225,height*.32)+.1);
      assert(Math.abs(box.width/box.height-1.6)<.01);
      assert.equal(await page.locator('canvas:visible').count(),1);
      assert.equal(await page.locator('p:visible').count(),0);
      assert(await page.evaluate(()=>document.querySelector('nav').getBoundingClientRect().bottom<=innerHeight));
      console.log('Phone',width,height,box.width,box.height);
    }
    await page.screenshot({path:join(dir,'gallery-'+width+'.png'),fullPage:true});
  }
  await page.locator('summary').click();
  assert(await page.locator('p').isVisible());
  await page.locator('#toggle').click();
  assert.equal(await page.locator('figcaption').isVisible(),false);
  assert.equal(await page.locator('.choice strong:visible').count(),0);
  for(const [index,id] of ids.entries()){
    const btn=page.locator('.choice').nth(index);
    await btn.click();await waitForMotion();
    assert.equal(await btn.getAttribute('aria-pressed'),'true');
    const seen=new Set();
    for(const t of [0,130,330,500,670,860,1000]){
      await seek(t);
      const img=await capture();
      seen.add(hash(img));
      if(t===500)writeFileSync(join(dir,id+'.png'),Buffer.from(img,'base64'));
    }
    assert(seen.size>=4,'Too few distinct frames in '+id);
    await seek(500);
    assert.equal(hash(Buffer.from(await capture(),'base64')),hash(readFileSync(join(dir,id+'.png'))),'stale drawing '+id);
    const sample={id,distinct:seen.size};
    if(publishFrames){
      const frames=join(dir,id);
      mkdirSync(frames);
      // Sample through the same range control used to scrub the preview.
      for(let n=0;n<=160;n+=8){
        const batch=await page.evaluate(n=>{
          const c=document.createElement('canvas'),ctx=c.getContext('2d');
          c.width=640;c.height=400;
          const input=document.querySelector('#seek'),output=[];
          for(let i=n;i<Math.min(n+8,161);i++){
            input.value=Math.round(i*1000/160);
            input.dispatchEvent(new Event('input'));
            ctx.drawImage(document.querySelector('#stage'),0,0,640,400);
            output.push(c.toDataURL().split(',')[1]);
          }
          return output;
        },n);
        batch.forEach((img,k)=>writeFileSync(join(frames,String(n+k).padStart(3,'0')+'.png'),Buffer.from(img,'base64')));
      }
      const gif=join(dir,id+'.gif');
      const ffmpeg=(...args)=>execFileSync('ffmpeg',['-nostdin','-v','error','-n',...args],{windowsHide:true});
      ffmpeg('-framerate','16','-i',join(frames,'%03d.png'),'-filter_complex',
        '[0:v]scale=360:225:flags=lanczos,split[x][y];[x]palettegen=stats_mode=full[p];[y][p]paletteuse=dither=bayer:bayer_scale=4',
        '-loop','0','-final_delay','130',gif);
      const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=width,height,nb_frames','-of','json',gif],{encoding:'utf8',windowsHide:true})).streams[0];
      assert.deepEqual([info.width,info.height,Number(info.nb_frames)],[360,225,161]);
      ffmpeg('-i',gif,'-vf','select=not(mod(n\\,16)),scale=320:200,tile=3x4:padding=3:color=white','-frames:v','1',join(dir,id+'-proof.png'));
      sample.gif=hash(readFileSync(gif));
    }
    report.scenes.push(sample);
  }
  await page.locator('#toggle').click();
  assert(await page.locator('figcaption').isVisible());
  assert.equal(await page.locator('p').isVisible(),false);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.reload();
  assert.equal(await page.locator('#play').getAttribute('aria-label'),'播放');
  await page.locator('#play').click();await waitForMotion();
  assert.deepEqual(report.errors,[]);
  report.passed=true;
  console.log(JSON.stringify(report));
}finally{
  await browser.close();
  writeFileSync(join(dir,'report.json'),JSON.stringify(report,null,2));
}
