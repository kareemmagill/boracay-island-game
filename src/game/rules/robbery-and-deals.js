// Pickpocketing, hold-ups, robbing sellers, and the night meeting point by Willy's Rock.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0920 polCand, polHint, polUse, polSunRob, polFightBack, polPinch, polKey, polBehind, polBehindOld, stepRob, …
// ---- robbery and the other street rules
function polCand(px,pz){
 const S=POLICE;if(car.driving||MODE||FIGHT.downT>0||CRIME.state||where!=='island')return null;
 // a till: standing at it
 for(let i=0;i<S.tills.length;i++){const q=S.tills[i];if(Math.abs(q.x-px)>1.4||Math.abs(q.z-pz)>1.4)continue;if(Math.hypot(q.x-px,q.z-pz)<1.35&&!(S.robbed.get('t'+i)>t))return FIGHT.w===3?{k:'till',i,q}:{k:'tillno',q}}
 // a hold-up: a knife or pistol out, someone in front
 if(polArmed()){const R=FIGHT.w===3?6:2.3,hx=Math.sin(pAnim.head),hz=Math.cos(pAnim.head);let best=null,bs=1e9;
  const look=(x,z,o)=>{const dx=x-px,dz=z-pz,d=Math.hypot(dx,dz);if(d>R||d<.3)return;const ang=Math.acos(Math.max(-1,Math.min(1,(dx*hx+dz*hz)/d)));if(ang>.7)return;const s=d*(1+ang*2);if(s<bs){bs=s;best=o}};
  for(const a of FIGHT.actors)if(!a.cop&&a.st!=='down'&&a.st!=='fight'&&!a.heldUp&&!a.mugged)look(a.x,a.z,{a,x:a.x,z:a.z});
  for(const c of crowdNear(px,pz,R))if(!(S.robbed.get(c.kind+c.i)>t))look(c.x,c.z,c);
  if(best)return{k:'hold',c:best}}
 // unarmed next to a sunbather: click (or PUNCH) robs them
 if(FIGHT.w<=1){let sb=null,sd=2.5;for(const c of crowdNear(px,pz,2.5))if(c.kind==='l'&&!S.sunRobbed.has(c.i)&&!(S.robbed.get('l'+c.i)>t)&&c.d<sd&&polBehind(c,px,pz)){sd=c.d;sb=c}if(sb)S.sun=sb;else S.sun=null}else S.sun=null
 // a pocket to pick: a walker from behind, anyone lying or sitting on the sand
 let best=null,bd=1.7;for(const c of crowdNear(px,pz,1.7)){if(S.robbed.get(c.kind+c.i)>t)continue;if(!polBehind(c,px,pz))continue;if(c.d<bd){bd=c.d;best=c}}
 if(best&&!S.sun)return{k:'pick',c:best};
 if(S.sun)return{k:'sun',c:S.sun};
 return best?{k:'pick',c:best}:null}
function polHint(){const S=POLICE,A=S.act;
 if(S.tackleT>0)return'';if((S.grabN||0)>0&&!CRIME.state)return(S.grabN>=(CRIME.heat>=3?3:2)?'They have you surrounded! ':'Police grabbing you: ')+'sprint to break free';
 if(A)return(A.k==='till'?'Emptying the till… ':A.k==='pick'?'Picking a pocket… ':'Hands up! Wallet… ')+Math.round(Math.min(1,A.t/A.dur)*100)+'%';
 const C=S.cand;if(!C)return'';const touch=usedTouch||APP;
 if(C.k==='tillno')return'You need a gun to rob this place';
 if(C.k==='till')return(touch?'Hold ROB TILL':'Hold E')+' to rob the till';
 if(C.k==='sun')return'';/* no rob advice */
 if(C.k==='hold')return(touch?'Tap GET IN':'Press E')+' to hold them up';
 if(C.k==='pick'&&!(typeof LV2!=='undefined'&&LV2.on))return(touch?(typeof POPS!=='undefined'&&POPS.on()?'Tap the 👛 over them':'Tap PICKPOCKET'):FIGHT.w===0?'Click':'Hold E')+' to pick their pocket';return''}
