// Things that can be knocked down: tables, umbrellas and pots, trees, the sari-sari stores and whole buildings.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0160 KNOCK
/* KNOCK: beach tables, umbrellas, bean bags, benches and pots go flying when anything moving hits them: a horse, a bike or
   skateboard, your car, any car or truck in traffic. The instance is hidden and a loose copy tumbles, bounces and ends up on
   its side; its collision goes, so the ride carries on. Out of sight a while later it is quietly put back. */
var KNOCK={items:[],grid:new Map(),fly:[],MAX:40,_o:new THREE.Object3D(),
 reg(im,r,kind){if(!im)return im;const a=im.instanceMatrix.array;for(let i=0;i<im.count;i++){const x=a[i*16+12],y=a[i*16+13],z=a[i*16+14];
   const it={im,i,x,y,z,r,kind,down:false};const k=Math.floor(x/16)*100000+Math.floor(z/16);(this.grid.get(k)||this.grid.set(k,[]).get(k)).push(it);this.items.push(it)}return im},
 near(x,z,R,f){const a0=Math.floor((x-R)/16),a1=Math.floor((x+R)/16),b0=Math.floor((z-R)/16),b1=Math.floor((z+R)/16);for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const L=this.grid.get(a*100000+b);if(L)for(const it of L)if(!it.down)f(it)}},
 src(it){const e=it.im.userData.pc;return e?e.src:it.im.instanceMatrix.array},
 hide(it,on){const S=this.src(it),o=it.i*16;if(on){it.m=S.slice(o,o+16);for(let j=0;j<12;j++)S[o+j]=0;S[o+15]=1}else if(it.m){for(let j=0;j<16;j++)S[o+j]=it.m[j]}
  if(!it.im.userData.pc){it.im.instanceMatrix.needsUpdate=true}else{try{PROPCULL.lx=1e9}catch(e){}}
  /* its collision circles off (or back on) */
  if(on){it.cs=[];try{const C=ISL.circ,L=C.get(Math.floor(it.x/32)*100000+Math.floor(it.z/32))||[];for(const c of L)if(c[2]>-1&&c[2]<=Math.max(1.05,it.r+.15)&&Math.hypot(c[0]-it.x,c[1]-it.z)<it.r+.7){it.cs.push([c,c[2]]);c[2]=-99}}catch(e){}}
  else if(it.cs){for(const [c,r] of it.cs)c[2]=r;it.cs=null}},
 hit(it,vx,vz,sp){if(it.down)return;if(this.fly.length>=this.MAX)this.back(this.fly[0]);it.down=true;this.hide(it,true);
  const m=new THREE.Mesh(it.im.geometry,it.im.material);m.matrixAutoUpdate=true;const M=new THREE.Matrix4().fromArray(it.m);M.decompose(m.position,m.quaternion,m.scale);m.castShadow=true;scene.add(m);
  const k=Math.min(1.3,.55+sp*.06)*(it.kind==='kiosk'?.5:it.kind==='lamp'?.25:1),sx=(Math.random()-.5)*2,sz=(Math.random()-.5)*2;
  const F={it,m,vx:vx*k+sx,vz:vz*k+sz,vy:it.kind==='lamp'?1.2:2.5+Math.min(6,sp*.35)*(it.kind==='bench'||it.kind==='kiosk'?.45:1),wx:(Math.random()-.5)*(it.kind==='lamp'||it.kind==='kiosk'?3:10),wz:(Math.random()-.5)*(it.kind==='lamp'||it.kind==='kiosk'?3:10),t:0,rest:false,tipA:(Math.random()<.5?1:-1)*Math.PI/2,tipX:Math.random()<.5};
  this.fly.push(F);try{SFX.P.thud(it.x,it.z,1.2)}catch(e){}},
 back(F){const i=this.fly.indexOf(F);if(i>=0)this.fly.splice(i,1);scene.remove(F.m);F.it.down=false;this.hide(F.it,false)},
 /* everything that moves and can hit things: [x, z, vx, vz, half length, half width] */
 movers(){const L=[],p=player.position;
  if(car.driving&&car.spawned)L.push([car.x,car.z,car.vx,car.vz,(car.P&&car.P.len||4)/2,(car.P&&car.P.wid||1.8)/2,car.yaw]);
  if(typeof MODE!=='undefined'&&MODE){if(MODE.name==='horse'&&MODE.H){const h=MODE.H,fx=Math.cos(h.yaw),fz=-Math.sin(h.yaw);L.push([h.x,h.z,fx*h.v,fz*h.v,1.3,.45,h.yaw])}
   else if(MODE.name==='skate'&&MODE.S){const S=MODE.S;L.push([S.x,S.z,Math.cos(S.yaw)*S.v,-Math.sin(S.yaw)*S.v,.5,.3,S.yaw])}}
  for(const v of VEH){if(v.mode!=='ai'||Math.abs(v.v||0)<1.5)continue;if(Math.abs(v.x-p.x)>140||Math.abs(v.z-p.z)>140)continue;const T=VT[v.ti],c=Math.cos(v.yaw),s=Math.sin(v.yaw);L.push([v.x,v.z,c*v.v,-s*v.v,T.len/2,T.wid/2,v.yaw])}
  return L},
 step(dt){if(!this.items.length)return;const g=-20;
  for(const [x,z,vx,vz,hl,hw,yaw] of this.movers()){const sp=Math.hypot(vx,vz);if(sp<1.5)continue;const c=Math.cos(yaw),s=-Math.sin(yaw);
   this.near(x,z,hl+2.5,it=>{const dx=it.x-x,dz=it.z-z,lo=dx*c+dz*s,la=-dx*s+dz*c;if(Math.abs(lo)<hl+it.r+1.1&&Math.abs(la)<hw+it.r+.35&&lo*(vx*c+vz*s)>-hl*sp)this.hit(it,vx,vz,sp)})}
  const p=player.position;
  for(const F of this.fly.slice()){F.t+=dt;const m=F.m;
   if(!F.rest){F.vy+=g*dt;m.position.x+=F.vx*dt;m.position.z+=F.vz*dt;m.position.y+=F.vy*dt;m.rotation.x+=F.wx*dt;m.rotation.z+=F.wz*dt;
    let gy=F.it.y;try{gy=Math.max(heightAt(m.position.x,m.position.z),0)}catch(e){}
    if(m.position.y<=gy&&F.vy<0){m.position.y=gy;if(F.vy<-3){F.vy*=-.3;F.vx*=.5;F.vz*=.5;F.wx*=.4;F.wz*=.4}else{F.rest=true;m.rotation.set(F.tipX?F.tipA:0,m.rotation.y,F.tipX?0:F.tipA);m.position.y=gy+(F.it.kind==='bench'?.2:F.it.kind==='lamp'?.12:F.it.kind==='kiosk'?.6:.25)}}
    if(pushOutB(m.position.x,m.position.z,.3)){F.vx*=-.3;F.vz*=-.3}}
   else if(F.t>45&&Math.hypot(m.position.x-p.x,m.position.z-p.z)>70&&Math.hypot(F.it.x-p.x,F.it.z-p.z)>70)this.back(F)}}};
