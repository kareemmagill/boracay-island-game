// Moving traffic, parked vehicles, the horn, and the bikes left along the beach.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0660 TRAF
// ---------- road traffic: AI vehicles kept in a ring round the player ----------
// Routes are the drivable ways, joined where they share a node. The manager keeps about the right number of vehicles within
// 330 m of the player for the roads there (per 100 m, both ways: main road 3.5, tertiary 2, residential 1.8, service lanes 0.8: the small roads are busy with motorbikes and e-bikes),
// spawning them out of view 150-330 m away and recycling them (meshes are pooled per model) once they are far off.
// Each one keeps right, follows the vehicle ahead with a speed-based gap (IDM), slows for bends and turns, pulls out round
// parked or slow vehicles when the way is clear (motorbikes squeeze past and weave), gives way before joining a bigger road
// or turning across traffic, sometimes turns off into a side road, carries on into the next road at the end of one and
// turns round at dead ends.
const TRAF=(()=>{
 // per class of road: half width, vehicles per 100 m (both ways), speed limit m/s, surface lift, rank
 const CL={primary:[4,7.5,10.5,.17,3],secondary:[3.75,7,10.5,.16,3],tertiary:[3.25,2,9,.15,2],unclassified:[2.5,1.6,8,.13,1],residential:[2.5,1.8,6.5,.13,1],living_street:[2,1.2,4.5,.13,1],service:[1.75,.8,4.5,.125,0]};for(const k in CL)CL[k][1]*=1.7;
 // the island's mix (VT order: pickup e-trike tricycle multicab van scooter motorbike bicycle pedicab hatchback SUV shuttle
 // golf-cart box-truck ATV jeepney 4x4 trail-pickup mountain-bike e-bike) on the main roads and on the lanes (four in five on the lanes
 // are two-wheelers: scooters, motorbikes, e-bikes and bicycles), and each kind's cruising speed (m/s)
 const MAIN=[8,30,7,13,10,14,16,1,0,9,9,4,.5,1.5,.5,1.5,5,4,0,5],LANE=[.3,6,5,2,.5,30,28,10,4,.5,.6,0,2,0,1,0,.6,.4,0,22],VCAP=[11,7.5,7,9,10,9.5,11,4.5,3,11,11,9.5,5,8.5,8,8.5,11,11,5,7.5];
 const S={list:[],pool:new Map(),routes:[],cells:new Map(),R0:150,R1:330,ROUT:400,RFAR:520,CAP:150,tgt:0,tk:0,cx:null,cz:null,on:true};
 const cand=[],OB=new Float32Array(48*6),OR=[],SDO=[1],SDP=[-1,1],SDL=[-1],EXW=[0,.3,.6],fr=new THREE.Frustum(),pm=new THREE.Matrix4(),sp=new THREE.Sphere();
 let X=0,Z=0,TX=1,TZ=0,CX=0,CZ=0,nOB=0,D2=1;
 // centre and unit tangent of route r at distance s (straight on past either end); h caches the segment in h.i (or h.j)
 function at(r,s,h,j){const c=r.cum,n=c.length-1;let i=h?(j?h.j:h.i)||1:1;if(i>n)i=n;while(i<n&&c[i]<s)i++;while(i>1&&c[i-1]>s)i--;if(h){if(j)h.j=i;else h.i=i}
  const a=r.pts[i-1],b=r.pts[i],L=c[i]-c[i-1],f=(s-c[i-1])/L;TX=(b[0]-a[0])/L;TZ=(b[1]-a[1])/L;X=a[0]+(b[0]-a[0])*f;Z=a[1]+(b[1]-a[1])*f}
 // the wide ones (SUV, pickup, shuttle, box truck, jeepney) keep to the bigger roads; vans and tricycles stay off service lanes
 const tooBig=(T,r)=>r.closed||T.wid>1.7&&r.hw<2.4||T.wid>1.85&&r.hw<3;   /* closed: dug up for roadworks (Level 1) */
 const pick=w=>{let s=0;for(const x of w)s+=x;let r=Math.random()*s;for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return i}return 1};
 // where across the road a vehicle likes to be (+ = right of the centre line): the right lane, motorbikes a little right of
 // its middle and weaving, bicycles and pedicabs at the kerb
 function pref(ti,r,kq,ph){const T=VT[ti],L=Math.min(r.hw*.5,1.8),M=r.hw-T.wid/2-.15;return ti===7||ti===8||T.kerb?Math.max(L,M-.15):T.bike?Math.min(M,L+kq+.22*Math.sin(t*.45+ph)):Math.min(L,M)}
 /* 2.28 (Kareem: bicycles jerked round corners): the roads are straight pieces joined at angles, so whatever is placed right on the line
    snaps round at each joint. Two- and three-wheelers now STEER: (LX,LZ) is where the traffic says they should be, (AX,AZ) a point a
    little further along their way; they turn towards it no faster than a real one could, and only ever move the way they face */
 S.steer=(v,LX,LZ,AX,AZ,sp,rm,dt)=>{
  const ex=LX-v.x,ez=LZ-v.z,D=Math.hypot(ex,ez);if(D>9){v.x=LX;v.z=LZ;v.yaw=Math.atan2(-(AZ-LZ),AX-LX);v.yr=0;v.lag=0;return}
  let fx=Math.cos(v.yaw),fz=-Math.sin(v.yaw);const ax=AX-v.x,az=AZ-v.z,L=Math.max(1.2,Math.hypot(ax,az)),er=wrapA(Math.atan2(-az,ax)-v.yaw),al=ex*fx+ez*fz;
  const tn=Math.abs(er)>1,m=tn?(D>.5?Math.max(sp*.6,Math.min(sp+1,2.2)):sp):Math.max(sp*.5,sp+Math.max(-2,Math.min(2.6,D>.25||sp>.3?al*.9:0))),mx=Math.min(2.2,m/rm),
   ds=Math.max(-mx,Math.min(mx,Math.abs(er)>1.4?Math.sign(er)*mx:2.2*m*Math.sin(er)/L)),q=7*dt;
  v.yr=(v.yr||0)+Math.max(-q,Math.min(q,ds-(v.yr||0)));if(Math.abs(v.yr)>mx+.02)v.yr=Math.sign(v.yr)*Math.max(mx,Math.abs(v.yr)-12*dt);
  v.yaw=wrapA(v.yaw+v.yr*dt);fx=Math.cos(v.yaw);fz=-Math.sin(v.yaw);v.x+=fx*m*dt;v.z+=fz*m*dt;v.lag=D;
  if(D>.5){const T=VT[v.ti],h=T.len*.3,c=ISL.circ;ISL.circ=null;for(const k of [h,-h]){const o=pushOutB(v.x+fx*k,v.z+fz*k,T.wid*.45);if(o){v.x+=o[0];v.z+=o[1]}}ISL.circ=c}};   /* a wide turn never goes through a wall */
 S.build=D=>{
  const rts=S.routes,J=new Map(),key=(x,z)=>Math.round(x*2)*1e5+Math.round(z*2);rts.length=0;S.cells.clear();
  for(const w of D.roads){const k=CL[w.c];if(!k||w.p[1]<-3600)continue;const pts=[],cum=[0];
   for(let i=0;i<w.p.length;i+=2){const x=w.p[i],z=-w.p[i+1];if(pts.length){const q=pts[pts.length-1],L=Math.hypot(x-q[0],z-q[1]);if(L<.05)continue;cum.push(cum[cum.length-1]+L)}pts.push([x,z])}
   if(pts.length<2)continue;const n=pts.length,r={pts,cum,len:cum[n-1],c:w.c,hw:k[0],den:k[1],vl:k[2],lift:k[3],rank:k[4],e0:[],e1:[],x0:[],x1:[]};
   // a closed ring (the roundabout) is driven one way, anticlockwise seen from above
   if(n>3&&Math.hypot(pts[0][0]-pts[n-1][0],pts[0][1]-pts[n-1][1])<.5){let A=0;for(let i=0;i<n-1;i++)A+=pts[i][0]*pts[i+1][1]-pts[i+1][0]*pts[i][1];r.one=A<0?1:-1}
   // a way mostly in the sea or on the sand is not driven
   let bad=0,ns=0;for(let s=1;s<r.len;s+=4){at(r,s);ns++;if(islandElev(X,Z)<.3||ISL.onSand(X,Z))bad++}r.bad=bad>ns*.4;
   rts.push(r);pts.forEach((p,i)=>{const K=key(p[0],p[1]);(J.get(K)||J.set(K,[]).get(K)).push([r,i])})}
  // the ways on from node k of r when arriving heading d: {r, s, dir, turn angle, left turn, give way, weight}
  const opts=(r,k,d)=>{const p=r.pts[k],out=[],end=k===0||k===r.pts.length-1;at(r,r.cum[k]-d*.01);const hx=TX*d,hz=TZ*d;
   for(const [r2,k2] of J.get(key(p[0],p[1]))||[]){if(r2.bad||r2===r&&k2===k)continue;const s2=r2.cum[k2],inner=k2>0&&k2<r2.pts.length-1;
    for(const d2 of [1,-1]){if(r2.one&&d2!==r2.one||(d2>0?s2>r2.len-1:s2<1))continue;at(r2,s2+d2*.01);const gx=TX*d2,gz=TZ*d2,ang=Math.acos(Math.max(-1,Math.min(1,hx*gx+hz*gz)));if(ang>2.6)continue;
     const left=hx*gz-hz*gx<-.2;out.push({r:r2,s:s2,dir:d2,ang,left,yld:inner||r2.rank>r.rank||!end&&left,w:(ang<.4?4:ang<1.2?2:1)*[.3,1,1.3,1.6][r2.rank]})}}
   return out};
  for(const r of rts){const n=r.pts.length;r.e1=opts(r,n-1,1);r.e0=opts(r,0,-1);
   for(let k=1;k<n-1;k++){const p=r.pts[k];if((J.get(key(p[0],p[1]))||[]).length<2)continue;const a=opts(r,k,1),b=opts(r,k,-1);if(a.length)r.x1.push({s:r.cum[k],o:a});if(b.length)r.x0.unshift({s:r.cum[k],o:b})}
   // spawn spots every 8 m, each worth its share of the road's vehicles, in a 64 m grid
   if(!r.bad&&r.len>=10)for(let s=5;s<r.len-5;s+=8){at(r,s);const K=Math.floor(X/64)*1e5+Math.floor(Z/64);(S.cells.get(K)||S.cells.set(K,[]).get(K)).push({r,s,x:X,z:Z,w:r.den*.08})}}
  // the first lot, round the start (the view is not set up yet, so anywhere goes)
  if(ISL.start){CX=ISL.start.x;CZ=ISL.start.z;S.cx=CX;S.cz=CZ;S.tgt=scan(CX,CZ,35,S.R1);for(let k=0,tr=0;k<Math.min(Math.round(S.tgt),S.CAP)&&tr<900;tr++)if(spawn(true))k++}
 };
 // sum of spawn-spot weights within r1 of (cx,cz) (how many vehicles belong there); spots from r0 out become candidates
 function scan(cx,cz,r0,r1){let tg=0;cand.length=0;const a0=Math.floor((cx-r1)/64),a1=Math.floor((cx+r1)/64),b0=Math.floor((cz-r1)/64),b1=Math.floor((cz+r1)/64);
  for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const L=S.cells.get(a*1e5+b);if(L)for(const q of L){const d2=(q.x-cx)**2+(q.z-cz)**2;if(d2>r1*r1)continue;tg+=q.w;if(d2>=r0*r0)cand.push(q)}}
  return tg}
 function look(){const c=curCam();pm.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);fr.setFromProjectionMatrix(pm)}
 const seen=(x,z,r)=>{sp.center.set(x,Math.max(islandH(x,z),.2)+1,z);sp.radius=r;return fr.intersectsSphere(sp)};
 // a new vehicle on a random spot (busier roads picked more often), facing either way: out of sight unless the view jumped,
 // on dry road, clear of buildings, props, parked cars, other traffic, the player and the player's car
 function spawn(warp){if(!cand.length)return false;const q=cand[Math.floor(Math.random()*cand.length)];if(Math.random()*.28>q.w)return false;
  const r=q.r,d=r.one||(Math.random()<.5?1:-1),ti=pick(r.rank>=2?MAIN:LANE),T=VT[ti];if(tooBig(T,r))return false;
  const kq=(Math.random()-.3)*.6,ph=Math.random()*6.3,off=pref(ti,r,kq,ph)*d;at(r,q.s);const px=X-TZ*off,pz=Z+TX*off,yaw=Math.atan2(-TZ*d,TX*d);
  if(S.quiet&&t<S.quiet.t&&Math.hypot(px-S.quiet.x,pz-S.quiet.z)<S.quiet.r)return false;   /* 2.35: just out of a wormhole */
  if(!warp&&Math.hypot(px-CX,pz-CZ)<300&&seen(px,pz,T.len/2+2))return false;
  if(islandElev(px,pz)<.3||ISL.onSand(px,pz))return false;
  const fx=Math.cos(yaw),fz=-Math.sin(yaw),hl=Math.max(0,T.len/2-T.wid/2);for(let k=-1;k<=1;k++)if(pushOutB(px+fx*hl*k,pz+fz*hl*k,T.wid/2+.3))return false;
  for(const w of S.list){const dx=w.x-px,dz=w.z-pz;if(dx*dx+dz*dz<81||w.r===r&&w.dir===d&&Math.abs(w.s-q.s)<16)return false}
  const SC=ISL.start&&ISL.start.car;if(car.spawned&&Math.hypot(car.x-px,car.z-pz)<12||SC&&Math.hypot(SC.x-px,SC.z-pz)<12||Math.hypot(player.position.x-px,player.position.z-pz)<(warp?30:12))return false;
  const v=addVeh(ti,vehCi(ti,Math.random(),4),px,pz,yaw,'ai',{r,s:q.s,dir:d,off,kq,ph,vm:.85+Math.random()*.25,A:Math.min(T.P.acc*.45,2.8),nx:undefined,at:0,sd:0,xi:0,i:1,j:1,wait:0,ghost:0,gv:null,pt:0,pq:0,pl:null,tt:0,go:false});
  v.v=Math.min(VCAP[ti],r.vl)*v.vm*.8;S.list.push(v);return true}
 // every quarter second: recycle what is far off (out of sight), top up what is missing
 function manage(){
  if(typeof ATTRACT!=='undefined'&&ATTRACT.on){CX=pcam.position.x;CZ=pcam.position.z}else if(car.driving){CX=car.x;CZ=car.z}else if(MODE&&MODE.focus){CX=MODE.focus.x;CZ=MODE.focus.z}else{CX=player.position.x;CZ=player.position.z}
  look();const warp=S.cx==null||Math.hypot(CX-S.cx,CZ-S.cz)>40,px=player.position.x,pz=player.position.z;S.cx=CX;S.cz=CZ;
  for(let i=S.list.length-1;i>=0;i--){const v=S.list[i],d=Math.hypot(v.x-CX,v.z-CZ);
   if(warp?d>(typeof ATTRACT!=='undefined'&&ATTRACT.on?110:S.R1)||Math.hypot(v.x-px,v.z-pz)<8||car.spawned&&Math.hypot(v.x-car.x,v.z-car.z)<8:d>(typeof ATTRACT!=='undefined'&&ATTRACT.on?130:S.RFAR)||(d>S.ROUT||v.wait>40&&d>40)&&!seen(v.x,v.z,VT[v.ti].len/2+1)||v.r&&v.r.closed&&!seen(v.x,v.z,VT[v.ti].len/2+1)||PEACE&&(v.wait>8&&!seen(v.x,v.z,VT[v.ti].len/2+1)||v.wait>18||v.wait>6&&!v.story&&car.driving&&typeof STORY!=='undefined'&&STORY.on&&Math.hypot(v.x-car.x,v.z-car.z)<35&&STORY.near(v.x,v.z)<9))removeVeh(v)}   /* Level 1: no endless jams, and a jam on your route clears after a few seconds */
  if(PEACE&&car.driving&&typeof STORY!=='undefined'&&STORY.on){const sp=Math.hypot(car.vx,car.vz),hx=sp>1?car.vx/sp:Math.cos(car.yaw),hz=sp>1?car.vz/sp:-Math.sin(car.yaw);
   for(const v of S.list){if(!(v.wait>1.5)||v.story||(v.pull||0)>3.5)continue;const dx=v.x-car.x,dz=v.z-car.z;if(dx*dx+dz*dz>22*22)continue;const ah=dx*hx+dz*hz,sd=-dx*hz+dz*hx;if(ah<-3||Math.abs(sd)>4.5)continue;const sg=sd>=0?1:-1,m=Math.min(.08,4.5-Math.abs(sd));v.x+=-hz*sg*m;v.z+=hx*sg*m;v.pull=(v.pull||0)+m}}   /* Level 1: traffic stuck in front of you pulls over to let you by */
  if(!S.on)return;/* on the title screen: pack the street the camera is on, so every cut shows traffic */const att=typeof ATTRACT!=='undefined'&&ATTRACT.on,R1=att?110:S.R1;S.tgt=scan(CX,CZ,warp?(att?8:35):S.R0,R1)*(att?2.5:1);let n=0;for(const v of S.list)if((v.x-CX)**2+(v.z-CZ)**2<R1*R1)n++;
  const want=Math.min(Math.round(S.tgt)-n,S.CAP-S.list.length,warp?99:2);for(let k=0,tr=0;k<want&&tr<(warp?900:24);tr++)if(spawn(warp))k++}
 // the next turn (a side road now and then) or what to do at the end of the road, decided 40 m ahead; null = turn round
 function choose(v,L){const T=VT[v.ti];let tot=0;for(const o of L)tot+=tooBig(T,o.r)?0:o.w;if(!tot)return null;let x=Math.random()*tot;
  for(const o of L){x-=tooBig(T,o.r)?0:o.w;if(x<=0)return o}return null}
 function plan(v){const r=v.r,d=v.dir,E=d>0?r.x1:r.x0,T=VT[v.ti];
  while(v.xi<E.length){const e=E[v.xi],ah=(e.s-v.s)*d;if(ah<3){v.xi++;continue}if(ah>40)return;v.xi++;
   let m=0;for(const o of e.o)m=Math.max(m,o.w);if(Math.random()<Math.min(.3,m*.045)){const o=choose(v,e.o);if(o){v.nx=o;v.at=e.s;v.sd=o.r.hw+T.len/2+.5;return}}}
  if((d>0?r.len-v.s:v.s)>40)return;v.nx=choose(v,d>0?r.e1:r.e0);v.at=d>0?r.len:0;v.sd=v.nx?v.nx.r.hw+T.len/2+.5:0}
 // carry on into the next road from the same spot: the lane offset is eased in afterwards
 function enter(v,o){if(!o||!o.r)return;at(o.r,o.s+o.dir*.01);const dx=v.x-X,dz=v.z-Z;v.r=o.r;v.dir=o.dir;v.s=Math.max(-4,Math.min(o.r.len+4,o.s+dx*TX+dz*TZ));v.off=-dx*TZ+dz*TX;
  v.i=v.j=1;v.nx=undefined;v.xi=0;v.go=false;v.pt=0;v.tt=1.5}
 const canTurn=v=>{const R=VT[v.ti].len/2+.2;for(const w of S.list)if(w!==v&&w.r===v.r){const al=(w.s-v.s)*v.dir,W=VT[w.ti];
  if(Math.hypot(Math.max(0,Math.abs(al)-W.len/2),Math.max(0,Math.abs(w.off-v.off)-W.wid/2))<R||w.dir!==v.dir&&w.v>.3&&al>0&&al<25)return false}return true};
 function uturn(v){v.dir=-v.dir;v.nx=undefined;v.xi=0;v.go=false;v.pt=0;v.wait=0;v.v=Math.min(v.v,1.5);v.tt=1.5}
 // can we join (or cross into) road o now? nothing coming along it, nothing oncoming when turning left across, the
 // junction empty, the player's car not about to arrive; vehicles waiting at their own give-way line do not count
 function clear(v,o){at(o.r,o.s);const jx=X,jz=Z,inner=v.at!==(v.dir>0?v.r.len:0);
  for(const w of S.list){if(w===v||w.nx&&w.nx.yld&&!w.go)continue;
   if(w.r===o.r){const de=(o.s-w.s)*w.dir;if(de>-7&&de<9+w.v*2.5||w.dir===o.dir&&Math.abs(w.s-o.s)<8)return false}
   if(inner&&o.left&&w.r===v.r&&w.dir!==v.dir){const de=(v.at-w.s)*w.dir;if(de>-6&&de<12+w.v*2.5)return false}
   if((w.x-jx)**2+(w.z-jz)**2<30)return false}
  if(car.spawned&&Math.hypot(car.x-jx,car.z-jz)<6+Math.hypot(car.vx,car.vz)*2.5)return false;
  return !player.visible||Math.hypot(player.position.x-jx,player.position.z-jz)>4}
 // what is near this vehicle's road, in its frame: along (ahead +), across (right +), half sizes across and along, speed
 // along our heading, flags (1 still, 2 oncoming, 4 the player, 8 same road, 16 on the road we turn into, 32 other traffic,
 // 64 parked or the player's car)
 function add(al,q,eq,el,vl,fl,o){if(nOB>=48)return;const k=nOB*6;OB[k]=al;OB[k+1]=q;OB[k+2]=eq;OB[k+3]=el;OB[k+4]=vl;OB[k+5]=fl;OR[nOB++]=o}
 function local(o,x,z,yaw,len,wid,vl,fl,cx,cz,hx,hz,hy,W2){const dx=x-cx,dz=z-cz,al=dx*hx+dz*hz;if(al<-12||al>32)return;const q=-dx*hz+dz*hx;if(q>W2||q<-W2)return;
  const da=yaw-hy,ca=Math.abs(Math.cos(da)),sa=Math.abs(Math.sin(da));add(al,q,sa*len/2+ca*wid/2,ca*len/2+sa*wid/2,vl,fl,o)}
 function scanObs(v,cx,cz,hx,hz,hy,d,nx,ra){nOB=0;const r=v.r,W2=r.hw+5;
  for(const w of VEH){if(w===v||v.ghost>0&&w===v.gv)continue;const dx=w.x-cx,dz=w.z-cz;if(dx>75||dx<-75||dz>75||dz<-75)continue;const W=VT[w.ti],ai=w.mode==='ai';
   if(ai&&w.r===r){const al=(w.s-v.s)*d;if(al>-15&&al<80){const ca=Math.abs(Math.cos(w.yaw-hy)),sa=Math.abs(Math.sin(w.yaw-hy));add(al,w.off*d,sa*W.len/2+ca*W.wid/2,ca*W.len/2+sa*W.wid/2,w.dir===d?w.v:-w.v,8|(w.dir!==d?2:0)|(w.v<.3?1:0),w)}continue}
   if(ai&&nx&&w.r===nx.r&&w.dir===nx.dir){const al=ra+(w.s-nx.s)*nx.dir;if(al>0&&al<70)add(al,v.off*d,W.wid/2,W.len/2,w.v,16,w);continue}
   const c=Math.cos(w.yaw-hy),vl=ai?w.v*c:0;local(w,w.x,w.z,w.yaw,W.len,W.wid,vl,ai?32|(vl<-.5?2:0)|(w.v<.3?1:0):65,cx,cz,hx,hz,hy,W2)}
  if(car.spawned){const P=car.P,sp=car.vx*hx+car.vz*hz;local(car,car.x,car.z,car.yaw,P.len,P.wid,sp,Math.hypot(car.vx,car.vz)<.5?65:sp<-.5?2:0,cx,cz,hx,hz,hy,W2)}
  if(player.visible){const p=player.position,dx=p.x-cx,dz=p.z-cz,al=dx*hx+dz*hz,q=-dx*hz+dz*hx;if(al>-3&&al<30&&Math.abs(q)<W2)add(al,q,.6,-.4,0,5,player)}
  for(const p of PEDS){const dx=p.x-cx,dz=p.z-cz,al=dx*hx+dz*hz,q=-dx*hz+dz*hx;if(al>0&&al<20&&Math.abs(q)<W2)add(al,q,.5,.3,0,5,p)}}
 // is the strip at offset qp clear to pull out into? (oncoming traffic far enough off for the time it takes to get past)
 function free(T,qp,li,v0,vv,A){const m=T.wid/2+.25,G=OB[li*6]+OB[li*6+3]+Math.max(0,OB[li*6+4])*2,D=G+T.len,tp=D/Math.max(1,(vv+Math.min(v0,Math.sqrt(vv*vv+2*A*D)))/2);for(let i=0;i<nOB;i++){if(i===li)continue;const k=i*6,al=OB[k];if(Math.abs(OB[k+1]-qp)>=m+OB[k+2])continue;
  if(OB[k+5]&2?al>-T.len&&al<Math.min(75,G+T.len+6+(1-OB[k+4])*tp):al>-T.len/2-OB[k+3]&&al<G+T.len*1.5+6)return false}return true}
 function drive(v,dt){
  const T=VT[v.ti],r=v.r,d=v.dir;if(v.nx===undefined)plan(v);
  at(r,v.s,v);const cx=X,cz=Z,tx=TX,tz=TZ,hx=tx*d,hz=tz*d,hy=Math.atan2(-hz,hx),nx=v.nx,ra=nx!==undefined?(v.at-v.s)*d:1e9,q=v.off*d;
  // cruising speed on this road, less for the bend ahead and for the turn (or turning round) at the end
  if(v.panic>0)v.panic-=dt;const pan=v.panic>0,small=T.bike||T.wid<1.45;
  let v0=Math.min(VCAP[v.ti],r.vl)*v.vm*(pan?1.7:1);if(v.lag>1.6)v0=Math.min(v0,v.lag>3?.5:Math.max(1.4,v0*(1-(v.lag-1.6)*.4)));const La=Math.min(5+v.v*1.6,d>0?r.len-v.s:v.s);
  if(La>2){at(r,v.s+d*La,v,1);const c=tx*TX+tz*TZ;if(c<.995)v0=Math.min(v0,Math.sqrt(2.2*La/Math.acos(Math.max(-1,c))))}
  if(nx!==undefined){const vt=nx?(nx.ang<.35?v0:Math.max(2.5,Math.sqrt(13/nx.ang))):1.5;v0=Math.min(v0,Math.sqrt(vt*vt+4.4*Math.max(0,ra-1)))}
  // the nearest thing ahead that overlaps our strip of road
  scanObs(v,cx,cz,hx,hz,hy,d,nx,ra);let G=1e9,VL=0,L=-1;const hw2=T.wid/2+Math.min(.6,Math.abs(Math.sin(v.yaw-hy))*T.len/2);
  for(let i=0;i<nOB;i++){const k=i*6,g=OB[k]-T.len/2-OB[k+3];if(OB[k]<=0||Math.abs(OB[k+1]-q)>=T.wid/2+OB[k+2]+(g>0?.2:0))continue;if(g<G){G=g;VL=OB[k+4];L=i}}
  // a dead end: stop at the end until there is room to turn round; give way: wait at the line until it is clear (or
  // long enough that someone has to go)
  if(nx===null){const g=ra+(T.bike?1.2:2)+.3;if(g<G){G=g;VL=0;L=-2}}
  if(nx&&nx.yld&&!v.go&&ra<v.sd+10){if(clear(v,nx)||v.wait>12)v.go=true;else{const g=ra-v.sd+(T.bike?1.2:2);if(g<G){G=g;VL=0;L=-2}}}
  // smooth speed: the intelligent driver model (free road, plus the gap to what is ahead)
  const A=v.A;let a=A*(1-Math.min(81,(v.v/Math.max(v0,.1))**4));
  if(G<1e8){const ss=(T.bike?1.2:2)+Math.max(0,v.v*(T.bike?.8:1.2)+v.v*(v.v-Math.max(-5,VL))/(2*Math.sqrt(A*3.5)));a-=A*(ss/Math.max(G,.05))**2}
  v.v=Math.max(0,v.v+Math.max(-9,Math.min(A,a))*dt);if(G<.25&&L!==-2)v.v=0;
  // pull out round something parked, stopped or much slower (oncoming: keep right of it) when that strip is clear
  let tq=pref(v.ti,r,v.kq,v.ph);
  if(v.pt>0){v.pt-=dt;let i=-1;for(let k=0;k<nOB;k++)if(OR[k]===v.pl){i=k;break}
   if(i<0||OB[i*6]<-(T.len/2+OB[i*6+3]+1.5))v.pt=0;else if(OB[i*6]-OB[i*6+3]>T.len/2+1&&!free(T,v.pq,i,v0,v.v,v.A))v.pt=0;else tq=v.pq}
  else if(L>=0&&G<22+v.v*2){const k=L*6,fl=OB[k+5],lv=OB[k+4];
   // (a little wider if a second one further on sticks out more)
   if(!(fl&20)||small||pan)ps:for(const sd of fl&2?SDO:fl&64?SDP:SDL)for(const ex of EXW){const qp=OB[k+1]+sd*(OB[k+2]+T.wid/2+.3+ex),split=T.bike&&qp-T.wid/2>-.3;
    if((fl&66||split||lv>.5&&lv<v0*.7&&ra>30)&&Math.abs(qp)<=r.hw-T.wid/2+(fl&2||sd>0?.3:T.bike?.15:-.05)&&free(T,qp,L,v0,v.v,v.A)){v.pq=qp;v.pl=OR[L];v.pt=8;tq=qp;break ps}}}
  if(v.hk>0){v.hk-=dt;tq=v.hkq;v.tt=Math.max(v.tt,.3)}   /* honked at: pull over to the edge away from you */
  const rate=(T.bike?2.2:1.4)*(v.tt>0?1.8:1)*Math.max(v.tt>0?.6:.25,Math.min(1,v.v/3)),rt=Math.min(rate,.3*Math.max(v.v,2));v.tt=Math.max(0,v.tt-dt);
  let nq=q+Math.max(-rt*dt,Math.min(rt*dt,(tq-q)*Math.min(1,dt*2.5)));
  for(let i=0;i<nOB;i++){const k=i*6,m=hw2+OB[k+2]+.1;if(Math.abs(OB[k])<T.len/2+OB[k+3]&&Math.abs(OB[k+1]-nq)<m&&Math.abs(OB[k+1]-nq)<Math.abs(OB[k+1]-q)){nq=q;break}}
  v.off=nq*d;v.s+=v.v*d*dt;
  // stuck behind something that will not move: turn round; nose to nose with crossing traffic: squeeze through
  if(v.v<.3){v.wait+=dt;const w1=pan?1.2:small?3:9,w2=pan?1:small?2.5:8;if(L>=0){const fl=OB[L*6+5];if(v.wait>w1&&(fl&64||pan||small&&v.wait>w1*2)&&G<8){if(canTurn(v))uturn(v)}else if(v.wait>w2&&(fl&34||small)){v.ghost=2.5;v.gv=OR[L]}}}else v.wait=0;v.ghost=Math.max(0,v.ghost-dt);
  at(v.r,v.s,v);const px=X-TZ*v.off,pz=Z+TX*v.off;let sl=Math.atan2((nq-q)/dt,Math.max(v.v,3));
  // into the next road, or round at the end of this one
  if(v.nx!==undefined&&v.r===r&&v.dir===d){const r2=(v.at-v.s)*d;if(v.nx===null){if(r2<.4&&canTurn(v)){uturn(v);sl=0}}else if(r2<=(v.nx.ang>.5?1.5:0)){enter(v,v.nx);sl=0}}
  // face along the road, slanted by any drift across it; motorbikes lean into turns
  const y0=v.yaw;
  {const D=v.dir,rm=T.bike?1.5:small?1.9:Math.max(2.2,T.len*.62),o=v.off*D,LA=Math.max(small?1.7:T.len*.6,Math.min(6,(small?1.1:T.len*.45)+v.v*.42)),n=v.nx,e=n?(v.at-v.s)*D:1e9;
   if(n&&e<LA){at(n.r,n.s+n.dir*(LA-Math.max(0,e)));D2=n.dir;const w=Math.min(o,n.r.hw-.4);S.steer(v,px,pz,X-TZ*D2*w,Z+TX*D2*w,v.v,rm,dt)}
   else{at(v.r,v.s+D*LA);S.steer(v,px,pz,X-TZ*v.off,Z+TX*v.off,v.v,rm,dt)}}
  const yr=wrapA(v.yaw-y0)/dt,lean=T.bike?(v.ln=(v.ln||0)+(Math.max(-.42,Math.min(.42,-yr*v.v*.075))-(v.ln||0))*Math.min(1,dt*5))+Math.sin(t*.7+v.ph)*.03:0;
  v.mesh.position.set(v.x,Math.max(islandH(v.x,v.z),.2)+v.r.lift+Math.sin(t*9+v.s)*.015*Math.min(1,v.v),v.z);hillTilt(v.mesh,v.x,v.z,v.yaw,VT[v.ti].len,lean,VT[v.ti].bike)}
 // gunfire, shootings and explosions send nearby traffic fleeing
 S.scare=(x,z,r)=>{for(const v of S.list){const d=Math.hypot(v.x-x,v.z-z);if(d<r){v.panic=6+Math.random()*4;if((VT[v.ti].bike||VT[v.ti].wid<1.45)&&d<r*.5&&v.v<2&&canTurn(v)&&Math.random()<.6)uturn(v)}}};
 S.step=dt=>{if(!(dt>0))return;S.tk-=dt;if(S.tk<=0){S.tk=.25;manage()}for(const v of S.list)if(!dmgHold(v,dt))drive(v,dt)};
 return S})();
