"""Recalculate M3 evidence from one local manifest. No emulator, playback or network required."""
import argparse
from datetime import datetime
from hashlib import sha256
import json
import math
from pathlib import Path
import statistics
import subprocess
import sys
from urllib.parse import urlsplit
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[2]


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read(path):
    return json.loads(Path(path).read_bytes())


def sha(path):
    return sha256(Path(path).read_bytes()).hexdigest()


def tree(folder):
    return {file.relative_to(folder).as_posix(): sha(file) for file in folder.rglob("*") if file.is_file()}


def audit(script, *args):
    cmd = [sys.executable, "-B", "-X", "utf8", str(ROOT / "tests" / script), *map(str, args)]
    return json.loads(subprocess.check_output(cmd, cwd=ROOT))


def history(entries, order):
    require(len(entries) == len(order), "Missing or repeated listening events")
    mapped = {(e["episodeId"], e["termId"], e["revision"]): e for e in entries}
    minimum = 1
    for item in order:
        key = item["episodeId"]
        row = mapped[key, item["termId"], item["revision"]]
        require(row["naturalEnds"] == row["naturalCompletions"] == 1 and row["manualSkips"] == 0,
                "Skipped, repeated or incomplete " + key)
        require(.95 < row["maxCoverageRatio"] <= 1.000001, "Insufficient coverage " + key)
        minimum = min(minimum, row["maxCoverageRatio"])
    return minimum


def web_playback(report, order, merged, seconds):
    require(report["passed"] and report["errors"] == [], "Failed Web run")
    expected = [c for e in order for c in e["cues"]]
    origin = urlsplit(report["end"]["events"][0]["url"])
    require(origin.scheme == "http" and origin.hostname == "127.0.0.1" and origin.port and not origin.username,
            "Unexpected test server")
    base = f"{origin.scheme}://{origin.netloc}"
    output = {}
    for mode in ("single", "merged", "blob"):
        trial = report if mode == "single" else report[mode]
        end = trial["end"]
        session = end["session"]
        require(session["completed"] and session["cursorIndex"] == len(order) - 1 and
                session["episodeId"] == order[-1]["episodeId"], "Wrong final position " + mode)
        minimum = history(end["history"], order)
        require(len(trial["cues"]) == len(expected), "Missing sentences " + mode)
        for row, cue in zip(trial["cues"], expected):
            require(row["id"] == cue["id"] and cue["start"] - .3 <= row["time"] < cue["end"] + .3,
                    "Wrong sentence or time " + cue["id"])
        ev = end["events"]
        require(all(x["rate"] == 1 and x["type"] not in ("error", "seeking", "ratechange") for x in ev)
                and all(x["at"] <= y["at"] for x, y in zip(ev, ev[1:])), "Web state or clock error " + mode)
        starts, finishes = [[x for x in ev if x["type"] == kind] for kind in ("playing", "ended")]
        urls = [e["audioUrl"] for e in order] if mode == "single" else [merged["url"] if mode == "merged" else trial["url"]]
        require(len(starts) == len(finishes) == len(urls) == sum(x["type"] == "play" for x in ev), "Unexpected starts")
        cursor = 0
        for url in urls:
            # A browser may omit waiting for media that is immediately ready.
            # A wait after playing or a different URL mid-start is not a clean run.
            path = url if mode == "blob" else base + url
            for event in ("play", "waiting", "playing", "ended"):
                if event == "waiting" and ev[cursor]["type"] != event:
                    continue
                require(ev[cursor]["type"] == event and ev[cursor]["url"] == path, "Unexpected event or source " + mode)
                cursor += 1
        require(cursor == len(ev), "Unexpected trailing event")
        gaps = [x["at"] - y["at"] for x, y in zip(starts[1:], finishes)]
        require(all(0 <= g <= 1000 for g in gaps), "Abnormal gap between tracks")
        for i, (start, stop, url) in enumerate(zip(starts, finishes, urls)):
            require(start["url"] == stop["url"] and start["url"].endswith(url), "Wrong URL " + mode)
            intended = order[i]["duration"] if mode == "single" else seconds
            require(abs((stop["at"] - start["at"]) / 1000 - intended) < max(2, intended * .01),
                    "Abnormal duration " + mode)
        if mode == "blob":
            require(trial["url"].startswith("blob:" + base + "/") and trial["offlineAtEnd"] and
                    0 <= trial["offlineAt"] < 2 and not trial["lateMedia"], "Unproven offline playback")
        elapsed = (finishes[-1]["at"] - starts[0]["at"]) / 1000
        latency = starts[0]["at"] - trial["tappedAt"]
        require(abs(elapsed - trial["elapsedSeconds"]) < .001 and elapsed >= max(1200, seconds - 1) and
                abs(latency - trial["firstPlayingMs"]) < .01 and latency >= 0, "Invalid Web timing")
        output[mode] = dict(seconds=elapsed, firstPlayingMs=latency, minimumCoverage=minimum,
                            maxGapMs=max(gaps, default=0), cues=len(expected), completions=len(order))
    replay = report["replay"]["session"]
    delta = abs(report["resume"]["before"] - report["resume"]["after"])
    require(not replay.get("completed") and replay["cursorIndex"] == 0 and replay["episodeId"] == order[0]["episodeId"]
            and delta <= 1, "Replay or resume failed")
    return dict(browser=report["browser"], resumeError=delta, modes=output)


