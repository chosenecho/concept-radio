"""Mutation tests of the M3 browser evidence. Operates on in-memory copies only."""
import argparse
from copy import deepcopy
import json
from pathlib import Path

from verify import ROOT, bandwidth, read, require, sha, web_control, web_playback, webview


def reject(name, validate, original, mutate, outcomes):
    trial = deepcopy(original)
    mutate(trial)
    try:
        validate(trial)
    except (ValueError, KeyError, IndexError):
        outcomes.append(name)
    else:
        raise ValueError("Evidence accepted after mutation: " + name)


def run(paths):
    run = paths["run"]
    order = read(run / "chapter-order.json")
    merged = read(run / "site/m1b-chapters/index.json")
    seconds = round(sum(e["duration"] for e in order), 3)
    playback = read(run / "playback.json")
    mobile = read(paths["webview"])
    outcomes = []

    def check_web(report):
        return web_playback(report, order, merged, seconds)

    def check_mobile(report):
        return webview(report, paths["webProbe"], {"index": sha(run / "site/index.html")}, order, merged)

    check_web(playback)
    check_mobile(mobile)
    web_cases = {
        "wrong_sentence": lambda r: r["merged"]["cues"][20].update(id="different"),
        "wrong_chapter": lambda r: r["end"]["events"][1].update(url="/other.mp3"),
        "played_twice": lambda r: r["blob"]["end"]["history"][1].update(naturalEnds=2),
        "different_revision": lambda r: r["merged"]["end"]["history"][3].update(revision="other"),
        "partial_listen": lambda r: r["end"]["history"][2].update(maxCoverageRatio=.83),
        "accelerated": lambda r: r["blob"]["end"]["events"][-1].update(rate=1.5),
        "late_http": lambda r: r["blob"]["lateMedia"].append("another.mp3"),
        "late_disconnect": lambda r: r["blob"].update(offlineAt=300),
        "bad_restore": lambda r: r["resume"].update(after=999),
    }
    mobile_cases = {
        "wrong_blob": lambda r: r["identity"].update(sha256="0"*64),
        "awake": lambda r: r["power"][3].update(state="Awake"),
        "missing_samples": lambda r: r["power"].pop(3),
        "connected": lambda r: r["disconnected"].update(siteTunnel=True),
        "stalled_clock": lambda r: next(e for e in r["settled"]["events"] if e["type"] == "visibility"
                                       and not e["hidden"]).update(time=15),
        "wrong_position": lambda r: r["settled"]["session"].update(currentTimeSec=90),
        "fake_tap": lambda r: next(e for e in r["end"]["events"] if e["type"] == "tap").update(trusted=False),
        "restart": lambda r: r["reopen"].update(src="blob:other"),
    }
    for name, change in web_cases.items():
        reject(name, check_web, playback, change, outcomes)
    for name, change in mobile_cases.items():
        reject(name, check_mobile, mobile, change, outcomes)
    index = {"index": sha(run / "site/index.html")}
    interrupted = read(paths["singleControl"])
    def check_comparison(r):
        return web_control(r, "single", paths["webProbe"], index, merged)

    def check_bandwidth(r):
        return bandwidth(r, index, merged)

    network = read(paths["bandwidth"])
    check_comparison(interrupted)
    check_bandwidth(network)
    controls = {
        "changed_verdict": lambda r: r.update(passed=not r["passed"]),
        "lost_connection": lambda r: r["connected"].update(siteTunnel=False),
        "unobserved_screen": lambda r: r["power"].pop(1),
        "adjusted_elapsed": lambda r: r["firstInterval"].update(advance=99),
    }
    shaped = {
        "repeated_trial": lambda r: r["trials"].__setitem__(1, r["trials"][0]),
        "fake_median": lambda r: r["summary"][1].update(medianMs=1),
        "speed_ignored": lambda r: next(x for x in r["trials"] if x["mode"] == "blob" and
                                         x["mbps"] == 5)["fetched"][0].update(ms=20),
    }
    for name, change in controls.items():
        reject(name, check_comparison, interrupted, change, outcomes)
    for name, change in shaped.items():
        reject(name, check_bandwidth, network, change, outcomes)
    require(len(outcomes) == sum(map(len, [web_cases, mobile_cases, controls, shaped])), "Missed negative control")
    return dict(mutatedCopies=True, count=len(outcomes), rejected=outcomes)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    args = parser.parse_args()
    print(json.dumps(run({key: ROOT / value for key, value in read(args.manifest).items()}), indent=2))
