// Patrol cars and the police helicopter.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0880 polRoadSpot, addPolCar, dropPolCar, polPose, polCrewOut
function polRoadSpot(px,pz,r0,r1,bike){const R=TRAF.routes.filter(r=>{if(r.bad||r.len<30||!bike&&r.hw<2.4)return false;const p0=r.pts[0],p1=r.pts[r.pts.length-1];return Math.min(Math.hypot(p0[0]-px,p0[1]-pz),Math.hypot(p1[0]-px,p1[1]-pz))<=r1+r.len});if(!R.length)return null;
 for(let k=0;k<60;k++){const r=R[Math.floor(Math.random()*R.length)];
  for(let q=0;q<6;q++){const s=5+Math.random()*(r.len-10),[x,z,dx,dz]=routeAt(r,s),d=Math.hypot(x-px,z-pz);if(d<r0||d>r1)continue;
   const dir=r.one||(Math.random()<.5?1:-1),off=Math.min(r.hw*.5,1.8)*dir,X=x-dz*off,Z=z+dx*off;if(islandElev(X,Z)<.3||ISL.onSand(X,Z)||polView(X,Z,3)&&k<50)continue;
   if(pushOutB(X,Z,1.4))continue;return{x:X,z:Z,yaw:Math.atan2(-dz*dir,dx*dir),r,s,dir}}}return null}
function addPolCar(at,st,bike){const S=POLICE;if(S.cars.filter(v=>!v.fleet).length>=(st==='patrol'?S.fleetN+6:6))return null;const ti=bike?6:Math.random()<.6?9:10,T=VT[ti];
 const m=new THREE.Mesh(polGeo(ti,true),vehMat);m.rotation.order='YXZ';m.castShadow=true;m.receiveShadow=true;scene.add(m);
 const v={ti,ci:0,x:at.x,z:at.z,yaw:at.yaw,mode:'police',mesh:m,drv:null,v:0};
 v.pol={st,crewN:T.bike?1:2,crewIn:T.bike?1:2,crew:[],spd:st==='chase'?8:5,rev:0,revS:1,stk:0,r:at.r||null,s:at.s||0,dir:at.dir||1,wait:0,ph:Math.random(),lamps:polLamps(m,ti),tT:0,tx:at.x,tz:at.z,leave:null,shotT:2};
 VEH.push(v);S.cars.push(v);v.blip=polBlip(v);polPose(v,0);return v}
function dropPolCar(v){const S=POLICE,i=S.cars.indexOf(v);if(i>=0)S.cars.splice(i,1);polUnblip(v.blip);
 if(v.mode==='police'){const j=VEH.indexOf(v);if(j>=0)VEH.splice(j,1);scene.remove(v.mesh)}}
function polPose(v,dt){const T=VT[v.ti];v.mesh.position.set(v.x,Math.max(heightAt(v.x,v.z),.2),v.z);hillTilt(v.mesh,v.x,v.z,v.yaw,T.len,T.bike?Math.max(-.3,Math.min(.3,-(v.pol.yr||0)*v.pol.spd*.05)):0,T.bike)}
function polCrewOut(v,hostile){const P=v.pol,T=VT[v.ti],lx=Math.sin(v.yaw),lz=Math.cos(v.yaw);
 for(let i=0;i<P.crewIn;i++){const sd=i?-1:1,x=v.x+lx*sd*(T.wid/2+.55),z=v.z+lz*sd*(T.wid/2+.55),c=addCop(blocked(x,z)?v.x-lx*sd*(T.wid/2+.55):x,blocked(x,z)?v.z-lz*sd*(T.wid/2+.55):z,'resp',{car:v});if(c){P.crew.push(c);if(hostile)c.gun=true}}
 P.crewIn=0;v.mesh.geometry=polGeo(v.ti,false)}
