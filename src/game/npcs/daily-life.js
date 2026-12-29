// What the people who live here do all day: sweep the yard, buy from the sari-sari window, shoot hoops, sit in the shade, nap.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0315 dailyLife
/* 2.33: they are ordinary people of the crowd (so they can be robbed, knocked down, scared or talked to like anyone else) who stand
   still: walkers with speed 0 plus [4] what they do, [5] which way they face, [6] the parts of the day they do it (a bit for each of
   TOD's four), [7] a variant, [8] for ball players the hoop. The figures' poses 7 to 12 are in people-3d.js (P3D_GLSL).
   7 sweeping, 8 at the shop window, 9 with the ball, 10 waiting for a pass, 11 on a chair, 12 lying on the bamboo bench */
function dailyLife(walkers,rnd,H){const A=ISL.anch;if(!A)return{};const LC=LOOKS.map((L,i)=>[L,i]).filter(([L])=>{const v=k=>parseInt(L[k].slice(1),16),s=v('skin'),h=v('hair'),lm=q=>(q>>16)*.3+(q>>8&255)*.59+(q&255)*.11;
   return L.top&&!/bikini|swim|rash/.test(L.topKind)&&lm(s)<172&&lm(h)<50&&!L.pack&&L.hat!=='basket'&&!(L.x||[]).some(q=>/coconut|phone$|beer|camera|sling|socks|towel|zinc|ink/.test(q))}).map(e=>e[1]),local=()=>LC.length?LC[Math.floor(rnd()*LC.length)]:lookFor(.05,rnd);   /* dressed for home, hands free */
 const n={looks:LC.length},MO=1,DA=2,SU=4,NI=8;
 const put=(a,lx,lz,turn,code,ph,v,dy,look)=>{const s=a[4]||1,c=Math.cos(a[3]),q=Math.sin(a[3]),x=a[0]+(lx*c+lz*q)*s,z=a[2]+(-lx*q+lz*c)*s;
  if(code!==11&&code!==12&&(pushOutB(x,z,.32)||ISL.roadClr(x,-z)<.35)||islandElev(x,z)<.3)return null;
  const y=(code===11||code===12?a[1]:H(x,z))+(dy||0),Y=a[3]+turn,sc=code>8&&code<11&&rnd()<.45?.74+rnd()*.1:.93+rnd()*.1;
  const w=[[x,y,z],[x+Math.sin(Y)*.02,y,z+Math.cos(Y)*.02],[rnd(),0,look==null?local():look,sc],0,code,Y,ph,v||0,null];walkers.push(w);n[code]=(n[code]||0)+1;return w};
 A.sweep.forEach((a,i)=>{if(i%3===0)put(a,(i%2?1.1:-1.1),1.0,(rnd()-.5)*1.6,7,i%6?MO|SU:MO|DA|SU)});
 A.hatch.forEach((a,i)=>{if(rnd()<.5)put(a,(rnd()-.5)*.9,.88,Math.PI,8,MO|DA|SU,i%3);if(rnd()<.25)put(a,1.35,1.3,Math.PI-.7,8,DA|SU,3)});
 A.hoop.forEach((a,i)=>{const p=put(a,(rnd()-.5)*1.2,3.3,Math.PI,9,i%2?MO|SU:MO|DA|SU);if(!p)return;const c=Math.cos(a[3]),q=Math.sin(a[3]);p[8]=[a[0]+.34*q,a[1]+2.55*(a[4]||1),a[2]+.34*c];p[5]=Math.atan2(p[8][0]-p[0][0],p[8][2]-p[0][2]);
  put(a,rnd()<.5?1.7:-1.7,2.1,Math.PI*.8,10,p[6]);if(rnd()<.5)put(a,rnd()<.5?2.2:-2.2,3.6,Math.PI,10,SU)});
 A.ch1.forEach((a,i)=>{if(rnd()<.42)put(a,-.42,0,.25,11,rnd()<.7?MO|DA|SU:DA|SU,i%3);if(rnd()<.28)put(a,.42,.05,-.35,11,DA|SU,(i+1)%3)});
 A.ch2.forEach((a,i)=>{if(rnd()<.45)put(a,-.4,0,.3,11,DA|SU,i%3)});
 A.bench.forEach((a,i)=>{if(rnd()<.75)put(a,0,0,Math.PI/2*(i%2?1:-1),12,DA,0,.5)});
 return n}
