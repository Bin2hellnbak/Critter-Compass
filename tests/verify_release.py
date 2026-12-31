"""Check the update manifest against the release binary, its Android ID, and version."""
from pathlib import Path
from xml.etree import ElementTree
import json, hashlib, sys, re, zipfile

apk = Path("release/CritterCompass.apk").read_bytes()
manifest = Path("release/update.json").read_bytes()
assert len(manifest) <= 8192
meta = json.loads(manifest.decode("utf-8"))
xml = ElementTree.parse("AndroidManifest.xml").getroot()
key = "{http://schemas.android.com/apk/res/android}"
code = int(xml.attrib[key + "versionCode"])
name = xml.attrib[key + "versionName"]
assert xml.attrib["package"] == "app.crittercompass"
assert re.fullmatch(r"[0-9]+[.][0-9]+([.][0-9]+)?", name)
assert meta["code"] == code and meta["tag"] == "v" + name
assert meta["sha"] == hashlib.sha256(apk).hexdigest()
assert meta["size"] == len(apk) and len(apk) <= 16777216
assert meta["notes"] == Path("NOTES.md").read_text(encoding="utf-8").strip()
with zipfile.ZipFile("release/CritterCompass.apk") as archive:
    for asset in Path("assets").iterdir():
        if not asset.is_file():
            continue
        original = asset.read_bytes()
        packaged = archive.read(asset.as_posix())
        if asset.suffix in (".js", ".html", ".css"):
            original = original.replace(b"\r\n", b"\n")
            packaged = packaged.replace(b"\r\n", b"\n")
        assert packaged == original, f"Asset changed after packaging: {asset}"
if len(sys.argv) == 2:
    badging = Path(sys.argv[1]).read_text(encoding="utf-8")
    assert f"name='app.crittercompass' versionCode='{code}' versionName='{name}'" in badging
    assert "android.permission.REQUEST_INSTALL_PACKAGES" in badging
print(f"Verified {name} ({code}), {len(apk)} bytes")
