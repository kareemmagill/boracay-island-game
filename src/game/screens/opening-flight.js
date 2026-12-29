// The fly-in over the island and the welcome sign.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1140 ATTRACT, INTRO, on keydown, on pointerdown, INTRO_SPOTS, introPlan, introAt, introTangents, introCam
// ---------- opening fly-in (flyover): from high above the island, drop down to one landmark, fly on to a second, then come
// down behind the player. The two landmarks are picked at random from INTRO_SPOTS every game. Any key or tap skips to the end.
/* ATTRACT: the title loop before START. Hard cuts between slow pans of the island's sights (a low pass along White
   Beach, Willy's Rock, the bangkas off Station 2, kitesurfing at Bulabog, D'Mall, the main road, Mt Luho, Puka Beach,
   Crocodile Island), round and round, with the START button pulsing at the bottom and What's new on the left. */
var ATTRACT={on:false,i:0,t:0,DUR:5.5,save:null,
 SHOTS:[
  {cap:'White Beach',fly:1},
  {cap:"Willy's Rock",c:()=>[-1243,4,483],a:.25,r:42,h:10},
  {cap:'Bangka rides off Station 2',c:()=>[-575,.5,1384],a:-Math.PI/2+.6,r:38,h:7},
  /* the streets: along the centre line, a few metres up, looking down the street ahead (no more eye-level walks past the stalls) */
  {cap:"D'Mall",p:[[-508.7,1121.2],[-499.6,1113.3],[-490.5,1105.5],[-481.2,1098],[-471.4,1091.1],[-461.3,1084.6],[-451.3,1078],[-441.2,1071.5],[-431.3,1064.7],[-422.6,1056.6],[-417.1,1049.4]],h:3,lh:2,la:22,s0:8,run:50},   /* down the middle of D'Mall Avenue (measured between the stalls), 3 m up: above the counters, under the awnings (about 3.8 m) */
  {cap:'The main road',p:[[5,1612],[17,1628],[40,1660],[62,1692]],h:3,lh:1.4,la:22,s0:4,run:60},
  {cap:'The main road',c:()=>[80,1.5,1712],a:.8,r:12,h:2},
  {cap:'The main road',p:[[168,1962],[169,1905],[170,1858]],h:3,lh:1.4,la:22,s0:8,run:60},
  {cap:'Kitesurfing at Bulabog',kite:1},
  {cap:'I ♥ Boracay',c:()=>[-143,2.2,750],a:-Math.PI/2-.55,r:20,h:4.5},
  {cap:'Mt Luho',c:()=>[-116,heightAt(-116,-486)+3,-486],a:-2.3,r:62,h:22},
  {cap:'Puka Beach',c:()=>[-1160,1,-2705],a:-1.9,r:120,h:28},
  {cap:'Crocodile Island',c:()=>[2341,6,2500],a:-2.2,r:90,h:24}],
 ord:[],k:0,
 shuffle(){const I=this.SHOTS.map((_,i)=>i).filter(i=>i!==this.i0),p=this.i;for(let i=I.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[I[i],I[j]]=[I[j],I[i]]}
  if(I[0]===p)I.push(I.shift());this.ord=I;this.k=0},
 begin(){if(this.on)return;this.on=true;this.i0=this.SHOTS.findIndex(s=>s.cap.indexOf('Boracay')>0&&s.cap[0]==='I');this.i=this.i0;this.t=0;this.shuffle();this.save={far:pcam.far,near:pcam.near,fn:scene.fog.near,ff:scene.fog.far}},
 end(){if(!this.on)return;this.on=false;const S=this.save;if(S){pcam.far=S.far;pcam.near=S.near;pcam.updateProjectionMatrix();scene.fog.near=S.fn;scene.fog.far=S.ff}if(ISL.seaFly)ISL.seaFly.value=0;
  const a=document.getElementById('attract');if(a)a.remove();const fr=document.getElementById('frame');if(fr)fr.classList.remove('attr')},
 cam(dt){if(!this.on)return;this.t+=Math.min(dt,.05);const nx=()=>{if(this.k>=this.ord.length)this.shuffle();this.i=this.ord[this.k++]};if(this.t>=this.DUR){this.t=0;nx()}
  let sh=this.SHOTS[this.i];for(let g=0;g<4&&(sh.fly&&!(typeof NPPL!=='undefined'&&NPPL.path)||sh.kite&&!(KITE.sh&&KITE.sh.length));g++){nx();sh=this.SHOTS[this.i]}
  const u=this.t/this.DUR;let P,L;
  if(sh.fly){const s0=NPPL.plen*.2,s=s0+u*NPPL.plen*.22,[x,z,tx,tz]=NPPL.at(s),[x2,z2]=NPPL.at(Math.min(NPPL.plen-1,s+60)),l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;
   if(islandElev(x+nx*8,z+nz*8)>islandElev(x-nx*8,z-nz*8)){nx=-nx;nz=-nz}P=new THREE.Vector3(x+nx*45,16,z+nz*45);L=new THREE.Vector3(x2-nx*10,2,z2-nz*10)}
  else if(sh.p){const Q=sh.p;if(!sh.L){let l=0;sh.L=[0];for(let i=1;i<Q.length;i++){l+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);sh.L.push(l)}}
   const len=sh.L[sh.L.length-1],la=sh.la||22,at=s=>{s=Math.max(0,Math.min(len,s));let i=1;while(i<Q.length-1&&sh.L[i]<s)i++;const f=(s-sh.L[i-1])/((sh.L[i]-sh.L[i-1])||1);return [Q[i-1][0]+(Q[i][0]-Q[i-1][0])*f,Q[i-1][1]+(Q[i][1]-Q[i-1][1])*f]};
   const s=(sh.s0||0)+u*(sh.run||len-la*.6),c=at(s),f=at(s+la);   /* s0, run: where the shot starts and how far it travels (about 10 m/s) */P=new THREE.Vector3(c[0],Math.max(0,heightAt(c[0],c[1]))+(sh.h||3),c[1]);L=new THREE.Vector3(f[0],Math.max(0,heightAt(f[0],f[1]))+(sh.lh||1.4),f[1])}
  else if(sh.w){/* a walk at eye level down the street, looking ahead */const A=sh.w[0],B=sh.w[1],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz),o=sh.side||0,ox=-dz/l*o,oz=dx/l*o,f=u*.85,
    x=A[0]+dx*f+ox,z=A[1]+dz*f+oz,bob=0;P=new THREE.Vector3(x,Math.max(0,heightAt(x,z))+1.7+bob,z);L=new THREE.Vector3(x+dx/l*20-ox*.3,P.y-.5,z+dz/l*20-oz*.3)}
  else if(sh.kite){/* from the dunes at Bulabog: sand in front, riders out on the water */const Q=KITE,s=Q.s0+Q.sh.length*5+(u-.5)*30,i=Math.max(0,Math.min(Q.sh.length-1,Math.round((s-Q.s0)/10))),d=Q.sh[i],
    bx=Q.cx+Q.ux*s+Q.nx*d,bz=Q.cz+Q.uz*s+Q.nz*d;P=new THREE.Vector3(bx-Q.nx*22,Math.max(0,heightAt(bx-Q.nx*22,bz-Q.nz*22))+2.6,bz-Q.nz*22);L=new THREE.Vector3(bx+Q.nx*70+Q.ux*15,1.5,bz+Q.nz*70+Q.uz*15)}
  else{const c=sh.c(),a=sh.a+(u-.5)*.42;P=new THREE.Vector3(c[0]+Math.sin(a)*sh.r,Math.max(c[1],heightAt(c[0],c[2]))+sh.h,c[2]+Math.cos(a)*sh.r);L=new THREE.Vector3(c[0],c[1],c[2])}
  /* ease the camera after the shot's first frame: kills the twitch where the beach path bends */if(this.cut!==this.i){this.cut=this.i;this.sp=P.clone();this.sl=L.clone()}else{const k=1-Math.exp(-Math.min(dt,.05)*4);this.sp.lerp(P,k);this.sl.lerp(L,k)}
  pcam.position.copy(this.sp);pcam.up.set(0,1,0);pcam.lookAt(this.sl);P=this.sp;L=this.sl;const S=this.save;pcam.near=S.near;pcam.far=Math.max(S.far,P.distanceTo(L)*3,900);pcam.updateProjectionMatrix();
  scene.fog.near=Math.max(S.fn,120);scene.fog.far=Math.max(S.ff,900);}};
