// Cash, crimes, Heat, arrest, death and starting again.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0560 CRIME, HEAT_PTS, HEAT_ESCAPE, CRIMES, CRIME_NAME, HOSPITALS, STATIONS, selfXZ, findClear, addCash

// ---------- crime: cash, Heat, arrests and respawns ----------
// The rest of the game talks to this through crime(kind,x,z,{victim}) to report something, addCash(n,x,z), bust(), die(cause),
// and CRIME.on(event,fn) for 'crime' (every report, seen or not), 'heat' (level, was), 'busted', 'died', 'respawn' and 'hit' (actor, weapon).
// The police set CRIME.copNear(x,z,r) (an officer can see that spot) and CRIME.copSees(x,z) (one can see you now): Heat only holds while they do.
const CRIME={cash:2000,heat:0,pts:0,seenT:0,seen:false,last:null,state:null,stT:0,dest:null,bus:{},calls:[],copSees:null,copNear:null,
 shown:2000,pops:[],gunT:-9,toastT:0,pipT:0,
 on(n,f){(this.bus[n]||(this.bus[n]=[])).push(f)},
 emit(n,...a){for(const f of this.bus[n]||[])try{f(...a)}catch(e){console.error(e)}}};
const HEAT_PTS=[0,1,3,6,10,15],HEAT_ESCAPE=[0,8,22,32,45,60];
// pts add up toward the next level; lvl is the least Heat a report brings; r is how far away people notice
const CRIMES={assault:{pts:1,lvl:1,r:16},pickpocket:{pts:.8,lvl:1,r:5},robbery:{pts:1.5,lvl:1,r:14},till:{pts:2.5,lvl:2,r:14},
 theft:{pts:.6,lvl:1,r:9},carjack:{pts:1.2,lvl:1,r:16},hitrun:{pts:1.5,lvl:1,r:22},gunfire:{pts:.8,lvl:1,r:60},shooting:{pts:2,lvl:2,r:60},
 murder:{pts:3,lvl:2,r:28},copassault:{pts:3,lvl:2,r:40},copmurder:{pts:6,lvl:3,r:70},explosion:{pts:3,lvl:2,r:90},vandal:{pts:.5,lvl:1,r:12}};
const CRIME_NAME={assault:'Assault',pickpocket:'Pickpocketing',robbery:'Robbery',till:'Armed robbery',theft:'Vehicle theft',carjack:'Carjacking',
 hitrun:'Hit and run',gunfire:'Shots fired',shooting:'Shooting',murder:'Murder',copassault:'Assaulting an officer',copmurder:'Killing an officer',
 explosion:'Explosion',vandal:'Vandalism'};
// real places on the island (from the map data): where you wake up, and where they let you go
const HOSPITALS=[[-250,1302,'Ciriaco Tirol Hospital'],[345,2300,'St Gabriel Medical Center'],[-1501,-2115,'Boracay Advocates Health Alliance']];
const STATIONS=[[-177,1822,'Boracay Police Station'],[-1562,-2023,'Yapak Police Station'],[1023,3498,'the south police station']];
function selfXZ(){if(MODE&&MODE.focus)return[MODE.focus.x,MODE.focus.z];return car.driving?[car.x,car.z]:[player.position.x,player.position.z]}
function findClear(x,z,maxR,drive){
 const w=drive?2:.5,ok=(qx,qz)=>Math.abs(qx)<ISL.SX/2-80&&Math.abs(qz)<ISL.SY/2-80&&islandElev(qx,qz)>(drive?.3:.08)&&!pushOutB(qx,qz,w);
 for(let r=0;r<=(maxR||400);r+=r<40?2:8){const n=r?Math.max(8,Math.round(r*.8)):1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,qx=x+Math.cos(a)*r,qz=z+Math.sin(a)*r;if(ok(qx,qz))return[qx,qz]}}
 return null}
