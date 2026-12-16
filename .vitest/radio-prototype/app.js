const names = ['稀缺与机会成本','边际效用与边际成本','供需均衡与价格信号','通货膨胀与购买力'];
const albums = ['选择的代价','市场的脉搏'];
const $ = id => document.getElementById(id);
let saved;
try { saved = JSON.parse(localStorage.getItem('concept-radio-demo') || '{}'); } catch { saved = {}; }
let favs = saved.favs || [], albumFavs = saved.albums || [], lists = saved.lists || [];
let n = 0, albumIndex = 0, playing = false, tick = 0, recent = saved.recent || [];
let page = 'home', previous = 'home', selectedCategory = 0, activeList = null, queue = [0,1,2,3];
let targetTrack = null, editingList = null, searchReturn = 'home';
const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
 heart:'<path d="M20.8 5.6a5.4 5.4 0 0 0-7.6 0L12 6.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 22l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/>',
 home:'<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3Z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2"/>',
 play:'<path d="m8 4 12 8-12 8Z"/>', pause:'<path d="M8 4v16M16 4v16"/>',
 plus:'<path d="M12 4v16M4 12h16"/>', back:'<path d="m15 5-7 7 7 7"/>', down:'<path d="m5 9 7 7 7-7"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 next:'<path d="M2 5 11 12 2 19Zm11 0 9 7-9 7Z"/>', prev:'<path d="m22 5-9 7 9 7Zm-11 0-9 7 9 7Z"/>',
 list:'<path d="M4 6h16M4 12h10M4 18h10M19 14v8M15 18h8"/>',
 queue:'<path d="M4 6h12M4 12h10M4 18h7"/><path d="m17 15 5 3-5 3z" fill="currentColor" stroke="none"/>'
};
function icon(name) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'; }
function button(action, label, symbol, extra='') { return '<button type="button" data-action="'+action+'" aria-label="'+label+'" '+extra+'>'+icon(symbol)+'</button>'; }
function cover(i, cls='') { return '<div class="cover '+(i ? 'blue ' : '')+cls+'"><span>CONCEPT RADIO</span><b>0'+(i+1)+'</b></div>'; }
function card(i) { return '<div class="song"><button class="song-main" data-action="track" data-id="'+i+'">'+cover(i>>1)+'<span><strong>'+names[i]+'</strong><small>'+albums[i>>1]+' · 演示</small></span></button>'+button('options','更多操作','more','data-id="'+i+'"')+'</div>'; }
function save() { localStorage.setItem('concept-radio-demo',JSON.stringify({favs,albums:albumFavs,lists,recent})); }
function notice(message) { $('notice').textContent=message; $('notice').classList.add('visible'); clearTimeout(notice.timer); notice.timer=setTimeout(()=>$('notice').classList.remove('visible'),1800); }
function show(id) {
 page=id;
 ['home','mine','albumPage','player','search','listPage'].forEach(x=>$(x).classList.toggle('hide',x!==id));
 document.querySelector('main').classList.toggle('player-open',id==='player');
 document.querySelector('.mini').classList.toggle('hide',id==='player');
 document.querySelector('nav').classList.toggle('hide',id==='player');
 $('ht').classList.toggle('sel',id!=='mine'&&id!=='listPage'); $('mt').classList.toggle('sel',id==='mine'||id==='listPage');
}
function category(i) {
 selectedCategory=i;
 $('songs').innerHTML=i===0?[0,1,2,3].map(card).join(''):'<p class="muted empty">该分类暂无演示内容</p>';
 document.querySelectorAll('#categories button').forEach((b,j)=>b.classList.toggle('chosen',i===j));
}
function album(i) {
 albumIndex=i; $('atitle').textContent=albums[i]; $('acover').outerHTML=cover(i,'big');
 document.querySelector('#albumPage .big').id='acover';
 $('alist').innerHTML=[i*2,i*2+1].map(card).join(''); updateAlbum(); show('albumPage');
}
function updateAlbum() { $('collectAlbum').textContent=albumFavs.includes(albumIndex)?'已收藏专辑':'收藏专辑'; $('collectAlbum').classList.toggle('chosen',albumFavs.includes(albumIndex)); }
function updatePlayer() {
 $('ptitle').textContent=names[n]; $('mtitle').textContent=names[n]; $('from').innerHTML=albums[n>>1]+'<small>经济学</small><small>概念</small>';
 $('play').innerHTML=icon(playing?'pause':'play'); $('mplay').innerHTML=icon(playing?'pause':'play');
 $('play').setAttribute('aria-label',playing?'暂停':'播放'); $('mplay').setAttribute('aria-label',playing?'暂停':'播放');
 $('likeTrack').classList.toggle('liked',favs.includes(n)); $('likeTrack').setAttribute('aria-label',favs.includes(n)?'取消喜欢':'喜欢这个概念');
 $('pcover').className='cover big '+(n>1?'blue':''); $('pcover').querySelector('b').textContent='0'+((n>>1)+1);
 document.querySelector('.mini .cover').className='cover '+(n>1?'blue':'');
 document.querySelector('.mini .cover b').textContent='0'+((n>>1)+1);
 updateTime();
 if($('playerCaption')) $('playerCaption').textContent=['每一次选择，都意味着放弃另一种可能。','多做一点，是否真的更好？','价格的变化，连接着买卖双方的选择。','同样的钱，为什么能买到的东西变少了？'][n];
}
function updateTime() { $('progress').value=tick; $('progress').style.setProperty('--pos',tick/42*100+'%'); $('time').innerHTML='<span>00:'+String(tick).padStart(2,'0')+'</span><span>00:42</span>'; }
function play(i) {
 if(page!=='player') previous=page;
 if(page==='albumPage') queue=[albumIndex*2,albumIndex*2+1];
 else if(page==='listPage') queue=listTracks().slice();
 else if(page!=='player') queue=[0,1,2,3];
 n=i; tick=0; playing=true; recent=[i,...recent.filter(x=>x!==i)]; save(); show('player'); updatePlayer();
}
function step(d) { const idx=queue.indexOf(n); play(queue[(idx+d+queue.length)%queue.length]??n); }
function toggle() { playing=!playing; updatePlayer(); }
function favorite(i=n) { favs=favs.includes(i)?favs.filter(x=>x!==i):[...favs,i]; save(); updatePlayer(); renderMine(); if(page==='listPage')renderList(); notice(favs.includes(i)?'已加入我喜欢的':'已取消喜欢'); }
function renderMine() {
 $('favs').innerHTML='<button class="library-row" data-action="liked"><span class="library-icon">'+icon('heart')+'</span><span><strong>我喜欢的</strong><small>'+favs.length+' 个概念</small></span><span class="arrow">›</span></button>';
 $('savedAlbums').innerHTML=albumFavs.length?albumFavs.map(i=>'<button class="library-row" data-action="album" data-id="'+i+'">'+cover(i)+'<span><strong>'+albums[i]+'</strong><small>2 个概念</small></span><span class="arrow">›</span></button>').join(''):'<p class="muted empty">喜欢的主题，可以整张收藏</p>';
 $('myLists').innerHTML=lists.length?lists.map(l=>'<button class="library-row" data-action="open-list" data-id="'+l.id+'"><span class="library-icon">'+icon('list')+'</span><span><strong>'+esc(l.name)+'</strong><small>'+l.tracks.length+' 个概念</small></span><span class="arrow">›</span></button>').join(''):'<p class="muted empty">把喜欢的概念，整理成自己的歌单</p>';
 $('recent').innerHTML=recent.slice(0,4).map(card).join('')||'<p class="muted empty">还没有播放记录</p>';
}
function listTracks() { return activeList==='liked'?favs:lists.find(l=>l.id===activeList)?.tracks||[]; }
function renderList() {
 const liked=activeList==='liked', list=lists.find(l=>l.id===activeList);
 $('listTitle').textContent=liked?'我喜欢的':list?.name||''; $('listCount').textContent=listTracks().length+' 个概念';
 $('listTools').innerHTML=liked?'':button('rename','重命名歌单','more');
 $('listSongs').innerHTML=listTracks().map(card).join('')||'<p class="muted empty">在概念旁点「···」，就能加入歌单</p>';
 $('deleteList').classList.toggle('hide',liked); $('playList').disabled=!listTracks().length;
}
function openList(id) { activeList=id; renderList(); show('listPage'); }
function search() {
 searchReturn=page; show('search'); $('query').value=''; $('results').innerHTML='<p class="muted empty">搜索概念名称或专辑名称</p>';
 setTimeout(()=>$('query').focus(),30);
}
function searchResults() {
 const q=$('query').value.trim().toLowerCase();
 if(!q){$('results').innerHTML='<p class="muted empty">搜索概念名称或专辑名称</p>';return;}
 const tracks=names.map((v,i)=>v.toLowerCase().includes(q)?card(i):'').join('');
 const matches=albums.map((v,i)=>v.includes(q)?'<button class="library-row" data-action="album" data-id="'+i+'">'+cover(i)+'<span><strong>'+v+'</strong><small>专辑 · 2 个概念</small></span></button>':'').join('');
 $('results').innerHTML=(matches?'<h2>专辑</h2>'+matches:'')+(tracks?'<h2>概念</h2>'+tracks:'')||'<p class="muted empty">没有找到相关内容</p>';
}
function sheet(html) { $('sheetBody').innerHTML=html; $('sheet').showModal(); }
function options(i) {
 targetTrack=i;
 const removable=page==='listPage';
 sheet('<h2>'+names[i]+'</h2><button class="sheet-row" data-action="like-option">'+(favs.includes(i)?'取消喜欢':'加入我喜欢的')+'</button><button class="sheet-row" data-action="choose-list">加入歌单</button>'+(removable?'<button class="sheet-row danger" data-action="remove-track">从当前列表移除</button>':''));
}
function chooseList() {
 $('sheetBody').innerHTML='<h2>加入歌单</h2>'+lists.map(l=>'<button class="sheet-row" data-action="add-to-list" data-id="'+l.id+'">'+esc(l.name)+(l.tracks.includes(targetTrack)?' <small>已添加</small>':'')+'</button>').join('')+'<button class="sheet-row accent" data-action="create-for-track">＋ 新建歌单</button>';
}
function listForm(id=null, addTrack=null) {
 editingList=id; targetTrack=addTrack; $('sheet').close();
 $('formTitle').textContent=id?'重命名歌单':'新建歌单'; $('listName').value=id?lists.find(l=>l.id===id).name:''; $('formError').textContent='';
 $('nameDialog').showModal(); setTimeout(()=>$('listName').focus(),30);
}
document.addEventListener('click',event=>{
 const el=event.target.closest('[data-action]'); if(!el)return;
 const action=el.dataset.action, id=el.dataset.id;
 if(action==='search')search();
 if(action==='track')play(+id);
 if(action==='album')album(+id);
 if(action==='options')options(+id);
 if(action==='liked')openList('liked');
 if(action==='open-list')openList(id);
 if(action==='create')listForm();
 if(action==='rename')listForm(activeList);
 if(action==='close-sheet')$('sheet').close();
 if(action==='like-option'){favorite(targetTrack);$('sheet').close();}
 if(action==='choose-list')chooseList();
 if(action==='create-for-track')listForm(null,targetTrack);
 if(action==='add-to-list'){
   const list=lists.find(l=>l.id===id);
   if(!list.tracks.includes(targetTrack)){list.tracks.push(targetTrack);save();renderMine();notice('已加入「'+list.name+'」');}else notice('这个概念已经在歌单里');
   $('sheet').close();
 }
 if(action==='remove-track'){
   if(activeList==='liked')favs=favs.filter(x=>x!==targetTrack);
   else {const list=lists.find(l=>l.id===activeList); list.tracks=list.tracks.filter(x=>x!==targetTrack);}
   save();renderMine();renderList();updatePlayer();$('sheet').close();
 }
});
$('nameForm').onsubmit=event=>{
 event.preventDefault(); const name=$('listName').value.trim();
 if(!name){$('formError').textContent='给歌单起个名字吧';return;}
 if(lists.some(l=>l.id!==editingList&&l.name===name)){$('formError').textContent='已经有同名歌单了';return;}
 if(editingList)lists.find(l=>l.id===editingList).name=name;
 else lists.push({id:crypto.randomUUID(),name,tracks:targetTrack===null?[]:[targetTrack]});
 save();renderMine();if(page==='listPage')renderList();$('nameDialog').close();notice(editingList?'歌单已重命名':'歌单已创建');
};
$('deleteList').onclick=()=>{$('confirmDelete').showModal();};
$('confirmYes').onclick=()=>{lists=lists.filter(l=>l.id!==activeList);save();renderMine();$('confirmDelete').close();show('mine');notice('歌单已删除');};
$('query').oninput=searchResults;
$('progress').oninput=event=>{tick=+event.target.value;updateTime();};
$('collectAlbum').onclick=()=>{albumFavs=albumFavs.includes(albumIndex)?albumFavs.filter(i=>i!==albumIndex):[...albumFavs,albumIndex];save();updateAlbum();renderMine();};
$('playList').onclick=()=>{if(listTracks().length)play(listTracks()[0]);};
function tab(id) {if(id==='mine')renderMine();show(id);}
document.querySelector('.mini').onclick=event=>{if(event.target.closest('#mplay'))return;previous=page;show('player');updatePlayer();};
document.querySelector('#home header').innerHTML='<b>概念电台</b>'+button('search','搜索','search');
document.querySelector('#home input[type=search]').remove(); document.querySelector('#search header button').onclick=()=>show(searchReturn);
document.querySelector('#player').innerHTML='<header><button aria-label="收起播放器" onclick="show(previous)">'+icon('down')+'</button><span class="player-label">概念电台 · 演示播放</span><button aria-label="更多操作" onclick="options(n)">'+icon('more')+'</button></header><div id="pcover" class="cover big"><span>CONCEPT RADIO</span><b>01</b></div><div class="track-info"><div class="track-heading"><h1 id="ptitle"></h1><button id="likeTrack" aria-label="喜欢这个概念" onclick="favorite()">'+icon('heart')+'</button></div><button class="album-link" id="from" onclick="album(n>>1)"></button><p id="playerCaption"></p></div><div class="transport"><input id="progress" aria-label="播放进度" type="range" min="0" max="42" value="0"><div id="time"></div><div class="controls"><button aria-label="加入歌单" onclick="targetTrack=n;sheet(String());chooseList()">'+icon('list')+'</button><button aria-label="上一个概念" onclick="step(-1)">'+icon('prev')+'</button><button id="play" aria-label="播放" onclick="toggle()">'+icon('play')+'</button><button aria-label="下一个概念" onclick="step(1)">'+icon('next')+'</button><button aria-label="播放队列" onclick="showQueue()">'+icon('queue')+'</button></div></div>';
$('progress').oninput=event=>{tick=+event.target.value;updateTime();};
function showQueue(){sheet('<h2>播放队列</h2>'+queue.map(i=>'<button class="sheet-row" onclick="closeSheet();play('+i+')">'+(i===n?'▶　':'')+names[i]+'</button>').join(''));}
$('ht').innerHTML=icon('home')+'<span>首页</span>'; $('mt').innerHTML=icon('user')+'<span>我的</span>';
document.querySelector('.mini .title .muted').textContent='演示播放 · 无音频';
document.querySelectorAll('.album').forEach((el,i)=>{el.setAttribute('role','button');el.tabIndex=0;el.onkeydown=e=>{if(e.key==='Enter')album(i);};});
renderMine();category(0);updatePlayer();
setInterval(()=>{if(playing){if(tick<42)tick++;else playing=false;updatePlayer();}},1000);

