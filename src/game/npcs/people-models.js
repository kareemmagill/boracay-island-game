// How people look: bodies, hair, hats and clothes, and the flat pictures made from them for the far crowd.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0290 LOOKS, LOOK_SW, LOOK_REG, LOOKS.forEach(), lookFor, regLook, personModel, RIG_MAX, rigModel, …
/* the cast: 34 people, each somebody. build, style (hair), x (what they carry) and man (how they move, see MAN in characters/figure.js) */
const LOOKS=[
 // the dad on holiday: loud shirt, white socks in sandals, camera on his belly
 {skin:'#e3a583',top:'#d23b32',topKind:'shirt',print:'#f6d34a',bottom:'#2f5fa8',bottomKind:'shorts',hair:'#5a3a24',hat:'cap',hatC:'#f4efe4',badge:'#2f7fd1',build:'heavy',tache:'#5a3a24',x:['camera','socks'],man:0,smile:'grin'},
 {skin:'#e0a77c',top:'#f6d34a',topKind:'dress',bottom:'#f6d34a',bottomKind:'none',hair:'#4a2e1c',long:true,hat:'sunhat',shades:true,x:['sling'],bagC:'#e0489a',man:1},
 // boatman
 {skin:'#a86b45',top:null,topKind:'none',bottom:'#f2832c',bottomKind:'trunks',hair:'#15110f',build:'slim',stubble:1,x:['towel'],towelC:'#2f7fd1',man:2,smile:'grin'},
 // films everything
 {skin:'#e8b48c',top:'#e0489a',topKind:'bikini',bottom:'#2fa3c8',bottomKind:'skirt',hair:'#d9ae5e',long:true,shades:true,x:['phone','flower'],man:11,smile:'grin'},
 // first beer before noon
 {skin:'#d59a78',top:'#f4efe4',topKind:'tank',bottom:'#6d6a72',bottomKind:'shorts',hair:'#1b1512',hat:'cap',hatC:'#2f5fa8',hatBack:1,shades:true,stubble:1,x:['beer','ink'],build:'strong',man:9},
 {skin:'#d29a6c',top:'#3aa655',topKind:'shirt',print:'#f4efe4',bottom:'#e8e2d4',bottomKind:'shorts',hair:'#2a1e18',hat:'straw',tache:'#2a1e18',x:['coconut'],man:9},
 // beach vendor: long sleeves against the sun, headscarf, everything she sells in the basket on her head
 {skin:'#9c6440',top:'#e8e2d4',topKind:'long',bottom:'#3b3a46',bottomKind:'pants',hair:'#15110f',hat:'basket',hatC:'#7fc8b8',fem:1,man:8,smile:'grin'},
 // on his way to the basketball court
 {skin:'#b07548',top:'#f2c230',topKind:'jersey',trim:'#6a2ca0',bottom:'#6a2ca0',bottomKind:'shorts',hair:'#15110f',hat:'headband',hatC:'#f4efe4',man:4,build:'slim'},
 // retired, first winter here: hands behind his back, missing nothing
 {skin:'#f0c6a4',top:'#8fc3e6',topKind:'polo',trim:'#f4efe4',bottom:'#c8b07a',bottomKind:'shorts',hair:'#c9c6c0',hat:'bucket',hatC:'#e8e2d4',old:1,build:'heavy',x:['socks','glasses'],tache:'#d8d5cf',man:3},
 // backpacker
 {skin:'#e9bb94',top:'#4f7a3a',topKind:'tank',bottom:'#5a5f6b',bottomKind:'shorts',hair:'#8a5a2b',pack:'#c4562a',hat:'headband',hatC:'#e8372c',beard:'#8a5a2b',build:'slim',man:10},
 // surfer in a rash guard
 {skin:'#c4875a',top:'#1f8fa8',topKind:'rash',bottom:'#15131a',bottomKind:'trunks',hair:'#d6b060',style:'quiff',x:['zinc'],build:'strong',man:2},
 // sarong over a bikini
 {skin:'#ddae86',top:'#f2832c',topKind:'bikini',bottom:'#e0489a',bottomKind:'sarong',hair:'#3a2418',long:true,hat:'straw',bandC:'#e0489a',shades:true,x:['coconut'],man:9},
 {skin:'#7a4a2e',top:'#f4efe4',topKind:'shirt',bottom:'#2f5fa8',bottomKind:'pants',hair:'#0f0c0b',tache:'#0f0c0b',x:['watch'],man:0,smile:'grin'},
 // fell asleep in the sun
 {skin:'#f0a28a',top:'#e8372c',topKind:'bikini',bottom:'#e8372c',bottomKind:'none',hair:'#e6c878',long:true,style:'bob',shades:true,x:['zinc'],man:6,smile:'flat'},
 // cannot hear you
 {skin:'#a86b45',top:'#2b2b33',topKind:'tank',bottom:'#3aa655',bottomKind:'trunks',hair:'#15110f',x:['phones','chain'],gearC:'#e8372c',man:7,smile:'grin'},
 {skin:'#d6a27a',top:'#7fc8b8',topKind:'dress',bottom:'#7fc8b8',bottomKind:'none',hair:'#1b1512',hat:'scarf',hatC:'#f6d34a',fem:1,x:['phone'],man:5},
 // golf shirt, bald patch, important call any minute
 {skin:'#e4b893',top:'#f4efe4',topKind:'polo',trim:'#2f5fa8',bottom:'#2f5fa8',bottomKind:'shorts',hair:'#4a2e1c',style:'bald',shades:true,build:'heavy',x:['watch','phone'],man:5},
 {skin:'#5e3a26',top:'#e0489a',topKind:'tank',bottom:'#2fa3c8',bottomKind:'skirt',hair:'#0f0c0b',style:'afro',x:['flower'],flowerC:'#f6d34a',man:4,fem:1,smile:'grin'},
 {skin:'#c08055',top:'#2f7fd1',topKind:'jersey',trim:'#f4efe4',bottom:'#2f7fd1',bottomKind:'shorts',hair:'#1b1512',hat:'cap',hatC:'#f4efe4',hatBack:1,man:4},
 // took his T-shirt off on day three
 {skin:'#ee9a80',top:null,topKind:'none',bottom:'#c23a2c',bottomKind:'trunks',hair:'#b8602e',shades:true,build:'heavy',beard:'#b8602e',x:['tan','zinc'],man:6,smile:'flat'},
 // birdwatcher
 {skin:'#d2a07a',top:'#8c9a6a',topKind:'long',bottom:'#c8b07a',bottomKind:'pants',hair:'#c9c6c0',hat:'bucket',hatC:'#5f7a3a',old:1,x:['camera','glasses'],build:'old',man:3},
 // lost, but the phone knows
 {skin:'#e8b48c',top:'#c23a2c',topKind:'tee',bottom:'#23202a',bottomKind:'shorts',hair:'#6a4a32',pack:'#2f5fa8',x:['phone','socks'],glasses:1,man:5},
 {skin:'#8e5a38',top:'#f6d34a',topKind:'bikini',bottom:'#f6d34a',bottomKind:'none',hair:'#15110f',long:true,hat:'sunhat',bandC:'#2fa3c8',x:['sling'],bagC:'#e8c88a',man:1,smile:'grin'},
 {skin:'#efc3a0',top:'#f4efe4',topKind:'long',bottom:'#8fc3e6',bottomKind:'sarong',hair:'#c9c6c0',style:'bun',hat:'sunhat',bandC:'#6a2ca0',shades:true,old:1,x:['sling'],bagC:'#6a2ca0',man:3},
 // more swimwear, each one different: one-piece swimsuits (topKind 'swim', an optional trim band), bikinis, trunks and board shorts
 {skin:'#e8b48c',top:'#1f8fa8',topKind:'swim',trim:'#f4efe4',bottom:null,bottomKind:'none',hair:'#2a1e18',style:'bun',shades:true,x:['towel'],towelC:'#f2832c',man:1},
 {skin:'#9c6440',top:'#e8372c',topKind:'swim',bottom:null,bottomKind:'none',hair:'#15110f',style:'pony',man:4,smile:'grin'},
 {skin:'#f3cfb4',top:'#15131a',topKind:'swim',trim:'#f6d34a',bottom:null,bottomKind:'none',hair:'#e6c878',long:true,hat:'sunhat',bandC:'#15131a',shades:true,x:['coconut'],man:9},
 {skin:'#c4875a',top:'#7fc8b8',topKind:'bikini',bottom:'#7fc8b8',bottomKind:'none',hair:'#4a2e1c',style:'pony',hat:'cap',hatC:'#f4efe4',x:['phones'],gearC:'#7fc8b8',man:7},
 {skin:'#d6a27a',top:'#6a2ca0',topKind:'bikini',bottom:'#f2832c',bottomKind:'none',hair:'#15110f',style:'braids',shades:true,man:1,smile:'grin'},
 {skin:'#f4c9ac',top:'#f4efe4',topKind:'bikini',bottom:'#2f7fd1',bottomKind:'none',hair:'#b8602e',long:true,hat:'straw',bandC:'#2f7fd1',x:['phone'],man:11},
 // gym twice a day
 {skin:'#7a4a2e',top:null,topKind:'none',bottom:'#f6d34a',bottomKind:'trunks',hair:'#0f0c0b',shades:true,build:'strong',x:['chain','ink'],man:2},
 {skin:'#e0a77c',top:null,topKind:'none',bottom:'#3aa655',bottomKind:'shorts',hair:'#8a5a2b',hat:'cap',hatC:'#2f7fd0',build:'heavy',x:['beer'],stubble:1,man:9,smile:'grin'},
 // just back from the reef
 {skin:'#b07548',top:null,topKind:'none',bottom:'#e0489a',bottomKind:'shorts',hair:'#15110f',long:true,style:'dreads',beard:'#15110f',x:['mask'],man:2,fem:0,smile:'grin'},
 {skin:'#f0c6a4',top:'#e0489a',topKind:'swim',bottom:null,bottomKind:'none',hair:'#c9c6c0',hat:'sunhat',shades:true,old:1,build:'heavy',man:3,smile:'grin'}];
