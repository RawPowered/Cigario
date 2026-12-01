#!/usr/bin/env python3
"""Offline Cigario Windows source kit; deterministic per-file SHA256, embedded source.zip."""
import hashlib,json,sys,zipfile
from pathlib import Path
from io import BytesIO
KIT=Path(__file__).resolve().parent
PROJECT=KIT/'PROJECT'
IGNORE={'build','.gradle','.git','.idea','node_modules','__pycache__','APK-OUTPUT'}
TOP=['ASSET-QUALITY-GATE.cmd','BUILD-APP.cmd','BUILD.ps1','CONNECTED-TEST.cmd','DEVICE-TEST-CHECKLIST.txt','DIAGNOSTICS.cmd','PREVIEW-TEST.cmd','SDK-REQUIREMENTS.txt','START-HERE.txt','RELEASE-NOTES.txt']
ZTIME=(2026,11,30,0,0,0)
def sha(data):return hashlib.sha256(data).hexdigest()
def put(zipf,name,data):
 z=zipfile.ZipInfo(name,date_time=ZTIME);z.compress_type=zipfile.ZIP_DEFLATED;z.external_attr=(0o644<<16);zipf.writestr(z,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
def main(dst):
 sources={p.relative_to(PROJECT).as_posix():p.read_bytes() for p in sorted(PROJECT.rglob('*')) if p.is_file() and not any(part in IGNORE for part in p.relative_to(PROJECT).parts) and p.name not in {'local.properties','.DS_Store'}}
 assert len(sources)>95
 with BytesIO() as memory:
  with zipfile.ZipFile(memory,'w') as z:
   for n,b in sources.items():put(z,n,b)
  source_zip=memory.getvalue()
 manifest={'format':'cigario.source.v087','version':'0.8.7','sourceZipSha256':sha(source_zip),'files':[{'path':n,'sha256':sha(b)} for n,b in sources.items()]}
 with zipfile.ZipFile(dst,'w') as outer:
  put(outer,'source.zip',source_zip)
  put(outer,'source-manifest.json',(json.dumps(manifest,indent=2)+'\n').encode())
  for name in TOP: put(outer,name,(KIT/name).read_bytes())
  for n,b in sources.items():put(outer,'PROJECT/'+n,b)
 with zipfile.ZipFile(dst) as out:
  assert out.testzip() is None
  assert sha(out.read('source.zip'))==manifest['sourceZipSha256']
  for entry in manifest['files']:
   assert sha(out.read('PROJECT/'+entry['path']))==entry['sha256']
 print(json.dumps({'status':'PASS','source_files':len(sources),'sourceSha256':manifest['sourceZipSha256'],'zip':str(dst),'size':dst.stat().st_size},indent=2))
if __name__=='__main__':main(Path(sys.argv[1]))