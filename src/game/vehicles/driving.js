// Driving: steering, speed, the handbrake, staying on the road, getting in and out.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1480 WR, REST, KS, KD, G, spawnCar
const WR=0.4, REST=0.42, KS=38, KD=7, G=20;
function spawnCar(){
 car.hp=car.burnT=null;Object.assign(car,{x:TX-26,z:TZ,y:3.2,vx:0,vy:0,vz:0,yaw:0,yr:0,pitch:0,pv:0,roll:0,rv:0,comp:[0,0,0,0],wy:[0,0,0,0],gnd:0,lastVF:0,steer:0,spawned:true});
 car.root.visible=true;
}
//@@ 1570 placeCar
function placeCar(x,z,yaw){Object.assign(car,{x,z,y:heightAt(x,z)+1.2,vx:0,vy:0,vz:0,yaw,yr:0,pitch:0,pv:0,roll:0,rv:0,comp:[0,0,0,0],wy:[0,0,0,0],gnd:0,lastVF:0,steer:0,spawned:true});car.root.visible=true;if(typeof SFX!=='undefined')SFX.prevSp=0}   /* no crash sound after a teleport */
//@@ 1590 toggleCar, exitCar
function toggleCar(){
 if(car.driving){exitCar();return}
 const v=nearVeh(player.position.x,player.position.z);if(v)enterVeh(v);
}
function exitCar(){
 car.driving=false;
 if(!window.__fsTip){window.__fsTip=1;if(PEACE&&typeof STORY!=='undefined'&&STORY.on&&!STORY.zoomTip){STORY.zoomTip=1;setTimeout(()=>{try{STORY.hint('pinch','Pinch to zoom',7)}catch(e){}},900)}}
 const lx=Math.sin(car.yaw),lz=Math.cos(car.yaw);
 let x=car.x-lx*2.2,z=car.z-lz*2.2;if(seaPB(x,z)){x=car.x+lx*2.2;z=car.z+lz*2.2}   // deep water is fine: he wades or swims
 player.position.set(x,0,z);player.visible=true;seaLand();   // standing, wading or swimming, by the depth there
 pAnim.head=SEA.sh=Math.atan2(Math.cos(car.yaw),-Math.sin(car.yaw));   // steps out facing the way the car points
}
//@@ 1610 HB, driveInput, ROADAS, stepCar, st0

// ---------- car physics ----------
var HB={on:0};   /* 2.17: handbrake held (thumb pulled back at speed); the wheel shows a HANDBRAKE tag */
function driveInput(){
 const I={acc:(K.w||K.arrowup)?1:0,brk:(K.s||K.arrowdown)?1:0,steer:((K.d||K.arrowright)?1:0)-((K.a||K.arrowleft)?1:0),hand:false};   /* no handbrake on any vehicle */
 if(touch&&!APP){if(touch.y<-0.3)I.acc=Math.min(1,-touch.y);if(touch.y>0.3)I.brk=Math.min(1,touch.y);I.steer=Math.max(-1,Math.min(1,touch.x))}
 if(pad.x||pad.y){if(pad.y<-0.25)I.acc=Math.min(1,-pad.y*1.3);if(pad.y>0.25)I.brk=Math.min(1,pad.y*1.3);I.steer=Math.abs(pad.x)>0.15?Math.max(-1,Math.min(1,pad.x*1.25)):0;
  /* 2.17 (Kareem): pull your thumb back hard while you are going forward at speed and it is the handbrake: the back end lets go and
     slides round. Slow down below ~13 mph (or pull back gently) and pulling back brakes and reverses as before */
  try{if(car.driving&&pad.y>0.55&&car.vx*Math.cos(car.yaw)-car.vz*Math.sin(car.yaw)>6&&!(typeof MODE!=='undefined'&&MODE)){I.hand=true;I.brk=0;HB.on=1}else HB.on=0}catch(e){}}
 else if(typeof HB!=='undefined')HB.on=0;
 return I;
}
/* ROADAS: a gentle road-keeping assist for the player's car or bike. On a road, with little steering input, the car is
   nudged toward its own lane line on the nearest well-aligned road segment and away from the edge (a look-ahead point
   kept inside the road); it fades out with hard steering, below ~4 m/s and off-road. At a junction (segments with
   different headings close by) any steering input switches it off, so you can always turn off. At speed it also damps
   sideways slide (fishtail) a little. One grid cell of road segments per frame: cheap. */