/* who wears swimwear: LOOK_SW (bikinis, swimsuits, bare chests, rash guards) and LOOK_REG (the rest); lookFor(p, r) picks one,
   swimwear with chance p. The sea is all swimwear, the sand about half, the beachfront path a fifth, inland none. */
const LOOK_SW=[],LOOK_REG=[];LOOKS.forEach((o,i)=>(['none','bikini','swim','rash'].includes(o.topKind)?LOOK_SW:LOOK_REG).push(i));
const lookFor=(p,r)=>{const L=r()<p?LOOK_SW:LOOK_REG;return L[Math.floor(r()*L.length)]},regLook=i=>LOOKS[LOOK_REG[((i|0)%LOOK_REG.length+LOOK_REG.length)%LOOK_REG.length]];
/* a person from a look, standing at 0,0 and facing +z. q: 2 the main characters, 1 people you meet, 0 the crowd. All built in characters/figure.js */
function personModel(o,q){if(o.hero)return FIG.model(o,2);const P=Object.assign({},o),k=P.topKind,b=P.bottomKind;
 if(P.man==null&&!P.plain){/* sellers, staff, crew and so on: a look without a character of its own gets one, always the same for the same look */
  let h=7;for(const c of [P.skin,P.top,P.topKind,P.bottom,P.hair,P.hat].join('|'))h=(h*31+c.charCodeAt(0))%9973;const pick=(n,k)=>Math.floor(h/k)%n,man=!P.long&&!P.fem&&!['dress','bikini','swim'].includes(k);
  if(!P.build)P.build=['','slim','','heavy','strong',''][pick(6,1)];P.man=[0,2,4,0,1][pick(5,6)];if(man&&!P.beard&&!P.tache){const f=pick(5,30);if(f===0)P.tache=P.hair;else if(f===1)P.stubble=1}
  if(!P.smile)P.smile=['grin','','','grin'][pick(4,150)]||undefined;if(!P.x&&pick(3,50)===0)P.x=['watch']}
 if(P.fem==null)P.fem=['dress','bikini','swim'].includes(k)||b==='skirt'||b==='sarong'||(P.long&&!P.beard)?1:0;
 if(P.fem&&(!k||k==='none')){P.topKind='bikini';P.top=P.top||P.bottom||'#2f7fd1'}
 if(b==='long')P.bottomKind='pants';if(P.glasses)P.x=(P.x||[]).concat('glasses');if(P.trim&&k==='tee')delete P.trim;
 return FIG.model(P,q==null?1:q)}
