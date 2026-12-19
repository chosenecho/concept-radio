"""Check the signed reader APK against the web build, including path separators."""
import sys
from pathlib import Path
from zipfile import ZipFile

apk, site = map(Path, sys.argv[1:])
files = [site / name for name in ("index.html", "listen.svg", "manifest.json")]
files.extend(path for path in (site / "assets").rglob("*") if path.is_file())
expected = {"assets/" + path.relative_to(site).as_posix(): path for path in files}
with ZipFile(apk) as archive:
    actual = [name for name in archive.namelist() if name.startswith("assets/") and not name.endswith("/")]
    if sorted(actual) != sorted(expected) or not any(name.endswith(".js") for name in actual):
        raise ValueError("Missing, duplicate or unexpected reader assets")
    for name, path in expected.items():
        if archive.read(name) != path.read_bytes():
            raise ValueError(f"Reader asset mismatch: {name}")
print(f"Checked {len(expected)} offline reader assets")