function polUse(){const S=POLICE,C=S.cand;if(!C||S.act)return false;
 if(C.k==='tillno'||C.k==='sun')return false;
 if(C.k==='till'){S.act={k:'till',i:C.i,q:C.q,t:0,dur:3,x:C.q.x,z:C.q.z};scare(C.q.x,C.q.z,12,8,8);if(CRIME.heat>=2){polReport('till',C.q.x,C.q.z,null);S.act.told=1}toast('Hands up! Staff empty the till',1.6);return true}
 if(C.k==='pick'){const pd=C.c.kind==='w'?1.15:1.5;S.act={k:'pick',c:C.c,t:0,dur:pd,x:C.c.x,z:C.c.z,risk:C.c.kind==='w'?.24:0};pAnim.pick={t0:t,dur:pd,low:C.c.kind==='w'?0:1};return true}
 if(C.k==='hold'){const a=C.c.a||promote(C.c);if(!a)return false;a.heldUp=true;a.st='calm';a.t=30;a.stun=.3;S.act={k:'hold',a,t:0,dur:1.4,x:a.x,z:a.z};crime('robbery',a.x,a.z);return true}
 return false}
// rob the sunbather nearest (within 2.5 m) instead of punching: returns true if it did
function polSunRob(){const S=POLICE;if(FIGHT.w>1||car.driving||MODE||FIGHT.downT>0||CRIME.state||where!=='island')return false;
 const [px,pz]=selfXZ();S.cand=polCand(px,pz);const c=S.sun;if(!c||S.sunRobbed.has(c.i)||Math.hypot(c.x-px,c.z-pz)>2.6)return false;
 S.sunRobbed.add(c.i);S.robbed.set(polKey(c),Infinity);S.sun=null;pAnim.pick={t0:t,dur:1.35,low:1};FIGHT.cd=.45;pAnim.head=Math.atan2(c.x-px,c.z-pz);
 const n=80+Math.round(Math.random()*52)*10;addCash(n,c.x,c.z);S.sunRobs++;
 // asleep, or robbed from behind: they never notice, and only someone within 3 m facing you can report it
 const fx=c.dx!=null?c.dx:c.yaw!=null?Math.sin(c.yaw):null,fz=c.dz!=null?c.dz:c.yaw!=null?Math.cos(c.yaw):null,
  unseen=polBehind(c,px,pz);
 if(unseen){crime('robbery',c.x,c.z,{victim:{src:c},stealth:true});toast('Lifted it unnoticed... for now',1.4);S.disc.push({c,t:t+3+Math.random()*3});return true}
 pAnim.pick=null;pAnim.guard=0;   /* they saw: straighten up at once */
 const a=promote(c);const seen=crime('robbery',c.x,c.z,{victim:{src:c}});
 if(a){a.robbedBy=1;if(Math.random()<.3){a.st='fight';a.t=22;a.cool=.4;toast('"Thief!" They fight back',1.8);for(const b of FIGHT.actors)if(b!==a&&!b.cop&&b.st!=='down'&&b.st!=='fight'&&Math.hypot(b.x-a.x,b.z-a.z)<6&&Math.random()<.3){b.st='fight';b.t=12;b.cool=.8}}else{a.st='flee';a.t=10;toast('"Thief! Help!"',1.8);if(!seen)S.sunCalls.push({a,t:t+6})}}
 return true}
// unarmed: PINCH (tap or click) only ever robs, never hurts: a sunbather, else anyone within reach (behind them is safer)
function polFightBack(a){if(Math.random()<.3){a.st='fight';a.t=16;a.cool=.4+Math.random()*.4;a.stun=0;toast('They want their money back!',1.4);
  for(const b of FIGHT.actors)if(b!==a&&!b.cop&&b.st!=='down'&&b.st!=='fight'&&Math.hypot(b.x-a.x,b.z-a.z)<6&&Math.random()<.3){b.st='fight';b.t=12;b.cool=.8}}
  /* or they run off to fetch the police: a few seconds later the call comes in */
  else{a.st='flee';a.t=10;toast('They run off to get the police!',1.8);CRIME.calls.push({kind:'pickpocket',x:a.x,z:a.z,t:t+5+Math.random()*3})}}