var ROADAS={on:true,dl:0,w:0,
 step(dt,I,vF,vL){if(PEACE&&typeof STORY!=='undefined'&&STORY.on&&STORY.pts&&STORY.pts.length>1){STORY.assist(I,vF);return}   /* Level 1: steer along the route */
  if(!this.on||typeof RSEG==='undefined')return;const av=Math.abs(vF);if(av<3)return;
  const x=car.x,z=car.z,L=RSEG.get(Math.floor(x/32)*100000+Math.floor(z/32));if(!L)return;
  const fx=Math.cos(car.yaw),fz=-Math.sin(car.yaw),sg=vF<0?-1:1;
  let best=null,bs=-1e9,jn=false,h0=null;
  for(const S of L){const [ax,az,bx,bz,hw]=S,ex=bx-ax,ez=bz-az,l=Math.hypot(ex,ez)||1,ux=ex/l,uz=ez/l;
   let t=((x-ax)*ux+(z-az)*uz);if(t<-hw||t>l+hw)continue;const tc=t<0?0:t>l?l:t,ox=x-(ax+ux*tc),oz=z-(az+uz*tc),off=Math.hypot(ox,oz);if(off>hw+2.5)continue;
   const al=Math.abs(ux*fx+uz*fz);if(h0===null)h0=[ux,uz];else if(Math.abs(ux*h0[0]+uz*h0[1])<.9)jn=true;
   const sc=al*3-off/Math.max(hw,1);if(sc>bs){bs=sc;best=[ax,az,ux,uz,hw,l]}}
  if(!best)return;const [ax,az,ux0,uz0,hw,l]=best;let ux=ux0,uz=uz0;
  if((ux*fx+uz*fz)*sg<0){ux=-ux;uz=-uz}
  const al=Math.abs(ux*fx+uz*fz)*1;if(al<.8)return;                 /* well off the road's direction: a turn in progress */
  const st=Math.abs(I.steer||0);if(jn&&st>.06)return;              /* junction: a deliberate input wins */
  let w=Math.max(0,1-st/.4)*Math.min(1,(av-3)/5)*Math.min(1,(al-.8)/.12);if(w<=0)return;
  /* signed offset from the centreline (left normal n = (-uz,ux)), kept where it is unless near the edge */
  const nx=-uz,nz=ux,off=(x-ax)*nx+(z-az)*nz,lim=Math.max(.3,hw-1.3),keep=Math.max(-lim,Math.min(lim,off));
  const la=Math.max(6,Math.min(22,av*.75)),tx=x+ux*la*sg+nx*(keep-off),tz=z+uz*la*sg+nz*(keep-off);
  const dx=(tx-x)*sg,dz=(tz-z)*sg;let e=Math.atan2(-dz,dx)-car.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));
  const edge=Math.abs(off)>lim?1.6:1;                              /* stronger once over the edge line */
  car.yr+=Math.max(-.5,Math.min(.5,e*2.2*edge))*w;
  this.w=w;
  /* fishtail damping at speed: bleed a little extra sideways slide */
  if(av>10)this.dl=vL*(1-Math.min(.5,dt*2.2*w));
 }};
