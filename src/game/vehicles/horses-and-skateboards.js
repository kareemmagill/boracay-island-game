// Horses and skateboards: finding, riding and falling off them.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1330 HTHROW, thrown off a horse

/* thrown off a horse: any moving car or truck that reaches the horse (traffic, police cars, a parked-then-driven player car) throws the rider off,
   away from the car, hurt by the impact speed, knocked down for a moment; the horse bolts */
var HTHROW={cd:0};
setInterval(()=>{try{if(HTHROW.cd>0){HTHROW.cd-=.05;return}
 if(!MODE||MODE.name!=='horse'||typeof RIDES==='undefined'||!RIDES.H||CRIME.state)return;const h=RIDES.H;
 const L=[];if(typeof TRAF!=='undefined')for(const o of TRAF.list)L.push([o.x,o.z,Math.abs(o.v||0)]);
 if(typeof POLICE!=='undefined'&&POLICE.cars)for(const c of POLICE.cars)if(c.x!=null)L.push([c.x,c.z,Math.hypot(c.vx||0,c.vz||0)||Math.abs(c.v||c.sp||0)]);
 for(const [x,z,v] of L){const dx=h.x-x,dz=h.z-z,d=Math.hypot(dx,dz);if(d>2.7||v<2.5)continue;
  const ux=dx/(d||1),uz=dz/(d||1);if(MODE.exit)MODE.exit(true);
  const th=3+Math.min(6,v*.35);let px=h.x+ux*th,pz=h.z+uz*th;const f=findClear(px,pz,8);if(f){px=f[0];pz=f[1]}
  player.position.set(px,heightAt(px,pz),pz);focus.set(px,Math.max(0,heightAt(px,pz)),pz);
  h.st='idle';h.v=0;h.t=6;h.x+=ux*2;h.z+=uz*2;horsePlace(h);
  const dmg=Math.min(90,10+v*4);hurtPlayer(dmg,ux,uz,'hit');if(!CRIME.state){FIGHT.downT=Math.max(FIGHT.downT,1.6);pAnim.walk=false}
  if(typeof SFX!=='undefined'&&SFX.play)try{SFX.play('crash',x,z)}catch(e){}
  const fr=document.getElementById('frame');if(fr){fr.classList.remove('shake');void fr.offsetWidth;fr.classList.add('shake')}
  if(typeof toast==='function'&&!CRIME.state)toast('Thrown off the horse!',1.8);HTHROW.cd=2;return}}catch(e){}},50);
//@@ 2480 RIDES
/* ---------- rides: horses on the beaches and skateboards lying about ----------
   Horses: a 13-bone rig each (one draw call + an outline shell), with walk / trot / gallop leg cycles, grazing and tail flicks;
   some are led up and down the sand by a handler. E (GET IN) next to one mounts it: MODE 'horse'. W/S or the stick up/down
   pick the pace, Shift (RUN) gallops, A/D steer; it wades into the shallows but refuses deep water.
   Skateboards: a few boards lie near D'Mall, the main road and the beach path. E picks one up: MODE 'skate'. W pushes,
   S drags a foot, A/D carve, Space (JUMP) ollies; sand bogs it down; a hard knock throws you off and the board rolls away. */
var RIDES={ready:false,tried:0,horses:[],boards:[],people:[],jumpWas:false,clopT:0,rollT:0};
//@@ 2500 rideWalker, rideWalkerAnim
/* a handler leading a horse: a crowd figure walking at its head */
function rideWalker(i){const P=personModel(LOOKS[(i*5+3)%LOOKS.length]),r=rigModel(P.g);r.mesh.userData.noCut=1;r.mesh.castShadow=true;r.P=P;scene.add(r.mesh);return r}
function rideWalkerAnim(w,x,z,head,moving,ph){const P=w.P,s=Math.sin(ph);
 P.g.position.set(x,gy(x,z),z);P.g.rotation.set(0,head,0);
 P.legs[0].rotation.x=moving?s*.5:0;P.legs[1].rotation.x=-P.legs[0].rotation.x;P.arms[1].rotation.x=moving?-s*.4:0;P.arms[0].rotation.x=-.9;P.arms[0].rotation.z=.15;
 w.pose()}