//@@ 1000 dmgTreeAt, treeH, treeFell, carReach, dmgTrees, dmgSlideTrees, polTrees, treesReplant, dmgTopple, …
// ---- trees: vehicles at speed push them over (the sprite hides, a 3D copy falls the way it was pushed)
function dmgTreeAt(x,z){
 if(DMG.tmN!==TREES.length){DMG.tmN=TREES.length;const M=DMG.tmap=new Map();for(const q of TREES){const k=Math.floor(q[1]/2)*100000+Math.floor(q[3]/2);(M.get(k)||M.set(k,[]).get(k)).push(q)}}
 const L=DMG.tmap.get(Math.floor(x/2)*100000+Math.floor(z/2));if(L)for(const q of L)if(!q.down&&Math.abs(q[1]-x)<.01&&Math.abs(q[3]-z)<.01)return q;return null}
/* 2.20 (Kareem): every vehicle can fell trees, by size. The energy of the hit (half m v squared: tonnes and m/s, in kJ) has to beat
   the tree's (0.3 x its height squared, with a quarter to spare), and the size of tree is capped by the vehicle: a tricycle,
   e-trike, golf cart or ATV fells only small trees (bananas, young palms: under 5.5 m), a multicab or hatchback trees up to 10 m
   (rain, flame and mango trees), a van, pickup, SUV, jeepney, shuttle or truck any tree. Felling one takes that energy out of the
   vehicle (speed x the square root of 1 - tree/hit). Bikes, scooters and pedicabs never fell a tree, and a trunk you cannot fell
   stops you, with damage. treeFell gives the speed factor, or 0 for no. */
function treeH(tr){if(!DMG.tH)DMG.tH=treeModels().map(g=>{if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox.max.y-g.boundingBox.min.y});return (DMG.tH[tr[0]]||8)*(tr[4]||1)}
function treeFell(M,sp,tr){if(!(M>=.3))return 0;const H=treeH(tr);if(H>(M>=1.6?99:M>=.8?10:5.5))return 0;const need=.3*H*H,E=.5*M*sp*sp;return E<need*1.25?0:Math.sqrt(Math.max(.1,1-need/E))}
/* how far ahead of its middle your vehicle's bumpers reach in stepCar this frame: the end probes (0.3 m or more in from each end, up to
   1.1 m round), and while it moves over half a metre a frame the in-between probes too (1.4 m out, 1.1 m round). Trees, shops and
   poles have to be dealt with before that reach meets them */
