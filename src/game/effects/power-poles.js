// Power poles, live wires, blackouts and electrocution.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1110 POLES, BLACKOUT, poleInst, poleCollider, spanHide, spanShape, spanDown, poleFallPose, poleSparks, …
/* ---------- power poles: knocked over by a vehicle (25 km/h and up; trucks, vans and SUVs from about 16 km/h), a blast or a fire
   next to them. The spans to the neighbouring poles come down with the pole and stay live for 60-90 s: blue-white sparks, arcs,
   a buzz and a crackle, and now and then a flash on the ground (one pooled ground glow). Anyone on foot within 2.5 m of a live
   wire on the ground (3.3 m in the wet) is electrocuted: people, police, dogs, horses and the player. Inside a vehicle you are
   safe; getting out next to a live wire is not. The circuit the pole was on (poles chained by their spans, cut into runs of about
   200 m) loses power: BLACKOUT keeps the dark areas for the night-time lighting to read (there is no night yet):
     BLACKOUT.isDark(x,z)  true where the power is off
     BLACKOUT.light(x,z)   1 lit, 0 dark, flickering as it goes out and as it comes back (multiply window / lamp / neon glow by it)
     BLACKOUT.dark(i)      building ISL.bl[i] has no power;  BLACKOUT.list()  the areas;  BLACKOUT.on(fn)  called on every change
   Power comes back after 5 minutes of game time ("Power restored" if you are close) or on a respawn; a crew puts the pole back
   up once you are well away. Nothing runs per frame until a pole is down. ---------- */
var POLES={list:[],spans:[],w0:0,grid:null,ready:false,im:[null,null],geo:[null,null],wires:null,circ:[],
 fall:[],down:[],live:[],zap:[],stats:{down:0,zapped:0},fireT:1,chkT:0,buzzT:0,scT:0,repT:2,lT:0,told:false,light:null,arc:null,wm:null,arcQ:[],pz:null,cin:null,ov:null,
 W:{n:'Live wire',k:'wire',dmg:100},_q:new THREE.Quaternion(),_v:new THREE.Vector3(),_a:new THREE.Vector3(),
 OFF:[[-1.05,8.55],[0,8.55],[1.05,8.55],[.3,6.6],[-.3,6.6]],
 /* from buildDetails: each pole as it is placed, then each span as its cables are slung (wires[w0..w1]) */
 add(T,li,x,y,z,dx,dz){this.list.push({T,li,x,y,z,dx,dz,yaw:Math.atan2(-dz,dx)+Math.PI/2,sp:[],down:0,heat:0,f:null,c:-1})},
 span(w1){const n=this.list.length;if(n<2)return;const a=this.list[n-2],b=this.list[n-1],s={a,b,w0:this.w0,w1,line:null,live:false,until:0,pts:[],box:[0,0,0,0],L0:null,orig:null,kc:0,scT:0,kills:0,acc:0};
  this.spans.push(s);a.sp.push(s);b.sp.push(s)},
 /* a grid for lookups and the circuits, the first time anything needs them */
 prep(){if(this.ready)return;this.ready=true;const G=this.grid=new Map();
  for(const p of this.list){const k=Math.floor(p.x/16)*100000+Math.floor(p.z/16);(G.get(k)||G.set(k,[]).get(k)).push(p)}
  let id=0;for(const p of this.list){if(p.c>=0||p.sp.some(s=>s.b===p))continue;
   let q=p,run=0;this.circ[id]=[];while(q){q.c=id;this.circ[id].push(q);const s=q.sp.find(s=>s.a===q);if(!s)break;run+=Math.hypot(s.b.x-q.x,s.b.z-q.z);if(run>200){run=0;id++;this.circ[id]=[]}q=s.b}id++}
  for(const p of this.list)if(p.c<0){p.c=id;this.circ[id++]=[p]}},
 near(x,z,r,fn){if(!this.ready)this.prep();const G=this.grid;for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++){const L=G.get(i*100000+j);if(L)for(const p of L)if(Math.abs(p.x-x)<r&&Math.abs(p.z-z)<r&&Math.hypot(p.x-x,p.z-z)<r)fn(p)}},
 /* where cable k leaves pole p (standing, or as it lies now) */
 end(p,k,out,stand){const o=this.OFF[k];this._v.set(-p.dz*o[0],o[1],p.dx*o[0]);if(p.f&&!stand)this._v.applyQuaternion(p.f.q);out[0]=p.x+this._v.x;out[1]=p.y+this._v.y;out[2]=p.z+this._v.z;return out}
};
var BLACKOUT={areas:[],bl:new Set(),ver:0,fns:[],
 light(x,z){let v=1;for(const a of this.areas){if(Math.abs(x-a.x)>a.r||Math.abs(z-a.z)>a.r)continue;let inA=false;for(const c of a.c)if((x-c[0])*(x-c[0])+(z-c[1])*(z-c[1])<c[2]*c[2]){inA=true;break}if(!inA)continue;
   const e=t-a.t0;let k=0;if(e<1.6)k=Math.sin(e*41)+Math.sin(e*17)>.6-e*.5?1:0;if(a.back!=null){const u=t-a.back;k=u>1.2?1:Math.sin(u*37)+Math.sin(u*13)>.9-u?1:0}v=Math.min(v,k)}return v},
 isDark(x,z){return this.light(x,z)<.5},
 dark(i){return this.bl.has(i)},
 list(){return this.areas.map(a=>({id:a.id,x:a.x,z:a.z,r:a.r,circles:a.c.length,buildings:a.bl.length,since:a.t0,until:a.until,restoring:a.back!=null}))},
 on(fn){this.fns.push(fn)},
 emit(){this.ver++;this.bl.clear();for(const a of this.areas)for(const i of a.bl)this.bl.add(i);for(const f of this.fns)try{f(this)}catch(e){console.error(e)}},
 /* a pole down: its circuit goes dark (60 m around each of its poles) and everything within 120 m of the pole */
 cut(p){const c=POLES.circ[p.c]||[p];let a=this.areas.find(q=>q.id===p.c);
  if(!a){a={id:p.c,x:p.x,z:p.z,r:0,c:[],bl:[],t0:t,until:0,back:null};this.areas.push(a);for(const q of c)a.c.push([q.x,q.z,60])}
  a.c.push([p.x,p.z,120]);a.until=t+300;a.back=null;
  let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const q of a.c){x0=Math.min(x0,q[0]-q[2]);x1=Math.max(x1,q[0]+q[2]);z0=Math.min(z0,q[1]-q[2]);z1=Math.max(z1,q[1]+q[2])}
  a.x=(x0+x1)/2;a.z=(z0+z1)/2;a.r=Math.max(x1-x0,z1-z0)/2;
  const S=new Set(a.bl);if(ISL.grid&&ISL.bl)for(const q of a.c){const r=q[2];for(let i=Math.floor((q[0]-r)/32);i<=Math.floor((q[0]+r)/32);i++)for(let j=Math.floor((q[1]-r)/32);j<=Math.floor((q[1]+r)/32);j++){const L=ISL.grid.get(i*100000+j);if(L)for(const b of L){if(S.has(b))continue;const B=ISL.bl[b],cx=(B.x0+B.x1)/2,cz=(B.z0+B.z1)/2;if((cx-q[0])*(cx-q[0])+(cz-q[1])*(cz-q[1])<r*r)S.add(b)}}}
  a.bl=[...S];p.area=a;this.emit()},
 step(){let ch=false;for(let i=this.areas.length-1;i>=0;i--){const a=this.areas[i];
   if(a.back==null&&t>=a.until){a.back=t;if(Math.hypot(focus.x-a.x,focus.z-a.z)<a.r+60)toast('Power restored',1.8);ch=true}
   else if(a.back!=null&&t-a.back>1.3){this.areas.splice(i,1);ch=true}}if(ch)this.emit()},
 clear(){if(!this.areas.length)return;this.areas.length=0;this.emit()}
};
/* the pole's instance in the street props: hidden while it lies on the ground (works before and after the prop culling takes over) */
function poleInst(p,show){const im=POLES.im[p.T];if(!im)return;const e=im.userData.pc,A=e?e.src:im.instanceMatrix.array,o=p.li*16;
 if(!p.m0)p.m0=Array.from(A.slice(o,o+16));
 if(show)for(let k=0;k<16;k++)A[o+k]=p.m0[k];else for(const k of [0,1,2,4,5,6,8,9,10])A[o+k]=0;
 if(e)PROPCULL.lx=1e9;else im.instanceMatrix.needsUpdate=true}