//@@ 2520 rideSand, rideClear, rideFind, rideShore, ridesInit, horseGround, horsePlace, boardPlace, rideNear, …
/* find spots */
function rideSand(x,z){return ISL.onSand?ISL.onSand(x,z):(islandElev(x,z)>.15&&islandElev(x,z)<1.6)}
function rideClear(x,z,r){return !pushOutB(x,z,r)&&islandElev(x,z)>.15&&roadTop(x,z)<-50&&!(typeof inDeck==='function'&&inDeck(x,z,.5))}
function rideFind(cx,cz,R,ok,n){let rs=7+n*13;const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 for(let i=0;i<300;i++){const r=Math.sqrt(rnd())*R,a=rnd()*6.283,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(ok(x,z))return[x,z]}return null}
function rideShore(x,z){const gx=islandElev(x+4,z)-islandElev(x-4,z),gz=islandElev(x,z+4)-islandElev(x,z-4),l=Math.hypot(gx,gz)||1;return[gx/l,gz/l]}   /* uphill (inland) */
function ridesInit(){
 if(RIDES.ready||!ISL.ready||!MAP.labels||!MAP.labels.length||where!=='island')return;
 if(++RIDES.tried>3)return;
 const lab=n=>MAP.labels.find(l=>l.n===n);
 /* horses: two led along White Beach, more standing or grazing; one or two at Bulabog and Puka */
 const HS=[['Station 1',1],['Station 2',0],['Station 2',1],['Station 3',0],['Bulabog',1],['Puka Beach',0],['Station 1',0],['Station 1',1],['Station 2',0],['Station 3',1],['Station 3',0]];   /* Kareem: more horses on the beach */
 HS.forEach(([n,led],i)=>{const L=lab(n);if(!L)return;
  const p=rideFind(L.x,L.z,160,(x,z)=>rideSand(x,z)&&islandElev(x,z)>.25&&islandElev(x,z)<1.4&&rideClear(x,z,2.2)&&!RIDES.horses.some(h=>Math.hypot(h.x-x,h.z-z)<12)&&crowdNear(x,z,2.5).length===0,i);
  if(!p)return;const [x,z]=p,[ix,iz]=rideShore(x,z),tx=-iz,tz=ix;   /* tx,tz: along the beach */
  const M=horseModel(HORSE_COATS[i%HORSE_COATS.length],HORSE_TACK[i%HORSE_TACK.length]);scene.add(M.mesh);
  const h={id:i,M,x,z,v:0,yaw:Math.atan2(-tz,tx),ph:Math.random(),graze:!led&&i%2===0,home:[x,z],st:'idle',t:Math.random()*5,y:0,walker:null,path:null,dir:1,own:null,tip:0};
  if(led){let a=null,b=null;for(let s=24;s>=8&&!(a&&b);s-=4){const ax=x+tx*s,az=z+tz*s,bx=x-tx*s,bz=z-tz*s;if(rideSand(ax,az)&&rideClear(ax,az,1.5)&&rideSand(bx,bz)&&rideClear(bx,bz,1.5)){a=[ax,az];b=[bx,bz]}}
   if(a){h.path=[a,b];h.st='led';h.walker=rideWalker(i);h.wph=0}}
  RIDES.horses.push(h);horsePlace(h)});
 /* Kareem: more bicycles and a couple of 4x4s parked on White Beach */
 try{const tb=VT.findIndex(q=>q.n==='bicycle'),t4=VT.findIndex(q=>q.n==='4x4'),bv=[];
  const put=(ti,n,cl,seed)=>{if(ti<0)return;const L=lab(n);if(!L)return;const T=VT[ti];
   const q=rideFind(L.x,L.z,140,(x,z)=>rideSand(x,z)&&islandElev(x,z)>.3&&rideClear(x,z,cl)&&!vehPush(x,z,cl)&&!RIDES.horses.some(h=>Math.hypot(h.x-x,h.z-z)<6)&&!bv.some(v=>Math.hypot(v.x-x,v.z-z)<cl*2)&&crowdNear(x,z,cl+.5).length===0,seed);
   if(!q)return;const [ix,iz]=rideShore(q[0],q[1]),v=addVeh(ti,Math.floor(seed%T.cols.length),q[0],q[1],Math.atan2(-ix,iz)+(seed%2?0:Math.PI),'parked');if(v)bv.push(v)};
  let sd=40;for(const n of ['Station 1','Station 2','Station 3'])for(let k=0;k<3;k++)put(tb,n,1.2,sd++);
  put(t4,'Station 1',3,60);put(t4,'Station 2',3,61);put(t4,'Station 3',3,62);RIDES.beachVeh=bv}catch(e){console.warn('beach vehicles',e)}
 /* skateboards: D'Mall (2), the main road kerb near D'Mall and Station 2, the beach path by Stations 1 and 2 */
 const DM=lab("D'Mall"),S1=lab('Station 1'),S2=lab('Station 2');let bi=0;
 const addB=(x,z)=>{const m=new THREE.Mesh(boardGeo(BOARD_COLS[bi%BOARD_COLS.length]),kitMat);m.castShadow=true;outline(m,30);scene.add(m);
  const b={id:bi++,m,x,z,yaw:(bi*2.4)%6.283,vx:0,vz:0,spin:0,held:false};RIDES.boards.push(b);boardPlace(b,0,0,0);return b};
 const flat=(x,z)=>!rideSand(x,z)&&rideClear(x,z,.9)&&!RIDES.boards.some(b=>Math.hypot(b.x-x,b.z-z)<20);
 if(DM){for(let k=0;k<2;k++){const p=rideFind(DM.x,DM.z,70,flat,20+k);if(p)addB(p[0],p[1])}}
 /* a kerb: off the road but within 3 m of it */
 const kerb=(x,z)=>{if(!flat(x,z))return false;for(let a=0;a<6.28;a+=.785)if(roadTop(x+Math.cos(a)*3,z+Math.sin(a)*3)>-50)return true;return false};
 for(const [L,R] of [[DM,260],[S2,260]])if(L){const p=rideFind(L.x,L.z,R,kerb,40+bi);if(p)addB(p[0],p[1])}
 /* the beach path: just inland of the sand */
 const path=(x,z)=>{if(!flat(x,z))return false;const [ix,iz]=rideShore(x,z);return rideSand(x-ix*5,z-iz*5)};
 for(const L of [S1,S2])if(L){const p=rideFind(L.x,L.z,150,path,60+bi);if(p)addB(p[0],p[1])}
 USES.unshift(rideUse);HINTS.unshift(rideHint);RIDES.ready=true;
 if(ISL.counts)ISL.counts.rides={horses:RIDES.horses.length,boards:RIDES.boards.length};
}
function horseGround(x,z){return Math.max(heightAt(x,z),-1.05)}
function horsePlace(h){const y=horseGround(h.x,h.z);h.y=y;const m=h.M.mesh;m.position.set(h.x,y,h.z);m.rotation.set(0,Math.atan2(Math.cos(h.yaw),-Math.sin(h.yaw)),0)}
function boardPlace(b,y,pitch,roll){const m=b.m;m.position.set(b.x,y!=null?y:gy(b.x,b.z),b.z);m.rotation.order='YZX';m.rotation.set(roll||0,b.yaw,pitch||0)}
/* what is within reach to ride */
function rideNear(){if(!RIDES.ready||MODE||car.driving||where!=='island'||FIGHT.downT>0||!player.visible||pAnim.pose==='swim')return null;
 const p=player.position;let best=null,bd=2.6;
 for(const h of RIDES.horses){if(h.dead)continue;const d=Math.hypot(h.x-p.x,h.z-p.z)-.6;if(d<bd){bd=d;best=h}}
 for(const b of RIDES.boards){if(b.held)continue;const d=Math.hypot(b.x-p.x,b.z-p.z);if(d<Math.min(bd,1.8)){bd=d;best=b}}
 return best}
