import { topics } from './app/catalog';

if (topics.length) {
  void import('./app/radio.js');
} else {
  document.querySelector('main')!.innerHTML =
    '<section class="empty-library"><h1>概念电台</h1><p>暂无节目</p></section>';
}