//@@ 0900 polRoute, POL_DRIVE, polCarTo, polSteer, polRam, stepPolCars
// ---- police vehicles
function polRoute(v,dt,vmax){const P=v.pol,T=VT[v.ti];let r=P.r;if(!r)return false;
 // stop for whatever is ahead (traffic, the player, parked cars); turn round if it never clears
 const fx=Math.cos(v.yaw),fz=-Math.sin(v.yaw),ah=T.len/2+2.5,clr=polFree(v,v.x+fx*ah,v.z+fz*ah,T.wid/2)&&(car.driving?Math.hypot(car.x-(v.x+fx*ah),car.z-(v.z+fz*ah))>(VT[car.type]?VT[car.type].len:4)/2+1.5:Math.hypot(player.position.x-(v.x+fx*ah),player.position.z-(v.z+fz*ah))>2.2);
 if(!clr){P.spd=Math.max(0,P.spd-12*dt);P.wait+=dt;if(P.wait>7){P.dir=-P.dir;P.wait=0}}else{P.wait=0;P.spd+=Math.max(-8*dt,Math.min(3*dt,vmax-P.spd))}
 if(v.lag>1.6)P.spd=Math.min(P.spd,v.lag>3?.5:2);P.s+=P.spd*P.dir*dt;
 if(P.s>r.len||P.s<0){let L=(P.s>r.len?r.e1:r.e0).filter(o=>!o.r.bad&&(T.bike||o.r.hw>=2.4));if(v.fleet&&L.some(o=>o.r.rank>=2))L=L.filter(o=>o.r.rank>=2);if(L.length){const o=L[Math.floor(Math.random()*L.length)];P.r=r=o.r;P.s=o.s;P.dir=o.dir}else{P.dir=-P.dir;P.s=Math.max(0,Math.min(r.len,P.s))}}
 const [x,z,dx,dz]=routeAt(r,P.s),off=(T.bike?Math.min(r.hw*.5,1.8)+.3:Math.min(r.hw*.5,1.8))*P.dir,X=x-dz*off,Z=z+dx*off;
 const [x2,z2,dx2,dz2]=routeAt(r,P.s+P.dir*Math.max(T.len*.6,1.2+P.spd*.45));   /* 2.28: they steer round the bends like the traffic */
 TRAF.steer(v,X,Z,x2-dz2*off,z2+dx2*off,P.spd,T.bike?1.5:2.6,dt);P.yr=v.yr;return true}
// a police car's way to (tx,tz): straight if the road ahead is open, else along the roads (A*, refreshed every 2.5 s)
const POL_DRIVE=new Set(['primary','secondary','tertiary','unclassified','residential','service','living_street']);
function polCarTo(v,tx,tz){const P=v.pol;if(Math.hypot(tx-v.x,tz-v.z)<12||polLos(v.x,v.z,tx,tz,1.1)){P.nav=null;return[tx,tz]}
 if(P.nav?((P.navT-=.016)<=0||Math.hypot(P.navTo[0]-tx,P.navTo[1]-tz)>15):!(P.navF>t)){P.nav=polPath(v.x,v.z,tx,tz,POL_DRIVE);P.navI=0;P.navT=2.5;P.navTo=[tx,tz];if(!P.nav)P.navF=t+2.5;if(P.nav){P.nav.push([tx,tz]);while(P.nav.length>1){const q=P.nav[0],ex=q[0]-v.x,ez=q[1]-v.z,e=Math.hypot(ex,ez);if(e<20&&(e<6||Math.hypot(P.nav[1][0]-v.x,P.nav[1][1]-v.z)<Math.hypot(P.nav[1][0]-q[0],P.nav[1][1]-q[1])))P.nav.shift();else break}}}
 if(!P.nav)return[tx,tz];for(let k=Math.min(P.nav.length-1,P.navI+4);k>P.navI;k--)if(polLos(v.x,v.z,P.nav[k][0],P.nav[k][1],1.1)){P.navI=k;break}
 let q=P.nav[P.navI];if(Math.hypot(q[0]-v.x,q[1]-v.z)<5&&P.navI<P.nav.length-1)q=P.nav[++P.navI];return q}
