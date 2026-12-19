import argparse
import base64
import json
import re
import shutil
import subprocess as sp
import sys
import time
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parents[1]
stage = root / ".vitest/m3-worker"
stage.mkdir(exist_ok=True, parents=True)
sys.path.insert(0, str(root / "tools/synthesis"))
from produce import plan_for, KEYS, digest, stamp, valid, RUNNER  # noqa: E402


def pc(*args):
    return (
        sp.check_output(
            [sys.executable, "-X", "utf8", "C:/WorkSpace/pc/pc.py", *args], cwd=stage
        )
        .decode("utf8")
        .strip()
    )


def host(job="", name="", retries=3):
    busy = any(
        row.split()[0] != job
        and row.split()[-1] in ("running", "queued", "active", "activating")
        for row in pc("jobs").splitlines()
        if row.strip()
    )
    if job and not re.fullmatch(r"\d{8}-\d{6}-[a-f0-9]{6}", job):
        raise ValueError(job)
    if name and not re.fullmatch(r"prepare|load|\d+", name):
        raise ValueError(name)
    check = (
        """
$ErrorActionPreference='Stop'
$cpu=(Get-CimInstance Win32_Processor).LoadPercentage
$ram=(Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory
$game=[bool](Get-Process PathOfExile* -ErrorAction SilentlyContinue)
Write-Output "CPU=$cpu RAM=$ram game=$game"
"""
        + f"""
$target='D:/Compute/jobs/{job}/'
$blocked=$game -or $null -eq $ram -or $ram -lt {(12 if not name or name in ("prepare", "load") else 4) * 2**20} -or ${str(busy).lower()}
$cpuPending=$null -eq $cpu -or $cpu -gt 45
if (-not $blocked -and $cpuPending -and {retries} -gt 0) {{exit 43}}
if ($blocked -or $cpuPending) {{
    if ('{job}') {{New-Item -ItemType File ($target+'busy') | Out-Null}}
    exit 42
}}
if ('{job}') {{New-Item -ItemType File ($target+'go-{name}') | Out-Null}}
"""
    )
    encoded = base64.b64encode(check.encode("utf-16le")).decode()
    r = sp.run(
        [
            "ssh",
            "-o",
            "BatchMode=yes",
            "-o",
            "StrictHostKeyChecking=yes",
            "pc-gpu",
            "powershell -NoProfile -NonInteractive -EncodedCommand " + encoded,
        ],
        capture_output=True,
    )
    print(name, r.stdout.decode().strip(), flush=True)
    # A WMI sample can be missing or briefly high at weight load. Keep the worker parked
    # until a fresh complete check succeeds. Never retry a busy game or RAM.
    if r.returncode == 43 and retries > 0:
        time.sleep(2)
        return host(job, name, retries-1)
    if r.returncode:
        sys.exit("Host busy or unavailable")


def submit(plan):
    host()
    folder = stage / ("concept-m3-" + stamp(plan))
    folder.mkdir(exist_ok=True)
    (folder / "plan.json").write_text(json.dumps(plan))
    shutil.copyfile(here / "synth.py", folder / "synth.py")
    shutil.copyfile(RUNNER, folder / "worker.py")
    pc("sync", str(folder))
    job = pc(
        "run",
        'unset LD_LIBRARY_PATH; /root/it25/conda-env/bin/python -B -u "$WORK/'
        + folder.name
        + '/synth.py"',
    )
    print("job", job, flush=True)
    seen = set()
    while True:
        state = pc("state", job)
        log = pc("logs", job)
        if state not in ("active", "activating", "queued", "running"):
            print(log[-1400:])
            if state != "0":
                sys.exit(state)
            return job
        for name in re.findall(r"^GATE (\w+)", log, re.M):
            if name not in seen:
                host(job, name)
                seen.add(name)
        time.sleep(0.6)


def finish(draft, plan, folder):
    import master as audio

    key = plan["key"]
    version = json.loads((folder / "version.json").read_bytes())
    metrics = json.loads((folder / "metrics.json").read_bytes())
    paths = {}
    for i, cue in enumerate(draft["cues"]):
        path = folder / f"{i:02}.wav"
        spec = dict(plan=stamp(plan), index=i, text=cue["text"], torch=version["torch"])
        row = json.loads(path.with_suffix(".json").read_bytes())
        if (
            not valid(path, spec)
            or row["version"] != version
            or row != metrics["rows"][i]
        ):
            raise ValueError("Bad returned cue " + str(i))
        paths[cue["id"]] = ({"spec": spec}, None, path, path.with_suffix(".json"))
    audio.job = lambda _, cue: paths[cue["id"]]
    audio.read_episode = lambda _: draft
    audio.STAGE = audio.AUDITION = folder
    audio.master("A", key, label=key)
    draft.update(
        audioUrl=key + ".mp3",
        revision="draft-rocm-" + draft["sha256"][:12],
        status="pending-listen",
    )
    audio.save(folder / (key + ".json"), draft)
    inference = sum(r["seconds"] for r in metrics["rows"] if not r["cache"])
    summary = dict(
        job=folder.name,
        plan=stamp(plan),
        mp3=draft["sha256"],
        version=version,
        script=draft["scriptSha256"],
        hits=sum(r["cache"] for r in metrics["rows"]),
        seconds=draft["duration"],
        wall=metrics["wall"],
        load=metrics["load"],
        inference=inference,
        wallRTF=metrics["wall"] / draft["duration"],
        inferenceRTF=inference / draft["duration"],
    )
    audio.save(folder / "summary.json", summary)
    print(folder, metrics["wall"], draft["duration"], draft["sha256"])


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("key", choices=KEYS)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--run", action="store_true")
    group.add_argument("--fetch")
    args = parser.parse_args()
    draft, plan = plan_for(args.key)
    plan["files"] = {
        k: v for k, v in plan["files"].items() if k.startswith("checkpoints/")
    }
    plan["runner"] = digest(here / "synth.py")
    print(args.key, draft["scriptSha256"], stamp(plan), flush=True)
    if not (args.run or args.fetch):
        return
    t = time.monotonic()
    job = submit(plan) if args.run else args.fetch
    pc("fetch", job)
    folder = stage / "results" / job
    finish(draft, plan, folder)
    print("client wall", time.monotonic() - t)


if __name__ == "__main__":
    main()
