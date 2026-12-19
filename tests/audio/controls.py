"""Replay the saved Chrome/WebView controls and interrupted captures, never a long-run pass."""
import argparse
import json
from pathlib import Path
import sys

sys.dont_write_bytecode = True
from audit import ROOT, annotate, compare, digest, np, playback, qa, read, references, require, stream
from audit_output import PACKET, silence_control


def saved_report(directory, monitor):
    key = Path(monitor["playback"]).parent.name
    path = directory.parent / key / "report.json"
    if monitor["exit"] != 0:
        require(digest(path) == monitor["sha256"] and read(path)["passed"] is False,
                "Expected stopped playback with matching report")
        return read(path)
    return playback(monitor, path)


def prefix(directory, refs, order, count):
    path = directory / "output.json"
    monitor = read(path)
    stopped = monitor.get("exit") == 1
    if "capture" in monitor:
        pcm, ts, ends = stream(path, monitor)
        report = saved_report(directory, monitor)
        require(stopped or report["smoke"], "Expected a short Chrome control or stopped run")
    else:
        # The interrupted captures have no signed-off monitor metadata. These
        # hashes describe the local files as found. They cannot certify a run.
        packets = np.fromfile(directory / "packets.bin", dtype=PACKET)
        pcm = np.memmap(directory / "emulator.pcm", mode="r", dtype="<i2")
        ts = packets["at"] / 1e6
        ends = np.cumsum(packets["count"], dtype="i8")
        require(ends[-1] == len(pcm) and np.all(np.diff(ts) >= 0), "Broken diagnostic prefix")
    failures = [] if stopped else None
    tracks, anchors = compare(refs[:count], pcm, failures)
    annotate(order[:count], tracks, anchors, ts, ends, [], failures)
    result = dict(prefixOnly=count, matched=len(anchors), audible=sum(t["audible"] for t in tracks),
                cues=sum(len(t["cues"]) for t in tracks), minMedian=min(t["medianCorr"] for t in tracks),
                pcmSha256=digest(directory / "emulator.pcm"), indexSha256=digest(directory / "packets.bin"),
                changesOver100ms=[dict(episode=t["episode"], **j) for t in tracks
                                  for j in t["delayChanges"] if abs(j["changeMs"]) > 100])
    if stopped:
        require(failures, "Stopped control no longer detects known signal failure")
        result.update(passed=False, failures=failures, playback=monitor["playback"],
                      playbackSha256=monitor["sha256"], tracks=tracks)
    return result


def controls(site, base):
    order, _ = qa.reference(site)
    refs = list(references(site, order[:17]))
    results = {name: prefix(base / name, refs, order, n) for name, n in
               [("mixer-chrome-dlv7n6ek", 1), ("mixer-chrome-enxgawmc", 5), ("mixer-native-78o1zyyl", 15),
                ("mixer-native-lu62tke9", 17), ("mixer-chrome-nm9yd94u", 9)]}
    path = base / "mixer-webview-0q190vkl/output.json"
    monitor = read(path)
    report = saved_report(path.parent, monitor)
    results[path.parent.name] = silence_control(monitor, report, *stream(path, monitor),
                                               read(site / "m1b-chapters/index.json"), site)
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, required=True)
    parser.add_argument("--base", type=Path, default=ROOT / ".vitest/m3-qa")
    args = parser.parse_args()
    result = controls(args.site, args.base)
    out = ROOT / ".vitest/p0-audio/controls.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, indent=2, allow_nan=False), encoding="utf-8")
    print(out.relative_to(ROOT))