def offline(active):
    return active == {"airplane": "1", "wifi": "0", "default": "none", "siteTunnel": False}


def webview(report, probe, item, order, merged):
    require(report["passed"] and not report["smoke"] and report["serial"] == "emulator-5586" and
            report["api"] == "37" and report["installed"] == report["probe"] == sha(probe),
            "Expected full WebView run on dedicated emulator")
    require(report["indexSha"] == item["index"] and report["mergedSha"] == report["identity"]["sha256"] ==
            merged["sha256"] and report["identity"]["bytes"] == merged["bytes"], "Different WebView audio")
    require(all(offline(report[k]) for k in ("offlineBefore", "disconnected", "offlineEnd", "cleaned")) and
            report["canReachServer"] is False, "WebView network not isolated")
    evidence = report["power"]
    require(len(evidence) > 40 and all(x["state"] == "Asleep" for x in evidence) and
            all(0 < b["at"] - a["at"] < 35000 for a, b in zip(evidence, evidence[1:])) and
            evidence[-1]["at"] - evidence[0]["at"] > 1200000 and report["asleepMs"] > 1200000,
            "Insufficient sleep evidence")
    after = report["settled"]
    session = after["session"]
    i = session["cursorIndex"]
    c = merged["chapters"][i]
    lag = after["time"] - c["start"] - session["currentTimeSec"]
    require(session["episodeId"] == c["key"] and session["contentVersion"] == c["revision"] and
            after["title"] == order[i]["title"] and not after["paused"] and abs(lag) < 3,
            "WebView failed to catch up on wake")
    end = report["end"]
    events = end["events"]
    require(after["events"] == events[:len(after["events"])] and
            all(a["at"] <= b["at"] for a, b in zip(events, events[1:])), "Inconsistent wake and end events")
    only = lambda kind: [e for e in events if e["type"] == kind]
    tap, = only("tap")
    start, = only("playing")
    stop, = only("ended")
    require(stop["hidden"] and abs(stop["time"] - merged["chapters"][-1]["end"]) < .25 and
            not any(e["type"] in ("waiting", "stalled") and e["at"] > start["at"] or
                    e["type"] == "pause" and e["time"] < stop["time"] - .25 for e in events),
            "Playback interrupted before group end")
    hide, show = [e for e in after["events"] if e["type"] == "visibility" and e.get("src")]
    elapsed = (show["at"] - hide["at"]) / 1000
    advance = show["time"] - hide["time"]
    require(tap["trusted"] and tap["button"] == "开始播放" and tap["at"] <= start["at"] and
            len(only("play")) == 1 and hide["hidden"] and not show["hidden"] and advance >= 1200 and
            abs(elapsed - advance) <= 2 and abs((stop["at"] - start["at"]) / 1000 - merged["chapters"][-1]["end"]) < 3,
            "Interrupted or shortened WebView playback")
    require(all(e["type"] not in ("seeking", "seeked", "ratechange", "error") and not e.get("error") and
                (not e.get("src") or (e["src"] == report["identity"]["src"] and e["rate"] == 1))
                for e in events), "WebView changed audio or rate")
    require(end["ended"] and end["session"]["completed"] and report["pid"] != report["newPid"] and
            report["reopen"]["session"]["completed"] and not report["reopen"].get("src") and
            report["reopen"]["finished"] == "本组已结束", "WebView end or cold start failed")
    return dict(browser=report["browser"]["agent"], hidden=elapsed, advance=advance, lag=lag, awakeChapter=i + 1,
                minimumCoverage=history(end["history"], order), startMs=start["at"] - tap["at"],
                total=(stop["at"] - start["at"]) / 1000)


