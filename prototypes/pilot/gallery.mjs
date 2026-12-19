import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

export async function gallery(page, out, lessons) {
  const options = [
    ['a', '人文科学读物', '看清电池、电阻与电流的路径。纸色柔和，细小的图注在小屏上更费眼。'],
    ['b', '沉浸视听', '把电流读数放到画面中央。夜间观看舒服，光轨本身很难说明电路怎样连接。'],
    ['c', '交互科学探索', '指针与读数同步变化，提问时隐去答案。新学科需要逐条设计模型。'],
  ];
  const chapters = [
    ['playing', '播放中', 'explain'],
    ['prompt', '思考', 'prompt'],
    ['reveal', '答案揭晓', 'reveal'],
    ['night', '夜间', 'reveal'],
  ];
  const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>知响 · M1 设计比较</title>
  <style>
  *{box-sizing:border-box}body{margin:0;color:#14213b;background:#ebeff3;font:16px/1.65 system-ui,"Microsoft Yahei",sans-serif}
  main{width:min(1140px,94%);margin:auto;padding:36px 0}
  header,nav,.row{display:flex;align-items:center;justify-content:space-between;gap:24px}
  h1{font-size:clamp(24px,4vw,42px);letter-spacing:-.02em;line-height:1.2;margin:0}
  a{color:#194dcc;text-decoration:none;font-weight:600}
  header a{background:#184dd0;color:white;white-space:nowrap;padding:11px 18px;border-radius:9px}
  p{max-width:55em;color:#455572;margin:16px 0 26px}
  nav{border-block:1px solid #bac4d1;padding:12px 0;gap:8px;flex-wrap:wrap}
  nav div{display:flex;gap:5px;flex-wrap:wrap}
  button{background:transparent;padding:10px 14px;border:0;color:#42516a;font:inherit;cursor:pointer;border-radius:7px}
  button[aria-pressed=true]{background:#14213b;color:white}
  .row{align-items:start}.row section{flex:1;min-width:0}
  h2{font-size:19px;margin:20px 0 12px}h2 b{font-size:13px;font-weight:500;color:#184dd0;float:right;padding-top:6px}
  img{display:block;width:100%;border-radius:20px;box-shadow:0 6px 18px #0b2b4916}
  .row p{font-size:15px;margin:18px 0 4px}
  @media(max-width:700px){.row{display:block}.row section{max-width:400px;margin:0 auto 28px}main{width:90%}button{font-size:14px;padding:10px 8px}}
  </style>
  <main><header><h1>知响 · 三种收听体验</h1><a href="zhixiang.html">试听原型 ↗</a></header>
  <p>同一段声音，三种画面。建议以 C 为主，保留常驻导航。比较题目出现时，你能否一眼看清条件、作出判断，再看懂答案。点画面可从对应片段试听。</p>
  <nav><div>${lessons.map((l) => '<button data-id="' + l.id + '">' + l.title + '</button>').join('')}</div>
  <div>${chapters.map(([k, label, stage]) => '<button data-mode="' + k + '" data-stage="' + stage + '">' + label + '</button>').join('')}</div></nav>
  <div class="row">${options.map(([k, name, note]) => '<section><h2>' + k.toUpperCase() + '　' + name + (k === 'c' ? '<b>推荐</b>' : '') + '</h2><a data-v="' + k + '"><img alt="' + name + '" width="390" height="844" style="height:auto"></a><p>' + note + '</p></section>').join('')}</div>
  </main><script>
  let id="ohm",mode="playing";
  function refresh(){
    document.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.id===id||b.dataset.mode===mode)));
    const stage=document.querySelector('[data-mode="'+mode+'"]').dataset.stage;
    document.querySelectorAll("[data-v]").forEach(a=>{
      a.href="zhixiang.html?v="+a.dataset.v+"&lesson="+id+"&stage="+stage+(mode==="night"?"&night=1":"");
      a.firstElementChild.src=a.dataset.v+"-"+id+"-"+mode+".png";
    })
  }
  document.querySelector("nav").onclick=e=>{if(e.target.tagName!=="BUTTON")return; id=e.target.dataset.id||id;mode=e.target.dataset.mode||mode;refresh()};refresh();
  </script></html>`;
  writeFileSync(join(out, 'compare.html'), html);
  await page.goto(new URL('compare.html', page.url()).href);
  await page.getByText('思考', { exact: true }).tap();
  await page.waitForFunction(() =>
    [...document.images].every((i) => i.complete && i.naturalWidth > 0 && i.src.endsWith('-prompt.png')),
  );
  await page.locator('.row').screenshot({ path: join(out, 'comparison.png') });
  await page.locator('[data-v="c"]').tap();
  await page.locator('.zx-c [data-m1="question"]').waitFor();
}