// One draw call per figure: every mesh under root (a personModel's g, or any group of meshes hung from groups) is
// merged into one vertex-coloured toon mesh, and each vertex follows the matrix of the group it hung from (uPart).
// Re-pose the original groups (rotation, position) and call pose(); keep root out of any rendered scene. The
// original meshes' geometries and materials are disposed; root keeps working as the skeleton.
const RIG_MAX=16;   /* the shader is made for 8 or for 16 groups, whichever is enough */
function rigModel(root,clip){
 const fig=root.userData.fig||null,nodes=[],P=[],N=[],C=[],K=[],I=[],col=new THREE.Color();if(fig)FIG.adopt(fig);root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh)nodes.push(o)});
 if(nodes.length>RIG_MAX)throw new Error('rigModel: more than '+RIG_MAX+' groups');
 const MAX=nodes.length>8?16:8;
 root.traverse(o=>{if(!o.isMesh)return;const k=nodes.indexOf(o.parent);if(k<0)throw new Error('rigModel: a mesh hangs from a mesh');
  const g=o.geometry.clone();g.applyMatrix4(o.matrix);
  const pa=g.attributes.position,na=g.attributes.normal,ca=o.material.vertexColors&&g.attributes.color,b=P.length/3,ix=g.index;col.set(o.material.color||0xffffff);
  for(let i=0;i<pa.count;i++){P.push(pa.getX(i),pa.getY(i),pa.getZ(i));N.push(na.getX(i),na.getY(i),na.getZ(i));if(ca)C.push(col.r*ca.getX(i),col.g*ca.getY(i),col.b*ca.getZ(i));else C.push(col.r,col.g,col.b);K.push(k)}
  if(ix)for(let i=0;i<ix.count;i++)I.push(b+ix.getX(i));else for(let i=0;i<pa.count;i++)I.push(b+i);
  g.dispose();o.geometry.dispose();[].concat(o.material).forEach(m=>{if(!m.userData.keep)m.dispose()})});
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setAttribute('aPart',new THREE.Float32BufferAttribute(K,1));geo.setIndex(I);
 const U={value:Array.from({length:MAX},()=>new THREE.Matrix4())},mat=toon({vertexColors:true}),pre='attribute float aPart;uniform mat4 uPart['+MAX+'];mat4 rigM(){return uPart[int(aPart+.5)];}\n';if(clip)mat.clippingPlanes=clip;
 mat.onBeforeCompile=s=>{s.uniforms.uPart=U;
  s.vertexShader=pre+s.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=(rigM()*vec4(objectNormal,0.)).xyz;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(rigM()*vec4(transformed,1.)).xyz;')};
 mat.customProgramCacheKey=()=>'rig'+MAX;
 const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;
 // its shadow follows the pose too (only used where castShadow is turned on)
 const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dm.onBeforeCompile=s=>{s.uniforms.uPart=U;
  s.vertexShader=pre+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(rigM()*vec4(transformed,1.)).xyz;')};
 dm.customProgramCacheKey=()=>'rigDepth'+MAX;mesh.customDepthMaterial=dm;
 /* only the groups the rig uses (parents come first in nodes), not the merged-away meshes. A FIG figure adds its own small movements on top */
 const pose=()=>{if(fig)FIG.live(fig);for(let i=0;i<nodes.length;i++){const n=nodes[i];if(n.matrixAutoUpdate)n.updateMatrix();if(n.parent)n.matrixWorld.multiplyMatrices(n.parent.matrixWorld,n.matrix);else n.matrixWorld.copy(n.matrix);if(n.userData.hide&&!n.visible)U.value[i].makeScale(0,0,0);else U.value[i].copy(n.matrixWorld)}
  if(fig){(fig.headW||(fig.headW=new THREE.Matrix4())).copy(fig.head.matrixWorld);if(fig.worn)fig.worn.matrix.copy(fig.headW);FIG.undo(fig)}};pose();
 return {mesh,pose,max:MAX,pre,U};
}
function disposeScene(sc){sc.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>m.dispose())})}
// render a set of poses into a sheet of cells, outlining each figure. setup(col,row) returns [scene,camera] for
// the cell; it should re-pose models built once (rigModel) rather than build new ones. All cells go into ONE
// render target the size of the sheet (its viewport and scissor pick the cell: in r128 these are render-target
// pixels, unlike R.setViewport, which is scaled by the pixel ratio and is reset by setRenderTarget), then one
// readback, then the 1 px outline is drawn in JavaScript on the whole sheet, never across a cell border.
let BAKE_MS=0;
//@@ 0310 bakeCells, bakePaged, lightScene, PEOPLE_VS, peopleMesh
function bakeCells(cols,rows,CWp,CHp,setup){
 const T0=performance.now(),W=CWp*cols,H=CHp*rows,buf=new Uint8Array(W*H*4);
 const rt=new THREE.WebGLRenderTarget(W,H,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false,depthBuffer:true,stencilBuffer:false});
 const prev=R.getRenderTarget(),cc=R.getClearColor(new THREE.Color()),ca=R.getClearAlpha(),sh=R.shadowMap.enabled,lc=R.localClippingEnabled;
 R.setClearColor(0,0);R.shadowMap.enabled=false;R.localClippingEnabled=true;
 try{
  rt.viewport.set(0,0,W,H);rt.scissorTest=false;R.setRenderTarget(rt);R.clear();rt.scissorTest=true;
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const [sc,cam]=setup(col,row),x=col*CWp,y=H-(row+1)*CHp;   // GL counts rows from the bottom
   rt.viewport.set(x,y,CWp,CHp);rt.scissor.set(x,y,CWp,CHp);R.setRenderTarget(rt);R.render(sc,cam)}
  R.readRenderTargetPixels(rt,0,0,W,H,buf);
 }finally{R.setRenderTarget(prev);R.setClearColor(cc,ca);R.shadowMap.enabled=sh;R.localClippingEnabled=lc;rt.dispose()}
 // flip, hard-edge the alpha, then a 1-pixel dark outline round each figure, kept inside its own cell
 const can=document.createElement('canvas');can.width=W;can.height=H;const cx=can.getContext('2d'),img=cx.createImageData(W,H),M=new Uint8Array(W*H);
 const src=new Uint32Array(buf.buffer),dst=new Uint32Array(img.data.buffer),u32=b=>new Uint32Array(new Uint8Array(b).buffer)[0],OPQ=u32([0,0,0,255]),OL=u32([27,22,34,255]);   // byte-order safe
 for(let y=0;y<H;y++){const s=(H-1-y)*W*4+3,r=y*W;for(let x=0;x<W;x++)M[r+x]=buf[s+x*4]>100?1:0}
 for(let y=0;y<H;y++){const cy=y%CHp,up=cy>0,dn=cy<CHp-1,r=y*W,s=(H-1-y)*W;
  for(let c0=0;c0<W;c0+=CWp){const e=c0+CWp-1;for(let x=c0;x<=e;x++){const k=r+x;
   if(M[k])dst[k]=src[s+x]|OPQ;else if((x>c0&&M[k-1])||(x<e&&M[k+1])||(up&&M[k-W])||(dn&&M[k+W]))dst[k]=OL}}}
 cx.putImageData(img,0,0);BAKE_MS+=performance.now()-T0;
 const tex=new THREE.CanvasTexture(can);tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;return {tex,canvas:can};
}
// bakePaged(n items, per columns each, rows, cell w, cell h, setup(globalCol,row)) -> {tex:[...], canvas, canvases, per: columns per page}
/* the shader side of a paged sheet: as many pictures as the sheet has pages (light mode has more, smaller pages) and pg(uv), which reads the page vPg */
const PGMAX=8,pgU=T=>Object.fromEntries([].concat(T).map((t,i)=>['map'+(i||''),{value:t}])),
 pgGLSL=T=>{const n=[].concat(T).length,m=i=>'map'+(i||'');return `uniform sampler2D ${Array.from({length:n},(_,i)=>m(i)).join()};vec4 pg(vec2 u){${Array.from({length:n-1},(_,i)=>`if(vPg<${i}.5)return texture2D(${m(i)},u);`).join('')}return texture2D(${m(n-1)},u);}`};
