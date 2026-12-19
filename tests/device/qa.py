"""M3 independent APK, natural completion and reader checks. Python 3.10+."""
import argparse
import hashlib
import io
import json
import math
import re
import subprocess
import sys
import tempfile
import time
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "tests/native"))
import run as native

require = native.require
PKG = native.PKG


def digest(data):
    return hashlib.sha256(data).hexdigest()


def reference(site):
    site = site.resolve(strict=True)
    raw = (site.parent / "chapter-order.json").read_bytes()
    order = json.loads(raw)
    require(isinstance(order, list) and order, "Empty chapter order")
    require(len({e["episodeId"] for e in order}) == len(order), "Duplicate episode")
    require(len({e["sha256"] for e in order}) == len(order), "Duplicate recording")
    chapters = json.loads((site / "m1b-chapters/index.json").read_bytes())["chapters"]
    require(len(chapters) == len(order), "Chapter count mismatch")
    offset = 0
    for e, chapter in zip(order, chapters):
        key = e["episodeId"]
        require(chapter["key"] == key and chapter["url"] == e["audioUrl"] and
                all(chapter[k] == e[k] for k in ("sha256", "revision", "termId")), "Wrong chapter " + key)
        require(abs(chapter["start"] - offset) <= .002 and
                abs(chapter["end"] - chapter["start"] - e["duration"]) <= .002, "Bad chapter time " + key)
        offset = chapter["end"]
        require(not key.startswith("fixture-") and e["approval"] == "approved" and
                e["quality"] == "checked", "Unapproved " + key)
        audio = (site / e["audioUrl"].lstrip("/")).resolve(strict=True)
        require(audio.is_relative_to(site) and digest(audio.read_bytes()) == e["sha256"],
                "Site audio mismatch " + key)
        require(e["cues"] and e["sources"] and isinstance(e["deconstruct"], list), "Missing reading " + key)
        require(digest("".join(c["text"] for c in e["cues"]).encode()) == e["scriptSha256"],
                "Script hash mismatch " + key)
        end = 0
        for cue in e["cues"]:
            require(cue["text"] and abs(cue["start"] - end) < .001 and cue["end"] > end,
                    "Invalid timeline " + key)
            end = cue["end"]
        require(abs(end - e["duration"]) < .002, "Duration mismatch " + key)
    return order, digest(raw)


def version(mode, tracks):
    fields = ("key", "termId", "title", "revision", "path", "sha256", "durationMs")
    playback = [{k: t[k] for k in fields} for t in tracks]
    raw = json.dumps(playback, ensure_ascii=False, separators=(",", ":"))
    return mode + "-" + digest(raw.encode())[:16]


def inspect(data, order):
    with zipfile.ZipFile(io.BytesIO(data)) as apk:
        names = apk.namelist()
        require("classes.dex" in names and len(set(names)) == len(names), "Invalid APK entries")
        queue = json.loads(apk.read("assets/queue.json"))
        tracks = queue["tracks"]
        require(len(tracks) == len(order) and queue["version"], "Wrong APK queue")
        mode = queue["version"].split("-")[0]
        require(mode in ("series", "six") and queue["version"] == version(mode, tracks),
                "Wrong playback version")
        paths = {"assets/" + t["path"] for t in tracks}
        require(len(paths) == len(order) and paths == {n for n in names if n.endswith(".mp3")},
                "Extra, missing or reused MP3")
        for t, e in zip(tracks, order):
            key = e["episodeId"]
            require(t["key"] == key, "Wrong queue order at " + key)
            for field in ("termId", "title", "revision", "sha256", "cues", "sources", "deconstruct"):
                require(t.get(field) == e[field], f"{key}: {field} differs from compiled order")
            require(type(t["durationMs"]) is int and t["durationMs"] == math.floor(e["cues"][-1]["end"] * 1000 + .5),
                    "APK duration mismatch " + key)
            entry = apk.getinfo("assets/" + t["path"])
            require(entry.compress_type == zipfile.ZIP_STORED and digest(apk.read(entry)) == e["sha256"],
                    "APK MP3 mismatch " + key)
    return {"sha256": digest(data), "version": queue["version"], "lengths": [t["durationMs"] for t in tracks]}


def events(report):
    return native.parse_events(report["log"], report["pid"])