function closeSheet(){document.getElementById("sheet").close();}

// Each player view has its own controls and shares playback state.
const playerPages=document.createElement('div');
playerPages.className='player-pages';
playerPages.innerHTML='<div class="player-panels"><div class="player-panel cover-panel" aria-label="封面页"></div><div class="player-panel text-panel" aria-label="正文页"><div class="text-heading"><h2 id="textTitle"></h2><p id="textAlbum"></p></div><div id="conceptText" tabindex="0" aria-label="概念正文"></div></div></div>';
$('player').insertBefore(playerPages,$('pcover'));
playerPages.querySelector('.cover-panel').append($('pcover'),document.querySelector('#player .track-info'));
const textPlay=document.createElement('button');
textPlay.id='textPlay';textPlay.hidden=true;textPlay.onclick=()=>toggle();
$('player').append(textPlay);
const panelDots=document.querySelector('.player-label');
panelDots.className='player-dots';
panelDots.innerHTML='<button aria-label="切换到封面页" onclick="setPlayerPanel(0)"></button><button aria-label="切换到正文页" onclick="setPlayerPanel(1)"></button>';
let playerPanel=0;
const panels=playerPages.firstElementChild;
function setPlayerPanel(index){
 playerPanel=Math.max(0,Math.min(1,index));
 $('player').classList.toggle('reading',playerPanel===1);
 document.querySelector('#player .transport').hidden=playerPanel===1;
 textPlay.hidden=playerPanel!==1;
 panels.style.transform='translateX(-'+playerPanel*50+'%)';
 [...panelDots.children].forEach((dot,i)=>{dot.setAttribute('aria-pressed',String(i===playerPanel));});
 [...panels.children].forEach((panel,i)=>{panel.inert=i!==playerPanel;panel.setAttribute('aria-hidden',String(i!==playerPanel));});
}
const demoParagraphs=[
 ['资源有限，我们无法同时拥有所有选择。','机会成本，是为了一个选择而放弃的最佳替代选择的价值。','花一个小时读书，也意味着放弃用这一小时散步或休息。','理解机会成本，可以帮助我们更清楚地比较选择。'],
 ['每多做一点，带来的额外收益叫作边际效用。','多做这一点付出的额外代价，叫作边际成本。','比较这两者，可以帮助我们决定是否继续。'],
 ['需求表达买方愿意购买多少，供给表达卖方愿意提供多少。','价格影响双方的选择，也传递资源稀缺的信息。','供给量与需求量相等时，对应的价格称为均衡价格。'],
 ['通货膨胀，是一段时间内总体价格水平持续上涨的现象。','当价格上涨，同样数量的钱通常能买到的东西会变少。','观察购买力，需要同时考虑价格和收入的变化。']
];
const originalUpdatePlayer=updatePlayer;
updatePlayer=function(){
 originalUpdatePlayer();
 textPlay.innerHTML=icon(playing?'pause':'play');
 textPlay.setAttribute('aria-label',playing?'暂停':'播放');
 if($('textTitle').textContent!==names[n]){
  $('textTitle').textContent=names[n];$('textAlbum').textContent=albums[n>>1];
  $('conceptText').innerHTML=demoParagraphs[n].map(text=>'<p>'+esc(text)+'</p>').join('');
  $('conceptText').scrollTop=0;
 }
};
let swipe=null;
playerPages.style.touchAction='pan-y';
playerPages.addEventListener('pointerdown',event=>{
 if(!event.isPrimary||event.button!==0||event.target.closest('button,a,input'))return;
 swipe={id:event.pointerId,x:event.clientX,y:event.clientY,dx:0,dragging:false,vertical:false};
});
playerPages.addEventListener('pointermove',event=>{
 if(!swipe||event.pointerId!==swipe.id||swipe.vertical)return;
 const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y;
 if(!swipe.dragging){
  if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){swipe.vertical=true;return;}
  if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy))return;
  swipe.dragging=true;playerPages.setPointerCapture(event.pointerId);panels.style.transition='none';
 }
 swipe.dx=dx;
 const movement=(playerPanel===0&&dx>0)||(playerPanel===1&&dx<0)?dx*.18:dx;
 panels.style.transform='translateX(calc(-'+playerPanel*50+'% + '+movement+'px))';
});
function finishSwipe(event){
 if(!swipe||event.pointerId!==swipe.id)return;
 const change=event.type==='pointerup'&&swipe.dragging&&Math.abs(swipe.dx)>Math.max(35,playerPages.clientWidth*.12);
 panels.style.transition='';setPlayerPanel(playerPanel+(change?(swipe.dx<0?1:-1):0));swipe=null;
}
playerPages.addEventListener('pointerup',finishSwipe);
playerPages.addEventListener('pointercancel',finishSwipe);
playerPages.addEventListener('lostpointercapture',finishSwipe);
setPlayerPanel(0);updatePlayer();
if(location.hash==='#player'){show('player');updatePlayer();}
