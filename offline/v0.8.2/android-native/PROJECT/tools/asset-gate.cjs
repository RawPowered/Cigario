/* Cigario Grand Humidor GLB qualification, Node.js standard library only.
 * A PASS here is structural preflight only. Manual visual/device approval is mandatory.
 */
'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const MAX_BYTES=12*1024*1024, MAX_TRIANGLES=90000, MAX_DRAWS=65;
const requiredParts=['cabinet_body','door_left_pivot','door_right_pivot','glass_left','glass_right','shelf_top','shelf_middle','shelf_bottom','cigar_tray','box_lid','humidifier_control','cigar_body'];
function parseGlb(buffer){
 if(!Buffer.isBuffer(buffer)||buffer.length<20||buffer.toString('ascii',0,4)!=='glTF')throw Error('Not a GLB 2.0 file');
 if(buffer.readUInt32LE(4)!==2)throw Error('Only GLB 2.0 is supported');
 if(buffer.readUInt32LE(8)!==buffer.length)throw Error('GLB header length mismatch');
 let offset=12,doc=null,binaryChunks=0;
 while(offset<buffer.length){
  if(offset+8>buffer.length)throw Error('Truncated GLB chunk');
  const len=buffer.readUInt32LE(offset),type=buffer.readUInt32LE(offset+4);offset+=8;
  if(len%4!==0||offset+len>buffer.length)throw Error('Malformed GLB chunk length');
  if(type===0x4E4F534A){if(doc)throw Error('Duplicate GLB JSON chunk');const str=buffer.subarray(offset,offset+len).toString('utf8').replace(/\u0000+$/,'');doc=JSON.parse(str.trimEnd());}
  if(type===0x004E4942)binaryChunks++;
  offset+=len;
 }
 if(!doc||doc.asset?.version!=='2.0')throw Error('Missing valid glTF 2.0 JSON');
 return {doc,binaryChunks};
}
function qualify(buffer,provenance){
 const checks=[];const check=(id,ok,why)=>checks.push({id,passed:!!ok,note:why});
 let result;
 try{result=parseGlb(buffer);}catch(e){return {technicalPass:false,approvedForRelease:false,reason:e.message,checks:[{id:'file',passed:false,note:e.message}]};}
 const g=result.doc,nodes=g.nodes||[],meshes=g.meshes||[],materials=g.materials||[],accessors=g.accessors||[],images=g.images||[];
 const bytes=buffer.length;
 check('size',bytes<=MAX_BYTES,`GLB ${bytes} bytes; mobile cap ${MAX_BYTES}`);
 const nodeNames=new Set(nodes.map(n=>String(n.name||'').toLowerCase()));
 for(const part of requiredParts)check('node_'+part,nodeNames.has(part),`${part} must be a distinct, named scene node`);
 for(const pivot of ['door_left_pivot','door_right_pivot']){
  const node=nodes.find(n=>String(n.name||'').toLowerCase()===pivot);
  check('hinge_'+pivot,!!node&&Array.isArray(node.children)&&node.children.length>0,`${pivot} must parent an independently rotatable door`);
 }
 const triangles=meshes.reduce((sum,mesh)=>sum+(mesh.primitives||[]).reduce((n,p)=>{
  if(p.mode!==undefined&&p.mode!==4)return n;
  const accessor=accessors[p.indices??p.attributes?.POSITION];return n+Math.floor((accessor?.count||0)/3);
 },0),0),drawCalls=meshes.reduce((sum,m)=>sum+(m.primitives||[]).length,0);
 check('triangles',triangles>1000&&triangles<=MAX_TRIANGLES,`${triangles} triangles; expected 1,000–${MAX_TRIANGLES}`);
 check('draw_calls',drawCalls>4&&drawCalls<=MAX_DRAWS,`${drawCalls} unique primitives, <=${MAX_DRAWS} expected`);
 check('material_count',materials.length>=5&&materials.length<=28,`${materials.length} physically based material variants required`);
 check('texture_count',images.length>=3&&images.length<=20,`${images.length} embedded texture images required`);
 check('offline_integrity',(g.buffers||[]).every(b=>!b.uri)&&(g.images||[]).every(i=>!i.uri),`No external texture/buffer URL permitted: app runs fully offline`);
 const hasWoodNormal=materials.some(m=>/wood|oak|walnut/i.test(m.name||'')&&m.normalTexture);
 const gold=materials.some(m=>/gold|brass|bronze/i.test(m.name||'')&&(m.pbrMetallicRoughness?.metallicFactor??0)>=0.65);
 const glass=materials.some(m=>/glass/i.test(m.name||'')&&((m.extensions?.KHR_materials_transmission?.transmissionFactor??0)>0.55||m.alphaMode==='BLEND'));
 check('wood_pbr',hasWoodNormal,'Wood materials require normal detail, not flat painted color');
 check('metal_pbr',gold,'Gold/brass material must be physically metallic');
 check('glass_pbr',glass,'Glass must be translucent, not opaque pseudo-glass');
 const p=provenance||{};
 check('license',p.license==='CC0-1.0'||p.license==='CC-BY-4.0','Record commercial redistributable CC0 or CC-BY license');
 check('origin',typeof p.sourceUrl==='string'&&/^https:\/\//.test(p.sourceUrl)&&typeof p.author==='string'&&p.author.length>2,'Asset creator and original source URL required');
 const hash=crypto.createHash('sha256').update(buffer).digest('hex');
 check('checksum',p.sha256===hash,'Asset lockfile must pin exact downloaded bytes');
 const fail=checks.filter(c=>!c.passed);
 return {technicalPass:fail.length===0,approvedForRelease:false,visualReviewRequired:true,deviceReviewRequired:true,triangleCount:triangles,drawCalls,meshCount:meshes.length,materialCount:materials.length,embeddedImages:images.length,sha256:hash,checks,failures:fail.map(c=>c.id)};
}
function main(argv){
 if(argv.includes('--self-test')){
  const bad=qualify(Buffer.from('wrong'),null);
  if(bad.technicalPass||bad.approvedForRelease||bad.checks[0].passed)throw Error('Invalid fixture should fail');
  const doc=JSON.stringify({asset:{version:'2.0'},nodes:[],materials:[],meshes:[]});
  const json=Buffer.from(doc.padEnd(Math.ceil(doc.length/4)*4,' '));const b=Buffer.alloc(20+json.length);
  b.write('glTF',0,'ascii');b.writeUInt32LE(2,4);b.writeUInt32LE(b.length,8);b.writeUInt32LE(json.length,12);b.writeUInt32LE(0x4e4f534a,16);json.copy(b,20);
  const a=qualify(b,{});if(a.technicalPass||a.approvedForRelease||a.checks.filter(x=>!x.passed).length<10)throw Error('Incomplete cabinet should fail');
  console.log('PASS: malformed GLB and unrigged cabinet are rejected; no file can auto-qualify visuals');return 0;
 }
 const pathArg=argv.find(x=>x.toLowerCase().endsWith('.glb'));
 if(!pathArg){console.error('Usage: node tools/asset-gate.cjs path/to/grand-humidor.glb [provenance.json]');return 2;}
 const manifest=argv.find(x=>x.endsWith('.json'));
 let data={};if(manifest)data=JSON.parse(fs.readFileSync(manifest,'utf8'));
 const result=qualify(fs.readFileSync(pathArg),data);
 const reportPath=path.resolve('GRAND-HUMIDOR-QUALITY-REPORT.json');fs.writeFileSync(reportPath,JSON.stringify({date:new Date().toISOString(),input:pathArg,...result},null,2));
 console.log(JSON.stringify({technicalPass:result.technicalPass,releaseApproved:false,model:pathArg,failures:result.failures||[],report:reportPath},null,2));
 if(result.technicalPass)console.log('STRUCTURAL PASS ONLY. Separate real-device visual QA and sign-off are REQUIRED.');
 return result.technicalPass?0:1;
}
if(require.main===module){try{process.exitCode=main(process.argv.slice(2))}catch(e){console.error('FAIL:',e.message);process.exitCode=1;}}
module.exports={parseGlb,qualify,requiredParts};