def validate_state(row, apk, finished=False):
    lengths = apk["lengths"]
    i = row["index"]
    require(0 <= i < len(lengths) and 0 <= row["ms"] <= lengths[i] + 500, "Invalid position")
    require(row["version"] == apk["version"] and not row.get("error"), "Wrong or failed session")
    require(row["completed"] == finished and row["playing"] != finished, "Incorrect playback state")
    if finished:
        require(i == len(lengths) - 1 and abs(row["ms"] - lengths[i]) <= 500, "Not at queue end")


def full_result(r):
    apk = r["apk"]
    lengths = apk["lengths"]
    log = events(r)
    require([(e["type"], e["index"]) for e in log] ==
            [(kind, i) for i in range(len(lengths)) for kind in ("START", "END")],
            "Missing, repeated or out-of-order START/END")
    first, *sleep = r["samples"]
    require(len(sleep) >= 2 and all(s["power"] == "Asleep" for s in sleep), "Missing sleep evidence")
    require(first["power"] == "Awake" and first["index"] == sleep[0]["index"] == 0 and
            0 < first["ms"] <= 5000, "Expected one cold start at zero")
    require(r["tapDeviceMs"] <= log[0]["at"] <= first["deviceMs"], "Start not tied to play tap")
    require(sleep[0]["deviceMs"] <= log[1]["at"] and log[-1]["at"] <= sleep[-1]["deviceMs"],
            "Not all ends observed under screen-off")
    starts = log[::2]
    ends = log[1::2]
    played = [b["at"] - a["at"] for a, b in zip(starts, ends)]
    gaps = [a["at"] - b["at"] for a, b in zip(starts[1:], ends)]
    for i, (actual, nominal) in enumerate(zip(played, lengths)):
        require(actual > 0 and abs(actual - nominal) <= 1500, f"Track {i}: duration {actual} vs {nominal}")
    require(all(0 <= gap <= 1000 for gap in gaps), "Invalid or slow handoff")
    actual = log[-1]["at"] - log[0]["at"]
    nominal = sum(lengths)
    host_elapsed = sleep[-1]["at"] - first["at"]
    require(actual - 5500 <= host_elapsed <= actual + 35000, "Host time disagrees with logcat")
    require(abs(actual - nominal) <= max(3000, math.ceil(nominal * .003)), "Total duration mismatch")
    require(min(actual, nominal) >= r["minimumMs"], "Below requested duration")
    previous = None
    for row in r["samples"]:
        finished = row is sleep[-1]
        validate_state(row, apk, finished)
        i = row["index"]
        at = row["deviceMs"]
        if not finished:
            require(abs(at - starts[i]["at"] - row["ms"]) <= 3000, "Position disagrees with START")
        if previous:
            delta = row["at"] - previous["at"]
            require(0 < delta <= 35000 and abs(at - previous["deviceMs"] - delta) <= 2000,
                    "Incomplete sampling or clock jump")
            require((i, row["ms"]) >= (previous["index"], previous["ms"]), "Position regressed")
        previous = row
    require(r["oldPid"] == r["pid"] != r["newPid"], "Unexpected process identity")
    require(not native.parse_events(r["reopenLog"], r["newPid"]), "Unexpected restart after relaunch")
    for row in (r["wake"], r["reopen"]):
        validate_state(row, apk, True)
        require(row["power"] == "Awake" and row["ms"] == sleep[-1]["ms"], "Lost completed state")
    require(any("本组已结束" in text for text in r["endedUI"]), "No visible completed state after relaunch")
    return {"count": len(lengths), "transitions": len(gaps), "playedMs": played, "gapsMs": gaps,
            "expectedMs": nominal, "elapsedMs": actual, "deltaMs": actual - nominal, "hostMs": host_elapsed,
            "asleepObservedMs": sleep[-1]["at"] - sleep[0]["at"],
            "asleepUntilEndMs": log[-1]["at"] - sleep[0]["deviceMs"]}


def dump():
    raw = native.adb("shell", "-tt", "uiautomator dump /dev/tty")
    require("<hierarchy" in raw and "</hierarchy>" in raw, "Cannot obtain idle Android UI: " + raw[:90])
    tree = ET.fromstring(raw[raw.index("<hierarchy"):raw.index("</hierarchy>") + len("</hierarchy>")])
    nodes = [n.attrib for n in tree.iter("node") if n.get("package") == PKG]
    require(nodes, "Pilot UI unavailable")
    return nodes