function rideHint(){const o=rideNear();if(!o)return '';const tc=usedTouch||APP;return o.M?(tc?'Tap GET IN to ride the horse':'Press E to ride the horse'):(tc?'Tap GET IN to grab the skateboard':'Press E to grab the skateboard')}
function rideUse(){const o=rideNear();if(!o)return false;if(o.M)horseMount(o);else skateTake(o);return true}
/* ---- riding a horse ---- */
function horseSmall(x,z){const C=ISL.circ;if(!C)return false;const L=C.get(Math.floor(x/32)*100000+Math.floor(z/32));if(!L)return false;for(const c of L){if(c[2]>1.2)continue;if(Math.hypot(x-c[0],z-c[1])<c[2]+.6)return true}return false}
function horseMount(h){
 if(h.walker&&!h.taken){h.taken=true;crime('theft',h.x,h.z);if(h.walker)h.wFlee=1}
 h.st='ridden';h.own=true;const R=RIDES;R.H=h;
 if(typeof CAMX!=='undefined'){CAMX.hTop=false;if(CAMX.i>=1&&CAMX.i<=3)CAMX.set(0,true)}h.v=0;h.graze=false;
 MODE={name:'horse',H:h,focus:new THREE.Vector3(h.x,h.y+.9,h.z),yaw:h.yaw,camD:11.5,camH:4.2,speed:0,hint:'',step:horseStep,exit:horseExit};
 pAnim.pose='horse';pAnim.walk=false;pAnim.rd={k:'horse',g:0,ph:0,v:0,lean:0};
 if(typeof SFX!=='undefined'&&SFX.P&&SFX.P.neigh)try{SFX.P.neigh(h.x,h.z)}catch(_){}
 horseStep.call(MODE,0)}
function horseExit(force){const h=this.H;MODE=null;pAnim.pose=undefined;pAnim.rd=null;h.st='idle';h.v=0;h.t=4;RIDES.H=null;
 const lx=Math.cos(h.yaw+Math.PI/2),lz=-Math.sin(h.yaw+Math.PI/2);let x=h.x+lx*1.3,z=h.z+lz*1.3;if(blocked(x,z)){x=h.x-lx*1.3;z=h.z-lz*1.3}if(blocked(x,z)){x=h.x;z=h.z}
 player.position.set(x,0,z);player.visible=true;seaLand();pAnim.head=Math.atan2(Math.cos(h.yaw),-Math.sin(h.yaw));if(!force)chase.walkBehind=pAnim.head+Math.PI}