function poleCollider(p,on){
 if(!p.cc){p.cc=[];const C=ISL.circ;if(C)for(let i=Math.floor((p.x-4)/32);i<=Math.floor((p.x+4)/32);i++)for(let j=Math.floor((p.z-4)/32);j<=Math.floor((p.z+4)/32);j++){const L=C.get(i*100000+j);if(L)for(const c of L)if(c[0]===p.x&&c[1]===p.z)p.cc.push([c,c[2]])}}
 for(const q of p.cc)q[0][2]=on?q[1]:-100}
/* the original cables of a span: folded to nothing while the span is down */
function spanHide(s,hide){const g=POLES.wires&&POLES.wires.geometry;if(!g)return;const A=g.attributes.position.array;
 if(!s.orig)s.orig=A.slice(s.w0,s.w1);
 if(hide)for(let i=s.w0;i<s.w1;i+=3){A[i]=s.orig[0];A[i+1]=s.orig[1];A[i+2]=s.orig[2]}else A.set(s.orig,s.w0);
 g.attributes.position.needsUpdate=true}
/* a downed span: five cables from end to end, slack ones sagging to the ground, over-stretched ones snapped (each half lies on the
   ground from its pole). Writes the line and the points of the cables on the ground (the live part) */
function spanShape(s){const P=POLES,A=[0,0,0],B=[0,0,0],pos=s.line.geometry.attributes.position.array,pts=s.pts;pts.length=0;let w=0;
 const V=(x,y,z)=>{const g=gy(x,z)+.05;if(y<g)y=g;if(y<g+.7)pts.push(x,z);return[x,y,z]};
 const seg=(a,b)=>{pos[w++]=a[0];pos[w++]=a[1];pos[w++]=a[2];pos[w++]=b[0];pos[w++]=b[1];pos[w++]=b[2]};
 const piece=(E,ux,uz,len,side)=>{const g=gy(E[0],E[2])+.05,H=E[1]-g;let prev=V(E[0],E[1],E[2]);
  for(let j=1;j<=6;j++){const q=j/6;let x,y,z;
   if(len<=H+.3){x=E[0]+ux*.25*q;z=E[2]+uz*.25*q;y=E[1]-len*q}
   else{const r=len-H,f=Math.max(0,(q-.2)/.8),c=Math.sin(f*2.6)*.6*side;x=E[0]+ux*(.4+r*f)-uz*c;z=E[2]+uz*(.4+r*f)+ux*c;y=q<.2?E[1]-H*q/.2:g}
   const v=V(x,y,z);seg(prev,v);prev=v}};
 for(let k=0;k<5;k++){P.end(s.a,k,A);P.end(s.b,k,B);const L0=s.L0[k],dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],d=Math.hypot(dx,dy,dz);
  if(d>L0+.3){const h=Math.hypot(dx,dz)||1,ux=dx/h,uz=dz/h;piece(A,ux,uz,L0*.5,k&1?1:-1);piece(B,-ux,-uz,L0*.5,k&1?-1:1)}
  else{const h=Math.max(.9,.5*Math.sqrt(Math.max(0,L0*L0-d*d)));let prev=V(A[0],A[1],A[2]);
   for(let j=1;j<=12;j++){const q=j/12,v=V(A[0]+dx*q,A[1]+dy*q-h*Math.sin(q*Math.PI),A[2]+dz*q);seg(prev,v);prev=v}}}
 s.line.geometry.attributes.position.needsUpdate=true;s.line.geometry.computeBoundingSphere();
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let i=0;i<pts.length;i+=2){x0=Math.min(x0,pts[i]);x1=Math.max(x1,pts[i]);z0=Math.min(z0,pts[i+1]);z1=Math.max(z1,pts[i+1])}
 s.box[0]=x0;s.box[1]=z0;s.box[2]=x1;s.box[3]=z1}
function spanDown(s){const P=POLES;
 if(!s.L0){const A=[0,0,0],B=[0,0,0];s.L0=[];for(let k=0;k<5;k++){P.end(s.a,k,A,true);P.end(s.b,k,B,true);s.L0.push(Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])*1.004)}}
 if(!s.line){spanHide(s,true);if(!P.wm)P.wm=P.wires?P.wires.material:new THREE.LineBasicMaterial({color:'#17141c'});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(5*12*6),3));s.line=new THREE.LineSegments(g,P.wm);scene.add(s.line)}
 s.live=true;s.line.visible=true;s.until=Math.max(s.until,t+60+Math.random()*30);s.kills=0;if(P.live.indexOf(s)<0)P.live.push(s);spanShape(s)}
function poleFallPose(p){const f=p.f;POLES._a.set(f.ax,0,f.az);f.q.setFromAxisAngle(POLES._a,f.th);POLES._q.setFromAxisAngle(_up,p.yaw);f.m.quaternion.multiplyQuaternions(f.q,POLES._q)}
/* blue-white sparks */
function poleSparks(x,y,z,n,up){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=1+Math.random()*(up?4:2.5);dmgFx(x,y,z,Math.cos(a)*s,(up||1)*(1+Math.random()*2.5),Math.sin(a)*s,.2+Math.random()*.35,.12,.03,.95,.98,1,.4,.65,1,1)}}
/* knock pole p over, falling along (dx,dz) */
function poleTopple(p,dx,dz,why){
 if(p.down||where!=='island'||!DMG.ready)return;POLES.prep();p.down=1;POLES.stats.down++;POLES.down.push(p);
 const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
 poleCollider(p,false);poleInst(p,false);
 const m=new THREE.Mesh(POLES.geo[p.T],kitMat);m.castShadow=true;m.position.set(p.x,p.y,p.z);scene.add(m);
 p.f={m,ax:dz,az:-dx,th:.04,w:.35,q:new THREE.Quaternion(),hit:false};poleFallPose(p);POLES.fall.push(p);
 for(const s of p.sp)spanDown(s);
 BLACKOUT.cut(p);
 for(let i=0;i<8;i++)dmgFx(p.x+dmgRnd(1),p.y+.3+Math.random(),p.z+dmgRnd(1),dmgRnd(2),.6+Math.random(),dmgRnd(2),1+Math.random()*.6,.3,.9,.62,.58,.52,.75,.72,.66,-.4);
 poleSparks(p.x,p.y+8.4,p.z,14,1.2);
 if(typeof SFX!=='undefined'&&SFX.P&&SFX.P.snap)try{SFX.P.snap(p.x,p.z)}catch(_){}
 if(typeof scare==='function')scare(p.x,p.z,30,20,10);
 
 poleFxInit()}
/* the flash: a real point light would recompile every lit material the first time (a half-second freeze, worse on phones) and
   cost every pixel after that, so it is a glow instead: an additive pool of light on the ground and a flare, one of each, reused */
function poleGlowMake(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);
 const tx=new THREE.CanvasTexture(c),g=new THREE.Group(),dm=new THREE.MeshBasicMaterial({map:tx,color:'#cfe6ff',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});
 const disc=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),dm);disc.scale.setScalar(10);disc.renderOrder=4;
 const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,color:'#e8f4ff',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));fl.scale.setScalar(3.2);fl.renderOrder=5;
 dm.userData.noCut=1;g.add(disc,fl);g.intensity=0;g.color=new THREE.Color('#cfe6ff');g.disc=disc;g.fl=fl;g.visible=false;g.frustumCulled=false;return g}
