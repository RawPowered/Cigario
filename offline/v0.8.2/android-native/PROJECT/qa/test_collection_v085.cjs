'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const WEB=path.resolve(__dirname,'../app/src/main/assets/web');
const source=fs.readFileSync(path.join(WEB,'experience/collection-spaces.js'),'utf8');
const appSource=fs.readFileSync(path.join(WEB,'app.js'),'utf8');
const sceneSource=fs.readFileSync(path.join(WEB,'experience/grand-live.js'),'utf8');
const boxCode=fs.readFileSync(path.join(WEB,'experience/cigar-boxes.js'),'utf8');
const uiCode=fs.readFileSync(path.join(WEB,'experience/interior-ui.js'),'utf8');
let checks=0;function check(name,ok){assert.ok(ok,name);checks++;}
function createSpaces(){const window={};vm.runInNewContext(source,{window,Math,Array,Number,Object,Set,Error});return window.CigarioCollectionSpaces;}
const spaces=createSpaces();
function stock(db,id){return spaces.stock(db,id);}
check('fresh empty vault',spaces.empty().lots.length===0&&spaces.empty().humidors.length===1&&spaces.empty().humidors[0].shelves.length===0);
const demo=spaces.demo(),demoSummary=spaces.summary(demo,'hum-main');
check('explicit sample isolated fixture',demoSummary.total===36&&spaces.summary(demo,'hum-aging').total===8);
check('two active sample shelves',demoSummary.shelves.length===2&&demoSummary.shelves[0].quantity===12&&demoSummary.shelves[1].quantity===24);
check('real stock by location',spaces.atTier(demoSummary,'top')[0].quantity===12&&spaces.atTier(demoSummary,'middle')[0].quantity===24);
const original=JSON.stringify(demo);spaces.summary(demo,'hum-main');spaces.summary(demo,'hum-aging');
check('view calculation no side effects',JSON.stringify(demo)===original);
check('never infer legacy free text into physical placement',(()=>{const d=spaces.demo();for(const h of d.humidors)delete h.shelves;for(const l of d.lots)delete l.shelfId;spaces.normalize(d);return d.humidors[0].shelves.length===0&&d.lots.every(l=>l.shelfId===null)&&d.lots[0].location==='Shelf A'&&spaces.summary(d,'hum-main').unplacedQuantity===36;})());
const h=spaces.empty();let id=0;const gen=()=>`id-${++id}`;const now=()=> '2026-11-30';
const shelf1=spaces.addShelf(h,'hum-main','Upper display','top',gen),shelf2=spaces.addShelf(h,'hum-main','Lower tray','bottom',gen);
check('explicit shelf identities',shelf1.id!==shelf2.id&&shelf2.tier==='bottom');
assert.throws(()=>spaces.addShelf(h,'hum-main','Upper display','middle',gen));checks++;
assert.throws(()=>spaces.addShelf(h,'hum-main','Lower','outside',gen));checks++;
h.lots=[{id:'lot-a',cigarId:'san-marco',humidorId:'hum-main',shelfId:null,location:'Legacy loose text',qty:12,price:12000,format:'Box',acquired:'2026-11-30',source:'Personal',notes:''}];
h.events=[{id:'event-start',lotId:'lot-a',delta:12,date:'2026-11-30',kind:'Acquired',source:'Personal'}];
const before=stock(h,'lot-a');const created=spaces.assign(h,'lot-a',shelf1.id,5,gen,now),room=spaces.summary(h,'hum-main');
check('partial move makes linked child',created!=='lot-a'&&h.lots.find(l=>l.id===created)?.originLotId==='lot-a');
check('partial move source stock',stock(h,'lot-a')===7&&stock(h,created)===5);
check('partial move preserves total',room.total===before);
check('unplaced remaining explicit',room.unplacedQuantity===7&&room.shelves.find(x=>x.shelf.id===shelf1.id).quantity===5);
check('journal paired atomic stock events',h.events.slice(-2).reduce((n,x)=>n+x.delta,0)===0&&h.events.at(-2).tx===h.events.at(-1).tx);
check('split cost not new purchase',h.lots.find(l=>l.id===created).price===null&&h.lots.find(l=>l.id===created).allocatedCost===5000);
spaces.assign(h,'lot-a',shelf2.id,7,gen,now);const next=spaces.summary(h,'hum-main');
check('full location update preserving event',stock(h,'lot-a')===7&&next.unplacedQuantity===0&&next.total===12&&h.events.at(-1).delta===0);
check('idempotent assignment rejected',(()=>{try{spaces.assign(h,'lot-a',shelf2.id,7,gen,now);return false;}catch{return true;}})());
check('invalid quantity rejected',(()=>{try{spaces.assign(h,'lot-a',shelf1.id,100,gen,now);return false;}catch{return true;}})());
check('no stock writes on view toggles',next.shelves.reduce((sum,x)=>sum+x.quantity,0)===next.total);
spaces.normalize(h);check('normalized backup roundtrip',spaces.normalize(JSON.parse(JSON.stringify(h))).humidors[0].shelves.length===2);
assert.throws(()=>spaces.normalize({...h,humidors:[{...h.humidors[0],shelves:[{id:'bad',name:'Bad',tier:'evil'}]}]}));checks++;
const store=new Map(),storage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v))};
check('uninitialized setup is explicit',spaces.selectMode(storage)===null);
store.set(spaces.USER_KEY,JSON.stringify(h));check('legacy user storage auto personal',spaces.selectMode(storage)==='personal');
store.set(spaces.MODE_KEY,'demo');check('sample mode explicit',spaces.selectMode(storage)==='demo');
store.delete(spaces.USER_KEY);store.set(spaces.MODE_KEY,'personal');check('personal mode still explicit',spaces.selectMode(storage)==='personal');
check('sample vs personal keys disjoint',spaces.DEMO_KEY!==spaces.USER_KEY);