//@@ 1380 traffic runs from crimes, traffic runs from blasts
CRIME.on('crime',(k,x,z)=>{if(/gunfire|shooting|explosion|murder|copmurder/.test(k)&&TRAF.scare)TRAF.scare(x,z,k==='explosion'?70:45)});
if(typeof DMG!=='undefined'&&DMG.on)DMG.on('boom',(x,z)=>TRAF.scare&&TRAF.scare(x,z,70));
//@@ 1690 VEH, PEDS, ABAND, addVeh
// world vehicles: parked, or driven along the roads with people inside
const VEH=[],PEDS=[],ABAND=[];   /* ABAND: rides you left behind, oldest first (only the last 10 are kept) */
function addVeh(ti,ci,x,z,yaw,mode,extra){const ai=mode==='ai',drv=ai?(ti*3+ci)%LOOKS.length:null;
 const far=ISL.ready&&Math.hypot(x-focus.x,z-focus.z)>42,g=vehGeo(ti,ci,drv,ai,far),pl=TRAF.pool.get(g),m=pl&&pl.length?pl.pop():new THREE.Mesh(g,vehMat);m.rotation.order='YXZ';m.castShadow=true;m.receiveShadow=true;m.position.set(x,Math.max(islandH(x,z),.2),z);hillTilt(m,x,z,yaw,VT[ti].len,0,VT[ti].bike);scene.add(m);
 const v=Object.assign({ti,ci,x,z,yaw,mode,mesh:m,drv0:drv,drv,v:0,far,gp:ai},extra||{});VEH.push(v);return v}
