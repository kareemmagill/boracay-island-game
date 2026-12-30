// Smoke, sparks, flames and burning buildings.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0970 dmgFx, dmgRnd, dmgSmoke, dmgFire, dmgSpark, dmgParts
// ---- particles (a pool; swap-remove, no allocation per frame)
function dmgFx(x,y,z,vx,vy,vz,life,s0,s1,r0,g0,b0,r1,g1,b1,grav){
 if(DMG.n>=DMG.N)return;const i=DMG.n++,j=i*3,P=DMG.P,V=DMG.V,C0=DMG.C0,C1=DMG.C1;
 P[j]=x;P[j+1]=y;P[j+2]=z;V[j]=vx;V[j+1]=vy;V[j+2]=vz;DMG.L[i]=DMG.ML[i]=life;DMG.S0[i]=s0;DMG.S1[i]=s1;
 C0[j]=r0;C0[j+1]=g0;C0[j+2]=b0;C1[j]=r1;C1[j+1]=g1;C1[j+2]=b1;DMG.G[i]=grav;DMG.R[i]=Math.random()*6.28}
const dmgRnd=a=>(Math.random()-.5)*a;
function dmgSmoke(x,y,z,dark,sz){const k=.8+Math.random()*.5;
 if(dark)dmgFx(x+dmgRnd(.4),y,z+dmgRnd(.4),dmgRnd(.6),1.6+Math.random(),dmgRnd(.6),2.2+Math.random(),.25*sz,1.3*sz*k,.1,.09,.09,.32,.3,.3,-1);
 else dmgFx(x+dmgRnd(.4),y,z+dmgRnd(.4),dmgRnd(.5),1.3+Math.random()*.8,dmgRnd(.5),1.8+Math.random(),.2*sz,1*sz*k,.5,.5,.5,.8,.79,.77,-1)}