function addCash(n,x,z){n=Math.round(n);if(!n)return;CRIME.cash=Math.max(0,CRIME.cash+n);
 if(x==null){const s=selfXZ();x=s[0];z=s[1]}
 CRIME.pops.push({txt:(n>0?'+₱':'−₱')+Math.abs(n).toLocaleString(),col:n>0?'#7dff8a':'#ff7a7a',x,z,t:0});if(CRIME.pops.length>6)CRIME.pops.shift()}
//@@ 0580 crime, crime0, grabHeat, raiseHeat, setHeat, searchR, nearestOf, fate, bust, die, respawn, stepCrime
// report a crime: officers who can see it raise Heat at once; otherwise anyone standing about calls it in a couple of seconds later
/* a theft someone noticed: the player straightens up at once (no bend, no hands-up) */
function crime(kind,x,z,o){const r=crime0(kind,x,z,o);if(r&&(kind==='pickpocket'||kind==='robbery'||kind==='theft')&&typeof pAnim!=='undefined'){pAnim.pick=null;pAnim.guard=0}return r}
function crime0(kind,x,z,o){
 const C=CRIMES[kind];if(!C||CRIME.state||where!=='island')return false;if(kind==='theft'&&(typeof TESTKIT!=='undefined'&&TESTKIT.on))return false;/* test start: no theft reports */o=o||{};
 CRIME.emit('crime',kind,x,z,o);if(o.radio)return true;   /* security already radioed it in */
 const v=o.victim;let wit=0;
 if(o.stealth){   // a sneaky theft: only someone within 3 m who is facing you notices; officers the same
  const [px,pz]=selfXZ(),sees=(ax,az,dx,dz)=>{const ex=px-ax,ez=pz-az,e=Math.hypot(ex,ez);if(e>3)return false;if(dx==null)return Math.random()<.4;return e<.6||(ex*dx+ez*dz)/e>.1};
  if(typeof POLICE!=='undefined')for(const c of POLICE.cops)if(c.hp>0&&!c.car&&sees(c.x,c.z,c.dx,c.dz)){raiseHeat(kind);return true}
  for(const c of crowdNear(px,pz,3.2))if(!(v&&v.src&&v.src.kind===c.kind&&v.src.i===c.i)&&sees(c.x,c.z,c.dx,c.dz)){wit++;break}
  if(!wit)for(const a of FIGHT.actors)if(a!==v&&a.st!=='down'&&!a.cop&&sees(a.x,a.z,a.dx,a.dz)){wit++;break}
  if(!wit)return false;try{SFX.P.whistle(x,z)}catch(e){}
  if(!CRIME.calls.some(c=>c.kind===kind&&c.t>t))CRIME.calls.push({kind,x,z,t:t+1.6+Math.random()*2.2,solo:1});toast('Someone saw you! "Thief! Police! Tulong!"',2.2);return true}
 if(CRIME.copNear&&CRIME.copNear(x,z,C.r*1.6)){raiseHeat(kind);return true}
 for(const c of crowdNear(x,z,C.r))if(!(v&&v.src&&v.src.kind===c.kind&&v.src.i===c.i)){wit++;break}
 if(!wit)for(const a of FIGHT.actors)if(a!==v&&a.st!=='down'&&!a.cop&&Math.hypot(a.x-x,a.z-z)<C.r){wit++;break}
 if(!wit)return false;
 if(!CRIME.calls.some(c=>c.kind===kind&&c.t>t))CRIME.calls.push({kind,x,z,t:t+1.6+Math.random()*2.2});
 return true}
