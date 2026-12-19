"""Synthetic tests only. Never invoke ADB, start emulators or wait on wall time."""
import copy
import hashlib
import io
import json
import tempfile
import unittest
import zipfile
from unittest.mock import patch

import run


class Guest:
    def __init__(self, mode):
        self.now = 0
        self.start = None
        self.paused = False
        self.awake = True
        self.commands = []
        self.lengths = run.durations(mode)
        keys = run.KEYS if mode == "six" else [x["id"] for x in json.loads(
            (run.ROOT / "tests/mobile/tracks.json").read_text(encoding="utf-8"))]
        buf = io.BytesIO()
        tracks = []
        with zipfile.ZipFile(buf, "w") as z:
            for i, key in enumerate(keys):
                data = ("fake-" + key).encode()
                name = f"tracks/{i:02}.mp3"
                z.writestr("assets/" + name, data)
                tracks.append({"durationMs": self.lengths[i], "key": key, "path": name,
                               "sha256": hashlib.sha256(data).hexdigest()})
            z.writestr("assets/queue.json", json.dumps({"version": "synthetic", "tracks": tracks}))
        self.apk = buf.getvalue()

    def sleep(self, seconds):
        self.now += round(seconds * 1000)

    def adb(self, *args):
        if args == ("get-state",):
            return "device"
        if args == ("emu", "avd", "name"):
            return run.AVD + "\r\r\nOK"
        assert args[0] == "shell"
        cmd = args[-1]
        self.commands.append(cmd)
        fixed = {
            "getprop ro.kernel.qemu": "1", "getprop ro.boot.qemu": "1", "getprop sys.boot_completed": "1",
            "getprop ro.build.version.sdk": "37", "pm path " + run.PKG: "package:/data/app/~~aa==/pilot/base.apk",
            "run-as " + run.PKG + " id -u": "10031", "pm clear " + run.PKG: "Success",
            "pidof " + run.PKG: "1234", "wm dismiss-keyguard": "",
            "uiautomator dump /dev/tty": '<hierarchy><node package="' + run.PKG +
                '" content-desc="播放" enabled="true" clickable="true" bounds="[10,20][90,80]"/></hierarchy>',
        }
        if cmd in fixed:
            return fixed[cmd]
        if cmd.startswith(("pm grant ", "am start ")):
            return ""
        if cmd == "input tap 50 50":
            self.start = self.now
            return ""
        if cmd.startswith("input keyevent"):
            self.sleep(.5)
            if cmd.endswith("MEDIA_PAUSE"):
                self.paused = True
            else:
                self.awake = cmd.endswith("WAKEUP")
            return ""
        if cmd.startswith("dumpsys power"):
            return "mWakefulness=" + ("Awake" if self.awake else "Asleep")
        if cmd.startswith("date "):
            return f"{1700000000 + self.now / 1000:.9f}"
        if cmd.startswith("logcat"):
            logs = []
            cursor = self.start
            for i, length in enumerate(self.lengths):
                for label, at in (("START", cursor), ("END", cursor + length)):
                    if at <= self.now:
                        logs.append(f"{1700000000 + at / 1000:.6f}  1234  1234 I RadioPilot: {label} index={i}")
                cursor += length
            return "\n".join(logs)
        if cmd.endswith("cat shared_prefs/player.xml"):
            remaining = self.now - self.start
            for i, length in enumerate(self.lengths):
                if remaining < length:
                    break
                remaining -= length
            return (f'<map><int name="index" value="{i}"/><int name="ms" value="{remaining}"/>'
                    f'<boolean name="playing" value="{str(not self.paused).lower()}"/>'
                    '<boolean name="completed" value="false"/><string name="version">synthetic</string>'
                    '<string name="error"/></map>')
        raise AssertionError("Unexpected synthetic command: " + cmd)

    def exercise(self, mode):
        with (patch("builtins.print"), patch.object(run, "check_host"), patch.object(run, "adb", self.adb),
              patch.object(run, "adb_path", return_value="not-adb"),
              patch.object(run.subprocess, "check_output", return_value=self.apk),
              patch.object(run.subprocess, "run", side_effect=AssertionError("No live commands")),
              patch.object(run.time, "monotonic", lambda: self.now / 1000),
              patch.object(run.time, "sleep", self.sleep)):
            return run.run(mode, lambda _: None)


class Acceptance(unittest.TestCase):
    def test_host_requires_read_only_and_exact_port(self):
        base = "emulator.exe -avd Medium_Phone_API_37.0 -port 5586"
        with patch.object(run.subprocess, "check_output", return_value=base + " -read-only"):
            run.check_host()
        for wrong in (base, base.replace("5586", "55860") + " -read-only",
                      base.replace(run.AVD, "other") + " -read-only"):
            with patch.object(run.subprocess, "check_output", return_value=wrong):
                with self.assertRaises(ValueError):
                    run.check_host()

    def test_both_modes(self):
        root = run.ROOT / ".vitest/native-qa"
        root.mkdir(parents=True, exist_ok=True)
        out = run.Path(tempfile.mkdtemp(prefix="synthetic-", dir=root))
        print("Synthetic evidence only:", out)
        for mode, count in (("six", 5), ("long", 26)):
            guest = Guest(mode)
            result = guest.exercise(mode)
            result.update(synthetic=True, identity={"fixture": "synthetic"})
            (out / (mode + ".json")).write_text(json.dumps(result, indent=2), encoding="utf-8")
            self.assertTrue(result["passed"], result["analysis"])
            self.assertEqual(result["analysis"]["asleepTransitions"], count)
            self.assertEqual(guest.commands.count("input tap 50 50"), 1)
            self.assertTrue(guest.awake and guest.paused)

    def test_wrong_package_mode_prevents_clear(self):
        guest = Guest("six")
        with self.assertRaisesRegex(ValueError, "playlist"):
            guest.exercise("long")
        self.assertFalse(any(cmd.startswith("pm clear") for cmd in guest.commands))

    def test_false_positives(self):
        source = Guest("six").exercise("six")
        for field, value in (("power", "Awake"), ("ms", 0), ("index", 0), ("error", "failure"),
                             ("version", "wrong"), ("playing", False), ("completed", True)):
            damaged = copy.deepcopy(source)
            damaged["samples"][4][field] = value
            self.assertTrue(run.analyze(damaged)["errors"], field)
        for op in (lambda d: d["log"].pop(3), lambda d: d["log"].reverse(),
                   lambda d: d["log"].append(d["log"][0]), lambda d: d.update(sleepMs=1000),
                   lambda d: d["paused"].update(playing=True)):
            damaged = copy.deepcopy(source)
            op(damaged)
            self.assertTrue(run.analyze(damaged)["errors"])

    def test_wrong_button_rejected(self):
        with self.assertRaises(ValueError):
            run.play_button('<hierarchy><node package="other" content-desc="播放" '
                            'enabled="true" clickable="true" bounds="[0,0][90,80]"/></hierarchy>')


if __name__ == "__main__":
    unittest.main()
