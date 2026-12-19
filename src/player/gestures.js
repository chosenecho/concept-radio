// Keep native momentum and vertical scrolling on touchscreens. Transfer
// mouse capture from the button to the row on drag to avoid a filter click.
export function bindFilterDrag(bar) {
  function updateEdges() {
    bar.classList.toggle('more-left', bar.scrollLeft > 1);
    bar.classList.toggle(
      'more-right',
      bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 1,
    );
  }
  updateEdges();
  bar.addEventListener('scroll', updateEdges);
  let start;
  bar.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    event.target.setPointerCapture(event.pointerId);
    start = { x: event.clientX, y: event.clientY, left: bar.scrollLeft };
  });
  bar.addEventListener('pointermove', (event) => {
    if (!start || event.pointerType !== 'mouse') return;
    if (!(event.buttons & 1)) return finish();
    const dx = event.clientX - start.x;
    if (!bar.hasPointerCapture(event.pointerId)) {
      if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(event.clientY - start.y))
        return;
      bar.setPointerCapture(event.pointerId);
      bar.classList.add('dragging');
    }
    bar.scrollLeft = start.left - dx;
  });
  function finish() {
    start = undefined;
    bar.classList.remove('dragging');
  }
  for (const name of ['pointerup', 'pointercancel'])
    bar.addEventListener(name, finish);
  bar.addEventListener('lostpointercapture', (event) => {
    if (event.target === bar) finish();
  });
}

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
