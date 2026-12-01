/* Cigario V0.8.8 — hand-authored offline humidor world, no virtual inventory.
 * Decorative architecture never represents stocked cigars. Real box slots only.
 * Draw-only module; inventory accounting remains in cigar-boxes.js.
 */
(function(root){
'use strict';
const tiers=['top','middle','bottom'];
function layout(boxes){
 const results=[];
 for(let i=0;i<30;i++){
  const tier=tiers[Math.floor(i/10)],local=i%10;
  const group=(boxes||[]).filter(b=>b.tier===tier);
  results.push({index:i,tier,local,box:group[local]||null,x:-1.77+(i%5)*.885,y:2.11-Math.floor(i/5)*.86,z:.388});
 }
 return results;
}
function build(api,mode,finish,humidorName){
 const {quad,rect,rod,label}=api;
 const walnut=(typeof finish?.stain==='string'&&/^#[0-9a-f]{6}$/i.test(finish.stain))?finish.stain:'#65422b';
 const bronze='#bb9258',gold='#e7c486',ivory='#d7c4a4';
 const wall={surface:'vault-plaster'},wood={surface:'vault-walnut'},stone={surface:'vault-stone'};
 // Architectural envelope: real surfaces on every side, not a black clear-color backdrop.
 rect('vault-back-wall',0,.12,-2.74,12.9,8.55,.24,'#b5a185','wall',wall);
 rect('vault-left-wall',-5.67,.13,3.31,.23,8.55,12.25,'#8f7154','wall',wall);
 rect('vault-right-wall',5.67,.13,3.31,.23,8.55,12.25,'#8f7154','wall',wall);
 rect('vault-ceiling',0,4.27,3.31,11.5,.22,12.25,'#67503b','wood',wood);
 rect('vault-floor-base',0,-3.67,3.31,11.5,.19,12.25,'#b7aa95','stone',stone);
 // Individually textured limestone slabs, dark grout and an inlaid aisle runner.
 for(let iz=0;iz<10;iz++)for(let ix=0;ix<8;ix++){
  const x=-4.86+ix*1.39,z=-2.0+iz*1.16;
  quad('vault-stone-tile-'+iz+'-'+ix,[[x-.682,-3.563,z+.57],[x+.682,-3.563,z+.57],[x+.682,-3.563,z-.57],[x-.682,-3.563,z-.57]],[0,1,0],iz%3===ix%3?'#dad1bd':'#bdb4a4','stone',null,stone);
 }
 rect('vault-walkway',0,-3.52,3.29,3.4,.065,8.6,'#49372e','leather',{surface:'vault-leather'});
 for(const x of [-1.77,1.77])rect('vault-walkway-brass-'+x,x,-3.474,3.30,.026,.012,8.55,bronze,'metal');
 // Wainscoting, fluted pillars, lacquered trim and two recessed wall bays.
 for(const x of [-5.12,5.12]){
  rect('vault-side-wainscot-'+x,x,-1.42,2.84,.16,4.36,10.9,walnut,'wood',wood);
  rect('vault-side-chair-rail-'+x,x,.73,2.84,.18,.085,10.9,bronze,'metal');
  rect('vault-side-crown-'+x,x,3.72,2.84,.19,.23,10.9,walnut,'wood',wood);
 }
 for(const x of [-4.9,-3.05,3.05,4.9]){
  rect('vault-pilaster-'+x,x,.10,-2.19,.23,7.26,.43,walnut,'wood',wood);
  rect('vault-pilaster-gold-'+x,x,.10,-1.952,.035,6.78,.034,bronze,'metal');
  rect('vault-pilaster-cap-'+x,x,3.75,-2.18,.42,.19,.46,gold,'metal');
 }
 rect('vault-display-surround',0,0,-2.23,5.52,6.66,.34,walnut,'wood',wood);
 rect('vault-display-cavity',0,0,-1.99,5.05,6.20,.16,'#463327','leather',{surface:'vault-leather'});
 rect('vault-transom',0,3.38,-1.63,5.85,.32,.5,walnut,'wood',wood);
 rect('vault-transom-inlay',0,3.41,-1.365,5.16,.028,.022,bronze,'metal');
 label('vault-humidor-name',0,3.42,-1.339,3.85,.22,('CIGARIO · '+String(humidorName||'PRIVATE COLLECTION')).slice(0,48),{band:walnut,ink:'#fff0d0'});
 rect('vault-display-sill',0,-3.24,-1.63,5.83,.22,.6,walnut,'wood',wood);
 for(const y of [-3.08,3.10])rect('vault-wide-brass-'+y,0,y,-1.61,5.1,.025,.035,bronze,'metal');
 // A few oversized recessed wall panels establish scale at the periphery.
 for(const x of [-4.12,4.12]){
  rect('vault-wall-inset-'+x,x,.34,-2.43,1.33,4.94,.16,'#3b2c26','leather',{surface:'vault-leather'});
  for(const dx of [-.69,.69])rect('vault-inset-edge-'+x+'-'+dx,x+dx,.34,-2.275,.032,5.11,.055,bronze,'metal');
  for(const y of [-2.14,2.82])rect('vault-inset-edge-h-'+x+'-'+y,x,y,-2.272,1.46,.032,.055,bronze,'metal');
  // Brass sconces with a warm visible luminous core; they do not require bloom hardware.
  rect('vault-sconce-back-'+x,x,1.7,-2.18,.35,.95,.12,'#b68b4e','metal');
  rect('vault-sconce-diffuser-'+x,x,1.72,-2.085,.19,.66,.11,'#ffe1a1','lamp',{glow:1.1});
  rect('vault-sconce-cap-'+x,x,2.08,-2.05,.39,.075,.18,bronze,'metal');
 }
 // Coffered ceiling and recessed warm strips; visible when tilting upward.
 for(const x of [-4.15,-2.06,0,2.06,4.15])rect('vault-ceiling-beam-'+x,x,4.09,2.85,.23,.21,11.4,walnut,'wood',wood);
 for(const z of [-1.4,1.05,3.5,5.95,8.4]){
  rect('vault-ceiling-crossbeam-'+z,0,4.07,z,11.1,.20,.23,walnut,'wood',wood);
  rect('vault-ceiling-gold-'+z,0,3.964,z,10.7,.026,.12,bronze,'metal');
 }
 // Hanging light is modest, not a floating UI: luminous material and material response.
 rod('vault-light-crossbar',0,3.48,4.2,2.3,.055,bronze,'metal',12);
 for(const x of [-.89,0,.89]){
  rect('vault-light-drop-'+x,x,3.74,4.2,.05,.63,.05,bronze,'metal');
  rect('vault-light-core-'+x,x,3.30,4.2,.54,.17,.32,'#ffda92','lamp',{glow:.9});
 }
 // Secondary architectural rails around the humidor make it part of this world.
 for(let n=0;n<7;n++){
  const x=-2.42+n*.807;
  rect('vault-slot-flute-'+n,x,.13,-1.72,.047,5.92,.18,walnut,'wood',wood);
 }
 // The cabinet itself is still built from live 30-box records by interior-first-person.js.
 if(mode==='rack'){
  for(const loc of layout([])){
   rect('vault-empty-bay-'+loc.index,loc.x,loc.y,-.07,.79,.61,.60,'#3b2920','leather',{surface:'vault-leather'});
   rect('vault-empty-inset-'+loc.index,loc.x,loc.y,.252,.68,.48,.012,'#6d5344','lining',{surface:'velvet'});
   rect('vault-empty-lip-'+loc.index,loc.x,loc.y-.29,.27,.79,.035,.08,bronze,'metal');
  }
 }
 if(mode!=='rack'){
  // Close-up focus takes place on an actual illuminated inspection table, not in void.
  rect('vault-inspect-table',0,-2.19,.56,6.05,.30,4.1,walnut,'wood',wood);
  rect('vault-inspect-table-leather',0,-2.026,.48,5.60,.025,3.66,'#4f3d30','leather',{surface:'vault-leather'});
  rect('vault-inspect-table-gold',0,-2.012,2.33,5.65,.025,.05,bronze,'metal');
  for(const x of [-2.78,2.78])rect('vault-inspect-leg-'+x,x,-2.90,1.14,.16,1.27,.22,walnut,'wood',wood);
 }
 // Guarantee world sources are always offline, never faux stock or sensor data.
}
root.CigarioVaultWorld=Object.freeze({build,layout,version:'0.8.8'});
})(window);