function grabHeat(k){CRIME.swapT=t+20;const h=CRIME.heat;raiseHeat(k||'theft');if(CRIME.heat<=h)setHeat(Math.min(5,h+1))}
function raiseHeat(kind){
 if(CRIME.graceT>t)return;
 if(PEACE&&typeof STORY!=='undefined'&&STORY.on){kind={copmurder:'copassault',murder:'hitrun',assault:'hitrun',copassault:'hitrun'}[kind]||kind;if(CRIME.heat>=2&&kind!=='explosion')return}   /* Level 1: nobody actually dies, and the chase never gets past 2 */   // a fresh life: nothing from the last one gets reported
 const C=CRIMES[kind],was=CRIME.heat;CRIME.solo=0;CRIME.pts+=C.pts;let lvl=0;for(let i=1;i<=5;i++)if(CRIME.pts>=HEAT_PTS[i])lvl=i;
 CRIME.heat=Math.min(5,Math.max(was,C.lvl,lvl));CRIME.pts=Math.max(CRIME.pts,HEAT_PTS[CRIME.heat]);
 const s=selfXZ();CRIME.seenT=0;CRIME.last={x:s[0],z:s[1]};
 if(CRIME.heat!==was){CRIME.pipT=1.2;CRIME.emit('heat',CRIME.heat,was)}
 if(kind!=='explosion'&&!PEACE)toast(CRIME_NAME[kind]+' reported',1.8)}
function setHeat(h){const was=CRIME.heat;h=h|0;
 /* Heat is capped by what you carry: 1 with fists or a knife, 2 with a gun; each officer you kill lets it climb one more */
 if(h>was&&typeof ARMS!=='undefined'){const cap=(ARMS.any()?2:1)+(CRIME.copK||0);h=Math.max(was,Math.min(h,cap))}
 CRIME.heat=Math.max(0,Math.min(5,h));CRIME.pts=HEAT_PTS[CRIME.heat];
 if(CRIME.heat){const s=selfXZ();CRIME.seenT=0;CRIME.last={x:s[0],z:s[1]}}else CRIME.last=null;
 if(CRIME.heat!==was)CRIME.emit('heat',CRIME.heat,was)}
const searchR=()=>60+35*CRIME.heat;
function nearestOf(L,x,z){let b=L[0],bd=1e9;for(const q of L){const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;b=q}}return b}
function fate(kind,title,sub){const el=document.getElementById('fate');if(!el)return;el.className=kind;el.firstChild.textContent=title;el.lastChild.textContent=sub;el.hidden=false;if(typeof tipStack==='function')tipStack();if(typeof scoreShow==='function')scoreShow();
 frame.classList.toggle('fateDead',kind==='dead')}
function bust(){
 if(CRIME.state||where!=='island')return false;
 if(typeof LV2!=='undefined'&&LV2.on){if(LV2.bustT>t)return false;LV2.bustT=t+6;if(MODE&&MODE.exit)MODE.exit(true);if(car.driving)exitCar();const fine=Math.min(CRIME.cash,5000);CRIME.cash-=fine;CRIME.shown=CRIME.cash;setHeat(0);document.documentElement.classList.add('zapBW');STORY.dying={t:0,cause:'arrested'};
  setTimeout(()=>{document.documentElement.classList.remove('zapBW');STORY.dying=null},1800);toast('Caught! The police fine you ₱'+fine.toLocaleString()+' and let you go',3);try{LV2.les=LV2.les||{};LV2.les.alert=1}catch(e){}return false}   /* Level 2: caught, you pay a fine and carry on */
 if(PEACE&&typeof STORY!=='undefined'&&STORY.on&&STORY.st!=='done'){if(!STORY.dying&&!STORY.lock){setHeat(0);STORY.dying={t:0,cause:'arrested',bust:1};STORY.lock=true;document.documentElement.classList.add('zapBW');FIGHT.downT=99;pAnim.walk=false;try{TAPGO.stop()}catch(e){}}return false}   /* Level 1: caught by the police, you start again from your last checkpoint */
 if(PEACE){if(!(CRIME.warnT>t)){CRIME.warnT=t+5;setHeat(0);toast('The police let you off with a warning',2.6)}return false}
 if(MODE&&MODE.exit)MODE.exit(true);if(car.driving)exitCar();
 CRIME.state='arrested';CRIME.arrN=(CRIME.arrN||0)+1;CRIME.stT=0;FIGHT.downT=99;pAnim.walk=false;pAnim.pick=null;pAnim.guard=0;
 CRIME.hard=CRIME.heat>=3;   /* robCuff: Heat 3 and up is a hard arrest: thrown down and hit with batons */
 const s=CRIME.dest=nearestOf(STATIONS,player.position.x,player.position.z);
 fate('cop','ARRESTED','Cuffed and driven to '+s[2]);CRIME.emit('busted');return true}
