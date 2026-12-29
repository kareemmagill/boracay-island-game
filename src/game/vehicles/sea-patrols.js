// Sailing catamarans, the Coast Guard, the Navy, and what happens when boats collide.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0750 S3, s3Text, s3CatGeo, mergeGeos, s3CgGeo

// ---------- sea3: catamarans off White Beach, Coast Guard, the Navy (for a stolen cruise ship), a seaplane, the helipad ----------
// S3.cats: sailing catamarans (SB boats; their thrust follows the angle to the wind). S3.cg: Coast Guard boats that patrol, then
// chase anyone with Heat afloat and board them when they stop. S3.navy: shows up when the cruise ship is stolen: hails,
// shadows it, opens fire after a warning, arrests if it stops. S3.pl: a float plane (moors, does sightseeing loops, can be
// stolen and flown, limited fuel). S3.hp: the tour helicopter's pad: it lands there between tours and can be taken.
var S3={on:false,cats:[],cg:[],navy:null,pl:null,hp:null,ms:0};
function s3Text(txt,w,h,fg,bg){const c=document.createElement('canvas');c.width=256;c.height=48;const g=c.getContext('2d');g.fillStyle=bg||'#f4f4f0';g.fillRect(0,0,256,48);g.fillStyle=fg||'#1b2a4a';g.font='bold 30px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,128,26);
 const tx=new THREE.CanvasTexture(c);tx.magFilter=THREE.NearestFilter;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx}));return m}
function s3CatGeo(sail){const P=[[sbHull(9,1.1,-.55,.55,.35),'#f4f4f0'],[sbHull(9,1.1,-.55,.55,.35),'#f4f4f0'],[B(6.4,.1,4.4),'#2a3440',[-.6,.62,0]],[B(.3,.35,4.6),'#d8d2c4',[2.6,.62,0]],[B(.3,.35,4.6),'#d8d2c4',[-3.6,.62,0]],
  [CY(.07,.09,11,6),'#cfcfcf',[.9,6.1,0]],[B(4.4,.09,.09),'#cfcfcf',[-1.2,1.6,0]],[B(3.6,8.6,.05),sail,[-1,6,0]],[B(2.2,4.4,.04),sail,[2.2,3.8,0]]];
 const g=kit(P),a=g.attributes.position.array,n=g.attributes.position.count,h1=sbHull(9,1.1,-.55,.55,.35).attributes.position.count;
 // the two hulls side by side (first two parts), tourists on the trampoline
 for(let i=0;i<n;i++){if(i<h1)a[i*3+2]-=1.9;else if(i<h1*2)a[i*3+2]+=1.9}g.attributes.position.needsUpdate=true;g.computeVertexNormals();
 const T=[];const cols=['#e8372c','#2fa3c8','#ffd34d','#3aa655','#f28ab2','#ffffff'];for(let k=0;k<5;k++)T.push([B(.42,.7,.38),cols[k%6],[-2.6+k*1.1,1.05,(k%2?1:-1)*1.2]],[ICO(.17),'#c98b5e',[-2.6+k*1.1,1.6,(k%2?1:-1)*1.2]]);
 return mergeGeos([g,kit(T)])}
function mergeGeos(L){const out=new THREE.BufferGeometry(),keys=['position','normal','color'];let n=0;for(const g of L){const q=g.index?g.toNonIndexed():g;n+=q.attributes.position.count}
 for(const k of keys){const arr=new Float32Array(n*3);let o=0;for(const g of L){const q=g.index?g.toNonIndexed():g;const A=q.attributes[k];if(A)arr.set(A.array,o);else if(k==='color')arr.fill(1,o,o+q.attributes.position.count*3);o+=q.attributes.position.count*3}out.setAttribute(k,new THREE.BufferAttribute(arr,3))}return out}
