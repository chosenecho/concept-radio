"""Only synthetic input. Optionally save an offline fixture against local APK files."""
import argparse
import copy
import json
import tempfile
import unittest
from contextlib import ExitStack
from pathlib import Path
from unittest.mock import patch

import check as c


def fake_base(n=10):
    return dict(apk=dict(sha256="dummy", version="series-demo", lengths=[40000]*n),
                probeSha256="probe", siteSha256="site")


def line(t, pid, tag, message):
    return f"{t/1000:.6f} {pid} {pid} I {tag}: {message}"


class Fixture(c.Capture):
    def __init__(self, case, apk):
        super().__init__(case, lambda: None)
        self.now, self.pid, self.ms = 1800000000000, 3456, 0
        self.version = apk["version"]
        self.log = case["playerLog"] = []

    def step(self, action, index, playing, minimum=0, wait=0):
        sent = self.now
        self.now += int(wait*1000) + 500
        if action == "cold-launch":
            self.pid += 1
            self.log = self.case["coldLog"] = []
        if action.startswith("gain-"):
            self.case["probePid"] = 4444
            self.case["probeLog"] = [line(sent+50, 4444, "FocusProbe", f"gain={action[-1]} result=1")]
        if action == "KEYCODE_BACK":
            self.case["probeLog"].append(line(sent+50, 4444, "FocusProbe", "release=1"))
        if playing:
            self.log.append(line(sent+100, self.pid, "RadioPilot", "START index="+str(index)))
            self.ms = minimum + 200
            self.now += self.ms
        elif self.case["steps"][-1]["state"]["playing"]:
            self.ms += 250
        state = dict(index=index, playing=playing, ms=self.ms, version=self.version, completed=False, error="")
        self.case["steps"].append(dict(pid=self.pid, sent=sent, at=self.now, host=self.now-1799999999000,
                                       state=state, action=action))
        return self.ms


def make_report(base, mode="all"):
    identity = dict(serial=c.native.SERIAL, avd=c.native.AVD, api=37, uid="10001", package=c.PKG)
    report = dict(baseline=copy.deepcopy(base), mode=mode, synthetic=True, identity=identity, cases=[])
    for name in c.MODES[mode]:
        case = dict(name=name, steps=[])
        report["cases"].append(case)
        fixture = Fixture(case, base["apk"])
        if name == "controls":
            fixture.controls(len(base["apk"]["lengths"]))
        else:
            fixture.focus(name)
    return report


