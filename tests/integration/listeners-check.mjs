import { launch } from './browser.mjs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
mkdirSync('.vitest/m2six', { recursive: true });
const browser=await launch();
try{
 const p=await browser.newPage({viewport:{width:360,height:740}});
 const errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith('file:'))requests.push(r.url())});
 const url=pathToFileURL(resolve('prototypes/pilot/listeners.html')).href;
 await p.goto(url);p.setDefaultTimeout(5000);
 assert.equal(await p.locator('#score b').count(),5);
 assert.equal(await p.locator('nav button').count(),6);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.screenshot({path:'.vitest/m2six/listener-preview.png'});
 for(let i=0;i<2;i++){
  await p.locator('nav button').nth(i).click();
  await p.locator('#seconds').fill(i?'5.1':'5');
  for(const id of ['solo','retell','example','third','again'])await p.locator('#'+id).selectOption('是');
  await p.locator('#client').selectOption(i?'Web 整组预载':'Android 离线版');
  await p.locator('#story').selectOption('健身年卡');
  await p.locator('#audioOnly').selectOption(i?'否':'是');
  await p.locator('#issue').fill(i?'04-02、０５－０４':'05-04,05-04');
  if(!i)assert.doesNotMatch(await p.locator('#alert').innerText(),/需返工/);
 }
 assert.deepEqual(await p.locator('#score b').allTextContents(),['1 / 6','1 / 6','1 / 6','2 / 6','2 / 6']);
 assert.match(await p.locator('#alert').innerText(),/需返工.*05-04/);
 assert.match(await p.locator('#context').innerText(),/无屏 1 人.*有屏 1 人.*混用/);
 await p.locator('#audioOnly').selectOption('是');
 assert.equal(await p.locator('#score b').nth(1).innerText(),'1 / 6');
 await p.locator('#story').selectOption('糖罐');
 assert.equal(await p.locator('#score b').nth(1).innerText(),'2 / 6');
 await p.locator('#audioOnly').selectOption('否');
 assert.equal(await p.locator('#score b').nth(1).innerText(),'1 / 6');
 const download=p.waitForEvent('download'); await p.locator('#save').click();const file=await (await download).path();
 await p.reload();assert.match(await p.locator('#alert').innerText(),/0 \/ 6/);
 await p.locator('#load').setInputFiles(file);await p.getByText('已载入六篇试听记录。').waitFor();
 assert.equal(await p.locator('#client').inputValue(),'Android 离线版');
 assert.equal(await p.locator('#audioOnly').inputValue(),'是');
 const old=JSON.parse(await readFile(file,'utf8'));
 for(const row of old.people){delete row.audioOnly;delete row.client;delete row.story}
 await p.locator('#load').setInputFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
 await p.getByText(/条件未知 6 人/).waitFor();
 assert.equal(await p.locator('#retell').inputValue(),'是');
 assert.deepEqual(await p.locator('#score b').allTextContents(),['1 / 6','0 / 6','0 / 6','2 / 6','2 / 6']);
 assert.match(await p.locator('#alert').innerText(),/需返工/);
 await p.locator('#load').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await p.getByText(/原记录已保留/).waitFor();
 assert.match(await p.locator('#alert').innerText(),/需返工/);
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 console.log('PASS no network, empty page, mobile width, thresholds, duplicates, export, import, invalid data');
}finally{await browser.close()}