def playing_ui():
    # Android's dump waits for one quiet second. Progress accessibility
    # notifications during audio playback can legitimately prevent that.
    raw = native.shell("am instrument -w -r org.conceptradio.readprobe/.ReaderProbe")
    prefix = "INSTRUMENTATION_RESULT: radioNodes="
    lines = [line[len(prefix):] for line in raw.splitlines() if line.startswith(prefix)]
    require(len(lines) == 1 and "INSTRUMENTATION_CODE: 0" in raw,
            "No reader snapshot. Build/install the M3 reading probe first.")
    nodes = json.loads(lines[0])
    require(isinstance(nodes, list) and nodes and all(n.get("package") == PKG for n in nodes),
            "Unexpected app or missing UI")
    return nodes


def bounds(node):
    x, y, right, bottom = map(int, re.findall(r"-?\d+", node["bounds"]))
    require(0 <= x < right and 0 <= y < bottom, "Not on screen")
    return x, y, right, bottom


def button(nodes, name):
    matches = [node for node in nodes if node.get("content-desc") == name and
               node.get("enabled") == "true" and node.get("clickable") == "true"]
    require(len(matches) == 1, "Expected button " + name)
    return bounds(matches[0])


def tap(nodes, name):
    x, y, right, bottom = button(nodes, name)
    native.shell(f"input tap {(x + right) // 2} {(y + bottom) // 2}")


def pid():
    return int(native.shell("pidof " + PKG))


def launch():
    native.shell("am start -n " + PKG + "/.MainActivity")

    def ready():
        nodes = dump()
        button(nodes, "播放")
        return nodes
    return native.poll(ready, 90)


def latest_log(process):
    lines = native.shell(f"logcat -d --pid={process} -v epoch -v usec -s RadioPilot:I")
    return [line for line in lines.splitlines() if native.TAG in line]


def collect(r):
    previous = Counter(r["log"])
    for line in latest_log(r["pid"]):
        if previous[line]:
            previous[line] -= 1
        else:
            r["log"].append(line)


def sample():
    state = native.power()
    snapshot = native.prefs()
    device = native.clock_ms()
    return {**snapshot, "power": state, "deviceMs": device, "at": round(time.monotonic() * 1000)}


def full(r, save):
    expected = sum(r["apk"]["lengths"]) / 1000
    deadline = time.monotonic() + expected + max(40, expected * .05)
    try:
        native.shell("input keyevent KEYCODE_SLEEP")
        native.poll(lambda: native.power() == "Asleep")
        while True:
            row = sample()
            require(row["power"] == "Asleep", "Unexpected wake")
            if not row["playing"] and not row["ms"] and not row["completed"] and not row.get("error"):
                r.setdefault("preparing", []).append(row)
                time.sleep(1)
                row = sample()
            r["samples"].append(row)
            collect(r)
            save()
            print(row["power"], row["index"], row["ms"], row["completed"], flush=True)
            require(row["power"] == "Asleep" and not row.get("error"), "Wake or playback error")
            if row["completed"]:
                break
            require(row["playing"] and time.monotonic() < deadline, "Stopped or exceeded time budget")
            remaining = expected - (row["at"] - r["samples"][0]["at"]) / 1000
            time.sleep(min(20, max(1, remaining - 2)))
    finally:
        native.wake()
    time.sleep(1)
    r["wake"] = sample()
    r["oldPid"] = pid()
    collect(r)
    save()
    native.shell("am force-stop " + PKG)
    nodes = launch()
    r["newPid"] = pid()
    r["endedUI"] = [n["text"] for n in nodes if n.get("text")]
    time.sleep(1.5)
    r["reopen"] = sample()
    r["reopenLog"] = latest_log(r["newPid"])
    save()


def compact(text):
    return "".join(text.split())


def check_text(pages, entry):
    text = compact("".join(t for page in pages for t in page["texts"]))
    require(compact(entry["title"]) in text, "Reader heading missing")
    cursor = 0
    for cue in entry["cues"]:
        part = compact(cue["text"])
        start = text.find(part, cursor)
        require(start >= 0, "Missing or out-of-order cue " + cue["id"])
        cursor = start + len(part)
    for part in [*entry["deconstruct"], *(s["title"] for s in entry["sources"])]:
        require(compact(part) in text, "Missing explanation or source: " + part)
    return text


