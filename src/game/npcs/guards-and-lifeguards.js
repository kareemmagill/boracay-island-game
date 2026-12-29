// Lifeguard stations, and the guards at shops and gates.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1230 LIFEG

/* lifeguard stations on White Beach (from photos of one): a white hut on four round white stilts under the palms, a railed
   lookout deck, a dark shingled hip roof with a yellow-lettered fascia, a ladder up one side, a beach-warning-flags board on
   the deck rail, a yellow rescue board with an orange shirt hung on it against the ladder, and a red-over-yellow flag on a pole
   (swimming area with lifeguards). By day one lifeguard sits up in the hut and one stands on the sand in front, yellow polo
   with a red collar and orange shorts. Swim out too deep near a station and he blows his whistle and calls you back. */
var LIFEG={list:[],tries:0,built:false,N:10,wT:0,res:null,
 tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t},
 fasciaTex(n){return this.tex(512,64,(x,W,H)=>{x.fillStyle='#2b6cb0';x.fillRect(0,0,W,H);x.fillStyle='#ffe23a';x.font='bold 40px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.strokeStyle='#123a66';x.lineWidth=5;x.strokeText('LIFEGUARD STATION '+n,W/2,H/2+2);x.fillText('LIFEGUARD STATION '+n,W/2,H/2+2)})},
 boardTex(){if(this.bt)return this.bt;return this.bt=this.tex(256,300,(x,W,H)=>{x.fillStyle='#fbfbf6';x.fillRect(0,0,W,H);x.fillStyle='#f6dc2a';x.fillRect(0,0,W,30);x.fillRect(0,H-62,W,62);
  x.fillStyle='#d8262c';x.font='bold 21px system-ui,sans-serif';x.textAlign='center';x.fillText('BEACH WARNING FLAGS',W/2,22);
  const row=(y,a,b,t1,t2)=>{x.fillStyle=a;x.fillRect(14,y,62,b?22:44);if(b){x.fillStyle=b;x.fillRect(14,y+22,62,22)}x.fillStyle='#111';x.textAlign='left';x.font='bold 17px system-ui,sans-serif';x.fillText(t1,86,y+20);x.font='12px system-ui,sans-serif';x.fillText(t2,86,y+38)};
  row(42,'#d8262c','#d8262c','VERY DANGEROUS','water closed');x.fillStyle='#fff';x.fillRect(14,62,62,4);row(104,'#d8262c',null,'NO SWIMMING','high hazard');row(166,'#d8262c','#f6dc2a','SWIMMING AREA','with lifeguards');
  x.fillStyle='#d8262c';x.font='bold 17px system-ui,sans-serif';x.textAlign='center';x.fillText('IN CASE OF EMERGENCY',W/2,H-38);x.fillStyle='#111';x.font='bold 19px system-ui,sans-serif';x.fillText('HOTLINE 106',W/2,H-14)})},
 towerGeo(){if(this.geo)return this.geo;const T=THREE,G=new T.Group(),m=(geo,c,x,y,z,r)=>{const o=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}));o.position.set(x,y,z);if(r)o.rotation.set(r[0],r[1],r[2]);G.add(o);return o};
  const W='#f6f6f2',D=2.6;
  /* four round stilts and the deck */for(const a of [-1,1])for(const b of [-1,1])m(CY(.19,.19,2.75,12),W,a*.95,1.37,b*.95);
  m(B(D,.28,D),W,0,2.86,0);for(let i=0;i<5;i++)m(B(D+.2,.08,.12),W,0,2.68,-1.2+i*.6);
  /* rails on the deck: corner posts, a top rail and a mid rail, open at the ladder (inland, -z) on the left half */
  for(const a of [-1,1])for(const b of [-1,1])m(B(.1,2.6,.1),W,a*1.25,4.2,b*1.25);
  for(const y of [3.55,4.05]){m(B(D,.08,.08),W,0,y,1.25);m(B(.08,.08,D),W,-1.25,y,0);m(B(.08,.08,D),W,1.25,y,0);m(B(1.3,.08,.08),W,.65,y,-1.25)}
  /* half-height back wall inland, a peach-painted side panel */m(B(1.3,1,.06),W,.65,3.5,-1.27);m(B(.06,1.5,1.2),'#f0c7a6',1.28,3.75,-.6);
  /* roof: a dark shingled hip with white eaves */const r=m(new T.ConeGeometry(2.55,1.05,4),'#4a4d52',0,5.95,0,[0,Math.PI/4,0]);
  m(B(3.5,.1,3.5),W,0,5.42,0);
  /* ladder up the inland side, left half */for(const a of [-1.15,-.35])m(B(.08,3.6,.1),W,a,1.6,-2.1,[-.62,0,0]);for(let i=0;i<9;i++){const t=i/8;m(B(.8,.05,.16),W,-.75,.2+t*2.6,-2.95+t*1.75)}
  /* yellow rescue board leant on the inland right stilt, an orange shirt hung on it */const rb=m(B(.5,2.6,.09),'#f3d21b',.95,1.3,-1.35,[-.12,0,0]);m(B(.28,.42,.03),'#ff6a1a',.95,1.25,-1.45,[-.12,0,0]);
  m(B(.08,.5,.03),'#1c1c1c',.95,1.6,-1.42,[-.12,0,0]);
  /* water jug on the deck */m(CY(.13,.13,.38,8),'#bfe0f2',-.8,3.2,.8);
  /* flagpole on the sand seaward, red over yellow */m(CY(.04,.05,4.2,6),'#cfcfcf',1.9,2.1,2.0);m(B(.04,.42,.9),'#d8262c',1.9,3.86,2.47);m(B(.04,.42,.9),'#f6dc2a',1.9,3.44,2.47);
  return this.geo=mergeGroup(G)},
 person(sit){const M=personModel({skin:'#8a5a3a',top:'#f4dc22',topKind:'polo',trim:'#d8323a',bottom:'#ff5a1f',bottomKind:'shorts',hair:'#111'});
  const R=rigModel(M.g);R.mesh.castShadow=true;scene.add(R.mesh);return {M,R,sit}},
 build(){if(this.built)return true;if(++this.tries>30||typeof NPPL==='undefined'||!NPPL.path||!ISL.D)return false;const geo=this.towerGeo(),bt=this.boardTex();
  /* one every GAP metres down the whole of White Beach: walk its shoreline (map coast, north to south) and at each mark
     look inland from the water for open dry sand, clear of trunks, stalls, castles and loungers */
  const D=ISL.D,sites=[];if(D&&D.coast){const all=coastPoints(D,3),mn=new Map();for(const [x,y] of all){const k=Math.floor(y/20);if(!(mn.get(k)<x))mn.set(k,x)}
   /* the west shore from Diniwid point round to Station 3: the westernmost coast in each 20 m band */
   const P=all.filter(([x,y])=>y>-2460&&y<-545&&x<mn.get(Math.floor(y/20))+40).sort((a,b)=>b[1]-a[1]);let len=0;for(let i=1;i<P.length;i++){const e=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(e<40)len+=e}
   const gap=len/(this.N-.2);let acc=gap*.3,lx=null,ly=null;
   for(const [x,y] of P){if(lx!=null){const e=Math.hypot(x-lx,y-ly);if(e<40)acc+=e}lx=x;ly=y;if(acc>=gap){acc=0;sites.push([x,-y])}}}
  const grd=(x,z)=>{const gx=islandElev(x+4,z)-islandElev(x-4,z),gz=islandElev(x,z+4)-islandElev(x,z-4),l=Math.hypot(gx,gz)||1;return[gx/l,gz/l]};
  sites.push([-1502,60]);this.yb=sites.length-1;/* Station 1, between Fridays and Discovery (from photo) */
  this.sites=sites;
  sites.forEach(([sx,sz],si)=>{let ok=si===this.yb?[-1509,73,.836,-.548]:null;const [gx,gz]=grd(sx,sz);
   for(let k=0;k<17&&!ok;k++){const sh=(k%2?1:-1)*Math.ceil(k/2)*6,bx=sx-gz*sh,bz=sz+gx*sh,nx=gx,nz=gz;
    for(const o of [9,11,7,13,15,5]){const x=bx+nx*o,z=bz+nz*o;if(islandElev(x,z)<.22||blocked(x,z)||trunkAt(x,z,3.4)||trunkAt(x-nx*3,z-nz*3,1.6)||trunkAt(x+nx*3,z+nz*3,1.8))continue;
     if(typeof SANDC!=='undefined'&&SANDC.list.some(c=>Math.hypot(c.x-x,c.z-z)<10))continue;
     if(typeof STALL!=='undefined'&&STALL.list.some(c=>Math.hypot(c.x-x,c.z-z)<10))continue;
     if(typeof LOUNGE!=='undefined'&&LOUNGE.list.some(r=>Math.hypot(r.x-x,r.z-z)<12))continue;ok=[x,z,nx,nz];break}}
   if(!ok)return;const [x,z,nx,nz]=ok,y=Math.max(heightAt(x,z),.05),yaw=Math.atan2(-nx,-nz);
   const g=new THREE.Mesh(geo,kitMat);g.position.set(x,y,z);g.rotation.y=yaw;g.castShadow=g.receiveShadow=true;scene.add(g);
   const c={x,z,y,yaw,ux:Math.cos(yaw),uz:-Math.sin(yaw),fx:Math.sin(yaw),fz:Math.cos(yaw),g,n:(()=>{let b=1,bd=1e9;[[-863,851.2],[-524.9,1384.5],[-23.5,2265.6]].forEach(([sx,sz],i)=>{const e=Math.hypot(sx-x,sz-z);if(e<bd){bd=e;b=i+1}});return b})(),T:Math.random()*9,P:[this.person(false),this.person(true)]};
   const sm=toon({map:bt}),bd=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.35),sm);bd.position.set(-.45,3.75,1.3);g.add(bd);
   const bk=bd.clone();bk.rotation.y=Math.PI;bk.position.z=-1.3;bk.position.x=.62;g.add(bk);
   const fm=toon({map:this.fasciaTex(c.n)});for(const [rx,rz,ry] of [[0,1.76,0],[0,-1.76,Math.PI]]){const f=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.36),fm);f.position.set(rx,5.3,rz);f.rotation.y=ry;g.add(f)}
   if(si===this.yb){/* a yellow rescue board bolted across the front stilts: BORACAY LIFEGUARD, HOTLINE 106 */const yt=this.tex(512,96,(x,W,H)=>{x.fillStyle='#f6cc1a';x.fillRect(0,0,W,H);x.fillStyle='#c8262c';x.textAlign='center';x.font='bold 22px system-ui,sans-serif';x.fillText('B O R A C A Y',W/2+30,26);x.font='bold 46px system-ui,sans-serif';x.fillText('LIFEGUARD',W/2+30,70);x.fillRect(64,10,44,76);x.fillStyle='#fff';x.font='bold 30px system-ui,sans-serif';x.fillText('106',86,60)});
    const yb=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.08,20),toon({color:'#f6cc1a'}));yb.scale.set(3.6,1,1);yb.rotation.x=Math.PI/2;yb.position.set(0,2.2,1.45);g.add(yb);const yp=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.68),toon({map:yt,transparent:true}));yp.position.set(0,2.2,1.5);g.add(yp)}
   this.list.push(c)});
  try{HINTS.unshift(()=>this.hint())}catch(e){}
  return this.built=true},
 hint(){if(car.driving||where!=='island'||(typeof NIGHT!=='undefined'&&NIGHT.on))return null;const p=player.position;
  for(const c of this.list)if(Math.hypot(p.x-c.x,p.z-c.z)<6)return 'Lifeguard Station '+c.n+': red over yellow flag, swimming area with lifeguards';return null},
 step(dt){const isl=where==='island',day=!(typeof NIGHT!=='undefined'&&NIGHT.on);
  if(!isl){for(const c of this.list){c.g.visible=false;for(const q of c.P)q.R.mesh.visible=false}return}
  if(!this.built&&!this.build())return;const p=player.position,drv=car.driving,px=drv?car.x:p.x,pz=drv?car.z:p.z;if(this.wT>0)this.wT-=dt;
  for(const c of this.list){const d=Math.hypot(px-c.x,pz-c.z),vis=d<320;c.g.visible=vis;
   /* the stilts and the rescue board are solid on foot */if(!drv)for(const a of [-1,1])for(const b of [-1,1]){const sx=c.x+c.ux*a*.95+c.fx*b*.95,sz=c.z+c.uz*a*.95+c.fz*b*.95,dx=p.x-sx,dz=p.z-sz,e=Math.hypot(dx,dz);if(e<.5&&e>1e-4){p.x=sx+dx/e*.5;p.z=sz+dz/e*.5}}
   /* too far out: whistle and call back (daytime, within 140 m of the station, in water over 2.5 m) */
   if(day&&!drv&&typeof SEA!=='undefined'&&SEA.sw&&this.wT<=0&&d<140&&seaDepth(p.x,p.z)>2.5){this.wT=25;
    try{if(typeof SFX!=='undefined'&&SFX.ready)SFX.P.whistle(c.x,c.z)}catch(e){}toast('Lifeguard: *whistle!* "Sir! Too far out, come back in to the flags!"',3.2)}
   c.T+=dt;const T=c.T;
   c.P.forEach((q,i)=>{const M=q.M;if(q.gone){q.R.mesh.visible=false;return}q.R.mesh.visible=vis&&day&&(d<160||q.act);if(!q.R.mesh.visible||q.act)return;const b=M.body;b.rotation.set(0,0,0);b.position.y=0;for(const L of M.legs)L.rotation.set(0,0,0);for(const A of M.arms)A.rotation.set(0,0,0);
    if(q.sit){/* on the deck, sat on a stool behind the rail, watching the water */const wx=c.x+c.ux*.2+c.fx*.4,wz=c.z+c.uz*.2+c.fz*.4;M.g.position.set(wx,c.y+3.0,wz);M.g.rotation.y=c.yaw+Math.sin(T*.25)*.5;
     b.position.y=-.45;M.legs[0].rotation.x=M.legs[1].rotation.x=-1.45;M.arms[0].rotation.x=M.arms[1].rotation.x=-.5}
    else{/* standing on the sand seaward of the hut, hands clasped in front */const wx=c.x-c.ux*1.6+c.fx*3.4,wz=c.z-c.uz*1.6+c.fz*3.4;M.g.position.set(wx,Math.max(heightAt(wx,wz),.05),wz);
     const look=Math.hypot(p.x-wx,p.z-wz)<9&&!drv?Math.atan2(p.x-wx,p.z-wz):c.yaw+Math.sin(T*.18)*.7;M.g.rotation.y=look;
     M.arms[0].rotation.set(-.45,0,-.38);M.arms[1].rotation.set(-.45,0,.38)}
    q.R.pose()})}
  this.rescue(dt,day)},
 /* rescues: by day, a station's standing lifeguard runs down the sand and swims out (fast, with his board strapped on) to
    a swimmer in trouble within 150 m of his station: one about to drown (breath low), or one the police are after (they
    won't swim, he will). He grabs you, tows you back to the sand by the station and leaves you there. Breath can't run
    out while he is on his way. */
 post(c){const x=c.x-c.ux*1.6+c.fx*3.4,z=c.z-c.uz*1.6+c.fz*3.4;return islandElev(x,z)>.05?[x,z]:[c.x+c.fx*1.5,c.z+c.fz*1.5]},
 rescue(dt,day){const p=player.position,S=typeof S3!=='undefined'?S3:null;let r=this.res;
  const able=day&&where==='island'&&!car.driving&&!(typeof MODE!=='undefined'&&MODE)&&typeof SEA!=='undefined'&&SEA.sw&&!(CRIME.state&&CRIME.state!=='wanted');
  if(!r){if(!able)return;const tired=S&&(S.drown!=null||(S.sta!=null&&S.sta<.35));
   const chased=CRIME.heat>0&&CRIME.seen&&typeof POLICE!=='undefined'&&POLICE.cops.some(o=>!o.dead&&o.hp>0&&Math.hypot(o.x-p.x,o.z-p.z)<60);
   if(!tired&&!chased)return;let best=null,bd=typeof LV2!=='undefined'&&LV2.on?600:150;   /* 2.06: in the Level 2 swim a lifeguard always comes */for(const c of this.list){if(c.P[0].gone)continue;/* bribed into your gang */const e=Math.hypot(c.x-p.x,c.z-p.z);if(e<bd){bd=e;best=c}}if(!best)return;
   const q=best.P[0],[hx,hz]=this.post(best);r=this.res={c:best,q,st:'go',x:hx,z:hz,why:chased&&!tired?'cop':'tired',t:0};q.act=1;q.R.mesh.visible=true;
   try{if(typeof SFX!=='undefined'&&SFX.ready)SFX.P.whistle(best.x,best.z)}catch(e){}
   toast(r.why==='cop'?'Lifeguard: *whistle!* "Hoy! No hiding in my water!" He is coming out for you':'Lifeguard: *whistle!* "Hold on, sir, I\'m coming!"',3)}
  const q=r.q,M=q.M,c=r.c;r.t+=dt;
  if(S&&r.st!=='back'){if(S.drown!=null){S.drown=null;p.y=.05}if(S.sta!=null)S.sta=Math.max(S.sta,.06)}
  const wet=seaDepth(r.x,r.z)>1.1,mv=(tx,tz,sp)=>{const dx=tx-r.x,dz=tz-r.z,e=Math.hypot(dx,dz);if(e<1e-3)return 0;const k=Math.min(1,sp*dt/e);r.x+=dx*k;r.z+=dz*k;r.yaw=Math.atan2(dx,dz);return e};
  if(r.st==='go'){if(!able||r.t>60){r.st='back'}else if(mv(p.x,p.z,wet?4.2:6.5)<1.3){r.st='tow';toast(r.why==='cop'?'The lifeguard grabs you in a rescue hold and hauls you back to the beach':'The lifeguard grabs you: "Relax, I have you"',2.6)}}
  else if(r.st==='tow'){const [hx,hz]=this.post(c);const e=mv(hx,hz,wet?2.6:2);const bx=r.x+Math.sin(r.yaw)*-1.1,bz=r.z+Math.cos(r.yaw)*-1.1;
   if(car.driving||(typeof MODE!=='undefined'&&MODE)||CRIME.state){r.st='back'}else{p.x=bx;p.z=bz;if(seaDepth(bx,bz)>1.1){SEA.sw=true;p.y=.05;pAnim.pose='swim'}else{SEA.sw=false;p.y=heightAt(bx,bz);if(pAnim.pose==='swim')pAnim.pose=undefined}}
   if(e<.8){r.st='back';SEA.sw=false;p.y=heightAt(p.x,p.z);if(pAnim.pose==='swim')pAnim.pose=undefined;if(S){S.sta=1;S.drown=null}
    if(typeof FIGHT!=='undefined')FIGHT.hp=Math.min(100,FIGHT.hp+15);
    toast(r.why==='cop'?'Dumped on the sand. "Stay out of the water, sir." The police are still coming…':'Back on the sand. "Rest here, sir. Swim between the flags!"',3.2)}}
  else{const [hx,hz]=this.post(c);if(mv(hx,hz,wet?3:2.4)<.4||r.t>120){q.act=0;this.res=null}}
  /* draw him */const y=seaDepth(r.x,r.z)>1.1?-.95:Math.max(heightAt(r.x,r.z),.05);M.g.position.set(r.x,y,r.z);M.g.rotation.y=r.yaw||0;
  const b=M.body;b.rotation.set(0,0,0);b.position.y=0;const ph=r.t*(y<0?5:9);
  if(y<0){b.rotation.x=-.9;M.arms[0].rotation.set(-2.6+Math.sin(ph),0,0);M.arms[1].rotation.set(-2.6-Math.sin(ph),0,0);M.legs[0].rotation.x=Math.sin(ph)*.4;M.legs[1].rotation.x=-Math.sin(ph)*.4}
  else{M.legs[0].rotation.x=Math.sin(ph)*.9;M.legs[1].rotation.x=-Math.sin(ph)*.9;M.arms[0].rotation.set(-Math.sin(ph)*.9,0,0);M.arms[1].rotation.set(Math.sin(ph)*.9,0,0)}
  if(r.st==='tow')M.arms[1].rotation.set(-2.2,0,.2);q.R.pose()}};