//@@ 1710 removeVeh, buildVehicles, stepVehicles
function removeVeh(v){const j=VEH.indexOf(v);if(j<0)return;scene.remove(v.mesh);VEH.splice(j,1);const g=v.mesh.geometry;(TRAF.pool.get(g)||TRAF.pool.set(g,[]).get(g)).push(v.mesh);const i=TRAF.list.indexOf(v);if(i>=0)TRAF.list.splice(i,1)}
function buildVehicles(D){
 let rs=77;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 const HW={primary:4,secondary:3.75,tertiary:3.25,unclassified:2.5,residential:2.5,living_street:2,service:1.75};
 const routes=[];for(const r of D.roads){const hw=HW[r.c];if(!hw||r.p[1]<-3600)continue;const pts=[],cum=[0];for(let i=0;i<r.p.length;i+=2){pts.push([r.p[i],-r.p[i+1]]);if(i)cum.push(cum[cum.length-1]+Math.hypot(pts[pts.length-1][0]-pts[pts.length-2][0],pts[pts.length-1][1]-pts[pts.length-2][1]))}
  const len=cum[cum.length-1];if(len<40)continue;routes.push({pts,cum,len,hw,c:r.c,wb:r.p[0]<700&&r.p[1]>-2900&&r.p[1]<300})}
 const sandP=D.areas.filter(a=>a.k==='beach').map(a=>{const q=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<a.p.length;i+=2){const x=a.p[i],z=-a.p[i+1];q.push(x,z);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}return{q,x0,x1,z0,z1}});
 const onSand=(x,z)=>sandP.some(a=>{if(x<a.x0||x>a.x1||z<a.z0||z>a.z1)return false;let c=false;const q=a.q,n=q.length/2;for(let i=0,j=n-1;i<n;j=i++){if((q[2*i+1]>z)!==(q[2*j+1]>z)&&x<(q[2*j]-q[2*i])*(z-q[2*i+1])/(q[2*j+1]-q[2*i+1])+q[2*i])c=!c}return c});
 ISL.onSand=(x,z)=>onSand(x,z)||!!(ISL.wbSand&&ISL.wbSand(x,z));
 const okAt=(x,z,T,yaw)=>{const q=Math.max(0,T.len/2-T.wid/2),fx=Math.cos(yaw||0),fz=-Math.sin(yaw||0);for(const k of [-1,0,1]){const px=x+fx*q*k,pz=z+fz*q*k;if(islandElev(px,pz)<.3||onSand(px,pz)||pushOutB(px,pz,T.wid/2+.4))return false}return true};
 // how common each kind is on the Street View roads: e-trikes, scooters and motorbikes everywhere, a few vans and
 // multicabs, the odd SUV, truck or jeepney; golf carts and ATVs are rare
 const WGT=[5,22,8,8,10,14,14,4,1,4,7,3,1,3,1,1,6,5,0,6],WS=WGT.reduce((a,b)=>a+b,0),pickT=()=>{let r=R()*WS;for(let i=0;i<WGT.length;i++){r-=WGT[i];if(r<=0)return i}return 1};
 const kerb=(r,T,s,side)=>{const [x,z,dx,dz]=routeAt(r,s),o=T.bike?r.hw+.6:Math.max(.5,r.hw-T.wid/2-.2);return[x-dz*o*side,z+dx*o*side,Math.atan2(-dz,dx)+(side<0?Math.PI:0)]};
 // the pickup waits at the kerb of the nearest proper street (not a hotel service lane): try spots by distance until one is clear
 const S=ISL.start;if(S){const C=[];for(const r of routes)for(let s=3;s<r.len-3;s+=3){const [x,z]=routeAt(r,s),d=Math.hypot(x-S.x,z-S.z)+(r.c==='service'?400:0);if(d<600)C.push([d,r,s])}
  C.sort((a,b)=>a[0]-b[0]);
  outer:for(const [,r,s] of C)for(const side of [1,-1]){const q=kerb(r,VT[0],s,side);if(okAt(q[0],q[1],VT[0],q[2])){S.car={x:q[0],z:q[1],yaw:q[2]};break outer}}}
 const wbR=routes.filter(r=>r.wb);
 for(let ti=1;ti<VT.length;ti++)for(let tries=0;tries<60;tries++){const r=wbR[Math.floor(R()*wbR.length)],q=kerb(r,VT[ti],R()*r.len,R()<.5?1:-1);if(okAt(q[0],q[1],VT[ti],q[2])){addVeh(ti,vehCi(ti,R(),4),q[0],q[1],q[2],'parked');break}}
 // parked along the kerbs, most of them on the White Beach side
 const big=routes.filter(r=>r.len>150&&r.c!=='service'),wb=routes.filter(r=>r.wb);
 for(let n=0,tries=0;n<70&&tries<2000;tries++){const r=(R()<.75?wb:routes)[Math.floor(R()*(R()<.75?wb.length:routes.length))];if(!r)continue;
  const ti=pickT(),T=VT[ti],[px,pz,yaw]=kerb(r,T,R()*r.len,R()<.5?1:-1);if(!okAt(px,pz,T,yaw))continue;addVeh(ti,vehCi(ti,R(),4),px,pz,yaw,'parked');n++}
 for(let n=0,tries=0;n<26&&tries<600;tries++){const pool=wb.filter(r=>r.hw<=2.5&&r.len>20),r=pool[Math.floor(R()*pool.length)];if(!r)break;
  const side=R()<.5?1:-1,s0=4+R()*(r.len-14),k=3+Math.floor(R()*4);let put=0;
  for(let i=0;i<k;i++){const ti=R()<.5?5:6,T=VT[ti],[x,z,dx,dz]=routeAt(r,s0+i*1.0),o=r.hw-.35,px=x-dz*o*side,pz=z+dx*o*side,yaw=Math.atan2(-dz,dx)+side*.55+(side<0?Math.PI:0);
   if(okAt(px,pz,{len:1,wid:.5},yaw)){addVeh(ti,vehCi(ti,R(),3),px,pz,yaw,'parked');put++}}
  if(put)n++}
 // driving: a ring of AI traffic kept round the player on every road (see TRAF)
 TRAF.build(D);
 ISL.counts.vehicles={parked:VEH.filter(v=>v.mode==='parked').length,driving:VEH.filter(v=>v.mode==='ai').length};
}
/* vehicles near you are drawn in full, the rest in the light version; a few are looked at each frame */
let _lodI=0;
function vehDetail(){const n=VEH.length;for(let k=Math.min(n,14);k>0;k--){const v=VEH[_lodI=(_lodI+1)%n];if(v.pol)continue;const d=Math.hypot(v.x-focus.x,v.z-focus.z),far=v.far?d>38:d>44;if(far===!!v.far)continue;v.far=far;v.mesh.geometry=vehGeo(v.ti,v.ci,v.gp?v.drv0:null,v.gp,far)}}
function stepVehicles(dt){
 if(!ISL.ready||where!=='island')return;
 vehDetail();
 TRAF.step(dt);
 if(ABAND.length>10){const o=ABAND[0],F=car.driving?car:player.position;if(VEH.indexOf(o)<0||o.mode!=='parked')ABAND.shift();else if(Math.hypot(o.x-F.x,o.z-F.z)>250){ABAND.shift();removeVeh(o)}}
 for(let i=PEDS.length-1;i>=0;i--){const p=PEDS[i];p.t+=dt;const M=p.M;
  if(p.t<.55){const k=p.t/.55;M.g.rotation.x=-1.3*Math.sin(k*Math.PI);p.x+=p.hx*3*dt;p.z+=p.hz*3*dt}
  else{M.g.rotation.x=0;const sp=p.t<5?4:1.4;p.x+=p.hx*sp*dt;p.z+=p.hz*sp*dt;if(blocked(p.x,p.z)){p.hx=-p.hx;p.hz=-p.hz}
   const ph=p.t*(p.t<5?11:6);M.legs[0].rotation.x=Math.sin(ph)*.6;M.legs[1].rotation.x=-M.legs[0].rotation.x;M.arms[0].rotation.x=-Math.sin(ph)*.6;M.arms[1].rotation.x=-M.arms[0].rotation.x}
  M.g.position.set(p.x,Math.max(islandH(p.x,p.z),.2),p.z);M.g.rotation.y=Math.atan2(p.hx,p.hz);
  if(p.t>25){scene.remove(M.g);M.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();[].concat(o.material).forEach(m=>m.dispose())}});PEDS.splice(i,1)}}
}
//@@ 1850 MTBS, BEACHBIKE
/* MTBS: mountain bikes leaning on palms at the top of White Beach, each with its owner, a kid sitting in the shade with a
   coconut (after a photo). Pay him to borrow it (RENT ₱250), or just ride off on it: if he sees, it's theft in front of everyone */
