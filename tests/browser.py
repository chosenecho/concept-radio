"""Run after npm run build. Requires Python Playwright and Chromium."""

import hashlib
import json
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        # SimpleHTTPRequestHandler ignores Range. Chromium then restarts short
        # MP3s at zero when seeking, masking the actual player state.
        request = self.headers.get("Range")
        path = Path(self.translate_path(self.path))
        if path.suffix != ".mp3" or not path.is_file():
            return super().do_GET()
        size = path.stat().st_size
        start, end = 0, size - 1
        if request:
            match = re.fullmatch(r"bytes=(\d+)-(\d*)", request)
            if not match:
                self.send_error(416)
                return
            start = int(match[1])
            end = min(end, int(match[2] or end))
            if start > end:
                self.send_error(416)
                return
        self.send_response(206 if request else 200)
        self.send_header("Content-Type", "audio/mpeg")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(end - start + 1))
        if request:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        with path.open("rb") as f:
            f.seek(start)
            try:
                self.wfile.write(f.read(end - start + 1))
            except (BrokenPipeError, ConnectionResetError):
                pass

    def log_message(self, *args):
        pass


def exercise(browser, url, width):
    page = browser.new_page(
        viewport={"width": width, "height": 844}, has_touch=width < 500
    )
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on(
        "console",
        lambda msg: (
            errors.append(msg.text)
            if msg.type == "error"
            else None
        ),
    )
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(url)
    if not catalog["entries"]:
        if catalog.get("articles"):
            page.locator('a[href="#read"]').wait_for()
        else:
            page.get_by_text("暂无节目", exact=True).wait_for()
        assert not page.locator("footer,canvas,audio[src],.topicLink").count()
        assert not errors, errors
        page.close()
        print("PASS empty catalog", width)
        return

    def click(name):
        page.get_by_label(name, exact=True).first.click()

    def playing(voice):
        page.wait_for_function(
            """voice => {
        const a=document.querySelector('audio')
        return a.currentSrc.split('/').pop().startsWith(voice) && !a.paused && a.currentTime>0.05 && document.querySelector('img.illustration')?.naturalWidth > 0
        }""",
            arg=voice,
        )

    page.locator(".topicLink").first.wait_for()
    assert page.locator(".topicLink").count() == len(catalog["topics"])
    filters = page.locator(".filters")
    assert filters.evaluate("el => getComputedStyle(el).scrollbarWidth === 'none'")
    if width > 500 and filters.evaluate("el => el.scrollWidth > el.clientWidth + 20"):
        box = filters.bounding_box()
        y = box["y"] + box["height"] / 2
        left, right = box["x"] + 28, box["x"] + box["width"] - 28
        for start, end in [(right, left), (left, right)]:
            page.mouse.move(start, y)
            page.mouse.down()
            page.mouse.move(end, y, steps=10)
            page.mouse.up()
            assert filters.evaluate("el => el.scrollLeft > 10") == (end == left)
            assert filters.locator("button").first.get_attribute("aria-pressed") == "true"
    search = page.locator("#search")
    search.focus()
    for theme in ["dark", "light"]:
        page.emulate_media(color_scheme=theme)
        page.wait_for_function(
            """color => document.querySelector('meta[name="theme-color"]').content === color""",
            arg="#0c0c0f" if theme == "dark" else "#f2f1ed",
        )
        assert search.evaluate("input => document.activeElement === input")
        assert page.evaluate("document.body.scrollWidth<=innerWidth")
    page.locator("#search").fill(catalog["entries"][0]["title"])
    assert page.locator("#results .row").count() >= 1
    assert page.locator("#results .row .symbol svg").count() >= 1
    click("清空搜索")
    page.locator(".heart").first.click()
    page.get_by_text("我的", exact=True).click()
    assert page.locator(".topicLink").count() == 1
    page.locator(".create-list").click()
    page.locator("#playlist-name").fill("通勤")
    page.locator(".create-confirm").click()
    page.locator(".topicLink").first.click()
    page.locator(".play-all").click()
    playing("female-")
    image = page.locator("img.illustration")
    first = image.get_attribute("data-concept")
    first_src = image.get_attribute("src")
    if width == 390:
        # A manual choice overrides the OS. Switching back must work mid-playback.
        audio = page.locator("audio")
        src = audio.evaluate("a=>a.currentSrc")
        pos = audio.evaluate("a=>a.currentTime")
        for label, key in [("深色", "dark"), ("浅色", "light"), ("跟随系统", "light")]:
            click("播放设置")
            page.locator('[data-action="themeMenu()"]').click()
            page.locator("dialog .track").filter(has_text=label).click()
            assert image.get_attribute("src") == image.get_attribute("data-" + key)
            image.evaluate("i=>i.decode()")
            if label == "浅色":
                page.emulate_media(color_scheme="dark")
                assert image.get_attribute("src") == first_src
                page.emulate_media(color_scheme="light")
        assert audio.evaluate("a=>a.currentSrc") == src
        assert audio.evaluate("a=>!a.paused && a.currentTime") >= pos
    click("加入歌单")
    page.locator("dialog .track").first.click()
    click("播放设置")
    page.get_by_text("人声", exact=False).first.click()
    page.get_by_text("男声", exact=False).first.click()
    playing("male-")
    assert image.get_attribute("src") == first_src
    if width > 500:
        box = page.locator(".player-center").bounding_box()
        page.mouse.move(box["x"] + 250, box["y"] + 60)
        page.mouse.down()
        page.mouse.move(box["x"] + 80, box["y"] + 60, steps=8)
        page.mouse.up()
    else:
        page.get_by_label("完整字幕").tap()
    page.wait_for_selector('[aria-label="完整字幕"][aria-pressed=true]')
    page.locator('[data-subtitle="1"]').click()
    page.wait_for_function("document.querySelector('audio').currentTime>1")
    click("概念画面")
    click("播放队列")
    queue_size = page.locator(".queue-row").count()
    assert queue_size >= 1
    click("关闭")
    if queue_size > 1:
        click("下一个")
        playing("male-")
        assert image.get_attribute("data-concept") != first
        click("上一个")
        playing("male-")
    click("暂停")
    page.reload()
    page.get_by_text("我的", exact=True).click()
    assert page.locator(".topicLink").count() == 1
    assert "1 个概念" in page.locator(".own-list").inner_text()
    page.locator(".resume").click()
    playing("male-")
    assert image.get_attribute("data-concept") == first
    assert page.locator("audio").evaluate("(a)=>a.currentTime") > 1
    page.emulate_media(reduced_motion="reduce")
    assert image.is_visible() and image.get_attribute("src") == first_src
    assert not page.locator("canvas").count()
    assert not errors, errors
    page.close()
    print("PASS", width, first)


