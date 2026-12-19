import { icon } from './artwork';
import { topics } from './catalog';
import { createStorage } from './storage';
import { navigation } from './navigation';
import { menus } from './menus';
import { libraryViews } from './library';
import { items, lists, tracks, renderPage, time, stage } from './views';
import { createPlayback } from '../player/playback';
import { createPanels } from '../player/subtitles';
import { bindGestures } from '../player/gestures';
import { mountScene } from '../illustrations/mount';

const main = document.querySelector('main');
const sheet = document.querySelector('dialog');
const audio = document.querySelector('audio');
const nav = navigation(main, sheet);
const storage = createStorage(topics, () => {
  if (document.querySelector('.storage-warning')) return;
  document.body.insertAdjacentHTML(
    'afterbegin',
    '<div class="storage-warning" role="alert">无法保存本地记录，本次进度可能丢失</div>',
  );
});
const state = storage.restore();
const ui = {
  tab: 'home',
  album: -1,
  selected: 0,
  full: false,
  searchText: '',
  category: 0,
  moreFav: false,
};
const playback = createPlayback({
  topics,
  state,
  storage,
  audio,
  sync,
  status,
  render(open) {
    if (open && !ui.full) expand();
    else draw();
  },
  failed() {
    nav.openSheet({
      title: '音频加载失败',
      body: '<button data-action="retry()">重新播放</button>',
    });
  },
});
const panels = createPanels({
  entry: playback.entry,
  position: () => state.pos,
  topicName: () => lists[state.q],
  stage: () => stage(state.q, state.n),
  seek: playback.seek,
});

const message = document.createElement('small');
message.className = 'playback-status';
message.setAttribute('role', 'status');
const statuses = {
  loading: '正在加载',
  buffering: '缓冲中',
  seeking: '正在定位',
  error: '音频加载失败',
};
function status(phase, active) {
  main.dataset.playback = phase;
  message.hidden = !statuses[phase];
  message.textContent = statuses[phase] ?? '';
  const toggle = main.querySelector('[data-action="togglePlayback()"]');
  if (toggle) {
    toggle.setAttribute('aria-label', active ? '暂停' : '播放');
    toggle.innerHTML = icon(active ? 'pause' : 'play');
  }
}

let preview = null;
function sync() {
  const duration = playback.entry().duration;
  const value = preview ?? state.pos;
  const progress = (value / duration) * 100 + '%';
  if (ui.full) {
    const input = main.querySelector('[data-seek]');
    input.max = duration;
    if (preview === null) input.value = state.pos;
    input.style.setProperty('--progress', progress);
    main.querySelector('#elapsed').textContent = time(value);
    main.querySelector('#total').textContent = time(duration);
    panels.updateSubtitle();
  } else main.querySelector('footer i').style.width = progress;
}
function listIds() {
  if (ui.album === -2) return state.custom[ui.selected].ids;
  if (ui.album === -3) return state.recent;
  return items(ui.album);
}
function results() {
  const target = main.querySelector('#results');
  if (!target) return;
  const old = target.querySelector('.filters')?.scrollLeft ?? 0;
  target.innerHTML = libraryViews({
    ...ui,
    ...state,
    lists,
    tracks,
    items,
  }).filtered();
  const bar = target.querySelector('.filters');
  const selected = bar.querySelector('[aria-pressed=true]');
  bar.scrollLeft = old;
  const bounds = bar.getBoundingClientRect();
  const rect = selected.getBoundingClientRect();
  if (rect.left < bounds.left) bar.scrollLeft += rect.left - bounds.left;
  if (rect.right > bounds.right) bar.scrollLeft += rect.right - bounds.right;
}

