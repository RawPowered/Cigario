/* Cigario v0.8.5: one authoritative offline collection, two presentation views.
 * No purchases, online calls, or automatically inferred physical shelf positions.
 * Historical lot.location text is retained until a collector explicitly places a lot.
 */
(function(root){
 'use strict';
 const MODE_KEY='cigario.collection-mode.v085', DEMO_KEY='cigario-offline-demo-v085';
 const LEGACY_USER_KEY='cigario-offline-v03',OLD_USER_KEY='cigario-offline-v02';
 const VALID_TIERS=Object.freeze(['top','middle','bottom']);
 const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const validId=s=>typeof s==='string'&&/^[a-z0-9-]{1,64}$/i.test(s);
 const safeName=s=>typeof s==='string'&&s.trim().length>=1&&s.trim().length<=50;
 const shelvesOf=h=>Array.isArray(h?.shelves)?h.shelves:[];
 const shelfById=(h,id)=>shelvesOf(h).find(s=>s.id===id)||null;
 function empty(){return {version:3,humidors:[{id:'hum-main',name:'My Humidor',notes:'',shelves:[]}],lots:[],events:[],reviews:[]};}
 function demo(){return {version:3,
  humidors:[
   {id:'hum-main',name:'Main Humidor',notes:'Illustrative everyday collection',shelves:[{id:'shelf-a',name:'Shelf A',tier:'top'},{id:'shelf-b',name:'Shelf B',tier:'middle'}]},
   {id:'hum-aging',name:'Aging Collection',notes:'Illustrative long-term storage',shelves:[{id:'box-1',name:'Box 1',tier:'middle'}]},
   {id:'hum-travel',name:'Travel Humidor',notes:'Illustrative portable collection',shelves:[]}
  ],
  lots:[
   {id:'demo-lot-1',cigarId:'san-marco',acquired:'2025-01-26',qty:12,humidorId:'hum-main',shelfId:'shelf-a',location:'Shelf A',source:'Sample collection',price:24000,format:'Box',notes:'Illustrative 12-count acquisition'},
   {id:'demo-lot-2',cigarId:'reserva-claro',acquired:'2024-12-10',qty:24,humidorId:'hum-main',shelfId:'shelf-b',location:'Shelf B',source:'Sample collection',price:null,format:'Box',notes:''},
   {id:'demo-lot-3',cigarId:'nicaragua-habano',acquired:'2024-11-02',qty:8,humidorId:'hum-aging',shelfId:'box-1',location:'Box 1',source:'Sample collection',price:null,format:'Pack',notes:''}
  ],
  events:[
   {id:'event-1',lotId:'demo-lot-1',delta:12,date:'2025-01-26',kind:'Acquired',source:'Sample collection'},
   {id:'event-2',lotId:'demo-lot-2',delta:24,date:'2024-12-10',kind:'Acquired',source:'Sample collection'},
   {id:'event-3',lotId:'demo-lot-3',delta:8,date:'2024-11-02',kind:'Acquired',source:'Sample collection'}
  ],reviews:[{id:'review-1',lotId:'demo-lot-1',cigarId:'san-marco',date:'2025-02-14',rating:4,text:'Illustrative tasting journal entry for interface exploration.',mode:'quick'}]
 };}
 function normalize(collection){
  if(!isObj(collection)||!Array.isArray(collection.humidors)||!Array.isArray(collection.lots))throw Error('Invalid collection');
  const seen=new Set();
  for(const h of collection.humidors){
   if(!isObj(h)||!validId(h.id)||!safeName(h.name)||seen.has(h.id))throw Error('Invalid humidor');
   seen.add(h.id);
   if(h.shelves===undefined)h.shelves=[]; // Old archives had only free-text lot.location.
   if(!Array.isArray(h.shelves)||h.shelves.length>32)throw Error('Invalid shelf layout');
   const seenShelves=new Set();
   for(const shelf of h.shelves){
    if(!isObj(shelf)||!validId(shelf.id)||!safeName(shelf.name)||!VALID_TIERS.includes(shelf.tier)||seenShelves.has(shelf.id))throw Error('Invalid shelf assignment');
    seenShelves.add(shelf.id);
   }
  }
  for(const lot of collection.lots){
   const humidor=collection.humidors.find(h=>h.id===lot.humidorId);
   if(!humidor)throw Error('Invalid humidor association');
   if(lot.shelfId===undefined)lot.shelfId=null;
   if(lot.shelfId!==null&&!shelfById(humidor,lot.shelfId))throw Error('Unknown shelf assignment');
  }
  return collection;
 }
 function stock(collection,lotId){return collection.events.filter(ev=>ev.lotId===lotId).reduce((v,ev)=>v+Number(ev.delta||0),0);}
 function summary(collection,humidorId){
  const h=collection.humidors.find(h=>h.id===humidorId);if(!h)return null;
  const current=collection.lots.filter(l=>l.humidorId===h.id).map(l=>({lot:l,quantity:stock(collection,l.id)})).filter(x=>x.quantity>0);
  const total=current.reduce((sum,x)=>sum+x.quantity,0);
  const shelves=shelvesOf(h).map(s=>({shelf:s,records:current.filter(x=>x.lot.shelfId===s.id)})).map(x=>({...x,quantity:x.records.reduce((sum,r)=>sum+r.quantity,0)}));
  const unplaced=current.filter(x=>!shelfById(h,x.lot.shelfId));
  return {humidor:h,total,lots:current,shelves,unplaced,unplacedQuantity:unplaced.reduce((sum,x)=>sum+x.quantity,0)};
 }
 function atTier(room,tier){if(!room||!VALID_TIERS.includes(tier))return [];return room.shelves.filter(x=>x.shelf.tier===tier);}
 function assign(collection,lotId,shelfId,qty,createId,today){
  const lot=collection.lots.find(l=>l.id===lotId);if(!lot)throw Error('Lot not found');
  const h=collection.humidors.find(h=>h.id===lot.humidorId),shelf=shelfById(h,shelfId);
  if(!shelf)throw Error('Choose an existing shelf in this humidor');
  const available=stock(collection,lotId);
  if(!Number.isSafeInteger(qty)||qty<1||qty>available)throw Error('Invalid placement quantity');
  if(lot.shelfId===shelf.id)throw Error('This lot is already on that shelf');
  const previous=lot.location||'',previousShelf=lot.shelfId||null;
  const tx=createId(),date=today(),meta={from:{humidorId:h.id,location:previous,shelfId:previousShelf},to:{humidorId:h.id,location:shelf.name,shelfId:shelf.id},quantity:qty};
  if(qty===available){
   lot.shelfId=shelf.id;lot.location=shelf.name;
   collection.events.push({id:createId(),tx,lotId:lot.id,delta:0,date,kind:'Moved within humidor',source:(previous||'Unplaced')+' → '+shelf.name,meta});
   return lot.id;
  }
  const child={...lot,id:createId(),qty,location:shelf.name,shelfId:shelf.id,originLotId:lot.id,price:null,allocatedCost:lot.price===null?null:Math.round(lot.price*qty/Math.max(1,lot.qty))};
  collection.lots.unshift(child);
  collection.events.push({id:createId(),tx,lotId:lot.id,delta:-qty,date,kind:'Placed out',source:shelf.name,meta},{id:createId(),tx,lotId:child.id,delta:qty,date,kind:'Placed in',source:previous||'Unplaced',meta});
  return child.id;
 }
 function addShelf(collection,humidorId,name,tier,createId){
  const h=collection.humidors.find(x=>x.id===humidorId);
  if(!h||!safeName(name)||!VALID_TIERS.includes(tier)||shelvesOf(h).length>=32)throw Error('Enter a valid shelf name and cabinet level');
  if(shelvesOf(h).some(s=>s.name.toLowerCase()===name.trim().toLowerCase()))throw Error('This shelf name already exists');
  const shelf={id:createId(),name:name.trim(),tier};
  h.shelves.push(shelf);return shelf;
 }
 function selectMode(storage){
  const mode=storage.getItem(MODE_KEY);
  if(mode==='demo'||mode==='personal')return mode;
  if(storage.getItem(LEGACY_USER_KEY)||storage.getItem(OLD_USER_KEY))return 'personal';
  return null;
 }
 root.CigarioCollectionSpaces=Object.freeze({MODE_KEY,DEMO_KEY,USER_KEY:LEGACY_USER_KEY,OLD_USER_KEY,VALID_TIERS,empty,demo,normalize,stock,summary,atTier,assign,addShelf,shelfById,selectMode});
})(window);