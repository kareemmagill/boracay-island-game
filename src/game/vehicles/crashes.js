// Crashes, damage, explosions and wrecks, and the riders, people and dogs that get hit.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0960 DMG_HP, DMG_M, DMG, dmgMax, dmgHP, dmgF, dmgDv, dmgTippy, dmgTip, initDmg
// ---------- vehicle damage: smoke, fire, explosions, wrecks, toppled trees and people run over ----------
// Every road vehicle has health for its kind: car.hp for the player's, v.hp on a VEH (null or undefined = undamaged).
// Damage comes from impacts (speed lost into walls, trees, the map edge and other vehicles), pistol rounds and blasts.
// Under half: grey smoke from the engine; under a quarter: black smoke and flickers of flame; at 0 it burns for a few
// seconds (o.burnT counts down), then explodes and leaves a charred wreck (a VEH in mode 'wreck', dark material).
// Big vehicles (pickup, van, SUV, shuttle, box truck, jeepney) push trees over at speed; smaller ones just crash into them.
// People (crowd, promoted FIGHT.actors) and dogs hit by a moving vehicle: knocked down above 4 m/s, shoved below.
// API for other modules: dmgHit(o,amount[,burnSeconds]) (o = car or a VEH), dmgBoom(x,z,src) (an explosion anywhere),
// dmgMax(o), dmgHP(o), dmgVel(v)/dmgSetVel(v,vx,vz,spin) (shove a VEH), DMG.on('boom',fn(x,z,src)) / DMG.on('wreck',fn(v)).
// AI vehicles that are hit stop for a while (v.stopT seconds; TRAF skips driving them through dmgHold).
const DMG_HP=[150,80,75,110,180,45,55,30,35,130,180,230,70,260,70,240,190,200,30,40];   // health per VT kind
const DMG_M=[1.8,.5,.45,.9,1.6,.15,.2,.1,.15,1.1,2,3,.5,4,.35,3.5,2.1,2.2,.1,.13];   /* one per VT kind: the mountain bike and e-bike were missing (NaN crashes) */        // mass (tonnes, roughly) per VT kind
const DMG={ready:false,N:420,n:0,skipVeh:false,v0x:0,v0z:0,shake:0,flash:0,flShown:-1,barShown:-1,wrecks:[],fall:[],slide:[],tmap:null,tmN:-1,tm:null,
 warnT:0,tvx:0,tvz:0,hitP:[0,0],W:{n:'Vehicle',k:'car',dmg:100},bus:{},
 stats:{boom:0,topple:0,runKill:0,runShove:0,dogs:0,hits:0,wrecks:0},
 on(n,f){(this.bus[n]||(this.bus[n]=[])).push(f)},emit(n,a,b,c){for(const f of this.bus[n]||[])try{f(a,b,c)}catch(e){console.error(e)}},
 _m:new THREE.Matrix4(),_p:new THREE.Vector3(),_q:new THREE.Quaternion(),_q2:new THREE.Quaternion(),_s:new THREE.Vector3(),_a:new THREE.Vector3(),_ax:new THREE.Vector3(.35,1,.2).normalize(),_c:new THREE.Color()};
const dmgMax=o=>DMG_HP[o===car?car.type:o.ti]||100;
const dmgHP=o=>o.hp==null?dmgMax(o):o.hp;
const dmgF=v=>v>2.5?1.7*Math.pow(v-2.5,1.5):0;
/* 2.11 (Kareem): crashes between vehicles go by Newton. The impulse J = (1+e)·v_closing / (1/m1 + 1/m2) (e = 0.2) changes each one's
   speed by Δv = J/m, the same push both ways (F = m·a), so the lighter one feels the bigger jolt. Over the ~0.08 s crunch that is a
   deceleration of Δv/0.08: below Δv 4 m/s (about 5 g) nothing breaks, above it the damage climbs steeply. A heavy vehicle that gives a
   light one (a third of its mass or less) a jolt of 3.8 m/s or more knocks it over on its side */
const dmgDv=dv=>dv>4?2.2*Math.pow(dv-4,1.5):0,dmgTippy=v=>v&&!v.wk&&!v.tipped&&v.mode!=='wreck'&&DMG_M[v.ti]<=.5;
function dmgTip(v,ux,uz,sp,cl){try{const T=VT[v.ti],fx=Math.cos(v.yaw),fz=-Math.sin(v.yaw),side=(-ux*fz+uz*fx)>0?1:-1;let nv=v;
  if(v.mode==='ai'){if(v.drv!=null){const g=gy(v.x,v.z),a={x:v.x+ux*(T.wid/2+.5),z:v.z+uz*(T.wid/2+.5),y:g,dx:ux,dz:uz,hp:100,st:'calm',look:Math.abs(v.drv|0)%LOOKS.length,src:null,ph:-1,spd:0,stun:0,t:4,wa:Math.random()*6.28,cool:.5,run:4.6+Math.random()*1.6,hp0:35,brave:false};   /* 2.18: the full set a crowd person has (run speed, wander, cooldown), or they glitch when they run */
    const c=cl!=null?cl:sp,surv=dmgLives(c);if(surv)a.surv={t:0,soft:c<6};FIGHT.actors.push(a);knockDown(a,ux,uz);RAG.start(a,ux*sp*.8,uz*sp*.8,sp*.6,surv?2.2:3);if(surv)SURV.push(a);else CRIME.emit('hit',a,DMG.W)}
   nv=addVeh(v.ti,v.ci,v.x,v.z,v.yaw,'parked');if(!nv)return;nv.hp=v.hp;nv.noFire=1;ABAND.push(nv);removeVeh(v)}
  nv.tipped=1;nv.hy=T.wid*.4;nv.mesh.rotation.x=side*1.45;dmgPlace(nv);dmgSetVel(nv,ux*sp*.35,uz*sp*.35,dmgRnd(.6));
  dmgSpark(nv.x,gy(nv.x,nv.z)+.4,nv.z,10);DMG.stats.topple++;DMG.stats.tip=(DMG.stats.tip||0)+1}catch(e){console.warn('tip',e)}}   // damage from an impact at v m/s