const scroll = new Map();
function draw(top) {
  preview = null;
  const old = main.querySelector('section');
  if (old?.dataset.page) scroll.set(old.dataset.page, old.scrollTop);
  const action = nav.source();
  panels.remember();
  main.innerHTML = renderPage(
    state,
    ui,
    panels,
    playback.media.active,
    listIds,
  );
  main.append(message);
  if (!ui.full) {
    results();
    const page =
      ui.tab + '/' + ui.album + '/' + (ui.album === -2 ? ui.selected : '');
    main.firstChild.dataset.page = page;
    main.firstChild.scrollTop = top ?? scroll.get(page) ?? 0;
  } else panels.restore();
  sync();
  status(playback.media.phase, playback.media.active);
  if (action && !sheet.open) nav.focus(action, 'section button');
  mountScene(
    main.querySelector('.scene-frame canvas'),
    playback.entry(),
    audio,
    () => panels.currentPanel() === 0,
    () => state.pos,
  );
}
function expand() {
  if (ui.full) return;
  nav.push(() => {
    ui.full = false;
    draw();
  });
  ui.full = true;
  draw();
  main.firstChild.classList.add('enter');
  nav.focus('collapse()');
}
function detail(album, selected = 0) {
  nav.push(() => {
    ui.album = -1;
    draw();
  });
  ui.album = album;
  ui.selected = selected;
  draw(0);
  nav.focus('back()');
}
function switchTab(tab) {
  if (ui.album !== -1) nav.back();
  ui.tab = tab;
  draw();
}

const actions = {
  ...menus({ state, ui, sheet, nav, playback, storage, draw }),
  setPanel: panels.setPanel,
  seekSubtitle: panels.seekSubtitle,
  followSubtitle: panels.followSubtitle,
  start: playback.start,
  step: playback.step,
  togglePlayback: playback.togglePlayback,
  back: nav.back,
  collapse: nav.back,
  expand,
  switchTab,
  openTopic(i) {
    detail(i);
  },
  openList(i) {
    detail(-2, i);
  },
  showCollection() {
    detail(-3);
  },
  playList() {
    state.playIds = listIds().slice();
    playback.start(...state.playIds[0].split(',').map(Number));
  },
  playFrom(i, j) {
    state.playIds = ui.album === -1 ? items(i) : listIds().slice();
    playback.start(i, j);
  },
  saveList(i) {
    if (state.saved.has(i)) state.saved.delete(i);
    else state.saved.add(i);
    storage.save(state);
    draw();
  },
  toggleFav() {
    ui.moreFav = !ui.moreFav;
    draw();
  },
  resetSearch() {
    ui.category = 0;
    ui.searchText = '';
    switchTab('home');
  },
  clearSearch() {
    const input = main.querySelector('#search');
    input.value = ui.searchText = '';
    results();
    input.focus();
  },
  filterBy(i) {
    ui.category = i;
    draw(0);
  },
};
document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  const [, name, args] = action.match(/^(\w+)\((.*)\)$/);
  if (Object.hasOwn(actions, name))
    actions[name](...JSON.parse('[' + args + ']'));
});
main.addEventListener('input', ({ target }) => {
  if (target.matches('[data-seek]')) {
    preview = target.valueAsNumber;
    sync();
  }
  if (target.matches('[data-search]')) {
    ui.searchText = target.value;
    results();
  }
});
main.addEventListener('change', ({ target }) => {
  if (!target.matches('[data-seek]')) return;
  preview = null;
  playback.seek(target.valueAsNumber);
});
main.addEventListener('pointercancel', () => {
  if (preview !== null) {
    preview = null;
    sync();
  }
});
sheet.addEventListener('submit', (event) => {
  if (event.target.matches('[data-create-list]')) {
    event.preventDefault();
    actions.confirmCreateList();
  }
});
bindGestures(main, () => ui.full, panels.currentPanel, panels.setPanel, expand);
setInterval(() => {
  if (playback.media.active) playback.checkpoint();
}, 3000);
window.addEventListener('pagehide', playback.checkpoint);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) playback.checkpoint();
});
draw();