function polPinch(){const S=POLICE;if((typeof LV2!=='undefined'&&LV2.on))return false;if(polSunRob())return true;if(car.driving||MODE||FIGHT.downT>0||CRIME.state||S.act||where!=='island')return false;
 const [px,pz]=selfXZ();let best=null,bd=2.6;let front=0;for(const c of crowdNear(px,pz,2.6)){if(S.robbed.get(c.kind+c.i)>t)continue;if(c.kind==='w'&&c.d>1.9)continue;if(!polBehind(c,px,pz))front++;if(c.d<bd){bd=c.d;best=c}}
 if(!best){toast('No one close enough to rob',1.2);return false}
 const behind=true;   /* 1.53: the same small risk from any side */pAnim.head=Math.atan2(best.x-px,best.z-pz);const pd=best.kind==='w'?1.15:1.4;pAnim.pick={t0:t,dur:pd,low:best.kind==='w'?0:1};
 S.act={k:'pick',pinch:1,c:best,t:0,dur:pd,x:best.x,z:best.z,risk:best.kind==='l'?0:behind?(best.kind==='w'?.24:.1):.5};return true}
function polKey(c){return c.kind+c.i}
/* Beta 1.53: a pocket can be picked from any side, no need to get round behind. The victim still finds out a few seconds
   later (POLICE.disc). The old from-behind test is kept below, unused */
function polBehind(c,px,pz){return true}
function polBehindOld(c,px,pz){if(c.kind==='w')return c.dx==null||(px-c.x)*c.dx+(pz-c.z)*c.dz<=-.05;
 if(c.kind==='l')return true;   /* sunbathers never notice */
 const C=ISL.crowd;if(!C)return true;const Y=C.lie.Y.array;if(Y[c.i*2+1]<C.V)return true;   /* lying down: asleep */
 const y=Y[c.i*2];return (px-c.x)*Math.sin(y)+(pz-c.z)*Math.cos(y)<=-.05}
