// Speedboats, parasails, paragliders and the cruise ship with its night lights.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0700 SB, sbHull, sbSpeedGeo, sbShipGeo, sbCanopyGeo, SB_RIDER, sbD, sbOffshore, sbLabel, sbNewBoat, …
// ---------- busier sea: speedboats, parasails, paragliders, the cruise ship and its tenders, Cagban jetty port ----------
// SB.boats: AI speedboats (free boats in BOAT.free with b.ai set, steered by sbPilot; seaSim runs them near the camera,
// sbFar moves them along when far). b.lab names the boat for the hint. Speedboats and the ship can be shot (dmgShot is
// wrapped) or blown up (DMG 'boom'); a sunk boat leaves BOAT.free. SB.tows: parasail canopies towed behind a boat (they
// cut loose and drift down if it goes). SB.ship: the cruise ship (a free boat too: swim alongside, or GET OUT next to it
// from another boat, to climb aboard). SB.jetty: Cagban pier, shed, ferries, passengers, porters, guards, waiting trikes.
var SB={on:false,boats:[],sinking:[],tows:[],gliders:[],ship:null,jetty:null,ms:0,tris:0,t:0};
function sbHull(L,W,y0,y1,bow){const h=L/2,s=new THREE.Shape();s.moveTo(-h,-W/2);s.lineTo(h-L*bow,-W/2);s.quadraticCurveTo(h-L*bow*.25,-W*.42,h,0);s.quadraticCurveTo(h-L*bow*.25,W*.42,h-L*bow,W/2);s.lineTo(-h,W/2);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false,curveSegments:4});g.rotateX(-Math.PI/2);g.translate(0,y0,0);return g}
function sbSpeedGeo(acc,deck,tender){const P=[[sbHull(6.2,1.5,-.45,0,.3),'#1b2a4a'],[sbHull(7,2.2,0,.55,.32),'#f4f4f0'],[sbHull(7.05,2.25,.28,.4,.32),acc],[sbHull(6.4,1.8,.55,.6,.3),deck],
  [B(.7,.75,.9),'#f4f4f0',[-.2,.95,0]],[B(.06,.45,1.15),'#8fd0ea',[.2,1.45,0],[0,0,-.5]],[B(.65,.3,1.7),acc,[-1.6,.75,0]],[B(.45,.95,.42),'#222428',[-3.62,.3,0]],[B(.62,.5,.52),'#2b2d33',[-3.62,.9,0]],[B(1.2,.25,1.6),'#e8e2d0',[1.6,.62,0]]];
 if(tender)P.push([B(3.4,.08,2),'#2f6fa8',[-.9,2.05,0]],[CY(.04,.04,1.4,5),'#ccc',[.7,1.35,.9]],[CY(.04,.04,1.4,5),'#ccc',[.7,1.35,-.9]],[CY(.04,.04,1.4,5),'#ccc',[-2.5,1.35,.9]],[CY(.04,.04,1.4,5),'#ccc',[-2.5,1.35,-.9]]);
 else P.push([CY(.06,.06,1.2,6),'#ccc',[-2.4,1.1,0]]);return kit(P)}
function sbShipGeo(){const P=[[sbHull(150,24,-6,2,.22),'#1d2b4f'],[sbHull(151,24.4,1.6,2.2,.22),'#c23a2c'],[sbHull(150,24,2,10,.22),'#f6f6f2']],W='#24324a';
 const deck=(x,y,l,w,h)=>{P.push([B(l,h,w),'#f6f6f2',[x,y+h/2,0]]);for(const sd of [-1,1])for(let r=0;r<Math.floor(h/1.6);r++)P.push([B(l*.96,.55,.06),W,[x,y+.8+r*1.6,sd*(w/2+.02)]])};
 for(const sd of [-1,1])for(let r=0;r<2;r++)P.push([B(128,.6,.06),W,[-6,4.2+r*2.6,sd*12.15]]);
 deck(-8,10,118,22,6.4);deck(-12,16.4,96,20,4.8);deck(-16,21.2,70,17,3.2);
 P.push([B(12,3.4,26),'#f6f6f2',[44,19.2,0]],[B(11.8,.9,26.1),W,[44,19.9,0]]);
 for(const sd of [-1,1])for(let i=0;i<12;i++)P.push([B(5,1.4,1.8),'#f28a1e',[-50+i*8.6,13.2,sd*12.2]]);
 P.push([B(9,9,7),'#f6f6f2',[-42,28.6,0]],[B(9.1,2.2,7.1),'#2f7fd1',[-42,31.5,0]],[B(9.2,.6,7.2),'#1b1d22',[-42,33.2,0]]);
 P.push([B(66,.12,15.6),'#c08d5a',[-16,24.46,0]],[B(14,.3,8),'#3fc4e0',[-10,24.6,0]],[B(15,.2,9),'#f6f6f2',[-10,24.5,0]],[CY(.25,.25,10,6),'#ddd',[38,29,0]],[B(.2,.2,4),'#ddd',[38,32,0]]);
 for(let i=0;i<9;i++)for(const sd of [-1,1])P.push([B(1.8,.35,.8),'#2f7fd1',[-40+i*3+(i>3?14:0),24.7,sd*6.2]]);
 P.push([B(11.6,.15,25.6),'#5a6170',[44,20.95,0]],[B(9.6,.3,7.6),'#c23a2c',[-42,33.6,0]],[B(30,.12,19),'#9fb0c0',[18,16.45,0]],[CY(4,4,.1,16),'#f2a51c',[58,10.1,0]],[CY(3.4,3.4,.12,16),'#9fb0c0',[58,10.12,0]]);return kit(P)}
