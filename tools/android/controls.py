"""Exercise MediaSession and a paused restart on the disposable six-track emulator."""
import json
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tests/native"))
from run import PKG, SERIAL, adb, adb_path, identity, inspect_apk, play_button, poll, prefs, require, shell, wake


def main():
    info, apk = identity()
    data = subprocess.check_output([adb_path(), "-s", SERIAL, "exec-out", "run-as", PKG, "cat", apk])
    evidence = {"identity": info, "apk": inspect_apk(data, "six")["sha256"], "passed": False}
    dest = Path(tempfile.mkdtemp(prefix="controls-", dir=ROOT / ".vitest/native-lead"))
    print(dest, flush=True)

    def save(label, values):
        evidence[label] = values
        (dest / "controls.json").write_text(json.dumps(evidence, indent=2), encoding="utf-8")

    def screenshot(label):
        image = subprocess.check_output([adb_path(), "-s", SERIAL, "exec-out", "screencap", "-p"])
        require(image.startswith(b"\x89PNG"), "missing PNG")
        (dest / (label + ".png")).write_bytes(image)

    def observe(label, index, active, minimum=0):
        def read():
            s = prefs()
            if s["index"] == index and s["playing"] == active and not s["error"] and s["ms"] >= minimum:
                return s
        s = poll(read, 12)
        save(label, s)
        return s

    def launch():
        shell("am start -W -n " + PKG + "/.MainActivity")
        return poll(lambda: play_button(adb("shell", "-tt", "uiautomator dump /dev/tty")), 25)

    wake()
    require(shell("pm clear " + PKG) == "Success", "Reset failed")
    x, y = launch()
    screenshot("home")
    shell(f"input tap {x} {y}")
    observe("started", 0, True, 500)
    shell("input keyevent KEYCODE_MEDIA_NEXT")
    observe("next", 1, True, 500)
    shell("input keyevent KEYCODE_MEDIA_PREVIOUS")
    observe("previous", 0, True, 500)
    shell("input keyevent KEYCODE_MEDIA_NEXT")
    observe("nextAgain", 1, True, 2000)
    screenshot("playing")
    shell("input keyevent KEYCODE_MEDIA_PAUSE")
    paused = observe("pause", 1, False, 2000)
    shell("am force-stop " + PKG)
    x, y = launch()
    time.sleep(1)
    restored = observe("reopen", 1, False, 2000)
    require(restored["ms"] == paused["ms"], "Position changed across paused restart")
    screenshot("restored")
    shell(f"input tap {x} {y}")
    resumed = observe("resumed", 1, True, paused["ms"] + 200)
    require(resumed["ms"] - paused["ms"] < 3500, "Unexpected resume jump")
    shell("input keyevent KEYCODE_MEDIA_PAUSE")
    observe("finalPause", 1, False, resumed["ms"])
    save("passed", True)
    print("PASS", evidence["apk"], paused["ms"], restored["ms"], resumed["ms"])


if __name__ == "__main__":
    main()