function initDmg(){
 const N=DMG.N;
 DMG.P=new Float32Array(N*3);DMG.V=new Float32Array(N*3);DMG.L=new Float32Array(N);DMG.ML=new Float32Array(N);DMG.S0=new Float32Array(N);DMG.S1=new Float32Array(N);
 DMG.C0=new Float32Array(N*3);DMG.C1=new Float32Array(N*3);DMG.G=new Float32Array(N);DMG.R=new Float32Array(N);
 // one instanced mesh of low-poly puffs for smoke, flame, fireballs, sparks and debris (colour per instance)
 const m=DMG.mesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:'#ffffff'}),N);
 m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);DMG._c.setRGB(1,1,1);for(let i=0;i<N;i++)m.setColorAt(i,DMG._c);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.count=0;m.renderOrder=2;scene.add(m);
 // scorch marks
 const cg=new THREE.CircleGeometry(1,9);cg.rotateX(-Math.PI/2);
 DMG.sc=new THREE.InstancedMesh(cg,new THREE.MeshBasicMaterial({color:'#1e1917',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,depthWrite:false}),24);
 DMG.sc.count=0;DMG.scN=0;DMG.sc.frustumCulled=false;DMG.sc.renderOrder=3;scene.add(DMG.sc);
 DMG.wreckMat=toon({vertexColors:true,side:THREE.DoubleSide,color:'#4a3f3c'});
 // HUD: a damage bar just above the speed box, and a full-frame flash for blasts
 const st=document.createElement('style');
 st.textContent='#dmgBar{position:absolute;right:14px;bottom:48px;width:76px;height:7px;background:#2a2236;border:2px solid #2a2236;border-radius:3px;pointer-events:none}'+
  '#dmgBar s{display:block;height:100%;width:100%;background:#3fbf5a}#dmgBar.burn s{animation:dmgBl .3s steps(2) infinite}@keyframes dmgBl{50%{opacity:.2}}'+
  'html.app #dmgBar{top:calc(44px + env(safe-area-inset-top));right:calc(14px + env(safe-area-inset-right));bottom:auto}'+
  '#dmgFlash{position:absolute;inset:0;background:#ffe2a8;opacity:0;pointer-events:none}';
 document.head.appendChild(st);
 const b=DMG.bar=document.createElement('div');b.id='dmgBar';b.hidden=true;b.title='Vehicle damage';b.innerHTML='<s></s>';speedEl.after(b);DMG.barS=b.firstChild;
 const f=DMG.fl=document.createElement('div');f.id='dmgFlash';frame.appendChild(f);
 DMG.ready=true;
}
//@@ 0980 dmgHit, dmgVel, dmgSetVel, dmgPlace, dmgMove, dmgPair, dmgSlide, dmgHold, dmgPre, dmgPost, RIDE_T, …
// ---- hits
function dmgHit(o,a,burn){
 if(!o||!(a>0)||o.mode==='wreck'||o===car&&!car.spawned)return;
 if(o.hp==null)o.hp=dmgMax(o);if(o.hp<=0)return;const L1me=PEACE&&o===car&&typeof STORY!=='undefined'&&STORY.on;if(L1me){a*=.05;if(a<4)return}else if(PEACE&&typeof STORY!=='undefined'&&STORY.on)a*=1.6;   /* Level 1: your ride is twenty times tougher; the cars you hit take a real beating, and can burn */   /* Level 1: rides are twenty times tougher (they go faster now) and shrug off bumps */
 const was=o.hp/dmgMax(o);o.hp=Math.max(0,o.hp-a);DMG.stats.hits++;
 if(PEACE&&(o===car||!(typeof STORY!=='undefined'&&STORY.on))&&o.hp/dmgMax(o)<.25){o.hp=dmgMax(o)*.24;o.broke=1;return}   /* Level 1: a badly hit ride breaks down (stops, smokes) but never burns */
 if(o.hp<=0&&o.burnT==null){o.burnT=burn||3.5+Math.random()*1.5;o.es=o.ef=0}
 if(o===car&&car.driving&&was>=.25&&o.hp>0&&o.hp/dmgMax(o)<.25)toast('Engine on fire',1.6);
 if(o!==car&&o.mode==='ai'){o.v=0;if(!(o.stopT>2))o.stopT=2.5+Math.random()*3}
}
// velocity of a VEH (into DMG.tvx/tvz): its slide plus, for traffic still driving, its speed along its heading
function dmgVel(v){let x=v.sx||0,z=v.sz||0;if(v.mode==='ai'&&v.v>0&&!(v.stopT>0)&&v.burnT==null){x+=Math.cos(v.yaw)*v.v;z-=Math.sin(v.yaw)*v.v}DMG.tvx=x;DMG.tvz=z}
// give a VEH a new (sliding) velocity and spin; traffic stops for a while
function dmgSetVel(v,x,z,spin){
 if(v.wk)return;   // the sea's drowned wrecks move on their own
 if(v.mode==='ai'){v.v=0;if(!(v.stopT>2))v.stopT=2.5+Math.random()*3}
 v.sx=x;v.sz=z;v.sw=(v.sw||0)+(spin||0);
 if(!v.sl){v.sl=1;v.h0x=Math.cos(v.yaw);v.h0z=-Math.sin(v.yaw);DMG.slide.push(v)}
}
function dmgPlace(v){v.mesh.position.set(v.x,Math.max(islandH(v.x,v.z),.2)+(v.mode==='ai'&&v.r?v.r.lift:0)+(v.hy||0),v.z);if(ISL.hill&&ISL.hill(v.x,v.z)&&!v.tipped&&!v.wk)hillTilt(v.mesh,v.x,v.z,v.yaw,VT[v.ti].len,0,VT[v.ti].bike);else v.mesh.rotation.y=v.yaw}
// move a VEH by (dx,dz); traffic keeps its place on its road in step
function dmgMove(v,dx,dz){v.x+=dx;v.z+=dz;if(v.mode==='ai'&&v.r&&v.h0x!=null){const d=v.dir;v.s+=d*(dx*v.h0x+dz*v.h0z);v.off+=d*(-dx*v.h0z+dz*v.h0x)}}
// two VEH overlapping by o (pushes a out of b): separate, exchange momentum, damage both by the closing speed
function dmgPair(a,b,o){
 const L=Math.hypot(o[0],o[1])||1,nx=o[0]/L,nz=o[1]/L,fb=!!b.wk,ma=DMG_M[a.ti]*(a.mode==='wreck'?1.5:1),mb=fb?1e3:DMG_M[b.ti]*(b.mode==='wreck'?1.5:1),wa=mb/(ma+mb);
 dmgVel(b);const bx=DMG.tvx,bz=DMG.tvz;dmgVel(a);const ax=DMG.tvx,az=DMG.tvz,rvn=(ax-bx)*nx+(az-bz)*nz;
 if(rvn<0){const J=-1.2*rvn/(1/ma+1/mb);dmgSetVel(a,ax+J/ma*nx,az+J/ma*nz,dmgRnd(J/ma*.3));if(!fb)dmgSetVel(b,bx-J/mb*nx,bz-J/mb*nz,dmgRnd(J/mb*.3));
  const dva=J/ma,dvb=J/mb;dmgHit(a,dmgDv(dva)*(fb?.5:1));if(!fb)dmgHit(b,dmgDv(dvb));   /* 2.11: damage by the jolt each one feels (Newton) */
  if(!fb&&dvb>=3.8&&ma>=3*mb&&dmgTippy(b))dmgTip(b,-nx,-nz,dvb,-rvn);else if(!fb&&dva>=3.8&&mb>=3*ma&&dmgTippy(a))dmgTip(a,nx,nz,dva,-rvn)}
 dmgMove(a,o[0]*wa,o[1]*wa);if(!fb)dmgMove(b,-o[0]*(1-wa),-o[1]*(1-wa));
}
// sliding vehicles: friction, spin, walls, and shoving whatever they run into
function dmgSlide(dt){
 const S=DMG.slide;
 for(let i=S.length-1;i>=0;i--){const v=S[i];
  if(VEH.indexOf(v)<0||v.wk){v.sl=0;S.splice(i,1);continue}
  const T=VT[v.ti],sp=Math.hypot(v.sx,v.sz);
  if(sp<.05&&Math.abs(v.sw)<.02&&!(v.hvy||v.hy)){v.sx=v.sz=v.sw=0;v.sl=0;S.splice(i,1);dmgPlace(v);continue}
  if(sp>0){const dec=Math.min(sp,(v.mode==='wreck'?9:6.5)*dt);v.sx-=v.sx/sp*dec;v.sz-=v.sz/sp*dec}
  v.sw*=Math.max(0,1-3*dt);dmgMove(v,v.sx*dt,v.sz*dt);v.yaw+=v.sw*dt;
  if(sp>3&&where==='island'){dmgSlideTrees(v,T,sp);if(typeof sariSlide==='function')sariSlide(v,T,sp)}   /* 2.20: crashed traffic fells trees and smashes shops too */
  const fx=Math.cos(v.yaw),fz=-Math.sin(v.yaw),q=Math.max(0,T.len/2-T.wid/2),c=ISL.circ;
  // buildings (with the details switched off: they include this very vehicle)
  ISL.circ=null;
  for(let k=-1;k<=1;k+=2){const o=pushOutB(v.x+fx*q*k,v.z+fz*q*k,T.wid/2);if(o){dmgMove(v,o[0],o[1]);const L=Math.hypot(o[0],o[1])||1,vn=(v.sx*o[0]+v.sz*o[1])/L;if(vn<0){v.sx-=1.4*vn*o[0]/L;v.sz-=1.4*vn*o[1]/L;if(-vn>3)dmgHit(v,dmgF(-vn))}}}
  ISL.circ=c;
  if(sp>.3)for(const w of VEH){if(w===v||Math.abs(w.x-v.x)>9||Math.abs(w.z-v.z)>9)continue;const W=VT[w.ti];
   for(let k=-1;k<=1;k++){const o=capsulePush(v.x+fx*q*k,v.z+fz*q*k,T.wid/2,w.x,w.z,w.yaw,W.len,W.wid);if(o){dmgPair(v,w,o);if(w.sl)dmgPlace(w);break}}}
  // the hop of a vehicle thrown by its own explosion
  if(v.hvy||v.hy){v.hvy-=14*dt;v.hy+=v.hvy*dt;if(v.hy<=0){v.hy=0;v.hvy=v.hvy<-2.5?-v.hvy*.3:0}}
  dmgPlace(v)}
}
function dmgHold(v,dt){   // called by the traffic for each AI vehicle: true = do not drive it this frame
 if(v.burnT!=null||v.hp===0)return true;
 if(v.stopT>0){v.stopT-=dt;if(v.stopT<=0&&v.sl)v.stopT=.1;if(v.stopT<=0)v.h0x=null;return true}
 return false}
