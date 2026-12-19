"""Offline P0 audit. No device, microphone, network or emulator controller needed."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
import statistics
import subprocess
import sys
import zipfile

sys.dont_write_bytecode = True
from signal_check import RATE, check, compare, np, require
from audit_output import ROOT, PACKAGES, decoded, digest, read, stream, status, parse_track
import qa


def playback(monitor, supplied=None):
    require(monitor.get("exit") == 0 and "capture" in monitor and "captureError" not in monitor,
            "Missing complete output capture or playback failed")
    ref = monitor["playback"]
    path = supplied or ROOT / ref
    require((supplied or re.fullmatch(r"\.vitest/m3-qa/(?:web|full)-[\w-]+/report\.json", ref))
            and digest(path) == monitor["sha256"], "Playback report mismatch")
    report = read(path)
    require(report["passed"] is True and "failure" not in report, "Playback did not pass")
    return report


def native_run(r, order, fingerprint, apk):
    require(apk and r["mode"] == "full" and r["synthetic"] is False and r["minimumMs"] >= 1200000,
            "Expected a real full native run with the supplied APK")
    require(qa.inspect(apk.read_bytes(), order) == r["apk"], "Wrong installed APK")
    result = qa.analyze(r, order, fingerprint)
    require(result == r["result"], "Native results changed")
    log = qa.events(r)
    start, end = log[0]["at"], log[-1]["at"]
    return dict(uid=int(r["identity"]["uid"]), pid=int(r["pid"]), start=start, end=end,
                sleep=[(r["samples"][1]["deviceMs"], end)], apkSha256=digest(apk),
                version=r["apk"]["version"], transitions=result["transitions"])


def chrome_run(r, site, order):
    app, blob = r["androidChrome"], r["identity"]
    index = read(site / "m1b-chapters/index.json")
    merged = (site / index["url"].lstrip("/")).resolve(strict=True)
    require(r["api"] == "37" and r["serial"] == "emulator-5578" and app["pkg"] == PACKAGES["chrome"]
            and not r["smoke"] and not r.get("control") and not r.get("guard") and not r.get("probe")
            and len(set(app["pages"])) == 2, "Expected full Android Chrome run")
    require(r["version"] == read(site.parent / "input/catalog.json")["version"]
            and r["indexSha"] == digest(site / "index.html")
            and merged.is_relative_to(site) and digest(merged) == index["sha256"] == blob["sha256"] == r["mergedSha"]
            and merged.stat().st_size == index["bytes"] == blob["bytes"]
            and blob["src"].startswith("blob:" + app["origin"] + "/"), "Wrong Chrome build or preload")
    require(r["canReachServer"] is False and all(r[key] == dict(airplane="1", wifi="0", default="none",
            siteTunnel=False) for key in ("disconnected", "offlineEnd", "cleaned")), "Site still reachable")
    end, reopen = r["end"], r["reopen"]
    require(end["ended"] and end["paused"] and end["session"]["completed"] and
            end["session"]["cursorIndex"] == len(order)-1 and reopen["session"]["completed"] and
            # JSON omits undefined media fields when no audio element is mounted.
            end["finished"] == reopen["finished"] == "本组已结束" and not reopen.get("src") and
            not any(e["type"] in ("play", "playing") for e in reopen["events"]), "Lost completion on reload")
    require(len(end["history"]) == len(order) and
            {(h["episodeId"], h["revision"]) for h in end["history"] if
             h["naturalEnds"] == h["naturalCompletions"] == 1 and not h["manualSkips"]} ==
            {(e["episodeId"], e["revision"]) for e in order}, "Missing or skipped chapter")
    events = end["events"]
    tap, = [e for e in events if e["type"] == "tap"]
    start, = [e for e in events if e["type"] == "playing"]
    stop, = [e for e in events if e["type"] == "ended"]
    require(tap["trusted"] and tap["button"] == "开始播放" and start["time"] < .5 and
            abs(stop["time"] - index["chapters"][-1]["end"]) < .2 and
            abs((stop["at"] - start["at"])/1000 - stop["time"]) < 2 and
            all(not e.get("error") and e["type"] not in ("error", "seeking", "seeked", "ratechange") and
                (not e.get("src") or e["src"] == blob["src"] and e["rate"] == 1) for e in events),
            "Unexpected Chrome playback events")
    hide, show, tail, wake = [e for e in events if e["type"] == "visibility" and e.get("src")]
    require(hide["hidden"] and not show["hidden"] and tail["hidden"] and not wake["hidden"] and
            start["at"] <= hide["at"] < show["at"] < tail["at"] < stop["at"] <= wake["at"] and
            show["time"] - hide["time"] >= 1200 and r["asleepMs"] >= 1200000 and
            abs(show["time"]-hide["time"] - (show["at"]-hide["at"])/1000) < 2,
            "Missing sustained hidden playback")
    return dict(uid=app["uid"], pid=int(r["pid"]), start=start["at"], end=stop["at"],
                sleep=[(hide["at"], show["at"]), (tail["at"], stop["at"])],
                chrome=app["version"], version=r["version"], mergedSha256=index["sha256"])


def system_samples(monitor, run, failures=None):
    """Intersect the actual observations with playback and sleep. All times in ms."""
    rows = monitor["samples"]
    require(len(rows) >= 2, "Missing system sampling")
    check(failures, all(r["uid"] == run["uid"] and not r["foreignMedia"] and
            r["airplane"] == "1" and r["wifi"] == "0" and r["policy"] == ["mHardeningOverride=0"] and
            0 <= r["until"] - r["at"] < 4000 and r["device"] <= r["end"] for r in rows),
            "Mixed audio, wrong UID, policy, network or sample clock")
    offsets = [(r["at"]+r["until"]-r["device"]-r["end"])/2 for r in rows]
    offset = statistics.median(offsets)
    gaps = np.diff([r["at"] for r in rows])
    check(failures, max(abs(d-offset) for d in offsets) <= 500 and min(gaps) > 0 and max(gaps) <= 12000 and
            rows[0]["device"] <= run["start"] < run["end"] <= rows[-1]["end"], "Incomplete system sampling")
    active = [r for r in rows if run["start"]+1000 < r["device"] < run["end"]-1000]
    states = Counter(status(r, run["pid"]) for r in active)
    check(failures, active and set(states) <= {"active", "transition"} and states["active"] >= .98*len(active)
            and all(any("types=0x00000002" in s for s in r["service"]) for r in active),
            f"Missing foreground media or muted/wrong player: {states}")
    tracks = [parse_track(line) for r in active for line in r["tracks"]]
    check(failures, all(t["pid"] == run["pid"] and t["uid"] == run["uid"] for t in tracks), "Mixed tracks")
    intervals = []
    for a, b in run["sleep"]:
        observed = [r for r in active if a+500 < r["device"] < b-500]
        require(observed, "Missing observations during sleep")
        check(failures, all(r["power"] == "Asleep" for r in observed), "Screen awake during sleep")
        first, last = observed[0]["until"], observed[-1]["at"]
        check(failures, first-a-offset < 15000 and b+offset-last < 15000, "Missing sleep edges")
        intervals.append(dict(fromMs=first, toMs=last, observedSec=(last-first)/1000,
                              samples=len(observed), active=sum(status(r, run["pid"]) == "active"
                                                                for r in observed)))
    check(failures, intervals[0]["observedSec"] >= 1200, "Less than 20 minutes sampled asleep during playback")
    return dict(total=len(rows), playbackStates=dict(states), maxGapMs=int(max(gaps)),
                offsetMs=offset, maxUnderruns=max((t["underruns"] for t in tracks), default=None),
                intervals=intervals)


def references(site, order):
    for e in order:
        x = decoded(site / e["audioUrl"].lstrip("/"), e["sha256"])
        require(abs(len(x) / RATE - e["duration"]) < .002, "Reference duration changed")
        yield e["episodeId"], x


def annotate(order, tracks, anchors, ts, ends, intervals, failures=None):
    """Map source positions through PCM samples to the timestamp of each packet's end."""
    ids = np.searchsorted(ends, anchors[:, 1], side="right")
    times = ts[ids] - (ends[ids] - anchors[:, 1])/RATE
    asleep = np.zeros(len(times), dtype=bool)
    for interval in intervals:
        asleep |= (times*1000 >= interval["fromMs"]) & ((times+.2)*1000 <= interval["toMs"])
    # Count every cue separately, including short first/last sentences.
    offset, start = 0, 0
    for e, t in zip(order, tracks, strict=True):
        stop = start + t["matched"]
        local = anchors[start:stop, 0]/RATE - offset
        t["asleepMatches"] = int(asleep[start:stop].sum())
        t["cues"] = []
        for cue in e["cues"]:
            a, b = cue["start"], cue["end"]
            hits = int(np.count_nonzero((local+.05 >= a) & (local+.05 < b)))
            misses = sum(a <= m+.05 < b for m in t["missedSec"])
            covered = hits >= 3 and hits >= .75*(hits+misses)
            check(failures, covered, "Insufficient cue coverage: " + cue["id"])
            t["cues"].append(dict(id=cue["id"], matched=hits, missed=misses, covered=covered))
        for jump in t["delayChanges"]:
            if abs(jump["changeMs"]) <= 100:
                continue
            k = start + int(np.argmin(abs(local-jump["atSec"])))
            # Use sample positions for the margins. A timestamp gap can itself
            # hide the packet we need to inspect when searching by wall time.
            left = max(1, int(np.searchsorted(ends, anchors[k-1, 1]-.15*RATE)))
            right = min(len(ts), 1+int(np.searchsorted(ends, anchors[k, 1]+.15*RATE)))
            dt = np.diff(ts[left-1:right])*1000
            residual = dt - np.diff(ends[left-1:right]) * 1000/RATE
            jump.update(cueIds=[c["id"] for c in e["cues"] if
                        c["start"] <= jump["atSec"]+.1 and c["end"] >= anchors[k-1, 0]/RATE-offset],
                        previousSec=round(anchors[k-1, 0]/RATE-offset, 3),
                        packetsInclusive=[left, right-1], maxIntervalMs=round(float(dt.max()), 3),
                        netPacketDeltaMs=round(float(residual.sum()), 3),
                        maxPacketDeltaMs=round(float(residual.max()), 3))
        start, offset = stop, offset+t["seconds"]
    return times