def web_control(r, mode, probe, item, merged):
    """Check the controlled screen-off comparison, including genuine interruptions."""
    remote = "http://127.0.0.1:42736"
    target = remote + "/" + ("" if mode == "single" else "?transport=" + mode)
    chapters = {remote + c["url"]: c for c in merged["chapters"]}
    require(r["measured"] and r["control"] == mode and not r["smoke"] and r["waitMs"] == 90000 and
            r["api"] == "37" and r["serial"] == "emulator-5586" and r["installed"] == r["probe"] == sha(probe) and
            r["indexSha"] == item["index"] and r["mergedSha"] == merged["sha256"] and
            r["browser"]["secure"] and r["browser"]["url"] == target, "Different control conditions")
    require(offline(r["offlineBefore"]) and offline(r["cleaned"]) and r["connected"]["siteTunnel"] and
            offline({**r["connected"], "siteTunnel": False}), "Wrong WebView control network")
    events = r["settled"]["events"]
    require(r["before"]["events"] == events[:len(r["before"]["events"])] and
            r["wake"]["events"] == events[:len(r["wake"]["events"])] and
            all(a["at"] <= b["at"] for a, b in zip(events, events[1:])), "Inconsistent mobile events")
    tap, = [e for e in events if e["type"] == "tap"]
    hide, show = [e for e in events if e["type"] == "visibility" and e.get("src")]
    require(tap["trusted"] and tap["button"] == "开始播放" and tap["at"] < hide["at"] and
            hide["hidden"] and not show["hidden"] and 0 < hide["time"] < 16 and not hide["paused"],
            "Invalid WebView control tap or visibility")
    power = r["power"]
    require(len(power) >= 4 and all(p["state"] == "Asleep" for p in power) and
            all(0 < b["at"] - a["at"] < 35000 for a, b in zip(power, power[1:])) and
            abs(power[0]["at"] - hide["at"]) < 2500 and abs(power[-1]["at"] - show["at"]) < 2500 and
            power[-1]["at"] - power[0]["at"] == r["asleepMs"] >= 89750, "Missing control sleep samples")
    source = r["before"]["src"]
    if mode == "single":
        require(source == remote + merged["chapters"][0]["url"], "Wrong first recording")
    elif mode == "merged":
        require(source == remote + merged["url"], "Wrong merged URL")
    else:
        require(source.startswith("blob:" + remote + "/") and "已预载" in r["before"]["status"], "Missing preload")
    for e in events:
        if not e.get("src"):
            continue
        require((e["src"] in chapters if mode == "single" else source == e["src"]) and e["rate"] == 1 and
                e["type"] not in ("seeking", "seeked", "ratechange", "error"), "Wrong control audio")
    def position(e):
        return e["time"] + (chapters[e["src"]]["start"] if mode == "single" else 0)
    wall = (show["at"] - hide["at"]) / 1000
    advance = position(show) - position(hide)
    uninterrupted = abs(wall - advance) < 2
    interval = r["firstInterval"]
    require(r["passed"] is uninterrupted and interval["wall"] == wall and interval["advance"] == advance and
            interval["stopAt"] == position(show) and interval["playingOnWake"] == (not show["paused"]) and
            interval["hiddenEvents"] == [e["type"] for e in events if hide["at"] <= e["at"] <= show["at"]],
            "Reported continuity differs from raw events")
    return dict(continuous=uninterrupted, wall=wall, advance=advance, wakeTime=position(show),
                playingOnWake=not show["paused"], browser=r["browser"]["agent"])


