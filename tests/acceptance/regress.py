"""Follow a completed native capture with short regressions on the dedicated test AVD."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("run")
    parser.add_argument("apk")
    parser.add_argument("probe")
    parser.add_argument("webprobe")
    parser.add_argument("port", type=int)
    parser.add_argument("--only", nargs="+", choices=["single", "merged", "blob", "controls", "reading", "scenes"])
    a = parser.parse_args()
    python = [sys.executable, "-B", "-X", "utf8"]
    site = ["--site", a.run + "/site"]
    tasks = {mode: ["node", "tests/device/web/run.mjs", a.run, a.webprobe, str(a.port), "--guard-" + mode]
             for mode in ("blob", "merged", "single")}
    tasks.update(
        controls=python + ["tests/media-controls/check.py", "all", *site, "--apk", a.apk, "--probe", a.probe],
        reading=python + ["tests/device/qa.py", "reading", *site],
        scenes=python + ["tests/device/scenarios.py", a.run, a.apk],
    )
    base = Path(".vitest/p0-lead")
    base.mkdir(exist_ok=True, parents=True)
    folder = Path(tempfile.mkdtemp(prefix="device-", dir=base))
    print(folder, flush=True)
    summary = {}
    for key in a.only or tasks:
        log = folder / (key + ".log")
        with log.open("xb") as out:
            result = subprocess.run(tasks[key], stdout=out, stderr=subprocess.STDOUT, timeout=360)
        matches = re.findall(r"\.vitest/m3-(?:qa|controls)/[\w-]+/report\.json",
                             log.read_text(encoding="utf-8", errors="replace").replace(chr(92), "/"))
        report = matches[0] if matches else None
        passed = (result.returncode == 0 and report is not None and
                  json.loads(Path(report).read_bytes()).get("passed") is True)
        summary[key] = dict(passed=passed, report=report)
        print(key, summary[key], flush=True)
        (folder / "results.json").write_text(json.dumps(summary, indent=2), encoding="utf8")
    if not all(v["passed"] for v in summary.values()):
        raise SystemExit("One or more device checks failed")


if __name__ == "__main__":
    main()