var INTRO={t:-1,dur:20,p:new THREE.Vector3(),q:new THREE.Quaternion(),fq:new THREE.Quaternion(),m:new THREE.Matrix4(),cap:''};
addEventListener('keydown',()=>{if(INTRO.t>=0&&INTRO.t<INTRO.dur-.6)INTRO.t=INTRO.dur-.6});addEventListener('pointerdown',()=>{if(INTRO.t>.4&&INTRO.t<INTRO.dur-.6)INTRO.t=INTRO.dur-.6});
/* each spot: cap (caption), c() the point looked at, a (bearing the camera starts from: 0 = from the south/+z, PI/2 = from the east),
   sw (how far round it swings), r (distance), h (height above the ground), and an optional prep() run when the flyover starts */
const INTRO_SPOTS=[
 {cap:'I ♥ Boracay',c:()=>[-143,2.2,750],a:-Math.PI/2-.55,sw:1.1,r:19,h:4.5},
 {cap:"Willy's Rock",c:()=>[-1243,4,483],a:.25,sw:.9,r:40,h:11},
 {cap:'Helicopter tours',c:()=>{const H=HELI;return H&&H.on?[H.x,Math.max(H.y+1,heightAt(H.x,H.z)+2),H.z]:[-900,2,800]},a:2.4,sw:1,r:48,h:26,cr:true,clear:true,
  prep:t=>{const P=typeof S3!=='undefined'&&S3.hp,H=HELI;if(!P||!H||!H.on||H.mode==='player')return false;
   /* parked on its pad with the last passengers boarding, so it lifts off just as the camera gets there */
   H.mode='tour';H.x=P.x;H.z=P.z;H.y=P.y+1;H.vx=H.vy=H.vz=0;H.wvx=H.wvz=0;H.wy=P.y-.2;P.ph='wait';P.t=Math.max(0,28-t-.5);return true}},
 {cap:"D'Mall",c:()=>[-530,7,1155],a:-.6,sw:1.2,r:42,h:20,clear:true},
 {cap:'Mt Luho',c:()=>[-116,heightAt(-116,-486)+3,-486],a:-2.3,sw:.9,r:60,h:22},
 {cap:'Kitesurfing at Bulabog',c:()=>[260,1,960],a:-1.2,sw:.8,r:150,h:28},
 {cap:'Puka Beach',c:()=>[-1160,1,-2705],a:-1.9,sw:.8,r:120,h:30},
 {cap:'Crocodile Island',c:()=>[2341,6,2500],a:-2.2,sw:1,r:90,h:26},
 {cap:'White Beach, Station 1',c:()=>[-905,1,800],a:-1.35,sw:.7,r:110,h:24}];
