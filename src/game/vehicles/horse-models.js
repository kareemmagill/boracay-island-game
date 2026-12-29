// How the horses and skateboards look, and how a horse moves its legs.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 2490 rigModelN, HORSE_COATS, HORSE_TACK, horseModel, HORSE_G, horseGait, horseAnim
function rigModelN(root,MAX,olw){
 const nodes=[],P=[],N=[],C=[],K=[],col=new THREE.Color();root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh)nodes.push(o)});
 if(nodes.length>MAX)throw new Error('rigModelN: more than '+MAX+' groups');
 root.traverse(o=>{if(!o.isMesh)return;const k=nodes.indexOf(o.parent);if(k<0)throw new Error('rigModelN: a mesh hangs from a mesh');
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);
  const pa=g.attributes.position,na=g.attributes.normal;col.set(o.material.color||0xffffff);
  for(let i=0;i<pa.count;i++){P.push(pa.getX(i),pa.getY(i),pa.getZ(i));N.push(na.getX(i),na.getY(i),na.getZ(i));C.push(col.r,col.g,col.b);K.push(k)}
  g.dispose();o.geometry.dispose();[].concat(o.material).forEach(m=>m.dispose())});
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setAttribute('aPart',new THREE.Float32BufferAttribute(K,1));
 const U={value:Array.from({length:MAX},()=>new THREE.Matrix4())},pre='attribute float aPart;uniform mat4 uPart['+MAX+'];mat4 rigM(){return uPart[int(aPart+.5)];}\n';
 const NV='#include <beginnormal_vertex>',BV='#include <begin_vertex>';
 const mat=toon({vertexColors:true});mat.userData.noCut=1;
 mat.onBeforeCompile=s=>{s.uniforms.uPart=U;s.vertexShader=pre+s.vertexShader.replace(NV,NV+'\nobjectNormal=(rigM()*vec4(objectNormal,0.)).xyz;').replace(BV,BV+'\ntransformed=(rigM()*vec4(transformed,1.)).xyz;')};
 mat.customProgramCacheKey=()=>'rigN'+MAX;
 const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.userData.noCut=1;mesh.castShadow=true;
 const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
 dm.onBeforeCompile=s=>{s.uniforms.uPart=U;s.vertexShader=pre+s.vertexShader.replace(BV,BV+'\ntransformed=(rigM()*vec4(transformed,1.)).xyz;')};
 dm.customProgramCacheKey=()=>'rigNd'+MAX;mesh.customDepthMaterial=dm;
 if(olw){const om=toon({color:'#1b1622',side:THREE.BackSide});om.userData.noCut=1;
  om.onBeforeCompile=s=>{s.uniforms.uPart=U;s.vertexShader=pre+s.vertexShader.replace(NV,NV+'\nobjectNormal=(rigM()*vec4(objectNormal,0.)).xyz;').replace(BV,BV+'\ntransformed=(rigM()*vec4(transformed,1.)).xyz+normalize(objectNormal)*'+olw.toFixed(3)+';')};
  om.customProgramCacheKey=()=>'rigNo'+MAX+'_'+olw;const ol=new THREE.Mesh(geo,om);ol.frustumCulled=false;ol.userData.noCut=1;mesh.add(ol)}
 /* only the groups the rig uses (parents come first in nodes), not the merged-away meshes */
 const pose=()=>{for(let i=0;i<nodes.length;i++){const n=nodes[i];if(n.matrixAutoUpdate)n.updateMatrix();if(n.parent)n.matrixWorld.multiplyMatrices(n.parent.matrixWorld,n.matrix);else n.matrixWorld.copy(n.matrix);U.value[i].copy(n.matrixWorld)}};pose();
 return {mesh,pose};
}
/* a horse facing +z (its left is +x), standing on y=0. Bones: root, body, neck, head, tail, 4 upper legs, 4 lower legs (FL FR HL HR) */
var HORSE_COATS=[{c:'#7a4a2b',m:'#2a1e18',s:'#2a1e18'},{c:'#a0522d',m:'#7a3a1e',s:'#f2eee6'},{c:'#c9c6c0',m:'#8f8b86',s:'#c9c6c0'},
 {c:'#2b2629',m:'#1a1618',s:'#2b2629'},{c:'#d6aa5c',m:'#f2e6c8',s:'#f2e6c8'},{c:'#f2eee6',m:'#e0d8cc',s:'#f2eee6',p:'#6a4228'}];
