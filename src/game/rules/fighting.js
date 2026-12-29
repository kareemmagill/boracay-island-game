// Punching, stabbing and shooting, your health, and the health bars over people.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0360 _m4, _q, _v, _s, _up, initFight, gy
const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_up=new THREE.Vector3(0,1,0);
function initFight(){
 const g=new THREE.BufferGeometry();BLOOD.pos=new Float32Array(BLOOD.max*3);BLOOD.vel=new Float32Array(BLOOD.max*3);BLOOD.life=new Float32Array(BLOOD.max);
 g.setAttribute('position',new THREE.BufferAttribute(BLOOD.pos,3));g.setDrawRange(0,0);
 BLOOD.pts=new THREE.Points(g,new THREE.PointsMaterial({color:'#b3121b',size:.12}));BLOOD.pts.frustumCulled=false;scene.add(BLOOD.pts);
 const cg=new THREE.CircleGeometry(1,7);cg.rotateX(-Math.PI/2);
 BLOOD.dec=new THREE.InstancedMesh(cg,new THREE.MeshBasicMaterial({color:'#7d0b12',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,depthWrite:false}),400);
 BLOOD.dec.count=0;BLOOD.dec.frustumCulled=false;BLOOD.dec.renderOrder=3;scene.add(BLOOD.dec);
 const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0],3));
 FIGHT.tracer=new THREE.Line(tg,new THREE.LineBasicMaterial({color:'#ffe58a'}));FIGHT.tracer.visible=false;FIGHT.tracer.frustumCulled=false;scene.add(FIGHT.tracer);
 FIGHT.puff=new THREE.Mesh(new THREE.IcosahedronGeometry(.18,0),new THREE.MeshBasicMaterial({color:'#e9e1d0'}));FIGHT.puff.visible=false;scene.add(FIGHT.puff);
}
const gy=(x,z)=>Math.max(heightAt(x,z),0);
//@@ 0390 hurtPlayer, HSHOOT, AIMAT, attack
function hurtPlayer(d,fx,fz,cause){
 if(FIGHT.downT>0)return;if(typeof ARMS!=='undefined'&&ARMS.dmgK){d*=ARMS.dmgK}if(typeof ARMS!=='undefined'&&ARMS.wear&&ARMS.wear.helmet)d*=.75;if(typeof ARMS!=='undefined'&&ARMS.armour>0){const a=Math.min(ARMS.armour,d*.75);ARMS.armour-=a;d-=a;if(ARMS.armour<=.5){ARMS.armour=0;if(ARMS.wear.vest){toast('Your '+ARMS.ARM[ARMS.wear.vest].n.toLowerCase()+' is shot to pieces',2.2);ARMS.wear.vest=null}}}FIGHT.hp-=d;FIGHT.hurtT=5;FIGHT.flash=.35;
 spray(player.position.x,player.position.y+1.3,player.position.z,fx,fz,6,1.1);
 if(FIGHT.hp<=0){FIGHT.hp=0;for(const a of FIGHT.actors)if(a.st==='fight'){a.st='calm';a.t=8}if(!die(cause||'beaten'))FIGHT.downT=3.2}
}
/* HSHOOT: shooting (and punching or stabbing) from the saddle. The shot aims where the camera looks, so dragging the view
   sideways fires sideways; the rider twists in the saddle toward the target while the horse keeps its pace. */
