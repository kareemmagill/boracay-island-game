// The soft shade round buildings and on the ground, worked out once and kept on the phone.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1130 AO, aoWrap, aoStatics, aoHash, aoDB, aoCompute, aoCoarse, aoTextures, aoTrack, timer, aoRun

/* ---------- ambient occlusion for the ground and the buildings, worked out on the GPU while the loading screen is up ----------
   1. a top-down height map of everything that stands on the island (buildings, walls, landmarks, props, every tree) is drawn
      tile by tile (512 m, 0.5 m a texel) with an orthographic camera into a render target;
   2. a horizon shader looks along 12 directions up to 9 m from each texel to see how much of the sky is hidden; ground under
      a roof or a canopy counts as covered, and anything less than 0.5 m above its own ground (sand, paving, decks) is not an occluder; the result is blurred and halved to 1 m a texel and read back in 64 m blocks;
   3. blocks with any shade are kept (about 3,000 x 4 KB) plus a coarse 8 m map of the whole island (shade + ground height);
      both go into IndexedDB under a hash of the island, so later loads only read them back;
   4. the ground, roads, buildings, landmarks and props multiply in the shade: the ground and anything near it take it as is, walls
      take it from 0.7 m out in front of them and fade it out with height (higher up in narrow alleys and courtyards).
   A 1 km window around the player at 1 m and the coarse map are the only textures. Trees knocked down or burnt keep their shade. */
var AO={ver:'ao5',res:.5,out:1,blk:64,tile:512,rad:9,str:.74,ready:false,cached:false,ms:{},blocks:new Map(),nbx:0,nbz:0,x0:0,z0:0,
 win:null,winN:1024,wx:1e9,wz:1e9,coarse:null,cN:8,abort:false,mats:new Set(),
 U:{uAOw:{value:null},uAOw0:{value:new THREE.Vector4(0,0,1/1024,0)},uAOc:{value:null},uAOc0:{value:new THREE.Vector4(0,0,1,1)},uAOs:{value:0}}};
{const w=new THREE.DataTexture(new Uint8Array([255]),1,1,THREE.LuminanceFormat);w.needsUpdate=true;AO.U.uAOw.value=w;
 const c=new THREE.DataTexture(new Uint8Array([255,102,0,255]),1,1,THREE.RGBAFormat);c.needsUpdate=true;AO.U.uAOc.value=c}
/* the shading itself, added to any lit material (chained with the see-through cut-out, which wraps the same hook) */
function aoWrap(m){if(!m||AO.mats.has(m)||m.isShaderMaterial||m.transparent&&m.opacity<.99||!(m.isMeshToonMaterial||m.isMeshLambertMaterial||m.isMeshStandardMaterial||m.isMeshPhongMaterial))return;
 AO.mats.add(m);const prev=m.onBeforeCompile,pk=m.customProgramCacheKey.bind(m);
 m.onBeforeCompile=function(s,r){if(prev)prev.call(this,s,r);
  if(s.vertexShader.indexOf('#include <project_vertex>')<0||s.fragmentShader.indexOf('#include <normal_fragment_maps>')<0)return;
  Object.assign(s.uniforms,AO.U);
  s.vertexShader='varying vec3 vAOw;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 aw=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\naw=instanceMatrix*aw;\n#endif\nvAOw=(modelMatrix*aw).xyz;}');
  s.fragmentShader='varying vec3 vAOw;uniform sampler2D uAOw,uAOc;uniform vec4 uAOw0,uAOc0;uniform float uAOs;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',
   `#include <normal_fragment_maps>
   if(uAOs>0.0){vec3 nW=normalize((vec4(normal,0.0)*viewMatrix).xyz);
    vec4 gq=texture2D(uAOc,(vAOw.xz-uAOc0.xy)*uAOc0.zw);float gy=gq.g*5.0-2.0+gq.b*127.5;   /* the plain, plus the hill in half metres */
    vec2 sp=vAOw.xz+nW.xz*0.7,wq=(sp-uAOw0.xy)*uAOw0.z;
    float a=(wq.x>0.001&&wq.y>0.001&&wq.x<0.999&&wq.y<0.999)?texture2D(uAOw,wq).r:texture2D(uAOc,(sp-uAOc0.xy)*uAOc0.zw).r;
    float ao=mix(a,1.0,smoothstep(0.05,1.2+5.5*(1.0-a),vAOw.y-gy));
    ao=mix(1.0,ao,uAOs*step(-0.3,vAOw.y));diffuseColor.rgb*=pow(vec3(ao),vec3(1.06,1.0,.92));}   /* 2.33: deeper and cooler in the narrow lanes */`)};
 m.customProgramCacheKey=()=>'ao|'+pk();m.needsUpdate=true}
