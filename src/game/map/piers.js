// Cagban jetty and the people on it, and the floating pier at Station 1.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0710 sbPerson, sbSignBox, sbBoxT, sbBoxL, sbBoxes, sbWalk, sbDeckY, sbPose, sbJettyBuild, sbOnPier, …
// ---- Cagban jetty port
function sbPerson(look,bag){const M=personModel(look);if(bag){const m=new THREE.Mesh(B(.32,.42,.16),toon({color:bag}));m.position.set(0,-.72,0);M.arms[1].add(m)}const R=rigModel(M.g);R.mesh.castShadow=true;scene.add(R.mesh);return {M,R,x:0,z:0,y:0,ph:Math.random()*6,path:null,i:0,sp:1.2+Math.random()*.3,st:'hide',vis:true}}
/* 2.17 (Kareem): the jetty crowd walks round the BORACAY letters (8.2 m either side of the middle, 1.3 m deep) instead of through them */
function sbSignBox(){const S=typeof STORY!=='undefined'&&STORY.sign;if(!S||S.yaw==null)return null;return {cx:S.x,cz:S.z,ax:Math.cos(S.yaw),az:-Math.sin(S.yaw),U:8.6,V:1.6}}
/* 2.17 (Kareem): ...and round vehicles: the tricycles waiting at the terminal, yours included. Refreshed twice a second */
let sbBoxT=-9,sbBoxL=[];function sbBoxes(){if(t-sbBoxT<.5)return sbBoxL;sbBoxT=t;const J=SB.jetty,L=[],K=sbSignBox();if(K)L.push(K);
 if(J&&typeof VEH!=='undefined')for(const v of VEH){if(!v||Math.abs(v.x-J.land[0])>90||Math.abs(v.z-J.land[1])>90)continue;const T=VT[v.ti];if(!T)continue;
  L.push({cx:v.x,cz:v.z,ax:Math.cos(v.yaw),az:-Math.sin(v.yaw),U:T.len/2+.45,V:T.wid/2+.45,veh:1})}
/* your own car only while it is parked or crawling: moving, it can hit them (2.18) */
 if(car.driving&&car.P&&J&&Math.hypot(car.vx,car.vz)<1.5&&Math.abs(car.x-J.land[0])<90&&Math.abs(car.z-J.land[1])<90)L.push({cx:car.x,cz:car.z,ax:Math.cos(car.yaw),az:-Math.sin(car.yaw),U:car.P.len/2+.45,V:car.P.wid/2+.45,veh:1});
 return sbBoxL=L}
function sbWalk(P,dt){if(!P.path||P.i>=P.path.length)return true;const w=P.path[P.i],K=sbSignBox();
 if(K&&!w.sk){w.sk=1;const x=w[0]-K.cx,z=w[1]-K.cz,u=x*K.ax+z*K.az,v=-x*K.az+z*K.ax;if(Math.abs(u)<K.U&&Math.abs(v)<K.V){const nv=(v<0?-1:1)*(K.V+.4);w[0]=K.cx+u*K.ax-nv*K.az;w[1]=K.cz+u*K.az+nv*K.ax}}   /* a waypoint inside the letters is moved out in front or behind */
 let dx=w[0]-P.x,dz=w[1]-P.z,d=Math.hypot(dx,dz);if(d<(P.i<P.path.length-1?.7:.3)){P.i++;P.sB=1e9;P.sT=P.sN=0;return P.i>=P.path.length}
 /* 2.34 (bugs #44, #47): nobody gets jammed against a tricycle. Not a step closer in 2 s: go round the other way, first a few steps
    off to one side; jammed three times over (somebody parked on the spot they wanted): never mind that spot */
 if(P.lane==null){P.lane=Math.random();P.sB=1e9;P.sT=P.sN=0}
 if(d<P.sB-.4){P.sB=d;P.sT=0}else if((P.sT+=dt)>2){P.sT=0;P.sB=d;P.flip=!P.flip;P.lane=Math.random();if(++P.sN>=3){P.i++;P.sB=1e9;P.sN=0;return P.i>=P.path.length}const a=Math.atan2(dx,dz)+(P.flip?1:-1)*(1.3+Math.random());P.esc=1.2;P.ex=Math.sin(a);P.ez=Math.cos(a)}
 if(P.esc>0){P.esc-=dt;dx=P.ex*3;dz=P.ez*3;d=3}
 for(const B of sbBoxes()){if(Math.abs(P.x-B.cx)>B.U+B.V+3||Math.abs(P.z-B.cz)>B.U+B.V+3)continue;const x=P.x-B.cx,z=P.z-B.cz,u=x*B.ax+z*B.az,v=-x*B.az+z*B.ax,st0=Math.min(d,P.sp*dt)+.25,nx=x+dx/d*st0,nz=z+dz/d*st0,nu=nx*B.ax+nz*B.az,nvv=-nx*B.az+nz*B.ax;
  if(Math.abs(u)<B.U&&Math.abs(v)<B.V){const pv=(v<0?-1:1)*(B.V+.1)-v,pu=0;P.x+=-pv*B.az;P.z+=pv*B.ax;continue}   /* already inside (it parked on them): step out sideways */
  if(Math.abs(nu)<B.U&&Math.abs(nvv)<B.V){const ex=((Math.abs(u)<B.U*.5?P.lane<.5:u<0)!==!!P.flip?-1:1)*(B.U+.5+P.lane*1.7),ev=Math.abs(v)<B.V+1.2?(v<0?-1:1)*(B.V+.2+P.lane*1.1):v,tx=B.cx+ex*B.ax-ev*B.az,tz=B.cz+ex*B.az+ev*B.ax;dx=tx-P.x;dz=tz-P.z;d=Math.hypot(dx,dz)||1;break}}   /* about to step into it: head for the nearer end first */   /* about to step into them: head for the nearer end first */
 const st=Math.min(d,P.sp*dt);P.x+=dx/d*st;P.z+=dz/d*st;P.hd=Math.atan2(dx,dz);P.ph+=dt*P.sp*5.5;return false}
