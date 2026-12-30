// Phone or computer, the quality switches, the 3D renderer, the picture size, and what happens when a phone runs out of graphics memory.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0030 LOW_W, LOW_H, ASPECT, LOWQ, LITE, FPSCAP, APP, document.documentElement.classList.remove(), …
let LOW_W=640, LOW_H=360, ASPECT=16/9;
var LOWQ=matchMedia('(pointer:coarse)').matches||innerHeight<520||innerWidth<640;
/* LIGHT mode: smaller textures and shadows (about a quarter of the graphics memory) for budget Android phones, and for any phone whose graphics crashed last time */
/* 2.34: when a phone closes the page for using too much memory it says nothing and loads it again. From the first moment of loading, on touch screens, the game leaves a mark every
   4 seconds and wipes it when you leave properly; a fresh mark at the start means the last run was cut off. Then this run is in Light mode
   (after a second cut-off within 20 minutes, Extra-light). It wears off by itself: the next normal start has full graphics again */
var CUT=(()=>{const o={n:0,ago:null,up:null};try{const s=JSON.parse(localStorage.getItem('boracay.run')||'null'),l=JSON.parse(localStorage.getItem('boracay.cut')||'null'),now=Date.now();
  if(s&&s.on&&now-s.t<9e4&&now>=s.t){o.n=l&&now-l.t<12e5?Math.min(2,l.n+1):1;o.ago=Math.round((now-s.t)/1000);o.up=s.up;localStorage.setItem('boracay.cut',JSON.stringify({n:o.n,t:now}))}
  else if(l&&now-l.t<12e5&&l.n>1)o.n=1;localStorage.removeItem('boracay.run')}catch(_){}return o})();
{const T0=Date.now(),mark=on=>{try{if(on)localStorage.setItem('boracay.run',JSON.stringify({on:1,t:Date.now(),up:Math.round((Date.now()-T0)/1000)}));else localStorage.removeItem('boracay.run')}catch(_){}};
 if(navigator.maxTouchPoints>0){if(!document.hidden)mark(1);setInterval(()=>{if(!document.hidden)mark(1)},4000)}addEventListener('pagehide',()=>mark(0));document.addEventListener('visibilitychange',()=>{if(document.hidden)mark(0)})}
var LITE=(()=>{try{if(/[?&]full\b/.test(location.search)){localStorage.removeItem('boracay.lite');return 0}const q=location.search.match(/[?&]lite(\d)?\b/),v=+(localStorage.getItem('boracay.lite')||0);if(q)return Math.max(v,+(q[1]||1));if(v||CUT.n)return Math.min(2,Math.max(v,CUT.n))}catch(_){}return /Android/i.test(navigator.userAgent)&&(navigator.deviceMemory||8)<=4?1:0})();
/* phones run at 30 frames a second: half the graphics work, so they stay cooler and the battery lasts (?fps60 for full speed) */
var FPSCAP=(matchMedia('(pointer:coarse)').matches&&!/[?&]fps60\b/.test(location.search))?1000/30:0;/* phones and small windows: lighter graphics */
const APP=LOWQ||/[?&]app\b/.test(location.search)||!/[?&]keys\b/.test(location.search);/* on-screen controls everywhere, so a mouse alone can play; ?keys gives the old keyboard page */
document.documentElement.classList.remove('app','desk');document.documentElement.classList.add(APP?'app':'desk');
//@@ 0060 loadEl, loadMsg, loadBarEl, placeEl, cv, frame, tag, hint, speedEl, R, gpuName, GPU_NAME, …
const loadEl=document.getElementById('load'),loadMsg=document.getElementById('loadMsg'),loadBarEl=document.querySelector('#loadBar s'),placeEl=document.getElementById('place'),cv=document.getElementById('c'), frame=document.getElementById('frame'), tag=document.getElementById('tag'), hint=document.getElementById('hint'), speedEl=document.getElementById('speed');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:false});
/* the phone's graphics memory ran out (Chrome drops the 3D and the page goes white): switch to Light mode and reload, once */
function gpuName(){try{const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)}catch(_){return '?'}}
var GPU_NAME='';
/* 2.35: going from one level to the next loads the page again, and the phone kept the old level in memory while the new one was
   loading: two at once was enough to have the page cut off. So the old one lets go of everything the moment it is left */
