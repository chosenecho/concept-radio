"""Run after npm run build. Save production screenshots outside the source tree."""
import json
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import Handler

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
OUT = ROOT / '.local/design-plan/round7'
SIZES = [(390,844),(320,568),(844,390),(768,1024),(1440,900)]


def check_cards():
    catalog = json.loads((DIST / 'catalog.json').read_text('utf8'))
    ids = {x['id'] for x in catalog['topics'] + catalog['entries']}
    titles = json.loads((ROOT / 'src/app/share-cards.json').read_text('utf8'))
    assert set(titles) == ids | {'radio'}
    for key in titles:
        for mode in ['light','dark']:
            f = Path('share') / mode / (key + '.png')
            png = (DIST / f).read_bytes()
            assert png == (ROOT / 'public' / f).read_bytes()
            assert png[16:24] == bytes.fromhex('000004b000000276')
        page = DIST if key == 'radio' else DIST / 'share' / key
        head = (page / 'index.html').read_text('utf8')
        assert 'og:image' in head and f'/share/light/{key}.png' in head
        if key != 'radio':
            assert f'/?listen={key}' in head
    print('PASS',len(titles)*2,'cards and',len(ids),'share routes',flush=True)


def exercise(browser, base, w, h, mode):
    t = browser.new_page(viewport=dict(width=w,height=h),color_scheme=mode,
        is_mobile=w<1000,has_touch=w<1000,reduced_motion='reduce',
        permissions=['clipboard-read','clipboard-write'])
    t.set_default_timeout(5000)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    l=t.locator
    def snap(name):
        t.evaluate('Promise.all([...document.images].filter(x=>x.offsetWidth).map(x=>x.decode()))')
        issues=t.evaluate("""() => [...document.querySelectorAll('body,main,section,.player-top,.share-panel,dialog,.bottomnav,.visual-panel,.concept-info,.queue-row,.brand,.hero,.theme-seg')].filter(x=>x.offsetWidth&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.scrollWidth,x.clientWidth])""")
        if issues:errors.append([name,issues])
        t.screenshot(path=OUT/f'{w}-{mode}-{name}.png')
    def share(label,key):
        t.get_by_label(label,exact=True).click()
        img=l('.share-panel img')
        img.wait_for()
        assert img.get_attribute('src')==f'/share/{mode}/{key}.png'
        snap(key)
        assert l('dialog').evaluate('el=>el.scrollHeight<=el.clientHeight+2'), (w,h,key)
        if w==390:
            l('.copy-link').click()
            t.wait_for_function('document.querySelector("output").textContent.includes("已复制")')
            expected=base if key=='radio' else base+'share/'+key+'/'
            assert t.evaluate('navigator.clipboard.readText()')==expected
            other='light' if mode=='dark' else 'dark'
            l('.share-panel .theme-seg button').nth(int(other=='dark')).click()
            with t.expect_download() as dl:
                l('.share-actions a').click()
            assert dl.value.path().read_bytes()==(DIST/f'share/{other}/{key}.png').read_bytes()
        t.get_by_label('关闭',exact=True).click()
        t.wait_for_function('!document.querySelector("dialog").open')
    t.goto(base)
    l('.topicLink').first.wait_for()
    snap('home')
    share('分享概念电台','radio')
    l('#search').fill('无此节目123')
    snap('empty')
    l('#search').fill('声波')
    snap('search')
    t.goto(base+'share/TP-001/')
    l('.topic-hero').wait_for()
    snap('topic')
    share('分享专题','TP-001')
    t.goto(base+'share/CR-0005/')
    l('.illustration[data-concept="CR-0005"]').wait_for()
    assert t.evaluate('document.querySelector("audio").paused')
    snap('player')
    share('分享单篇','CR-0005')
    t.get_by_label('完整字幕',exact=True).click()
    snap('text')
    t.get_by_label('播放队列',exact=True).click()
    snap('queue')
    t.get_by_label('关闭',exact=True).click()
    l('[data-action="collapse()"]').click()
    l('.bottomnav button').last.click()
    snap('mine')
    l('[data-action="collection(0)"]').click()
    snap('saved')
    t.close()
    print(w,h,mode,errors or 'PASS',flush=True)
    return errors


if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    check_cards()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(DIST))) as server, sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        b=p.chromium.launch(args=['--mute-audio'])
        errors=[]
        for w,h in SIZES:
            for mode in ('light','dark'):
                errors.extend(exercise(b,f'http://127.0.0.1:{server.server_port}/',w,h,mode))
        b.close()
        server.shutdown()
        assert not errors,errors