function sbDeckY(x,z){const J=SB.jetty,h=heightAt(x,z);if(!J)return h;const s=(x-J.land[0])*J.ux+(z-J.land[1])*J.uz,l=Math.abs((x-J.land[0])*J.nx+(z-J.land[1])*J.nz);return h}
function sbPose(P,walking,near){const M=P.M;M.g.position.set(P.x,sbDeckY(P.x,P.z),P.z);M.g.rotation.y=P.hd||0;const sw=walking?Math.sin(P.ph)*.55:0;M.legs[0].rotation.x=sw;M.legs[1].rotation.x=-sw;M.arms[0].rotation.x=-sw*.7;M.arms[1].rotation.x=P.bagged?0:sw*.7;if(near)P.R.pose()}
function sbJettyBuild(){const L=sbLabel('Cagban');if(!L||!ISL.D)return null;let best=null,bl=0;
 // pier outlines (closed polygons): the biggest one near Cagban; its long axis runs from the shore out to sea
 for(const pr of ISL.D.piers||[]){const p=pr.p,n=p.length/2;let d=1e9,per=0;for(let i=0;i<n;i++){d=Math.min(d,Math.hypot(p[2*i]-L.x,-p[2*i+1]-L.z));if(i)per+=Math.hypot(p[2*i]-p[2*i-2],p[2*i+1]-p[2*i-1])}if(d<400&&per>bl){bl=per;best=pr}}
 if(!best)return null;const p=best.p,n=p.length/2;
 // centre line: the principal axis of the outline's area (sample points inside it), ends at its extent
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,p[2*i]);x1=Math.max(x1,p[2*i]);z0=Math.min(z0,-p[2*i+1]);z1=Math.max(z1,-p[2*i+1])}
 const inP=(x,z)=>{let c=false;for(let i=0,j=n-1;i<n;j=i++){const xi=p[2*i],zi=-p[2*i+1],xj=p[2*j],zj=-p[2*j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
 const pts=[];for(let x=x0;x<=x1;x+=1.5)for(let z=z0;z<=z1;z+=1.5)if(inP(x,z))pts.push([x,z]);if(pts.length<20)return null;
 let mx=0,mz=0;for(const q of pts){mx+=q[0];mz+=q[1]}mx/=pts.length;mz/=pts.length;let sxx=0,sxz=0,szz=0;for(const q of pts){const a=q[0]-mx,b=q[1]-mz;sxx+=a*a;sxz+=a*b;szz+=b*b}
 const th=.5*Math.atan2(2*sxz,sxx-szz),ux0=Math.cos(th),uz0=Math.sin(th);let lo=1e9,hi=-1e9;for(const q of pts){const s=(q[0]-mx)*ux0+(q[1]-mz)*uz0;lo=Math.min(lo,s);hi=Math.max(hi,s)}
 let A=[mx+ux0*lo,mz+uz0*lo],Z=[mx+ux0*hi,mz+uz0*hi];if(islandElev(A[0],A[1])<islandElev(Z[0],Z[1]))[A,Z]=[Z,A];
 const land=[A[0]+(Z[0]-A[0])*.02,A[1]+(Z[1]-A[1])*.02],sea=[Z[0]-(Z[0]-A[0])*.02,Z[1]-(Z[1]-A[1])*.02];
 const dx=sea[0]-land[0],dz=sea[1]-land[1],len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len,nx=-uz,nz=ux,J={land,sea,ux,uz,nx,nz,len,ferries:[],people:[],porters:[],guards:[],trikes:[],t:0};
 // the walkable deck strip wanders a few metres off the axis: note its centre every 2 m
 J.off=[];let lo0=0;for(let s=0;s<=len;s+=2){let a=null,b=null;for(let l=-8;l<=8;l+=.5){const x=land[0]+ux*s+nx*l,z=land[1]+uz*s+nz*l;if(heightAt(x,z)>-.3){if(a===null)a=l;b=l}}lo0=a===null?lo0:(a+b)/2;J.off.push(lo0)}
 // which side of the pier is deeper: the ferries tie up there
 const sd=seaDepth(sea[0]+nx*8,sea[1]+nz*8)>=seaDepth(sea[0]-nx*8,sea[1]-nz*8)?1:-1;const oe=J.off[J.off.length-1]||0;J.dock=[sea[0]-ux*6+nx*(oe+sd*5.5),sea[1]-uz*6+nz*(oe+sd*5.5)];J.dockYaw=Math.atan2(-uz,ux);J.side=sd;
 let fx=sea[0]+ux*380,fz=sea[1]+uz*380;for(let k=0;k<12&&seaDepth(fx,fz)<6;k++){fx+=ux*80;fz+=uz*80}J.far=[Math.max(-ISL.SX/2+150,Math.min(ISL.SX/2-150,fx)),Math.max(-ISL.SY/2+150,Math.min(ISL.SY/2-150,fz))];
 // the terminal shed at the land end and a covered stretch of pier
 let lx=land[0]-ux*6,lz=land[1]-uz*6;for(let k=0;k<24;k++){const o=6+k*3,sd=k%3-1,x=land[0]-ux*o+nx*sd*12,z=land[1]-uz*o+nz*sd*12;if(!pushOutB(x,z,9)&&islandElev(x,z)>.2){lx=x;lz=z;break}}const y0=heightAt(lx,lz),yaw=Math.atan2(-uz,ux),P=[[B(16,.35,10),'#2f6fa8',[0,4.2,0]],[B(16.4,.5,.4),'#f4efe4',[0,3.8,5]],[B(16.4,.5,.4),'#f4efe4',[0,3.8,-5]],[B(15,.2,9),'#d8cfbe',[0,.1,0]],[B(4,1.1,1.2),'#8a5a34',[-3,.55,-3]],[B(14,.8,.4),'#f2a51c',[0,4.9,0]]];
 for(const [a,b] of [[-7.5,-4.6],[7.5,-4.6],[-7.5,4.6],[7.5,4.6],[0,-4.6],[0,4.6]])P.push([B(.3,4,.3),'#f4efe4',[a,2,b]]);for(let k=0;k<4;k++)P.push([B(3,.45,.6),'#7a5a3a',[-5+k*3.4,.45,2.6]]);
 const shed=new THREE.Mesh(kit(P),kitMat);shed.position.set(lx,y0,lz);shed.rotation.y=yaw;shed.castShadow=shed.receiveShadow=true;scene.add(shed);J.shed=shed;

 // waiting trikes on the road at the land end
 for(let k=0,placed=0;k<80&&placed<12;k++){const r=10+k*1.2,x=lx-ux*r+nx*(k%2?4:-4),z=lz-uz*r+nz*(k%2?4:-4);if(blocked(x,z)||islandElev(x,z)<.3)continue;try{const v=addVeh(k%3?1:2,vehCi(k%3?1:2,Math.random(),2),x,z,Math.atan2(nx,nz)+(k%2?Math.PI:0),'parked');if(v){J.trikes.push(v);placed++}}catch(e){break}}
 // ferries (pump boats from Caticlan) on a loop: come in, tie up, unload and load, leave
 for(let k=0;k<2;k++){const m=new THREE.Mesh(M.bangkas[k%M.bangkas.length],kitMat);m.scale.setScalar(1.35);m.castShadow=true;scene.add(m);J.ferries.push({m,st:k?'away':'in',t:k?-50:0,x:k?J.far[0]:J.sea[0]+J.ux*90,z:k?J.far[1]:J.sea[1]+J.uz*90,yaw:J.dockYaw,sp:0})}
 // people: arrivals with bags, a queue to board, porters with carts, guards at the shed
 const bagC=['#2f5fa8','#e8372c','#3aa655','#f2a51c','#6d4a8a','#222428'];
 for(let k=0;k<70;k++){const P=sbPerson(LOOKS[k%LOOKS.length],bagC[k%bagC.length]);P.bagged=true;P.kind=k<40?'arr':'dep';P.q=k-40;J.people.push(P)}   /* a busy port: 70 tourists coming and going */
 for(let k=0;k<2;k++){const P=sbPerson({skin:'#a86b45',top:'#f4efe4',topKind:'tank',bottom:'#3b3a40',bottomKind:'shorts',hair:'#15110f',hat:'cap',hatC:'#2f7fd0'});P.sp=1;
  const cart=new THREE.Mesh(kit([[B(1.2,.5,.8),'#8a8f96',[0,.55,0]],[B(1,.5,.6),'#2f5fa8',[0,1.0,0]],[B(.9,.4,.5),'#e8372c',[0,1.4,0]],[CY(.15,.15,.08,8),'#222',[.4,.15,.42],[Math.PI/2,0,0]],[CY(.15,.15,.08,8),'#222',[-.4,.15,.42],[Math.PI/2,0,0]],[CY(.15,.15,.08,8),'#222',[.4,.15,-.42],[Math.PI/2,0,0]],[CY(.15,.15,.08,8),'#222',[-.4,.15,-.42],[Math.PI/2,0,0]]]),kitMat);
  cart.castShadow=true;scene.add(cart);P.cart=cart;P.dir=k?1:0;P.x=land[0]+ux*(k?len*.6:5);P.z=land[1]+uz*(k?len*.6:5);J.porters.push(P)}
 for(let k=0;k<2;k++){const P=sbPerson({skin:'#b87a50',top:'#1f2f5a',topKind:'shirt',bottom:'#1f2f5a',bottomKind:'shorts',hair:'#15110f',hat:'cap',hatC:'#1f2f5a'});P.x=lx+nx*(k?6:-6)+ux*4;P.z=lz+nz*(k?6:-6)+uz*4;P.hd=Math.atan2(ux,uz);J.guards.push(P)}
 return J}
function sbOnPier(J,s,lat){const o=s>=0&&J.off?J.off[Math.max(0,Math.min(J.off.length-1,Math.round(s/2)))]:0,l=s>=0?Math.max(-1,Math.min(1,lat)):lat;return [J.land[0]+J.ux*s+J.nx*(o+l),J.land[1]+J.uz*s+J.nz*(o+l)]}
/* 2.34: people on the land side keep a step apart instead of walking inside one another */
function sbApart(J,dt){const L=sbApart.l||(sbApart.l=[]);L.length=0;for(const P of J.people)if((P.st==='walk'||P.st==='join')&&(P.x-J.land[0])*J.ux+(P.z-J.land[1])*J.uz<-1.5)L.push(P);
 const k=Math.min(.5,dt*3);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],Q=L[j],x=Q.x-A.x,z=Q.z-A.z,d2=x*x+z*z;if(d2>.64)continue;const d=Math.sqrt(d2);if(d<.01){Q.x+=.05;continue}const m=(.8-d)*k/d;A.x-=x*m;A.z-=z*m;Q.x+=x*m;Q.z+=z*m}}