def bandwidth(r, item, merged):
    require(r["passed"] and not r["errors"] and r["latency"] == 80 and r["index"] == item["index"] and
            r["sha256"] == merged["sha256"] and r["bytes"] == merged["bytes"] and
            len(r["trials"]) == 27 and len(r["summary"]) == 9, "Different bandwidth sample")
    results = {}
    for mbps in (5, 30, 100):
        results[mbps] = {}
        for mode in ("single", "merged", "blob"):
            group = [t for t in r["trials"] if t["mode"] == mode and t["mbps"] == mbps]
            require(sorted(t["round"] for t in group) == [0, 1, 2], "Missing bandwidth trials")
            for t in group:
                require(t["starts"] == 1 and 0 <= t["time"] < .5 and 0 < t["ms"] < 55000, "Invalid start")
                if mode == "blob":
                    download, = [f for f in t["fetched"] if f["url"].endswith(merged["url"])]
                    require(t["src"].startswith("blob:http://127.0.0.1:") and
                            download["bytes"] == merged["bytes"] and
                            t["ms"] >= download["ms"] >= .93 * merged["bytes"] / (mbps * 125),
                            "Missing throttled download")
                else:
                    expected = merged["chapters"][0]["url"] if mode == "single" else merged["url"]
                    require(t["src"].startswith("http://127.0.0.1:") and t["src"].endswith(expected),
                            "Wrong transport in benchmark")
            summary, = [s for s in r["summary"] if s["mode"] == mode and s["mbps"] == mbps]
            times = sorted(t["ms"] for t in group)
            require(times == [summary[k] for k in ("minMs", "medianMs", "maxMs")], "Different median")
            results[mbps][mode] = round(times[1], 2)
    return dict(medianMs=results, latencyMs=r["latency"], trials=len(r["trials"]), browser=r["browser"])


def comparisons(paths, item, merged):
    controls = {mode: web_control(read(paths[mode + "Control"]), mode, paths["webProbe"], item, merged)
                for mode in ("single", "merged", "blob")}
    require(len({row["browser"] for row in controls.values()}) == 1, "Mixed WebView versions")
    samples = read(paths["mergedBuffer"])["readings"]
    require(len(samples) >= 5 and samples[0]["at"] < .5 and samples[-1]["at"] >= 30 and
            all(s["url"].endswith(merged["url"]) and len(s["buffered"]) == 1 and
                0 <= s["buffered"][0][0] <= s["at"] < s["buffered"][0][1] <= s["duration"] and
                abs(s["duration"] - merged["chapters"][-1]["end"]) < .1 for s in samples),
            "Invalid merged buffer sample")
    return dict(mobile=controls, desktop=bandwidth(read(paths["bandwidth"]), item, merged),
                mergedAt30=samples[-1]["buffered"])


def native(paths, order, item):
    base = ["--site", paths["run"] / "site", "--apk", paths["apk"]]
    result = {}
    for mode in ("full", "reading", "controls"):
        raw = read(paths[mode])
        require(raw["passed"] and raw["synthetic"] is False and
                raw["mode"] == ("all" if mode == "controls" else mode), "Incomplete native run " + mode)
        extra = []
        script = "device/qa.py"
        if mode == "controls":
            script = "media-controls/check.py"
            extra = ["--probe", paths["focusProbe"]]
        recalc = audit(script, "audit", *base, *extra, "--report", paths[mode])
        require(recalc.pop("synthetic") is False, "Synthetic report")
        result[mode] = recalc.get("result", recalc)
    full = read(paths["full"])
    t = result["full"]
    require(min(t["expectedMs"], t["elapsedMs"], t["asleepUntilEndMs"]) >= 1200000 and
            t["transitions"] == len(order) - 1 and full["apk"]["sha256"] == item["apk"], "Short native run")
    result["maxGapMs"] = max(t["gapsMs"])
    network = [read(paths[name]) for name in ("before", "sleep", "after")]
    for n in network:
        require(n["serial"] == full["identity"]["serial"] and n["avd"] == full["identity"]["avd"] and
                n["airplane"] == "1" and n["wifi"] == "0" and n["network"] == "Active default network: none",
                "Invalid native network evidence")
    before, sleep, after = [datetime.fromisoformat(n["t"]).timestamp() for n in network]
    require(before <= full["startedAt"] < sleep < full["finishedAt"] <= after and
            network[1]["power"] == "mWakefulness=Asleep", "Network evidence outside test")
    locate, upgrade = (read(paths[k]) for k in ("locate", "upgrade"))
    for run in (locate, upgrade):
        require(run["passed"] and run["apk"] == full["apk"] and run["siteSha256"] == item["order"],
                "Queue or upgrade APK mismatch")
    require(locate["before"] == locate["after"] and locate["after"]["index"] == len(order)-1 and
            not locate["after"]["playing"] and order[-1]["title"] in locate["target"], "Lost position in list")
    first = len(upgrade["old"]["lengths"])
    require(upgrade["before"]["completed"] and upgrade["before"]["index"] == first - 1 and
            upgrade["after"]["index"] == first and upgrade["after"]["ms"] > 0 and
            upgrade["firstAppended"] == order[first]["episodeId"] and
            upgrade["old"]["lengths"] == full["apk"]["lengths"][:first], "Upgrade skipped a track")
    result.update(queue=full["apk"]["version"], upgradeFrom=first, firstNew=order[first]["title"],
                  lastSelection=locate["target"], offlineSamples=len(network))
    return result


