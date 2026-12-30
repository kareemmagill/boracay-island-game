// Officers on foot: patrols, chases, arrests, what they can see and hear, and the beach police posts.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0830 POLICE

// ---------- police: foot patrols, patrol cars, pursuit, arrests and shootouts; robbery; owners who want their car back ----------
// Officers are FIGHT.actors with cop:true, so fists, knives, bullets and anything that calls hitActor/knockDown reach them,
// but stepFight leaves them alone: this module moves them and draws them (one instanced billboard mesh, a uniform sheet baked
// like the crowd's). Police vehicles are VEH entries with mode 'police' (traffic and collisions see them; stepVehicles does
// not drive them; v.pol holds their state). If anything sets such a vehicle's mode to 'wreck' the crew bails out and the
// police stop driving it (the wreck stays in VEH for whoever made it).
// Hooks for other modules: POLICE.cops (live officers), POLICE.cars (their vehicles), CRIME events this module emits:
//  'policeshot' (x,z,hit,inCar) for every police bullet at the player, 'policeram' (v,impact m/s) when a police car rams the
//  player's car. A 'crime' report whose {victim} is an officer is turned into copassault / copmurder here, so a run-over
//  module only has to report 'hitrun' (or call hitActor/knockDown) as it does for anyone else.
// Robbery (USES/HINTS): pickpocket a sunbather or a walker from behind (hold E), hold up someone with a knife or pistol out
// (E), empty a till behind a beach bar, in a beachfront restaurant or at a D'Mall shop counter (hold E), and cash dropped by
// anyone knocked down (walk over it). Carjacked drivers chase their car on foot and pull the player out if he stops.
const POLICE={cops:[],cars:[],owners:[],ownCars:[],corpses:[],cash:[],trail:[],tills:[],beats:[],sunRobbed:new Set(),sun:null,sunRobs:0,sunCalls:[],disc:[],fleetN:8,cfg:{foot:55,cars:8},   /* 1.52: fewer officers on the beat and fewer patrol cars (were 90 and 14) */
 robbed:new Map(),act:null,cand:null,
 arrestT:0,pullT:0,hostileT:0,seenC:false,seenT:0,manT:0,patT:0,dispF:0,dispC:0,pv:0,px:null,pz:null,barNext:null,heliShot:2,
 ready:false,shots:0,hits:0,busts:0,
 // D'Mall posts from Street View markers: the homes (and starting points) of the D'Mall beats
 posts:[{x:-500.56,z:1110.41,kind:'police',vest:false},{x:-395.56,z:1031.68,kind:'police',vest:false},{x:-388.96,z:1035.28,kind:'police',vest:true},{x:-389.7,z:1035.72,kind:'police',vest:true},
  {x:-470.78,z:1092.93,kind:'security',vest:false},{x:-471.72,z:1093.56,kind:'security',vest:false},{x:-408.6,z:1024.78,kind:'security',vest:false}]};   // fixed foot posts at D'Mall (Street View)
//@@ 0850 polInB, polLos, polFree, _pfr, _ppm, _psp, polView, polArmed, POL_NOLINE
// a point inside a building? (the outlines only: walls block the view, props and vehicles do not)
function polInB(x,z){const L=ISL.grid&&ISL.grid.get(Math.floor(x/32)*100000+Math.floor(z/32));if(!L)return false;
 for(const i of L){const Bq=ISL.bl[i];if(x<Bq.x0||x>Bq.x1||z<Bq.z0||z>Bq.z1)continue;const p=Bq.p,n=p.length/2;let ins=false;
  for(let k=0,j=n-1;k<n;j=k++){const xi=p[2*k],zi=p[2*k+1],xj=p[2*j],zj=p[2*j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)ins=!ins}if(ins)return true}return false}
function polLos(ax,az,bx,bz,w){const dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz);if(d<2)return true;const n=Math.ceil(d/2.2),ux=-dz/d*(w||0),uz=dx/d*(w||0);
 for(let i=1;i<n;i++){const f=i/n,x=ax+dx*f,z=az+dz*f;if(polInB(x,z)||w&&(polInB(x+ux,z+uz)||polInB(x-ux,z-uz)))return false}return true}
// is a spot clear for police vehicle v (v itself does not count)? buildings, props, other vehicles, the sea and the map edge
function polFree(v,x,z,r){const ox=v.x;v.x=1e7;const o=pushOutB(x,z,r);v.x=ox;return !o&&islandElev(x,z)>.25&&Math.abs(x)<ISL.SX/2-60&&Math.abs(z)<ISL.SY/2-60}
const _pfr=new THREE.Frustum(),_ppm=new THREE.Matrix4(),_psp=new THREE.Sphere();
function polView(x,z,r){const c=curCam();_ppm.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);_pfr.setFromProjectionMatrix(_ppm);_psp.center.set(x,Math.max(islandH(x,z),.2)+1,z);_psp.radius=r||2;return _pfr.intersectsSphere(_psp)}
const polArmed=()=>FIGHT.w>=2,POL_NOLINE=[0,-1000,0,0,-1000,0];
//@@ 0870 initPolice, polBlip, polUnblip, addCop, dropCop, copRevive, killCop, copCorpse, polDropCash, …
function initPolice(D){
 const S=POLICE;
 // --- the uniform sheet: 6 walk frames, aim, grab, reel, stand; PEOPLE_DIRS directions, the crowd's camera and cell size
 const ND=PEOPLE_DIRS,WH=2.3,WW=WH*40/60,E=.42,sc=lightScene(),cam=new THREE.OrthographicCamera(-WW/2,WW/2,WH*.58,-WH*.42,.1,20);
 cam.position.set(0,Math.sin(E)*8+WH*.42,Math.cos(E)*8);cam.lookAt(0,WH*.42,0);
 const VR=[0,1,2].map(k=>{const A=copModel(false,k),G=copModel(k!==2,k),ra=rigModel(A.g),rg=rigModel(G.g);sc.add(ra.mesh,rg.mesh);return{A,G,ra,rg}});
 const sheet=bakeCells(36,ND,40,60,(c0,row)=>{const k=Math.floor(c0/12),col=c0%12,gun=col===6,{A,G,ra,rg}=VR[k],P=gun?G:A,r=gun?rg:ra;VR.forEach((q,i)=>{q.ra.mesh.visible=i===k&&!gun;q.rg.mesh.visible=i===k&&gun});
  for(const l of [...P.legs,...P.arms])l.rotation.set(0,0,0);P.body.rotation.set(0,0,0);P.body.position.set(0,0,0);P.g.rotation.y=row*Math.PI*2/ND;
  if(col<6){const ph=(col+.5)/6*Math.PI*2;P.legs[0].rotation.x=Math.sin(ph)*.5;P.legs[1].rotation.x=-P.legs[0].rotation.x;P.arms[0].rotation.x=-Math.sin(ph)*.45;P.arms[1].rotation.x=-P.arms[0].rotation.x;P.body.position.y=Math.abs(Math.cos(ph))*.04}
  else if(col===6){P.arms[0].rotation.set(-1.5,0,.12);P.arms[1].rotation.set(-1.35,0,-.42);P.legs[0].rotation.x=-.18;P.legs[1].rotation.x=.18}
  else if(col===7){P.arms[0].rotation.set(-1.15,0,.25);P.arms[1].rotation.set(-1.15,0,-.25);P.body.rotation.x=.14;P.legs[0].rotation.x=-.32;P.legs[1].rotation.x=.22}
  else if(col===8){P.body.rotation.x=-.32;P.arms[0].rotation.set(-.5,0,-.6);P.arms[1].rotation.set(-.4,0,.6);P.legs[0].rotation.x=.2;P.legs[1].rotation.x=-.15}
  else if(col===10){P.arms[0].rotation.set(-1.25,0,.42);P.arms[1].rotation.set(-1.25,0,-.42);P.body.rotation.x=.08;P.legs[0].rotation.x=-.25;P.legs[1].rotation.x=.25}
  else if(col===11){P.arms[0].rotation.set(-1.62,0,.04);P.arms[1].rotation.set(-1.2,0,-.45);P.body.rotation.y=-.42;P.body.position.z=.13;P.legs[0].rotation.x=-.47;P.legs[1].rotation.x=.25}
  r.pose();return [sc,cam]});
 disposeScene(sc);
 S.mesh=peopleMesh(sheet.tex,Array.from({length:24},()=>[[0,-1000,0],[0,0,1],[0,0,0,0]]),{uCols:36,uRows:ND,uFrames:12,uStride:0,uFps:0,uW:WW,uH:WH},{ACTOR:1,POSE:1},true);
 S.mesh.geometry.instanceCount=0;for(const k of ['iA','iB','iP'])S.mesh.geometry.attributes[k].setUsage(THREE.DynamicDrawUsage);
 {const nh=COP3D.U;S.mesh.material.uniforms.uNear=nh;if(S.mesh.customDepthMaterial)S.mesh.customDepthMaterial.uniforms=Object.assign({},S.mesh.customDepthMaterial.uniforms,{uNear:nh});S.mesh.castShadow=true}   /* near the player the officers are drawn in 3D by COP3D, and their sprites fade out there */try{COP3D.init()}catch(e){console.warn('cop3d',e);COP3D.on=false}
 // --- tracers for police bullets
 const tg=new THREE.BufferGeometry();S.trA=new Float32Array(16*6);tg.setAttribute('position',new THREE.BufferAttribute(S.trA,3));
 for(let i=0;i<16;i++)S.trA.set(POL_NOLINE,i*6);tg.setDrawRange(0,32);S.trL=new THREE.LineSegments(tg,new THREE.LineBasicMaterial({color:'#ffe58a'}));S.trL.frustumCulled=false;scene.add(S.trL);S.trT=new Float32Array(16);
 // --- cash on the ground: a little stack of green notes, spinning
 S.cashM=new THREE.InstancedMesh(kit([[B(.38,.07,.2),'#3fae5a',[0,.04,0]],[B(.13,.075,.21),'#f4efe4',[0,.04,0]],[B(.36,.07,.19),'#57c46d',[.04,.11,.02],[0,.4,0]]]),kitMat,32);
 S.cashM.count=0;S.cashM.frustumCulled=false;S.cashM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(S.cashM);
 // --- foot patrol beats round the island, and the patrol cars and motorbikes on the main roads
 if(D&&D.roads)polBuildBeats(D);
 POLICE.fleetN=POLICE.cfg.cars;polInitFleet();polHeliInit();
 // --- tills: beach bars (behind the counter), beachfront restaurants (at the front wall), D'Mall shops (at the counter)
 const reg=[];
 for(const [x,base,z,nx,nz,tx,tz,style] of ISL.tillQ||[]){const o=style===2?1.6:.9,sx=x+nx*o,sz=z+nz*o;if(blocked(sx,sz))continue;
  S.tills.push({x:sx,z:sz,y:base,kind:style===2?'bar':'restaurant',nx,nz});if(style===2)reg.push([x+nx*3.25+tx*1.6,base+1.42,z+nz*3.25+tz*1.6,Math.atan2(-nz,nx)])}
 if(typeof DMX!=='undefined')for(const s of DMX.shops){const nx=s[11],nz=s[12],sx=s[0]+nx*.85,sz=s[1]+nz*.85;if(blocked(sx,sz))continue;S.tills.push({x:sx,z:sz,y:Math.max(islandH(sx,sz),.3),kind:'shop',nx,nz,name:s[9]||''})}
 if(reg.length)place(kit([[B(.34,.2,.3),'#2a2830',[0,.1,0]],[B(.3,.1,.18),'#d9d6de',[-.02,.25,0],[0,0,.3]],[B(.06,.05,.2),'#7dff8a',[.12,.21,0]]]),reg);
 USES.push(polUse);HINTS.push(polHint);
 
 CRIME.copNear=polNear;CRIME.copSees=polSees;
 CRIME.on('hit',polOnHit);CRIME.on('crime',polOnCrime);CRIME.on('heat',polOnHeat);CRIME.on('respawn',polOnRespawn);CRIME.on('busted',()=>{S.arrestT=S.pullT=S.tackleT=0;S.act=null;S.violent=false;S.shotAt=false;S.warnAt=0});
 CRIME.on('crime',k=>{if(!(k==='pickpocket'||k==='theft'||(k==='robbery'||k==='assault'||k==='copassault')&&FIGHT.w===0))S.violent=true});
 S.ready=true;ISL.counts.police={beats:S.beats.length,officers:S.beats.reduce((a,b)=>a+b.n,0),fleet:S.cars.length,tills:S.tills.length,bars:reg.length};
}
// ---- officers
// every officer, beat and police vehicle is on the map; 'police' (flashing, alerts the radar) only while responding or close by
function polBlip(o){const b={get x(){return o.x},get z(){return o.z},get kind(){const r=o.pol?o.pol.st==='chase'||o.pol.st==='parked':o.cs==='resp';return r||Math.hypot(o.x-POLICE.px,o.z-POLICE.pz)<35?'police':'cop'},col:'#3a78e8'};MAP.blips.push(b);return b}
function polUnblip(b){const i=MAP.blips.indexOf(b);if(i>=0)MAP.blips.splice(i,1)}
function addCop(x,z,cs,extra){if(POLICE.cops.length>=20)return null;
 const c=Object.assign({cop:true,x,z,y:gy(x,z),dx:0,dz:1,hp:100,st:'cop',look:4,src:null,ph:Math.random(),spd:0,stun:0,barT:0,cs,wd:0,fr:9,cool:.6+Math.random(),
  sees:false,sT:Math.random()*.25,gun:false,tx:x,tz:z,wa:Math.random()*6.28,pi:0,pdir:1,path:null,car:null,asT:0},extra||{});
 if(!c.wp)ARMS.copKit(c);FIGHT.actors.push(c);POLICE.cops.push(c);c.blip=polBlip(c);return c}