function polSteer(v,tx,tz,vmax,dt,stopD){
 const P=v.pol,T=VT[v.ti],dx=tx-v.x,dz=tz-v.z,d=Math.hypot(dx,dz),y0=v.yaw;
 if(P.rev>0){P.rev-=dt;P.spd+=Math.max(-12*dt,Math.min(12*dt,-4.5-P.spd));v.yaw=wrapA(v.yaw-P.revS*Math.min(1.4,Math.abs(P.spd)/3)*dt)}
 else{
  const want=Math.atan2(-dz,dx),look=T.len/2+1.8+Math.min(10,Math.abs(P.spd)*.55);let best=null;
  for(const o of [0,.3,-.3,.6,-.6,.95,-.95,1.35,-1.35]){const a=want+o,fx=Math.cos(a),fz=-Math.sin(a);if(polFree(v,v.x+fx*look,v.z+fz*look,T.wid/2+.15)&&polFree(v,v.x+fx*look*.55,v.z+fz*look*.55,T.wid/2)){best=a;break}}
  if(best==null&&d>(stopD||0)+3){P.stk+=dt*2}
  const e=wrapA((best!=null?best:want)-v.yaw),tr=Math.min(T.bike?2.4:1.9,Math.abs(P.spd)/3.2+.25);v.yaw=wrapA(v.yaw+Math.max(-tr*dt,Math.min(tr*dt,e)));
  let tg=vmax*Math.max(.3,Math.cos(Math.min(1.35,Math.abs(e))));if(stopD!=null)tg=Math.min(tg,Math.max(0,(d-stopD)*1.1));if(best==null)tg=Math.min(tg,3);
  P.spd+=Math.max(-13*dt,Math.min((T.bike?9:7)*dt,tg-P.spd));
  if(tg>2.5&&Math.abs(P.spd)<1)P.stk+=dt;else P.stk=Math.max(0,P.stk-dt);
  if(P.stk>1.4){P.stk=0;P.rev=1.1+Math.random()*.6;P.revS=e>0?1:-1}}
 const fx=Math.cos(v.yaw),fz=-Math.sin(v.yaw);{/* never drive off the shore: stop at the water's edge (the crew get out and go on foot) */const nx=v.x+fx*P.spd*dt,nz=v.z+fz*P.spd*dt,h=Math.sign(P.spd)*(T.len/2+.5);
  if(islandElev(nx+fx*h,nz+fz*h)<.3&&islandElev(v.x,v.z)>=.3){P.spd=0}else{v.x=nx;v.z=nz}}
 if(Math.abs(P.spd)>4&&where==='island')polTrees(v,T,P,fx,fz,dt);   /* 2.20: a patrol car fells a tree in its way if it is big enough to */
 // buildings and other vehicles push back
 const q=Math.max(0,T.len/2-T.wid/2);for(const k of [1,-1]){const ox=v.x;v.x=1e7;const o=pushOutB(ox+fx*q*k,v.z+fz*q*k,T.wid/2);v.x=ox;if(o){v.x+=o[0];v.z+=o[1];if(P.spd*k>0)P.spd*=.6}}
 P.yr=wrapA(v.yaw-y0)/Math.max(dt,1e-3);return d}
