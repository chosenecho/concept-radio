import { icon, escapeHtml, conceptArt, poster } from './artwork';
import { createPanels } from '../player/subtitles';
import { libraryViews } from './library';
import { topics } from './catalog';
import { mountScene } from '../illustrations/mount';
import { restore, save } from './storage';
import { adjacent, moveId } from '../player/queue';
import { bindAudio } from '../player/audio';
import { bindGestures } from '../player/gestures';
const library = topics;
const lists = topics.map((x) => x.name),
  tracks = topics.map((x) => x.entries.map((t) => t.term));
const state = restore(topics);
let {
  custom = [],
  positions = {},
  recent = [],
  q = 0,
  n = 0,
  pos = 0,
  speed = 1,
  playIds = null,
  mode = '列表循环',
  voice = 'Serena',
} = state;
const saved = new Set(state.saved || []);
let tab = 'home',
  selected = 0,
  album = -1,
  full = false,
  on = false,
  searchText = '';
function persist() {
  save(
    {
      voice,
      custom,
      saved: [...saved],
      recent,
      positions,
      q,
      n,
      pos,
      speed,
      playIds,
      mode,
    },
    topics,
  );
}
function art(i) {
  return poster(i, 'art');
}
const main = document.querySelector('main'),
  sheet = document.querySelector('dialog');
const key = () => q + ',' + n,
  duration = (i, j) => library[i].entries[j].duration,
  time = (s) =>
    Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const btn = (label, k, action, c = '') =>
  '<button class="' +
  c +
  '" aria-label="' +
  label +
  '" data-action="' +
  action +
  '">' +
  icon(k) +
  '</button>';
const toggle = () =>
  btn(
    on ? '暂停' : '播放',
    on ? 'pause' : 'play',
    'togglePlayback()',
    full ? 'go' : '',
  );