function carReach(dt,sp){const P=car.P,fin=Math.max(.3,P.len/2-.95)+Math.min(1.1,P.wid/2);return Math.max(P.len/2,Math.ceil(sp*dt/.5)>1?Math.max(2.5,fin):fin)}
function dmgTrees(dt){
 if(!ISL.circ)return;const sp=Math.hypot(car.vx,car.vz);if(DMG.treeT>0)DMG.treeT-=dt;if(!car.driving||sp<2.5)return;
 const P=car.P,M=DMG_M[car.type],fwd=car.vx*Math.cos(car.yaw)-car.vz*Math.sin(car.yaw)>0,fx=car.vx/sp,fz=car.vz/sp,a0=Math.max(0,P.len/2-1.6),rc=carReach(dt,sp),a1=Math.max(P.len/2+.7,rc+.75)+sp*dt,lw=Math.max(P.wid/2,1.1);
 const k0=Math.floor(car.x/32)*100000+Math.floor(car.z/32),k1=Math.floor((car.x+fx*a1)/32)*100000+Math.floor((car.z+fz*a1)/32);
 for(const key of k1===k0?[k0]:[k0,k1]){const L=ISL.circ.get(key);if(!L)continue;
  for(const c of L){if(c[2]>.6||c[2]<0||c[3])continue;const dx=c[0]-car.x,dz=c[1]-car.z,al=dx*fx+dz*fz,lt=Math.abs(-dx*fz+dz*fx);
   if(al<=0||al>a1||lt>lw+c[2]+.1)continue;const tr=dmgTreeAt(c[0],c[1]);if(!tr)continue;
   const k=fwd&&al>a0?treeFell(M,sp,tr):0;
   if(k){dmgTopple(tr,fx,fz,true);car.vx*=k;car.vz*=k;dmgHit(car,(M>=1.6?4:8)+Math.random()*5);DMG.shake=Math.max(DMG.shake,M>=1.6?.25:.35);
    if(typeof SFX!=='undefined'&&SFX.play)try{SFX.play('crash')}catch(_){}if(typeof scare==='function')scare(c[0],c[1],16,6,5);return}
   if(DMG.treeT>0||al>rc+c[2]+.4)return;DMG.treeT=.8;dmgHit(car,dmgF?dmgF(sp*1.1):sp*6);   // too big for this vehicle, or too slow: the trunk stops it
   dmgSpark(car.x+fx*P.len/2,heightAt(car.x,car.z)+.7,car.z+fz*P.len/2,Math.min(12,sp|0));DMG.shake=Math.max(DMG.shake,Math.min(.4,sp*.03));
   if(typeof SFX!=='undefined'&&SFX.play)try{SFX.play('crash')}catch(_){}return}}
}
/* 2.20: crashed traffic sliding into a tree fells it by the same rule, or bounces off it (it used to slide through trunks) */
function dmgSlideTrees(v,T,sp){if(!ISL.circ)return;const L=ISL.circ.get(Math.floor(v.x/32)*100000+Math.floor(v.z/32));if(!L)return;
 const fx=Math.cos(v.yaw),fz=-Math.sin(v.yaw),q=Math.max(0,T.len/2-T.wid/2),M=DMG_M[v.ti]*(v.mode==='wreck'?1.5:1);
 for(const c of L){if(c[2]>.6||c[2]<0||c[3])continue;const dx=c[0]-v.x,dz=c[1]-v.z;if(Math.abs(dx)>T.len||Math.abs(dz)>T.len)continue;
  let s=dx*fx+dz*fz;s=s<-q?-q:s>q?q:s;const ex=dx-fx*s,ez=dz-fz*s,d=Math.hypot(ex,ez),rr=T.wid/2+c[2];if(d>=rr)continue;
  const nx=ex/(d||1),nz=ez/(d||1),vn=v.sx*nx+v.sz*nz;if(vn<=.5)continue;const tr=dmgTreeAt(c[0],c[1]);if(!tr)continue;
  const k=treeFell(M,vn,tr);if(k){dmgTopple(tr,v.sx/sp,v.sz/sp);v.sx*=k;v.sz*=k;dmgHit(v,5+Math.random()*5);return}
  dmgMove(v,-nx*(rr-d),-nz*(rr-d));v.sx-=1.4*vn*nx;v.sz-=1.4*vn*nz;if(vn>3)dmgHit(v,dmgF(vn));return}}
