// Phone or computer, the quality switches, the 3D renderer, the picture size, and what happens when a phone runs out of graphics memory.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0030 LOW_W, LOW_H, ASPECT, LOWQ, LITE, FPSCAP, APP, document.documentElement.classList.remove(), …
let LOW_W=640, LOW_H=360, ASPECT=16/9;
var LOWQ=matchMedia('(pointer:coarse)').matches||innerHeight<520||innerWidth<640;
/* LIGHT mode: smaller textures and shadows (about a quarter of the graphics memory) for budget Android phones, and for any phone whose graphics crashed last time */
var LITE=(()=>{try{if(/[?&]full\b/.test(location.search)){localStorage.removeItem('boracay.lite');return 0}const q=location.search.match(/[?&]lite(\d)?\b/),v=+(localStorage.getItem('boracay.lite')||0);if(q)return Math.max(v,+(q[1]||1));if(v)return Math.min(2,v)}catch(_){}return /Android/i.test(navigator.userAgent)&&(navigator.deviceMemory||8)<=4?1:0})();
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
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();console.error('webgl context lost');const was=LITE;try{if(was<2)localStorage.setItem('boracay.lite',String(was+1))}catch(_){}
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
