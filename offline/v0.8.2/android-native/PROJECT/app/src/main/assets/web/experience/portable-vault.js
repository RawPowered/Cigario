/* Cigario portable installation vault v1: offline, explicit user export/import only.
 * Optional PBKDF2 + AES-GCM encryption uses only browser WebCrypto; no credentials are stored.
 */
(function(){
 'use strict';
 const FORMAT='cigario.portable.v1', MAX_BYTES=8*1024*1024, IDKEY='cigario-installation-id';
 const enc=new TextEncoder(), dec=new TextDecoder();
 const b64=buf=>{const bytes=new Uint8Array(buf);let out='';for(let i=0;i<bytes.length;i+=16384)out+=String.fromCharCode(...bytes.slice(i,i+16384));return btoa(out);};
 const unb64=s=>{if(typeof s!=='string'||s.length>MAX_BYTES*2)throw Error('Invalid archive data');const raw=atob(s);return Uint8Array.from(raw,c=>c.charCodeAt(0));};
 function installationId(){let value='';try{value=localStorage.getItem(IDKEY)||'';}catch(_){ }if(!/^[a-f0-9-]{36}$/i.test(value)){value=(typeof crypto.randomUUID==='function'?crypto.randomUUID():[...crypto.getRandomValues(new Uint8Array(16))].map((v,i)=>([4,6,8,10].includes(i)?'-':'')+v.toString(16).padStart(2,'0')).join(''));try{localStorage.setItem(IDKEY,value);}catch(_){}}return value;}
 async function digest(src){const hash=await crypto.subtle.digest('SHA-256',enc.encode(src));return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');}
 async function keyFor(pass,salt){const raw=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:210000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
 function validateEnvelope(envelope){if(!envelope||envelope.format!==FORMAT||typeof envelope.protected!=='boolean')throw Error('Unsupported Cigario file');if(!globalThis.crypto?.subtle)throw Error('Secure encryption service unavailable on this device');}
 async function create({collection,integration,theme,display,presentation},password=''){
  if(!globalThis.crypto?.subtle)throw Error('Secure archive service unavailable on this device');
  if(password&&password.length<10)throw Error('Choose a backup passphrase of at least 10 characters');
  const payload={format:FORMAT,archiveVersion:1,exportedAt:new Date().toISOString(),sourceInstallationId:installationId(),collection,integration:integration||null,theme:theme||'earth',display:display||null,presentation:presentation||null};
  const raw=JSON.stringify(payload);if(enc.encode(raw).length>MAX_BYTES)throw Error('Collection exceeds the 8 MB portable file limit');
  const checksum=await digest(raw);
  let envelope;
  if(password){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await keyFor(password,salt);const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(raw));envelope={format:FORMAT,protected:true,method:'PBKDF2-SHA256-210000/AES-256-GCM',salt:b64(salt),iv:b64(iv),content:b64(cipher)};}
  else envelope={format:FORMAT,protected:false,sha256:checksum,payload};
  const text=JSON.stringify(envelope);if(enc.encode(text).length>MAX_BYTES)throw Error('Portable file exceeds 8 MB');return text;
 }
 async function parse(text,password=''){
  if(typeof text!=='string'||enc.encode(text).length>MAX_BYTES)throw Error('Invalid or oversized file (8 MB maximum)');
  const envelope=JSON.parse(text);validateEnvelope(envelope);let raw;
  if(envelope.protected){if(!password)throw Error('Enter the passphrase for this protected backup');if(!envelope.salt||!envelope.iv||!envelope.content)throw Error('Incomplete protected backup');
   const salt=unb64(envelope.salt),iv=unb64(envelope.iv),data=unb64(envelope.content);
   if(salt.length!==16||iv.length!==12)throw Error('Invalid archive encryption parameters');
   try{const key=await keyFor(password,salt);raw=dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},key,data));}catch(_){throw Error('Incorrect passphrase or corrupted protected archive');}
  }else{raw=JSON.stringify(envelope.payload);if(!/^[a-f0-9]{64}$/.test(envelope.sha256||'')||(await digest(raw))!==envelope.sha256)throw Error('Archive integrity check failed');}
  const payload=JSON.parse(raw);if(payload?.format!==FORMAT||!payload.collection||typeof payload.collection!=='object')throw Error('Invalid collection contents');return payload;
 }
 function save(text,fileName){
  if(typeof window.CigarioHost?.savePortableFile==='function'){window.CigarioHost.savePortableFile(fileName,text);return 'native';}
  const blob=new Blob([text],{type:fileName.endsWith('.csv')?'text/csv':'application/vnd.cigario+json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=fileName;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3500);return 'browser';
 }
 window.CigarioVault=Object.freeze({create,parse,save,installationId,format:FORMAT});
})();