function die(cause){
 if(CRIME.state||where!=='island')return false;
 if(PEACE&&typeof STORY!=='undefined'&&STORY.on&&STORY.st==='done'){FIGHT.hp=100;FIGHT.downT=0;return false}   /* 2.04: Level 1 is won: nothing can send you back to a checkpoint */
 if(PEACE&&typeof STORY!=='undefined'&&STORY.on){if(cause==='electrocuted'&&POLES.pz){POLES.pz.retry=1;return false}if(!STORY.dying){STORY.dying={t:0,cause};STORY.lock=true;FIGHT.downT=99;pAnim.walk=false;try{TAPGO.stop()}catch(e){}document.documentElement.classList.add('zapBW');DMG.shake=Math.max(DMG.shake||0,.5)}return false}   /* Level 1: you see yourself go down, in slow motion and black and white, then start again */   /* electrocuted: let the slow-motion scene finish first */
 if(typeof LV2!=='undefined'&&LV2.on){if(LV2.downT)return false;LV2.downT=1;if(MODE&&MODE.exit)MODE.exit(true);if(car.driving)exitCar();FIGHT.downT=2;pAnim.walk=false;document.documentElement.classList.add('zapBW');const lost=Math.min(CRIME.cash,Math.round(CRIME.cash*.3));
  setTimeout(()=>{document.documentElement.classList.remove('zapBW');FIGHT.hp=100;FIGHT.downT=0;LV2.downT=0;setHeat(0);if(lost>0){CRIME.cash-=lost;CRIME.shown=CRIME.cash}toast('Back on your feet'+(lost>0?' · a doctor patched you up for ₱'+lost.toLocaleString():''),2.6)},2200);return false}   /* Level 2: knocked out, you get up again and the story carries on */   /* Level 1: hurt badly, you start again at the jetty port */
 if(MODE&&MODE.exit)MODE.exit(true);if(car.driving)exitCar();
 CRIME.state='dead';CRIME.stT=0;FIGHT.downT=99;FIGHT.hp=0;pAnim.walk=false;
 const h=CRIME.dest=nearestOf(HOSPITALS,player.position.x,player.position.z);
 fate('dead','HOLIDAY OVER',deathLine(cause)+(cause==='electrocuted'&&GAME.lives>1?' · a live wire ends your holiday':''));
 CRIME.emit('died',cause);return true}