class Tests(unittest.TestCase):
    def test_capture_with_mocked_device(self):
        # Replay the real input, probe-log parsing, polling and capture paths.
        base = fake_base()
        for source in make_report(base)["cases"]:
            name = source["name"]
            case = dict(name=name, steps=[])
            rows = source["steps"]
            commands = []

            def shell(command):
                commands.append(command)
                if command.startswith("logcat "):
                    return "\n".join(source["probeLog"])
                if command.startswith("pidof "):
                    return str(source["probePid"])
                return ""

            def log(pid):
                return source["playerLog" if pid == 3456 else "coldLog"]

            with self.subTest(name=name), ExitStack() as ctx:
                def mock(obj, key, **kw):
                    return ctx.enter_context(patch.object(obj, key, **kw))

                mock(c.native, "shell", side_effect=shell)
                mock(c.native, "adb", side_effect=AssertionError("Unexpected ADB"))
                mock(c.native, "poll", side_effect=lambda fn, timeout: fn())
                mock(c.native, "prefs", side_effect=[r["state"] for r in rows])
                mock(c.native, "clock_ms", side_effect=[r[k] for r in rows for k in ("sent", "at")])
                mock(c.qa, "pid", side_effect=[r["pid"] for r in rows])
                mock(c.qa, "latest_log", side_effect=log)
                mock(c.qa, "launch", return_value=[dict(enabled="true", clickable="true",
                     bounds="[8,8][24,24]", **{"content-desc": s}) for s in ("播放", "展开全文")])
                mock(c.time, "monotonic", side_effect=[r["host"]/1000 for r in rows])
                mock(c.time, "sleep")
                capture = c.Capture(case, lambda: None)
                capture.launch()
                if name == "controls":
                    capture.controls(10)
                    c.controls_result(case, base["apk"])
                    self.assertIn("am force-stop " + c.PKG, commands)
                    self.assertIn("input keyevent KEYCODE_MEDIA_PLAY", commands)
                else:
                    capture.focus(name)
                    c.focus_result(case, base["apk"])
                    self.assertIn("input keyevent KEYCODE_BACK", commands)
                self.assertEqual(source, case)

    def test_modes(self):
        for n in (1, 4, 10, 32):
            for mode in c.MODES:
                with self.subTest(n=n, mode=mode):
                    base = fake_base(n)
                    result = c.analyze(make_report(base, mode), base)
                    self.assertEqual(list(result), c.MODES[mode])
                    if mode != "focus":
                        self.assertEqual(result["controls"]["switches"], 3 if n > 1 else 0)

    def test_reject_bad_evidence(self):
        base = fake_base()
        mutations = [
            lambda r: r["baseline"]["apk"].update(sha256="other"),
            lambda r: r["baseline"].update(siteSha256="other"),
            lambda r: r["baseline"].update(probeSha256="other"),
            lambda r: r["identity"].update(serial="emulator-5554"),
            lambda r: r["cases"].pop(),
            lambda r: r["cases"][0]["steps"][1].update(action=c.PREV),
            lambda r: r["cases"][0]["steps"][2]["state"].update(index=1),
            lambda r: r["cases"][0]["steps"][3]["state"].update(version="old"),
            lambda r: r["cases"][0]["steps"][4]["state"].update(error="error"),
            lambda r: r["cases"][0]["steps"][5]["state"].update(ms=9000),
            lambda r: r["cases"][0]["steps"][-3].update(pid=3456),
            lambda r: r["cases"][0]["steps"][-3]["state"].update(ms=2001),
            lambda r: r["cases"][0]["steps"][-2]["state"].update(ms=700),
            lambda r: r["cases"][0]["coldLog"].clear(),
            lambda r: r["cases"][0]["playerLog"].append(line(1800000010000,3456,"RadioPilot","END index=1")),
            lambda r: r["cases"][1]["probeLog"].pop(),
            lambda r: r["cases"][1]["probeLog"].__setitem__(0, line(1800000002000,4444,"FocusProbe","gain=2 result=0")),
            lambda r: r["cases"][1]["steps"][2]["state"].update(ms=2000),
            lambda r: r["cases"][2]["steps"][3]["state"].update(playing=False),
            lambda r: r["cases"][2].update(probePid=123),
            lambda r: r["cases"][3]["steps"][2].update(action="hold"),
            lambda r: r["cases"][3]["steps"][3]["state"].update(playing=True),
            lambda r: r["cases"][4]["playerLog"].append(line(1800000006000,3456,"RadioPilot","START index=0")),
            lambda r: r["cases"][4]["steps"][3].update(host=123),
        ]
        for i, change in enumerate(mutations):
            with self.subTest(case=i):
                report = make_report(base)
                report.update(passed=True, result={"fake": "pass"})
                change(report)
                with self.assertRaises(ValueError):
                    c.analyze(report, base)

    def test_no_adb_on_mismatch(self):
        with patch.object(c.native, "identity", return_value=({}, "/data/app/test/base.apk")), \
             patch.object(c.subprocess, "check_output", return_value=b"wrong"), \
             patch.object(c.native, "adb_path", return_value="mock"), patch.object(c.native, "shell") as shell:
            with self.assertRaisesRegex(ValueError, "Installed pilot"):
                c.installed(fake_base())
            shell.assert_not_called()

    def test_probe_mismatch(self):
        base = fake_base()
        base["apk"]["sha256"] = c.qa.digest(b"pilot")
        with patch.object(c.native, "identity", return_value=({}, "/data/app/test/base.apk")), \
             patch.object(c.subprocess, "check_output", side_effect=[b"pilot", b"bad"]), \
             patch.object(c.native, "adb_path", return_value="mock"), \
             patch.object(c.native, "shell", return_value="package:/data/app/test/base.apk") as shell:
            with self.assertRaisesRegex(ValueError, "Installed probe"):
                c.installed(base)
            shell.assert_called_once_with("pm path " + c.PROBE)

    def test_button(self):
        nodes = [{"content-desc": s, "clickable": "true", "enabled": "true", "bounds": bounds}
                 for s, bounds in [("展开全文", "[0,0][100,50]"), ("播放", "[100,100][200,200]")]]
        with patch.object(c.qa, "launch", return_value=nodes), patch.object(c.native, "shell") as shell:
            capture = c.Capture({}, lambda: None)
            capture.launch()
            c.qa.tap(capture.nodes, "播放")
            shell.assert_called_once_with("input tap 150 150")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ("site", "apk", "probe"):
        parser.add_argument("--" + key, type=Path)
    args = parser.parse_args()
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(Tests)
    if not unittest.TextTestRunner(verbosity=2).run(suite).wasSuccessful():
        raise SystemExit(1)
    if any(vars(args).values()):
        if not all(vars(args).values()):
            parser.error("Fixture export requires --site, --apk and --probe")
        base = c.baseline(args.site, args.apk, args.probe, "all")
        report = make_report(base)
        c.analyze(report, base)
        dest = c.ROOT / ".vitest/m3-controls"
        dest.mkdir(parents=True, exist_ok=True)
        path = Path(tempfile.mkdtemp(dir=dest, prefix="synthetic-")) / "report.json"
        path.write_text(json.dumps(report, indent=2), encoding="utf-8")
        print(path.relative_to(c.ROOT).as_posix())