def accessories(paths, order, item, merged):
    web, ui, sheet, doctor = [read(paths[name]) for name in ("web", "transport", "sheet", "doctor")]
    require(doctor["ok"] and web["passed"] and not web["faults"] and
            web["index"] == item["index"] and len(web["chapters"]) == len(order), "Incomplete Web UI")
    frames = 0
    for e, row in zip(order, web["chapters"]):
        require((row["id"], row["title"], row["cues"], row["sources"]) ==
                (e["episodeId"], e["title"], len(e["cues"]), len(e["sources"])), "Incomplete Web reader")
        if "phases" in row:
            require([p["part"] for p in row["phases"]] == ["core", "flow", "system"] and all(
                p["motion"] > 0 and p["alpha"] > 0 for p in row["phases"]), "Inactive canvas")
            frames += 1
        else:
            require(not row["diagram"]["clipped"] and row["diagram"]["label"], "Unreadable diagram")
    require(all(u["plays"] == 0 for u in web["upgrades"]) and
            {u["condition"] for u in web["upgrades"]} ==
            {"previous-end", "changed-cut", "wrong-source", "partial", "reordered"}, "Unexpected upgrade behavior")
    require(ui["passed"] and ui["sha256"] == merged["sha256"] and ui["indexSha"] == item["index"] and
            not ui["errors"] and ui["bytes"] == merged["bytes"], "Different transport build")
    faults = ui["cases"]
    require(faults["cancel"]["unexpectedStarts"] == 0 and faults["retry"]["failed"]["starts"] == 0 and
            faults["retry"]["retry"]["starts"] == 1 and faults["corrupt"]["sha256"] != merged["sha256"] and
            faults["corrupt"]["bytes"] == merged["bytes"] and "逐篇" in faults["corrupt"]["warning"] and
            faults["offlineControls"]["afterNext"] >= merged["chapters"][1]["start"], "Fallback failed")
    timings = {}
    for mode in ("single", "merged", "blob"):
        data = ui["starts"][mode]
        require(len(data) >= 10 and all(math.isfinite(x) and x >= 0 for x in data), "Bad timing samples")
        timings[mode] = dict(count=len(data), medianMs=statistics.median(data), maxMs=max(data))
    require(sheet["passed"] and sheet["synthetic"] is True and not sheet["errors"] and not sheet["external"]
            and (sheet["build"]["apk"], sheet["build"]["site"], sheet["build"]["order"]) ==
            (item["apk"], item["index"], item["order"]), "Wrong observation sheet")
    return dict(dynamic=frames, svg=len(order)-frames, upgrades=len(web["upgrades"]), coldStart=timings,
                worksheets="synthetic only", listeners="not measured")


