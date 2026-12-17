let tab='home', custom=[], saved=new Set(), selected=0, collection='';
function switchTab(t){tab=t;album=-1;draw(0)}
function escapeHtml(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML}
function showCollection(c){collection=c;album=-3;draw(0)}
function saveList(i){saved.has(i)?saved.delete(i):saved.add(i);draw()}
function createList(){openSheet({title:'新建歌单',body:'<form class="playlist-create" onsubmit="event.preventDefault();confirmCreateList()"><label for="playlist-name">歌单名称</label><input id="playlist-name" maxlength="30" placeholder="例如：散步时听" required><small>创建后可以从任意主题添加概念</small><button class="create-confirm" type="submit">创建歌单</button></form>'});sheet.querySelector('#playlist-name')?.focus()}
function confirmCreateList(){let field=sheet.querySelector('#playlist-name'),name=field?.value.trim();if(!name){field?.focus();return}custom.push({name:name.slice(0,30),ids:[]});sheet.close();draw()}
function listIds(){return album===-2?custom[selected].ids:album===-3?recent:items(album)}
function detail(){let ids=listIds(),name=album===-2?custom[selected].name:album===-3?'最近收听':lists[album];return '<header>'+btn('返回','back','album=-1;draw(0)')+'<b>'+(album>=0?'主题':'歌单')+'</b>'+(album>=0?'<button aria-label="'+(saved.has(album)?'取消收藏主题':'收藏主题')+'" onclick="saveList('+album+')">'+icon('heart',saved.has(album))+'</button>':'<span></span>')+'</header><div class="row hero">'+art((album>=0?album:0)%6)+'<div><h2>'+escapeHtml(name)+'</h2><small>'+ids.length+' 个概念</small></div></div>'+(ids.length?'<button onclick="playList()"><span class="round">'+icon('play')+'</span><b>播放全部</b></button>'+rows(ids):'<p class="empty">这里还没有概念，到首页选择并加入歌单吧</p>')}
let playIds=null;
function playList(){playIds=listIds().slice();let [i,j]=playIds[0].split(',').map(Number);start(i,j)}
function addToList(i=q,j=n){let id=i+','+j;sheet.innerHTML='<header><h2>加入歌单</h2>'+btn('关闭','close','sheet.close()')+'</header>'+(custom.length?custom.map((x,k)=>'<button class="track" onclick="addItem('+k+','+i+','+j+')">'+escapeHtml(x.name)+'<small>'+(x.ids.includes(id)?'已添加':x.ids.length+' 个概念')+'</small></button>').join(''):'<p>还没有歌单，先创建一个</p>')+'<button onclick="createFromSheet('+i+','+j+')">＋ 新建歌单</button>';sheet.showModal()}
function addItem(k,i,j){let id=i+','+j;if(!custom[k].ids.includes(id))custom[k].ids.push(id);sheet.close();draw()}
function createFromSheet(i,j){let name=prompt('给歌单取个名字');if(name&&name.trim()){custom.push({name:name.trim().slice(0,30),ids:[i+','+j]});sheet.close();draw()}}