// ---- the player's car: called from stepCar before the move (trees) and after the bumps (impacts, vehicles, people)
function dmgPre(dt){
 if(!DMG.ready)return;DMG.skipVeh=true;
 if(car.burnT!=null){const k=Math.max(0,1-1.4*dt);car.vx*=k;car.vz*=k}   // a burning engine dies
 if(where==='island'){dmgTrees(dt);if(typeof poleCar==='function')poleCar(dt);if(typeof sariCar==='function')sariCar(dt)}
 DMG.v0x=car.vx;DMG.v0z=car.vz}
function dmgPost(dt){
 if(!DMG.ready)return;DMG.skipVeh=false;
 const imp=Math.hypot(car.vx-DMG.v0x,car.vz-DMG.v0z)/1.3;
 if(imp>3){dmgHit(car,dmgF(imp));const fx=Math.cos(car.yaw),fz=-Math.sin(car.yaw),s=Math.sign(DMG.v0x*fx+DMG.v0z*fz)||1;
  dmgSpark(car.x+fx*car.P.len/2*s,heightAt(car.x,car.z)+.7,car.z+fz*car.P.len/2*s,Math.min(14,imp|0));if(car.driving)DMG.shake=Math.max(DMG.shake,Math.min(.45,imp*.025))}
 if(where==='island'){dmgCarVeh();dmgRun()}}