function dmgFire(x,y,z,sz){dmgFx(x+dmgRnd(.5*sz),y,z+dmgRnd(.5*sz),dmgRnd(.5),2+Math.random()*1.5,dmgRnd(.5),.35+Math.random()*.3,.28*sz,.05,1,.9,.35,.95,.25,.05,-2)}
function dmgSpark(x,y,z,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=2+Math.random()*4;dmgFx(x,y,z,Math.cos(a)*s,1.5+Math.random()*3,Math.sin(a)*s,.25+Math.random()*.25,.06,.03,1,.95,.6,1,.55,.15,1)}}
function dmgParts(dt){
 const P=DMG.P,V=DMG.V,L=DMG.L,ML=DMG.ML,S0=DMG.S0,S1=DMG.S1,C0=DMG.C0,C1=DMG.C1,G=DMG.G,R=DMG.R,m=DMG.mesh,c=DMG._c;
 const wx=typeof BOAT!=='undefined'&&BOAT.W?BOAT.W.x*.9:.5,wz=typeof BOAT!=='undefined'&&BOAT.W?BOAT.W.z*.9:.2;let n=DMG.n;const fp=typeof FPV!=='undefined'&&FPV&&FPV.act()?pcam.position:null;
 for(let i=0;i<n;i++){
  L[i]-=dt;
  if(L[i]<=0){const k=--n;if(k!==i){const j=i*3,q=k*3;for(let a=0;a<3;a++){P[j+a]=P[q+a];V[j+a]=V[q+a];C0[j+a]=C0[q+a];C1[j+a]=C1[q+a]}L[i]=L[k];ML[i]=ML[k];S0[i]=S0[k];S1[i]=S1[k];G[i]=G[k];R[i]=R[k]}i--;continue}
  const j=i*3,g=G[i];
  if(g>0){V[j+1]-=9.8*g*dt;P[j]+=V[j]*dt;P[j+1]+=V[j+1]*dt;P[j+2]+=V[j+2]*dt;
   const gr=gy(P[j],P[j+2]);if(P[j+1]<gr+.05){P[j+1]=gr+.05;if(V[j+1]<0)V[j+1]*=-.3;V[j]*=.6;V[j+2]*=.6}}
  else{const k=Math.max(0,1-dt*1.4);V[j]=V[j]*k+wx*dt*-g*.6;V[j+2]=V[j+2]*k+wz*dt*-g*.6;V[j+1]=V[j+1]*Math.max(0,1-dt*.5)-g*.5*dt;P[j]+=V[j]*dt;P[j+1]+=V[j+1]*dt;P[j+2]+=V[j+2]*dt}
  const f=1-L[i]/ML[i];let s=S0[i]+(S1[i]-S0[i])*f;if(fp){const d=Math.hypot(P[j]-fp.x,P[j+1]-fp.y,P[j+2]-fp.z);if(d<4.5)s*=.1+.9*Math.pow(Math.max(0,(d-.8)/3.7),1.6)}   /* 2.36: first person: a puff right in front of your eyes stays a wisp, so you can see past your own smoking engine */
  DMG._p.set(P[j],P[j+1],P[j+2]);DMG._q.setFromAxisAngle(DMG._ax,R[i]+f*1.5);DMG._s.set(s,s,s);DMG._m.compose(DMG._p,DMG._q,DMG._s);m.setMatrixAt(i,DMG._m);
  c.setRGB(C0[j]+(C1[j]-C0[j])*f,C0[j+1]+(C1[j+1]-C0[j+1])*f,C0[j+2]+(C1[j+2]-C0[j+2])*f);m.setColorAt(i,c)}
 DMG.n=n;m.count=n;if(n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
}
//@@ 1020 dmgEmit, dmgSpread
// smoke and fire from one damaged vehicle at (x,z) facing yaw, its ground at yb
function dmgEmit(o,dt,x,z,yaw,len,yb,bike){
 const f=dmgHP(o)/dmgMax(o),burn=o.burnT!=null;if(f>=.5&&!burn)return;
 if(Math.abs(x-focus.x)>200||Math.abs(z-focus.z)>200)return;
 const ex=x+Math.cos(yaw)*len*(bike?0:.3),ez=z-Math.sin(yaw)*len*(bike?0:.3),ey=yb+(bike?.7:1.15);
 const sr=burn?14:f<.25?8:4,fr=burn?6:f<.25?3.5:0;if(burn&&typeof bfxTongues==='function')bfxTongues(o._fs||(o._fs=1+Math.random()*50),ex,ey-.45,ez,len*.3,bike?1:2,bike?1.5:2.1,1);
 o.es=(o.es||0)+dt*sr;while(o.es>=1){o.es-=1;dmgSmoke(ex,ey+(burn?1:0),ez,burn||f<.25,burn?1.5:1)}
 if(fr){o.ef=(o.ef||0)+dt*fr;while(o.ef>=1){o.ef-=1;const r=burn?len*.35:.2;dmgFire(ex+dmgRnd(r),ey-(burn?.3:0),ez+dmgRnd(r),burn?1.6:.8)}}
}
// fire spreads: anything burning scorches the vehicles parked right next to it (and the player's)
function dmgSpread(o,dt){const x=o===car?car.x:o.x,z=o===car?car.z:o.z;
 for(const w of VEH)if(w!==o&&w.mode!=='wreck'&&Math.abs(w.x-x)<6.5&&Math.abs(w.z-z)<6.5&&Math.hypot(w.x-x,w.z-z)<6.5)dmgHit(w,14*dt);
 if(o!==car&&car.spawned&&Math.hypot(car.x-x,car.z-z)<6.5)dmgHit(car,14*dt)}
//@@ 1090 BFIRE, BFX, bfxInit, bfxFlush, bfxFl, bfxTongues, bfxPuff, bfxSlot, bfxSetup, bfxEnd, bfxClear, …

// ---------- building fires: two or more burning cars against a building for a few seconds set it alight ----------
var BFIRE={on:[],heat:new Map(),t:0,max:4,burned:0};
/* ---- how a building fire looks: flame tongues out of the windows (pooled, one instanced quad each, a toon-banded flame
   shader), the openings glowing (building shader, ISL.ch), roof-edge flames once it is fully involved, dark alpha-blended
   smoke puffs that rise 60-80 m and lean downwind, walls charring, then a smoulder. Caps: 300 flames / 250 puffs
   (150 / 120 on phones), fewer and bigger far away. Nothing is allocated per frame. */
var BFX={ready:false,t:0,fN:0,fMax:300,sN:0,sMax:250,slots:[null,null,null,null,null,null],ash:[],v3:new THREE.Vector3(),bi:new Int16Array(96),dirty:false};
function bfxInit(){const X=BFX,app=typeof APP!=='undefined'&&APP;X.fMax=app?150:300;X.sMax=app?120:250;
 const pl=new THREE.PlaneGeometry(1,1);
 const mk=(N,names)=>{const g=new THREE.InstancedBufferGeometry();g.index=pl.index;g.setAttribute('position',pl.attributes.position);g.setAttribute('uv',pl.attributes.uv);
  for(const nm of names){const a=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(nm,a)}g.instanceCount=0;return g};
 const U=X.U={uT:{value:0},uTop:{value:0},uFogC:{value:new THREE.Color('#ffffff')},uFogN:{value:1e5},uFogF:{value:2e5}};
 const NZ=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
`;
 /* a flame tongue: anchored at aP.xyz, aP.w tall, aQ.x wide; it leans out along aN.xy by aN.z then rises; on screen it always
    has some length, so from straight above it juts out of the wall instead of vanishing */
 const FV=`attribute vec4 aP;attribute vec4 aQ;attribute vec4 aN;uniform float uT;varying vec2 vUv;varying float vS;varying float vI;varying float vFd;
void main(){vUv=uv;vS=aQ.y;vI=aQ.z;vec4 c=viewMatrix*vec4(aP.xyz,1.);
vec3 tw=vec3(aN.x*aN.z,1.,aN.y*aN.z)*aP.w;vec2 d=(mat3(viewMatrix)*tw).xy;float L=length(d);vec2 dn=L>.001*aP.w?d/L:vec2(0.,1.);L=max(L,aP.w*.6);
vec2 sd=vec2(dn.y,-dn.x);float sw=sin(uT*5.3+aQ.y*6.283+uv.y*2.6)*.16*uv.y*aQ.x;
c.xy+=dn*(uv.y-.08)*L+sd*((uv.x-.5)*aQ.x+sw);vFd=-c.z;gl_Position=projectionMatrix*c;}`;
 const FF=`uniform float uT;uniform vec3 uFogC;uniform float uFogN;uniform float uFogF;varying vec2 vUv;varying float vS;varying float vI;varying float vFd;
`+NZ+`void main(){float y=vUv.y,x=(vUv.x-.5)*2.,t=uT*2.4+vS*9.;
float n=nz(vec2(vUv.x*3.+vS*5.,y*4.-t*1.7))*.62+nz(vec2(vUv.x*7.-vS,y*9.-t*3.1))*.38;
float w=pow(1.-y,.6)*(.6+.7*vI);
float m=w*(.72+.56*n)-abs(x+(n-.5)*.8*y)-(1.-vI)*.35*y;m=min(m,.12+y*4.);
if(m<.06)discard;
vec3 c=m>.42?vec3(1.,.93,.55):m>.2?vec3(1.,.58,.12):vec3(.86,.22,.05);
gl_FragColor=vec4(mix(c,uFogC,smoothstep(uFogN,uFogF,vFd)*.5),1.);}`;
 /* a smoke puff: a camera-facing round puff with a ragged edge, lit from above in three bands */
 const SV=`attribute vec4 aP;attribute vec4 aQ;varying vec2 vUv;varying vec2 vSp;varying vec4 vQ;varying float vFd;varying vec2 vSc;
void main(){vUv=uv;vQ=aQ;vec4 c=viewMatrix*vec4(aP.xyz,1.);float cs=cos(aQ.w),sn=sin(aQ.w);vec2 o=uv-.5;o=vec2(o.x*cs-o.y*sn,o.x*sn+o.y*cs);vSp=o;
c.xy+=o*aP.w;vFd=-c.z;gl_Position=projectionMatrix*c;vSc=gl_Position.xy/gl_Position.w;}`;
 const SF=`uniform vec3 uFogC;uniform float uFogN;uniform float uFogF;uniform float uTop;varying vec2 vUv;varying vec2 vSp;varying vec4 vQ;varying float vFd;varying vec2 vSc;
`+NZ+`void main(){vec2 p=vUv-.5;float n=nz(vUv*3.5+vQ.z*7.)*.6+nz(vUv*7.+vQ.z*3.)*.4;float r=length(p)*2.+(n-.5)*.55;
float a=smoothstep(1.,.62,r)*vQ.x*smoothstep(3.,16.,vFd)*mix(1.,.25+.55*smoothstep(.1,.55,length(vSc*vec2(1.6,1.))),uTop);if(a<.01)discard;
float lt=vSp.y*1.5+vSp.x*.45+(n-.5)*.45;vec3 c=vec3(vQ.y)*(lt>.14?1.75:lt>-.22?1.:.62)+vec3(.02,.015,.01);
gl_FragColor=vec4(mix(c,uFogC,smoothstep(uFogN,uFogF,vFd)),a);}`;
 const gF=X.gF=mk(X.fMax,['aP','aQ','aN']),gS=X.gS=mk(X.sMax,['aP','aQ']);
 X.fP=gF.attributes.aP.array;X.fQ=gF.attributes.aQ.array;X.fA=gF.attributes.aN.array;X.sP=gS.attributes.aP.array;X.sQ=gS.attributes.aQ.array;
 X.fm=new THREE.Mesh(gF,new THREE.ShaderMaterial({uniforms:U,vertexShader:FV,fragmentShader:FF,side:THREE.DoubleSide}));
 X.sm=new THREE.Mesh(gS,new THREE.ShaderMaterial({uniforms:U,vertexShader:SV,fragmentShader:SF,side:THREE.DoubleSide,transparent:true,depthWrite:false}));
 for(const m of [X.fm,X.sm]){m.frustumCulled=false;scene.add(m)}X.fm.renderOrder=2;X.sm.renderOrder=6;
 const N=X.sMax;X.SP=new Float32Array(N*3);X.SV=new Float32Array(N*3);X.SA=new Float32Array(N);X.SL=new Float32Array(N);X.S0=new Float32Array(N);X.S1=new Float32Array(N);X.SD=new Float32Array(N);X.SK=new Float32Array(N);X.SR=new Float32Array(N);
 /* the flame buffer is handed to the GPU once per frame, just before the frame is drawn, so tongues added late in the frame still show */
 const prev=scene.onBeforeRender;scene.onBeforeRender=function(a,b,c,d){if(prev)prev.call(this,a,b,c,d);if(X.dirty)bfxFlush()};
 X.ready=true}
function bfxFlush(){const X=BFX,g=X.gF;g.instanceCount=X.fN;
 for(const nm of ['aP','aQ','aN']){const a=g.attributes[nm];a.updateRange.offset=0;a.updateRange.count=Math.max(4,X.fN*4);a.needsUpdate=true}X.fN=0;X.dirty=false}
/* one flame tongue */
function bfxFl(x,y,z,nx,nz,lean,h,w,seed,inten){const X=BFX;if(!X.ready||X.fN>=X.fMax||inten<=.02)return;const i=X.fN++,j=i*4,P=X.fP,Q=X.fQ,A=X.fA;
 P[j]=x;P[j+1]=y;P[j+2]=z;P[j+3]=h;Q[j]=w;Q[j+1]=seed;Q[j+2]=Math.min(1,inten);Q[j+3]=0;A[j]=nx;A[j+1]=nz;A[j+2]=lean;A[j+3]=0}
/* a small fire (a car, a wreck, a palm crown): n tongues round (x,z), each with a fixed place from its seed */
function bfxTongues(seed,x,y,z,r,n,h,inten){const t=BFX.t;for(let k=0;k<n;k++){const a=seed*3.7+k*2.4,q=(seed*7.13+k*.37)%1,rr=r*(.2+.6*q);
 bfxFl(x+Math.cos(a)*rr,y,z+Math.sin(a)*rr,0,0,0,h*(.8+.2*Math.sin(seed+k*1.7+t*1.3))*(.75+.5*q),h*.62,seed+k*.73,inten)}}
/* one smoke puff */
function bfxPuff(x,y,z,vy,s0,s1,life,dark){const X=BFX;if(!X.ready||X.sN>=X.sMax)return;const i=X.sN++,j=i*3;
 X.SP[j]=x;X.SP[j+1]=y;X.SP[j+2]=z;X.SV[j]=(Math.random()-.5)*.8;X.SV[j+1]=vy;X.SV[j+2]=(Math.random()-.5)*.8;
 X.SA[i]=0;X.SL[i]=life;X.S0[i]=s0;X.S1[i]=s1;X.SD[i]=dark;X.SK[i]=Math.random()*10;X.SR[i]=Math.random()*6.283}
/* a char / glow slot in the building shader; a building that burns again reuses its own */
function bfxSlot(own){const X=BFX,S=X.slots,ch=ISL.ch;if(!ch)return -1;let k=-1,old=1e18;
 for(let i=0;i<6;i++)if(S[i]&&S[i].B===own.B){k=i;break}
 if(k<0)for(let i=0;i<6;i++){const q=S[i];if(!q){k=i;break}if(!q.live&&q.st<old){old=q.st;k=i}}
 if(k<0)return -1;const u=ch.u,B=own.B,fx=own.fx;S[k]={own,B,live:true,st:performance.now()};
 u.uChA.value[k].set(B.x0-.3,B.z0-.3,B.x1+.3,B.z1+.3);u.uChB.value[k].set(fx.base-1.5,fx.top+1.2,0,0);u.uChC.value[k].set(fx.ix,fx.iz,0,-1e9);
 u.uChN.value=Math.max(u.uChN.value,k+1);return k}
/* at ignition: the windows (one per 3.4 m bay per 3 m floor, as the facade texture has them), their outward side, when each
   catches (spreading out from the burning cars and up floor by floor) and when it burns out; points along the roof edge */
function bfxSetup(o,fires){if(!o||o.fx)return;const B=o.B,p=B.p,n=p.length/2,base=o.y;
 const H=B.top!=null&&B.top-base>2?Math.min(40,B.top-base):3,nf=Math.max(1,Math.floor(H/3+.01)),top=base+H;
 let ix=o.x,iz=o.z,bd=1e18;if(fires)for(const f of fires){const d=(f[0]-o.x)**2+(f[1]-o.z)**2;if(d<bd){bd=d;ix=Math.max(B.x0,Math.min(B.x1,f[0]));iz=Math.max(B.z0,Math.min(B.z1,f[1]))}}
 const ins=(x,z)=>{let c=false;for(let i=0,j=n-1;i<n;j=i++){const xi=p[2*i],zi=p[2*i+1],xj=p[2*j],zj=p[2*j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
 const W=[],R=[];let per=0;
 for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[2*i],az=p[2*i+1],dx=p[2*j]-ax,dz=p[2*j+1]-az,L=Math.hypot(dx,dz);if(L<.05)continue;
  const ux=dx/L,uz=dz/L;let nx=uz,nz=-ux;if(ins(ax+dx/2+nx*.4,az+dz/2+nz*.4)){nx=-nx;nz=-nz}
  for(let k=Math.ceil(per/3.4-.5);(k+.5)*3.4<per+L;k++){const u=(k+.5)*3.4-per;if(u<.5||u>L-.5)continue;for(let f=0;f<nf;f++)W.push([ax+ux*u,base+f*3+1.6,az+uz*u,nx,nz,f])}
  for(let u=1.2;u<L-.4;u+=4)R.push([ax+ux*u,top+.2,az+uz*u,nx,nz]);per+=L}
 const pick=(a,m)=>{if(a.length<=m)return a;const r=[],st=a.length/m;for(let k=0;k<m;k++)r.push(a[Math.floor(k*st)]);return r};
 const w=pick(W,64),r=pick(R,20),S=Math.min(o.dur*.3,14);let maxR=1;for(const q of w)maxR=Math.max(maxR,Math.hypot(q[0]-ix,q[2]-iz));
 const bw=new Float32Array(w.length*9),br=new Float32Array(r.length*6);
 w.forEach((q,k)=>{const j=k*9,hd=Math.hypot(q[0]-ix,q[2]-iz);bw[j]=q[0];bw[j+1]=q[1];bw[j+2]=q[2];bw[j+3]=q[3];bw[j+4]=q[4];
  bw[j+5]=S*.9*Math.max(hd/maxR,q[5]/nf)+Math.random()*S*.1+1.2;bw[j+6]=o.dur*(.74+Math.random()*.2);bw[j+7]=1+Math.random()*40;bw[j+8]=q[5]});
 r.forEach((q,k)=>{const j=k*6;br[j]=q[0];br[j+1]=q[1];br[j+2]=q[2];br[j+3]=q[3];br[j+4]=q[4];br[j+5]=1+Math.random()*40});
 o.fx={base,H,nf,top,ix,iz,maxR,S,bw,nw:w.length,br,nr:r.length,acc:0,eacc:0,slot:-1};o.fx.slot=bfxSlot(o)}
/* the fire is out: the walls stay charred, the openings glow dull red a while and it smoulders */
function bfxEnd(o){const fx=o.fx;if(!fx)return;const s=fx.slot>=0?BFX.slots[fx.slot]:null;
 const a={fx,x:o.x,z:o.z,B:o.B,t:0,dur:45,slot:fx.slot,acc:0};if(s&&s.own===o){s.own=a;s.live=false;s.st=performance.now()}BFX.ash.push(a)}
/* a new life: every fire and smoulder out (the char stays) */
function bfxClear(){const X=BFX,u=ISL.ch&&ISL.ch.u;for(let i=0;i<6;i++){const s=X.slots[i];if(!s)continue;s.live=false;s.own=null;if(u)u.uChB.value[i].w=0}X.ash.length=0}
function bfxStep(dt){const X=BFX;if(!X.ready){if(typeof DMG==='undefined'||!DMG.ready||!ISL.ready)return;bfxInit()}
 X.t+=dt;X.fr=(X.fr||0)+1;const U=X.U,ch=ISL.ch,F=BFIRE,app=typeof APP!=='undefined'&&APP;U.uT.value=X.t;if(ch)ch.u.uChT.value=X.t;
 if(scene.fog){U.uFogC.value.copy(scene.fog.color);U.uFogN.value=scene.fog.near;U.uFogF.value=scene.fog.far}
 /* looking (nearly) straight down, the column would hide the player: thin it over the middle of the screen */
 {const c=typeof curCam==='function'?curCam():null;let tp=0;if(c){if(c.isOrthographicCamera)tp=1;else{c.getWorldDirection(X.v3);tp=Math.min(1,Math.max(0,(-X.v3.y-.7)/.2))}}U.uTop.value=tp}
 const fc=typeof focus!=='undefined'&&focus?focus:player.position,Wd=typeof BOAT!=='undefined'&&BOAT.W?BOAT.W:{x:.4,z:.9},rnd=Math.random;
 const puffMax=app?6:12,life0=app?9:12;
 /* burning buildings, nearest first */
 for(let pass=0;pass<F.on.length;pass++){let o=null,bd=1e18;for(const q of F.on){if(q._bx===X.fr)continue;const d=(q.x-fc.x)**2+(q.z-fc.z)**2;if(d<bd){bd=d;o=q}}
  if(!o)break;o._bx=X.fr;if(!o.fx)bfxSetup(o,null);const fx=o.fx,life=o.t/o.dur,d=Math.sqrt(bd),st=d<180?1:d<380?2:3,wsc=st>1?1.3:1;
  const frac=Math.min(1,o.t/(fx.S*.9));
  if(fx.slot>=0&&ch){const s=X.slots[fx.slot];if(s&&s.own===o){const u=ch.u;u.uChB.value[fx.slot].z=Math.min(1,.06+o.t/(o.dur*.6));
   u.uChB.value[fx.slot].w=life<.85?Math.min(1,o.t/1.5):.3+.7*Math.max(0,(1-life)/.15);
   u.uChC.value[fx.slot].set(fx.ix,fx.iz,fx.maxR*frac+1.5,fx.base+3*(Math.floor(frac*fx.nf)+1))}}
  /* window flames */
  const bw=fx.bw;let nb=0;
  for(let k=0;k<fx.nw;k++){const j=k*9,wI=Math.min(1,Math.max(0,(o.t-bw[j+5])/2.5))*Math.min(1,Math.max(0,(bw[j+6]-o.t)/3));if(wI<=0)continue;
   if(nb<96)X.bi[nb++]=k;if(k%st)continue;const sd=bw[j+7],q=sd%1,nx=bw[j+3],nz=bw[j+4];
   bfxFl(bw[j]+nx*.25,bw[j+1]-.5,bw[j+2]+nz*.25,nx,nz,.45,(2.1+1.7*wI)*(.8+.4*q)*wsc,1.75*wsc*(.75+.35*wI),sd,wI);
   if(st===1&&d<130&&wI>.7)bfxFl(bw[j]+nx*.2+nz*.5,bw[j+1]-.7,bw[j+2]+nz*.2-nx*.5,nx,nz,.3,1.5+q,1.1,sd+3.1,wI*.9)}
  /* the roof edge, once it is fully involved */
  const inv=Math.min(1,Math.max(0,(o.t-fx.S-1)/4))*Math.min(1,Math.max(0,(o.dur*.8-o.t)/4)),br=fx.br;
  if(inv>0)for(let k=0;k<fx.nr;k+=st){const j=k*6,q=br[j+5]%1;bfxFl(br[j],br[j+1],br[j+2],br[j+3],br[j+4],.12,(2.8+2.4*q)*Math.sqrt(inv)*wsc,2.3*wsc,br[j+5],inv)}
  /* smoke: from the burning windows, the roof, or a thin wisp at the start */
  const env=life>.85?Math.max(0,(1-life)/.15):1;let rate=(nb?1.4+nb*.35:o.t<fx.S?1.6:0)*env;rate=Math.min(puffMax,rate)*(st>1?.7:1);
  fx.acc+=dt*rate;while(fx.acc>=1){fx.acc-=1;const L=life0+rnd()*3,sz=st>1?1.25:1;
   if(inv>.3&&rnd()<.45){const B=o.B;bfxPuff(B.x0+(B.x1-B.x0)*(.25+.5*rnd()),fx.top+1,B.z0+(B.z1-B.z0)*(.25+.5*rnd()),7.5+rnd()*2,3.5*sz,(15+rnd()*7)*sz,L,.05+rnd()*.05)}
   else if(nb){const j=X.bi[Math.floor(rnd()*nb)]*9;bfxPuff(bw[j]+bw[j+3]*.8,bw[j+1]+1.1,bw[j+2]+bw[j+4]*.8,5.5+rnd()*2,1.6*sz,(11+rnd()*5)*sz,L,.05+rnd()*.06)}
   else bfxPuff(fx.ix+dmgRnd(2),fx.base+2.2,fx.iz+dmgRnd(2),3+rnd(),1.2,6+rnd()*3,L*.7,.22)}
  /* a few slow embers */
  if(nb&&d<220){fx.eacc+=dt*1.4;while(fx.eacc>=1){fx.eacc-=1;const j=X.bi[Math.floor(rnd()*nb)]*9;
   dmgFx(bw[j]+bw[j+3]*.6,bw[j+1]+1,bw[j+2]+bw[j+4]*.6,Wd.x*1.4+dmgRnd(.6),1+rnd()*.8,Wd.z*1.4+dmgRnd(.6),2.5+rnd()*1.5,.12,.05,1,.75,.25,.8,.2,.05,-.12)}}}
 /* smoulder after the fire */
 for(let k=X.ash.length-1;k>=0;k--){const a=X.ash[k],fx=a.fx;a.t+=dt;const s=a.slot>=0?X.slots[a.slot]:null,mine=s&&s.own===a;
  if(a.t>=a.dur){if(mine){ch.u.uChB.value[a.slot].w=0;s.own=null}X.ash.splice(k,1);continue}
  if(mine&&ch){const v=ch.u.uChB.value[a.slot];v.z=1;v.w=Math.max(0,.3*(1-a.t/18))}
  a.acc+=dt*1.6*(1-a.t/a.dur);while(a.acc>=1){a.acc-=1;const B=a.B;bfxPuff(B.x0+(B.x1-B.x0)*rnd(),fx.top+.5,B.z0+(B.z1-B.z0)*rnd(),2.5+rnd(),1.5,7+rnd()*4,life0*.8,.26+rnd()*.08)}}
 /* the smoke rises, slows, spreads and leans downwind (more the higher it gets) */
 const n0=X.sN,P=X.SP,V=X.SV,wx=Wd.x*2.6,wz=Wd.z*2.6,kv=Math.min(1,dt*.28),kh=Math.min(1,dt*.35);let n=n0;
 for(let i=0;i<n;i++){X.SA[i]+=dt;if(X.SA[i]>=X.SL[i]){const m=--n;if(m!==i){const a=i*3,b=m*3;for(let c=0;c<3;c++){P[a+c]=P[b+c];V[a+c]=V[b+c]}
   X.SA[i]=X.SA[m];X.SL[i]=X.SL[m];X.S0[i]=X.S0[m];X.S1[i]=X.S1[m];X.SD[i]=X.SD[m];X.SK[i]=X.SK[m];X.SR[i]=X.SR[m]}i--;continue}
  const j=i*3,hk=Math.min(1.6,.35+P[j+1]/45);V[j]+=(wx*hk-V[j])*kh;V[j+2]+=(wz*hk-V[j+2])*kh;V[j+1]+=(3.2-V[j+1])*kv;
  P[j]+=V[j]*dt;P[j+1]+=V[j+1]*dt;P[j+2]+=V[j+2]*dt}
 X.sN=n;const SPa=X.sP,SQa=X.sQ;
 for(let i=0;i<n;i++){const j=i*3,q=i*4,f=X.SA[i]/X.SL[i],g=1-(1-f)*(1-f);SPa[q]=P[j];SPa[q+1]=P[j+1];SPa[q+2]=P[j+2];SPa[q+3]=X.S0[i]+(X.S1[i]-X.S0[i])*g;
  SQa[q]=Math.min(1,f/.05)*Math.pow(1-f,1.4)*.92;SQa[q+1]=X.SD[i]+.2*f;SQa[q+2]=X.SK[i];SQa[q+3]=X.SR[i]+X.SA[i]*.12}
 const gS=X.gS;gS.instanceCount=n;for(const nm of ['aP','aQ']){const a=gS.attributes[nm];a.updateRange.offset=0;a.updateRange.count=Math.max(4,n*4);a.needsUpdate=true}
 X.dirty=true}
function bfireNear(x,z,r,fn){const cx=Math.floor(x/32),cz=Math.floor(z/32),seen=new Set();
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=ISL.grid&&ISL.grid.get((cx+a)*100000+(cz+b));if(!L)continue;
  for(const i of L){if(seen.has(i))continue;seen.add(i);const B=ISL.bl[i];if(x<B.x0-r||x>B.x1+r||z<B.z0-r||z>B.z1+r)continue;fn(i,B)}}}
function bfireStep(dt){if(!ISL.ready||typeof DMG==='undefined'||!DMG.ready)return;const F=BFIRE;
 if((F.t-=dt)<=0){F.t=.5;
  // which buildings have burning cars against them
  const cnt=new Map(),fires=[];if(car.spawned&&car.burnT!=null)fires.push([car.x,car.z]);for(const v of VEH)if(v&&v.burnT!=null&&v.mode!=='wreck')fires.push([v.x,v.z]);
  for(const w of DMG.wrecks)if(w&&w.wT!=null&&performance.now()-w.wT<15000)fires.push([w.x,w.z]);
  for(const f of fires)bfireNear(f[0],f[1],6,i=>cnt.set(i,(cnt.get(i)||0)+1));
  for(const [i,h] of F.heat){if(!cnt.has(i)){const k=h-.5;if(k<=0)F.heat.delete(i);else F.heat.set(i,k)}}
  for(const [i,n] of cnt){if(n<2||F.on.some(o=>o.i===i)||PEACE)continue;const h=(F.heat.get(i)||0)+.5*n;F.heat.set(i,h);
   if(h>=6&&F.on.length<F.max){const B=ISL.bl[i],cx=(B.x0+B.x1)/2,cz=(B.z0+B.z1)/2;F.heat.delete(i);
    F.on.push({i,B,x:cx,z:cz,y:heightAt(cx,cz),top:Math.min(14,B.top||Math.max(4,Math.min(B.x1-B.x0,B.z1-B.z0)*.6)),t:0,dur:35+Math.random()*15,sp:2});
    bfxSetup(F.on[F.on.length-1],fires);crime('vandal',cx,cz);scare(cx,cz,40,12,10)}}}
 for(let k=F.on.length-1;k>=0;k--){const o=F.on[k],B=o.B;o.t+=dt;const life=o.t/o.dur,inten=life<.15?life/.15:life>.8?(1-life)/.2:1;
  if(life>=1){bfxEnd(o);F.on.splice(k,1);F.burned++;continue}
  /* flames, glow, smoke and char for this fire are drawn by bfxStep */
  // the heat: parked cars beside it catch, people flee, the player gets burnt standing in it, and it can jump to a building next door
  if((o.sp-=dt)<=0){o.sp=1;
   for(const v of VEH){if(!v||v.mode==='wreck'||v.burnT!=null||v.x<B.x0-4||v.x>B.x1+4||v.z<B.z0-4||v.z>B.z1+4)continue;if(Math.random()<.35)dmgHit(v,30,2+Math.random()*3)}
   scare(o.x,o.z,30,10,9);
   const pp=player.position;if(!car.driving&&pp.x>B.x0-1.5&&pp.x<B.x1+1.5&&pp.z>B.z0-1.5&&pp.z<B.z1+1.5&&typeof hurtPlayer==='function')hurtPlayer(8,'Burnt');
   if(inten>.9&&Math.random()<.1&&F.on.length<F.max)bfireNear(o.x,o.z,Math.max(B.x1-B.x0,B.z1-B.z0)/2+3,(i,C)=>{if(C!==B&&!F.on.some(q=>q.i===i)&&!F.heat.has(i))F.heat.set(i,5.5)})}}}