function poleGlow(){const g=POLES.light;if(!g)return;const k=Math.min(1,g.intensity/5);g.visible=k>.01;if(!g.visible)return;
 g.disc.position.y=gy(g.position.x,g.position.z)+.07-g.position.y;g.disc.material.opacity=k*.9;g.disc.material.color.copy(g.color);g.disc.scale.setScalar(7+k*5);
 g.fl.material.opacity=k;g.fl.material.color.copy(g.color);g.fl.scale.setScalar(1.6+k*2.4)}
/* the glow and the arcs exist from the start, drawn at nothing while the island loads, so their shaders are ready (no stall when the
   first pole goes over) */
function poleFxInit(){if(POLES.light||typeof scene==='undefined')return;const l=POLES.light=poleGlowMake();l.visible=true;l.position.set(0,-50,0);scene.add(l);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(8*5*6),3));g.setDrawRange(0,2);
 const a=POLES.arc=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#ffffff'}));a.frustumCulled=false;a.visible=true;a.position.y=-50;scene.add(a);
 const once=(o,f)=>{o.onAfterRender=function(){this.onAfterRender=function(){};f()}};
 l.disc.frustumCulled=l.fl.frustumCulled=false;once(l.disc,()=>{if(!POLES.down.length)l.visible=false});once(a,()=>{a.position.y=0;if(!POLES.down.length)a.visible=false})}
try{poleFxInit()}catch(e){console.warn('poles fx',e)}
/* the player's vehicle, from dmgPre (before the move): a pole in the way at speed goes over; light vehicles lose most of their speed */
function poleCar(dt){
 if(!car.driving||!POLES.list.length)return;const sp=Math.hypot(car.vx,car.vz);if(sp<4.4)return;const M=DMG_M[car.type];if(!(M>=.4))return;
 const heavy=M>=1.6;if(sp<(heavy?4.4:6.9))return;
 const P=car.P,fx=car.vx/sp,fz=car.vz/sp,R=P.len/2+sp*dt+.8;
 POLES.near(car.x,car.z,R+1,p=>{if(p.down)return;const dx=p.x-car.x,dz=p.z-car.z,al=dx*fx+dz*fz,lt=Math.abs(-dx*fz+dz*fx);if(al<P.len/2-1.4||al>R||lt>P.wid/2+.45)return;
  poleTopple(p,fx,fz,'car');
  if(heavy&&sp>9){car.vx*=.82;car.vz*=.82;dmgHit(car,6+Math.random()*5)}else{const k=heavy?.6:.32;car.vx*=k;car.vz*=k;dmgHit(car,12+sp*2.2)}
  dmgSpark(p.x,p.y+.8,p.z,10);DMG.shake=Math.max(DMG.shake,heavy?.35:.6);
  if(typeof SFX!=='undefined'&&SFX.play)try{SFX.play('crash')}catch(_){}})}
/* a blast throws over every pole within 6.5 m */
if(typeof DMG!=='undefined'&&DMG.on)DMG.on('boom',(x,z)=>{if(!POLES.list.length||where!=='island')return;POLES.near(x,z,6.5,p=>{if(!p.down)poleTopple(p,p.x-x+dmgRnd(.2),p.z-z+dmgRnd(.2),'boom')})});
/* fire: a pole next to a burning vehicle or building for about 6 s goes over (checked once a second) */
function polesFire(){if(!POLES.list.length||where!=='island'||!DMG.ready)return;const F=[];
 if(car.spawned&&car.burnT!=null)F.push(car.x,car.z,3.5);
 for(const v of VEH)if(v&&v.burnT!=null&&v.mode!=='wreck')F.push(v.x,v.z,3.5);
 for(const w of DMG.wrecks)if(w&&w.smoke>18)F.push(w.x,w.z,4);
 for(const o of BFIRE.on)if(o.t>6&&o.B)F.push(o.x,o.z,Math.max(o.B.x1-o.B.x0,o.B.z1-o.B.z0)*.5+5);
 for(let i=0;i<F.length;i+=3){const x=F[i],z=F[i+1];POLES.near(x,z,F[i+2],p=>{if(p.down)return;if(++p.heat>=6)poleTopple(p,p.x-x+dmgRnd(.3),p.z-z+dmgRnd(.3),'fire')})}}
/* electrocution */
function wireNear(s,x,z,r){const b=s.box;if(x<b[0]-r||x>b[2]+r||z<b[1]-r||z>b[3]+r)return false;const P=s.pts,r2=r*r;for(let i=0;i<P.length;i+=2){const dx=P[i]-x,dz=P[i+1]-z;if(dx*dx+dz*dz<r2)return true}return false}
const wireR=(x,z)=>islandElev(x,z)<.15?3.3:2.5;
const poleSfx=(n,...a)=>{if(typeof SFX!=='undefined'&&SFX.P&&SFX.P[n])try{SFX.P[n](...a)}catch(_){}};
/* the big scene. Up to 6 people at a time get all of it: 1.5-2 s jolting on the wire in arcs and sparks, then they go up in
   flames and run zig-zagging and screaming for 4-6 s, trailing fire and smoke, then drop as a charred body. Past 6 they jolt and drop. */
function zapActor(a){if(!a||a.zap||a.rag||a.st==='down')return;a.zap=1;a.spd=0;
 const full=POLES.zap.filter(e=>e.full&&e.ph<2).length<6;
 POLES.zap.push({a,t:0,x:a.x,z:a.z,full:true,fx:a.dx||0,fz:a.dz||1,ph:0,jt:2.2+Math.random()*.6,ft:.7+Math.random()*.4,dx:0,dz:0,turn:0,scr:0,zt:0,ct:0});POLES.stats.zapped++;
 crime(a.cop?'copmurder':'murder',a.x,a.z,{victim:a});poleSfx('zap',a.x,a.z,1.4)}
/* charred: the ragdoll figure in a dark copy of its material (put back when the figure goes back to the pool) */
if(typeof RAG!=='undefined'&&RAG.free){const f0=RAG.free;RAG.free=function(r){if(r&&r.__mat){r.rig.mesh.material=r.__mat;r.__mat=null}return f0.apply(this,arguments)}}
function poleChar(k){if(!k||k===1||!k.m||!k.m.rig)return;const me=k.m.rig.mesh,m0=me.material;if(k.m.__mat||Array.isArray(m0))return;
 const C=POLES.chars||(POLES.chars=new Map());let m=C.get(m0);if(!m){m=m0.clone();m.onBeforeCompile=m0.onBeforeCompile;m.customProgramCacheKey=m0.customProgramCacheKey;if(m.color)m.color.multiplyScalar(.22);C.set(m0,m)}   /* same shader (the rig's skinning), so no new program to compile */k.m.__mat=m0;me.material=m}
function zapDown(e,a,burnt){const ux=burnt?e.dx:dmgRnd(1),uz=burnt?e.dz:dmgRnd(1),s0=splat;
 if(a.st!=='down'){splat=function(){};try{knockDown(a,ux,uz)}finally{splat=s0}CRIME.emit('hit',a,POLES.W)}
 if(!a.rag&&typeof RAG!=='undefined')RAG.start(a,ux*(burnt?3.2:1.6),uz*(burnt?3.2:1.6),burnt?3:1.5,burnt?2:3.4);
 e.k=a.rag||1;e.ph=2;e.t=0;e.burnt=burnt;if(burnt)poleChar(e.k);
 poleSparks(a.x,gy(a.x,a.z)+.8,a.z,burnt?4:12,1.2);
 {const j=DMG.scN++%24;DMG._p.set(a.x,gy(a.x,a.z)+.04,a.z);DMG._q.setFromAxisAngle(_up,Math.random()*6.28);DMG._s.set(.9,1,.7);DMG.sc.setMatrixAt(j,DMG._m.compose(DMG._p,DMG._q,DMG._s));DMG.sc.count=Math.min(24,Math.max(DMG.sc.count,j+1));DMG.sc.instanceMatrix.needsUpdate=true}}