/* RIDERS: hit someone riding a tricycle, scooter, motorbike or bicycle hard and they are thrown off (a ragdoll), and the ride is
   left stopped in a cloud of smoke (smoke only, never fire) */
const RIDE_T=new Set([1,2,5,6,7,8,14,18,19]);
/* 2.17 (Kareem): when you crash, people nearby run away. A bump that scratches the paint scares a few close by; a real smash
   clears the street (and nearby traffic swerves off), at most once a second */
let accT=-9;function accScare(x,z,dmg,wall){if(t-accT<1)return;const sev=Math.min(1,dmg/40);if(dmg<(wall?6:2))return;accT=t;
 scare(x,z,12+sev*26,6+sev*16|0,7+sev*5);
if(sev>.4&&typeof TRAF!=='undefined'&&TRAF.scare)try{TRAF.scare(x,z,30+sev*25)}catch(e){}}
/* 2.15 SURV: riders who come off at low speed. After about 2.5 s on the ground they get up, angry: most come at you
   with their fists, the rest run off. A second hit while they are down still counts */
const dmgLives=c=>c<12||(c<16&&Math.random()<(16-c)/4);
const SURV=[];function survStep(dt){for(let i=SURV.length-1;i>=0;i--){const a=SURV[i],k=a.surv;if(!k||!FIGHT.actors.includes(a)){SURV.splice(i,1);continue}
  k.t+=dt;if(k.t<2.4||(a.rag&&a.rag.rest<.4&&k.t<4.5))continue;
  if(a.rag)RAG.end(a.rag);const bi=FIGHT.bodies.indexOf(a);if(bi>=0){FIGHT.bodies.splice(bi,1);const C=ISL.crowd,B=C.bodies;
   FIGHT.bodies.forEach((b,j)=>{B.C.array.set([b.x,b.y+.24,b.z],j*3);B.Y.array.set([b.bodyYaw||0,2*C.V+b.look],j*2)});B.C.needsUpdate=B.Y.needsUpdate=true;B.geo.instanceCount=FIGHT.bodies.length;RAG.sync()}
  const k2=k;a.surv=null;a.dry=0;a.hp=65;a.y=gy(a.x,a.z);a.provT=t;a.stun=.4;SURV.splice(i,1);
  if(k.soft){a.st='flee';a.t=3+Math.random()*2;a.soft=1;try{toast(['"Watch where you\'re going!"','"Hoy! Careful!"','"Aray ko! Slow down!"'][Math.random()*3|0],1.4)}catch(e){}}   /* a gentle knock: up, a shout, and off they go */
  else if(Math.random()<.6){a.st='fight';a.t=20;a.cool=.5;try{toast((k.foot?['"Hoy! You crazy?!"','"I was walking here!"','"Come here, you!"','"Are you blind?!"']:['"Hoy! You crazy?!"','"You knocked me off my bike!"','"Come here, you!"','"My scooter! You\'re dead!"'])[Math.random()*4|0],1.6)}catch(e){}}
  else{a.st='flee';a.t=10+Math.random()*5}}}
function dmgEject(v,ax,az,sp,cl){try{const T=VT[v.ti],g=gy(v.x,v.z),a={x:v.x+ax*(T.wid/2+.4),z:v.z+az*(T.wid/2+.4),y:g,dx:ax,dz:az,hp:100,st:'calm',look:Math.abs(v.drv|0)%LOOKS.length,src:null,ph:-1,spd:0,stun:0,t:4,wa:Math.random()*6.28,cool:.5,run:4.6+Math.random()*1.6,hp0:35,brave:false};   /* 2.18: the full set a crowd person has (run speed, wander, cooldown), or they glitch when they run */
   /* 2.15/2.17 (Kareem): a light knock is not fatal. Judged on how fast you hit them (closing speed): under about 27 mph (12 m/s) they
      live; 12-16 m/s, a coin toss; faster, dead. A gentle one (under 6 m/s) just gets up, dusts off and walks away */
   const c=cl!=null?cl:sp,surv=dmgLives(c);
   if(surv)a.surv={t:0,soft:c<6};FIGHT.actors.push(a);knockDown(a,ax,az);RAG.start(a,ax*sp,az*sp,sp,surv?2.4:3.8);if(surv){SURV.push(a);scare(a.x,a.z,22,12,8)}else{CRIME.emit('hit',a,DMG.W);DMG.stats.runKill++;scare(a.x,a.z,20,10,8)}
  const nv=addVeh(v.ti,v.ci,v.x,v.z,v.yaw,'parked');if(nv){nv.hp=surv?Math.max(v.hp||0,dmgMax(nv)*(a.surv&&a.surv.soft?.9:.7)):Math.max(v.hp||0,dmgMax(nv)*.3);if(nv.hp<dmgMax(nv)*.5)nv.smk=14;   /* 2.17: a light knock leaves the bike in one piece, no smoke */nv.noFire=1;ABAND.push(nv);if(T.wid<=.7){nv.tipped=1;nv.hy=T.wid*.35;nv.mesh.rotation.x=(Math.random()<.5?1:-1)*1.45;dmgPlace(nv);dmgSetVel(nv,ax*sp*.3,az*sp*.3,dmgRnd(1))}}   /* 2.12 (bug #35): a bike or scooter is left lying on its side, apart from its rider */   /* 2.11: only smokes if the hit really hurt it */removeVeh(v)}catch(e){console.warn('eject',e)}}
