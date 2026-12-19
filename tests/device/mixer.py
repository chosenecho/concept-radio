"""Independent Android 17 system-output observations. No audio input or setting changes."""
import argparse
from datetime import datetime
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tests/native"))
import run as native
from run import require

PACKAGES = {"native": "org.conceptradio.pilot", "webview": "org.conceptradio.webprobe",
            "chrome": "com.android.chrome"}


def check():
    native.check_host(native.SERIAL)
    require(native.adb("emu", "avd", "name").splitlines()[0] == native.AVD and
            native.shell("getprop ro.build.version.sdk") == "37" and
            native.shell("getprop sys.boot_completed") == "1", "Dedicated Android 17 emulator required")


def lines(text, pattern):
    return [row.strip() for row in text.splitlines() if re.search(pattern, row)]


def snap(package):
    at = round(time.time() * 1000)
    raw = native.shell("date +%s%3N; pm list packages -U " + package +
                       "; dumpsys power | grep mWakefulness=; dumpsys audio; "
                       "dumpsys media.audio_flinger; dumpsys activity services " + package +
                       "; settings get global airplane_mode_on; settings get global wifi_on; date +%s%3N")
    body = raw.splitlines()
    row = {"at": at, "until": round(time.time() * 1000), "device": int(body[0]), "end": int(body[-1]),
           "power": re.search(r"mWakefulness=(\w+)", raw)[1], "airplane": body[-3], "wifi": body[-2]}
    active = lines(raw, r"AudioPlaybackConfiguration .*state:started .*usage=USAGE_MEDIA\b")
    match = re.search(r"^package:" + re.escape(package) + r" uid:(\d+)$", raw, flags=re.M)
    row["foreignMedia"] = any(not match or f"u/pid:{match[1]}/" not in p for p in active)
    if not match:
        return row
    uid = row["uid"] = int(match[1])
    row["players"] = lines(raw, rf"AudioPlaybackConfiguration .*u/pid:{uid}/\d+ state:started ")
    row["tracks"] = lines(raw, rf"^\s*(?:\w+\s+)?\d+\s+yes\s+\d+/\s*{uid}\s+")
    row["service"] = lines(raw, r"^\s*isForeground=true\b")
    row["policy"] = lines(raw, r"^\s*mHardeningOverride=")
    row["hardening"] = [line for line in lines(raw, r"AudioHardening ") if package in line]
    return row


def parse_track(line):
    # Column order from the API 37 AudioFlinger "Id Active Client(pid/uid)" table.
    client = re.search(r"\b(\d+)\s+yes\s+(\d+)/\s*(\d+)\s+(.*)", line)
    require(client, "Unrecognized active track")
    f = client[4].split()
    require(len(f) >= 24 and f[2] in ("A", "S", "P", "T") and f[3].startswith("0x") and f[15] in ("true", "false") and
            f[23] in ("true", "false"), "Unsupported mixer layout")
    return dict(track=int(client[1]), pid=int(client[2]), uid=int(client[3]), state=f[2], rate=int(f[6]),
                gain=float(f[10]), portMute=f[15] == "true", server=int(f[16], 16),
                underruns=int(f[20]), internalMute=f[23] == "true")


def status(row, pid=None):
    if "uid" not in row:
        return "absent"
    if not row["players"] and not row["tracks"]:
        return "idle"
    if any("mutedState:none " not in line for line in row["players"]):
        return "muted"
    tracks = [parse_track(line) for line in row["tracks"]]
    if any(t["state"] != "A" for t in tracks):
        return "transition"
    if any(t["portMute"] or t["internalMute"] or not math.isfinite(t["gain"]) for t in tracks):
        return "attenuated"
    if not row["players"] or not tracks:
        return "transition"
    if pid and any(f'u/pid:{row["uid"]}/{pid} ' not in p for p in row["players"]):
        return "wrong player"
    if any(t["uid"] != row["uid"] or (pid and t["pid"] != int(pid)) for t in tracks):
        return "wrong track"
    return "active"


