"""Run after npm run build. Requires Python Playwright and Chromium."""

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
            if msg.type == "error" or "场景渲染失败" in msg.text
            else None
        ),
    )
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(url)
    if not catalog["entries"]:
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
        return a.currentSrc.split('/').pop().startsWith(voice) && !a.paused && a.currentTime>0.05 && document.querySelector('canvas')?.dataset.scene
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
    for theme in ["dark", "light"]:
        page.emulate_media(color_scheme=theme)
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
    first = page.locator("canvas").get_attribute("data-scene")
    page.wait_for_function("document.querySelector('.scene-still').naturalWidth > 0")
    click("加入歌单")
    page.locator("dialog .track").first.click()
    click("播放设置")
    page.get_by_text("人声", exact=False).first.click()
    page.get_by_text("男声", exact=False).first.click()
    playing("male-")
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
        assert page.locator("canvas").get_attribute("data-scene") != first
        click("上一个")
        playing("male-")
    click("暂停")
    page.reload()
    page.get_by_text("我的", exact=True).click()
    assert page.locator(".topicLink").count() == 1
    assert "1 个概念" in page.locator(".own-list").inner_text()
    page.locator(".resume").click()
    playing("male-")
    assert page.locator("canvas").get_attribute("data-scene") == first
    assert page.locator("audio").evaluate("(a)=>a.currentTime") > 1
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_selector("canvas[hidden]", state="attached")
    assert not errors, errors
    page.close()
    print("PASS", width, first)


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
        page = browser.new_page()
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        scenes = catalog["scenes"]
        assert len(scenes) == len(catalog["entries"])
        page.evaluate(
            """async files=>{
          const canvas=document.createElement('canvas')
          canvas.width=640;canvas.height=400
          const ctx=canvas.getContext('2d')
          for(const file of files){
            const scene=await import(file)
            for(let i=0;i<=60;i++){ const t=i/60;
              ctx.reset()
              try{scene.draw(ctx,t)}catch(e){throw Error(file+' '+t+' '+e)}
            }
          }
        }""",
            scenes,
        )
        print("PASS", len(scenes), "scenes, 61 draw calls each")
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    verify(Path(__file__).resolve().parents[1] / "dist")
