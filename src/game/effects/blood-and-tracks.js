// Blood, tyre tracks, skid marks and hoof prints.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0350 BLOOD
const BLOOD={max:600,n:0,decN:0,grow:[],D:[]};
/* 2.28 (Kareem): only a serious crash bleeds. Somebody who gets up again (surv) or was only knocked over (dry) leaves nothing on the road */
const bleeds=a=>!(a&&(a.surv||a.dry)),HARD=11;   /* m/s, about 25 mph: slower than this and whoever you hit gets up again */
//@@ 0370 spray, splat, BTRK, stepBlood
function spray(x,y,z,dx,dz,n,force){
 for(let i=0;i<n&&BLOOD.n<BLOOD.max;i++){const j=BLOOD.n++,a=Math.random()*6.283,s=Math.random()*1.4;
  BLOOD.pos[j*3]=x;BLOOD.pos[j*3+1]=y;BLOOD.pos[j*3+2]=z;
  BLOOD.vel[j*3]=dx*force*(.4+Math.random())+Math.cos(a)*s;BLOOD.vel[j*3+1]=.8+Math.random()*2.4;BLOOD.vel[j*3+2]=dz*force*(.4+Math.random())+Math.sin(a)*s;BLOOD.life[j]=1.6}
}
function splat(x,z,r,grow,life){
 if(islandElev(x,z)<-.05)return;
 const i=BLOOD.decN++%400;_v.set(x,gy(x,z)+.035,z);_q.setFromAxisAngle(_up,Math.random()*6.28);_s.set(r,1,r*(.7+Math.random()*.5));BLOOD.D[i]={i,x,y:_v.y,z,q:_q.clone(),a:r,b:_s.z,t:life||(grow>.5?24:12)};
 BLOOD.dec.setMatrixAt(i,_m4.compose(_v,_q,_s));BLOOD.dec.count=Math.min(400,Math.max(BLOOD.dec.count,i+1));BLOOD.dec.instanceMatrix.needsUpdate=true;
 BLOOD.grow=BLOOD.grow.filter(q=>q.i!==i);if(grow)BLOOD.grow.push({i,x,z,y:_v.y,r,max:grow,rot:Math.random()*6.28});
}
/* 2.15 BTRK (Kareem): drive or walk through a pool of blood and you leave a short red track behind you, two tyre lines or
   footprints. 2.28: only about a metre of it, gone again after a few seconds */
var BTRK={pools:[],car:0,foot:0,d:0,lx:0,lz:0,side:0,
 pool(x,z){this.pools.push({x,z,t:t});if(this.pools.length>30)this.pools.shift()},
 step(dt){if(!this.pools.length||!STARTED)return;const drv=car.driving,x=drv?car.x:player.position.x,z=drv?car.z:player.position.z;
  for(const q of this.pools){if(t-q.t>20||q.u)continue;if(Math.hypot(q.x-x,q.z-z)<(drv?1.7:1.1)){q.u=1;if(drv)this.car=1.1;else this.foot=1.4}}
  const m=Math.hypot(x-this.lx,z-this.lz);if(m>6){this.lx=x;this.lz=z;return}this.d+=m;this.lx=x;this.lz=z;
  if(drv&&this.car>0){if(this.d<.22)return;this.car-=this.d;this.d=0;const y=car.yaw,rx=Math.sin(y),rz=Math.cos(y),w=.62,r=.05+.05*Math.min(1,this.car);
   splat(x+rx*w,z+rz*w,r,0,5);splat(x-rx*w,z-rz*w,r,0,5)}
  else if(!drv&&this.foot>0){if(this.d<.55)return;this.foot-=this.d;this.d=0;const y=pAnim&&pAnim.head!=null?pAnim.head:0,rx=Math.cos(y),rz=-Math.sin(y),sd=(this.side^=1)?.13:-.13;
   splat(x+rx*sd,z+rz*sd,.045+.035*Math.min(1,this.foot/1.4),0,5)}
  else this.d=0}};