/* everything that stands still on the island and is drawn as a plain mesh */
function aoStatics(){const out=[],flat=[],HX=ISL.SX/2,HZ=ISL.SY/2,skip=new Set(),add=o=>{if(o&&o.traverse)o.traverse(q=>skip.add(q))};
 if(typeof VEH!=='undefined')for(const v of VEH)add(v.mesh);if(typeof car!=='undefined')add(car.mesh||car.g||car.body);
 const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true},bb=new THREE.Box3(),px=player.position.x,pz=player.position.z;
 scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.userData.chunked||skip.has(o)||o.userData.noCut||!vis(o))return;const g=o.geometry,m=o.material;
  if(!g||!g.attributes||!g.attributes.position||Array.isArray(m)||!m||m.isShaderMaterial||m.transparent&&m.opacity<.6||m.depthWrite===false)return;
  if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld();bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
  const cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2,w=bb.max.x-bb.min.x,h=bb.max.y-bb.min.y;
  if(Math.abs(cx)>HX||Math.abs(cz)>HZ||bb.min.y-ISL.hill(cx,cz)>15||w>5000||g.type==='PlaneGeometry'&&w>1000)return;
  if(w<6&&Math.hypot(cx-px,cz-pz)<6)return;   /* the player and what they carry */
  if(h<.9||o.userData.road){if(bb.max.y-ISL.hill(cx,cz)<2.5||w>300)flat.push(o);return}
  out.push(o)});
 return {out,flat}}
function aoHash(st){let h=2166136261>>>0;const f=v=>{h=Math.imul(h^(Math.round(v*10)|0),16777619)>>>0};
 for(const c of AO.ver+aoCompute.toString()+aoWrap.toString())f(c.charCodeAt(0));for(const b of ISL.bl){f(b.x0);f(b.z0);f(b.x1);f(b.z1);f(b.top)}
 if(typeof TREES!=='undefined'){f(TREES.length);for(let i=0;i<TREES.length;i+=7){const t=TREES[i];f(t[0]);f(t[1]);f(t[3])}}
 if(typeof PROPCULL!=='undefined')for(const im of PROPCULL.L)if(im)f(im.userData.pc?im.userData.pc.cap:im.count);for(const o of st.out){const g=o.geometry,n=g.index?g.index.count:g.attributes.position.count;if(n>3000)f(n)}
 return (h>>>0).toString(36)}
/* IndexedDB: one record, replaced when the island changes */
function aoDB(mode,val){return new Promise(res=>{try{const q=indexedDB.open('boracay-ao',1);q.onupgradeneeded=()=>q.result.createObjectStore('ao');
  q.onerror=()=>res(null);q.onsuccess=()=>{const db=q.result;try{const tx=db.transaction('ao',mode==='get'?'readonly':'readwrite'),st=tx.objectStore('ao');
   if(mode==='get'){const r=st.get('cur');r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)}else{st.put(val,'cur');tx.oncomplete=()=>res(true);tx.onerror=()=>res(null)}}catch(e){res(null)}}}catch(e){res(null)}})}