function horseStep(dt){const h=this.H;if(!h){MODE=null;return}
 const I=driveInput(),gal=!!K.shift,tc=usedTouch||APP;
 /* the pace: forward picks walk -> trot (-> gallop with sprint), back slows, stops and backs up slowly */
 h.hold=I.acc>0?(h.hold||0)+dt:0;let tgt=0;if(I.acc>0)tgt=gal?20:I.acc>.75&&h.hold>1.1?10:5.5*Math.max(.6,Math.min(1,I.acc/.75));else if(I.brk>0)tgt=h.v>.3?0:-1.6;
 const a=tgt>h.v?(h.v<5?5:h.v<11?6:4.5):(I.brk>0?12:7);h.v+=Math.sign(tgt-h.v)*Math.min(Math.abs(tgt-h.v),a*dt);
 const turn=(1.9-Math.min(1,Math.abs(h.v)/20)*.9)*I.steer*(Math.abs(h.v)<.3&&I.acc===0&&I.brk===0?.9:1);
 h.yaw-=turn*dt*(h.v<0?-1:1);if(Math.abs(h.v)<.3&&I.steer)h.v=Math.max(h.v,.6);   /* turning on the spot: a few steps */
 const fx=Math.cos(h.yaw),fz=-Math.sin(h.yaw);let nx=h.x+fx*h.v*dt,nz=h.z+fz*h.v*dt,refuse=false;
 /* deep water: it wades to the knees, no further */
 const nose=seaDepth(nx+fx*1.4*Math.sign(h.v||1),nz+fz*1.4*Math.sign(h.v||1));if(nose>.95&&!(seaDepth(h.x,h.z)>nose)){nx=h.x;nz=h.z;h.v*=.3;refuse=true}
 if(Math.abs(nx)>ISL.SX/2-60||Math.abs(nz)>ISL.SY/2-60){nx=h.x;nz=h.z;h.v=0}
 /* walls: three circles along the body */
 for(const k of [1.05,0,-1.05]){const px=nx+fx*k,pz=nz+fz*k;let o=pushOutB(px,pz,.55);
  /* tables, umbrellas, stalls and signs (small round obstacles): the horse barges straight through them with a clatter */
  if(o&&horseSmall(px,pz)){o=null;if(Math.abs(h.v)>1.5&&!(h.kickT>t)){h.kickT=t+.6;try{SFX.P.thud(px,pz)}catch(_){}try{for(let q=0;q<6;q++)seaFx(SEA_FX.disc,px+(Math.random()-.5),.3,pz+(Math.random()-.5),(Math.random()-.5)*3,2+Math.random()*2,(Math.random()-.5)*3,.5,.6,2)}catch(_){}h.v*=.85}}
  if(o){nx+=o[0];nz+=o[1];const hit=-(o[0]*fx+o[1]*fz)/(Math.hypot(o[0],o[1])||1);if(hit>.5)h.v*=Math.max(0,1-dt*8)}}
 /* vehicles */
 for(const v of VEH){if(Math.abs(v.x-nx)>8||Math.abs(v.z-nz)>8)continue;const T=VT[v.ti];for(const k of [.9,-.9]){const o=capsulePush(nx+fx*k,nz+fz*k,.5,v.x,v.z,v.yaw,T.len,T.wid);if(o){nx+=o[0];nz+=o[1];h.v*=.9}}}
 if(car.spawned&&!car.driving){const o=capsulePush(nx,nz,.6,car.x,car.z,car.yaw,car.P.len,car.P.wid);if(o){nx+=o[0];nz+=o[1];h.v*=.9}}
 h.x=nx;h.z=nz;horsePlace(h);horseAnim(h,dt);
 /* people in the way: shoved aside at a walk or trot, run down at a gallop */
 const sp=Math.abs(h.v);if(sp>2&&ISL.crowd){const ux=fx*Math.sign(h.v),uz=fz*Math.sign(h.v);
  const hit=(a,o)=>{if(sp>12.5){dmgRunOne(a,o,sp*.8,ux,uz);crime(a.cop?'copmurder':'hitrun',a.x,a.z,{victim:a});h.v*=.85}else dmgRunOne(a,o,Math.min(sp,3.9),ux,uz)};
  for(let i=FIGHT.actors.length-1;i>=0;i--){const a=FIGHT.actors[i];if(!a||a.st==='down'||Math.abs(a.x-h.x)>3||Math.abs(a.z-h.z)>3)continue;const o=capsulePush(a.x,a.z,.35,h.x,h.z,h.yaw,2.6,.8);if(o)hit(a,o)}
  for(const c of crowdNear(h.x,h.z,3)){const o=capsulePush(c.x,c.z,.3,h.x,h.z,h.yaw,2.6,.8);if(!o)continue;const a=promote(c);if(a)hit(a,o)}}
 /* the rider on the saddle */
 const M=h.M,rd=pAnim.rd||(pAnim.rd={k:'horse'});rd.k='horse';rd.g=horseGait(sp);rd.v=sp;rd.ph=h.ph;rd.bob=M.body.position.y-1.22;rd.pitch=M.body.rotation.x;
 rd.lean=(rd.lean||0)+(((I.steer||0))*Math.min(1,sp/8)*.25-(rd.lean||0))*Math.min(1,dt*5);
 player.position.set(h.x-fx*.05,h.y+M.body.position.y+.47-.92,h.z-fz*.05);player.visible=true;pAnim.head=Math.atan2(fx,fz);pAnim.walk=false;pAnim.pose='horse';
 this.focus.set(h.x,h.y+.9,h.z);this.yaw=h.yaw;this.speed=h.v;
 this.hint=refuse?'The horse won\'t go any deeper':Math.abs(h.v)<.5?(tc?'Stick up: walk, trot · GALLOP to gallop · GET OUT to get off':'W walk, trot · Shift gallop · A/D steer · E to get off'):'';
 /* hooves: a clop as each foot lands, softer on sand, splashier in the water */
 rideClops(h,dt);
}
function rideClops(h,dt){if(typeof SFX==='undefined'||!SFX.P||!SFX.P.clop)return;const G=HORSE_G[horseGait(Math.abs(h.v))];if(Math.abs(h.v)<.4){h.lp=null;return}
 const ph=h.ph;if(h.lp!=null)for(let i=0;i<4;i++){const p0=(h.lp+G.off[i])%1,p1=(ph+G.off[i])%1;if(p1<p0&&Math.abs(h.v)>0)try{SFX.P.clop(h.x,h.z,rideSand(h.x,h.z),islandElev(h.x,h.z)<-.2,Math.abs(h.v))}catch(_){}}h.lp=ph}