function stepRob(dt,px,pz){
 /* a victim who didn't see you finds their wallet gone a few seconds later: they get up and look round. Close by, 3 in 10 come
    at you (if they can see who it was); everyone else runs off to fetch the police */
 for(const q of POLICE.disc.slice())if(t>=q.t){POLICE.disc.splice(POLICE.disc.indexOf(q),1);const c=q.c;if(CRIME.state||where!=='island')continue;
  try{if(c.kind==='w'){const P=ISL.crowd.wAttr.array;if(P[c.i*4+3]===0)continue;const w=crowdWalker(c.i);c.x=w.x;c.z=w.z;c.dx=w.dx;c.dz=w.dz}
   if(!c.st&&c.kind==='l'&&ISL.crowd.lie.C.array[c.i*3+1]<-500)continue;   /* already out of the crowd */const a=c.st?c:promote(c);if(!a||a.st==='down'||a.dead)continue;a.robbedBy=1;const d=Math.hypot(a.x-px,a.z-pz);
   if(d<10&&Math.random()<.3){a.st='fight';a.t=16;a.cool=.5+Math.random()*.4;a.stun=0;a.provT=t;toast('"My wallet!" They get up and come at you',1.8)}
   else{a.st='flee';a.t=10;toast('"My wallet!" They run off to get the police',1.8);CRIME.calls.push({kind:'pickpocket',x:a.x,z:a.z,t:t+5+Math.random()*3})}}catch(e){console.warn('disc',e)}}
 for(const q of POLICE.sunCalls.slice())if(t>=q.t){POLICE.sunCalls.splice(POLICE.sunCalls.indexOf(q),1);if(q.a.st!=='down'&&!CRIME.state)CRIME.calls.push({kind:'robbery',x:q.a.x,z:q.a.z,t:t+1})}
 const S=POLICE,A=S.act;if(!A)return;const held=K.e||usedTouch||APP||A.pinch,away=Math.hypot(A.x-px,A.z-pz);
 if(car.driving||MODE||FIGHT.downT>0||CRIME.state){if(A.k==='hold'&&A.a){A.a.heldUp=false;A.a.st='flee';A.a.t=10}S.act=null;return}
 if(A.k==='till'){if(!held||away>1.6){S.act=null;toast('You left the till',1.4);return}A.t+=dt;
  if(Math.random()<dt*.5)scare(A.x,A.z,9,3,6);
  if(A.t>=A.dur){S.act=null;S.robbed.set('t'+A.i,t+300);const n=1500+Math.round(Math.random()*35)*100;addCash(n,A.x,A.z);toast((A.q.kind==='bar'?'Bar':A.q.kind==='shop'?'Shop':'Restaurant')+' till emptied',2);
   if(!A.told&&!crime('till',A.x,A.z))CRIME.calls.push({kind:'till',x:A.x,z:A.z,t:t+4+Math.random()*4});scare(A.x,A.z,14,8,8)}return}
 if(A.k==='pick'){const c=A.c;if(c.kind==='w'){const P=ISL.crowd.wAttr.array;if(P[c.i*4+3]===0){S.act=null;return}const w=crowdWalker(c.i);c.x=w.x;c.z=w.z;c.dx=w.dx;c.dz=w.dz}
  const d=Math.hypot(c.x-px,c.z-pz);if(!held||d>(A.pinch||c.kind==='w'?3.8:2.4)){S.act=null;pAnim.pick=null;toast('Too slow',1.2);return}pAnim.head=Math.atan2(c.x-px,c.z-pz);A.t+=dt;
  const behind=polBehind(c,px,pz);if(!behind&&A.t>.3){S.act=null;S.robbed.set(polKey(c),t+120);const a=promote(c);if(a){a.reported=1;polFightBack(a)}pAnim.pick=null;pAnim.guard=0;crime('pickpocket',c.x,c.z);try{SFX.P.whistle(c.x,c.z)}catch(e){}toast('They saw you! Rob from behind',1.8);return}
  if(A.t>=A.dur){S.act=null;S.robbed.set(polKey(c),t+180);addCash(20+Math.round(Math.random()*(c.kind==='l'?230:160)),c.x,c.z);crime('pickpocket',c.x,c.z,{victim:{src:c},stealth:true});S.disc.push({c,t:t+3+Math.random()*3});}return}
 if(A.k==='hold'){const a=A.a;if(a.st==='down'||!FIGHT.actors.includes(a)){S.act=null;return}a.stun=Math.max(a.stun||0,.2);a.st='calm';a.t=30;
  if(Math.hypot(a.x-px,a.z-pz)>(FIGHT.w===3?9:4)||!polArmed()){a.heldUp=false;a.st='flee';a.t=10;S.act=null;return}A.t+=dt;
  if(A.t>=A.dur){S.act=null;a.heldUp=false;a.mugged=true;a.st='flee';a.t=12;a.stun=0;polDropCash(a.x+(px-a.x)*.3,a.z+(pz-a.z)*.3,FIGHT.w===3?250+Math.random()*1250:150+Math.random()*700);if(a.src)S.robbed.set(polKey(a.src),t+600)}}
}
function stepCash(dt,px,pz){const S=POLICE,M=S.cashM;let n=0;
 // anyone knocked down may drop what they carry
 for(const b of FIGHT.bodies)if(!b.cashD){b.cashD=1;if(!b.cop&&!b.mugged&&Math.random()<.7)polDropCash(b.x+(Math.random()-.5),b.z+(Math.random()-.5),20+Math.random()*280)}
 for(let i=S.cash.length-1;i>=0;i--){const q=S.cash[i];q.t+=dt;const r=car.driving?2.6:1.3;
  if(q.t>90){S.cash.splice(i,1);continue}if(q.t>.4&&!MODE&&FIGHT.downT<=0&&Math.hypot(q.x-px,q.z-pz)<r){addCash(q.n,q.x,q.z);S.cash.splice(i,1)}}
 for(const q of S.cash){_v.set(q.x,q.y+.1+Math.abs(Math.sin(t*3+q.a))*.12,q.z);_q.setFromAxisAngle(_up,t*2+q.a);_s.set(1,1,1);M.setMatrixAt(n++,_m4.compose(_v,_q,_s))}
 M.count=n;M.instanceMatrix.needsUpdate=true}