function sbCanopyGeo(c1,c2){const g=new THREE.SphereGeometry(4.6,14,5,0,Math.PI*2,0,1.05).toNonIndexed();g.scale(1,.55,1);g.computeVertexNormals();
 const p=g.attributes.position,n=p.count,C=new Float32Array(n*3),a=new THREE.Color(c1),b=new THREE.Color(c2);
 for(let i=0;i<n;i+=3){const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,k=Math.floor((Math.atan2(z,x)+Math.PI)/(Math.PI*2)*14)%2?a:b;for(let j=0;j<3;j++)C.set([k.r,k.g,k.b],(i+j)*3)}
 g.setAttribute('color',new THREE.BufferAttribute(C,3));return g}
const SB_RIDER=kit([[B(.36,.55,.28),'#e8372c',[0,0,0]],[ICO(.15),'#c98b5e',[0,.45,0]],[B(.36,.12,.5),'#2f5fa8',[0,-.28,.2]],[B(.12,.12,.5),'#c98b5e',[.1,-.45,.4],[1.2,0,0]],[B(.12,.12,.5),'#c98b5e',[-.1,-.45,.4],[1.2,0,0]],[B(.6,.08,.08),'#ffd34d',[0,.3,0]]]);
function sbD(geo,o){const D=seaDim(geo,0);return Object.assign(D,o)}
function sbOffshore(x,z,minD,extra){let best=null,bd=1e9;for(let k=0;k<24;k++){const a=k/24*6.283,c=Math.cos(a),s=Math.sin(a);for(let r=15;r<2200;r+=15){const px=x+c*r,pz=z+s*r;if(seaDepth(px,pz)>=minD){if(r<bd){bd=r;best=[px,pz,c,s]}break}}}
 if(!best)return null;let [px,pz,c,s]=best;for(let e=0;e<extra;e+=10){if(seaDepth(px+c*10,pz+s*10)<minD)break;px+=c*10;pz+=s*10}return[px,pz,c,s]}
function sbLabel(n){return MAP.labels&&MAP.labels.find(l=>l.n===n)}
function sbNewBoat(geo,D,x,z,yaw,o){const g=new THREE.Group(),h=new THREE.Mesh(geo,kitMat);g.rotation.order='YZX';h.castShadow=true;g.add(h);g.position.set(x,D.ry,z);g.rotation.set(0,yaw,0);scene.add(g);
 const Bt=Object.assign({k:0,mi:0,D,g,x,z,yaw,vx:0,vz:0,r:0,u:0,thr:0,rud:0,y:0,vy:0,p:0,vp:0,q:0,vq:0,heel:0,th:Math.PI,G:0,trim:0,wk:0,idle:0,hintT:0,man:false,sb:1,hp:100,wp:0,route:null,cruise:.7,chk:0,av:0,lab:'speedboat'},o||{});
 BOAT.free.push(Bt);SB.boats.push(Bt);return Bt}
// steer for the next waypoint; look ahead for shallows, moored boats, swimmers and the player in the water
function sbSwimNear(x,z,r){const Q=ISL.swimQ;if(Q)for(const q of Q){const a=q[0],b=q[1];if(Math.abs(a[0]-x)>r+12||Math.abs(a[2]-z)>r+12)continue;const dx=b[0]-a[0],dz=b[2]-a[2],Ln=Math.max(Math.hypot(dx,dz),.001),u=PEOPLE_T.value*q[2][1]/(2*Ln)+q[2][0],k=(u-Math.floor(u))*2,f=k<1?k:2-k;
  if(Math.hypot(a[0]+dx*f-x,a[2]+dz*f-z)<r)return true}const p=player.position;return SEA.sw&&!MODE&&Math.hypot(p.x-x,p.z-z)<r}