/* 2.20: a patrol car at speed fells a tree in its way if it is big enough to (from polSteer, after the move) */
function polTrees(v,T,P,fx,fz,dt){if(!ISL.circ)return;const sp=Math.abs(P.spd),sg=P.spd<0?-1:1,ax=fx*sg,az=fz*sg,a1=T.len/2+sp*dt+.6,a0=Math.max(0,T.len/2-1.6),L=ISL.circ.get(Math.floor(v.x/32)*100000+Math.floor(v.z/32));if(!L)return;
 for(const c of L){if(c[2]>.6||c[2]<0||c[3])continue;const dx=c[0]-v.x,dz=c[1]-v.z,al=dx*ax+dz*az;if(al<=a0||al>a1||Math.abs(-dx*az+dz*ax)>T.wid/2+c[2]+.1)continue;
  const tr=dmgTreeAt(c[0],c[1]);if(!tr)continue;const k=treeFell(DMG_M[v.ti],sp,tr);if(!k)continue;dmgTopple(tr,ax,az);P.spd*=k;return}}
/* 2.20: a felled tree grows back once you are 230 m away and it has been down a minute and a half (its fallen trunk goes) */
function treesReplant(){const F=DMG.felled;if(!F||!F.length)return;let ch=false;
 for(let i=F.length-1;i>=0;i--){const tr=F[i];if(t-tr.ft<90||Math.hypot(focus.x-tr[1],focus.z-tr[3])<230)continue;F.splice(i,1);
  tr.down=0;if(tr.cc)for(const q of tr.cc)q[0][2]=q[1];tr.cc=null;for(const f of DMG.fall)if(f.tr===tr){f.tr=null;f.m.visible=false;f.done=true}ch=true}
 if(ch&&typeof TREES3D!=='undefined')TREES3D.dirty=true}
function dmgTopple(tr,dx,dz,me){
 tr.down=1;DMG.stats.topple++;tr.ft=t;if(me){const h=treeH(tr);DMG.stats.trees=(DMG.stats.trees||0)+1;DMG.stats.treeV=(DMG.stats.treeV||0)+(h<5.5?200:h<10?500:800)}   /* 2.20: your holiday score pays by the size of tree */(DMG.felled||(DMG.felled=[])).push(tr);
 if(tr.sg){const a=tr.sg.attributes.iSize;a.array[tr.si*3]=0;a.array[tr.si*3+1]=0;a.needsUpdate=true}
 const C=ISL.circ;for(let i=Math.floor((tr[1]-4)/32);i<=Math.floor((tr[1]+4)/32);i++)for(let j=Math.floor((tr[3]-4)/32);j<=Math.floor((tr[3]+4)/32);j++){const L=C.get(i*100000+j);if(L)for(const c of L)if(c[0]===tr[1]&&c[1]===tr[3]&&c[2]>=0){(tr.cc||(tr.cc=[])).push([c,c[2]]);c[2]=-100}}
 if(!DMG.tm)DMG.tm=treeModels();
 let f=DMG.fall.length>=14?DMG.fall.shift():null;
 if(!f){f={m:new THREE.Mesh(DMG.tm[tr[0]],kitMat)};f.m.castShadow=true;scene.add(f.m)}else f.m.geometry=DMG.tm[tr[0]];
 f.tr=tr;f.ax=dz;f.az=-dx;f.th=.06;f.w=.9;f.yaw=tr[5]||0;f.done=false;f.m.visible=true;f.m.position.set(tr[1],tr[2]-.05,tr[3]);f.m.scale.setScalar(tr[4]);DMG.fall.push(f);dmgFallPose(f);
 const y=tr[2]+.6;for(let i=0;i<8;i++)dmgFx(tr[1]+dmgRnd(1),y+Math.random()*2,tr[3]+dmgRnd(1),dmgRnd(2),1+Math.random(),dmgRnd(2),.9+Math.random()*.6,.25,.7,.62,.55,.4,.78,.72,.6,-.5);
}
function dmgFallPose(f){DMG._a.set(f.ax,0,f.az);DMG._q.setFromAxisAngle(DMG._a,f.th);DMG._q2.setFromAxisAngle(_up,f.yaw);f.m.quaternion.multiplyQuaternions(DMG._q,DMG._q2)}
function dmgFalls(dt){for(const f of DMG.fall){if(f.done)continue;f.w+=(5*Math.sin(f.th)+.3)*dt;f.th+=f.w*dt;
 if(f.th>=1.48){f.th=1.48;if(f.w>1.2)f.w=-f.w*.22;else{f.w=0;f.done=true}}dmgFallPose(f)}}
//@@ 1120 SARI, sariCar, sariSlide, SARI.init()