def reading_result(r, order):
    log = events(r)
    require([(e["type"], e["index"]) for e in log] == [("START", 0), ("START", 1)],
            "Unexpected restart or end during reading")
    require(r["oldPid"] == r["pid"], "Reader process changed")
    first, = r["samples"]
    require(first["index"] == 0 and 0 < first["ms"] <= 5000 and first["power"] == "Awake"
            and r["tapDeviceMs"] <= log[0]["at"] <= first["deviceMs"], "Wrong start")
    validate_state(first, r["apk"])
    stages = ("open", "close", "again", "next", "pause")
    require([step["action"] for step in r["reader"]] == list(stages), "Missing reader step")
    previous = first
    for step in r["reader"]:
        action, pages = step["action"], step["pages"]
        i = int(action in ("next", "pause"))
        require(pages, "Empty UI evidence")
        for page in pages:
            row = page["state"]
            require(row["power"] == "Awake" and row["index"] == i and
                    row["deviceMs"] > previous["deviceMs"], "Wrong visible episode or time")
            toggle = "展开全文" if action == "close" else "收起全文"
            control = "播放" if action == "pause" else "暂停"
            require(toggle in page["buttons"] and control in page["buttons"], "Missing controls")
            if action == "pause":
                require(not row["playing"] and abs(row["ms"] - previous["ms"]) <= 2500, "Pause failed")
                validate_state({**row, "playing": True}, r["apk"])
            else:
                validate_state(row, r["apk"])
                require(abs(row["deviceMs"] - log[i]["at"] - row["ms"]) <= 2300,
                        "Reading interrupted playback")
                if previous["index"] == i:
                    require(row["ms"] > previous["ms"], "No progress while reading")
            previous = row
        if action in ("open", "next"):
            text = check_text(pages, order[i])
            if i:
                current = compact(json.dumps(order[1], ensure_ascii=False))
                require(all(compact(c["text"]) not in text for c in order[0]["cues"]
                            if compact(c["text"]) not in current), "Stale first episode")
        if action == "close":
            hidden = compact("".join(pages[0]["texts"]))
            require(not all(compact(c["text"]) in hidden for c in order[0]["cues"]), "Reader still visible")
        if action == "again":
            require(previous["deviceMs"] <= r["nextDeviceMs"] <= log[1]["at"], "Unexpected switch")
            require("下一篇" in pages[-1]["buttons"], "Next unavailable")
    return {"episodes": [e["episodeId"] for e in order[:2]], "actions": list(stages),
            "pages": [len(s["pages"]) for s in r["reader"]], "starts": len(log)}


def reader_page(nodes):
    buttons = [n.get("content-desc") for n in nodes if n.get("clickable") == "true"
               and n.get("enabled") == "true" and n.get("content-desc")]
    return {"buttons": buttons, "texts": [n["text"] for n in nodes if n.get("text")],
            "state": sample()}


def reading(r, order, save):
    r["reader"] = []
    nodes = playing_ui()
    for action, name in [("open", "展开全文"), ("close", "收起全文"), ("again", "展开全文"),
                         ("next", "下一篇"), ("pause", "暂停")]:
        if action == "next":
            r["nextDeviceMs"] = native.clock_ms()
        tap(nodes, name)
        pages = []
        r["reader"].append({"action": action, "pages": pages})
        time.sleep(.4)
        while True:
            nodes = playing_ui()
            pages.append(reader_page(nodes))
            collect(r)
            save()
            if action not in ("open", "next"):
                break
            try:
                check_text(pages, order[int(action == "next")])
                break
            except ValueError:
                scrolls = [n for n in nodes if n.get("scrollable") == "true"]
                if not scrolls or len(pages) >= 12 or (len(pages) > 1 and
                        pages[-1]["texts"] == pages[-2]["texts"]):
                    raise
                left, top, right, bottom = bounds(scrolls[-1])
                x = (left + right) // 2
                margin = (bottom - top) // 5
                native.shell(f"input swipe {x} {bottom-margin} {x} {top+margin} 400")
                time.sleep(.35)
    r["oldPid"] = pid()
    collect(r)
    save()


