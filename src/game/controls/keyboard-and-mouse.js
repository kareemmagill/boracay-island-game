// Keys, mouse and the buttons under the picture, and what the use key does.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1160 desktop controls panel
/* deskkeys: the desktop controls panel, which lights up the part that fits what you are doing */
(function(){const el=document.getElementById('deskKeys');if(!el||!document.documentElement.classList.contains('desk'))return;
 const sec=n=>el.querySelector('section[data-s="'+n+'"]');let min=false;try{min=localStorage.getItem('bor.deskKeysMin')==='1'}catch(e){}
 const setMin=v=>{min=v;el.classList.toggle('min',v);el.querySelector('.dkT small').innerHTML=v?'<kbd>K</kbd> show':'<kbd>K</kbd> hide';try{localStorage.setItem('bor.deskKeysMin',v?'1':'0')}catch(e){}};
 setMin(min);document.getElementById('dkT').addEventListener('click',()=>setMin(!min));
 addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.repeat)return;if((e.key||'').toLowerCase()==='k'&&!(typeof MAP!=='undefined'&&MAP.open))setMin(!min)});
 setInterval(()=>{let st='foot';try{const nm=typeof MODE!=='undefined'?MODE.name:'';
   if(nm==='plane'||nm==='chute'||(typeof HELI!=='undefined'&&HELI.on&&HELI.mode==='player'))st='fly';
   else if(nm||(typeof car!=='undefined'&&car.driving))st='drive'}catch(e){}
  for(const n of ['foot','drive','fly'])sec(n).classList.toggle('on',n===st);
  const intro=typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<INTRO.dur,map=typeof MAP!=='undefined'&&MAP.open,ld=!!document.getElementById('load')||!!document.getElementById('attract');
  el.classList.toggle('hide',intro||map||ld)},250)})();
//@@ 1490 MODE, USES, HINTS

// ---------- player modes ----------
// Anything other than walking or driving a road vehicle (a boat, a kite, later a helicopter) takes the player over through MODE:
//  {name, step(dt), exit(force), focus: THREE.Vector3 the camera follows, yaw: heading for the chase camera
//   (same convention as car.yaw: forward is (cos yaw, -sin yaw)), camD/camH: optional chase distance and height,
//   speed: m/s for the speed box (optional), hint: text to show}. While MODE is set the walking code does not run.
// USES: functions tried in order when the player presses E (or GET IN) on foot; one returns true if it did something.
// HINTS: functions returning a hint to show on foot ('' for none). pAnim.pose: 'swim' | 'kite' | 'boat' | undefined.
let MODE=null;const USES=[],HINTS=[];
//@@ 1510 useKey, K, on keydown, on keyup, releaseAll, on blur, on visibilitychange, togglePix, on click, …

function useKey(){if(CRIME.state)return;if(MODE){if(MODE.exit)MODE.exit(false);return}if(car.driving&&typeof SHOPS!=='undefined'&&SHOPS.driveUse())return;if(!car.driving)for(const u of USES)if(u())return;toggleCar()}
// ---------- input ----------
const K={};
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();
 if(typeof SVC!=='undefined'&&SVC.hold){if(SVC.card&&!e.repeat)SVC.key(k);e.preventDefault();return}
 if(MAP.open){if(k==='m'||k==='escape')toggleBigMap(false);else if(k==='='||k==='+')wpZoomBtn(1.8);else if(k==='-'||k==='_')wpZoomBtn(1/1.8);return}if(k==='tab')e.preventDefault();if(e.repeat&&K[k])return;K[k]=true;
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)&&document.activeElement.tagName!=='BUTTON')e.preventDefault();
 if(k==='c')camCycle(); if(k==='v')FPV.set(!FPV.on); if(k==='p')togglePix(); if(k==='q'){tAz=snapAz(tAz-Math.PI/2);chase.off=snapOff(chase.off-Math.PI/2)} if(k==='z'){tAz=snapAz(tAz+Math.PI/2);chase.off=snapOff(chase.off+Math.PI/2)}
 if(k==='e'||k==='enter'&&document.activeElement.tagName!=='BUTTON')useKey();
 if(k==='f')attack(); if(k==='m')toggleBigMap(); if(k==='escape'&&MAP.open)toggleBigMap(false); if(k==='1')equip(0);if(k==='2')equip(3); if(k==='tab'){e.preventDefault();if(!e.repeat)armToggle()}
 if(k==='t')travel(); if(k==='-'||k==='_')zoomBy(1.25); if(k==='='||k==='+')zoomBy(1/1.25);
});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();K[k]=false;if(k==='tab'&&WHEEL.mode==='key')closeWheel(true);if(k==='meta')for(const q in K)K[q]=false});
const releaseAll=()=>{for(const q in K)K[q]=false;if(typeof COMBAT!=='undefined')COMBAT.aim=null;if(WHEEL.open&&WHEEL.mode!=='tap')closeWheel(false);pad.x=pad.y=0;if(gest||look){tAz=snapAz(tAz);chase.off=snapOff(chase.off)}touch=null;look=null;gest=null;ptrs.clear()};addEventListener('blur',releaseAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll()});
function togglePix(){pixel=!pixel;size()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&e.detail>0)b.blur()});
document.getElementById('pix').addEventListener('click',togglePix);
document.getElementById('enter').addEventListener('click',useKey);
document.getElementById('reset').addEventListener('click',resetTrack);
const travelBtn=document.getElementById('travel');const travel=()=>where==='island'?goTrack():goIsland();travelBtn.addEventListener('click',travel);
function zoomBy(f){if(camMode==='chase')chase.zoom=Math.max(.45,Math.min(3.4,chase.zoom*f));else setView(VIEW*f)}
addEventListener('wheel',e=>{if(typeof MAP!=='undefined'&&MAP.big)return;const t=e.target;if(t&&t.closest&&t!==cv&&t.closest('#start,#fate,#dlg,#storyCard,#gover,#bigMap,#news,.win,[data-scroll],select,textarea'))return;   /* scrolling a menu or card stays a scroll */
 if(e.ctrlKey&&Math.abs(e.deltaY)<4&&false)return;e.preventDefault();const dy=e.deltaY*(e.deltaMode===1?30:1),f=Math.pow(1.12,Math.max(-3,Math.min(3,dy/100)));zoomBy(f)},{passive:false});/* wheelzoom: the mouse wheel zooms the game view wherever the pointer is over the game (PC browsers) *//* wheelzoom: the mouse wheel zooms the game view */
document.getElementById('zin').addEventListener('click',()=>zoomBy(1/1.25));document.getElementById('zout').addEventListener('click',()=>zoomBy(1.25));
