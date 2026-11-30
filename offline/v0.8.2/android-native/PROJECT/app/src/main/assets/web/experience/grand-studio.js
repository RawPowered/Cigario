/* Cigario Grand Humidor v0.8.2: OFFLINE presentation intent, NOT a shipped 3D mesh.
 * This model intentionally stores preferences apart from stock/inventory.
 * A future approved GLB renderer must consume this versioned contract only after qualification.
 */
(function(root){
 'use strict';
 const KEY='cigario.grand-studio.v1';
 const FINISHES=['earth','leather-black','marble-white','tobacco-brown'];
 const choices=Object.freeze({
  body:FINISHES, glass:['clear','low-iron','smoked'],
  hardware:['brushed-gold','aged-brass','graphite'],
  lighting:['atelier-warm','gallery-neutral','soft-amber'],
  layout:['classic','gallery','minimal'],
  cover:['photo','box','cigar'],
  wrapper:['claro','connecticut','colorado','habano','maduro','oscuro'],
  band:['classic','heritage','minimal']
 });
 const defaults=Object.freeze({version:1,body:'earth',glass:'clear',hardware:'brushed-gold',lighting:'atelier-warm',layout:'classic',cover:'photo',wrapper:'maduro',band:'classic',photos:{}});
 const validCigarId=id=>typeof id==='string'&&/^[a-z0-9-]{1,64}$/i.test(id);
 const validPhoto=v=>typeof v==='string'&&/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(v)&&v.length<=460000;
 function sanitize(raw){
  const r=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  const clean={...defaults};
  for(const [field,allowed] of Object.entries(choices))clean[field]=allowed.includes(r[field])?r[field]:defaults[field];
  const photos=r.photos&&typeof r.photos==='object'&&!Array.isArray(r.photos)?r.photos:{};
  clean.photos={};let total=0;
  for(const [id,v] of Object.entries(photos)){
   if(!validCigarId(id)||!validPhoto(v))throw new Error('Invalid or unsupported cigar cover photo');
   total+=v.length;if(total>2400000||Object.keys(clean.photos).length>=16)throw new Error('Too many cover photos for the local vault');
   clean.photos[id]=v;
  }
  return clean;
 }
 function load(){try{return sanitize(JSON.parse(root.localStorage.getItem(KEY)||'null'));}catch(_){return sanitize(null);}}
 let current=load();
 function persist(next){const safe=sanitize(next);root.localStorage.setItem(KEY,JSON.stringify(safe));current=safe;return get();}
 function get(){return JSON.parse(JSON.stringify(current));}
 function set(key,value){if(!Object.prototype.hasOwnProperty.call(choices,key)||!choices[key].includes(value))return false;
  try{persist({...current,[key]:value});return true;}catch(_){return false;}
 }
 function restore(raw){return persist(raw);}
 function reset(){return persist(defaults);}
 function photo(cigarId){return validCigarId(cigarId)?(current.photos[cigarId]||null):null;}
 async function addPhoto(cigarId,file){
  if(!validCigarId(cigarId))throw Error('Invalid cigar identifier');
  if(!(file instanceof Blob)||file.size<1||file.size>7*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP photo smaller than 7 MB');
  const url=URL.createObjectURL(file);
  try{
   const bitmap=typeof createImageBitmap==='function'
    ?await createImageBitmap(file,{imageOrientation:'from-image'})
    :await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('Could not decode photo'));image.src=url;});
   const scale=Math.min(1,580/Math.max(bitmap.width,bitmap.height));
   const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
   const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('Photo processor unavailable');
   ctx.fillStyle='#e8dfd0';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
   const data=canvas.toDataURL('image/webp',0.72);
   if(!validPhoto(data))throw Error('Image would exceed the portable cover-photo limit');
   const state=get();state.photos[cigarId]=data;persist(state);
   return data;
  }finally{URL.revokeObjectURL(url);}
 }
 function clearPhoto(cigarId){const s=get();delete s.photos[cigarId];return persist(s);}
 const definitions=Object.freeze([
  {id:'earth',name:'Oak & Forest',material:'Warm oak · green enamel · brass'},
  {id:'leather-black',name:'Obsidian Club',material:'Ebony lacquer · smoked glass · graphite'},
  {id:'marble-white',name:'Marble Gallery',material:'White marble · cream · brushed gold'},
  {id:'tobacco-brown',name:'Cognac Reserve',material:'Walnut · cognac leather · antique brass'}
 ]);
 root.CigarioGrandStudio=Object.freeze({get,set,restore,reset,photo,addPhoto,clearPhoto,sanitize,choices,definitions,key:KEY,assetGate:'unqualified'});
})(window);
