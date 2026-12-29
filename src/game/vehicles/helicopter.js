// The tour helicopter, the helipad, flying it and bailing out.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0620 HELI, HELI_SIGHTS, heliModel, initHeli, heliTop, heliFloor, heliSeek, heliOrbit, HELI.modes.tour, …
// ---------- tour helicopter: an original light helicopter circling the sights ----------
// Flying is split in two. A target chooser per mode, HELI.modes[HELI.mode](dt), sets a wish: HELI.wvx/wvz (ground velocity, m/s),
// HELI.wy (height to hold) and HELI.wyaw (heading, car.yaw convention). The shared flight model heliFly(dt) turns the wish into
// motion: it accelerates toward it (gently along the path, harder across it), turns at a limited rate, banks into turns and
// pitches nose-down with speed. Other modes plug in as a chooser plus HELI.mode:
//  police: HELI.modes.police=dt=>heliOrbit(player.position.x,player.position.z,80,40,dt)  (circle the player 40 m up)
//  player: HELI.modes.player=()=>{} and a USES entry that, next to the helicopter, sets HELI.mode='player' and MODE={name:'heli',
//   focus:HELI.pos,camD:20,camH:7,step(){set HELI.wvx/wvz/wy/wyaw from K and pad;MODE.yaw=HELI.yaw;MODE.speed=...},exit(force){HELI.mode='tour';...}}
const HELI={on:false,mode:'tour',x:0,y:70,z:0,vx:0,vy:0,vz:0,yaw:0,yr:0,pitch:0,roll:0,crs:0,spin:0,wvx:0,wvz:0,wy:70,wyaw:null,
 accL:1.6,accT:4.2,vCru:34,vOrb:21,tgt:null,si:0,dir:1,swept:0,th:null,tT:0,away:0,flyT:0,pos:new THREE.Vector3(),modes:{}};