/* 2.35 (bug #50): the ride bounces off what it hits: thrown back along the line of the blow (further the harder you hit, less off
   something light), swung round if it was caught on a corner, a hop, and a moment with no drive before you can push on again.
   cl: closing speed, ov: how fast the other one is now moving along the normal, arm: how far from the middle the blow landed */
function dmgBounce(cl,nx,nz,w,ov,arm){const want=Math.min(7.5,1.1+cl*.42)*w,have=car.vx*nx+car.vz*nz-ov;if(want>have){car.vx+=(want-have)*nx;car.vz+=(want-have)*nz}
 car.bnc=Math.max(car.bnc||0,Math.min(.6,.2+cl*.03)*w);car.grip=Math.min(car.grip||14,3);car.vy+=Math.min(1.6,cl*.14)*w;
 car.swv=Math.max(-2,Math.min(2,(car.swv||0)+Math.max(-1.7,Math.min(1.7,arm*want*.32))));DMG.bounce={cl,want,t}}
function dmgCarVeh(){
 const P=car.P,fx=Math.cos(car.yaw),fz=-Math.sin(car.yaw),q=Math.max(0,P.len/2-P.wid/2),rc=P.wid/2,m1=DMG_M[car.type],ej=[];
 for(const v of VEH){const T=VT[v.ti],R=P.len/2+T.len/2+1;if(Math.abs(v.x-car.x)>R||Math.abs(v.z-car.z)>R)continue;
  let bo=null,bd=0,bk=0;
  for(let k=-1;k<=1;k++){const o=capsulePush(car.x+fx*q*k,car.z+fz*q*k,rc,v.x,v.z,v.yaw,T.len,T.wid);if(o){const d=o[0]*o[0]+o[1]*o[1];if(d>bd){bd=d;bo=o;bk=k}}}
  if(!bo)continue;
  const L=Math.sqrt(bd)||1,nx=bo[0]/L,nz=bo[1]/L,fixed=!!v.wk,m2=fixed?1e3:DMG_M[v.ti]*(v.mode==='wreck'?1.5:1);
  dmgVel(v);const ox=DMG.tvx,oz=DMG.tvz,rvn=(car.vx-ox)*nx+(car.vz-oz)*nz;let wa=m2/(m1+m2);
  if(rvn<0){if(PEACE&&-rvn>5.5&&car.driving)STORY.crash(v.x,v.z);   /* Level 1: a gentle bump at a junction is not a crash */const J=-1.2*rvn/(1/m1+1/m2);car.vx+=J/m1*nx;car.vz+=J/m1*nz;
   if(!fixed){const cx=car.x+fx*q*bk-nx*rc-v.x,cz=car.z+fz*q*bk-nz*rc-v.z,I=m2*(T.len*T.len+T.wid*T.wid)/12;
    dmgSetVel(v,ox-J/m2*nx,oz-J/m2*nz,Math.max(-3,Math.min(3,(cz*(-J*nx)-cx*(-J*nz))/I*.6)))}
   if(car.driving&&-rvn>1.2)dmgBounce(-rvn,nx,nz,Math.min(1,m2/m1*1.4),fixed?0:ox*nx+oz*nz-J/m2,q*bk*(fz*nx-fx*nz));
   const dv1=J/m1,dv2=J/m2;   /* 2.11: Newton: the same impulse J on both, each jolted by Δv = J/m */
   if(!fixed&&dv2>=3.8&&m1>=3*m2&&dmgTippy(v)&&v!==car)ej.push([v,-nx,-nz,dv2,1,-rvn]);
   else if(!fixed&&(dv2>6||VT[v.ti].wid<=.7&&dv2>2.2)&&v.mode==='ai'&&v.drv!=null&&RIDE_T.has(v.ti)&&v!==car)ej.push([v,-nx,-nz,Math.min(14,dv2*1.3),0,-rvn]);
   const f1=dmgDv(dv1)*(fixed?.5:1),f2=fixed?0:dmgDv(dv2);if(f1>0||f2>0){dmgHit(car,f1);if(!fixed)dmgHit(v,f2);if(car.driving)accScare(car.x,car.z,Math.max(f1,f2),fixed);
    dmgSpark(car.x-nx*rc+fx*q*bk,heightAt(car.x,car.z)+.7,car.z-nz*rc+fz*q*bk,Math.min(16,(-rvn)|0));if(car.driving)DMG.shake=Math.max(DMG.shake,Math.min(.5,-rvn*.03))}}
  else if(fixed||v.mode==='ai'&&!v.sl)wa=1;
  car.x+=bo[0]*wa;car.z+=bo[1]*wa;if(wa<1){dmgMove(v,-bo[0]*(1-wa),-bo[1]*(1-wa));dmgPlace(v)}}
 for(const e of ej)if(VEH.indexOf(e[0])>=0){if(e[4])dmgTip(e[0],e[1],e[2],e[3],e[5]);else dmgEject(e[0],e[1],e[2],e[3],e[5])}
}
// ---- people and dogs in the way
function dmgRun(){
 const sp=Math.hypot(car.vx,car.vz);if(sp<1||!ISL.crowd)return;
 const P=car.P,ux=car.vx/sp,uz=car.vz/sp,R=P.len/2+1.2;
 for(let i=FIGHT.actors.length-1;i>=0;i--){const a=FIGHT.actors[i];if(!a||a.st==='down'||Math.abs(a.x-car.x)>R||Math.abs(a.z-car.z)>R)continue;
  const o=capsulePush(a.x,a.z,.35,car.x,car.z,car.yaw,P.len,P.wid);if(o)dmgRunOne(a,o,sp,ux,uz)}
 const L=crowdNear(car.x,car.z,R);
 for(const c of L){const o=capsulePush(c.x,c.z,.3,car.x,car.z,car.yaw,P.len,P.wid);if(!o)continue;const a=promote(c);if(a)dmgRunOne(a,o,sp,ux,uz)}
 /* 2.18 (Kareem): the jetty crowd can be run over too: whoever the vehicle touches steps out of the jetty show as an ordinary person, then is hit like anyone else */
 try{const J=typeof SB!=='undefined'&&SB.jetty;if(J&&J.people)J.people.forEach((Q,k)=>{if(Q.st==='hide'||Q.st==='gone'||!Q.R.mesh.visible||Math.abs(Q.x-car.x)>R||Math.abs(Q.z-car.z)>R)return;
   const o=capsulePush(Q.x,Q.z,.3,car.x,car.z,car.yaw,P.len,P.wid);if(!o)return;const hd=Q.hd||0;
   const a={x:Q.x,z:Q.z,y:gy(Q.x,Q.z),dx:Math.sin(hd),dz:Math.cos(hd),hp:100,st:'calm',look:k%LOOKS.length,src:null,ph:-1,spd:0,stun:0,t:4,wa:Math.random()*6.28,cool:.5,run:4.6+Math.random()*1.6,hp0:35,brave:false};   /* 2.18: the full set a crowd person has (run speed, wander, cooldown), or they glitch when they run */
   Q.st='hide';Q.flee=0;Q.R.mesh.visible=false;if(Q.kind!=='arr'){Q.st='gone';Q.t0=J.t+60}FIGHT.actors.push(a);dmgRunOne(a,o,sp,ux,uz)})}catch(e){console.warn('jetty run',e)}
 if(typeof DOG!=='undefined'&&DOG.ready)for(const d of DOG.list){if(!d.on||d.far||d.dead||Math.abs(d.x-car.x)>R||Math.abs(d.z-car.z)>R)continue;if(!dogCar(d.x,d.z,.15))continue;
  if(sp>4)dmgDogDown(d,ux,uz,sp<HARD);else if(d.st!=='flee'){d.st='flee';d.thx=car.x;d.thz=car.z;d.t=2+Math.random()*2;d.fs=7;d.fo=0;d.melee=false;d.buddy=null}}
}
function dmgRunOne(a,o,sp,ux,uz){
 if(sp>4){const th=Math.min(2.5,sp*.12),nx=a.x+ux*th+o[0],nz=a.z+uz*th+o[1];if(!blocked(nx,nz)){a.x=nx;a.z=nz}
  /* 2.28 (Kareem: not every crash is bloody, only serious ones): below about 25 mph they are bowled over, no blood, and get up again */
  const lite=sp<HARD;if(lite&&!a.cop)a.surv={t:0,soft:sp<8,foot:1};a.dry=lite?1:0;
  if(!lite)spray(a.x,a.y+1,a.z,ux,uz,Math.min(30,8+sp*1.3|0),1+sp*.1);if(!a.surv)CRIME.emit('hit',a,DMG.W);knockDown(a,ux,uz);RAG.start(a,ux*sp,uz*sp,sp,a.surv?1.6:0);if(a.surv)SURV.push(a);DMG.stats.runKill++;
  if(car.driving)crime(a.cop?'copmurder':sp>11?'murder':'hitrun',a.x,a.z,{victim:a});
  scare(a.x,a.z,24,10,9);car.vx*=.95;car.vz*=.95}
 else{a.x+=o[0];a.z+=o[1];DMG.stats.runShove++;if(a.st==='calm'){a.st='flee';a.t=6+Math.random()*4}}
}
//@@ 1010 dmgRay, dmgShot, dmgBoom, dmgBlast, dmgWreck, dmgExplode
// ---- pistol rounds: the first vehicle along the shot takes it (returns the hit point, or null)
function dmgRay(cx,cz,yaw,len,wid,px,pz,hx,hz,lim){
 const s0=(cx-px)*hx+(cz-pz)*hz,R=len/2+.5;if(s0<-R||s0-R>lim)return -1;
 const ox=cx-px-hx*s0,oz=cz-pz-hz*s0;if(ox*ox+oz*oz>R*R)return -1;
 for(let s=Math.max(.3,s0-R);s<=Math.min(lim,s0+R);s+=.2)if(capsulePush(px+hx*s,pz+hz*s,.02,cx,cz,yaw,len,wid))return s;
 return -1}