const queue = () => btn('播放队列', 'queue', 'popup()');
function rows(ids) {
  return ids
    .map((id, k) => {
      const [i, j] = id.split(',').map(Number),
        active = id === key();
      return (
        '<div class="row trackrow"><button class="track ' +
        (active ? 'active' : '') +
        '" data-action="playFrom(' +
        id +
        ')">' +
        conceptArt(i, j) +
        '<span class="num">' +
        (active ? icon('wave') : String(k + 1).padStart(2, '0')) +
        '</span><span>' +
        tracks[i][j] +
        '<small>' +
        lists[i] +
        '</small></span><small>' +
        time(duration(i, j)) +
        '</small></button><button aria-label="更多操作 ' +
        tracks[i][j] +
        '" data-action="options(' +
        id +
        ',' +
        k +
        ')">⋯</button></div>'
      );
    })
    .join('');
}
const items = (i) => tracks[i].map((_, j) => i + ',' + j);
function stage() {
  return (
    '<div class="stage"><div class="scene-frame">' +
    conceptArt(q, n, 'scene-still') +
    '<canvas width="800" height="500" role="img"></canvas></div></div>'
  );
}
const {
  playerCenter,
  playerDots,
  updateSubtitle,
  setPanel,
  seekSubtitle,
  followSubtitle,
  subtitleScrolled,
  currentPanel,
} = createPanels({
  entry: () => library[q].entries[n],
  position: () => pos,
  topicName: () => lists[q],
  stage,
  seek,
});
function player() {
  return (
    '<header class="player-top">' +
    btn('收起', 'down', 'collapse()') +
    playerDots() +
    '<button aria-label="播放设置" data-action="playerMenu()">⋯</button></header>' +
    playerCenter() +
    '<div class="player-controls"><input type=range step="0.01" aria-label="进度" max="' +
    duration(q, n) +
    '" value="' +
    pos +
    '" data-seek><div class="times"><small id="elapsed"></small><small id="total">' +
    time(duration(q, n)) +
    '</small></div><nav><button aria-label="播放速度" data-action="speedMenu()">' +
    speed +
    '×</button>' +
    btn('上一个', 'prev', 'step(-1)') +
    toggle() +
    btn('下一个', 'next', 'step(1)') +
    queue() +
    '</nav></div>'
  );
}
function views() {
  return libraryViews({
    category,
    moreFav,
    saved,
    searchText,
    custom,
    recent,
    q,
    n,
    lists,
    tracks,
    items,
  });
}
let scroll = 0;
function draw(y) {
  audio.playbackRate = speed;
  persist();
  let old = main.querySelector('section');
  if (old && !old.classList.contains('player')) {
    scroll = old.scrollTop;
  }
  scroll = y ?? scroll;
  main.innerHTML = full
    ? '<section class="player">' + player() + '</section>'
    : '<section>' +
      (album === -1
        ? tab === 'home'
          ? views().home()
          : views().mine()
        : detail()) +
      '</section><footer><i></i><button class="grow" data-action="expand()">' +
      conceptArt(q, n, 'art') +
      '<span>' +
      tracks[q][n] +
      '<small>' +
      lists[q] +
      '</small></span></button>' +
      toggle() +
      queue() +
      '</footer><div class="bottomnav"><button class="' +
      (tab === 'home' ? 'active' : '') +
      '" data-action="switchTab(&quot;home&quot;)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 10l9-7 9 7v11h-7v-7h-4v7H3z"/></svg><span>首页</span></button><button class="' +
      (tab === 'mine' ? 'active' : '') +
      '" data-action="switchTab(&quot;mine&quot;)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0z"/></svg><span>我的</span></button></div>';
  if (!full && album === -1 && tab === 'home')
    document.querySelector('#results').innerHTML = views().filtered();
  if (!full) main.firstChild.scrollTop = scroll;
  sync();
  mountScene(
    main.querySelector('.scene-frame canvas'),
    library[q].entries[n],
    audio,
    () => currentPanel() === 0,
    () => pos,
  );
}
function expand() {
  full = true;
  draw();
  main.firstChild.classList.add('enter');
}
function collapse() {
  full = false;
  draw();
}
function start(i, j, open = true) {
  sheet.close();
  if (!library[i]?.entries[j]) return;
  positions[key()] = pos;
  if (i !== q || j !== n) pos = positions[i + ',' + j] || 0;
  q = i;
  n = j;
  playAudio();
  recent = [key(), ...recent.filter((x) => x !== key())].slice(0, 50);
  if (open && !full) expand();
  else draw();
}
function step(delta) {
  const [i, j] = adjacent(playIds || items(q), key(), delta);
  start(i, j, full);
}
function popup() {
  if (!playIds) playIds = items(q).slice();
  openSheet({
    title: '播放队列 · ' + playIds.length,
    body:
      '<button data-action="queueClear()">清空其余内容</button>' +
      playIds
        .map((id, i) => {
          let [a, b] = id.split(',').map(Number);
          return (
            '<div class="queue-row"><button class="grow" data-action="selectQueue(' +
            i +
            ')">' +
            (id === key() ? '▶ ' : '') +
            tracks[a][b] +
            '<small>' +
            lists[a] +
            '</small></button><button aria-label="上移" data-action="queueMove(' +
            i +
            ',-1)">↑</button><button aria-label="下移" data-action="queueMove(' +
            i +
            ',1)">↓</button><button aria-label="移除" ' +
            (id === key() ? 'disabled' : '') +
            ' data-action="queueRemove(' +
            i +
            ')">×</button></div>'
          );
        })
        .join(''),
  });
}
sheet.onclick = (e) => {
  if (e.target === sheet) sheet.close();
};
function sync() {
  if (full) {
    main.querySelector('input').max = duration(q, n);
    document.querySelector('#total').textContent = time(duration(q, n));
    main.querySelector('input').value = pos;
    main
      .querySelector('input')
      .style.setProperty('--progress', (pos / duration(q, n)) * 100 + '%');
    document.querySelector('#elapsed').textContent = time(pos);
    updateSubtitle();
  } else
    main.querySelector('i').style.width = (pos / duration(q, n)) * 100 + '%';
}
function switchTab(t) {
  tab = t;
  album = -1;
  draw(0);
}
function showCollection() {
  album = -3;
  draw(0);
}
function saveList(i) {
  if (saved.has(i)) saved.delete(i);
  else saved.add(i);
  draw();
}
function createList() {
  openSheet({
    title: '新建歌单',
    body: '<form class="playlist-create" data-create-list><label for="playlist-name">歌单名称</label><input id="playlist-name" maxlength="30" placeholder="例如：散步时听" required><small>创建后可以从任意主题添加概念</small><button class="create-confirm" type="submit">创建歌单</button></form>',
  });
  sheet.querySelector('#playlist-name')?.focus();
}
function confirmCreateList() {
  let field = sheet.querySelector('#playlist-name'),
    name = field?.value.trim();
  if (!name) {
    field?.focus();
    return;
  }
  custom.push({ name: name.slice(0, 30), ids: [] });
  sheet.close();
  draw();
}
function listIds() {
  return album === -2
    ? custom[selected].ids
    : album === -3
      ? recent
      : items(album);
}
function playList() {
  playIds = listIds().slice();
  let [i, j] = playIds[0].split(',').map(Number);
  start(i, j);
}
function addItem(k, i, j) {
  let id = i + ',' + j;
  if (!custom[k].ids.includes(id)) custom[k].ids.push(id);
  sheet.close();
  draw();
}
function createFromSheet(i, j) {
  let name = prompt('给歌单取个名字');
  if (name && name.trim()) {
    custom.push({ name: name.trim().slice(0, 30), ids: [i + ',' + j] });
    sheet.close();
    draw();
  }
}
function openSheet(html) {
  if (sheet.open) sheet.close();
  sheet.innerHTML =
    '<header><h2>' +
    html.title +
    '</h2>' +
    btn('关闭', 'close', 'closeSheet()') +
    '</header>' +
    html.body;
  sheet.showModal();
}
function options(i, j, index) {
  let own = album === -2;
  openSheet({
    title: tracks[i][j],
    body:
      '<button class="track" data-action="addToList(' +
      i +
      ',' +
      j +
      ')">加入我的歌单</button><button class="track" data-action="enqueue(' +
      i +
      ',' +
      j +
      ',true)">下一条播放</button><button class="track" data-action="enqueue(' +
      i +
      ',' +
      j +
      ',false)">添加到队列末尾</button>' +
      (own
        ? '<button class="track" data-action="listMove(' +
          index +
          ',-1)">在歌单中上移</button><button class="track" data-action="listMove(' +
          index +
          ',1)">在歌单中下移</button><button class="track" data-action="removeFromList(' +
          index +
          ')">从歌单移除</button>'
        : ''),
  });
}
function enqueue(i, j, next) {
  if (!playIds) playIds = items(q).slice();
  let id = i + ',' + j,
    at = playIds.indexOf(id);
  if (at >= 0) playIds.splice(at, 1);
  let current = playIds.indexOf(key());
  playIds.splice(next ? current + 1 : playIds.length, 0, id);
  sheet.close();
  persist();
}
function listMove(i, d) {
  moveId(custom[selected].ids, i, d);
  sheet.close();
  persist();
  draw();
}
function removeFromList(i) {
  custom[selected].ids.splice(i, 1);
  sheet.close();
  persist();
  draw();
}
function playlistMenu() {
  openSheet({
    title: '管理歌单',
    body: '<button class="track" data-action="renameList()">重命名</button><button class="track" data-action="deleteList()">删除歌单</button>',
  });
}
function renameList() {
  let x = prompt('歌单名称', custom[selected].name);
  if (x && x.trim()) custom[selected].name = x.trim().slice(0, 30);
  sheet.close();
  persist();
  draw();
}
function deleteList() {
  if (confirm('确定删除这个歌单？')) {
    custom.splice(selected, 1);
    album = -1;
    sheet.close();
    persist();
    draw();
  }
}
function speedMenu() {
  openSheet({
    title: '播放速度',
    body: [0.75, 1, 1.25, 1.5, 1.75, 2]
      .map(
        (x) =>
          '<button class="track" data-action="setSpeed(' +
          x +
          ')">' +
          x +
          '× ' +
          (speed === x ? '✓' : '') +
          '</button>',
      )
      .join(''),
  });
}
function modeMenu() {
  openSheet({
    title: '播放顺序',
    body: ['列表循环', '单个循环', '顺序播放']
      .map(
        (x) =>
          '<button class="track" data-action="setMode(&quot;' +
          x +
          '&quot;)">' +
          x +
          (mode === x ? ' ✓' : '') +
          '</button>',
      )
      .join(''),
  });
}
function setMode(x) {
  mode = x;
  sheet.close();
  persist();
  draw();
}
function queueMove(i, d) {
  moveId(playIds, i, d);
  persist();
  popup();
}
function queueRemove(i) {
  if (playIds[i] === key()) return;
  playIds.splice(i, 1);
  persist();
  popup();
}
function queueClear() {
  playIds = [key()];
  persist();
  popup();
}
function selectQueue(i) {
  let [a, b] = playIds[i].split(',').map(Number);
  start(a, b, true);
}
function playFrom(i, j) {
  playIds =
    album >= 0
      ? items(album).slice()
      : album === -2
        ? custom[selected].ids.slice()
        : album === -3
          ? recent.slice()
          : items(i).slice();
  start(i, j);
}
function addToList(i = q, j = n) {
  let id = i + ',' + j;
  openSheet({
    title: '加入歌单',
    body:
      (custom.length
        ? custom
            .map(
              (x, k) =>
                '<button class="track" data-action="addItem(' +
                k +
                ',' +
                i +
                ',' +
                j +
                ')">' +
                escapeHtml(x.name) +
                '<small>' +
                (x.ids.includes(id) ? '已添加' : x.ids.length + ' 个概念') +
                '</small></button>',
            )
            .join('')
        : '<p>还没有歌单，先创建一个</p>') +
      '<button class="track" data-action="createFromSheet(' +
      i +
      ',' +
      j +
      ')">＋ 新建歌单</button>',
  });
}
function searchUpdate() {
  searchText = document.querySelector('#search').value;
  document.querySelector('#results').innerHTML = views().filtered();
}
function clearSearch() {
  searchText = '';
  document.querySelector('#search').value = '';
  document.querySelector('#results').innerHTML = views().filtered();
}
function detail() {
  let ids = listIds(),
    name =
      album === -2
        ? custom[selected].name
        : album === -3
          ? '最近收听'
          : lists[album];
  return (
    '<header>' +
    btn('返回', 'back', 'back()') +
    '<b>' +
    (album >= 0 ? '主题' : album === -2 ? '歌单' : '最近收听') +
    '</b>' +
    (album >= 0
      ? '<button aria-label="' +
        (saved.has(album) ? '取消收藏主题' : '收藏主题') +
        '" data-action="saveList(' +
        album +
        ')">' +
        icon('heart', saved.has(album)) +
        '</button>'
      : album === -2
        ? '<button aria-label="管理歌单" data-action="playlistMenu()">⋯</button>'
        : '<span></span>') +
    '</header><div class="row hero">' +
    art(album >= 0 ? album : q) +
    '<div><h2>' +
    escapeHtml(name) +
    '</h2><small>' +
    ids.length +
    ' 个概念</small></div></div>' +
    (ids.length
      ? '<button class="play-all" data-action="playList()"><span class="round">' +
        icon('play') +
        '</span><span><b>播放全部</b><small>从第一个概念开始</small></span></button>' +
        rows(ids)
      : '<p class="empty">这里还没有概念，到首页选择并加入歌单吧</p>')
  );
}
let category = 0,
  moreFav = false;