// sights on the tour, in order round the island: [name, name in the map data, fallback x, y (map y points north)]
const HELI_SIGHTS=[['Boat Station 2',/^boat station 2$/i,-525,-1385],['Boat Station 1',/^boat station 1$/i,-863,-851],["Willy's Rock",/^willy'?s rock$/i,-1243,-483],
 ['Diniwid Beach',/^diniwid beach$/i,-1987,413],['Puka Beach',/^puka beach$/i,-1170,2716],['Mount Luho',/^mount luho$/i,-119,486],['Bulabog Beach',/^bulabog beach$/i,138,-964],
 ['Crocodile Island',/^crocodile island$/i,2341,-2500],['Crystal Cove',/^crystal cove$/i,2939,-3354],['Boat Station 3',/^boat station 3$/i,-24,-2266]];
// the model faces +x, right side +z, origin on the rotor axis at mid-cabin (skids 1.55 m below): white with a teal band, about 11 m
// long with the rotor, which is 10 m across
function heliModel(){
 const W='#f4f1ea',TL='#17a2a0',GL='#2b4f66',DK='#34313b',BL='#c9c4ba',P2=Math.PI/2,SP=(w,h)=>new THREE.SphereGeometry(1,w,h);
 const body=kit([
  [B(2.3,1.45,1.75),W,[-.15,0,0]],[SP(10,8),GL,[.95,.12,0],0,[1.45,.95,.88]],[SP(10,6),W,[.95,-.4,0],0,[1.48,.55,.9]],   // cabin, tinted bubble, white chin
  [B(1.1,.6,.04),GL,[.1,.22,.88]],[B(1.1,.6,.04),GL,[.1,.22,-.88]],[B(2.34,.32,1.79),TL,[-.15,-.36,0]],[B(2.1,.18,1.4),BL,[-.1,-.8,0]],   // side windows, teal band, belly
  [B(1.9,.55,1.15),W,[-.55,.98,0]],[CY(.15,.18,.4),DK,[-1.6,1,0],[0,0,P2]],[CY(.11,.13,.6),DK,[0,1.5,0]],   // engine cowl, exhaust, rotor mast
  [CY(.16,.36,4.7,8),W,[-3.6,.42,0],[0,0,P2]],[CY(.25,.27,.5,8),TL,[-4.3,.42,0],[0,0,P2]],[B(.7,.07,2),W,[-5,.42,0]],   // tail boom, band, stabiliser
  [B(.5,.45,.06),TL,[-5.05,.5,1]],[B(.5,.45,.06),TL,[-5.05,.5,-1]],[B(1,1.5,.09),TL,[-5.75,1.05,0],[0,0,.4]],[B(.6,.65,.08),TL,[-5.8,.05,0],[0,0,-.4]],   // end plates, fins
  ...[1,-1].flatMap(s=>[[CY(.07,.07,3.3),DK,[.05,-1.5,s*.98],[0,0,P2]],[CY(.07,.07,.5),DK,[1.9,-1.36,s*.98],[0,0,-.96]],...[.7,-.75].map(x=>[CY(.06,.06,.76),DK,[x,-1.18,s*.79],[-s*.53,0,0]])]),
  ...[.7,-.75].map(x=>[CY(.06,.06,1.3),DK,[x,-.88,0],[P2,0,0]])]);   // skids with upturned toes on swept struts
 const rotor=kit([[CY(.28,.28,.2,8),DK],[CY(.1,.1,.3),DK,[0,.2,0]],...[1,-1].flatMap(s=>[[B(4.8,.07,.34),'#2a2830',[s*2.6,0,0]],[B(.35,.08,.35),'#f2c230',[s*4.82,0,0]]])]);
 const tail=kit([[CY(.09,.09,.16),DK,0,[P2,0,0]],[B(.16,1.7,.05),W],...[1,-1].map(s=>[B(.17,.26,.06),'#d8402f',[0,s*.72,0]])]);
 return {body,rotor,tail};
}
function initHeli(D){
 const H=HELI,G=heliModel(),tm=o=>new THREE.MeshBasicMaterial(Object.assign({transparent:true,depthWrite:false},o)),gp=()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 const blur=(a,b,c)=>texCanvas(64,64,x=>{const g=x.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,a);g.addColorStop(.75,b);g.addColorStop(.94,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
 H.root=new THREE.Group();H.root.rotation.order='YZX';   // yaw, then pitch (z), then roll (x)
 const body=new THREE.Mesh(G.body,kitMat);H.ol=new THREE.LineSegments(new THREE.EdgesGeometry(G.body,50),lineMat);body.add(H.ol);
 H.rotor=new THREE.Mesh(G.rotor,kitMat);H.rotor.position.y=1.82;
 // a faint disc where the blades sweep, darker toward the tips, so the spin reads at 640 x 360
 H.disc=new THREE.Mesh(new THREE.CircleGeometry(5.05,28).rotateX(-Math.PI/2),tm({map:blur('rgba(42,40,48,.04)','rgba(42,40,48,.2)','rgba(42,40,48,.36)'),side:THREE.DoubleSide}));
 H.disc.position.y=1.82;H.disc.renderOrder=3;
 H.tail=new THREE.Mesh(G.tail,kitMat);H.tail.position.set(-5.95,1.05,-.3);
 // lights as fixed-size pixels: red (left) and green (right) on the tail, a white strobe on the fin and the belly, a red beacon on top
 const lg=new THREE.BufferGeometry();
 lg.setAttribute('position',new THREE.Float32BufferAttribute([-5.05,.78,-1.07,-5.05,.78,1.07,-6.08,1.82,0,-1.2,1.32,0,0,-.95,0],3));
 lg.setAttribute('aC',new THREE.Float32BufferAttribute([1,.16,.12,.2,1,.35,1,1,1,1,.2,.15,1,1,1],3));
 H.ls=new THREE.Float32BufferAttribute(new Float32Array(5),1);H.ls.setUsage(THREE.DynamicDrawUsage);lg.setAttribute('aS',H.ls);H.lk={value:1};
 H.lights=new THREE.Points(lg,new THREE.ShaderMaterial({uniforms:{uK:H.lk},
  vertexShader:'attribute vec3 aC;attribute float aS;uniform float uK;varying vec3 vC;void main(){vC=aC;gl_Position=aS<.5?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=aS*uK;}',
  fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}'}));
 H.root.add(body,H.rotor,H.disc,H.tail,H.lights);scene.add(H.root);
 // a soft shadow straight below, and downwash rings on the water when it flies low
 H.shadow=new THREE.Mesh(gp(),tm({map:blur('rgba(20,14,30,.8)','rgba(20,14,30,.38)','rgba(20,14,30,.1)'),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));H.shadow.renderOrder=3;
 H.ripple=new THREE.Mesh(gp(),tm({map:texCanvas(64,64,x=>{x.strokeStyle='#ffffff';x.lineWidth=2;for(const r of [30,21,12]){x.beginPath();x.arc(32,32,r,0,7);x.stroke()}})}));H.ripple.renderOrder=3;H.ripple.visible=false;
 scene.add(H.shadow,H.ripple);
 // the sights, found by name in the map's places, and the tallest roof per 64 m cell (to stay 35 m above them)
 H.sights=HELI_SIGHTS.map(([n,re,x,y])=>{const p=D&&D.pois&&D.pois.find(q=>re.test(q.n));return{n,x:p?p.x:x,z:-(p?p.y:y)}});
 H.grid=new Map();for(const b of ISL.bl||[]){const top=b.top!=null?b.top:15;
  for(let i=Math.floor(b.x0/64);i<=Math.floor(b.x1/64);i++)for(let j=Math.floor(b.z0/64);j<=Math.floor(b.z1/64);j++){const k=i*100000+j;if(!(H.grid.get(k)>=top))H.grid.set(k,top)}}
 // start already circling the sight ahead of the opening view, on the side facing the player's camera
 const S=ISL.start||{x:0,z:0,yaw:0},px=S.x+Math.cos(S.yaw)*350,pz=S.z-Math.sin(S.yaw)*350;let bd=1e9;
 H.sights.forEach((s,i)=>{const d=Math.hypot(s.x-px,s.z-pz);if(d<bd){bd=d;H.si=i}});
 const s=H.sights[H.si],T=H.tgt={n:s.n,x:s.x,z:s.z,r:200,laps:2,agl:56},a=Math.atan2(pz-s.z,px-s.x);
 H.x=s.x+Math.cos(a)*T.r;H.z=s.z+Math.sin(a)*T.r;H.dir=1;H.crs=H.yaw=Math.atan2(-Math.cos(a),-Math.sin(a));
 H.vx=Math.cos(H.crs)*H.vOrb;H.vz=-Math.sin(H.crs)*H.vOrb;H.y=H.wy=Math.max(Math.max(0,islandH(H.x,H.z))+T.agl,heliFloor()+37);
 H.on=true;heliDraw(0);
}
// the tallest thing round (x,z) (3 x 3 cells of 64 m), and round the helicopter now and 4 and 8 seconds ahead
function heliTop(x,z){const g=HELI.grid,i0=Math.floor(x/64),j0=Math.floor(z/64);let m=0;for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const v=g.get(i*100000+j);if(v>m)m=v}return m}
function heliFloor(){const H=HELI;return Math.max(heliTop(H.x,H.z),heliTop(H.x+H.vx*4,H.z+H.vz*4),heliTop(H.x+H.vx*8,H.z+H.vz*8),islandH(H.x,H.z))}
// steer toward (x,z) at spd m/s, turning the course at most turn rad/s, nose along the course
function heliSeek(x,z,spd,turn,dt){const H=HELI,e=wrapA(Math.atan2(H.z-z,x-H.x)-H.crs);H.crs=wrapA(H.crs+Math.max(-turn*dt,Math.min(turn*dt,e)));H.wvx=Math.cos(H.crs)*spd;H.wvz=-Math.sin(H.crs)*spd;H.wyaw=H.crs}
// circle (cx,cz) at radius r with the cabin agl m above the ground and the skids at least 35 m above anything below or ahead: from afar aim at the
// tangent point, then at a point a little ahead on the circle; cruise between sights, slow down to circle; H.swept counts the turns
function heliOrbit(cx,cz,r,agl,dt){
 const H=HELI,dx=H.x-cx,dz=H.z-cz,d=Math.hypot(dx,dz)||1,th=Math.atan2(dz,dx),f=Math.min(1,Math.max(0,(d-r-150)/400));
 if(H.th!=null&&d<r*1.6)H.swept+=H.dir*wrapA(th-H.th);H.th=th;
 const a=th+H.dir*Math.max(Math.min(.5,70/r),d>r?Math.acos(r/d):0);
 heliSeek(cx+Math.cos(a)*r,cz+Math.sin(a)*r,H.vOrb+(H.vCru-H.vOrb)*f,.28-.16*f,dt);
 H.wy=Math.max(Math.max(0,islandH(H.x,H.z))+agl,heliFloor()+37);
}
// the tour: circle each sight 2-3 times, 150-300 m out and 45-90 m up; every few minutes, if the player is far from the route,
// swing past them (round the nearest sight if there is one close by, else a circle that runs over them)
HELI.modes.tour=dt=>{const H=HELI;H.flyT+=dt;H.tT+=dt;if(!H.tgt||H.swept>=H.tgt.laps*Math.PI*2||H.tT>600)heliNext();const T=H.tgt;heliOrbit(T.x,T.z,T.r,T.agl,dt)};
function heliNext(){
 const H=HELI,S=H.sights;let T=null;
 if(H.away>120&&H.flyT>400){
  // in the map view the circle runs under the middle of the screen rather than under the player
  const agl=48+Math.random()*10,k=camMode==='map'?agl:0,px=focus.x+Math.sin(az)*k,pz=focus.z+Math.cos(az)*k;let bd=450;
  for(const s of S){const d=Math.hypot(s.x-px,s.z-pz);if(d<bd){bd=d;T={n:s.n,x:s.x,z:s.z,r:Math.max(150,Math.min(300,d)),laps:1+(Math.random()<.5),agl}}}
  if(!T){const dx=H.x-px,dz=H.z-pz,d=Math.hypot(dx,dz)||1,r=170+Math.random()*80;T={n:'flyby',x:px+dx/d*r,z:pz+dz/d*r,r,laps:1+(Math.random()<.5),agl}}
  H.flyT=0;
 }else{H.si=(H.si+1)%S.length;const s=S[H.si];T={n:s.n,x:s.x,z:s.z,r:150+Math.random()*150,laps:2+(Math.random()<.5),agl:47+Math.random()*44}}
 // go round the way the helicopter is already heading about the new centre, so it never has to turn back
 H.dir=(H.x-T.x)*H.vz-(H.z-T.z)*H.vx>=0?1:-1;H.tgt=T;H.swept=0;H.th=null;H.tT=0;
}
// shared flight model
function heliFly(dt){
 const H=HELI;let gx=(H.wvx-H.vx)*1.2,gz=(H.wvz-H.vz)*1.2;const sp=Math.hypot(H.vx,H.vz);
 if(sp>1){const ux=H.vx/sp,uz=H.vz/sp,al=Math.max(-H.accL,Math.min(H.accL,gx*ux+gz*uz)),ap=Math.max(-H.accT,Math.min(H.accT,gz*ux-gx*uz));gx=ux*al-uz*ap;gz=uz*al+ux*ap}
 else{const l=Math.hypot(gx,gz);if(l>H.accL){gx*=H.accL/l;gz*=H.accL/l}}
 H.vx+=gx*dt;H.vz+=gz*dt;H.vy+=Math.max(-2*dt,Math.min(2*dt,Math.max(-4,Math.min(5,(H.wy-H.y)*.35))-H.vy));
 H.x+=H.vx*dt;H.y+=H.vy*dt;H.z+=H.vz*dt;
 const g=heightAt(H.x,H.z)+1.55;if(H.y<g){H.y=g;if(H.vy<0)H.vy=0}
 // heading: toward the wished one (or along the path) with a limited, smoothed yaw rate
 const want=H.wyaw!=null?H.wyaw:sp>2?Math.atan2(-H.vz,H.vx):H.yaw;
 H.yr+=(Math.max(-.5,Math.min(.5,wrapA(want-H.yaw)*1.2))-H.yr)*Math.min(1,dt*2);H.yaw=wrapA(H.yaw+H.yr*dt);
 // attitude from the acceleration in body axes: nose down to speed up and to hold speed, bank into the turn
 const c=Math.cos(H.yaw),s=Math.sin(H.yaw),af=gx*c-gz*s,ar=gx*s+gz*c,vf=H.vx*c-H.vz*s;
 H.pitch+=(Math.max(-.35,Math.min(.25,-Math.atan(af/9.8)-vf*.004))-H.pitch)*Math.min(1,dt*2);
 H.roll+=(Math.max(-.55,Math.min(.55,Math.atan(ar/9.8)))-H.roll)*Math.min(1,dt*2);
}
function heliDraw(dt){
 const H=HELI,R0=H.root,L=H.ls.array,a=t%1.2,b=t%1.5;
 R0.position.set(H.x,H.y,H.z);R0.rotation.set(H.roll,H.yaw,H.pitch);H.pos.copy(R0.position);
 H.spin+=dt*26;H.rotor.rotation.y=H.spin;H.tail.rotation.z=H.spin*1.5;
 L[0]=a<.5?2:0;L[1]=a>=.6&&a<1.1?2:0;L[2]=b<.07||b>.2&&b<.27?3:0;L[3]=t%1<.13?3:0;L[4]=(b+.75)%1.5<.07?3:0;H.ls.needsUpdate=true;H.lk.value=cv.height/LOW_H;
 H.ol.visible=camMode==='map'||pcam.position.distanceToSquared(R0.position)<16900;
 // shadow: wider and fainter the higher it flies; rings when it hovers low over water
 const gy=Math.max(heightAt(H.x,H.z),.06),h=H.y-gy,k=Math.max(0,1-h/160),sc=8+h*.07,lo=islandElev(H.x,H.z)<-.4?Math.max(0,1-(h-1.5)/25):0;
 H.shadow.visible=k>0;H.shadow.position.set(H.x,gy+.05,H.z);H.shadow.rotation.y=H.yaw;H.shadow.scale.set(sc*1.25,1,sc);H.shadow.material.opacity=.5*k;
 H.ripple.visible=lo>0;if(lo>0){const p=(t*1.3)%1;H.ripple.position.set(H.x,.12,H.z);H.ripple.scale.setScalar(5+p*16);H.ripple.material.opacity=(1-p)*.7*lo}
}
function stepHeli(dt){
 const H=HELI;if(!H.on)return;
 const on=where==='island';H.root.visible=on;if(!on){H.shadow.visible=H.ripple.visible=false;return}
 if(Math.hypot(H.x-focus.x,H.z-focus.z)>600)H.away+=dt;else H.away=0;
 (H.modes[H.mode]||H.modes.tour)(dt);heliFly(dt);if(H.cr==='wreck'){H.roll=H.wRoll;H.pitch=.12}else if(H.cr==='fall'){H.roll=.35*Math.sin(H.cT*3.1);H.pitch=-.3}heliDraw(dt);
}
//@@ 0790 s3PadBuild, s3PadStep, s3PadTour, s3HeliHint, s3HeliUse, s3HeliStep, HELI_BAIL, heliAlt, heliBail, …
// ---- the helipad and the tour helicopter's stops there
/* the helipad stands where the real one is, inland at Ilig-iligan in the north of the island (the helicopter tour office in the map's
   places); the nearest clear spot within 120 m of it. Only if there is none does it fall back to a clear spot nearer Station 1. */
function s3PadBuild(S1){let best=null,bs=-1e9;const DB=S3.padDbg={elev:0,blk:0,road:0,ok:0,roof0:0,real:0};
 {const po=(ISL.D.pois||[]).find(p=>/Helicopter Adventures/.test(p.n))||{x:-912.9,y:2443.9},cx=po.x,cz=-po.y;
  const clear=(x,z)=>{const e=islandElev(x,z);if(e<.3||e>25)return false;for(let k=0;k<12;k++){const q=k/12*6.283;for(const rr of [3,7,11])if(blocked(x+Math.cos(q)*rr,z+Math.sin(q)*rr)||CAMX.roofAt(x+Math.cos(q)*rr,z+Math.sin(q)*rr)>0)return false}return true};
  for(let r=0;r<=120&&!best;r+=6)for(let k=0,n=Math.max(1,Math.round(r*.6));k<n&&!best;k++){const a=k/n*6.283,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(clear(x,z)){best=[x,z];DB.real=1}}}
 if(!best)for(let i=0;i<900;i++){const r=60+Math.random()*1600,a=Math.random()*6.283,x=S1.x+Math.cos(a)*r,z=S1.z+Math.sin(a)*r,e=islandElev(x,z);if(e<.3||e>8){DB.elev++;continue}DB.roof0=CAMX.roofAt(x,z);
  let ok=true;for(let k=0;k<12&&ok;k++){const q=k/12*6.283;for(const rr of [3,7,11])if(blocked(x+Math.cos(q)*rr,z+Math.sin(q)*rr)||CAMX.roofAt(x+Math.cos(q)*rr,z+Math.sin(q)*rr)>0)ok=false}if(!ok){DB.blk++;continue}
  const rc=ISL.roadClr?ISL.roadClr(x,-z):30;if(rc<7){DB.road++;continue}DB.ok++;const sc=-r*.004-Math.abs(e-1)*2+Math.min(rc,40)*.05;if(sc>bs){bs=sc;best=[x,z]}}
 if(!best)return null;const [x,z]=best,y=Math.max(heightAt(x,z),0),g=new THREE.Group();g.position.set(x,y,z);scene.add(g);
 const pad=new THREE.Mesh(new THREE.CylinderGeometry(9,9.3,.3,28),toon({color:'#5b5e66'}));pad.position.y=.15;pad.receiveShadow=true;g.add(pad);
 const ring=new THREE.Mesh(new THREE.RingGeometry(7.4,8,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffd34d'}));ring.position.y=.32;g.add(ring);
 const H=s3Text('H',5,5,'#fffaf0','#5b5e66');H.rotation.x=-Math.PI/2;H.position.y=.33;g.add(H);
 const lm=new THREE.MeshBasicMaterial({color:'#7dff8a'});for(let k=0;k<8;k++){const a=k/8*6.283,l=new THREE.Mesh(B(.3,.25,.3),lm);l.position.set(Math.cos(a)*9.2,.4,Math.sin(a)*9.2);g.add(l)}S3.padLm=lm;
 const hut=new THREE.Mesh(kit([[B(4,2.8,3),'#e8e2d0',[0,1.4,0]],[B(4.6,.3,3.6),'#2f6fa8',[0,2.95,0]],[B(1,2,.1),'#5a3a24',[0,1,1.52]],[B(1.2,.8,.1),'#9fd0ea',[1.3,1.6,1.52]]]),kitMat);hut.position.set(14,0,0);hut.castShadow=true;g.add(hut);
 const ws=new THREE.Mesh(kit([[CY(.06,.06,5,5),'#cfcfcf',[0,2.5,0]],[CY(.35,.15,1.6,8),'#f28a1c',[.8,4.8,0],[0,0,Math.PI/2]]]),kitMat);ws.position.set(-12,0,-6);g.add(ws);S3.ws=ws;
 const tx=s3Text('HELI TOURS',4,.75,'#fffaf0','#2f6fa8');tx.position.set(14,2.2,1.56);g.add(tx);
 const ppl=[];for(let k=0;k<7;k++){const M=sbPerson(LOOKS[(k*3+1)%LOOKS.length],k%2?'#c23a2c':null);M.M.g.position.set(x+11-k*1.1,y,z+5);M.M.g.rotation.y=Math.PI/2;M.R.pose();M.g=M.R.mesh;ppl.push(M)}
 const crew=sbPerson(LOOKS[5%LOOKS.length]);crew.M.g.position.set(x+6,y,z-4);crew.M.arms[0].rotation.x=-2.6;crew.R.pose();crew.g=crew.R.mesh;
 s3Blip(()=>({x,z}),()=>'@H','#ffd34d');HINTS.push(s3HeliHint);USES.push(s3HeliUse);
 return {x,z,y,g,ppl,crew,ph:'fly',t:0}}
function s3PadStep(dt){const P=S3.hp,H=HELI;if(!P||!H.on)return;S3.ws.rotation.y=Math.atan2(BOAT.W.z,-BOAT.W.x)+Math.sin(t*2)*.1;S3.padLm.color.set((t*1.5|0)%2?'#7dff8a':'#2a7a3a');
 const near=Math.hypot(P.x-focus.x,P.z-focus.z)<300;for(const M of P.ppl)M.g.visible=near;P.crew.g.visible=near;
 if(H.mode==='player'||H.mode==='parked'){if(H.mode==='parked'&&!MODE&&Math.hypot(H.x-focus.x,H.z-focus.z)>250){H.mode='tour';P.ph='takeoff';P.t=0}return}
 if(H.mode!=='tour')P.ph='fly'}
function s3PadTour(dt){const P=S3.hp,H=HELI,tour=S3.tour0;if(!P)return tour(dt);P.t+=dt;const near=Math.hypot(P.x-focus.x,P.z-focus.z)<300;
 if(P.ph==='fly'){tour(dt);if(P.t>150){P.ph='approach';P.t=0}}
 else if(P.ph==='approach'){const d=Math.hypot(H.x-P.x,H.z-P.z);heliSeek(P.x,P.z,Math.min(H.vCru,8+d*.2),.6,dt);H.wy=P.y+Math.max(4,Math.min(45,d*.25));if(d<12){P.ph='land';P.t=0}}
 else if(P.ph==='land'){const k=Math.min(1,dt*1.5);H.x+=(P.x-H.x)*k;H.z+=(P.z-H.z)*k;H.vx*=1-k;H.vz*=1-k;H.wvx=H.wvz=0;H.wyaw=null;H.wy=P.y-.2;if(H.y<P.y+1.8){P.ph='wait';P.t=0}}
 else if(P.ph==='wait'){H.wvx=H.wvz=0;H.vx=H.vz=0;H.x+=(P.x-H.x)*Math.min(1,dt*2);H.z+=(P.z-H.z)*Math.min(1,dt*2);H.wy=P.y-.2;
  // swap passengers: the front of the queue walks to the door, new arrivals walk off
  const k=Math.min(3,Math.floor(P.t/4));for(let i=0;i<P.ppl.length;i++)P.ppl[i].g.visible=near&&!(i<3&&i<k);if(P.t>28){P.ph='takeoff';P.t=0;for(const M of P.ppl)M.g.visible=near}}
 else if(P.ph==='takeoff'){H.wvx=H.wvz=0;H.wy=P.y+60;if(P.t>7){P.ph='fly';P.t=0;H.tgt=null}}}
function s3HeliHint(){const P=S3.hp,H=HELI;if(!P||MODE||car.driving||!H.on||H.mode==='player')return'';const p=player.position;
 if((P.ph==='wait'||H.mode==='parked')&&Math.hypot(p.x-H.x,p.z-H.z)<9&&H.y-heightAt(H.x,H.z)<3)return((usedTouch||APP)?'Tap':'Press E')+' to take the heli';return''}
function s3HeliUse(){if(!s3HeliHint())return false;const H=HELI;H.mode='player';player.visible=false;pAnim.walk=false;if(CRIME.cash>=30000){addCash(-30000);toast('Helicopter chartered: ₱30,000. No Heat',2.4)}else if(!(typeof TESTKIT!=='undefined'&&TESTKIT.on)){setHeat(Math.max(CRIME.heat,3));crime('theft',H.x,H.z)}if(typeof SCORE!=='undefined'){SCORE.cars++;SCORE.carV+=60000}
 S3.halt=Math.max(4,H.y-heightAt(H.x,H.z));toast((APP||usedTouch)?'Helicopter: stick flies · UP and DOWN change height · BAIL OUT in the air':'Helicopter: W/S speed, A/D turn, Shift climbs, Space descends · E bails out in the air, gets out once landed',3.6);
 MODE={name:'heli',focus:HELI.pos,yaw:H.yaw,camD:22,camH:8,speed:0,hint:'',step:s3HeliStep,exit:s3HeliExit};return true}
function s3HeliStep(dt){const H=HELI,I=driveInput(),g=Math.max(0,islandH(H.x,H.z));
 const v=(I.acc-I.brk*.6)*38;H.wyaw=wrapA(H.yaw-I.steer*1.1);H.wvx=Math.cos(H.yaw)*v;H.wvz=-Math.sin(H.yaw)*v;
 {const hu=K.heliup||K.shift,hd=I.hand||K.helidn,al=H.y-g;/* the target height leads the heli by a few metres while held, and stops where it is on release */
 if(hd&&!hu){S3.halt=Math.max(0,al-7);S3.hPr=1}else if(hu){S3.halt=Math.min(140,al+8);S3.hPr=1}else{if(S3.hPr){S3.hPr=0;S3.halt=Math.max(0,al+H.vy*.6)}if(I.acc>0&&S3.halt<12)S3.halt=Math.min(12,S3.halt+7*dt)}}H.wy=Math.max(g+S3.halt,heliFloor()+(S3.halt>6?8:0));
 player.position.set(H.x,H.y,H.z);this.yaw=H.yaw;this.speed=Math.hypot(H.vx,H.vz);this.hint=S3.halt<3?'':'';}
/* heli2: bail out of the helicopter in the air and parachute down (the plane's chute); the empty heli spins down, crashes, explodes and burns */
var HELI_BAIL=12;
function heliAlt(){const H=HELI;return H.y-Math.max(0,islandH(H.x,H.z))}
function heliBail(){const H=HELI,c=Math.cos(H.yaw),s=Math.sin(H.yaw);chuteMesh();
 H.mode='pdown';H.cr='fall';H.cT=0;H.fv=0;H.modes.pdown=heliDown;
 Object.assign(CH,{x:H.x+s*2.6,y:H.y-.8,z:H.z+c*2.6,vx:H.vx*.7+s*3,vz:H.vz*.7+c*3,vy:1.5,yaw:H.yaw,t:0,open:0,oa:0,col:0,lean:0});
 player.visible=true;pAnim.walk=false;SEA.sw=false;
 if(typeof SFX!=='undefined'&&SFX.P)try{SFX.P.boom(H.x,H.z)}catch(e){}
 MODE={name:'chute',focus:new THREE.Vector3(CH.x,CH.y,CH.z),yaw:H.yaw,camD:9,camH:3,speed:0,hint:'',step:chuteStep,exit:chuteExit};
 toast('BAIL OUT! '+((APP||usedTouch)?'Tap OPEN CHUTE, or it opens by itself':'Press E to open the chute, or it opens by itself'),2.2)}
function heliDown(dt){const H=HELI;H.cT+=dt;H.wyaw=null;
 if(H.cr==='fall'){H.spinR=Math.min(3.2,(H.spinR||0)+dt*1.6);H.yaw=wrapA(H.yaw+H.spinR*dt);H.wyaw=H.yaw;
  H.fv=Math.min(26,H.fv+7*dt);H.y-=H.fv*dt;H.wy=H.y;H.wvx=H.vx*.97;H.wvz=H.vz*.97;
  if(Math.random()<dt*14)dmgSmoke(H.x,H.y+.6,H.z,true,1.6);if(H.cT>.6&&Math.random()<dt*10)dmgFire(H.x,H.y+.8,H.z,1.2);
  const sea=islandElev(H.x,H.z)<-.05;
  if(sea&&H.y<1.4){H.cr='sunk';H.cT=0;H.vx=H.vz=H.vy=0;try{seaSplash(H.x,H.z,16,3)}catch(e){}if(typeof SFX!=='undefined'&&SFX.P)try{SFX.P.boom(H.x,H.z)}catch(e){}return}
  if(!sea&&H.y<=heightAt(H.x,H.z)+1.7){H.cr='wreck';H.cT=0;H.vx=H.vz=H.vy=0;H.wRoll=(Math.random()<.5?-1:1)*(1+Math.random()*.3);
   try{dmgBoom(H.x,H.z,null)}catch(e){}try{crime('vandal',H.x,H.z)}catch(e){}}
  return}
 H.wvx=H.wvz=0;H.vx=H.vz=0;H.wy=H.y;H.spin-=dt*26;
 if(H.cr==='sunk')H.root.visible=false;
 else{const k=H.cT<30?1:H.cT<60?.4:.1,g=heightAt(H.x,H.z);if(Math.random()<dt*16*k)dmgFire(H.x+dmgRnd(1.5),g+.8,H.z+dmgRnd(1.5),2.4);if(Math.random()<dt*7*k)dmgSmoke(H.x,g+2,H.z,true,2.6)}
 const p=player.position;if(H.cT>45&&Math.hypot(p.x-H.x,p.z-H.z)>220)heliReset()}
function heliReset(){const H=HELI,P=S3.hp;if(!H.cr)return;H.cr=null;H.spinR=0;H.root.visible=true;H.vx=H.vy=H.vz=0;H.roll=H.pitch=0;H.wyaw=null;
 if(P){H.x=P.x;H.z=P.z;H.y=P.y+1;H.wy=P.y-.2;P.ph='wait';P.t=0}else{H.y=70;H.wy=70}H.mode='tour'}
try{CRIME.on('respawn',()=>{try{heliReset()}catch(e){}})}catch(e){}
function s3HeliExit(force){const H=HELI;if(!force&&H.y-Math.max(0,islandH(H.x,H.z))>3){if(heliAlt()>=HELI_BAIL){heliBail();return}toast((APP||usedTouch)?'Too low to bail out: hold DOWN to land':'Too low to bail out: hold Space to land',1.6);return}
 MODE=null;player.visible=true;H.mode='parked';if(force)return;player.position.set(H.x+3,Math.max(heightAt(H.x+3,H.z),0),H.z+3)}