/* ---------- 2.20 (Kareem): the little roadside sari-sari stores can be smashed. The energy of the hit (half m v squared of the speed
   in towards the shop: tonnes and m/s, in kJ) has to beat the shop's 20 kJ: a tricycle at about 21 mph, a car at about 13 mph, a
   van, pickup, jeepney or truck at 10 mph or less. Bikes, scooters and pedicabs just bounce off. The shop vanishes in a burst of
   dust and splinters; its tin roof, walls, awning, sign, counter, door and goods fly out and settle as rubble (one instanced mesh
   of up to 120 pieces: one draw); the hit takes the shop's 20 kJ out of the vehicle and does some damage, people nearby scatter,
   and it counts as vandalism. Crashed traffic sliding into a shop smashes it too. A crew rebuilds it once you are 220 m away
   (after at least 40 s), or on a fresh start. Nothing runs per frame until a shop is down. ---------- */
var SARI={E:20,N:120,down:[],bits:[],grid:null,im:null,chkT:0,trT:0,stats:{smashed:0,rebuilt:0},
 WALL:['#f2d6a2','#cfe6d8','#f3c1c6','#e9e4da'],SIGN:['#f6d34a','#2f7fd1','#e8372c','#3aa655'],GOODS:['#e8372c','#f6d34a','#2f7fd1','#3aa655','#ffffff','#f28c28','#7a3fb0'],
 _m:new THREE.Matrix4(),_p:new THREE.Vector3(),_q:new THREE.Quaternion(),_q2:new THREE.Quaternion(),_s:new THREE.Vector3(),_e:new THREE.Euler(),_c:new THREE.Color(),
 _up:new THREE.Vector3(0,1,0),_ax:new THREE.Vector3(1,0,0),_az:new THREE.Vector3(0,0,1),
 /* the debris mesh exists from the start, drawn once far below while the island loads, so its shader is ready (no stall on the first smash) */
 init(){if(this.im||typeof scene==='undefined')return;const im=this.im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),toon({color:'#ffffff'}),this.N);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;
  for(let i=0;i<this.N;i++)im.setColorAt(i,this._c.set('#ffffff'));this._p.set(0,-60,0);this._q.identity();this._s.set(.01,.01,.01);im.setMatrixAt(0,this._m.compose(this._p,this._q,this._s));im.count=1;scene.add(im);
  im.onAfterRender=function(){this.onAfterRender=function(){};if(!SARI.bits.length)this.count=0}},
 prep(){if(this.grid||!ISL.shops)return;const G=this.grid=new Map();for(const s of ISL.shops){const k=Math.floor(s.x/32)*100000+Math.floor(s.z/32);(G.get(k)||G.set(k,[]).get(k)).push(s)}},
 /* the first standing shop near (x,z) for which fn returns true */
 near(x,z,r,fn){this.prep();const G=this.grid;if(!G)return null;for(let a=Math.floor((x-r)/32);a<=Math.floor((x+r)/32);a++)for(let b=Math.floor((z-r)/32);b<=Math.floor((z+r)/32);b++){const L=G.get(a*100000+b);if(L)for(const s of L)if(!s.down&&Math.abs(s.x-x)<r&&Math.abs(s.z-z)<r&&fn(s))return s}return null},
 /* does a box (centre x,z, heading hx,hz, half length hl, half width hw) touch the shop (3.2 x 2.8 m) within m? (separating axes) */
 hits(s,x,z,hx,hz,hl,hw,m){const c=Math.cos(s.yaw),n=Math.sin(s.yaw),dx=s.x-x,dz=s.z-z,A=[hx,hz,-hz,hx,c,-n,n,c];
  for(let i=0;i<8;i+=2){const ax=A[i],az=A[i+1],ra=hl*Math.abs(hx*ax+hz*az)+hw*Math.abs(-hz*ax+hx*az),rb=1.6*Math.abs(c*ax-n*az)+1.4*Math.abs(n*ax+c*az);if(Math.abs(dx*ax+dz*az)>ra+rb+m)return false}return true},
 inst(s,show){const im=ISL.storeIm&&ISL.storeIm[s.i];if(!im)return;const e=im.userData.pc,A=e?e.src:im.instanceMatrix.array,o=s.j*16;if(!A||o+16>A.length)return;
  if(!s.m0)s.m0=Array.from(A.slice(o,o+16));if(show)for(let k=0;k<16;k++)A[o+k]=s.m0[k];else for(const k of [0,1,2,4,5,6,8,9,10])A[o+k]=0;
  if(e)PROPCULL.lx=1e9;else im.instanceMatrix.needsUpdate=true},
 /* its collision box out of (and back into) the building grid */
 col(s,on){const G=ISL.grid;if(!G)return;if(!on){s.cells=[];const cx=Math.floor(s.x/32),cz=Math.floor(s.z/32);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=(cx+a)*100000+(cz+b),L=G.get(k);if(!L)continue;const i=L.indexOf(s.bl);if(i>=0){L.splice(i,1);s.cells.push(k)}}}
  else{for(const k of s.cells||[]){const L=G.get(k)||G.set(k,[]).get(k);if(L.indexOf(s.bl)<0)L.push(s.bl)}s.cells=null}},
 smash(s,fx,fz,sp,me){if(s.down)return;s.down=1;s.t0=t;this.down.push(s);this.stats.smashed++;this.inst(s,false);this.col(s,false);
  const y=gy(s.x,s.z),R=Math.random;
  for(let i=0;i<18;i++)dmgFx(s.x+dmgRnd(3),y+.3+R()*2.2,s.z+dmgRnd(3),dmgRnd(2.5)+fx*sp*.12,.5+R()*1.4,dmgRnd(2.5)+fz*sp*.12,1.3+R()*.9,.5,1.8,.64,.6,.53,.8,.76,.7,-.35);   // dust
  for(let i=0;i<16;i++)dmgFx(s.x+dmgRnd(2),y+.4+R()*2,s.z+dmgRnd(2),dmgRnd(5)+fx*sp*.4,2+R()*4,dmgRnd(5)+fz*sp*.4,1+R()*.7,.09,.07,.56,.41,.26,.44,.31,.19,1);   // splinters
  this.burst(s,fx,fz,sp);
  if(typeof SFX!=='undefined'&&SFX.play)try{SFX.play('crash')}catch(_){}poleSfx('thud',s.x,s.z,1.2);
  if(typeof scare==='function')scare(s.x,s.z,26,10,8);
  if(me){DMG.shake=Math.max(DMG.shake,.45);try{crime('vandal',s.x,s.z)}catch(e){}}},
 /* the pieces: tin roof sheets, walls, awning, sign, counter, door and the goods, thrown the way the vehicle was going */
 burst(s,fx,fz,sp){this.init();if(!this.im)return;const R=Math.random,W=this.WALL[s.i]||'#e9e4da',S=this.SIGN[s.i]||'#f6d34a',c=Math.cos(s.yaw),n=Math.sin(s.yaw),y=gy(s.x,s.z);
  const P=[[1.7,.06,1.5,'#9aa3ab',.8,2.7,.7],[1.7,.06,1.5,'#9aa3ab',-.8,2.7,-.7],[1.5,1.2,.08,W,0,1.6,1.3],[1.5,1.2,.08,W,-.7,.8,-1.3],[.08,1.2,1.3,W,-1.5,1.3,.4],[.08,1.1,1.2,W,-1.5,.7,-.6],
   [1,.05,1.3,'#c8322b',1.9,2,.6],[1,.05,1.3,'#c8322b',1.9,2,-.6],[.1,.6,1.6,S,1.56,2.35,0],[.5,.9,1,'#c4a473',1.75,.45,.5],[.5,.9,1,'#c4a473',1.75,.45,-.6],[.05,.9,.9,'#30303a',1.51,1.3,0]];
  for(let k=0;k<6;k++)P.push([.22,.3,.18,this.GOODS[R()*this.GOODS.length|0],1.6+dmgRnd(.5),.9+R()*.6,dmgRnd(2)]);
  for(const q of P){if(this.bits.length>=this.N){this.bits.shift();this.redo=1}   /* the oldest go first (and every piece moves up one slot) */
   const a=q[4],b=q[6],x=s.x+a*c+b*n,z=s.z-a*n+b*c,ox=x-s.x,oz=z-s.z,ol=Math.hypot(ox,oz)||1,f=sp*(.25+R()*.45),sm=Math.min(q[0],q[1],q[2]);
   this.bits.push({s,x,y:y+q[5],z,vx:fx*f+ox/ol*(1+R()*2.5),vy:2+R()*4.5,vz:fz*f+oz/ol*(1+R()*2.5),rx:R()*6,ry:R()*6,rz:R()*6,wx:dmgRnd(12),wy:dmgRnd(12),wz:dmgRnd(12),
    sx:q[0],sy:q[1],sz:q[2],h:sm/2,flat:q[1]===sm?1:q[0]===sm?0:2,col:q[3],t:0,rest:false,yaw:0,mv:1})}
  this.paint()},
 /* colours go in once per change (the list only changes on a burst or when pieces go) */
 paint(){const im=this.im,c=this._c;if(!im)return;for(let i=0;i<this.bits.length;i++)im.setColorAt(i,c.set(this.bits[i].col));if(im.instanceColor)im.instanceColor.needsUpdate=true},
 /* only pieces that move are drawn again: flying ones, the sinking ones at the end, and those whose slot changed when others went */
 stepBits(dt){const L=this.bits,im=this.im;if(!im)return;let from=this.redo?0:L.length,ch=false;this.redo=0;
  for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.dead||p.t>47){L.splice(i,1);from=Math.min(from,i);continue}
   if(!p.rest){p.mv=1;p.vy-=18*dt;let nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;const cx=Math.floor(nx*2),cz=Math.floor(nz*2);if((cx!==p.cx||cz!==p.cz)&&blocked(nx,nz)){p.vx*=-.35;p.vz*=-.35;nx=p.x;nz=p.z}else{p.cx=cx;p.cz=cz}p.x=nx;p.z=nz;   /* walls: checked as a piece crosses into each new half-metre square */p.y+=p.vy*dt;p.rx+=p.wx*dt;p.ry+=p.wy*dt;p.rz+=p.wz*dt;
    const g=gy(p.x,p.z)+p.h;if(p.y<g){p.y=g;if(p.vy<-2.4){p.vy=-p.vy*.3;p.vx*=.55;p.vz*=.55;p.wx*=.5;p.wy*=.5;p.wz*=.5}else{p.rest=true;p.yaw=p.ry}}}
   else if(p.t>45){p.y-=dt*.25;p.mv=1}}   /* the rubble sinks away at the end */
  for(let i=0;i<L.length;i++){const p=L[i];if(!p.mv&&i<from)continue;p.mv=0;ch=true;this._p.set(p.x,p.y,p.z);
   if(p.rest){this._q.setFromAxisAngle(this._up,p.yaw);if(p.flat===0)this._q.multiply(this._q2.setFromAxisAngle(this._az,Math.PI/2));else if(p.flat===2)this._q.multiply(this._q2.setFromAxisAngle(this._ax,-Math.PI/2))}   /* lying flat */
   else this._q.setFromEuler(this._e.set(p.rx,p.ry,p.rz));
   this._s.set(p.sx,p.sy,p.sz);im.setMatrixAt(i,this._m.compose(this._p,this._q,this._s))}
  im.count=L.length;if(ch)im.instanceMatrix.needsUpdate=true;if(from<L.length)this.paint()},
 fix(s){if(!s.down)return;s.down=0;this.inst(s,true);this.col(s,true);const i=this.down.indexOf(s);if(i>=0)this.down.splice(i,1);for(const p of this.bits)if(p.s===s)p.dead=1;this.stats.rebuilt++},
 fixAll(){for(const s of this.down.slice())this.fix(s);for(const p of this.bits)p.dead=1},
 step(dt){if(this.bits.length)this.stepBits(dt);
  if(this.down.length&&(this.chkT-=dt)<=0){this.chkT=2;for(let i=this.down.length-1;i>=0;i--){const s=this.down[i];if(t-s.t0>40&&Math.hypot(focus.x-s.x,focus.z-s.z)>220)this.fix(s)}}
  if((this.trT-=dt)<=0){this.trT=2;treesReplant()}}
};
/* your vehicle at a shop (from dmgPre, before the move): hard enough and the shop goes, and you carry on through it, slower.
   The box tested runs from the back of the vehicle to as far ahead as stepCar's bumpers reach (carReach) plus this frame's move */
