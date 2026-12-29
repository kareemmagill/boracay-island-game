// The sun and its shadows, the colour grade, the haze, the sky, the clouds and the lens flare.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0070 scene, scene.background, scene.add(), sun, sun.castShadow, sun.shadow.mapSize.set(), Object.assign(), …

const scene=new THREE.Scene();
scene.background=new THREE.Color('#dcf0f6');   // horizon haze: the fog and the sky dome's lowest band
/* 2.23: shade is lit by the sky (cool, from above) and the sand (warm, from below); the sun is a little stronger, so there is more between light and shade */
scene.add(new THREE.AmbientLight('#98a6d0',0.58));
const hemi=new THREE.HemisphereLight('#d8ecff','#e6c79c',.26);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffebcb',0.74)   /* 2.33: stronger and warmer, with darker shade to match */;
/* what the sky, the sea and the clouds share: where the sun stands, its colour, whether it is up, the sky's colours, and a tint for unlit water */
var SKYU={uSunD:{value:new THREE.Vector3(0,.115,1).normalize()},uSunC:{value:new THREE.Color('#fff1dc')},uSunI:{value:1},uC:{value:null},uTint:{value:new THREE.Color(1,1,1)}};
/* the colour grade (2.23), worked into every material as it is drawn, so it needs no extra pass: a touch more colour, soft highlights
   instead of clipped ones, a little more contrast */
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
 `vec3 CustomToneMapping(vec3 color){vec3 c=max(mix(vec3(dot(color,vec3(.3,.59,.11))),color,1.04),0.)*toneMappingExposure;
  c=min(c,.85)+.15*(1.-exp(-max(c-.85,0.)/.15));return mix(c,c*c*(3.-2.*c),.2);}`);
R.toneMapping=THREE.CustomToneMapping;
/* haze: besides the fog far off, things further away pick up a little of the sky's colour, which gives depth */
/* 2.25: what stands high (the hills) fades to a blue-green haze, not to white, so Mount Luho stays on the skyline. hillFar in hills.js uses the same colour */
const HILLHAZE='mix(vec3(1.0),vec3(.50,.68,.74),smoothstep(10.0,38.0,fogUp))';
THREE.ShaderChunk.fog_pars_vertex=THREE.ShaderChunk.fog_pars_vertex.replace('varying float fogDepth;','varying float fogDepth;varying float fogUp;');
THREE.ShaderChunk.fog_vertex=THREE.ShaderChunk.fog_vertex.replace('fogDepth = - mvPosition.z;','fogDepth = - mvPosition.z;fogUp=cameraPosition.y+dot(mvPosition.xyz,viewMatrix[1].xyz);');
THREE.ShaderChunk.fog_pars_fragment=THREE.ShaderChunk.fog_pars_fragment.replace('varying float fogDepth;','varying float fogDepth;varying float fogUp;');
THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb, fogColor, fogFactor','gl_FragColor.rgb, fogColor*'+HILLHAZE+', fogFactor');
if(THREE.ShaderChunk.fog_fragment.indexOf('fogUp')<0||THREE.ShaderChunk.fog_vertex.indexOf('fogUp')<0)console.warn('hill haze not applied');
THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace('float fogFactor = smoothstep( fogNear, fogFar, fogDepth );','float fogFactor=max(smoothstep(fogNear,fogFar,fogDepth),.2*smoothstep(fogNear*.12,fogNear*1.3,fogDepth));');
sun.castShadow=true; sun.shadow.mapSize.set(LITE?512:LOWQ?1024:2048,LITE?512:LOWQ?1024:2048);
Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:140});
sun.shadow.bias=-0.0001;sun.shadow.normalBias=0.2; scene.add(sun,sun.target);
/* 2.33: the shadows fade out at the rim of the sun's box instead of stopping at a line... */
{const C=THREE.ShaderChunk.shadowmap_pars_fragment,i=C.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),j=C.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
 if(i>0&&j>i)THREE.ShaderChunk.shadowmap_pars_fragment=C.slice(0,i)+`#if defined( SHADOWMAP_TYPE_PCF )
 /* a smooth three-dot-wide blur: 16 looks, one fewer than the one it replaces, and no weave in the edges */
 vec2 sT=1.0/shadowMapSize,sB=shadowCoord.xy*shadowMapSize-.5,sF=fract(sB);sB=(floor(sB)-.5)*sT;vec4 wx=vec4(1.-sF.x,1.,1.,sF.x),wy=vec4(1.-sF.y,1.,1.,sF.y);shadow=0.;
 for(int j=0;j<4;j++){vec2 q=sB+vec2(0.,float(j)*sT.y);vec4 r=vec4(texture2DCompare(shadowMap,q,shadowCoord.z),texture2DCompare(shadowMap,q+vec2(sT.x,0.),shadowCoord.z),texture2DCompare(shadowMap,q+vec2(2.*sT.x,0.),shadowCoord.z),texture2DCompare(shadowMap,q+vec2(3.*sT.x,0.),shadowCoord.z));shadow+=dot(r,wx)*(j==0?wy.x:j==3?wy.w:1.);}
 shadow/=9.;
`+C.slice(j);else console.warn('shadow filter not applied')}
THREE.ShaderChunk.shadowmap_pars_fragment=THREE.ShaderChunk.shadowmap_pars_fragment.replace('return shadow;','vec2 sEd=abs(shadowCoord.xy-.5);return mix(shadow,1.0,smoothstep(.40,.5,max(sEd.x,sEd.y)));');
/* ...and the box moves in whole dots of the shadow picture, so edges stand still while you walk */
const sunAt=(()=>{const D=new THREE.Vector3(-120,200,72),n=D.clone().normalize(),r=new THREE.Vector3(0,1,0).cross(n).normalize(),u=n.clone().cross(r),p=new THREE.Vector3();
 return (x,y,z)=>{const c=sun.shadow.camera,t=(c.right-c.left)/sun.shadow.mapSize.x;p.set(x,y,z);const a=p.dot(r),b=p.dot(u);p.addScaledVector(r,Math.round(a/t)*t-a).addScaledVector(u,Math.round(b/t)*t-b);sun.target.position.copy(p);sun.position.copy(p).add(D)}})();