function stepBlood(dt){
 const P=BLOOD.pos,Vv=BLOOD.vel,L=BLOOD.life;
 for(let j=0;j<BLOOD.n;j++){
  Vv[j*3+1]-=9.8*dt;P[j*3]+=Vv[j*3]*dt;P[j*3+1]+=Vv[j*3+1]*dt;P[j*3+2]+=Vv[j*3+2]*dt;L[j]-=dt;
  const g=gy(P[j*3],P[j*3+2]);
  if(P[j*3+1]<g+.03||L[j]<=0){if(L[j]>0&&Math.random()<.3)splat(P[j*3],P[j*3+2],.05+Math.random()*.09);
   const k=--BLOOD.n;P[j*3]=P[k*3];P[j*3+1]=P[k*3+1];P[j*3+2]=P[k*3+2];Vv[j*3]=Vv[k*3];Vv[j*3+1]=Vv[k*3+1];Vv[j*3+2]=Vv[k*3+2];L[j]=L[k];j--}}
 BLOOD.pts.geometry.attributes.position.needsUpdate=true;BLOOD.pts.geometry.setDrawRange(0,BLOOD.n);BLOOD.pts.material.size=camMode==='chase'?.12:.12*R.domElement.height/VIEW;   // the map camera is orthographic: there size is in pixels
 for(const q of BLOOD.grow){if(q.r>=q.max)continue;q.r=Math.min(q.max,q.r+dt*.18);_v.set(q.x,q.y,q.z);_q.setFromAxisAngle(_up,q.rot);_s.set(q.r,1,q.r*.8);BLOOD.dec.setMatrixAt(q.i,_m4.compose(_v,_q,_s));BLOOD.dec.instanceMatrix.needsUpdate=true;const d=BLOOD.D[q.i];if(d){d.a=q.r;d.b=q.r*.8;d.q.copy(_q)}}
 BLOOD.grow=BLOOD.grow.filter(q=>q.r<q.max);
 /* every mark dries up: after its time it shrinks away */
 let ch=false;for(let i=0;i<BLOOD.D.length;i++){const d=BLOOD.D[i];if(!d||(d.t-=dt)>1.5)continue;ch=true;
  if(d.t<=0){BLOOD.D[i]=null;_s.set(0,0,0)}else{const k=d.t/1.5;_s.set(d.a*k,1,d.b*k)}
  BLOOD.dec.setMatrixAt(i,_m4.compose(_v.set(d.x,d.y,d.z),d.q,_s))}
 if(ch)BLOOD.dec.instanceMatrix.needsUpdate=true;
}
//@@ 2420 TRACKS
/* TRACKS: marks left behind for a minute, then fading (Kareem): tyre tracks in the sand from cars, bikes and bicycles,
   black skid marks on the road when you slide round a corner, hoof prints from horses and a thin line from a skateboard on sand.
   One instanced mesh, a ring of N small quads; each remembers when it was laid and fades out over its last 15 s. */