var HSHOOT={v:new THREE.Vector3()},AIMAT=null;   // AIMAT {x,z,c}: the spot (and person, if any) you tapped or clicked
function attack(){if(PEACE)return;if(typeof SNIPE!=='undefined'&&SNIPE.on&&!SNIPE._in){SNIPE._in=1;try{SNIPE.fire()}finally{SNIPE._in=0}return}const AM=AIMAT;AIMAT=null;
 const onH=!!(MODE&&MODE.name==='horse'&&MODE.H);
 if(FIGHT.w===0){if(!onH&&typeof polPinch==='function')polPinch();return}if(!onH&&typeof polSunRob==='function'&&polSunRob())return;
 if(FIGHT.w===0||car.driving||(MODE&&!onH)||pAnim.pose==='swim'||FIGHT.downT>0||FIGHT.cd>0||WHEEL.open)return;
 const now=t;
 const W=WEAPONS[FIGHT.w],p=player.position;FIGHT.cd=W.cd;pAnim.atk=.3;
 let hx=Math.sin(pAnim.head),hz=Math.cos(pAnim.head),best=null,bs=1e9;
 if(AM){const dx=AM.x-p.x,dz=AM.z-p.z,d=Math.hypot(dx,dz);if(d>.3){hx=dx/d;hz=dz/d}}
 else if(onH){pcam.getWorldDirection(HSHOOT.v);const l=Math.hypot(HSHOOT.v.x,HSHOOT.v.z);if(l>.2){hx=HSHOOT.v.x/l;hz=HSHOOT.v.z/l}}
 const cone=onH?Math.max(W.cone,W.k==='gun'?.5:1.3):W.cone,rng=W.range+(onH&&W.k!=='gun'?.8:0);
 if(onH){pAnim.hAim=Math.atan2(hx,hz);pAnim.hAimUntil=t+(W.k==='gun'?1.5:.7)}
 const look=o=>{const dx=o.x-p.x,dz=o.z-p.z,d=Math.hypot(dx,dz);if(d>rng||d<.01)return;const ang=Math.acos(Math.max(-1,Math.min(1,(dx*hx+dz*hz)/d)));if(ang>cone&&d>1.2)return;const sc=d*(1+ang*2.5);if(sc<bs){bs=sc;best=o}};
 if(AM&&AM.c){const d=Math.hypot(AM.c.x-p.x,AM.c.z-p.z);if(d<=rng||W.k==='gun'&&d<=60)best=AM.c}
 else if(AM&&W.k==='gun'){let bl=45;const line=o=>{const rx=o.x-p.x,rz=o.z-p.z,al=rx*hx+rz*hz;if(al<.5||al>bl)return;if(Math.abs(rx*hz-rz*hx)<.6){bl=al;best=o}};   // anyone standing in the line of fire
  for(const a of FIGHT.actors)if(a.st!=='down')line({x:a.x,z:a.z,a});for(const c of crowdNear(p.x,p.z,45))line(c)}
 else{for(const a of FIGHT.actors)if(a.st!=='down')look({x:a.x,z:a.z,a});
 for(const c of crowdNear(p.x,p.z,rng))look(c)}
 if(W.k==='gun'){
  try{polShotLine(p.x,p.z,hx,hz,best?Math.hypot(best.x-p.x,best.z-p.z):W.range||45)}catch(_){}
  if(ARMS.fire(hx,hz,best))return;
  /* at a gallop the horse spoils the aim: now and then the shot goes a little wide of the target */
  if(!AM&&onH&&best&&Math.random()<Math.max(0,Math.abs(MODE.H.v||0)-11)/30){const j=(Math.random()<.5?-1:1)*(.05+Math.random()*.07),c=Math.cos(j),sj=Math.sin(j),dx=best.x-p.x,dz=best.z-p.z,d=Math.hypot(dx,dz)||1;hx=(dx*c-dz*sj)/d;hz=(dx*sj+dz*c)/d;best=null}
  let ex=p.x+hx*40,ez=p.z+hz*40,ey=1.3;
  if(best){const dx=best.x-p.x,dz=best.z-p.z,d=Math.hypot(dx,dz);hx=dx/d;hz=dz/d;
   // walls and trees stop the shot
   for(let s=1;s<d;s+=.8)if(pushOutB(p.x+hx*s,p.z+hz*s,.05)){best=null;ex=p.x+hx*s;ez=p.z+hz*s;break}
   if(best){ex=best.x;ez=best.z}}
  else for(let s=1;s<40;s+=.8)if(pushOutB(p.x+hx*s,p.z+hz*s,.05)){ex=p.x+hx*s;ez=p.z+hz*s;break}
  {const vh=dmgShot(p.x,p.z,hx,hz,best?Math.hypot(best.x-p.x,best.z-p.z):Math.hypot(ex-p.x,ez-p.z));if(vh){best=null;ex=vh[0];ez=vh[1];ey=1}}
  if(typeof DOG!=='undefined'&&DOG.list){const L=Math.hypot(ex-p.x,ez-p.z);let hd=null,hb=L;
   for(const d of DOG.list){if(!d.on||d.dead||d.pet)continue;const rx=d.x-p.x,rz=d.z-p.z,al=rx*hx+rz*hz;if(al<.5||al>hb+.4)continue;
    if(Math.abs(rx*hz-rz*hx)<.7*d.s+.15){hd=d;hb=al}}
   if(hd){best=null;ex=hd.x;ez=hd.z;ey=.45;dmgDogDown(hd,hx,hz);crime('vandal',hd.x,hd.z)}}
  pAnim.head=Math.atan2(hx,hz);if(onH){pAnim.hAim=pAnim.head;pAnim.hAimUntil=t+1.5;if(!MODE.H.shy){MODE.H.shy=1;MODE.H.v*=.8}}
  const sx=p.x+hx*.55,sz=p.z+hz*.55,a=FIGHT.tracer.geometry.attributes.position;a.setXYZ(0,sx,p.y+1.38,sz);a.setXYZ(1,ex,gy(ex,ez)+ey,ez);a.needsUpdate=true;FIGHT.tracer.visible=true;FIGHT.tracerT=.06;
  if(!best){FIGHT.puff.position.set(ex,gy(ex,ez)+ey*.6,ez);FIGHT.puff.visible=true;FIGHT.puffT=.15}
  if(best){const t=best.a||promote(best);if(t)hitActor(t,ARMS.hitW(W,Math.hypot(best.x-p.x,best.z-p.z)),hx,hz)}ARMS.spent();
  FIGHT.noise={x:p.x,z:p.z,r:45,t:now};if(t-CRIME.gunT>4){CRIME.gunT=t;crime('gunfire',p.x,p.z)}scare(p.x,p.z,30,26,10);return}
 if(best){FIGHT.noise={x:p.x,z:p.z,r:12,t:now};const dx=best.x-p.x,dz=best.z-p.z,d=Math.hypot(dx,dz)||1;pAnim.head=Math.atan2(dx,dz);if(onH)pAnim.hAim=pAnim.head;const t=best.a||promote(best);if(t)hitActor(t,W,dx/d,dz/d);scare(p.x,p.z,10,7,9)}
}
//@@ 0410 stepFight, EBARS, drawBars
function stepFight(dt){sepActors();ARMS.step(dt);
 FIGHT.cd=Math.max(0,FIGHT.cd-dt);FIGHT.tip=Math.max(0,FIGHT.tip-dt);FIGHT.flash=Math.max(0,FIGHT.flash-dt);if(pAnim.atk>0)pAnim.atk=Math.max(0,pAnim.atk-dt);
 if(FIGHT.tracerT>0&&(FIGHT.tracerT-=dt)<=0)FIGHT.tracer.visible=false;
 if(FIGHT.puffT>0){FIGHT.puffT-=dt;FIGHT.puff.scale.setScalar(1+(.15-FIGHT.puffT)*8);if(FIGHT.puffT<=0)FIGHT.puff.visible=false}
 if(!ISL.crowd||!BLOOD.pts)return;   // no crowd (the island failed to load): the timers above still have to run
 if(FIGHT.downT>0){if(!CRIME.state){FIGHT.downT-=dt;if(FIGHT.downT<=0)FIGHT.hp=Math.max(FIGHT.hp,SVC_GETUP)}}
 else{FIGHT.hurtT-=dt;if(FIGHT.hurtT<=0&&FIGHT.hp<SVC_REGEN)FIGHT.hp=Math.min(SVC_REGEN,FIGHT.hp+2.5*dt)}
 const p=player.position,C=ISL.crowd,AM=C.actorMesh.geometry,IA=AM.attributes.iA.array,IB=AM.attributes.iB.array,IP=AM.attributes.iP.array;let n=0;
 const FM=C.fightMesh.geometry,FA=FM.attributes.iA.array,FB=FM.attributes.iB.array,FP=FM.attributes.iP.array;let nf=0;
 /* 2.18: while you drive, player.position stays where you got in: 'far away' is judged from the car instead */
 const FX=car.driving?car.x:p.x,FZ=car.driving?car.z:p.z;
 for(const a of FIGHT.actors.slice()){
  if(a.st==='down'||a.cop)continue;
  if(a.st==='calm'&&(a.t-=dt)<=0&&Math.hypot(a.x-FX,a.z-FZ)>70){const s=a.src,h=!s?a:s.kind==='w'?crowdWalker(s.i):s;if(Math.hypot(h.x-FX,h.z-FZ)>70){demote(a);continue}a.t=2}   /* 2.18: no src (a rider or jetty person): judged where they stand */
  const dx=a.x-p.x,dz=a.z-p.z,d=Math.hypot(dx,dz)||1;let vx=0,vz=0,sp=0;
  if(a.punchT>0)a.punchT-=dt;if(a.barT>0)a.barT-=dt;
  if(a.stun>0){a.stun-=dt;a.dx=-dx/d;a.dz=-dz/d}
  else if(a.st==='flee'){a.t-=dt;a.wa+=(Math.random()-.5)*dt*2;vx=dx/d+Math.cos(a.wa)*.45;vz=dz/d+Math.sin(a.wa)*.45;sp=a.run*(d>45?.6:1);if(a.t<=0){a.st='calm';a.t=10}}
  else if(a.st==='fight'){a.t-=dt;
   if(car.driving||MODE||FIGHT.downT>0||a.t<=0||d>28){a.st='flee';a.t=6}
   else{if(d>1.1){vx=-dx/d;vz=-dz/d;sp=d>4?4.6:1.8}else{a.dx=-dx/d;a.dz=-dz/d}
    a.cool-=dt;if(d<=1.45&&a.cool<=0){a.cool=1.1+Math.random()*.6;a.punchT=.28;a.hand=a.hand?0:1;hurtPlayer(2+Math.random()*2,-dx/d,-dz/d)}}}
  else if(a.cov){const cx=a.cov[0]-a.x,cz=a.cov[1]-a.z,cd=Math.hypot(cx,cz);if(cd>.35&&(a.covT-=dt)>0){vx=cx/cd;vz=cz/cd;sp=a.run*.85}else{a.dx=a.cov[2];a.dz=a.cov[3]}}   /* 2.33: running for cover from the rain, then waiting it out */
  else{a.wa+=(Math.random()-.5)*dt;vx=Math.cos(a.wa);vz=Math.sin(a.wa);sp=1.1}
  if(sp>0){const l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;const nx=a.x+vx*sp*dt,nz=a.z+vz*sp*dt;
   if(!blocked(nx,nz)){a.x=nx;a.z=nz}else if(!blocked(nx,a.z))a.x=nx;else if(!blocked(a.x,nz))a.z=nz;else{const o=pushOutB(a.x,a.z,.5);if(o){a.x+=o[0]*.3;a.z+=o[1]*.3}const s=(a.ph<.5?1:-1)*sp*dt,px=a.x-vz*s,pz=a.z+vx*s;if(!blocked(px,pz)){a.x=px;a.z=pz}else a.wa+=1.7+Math.random()}
   a.dx=vx;a.dz=vz}
  {const h=heightAt(a.x,a.z);a.y=(h<0?islandElev(a.x,a.z):h)+.02}a.spd=sp;
  const fp=a.stun>0?2:a.st==='fight'&&d<=2.2?(a.punchT>0?1:0):-1;   // fight sheet frame, or -1 to walk/run
  const asc=a.src&&a.src.kind==='w'?C.wScale[a.src.i]:.97;
  if(fp>=0&&nf<32){FA[nf*3]=a.x;FA[nf*3+1]=a.y;FA[nf*3+2]=a.z;FB[nf*3]=a.dx;FB[nf*3+1]=0;FB[nf*3+2]=a.dz;FP[nf*4]=a.ph;FP[nf*4+1]=fp;FP[nf*4+2]=a.look;FP[nf*4+3]=asc;
   {const PZ=FIGHT.pz||(FIGHT.pz=new Float32Array(32)),pt=a.punchT>0?a.punchT:0,ext=pt>0?(pt>.2?(.28-pt)/.08:pt/.2):0,wind=pt<=0&&a.st==='fight'&&d<=1.8&&a.cool<.24?-(1-Math.max(0,a.cool)/.24):0;PZ[nf]=ext>0?Math.min(1,ext)+(a.hand?4:0):wind+(wind<0&&!a.hand?4:0)}nf++}
  else if(n<64){IA[n*3]=a.x;IA[n*3+1]=a.y;IA[n*3+2]=a.z;IB[n*3]=a.dx;IB[n*3+1]=0;IB[n*3+2]=a.dz;IP[n*4]=a.ph;IP[n*4+1]=sp;IP[n*4+2]=a.look;IP[n*4+3]=asc;n++}
 }
 AM.instanceCount=n;AM.attributes.iA.needsUpdate=AM.attributes.iB.needsUpdate=AM.attributes.iP.needsUpdate=true;
 FM.instanceCount=nf;FM.attributes.iA.needsUpdate=FM.attributes.iB.needsUpdate=FM.attributes.iP.needsUpdate=true;
  stepBlood(dt);try{survStep(dt);BTRK.step(dt)}catch(e){console.warn('surv/btrk',e)}
// HUD
 const hp=document.getElementById('hpBar');if(hp){hp.style.width=Math.round(FIGHT.hp)+'%';hp.style.background=FIGHT.hp<30?'#e8372c':'#3fbf5a'}
 const fl=document.getElementById('hurt');if(fl)fl.style.opacity=(FIGHT.flash/.35*.5).toFixed(2);
}
const EBARS=[];
function drawBars(){
 const el=document.getElementById('ebars');if(!el||!ISL.crowd)return;
 if(!EBARS.length)for(let i=0;i<6;i++){const b=document.createElement('div');b.className='ebar';b.innerHTML='<s></s>';el.appendChild(b);EBARS.push(b)}
 const cm=curCam(),W=FRW,H=FRH,p=player.position;let k=0;
 if(where==='island'&&!car.driving)for(const a of FIGHT.actors){if(k>=6)break;if(a.st==='down'||!(a.st==='fight'||a.barT>0)||Math.hypot(a.x-p.x,a.z-p.z)>30)continue;
  _v.set(a.x,a.y+2.5,a.z).project(cm);if(_v.z>1||_v.z<-1)continue;const b=EBARS[k++];b.style.display='block';
  b.style.transform=`translate(${Math.round((_v.x+1)/2*W)}px,${Math.round((1-_v.y)/2*H)}px)`;b.firstChild.style.width=Math.max(0,Math.round(a.hp))+'%'}
 for(;k<6;k++)EBARS[k].style.display='none';
}
