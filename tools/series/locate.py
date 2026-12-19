"""Exercise the actual playlist and 'locate current' control on the dedicated 1080x2400 pilot AVD."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tests/device"))
import qa

native = qa.native
require = qa.require


def capture(target, name):
    png = subprocess.check_output([native.adb_path(), "-s", native.SERIAL, "exec-out", "screencap", "-p"])
    require(png.startswith(b"\x89PNG"), "No screenshot")
    (target / (name + ".png")).write_bytes(png)


def verify(run, apk, out):
    order, fingerprint = qa.reference(run / "site")
    require(len(order) >= 12, "Need a scrolling playlist")
    identity, installed = native.identity()
    data = subprocess.check_output([native.adb_path(), "-s", native.SERIAL, "exec-out", "run-as",
                                    qa.PKG, "cat", installed], timeout=120)
    require(qa.digest(data) == qa.digest(apk.read_bytes()), "Different installed app")
    detail = qa.inspect(data, order)
    require(native.shell("wm size").strip() == "Physical size: 1080x2400", "Unsupported viewport")
    require(not native.prefs()["playing"], "Pilot must be paused")
    native.wake()
    qa.launch()
    report = {"identity": identity, "apk": detail, "siteSha256": fingerprint}
    out.mkdir(exist_ok=True, parents=True)
    prefix = "第" + str(len(order)) + "篇，" + order[-1]["title"] + "，"

    def last(nodes):
        return [node["content-desc"] for node in nodes if node.get("content-desc", "").startswith(prefix)]

    for attempt in range(10):
        nodes = qa.playing_ui()
        if last(nodes):
            break
        native.shell("input swipe 520 1840 520 420 230")
        time.sleep(.85)
    require(len(last(nodes)) == 1, "Cannot see the last episode")
    report["target"] = last(nodes)[0]
    qa.tap(nodes, report["target"])
    native.poll(lambda: native.prefs()["playing"] and native.prefs()["index"] == len(order) - 1, 8)
    nodes = qa.playing_ui()
    require(not last(nodes), "Playlist did not return to masthead")
    qa.button(nodes, "定位当前篇")
    qa.tap(nodes, "暂停")
    native.poll(lambda: not native.prefs()["playing"], 5)
    report["before"] = native.prefs()
    require(report["before"]["index"] == len(order) - 1 and report["before"]["ms"] > 0, "Wrong episode")
    capture(out, "selected")
    qa.tap(qa.playing_ui(), "定位当前篇")
    time.sleep(.7)
    nodes = qa.playing_ui()
    require(last(nodes) == [report["target"]], "Current row is not visible")
    bounds = qa.button(nodes, report["target"])
    require(bounds[3] - bounds[1] >= 120, "Current row is clipped")
    report["bounds"] = bounds
    report["after"] = native.prefs()
    require(report["before"] == report["after"], "Scroll changed playback")
    capture(out, "located")
    report["passed"] = True
    (out / "locate.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf8")
    print(report["target"], bounds, report["after"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    for key in ("run", "apk", "output"):
        parser.add_argument(key, type=Path)
    args = parser.parse_args()
    verify(args.run, args.apk, args.output)