/* ---- the horses nobody is riding ---- */
function horsesIdle(dt){const fx0=focus.x,fz0=focus.z;
 for(const h of RIDES.horses){if(h.st==='ridden'||h.dead)continue;const far=Math.abs(h.x-fx0)>420||Math.abs(h.z-fz0)>420;h.M.mesh.visible=!far;if(h.walker)h.walker.mesh.visible=!far&&!h.wGone;if(far)continue;
  const near=Math.abs(h.x-fx0)<90&&Math.abs(h.z-fz0)<90;
  if(h.st==='led'&&h.path&&!h.taken){const tg=h.path[h.dir>0?0:1],dx=tg[0]-h.x,dz=tg[1]-h.z,d=Math.hypot(dx,dz);
   if(h.wait>0){h.wait-=dt;h.v=Math.max(0,h.v-dt*3)}else if(d<1.5){h.dir=-h.dir;h.wait=3+((h.id*3)%4)}
   else{const want=Math.atan2(-dz,dx);let da=want-h.yaw;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;h.yaw+=Math.max(-1.2*dt,Math.min(1.2*dt,da));h.v+=(1.5-h.v)*Math.min(1,dt*2)}
   const fx=Math.cos(h.yaw),fz=-Math.sin(h.yaw);
   /* a person standing in the way: wait for them */
   if(h.v>.2&&crowdNear(h.x+fx*2.4,h.z+fz*2.4,1.2).length){h.v=Math.max(0,h.v-dt*4)}
   h.x+=fx*h.v*dt;h.z+=fz*h.v*dt;
   if(h.walker){const lx=-fz,lz=-fx;h.wph+=dt*h.v*4.2;const wx=h.x+fx*1.35+Math.cos(h.yaw+Math.PI/2)*.8,wz=h.z+fz*1.35-Math.sin(h.yaw+Math.PI/2)*.8;h.wx=wx;h.wz=wz;
    if(near)rideWalkerAnim(h.walker,wx,wz,Math.atan2(fx,fz),h.v>.2,h.wph)}}
  else{h.v=Math.max(0,h.v-dt*4);h.t-=dt;if(h.t<=0){h.t=6+((h.id*13+(t|0))%9);h.graze=!h.graze||Math.random()<.4}
   /* a handler left behind waves, then wanders off */
   if(h.walker&&h.taken&&!h.wGone){h.wT=(h.wT||0)+dt;const w=h.walker,P=w.P;if(near){P.arms[0].rotation.x=-2.6+Math.sin(t*9)*.4;P.arms[1].rotation.x=-2.6-Math.sin(t*9)*.4;P.legs[0].rotation.x=P.legs[1].rotation.x=0;w.pose()}
    if(h.wT>14){h.wGone=true;w.mesh.visible=false}}
   if(Math.abs(h.v)>.05){h.x+=Math.cos(h.yaw)*h.v*dt;h.z-=Math.sin(h.yaw)*h.v*dt}}
  horsePlace(h);if(near)horseAnim(h,dt);else if(!h.frozen){h.ph=.2;h.v=0;horseAnim(h,0);h.frozen=true}if(near)h.frozen=false}
}
/* ---- skateboarding ---- */
function skateTake(b){b.held=true;b.vx=b.vz=0;
 const p=player.position,S={b,x:b.x,z:b.z,yaw:Math.atan2(-Math.cos(pAnim.head),Math.sin(pAnim.head)),v:0,air:0,vy:0,ph:0,push:1,flip:0,pop:0,kf:false,wob:0};
 RIDES.S=S;MODE={name:'skate',S,focus:new THREE.Vector3(b.x,p.y,b.z),yaw:S.yaw,camD:9.5,camH:3.4,speed:0,hint:'',step:skateStep,exit:skateExit};
 pAnim.pose='skate';pAnim.walk=false;pAnim.rd={k:'skate',push:1,ph:0,lean:0,air:0,crouch:0};skateStep.call(MODE,0)}