def check_files(paths, order, item, merged, seconds, count):
    run, rebuilt = paths["run"], paths["rebuilt"]
    backup, audio = read(rebuilt / "restore.json"), read(run / "audio-audit.json")
    require(backup["passed"] and backup["matches"] == run.name and backup["zip"] == sha(paths["archive"]) and
            backup["catalog"] == item["catalog"] and backup["order"] == item["order"] and
            backup["merged"] == merged["sha256"] and backup["listen"] == item["listen"],
            "Backup does not match source")
    require(backup["site"] == tree(run / "site") == tree(rebuilt / "site") and
            item["listen"] == sha(rebuilt / "listen.mp3") and item["order"] == sha(rebuilt / "chapter-order.json"),
            "Restored files differ")
    require(audio["strictMasters"] and audio["passed"] and audio["catalog"] == item["order"] and
            audio["web"]["sha256"] == audio["web"]["reencodedSha256"] == merged["sha256"] and
            audio["audition"]["sha256"] == item["listen"], "Missing signal audit")
    details = {}
    for name, pause in (("web", 0), ("audition", .8)):
        r = audio[name]
        require(len(order) == r["count"] and r["cues"] == count and r["worstCue"] > .99 and r["windows"] > 0 and
                r["gapSeconds"] == pause and abs(r["seconds"] - seconds - pause*(len(order)-1)) < .01 and
                abs(r["lufs"] + 19) <= 1 and r["peakDbtp"] <= -1 and
                [t["id"] for t in r["tracks"]] == [e["episodeId"] for e in order], "Audio audit mismatch")
        details[name] = {k: v for k, v in r.items() if k != "tracks"}
    return dict(zip=backup["zip"], siteFiles=len(backup["site"]), audio=details)


def migration(paths, order, item):
    r = read(paths["migration"])
    previous = paths["previous"]
    old = read(previous / "chapter-order.json")
    n = len(old)
    require(r["passed"] and not r["problems"] and n == r["count"] and
            r["prior"] == sha(previous / "chapter-order.json") and r["oldSite"] == sha(previous / "site/index.html")
            and r["order"] == item["order"] and r["site"] == item["index"], "Unverified Web migration")
    require([x["revision"] for x in old] == [x["revision"] for x in order[:n]], "Modified queue prefix")
    result = {}
    for case, index in (("natural", n), ("paused-5", 4), ("paused-6", 5)):
        trial = r["cases"][case]
        before = trial["before"]
        if case == "natural":
            require(before["session"]["completed"] and before["ended"], "Missing natural end before upgrade")
            history(before["history"], old)
            expected = 0
        else:
            expected = before["time"]
            require(expected > 3 and before["session"]["episodeId"] == order[index]["episodeId"],
                    "Wrong interrupted episode")
        for name in ("waiting", "reloaded"):
            waiting = trial[name]
            require(waiting["origin"] == before["origin"] and not waiting["events"] and
                    abs(waiting["scrub"] - expected) <= 1 and waiting["label"] == order[index]["title"],
                    "Lost progress or autoplay on update")
        after = trial["after"]
        require(after["session"]["cursorIndex"] == index and len(after["session"]["queueTermIds"]) == len(order)
                and after["session"]["contentVersion"] == order[index]["revision"] and
                after["url"].endswith(order[index]["audioUrl"]) and 1 < after["time"] - expected < 5,
                "Updated queue or audio does not match")
        result[case] = dict(chapter=index+1, position=trial["reloaded"]["scrub"],
                            delta=trial["reloaded"]["scrub"]-expected)
    return result


def scenarios(paths, item, order):
    r = read(paths["scenes"])
    require(r["passed"] and not r["readerOnly"] and not r["synthetic"] and r["apk"]["sha256"] == item["apk"]
            and r["siteSha256"] == item["order"], "Wrong Android scenario evidence")
    require(not r["permissionBefore"] and not r["permissionAfter"] and 0 <= r["startMs"] <= 5000 and
            r["sleep"]["power"] == r["next"]["power"] == "Asleep" and
            r["sleep"]["index"] == 0 and r["next"]["index"] == 1, "Missing first-run sleep transition")
    require(r["preKill"]["playing"] and r["pid"] != r["newPid"] and
            r["disk"]["ms"] == r["restored"]["ms"] and abs(r["resumeDriftMs"]) <= 1200,
            "Unexpected active process recovery")
    require(r["seek"]["index"] == 4 and not r["seek"]["playing"] and
            abs(r["seek"]["ms"] - order[4]["cues"][1]["start"] * 1000) <= 1 and
            r["shared"]["index"] == 5 and not r["shared"]["playing"], "Unexpected sentence seek")
    for name, screen in r["screens"].items():
        require(name.isidentifier() and screen["shot"] == sha(paths["scenes"].with_name(name + ".png")),
                "Screenshot mismatch")
    require(r["screens"]["wide"]["width"] == 2400 and r["changed"]["night"] == "yes" and
            r["changed"]["font"] == "1.6", "Display checks missing")
    return dict(startMs=r["startMs"], resumeDriftMs=r["resumeDriftMs"], sentenceMs=r["seek"]["ms"],
                screens=len(r["screens"]))