//@@ 1790 GUARDS
/* ---------- GUARDS: D'Mall security, after a photo outside Epic at D'Mall's beachfront on White Beach: pairs of guards in black uniforms and
   neon-yellow vests marked SECURITY on the back, a first-aid pouch on the belt, standing on the sand watching the bars.
   Epic gets its front: big white lowercase "epic" on a dark wood balcony over a terrace of white umbrellas.
   A crime a guard sees (20 m, 8 m for a sneaky theft) goes straight to the police by radio, and the pair runs you down:
   catch you within 14 s and they hold you for the police (ARRESTED). They run faster than you walk; sprint and you get away. */
var GUARDS={built:false,tries:0,list:[],posts:[],
 tex(w,h,d){return FRONTS.tex(w,h,d)},
 model(i){const P=personModel({skin:['#a86b45','#9c6440','#b07548'][i%3],top:'#15151a',topKind:'tee',bottom:'#15151a',bottomKind:'pants',hair:'#15110f',hat:null});
  const vt=this.vtex||(this.vtex=this.tex(128,128,(c,w,h)=>{c.fillStyle='#d8f52a';c.fillRect(0,0,w,h);c.fillStyle='#15151a';c.fillRect(0,0,w,34);FRONTS.txt(c,'SECURITY',w/2,18,'900 20px system-ui','#f4f4f0');
    c.fillStyle='#b8c0b0';for(const x of [26,52,76,102])c.fillRect(x-3,40,6,80);c.fillRect(20,64,88,6)}));
  const vm=new THREE.MeshLambertMaterial({color:'#d8f52a'}),v=new THREE.Mesh(B(.43,.44,.26),[vm,vm,vm,vm,vm,new THREE.MeshBasicMaterial({map:vt})]);v.position.set(0,1.22,0);P.body.add(v);
  /* box faces: +x,-x,+y,-y,+z,-z; the picture on -z: the back */
  const kit=new THREE.Mesh(B(.16,.1,.07),toon({color:'#f4f4f0'}));kit.position.set(.12,.9,-.14);P.body.add(kit);const belt=new THREE.Mesh(B(.42,.05,.25),toon({color:'#0a0a0c'}));belt.position.set(0,.96,0);P.body.add(belt);
  scene.add(P.g);return P},
 /* Epic, after photos: two storeys, the upper one glass in dark wood frames under a hipped roof, a wooden balcony running across
   with big white lowercase "epic" on its rail, and a terrace below of square white umbrellas, dark tables and rattan chairs */
 epic(){const q=ISL.D.pois.find(p=>p.n==='Epic');if(!q||typeof FRONTS==='undefined')return null;const w=FRONTS.wall(q.x,-q.y);if(!w)return null;this.epicW=w;
  const F=FRONTS,g=new THREE.Group(),y=Math.max(0,heightAt(w.x+w.nx*2,w.z+w.nz*2)),W=Math.max(8,Math.min(13,w.len*.95)),off=this.epicOff||0,tx=w.nz,tz=-w.nx;
  g.position.set(w.x+w.nx*.12+tx*off,y,w.z+w.nz*.12+tz*off);g.rotation.y=Math.atan2(w.nx,w.nz);scene.add(g);
  F.box(W,3,.1,'#2a2420',0,1.5,-.02,g);F.box(W+.4,.28,3.4,'#4a3324',0,3.2,1.6,g);
  const glass=new THREE.MeshLambertMaterial({color:'#7d9aa8',transparent:true,opacity:.55}),gl=new THREE.Mesh(B(W,2.7,.06),glass);gl.position.set(0,4.75,.1);g.add(gl);
  for(let k=0;k<=Math.round(W/1.6);k++)F.box(.13,2.7,.16,'#3a2618',-W/2+k*W/Math.round(W/1.6),4.75,.14,g);F.box(W,.14,.18,'#3a2618',0,6.1,.14,g);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(1,1.7,4),toon({color:'#3a2618'}));roof.rotation.y=Math.PI/4;roof.scale.set(W*.74,1,3.4);roof.position.set(0,7,-1.2);g.add(roof);
  for(let k=0;k<=Math.round(W/.3);k++)F.box(.06,.95,.06,'#5a3e2a',-W/2+k*.3,3.85,3.2,g);F.box(W+.1,.09,.12,'#5a3e2a',0,4.36,3.2,g);F.box(W+.3,.42,.12,'#4a3324',0,3.15,3.3,g);
  F.plane(3.4,1.25,this.tex(360,130,(c,w2,h)=>{c.clearRect(0,0,w2,h);FRONTS.txt(c,'epic',w2/2,h/2+4,'300 120px "Helvetica Neue", Helvetica, Arial, sans-serif','#fbfbf6')}),-W*.12,3.85,3.3,g);
  const um=new THREE.ConeGeometry(1.55,.42,4);for(let k=0;k<Math.floor(W/3);k++){const x=-W/2+1.5+k*3;const u=new THREE.Mesh(um,toon({color:'#f1efe8'}));u.rotation.y=Math.PI/4;u.position.set(x,2.55,4.3);g.add(u);
   F.box(.05,2.4,.05,'#2a2a2c',x,1.2,4.3,g);F.box(.8,.05,.8,'#2e2a28',x,.75,4.3,g);F.box(.06,.75,.06,'#2e2a28',x,.375,4.3,g);
   for(const s of [-1,1]){F.box(.46,.06,.46,'#cdbfa3',x+s*.75,.45,4.3,g);F.box(.46,.5,.06,'#cdbfa3',x+s*.75,.7,4.3+s*.0,g).rotation.y=Math.PI/2;F.box(.06,.45,.46,'#cdbfa3',x+s*.98,.68,4.3,g)}}
  /* a staff member in a blue polo */
  const P=personModel({skin:'#a86b45',top:'#1f4fb8',topKind:'polo',trim:'#1f4fb8',bottom:'#c9b69a',bottomKind:'shorts',hair:'#15110f',long:true,hat:null});P.g.position.set(W/2-.6,0,4.9);P.g.rotation.y=-.6;P.arms[1].rotation.x=-.5;g.add(P.g);
  return {x:w.x+w.nx*8+tx*off,z:w.z+w.nz*8+tz*off,fx:-w.nx,fz:-w.nz}},
 /* Jammers Beach Shack, beside Epic: thatched double gables over a rope-railed balcony, a thatched awning with woven lamps, its
   round sign, little arrow boards (burgers, jerk chicken, poke bowl, milkshakes), orange chairs and menu stands */
 jammers(){const q=ISL.D.pois.find(p=>p.n==='Jammers');if(!q)return;let w=FRONTS.wall(q.x,-q.y);if(!w)return;const E=this.epicW;
  const F=FRONTS,W=8;let off=0;if(E&&Math.hypot(E.x-w.x,E.z-w.z)<7){off=-(Math.min(13,Math.max(8,E.len*.95))/2+W/2+.4);w=E}
  this.jamW={x:w.x+w.nz*off,z:w.z-w.nx*off,nx:w.nx,nz:w.nz};const tx=w.nz,tz=-w.nx,g=new THREE.Group(),cx=w.x+tx*off,cz=w.z+tz*off,y=Math.max(0,heightAt(cx+w.nx*2,cz+w.nz*2));g.position.set(cx+w.nx*.12,y,cz+w.nz*.12);g.rotation.y=Math.atan2(w.nx,w.nz);scene.add(g);
  const TH='#b59c74',TD='#8f7650';F.box(W,3,.1,'#e8dcc0',0,1.5,-.02,g);F.box(W,2.8,.1,'#d9c9a6',0,4.6,-.4,g);F.box(W+.2,.2,2.2,'#8a6a4a',0,3.2,.7,g);
  for(let k=0;k<=Math.round(W/.28);k++)F.box(.04,1,.04,'#d8c9a8',-W/2+k*.28,3.8,1.75,g);F.box(W,.08,.08,'#cdb994',0,4.3,1.75,g);
  const gab=(x)=>{const sh=new THREE.Shape();sh.moveTo(-2.4,0);sh.lineTo(0,2.7);sh.lineTo(2.4,0);sh.lineTo(-2.4,0);const ge=new THREE.ExtrudeGeometry(sh,{depth:3.6,bevelEnabled:false});ge.translate(0,0,-2.2);
   const m=new THREE.Mesh(ge,toon({color:TH}));m.position.set(x,6,0);g.add(m);const fr=new THREE.Mesh(new THREE.ShapeGeometry(sh),toon({color:'#a88f66'}));fr.position.set(x,6,1.42);fr.scale.set(.86,.86,1);g.add(fr)};gab(-2);gab(2);
  F.box(W+1.2,.4,2.6,TH,0,3.05,2,g,.32);F.box(W+1.2,.25,.15,TD,0,2.6,3.2,g);
  for(const x of [-2.6,-1.3,0,1.3,2.6]){const l=new THREE.Mesh(new THREE.ConeGeometry(.28,.55,10,1,true),toon({color:'#c9a66b'}));l.position.set(x,2.1,1.5);g.add(l)}
  F.plane(1.9,1.9,this.tex(256,256,(c,w2,h)=>{c.beginPath();c.arc(128,128,124,0,7);c.fillStyle='#e8643a';c.fill();c.beginPath();c.arc(128,128,100,0,7);c.fillStyle='#3a2418';c.fill();
    c.fillStyle='#1a120c';for(const [x,hh] of [[105,70],[140,85]]){c.fillRect(x,150-hh,6,hh);for(let a=0;a<6;a++){c.save();c.translate(x+3,150-hh);c.rotate(-1.4+a*.55);c.fillRect(0,-3,30,6);c.restore()}}
    c.fillStyle='#f6a13a';c.beginPath();c.arc(200,150,22,0,7);c.fill();
    c.save();c.translate(128,128);c.rotate(-.12);FRONTS.txt(c,'Jammers',0,0,'italic 900 50px Georgia, serif','#5fd0d8','#123',7);c.restore();
    FRONTS.txt(c,'SINCE 2002',128,165,'800 13px system-ui','#f4efe4');FRONTS.txt(c,'BEACH SHACK',128,190,'900 21px system-ui','#f6a13a')}),-1.2,4.45,1.95,g);
  F.box(.12,2.2,.12,'#8a6a4a',2.9,1.1,2.9,g);[['BURGERS','#7fc8c0'],['JERK CHICKEN','#e8e0cc'],['POKE BOWL','#e8643a'],['MILKSHAKES','#e8e0cc']].forEach(([t2,col],i)=>
   F.plane(1,.26,this.tex(200,52,(c,w2,h)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.lineTo(w2-24,0);c.lineTo(w2,h/2);c.lineTo(w2-24,h);c.lineTo(0,h);c.fill();FRONTS.txt(c,t2,(w2-24)/2,h/2,'800 18px system-ui','#2a1a10')}),3.4,1.9-i*.32,2.95,g));
  for(const x of [-3,-1.6]){F.box(.7,.05,.7,'#9a7a52',x,.75,3.2,g);F.box(.06,.75,.06,'#6a5236',x,.375,3.2,g);for(const s of [-1,1]){F.box(.42,.05,.42,'#e2622e',x+s*.6,.45,3.2,g);F.box(.05,.45,.42,'#e2622e',x+s*.8,.68,3.2,g)}}
  const menu=this.tex(128,180,(c,w2,h)=>{c.fillStyle='#f4f8fb';c.fillRect(0,0,w2,h);FRONTS.txt(c,'MENU',w2/2,18,'900 18px Georgia','#234');for(let r=0;r<8;r++){c.fillStyle='#9ab';c.fillRect(12,36+r*17,w2-24,5)}});
  for(const x of [-W/2-.5,1.2]){F.box(.06,1.6,.06,'#e8e4dc',x-.45,.8,3.9,g);F.box(.06,1.6,.06,'#e8e4dc',x+.45,.8,3.9,g);F.plane(.8,1.1,menu,x,1,3.93,g)}
  for(const x of [3.6,-3.9]){const pl=new THREE.Mesh(new THREE.IcosahedronGeometry(.55,0),toon({color:'#3f8a3a'}));pl.position.set(x,.75,2.3);g.add(pl);F.box(.5,.5,.5,'#a8603a',x,.25,2.3,g)}},
 /* the blue d*mall sign hung over the beach path where a lane comes out of the mall */
 dmSign(){const lanes=this.posts.filter(p=>p.lane&&NPPL.path.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<30));if(!lanes.length)return;const L=lanes[0],G=L.G[0];
  const tex=this.tex(256,140,(c,w2,h)=>{c.fillStyle='#8ac840';c.fillRect(0,0,w2,h);c.fillStyle='#1f74d0';c.fillRect(8,8,w2-16,h-16);
   FRONTS.txt(c,'d',58,64,'900 64px "Arial Rounded MT Bold", system-ui','#f2f0e6');FRONTS.txt(c,'mall',170,64,'900 64px "Arial Rounded MT Bold", system-ui','#f2f0e6');
   c.fillStyle='#f6d34a';for(let a=0;a<6;a++){c.save();c.translate(92,44);c.rotate(a*Math.PI/3);c.beginPath();c.ellipse(0,-9,4,9,0,0,7);c.fill();c.restore()}FRONTS.txt(c,'BORACAY',190,112,'800 18px system-ui','#f2f0e6')});
  const pp=FRONTS.nearPath(L.x,L.z),ux=pp?pp[2]:1,uz=pp?pp[3]:0,fx=Math.sin(G.face),fz=Math.cos(G.face),x=L.x+fx*2.2,z=L.z+fz*2.2,y=Math.max(0,heightAt(x,z)),g=new THREE.Group();g.position.set(x,y,z);
  g.rotation.y=Math.atan2(ux,uz);scene.add(g);FRONTS.box(.14,4.6,.14,'#2a2a2e',-1.7,2.3,0,g);FRONTS.box(2.2,.1,.1,'#2a2a2e',-.6,4.5,0,g);
  for(const s of [1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.04),new THREE.MeshBasicMaterial({map:tex}));m.position.set(-.45+s*.01,3.85,0);m.rotation.y=s*Math.PI/2;g.add(m)}this.sign={x,z}},
 post(x,z,fx,fz){const l=Math.hypot(fx,fz)||1;fx/=l;fz/=l;const rx=fz,rz=-fx,P=[];
  for(const s of [-1,1]){const M=this.model(this.list.length),G={P:M,hx:x+rx*s*.55,hz:z+rz*s*.55,x:x+rx*s*.55,z:z+rz*s*.55,face:Math.atan2(fx,fz),st:'post',ph:Math.random()*6,chT:0,look:Math.random()*6};this.list.push(G);P.push(G)}
  this.posts.push({x,z,G:P})},
 build(){if(this.built)return true;if(++this.tries>60||typeof NPPL==='undefined'||!NPPL.path||!ISL.ready||typeof FRONTS==='undefined'||!FRONTS.built)return false;
  try{const e=this.epic();if(e)this.post(e.x,e.z,e.fx,e.fz)}catch(err){console.warn('epic',err)}
  /* the mall's security: a pair at each way into D'Mall, at the lane mouths on the beach path and under the arch on the main road,
     standing just outside and looking in down the lane */
  try{const D=ISL.D,peds=D.roads.filter(r=>r.c==='pedestrian'&&Math.hypot(r.p[0]+470,r.p[1]+1200)<380),ends=[];
   for(const r of peds)for(const e of [0,r.p.length/2-1]){const x=r.p[2*e],z=-r.p[2*e+1],o=e?e-1:1,ix=r.p[2*o]-x,iz=-r.p[2*o+1]-z;ends.push({x,z,ix,iz})}
   const onBeach=q=>{const b=FRONTS.nearPath(q.x,q.z);return b&&Math.hypot(b[0]-q.x,b[1]-q.z)<12&&NPPL.path.some(([px,pz])=>Math.hypot(px-q.x,pz-q.z)<30)};
   let arch=null,ad=1e9;for(const q of ends)for(const m of D.roads){if(!['secondary','primary','tertiary'].includes(m.c))continue;for(let i=0;i<m.p.length/2;i++){const d=Math.hypot(m.p[2*i]-q.x,-m.p[2*i+1]-q.z);if(d<ad){ad=d;arch=q}}}
   const pick=[];for(const q of ends.filter(onBeach))if(pick.length<3&&!pick.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<25)&&!this.posts.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<15))pick.push(q);
   if(arch&&ad<40)pick.push(arch);
   for(const q of pick){const l=Math.hypot(q.ix,q.iz)||1,ix=q.ix/l,iz=q.iz/l;let x=q.x-ix*2.5,z=q.z-iz*2.5;if(pushOutB(x,z,.8)){x=q.x;z=q.z}this.post(x,z,ix,iz);this.posts[this.posts.length-1].lane=1}}
  catch(err){console.warn('dmall guards',err)}
  try{this.jammers()}catch(err){console.warn('jammers',err)}try{this.dmSign()}catch(err){console.warn('dmsign',err)}
  CRIME.on('crime',(kind,x,z,o)=>{try{this.saw(kind,x,z,o)}catch(e){}});CRIME.on('respawn',()=>{for(const G of this.list){G.st='post';G.x=G.hx;G.z=G.hz}});
  return this.built=true},
 saw(kind,x,z,o){if(CRIME.state||where!=='island'||(CRIME.graceT>t))return;const C=CRIMES[kind];if(!C)return;const p=car.driving?car:player.position,R=o&&o.stealth?8:Math.max(14,Math.min(20,C.r*1.3));
  let seen=null;for(const G of this.list)if(!G.gone&&G.st!=='down'&&Math.hypot(G.x-p.x,G.z-p.z)<R){seen=G;break}if(!seen)return;
  raiseHeat(kind);if(o)o.radio=1;for(const post of this.posts)if(post.G.includes(seen))for(const G of post.G){G.st='chase';G.chT=14;G.dl=1}   /* a second on the radio, then they run */
  toast('SECURITY saw that! They radio the police and come for you',2.6)},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1;this.build()}return}const p=car.driving?car:player.position,foot=!car.driving&&where==='island';
  for(const G of this.list){if(G.gone){G.P.g.visible=false;continue}const far=Math.hypot(G.x-p.x,G.z-p.z);G.P.g.visible=where==='island'&&far<220;if(!G.P.g.visible&&G.st==='post')continue;
   let tx=G.hx,tz=G.hz,sp=0;if(G.st==='chase'){G.chT-=dt;if(G.chT<=0||CRIME.state||!foot||SEA.sw||MODE){G.st='back'}else{tx=p.x;tz=p.z;G.dl=(G.dl||0)-dt;sp=G.dl>0?0:9.5;
     if(far<1.1){for(const H of this.list)if(H.st==='chase')H.st='back';toast('Security grabs you and holds you for the police',2.6);try{bust()}catch(e){}}}}
   if(G.st==='back'){sp=1.4;if(Math.hypot(G.hx-G.x,G.hz-G.z)<.3){G.st='post';G.x=G.hx;G.z=G.hz}}
   const dx=tx-G.x,dz=tz-G.z,d=Math.hypot(dx,dz);if(sp&&d>.05){const m=Math.min(d,sp*dt);let nx=G.x+dx/d*m,nz=G.z+dz/d*m;const o=pushOutB(nx,nz,.35);if(o){nx+=o[0];nz+=o[1]}G.x=nx;G.z=nz}
   const moving=sp>0&&d>.05;G.ph+=dt*(moving?sp*2.6:0);const sw=moving?Math.sin(G.ph)*(sp>3?.9:.45):0;G.P.legs[0].rotation.x=sw;G.P.legs[1].rotation.x=-sw;
   G.P.arms[0].rotation.x=moving?-sw*.8:0;G.P.arms[1].rotation.x=moving?sw*.8:0;
   if(moving)G.P.g.rotation.y=Math.atan2(dx,dz);else{G.look+=dt*.3;G.P.g.rotation.y=G.face+Math.sin(G.look)*.7}   /* on post: arms down, slowly looking around */
   G.P.g.position.set(G.x,Math.max(0,heightAt(G.x,G.z)),G.z)}}};
