// Power poles, lamps, water tanks, small stores, billboards, pots, umbrellas and bunting: the models, where they stand, and which are drawn.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0120 buildMapDress
/* street dressing, after the streetscape: flowering shrubs against house and hotel walls along the lanes, potted plants by
   shop doors on the footpaths, fiesta bunting strung between the walls across narrow lanes, frangipani trees in the open
   yards by hotels and houses. All instanced with kitMat through place(), so the 64 m prop culling keeps them cheap; nothing
   goes on a road or a footpath, and nothing solid goes where it would close a walkable gap. */
function buildMapDress(D){
 const T0=performance.now();let rs=271;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 const rc=ISL.mapfix&&ISL.mapfix.rc,clrAt=(x,z)=>rc?rc(x,-z):[ISL.roadClr(x,-z),99],G=(x,z)=>Math.max(islandH(x,z),.2);
 const BG=new Map(),C=32,LB=[];
 D.buildings.forEach(b=>{const p=b.p;if(p.length<6)return;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
  const e=[b,x0,y0,x1,y1];LB.push(e);for(let a=Math.floor(x0/C);a<=Math.floor(x1/C);a++)for(let c=Math.floor(y0/C);c<=Math.floor(y1/C);c++){const k=a*100000+c;(BG.get(k)||BG.set(k,[]).get(k)).push(e)}});
 const inP=(q,x,y)=>{let c=false;const n=q.length/2;for(let i=0,j=n-1;i<n;j=i++){const xi=q[2*i],yi=q[2*i+1],xj=q[2*j],yj=q[2*j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const inB=(x,z)=>{const y=-z;for(const e of BG.get(Math.floor(x/C)*100000+Math.floor(y/C))||[])if(x>=e[1]&&x<=e[3]&&y>=e[2]&&y<=e[4]&&inP(e[0].p,x,y))return e[0];return null};
 const wall=(x,z,nx,nz,a,b)=>{for(let d=a;d<=b;d+=.25){const w=inB(x+nx*d,z+nz*d);if(w)return[d,w]}return null};
 const free=(x,z,r)=>!pushOutB(x,z,r)&&islandElev(x,z)>.3;
 const off=(x,z,r)=>{const c=clrAt(x,z);return c[0]>=r&&c[1]>=r};
 /* models */
 const OCT=r=>new THREE.OctahedronGeometry(r,0);
 const shrub=(leaf,leaf2,fl)=>kit([[ICO(.55),leaf,[0,.36,0],[0,0,0],[1,.72,1]],[ICO(.42),leaf2,[.38,.3,.12],[0,.6,0],[1,.8,1]],
  [OCT(.13),fl,[.12,.72,.18]],[OCT(.12),fl,[-.3,.6,-.1]],[OCT(.12),fl,[.5,.55,-.12]],[OCT(.11),fl,[-.05,.5,.48]]]);
 const SH=[shrub('#3f8f3a','#4f9e44','#d6338a'),shrub('#2f7a33','#3b8a3c','#e23b2e'),shrub('#4c9a3c','#5aa846','#f2c230')];
 const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-.21,0,0,.21,0,0,0,-.48,0],3));tri.computeVertexNormals();
 const FC=['#e8372c','#f6d34a','#2f7fd1','#f4f1ea','#3aa655','#e0662e'];
 const bunting=S=>{const parts=[],sag=.3+.035*S,y=t=>-sag*4*t*(1-t),n=Math.max(4,Math.round(S/.55));
  for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,x0=-S/2+S*t0,x1=-S/2+S*t1,y0=y(t0),y1=y(t1),L=Math.hypot(x1-x0,y1-y0);
   parts.push([new THREE.PlaneGeometry(L,.035),'#2a2730',[(x0+x1)/2,(y0+y1)/2,0],[0,0,Math.atan2(y1-y0,x1-x0)]]);
   if(k>0&&k<n)parts.push([tri,FC[k%FC.length],[x0,y0,0],[0,0,0]])}
  return kit(parts)};
 const BS=[4,6.5,9,12],BU=BS.map(bunting);
 const plum=(fl)=>{const P=[[CY(.09,.14,1.7,5),'#7a5a44',[0,.85,0]]];
  for(let k=0;k<3;k++){const a=k*2.1+.4,ca=Math.cos(a),sa=Math.sin(a);P.push([CY(.05,.07,1.2,4),'#7a5a44',[ca*.35,2.05,sa*.35],[sa*.55,0,-ca*.55]]);
   P.push([ICO(.55),k%2?'#3f8f3a':'#4a9a40',[ca*.75,2.75,sa*.75],[0,a,0],[1,.55,1]]);P.push([OCT(.13),fl,[ca*.7,3.02,sa*.7]],[OCT(.12),'#f6d34a',[ca*.95,2.95,sa*.55]])}
  P.push([ICO(.5),'#3b8a3c',[0,3.05,0],[0,0,0],[1,.55,1]],[OCT(.13),fl,[.1,3.3,.05]]);return kit(P)};
 const PL=[plum('#f7f3ea'),plum('#f29ac0')];
 const L={sh:SH.map(()=>[]),pot:[],bun:BS.map(()=>[]),plu:PL.map(()=>[])},CAP={sh:1300,pot:500,bun:420,plu:260},N={sh:0,pot:0,bun:0,plu:0};
 const LANE={residential:2.5,living_street:2,service:1.75,unclassified:2.5,pedestrian:2,footway:.9,path:.8,steps:.9},NARROW={living_street:1,service:1,pedestrian:1,footway:1,path:1,steps:1,residential:1};
 const walk=(r,step,fn)=>{const p=r.p;let carry=step*R(),n=0;for(let i=0;i<p.length/2-1;i++){const x1=p[2*i],z1=-p[2*i+1],x2=p[2*i+2],z2=-p[2*i+3],dx=x2-x1,dz=z2-z1,Ls=Math.hypot(dx,dz);if(!Ls)continue;
  let s=carry;while(s<Ls){fn(x1+dx*s/Ls,z1+dz*s/Ls,dx/Ls,dz/Ls,n++);s+=step}carry=s-Ls}};
 const near=(list,x,z,d)=>list.some(a=>Math.abs(a[0]-x)<d&&Math.abs(a[2]-z)<d&&Math.hypot(a[0]-x,a[2]-z)<d);
 const PG=new Map(),pk=(x,z)=>Math.floor(x/8)*100000+Math.floor(z/8),taken=(x,z,d)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of PG.get(pk(x,z)+a*100000+b)||[])if(Math.hypot(q[0]-x,q[1]-z)<d)return true;return false},take=(x,z)=>{const k=pk(x,z);(PG.get(k)||PG.set(k,[]).get(k)).push([x,z])};
 for(const r of D.roads){const hw=LANE[r.c];if(hw==null||r.p[1]<-3600||r.p[1]>2600)continue;const foot=r.c==='footway'||r.c==='path'||r.c==='pedestrian'||r.c==='steps';
  if(Math.hypot(r.p[0]+470,r.p[1]+1200)<380&&r.c==='pedestrian')continue;
  /* shrubs and pots against the walls */
  walk(r,4,(x,z,dx,dz)=>{for(const s of [1,-1]){const nx=-dz*s,nz=dx*s,w=wall(x,z,nx,nz,hw+.2,hw+5.5);if(!w||w[0]-hw<1.4)continue;const b=w[1],d=w[0]-.55,px=x+nx*d,pz=z+nz*d;
   if(!free(px,pz,.42)||!off(px,pz,.5)||taken(px,pz,2.2))continue;
   const shop=b.k==='shop'||b.k==='food'||b.k==='commercial';
   if(shop){if(foot&&N.pot<CAP.pot&&R()<.45){L.pot.push([px,G(px,pz),pz,R()*6.3,.85+R()*.25]);N.pot++;take(px,pz)}}
   else if(N.sh<CAP.sh&&R()<(b.k==='house'||b.k==='hotel'?.8:.55)){const k=Math.floor(R()*SH.length);L.sh[k].push([px,G(px,pz)-.05,pz,R()*6.3,1+R()*.5]);N.sh++;take(px,pz)}}});
  /* bunting across lanes lined with walls on both sides */
  if(NARROW[r.c])walk(r,15,(x,z,dx,dz)=>{if(N.bun>=CAP.bun||R()>.75)return;const nx=-dz,nz=dx,a=wall(x,z,nx,nz,hw+.1,6.5),b=wall(x,z,-nx,-nz,hw+.1,6.5);if(!a||!b)return;
   const S=a[0]+b[0],h=Math.min(a[1].h,b[1].h);if(S<3.2||S>13.5||h<4.6)return;let k=0;for(let i=1;i<BS.length;i++)if(Math.abs(S/BS[i]-1)<Math.abs(S/BS[k]-1))k=i;
   const cx=x+nx*(a[0]-b[0])/2,cz=z+nz*(a[0]-b[0])/2,y=Math.min(G(cx,cz)+4.4,G(cx,cz)+h-.35);if(near(L.bun[k],cx,cz,6))return;
   L.bun[k].push([cx,y,cz,Math.atan2(-nz,nx),S/BS[k]]);N.bun++});
 }
 /* frangipani in the open ground by hotels and houses: at least 2.6 m from every wall, clear of roads and paths */
 for(const e of LB){const b=e[0];if(N.plu>=CAP.plu)break;if(!(b.k==='hotel'||b.k==='house'||b.k==='civic')||e[4]<-3600||R()>.3)continue;
  const cx=(e[1]+e[3])/2,cz=-(e[2]+e[4])/2,rad=Math.max(e[3]-e[1],e[4]-e[2])/2;
  for(let t=0;t<4;t++){const a=R()*6.283,dd=rad+2.8+R()*2.5,px=cx+Math.cos(a)*dd,pz=cz+Math.sin(a)*dd;
   if(!free(px,pz,2.6)||!off(px,pz,1.8)||islandElev(px,pz)<.5||taken(px,pz,6))continue;
   L.plu[N.plu%2].push([px,G(px,pz),pz,R()*6.3,.85+R()*.35]);addCirc(px,pz,.18);take(px,pz);N.plu++;break}}
 const ims=[];let tris=0;const put=(g,list,sh)=>{if(!list.length)return;const im=place(g,list,sh);if(im){im.userData.dress=1;ims.push(im);tris+=g.attributes.position.count/3*list.length}};
 SH.forEach((g,i)=>put(g,L.sh[i],false));put(M.pot,L.pot,false);BU.forEach((g,i)=>put(g,L.bun[i],false));PL.forEach((g,i)=>put(g,L.plu[i],true));
 const spots=L.bun.flat().map(b=>[b[0],b[2],L.sh.flat().filter(q=>Math.hypot(q[0]-b[0],q[2]-b[2])<25).length+L.plu.flat().filter(q=>Math.hypot(q[0]-b[0],q[2]-b[2])<30).length*2]).sort((a,b)=>b[2]-a[2]).slice(0,8).map(q=>q.map(Math.round));
 const trees=L.plu.flat().slice(0,40).filter((_,i)=>i%10===0).map(q=>[Math.round(q[0]),Math.round(q[2])]);
 return{spots,trees,shrubs:N.sh,pots:N.pot,bunting:N.bun,frangipani:N.plu,meshes:ims.length,tris:Math.round(tris),ms:Math.round(performance.now()-T0)};
}
//@@ 0170 place, PROPCULL, propReg, PROPCULL.init, PROPCULL.refresh, DARK, GLASS, WHITE, M, M.pole, M.poleT
function place(geo,list,shadow=true){      // list of [x,y,z,yaw,scale]
 if(!list.length)return null;
 const im=new THREE.InstancedMesh(geo,kitMat,list.length);
 list.forEach((a,i)=>{_o.position.set(a[0],a[1],a[2]);_o.rotation.set(0,a[3]||0,0);_o.scale.setScalar(a[4]||1);_o.updateMatrix();im.setMatrixAt(i,_o.matrix)});instBounds(im,list);
 im.castShadow=shadow;im.receiveShadow=true;scene.add(im);propReg(im);return im;
}
// ---------- prop culling: static instanced props (place / place2) hold only the instances that can show ----------
// Each mesh keeps its full instance list (e.src); on a refill (camera moved 4 m, turned ~7°, or zoomed) the instances in the
// 64 m cells inside the view frustum (widened for the move, the turn and sun shadows) are copied in, nearest-to-the-sun-
// target first (inside the sun's shadow box). Things too small to cover a pixel at their distance are left out (range = 250 x their radius). Only the
// instances inside the sun's shadow box cast shadows: count is cut to those for the shadow pass and restored for the
// colour pass (onBeforeRender), then cut again after it. Boats that are moved by index (life.boats / life.sails) are skipped.
const PROPCULL={L:[],E:[],CL:[],on:true,cell:64,ready:false,lx:1e9,lz:1e9,ly:1e9,lzm:0,_ld:new THREE.Vector3(0,9,0),stats:{meshes:0,cells:0,drawn:0,shadow:0,ms:0},
 _f:new THREE.Frustum(),_m:new THREE.Matrix4(),_b:new THREE.Box3(),_d:new THREE.Vector3()};