function respawn(){
 setTimeout(()=>{const was=CRIME.heat;CRIME.heat=0;CRIME.pts=0;CRIME.last=null;CRIME.calls.length=0;CRIME.copK=0;CRIME.seenT=0;if(was)CRIME.emit('heat',0,was)},0);   /* a new day always starts with no Heat */
 const s=CRIME.dest,arrested=CRIME.state==='arrested';let at=findClear(s[0],s[1],400)||(ISL.start?[ISL.start.x,ISL.start.z]:[0,0]);
 const bs=beachSpot(CRIME.last?[CRIME.last.x,CRIME.last.z]:null);   /* every new life starts on a beach with people about */
 // out on the street in front of the hospital / station, where there are people about, not in a back yard
 if(bs)at=[bs.x,bs.z];else{let bn=-1,best=null;for(let i=0;i<220;i++){const r=6+Math.sqrt(Math.random())*130,a=Math.random()*6.283,x=s[0]+Math.cos(a)*r,z=s[1]+Math.sin(a)*r;
   if(blocked(x,z)||islandElev(x,z)<.2||blocked(x+1.5,z)||blocked(x-1.5,z)||blocked(x,z+1.5)||blocked(x,z-1.5))continue;
   const n=crowdNear(x,z,25).length*2+(typeof nearRoad==='function'&&nearRoad(x,z)?6:0)-r*.03;if(n>bn){bn=n;best=[x,z]}}if(best)at=best}
 player.position.set(at[0],heightAt(at[0],at[1]),at[1]);focus.set(at[0],Math.max(0,heightAt(at[0],at[1])),at[1]);
 let msg;
 if(arrested){const lost=CRIME.cash;CRIME.cash=0;equip(0);msg='Released from '+s[2]+(bs?' · back on the beach at '+bs.n:'')+(lost?' · they kept your ₱'+lost.toLocaleString():'')+(typeof SHOPS!=='undefined'&&SHOPS.bank>0?' · bank savings safe':'')}
 else{const lost=CRIME.cash;CRIME.cash=100;try{equip(0)}catch(e){}msg='Back on your feet at '+(bs?bs.n+(/beach/i.test(bs.n)?'':' beach'):s[2])+(lost>100?' · the ₱'+lost.toLocaleString()+' you carried is gone':'')+(typeof SHOPS!=='undefined'&&SHOPS.bank>0?' · bank savings safe':'')}
 const was=CRIME.heat;CRIME.heat=0;CRIME.pts=0;CRIME.last=null;CRIME.calls.length=0;CRIME.state=null;CRIME.shown=CRIME.cash;
 FIGHT.downT=0;FIGHT.hp=100;FIGHT.hurtT=0;for(const a of FIGHT.actors)if(a.st==='fight'){a.st='calm';a.t=6}
 document.getElementById('fate').hidden=true;frame.classList.remove('fateDead');toast(msg,4.5);
 // face the open street, away from the walls, and swing the camera behind
 {const [x,z]=at;let fx=0,fz=0;for(let k=0;k<16;k++){const a=k/16*6.283;if(!blocked(x+Math.cos(a)*8,z+Math.sin(a)*8)){fx+=Math.cos(a);fz+=Math.sin(a)}}
  const yaw=Math.atan2(fx,fz);if(typeof chase!=='undefined'&&(fx||fz)){chase.walkBehind=yaw+Math.PI;az=chase.walkBehind;pAnim.head=yaw}}
 if(was)CRIME.emit('heat',0,was);CRIME.emit('respawn',arrested?'arrested':'dead')}
