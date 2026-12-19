"""Audit paired internal observations. An expected Web stall always remains a failure."""
from pathlib import Path
import hashlib
import json
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tests/native"))
from run import analyze, require
from audit import verify


def read(p):
    return json.loads(Path(p).read_bytes())


def native(file, apk, site):
    report = read(file)
    require(report["synthetic"] is False and report["identity"]["api"] == 37, "Expected real API 37 AVD run")
    require(hashlib.sha256(apk.read_bytes()).hexdigest() == report["apk"]["sha256"], "Different APK")
    verify(apk, site)
    import zipfile
    with zipfile.ZipFile(apk) as z:
        require(json.loads(z.read("assets/queue.json")) == report["apk"]["queue"], "Wrong APK queue")
    results = analyze(report)
    print(report["mode"], "native", results["asleepTransitions"], "transitions",
          results["elapsedMs"], "elapsed ms", results["advancedMs"], "media ms", results["errors"])
    require(report["passed"] and not results["errors"], "Native gate failed")
    return report


def paired(site, apk, native_log, web_log, preload_log):
    app = native(native_log, apk, site)
    web, preload = read(web_log), read(preload_log)
    index = read(site / "m1b-chapters/index.json")
    require(web["index"] == preload["index"] == index, "Different Web tracks")
    require(web["entryScript"] == preload["entryScript"], "Different Web builds")
    require(preload["actualBlob"]["sha256"] == index["sha256"] and preload["passed"], "No control")
    require(web["mode"] == "six-single" and preload["mode"] == "six-blob", "Different transports")
    require(app["mode"] == "six" and web["api"] == preload["api"] == "37", "Different platform")
    for r in [web, preload]:
        require(r["stage"] == "analyze" and r["hiddenSeconds"] >= 200, "Incomplete observation")
        require(sum(p["state"] == "Asleep" for p in r["power"]) >= 3, "No sleep evidence")
        require(r["hidden"]["rate"] == r["visible"]["rate"] == 1 and
                not any(e["type"] == "seeking" for e in r["trace"]["events"]), "Not at original speed")
    first, second = index["chapters"][:2]
    events = [e for e in web["trace"]["events"] if e["visibility"] == "hidden"]
    require(web["passed"] is False and web["visible"]["paused"], "Unexpected Web result")
    require(any(e["type"] == "ended" and e["src"].endswith(first["url"]) for e in events), "No end")
    following = [e for e in events if e.get("src", "").endswith(second["url"])]
    require([e["type"] for e in following if e["type"] != "progress"] == ["play", "waiting", "stalled", "pause"]
            and all(e["time"] == 0 for e in following), "Different second-episode outcome")
    require(abs(web["advanced"] - (first["end"] - web["hidden"]["time"])) < .01, "Progress mismatch")
    print("Web individual FAIL", web["advanced"], "s. Web preloaded PASS", preload["advanced"], "s.")


if __name__ == "__main__":
    if len(sys.argv) == 6:
        paired(*map(Path, sys.argv[1:]))
    elif len(sys.argv) == 4:
        native(*map(Path, sys.argv[1:]))
    else:
        raise SystemExit("Expected SITE APK NATIVE_REPORT WEB_SINGLE WEB_BLOB or NATIVE_REPORT APK SITE")