const audio = document.querySelector('audio');
function loadTrack() {
  const entry = library[q].entries[n];
  if (audio.getAttribute('src') !== entry.url || audio.error) {
    audio.src = entry.url;
    audio.currentTime = pos;
  }
  audio.playbackRate = speed;
}
function playAudio() {
  loadTrack();
  on = true;
  audio.play().catch((error) => {
    if (error.name !== 'AbortError') playFailed();
  });
}
function playFailed() {
  if (!on) return;
  on = false;
  draw();
  openSheet({
    title: '音频加载失败',
    body: '<button data-action="retry()">重新播放</button>',
  });
}
function togglePlayback() {
  if (!on) return start(q, n, false);
  audio.pause();
  on = false;
  draw();
}
function seek(seconds) {
  loadTrack();
  audio.currentTime = seconds;

  pos = positions[key()] = seconds;
  sync();
  persist();
}
bindAudio(audio, {
  fail: playFailed,
  loaded(duration) {
    library[q].entries[n].duration = duration;
    sync();
  },
  update(time) {
    pos = positions[key()] = time;
    sync();
  },
  pause() {
    if (on) {
      on = false;
      draw();
    }
  },
  play() {
    if (!on) {
      on = true;
      draw();
    }
  },
  end() {
    pos = positions[key()] = 0;
    audio.currentTime = 0;
    const ids = playIds || items(q);
    if (mode === '单个循环') playAudio();
    else if (mode === '顺序播放' && ids.at(-1) === key()) {
      on = false;
      draw();
    } else step(1);
  },
});
setInterval(() => {
  if (on) persist();
}, 3000);
window.addEventListener('pagehide', () => {
  if (library) persist();
});

