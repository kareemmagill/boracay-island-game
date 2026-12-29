// The sun and its shadows, the haze, the sky, the clouds and the lens flare.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0070 scene, scene.background, scene.add(), sun, sun.castShadow, sun.shadow.mapSize.set(), Object.assign(), …

const scene=new THREE.Scene();
scene.background=new THREE.Color('#dff4f3');   // horizon haze: the fog and the sky dome's lowest band
scene.add(new THREE.AmbientLight('#7d70c4',0.62));
const sun=new THREE.DirectionalLight('#fff1dc',0.75);
sun.castShadow=true; sun.shadow.mapSize.set(LITE?512:LOWQ?1024:2048,LITE?512:LOWQ?1024:2048);
Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:140});
sun.shadow.bias=-0.0001;sun.shadow.normalBias=0.12; scene.add(sun,sun.target);
//@@ 1750 scene.fog
scene.fog=new THREE.Fog(scene.background.getHex(),260,720);
//@@ 1770 updateSky, drawFlare

// ---------- sky: banded tropical dome, pixel clouds, a sun on the light's bearing and a low-res lens flare ----------
const {updateSky,drawFlare}=(()=>{
 const HAZE=scene.background.clone(),SK={far:700,sunD:600,sunEl:0.115,wrap:600,wind:[3.2,1.3],vis:0,lastT:0};
 // the visible sun keeps the DirectionalLight's compass bearing (so shadows point away from it) but sits low at sunEl,
 // because the chase camera tilts down and only sees about 13-18 degrees above the horizon
 const dir=new THREE.Vector3(),vv=new THREE.Vector3();
 const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 // dome: hard colour bands from deep blue overhead to the haze (= fog colour) at the horizon, 2x2 dithered seams
 const BAND=[HAZE,'#c4ecf1','#9fdff0','#76ceee','#52b9ea','#37a3e2','#288cd8','#1e76cb','#1864bb'].map(c=>new THREE.Color(c));
 const dome=new THREE.Mesh(new THREE.SphereGeometry(SK.far,32,16),new THREE.ShaderMaterial({uniforms:{uC:{value:BAND}},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 uC[9];varying vec3 vP;void main(){float h=normalize(vP).y;vec2 q=mod(floor(gl_FragCoord.xy),2.0);'+
   'float b=(2.0*q.x+3.0*q.y-4.0*q.x*q.y)/4.0;float f=pow(clamp(h/0.6,0.0,1.0),0.55)*8.0;float k=clamp(floor(f+(b-0.375)*0.6),0.0,8.0);'+
   'vec3 c=uC[0];for(int i=1;i<9;i++){if(float(i)==k)c=uC[i];}gl_FragColor=vec4(c,1.0);}',
  side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false}));
 dome.renderOrder=-1000;dome.frustumCulled=false;scene.add(dome);
 // sun disc with a banded glow, additive, drawn before the terrain so anything solid hides it
 const sunM=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'varying vec2 vUv;void main(){float r=length(vUv-0.5)*2.0;vec3 c;if(r<0.15)c=vec3(1.0,0.99,0.92);else if(r<0.19)c=vec3(1.0,0.93,0.66);'+
   'else{float g=pow(max(0.0,1.0-r),2.2);g=floor(g*6.0)/6.0;if(g<=0.0)discard;c=vec3(1.0,0.86,0.55)*g*0.75;}gl_FragColor=vec4(c,1.0);}',
  blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
 sunM.scale.set(290,290,1);sunM.renderOrder=-999;sunM.frustumCulled=false;scene.add(sunM);
 // clouds: a 2x2 atlas of 64x32 pixel cumulus, white tops, blue-grey bellies, hard alpha
 const CW=64,CH=32,can=document.createElement('canvas');can.width=CW*2;can.height=CH*2;const cx2=can.getContext('2d');
 {let s=91;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let v=0;v<4;v++){const m=new Uint8Array(CW*CH),base=CH-5,n=4+(v%3),F=(x,y)=>x>=0&&y>=0&&x<CW&&y<CH&&m[y*CW+x];
   for(let k=0;k<n;k++){const u=k/(n-1),r=4+7.5*Math.sin(Math.PI*(.15+.7*u))*(.75+rn()*.35),bx=11+(CW-22)*u+(rn()-.5)*4,by=base-r*.55-rn()*2;
    for(let y=Math.max(1,Math.floor(by-r));y<=base;y++)for(let x=Math.max(1,Math.floor(bx-r));x<=Math.min(CW-2,Math.ceil(bx+r));x++)if((x-bx)**2+(y-by)**2<=r*r)m[y*CW+x]=1}
   for(let y=base-3;y<=base;y++)for(let x=10;x<CW-10;x++)m[y*CW+x]=1;
   const img=cx2.createImageData(CW,CH);
   for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){if(!m[y*CW+x])continue;const o=(y*CW+x)*4;
    const c=(!F(x,y+2)||y>=base)?[188,207,230]:!F(x,y+5)?[214,227,242]:(!F(x,y-2)||!F(x-1,y-2))?[255,255,255]:[238,245,252];
    img.data[o]=c[0];img.data[o+1]=c[1];img.data[o+2]=c[2];img.data[o+3]=255}
   cx2.putImageData(img,(v%2)*CW,(v>>1)*CH)}}
 const ctex=new THREE.CanvasTexture(can);ctex.magFilter=ctex.minFilter=THREE.NearestFilter;ctex.generateMipmaps=false;
 const N=36,pg=new THREE.PlaneGeometry(1,1),cg=new THREE.InstancedBufferGeometry();cg.index=pg.index;cg.setAttribute('position',pg.attributes.position);cg.setAttribute('uv',pg.attributes.uv);
 const aP=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3),aS=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2),aU=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);
 for(const a of [aP,aS,aU])a.setUsage(THREE.DynamicDrawUsage);
 cg.setAttribute('iPos',aP);cg.setAttribute('iSize',aS);cg.setAttribute('iUV',aU);cg.instanceCount=N;
 const clouds=new THREE.Mesh(cg,new THREE.ShaderMaterial({uniforms:{uMap:{value:ctex},uHaze:{value:HAZE}},
  vertexShader:'attribute vec3 iPos;attribute vec2 iSize;attribute vec2 iUV;varying vec2 vUv;varying float vF;'+
   'void main(){vUv=iUV+uv*0.5;vec4 mv=viewMatrix*vec4(iPos,1.0);mv.xy+=position.xy*iSize;vF=smoothstep(380.0,640.0,length(mv.xyz));gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform sampler2D uMap;uniform vec3 uHaze;varying vec2 vUv;varying float vF;'+
   'void main(){vec4 c=texture2D(uMap,vUv);if(c.a<0.5)discard;gl_FragColor=vec4(mix(c.rgb,uHaze,vF*0.55),1.0);}',
  side:THREE.DoubleSide,depthWrite:false,fog:false}));
 clouds.renderOrder=-998;clouds.frustumCulled=false;scene.add(clouds);
 const CL=[],ORD=[];{let s=7;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<N;i++){const w=50+rn()*65,v=i%4;CL.push({x:(rn()*2-1)*SK.wrap,z:(rn()*2-1)*SK.wrap,y:55+rn()*40,w,h:w/2,f:rn()<.5?-1:1,u:(v%2)*.5,v:(1-(v>>1))*.5,wx:0,wz:0,k:0,d:0});ORD.push(i)}}
 // lens flare: one instanced draw of ghosts along the sun -> screen-centre line, plus a glare at the sun
 // [k along the line (1 = sun, 0 = centre), size (screen heights / 2), alpha, shape 0 disc 1 hexagon 2 ring 3 glare, colour]
 const FL=[[1,.9,.42,3,'#fff1c4'],[1,4.4,.16,3,'#ffe9b8'],[.62,.07,.38,1,'#ffd27a'],[.33,.13,.22,0,'#9fe8ff'],[.06,.05,.34,1,'#ffffff'],
  [-.22,.19,.2,2,'#c0a8ff'],[-.43,.09,.3,1,'#86ffcc'],[-.7,.25,.16,1,'#ffb070'],[-1.05,.34,.18,2,'#80c8ff']];
 const fg=new THREE.InstancedBufferGeometry();fg.index=pg.index;fg.setAttribute('position',pg.attributes.position);
 fg.setAttribute('iG',new THREE.InstancedBufferAttribute(new Float32Array(FL.flatMap(g=>g.slice(0,4))),4));
 fg.setAttribute('iC',new THREE.InstancedBufferAttribute(new Float32Array(FL.flatMap(g=>new THREE.Color(g[4]).toArray())),3));fg.instanceCount=FL.length;
 const fU={uSun:{value:new THREE.Vector2()},uAsp:{value:1},uVis:{value:0},uGlare:{value:0}};
 const flare=new THREE.Mesh(fg,new THREE.ShaderMaterial({uniforms:fU,
  vertexShader:'attribute vec4 iG;attribute vec3 iC;uniform vec2 uSun;uniform float uAsp,uVis,uGlare;varying vec2 vP;varying vec3 vC;varying float vA,vS;'+
   'void main(){vP=position.xy*2.0;vC=iC;vS=iG.w;vA=iG.z*uVis*(iG.w>2.5?uGlare:1.0);vec2 c=uSun*iG.x+position.xy*iG.y;gl_Position=vec4(c.x/uAsp,c.y,0.0,1.0);}',
  fragmentShader:'varying vec2 vP;varying vec3 vC;varying float vA,vS;void main(){vec2 q=abs(vP);float r=length(vP),a;'+
   'if(vS<0.5)a=r<1.0?0.55+0.45*r:0.0;else if(vS<1.5){float h=max(q.x*0.866+q.y*0.5,q.y);a=h<0.86?0.5+0.5*h/0.86:0.0;}'+
   'else if(vS<2.5)a=r<1.0?(r>0.78?1.0:0.15):0.0;else a=pow(max(0.0,1.0-r),2.0);'+
   'a=floor(a*vA*24.0+0.5)/24.0;if(a<=0.0)discard;gl_FragColor=vec4(vC,a);}',
  blending:THREE.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false}));
 flare.frustumCulled=false;const fScene=new THREE.Scene(),fCam=new THREE.Camera();fScene.add(flare);
 function updateSky(){
  const on=camMode==='chase',dt=Math.min(.1,Math.max(0,t-SK.lastT));SK.lastT=t;
  dome.visible=sunM.visible=clouds.visible=on;if(typeof NIGHT!=='undefined'){NIGHT.dome=dome;if(NIGHT.on)NIGHT.frame(sunM,clouds,on?curCam():null)}if(!on){SK.vis=0;return}
  const c=curCam(),p=c.position;c.updateMatrixWorld();dome.position.copy(p);
  dir.set(sun.position.x-sun.target.position.x,0,sun.position.z-sun.target.position.z);
  const hl=Math.hypot(dir.x,dir.z)||1,ce=Math.cos(SK.sunEl);dir.set(dir.x/hl*ce,Math.sin(SK.sunEl),dir.z/hl*ce);
  sunM.position.copy(p).addScaledVector(dir,SK.sunD);sunM.quaternion.copy(c.quaternion);
  // clouds drift with the wind and wrap round the camera, shrinking away near the edge of the ring
  const W=SK.wrap;
  for(const q of CL){let x=q.x+t*SK.wind[0]-p.x,z=q.z+t*SK.wind[1]-p.z;x=((x+W)%(2*W)+2*W)%(2*W)-W;z=((z+W)%(2*W)+2*W)%(2*W)-W;
   const r=Math.hypot(x,z);q.k=1-ss(W*.78,W,r);q.wx=p.x+x;q.wz=p.z+z;q.d=r*r+(q.y-p.y)**2}
  ORD.sort((a,b)=>CL[b].d-CL[a].d);
  for(let j=0;j<N;j++){const q=CL[ORD[j]];aP.setXYZ(j,q.wx,q.y,q.wz);aS.setXY(j,q.w*q.k*q.f,q.h*q.k);aU.setXY(j,q.u,q.v)}
  aP.needsUpdate=aS.needsUpdate=aU.needsUpdate=true;
  // flare: on screen, in front, and not behind a building (a few samples along the sun ray)
  let want=0;vv.copy(sunM.position).applyMatrix4(c.matrixWorldInverse);
  if(vv.z<-1){vv.applyMatrix4(c.projectionMatrix);const e=Math.max(Math.abs(vv.x),Math.abs(vv.y));want=Math.min(1,Math.max(0,(1.12-e)/.3));
   if(want>0&&camBlock(p.x,p.y,p.z,p.x+dir.x*160,p.y+dir.y*160,p.z+dir.z*160)<1)want=0;
   const asp=c.aspect||ASPECT,cen=1-Math.min(1,Math.hypot(vv.x,vv.y));fU.uSun.value.set(vv.x*asp,vv.y);fU.uAsp.value=asp;fU.uGlare.value=.35+1.3*cen*cen}
  SK.vis+=(want-SK.vis)*Math.min(1,dt*5);if(SK.vis<.003)SK.vis=0;fU.uVis.value=SK.vis}
 function drawFlare(){   // after the main render, into the same (low-res) canvas, without clearing it
  if(camMode!=='chase'||SK.vis<=0||(typeof NIGHT!=='undefined'&&NIGHT.on))return;const ac=R.autoClear;R.autoClear=false;R.render(fScene,fCam);R.autoClear=ac}
 return {updateSky,drawFlare};
})();