function dropCop(c){const S=POLICE;let i=S.cops.indexOf(c);if(i>=0)S.cops.splice(i,1);i=FIGHT.actors.indexOf(c);if(i>=0)FIGHT.actors.splice(i,1);polUnblip(c.blip)}
// an officer killed (by anything): out of the crowd's body list, a 3D body in uniform instead, cash on the ground
/* Level 1: a cop who gets hit just tumbles (ragdoll), then gets back up: nobody dies, nothing is dropped */
function copRevive(c,dt){c.downT=(c.downT||0)+dt;const k=c.rag;if(c.downT<7)return;   /* 2.07: stays down 7 s, then gets up where he fell */
 if(k){const i=RAG.list.indexOf(k);if(i>=0)RAG.list.splice(i,1);try{RAG.free(k.m)}catch(e){}c.x=k.x;c.z=k.z;c.rag=null}
 const bi=FIGHT.bodies.indexOf(c);if(bi>=0){FIGHT.bodies.splice(bi,1);try{const C=ISL.crowd,Bd=C.bodies;FIGHT.bodies.forEach((b,i)=>{Bd.C.array.set([b.x,b.y+.24,b.z],i*3);Bd.Y.array.set([b.bodyYaw||0,2*C.V+b.look],i*2)});Bd.C.needsUpdate=Bd.Y.needsUpdate=true;Bd.geo.instanceCount=FIGHT.bodies.length;RAG.sync()}catch(e){}}
 if(FIGHT.actors.indexOf(c)<0)FIGHT.actors.push(c);c.st='cop';c.hp=100;c.stun=1.5;c.downT=0;c.y=gy(c.x,c.z)}
function killCop(c){if(PEACE){c.hp=0;c.st='down';c.downT=0;return}   /* 2.07 (bug #23): Level 1 knocks him down (he used to pop straight back up on the spot, a second officer standing over the first one's body); copRevive gets him up later */
 const S=POLICE;if(c.dead)return;c.dead=true;CRIME.copK=(CRIME.copK||0)+1;dropCop(c);
 const bi=FIGHT.bodies.indexOf(c);if(bi>=0){FIGHT.bodies.splice(bi,1);const C=ISL.crowd,Bd=C.bodies;FIGHT.bodies.forEach((b,i)=>{Bd.C.array.set([b.x,b.y+.24,b.z],i*3);Bd.Y.array.set([b.bodyYaw||0,2*C.V+b.look],i*2)});Bd.C.needsUpdate=Bd.Y.needsUpdate=true;Bd.geo.instanceCount=FIGHT.bodies.length}
 if(!c.reportedDead)polReport('copmurder',c.x,c.z,c);
 if(!(c.rag&&RAG.list.includes(c.rag)))copCorpse(c,c.x,c.z);
 polDropCash(c.x+.6,c.z+.3,40+Math.random()*160);ARMS.copDrop(c);
 if(c.car&&c.car.pol){const P2=c.car.pol;P2.crew=P2.crew.filter(q=>q!==c)}
}
function copCorpse(c,x,z){const S=POLICE;
 let cp=S.corpses.length>=6?S.corpses.shift():null;if(cp)scene.remove(cp.r.mesh);
 const P=copModel(false,c.vk||0),r=rigModel(P.g);P.g.rotation.order='YXZ';P.g.rotation.set(-Math.PI/2,Math.atan2(c.dx||0,c.dz||1)+Math.PI,0);P.g.position.set(x,gy(x,z)+.14,z);
 P.arms[0].rotation.z=-1.25;P.arms[1].rotation.z=1.1;P.legs[0].rotation.z=-.18;P.legs[1].rotation.z=.12;r.pose();r.mesh.castShadow=true;scene.add(r.mesh);S.corpses.push({r,x,z})}
function polDropCash(x,z,n){const S=POLICE;if(S.cash.length>=32)S.cash.shift();S.cash.push({x,z,y:gy(x,z),n:Math.round(n),t:0,a:Math.random()*6})}
// spawn spots out of sight: on foot (clear walkable ground) or on a road
function polFootSpot(px,pz,r0,r1){for(let k=0;k<30;k++){const a=Math.random()*6.283,r=r0+Math.random()*(r1-r0),x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r;
  if(islandElev(x,z)<.1||blocked(x,z)||blocked(x+1.2,z))continue;if(polView(x,z,1.5)&&k<24)continue;return[x,z]}return null}