function stepCrime(dt){
 if(FLOAT.list.length)seaFloatStep(dt);
 if(CRIME.toastT>0&&(CRIME.toastT-=dt)<=0){const el=document.getElementById('toast');if(el)el.style.opacity=0}
 if(where!=='island')return;
 for(let i=CRIME.calls.length-1;i>=0;i--){const c=CRIME.calls[i];if(t>=c.t){CRIME.calls.splice(i,1);if(!CRIME.state){const h0=CRIME.heat;raiseHeat(c.kind);if(c.solo&&!h0){CRIME.solo=1;CRIME.soloCop=null;toast('A witness calls one officer. Only he is after you: get far enough away',3)}}}}
 if(CRIME.state){CRIME.stT+=dt;if(CRIME.stT>(SCORE.dur||4.2)){if(GAME.lives>0)respawn();else GAME.end()}return}
 CRIME.seen=false;
 if(CRIME.heat>0){
  const [px,pz]=selfXZ(),seen=!!(CRIME.copSees&&CRIME.copSees(px,pz));CRIME.seen=seen;
  if(seen){CRIME.seenT=0;CRIME.hideT=0;CRIME.last={x:px,z:pz}}
  else if(CRIME.heat>0){let w=0;for(let k=0;k<8;k++){const a=k*.785;for(const r of [3,6,10])if(blocked(px+Math.cos(a)*r,pz+Math.sin(a)*r)){w++;break}}   /* walls in 4+ of 8 directions = tucked between buildings */
   if(w>=4){CRIME.hideT=(CRIME.hideT||0)+dt;if(CRIME.hideT>=10){CRIME.hideT=0;CRIME.seenT=0;setHeat(CRIME.heat-1);if(typeof HELI!=='undefined'&&HELI.mode==='police')HELI.mode='polLeave';toast(CRIME.heat?(typeof HELI!=='undefined'&&HELI.mode==='polLeave'?'The helicopter lost you · Heat down':'Hidden between the buildings · Heat down'):'Hidden between the buildings · Heat lost',2.2)}}else CRIME.hideT=0;
  if(CRIME.heat>0){const L=CRIME.last,onB=typeof s3OnBoat==='function'&&!!s3OnBoat(),swim=!car.driving&&(SEA.sw||pAnim.pose==='swim'||onB)&&!(typeof HELI!=='undefined'&&HELI.mode==='police');if(swim&&!CRIME.swimTold){CRIME.swimTold=1;toast(onB?'Out on the water: the police lose track of you, Heat cools off fast':'Lying low in the water: Heat cools off fast',2.4)}CRIME.seenT+=dt*(L&&Math.hypot(px-L.x,pz-L.z)>searchR()?1.7:1)*(swim?3:1)*(typeof CLOTHES!=='undefined'?CLOTHES.coolK:1);
   if(CRIME.seenT>HEAT_ESCAPE[CRIME.heat]){const was=CRIME.heat;CRIME.heat=0;CRIME.pts=0;CRIME.last=null;CRIME.emit('heat',0,was);CRIME.swimTold=0;toast('Heat lost',2.2)}}}}
}
//@@ 1100 cleanSlate, on respawn
// a new life starts clean: every fire out, burning cars turned to cold wrecks, no reports or calls left over from the last life
function cleanSlate(){CRIME.graceT=t+6;try{if(typeof SARI!=='undefined')SARI.fixAll()}catch(e){}if(typeof POLES!=='undefined'&&POLES.reset)try{POLES.reset()}catch(e){console.error(e)}CRIME.calls.length=0;CRIME.seen=false;
 if(typeof POLICE!=='undefined'&&POLICE.sunCalls){POLICE.sunCalls.length=0;POLICE.disc.length=0}
 bfxClear();BFIRE.on.length=0;BFIRE.heat.clear();
 if(car.burnT!=null){car.burnT=null;car.hp=Math.max(1,car.hp||1)}
 for(const v of VEH)if(v&&v.burnT!=null&&v.mode!=='wreck')try{dmgWreck(v)}catch(e){v.burnT=null}
 if(typeof DMG!=='undefined'&&DMG.wrecks)for(const w of DMG.wrecks)if(w)w.wT=null;
 if(typeof TREES3D!=='undefined'&&TREES3D.BI){for(let k=0;k<8;k++)TREES3D.BI[k]=-1;TREES3D.burnN=0}
 if(typeof FIGHT!=='undefined')for(const a of FIGHT.actors)if(a.st==='flee'||a.st==='fight'){a.st='calm';a.t=4;a.robbedBy=0}}
CRIME.on('respawn',cleanSlate);CRIME.on('respawn',()=>{try{chuteExit(true);s3Stall(false)}catch(e){}});
//@@ 2160 disguise, SEAHIDE
/* disguise: a new T-shirt or a fresh tattoo and the police no longer recognise you */
function disguise(st){try{STATUS.add(st||1)}catch(e){}if(CRIME.heat>0&&!CRIME.state){const was=CRIME.heat;CRIME.heat=0;CRIME.pts=0;CRIME.last=null;CRIME.calls.length=0;CRIME.solo=0;CRIME.emit('heat',0,was);setTimeout(()=>toast('New look: the police don\'t recognise you. Heat lost',2.6),1800)}}
/* SEAHIDE: paddle a kayak or a paddleboard well out to sea and the police lose interest */
var SEAHIDE={t:0,step(dt){if(!(CRIME.heat>0)||CRIME.state||!MODE||!/kayak|sup/.test(MODE.name)||!MODE.focus){this.t=0;return}const f=MODE.focus;if(seaDepth(f.x,f.z)>3&&!(CRIME.copSees&&CRIME.copSees(f.x,f.z))){this.t+=dt;if(this.t>6){this.t=0;const was=CRIME.heat;CRIME.heat=0;CRIME.pts=0;CRIME.last=null;CRIME.calls.length=0;CRIME.solo=0;CRIME.emit('heat',0,was);toast('Far out at sea in your kayak: the police give up. Heat lost',2.6)}}else this.t=0}};
