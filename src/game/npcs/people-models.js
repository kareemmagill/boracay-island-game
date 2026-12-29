// How people look: bodies, hair, hats and clothes, and the flat pictures made from them for the far crowd.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0290 LOOKS, LOOK_SW, LOOK_REG, LOOKS.forEach(), lookFor, regLook, personModel, RIG_MAX, rigModel, …
const LOOKS=[
 {skin:'#c98b5e',top:'#d23b32',topKind:'shirt',bottom:'#2f5fa8',bottomKind:'shorts',hair:'#2a1e18',hat:'cap',hatC:'#f4efe4'},
 {skin:'#e0a77c',top:'#f6d34a',topKind:'dress',bottom:'#f6d34a',bottomKind:'none',hair:'#4a2e1c',long:true,hat:'sunhat',shades:true},
 {skin:'#a86b45',top:null,topKind:'none',bottom:'#f2832c',bottomKind:'trunks',hair:'#15110f'},
 {skin:'#e8b48c',top:'#e0489a',topKind:'bikini',bottom:'#2fa3c8',bottomKind:'skirt',hair:'#b9863e',long:true,shades:true},
 {skin:'#c08055',top:'#f4efe4',topKind:'tank',bottom:'#6d6a72',bottomKind:'shorts',hair:'#1b1512',hat:'cap',hatC:'#2f5fa8',shades:true},
 {skin:'#d29a6c',top:'#3aa655',topKind:'shirt',bottom:'#e8e2d4',bottomKind:'shorts',hair:'#2a1e18',hat:'straw'},
 // beach vendor: long sleeves against the sun, headscarf, basket of goods
 {skin:'#9c6440',top:'#e8e2d4',topKind:'long',bottom:'#3b3a46',bottomKind:'pants',hair:'#15110f',hat:'basket'},
 // local in a basketball jersey
 {skin:'#b07548',top:'#f2c230',topKind:'jersey',trim:'#6a2ca0',bottom:'#6a2ca0',bottomKind:'shorts',hair:'#15110f'},
 // older tourist: grey hair, polo, bucket hat
 {skin:'#f0c6a4',top:'#8fc3e6',topKind:'polo',trim:'#f4efe4',bottom:'#c8b07a',bottomKind:'shorts',hair:'#c9c6c0',hat:'bucket',hatC:'#e8e2d4'},
 // backpacker
 {skin:'#e9bb94',top:'#4f7a3a',topKind:'tank',bottom:'#5a5f6b',bottomKind:'shorts',hair:'#8a5a2b',pack:'#c4562a',hat:'cap',hatC:'#2b2b33'},
 // surfer in a rash guard
 {skin:'#c4875a',top:'#1f8fa8',topKind:'rash',bottom:'#15131a',bottomKind:'trunks',hair:'#d6b060'},
 // sarong over a bikini
 {skin:'#ddae86',top:'#f2832c',topKind:'bikini',bottom:'#e0489a',bottomKind:'sarong',hair:'#3a2418',long:true,hat:'straw',shades:true},
 {skin:'#7a4a2e',top:'#f4efe4',topKind:'shirt',bottom:'#2f5fa8',bottomKind:'pants',hair:'#0f0c0b'},
 {skin:'#f3cfb4',top:'#e8372c',topKind:'bikini',bottom:'#e8372c',bottomKind:'none',hair:'#e6c878',long:true,shades:true},
 {skin:'#a86b45',top:'#2b2b33',topKind:'tank',bottom:'#3aa655',bottomKind:'trunks',hair:'#15110f',hat:'cap',hatC:'#2f7fd0'},
 {skin:'#d6a27a',top:'#7fc8b8',topKind:'dress',bottom:'#7fc8b8',bottomKind:'none',hair:'#1b1512',long:true,hat:'scarf',hatC:'#f6d34a'},
 {skin:'#e4b893',top:'#f4efe4',topKind:'polo',trim:'#2f5fa8',bottom:'#f4efe4',bottomKind:'shorts',hair:'#4a2e1c',shades:true},
 {skin:'#5e3a26',top:'#e0489a',topKind:'tank',bottom:'#2fa3c8',bottomKind:'skirt',hair:'#0f0c0b',long:true},
 {skin:'#c08055',top:'#2f7fd1',topKind:'jersey',trim:'#f4efe4',bottom:'#2f7fd1',bottomKind:'shorts',hair:'#1b1512',hat:'cap',hatC:'#f4efe4'},
 {skin:'#f6d6bf',top:null,topKind:'none',bottom:'#c23a2c',bottomKind:'trunks',hair:'#b8602e',shades:true},
 {skin:'#b98058',top:'#6d6a72',topKind:'long',bottom:'#c8b07a',bottomKind:'pants',hair:'#2a1e18',hat:'bucket',hatC:'#3aa655'},
 {skin:'#e8b48c',top:'#c23a2c',topKind:'shirt',bottom:'#23202a',bottomKind:'shorts',hair:'#6a4a32',pack:'#2f5fa8',shades:true},
 {skin:'#8e5a38',top:'#f6d34a',topKind:'bikini',bottom:'#f6d34a',bottomKind:'none',hair:'#15110f',long:true,hat:'sunhat'},
 {skin:'#efc3a0',top:'#f4efe4',topKind:'long',bottom:'#8fc3e6',bottomKind:'sarong',hair:'#c9c6c0',long:true,hat:'sunhat',shades:true},
 // more swimwear, each one different: one-piece swimsuits (topKind 'swim', an optional trim band), bikinis, trunks and board shorts
 {skin:'#e8b48c',top:'#1f8fa8',topKind:'swim',trim:'#f4efe4',bottom:null,bottomKind:'none',hair:'#2a1e18',long:true,shades:true},
 {skin:'#9c6440',top:'#e8372c',topKind:'swim',bottom:null,bottomKind:'none',hair:'#15110f',long:true},
 {skin:'#f3cfb4',top:'#15131a',topKind:'swim',trim:'#f6d34a',bottom:null,bottomKind:'none',hair:'#e6c878',long:true,hat:'sunhat'},
 {skin:'#c4875a',top:'#7fc8b8',topKind:'bikini',bottom:'#7fc8b8',bottomKind:'none',hair:'#4a2e1c',long:true,hat:'cap',hatC:'#f4efe4'},
 {skin:'#d6a27a',top:'#6a2ca0',topKind:'bikini',bottom:'#f2832c',bottomKind:'none',hair:'#15110f',long:true,shades:true},
 {skin:'#efc3a0',top:'#f4efe4',topKind:'bikini',bottom:'#2f7fd1',bottomKind:'none',hair:'#b8602e',long:true,hat:'straw'},
 {skin:'#7a4a2e',top:null,topKind:'none',bottom:'#f6d34a',bottomKind:'trunks',hair:'#0f0c0b',shades:true},
 {skin:'#e0a77c',top:null,topKind:'none',bottom:'#3aa655',bottomKind:'shorts',hair:'#8a5a2b',hat:'cap',hatC:'#2f7fd0'},
 {skin:'#b07548',top:null,topKind:'none',bottom:'#e0489a',bottomKind:'shorts',hair:'#15110f'},
 {skin:'#f0c6a4',top:'#e0489a',topKind:'swim',bottom:null,bottomKind:'none',hair:'#c9c6c0',hat:'sunhat',shades:true}];