function sariCar(dt){if(!car.driving||!ISL.shops||!DMG.ready)return;const sp=Math.hypot(car.vx,car.vz);if(sp<3)return;const M=DMG_M[car.type];if(!(M>=.3)||.5*M*sp*sp<SARI.E)return;
 const P=car.P,fwd=car.vx*Math.cos(car.yaw)-car.vz*Math.sin(car.yaw)>=0?1:-1,hx=Math.cos(car.yaw)*fwd,hz=-Math.sin(car.yaw)*fwd,fx=car.vx/sp,fz=car.vz/sp,
  F=carReach(dt,sp)+sp*dt*1.5+.2,B=P.len/2,hl=(F+B)/2,o=(F-B)/2,x=car.x+hx*o,z=car.z+hz*o;
 SARI.near(x,z,hl+3,s=>{if(!SARI.hits(s,x,z,hx,hz,hl,Math.max(P.wid/2,1),.1))return false;const ex=s.x-car.x,ez=s.z-car.z,el=Math.hypot(ex,ez)||1,vn=(car.vx*ex+car.vz*ez)/el;
  if(vn<=0||.5*M*vn*vn<SARI.E)return false;   /* a glancing scrape, or too slow: the wall stops you as before */
  const k=Math.sqrt(Math.max(.05,1-SARI.E/(.5*M*sp*sp)));SARI.smash(s,fx,fz,sp,true);car.vx*=k;car.vz*=k;dmgHit(car,M>=1.6?5+Math.random()*5:10+Math.random()*6);return true})}
