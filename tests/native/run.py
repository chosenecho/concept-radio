"""Disposable emulator only. Run from the repository root with Python 3.10+."""
import argparse
import hashlib
import io
import json
import os
import re
import shutil
import subprocess
import tempfile
import time
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
SERIAL = "emulator-5586"
AVD = "Medium_Phone_API_37.0"
PKG = "org.conceptradio.pilot"
TAG = "RadioPilot"
SIX = [39006, 42720, 35745, 36088, 32842, 33397]
KEYS = ["survivorship-bias", "opportunity-cost", "diminishing-marginal-utility",
        "anchoring-effect", "sunk-cost", "loss-aversion"]
SECONDS = {"six": 200, "long": 1210}


def durations(mode):
    if mode == "six":
        return SIX.copy()
    tracks = json.loads((ROOT / "tests/mobile/tracks.json").read_text(encoding="utf-8"))
    require(len(tracks) == 33 and tracks[0]["id"] == "elec-ohm", "Unexpected long reference")
    return [round(t["seconds"] * 1000) for t in tracks]


def check_queue(queue, mode):
    lengths = durations(mode)
    keys = KEYS if mode == "six" else [t["id"] for t in json.loads(
        (ROOT / "tests/mobile/tracks.json").read_text(encoding="utf-8"))]
    tracks = queue["tracks"]
    require(queue["version"] and [t["key"] for t in tracks] == keys, "Wrong installed playlist")
    require(all(abs(t["durationMs"] - length) < 250 for t, length in zip(tracks, lengths)),
            "Unexpected track duration")
    return [t["durationMs"] for t in tracks]


def inspect_apk(data, mode):
    with zipfile.ZipFile(io.BytesIO(data)) as apk:
        queue = json.loads(apk.read("assets/queue.json"))
        check_queue(queue, mode)
        for track in queue["tracks"]:
            file = apk.getinfo("assets/" + track["path"])
            require(file.file_size > 0 and file.compress_type == zipfile.ZIP_STORED,
                    "Missing or compressed MP3 " + track["key"])
            require(hashlib.sha256(apk.read(file)).hexdigest() == track["sha256"],
                    "Audio hash mismatch " + track["key"])
    return {"sha256": hashlib.sha256(data).hexdigest(), "queue": queue}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def preferences(raw):
    values = {}
    for field in ET.fromstring(raw):
        name = field.get("name")
        if name in ("index", "ms"):
            values[name] = int(field.get("value"))
        elif name in ("playing", "completed"):
            require(field.get("value") in ("true", "false"), "Invalid boolean")
            values[name] = field.get("value") == "true"
        elif name in ("version", "error"):
            values[name] = field.text or ""
    require(all(k in values for k in ("index", "ms", "version", "playing", "completed")),
            "Incomplete player.xml")
    return values


