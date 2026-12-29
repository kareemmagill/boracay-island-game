// The test track out at sea (ramp, bumps, pins, the red button) and the switch for trying out new rides.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0090 TX, TZ, TR, solids, seed, rnd, inTrack

// ---------- world layout ----------
const TX=12000, TZ=0, TR=330;            // the test track sits on its own pad far out at sea
const solids=[];
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
{const t=checker('#a9a4a2','#9d9895',8);t.repeat.set(TR/4,TR/4);
 const tg=new THREE.Mesh(new THREE.PlaneGeometry(TR*2,TR*2),toon({map:t}));
 tg.rotation.x=-Math.PI/2;tg.position.set(TX,-0.02,TZ);tg.receiveShadow=true;scene.add(tg)}
const inTrack=(x,z)=>Math.abs(x-TX)<TR+60&&Math.abs(z-TZ)<TR+60;
//@@ 1350 TESTKIT, timer

/* TESTKIT (temporary, for trying the new rides): every start and respawn puts you on the sand beside a beached dinghy,
   with a horse standing a few metres away and a skateboard on the nearest hard ground. Set TESTKIT.on=false to switch off.
   testkit2: it also parks one of every vehicle within about 37 m (TESTKIT.fleet; what went where is in TESTKIT.placed):
   every road vehicle type, your own car, an empty police car and the tour helicopter on the sand and ground behind you;
   a speedboat, tender, parasail boat, bangka, paraw, water taxi, catamaran, Coast Guard boat and the seaplane bow-out in the
   water beside the dinghy. Not the cruise ship. No toast. */