// a police car against the player's car: push apart, and a ram shoves the player
function polRam(v){if(!car.spawned)return;const P=v.pol,T=VT[v.ti],fx=Math.cos(v.yaw),fz=-Math.sin(v.yaw),q=Math.max(0,T.len/2-T.wid/2);
 for(const k of [1,0,-1]){const x=v.x+fx*q*k,z=v.z+fz*q*k,o=capsulePush(x,z,T.wid/2,car.x,car.z,car.yaw,car.P.len,car.P.wid);if(!o)continue;
  const L=Math.hypot(o[0],o[1])||1,nx=o[0]/L,nz=o[1]/L;v.x+=o[0]*.5;v.z+=o[1]*.5;car.x-=o[0]*.5;car.z-=o[1]*.5;
  const vx=fx*P.spd,vz=fz*P.spd,cl=(vx-car.vx)*-nx+(vz-car.vz)*-nz;
  if(cl>0&&PEACE&&cl>1.2){const hx=Math.sin(car.yaw),hz=Math.cos(car.yaw),sd=Math.sign(hx*nz-hz*nx)||1;car.swv=Math.max(-2.4,Math.min(2.4,(car.swv||0)+sd*(.9+cl*.18)));DMG.shake=Math.max(DMG.shake||0,.25)}   /* Level 1: the police knock you sideways */
  if(cl>0){car.vx+=-nx*cl*.75;car.vz+=-nz*cl*.75;P.spd*=.45;if(cl>3){car.yr=(car.yr||0)+(Math.random()-.5)*cl*.12;CRIME.emit('policeram',v,cl)}}
  break}}
