/* Cigario Atelier v0.8.0: display-only preferences, NOT part of collection state. */
(function(){
 const KEY='cigario-atelier-display-v080';
 const defaults=Object.freeze({textSize:100,density:'comfortable',motion:'auto',contrast:false,materials:55,threeD:false});
 const cl=(n,min,max)=>Number.isFinite(Number(n))?Math.min(max,Math.max(min,Number(n))):min;
 function sanitize(raw){const p=raw&&typeof raw==='object'?raw:{};return {
  textSize:cl(p.textSize??100,85,135),
  density:['comfortable','standard','compact'].includes(p.density)?p.density:'comfortable',
  motion:['auto','reduce'].includes(p.motion)?p.motion:'auto',
  contrast: p.contrast===true,
  materials: cl(p.materials??55,0,100),
  threeD: p.threeD!==false
 };}
 function read(){try{return sanitize(JSON.parse(localStorage.getItem(KEY)||'null'));}catch(_){return {...defaults};}}
 let state=read();
 function apply(){const el=document.documentElement;
  el.style.setProperty('--cigario-reader-scale',(state.textSize/100).toFixed(2));
  el.style.setProperty('--cigario-material-strength',(state.materials/100).toFixed(2));
  el.dataset.cigarioDensity=state.density;el.dataset.cigarioMotionPreference=state.motion;
  el.dataset.cigarioContrast=state.contrast?'high':'normal';el.dataset.cigarioThreeD=state.threeD?'on':'off';
  return {...state};}
 function set(name,value){if(!(name in defaults))return false;const next=sanitize({...state,[name]:value});
  state=next;try{localStorage.setItem(KEY,JSON.stringify(next));}catch(_){return false;}
  apply();return true;}
 function reset(){state={...defaults};try{localStorage.setItem(KEY,JSON.stringify(state));}catch(_){return false;}apply();return true;}
 window.CigarioDisplay=Object.freeze({get:()=>({...state}),set,reset,apply});apply();
})();