var TESTKIT={on:false,/* testing done */done:false,
 run(){if(!this.on||where!=='island'||(!RSTART&&performance.now()<90000)||typeof RIDES==='undefined'||!RIDES.ready||typeof DG==='undefined'||!DG.on||!DG.list.length)return false;
  if(typeof SB==='undefined'||!SB.on||typeof S3==='undefined'||!S3.on){this.w0=this.w0||performance.now();if(performance.now()-this.w0<20000)return false}   /* testkit2: wait (20 s at most) for the boats */
  const beached=DG.list.filter(b=>b.bx!=null&&!b.k&&!b.man&&!b.dead&&b.sy!=null&&b.g);if(!beached.length)return false;   /* testkit2: hidden (far away) ones count too */
  const pref=['Station 1','Station 3','Station 2','Diniwid','Puka Beach','Bulabog'].map(n=>MAP.labels.find(l=>l.n===n)).filter(Boolean);
  let d=beached[0];for(const L of pref){const c=beached.slice().sort((a,b)=>Math.hypot(a.bx-L.x,a.bz-L.z)-Math.hypot(b.bx-L.x,b.bz-L.z))[0];if(c&&Math.hypot(c.bx-L.x,c.bz-L.z)<400){d=c;break}}
  const [ix,iz]=rideShore(d.bx,d.bz),tx=-iz,tz=ix;
  /* you: 6 m up the beach from the dinghy */
  let px=d.x,pz=d.z;{const cy=Math.cos(d.yaw),sy=Math.sin(d.yaw);for(let m=0;m<60&&seaDepth(px,pz)>-.02;m++){px-=cy*.5;pz+=sy*.5}px-=cy;pz+=sy;for(let m=0;m<80&&(islandElev(px,pz)<.45||seaDepth(px,pz)>-.15);m++){px+=ix*.5;pz+=iz*.5}/* tkspread: always on dry sand, never in the sea */if(blocked(px,pz)){const f=findClear(px,pz,20);if(f){px=f[0];pz=f[1]}}}   /* dinghy2: straight behind the stern, 1 m up the sand (in the shallows on a long flat beach) */
  if(car.driving&&typeof exitCar==='function')exitCar();if(MODE&&MODE.exit)MODE.exit(true);
  player.position.set(px,heightAt(px,pz),pz);focus.set(px,Math.max(0,heightAt(px,pz)),pz);
  /* a horse standing 5 m along the beach (a free one: not led, not ridden) */
  const hs=RIDES.horses.filter(h=>h.st!=='led'&&h.st!=='ridden'&&!h.own);const h=hs.length?hs[0]:RIDES.horses[0];
  if(h){let hx=px+tx*5,hz=pz+tz*5;if(!rideClear(hx,hz,1.6)){hx=px-tx*5;hz=pz-tz*5}h.x=hx;h.z=hz;h.home=[hx,hz];h.v=0;h.st='idle';h.path=null;h.yaw=Math.atan2(-iz,ix);horsePlace(h)}
  /* a skateboard on the nearest hard ground inland (sand bogs it down); right beside you if there is none close */
  const bd=RIDES.boards.find(b=>!b.held);
  if(bd){let q=null;for(let r=4;r<=34&&!q;r+=2)for(let k=0;k<16&&!q;k++){const a=k/16*6.283,x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r;if(!rideSand(x,z)&&islandElev(x,z)>.3&&rideClear(x,z,.9)&&roadTop(x,z)<-50)q=[x,z]}
   if(!q)q=[px-tx*2.5,pz-tz*2.5];bd.x=q[0];bd.z=q[1];bd.vx=bd.vz=0;boardPlace(bd)}
  /* face the dinghy and the sea */
  const yaw=Math.atan2(d.bx-px,d.bz-pz);if(typeof chase!=='undefined'){chase.walkBehind=yaw+Math.PI;az=chase.walkBehind;pAnim.head=yaw}
  try{this.fleet(px,pz,ix,iz,tx,tz,d,h,bd)}catch(e){console.warn('testkit fleet',e)}
  this.done=true;return true},
 /* testkit2: one of every vehicle (not the cruise ship) parked round you. Land things take the nearest free spot on the sand or
    ground behind you (long side along the beach); boats and the seaplane the nearest free water deep enough, bow out to sea.
    Existing ones are moved (a moored bangka and a paraw are taken off their moorings as free boats, as when you take one). */
 fleet(px,pz,ix,iz,tx,tz,dg,hs,bd){const MAXD=55,/* tkspread: more room, wider gaps */U=[],out=[];this.placed=out;
  const free=C=>C.every(c=>U.every(u=>Math.hypot(u[0]-c[0],u[1]-c[1])>u[2]+c[2]));
  U.push([px,pz,3],[dg.x,dg.z,4]);if(hs)U.push([hs.x,hs.z,1.8]);if(bd)U.push([bd.x,bd.z,.9]);
  const AL=[0];for(let a=1.5;a<=34;a+=1.5)AL.push(a,-a);
  /* circles along a body's long axis (ux,uz): enough to cover len x wid */
  const circ=(x,z,ux,uz,len,wid,pad)=>{const n=Math.max(1,Math.ceil(len/wid)),C=[];for(let i=0;i<n;i++){const o=n>1?-(len-wid)/2+i*(len-wid)/(n-1):0;C.push([x+ux*o,z+uz*o,wid/2+pad])}return C};
  const LC=new Map(),okL=(x,z)=>{const k=Math.round(x*2)+','+Math.round(z*2);let v=LC.get(k);if(v===undefined){v=islandElev(x,z)>.2&&seaDepth(x,z)<-.1&&!pushOutB(x,z,.35)&&!(typeof inDeck==='function'&&inDeck(x,z,.5));LC.set(k,v)}return v};
  const landSpot=(len,wid)=>{let best=null,bdd=1e9;
   for(let b=-4;b<=MAXD;b+=1.5)for(const a of AL){const dd=Math.hypot(a,b);if(dd>MAXD||dd>=bdd)continue;const x=px+tx*a+ix*b,z=pz+tz*a+iz*b,C=circ(x,z,tx,tz,len,wid,1.7);
    if(!C.every(c=>okL(c[0],c[1])&&okL(c[0]+ix*c[2],c[1]+iz*c[2])&&okL(c[0]-ix*c[2],c[1]-iz*c[2])&&okL(c[0]+tx*c[2],c[1]+tz*c[2])&&okL(c[0]-tx*c[2],c[1]-tz*c[2])))continue;
    if(!free(C))continue;best=[x,z,C];bdd=dd}
   if(best)U.push(...best[2]);return best};
  const okW=(x,z,need)=>seaDepth(x,z)>=need&&!pushOutB(x,z,.5);
  const waterSpot=(hl,hw,need0)=>{for(const need of [need0,need0*.6,need0*.35]){let best=null,bdd=1e9;
    for(const a of AL)for(let b=-1;b>=-MAXD-hl;b-=1){const sx=px+tx*a+ix*b,sz=pz+tz*a+iz*b;if(seaDepth(sx,sz)<need)continue;
     const x=sx-ix*hl,z=sz-iz*hl,dd=Math.hypot(x-px,z-pz);if(dd>MAXD||dd>=bdd)break;
     const C=circ(x,z,-ix,-iz,hl*2,hw*2,2.6);if(!C.every(c=>okW(c[0],c[1],need*.7)))continue;if(!free(C))continue;best=[x,z,C];bdd=dd;break}
    if(best){U.push(...best[2]);return best}}return null};
  const dist=(x,z)=>Math.hypot(x-px,z-pz),near=L=>L.slice().sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z))[0];
  const note=(n,x,z)=>out.push({n,x,z,d:+dist(x,z).toFixed(1)});
  const landYaw=Math.atan2(-tz,tx),seaYaw=Math.atan2(iz,-ix);
  /* ---- the helicopter first (it needs the most room) */
  if(typeof HELI!=='undefined'&&HELI.on&&HELI.mode!=='player'&&HELI.modes&&HELI.modes.parked){const q=landSpot(12,12);
   if(q){const H=HELI;H.mode='parked';H.x=q[0];H.z=q[1];H.y=heightAt(q[0],q[1])+1;H.vx=H.vy=H.vz=0;H.wvx=H.wvz=0;H.wy=H.y;H.yaw=landYaw;H.wyaw=null;H.tgt=null;
    if(typeof S3!=='undefined'&&S3.hp&&S3.hp.ph==='wait')S3.hp.ph='fly';note('helicopter',q[0],q[1])}}
  /* ---- road vehicles: one of each type, biggest first; your own car; an empty police car */
  const used=new Set(),order=VT.map((T,i)=>i).sort((a,b)=>VT[b].len*VT[b].wid-VT[a].len*VT[a].wid);
  const park=(v,q)=>{v.x=q[0];v.z=q[1];v.yaw=landYaw;v.sx=v.sz=0;v.sw=0;v.v=0;if(v.mesh){v.mesh.position.set(q[0],Math.max(islandH(q[0],q[1]),.2),q[1]);v.mesh.rotation.set(0,landYaw,0)}};
  for(const ti of order){const T=VT[ti],q=landSpot(T.len,Math.max(T.wid,1));if(!q)continue;
   let v=near(VEH.filter(w=>w.ti===ti&&w.mode==='parked'&&!used.has(w)&&w.burnT==null&&w.hp!==0));
   if(!v)try{v=addVeh(ti,0,q[0],q[1],landYaw,'parked')}catch(e){v=null}
   if(v){used.add(v);park(v,q);note(T.n,q[0],q[1])}}
  if(car.spawned&&!car.driving&&car.P){const q=landSpot(car.P.len||4.5,car.P.wid||2);if(q){placeCar(q[0],q[1],landYaw);note('your car',q[0],q[1])}}
  if(typeof POLICE!=='undefined'){const v=near(POLICE.cars.filter(w=>w.mode==='police'&&w.pol&&!VT[w.ti].bike&&w.burnT==null));
   if(v){const T=VT[v.ti],q=landSpot(T.len,T.wid);if(q){const P=v.pol;
    for(const c of P.crew||[])if(!c.dead&&typeof dropCop==='function')dropCop(c);P.crew=[];P.crewIn=0;P.st='empty';P.spd=0;P.leave=null;
    if(typeof polGeo==='function')v.mesh.geometry=polGeo(v.ti,false);park(v,q);note('police car',q[0],q[1])}}}
  /* ---- boats and the seaplane, bow out to sea */
  const moor=(B,q,n)=>{B.x=q[0];B.z=q[1];B.yaw=seaYaw;B.vx=B.vz=0;B.u=0;B.r=0;B.thr=0;B.rud=0;B.ai=false;B.flee=0;
   if(B.anc)B.anc=[q[0],q[1],B.anc[2]||4];if(B.g){B.g.position.set(q[0],B.D.ry,q[1]);B.g.rotation.set(0,seaYaw,0)}note(n,q[0],q[1])};
  const sb=lab=>typeof SB==='undefined'?null:near(SB.boats.filter(b=>b.lab===lab&&!b.dead&&!b.man&&!b.ship&&!b.dg));
  const hwOf=D=>Math.max(D.out||0,D.hw||0,1);
  for(const [lab,need] of [['catamaran',1],['coast guard boat',.8],['water taxi',.7],['speedboat',.5],['parasail boat',.5],['tender',.45]]){const B=sb(lab);if(!B)continue;
   const q=waterSpot(B.D.hl,hwOf(B.D),need);if(q)moor(B,q,lab)}
  /* a moored bangka and a paraw: kept from the last test start if they are still about, else taken off their moorings */
  const fromLife=(k,keep,list,ok)=>{let B=this[keep];if(B&&(B.man||BOAT.free.indexOf(B)<0))B=null;
   if(!B){const o=near(list.filter(ok));if(!o)return null;B=seaBoat(k,o.mi|0,o.x,o.z,o.yaw,0,0);o.taken=B;if(o.im){o.im.setMatrixAt(o.j,SEA_M0);o.im.instanceMatrix.needsUpdate=true}this[keep]=B}
   return B};
  const bk=fromLife(0,'bk',life.boats,o=>!o.taken&&o.x!=null);if(bk){const q=waterSpot(bk.D.hl,Math.max(bk.D.rr||2.6,hwOf(bk.D)),.45);if(q)moor(bk,q,'bangka')}
  const pw=fromLife(1,'pw',life.sails,o=>!o.taken&&!o.motor&&o.x!=null);if(pw){const q=waterSpot(pw.D.hl,Math.max(pw.D.rr||2,hwOf(pw.D)),.5);if(q)moor(pw,q,'paraw')}
  if(typeof S3!=='undefined'&&S3.pl&&S3.pl.st!=='player'&&S3.pl.st!=='crashed'){const P=S3.pl,q=waterSpot(4,6,.6);
   if(q){Object.assign(P,{x:q[0],z:q[1],y:0,yaw:seaYaw,pitch:0,roll:0,spd:0,vy:0,thr:0,water:true,gnd:false,st:'moored',t:0,next:1e9});P.g.visible=true;P.g.position.set(q[0],seaWave(q[0],q[1])-.1,q[1]);P.g.rotation.set(0,seaYaw,0);note('seaplane',q[0],q[1])}}
  note('dinghy',dg.x,dg.z);if(hs)note('horse',hs.x,hs.z);if(bd)note('skateboard',bd.x,bd.z);
  return out}};
