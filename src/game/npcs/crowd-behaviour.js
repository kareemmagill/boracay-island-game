// How the crowd reacts: who is near, who runs, who fights back, who falls down.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0380 crowdWalker, crowdGrid, crowdNear, promote, demote, scare, knockDown, hitActor
// where a crowd walker is right now: the same sums the billboard shader does
function crowdWalker(i){const C=ISL.crowd,q=C.walkers[i],a=q[0],b=q[1],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.max(Math.hypot(dx,dz),.001),x=PEOPLE_T.value*q[2][1]/(2*L)+q[2][0],k=(x-Math.floor(x))*2,f=k<1?k:2-k,s=k<1?1:-1;
 let X=a[0]+dx*f,Y=a[1]+dy*f,Z=a[2]+dz*f;const U=PEOPLE_DODGE.value,ex=X-U.x,ez=Z-U.y,dl=Math.hypot(ex,ez);
 if(dl<U.z){const nl=Math.hypot(dx,dz)||1,px=dz*s/nl,pz=-dx*s/nl,sd=ex*px+ez*pz<0?-1:1;X+=px*sd*(U.z-dl)*1.15;Z+=pz*sd*(U.z-dl)*1.15}
 return {x:X,y:Y,z:Z,dx:dx*s,dz:dz*s}}
// crowdNear runs every frame in places (driving, robbing, sounds): the walkers and the people on the sand go in a 32 m grid once,
// so a lookup only looks at the few cells it overlaps instead of every person on the island
function crowdGrid(){const C=ISL.crowd;if(C.grid&&C.gridN===C.walkers.length)return C.grid;const W=new Map(),L=new Map(),S=32,k=(i,j)=>i*100000+j;
 C.walkers.forEach((w,n)=>{const a=w[0],b=w[1];for(let i=Math.floor(Math.min(a[0],b[0])/S);i<=Math.floor(Math.max(a[0],b[0])/S);i++)for(let j=Math.floor(Math.min(a[2],b[2])/S);j<=Math.floor(Math.max(a[2],b[2])/S);j++){const q=k(i,j);(W.get(q)||W.set(q,[]).get(q)).push(n)}});
 const A=C.lie.C.array;for(let n=0;n<C.lie.n;n++){const q=k(Math.floor(A[n*3]/S),Math.floor(A[n*3+2]/S));(L.get(q)||L.set(q,[]).get(q)).push(n)}
 C.gridN=C.walkers.length;return C.grid={W,L,S,k}}
function crowdNear(x,z,r){
 const C=ISL.crowd,out=[];if(!C)return out;const G=crowdGrid(),seen=new Set(),i0=Math.floor((x-r)/G.S),i1=Math.floor((x+r)/G.S),j0=Math.floor((z-r)/G.S),j1=Math.floor((z+r)/G.S);
 const P=C.wAttr.array,A=C.lie.C.array;
 for(let ci=i0;ci<=i1;ci++)for(let cj=j0;cj<=j1;cj++){const key=G.k(ci,cj),WL=G.W.get(key),LL=G.L.get(key);
  if(LL)for(const i of LL){const y=A[i*3+1];if(y<-500)continue;const d=Math.hypot(A[i*3]-x,A[i*3+2]-z);if(d<r)out.push({kind:'l',i,x:A[i*3],z:A[i*3+2],d})}
  if(WL)for(const i of WL){if(seen.has(i))continue;seen.add(i);if(P[i*4+3]===0)continue;const q=C.walkers[i][0],q2=C.walkers[i][1];if(Math.min(q[0],q2[0])>x+r||Math.max(q[0],q2[0])<x-r||Math.min(q[2],q2[2])>z+r||Math.max(q[2],q2[2])<z-r)continue;const w=crowdWalker(i),d=Math.hypot(w.x-x,w.z-z);if(d<r)out.push({kind:'w',i,x:w.x,z:w.z,d,dx:w.dx,dz:w.dz})}}
 return out;
}
function promote(c){
 const C=ISL.crowd,A=FIGHT.actors;
 if(A.filter(a=>a.st!=='down').length>=56){ // hand the farthest calm figure back to the crowd
  let far=null,fd=50;for(const a of A){if(a.st==='down'||a.cop)continue;const d=Math.hypot(a.x-player.position.x,a.z-player.position.z);if(d>fd){fd=d;far=a}}
  if(!far)return null;demote(far)}
 let look,yaw=0;
 if(c.kind==='w'){C.wAttr.array[c.i*4+3]=0;C.wAttr.needsUpdate=true;look=C.walkers[c.i][2][2];yaw=Math.atan2(c.dx,c.dz)}
 else{C.lie.C.array[c.i*3+1]=-1000;C.lie.C.needsUpdate=true;look=C.lie.Y.array[c.i*2+1]%C.V;yaw=C.lie.Y.array[c.i*2]}
 const a={x:c.x,z:c.z,y:gy(c.x,c.z),dx:Math.sin(yaw),dz:Math.cos(yaw),look,hp:35,hp0:35,st:'calm',t:4,spd:0,wa:Math.random()*6.28,cool:.5,run:4.6+Math.random()*1.6,brave:Math.random()<.3,src:c,ph:c.kind==='w'?C.walkers[c.i][2][0]:lieSeed(c.x,c.z)};   /* 2.28: they keep their own shirt */
 A.push(a);return a;
}
function demote(a){const C=ISL.crowd,c=a.src;
 /* 2.18 (bugs #38/#41, the freeze): people with no crowd spot to go back to (riders knocked off, jetty people) just leave */
 if(!c){const i=FIGHT.actors.indexOf(a);if(i>=0)FIGHT.actors.splice(i,1);return}
 if(c.kind==='w'){C.wAttr.array[c.i*4+3]=C.wScale[c.i];C.wAttr.needsUpdate=true}else{C.lie.C.array[c.i*3+1]=C.lieY[c.i];C.lie.C.needsUpdate=true}
 {const i=FIGHT.actors.indexOf(a);if(i>=0)FIGHT.actors.splice(i,1)}}