//@@ 0890 polCopSees, polNear, polSees, polTarget, _blk, copMove, polFire, polRing, stepCops
// ---- what the police can see
function polCopSees(c,x,z,r){const d=Math.hypot(c.x-x,c.z-z);return d<r&&polLos(c.x,c.z,x,z)}
function polNear(x,z,r){
 r=Math.min(r,70);for(const c of POLICE.cops)if(c.hp>0&&c.st!=='down'&&polCopSees(c,x,z,r))return true;
 for(const v of POLICE.cars)if(v.pol.crewIn&&Math.hypot(v.x-x,v.z-z)<r&&polLos(v.x,v.z,x,z))return true;
 return HELI.mode==='police'&&Math.hypot(HELI.x-x,HELI.z-z)<170}
function polSees(){return POLICE.seenC}
// ---- the player's trail, for pursuers who have lost the direct line
function polTarget(x,z,px,pz,w){if(polLos(x,z,px,pz,w)){const r=[px,pz];r.direct=1;return r}const T=POLICE.trail;
 for(let i=T.length-1;i>=0;i--){const q=T[i];if(Math.hypot(q[0]-x,q[1]-z)<140&&polLos(x,z,q[0],q[1],w))return q}
 return[px,pz]}
// ---- moving an officer on foot (slides along walls like the crowd's fighters)
const _blk=(x,z)=>blocked(x,z);
function copMove(c,vx,vz,sp,dt){const l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;const nx=c.x+vx*sp*dt,nz=c.z+vz*sp*dt;
 // officers stay on dry land: they stop at the waterline (one already wet may only head back out)
 const d0=seaDepth(c.x,c.z),blocked=(x,z)=>_blk(x,z)||seaDepth(x,z)>.12&&seaDepth(x,z)>=d0-.001;
 if(!blocked(nx,nz)){c.x=nx;c.z=nz}else if(!blocked(nx,c.z))c.x=nx;else if(!blocked(c.x,nz))c.z=nz;
 else if(seaDepth(nx,nz)>.12&&!_blk(nx,nz)){sp=0}
 else{const o=pushOutB(c.x,c.z,.5);if(o){c.x+=o[0]*.3;c.z+=o[1]*.3}const s=(c.ph<.5?1:-1)*sp*dt,px=c.x-vz*s,pz=c.z+vx*s;if(!blocked(px,pz)){c.x=px;c.z=pz}else c.ph=1-c.ph}
 c.dx=vx;c.dz=vz;c.wd+=sp*dt;c.spd=sp}
function polFire(sx,sy,sz,d,inCar,dmg){
 {const v=polFire._v||(polFire._v=new THREE.Vector3());v.set(sx,sy,sz).project(pcam);if(v.z>1||Math.abs(v.x)>.92||Math.abs(v.y)>.9)return}   // never shot by someone you can't see on screen
 const S=POLICE,[px,pz]=selfXZ(),acc=Math.max(.08,Math.min(.72,.66-d*.011-Math.min(S.pv,16)*.022-(inCar?.12:0)-(FIGHT.downT>0?.5:0)));
 const hit=Math.random()<acc,dx=px-sx,dz=pz-sz,dl=Math.hypot(dx,dz)||1;let ex=px,ez=pz,ey=(car.driving?car.y:player.position.y)+1.1;
 if(!hit){const k=(Math.random()<.5?1:-1)*(1+Math.random()*1.5);ex+=-dz/dl*k+dx/dl*2;ez+=dx/dl*k+dz/dl*2;ey=gy(ex,ez)+.4+Math.random()*1.2}
 const i=S.shots++%16,a=S.trA;a.set([sx+dx/dl*.5,sy,sz+dz/dl*.5,ex,ey,ez],i*6);S.trT[i]=.07;
 if(hit){S.hits++;hurtPlayer((inCar?.6:1)*(dmg||10)*1.5,dx/dl,dz/dl,'shot')}
 CRIME.emit('policeshot',ex,ez,hit,inCar);
 if(S.shots%4===0)scare(sx,sz,26,8,8);
}
/* polRing: once you are arrested, every officer within 60 m (up to 8) closes in and stands in a ring round you, facing in:
   the first five close, the rest in a second ring behind them */
function polRing(px,pz){const S=POLICE;if(S.ringN!==CRIME.arrN){S.ringN=CRIME.arrN;S.ringA=Math.random()*6.283;
  S.ring=S.cops.filter(c=>!c.dead&&c.st!=='down'&&c.hp>0&&Math.hypot(c.x-px,c.z-pz)<60).sort((a,b)=>Math.hypot(a.x-px,a.z-pz)-Math.hypot(b.x-px,b.z-pz)).slice(0,8)}return S.ring}
