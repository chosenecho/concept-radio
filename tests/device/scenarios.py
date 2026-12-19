"""First run, foreground reader, killed process and shared-term playback on our read-only AVD."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile
import time

import qa

native, require, shell = qa.native, qa.require, qa.native.shell
PKG = qa.PKG


def apk_info(run, apk):
    order, fingerprint = qa.reference(run / "site")
    require(order[4]["termId"] == order[5]["termId"] and order[4]["episodeId"] == "sunk-cost"
            and order[5]["episodeId"] == "loss-aversion", "Expected shared concept in positions 5 and 6")
    identity, installed = native.identity()
    data = subprocess.check_output([native.adb_path(), "-s", native.SERIAL, "exec-out", "run-as", PKG,
                                    "cat", installed], timeout=120)
    require(qa.digest(data) == qa.digest(apk.read_bytes()), "Different APK installed")
    require(shell("wm size").strip() == "Physical size: 1080x2400", "Unexpected viewport")
    require(shell("settings get global airplane_mode_on") == "1" and shell("settings get global wifi_on") == "0",
            "Expected offline AVD")
    return order, dict(identity=identity, apk=qa.inspect(data, order), siteSha256=fingerprint,
                       passed=False, synthetic=False, screens={}, startedAt=time.time())


def page(report, path, name, *controls):
    nodes = qa.playing_ui()
    for control in controls:
        qa.button(nodes, control)
    png = subprocess.check_output([native.adb_path(), "-s", native.SERIAL, "exec-out", "screencap", "-p"])
    require(png.startswith(b"\x89PNG"), "Not a screenshot")
    (path / (name + ".png")).write_bytes(png)
    report["screens"][name] = dict(nodes=nodes, shot=qa.digest(png), width=int.from_bytes(png[16:20], "big"),
                                   height=int.from_bytes(png[20:24], "big"))
    return nodes


def has(nodes, text):
    return any(qa.compact(text) in qa.compact(node.get("text", "")) for node in nodes)


def posted():
    hits = re.findall(r"android\.permission\.POST_NOTIFICATIONS: granted=(true|false)", shell("dumpsys package " + PKG))
    require(hits and len(set(hits)) == 1, "Missing notification permission state")
    return hits[0] == "true"


def first_run(order, r, out, save):
    require(shell("pm clear " + PKG) == "Success", "Cannot reset only the disposable pilot")
    native.wake()
    qa.launch()
    r["permissionBefore"] = posted()
    require(not r["permissionBefore"], "Notifications were pre-granted")
    nodes = page(r, out, "first", "播放", "开启播放通知", "展开全文")
    require(has(nodes, order[0]["title"]), "Wrong first story")
    r["pid"] = qa.pid()
    r["tap"] = native.clock_ms()
    qa.tap(nodes, "播放")
    native.poll(lambda: native.prefs()["playing"] and native.prefs()["ms"] > 0, 7)
    r["start"] = qa.sample()
    nodes = qa.playing_ui()
    qa.tap(nodes, "展开全文")
    time.sleep(.7)
    page(r, out, "listening", "暂停", "收起全文")
    save()
    try:
        shell("input keyevent KEYCODE_SLEEP")
        native.poll(lambda: native.power() == "Asleep")
        r["sleep"] = qa.sample()
        require(r["sleep"]["playing"] and r["sleep"]["index"] == 0, "No first track")
        time.sleep(max(0, (r["apk"]["lengths"][0] - r["sleep"]["ms"]) / 1000) + 2)
        r["next"] = qa.sample()
        require(r["next"]["power"] == "Asleep" and r["next"]["playing"] and r["next"]["index"] == 1,
                "No background transition")
    finally:
        native.wake()
    time.sleep(.9)
    nodes = page(r, out, "second", "暂停", "收起全文")
    require(has(nodes, order[1]["title"]) and has(nodes, order[1]["cues"][0]["text"]), "Stale reader")
    r["permissionAfter"] = posted()
    require(not r["permissionAfter"], "Notification permission changed")
    r["log"] = qa.latest_log(r["pid"])
    events = native.parse_events(r["log"], r["pid"])
    require([(e["type"], e["index"]) for e in events] == [("START", 0), ("END", 0), ("START", 1)],
            "Unexpected initial sequence")
    r["startMs"] = events[0]["at"] - r["tap"]
    require(0 <= r["startMs"] <= 5000, "Unexpected start time")
    require(r["sleep"]["deviceMs"] <= events[1]["at"] < events[2]["at"] <= r["next"]["deviceMs"],
            "End outside sleep interval")
    # Deliberately kill the active test app, without sending a pause command.
    r["preKill"] = qa.sample()
    shell("am force-stop " + PKG)
    r["disk"] = native.prefs()
    require(r["preKill"]["playing"] and r["disk"]["index"] == 1 and r["disk"]["ms"] > 0, "Missing saved time")
    qa.launch()
    time.sleep(1.2)
    r["newPid"] = qa.pid()
    nodes = page(r, out, "reopen", "播放")
    r["restored"] = native.prefs()
    require(has(nodes, order[1]["title"]) and r["newPid"] != r["pid"] and
            r["restored"]["ms"] == r["disk"]["ms"] and not native.parse_events(
                qa.latest_log(r["newPid"]), r["newPid"]), "Auto-restart or lost position")
    qa.tap(nodes, "播放")
    native.poll(lambda: native.prefs()["ms"] > r["disk"]["ms"] + 400, 6)
    r["resumed"] = qa.sample()
    r["resumeLog"] = qa.latest_log(r["newPid"])
    started, = native.parse_events(r["resumeLog"], r["newPid"])
    require(started["type"] == "START" and started["index"] == 1 and r["resumed"]["playing"], "Wrong resume")
    offset = r["resumed"]["ms"] - (r["resumed"]["deviceMs"] - started["at"])
    r["resumeDriftMs"] = offset - r["disk"]["ms"]
    require(abs(r["resumeDriftMs"]) <= 1200, "Wrong resume point")
    qa.tap(qa.playing_ui(), "暂停")
    native.poll(lambda: not native.prefs()["playing"])
    save()


def display():
    night = shell("cmd uimode night").lower().strip().split()[-1]
    font = shell("settings get system font_scale")
    rotation = shell("wm user-rotation").strip()
    require(night in ("yes", "no", "auto") and re.fullmatch(r"(?:\d+(?:\.\d+)?|null)", font)
            and re.fullmatch(r"(free|lock [0-3])", rotation), "Unsupported screen baseline")
    return dict(night=night, font=font, rotation=rotation)


def reader(order, r, out, save):
    # With playback paused, advance to episode 5. The service must stay paused
    # across navigation, in-article seeks and configuration changes.
    for target in range(2, 5):
        qa.tap(qa.playing_ui(), "下一篇")
        native.poll(lambda: native.prefs()["index"] == target)
        time.sleep(.45)
    qa.tap(qa.playing_ui(), "展开全文")
    time.sleep(.6)
    nodes = page(r, out, "cost", "收起全文", "播放")
    require(has(nodes, order[4]["title"]), "Wrong story for shared term")
    cue = order[4]["cues"][1]
    paragraph, = [n for n in nodes if n.get("text", "").startswith(cue["text"])]
    x, y, right, bottom = qa.bounds(paragraph)
    require(right - x >= 200 and bottom - y >= 75, "Cannot tap a visible sentence")
    shell(f"input tap {x + 68} {y + 35}")
    time.sleep(.7)
    r["seek"] = native.prefs()
    require(abs(r["seek"]["ms"] - cue["start"] * 1000) <= 1 and not r["seek"]["playing"],
            "Sentence tap did not relocate the paused playhead")
    page(r, out, "sentence", "播放", "回到当前句")
    baseline = r["display"] = display()
    save()
    try:
        shell("settings put system font_scale 1.6")
        shell("cmd uimode night yes")
        time.sleep(2)
        page(r, out, "large", "播放", "下一篇", "上一篇", "收起全文", "回到当前句")
        shell("wm user-rotation lock 1")
        time.sleep(2)
        page(r, out, "wide", "播放", "下一篇", "上一篇", "收起全文", "回到当前句")
        require(r["screens"]["wide"]["width"] == 2400 and native.prefs() == r["seek"], "Rotation changed playback")
        r["changed"] = display()
        require(r["changed"]["night"] == "yes" and r["changed"]["font"] == "1.6", "Unexpected display settings")
    finally:
        shell("wm user-rotation " + baseline["rotation"])
        shell("cmd uimode night " + baseline["night"])
        shell("settings delete system font_scale" if baseline["font"] == "null" else
              "settings put system font_scale " + baseline["font"])
        time.sleep(2)
        require(display() == baseline, "Display settings not restored")
    nodes = page(r, out, "restored", "下一篇", "播放", "收起全文")
    require(native.prefs() == r["seek"], "Return changed playhead")
    qa.tap(nodes, "下一篇")
    time.sleep(.7)
    nodes = page(r, out, "loss", "播放", "回到当前句")
    require(has(nodes, order[5]["title"]) and has(nodes, order[5]["cues"][0]["text"]) and
            not has(nodes, order[4]["title"]), "Shared term confused two episodes")
    r["shared"] = native.prefs()
    require(r["shared"]["index"] == 5 and not r["shared"]["playing"], "Reader changed playback")
    source = order[5]["sources"][-1]["title"]
    for _ in range(5):
        if has(nodes, source):
            break
        shell("input swipe 520 1820 520 490 350")
        time.sleep(.65)
        nodes = qa.playing_ui()
    require(has(nodes, source), "Missing source")
    nodes = page(r, out, "sources", "回到当前句")
    qa.tap(nodes, "回到当前句")
    time.sleep(.65)
    nodes = page(r, out, "follow", "收起全文", "播放")
    require(has(nodes, order[5]["cues"][0]["text"]), "Reader did not follow")
    shell("input keyevent KEYCODE_BACK")
    time.sleep(.75)
    page(r, out, "closed", "展开全文", "播放")
    require(native.prefs() == r["shared"], "Manual reading changed playback")
    r["finalLog"] = qa.latest_log(r["newPid"])
    require(len(native.parse_events(r["finalLog"], r["newPid"])) == 1, "Reading caused a restart")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("run", type=Path)
    parser.add_argument("apk", type=Path)
    parser.add_argument("--reader-only", action="store_true", help="Repeat only after a paused second episode")
    args = parser.parse_args()
    order, r = apk_info(args.run, args.apk)
    out = Path(tempfile.mkdtemp(prefix="scenes-", dir=qa.ROOT / ".vitest/m3-qa"))
    print(out / "report.json", flush=True)

    def save():
        (out / "report.json").write_text(json.dumps(r, indent=2, ensure_ascii=False), encoding="utf8")

    try:
        r["readerOnly"] = args.reader_only
        if not args.reader_only:
            first_run(order, r, out, save)
        else:
            require(native.prefs()["index"] == 1 and not native.prefs()["playing"], "Expected paused track 2")
            r["newPid"] = qa.pid()
        reader(order, r, out, save)
        r["passed"] = True
        print("PASS", r.get("startMs"), r.get("resumeDriftMs"), r["seek"]["ms"])
    except BaseException as exc:
        r["failure"] = repr(exc)
        raise
    finally:
        r["finishedAt"] = time.time()
        save()


if __name__ == "__main__":
    main()