function dmgShot(px,pz,hx,hz,maxD){
 if(!DMG.ready)return null;let best=maxD,bv=null;
 for(const v of VEH){if(v.wk)continue;const T=VT[v.ti],s=dmgRay(v.x,v.z,v.yaw,T.len,T.wid,px,pz,hx,hz,best);if(s>=0){best=s;bv=v}}
 if(car.spawned&&!car.driving){const s=dmgRay(car.x,car.z,car.yaw,car.P.len,car.P.wid,px,pz,hx,hz,best);if(s>=0){best=s;bv=car}}
 if(!bv)return null;const x=px+hx*best,z=pz+hz*best;DMG.hitP[0]=x;DMG.hitP[1]=z;
 dmgHit(bv,8+Math.random()*4);dmgSpark(x,gy(x,z)+.9,z,7);
 if(bv!==car&&bv.mode==='ai'&&bv.drv!=null&&VT[bv.ti].wid<1.45&&bv.hp>0&&bv.burnT==null){const T=VT[bv.ti],M=personModel(regLook(bv.drv)),side=T.seat[2]>0?1:-1;
  let rx=Math.sin(bv.yaw)*side,rz=Math.cos(bv.yaw)*side;if(rx*hx+rz*hz<0){rx=-rx;rz=-rz}   // jump off on the side away from the gun
  M.g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(M.g);PEDS.push({M,x:bv.x+rx*(T.wid/2+.3),z:bv.z+rz*(T.wid/2+.3),hx:hx*.6+rx*.8,hz:hz*.6+rz*.8,t:0});
  const nv=addVeh(bv.ti,bv.ci,bv.x,bv.z,bv.yaw,'parked');nv.hp=bv.hp;ABAND.push(nv);removeVeh(bv);scare(x,z,20,12,8)}
 return DMG.hitP}