function stepCops(dt,px,pz,heat){
 const S=POLICE,onFoot=!car.driving&&!MODE,armed=polArmed(),surrender=onFoot&&FIGHT.w<=1&&S.pv<.8&&heat<=3&&S.hostileT<=0;
 const shoot=heat>=3&&(S.violent||armed)&&!!S.shotAt;   // fists only: they tackle and baton you, never shoot   // at Heat 2 a stopped car is opened, not shot at
let grab=0,pull=false,seen=false;
 const AM=S.mesh.geometry,IA=AM.attributes.iA.array,IB=AM.attributes.iB.array,IP=AM.attributes.iP.array;let n=0;
 for(const c of S.cops.slice()){
  if(c.st==='down'||c.hp<=0){if(PEACE){copRevive(c,dt);continue}killCop(c);continue}
  if(c.zap){{const h=heightAt(c.x,c.z);c.y=(h<0?islandElev(c.x,c.z):h)+.02}c.fr=9;c.gun=false;if(n<24){IA.set([c.x,c.y,c.z],n*3);IB.set([c.dx,0,c.dz],n*3);IP.set([c.ph,9,c.vk||0,1],n*4);n++}continue}   /* 2.19: on a live wire (zapStep holds him rigid and shaking): no walking, shooting or grabbing */
  c.st='cop';if(c.barT>0)c.barT-=dt;c.asT-=dt;let sp=0,fr=-1;
  const dx=px-c.x,dz=pz-c.z,d=Math.hypot(dx,dz)||1;
  if((c.sT-=dt)<=0){c.sT=.25;const swm=!car.driving&&typeof SEA!=='undefined'&&SEA.sw;c.sees=d<(swm?25:heat?55:40)*(typeof CLOTHES!=='undefined'?CLOTHES.spotK:1)&&polLos(c.x,c.z,px,pz)}
  if(c.sees&&heat>0)seen=true;
  if(CRIME.state){fr=9;
   if(CRIME.state==='arrested'){const Rg=polRing(px,pz),i=Rg.indexOf(c);
    if(i>=0){const n=Rg.length,inn=Math.min(n,5),out=i>=inn,k=out?i-inn:i,m=out?n-inn:inn,a=S.ringA+(k+(out?.5:0))/m*6.283,r=out?2.5:1.45;
     let gx=px+Math.cos(a)*r,gz=pz+Math.sin(a)*r;if(blocked(gx,gz)){gx=px+Math.cos(a)*(r+.8);gz=pz+Math.sin(a)*(r+.8)}const e=Math.hypot(gx-c.x,gz-c.z);
     if(e>.3&&!blocked(gx,gz)){copGo(c,gx,gz,e>4?8.5:e>1.5?4:2.2,dt);sp=c.spd;fr=-1}else{c.dx=dx/d;c.dz=dz/d}}}}
  else if(c.stun>0){c.stun-=dt;fr=8}
  else if(c.cs==='beat'){const b=c.beat,lead=b.cops.find(q=>!q.dead&&q.cs==='beat');
   if(heat>0&&(c.sees||d<(heat>=2?50:18))&&(!c.sec||heat<=1)&&(!CRIME.solo||c===CRIME.soloCop)){c.cs='resp'}   /* at Heat 1 only officers who see you, or are right there, come */
   else if(lead!==c){   // the partner keeps alongside, and turns to chat when they stop
    const ox=lead.x-lead.dz*.9,oz=lead.z+lead.dx*.9,ex=ox-c.x,ez=oz-c.z,e=Math.hypot(ex,ez);
    if(e>.5){copMove(c,ex,ez,e>3?2.6:1.35,dt);sp=c.spd}else if(b.pause>0){const fx=lead.x-c.x,fz=lead.z-c.z,f=Math.hypot(fx,fz)||1;c.dx=fx/f;c.dz=fz/f}else{c.dx=lead.dx;c.dz=lead.dz}}
   else{
    if(b.pause>0){b.pause-=dt;const mate=b.cops.find(q=>q!==c&&!q.dead&&q.cs==='beat');
     if(mate){const fx=mate.x-c.x,fz=mate.z-c.z,f=Math.hypot(fx,fz)||1;c.dx=fx/f;c.dz=fz/f}
     else{if((c.wa-=dt)<=0){c.wa=1.5+Math.random()*2.5;c.face=Math.atan2(c.dx,c.dz)+(Math.random()-.5)*2.6}const f=c.face||0;c.dx+=(Math.sin(f)-c.dx)*Math.min(1,dt*3);c.dz+=(Math.cos(f)-c.dz)*Math.min(1,dt*3)}}
    else{const q=b.pts[b.i],ex=q[0]-c.x,ez=q[1]-c.z,e=Math.hypot(ex,ez);
     if(e<1||(c.stk=(Math.hypot(c.x-(c.sx??c.x),c.z-(c.sz??c.z))<.02?(c.stk||0)+dt:0))>3){c.stk=0;polBeatNext(b)}else{copMove(c,ex,ez,1.3,dt);sp=c.spd}c.sx=c.x;c.sz=c.z}
    b.x=c.x;b.z=c.z}}
  else if(c.cs==='resp'){
   if(!heat||c.sec&&heat>=2){c.cs=c.car&&c.car.pol&&S.cars.includes(c.car)?'board':c.beat?'return':'leave'}
   else{
    let tx=px,tz=pz;const know=c.sees||CRIME.seen;
    if(!c.sees){const q=CRIME.seen?polTarget(c.x,c.z,px,pz):CRIME.last?[CRIME.last.x+Math.cos(c.wa)*12,CRIME.last.z+Math.sin(c.wa)*12]:[px,pz];tx=q[0];tz=q[1];if(Math.hypot(tx-c.x,tz-c.z)<2)c.wa+=1.3+Math.random()}
    const ex=tx-c.x,ez=tz-c.z,e=Math.hypot(ex,ez)||1,carR=car.driving?car.P.len/2+1.4:1.45;
    c.gun=!c.sec&&S.violent&&!!S.shotAt&&(c.gun&&(shoot||heat>=3)||shoot&&!surrender);if(surrender&&heat<=3&&S.hostileT<=0)c.gun=false;
    if(c.gun&&c.sees&&!surrender){
     // armed response: close to 8-16 m, hold, fire
     /* each gun has a safe distance: they never fire point blank, and back off if you get too close (only batons come right up to you) */
     const SR={pistol:[9,15],shotgun:[6,10],uzi:[9,15],gl:[13,22],flame:[4,7]}[c.wp||'pistol']||[9,15];
     if(d>SR[1])copGo(c,tx,tz,7.6,dt),sp=c.spd;else if(d<SR[0])copMove(c,-dx,-dz,4.6,dt),sp=c.spd;else{c.dx=dx/d;c.dz=dz/d}
     if(d<=14){fr=6;c.dx=dx/d;c.dz=dz/d}
     if(!S.warnAt&&c.sees&&d<18){S.warnAt=t;toast('POLICE! STOP OR WE SHOOT!',2);if(typeof SFX!=='undefined'&&SFX.play)try{SFX.play('heat')}catch(_){}}
     c.cool-=dt;if(c.cool<=0&&d<=SR[1]+1&&d>=SR[0]-1.5&&FIGHT.downT<=0&&S.warnAt&&t-S.warnAt>2.4){try{COPCAM.shot(c)}catch(_){}ARMS.copFire(c,d,heat)}
    }else if(onFoot||car.driving){
     // close in and cuff (or open the door)
     if(c.ring==null)c.ring=Math.random()*6.283;let gx=tx,gz=tz;if(!car.driving&&d<7){gx=px+Math.cos(c.ring)*1.05;gz=pz+Math.sin(c.ring)*1.05}
     if(car.driving?d>carR:Math.hypot(gx-c.x,gz-c.z)>.35){copGo(c,gx,gz,know?6.8:5,dt);sp=c.spd}else{c.dx=dx/d;c.dz=dz/d}
     if(!car.driving&&c.sees&&d<9&&!(S.shoutT>0)){S.shoutT=6;toast('Police! Stop right there!',1.6)}
     if(d<(car.driving?carR+.4:1.7)&&c.sees&&!(!car.driving&&typeof SEA!=='undefined'&&SEA.sw)){fr=7;if(car.driving){if(Math.hypot(car.vx,car.vz)<1.4&&heat<=2)pull=true}else{grab++;c.dx=dx/d;c.dz=dz/d;if(heat>=2&&FIGHT.downT<=0&&!(S.tackleT>0)){c.pc=(c.pc==null?.6:c.pc)-dt;if(c.pc<=0){c.pc=.9+Math.random()*.6;c.pT=.3;hurtPlayer(6+Math.random()*4,dx/d,dz/d,'Beaten by police')}}}}
    }else{c.dx=dx/d;c.dz=dz/d}
   }
  }
  else if(c.cs==='board'){const v=c.car;if(!v||!v.pol||!S.cars.includes(v)||v.mode!=='police'){c.cs='leave';c.car=null}
   else{const ex=v.x-c.x,ez=v.z-c.z,e=Math.hypot(ex,ez);if(heat>0&&!(v.pol.st==='parked'&&car.driving)){c.cs='resp'}
    else if(e<VT[v.ti].len/2+1.2){dropCop(c);v.pol.crew=v.pol.crew.filter(q=>q!==c);v.pol.crewIn++;v.mesh.geometry=polGeo(v.ti,true);continue}
    else{copGo(c,v.x,v.z,heat?7:2.2,dt);sp=c.spd}}}
  else if(c.cs==='return'){const b=c.beat,P=b.pts;let bi=0,bd=1e9;P.forEach((q,i)=>{const e=Math.hypot(q[0]-c.x,q[1]-c.z);if(e<bd){bd=e;bi=i}});
   if(heat>0&&c.sees&&(!c.sec||heat<=1)&&(!CRIME.solo||c===CRIME.soloCop))c.cs='resp';else if(bd<1.5){c.cs='beat';c.gun=false;if(!b.cops.some(q=>q!==c&&q.cs==='beat'&&!q.dead))b.i=bi}else{copGo(c,P[bi][0],P[bi][1],2.2,dt);sp=c.spd}}
  else if(c.cs==='leave'){if(heat>0&&c.sees&&(!CRIME.solo||c===CRIME.soloCop)){c.cs='resp'}else{c.gun=false;copMove(c,-dx+Math.cos(c.wa)*.3,-dz+Math.sin(c.wa)*.3,2.2,dt);sp=c.spd;if(d>60&&!polView(c.x,c.z)||d>150){dropCop(c);continue}}}
  if(Math.hypot(c.x-px,c.z-pz)>420&&c.cs!=='resp'&&!c.beat){dropCop(c);continue}
  {const h=heightAt(c.x,c.z);c.y=(h<0?islandElev(c.x,c.z):h)+.02}
  /* 2.35: and the flat ones far away: whoever is moving is walking */{const mv=c.qx!=null&&dt>0?Math.hypot(c.x-c.qx,c.z-c.qz)/dt:0;c.qx=c.x;c.qz=c.z;if(fr<0&&sp<=.3&&mv>.8&&mv<12){c.wd+=mv*dt;sp=mv}}
  if(fr<0)fr=sp>.3?Math.floor(((c.wd/1.5)%1)*6):c.gun&&c.cs==='resp'?6:9;
  if(c.pT>0){c.pT-=dt;fr=11}else if(fr===7&&heat>=2&&!car.driving&&FIGHT.downT<=0)fr=c.pc!=null&&c.pc<.22?8:10;   // guard, a lean back to wind up, the jab
  c.fr=fr;if(n<24){IA.set([c.x,c.y,c.z],n*3);IB.set([c.dx,0,c.dz],n*3);IP.set([c.ph,fr,c.vk||0,1],n*4);n++}
 }
 AM.instanceCount=n;AM.attributes.iA.needsUpdate=AM.attributes.iB.needsUpdate=AM.attributes.iP.needsUpdate=true;
 try{COP3D.step(dt)}catch(e){if(!COP3D.err){COP3D.err=1;console.warn('cop3d',e)}}
 sepActors();return {grab,pull,seen};
}
//@@ 0910 POL_FOOT, POL_CARS, polManage
// ---- dispatch: patrols round White Beach and D'Mall, more units with more Heat
const POL_FOOT=[0,1,2,3,5,7],POL_CARS=[0,1,1,2,3,5];   /* Beta 1.52: fewer at low Heat, so a game can run longer (was [0,2,4,5,6,7] and [0,1,2,3,4,5]) */
function polManage(px,pz,heat){
 const S=POLICE;
 polBeats(px,pz,1);
 // the fleet: patrol cars and motorbikes on the main roads, replaced out of sight if one is lost
 if(S.cars.filter(v=>v.fleet).length<S.fleetN&&!heat&&!CRIME.state){const v=polFleetCar(Math.random()<.3,px,pz);if(v)v.fleet=true}
 if(!heat||CRIME.state)return;
 // response: on-foot officers (nearest patrols first, then a pair from out of sight), cars
 if(CRIME.solo){if(!heat){CRIME.solo=0}else{let k=CRIME.soloCop;if(!k||k.dead||k.hp<=0||!S.cops.includes(k)){k=null;let bd=170;for(const c of S.cops)if(!c.dead&&c.hp>0&&!c.sec){const e=Math.hypot(c.x-px,c.z-pz);if(e<bd){bd=e;k=c}}
   if(!k&&S.dispF<=0&&!car.driving){const at=polFootSpot(px,pz,40,70);if(at){addCop(at[0],at[1],'resp');k=S.cops[S.cops.length-1];S.dispF=7}}CRIME.soloCop=k;if(k){k.cs='resp';k.lead=null}}
  for(const c of S.cops)if(c!==CRIME.soloCop&&c.cs==='resp')c.cs='leave';
  if(k&&Math.hypot(k.x-px,k.z-pz)>45&&!k.sees){const was=CRIME.heat;CRIME.heat=0;CRIME.pts=0;CRIME.last=null;CRIME.solo=0;k.cs='leave';CRIME.emit('heat',0,was);toast('You lost him. Heat off',2.2)}return}}
 const foot=S.cops.filter(c=>c.cs==='resp').length;
 if(foot<POL_FOOT[heat]){const pat=S.cops.filter(c=>c.cs==='beat'&&(!c.sec||heat<=1)&&Math.hypot(c.x-px,c.z-pz)<170).sort((a,b)=>Math.hypot(a.x-px,a.z-pz)-Math.hypot(b.x-px,b.z-pz));
  for(const c of pat.slice(0,POL_FOOT[heat]-foot)){c.cs='resp';c.lead=null}
  if(pat.length<POL_FOOT[heat]-foot&&S.dispF<=0&&!car.driving){const at=polFootSpot(px,pz,55,95);if(at){for(let k=0;k<Math.min(2,POL_FOOT[heat]-foot-pat.length);k++)addCop(at[0]+k*.8,at[1]+k*.5,'resp');S.dispF=heat>=3?4:7;if(!S.toldF){S.toldF=1;toast('Police on foot are coming',2)}}}}
 const cars=S.cars.filter(v=>v.pol.st==='chase'||v.pol.st==='parked').length,wantC=car.driving?Math.max(1,POL_CARS[heat]):heat>=2?POL_CARS[heat]-1:0;
 if(cars<wantC){const pc=S.cars.filter(v=>v.pol.st==='patrol'&&Math.hypot(v.x-px,v.z-pz)<350).sort((a,b)=>Math.hypot(a.x-px,a.z-pz)-Math.hypot(b.x-px,b.z-pz))[0];if(pc)pc.pol.st='chase';
  else if(S.dispC<=0){const bk=Math.random()<.25,at=polRoadSpot(px,pz,110,230,bk);if(at){addPolCar(at,'chase',bk);S.dispC=heat>=3?5:8;if(!S.toldC){S.toldC=1;toast('Police cars responding',2)}}}}
}
//@@ 0930 policeJack, ownerGone, stepOwners, POL_WALK, POL_LANES, POL_ROADS, polGraph, polClear, polDetour, …
// ---- carjacked owners: they chase the car on foot, pull the player out if he stops, and drive off in it
function policeJack(v,T){
 if(where!=='island')return false;const S=POLICE;
 if(v.mode==='police'){const P=v.pol;if(P){if(P.crewIn){polCrewOut(v,true);S.hostileT=12;polReport('copassault',v.x,v.z,null)}for(const m of P.lamps)v.mesh.remove(m);const i=S.cars.indexOf(v);if(i>=0)S.cars.splice(i,1);polUnblip(v.blip)}
  S.barNext=v.ti;crime('theft',v.x,v.z);return true}
 if(v.mode==='parked'){if(v.paid)return false;const fare=PEACE?150:500;if(CRIME.cash>=fare){addCash(-fare);v.paid=1;try{SFX.play&&SFX.play('cash')}catch(e){}toast(PEACE?'Ride to Nigi Nigi: ₱150':'Rented for ₱500. No Heat',2.2);return false}const ks=v.kidSees&&v.kidSees();crime('theft',v.x,v.z,ks?undefined:{stealth:true});if(ks)toast('The kid jumps up: "Hoy! My bike!" Everyone turns to look',2.6);return false}
 if(v.mode!=='ai'||v.drv==null||v.own)return false;
 crime('carjack',v.x,v.z);
 if(polArmed()||Math.random()<.2||S.owners.length>=2){CRIME.calls.push({kind:'carjack',x:v.x,z:v.z,t:t+8+Math.random()*4});return false}
 const M=personModel(regLook(v.drv)),side=T.seat[2]>0?1:-1,rx=Math.sin(v.yaw)*side,rz=Math.cos(v.yaw)*side;M.g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(M.g);
 S.owners.push({M,x:v.x+rx*(T.wid/2+.3),z:v.z+rz*(T.wid/2+.3),hx:rx,hz:rz,t:0,st:'out',pull:0,ti:v.ti,ci:v.ci});return true}