setInterval(()=>{if(!TESTKIT.done)TESTKIT.run()},250);
if(typeof CRIME!=='undefined'&&CRIME.on)CRIME.on('respawn',()=>{TESTKIT.done=false});
//@@ 1450 loopPts, curve, ribbon, trackTex, ribbon(), curbMat, padMesh, padMesh.position.set(), …

// ---------- test track ----------
// loop road around the test pad
const loopPts=[[-48,-26],[-15,-30],[0,-25],[15,-30],[48,-26],[60,0],[48,28],[0,32],[-48,28],[-60,0]].map(([x,z])=>new THREE.Vector3(TX+x,0,TZ+z));
const curve=new THREE.CatmullRomCurve3(loopPts,true,'centripetal');
function ribbon(w0,w1,y,mat,uvScale){
 const S=320,pos=[],uv=[],idx=[];
 for(let i=0;i<=S;i++){
  const t=i/S,p=curve.getPointAt(t%1),tg=curve.getTangentAt(t%1);const nx=-tg.z,nz=tg.x;
  pos.push(p.x+nx*w0,y,p.z+nz*w0,p.x+nx*w1,y,p.z+nz*w1);
  uv.push(t*uvScale,0,t*uvScale,(w1-w0)/2);
  if(i<S){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,mat);m.receiveShadow=true;
 if(g.attributes.normal.getY(0)<0){mat.side=THREE.DoubleSide}
 scene.add(m);return m;
}
const trackTex=checker('#bdb6b0','#aea7a2',8);
ribbon(-5,5,0.03,toon({map:trackTex,side:THREE.DoubleSide}),curve.getLength()/2);
const curbMat=toon({color:'#e8e0d2',side:THREE.DoubleSide});
ribbon(5,6.2,0.12,curbMat,1);ribbon(-6.2,-5,0.12,curbMat,1);

// test pad
const padMesh=new THREE.Mesh(new THREE.BoxGeometry(64,0.1,34),toon({color:'#d4ccc1'}));
padMesh.position.set(TX,0.0,TZ);padMesh.receiveShadow=true;scene.add(padMesh);
// asphalt strip with lines, running along x through the pad
const STRIP_W=9, SX0=-30, SX1=30;
const asph=new THREE.Mesh(new THREE.PlaneGeometry(SX1-SX0,STRIP_W),toon({color:'#4d4b52'}));
asph.rotation.x=-Math.PI/2;asph.position.set(TX,0.06,TZ);asph.receiveShadow=true;scene.add(asph);
const lineWhite=toon({color:'#f4efe6'});
function flat(w,d,x,z,y,mat){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(TX+x,y,TZ+z);m.receiveShadow=true;scene.add(m);return m}
flat(SX1-SX0,0.25,0,-STRIP_W/2+0.5,0.07,lineWhite);flat(SX1-SX0,0.25,0,STRIP_W/2-0.5,0.07,lineWhite);
for(let x=SX0+2;x<SX1-1;x+=4)flat(1.8,0.22,x,0,0.07,lineWhite);
// checkered start line
const startTex=texCanvas(4,16,(x)=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#1c1a20':'#f4efe6';x.fillRect(j,i,1,1)}});
flat(1.4,STRIP_W-1,-24,0,0.075,toon({map:startTex}));

// height field of the strip obstacles (local x along strip)
const RAMP=[-19,-13,1.5], BUMPS=[-8,-5,-2], WAVE=[2,16.4,0.5,4.8];
function stripHeight(lx){
 if(lx>RAMP[0]&&lx<RAMP[1])return (lx-RAMP[0])/(RAMP[1]-RAMP[0])*RAMP[2];
 for(const b of BUMPS){const d=Math.abs(lx-b);if(d<0.6)return 0.28*Math.cos(d/0.6*Math.PI/2)**2}
 if(lx>WAVE[0]&&lx<WAVE[1])return WAVE[2]*(1-Math.cos((lx-WAVE[0])/WAVE[3]*Math.PI*2))/2;
 return 0;
}
const RSEG=new Map();
function roadSegs(p,hw,lift){for(let i=0;i<p.length/2-1;i++){const ax=p[2*i],az=-p[2*i+1],bx=p[2*i+2],bz=-p[2*i+3],s=[ax,az,bx,bz,hw,lift];
 for(let gx=Math.floor((Math.min(ax,bx)-hw)/32);gx<=Math.floor((Math.max(ax,bx)+hw)/32);gx++)for(let gz=Math.floor((Math.min(az,bz)-hw)/32);gz<=Math.floor((Math.max(az,bz)+hw)/32);gz++){const k=gx*100000+gz;(RSEG.get(k)||RSEG.set(k,[]).get(k)).push(s)}}}
function roadTop(x,z){const L=RSEG.get(Math.floor(x/32)*100000+Math.floor(z/32));let top=-99;if(L)for(let i=0;i<L.length;i++){const s=L[i],ax=s[0],az=s[1],ex=s[2]-ax,ez=s[3]-az,hw=s[4],l2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/l2;t=t<0?0:t>1?1:t;const u=ax+ex*t-x,v=az+ez*t-z;if(u*u+v*v<hw*hw)top=Math.max(top,Math.max(islandH(x,z),.2)+s[5])}return top}
function heightAt(x,z){
 if(inTrack(x,z)){const lx=x-TX,lz=z-TZ;return Math.abs(lz)<STRIP_W/2-0.6?stripHeight(lx):0}
 return Math.max(islandH(x,z),-1.3,roadTop(x,z));
}
function extrudeProfile(pts,mat,ang){
 const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))sh.lineTo(p[0],p[1]);
 const g=new THREE.ExtrudeGeometry(sh,{depth:STRIP_W-1.2,bevelEnabled:false});
 const m=new THREE.Mesh(g,mat);m.position.set(TX,0.06,TZ-(STRIP_W-1.2)/2);m.castShadow=m.receiveShadow=true;outline(m,ang||20);scene.add(m);return m;
}
// jump ramp
extrudeProfile([[RAMP[0],0],[RAMP[1],RAMP[2]],[RAMP[1],0]],toon({color:'#ff8a1f'}));
// speed bumps, yellow and black blocks
for(const b of BUMPS){
 const prof=[];for(let i=1;i<=11;i++){const lx=b-0.6+i*0.1;prof.push([lx,stripHeight(lx)])}
 const segs=8,segW=(STRIP_W-1.2)/segs;
 for(let s=0;s<segs;s++){
  const sh=new THREE.Shape();sh.moveTo(b-0.6,0);for(const p of prof)sh.lineTo(p[0],p[1]);sh.lineTo(b+0.6,0);
  const g=new THREE.ExtrudeGeometry(sh,{depth:segW,bevelEnabled:false});
  const m=new THREE.Mesh(g,toon({color:s%2?'#1c1a20':'#ffcc1a'}));
  m.position.set(TX,0.06,TZ-(STRIP_W-1.2)/2+s*segW);m.castShadow=m.receiveShadow=true;outline(m,30);scene.add(m);
 }
}
// wave humps
{const p=[[WAVE[0],0]];for(let i=1;i<80;i++){const lx=WAVE[0]+(WAVE[1]-WAVE[0])*i/80;p.push([lx,stripHeight(lx)])}p.push([WAVE[1],0]);extrudeProfile(p,toon({color:'#e8372c'}),35)}

