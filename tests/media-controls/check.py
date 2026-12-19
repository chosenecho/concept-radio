"""Media keys, cold restart and real audio-focus evidence for the pilot AVD."""
import argparse
import json
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "tests/device"))
import qa
from interruptions import PROBE

native = qa.native
require, PKG = native.require, native.PKG
FOCUS = {"transient": 2, "duck": 3, "manual-pause": 2, "permanent": 1}
MODES = {"controls": ["controls"], "focus": list(FOCUS), "all": ["controls", *FOCUS]}
PLAY, PAUSE = "KEYCODE_MEDIA_PLAY", "KEYCODE_MEDIA_PAUSE"
NEXT, PREV = "KEYCODE_MEDIA_NEXT", "KEYCODE_MEDIA_PREVIOUS"


def baseline(site, apk, probe, mode):
    order, fingerprint = qa.reference(site)
    info = qa.inspect(apk.read_bytes(), order)
    result = dict(siteSha256=fingerprint, apk=info)
    if mode in ("focus", "all"):
        require(probe is not None, "Specify --probe with the installed FocusProbe APK")
        result["probeSha256"] = qa.digest(probe.read_bytes())
    return result


def installed(base):
    # The probe is not debuggable. Read its installed public APK as shell.
    info, path = native.identity()
    command = [native.adb_path(), "-s", native.SERIAL, "exec-out"]
    data = subprocess.check_output([*command, "run-as", PKG, "cat", path], timeout=120)
    require(qa.digest(data) == base["apk"]["sha256"], "Installed pilot differs from --apk")
    if "probeSha256" in base:
        path = native.shell("pm path " + PROBE).removeprefix("package:")
        require(re.fullmatch(r"/data/app/[A-Za-z0-9_./=~+-]+/base\.apk", path), "Missing probe")
        probe = subprocess.check_output([*command, "cat", path], timeout=30)
        require(qa.digest(probe) == base["probeSha256"], "Installed probe differs from --probe")
    return info


def check_log(lines, pid, starts):
    log = native.parse_events(lines, pid)
    require(len(log) == len(starts), "Restart, missing START or unexpected END")
    for event, row in zip(log, starts):
        require(event["type"] == "START" and event["index"] == row["state"]["index"] and
                row["sent"] <= event["at"] <= row["at"], "START disagrees with command or episode")
    return log


def check_steps(case, apk, expected):
    rows = case["steps"]
    require([s["action"] for s in rows] == [e[0] for e in expected], "Wrong command sequence")
    previous = None
    for row, (_, index, playing) in zip(rows, expected):
        s = row["state"]
        require(type(row["pid"]) is int and row["pid"] > 0, "Missing pilot PID")
        require(s["version"] == apk["version"] and s["error"] == "" and s["completed"] is False,
                "Failed, completed or stale session")
        require(s["index"] == index and s["playing"] is playing and
                type(s["ms"]) is int and 0 < s["ms"] < apk["lengths"][index], "Wrong playback state")
        require(row["sent"] <= row["at"], "Invalid device time")
        if previous:
            require(previous["at"] <= row["sent"] and row["host"] > previous["host"] and
                    abs(row["at"] - previous["at"] - row["host"] + previous["host"]) <= 1500,
                    "Clock jump or observations out of order")
            require((row["pid"] != previous["pid"]) == (row["action"] == "cold-launch"),
                    "Unexpected process continuity")
        previous = row
    require(500 <= rows[0]["state"]["ms"] <= 5000, "Did not start from the beginning")
    return rows


def advance(before, after, minimum=0):
    delta = after["state"]["ms"] - before["state"]["ms"]
    require(minimum <= delta < 3500, "Playback stalled, rewound or jumped")
    return delta


def controls_result(case, apk):
    i = int(len(apk["lengths"]) > 1)
    switches = [(NEXT, 1, True), (PREV, 0, True), (NEXT, 1, True)] if i else []
    rows = check_steps(case, apk, [("tap-play", 0, True), *switches, (PAUSE, i, False),
                                  (PLAY, i, True), (PAUSE, i, False), ("cold-launch", i, False),
                                  ("tap-play", i, True), (PAUSE, i, False)])
    paused, playing, saved, cold, resumed, final = rows[-6:]
    require(all(500 <= row["state"]["ms"] <= 5000 for row in rows[:-6]), "Switch failed to start at zero")
    require(rows[-7]["state"]["ms"] >= 2000, "Insufficient playback before pause")
    advance(rows[-7], paused)
    advance(paused, playing, 200)
    advance(playing, saved)
    require(saved["state"] == cold["state"] and cold["at"] - cold["sent"] >= 1000,
            "Cold start did not retain the paused position")
    advance(cold, resumed, 200)
    advance(resumed, final)
    check_log(case["playerLog"], saved["pid"], [*rows[:-6], playing])
    check_log(case["coldLog"], cold["pid"], [resumed])
    return dict(switches=len(switches), pausedMs=saved["state"]["ms"],
                restoredMs=cold["state"]["ms"], resumedMs=resumed["state"]["ms"])


