"""Recheck the private P0 delivery against raw observations. No devices or network."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/series"))
import verify as m3
from verify import read, require, sha, tree


def local(value):
    path = (ROOT / value).resolve(strict=True)
    require(path.is_relative_to(ROOT), "Expected local evidence")
    return path


def guard(record, mode, ids, merged, first_url):
    """An embedded browser must neither lose position nor count silent completions."""
    r = read(record)
    require(r["passed"] and r["guard"] == mode and r["api"] == "37" and
            r["probe"] == r["installed"] == ids["webProbe"] and r["indexSha"] == ids["index"] and
            r["mergedSha"] == merged["sha256"] and "; wv)" in r["browser"]["agent"], "Wrong guard build")
    a, b, c = (r[k] for k in ("before", "settled", "resumed"))
    hide, show = [e for e in b["events"] if e["type"] == "visibility" and e.get("src")]
    require(hide["hidden"] and not show["hidden"] and show["at"] - hide["at"] >= 44500 and
            r["asleepMs"] >= 44500 and r["power"] and all(p["state"] == "Asleep" for p in r["power"]),
            "Missing screen-off interval")
    if mode == "blob":
        require(a["src"].startswith("blob:") and r["identity"]["sha256"] == merged["sha256"] and
                r["canReachServer"] is False, "Wrong preloaded audio")
    else:
        require(a["src"].endswith(first_url if mode == "single" else merged["url"]), "Wrong transport")
    require("锁屏或切换应用会暂停" in r["initial"]["status"] and "离开页面时已暂停" in b["status"] and
            not a["paused"] and a["time"] > 3 and b["paused"] and not c["paused"] and
            all(t["src"] == a["src"] and t["session"]["cursorIndex"] == 0 and
                not t.get("error") and not t["ended"] for t in (a, b, c)), "Incorrect foreground-only behavior")
    require(abs(b["time"] - hide["time"]) < 1 and abs(b["session"]["currentTimeSec"] - b["time"]) < 1 and
            2 < c["time"] - b["time"] < 6 and not b["session"].get("completed") and
            all(not x.get("naturalEnds") and not x.get("naturalCompletions") for x in b["history"]),
            "Lost position or false completion")
    for state, n in ((b, 1), (c, 2)):
        events = state["events"]
        taps = [e for e in events if e["type"] == "tap"]
        require(len(taps) == n == sum(e["type"] == "playing" for e in events) and
                all(e["trusted"] and e["button"] == "开始播放" for e in taps) and
                not any(e["type"] in {"ended", "error", "ratechange"} for e in events), "Unexpected restart")
    return dict(sleepMs=r["asleepMs"], pauseDelta=round(b["time"] - hide["time"], 3),
                resumeDelta=round(c["time"] - b["time"], 3))


def audio(path, kind, site, apk):
    args = [sys.executable, "-B", "-X", "utf8", "tests/audio/audit.py", str(path), "--site", str(site)]
    if kind == "native":
        args += ["--apk", str(apk)]
    completed = subprocess.run(args, cwd=ROOT, stdout=subprocess.DEVNULL)
    result = read(ROOT / ".vitest/p0-audio" / (path.parent.name + ".json"))
    s = result["summary"]
    require(s.get("kind") == kind and s["chapters"] == 36 and s["cuesCovered"] == 286 and
            completed.returncode == int(not s["passed"]) and
            result["evidence"]["monitorSha256"] == sha(path), "Incomplete output verification")
    outliers = {t["episode"]: t["gainOutliers"] for t in result["tracks"] if t["gainOutliers"]}
    # Keep the original audio verdict. Report timing and coverage independently
    # of level uniformity, without ignoring missing speech or a failed capture.
    continuity = s["failures"] == [k + ": inconsistent output level" for k in outliers]
    return {**s, "system": result["system"], "run": result["run"],
            "continuityPassed": continuity, "gainOutliers": outliers}


def recover(paths, ids):
    report = read(paths["restore"])
    folder = paths["restore"].parent
    target = paths["package"]
    h = sha(target / "manifest.json")
    require(h == report["manifest"] and report["passed"] and report["publicBuildBlocked"], "Restore not accepted")
    subprocess.run([sys.executable, "-B", "-X", "utf8", "tools/recovery/recover.py",
                    "verify", target, h, "--current"], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    manifest = read(target / "manifest.json")
    require(report["expected"] == manifest["expected"] and all(manifest["expected"][k] == ids[k]
            for k in ("order", "catalog", "apk")), "Inconsistent package references")
    rebuilt = folder / report["run"]
    require(manifest["site"] == tree(rebuilt / "site") == tree(paths["run"] / "site") and
            sha(rebuilt / "listen.mp3") == report["expected"]["listen"] and
            sha(folder / report["apk"]) == report["apkSha256"], "Rebuild changed")
    hashes = read(paths["listen"] / "hashes.json")
    require(hashes == manifest["storyHashes"] == report["storyHashes"] and hashes["html"] ==
            sha(paths["listen"] / "index.html") == sha(folder / report["story"] / "index.html"),
            "Wrong listening page")
    for topic in ("bookstore", "bakery"):
        for version in ("A", "B"):
            key = topic + "/" + version
            require(hashes[key] == sha(ROOT / ".vitest/p0-story" / (key + ".mp3")), "Changed audition " + key)
    return dict(manifest=h, story=hashes, files=report["siteFiles"], entries=report["identicalApkEntries"],
                deps=report["deps"], publicBuildBlocked=True)


def validate(config):
    paths = {k: local(v) for k, v in read(config).items()}
    run = paths["run"]
    paths.update(index=run / "site/index.html", catalog=run / "input/catalog.json",
                 order=run / "chapter-order.json", desktop=run / "playback.json")
    for name, entry in read(paths["device"]).items():
        require(entry["passed"], "Failed device case " + name)
        paths[name] = local(entry["report"])
    ids = {k: sha(v) for k, v in paths.items() if v.is_file()}
    order = read(paths["order"])
    seconds = round(sum(e["duration"] for e in order), 3)
    merged = read(run / "site/m1b-chapters/index.json")
    desktop = read(paths["desktop"])
    require(len(order) == len({e["sha256"] for e in order}) == 36 and seconds >= 1200 and
            (desktop["catalogSha256"], desktop["indexSha256"], desktop["orderSha256"]) ==
            (ids["catalog"], ids["index"], ids["order"]), "Mismatched desktop playback")
    result = dict(seconds=seconds, sha256=ids, desktop=m3.web_playback(desktop, order, merged, seconds),
                  migration=m3.migration(paths, order, ids), scenes=m3.scenarios(paths, ids, order))
    transport = read(paths["transport"])
    cases = transport["cases"]
    require(transport["passed"] and not transport["errors"] and transport["indexSha"] == ids["index"] and
            transport["sha256"] == merged["sha256"] and cases["cancel"]["unexpectedStarts"] == 0 and
            cases["retry"]["failed"]["starts"] == 0 and cases["retry"]["retry"]["starts"] == 1 and
            cases["corrupt"]["sha256"] != merged["sha256"] and cases["corrupt"]["bytes"] == merged["bytes"] and
            "逐篇" in cases["corrupt"]["warning"] and cases["offlineControls"]["afterNext"] >=
            merged["chapters"][1]["start"], "Download or fallback recovery failed")
    result["transport"] = sorted(cases)
    result["webview"] = {m: guard(paths[m], m, ids, merged, order[0]["audioUrl"])
                         for m in ("single", "merged", "blob")}
    args = ["audit", "--site", run / "site", "--apk", paths["apk"]]
    for name, script, extra in [("controls", "media-controls/check.py", ["--probe", paths["focusProbe"]]),
                                ("reading", "device/qa.py", [])]:
        raw = read(paths[name])
        require(raw["passed"] and not raw["synthetic"] and raw["mode"] ==
                ("all" if name == "controls" else "reading"), "Missing actual device test")
        result[name] = m3.audit(script, *args, *extra, "--report", paths[name])
    result["recovery"] = recover(paths, ids)
    for name in ("native", "chrome"):
        result[name] = audio(paths[name], name, run / "site", paths["apk"])
    result["passed"] = all(result[k]["passed"] for k in ("native", "chrome"))
    result["continuityPassed"] = all(result[k]["continuityPassed"] for k in ("native", "chrome"))
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("config", type=Path)
    parser.add_argument("--continuity", action="store_true", help="Check continuity separately from gain uniformity")
    args = parser.parse_args()
    report = validate(args.config)
    print(json.dumps(report, indent=2, ensure_ascii=False, allow_nan=False))
    sys.exit(0 if report["continuityPassed" if args.continuity else "passed"] else 1)
