/* Cigario Grand Humidor: offline, versioned presentation only. No approved GLB yet.
 * Finish choices never mutate collection stock or provenance. Existing v1 vaults migrate.
 */
(function(root){
 'use strict';
 const KEY='cigario.grand-studio.v1', DEMO_KEY='cigario.grand-studio.demo.v085';
 let activeKey=KEY;
 const choices=Object.freeze({
  body:['earth','leather-black','marble-white','tobacco-brown'],
  wood:['oak','walnut','cedar','mahogany','cherry','ebony','teak','maple'],
  glass:['clear','low-iron','smoked'],
  hardware:['brushed-gold','aged-brass','graphite'],
  lighting:['atelier-warm','gallery-neutral','soft-amber'],
  layout:['classic','gallery','minimal'],
  cover:['photo','box','cigar'],
  wrapper:['claro','connecticut','colorado','habano','maduro','oscuro'],
  band:['classic','heritage','minimal']
 });
 const woods=Object.freeze([
  {id:'oak',name:'Heritage Oak',note:'Open cathedral grain',stain:'#98704c'},
  {id:'walnut',name:'American Walnut',note:'Rich organic figure',stain:'#72513a'},
  {id:'cedar',name:'Spanish Cedar',note:'Fine warm straight grain',stain:'#b57850'},
  {id:'mahogany',name:'Honduran Mahogany',note:'Ribboned deep red',stain:'#8b4232'},
  {id:'cherry',name:'Aged Cherry',note:'Fine amber figure',stain:'#a86242'},
  {id:'ebony',name:'Ebony Noir',note:'Dark fine striation',stain:'#312a29'},
  {id:'teak',name:'Golden Teak',note:'Golden long grain',stain:'#ab7946'},
  {id:'maple',name:'Birdseye Maple',note:'Light flecked grain',stain:'#d0a678'}
 ]);
 const stains=Object.freeze([
  {name:'Natural',hex:'#98704c'}, {name:'Honey',hex:'#bd874c'},
  {name:'Cognac',hex:'#96502e'}, {name:'Espresso',hex:'#482e23'},
  {name:'Blackened',hex:'#302b2a'}
 ]);
 const defaults=Object.freeze({
  version:2,body:'earth',wood:'oak',stain:'#98704c',grain:75,sheen:42,
  glass:'clear',hardware:'brushed-gold',lighting:'atelier-warm',layout:'classic',
  cover:'photo',wrapper:'maduro',band:'classic',humidors:{},photos:{}
 });
 const isObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const validHumidorId=id=>typeof id==='string'&&/^[a-z0-9-]{1,64}$/i.test(id);
 const validCigarId=validHumidorId;
 const validPhoto=v=>typeof v==='string'&&/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(v)&&v.length<=460000;
 const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
 const fields=Object.keys(choices).concat(['stain','grain','sheen']);
 function normalized(key,v){
  if(choices[key])return choices[key].includes(v)?v:null;
  if(key==='stain')return hex(v)?v.toLowerCase():null;
  if(key==='grain'||key==='sheen'){
   if(!(typeof v==='number'||typeof v==='string'&&/^\d{1,3}$/.test(v)))return null;
   const n=Number(v);return Number.isInteger(n)&&n>=0&&n<=100?n:null;
  }
  return null;
 }
 function sanitizeFinish(src,strict){
  const clean={};
  for(const field of fields){
   if(!Object.prototype.hasOwnProperty.call(src,field))continue;
   const value=normalized(field,src[field]);
   if(value===null){if(strict)throw Error('Invalid Grand Humidor setting: '+field);continue;}
   clean[field]=value;
  }
  return clean;
 }
 function sanitize(raw){
  const r=isObject(raw)?raw:{};
  const clean={...defaults,...sanitizeFinish(r,false),version:2,humidors:Object.create(null),photos:Object.create(null)};
  if(r.humidors!==undefined){
   if(!isObject(r.humidors)||Object.keys(r.humidors).length>100)throw Error('Invalid humidor finish collection');
   for(const [id,profile] of Object.entries(r.humidors)){
    if(!validHumidorId(id)||!isObject(profile))throw Error('Invalid humidor finish identifier');
    const settings=sanitizeFinish(profile,true);
    if(Object.keys(settings).length)clean.humidors[id]=settings;
   }
  }
  const photos=r.photos===undefined?{}:r.photos;
  if(!isObject(photos))throw Error('Invalid cigar covers');
  let total=0,count=0;
  for(const [id,v] of Object.entries(photos)){
   if(!validCigarId(id)||!validPhoto(v))throw Error('Invalid or unsupported cigar cover photo');
   total+=v.length;count++;
   if(total>2400000||count>16)throw Error('Too many cover photos for the local vault');
   clean.photos[id]=v;
  }
  return clean;
 }
 function load(){try{return sanitize(JSON.parse(root.localStorage.getItem(activeKey)||'null'));}catch(_){return sanitize(null);}}
 let current=load();
 function get(humidorId){
  const all=JSON.parse(JSON.stringify(current));
  if(!validHumidorId(humidorId))return all;
  return {...all,...(all.humidors[humidorId]||{})};
 }
 function persist(raw){const clean=sanitize(raw);root.localStorage.setItem(activeKey,JSON.stringify(clean));current=clean;return get();}
 function set(key,value,humidorId){
  const v=normalized(key,value);if(v===null)return false;
  if(humidorId!==undefined&&!validHumidorId(humidorId))return false;
  try{
   if(humidorId){
    const next=get();next.humidors[humidorId]={...(next.humidors[humidorId]||{}),[key]:v};
    persist(next);
   }else persist({...current,[key]:v});
   return true;
  }catch(_){return false;}
 }
 function selectWood(id,humidorId){
  const wood=woods.find(x=>x.id===id);
  if(!wood||humidorId!==undefined&&!validHumidorId(humidorId))return false;
  try{
   const next=get();
   if(humidorId)next.humidors[humidorId]={...(next.humidors[humidorId]||{}),wood:id,stain:wood.stain};
   else {next.wood=id;next.stain=wood.stain;}
   persist(next);return true;
  }catch(_){return false;}
 }
 function restore(raw){return persist(raw);}
 function reset(){return persist(defaults);}
 function resetHumidor(id){
  if(!validHumidorId(id))return false;
  try{const next=get();delete next.humidors[id];persist(next);return true;}catch(_){return false;}
 }
 const removeHumidor=resetHumidor;
 function setWorkspace(mode){if(!['personal','demo'].includes(mode))return false;activeKey=mode==='demo'?DEMO_KEY:KEY;current=load();return true;}
 function photo(cigarId){return validCigarId(cigarId)&&Object.prototype.hasOwnProperty.call(current.photos,cigarId)?current.photos[cigarId]:null;}
 async function addPhoto(cigarId,file){
  if(!validCigarId(cigarId))throw Error('Invalid cigar identifier');
  if(!(file instanceof Blob)||file.size<1||file.size>7*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP photo smaller than 7 MB');
  const url=URL.createObjectURL(file);
  try{
   const bitmap=typeof createImageBitmap==='function'
    ?await createImageBitmap(file,{imageOrientation:'from-image'})
    :await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('Could not decode photo'));image.src=url;});
   const scale=Math.min(1,580/Math.max(bitmap.width,bitmap.height));
   const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('Photo processor unavailable');
   ctx.fillStyle='#e8dfd0';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
   const data=canvas.toDataURL('image/webp',0.72);
   if(!validPhoto(data))throw Error('Image would exceed the portable cover-photo limit');
   const state=get();state.photos[cigarId]=data;persist(state);return data;
  }finally{URL.revokeObjectURL(url);}
 }
 function clearPhoto(cigarId){const s=get();delete s.photos[cigarId];return persist(s);}
 const definitions=Object.freeze([
  {id:'earth',name:'Oak & Forest',material:'Warm oak · green enamel · brass'},
  {id:'leather-black',name:'Obsidian Club',material:'Ebony lacquer · smoked glass · graphite'},
  {id:'marble-white',name:'Marble Gallery',material:'White marble · cream · brushed gold'},
  {id:'tobacco-brown',name:'Cognac Reserve',material:'Walnut · cognac leather · antique brass'}
 ]);
 root.CigarioGrandStudio=Object.freeze({get,set,selectWood,restore,reset,resetHumidor,removeHumidor,photo,addPhoto,clearPhoto,sanitize,choices,woods,stains,definitions,setWorkspace,key:KEY,assetGate:'unqualified'});
})(window);