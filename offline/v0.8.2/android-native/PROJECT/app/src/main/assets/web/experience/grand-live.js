/* Cigario Grand Humidor v0.8.5: collection-aware offline WebGL cabinet.
 * Structural 3D with independently hinged glass doors, wood grain, gallery trays
 * and bounded orbit. No imported libraries, runtime network, telemetry or sensors.
 * Never represent this modeling study as the approved photoreal final GLB.
 */
(function(root){
'use strict';
const TAU=Math.PI*2, PI=Math.PI;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function identity(){return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);}
function multiply(a,b){const c=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++){let x=0;for(let k=0;k<4;k++)x+=a[k*4+i]*b[j*4+k];c[j*4+i]=x;}return c;}
function translate(x,y,z){const a=identity();a[12]=x;a[13]=y;a[14]=z;return a;}
function rotateY(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]);}
function perspective(fovy,aspect,near,far){const f=1/Math.tan(fovy/2),a=new Float32Array(16);a[0]=f/aspect;a[5]=f;a[10]=(far+near)/(near-far);a[11]=-1;a[14]=2*far*near/(near-far);return a;}
function lookAt(eye,target){const sub=(a,b)=>a.map((v,i)=>v-b[i]);const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};const z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-x.reduce((s,v,i)=>s+v*eye[i],0),-y.reduce((s,v,i)=>s+v*eye[i],0),-z.reduce((s,v,i)=>s+v*eye[i],0),1]);}
function rgb(hex){const s=/^#[a-f\d]{6}$/i.test(hex)?hex:'#98704c';return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);}
function geometry(inventory){const result={};function group(id){return result[id]||(result[id]={data:[],count:0});}
 function quad(id,v,n,uv){const g=group(id),ds=g.data;for(const index of [0,1,2,0,2,3]){ds.push(...v[index],...n,...uv[index]);g.count++;}}
 function box(id,x,y,z,w,h,d){const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2;const uv=[[0,0],[1,0],[1,1],[0,1]];const f=[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]],[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]],[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]]];for(const a of f)quad(id,a.slice(0,4),a[4],uv);}
 function rod(id,x,y,z,length,r,segments=12){for(let k=0;k<segments;k++){const a=TAU*k/segments,b=TAU*(k+1)/segments;const v=[[x-length/2,y+r*Math.cos(a),z+r*Math.sin(a)],[x+length/2,y+r*Math.cos(a),z+r*Math.sin(a)],[x+length/2,y+r*Math.cos(b),z+r*Math.sin(b)],[x-length/2,y+r*Math.cos(b),z+r*Math.sin(b)]];const mid=(a+b)/2;quad(id,v,[0,Math.cos(mid),Math.sin(mid)],[[0,k/segments],[1,k/segments],[1,(k+1)/segments],[0,(k+1)/segments]]);}}
 function cylinderY(id,x,y,z,height,r,segments=12){for(let k=0;k<segments;k++){const a=TAU*k/segments,b=TAU*(k+1)/segments;const v=[[x+r*Math.cos(a),y-height/2,z+r*Math.sin(a)],[x+r*Math.cos(b),y-height/2,z+r*Math.sin(b)],[x+r*Math.cos(b),y+height/2,z+r*Math.sin(b)],[x+r*Math.cos(a),y+height/2,z+r*Math.sin(a)]];quad(id,v,[Math.cos((a+b)/2),0,Math.sin((a+b)/2)],[[k/segments,0],[(k+1)/segments,0],[(k+1)/segments,1],[k/segments,1]]);}}
 function ring(id,x,y,z,outer,inner,segments=32){for(let k=0;k<segments;k++){const a=TAU*k/segments,b=TAU*(k+1)/segments;const v=[[x+Math.cos(a)*outer,y+Math.sin(a)*outer,z],[x+Math.cos(b)*outer,y+Math.sin(b)*outer,z],[x+Math.cos(b)*inner,y+Math.sin(b)*inner,z],[x+Math.cos(a)*inner,y+Math.sin(a)*inner,z]];quad(id,v,[0,0,1],[[0,0],[1,0],[1,1],[0,1]]);}}
 // Body silhouette: deep walnut frame, carved crown and plinth, warm cedar interior.
 box('wood',0,0,-.48,3.18,4.38,.22);
 box('dark',0,.01,-.34,2.77,3.92,.085);
 box('cedar',0,.01,-.28,2.68,3.76,.04);
 box('wood',-1.53,.03,.30,.17,3.95,1.05);box('wood',1.53,.03,.30,.17,3.95,1.05);
 box('wood',0,2.09,.30,3.30,.20,1.10);box('wood',0,-2.07,.30,3.30,.23,1.10);
 box('wood',0,2.30,.34,3.49,.18,1.15);box('wood',0,2.43,.35,3.60,.11,1.19);
 box('wood',0,-2.24,.35,3.52,.17,1.17);box('wood',0,-2.40,.34,3.64,.14,1.25);
 // Applied cabinet details: crowned molding, recessed stiles, cedar fluting and brass joinery.
 for(let j=0;j<3;j++){
  box('wood',0,2.47+j*.038,.35,3.64-j*.072,.040,1.18-j*.014);
  box('wood',0,-2.45-j*.043,.34,3.61-j*.07,.041,1.20-j*.015);
 }
 for(const side of [-1,1]){
  box('gold',side*1.495,.04,.838,.018,3.90,.025);
  box('dark',side*1.405,.04,.856,.022,3.80,.027);
  box('wood',side*1.49,-2.50,.37,.30,.20,1.06);
 }
 for(let k=0;k<17;k++){
  const x=-1.25+k*.156;
  box('cedar',x,0,-.241,.022,3.60,.015);
 }
 box('gold',0,2.37,.96,3.55,.016,.014);box('gold',0,-2.37,.96,3.48,.014,.014);
 box('dark',0,2.22,.92,1.58,.19,.035);box('gold',0,2.34,.93,1.72,.018,.035);
 // Three real shelves with gold lips and inset gallery trays.
 for(let i=0;i<3;i++){
  const y=1.13-i*1.14;
  box('cedar',0,y,.23,2.85,.10,.75);
  box('gold',0,y+.035,.62,2.83,.025,.04);
  box('light',0,y+.12,-.14,2.57,.028,.035);
  box('shelf_'+(['top','middle','bottom'][i])+'_light',0,y+.16,-.145,2.47,.026,.037);
  box('gold',0,y-.029,.585,2.78,.016,.028);
  for(let j=-1;j<=1;j++){
   box('tray',j*.87,y+.15,.28,.78,.22,.57);
   box('gold',j*.87,y+.27,.55,.72,.025,.025);
  }
 }
 // Stock geometry is generated only from the authoritative active lot records. The
 // baseline exhibition still displays decorative examples in the separate Studio.
 if(Array.isArray(inventory)){
  const tiers={top:1.13,middle:-.01,bottom:-1.15};
  const records=inventory.filter(x=>x&&Object.prototype.hasOwnProperty.call(tiers,x.tier)&&Number.isFinite(x.quantity)&&x.quantity>0).slice(0,60);
  for(const tier of Object.keys(tiers)){
   // Grouped representations: four visible packs/boxes per shelf level maximum.
   // All records remain selectable through the adjacent exact inventory list.
   const at=records.filter(x=>x.tier===tier),count=Math.min(4,at.length),y=tiers[tier];
   for(let i=0;i<count;i++){
    const item=at[i],x=(i-(count-1)/2)*.64,z=.20;
    if(item.format==='Box'||item.format==='Pack'){
     box('stock_box',x,y+.24,z,.52,.26,.47);
     box('stock_label',x,y+.24,z+.248,.41,.16,.012);
     box('stock_band',x,y+.34,z+.258,.33,.016,.014);
    }else{
     for(let k=0;k<Math.min(3,item.quantity);k++){
      const z1=.11+k*.11;rod('stock_tobacco',x,y+.19,z1,.38,.055,10);
      rod('stock_bands',x+.048,y+.19,z1,.038,.059,10);
     }
    }
   }
  }
 }else{
  // Offline showroom sample artwork. Not used in a real collector's 3D library.
  for(let row=0;row<3;row++)for(let n=0;n<8;n++){
   const x=(n-3.5)*.33,y=1.35-row*1.14,z=.33;
   rod('tobacco',x,y,z,.275,.055,10);
   rod('bands',x+.052,y,z,.037,.059,10);
  }
  for(const x of [-1.01,1.01]){
   box('display_box',x,-.005,-.02,.68,.29,.16);
   box('gold',x,.14,.07,.56,.014,.018);
   box('dark',x,-.025,.066,.45,.12,.020);
   box('gold',x,-.08,.08,.30,.013,.009);
  }
 }
 // Gold instrument panel: values shown in interface as illustrative, never a live sensor.
 box('gold',0,-1.76,.56,.95,.28,.19);
 box('dark',0,-1.755,.675,.65,.17,.025);
 box('gold',-.56,-1.76,.63,.13,.13,.13);
 box('gold',.56,-1.76,.63,.13,.13,.13);
 ring('gold',0,-1.754,.694,.101,.077,32);
 ring('instrument_tick',0,-1.754,.696,.064,.061,32);
 for(let k=0;k<11;k++){
  const theta=Math.PI*.2+k*Math.PI*.061;
  box('instrument_tick',Math.cos(theta)*.052,-1.754+Math.sin(theta)*.052,.698,.009,.019,.008);
 }
 box('instrument_tick',0,-1.752,.703,.009,.082,.007);
 // Left and right independently hinged framed-glass doors.
 for(const side of ['left','right']){
  const s=side==='left'?1:-1,x=s*.71;
  box('door_'+side+'_wood',s*.065,0,0,.14,3.87,.13);
  box('door_'+side+'_wood',s*1.34,0,0,.14,3.87,.13);
  box('door_'+side+'_wood',x,1.86,0,1.45,.16,.13);
  box('door_'+side+'_wood',x,-1.86,0,1.45,.16,.13);
  box('door_'+side+'_inset',x,1.76,.067,1.26,.055,.027);
  box('door_'+side+'_inset',x,-1.76,.067,1.26,.055,.027);
  box('door_'+side+'_glass',x,0,.092,1.12,3.49,.008);
  // Architectural glazing rails create three distinct window panes per door.
  for(const y of [-.63,.63]){
   box('door_'+side+'_wood',x,y,.103,1.27,.067,.08);
   box('door_'+side+'_trim',x,y,.15,1.25,.014,.013);
  }
  for(const edge of [s*.08,s*1.34])box('door_'+side+'_trim',edge,0,.11,.028,3.65,.018);
  box('door_'+side+'_trim',x,1.80,.11,1.27,.028,.025);
  box('door_'+side+'_trim',x,-1.80,.11,1.27,.028,.025);
  box('door_'+side+'_handle',s*1.26,-.09,.21,.055,.37,.07);
  for(const y of [-1.46,1.46]){
   box('door_'+side+'_handle',s*.025,y,.10,.09,.18,.11);
   cylinderY('door_'+side+'_hinge',s*.025,y,.14,.24,.055,12);
  }
  box('door_'+side+'_handle',s*1.26,-.085,.155,.13,.075,.09);
 }
 // Gold border and reference base to anchor perspective.
 box('plaque',0,-2.235,1.01,.82,.065,.015);
 return result;
}
const VERT=`attribute vec3 aPosition;attribute vec3 aNormal;attribute vec2 aUV;uniform mat4 uProjection,uView,uModel;varying vec3 vNormal,vPosition;varying vec2 vUV;void main(){vec4 wp=uModel*vec4(aPosition,1.0);vPosition=wp.xyz;vNormal=mat3(uModel)*aNormal;vUV=aUV;gl_Position=uProjection*uView*wp;}`;
const FRAG=`precision mediump float;varying vec3 vNormal,vPosition;varying vec2 vUV;uniform vec3 uBase,uCamera,uWarm;uniform float uMetal,uGloss,uWood,uGlass,uGrain,uEmissive;uniform sampler2D uTexture;void main(){vec3 n=normalize(vNormal);vec3 a=normalize(vec3(-.42,.84,.71));vec3 b=normalize(vec3(.75,.56,.45));float d1=max(dot(n,a),0.0),d2=max(dot(n,b),0.0);vec3 l=vec3(.30,.32,.32)+d1*uWarm*.70+d2*vec3(.26,.31,.37);vec3 col=uBase;if(uWood>.5){vec3 tx=texture2D(uTexture,vUV*vec2(1.0,1.9)).rgb;col=mix(uBase,tx*uBase*1.8,uGrain*.60);}vec3 view=normalize(uCamera-vPosition);vec3 halfV=normalize(view+a);float spec=pow(max(dot(n,halfV),0.0),mix(17.0,86.0,uGloss));vec3 lit=col*l+(vec3(.9,.8,.61)*uMetal+vec3(.25))*spec*(.12+uGloss*.55)+col*uEmissive;if(uGlass>.0){float fres=pow(1.0-max(dot(view,n),0.0),3.0);lit=mix(lit,vec3(.84,.92,1.0),fres*.35);gl_FragColor=vec4(lit,clamp(uGlass+fres*.29,.06,.79));}else{lit=lit/(vec3(1.0)+lit*.18);gl_FragColor=vec4(pow(lit,vec3(.87)),1.0);}}`;
function createProgram(gl){const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Cabinet WebGL shader: '+gl.getShaderInfoLog(s));return s;};const prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VERT));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('Cabinet WebGL link: '+gl.getProgramInfoLog(prog));return prog;}
const aliases={stock_box:'box',stock_label:'light',stock_band:'gold',stock_tobacco:'tobacco',stock_bands:'bands',wood:'wood',dark:'dark',cedar:'cedar',gold:'gold',light:'light',tray:'tray',tobacco:'tobacco',bands:'bands',plaque:'gold',instrument_tick:'light',display_box:'box'};
function info(id){if(id.startsWith('shelf_'))return 'light';if(id.startsWith('door_')){if(id.endsWith('_wood'))return 'wood';if(id.endsWith('_inset'))return 'dark';if(id.endsWith('_glass'))return 'glass';return 'gold';}return aliases[id]||id;}
function create(canvas,finish,initial,options){const inventoryMode=options?.inventoryMode===true;const gl=canvas.getContext('webgl',{antialias:true,alpha:false,premultipliedAlpha:false,depth:true,powerPreference:'low-power'});if(!gl)throw Error('WebGL unavailable; showing the approved concept instead.');const program=createProgram(gl),model=geometry(inventoryMode?options?.inventory||[]:undefined);gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.055,.075,.063,1);const pos=gl.getAttribLocation(program,'aPosition'),normal=gl.getAttribLocation(program,'aNormal'),uv=gl.getAttribLocation(program,'aUV');const uni={};for(const n of ['uProjection','uView','uModel','uBase','uCamera','uWarm','uMetal','uGloss','uWood','uGlass','uGrain','uTexture','uEmissive'])uni[n]=gl.getUniformLocation(program,n);
 const buffers={};for(const [id,item]of Object.entries(model)){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(item.data),gl.STATIC_DRAW);buffers[id]={buffer:b,count:item.count};}
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([180,147,111,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 let finishState=finish||{},yYaw=-.18,elevation=.06,zoom=7.45,doors={left:0,right:0},targets={left:0,right:0},frame=0,dead=false,loadSeq=0,selected='all',focusY=.25,focusTarget=.25;
 const color=(id)=>{const hardware=finishState.hardware==='graphite'?'#858b91':finishState.hardware==='aged-brass'?'#a07947':'#f0c37c';return ({wood:finishState.stain||'#98704c',dark:'#21150f',cedar:'#b28b5b',gold:hardware,light:finishState.lighting==='gallery-neutral'?'#f1f5e8':finishState.lighting==='soft-amber'?'#ffb86a':'#fff2be',box:'#553421',tray:finishState.layout==='minimal'?'#232c25':'#553b2b',tobacco:finishState.wrapper==='claro'?'#c49e6c':finishState.wrapper==='oscuro'?'#3d251c':'#905733',bands:finishState.band==='minimal'?'#d7c8aa':'#be9656',glass:finishState.glass==='smoked'?'#667b85':'#bdd8d6',plaque:hardware})[id]||'#ffffff';};
 function loadGrain(){const seq=++loadSeq,wood=finishState.wood||'oak';const image=new Image();image.onload=()=>{if(dead||seq!==loadSeq)return;try{const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.drawImage(image,0,0,256,256);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);request();}catch(_){request();}};image.onerror=()=>request();image.src='assets/wood-grain-'+wood+'.svg';}
 function setFinish(next){const previous=finishState.wood;finishState=next||{};if(previous!==finishState.wood)loadGrain();request();}
 function angle(side,on){targets[side]=on?side==='left'?-1.85:1.85:0;const reduced=root.CigarioDisplay?.get()?.motion==='reduce'||root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;if(reduced)doors[side]=targets[side];request();}
 function reduced(){return root.CigarioDisplay?.get()?.motion==='reduce'||root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;}
 const shelfY={all:.25,top:1.22,middle:.08,bottom:-1.04};
 function reset(){yYaw=-.18;elevation=.06;zoom=7.45;selected='all';focusTarget=.25;if(reduced())focusY=focusTarget;request();}
 function restore(snapshot){if(!snapshot||typeof snapshot!=='object')return false;
  const finite=(v,min,max,fallback)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,min,max):fallback;
  yYaw=finite(snapshot.yaw,-.64,.64,-.18);elevation=finite(snapshot.elevation,-.26,.34,.06);zoom=finite(snapshot.zoom,6.25,10.3,7.45);
  selected=Object.prototype.hasOwnProperty.call(shelfY,snapshot.selected)?snapshot.selected:'all';
  focusTarget=shelfY[selected];focusY=finite(snapshot.focusY,-1.05,1.23,focusTarget);
  for(const side of ['left','right']){const limit=side==='left'?-1.85:1.85;const to=typeof snapshot.targets?.[side]==='number'&&Math.abs(snapshot.targets[side])>1?limit:0;targets[side]=to;doors[side]=finite(snapshot.doors?.[side],side==='left'?-1.85:0,side==='left'?0:1.85,to);}
  if(reduced()){focusY=focusTarget;doors.left=targets.left;doors.right=targets.right;}
  request();return true;
 }
 function orbit(dx,dy){yYaw=clamp(yYaw+dx*.006,-.64,.64);elevation=clamp(elevation+dy*.0035,-.26,.34);request();}
 function scale(delta){zoom=clamp(zoom+delta,6.25,10.3);request();}
 function setShelf(id){if(!Object.prototype.hasOwnProperty.call(shelfY,id))return false;selected=id;focusTarget=shelfY[id];if(reduced())focusY=focusTarget;request();return true;}
 function draw(){if(dead)return;const rect=canvas.getBoundingClientRect(),dpr=Math.min(root.devicePixelRatio||1,1.6);const w=Math.max(1,Math.min(900,Math.round(rect.width*dpr))),h=Math.max(1,Math.min(900,Math.round(rect.height*dpr)));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}const eyex=Math.sin(yYaw)*zoom,eyez=Math.cos(yYaw)*zoom,eyey=1.0+elevation*zoom;const eye=[eyex,eyey+focusY-.25,eyez];gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniformMatrix4fv(uni.uProjection,false,perspective(.71,w/h,.1,45));gl.uniformMatrix4fv(uni.uView,false,lookAt(eye,[0,focusY,.25]));gl.uniform3fv(uni.uCamera,eye);gl.uniform3fv(uni.uWarm,finishState.lighting==='gallery-neutral'?[1.00,1.00,1.00]:finishState.lighting==='soft-amber'?[1.00,.72,.40]:[1.0,.88,.65]);gl.uniform1i(uni.uTexture,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
 const transparent=[];for(const [id,entry]of Object.entries(buffers)){const material=info(id),side=id.startsWith('door_left_')?'left':id.startsWith('door_right_')?'right':null;const shift=side?translate(side==='left'?-1.46:1.46,0,1.04):identity();const rotate=side?rotateY(doors[side]):identity();const mat=side?multiply(shift,rotate):identity();const op={id,entry,material,mat};if(material==='glass')transparent.push(op);else drawPart(op);}
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);for(const op of transparent)drawPart(op);gl.disable(gl.BLEND);gl.depthMask(true);
 function drawPart(op){const {id,entry,material,mat}=op;gl.uniformMatrix4fv(uni.uModel,false,mat);gl.uniform3fv(uni.uBase,rgb(color(material)));gl.uniform1f(uni.uMetal,material==='gold'?.94:material==='light'?.65:0);gl.uniform1f(uni.uGloss,material==='glass'?.93:material==='gold'?.82:material==='wood'?Number(finishState.sheen||42)/100:.12);gl.uniform1f(uni.uWood,material==='wood'||material==='cedar'?1:0);gl.uniform1f(uni.uGlass,material==='glass'?(finishState.glass==='smoked'?.46:.18):0);gl.uniform1f(uni.uGrain,(material==='wood'?Number(finishState.grain??75):40)/100);
 gl.uniform1f(uni.uEmissive,id.startsWith('shelf_')?(selected==='all'?.14:id==='shelf_'+selected+'_light'?.9:.04):material==='light'?.23:0);gl.bindBuffer(gl.ARRAY_BUFFER,entry.buffer);gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(normal);gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(normal,3,gl.FLOAT,false,32,12);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,32,24);gl.drawArrays(gl.TRIANGLES,0,entry.count);}
 }
 function tick(){frame=0;if(dead)return;let moving=false;const dist=focusTarget-focusY;
 if(Math.abs(dist)>.003){focusY+=reduced()?dist:dist*.18;moving=true;}else focusY=focusTarget;for(const side of ['left','right']){const diff=targets[side]-doors[side];if(Math.abs(diff)>.003){doors[side]+=diff*.22;moving=true;}else doors[side]=targets[side];}draw();if(moving)request();}
 function request(){if(!dead&&!frame)frame=root.requestAnimationFrame(tick);}
 const onLost=e=>{e.preventDefault();dead=true;const node=canvas.closest('.grand-live-stage');node?.classList.add('grand-live-unavailable');const status=node?.querySelector('[data-cabinet-status]');if(status)status.textContent='3D graphics were interrupted. Return to the concept view; inventory data is safe.';};canvas.addEventListener('webglcontextlost',onLost,false);
 if(initial)restore(initial);loadGrain();request();return {gl,geometry:model,setFinish,angle,reset,restore,orbit,scale,setShelf,request,destroy(){dead=true;if(frame)root.cancelAnimationFrame(frame);canvas.removeEventListener('webglcontextlost',onLost);Object.values(buffers).forEach(b=>gl.deleteBuffer(b.buffer));gl.deleteTexture(tex);gl.deleteProgram(program);},snapshot(){return {yaw:yYaw,elevation,zoom,doors:{...doors},targets:{...targets},selected,focusY,inventoryMode,meshGroups:Object.keys(model).length,triangles:Object.values(model).reduce((sum,g)=>sum+g.count/3,0)};}};
}
let active=null;
function unmount(){if(active){active.cleanup();active=null;}}
function mount(element,finish,initial,options){unmount();if(!element)return false;const canvas=element.querySelector('canvas');if(!canvas)return false;let scene;try{scene=create(canvas,finish,initial,options);}catch(error){element.classList.add('grand-live-unavailable');const status=element.querySelector('[data-cabinet-status]');if(status)status.textContent=String(error.message||error);return false;}
 const points=new Map();let pinchDistance=0;
 const distance=()=>{const items=[...points.values()];return items.length<2?0:Math.hypot(items[0].x-items[1].x,items[0].y-items[1].y);};
 const down=e=>{points.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture?.(e.pointerId);if(points.size>=2)pinchDistance=distance();};
 const move=e=>{const previous=points.get(e.pointerId);if(!previous)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size>=2){const next=distance();if(pinchDistance>0)scene.scale((pinchDistance-next)*.015);pinchDistance=next;}else scene.orbit(e.clientX-previous.x,e.clientY-previous.y);};
 const stop=e=>{points.delete(e.pointerId);pinchDistance=points.size>=2?distance():0;};
 const key=e=>{const d={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]};if(d[e.key]){e.preventDefault();scene.orbit(...d[e.key]);}if(e.key==='+'||e.key==='-'){e.preventDefault();scene.scale(e.key==='+'?-.36:.36);}const focus={'1':'top','2':'middle','3':'bottom'}[e.key];if(focus){e.preventDefault();scene.setShelf(focus);syncControls();}if(e.key==='Home'){e.preventDefault();scene.reset();syncControls();}};
 const wheel=e=>{e.preventDefault();scene.scale(Math.sign(e.deltaY)*.23);};canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('keydown',key);canvas.addEventListener('wheel',wheel,{passive:false});
 function syncControls(){const snap=scene.snapshot(),both=Object.values(snap.targets).every(v=>Math.abs(v)>1);
  for(const side of ['left','right']){const b=element.querySelector('[data-cabinet-action="'+side+'"]');if(!b)continue;const on=Math.abs(snap.targets[side])>1;b.setAttribute('aria-pressed',String(on));b.textContent=(on?'Close ':'Open ')+side+' door';}
  const btn=element.querySelector('[data-cabinet-action="both"]');if(btn){btn.textContent=both?'Close both':'Open both';btn.setAttribute('aria-pressed',String(both));}
  for(const b of element.querySelectorAll?.('[data-cabinet-shelf]')||[])b.setAttribute('aria-pressed',String(b.dataset.cabinetShelf===snap.selected));
  const status=element.querySelector('[data-cabinet-focus-label]');if(status)status.textContent=({all:'Whole cabinet',top:'Upper gallery',middle:'Middle gallery',bottom:'Lower gallery'})[snap.selected]+' · decorative shelf focus';
 }
 const onTap=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.cabinetShelf){scene.setShelf(b.dataset.cabinetShelf);syncControls();return;}
  const action=b.dataset.cabinetAction;if(!action)return;
  if(action==='reset')scene.reset();
  if(action==='left'||action==='right')scene.angle(action,Math.abs(scene.snapshot().targets[action])<1);
  if(action==='both'){const next=!Object.values(scene.snapshot().targets).every(v=>Math.abs(v)>1);scene.angle('left',next);scene.angle('right',next);}
  if(action==='zoom-in')scene.scale(-.5);if(action==='zoom-out')scene.scale(.5);
  syncControls();
 };element.addEventListener('click',onTap);syncControls();
 const select=e=>{if(e.target?.dataset?.cabinetShelf)scene.setShelf(e.target.value);};element.addEventListener('change',select);
 let resize=null;if(typeof ResizeObserver!=='undefined'){resize=new ResizeObserver(()=>scene.request());resize.observe(canvas);}active={element,scene,cleanup(){canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',stop);canvas.removeEventListener('pointercancel',stop);canvas.removeEventListener('keydown',key);canvas.removeEventListener('wheel',wheel);element.removeEventListener('click',onTap);element.removeEventListener('change',select);resize?.disconnect();scene.destroy();}};return true;
}
root.CigarioCabinetLive=Object.freeze({mount,unmount,update(finish){active?.scene.setFinish(finish);},focus(tier){return active?.scene.setShelf(tier)||false;},isMounted(){return !!active;},diagnostics(){return active?.scene.snapshot()||null;},geometry,version:'0.8.5-collection'});
})(window);