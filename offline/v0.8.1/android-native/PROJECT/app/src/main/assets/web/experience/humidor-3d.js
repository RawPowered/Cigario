/* Cigario Atelier interactive CSS 3D storage display. Fully bundled, no JS/WebGL dependency.
 * Represents a humidor at artistic scale; cigars are symbolic, not 1:1 stock objects.
 */
(function(){
 'use strict';
 let controller=null;
 function mount(root){
  if(!root){controller=null;return;}
  const world=root.querySelector('.c3d-world'),view=root.querySelector('.c3d-stage');
  if(!world||!view)return;
  const values={yaw:-18,tilt:17,open:true},bound=(n,min,max)=>Math.max(min,Math.min(max,n));
  let active=false,x=0,y=0,initialYaw=0,initialTilt=0;
  const reduce=()=>window.CigarioDisplay?.get()?.motion==='reduce'||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sync(){if(!world.isConnected)return;world.style.setProperty('--c3d-yaw',values.yaw+'deg');world.style.setProperty('--c3d-tilt',values.tilt+'deg');root.classList.toggle('is-open',values.open);root.setAttribute('data-humidor-open',String(values.open));root.querySelector('[data-c3d-toggle]').textContent=values.open?'Close lid':'Open lid';}
  view.addEventListener('pointerdown',ev=>{if(ev.target.closest('button')||!window.CigarioDisplay?.get()?.threeD)return;active=true;x=ev.clientX;y=ev.clientY;initialYaw=values.yaw;initialTilt=values.tilt;view.setPointerCapture?.(ev.pointerId);root.classList.add('is-dragging');});
  view.addEventListener('pointermove',ev=>{if(!active)return;values.yaw=bound(initialYaw+(ev.clientX-x)*.32,-55,55);values.tilt=bound(initialTilt-(ev.clientY-y)*.22,-2,42);sync();});
  const stop=()=>{active=false;root.classList.remove('is-dragging');};view.addEventListener('pointerup',stop);view.addEventListener('pointercancel',stop);view.addEventListener('lostpointercapture',stop);
  view.addEventListener('keydown',ev=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key))return;ev.preventDefault();const d=ev.shiftKey?10:5;values.yaw=bound(values.yaw+(ev.key==='ArrowRight'?d:ev.key==='ArrowLeft'?-d:0),-55,55);values.tilt=bound(values.tilt+(ev.key==='ArrowUp'?d:ev.key==='ArrowDown'?-d:0),-2,42);sync();});
  root.querySelector('[data-c3d-toggle]').addEventListener('click',()=>{values.open=!values.open;sync();});
  root.querySelector('[data-c3d-reset]').addEventListener('click',()=>{values.yaw=-18;values.tilt=17;values.open=true;sync();});
  if(reduce())root.classList.add('motion-reduced');sync();controller={root};
 }
 function unmount(){controller=null;}
 window.Cigario3D=Object.freeze({mount,unmount});
})();