/* crashed traffic sliding into a shop (from dmgSlide) */
function sariSlide(v,T,sp){if(!ISL.shops)return;const M=DMG_M[v.ti]*(v.mode==='wreck'?1.5:1);if(!(M>=.3)||.5*M*sp*sp<SARI.E)return;const hx=Math.cos(v.yaw),hz=-Math.sin(v.yaw);
 SARI.near(v.x,v.z,T.len/2+3,s=>{if(!SARI.hits(s,v.x,v.z,hx,hz,T.len/2,T.wid/2,.2))return false;const ex=s.x-v.x,ez=s.z-v.z,el=Math.hypot(ex,ez)||1,vn=(v.sx*ex+v.sz*ez)/el;
  if(vn<=0||.5*M*vn*vn<SARI.E)return false;const k=Math.sqrt(Math.max(.05,1-SARI.E/(.5*M*sp*sp)));SARI.smash(s,v.sx/sp,v.sz/sp,sp,false);v.sx*=k;v.sz*=k;dmgHit(v,6+Math.random()*6);return true})}
try{SARI.init()}catch(e){console.warn('sari',e)}
//@@ 2230 RUBBLE

/* RUBBLE: a grenade from your launcher that lands on or beside a building brings it down: the walls drop away from the top
   in a second (the building shader cuts everything above the falling line inside its box), dust bursts out and a heap of
   broken blocks is left. Up to 8 at once; the oldest comes back first when more fall. Your flamethrower sets them alight. */