var MTBS={built:false,list:[],PRICE:250,
 build(){if(this.built)return true;if(typeof NPPL==='undefined'||!NPPL.path||!NPPL.plen||typeof VT==='undefined'||typeof addVeh!=='function'||!TREES.length)return false;
  const ti=VT.findIndex(t=>t.n==='mountain bike');if(ti<0)return this.built=true;
  this.miss=[];for(const f0 of [.12,.37,.6,.84])for(let tr=0;tr<6;tr++){const f=f0+tr*.012;const [x,z,tx,tz]=NPPL.at(NPPL.plen*f),l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x+nx*8,z+nz*8)<islandElev(x-nx*8,z-nz*8)){nx=-nx;nz=-nz}
   let best=null,bd=1e9;for(const T of TREES){const dx=T[1]-x,dz=T[3]-z;if(Math.abs(dx)>25||Math.abs(dz)>25)continue;const d=Math.hypot(dx,dz);if(d<bd&&d>2&&islandElev(T[1],T[3])>.15){bd=d;best=T}}if(!best){this.miss.push([f,'tree']);continue}
   const ux=tx/l,uz=tz/l,r=.45*(best[4]||1),side=-1;let bx=best[1]+(x-best[1])/bd*(r+.35),bz=best[3]+(z-best[3])/bd*(r+.35);if(pushOutB(bx,bz,.5)){this.miss.push([f,'blk']);continue}
   const yaw=Math.atan2(-uz,ux),v=addVeh(ti,0,bx,bz,yaw,'parked');if(!v)continue;v.mesh.rotation.x=.16;
   const P=personModel({skin:'#6e4528',top:'#1f9a4a',topKind:'tank',trim:'#f0b020',bottom:'#b8935a',bottomKind:'shorts',hair:'#121010',shades:true});
   const kx=bx-(x-best[1])/bd*.5-ux*1.5,kz=bz-(z-best[3])/bd*.5-uz*1.5;P.g.position.set(kx,Math.max(0,heightAt(kx,kz)),kz);P.g.rotation.y=Math.atan2(best[1]-kx,best[3]-kz);
   P.arms[0].rotation.x=-.7;scene.add(P.g);
   const co=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),toon({color:'#5f9a2a'}));co.visible=false;co.scale.setScalar(.001);co.position.set(kx+ux*.4,Math.max(0,heightAt(kx,kz))+.13,kz+uz*.4);scene.add(co);
   const o={v,P,co,x:bx,z:bz};v.kidSees=()=>this.kidOn()&&Math.hypot(player.position.x-kx,player.position.z-kz)<14;this.list.push(o);break}
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.act());return this.built=true},
 kidOn(){return !(typeof NIGHT!=='undefined'&&NIGHT.on)},
 near(){if(car.driving||MODE||CRIME.state||where!=='island'||SEA.sw||!this.kidOn())return null;const p=player.position;
  for(const o of this.list)if(!o.v.paid&&VEH.includes(o.v)&&o.v.mode==='parked'&&Math.hypot(o.v.x-p.x,o.v.z-p.z)<2.6)return o;return null},
 hint(){const o=this.near();if(!o)return '';const t=APP||usedTouch?'Tap':'Press E';return CRIME.cash<this.PRICE?'Mountain bike: no cash. '+t+' to GRAB it and ride off (Heat goes up)':'Mountain bike: '+t+' to RENT it from the owner (₱'+this.PRICE+')'},
 act(){return this.near()?(CRIME.cash<this.PRICE?'STEAL':'RENT'):''},
 use(){const o=this.near();if(!o)return false;if(CRIME.cash<this.PRICE){grabHeat();o.v.paid=1;toast('"Hoy! My bike!" You ride off on it. Heat up',2.4);return false}if(CRIME.cash<this.PRICE){toast('Mountain bike: ₱'+this.PRICE+'. You can\'t afford it',2);return true}addCash(-this.PRICE);try{SFX.play&&SFX.play('cash')}catch(e){}
  o.v.paid=1;toast('The owner nods: "Sige, sir!" The bike is yours for the day. Get on and ride',3);return true},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('mtb',e);this.built=true}}return}
  const on=this.kidOn()&&where==='island';for(const o of this.list){o.P.g.visible=on;o.co.visible=on}}};
