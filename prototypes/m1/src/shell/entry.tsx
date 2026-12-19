import { lessons } from '../content';
import { createRoot } from 'react-dom/client';
import App from './index';

createRoot(document.getElementById('root')!).render(lessons.length ? <App /> : <main>暂无节目</main>);