function introPlan(tx,ty,tz){const I=INTRO,V=(x,y,z)=>new THREE.Vector3(x,y,z),G=(x,z)=>Math.max(0,heightAt(x,z));
 const pool=INTRO_SPOTS.slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 if(/[?&]fly=/.test(location.search)){const want=decodeURIComponent((location.search.match(/[?&]fly=([^&]*)/)||[])[1]||'').split(',');pool.sort((a,b)=>{const ia=want.findIndex(w=>w&&a.cap.toLowerCase().includes(w.toLowerCase())),ib=want.findIndex(w=>w&&b.cap.toLowerCase().includes(w.toLowerCase()));return (ia<0?99:ia)-(ib<0?99:ib)})}
 const L=Math.max(ISL.SX||4000,ISL.SY||7000),H=L*.55/Math.tan(pcam.fov*Math.PI/360);
 const K=[];const add=(t,p,l,cap,live)=>K.push({t,p,l,cap,live});
 add(0,V(0,H,H*.18),()=>V(0,0,0),'');add(.6,V(0,H*.97,H*.17),()=>V(0,0,0),'');
 const shots=[];for(const S of pool){if(shots.length>=2)break;shots.push(S)}
 let t=4.6;const legs=[],gapOf=d=>Math.max(2.6,Math.min(6,1.8+d/650));   // flying time between places grows with the distance
 for(let S of shots){const prev=legs[legs.length-1];
  if(S.path){const P=S.path.map(q=>V(q[0],G(q[0],q[2])+q[1],q[2])),Lk=S.look.map(q=>V(q[0],G(q[0],q[2])+q[1],q[2]));
   if(prev)t=prev.t1+gapOf(prev.p1.distanceTo(P[0]));
   legs.push({S,t0:t,p0:P[0],p1:P[P.length-1],l0:Lk[0],l1:Lk[Lk.length-1]});P.forEach((p,i)=>add(t+i*2.2,p,()=>Lk[i],S.cap));legs[legs.length-1].t1=t+(P.length-1)*2.2}
  else{const est=prev?prev.t1+4:t;if(S.prep){try{S.prep(est+1.2)}catch(e){console.warn('intro prep',e)}}const c=S.c(),C=V(c[0],c[1],c[2]),look=S.cr?()=>{const q=S.c();return V(q[0],q[1],q[2])}:()=>C;
   const at=a=>{const x=C.x+Math.sin(a)*S.r,z=C.z+Math.cos(a)*S.r;return V(x,Math.max(G(x,z)+3,C.y)+S.h,z)};
   if(S.clear&&typeof pushOutB==='function'){let best=S.a,bs=-1;for(let k=0;k<12;k++){const aa=S.a+k*.5236;let ok=0;for(let q=0;q<=4;q++){const x=C.x+Math.sin(aa+S.sw*q/4)*S.r,z=C.z+Math.cos(aa+S.sw*q/4)*S.r;if(!pushOutB(x,z,8))ok++}if(ok>bs){bs=ok;best=aa}if(ok===5)break}S={...S,a:best}}
   if(prev){t=prev.t1+gapOf(prev.p1.distanceTo(at(S.a)));if(S.prep){try{S.prep(t+1.2)}catch(e){}}}
   legs.push({S,t0:t,p0:at(S.a),p1:at(S.a+S.sw),l0:C,l1:C});add(t,at(S.a),look,S.cap);add(t+2.2,at(S.a+S.sw/2),look,S.cap);add(t+4.4,at(S.a+S.sw),look,S.cap);legs[legs.length-1].t1=t+4.4}}
 // the drop: from the top to high above the first landmark
 if(legs[0]){const p=legs[0].p0;K.splice(2,0,{t:2.8,p:V(p.x*.7,Math.max(260,H*.18),p.z*.7+60),l:()=>legs[0].l0,cap:''})}
 // between the landmarks: up and across
 for(let i=1;i<legs.length;i++){const a=legs[i-1],b=legs[i],m=a.p1.clone().lerp(b.p0,.5);m.y=Math.max(a.p1.y,b.p0.y)+Math.min(260,40+a.p1.distanceTo(b.p0)*.12);
  const la=a.l1,lb=b.l0;add((a.t1+b.t0)/2,m,()=>la.clone().lerp(lb,.5),'')}
 // the end: come in behind the player and down into the normal camera
 const back=(typeof chase!=='undefined'?chase.walkBehind:0),last=legs.length?legs[legs.length-1]:null;
 const end1=V(tx+Math.sin(back)*70,ty+45,tz+Math.cos(back)*70),te=last?last.t1+gapOf(last.p1.distanceTo(end1)):4.6;
 if(last){const m=last.p1.clone().lerp(end1,.5);m.y=Math.max(last.p1.y,end1.y)+Math.min(220,30+last.p1.distanceTo(end1)*.1);add((last.t1+te)/2,m,()=>last.l1.clone().lerp(V(tx,ty,tz),.5),'')}
 add(te,end1,()=>V(tx,ty,tz),'');add(te+2.4,V(tx+Math.sin(back)*12,ty+5,tz+Math.cos(back)*12),()=>V(tx,ty,tz),'');t=te+2.4-3.6;
 K.sort((a,b)=>a.t-b.t);introTangents(K);I.K=K;I.dur=t+3.6;I.picks=shots.map(s=>s.cap);
}
function introAt(t){const K=INTRO.K;let i=0;while(i<K.length-2&&K[i+1].t<=t)i++;
 const b=K[i],c=K[Math.min(K.length-1,i+1)],T=Math.max(.001,c.t-b.t),u=Math.max(0,Math.min(1,(t-b.t)/T)),u2=u*u,u3=u2*u;
 // a monotone cubic (Fritsch-Carlson) through the keys in time: smooth, and never overshoots below the ground
 const h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2,p=new THREE.Vector3();
 for(const ax of ['x','y','z'])p[ax]=h00*b.p[ax]+h10*T*b.v[ax]+h01*c.p[ax]+h11*T*c.v[ax];
 const sm=u*u*(3-2*u),l=b.l().lerp(c.l(),sm);return {p,l,cap:u<.5?b.cap:c.cap}}
