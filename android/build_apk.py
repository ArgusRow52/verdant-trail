
"""Build the offline Verdant Trail demo APK using an installed Android SDK and JDK."""
import argparse
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
ANDROID = ROOT / "android"
IS_WINDOWS = os.name == "nt"

def first_directory(*options):
    for raw in options:
        if raw and (path := Path(raw)).is_dir():
            return path
    raise SystemExit("Android SDK not found. Pass --sdk or set ANDROID_HOME.")

def tool(name):
    binary = name + (".exe" if IS_WINDOWS else "")
    jdk = os.environ.get("JAVA_HOME")
    if jdk and (path := Path(jdk) / "bin" / binary).is_file():
        return path
    if raw := shutil.which(binary):
        return Path(raw)
    raise SystemExit(f"{name} not found. Set JAVA_HOME to a JDK.")

def sdk_tool(folder, name):
    binary = folder / (name + (".exe" if IS_WINDOWS else ""))
    if not binary.is_file():
        raise SystemExit(f"SDK build tool missing: {name}")
    return binary

def run(*args):
    subprocess.run([str(arg) for arg in args], check=True)

def asset_list():
    index = ROOT / "index.html"
    local_refs = set(re.findall(r'(?:src|href)="([^"?#]+)"', index.read_text(encoding="utf-8")))
    local_refs = {ref for ref in local_refs if ":" not in ref and not ref.startswith("#")}
    refs = {ROOT / ref for ref in local_refs}
    refs.update((ROOT / "sprites").rglob("*.png"))
    refs.update(ROOT / "audio" / name for name in ("void-core.mp3", "prim-dark.mp3", "flame keeper.mp3", "flame core.mp3"))
    refs.add(index)
    for ref in sorted(refs):
        if not ref.is_file() or not ref.resolve().is_relative_to(ROOT):
            raise SystemExit(f"Missing or unsafe game asset: {ref}")
        yield ref

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--sdk", type=Path)
    ap.add_argument("--output", type=Path, default=ROOT / "dist" / "Verdant-Trail-Demo.apk")
    ap.add_argument("--keystore", type=Path, default=Path.home() / ".android" / "verdant-trail-demo.keystore")
    args = ap.parse_args()
    sdk = first_directory(args.sdk, os.environ.get("ANDROID_HOME"), os.environ.get("ANDROID_SDK_ROOT"),
        Path.home() / "AppData/Local/Android/Sdk", Path.home() / "Android/Sdk")
    versions = sorted((d for d in (sdk / "build-tools").iterdir()
                       if d.is_dir() and re.fullmatch(r"\d+\.\d+\.\d+", d.name)),
                      key=lambda d: tuple(map(int, d.name.split("."))), reverse=True)
    if not versions:
        raise SystemExit("Install Android SDK Build-Tools first.")
    tools = versions[0]
    platforms = sorted((d for d in (sdk / "platforms").glob("android-*")
                        if (d / "android.jar").is_file() and d.name[8:].isdigit()),
                       key=lambda d: int(d.name[8:]), reverse=True)
    if not platforms or int(platforms[0].name[8:]) < 34:
        raise SystemExit("Install Android SDK Platform 34 or newer.")
    platform = platforms[0] / "android.jar"
    java, javac, keytool = tool("java"), tool("javac"), tool("keytool")
    aapt2, zipalign = sdk_tool(tools, "aapt2"), sdk_tool(tools, "zipalign")
    compile_jar, sign_jar = tools / "lib/d8.jar", tools / "lib/apksigner.jar"
    alias = "verdant-demo"
    # This is a local demo signing key, not a production or Play Store identity.
    # Keep the key outside the repository to support updating the same installation.
    password = os.environ.get("VERDANT_APK_STOREPASS", "android")
    envpass = os.environ.copy()
    envpass["VERDANT_APK_STOREPASS"] = password
    keystore = args.keystore.expanduser().resolve()
    keystore.parent.mkdir(parents=True, exist_ok=True)
    if not keystore.exists():
        subprocess.run([str(keytool), "-genkeypair", "-keystore", str(keystore), "-alias", alias,
            "-storetype", "PKCS12", "-storepass:env", "VERDANT_APK_STOREPASS", "-keyalg", "RSA",
            "-keysize", "2048", "-validity", "10000", "-dname", "CN=Verdant Trail Demo", "-noprompt"],
            env=envpass, check=True)
    with tempfile.TemporaryDirectory(prefix="verdant-apk-") as temporary:
        work = Path(temporary)
        resources, base = work / "resources.zip", work / "base.apk"
        classes, dex = work / "classes", work / "dex"
        classes.mkdir()
        dex.mkdir()
        run(aapt2, "compile", "--dir", ANDROID / "res", "-o", resources)
        run(aapt2, "link", "-o", base, "-I", platform, "--manifest", ANDROID / "AndroidManifest.xml", resources)
        run(javac, "--release", "8", "-encoding", "UTF-8", "-classpath", platform, "-d", classes,
            *sorted((ANDROID / "src").rglob("*.java")))
        run(java, "-cp", compile_jar, "com.android.tools.r8.D8", "--min-api", "24", "--lib", platform,
            "--output", dex, *sorted(classes.rglob("*.class")))
        unsigned, aligned, signed = work / "unsigned.apk", work / "aligned.apk", work / "signed.apk"
        with ZipFile(base) as source, ZipFile(unsigned, "w") as package:
            for part in source.infolist():
                package.writestr(part, source.read(part.filename))
            package.write(dex / "classes.dex", "classes.dex", ZIP_DEFLATED)
            for asset in asset_list():
                entry = "assets/game/" + asset.relative_to(ROOT).as_posix()
                # WebView range requests use AssetFileDescriptor on stored MP3 bytes.
                encoding = ZIP_STORED if asset.suffix.lower() in (".mp3", ".png") else ZIP_DEFLATED
                package.write(asset, entry, encoding)
        run(zipalign, "-f", "4", unsigned, aligned)
        subprocess.run([str(java), "-jar", str(sign_jar), "sign", "--ks", str(keystore), "--ks-key-alias", alias,
            "--ks-pass", "env:VERDANT_APK_STOREPASS", "--out", str(signed), str(aligned)],
            env=envpass, check=True)
        run(java, "-jar", sign_jar, "verify", "--verbose", signed)
        run(zipalign, "-c", "4", signed)
        output = args.output.expanduser().resolve()
        output.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(signed, output)
    print(f"APK: {output} ({output.stat().st_size:,} bytes)")

if __name__ == "__main__":
    main()