const studioSource=fs.readFileSync(path.join(WEB,'experience/grand-studio.js'),'utf8');
const studioData=new Map(),studioRoot={localStorage:{getItem:k=>studioData.get(k)||null,setItem:(k,v)=>studioData.set(k,String(v))}};studioRoot.window=studioRoot;
vm.runInNewContext(studioSource,studioRoot);const studio=studioRoot.CigarioGrandStudio;
check('original finish preserved in personal key',studio.set('wood','walnut','hum-main')&&studio.get('hum-main').wood==='walnut');
check('demo namespace isolated',studio.setWorkspace('demo')&&studio.get('hum-main').wood==='oak'&&studio.set('wood','ebony','hum-main'));
check('personal finish restored',studio.setWorkspace('personal')&&studio.get('hum-main').wood==='walnut');
check('demo finish restored separately',studio.setWorkspace('demo')&&studio.get('hum-main').wood==='ebony');
check('both finish namespace keys exist',studioData.has('cigario.grand-studio.v1')&&studioData.has('cigario.grand-studio.demo.v085'));

// App bootstrap with stub DOM simulates selection; no browser API or network is used.
function boot(initial={}){
 const map=new Map(Object.entries(initial)),callbacks={},app={innerHTML:'',addEventListener:(k,v)=>callbacks[k]=v};
 const store={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v))};
 const window={scrollTo(){},confirm(){return true;},localStorage:store};
 const root={window,localStorage:store,document:{getElementById:id=>id==='app'?app:null,querySelectorAll:()=>[]},Intl,Date,Number,Array,String,Object,Set,JSON,Math,Error,FormData:class{constructor(form){this.map=form.fields;}get(n){return this.map[n]??null;}},setTimeout(){}};
 vm.createContext(root);vm.runInContext(source,root,{filename:'collection-spaces.js'});vm.runInContext(boxCode,root,{filename:'cigar-boxes.js'});vm.runInContext(uiCode,root,{filename:'interior-ui.js'});vm.runInContext(appSource,root,{filename:'app.js'});
 return {map,app,ctx:root,click:data=>callbacks.click({target:{closest:()=>({dataset:data})}}),submit:(id,fields)=>callbacks.submit({target:{id,fields,dataset:{}},preventDefault(){}}),read:expr=>vm.runInContext(expr,root)};
}
const fresh=boot({'cigario-age-21':'yes'});
check('age verified setup',fresh.app.innerHTML.includes('Start My Collection')&&fresh.app.innerHTML.includes('Explore the Sample'));
check('does not silently write demo on first launch',!fresh.map.has(spaces.USER_KEY)&&!fresh.map.has(spaces.DEMO_KEY));
fresh.click({collectionSwitch:'demo'});check('demo visible and isolated',fresh.read('sumStock()')===44&&fresh.map.has(spaces.DEMO_KEY)&&!fresh.map.has(spaces.USER_KEY));
fresh.click({collectionSwitch:'personal'});check('personal opens empty',fresh.read('sumStock()')===0&&fresh.read('db.lots.length')===0);
check('sample data never copied',JSON.parse(fresh.map.get(spaces.DEMO_KEY)).lots.length===3&&JSON.parse(fresh.map.get(spaces.USER_KEY)).lots.length===0);
fresh.click({collectionSwitch:'demo'});check('demo still present on return',fresh.read('sumStock()')===44);
fresh.click({enterHumidor:'hum-main',enterView:'3d'});check('room uses explicit 3D mode',fresh.read('st.screen')==='humidor-room'&&fresh.read('st.roomView')==='3d');
check('3D room has inventory buttons',fresh.app.innerHTML.includes('data-room-tier="top"')&&fresh.app.innerHTML.includes('data-lot="demo-lot-1"'));
fresh.click({libraryScope:'room',libraryView:'library'});check('2D mode same room',fresh.read('st.screen')==='humidor-room'&&fresh.read('st.roomView')==='library'&&fresh.read('roomSummary(st.activeHumidorId).total')===36);
const sceneCtx={window:{}};vm.runInNewContext(sceneSource,sceneCtx);const scene=sceneCtx.window.CigarioCabinetLive;
const baseline=scene.geometry(),real=scene.geometry([{tier:'top',format:'Box',quantity:12},{tier:'middle',format:'Single',quantity:3}]);
check('legacy studio decorative assets preserved',Object.prototype.hasOwnProperty.call(baseline,'tobacco')&&Object.prototype.hasOwnProperty.call(baseline,'display_box'));
check('live library does not fabricate decorative cigars',!Object.prototype.hasOwnProperty.call(real,'tobacco')&&!Object.prototype.hasOwnProperty.call(real,'display_box'));
check('real stock proxies generated',Object.prototype.hasOwnProperty.call(real,'stock_box')&&Object.prototype.hasOwnProperty.call(real,'stock_tobacco'));
check('dynamic geometry bounded',Object.values(real).reduce((n,g)=>n+g.count/3,0)<4500);
const html=fs.readFileSync(path.join(WEB,'index.html'),'utf8'),sw=fs.readFileSync(path.join(WEB,'service-worker.js'),'utf8');
check('scripts and styles wired',html.includes('experience/collection-spaces.js')&&html.includes('experience/collection-spaces.css'));
check('offline SW references',sw.includes('experience/collection-spaces.js')&&sw.includes('experience/collection-spaces.css'));
check('no remote dependencies',!/fetch\(|XMLHttpRequest|https:\/\//.test(source));
console.log(JSON.stringify({status:'PASS',assertions:checks,personalStock:0,sampleStock:44,real3DGroups:Object.keys(real).length,stockIsolation:'PASS',demoGuard:'PASS'}));