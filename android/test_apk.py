"""Verify the signed APK contains exactly the expected project assets."""
import argparse
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile
from build_apk import ROOT, asset_list

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk", type=Path, nargs="?", default=ROOT / "dist" / "Verdant-Trail-Demo.apk")
    args = parser.parse_args()
    with ZipFile(args.apk) as apk:
        assert apk.testzip() is None, "APK archive CRC check failed"
        names = set(apk.namelist())
        assert {"classes.dex", "resources.arsc", "AndroidManifest.xml"} <= names
        expected = {"assets/game/" + f.relative_to(ROOT).as_posix(): f for f in asset_list()}
        assert {name for name in names if name.startswith("assets/")} == expected.keys()
        for name, original in expected.items():
            assert apk.read(name) == original.read_bytes(), f"APK contains stale asset: {name}"
            if name.endswith(".mp3"):
                assert apk.getinfo(name).compress_type == ZIP_STORED, f"Not seekable: {name}"
        assert len([name for name in expected if name.endswith(".png")]) == 714
        assert len([name for name in expected if name.endswith(".mp3")]) == 4
        assert b"Thanks for playing the demo!" in apk.read("assets/game/index.html")
        assert b"region!=='sanctuary'" in apk.read("assets/game/v15-castle.js")
    print(f"PASS APK archive: {len(expected)} current offline assets, four seekable MP3s and Mewtwo ending.")

if __name__ == "__main__":
    main()