// ---- explosions
function dmgBoom(x,z,src){PRAG.bx=x;PRAG.bz=z;PRAG.bt=performance.now();
 const y=gy(x,z);DMG.stats.boom++;
 for(let i=0;i<16;i++){const a=Math.random()*6.28,s=1+Math.random()*4;dmgFx(x+dmgRnd(1.5),y+.8+Math.random()*1.2,z+dmgRnd(1.5),Math.cos(a)*s,1.5+Math.random()*3,Math.sin(a)*s,.6+Math.random()*.5,.8,2.6+Math.random()*1.4,1,.95,.6,.55,.12,.05,-1.5)}
 for(let i=0;i<22;i++){const a=Math.random()*6.28,s=2+Math.random()*3;dmgFx(x+dmgRnd(2),y+1+Math.random(),z+dmgRnd(2),Math.cos(a)*s,2+Math.random()*3,Math.sin(a)*s,2.5+Math.random()*1.5,.8,2.4+Math.random(),.08,.07,.07,.3,.28,.27,-1)}
 for(let i=0;i<24;i++){const a=Math.random()*6.28,s=4+Math.random()*9;dmgFx(x,y+1,z,Math.cos(a)*s,4+Math.random()*8,Math.sin(a)*s,2.5+Math.random(),.12+Math.random()*.16,.1,.14,.12,.11,.08,.07,.07,1)}
 dmgSpark(x,y+1,z,18);
 {const i=DMG.scN++%24;DMG._p.set(x,y+.04,z);DMG._q.setFromAxisAngle(_up,Math.random()*6.28);DMG._s.set(3.2,1,2.6);DMG.sc.setMatrixAt(i,DMG._m.compose(DMG._p,DMG._q,DMG._s));DMG.sc.count=Math.min(24,Math.max(DMG.sc.count,i+1));DMG.sc.instanceMatrix.needsUpdate=true}
 const fd=Math.hypot(focus.x-x,focus.z-z);DMG.flash=Math.max(DMG.flash,.85*Math.max(0,1-fd/90));DMG.shake=Math.max(DMG.shake,1.3*Math.max(0,1-fd/70));
 FIGHT.noise={x,z,r:70,t};
 // people: knocked down and killed close in, everyone else runs
 if(ISL.crowd&&where==='island'){
  for(const c of crowdNear(x,z,8)){const a=promote(c);if(a)dmgBlast(a,x,z)}
  for(let i=FIGHT.actors.length-1;i>=0;i--){const a=FIGHT.actors[i];if(a&&a.st!=='down'&&Math.hypot(a.x-x,a.z-z)<8)dmgBlast(a,x,z)}
  scare(x,z,45,30,12)}
 if(typeof DOG!=='undefined'&&DOG.ready)for(const d of DOG.list){if(!d.on||d.dead)continue;const dd=Math.hypot(d.x-x,d.z-z);if(dd<7)dmgDogDown(d,(d.x-x)/(dd||1),(d.z-z)/(dd||1));else if(dd<45){d.st='flee';d.thx=x;d.thz=z;d.t=4+Math.random()*3;d.fs=7.5;d.fo=dmgRnd(.8);d.melee=false;d.buddy=null}}
 // the player on foot
 if(player.visible&&!car.driving&&(!MODE||MODE.name==='horse'||MODE.name==='skate')){const p=MODE&&MODE.focus?MODE.focus:player.position,d=Math.hypot(p.x-x,p.z-z),ux=(p.x-x)/(d||1),uz=(p.z-z)/(d||1);
  if(d<2.8){if(!die('blast'))hurtPlayer(500,ux,uz,'blast')}else if(d<8)hurtPlayer((8-d)*7,ux,uz,'blast')}   /* Beta 1.52: deadly only right beside the car (was 4.5 m, and hurt out to 11 m) */
 // other vehicles: damaged and thrown (chain reactions), the player's included
 for(let i=VEH.length-1;i>=0;i--){const v=VEH[i];if(v===src||v.wk)continue;const d=Math.hypot(v.x-x,v.z-z);if(d>11)continue;const k=1-d/11,ux=(v.x-x)/(d||1),uz=(v.z-z)/(d||1),s=8*k/Math.sqrt(DMG_M[v.ti]);
  if(v.mode!=='wreck')dmgHit(v,280*k,1.2+Math.random()*2.2);dmgVel(v);dmgSetVel(v,DMG.tvx+ux*s,DMG.tvz+uz*s,dmgRnd(2*k))}
 if(car.spawned&&src!==car){const d=Math.hypot(car.x-x,car.z-z);if(d<11){const k=1-d/11,s=8*k/Math.sqrt(DMG_M[car.type]);dmgHit(car,280*k,1.2+Math.random()*2.2);car.vx+=(car.x-x)/(d||1)*s;car.vz+=(car.z-z)/(d||1)*s;car.vy+=3*k}}
 crime('explosion',x,z);DMG.emit('boom',x,z,src);
}
function dmgBlast(a,x,z){const d=Math.hypot(a.x-x,a.z-z)||1,ux=(a.x-x)/d,uz=(a.z-z)/d,th=Math.max(0,(8-d)*.35),nx=a.x+ux*th,nz=a.z+uz*th;if(!blocked(nx,nz)){a.x=nx;a.z=nz}
 spray(a.x,a.y+1,a.z,ux,uz,14,2);CRIME.emit('hit',a,DMG.W);knockDown(a,ux,uz);RAG.start(a,ux*Math.max(3,(8-d)*2.2),uz*Math.max(3,(8-d)*2.2),Math.max(3,(8-d)*2),5)}