//@@ 2100 ARMED

/* ARMED: with a weapon in your hand every seller is robbed instead of paid (you get the goods, Heat goes up and it's reported),
   and people nearby run from you and someone calls the police. Unarmed, sellers are friendly and you pay as normal. */
var ARMED={wrapped:false,callT:0,
 wrap(){if(this.wrapped)return;this.wrapped=true;for(const n of ['JONY','ASTO','TAPA','WATS','SPA','HAVA','WILLY','HENNA','BRAID','PLAYA','SERINA','RCX','SANDC','SBUX','SOUVENIR','STALL','TATTOO','FRONTS','LOUNGE','SVC']){let o;try{o=eval(n)}catch(e){continue}if(!o||typeof o.use!=='function')continue;const u=o.use;
  o.use=function(){if(!(FIGHT.w>=2))return u.apply(this,arguments);const c0=CRIME.cash,np=CRIME.pops.length;CRIME.cash=c0+100000;let r;try{r=u.apply(this,arguments)}finally{const spent=c0+100000-CRIME.cash;CRIME.cash=c0;CRIME.pops.length=Math.min(CRIME.pops.length,np);
    if(spent>0){const [px,pz]=selfXZ();grabHeat('robbery');try{SFX.P.whistle(px,pz)}catch(e){}try{scare(px,pz,10,6,8)}catch(e){}setTimeout(()=>toast('Weapon out, you take it without paying. "Magnanakaw! Police!" Heat up',2.6),2700)}}return r}}},
 step(dt){this.wrap();if(!(FIGHT.w>=2)||car.driving||MODE||CRIME.state||where!=='island'){this.told=0;return}
  if((this.sT=(this.sT||0)-dt)>0)return;this.sT=1;const [px,pz]=selfXZ();const n=crowdNear(px,pz,12).length+FIGHT.actors.filter(a=>!a.cop&&a.st!=='down'&&Math.hypot(a.x-px,a.z-pz)<12).length;if(!n)return;
  try{scare(px,pz,12,8,8)}catch(e){}
  if(!this.told&&!CRIME.heat&&!CRIME.calls.length){this.told=1;CRIME.calls.push({kind:'robbery',x:px,z:pz,t:t+5});toast(FIGHT.w===3?'"May baril siya!" (He has a gun!) People run and someone calls the police':'"May kutsilyo siya!" (He has a knife!) People run and someone calls the police',2.4)}}};
//@@ 2360 DEAL
/* DEAL: the fenced derelict lot by Willy's Rock is a meeting point. From dusk to dawn a contact waits inside the fence: red cap, mirrored blue shades, grey tee, black knee shorts, barefoot (an
   invented character; only the beach look comes from a photo).
   Talk to him and he hands you a taped-up package and a drop point somewhere along White Beach (a purple blip on the radar).
   Get it there before the clock runs out and the buyer pays; sometimes the buyer is a plant and Heat comes down on you.
   Getting ARRESTED, running out of time or going HOLIDAY OVER loses the package. */