function sbJettyStep(dt){const J=SB.jetty;if(!J)return;J.t+=dt;const near=Math.hypot(focus.x-J.land[0],focus.z-J.land[1])<260,end=J.len-4;
 const story=typeof STORY!=='undefined'&&STORY.on&&STORY.st==='boat';   /* 2.04: Level 1's bangka has the berth to itself: the pump boats wait out of sight until it has landed */
 for(const F of J.ferries){F.t+=dt;
  if(story&&F.st!=='away'){F.st='away';F.t=-20-Math.random()*20}
  if(story&&F.t>-5)F.t=-5;
  if(F.st==='away'){F.m.visible=false;if(F.t>0){F.st='in';F.t=0;F.x=J.far[0];F.z=J.far[1]}continue}
  F.m.visible=true;let tx,tz;
  if(F.st==='in'){tx=J.dock[0];tz=J.dock[1];const d=Math.hypot(tx-F.x,tz-F.z);F.sp=Math.min(8,Math.max(1.2,d*.06));if(d<1.5){F.st='dock';F.t=0;J.unload=J.t}}
  else if(F.st==='dock'){tx=F.x;tz=F.z;F.sp=0;if(F.t>45){F.st='out';F.t=0}}
  else{tx=J.far[0];tz=J.far[1];F.sp=Math.min(8,1+F.t*.5);if(Math.hypot(tx-F.x,tz-F.z)<20){F.st='away';F.t=-25-Math.random()*25}}
  if(F.sp>0){const dx=tx-F.x,dz=tz-F.z,d=Math.hypot(dx,dz)||1;F.x+=dx/d*F.sp*dt;F.z+=dz/d*F.sp*dt;const want=F.st==='in'&&d<60?J.dockYaw:Math.atan2(-dz,dx);F.yaw+=wrapA(want-F.yaw)*Math.min(1,dt*.8);
   if(F.sp>.7){let G=null;F.m.traverse(o=>{if(!G&&o.isMesh)G=o.geometry});if(G){const D=WAKE.dim(G);WAKE.boat(F,F.x,F.z,F.yaw,F.sp,D,D.out)}}}
  else F.yaw+=wrapA(J.dockYaw-F.yaw)*Math.min(1,dt);
  F.m.position.set(F.x,-.15+seaWave(F.x,F.z)*.6,F.z);F.m.rotation.set(0,F.yaw,Math.sin(t*1.1+F.x)*.02)}
 const docked=J.ferries.some(F=>F.st==='dock');
 if(near)sbApart(J,dt);
 for(const P of J.people){let walking=false;
  if(P.flee>0){P.flee-=dt;walking=true;let nx=P.x+P.fx*4.2*dt,nz=P.z+P.fz*4.2*dt;const o=pushOutB(nx,nz,.3);if(o){nx+=o[0];nz+=o[1];const sg=Math.random()<.5?1:-1,ofx=P.fx;P.fx=-P.fz*sg;P.fz=ofx*sg}P.x=nx;P.z=nz;P.hd=Math.atan2(P.fx,P.fz);P.ph+=dt*22;   /* 2.17: running from a crash */
   const vis=near&&P.st!=='hide'&&P.st!=='gone';P.R.mesh.visible=vis;if(vis)sbPose(P,true,true);continue}
  if(P.kind==='arr'){
   if(P.st==='hide'&&docked&&J.t-J.unload<20&&J.t-J.unload>P.q*0+((J.people.indexOf(P))*1.6)){P.st='walk';const a=sbOnPier(J,end,(Math.random()-.5)*1.2),b=sbOnPier(J,-8,(Math.random()-.5)*3),c=sbOnPier(J,-30-Math.random()*20,(Math.random()-.5)*16);P.x=a[0];P.z=a[1];P.path=[b,c];P.i=0}
   if(P.st==='walk'){walking=true;if(sbWalk(P,dt)){P.st='hide'}}}
  else{const qs=P.q*.9+3,qp=sbOnPier(J,qs,.8);
   if(P.st==='hide'){P.st='join';const a=sbOnPier(J,-35-Math.random()*15,(Math.random()-.5)*14);P.x=a[0];P.z=a[1];P.path=[sbOnPier(J,-3,0),qp];P.i=0}
   if(P.st==='join'){walking=true;if(sbWalk(P,dt)){P.st='queue';P.hd=Math.atan2(J.ux,J.uz)}}
   else if(P.st==='queue'){if(docked&&J.t-J.unload>22+P.q*1.2){P.st='board';P.path=[sbOnPier(J,end,0),[J.dock[0],J.dock[1]]];P.i=0}}
   else if(P.st==='board'){walking=true;if(sbWalk(P,dt)){P.st='gone';P.t0=J.t}}
   else if(P.st==='gone'&&!docked&&J.t-P.t0>30+P.q*6)P.st='hide'}
  const vis=near&&P.st!=='hide'&&P.st!=='gone';P.R.mesh.visible=vis;if(vis)sbPose(P,walking,true)}
 for(const P of J.porters){const a=sbOnPier(J,2,-1),b=sbOnPier(J,end-2,-1.2);if(!P.path||P.i>=P.path.length){P.path=[P.dir?a:b];P.i=0;P.dir^=1;P.wait=docked?2:6}
  let walking=false;if(P.wait>0)P.wait-=dt;else walking=!sbWalk(P,dt);P.R.mesh.visible=P.cart.visible=near;
  if(near){sbPose(P,walking,true);const h=P.hd||0;P.cart.position.set(P.x+Math.sin(h)*1.1,sbDeckY(P.x,P.z),P.z+Math.cos(h)*1.1);P.cart.rotation.y=h+Math.PI/2}}
 for(const P of J.guards){P.R.mesh.visible=near;if(near){P.hd+=Math.sin(t*.4+P.x)*dt*.3;sbPose(P,false,true)}}}