var RUBBLE={n:0,list:[],
 hit(x,z){if(!ISL.ch||typeof bfireNear!=='function')return;bfireNear(x,z,3.5,(i,B)=>{if(this.list.some(o=>o.i===i))return;this.down(i,B)})},
 down(i,B){const u=ISL.ch.u,k=this.n++%8,old=this.list.find(o=>o.k===k);if(old){scene.remove(old.g);this.list.splice(this.list.indexOf(old),1)}
  const cx=(B.x0+B.x1)/2,cz=(B.z0+B.z1)/2,y=heightAt(cx,cz),top=B.top!=null?B.top:y+6;
  u.uCrA.value[k].set(B.x0-.4,B.z0-.4,B.x1+.4,B.z1+.4);u.uCrB.value[k].set(top+1,0,0,0);
  const g=new THREE.Group(),W=B.x1-B.x0,D=B.z1-B.z0,n=Math.min(60,10+Math.round(W*D/4)),C=['#9a948a','#b8b0a2','#7a746b','#c9a27a','#6b5a4a'];
  for(let j=0;j<n;j++){const s=.4+Math.random()*1.1,m=new THREE.Mesh(new THREE.BoxGeometry(s,s*.6,s*(.6+Math.random())),new THREE.MeshLambertMaterial({color:C[j%5]}));
   const px=B.x0+Math.random()*W,pz=B.z0+Math.random()*D,hx=1-Math.abs(px-cx)/(W/2+.01),hz=1-Math.abs(pz-cz)/(D/2+.01);
   m.position.set(px,y+Math.random()*1.4*Math.max(.2,Math.min(hx,hz))+.1,pz);m.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);g.add(m)}
  g.position.y=-2.2;scene.add(g);this.list.push({i,B,k,g,y,top,t:0});
  for(let j=0;j<24;j++)try{bfxPuff(B.x0+Math.random()*W,y+1+Math.random()*(top-y),B.z0+Math.random()*D,1+Math.random()*2,2,6,3+Math.random()*2,.45)}catch(e){}
  try{DMG.shake=Math.max(DMG.shake,1)}catch(e){}scare(cx,cz,50,30,12);try{crime('vandal',cx,cz)}catch(e){}toast('The building comes down!',2)},
 step(dt){if(!ISL.ch)return;const u=ISL.ch.u;for(const o of this.list){if(o.t>=1.3)continue;o.t=Math.min(1.3,o.t+dt);const f=Math.min(1,o.t/1.1);
   u.uCrB.value[o.k].x=o.top+1-(o.top+1-(o.y+.4))*f*f;o.g.position.y=-2.2+2.2*Math.min(1,o.t/1.3)}},
 burn(x,z){if(typeof BFIRE==='undefined'||typeof bfireNear!=='function')return;const F=BFIRE;
  bfireNear(x,z,2.5,(i,B)=>{if(F.on.some(o=>o.i===i)||this.list.some(o=>o.i===i)||F.on.length>=F.max)return;const h=(F.heat.get(i)||0)+1.2;
   if(h<6){F.heat.set(i,h);return}F.heat.delete(i);const cx=(B.x0+B.x1)/2,cz=(B.z0+B.z1)/2;
   F.on.push({i,B,x:cx,z:cz,y:heightAt(cx,cz),top:Math.min(14,B.top||Math.max(4,Math.min(B.x1-B.x0,B.z1-B.z0)*.6)),t:0,dur:35+Math.random()*15,sp:2});
   try{bfxSetup(F.on[F.on.length-1],[[x,z]])}catch(e){}crime('vandal',cx,cz);scare(cx,cz,40,12,10)})}};