function bakePaged(n,per,rows,CWp,CHp,setup){
 const MW=Math.min(Math.max(LITE>1?1024:LITE?2048:4096,Math.ceil(n*per*CWp/PGMAX)),R.capabilities.maxTextureSize),np=Math.ceil(n*per*CWp/MW),pm=Math.ceil(n/np),o={tex:[],canvases:[],per:pm*per};
 for(let p=0;p*pm<n;p++){const k=Math.min(pm,n-p*pm),b=bakeCells(k*per,rows,CWp,CHp,(c,r)=>setup(p*pm*per+c,r));
  // after its upload the GPU holds the sheet: drop the canvas so the page does not keep a second copy in memory
  b.tex.onUpdate=t=>{const c=t.image;t.image={width:c.width,height:c.height};c.width=c.height=1;t.onUpdate=null};o.tex.push(b.tex)}
 return o;
}
function lightScene(){const sc=new THREE.Scene();sc.add(new THREE.AmbientLight('#8a7fc8',.7));const k=new THREE.DirectionalLight('#fff1dc',.85);k.position.set(-2,4,4);sc.add(k);return sc}
// the billboard shader shared by walkers and swimmers
const PEOPLE_VS=`uniform vec4 uDodge;uniform float uTime,uCols,uRows,uFrames,uStride,uFps,uW,uH;uniform vec4 uNear;attribute vec3 iA;attribute vec3 iB;attribute vec4 iP;varying vec2 vUv;varying float vFade;varying float vPg;
 #include <fog_pars_vertex>
 void main(){vPg=0.;
  #ifdef ACTOR
  vec3 pos=iA;vec2 dir=iB.xz;
  #else
  vec3 d=iB-iA;float L=max(length(d.xz),.001);float k=fract(uTime*iP.y/(2.*L)+iP.x)*2.;float f=k<1.?k:2.-k;
  vec3 pos=iA+d*f;vec2 dir=(k<1.?1.:-1.)*d.xz;
  vec2 dd_=pos.xz-uDodge.xy;float dl_=length(dd_);if(dl_<uDodge.z){vec2 nd_=length(dir)>1e-5?normalize(dir):vec2(0.,1.),pp_=vec2(nd_.y,-nd_.x);float sd_=dot(dd_,pp_)<0.?-1.:1.,s_=1.-dl_/uDodge.z;pos.xz+=pp_*sd_*(uDodge.z-dl_)*1.15;pos.y+=s_*s_*.3;}
  #endif
  #ifdef SWIM
  pos.y+=sin(uTime*2.+iP.x*30.)*.05;vFade=0.;
  #else
  float nd=length(pos.xz-uNear.xy);vFade=clamp((uNear.z-nd)/uNear.w,0.,1.);
  #ifdef DEPTH
  if(nd<uNear.z-uNear.w*.5){gl_Position=vec4(0.,0.,2.,1.);return;}
  #else
  if(vFade>=1.){gl_Position=vec4(0.,0.,2.,1.);return;}
  #endif
  #endif
  vec3 tc=cameraPosition-pos;vec2 n=length(tc.xz)>.001?normalize(tc.xz):vec2(0.,1.);
  float row=0.;if(uRows>1.){float a=atan(dir.x,dir.y)-atan(n.x,n.y);row=mod(floor(a/(6.2831853/uRows)+.5)+uRows*8.,uRows);}
  float fr=uStride>0.?floor(fract(uTime*iP.y/uStride+iP.x*7.)*uFrames):floor(mod(uTime*uFps+iP.x*17.,uFrames));
  #ifdef ACTOR
  #ifdef POSE
  fr=iP.y;
  #else
  if(iP.y<.01)fr=0.;
  #endif
  #endif
  float col=iP.z*uFrames+fr;vPg=floor((col+.5)/uCols);col-=vPg*uCols;
  vec3 rt=vec3(n.y,0.,-n.x);vec3 p=pos+rt*(position.x*uW*iP.w)+vec3(0.,position.y*uH*iP.w,0.);
  vUv=vec2((col+uv.x)/uCols,1.-(row+1.-uv.y)/uRows);
  vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`;
