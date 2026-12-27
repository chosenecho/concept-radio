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
OUT = ROOT / '.local/ui-440'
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
    assert not list((DIST / 'share').glob('*/index.html'))
    assert 'og:image' not in (DIST / 'index.html').read_text('utf8')
    print('PASS',len(titles)*2,'retained cards, no share pages',flush=True)


def exercise(browser, base, w, h, mode):
    t = browser.new_page(viewport=dict(width=w,height=h),color_scheme=mode,
        is_mobile=w<1000,has_touch=w<1000,reduced_motion='reduce')
    t.set_default_timeout(5000)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    l=t.locator
    def snap(name):
        t.evaluate('Promise.all([...document.images].filter(x=>x.offsetWidth).map(x=>x.decode()))')
        issues=t.evaluate("""() => [...document.querySelectorAll('body,main,section,.player-top,dialog,.bottomnav,.visual-panel,.concept-info,.queue-row,.brand,.hero,.theme-seg')].filter(x=>x.offsetWidth&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.scrollWidth,x.clientWidth])""")
        assert not l('.share-panel, [aria-label^="分享"], [aria-label="收藏短讲"], .shelf-link, .queue-now').count()
        for box in l('main, dialog[open]').all():
            rect = box.bounding_box()
            assert rect['width'] <= 440 and abs(rect['x'] * 2 + rect['width'] - w) <= 1, rect
        if issues:errors.append([name,issues])
        t.screenshot(path=OUT/f'{w}-{mode}-{name}.png')
    t.goto(base)
    l('.topicLink').first.wait_for()
    snap('home')
    l('#search').fill('无此节目123')
    snap('empty')
    l('#search').fill('声波')
    snap('search')
    t.get_by_label('清空搜索',exact=True).click()
    l('.topicLink').first.click()
    snap('topic')
    l('.play-all').click()
    l('.illustration').wait_for()
    t.get_by_label('暂停',exact=True).click()
    assert l('.panel-tabs button').all_inner_texts() == ['图解','字幕']
    assert l('.subtitle-preview').bounding_box()['y'] >= l('.illustration').bounding_box()['y'] + l('.illustration').bounding_box()['height'] - 1
    snap('player')
    t.get_by_label('完整字幕',exact=True).click()
    snap('text')
    t.get_by_label('播放队列',exact=True).click()
    snap('queue')
    t.get_by_label('关闭',exact=True).click()
    l('[data-action="collapse()"]').click()
    l('.bottomnav button').last.click()
    snap('mine')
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