function propReg(im){PROPCULL.L.push(im);PROPCULL.ready=false}
PROPCULL.init=function(){const S=this,C=S.cell,ex=new Set();
 if(typeof life!=='undefined'&&life){for(const b of life.boats||[])ex.add(b.im);for(const b of life.sails||[])ex.add(b.im)}
 const E=[];
 for(const im of S.L){if(!im||ex.has(im)||!im.parent||im.instanceMatrix.usage===THREE.DynamicDrawUsage&&!im.userData.pc)continue;
  let e=im.userData.pc;
  if(!e){const n=im.count,geo=im.geometry,pa=geo.attributes.position;let r=0;for(let i=0;i<pa.count;i++)r=Math.max(r,Math.hypot(pa.getX(i),pa.getY(i),pa.getZ(i)));
   let sm=0;const src=im.instanceMatrix.array.slice(0,n*16);for(let i=0;i<n;i++)sm=Math.max(sm,Math.hypot(src[i*16],src[i*16+1],src[i*16+2]),Math.hypot(src[i*16+4],src[i*16+5],src[i*16+6]));
   e=im.userData.pc={im,src,n:0,ns:0,cap:n,r:r*(sm||1),rng:0,sh:im.castShadow};
   im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;
   im.onBeforeRender=function(){this.count=this.userData.pc.n};im.onAfterRender=function(){const e=this.userData.pc;this.count=e.sh?e.ns:e.n}}
  e.rng=Math.max(60,e.r*250);e.k=E.push(e)-1}
 const cells=new Map();
 for(const e of E){const src=e.src;for(let i=0;i<e.cap;i++){const x=src[i*16+12],y=src[i*16+13],z=src[i*16+14],a=Math.floor(x/C),b=Math.floor(z/C),ck=a*100000+b;
  let c=cells.get(ck);if(!c){c={a,b,y0:1e9,y1:-1e9,r:0,L:[]};cells.set(ck,c)}c.L.push(e.k,i);if(y<c.y0)c.y0=y;if(y>c.y1)c.y1=y;if(e.r>c.r)c.r=e.r}}
 S.E=E;S.CL=[...cells.values()];S.ready=true;S.stats.meshes=E.length;S.stats.cells=S.CL.length};