function s3CgGeo(stripe,body,navy){const L=navy?46:11,W=navy?7.5:3.2,P=[[sbHull(L*.92,W*.72,navy?-2.6:-.7,0,.3),navy?'#4a5058':'#1d2b4f'],[sbHull(L,W,0,navy?2.4:.9,.3),body],[sbHull(L*1.005,W*1.01,navy?1.2:.45,navy?1.6:.65,.3),stripe],
  [B(L*.28,navy?3.4:1.4,W*.62),body,[-L*.05,navy?4:1.6,0]],[B(L*.12,navy?1.6:.25,W*.5),navy?'#3b4047':'#9fd0ea',[L*.04,navy?5.8:2.1,0]]];
 if(navy)P.push([CY(.9,1.1,1.2,8),'#5a6068',[L*.33,3,0]],[B(5,.45,.45),'#3b4047',[L*.33+2.4,3.2,0]],[CY(.15,.15,9,5),'#8a9098',[-L*.08,9,0]],[B(.2,.2,3.2),'#8a9098',[-L*.08,11.5,0]]);
 else P.push([B(.35,.22,1.5),'#e8372c',[-.4,2.45,-.4]],[B(.35,.22,1.5),'#2f6fe0',[-.4,2.45,.4]],[CY(.06,.06,2.2,5),'#ccc',[-1.4,3,0]]);
 return kit(P)}