//@@ 2454 DAILY
/* who is out at this time of day (people only come and go where you cannot see them), and the brooms and balls of those near you */
var DAILY={ids:null,ph:-1,T:0,near:[],init(){const C=ISL.crowd;if(!C)return;this.ids=[];C.walkers.forEach((q,i)=>{if(q[4]){this.ids.push(i);const on=q[6]&1;if(!on){C.wAttr.array[i*4+3]=0;q.off=1}}});C.wAttr.needsUpdate=true;
  const c=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n||5),mk=(p,n)=>{const m=new THREE.InstancedMesh(kit(p),toon({vertexColors:true}),n);m.count=0;m.frustumCulled=false;m.castShadow=true;m.userData.noCut=1;scene.add(m);return m};
  this.broom=mk([[c(.014,.016,.85),'#a98a55',[0,.72,0]],[c(.03,.13,.42,7),'#c9ab68',[0,.21,0]],[c(.034,.034,.05,6),'#c8322a',[0,.42,0]]],8);
  this.ball=mk([[new THREE.IcosahedronGeometry(.12,1),'#d9702c',[0,0,0]],[new THREE.TorusGeometry(.119,.006,4,14),'#3a2418',[0,0,0]],[new THREE.TorusGeometry(.119,.006,4,14),'#3a2418',[0,0,0],[0,Math.PI/2,0]]],4)},
 step(dt){const C=ISL.crowd;if(!C||!C.walkers)return;if(!this.ids)this.init();if(!this.ids.length)return;const fx=focus.x,fz=focus.z,P=C.wAttr.array;
  if((this.T-=dt)<=0){this.T=.6;const ph=typeof NIGHT!=='undefined'&&NIGHT.on?3:typeof TOD!=='undefined'?TOD.ph:1,bit=1<<ph,wet=WET.value.y>.3;let ch=0;this.near.length=0;
   for(const i of this.ids){const q=C.walkers[i],dx=q[0][0]-fx,dz=q[0][2]-fz,d2=dx*dx+dz*dz,on=(q[6]&bit)&&!(wet&&q[4]!==8);
    if(d2>3300||this.first!==1){if(on&&q.off){q.off=0;if(!(FIGHT.actors.some(a=>a.src&&a.src.kind==='w'&&a.src.i===i)))P[i*4+3]=C.wScale[i];ch=1}else if(!on&&!q.off){q.off=1;P[i*4+3]=0;ch=1}}
    if(d2<1600&&!q.off&&(q[4]===7||q[4]===9)&&P[i*4+3]>0)this.near.push(i)}
   this.first=1;if(ch)C.wAttr.needsUpdate=true}
  const T=PEOPLE_T.value,o=this._o||(this._o=new THREE.Object3D());let nb=0,nn=0;
  for(const i of this.near){if(P[i*4+3]<=0)continue;const q=C.walkers[i],a=q[0],Y=q[5],s=q[2][3],sn=Math.sin(Y),cs=Math.cos(Y),ph=q[2][0];
   if(Math.hypot(a[0]-fx,a[2]-fz)>P3D.r-1)continue;
   if(q[4]===7){if(nn>=8)continue;const w=.3*Math.sin(T*3.2+ph*40),y2=Y+w;o.position.set(a[0]+Math.sin(y2)*1.08*s,a[1]+.01,a[2]+Math.cos(y2)*1.08*s);o.rotation.set(-.33,y2,0,'YXZ');o.scale.setScalar(s);o.updateMatrix();this.broom.setMatrixAt(nn++,o.matrix)}
   else if(nb<4&&q[8]){const c=(T/7+ph)%1,h=q[8];let x,y,z;const at=(f,r,u)=>[a[0]+(sn*f+cs*r)*s,a[1]+u*s,a[2]+(cs*f-sn*r)*s],mix=(p,r,k)=>p.map((v,j)=>v+(r[j]-v)*k);
    const drb=()=>at(.42,.26,.13+.72*Math.abs(Math.cos(T*5.03)));
    if(c<.72)[x,y,z]=drb();else{const u=(c-.72)/.28,hand=at(.22,0,2.12);
     if(u<.25)[x,y,z]=mix(at(.36,.12,.95),hand,u/.25);else if(u<.55){const k=(u-.25)/.3;[x,y,z]=mix(hand,h,k);y+=1.5*4*k*(1-k)*.6}
     else if(u<.7){const k=(u-.55)/.15;x=h[0];z=h[2];y=h[1]+(a[1]+.13-h[1])*k*k}else{const k=(u-.7)/.3,e=drb();x=h[0]+(e[0]-h[0])*k;z=h[2]+(e[2]-h[2])*k;y=a[1]+.13+Math.abs(Math.sin(k*9.4))*.5*(1-k*.4)}}
    o.position.set(x,y,z);o.rotation.set(T*5,ph*6,0);o.scale.setScalar(1);o.updateMatrix();this.ball.setMatrixAt(nb++,o.matrix)}}
  this.broom.count=nn;this.ball.count=nb;if(nn)this.broom.instanceMatrix.needsUpdate=true;if(nb)this.ball.instanceMatrix.needsUpdate=true}};
