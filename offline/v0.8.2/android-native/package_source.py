#!/usr/bin/env python3
"""Package the complete Cigario V0.8.2 Windows kit with verified source.zip.

Usage: python3 android-native/package_source.py /absolute/path/Cigario-kit.zip
All checksums detect accidental corruption, not a signed publisher identity.
"""
import hashlib
import json
import sys
import tempfile
import zipfile
from pathlib import Path

KIT = Path(__file__).resolve().parent
PROJECT = KIT / "PROJECT"
SKIP_DIRS = {".git", ".gradle", ".idea", "build", "node_modules", "APK-OUTPUT", "__pycache__"}
SKIP_FILES = {"local.properties", ".DS_Store", "source.zip", "source-manifest.json"}
SCRIPTS = (
    "BUILD-APP.cmd", "BUILD.ps1", "CONNECTED-TEST.cmd",
    "DEVICE-TEST-CHECKLIST.txt", "DIAGNOSTICS.cmd", "PREVIEW-TEST.cmd",
    "ASSET-QUALITY-GATE.cmd", "SDK-REQUIREMENTS.txt", "START-HERE.txt",
)
FILE_TIME = (2026, 11, 29, 0, 0, 0)


def digest_bytes(data):
    return hashlib.sha256(data).hexdigest()


def eligible_files():
    if not PROJECT.is_dir():
        raise RuntimeError("Missing PROJECT directory")
    result = []
    for path in sorted(PROJECT.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(PROJECT)
        if any(part in SKIP_DIRS for part in rel.parts) or path.name in SKIP_FILES:
            continue
        result.append((rel.as_posix(), path.read_bytes()))
    if not result:
        raise RuntimeError("No source files found")
    return result


def write_entry(archive, path, data):
    info = zipfile.ZipInfo(path, FILE_TIME)
    info.compress_type = zipfile.ZIP_DEFLATED
    info.external_attr = 0o644 << 16
    archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)


def package(destination):
    sources = eligible_files()
    with tempfile.TemporaryDirectory(prefix="cigario-package-") as temp:
        src_zip = Path(temp) / "source.zip"
        with zipfile.ZipFile(src_zip, "w") as inner:
            for name, data in sources:
                write_entry(inner, name, data)
        source_data = src_zip.read_bytes()
        manifest = {
            "format": "cigario.source.v082",
            "version": "0.8.2",
            "sourceZipSha256": digest_bytes(source_data),
            "files": [
                {"path": name, "sha256": digest_bytes(data)} for name, data in sources
            ],
        }
        manifest_data = (json.dumps(manifest, indent=2) + "\n").encode("utf-8")
        destination.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(destination, "w") as outer:
            write_entry(outer, "source.zip", source_data)
            write_entry(outer, "source-manifest.json", manifest_data)
            for name in SCRIPTS:
                file = KIT / name
                if not file.is_file():
                    raise RuntimeError("Required Windows kit file is missing: " + name)
                write_entry(outer, name, file.read_bytes())
            for name, data in sources:
                write_entry(outer, "PROJECT/" + name, data)
        # Verify the resulting outer archive and exact manifest contents before publishing.
        with zipfile.ZipFile(destination) as outer:
            if outer.testzip() is not None:
                raise RuntimeError("Package CRC verification failed")
            if digest_bytes(outer.read("source.zip")) != manifest["sourceZipSha256"]:
                raise RuntimeError("Source ZIP digest mismatch")
            for row in manifest["files"]:
                if digest_bytes(outer.read("PROJECT/" + row["path"])) != row["sha256"]:
                    raise RuntimeError("Unverified project source: " + row["path"])
        print(json.dumps({
            "status": "PASS",
            "destination": str(destination),
            "files": len(sources),
            "sourceZipSha256": manifest["sourceZipSha256"],
            "sizeBytes": destination.stat().st_size
        }, indent=2))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Pass the output ZIP path")
    package(Path(sys.argv[1]).resolve())