function sbPilot(Bt,dt){if(Bt.stunT>0){Bt.stunT-=dt;Bt.thr=0;return}if(!Bt.route||!Bt.route.length)return;let w=Bt.route[Bt.wp%Bt.route.length];if(typeof w==='function')w=w(Bt);if(!w){Bt.thr=0;return}
 const dx=w[0]-Bt.x,dz=w[1]-Bt.z,d=Math.hypot(dx,dz),c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw);
 if(d<(Bt.arrive||30)){if(Bt.onArrive&&Bt.onArrive(Bt,Bt.wp,dt))return;Bt.wp=(Bt.wp+1)%Bt.route.length;return}
 if((Bt.chk-=dt)<=0){Bt.chk=.3;Bt.av=0;const L=Bt.D.hl+Math.min(40,8+Math.abs(Bt.u)*2.2);
  for(const sd of [0,-1,1]){const a=Bt.yaw+sd*.45,px=Bt.x+Math.cos(a)*L,pz=Bt.z-Math.sin(a)*L;
   let bad=seaDepth(px,pz)<(Bt.D.dr+1.2)&&Math.hypot(w[0]-px,w[1]-pz)>40;if(!bad&&Bt.D.hl<10)bad=sbSwimNear(px,pz,9);
   if(!bad)for(const b of life.boats)if(!b.taken&&Math.abs(b.x-px)<12&&Math.abs(b.z-pz)<12){bad=true;break}
   if(bad)Bt.av+=sd===0?(seaDepth(Bt.x+Math.cos(Bt.yaw+.6)*L,Bt.z-Math.sin(Bt.yaw+.6)*L)>seaDepth(Bt.x+Math.cos(Bt.yaw-.6)*L,Bt.z-Math.sin(Bt.yaw-.6)*L)?1.2:-1.2):-sd*.8}}
 const want=Math.atan2(-dz,dx)+Bt.av,e=wrapA(want-Bt.yaw),slow=d<(Bt.slowR||60)?Math.max(.25,d/(Bt.slowR||60)):1;
 Bt.rud+=(Math.max(-1,Math.min(1,-e*2.2))-Bt.rud)*Math.min(1,dt*3);Bt.thr=(Bt.flee>0?1:Bt.cruise)*slow*(Math.abs(e)>1.2?.35:1)*(Bt.av?.6:1)*(Bt.bumpT>0?-.35:1)}
function sbFar(Bt,dt){// far from the camera: glide along the route without the physics
 if(!Bt.route)return;let w=Bt.route[Bt.wp%Bt.route.length];if(typeof w==='function')w=w(Bt);if(!w)return;const dx=w[0]-Bt.x,dz=w[1]-Bt.z,d=Math.hypot(dx,dz);
 if(d<(Bt.arrive||30)){if(!(Bt.onArrive&&Bt.onArrive(Bt,Bt.wp,dt)))Bt.wp=(Bt.wp+1)%Bt.route.length;return}
 const sp=(Bt.vmax||14)*Bt.cruise*(Bt.thr>0||Bt.cruise?1:0);Bt.yaw+=wrapA(Math.atan2(-dz,dx)-Bt.yaw)*Math.min(1,dt*.8);Bt.vx=Math.cos(Bt.yaw)*sp;Bt.vz=-Math.sin(Bt.yaw)*sp;Bt.u=sp;
 Bt.x+=Bt.vx*dt;Bt.z+=Bt.vz*dt;Bt.g.position.set(Bt.x,Bt.D.ry,Bt.z);Bt.g.rotation.set(0,Bt.yaw,0)}
// ---- damage: shots and blasts; a dead boat burns, blows up and sinks
function sbRay(Bt,px,pz,hx,hz,best){const D=Bt.D,c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw),dx=px-Bt.x,dz=pz-Bt.z,a0=dx*c-dz*s-D.cx,b0=dx*s+dz*c,ha=hx*c-hz*s,hb=hx*s+hz*c;
 let t0=0,t1=best;for(const [p,h,m] of [[a0,ha,D.hl],[b0,hb,D.hw+.3]]){if(Math.abs(h)<1e-6){if(Math.abs(p)>m)return -1;continue}let u=(-m-p)/h,v=(m-p)/h;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return -1}return t0}
function sbHurt(Bt,d){if(Bt.dead)return;Bt.hp-=d;if(Bt.ai){Bt.flee=6}if(Bt.hp<=0)sbKill(Bt)}
function sbKill(Bt){Bt.dead=1;Bt.ai=false;Bt.thr=0;const i=BOAT.free.indexOf(Bt);if(SEA.boat===Bt&&MODE&&MODE.exit){MODE.exit(false)}if(i>=0)BOAT.free.splice(i,1);
 const big=Bt===SB.ship;for(let k=0;k<(big?6:1);k++){const a=(Math.random()-.5)*Bt.D.hl*1.6;setTimeout(()=>dmgBoom(Bt.x+Math.cos(Bt.yaw)*a,Bt.z-Math.sin(Bt.yaw)*a,null),k*450)}
 crime('explosion',Bt.x,Bt.z);if(typeof DMG!=='undefined'&&DMG.emit)DMG.emit('wreck',{x:Bt.x,z:Bt.z,sb:1,mode:'sea'});if(big&&typeof SCORE!=='undefined'&&SCORE.carV!=null)SCORE.carV+=250000;
 for(const T of SB.tows)if(T.boat===Bt&&T.st==='tow')T.st='drift';SB.sinking.push({Bt,t:0,big});if(big)toast('The cruise ship is going down!',2.5)}
function sbOnBoom(x,z){for(const Bt of SB.boats){if(Bt.dead)continue;const c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw),dx=x-Bt.x,dz=z-Bt.z,a=Math.max(-Bt.D.hl,Math.min(Bt.D.hl,dx*c-dz*s)),d=Math.hypot(dx-c*a,dz+s*a)-Bt.D.hw;
 if(d<9)sbHurt(Bt,(Bt===SB.ship?160:260)*(1-Math.max(0,d)/9))}}