function skateExit(force,crash){const S=this.S,b=S.b;MODE=null;pAnim.pose=undefined;pAnim.rd=null;RIDES.S=null;b.held=false;
 if(crash){b.vx=Math.cos(S.yaw)*S.v*1.1;b.vz=-Math.sin(S.yaw)*S.v*1.1;b.spin=(Math.random()-.5)*14;b.roll=Math.PI}else{b.vx=b.vz=0;b.roll=0}
 player.position.set(S.x,0,S.z);player.visible=true;seaLand();if(!force&&!crash)chase.walkBehind=pAnim.head+Math.PI;b.x=S.x;b.z=S.z;boardPlace(b,null,0,b.roll)}
function skateStep(dt){const S=this.S;if(!S){MODE=null;return}const b=S.b,I=driveInput(),tc=usedTouch||APP;
 const sand=rideSand(S.x,S.z),road=roadTop(S.x,S.z)>-50,g0=gy(S.x,S.z),onG=S.air<=0;
 /* push with the back foot (W), drag the foot to brake (S), roll on: smooth on roads, rough on grass, stuck in sand */
 const TOP=16;let pushing=false;
 if(onG){if(I.acc>0&&S.v<(sand?2.6:TOP)*Math.max(.35,I.acc)){S.v+=dt*(sand?3:S.v<4?7:4.5)*I.acc;pushing=true}/* sand: a slow, heavy push, up to about 2.6 m/s */
  if(I.brk>0)S.v=Math.max(0,S.v-dt*9*I.brk);
  S.v=Math.max(0,S.v-dt*(sand?(S.v>2.6?6:1.2):road?.35:1.4)-S.v*S.v*.0018*dt)}
 S.push+=((pushing||S.v<1.2?1:0)-S.push)*Math.min(1,dt*(pushing?7:3));if(pushing||S.push>.5)S.ph+=dt*(5+S.v*.4);
 /* carve: tighter at low speed */
 const steer=I.steer||0;S.yaw-=steer*dt*(2.6-Math.min(1.4,S.v*.09))*(onG?1:.4);
 S.lean=(S.lean||0)+((S.v>1?steer*Math.min(1,S.v/6):0)-(S.lean||0))*Math.min(1,dt*6);
 /* ollie: Space / JUMP, pop the tail; a kickflip at speed */
 const jump=!!K[' '];if(jump&&!RIDES.jumpWas&&onG&&S.v>.5){S.vy=4.6;S.air=.001;S.pop=.16;S.kf=S.v>7;S.flip=0;if(typeof SFX!=='undefined'&&SFX.P&&SFX.P.clack)try{SFX.P.clack(S.x,S.z,1)}catch(_){}}RIDES.jumpWas=jump;
 const fx=Math.cos(S.yaw),fz=-Math.sin(S.yaw);let nx=S.x+fx*S.v*dt,nz=S.z+fz*S.v*dt;
 /* walls, water, cars and people */
 let crash=false;
 if(Math.abs(nx)>ISL.SX/2-60||Math.abs(nz)>ISL.SY/2-60||seaDepth(nx,nz)>.35){if(S.v>9)crash=true;nx=S.x;nz=S.z;S.v=0}
 const o=pushOutB(nx,nz,.35);if(o){const hit=-(o[0]*fx+o[1]*fz)/(Math.hypot(o[0],o[1])||1);if(S.v>9&&hit>.55)crash=true;else{nx+=o[0];nz+=o[1];S.v*=hit>.55?.2:.85}}
 for(const v of VEH){if(Math.abs(v.x-nx)>7||Math.abs(v.z-nz)>7)continue;const T=VT[v.ti],q=capsulePush(nx,nz,.35,v.x,v.z,v.yaw,T.len,T.wid);if(q){if(S.v>7||(v.v||0)>5)crash=true;else{nx+=q[0];nz+=q[1];S.v*=.5}}}
 if(car.spawned&&!car.driving){const q=capsulePush(nx,nz,.35,car.x,car.z,car.yaw,car.P.len,car.P.wid);if(q){if(S.v>7)crash=true;else{nx+=q[0];nz+=q[1];S.v*=.5}}}
 if(S.v>3&&ISL.crowd){for(const c of crowdNear(nx,nz,.9)){const a=promote(c);if(a){const q=[a.x-nx,a.z-nz],l=Math.hypot(q[0],q[1])||1;dmgRunOne(a,[q[0]/l*.6,q[1]/l*.6],3,fx,fz);S.v*=.7;S.wob=.5}}}
 if(crash){skateCrash(S);return}
 S.x=nx;S.z=nz;
 /* the air */
 if(S.air>0){S.vy-=dt*14;S.air+=S.vy*dt;if(S.kf)S.flip=Math.min(Math.PI*2,S.flip+dt*Math.PI*2/.55);if(S.air<=0){S.air=0;S.vy=0;S.kf=false;S.flip=0;S.wob=.25;if(typeof SFX!=='undefined'&&SFX.P&&SFX.P.clack)try{SFX.P.clack(S.x,S.z,.8)}catch(_){}}}
 const gnd=gy(S.x,S.z);if(onG&&gnd<g0-.6){S.air=g0-gnd;S.vy=0}   /* rolled off a step: a short drop */
 S.pop=Math.max(0,S.pop-dt);S.wob=Math.max(0,S.wob-dt);
 const pitch=S.pop>0?(S.pop>.08?-.5:.25):0,y=gnd+Math.max(0,S.air);
 b.x=S.x;b.z=S.z;b.yaw=S.yaw;boardPlace(b,y,pitch,S.flip+Math.sin(t*30)*S.wob*.08);
 const rd=pAnim.rd||(pAnim.rd={k:'skate'});rd.k='skate';rd.push=S.push;rd.ph=S.ph;rd.lean=S.lean;rd.air=S.air>0?Math.min(1,S.air*2+.4):0;rd.wob=S.wob;
 player.position.set(S.x,y+.12+(S.air>0?.12:0),S.z);player.visible=true;pAnim.head=Math.atan2(fx,fz);pAnim.walk=false;pAnim.pose='skate';
 this.focus.set(S.x,y,S.z);this.yaw=S.yaw;this.speed=S.v;
 this.hint=sand&&S.v<1?'Sand: push hard, it rolls slowly':S.v<.5?(tc?'Stick up: push · JUMP to ollie · GET OUT to step off':'W push · S brake · A/D carve · Space ollie · E to step off'):'';
 /* the wheels: a rumble that rises with speed */
 if(onG&&S.v>1.5&&typeof SFX!=='undefined'&&SFX.P&&SFX.P.roll){RIDES.rollT-=dt;if(RIDES.rollT<=0){RIDES.rollT=.11;try{SFX.P.roll(S.x,S.z,S.v,road)}catch(_){}}}
}
function skateCrash(S){const v=S.v;skateExit.call(MODE,true,true);
 hurtPlayer(Math.min(25,6+v),-Math.cos(S.yaw),Math.sin(S.yaw),'beaten');if(!CRIME.state)FIGHT.downT=Math.max(FIGHT.downT,1.7);
 DMG.shake=Math.max(DMG.shake||0,.35);toast('Wipeout!',1.4);if(typeof SFX!=='undefined'&&SFX.P&&SFX.P.clack)try{SFX.P.clack(S.x,S.z,1.4)}catch(_){}}
