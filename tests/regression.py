"""Exercise nonempty builds and work-in-progress previews without touching content/."""

from contextlib import contextmanager
from functools import partial
import hashlib
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
from threading import Thread
from urllib.request import Request, urlopen

from playwright.sync_api import sync_playwright
from browser import Handler, verify

ROOT = Path(__file__).resolve().parents[1]
VITE = ROOT / "node_modules/vite/bin/vite.js"
KEY = "concept-radio-v4"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def put(path, data):
    path.write_text(json.dumps(data), encoding="utf8")


def fixture(root):
    for name in ["index.html", "vite.config.ts", "package.json", "tsconfig.json"]:
        shutil.copy(ROOT / name, root)
    for name in ["src", "tools", "public"]:
        shutil.copytree(ROOT / name, root / name)
    (root / "content/topics").mkdir(parents=True)
    for i in [1, 2]:
        key = f"CR-{i:04}"
        folder = root / "content/concepts" / (key + "-测试" + str(i))
        art = folder / "illustration"
        art.mkdir(parents=True)
        (art / "alt.txt").write_text(f'fixture{i} "<&>"', encoding="utf8")
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-f",
                "lavfi",
                "-i",
                "color=black:s=64x40" if i == 1 else "color=blue:s=64x40",
                "-frames:v",
                "1",
                str(art / "cover.png"),
            ],
            check=True,
        )
        script = b"\n".join([b"X"] * 16)
        (folder / "script.txt").write_bytes(script)
        put(
            folder / "concept.json",
            dict(id=key, title=f"测试{i}", review=dict(script=digest(script))),
        )
        (folder / "audio").mkdir()
        for j, (voice, gender) in enumerate([("Ryan", "male"), ("Serena", "female")]):
            path = folder / "audio" / (gender + ".mp3")
            duration = 16 * (j + 1)
            subprocess.run(
                [
                    "ffmpeg",
                    "-v",
                    "error",
                    "-f",
                    "lavfi",
                    "-i",
                    f"sine=frequency={240 + i * 25 + j}:duration={duration}",
                    str(path),
                ],
                check=True,
            )
            put(
                path.with_suffix(".json"),
                dict(
                    voice=voice,
                    sha256=digest(path.read_bytes()),
                    scriptSha256=digest(script),
                    lengths=[1] * 16,
                    ends=[[(k + 1) * (j + 1) for k in range(16)]],
                ),
            )


