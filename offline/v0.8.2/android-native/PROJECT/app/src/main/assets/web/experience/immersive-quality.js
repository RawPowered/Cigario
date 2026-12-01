/* Cigario V0.8.7: entirely local graphics quality settings, separate from inventory.
 * No telemetry, no server calls. Device-safe defaults with explicit opt-in tier.
 */
(function(root){
 'use strict';
 const KEY='cigario.immersive.quality.v087';
 const tiers=Object.freeze({
  battery:{label:'Battery',dpr:.85,cap:900},
  balanced:{label:'Balanced',dpr:1.35,cap:1250},
  showcase:{label:'Showcase',dpr:1.85,cap:1600}
 });
 const order=Object.keys(tiers);
 function read(){try{const value=root.localStorage?.getItem(KEY);return Object.prototype.hasOwnProperty.call(tiers,value)?value:'balanced';}catch(_){return 'balanced';}}
 let current=read();
 function set(tier){if(!Object.prototype.hasOwnProperty.call(tiers,tier))return false;try{root.localStorage?.setItem(KEY,tier);current=tier;return true;}catch(_){return false;}}
 const get=()=>({...tiers[current],tier:current});
 function cycle(){const next=order[(order.indexOf(current)+1)%order.length];return set(next)?get():get();}
 const label=()=>tiers[current].label;
 root.CigarioImmersiveQuality=Object.freeze({get,set,cycle,label,tiers,key:KEY});
})(window);