/* ground height in two bytes: hills in half metres, and what is left (the plain and the part of a half metre) in 2 cm steps */
function aoGround(d,o,x,z){const h=islandH(x,z),k=Math.max(0,Math.min(255,Math.floor(ISL.hill(x,z)*2)));d[o+1]=k;d[o]=Math.max(0,Math.min(255,Math.round((h-k/2+2)/5*255)))}
/* the GPU passes */
function aoCompute(st,prog){
 const T=AO.tile,RES=AO.res,MG=10,NI=Math.round((T+2*MG)/RES),PADO=4,NO=Math.round(T/AO.out)+2*PADO,NA=Math.round((T+2*PADO*AO.out)/RES);
 const rtH=new THREE.WebGLRenderTarget(NI,NI,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true,generateMipmaps:false});
 const rtA=new THREE.WebGLRenderTarget(NA,NA,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:false});
 const rtO=new THREE.WebGLRenderTarget(NO,NO,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false,generateMipmaps:false});
 const hm=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying float vH;void main(){vec4 p=vec4(position,1.0);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\nvec4 w=modelMatrix*p;vH=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'varying float vH;void main(){float v=clamp((vH+2.0)/128.0,0.0,1.0)*255.0;gl_FragColor=vec4(floor(v)/255.0,fract(v),0.0,1.0);}'});
 const hs=new THREE.Scene();hs.autoUpdate=false;
 for(const o of st.out){const p=new THREE.Mesh(o.geometry,hm);p.matrixAutoUpdate=false;p.matrix.copy(o.matrixWorld);p.matrixWorld.copy(o.matrixWorld);hs.add(p)}
 /* instanced things (props, every tree) are refilled per tile with just what is in it */
 const inst=[];const addI=(geo,src,cap,mw)=>{if(mw){src=src.slice();const M=new THREE.Matrix4(),Q=new THREE.Matrix4();for(let i=0;i<cap;i++){Q.fromArray(src,i*16);M.multiplyMatrices(mw,Q).toArray(src,i*16)}}
  const pts=new Float32Array(cap*2);for(let i=0;i<cap;i++){pts[i*2]=src[i*16+12];pts[i*2+1]=src[i*16+14]}const im=new THREE.InstancedMesh(geo,hm,Math.min(cap,20000));im.frustumCulled=false;im.count=0;hs.add(im);inst.push({im,src,cap,pts})};
 if(typeof PROPCULL!=='undefined')for(const p of PROPCULL.L){if(!p||!p.parent||p.userData.noCut||p.instanceMatrix.usage===THREE.DynamicDrawUsage&&!p.userData.pc)continue;const g=p.geometry;if(!g.boundingBox)g.computeBoundingBox();if(g.boundingBox.max.y-g.boundingBox.min.y<.9)continue;
  const pc=p.userData.pc,cap=pc?pc.cap:p.count;if(!cap)continue;p.updateMatrixWorld();addI(g,pc?pc.src:p.instanceMatrix.array.slice(0,cap*16),cap,p.matrixWorld.equals(new THREE.Matrix4())?null:p.matrixWorld)}
 if(typeof TREES3D!=='undefined'&&TREES3D.MAT&&typeof treeModelsLo==='function'){const lo=treeModelsLo(),TY=TREES3D.TY,MAT=TREES3D.MAT;
  for(let k=0;k<lo.length;k++){const ids=[];for(let i=0;i<TY.length;i++)if(TY[i]===k)ids.push(i);if(!ids.length)continue;const src=new Float32Array(ids.length*16);ids.forEach((i,j)=>src.set(MAT.subarray(i*16,i*16+16),j*16));addI(lo[k],src,ids.length)}}
 const cam=new THREE.OrthographicCamera(-1,1,1,-1,1,400);cam.up.set(0,0,-1);
 /* the horizon pass: ground height comes from a small per-tile texture of islandH */
 const GN=Math.round((T+2*MG)/4)+1,gData=new Uint8Array(GN*GN*2),gTex=new THREE.DataTexture(gData,GN,GN,THREE.LuminanceAlphaFormat);gTex.unpackAlignment=2;gTex.magFilter=gTex.minFilter=THREE.LinearFilter;
 const quad=(fs,u)=>{const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:'void main(){gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:fs,depthTest:false,depthWrite:false});const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),m));return s};
 const uA={tH:{value:rtH.texture},tG:{value:gTex},NI:{value:NI},OFF:{value:(MG-PADO*AO.out)/RES},RES:{value:RES},RAD:{value:AO.rad},GN:{value:GN}};
 const sA=quad(`uniform sampler2D tH,tG;uniform float NI,OFF,RES,RAD,GN;
  float gAt(vec2 c){vec4 g=texture2D(tG,((c+0.5)*RES/4.0+0.5)/GN);return g.r*5.0-2.0+g.a*127.5;}
  float hAt(vec2 c){vec4 t=texture2D(tH,(floor(c)+0.5)/NI);return (t.r*255.0+t.g)/255.0*128.0-2.0;}
  void main(){vec2 c=floor(gl_FragCoord.xy)+OFF;float g=gAt(c);float h0=hAt(c);
   if(h0>g+0.7){gl_FragColor=vec4(0.6,0.0,0.0,1.0);return;}
   float occ=0.0;for(int d=0;d<12;d++){float an=float(d)*0.5236+0.13;vec2 dir=vec2(cos(an),sin(an));float m=0.0;
    for(int k=1;k<=8;k++){float r=0.25*float(k*k)+0.75*float(k)+0.2;float dm=r*RES;vec2 q=c+dir*r;float hq=hAt(q);float s=(hq-g-0.12)/dm;
     if(s>0.0&&hq>gAt(q)+0.5){float w=clamp(1.0-(dm*dm)/(RAD*RAD),0.0,1.0);m=max(m,s*inversesqrt(1.0+s*s)*w);}}
    occ+=m;}
   gl_FragColor=vec4(clamp(1.0-occ/12.0*1.2,0.22,1.0),0.0,0.0,1.0);}`,uA);
 const uB={tA:{value:rtA.texture},NA:{value:NA},K:{value:AO.out/RES}};
 const sB=quad(`uniform sampler2D tA;uniform float NA,K;void main(){vec2 c=gl_FragCoord.xy*K;float s=0.0,w=0.0;
   for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){float q=exp(-float(i*i+j*j)/4.5);s+=texture2D(tA,(c+vec2(float(i),float(j))*0.9)/NA).r*q;w+=q;}
   gl_FragColor=vec4(s/w,0.0,0.0,1.0);}`,uB);
 const qcam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 /* which tiles: 64 m blocks with something standing in or near them */
 const B=AO.blk,X0=AO.x0,Z0=AO.z0,NBX=AO.nbx,NBZ=AO.nbz,need=new Uint8Array(NBX*NBZ);
 const mark=(x0,z0,x1,z1)=>{const a0=Math.max(0,Math.floor((x0-X0)/B)),a1=Math.min(NBX-1,Math.floor((x1-X0)/B)),b0=Math.max(0,Math.floor((z0-Z0)/B)),b1=Math.min(NBZ-1,Math.floor((z1-Z0)/B));for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++)need[b*NBX+a]=1};
 for(const b of ISL.bl)mark(b.x0-AO.rad,b.z0-AO.rad,b.x1+AO.rad,b.z1+AO.rad);
 for(const I of inst)for(let i=0;i<I.cap;i++)mark(I.pts[i*2]-6,I.pts[i*2+1]-6,I.pts[i*2]+6,I.pts[i*2+1]+6);
 const bb=new THREE.Box3();for(const o of st.out){const g=o.geometry;bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(bb.max.x-bb.min.x<300&&bb.max.z-bb.min.z<300)mark(bb.min.x-AO.rad,bb.min.z-AO.rad,bb.max.x+AO.rad,bb.max.z+AO.rad)}
 const BT=T/B,tiles=[];for(let tb=0;tb<Math.ceil(NBZ/BT);tb++)for(let ta=0;ta<Math.ceil(NBX/BT);ta++){let any=0;for(let b=tb*BT;b<Math.min(NBZ,tb*BT+BT);b++)for(let a=ta*BT;a<Math.min(NBX,ta*BT+BT);a++)any|=need[b*NBX+a];if(any)tiles.push([ta,tb])}
 const BN=B/AO.out,buf=new Uint8Array(NO*NO*4);let ti=0;const t0=performance.now(),prevRT=R.getRenderTarget(),prevClr=R.getClearColor(new THREE.Color()),prevA=R.getClearAlpha(),prevAuto=R.autoClear,prevSh=R.shadowMap.autoUpdate;
 AO.ms.tiles=tiles.length;
 const step=()=>{if(AO.abort||ti>=tiles.length)return false;const [ta,tb]=tiles[ti++],tx=X0+ta*T,tz=Z0+tb*T,ax=tx-MG,az=tz-MG,W=T+2*MG;
  R.shadowMap.autoUpdate=false;R.autoClear=true;
  /* refill the instanced proxies with what stands in this tile */
  for(const I of inst){let n=0;const arr=I.im.instanceMatrix.array,cap=I.im.instanceMatrix.count;for(let i=0;i<I.cap&&n<cap;i++){const x=I.pts[i*2],z=I.pts[i*2+1];if(x<ax-8||x>ax+W+8||z<az-8||z>az+W+8)continue;arr.set(I.src.subarray(i*16,i*16+16),n*16);n++}
   I.im.count=n;I.im.visible=n>0;I.im.instanceMatrix.needsUpdate=true}
  for(let j=0;j<GN;j++)for(let i=0;i<GN;i++)aoGround(gData,(j*GN+i)*2,ax+i*4,az+j*4);gTex.needsUpdate=true;
  cam.left=-W/2;cam.right=W/2;cam.top=-W/2;cam.bottom=W/2;cam.position.set(ax+W/2,300,az+W/2);cam.lookAt(ax+W/2,0,az+W/2);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  R.setClearColor(0x000000,0);R.setRenderTarget(rtH);R.render(hs,cam);
  R.setRenderTarget(rtA);R.render(sA,qcam);R.setRenderTarget(rtO);R.render(sB,qcam);
  R.readRenderTargetPixels(rtO,0,0,NO,NO,buf);
  for(let bz=0;bz<BT;bz++)for(let bx=0;bx<BT;bx++){const ga=ta*BT+bx,gb=tb*BT+bz;if(ga>=NBX||gb>=NBZ||!need[gb*NBX+ga])continue;
   const d=new Uint8Array(BN*BN);let mn=255;for(let r=0;r<BN;r++){const row=(PADO+bz*BN+r)*NO+PADO+bx*BN;for(let c=0;c<BN;c++){const v=buf[(row+c)*4];d[r*BN+c]=v;if(v<mn)mn=v}}
   if(mn<247)AO.blocks.set(gb*NBX+ga,d)}
  return true};
 const done=()=>{R.setRenderTarget(prevRT);R.setClearColor(prevClr,prevA);R.autoClear=prevAuto;R.shadowMap.autoUpdate=prevSh;
  rtH.dispose();rtA.dispose();rtO.dispose();hm.dispose();gTex.dispose();for(const I of inst)I.im.dispose&&I.im.dispose();AO.ms.gpu=Math.round(performance.now()-t0)};
 return {step,done,n:()=>tiles.length,i:()=>ti,from:v=>{ti=Math.min(v,tiles.length)}}}
