"""Read-only checks for the Concept Radio internal mono speech profile."""
import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / "tools/mastering"))
import master


def check(script, metadata, audio):
    lines = script.read_text(encoding="utf-8-sig").splitlines()
    expected = []
    paragraph = -1
    new = True
    for line in lines:
        if not line.strip():
            new = True
            continue
        if new:
            paragraph += 1
            new = False
        expected.append((paragraph, line))
    ep = json.loads(metadata.read_bytes())
    cues = ep["cues"]
    if not expected or [(c["paragraph"], c["text"]) for c in cues] != expected:
        raise ValueError("Approved sentences or paragraphs differ from cues")
    ids = [c["id"] for c in cues]
    if any(not isinstance(i, str) or not i.strip() for i in ids) or len(set(ids)) != len(ids):
        raise ValueError("Missing or duplicate cue ID")
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries",
        "stream=codec_name,channels,sample_rate", "-of", "json", str(audio.resolve())
    ])
    streams = json.loads(probe)["streams"]
    if len(streams) != 1 or streams[0] != dict(codec_name="mp3", channels=1, sample_rate="22050"):
        raise ValueError("Expected one mono 22050 Hz MP3 stream")
    master.verify_audio(ep, audio.resolve())
    print("TECH_OK", ep["sha256"], "metadataSha256", hashlib.sha256(metadata.read_bytes()).hexdigest())
    print("Content and pronunciation require independent listening.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ("script", "metadata", "audio"):
        parser.add_argument(arg, type=Path)
    args = parser.parse_args()
    check(args.script, args.metadata, args.audio)