function stepPolCars(dt,px,pz,heat){
 const S=POLICE,onFoot=!car.driving;let seen=false;
 for(const v of S.cars.slice()){const P=v.pol,T=VT[v.ti];
  if(v.mode!=='police'||v.burnT!=null||VEH.indexOf(v)<0){   // wrecked or burning (damage module), or taken by the player
   if((v.mode==='wreck'||v.burnT!=null)&&P.crewIn)polCrewOut(v,true);for(const m of P.lamps)v.mesh.remove(m);
   const i=S.cars.indexOf(v);if(i>=0)S.cars.splice(i,1);polUnblip(v.blip);continue}
  const d=Math.hypot(px-v.x,pz-v.z),sees=P.crewIn>0&&d<75&&((P.sT=(P.sT||0)-dt)>0?P.sees:(P.sT=.3,P.sees=polLos(v.x,v.z,px,pz)));if(sees&&heat>0)seen=true;
  P.shotT-=dt;
  if(v.stopT>0){P.spd=0;polPose(v,dt);continue}   // knocked about by a hit: the damage module holds it
  if(CRIME.state){P.spd*=1-Math.min(1,dt*3)}
  else if(P.st==='patrol'){if(heat>0&&(sees||d<60)){P.st='chase'}else if(!polRoute(v,dt,6.5))P.st='leave'}
  else if(P.st==='chase'){const cs0=Math.hypot(car.vx,car.vz);if(P.bestD==null)P.bestD=d;
   if(!heat){P.st='leave'}else if(!P.crewIn){P.st='parked'}
   else{
    let tg;if(sees||CRIME.seen)tg=polTarget(v.x,v.z,px,pz,1.1);else tg=CRIME.last?[CRIME.last.x,CRIME.last.z]:[px,pz];if(!tg.direct){const q=polCarTo(v,tg[0],tg[1]);if(q[0]!==tg[0]||q[1]!==tg[1])tg=q}
    if(onFoot){polSteer(v,tg[0],tg[1],heat>=3?20:15,dt,tg.direct?9:2);P.tT=d<45?P.tT+dt:0;if(d<15&&Math.abs(P.spd)<1.2&&sees||P.tT>10){P.tT=0;polCrewOut(v,heat>=2);P.st='parked'}}
    else{const ram=heat>=4,lead=ram?.55:0,cs=Math.hypot(car.vx,car.vz),dd=polSteer(v,tg.direct?px+car.vx*lead:tg[0],tg.direct?pz+car.vz*lead:tg[1],heat>=4?25:heat>=3?22:heat>=2?19:15,dt,ram?null:(tg.direct?6:2));
     if(cs<1.3&&d<11&&heat<=2&&sees&&Math.abs(P.spd)<2){polCrewOut(v,false);P.st='parked'}
     // the second officer leans out and fires at Heat 3 and up
     if(false){P.shotT=1.1+Math.random()*.9;polFire(v.x,Math.max(heightAt(v.x,v.z),.2)+1.5,v.z,d,car.driving,9)}}
    // no headway for 8 s: close enough, the crew carry on on foot; far off and out of sight, it is moved up the road
    if(d<P.bestD-4){P.bestD=d;P.noGo=0}else if((P.noGo=(P.noGo||0)+dt)>8){P.noGo=0;P.bestD=d;P.nav=null;
     if(d<170&&(car.driving?cs0<4:true)){polCrewOut(v,heat>=2);P.st='parked'}
     else if(!polView(v.x,v.z,4)){const at=polRoadSpot(px,pz,70,140,VT[v.ti].bike);if(at&&!polView(at.x,at.z,4)){v.x=at.x;v.z=at.z;v.yaw=at.yaw;P.spd=8;P.rev=0}}}
    polRam(v)}}
  else if(P.st==='parked'){P.spd*=1-Math.min(1,dt*4);
   const alive=P.crew.filter(c=>!c.dead&&S.cops.includes(c));P.crew=alive;
   if(!alive.length&&!P.crewIn){P.st='empty'}
   else if(!heat){for(const c of alive)if(c.cs!=='board'){c.cs='board';c.car=v}if(!alive.length)P.st='leave'}
   else if(car.driving&&(d>200||d>28&&Math.hypot(car.vx,car.vz)>4)){for(const c of alive){c.cs='board';c.car=v}if(!alive.length&&P.crewIn)P.st='chase'}
   else if(!alive.length&&P.crewIn)P.st='chase'}
  else if(P.st==='empty'){P.spd=0;if(d>260&&!polView(v.x,v.z,3)){if(v.fleet)polRefleet(v,px,pz);else{dropPolCar(v);continue}}}
  else if(P.st==='leave'&&heat>0&&P.crewIn&&d<250&&!CRIME.state){P.st='chase';P.leave=null}
  else if(P.st==='leave'){P.spd=P.spd||0;if(!P.leave){const a=Math.atan2(v.z-pz,v.x-px);P.leave=[v.x+Math.cos(a)*400,v.z+Math.sin(a)*400]}
   if(P.crewIn)polSteer(v,P.leave[0],P.leave[1],12,dt,0);else P.spd=0;if(d>110&&!polView(v.x,v.z,4)||d>350){if(v.fleet)polRefleet(v,px,pz);else{dropPolCar(v);continue}}}
  if(!v.fleet&&(P.st==='patrol'||P.st==='leave')&&d>480){dropPolCar(v);continue}
  polFlash(P.lamps,P.st==='chase'||P.st==='parked'||heat>0&&P.st!=='leave'&&P.st!=='patrol',P.ph);polPose(v,dt)}
 return seen;
}
//@@ 0940 polFleetSpot, polFleetCar, polInitFleet, polRefleet, polHeliInit, polHeliCall, polLampsAt, …
// ---- the fleet of patrol vehicles on the main roads
function polFleetSpot(bike,px,pz){const R=TRAF.routes.filter(r=>!r.bad&&r.len>40&&(bike?r.rank>=1:r.rank>=2&&r.hw>=2.4));if(!R.length)return null;
 for(let k=0;k<40;k++){const r=R[Math.floor(Math.random()*R.length)],s=5+Math.random()*(r.len-10),[x,z,dx,dz]=routeAt(r,s),dir=r.one||(Math.random()<.5?1:-1),off=Math.min(r.hw*.5,1.8)*dir,X=x-dz*off,Z=z+dx*off;
  if(Math.hypot(X-px,Z-pz)<220||polView(X,Z,4)||islandElev(X,Z)<.3||pushOutB(X,Z,1.4)||POLICE.cars.some(v=>Math.hypot(v.x-X,v.z-Z)<200))continue;
  return{x:X,z:Z,yaw:Math.atan2(-dz*dir,dx*dir),r,s,dir}}return null}