function boardsIdle(dt){for(const b of RIDES.boards){if(b.held)continue;const far=Math.abs(b.x-focus.x)>300||Math.abs(b.z-focus.z)>300;b.m.visible=!far;
  if(b.vx||b.vz){const sp=Math.hypot(b.vx,b.vz),k=Math.max(0,sp-dt*(rideSand(b.x,b.z)?9:2.5))/(sp||1);b.vx*=k;b.vz*=k;
   let nx=b.x+b.vx*dt,nz=b.z+b.vz*dt;if(pushOutB(nx,nz,.25)||seaDepth(nx,nz)>.3){b.vx=-b.vx*.3;b.vz=-b.vz*.3;nx=b.x;nz=b.z}
   b.x=nx;b.z=nz;b.yaw+=b.spin*dt;b.spin*=Math.max(0,1-dt*2);if(sp<.15){b.vx=b.vz=0;b.roll=Math.random()<.5?0:Math.PI}boardPlace(b,null,0,b.roll||0)}}}
/* every frame from the main loop */
function ridesStep(dt){if(where!=='island'||!RIDES)return;if(!RIDES.ready){if(ISL.ready&&MAP.labels&&MAP.labels.length&&!RIDES.tried)try{ridesInit()}catch(e){console.warn('rides',e);RIDES.tried=9}return}
 horsesIdle(dt);boardsIdle(dt);
 if(RIDES.H&&!(MODE&&MODE.H===RIDES.H)){RIDES.H.st='idle';RIDES.H=null}
 if(RIDES.S&&!(MODE&&MODE.S===RIDES.S)){RIDES.S.b.held=false;RIDES.S=null}
 if(!(MODE&&(MODE.name==='horse'||MODE.name==='skate'))&&(pAnim.pose==='horse'||pAnim.pose==='skate')){pAnim.pose=undefined;pAnim.rd=null}}
