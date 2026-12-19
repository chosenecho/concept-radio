import { button } from './artwork';

// One history entry per visible layer. Replacing a sheet (e.g. settings →
// voices) retains its original opener and one Back action dismisses it.
export function navigation(main, sheet) {
  const layers = [];
  const session = Date.now();
  const marker = (depth) => ({ radio: session, depth });
  history.replaceState(marker(0), '');
  let popping = false;
  function reconcile() {
    if (popping) return;
    const depth = history.state?.radio === session ? history.state.depth : 0;
    if (depth > layers.length) {
      popping = true;
      history.go(layers.length - depth);
    } else {
      for (let i = depth + 1; i <= layers.length; i++)
        history.pushState(marker(i), '');
    }
  }
  const source = () => document.activeElement?.dataset.action;
  function focus(action, fallback) {
    const target =
      action &&
      main.querySelector('[data-action="' + CSS.escape(action) + '"]');
    (target || (fallback && main.querySelector(fallback)))?.focus({
      preventScroll: true,
    });
  }
  function push(close) {
    layers.push({ close, opener: source() });
    reconcile();
  }
  function pop() {
    const layer = layers.pop();
    if (!layer) return;
    layer.close();
    focus(layer.opener, 'section button');
  }
  function back() {
    pop();
    reconcile();
  }
  window.addEventListener('popstate', (event) => {
    if (!popping) {
      const depth = event.state?.radio === session ? event.state.depth : 0;
      while (layers.length > depth) pop();
      if (depth > layers.length)
        history.replaceState(marker(layers.length), '');
    }
    popping = false;
    reconcile();
  });
  function closeSheet() {
    if (sheet.open) back();
  }
  function openSheet({ title, body }) {
    const previous =
      sheet.open && sheet.querySelector('h2')?.textContent === title;
    const top = previous ? sheet.scrollTop : 0;
    const action = previous ? source() : null;
    if (!sheet.open) push(() => sheet.close());
    sheet.innerHTML =
      '<header><h2 id="sheet-title">' +
      title +
      '</h2>' +
      button('关闭', 'close', 'closeSheet()') +
      '</header>' +
      body;
    sheet.setAttribute('aria-labelledby', 'sheet-title');
    if (!sheet.open) sheet.showModal();
    const focusTarget = [
      ...sheet.querySelectorAll('button:not(:disabled)'),
    ].find((el) => el.dataset.action === action);
    (focusTarget ?? sheet.querySelector('button')).focus({
      preventScroll: true,
    });
    sheet.scrollTop = top;
  }
  sheet.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeSheet();
  });
  sheet.onclick = (event) => {
    if (event.target === sheet) closeSheet();
  };
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !sheet.open && layers.length) {
      event.preventDefault();
      back();
    }
  });
  return { push, back, openSheet, closeSheet, focus, source };
}
