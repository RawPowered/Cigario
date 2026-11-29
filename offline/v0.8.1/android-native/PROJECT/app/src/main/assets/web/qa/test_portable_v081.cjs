'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto,randomUUID}=require('node:crypto');
const src=fs.readFileSync(require('node:path').resolve(__dirname,'../experience/portable-vault.js'),'utf8');
const store=new Map,context={TextEncoder,TextDecoder,crypto:webcrypto,atob,btoa,Blob,URL,setTimeout,
 localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},window:{},globalThis:null,
 document:{body:{appendChild(){}},createElement(){return {click(){},remove(){}}}}};
context.window.crypto=webcrypto;context.window.localStorage=context.localStorage;context.globalThis=context;
vm.createContext(context);vm.runInContext(src,context);
(async()=>{
 const vault=context.window.CigarioVault,inventory={version:3,humidors:[{id:'hum-1',name:'Home',notes:''}],lots:[{id:'lot-1',cigarId:'san-marco',qty:12,humidorId:'hum-1',price:24000}],events:[{id:'ev-1',lotId:'lot-1',kind:'Acquired',delta:12,date:'2026-11-29'}],reviews:[{id:'rv-1',lotId:'lot-1',cigarId:'san-marco',rating:4,text:'Chocolate',date:'2026-11-29'}]};
 const info={collection:inventory,theme:'marble-white',display:{threeD:false,textSize:120},integration:{idMap:{a:'b'},revision:4}};
 const plaintext=await vault.create(info,'');const obj=JSON.parse(plaintext);assert.equal(obj.format,'cigario.portable.v1');assert.equal(obj.protected,false);assert.equal((await vault.parse(plaintext,'')).collection.lots[0].id,'lot-1');
 assert.equal((await vault.parse(plaintext,'')).display.threeD,false);assert.equal((await vault.parse(plaintext,'')).theme,'marble-white');
 obj.payload.collection.lots[0].qty=200;
 await assert.rejects(()=>vault.parse(JSON.stringify(obj)),/integrity/);
 await assert.rejects(()=>vault.create(info,'short'),/10 characters/);
 const enc=await vault.create(info,'three-word-secret-2026');const encDoc=JSON.parse(enc);
 assert.equal(encDoc.protected,true);assert.ok(!enc.includes('Chocolate'));assert.ok(!enc.includes('san-marco'));assert.equal((await vault.parse(enc,'three-word-secret-2026')).collection.events.length,1);
 await assert.rejects(()=>vault.parse(enc,'incorrect-password'),/passphrase|corrupted/);
 await assert.rejects(()=>vault.parse(enc,''),/passphrase/);
 await assert.rejects(()=>vault.parse(JSON.stringify({format:'cigario.portable.v5',protected:false})),/Unsupported/);
 const initialId=vault.installationId();assert.equal(vault.installationId(),initialId);assert.match(initialId,/^[0-9a-f-]{36}$/i);
 assert.equal(store.size,1); // no inventory/meta writes during archive generation
 console.log(JSON.stringify({status:'PASS',assertions:15,files:['plain','PBKDF2/AES-GCM'],roundtrip:true,tamperRejected:true,wrongPasswordRejected:true,installationIdStable:true,unintendedWrites:0},null,2));
})().catch(e=>{console.error(e);process.exit(1)});