function polFleetCar(bike,px,pz){const at=polFleetSpot(bike,px,pz);return at?addPolCar(at,'patrol',bike):null}
function polInitFleet(){const p=player.position;for(let i=0;i<POLICE.fleetN;i++){const v=polFleetCar(i%4===3,p.x,p.z);if(v)v.fleet=true}}
function polRefleet(v,px,pz){const P=v.pol,at=polFleetSpot(VT[v.ti].bike,px,pz);if(!at)return;
 for(const c of P.crew)if(!c.dead)dropCop(c);P.crew=[];P.crewIn=P.crewN;v.mesh.geometry=polGeo(v.ti,true);
 Object.assign(P,{st:'patrol',r:at.r,s:at.s,dir:at.dir,spd:5,leave:null,rev:0,stk:0,wait:0,tT:0});v.x=at.x;v.z=at.z;v.yaw=at.yaw}
// ---- the helicopter at Heat 5: police livery, a light bar, a searchlight on the player; it breaks off and flies away
// when Heat drops and turns back into the tour helicopter once out of sight
function polHeliInit(){const H=HELI;if(!H.root)return;const body=H.root.children[0],ca=body.geometry.attributes.color,c=new THREE.Color(),W=new THREE.Color('#f4f1ea'),TL=new THREE.Color('#17a2a0'),BL=new THREE.Color('#c9c4ba');
 const near=(a,b)=>Math.abs(a.r-b.r)+Math.abs(a.g-b.g)+Math.abs(a.b-b.b)<.03,NV=new THREE.Color('#1c2c58'),WT=new THREE.Color('#eef1f6');
 H.colTour=ca.array.slice();H.colPol=ca.array.slice();for(let i=0;i<ca.count;i++){c.fromArray(ca.array,i*3);const k=near(c,TL)||near(c,BL)?NV:near(c,W)?(ca.array[i*3+1]!==undefined&&i%1===0?WT:WT):null;if(k)k.toArray(H.colPol,i*3)}
 // the lower half navy, the top white
 const pa=body.geometry.attributes.position;for(let i=0;i<ca.count;i++){if(pa.getY(i)<-.05&&near(c.fromArray(H.colTour,i*3),W))NV.toArray(H.colPol,i*3)}
 H.polLamps=polLampsAt(H.root,[[.15,1.33,.3],[.15,1.33,-.3]],[.24,.12,.22]);for(const m of H.polLamps)m.visible=false;
 const cg=new THREE.ConeGeometry(1,1,18,1,true);cg.translate(0,-.5,0);
 H.beam=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({color:'#fff4c0',transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));H.beam.visible=false;H.beam.frustumCulled=false;
 H.spot=new THREE.Mesh(new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#fff4c0',transparent:true,opacity:.28,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6}));H.spot.visible=false;H.spot.renderOrder=4;
 scene.add(H.beam,H.spot);
 HELI.modes.police=dt=>{const L=CRIME.seen||!CRIME.last?selfXZ():[CRIME.last.x,CRIME.last.z];heliOrbit(L[0],L[1],45,32,dt)};
 HELI.modes.polLeave=dt=>{const H=HELI,[px,pz]=selfXZ();if(!H.go){const a=Math.atan2(H.z-pz,H.x-px);H.go=[px+Math.cos(a)*1500,pz+Math.sin(a)*1500]}
  heliSeek(H.go[0],H.go[1],H.vCru,.35,dt);H.wy=Math.max(Math.max(0,islandH(H.x,H.z))+80,heliFloor()+40);
  if(Math.hypot(H.x-px,H.z-pz)>380&&!polView(H.x,H.z,10)){polHeliPaint(false);H.go=null;H.mode='tour';H.tgt=null;H.th=null}}}
// called in at Heat 5: if it is far off it is brought to 450 m away, somewhere out of view, so it arrives within seconds
function polHeliCall(){const H=HELI,[px,pz]=selfXZ();if(Math.hypot(H.x-px,H.z-pz)<600)return;
 for(let k=0;k<12;k++){const a=Math.random()*Math.PI*2,x=px+Math.cos(a)*450,z=pz+Math.sin(a)*450;if(polView(x,z,15))continue;
  H.x=x;H.z=z;H.y=Math.max(Math.max(0,islandH(x,z))+70,H.y);H.wy=H.y;H.crs=Math.atan2(z-pz,px-x);H.th=null;H.go=null;return}}
function polLampsAt(parent,pos,size){const g=B(...size);return pos.map((p,i)=>{const m=new THREE.Mesh(g,i?POL_LAMP.b0:POL_LAMP.r0);m.position.set(...p);parent.add(m);return m})}
function polHeliPaint(pol){const H=HELI;if(!H.colPol)return;const ca=H.root.children[0].geometry.attributes.color;ca.array.set(pol?H.colPol:H.colTour);ca.needsUpdate=true;for(const m of H.polLamps)m.visible=pol;H.polPaint=pol}
const _pbv=new THREE.Vector3(),_pbu=new THREE.Vector3(0,-1,0);
function polHeliStep(dt,px,pz){const H=HELI;if(!H.beam)return;
 if(H.polPaint)polFlash(H.polLamps,true,.3);
 /* the searchlight only at sunset and at night */const dark=(typeof TOD!=='undefined'&&TOD.ph>=2)||(typeof NIGHT!=='undefined'&&NIGHT.on);
 const on=dark&&(H.mode==='police'||H.mode==='polAir')&&!CRIME.state&&Math.hypot(H.x-px,H.z-pz)<240;H.beam.visible=H.spot.visible=on;if(!on){H.sx=null;return}
 const L=CRIME.seen||!CRIME.last?[px,pz]:[CRIME.last.x,CRIME.last.z];H.sx=H.sx==null?L[0]:H.sx+(L[0]-H.sx)*Math.min(1,dt*2.5);H.sz=H.sz==null?L[1]:H.sz+(L[1]-H.sz)*Math.min(1,dt*2.5);
 const hit=heliHit(H.sx,H.sz),ex=hit?hit[0]:H.sx,ez=hit?hit[2]:H.sz,gy0=hit?hit[1]:Math.max(heightAt(H.sx,H.sz),.06),hy=H.y-1.4;_pbv.set(ex-H.x,gy0-hy,ez-H.z);const len=_pbv.length();_pbv.normalize();
 H.beam.position.set(H.x,hy,H.z);H.beam.quaternion.setFromUnitVectors(_pbu,_pbv);H.beam.scale.set(4.5,len,4.5);
 H.spot.position.set(ex,gy0+.06,ez);H.spot.scale.setScalar(4.5+Math.sin(t*3)*.2)}
// a clear line from the helicopter down to (x,z)? 16 samples against the building roofs
function heliClear(x,z){const H=HELI,y0=Math.max(heightAt(x,z),0)+1.2;if(typeof CAMX==='undefined'||!CAMX.roofAt)return true;
 for(let i=0;i<16;i++){const f=i/16,qx=x+(H.x-x)*f,qz=z+(H.z-z)*f,ly=y0+(H.y-y0)*f;if(CAMX.roofAt(qx,qz)>ly)return false}return true}
// where the beam from the helicopter towards (x,z) first meets a roof: [x,y,z], or null if it reaches the ground
function heliHit(x,z){const H=HELI,y0=Math.max(heightAt(x,z),.06);if(typeof CAMX==='undefined'||!CAMX.roofAt)return null;
 for(let i=1;i<=40;i++){const f=i/40,qx=H.x+(x-H.x)*f,qz=H.z+(z-H.z)*f,ly=H.y+(y0-H.y)*f,r=CAMX.roofAt(qx,qz);if(r>ly)return [qx,r,qz]}return null}
