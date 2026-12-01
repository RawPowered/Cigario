#!/usr/bin/env python3
"""Create verified Cigario 0.8.8 Windows source kit without external dependencies."""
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
    'SDK-REQUIREMENTS.txt', 'START-HERE.txt', 'RELEASE-NOTES.txt'
)
FILE_TIME = (2026, 11, 30, 0, 0, 0)


def sha(data): return hashlib.sha256(data).hexdigest()


def entry(z, name, data):
    info=zipfile.ZipInfo(name,FILE_TIME)
    info.compress_type=zipfile.ZIP_DEFLATED
    info.external_attr=0o644 << 16
    z.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)


def sources():
    files=[]
    for f in sorted(PROJECT.rglob('*')):
        if not f.is_file():continue
        rel=f.relative_to(PROJECT)
        if any(part in SKIP_DIRS for part in rel.parts) or f.name in SKIP_FILES:continue
        files.append((rel.as_posix(),f.read_bytes()))
    if not files:raise RuntimeError('No source files in PROJECT')
    return files


def package(output):
    files=sources()
    with tempfile.TemporaryDirectory(prefix='cigario-v088-') as t:
        src=Path(t)/'source.zip'
        with zipfile.ZipFile(src,'w') as z:
            for path,data in files: entry(z,path,data)
        source_bytes=src.read_bytes()
        manifest={'format':'cigario.source.v088','version':'0.8.8',
                  'sourceZipSha256':sha(source_bytes),
                  'files':[{'path':path,'sha256':sha(data)} for path,data in files]}
        m=(json.dumps(manifest,indent=2)+'\n').encode('utf8')
        output.parent.mkdir(parents=True,exist_ok=True)
        with zipfile.ZipFile(output,'w') as z:
            entry(z,'source.zip',source_bytes)
            entry(z,'source-manifest.json',m)
            for script in SCRIPTS:
                f=KIT/script
                if not f.exists():raise RuntimeError('Missing '+script)
                entry(z,script,f.read_bytes())
            for path,data in files:entry(z,'PROJECT/'+path,data)
        with zipfile.ZipFile(output) as z:
            if z.testzip():raise RuntimeError('CRC verification failed')
            assert sha(z.read('source.zip'))==manifest['sourceZipSha256']
            assert len(manifest['files'])==len(files)
            for f in manifest['files']:
                if sha(z.read('PROJECT/'+f['path']))!=f['sha256']:
                    raise RuntimeError('Mismatched PROJECT/'+f['path'])
        result={'status':'PASS','files':len(files),'bytes':output.stat().st_size,
                'sourceZipSha256':manifest['sourceZipSha256'],'path':str(output)}
        print(json.dumps(result,indent=2));return result

if __name__=='__main__':
    if len(sys.argv)!=2: raise SystemExit('Usage: package_source.py output.zip')
    package(Path(sys.argv[1]).resolve())
