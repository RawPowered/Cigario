'use strict';
/* Cigario Atelier v0.8.6: inside-view first-person cigar box libraries. */
const svgPaths={
 leaf:'<path d="M20 4C9 4 4 10 4 19c9 0 15-6 16-15Z"/><path d="M4 20C8 15 12 11 20 4"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
 camera:'<path d="M3 7h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="4"/>',
 box:'<path d="m3 8 9-4 9 4v10l-9 4-9-4z"/><path d="m3 8 9 4 9-4M12 12v10"/>',
 book:'<path d="M12 20c-4-3-7-3-10-2V5c3-1 6-1 10 2 4-3 7-3 10-2v13c-3-1-6-1-10 2Z"/><path d="M12 7v13"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2Z"/>',
 arrow:'<path d="m15 5-7 7 7 7"/>',
 next:'<path d="m9 5 7 7-7 7"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 minus:'<path d="M4 12h16"/>',
 note:'<path d="M6 3h9l3 3v15H6zM9 11h6M9 15h6"/>',
 star:'<path d="m12 2 3.1 6.3 7 .9-5.1 5 .9 7-5.9-3.2-5.9 3.2.9-7-5.1-5 7-.9Z"/>',
 filter:'<path d="M4 7h16M7 12h10M10 17h4"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 shield:'<path d="m12 2 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5z"/><path d="m8 12 3 3 5-6"/>',
 check:'<path d="m4 13 5 5L20 6"/>',
 export:'<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',
 alert:'<path d="m12 3 10 18H2zM12 10v5M12 18h.01"/>'
};
function icon(name,size=22){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${svgPaths[name]||svgPaths.leaf}</svg>`;}
function e(v){return String(v===null||v===undefined?'':v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
let catalog=[
{id:'san-marco',name:'San Marco Maduro Toro',origin:'Nicaragua',vitola:'Toro',size:'6″ × 50',strength:4,wrapper:'Maduro (Nicaraguan)',binder:'Nicaraguan',filler:'Nicaraguan',notes:['Chocolate','Coffee','Earth','Spice'],msrp:2000,image:'hero-maduro.webp',description:'A fictional full-bodied Toro profile, demonstrating notes of chocolate, roasted coffee, earth and warm spice.'},
{id:'reserva-claro',name:'Reserva Claro Robusto',origin:'Dominican Republic',vitola:'Robusto',size:'5″ × 50',strength:2,wrapper:'Claro (Connecticut)',binder:'Dominican',filler:'Dominican',notes:['Cream','Cedar','Almond','Toast'],msrp:1250,image:'hero-claro.webp',description:'A fictional reference cigar with a smooth, light character and cream-and-cedar tasting notes.'},
{id:'nicaragua-habano',name:'Nicaragua Habano Churchill',origin:'Nicaragua',vitola:'Churchill',size:'7″ × 48',strength:4,wrapper:'Habano',binder:'Nicaraguan',filler:'Nicaraguan',notes:['Coffee','Cedar','Spice','Earth'],msrp:1650,image:'hero-habano.webp',description:'A fictional longer-format cigar featuring cedar and rich coffee tasting-note examples.'},
{id:'monte-oliva',name:'Monte Oliva Corojo Robusto',origin:'Honduras',vitola:'Robusto',size:'5″ × 54',strength:3,wrapper:'Corojo',binder:'Honduran',filler:'Honduran',notes:['Cocoa','Cedar','Pepper','Nut'],msrp:1350,image:'hero-review.webp',description:'A fictional reference profile with balanced medium strength.'}
];
const unknownCigar=id=>({id,name:'Unknown catalog record',origin:'Unverified',vitola:'Unknown',size:'Unknown',strength:0,wrapper:'Unknown',binder:'Unknown',filler:'Unknown',notes:[],msrp:null,image:null,description:'This record needs catalog reconciliation before it can be synchronized.'});
const findCigar=id=>catalog.find(c=>c.id===id)||unknownCigar(id);
// Future authenticated adapter only: real catalog records must be validated by the server first.
function acceptVerifiedCatalog(rows){
 if(!Array.isArray(rows)||rows.length>5000)throw new Error('Invalid published catalog');
 const used=new Set();const transformed=rows.map(c=>{
  if(!c||typeof c.id!=='string'||!/^[a-zA-Z0-9-]{1,64}$/.test(c.id)||used.has(c.id)||typeof c.name!=='string'||!c.name.trim()||!Number.isInteger(c.strength)||c.strength<0||c.strength>5||!Array.isArray(c.notes)||c.notes.length>20)throw new Error('Invalid catalog record');
  used.add(c.id);
  return {id:c.id,name:c.name,origin:c.origin||'Not verified',vitola:c.vitola||'Not verified',size:c.size||'Not verified',strength:c.strength,wrapper:c.wrapper||'Not verified',binder:c.binder||'Not verified',filler:c.filler||'Not verified',notes:c.notes.filter(x=>typeof x==='string').slice(0,20),msrp:c.msrpCents===null||c.msrpCents===undefined?null:c.msrpCents,image:null,description:c.description||''};
 });
 catalog=transformed;return catalog.length;
}
window.CigarioFutureCatalog=Object.freeze({acceptVerifiedCatalog});
const USD=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format((Number(cents)||0)/100);
const datefmt=iso=>{let d=new Date(iso+'T12:00:00');return Number.isNaN(d.getTime())?iso:d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});};
/* V0.3: all state is device-local. No network traffic, paid APIs or remote images. */
const KEY='cigario-offline-v03';
const LEGACY_KEY='cigario-offline-v02';
const TODAY=()=>new Date().toISOString().slice(0,10);
const ids={main:'hum-main',aging:'hum-aging',travel:'hum-travel'};
const defaultHumidors=()=>[
 {id:ids.main,name:'Main Humidor',notes:'Everyday collection'},
 {id:ids.aging,name:'Aging',notes:'Long-term storage'},
 {id:ids.travel,name:'Travel Humidor',notes:'Portable collection'}
];
function seed(){return {
 version:3,humidors:defaultHumidors(),
 lots:[
  {id:'demo-lot-1',cigarId:'san-marco',acquired:'2025-01-26',qty:12,humidorId:ids.main,location:'Shelf A',source:'Local Tobacconist',price:24000,format:'Box',notes:'12-count box, new acquisition.'},
  {id:'demo-lot-2',cigarId:'reserva-claro',acquired:'2024-12-10',qty:24,humidorId:ids.main,location:'Shelf B',source:'Personal Collection',price:null,format:'Box',notes:''},
  {id:'demo-lot-3',cigarId:'nicaragua-habano',acquired:'2024-11-02',qty:8,humidorId:ids.aging,location:'Box 1',source:'Personal Collection',price:null,format:'Pack',notes:''}
 ],
 events:[
  {id:'event-1',lotId:'demo-lot-1',delta:12,date:'2025-01-26',kind:'Acquired',source:'Local Tobacconist'},
  {id:'event-2',lotId:'demo-lot-2',delta:24,date:'2024-12-10',kind:'Acquired',source:'Personal Collection'},
  {id:'event-3',lotId:'demo-lot-3',delta:8,date:'2024-11-02',kind:'Acquired',source:'Personal Collection'}
 ],reviews:[{id:'review-1',lotId:'demo-lot-1',cigarId:'san-marco',date:'2025-02-14',rating:4,text:'Rich and balanced with excellent depth. Notes of chocolate and espresso with a long, creamy finish.',mode:'quick'}]
};}
function migrate(data){
 if(!data||typeof data!=='object'||!Array.isArray(data.lots)||!Array.isArray(data.events)||!Array.isArray(data.reviews))throw new Error('Invalid inventory structure');
 const d={version:3,humidors:Array.isArray(data.humidors)&&data.humidors.length?data.humidors:defaultHumidors(),lots:data.lots,events:data.events,reviews:data.reviews};
 const known=new Set(d.humidors.map(h=>h.id));
 for(const l of d.lots){
  if(!l||!l.id||!l.cigarId)throw new Error('Invalid lot');
  if(!l.humidorId){
   let raw=String(l.location||'');
   l.humidorId=raw.startsWith('Aging')?ids.aging:raw.startsWith('Travel')?ids.travel:ids.main;
   l.location=raw.includes(' · ')?raw.split(' · ').slice(1).join(' · '):(raw==='Unassigned'?'':raw);
  }
  if(!known.has(l.humidorId))throw new Error('Unknown humidor in imported data');
 }
 return window.CigarioBoxes?.normalize(window.CigarioCollectionSpaces?.normalize(d)||d)||d;
}
const collectionSpaces=window.CigarioCollectionSpaces;
const boxesEngine=window.CigarioBoxes;
let collectionMode=null;
try{collectionMode=collectionSpaces?.selectMode(localStorage)||null;}catch(_){collectionMode=null;}
window.CigarioGrandStudio?.setWorkspace(collectionMode==='demo'?'demo':'personal');
let loadWarning='';
function load(){
 try{
  if(!collectionMode)return boxesEngine.normalize(collectionSpaces.empty());
  if(collectionMode==='demo'){
   const raw=localStorage.getItem(collectionSpaces.DEMO_KEY);
   return raw?migrate(JSON.parse(raw)):boxesEngine.seedDemo(collectionSpaces.demo());
  }
  const newer=localStorage.getItem(KEY),older=localStorage.getItem(LEGACY_KEY);
  const result=newer||older?migrate(JSON.parse(newer||older)):boxesEngine.normalize(collectionSpaces.empty());
  if(!newer&&older)localStorage.setItem(KEY,JSON.stringify(result));
  return result;
 }catch(err){loadWarning='Existing storage could not be read. Nothing was erased. Restore a verified backup before making further changes.';return boxesEngine.normalize(collectionSpaces.empty());}
}
let db=load();
const app=document.getElementById('app');
// Track the loaded snapshot once; later user edits will be recorded as local-only pending revisions.
if(collectionMode==='personal')try{window.CigarioIntegration?.commitLocal(db);}catch(err){loadWarning=String(err?.message||err);}
let st={visualHumidorId:'hum-main',screen:collectionMode?'home':'setup',selected:'san-marco',lotId:db.lots[0]?.id||'',query:'',wrapper:'All',vitola:'All',inventoryQuery:'',humidorFilter:'all',locationFilter:'',sort:'recent',renameId:'',reviewTab:'overview',reviewRating:4,reviewMode:'quick',qty:1,format:'Single',notice:loadWarning,accepted:localStorage.getItem('cigario-age-21')==='yes',backupText:'',backupMode:'json',journalPage:0,grandPhotoCigarId:'san-marco',grandFinishHumidorId:db.humidors[0]?.id||'hum-main',cabinetViewState:null,cabinetMountedHumidorId:null,cabinetPreviewMode:'concept',collectionView:'library',roomView:'library',activeHumidorId:db.humidors[0]?.id||'',roomTier:'all',lotOrigin:'humidor',setupSeen:false,insideBoxId:null,insideSlot:null,insideInspect:false,insidePicker:null,insideZone:'middle',insideStyleBox:false,insideStyleCigar:false,insideRenameBox:false,insideCamera:null};
const uuid=()=>('c'+Date.now().toString(36)+Math.random().toString(36).slice(2,10));
const getHumidor=hid=>db.humidors.find(h=>h.id===hid)||{id:hid,name:'Unknown Humidor',notes:''};
const locLabel=l=>getHumidor(l.humidorId).name+(l.location?' · '+l.location:'');
const eventsFor=lotId=>db.events.filter(x=>x.lotId===lotId);
const stock=lotId=>eventsFor(lotId).reduce((sum,x)=>sum+Number(x.delta),0);
const sumStock=()=>db.lots.reduce((sum,l)=>sum+Math.max(0,stock(l.id)),0);
const activeLots=()=>db.lots.filter(l=>stock(l.id)>0).length;
const totalMSRP=()=>db.lots.reduce((sum,l)=>sum+Math.max(0,stock(l.id))*(findCigar(l.cigarId).msrp||0),0);
const currentLot=()=>db.lots.find(l=>l.id===st.lotId)||null;
const currentCigar=()=>findCigar(st.selected);
function save(){
 try{
  if(!collectionMode)throw Error('Choose a collection first');
   const storageKey=collectionMode==='demo'?collectionSpaces.DEMO_KEY:KEY;
   boxesEngine.reconcile(db,uuid,TODAY);boxesEngine.normalize(db);
  localStorage.setItem(storageKey,JSON.stringify(db));
  localStorage.setItem(collectionSpaces.MODE_KEY,collectionMode);
  if(collectionMode==='personal'&&window.CigarioIntegration)window.CigarioIntegration.commitLocal(db);
  return true;
 }catch(err){st.notice='Local storage unavailable. Your collection was not saved; back up before leaving.';return false;}
}
function chooseCollection(mode){
 if(!['personal','demo'].includes(mode))return false;
 const oldMode=collectionMode,oldDb=db;
 collectionMode=mode;window.CigarioGrandStudio?.setWorkspace(mode);db=load();
 if(!save()){collectionMode=oldMode;window.CigarioGrandStudio?.setWorkspace(oldMode==='demo'?'demo':'personal');db=oldDb;return false;}
 st.activeHumidorId=db.humidors[0]?.id||'';st.grandFinishHumidorId=st.activeHumidorId;
 st.humidorFilter='all';st.locationFilter='';st.roomTier='all';st.inventoryQuery='';st.roomView='library';
  st.lotId=db.lots[0]?.id||'';st.insideBoxId=null;st.insideSlot=null;st.insidePicker=null;st.insideInspect=false;return true;
}
function notify(msg){st.notice=msg;render();}
let routeMotion='';
let activeNavigationTransition=null;
function nav(screen){
 const from=st.screen;
 if(from==='appearance'&&screen!=='appearance')window.CigarioThemes?.revert();
 const tabs=['home','search','scan','humidor','journal','account'];
 const reverse=['detail:search','lot:humidor','add:detail','edit:lot','transfer:lot','adjust:lot','appearance:account','reading:account','backup:account','readiness:account','humidors:humidor','studio:humidor-room','humidor-room:humidor','lot:humidor-room'];
 const direction=from===screen?'':reverse.includes(from+':'+screen)?'back':(tabs.includes(from)&&tabs.includes(screen)?'tab':'forward');
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || window.CigarioDisplay?.get().motion==='reduce';
 const change=()=>{
  st.screen=screen;st.notice='';render();
  const page=typeof app.querySelector==='function'?app.querySelector('.page'):null;if(page)page.scrollTop=0;
  window.scrollTo(0,0);
 };
 // V0.8: native and browser use ONE transform/opacity entrance. Avoid heavy
 // full-page snapshots and concurrent WebView page animations.
 routeMotion=direction?'motion-'+direction:'';
 change();
}
// Android hardware Back follows the same screen hierarchy as the visible buttons.
// Returning false allows the native shell to offer a safe exit confirmation.
window.CigarioAndroidBack = function () {
 if(!st.accepted)return false;
 if(st.screen==='humidor-room'&&st.roomView==='3d'){st.roomView='library';render();return true;}
 const parents={detail:'search',lot:'humidor',add:'detail',edit:'lot',transfer:'lot',adjust:'lot',appearance:'account',backup:'account',readiness:'account',humidors:'humidor',studio:'humidor',search:'home',scan:'home',humidor:'home',journal:'home',account:'home'};
 if(st.screen==='home'||st.screen==='setup')return false;
 if(st.screen==='lot')nav(st.lotOrigin==='humidor-room'?'humidor-room':'humidor');else if(st.screen==='studio')nav('humidor-room');else if(st.screen==='humidor-room')nav('humidor');else nav(parents[st.screen]||'home');
 return true;
};
function header(){
 if(st.screen==='detail'||st.screen==='lot')return '';
 const pages={appearance:'Atelier Collections',reading:'Appearance & Reading',readiness:'Backend Readiness',search:'Search Cigars',add:'Add to Humidor',scan:'Scan Cigar Band',home:'',humidor:'My Collection',humidors:'Manage Humidors', 'humidor-room':'Humidor Library',setup:'Choose Your Collection',studio:'Grand Humidor Studio',edit:'Edit Acquisition',transfer:'Transfer Inventory',adjust:'Adjust Quantity',backup:'Import & Export',journal:'My Journal',account:'Account'};
 const backs={appearance:'account',reading:'account',readiness:'account',search:'home',add:'detail',humidors:'humidor', 'humidor-room':'humidor',studio:'humidor-room',edit:'lot',transfer:'lot',adjust:'lot',backup:'account'};
 return `<header class="app-head">${backs[st.screen]?`<button class="icon-btn" data-go="${backs[st.screen]}" aria-label="Go back">${icon('arrow')}</button><div class="head-title">${e(pages[st.screen])}</div>`:`<div class="logo"><span class="logo-mark">${icon('leaf')}</span>Cigario</div><span class="head-spacer"></span>${st.screen==='humidor'?`<button class="icon-btn" data-go="search" style="color:var(--goldbright)" aria-label="Add cigar">${icon('plus')}</button>`:st.screen==='home'?`<button class="icon-btn" data-go="account" aria-label="About the app">${icon('user')}</button>`:''}`}</header>`;
}
function navbar(){
 const active=['detail','search'].includes(st.screen)?'home':['add','lot','humidors','humidor-room','studio','edit','transfer','adjust'].includes(st.screen)?'humidor':['backup','readiness','appearance','reading'].includes(st.screen)?'account':st.screen;
 const links=[['home','leaf','Discover'],['scan','camera','Scan'],['humidor','box','Humidor'],['journal','book','Journal'],['account','user','Account']];
 return `<nav class="bottom-nav" aria-label="Main navigation">${links.map(([x,i,label])=>`<button data-go="${x}" class="${x===active?'active':''}" aria-label="${label}" ${x===active?'aria-current="page"':''}>${icon(i)}<span>${label}</span></button>`).join('')}</nav>`;
}
const photo=(c,cls='thumb')=>{const src=typeof c.image==='string'&&/^[a-z0-9.-]+\.webp$/i.test(c.image)?'assets/'+c.image:'assets/catalog-unavailable.svg';return `<img src="${e(src)}" class="${cls}" alt="${c.image?'Illustrative cigar photograph':'No verified catalog image available'}" loading="${cls==='hero-img'?'eager':'lazy'}" decoding="async">`;};
const dots=n=>`<span class="strength-dots" aria-label="Strength ${n} of 5">${Array.from({length:5},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
const resultCard=c=>`<button class="result-card" data-detail="${e(c.id)}" aria-label="View ${e(c.name)}">${photo(c)}<span class="result-details"><strong>${e(c.name)}</strong><small>${e(c.origin)} · ${e(c.vitola)}</small><small>Strength <span class="dots">${'●'.repeat(c.strength)}${'○'.repeat(5-c.strength)}</span></small><small>Wrapper · ${e(c.wrapper)}</small></span><span class="result-side">›</span></button>`;
const lotCard=l=>{const c=findCigar(l.cigarId),n=stock(l.id);return `<button class="result-card" data-lot="${e(l.id)}" aria-label="Review ${e(c.name)} inventory">${photo(c)}<span class="result-details"><strong>${e(c.name)}</strong><small><span class="stock-pill ${n===0?'empty-stock':''}">${n} in stock</span></small><small>Acquired ${datefmt(l.acquired)}</small><small><span class="lot-label">${icon('box',13)} ${e(locLabel(l))}</span></small></span><span class="result-side">›</span></button>`;};
function greeting(){const h=new Date().getHours();return h<12?'Good morning':h<17?'Good afternoon':'Good evening';}
function home(){return `<section class="welcome"><div class="atelier-overline">Your private archive</div><span class="hello">${greeting()},</span><h1>Collector.</h1><p>Your collection, thoughtfully organized.</p><span class="welcome-seal">Cigario Atelier</span></section><button class="search-field" data-go="search">${icon('search',19)} <span>Search cigars, brands or vitolas</span></button><div class="home-actions"><button class="home-action" data-go="search"><span class="action-icon">${icon('search')}</span><span class="action-text"><strong>Search cigars</strong><small>Explore the encyclopedia</small></span><span class="chevron">›</span></button><button class="home-action" data-go="scan"><span class="action-icon">${icon('camera')}</span><span class="action-text"><strong>Scan a cigar band</strong><small>Manual identification · offline</small></span><span class="chevron">›</span></button><button class="home-action" data-go="humidor"><span class="action-icon">${icon('box')}</span><span class="action-text"><strong>My Humidor</strong><small>${db.humidors.length} storage locations · ${activeLots()} active lots</small></span><span class="count-badge">${activeLots()}</span></button></div><section class="humidor-summary"><h3>My Humidor</h3><div class="summary-stats"><span class="summary-stat">${icon('box')}<span><strong>${sumStock()}</strong><small>Cigars</small></span></span><span class="summary-divider"></span><span class="summary-stat"><span><strong>${db.lots.length}</strong><small>Lots</small></span></span></div><p class="summary-note">Illustrative MSRP ${USD(totalMSRP())} · Offline collection</p></section>`;}
function filteredCatalog(){return catalog.filter(c=>{const q=st.query.trim().toLowerCase();return (!q||[c.name,c.origin,c.vitola,c.wrapper,...c.notes].join(' ').toLowerCase().includes(q))&&(st.wrapper==='All'||c.wrapper.toLowerCase().includes(st.wrapper.toLowerCase()))&&(st.vitola==='All'||c.vitola===st.vitola);});}
function searchResults(){const rows=filteredCatalog();return `<p class="results-label">${rows.length} results · fictional sample catalog</p><div class="results">${rows.length?rows.map(resultCard).join(''):'<div class="empty">No match in the offline demo catalog. Try another keyword or remove a filter.</div>'}</div>`;}
function search(){return `<div class="atelier-overline" style="margin:8px 3px 14px">The reference library</div><label class="search-field">${icon('search')}<input id="search-query" placeholder="Search by name, wrapper or vitola" value="${e(st.query)}" autocomplete="off" aria-label="Search catalog"></label><div class="filter-scroll"><span class="chip-label">Wrapper</span>${['All','Maduro','Claro','Habano','Corojo'].map(w=>`<button aria-pressed="${st.wrapper===w}" class="chip ${st.wrapper===w?'selected':''}" data-wrapper="${w}">${w}</button>`).join('')}</div><div class="filter-scroll"><span class="chip-label">Vitola</span>${['All','Toro','Robusto','Churchill'].map(v=>`<button aria-pressed="${st.vitola===v}" class="chip ${st.vitola===v?'selected':''}" data-vitola="${v}">${v}</button>`).join('')}</div><div id="results-zone">${searchResults()}</div>`;}
function detailHero(c,isLot){return `<div class="hero">${photo(c,'hero-img')}<button class="hero-back" data-go="${isLot?(st.lotOrigin==='humidor-room'?'humidor-room':'humidor'):'search'}" aria-label="Go back">‹</button><div class="hero-text"><h1>${e(c.name)}</h1><p>${isLot?'My Inventory · ':''}${e(c.vitola)} (${e(c.size)}) · ${e(c.origin)}</p></div></div>`;}
function detail(){const c=currentCigar();return `${detailHero(c,false)}<div class="cream-panel"><div class="spec-grid"><div><label>Strength</label>${dots(c.strength)}</div><div><label>Vitola</label><strong>${e(c.vitola)} (${e(c.size)})</strong></div></div><h3>Tasting Notes</h3><div class="tasting-tags">${c.notes.map((n,i)=>`<span><b>${['◩','◉','❧','✣'][i%4]}</b>${e(n)}</span>`).join('')}</div><div class="facts"><div><b>Wrapper</b><span>${e(c.wrapper)}</span></div><div><b>Binder</b><span>${e(c.binder)}</span></div><div><b>Filler</b><span>${e(c.filler)}</span></div><div><b>MSRP*</b><span>${c.msrp===null?'Not verified':USD(c.msrp)+' / unit'}</span></div></div><p class="detail-description">${e(c.description)}</p><p class="fineprint">*Illustrative, unverified product data for interface testing. No shopping or promotional links.</p><button class="primary" data-go="add">${icon('box')} Add to Humidor</button></div>`;}
function humidorOptions(selected,include=''){return db.humidors.map(h=>`<option value="${e(h.id)}" ${h.id===selected?'selected':''}>${e(h.name)}</option>`).join('')+include;}
function add(){const c=currentCigar();return `<form class="cream-panel" id="add-form"><p class="subtle-note">This prototype uses fictional catalog entries. Confirm your own product identification before treating a record as verified.</p><div class="product-strip">${photo(c)}<div><strong>${e(c.name)}</strong><small>${e(c.vitola)} · ${e(c.origin)}</small></div></div><div class="form-row quantity-row"><span class="form-label">Quantity</span><span class="stepper"><button type="button" data-step="-1" aria-label="Decrease quantity">−</button><span id="qty-num">${st.qty}</span><button type="button" data-step="1" aria-label="Increase quantity">+</button></span></div><label class="form-label">Format</label><div class="segments">${['Single','Pack','Box'].map(x=>`<button type="button" data-format="${x}" class="${st.format===x?'on':''}">${x}</button>`).join('')}</div><label class="form-label" for="acquired">Acquisition date</label><input id="acquired" class="field" type="date" name="acquired" value="${TODAY()}" required><label class="form-label" for="paid">Price paid (USD total)</label><input id="paid" class="field" type="number" name="price" placeholder="Optional · e.g. 240.00" min="0" step="0.01"><label class="form-label" for="humidor-select">Humidor</label><select id="humidor-select" class="field" name="humidorId">${humidorOptions(st.activeHumidorId)}</select><label class="form-label" for="location">Shelf / location</label><input id="location" class="field" name="location" placeholder="Optional · Shelf A" maxlength="80"><label class="form-label" for="source">Acquisition source</label><input id="source" class="field" name="source" placeholder="Optional" maxlength="120"><label class="form-label" for="notes">Private notes (optional)</label><textarea id="notes" class="field" name="notes" maxlength="500" placeholder="Acquisition notes"></textarea><button class="primary form-submit" type="submit">${icon('box')} Save to Inventory</button></form>`;}
function visibleLots(){let q=st.inventoryQuery.trim().toLowerCase();let rows=db.lots.filter(l=>(st.humidorFilter==='all'||l.humidorId===st.humidorFilter)&&(!st.locationFilter||(String(l.location||'').trim()||'Unassigned')===st.locationFilter)&&(!q||[findCigar(l.cigarId).name,locLabel(l),l.source].join(' ').toLowerCase().includes(q)));if(st.sort==='name')rows.sort((a,b)=>findCigar(a.cigarId).name.localeCompare(findCigar(b.cigarId).name));else if(st.sort==='stock')rows.sort((a,b)=>stock(b.id)-stock(a.id));else rows.sort((a,b)=>b.acquired.localeCompare(a.acquired));return rows;}
function humidorResults(){let rows=visibleLots();return `<p class="results-label">${rows.length} lots in view · ${rows.reduce((n,l)=>n+stock(l.id),0)} cigars</p><div class="results">${rows.length?rows.map(lotCard).join(''):'<div class="empty">No matching inventory. Change your humidor filter or add a cigar.</div>'}</div>`;}
function humidor3D(){
 const selected=db.humidors.find(h=>h.id===st.visualHumidorId)||db.humidors[0];if(!selected)return '';
 const lots=db.lots.filter(l=>l.humidorId===selected.id),stockCount=lots.reduce((n,l)=>n+stock(l.id),0);
 return `<section class="c3d-gallery is-open" id="cigario-3d" aria-label="Interactive three-dimensional humidor illustration"><div class="c3d-gallery-header"><div><div class="c3d-overline">ATELIER · EXHIBITION</div><h2>Crafted in cedar</h2></div><label><span class="sr-only">Select humidor</span><select id="visual-humidor">${db.humidors.map(h=>`<option value="${e(h.id)}" ${selected.id===h.id?'selected':''}>${e(h.name)}</option>`).join('')}</select></label></div><div class="c3d-stage" tabindex="0" aria-label="Drag or use arrow keys to rotate the decorative 3D humidor"><div class="c3d-world"><div class="c3d-box"><div class="c3d-floor"></div><div class="c3d-panel c3d-front c3d-wood"></div><div class="c3d-panel c3d-back c3d-wood"></div><div class="c3d-panel c3d-left c3d-wood"></div><div class="c3d-panel c3d-right c3d-wood"></div>${Array.from({length:Math.min(6,Math.max(0,stockCount))},(_,i)=>`<div class="c3d-cigar" style="top:${19+i*18}px"></div>`).join('')}<div class="c3d-lid c3d-wood"><div class="c3d-lid-crest"><span>Cigario</span><small>PRIVATE ATELIER</small></div></div></div></div></div><div class="c3d-gallery-toolbar"><button type="button" data-c3d-toggle>Close lid</button><button type="button" data-c3d-reset>Reset view</button></div><div class="c3d-gallery-foot"><span>Drag to rotate · tap to open</span><strong>${stockCount} in ${e(selected.name)}</strong></div><div class="c3d-gallery-foot">Decorative 3D representation, not an exact physical arrangement or a true-to-scale model.</div></section>`;
}
function grandEntry(){
 const active=db.humidors.find(h=>h.id===st.grandFinishHumidorId)||db.humidors[0];
  const studio=window.CigarioGrandStudio?.get(active?.id)||{body:'earth'};
 const enabled=window.CigarioDisplay?.get()?.threeD===true;
 const body=String(studio.body||'earth');
 const image='assets/grand-humidor-'+e(body)+'-concept.webp';
 return `<section class="grand-entry"><div class="atelier-overline">ATELIER · GRAND HUMIDOR</div><div class="grand-concept-humidor"><img src="${image}" alt="Art-direction rendering for ${e(body)} cabinet style, not an interactive 3D model"><div class="grand-concept-overlay"><strong>Grand Humidor</strong><small>${enabled?'Optional interactive geometry study available':'3D interactions off · Full 2D inventory available'}</small></div></div><p class="grand-concept-caption">This is the approved visual reference. The new Studio offers an optional, separately labeled experimental 3D scene; the final photorealistic 3D model still requires visual and physical-device qualification.</p><div class="grand-enter"><button class="primary" data-go="studio">Customize Cabinet</button><button class="secondary" data-go="humidors">My Humidors</button></div></section>`;
}
function modeSwitch(view,scope){return `<div class="collection-switch" role="group" aria-label="Choose library presentation"><button type="button" data-library-view="library" data-library-scope="${scope}" aria-pressed="${view==='library'}">${icon('book',16)} Library</button><button type="button" data-library-view="3d" data-library-scope="${scope}" aria-pressed="${view==='3d'}">${icon('box',16)} 3D Library</button></div>`;}
function activeRoom(){return db.humidors.find(h=>h.id===st.activeHumidorId)||db.humidors[0]||null;}
function roomSummary(id){return collectionSpaces.summary(db,id);}
function demoFlag(){return collectionMode==='demo'?`<div class="sample-notice" role="status"><strong>Sample Collection</strong><span>Explore freely. These fictional holdings are isolated from My Collection.</span><button type="button" data-collection-switch="personal">Open My Collection</button></div>`:'';}
function personalLegacyNotice(){return collectionMode==='personal'&&db.lots.some(l=>/^demo-lot-\d+$/.test(l.id))?`<div class="legacy-record-notice" role="status">This library includes sample-ID records from an earlier Cigario build. They have been preserved, not moved or deleted. Review your holdings before relying on collection totals.</div>`:'';}
function collectionCard(h,view='library'){
 const info=roomSummary(h.id),count=info?.total||0;const wood=window.CigarioGrandStudio?.get(h.id)||{body:'earth'};
 return `<article class="collection-cabinet"><img src="assets/grand-humidor-${e(wood.body)}-concept.webp" alt="${e(h.name)} cabinet concept" loading="lazy"><div class="collection-card-detail"><strong>${e(h.name)}</strong><span>${count} in stock · ${info?.lots.length||0} active lots</span><small>${info?.shelves.length||0} recorded shelves${info?.unplaced.length?' · '+info.unplaced.length+' unplaced lots':''}</small><button type="button" class="primary" data-enter-humidor="${e(h.id)}" data-enter-view="${view}">Open ${view==='3d'?'3D Library':'Library'}</button></div></article>`;
}
function humidor(){
 const total=sumStock();return `${demoFlag()}${personalLegacyNotice()}<div class="collection-title"><div><div class="atelier-overline">YOUR COLLECTION · OFFLINE</div><h1 class="section-head">My Collection</h1><p>${db.humidors.length} humidors · ${total} recorded cigars</p></div><button type="button" class="compact-action" data-go="humidors">${icon('plus',16)} Humidors</button></div>${modeSwitch(st.collectionView,'collection')}
 <div class="collection-humidor-grid ${st.collectionView==='3d'?'mode-3d':''}">${db.humidors.map(h=>collectionCard(h,st.collectionView)).join('')}</div>
 ${st.collectionView==='3d'?`<div class="collection-explainer">Choose a humidor to explore its actual holdings in a 3D cabinet. Each cabinet has its own shelves and finish; no additional stock is created.</div>`:
 `<section class="collection-all-records"><div class="collection-overline"><h2>All recorded cigars</h2><span>${activeLots()} active lots</span></div><label class="search-field">${icon('search')}<input id="inventory-query" value="${e(st.inventoryQuery)}" placeholder="Search your holdings" aria-label="Search inventory"></label><div class="filter-scroll humidor-chips"><button class="chip ${st.humidorFilter==='all'?'selected':''}" data-humidor="all">All humidors</button>${db.humidors.map(h=>`<button class="chip ${st.humidorFilter===h.id?'selected':''}" data-humidor="${e(h.id)}">${e(h.name)}</button>`).join('')}</div><div id="inventory-results">${humidorResults()}</div></section>`}
 <button class="btn-plain" data-go="search">${icon('plus',16)} Add a cigar to your collection</button>`;
}
function roomLots(room){
 let rows=room.lots.filter(x=>st.roomTier==='all'||(st.roomTier==='unplaced'?!x.lot.shelfId:room.shelves.some(s=>s.shelf.tier===st.roomTier&&s.shelf.id===x.lot.shelfId)));
 const search=st.inventoryQuery.trim().toLowerCase();if(search)rows=rows.filter(x=>[findCigar(x.lot.cigarId).name,x.lot.location||'',x.lot.source||''].join(' ').toLowerCase().includes(search));return rows;
}
function roomLotsMarkup(room){const rows=roomLots(room);return `<div class="collection-records-header"><b>${rows.reduce((t,r)=>t+r.quantity,0)} cigars</b><span>${rows.length} active lots</span></div>${rows.length?`<div class="results">${rows.map(x=>`<div class="room-lot-row">${lotCard(x.lot)}<button type="button" class="compact-action" data-place-lot="${e(x.lot.id)}" aria-label="Change shelf for ${e(findCigar(x.lot.cigarId).name)}">${icon('box',15)} Assign shelf</button></div>`).join('')}</div>`:`<div class="empty">No holdings ${st.roomTier==='unplaced'?'awaiting placement':st.roomTier==='all'?'in this humidor':'on this cabinet level'}.</div>`}`;}
function roomLocationControls(room){return `<div class="room-locations"><div class="collection-overline"><h3>Recorded shelves</h3><button type="button" class="compact-action" data-show-shelf-form="1">Add shelf</button></div>${st.showShelfForm?`<form id="add-shelf-form" class="shelf-form"><input class="field" name="name" maxlength="50" placeholder="Shelf name (e.g. Middle tray)" required><select class="field" name="tier"><option value="top">Upper</option><option value="middle">Middle</option><option value="bottom">Lower</option></select><button type="submit" class="secondary">Create shelf</button></form>`:''}
 <div class="shelf-pills">${room.shelves.map(x=>`<button type="button" data-room-shelf="${e(x.shelf.id)}" aria-pressed="${st.activeShelfId===x.shelf.id}">${e(x.shelf.name)} <small>${e(x.shelf.tier)} · ${x.quantity}</small></button>`).join('')}${room.shelves.length?'':'<p class="subtle-note">No shelves defined yet. Add one and assign a lot to place it in 3D.</p>'}</div></div>`;}
function room3D(room){
 const interior=window.CigarioInteriorUI;
 const scene=interior?.render({db,room,state:st,esc:e,lookup:findCigar,boxesEngine})||'<p>Interior view unavailable.</p>';
 return `${scene}<div class="collection-explainer">The cabinet stays fixed while you browse. Every 3D cigar is linked to an existing inventory lot; unassigned stock is never fabricated. The original recorded shelf filters remain available below.</div>
 <div class="shelf-pills"><button type="button" data-room-tier="all" aria-pressed="${st.roomTier==='all'}">All holdings</button>${collectionSpaces.VALID_TIERS.map(t=>`<button type="button" data-room-tier="${t}" aria-pressed="${st.roomTier===t}">${{top:'Upper',middle:'Middle',bottom:'Lower'}[t]}</button>`).join('')}</div>
 <div class="collection-records" id="room-results">${roomLotsMarkup(room)}</div>`;
}
function humidorRoom(){
 const h=activeRoom();if(!h)return '<div class="empty">Create a humidor to begin.</div>';
 const room=roomSummary(h.id);if(!room)return '<div class="empty">Humidor not found.</div>';
 return `${demoFlag()}<div class="room-header"><div class="atelier-overline">MY COLLECTION / ${e(h.name)}</div><h1>${e(h.name)}</h1><p>${room.total} cigars · ${room.lots.length} active lots · ${(h.boxes||[]).length}/30 cigar boxes</p><div class="room-actions"><button type="button" class="compact-action" data-room-design="1">${icon('note',15)} Customize this cabinet</button></div></div>
 ${modeSwitch(st.roomView,'room')}
 ${st.roomView==='3d'?room3D(room):`<section class="collection-standard"><div class="room-standard-stats"><strong>${room.total}</strong><span>Recorded cigars in ${e(h.name)}</span></div><label class="search-field">${icon('search')}<input id="inventory-query" value="${e(st.inventoryQuery)}" placeholder="Search this humidor" aria-label="Search this humidor"></label><div class="shelf-pills"><button type="button" data-room-tier="all" aria-pressed="${st.roomTier==='all'}">All shelves</button>${collectionSpaces.VALID_TIERS.map(t=>`<button type="button" data-room-tier="${t}" aria-pressed="${st.roomTier===t}">${{top:'Upper',middle:'Middle',bottom:'Lower'}[t]}</button>`).join('')}<button type="button" data-room-tier="unplaced" aria-pressed="${st.roomTier==='unplaced'}">Unplaced · ${room.unplacedQuantity}</button></div><div id="room-results">${roomLotsMarkup(room)}</div></section>`}
 ${roomLocationControls(room)}
 ${st.placingLotId?(()=>{const l=db.lots.find(x=>x.id===st.placingLotId&&x.humidorId===h.id),available=l?stock(l.id):0;return l&&available>0?`<form id="place-lot-form" class="room-place-editor"><div class="collection-overline"><h3>Assign shelf</h3><button type="button" class="compact-action" data-place-cancel="1">Cancel</button></div><p>${e(findCigar(l.cigarId).name)} · ${available} available</p><label class="form-label" for="place-shelf">Recorded shelf</label><select class="field" id="place-shelf" name="shelfId" required>${room.shelves.map(x=>`<option value="${e(x.shelf.id)}" ${st.activeShelfId===x.shelf.id?'selected':''}>${e(x.shelf.name)} · ${e(x.shelf.tier)}</option>`).join('')}</select><label class="form-label" for="place-count">Quantity to place</label><input id="place-count" class="field" name="quantity" type="number" min="1" max="${available}" step="1" value="${available}" required><button type="submit" class="primary" ${room.shelves.length?'':'disabled'}>Save shelf placement</button>${room.shelves.length?'':'<p>Create a shelf first, then place this lot.</p>'}</form>`:'';})():''}
 <div class="room-placement"><h3>Place a cigar in this humidor</h3><p>Select a recorded lot and a shelf. You can move part of a box without losing its stock history.</p>${room.unplaced.length?`<div class="room-place-list">${room.unplaced.map(x=>`<button type="button" data-place-lot="${e(x.lot.id)}"><strong>${e(findCigar(x.lot.cigarId).name)}</strong><span>${x.quantity} · Assign shelf</span></button>`).join('')}</div>`:`<p class="subtle-note">All active holdings with recorded shelf assignments are placed.</p>`}</div>
 <button type="button" class="btn-plain" data-go="search">${icon('plus',17)} Add a cigar</button>`;
}
function grandStudio(){
 const engine=window.CigarioGrandStudio;
 if(!engine)return `<p class="subtitle">The offline presentation module is unavailable.</p>`;
 const chosen=db.humidors.find(h=>h.id===st.grandFinishHumidorId)||db.humidors[0];const hid=chosen?.id||'hum-main';
  if(chosen)st.grandFinishHumidorId=hid;
  const p=engine.get(hid),defs=engine.definitions;
  if(!window.CigarioDisplay?.get()?.threeD)st.cabinetPreviewMode='concept';
  const stored=db.lots.filter(l=>l.humidorId===hid&&stock(l.id)>0);
  const kept=stored.reduce((sum,l)=>sum+Math.max(0,stock(l.id)),0);
  const locations=[...stored.reduce((m,l)=>{const label=String(l.location||'').trim()||'Unassigned';m.set(label,(m.get(label)||0)+stock(l.id));return m;},new Map())].sort((a,b)=>a[0].localeCompare(b[0]));
  const locationsPanel=`<section class="grand-inventory-locations"><div class="grand-inventory-head"><strong>Recorded storage locations</strong><small>From your local inventory · separate from decorative 3D shelves</small></div><div class="grand-inventory-pills">${locations.length?locations.map(([label,n])=>`<button type="button" data-cabinet-location="${e(label)}" aria-label="View inventory in ${e(label)}"><span>${e(label)}</span><strong>${n}</strong></button>`).join(''):'<p>No occupied shelf locations recorded yet.</p>'}</div></section>`;
 const group=(title,key,opts,labels)=>`<section class="grand-control"><h2>${title}</h2><div class="grand-pills" role="group" aria-label="${title}">${opts.map((id,i)=>`<button type="button" class="grand-pill" data-studio-set="${key}" data-studio-value="${id}" aria-pressed="${p[key]===id}">${labels?.[i]||id.replaceAll('-',' ')}</button>`).join('')}</div></section>`;
 const cigar=findCigar(st.grandPhotoCigarId),userImage=engine.photo(cigar.id),coverImage=userImage||'assets/'+(cigar.image||'hero-maduro.webp');
  const sample=()=>`<div class="grand-wood-sample" role="img" aria-label="${e(engine.woods.find(w=>w.id===p.wood)?.name||'Wood')} material sample in stain ${e(p.stain)}" data-wood="${e(p.wood)}" style="--wood-stain:${e(p.stain)};--wood-grain:${Number(p.grain)/100};--wood-sheen:${Number(p.sheen)/100}"><span class="grand-wood-crest">CIGARIO <small>CABINET FINISH</small></span></div>`;
  const woods=engine.woods.map(w=>`<button class="grand-wood-choice" type="button" data-studio-wood="${e(w.id)}" aria-pressed="${p.wood===w.id}"><span class="grand-wood-chip" data-wood="${e(w.id)}" style="--wood-stain:${e(w.stain)}"></span><strong>${e(w.name)}</strong><small>${e(w.note)}</small></button>`).join('');
  const stainOptions=engine.stains.map(t=>`<button type="button" class="grand-stain-swatch" data-studio-stain="${e(t.hex)}" aria-label="${e(t.name)} stain" aria-pressed="${p.stain===t.hex}" title="${e(t.name)}" style="--swatch:${e(t.hex)}"></button>`).join('');
 return `<div class="grand-intro"><div class="atelier-overline">GRAND HUMIDOR · ATELIER</div><h1>Design your collection.</h1><p>Four cabinet concepts, eight wood finishes, personalized color stains and individual humidor settings. An opt-in interactive modeling study is available; the final photorealistic GLB remains quality-gated.</p></div>
 <div class="grand-preview-switch" role="group" aria-label="Grand Humidor presentation"><button type="button" data-cabinet-mode="concept" aria-pressed="${st.cabinetPreviewMode!=='live'}">Approved concept<small>Photoreal art direction</small></button><button type="button" data-cabinet-mode="live" aria-pressed="${st.cabinetPreviewMode==='live'}">Interactive 3D<small>Experimental geometry</small></button></div>
 ${st.cabinetPreviewMode==='live'&&window.CigarioDisplay?.get()?.threeD===true ? `<section class="grand-live-stage" id="grand-live-stage" aria-label="Optional three-dimensional cabinet study"><div class="grand-live-top"><span>GALLERY MODEL · EXPERIMENTAL</span><span>OFFLINE</span></div><canvas tabindex="0" role="img" aria-label="Decorative interactive 3D cabinet. Drag to rotate, arrow keys to orbit, or use nearby buttons."></canvas><img class="grand-live-fallback" src="assets/grand-humidor-${e(p.body)}-concept.webp" alt="Approved cabinet concept illustration when 3D graphics are unavailable"><div class="grand-live-actions"><button type="button" data-cabinet-action="left" aria-pressed="false">Open left door</button><button type="button" data-cabinet-action="right" aria-pressed="false">Open right door</button><button type="button" data-cabinet-action="both" aria-pressed="false">Open both</button><button type="button" data-cabinet-action="reset">Reset view</button></div><div class="grand-gallery-shelf"><div class="grand-gallery-title">Focus decorative gallery shelf</div><div class="grand-gallery-options" role="group" aria-label="Inspect illustrated cabinet shelf"><button type="button" data-cabinet-shelf="top" aria-pressed="false">Upper</button><button type="button" data-cabinet-shelf="middle" aria-pressed="false">Middle</button><button type="button" data-cabinet-shelf="bottom" aria-pressed="false">Lower</button></div><span data-cabinet-focus-label aria-live="polite">Whole cabinet · decorative shelf focus</span></div><div class="grand-live-meta"><strong>${kept} in ${e(chosen?.name||'My Humidor')} · Actual stock</strong><span data-cabinet-status>Decorative shelves &amp; meter · not exact inventory or sensor readings</span></div></section>${locationsPanel}<p class="grand-live-note">This is a real-time, original WebGL geometry study — <b>not</b> the approved photorealistic GLB. Decorative cigars do not represent your exact inventory. Use the concept tab if your device cannot display 3D; your collection is unchanged.</p>` : `<section class="grand-showcase"><img src="assets/grand-humidor-${e(p.body)}-concept.webp" alt="Noninteractive art direction of the ${e(p.body)} cabinet"><div class="grand-image-label"><span>APPROVED ART DIRECTION<br>NOT INTERACTIVE 3D</span><span>${e(defs.find(x=>x.id===p.body)?.name||'Grand Humidor')}</span></div></section><p class="grand-concept-caption">This static artwork is the approved visual target, not an interactive 3D mesh. The gallery study is optional and does not replace this reference.</p>`}
 <div class="grand-step">01 — HUMIDOR BODY</div><div class="grand-materials">${defs.map(d=>`<button type="button" class="grand-material" aria-pressed="${p.body===d.id}" data-studio-set="body" data-studio-value="${e(d.id)}"><img loading="lazy" src="assets/grand-humidor-${e(d.id)}-concept.webp" alt="${e(d.name)} preview"><strong>${e(d.name)}</strong><small>${e(d.material)}</small></button>`).join('')}</div>
 <div class="grand-step">02 — YOUR WOOD FINISH</div>
  <section class="grand-control"><h2>Customize this humidor</h2><p>Each humidor has its own saved cabinet finish. Your inventory records never change.</p><label for="grand-finish-humidor" class="form-label">Choose humidor</label><select id="grand-finish-humidor" class="field">${db.humidors.map(h=>`<option value="${e(h.id)}" ${h.id===hid?'selected':''}>${e(h.name)}</option>`).join('')}</select></section>
  <section class="grand-control"><h2>Wood species</h2><p>Choose a textured wood finish. This is a live material sample; the cabinet image above remains approved concept artwork.</p><div class="grand-wood-grid">${woods}</div>${sample()}</section>
  <section class="grand-control"><h2>Custom stain color</h2><div class="grand-stain-row">${stainOptions}</div><label for="grand-stain-color" class="form-label">Personalized stain <span id="grand-stain-value">${e(p.stain.toUpperCase())}</span></label><input type="color" id="grand-stain-color" value="${e(p.stain)}" aria-label="Custom wood stain color"><p class="grand-photo-help">Color is blended with the visible wood grain, not painted over it.</p>
  <label for="grand-grain" class="form-label">Grain depth · <span id="grand-grain-value">${p.grain}%</span></label><input type="range" id="grand-grain" min="0" max="100" step="5" value="${p.grain}">
  <label for="grand-sheen" class="form-label">Finish sheen · <span id="grand-sheen-value">${p.sheen}%</span></label><input type="range" id="grand-sheen" min="0" max="100" step="5" value="${p.sheen}"><button type="button" class="secondary grand-finish-reset" data-studio-reset-humidor="1">Reset this humidor finish</button></section>
  <div class="grand-step">03 — MATERIALS & LIGHTING</div>
 ${group('Glass doors','glass',engine.choices.glass,['Crystal clear','Low-iron','Smoked'])}
 ${group('Hardware','hardware',engine.choices.hardware,['Brushed luxury gold','Aged brass','Graphite'])}
 ${group('Interior lighting','lighting',engine.choices.lighting,['Atelier warm','Gallery neutral','Soft amber'])}
 <div class="grand-step">04 — COLLECTION DISPLAY</div>
 ${group('Shelf presentation','layout',engine.choices.layout,['Classic trays','Gallery slots','Minimal'])}
 ${group('Cigar cover style','cover',engine.choices.cover,['Your photo','Box / lid face','Stock 3D cigar'])}
 ${group('Default wrapper tone','wrapper',engine.choices.wrapper,['Claro','Connecticut','Colorado','Habano','Maduro','Oscuro'])}
 ${group('Band treatment','band',engine.choices.band,['Classic','Heritage','Minimal'])}
 <section class="grand-control"><h2>Private cover photography</h2><p>Use a cigar photo taken on your phone. A compressed local copy is stored with the installation and included in your optional .cigario backup.</p><label for="grand-cover-cigar" class="form-label">Cigar for cover photo</label><select class="field" id="grand-cover-cigar">${catalog.map(c=>`<option value="${e(c.id)}" ${st.grandPhotoCigarId===c.id?'selected':''}>${e(c.name)}</option>`).join('')}</select><div class="grand-preview-cover"><img alt="Local user photo or illustrative stock cover" src="${e(coverImage)}"><div><strong>${e(cigar.name)}</strong><p>${userImage?'Your private cover photo':'Illustrative stock cover until you add a photo'}</p></div></div><label class="grand-photo-input">${icon('camera',17)} Choose a saved cover photo<input type="file" id="grand-cover-upload" accept="image/jpeg,image/png,image/webp" aria-label="Choose cover image"></label>${userImage?'<button class="secondary" data-studio-photo-clear="1">Remove private cover photo</button>':''}<div class="grand-photo-help">JPG, PNG or WebP up to 7 MB. Take a photo with your Camera first, then choose it here. Optimized locally; photos are not uploaded and are not automatically associated with public cigar records.</div></section>
 <div class="grand-status"><span>${icon('shield',22)}</span><div><b>Quality gate active.</b> The experimental WebGL geometry study is not the final photorealistic GLB. Production 3D still requires approved rigging, PBR materials, visual review, accessibility checks and physical-phone performance tests. The current inventory remains fully usable in 2D.</div></div>
 <button class="secondary" data-studio-reset="1">Restore presentation defaults</button><button class="btn-plain" data-go="humidor-room">Return to this humidor</button>`;
}
function humidors(){return `<h1 class="section-head">My Humidors</h1><p class="subtitle">Create distinct storage spaces. Every acquisition belongs to one humidor, with an optional shelf or tray.</p><div class="humidor-list">${db.humidors.map(h=>{const lots=db.lots.filter(l=>l.humidorId===h.id),total=lots.reduce((sum,l)=>sum+stock(l.id),0);return `<section class="humidor-card"><div class="humidor-head"><span class="humidor-badge">${icon('box',22)}</span><span><strong>${e(h.name)}</strong><small>${total} in stock · ${lots.length} historical lots</small>${h.notes?`<small>${e(h.notes)}</small>`:''}</span></div><button class="compact-action" data-enter-humidor="${e(h.id)}" data-enter-view="library">Open library</button>${st.renameId===h.id?`<form class="compact-form" data-rename-form="${e(h.id)}"><input name="name" class="field" value="${e(h.name)}" maxlength="50" required><button class="secondary" type="submit">Save name</button></form>`:`<div class="humidor-actions"><button data-rename="${e(h.id)}" class="secondary">${icon('note',16)} Rename</button><button data-remove-humidor="${e(h.id)}" class="secondary" ${lots.length?'disabled':''}>Delete</button></div>`}</section>`;}).join('')}</div><form class="cream-panel" id="humidor-form"><h3>Create a humidor</h3><label class="form-label" for="hum-name">Humidor name</label><input class="field" id="hum-name" name="name" maxlength="50" placeholder="e.g. Office Humidor" required><label class="form-label" for="hum-notes">Description (optional)</label><input class="field" id="hum-notes" name="notes" maxlength="120" placeholder="Location or purpose"><button class="primary" type="submit">${icon('plus',18)} Add Humidor</button></form><p class="subtle-note">A humidor containing current or historical lots cannot be deleted; this protects the provenance trail.</p>`;}
function timeline(l){const items=eventsFor(l.id).slice().sort((a,b)=>b.date.localeCompare(a.date));return `<div class="timeline">${items.map(x=>`<div class="timeline-item"><span class="timeline-dot"></span><time>${datefmt(x.date)}</time><strong class="${x.delta<0?'negative':''}">${x.delta>0?'+':''}${x.delta}</strong><span>${e(x.kind)}<small>${e(x.source||'')}</small></span></div>`).join('')}</div>`;}
function tabOverview(l,c){const reviews=db.reviews.filter(r=>r.cigarId===c.id).slice().reverse(),r=reviews[0];return `<div class="review-title"><h3>My Review</h3><span class="stars">${r?'★'.repeat(r.rating)+'☆'.repeat(5-r.rating):'☆☆☆☆☆'}<b>${r?r.rating+'.0':'—'}</b></span></div><p class="detail-description">${r?e(r.text):'No review yet. Add a private tasting note in the Journal tab.'}</p><div class="tag-row">${c.notes.map(n=>`<span>${e(n)}</span>`).join('')}</div><button class="primary" data-consume="${e(l.id)}" ${stock(l.id)<1?'disabled':''}>${icon('minus')} Record one consumed</button><div class="secondary-actions"><button data-review-tab="journal">${icon('note',15)} Add note</button><button data-review-tab="history">${icon('clock',15)} History</button></div><div class="lot-operations"><button class="compact-action" data-go="edit">${icon('note',16)} Edit details</button><button class="compact-action" data-go="transfer" ${stock(l.id)<=0?'disabled':''}>${icon('next',16)} Transfer</button><button class="compact-action" data-go="adjust">${icon('filter',16)} Adjust</button></div><h3>Recent stock history</h3>${timeline(l)}`;}
function tabJournal(l,c){const list=db.reviews.filter(r=>r.cigarId===c.id).slice().reverse();return `<h3>Private tasting journal</h3><div class="rating-row">${[1,2,3,4,5].map(n=>`<button aria-label="${n} star rating" data-rate="${n}" class="${n<=st.reviewRating?'on':''}">${n<=st.reviewRating?'★':'☆'}</button>`).join('')}</div><div class="review-tabs journal-modes">${['quick','detailed'].map(mode=>`<button class="${st.reviewMode===mode?'on':''}" data-review-mode="${mode}">${mode==='quick'?'Quick entry':'Advanced entry'}</button>`).join('')}</div><form id="review-form"><label class="form-label" for="review-text">Private note</label><textarea id="review-text" name="review" class="field" placeholder="Personal observations…" required maxlength="1500"></textarea>${st.reviewMode==='detailed'?`<div class="advanced-journal"><p class="mini-intro">Optional structured observations</p><label class="form-label">First third</label><textarea class="field" name="first" maxlength="500" placeholder="Early observations"></textarea><label class="form-label">Middle third</label><textarea class="field" name="middle" maxlength="500" placeholder="Middle observations"></textarea><label class="form-label">Final third</label><textarea class="field" name="final" maxlength="500" placeholder="Final observations"></textarea><label class="form-label">Draw</label><select class="field" name="draw"><option>Not assessed</option><option>Easy</option><option>Moderate</option><option>Tight</option></select><label class="form-label">Construction</label><select class="field" name="construction"><option>Not assessed</option><option>Even</option><option>Variable</option><option>Uneven</option></select></div>`:''}<button class="primary" type="submit" style="margin-top:12px">Save private review</button></form><h3>Past entries</h3>${list.length?list.map(r=>`<div class="journal-entry"><strong>${datefmt(r.date)} · ${r.rating}/5 ${r.mode==='detailed'?'· Detailed':''}</strong><p>${e(r.text)}</p>${r.thirds?`<div class="review-thirds">${[['First',r.thirds.first],['Middle',r.thirds.middle],['Final',r.thirds.final]].filter(([,v])=>v).map(([label,v])=>`<p><b>${label} third:</b> ${e(v)}</p>`).join('')}</div>`:''}</div>`).join(''):'<p class="note-text">No entries yet.</p>'}`;}
function tabHistory(l,c){return `<h3>Stock & Provenance</h3>${timeline(l)}<div class="facts"><div><b>Acquired</b><span>${datefmt(l.acquired)}</span></div><div><b>Source</b><span>${e(l.source)}</span></div><div><b>Storage</b><span>${e(locLabel(l))}</span></div><div><b>Format</b><span>${e(l.format)}</span></div><div><b>Price paid</b><span>${l.price===null?'Not recorded':USD(l.price)}</span></div>${l.allocatedCost!==undefined&&l.allocatedCost!==null?`<div><b>Allocated transfer basis*</b><span>${USD(l.allocatedCost)}</span></div>`:''}<div><b>MSRP of stock*</b><span>${c.msrp===null?'Not verified':USD(stock(l.id)*c.msrp)}</span></div>${l.originLotId?`<div><b>Transferred from</b><span>${e(l.originLotId)}</span></div>`:''}</div>${l.notes?`<p class="detail-description">${e(l.notes)}</p>`:''}<p class="fineprint">*Illustrative MSRP, not market value or an appraisal. Audit notes are owner-entered, not third-party verification.</p>`;}
function lot(){const l=currentLot();if(!l)return '<div class="empty">Inventory lot not found.</div>';const c=findCigar(l.cigarId),n=stock(l.id);return `${detailHero(c,true)}<div class="cream-panel"><div class="review-tabs">${['overview','journal','history'].map(t=>`<button class="${st.reviewTab===t?'on':''}" data-review-tab="${t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div><div class="lot-stats"><span><strong>${n}</strong><small>In stock</small></span><span><strong>${datefmt(l.acquired)}</strong><small>Acquired</small></span><span><strong>${e(locLabel(l))}</strong><small>Location</small></span></div>${st.reviewTab==='overview'?tabOverview(l,c):st.reviewTab==='journal'?tabJournal(l,c):tabHistory(l,c)}</div>`;}
function edit(){const l=currentLot();if(!l)return '<div class="empty">Lot not found</div>';return `<div class="cream-panel"><div class="product-strip">${photo(findCigar(l.cigarId))}<div><strong>${e(findCigar(l.cigarId).name)}</strong><small>Metadata changes will be recorded in history</small></div></div><form id="edit-form"><label class="form-label">Date acquired</label><input class="field" type="date" name="acquired" value="${e(l.acquired)}" required><label class="form-label">Format</label><select class="field" name="format">${['Single','Pack','Box'].map(x=>`<option ${l.format===x?'selected':''}>${x}</option>`).join('')}</select><label class="form-label">Total paid (USD)</label><input class="field" type="number" name="price" min="0" step="0.01" value="${l.price===null?'':(l.price/100).toFixed(2)}"><label class="form-label">Acquisition source</label><input class="field" name="source" maxlength="120" value="${e(l.source)}"><label class="form-label">Shelf / tray</label><input class="field" name="location" maxlength="80" value="${e(l.location)}"><label class="form-label">Notes</label><textarea class="field" name="notes" maxlength="500">${e(l.notes||'')}</textarea><label class="form-label">Reason for correction</label><input class="field" name="reason" required maxlength="180" minlength="3" placeholder="e.g. Corrected entry date"><button class="primary" type="submit">Save corrected details</button></form></div><p class="subtle-note">Use Transfer to change humidors and Adjust to correct stock. Neither silently rewrites history.</p>`;}
function transfer(){const l=currentLot();if(!l)return '<div class="empty">Lot not found</div>';const others=db.humidors.filter(h=>h.id!==l.humidorId);return `<div class="cream-panel"><h3>Move between humidors</h3><p class="detail-description">${e(findCigar(l.cigarId).name)} · ${stock(l.id)} in stock at ${e(locLabel(l))}</p>${!others.length?'<p>Create another humidor first.</p>':`<form id="transfer-form"><label class="form-label">Destination humidor</label><select class="field" name="destination">${others.map(h=>`<option value="${e(h.id)}">${e(h.name)}</option>`).join('')}</select><label class="form-label">Quantity to move</label><input class="field" type="number" name="quantity" min="1" max="${stock(l.id)}" value="${stock(l.id)}" required><label class="form-label">Destination shelf / tray</label><input class="field" name="location" maxlength="80" placeholder="Optional"><label class="form-label">Transfer note</label><input class="field" name="note" maxlength="180" placeholder="Optional"><button class="primary" type="submit">${icon('next',18)} Record transfer</button></form>`}</div><p class="subtle-note">Partial transfers create a linked child lot and paired stock events. The source acquisition remains traceable.</p>`;}
function adjust(){const l=currentLot();if(!l)return '<div class="empty">Lot not found</div>';return `<div class="cream-panel"><h3>Correct inventory count</h3><p class="detail-description">Recorded stock: <strong>${stock(l.id)}</strong> · ${e(findCigar(l.cigarId).name)}</p><form id="adjust-form"><label class="form-label">Adjustment (signed quantity)</label><input class="field" type="number" step="1" name="delta" placeholder="+2 or -1" required><label class="form-label">Reason for adjustment</label><textarea class="field" name="reason" minlength="3" maxlength="250" placeholder="Required explanation" required></textarea><button class="primary" type="submit">Record stock correction</button></form></div><p class="subtle-note">The original acquisition record will not be erased. A dated correction event is appended.</p>`;}
function journal(){
 const list=db.reviews.slice().reverse();st.journalPage=Math.min(Math.max(0,st.journalPage),Math.max(0,list.length-1));
 const r=list[st.journalPage];const c=r?findCigar(r.cigarId):null;
 return `<div class="atelier-overline" style="margin:8px 3px 10px">Your private notebook</div><h1 class="section-head">My Journal</h1><p class="subtitle">A record of experiences, thoughtfully preserved.</p><section class="journal-book" aria-label="Private journal notebook">${r?`<article class="journal-page" id="journal-page" aria-label="Page ${st.journalPage+1} of ${list.length}"><div class="journal-book-top"><span>CIGARIO · ATELIER</span><span>${e(r.mode==='detailed'?'FULL ENTRY':'PERSONAL NOTE')}</span></div><div class="journal-book-date">${datefmt(r.date)}</div><h2 class="journal-book-title">${e(c.name)}</h2><div class="journal-book-stars" aria-label="Rating ${r.rating} of five">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div><div class="journal-book-text">${e(r.text)}</div>${r.thirds&&r.mode==='detailed'?`<div class="journal-book-text" style="font-size:calc(12px * var(--cigario-reader-scale))"><b>First third:</b> ${e(r.thirds.first||'—')}<br><b>Middle:</b> ${e(r.thirds.middle||'—')}<br><b>Final third:</b> ${e(r.thirds.final||'—')}</div>`:''}<div class="journal-paper-foot"><span>Private · ${e(r.mode==='detailed'?'Detailed':'Quick')}</span>${db.lots.some(l=>l.id===r.lotId)?`<button data-lot="${e(r.lotId)}">Inventory record ↗</button>`:'<span>Personal note</span>'}</div></article>`:'<div class="journal-book-empty">Your notebook is awaiting its first page. Open a cigar in your humidor, then add a tasting note.</div>'}<div class="journal-book-tools"><button data-journal-turn="prev" ${st.journalPage<=0?'disabled':''} aria-label="Previous journal page">← Previous</button><span id="journal-page-count" aria-live="polite">${list.length?st.journalPage+1:0} / ${list.length}</span><button data-journal-turn="next" ${st.journalPage>=list.length-1?'disabled':''} aria-label="Next journal page">Next →</button></div></section><p class="subtitle" style="text-align:center;margin-top:16px">${list.length} private journal ${list.length===1?'entry':'entries'} · Swipe or turn pages to explore</p>`;
}
function scan(){return `<h1 class="section-head">Scan a Cigar Band</h1><p class="subtitle">Recognition remains a future feature. This build works fully offline with manual lookup and no cloud inference fees.</p><div class="scanner-stage"><div class="scanner-outline"><b>⌗</b> LOCAL IMAGE MATCHING NOT ENABLED</div></div><p class="scanner-help">When implemented, the scanner will suggest likely matches and ask for confirmation. No photo is transmitted or stored in this prototype.</p><button class="primary" data-go="search">${icon('search')} Search catalog manually</button>`;}
function account(){const readiness=window.CigarioIntegration?.counts(db);return `<section class="collection-vault-switch"><div class="atelier-overline">COLLECTION SPACE</div><h2>${collectionMode==='demo'?'Sample Collection':'My Private Collection'}</h2><p>${collectionMode==='demo'?'Sample cigar holdings are separate from your personal library.':'Your personal library is stored locally and never mixed with example inventory.'}</p><button type="button" class="secondary" data-collection-switch="${collectionMode==='demo'?'personal':'demo'}">${collectionMode==='demo'?'Switch to My Collection':'Explore Sample Collection'}</button></section><h1 class="section-head">This Installation</h1><article class="info-card"><h3>Private installation vault</h3><p>No cloud account is required. Your collection belongs to this installation until you decide to save or restore a portable Cigario file. No Cigario server is contacted.</p><p><strong>${sumStock()} cigars</strong> · ${db.lots.length} lots · ${db.humidors.length} humidors · ${db.reviews.length} journal entries</p></article><article class="info-card appearance-account"><div><h3>Atelier Collections</h3><strong>${e(window.CigarioThemes?.list().find(t=>t.id===window.CigarioThemes?.saved())?.name||'Cigario Earth')}</strong><small>Four luxury finishes · offline and private</small></div><button class="secondary" data-go="appearance" aria-label="Choose Cigario theme">${icon('note',16)} Explore</button></article><article class="info-card appearance-account"><div><h3>Appearance & Reading</h3><strong>Tailored to your eyes</strong><small>Text size · density · motion · material depth</small></div><button class="secondary" data-go="reading" aria-label="Reading and display settings">${icon('note',16)} Adjust</button></article><article class="info-card appearance-account"><div><h3>Grand Humidor Studio</h3><strong>Materials & optional 3D study</strong><small>Eight wood grains · live 3D study · private cover photos</small></div><button class="secondary" data-go="studio">Customize</button></article><article class="info-card"><h3>Save your Cigario collection</h3><p>Choose Files, Downloads, Drive or any storage location offered by Android. A portable .cigario file preserves your complete offline collection and appearance settings. You control when to back it up.</p><button class="secondary" data-go="backup">${icon('export',17)} Save / Restore Collection</button></article><article class="info-card"><h3>Future connection readiness</h3><p><strong>Offline only</strong> · ${readiness?.pending??0} local revisions waiting for future account review. No server calls are made.</p><p>The app retains its record identifiers and stock history. Fictional catalog entries cannot be uploaded as verified records.</p><button class="secondary" data-go="readiness">${icon('shield',17)} Integration readiness</button></article><article class="info-card"><h3>Prototype controls</h3><p>All catalog entries are fictional. Age declaration is not identity verification. Cloud sync, image recognition and native device security are not active.</p>${collectionMode==='demo'?'<button class="secondary" data-reset="1">Restore sample data</button>':'<p>Your personal records are never replaced by a demo reset.</p>'}</article>`;}
function appearance(){
 const themes=window.CigarioThemes;
 if(!themes)return '<p class="subtitle">Theme system unavailable.</p>';
 const selected=themes.current();
 const saved=themes.saved();
 const cards=themes.list().map(t=>`<button type="button" class="theme-card" data-preview-theme="${e(t.id)}" data-swatch-theme="${e(t.id)}" role="radio" aria-checked="${selected===t.id}" aria-label="Preview ${e(t.name)}" title="${e(t.desc)}"><span class="theme-sample"><span class="theme-sample-head"><span>Cigario</span></span><span class="theme-sample-stat">MY HUMIDOR <strong>87</strong></span><span class="theme-sample-item"><i></i><span><b></b><small></small></span></span></span><span class="theme-card-copy"><strong>${e(t.name)}</strong><span>${e(t.edition)}</span></span></button>`).join('');
 return `<p class="appearance-kicker">Personalize your atelier</p><h1 class="section-head">A collection of finishes.</h1><p class="appearance-lead">Four exquisite materials, one unforgettable Cigario experience. Preview a finish instantly. Your cigar photographs and private records never change.</p><div class="appearance-current" aria-live="polite"><div><span>Currently previewing</span><strong id="theme-selected-name">${e(themes.list().find(t=>t.id===selected).name)}</strong></div><span id="theme-save-state">${selected===saved?'Saved finish':'Unsaved preview'}</span></div><div class="appearance-grid" role="radiogroup" aria-label="Cigario theme collections">${cards}</div><p class="appearance-note" id="theme-selection-description">${e(themes.list().find(t=>t.id===selected).desc)} This preference is saved on this device; it never alters collection data.</p><div class="appearance-actions"><button class="secondary" data-reset-theme="1">Restore Cigario Earth</button><button class="btn-plain" data-cancel-theme="1">Cancel preview</button></div>`;
}
function showThemePreview(id){
 const engine=window.CigarioThemes;
 if(!engine)return;
 const themeId=engine.preview(id);
 document.querySelectorAll('[data-preview-theme]').forEach(el=>el.setAttribute('aria-checked',String(el.dataset.previewTheme===themeId)));
 const theme=engine.list().find(t=>t.id===themeId);
 const name=document.getElementById('theme-selected-name');if(name)name.textContent=theme.name;
 const info=document.getElementById('theme-selection-description');if(info)info.textContent=theme.desc+' This preference is saved on this device; it never alters collection data.';
 const status=document.getElementById('theme-save-state');if(status)status.textContent=themeId===engine.saved()?'Saved finish':'Unsaved preview';
}
function reading(){
 const p=window.CigarioDisplay?.get();if(!p)return '<p>Reading settings unavailable.</p>';
 return `<p class="appearance-kicker">The art of comfortable reading</p><h1 class="section-head">Appearance & Reading</h1><p class="appearance-lead">Make every page yours. These settings remain private to this device and never change your inventory data.</p><section class="reading-panel"><h2>Reading preferences</h2><div class="reading-field"><label for="pref-text-size">Text size <span class="reading-value" id="pref-text-value">${Math.round(p.textSize)}%</span></label><input id="pref-text-size" type="range" min="85" max="135" step="5" value="${Math.round(p.textSize)}" data-pref="textSize" aria-label="Journal text size"><p>Affects your tasting notebook and writing area, not cigar images.</p></div><div class="reading-field"><label>Information density</label><div class="reading-segments" role="group" aria-label="Information density">${['comfortable','standard','compact'].map(d=>`<button type="button" data-density="${d}" aria-pressed="${p.density===d}">${d[0].toUpperCase()+d.slice(1)}</button>`).join('')}</div><p>More breathing space or more collection records per screen.</p></div><div class="reading-field"><label for="pref-materials">Material richness <span class="reading-value" id="pref-materials-value">${p.materials}%</span></label><input id="pref-materials" type="range" min="0" max="100" step="10" value="${p.materials}" data-pref="materials"><p>Controls the intensity of each theme's background material.</p></div><div class="reading-field reading-toggle"><span><label for="pref-reduce">Reduce animation</label><p>Calmer, simpler transitions; also follows your phone setting.</p></span><input id="pref-reduce" type="checkbox" data-pref="motion" ${p.motion==='reduce'?'checked':''}></div><div class="reading-field reading-toggle"><span><label for="pref-contrast">Higher contrast</label><p>Sharper focus treatment and improved control visibility.</p></span><input id="pref-contrast" type="checkbox" data-pref="contrast" ${p.contrast?'checked':''}></div><div class="reading-field reading-toggle"><span><label for="pref-3d">Interactive 3D presentation</label><p>Preference is saved now. Stores your preference for the qualified 3D renderer. An opt-in experimental gallery model is available from Grand Humidor Studio; the approved concept is still the default. Your inventory is unchanged.</p></span><input id="pref-3d" type="checkbox" data-pref="threeD" ${p.threeD?'checked':''}></div><div class="reading-preview" id="reading-preview">The finest collections deserve a remarkable story. Every page, elegantly preserved.</div></section><button class="secondary" style="margin-bottom:22px" data-reset-display="1">Restore reading defaults</button>`;
}
function readiness(){const report=window.CigarioIntegration?.manifest(db);return `<div class="atelier-overline" style="margin:8px 3px 10px">Future server connection</div><h1 class="section-head">Integration Readiness</h1><article class="info-card"><h3>Device mode: offline</h3><p>Inventory editing and journaling work locally. No credentials, user account, cloud service, API key, or server is contacted in this build.</p><p><strong>${report?.lots??0} lots</strong> · ${report?.events??0} stock events · ${report?.reviews??0} journal entries · ${report?.pending??0} pending local revisions</p></article><article class="info-card"><h3>Connection requirements</h3><p>Before linking an account: establish an authenticated server session, verify each cigar against a published catalog record, review the proposed import, and pass private-data and conflict tests.</p><p>Current demo catalog mapping gaps: <strong>${report?.unmappedCatalog.length??0}</strong>. Demo records are blocked from automatic upload.</p><button class="secondary" data-export-readiness="1">${icon('export',16)} Generate handoff report</button></article><p class="subtle-note">The handoff report contains counts and catalog identifiers, not account passwords or authentication tokens. It is not a sync request.</p>`;}
function csvEscape(value){const s=String(value??'');return '"'+s.replace(/"/g,'""')+'"';}
function inventoryCSV(){const headers=['lot_id','cigar','acquired','humidor','shelf','stock','original_quantity','format','source','purchase_usd','notes','origin_lot_id'];const rows=db.lots.map(l=>[l.id,findCigar(l.cigarId).name,l.acquired,getHumidor(l.humidorId).name,l.location,stock(l.id),l.qty,l.format,l.source,l.price===null?'':(l.price/100).toFixed(2),l.notes||'',l.originLotId||'']);return [headers,...rows].map(row=>row.map(csvEscape).join(',')).join('\r\n');}
function backup(){return `<div class="atelier-overline" style="margin:8px 3px 10px">YOUR INSTALLATION · YOUR RECORDS</div><h1 class="section-head">Cigario Storage File</h1><p class="subtitle">Create a portable <strong>.cigario</strong> file. Save it to Files, your phone, Telegram, Google Drive, or any storage provider through Android's file picker. There is no account or live synchronization.</p><article class="cream-panel"><h3>Save complete collection</h3><p class="detail-description">Includes all humidors, cigar lots, acquisition history, transfers, tasting journals and your theme and reading preferences. File contents are never sent to Cigario.</p><label class="form-label" for="vault-password">Backup passphrase (optional)</label><input id="vault-password" class="field" type="password" autocomplete="off" minlength="10" placeholder="Leave empty for an unencrypted file"><p class="subtle-note">Enter 10 or more characters to protect the backup with AES-256-GCM. Keep the passphrase somewhere safe: it cannot be recovered. Without one, the file is readable by anyone who gets a copy.</p><button type="button" class="primary" id="save-portable" data-save-portable="1">${icon('export',17)} Save Cigario file</button></article><article class="cream-panel"><h3>Restore a collection</h3><p class="detail-description">Select your own .cigario file. Cigario validates integrity and all inventory records before asking whether to replace this device's collection. It never merges or overwrites silently.</p><label class="form-label" for="vault-restore-password">Passphrase, if backup is protected</label><input id="vault-restore-password" class="field" type="password" autocomplete="off" placeholder="Optional for unprotected file"><input id="portable-input" type="file" accept=".cigario,application/json,.json" style="position:absolute;left:-9999px;width:1px;height:1px" aria-label="Choose Cigario collection file"><button type="button" class="secondary" data-open-portable="1">${icon('box',17)} Choose file & restore</button></article><article class="cream-panel"><h3>Readable inventory report</h3><p class="detail-description">CSV is a spreadsheet-friendly report only. Use the Cigario file above to preserve the complete collection and journal history.</p><button type="button" class="secondary" data-export-csv="1">Export inventory CSV</button></article><div class="cigario-file-warning"><strong>Protect your collection.</strong> Before uninstalling, clearing app data, or changing phones, save a storage file and verify it exists in your chosen location. Cloud storage here is a manual file operation, never automatic sync.</div>`;}
async function savePortable(){if(collectionMode==='demo'){notify('Sample data is not a personal collection backup. Switch to My Collection before exporting.');return;}const button=document.querySelector('[data-save-portable]'),pass=document.getElementById('vault-password')?.value||'';if(button)button.disabled=true;try{
 const archive=await window.CigarioVault.create({collection:db,integration:window.CigarioIntegration?.backupMeta()||null,theme:window.CigarioThemes?.saved(),display:window.CigarioDisplay?.get(),presentation:window.CigarioGrandStudio?.get()||null},pass);
 const filename='Cigario-Collection-'+TODAY()+'.cigario';window.CigarioVault.save(archive,filename);notify('Choose where to store your Cigario collection file.');
 }catch(err){notify('Could not prepare archive: '+String(err?.message||err));}finally{if(button?.isConnected)button.disabled=false;}}
async function restorePortable(file){if(!file)return;try{
 if(file.size>8*1024*1024)throw Error('File exceeds the 8 MB limit');const raw=await file.text();const pass=document.getElementById('vault-restore-password')?.value||'';const decoded=await window.CigarioVault.parse(raw,pass);
 const incomingPresentation=decoded.presentation?window.CigarioGrandStudio?.sanitize(decoded.presentation):null;
 const restored=validateBackup(JSON.stringify(decoded.collection));const count=restored.lots.length;
 if(!window.confirm('Restore '+count+' lots and '+restored.reviews.length+' journal entries from this file?\n\nThis REPLACES the current local collection. Save a backup first if you need your existing records.'))return;
 const previous=db,oldMode=collectionMode,oldTheme=window.CigarioThemes?.saved(),oldDisplay=window.CigarioDisplay?.get(),oldMeta=window.CigarioIntegration?.backupMeta(),oldPresentation=window.CigarioGrandStudio?.get();
 const previousPersonalRaw=localStorage.getItem(KEY),previousPersonalFinish=localStorage.getItem(window.CigarioGrandStudio?.key||'cigario.grand-studio.v1');
 try{collectionMode='personal';window.CigarioGrandStudio?.setWorkspace('personal');db=restored;if(!save())throw Error('Device storage is unavailable');window.CigarioIntegration?.restoreMeta(decoded.integration||{contract:'cigario.collection.v2',idMap:{},revision:0});
  if(incomingPresentation)window.CigarioGrandStudio?.restore(incomingPresentation);
  if(decoded.theme&&window.CigarioThemes?.list().some(t=>t.id===decoded.theme))window.CigarioThemes?.apply(decoded.theme);
  if(decoded.display&&window.CigarioDisplay)for(const [name,v] of Object.entries(decoded.display))window.CigarioDisplay.set(name,v);
 }catch(err){
  // Restore the previous private vault *even when this import began in Demo mode*.
  // A failed personal import must never copy demo records into the user's space.
  try{if(previousPersonalRaw===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,previousPersonalRaw);
   const prefKey=window.CigarioGrandStudio?.key||'cigario.grand-studio.v1';
   if(previousPersonalFinish===null)localStorage.removeItem(prefKey);else localStorage.setItem(prefKey,previousPersonalFinish);
   if(oldMode)localStorage.setItem(collectionSpaces.MODE_KEY,oldMode);else localStorage.removeItem(collectionSpaces.MODE_KEY);
  }catch(_){/* The caller will report the storage failure without claiming a successful restore. */}
  db=previous;collectionMode=oldMode;window.CigarioGrandStudio?.setWorkspace(oldMode==='demo'?'demo':'personal');
  if(oldMeta)window.CigarioIntegration?.restoreMeta(oldMeta);if(oldTheme)window.CigarioThemes?.apply(oldTheme);
  if(oldDisplay)for(const [name,v] of Object.entries(oldDisplay))window.CigarioDisplay?.set(name,v);
  throw err;
 }
 st.lotId=db.lots[0]?.id||'';st.humidorFilter='all';st.activeHumidorId=db.humidors[0]?.id||'';st.grandFinishHumidorId=st.activeHumidorId;nav('humidor');notify('Portable collection restored. This device remains offline.');
 }catch(err){notify('Restore rejected: '+String(err?.message||err));}finally{const input=document.getElementById('portable-input');if(input)input.value='';}}

function setup(){return `<section class="collection-setup"><div class="atelier-overline">WELCOME TO CIGARIO</div><h1>Your private cigar library.</h1><p>Choose how you would like to begin. Sample holdings are fictional and never mix with your personal records.</p><div class="setup-choices"><article><span class="setup-symbol">${icon('box',32)}</span><h2>Start My Collection</h2><p>Create a private library with an empty humidor. Add only the cigars you own.</p><button type="button" class="primary" data-collection-switch="personal">Start my library</button></article><article><span class="setup-symbol">${icon('book',32)}</span><h2>Explore the Sample</h2><p>Try three demonstration humidors and example cigars. Clearly labeled and stored separately.</p><button type="button" class="secondary" data-collection-switch="demo">Explore demo</button></article></div><p class="subtle-note">No account, cloud access, purchases, or automatic imports.</p></section>`;}
function age(){return `<div class="age-screen"><div class="age-inner"><div class="logo" style="justify-content:center"><span class="logo-mark">${icon('leaf')}</span>Cigario</div><div class="age-shield">${icon('shield',48)}</div><h1>Your collection,<br>beautifully organized.</h1><p>Cigario is a private reference and inventory prototype for adults aged 21 and over. No purchase or tobacco promotion functionality is included.</p><button class="primary" data-age="yes">I am 21 or older</button><button class="btn-plain" data-age="no">I am under 21</button><small>This declaration does not verify age or identity.</small></div></div>`;}
let nativeImmersiveLast=null;
function render(){
 const fullscreen=!!(st.accepted&&st.screen==='humidor-room'&&st.roomView==='3d');
 document.body?.classList?.toggle?.('cigario-is-immersive',fullscreen);
 if(nativeImmersiveLast!==fullscreen){nativeImmersiveLast=fullscreen;try{window.CigarioHost?.setImmersive?.(fullscreen);}catch(_){/* Browser-only mode uses CSS fullscreen. */}}
 const previousScene=window.CigarioCabinetLive?.diagnostics();
 if(previousScene&&st.cabinetMountedHumidorId)st.cabinetViewState={id:st.cabinetMountedHumidorId,view:previousScene};
 const priorInterior=window.CigarioInterior3D?.diagnostics();
 if(priorInterior&&st.screen==='humidor-room'&&st.roomView==='3d')st.insideCamera=priorInterior;
 window.CigarioCabinetLive?.unmount();window.CigarioInterior3D?.unmount();st.cabinetMountedHumidorId=null;window.Cigario3D?.unmount();if(!st.accepted){app.innerHTML=age();return;}
 if(!collectionMode)st.screen='setup';
 const screens={setup,home,search,detail,add,humidor,'humidor-room':humidorRoom,humidors,studio:grandStudio,lot,edit,transfer,adjust,journal,scan,account,appearance,reading,backup,readiness};const content=(screens[st.screen]||home)();
const dock=st.screen==='detail'?`<div class="action-dock"><button class="primary" data-go="add">${icon('box',18)} Add to Humidor</button></div>`:st.screen==='add'?`<div class="action-dock"><button class="primary" type="submit" form="add-form">${icon('box',18)} Save to Inventory</button></div>`:st.screen==='appearance'?`<div class="action-dock"><button class="primary" data-apply-theme="1">Apply selected finish</button></div>`:'';
app.innerHTML=`<div class="app-layout">${header()}<main class="page ${dock?'page-with-dock':''} ${routeMotion}" data-screen="${e(st.screen)}">${content}</main>${dock}${st.screen==='setup'?'':navbar()}<span class="sample-tag">CIGARIO v0.8.8 · ${collectionMode==='demo'?'SAMPLE COLLECTION':collectionMode==='personal'?'MY COLLECTION':'SELECT A COLLECTION'}</span>${st.notice?`<div class="toast" role="status" aria-live="polite">${e(st.notice)}</div>`:''}</div><span class="desktop-message">CIGARIO · MOBILE DESIGN PREVIEW</span>`;routeMotion='';if(st.screen==='humidor-room'&&st.roomView==='3d'){
 const room=activeRoom(),box=boxesEngine.getBox(db,room?.id,st.insideBoxId),slot=box?.slots[st.insideSlot];
 const sceneMode=box?(st.insideInspect&&slot?'cigar':'box'):'rack';
 const namedBox=box?{...box,slots:box.slots.map(s=>s?{...s,name:findCigar(db.lots.find(l=>l.id===s.lotId)?.cigarId).name}:null)}:null;
 window.CigarioInterior3D?.mount(document.getElementById('cigario-interior-stage'),{mode:sceneMode,zone:st.insideZone,initial:st.insideCamera,boxes:boxesEngine.roomBoxes(db,room.id),humidorName:room.name,box:namedBox,slot:slot?{...slot,name:findCigar(db.lots.find(l=>l.id===slot.lotId)?.cigarId).name}:null,finish:window.CigarioGrandStudio?.get(room.id)});
 }
 if((st.screen==='studio'&&st.cabinetPreviewMode==='live')&&window.CigarioDisplay?.get()?.threeD===true){
 const id=st.screen==='studio'?st.grandFinishHumidorId:st.activeHumidorId;
 const view=document.getElementById('grand-live-stage');if(view){const saved=st.cabinetViewState?.id===id?st.cabinetViewState.view:null;
 const mounted=window.CigarioCabinetLive?.mount(view,window.CigarioGrandStudio?.get(id),saved,{inventoryMode:st.screen==='humidor-room',inventory:st.screen==='humidor-room'?(roomSummary(id)?.lots||[]).map(x=>({tier:collectionSpaces.shelfById(activeRoom(),x.lot.shelfId)?.tier||null,format:x.lot.format,quantity:x.quantity,lotId:x.lot.id})):[]});
 if(mounted){st.cabinetMountedHumidorId=id;if(st.screen==='humidor-room'&&['top','middle','bottom'].includes(st.roomTier))window.CigarioCabinetLive?.focus(st.roomTier);}
 }
 }}
function validateBackup(raw){
 const parsed=JSON.parse(raw);const incoming=migrate(parsed);
 if(incoming.lots.length>20000||incoming.events.length>100000||incoming.reviews.length>50000||incoming.humidors.length>100)throw new Error('Backup is too large');
 const hid=new Set(),lid=new Set(),eid=new Set(),rid=new Set();
 for(const h of incoming.humidors){if(!h||typeof h.id!=='string'||!h.id||typeof h.name!=='string'||h.name.trim().length<1||h.name.length>50||hid.has(h.id))throw new Error('Invalid humidor identifier or name');hid.add(h.id);if(!Array.isArray(h.shelves)||h.shelves.length>32)throw new Error('Invalid shelf layout');}
 for(const l of incoming.lots){if(typeof l.id!=='string'||!l.id||lid.has(l.id)||!catalog.some(c=>c.id===l.cigarId)||!hid.has(l.humidorId)||typeof l.location!=='string'||!Number.isSafeInteger(l.qty)||l.qty<1||!/^\d{4}-\d{2}-\d{2}$/.test(l.acquired)||l.price!==null&&(!Number.isSafeInteger(l.price)||l.price<0))throw new Error('Invalid lot or unknown catalog item');lid.add(l.id);}
 const totals={};for(const lot of incoming.lots)totals[lot.id]=0;
 for(const ev of incoming.events){if(!ev||typeof ev.id!=='string'||eid.has(ev.id)||!lid.has(ev.lotId)||!Number.isSafeInteger(ev.delta)||!/^\d{4}-\d{2}-\d{2}$/.test(ev.date))throw new Error('Invalid stock event');eid.add(ev.id);totals[ev.lotId]+=ev.delta;}
 if(Object.values(totals).some(x=>x<0))throw new Error('Negative stock in backup');
 for(const rev of incoming.reviews){if(!rev||typeof rev.id!=='string'||rid.has(rev.id)||!lid.has(rev.lotId)||!catalog.some(c=>c.id===rev.cigarId)||!Number.isInteger(rev.rating)||rev.rating<1||rev.rating>5||typeof rev.text!=='string')throw new Error('Invalid journal entry');rid.add(rev.id);}
 return boxesEngine.normalize(incoming);
}
app.addEventListener('click',ev=>{
 const el=ev.target.closest('button');if(!el)return;
 if(el.dataset.immersiveReset){window.CigarioInterior3D?.reset();return;}
 if(el.dataset.vaultMove){window.CigarioInterior3D?.move(el.dataset.vaultMove);return;}
 if(el.dataset.immersiveQuality){window.CigarioImmersiveQuality?.cycle();render();return;}
 if(el.dataset.insideZone){st.insideZone=el.dataset.insideZone;st.insideBoxId=null;st.insideSlot=null;st.insideInspect=false;st.insidePicker=null;render();return;}
 if(el.dataset.insideAddBox){try{const h=activeRoom(),tier=el.dataset.insideAddBox,n=(h.boxes||[]).length+1;
  const b=boxesEngine.makeBox(db,h.id,'Box '+String(n).padStart(2,'0'),tier,uuid);if(!save())throw Error('Local storage unavailable');st.insideBoxId=b.id;st.insideSlot=null;st.insidePicker=null;st.insideZone=tier;st.insideInspect=false;render();}
  catch(err){notify('Could not add box: '+String(err.message||err));}return;}
 if(el.dataset.insideBox){const b=boxesEngine.getBox(db,st.activeHumidorId,el.dataset.insideBox);if(!b)return;st.insideBoxId=b.id;st.insideSlot=null;st.insideInspect=false;st.insidePicker=null;st.insideStyleBox=false;render();return;}
 if(el.dataset.insideBack){if(el.dataset.insideBack==='cigar'){st.insideInspect=false;st.insideStyleCigar=false;}else{st.insideBoxId=null;st.insideSlot=null;st.insidePicker=null;st.insideInspect=false;}render();return;}
 if(el.dataset.insideSlot!==undefined){const i=Number(el.dataset.insideSlot),b=boxesEngine.getBox(db,st.activeHumidorId,st.insideBoxId);if(!b||!Number.isInteger(i)||i<0||i>=20)return;
  st.insideSlot=i;st.insideInspect=!!b.slots[i];st.insidePicker=b.slots[i]?null:i;st.insideStyleCigar=false;render();return;}
 if(el.dataset.insideCancel){st.insidePicker=null;st.insideStyleBox=false;st.insideStyleCigar=false;st.insideRenameBox=false;render();return;}
 if(el.dataset.insideRemoveBox){if(!window.confirm('Delete this empty cigar box? Inventory stock will not change.'))return;try{boxesEngine.removeBox(db,st.activeHumidorId,st.insideBoxId);if(!save())throw Error('Storage unavailable');st.insideBoxId=null;st.insideSlot=null;notify('Empty box deleted.');}catch(err){notify(String(err.message||err));}return;}
 if(el.dataset.insideStyleBox){st.insideStyleBox=!st.insideStyleBox;st.insideRenameBox=false;render();return;}
 if(el.dataset.insideRenameBox){st.insideRenameBox=!st.insideRenameBox;st.insideStyleBox=false;render();return;}
 if(el.dataset.insideStyleCigar){st.insideStyleCigar=!st.insideStyleCigar;render();return;}
 if(el.dataset.insideRemoveSlot!==undefined){if(!window.confirm('Remove this cigar from the 3D box position? Inventory stock will not change.'))return;
  try{boxesEngine.release(db,st.activeHumidorId,st.insideBoxId,Number(el.dataset.insideRemoveSlot),uuid,TODAY);if(!save())throw Error('Local storage unavailable');st.insideInspect=false;st.insideSlot=null;notify('Display position cleared. Inventory remains unchanged.');}catch(err){notify(String(err.message||err));}return;}
 if(el.dataset.insideAddInventory){st.selected=catalog[0]?.id||st.selected;nav('search');return;}
 if(el.dataset.collectionSwitch){
  const next=el.dataset.collectionSwitch;
  if(next==='demo'&&collectionMode==='personal'&&!window.confirm('Open a separate sample collection? Your personal holdings will remain saved and unchanged.'))return;
  if(!chooseCollection(next)){notify('Could not switch collection. Please check device storage.');return;}
  nav('humidor');return;
 }
 if(el.dataset.enterHumidor){
  if(!db.humidors.some(h=>h.id===el.dataset.enterHumidor))return;
  st.activeHumidorId=el.dataset.enterHumidor;st.grandFinishHumidorId=st.activeHumidorId;st.roomView=el.dataset.enterView==='3d'?'3d':'library';st.roomTier='all';st.placingLotId='';st.showShelfForm=false;st.insideBoxId=null;st.insideSlot=null;st.insideInspect=false;st.insidePicker=null;st.insideZone='middle';
  if(st.roomView==='3d')window.CigarioDisplay?.set('threeD',true);
  nav('humidor-room');return;
 }
 if(el.dataset.libraryView){
  const view=el.dataset.libraryView==='3d'?'3d':'library';if(view==='3d')window.CigarioDisplay?.set('threeD',true);
  if(el.dataset.libraryScope==='collection')st.collectionView=view;else st.roomView=view;
  render();return;
 }
 if(el.dataset.roomDesign){st.grandFinishHumidorId=st.activeHumidorId;st.cabinetPreviewMode='concept';nav('studio');return;}
 if(el.dataset.showShelfForm){st.showShelfForm=!st.showShelfForm;render();return;}
 if(el.dataset.placeCancel){st.placingLotId='';render();return;}
 if(el.dataset.placeLot){const lot=db.lots.find(l=>l.id===el.dataset.placeLot&&l.humidorId===st.activeHumidorId);if(!lot)return;st.placingLotId=lot.id;render();return;}
 if(el.dataset.roomShelf){st.activeShelfId=el.dataset.roomShelf;const h=activeRoom(),shelf=collectionSpaces.shelfById(h,st.activeShelfId);if(shelf)st.roomTier=shelf.tier;render();return;}
 if(el.dataset.roomTier){st.roomTier=['top','middle','bottom','all','unplaced'].includes(el.dataset.roomTier)?el.dataset.roomTier:'all';render();return;}
 if(el.dataset.clearLocation){st.locationFilter='';render();return;}
 if(el.dataset.cabinetLocation!==undefined){const loc=el.dataset.cabinetLocation;
  st.humidorFilter=st.grandFinishHumidorId;st.locationFilter=loc;st.inventoryQuery='';nav('humidor');return;}
  if(el.dataset.cabinetMode){if(el.dataset.cabinetMode==='live'){if(!window.CigarioDisplay?.set('threeD',true)){notify('Could not enable experimental 3D. The concept artwork remains available.');return;}st.cabinetPreviewMode='live';}else st.cabinetPreviewMode='concept';const y=app.querySelector('.page')?.scrollTop||0;render();const page=app.querySelector('.page');if(page)page.scrollTop=y;return;}
  if(el.dataset.studioSet){const field=el.dataset.studioSet,val=el.dataset.studioValue;const y=app.querySelector('.page')?.scrollTop||0;if(!window.CigarioGrandStudio?.set(field,val,st.grandFinishHumidorId)){notify('Could not save cabinet selection on this device.');return;}render();const page=app.querySelector('.page');if(page)page.scrollTop=y;return;}
 if(el.dataset.studioWood){const y=app.querySelector('.page')?.scrollTop||0;if(!window.CigarioGrandStudio?.selectWood(el.dataset.studioWood,st.grandFinishHumidorId)){notify('Could not save wood finish.');return;}render();const page=app.querySelector('.page');if(page)page.scrollTop=y;return;}
  if(el.dataset.studioStain){if(!window.CigarioGrandStudio?.set('stain',el.dataset.studioStain,st.grandFinishHumidorId)){notify('Could not save stain.');return;}const y=app.querySelector('.page')?.scrollTop||0;render();app.querySelector('.page').scrollTop=y;return;}
  if(el.dataset.studioResetHumidor){if(!window.confirm('Restore the default wood finish for this humidor?'))return;window.CigarioGrandStudio?.resetHumidor(st.grandFinishHumidorId);const y=app.querySelector('.page')?.scrollTop||0;render();app.querySelector('.page').scrollTop=y;return;}
  if(el.dataset.studioReset){if(!window.confirm('Restore default Grand Humidor presentation? Your collection and cigar photos remain unchanged.'))return;const photoState=window.CigarioGrandStudio?.get().photos||{};window.CigarioGrandStudio?.restore({photos:photoState});render();return;}
 if(el.dataset.studioPhotoClear){const id=st.grandPhotoCigarId;window.CigarioGrandStudio?.clearPhoto(id);notify('Private cover removed.');return;}
 if(el.dataset.savePortable){void savePortable();return;}
 if(el.dataset.openPortable){document.getElementById('portable-input')?.click();return;}
 if(el.dataset.exportCsv){window.CigarioVault?.save(inventoryCSV(),'Cigario-Inventory-'+TODAY()+'.csv');notify('Choose a location for the inventory CSV file.');return;}
 if(Object.prototype.hasOwnProperty.call(el.dataset,'pref-3d')){window.CigarioDisplay?.set('threeD',el.dataset['pref-3d']==='on');render();return;}
 if(el.dataset.previewTheme){showThemePreview(el.dataset.previewTheme);return;}
 if(el.dataset.applyTheme){const engine=window.CigarioThemes;if(!engine?.apply(engine.current())){notify('Unable to save appearance on this device.');return;}nav('account');notify('Atelier finish saved on this device.');return;}
 if(el.dataset.resetTheme){if(!window.CigarioThemes?.reset()){notify('Unable to save appearance on this device.');return;}showThemePreview('earth');notify('Cigario Earth restored as your saved finish.');return;}
 if(el.dataset.cancelTheme){window.CigarioThemes?.revert();nav('account');return;}
 if(el.dataset.journalTurn){const dir=el.dataset.journalTurn;const max=Math.max(0,db.reviews.length-1);const next=Math.max(0,Math.min(max,st.journalPage+(dir==='next'?1:-1)));if(next===st.journalPage)return;
  st.journalPage=next;const page=document.getElementById('journal-page');const reduce=window.CigarioDisplay?.get().motion==='reduce'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(!page||reduce){render();return;}
  page.classList.add(dir==='next'?'is-turning-next':'is-turning-prev');
  let finished=false;const done=()=>{if(finished)return;finished=true;if(st.screen==='journal')render();};
  page.addEventListener('animationend',done,{once:true});window.setTimeout(done,350);return;}
 if(el.dataset.density){window.CigarioDisplay?.set('density',el.dataset.density);document.querySelectorAll('[data-density]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.density===el.dataset.density)));return;}
 if(el.dataset.resetDisplay){window.CigarioDisplay?.reset();render();return;}
 if(el.dataset.age){if(el.dataset.age==='yes'){localStorage.setItem('cigario-age-21','yes');st.accepted=true;nav(collectionMode?'home':'setup');}else notify('This application is for adults aged 21 and over.');return;}
 if(el.dataset.go){if(el.dataset.go==='add'){st.qty=1;st.format='Single';}nav(el.dataset.go);return;}
 if(el.dataset.detail){st.selected=el.dataset.detail;nav('detail');return;}
 if(el.dataset.lot){st.lotId=el.dataset.lot;st.lotOrigin=st.screen==='humidor-room'?'humidor-room':'humidor';st.reviewTab='overview';nav('lot');return;}
 if(el.dataset.wrapper){st.wrapper=el.dataset.wrapper;render();return;}
 if(el.dataset.vitola){st.vitola=el.dataset.vitola;render();return;}
 if(el.dataset.humidor){st.humidorFilter=el.dataset.humidor;st.locationFilter='';render();return;}
 if(el.dataset.step){st.qty=Math.max(1,Math.min(100000,st.qty+Number(el.dataset.step)));const n=document.getElementById('qty-num');if(n)n.textContent=st.qty;return;}
 if(el.dataset.format){st.format=el.dataset.format;document.querySelectorAll('[data-format]').forEach(b=>b.classList.toggle('on',b.dataset.format===st.format));return;}
 if(el.dataset.reviewTab){st.reviewTab=el.dataset.reviewTab;render();return;}
 if(el.dataset.reviewMode){st.reviewMode=el.dataset.reviewMode;render();return;}
 if(el.dataset.rate){st.reviewRating=Number(el.dataset.rate);document.querySelectorAll('[data-rate]').forEach(b=>{b.classList.toggle('on',Number(b.dataset.rate)<=st.reviewRating);b.textContent=Number(b.dataset.rate)<=st.reviewRating?'★':'☆'});return;}
 if(el.dataset.rename){st.renameId=el.dataset.rename;render();return;}
 if(el.dataset.removeHumidor){const h=db.humidors.find(x=>x.id===el.dataset.removeHumidor);if(!h)return;if(db.lots.some(x=>x.humidorId===h.id)||db.humidors.length<=1){notify('Cannot delete a humidor with historical lots, or the last humidor.');return;}if(window.confirm('Delete empty humidor '+h.name+'?')){db.humidors=db.humidors.filter(x=>x.id!==h.id);window.CigarioGrandStudio?.removeHumidor(h.id);if(st.humidorFilter===h.id)st.humidorFilter='all';if(st.activeHumidorId===h.id)st.activeHumidorId=db.humidors[0]?.id||'';if(st.grandFinishHumidorId===h.id)st.grandFinishHumidorId=db.humidors[0]?.id||'hum-main';save();notify('Humidor deleted.');}return;}
 if(el.dataset.consume){const l=db.lots.find(x=>x.id===el.dataset.consume);if(!l||stock(l.id)<1){notify('No stock remaining.');return;}db.events.push({id:uuid(),lotId:l.id,delta:-1,date:TODAY(),kind:'Consumed',source:'Personal journal'});save();notify('One item deducted. History updated.');return;}
 if(el.dataset.backupMode){st.backupMode=el.dataset.backupMode;st.backupText='';render();return;}
 if(el.dataset.export){st.backupText=st.backupMode==='csv'?inventoryCSV():JSON.stringify({...db,integration:window.CigarioIntegration?.backupMeta()||null},null,2);render();return;}
 if(el.dataset.exportReadiness){st.backupMode='json';st.backupText=JSON.stringify(window.CigarioIntegration?.manifest(db)||{error:'Integration module unavailable'},null,2);nav('backup');return;}
 if(el.dataset.reset){if(collectionMode!=='demo')return;
  if(window.confirm('Restore the isolated SAMPLE collection? This only resets the demonstration space and never changes My Collection.')){db=migrate(collectionSpaces.demo());st.humidorFilter='all';st.activeHumidorId=db.humidors[0].id;save();notify('Sample collection restored.');}return;}
});
document.addEventListener?.('keydown',ev=>{if(ev.key!=='Escape'||st.screen!=='humidor-room'||st.roomView!=='3d')return;ev.preventDefault();st.roomView='library';render();});
app.addEventListener('keydown',ev=>{
 const el=ev.target.closest('[data-preview-theme]');
 if(!el||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key))return;
 ev.preventDefault();
 const cards=[...document.querySelectorAll('[data-preview-theme]')],at=cards.indexOf(el),next=cards[(at+(ev.key==='ArrowLeft'||ev.key==='ArrowUp'?-1:1)+cards.length)%cards.length];
 next.focus();showThemePreview(next.dataset.previewTheme);
});
app.addEventListener('change',ev=>{if(ev.target?.id==='grand-finish-humidor'){st.grandFinishHumidorId=ev.target.value;const y=app.querySelector('.page')?.scrollTop||0;render();app.querySelector('.page').scrollTop=y;return;}
  if(ev.target?.id==='grand-stain-color'){if(!window.CigarioGrandStudio?.set('stain',ev.target.value,st.grandFinishHumidorId))notify('Could not save stain.');return;}
  if(ev.target?.id==='grand-cover-cigar'){st.grandPhotoCigarId=ev.target.value;const y=app.querySelector('.page')?.scrollTop||0;render();const page=app.querySelector('.page');if(page)page.scrollTop=y;return;}
 if(ev.target?.id==='grand-cover-upload'){const file=ev.target.files?.[0];if(file){void window.CigarioGrandStudio?.addPhoto(st.grandPhotoCigarId,file).then(()=>notify('Photo optimized and saved on this device.')).catch(error=>notify('Photo rejected: '+String(error?.message||error)));}return;}
 if(ev.target?.id==='portable-input'){void restorePortable(ev.target.files?.[0]);return;}if(ev.target?.id==='visual-humidor'){st.visualHumidorId=ev.target.value;render();return;}if(ev.target?.dataset?.pref){const field=ev.target.dataset.pref;const v=ev.target.type==='checkbox'?(field==='motion'?(ev.target.checked?'reduce':'auto'):ev.target.checked):ev.target.value;window.CigarioDisplay?.set(field,v);return;}if(ev.target?.id==='sort-lots'){st.sort=ev.target.value;const zone=document.getElementById('inventory-results');if(zone)zone.innerHTML=humidorResults();}});
app.addEventListener('input',ev=>{const input=ev.target;
  if(input.id==='grand-stain-color'||input.id==='grand-grain'||input.id==='grand-sheen'){
   const field=input.id==='grand-stain-color'?'stain':input.id==='grand-grain'?'grain':'sheen';
   const value=field==='stain'?input.value:Number(input.value);
   if(!window.CigarioGrandStudio?.set(field,value,st.grandFinishHumidorId))return;
   const sample=app.querySelector('.grand-wood-sample');if(sample)sample.style.setProperty('--wood-'+(field==='stain'?'stain':field),field==='stain'?value:value/100);
   const label=document.getElementById('grand-'+(field==='stain'?'stain-value':field+'-value'));if(label)label.textContent=field==='stain'?value.toUpperCase():value+'%';
   if(field==='stain')app.querySelectorAll('.grand-stain-swatch').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studioStain===value)));
   if(st.cabinetPreviewMode==='live')window.CigarioCabinetLive?.update(window.CigarioGrandStudio?.get(st.grandFinishHumidorId));
   return;
  }if(input.dataset?.pref&&input.type==='range'){window.CigarioDisplay?.set(input.dataset.pref,input.value);const label=document.getElementById(input.dataset.pref==='textSize'?'pref-text-value':'pref-materials-value');if(label)label.textContent=input.value+'%';return;}if(input.id==='search-query'){st.query=input.value;const zone=document.getElementById('results-zone');if(zone)zone.innerHTML=searchResults();}if(input.id==='inventory-query'){st.inventoryQuery=input.value;const zone=document.getElementById('inventory-results');if(zone)zone.innerHTML=humidorResults();}});
let journalTouchStart=null;
app.addEventListener('touchstart',event=>{const page=event.target.closest?.('#journal-page');if(!page||event.touches.length!==1){journalTouchStart=null;return;}journalTouchStart={x:event.touches[0].clientX,y:event.touches[0].clientY};},{passive:true});
app.addEventListener('touchend',event=>{if(!journalTouchStart||st.screen!=='journal'){journalTouchStart=null;return;}const x=event.changedTouches[0].clientX-journalTouchStart.x,y=event.changedTouches[0].clientY-journalTouchStart.y;journalTouchStart=null;if(Math.abs(x)>=65&&Math.abs(y)<48){const button=app.querySelector('[data-journal-turn="'+(x<0?'next':'prev')+'"]');if(button&&!button.disabled)button.click();}},{passive:true});
app.addEventListener('submit',ev=>{
 const f=ev.target;ev.preventDefault();const form=new FormData(f),value=(key)=>String(form.get(key)??'').trim();
 if(f.id==='interior-place-form'){
  try{boxesEngine.occupy(db,st.activeHumidorId,st.insideBoxId,Number(st.insidePicker),value('lotId'),uuid,TODAY);if(!save())throw Error('Local storage unavailable');st.insideSlot=Number(st.insidePicker);st.insidePicker=null;st.insideInspect=true;notify('Cigar placed in 3D box. Inventory stock has not changed.');}
  catch(err){notify('Position not saved: '+String(err.message||err));}return;
 }
 if(f.id==='interior-style-box-form'){
  try{boxesEngine.setBoxStyle(db,st.activeHumidorId,st.insideBoxId,{wood:value('wood'),stain:value('stain'),lining:value('lining'),metal:value('metal'),sheen:Number(value('sheen')),monogram:value('monogram')});if(!save())throw Error('Local storage unavailable');st.insideStyleBox=false;notify('Cigar box finish saved.');}
  catch(err){notify('Invalid box finish: '+String(err.message||err));}return;
 }
 if(f.id==='interior-rename-box-form'){
  try{boxesEngine.renameBox(db,st.activeHumidorId,st.insideBoxId,value('boxName'));if(!save())throw Error('Local storage unavailable');st.insideRenameBox=false;notify('Cigar box renamed.');}
  catch(err){notify('Invalid box name: '+String(err.message||err));}return;
 }
 if(f.id==='interior-style-cigar-form'){
  try{boxesEngine.styleCigar(db,st.activeHumidorId,st.insideBoxId,Number(st.insideSlot),{label:value('label'),wrapper:value('wrapper'),band:value('band'),ink:value('ink')});if(!save())throw Error('Local storage unavailable');st.insideStyleCigar=false;notify('Personalized cigar band saved.');}
  catch(err){notify('Invalid cigar styling: '+String(err.message||err));}return;
 }
 if(f.id==='add-shelf-form'){
  try{collectionSpaces.addShelf(db,st.activeHumidorId,value('name'),value('tier'),uuid);if(!save())throw Error('Storage failure');st.showShelfForm=false;notify('Shelf added to this humidor.');}catch(err){notify(String(err.message||err));}return;
 }
 if(f.id==='place-lot-form'){
  try{const target=collectionSpaces.assign(db,st.placingLotId,value('shelfId'),Number(value('quantity')),uuid,TODAY);
   if(!save())throw Error('Storage failure');st.placingLotId='';st.roomTier='all';st.lotId=target;notify('Shelf placement saved with inventory history.');}
  catch(err){notify('Placement not saved: '+String(err.message||err));}return;
 }
 if(f.id==='add-form'){
  const p=value('price')===''?null:Math.round(Number(value('price'))*100);const date=value('acquired');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isInteger(st.qty)||st.qty<1||st.qty>100000||p!==null&&(!Number.isSafeInteger(p)||p<0)||!db.humidors.some(h=>h.id===value('humidorId'))){notify('Check acquisition date, quantity, humidor and price.');return;}
  const destinationHumidor=db.humidors.find(h=>h.id===value('humidorId'));const selectedShelf=destinationHumidor?.shelves?.find(sh=>sh.name.toLowerCase()===value('location').toLowerCase())||null;
  const lot={id:uuid(),cigarId:currentCigar().id,acquired:date,qty:st.qty,humidorId:value('humidorId'),shelfId:selectedShelf?.id||null,location:value('location'),source:value('source')||'Not recorded',price:p,format:st.format,notes:value('notes')};
  db.lots.unshift(lot);db.events.push({id:uuid(),lotId:lot.id,delta:lot.qty,date:lot.acquired,kind:'Acquired',source:lot.source});save();st.lotId=lot.id;st.reviewTab='overview';nav('lot');notify('Acquisition added to local inventory.');return;
 }
 if(f.id==='humidor-form'){
  const name=value('name');if(name.length<2||name.length>50||db.humidors.some(h=>h.name.toLowerCase()===name.toLowerCase())){notify('Enter a unique humidor name (2–50 characters).');return;}
  const newHumidor={id:uuid(),name,notes:value('notes'),shelves:[],boxes:[]};db.humidors.push(newHumidor);st.activeHumidorId=newHumidor.id;st.grandFinishHumidorId=newHumidor.id;st.roomView='library';st.showShelfForm=false;save();nav('humidor-room');notify('Humidor created. Set up shelves or add holdings to this library.');return;
 }
 if(f.dataset.renameForm){const h=db.humidors.find(x=>x.id===f.dataset.renameForm),name=value('name');if(!h||name.length<2||name.length>50||db.humidors.some(x=>x.id!==h.id&&x.name.toLowerCase()===name.toLowerCase())){notify('A unique name is required.');return;}h.name=name;st.renameId='';save();notify('Humidor renamed.');return;}
 if(f.id==='edit-form'){
  const l=currentLot(),date=value('acquired'),p=value('price')===''?null:Math.round(Number(value('price'))*100),reason=value('reason');
  if(!l||!/^\d{4}-\d{2}-\d{2}$/.test(date)||p!==null&&(!Number.isSafeInteger(p)||p<0)||reason.length<3){notify('Check corrected details and reason.');return;}
  const before={acquired:l.acquired,price:l.price,source:l.source,location:l.location,shelfId:l.shelfId||null,format:l.format,notes:l.notes};
  const newLoc=value('location');const newShelf=collectionSpaces.shelfById(getHumidor(l.humidorId),l.shelfId);
  const after={acquired:date,price:p,source:value('source'),location:newLoc,shelfId:newShelf&&newShelf.name===newLoc?newShelf.id:null,format:value('format'),notes:value('notes')};
  const keys=Object.keys(before).filter(k=>before[k]!==after[k]);if(!keys.length){notify('No metadata changes to save.');return;}
  Object.assign(l,after);db.events.push({id:uuid(),lotId:l.id,delta:0,date:TODAY(),kind:'Corrected details',source:reason+' · Fields: '+keys.join(', '),meta:{before,after,reason}});save();st.reviewTab='history';nav('lot');notify('Changes saved with an audit entry.');return;
 }
 if(f.id==='transfer-form'){
  const l=currentLot(),count=Number(value('quantity')),dest=value('destination'),loc=value('location'),note=value('note');
  if(!l||!Number.isSafeInteger(count)||count<1||count>stock(l.id)||!db.humidors.some(h=>h.id===dest)||dest===l.humidorId){notify('Check destination and transfer quantity.');return;}
  const from=locLabel(l),to=getHumidor(dest).name+(loc?' · '+loc:'');const tx=uuid();const transferMeta={from:{humidorId:l.humidorId,location:l.location,shelfId:l.shelfId||null},to:{humidorId:dest,location:loc,shelfId:null},quantity:count,note};
  if(count===stock(l.id)){
   l.humidorId=dest;l.location=loc;l.shelfId=null;db.events.push({id:uuid(),tx,lotId:l.id,delta:0,date:TODAY(),kind:'Transferred',source:from+' → '+to+(note?' · '+note:''),meta:transferMeta});
  }else{
   const linked={...l,id:uuid(),qty:count,humidorId:dest,location:loc,shelfId:null,originLotId:l.id,price:null,allocatedCost:l.price===null?null:Math.round(l.price*count/l.qty),notes:l.notes};
   db.lots.unshift(linked);
   db.events.push({id:uuid(),tx,lotId:l.id,delta:-count,date:TODAY(),kind:'Transfer out',source:to+(note?' · '+note:''),meta:transferMeta},{id:uuid(),tx,lotId:linked.id,delta:count,date:TODAY(),kind:'Transfer in',source:from+' · Origin lot '+l.id+(note?' · '+note:''),meta:transferMeta});
   st.lotId=linked.id;
  }
  save();st.reviewTab='history';nav('lot');notify('Transfer recorded in the audit history.');return;
 }
 if(f.id==='adjust-form'){
  const l=currentLot(),delta=Number(value('delta')),reason=value('reason');
  if(!l||!Number.isSafeInteger(delta)||delta===0||reason.length<3||stock(l.id)+delta<0||Math.abs(delta)>100000){notify('Enter a nonzero whole number, valid reason, and nonnegative resulting stock.');return;}
  db.events.push({id:uuid(),lotId:l.id,delta,date:TODAY(),kind:'Stock adjustment',source:reason});save();st.reviewTab='history';nav('lot');notify('Stock correction recorded.');return;
 }
 if(f.id==='review-form'){
  const l=currentLot(),text=value('review');if(!l||!text){notify('A journal note is required.');return;}
  const entry={id:uuid(),lotId:l.id,cigarId:l.cigarId,date:TODAY(),rating:st.reviewRating,text,mode:st.reviewMode};
  if(st.reviewMode==='detailed'){entry.thirds={first:value('first'),middle:value('middle'),final:value('final')};entry.draw=value('draw');entry.construction=value('construction');}
  db.reviews.push(entry);save();st.reviewTab='journal';notify('Private journal entry recorded.');return;
 }
 if(f.id==='import-form'){
  try{const raw=value('payload');if(raw.length>3_000_000)throw new Error('Backup too large');const restored=validateBackup(raw);if(!window.confirm('Replace your PERSONAL collection with this validated JSON backup? The separate sample collection will not change.'))return;
   const previous=db,previousMode=collectionMode,privateRaw=localStorage.getItem(KEY);
   try{collectionMode='personal';window.CigarioGrandStudio?.setWorkspace('personal');db=restored;if(!save())throw Error('Device storage unavailable');
    window.CigarioIntegration?.restoreMeta(JSON.parse(raw).integration||{contract:'cigario.collection.v2',idMap:{},revision:0});
    st.lotId=db.lots[0]?.id||'';st.humidorFilter='all';st.activeHumidorId=db.humidors[0]?.id||'';st.grandFinishHumidorId=st.activeHumidorId;nav('humidor');notify('Local personal collection restored.');}
   catch(error){try{if(privateRaw===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,privateRaw);if(previousMode)localStorage.setItem(collectionSpaces.MODE_KEY,previousMode);}catch(_){}collectionMode=previousMode;window.CigarioGrandStudio?.setWorkspace(previousMode==='demo'?'demo':'personal');db=previous;throw error;}
  }catch(err){notify('Import rejected: '+(err?.message||'invalid JSON'));}return;
 }
});
render();
/* Boot overlay has no artificial loading delay: dismiss on the first completed UI paint. */
(function releaseBoot(){
 const splash=document.getElementById('atelier-boot');if(!splash)return;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const complete=()=>{
   splash.classList.add('ready');
   if(reduced)splash.remove();
   else window.setTimeout(()=>splash.remove(),380);
 };
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(complete);else complete();
})();