/* 2.12 LIMBS (Kareem): electrocuted people burst into pieces. Six charred blocks (head, body, arms, legs) fly out with a crack
   and a puff, spin, trail smoke and embers, bounce and skid to a stop on the ground, then sink away after ~25 s (up to 60 at once) */
var LIMBS={list:[],geo:null,mat:null,
 init(){if(this.geo)return;const B=(x,y,z)=>new THREE.BoxGeometry(x,y,z);this.geo=[B(.32,.32,.32),B(.44,.56,.26),B(.13,.5,.13),B(.13,.5,.13),B(.16,.58,.16),B(.16,.58,.16)];
  this.mat=[new THREE.MeshLambertMaterial({color:0x2b2420,emissive:0x3a1404}),new THREE.MeshLambertMaterial({color:0x3b2c24,emissive:0x2a0c02}),new THREE.MeshLambertMaterial({color:0x1d1916})]},
 burst(x,y,z){this.init();const R=Math.random;poleSfx('zap',x,z,1.8);poleSfx('thud',x,z,1);DMG.shake=Math.max(DMG.shake,.25*Math.max(0,1-Math.hypot(focus.x-x,focus.z-z)/40));
  for(let q=0;q<14;q++)dmgFire(x+dmgRnd(.5),y+.4+R()*1.4,z+dmgRnd(.5),1.2);for(let q=0;q<6;q++)dmgSmoke(x+dmgRnd(.6),y+1,z+dmgRnd(.6),true,1.1);poleSparks(x,y+1,z,26,1.8);
  const H=[1.55,1.05,1.1,1.1,.45,.45];
  for(let k=0;k<6;k++){const m=new THREE.Mesh(this.geo[k],this.mat[k===1?1:k===0?0:2]);m.castShadow=true;const a=R()*6.283,sp=3.5+R()*5.5;
   m.position.set(x+Math.sin(a)*.2,y+H[k],z+Math.cos(a)*.2);m.rotation.set(R()*6,R()*6,R()*6);scene.add(m);
   this.list.push({m,vx:Math.sin(a)*sp,vz:Math.cos(a)*sp,vy:4+R()*6+(k===0?2:0),wx:dmgRnd(14),wy:dmgRnd(14),wz:dmgRnd(14),t:0,rest:false,hh:k===1?.13:k===0?.16:.07,st:0});
   if(this.list.length>60){const o=this.list.shift();scene.remove(o.m)}}},
 step(dt){const L=this.list;for(let i=L.length-1;i>=0;i--){const p=L[i],m=p.m;p.t+=dt;
   if(!p.rest){p.vy-=18*dt;let nx=m.position.x+p.vx*dt,nz=m.position.z+p.vz*dt;if(blocked(nx,nz)){p.vx*=-.4;p.vz*=-.4;nx=m.position.x;nz=m.position.z}m.position.x=nx;m.position.z=nz;m.position.y+=p.vy*dt;
    m.rotation.x+=p.wx*dt;m.rotation.y+=p.wy*dt;m.rotation.z+=p.wz*dt;const g=gy(nx,nz)+p.hh;
    if(m.position.y<g){m.position.y=g;if(Math.abs(p.vy)>2.2){p.vy=-p.vy*.32;p.vx*=.6;p.vz*=.6;p.wx*=.5;p.wy*=.5;p.wz*=.5}else{p.rest=true;m.rotation.x=Math.round(m.rotation.x/1.5708)*1.5708;m.rotation.z=Math.round(m.rotation.z/1.5708)*1.5708}}
    if(p.t<2&&(p.st-=dt)<=0){p.st=.12;dmgSmoke(m.position.x,m.position.y,m.position.z,true,.4)}}
   else if(p.t<6&&Math.random()<dt*1.5)dmgSmoke(m.position.x,m.position.y+.1,m.position.z,true,.35);
   if(p.t>25){m.position.y-=dt*.2;if(p.t>27){scene.remove(m);L.splice(i,1)}}}}};
/* a person (FIGHT actor) blown apart: gone from the street, pieces everywhere */
function zapBurst(a){try{LIMBS.burst(a.x,gy(a.x,a.z),a.z)}catch(e){console.warn('limbs',e)}a.st='down';a.hp=0;a.gone=1;if(a.cop)a.dead=true;
 if(a.cop&&typeof dropCop==='function')dropCop(a);else{const i=FIGHT.actors.indexOf(a);if(i>=0)FIGHT.actors.splice(i,1)}CRIME.emit('hit',a,POLES.W)}
function zapStep(dt){const Z=POLES.zap,R=Math.random;
 for(let i=Z.length-1;i>=0;i--){const e=Z[i];e.t+=dt;
  if(e.a){const a=e.a,y0=gy(e.x,e.z);
   if(e.ph<2&&(a.st==='down'||a.rag)){e.burnt=e.ph===1;e.k=a.rag||1;e.ph=2;e.t=0;if(e.burnt)poleChar(e.k)}
   if(e.ph===0){a.x=e.x+dmgRnd(.16);a.z=e.z+dmgRnd(.16);a.spd=0;a.st='calm';{const w=dmgRnd(.35),c=Math.cos(w),sn=Math.sin(w);a.dx=e.fx*c-e.fz*sn;a.dz=e.fx*sn+e.fz*c}   /* 2.14 (Kareem): rigid on the spot, shaking hard, then the burst */
    if(R()<.9)poleSparks(a.x,y0+.3+R()*1.5,a.z,e.full?3:2);
    if(e.full){POLES.arcQ.push(a.x,y0,a.z);if((e.zt-=dt)<=0){e.zt=.15+R()*.25;poleSfx('zap',a.x,a.z,1.1)}}
    if(e.t>=e.jt){if(!/[?&]nolimbs\b/.test(location.search)){zapBurst(a);Z.splice(i,1);continue}   /* 2.12: blown apart */
     if(e.full){e.ph=1;e.t=0;
      /* run away from the wire: away from the middle of the nearest live span */
      let bx=e.x+dmgRnd(2),bz=e.z+dmgRnd(2),bd=1e9;for(const s of POLES.live){const b=s.box,cx=(b[0]+b[2])/2,cz=(b[1]+b[3])/2,d=Math.hypot(cx-e.x,cz-e.z);if(d<bd){bd=d;bx=cx;bz=cz}}
      let dx=e.x-bx,dz=e.z-bz,l=Math.hypot(dx,dz)||1;e.dx=dx/l;e.dz=dz/l;
      for(let q=0;q<24;q++)dmgFire(e.x+dmgRnd(.6),y0+.2+R()*1.8,e.z+dmgRnd(.6),1.3);poleSparks(e.x,y0+1,e.z,10,1.3);
      poleSfx('ignite',e.x,e.z);poleSfx('scream',e.x,e.z,1.1);e.scr=1+R()*.6;a.st='flee';a.t=10;if(typeof scare==='function')scare(e.x,e.z,14,8,6)}
     else zapDown(e,a,false)}}
   else if(e.ph===1){
    if((e.turn-=dt)<=0){e.turn=.3+R()*.5;const r=(R()<.5?-1:1)*(.5+R()*.9),c=Math.cos(r),s=Math.sin(r),dx=e.dx*c-e.dz*s,dz=e.dx*s+e.dz*c;e.dx=dx;e.dz=dz}
    const sp=0,nx=e.x,nz=e.z;   /* 2.12 (bug #29): burning, they sway on the spot and fall: no walking */
    if(blocked(nx,nz)||islandElev(nx,nz)<-.5){e.dx=-e.dx;e.dz=-e.dz;e.turn=.4}else{e.x=nx;e.z=nz}
    a.x=e.x;a.z=e.z;a.dx=e.dx;a.dz=e.dz;a.st='flee';a.t=8;a.spd=sp;
    const y=gy(e.x,e.z);for(let q=0;q<(e.full?3:1);q++)dmgFire(e.x+dmgRnd(.35)-e.dx*.3,y+.25+R()*1.55,e.z+dmgRnd(.35)-e.dz*.3,.7);
    if((e.ct-=dt)<=0){e.ct=.09;dmgSmoke(e.x-e.dx*.4,y+1.9,e.z-e.dz*.4,true,.55)}
    if((e.scr-=dt)<=0){e.scr=1+R()*.8;poleSfx('scream',e.x,e.z,1);poleSfx('burn',e.x,e.z)}
    if(e.t>=e.ft)zapDown(e,a,true)}
   else{const k=e.k,kx=k&&k!==1?k.x:a.x,ky=k&&k!==1?k.y:gy(a.x,a.z)+.3,kz=k&&k!==1?k.z:a.z;
    if(!e.burnt&&k&&k!==1&&e.t<1){k.wx+=dmgRnd(60)*dt;k.wz+=dmgRnd(60)*dt;if(k.L&&R()<.5)for(const l of k.L){l.tx=dmgRnd(4.4);l.tz=dmgRnd(3)}if(R()<.5)poleSparks(kx,ky,kz,1)}
    if(e.burnt){if(e.t<1.5&&R()<.8)dmgFire(kx+dmgRnd(.6),ky,kz+dmgRnd(.6),.7);if((e.ct-=dt)<=0){e.ct=.16;dmgSmoke(kx+dmgRnd(.4),ky+.4,kz+dmgRnd(.4),e.t<2,.5)}}
    if(e.t>(e.burnt?4:1))Z.splice(i,1)}}
  else{const y=gy(e.x,e.z)+(e.y||.3)+R()*.6;if(e.t<1){if(R()<.85)poleSparks(e.x,y,e.z,2)}else Z.splice(i,1)}}}