/* the coarse map: 8 m texels, R = shade (mean of the block), A = ground height (-2..3 m) */
function aoCoarse(){const N=AO.cN,BN=AO.blk/AO.out,S=BN/N,W=AO.nbx*N,H=AO.nbz*N,c=new Uint8Array(W*H*4),k=AO.blk/N;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=(j*W+i)*4;c[o]=c[o+3]=255;aoGround(c,o+1,AO.x0+(i+.5)*k,AO.z0+(j+.5)*k)}
 for(const [key,d] of AO.blocks){const ga=key%AO.nbx,gb=(key/AO.nbx)|0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){let s=0;for(let y=0;y<S;y++)for(let x=0;x<S;x++)s+=d[(j*S+y)*BN+i*S+x];c[((gb*N+j)*W+ga*N+i)*4]=Math.round(s/(S*S))}}
 return c}
function aoTextures(coarse){const W=AO.nbx*AO.cN,H=AO.nbz*AO.cN;
 const ct=new THREE.DataTexture(coarse,W,H,THREE.RGBAFormat);ct.magFilter=ct.minFilter=THREE.LinearFilter;ct.needsUpdate=true;AO.U.uAOc.value=ct;
 AO.U.uAOc0.value.set(AO.x0,AO.z0,1/(AO.nbx*AO.blk),1/(AO.nbz*AO.blk));
 const N=AO.winN,wt=new THREE.DataTexture(new Uint8Array(N*N).fill(255),N,N,THREE.LuminanceFormat);wt.unpackAlignment=1;wt.magFilter=wt.minFilter=THREE.LinearFilter;wt.needsUpdate=true;AO.win=wt;AO.U.uAOw.value=wt;
 AO.U.uAOw0.value.set(0,0,1/(N*AO.out),0)}
