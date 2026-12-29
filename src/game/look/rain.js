// The tropical downpour: clouds, falling rain, dripping eaves, wet ground, umbrellas, and people running for cover.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 2452 RAIN
/* ---------- RAIN (2.33): a short tropical shower every few minutes of free play ----------
   RAIN.go() starts one now (also ?rain in the address), RAIN.stop() ends it. It never falls in the levels, the opening or at night.
   WET (materials.js) carries it to the shaders: x how wet the ground is, y how hard it rains, z how grey the sky is.
   Roads and ground go dark, puddles fill and mirror the sky, and dry again over a minute or so. Driving is not changed. */
var RAIN={on:false,k:0,g:0,t:0,next:170+Math.random()*90,dur:0,built:false,wait:0,umb:[],hid:null,hi:0,runs:0,wx:-1.6,wz:.9,flash:0,
 free(){return typeof ISL!=='undefined'&&ISL.ready&&where==='island'&&!(typeof ATTRACT!=='undefined'&&ATTRACT.on)&&!(typeof STORY!=='undefined'&&STORY.on)&&!(typeof LV2!=='undefined'&&LV2.on)&&!(typeof NIGHT!=='undefined'&&NIGHT.on)&&!(typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<(INTRO.dur||9))},
 go(d){if(this.on)return;this.build();this.on=true;this.t=0;this.dur=d||75+Math.random()*30;this.runs=0;this.hi=0;this.thT=9+Math.random()*8;try{toast('\u{1F327}\uFE0F Ulan! Here comes the rain',2.6)}catch(e){}},
 stop(){if(!this.on)return;this.on=false;this.next=260+Math.random()*260;if(typeof FIGHT!=='undefined')for(const a of FIGHT.actors)a.cov=null},
 /* what the sky and the light turn into: TOD asks for this every frame */
 mix(T){const g=this.g;if(g<=.001)return T;const o=this._m||(this._m={band:T.band.map(()=>new THREE.Color()),sun:new THREE.Color(),amb:new THREE.Color(),fog:new THREE.Color(),
   B:['#a9b4bb','#a3aeb7','#98a4af','#8d99a6','#838f9d','#7a8694','#727e8c','#6b7785','#66717f'].map(c=>new THREE.Color(c)),S:new THREE.Color('#d3dbe2'),A:new THREE.Color('#c0cad6'),F:new THREE.Color('#a4afb7')});
  T.band.forEach((c,i)=>o.band[i].copy(c).lerp(o.B[i],g));o.sun.copy(T.sun).lerp(o.S,g);o.amb.copy(T.amb).lerp(o.A,g);o.fog.copy(T.fog).lerp(o.F,g);o.si=T.si*(1-.72*g);o.ai=T.ai*(1+.42*g);return o},
 build(){if(this.built)return;this.built=true;const N=LITE>1?160:LITE?700:LOWQ?1700:2600,L=[17,10,17];
  const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);
  const R=new Float32Array(N*4);for(let i=0;i<N*4;i++)R[i]=Math.random();g.setAttribute('iR',new THREE.InstancedBufferAttribute(R,4));g.instanceCount=N;
  const m=this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uT:PEOPLE_T,uCam:{value:new THREE.Vector3()},uK:{value:0},uW:{value:new THREE.Vector2(this.wx,this.wz)}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
   vertexShader:`attribute vec4 iR;uniform float uT,uK;uniform vec3 uCam;uniform vec2 uW;varying float vA,vY;
   void main(){vec3 L=vec3(${L.map(v=>v.toFixed(1)).join(',')});float v=15.+5.*iR.w;vec3 d=normalize(vec3(uW.x,-v,uW.y));
    vec3 r=mod(iR.xyz*L+vec3(uW.x,-v,uW.y)*uT-uCam,L)-L*.5;float ds=length(r);
    vec3 sd=normalize(cross(d,r)+vec3(1e-4));vA=uK*step(iR.w,.15+uK)*smoothstep(1.,2.6,ds)*(1.-smoothstep(5.5,8.4,length(r.xz)));vY=position.y;
    vec3 w=uCam+r+d*position.y*(.55+.4*iR.w)+sd*position.x*(.007+.0016*ds);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(vA<=.001)gl_Position=vec4(0.,0.,2.,1.);}`,
   fragmentShader:'varying float vA,vY;void main(){gl_FragColor=vec4(.86,.91,.96,vA*(.24+.16*vY));}'}));
  m.frustumCulled=false;m.visible=false;m.renderOrder=6;scene.add(m);
  /* drips off the edges of the roofs near you */
  if(!LITE){const DN=this.DN=LOWQ?150:260,e=new THREE.InstancedBufferGeometry();e.index=q.index;e.setAttribute('position',q.attributes.position);
   const a=this.dA=new THREE.InstancedBufferAttribute(new Float32Array(DN*4),4);a.setUsage(THREE.DynamicDrawUsage);e.setAttribute('iD',a);e.instanceCount=0;
   const u=this.dr=new THREE.Mesh(e,new THREE.ShaderMaterial({uniforms:{uT:PEOPLE_T,uK:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`attribute vec4 iD;uniform float uT,uK;varying float vA;
    void main(){float h=fract(sin(dot(iD.xz,vec2(12.98,78.23)))*4375.5),f=fract(uT*(.7+.7*h)+h*9.),H=iD.y-iD.w,y=iD.y-min(H,4.9*pow(f*1.15,2.));
     vec3 c=vec3(iD.x,y,iD.z),V=normalize(cameraPosition-c),s=normalize(vec3(V.z,0.,-V.x)+vec3(1e-4));vA=uK*step(h,.25+uK)*step(.001,y-iD.w);
     vec3 w=c+s*position.x*.022+vec3(0.,position.y*(.10+.5*f),0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(vA<=.001)gl_Position=vec4(0.,0.,2.,1.);}`,
    fragmentShader:'varying float vA;void main(){gl_FragColor=vec4(.88,.93,.97,vA*.55);}'}));u.frustumCulled=false;u.visible=false;u.renderOrder=6;scene.add(u)}
  /* umbrellas for some of the people who keep walking */
  {const C=(a,b,h,n,o)=>new THREE.CylinderGeometry(a,b,h,n||8,1,!!o),P=[[C(.02,.56,.24,8,1),'#ffffff',[0,2.06,0]],[C(.55,.55,.02,8,1),'#e6e6e6',[0,1.945,0]],[C(.012,.012,.9,4),'#4a4a52',[0,1.68,0]],[C(.018,.018,.1,5),'#2a2a30',[0,1.22,0]]];
   const um=this.um=new THREE.InstancedMesh(kit(P),toon({vertexColors:true,side:THREE.DoubleSide}),36),K=['#e8372c','#2f7fd1','#f6c234','#3aa655','#e87aa8','#2b2b33','#7fc8b8','#f4efe4'];
   for(let i=0;i<36;i++)um.setColorAt(i,new THREE.Color(K[i%K.length]));um.count=0;um.frustumCulled=false;um.castShadow=false;um.userData.noCut=1;scene.add(um)}},
 roof(x,z){const L=ISL.grid.get(Math.floor(x/32)*100000+Math.floor(z/32));if(L)for(const j of L){const B=ISL.bl[j];if(B.top===undefined||B.low||x<B.x0||x>B.x1||z<B.z0||z>B.z1)continue;const p=B.p,m=p.length/2;let c=false;
   for(let k=0,q=m-1;k<m;q=k++){const xi=p[2*k],zi=p[2*k+1],xj=p[2*q],zj=p[2*q+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}if(c)return B}return null},
 /* the nearest wall to press up against, then a tree, then just away from the water */
 shelter(x,z){for(let r=1.5;r<26;r+=1.5){const a0=Math.random()*6.28;for(let i=0;i<10;i++){const a=a0+i*.6283,ux=Math.cos(a),uz=Math.sin(a);if(!this.roof(x+ux*r,z+uz*r))continue;
    let d=r;while(d>.3&&this.roof(x+ux*d,z+uz*d))d-=.25;d-=.45;const sx=x+ux*d,sz=z+uz*d;if(d<0||blocked(sx,sz))continue;return[sx,sz,-ux,-uz]}}
  let bt=null,bd=1e9;if(typeof TREES3D!=='undefined'&&TREES3D.cells)treesNear(x,z,18,i=>{const T=TREES[i],d=Math.hypot(T[1]-x,T[3]-z);if(d>1&&d<bd){bd=d;bt=T}});
  if(bt){const ux=(bt[1]-x)/bd,uz=(bt[3]-z)/bd;return[bt[1]-ux*.8,bt[3]-uz*.8,-ux,-uz]}
  const gx=islandElev(x+3,z)-islandElev(x-3,z),gz=islandElev(x,z+3)-islandElev(x,z-3),l=Math.hypot(gx,gz)||1;return[x+gx/l*28,z+gz/l*28,-gx/l,-gz/l]},
 people(dt,fx,fz){const C=ISL.crowd;if(!C||typeof FIGHT==='undefined')return;
  if((this.wait-=dt)<=0){this.wait=.18;const near=crowdNear(fx,fz,46),F=P3D.umb||(P3D.umb=new Uint8Array(C.walkers.length));
   if(this.k>.12&&this.on){
    for(const a of FIGHT.actors)if(a.st==='calm'&&!a.cop&&!a.cov&&!a.heldUp&&Math.hypot(a.x-fx,a.z-fz)<50){a.cov=this.shelter(a.x,a.z);a.covT=14;break}
    let live=0;for(const a of FIGHT.actors)if(a.st!=='down')live++;
    if(live<34&&this.runs<60){let b=null;for(const c of near){if(F[c.i]&&c.kind==='w')continue;const h=c.kind==='w'?C.walkers[c.i][2][0]:lieSeed(c.x,c.z);if(h>.8||islandElev(c.x,c.z)<.25)continue;const q=c.kind==='w'&&C.walkers[c.i];if(q&&(q[4]===8||h<.36&&q[2][1]>.5))continue;if(!b||c.d<b.d)b=c}
     if(b){const a=promote(b);if(a){this.runs++;a.cov=this.shelter(a.x,a.z);a.covT=14;a.t=6}}}}
   /* umbrellas: a third of the walkers have one */
   F.fill(0);this.umb.length=0;if(this.k>.1)for(const c of near){if(this.umb.length>=36)break;if(c.kind!=='w')continue;const q=C.walkers[c.i];if(q[2][0]<.36&&q[2][1]>.5&&islandElev(c.x,c.z)>.2){F[c.i]=1;this.umb.push(c.i)}}
   this.umb.sort((a,b)=>a-b)}
  const o=this._o||(this._o=new THREE.Object3D()),um=this.um;let n=0;for(const i of this.umb){if(C.wAttr.array[i*4+3]<=0)continue;const w=crowdWalker(i),ya=Math.atan2(w.dx,w.dz),s=C.walkers[i][2][3],dy=C.walkers[i][3]||0;
   if(Math.hypot(w.x-fx,w.z-fz)>P3D.r-1)continue;o.position.set(w.x+(Math.cos(ya)*.22+Math.sin(ya)*.20)*s,w.y-dy,w.z+(-Math.sin(ya)*.22+Math.cos(ya)*.20)*s);o.rotation.set(0,ya,0);o.scale.setScalar(s);o.updateMatrix();um.setMatrixAt(n,o.matrix);n++}
  um.count=n;if(n)um.instanceMatrix.needsUpdate=true;
  /* the ones on the sand far away pack up a few at a time, out of sight, and come back afterwards the same way */
  const A=C.lie.C,N=C.lie.n,H=this.hid||(this.hid=new Uint8Array(N));let ch=0;
  for(let j=0;j<24;j++){const i=this.hi=(this.hi+1)%N,x=A.array[i*3],z=A.array[i*3+2],far=Math.hypot(x-fx,z-fz)>P3D.R+6;if(!far)continue;
   if(this.k>.3){if(!H[i]&&A.array[i*3+1]>-500&&(i*7919)%10<7){H[i]=1;A.array[i*3+1]=-1000;ch=1}}else if(H[i]&&!this.on&&this.g<.2){H[i]=0;A.array[i*3+1]=C.lieY[i];ch=1}}
  if(ch)A.needsUpdate=true},
 eaves(fx,fz){const D=this.dA;if(!D)return;let n=0;const S=new Set(),X=this.DN;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const j of ISL.grid.get((Math.floor(fx/32)+a)*100000+Math.floor(fz/32)+b)||[])S.add(j);
  for(const j of S){const B=ISL.bl[j];if(B.top===undefined||B.low||B.x0>fx+24||B.x1<fx-24||B.z0>fz+24||B.z1<fz-24)continue;const p=B.p,m=p.length/2;let ar=0;for(let k=0,q=m-1;k<m;q=k++)ar+=p[2*q]*p[2*k+1]-p[2*k]*p[2*q+1];const sg=ar>0?1:-1;
   for(let k=0;k<m;k++){const q=(k+1)%m,ex=p[2*q]-p[2*k],ez=p[2*q+1]-p[2*k+1],l=Math.hypot(ex,ez);if(l<1)continue;const nx=ez/l*sg,nz=-ex/l*sg;
    for(let s=.3;s<l&&n<X;s+=.55+((s*7.3+k)%1)*.5){const x=p[2*k]+ex*s/l+nx*.42,z=p[2*k+1]+ez*s/l+nz*.42;if(Math.hypot(x-fx,z-fz)>22)continue;const y=Math.max(islandH(x,z),.2);if(B.top-y>9)continue;D.array.set([x,B.top-.05,z,y],n*4);n++}}}
  D.needsUpdate=true;this.dr.geometry.instanceCount=n},
 step(dt){const W=WET.value,free=this.free();
  if(!this.on&&free&&!this.hold&&(this.next-=dt)<=0)this.go();
  if(this.on){this.t+=dt;if(this.t>this.dur||!free)this.stop()}
  if(!this.on&&this.g<=0&&W.x<=0)return;
  const cut=!free&&!this.on,up=this.on?1:0;
  /* the clouds come first, then the rain; the ground stays wet a good while after */
  this.g+=Math.max(-dt/(cut?.6:9),Math.min(dt/5,up-this.g));this.g=Math.max(0,Math.min(1,this.g));
  const kT=this.on&&this.t>3.5?.82+.18*Math.sin(this.t*.37):0;this.k+=Math.max(-dt/(cut?.4:6),Math.min(dt/7,kT-this.k));this.k=Math.max(0,this.k);
  W.x=Math.max(0,Math.min(1,W.x+(this.k>.1?this.k*dt/14:-dt/(cut?1:80))));W.y=this.k;W.z=this.g;
  if(!this.built)return;const f=focus,fx=car.driving?car.x:f.x,fz=car.driving?car.z:f.z,ch=camMode==='chase';
  const in_=this.in_=!!this.roof(fx,fz)||WALKIN.some(q=>(fx-q.x)**2+(fz-q.z)**2<q.r*q.r);
  this.m.visible=this.k>.01&&ch;if(this.m.visible){const c=curCam();this.m.material.uniforms.uCam.value.copy(c.position);const u=this.m.material.uniforms.uK,w=this.k*(in_?.12:1);u.value+=(w-u.value)*Math.min(1,dt*4)}
  if(this.dr){this.dr.visible=ch&&W.x>.12;if(this.dr.visible){this.dr.material.uniforms.uK.value=Math.min(1,this.k+Math.max(0,W.x-.12)*.5);if(!this.dp||Math.hypot(fx-this.dp[0],fz-this.dp[1])>5){this.dp=[fx,fz];this.eaves(fx,fz)}}}
  AO.U.uAOs.value=(this.ao0==null?(this.ao0=AO.U.uAOs.value):this.ao0)*(1-.5*this.g);   /* no hard shade under a grey sky */
  WSKY.value.copy(scene.fog.color).lerp(SKYU.uC.value?SKYU.uC.value[4]:scene.fog.color,.35);
  if(ch&&!(typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<(INTRO.dur||9))&&!(typeof ATTRACT!=='undefined'&&ATTRACT.on)){scene.fog.near=260-180*this.g;scene.fog.far=720-300*this.g}
  this.people(dt,fx,fz);
  /* now and then thunder a long way off, after a faint flicker */
  if(this.k>.5&&(this.thT-=dt)<=0){this.thT=22+Math.random()*26;setTimeout(()=>{try{SFX.P.thunder()}catch(e){}},900+Math.random()*1500);this.flash=.22}
  if(this.flash>0){this.flash-=dt;if(TOD.base)TOD.base.a.intensity+=.05*Math.max(0,this.flash)}}};
if(/[?&]rain\b/.test(location.search))RAIN.next=4;