/* the player on a live wire: 2.6 s jolting rigid and lifted in a storm of arcs, flashes, buzzing and screaming, with the camera in
   close; then up in flames, then down: HOLIDAY OVER, Electrocuted */
function zapPlayer(){if(POLES.pz)return;if(MODE&&MODE.exit)MODE.exit(true);const p=player.position;
 POLES.pz={t:0,x:p.x,z:p.z,lit:false,dead:false,bz:0,zt:0,sc:[.2,1.4,2.3],ct:0};POLES.cin={w:0,tw:1,x:p.x,y:p.y,z:p.z,a:null,t:0};
 FIGHT.downT=99;pAnim.walk=false;pAnim.pose='zap';POLES.stats.zapped++;
 if(!POLES.ov){const o=POLES.ov=document.createElement('div');o.style.cssText='position:absolute;inset:0;pointer-events:none;opacity:0;mix-blend-mode:screen;z-index:3';frame.appendChild(o)}
 poleSfx('zap',p.x,p.z,2);poleSparks(p.x,p.y+1,p.z,20,1.5);
 /* Level 1: the whole thing plays in slow motion, in black and white */
 if(PEACE&&typeof STORY!=='undefined'&&STORY.on){POLES.slow=true}}   /* 2.14 (Kareem): in colour until the pieces have landed; grey comes later */
/* the pose (from the 3D player model's update): stiff, arms flung out, shaking */
function zapPose(body,legs,arms,man){const Z=POLES.pz,k=Z&&Z.lit?.55:1,r=()=>Math.random()-.5;
 man.position.y=(Z&&Z.lit?.04:.14)+Math.random()*.1*k;man.rotation.y+=r()*.3*k;
 body.rotation.x=-.1+r()*.35*k;body.rotation.z=r()*.3*k;
 arms[0].rotation.z=-(1.15+Math.random()*.7*k);arms[1].rotation.z=1.15+Math.random()*.7*k;arms[0].rotation.x=r()*1.4*k-(Z&&Z.lit?1.2:0);arms[1].rotation.x=r()*1.4*k-(Z&&Z.lit?1.2:0);
 legs[0].rotation.z=-.22+r()*.35*k;legs[1].rotation.z=.22+r()*.35*k;legs[0].rotation.x=r()*.6*k;legs[1].rotation.x=r()*.6*k}
function playerZapStep(dt){const Z=POLES.pz,p=player.position,R=Math.random;Z.t+=dt;
 if(!Z.dead&&CRIME.state){POLES.endZap();return}
 if(!Z.dead){p.x=Z.x+dmgRnd(.07);p.z=Z.z+dmgRnd(.07);pAnim.walk=false}
 const y=p.y,o=POLES.ov;
 if(Z.t<2.6){for(let q=0;q<3;q++)poleSparks(p.x+dmgRnd(.5),y+.2+R()*1.7,p.z+dmgRnd(.5),2,1.2);
  POLES.arcQ.push(p.x,y,p.z,p.x,y,p.z);DMG.shake=Math.max(DMG.shake,.4);
  if(o){const on=R()<.6;o.style.background=R()<.5?'#e4f2ff':'#3d8bff';o.style.opacity=on?(.12+R()*.33).toFixed(2):'0'}
  if((Z.bz-=dt)<=0){Z.bz=.2;poleSfx('buzz',p.x,p.z,2.2)}
  if((Z.zt-=dt)<=0){Z.zt=.08+R()*.2;poleSfx('zap',p.x,p.z,1.6+R())}
  if(Z.sc.length&&Z.t>=Z.sc[0]){Z.sc.shift();poleSfx('scream',p.x,p.z,1.6)}}
 else if(!Z.lit){Z.lit=true;if(o)o.style.opacity='0';if(!/[?&]nolimbs\b/.test(location.search)){Z.burst=1;POLES.burstHid=1;player.visible=false;try{LIMBS.burst(p.x,y,p.z)}catch(e){}}   /* 2.12: you are blown apart too */for(let q=0;q<40;q++)dmgFire(p.x+dmgRnd(.8),y+.1+R()*2,p.z+dmgRnd(.8),1.5);poleSparks(p.x,y+1,p.z,24,1.6);DMG.shake=Math.max(DMG.shake,.6);
  poleSfx('ignite',p.x,p.z,1.6);poleSfx('scream',p.x,p.z,1.8)}
 if(Z.lit&&Z.t<8){const hx=Math.sin(pAnim.head||0),hz=Math.cos(pAnim.head||0),n=Z.t<5?3:1;
  for(let q=0;q<n;q++){const f=Z.dead?R()*1.8:0;dmgFire(p.x+hx*f+dmgRnd(.45),y+(Z.dead?.15:.2+R()*1.6),p.z+hz*f+dmgRnd(.45),Z.t<5?1:.6)}
  if((Z.ct-=dt)<=0){Z.ct=.12;dmgSmoke(p.x+dmgRnd(.5),y+(Z.dead?.5:1.9),p.z+dmgRnd(.5),true,.7)}
  if((Z.zt-=dt)<=0&&Z.t<6){Z.zt=.5;poleSfx('burn',p.x,p.z)}}
 if(Z.run&&Z.lit&&!Z.dead){const sp=3.4,nx=Z.x+Z.run[0]*sp*dt,nz=Z.z+Z.run[1]*sp*dt;if(!blocked(nx,nz)){Z.x=nx;Z.z=nz}else Z.run=[-Z.run[1],Z.run[0]];   /* 2.11: out of the electrocuted car, running on fire */
  if(Math.random()<dt*2.5){const r=(Math.random()-.5)*1.2,c=Math.cos(r),sn=Math.sin(r);Z.run=[Z.run[0]*c-Z.run[1]*sn,Z.run[0]*sn+Z.run[1]*c]}
  p.x=Z.x;p.z=Z.z;pAnim.pose=undefined;pAnim.walk=true;pAnim.head=Math.atan2(Z.run[0],Z.run[1]);if(POLES.cin){POLES.cin.x=p.x;POLES.cin.z=p.z}}
 if(POLES.slow&&!Z.grey&&Z.t>=(Z.burst?4.2:3.7)){Z.grey=1;document.documentElement.classList.add('zapBW')}   /* grey (and the funny line) once the limbs are down */
 if(Z.t>=3.7+(Z.ex||0)&&!Z.dead){Z.dead=true;try{POLES.clearNear(Z.x,Z.z,60)}catch(e){}pAnim.pose=undefined;FIGHT.downT=0;if(!die('electrocuted'))FIGHT.downT=3;DMG.shake=Math.max(DMG.shake,.5)}
  if(Z.retry&&Z.t>=6.2+(Z.ex||0)){POLES.lastZ=[Z.x,Z.z];POLES.endZap();if(STORY.st!=='done')STORY.retry('electrocuted');return}
 if(Z.t>=5+(Z.ex||0)&&POLES.cin)POLES.cin.tw=0;
 if(Z.t>=8+(Z.ex||0)){POLES.pz=null}}