def observe(args):
    if args.kind == "chrome" or (args.kind == "webview" and args.twin):
        native.SERIAL = "emulator-5578"
    require(not args.twin or args.kind == "webview", "Only the WebView comparison can use --twin")
    check()
    kind = args.kind
    pkg = PACKAGES[kind]
    out = Path(tempfile.mkdtemp(prefix="mixer-" + kind + "-", dir=ROOT / ".vitest/m3-qa"))
    report = out / "output.json"
    print(report.relative_to(ROOT).as_posix(), flush=True)
    data = {"serial": native.SERIAL, "kind": kind, "package": pkg, "samples": []}
    def save():
        buf = report.with_suffix(".tmp")
        buf.write_text(json.dumps(data, indent=2), encoding="utf-8")
        buf.replace(report)
    cmd = None
    if args.run:
        require(not args.seconds, "Use either a run or a timed observation")
        require(re.fullmatch(r"\.vitest/radio-internal/run-[\w-]+", args.run), "Internal run required")
        if kind == "native":
            require(not args.option, "Native monitor runs the full queue")
            cmd = [sys.executable, "-B", "-X", "utf8", "tests/device/qa.py",
                   "full", "--site", args.run + "/site", "--min-seconds", "1200"]
        else:
            if kind == "webview":
                require(args.probe and re.fullmatch(r"\.vitest/native-lead/probe-[\w-]+/probe.apk", args.probe),
                        "Specify the WebView reference APK")
            else:
                require(not args.probe, "Chrome uses a dedicated tab")
            cmd = ["node", "tests/device/web/run.mjs", args.run, args.probe or "-", str(args.port)]
            if args.option:
                cmd.append("--" + args.option)
            if args.twin:
                cmd.append("--twin")
            require((kind == "chrome") == bool(args.option and args.option.startswith("chrome")),
                    "Wrong browser option")
    else:
        require(0 < args.seconds <= 1800, "Invalid sample duration")
    start = time.monotonic()
    child = None
    output = None
    if args.controller_pid:
        from emulator_audio import OutputStream
        require(not snap(pkg)["foreignMedia"], "Another media source is active")
        output = OutputStream(native.SERIAL, args.controller_pid, out)
    try:
        with (out / "playback.log").open("xb") as log:
            if cmd:
                data["command"] = cmd[1:]
                child = subprocess.Popen(cmd, stdout=log, stderr=subprocess.STDOUT, cwd=ROOT)
            while True:
                tic = time.monotonic()
                sample = snap(pkg)
                if output and sample["foreignMedia"]:
                    output.finish()
                    output = None
                    raise RuntimeError("Another media source appeared in test emulator")
                data["samples"].append(sample)
                save()
                if len(data["samples"]) < 6 or len(data["samples"]) % 10 == 0:
                    print(len(data["samples"]), sample["power"], status(sample),
                          bool(sample.get("service")), sample["until"] - sample["at"], flush=True)
                if child and child.poll() is not None:
                    break
                if not child and tic - start >= args.seconds:
                    break
                time.sleep(max(.05, args.period - (time.monotonic() - tic)))
    finally:
        if output:
            try:
                data["capture"] = output.finish()
            except Exception as exc:
                data["captureError"] = type(exc).__name__
        if child:
            data["exit"] = child.wait()
            text = (out / "playback.log").read_text(encoding="utf-8", errors="replace").replace("\\", "/")
            ref = re.search(r"\.vitest/m3-qa/[\w-]+/report\.json", text)
            if ref:
                data["playback"] = ref[0]
                data["sha256"] = hashlib.sha256((ROOT / ref[0]).read_bytes()).hexdigest()
            print(text[-680:], flush=True)
        save()
    if cmd:
        require(data["exit"] == 0 and "playback" in data, "Playback run failed")
    if args.controller_pid:
        require(data.get("capture", {}).get("samples", 0) > 0, "No emulator output")
    print("Observed", len(data["samples"]), "samples")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kind", choices=PACKAGES)
    parser.add_argument("--run")
    parser.add_argument("--probe")
    parser.add_argument("--port", type=int, default=4206)
    parser.add_argument("--option", choices=["http-blob", "http-merged", "http-single", "smoke",
                                            "chrome", "chrome-smoke", "chrome-blob", "chrome-merged", "chrome-single",
                                            "guard-single", "guard-merged", "guard-blob"])
    parser.add_argument("--seconds", type=int, default=0)
    parser.add_argument("--controller-pid", type=int)
    parser.add_argument("--twin", action="store_true", help="Compare WebView on Chrome's read-only AVD")
    parser.add_argument("--period", type=int, choices=range(2, 11), default=4)
    observe(parser.parse_args())
