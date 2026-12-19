import { escapeHtml } from './artwork';
import { tracks, lists } from './views';
import { speeds, modes } from './storage';
import { moveId } from '../player/queue';

export function menus({ state, ui, sheet, nav, playback, storage, draw }) {
  const { openSheet, closeSheet } = nav;
  const { key, start } = playback;
  const { custom } = state;
  const persist = () => storage.save(state);
  function changed() {
    closeSheet();
    persist();
    if (!ui.full) draw();
  }
  const contains = (ids, row) =>
    ids.some((value) => storage.concept(value) === storage.concept(row));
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
    changed();
  }
  function addItem(k, i, j) {
    let id = i + ',' + j;
    if (!contains(custom[k].ids, id)) custom[k].ids.push(id);
    changed();
  }
  function createFromSheet(i, j) {
    let name = prompt('给歌单取个名字');
    if (name && name.trim()) {
      custom.push({ name: name.trim().slice(0, 30), ids: [i + ',' + j] });
      changed();
    }
  }
  function options(i, j, index) {
    let own = ui.album === -2;
    openSheet({
      title: escapeHtml(tracks[i][j]),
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
  function listMove(i, d) {
    moveId(custom[ui.selected].ids, i, d);
    changed();
  }
  function removeFromList(i) {
    custom[ui.selected].ids.splice(i, 1);
    changed();
  }
  function playlistMenu() {
    openSheet({
      title: '管理歌单',
      body: '<button class="track" data-action="renameList()">重命名</button><button class="track" data-action="deleteList()">删除歌单</button>',
    });
  }
  function renameList() {
    let x = prompt('歌单名称', custom[ui.selected].name);
    if (x && x.trim()) custom[ui.selected].name = x.trim().slice(0, 30);
    changed();
  }
  function deleteList() {
    if (!confirm('确定删除这个歌单？')) return;
    closeSheet();
    custom.splice(ui.selected, 1);
    persist();
    nav.back();
  }
  function addToList(i = state.q, j = state.n) {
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
                  (contains(x.ids, id) ? '已添加' : x.ids.length + ' 个概念') +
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
  function popup() {
    openSheet({
      title: '播放队列 · ' + state.playIds.length,
      body:
        '<button data-action="queueClear()">清空其余内容</button>' +
        state.playIds
          .map((id, i) => {
            let [a, b] = id.split(',').map(Number);
            return (
              '<div class="queue-row"><button class="grow" data-action="selectQueue(' +
              i +
              ')">' +
              (id === key() ? '▶ ' : '') +
              escapeHtml(tracks[a][b]) +
              '<small>' +
              escapeHtml(lists[a]) +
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
  function enqueue(i, j, next) {
    let id = i + ',' + j,
      at = state.playIds.indexOf(id);
    if (id === key()) {
      closeSheet();
      return;
    }
    if (at >= 0) state.playIds.splice(at, 1);
    let current = state.playIds.indexOf(key());
    state.playIds.splice(next ? current + 1 : state.playIds.length, 0, id);
    closeSheet();
    persist();
  }
  function queueMove(i, d) {
    moveId(state.playIds, i, d);
    persist();
    popup();
  }
  function queueRemove(i) {
    if (state.playIds[i] === key()) return;
    state.playIds.splice(i, 1);
    persist();
    popup();
  }
  function queueClear() {
    state.playIds = [key()];
    persist();
    popup();
  }
  function selectQueue(i) {
    let [a, b] = state.playIds[i].split(',').map(Number);
    closeSheet();
    start(a, b, true);
  }
  function speedMenu() {
    openSheet({
      title: '播放速度',
      body: speeds
        .map(
          (x) =>
            '<button class="track" data-action="setSpeed(' +
            x +
            ')">' +
            x +
            '× ' +
            (state.speed === x ? '✓' : '') +
            '</button>',
        )
        .join(''),
    });
  }
  function modeMenu() {
    openSheet({
      title: '播放顺序',
      body: modes
        .map(
          (x) =>
            '<button class="track" data-action="setMode(&quot;' +
            x +
            '&quot;)">' +
            x +
            (state.mode === x ? ' ✓' : '') +
            '</button>',
        )
        .join(''),
    });
  }
  function playerMenu() {
    openSheet({
      title: '播放设置',
      body:
        '<button class="track" data-action="voiceMenu()">人声 <small>' +
        (state.voice === 'Ryan' ? '男声 · Ryan' : '女声 · Serena') +
        '</small></button><button class="track" data-action="modeMenu()">播放顺序 <small>' +
        state.mode +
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
            (state.voice === id ? ' ✓' : '') +
            '</button>',
        )
        .join(''),
    });
  }
  return {
    confirmCreateList,
    createList,
    addItem,
    createFromSheet,
    options,
    listMove,
    removeFromList,
    playlistMenu,
    renameList,
    deleteList,
    addToList,
    popup,
    enqueue,
    queueMove,
    queueRemove,
    queueClear,
    selectQueue,
    speedMenu,
    modeMenu,
    playerMenu,
    voiceMenu,
    closeSheet,
    setVoice(value) {
      closeSheet();
      playback.setVoice(value);
    },
    setSpeed(value) {
      closeSheet();
      playback.setSpeed(value);
      document.querySelector('[data-action="speedMenu()"]').textContent =
        value + '×';
    },
    setMode(value) {
      state.mode = value;
      closeSheet();
      persist();
    },
    retry() {
      closeSheet();
      start(state.q, state.n, false);
    },
  };
}
