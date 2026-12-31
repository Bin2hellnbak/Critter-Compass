"""Check the update manifest against the release binary, its Android ID, and version."""
from pathlib import Path
from xml.etree import ElementTree
import json, hashlib, sys, re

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
if len(sys.argv) == 2:
    badging = Path(sys.argv[1]).read_text(encoding="utf-8")
    assert f"name='app.crittercompass' versionCode='{code}' versionName='{name}'" in badging
    assert "android.permission.REQUEST_INSTALL_PACKAGES" in badging
print(f"Verified {name} ({code}), {len(apk)} bytes")