/* BEACHBIKE: bicycles on White Beach. Strictly not allowed, but nobody really minds: a police officer or guard nearby blows
   his whistle and calls out, then goes back to what he was doing. No Heat, no chase. */
var BEACHBIKE={wT:0,
 step(dt){this.wT-=dt;if(this.wT>0||!car.driving||where!=='island'||typeof VT==='undefined')return;const T=VT[car.type];if(!T||!(T.n==='bicycle'||T.n==='mountain bike'))return;
  const x=car.x,z=car.z;if(!(ISL.onSand&&ISL.onSand(x,z)))return;if(CRIME.state||CRIME.heat>0)return;
  let w=null,d=35;const L=[];if(typeof POLICE!=='undefined')for(const c of POLICE.cops)if(!c.dead)L.push([c.x,c.z,'Police']);
  if(typeof GUARDS!=='undefined'&&GUARDS.posts)for(const P of GUARDS.posts)L.push([P.x,P.z,'Security']);if(typeof LIFEG!=='undefined')for(const c of LIFEG.list)L.push([c.x,c.z,'Lifeguard']);
  for(const q of L){const e=Math.hypot(q[0]-x,q[1]-z);if(e<d){d=e;w=q}}if(!w){this.wT=2;return}
  this.wT=45;try{if(typeof SFX!=='undefined'&&SFX.ready)SFX.P.whistle(w[0],w[1])}catch(e){}
  const M=['"Sir! No bikes on the beach!" Then he shrugs and looks away','"Hoy! Bawal bike dito!" Nobody follows it up','"Sir, walk your bike please!" He has already lost interest'];
  toast(w[2]+': *whistle!* '+M[Math.floor(Math.random()*M.length)],3)}};
