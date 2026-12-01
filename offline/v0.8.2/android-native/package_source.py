#!/usr/bin/env python3
"""Create verified Cigario v0.8.6 Windows source build kit; no external dependencies."""
import hashlib
import json
import sys
import tempfile
import zipfile
from pathlib import Path

KIT = Path(__file__).resolve().parent
PROJECT = KIT / 'PROJECT'
SKIP_DIRS = {'.git', '.gradle', '.idea', 'build', 'node_modules', 'APK-OUTPUT', '__pycache__'}
SKIP_FILES = {'local.properties', '.DS_Store', 'source.zip', 'source-manifest.json'}
SCRIPTS = (
    'BUILD-APP.cmd', 'BUILD.ps1', 'CONNECTED-TEST.cmd', 'DEVICE-TEST-CHECKLIST.txt',
    'DIAGNOSTICS.cmd', 'PREVIEW-TEST.cmd', 'ASSET-QUALITY-GATE.cmd',
    'SDK-REQUIREMENTS.txt', 'START-HERE.txt'
)
FILE_TIME=(2026,11,30,0,0,0)


def digest_bytes(data):
    return hashlib.sha256(data).hexdigest()


def eligible_files():
    if not PROJECT.is_dir():
        raise RuntimeError('Missing PROJECT directory')
    result=[]
    for file in sorted(PROJECT.rglob('*')):
        if not file.is_file():
            continue
        relative=file.relative_to(PROJECT)
        if any(part in SKIP_DIRS for part in relative.parts) or file.name in SKIP_FILES:
            continue
        result.append((relative.as_posix(),file.read_bytes()))
    if not result:
        raise RuntimeError('No source files found')
    return result


def add(archive,name,data):
    info=zipfile.ZipInfo(name,FILE_TIME)
    info.compress_type=zipfile.ZIP_DEFLATED
    info.external_attr=0o644 << 16
    archive.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)


def package(destination):
    sources=eligible_files()
    with tempfile.TemporaryDirectory(prefix='cigario-v086-') as temp:
        source_zip=Path(temp)/'source.zip'
        with zipfile.ZipFile(source_zip,'w') as inner:
            for name,data in sources:
                add(inner,name,data)
        source_bytes=source_zip.read_bytes()
        manifest={
            'format':'cigario.source.v086',
            'version':'0.8.6',
            'sourceZipSha256':digest_bytes(source_bytes),
            'files':[{'path':name,'sha256':digest_bytes(data)} for name,data in sources],
        }
        manifest_bytes=(json.dumps(manifest,indent=2)+'\n').encode('utf-8')
        destination.parent.mkdir(parents=True,exist_ok=True)
        with zipfile.ZipFile(destination,'w') as outer:
            add(outer,'source.zip',source_bytes)
            add(outer,'source-manifest.json',manifest_bytes)
            for name in SCRIPTS:
                file=KIT/name
                if not file.is_file():
                    raise RuntimeError('Missing Windows build script '+name)
                add(outer,name,file.read_bytes())
            for name,data in sources:
                add(outer,'PROJECT/'+name,data)
        with zipfile.ZipFile(destination) as outer:
            if outer.testzip() is not None:
                raise RuntimeError('Outer ZIP CRC verification failed')
            if digest_bytes(outer.read('source.zip')) != manifest['sourceZipSha256']:
                raise RuntimeError('Source ZIP digest mismatch')
            for row in manifest['files']:
                if digest_bytes(outer.read('PROJECT/'+row['path']))!=row['sha256']:
                    raise RuntimeError('Package content differs from source: '+row['path'])
        return {'status':'PASS','destination':str(destination),'files':len(sources),
                'sourceZipSha256':manifest['sourceZipSha256'],'sizeBytes':destination.stat().st_size}


if __name__=='__main__':
    if len(sys.argv)!=2:
        raise SystemExit('Supply output Windows kit ZIP path')
    print(json.dumps(package(Path(sys.argv[1]).resolve()),indent=2))