var DEAL={built:false,err:0,job:null,cd:0,
 build(){if(this.built)return true;if(typeof ROW==='undefined'||!ROW.built||typeof NPPL==='undefined'||!NPPL.plen)return false;
  const h=ROW.P.filter(p=>p.hide).sort((a,b)=>Math.hypot(a.x+1243,a.z-483)-Math.hypot(b.x+1243,b.z-483))[0];if(!h)return this.built=true;
  this.x=h.x;this.z=h.z;const M=personModel({skin:'#9a6440',top:'#2e5a3e',topKind:'tee',trim:'#f4f4f4',bottom:'#3a3a40',bottomKind:'shorts',hair:'#111',hat:'cap',hatC:'#1a1a1a',shades:true,bare:true});this.who=M.g;M.g.position.set(h.x,Math.max(0,heightAt(h.x,h.z)),h.z);scene.add(M.g);
  this.buyer=personModel({skin:'#b07a52',top:'#e8e4da',topKind:'tee',bottom:'#4a5a6a',bottomKind:'shorts',hair:'#222',hat:null}).g;this.buyer.visible=false;scene.add(this.buyer);
  this.blip={kind:'deal',col:'#b04ae0',x:0,z:0};
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());return this.built=true},
 night(){return typeof NIGHT!=='undefined'&&NIGHT.on},
 near(){return Math.hypot(player.position.x-this.x,player.position.z-this.z)<4},
 hint(){if(!this.built||car.driving)return '';const t=APP||usedTouch?'Tap':'Press E:';
  if(this.job){if(Math.hypot(player.position.x-this.job.x,player.position.z-this.job.z)<4)return 'The buyer. '+t+' HAND OVER the package';return ''}
  if(!this.near()||!this.who.visible)return '';if(this.cd>0)return 'The contact: "Nothing for you now. Come back later."';
  return 'The contact, behind the fence: "Got a run for you. ₱'+this.pay().toLocaleString()+' on delivery." '+t+' DEAL to take the package'},
 pay(){return 6000+((this.n||0)%4)*1500},
 use(){if(!this.built||car.driving)return false;
  if(this.job){if(Math.hypot(player.position.x-this.job.x,player.position.z-this.job.z)>=4)return false;
   const j=this.job;this.end();if(j.plant){setHeat(Math.max(CRIME.heat,2));CRIME.last={x:player.position.x,z:player.position.z};toast('It\'s a setup! The "buyer" was a plant. Heat 2: get out of here',4);return true}
   addCash(j.pay);this.n=(this.n||0)+1;toast('Deal done. ₱'+j.pay.toLocaleString()+' in your pocket',3.2);return true}
  if(!this.near()||!this.who.visible||this.cd>0)return false;
  let best=null;const G=window.GORILLA;this.gor=false;if(G&&Math.random()<.45&&Math.hypot(G.x-this.x,G.z-this.z)>150){best=[G.x+2.2,G.z+1.8];this.gor=true}
  for(let k=0;k<40&&!best;k++){const q=Math.random()*NPPL.plen,a=NPPL.at(q);if(Math.hypot(a[0]-this.x,a[1]-this.z)>260)best=a}if(!best)return false;
  this.job={x:best[0],z:best[1],t:150,pay:this.pay(),plant:Math.random()<.3};this.blip.x=best[0];this.blip.z=best[1];MAP.blips.push(this.blip);
  this.buyer.position.set(best[0],Math.max(0,heightAt(best[0],best[1])),best[1]);this.buyer.visible=true;
  toast(this.gor?'Package in your bag. "Meet me at the gorilla." The buyer waits by the Ambassador gorilla, Station 1 (purple on the radar). 2:30. Keep your Heat down.':'Package in your bag. Get it to the buyer (purple on the radar) in 2:30. Keep your Heat down.',4.5);return true},
 end(){this.job=null;this.cd=60;this.buyer.visible=false;const i=MAP.blips.indexOf(this.blip);if(i>=0)MAP.blips.splice(i,1)},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('deal',e);if(++this.err>5)this.built=true}}return}
  this.who.visible=true;   /* the photos show him by the fence in broad daylight too: he is there all day */if(this.cd>0)this.cd-=dt;
  if(this.job){this.job.t-=dt;if(CRIME.state){this.end();toast('The package is gone.',2.5)}else if(this.job.t<=0){this.end();toast('Too late. The buyer walked and the contact is not happy.',3.2)}
   else if(Math.floor(this.job.t+dt)!==Math.floor(this.job.t)&&Math.floor(this.job.t)%30===0)toast('Drop-off: '+Math.floor(this.job.t/60)+':'+String(Math.floor(this.job.t%60)).padStart(2,'0')+' left',1.6)}}};
