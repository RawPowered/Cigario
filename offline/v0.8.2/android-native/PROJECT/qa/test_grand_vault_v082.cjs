'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const crypto=require('node:crypto').webcrypto,records=new Map();
const ls={getItem:k=>records.get(k)||null,setItem:(k,v)=>records.set(k,String(v))};
const root={crypto,localStorage:ls,TextEncoder,TextDecoder,Buffer,setTimeout,URL,Blob,
 btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary')};
root.window=root;root.globalThis=root;
const dir=path.resolve(__dirname,'../app/src/main/assets/web/experience');
vm.runInNewContext(fs.readFileSync(path.join(dir,'grand-studio.js'),'utf8'),root);
vm.runInNewContext(fs.readFileSync(path.join(dir,'portable-vault.js'),'utf8'),root);
const photo='data:image/webp;base64,'+Buffer.from('test-cover-byte-stream').toString('base64');
const presentation=root.CigarioGrandStudio.restore({body:'marble-white',glass:'low-iron',lighting:'gallery-neutral',cover:'photo',photos:{'san-marco':photo}});
const collection={version:3,humidors:[{id:'hum-main',name:'Main Humidor'}],lots:[],events:[],reviews:[]};
(async()=>{
 const plain=await root.CigarioVault.create({collection,integration:null,theme:'earth',display:{textSize:110},presentation});
 const a=await root.CigarioVault.parse(plain);
 assert.equal(a.presentation.body,'marble-white');assert.equal(a.presentation.photos['san-marco'],photo);assert.equal(a.collection.humidors.length,1);
 const password='a-secure-private-passphrase';
 const encrypted=await root.CigarioVault.create({collection,theme:'earth',presentation},password);
 assert.equal(JSON.parse(encrypted).protected,true);
 const b=await root.CigarioVault.parse(encrypted,password);
 assert.equal(b.presentation.glass,'low-iron');assert.equal(b.presentation.photos['san-marco'],photo);
 await assert.rejects(root.CigarioVault.parse(encrypted,'incorrect-passphrase'));
 const legacy=await root.CigarioVault.create({collection,theme:'earth',display:{textSize:100}});
 const c=await root.CigarioVault.parse(legacy);assert.equal(c.presentation,null);
 console.log(JSON.stringify({status:'PASS',assertions:8,encrypted:true,legacyCompatible:true,coverIncluded:true,networkCalls:0}));
})().catch(e=>{console.error(e);process.exitCode=1});
