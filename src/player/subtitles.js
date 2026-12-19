import { escapeHtml } from '../app/artwork';
export function createPanels({ entry, position, topicName, stage, seek }) {
  function subtitleParts() {
    return entry().lines.map((x) => x.text);
  }
  function subtitleIndex() {
    return Math.max(
      0,
      entry().lines.findLastIndex(
        (x) => x.start <= position() && position() < x.end,
      ),
    );
  }
  let playerPanel = 0,
    subtitleFollow = true;
  function seekSubtitle(i) {
    seek(entry().lines[i].start);
    followSubtitle();
  }
  function updateSubtitle() {
    let index = subtitleIndex(),
      line = document.querySelector('#subtitle-line');
    if (line) line.textContent = subtitleParts()[index];
    let box = document.querySelector('.full-subtitles');
    if (box) {
      let old = box.querySelector('.current'),
        next = box.querySelector('[data-subtitle="' + index + '"]');
      if (old !== next) {
        old?.classList.remove('current');
        next?.classList.add('current');
        if (subtitleFollow) followSubtitle();
      }
    }
  }

  function playerCenter() {
    let parts = subtitleParts(),
      current = subtitleIndex();
    return (
      '<div class="player-center"><div class="panel-track" style="transform:translateX(-' +
      playerPanel * 50 +
      '%)"><div class="visual-panel">' +
      stage() +
      '<div class="concept-info"><div><h1>' +
      escapeHtml(entry().term) +
      '</h1><small>' +
      escapeHtml(topicName()) +
      '</small></div><button aria-label="加入歌单" data-action="addToList()">＋</button></div><button class="subtitle-preview" data-action="setPanel(1)"><span id="subtitle-line">' +
      escapeHtml(parts[current]) +
      '</span><small>左滑查看完整字幕</small></button></div><div class="reading-panel"><div class="reading-heading"><h1>' +
      escapeHtml(entry().term) +
      '</h1><small>' +
      escapeHtml(topicName()) +
      '</small></div><div class="subtitle-window"><div class="full-subtitles" data-subtitles>' +
      parts
        .map(
          (x, i) =>
            '<button class="' +
            (i === current ? 'current' : '') +
            '" data-subtitle="' +
            i +
            '" data-action="seekSubtitle(' +
            i +
            ')">' +
            escapeHtml(x) +
            '</button>',
        )
        .join('') +
      '</div></div><button class="return-current" data-action="followSubtitle()">回到当前</button></div></div></div>'
    );
  }
  function playerDots() {
    return (
      '<div class="panel-dots"><button aria-label="概念画面" aria-pressed="' +
      (playerPanel === 0) +
      '" class="' +
      (playerPanel === 0 ? 'active' : '') +
      '" data-action="setPanel(0)"></button><button aria-label="完整字幕" aria-pressed="' +
      (playerPanel === 1) +
      '" class="' +
      (playerPanel === 1 ? 'active' : '') +
      '" data-action="setPanel(1)"></button></div>'
    );
  }
  let programmaticScroll = false;
  function subtitleScrolled() {
    if (!programmaticScroll) {
      subtitleFollow = false;
      document.querySelector('.return-current')?.classList.add('visible');
    }
  }
  function setPanel(p) {
    if (playerPanel === p) return;
    playerPanel = p;
    let track = document.querySelector('.panel-track');
    if (!track) return;
    track.style.transform = 'translateX(-' + p * 50 + '%)';
    document.querySelectorAll('.panel-dots button').forEach((b, i) => {
      b.classList.toggle('active', i === p);
      b.setAttribute('aria-pressed', String(i === p));
    });
    if (p === 1) {
      subtitleFollow = true;
      followSubtitle();
    }
  }
  function followSubtitle() {
    let box = document.querySelector('.full-subtitles'),
      el = box?.querySelector('.current');
    if (box && el) {
      programmaticScroll = true;
      box.scrollTo({
        top:
          el.offsetTop -
          box.offsetTop -
          box.clientHeight / 2 +
          el.clientHeight / 2,
        behavior: 'smooth',
      });
      subtitleFollow = true;
      document.querySelector('.return-current')?.classList.remove('visible');
      setTimeout(() => (programmaticScroll = false), 500);
    }
  }
  return {
    playerCenter,
    playerDots,
    updateSubtitle,
    setPanel,
    seekSubtitle,
    followSubtitle,
    subtitleScrolled,
    currentPanel: () => playerPanel,
  };
}