// the big red button
const btn=new THREE.Group();
const btnBase=outline(new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.3,0.4,28),toon({color:'#3a3842'})),30);btnBase.position.y=0.2;
const btnTop=texCanvas(128,128,(x,w,h)=>{x.fillStyle='#e8241c';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 26px system-ui';x.textAlign='center';x.fillText('WORKING',64,60);x.fillText('CAR',64,88)});
btnTop.center.set(.5,.5);btnTop.rotation=Math.PI/2;
const btnCap=outline(new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,0.6,28),[toon({color:'#c81a14'}),toon({map:btnTop}),toon({color:'#c81a14'})]),30);
btnCap.position.y=0.65;
for(const m of [btnBase,btnCap]){m.castShadow=m.receiveShadow=true;btn.add(m)}
btn.position.set(TX-24,0,TZ-STRIP_W/2-3.5);scene.add(btn);
let btnPress=0, btnArmed=true;

// knockable props: bowling pins and a cube stack
const props=[];
function pinMesh(){
 const g=new THREE.Group();
 const body=outline(new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.42,1.5,12),toon({color:'#f4efe6'})),30);body.position.y=0.75;
 const band=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.36,0.22,12),toon({color:'#e2312a'}));band.position.y=1.15;
 for(const m of [body,band]){m.castShadow=true;g.add(m)}return g;
}
function cubeMesh(c){const m=outline(new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,1.2),toon({color:c})));m.castShadow=m.receiveShadow=true;const g=new THREE.Group();m.position.y=0.6;g.add(m);return g}
const propSpecs=[];
{const ox=21;let k=0;for(let row=0;row<4;row++)for(let i=0;i<=row;i++){propSpecs.push({kind:'pin',x:ox+row*1.1,z:(i-row/2)*1.15,y:0})}}
{const cols=['#e8372c','#ff8a1f','#ffcc1a','#4fb36a','#3d7be0','#8a5cd6'];let k=0;
 for(let lvl=0;lvl<3;lvl++)for(let i=0;i<3-lvl;i++)for(let j=0;j<3-lvl;j++)propSpecs.push({kind:'cube',x:10+(i-(2-lvl)/2)*1.25,z:11+(j-(2-lvl)/2)*1.25,y:lvl*1.2,col:cols[k++%cols.length]})}