PROPCULL.refresh=function(c,force){const S=this;if(!S.on||!S.L.length)return;if(!S.ready){S.init();force=true}
 const p=c.position,d=c.getWorldDirection(S._d),zm=c.isOrthographicCamera?(c.right-c.left)/c.zoom:c.fov*c.aspect;
 const tg0=sun.target.position;
 if(!force&&Math.abs(p.x-S.lx)<4&&Math.abs(p.z-S.lz)<4&&Math.abs(p.y-S.ly)<4&&d.dot(S._ld)>.993&&zm===S.lzm&&Math.abs(tg0.x-S.ltx)<4&&Math.abs(tg0.z-S.ltz)<4&&sun.castShadow===S.lsc)return;
 const t0=performance.now();S.lx=p.x;S.lz=p.z;S.ly=p.y;S.lzm=zm;S._ld.copy(d);S.ltx=tg0.x;S.ltz=tg0.z;S.lsc=sun.castShadow;
 c.updateMatrixWorld();S._m.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);S._f.setFromProjectionMatrix(S._m);
 const C=S.cell,E=S.E,ff=scene.fog&&scene.fog.far<1e4?scene.fog.far+30:1500,F=S._f,B=S._b,tg=sun.target.position,sx=tg.x,sz=tg.z,sr=sun.castShadow?(sun.shadow.camera.right-sun.shadow.camera.left)*.62+10:-1,ortho=!!c.isOrthographicCamera;
 for(const e of E){e.n=0;e.ns=0}
 // two passes over the visible cells: those whose instances fall in the shadow box first, so the shadow casters lead each list
 const vis=[];
 for(const cl of S.CL){const cx=(cl.a+.5)*C,cz=(cl.b+.5)*C,dist=ortho?0:Math.max(0,Math.hypot(cx-p.x,cz-p.z)-C*.71);if(dist-cl.r>ff)continue;
  const m=8+cl.r+(ortho?0:dist*.13);B.min.set(cl.a*C-m,cl.y0-m,cl.b*C-m);B.max.set((cl.a+1)*C+m,cl.y1+m+cl.r,(cl.b+1)*C+m);if(!F.intersectsBox(B))continue;
  vis.push(cl,dist)}
 for(let pass=0;pass<2;pass++)for(let v=0;v<vis.length;v+=2){const cl=vis[v],dist=vis[v+1],L=cl.L;
  for(let q=0;q<L.length;q+=2){const e=E[L[q]];if(dist>e.rng)continue;const i=L[q+1],o=i*16,src=e.src,near=Math.abs(src[o+12]-sx)<sr&&Math.abs(src[o+14]-sz)<sr;
   if(near!==(pass===0))continue;const A=e.im.instanceMatrix.array,w=e.n*16;for(let k=0;k<16;k++)A[w+k]=src[o+k];e.n++;if(near)e.ns++}}
 let dr=0,sh=0;
 for(const e of E){const im=e.im;im.visible=e.n>0;im.count=e.sh?e.ns:e.n;dr+=e.n;sh+=e.ns;if(e.n){im.instanceMatrix.updateRange.offset=0;im.instanceMatrix.updateRange.count=e.n*16;im.instanceMatrix.needsUpdate=true}}
 Object.assign(S.stats,{drawn:dr,shadow:sh,ms:performance.now()-t0})};