def audit(path, site, apk, supplied=None):
    monitor = read(path)
    r = playback(monitor, supplied)
    kind = monitor["kind"]
    expected = {"native": "emulator-5586", "chrome": "emulator-5578"}
    require(kind in expected and monitor["serial"] == expected[kind] and monitor["package"] == PACKAGES[kind],
            "Wrong platform")
    site = site.resolve(strict=True)
    order, fp = qa.reference(site)
    require(len(order) == 36 and sum(len(e["cues"]) for e in order) == 286, "Wrong queue")
    run = native_run(r, order, fp, apk) if kind == "native" else chrome_run(r, site, order)
    failures = []
    system = system_samples(monitor, run, failures)
    pcm, ts, ends = stream(path, monitor)
    check(failures, max(np.diff(ts)) <= .25, "Packet timestamp gap over 250 ms")
    tracks, anchors = compare(references(site, order), pcm, failures)
    times = annotate(order, tracks, anchors, ts, ends, system["intervals"], failures)
    drift = times - anchors[:, 0]/RATE - (run["start"]+system["offsetMs"])/1000
    check(failures, len(times) and max(abs(drift)) < 3 and times[-1]-times[0] > 1200 and
            abs(times[-1]-(run["end"]+system["offsetMs"])/1000) < 3, "PCM not synchronized to playback")
    check(failures, all(t["asleepMatches"] for t in tracks), "A chapter has no PCM match while asleep")
    skew = np.diff(ts) - np.diff(ends)/RATE
    jumps = [dict(episode=t["episode"], **j) for t in tracks for j in t["delayChanges"]]
    summary = dict(kind=kind, passed=not failures, failures=failures,
                   chapters=len(tracks), cues=sum(len(t["cues"]) for t in tracks),
                   cuesCovered=sum(c["covered"] for t in tracks for c in t["cues"]),
                   matched=len(anchors), audible=sum(t["audible"] for t in tracks),
                   asleepMatched=sum(t["asleepMatches"] for t in tracks),
                   firstSleepSec=system["intervals"][0]["observedSec"],
                   minChapterFraction=min(t["matched"]/t["audible"] for t in tracks),
                   minChapterMedianCorr=min(t["medianCorr"] for t in tracks),
                   maxMissRun=max(t["longestMissRun"] for t in tracks),
                   maxDelayChangeMs=max((abs(j["changeMs"]) for j in jumps), default=0),
                   maxPacketGapMs=float(np.diff(ts).max()*1000), netPacketDeltaMs=float(skew.sum()*1000),
                   maxPacketDeltaMs=float(skew.max()*1000),
                   maxClockErrorSec=float(max(abs(drift))) if len(times) else None,
                   changesOver100ms=[j for j in jumps if abs(j["changeMs"]) > 100])
    return dict(summary=summary, run=run, system=system, tracks=tracks, evidence=dict(
        monitorSha256=digest(path), capture=monitor["capture"], playback=monitor["playback"],
        playbackSha256=monitor["sha256"], orderSha256=fp))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("monitor", type=Path, help="mixer-*/output.json")
    parser.add_argument("--site", type=Path, required=True)
    parser.add_argument("--apk", type=Path, help="Required for native")
    parser.add_argument("--playback", type=Path, help="Relocated playback report with matching SHA-256")
    args = parser.parse_args()
    out = ROOT / ".vitest/p0-audio" / (args.monitor.parent.name + ".json")
    try:
        result = audit(args.monitor, args.site, args.apk, args.playback)
    except (ValueError, KeyError, IndexError, TypeError, OSError, subprocess.SubprocessError, zipfile.BadZipFile) as exc:
        result = dict(summary=dict(passed=False, failures=[f"{type(exc).__name__}: {exc}"]))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, indent=2, allow_nan=False), encoding="utf-8")
    print(json.dumps(result["summary"], indent=2))
    print(out.relative_to(ROOT))
    sys.exit(0 if result["summary"]["passed"] else 1)