function peopleMesh(tex,list,u,defines,shadow){
 const base=new THREE.PlaneGeometry(1,1);base.translate(0,.5,0);
 const g=new THREE.InstancedBufferGeometry();g.index=base.index;g.attributes.position=base.attributes.position;g.attributes.uv=base.attributes.uv;
 const A=new Float32Array(list.length*3),Bb=new Float32Array(list.length*3),P=new Float32Array(list.length*4);
 list.forEach((q,i)=>{A.set(q[0],i*3);Bb.set(q[1],i*3);P.set(q[2],i*4)});
 g.setAttribute('iA',new THREE.InstancedBufferAttribute(A,3));g.setAttribute('iB',new THREE.InstancedBufferAttribute(Bb,3));g.setAttribute('iP',new THREE.InstancedBufferAttribute(P,4));g.instanceCount=list.length;
 const uni=Object.assign({uDodge:PEOPLE_DODGE,uTime:PEOPLE_T,uNear:PEOPLE_NEAR},pgU(tex)),PG=pgGLSL(tex);for(const k in u)uni[k]={value:u[k]};
 const mat=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),uni),defines,fog:true,side:THREE.DoubleSide,vertexShader:PEOPLE_VS,
  fragmentShader:`varying vec2 vUv;varying float vFade;varying float vPg;${PG}float p3Ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  #include <fog_pars_fragment>
  void main(){if(vFade>0.&&p3Ign(gl_FragCoord.xy)<vFade)discard;vec4 c=pg(vUv);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb,1.);
  #include <fog_fragment>
  }`});
 mat.uniforms.uTime=PEOPLE_T;
 const m=new THREE.Mesh(g,mat);m.frustumCulled=false;
 if(shadow){const dm=new THREE.ShaderMaterial({uniforms:uni,defines:Object.assign({DEPTH:1},defines),side:THREE.DoubleSide,vertexShader:PEOPLE_VS.replace(/#include <fog_[a-z_]+>/g,''),
   fragmentShader:`#include <packing>
   varying vec2 vUv;varying float vPg;${PG}void main(){if(pg(vUv).a<.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`});dm.uniforms.uTime=PEOPLE_T;m.customDepthMaterial=dm;m.castShadow=true}
 scene.add(m);return m;
}