const DARK='#2a2730',GLASS='#9fd3e8',WHITE='#f4f1ea';
const M={};
// concrete power pole with a crossarm and insulators
M.pole=kit([[CY(.13,.2,9),'#b8b2aa',[0,4.5,0]],[B(.16,.16,2.4),'#5d4d3f',[0,8.4,0]],...[-1,0,1].map(z=>[CY(.07,.07,.25),WHITE,[0,8.6,z]])]);
M.poleT=kit([[CY(.13,.2,9),'#b8b2aa',[0,4.5,0]],[B(.16,.16,2.4),'#5d4d3f',[0,8.4,0]],[CY(.38,.38,1.1,8),'#8e959c',[.45,7,0]],...[-1,0,1].map(z=>[CY(.07,.07,.25),WHITE,[0,8.6,z]])]);
//@@ 0190 tank, M.tanks, M.ac, M.hut, M.lamp, store, M.stores, board, M.boards, M.pot, umb, M.umbs
// rooftop water tanks (blue plastic, black, steel on a stand), air-con units, stair huts
const tank=(c,stand)=>kit(stand?[[B(1.6,1.2,1.6),'#6b6e75',[0,.6,0]],[CY(.75,.75,1.5,10),c,[0,1.95,0]],[CY(.4,.4,.2,10),c,[0,2.8,0]]]:[[CY(.8,.8,1.6,10),c,[0,.8,0]],[CY(.45,.45,.25,10),c,[0,1.72,0]]]);
M.tanks=[tank('#2f6fc4',false),tank('#26252b',false),tank('#c9ced4',true)];
M.ac=kit([[B(1,.7,.6),'#e9e6df',[0,.35,0]],[CY(.24,.24,.04,10),'#4a4d55',[0,.35,.31],[Math.PI/2,0,0]]]);
M.hut=kit([[B(3,2.6,3),'#d8d2c6',[0,1.3,0]],[B(3.3,.15,3.3),'#8b9299',[0,2.65,0]],[B(.05,1.9,1),'#5d4d3f',[1.51,.95,0]]]);
// beach-path lamp post
M.lamp=kit([[CY(.07,.1,6),'#4a4d55',[0,3,0]],[B(1.1,.08,.08),'#4a4d55',[.5,5.95,0]],[B(.5,.14,.26),'#fff1b8',[.95,5.88,0]]]);
// sari-sari store: a small shop with a tin roof, awning and sign
const store=(wall,sign)=>kit([[B(3,2.6,2.6),wall,[0,1.3,0]],[B(3.5,.1,3.2),'#9aa3ab',[0,2.75,0],[.08,0,0]],[B(.1,.6,2.6),sign,[1.56,2.35,0]],[B(1,.06,2.6),'#c8322b',[1.95,2,0],[0,0,-.3]],[B(.5,.9,2.2),'#c4a473',[1.75,.45,0]],[B(.04,.9,1.9),'#30303a',[1.51,1.3,0]]]);
M.stores=[store('#f2d6a2','#f6d34a'),store('#cfe6d8','#2f7fd1'),store('#f3c1c6','#e8372c'),store('#e9e4da','#3aa655')];
// roadside billboard
const board=c=>kit([[CY(.12,.12,6),'#6b6e75',[0,3,-1.4]],[CY(.12,.12,6),'#6b6e75',[0,3,1.4]],[B(.2,2.2,4.4),WHITE,[0,5.6,0]],[B(.22,1.8,4),c,[0,5.6,0]]]);
M.boards=['#e8372c','#2f7fd1','#f2a51c','#3aa655'].map(board);
// potted plant on the paved promenades
M.pot=kit([[CY(.32,.22,.55,8),'#b5653b',[0,.28,0]],[CY(.05,.07,1,5),'#7f8a4a',[0,1,0]],[B(.9,.04,.26),'#6aae40',[.3,1.45,0],[0,0,.5]],[B(.9,.04,.26),'#7cc04a',[-.3,1.45,0],[0,0,-.5]],[B(.26,.04,.9),'#5fa548',[0,1.45,.3],[-.5,0,0]]])
// beach umbrella and two sun loungers
const umb=c=>kit([[CY(.04,.04,2.4),WHITE,[0,1.2,0]],[new THREE.ConeGeometry(1.5,.6,8),c,[0,2.45,0]],[B(1.9,.25,.7),WHITE,[.2,.2,-.9]],[B(1.9,.25,.7),WHITE,[.2,.2,.9]]]);
M.umbs=['#e8372c','#2f7fd1','#f6d34a','#ffffff'].map(umb);
//@@ 0210 life, buildDetails, routeAt, stepLife
const life={traffic:[],boats:[],sails:[],kites:[]};
function buildDetails(D,H){
 const rr=new Array(64);let rs=11;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 ISL.shops=[];const L={pole:[],poleT:[],palms:PALM.T.map(()=>[]),trees:[[],[]],lamp:[],stores:[[],[],[],[]],boards:[[],[],[],[]],pot:[],umbs:[[],[],[],[]]};
 const circ=ISL.circ=new Map(),addC=(x,z,r)=>{const m=r+3;for(let i=Math.floor((x-m)/32);i<=Math.floor((x+m)/32);i++)for(let j=Math.floor((z-m)/32);j<=Math.floor((z+m)/32);j++){const k=i*100000+j;(circ.get(k)||circ.set(k,[]).get(k)).push([x,z,r])}};
 const free=(x,z,r)=>!pushOutB(x,z,r)&&islandElev(x,z)>0.3;
 const onIsland=y=>y>-3600;
 const G=(x,z)=>Math.max(islandH(x,z),0.2);
 const ROADHW={primary:4,secondary:3.75,tertiary:3.25,unclassified:2.5,residential:2.5,service:1.75,pedestrian:2,footway:.9,path:.8,track:1.5};
 // walk each road at a fixed spacing, calling fn(x,z,dirx,dirz,halfwidth,index)
 function walk(r,step,fn,start){
  const p=r.p,hw=ROADHW[r.c]||1.5;let carry=start==null?step*R():start,n=0;
  for(let i=0;i<p.length/2-1;i++){const x1=p[2*i],z1=-p[2*i+1],x2=p[2*i+2],z2=-p[2*i+3],dx=x2-x1,dz=z2-z1,Ls=Math.hypot(dx,dz);if(!Ls)continue;
   let s=carry;while(s<Ls){fn(x1+dx*s/Ls,z1+dz*s/Ls,dx/Ls,dz/Ls,hw,n++);s+=step}carry=s-Ls}
 }
 const wires=[],sag=(a,b,y)=>{const n=6;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,s0=Math.sin(t0*Math.PI)*.9,s1=Math.sin(t1*Math.PI)*.9;
  wires.push(a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0+y-s0,a[2]+(b[2]-a[2])*t0,a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1+y-s1,a[2]+(b[2]-a[2])*t1)}};
 for(const r of D.roads){
  if(!onIsland(r.p[1]))continue;
  const c=r.c,big=c==='primary'||c==='secondary'||c==='tertiary';
  if(big){
   // power poles along the right-hand side, cables slung between them
   let last=null;
   walk(r,34,(x,z,dx,dz,hw,i)=>{const ox=-dz*(hw+1),oz=dx*(hw+1),px=x+ox,pz=z+oz;
    if(!free(px,pz,.4)){last=null;return}
    const y=G(px,pz),yaw=Math.atan2(-dz,dx);{const LL=i%5===2?L.poleT:L.pole;LL.push([px,y,pz,yaw+Math.PI/2]);if(typeof POLES!=='undefined')POLES.add(i%5===2?1:0,LL.length-1,px,y,pz,dx,dz)}addC(px,pz,.3);
    const here=[px,y,pz,dx,dz];
    if(last&&Math.hypot(px-last[0],pz-last[2])<48){if(typeof POLES!=='undefined')POLES.w0=wires.length;for(const k of [-1,0,1])sag([last[0]-last[4]*k*1.05,last[1],last[2]+last[3]*k*1.05],[px-dz*k*1.05,y,pz+dx*k*1.05],8.55);
     for(const k of [.3,-.3])sag([last[0]-last[4]*k,last[1],last[2]+last[3]*k],[px-dz*k,y,pz+dx*k],6.6);if(typeof POLES!=='undefined')POLES.span(wires.length);}
    last=here},5);
   // billboards
   walk(r,230,(x,z,dx,dz,hw)=>{const s=R()<.5?1:-1,px=x-dz*(hw+3.5)*s,pz=z+dx*(hw+3.5)*s;if(free(px,pz,2.4)){L.boards[Math.floor(R()*4)].push([px,G(px,pz),pz,Math.atan2(-dz,dx)+Math.PI/2*s]);{const by=Math.atan2(-dz,dx)+Math.PI/2*s,bs=Math.sin(by)*1.4,bc=Math.cos(by)*1.4;addC(px-bs,pz-bc,.2);addC(px+bs,pz+bc,.2)}}});
   // shade trees on the verges
   walk(r,26,(x,z,dx,dz,hw)=>{if(R()>.35)return;const s=R()<.5?1:-1,px=x-dz*(hw+3)*s,pz=z+dx*(hw+3)*s;if(free(px,pz,2)){L.trees[Math.floor(R()*2)].push([px,G(px,pz),pz,R()*6.3,.8+R()*.4]);addC(px,pz,.35)}});
  }
  if(c==='residential'||c==='unclassified'||c==='service'){
   walk(r,55,(x,z,dx,dz,hw)=>{if(R()>.4)return;const s=R()<.5?1:-1,px=x-dz*(hw+2.2)*s,pz=z+dx*(hw+2.2)*s;
    if(free(px,pz,2.4)){const sk=Math.floor(R()*4);L.stores[sk].push([px,G(px,pz),pz,Math.atan2(-dz,dx)-Math.PI/2*s]);
     // the shop collides like a building
     const yaw=Math.atan2(-dz,dx)-Math.PI/2*s,c0=Math.cos(yaw),s0=Math.sin(yaw),pts=[[1.6,1.4],[-1.6,1.4],[-1.6,-1.4],[1.6,-1.4]].map(([a,b])=>[px+a*c0+b*s0,pz-a*s0+b*c0]);
     const poly=pts.flat();ISL.bl.push({p:poly,x0:Math.min(...pts.map(q=>q[0])),x1:Math.max(...pts.map(q=>q[0])),z0:Math.min(...pts.map(q=>q[1])),z1:Math.max(...pts.map(q=>q[1]))});
     const id=ISL.bl.length-1,k=Math.floor(px/32)*100000+Math.floor(pz/32);(ISL.grid.get(k)||ISL.grid.set(k,[]).get(k)).push(id);ISL.shops.push({i:sk,j:L.stores[sk].length-1,x:px,z:pz,yaw,bl:id,down:0})}});   /* 2.20: each shop knows its instance and its collision box, so it can be smashed (SARI) */
   walk(r,30,(x,z,dx,dz,hw)=>{if(R()>.3)return;const s=R()<.5?1:-1,px=x-dz*(hw+2.5)*s,pz=z+dx*(hw+2.5)*s;if(free(px,pz,1.6)){L.trees[Math.floor(R()*2)].push([px,G(px,pz),pz,R()*6.3,.7+R()*.4]);addC(px,pz,.35)}});
  }
  if(c==='pedestrian'&&Math.hypot(r.p[0]+470,r.p[1]+1200)>=380)walk(r,7,(x,z,dx,dz,hw)=>{for(const s of [1,-1]){const px=x-dz*(hw+.5)*s,pz=z+dx*(hw+.5)*s;if(free(px,pz,.4))L.pot.push([px,G(px,pz),pz,R()*6])}});
  if((c==='footway'||c==='path')&&r.p[0]<-300){
   // the White Beach path: tall lamps and leaning palms
   walk(r,24,(x,z,dx,dz,hw)=>{const e=islandElev(x,z);if(e<.2||e>7)return;const px=x-dz*(hw+.4),pz=z+dx*(hw+.4);if(free(px,pz,.3)){L.lamp.push([px,G(px,pz),pz,Math.atan2(-dz,dx)+Math.PI/2]);addC(px,pz,.12)}});
  }
 }
 // palms and trees through the woods, palms thick along the beaches
 const inPoly=(p,x,y)=>{let c=false;for(let i=0,j=p.length/2-1;i<p.length/2;j=i++){const xi=p[2*i],yi=p[2*i+1],xj=p[2*j],yj=p[2*j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 for(const a of D.areas){
  const k=a.k;if(!['wood','scrub','beach','grass','resid'].includes(k))continue;
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,ar=0;const p=a.p,n=p.length/2;
  for(let i=0,j=n-1;i<n;j=i++){x0=Math.min(x0,p[2*i]);x1=Math.max(x1,p[2*i]);y0=Math.min(y0,p[2*i+1]);y1=Math.max(y1,p[2*i+1]);ar+=(p[2*j]-p[2*i])*(p[2*j+1]+p[2*i+1])/2}
  if(y1<-3600)continue;
  const per=k==='beach'?140:k==='wood'?220:k==='scrub'?400:900,want=Math.min(k==='beach'?900:700,Math.abs(ar)/per);let got=0;
  for(let t=0;t<want*4&&got<want;t++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0);if(!inPoly(p,x,y))continue;const z=-y;
   const e=islandElev(x,z);if(e<(k==='beach'?.4:.5)||!free(x,z,1.2)||onRd(x,z))continue;
   if(k==='beach'&&R()<.3){L.umbs[Math.floor(R()*4)].push([x,G(x,z),z,R()*6.3]);got++;continue}
   if(k==='beach'||R()<.55){L.palms[PALM.pick(k==='beach'?PALM.mix.sand:PALM.mix.wood,R())].push([x,G(x,z),z,k==='beach'?PALM.yaw(x,z,R()):R()*6.3,.8+R()*.45]);addC(x,z,.3)}
   else{L.trees[Math.floor(R()*2)].push([x,G(x,z),z,R()*6.3,.7+R()*.6]);addC(x,z,.35)}
   got++}
 }
 const grad=(x,z)=>[islandElev(x+4,z)-islandElev(x-4,z),islandElev(x,z+4)-islandElev(x,z-4)];
 function onRd(x,z){let RG=onRd.G;if(!RG){RG=onRd.G=new Map();for(const r of D.roads){const hw=(ROADHW[r.c]||1.5)+(r.c==='primary'||r.c==='secondary'||r.c==='tertiary'?2.3:1.2);for(let i=0;i<r.p.length/2-1;i++){const s=[r.p[2*i],-r.p[2*i+1],r.p[2*i+2],-r.p[2*i+3],hw];for(let a=Math.floor((Math.min(s[0],s[2])-hw)/32);a<=Math.floor((Math.max(s[0],s[2])+hw)/32);a++)for(let b=Math.floor((Math.min(s[1],s[3])-hw)/32);b<=Math.floor((Math.max(s[1],s[3])+hw)/32);b++){const k=a*100000+b;(RG.get(k)||RG.set(k,[]).get(k)).push(s)}}}}
  for(const [ax,az,bx,bz,hw] of RG.get(Math.floor(x/32)*100000+Math.floor(z/32))||[]){const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/l2;t=t<0?0:t>1?1:t;if(Math.hypot(ax+ex*t-x,az+ez*t-z)<hw)return true}return false}
 // a row of leaning coconut palms along the top of the beaches, like the White Beach path
 for(const [x,y] of coastPoints(D,7)){if(y<-3400)continue;const wb=x<-350&&y>-2500&&y<-150;if(R()>(wb?.75:.12))continue;
  const z=-y,g=grad(x,z),gl=Math.hypot(g[0],g[1]);if(gl<1e-3)continue;const o=8+R()*22,px=x+g[0]/gl*o,pz=z+g[1]/gl*o;
  if(free(px,pz,1)&&!onRd(px,pz)){L.palms[PALM.pick(PALM.mix.row,R())].push([px,G(px,pz),pz,Math.atan2(g[1],-g[0])+(R()-.5)*1.2,.85+R()*.4]);addC(px,pz,.3)}}
 // the White Beach grove (from a photo of Station 2): not one row but a wood of tall, straight, pale-trunked coconut palms
 // several deep, young bushy palms under them and wispy agoho pines, on both sides of the beach path (9 m up from the water,
 // kept clear), from 3 m above the waterline back to the shopfronts. Trunks keep 2.4 m apart.
 {const SP=new Map(),key=(x,z)=>Math.floor(x/4)*100000+Math.floor(z/4),near=(x,z,r)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of SP.get(key(x,z)+a*100000+b)||[])if(Math.hypot(q[0]-x,q[1]-z)<r)return true;return false},
   mark=(x,z)=>{const k=key(x,z);(SP.get(k)||SP.set(k,[]).get(k)).push([x,z])};
  for(const l of L.palms)for(const a of l)if(a[0]<-300&&a[2]>100&&a[2]<2600)mark(a[0],a[2]);
  let n=0;for(const [x,y] of coastPoints(D,2.6)){if(!(x<-350&&y>-2500&&y<-150))continue;const z=-y,g=grad(x,z),gl=Math.hypot(g[0],g[1]);if(gl<1e-3||g[0]<=0)continue;const nx=g[0]/gl,nz=g[1]/gl,tx=-nz,tz=nx;
   for(let k=0;k<3;k++){if(R()>.5)continue;const band=R(),o=band<.45?3+R()*3.4:12+R()*18,j=(R()-.5)*2.4,px=x+nx*o+tx*j,pz=z+nz*o+tz*j;
    if(near(px,pz,2.4)||!free(px,pz,1.4)||onRd(px,pz)||(ISL.wbSand&&!ISL.wbSand(px,pz)))continue;
    const r=R();let t,sc,yw;if(r<.2){t=8;sc=.75+R()*.4;yw=R()*6.3}else if(r<.42){t=3;sc=.8+R()*.4;yw=R()*6.3}else{t=R()<.55?1:12;sc=1+R()*.35;yw=Math.atan2(g[1],-g[0])+(R()-.5)*1.6}
    TREES.push([t,px,G(px,pz),pz,sc,yw]);mark(px,pz);addC(px,pz,t===3?.4:.3);n++}}
  ISL.grove=n}
 // add everything to the scene
 {const a=place(M.pole,L.pole),b=place(M.poleT,L.poleT);if(typeof POLES!=='undefined'){POLES.im=[a,b];POLES.geo=[M.pole,M.poleT]}}
 L.palms.forEach((l,i)=>l.forEach(a=>TREES.push([PALM.T[i],a[0],a[1],a[2],a[4]||1,a[3]])));L.trees.forEach((l,i)=>l.forEach(a=>TREES.push([4+i,a[0],a[1],a[2],a[4]||1])));
 {const T=ISL.roofs;M.tanks.forEach((g,i)=>place(g,T.tanks[i]));place(M.ac,T.acs);place(M.hut,T.huts);ISL.counts&&0}
 ISL.L=L;place(M.lamp,L.lamp);ISL.storeIm=M.stores.map((g,i)=>place(g,L.stores[i]));M.boards.forEach((g,i)=>place(g,L.boards[i]));place(M.pot,L.pot);M.umbs.forEach((g,i)=>place(g,L.umbs[i]));
 if(wires.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(wires,3));const ws=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#17141c'}));scene.add(ws);if(typeof POLES!=='undefined')POLES.wires=ws}

 // boats: bangkas moored off White Beach and the boat stations, paraws sailing, a few off Bulabog
 const boatSpots=(x0,x1,y0,y1,e0,e1,n)=>{const out=[];for(let t=0;t<n*60&&out.length<n;t++){const x=x0+R()*(x1-x0),z=-(y0+R()*(y1-y0)),e=islandElev(x,z);if(e<e0||e>e1)continue;
  if(out.some(o=>Math.hypot(o[0]-x,o[1]-z)<14))continue;const g=grad(x,z);out.push([x,z,Math.atan2(-g[1],g[0])])}return out};
 // walk the coastline; moor boats 15-55 m out, bow towards the beach
 const moored=[],cp=coastPoints(D,9);
 for(const [x,y] of cp){if(y<-3400)continue;
  const wb=x<-350&&y>-2500&&y<-150,bb=x>60&&y>-1700&&y<-400;if(!(wb?R()<.11:bb?R()<.036:R()<.0024))continue;
  const z=-y,g=grad(x,z),gl=Math.hypot(g[0],g[1]);if(gl<1e-3)continue;const nx=-g[0]/gl,nz=-g[1]/gl,o=15+R()*40,bx=x+nx*o,bz=z+nz*o;
  if(islandElev(bx,bz)>-.6||moored.some(m=>Math.hypot(m[0]-bx,m[1]-bz)<13)||D.piers.some(pr=>{for(let i=0;i<pr.p.length/2-1;i++){const ax=pr.p[2*i],az=-pr.p[2*i+1],ex=pr.p[2*i+2]-ax,ez=-pr.p[2*i+3]-az,l2=ex*ex+ez*ez||1;let t=((bx-ax)*ex+(bz-az)*ez)/l2;t=t<0?0:t>1?1:t;if(Math.hypot(ax+ex*t-bx,az+ez*t-bz)<9)return true}return false}))continue;moored.push([bx,bz,Math.atan2(nz,-nx)+(R()-.5)*.5])}
 const bk=M.bangkas.map(()=>[]);moored.forEach((b,i)=>bk[i%4].push(b));
 bk.forEach((list,i)=>{const im=place(M.bangkas[i],list.map(b=>[b[0],0,b[1],b[2]]));if(im)list.forEach((b,j)=>{life.boats.push({im,j,x:b[0],z:b[1],yaw:b[2]+(R()-.5)*.4,ph:R()*6.3,mi:i})})});   // no fixed collider: boats can be taken (see the sea)
 const wetRun=(x,z,A,ax)=>{for(let k=-24;k<=24;k++){const s=k/24;if(islandElev(x+s*A*ax,z+s*A)>-1)return false}return true},sail=boatSpots(-1700,-650,-2500,-150,-12,-1.6,10),pk=M.paraws.map(()=>[]);sail.forEach((b,i)=>pk[i%3].push(b));
 pk.forEach((list,i)=>{const im=place(M.paraws[i],list.map(b=>[b[0],0,b[1],0]));if(im){im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;list.forEach((b,j)=>{let amp=70+R()*170;const ph=R()*6.3,spd=2+R()*2.5,ax=.15+R()*.25;while(amp>15&&!wetRun(b[0],b[1],amp,ax))amp*=.8;life.sails.push({im,j,x0:b[0],z0:b[1],ph,sp:spd/amp,amp,ax,mi:i})})}});
 // island-hopping bangkas motoring up and down further out
 const cruise=boatSpots(-1900,-900,-2600,-100,-30,-8,3),ck=M.bangkas.map(()=>[]);cruise.forEach((b,i)=>ck[i%4].push(b));
 ck.forEach((list,i)=>{const im=place(M.bangkas[i],list.map(b=>[b[0],0,b[1],0]));if(im){im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;list.forEach((b,j)=>{let amp=250+R()*350;const ph=R()*6.3,spd=4+R()*3;while(amp>40&&!wetRun(b[0],b[1],amp,.08))amp*=.85;life.sails.push({im,j,x0:b[0],z0:b[1],ph,sp:spd/amp,amp,ax:.08,motor:true,mi:i})})}});
 ISL.counts={tanks:ISL.roofs.tanks.flat().length,acs:ISL.roofs.acs.length,huts:ISL.roofs.huts.length,poles:L.pole.length+L.poleT.length,palms:L.palms.flat().length,trees:L.trees.flat().length,lamps:L.lamp.length,stores:L.stores.flat().length,boards:L.boards.flat().length,pots:L.pot.length,umbrellas:L.umbs.flat().length,bangkas:life.boats.length,paraws:life.sails.length,wireSegs:wires.length/6};
}
function routeAt(r,s){let i=1;while(i<r.cum.length-1&&r.cum[i]<s)i++;const a=r.pts[i-1],b=r.pts[i],L=(r.cum[i]-r.cum[i-1])||1,t=(s-r.cum[i-1])/L;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/L,(b[1]-a[1])/L]}
function stepLife(dt){
 if(!ISL.ready||where!=='island')return;
 const near=(x,z)=>Math.abs(x-focus.x)<260&&Math.abs(z-focus.z)<260;
 const dirty=new Set();
 for(const t of life.traffic){
  let [x,z,dx,dz]=routeAt(t.r,t.s);dx*=t.dir;dz*=t.dir;
  // slow down for the player's car or the player in front
  let want=t.vmax;
  for(const o of [car.spawned?[car.x,car.z]:null,player.visible?[player.position.x,player.position.z]:null])if(o){const ax=o[0]-x,az=o[1]-z,ahead=ax*dx+az*dz,side=Math.abs(-ax*dz+az*dx);if(ahead>0&&ahead<9&&side<3)want=0}
  t.v+=(want-t.v)*Math.min(1,dt*(want<t.v?6:1.5));t.s+=t.v*t.dir*dt;
  if(t.s>t.r.len-2){t.s=t.r.len-2;t.dir=-1}else if(t.s<2){t.s=2;t.dir=1}
  if(!near(x,z)&&t.drawn)continue;t.drawn=true;
  const px=x-dz*1.4,pz=z+dx*1.4;t.x=px;t.z=pz;
  _o.position.set(px,Math.max(islandH(px,pz),.2),pz);_o.rotation.set(0,Math.atan2(-dz,dx),0);_o.scale.setScalar(1);_o.updateMatrix();t.im.setMatrixAt(t.j,_o.matrix);dirty.add(t.im)}
 // moored bangkas swing at anchor and ride the swell (seaPose); one the player has taken is hidden and skipped
 for(const b of life.boats){if(b.taken||!near(b.x,b.z)&&b.drawn)continue;b.drawn=true;
  seaPose(b.im,b.j,b.x,b.z,b.yaw+Math.sin(t*.11+b.ph)*.06,SEA_BD[b.mi|0],0,true);dirty.add(b.im)}
 for(const s of life.sails){if(s.taken)continue;const a=t*s.sp+s.ph,x=s.x0+Math.sin(a)*s.amp*s.ax,z=s.z0+Math.sin(a)*s.amp,c=Math.cos(a),vx=c*s.ax,vz=c;
  // turn through the wind at each end instead of flipping round
  const yaw=Math.atan2(-vz,vx+(Math.abs(c)<.25?(Math.sin(a)>0?-1:1)*(.25-Math.abs(c))*4:0));
  s.x=x;s.z=z;s.yaw=yaw;s.vx=vx*s.amp*s.sp;s.vz=vz*s.amp*s.sp;   // kept for boarding, collisions and the wake
  const nr=near(x,z);seaPose(s.im,s.j,x,z,yaw,s.motor?SEA_BD[s.mi|0]:SEA_PD,s.motor?0:.1*(BOAT.W.x*Math.sin(yaw)+BOAT.W.z*Math.cos(yaw)),nr);dirty.add(s.im);if(nr)seaWakeAI(s,dt)}
 // kitesurfers off Bulabog (built by KITE_build): reaching across the wind, the kite swept over the top at each turn
 if(life.kites.length&&KITE_on(dirty))for(const k of life.kites)KITE_ai(k);
 for(const im of dirty)im.instanceMatrix.needsUpdate=true;
}
