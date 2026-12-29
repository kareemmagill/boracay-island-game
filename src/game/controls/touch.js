// Fingers on the picture: dragging, pinching and tapping the car.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1520 touch, usedTouch, gest, look, pad, MV
// touch: one finger drags to walk or drive, a tap on the car gets in or out,
// two fingers pinch to zoom and twist to turn the camera, which settles on the nearest 45 degrees
let touch=null,usedTouch=false,gest=null,look=null;const pad={x:0,y:0};
/* MV: the left thumb's frame of reference. A right-thumb swipe while you are moving only swings the camera; the way you
   are walking stays put until you let go of the stick. */
var MV={az:0,lock:false};
//@@ 1540+ ptrs, AZ0, STEP, snapAz, snapOff, twoFinger, tapCar, on contextmenu, OPENP, on pointerdown, …
const ptrs=new Map();
const AZ0=0.25,STEP=Math.PI/4;   // the camera's resting angles: 45 degree steps around the default view
const snapAz=a=>AZ0+Math.round((a-AZ0)/STEP)*STEP,snapOff=a=>wrapA(Math.round(a/STEP)*STEP);
function twoFinger(){const [a,b]=[...ptrs.values()];return{d:Math.hypot(b.x-a.x,b.y-a.y)||1,ang:Math.atan2(b.y-a.y,b.x-a.x)}}
function tapCar(cx,cy){
 const r=cv.getBoundingClientRect(),cm=curCam(),list=[];if(car.spawned)list.push(car);
 const ox=car.driving?car.x:focus.x,oz=car.driving?car.z:focus.z,reach=car.driving?15:120;
 for(const v of VEH)if(Math.abs(v.x-ox)<reach&&Math.abs(v.z-oz)<reach)list.push(v);
 let best=null,bd=1e9;
 for(const o of list){const len=o===car?car.P.len:VT[o.ti].len,y=o===car?car.y:Math.max(islandH(o.x,o.z),.2)+.9,w=new THREE.Vector3(o.x,y,o.z),v=w.clone().project(cm);if(v.z>1||v.z<-1)continue;
  const sx=r.left+(v.x+1)/2*r.width,sy=r.top+(1-v.y)/2*r.height,pxPerM=camMode==='chase'?r.height/(2*Math.tan(pcam.fov*Math.PI/360)*pcam.position.distanceTo(w)):r.height/VIEW;
  const d=Math.hypot(cx-sx,cy-sy);if(d<Math.max(30,len*.6*pxPerM)&&d<bd){bd=d;best=o}}
 if(!best)return false;
 const bl=best===car?car.P.len:VT[best.ti].len;
 if(best===car&&car.driving)exitCar();
 else goGetIn(best);
 return true;
}
cv.addEventListener('contextmenu',e=>e.preventDefault());
/* 2.06: every finger on the open screen (not the stick, buttons or boxes), wherever it landed, so a pinch is a pinch */
const OPENP=new Set();addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.target.closest&&e.target.closest('button,#stk,#stz,#mbt,#wico,#gHint,#dlg,#storyCard,#bugBox'))return;OPENP.add(e.pointerId)},true);
{const rm=e=>OPENP.delete(e.pointerId);addEventListener('pointerup',rm,true);addEventListener('pointercancel',rm,true)}
addEventListener('pointermove',e=>wheelMove(e.clientX,e.clientY));
addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&WHEEL.mode==='mouse')closeWheel(true)});
cv.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button===2){armToggle();e.preventDefault();return}
 if(COMBAT.on&&(e.pointerType!=='mouse'||e.button===0)){const g=COMBAT.ground(e.clientX,e.clientY);if(g&&(!TAPGO.on()||COMBAT.near(g))){COMBAT.pt=performance.now();TAPGO.cross(e.clientX,e.clientY);COMBAT.aim={id:e.pointerId,x:g.x,z:g.z};try{cv.setPointerCapture(e.pointerId)}catch(_){}if(e.pointerType==='touch')usedTouch=true;e.preventDefault();return}}
 if(e.pointerType==='mouse'&&e.button===0&&FIGHT.w>0&&!car.driving){TAPGO.shoot(e.clientX,e.clientY)}
 if(e.pointerType==='touch')usedTouch=true;
 ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t0:performance.now()});try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(APP&&!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
 if(ptrs.size===1){if(APP){look={x0:e.clientX,off0:chase.off,az0:tAz};if(pad.x||pad.y)MV.lock=true}else touch={x0:e.clientX,y0:e.clientY,x:0,y:0}}
 else if(ptrs.size===2){if(look&&camMode==='chase')chase.off=look.off0;else if(look){tAz=look.az0;az=tAz}touch=null;look=null;const f=twoFinger();gest={d0:f.d,a0:f.ang,v0:VIEW,z0:chase.zoom,az0:tAz,off0:chase.off,lastA:f.ang,turn:0}}
});
cv.addEventListener('pointermove',e=>{if(COMBAT.aim&&COMBAT.aim.id===e.pointerId){const g=COMBAT.ground(e.clientX,e.clientY);if(g){COMBAT.aim.x=g.x;COMBAT.aim.z=g.z}return}const p=ptrs.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
 if(gest&&ptrs.size>=2){const f=twoFinger();if(camMode==='chase')chase.zoom=Math.max(.45,Math.min(3.4,gest.z0*gest.d0/f.d));else setView(gest.v0*gest.d0/f.d);
  /* pinch only zooms: twisting the fingers no longer turns the camera */}
 else if(look&&OPENP.size>1){if(camMode==='chase')chase.off=look.off0;else{tAz=look.az0;az=tAz}look=null}   /* 2.06 (bug #15): a second finger anywhere (even on the tap zone) makes it a pinch: put the view back and only zoom */
 else if(look){const dx=(e.clientX-look.x0)*0.009;if(camMode==='chase')chase.off=look.off0-dx;else{tAz=look.az0-dx;az=tAz}}
 else if(touch){touch.x=(e.clientX-touch.x0)/50;touch.y=(e.clientY-touch.y0)/50}});
const end=e=>{if(COMBAT.aim&&COMBAT.aim.id===e.pointerId){COMBAT.aim=null;return}const p=ptrs.get(e.pointerId);ptrs.delete(e.pointerId);
 if(gest){if(ptrs.size<2){gest=null;touch=null;look=null}return}
 if(look){if(camMode!=='chase')tAz=snapAz(tAz);look=null}
 touch=null;
 if(p&&e.type==='pointerup'&&performance.now()-p.t0<350&&Math.hypot(p.x-p.x0,p.y-p.y0)<12&&!(e.pointerType==='mouse'&&FIGHT.w>0&&!car.driving)&&tapCar(p.x,p.y))TAPGO.ate=performance.now()};
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
// stop Safari zooming the whole page on a pinch or double tap
for(const ev of ['gesturestart','gesturechange'])document.addEventListener(ev,e=>e.preventDefault());
cv.addEventListener('dblclick',e=>e.preventDefault());