//@@ 1750 scene.fog
scene.fog=new THREE.Fog(scene.background.getHex(),260,720);
//@@ 1770 updateSky, drawFlare

// ---------- sky: a smooth tropical dome with thin high cloud, soft cumulus, a sun on the light's bearing and a lens flare ----------
const {updateSky,drawFlare}=(()=>{
 const HAZE=scene.background.clone(),SK={far:700,sunD:600,sunEl:0.115,wrap:600,wind:[3.2,1.3],vis:0,lastT:0};
 // the visible sun keeps the DirectionalLight's compass bearing (so shadows point away from it) but sits low at sunEl,
 // because the chase camera tilts down and only sees about 13-18 degrees above the horizon
 const dir=new THREE.Vector3(),vv=new THREE.Vector3();
 const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 // dome: nine colours blended from the haze (= fog colour) at the horizon to deep blue overhead, a glow round the sun, thin high cloud
 const BAND=[HAZE,'#c2e6f3','#9dd5ef','#79c3eb','#58afe4','#3f9ada','#2d87cf','#2074c1','#1764b1'].map(c=>new THREE.Color(c));SKYU.uC.value=BAND;
 const dome=new THREE.Mesh(new THREE.SphereGeometry(SK.far,32,16),new THREE.ShaderMaterial({uniforms:Object.assign({uT:PEOPLE_T,uWv:{value:WAVES}},SKYU),
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform vec3 uC[9];uniform vec3 uSunD,uSunC;uniform float uSunI,uT;uniform sampler2D uWv;varying vec3 vP;
void main(){vec3 d=normalize(vP);float f=pow(clamp(d.y/.6,0.,1.),.55)*8.;vec3 c=uC[0];for(int i=1;i<9;i++)c=mix(c,uC[i],clamp(f-float(i)+1.,0.,1.));
 if(d.y>.02){vec2 q=d.xz/(d.y+.16);float a=texture2D(uWv,q*.05+uT*.0004).a,b=texture2D(uWv,vec2(q.x*.31+q.y*.12,q.y*.11-q.x*.04)+uT*.0009).a;
  c=mix(c,mix(vec3(1.),uSunC,.5),.55*smoothstep(.5,.8,a*.62+b*.42)*smoothstep(.02,.22,d.y)*(.25+.75*uSunI));}
 float s=max(dot(d,uSunD),0.);c=1.-(1.-c)*(1.-uSunC*uSunI*(.16*pow(s,5.)+.34*pow(s,48.)));
 c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.;gl_FragColor=vec4(c,1.);}`,
  side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false}));
 dome.renderOrder=-1000;dome.frustumCulled=false;scene.add(dome);
 // the sun: a soft-edged disc with a smooth glow, additive, drawn before the terrain so anything solid hides it
 const sunM=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:{uSunC:SKYU.uSunC},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 uSunC;varying vec2 vUv;void main(){float r=length(vUv-0.5)*2.0;if(r>1.0)discard;float g=1.0-r;'+
   'vec3 c=mix(vec3(1.0),uSunC,0.35)*(1.0-smoothstep(0.125,0.165,r))+uSunC*(g*g*g*0.55+0.35*exp(-r*9.0));gl_FragColor=vec4(c,1.0);}',
  blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
 sunM.scale.set(290,290,1);sunM.renderOrder=-999;sunM.frustumCulled=false;scene.add(sunM);
 // clouds: a 2x2 atlas of soft cumulus. Red holds how brightly the sun lights each spot, alpha how thick the cloud is there
 const CW=128,CH=64,CPX=new Uint8Array(CW*CH*16);
 {let s=91;const rn=()=>(s=(s*16807)%2147483647)/2147483647,D=new Float32Array(CW*CH),nz=(x,y)=>WAVES.fbm(x,y);
  for(let v=0;v<4;v++){const bl=[],n=9+v*2,x0=(v%2)*CW,y0=(v>>1)*CH;
   for(let k=0;k<n;k++){const u=(k+.5)/n,big=Math.sin(Math.PI*u),r=6+(9+rn()*7)*big;bl.push([18+(CW-36)*u+(rn()-.5)*7,13+r*.45+rn()*13*big,r])}
   for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const wx=x+(nz(x*2+v*61,y*2)-.5)*20,wy=y+(nz(x*2+90,y*2+v*47)-.5)*16;let d=0;
    for(const [bx,by,r] of bl){const q=1-((wx-bx)**2+((wy-by)*1.12)**2)/(r*r);if(q>0)d+=q*q}
    D[y*CW+x]=d*ss(5,15,y+(nz(x*2,v*31)-.5)*8)*ss(0,7,x)*ss(0,7,CW-1-x)*ss(0,5,CH-1-y)}
   const at=(x,y)=>D[Math.min(CH-1,Math.max(0,y))*CW+Math.min(CW-1,Math.max(0,x))];
   for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const d=at(x,y),up=Math.min(1.6,at(x-2,y+4))+Math.min(1.6,at(x-4,y+9))+Math.min(1.6,at(x-5,y+15)),o=((y0+y)*CW*2+x0+x)*4;
    CPX[o]=255*Math.min(1,Math.max(0,1.02-.24*up+.3*(y/CH-.35)));CPX[o+3]=255*ss(.1,.75,d)}}}
 const ctex=new THREE.DataTexture(CPX,CW*2,CH*2,THREE.RGBAFormat);ctex.magFilter=ctex.minFilter=THREE.LinearFilter;ctex.generateMipmaps=false;ctex.needsUpdate=true;
 const cLit=new THREE.Color(),cSh=new THREE.Color(),wht=new THREE.Color(1,1,1),gSand=new THREE.Color('#e6c79c');
 const N=36,pg=new THREE.PlaneGeometry(1,1),cg=new THREE.InstancedBufferGeometry();cg.index=pg.index;cg.setAttribute('position',pg.attributes.position);cg.setAttribute('uv',pg.attributes.uv);
 const aP=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3),aS=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2),aU=new THREE.InstancedBufferAttribute(new Float32Array(N*2),2);
 for(const a of [aP,aS,aU])a.setUsage(THREE.DynamicDrawUsage);
 cg.setAttribute('iPos',aP);cg.setAttribute('iSize',aS);cg.setAttribute('iUV',aU);cg.instanceCount=N;
 const clouds=new THREE.Mesh(cg,new THREE.ShaderMaterial({uniforms:{uMap:{value:ctex},uHaze:{value:HAZE},uLit:{value:cLit},uSh:{value:cSh}},
  vertexShader:'attribute vec3 iPos;attribute vec2 iSize;attribute vec2 iUV;varying vec2 vUv;varying float vF;'+
   'void main(){vUv=iUV+uv*0.5;vec4 mv=viewMatrix*vec4(iPos,1.0);mv.xy+=position.xy*iSize;vF=smoothstep(380.0,640.0,length(mv.xyz));gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform sampler2D uMap;uniform vec3 uHaze,uLit,uSh;varying vec2 vUv;varying float vF;'+
   'void main(){vec4 c=texture2D(uMap,vUv);if(c.a<0.01)discard;gl_FragColor=vec4(mix(mix(uSh,uLit,c.r),uHaze,vF*0.5),c.a*(1.0-vF*0.35));}',
  blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,   /* blended, but still drawn before the island */
  side:THREE.DoubleSide,depthWrite:false,fog:false}));
 clouds.renderOrder=-998;clouds.frustumCulled=false;scene.add(clouds);
 const CL=[],ORD=[];{let s=7;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<N;i++){const w=50+rn()*65,v=i%4;CL.push({x:(rn()*2-1)*SK.wrap,z:(rn()*2-1)*SK.wrap,y:55+rn()*40,w,h:w/2,f:rn()<.5?-1:1,u:(v%2)*.5,v:(1-(v>>1))*.5,wx:0,wz:0,k:0,d:0});ORD.push(i)}}
 // lens flare: one instanced draw of ghosts along the sun -> screen-centre line, plus a glare at the sun
 // [k along the line (1 = sun, 0 = centre), size (screen heights / 2), alpha, shape 0 disc 1 hexagon 2 ring 3 glare, colour]
 const FL=[[1,.9,.42,3,'#fff1c4'],[1,4.4,.16,3,'#ffe9b8'],[.62,.07,.16,1,'#ffd27a'],[.33,.13,.09,0,'#9fe8ff'],[.06,.05,.12,1,'#ffffff'],
  [-.22,.19,.06,2,'#c0a8ff'],[-.43,.09,.1,1,'#86ffcc'],[-.7,.25,.06,1,'#ffb070'],[-1.05,.34,.05,2,'#80c8ff']];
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
  {const nt=typeof NIGHT!=='undefined'&&NIGHT.on;SKYU.uSunI.value=nt?0:1-WET.value.z;SKYU.uSunC.value.copy(sun.color);hemi.intensity=nt?.05:.26;hemi.color.copy(BAND[3]).lerp(wht,.55);hemi.groundColor.copy(gSand).lerp(sun.color,.3);
   if(nt)SKYU.uTint.value.setRGB(.24,.28,.5);else SKYU.uTint.value.setRGB(1,Math.min(1,.62+.4*sun.color.g),Math.min(1,.62+.44*sun.color.b));
   cLit.copy(wht).lerp(sun.color,.55);cSh.copy(cLit).multiplyScalar(.7).lerp(BAND[4],.34);if(WET.value.z>0){cLit.lerp(BAND[2],WET.value.z*.75);cSh.lerp(BAND[7],WET.value.z*.8)}}
  dome.visible=clouds.visible=on;sunM.visible=on&&WET.value.z<.45;if(typeof NIGHT!=='undefined'){NIGHT.dome=dome;if(NIGHT.on)NIGHT.frame(sunM,clouds,on?curCam():null)}if(!on){SK.vis=0;return}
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
  SK.vis+=(want-SK.vis)*Math.min(1,dt*5);if(SK.vis<.003)SK.vis=0;fU.uVis.value=SK.vis*(1-WET.value.z)}
 function drawFlare(){   // after the main render, into the same (low-res) canvas, without clearing it
  if(camMode!=='chase'||SK.vis<=0||(typeof NIGHT!=='undefined'&&NIGHT.on))return;const ac=R.autoClear;R.autoClear=false;R.render(fScene,fCam);R.autoClear=ac}
 return {updateSky,drawFlare};
})();