CRIME.on('respawn',()=>{try{if(POLES.burstHid){POLES.burstHid=0;player.visible=true}}catch(e){}});
/* 2.14 (Kareem): once a fallen wire has electrocuted you, it is gone: every live wire within 60 m of the spot goes dead and is
   cleared from the road, so you can get through there on the next try */
POLES.clearNear=function(x,z,r){for(let i=this.live.length-1;i>=0;i--){const s=this.live[i];if(s.pts.length&&!wireNear(s,x,z,r))continue;
  s.live=false;s.until=0;s.pts.length=0;if(s.line)s.line.visible=false;this.live.splice(i,1)}
 /* 2.20: and wires there that have gone dead but still lie on the ground */
 for(const p of this.down)for(const s of p.sp)if(s.line&&s.line.visible&&(!s.pts.length||wireNear(s,x,z,r))){s.live=false;s.until=0;s.pts.length=0;s.line.visible=false}};
/* 2.20 (Kareem): after an electrocution you start again close to the spot, so the line crew has already been: the poles that came
   down there stand again with their cables strung (as the crew does once you are far away), and nothing is left on the road */
function poleFix(p){if(!p||!p.down)return;let i=POLES.down.indexOf(p);if(i>=0)POLES.down.splice(i,1);i=POLES.fall.indexOf(p);if(i>=0)POLES.fall.splice(i,1);
 if(p.f){scene.remove(p.f.m);p.f=null}p.down=0;p.heat=0;const a=p.area;p.area=null;poleInst(p,true);poleCollider(p,true);
 for(const s of p.sp){if(!s.line)continue;if(s.a.down||s.b.down){if(s.line.visible)spanShape(s);continue}
  const k=POLES.live.indexOf(s);if(k>=0)POLES.live.splice(k,1);s.live=false;scene.remove(s.line);s.line.geometry.dispose();s.line=null;s.pts.length=0;spanHide(s,false)}
 if(a&&!POLES.down.some(q=>q.area===a)){const k=BLACKOUT.areas.indexOf(a);if(k>=0){BLACKOUT.areas.splice(k,1);BLACKOUT.emit()}}}
POLES.fixNear=function(x,z,r){for(const p of this.down.slice())if(Math.hypot(p.x-x,p.z-z)<r)poleFix(p)};
POLES.endZap=function(){if(this.pz)try{this.clearNear(this.pz.x,this.pz.z,60)}catch(e){}if(this.pz&&this.pz.burst){player.visible=true;this.burstHid=0}this.slow=false;document.documentElement.classList.remove('zapBW');if(this.pz&&pAnim.pose==='zap')pAnim.pose=undefined;if(this.pz&&!this.pz.dead&&FIGHT.downT>50)FIGHT.downT=0;this.pz=null;if(this.cin)this.cin.tw=0;if(this.ov)this.ov.style.opacity='0'};
/* the close camera: blended in over the current view, circling the victim slowly (called just before the frame is drawn) */
function poleCam(c){const C=POLES.cin;if(!C||C.w<.01||!c.isPerspectiveCamera)return;if(PEACE){C.sp=0;DMG.shake=0}const w=C.w,tx=C.x,ty=C.y+1.05,tz=C.z,P=c.position;
 const dir=c.getWorldDirection(POLES._a),d0=Math.hypot(tx-P.x,ty-P.y,tz-P.z),ox=P.x+dir.x*d0,oy=P.y+dir.y*d0,oz=P.z+dir.z*d0;
 const R0=C.r||4.4,clr=b=>{let r=0;for(let d=.5;d<=R0;d+=.5){if(heightAt(tx+Math.sin(b)*d,tz+Math.cos(b)*d)>C.y+1.6)break;r=d}return r};
 /* start from the side the camera is already on, turned as little as needed to see the victim with no wall in between; keep in front of walls while circling */
 if(C.a==null){const a0=Math.atan2(P.x-tx,P.z-tz);let bs=-1e9;C.a=a0;for(let k=0;k<16;k++){const q=Math.ceil(k/2),b=a0+(k%2?1:-1)*q*Math.PI/8,sc=clr(b)-q*.25;if(sc>bs){bs=sc;C.a=b}}}
 const a=C.a+C.t*(C.sp!=null?C.sp:.45),r=Math.max(1.8,Math.min(R0,clr(a)-.3)),cx=tx+Math.sin(a)*r,cz=tz+Math.cos(a)*r,cy=Math.max(ty+(C.h||.55),heightAt(cx,cz)+1);
 P.set(P.x+(cx-P.x)*w,P.y+(cy-P.y)*w,P.z+(cz-P.z)*w);if(typeof CAMX!=='undefined'&&CAMX.cut&&CAMX.cut.P)CAMX.cut.P.value.w*=w>.3?0:1-w/.3;   /* the see-through circle was worked out for the normal view */
 if(w>.5)c.up.set(0,1,0);dmgShake(c);c.lookAt(ox+(tx-ox)*w,oy+(ty-oy)*w,oz+(tz-oz)*w)}
