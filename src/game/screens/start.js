// The start button, and where on the island a game begins.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0050 bootLevel, startReady, startGame, STARTED, LOADSTEP, ISLAND_FAIL, newsRender()
/* the level this page will open in by itself, or null for the title screen and free roam. Worked out once, before anything loads, so the
   loading screen can say it (2.37). For now (Kareem, 20 Dec) a plain address opens straight into a level: new players in Level 1 until they
   finish it, everybody in Level 1 once after a new version, and after that the next level they have reached. ?menu shows the title screen */
const BOOTLV=(()=>{const s=location.search,m=/[?&](level[123])\b/.exec(s);if(m)return m[1];if(/[?&][a-z]/.test(s))return null;
 let nv=false;try{nv=localStorage.getItem('boracay.bootV')!==BUILD.v}catch(e){}return nv||PROG.n<1?'level1':PROG.n<2?'level2':'level3'})();
if(BOOTLV)LVL.set(BOOTLV);
/* loading finished: wait for START (or a Try it) unless the page asks to start by itself (?nostart test pages, ?autostart) */
function startReady(){if(BOOTLV){if(!/[?&][a-z]/.test(location.search))try{localStorage.setItem('boracay.bootV',BUILD.v)}catch(e){}startGame(BOOTLV);return}if(/[?&](nostart|autostart)\b/.test(location.search)){startGame(null);return}
 const L=document.getElementById('load'),A=document.createElement('div');A.id='attract';A.innerHTML='<div id="attCap"><small>WELCOME TO</small>BORACAY</div>';
 for(const id of ['news','loadVer','startBtn','lvlBtn','lvl2Btn']){const e=document.getElementById(id);if(e)A.appendChild(e)}(document.getElementById('frame')||document.body).appendChild(A);if(L)L.remove();if(CUT.n&&CUT.ago!=null)setTimeout(()=>{try{toast('Your phone ran short of memory, so this run uses lighter graphics',4)}catch(e){}},2500);const fr=document.getElementById('frame');if(fr)fr.classList.add('attr');
 document.querySelectorAll('#news button').forEach(b=>b.disabled=false);const go=(id,k)=>{const b=document.getElementById(id);if(!b)return;const L=PROG.lockBtn(b,k);if(!L&&k&&PROG.n>PROG.need(k))b.insertAdjacentHTML('beforeend',' <i class="dn">✔</i>');if(L)b.insertAdjacentHTML('beforeend','<small>'+(k==='level2'?'Finish Level 1 first':'Finish Levels 1 and 2 first')+'</small>');
  b.onclick=e=>{e.stopPropagation();if(PROG.n<PROG.need(k)){b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');toast(PROG.why(k),3);return}startGame(k)}};
 go('startBtn',null);go('lvlBtn','level1');go('lvl2Btn','level2');
 /* the big pulsing button is always the next thing to play */
 {const nx=PROG.n<1?'lvlBtn':PROG.n<2?'lvl2Btn':'startBtn';for(const id of['startBtn','lvlBtn','lvl2Btn']){const b=document.getElementById(id);if(b)b.classList.toggle('nextUp',id===nx)}}
 ATTRACT.begin();addEventListener('keydown',function k(e){if(e.key==='Enter'||e.key===' '){removeEventListener('keydown',k);startGame(PROG.n<1?'level1':PROG.n<2?'level2':null)}})}
function startGame(demo){if(STARTED)return;STARTED=true;try{NET.fr=!/^level\d/.test(demo||'')}catch(e){}const L=document.getElementById('load');if(L)L.remove();const bz=document.createElement('div');bz.id='busy';const lvStart=/^level\d/.test(demo||'');if(lvStart)LVL.set(demo);bz.innerHTML=(lvStart?'<div class="lvlCard">'+LVL.html()+'</div>':'')+'<i></i><b>Loading…</b>';if(lvStart)bz.style.background='#1b1622';   /* 2.04: a story level hides the island fully until its own camera is in place (no flash of the beach first) */(document.getElementById('frame')||document.body).appendChild(bz);
 /* paint the spinner first, then set the level up; it stays until a few frames have drawn (the shaders compile on the first) */
 setTimeout(()=>{try{ATTRACT.end();INTRO.t=/[?&]nostart\b/.test(location.search)?0:INTRO.dur;if(demo&&DEMO[demo])DEMO[demo]()}finally{let n=0;const T0=performance.now(),f=()=>{if(++n<(lvStart?20:6)&&!(lvStart&&performance.now()-T0>1500))requestAnimationFrame(f);else if(lvStart){bz.style.transition='opacity .45s';bz.style.opacity='0';setTimeout(()=>bz.remove(),480)}else bz.remove()};requestAnimationFrame(f)}},60)}
var STARTED=false,LOADSTEP='get',ISLAND_FAIL=0;/* 2.10 (Kareem): no thumb stick on foot any more; tap to go is the only way to walk on a phone (the footstick class is never set) */
try{newsRender()}catch(e){console.warn('news',e)}
//@@ 0330 whiteBeachStart
// White Beach start: on the sand by Station 2, the car pointing along the beach
function whiteBeachStart(D){
 const grad=(x,z)=>[islandElev(x+4,z)-islandElev(x-4,z),islandElev(x,z+4)-islandElev(x,z-4)];
 let best=null,bd=1e9;for(const [x,y] of coastPoints(D,6)){if(!(x<-350&&y>-2600&&y<-120))continue;const d=Math.abs(y+1150);if(d<bd){const g=grad(x,-y);if(g[0]>.2){bd=d;best=[x,-y,g]}}}
 if(!best)return null;const [x,z,g]=best,gl=Math.hypot(g[0],g[1]),gx=g[0]/gl,gz=g[1]/gl,tx=gz,tz=-gx;   // tx,tz: along the beach, heading north
 for(let o=12;o<40;o+=1.5){const px=x+gx*o,pz=z+gz*o;if(islandElev(px,pz)>.35&&!pushOutB(px,pz,3.2)&&!pushOutB(px+tx*3,pz+tz*3,2.2)&&!pushOutB(px-tx*3,pz-tz*3,2.2))return{x:px,z:pz,yaw:Math.atan2(-tz,tx)}}
 return null;
}
//@@ 1150 START_SPOTS, beachSpot, randomStart, RSTART
// ---------- a different start every game: one of the island's busy spots, on the busiest bit of it ----------
const START_SPOTS=['Station 1','Station 2','Station 3',"Willy's Rock",'Puka Beach','Bulabog','Diniwid'];
/* beachSpot: a spot on the sand of one of the beaches, where the most people are about (sunbathers, walkers). Used for the
   start of every game and every respawn. avoid: [x,z] to keep away from (where you were caught), so you are not dropped back in it. */
function beachSpot(avoid){if(!MAP.labels)return null;const sand=ISL.onSand||((x,z)=>{const e=islandElev(x,z);return e>.15&&e<1.6});
 const L=START_SPOTS.map(n=>MAP.labels.find(l=>l.n===n)).filter(l=>l&&!(avoid&&Math.hypot(l.x-avoid[0],l.z-avoid[1])<250));if(!L.length)return null;
 const cand=[];for(const pk of L){let best=null,bn=-1;for(let i=0;i<160;i++){const r=Math.sqrt(Math.random())*190,a=Math.random()*6.283,x=pk.x+Math.cos(a)*r,z=pk.z+Math.sin(a)*r;
   if(islandElev(x,z)<.15||!sand(x,z)||blocked(x,z)||blocked(x+1.2,z)||blocked(x-1.2,z)||blocked(x,z+1.2)||blocked(x,z-1.2))continue;
   const n=crowdNear(x,z,22).length+(typeof P3D!=='undefined'&&P3D.list?P3D.list.filter(q=>Math.abs(q.x-x)<22&&Math.abs(q.z-z)<22).length:0);if(n>bn){bn=n;best=[x,z]}}
  if(best)cand.push({n:pk.n,x:best[0],z:best[1],people:bn})}
 if(!cand.length)return null;cand.sort((a,b)=>b.people-a.people);const top=cand.filter(c=>c.people>=Math.max(1,cand[0].people*.4));const pool=top.length?top:cand;return pool[Math.floor(Math.random()*pool.length)]}
function randomStart(){if(!ISL.ready||!MAP.labels||where!=='island'||/[?&]nostart\b/.test(location.search))return;
 const pick=beachSpot();if(!pick)return;const bn=pick.people,x=pick.x,z=pick.z;   /* always on a beach, among people */player.position.set(x,heightAt(x,z),z);focus.set(x,player.position.y,z);
 // face the crowd (or the sea)
 let fx=0,fz=0;for(const c of crowdNear(x,z,30)){fx+=c.x-x;fz+=c.z-z}const yaw=Math.atan2(fx,fz)||0;
 if(typeof chase!=='undefined'){chase.walkBehind=yaw+Math.PI;az=chase.walkBehind;pAnim.head=yaw}
 // (no car is parked beside you any more: the start is just you on the beach)
 RSTART={n:pick.n,x,z,people:bn}}
var RSTART=null;