def recovery(paths, item):
    isolated = paths["cleanSite"]
    require(tree(isolated / "site") == tree(paths["run"] / "site") and
            sha(isolated / "listen.mp3") == item["listen"] and sha(isolated / "chapter-order.json") == item["order"],
            "Different site from isolated build")
    with ZipFile(paths["source"]) as bundle:
        meta = json.loads(bundle.read("M3-SOURCE.json"))
        require(len(bundle.namelist()) == len(meta["source"]) + 1 and
                set(bundle.namelist()) == {"M3-SOURCE.json", *meta["source"]}, "Unknown source entry")
        for key in (*meta["source"], *meta["gitAudio"]):
            require((ROOT / key).resolve(strict=True).is_relative_to(ROOT) and not Path(key).is_absolute()
                    and ".." not in Path(key).parts, "Invalid project path")
        for key, digest in meta["source"].items():
            require(digest == sha256(bundle.read(key)).hexdigest() == sha(ROOT / key), "Changed input " + key)
        require(all(sha(ROOT / k) == h for k, h in meta["gitAudio"].items()), "Legacy assets changed")
    with ZipFile(paths["apk"]) as original, ZipFile(paths["cleanApk"]) as rebuilt:
        require(sorted(original.namelist()) == sorted(rebuilt.namelist()), "Different APK layout")
        # A new local test key is deliberately used for a recovery drill.
        for k in original.namelist():
            if k != "META-INF/ANDROIDD.RSA":
                require(original.read(k) == rebuilt.read(k), "Different APK entry " + k)
    release = read(paths["release"])
    require(release["passed"] and release["catalog"] == item["catalog"] and release["status"] != 0 and
            release["keptExistingOutput"], "Private release gate not checked")
    return dict(base=meta["base"], sources=len(meta["source"]), priorAudio=len(meta["gitAudio"]),
                recoveredApk=sha(paths["cleanApk"]), publicBuildBlocked=True)


def verify(manifest):
    paths = {k: (ROOT / v).resolve(strict=True) for k, v in read(manifest).items()}
    require(all(path.is_relative_to(ROOT) for path in paths.values()), "Expected local evidence")
    run = paths["run"]
    files = dict(apk=paths["apk"], index=run / "site/index.html", catalog=run / "input/catalog.json",
                 order=run / "chapter-order.json", listen=run / "listen.mp3")
    item = {k: sha(v) for k, v in files.items()}
    order = read(files["order"])
    merged = read(run / "site/m1b-chapters/index.json")
    seconds = round(sum(e["duration"] for e in order), 3)
    count = sum(len(t["cues"]) for t in order)
    require(seconds >= 1200 and len(order) == len({e["sha256"] for e in order}), "Insufficient unique material")
    playback = read(run / "playback.json")
    require((playback["indexSha256"], playback["catalogSha256"], playback["orderSha256"]) ==
            (item["index"], item["catalog"], item["order"]), "Different Web build")
    results = dict(sha256=item, tracks=len(order), cues=count, seconds=seconds,
                   web=web_playback(playback, order, merged, seconds),
                   native=native(paths, order, item),
                   webview=webview(read(paths["webview"]), paths["webProbe"], item, order, merged),
                   comparisons=comparisons(paths, item, merged),
                   migration=migration(paths, order, item), scenarios=scenarios(paths, item, order),
                   recovery=recovery(paths, item),
                   other=accessories(paths, order, item, merged),
                   restore=check_files(paths, order, item, merged, seconds, count))
    evidence = [*paths.values(), run / "playback.json", run / "audio-audit.json", paths["rebuilt"] / "restore.json"]
    results["reports"] = {path.relative_to(ROOT).as_posix(): sha(path) for path in evidence if path.is_file()}
    results["passed"] = True
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    args = parser.parse_args()
    print(json.dumps(verify(args.manifest), indent=2, ensure_ascii=False))