// ---- the cruise ship: shows up offshore every few minutes, anchors, sends tenders in, then sails
function sbShipRoute(S){const A=S.anchor,F=S.far;return [F,A,F]}
function sbShipStep(dt){const S=SB.shipCfg,Bt=SB.ship;if(!S)return;S.t+=dt;
 if(!Bt){if(S.t>S.next){const yaw=Math.atan2(-(S.anchor[1]-S.far[1]),S.anchor[0]-S.far[0]);const b=sbNewBoat(SB.shipGeo,SB.shipD,S.far[0],S.far[1],yaw,{lab:'cruise ship',cruise:.85,vmax:7.5,arrive:60,slowR:300,ai:true,hp:900,ship:1});
   b.route=[S.anchor,S.far];b.onArrive=(B,i)=>{if(i===0){if(!B.anchT){B.anchT=S.stay;B.thr=0;sbHorn(B)}return true}if(i===1){sbRemove(B);SB.ship=null;S.next=S.t+S.gap;return true}return false};SB.ship=b;S.arrivals++}return}
 if(Bt.dead)return;
 if(Bt.anchT>0&&Bt.ai){Bt.thr=0;Bt.rud=0;Bt.anchT-=dt;Bt.vx*=1-Math.min(1,dt*.3);Bt.vz*=1-Math.min(1,dt*.3);if(Bt.anchT<=0){Bt.anchT=-1;Bt.wp=1;sbHorn(Bt)}}
 // big stern wash
 if(Math.abs(Bt.u)>1)WAKE.boat(Bt,Bt.x,Bt.z,Bt.yaw,Bt.u,Bt.D,0);if(Math.abs(Bt.u)>1&&(S.wk-=dt)<0){S.wk=.18;const c=Math.cos(Bt.yaw),s=Math.sin(Bt.yaw),a=Bt.D.cx-Bt.D.hl;for(let k=-1;k<=1;k++){const j=k*7+(Math.random()-.5)*3;seaFx(SEA_FX.disc,Bt.x+c*a+s*j,.07,Bt.z-s*a+c*j,s*j*.15,0,c*j*.15,2+Math.random(),1.4,7)}}}
function sbHorn(Bt){if(typeof SFX!=='undefined'&&SFX.P&&SFX.P.horn&&Math.hypot(Bt.x-focus.x,Bt.z-focus.z)<900)try{SFX.P.horn()}catch(e){}}
function sbRemove(Bt){const i=BOAT.free.indexOf(Bt);if(i>=0)BOAT.free.splice(i,1);const j=SB.boats.indexOf(Bt);if(j>=0)SB.boats.splice(j,1);scene.remove(Bt.g)}
// boarding the ship from another boat: GET OUT right beside its hull climbs aboard
function sbBoardFrom(B0){const S=SB.ship;if(!S||S.dead||S===B0)return false;const c=Math.cos(S.yaw),s=Math.sin(S.yaw),dx=B0.x-S.x,dz=B0.z-S.z,a=Math.max(-S.D.hl,Math.min(S.D.hl,dx*c-dz*s)),d=Math.hypot(dx-c*a,dz+s*a)-S.D.hw;
 if(d>B0.D.hw+6)return false;seaBoatExit.call(MODE,true);seaTake(S,'f');return true}
// ---- parasails: a canopy and rider on a long line behind a boat; height follows the boat's speed
function sbTow(boat,c1,c2,H){const cm=new THREE.Mesh(sbCanopyGeo(c1,c2),kitMat),rd=new THREE.Mesh(SB_RIDER,kitMat),lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(30),3));
 const ln=new THREE.LineSegments(lg,SB.lineMat);ln.frustumCulled=false;cm.castShadow=rd.castShadow=true;scene.add(cm,rd,ln);
 const T={boat,cm,rd,ln,H,st:'tow',x:boat.x,y:2,z:boat.z,vx:0,vy:0,vz:0,t:0};SB.tows.push(T);return T}
function sbTowStep(T,dt){const B=T.boat,W=BOAT.W;T.t+=dt;let hx,hy,hz;
 if(T.st==='tow'){const c=Math.cos(B.yaw),s=Math.sin(B.yaw),sx=B.x+c*(B.D.cx-B.D.hl+1),sz=B.z-s*(B.D.cx-B.D.hl+1),sp=Math.abs(B.u),k=Math.max(0,Math.min(1,(sp-3.5)/5)),H=T.H*k,hor=4+H*1.2;
  hx=sx-c*hor+W.x*H*.15;hz=sz+s*hor+W.z*H*.15;hy=Math.max(1.4,H+(k<.05?.6:0));const f=Math.min(1,dt*(k>T.k0?.7:1.1));T.k0=k;T.x+=(hx-T.x)*f;T.y+=(hy-T.y)*f;T.z+=(hz-T.z)*f;T.sx=sx;T.sz=sz}
 else if(T.st==='drift'){T.vy+=(-1.6-T.vy)*Math.min(1,dt);T.x+=W.x*W.s*.25*dt;T.z+=W.z*W.s*.25*dt;T.y+=T.vy*dt;if(T.y<.4){T.st='down';T.t=0;seaSplash(T.x,T.z,16,2)}}
 else{T.y=.2;if(T.t>30){scene.remove(T.cm,T.rd,T.ln);SB.tows.splice(SB.tows.indexOf(T),1);return}}
 const fl=T.st==='down';T.rd.position.set(T.x,T.y,T.z);T.rd.rotation.y=B.yaw+Math.PI/2;
 T.cm.position.set(T.x,T.y+(fl?0:6.2),T.z);T.cm.rotation.set(fl?0:-.25,B.yaw-Math.PI/2,0);T.cm.scale.set(1,fl?.15:1,1);
 const a=T.ln.geometry.attributes.position.array,ry=T.y+.35,rim=[[3.6,-1.2],[-3.6,-1.2],[2.6,2.4],[-2.6,2.4]],c=Math.cos(B.yaw),s=Math.sin(B.yaw);let o=0;
 for(const [u,v] of rim){a[o++]=T.x;a[o++]=ry;a[o++]=T.z;a[o++]=T.x+s*u-c*v*.3;a[o++]=T.y+(fl?.2:6.2+.4);a[o++]=T.z+c*u+s*v*.3}
 if(T.st==='tow'){a[o++]=T.x;a[o++]=T.y;a[o++]=T.z;a[o++]=T.sx;a[o++]=.9;a[o++]=T.sz}else for(let k=0;k<6;k++)a[o++]=a[k%3];
 T.ln.geometry.attributes.position.needsUpdate=true}