/* and it takes the old page's place instead of following it: a page left behind for Safari's Back button stays in memory whole (measured:
   1,285 MB after the change, 900 MB this way) */
function goPage(q){location.replace(location.pathname+q)}
window.LEAVING=false;function letGo(){if(window.LEAVING)return;window.LEAVING=true;try{scene.traverse(o=>{const g=o.geometry;if(g&&g.attributes){for(const k in g.attributes){const a=g.attributes[k];if(a.array)a.array=new Float32Array(0);if(a.data)a.data.array=new Float32Array(0)}if(g.index)g.index.array=new Uint16Array(0)}})}catch(_){}
 try{const x=R.getContext().getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(_){}try{cv.width=cv.height=1}catch(_){}try{if(SFX.ctx)SFX.ctx.close()}catch(_){}}
addEventListener('pagehide',letGo);addEventListener('pageshow',()=>{if(window.LEAVING)location.reload()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&window.LEAVING)location.reload()});
cv.addEventListener('webglcontextlost',e=>{if(window.LEAVING)return;e.preventDefault();console.error('webgl context lost');const was=LITE;try{if(was<2)localStorage.setItem('boracay.lite',String(was+1))}catch(_){}
 const info=' · '+(GPU_NAME||'?')+' · light '+was+' · '+(typeof STORY!=='undefined'&&STORY.on?'L1 '+STORY.st:'')+' · '+(navigator.deviceMemory||'?')+' GB';
 const box=document.createElement('div');box.id='loadFail';box.innerHTML=(was>=2?'<b>Graphics trouble</b><p>Your phone\'s graphics stopped, even in Extra-light mode. Close other browser tabs and apps, then tap TRY AGAIN. If it keeps happening, send a screenshot of this box.</p><button>TRY AGAIN</button><small>'+info.replace(/[<>&]/g,'')+'</small>':'<b>Switching to '+(was?'Extra-light':'Light')+' mode</b><p>Your phone ran out of graphics memory. Reloading with lighter graphics…</p><small>'+info.replace(/[<>&]/g,'')+'</small>');(document.getElementById('frame')||document.body).appendChild(box);
 const b=box.querySelector('button');if(b)b.onclick=()=>location.reload();else setTimeout(()=>location.reload(),1800)},false);
R.setPixelRatio(1); R.shadowMap.enabled=LITE<2;try{GPU_NAME=gpuName()}catch(_){} R.shadowMap.type=THREE.PCFShadowMap;
let pixel=false;   // full resolution by default; P brings the retro pixel filter back
var FRW=640,FRH=360;   /* the frame's size, kept by size(): reading clientWidth every frame forces a layout */
function size(){
 const w=frame.clientWidth||640,h=frame.clientHeight||360;FRW=w;FRH=h;const k=Math.max(w,h)/400;   // 400 px across: chunky pixels
 ASPECT=w/h;LOW_W=Math.round(w/k);LOW_H=Math.round(h/k);
 if(pixel)R.setSize(LOW_W,LOW_H,false);else{const dp=LITE>1?.75:Math.min(LOWQ?1:1.5,devicePixelRatio||1,LOWQ?9:Math.max(1,2400/w));R.setSize(Math.round(w*dp),Math.round(h*dp),false)}   /* phones draw at 1 pixel per screen point to keep the frame rate */
 tag.textContent=pixel?`Pixel filter · ${LOW_W} × ${LOW_H}`:'No filter · full resolution';
 if(typeof setView==='function'&&camReady){setView(VIEW);pcam.aspect=ASPECT;pcam.fov=Math.min(88,Math.max(60,2*Math.atan(Math.tan(.524)/ASPECT*.8)*180/Math.PI));pcam.updateProjectionMatrix()}
}
new ResizeObserver(size).observe(frame);