/* the rider's pose (called from the 3D player update) */
function ridePose(body,legs,arms,man){const r=pAnim.rd||{};
 if(pAnim.pose==='horse'){const g=r.g||0,v=r.v||0,tp=Math.PI*2,ph=r.ph||0;
  legs[0].rotation.set(-.75,0,-.42);legs[1].rotation.set(-.75,0,.42);legs[0].knee.rotation.x=legs[1].knee.rotation.x=.6;
  const post=g===1?Math.abs(Math.sin(2*tp*ph))*.06:0,fw=g===2?.42:g===1?.15:.04;
  body.position.y=post-(g===2?.06:0);body.rotation.x=fw+(r.pitch||0)*.6;man.rotation.z=(r.lean||0);
  arms[0].rotation.set(-.85-(g===2?.25:0)+Math.sin(tp*ph)*.05*Math.min(1,v/4),0,.18);arms[1].rotation.set(-.85-(g===2?.25:0),0,-.18);
  if(v<.3){arms[0].rotation.x=-.55;arms[1].rotation.x=-.55}
  {const w=FIGHT.w,aim=w>0&&pAnim.hAimUntil>t;let tw=0;
   if(aim){let d=(pAnim.hAim||0)-(pAnim.head||0);d=Math.atan2(Math.sin(d),Math.cos(d));tw=Math.max(-1.9,Math.min(1.9,d))}
   r.tw=(r.tw||0)+(tw-(r.tw||0))*.3;
   if(Math.abs(r.tw)>.01||aim){body.rotation.y=r.tw;const atk=pAnim.atk>0?1-pAnim.atk/.3:-1,pk=atk>=0?Math.sin(Math.min(1,atk)*Math.PI):0;
    if(w===3&&aim){arms[0].rotation.set(-1.55+(atk>=0&&atk<.35?.35*(1-atk/.35):0),0,.05);body.rotation.x=Math.max(.04,body.rotation.x*.5)-(atk>=0&&atk<.35?.05:0)}
    else if(w===2&&atk>=0){arms[0].rotation.set(atk<.4?-.45-2.3*atk/.4:-2.75+2.05*(atk-.4)/.6,0,.15)}
    else if(w===1&&atk>=0){arms[0].rotation.set(-1.15-.5*pk,0,.3-.25*pk);body.rotation.y=r.tw+.3-.6*Math.min(1,atk*1.5)}}}
  return}
 /* skate: pushing faces forward with the back foot kicking; cruising stands side-on, knees bent, arms out */
 const p=r.push||0,c=1-p,s=Math.sin(r.ph||0),air=r.air||0,lean=r.lean||0;
 man.rotation.y=(pAnim.head||0)-c*Math.PI/2;
 const kick=s*.75*p;
 legs[1].rotation.set(-.12*p-.22*c-air*.7,0,.3*c);legs[0].rotation.set(kick+.15*p-.22*c-air*.7,0,-.3*c);
 body.position.y=-(.06*p+.14*c)-air*.12+(p?Math.max(0,-s)*.05*p:0);body.rotation.x=.18*p+.16*c+lean*.45*c+air*.25;body.rotation.z=lean*.35*p;
 arms[0].rotation.set(-kick*.6*p,0,-(1.05*c+.15)-(r.wob||0)*Math.sin(t*25)*.4);arms[1].rotation.set(kick*.6*p,0,(1.05*c+.15)+(r.wob||0)*Math.sin(t*25+1)*.4);
 if(air>0)legs[0].knee.rotation.x=legs[1].knee.rotation.x=1.0;else{const F=PL3D.cur.fig;FIG.stand(F,1,.10+.14*c,.012,.02*c);if(c>.5)FIG.stand(F,0,-.24,.012,.02);else legs[0].knee.rotation.x=.2+.5*Math.max(0,s)}   /* feet on the board, knees give */
}