let mode='列表循环', positions={}, searchText='';
try { let s=JSON.parse(localStorage.getItem('concept-radio-v1')||'{}'); custom=s.custom||[];saved=new Set(s.saved||[]);positions=s.positions||{}; } catch(e) {}
function persist(){try{localStorage.setItem('concept-radio-v1',JSON.stringify({catalogVersion:2,voice,custom,saved:[...saved],recent,positions,q,n,pos,speed,playIds,mode}))}catch(e){}}
function restoreDemo(){try{let s=JSON.parse(localStorage.getItem('concept-radio-v1')||'{}');recent=s.recent||[];q=s.q??0;n=s.n??0;pos=s.pos??0;speed=s.speed??1;playIds=s.playIds||null;mode=s.mode||'列表循环'}catch(e){}}
function openSheet(html){if(sheet.open)sheet.close();sheet.innerHTML='<header><h2>'+html.title+'</h2>'+btn('关闭','close','sheet.close()')+'</header>'+html.body;sheet.showModal()}
function moveId(arr,index,delta){let target=index+delta;if(target<0||target>=arr.length)return;[arr[index],arr[target]]=[arr[target],arr[index]]}
function options(i,j,index){let id=i+','+j;let own=album===-2;openSheet({title:tracks[i][j],body:'<button class="track" onclick="addToList('+i+','+j+')">加入我的歌单</button><button class="track" onclick="enqueue('+i+','+j+',true)">下一条播放</button><button class="track" onclick="enqueue('+i+','+j+',false)">添加到队列末尾</button>'+(own?'<button class="track" onclick="listMove('+index+',-1)">在歌单中上移</button><button class="track" onclick="listMove('+index+',1)">在歌单中下移</button><button class="track" onclick="removeFromList('+index+')">从歌单移除</button>':'')})}
function enqueue(i,j,next){if(!playIds)playIds=items(q).slice();let id=i+','+j,at=playIds.indexOf(id);if(at>=0)playIds.splice(at,1);let current=playIds.indexOf(key());playIds.splice(next?current+1:playIds.length,0,id);sheet.close();persist()}
function listMove(i,d){moveId(custom[selected].ids,i,d);sheet.close();persist();draw()}
function removeFromList(i){custom[selected].ids.splice(i,1);sheet.close();persist();draw()}
function playlistMenu(){openSheet({title:'管理歌单',body:'<button class="track" onclick="renameList()">重命名</button><button class="track" onclick="deleteList()">删除歌单</button>'})}
function renameList(){let x=prompt('歌单名称',custom[selected].name);if(x&&x.trim())custom[selected].name=x.trim().slice(0,30);sheet.close();persist();draw()}
function deleteList(){if(confirm('确定删除这个歌单？')){custom.splice(selected,1);album=-1;sheet.close();persist();draw()}}
function speedMenu(){openSheet({title:'播放速度',body:[.75,1,1.25,1.5,1.75,2].map(x=>'<button class="track" onclick="speed='+x+';sheet.close();persist();draw()">'+x+'× '+(speed===x?'✓':'')+'</button>').join('')})}
function modeMenu(){openSheet({title:'播放顺序',body:['列表循环','单个循环','顺序播放'].map(x=>'<button class="track" onclick="setMode(&quot;'+x+'&quot;)">'+x+(mode===x?' ✓':'')+'</button>').join('')})}
function setMode(x){mode=x;sheet.close();persist();draw()}
function queueMove(i,d){moveId(playIds,i,d);persist();popup()}
function queueRemove(i){if(playIds[i]===key())return;playIds.splice(i,1);persist();popup()}
function queueClear(){playIds=[key()];persist();popup()}
function selectQueue(i){let [a,b]=playIds[i].split(',').map(Number);start(a,b,true)}
function playFrom(i,j){playIds=album>=0?items(album).slice():album===-2?custom[selected].ids.slice():album===-3?recent.slice():items(i).slice();start(i,j)}
function addToList(i=q,j=n){let id=i+','+j;openSheet({title:'加入歌单',body:(custom.length?custom.map((x,k)=>'<button class="track" onclick="addItem('+k+','+i+','+j+')">'+escapeHtml(x.name)+'<small>'+(x.ids.includes(id)?'已添加':x.ids.length+' 个概念')+'</small></button>').join(''):'<p>还没有歌单，先创建一个</p>')+'<button class="track" onclick="createFromSheet('+i+','+j+')">＋ 新建歌单</button>'})}
function searchUpdate(){searchText=document.querySelector('#search').value;document.querySelector('#results').innerHTML=filtered()}
function clearSearch(){searchText='';document.querySelector('#search').value='';document.querySelector('#results').innerHTML=filtered()}
function detail(){let ids=listIds(),name=album===-2?custom[selected].name:album===-3?'最近收听':lists[album];return '<header>'+btn('返回','back','album=-1;draw(0)')+'<b>'+(album>=0?'主题':album===-2?'歌单':'最近收听')+'</b>'+(album>=0?'<button aria-label="'+(saved.has(album)?'取消收藏主题':'收藏主题')+'" onclick="saveList('+album+')">'+icon('heart',saved.has(album))+'</button>':album===-2?'<button aria-label="管理歌单" onclick="playlistMenu()">⋯</button>':'<span></span>')+'</header><div class="row hero">'+art((album>=0?album:0)%6)+'<div><h2>'+escapeHtml(name)+'</h2><small>'+ids.length+' 个概念</small></div></div>'+(ids.length?'<button class="play-all" onclick="playList()"><span class="round">'+icon('play')+'</span><span><b>播放全部</b><small>从第一个概念开始</small></span></button>'+rows(ids):'<p class="empty">这里还没有概念，到首页选择并加入歌单吧</p>')}
function subtitleParts(){return library[q].entries[n].lines.map(x=>x.text)}
function subtitleIndex(){return Math.max(0,library[q].entries[n].lines.findLastIndex(x=>x.start<=pos && pos<x.end))}
let playerPanel=0, subtitleFollow=true;
function seekSubtitle(i){seek(library[q].entries[n].lines[i].start);followSubtitle()}
function updateSubtitle(){let index=subtitleIndex(),line=document.querySelector('#subtitle-line');if(line)line.textContent=subtitleParts()[index];let box=document.querySelector('.full-subtitles');if(box){let old=box.querySelector('.current'),next=box.querySelector('[data-subtitle="'+index+'"]');if(old!==next){old?.classList.remove('current');next?.classList.add('current');if(subtitleFollow)followSubtitle()}}}