var TRACKS={N:5000,i:0,t:0,LIFE:60,m:null,last:{},
 init(){const T=THREE,N=this.N,c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),gr=x.createRadialGradient(16,16,4,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);
  const g=new T.InstancedBufferGeometry();const b=new T.PlaneGeometry(1,1);b.rotateX(-Math.PI/2);g.index=b.index;g.attributes.position=b.attributes.position;g.attributes.uv=b.attributes.uv;
  this.P=new Float32Array(N*4);this.S=new Float32Array(N*4);this.C=new Float32Array(N*3);for(let k=0;k<N;k++)this.S[k*4+3]=-999;
  g.setAttribute('iP',this.aP=new T.InstancedBufferAttribute(this.P,4));g.setAttribute('iS',this.aS=new T.InstancedBufferAttribute(this.S,4));g.setAttribute('iC',this.aC=new T.InstancedBufferAttribute(this.C,3));
  for(const a of [this.aP,this.aS,this.aC])a.setUsage(T.DynamicDrawUsage);g.instanceCount=N;
  const m=new T.ShaderMaterial({uniforms:{uNow:{value:0},uLife:{value:this.LIFE},map:{value:new T.CanvasTexture(c)}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
   vertexShader:`attribute vec4 iP;attribute vec4 iS;attribute vec3 iC;uniform float uNow,uLife;varying vec2 vUv;varying float vA;varying vec3 vC;
    void main(){float age=uNow-iS.w;vA=iS.z*clamp((uLife-age)/15.,0.,1.)*step(0.,age);vUv=uv;vC=iC;float c=cos(iP.w),s=sin(iP.w);vec2 q=position.xz*iS.xy;
     vec3 w=vec3(iP.x+q.x*c+q.y*s,iP.y,iP.z-q.x*s+q.y*c);gl_Position=vA<.002?vec4(0.,0.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`uniform sampler2D map;varying vec2 vUv;varying float vA;varying vec3 vC;void main(){float a=texture2D(map,vUv).a;a=max(a,smoothstep(.5,.3,abs(vUv.x-.5))*.8);gl_FragColor=vec4(vC,a*vA);}`});
  this.mat=m;this.m=new T.Mesh(g,m);this.m.frustumCulled=false;this.m.renderOrder=2;scene.add(this.m)},
 put(x,z,yaw,w,l,col,a){const k=this.i;this.i=(this.i+1)%this.N;const y=Math.max(heightAt(x,z),0)+.03;
  this.P.set([x,y,z,yaw],k*4);this.S.set([w,l,a,this.t],k*4);this.C.set(col,k*3);this.dirty=true},
 sand(x,z){return ISL.onSand?ISL.onSand(x,z):islandElev(x,z)<1.2},
 trail(key,x,z,gap,fn){const L=this.last[key];if(!L||Math.hypot(x-L[0],z-L[1])>6){this.last[key]=[x,z,0];return}const d=Math.hypot(x-L[0],z-L[1]);if(d<gap)return;
  const yaw=Math.atan2(x-L[0],z-L[1]);fn((x+L[0])/2,(z+L[1])/2,yaw,d,L[2]);this.last[key]=[x,z,L[2]+1]},
 step(dt){if(!this.m){if(typeof ISL==='undefined'||!ISL.ready)return;this.init()}this.t+=dt;this.mat.uniforms.uNow.value=this.t;
  const SAND=[.42,.33,.22],RUB=[.06,.06,.07],live={};
  if(car.driving&&car.P){const fx=Math.cos(car.yaw),fz=-Math.sin(car.yaw),rx=-fz,rz=fx,sp=Math.hypot(car.vx||0,car.vz||0),slip=Math.abs((car.vx||0)*rx+(car.vz||0)*rz),bk=-(car.len||car.P.len||4)*.32;
   const wh=car.P.bike?[[0,'b']]:[[(car.P.wid||1.8)*.42,'l'],[-(car.P.wid||1.8)*.42,'r']];
   for(const [o,n] of wh){const x=car.x+fx*bk+rx*o,z=car.z+fz*bk+rz*o,key='car'+n;live[key]=1;if(sp<.6){delete this.last[key];continue}
    const onS=this.sand(x,z),skid=!onS&&slip>2.4;if(!onS&&!skid){delete this.last[key];continue}
    this.trail(key,x,z,.45,(mx,mz,yaw,d)=>this.put(mx,mz,yaw,car.P.bike?.12:.26,d+.08,onS?SAND:RUB,onS?.75:Math.min(.85,.3+slip*.08)))}}
  if(MODE&&MODE.name==='horse'&&MODE.H){const h=MODE.H;live.horse=1;if(this.sand(h.x,h.z))this.trail('horse',h.x,h.z,.55,(mx,mz,yaw,d,n)=>{const s=n%2?1:-1,ox=Math.cos(yaw)*.18*s,oz=-Math.sin(yaw)*.18*s;this.put(mx+ox,mz+oz,yaw,.16,.2,SAND,.85)});else delete this.last.horse}
  if(MODE&&MODE.name==='skate'&&MODE.S){const S=MODE.S;live.skate=1;if(this.sand(S.x,S.z))this.trail('skate',S.x,S.z,.4,(mx,mz,yaw,d)=>{const ox=Math.cos(yaw)*.09,oz=-Math.sin(yaw)*.09;this.put(mx+ox,mz+oz,yaw,.05,d+.05,SAND,.7);this.put(mx-ox,mz-oz,yaw,.05,d+.05,SAND,.7)});else delete this.last.skate}
  for(const k in this.last)if(!live[k])delete this.last[k];
  if(this.dirty){this.dirty=false;this.aP.needsUpdate=this.aS.needsUpdate=this.aC.needsUpdate=true}}};