//@@ 2040 HONK
/* HONK: sound the horn and the traffic just ahead pulls over out of your way */
var HONK={list:[],t:0,seen:0,
 ahead(R){if(typeof car==='undefined'||!car.driving||typeof TRAF==='undefined')return [];const h=Math.hypot(car.vx,car.vz),fx=h>1?car.vx/h:Math.sin(car.yaw||0),fz=h>1?car.vz/h:Math.cos(car.yaw||0),out=[];
  for(const v of TRAF.list){const dx=v.x-car.x,dz=v.z-car.z,f=dx*fx+dz*fz,s=dx*fz-dz*fx;if(f>-2&&f<R&&Math.abs(s)<7)out.push({v,s,fx,fz})}return out},
 near(){const now=performance.now();if(this.ahead(32).length)this.seen=now;return now-this.seen<2500},
 /* 2.04: each ride sounds like itself: a bell on pedal bikes, a nasal "meep meep" on tricycles, scooters and motorbikes,
    a two-tone car horn on cars, vans and pickups, and the big two-blast air horn only on jeepneys and trucks */
 kind(){const n=(typeof car!=='undefined'&&car.driving&&VT[car.type]&&VT[car.type].n)||'';
  return /bicycle|mountain bike|pedicab/.test(n)?'bell':/trike|tricycle|scooter|motorbike|e-bike|golf|ATV/.test(n)?'beep':/jeepney|truck|shuttle/.test(n)?'air':'car'},
 blast(){try{const S=SFX;if(!S||!S.on||!S.ctx)return;const c=S.ctx,t0=c.currentTime,dst=S.master||c.destination,k=this.kind();
  const env=(g,a,len,v)=>{g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+.015);g.gain.setValueAtTime(v,a+Math.max(.02,len-.04));g.gain.exponentialRampToValueAtTime(.0001,a+len)},
   osc=(type,f,g,a,len)=>{const o=c.createOscillator();o.type=type;o.frequency.value=f;o.connect(g);o.start(a);o.stop(a+len+.03);return o};
  if(k==='bell'){for(const st of[0,.16]){const g=c.createGain(),a=t0+st;g.connect(dst);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(.35,a+.005);g.gain.exponentialRampToValueAtTime(.0001,a+.45);
    for(const f of[2350,3120,4480])osc('sine',f,g,a,.45)}return}
  const g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';g.connect(lp);lp.connect(dst);
  if(k==='beep'){lp.frequency.value=3200;for(const [st,len] of[[0,.13],[.19,.16]]){env(g,t0+st,len,.32);for(const f of[540,680])osc('square',f,g,t0+st,len)}return}
  if(k==='car'){lp.frequency.value=2600;env(g,t0,.42,.42);for(const f of[415,523,415*1.004])osc('sawtooth',f,g,t0,.42);return}
  lp.frequency.value=2400;   /* air horn: two blasts, detuned saw waves, loud */
  for(const [st,len] of[[0,.22],[.3,.55]]){env(g,t0+st,len,.55);for(const f of[311,392,466,311*1.006,392*.994])osc('sawtooth',f,g,t0+st,len)}}catch(e){try{SFX.P.horn()}catch(_){}}},
 go(){if(performance.now()-this.t<350)return;this.t=performance.now();this.blast();
  for(const q of this.ahead(45)){const v=q.v;let sd=q.s>=0?1:-1;if(Math.abs(q.s)<.5)sd=Math.random()<.5?1:-1;const r=v.r;if(!r||!r.pts||!r.cum)continue;let i=1;const n=r.cum.length-1;while(i<n&&r.cum[i]<v.s)i++;const L=r.cum[i]-r.cum[i-1]||1,TX=(r.pts[i][0]-r.pts[i-1][0])/L,TZ=(r.pts[i][1]-r.pts[i-1][1])/L,nx=-TZ,nz=TX,dd=v.dir||1;
   const side=((v.x-car.x)*nx+(v.z-car.z)*nz)>=0?1:-1,T=VT[v.ti],edge=Math.max(.5,(r.hw||3)-T.wid/2-.1);v.hkq=side*edge*dd;v.hk=4;v.v=Math.min(v.v||0,4);this.list.push({v,t:4})}},
 step(dt){this.list=this.list.filter(o=>(o.t-=dt)>0)}};
