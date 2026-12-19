"""Independently compare both decoded continuous copies to each reviewed recording."""
import argparse
from hashlib import sha256
import json
import math
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/mastering"))
import master


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def decode(path, rate):
    result = subprocess.check_output(["ffmpeg", "-v", "error", "-nostdin", "-xerror", "-threads", "1",
                                      "-i", str(path), "-ac", "1", "-ar", str(rate), "-f", "s16le", "-"])
    check(len(result) > 0 and len(result) % 2 == 0, "Invalid decoded PCM")
    return np.frombuffer(result, "<i2")


def similarity(x, y):
    x, y = x.astype(np.float64), y.astype(np.float64)
    a = float(np.mean(x * x))
    b = float(np.mean(y * y))
    check(a > 0 and b > 0, "Silent segment")
    return float(np.mean(x * y)) / math.sqrt(a * b), 10 * math.log10(b / a)


def encode_web(chunks, rate):
    """Rebuild the continuous stream independently from the individual recordings."""
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "web.mp3"
        subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-f", "s16le", "-ar", str(rate),
                        "-ac", "1", "-i", "-", "-codec:a", "libmp3lame", "-b:a", "96k", str(path)],
                       input=b"".join(chunks), check=True)
        return digest(path)


def compare(x, y, cues, rate):
    check(len(x) == len(y), "Truncated segment")
    ref, copy = x.astype("f"), y.astype("f")
    correlations, gains = [], []
    for cue in cues:
        part = slice(round(cue["start"] * rate), round(cue["end"] * rate))
        similarity_at_cue, gain = similarity(ref[part], copy[part])
        check(similarity_at_cue > .99 and abs(gain) <= 1.0, "Unexpected cue audio: " + cue["id"])
        correlations.append(similarity_at_cue)
        gains.append(gain)
    # Also catch short dropouts within a sentence. Ignore near-silence and
    # require the same timeline, without sliding windows to find a better fit.
    frame = rate // 2
    active, review = [], []
    for pos in range(0, len(ref), frame):
        a, b = ref[pos:pos + frame], copy[pos:pos + frame]
        if np.mean(a * a) > 250 ** 2 or np.mean(b * b) > 250 ** 2:
            corr, gain = similarity(a, b)
            check(corr > .95 and abs(gain) <= 1.5, "Unexpected audio at %.3f s" % (pos / rate))
            # Flag borderline short transients in lossy MP3. They only qualify
            # if an independent encode of the original recordings is byte-exact.
            if corr <= .98:
                review.append(dict(seconds=pos / rate, correlation=corr, gainDb=gain))
            active.append(corr)
    # A loud word can mask a much shorter dropout in the same half second.
    # Gate both directions, including unexpected bursts between words.
    step = round(rate * .04)
    size = (len(ref) // step) * step
    if size:
        a, b = [np.mean(v[:size].reshape(-1, step) ** 2, axis=1) for v in (ref, copy)]
        mismatch = np.flatnonzero((np.maximum(a, b) > 500 ** 2) & (np.maximum(a, b) > 4 * np.minimum(a, b)))
        if len(mismatch):
            raise ValueError("Short energy mismatch at %.3f s" % (mismatch[0] * step / rate))
    check(active, "No active audio")
    return dict(cues=len(cues), worstCue=min(correlations), gainDb=[min(gains), max(gains)],
                windows=len(active), worstWindow=min(active), review=review)


def inspect(run, strict):
    site = run / "site"
    order = json.loads((run / "chapter-order.json").read_bytes())
    index = json.loads((site / "m1b-chapters/index.json").read_bytes())
    check(len(index["chapters"]) == len(order) == len({t["sha256"] for t in order}), "Missing or duplicated audio")
    merged = site / index["url"].lstrip("/")
    check(digest(merged) == index["sha256"] and merged.stat().st_size == index["bytes"], "Broken Web media")
    copies = [
        ("web", merged, 24000, 0),
        ("audition", run / "listen.mp3", 22050, 17640),
    ]
    evidence = {"strictMasters": strict, "catalog": digest(run / "chapter-order.json"),
                "seconds": round(sum(t["duration"] for t in order), 3), "passed": False}
    check(evidence["seconds"] >= 1200, "Below the 20-minute target")
    for name, track, rate, gap in copies:
        pcm = decode(track, rate)
        position = 0
        chunks = []
        result = dict(sha256=digest(track), rate=rate, gapSeconds=gap / rate, seconds=len(pcm) / rate, tracks=[])
        evidence[name] = result
        for i, entry in enumerate(order):
            key = entry["episodeId"]
            file = site / entry["audioUrl"].lstrip("/")
            check(digest(file) == entry["sha256"], "Wrong source recording " + key)
            source = decode(file, rate)
            check(abs(len(source) / rate - entry["duration"]) < .001, "Unexpected duration " + key)
            end = position + len(source)
            if not gap:
                chunks.append(source)
                if strict:
                    master.verify_audio(entry, file)
                chapter = index["chapters"][i]
                check((chapter["key"], chapter["sha256"], round(chapter["start"] * rate), round(chapter["end"] * rate))
                      == (key, entry["sha256"], position, end), "Index misalignment " + key)
            elif i > 0:
                quiet = pcm[position-gap+rate // 10:position-rate // 10]
                check(quiet.size and np.max(np.abs(quiet.astype("i"))) <= 100, "Unexpected sound in break " + key)
            try:
                row = compare(source, pcm[position:end], entry["cues"], rate)
            except ValueError as err:
                raise ValueError(f"{name} / {key}: {err}") from err
            row.update(id=key, start=position / rate, end=end / rate)
            result["tracks"].append(row)
            position = end + (gap if i + 1 < len(order) else 0)
        check(position == len(pcm), "Unexpected trailing audio in " + name)
        result["review"] = [dict(id=r["id"], **w) for r in result["tracks"] for w in r["review"]]
        if not gap:
            result["reencodedSha256"] = encode_web(chunks, rate)
            check(result["reencodedSha256"] == result["sha256"], "Independent Web encode differs")
        else:
            check(not result["review"], "Audition requires further review")
        loudness, peak = master.levels(track)
        check(abs(loudness + 19) < 1 and math.isfinite(peak) and peak <= -1, "Unexpected program level")
        result.update(lufs=loudness, peakDbtp=peak, count=len(order), cues=sum(r["cues"] for r in result["tracks"]),
                      windows=sum(r["windows"] for r in result["tracks"]),
                      worstCue=min(r["worstCue"] for r in result["tracks"]),
                      worstWindow=min(r["worstWindow"] for r in result["tracks"]))
        print(name, {k: v for k, v in result.items() if k != "tracks"}, flush=True)
    evidence["passed"] = True
    return evidence


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("run", type=Path)
    parser.add_argument("--strict-masters", action="store_true", help="Repeat the individual loudness and silence gates")
    args = parser.parse_args()
    root = args.run.resolve(strict=True)
    check(root.is_relative_to((ROOT / ".vitest/radio-internal").resolve(strict=True)), "Expected private run")
    report = inspect(root, args.strict_masters)
    (root / "audio-audit.json").write_text(json.dumps(report, indent=2), encoding="utf8")