function wiresKill(){
 const pl=!POLES.pz&&!car.driving&&where==='island'&&!CRIME.state&&player.visible!==false&&(!MODE||MODE.name==='horse'||MODE.name==='skate');let px=0,pz=0;if(pl)[px,pz]=selfXZ();
 for(const s of POLES.live){if(!s.live||!s.pts.length)continue;const b=s.box,cx=(b[0]+b[2])/2,cz=(b[1]+b[3])/2,rad=Math.hypot(b[2]-b[0],b[3]-b[1])/2+4;
  if(pl&&!POLES.pz&&wireNear(s,px,pz,wireR(px,pz)))zapPlayer();
  for(let i=FIGHT.actors.length-1;i>=0;i--){const a=FIGHT.actors[i];if(!a||a.st==='down'||a.zap||a.rag||a.car&&!a.cop)continue;if(Math.abs(a.x-cx)>rad||Math.abs(a.z-cz)>rad)continue;if(wireNear(s,a.x,a.z,wireR(a.x,a.z)))zapActor(a)}   /* 2.19 (Kareem): police on foot are electrocuted too (an officer's .car is the patrol car he got out of; officers sitting in a car are not in this list) */
  if(ISL.crowd&&s.kills<10&&t>=s.kc){for(const c of crowdNear(cx,cz,rad)){if(!wireNear(s,c.x,c.z,wireR(c.x,c.z)))continue;const a=promote(c);if(a){zapActor(a);s.kills++;s.kc=t+.6}break}}
  if(typeof DOG!=='undefined'&&DOG.ready)for(const d of DOG.list){if(!d.on||d.far||d.dead)continue;if(Math.abs(d.x-cx)>rad||Math.abs(d.z-cz)>rad)continue;
   if(wireNear(s,d.x,d.z,wireR(d.x,d.z))){dmgDogDown(d,dmgRnd(1),dmgRnd(1));POLES.zap.push({t:0,x:d.x,z:d.z,dog:1});POLES.stats.zapped++;poleSfx('zap',d.x,d.z,.8)}}
  if(typeof RIDES!=='undefined'&&RIDES.ready)for(const h of RIDES.horses){if(h.dead||h.st==='ridden')continue;if(Math.abs(h.x-cx)>rad||Math.abs(h.z-cz)>rad)continue;
   if(wireNear(s,h.x,h.z,wireR(h.x,h.z)+.5))horseZap(h)}
  /* 2.11 (Kareem): a car on a live wire is electrocuted too, yours included: it smokes, the driver jumps out on fire, runs and drops */
  /* 2.17 (Kareem): rubber tyres: nobody in or on a vehicle is electrocuted any more (POLES.tyreZap=1 brings the 2.11 car zaps back) */
  if(POLES.tyreZap&&car.driving&&car.spawned&&!POLES.cz&&!POLES.pz&&where==='island'&&car.P&&Math.abs(car.x-cx)<rad+4&&Math.abs(car.z-cz)<rad+4&&wireNear(s,car.x,car.z,wireR(car.x,car.z)+car.P.wid/2))carZap();
  if(POLES.tyreZap&&typeof VEH!=='undefined'&&(s.vk|0)<8)for(let i=VEH.length-1;i>=0;i--){const v=VEH[i];if(!v||v===car||v.mode!=='ai'||v.drv==null||v.zapd)continue;if(Math.abs(v.x-cx)>rad+3||Math.abs(v.z-cz)>rad+3)continue;
   const T=VT[v.ti];if(T&&wireNear(s,v.x,v.z,wireR(v.x,v.z)+T.wid/2)){vehZap(v);s.vk=(s.vk|0)+1}}
  if(t>=s.scT){s.scT=t+4;if(typeof scare==='function')scare(cx,cz,rad+12,12,6)}}}
/* a horse on a live wire: down on its side; its handler lets go and is gone */
function horseZap(h){h.dead=1;h.v=0;h.st='dead';const m=h.M.mesh,fx=Math.cos(h.yaw),fz=-Math.sin(h.yaw),y=horseGround(h.x,h.z);
 POLES._a.set(fx,0,fz);POLES._q.setFromAxisAngle(POLES._a,(h.id&1?1:-1)*1.4);m.position.set(h.x,y,h.z);m.rotation.set(0,Math.atan2(Math.cos(h.yaw),-Math.sin(h.yaw)),0);m.quaternion.premultiply(POLES._q);
 if(h.walker&&!h.wGone){h.wGone=true;h.walker.mesh.visible=false;poleSparks(h.wx||h.x,gy(h.x,h.z)+1,h.wz||h.z,10)}
 POLES.zap.push({t:0,x:h.x,z:h.z,dog:1,y:1.2});POLES.stats.zapped++;poleSfx('zap',h.x,h.z,1.3)}
/* 2.11: a traffic car on a live wire: sparks, it stops dead and smokes, and the driver jumps out already on fire, runs and drops */
function vehZap(v){try{v.zapd=1;const T=VT[v.ti],sd=Math.random()<.5?1:-1,ax=Math.sin(v.yaw)*sd,az=Math.cos(v.yaw)*sd,g=gy(v.x,v.z);
  poleSparks(v.x,g+1,v.z,26,1.6);poleSfx('zap',v.x,v.z,1.6);for(let q=0;q<6;q++)dmgSmoke(v.x+dmgRnd(T.len*.4),g+1.2,v.z+dmgRnd(T.wid*.4),true,1.2);
  const a={x:v.x+ax*(T.wid/2+.6),z:v.z+az*(T.wid/2+.6),y:g,dx:ax,dz:az,hp:100,st:'calm',look:Math.abs(v.drv|0)%LOOKS.length,src:null,ph:Math.random(),spd:0,stun:0,t:4,wa:Math.random()*6.28,cool:.5,run:4.6+Math.random()*1.6,hp0:35,brave:false};   /* 2.18: the full set a crowd person has (run speed, wander, cooldown), or they glitch when they run */
  FIGHT.actors.push(a);
  const nv=addVeh(v.ti,v.ci,v.x,v.z,v.yaw,'parked');if(nv){try{nv.hp=dmgMax(nv)*.2}catch(e){}nv.smk=45;nv.noFire=1;nv.zapd=1;ABAND.push(nv)}removeVeh(v);
  zapActor(a);const e=POLES.zap[POLES.zap.length-1];if(e&&e.a===a){e.full=true;e.jt=.7}}catch(err){console.warn('vehZap',err)}}
/* 2.11: your own car on a live wire: 1.3 s of arcs and sparks over it, dead engine and smoke, then you jump out on fire and run */
function carZap(){const x=car.x,z=car.z;POLES.cz={t:0,x,z,out:false,bz:0};car.vx=car.vz=0;try{car.hp=Math.min(car.hp==null?dmgMax(car):car.hp,dmgMax(car)*.2)}catch(e){}
 poleSfx('zap',x,z,2);poleSparks(x,heightAt(x,z)+1,z,30,1.6);DMG.shake=Math.max(DMG.shake,.45);POLES.stats.zapped++;}
function carZapStep(dt){const C=POLES.cz,R=Math.random;C.t+=dt;const y=heightAt(C.x,C.z);
 if(C.t<6&&(C.sm=(C.sm||0)-dt)<=0){C.sm=.1;dmgSmoke(car.spawned?car.x+dmgRnd(1):C.x,y+1.3,car.spawned?car.z+dmgRnd(1):C.z,true,1.3)}
 if(!C.out){if(car.driving){car.vx=car.vz=0;car.x=C.x;car.z=C.z}
  for(let q=0;q<3;q++)poleSparks(C.x+dmgRnd(1.4),y+.3+R()*1.6,C.z+dmgRnd(1.4),2,1.3);POLES.arcQ.push(C.x,y,C.z,C.x,y+.8,C.z);DMG.shake=Math.max(DMG.shake,.3);
  if((C.bz-=dt)<=0){C.bz=.18;poleSfx(R()<.5?'buzz':'zap',C.x,C.z,1.8)}
  if(C.t>=1.3||!car.driving){C.out=true;if(car.driving){exitCar();zapPlayer();const Z=POLES.pz;
    if(Z){Z.t=0;Z.ex=0;   /* 2.14: shakes beside the car before the burst */const p=player.position;let dx=p.x-C.x,dz=p.z-C.z,l=Math.hypot(dx,dz);if(l<.3){dx=Math.sin(car.yaw);dz=Math.cos(car.yaw);l=1}/* 2.12 (bug #29): no running on fire, he drops beside the car */}}}}
 if(C.t>12)POLES.cz=null}
