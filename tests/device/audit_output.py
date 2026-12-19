"""Recompute emulator playback evidence from the actual digital audio stream."""
import argparse
from collections import Counter
import hashlib
import json
import math
import os
from pathlib import Path
import re
import statistics
import subprocess
import sys

os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
import numpy as np
from scipy.signal import correlate

from mixer import ROOT, PACKAGES, native, require, status, parse_track

RATE = 24000
PACKET = np.dtype([("at", "<i8"), ("count", "<u4")])


def digest(path):
    with path.open("rb") as handle:
        return hashlib.file_digest(handle, "sha256").hexdigest()


def read(path):
    return json.loads(path.read_bytes())


def decoded(path, expected):
    require(digest(path) == expected, "Wrong reference MP3")
    data = subprocess.check_output(["ffmpeg", "-v", "error", "-nostdin", "-xerror", "-threads", "1", "-i",
                                    str(path), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"])
    return np.frombuffer(data, "<f4")


def stream(path, monitor):
    meta = monitor["capture"]
    pcm, idx = path.with_name("emulator.pcm"), path.with_name("packets.bin")
    require(meta["format"] == "mono-s16le" and meta["rate"] == RATE and
            digest(pcm) == meta["pcmSha256"] and digest(idx) == meta["indexSha256"] and
            pcm.stat().st_size == meta["samples"] * 2 and idx.stat().st_size == meta["packets"] * PACKET.itemsize,
            "Capture metadata mismatch")
    packets = np.fromfile(idx, dtype=PACKET)
    data = np.memmap(pcm, mode="r", dtype="<i2")
    require(len(packets) > 0 and np.all(packets["count"] > 0) and np.sum(packets["count"]) == len(data),
            "Truncated audio")
    ts = packets["at"].astype("f8") / 1e6
    require(np.all(np.diff(ts) >= 0) and meta["start"] - .1 <= ts[0] < ts[-1] <= meta["end"] + .1,
            "Unexpected output timestamps")
    return data, ts, np.cumsum(packets["count"], dtype="i8")


def db(power):
    return 10 * math.log10(max(float(power), 1.e-12))


def band(data, times, ends, start, stop):
    a, b = np.searchsorted(times, [start, stop])
    require(0 <= a < b <= len(ends), "No packets over requested period")
    left = int(ends[a - 1]) if a else 0
    return data[left:int(ends[b - 1])]


def match(reference, captured, estimate, radius):
    """Search a bounded lag and normalize by signal energy for each lag."""
    lo = max(0, estimate - radius)
    hi = min(len(captured), estimate + radius + len(reference))
    x = reference.astype("f8")
    y = captured[lo:hi].astype("f8") / 32768
    require(len(y) >= len(x), "End of output before reference")
    # Float64 energies avoid unstable scores when a candidate lies in silence.
    c = np.concatenate(([0.], np.cumsum(y * y)))
    energy = c[len(x):] - c[:-len(x)]
    ref_power = np.sum(x * x)
    dots = correlate(y, x, mode="valid", method="fft")
    scores = dots / np.sqrt(np.maximum(energy, 1.e-12 * len(x)) * max(ref_power, 1.e-12))
    pos = int(np.argmax(scores))
    return lo + pos, float(scores[pos]), db(energy[pos] / max(ref_power, 1.e-12))


def silence_control(monitor, trace, data, times, ends, merged, site):
    """A negative result is expected from an unserviced Android 17 WebView."""
    require(monitor["kind"] == "webview" and trace["control"] == "blob" and trace["passed"] and
            trace["measured"] and trace["mergedSha"] == merged["sha256"], "Wrong negative control")
    events = trace["settled"]["events"]
    hide, show = [e for e in events if e["type"] == "visibility" and e.get("src")]
    start, = [e for e in events if e["type"] == "playing"]
    require(hide["hidden"] and not show["hidden"] and show["time"] - hide["time"] > 88 and
            show["src"] == hide["src"] == start["src"] and hide["src"].startswith("blob:"),
            "No playing WebView during negative control")
    samples = monitor["samples"]
    awake = [r for r in samples if r["power"] == "Awake" and start["at"] <= r["device"] < hide["at"]]
    silent = [r for r in samples if hide["at"] + 10000 < r["device"] < show["at"] - 3000]
    require(any(status(r, trace["pid"]) == "active" for r in awake) and len(silent) >= 10 and
            all(r["power"] == "Asleep" and status(r) == "muted" and not r["service"] and
                "opControlAudio" in r["players"][0] and
                parse_track(r["tracks"][0])["gain"] == -math.inf and
                any("AudioHardening background playback muted" in e and
                    f'({r["uid"]})' in e for e in r["hardening"]) for r in silent), "Missing system mute evidence")
    # Convert guest clock to host PCM timestamps using simultaneous power samples.
    offset = statistics.median((r["at"] + r["until"] - r["device"] - r["end"]) / 2000 for r in silent)
    right = show["at"] / 1000 + offset - 3
    left = hide["at"] / 1000 + offset + 10
    window = band(data, times, ends, left, right)
    require(len(window) / RATE > 72 and np.max(np.abs(window.astype("i4"))) <= 1,
            "WebView not silent over sampled interval")
    ref = decoded(site / merged["url"].lstrip("/"), merged["sha256"])
    position, corr, gain = match(ref[RATE:5*RATE], data, 2*RATE, 5*RATE)
    require(corr >= .90 and -70 < gain < 0, "Missing speech before negative control")
    return dict(outcome="muted", mediaSeconds=show["time"] - hide["time"], silentSamples=len(silent),
                confirmedSilentSeconds=len(window) / RATE, peak=int(np.max(np.abs(window.astype("i4")))),
                beforeCorrelation=corr, beforeGainDb=gain, startSample=position)