function applyVoice() {
  for (const topic of library)
    for (const e of topic.entries)
      Object.assign(e, e.voices.find((v) => v.voice === voice) || e.voices[0]);
}
function playerMenu() {
  openSheet({
    title: '播放设置',
    body:
      '<button class="track" data-action="voiceMenu()">人声 <small>' +
      (voice === 'Ryan' ? '男声 · Ryan' : '女声 · Serena') +
      '</small></button><button class="track" data-action="modeMenu()">播放顺序 <small>' +
      mode +
      '</small></button>',
  });
}
function voiceMenu() {
  openSheet({
    title: '选择人声',
    body: [
      ['Serena', '女声 · Serena'],
      ['Ryan', '男声 · Ryan'],
    ]
      .map(
        ([id, name]) =>
          '<button class="track" data-action="setVoice(&quot;' +
          id +
          '&quot;)">' +
          name +
          (voice === id ? ' ✓' : '') +
          '</button>',
      )
      .join(''),
  });
}
function setVoice(value) {
  const ratio = pos / duration(q, n),
    playing = on;
  voice = value;
  applyVoice();
  pos = positions[key()] = Math.min(
    duration(q, n) - 0.1,
    ratio * duration(q, n),
  );
  sheet.close();
  loadTrack();
  audio.currentTime = pos;
  if (playing) audio.play().catch(playFailed);
  draw();
}