//@@ 0770 s3Blip, s3Self, s3OnBoat, s3Init, s3Sees, s3WindF, s3CgStep, s3NavyStep
function s3Blip(get,kind,col){const b={get x(){return get().x},get z(){return get().z},col};Object.defineProperty(b,'kind',{get:kind});MAP.blips.push(b);return b}
function s3Self(){return MODE&&MODE.focus?MODE.focus:player.position}
function s3OnBoat(){return MODE&&MODE.name==='boat'&&MODE.B?MODE.B:MODE&&MODE.name==='plane'&&S3.pl&&S3.pl.water?S3.pl:null}
// ---- set up
function s3Init(){if(S3.on||!SB.on)return;S3.on=true;const t0=performance.now();
 const S1=sbLabel('Station 1'),S2=sbLabel('Station 2'),S3l=sbLabel('Station 3');if(!S1||!S2||!S3l)return;
 // catamarans: up and down White Beach a few hundred metres out
 const o=[S1,S2,S3l].map(L=>sbOffshore(L.x,L.z,5,160)).filter(Boolean).map(p=>[p[0],p[1]]);
 const cgeo=[s3CatGeo('#f8f8f4'),s3CatGeo('#fff3d0')],cD=sbD(cgeo[0],{hw:2.9,out:2.9,rr:3,deck:.65,ry:-.12,bot:-.55,helm:-3.2,dr:.6,cf:.34,cr:.04,lf:.06,ls:2.2,kr:.05,th:2.2});cD.q=Math.max(0,cD.hl-cD.rr);
 if(o.length>=2){const route=o.concat(o.slice(1,-1).reverse());for(let k=0;k<4;k++){const st=route[k%route.length],D=Object.assign({},cD),b=sbNewBoat(cgeo[k%2],D,st[0]+k*25,st[1]+k*15,Math.random()*6,{ai:true,cruise:.6,vmax:7,route,wp:(k+1)%route.length,lab:'catamaran',cat:1,arrive:45});b.th0=D.th;S3.cats.push(b)}}
 // Coast Guard: two patrol boats along the west coast
 const gG=s3CgGeo('#f28a1c','#f8f8f4'),gD=sbD(gG,{hw:1.6,out:1.7,rr:2,deck:.9,ry:-.05,bot:-.7,helm:-1,dr:.7,cf:.048,cr:.05,lf:.05,ls:2,kr:.07,th:3.6,pl:1});gD.q=Math.max(0,gD.hl-gD.rr);
 const far=[S1,S2,S3l].map(L=>sbOffshore(L.x,L.z,6,500)).filter(Boolean).map(p=>[p[0],p[1]]);
 for(let k=0;k<2&&far.length;k++){const st=far[k%far.length],b=sbNewBoat(gG,Object.assign({},gD),st[0],st[1],Math.random()*6,{ai:true,cruise:.45,vmax:19,route:k?far.slice().reverse():far,lab:'coast guard boat',cg:1,arrive:40});
  for(const sd of [1,-1]){const tx=s3Text('COAST GUARD',4,.75,'#1b2a4a','#f8f8f4');tx.position.set(.3,.62,sd*1.62);tx.rotation.y=sd>0?0:Math.PI;b.g.add(tx)}
  b.patrol=b.route;S3.cg.push(b);s3Blip(()=>b,()=>b.chase?'police':'cg','#f28a1c')}
 // the seaplane: moored off Station 1
 const pm=sbOffshore(S1.x,S1.z,3,60);if(pm){const g=new THREE.Group(),m=new THREE.Mesh(s3PlaneGeo(),kitMat);m.castShadow=true;g.add(m);const pr=new THREE.Mesh(B(.06,2.2,.25),toon({color:'#2b2d33'}));pr.position.set(4.05,1.6,0);g.add(pr);scene.add(g);
  const pl=S3.pl={g,pr,x:pm[0],z:pm[1],y:0,yaw:Math.atan2(-pm[3],pm[2]),pitch:0,roll:0,spd:0,vy:0,thr:0,fuel:90,water:true,st:'moored',t:0,home:[pm[0],pm[1],Math.atan2(-pm[3],pm[2])],next:120+Math.random()*60,wp:0,ap:null};
  s3Blip(()=>pl,()=>'@P','#fffaf0');HINTS.push(s3PlaneHint);USES.push(s3PlaneUse)}
 // the helipad, for the tour helicopter
 try{S3.hp=s3PadBuild(S1)}catch(e){console.warn('helipad',e)}if(!S3.hp)console.warn('helipad: no clear site')
 // Coast Guard and Navy see you at sea; the police helicopter chasing the plane sees you too
 const cs0=CRIME.copSees;CRIME.copSees=(x,z)=>!!(cs0&&cs0(x,z))||s3Sees();
 // land officers stop at the water's edge rather than wading out after a boat
 const di0=driveInput;driveInput=function(){const I=di0();if(S3.noThr){I.acc=0;I.brk=Math.min(I.brk,0)}return I};
 const cg0=copGo;copGo=function(c,tx,tz,sp,dt){if(seaDepth(tx,tz)>.3){c.spd=0;return}return cg0(c,tx,tz,sp,dt)};
 // letter badges on the maps: kind '@X'
 const mi0=mapIcon;mapIcon=function(X,kind,x,y,s,col){if(typeof kind==='string'&&kind[0]==='@'){X.lineWidth=Math.max(1,s*.2);X.strokeStyle='#1b1622';X.fillStyle=col||'#fffaf0';X.beginPath();X.arc(x,y,s*.7,0,7);X.fill();X.stroke();
   X.fillStyle='#1b1622';X.font='900 '+Math.round(s*1.05)+'px system-ui,sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillText(kind.slice(1),x,y+.5);return}return mi0.apply(this,arguments)};
 // police helicopter chasing an aircraft in the air
 HELI.modes.polAir=dt=>{const P=s3Self(),H=HELI,yw=MODE&&MODE.yaw!=null?MODE.yaw:0;heliSeek(P.x-Math.cos(yw)*35,P.z+Math.sin(yw)*35,60,.9,dt);H.wy=Math.max(P.y+14,heliFloor()+25)};
 S3.tour0=HELI.modes.tour;HELI.modes.tour=s3PadTour;if(!HELI.modes.player)HELI.modes.player=()=>{};
 HELI.modes.parked=dt=>{const H=HELI;H.wvx=H.wvz=0;H.wy=heightAt(H.x,H.z)+1;H.wyaw=null};
 S3.initMs=performance.now()-t0}
function s3Sees(){const P=s3Self();for(const b of S3.cg)if(b.chase&&!b.dead&&Math.hypot(b.x-P.x,b.z-P.z)<260)return true;const N=S3.navy;if(N&&!N.dead&&Math.hypot(N.x-P.x,N.z-P.z)<700)return true;
 return HELI.mode==='polAir'&&Math.hypot(HELI.x-P.x,HELI.z-P.z)<300}
// ---- catamarans: thrust from the wind's angle (no way straight into it), the sail eases
function s3WindF(yaw){const W=BOAT.W,c=Math.cos(yaw),s=-Math.sin(yaw),rel=Math.acos(Math.max(-1,Math.min(1,-(c*W.x+s*W.z))));return Math.max(.12,Math.min(1,Math.sin(rel)*1.15+(rel>2.2?.15:0)))}
// ---- Coast Guard
function s3CgStep(dt){const heat=CRIME.heat,heli=typeof HELI!=='undefined'&&HELI.mode==='police',tgt=heat>0&&!CRIME.state&&heli?s3OnBoat():null,P=s3Self();
 for(const b of S3.cg){if(b.dead||b.man)continue;const want=!!tgt;
  if(want&&!b.chase){b.chase=1;b.route=[B=>{const T=s3OnBoat();return T?[T.x,T.z]:null}];b.wp=0;b.cruise=1;b.arrive=1;b.slowR=6;b.onArrive=B=>true;b.aT=0;if(Math.hypot(b.x-P.x,b.z-P.z)<500)toast('The helicopter has you: COAST GUARD boats coming to ram you',2.6)}
  if(!want&&b.chase){b.chase=0;b.route=b.patrol;b.wp=0;b.cruise=.45;b.arrive=40;b.slowR=60;b.onArrive=null}
  if(!b.chase||!tgt)continue;
  // lights flash; alongside and stopped: board and arrest; alongside and moving: lean on the hull to stop it
  const d=Math.hypot(b.x-tgt.x,b.z-tgt.z),sp=tgt===S3.pl?tgt.spd:Math.abs(tgt.u||0),close=d<(b.D.hl+(tgt.D?tgt.D.hl:5))*.8+18;
  if(close){if(sp<2.5){b.aT+=dt;if(b.aT>1.6&&!CRIME.state){toast('Boarded by the Coast Guard',1.6);POLICE.busts++;bust()}}else{b.aT=0;if(tgt===S3.pl)tgt.spd*=1-Math.min(1,dt*.5);else if(tgt.vx!=null){tgt.vx*=1-Math.min(1,dt*.3);tgt.vz*=1-Math.min(1,dt*.3)}}}else b.aT=Math.max(0,b.aT-dt);
  /* ram: bow into the hull, a shove, damage; a few hits and the boat goes down (you swim) */
  if(tgt!==S3.pl&&tgt.hp!=null&&d<(b.D.hl+(tgt.D?tgt.D.hl:5))*.55+4&&(b.ramT=(b.ramT||0)-dt)<=0){b.ramT=1.3+Math.random()*.8;const nx=(tgt.x-b.x)/(d||1),nz=(tgt.z-b.z)/(d||1);
   tgt.vx+=nx*4;tgt.vz+=nz*4;b.vx*=.4;b.vz*=.4;sbHurt(tgt,20+Math.random()*12);dmgSpark((tgt.x+b.x)/2,1.4,(tgt.z+b.z)/2,8);if(typeof DMG!=='undefined')DMG.shake=Math.max(DMG.shake||0,.35);
   try{SFX.P.boom&&SFX.P.boom(tgt.x,tgt.z)}catch(e){}if(!tgt.dead)toast(tgt.hp>40?'The Coast Guard rams your boat!':'Your boat is taking water!',1.6);else toast('Your boat is sinking: swim for it!',2.4)}
  else if(b.ramT!=null)b.ramT-=0;
  if(heat>=3&&(POLICE.violent||polArmed())&&d<40&&(b.shT=(b.shT||0)-dt)<=0){b.shT=1.1+Math.random();if(POLICE.shotAt){polFire(b.x,2.4,b.z,d,true,8)}}}}
// ---- the Navy, for a stolen cruise ship
function s3NavyStep(dt){const Sh=SB.ship,stolen=Sh&&!Sh.dead&&Sh.man,N=S3.navy;
 if(stolen&&!S3.shipT){S3.shipT=1;setHeat(5);if(typeof SCORE!=='undefined'){SCORE.cars++;SCORE.carV+=250000}}
 if(!Sh||Sh.dead||!Sh.man)S3.shipT=0;
 if(stolen&&!N){let at=null;for(let k=0;k<12&&!at;k++){const a=k/12*6.283,x=Sh.x+Math.cos(a)*900,z=Sh.z+Math.sin(a)*900;if(seaDepth(x,z)>10&&Math.abs(x)<ISL.SX/2-100&&Math.abs(z)<ISL.SY/2-100)at=[x,z]}
  if(at){const geo=S3.navyGeo||(S3.navyGeo=s3CgGeo('#2b3038','#7d848c',true)),D=sbD(geo,{hw:3.8,out:3.8,rr:4,deck:2.4,ry:-.4,bot:-2.6,helm:5,dr:2.6,cf:.033,cr:.035,lf:.05,ls:2.6,kr:.02,th:1.4,tv:.6});D.q=Math.max(0,D.hl-D.rr);
   const b=sbNewBoat(geo,D,at[0],at[1],Math.atan2(-(Sh.z-at[1]),Sh.x-at[0]),{ai:true,cruise:1,vmax:16,lab:'navy ship',navy:1,hp:3000,arrive:40,slowR:120});
   const i=BOAT.free.indexOf(b);if(i>=0)BOAT.free.splice(i,1);   // not one you can take
   b.route=[B=>{const S=SB.ship;if(!S||S.dead)return null;const c=Math.cos(S.yaw),s=Math.sin(S.yaw);return[S.x+s*90-c*40,S.z+c*90+s*40]}];b.onArrive=()=>true;
   for(const sd of [1,-1]){const tx=s3Text('NAVY',6,1.2,'#f4f4f0','#4a5058');tx.position.set(-8,2.1,sd*3.8);tx.rotation.y=sd>0?0:Math.PI;b.g.add(tx)}
   S3.navy=b;b.warnT=null;b.fireT=0;b.aT=0;s3Blip(()=>b,()=>'police','#7d848c')}}
 if(!N)return;if(N.dead){if(!SB.sinking.some(q=>q.Bt===N))S3.navy=null;return}
 if(!stolen){N.route=[S3.navyOut||(S3.navyOut=[N.x+(N.x>0?1:-1)*2500,N.z])];N.wp=0;if(Math.hypot(N.x-focus.x,N.z-focus.z)>1500){sbRemove(N);S3.navy=null}return}
 const d=Math.hypot(N.x-Sh.x,N.z-Sh.z);
 if(N.warnT==null&&d<450){N.warnT=0;toast('NAVY: STOP THE SHIP OR WE OPEN FIRE',3);sbHorn(N);if(typeof SFX!=='undefined'&&SFX.P)try{SFX.P.heat()}catch(e){}}
 if(N.warnT==null)return;N.warnT+=dt;const sp=Math.abs(Sh.u);
 if(sp<.8&&d<400){N.aT+=dt;if(N.aT>3&&!CRIME.state){toast('The Navy boards the ship',1.8);POLICE.busts++;bust()}}else N.aT=0;
 if(N.warnT>20&&sp>=.8&&(N.fireT-=dt)<=0){N.fireT=1.6+Math.random()*1.2;const S=POLICE,i=S.shots++%16,hit=Math.random()<.7,c=Math.cos(Sh.yaw),s=Math.sin(Sh.yaw),al=(Math.random()-.5)*Sh.D.hl*1.4,
   ex=Sh.x+c*al+(hit?0:(Math.random()-.5)*60),ez=Sh.z-s*al+(hit?0:(Math.random()-.5)*60);S.trA.set([N.x+Math.cos(N.yaw)*15,5,N.z-Math.sin(N.yaw)*15,ex,hit?8:1,ez],i*6);S.trT[i]=.12;
  if(typeof SFX!=='undefined'&&SFX.P)try{SFX.P.boom(N.x,N.z)}catch(e){}
  if(hit){sbHurt(Sh,38+Math.random()*20);dmgSpark(ex,9,ez,10);dmgSmoke(ex,9,ez,true,3);if(Math.random()<.5)dmgFire(ex,9,ez,2.5);if(MODE&&MODE.B===Sh)DMG.shake=Math.max(DMG.shake,.3)}else seaSplash(ex,ez,18,3)}}
//@@ 0810 s3Collide, s3Sink, s3SinkStep, s3Step
// ---- boats that run into each other: damage by closing speed; hard hits or no HP left and they sink
function s3Collide(dt){// BOATPHYS v1: oriented hull boxes, impulse with spin, mass by hull size, damage by impulse
 const L=[];   // the Coast Guard and the Navy are not in BOAT.free (they cannot be taken) but they still hit things
 for(const b of [...BOAT.free,...S3.cg,S3.navy])if(b&&b.D&&!b.dead&&L.indexOf(b)<0&&Math.abs(b.x-focus.x)<350&&Math.abs(b.z-focus.z)<350)L.push(b);
 const mass=b=>b.m3||(b.m3=4*b.D.hl*b.D.hw*(b.ship?3:b.navy?2:1)),inert=b=>mass(b)*(b.D.hl*b.D.hl+b.D.hw*b.D.hw)/3;
 const box=b=>{const c=Math.cos(b.yaw),s=Math.sin(b.yaw),cx=b.x+c*(b.D.cx||0),cz=b.z-s*(b.D.cx||0);return {cx,cz,f:[c,-s],sd:[s,c],h:[b.D.hl,b.D.hw]}};
 const corners=B=>{const o=[];for(const a of [-1,1])for(const q of [-1,1])o.push([B.cx+B.f[0]*B.h[0]*a+B.sd[0]*B.h[1]*q,B.cz+B.f[1]*B.h[0]*a+B.sd[1]*B.h[1]*q]);return o};
 const inside=(P,B)=>{const dx=P[0]-B.cx,dz=P[1]-B.cz;return Math.abs(dx*B.f[0]+dz*B.f[1])<=B.h[0]&&Math.abs(dx*B.sd[0]+dz*B.sd[1])<=B.h[1]};
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],Bb=L[j],R=A.D.hl+Bb.D.hl+A.D.hw+Bb.D.hw;if((Bb.x-A.x)**2+(Bb.z-A.z)**2>R*R)continue;
  const a=box(A),b=box(Bb);let pen=1e9,nx=0,nz=0,sep=false;
  for(const ax of [a.f,a.sd,b.f,b.sd]){const pa=a.h[0]*Math.abs(a.f[0]*ax[0]+a.f[1]*ax[1])+a.h[1]*Math.abs(a.sd[0]*ax[0]+a.sd[1]*ax[1]),
    pb=b.h[0]*Math.abs(b.f[0]*ax[0]+b.f[1]*ax[1])+b.h[1]*Math.abs(b.sd[0]*ax[0]+b.sd[1]*ax[1]),d=(b.cx-a.cx)*ax[0]+(b.cz-a.cz)*ax[1],o=pa+pb-Math.abs(d);
   if(o<=0){sep=true;break}if(o<pen){pen=o;const sg=d<0?-1:1;nx=ax[0]*sg;nz=ax[1]*sg}}
  if(sep)continue;
  // contact point: corners of either hull inside the other, else halfway between the centres
  let px=0,pz=0,k=0;for(const P of corners(b))if(inside(P,a)){px+=P[0];pz+=P[1];k++}for(const P of corners(a))if(inside(P,b)){px+=P[0];pz+=P[1];k++}
  if(k){px/=k;pz/=k}else{px=(a.cx+b.cx)/2;pz=(a.cz+b.cz)/2}
  const mA=mass(A),mB=mass(Bb),iA=inert(A),iB=inert(Bb),rax=px-A.x,raz=pz-A.z,rbx=px-Bb.x,rbz=pz-Bb.z;
  // separate along the normal, the lighter hull moving most; a small slop keeps touching boats from jittering
  const corr=Math.max(0,pen-.05)*.8,wA=mB/(mA+mB),wB=mA/(mA+mB);A.x-=nx*corr*wA;A.z-=nz*corr*wA;Bb.x+=nx*corr*wB;Bb.z+=nz*corr*wB;
  const vax=A.vx+A.r*raz,vaz=A.vz-A.r*rax,vbx=Bb.vx+Bb.r*rbz,vbz=Bb.vz-Bb.r*rbx,vn=(vbx-vax)*nx+(vbz-vaz)*nz;
  const touchAI=X=>{if(X.ai&&!X.mode&&X!==SEA.boat){X.bumpT=1.1;const o=X===A?Bb:A,sd=(o.x-X.x)*Math.sin(X.yaw)+(o.z-X.z)*Math.cos(X.yaw);X.av=sd>0?-1:1}};touchAI(A);touchAI(Bb);
  if(vn>=0)continue;   // already moving apart
  const close=-vn,e=close<1?0:.3,ca=rax*nz-raz*nx,cb=rbx*nz-rbz*nx,J=(1+e)*close/(1/mA+1/mB+ca*ca/iA+cb*cb/iB);
  A.vx-=nx*J/mA;A.vz-=nz*J/mA;A.r-=ca*J/iA;Bb.vx+=nx*J/mB;Bb.vz+=nz*J/mB;Bb.r+=cb*J/iB;
  // a slap on the hull: bow lifts, she heels away from the hit, then the swell springs settle it
  for(const [X,sg,m] of [[A,-1,mA],[Bb,1,mB]]){const dv=J/m,c=Math.cos(X.yaw),s=Math.sin(X.yaw),fw=(nx*c-nz*s)*sg,sw=(nx*s+nz*c)*sg;
   X.vp=(X.vp||0)+Math.min(1.6,dv*.22)*(.4+Math.abs(fw));X.vq=(X.vq||0)+Math.max(-1.6,Math.min(1.6,sw*dv*.3));X.ihit=dv}
  const dvA=J/mA,dvB=J/mB,big=Math.max(dvA,dvB);
  if(big>.6){seaSplash(px,pz,Math.min(40,2+big*4|0),Math.min(4,.8+big*.35));if(typeof SEA_FX!=='undefined'&&big>2)seaFx(SEA_FX.ring,px,.08,pz,0,0,0,2+big*.3,.6,4)}
  if(A.hitT>0&&Bb.hitT>0)continue;
  if(big>1.5){A.hitT=Bb.hitT=.5;if(typeof SFX!=='undefined'&&SFX.P)try{SFX.P.crash(px,pz,big*1.4)}catch(_){}
   if(SEA.boat===A||SEA.boat===Bb){if(MODE)DMG.shake=Math.max(DMG.shake,Math.min(.6,(SEA.boat===A?dvA:dvB)*.06));const o=SEA.boat===A?Bb:A;if(o.ai||o.mode)crime('vandal',o.x,o.z)}}
  for(const [X,dv] of [[A,dvA],[Bb,dvB]]){if(X.hp==null)X.hp=100;
   if(dv<1.5)X.hp-=dv*.6;   // a scrape
   else X.hp-=(dv*dv*2.2)*(X.ship?.15:X.navy?.4:1);
   if(!X.dead&&(X.hp<=0||dv>=7&&!X.ship&&!X.navy))s3Sink(X)}}
 for(const b of L){b.pvx=b.vx;b.pvz=b.vz;if(b.hitT>0)b.hitT-=dt;if(b.bumpT>0){b.bumpT-=dt;if(b.bumpT<=0)b.av=0}}}
