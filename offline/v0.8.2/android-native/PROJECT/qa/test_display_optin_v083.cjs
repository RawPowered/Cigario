'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.resolve(__dirname,'../app/src/main/assets/web/experience/display-preferences.js'),'utf8');
function load(saved){const storage=new Map();if(saved)storage.set('cigario-atelier-display-v080',JSON.stringify(saved));const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};const root={localStorage,document:{documentElement:{style:{setProperty(){}},dataset:{}}}};root.window=root;vm.runInNewContext(source,root);return root.CigarioDisplay;}
assert.equal(load(null).get().threeD,false,'First installation must opt in to experimental 3D');
assert.equal(load({threeD:false}).get().threeD,false,'Disabled preference persists');
assert.equal(load({threeD:true}).get().threeD,true,'Explicit opt-in persists');
const display=load(null);assert.equal(display.set('threeD',true),true);assert.equal(display.get().threeD,true);display.reset();assert.equal(display.get().threeD,false,'Reset must return to 2D');
console.log(JSON.stringify({status:'PASS',checks:5,default:'2D',optIn3D:true}));