// ---- free paragliders soaring over Mount Luho
function sbGliderStep(G,dt){G.a+=dt*G.w;const r=G.r+Math.sin(G.a*.37)*40,x=G.cx+Math.cos(G.a)*r,z=G.cz+Math.sin(G.a)*r,y=G.base+G.h+Math.sin(G.a*.6)*18,yaw=Math.atan2(-Math.cos(G.a)*Math.sign(G.w),-Math.sin(G.a)*Math.sign(G.w)*-1);
 const dx=x-G.x,dz=z-G.z;G.x=x;G.z=z;const hd=Math.atan2(dx,dz);G.cm.position.set(x,y+6,z);G.cm.rotation.set(0,hd,Math.sign(G.w)*-.25);G.rd.position.set(x,y,z);G.rd.rotation.y=hd}
//@@ 0720 sbInit
// ---- set up once the island and its map are built
function sbInit(D){if(SB.on)return;SB.on=true;SB.lineMat=new THREE.LineBasicMaterial({color:'#3a3640',transparent:true,opacity:.1,depthWrite:false});/* tow and glider lines: barely there */ISL.D=ISL.D||D;
 const t0=performance.now(),G=[sbSpeedGeo('#e8372c','#d9cdb5'),sbSpeedGeo('#2fa3c8','#e8e2d0'),sbSpeedGeo('#f2a51c','#d9cdb5')],GT=sbSpeedGeo('#2f6fa8','#e8e2d0',true);
 const SD=sbD(G[0],{hw:1.05,out:1.15,rr:1.5,deck:.6,ry:-.05,bot:-.4,helm:-1.4,dr:.4,cf:.057,cr:.05,lf:.05,ls:1.8,kr:.08,th:3.2,pl:1}),TD=Object.assign({},SD,{th:1.6,cf:.135,kr:.07});SD.q=Math.max(0,SD.hl-SD.rr);TD.q=SD.q;
 SB.shipGeo=sbShipGeo();SB.shipD=sbD(SB.shipGeo,{hw:12,out:12,rr:12,deck:23.6,ry:-.5,bot:-6,helm:44,dr:5.5,cf:.016,cr:.03,lf:.05,ls:3,kr:.006,th:.35,tv:.25});SB.shipD.q=SB.shipD.hl-SB.shipD.rr;SB.shipD.I=SB.shipD.hl*SB.shipD.hl/3;
 const S1=sbLabel('Station 1'),S2=sbLabel('Station 2'),S3=sbLabel('Station 3');
 if(S1&&S2&&S3){const o1=sbOffshore(S1.x,S1.z,6,220),o2=sbOffshore(S2.x,S2.z,6,260),o3=sbOffshore(S3.x,S3.z,6,220),i1=sbOffshore(S1.x,S1.z,6,90),i3=sbOffshore(S3.x,S3.z,6,90);
  // round the island: points a little way off the coast all the way round
  const C=MAP.labels.reduce((a,l)=>[a[0]+l.x/MAP.labels.length,a[1]+l.z/MAP.labels.length],[0,0]),ring=[];
  for(let k=0;k<28;k++){const a=k/28*6.283,c=Math.cos(a),s=Math.sin(a);let last=0;for(let r=0;r<6000;r+=25)if(islandElev(C[0]+c*r,C[1]+s*r)>0)last=r;let r=last+170;while(r<last+600&&seaDepth(C[0]+c*r,C[1]+s*r)<5)r+=40;
   const x=C[0]+c*r,z=C[1]+s*r;if(Math.abs(x)<ISL.SX/2-200&&Math.abs(z)<ISL.SY/2-200)ring.push([x,z])}
  const wb=[o1,o2,o3,o2].filter(Boolean).map(p=>[p[0],p[1]]),wbIn=[i1,o2,i3].filter(Boolean).map(p=>[p[0],p[1]]);
  for(let k=0;k<4;k++){const r=k<2?wbIn:ring,st=r[(k*3)%r.length];if(!st)continue;const b=sbNewBoat(G[k%3],SD,st[0]+20,st[1],Math.random()*6,{ai:true,cruise:k<2?.6:.8,vmax:k<2?14:17,route:k<2?wbIn:(k%2?ring.slice().reverse():ring),wp:(k*5)%r.length});b.lab='speedboat'}
  // parasail tows run up and down well off White Beach, and stop near the shore at Station 2 to swap riders
  const pick=sbOffshore(S2.x,S2.z,2.2,25);const tc=[['#e8372c','#ffd34d'],['#2fa3c8','#f4f4f0'],['#3aa655','#f2a51c']];
  for(let k=0;k<3;k++){const st=wb[k%wb.length];if(!st)continue;const b=sbNewBoat(G[(k+1)%3],SD,st[0],st[1]+k*30,Math.random()*6,{ai:true,cruise:.55,vmax:12,route:wb.concat(pick?[[pick[0],pick[1]]]:[]),wp:k,lab:'parasail boat'});
   b.onArrive=(B,i,dt)=>{if(pick&&i===B.route.length-1){if(!B.waitT)B.waitT=18;B.thr=0;B.waitT-=dt;if(B.waitT<=0){B.waitT=0;B.wp=0}return true}return false};sbTow(b,tc[k][0],tc[k][1],38+k*10)}
  // two moored at the shore you can wade out to
  for(const [L,o] of [[S1,0],[S2,45]]){const p=sbOffshore(L.x,L.z,1.4,0);if(!p)continue;const x=p[0]+p[3]*o,z=p[1]-p[2]*o,yaw=Math.atan2(-p[3],p[2]);sbNewBoat(G[o?2:0],SD,x,z,yaw,{lab:'speedboat'})}
  // the cruise ship: anchors ~2 km out off Station 2, every few minutes
  const an=sbOffshore(S2.x,S2.z,16,250),far=an&&[an[0]+an[2]*1000,an[1]+an[3]*1000];
  if(an){SB.shipCfg={anchor:[an[0],an[1]],far:[Math.max(-ISL.SX/2+300,Math.min(ISL.SX/2-300,far[0])),Math.max(-ISL.SY/2+300,Math.min(ISL.SY/2-300,far[1]))],t:0,next:45,stay:240,gap:200,wk:0,arrivals:0};
   const shore=sbOffshore(S2.x,S2.z,1.8,10);
   // tenders shuttle between the ship and the beach while it's at anchor
   for(let k=0;k<2;k++)if(shore){const b=sbNewBoat(GT,TD,shore[0]+k*12,shore[1],0,{ai:true,cruise:.75,vmax:9,arrive:14,lab:'tender',tender:1});b.route=[B=>SB.ship&&SB.ship.anchT>0?[SB.ship.x+Math.sin(SB.ship.yaw)*15,SB.ship.z+Math.cos(SB.ship.yaw)*15]:null,[shore[0]+k*12,shore[1]]];
    b.onArrive=(B,i,dt)=>{if(!B.hold)B.hold=12+k*8;B.thr=0;B.hold-=dt;if(B.hold>0)return true;B.hold=0;return false}}}}
 // paragliders over Mount Luho
 const lu=sbLabel('Mt Luho');if(lu)for(let k=0;k<2;k++){const cm=new THREE.Mesh(sbCanopyGeo(k?'#6d4a8a':'#f2a51c','#f4f4f0'),kitMat);cm.scale.set(1.9,.45,.65);const rd=new THREE.Mesh(SB_RIDER,kitMat);cm.castShadow=rd.castShadow=true;scene.add(cm,rd);
  SB.gliders.push({cm,rd,cx:lu.x+(k?60:-40),cz:lu.z+(k?-30:50),r:110+k*50,w:(k?-1:1)*.09,a:k*2,base:Math.max(0,heightAt(lu.x,lu.z)),h:70+k*25,x:0,z:0})}
 // Cagban jetty port
 try{SB.jetty=sbJettyBuild()}catch(e){console.warn('jetty',e)}try{STORY.world()}catch(e){console.warn('story world',e)}
 try{lmInit()}catch(e){console.warn('landmarks',e)}
 // gunfire and blasts reach the boats
 const shot0=dmgShot;dmgShot=function(px,pz,hx,hz,maxD){const r=shot0(px,pz,hx,hz,maxD);let lim=r?Math.hypot(r[0]-px,r[1]-pz):maxD,hit=null;
  for(const Bt of SB.boats){if(Bt.dead||Bt===SEA.boat)continue;if(Math.abs(Bt.x-px)>lim+Bt.D.hl+5||Math.abs(Bt.z-pz)>lim+Bt.D.hl+5)continue;const s=sbRay(Bt,px,pz,hx,hz,lim);if(s>=0&&s<lim){lim=s;hit=Bt}}
  if(!hit)return r;const x=px+hx*lim,z=pz+hz*lim;dmgSpark(x,1.2,z,7);sbHurt(hit,8+Math.random()*5);DMG.hitP[0]=x;DMG.hitP[1]=z;return DMG.hitP};
 SB.shoot=dmgShot;DMG.on('boom',(x,z)=>sbOnBoom(x,z));
 let tri=0;for(const g of [G[0],SB.shipGeo,SB_RIDER,sbCanopyGeo('#fff','#000')])tri+=g.attributes.position.count/3;SB.tris=tri;SB.initMs=performance.now()-t0}