function s3Sink(Bt){if(Bt.dead)return;Bt.dead=1;Bt.ai=false;Bt.thr=0;const i=BOAT.free.indexOf(Bt);if(i>=0)BOAT.free.splice(i,1);
 if(SEA.boat===Bt&&MODE&&MODE.B===Bt){seaBoatExit.call(MODE,true);player.position.set(Bt.x,0,Bt.z);SEA.sw=true;toast('Your boat is going down! Swim!',2.2)}
 else if(!Bt.ship&&!Bt.navy){try{seaDiver(Bt)}catch(e){}}
 S3.sink=S3.sink||[];S3.sink.push({Bt,t:0})}
function s3SinkStep(dt){if(!S3.sink)return;for(let i=S3.sink.length-1;i>=0;i--){const q=S3.sink[i],Bt=q.Bt;q.t+=dt;const k=Math.min(1,q.t/6);
  Bt.g.position.y=Bt.D.ry-k*k*(Bt.D.deck+3);Bt.g.rotation.set(k*.5,Bt.yaw,-k*.35);if(Math.random()<dt*8)seaFx(SEA_FX.ring,Bt.x+(Math.random()-.5)*Bt.D.hl,.08,Bt.z+(Math.random()-.5)*Bt.D.hl,0,0,0,1.5,.5,4);
  if(q.t<.2&&!q.deb){q.deb=1;seaSplash(Bt.x,Bt.z,20,2)}
  if(q.t>7){S3.sink.splice(i,1);const j=SB.boats.indexOf(Bt);if(j>=0)SB.boats.splice(j,1);scene.remove(Bt.g)}}}
function s3Step(dt){if(!S3.on){if(SB.on&&ISL.ready)s3Init();return}const t0=performance.now();
 for(const b of S3.cats){if(b.dead)continue;b.D.th=b.th0*s3WindF(b.yaw)}
 // a boat taken from its crew raises at least Heat 1 even with nobody about to see it
 for(const b of SB.boats)if(b.man&&b.wasAI&&!b.s3t){b.s3t=1;if(!b.ship&&CRIME.heat<1&&!(typeof TESTKIT!=='undefined'&&TESTKIT.on))setHeat(1);if(typeof SCORE!=='undefined'&&!b.ship){SCORE.cars++;SCORE.carV+=b.cat?18000:12000}}
 s3BoatFuel(dt);s3Swim(dt);s3Collide(dt);s3SinkStep(dt);s3CgStep(dt);s3NavyStep(dt);if(!(MODE&&MODE.name==='plane'))s3PlaneStepIdle(dt);s3PadStep(dt);S3.ms=S3.ms*.95+(performance.now()-t0)*.05}