function stepCar(dt){
 const I=car.driving?driveInput():{acc:0,brk:0,steer:0,hand:true};if(car.bnc>0){car.bnc-=dt;I.acc=I.brk=0;I.hand=false}   /* 2.35: just bounced off something: no drive for a moment */
 const sub=4,h=dt/sub;
 for(let n=0;n<sub;n++){
  const fx=Math.cos(car.yaw),fz=-Math.sin(car.yaw),lx=Math.sin(car.yaw),lz=Math.cos(car.yaw);
  let Fy=0,Tp=0,Tr=0,gnd=0;
  car.wheels.forEach((w,i)=>{
   const {f,s}=w.userData, wx=car.x+fx*f+lx*s, wz=car.z+fz*f+lz*s, g=heightAt(wx,wz);
   const ay=car.y+f*Math.sin(car.pitch)+s*Math.sin(car.roll);
   const comp=REST-(ay-(g+car.P.wr));
   if(comp>0){
    const damp=Math.max(-30,Math.min(30,KD*(comp-car.comp[i])/h));
    let F=Math.max(0,(KS*comp+damp)*4/car.wheels.length);if(comp>REST)F+=(comp-REST)*200;
    Fy+=F;Tp+=F*f;Tr+=F*s;gnd++;car.comp[i]=comp;car.wy[i]=g+car.P.wr;
   }else{car.comp[i]=0;car.wy[i]=ay-REST}
  });
  car.gnd=gnd;
  car.vy=Math.min(9,car.vy+(Fy-G)*h);car.y+=car.vy*h;
  car.pv+=(Tp*1.0-car.pv*(gnd?3:1.5))*h; car.rv+=(Tr*2.2-car.rv*(gnd?3:0.4))*h;
  if(!gnd){car.pv-=car.pitch*9*h;car.rv-=car.roll*9*h}
  car.pitch=Math.max(-0.5,Math.min(0.5,car.pitch+car.pv*h));car.roll=Math.max(car.trike?-.34:-0.4,Math.min(car.trike?.34:0.4,car.roll+car.rv*h));
  const floor=heightAt(car.x,car.z)+car.P.wr*.88;if(car.y<floor){car.y=floor;if(car.vy<0)car.vy=0}
 }
 // planar driving
 let fx=Math.cos(car.yaw),fz=-Math.sin(car.yaw),lx=Math.sin(car.yaw),lz=Math.cos(car.yaw);
 let vF=car.vx*fx+car.vz*fz, vL=car.vx*lx+car.vz*lz;
 const gf=car.gnd/car.wheels.length;
 if(gf>0){
  // throttle fades as speed builds: about 3 s to 60 mph, tops out near 85 mph
  if(I.acc)vF+=(vF<-0.5?40:car.P.acc*(.25+.75*Math.max(0,1-vF/(car.P.top*1.06))))*I.acc*dt*gf;
  if(I.brk)vF-=(vF>0.5?car.P.brk:9)*I.brk*dt*gf;
  vF*=1-((I.acc||I.brk)?0.12:0.35)*dt*gf;
  if(!I.acc&&!I.brk&&Math.abs(vF)>0.1)vF-=Math.sign(vF)*1.2*dt*gf;   // rolling resistance
  if(I.hand)vF*=1-0.9*dt*gf;
  vF=Math.max(-Math.min(12,car.P.top*.45),Math.min(car.P.top,vF));
  // steering eases in and snaps back, and the turn is limited by how much grip the tyres have
  const tgt=I.steer;car.steer+=(tgt-car.steer)*Math.min(1,dt*(Math.abs(tgt)>Math.abs(car.steer)?4.5:12));
  const st=-car.steer*car.P.steer/(1+Math.abs(vF)/18);
  const av=Math.abs(vF),Rmin=Math.max(4,car.P.wb/Math.tan(car.P.steer)),maxYr=Math.min(av/Rmin,Math.max(9/Math.max(av,1),.7))*(I.hand?1.5:1);
  car.yr=Math.max(-maxYr,Math.min(maxYr,vF*Math.tan(st)/car.P.wb*(I.hand&&av>6?1.25:1)));
  // tyres pull the sideways slide back in line, up to a grip limit, so fast turns drift
  car.grip=Math.min(14,(car.grip||14)+dt*8);if(I.hand)car.grip=2.4;
  const lat=Math.min(Math.abs(vL)*car.grip*dt*gf,(I.hand?13:Math.max(car.P.grip,45))*dt*gf);
  vL-=Math.sign(vL)*lat;
  const accel=(vF-car.lastVF)/dt;
  car.pv+=Math.max(-40,Math.min(40,accel))*0.55*dt;                // squat on throttle, dive on brakes
  if(!car.P.bike)car.rv-=car.yr*vF*(car.trike?1.5:.5)*dt;            // lean out of corners (a tricycle lurches hard, up on two wheels, but never goes over)
  if(car.driving&&!I.hand)try{ROADAS.step(dt,I,vF,vL)}catch(e){}   /* roadassist: keep it on the road, damp fishtails */
  if(ROADAS.dl)vL=ROADAS.dl,ROADAS.dl=0;
 }else car.yr*=1-0.5*dt;
 // two-wheelers lean into the turn
 if(car.P.bike){const tg=Math.max(-.5,Math.min(.5,car.yr*vF*.06));car.roll+=(tg-car.roll)*Math.min(1,dt*5);car.rv=0}
 // in the sea: drag grows with the depth and the speed (shallow water stays drivable, slowly); hitting it hard dips the nose
 {const wd=seaDepth(car.x,car.z);if(wd>.3&&car.gnd){const a=Math.min(26,.3*wd*vF*vF+.8*wd*Math.abs(vF)),b=Math.min(26,.6*wd*vL*vL+1.5*wd*Math.abs(vL));if(a>12)car.pv-=(a-12)*.4*dt;vF-=Math.sign(vF)*Math.min(Math.abs(vF),a*dt);vL-=Math.sign(vL)*Math.min(Math.abs(vL),b*dt)}}
 car.lastVF=vF;
 // velocity stays in the world frame; the body turns, and the tyres drag the velocity after it
 car.vx=vF*fx+vL*lx;car.vz=vF*fz+vL*lz;
 car.yaw+=car.yr*dt;if(car.swv){car.yaw+=car.swv*dt;car.swv*=Math.exp(-3.2*dt);if(Math.abs(car.swv)<.02)car.swv=0}   /* a knock from a police car: a swerve that dies away */;
 fx=Math.cos(car.yaw);fz=-Math.sin(car.yaw);
 dmgPre(dt);
 {const n=Math.max(1,Math.ceil(Math.hypot(car.vx,car.vz)*dt/0.5));for(let q=0;q<n;q++){car.x+=car.vx*dt/n;car.z+=car.vz*dt/n;if(q<n-1)for(const f of [1.4,-1.4]){const o=pushOut(car.x+fx*f,car.z+fz*f,1.1);if(o){car.x+=o[0];car.z+=o[1];const L=Math.hypot(o[0],o[1])||1,vn=(car.vx*o[0]+car.vz*o[1])/L;if(vn<0){car.vx-=1.3*vn*o[0]/L;car.vz-=1.3*vn*o[1]/L}}}}}
 // bump into buildings and the world edge
 {const bl=Math.max(.3,car.P.len/2-.95);for(const f of [bl,-bl]){
  const px=car.x+fx*f,pz=car.z+fz*f,o=pushOut(px,pz,Math.min(1.1,car.P.wid/2));
  if(o){car.x+=o[0];car.z+=o[1];const L=Math.hypot(o[0],o[1])||1,vn=(car.vx*o[0]+car.vz*o[1])/L;if(vn<0){car.vx-=1.3*vn*o[0]/L;car.vz-=1.3*vn*o[1]/L}}
 }}
 if(inTrack(car.x,car.z)){
  const lim=TR-3;
  if(Math.abs(car.x-TX)>lim){car.x=TX+Math.sign(car.x-TX)*lim;car.vx*=-0.3}
  if(Math.abs(car.z-TZ)>lim){car.z=TZ+Math.sign(car.z-TZ)*lim;car.vz*=-0.3}
 }else if(ISL.ready){
  // the edge of the map (deep water no longer stops the car: the engine floods instead, see seaCar)
  for(const f of [2.2,-2.2]){const qx=car.x+fx*f,qz=car.z+fz*f;
   if((car.vx*fx+car.vz*fz)*f>0&&(Math.abs(qx)>ISL.SX/2-50||Math.abs(qz)>ISL.SY/2-50)){car.x-=car.vx*dt*1.5;car.z-=car.vz*dt*1.5;car.vx*=-0.25;car.vz*=-0.25;break}}
 }
 dmgPost(dt);
 // the sea: boats are solid, spray and foam; deep water floods the engine and the vehicle becomes a wreck (seaCar)
 if(seaCar(dt))return 0;
 // draw
 car.root.position.set(car.x,0,car.z);car.root.rotation.y=car.yaw;
 car.body.position.y=car.y;car.body.rotation.set(-car.roll,0,car.pitch,'ZXY');
 car.wheels.forEach((w,i)=>{const u=w.userData;u.spin-=vF*dt/car.P.wr;w.position.set(u.f,car.wy[i],u.s);w.rotation.set(0,u.f>0?st0(I):0,0);w.children[0].rotation.y=w.children[1].rotation.y=u.spin})
 if(car.driver){if(car.driving&&!car.driver.visible)try{dressDriver()}catch(e){console.warn('driver',e)}car.driver.visible=car.driving}
 return vF;
}
const st0=()=>-car.steer*0.45;
//@@ 1670 l1P
function l1P(P){return typeof PEACE!=='undefined'&&PEACE&&typeof STORY!=='undefined'&&STORY.on?Object.assign({},P,{acc:P.acc*1.5,top:P.top*1.45,grip:P.grip*1.25,steer:P.steer*1.08,brk:P.brk*1.3}):P}   /* Level 1: tuk-tuks and bikes go faster, so the run fits in about 8 minutes */
//@@ 1720 nearVeh, goGetIn, enterVeh
// the nearest vehicle the player can get into (the current car counts too)
function nearVeh(x,z){let best=null,bd=1e9;
 if(car.spawned){const d=Math.hypot(x-car.x,z-car.z)-car.P.len/2;if(d<2.5&&d<bd){bd=d;best=car}}
 for(const v of VEH){if(v.mode==='wreck')continue;const d=Math.hypot(x-v.x,z-v.z)-VT[v.ti].len/2;if(d<2.5&&d<bd){bd=d;best=v}}return best}