def play_button(raw):
    start = raw.index("<hierarchy")
    tree = ET.fromstring(raw[start:raw.index("</hierarchy>", start) + len("</hierarchy>")])
    candidates = []
    for n in tree.iter("node"):
        if (n.get("package") == PKG and n.get("content-desc") == "播放" and
                n.get("enabled") == "true" and n.get("clickable") == "true"):
            x, y, right, bottom = map(int, re.findall(r"-?\d+", n.get("bounds", "")))
            require(0 <= x < right and 0 <= y < bottom, "Invalid play bounds")
            candidates.append(((x + right) // 2, (y + bottom) // 2))
    require(len(candidates) == 1, "Expected one enabled playback button")
    return candidates[0]


def parse_events(lines, pid):
    events = []
    for line in lines:
        m = re.match(r"^\s*(\d+\.\d+)\s+(\d+)\s+\d+\s+I\s+RadioPilot\s*:\s*"
                     r"(START|END) index=(\d+)\b", line)
        if m and int(m[2]) == pid:
            events.append({"at": round(float(m[1]) * 1000), "type": m[3], "index": int(m[4])})
    return events


def analyze(report):
    """Recalculate from raw logcat lines and snapshots. Never infer playback from a cursor alone."""
    mode = report["mode"]
    queue = report["apk"]["queue"]
    lengths = check_queue(queue, mode)
    rows = report["samples"]
    before, awake = rows[0], rows[-1]
    asleep = rows[1:-1]
    events = parse_events(report["log"], report["pid"])
    errors = []

    def check(ok, reason):
        if not ok:
            errors.append(reason)

    def position(row):
        return sum(lengths[:row["index"]]) + row["ms"]

    check(before["power"] == "Awake" and before["index"] == 0 and 0 <= before["ms"] <= 5000,
          "Not a cold start at index 0")
    check(report["sleepMs"] >= SECONDS[mode] * 1000, "Short sleep window")
    check(len(asleep) >= 2 and all(r["power"] == "Asleep" for r in asleep), "Missing Asleep evidence")
    check(awake["power"] == "Awake", "Guest did not wake")
    check(all(r["version"] == queue["version"] for r in rows), "Version changed")
    check(all(r["playing"] and not r["completed"] and not r.get("error") for r in rows),
          "Inactive, completed or error session")
    check(all(0 <= r["index"] < len(lengths) and 0 <= r["ms"] <= lengths[r["index"]] + 500
              for r in rows), "Out-of-range position")
    for a, b in zip(rows, rows[1:]):
        delta = position(b) - position(a)
        check(0 < b["at"] - a["at"] <= 45000, "Incomplete power sampling")
        check(delta >= 0 and abs(delta - (b["at"] - a["at"])) <= 3500,
              f"Discontinuous progress near {b['at']} ms")
    first, last = asleep[0], asleep[-1]
    check(first["index"] == 0, "First sleep sample arrived after track 0")
    advanced = position(last) - position(first)
    elapsed = last["at"] - first["at"]
    check(elapsed >= SECONDS[mode] * 1000 - 2000, "Insufficient observed sleep window")
    check(advanced >= (186000 if mode == "six" else 1200000), "Insufficient media progress")
    check(abs(advanced - elapsed) <= 3000, "Cumulative progress differs by more than 3 seconds")
    target = last["index"]
    check(target >= 5 and (mode != "six" or target == 5), "Fewer than five transitions")
    check(awake["index"] >= target and awake["index"] < len(lengths), "Incorrect resume index")
    paused = report["paused"]
    check(awake["index"] == paused["index"] and not paused["playing"]
          and not paused.get("error") and not paused["completed"] and paused["version"] == queue["version"]
          and 0 <= paused["ms"] - awake["ms"] <= 4000, "System media pause did not persist")
    expected = [("START", 0)]
    for i in range(min(len(lengths), awake["index"])):
        expected.extend([("END", i), ("START", i + 1)])
    check([(e["type"], e["index"]) for e in events] == expected, "Unpaired or out-of-order log")
    if events:
        for row in (first, last, awake):
            starts = [e for e in events if e["type"] == "START" and e["index"] == row["index"]]
            check(len(starts) == 1 and abs(row["deviceMs"] - starts[0]["at"] - row["ms"]) <= 3000,
                  "Log clock and stored position disagree")
    changes = []
    for start, end, nxt in zip(events[::2], events[1::2], events[2::2]):
        i = start["index"]
        if i >= len(lengths):
            errors.append("Unknown track in log")
            break
        played = end["at"] - start["at"]
        gap = nxt["at"] - end["at"]
        check(abs(played - lengths[i]) <= 1500 and gap >= 0, f"Timing mismatch at {i}")
        changes.append({"from": i, "to": nxt["index"], "playedMs": played, "gapMs": gap,
                        "asleep": first["deviceMs"] <= end["at"] <= nxt["at"] <= last["deviceMs"]})
    count = sum(c["asleep"] for c in changes)
    check(count >= 5, "Fewer than five END to START pairs while Asleep")
    return {"errors": errors, "changes": changes, "asleepTransitions": count,
            "elapsedMs": elapsed, "advancedMs": advanced, "lagMs": elapsed - advanced,
            "resumeDeltaMs": position(awake) - position(last) - (awake["at"] - last["at"])}


def adb_path():
    sdk = os.getenv("ANDROID_HOME") or os.getenv("ANDROID_SDK_ROOT")
    if not sdk:
        sdk = Path(os.getenv("LOCALAPPDATA", "")) / "Android/Sdk"
    binary = Path(sdk) / "platform-tools" / ("adb.exe" if os.name == "nt" else "adb")
    return str(binary) if binary.exists() else shutil.which("adb") or "adb"


def adb(*args):
    p = subprocess.run([adb_path(), "-s", SERIAL, *args], encoding="utf-8", errors="replace",
                       capture_output=True, timeout=120)
    if p.returncode:
        raise RuntimeError(p.stderr.strip() or p.stdout.strip() or "ADB command failed")
    return p.stdout.strip()


def shell(cmd):
    return adb("shell", cmd)


def poll(fn, timeout=45):
    end = time.monotonic() + timeout
    reason = "condition not met"
    while time.monotonic() < end:
        try:
            value = fn()
            if value:
                return value
        except (ValueError, RuntimeError, ET.ParseError) as exc:
            reason = str(exc)
        time.sleep(.3)
    raise TimeoutError(reason)


def check_host(serial=SERIAL):
    require(serial in ("emulator-5586", "emulator-5578"), "Unapproved emulator port")
    port = int(serial.split("-")[1])
    if os.name == "nt":
        cmd = ["powershell.exe", "-NoProfile", "-NonInteractive", "-Command",
               "Get-CimInstance Win32_Process -Filter \"Name='emulator.exe'\" | "
               "Select-Object -ExpandProperty CommandLine"]
    else:
        cmd = ["ps", "-A", "-o", "args="]
    lines = subprocess.check_output(cmd, encoding="utf-8", errors="replace", timeout=20).splitlines()
    require(any("emulator" in line and AVD in line and "-read-only" in line and
                re.search(rf"-ports?\s+{port}(?:,{port+1})?(?:\s|$)", line) for line in lines),
            f"Cannot confirm dedicated read-only AVD on port {port}")


def identity():
    check_host()
    require(adb("get-state") == "device", "Dedicated emulator unavailable")
    name = adb("emu", "avd", "name").splitlines()[0].strip()
    require(name == AVD and "1" in (shell("getprop ro.kernel.qemu"), shell("getprop ro.boot.qemu")), "Wrong AVD")
    require(shell("getprop sys.boot_completed") == "1", "AVD not booted")
    require(shell("getprop ro.build.version.sdk") == "37", "Unexpected API")
    apk = shell("pm path " + PKG).removeprefix("package:")
    require(re.fullmatch(r"/data/app/[A-Za-z0-9_./=~+-]+/base\.apk", apk), "Pilot APK missing")
    uid = shell("run-as " + PKG + " id -u")
    require(uid.isdigit(), "Expected debuggable Pilot APK")
    return {"avd": name, "serial": SERIAL, "package": PKG, "uid": uid, "api": 37}, apk


def power():
    output = shell("dumpsys power | grep 'mWakefulness='")
    match = re.search(r"mWakefulness=([A-Za-z]+)", output)
    require(match, "No named mWakefulness in dumpsys power")
    return match[1]


def clock_ms():
    stamp = shell("date +%s.%N")
    seconds, _, fraction = stamp.partition(".")
    return int(seconds) * 1000 + (int(fraction[:3].ljust(3, "0")) if fraction.isdigit() else 0)


def prefs():
    return preferences(shell("run-as " + PKG + " cat shared_prefs/player.xml"))


def wake():
    shell("input keyevent KEYCODE_WAKEUP")
    shell("wm dismiss-keyguard")
    poll(lambda: power() == "Awake")


def run(mode, save):
    info, path = identity()
    report = {"mode": mode, "identity": info, "samples": [], "log": [], "passed": False,
              "startedAt": time.time(), "synthetic": False}
    data = subprocess.check_output([adb_path(), "-s", SERIAL, "exec-out", "run-as", PKG, "cat", path],
                                   timeout=120)
    report["apk"] = inspect_apk(data, mode)
    save(report)
    require(shell("pm clear " + PKG) == "Success", "Pilot reset failed")
    shell("pm grant " + PKG + " android.permission.POST_NOTIFICATIONS")
    wake()
    shell("am start -n " + PKG + "/.MainActivity")
    x, y = poll(lambda: play_button(adb("shell", "-tt", "uiautomator dump /dev/tty")), 90)
    pid = report["pid"] = int(shell("pidof " + PKG))
    require(pid > 0, "Missing process")
    known = set()
    started = time.monotonic()

    def capture():
        state = power()
        device_ms = clock_ms()
        sample = prefs()
        # MediaPlayer above the next item may still be preparing at a poll boundary.
        if not sample["playing"] and not sample["ms"] and not sample.get("error"):
            report.setdefault("preparing", []).append({**sample, "deviceMs": device_ms})
            time.sleep(1)
            state = power()
            device_ms = clock_ms()
            sample = prefs()
        sample.update(at=round((time.monotonic() - started) * 1000), deviceMs=device_ms, power=state)
        report["samples"].append(sample)
        print(state, sample["at"], sample["index"], sample["ms"], sample["playing"], flush=True)
        lines = shell(f"logcat -d --pid={pid} -v epoch -v usec -s RadioPilot:I")
        for line in lines.splitlines():
            if TAG in line and line not in known:
                known.add(line)
                report["log"].append(line)
        save(report)
        return sample

    def playing():
        s = prefs()
        return s["playing"] and s["ms"] > 0

    shell(f"input tap {x} {y}")
    poll(playing)
    before = capture()
    require(before["index"] == 0 and before["ms"] <= 5000, "Did not start at the beginning")
    try:
        shell("input keyevent KEYCODE_SLEEP")
        poll(lambda: power() == "Asleep")
        start = time.monotonic()
        end = start + SECONDS[mode]
        while True:
            last = time.monotonic() >= end
            require(capture()["power"] == "Asleep", "Unexpected wake")
            if last:
                break
            time.sleep(max(0, min(30, end - time.monotonic())))
        report["sleepMs"] = int((time.monotonic() - start) * 1000)
    finally:
        wake()
    time.sleep(1.2)
    capture()
    require(int(shell("pidof " + PKG)) == pid, "Process changed")
    save(report)
    shell("input keyevent KEYCODE_MEDIA_PAUSE")
    time.sleep(1.5)
    report["paused"] = prefs()
    report["finishedAt"] = time.time()
    report["analysis"] = analyze(report)
    report["passed"] = not report["analysis"]["errors"]
    save(report)
    return report


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["six", "long", "audit"])
    parser.add_argument("file", nargs="?", type=Path)
    args = parser.parse_args()
    if args.mode == "audit":
        if not args.file:
            parser.error("audit requires a saved report.json")
        report = json.loads(args.file.read_text(encoding="utf-8"))
        result = analyze(report)
        print("SYNTHETIC" if report.get("synthetic") else "Device report", report["mode"])
        print(json.dumps(result, indent=2))
        return int(bool(result["errors"]) or not report.get("passed"))
    if args.file:
        parser.error("Unexpected file argument")
    root = ROOT / ".vitest/native-qa"
    root.mkdir(parents=True, exist_ok=True)
    file = Path(tempfile.mkdtemp(prefix=args.mode + "-", dir=root)) / "report.json"
    print(file, flush=True)

    def save(report):
        file.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    try:
        report = run(args.mode, save)
    except Exception as exc:
        report = json.loads(file.read_text(encoding="utf-8")) if file.exists() else {}
        report.update(passed=False, failure=str(exc))
        save(report)
        raise
    print(json.dumps(report["analysis"], indent=2))
    return int(not report["passed"])


if __name__ == "__main__":
    raise SystemExit(main())
