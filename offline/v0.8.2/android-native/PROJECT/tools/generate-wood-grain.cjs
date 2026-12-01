'use strict';
/* Cigario original procedural grain illustrations. No external assets, licenses or runtime requests.
 * Deterministic vector samples, not photographic PBR. Run: node tools/generate-wood-grain.cjs
 */
const fs=require('node:fs'),path=require('node:path');
const species={
 oak:{name:'Heritage Oak',base:'#b78a58',dark:'#593b23',light:'#ecd1a4',lines:78,amp:13,pores:145,knots:3},
 walnut:{name:'American Walnut',base:'#72503c',dark:'#28180f',light:'#b8896d',lines:100,amp:17,pores:88,knots:4},
 cedar:{name:'Spanish Cedar',base:'#c58a60',dark:'#77422d',light:'#f0c598',lines:105,amp:4,pores:135,knots:1},
 mahogany:{name:'Honduran Mahogany',base:'#874634',dark:'#3e1918',light:'#cd8663',lines:128,amp:10,pores:58,knots:1},
 cherry:{name:'Aged Cherry',base:'#af7154',dark:'#5c3428',light:'#e5b391',lines:98,amp:7,pores:86,knots:2},
 ebony:{name:'Ebony Noir',base:'#302e2c',dark:'#0e1010',light:'#716659',lines:132,amp:7,pores:52,knots:1},
 teak:{name:'Golden Teak',base:'#b98b54',dark:'#654125',light:'#edc18b',lines:109,amp:15,pores:90,knots:2},
 maple:{name:'Birdseye Maple',base:'#dbbd8b',dark:'#91734f',light:'#f8e8be',lines:65,amp:9,pores:60,knots:0,eyes:49}
};
function rng(seed){return()=>{seed|=0;seed=(seed+0x6d2b79f5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
const num=n=>Number(n).toFixed(2);
function generate(id){
 const c=species[id];if(!c)throw Error('Unknown wood '+id);
 const rand=rng([...id].reduce((acc,ch)=>Math.imul(acc^ch.charCodeAt(0),16777619)>>>0,2166136261));
 let shapes=[],W=384,H=384;
 shapes.push('<rect width="384" height="384" fill="url(#base)"/>');
 // Seam-aligned longitudinal grain; each streamline returns to its own X at both tile edges.
 for(let k=0;k<c.lines;k++){
  const x=rand()*W,phase=rand()*Math.PI*2,phase2=rand()*Math.PI*2,amp=(.2+rand()*.8)*c.amp,amp2=rand()*c.amp*.18,steps=24;
  let d='';for(let j=0;j<=steps;j++){const y=H*j/steps;const shift=amp*(Math.sin(y*2*Math.PI/H+phase)-Math.sin(phase))+amp2*(Math.sin(y*4*Math.PI/H+phase2)-Math.sin(phase2));d+=(j?' L':'M')+num(x+shift)+' '+num(y);}
  const color=rand()<.7?c.dark:c.light;const opacity=(.075+rand()*.43).toFixed(2);const weight=(.45+rand()*(id==='oak'?1.8:1.0)).toFixed(2);
  shapes.push('<path d="'+d+'" stroke="'+color+'" stroke-width="'+weight+'" opacity="'+opacity+'" fill="none"/>');
 }
 // Fine pores and growth marks make the woods materially different.
 for(let k=0;k<c.pores;k++){
  const x=rand()*W,y=rand()*H;
  shapes.push('<ellipse cx="'+num(x)+'" cy="'+num(y)+'" rx="'+num(.3+rand()*.55)+'" ry="'+num(1.5+rand()*(id==='oak'?5:2.7))+'" fill="'+c.dark+'" opacity="'+(.13+rand()*.28).toFixed(2)+'"/>');
 }
 for(let k=0;k<c.knots;k++){
  const cx=35+rand()*314,cy=40+rand()*304;
  for(let ring=3;ring>=1;ring--){
   shapes.push('<ellipse cx="'+num(cx)+'" cy="'+num(cy)+'" rx="'+num(4+ring*(4+rand()*3))+'" ry="'+num(3+ring*(9+rand()*5))+'" fill="none" stroke="'+c.dark+'" stroke-width="'+num(.6+rand()*.75)+'" opacity="'+(.08+rand()*.12).toFixed(2)+'" transform="rotate('+num(-10+rand()*20)+' '+num(cx)+' '+num(cy)+')"/>');
  }
 }
 for(let k=0;k<(c.eyes||0);k++){const x=rand()*W,y=rand()*H;shapes.push('<ellipse cx="'+num(x)+'" cy="'+num(y)+'" rx="'+num(1+rand()*1.5)+'" ry="'+num(.5+rand()*.9)+'" stroke="'+c.dark+'" stroke-width=".55" opacity=".23" fill="none"/>');}
 return '<?xml version="1.0" encoding="UTF-8"?>\n'+
 '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 384" width="384" height="384" role="img" aria-label="'+c.name+' wood grain illustration">\n'+
 '<defs><linearGradient id="base" x1="0" y1="0" x2="1" y2=".18"><stop offset="0" stop-color="'+c.dark+'"/><stop offset=".14" stop-color="'+c.base+'"/><stop offset=".57" stop-color="'+c.light+'"/><stop offset=".82" stop-color="'+c.base+'"/><stop offset="1" stop-color="'+c.dark+'"/></linearGradient></defs>\n'+
 shapes.join('\n')+'\n</svg>\n';
}
if(require.main===module){
 const dir=path.resolve(__dirname,'../app/src/main/assets/web/assets');fs.mkdirSync(dir,{recursive:true});
 for(const id of Object.keys(species)){const filename='wood-grain-'+id+'.svg',src=generate(id);fs.writeFileSync(path.join(dir,filename),src);console.log(id+': '+Buffer.byteLength(src)+' bytes');}
}else module.exports={species,generate};