/* arcs: crawling over the bodies of the jolting (POLES.arcQ, filled this frame) and along the live wire nearest the camera */
function poleArcs(near,nd){const A=POLES.arc;if(!A)return;const Q=POLES.arcQ,p=A.geometry.attributes.position.array,R=Math.random;let w=0,n=0;
 const arc=(x,y,z,ex,ey,ez)=>{let px=x,py=y,pz=z;for(let q=1;q<=5;q++){const f=q/5,nx=x+(ex-x)*f+(q<5?dmgRnd(.28):0),ny=y+(ey-y)*f+(q<5?dmgRnd(.25):0),nz=z+(ez-z)*f+(q<5?dmgRnd(.28):0);p[w++]=px;p[w++]=py;p[w++]=pz;p[w++]=nx;p[w++]=ny;p[w++]=nz;px=nx;py=ny;pz=nz}n++};
 for(let i=0;i<Q.length&&n<8;i+=3){const x=Q[i],y=Q[i+1],z=Q[i+2];if(R()<.25)continue;const y0=y+.2+R()*1.6;
  if(R()<.5)arc(x+dmgRnd(.4),y0,z+dmgRnd(.4),x+dmgRnd(1.2),y+.05,z+dmgRnd(1.2));else arc(x+dmgRnd(.35),y0,z+dmgRnd(.35),x+dmgRnd(.5),y+.2+R()*1.6,z+dmgRnd(.5))}
 if(near&&nd<170&&R()<.65){const P=near.pts;for(let m=0;m<4&&n<8;m++){const j=(R()*P.length/2|0)*2,x=P[j],z=P[j+1],y=gy(x,z)+.06,a=R()*6.28,r=.5+R()*1.1;arc(x,y,z,x+Math.cos(a)*r,y+R()*.7,z+Math.sin(a)*r)}}
 Q.length=0;A.geometry.setDrawRange(0,n*10);A.geometry.attributes.position.needsUpdate=true;A.visible=n>0}
/* every frame: nothing at all until a pole is down */
function polesStep(dt){
 if((POLES.fireT-=dt)<=0){POLES.fireT=1;polesFire()}
 if(BLACKOUT.areas.length)BLACKOUT.step();
 if(POLES.pz)playerZapStep(dt);
 if(POLES.cz)carZapStep(dt);
 if(LIMBS.list.length)LIMBS.step(dt);
 if(POLES.burstHid&&!POLES.pz){POLES.burstHid=0;player.visible=true}   /* back in one piece once the zap is over */
 {const C=POLES.cin;if(C){C.w+=(C.tw-C.w)*Math.min(1,dt*(C.tw?5:2.5));C.t+=dt;if(C.tw===0&&C.w<.01)POLES.cin=null}}
 if(POLES.zap.length)zapStep(dt);
 if(!POLES.down.length){POLES.arcQ.length=0;if(POLES.light&&POLES.light.visible)POLES.light.visible=false;return}
 /* falling */
 for(let i=POLES.fall.length-1;i>=0;i--){const p=POLES.fall[i],f=p.f;f.w+=(2.4*Math.sin(f.th)+.25)*dt;f.th+=f.w*dt;
  if(f.th>=1.5){f.th=1.5;if(!f.hit){f.hit=true;const ux=-f.az,uz=f.ax;for(let j=0;j<10;j++){const q=2+Math.random()*7;dmgFx(p.x+ux*q+dmgRnd(.8),p.y+.3,p.z+uz*q+dmgRnd(.8),dmgRnd(1.5),.5+Math.random(),dmgRnd(1.5),.8+Math.random()*.6,.3,.75,.62,.58,.52,.75,.72,.66,-.3)}
    poleSparks(p.x+ux*8.4,p.y+.5,p.z+uz*8.4,20,1.4);DMG.shake=Math.max(DMG.shake,.3*Math.max(0,1-Math.hypot(focus.x-p.x,focus.z-p.z)/60));
    poleSfx('thud',p.x,p.z,1.3);poleSfx('zap',p.x,p.z,1.4)}
   if(f.w>.8)f.w=-f.w*.2;else{f.w=0;POLES.fall.splice(i,1)}}
  poleFallPose(p);for(const s of p.sp)if(s.line)spanShape(s)}
 /* live wires */
 const L=POLES.live;let near=null,nd=1e9;
 for(let i=L.length-1;i>=0;i--){const s=L[i];if(t>=s.until){s.live=false;L.splice(i,1);continue}
  const b=s.box,d=Math.hypot((b[0]+b[2])/2-focus.x,(b[1]+b[3])/2-focus.z);if(d<nd&&s.pts.length){nd=d;near=s}
  if(d<170&&s.pts.length){s.acc+=dt*22;while(s.acc>=1){s.acc-=1;const j=(Math.random()*s.pts.length/2|0)*2;poleSparks(s.pts[j],gy(s.pts[j],s.pts[j+1])+.1,s.pts[j+1],2,1)}}}
 if((POLES.chkT-=dt)<=0){POLES.chkT=.1;if(L.length)wiresKill()}
 /* arcs; the flash: strobing on the player while jolting, otherwise now and then on a jolting victim or the wire */
 const Q=POLES.arcQ,Lt=POLES.light;poleArcs(near,nd);
 if(Lt){Lt.intensity*=Math.exp(-dt*22);if(Lt.intensity<.02)Lt.intensity=0;const Z=POLES.pz;
  if(Z&&Z.t<2.6){if(Math.random()<.55){Lt.position.set(player.position.x+dmgRnd(.6),player.position.y+1.2,player.position.z+dmgRnd(.6));Lt.intensity=3+Math.random()*4}}
  else if(Z&&Z.lit&&Z.t<6){Lt.position.set(player.position.x,player.position.y+1,player.position.z);Lt.intensity=Math.max(Lt.intensity,1.2+Math.random()*.8);Lt.color.setRGB(1,.62,.3)}
  else if((POLES.lT-=dt)<=0){const v=POLES.zap.find(e=>e.full&&e.ph===0);POLES.lT=v?.12+Math.random()*.25:.3+Math.random()*1.4;Lt.color.setRGB(.81,.9,1);
   if(v){Lt.position.set(v.x,gy(v.x,v.z)+1.2,v.z);Lt.intensity=3+Math.random()*2}
   else if(near&&nd<120){const j=(Math.random()*near.pts.length/2|0)*2;Lt.position.set(near.pts[j],gy(near.pts[j],near.pts[j+1])+.5,near.pts[j+1]);Lt.intensity=3+Math.random()*2;poleSparks(Lt.position.x,Lt.position.y-.4,Lt.position.z,8,1.3)}}
  if(Z&&Z.t<2.6)Lt.color.setRGB(.81,.9,1)}
 poleGlow();
 if(near&&(POLES.buzzT-=dt)<=0){POLES.buzzT=.55;const j=(Math.random()*near.pts.length/2|0)*2,x=near.pts[j],z=near.pts[j+1];
  if(Math.hypot(x-focus.x,z-focus.z)<60){poleSfx('buzz',x,z,1);if(Math.random()<.35)poleSfx('zap',x,z,.6)}}
 /* repairs: once the wires are dead and the power is back, a crew stands the pole up again when nobody is near */
 if((POLES.repT-=dt)<=0){POLES.repT=2;
  for(let i=POLES.down.length-1;i>=0;i--){const p=POLES.down[i];if(p.f&&POLES.fall.indexOf(p)>=0)continue;if(p.sp.some(s=>s.live))continue;if(p.area&&BLACKOUT.areas.indexOf(p.area)>=0)continue;
   if(Math.hypot(focus.x-p.x,focus.z-p.z)<220)continue;
   POLES.down.splice(i,1);scene.remove(p.f.m);p.f=null;p.down=0;p.heat=0;p.area=null;poleInst(p,true);poleCollider(p,true);
   for(const s of p.sp){if(!s.line)continue;if(s.a.down||s.b.down){spanShape(s);continue}scene.remove(s.line);s.line.geometry.dispose();s.line=null;s.pts.length=0;spanHide(s,false)}}}}
/* a new life: the line crews have isolated the wires and the power is back on */
POLES.reset=function(){for(const s of this.live)s.live=false;this.live.length=0;for(const p of this.down.slice())poleFix(p);BLACKOUT.clear();   /* 2.20: and the fallen poles stand again */this.endZap();this.cin=null;if(this.light){this.light.intensity=0;this.light.visible=false}if(this.arc)this.arc.visible=false};