function introTangents(K){const n=K.length;for(const k of K)k.v=new THREE.Vector3();
 for(const ax of ['x','y','z']){const d=[];for(let i=0;i<n-1;i++)d.push((K[i+1].p[ax]-K[i].p[ax])/Math.max(.001,K[i+1].t-K[i].t));
  for(let i=0;i<n;i++){let m;if(i===0)m=0;else if(i===n-1)m=0;else if(d[i-1]*d[i]<=0)m=0;else m=(d[i-1]+d[i])/2;K[i].v[ax]=m}
  for(let i=0;i<n-1;i++){if(d[i]===0){K[i].v[ax]=K[i+1].v[ax]=0;continue}const a=K[i].v[ax]/d[i],b=K[i+1].v[ax]/d[i],r=a*a+b*b;if(r>9){const tt=3/Math.sqrt(r);K[i].v[ax]=tt*a*d[i];K[i+1].v[ax]=tt*b*d[i]}}}}
function introCam(dt,tx,ty,tz){const I=INTRO;if(I.t<0||I.t>=I.dur)return;I.t+=Math.min(dt,.05);
 if(I.far==null){I.far=pcam.far;I.near=pcam.near;I.fn=scene.fog.near;I.ff=scene.fog.far;try{introPlan(tx,ty,tz)}catch(e){console.warn('intro',e);I.t=I.dur;return}console.log('flyover',JSON.stringify(I.picks))}
 const fp=pcam.position.clone();I.fq.copy(pcam.quaternion);
 const A=introAt(Math.min(I.t,I.dur)),h=Math.max(4,A.p.y-Math.max(0,heightAt(A.p.x,A.p.z)));I.cap=A.cap;
 pcam.near=Math.max(I.near,Math.min(20,h/200));pcam.far=Math.max(I.far,h*1.6,A.p.distanceTo(A.l)*1.6);pcam.updateProjectionMatrix();
 scene.fog.near=Math.max(I.fn,h*1.2);scene.fog.far=Math.max(I.ff,h*3);
 I.p.copy(A.p);const dir=A.l.clone().sub(A.p),flat=Math.hypot(dir.x,dir.z)/Math.max(.001,dir.length());
 const up=new THREE.Vector3(0,0,-1).lerp(new THREE.Vector3(0,1,0),Math.min(1,flat*4)).normalize();I.m.lookAt(I.p,A.l,up);I.q.setFromRotationMatrix(I.m);
 if(ISL.seaFly)ISL.seaFly.value=Math.max(0,Math.min(1,(h-80)/140));
 const k=(I.t-(I.dur-2))/2,w=k<=0?0:Math.pow(Math.min(1,k),1.5);pcam.position.copy(I.p).lerp(fp,w);pcam.quaternion.copy(I.q).slerp(I.fq,w);
 if(I.t>=I.dur){I.cap='';if(ISL.seaFly)ISL.seaFly.value=0;pcam.far=I.far;pcam.near=I.near;pcam.updateProjectionMatrix();scene.fog.near=I.fn;scene.fog.far=I.ff}}