//@@ 2290 PONT
/* PONT: the floating cube pier at Station 1 (photos): interlocking plastic float cubes, a pink walkway down the middle with blue
   edges, a gentle S-curve out ~70 m to the boats, white T-shaped solar lamp posts, orange anchor floats roped off to the sides, a
   steel ramp with railings up from the sand, a yellow glass-bottom boat with a red canopy and a white speedboat moored at the end.
   On the sand by its root: the Tourist Information Desk tent (green lettering; the municipal seal left out), the Water Sports
   Association tents with white tables, and a TOURS / ACTIVITIES tariff board. Walk out along it. At the end tap BOARD for a
   glass-bottom boat ride; at the desks tap DESK to browse and book activities (double-tap). */
var PONT={built:false,err:0,sel:0,lastT:-9,
 build(){if(this.built)return true;if(typeof PARAWS==='undefined'||!PARAWS.built||!PARAWS.ST||typeof FRONTS==='undefined'||typeof LADY==='undefined'||!LADY.built)return false;
  this.piers=[];PARAWS.ST.forEach(([sx,sz],si)=>{try{this.one(sx,sz,si)}catch(e){console.warn('pier',si,e)}});
  try{for(const Q of this.piers)MAP.labels.push({n:'⚓ Pier, speedboats',x:Q.end.x,z:Q.end.z,shop:1})}catch(e){}
  HINTS.unshift(()=>{const k=this.at();if(k==='end')return 'Glass-bottom boat (this side; the speedboat is on the other side): an hour over the reef, ₱1,200, Status +1. '+(APP||usedTouch?'Tap':'Press E:')+' BOARD';if(k==='desk'){const o=LADY.O[this.sel];return 'Tourist info and Water Sports Association: '+o[0]+' ₱'+o[1].toLocaleString()+'. '+(APP||usedTouch?'Tap':'Press E:')+' DESK for the next, double-tap to book'}return ''});
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>{const k=this.at();return k==='end'?'BOARD':k==='desk'?'DESK':''});return this.built=true},
 one(sx,sz,si){const F=FRONTS;let bs=0,bd=1e9;for(let q=0;q<NPPL.plen;q+=2){const a=NPPL.at(q);const d=Math.hypot(a[0]-sx,a[1]-sz);if(d<bd){bd=d;bs=q}}
  const a=NPPL.at(bs);const [px,pz,tx0,tz0]=a,l0=Math.hypot(tx0,tz0)||1;let nx=-tz0/l0,nz=tx0/l0;if(islandElev(px+nx*15,pz+nz*15)>islandElev(px-nx*15,pz-nz*15)){nx=-nx;nz=-nz}
  let wet=null;for(let d=2;d<90;d+=.5){if(seaDepth(px+nx*d,pz+nz*d)>0){wet=d;break}}if(wet==null)return;const ux=-nz,uz=nx,A={px,pz,nx,nz,ux,uz,wet};if(si===0)this.A=A;
  const L=72,curve=s=>Math.sin(Math.min(1,Math.max(0,(s-10)/50))*Math.PI)*3.5,pt=s=>{const d=wet-6+s,c=curve(s);return [px+nx*d+ux*c,pz+nz*d+uz*c]};
  const cub=new THREE.BoxGeometry(.48,.42,.48),mP=toon({color:'#e8a2a6'}),mB=toon({color:'#3557b8'}),N=Math.round(L/.5);
  const pink=new THREE.InstancedMesh(cub,mP,N*6),blue=new THREE.InstancedMesh(cub,mB,N*6);let ip=0,ib=0;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),one=new THREE.Vector3(1,1,1),Y=new THREE.Vector3(0,1,0);
  const segs=[];for(let k=0;k<N;k++){const s=k*.5,[x,z]=pt(s),[x2,z2]=pt(s+.5),ang=Math.atan2(x2-x,z2-z),qx=Math.cos(ang),qz=-Math.sin(ang);Q.setFromAxisAngle(Y,ang);
   for(let j=-3;j<=2;j++){const off=(j+.5)*.5;V.set(x+qx*off,.22,z+qz*off);M.compose(V,Q,one);if(j>=-1&&j<=0&&(k%14)>1){pink.setMatrixAt(ip++,M)}else{blue.setMatrixAt(ib++,M)}}
   if(k%4===0)segs.push(x,-z)}
  pink.count=ip;blue.count=ib;pink.frustumCulled=blue.frustumCulled=false;scene.add(pink,blue);this.deck=1;const [ex,ez]=pt(L);segs.push(ex,-ez);roadSegs(segs,1.55,.25);
  const g0=new THREE.Group();scene.add(g0);const bx=(w,h,d,c,x,y,z,ry)=>{const m=F.box(w,h,d,c,x,y,z,g0);if(ry)m.rotation.y=ry;return m};
  for(let s=4;s<L;s+=16){const [x,z]=pt(s),[x2,z2]=pt(s+1),a=Math.atan2(x2-x,z2-z);bx(.5,.12,.5,'#e6e6e2',x,.5,z);bx(.1,4.2,.1,'#f2f2f0',x,2.6,z);const arm=bx(2.4,.06,.06,'#f2f2f0',x,4.6,z,a);bx(.7,.05,.25,'#cfd4d8',x+Math.cos(a)*1.1,4.62,z-Math.sin(a)*1.1);bx(.7,.05,.25,'#cfd4d8',x-Math.cos(a)*1.1,4.62,z+Math.sin(a)*1.1)}
  for(let s=8;s<L;s+=14)for(const sd of [-1,1]){const [x,z]=pt(s),fx=x+ux*sd*7,fz=z+uz*sd*7;bx(.7,.45,.5,'#e8641e',fx,.1,fz);bx(.7,.45,.5,'#e8641e',x+ux*sd*1.9,.62,z+uz*sd*1.9)}
  {const [x,z]=pt(0),a=Math.atan2(nx,nz);const rp=bx(1.6,.08,3,'#9aa0a4',x-nx*1.4,.25,z-nz*1.4,a);rp.rotation.x=-.12;for(const sd of [-1,1]){bx(.05,.9,3,'#b8bec2',x-nx*1.4+ux*sd*.8,.75,z-nz*1.4+uz*sd*.8,a)}}
  {const [x,z]=pt(L+4),a=Math.atan2(nx,nz);const gb=new THREE.Group();gb.position.set(x+ux*5,0,z+uz*5);gb.rotation.y=a+Math.PI/2;scene.add(gb);const b=(w,h,d,c,X,Y2,Z)=>F.box(w,h,d,c,X,Y2,Z,gb);
   b(12,1,3.6,'#e8c21a',0,.3,0);b(12.2,.2,3.8,'#c83a2a',0,.85,0);b(11.4,.12,3.8,'#d8463a',0,3.1,0);for(const X of [-5.4,-1.8,1.8,5.4])for(const Z of [-1.7,1.7])b(.08,2.2,.08,'#eee',X,2,Z);for(let i=0;i<6;i++)b(1.2,.5,.5,'#3a6ac0',-4.5+i*1.8,1.2,0);b(.5,.9,.4,'#222',-6.3,.6,0);(this.gbs=this.gbs||[]).push(gb);
   const sx2=x-ux*6+nx*2,sz2=z-uz*6+nz*2,yaw=Math.atan2(nx,nz)+Math.PI/2,sg=PONT.small(false);sg.position.set(sx2,-.15,sz2);{const dk=PONT.dark();dk.position.set(x-ux*6-nx*8,-.15,z-uz*6-nz*8);dk.rotation.y=yaw;scene.add(dk)}(PONT.tours=PONT.tours||[]).push({ox:x+nx*4,oz:z+nz*4,nx,nz,ux,uz,t:si*40,g:null});sg.rotation.y=yaw;scene.add(sg);PARAWS.list.push({g:sg,x:x-nx*4-ux*1.3,z:z-nz*4-uz*1.3,nx:-ux,nz:-uz,yaw,crew:null,pw:false,dv:false,sp:true,ss:true,mi:0,name:'Speedboat'});}
  const [ex2,ez2]=pt(L);const PQ={A,end:{x:ex2,z:ez2},gl:{x:ex2+ux*1.3,z:ez2+uz*1.3},pt};this.piers.push(PQ);
  /* boats left over from PARAWS that sit on or under this pier: slide them along the shore until they are well clear (beside the pier, same distance out) */
  try{const dP=(x,z)=>{let m=1e9;for(let q=-8;q<=L+4;q+=1.5){const [qx,qz]=pt(Math.max(0,q));m=Math.min(m,Math.hypot(x-qx,z-qz))}return m};
   for(const o of PARAWS.list){if(Math.hypot(o.x-px,o.z-pz)>140||dP(o.x,o.z)>=11)continue;const sd=((o.x-px)*ux+(o.z-pz)*uz)>=0?1:-1;
    for(let k=1;k<40;k++){const x=o.x+ux*sd*1.5,z=o.z+uz*sd*1.5;o.x=x;o.z=z;o.g.position.x=x;o.g.position.z=z;if(o.crew){o.crew.position.x+=ux*sd*1.5;o.crew.position.z+=uz*sd*1.5}
     if(dP(x,z)>=11&&!PARAWS.list.some(q=>q!==o&&Math.hypot(q.x-x,q.z-z)<7))break}}}catch(e){console.warn('pier boats',e)}