// burnt out: the vehicle becomes (or leaves) a charred wreck
function dmgWreck(v){v.mode='wreck';v.burnt=1;v.hp=0;v.burnT=null;v.stopT=0;v.mesh.material=DMG.wreckMat;v.smoke=24;v.hy=.01;v.hvy=4+Math.random()*2;
 v.mesh.rotation.x=dmgRnd(.14);v.mesh.rotation.z=dmgRnd(.1);v.wT=performance.now();DMG.wrecks.push(v);DMG.stats.wrecks++;dmgSetVel(v,v.sx||0,v.sz||0,dmgRnd(1.5));DMG.emit('wreck',v)}
function dmgExplode(o){
 if(o===car){const inside=car.driving,x=car.x,z=car.z;if(inside)exitCar();
  const w=addVeh(car.type,car.ci,x,z,car.yaw,'wreck');w.sx=car.vx*.5;w.sz=car.vz*.5;car.spawned=false;car.root.visible=false;car.vx=car.vz=0;car.hp=null;car.burnT=null;
  dmgWreck(w);dmgBoom(x,z,w);if(inside&&!die('blast'))hurtPlayer(500,0,0,'blast');return}
 const i=TRAF.list.indexOf(o);if(i>=0)TRAF.list.splice(i,1);
 dmgWreck(o);dmgBoom(o.x,o.z,o)}
//@@ 1030 dmgStep, dmgShake
function dmgStep(dt){
 if(!DMG.ready)return;DMG.skipVeh=false;
 // the player's vehicle
 if(car.spawned&&car.hp!=null){dmgEmit(car,dt,car.x,car.z,car.yaw,car.P.len,heightAt(car.x,car.z),car.P.bike);
  if(car.burnT!=null){dmgSpread(car,dt);if(car.driving&&(DMG.warnT-=dt)<=0){DMG.warnT=1;toast("Get out! It's going to blow",1.1)}if((car.burnT-=dt)<=0)dmgExplode(car)}}
 // the others
 for(let i=VEH.length-1;i>=0;i--){const v=VEH[i];if(!v||v.hp==null||v.mode==='wreck')continue;const T=VT[v.ti];
  dmgEmit(v,dt,v.x,v.z,v.yaw,T.len,v.mesh.position.y,T.bike);if(v.noFire&&v.burnT!=null)v.burnT=null;
  if(v.smk>0){v.smk-=dt;if(Math.abs(v.x-focus.x)<160&&Math.abs(v.z-focus.z)<160){v.es=(v.es||0)+dt*(v.smk>8?8:3);while(v.es>=1){v.es-=1;dmgSmoke(v.x+dmgRnd(T.len*.4),v.mesh.position.y+.7,v.z+dmgRnd(T.len*.4),v.smk>8,.9)}}}
  if(v.burnT!=null){dmgSpread(v,dt);if((v.burnT-=dt)<=0)dmgExplode(v)}}
 // wrecks smoulder; the oldest go once there are too many (and they are out of the way)
 for(let i=DMG.wrecks.length-1;i>=0;i--){const v=DMG.wrecks[i];if(VEH.indexOf(v)<0){DMG.wrecks.splice(i,1);continue}
  if(v.smoke>0){v.smoke-=dt;if(Math.abs(v.x-focus.x)<200&&Math.abs(v.z-focus.z)<200){const T=VT[v.ti];v.es=(v.es||0)+dt*(v.smoke>18?10:3);
   while(v.es>=1){v.es-=1;dmgSmoke(v.x+dmgRnd(T.len*.5),v.mesh.position.y+1,v.z+dmgRnd(T.len*.5),true,1.2)}
   if(v.smoke>18)dmgSpread(v,dt);
   if(v.smoke>19){if(typeof bfxTongues==='function')bfxTongues(v._fs||(v._fs=1+Math.random()*50),v.x,v.mesh.position.y+.35,v.z,T.len*.32,2,2.2,1);v.ef=(v.ef||0)+dt*5;while(v.ef>=1){v.ef-=1;dmgFire(v.x+dmgRnd(T.len*.6),v.mesh.position.y+.6,v.z+dmgRnd(T.wid*.6),1.3)}}}}}
 if(DMG.wrecks.length>12){for(let i=0;i<DMG.wrecks.length-12;i++){const v=DMG.wrecks[i];if(Math.hypot(v.x-focus.x,v.z-focus.z)>90||DMG.wrecks.length>20){DMG.wrecks.splice(i,1);i--;v.mesh.material=vehMat;v.mesh.rotation.set(0,0,0);if(VEH.indexOf(v)>=0)removeVeh(v)}}}
 dmgSlide(dt);dmgFalls(dt);dmgParts(dt);
 DMG.shake=Math.max(0,DMG.shake-dt*1.8);DMG.flash=Math.max(0,DMG.flash-dt*2.2);
 const fo=Math.round(DMG.flash*50)/50;if(fo!==DMG.flShown){DMG.flShown=fo;DMG.fl.style.opacity=fo}
 // HUD bar while driving
 const show=car.driving&&car.spawned,pc=show?Math.round(dmgHP(car)/dmgMax(car)*100)+(car.burnT!=null?1000:0):-1;
 if(pc!==DMG.barShown){DMG.barShown=pc;DMG.bar.hidden=!show;if(show){const p=pc%1000;DMG.barS.style.width=Math.max(2,p)+'%';DMG.barS.style.background=p>50?'#3fbf5a':p>25?'#f2c230':'#e8372c';DMG.bar.classList.toggle('burn',pc>=1000)}}
}
function dmgShake(c){if(DMG.shake>.002){const s=DMG.shake;c.position.x+=dmgRnd(s);c.position.y+=dmgRnd(s*.6);c.position.z+=dmgRnd(s)}}