var HORSE_TACK=['#c8322b','#2f6fe0','#f6d34a','#3aa655','#e0489a','#2fa39a'];
function horseModel(L,tackC){
 const root=new THREE.Group(),G=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
 const box=(w,h,d,c,x,y,z,p,rx)=>{const m=new THREE.Mesh(B(w,h,d),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);if(rx)m.rotation.x=rx;p.add(m);return m};
 const SAD='#5a3a24',DK='#1b1622',HOOF='#2a2422';
 const body=G(root,0,1.22,0);
 box(.56,.62,1.45,L.c,0,0,0,body);box(.52,.58,.36,L.c,0,.02,.78,body);box(.55,.6,.42,L.c,0,.05,-.72,body);box(.46,.12,1.1,L.c,0,-.33,0,body);
 if(L.p){box(.57,.3,.5,L.p,0,.1,-.45,body);box(.57,.25,.35,L.p,0,-.12,.35,body)}
 box(.64,.05,.66,tackC,0,.32,.04,body);box(.44,.12,.52,SAD,0,.39,.04,body);box(.38,.13,.08,SAD,0,.48,-.18,body);box(.2,.11,.08,SAD,0,.46,.27,body);
 for(const s of [1,-1]){box(.03,.46,.05,SAD,s*.32,.1,.06,body);box(.07,.05,.13,'#9a9aa2',s*.33,-.15,.06,body)}
 const neck=G(body,0,.2,.78);box(.3,.82,.36,L.c,0,.34,.2,neck,.55);box(.08,.8,.1,L.m,0,.4,.04,neck,.55);
 const head=G(neck,0,.68,.43);box(.27,.28,.56,L.c,0,-.15,.22,head,.65);box(.23,.21,.2,L.m===L.c?'#3a2a22':L.c,0,-.34,.46,head,.65);
 box(.02,.05,.05,DK,.14,-.04,.16,head);box(.02,.05,.05,DK,-.14,-.04,.16,head);box(.06,.15,.05,L.c,.08,.12,-.02,head,-.2);box(.06,.15,.05,L.c,-.08,.12,-.02,head,-.2);
 box(.08,.12,.12,L.m,0,.1,.02,head);box(.25,.05,.22,SAD,0,-.3,.36,head,.65);
 const tail=G(body,0,.2,-.92);box(.12,.12,.28,L.m,0,0,-.1,tail,-.5);box(.16,.72,.13,L.m,0,-.38,-.26,tail,-.18);
 const legs=[],lows=[];
 for(const [lx,lz,fr] of [[.17,.64,1],[-.17,.64,1],[.17,-.64,0],[-.17,-.64,0]]){
  const up=G(body,lx,-.22,lz);box(fr?.17:.2,.52,fr?.22:.28,L.c,0,-.24,fr?0:-.02,up);
  const lo=G(up,0,-.5,0);box(.1,.42,.12,L.s,0,-.2,0,lo);box(.13,.06,.14,L.s,0,-.4,.01,lo);box(.14,.07,.17,HOOF,0,-.46,.02,lo);
  legs.push(up);lows.push(lo)}
 const r=rigModelN(root,14,.026);
 return {root,body,neck,head,tail,legs,lows,mesh:r.mesh,pose:r.pose};
}
/* leg phase offsets FL FR HL HR, swing amplitude, knee fold, body bob, stride length (m) */
var HORSE_G=[{off:[.25,.75,0,.5],A:.3,K:.7,bob:.02,L:2.4},{off:[0,.5,.5,0],A:.42,K:1.0,bob:.055,L:3.4},{off:[0,.1,.55,.65],A:.62,K:1.15,bob:.1,L:6.5}];
function horseGait(v){return v<5.5?0:v<12.5?1:2}
function horseAnim(h,dt){
 const M=h.M,v=Math.abs(h.v),gi=horseGait(v),G=HORSE_G[gi];
 h.gb=h.gb==null?gi:h.gb+(gi-h.gb)*Math.min(1,dt*4);
 const mov=Math.min(1,v/1.2);h.ph=(h.ph+dt*Math.max(v,0)/G.L*(h.v<0?-1:1))%1;if(h.ph<0)h.ph+=1;
 const tp=Math.PI*2,ph=h.ph;
 for(let i=0;i<4;i++){let p=(ph+G.off[i])%1;let a,k;
  if(p<.6){a=-G.A+2*G.A*(p/.6);k=0}else{const q=(p-.6)/.4;a=G.A-2*G.A*(.5-.5*Math.cos(Math.PI*q));k=G.K*Math.sin(Math.PI*q)}
  M.legs[i].rotation.set(a*mov,0,0);M.lows[i].rotation.set(k*mov*(i<2?1:.8),0,0)}
 const gal=Math.max(0,h.gb-1),bob=gi===2?G.bob*Math.sin(tp*ph):G.bob*Math.sin(2*tp*ph);
 M.body.position.y=1.22+bob*mov;M.body.rotation.x=gi===2?.07*Math.sin(tp*ph+1)*mov:0;
 /* the head: nods with the stride, stretches out at the gallop, goes down to graze when standing */
 h.gz=(h.gz||0)+(((v<.2&&h.graze)?1:0)-(h.gz||0))*Math.min(1,dt*1.2);
 const nod=gi===2?.12*Math.sin(tp*ph-.5):.05*Math.sin(2*tp*ph);
 M.neck.rotation.x=(gal*.28+nod*mov)+h.gz*1.05+(v<.2?.04*Math.sin(t*.7+h.id):0);M.head.rotation.x=h.gz*.35-gal*.15;
 M.head.rotation.y=v<.2?.12*Math.sin(t*.37+h.id*2):0;
 /* the tail: lifts at speed, swishes at flies */
 h.fl=(h.fl||0)-dt;if(h.fl<-3-((h.id*7)%5))h.fl=.9;const sw=h.fl>0?Math.sin(h.fl*14)*.5:Math.sin(t*1.3+h.id)*.08;
 M.tail.rotation.set(.15+gal*.7+mov*.15,0,sw);
 M.pose();
}
//@@ 2510 boardGeo, BOARD_COLS
/* skateboards (kit geometry, deck along +x) */
function boardGeo(c){
 const W='#f2efe6',TR='#c9c9cf',GR='#2a2830';
 return kit([[B(.6,.03,.21),c,[0,.1,0]],[B(.6,.006,.2),GR,[0,.118,0]],[B(.15,.03,.2),c,[.36,.12,0],[0,0,.32]],[B(.15,.03,.2),c,[-.36,.12,0],[0,0,-.32]],
  [B(.05,.035,.17),TR,[.24,.068,0]],[B(.05,.035,.17),TR,[-.24,.068,0]],
  ...[[.24,.09],[.24,-.09],[-.24,.09],[-.24,-.09]].map(([x,z])=>[CY(.032,.032,.042,8),W,[x,.033,z],[Math.PI/2,0,0]])]);
}
var BOARD_COLS=['#e8372c','#2f7fd1','#f6d34a','#3aa655','#e0489a','#f2832c'];
