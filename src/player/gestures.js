export function bindGestures(main, getFull, panel, setPanel, expand) {
  function dragPanel(dx) {
    let track = main.querySelector('.panel-track'),
      center = main.querySelector('.player-center');
    if (!track || !center) return;
    track.classList.add('dragging');
    let pct = Math.max(
      -50,
      Math.min(0, -panel() * 50 + (dx / center.clientWidth) * 50),
    );
    track.style.transform = 'translateX(' + pct + '%)';
  }
  function finishPanelDrag() {
    let track = main.querySelector('.panel-track');
    if (track) {
      track.classList.remove('dragging');
      track.style.transform = 'translateX(-' + panel() * 50 + '%)';
    }
  }
  let touch;
  main.ontouchstart = (e) => {
    touch = e.target.closest('.player-center,footer')
      ? {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          center: !!e.target.closest('.player-center'),
        }
      : null;
  };
  main.ontouchmove = (e) => {
    if (!touch || !getFull() || !touch.center) return;
    let dx = e.touches[0].clientX - touch.x,
      dy = e.touches[0].clientY - touch.y;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.15) dragPanel(dx);
  };
  main.ontouchend = (e) => {
    if (!touch) return;
    let dx = e.changedTouches[0].clientX - touch.x,
      dy = e.changedTouches[0].clientY - touch.y;
    if (
      getFull() &&
      touch.center &&
      Math.abs(dx) > 40 &&
      Math.abs(dx) > Math.abs(dy) * 1.15
    ) {
      if (e.cancelable) e.preventDefault();
      setPanel(dx < 0 ? 1 : 0);
    } else if (!getFull() && dy < -50) {
      if (e.cancelable) e.preventDefault();
      expand();
    }
    finishPanelDrag();
    touch = null;
  };
  main.ontouchcancel = () => {
    finishPanelDrag();
    touch = null;
  };
  let mouseDrag = null;
  main.addEventListener('mousedown', (e) => {
    if (!getFull() || e.button !== 0 || !e.target.closest('.player-center'))
      return;
    mouseDrag = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('mousemove', (e) => {
    if (mouseDrag && Math.abs(e.clientX - mouseDrag.x) > 8)
      dragPanel(e.clientX - mouseDrag.x);
  });
  window.addEventListener('mouseup', (e) => {
    if (!mouseDrag) return;
    let dx = e.clientX - mouseDrag.x,
      dy = e.clientY - mouseDrag.y;
    mouseDrag = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      setPanel(dx < 0 ? 1 : 0);
    }
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      suppressDragClick = true;
      setTimeout(() => (suppressDragClick = false), 0);
    }
    finishPanelDrag();
  });
  let suppressDragClick = false;
  main.addEventListener(
    'click',
    (e) => {
      if (suppressDragClick) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
}