/* tap a ride: get off the one you are on, walk over to it, then climb in (no teleporting into a ride down the road) */
function goGetIn(v){if(!v)return;if(typeof LV2!=='undefined'&&LV2.on&&!(LV2.d2||['shop','swim','sail','sunbed'].includes(LV2.st))){toast('Meet Mike at Nigi Nigi first: it is right here',1.8);return}if(PEACE&&v.mode==='ai'&&v.drv!=null){v.v=0;v.stopT=30}const bl=v===car?car.P.len:(VT[v.ti]||{len:4}).len;
 if(!MODE&&typeof TAPGO!=='undefined'&&TAPGO.on()){if(car.driving&&v!==car){exitCar();setTimeout(()=>{if(!car.driving)TAPGO.goVeh(v)},60);return}
  if(!car.driving&&Math.hypot(v.x-player.position.x,v.z-player.position.z)>bl/2+2.2){TAPGO.goVeh(v);return}}
 enterVeh(v)}
function enterVeh(v){if(FIGHT.downT>0)return;
 if(typeof LV2!=='undefined'&&LV2.on&&!(LV2.d2||['shop','swim','sail','sunbed'].includes(LV2.st))){toast('Meet Mike at Nigi Nigi first: it is right here',1.8);return}   /* Level 2: rides once dinner is done */
 if((PEACE||typeof LV2!=='undefined'&&LV2.on)&&v&&v!==car&&typeof STORY!=='undefined'&&!STORY.okv().includes(v.ti)){toast(typeof LV2!=='undefined'&&LV2.on?'Tricycles, motorbikes, scooters and bicycles only':'Level 1: tricycles only',1.8);return}
 /* Level 1: the driver hops off and lets you hire it for ₱500: no crime, nobody chases you */
 if((PEACE||typeof LV2!=='undefined'&&LV2.on)&&v&&v.mode==='ai'&&v.drv!=null&&VEH.indexOf(v)>=0){try{const T=VT[v.ti],side=T.seat[2]>0?1:-1,rx=Math.sin(v.yaw)*side,rz=Math.cos(v.yaw)*side,M=personModel(regLook(v.drv));scene.add(M.g);PEDS.push({M,x:v.x+rx*(T.wid/2+.5),z:v.z+rz*(T.wid/2+.5),hx:rx,hz:rz,t:6})}catch(e){}
  v.drv=null;v.v=0;if(CRIME.cash>=150){addCash(-150);v.paid=1;toast(typeof LV2!=='undefined'&&LV2.on?'Rented for the day: ₱150':'Ride to Nigi Nigi: ₱150',1.8)}}
 if(typeof CAMX!=='undefined'){CAMX.dTop=false;if(CAMX.i>=1&&CAMX.i<=3)CAMX.set(0,true)}   /* carFollow: every ride starts in the follow camera */
 if(v.mode==='wreck')return;   // a drowned wreck stays where it sank
 if(v!==car&&VEH.indexOf(v)<0)return;   /* a stale GET IN button: that ride is gone */
 if(v===car){car.driving=true;player.visible=false;player.position.set(car.x,0,car.z);return}
 const T=VT[v.ti],mv=v.mode==='ai'?v.v:0;
 // switching rides out of sight shakes the police: Heat drops one level (once every 20 s)
 if(CRIME.heat>0&&!CRIME.seen&&!(CRIME.swapT>t)){CRIME.swapT=t+20;setHeat(CRIME.heat-1);toast('New ride: Heat down',1.6)}
 // the old car stays where it was, parked
 if(car.spawned&&where==='island'){const pv=addVeh(car.type,car.ci,car.x,car.z,car.yaw,'parked');pv.hp=car.hp;pv.burnT=car.burnT;pv.broke=car.broke;pv.paid=1;ABAND.push(pv)}   /* yours: no second rental charge */
 // whoever was driving gets pulled out and runs off
 if(!policeJack(v,T)&&v.mode==='ai'&&v.drv!=null){const M=personModel(regLook(v.drv)),side=T.seat[2]>0?1:-1,rx=Math.sin(v.yaw)*side,rz=Math.cos(v.yaw)*side;
  M.g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(M.g);
  PEDS.push({M,x:v.x+rx*(T.wid/2+.3),z:v.z+rz*(T.wid/2+.3),hx:rx,hz:rz,t:0})}
 removeVeh(v);setCarType(v.ti,v.ci);placeCar(v.x,v.z,v.yaw);car.hp=v.hp;car.burnT=v.burnT;car.broke=v.broke||0;car.es=car.ef=0;
 if(typeof STORY!=='undefined'){STORY.brokeAt=null;STORY.smokeOn=null}
 for(let i=0;i<12;i++){const o=vehPush(car.x,car.z,1);if(!o)break;car.x+=o[0]*1.05;car.z+=o[1]*1.05}   /* never start wedged into a parked or broken-down ride */
 car.vx=Math.cos(v.yaw)*mv;car.vz=-Math.sin(v.yaw)*mv;car.driving=true;player.visible=false;player.position.set(v.x,0,v.z);
}
//@@ 2000 exitCar (more), faceRoute
/* story levels: when you get on a ride, it swings round to point down the route to your goal (Kareem's bug report, 1.99) */
{const ex=exitCar;exitCar=function(){const r=ex.apply(this,arguments);try{if(!car.driving&&chase.zoomFoot!=null){chase.zoom=chase.zoomFoot;chase.zoomFoot=null}}catch(e){}return r}}   /* and back to your walking distance when you get off */
function faceRoute(){try{if(!car.driving||!car.spawned||Math.hypot(car.vx,car.vz)>1.5||!WP.goal)return;const [px,pz]=mapSelf();WP.rt=navRoute(px,pz);const rt=WP.rt;if(!rt||!rt.len)return;
  const q=navAt(rt,Math.min(rt.len,18));let dx=q[0]-car.x,dz=q[1]-car.z;if(Math.hypot(dx,dz)<1){dx=WP.goal.x-car.x;dz=WP.goal.z-car.z}if(Math.hypot(dx,dz)<1)return;
  const T={y0:car.yaw,y1:car.yaw+wrapA(Math.atan2(-dz,dx)-car.yaw),t:0};if(Math.abs(T.y1-T.y0)<.15)return;
  const spin=()=>{if(!car.driving||!car.spawned)return;T.t=Math.min(1,T.t+.12);const k=T.t*T.t*(3-2*T.t);if(Math.hypot(car.vx,car.vz)<2.5){car.yaw=T.y0+(T.y1-T.y0)*k;car.yr=0}if(T.t<1)requestAnimationFrame(spin)};spin()}catch(e){console.warn('faceRoute',e)}}
//@@ 2020 enterVeh (more)
{const ev=enterVeh;enterVeh=function(v){const was=car.driving&&car.spawned?car:null,r=ev.apply(this,arguments);try{if(car.driving&&[1,2,8].includes(car.type)&&car!==was){if(chase.zoomFoot==null)chase.zoomFoot=chase.zoom;chase.zoom=1}}catch(e){}   /* 2.07 (bug #25): on a trike the camera starts at Kareem's ideal follow distance */try{if(car.driving&&car.spawned&&car!==was&&typeof LV2!=='undefined'&&LV2.on&&WP.goal)setTimeout(faceRoute,60)}catch(e){}return r}}