function playerCenter(){let parts=subtitleParts(),current=subtitleIndex();return '<div class="player-center"><div class="panel-track" style="transform:translateX(-'+playerPanel*50+'%)"><div class="visual-panel">'+stage+'<div class="concept-info"><div><h1>'+escapeHtml(tracks[q][n])+'</h1><small>'+escapeHtml(lists[q])+'</small></div><button aria-label="加入歌单" onclick="addToList()">＋</button></div><button class="subtitle-preview" onclick="setPanel(1)"><span id="subtitle-line">'+escapeHtml(parts[current])+'</span><small>左滑查看完整字幕</small></button></div><div class="reading-panel"><div class="reading-heading"><h1>'+escapeHtml(tracks[q][n])+'</h1><small>'+escapeHtml(lists[q])+'</small></div><div class="subtitle-window"><div class="full-subtitles" onscroll="subtitleScrolled()">'+parts.map((x,i)=>'<button class="'+(i===current?'current':'')+'" data-subtitle="'+i+'" onclick="seekSubtitle('+i+')">'+escapeHtml(x)+'</button>').join('')+'</div></div><button class="return-current" onclick="followSubtitle()">回到当前</button></div></div></div>'}
function playerDots(){return '<div class="panel-dots"><button aria-label="概念画面" aria-pressed="'+(playerPanel===0)+'" class="'+(playerPanel===0?'active':'')+'" onclick="setPanel(0)"></button><button aria-label="完整字幕" aria-pressed="'+(playerPanel===1)+'" class="'+(playerPanel===1?'active':'')+'" onclick="setPanel(1)"></button></div>'}
let programmaticScroll=false;
function subtitleScrolled(){if(!programmaticScroll){subtitleFollow=false;document.querySelector('.return-current')?.classList.add('visible')}}
function setPanel(p){if(playerPanel===p)return;playerPanel=p;let track=document.querySelector('.panel-track');if(!track)return;track.style.transform='translateX(-'+p*50+'%)';document.querySelectorAll('.panel-dots button').forEach((b,i)=>{b.classList.toggle('active',i===p);b.setAttribute('aria-pressed',String(i===p))});if(p===1){subtitleFollow=true;followSubtitle()}}
function followSubtitle(){let box=document.querySelector('.full-subtitles'),el=box?.querySelector('.current');if(box&&el){programmaticScroll=true;box.scrollTo({top:el.offsetTop-box.offsetTop-box.clientHeight/2+el.clientHeight/2,behavior:'smooth'});subtitleFollow=true;document.querySelector('.return-current')?.classList.remove('visible');setTimeout(()=>programmaticScroll=false,500)}}
let category=0, moreFav=false
function allowed(i){return !category||category===library[i].group}
function filters(){return '<div class=filters>'+['全部','科技','自然','社会','人文'].map((x,i)=>'<button aria-pressed="'+(i===category)+'" onclick="category='+i+';draw(0)">'+x+'</button>').join('')+'</div>'}
function poster(i){
 const color=['#214e41','#a45639','#344c74','#6a5783','#346367','#896239','#315b62','#73513b','#3d5279','#52643a','#7a465c','#3e6b5c','#66513e','#4b4d78','#7a5d3b','#3d665f','#59466f','#6a593f','#3d5c78','#6b4b59'][i%20]
 const lines=repeat(22,k=>{
 const a=k*3+i*4
 return ['<ellipse cx="90" cy="55" rx="59" ry="23" transform="rotate('+a+' 90 55)"/>','<path d="M-5 '+(30+k*3)+' Q50 '+(155-k*7)+' 90 55 T190 '+(70-k*3)+'"/>','<rect x="40" y="5" width="100" height="100" transform="rotate('+a+' 90 55)"/>','<ellipse cx="'+(36+k*5)+'" cy="55" rx="27" ry="'+(25+18*Math.sin(k/5+i))+'" transform="rotate(-18 90 55)"/>','<circle cx="'+(70+k)+'" cy="60" r="'+(8+k*3)+'"/>'][i%5]})
 return '<svg class="poster" viewBox="0 0 180 110" preserveAspectRatio="xMidYMid slice" style="background:'+color+'" aria-hidden="true"><g stroke="#ffefc5" stroke-width=".8" fill="none">'+lines+'</g><circle cx="'+(i%2?60:113)+'" cy="36" r="7" fill="#ffedba"/></svg>'
}
function tile(i){
 const pair=tracks[i].slice().sort((a,b)=>a.length-b.length).slice(0,2)
 return '<div class=tile><button class=topicLink onclick="album='+i+';draw(0)"><div class=print>'+poster(i)+'<span>'+tracks[i].length+' 个概念</span></div><b>'+lists[i]+'</b><small>'+pair.join(' · ')+'</small></button><button class=heart aria-label="'+(saved.has(i)?'取消收藏':'收藏')+lists[i]+'" onclick="saveList('+i+')">'+icon('heart',saved.has(i))+'</button></div>'
}
function home(){return '<div class=library><header><h1>概念电台</h1><strong>Concept Radio</strong></header><div class="search-wrap"><input id="search" placeholder="搜索主题或概念" value="'+escapeHtml(searchText).replaceAll('"','&quot;')+'" oninput="searchUpdate()"><button aria-label="清空搜索" onclick="clearSearch()">×</button></div><div id="results"></div></div>'}
function filtered(){let v=searchText.trim().toLowerCase();let topics=lists.map((name,i)=>({name,i})).filter(x=>allowed(x.i)&&(!v||x.name.toLowerCase().includes(v)));let ids=v?lists.flatMap((_,i)=>items(i)).filter(id=>{let [i,j]=id.split(',');return allowed(+i)&&tracks[i][j].toLowerCase().includes(v)}):[];return filters()+'<div class=tiles>'+topics.map(x=>tile(x.i)).join('')+'</div>'+(v?'<header><h2>概念</h2><small>'+ids.length+' 个</small></header>'+ids.map(id=>{let [i,j]=id.split(',').map(Number);return '<div class="row"><button class="grow" onclick="playFrom('+id+')">'+art(i)+'<span>'+tracks[i][j]+'<small>'+lists[i]+'</small></span></button><button aria-label="更多操作 '+tracks[i][j]+'" onclick="options('+id+',-1)">⋯</button></div>'}).join(''):'')+(!topics.length&&!ids.length?'<p class="empty">没有找到相关内容</p>':'')}
function mine(){const [ri,rj]=recent[0]?recent[0].split(',').map(Number):[q,n];return '<div class=library><header><h1>我的</h1><button onclick="showCollection(&quot;recent&quot;)">最近收听 ›</button></header>'+(recent.length?'<button class=resume onclick="start('+ri+','+rj+')">'+poster(ri)+'<span><small>继续收听</small><b>'+tracks[ri][rj]+'</b><small>'+lists[ri]+'</small></span>'+icon('play')+'</button>':'')+'<header><h2>收藏的主题</h2>'+(saved.size>2?'<button onclick="moreFav=!moreFav;draw()">'+(moreFav?'收起':'全部 '+saved.size+' ›')+'</button>':'')+'</header>'+(saved.size?'<div class=tiles>'+[...saved].reverse().slice(0,moreFav?saved.size:2).map(tile).join('')+'</div>':'<button class=blank onclick="category=0;searchText=&quot;&quot;;switchTab(&quot;home&quot;)">'+icon('heart')+'去首页收藏感兴趣的主题 ›</button>')+'<header><h2>我的歌单</h2><button class="create-list" onclick="createList()">＋ 新建</button></header>'+(custom.length?custom.map((x,i)=>'<button class="track own-list" onclick="selected='+i+';album=-2;draw(0)"><span class="playlist-icon">♫</span><span>'+escapeHtml(x.name)+'<small>'+x.ids.length+' 个概念</small></span><span class="chevron">›</span></button>').join(''):'<p class="empty">创建歌单，把想听的概念放在一起。</p>')+'</div>'}
const audio=document.querySelector('audio');
function loadTrack(){
  const entry=library[q].entries[n];
  if(audio.getAttribute('src')!==entry.url || audio.error){
    audio.src=entry.url;
    audio.currentTime=pos;
  }
  audio.playbackRate=speed;
}
function playAudio(){
  loadTrack();
  on=true;
  audio.play().catch(error=>{if(error.name!=='AbortError')playFailed()});
}
function playFailed(){
  if(!on)return;
  on=false;draw();
  openSheet({title:'音频加载失败',body:'<button onclick="sheet.close();togglePlayback()">重新播放</button>'});
}
function togglePlayback(){
  if(!on)return start(q,n,false);
  audio.pause();on=false;draw();
}
function seek(seconds){
  loadTrack();audio.currentTime=seconds;
  pos=positions[key()]=seconds;sync();persist();
}
audio.onerror=playFailed;
audio.onloadedmetadata=()=>{
  if(Number.isFinite(audio.duration))library[q].entries[n].duration=audio.duration;
  sync();
};
audio.ontimeupdate=()=>{
  if(audio.readyState && !audio.seeking){pos=positions[key()]=audio.currentTime;sync()}
};
audio.onpause=()=>{if(on&&audio.paused&&!audio.ended&&!audio.error){on=false;draw()}};
audio.onplay=()=>{if(!on&&!audio.paused){on=true;draw()}};
audio.onended=()=>{
  pos=positions[key()]=0;
  audio.currentTime=0;
  const ids=playIds||items(q);
  if(mode==='单个循环')playAudio();
  else if(mode==='顺序播放'&&ids.at(-1)===key()){on=false;draw()}
  else step(1);
};
setInterval(()=>{if(on)persist()},3000);
window.addEventListener('pagehide',()=>{if(library)persist()});

