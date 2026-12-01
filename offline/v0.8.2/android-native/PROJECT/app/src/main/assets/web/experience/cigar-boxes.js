/* Cigario V0.8.7 — offline first-person humidor box positions.
 * 30 boxes per humidor, 20 physical slots per box, one stock-backed cigar per occupied slot.
 * A slot reference is a display placement, never a stock event or an acquisition.
 * Visual customization is optional. Legacy shelf labels are never inferred.
 */
(function(root){
'use strict';
const MAX_BOXES=30, SLOTS=20, PER_ZONE=10, MAX_PER_HUMIDOR=MAX_BOXES*SLOTS;
const TIERS=['top','middle','bottom'];
const WOODS=['oak','walnut','cedar','mahogany','cherry','ebony','teak','maple'];
const LININGS=['cedar','suede','leather','velvet','felt','plush','marble','graphite','satin'];
const METALS=['brushed-gold','aged-brass','graphite','silver'];
const WRAPPERS=['natural','claro','colorado','maduro','oscuro'];
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9-]{1,64}$/.test(v);
const name=v=>typeof v==='string'&&v.trim().length>=1&&v.trim().length<=48;
const color=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const number=v=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<SLOTS;
const freshStyle=()=>({wood:'walnut',stain:'#72513a',lining:'cedar',metal:'brushed-gold',sheen:48,monogram:''});
const cigarStyle=()=>({wrapper:'natural',band:'#8a693d',ink:'#fff0d5',label:''});
const boxesOf=h=>Array.isArray(h?.boxes)?h.boxes:[];
const getBox=(db,humidorId,boxId)=>boxesOf(db.humidors?.find(h=>h.id===humidorId)).find(b=>b.id===boxId)||null;
function validateStyle(style){
 if(!object(style))throw Error('Invalid cigar box style');
 const defaults=freshStyle(),s={...defaults,...style};
 if(!WOODS.includes(s.wood)||!color(s.stain)||!LININGS.includes(s.lining)||!METALS.includes(s.metal)||!Number.isInteger(s.sheen)||s.sheen<0||s.sheen>100||typeof s.monogram!=='string'||s.monogram.length>20)throw Error('Invalid cigar box finish');
 return {wood:s.wood,stain:s.stain.toLowerCase(),lining:s.lining,metal:s.metal,sheen:s.sheen,monogram:s.monogram};
}
function validateCigarStyle(style){
 if(!object(style))throw Error('Invalid cigar presentation');
 const s={...cigarStyle(),...style};
 if(!WRAPPERS.includes(s.wrapper)||!color(s.band)||!color(s.ink)||typeof s.label!=='string'||s.label.length>40)throw Error('Invalid cigar color or name');
 return {wrapper:s.wrapper,band:s.band.toLowerCase(),ink:s.ink.toLowerCase(),label:s.label};
}
function normalize(db){
 if(!object(db)||!Array.isArray(db.humidors)||!Array.isArray(db.lots)||!Array.isArray(db.events))throw Error('Invalid collection');
 const knownLots=new Map(db.lots.map(l=>[l.id,l]));
 const consumed=new Map();
 for(const h of db.humidors){
  if(!id(h.id))throw Error('Invalid humidor ID');
  if(h.boxes===undefined)h.boxes=[]; // Additive migration; no auto placement.
  if(!Array.isArray(h.boxes)||h.boxes.length>MAX_BOXES)throw Error('Maximum 30 cigar boxes per humidor');
  const used=new Set(),zoneCounts={top:0,middle:0,bottom:0};
  for(const b of h.boxes){
   if(!object(b)||!id(b.id)||used.has(b.id)||!name(b.name)||!TIERS.includes(b.tier))throw Error('Invalid cigar box');
   used.add(b.id);zoneCounts[b.tier]++;if(zoneCounts[b.tier]>PER_ZONE)throw Error('Maximum 10 boxes per cabinet zone');
   if(b.slots===undefined)b.slots=Array(SLOTS).fill(null);
   if(!Array.isArray(b.slots)||b.slots.length!==SLOTS)throw Error('Each cigar box has exactly 20 slots');
   b.style=validateStyle(b.style||freshStyle());
   b.slots.forEach((entry,index)=>{
    if(entry===null)return;
    if(!object(entry)||!id(entry.lotId)||knownLots.get(entry.lotId)?.humidorId!==h.id)throw Error('Cigar slot references an invalid lot');
    entry.style=validateCigarStyle(entry.style||cigarStyle());
    consumed.set(entry.lotId,(consumed.get(entry.lotId)||0)+1);
   });
  }
 }
 for(const [lotId,count]of consumed){
  const actual=stock(db,lotId);
  if(count>actual)throw Error('Slot placements exceed physical inventory for '+lotId);
 }
 return db;
}
function stock(db,lotId){return db.events.reduce((n,ev)=>n+(ev.lotId===lotId?Number(ev.delta)||0:0),0);}
function countPlaced(db,lotId){let n=0;for(const h of db.humidors)for(const b of boxesOf(h))for(const s of b.slots)if(s?.lotId===lotId)n++;return n;}
function capacity(h){return {boxes:boxesOf(h).length,maxBoxes:MAX_BOXES,physicalSlots:boxesOf(h).length*SLOTS,maximum:MAX_PER_HUMIDOR,occupied:boxesOf(h).reduce((n,b)=>n+b.slots.filter(Boolean).length,0)};}
function choices(db,humidorId){return db.lots.filter(l=>l.humidorId===humidorId).map(l=>({...l,available:Math.max(0,stock(db,l.id)-countPlaced(db,l.id))})).filter(l=>l.available>0);}
function makeBox(db,humidorId,boxName,tier,newId){
 const h=db.humidors.find(x=>x.id===humidorId);
 if(!h||!name(boxName)||!TIERS.includes(tier)||boxesOf(h).length>=MAX_BOXES||boxesOf(h).filter(b=>b.tier===tier).length>=PER_ZONE)throw Error('A humidor can hold at most 30 named cigar boxes');
 if(boxesOf(h).some(b=>b.name.toLowerCase()===boxName.trim().toLowerCase()))throw Error('Cigar box names must be unique inside the humidor');
 const boxId=newId();if(!id(boxId)||boxesOf(h).some(b=>b.id===boxId))throw Error('Invalid box identifier');
 const box={id:boxId,name:boxName.trim(),tier,style:freshStyle(),slots:Array(SLOTS).fill(null)};
 if(!Array.isArray(h.boxes))h.boxes=[];h.boxes.push(box);return box;
}
function removeBox(db,hid,bid){
 const h=db.humidors.find(x=>x.id===hid),box=getBox(db,hid,bid);
 if(!box||box.slots.some(Boolean))throw Error('Empty this box before deleting it');
 h.boxes=h.boxes.filter(b=>b.id!==bid);return true;
}
function setBoxStyle(db,hid,bid,patch){
 const b=getBox(db,hid,bid);if(!b||!object(patch)||Object.keys(patch).some(x=>!Object.prototype.hasOwnProperty.call(freshStyle(),x)))throw Error('Invalid box finish change');
 const next=validateStyle({...b.style,...patch});b.style=next;return next;
}
function renameBox(db,hid,bid,requested){
 const h=db.humidors.find(x=>x.id===hid),b=getBox(db,hid,bid);
 if(!b||!name(requested)||boxesOf(h).some(x=>x.id!==bid&&x.name.toLowerCase()===requested.trim().toLowerCase()))throw Error('Choose a different name');
 b.name=requested.trim();return b;
}
function addEvent(db,newId,today,lotId,kind,box,index){db.events.push({id:newId(),lotId,delta:0,date:today(),kind,source:box.name+' · Slot '+(index+1),meta:{boxId:box.id,slot:index}});}
function occupy(db,hid,bid,index,lotId,newId,today){
 const b=getBox(db,hid,bid),lot=db.lots.find(x=>x.id===lotId);
 if(!b||!number(index)||b.slots[index]!==null||!lot||lot.humidorId!==hid)throw Error('Choose an empty slot and a cigar in this humidor');
 if(countPlaced(db,lotId)>=stock(db,lotId))throw Error('All available cigars from this lot are already displayed');
 b.slots[index]={lotId,style:cigarStyle()};addEvent(db,newId,today,lotId,'Placed in cigar box',b,index);return b.slots[index];
}
function release(db,hid,bid,index,newId,today){
 const b=getBox(db,hid,bid);if(!b||!number(index)||!b.slots[index])throw Error('Slot is empty');
 const previous=b.slots[index];b.slots[index]=null;addEvent(db,newId,today,previous.lotId,'Removed from cigar box',b,index);return previous;
}
function styleCigar(db,hid,bid,index,patch){
 const b=getBox(db,hid,bid),s=b?.slots[index];
 if(!b||!number(index)||!s||!object(patch)||Object.keys(patch).some(x=>!Object.prototype.hasOwnProperty.call(cigarStyle(),x)))throw Error('Choose a cigar and valid styling controls');
 s.style=validateCigarStyle({...s.style,...patch});return s.style;
}
function copyCigarStyle(db,hid,bid,index,otherBoxId,otherIndex){
 const b=getBox(db,hid,bid),other=getBox(db,hid,otherBoxId);
 if(!b?.slots[index]||!other?.slots[otherIndex])throw Error('Both cigar slots must contain cigars');
 other.slots[otherIndex].style=validateCigarStyle(b.slots[index].style);return other.slots[otherIndex].style;
}
/* A consumption or transfer can change a lot's stock. Remove excess display references
 * deterministically, with zero-delta historical records, but never change stock. */
function reconcile(db,newId,today){
 const dropped=[];const placed=new Map();
 for(const h of db.humidors)for(const box of boxesOf(h))for(let i=0;i<SLOTS;i++){
  const entry=box.slots[i];if(!entry)continue;
  const lot=db.lots.find(l=>l.id===entry.lotId),used=placed.get(entry.lotId)||0;
  if(!lot||lot.humidorId!==h.id||used>=stock(db,entry.lotId)){
   box.slots[i]=null;dropped.push({boxId:box.id,index:i,lotId:entry.lotId});
   if(lot)addEvent(db,newId,today,entry.lotId,'Display position released after stock change',box,i);
  }else placed.set(entry.lotId,used+1);
 }
 return dropped;
}
function roomBoxes(db,humidorId){
 const h=db.humidors.find(h=>h.id===humidorId);if(!h)return [];
 return boxesOf(h).map(b=>({...b,occupied:b.slots.filter(Boolean).length,free:SLOTS-b.slots.filter(Boolean).length}));
}
function seedDemo(db){
 const h=db.humidors.find(x=>x.id==='hum-main'),aging=db.humidors.find(x=>x.id==='hum-aging');
 if(!h||!aging||h.boxes?.length||aging.boxes?.length)return db;
 let n=0,id=()=>`demo-box-${++n}`;
 const a=makeBox(db,h.id,'The Maduro Reserve','top',id),b=makeBox(db,h.id,'Connecticut Selection','middle',id),c=makeBox(db,h.id,'The Cedar Drawer','bottom',id),d=makeBox(db,aging.id,'Aging Selection','middle',id);
 for(let i=0;i<12;i++)a.slots[i]={lotId:'demo-lot-1',style:cigarStyle()};
 for(let i=0;i<20;i++)b.slots[i]={lotId:'demo-lot-2',style:cigarStyle()};
 for(let i=0;i<4;i++)c.slots[i]={lotId:'demo-lot-2',style:cigarStyle()};
 for(let i=0;i<8;i++)d.slots[i]={lotId:'demo-lot-3',style:cigarStyle()};
 return normalize(db);
}
root.CigarioBoxes=Object.freeze({MAX_BOXES,SLOTS,PER_ZONE,MAX_PER_HUMIDOR,TIERS,WOODS,LININGS,METALS,WRAPPERS,defaults:freshStyle,cigarDefaults:cigarStyle,normalize,stock,capacity,choices,makeBox,removeBox,setBoxStyle,renameBox,occupy,release,styleCigar,copyCigarStyle,reconcile,roomBoxes,getBox,countPlaced,seedDemo});
})(window);