//@@ 1320 welcome sign
/* WELCOME: a big "Welcome to Boracay" sign over the opening fly-down, fading in and out with it */
(()=>{const st=document.createElement('style');st.textContent='#welcome{position:fixed;left:0;right:0;top:40%;z-index:40;text-align:center;pointer-events:none;opacity:0;transition:opacity .9s ease,transform 1.2s ease;transform:scale(.92)}#welcome.on{opacity:1;transform:scale(1)}#welcome b{display:inline-block;font:900 clamp(34px,min(9vw,13vh),96px)/1 system-ui;color:#ffd34d;letter-spacing:.02em;text-shadow:0 4px 0 #c2366e,0 8px 0 #1b1622,0 0 30px rgba(0,0,0,.45);-webkit-text-stroke:2px #1b1622;padding:0 .3em}html.flying #hud,html.flying #mob,html.flying #crimeHud,html.flying #mmap,html.flying #sfxBtn,html.flying #toast{opacity:0!important;pointer-events:none}#hud,#mob,#crimeHud,#mmap,#sfxBtn{transition:opacity .7s ease}#introCap{position:fixed;left:0;right:0;bottom:12%;z-index:40;text-align:center;pointer-events:none;opacity:0;transition:opacity .6s ease;font:900 clamp(20px,min(5vw,7vh),46px)/1 system-ui;color:#fffaf0;letter-spacing:.04em;text-shadow:0 3px 0 #1b1622,0 0 18px rgba(0,0,0,.55);-webkit-text-stroke:1px #1b1622}#introCap.on{opacity:1}#welcome small{display:block;margin-top:.5em;font:800 clamp(14px,min(3.2vw,4.5vh),30px) system-ui;color:#fffaf0;text-shadow:0 2px 0 #1b1622,0 0 12px rgba(0,0,0,.6);letter-spacing:.25em}';document.head.appendChild(st);
 const el=document.createElement('div');el.id='welcome';el.innerHTML='<b>Welcome to Boracay</b>';document.body.appendChild(el);let shown=false;
 const cap=document.createElement('div');cap.id='introCap';document.body.appendChild(cap);
 const iv=setInterval(()=>{if(typeof INTRO==='undefined')return;const on=INTRO.t>=.4&&INTRO.t<Math.min(4.2,INTRO.dur-1.2);
  document.documentElement.classList.toggle('flying',INTRO.t>=0&&INTRO.t<INTRO.dur-1.3);{const c=INTRO.t>=0&&INTRO.t<INTRO.dur-1?INTRO.cap||'':'';if(cap.dataset.c!==c){cap.dataset.c=c;if(c)cap.textContent=c}cap.classList.toggle('on',!!c);if(shown&&INTRO.t>=INTRO.dur)cap.remove()}el.classList.toggle('on',on);if(on)shown=true;if(INTRO.t>=INTRO.dur){el.classList.remove('on');setTimeout(()=>{el.remove();cap.remove()},1500);clearInterval(iv)}},100)})();
