'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../app/src/main/assets/web');
const source=fs.readFileSync(path.join(dir,'experience/grand-live.js'),'utf8');
let drawCalls=0,frameID=0,deletions=0,emissiveValues=[];const pending=[];
const methods=['enable','disable','depthFunc','clearColor','useProgram','attachShader','shaderSource','compileShader','linkProgram','activeTexture','bindTexture','texImage2D','texParameteri','generateMipmap','bindBuffer','bufferData','uniformMatrix4fv','uniform3fv','uniform1i','viewport','clear','depthMask','blendFunc','enableVertexAttribArray','vertexAttribPointer'];
const gl={VERTEX_SHADER:1,FRAGMENT_SHADER:2,COMPILE_STATUS:3,LINK_STATUS:4,DEPTH_TEST:5,LEQUAL:6,COLOR_BUFFER_BIT:7,DEPTH_BUFFER_BIT:8,BLEND:9,SRC_ALPHA:10,ONE_MINUS_SRC_ALPHA:11,TEXTURE0:12,TEXTURE_2D:13,RGBA:14,UNSIGNED_BYTE:15,TEXTURE_MIN_FILTER:16,TEXTURE_MAG_FILTER:17,LINEAR:18,LINEAR_MIPMAP_LINEAR:19,TEXTURE_WRAP_S:20,TEXTURE_WRAP_T:21,CLAMP_TO_EDGE:22,REPEAT:23,ARRAY_BUFFER:24,STATIC_DRAW:25,FLOAT:26,TRIANGLES:27};
for(const method of methods)gl[method]=()=>{};
Object.assign(gl,{createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),createTexture:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:(program,n)=>n==='aPosition'?0:n==='aNormal'?1:2,getUniformLocation:(p,name)=>name,drawArrays:(mode,start,count)=>{assert.equal(mode,gl.TRIANGLES);assert.ok(count>0);drawCalls++;},deleteBuffer:()=>deletions++,deleteTexture:()=>{},deleteProgram:()=>{},uniform1f:(name,val)=>{if(name==='uEmissive')emissiveValues.push(val);},getShaderInfoLog:()=>'',getProgramInfoLog:()=>''});
const canvasListeners=new Map(),stageListeners=new Map();
const controls=new Map(),shelves=['top','middle','bottom'].map(id=>({dataset:{cabinetShelf:id},attrs:{},setAttribute(k,v){this.attrs[k]=v;}}));
const actions=['left','right','both','reset'].map(id=>({dataset:{cabinetAction:id},attrs:{},set textContent(t){this.label=t;},setAttribute(k,v){this.attrs[k]=v;}}));
for(const b of actions)controls.set(b.dataset.cabinetAction,b);
const label={textContent:''};
const canvas={width:0,height:0,getContext:()=>gl,getBoundingClientRect:()=>({width:380,height:470}),addEventListener:(name,fn)=>canvasListeners.set(name,fn),removeEventListener:name=>canvasListeners.delete(name),setPointerCapture(){},closest:()=>null};
const stage={querySelector:s=>s==='canvas'?canvas:s==='[data-cabinet-focus-label]'?label:(s.match(/data-cabinet-action="([a-z-]+)"/)?.[1]?controls.get(s.match(/data-cabinet-action="([a-z-]+)"/)[1]):null),querySelectorAll:s=>s==='[data-cabinet-shelf]'?shelves:[],addEventListener:(name,fn)=>stageListeners.set(name,fn),removeEventListener:name=>stageListeners.delete(name),classList:{add:()=>{}}};
const root={devicePixelRatio:1,requestAnimationFrame:fn=>{pending.push(fn);return ++frameID;},cancelAnimationFrame:()=>{},Image:class{set src(v){assert.ok(/^assets\/wood-grain-[a-z]+\.svg$/.test(v));}},CigarioDisplay:{get:()=>({motion:'auto'})}};root.window=root;root.document={};root.matchMedia=()=>({matches:false});
vm.runInNewContext(source,root);const api=root.CigarioCabinetLive;
assert.ok(api.version.startsWith('0.8.5-'),'Compatible collection-aware renderer');
const g=api.geometry(),ids=Object.keys(g);let checks=0;function test(label,ok){assert.ok(ok,label);checks++;}
test('architecture refined',ids.length>=25 && ids.length<=45);
test('instrument bezel',ids.includes('instrument_tick'));
test('brass door hardware',ids.includes('door_left_hinge')&&ids.includes('door_right_hinge'));
test('box faces',ids.includes('display_box'));
for(const id of ['shelf_top_light','shelf_middle_light','shelf_bottom_light'])test('shelf lighting '+id,ids.includes(id));
const triangles=ids.reduce((a,id)=>a+g[id].count/3,0);test('mobile triangle budget',triangles<6000&&triangles>2300);
function drain(){let n=0;while(pending.length){const fn=pending.shift();fn();if(++n>160)throw Error('Animation loop failed to stop when idle');}}
function click(id){const b=controls.get(id);stageListeners.get('click')({target:{closest:()=>b}});}
function shelf(id){const b=shelves.find(x=>x.dataset.cabinetShelf===id);stageListeners.get('click')({target:{closest:()=>b}});}
test('first mount',api.mount(stage,{wood:'oak',stain:'#9a6643'}));drain();
const first=api.diagnostics();test('initial 3D snapshot',first.meshGroups===ids.length&&first.selected==='all');
click('both');drain();let snap=api.diagnostics();test('both hinges open',snap.targets.left< -1 && snap.targets.right>1);test('both control label',controls.get('both').attrs['aria-pressed']==='true');
shelf('middle');drain();snap=api.diagnostics();test('middle focus and camera',snap.selected==='middle'&&Math.abs(snap.focusY-.08)<.01);test('middle pressed',shelves.find(x=>x.dataset.cabinetShelf==='middle').attrs['aria-pressed']==='true');test('emissive focus accent',emissiveValues.some(x=>x>.85));
const saved=api.diagnostics();api.unmount();test('geometry cleaned',deletions>=ids.length&& !api.isMounted());
api.mount(stage,{wood:'ebony',stain:'#353332'},saved);drain();snap=api.diagnostics();test('restore door view across finish',snap.selected==='middle'&&snap.targets.left< -1 && snap.targets.right>1&&Math.abs(snap.zoom-saved.zoom)<.001);
shelf('top');drain();snap=api.diagnostics();test('top focus',snap.selected==='top'&&Math.abs(snap.focusY-1.22)<.01);click('reset');drain();test('reset camera focus',api.diagnostics().selected==='all'&&Math.abs(api.diagnostics().focusY-.25)<.01);click('both');drain();test('close both doors',api.diagnostics().targets.left===0&&api.diagnostics().targets.right===0);
const before=drawCalls;api.update({wood:'teak',stain:'#b58955',glass:'smoked',hardware:'graphite'});drain();test('live finish update',drawCalls>before);
canvasListeners.get('pointerdown')({pointerId:1,clientX:100,clientY:120});canvasListeners.get('pointermove')({pointerId:1,clientX:380,clientY:280});test('orbit clamped',Math.abs(api.diagnostics().yaw)<=.64);canvasListeners.get('pointerup')({pointerId:1});
canvasListeners.get('keydown')({key:'3',preventDefault(){}});drain();test('keyboard shelf navigation',api.diagnostics().selected==='bottom');
api.unmount();test('unmount cleared',!api.isMounted()&&stageListeners.size===0);
const app=fs.readFileSync(path.join(dir,'app.js'),'utf8'),css=fs.readFileSync(path.join(dir,'experience/grand-live.css'),'utf8');
test('inventory link separate',app.includes('data-cabinet-location')&&app.includes('st.locationFilter=loc')&&app.includes("(String(l.location||'').trim()||'Unassigned')===st.locationFilter"));test('live view snapshot restored across render',app.includes('cabinetViewState')&&app.includes('cabinetMountedHumidorId'));
test('fallback and light theme retained',css.includes('.grand-live-unavailable .grand-gallery-shelf{display:none}')&&css.includes('marble-white'));
test('fully offline',!/fetch\(|XMLHttpRequest|https:\/\//.test(source));
console.log(JSON.stringify({status:'PASS',assertions:checks,groups:ids.length,triangles,drawCalls,inventoryWrites:0,scene:'experimental'}));