def verify_illustrations(browser, url):
    entries = {entry["id"]: entry for entry in catalog["entries"]}
    if not entries:
        return
    checked = set()
    page = browser.new_page(viewport={"width": 320, "height": 650})
    page.set_default_timeout(5000)
    for i, topic in enumerate(catalog["topics"]):
        if checked.issuperset(topic["entries"]):
            continue
        page.goto(url)
        page.locator(".topicLink").nth(i).click()
        page.locator(".play-all").click()
        for j, key in enumerate(topic["entries"]):
            if j:
                page.get_by_label("下一个", exact=True).click()
            image = page.locator(f'img.illustration[data-concept="{key}"]')
            image.wait_for()
            src = image.evaluate("""async img => {
                await img.decode()
                const r = img.getBoundingClientRect()
                if (img.naturalWidth * 5 !== img.naturalHeight * 8 ||
                    !img.alt.trim() || r.left < 0 || r.right > innerWidth ||
                    Math.abs(r.width - r.height * 1.6) > 1 ||
                    getComputedStyle(img).filter !== 'none') throw Error(img.outerHTML)
                return img.currentSrc
            }""")
            assert page.locator(".concept-info h1").inner_text() == entries[key]["title"]
            assert hashlib.sha256(page.request.get(src).body()).hexdigest() == entries[key]["coverSha256"]
            if entries[key].get("darkCoverSha256"):
                page.emulate_media(color_scheme="dark")
                page.wait_for_function(
                    "img => img.getAttribute('src') === img.dataset.dark",
                    arg=image.element_handle(),
                )
                dark = image.evaluate("async i=>{await i.decode();return i.currentSrc}")
                assert hashlib.sha256(page.request.get(dark).body()).hexdigest() == entries[key]["darkCoverSha256"]
                page.emulate_media(color_scheme="light")
                page.wait_for_function("src=>document.querySelector('.illustration').src === src", arg=src)
            checked.add(key)
    assert checked == set(entries)
    page.close()

    # A failed image must not interrupt playback or block the transcript.
    page = browser.new_page()
    page.set_default_timeout(5000)
    page.route("**/*.png", lambda route: route.abort())
    page.goto(url)
    page.locator(".topicLink").first.click()
    page.locator(".play-all").click()
    assert page.locator(".illustration-description").inner_text().strip()
    page.wait_for_function("document.querySelector('audio').currentTime > 0.05")
    page.get_by_label("完整字幕", exact=True).click()
    page.locator(".full-subtitles .current").wait_for()
    page.close()
    print("PASS", len(checked), "static illustrations, missing image fallback")


