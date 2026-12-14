"""Package the built extension for Firefox without changing the Chrome files."""
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
output = root / "Mandarin-Firefox-unsigned.xpi"
manifest = json.loads((dist / "manifest.json").read_text(encoding="utf-8"))
manifest.pop("minimum_chrome_version", None)
manifest["browser_specific_settings"] = {
    "gecko": {
        "id": "tensai-typemaster-mandarin@gnadri",
        "data_collection_permissions": {"required": ["none"]},
    }
}

with ZipFile(output, "w") as archive:
    for file in sorted(dist.rglob("*")):
        if file.is_file():
            name = file.relative_to(dist).as_posix()
            data = json.dumps(manifest, indent=2).encode() if name == "manifest.json" else file.read_bytes()
            archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)

with ZipFile(output) as archive:
    if archive.testzip() or json.loads(archive.read("manifest.json")) != manifest:
        raise ValueError("Firefox package integrity check failed")
print(f"Created {output.name} v{manifest['version']}")