def analyze(r, order, fingerprint):
    require(r["siteSha256"] == fingerprint, "Compiled order changed")
    if not r["synthetic"]:
        info = r["identity"]
        require((info["avd"], info["serial"], info["package"], info["api"]) ==
                (native.AVD, native.SERIAL, PKG, 37), "Wrong test environment")
    require(r["apk"]["lengths"] == [math.floor(e["cues"][-1]["end"]*1000 + .5) for e in order],
            "Timeline changed")
    require(r["mode"] in ("reading", "full"), "Unknown report mode")
    return full_result(r) if r["mode"] == "full" else reading_result(r, order)


def run_live(args, order, fingerprint):
    target = ROOT / ".vitest/m3-qa"
    target.mkdir(parents=True, exist_ok=True)
    path = Path(tempfile.mkdtemp(prefix=args.mode + "-", dir=target)) / "report.json"
    print(path, flush=True)
    r = {"mode": args.mode, "siteSha256": fingerprint, "minimumMs": args.min_seconds * 1000,
         "passed": False, "synthetic": False, "startedAt": time.time(), "samples": [], "log": []}

    def save():
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps(r, indent=2, ensure_ascii=False), encoding="utf-8")
        tmp.replace(path)

    launched = False
    try:
        r["identity"], installed = native.identity()
        data = subprocess.check_output([native.adb_path(), "-s", native.SERIAL, "exec-out",
                                        "run-as", PKG, "cat", installed], timeout=120)
        r["apk"] = inspect(data, order)
        del data
        require(sum(r["apk"]["lengths"]) >= r["minimumMs"], "Queue too short")
        require(args.mode != "reading" or len(order) >= 2, "Reading needs two episodes")
        save()
        require(native.shell("pm clear " + PKG) == "Success", "Pilot reset failed")
        native.shell("pm grant " + PKG + " android.permission.POST_NOTIFICATIONS")
        native.wake()
        nodes = launch()
        launched = True
        r["pid"] = pid()
        r["tapDeviceMs"] = native.clock_ms()
        tap(nodes, "播放")

        def advancing():
            row = native.prefs()
            return row["playing"] and row["ms"] > 0

        native.poll(advancing, 15)
        r["samples"].append(sample())
        collect(r)
        save()
        require(r["samples"][0]["index"] == 0 and 0 < r["samples"][0]["ms"] <= 5000,
                "Initial position wrong")
        if args.mode == "full":
            full(r, save)
        else:
            reading(r, order, save)
        r["result"] = analyze(r, order, fingerprint)
        r["passed"] = True
        return r["result"]
    except BaseException as exc:
        r["failure"] = repr(exc)
        if launched:
            try:
                native.shell("am force-stop " + PKG)
            except Exception as stop_error:
                r["cleanupError"] = repr(stop_error)
        raise
    finally:
        r["finishedAt"] = time.time()
        save()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("verify", "audit", "full", "reading"))
    parser.add_argument("--site", type=Path, required=True)
    parser.add_argument("--apk", type=Path, help="Local APK, required for verify and audit")
    parser.add_argument("--report", type=Path, help="Raw JSON for offline audit")
    parser.add_argument("--min-seconds", type=int, default=0, help="Minimum nominal and actual runtime for full")
    args = parser.parse_args()
    order, fingerprint = reference(args.site)
    if args.mode in ("verify", "audit"):
        require(args.apk and not args.min_seconds, "Offline modes require --apk, no --min-seconds")
        apk = inspect(args.apk.read_bytes(), order)
        if args.mode == "verify":
            return {**apk, "siteSha256": fingerprint, "expectedMs": sum(apk["lengths"])}
        require(args.report, "Missing --report")
        report = json.loads(args.report.read_bytes())
        require(report["apk"] == apk, "Different APK")
        return {"synthetic": report["synthetic"], **analyze(report, order, fingerprint)}
    require(not args.apk and not args.report and args.min_seconds >= 0 and
            (args.mode == "full" or not args.min_seconds), "Invalid live options")
    return run_live(args, order, fingerprint)


if __name__ == "__main__":
    print(json.dumps(main(), indent=2))