def verify_reading(browser, url):
    articles = catalog.get("articles", [])
    if not articles:
        return
    page = browser.new_page(viewport={"width": 320, "height": 700})
    page.set_default_timeout(5000)
    page.goto(url)
    if catalog["topics"]:
        search = page.locator("#search")
        search.fill(articles[-1]["title"])
        page.locator('#results a[href="#read/' + articles[-1]["id"] + '"]').click()
        page.get_by_label("阅读书签", exact=True).click()
        page.reload()
        assert page.get_by_label("阅读书签", exact=True).get_attribute("aria-pressed") == "true"
        page.locator(".read-bar a").click()
    else:
        page.locator('a[href="#read"]').first.click()
    page.locator(".read-library").wait_for()
    ids = {link.split("/")[-1] for link in page.locator(".read-list a").evaluate_all(
        "links => links.map(link => link.hash)"
    )}
    assert ids == {entry["id"] for entry in articles}
    entry = articles[-1]
    page.fill(".read-tools input", entry["id"])
    page.keyboard.press("Enter")
    assert page.locator(".read-story h1").inner_text() == entry["title"]
    for mode, key in [("light", "coverSha256"), ("dark", "darkCoverSha256")]:
        page.select_option(".read-bar select", mode)
        src = page.locator(".read-story img").evaluate("async i => {await i.decode();return i.src}")
        assert hashlib.sha256(page.request.get(src).body()).hexdigest() == entry[key]
    assert page.locator(".read-story p").first.inner_text().strip()
    assert page.evaluate("document.querySelector('#reader').scrollWidth <= innerWidth")
    page.go_back()
    assert page.locator(".read-tools input").input_value() == entry["id"]
    page.close()
    print("PASS", len(ids), "articles, search, themes and Back")


def verify(dist):
    global catalog
    catalog = json.loads((dist / "catalog.json").read_text(encoding="utf8"))
    assert (dist / "index.html").exists()
    with (
        ThreadingHTTPServer(
            ("127.0.0.1", 0), partial(Handler, directory=str(dist))
        ) as server,
        sync_playwright() as pw,
    ):
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch()
        for width in [390, 1280]:
            exercise(browser, f"http://127.0.0.1:{server.server_port}", width)
        verify_illustrations(browser, f"http://127.0.0.1:{server.server_port}/")
        verify_reading(browser, f"http://127.0.0.1:{server.server_port}/")
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    verify(Path(__file__).resolve().parents[1] / "dist")