function ownerGone(o,walk){const S=POLICE;S.owners.splice(S.owners.indexOf(o),1);if(walk){PEDS.push({M:o.M,x:o.x,z:o.z,hx:o.hx,hz:o.hz,t:walk})}else scene.remove(o.M.g)}
function stepOwners(dt,px,pz){const S=POLICE;
 for(const o of S.owners.slice()){o.t+=dt;const M=o.M;let sp=0;
  if(o.st==='out'){const k=Math.min(1,o.t/.55);M.g.rotation.x=-1.3*Math.sin(k*Math.PI);o.x+=o.hx*3*dt;o.z+=o.hz*3*dt;if(o.t>.9){o.st='chase';M.g.rotation.x=0;toast('The driver wants the car back',2)}}
  else if(o.st==='chase'){
   if(!car.spawned||CRIME.state){ownerGone(o,5);continue}
   const tx=car.x,tz=car.z,dx=tx-o.x,dz=tz-o.z,d=Math.hypot(dx,dz),pd=Math.hypot(px-o.x,pz-o.z),cs=Math.hypot(car.vx,car.vz);
   if(polArmed()&&pd<10&&!car.driving){o.hx=-(px-o.x)/(pd||1);o.hz=-(pz-o.z)/(pd||1);CRIME.calls.push({kind:'carjack',x:o.x,z:o.z,t:t+5});toast('The driver runs off to call the police',2);ownerGone(o,1);continue}
   if(o.t>16){CRIME.calls.push({kind:'carjack',x:o.x,z:o.z,t:t+1});toast('The driver gave up and called the police',2.2);o.hx=-dx/(d||1);o.hz=-dz/(d||1);ownerGone(o,5);continue}
   const reach=car.P.len/2+1.3;
   if(d>reach){o.hx=dx/d;o.hz=dz/d;sp=7.4;const nx=o.x+o.hx*sp*dt,nz=o.z+o.hz*sp*dt;if(!blocked(nx,nz)){o.x=nx;o.z=nz}else if(!blocked(nx,o.z))o.x=nx;else if(!blocked(o.x,nz))o.z=nz}
   if(d<reach+.5&&cs<2){o.pull+=dt;if(o.pull>.8){
     // out you come: the owner drives off in it
     const drv=car.driving;if(drv){exitCar();toast('The owner dragged you out and took the car back',2.6)}else toast('The owner took the car back',2);
     car.spawned=false;car.root.visible=false;car.driving=false;
     const w=addVeh(car.type,car.ci,car.x,car.z,car.yaw,'ai');w.own=true;w.pol={spd:0,rev:0,revS:1,stk:0,yr:0,t:0,go:null};S.ownCars.push(w);
     const a=w.yaw;w.pol.go=[w.x+Math.cos(a)*300,w.z-Math.sin(a)*300];ownerGone(o,0);continue}}
   else o.pull=Math.max(0,o.pull-dt)}
  if(sp>0){const ph=o.t*11;M.legs[0].rotation.x=Math.sin(ph)*.6;M.legs[1].rotation.x=-M.legs[0].rotation.x;M.arms[0].rotation.x=-Math.sin(ph)*.6;M.arms[1].rotation.x=-M.arms[0].rotation.x}
  M.g.position.set(o.x,Math.max(islandH(o.x,o.z),.2),o.z);M.g.rotation.y=Math.atan2(o.hx,o.hz)}
 for(const w of S.ownCars.slice()){if(VEH.indexOf(w)<0||w.mode==='wreck'||w.burnT!=null){S.ownCars.splice(S.ownCars.indexOf(w),1);continue}
  if(dmgHold(w,dt))continue;w.pol.t+=dt;polSteer(w,w.pol.go[0],w.pol.go[1],11,dt,0);w.v=Math.max(0,w.pol.spd);w.mesh.position.set(w.x,Math.max(heightAt(w.x,w.z),.2),w.z);w.mesh.rotation.set(0,w.yaw,0);
  const d=Math.hypot(w.x-px,w.z-pz);if(w.pol.t>40||d>130&&!polView(w.x,w.z,3)){S.ownCars.splice(S.ownCars.indexOf(w),1);removeVeh(w)}}
}
// ---- beats: fixed foot patrols. Near the player (150 m) each is one or two real officers; farther off only a marker
// walks the loop (updated once a second) so they are already there when the player arrives. Routes run along the walkable
// ways near the beat's home, checked clear of buildings and props every 1.5 m, and are walked out and back.
const POL_WALK=new Set(['footway','path','pedestrian','steps','living_street','residential','service','unclassified','track','tertiary','secondary','primary']);
const POL_LANES=new Set(['pedestrian','footway','path','steps','living_street']),POL_ROADS=new Set(['primary','secondary','tertiary','unclassified','residential','service']);
function polGraph(D){const N=new Map(),node=(x,z)=>{const k=Math.round(x*2)+'|'+Math.round(z*2);let n=N.get(k);if(!n)N.set(k,n={x,z,adj:[]});return n};
 for(const r of D.roads){if(!POL_WALK.has(r.c))continue;let prev=null;for(let i=0;i<r.p.length;i+=2){const n=node(r.p[i],-r.p[i+1]);if(prev&&prev!==n){prev.adj.push({n,c:r.c});n.adj.push({n:prev,c:r.c})}prev=n}}
 return [...N.values()]}