/* the 1 km window round the player: refilled from the blocks when they move 200 m from its middle */
function aoTrack(force){if(!AO.ready||!AO.win)return;let p=player.position;try{p=focus}catch(e){}
 const span=AO.winN*AO.out;if(!force&&Math.abs(p.x-AO.wx)<200&&Math.abs(p.z-AO.wz)<200)return;
 const B=AO.blk,BN=B/AO.out,nb=AO.winN/BN,a0=Math.round((p.x-AO.x0)/B-nb/2),b0=Math.round((p.z-AO.z0)/B-nb/2),N=AO.winN,D=AO.win.image.data;D.fill(255);
 for(let b=0;b<nb;b++)for(let a=0;a<nb;a++){const d=AO.blocks.get((b0+b)*AO.nbx+a0+a);if(!d||a0+a<0||a0+a>=AO.nbx)continue;for(let r=0;r<BN;r++)D.set(d.subarray(r*BN,r*BN+BN),(b*BN+r)*N+a*BN)}
 AO.win.needsUpdate=true;AO.wx=AO.x0+(a0+nb/2)*B;AO.wz=AO.z0+(b0+nb/2)*B;AO.U.uAOw0.value.set(AO.x0+a0*B,AO.z0+b0*B,1/span,0)}
setInterval(()=>{try{aoTrack(false)}catch(e){}},300);
/* the loading-screen step: read the saved shade or work it out, then put it on the materials. Never rejects; gives up after 20 s */
function aoRun(){const T0=performance.now(),bar=v=>{if(loadBarEl)loadBarEl.style.width=v.toFixed(1)+'%'},msg=t=>{if(loadMsg)loadMsg.textContent=t};
 const tick=()=>new Promise(r=>setTimeout(r,0));
 const run=async()=>{if(!ISL.ready||/[?&]noao\b/.test(location.search))return;
  AO.x0=-ISL.SX/2;AO.z0=-ISL.SY/2;AO.nbx=Math.ceil(ISL.SX/AO.blk);AO.nbz=Math.ceil(ISL.SY/AO.blk);
  msg('Shading the streets…');bar(96.5);await tick();
  AO.busy=true;const st=aoStatics(),key=aoHash(st);let coarse=null;
  const rec=/[?&]aofresh\b/.test(location.search)?null:await aoDB('get');
  const load=()=>{const keys=new Int32Array(rec.keys),BS=(AO.blk/AO.out)**2,data=new Uint8Array(rec.data);for(let i=0;i<keys.length;i++)AO.blocks.set(keys[i],data.subarray(i*BS,i*BS+BS))};
  if(rec&&rec.key===key&&rec.keys&&rec.data&&!rec.part){msg('Loading saved shading…');bar(98);await tick();
   load();coarse=new Uint8Array(rec.coarse);AO.cached=true;AO.ms.read=Math.round(performance.now()-T0)}
  else{const job=aoCompute(st,null);let last=performance.now();
   const pack=()=>{const keys=[...AO.blocks.keys()],BS=(AO.blk/AO.out)**2,data=new Uint8Array(keys.length*BS);keys.forEach((k,i)=>data.set(AO.blocks.get(k),i*BS));return{key,keys:new Int32Array(keys).buffer,data:data.buffer,t:Date.now()}};
   /* 2.25: a slow phone that ran out of its 20 s last time carries on from where it stopped */
   if(rec&&rec.key===key&&rec.part&&rec.keys&&rec.data){load();job.from(rec.part);AO.ms.from=rec.part}
   while(!AO.abort&&job.step()){if(performance.now()-last>30){bar(96.5+2.5*job.i()/Math.max(1,job.n()));msg('Shading the streets… '+Math.round(100*job.i()/Math.max(1,job.n()))+'%');await tick();last=performance.now()}}
   job.done();if(AO.abort){aoDB('put',Object.assign(pack(),{part:job.i()}));AO.ms.part=job.i();return}
   msg('Shading the buildings…');bar(99.2);await tick();const t1=performance.now();coarse=aoCoarse();AO.ms.coarse=Math.round(performance.now()-t1);
   const all=pack();
   aoDB('put',Object.assign(all,{coarse:coarse.buffer})).then(ok=>{AO.ms.saved=!!ok});
   AO.ms.bytes=all.data.byteLength+coarse.length}
  if(AO.abort)return;
  msg(AO.cached?'Loading saved shading…':'Shading the buildings…');bar(99.6);await tick();
  aoTextures(coarse);
  for(const o of st.out)aoWrap(o.material);for(const o of st.flat)aoWrap(o.material);aoWrap(kitMat);if(typeof PROPCULL!=='undefined')for(const p of PROPCULL.L)if(p&&p.material)for(const m of [].concat(p.material))aoWrap(m);
  scene.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters&&Math.abs(o.geometry.parameters.width-ISL.SX)<1)aoWrap(o.material)});
  AO.ready=true;AO.U.uAOs.value=AO.str;aoTrack(true);AO.ms.blocks=AO.blocks.size};
 let tm;const to=new Promise(r=>{tm=setTimeout(()=>{AO.abort=true;console.warn('AO: gave up after 20 s, starting without shading');r()},20000)});
 return Promise.race([run().catch(e=>{console.warn('AO',e)}),to]).then(()=>{clearTimeout(tm);AO.busy=false;AO.ms.total=Math.round(performance.now()-T0);console.log('AO',JSON.stringify(AO.ms))})}