//@@ 0740 sbStep
function sbStep(dt){if(!SB.on)return;lmStep(dt);const t0=performance.now();SB.t+=dt;
 // on the cruise ship the camera pulls well back (the Auto camera sizes itself by chase.zoom); put it back after
 const onShip=MODE&&SB.ship&&MODE.B===SB.ship;if(onShip&&SB.zoom0==null){SB.zoom0=chase.zoom;chase.zoom*=3.5}else if(!onShip&&SB.zoom0!=null){chase.zoom=SB.zoom0;SB.zoom0=null}
 for(const Bt of SB.boats){if(Bt.dead)continue;
  if(Bt.man&&(Bt.ai||Bt.wasAI==null)){if(Bt.ai){if(!Bt.ship)seaDiver(Bt);crime('carjack',Bt.x,Bt.z)}Bt.ai=false;Bt.wasAI=1;if(Bt.ship&&MODE&&MODE.B===Bt){MODE.camD=70;MODE.camH=28;toast('You took the cruise ship! Heavy and slow to turn',2.5)}}
  if(Bt.dg)dgStep(Bt,dt);if(Bt.b2)b2Step(Bt,dt);
  if(Bt.man)continue;if(Bt.flee>0)Bt.flee-=dt;
  const far=Math.abs(Bt.x-focus.x)>400||Math.abs(Bt.z-focus.z)>400;if(Bt.ai){if(far)sbFar(Bt,dt);else sbPilot(Bt,dt)}
  Bt.g.visible=Bt.ship||Math.abs(Bt.x-focus.x)<900&&Math.abs(Bt.z-focus.z)<900;
  if(Bt.hp<50&&Math.random()<dt*6)dmgSmoke(Bt.x-Math.cos(Bt.yaw)*Bt.D.hl*.8,1.5,Bt.z+Math.sin(Bt.yaw)*Bt.D.hl*.8,true,1.2);if(Bt.hp<25&&Math.random()<dt*8)dmgFire(Bt.x,1,Bt.z,1.2)}
 for(let i=SB.sinking.length-1;i>=0;i--){const S=SB.sinking[i],Bt=S.Bt;S.t+=dt;Bt.g.position.y=Bt.D.ry-S.t*(S.big?.6:.35);Bt.g.rotation.z=-S.t*.06;if(S.t<4&&Math.random()<dt*10)dmgFire(Bt.x,.8,Bt.z,S.big?4:1.4);
  if(Math.random()<dt*3)dmgSmoke(Bt.x,2,Bt.z,true,S.big?5:1.6);if(S.t>(S.big?30:10)){SB.sinking.splice(i,1);const j=SB.boats.indexOf(Bt);if(j>=0)SB.boats.splice(j,1);scene.remove(Bt.g)}}
 for(const T of SB.tows.slice())sbTowStep(T,dt);for(const G of SB.gliders)sbGliderStep(G,dt);
 sbShipStep(dt);sbJettyStep(dt);if(typeof s3Step==='function')try{s3Step(dt)}catch(e){if(!S3.err){S3.err=1;console.warn('sea3',e)}}SB.ms=SB.ms*.95+(performance.now()-t0)*.05}