def probe_events(lines, pid):
    events = []
    for line in lines:
        m = re.match(r"^\s*(\d+\.\d+)\s+(\d+)\s+\d+\s+I\s+FocusProbe\s*:\s*(.+?)\s*$", line)
        if m and int(m[2]) == pid:
            events.append((round(float(m[1])*1000), m[3]))
    return events


def focus_result(case, apk):
    name = case["name"]
    gain, resume = FOCUS[name], name in ("transient", "duck")
    expected = [("tap-play", 0, True), ("gain-" + str(gain), 0, False),
                (PAUSE if name == "manual-pause" else "hold", 0, False), ("KEYCODE_BACK", 0, resume)]
    if resume:
        expected.append((PAUSE, 0, False))
    rows = check_steps(case, apk, expected)
    start, paused, held, after = rows[:4]
    require(start["state"]["ms"] >= 1100, "Interruption too early")
    advance(start, paused)
    require(held["host"] - paused["host"] >= 1400 and held["state"] == paused["state"],
            "Pause did not hold through interruption")
    require(case["probePid"] > 0 and case["probePid"] != start["pid"], "Wrong probe process")
    events = probe_events(case["probeLog"], case["probePid"])
    require([msg for _, msg in events] == [f"gain={gain} result=1", "release=1"],
            "Wrong focus mode, failed request or missing release")
    acquired, released = [at for at, _ in events]
    require(paused["sent"] <= acquired <= paused["at"] and after["sent"] <= released <= after["at"],
            "Probe events outside the interruption")
    log = check_log(case["playerLog"], start["pid"], [start, after] if resume else [start])
    if resume:
        require(log[1]["at"] >= released - 100, "Started before focus release")
        advance(paused, after, 300)
        advance(after, rows[-1])
    else:
        require(after["state"] == paused["state"] and after["at"] - released >= 2500,
                "Unexpected resume or insufficient post-release observation")
    return dict(gain=gain, heldMs=released-acquired, autoResume=resume,
                pausedMs=paused["state"]["ms"], afterMs=after["state"]["ms"])


def analyze(report, base):
    require(report["baseline"] == base, "Site, APK or probe changed")
    require(type(report["synthetic"]) is bool, "Missing report provenance")
    if not report["synthetic"]:
        require(report["startedAt"] > 0, "Missing run start")
    info = report["identity"]
    require((info["avd"], info["serial"], info["package"], info["api"]) ==
            (native.AVD, native.SERIAL, PKG, 37) and info["uid"].isdigit(), "Unexpected target")
    mode = report["mode"]
    require(mode in MODES and [c["name"] for c in report["cases"]] == MODES[mode], "Missing or repeated case")
    result = {}
    for case in report["cases"]:
        name = case["name"]
        result[name] = (controls_result if name == "controls" else focus_result)(case, base["apk"])
    return result