for(const s of propSpecs){const g=s.kind==='pin'?pinMesh():cubeMesh(s.col);scene.add(g);props.push({g,s,r:s.kind==='pin'?0.45:0.75})}
function resetProps(){for(const p of props){p.x=TX+p.s.x;p.z=TZ+p.s.z;p.y=p.s.y;p.vx=p.vy=p.vz=0;p.ax=p.az=0;p.wx=p.wz=0;p.loose=false;p.g.rotation.set(0,0,0);p.g.position.set(p.x,p.y,p.z)}}
resetProps();
//@@ 1560 resetTrack

function resetTrack(){if(where==='track'){resetProps();if(car.spawned){if(car.driving)exitCar();spawnCar()}}else if(ISL.ready){const d=car.driving;goIsland();if(d){car.driving=true;player.visible=false}}}
//@@ 1580 goIsland, goTrack
function goIsland(){if(MODE&&MODE.exit)MODE.exit(true);
 if(!ISL.ready)return;where='island';car.driving=false;
 const S=ISL.start,lx=Math.sin(S.yaw),lz=Math.cos(S.yaw);
 const SC=S.car||S;placeCar(SC.x,SC.z,SC.yaw);car.hp=car.burnT=null;
 let px=S.x+lx*3,pz=S.z+lz*3;if(blocked(px,pz)){px=S.x-lx*3;pz=S.z-lz*3}
 player.position.set(px,heightAt(px,pz),pz);player.visible=true;focus.set(px,player.position.y,pz);
 if(typeof chase!=='undefined'){chase.walkBehind=S.yaw-Math.PI/2;chase.off=0;az=chase.walkBehind;pAnim.head=az+Math.PI}
 setView(48);placeT=0;travelBtn.textContent='Go to test track';
}
function goTrack(){if(MODE&&MODE.exit)MODE.exit(true);
 where='track';car.driving=false;car.spawned=false;car.root.visible=false;resetProps();
 player.position.set(TX-27,0,TZ-STRIP_W/2-6);player.visible=true;focus.copy(player.position);
 setView(34);placeEl.textContent='Test track';travelBtn.textContent='Back to Boracay';
}
//@@ 1730 stepProps

