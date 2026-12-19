import {launch} from '../series/browser.mjs'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
const b=await launch(),p=await b.newPage({viewport:{width:320,height:720}}),errors=[]
p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(process.cwd()+'/src/listen-art/batchB/verify.html').href);await p.waitForFunction(()=>window.batch)
const ids=Object.keys(JSON.parse(readFileSync('src/listen-art/batchB/mapping.json'))),pass=[],fail=[]
for(const id of ids){const r=await p.evaluate(id=>{try{const frames=[0,.49,.51,.78,1].map(t=>batch.paint(id,t));return {distinct:new Set(frames).size,overflow:document.documentElement.scrollWidth>innerWidth}}catch(e){return {error:String(e)}}},id);if(r.error||r.distinct<2||r.overflow)fail.push({id,...r});else pass.push(id)}
console.log(JSON.stringify({pass:pass.length,fail,errors}));await b.close()