const actions = {
  addItem,
  addToList,
  clearSearch,
  collapse,
  createFromSheet,
  createList,
  deleteList,
  enqueue,
  expand,
  followSubtitle,
  listMove,
  modeMenu,
  options,
  playFrom,
  playList,
  playerMenu,
  playlistMenu,
  popup,
  queueClear,
  queueMove,
  queueRemove,
  removeFromList,
  renameList,
  saveList,
  seekSubtitle,
  selectQueue,
  setMode,
  setPanel,
  setVoice,
  showCollection,
  speedMenu,
  start,
  step,
  switchTab,
  togglePlayback,
  voiceMenu,
  back() {
    album = -1;
    draw(0);
  },
  closeSheet() {
    sheet.close();
  },
  retry() {
    sheet.close();
    togglePlayback();
  },
  resetSearch() {
    category = 0;
    searchText = '';
    switchTab('home');
  },
  openTopic(i) {
    album = i;
    draw(0);
  },
  filterBy(i) {
    category = i;
    draw(0);
  },
  toggleFav() {
    moreFav = !moreFav;
    draw();
  },
  openList(i) {
    selected = i;
    album = -2;
    draw(0);
  },
  setSpeed(x) {
    speed = x;
    sheet.close();
    draw();
  },
};
document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  const [, name, args] = action.match(/^(\w+)\((.*)\)$/);
  if (Object.hasOwn(actions, name))
    actions[name](...JSON.parse('[' + args + ']'));
});
document.addEventListener('input', (event) => {
  if (event.target.matches('[data-seek]')) seek(+event.target.value);
  if (event.target.matches('[data-search]')) searchUpdate();
});
document.addEventListener('submit', (event) => {
  if (event.target.matches('[data-create-list]')) {
    event.preventDefault();
    confirmCreateList();
  }
});
document.addEventListener(
  'scroll',
  (event) => {
    if (event.target.matches?.('[data-subtitles]')) subtitleScrolled();
  },
  true,
);
bindGestures(main, () => full, currentPanel, setPanel, expand);
applyVoice();
draw();