@contextmanager
def review(root):
    js = """
    import {createServer} from 'vite';
    const server=await createServer({mode:'review',logLevel:'error',server:{host:'127.0.0.1',port:0}});
    await server.listen();
    console.log('URL '+server.resolvedUrls.local[0]);
    process.stdin.once('data',async()=>{await server.close();process.exit()});
    """
    proc = subprocess.Popen(
        ["node", "--input-type=module", "-e", js],
        cwd=root,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        text=True,
    )
    try:
        for line in proc.stdout:
            if line.startswith("URL "):
                yield line[4:].strip()
                break
        else:
            raise RuntimeError("Review server did not start")
    finally:
        if proc.poll() is None:
            try:
                proc.communicate("stop\n", timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()


def independent(root, browser):
    # No topics or final review. One voice alone and one illustration alone.
    first, second = sorted((root / "content/concepts").iterdir())
    for source in [
        first / "illustration",
        first / "audio/female.mp3",
        second / "audio",
    ]:
        source.rename(root / source.name)
    with review(root) as url:
        page = browser.new_page()
        page.set_default_timeout(4000)
        page.goto(url + "preview/audio/CR-0001")
        page.wait_for_function("document.querySelector('audio')?.duration>0")
        assert page.locator("audio").count() == 1
        page.goto(url + "preview/illustration/CR-0002")
        page.wait_for_function("document.querySelector('#illustration img').naturalWidth === 64")
        assert page.locator("#description").inner_text() == 'fixture2 "<&>"'
        assert not page.locator("canvas").count()
        page.goto(url + "preview/illustration/CR-0001")
        page.get_by_text("图解待制作", exact=True).wait_for()
        page.close()
    for target in [
        first / "illustration",
        first / "audio/female.mp3",
        second / "audio",
    ]:
        (root / target.name).rename(target)
    print("PASS independent audio and illustration")


def build(root):
    for i in range(1, 9):
        tp = f"TP-{i:03}"
        put(
            root / f"content/topics/{tp}-T{i}.json",
            dict(
                id=tp,
                title=f"T{i}",
                category=f"Category{i}",
                concepts=["CR-0001", "CR-0002"] if i == 1 else ["CR-0001"],
            ),
        )
    src = """import {inventory} from './tools/content.mjs';
        console.log(JSON.stringify(inventory('content').rows))"""

    def approve():
        rows = json.loads(
            subprocess.check_output(
                ["node", "--input-type=module", "-e", src], cwd=root
            )
        )
        for row in rows:
            file = root / "content/concepts" / row["folder"] / "concept.json"
            data = json.loads(file.read_bytes())
            data["review"]["final"] = row["finalHash"]
            put(file, data)

    track = next((root / "content/concepts").glob("CR-0001-*/audio/female.json"))
    valid = json.loads(track.read_bytes())
    put(track, {**valid, "ends": [valid["ends"][0][:-1] + [45]]})
    approve()
    cmd = ["node", str(VITE), "build"]
    bad = subprocess.run(cmd, cwd=root, capture_output=True)
    assert bad.returncode and "末句".encode() in bad.stderr, bad.stderr[-1000:]
    put(track, valid)
    approve()
    subprocess.run(cmd, cwd=root, check=True, stdout=subprocess.DEVNULL)
    assert len(json.loads((root / "dist/catalog.json").read_bytes())["entries"]) == 2
    print("PASS build rejected mismatched timing, accepted valid media")


def checks(browser, url):
    errors = []

    def fresh(legacy):
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.set_default_timeout(4000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script(
            "localStorage.setItem('concept-radio-v3',"
            + json.dumps(json.dumps(legacy))
            + ")"
        )
        page.goto(url)
        page.locator("footer").wait_for()
        return page

    removed = {
        "index": [{"id": "TP-099", "terms": ["CR-1234"]}],
        "q": 0,
        "n": 0,
        "playIds": ["0,0"],
        "pos": 7,
    }
    page = fresh(removed)
    page.locator("footer .grow").click()
    page.get_by_label("下一个", exact=True).click()
    page.wait_for_function("document.querySelector('audio').currentTime>0")
    assert (
        page.evaluate(
            "JSON.parse(localStorage.getItem('concept-radio-v4')).playIds.length"
        )
        > 0
    )
    page.close()
    old = {
        "index": [{"id": "TP-001", "terms": ["CR-0001", "CR-0002"]}],
        "q": 0,
        "n": 1,
        "voice": "Serena",
        "positions": {"0,0": 24},
        "pos": 0,
        "playIds": ["0,0", "0,1"],
    }
    page = fresh(old)

    def click(label):
        page.get_by_label(label, exact=True).first.click()

    for w in [320, 390]:
        page.set_viewport_size({"width": w, "height": 650})
        assert page.evaluate(
            "document.querySelector('section').scrollWidth<=innerWidth"
        )
    page.locator("footer .grow").click()
    click("播放设置")
    page.get_by_text("人声", exact=False).first.click()
    page.get_by_text("男声", exact=False).first.click()
    click("上一个")
    page.wait_for_function("document.querySelector('audio').currentTime>=11.9")
    image = page.locator('img.illustration[data-concept="CR-0001"]')
    image.wait_for()
    assert image.get_attribute("alt") == 'fixture1 "<&>"'
    click("暂停")
    # Chromium can decode the last frame slightly before the nominal duration.
    page.locator("[data-seek]").press("End")
    page.wait_for_function(
        "document.querySelector('audio').currentTime>15.9 && !document.querySelector('audio').seeking"
    )
    click("播放")
    page.wait_for_function(
        "document.querySelector('audio').currentTime>0.05 && document.querySelector('audio').currentTime<1"
    )
    assert (
        page.evaluate(
            "JSON.parse(localStorage.getItem('concept-radio-v4')).current.conceptId"
        )
        == "CR-0001"
    )
    click("暂停")
    page.locator("[data-seek]").evaluate("""input=>{
       input.value=12.1
       input.dispatchEvent(new Event('change',{bubbles:true}))
    }""")
    page.wait_for_function(
        "document.querySelector('audio').currentTime>=12 && !document.querySelector('audio').seeking"
    )
    click("收起")
    page.locator(".topicLink").nth(1).click()
    page.locator(".play-all").click()
    page.wait_for_function("document.querySelector('audio').currentTime>=11.9")
    state = page.evaluate(f"JSON.parse(localStorage.getItem('{KEY}'))")
    assert state["positions"]["CR-0001"]["cue"] == 12, state
    assert len([e for e in state["recent"] if e["conceptId"] == "CR-0001"]) == 1
    click("暂停")
    page.evaluate(
        "window.seeks=0;document.querySelector('audio').addEventListener('seeking',()=>window.seeks++)"
    )
    bar = page.locator("[data-seek]").bounding_box()
    page.mouse.move(bar["x"] + 10, bar["y"] + bar["height"] / 2)
    page.mouse.down()
    page.mouse.move(
        bar["x"] + bar["width"] * 0.5, bar["y"] + bar["height"] / 2, steps=10
    )
    assert page.evaluate("window.seeks") == 0
    page.mouse.up()
    page.wait_for_function("window.seeks===1")
    click("完整字幕")
    assert page.locator(".visual-panel").evaluate("el=>el.inert")
    page.wait_for_function("document.querySelector('.full-subtitles').scrollTop>0")
    page.locator(".full-subtitles").evaluate("""box=>{
      box.dispatchEvent(new Event('wheel'))
      box.scrollTop=0
    }""")
    page.locator(".return-current.visible").wait_for()
    click("播放速度")
    page.get_by_text("1.25×", exact=True).click()
    assert (
        page.evaluate("document.activeElement.getAttribute('aria-label')") == "播放速度"
    )
    click("播放设置")
    page.get_by_text("人声", exact=False).first.click()
    page.get_by_text("女声", exact=False).first.click()
    assert (
        page.evaluate("document.activeElement.getAttribute('aria-label')") == "播放设置"
    )
    assert page.evaluate("document.querySelector('audio').paused")
    page.locator(".return-current.visible").wait_for()
    assert page.locator(".full-subtitles").evaluate("el=>el.scrollTop") == 0
    page.wait_for_function("history.state?.depth===2")
    page.evaluate("history.back()")
    page.locator(".play-all").wait_for()
    page.evaluate("history.back()")
    page.locator("#search").wait_for()
    page.close()
    page = browser.new_page()
    page.set_default_timeout(4000)
    page.add_init_script(
        "Storage.prototype.setItem=()=>{throw new Error('Storage unavailable')}"
    )
    page.goto(url)
    page.locator(".heart").first.click()
    page.locator(".storage-warning").wait_for()
    page.locator("footer .grow").click()
    page.locator(".player").wait_for()
    print("PASS subtitle state, settings focus, history back and storage warning")
    page.close()
    assert not errors, errors
    print(
        "PASS migration, shared cue progress, voice, queue, narrow screen, single seek"
    )


if __name__ == "__main__":
    # Vite denies .local/ even when it is an ancestor of an isolated root.
    with tempfile.TemporaryDirectory(dir=ROOT, prefix=".radio-test-") as tmp:
        root = Path(tmp)
        fixture(root)
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            independent(root, browser)
            build(root)
            dist = root / "dist"
            with ThreadingHTTPServer(
                ("127.0.0.1", 0), partial(Handler, directory=str(dist))
            ) as server:
                Thread(target=server.serve_forever, daemon=True).start()
                url = f"http://127.0.0.1:{server.server_port}/"
                with urlopen(
                    Request(
                        url
                        + next((dist / "assets").glob("*.mp3"))
                        .relative_to(dist)
                        .as_posix(),
                        headers={"Range": "bytes=4-99"},
                    )
                ) as response:
                    assert response.status == 206 and len(response.read()) == 96
                try:
                    checks(browser, url)
                finally:
                    server.shutdown()
            browser.close()
        verify(dist)