// ---------- props ----------
function stepProps(dt){
 for(const p of props){
  if(car.spawned){
   const fx=Math.cos(car.yaw),fz=-Math.sin(car.yaw);
   for(const f of [1.3,0,-1.3]){
    const cx=car.x+fx*f,cz=car.z+fz*f,dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz),sp=Math.hypot(car.vx,car.vz);
    if(d<p.r+1.1&&p.y<car.y+1&&sp>1){
     const nx=dx/(d||1),nz=dz/(d||1);
     p.vx=car.vx*1.1+nx*sp*0.5;p.vz=car.vz*1.1+nz*sp*0.5;p.vy=Math.max(p.vy,3+sp*0.25);
     p.wx=(Math.random()-0.5)*14;p.wz=(Math.random()-0.5)*14;
     p.x+=nx*(p.r+1.1-d);p.z+=nz*(p.r+1.1-d);
     car.vx*=0.985;car.vz*=0.985;
    }
   }
  }
  if(!player.visible)0;else{const dx=p.x-player.position.x,dz=p.z-player.position.z,d=Math.hypot(dx,dz);if(d>0.001&&d<p.r+0.5&&p.y<1){p.x+=dx/d*(p.r+0.5-d);p.z+=dz/d*(p.r+0.5-d)}}
  const moving=p.vx||p.vz||p.vy||p.y>p.s.y+0.01;
  if(!moving&&p.y<=0.001&&p.s.y===0)continue;
  // stacked cubes stay put until something moves them
  if(p.s.y>0&&p.vy===0&&p.vx===0&&p.vz===0&&!p.loose){
   const below=props.some(q=>q!==p&&q.s.kind==='cube'&&Math.abs(q.x-p.x)<1&&Math.abs(q.z-p.z)<1&&q.y<p.y&&p.y-q.y<1.4);
   if(below)continue;p.loose=true;
  }
  p.vy-=G*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
  const o=pushOut(p.x,p.z,p.r);if(o){p.x+=o[0];p.z+=o[1];if(o[0])p.vx*=-0.4;if(o[1])p.vz*=-0.4}
  // land on the ground or on another cube
  let floor=heightAt(p.x,p.z);
  if(p.s.kind==='cube')for(const q of props)if(q!==p&&q.s.kind==='cube'&&Math.abs(q.x-p.x)<1.1&&Math.abs(q.z-p.z)<1.1&&q.y+1.2<=p.y+0.3)floor=Math.max(floor,q.y+1.2);
  if(p.y<floor){
   p.y=floor;
   if(p.vy<-2)p.vy*=-0.3;else p.vy=0;
   p.vx*=1-6*dt;p.vz*=1-6*dt;p.wx*=1-5*dt;p.wz*=1-5*dt;
   if(p.s.kind==='pin'&&(p.vx||p.vz)){const tip=Math.min(1,Math.abs(p.g.rotation.x)+Math.abs(p.g.rotation.z));if(tip<1.4){p.g.rotation.z+=Math.sign(p.wz||1)*dt*4;}}
   if(Math.hypot(p.vx,p.vz)<0.05){p.vx=p.vz=0;p.wx=p.wz=0}
  }
  p.g.rotation.x+=p.wx*dt;p.g.rotation.z+=p.wz*dt;
  if(p.s.kind==='pin'&&p.vy===0&&!p.vx&&!p.vz&&(Math.abs(p.g.rotation.x)>0.3||Math.abs(p.g.rotation.z)>0.3)){p.g.rotation.x=Math.round(p.g.rotation.x/(Math.PI/2))*(Math.PI/2);p.g.rotation.z=Math.round(p.g.rotation.z/(Math.PI/2))*(Math.PI/2);if(p.y<0.4)p.y=0.4}
  if(p.s.kind==='cube'&&p.vy===0&&!p.vx&&!p.vz){p.g.rotation.x=Math.round(p.g.rotation.x/(Math.PI/2))*(Math.PI/2);p.g.rotation.z=Math.round(p.g.rotation.z/(Math.PI/2))*(Math.PI/2)}
  p.g.position.set(p.x,p.y,p.z);
 }
}