//@@ 1170 notes on CRUISELIGHTS
/* CRUISELIGHTS: at night the cruise ship is a lit landmark out at sea off Station 2.
   - If the real ship (SB.ship) is out and visible, its lights are hung on it (no duplicate); stealing/boarding it works as always.
   - Otherwise (night switches the boats off) a non-interactive stand-in rides at its anchor: dark hull and decks, rows of warm
     windows, deck string lights, red/green navigation lights and white masthead lights, a gentle twinkle, a faint glow on the water.
   - Never clipped or fogged out: everything is fog-free and, past 640 m, the stand-in is drawn 640 m away along the true bearing,
     scaled down so it keeps its size on screen. Hidden by day. One mesh, one Points cloud, one glow quad. */
//@@ 1260 CRUISELIGHTS, clMerge

var CRUISELIGHTS={grp:null,lit:null,glow:null,on:false,tw:0,
 build(){const T=THREE,G=new T.Group();
  /* hull and decks (model coords as the real ship: bow +x, length -75..76, beam +-13, keel -6, funnel top 34) */
  const box=(w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return g};
  const parts=[box(146,14,24,-2,1,0),box(20,10,16,72,0,0),box(104,6,20,-4,11,0),box(96,6,19,-6,17,0),box(84,5,18,-8,22.5,0),box(44,4,14,8,27,0),box(9,9,7,-40,29.5,0)];
  const merged=clMerge(parts);const hull=new T.Mesh(merged,new T.MeshBasicMaterial({color:0x1b2232,fog:false}));G.add(hull);
  /* lights */
  const P=[],C=[];const add=(x,y,z,r,g,b)=>{P.push(x,y,z);C.push(r,g,b)};
  const warm=()=>{const k=Math.random();return k<.12?[.35,.32,.25]:k<.25?[.75,.85,1]:[1,.86,.5]};
  for(const side of [1,-1]){
   for(const [y,x0,x1,zz] of [[3,-70,66,12.2],[6,-70,66,12.2],[11,-54,46,10.2],[13.4,-54,46,10.2],[17,-52,40,9.7],[19.4,-52,40,9.7],[22.5,-50,32,9.2],[27,-12,28,7.2]])
    for(let x=x0;x<=x1;x+=1.7){const c=warm();add(x,y,zz*side,c[0],c[1],c[2])}}
  const pal=[[1,.3,.3],[1,.85,.3],[.4,.8,1],[.5,1,.5],[1,.5,1]];let n=0;
  const line=(a,b,k)=>{for(let i=0;i<=k;i++){const t=i/k,c=pal[n++%pal.length];add(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,c[0],c[1],c[2])}};
  line([84,10,0],[22,44,0],40);line([22,44,0],[-74,26,0],56);
  for(let x=-70;x<=80;x+=2.2){const c=pal[n++%pal.length];add(x,8.5,12.3,c[0],c[1],c[2]);add(x,8.5,-12.3,c[0],c[1],c[2])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));
  const lit=new T.Points(g,new T.PointsMaterial({size:3,sizeAttenuation:false,vertexColors:true,fog:false,transparent:true,depthWrite:false}));lit.frustumCulled=false;
  this.base=Float32Array.from(C);
  /* navigation lights: bigger dots */
  const N=new T.BufferGeometry();N.setAttribute('position',new T.Float32BufferAttribute([30,44,0, -70,20,0, 50,24,13.2, 50,24,-13.2, -40,35,0],3));
  N.setAttribute('color',new T.Float32BufferAttribute([1,1,1, 1,1,1, .2,1,.3, 1,.15,.15, 1,.2,.2],3));
  const nav=new T.Points(N,new T.PointsMaterial({size:6,sizeAttenuation:false,vertexColors:true,fog:false,transparent:true,depthWrite:false}));nav.frustumCulled=false;
  const L=new T.Group();L.add(lit,nav);this.lit=L;this.pts=lit;
  /* a faint warm glow on the water below and to the side */
  const qg=new T.PlaneGeometry(180,60);qg.rotateX(-Math.PI/2);const q=new T.Mesh(qg,new T.MeshBasicMaterial({color:0xffb050,transparent:true,opacity:.09,blending:T.AdditiveBlending,depthWrite:false,fog:false}));q.position.y=.3;this.glow=q;
  G.add(q);this.grp=G;this.hull=hull;G.visible=false;scene.add(G);L.visible=false;scene.add(L)},
 step(dt){if(typeof NIGHT==='undefined'||typeof SB==='undefined'||!SB.shipCfg||typeof pcam==='undefined')return;
  const want=NIGHT.on&&where==='island';if(!want){if(this.grp){this.grp.visible=false;this.lit.visible=false}return}
  if(!this.grp)this.build();const cfg=SB.shipCfg,G=this.grp,L=this.lit;
  const rs=SB.ship&&!SB.ship.dead&&SB.ship.g&&SB.ship.g.visible?SB.ship:null,rd=rs?Math.hypot(rs.x-pcam.position.x,rs.z-pcam.position.z):1e9,real=rd<600?rs:null;   /* the real ship far off would be clipped: the stand-in takes its place there */
  if(real){G.visible=false;if(L.parent!==real.g)real.g.add(L);L.position.set(0,0,0);L.rotation.set(0,0,0);L.scale.setScalar(1);L.visible=true}
  else{if(L.parent!==scene)scene.add(L);
   const ax=rs?rs.x:cfg.anchor[0],az=rs?rs.z:cfg.anchor[1],yaw=rs?rs.g.rotation.y:Math.atan2(-(cfg.anchor[1]-cfg.far[1]),cfg.anchor[0]-cfg.far[0]);
   const cx=pcam.position.x,cz=pcam.position.z,dx=ax-cx,dz=az-cz,d=Math.hypot(dx,dz),R=640,k=d>R?Math.max(.5,R/d):1;
   const f=d>R?R/d:1,px=cx+dx*f,pz=cz+dz*f,py=0;   /* sits on the visible sea; at least half size so it reads as a ship */
   for(const o of [G,L]){o.position.set(px,py,pz);o.rotation.set(0,yaw,0);o.scale.setScalar(k);o.visible=true}}
  /* twinkle: a few windows flicker */
  this.tw-=dt;if(this.tw<=0){this.tw=.12;const a=this.pts.geometry.attributes.color,B=this.base;for(let i=0;i<10;i++){const j=(Math.random()*(B.length/3)|0)*3,f=.45+Math.random()*.7;a.array[j]=B[j]*f;a.array[j+1]=B[j+1]*f;a.array[j+2]=B[j+2]*f}a.needsUpdate=true}}};
function clMerge(list){let n=0;for(const g of list)n+=g.attributes.position.count;const P=new Float32Array(n*3),I=[];let o=0;
 for(const g of list){const q=g.index?g:g;P.set(g.attributes.position.array,o*3);for(const v of g.index.array)I.push(v+o);o+=g.attributes.position.count}
 const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(P,3));m.setIndex(I);return m}
{let last=performance.now();const tick=()=>{const t=performance.now(),dt=Math.min(.1,(t-last)/1000);last=t;try{CRUISELIGHTS.step(dt)}catch(e){}requestAnimationFrame(tick)};requestAnimationFrame(tick)}
