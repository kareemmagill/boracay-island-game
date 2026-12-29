// People thrown through the air by a crash or a blast.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0990 PRAG, die (more), on respawn, RAG, dmgDogDown
// ---- ragdolls: a car (or a blast) throws the person: one rigged 3D figure flies, spins and tumbles, its limbs flail on
// damped springs, bounces and slides along the ground (walls stop it), then lies sprawled. The knocked-down body sprite stays
// hidden while the figure is there; past 6 figures, or far from the camera, the oldest hands back to that sprite.
/* PRAG: killed by a blast, the player's own figure becomes a ragdoll, flung away from the blast centre, tumbling with limbs
   flailing, bouncing and sliding (walls stop it), then lying sprawled. The whole game drops into slow motion (about 0.22x for
   2.7 s of real time, then eases back), the picture loses some colour, the camera circles the flying body (and stays on it until respawn), and the
   HOLIDAY OVER card waits until the slow motion is over. PRAG.scale(realDt) gives the main loop its time scale. */
var PRAG={on:false,arm:false,ts:1,sdt:0,T:0,H:2.7,k:null,bx:0,bz:0,bt:-1e9,fq:null,f0:null,a0:0,
 _v:new THREE.Vector3(),_l:new THREE.Vector3(),_f:new THREE.Vector3(),
 scale(rd){if(!this.on){this.ts=1;this.sdt=rd;return 1}
  this.T+=rd;const T=this.T,H=this.H;let s=T<.12?1-(T/.12)*.78:T<H?.22:T<H+.7?.22+.78*((T-H)/.7):1;this.ts=s;this.sdt=rd*s;
  if(this.fq&&T>=H-.15){const a=this.fq;this.fq=null;this.f0.apply(null,a);CRIME.stT=0;if(this.after){const f=this.after;this.after=null;f()}}
  const c=R&&R.domElement;if(c){const want=s<.995?'saturate('+(.4+.6*(s-.22)/.78).toFixed(2)+') contrast(1.07)':'';if(c.style.filter!==want)c.style.filter=want}
  return s},
 start(px,pz){const R0=Math.random,fresh=performance.now()-this.bt<600;let ux,uz,d;
  if(fresh){const dx=px-this.bx,dz=pz-this.bz;d=Math.hypot(dx,dz);if(d<.3){const a=R0()*6.283;ux=Math.cos(a);uz=Math.sin(a)}else{ux=dx/d;uz=dz/d}}
  else{d=2;ux=-Math.sin(pAnim.head||0);uz=-Math.cos(pAnim.head||0)}
  const sp=9+Math.max(0,4.5-Math.min(d,4.5))*1.6,g=gy(px,pz);
  this.k={x:px,z:pz,y:g+.95,vx:ux*sp+(R0()-.5)*2,vz:uz*sp+(R0()-.5)*2,vy:8.5+R0()*3.5,
   yaw:Math.atan2(ux,uz),pit:0,rol:0,wy:(R0()-.5)*9,wx:-(5+R0()*4),wz:(R0()-.5)*8,T:0,rest:0,ground:false,
   L:[0,1,2,3].map(()=>({x:0,z:0,vx:0,vz:0,tx:0,tz:0})),retgt:0,
   spr:[-(1+R0()*.6),1+R0()*.6,-(.15+R0()*.35),.15+R0()*.35],sprx:[(R0()-.5)*1.6,(R0()-.5)*1.6,(R0()-.5)*.6,(R0()-.5)*.6]};
  this.on=true;this.T=0;this.ts=1;
  const cp=typeof pcam!=='undefined'?pcam.position:null;this.a0=cp?Math.atan2(cp.x-px,cp.z-pz):0;
  if(typeof DMG!=='undefined'){DMG.flash=Math.max(DMG.flash||0,1);DMG.shake=Math.max(DMG.shake||0,1.4)}
  player.position.set(px,g,pz)},
 stop(){if(this.after){const f=this.after;this.after=null;try{f()}catch(e){}}   /* never lose the day's score */
  if(!this.on&&!this.fq)return;this.on=false;this.fq=null;this.ts=1;this.k=null;
  const c=R&&R.domElement;if(c)c.style.filter='';
  for(const key in PL3D.v){const M=PL3D.v[key];M.man.rotation.order='XYZ';M.man.position.set(0,0,0)}},
 phys(dt){const k=this.k,Rn=Math.random;if(k.rest>1.2)return;k.T+=dt;
  k.vy-=24*dt;let nx=k.x+k.vx*dt,nz=k.z+k.vz*dt;
  if(blocked(nx,nz)){k.vx*=-.3;k.vz*=-.3;k.wy+=(Rn()-.5)*6;nx=k.x;nz=k.z;if(bleeds(k.a))splat(k.x,k.z,.15,.5)}
  k.x=nx;k.z=nz;k.y+=k.vy*dt;k.yaw+=k.wy*dt;k.pit+=k.wx*dt;k.rol+=k.wz*dt;
  const g=gy(k.x,k.z),ext=.15+.8*Math.abs(Math.cos(k.pit))*Math.abs(Math.cos(k.rol));k.ground=k.y-ext<=g+.02;
  if(k.ground){k.y=g+ext;
   if(k.vy<-1.5){k.vy=-k.vy*.32;k.wx*=.6;k.wz*=.6;k.wy*=.7;splat(k.x,k.z,.12+Rn()*.12,.6);for(const l of k.L){l.vx+=(Rn()-.5)*14;l.vz+=(Rn()-.5)*14}}else k.vy=0;
   const f=Math.exp(-5*dt);k.vx*=f;k.vz*=f;k.wy*=Math.exp(-4*dt);
   if(k.vy===0){const tp=k.pit%(2*Math.PI),fl=Math.round((tp-Math.PI/2)/Math.PI)*Math.PI+Math.PI/2;k.wx+=((fl-tp)*40-k.wx*8)*dt;
    const tr=k.rol%(2*Math.PI),rl=Math.round(tr/Math.PI)*Math.PI;k.wz+=((rl-tr)*40-k.wz*8)*dt;
    if(Math.hypot(k.vx,k.vz)<.25&&Math.abs(k.wx)<.3&&Math.abs(k.wz)<.3&&k.T>.8)k.rest+=dt;else k.rest=0}}
  if((k.retgt-=dt)<=0&&!k.ground){k.retgt=.09+Rn()*.1;for(const l of k.L){l.tx=(Rn()-.5)*4.4;l.tz=(Rn()-.5)*3}}
  for(let i=0;i<4;i++){const l=k.L[i],st=k.ground&&k.vy===0,tx=st?k.sprx[i]:l.tx,tz=st?k.spr[i]:l.tz;
   l.vx+=((tx-l.x)*70-l.vx*7)*dt;l.vz+=((tz-l.z)*70-l.vz*7)*dt;l.x+=l.vx*dt;l.z+=l.vz*dt}
  if(k.rest>1.2)splat(k.x,k.z,.3,.9+Rn()*.3)},
 pose(){const k=this.k;if(!k)return false;const M=PL3D.v.none;if(!M)return false;
  let dt=Math.min(this.sdt||0,.05);while(dt>0){const h=Math.min(dt,1/60);this.phys(h);dt-=h}
  if(PL3D.cur!==M){if(PL3D.cur)PL3D.cur.g.visible=false;M.g.visible=true;PL3D.cur=M}
  pSprite.visible=false;if(SPR.blob)SPR.blob.visible=false;
  const P=player.position;P.x=k.x;P.z=k.z;P.y=gy(k.x,k.z);
  const {man,body,legs,arms}=M;man.rotation.order='YXZ';man.position.set(0,k.y-P.y,0);man.rotation.set(k.pit,k.yaw,k.rol);
  body.rotation.set(0,0,0);body.position.set(0,-.95,0);M.fig.still=true;const lim=[arms[0],arms[1],legs[0],legs[1]];for(let i=0;i<4;i++){const l=k.L[i];lim[i].rotation.set(l.x,0,l.z);if(i<2)arms[i].elbow.rotation.set(-Math.min(1.9,.25+Math.abs(l.x)*.5),0,0);else legs[i-2].knee.rotation.set(Math.min(1.6,.12+Math.abs(l.x)*.7),0,0)}
  M.rig.pose();return true},
 cam(c){const k=this.k;if(!this.on||!k||!c)return;const T=this.T,H=this.H,w0=Math.min(1,T/.3);
  const w=w0*w0*(3-2*w0),g=gy(k.x,k.z),a=this.a0+Math.min(T,H)*.6+Math.max(0,T-H)*.12;let r=6.2,px,pz;
  for(;r>2.4;r-=.6){px=k.x+Math.sin(a)*r;pz=k.z+Math.cos(a)*r;if(!blocked(px,pz))break}
  const py=Math.max(g+1.1,k.y+1.3);c.getWorldDirection(this._f);this._l.copy(c.position).addScaledVector(this._f,10);
  c.position.lerp(this._v.set(px,py,pz),w);this._l.lerp(this._v.set(k.x,k.y,k.z),w);c.lookAt(this._l)}};
{const d0=die;die=function(cause,o){
  if(cause!=='blast'||CRIME.state||where!=='island')return d0.apply(this,arguments);
  const src=MODE&&MODE.focus?MODE.focus:player.position,px=src.x,pz=src.z;PRAG.arm=true;let r;
  try{r=d0.apply(this,arguments)}finally{PRAG.arm=false}
  if(r)PRAG.start(px,pz);else if(PRAG.fq){const a=PRAG.fq;PRAG.fq=null;PRAG.f0.apply(null,a);if(PRAG.after){const f=PRAG.after;PRAG.after=null;f()}}
  return r}}
{const f0=fate;PRAG.f0=f0;fate=function(){if(PRAG.arm){PRAG.fq=[].slice.call(arguments);return}return f0.apply(this,arguments)}}
CRIME.on('respawn',()=>PRAG.stop());
const RAG={list:[],max:6,pool:{},
 make(look,ph){const cop=typeof look==='string',q=RAG.pool[look]||(RAG.pool[look]=[]);let r=q.pop();
  if(!r){const P=cop?copModel(false,+look.slice(3)||0):personModel(crowdLook(LOOKS[look%LOOKS.length]));P.body.position.y=-.95;const rig=rigModel(P.g);rig.mesh.userData.noCut=1;rig.mesh.castShadow=true;r={P,rig,look}}
  r.rig.seed.value=ph>=0?ph:-1;scene.add(r.rig.mesh);return r},
 free(r){scene.remove(r.rig.mesh);(RAG.pool[r.look]||(RAG.pool[r.look]=[])).push(r)},
 sync(){const C=ISL.crowd;if(!C)return;const B=C.bodies,A=B.C.array;
  FIGHT.bodies.forEach((b,i)=>{if(b.rag){A[i*3]=1e6;A[i*3+1]=-1000;A[i*3+2]=1e6}else{A[i*3]=b.x;A[i*3+1]=b.y+.24;A[i*3+2]=b.z}});B.C.needsUpdate=true},
 start(a,vx,vz,sp,up){
  if(a.rag||FIGHT.bodies.indexOf(a)<0)return;
  if(RAG.list.length>=RAG.max)RAG.end(RAG.list[0]);
  const m=RAG.make(a.cop?'cop'+(a.vk||0):a.look|0,a.cop?-1:a.ph),R=Math.random,g=gy(a.x,a.z),yaw=Math.atan2(vx,vz);
  const k={a,m,x:a.x,z:a.z,y:g+.95,vx:vx*.85+(R()-.5)*1.5,vz:vz*.85+(R()-.5)*1.5,vy:Math.min(11,(up||2)+sp*.38),
   yaw,pit:0,rol:0,wy:(R()-.5)*5,wx:-(sp*.55+2+R()*2),wz:(R()-.5)*6,T:0,rest:0,ground:false,
   L:[0,1,2,3].map(()=>({x:0,z:0,vx:0,vz:0,tx:0,tz:0})),retgt:0,
   spr:[-(1+R()*.6),1+R()*.6,-(.15+R()*.35),.15+R()*.35],sprx:[(R()-.5)*1.6,(R()-.5)*1.6,(R()-.5)*.6,(R()-.5)*.6]};
  k.cop=!!a.cop;a.rag=k;RAG.list.push(k);RAG.sync();RAG.pose(k)},
 // a swimmer hit by a boat: knocked up and over, tumbling, a splash, then floating face down in the blood slick
 swimLooks:null,
 startSea(x,z,ux,uz,sp,i){
  if(!RAG.swimLooks){RAG.swimLooks=LOOKS.map((L,j)=>L.topKind==='none'||L.topKind==='bikini'||L.bottomKind==='trunks'?j:-1).filter(j=>j>=0);if(!RAG.swimLooks.length)RAG.swimLooks=[0]}
  if(RAG.list.length>=RAG.max)RAG.end(RAG.list[0]);
  const R=Math.random,m=RAG.make(RAG.swimLooks[(i|0)%RAG.swimLooks.length]),v=Math.min(sp,14);
  const k={sea:true,si:i|0,a:null,m,x,z,y:.3,vx:ux*v*.55+(R()-.5),vz:uz*v*.55+(R()-.5),vy:Math.min(8,3+v*.4),
   yaw:Math.atan2(ux,uz),pit:0,rol:0,wy:(R()-.5)*5,wx:-(v*.5+2+R()*2),wz:(R()-.5)*5,T:0,rest:0,ground:false,
   L:[0,1,2,3].map(()=>({x:0,z:0,vx:0,vz:0,tx:0,tz:0})),retgt:0};
  RAG.list.push(k);RAG.pose(k);return k},
 end(k){const i=RAG.list.indexOf(k);if(i>=0)RAG.list.splice(i,1);
  if(k.sea){RAG.free(k.m);seaFloat(k.x,k.z,k.yaw,k.si);return}
  if(k.cop&&k.a.dead){const S=POLICE;k.a.rag=null;k.a.x=k.x;k.a.z=k.z;
   if(k.rest>1.2){const cp=S.corpses.length>=6?S.corpses.shift():null;if(cp){scene.remove(cp.r.mesh);cp.r.mesh.geometry.dispose();cp.r.mesh.material.dispose()}S.corpses.push({r:k.m.rig,x:k.x,z:k.z})}
   else{RAG.free(k.m);copCorpse(k.a,k.x,k.z)}return}
  RAG.free(k.m);if(k.a.rag===k){k.a.rag=null;k.a.x=k.x;k.a.z=k.z;k.a.y=gy(k.x,k.z);
   k.a.bodyYaw=k.yaw+(k.pit<0?Math.PI:0)}RAG.sync()},
 pose(k){const P=k.m.P;P.g.position.set(k.x,k.y,k.z);P.g.rotation.set(k.pit,k.yaw,k.rol,'YXZ');
  const lim=[P.arms[0],P.arms[1],P.legs[0],P.legs[1]];for(let i=0;i<4;i++)lim[i].rotation.set(k.L[i].x,0,k.L[i].z);k.m.rig.pose()},
 step(dt){
  if(!RAG.list.length)return;dt=Math.min(dt,.05);const fx=focus.x,fz=focus.z;
  for(let n=RAG.list.length-1;n>=0;n--){const k=RAG.list[n];
   if(k.sea){if(Math.hypot(k.x-fx,k.z-fz)>140){RAG.end(k);continue}
    k.T+=dt;k.vy-=22*dt;k.x+=k.vx*dt;k.z+=k.vz*dt;k.y+=k.vy*dt;k.yaw+=k.wy*dt;k.pit+=k.wx*dt;k.rol+=k.wz*dt;
    if((k.retgt-=dt)<=0){k.retgt=.09+Math.random()*.1;for(const l of k.L){l.tx=(Math.random()-.5)*4.4;l.tz=(Math.random()-.5)*3}}
    for(const l of k.L){l.vx+=((l.tx-l.x)*70-l.vx*7)*dt;l.vz+=((l.tz-l.z)*70-l.vz*7)*dt;l.x+=l.vx*dt;l.z+=l.vz*dt}
    if(k.y<=.2&&k.vy<0&&k.T>.15){const v=Math.hypot(k.vx,k.vz);seaSplash(k.x,k.z,14+Math.min(16,v*2|0),2+v*.3);RAG.end(k);continue}
    RAG.pose(k);continue}
   if((k.cop&&k.a.dead?false:FIGHT.bodies.indexOf(k.a)<0)||k.a.rag!==k||Math.hypot(k.x-fx,k.z-fz)>140){RAG.end(k);continue}
   if(k.rest>1.2)continue;                                     // settled: the figure just lies there
   k.T+=dt;const R=Math.random;
   // body: gravity, spin, a bounce on the ground, sliding friction, walls
   k.vy-=24*dt;let nx=k.x+k.vx*dt,nz=k.z+k.vz*dt;
   if(blocked(nx,nz)){k.vx*=-.3;k.vz*=-.3;k.wy+=(R()-.5)*6;nx=k.x;nz=k.z;if(bleeds(k.a))splat(k.x,k.z,.15,.5)}
   k.x=nx;k.z=nz;k.y+=k.vy*dt;k.yaw+=k.wy*dt;k.pit+=k.wx*dt;k.rol+=k.wz*dt;
   const g=gy(k.x,k.z),ext=.15+.8*Math.abs(Math.cos(k.pit))*Math.abs(Math.cos(k.rol));
   k.ground=k.y-ext<=g+.02;
   if(k.ground){k.y=g+ext;
    if(k.vy<-1.5){k.vy=-k.vy*.32;k.wx*=.6;k.wz*=.6;k.wy*=.7;if(bleeds(k.a))splat(k.x,k.z,.12+R()*.12,.6);for(const l of k.L){l.vx+=(R()-.5)*14;l.vz+=(R()-.5)*14}}
    else k.vy=0;
    const f=Math.exp(-5*dt);k.vx*=f;k.vz*=f;k.wy*=Math.exp(-4*dt);
    if(k.vy===0){                                            // sliding to a stop: fall flat on the back or the front
     const tp=k.pit%(2*Math.PI),fl=Math.round((tp-Math.PI/2)/Math.PI)*Math.PI+Math.PI/2;k.wx+=((fl-tp)*40-k.wx*8)*dt;
     const tr=k.rol%(2*Math.PI),rl=Math.round(tr/Math.PI)*Math.PI;k.wz+=((rl-tr)*40-k.wz*8)*dt;
     if(Math.hypot(k.vx,k.vz)<.25&&Math.abs(k.wx)<.3&&Math.abs(k.wz)<.3&&k.T>.8)k.rest+=dt;else k.rest=0}}
   // limbs: damped springs chasing a flail target in the air, a sprawl on the ground
   if((k.retgt-=dt)<=0&&!k.ground){k.retgt=.09+R()*.1;for(const l of k.L){l.tx=(R()-.5)*4.4;l.tz=(R()-.5)*3}}
   for(let i=0;i<4;i++){const l=k.L[i],tx=k.ground&&k.vy===0?k.sprx[i]:l.tx,tz=k.ground&&k.vy===0?k.spr[i]:l.tz;
    l.vx+=((tx-l.x)*70-l.vx*7)*dt;l.vz+=((tz-l.z)*70-l.vz*7)*dt;l.x+=l.vx*dt;l.z+=l.vz*dt}
   if(k.rest>1.2){k.a.x=k.x;k.a.z=k.z;if(bleeds(k.a)&&!k.bled){k.bled=1;splat(k.x,k.z,.3,.9+R()*.3)}}
   k.a.x=k.x;k.a.z=k.z;RAG.pose(k);if(k.rest>1.2&&k.cop&&k.a.dead)RAG.end(k)}}
};
function dmgDogDown(d,ux,uz,soft){d.dead=1;d.pet=false;d.atk=null;d.st='side';d.t=1e9;d.sd=Math.random()<.5?1:-1;d.v=0;d.buddy=null;if(!soft){spray(d.x,d.y+.5,d.z,ux,uz,10,1.2);splat(d.x,d.z,.2,.6)}DMG.stats.dogs++}