function scare(x,z,r,maxN,t){
 /* 2.17 (Kareem): the jetty crowd scatters too, from anything that scares people: a crash, someone knocked down, shots, a blast */
 try{const J=typeof SB!=='undefined'&&SB.jetty;if(J&&J.people)for(const P of J.people){if(P.st==='hide'||P.st==='gone')continue;const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz);if(d>r*1.2)continue;
  P.flee=Math.max(P.flee||0,Math.min(9,t*.6)+Math.random()*2);P.fx=dx/(d||1);P.fz=dz/(d||1)}}catch(e){}
 for(const a of FIGHT.actors)if(a.st==='calm'&&Math.hypot(a.x-x,a.z-z)<r){a.st='flee';a.t=t+Math.random()*5}
 let live=0;for(const a of FIGHT.actors)if(a.st!=='down')live++;   /* keep room for the people you actually hit */
 const near=crowdNear(x,z,r).sort((p,q)=>p.d-q.d).slice(0,Math.max(0,Math.min(maxN,46-live)));
 for(const c of near){const a=promote(c);if(a){a.st='flee';a.t=t+Math.random()*5}}
}
function knockDown(a,fx,fz){
 a.st='down';a.hp=0;const C=ISL.crowd,B=C.bodies;
 if(FIGHT.bodies.indexOf(a)>=0)return;   /* already down */
 if(FIGHT.bodies.length>=B.cap){const old=FIGHT.bodies.shift();const i=FIGHT.actors.indexOf(old);if(i>=0)FIGHT.actors.splice(i,1)}
 FIGHT.bodies.push(a);
 FIGHT.bodies.forEach((b,i)=>{B.C.array.set([b.x,b.y+.24,b.z],i*3);B.Y.array.set([b.bodyYaw??(b.bodyYaw=Math.atan2(-fx,-fz)+(Math.random()-.5)),2*C.V+b.look+(b.ph>=0?.01+.98*b.ph:0)],i*2)});
 B.C.needsUpdate=B.Y.needsUpdate=true;B.geo.instanceCount=FIGHT.bodies.length;if(typeof RAG!=='undefined'&&RAG.list.length)RAG.sync();
  if(bleeds(a)){splat(a.x,a.z,.25,.85+Math.random()*.4);BTRK.pool(a.x,a.z)}   /* 2.15: a death leaves a pool you can drive or walk through */
 }
 function hitActor(a,W,fx,fz){
 if(!(typeof GANG!=='undefined'&&GANG._hit))a.provT=t;   /* you started it: your gang may now join in */
 a.hp-=W.k==='knife'&&a.hp0?a.hp0*.55:W.dmg*(.85+Math.random()*.3)*(1-(a.arm||0));   /* a tourist always takes exactly two knife slices */   // a vest takes the edge off
 const gun=W.k==='gun',kn=W.k==='knife';
 spray(a.x,a.y+1.25,a.z,fx,fz,gun?18:kn?22:7,gun?2.6:1.3);
 if(!(W.k==='fist'&&Math.random()<.5))splat(a.x+fx*.7+(Math.random()-.5)*.5,a.z+fz*.7+(Math.random()-.5)*.5,.1+Math.random()*.2);
 const kb=gun?.25:kn?.45:.22,nx=a.x+fx*kb,nz=a.z+fz*kb;if(!blocked(nx,nz)){a.x=nx;a.z=nz}
 CRIME.emit('hit',a,W);
 if(a.hp<=0){knockDown(a,fx,fz);if(!a.cop)crime(W.k==='fist'?'assault':'murder',a.x,a.z,{victim:a});
  /* loot from people you take down yourself (not your gang): you start with your fists, and someone you knock out may drop a KNIFE
     (every other one or so, one on the ground at a time); and one in five, police or anyone, leaves a little HEART: +35 health */
  if(typeof ARMS!=='undefined'&&!(typeof GANG!=='undefined'&&GANG._hit)){const at=(o)=>{const kx=a.x+fx*o-fz*o*.6,kz=a.z+fz*o+fx*o*.6;return blocked(kx,kz)?[a.x,a.z]:[kx,kz]};
   if(!a.cop&&!ARMS.knife&&!ARMS.drops.some(d=>d.k==='knife')){ARMS.koN=(ARMS.koN||0)+1;if(Math.random()<.5||ARMS.koN>=2){ARMS.koN=0;const q=at(.9);ARMS.drop('knife',q[0],q[1]);setTimeout(()=>toast('They dropped a KNIFE: walk over it to pick it up',2.6),500)}}
   if(Math.random()<.2){const q=at(-.9);ARMS.drop('heart',q[0],q[1],null,false);ARMS.drops[ARMS.drops.length-1].life=45}}
  return}
 if(!a.cop&&(!a.reported||gun)){a.reported=1;crime(gun?'shooting':'assault',a.x,a.z,{victim:a})}
 if(a.st!=='fight'){const fb=W.k==='fist'?.85:W.k==='knife'?.35:0;a.st=Math.random()<fb?'fight':'flee';a.t=a.st==='fight'?22:10+Math.random()*6;
  if(a.st==='fight')for(const b of FIGHT.actors)if(b!==a&&b.st!=='down'&&b.st!=='fight'&&Math.hypot(b.x-a.x,b.z-a.z)<7&&Math.random()<.25){b.st='fight';b.t=18}}
 a.stun=W.k==='fist'?.16:.35;a.barT=6;if(a.st==='fight')a.cool=Math.min(a.cool||0,.22+Math.random()*.2);
}
//@@ 0400 sepActors
// people who have come to life (fleeing, fighting, robbed, police on foot) push apart instead of walking through each other or the player
function sepActors(){const L=[...new Set(FIGHT.actors.concat(typeof POLICE!=='undefined'&&POLICE.cops?POLICE.cops:[]))],p=player.position,R=.62;
 for(let i=0;i<L.length;i++){const a=L[i];if(!a||a.st==='down')continue;
  for(let j=i+1;j<L.length;j++){const b=L[j];if(!b||b.st==='down')continue;const dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)>R||Math.abs(dz)>R)continue;const d=Math.hypot(dx,dz);if(d>=R)continue;
   const k=(R-d)*.5/(d||1),ux=d?dx:Math.random()-.5,uz=d?dz:Math.random()-.5;if(!blocked(a.x-ux*k,a.z-uz*k)||blocked(a.x,a.z)){a.x-=ux*k;a.z-=uz*k}if(!blocked(b.x+ux*k,b.z+uz*k)||blocked(b.x,b.z)){b.x+=ux*k;b.z+=uz*k}}
  if(!car.driving&&!MODE){const dx=a.x-p.x,dz=a.z-p.z,d=Math.hypot(dx,dz);if(d<.55&&d>0){const k=(.55-d)/d;if(!blocked(a.x+dx*k,a.z+dz*k)){a.x+=dx*k;a.z+=dz*k}}}}}
