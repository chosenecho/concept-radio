const illustrations = import.meta.glob('../assets/states/*/*.svg', {
  eager: true, query: '?raw', import: 'default',
});

export function feedback(name, title, message, label, action) {
  const art = ['light', 'dark'].map(mode =>
    `<span class="state-${mode}" aria-hidden="true">${illustrations[`../assets/states/${mode}/${name}.svg`]}</span>`
  ).join('');
  const button = action.startsWith('#')
    ? `<a href="${action}">${label}</a>`
    : `<button data-action="${action}">${label}</button>`;
  return `<div class="state-card">${art}<strong>${title}</strong><p>${message}</p>${button}</div>`;
}

export function imageFailure(image, retry) {
  const box = document.createElement('div');
  box.className = 'illustration-description';
  box.innerHTML = feedback('image', '图解没有加载出来', '', '重新加载', 'reloadImage()');
  box.querySelector('p').textContent = image.alt;
  box.querySelector('button').onclick = () => {
    box.replaceWith(image);
    image.src = retry();
  };
  image.replaceWith(box);
}