class Capture:
    """Keep each input and its resulting player.xml snapshot together."""
    def __init__(self, case, save):
        self.case, self.save = case, save
        self.nodes = None

    def launch(self):
        self.nodes = qa.launch()
        qa.button(self.nodes, "展开全文")

    def probe_log(self, token):
        pid = self.case["probePid"]
        raw = native.shell(f"logcat -d --pid={pid} -v epoch -v usec -s FocusProbe:I")
        self.case["probeLog"] = raw.splitlines()
        return any(msg == token for _, msg in probe_events(self.case["probeLog"], pid))

    def step(self, action, index, playing, minimum=0, wait=0):
        row = {"action": action, "sent": native.clock_ms()}
        self.case["steps"].append(row)
        self.save()
        if action == "tap-play":
            qa.tap(self.nodes, "播放")
        elif action == "cold-launch":
            native.shell("am force-stop " + PKG)
            self.launch()
        elif action.startswith("gain-"):
            gain = FOCUS[self.case["name"]]
            native.shell(f"am start -W -n {PROBE}/.FocusProbe --ei gain {gain}")
            self.case["probePid"] = int(native.shell("pidof " + PROBE))
            native.poll(lambda: self.probe_log(f"gain={gain} result=1"), 8)
        elif action != "hold":
            native.shell("input keyevent " + action)
            if action == "KEYCODE_BACK":
                native.poll(lambda: self.probe_log("release=1"), 8)
        if wait:
            time.sleep(wait)

        def read():
            s = row["state"] = native.prefs()
            if s["index"] == index and s["playing"] == playing and s["ms"] >= minimum:
                return s

        try:
            state = native.poll(read, 12)
        finally:
            row.update(pid=qa.pid(), at=native.clock_ms(), host=round(time.monotonic() * 1000))
            key = "coldLog" if any(s["action"] == "cold-launch" for s in self.case["steps"]) else "playerLog"
            self.case[key] = qa.latest_log(row["pid"])
            self.save()
        return state["ms"]

    def controls(self, count):
        # Keep the six-track controls.py sequence, with an extra media PLAY
        # while the MediaSession is still active before killing the process.
        i = int(count > 1)
        self.step("tap-play", 0, True, 500 if i else 2000)
        if i:
            self.step(NEXT, 1, True, 500)
            self.step(PREV, 0, True, 500)
            self.step(NEXT, 1, True, 2000)
        paused = self.step(PAUSE, i, False, 2000)
        playing = self.step(PLAY, i, True, paused + 200)
        saved = self.step(PAUSE, i, False, playing)
        self.step("cold-launch", i, False, 2000, wait=1.1)
        resumed = self.step("tap-play", i, True, saved + 200)
        self.step(PAUSE, i, False, resumed)

    def focus(self, name):
        # Same system focus gain and cancellation protocol as interruptions.py.
        self.step("tap-play", 0, True, 1100)
        paused = self.step(f"gain-{FOCUS[name]}", 0, False)
        self.step(PAUSE if name == "manual-pause" else "hold", 0, False, wait=1.5)
        if name in ("transient", "duck"):
            resumed = self.step("KEYCODE_BACK", 0, True, paused + 300)
            self.step(PAUSE, 0, False, resumed)
        else:
            self.step("KEYCODE_BACK", 0, False, wait=2.65)


def run_live(mode, base):
    dest = ROOT / ".vitest/m3-controls"
    dest.mkdir(parents=True, exist_ok=True)
    path = Path(tempfile.mkdtemp(prefix=mode+"-", dir=dest)) / "report.json"
    print(path.relative_to(ROOT).as_posix(), flush=True)
    report = dict(synthetic=False, baseline=base, mode=mode, startedAt=time.time(), passed=False, cases=[])

    def save():
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(path)

    try:
        report["identity"] = installed(base)
        save()
        native.wake()
        try:
            for name in MODES[mode]:
                case = dict(name=name, steps=[])
                report["cases"].append(case)
                capture = Capture(case, save)
                if name in FOCUS:
                    native.shell("am force-stop " + PROBE)
                require(native.shell("pm clear " + PKG) == "Success", "Pilot reset failed")
                native.shell("pm grant " + PKG + " android.permission.POST_NOTIFICATIONS")
                capture.launch()
                if name == "controls":
                    capture.controls(len(base["apk"]["lengths"]))
                    controls_result(case, base["apk"])
                else:
                    capture.focus(name)
                    focus_result(case, base["apk"])
                print("PASS", name, flush=True)
        finally:
            try:
                if "probeSha256" in base:
                    native.shell("am force-stop " + PROBE)
            finally:
                native.shell("am force-stop " + PKG)
        report["result"] = analyze(report, base)
        report["passed"] = True
        return report["result"]
    except BaseException as exc:
        report["error"] = repr(exc)
        raise
    finally:
        report["finishedAt"] = time.time()
        save()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=[*MODES, "audit"])
    parser.add_argument("--site", type=Path, required=True)
    parser.add_argument("--apk", type=Path, required=True)
    parser.add_argument("--probe", type=Path, help="FocusProbe APK, required for focus and all")
    parser.add_argument("--report", type=Path, help="Offline audit JSON")
    args = parser.parse_args()
    if args.mode == "audit":
        require(args.report, "Supply --report")
        report = json.loads(args.report.read_bytes())
        mode = report["mode"]
        base = baseline(args.site, args.apk, args.probe, mode)
        return dict(mode=mode, synthetic=report["synthetic"], result=analyze(report, base))
    require(not args.report, "Use audit to replay a report")
    return run_live(args.mode, baseline(args.site, args.apk, args.probe, args.mode))


if __name__ == "__main__":
    print(json.dumps(main(), indent=2))
