import React from 'react';
import { createRoot } from 'react-dom/client';
import { SampleCanvas } from './components/SampleCanvas';
import './index.css';
import './styles/listen-art.css';
import './styles/sample.css';

const cards = [
  ['weak', 'CR-203', '弱关系的力量', '不常联络的熟人若连接不同圈子，能带来你原本接触不到的新信息。'],
  ['compression', 'CR-130', '压缩与冗余', '青珠最常见，给它最短的编码。十颗珠子从 20 位缩到 13 位，按同一码表能还原原来的顺序。'],
  ['delay', 'CR-200', '滞后与系统振荡', '水温变化要过一会儿才到花洒。这时反复大幅调节，水就可能忽冷忽热。'],
] as const;
function App() { return <main className="sample-page"><p className="sample-kicker">概念电台 · 配图试做第一批</p><h1>静态图与动态图</h1><p className="sample-lead">三组样例都可以切换静态图、播放动画，并拖动动画进度对照。</p>{cards.map(([id, code, title, description]) => <article key={id} className="sample-card"><small>{code}</small><h2>{title}</h2><p>{description}</p><SampleCanvas id={id} /></article>)}</main>; }
createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);