function polClear(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az);for(let s=0;s<=d;s+=1.5){const f=d?s/d:0;if(blocked(ax+(bx-ax)*f,az+(bz-az)*f))return false}return !blocked(bx,bz)}
// waypoints every 3 m from a to b along the way, each stepped sideways (up to 4 m) round planters, kiosks and posts in
// the middle of a lane; every leg between waypoints is checked clear. null if there is no way through.
function polDetour(from,a,b){const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||1,nx=-dz/d,nz=dx/d,out=[];let last=from;
 for(let k=1,m=Math.max(1,Math.ceil(d/3));k<=m;k++){const x=a.x+dx*k/m,z=a.z+dz*k/m;let got=null;
  for(const o of [0,1,-1,2,-2,3,-3,4,-4]){const qx=x+nx*o,qz=z+nz*o;if(!blocked(qx,qz)&&polClear(last[0],last[1],qx,qz)){got=[qx,qz];break}}
  if(!got)return null;out.push(got);last=got}
 return out}
function polBeatRoute(G,hx,hz,R,cls,len,rnd){
 const ok=c=>!cls||cls.has(c);let st=null,bd=R;
 for(const n of G){if(Math.abs(n.x-hx)>bd||Math.abs(n.z-hz)>bd||!n.adj.some(a=>ok(a.c)))continue;const d=Math.hypot(n.x-hx,n.z-hz);if(d<bd&&!blocked(n.x,n.z)){bd=d;st=n}}
 if(!st)return null;const pts=[[st.x,st.z]],seen=new Set([st]);let cur=st,prev=null,L=0;
 for(let it=0;it<120&&L<len;it++){
  let opts=cur.adj.filter(a=>ok(a.c)&&a.n!==prev&&Math.hypot(a.n.x-hx,a.n.z-hz)<R);if(!opts.length)opts=cur.adj.filter(a=>ok(a.c)&&Math.hypot(a.n.x-hx,a.n.z-hz)<R);opts=opts.sort(()=>rnd()-.5).sort((a,b)=>seen.has(a.n)-seen.has(b.n));
  let o=null,way=null;for(const q of opts){way=polDetour(pts[pts.length-1],cur,q.n);if(way){o=q;break}}
  if(!o)break;pts.push(...way);L+=Math.hypot(o.n.x-cur.x,o.n.z-cur.z);seen.add(o.n);prev=cur;cur=o.n}
 return L>=12?pts:null}