/* who wears swimwear: LOOK_SW (bikinis, swimsuits, bare chests, rash guards) and LOOK_REG (the rest); lookFor(p, r) picks one,
   swimwear with chance p. The sea is all swimwear, the sand about half, the beachfront path a fifth, inland none. */
const LOOK_SW=[],LOOK_REG=[];LOOKS.forEach((o,i)=>(['none','bikini','swim','rash'].includes(o.topKind)?LOOK_SW:LOOK_REG).push(i));
const lookFor=(p,r)=>{const L=r()<p?LOOK_SW:LOOK_REG;return L[Math.floor(r()*L.length)]},regLook=i=>LOOKS[LOOK_REG[((i|0)%LOOK_REG.length+LOOK_REG.length)%LOOK_REG.length]];
function personModel(o){if(o.hero)return FIG.model(o,2);   /* Shannon and Tox: see characters/figure.js */
 const mat=c=>toon({color:c}),g=new THREE.Group(),body=new THREE.Group();g.add(body);
 const box=(w,h,d,c,x,y,z,p=body)=>{const m=new THREE.Mesh(B(w,h,d),mat(c));m.position.set(x,y,z);p.add(m);return m};
 const cyl=(a,b,h,c,y,p=body,s=10)=>{const m=new THREE.Mesh(CY(a,b,h,s),mat(c));m.position.y=y;p.add(m);return m};
 const S=o.skin,bare=o.topKind==='none'||o.topKind==='bikini';
 box(.4,.14,.23,['shorts','trunks','skirt','pants','sarong'].includes(o.bottomKind)?o.bottom:(o.topKind==='dress'||o.topKind==='swim')?o.top:S,0,.93,0);
 if(o.topKind==='swim'&&o.trim)box(.41,.06,.24,o.trim,0,1.1,0);
 box(.4,.5,.23,bare?S:o.top,0,1.2,0);
 if(o.topKind==='bikini')box(.41,.1,.24,o.top,0,1.31,0);
 if(o.topKind==='polo')box(.27,.05,.25,o.trim||o.top,0,1.44,0);
 if(o.topKind==='jersey'){box(.41,.05,.24,o.trim||'#f4efe4',0,.96,0);box(.12,.14,.01,o.trim||'#f4efe4',0,1.22,.12)}
 if(o.bottomKind==='sarong')cyl(.22,.29,.66,o.bottom,.63);
 if(o.pack)box(.3,.42,.15,o.pack,0,1.2,-.19);
 if(o.topKind==='dress')cyl(.21,.33,.5,o.top,.72);
 if(o.bottomKind==='skirt')cyl(.21,.3,.52,o.bottom,.7);
 if(o.topKind==='shirt')for(const [x,y] of [[-.1,1.3],[.11,1.12],[-.03,1.03]]){box(.06,.06,.01,'#f4efe4',x,y,.12)}
 box(.12,.08,.12,S,0,1.49,0);box(.26,.28,.26,S,0,1.66,0);box(.05,.06,.05,S,0,1.63,.15);
 if(o.shades)box(.25,.06,.03,'#15131a',0,1.69,.135);
 box(.28,.08,.28,o.hair,0,1.82,0);box(.27,.16,.05,o.hair,0,1.72,-.12);if(o.long)box(.28,.36,.06,o.hair,0,1.5,-.14);if(o.long&&(o.curly||o.side))for(const sx of[-.15,.15]){box(.05,.32,.2,o.hair,sx,1.55,-.03);if(o.curly)box(.07,.07,.07,o.hair,sx*1.08,1.4,.02)}if(o.beard){box(.2,.09,.03,o.beard,0,1.56,.135);box(.15,.03,.02,o.beard,0,1.615,.14)}if(o.neck)box(.2,.02,.02,o.neck,0,1.44,.13);
 if(o.hat==='straw'){cyl(.15,.17,.15,'#e3c27a',1.9);cyl(.32,.32,.03,'#d8b56a',1.82,body,14)}
 if(o.hat==='sunhat'){cyl(.14,.16,.13,'#f4efe4',1.9);cyl(.42,.42,.03,'#f4efe4',1.82,body,14);cyl(.15,.15,.04,'#e8372c',1.86)}
 if(o.hat==='cap'){box(.29,.1,.29,o.hatC,0,1.87,0);box(.24,.03,.16,o.hatC,0,1.83,.2)}
 if(o.hat==='bucket'){cyl(.16,.17,.12,o.hatC,1.9);cyl(.2,.3,.07,o.hatC,1.83,body,12)}
 if(o.hat==='scarf'){box(.31,.12,.31,o.hatC,0,1.84,0);box(.3,.3,.07,o.hatC,0,1.68,-.14)}
 if(o.hat==='bandana'){box(.3,.08,.3,o.hatC||'#151318',0,1.8,0);box(.09,.13,.05,o.hatC||'#151318',0,1.7,-.16)}
 if(o.hat==='tricorn'){const tc=o.hatC||'#1b1622';cyl(.14,.17,.14,tc,1.92);for(let k=0;k<3;k++){const a=k*2.094,w=new THREE.Mesh(B(.4,.12,.05),toon({color:tc}));w.position.set(Math.sin(a)*.17,1.9,Math.cos(a)*.17);w.rotation.set(-.5,a,0,'YXZ');body.add(w)}if(o.spots)for(const [x,z] of[[.06,.1],[-.08,.05],[.02,-.11],[-.1,-.06],[.11,-.02]])box(.04,.02,.04,o.spots,x,2.0,z)}
 if(o.hat==='basket'){box(.31,.1,.31,'#f4efe4',0,1.84,0);cyl(.24,.18,.14,'#b8863e',1.95,body,10);box(.2,.06,.2,'#f6d34a',0,2.04,0)}
 const limb=(x,y)=>{const l=new THREE.Group();l.position.set(x,y,0);body.add(l);return l};
 const legs=[-.1,.1].map(x=>{const l=limb(x,.92);
  if(o.bottomKind==='shorts'||o.bottomKind==='pants')box(.17,.36,.19,o.bottom,0,-.17,0,l);else if(o.bottomKind==='trunks'){box(.17,.2,.19,o.bottom,0,-.09,0,l);box(.13,.18,.14,S,0,-.28,0,l)}else box(.13,.36,.14,S,0,-.17,0,l);
  box(o.bottomKind==='pants'?.14:.12,.42,o.bottomKind==='pants'?.14:.12,o.bottomKind==='pants'?o.bottom:S,0,-.55,0,l);box(.13,.05,.26,o.bare?S:'#5a3a24',0,-.78,.04,l);return l});
 const arms=[-.27,.27].map(x=>{const l=limb(x,1.42);const sl=o.topKind==='long'||o.topKind==='rash';if(o.topKind==='shirt'||o.topKind==='polo'||sl)box(.14,.2,.16,o.top,0,-.08,0,l);else box(.1,.2,.11,S,0,-.08,0,l);box(sl?.12:.1,.38,sl?.13:.11,sl?o.top:S,0,-.36,0,l);box(.1,.1,.11,'#b87a50',0,-.58,0,l);if(o.tribal&&x<0){const c=o.tribal;for(const y of[-.22,-.3,-.38,-.46]){const m=new THREE.Mesh(B(.106,.028,.116),toon({color:c}));m.position.set(0,y,0);l.add(m)}}return l});
 return {g,body,legs,arms};
}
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
function bakePaged(n,per,rows,CWp,CHp,setup){
 const MW=Math.min(LITE>1?1024:LITE?2048:4096,R.capabilities.maxTextureSize),np=Math.ceil(n*per*CWp/MW),pm=Math.ceil(n/np),o={tex:[],canvases:[],per:pm*per};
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
 const tx=[].concat(tex),uni={uDodge:PEOPLE_DODGE,uTime:PEOPLE_T,uNear:PEOPLE_NEAR,map:{value:tx[0]},map1:{value:tx[1]||tx[0]}};for(const k in u)uni[k]={value:u[k]};
 const mat=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),uni),defines,fog:true,side:THREE.DoubleSide,vertexShader:PEOPLE_VS,
  fragmentShader:`uniform sampler2D map,map1;varying vec2 vUv;varying float vFade;varying float vPg;float p3Ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  #include <fog_pars_fragment>
  void main(){if(vFade>0.&&p3Ign(gl_FragCoord.xy)<vFade)discard;vec4 c=vPg<.5?texture2D(map,vUv):texture2D(map1,vUv);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb,1.);
  #include <fog_fragment>
  }`});
 mat.uniforms.uTime=PEOPLE_T;
 const m=new THREE.Mesh(g,mat);m.frustumCulled=false;
 if(shadow){const dm=new THREE.ShaderMaterial({uniforms:uni,defines:Object.assign({DEPTH:1},defines),side:THREE.DoubleSide,vertexShader:PEOPLE_VS.replace(/#include <fog_[a-z_]+>/g,''),
   fragmentShader:`#include <packing>
   uniform sampler2D map,map1;varying vec2 vUv;varying float vPg;void main(){if((vPg<.5?texture2D(map,vUv):texture2D(map1,vUv)).a<.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`});dm.uniforms.uTime=PEOPLE_T;m.customDepthMaterial=dm;m.castShadow=true}
 scene.add(m);return m;
}