// Keep the existing UI and migrate positional IDs by topic/name before loading the new catalog.
let voice='lingxiaorou';
function migrateLibrary(data,legacy){
 const raw=localStorage.getItem('concept-radio-v1');
 if(!raw)return;
 try{
  const s=JSON.parse(raw);voice=s.voice==='lingkai'?'lingkai':'lingxiaorou';
  if(s.catalogVersion===2)return;
  localStorage.setItem('concept-radio-v1-backup',raw);
  const topic=i=>data.findIndex(x=>x.id===legacy[i]?.id);
  const map=id=>{const [i,j]=String(id).split(',').map(Number),a=topic(i);const b=data[a]?.entries.findIndex(e=>e.term===legacy[i]?.terms[j]);return a>=0&&b>=0?a+','+b:null};
  const ids=xs=>(xs||[]).map(map).filter(Boolean);
  s.custom=(s.custom||[]).map(x=>({...x,ids:ids(x.ids)}));
  s.saved=(s.saved||[]).map(topic).filter(i=>i>=0);
  s.recent=ids(s.recent);s.playIds=s.playIds?ids(s.playIds):null;
  s.positions=Object.fromEntries(Object.entries(s.positions||{}).flatMap(([id,pos])=>{const k=map(id);return k?[[k,pos]]:[]}));
  const current=map((s.q||0)+','+(s.n||0));[s.q,s.n]=current?current.split(',').map(Number):[0,0];if(!current)s.pos=0;
  s.catalogVersion=2;custom=s.custom;saved=new Set(s.saved);positions=s.positions;
  localStorage.setItem('concept-radio-v1',JSON.stringify(s));
 }catch(error){console.warn('Library migration failed',error)}
}
function applyVoice(){for(const topic of library)for(const e of topic.entries)Object.assign(e,e.voices.find(v=>v.voice===voice)||e.voices[0])}
function playerMenu(){openSheet({title:'播放设置',body:'<button class="track" onclick="voiceMenu()">人声 <small>'+(voice==='lingkai'?'男声':'女声')+'</small></button><button class="track" onclick="modeMenu()">播放顺序 <small>'+mode+'</small></button>'})}
function voiceMenu(){openSheet({title:'选择人声',body:[['lingxiaorou','女声'],['lingkai','男声']].map(([id,name])=>'<button class="track" onclick="setVoice(&quot;'+id+'&quot;)">'+name+(voice===id?' ✓':'')+'</button>').join('')})}
function setVoice(value){
 const ratio=pos/duration(q,n),playing=on;
 voice=value;applyVoice();pos=positions[key()]=Math.min(duration(q,n)-.1,ratio*duration(q,n));
 sheet.close();loadTrack();audio.currentTime=pos;if(playing)audio.play().catch(playFailed);draw();
}