function polBuildBeats(D){
 const S=POLICE,G=polGraph(D);S.G=G;S.GG=new Map();G.forEach((n,i)=>{n.id=i;const k=Math.floor(n.x/40)*100000+Math.floor(n.z/40);(S.GG.get(k)||S.GG.set(k,[]).get(k)).push(n)});let rs=4242;const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 const add=(name,x,z,o)=>{o=Object.assign({kind:'police',vest:false,n:2,R:110,cls:null,len:220},o);
  if(!o.force&&S.beats.some(b=>Math.hypot(b.home[0]-x,b.home[1]-z)<70))return;
  let pts=polBeatRoute(G,x,z,o.R,o.cls,o.len,rnd)||polBeatRoute(G,x,z,o.R*1.6,null,o.len*.7,rnd)||polBeatRoute(G,x,z,o.R*2.5,null,o.len*.7,rnd)||polBeatRoute(G,x,z,o.R*2.5,null,o.len*.7,rnd);
  if(!pts){const at=findClear(x,z,30);if(!at)return;pts=[at]}
  // start at the post if it is clear, walking out from it
  if(!blocked(x,z)&&polClear(x,z,pts[0][0],pts[0][1]))pts.unshift([x,z]);
  S.beats.push({name,kind:o.kind,vest:o.vest,n:o.n,home:[x,z],pts,i:Math.min(1,pts.length-1),dir:1,x:pts[0][0],z:pts[0][1],pause:0,mat:false,cops:[],back:0,blip:null})};
 // D'Mall: the posts are the homes; between them the beats cover the main path, the lanes and the road edge
 add("D'Mall north",-500.56,1110.41,{n:1,R:95,cls:POL_LANES,len:260,force:1});
 add("D'Mall entrance",-395.56,1031.68,{n:1,R:75,cls:POL_LANES,len:180,force:1});
 add("D'Mall traffic",-389.33,1035.5,{vest:true,n:2,R:70,cls:POL_ROADS,len:140,force:1});
 add("D'Mall middle",-471.25,1093.25,{kind:'security',n:2,R:95,cls:POL_LANES,len:280,force:1});
 add("D'Mall ATM",-408.6,1024.78,{kind:'security',n:1,R:32,cls:null,len:70,force:1});
 // the police stations: officers outside
 for(const st of STATIONS)add(st[2],st[0],st[1],{n:2,R:45,len:80,force:1});
 // named places: the beach stations, beaches, villages, the jetties, Willy's Rock, markets
 const find=re=>{const a=D.areas.find(q=>q.n&&re.test(q.n));if(a){let x=0,y=0;const m=a.p.length/2;for(let i=0;i<a.p.length;i+=2){x+=a.p[i];y+=a.p[i+1]}return[x/m,-y/m]}const q=D.pois.find(q=>q.n&&re.test(q.n));return q?[q.x,-q.y]:null};
 for(const [n,re,o] of [['Station 1',/^boat station 1$/i,{}],['Station 2',/^boat station 2$/i,{}],['Station 3',/^boat station 3$/i,{}],['Bulabog Beach',/^bulabog beach$/i,{}],['Puka Beach',/^puka beach$/i,{n:1}],
  ['Diniwid',/^diniwid beach$/i,{n:1}],['Yapak',/^yapak$/i,{}],['Manoc-Manoc',/^manoc-manoc$/i,{}],['Balabag',/^balabag$/i,{}],['Cagban jetty',/cagban/i,{}],['Tambisaan jetty',/^tambisaan beach$/i,{n:1}],
  ["Willy's Rock",/^willy'?s rock$/i,{n:1}],['Market',/market|talipapa/i,{}],['Tulubhan',/^tulubhan beach$/i,{n:1}],['Ilig-Iligan',/^ilig iligan beach$/i,{n:1}]]){const at=find(re);if(at)add(n,at[0],at[1],o)}
 // White Beach path: a pair every 350 m or so
 const wbN=G.filter(n=>n.x<-300&&n.z>40&&n.z<2650&&n.adj.some(a=>a.c==='footway'||a.c==='path'));
 for(let z=250;z<2600;z+=350){let b=null,bd=60;for(const n of wbN){const d=Math.abs(n.z-z);if(d<bd){bd=d;b=n}}if(b)add('White Beach',b.x,b.z,{cls:new Set(['footway','path','pedestrian','steps']),len:240,n:(z/350|0)%3?2:1})}
 // main road junctions, spread out
 const J=G.filter(n=>n.adj.filter(a=>a.c==='primary'||a.c==='secondary'||a.c==='tertiary').length>=3);let nj=0;
 for(const n of J.sort(()=>rnd()-.5)){if(nj>=6)break;if(S.beats.some(b=>Math.hypot(b.home[0]-n.x,b.home[1]-n.z)<500))continue;add('Junction',n.x,n.z,{n:1,R:60,len:100});nj++}
 // fill up to cfg.foot officers with beats spread over the rest of the walkable network (at least 220 m apart)
 const pool=G.filter(n=>n.adj.length>=2).sort(()=>rnd()-.5);let tot=S.beats.reduce((a,b)=>a+b.n,0);
 for(const n of pool){if(tot>=S.cfg.foot)break;if(S.beats.some(b=>Math.hypot(b.home[0]-n.x,b.home[1]-n.z)<220)||blocked(n.x,n.z))continue;const k=S.beats.length,m=rnd()<.6?2:1;add('Patrol',n.x,n.z,{n:m,R:80,len:160,force:1});if(S.beats.length>k)tot+=m}
 for(const b of S.beats)polGhostBlip(b,true);
}
// finding a way on foot: straight there if no wall is in the way, else A* over the walkable ways (cached for two seconds)
function polNode(x,z,cls){const S=POLICE,cx=Math.floor(x/40),cz=Math.floor(z/40);let b=null,bd=1e9;for(let r=0;r<=2&&!b;r++)for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){if(Math.max(Math.abs(a),Math.abs(c))!==r)continue;for(const n of S.GG.get((cx+a)*100000+cz+c)||[]){if(cls&&!n.adj.some(q=>cls.has(q.c)))continue;const d=(n.x-x)**2+(n.z-z)**2;if(d<bd){bd=d;b=n}}}return b}
function polPath(ax,az,bx,bz,cls){const S=POLICE;if(!S.G)return null;const s0=polNode(ax,az,cls),g0=polNode(bx,bz,cls);if(!s0||!g0)return null;if(s0===g0)return[[g0.x,g0.z]];
 const gs=new Map([[s0,0]]),from=new Map(),open=[[Math.hypot(s0.x-g0.x,s0.z-g0.z),s0]],done=new Set();let it=0;
 while(open.length&&it++<5000){let bi=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;const [,n]=open[bi];open[bi]=open[open.length-1];open.pop();
  if(n===g0){const out=[];for(let q=g0;q;q=from.get(q))out.push([q.x,q.z]);return out.reverse()}if(done.has(n))continue;done.add(n);
  for(const a of n.adj){if(cls&&!cls.has(a.c))continue;const m=a.n,gn=gs.get(n)+Math.hypot(m.x-n.x,m.z-n.z);if(gn<(gs.get(m)??1e18)){gs.set(m,gn);from.set(m,n);open.push([gn+Math.hypot(m.x-g0.x,m.z-g0.z),m])}}}
 return null}
function copGo(c,tx,tz,sp,dt){
 if(Math.hypot(tx-c.x,tz-c.z)<4||polLos(c.x,c.z,tx,tz,.35)){c.nav=null;copMove(c,tx-c.x,tz-c.z,sp,dt);return}
 if(c.nav?((c.navT-=dt)<=0||Math.hypot(c.navTo[0]-tx,c.navTo[1]-tz)>8):!(c.navF>t)){c.nav=polPath(c.x,c.z,tx,tz);c.navI=0;c.navT=2;c.navTo=[tx,tz];if(c.nav)c.nav.push([tx,tz]);else c.navF=t+2}   /* no path: wait 2 s before searching again */
 if(!c.nav){copMove(c,tx-c.x,tz-c.z,sp,dt);return}
 // skip ahead to the furthest waypoint in plain view (up to three on)
 for(let k=Math.min(c.nav.length-1,c.navI+3);k>c.navI;k--)if(polLos(c.x,c.z,c.nav[k][0],c.nav[k][1],.35)){c.navI=k;break}
 let q=c.nav[c.navI];if(Math.hypot(q[0]-c.x,q[1]-c.z)<1.2&&c.navI<c.nav.length-1)q=c.nav[++c.navI];copMove(c,q[0]-c.x,q[1]-c.z,sp,dt)}
function polGhostBlip(b,on){if(on&&!b.blip){b.blip=polBlip({get x(){return b.x},get z(){return b.z},cs:'beat'})}else if(!on&&b.blip){polUnblip(b.blip);b.blip=null}}
function polBeatNext(b){const n=b.pts.length;if(n<2){b.pause=4;return}b.i+=b.dir;if(b.i<0||b.i>=n){b.dir=-b.dir;b.i=Math.max(0,Math.min(n-1,b.i+2*b.dir))}if(Math.random()<.12)b.pause=2.5+Math.random()*5}
function polBeats(px,pz,dt){const S=POLICE;
 for(const b of S.beats){b.cops=b.cops.filter(c=>!c.dead&&S.cops.includes(c));const d=Math.hypot(b.x-px,b.z-pz);
  if(b.mat){
   if(!b.cops.length){b.mat=false;b.back=t+120;continue}
   if(d>190&&b.cops.every(c=>c.cs==='beat')){for(const c of b.cops)dropCop(c);b.cops=[];b.mat=false;polGhostBlip(b,true)}}
  else{
   if(b.back>t)continue;if(b.back&&!b.blip){polGhostBlip(b,true)}
   if(typeof STORY!=='undefined'&&STORY.on&&STORY.pts&&STORY.near(b.x,b.z)<60)continue;   /* Level 1: no officers on the beat along your route */
   if(d<150&&!CRIME.state){polGhostBlip(b,false);b.mat=true;
    for(let k=0;k<b.n;k++){const c=addCop(b.x+k*.7,b.z+k*.5,'beat',{beat:b,sec:b.kind==='security',vk:b.kind==='security'?2:b.vest?1:0});if(c)b.cops.push(c)}continue}
   // the marker walks the loop: about 1.3 m/s, with the odd stop
   if(b.pause>0){b.pause-=dt;continue}let left=1.3*dt;
   while(left>0){const q=b.pts[b.i],ex=q[0]-b.x,ez=q[1]-b.z,e=Math.hypot(ex,ez);if(e<=left){b.x=q[0];b.z=q[1];left-=e;polBeatNext(b);if(b.pause>0||b.pts.length<2)break}else{b.x+=ex/e*left;b.z+=ez/e*left;left=0}}}}}
//@@ 0950 polReport, polShotAt, polShotLine, polOnHit, polOnCrime, polOnHeat, polOnRespawn, policeStep
// ---- events
// an officer attacked is always known: the officer (or the radio) reports it even with no one else about
function polReport(kind,x,z,v){if(!crime(kind,x,z,{victim:v})&&!CRIME.state&&where==='island')raiseHeat(kind)}
/* POLICE.shotAt: the police never open fire until you have shot at them (a gun, grenade or flame aimed at or hitting an officer).
   Cleared when the Heat is gone, on arrest and on a new life */
function polShotAt(){const S=POLICE;if(S.shotAt)return;S.shotAt=true;toast('You fired at the police: now they shoot back',2.4)}
function polShotLine(px,pz,hx,hz,L){if(typeof POLICE==='undefined'||!POLICE.cops||POLICE.shotAt)return;for(const c of POLICE.cops){if(c.dead||c.st==='down'||c.hp<=0)continue;const rx=c.x-px,rz=c.z-pz,al=rx*hx+rz*hz;if(al<.3||al>L+2)continue;if(Math.abs(rx*hz-rz*hx)<2.4){polShotAt();return}}}
function polOnHit(a,W){if(!a||!a.cop)return;const S=POLICE;S.hostileT=Math.max(S.hostileT,10);if(W&&W.k!=='fist'&&W.k!=='knife'&&!(typeof GANG!=='undefined'&&GANG._hit))polShotAt();
 if(a.hp<=0){a.reportedDead=true;polReport('copmurder',a.x,a.z,a)}else if(a.asT<=0){a.asT=6;polReport('copassault',a.x,a.z,a)}
 if(!a.sec)a.gun=true;a.cs=a.cs==='beat'||a.cs==='leave'||a.cs==='return'?'resp':a.cs;if(a.beat)for(const q of a.beat.cops)if(!q.dead&&q!==a){q.cs='resp';if(!q.sec)q.gun=true}}
function polOnCrime(kind,x,z,o){const v=o&&o.victim;if(v&&v.cop&&kind==='copmurder')v.reportedDead=true;if(v&&v.cop&&kind!=='copassault'&&kind!=='copmurder'){if(v.hp<=0)v.reportedDead=true;polReport(v.hp<=0?'copmurder':'copassault',x,z,v);POLICE.hostileT=Math.max(POLICE.hostileT,10)}}
function polOnHeat(h,was){const S=POLICE;
 if(h>=5&&HELI.on&&(HELI.mode==='tour'||HELI.mode==='polLeave')){polHeliPaint(true);polHeliCall();HELI.mode='police';HELI.th=null;HELI.swept=0;toast('Heat 5: police helicopter overhead',2.2)}
 if(h<5&&HELI.mode==='police')HELI.mode='polLeave';
 if(!h){S.violent=false;S.shotAt=false;S.warnAt=0;S.hostileT=0;S.arrestT=0;S.pullT=0;S.toldF=S.toldC=0;S.dispF=S.dispC=0}else if(h>was){S.dispF=Math.min(S.dispF,1.5);S.dispC=Math.min(S.dispC,3)}}
function polOnRespawn(){const S=POLICE;S.act=null;S.violent=false;S.shotAt=false;S.warnAt=0;S.arrestT=S.pullT=S.hostileT=0;S.trail.length=0;
 for(const c of S.cops.slice()){c.gun=false;c.cs=c.beat?'return':'leave'}
 for(const v of S.cars)if(v.pol.st!=='empty'){if(!v.pol.crewIn&&v.pol.crew.length){for(const c of v.pol.crew)dropCop(c);v.pol.crew=[];v.pol.crewIn=v.pol.crewN;v.mesh.geometry=polGeo(v.ti,true)}v.pol.st='leave';v.pol.leave=null}
 if(HELI.mode==='police')HELI.mode='polLeave'}
function policeStep(dt){
 const S=POLICE;if(!S.ready)return;
 const on=where==='island';S.mesh.visible=S.cashM.visible=on;if(!on){S.trL.visible=false;return}
 if(!S.heliB){S.heliB=1;for(const b of MAP.blips)if(b.kind==='heli'&&!b.pol){b.pol=1;Object.defineProperty(b,'kind',{get(){return HELI.mode==='police'?'police':'heli'},configurable:true})}}
 const [px,pz]=selfXZ(),heat=CRIME.heat;
 // how fast the player is going, and his trail
 if(S.px!=null){const v=Math.hypot(px-S.px,pz-S.pz)/dt;S.pv+=(Math.min(v,60)-S.pv)*Math.min(1,dt*6)}S.px=px;S.pz=pz;
 const L=S.trail[S.trail.length-1];if(!L||Math.hypot(L[0]-px,L[1]-pz)>4){S.trail.push([px,pz]);if(S.trail.length>90)S.trail.shift()}
 S.hostileT=Math.max(0,S.hostileT-dt);S.dispF-=dt;S.dispC-=dt;
 if((S.manT-=dt)<=0){S.manT=1;polManage(px,pz,heat)}
 {const near=S.cops.filter(c=>c.hp>0&&c.st!=='down'&&Math.hypot(c.x-px,c.z-pz)<9).sort((a,b)=>(a.ring||0)-(b.ring||0));if(near.length>1){const a0=Math.atan2(near[0].z-pz,near[0].x-px);near.forEach((c,i)=>{const w=a0+i*6.283/near.length;c.ring=(c.ring==null?w:c.ring+wrapA(w-c.ring)*Math.min(1,dt*2))})}}
 const R=stepCops(dt,px,pz,heat),cs=stepPolCars(dt,px,pz,heat);
 S.seenC=R.seen||cs||HELI.mode==='police'&&Math.hypot(HELI.x-px,HELI.z-pz)<100&&heliClear(px,pz);
 // cuffs: an officer holding on to you on foot (sprinting breaks free); at the door of a car that has stopped
 const need=heat>=3?3:2;S.grabN=R.grab;if(S.shoutT>0)S.shoutT-=dt;
 if(S.tackleT>0){S.tackleT-=dt;FIGHT.downT=Math.max(FIGHT.downT,.3);if(S.tackleT<=0&&!CRIME.state){if(S.cops.some(c=>c.hp>0&&c.st!=='down'&&Math.hypot(c.x-px,c.z-pz)<3)){S.busts++;bust()}else{S.arrestT=0;FIGHT.downT=0}}}
 else if(R.grab>=need&&!CRIME.state&&S.pv<5.8&&!(S.graceT>0)){   /* sprinting (7 m/s) breaks free */S.arrestT+=dt*(FIGHT.downT>0?3:1);if(S.arrestT>=1.1){S.arrestT=0;S.tackleT=1.3;FIGHT.downT=1.6;pAnim.walk=false;
   if(typeof knockDownPlayer==='function')knockDownPlayer();toast('Tackled! Face down in the sand',1.6);const fr=document.getElementById('frame');if(fr){fr.classList.remove('shake');void fr.offsetWidth;fr.classList.add('shake')}}}
 else S.arrestT=Math.max(0,S.arrestT-dt*2);
 if(S.graceT>0)S.graceT-=dt;   /* 2.35: a breath after a bug report */
 if(R.pull&&!CRIME.state&&!(S.graceT>0)){if(S.pullT===0)toast('Police at the door: drive off or get pulled out',1.6);S.pullT+=dt;if(S.pullT>=1.6){S.pullT=0;S.busts++;bust()}}else S.pullT=Math.max(0,S.pullT-dt);
 // the helicopter: searchlight on the player, a marksman firing down
 polHeliStep(dt,px,pz);
 if(heat>=5&&S.shotAt&&HELI.mode==='police'&&!CRIME.state&&(S.heliShot-=dt)<=0){S.heliShot=1.8+Math.random()*1.5;const d=Math.hypot(HELI.x-px,HELI.z-pz);if(d<45){POLICE.fw='uzi';polFire(HELI.x,HELI.y-1.2,HELI.z,d*.6,car.driving,12)}}
 // tracers fade
 {const a=S.trA;let any=false;for(let i=0;i<16;i++)if(S.trT[i]>0){any=true;if((S.trT[i]-=dt)<=0)a.set(POL_NOLINE,i*6)}
  S.trL.visible=any;S.trL.geometry.attributes.position.needsUpdate=true}
 // a stolen police vehicle keeps its light bar
 if(S.barNext!=null&&car.driving&&car.type===S.barNext){const T=VT[car.type];car.polBar=polLamps(car.body,car.type,T.rideH);S.barNext=null}
 if(car.polBar&&car.polBar[0].parent===car.body)polFlash(car.polBar,car.driving,0);
 if(S.act||(S.cT=(S.cT||0)-dt)<=0){S.cT=.1;S.cand=S.act?null:polCand(px,pz)}stepRob(dt,px,pz);stepCash(dt,px,pz);stepOwners(dt,px,pz);
}
//@@ 2270 PPOST
/* PPOST: beach police posts (photo): a small blue wooden booth on the sand under the palms, a teal corrugated gable roof, a
   counter where an officer sits in a dark cap, a blue bench on the front and a tall blue lamp post with a junction box on a
   concrete footing. Left out: the poster's real officer photo, the police seal and the QR code; the poster just says TOURIST
   POLICE. With Heat, walking past a post in daylight gets you recognised (Heat +1, at most once every 20 s). With no Heat,
   tap ASK for a tip from the officer. */
var PPOST={built:false,err:0,list:[],cd:0,tip:0,
 TIPS:['Keep your bag in front of you on the path. Pickpockets love crowds.','Lost something? The info desk next door keeps a lost-and-found.','Sunbeds are ₱150. Don\'t pay more.','No glass bottles on the sand, boss.','Night swimming after drinks? Please, no.','Dive shops want to see your certificate first.','Watch for the boats coming in at Station 1.'],
 build(){if(this.built)return true;if(typeof FRONTS==='undefined'||!FRONTS.built||typeof SPA==='undefined'||!SPA.built||!SPA.w)return false;const F=FRONTS,s0=SPA.w;
  const pts=[];for(const off of [-420,-160,140,420]){const P=F.nearPath(s0.px+s0.tx*off,s0.pz+s0.tz*off);if(!P)continue;const [px,pz,tx,tz]=P;let nx=tz,nz=-tx;if(nx*s0.nx+nz*s0.nz>0){nx=-nx;nz=-nz}pts.push([px-nx*7,pz-nz*7,nx,nz])}
  for(const [x,z,nx,nz] of pts){const g=new THREE.Group();g.position.set(x,(typeof groundAt==='function'?groundAt(x,z):0),z);g.rotation.y=Math.atan2(-nx,-nz);scene.add(g);const b=(a,c,d,col,X,Y,Z)=>F.box(a,c,d,col,X,Y,Z,g);
   b(2.6,1.2,1.8,'#2b5ab0',0,.6,0);b(2.7,.08,1.9,'#3a6ac0',0,1.24,0);for(const [X,Z] of [[-1.25,-.85],[1.25,-.85],[-1.25,.85],[1.25,.85]])b(.12,1.3,.12,'#2b5ab0',X,1.9,Z);
   b(2.9,.12,2.2,'#2b5ab0',0,2.55,0);const r1=b(3.4,.06,1.5,'#2f8f88',0,2.95,.6);r1.rotation.x=.6;const r2=b(3.4,.06,1.5,'#2f8f88',0,2.95,-.6);r2.rotation.x=-.6;
   b(.06,.7,2.2,'#2b5ab0',-1.45,2.85,0);b(.06,.7,2.2,'#2b5ab0',1.45,2.85,0);
   b(1.6,.12,.5,'#2b5ab0',.5,.45,1.2);b(.12,.45,.4,'#2b5ab0',-.2,.22,1.2);b(.12,.45,.4,'#2b5ab0',1.2,.22,1.2);
   const ps=F.tex(64,96,(c,W,H)=>{c.fillStyle='#1a2a50';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='700 10px system-ui';c.textAlign='center';c.fillText('TOURIST',W/2,30);c.fillText('POLICE',W/2,44);c.fillStyle='#e84040';c.fillRect(10,56,44,16);c.fillStyle='#fff';c.font='700 8px system-ui';c.fillText('ASK US',W/2,67)});F.plane(.7,1,ps,-.6,.7,.91,g);
   {const o=FIG.person(COP_LOOK,'chair',1);o.position.set(0,.32,-.3);g.add(o)}
   b(.22,3.6,.22,'#2b5ab0',1.8,1.8,1.2);b(.5,.7,.3,'#2b5ab0',1.8,3.4,1.25);b(.7,.15,.7,'#b8b4ac',1.8,.07,1.2);
   this.list.push({x,z})}
  try{if(SHOPLAB.list)for(const p of this.list)SHOPLAB.list.push({x:p.x,z:p.z,n:'Police post',ic:'👮',col:'#2b5ab0'})}catch(e){}
  HINTS.unshift(()=>{const p=this.near(3);if(!p)return '';return CRIME.heat>0?'Police post. Keep walking...':'Police post: '+(APP||usedTouch?'tap':'press E:')+' ASK for a tip from the officer'});
  USES.unshift(()=>{if(!this.near(3)||CRIME.heat>0)return false;toast('Officer: "'+this.TIPS[this.tip++%this.TIPS.length]+'"',3.5);return true});
  if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near(3)&&!CRIME.heat?'ASK':'');return this.built=true},
 near(r){if(!this.list.length||car.driving||MODE||where!=='island')return null;const p=player.position;return this.list.find(o=>Math.hypot(p.x-o.x,p.z-o.z)<r)||null},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('ppost',e);if(++this.err>5)this.built=true}}return}
  this.cd=Math.max(0,this.cd-dt);if(this.cd>0||CRIME.heat<=0||CRIME.state||(typeof NIGHT!=='undefined'&&NIGHT.on))return;if(this.near(9)){CRIME.heat=Math.min(5,CRIME.heat+1);this.cd=20;toast('The officer at the police post recognises you! Heat +1',3)}}};
