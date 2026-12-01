/* Cigario V0.8.8: immersive architectural humidor world and 3D shelf navigation.
 * The cabinet is stationary. The viewpoint pans gently within its interior.
 * Interact with DOM box and slot controls so WebGL hit-testing never gates inventory.
 * 30 boxes maximum; only one selected 20-slot tray or cigar detail rendered at a time.
 * Offline, WebGL 1, no dependencies, no external assets or inventory mutations.
 */
(function(root){
'use strict';
const PI=Math.PI,TAU=PI*2;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const cleanColor=v=>/^#[a-f\d]{6}$/i.test(v||'')?v:'#7a513b';
const rgb=v=>[1,3,5].map(i=>parseInt(cleanColor(v).slice(i,i+2),16)/255);
function identity(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);}
function perspective(fov,ratio,near,far){const f=1/Math.tan(fov/2),a=new Float32Array(16);a[0]=f/ratio;a[5]=f;a[10]=(far+near)/(near-far);a[11]=-1;a[14]=2*far*near/(near-far);return a;}
function lookAt(eye,target){const sub=(a,b)=>a.map((v,i)=>v-b[i]);const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const norm=a=>{const n=Math.hypot(...a)||1;return a.map(v=>v/n);};const z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-x.reduce((n,v,i)=>n+v*eye[i],0),-y.reduce((n,v,i)=>n+v*eye[i],0),-z.reduce((n,v,i)=>n+v*eye[i],0),1]);}
const woodBase={oak:'#96714b',walnut:'#583727',cedar:'#b4774c',mahogany:'#763d32',cherry:'#965438',ebony:'#292524',teak:'#a07842',maple:'#c3a076'};
const metalBase={'brushed-gold':'#d2ad70','aged-brass':'#a88246',graphite:'#454c4d',silver:'#b0b8bf'};
const liningBase={cedar:'#a46b4c',suede:'#78634f',leather:'#3d3029',velvet:'#3b594b',felt:'#55534c',plush:'#c1ad91',marble:'#cbc5b8',graphite:'#31393a',satin:'#9a8575'};
const wrapperBase={natural:'#a8764b',claro:'#d8ba82',colorado:'#965737',maduro:'#58362c',oscuro:'#30251f'};
const defaults={wood:'walnut',stain:'#72513a',lining:'cedar',metal:'brushed-gold',sheen:48,monogram:''};
function geometry(choices){
 const items=[],opts=choices||{},mode=opts.mode||'rack',boxes=opts.boxes||[],box=opts.box||null;
 function quad(id,points,n,color,kind,uv,extra){items.push({id,kind:kind||'wood',color,extra:extra||null,vertices:[0,1,2,0,2,3].flatMap(i=>[...points[i],...n,...(uv||[[0,0],[1,0],[1,1],[0,1]])[i]])});}
 function rect(id,cx,cy,cz,w,h,d,color,kind,extra){
  const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2,z0=cz-d/2,z1=cz+d/2;
  const sides=[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]]];
  for(const s of sides)quad(id,s.slice(0,4),s[4],color,kind,null,extra);
 }
 function rod(id,cx,cy,cz,len,r,color,kind,segments=12){
  for(let i=0;i<segments;i++){const a=TAU*i/segments,b=TAU*(i+1)/segments;const points=[[cx-len/2,cy+Math.cos(a)*r,cz+Math.sin(a)*r],[cx+len/2,cy+Math.cos(a)*r,cz+Math.sin(a)*r],[cx+len/2,cy+Math.cos(b)*r,cz+Math.sin(b)*r],[cx-len/2,cy+Math.cos(b)*r,cz+Math.sin(b)*r]];
   quad(id,points,[0,Math.cos((a+b)/2),Math.sin((a+b)/2)],color,kind,[[0,i/segments],[1,i/segments],[1,(i+1)/segments],[0,(i+1)/segments]]);}
 }
 function label(id,x,y,z,w,h,text,style){
  quad(id,[[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],[0,0,1],style?.band||'#775635','label',null,{text,style});
 }
 root.CigarioVaultWorld?.build({quad,rect,rod,label},mode,opts.finish||{},opts.humidorName);
 if(mode==='rack'){
  // Fixed interior cabinet; the camera looks into an open lighted cavity.
  const finish=opts.finish||{};const stain=cleanColor(finish.stain||'#72513a');
  rect('interior-back',0,0,-.8,4.52,5.32,.13,'#987554','wood',{surface:'cedar'});
  rect('interior-left',-2.28,0,-.32,.19,5.5,1.04,stain,'wood',{surface:'cedar'});
  rect('interior-right',2.28,0,-.32,.19,5.5,1.04,stain,'wood',{surface:'cedar'});
  rect('top-arch',0,2.78,.16,4.8,.34,1.12,stain,'wood',{surface:'cedar'});
  rect('bottom-plinth',0,-2.78,.16,4.8,.33,1.12,stain,'wood',{surface:'cedar'});
  for(let row=0;row<6;row++){
   const y=2.18-row*.86-.39;
   rect('shelf-'+row,0,y,-.22,4.4,.09,.85,stain,'wood',{surface:'cedar'});
   rect('shelf-gold-'+row,0,y+.064,.18,4.3,.015,.07,'#c7a66c','metal');
  }
  const zones=['top','middle','bottom'];const positions=zones.flatMap(t=>{const group=boxes.filter(b=>b.tier===t).slice(0,10);return Array.from({length:10},(_,i)=>group[i]||null);});
  for(let i=0;i<MAX_RENDER_BOXES;i++){
   const b=positions[i];if(!b)continue;
   const col=i%5,row=Math.floor(i/5);const x=-1.77+col*.885,y=2.11-row*.86;
   const p=b.style||defaults,stainColor=cleanColor(p.stain||woodBase[p.wood]||'#765037');
   rect('box-body-'+i,x,y,-.05,.79,.56,.62,stainColor,'wood',{style:p,surface:'cedar'});
   rect('box-inlay-'+i,x,y,.28,.70,.39,.013,liningBase[p.lining]||'#7e5a45','lining',{surface:p.lining||'cedar'});
   rect('box-inlay-frame-'+i,x,y+.22,.31,.72,.018,.04,metalBase[p.metal]||'#ad8d64','metal');
   rect('box-clasp-'+i,x,y-.19,.323,.19,.07,.07,metalBase[p.metal]||'#d2ad70','metal');
   label('box-label-'+i,x,y,.322,.57,.19,((p.monogram?p.monogram+' · ':'')+b.name).slice(0,40),{band:stainColor,ink:'#f7dfb6'});
  }
 }else if(mode==='box'&&box){
  const style={...defaults,...(box.style||{})},stain=cleanColor(style.stain),lining=liningBase[style.lining]||'#795339',metal=metalBase[style.metal]||'#c5a36a';
  rect('tray-body',0,0,-.20,4.62,3.60,.68,stain,'wood',{style,surface:'cedar'});
  rect('tray-lining',0,0,.15,4.24,3.24,.045,lining,'lining',{surface:style.lining});
  rect('tray-rim-top',0,1.68,.20,4.48,.12,.16,stain,'wood',{style});
  rect('tray-rim-bottom',0,-1.68,.20,4.48,.12,.16,stain,'wood',{style});
  rect('tray-rim-left',-2.19,0,.20,.12,3.36,.16,stain,'wood',{style});
  rect('tray-rim-right',2.19,0,.20,.12,3.36,.16,stain,'wood',{style});
  for(let i=0;i<SLOTS;i++){
   const x=-1.67+(i%5)*.84,y=1.20-Math.floor(i/5)*.80;
   rect('well-'+i,x,y,.196,.71,.66,.012,lining,'well',{surface:style.lining});
   const slot=box.slots[i];if(!slot)continue;
   const s=slot.style||{},col=wrapperBase[s.wrapper]||wrapperBase.natural;
   rod('cigar-'+i,x,y,.40,.59,.09,col,'cigar',12);
   rod('band-base-'+i,x,y,.411,.25,.097,s.band||'#80613c','metal',12);
   label('cigar-label-'+i,x,y,.515,.51,.11,(s.label||slot.name||'CIGARIO').slice(0,40),s);
  }
  label('box-nameplate',0,-1.56,.34,1.98,.14,(style.monogram?style.monogram+' · ':'')+box.name,{band:metal,ink:'#171714'});
 }else if(mode==='cigar'){
  const slot=opts.slot||{},s=slot.style||{},col=wrapperBase[s.wrapper]||wrapperBase.natural;
  rect('examine-back',0,0,-.35,4.8,2.5,.1,'#251f19','wood');
  rect('examine-lining',0,0,-.20,4.25,2.12,.03,'#68503f','lining');
  rod('hero-cigar',0,.09,.35,3.45,.28,col,'cigar',24);
  rod('hero-band',0,.09,.36,1.45,.286,s.band||'#80613c','metal',24);
  label('hero-label',0,.08,.665,2.30,.26,(s.label||slot.name||'CIGARIO').slice(0,40),s);
 }
 return items;
}
const MAX_RENDER_BOXES=30,SLOTS=20;
const shaderV=`attribute vec3 aPos;attribute vec3 aNormal;attribute vec2 aUV;uniform mat4 uProjection,uView;varying vec3 vN;varying vec2 vUV;varying vec3 vP;void main(){vN=aNormal;vUV=aUV;vP=aPos;gl_Position=uProjection*uView*vec4(aPos,1.);}`;
const shaderF=`precision mediump float;
varying vec3 vN;varying vec2 vUV;varying vec3 vP;
uniform vec3 uColor,uLight;uniform float uWood,uEmissive,uLabel,uSpecies,uGloss,uSurfaceOn;
uniform sampler2D uTex,uSurfaceTex;
void main(){
 vec3 n=normalize(vN);
 vec3 key=normalize(vec3(-.47,.72,1.1));vec3 fill=normalize(vec3(.63,.16,.7));
 float diffuse=max(0.,dot(n,key))*.58+max(0.,dot(n,fill))*.24;
 // Pooled warm shelf/sconce light without expensive shadow maps or external engine assets.
 vec3 lampA=vec3(-3.8,1.78,-1.92)-vP;
 vec3 lampB=vec3(3.8,1.78,-1.92)-vP;
 vec3 ceilingLight=vec3(0.,3.32,4.2)-vP;
 float warmBounce= max(dot(n,normalize(lampA)),0.)*(.68/(1.+.092*dot(lampA,lampA)))
                  +max(dot(n,normalize(lampB)),0.)*(.68/(1.+.092*dot(lampB,lampB)))
                  +max(dot(n,normalize(ceilingLight)),0.)*(.85/(1.+.055*dot(ceilingLight,ceilingLight)));
 float grain=sin(vP.x*(42.+uSpecies*4.)+sin(vP.y*11.)*2.)*.035+sin(vP.z*17.+vP.x*23.)*.024;
 vec3 base=uColor*(1.+uWood*grain);
 vec3 surface=texture2D(uSurfaceTex,vUV).rgb;
 base=mix(base,base*.35+surface*.65,uSurfaceOn*.86);
 float cavity=smoothstep(0.,.19,min(min(vUV.x,vUV.y),min(1.-vUV.x,1.-vUV.y)));
 float occlusion=mix(.78,1.,cavity);
 vec3 lit=base*(.33+diffuse+warmBounce)*uLight*occlusion;
 float gloss=pow(max(dot(reflect(-key,n),normalize(vec3(0.,.0,1.))),0.),20.)*uGloss;
 lit+=vec3(1.,.86,.62)*gloss*.36 + base*uEmissive;
 if(uLabel>.5){vec4 tex=texture2D(uTex,vUV);lit=mix(lit,tex.rgb,tex.a);}
 lit=lit/(lit+vec3(.32)); // inexpensive filmic-style highlight rolloff
 lit=pow(lit,vec3(.92));
 gl_FragColor=vec4(lit,1.);
}`
// Group surfaces with identical physical/material parameters. Legacy mesh-per-face
// rendering had hundreds of draw calls; batching preserves label textures separately.
function batches(items){
 const out=[],index=new Map();
 for(const part of items){
  if(part.kind==='label'){out.push(part);continue;}
  const style=part.extra?.style||{};
  const key=[part.kind,part.color,part.extra?.surface||'',style.wood||'',style.sheen??'',part.extra?.glow??''].join('|');
  let target=index.get(key);
  if(!target){target={...part,id:'batch-'+out.length,vertices:[]};index.set(key,target);out.push(target);}
  for(const value of part.vertices)target.vertices.push(value);
 }
 return out;
}
function compile(gl,type,code){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const log=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error('3D shader error: '+log);}return s;}
function materialLabel(doc,item){
 const canvas=doc.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');if(!ctx)return canvas;
 const style=item.extra?.style||{},band=cleanColor(style.band||'#725036'),ink=cleanColor(style.ink||'#f8e7cb');
 ctx.fillStyle=band;ctx.fillRect(0,0,512,128);ctx.strokeStyle='#efd4a280';ctx.lineWidth=5;ctx.strokeRect(9,9,494,110);
 ctx.font='700 36px Georgia,serif';ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
 const text=String(item.extra?.text||'CIGARIO');const max=476;let size=36;
 while(ctx.measureText(text).width>max&&size>16){size-=2;ctx.font='700 '+size+'px Georgia,serif';}
 ctx.fillText(text,256,65,max);return canvas;
}
function create(element,opt){const canvas=element.querySelector('canvas');if(!canvas)return null;const gl=canvas.getContext('webgl',{antialias:true,alpha:false,depth:true,powerPreference:'low-power'});if(!gl)return null;
 const vs=compile(gl,gl.VERTEX_SHADER,shaderV),fs=compile(gl,gl.FRAGMENT_SHADER,shaderF);const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('3D shader link failed');gl.deleteShader(vs);gl.deleteShader(fs);
 const fields={pos:gl.getAttribLocation(program,'aPos'),normal:gl.getAttribLocation(program,'aNormal'),uv:gl.getAttribLocation(program,'aUV'),projection:gl.getUniformLocation(program,'uProjection'),view:gl.getUniformLocation(program,'uView'),color:gl.getUniformLocation(program,'uColor'),light:gl.getUniformLocation(program,'uLight'),wood:gl.getUniformLocation(program,'uWood'),species:gl.getUniformLocation(program,'uSpecies'),gloss:gl.getUniformLocation(program,'uGloss'),emissive:gl.getUniformLocation(program,'uEmissive'),label:gl.getUniformLocation(program,'uLabel'),tex:gl.getUniformLocation(program,'uTex'),surface:gl.getUniformLocation(program,'uSurfaceTex'),surfaceOn:gl.getUniformLocation(program,'uSurfaceOn')};
 const geom=geometry(opt),mesh=batches(geom),parts=[],textures=[];
 for(const part of mesh){const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(part.vertices),gl.STATIC_DRAW);const entry={...part,buffer,count:part.vertices.length/8,texture:null};
  if(part.kind==='label'){const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,materialLabel(root.document,part));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);entry.texture=texture;textures.push(texture);}
  parts.push(entry);
 }
 const light=(opt.finish||{}).lighting==='gallery-neutral'?[1.08,1.06,1.03]:(opt.finish||{}).lighting==='soft-amber'?[1.15,.89,.69]:[1.16,1.02,.83];
 const quality=root.CigarioImmersiveQuality?.get?.()||{dpr:1.3,cap:1250};
 const surfaceNames=['cedar','suede','leather','velvet','felt','plush','marble','graphite','satin','vault-walnut','vault-stone','vault-plaster','vault-leather'];
 const materials=Object.create(null);let dead=false,frame=0;
 const fallbackPixel=new Uint8Array([158,144,118,255]);
 for(const material of surfaceNames){
  const texture=gl.createTexture();textures.push(texture);materials[material]=texture;
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,fallbackPixel);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  if(typeof root.Image==='function'){
   const image=new root.Image();image.decoding='async';
   image.onload=()=>{if(dead)return;try{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);request();}catch(_){/* Retain safe 1px texture on unsupported GPU. */}};
   image.onerror=()=>{/* Uses local fallback texel; offline inventory remains available. */};
   image.src=material.startsWith('vault-')?'assets/material-'+material+'-v088.webp':'assets/material-'+material+'-v087.webp';
  }
 }
 const levels={top:1.5,middle:0,bottom:-1.5};
 const targetLevel=opt.mode==='rack'?(levels[opt.zone]??0):0;
 let viewLevel=opt.mode==='rack'&&opt.initial?.mode==='rack'?(levels[opt.initial.zone]??targetLevel):targetLevel;
 const saved=opt.initial?.mode===opt.mode?opt.initial:null;
 let current={yaw:clamp(Number(saved?.yaw)||0,-.72,.72),pitch:clamp(Number(saved?.pitch)||0,-.48,.48),zoom:clamp(Number(saved?.zoom)||1,.66,1.44),slide:clamp(Number(saved?.slide)||0,-1.45,1.45)};
 let target={...current};
 const reduced=()=>root.CigarioDisplay?.get?.()?.motion==='reduce'||root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 function draw(){if(dead)return;
  const box=canvas.getBoundingClientRect(),dpr=Math.min(root.devicePixelRatio||1,quality.dpr||1.3);
  const limit=quality.cap||1250;
  const w=Math.max(1,Math.min(limit,Math.round(box.width*dpr)));
  const h=Math.max(1,Math.min(limit,Math.round(box.height*dpr)));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
  const aspect=w/h,fov=opt.mode==='cigar'?.78:opt.mode==='rack'?.94:.86;
  const ideal=opt.mode==='rack'?Math.max(6.3,4.25/(2*Math.tan(fov/2)*Math.max(aspect,.3))*.95)
    :opt.mode==='cigar'?6.5:Math.max(6.4,4.4/(2*Math.tan(fov/2)*Math.max(aspect,.3))*.96);
  const dist=ideal*current.zoom;
  const level=opt.mode==='rack'?viewLevel:0;
  const eye=[current.slide,opt.mode==='rack'?-.83+level*.13:-.36,dist];
  const look=[current.slide+Math.sin(current.yaw)*4.6,level*.88+Math.sin(current.pitch)*3.2,-1.18];
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(.25,.18,.13,1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
  gl.uniformMatrix4fv(fields.projection,false,perspective(fov,aspect,.1,40));gl.uniformMatrix4fv(fields.view,false,lookAt(eye,look));
  gl.uniform3fv(fields.light,light);gl.uniform1i(fields.tex,0);gl.uniform1i(fields.surface,1);
  for(const part of parts){
   gl.bindBuffer(gl.ARRAY_BUFFER,part.buffer);
   for(const [loc,len,off] of [[fields.pos,3,0],[fields.normal,3,12],[fields.uv,2,24]]){
    if(loc<0)continue;gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,len,gl.FLOAT,false,32,off);
   }
   gl.uniform3fv(fields.color,rgb(part.color));
   gl.uniform1f(fields.wood,part.kind==='wood'?1:0);
   gl.uniform1f(fields.species,Math.max(0,['oak','walnut','cedar','mahogany','cherry','ebony','teak','maple'].indexOf(part.extra?.style?.wood||'oak')));
   gl.uniform1f(fields.gloss,part.kind==='wood'?Number(part.extra?.style?.sheen??45)/100:part.kind==='metal'?.8:part.kind==='lining'&&part.extra?.surface==='marble'?.64:.08);
   gl.uniform1f(fields.emissive,part.extra?.glow|| (part.kind==='metal'?.13:0));
   gl.uniform1f(fields.label,part.kind==='label'?1:0);
   const texName=part.extra?.surface;
   gl.uniform1f(fields.surfaceOn,texName&&materials[texName]?1:0);
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,materials[texName]||materials.cedar);
   if(part.texture){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,part.texture);}
   gl.drawArrays(gl.TRIANGLES,0,part.count);
  }
  // Accessible DOM action points are projected onto the REAL world bay positions.
  const points=element.querySelectorAll?.('[data-world-slot]')||[];
  if(points.length&&root.CigarioVaultWorld?.layout){
   const places=root.CigarioVaultWorld.layout(opt.boxes);
   const projection=perspective(fov,aspect,.1,40),view=lookAt(eye,look);
   const mul=(m,x,y,z,h)=>[m[0]*x+m[4]*y+m[8]*z+m[12]*h,m[1]*x+m[5]*y+m[9]*z+m[13]*h,m[2]*x+m[6]*y+m[10]*z+m[14]*h,m[3]*x+m[7]*y+m[11]*z+m[15]*h];
   for(const node of points){const item=places[Number(node.dataset.worldSlot)];if(!item){node.hidden=true;continue;}
    const v=mul(view,item.x,item.y,item.z,1),c=mul(projection,...v);
    const visible=c[3]>.05&&Math.abs(c[0]/c[3])<.95&&Math.abs(c[1]/c[3])<.88;
    node.hidden=!visible;if(visible){node.dataset.projected='true';node.style.left=(50+50*c[0]/c[3]).toFixed(2)+'%';node.style.top=(50-50*c[1]/c[3]).toFixed(2)+'%';}
   }
  }
 }
 function step(){frame=0;if(dead)return;let moving=false; for(const k of ['yaw','pitch','zoom','slide']){
  const delta=target[k]-current[k];if(Math.abs(delta)>.001){current[k]+=reduced()?delta:delta*.20;moving=true;}else current[k]=target[k];}
  const levelDelta=targetLevel-viewLevel;if(Math.abs(levelDelta)>.002){viewLevel+=reduced()?levelDelta:levelDelta*.16;moving=true;}else viewLevel=targetLevel;
  draw();if(moving)request();
 }
 function request(){if(!frame&&!dead&&(!root.document?.hidden))frame=root.requestAnimationFrame(step);}
 function pan(dx,dy){target.yaw=clamp(target.yaw-dx*.0030,-.72,.72);target.pitch=clamp(target.pitch-dy*.0028,-.48,.48);request();}
 function scale(delta){target.zoom=clamp(target.zoom+delta,.66,1.44);request();}
 function reset(){target={yaw:0,pitch:0,zoom:1,slide:0};request();}
 function move(direction){
  if(direction==='left'||direction==='right')target.slide=clamp(target.slide+(direction==='left'?-.25:.25),-1.45,1.45);
  else if(direction==='forward'||direction==='back')target.zoom=clamp(target.zoom+(direction==='forward'?-.07:.07),.66,1.44);
  else return false;
  request();return true;
 }
 const listeners=[];const on=(target,name,fn,opt)=>{if(!target?.addEventListener)return;target.addEventListener(name,fn,opt);listeners.push([target,name,fn,opt]);};const points=new Map();let pinch=0;
 const measure=()=>{const arr=[...points.values()];return arr.length<2?0:Math.hypot(arr[0].x-arr[1].x,arr[0].y-arr[1].y);};
 on(canvas,'pointerdown',ev=>{points.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});canvas.setPointerCapture?.(ev.pointerId);if(points.size>=2)pinch=measure();});
 on(canvas,'pointermove',ev=>{const p=points.get(ev.pointerId);if(!p)return;points.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});if(points.size>1){const next=measure();if(pinch)scale((pinch-next)*.003);pinch=next;}else pan(ev.clientX-p.x,ev.clientY-p.y);});
 for(const name of ['pointerup','pointercancel'])on(canvas,name,ev=>points.delete(ev.pointerId));
 on(canvas,'keydown',ev=>{
  const key={ArrowUp:[0,-16],ArrowDown:[0,16],ArrowLeft:[-16,0],ArrowRight:[16,0]}[ev.key];
  if(key){ev.preventDefault();pan(...key);}
  if(['a','A','d','D'].includes(ev.key)){ev.preventDefault();target.slide=clamp(target.slide+(ev.key.toLowerCase()==='a' ?-.19:.19),-1.45,1.45);request();}
  if(['w','W','s','S'].includes(ev.key)){ev.preventDefault();scale(ev.key.toLowerCase()==='w' ?-.06:.06);}
  if(ev.key==='Home'){ev.preventDefault();reset();}
 });
 on(canvas,'wheel',ev=>{ev.preventDefault();scale(Math.sign(ev.deltaY)*.05);},{passive:false});
 on(root,'resize',request);on(root.visualViewport,'resize',request);on(root.document,'visibilitychange',()=>{if(!root.document.hidden)request();});
 const lost=ev=>{ev.preventDefault();dead=true;const stage=canvas.closest('.interior-stage');stage?.classList.add('interior-unavailable');const status=stage?.querySelector('[data-interior-fallback]');if(status)status.textContent='3D graphics paused. Your collection remains available in standard library mode.';};on(canvas,'webglcontextlost',lost);
 request();return {mode:opt.mode,renderGroups:parts.length,drawCalls:parts.length,triangles:parts.reduce((n,p)=>n+p.count/3,0),pan,scale,reset,move,destroy(){dead=true;if(frame)root.cancelAnimationFrame(frame);for(const [target,n,fn,opts]of listeners)target.removeEventListener(n,fn,opts);try{for(const p of parts)gl.deleteBuffer(p.buffer);for(const t of textures)gl.deleteTexture(t);gl.deleteProgram(program);}catch(_){/* Lost GPU context: browser already reclaimed buffers. */}},snapshot(){return {...current,mode:opt.mode,zone:opt.zone,viewLevel,renderGroups:parts.length,drawCalls:parts.length,triangles:parts.reduce((n,p)=>n+p.count/3,0)};}};
}
let active=null;
function unmount(){active?.destroy();active=null;}
function mount(element,options){unmount();try{if(!element)return false;const scene=create(element,options||{});if(!scene){element.classList.add('interior-unavailable');return false;}active=scene;return true;}catch(err){element?.classList.add('interior-unavailable');const fallback=element?.querySelector('[data-interior-fallback]');if(fallback)fallback.textContent='3D graphics are unavailable. Use the box and slot buttons below; your inventory is safe.';return false;}}
root.CigarioInterior3D=Object.freeze({geometry,mount,unmount,active:()=>!!active,diagnostics:()=>active?.snapshot()||null,reset:()=>active?.reset(),move:direction=>active?.move(direction),version:'0.8.8-world'});
})(window);