if(si===0){this.pt=pt;this.end=PQ.end}
  if(si!==0){this.deck=1;return}
  /* the tents on the sand, between the path and the pier root */
  const tent=(cx,cz,w,label,col)=>{const g=new THREE.Group();g.position.set(cx,Math.max(0,heightAt(cx,cz)),cz);g.rotation.y=Math.atan2(nx,nz)+Math.PI;scene.add(g);const b=(W,H,D,c,X,Y2,Z)=>F.box(W,H,D,c,X,Y2,Z,g);
   for(const X of [-w/2,w/2])for(const Z of [-1.8,1.8])b(.06,2.4,.06,'#d8d8d8',X,1.2,Z);b(w+.3,.08,3.9,'#f0f0ec',0,2.45,0);const r1=b(w+.3,.06,2.2,'#f4f4f0',0,2.75,-.9);r1.rotation.x=-.35;const r2=b(w+.3,.06,2.2,'#f4f4f0',0,2.75,.9);r2.rotation.x=.35;
   const tx=F.tex(512,48,(c,W,H)=>{c.fillStyle='#f4f4f0';c.fillRect(0,0,W,H);c.fillStyle=col;c.font='700 30px system-ui';c.textAlign='center';c.fillText(label,W/2,36)});F.plane(w,.42,tx,0,2.22,1.96,g);
   for(let i=0;i<Math.floor(w/2.2);i++){const X=-w/2+1.2+i*2.2;b(1.8,.06,.8,'#f6f6f4',X,.75,.6);for(const xx of [-.7,.7])b(.05,.72,.05,'#eee',X+xx,.37,.6);b(.45,.45,.45,'#f2f2f0',X,.25,-.2)}return g};
  const rx=px+nx*Math.max(3,wet-12),rz=pz+nz*Math.max(3,wet-12);
  tent(rx-ux*7,rz-uz*7,5,'TOURIST INFORMATION DESK','#1f8a4a');tent(rx+ux*7,rz+uz*7,8,'Boracay Water Sports Association','#3a3a3a');
  const tbd=F.tex(64,160,(c,W,H)=>{c.fillStyle='#1f4f8a';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='900 9px system-ui';c.textAlign='center';c.fillText('TOURS /',W/2,12);c.fillText('ACTIVITIES',W/2,22);for(let i=0;i<10;i++){c.fillStyle=['#6ac0e8','#f0c040','#3a90d0'][i%3];c.fillRect(6,30+i*12,52,10)}});
  {const g=new THREE.Group();g.position.set(rx-ux*3.6,0,rz-uz*3.6);g.rotation.y=Math.atan2(nx,nz)+Math.PI;scene.add(g);F.box(.05,2,.05,'#888',0,1,0,g);F.plane(.8,2,tbd,0,1.1,.04,g)}
  this.desk={x:rx,z:rz};
  try{if(SHOPLAB.list)SHOPLAB.list.push({x:rx-ux*7,z:rz-uz*7,n:'Tourist info',ic:'ℹ️',col:'#1f8a4a'})}catch(e){}},
 small(full){/* the white open speedboat with a canopy pulled up at the pier (photos): white hull, a pale canopy on four poles, a big black outboard */
  const g=new THREE.Group(),F=FRONTS,b=(w,h,d,c,x,y,z)=>F.box(w,h,d,c,x,y,z,g);b(6.2,.8,2.3,'#f4f4f2',0,.35,0);b(1.4,.6,1.6,'#f4f4f2',3.6,.4,0);b(6.3,.12,2.4,'#2a6a9a',0,.12,0);b(5,.1,2,'#e8e2d6',-.3,.78,0);b(4.4,.08,2.3,'#e8e4da',-.4,2.25,0);for(const X of [-2.4,1.6])for(const Z of [-1,1])b(.06,1.45,.06,'#ccc',X,1.5,Z);b(.6,1.1,.5,'#141416',-3.35,.75,0);
  if(full)for(let i=0;i<8;i++){const P=b(.34,.55,.3,['#f4f4f2','#e05050','#3a6ac0','#222','#f0c040'][i%5],-2+(i>>1)*1.1,1.15,i%2?.55:-.55);b(.24,.24,.24,['#a86b45','#d8a880','#8e5a38'][i%3],P.position.x,1.55,P.position.z)}return g},
 dark(){const g=new THREE.Group(),F=FRONTS,b=(w,h,d,c,x,y,z)=>F.box(w,h,d,c,x,y,z,g);b(7,.9,2.4,'#3a2626',0,.4,0);b(7.1,.15,2.5,'#e8e8e4',0,.9,0);b(4,.08,2.3,'#4a3a3a',-.5,2.5,0);for(const X of [-2.3,1.3])for(const Z of [-1,1])b(.05,1.6,.05,'#bbb',X,1.7,Z);b(1,1,.8,'#ddd',.2,1.3,0);b(.6,1.1,.5,'#141416',-3.75,.8,0);return g},
 on(x,z){return !!this.deck&&roadTop(x,z)>.4&&roadTop(x,z)<.5},
 at(){if(!this.end||car.driving||MODE||CRIME.state||where!=='island'||(typeof NIGHT!=='undefined'&&NIGHT.on))return '';const p=player.position;for(const Q of this.piers)if(Math.hypot(p.x-Q.gl.x,p.z-Q.gl.z)<1.6)return 'end';if(this.desk&&Math.hypot(p.x-this.desk.x,p.z-this.desk.z)<9)return 'desk';return ''},
 use(){const k=this.at();if(!k)return false;
  if(k==='end'){if(CRIME.cash<1200){toast('Glass-bottom boat: ₱1,200. You can\'t afford it',2);return true}addCash(-1200);try{STATUS.add(1)}catch(e){}
   const fr=document.getElementById('frame'),c=document.createElement('div');c.style.cssText='position:absolute;inset:0;z-index:60;background:#0a2a40;display:flex;align-items:center;justify-content:center;color:#7fe0ff;font:900 clamp(18px,4vw,34px) system-ui;text-shadow:2px 3px 0 #000;opacity:0;transition:opacity .5s;pointer-events:none;text-align:center;padding:20px';
   c.textContent='Fish, coral and a lost flip-flop… an hour later';fr.appendChild(c);requestAnimationFrame(()=>c.style.opacity=1);setTimeout(()=>{if(typeof TOD!=='undefined'&&TOD.ph<3)TOD.t+=TOD.LEN[TOD.ph]*.2;FIGHT.hp=Math.min(100,FIGHT.hp+15);toast('Back at the pier. ₱1,200, Status +1, +15 health',3);c.style.opacity=0;setTimeout(()=>c.remove(),600)},1600);return true}
  const now=performance.now()/1000,quick=now-this.lastT<.5;this.lastT=now;const O=LADY.O;
  if(!quick){this.sel=(this.sel+1)%O.length;const o=O[this.sel];toast('Desk: '+o[0]+', ₱'+o[1].toLocaleString()+(o[3]?', Status +'+o[3]:'')+'. Double-tap DESK to book',2.6);return true}
  this.lastT=-9;const [n,pr,hp,st]=O[this.sel];if(CRIME.cash<pr){toast(n+': ₱'+pr.toLocaleString()+'. You can\'t afford it',2);return true}addCash(-pr);if(hp)FIGHT.hp=Math.min(100,FIGHT.hp+hp);if(st){try{STATUS.add(st)}catch(e){}}toast('Booked at the desk: '+n+'. ₱'+pr.toLocaleString()+(st?', Status +'+st:''),3);return true},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('pont',e);if(++this.err>5)this.built=true}}return}
  if(this.tours)for(const T of this.tours){if(!T.g){T.g=PONT.small(true);scene.add(T.g)}T.t=(T.t+dt)%90;const u=T.t;let a,r;if(u<12){a=0;r=0}else if(u<78){const k=(u-12)/66;a=k*Math.PI*2;r=1}else{a=0;r=0}
   const out=r?60*Math.sin(a/2):0,side=r?40*Math.sin(a):0,x=T.ox+T.nx*(6+out)+T.ux*(side-4),z=T.oz+T.nz*(6+out)+T.uz*(side-4);if(T.px!=null){const dx=x-T.px,dz=z-T.pz;if(Math.hypot(dx,dz)>.01)T.g.rotation.y=Math.atan2(dx,dz)-Math.PI/2}T.px=x;T.pz=z;T.g.position.set(x,-.15+Math.sin(u*2)*.04,z);T.g.visible=!(typeof NIGHT!=='undefined'&&NIGHT.on)}
  if(this.gbs){const t=performance.now()/1000;for(const gb of this.gbs){gb.position.y=Math.sin(t*.8)*.06;gb.rotation.z=Math.sin(t*.6)*.015}}}};
