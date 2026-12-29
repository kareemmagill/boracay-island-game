// SONIYA at anchor off Diniwid, the cruising catamarans and the water taxis.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0690 SONIYA_AT, B2, SONIYA_B64, b2Soniya, b2CruiserGeo, b2TaxiGeo, b2Text, b2Rig, b2Line, b2Seg, b2Anchor, …
/* ---------- boats2: SONIYA at anchor off Diniwid, two cruising catamarans at anchor off Station 3, blue water taxis Cagban <-> Shangri-La ----------
   SONIYA: the owner's own catamaran, from soniya-26.stl decimated in Blender to ~5.3k triangles (mm Int16 positions, Uint16 indices, one
   palette byte per triangle, base64 below), with a mast, boom and rigging added. Anchored boats (b.anc=[x,z,scope]) swing bow to the
   wind on their line and bob on the swell; take one with E / GET IN like any free boat. Water taxis (b.taxi) run Cagban jetty port ->
   round the south tip -> up the west coast -> Shangri-La landing and back, tying up ~15 s at a pontoon at each end. */
const SONIYA_AT={label:'Diniwid',at:[-2106,-354]};   /* where SONIYA lies: map x,z in metres; at:null puts her off the label's beach */
var B2={on:false,anc:[],taxis:[],line:null,tris:0,ms:0};
const SONIYA_B64='@@b64:models/soniya.bin@@';
function b2Soniya(){const bin=atob(SONIYA_B64),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
 const dv=new DataView(u8.buffer),nV=dv.getUint32(0,true),nT=dv.getUint32(4,true),vo=8,io=vo+nV*6,co=io+nT*6,PAL=['#f4f4f0','#e4ddcc','#25303c','#2a2f3a'].map(c=>new THREE.Color(c));
 const P=new Float32Array(nT*9),C=new Float32Array(nT*9);
 for(let t=0;t<nT;t++){const col=PAL[u8[co+t]]||PAL[0];for(let k=0;k<3;k++){const v=dv.getUint16(io+(t*3+k)*2,true),o=(t*3+k)*3;
  P[o]=dv.getInt16(vo+v*6,true)*.001;P[o+1]=dv.getInt16(vo+v*6+2,true)*.001;P[o+2]=dv.getInt16(vo+v*6+4,true)*.001;C[o]=col.r;C[o+1]=col.g;C[o+2]=col.b}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();
 /* mast at the front of the coachroof, 18 m off the water; boom with a stack-pack cover; a lazy bag of grey */
 const R=kit([[CY(.09,.12,16.9,6),'#d4d8dc',[.6,11.15,0]],[B(.5,.12,.5),'#d4d8dc',[.6,19.6,0]],[B(.12,.1,4.4),'#d4d8dc',[.9,13,0]],
  [B(5.6,.16,.16),'#d4d8dc',[-2.2,3.85,0]],[B(5.2,.42,.42),'#55606e',[-2.1,4.12,0]]]);
 return mergeGeos([g,R])}
/* a 12 m cruising catamaran: two hulls, bridge deck, cabin with a dark window band, trampoline, mast, boom with a sail cover */
function b2CruiserGeo(acc){const P=[];
 for(const sd of [1,-1])P.push([sbHull(12,1.6,-.7,1.15,.28),'#f4f4f0',[0,0,sd*2.75]],[sbHull(11.4,1.5,-.78,-.42,.28),'#2b2f38',[0,0,sd*2.75]],[sbHull(12.06,1.64,.82,.96,.28),acc,[0,0,sd*2.75]]);
 P.push([B(7.4,.55,3.9),'#ecebe6',[-1.1,.95,0]],[B(9.6,.08,7.1),'#d9d3c4',[-.8,1.2,0]],[B(3.2,.04,3.9),'#3a3d42',[4.3,1.0,0]],
  [B(4.6,1.05,5.6),'#f4f4f0',[.1,1.75,0]],[B(4.64,.34,5.64),'#26303a',[.1,1.9,0]],[B(.08,.5,4.8),'#26303a',[2.45,1.85,0],[0,0,.55]],[B(4.2,.12,5.3),'#f4f4f0',[-.1,2.33,0]],
  [CY(.08,.1,14.6,6),'#d4d8dc',[1.4,9.6,0]],[B(5,.14,.14),'#d4d8dc',[-1.2,3.4,0]],[B(4.6,.38,.38),acc,[-1.1,3.66,0]],
  [B(.9,.9,.08),'#d4d8dc',[-3.9,1.7,0]],[B(2.6,.06,5.4),acc,[-3.5,2.7,0]],[CY(.03,.03,1.4,4),'#d4d8dc',[-4.7,1.95,2.5]],[CY(.03,.03,1.4,4),'#d4d8dc',[-4.7,1.95,-2.5]]);
 return kit(P)}
/* a 9 m blue-hulled water taxi: white deck and rubbing strake, console and windscreen, T-top, bench seats, twin outboards, passengers */
function b2TaxiGeo(blue){const P=[[sbHull(8.4,2.0,-.5,0,.3),'#123f8c'],[sbHull(9,2.7,0,.72,.32),blue],[sbHull(9.06,2.76,.62,.74,.32),'#f4f4f0'],[sbHull(8.5,2.4,.74,.8,.3),'#f4f4f0'],
  [B(1,.95,1.2),'#f4f4f0',[.7,1.25,0]],[B(.06,.55,1.5),'#8fd0ea',[1.25,1.95,0],[0,0,-.55]],[B(3.2,.09,2.2),'#f4f4f0',[0,3.05,0]],
  [B(1.5,.45,2.2),'#e8e2d0',[-1.7,1.02,0]],[B(1.2,.42,2.0),'#e8e2d0',[2.7,1.0,0]],[B(.5,.5,2.3),'#e8e2d0',[-3.4,1.05,0]]];
 for(const [x,z] of [[1.4,.95],[1.4,-.95],[-1.4,.95],[-1.4,-.95]])P.push([CY(.04,.04,2.25,5),'#cfd3d6',[x,1.95,z]]);
 for(const z of [.55,-.55])P.push([B(.38,.95,.36),'#1d1f24',[-4.75,.3,z]],[B(.62,.62,.5),'#f4f4f0',[-4.75,1.05,z]],[B(.64,.1,.52),'#1d1f24',[-4.75,1.32,z]]);
 const cl=['#e8372c','#ffd34d','#2fa3c8','#3aa655','#f28ab2','#ffffff'];
 [[-1.7,.6],[-1.7,-.6],[2.7,.5],[-3.4,-.55],[2.7,-.5]].forEach(([x,z],k)=>P.push([B(.4,.6,.36),cl[k%6],[x,1.55,z]],[ICO(.16),'#c98b5e',[x,2.02,z]]));
 return kit(P)}
function b2Text(txt,w,h,fg){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle=fg;g.font='italic 900 66px Georgia,"Times New Roman",serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,52);
 const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.4,depthWrite:false}))}
function b2Rig(pairs){const a=[];for(const [p,q] of pairs)a.push(...p,...q);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
 return new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#4a4e55',transparent:true,opacity:.55,depthWrite:false}))}
function b2Line(b,q){if(!B2.line||b.ali==null)return;const a=B2.line.geometry.attributes.position.array,o=b.ali*6;for(let k=0;k<6;k++)a[o+k]=q?q[k]:0;B2.line.geometry.attributes.position.needsUpdate=true}
function b2Seg(x,z,ax,az,bx,bz){const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1;let f=((x-ax)*ex+(z-az)*ez)/l2;f=f<0?0:f>1?1:f;return Math.hypot(x-ax-ex*f,z-az-ez*f)}
/* an anchored boat: bow to the wind, its anchor `scope` metres upwind (shortened into shallower water if need be) */
function b2Anchor(geo,D,x,z,o){const W=BOAT.W,yaw=Math.atan2(W.z,-W.x);let sc=o.scope||20;while(sc>6&&seaDepth(x-W.x*sc,z-W.z*sc)<1.2)sc-=2;
 const b=sbNewBoat(geo,D,x,z,yaw,Object.assign({cruise:0,b2:1},o));b.anc=[x-W.x*sc,z-W.z*sc,sc+1];b.ali=B2.anc.length;B2.anc.push(b);return b}
function b2Init(){if(B2.on||!MAP.labels||typeof sbNewBoat!=='function'||!ISL.ready)return;B2.on=true;const t0=performance.now();
 /* ---- SONIYA */
 const L=sbLabel(SONIYA_AT.label);let at=SONIYA_AT.at&&seaDepth(SONIYA_AT.at[0],SONIYA_AT.at[1])>2.2?SONIYA_AT.at:null;
 if(!at&&L){const p=sbOffshore(L.x,L.z,3,60);if(p)at=[p[0],p[1]]}
 if(at){const geo=b2Soniya(),D=sbD(geo,{hw:3.4,out:3.6,rr:3.3,deck:1.2,ry:-.72,bot:-.95,helm:-3.6,dr:2.2,cf:.37,cr:.035,lf:.06,ls:2,kr:.045,th:2.4});D.q=Math.max(0,D.hl-D.rr);D.I=D.hl*D.hl/3;
  const b=b2Anchor(geo,D,at[0],at[1],{lab:'catamaran SONIYA',cat:1,scope:26,cam:[30,10],msg:'SONIYA: 13.5 m of catamaran. Easy on the throttle'});B2.soniya=b;
  /* her name on both hulls near the stern, just outside the topsides */
  const A=geo.attributes.position.array;let zm=0;for(let i=0;i<A.length;i+=3)if(A[i]>-5.7&&A[i]<-4.3&&A[i+1]>1.05&&A[i+1]<1.6)zm=Math.max(zm,Math.abs(A[i+2]));
  for(const sd of [1,-1]){const m=b2Text('SONIYA',3.2,.6,'#1b2a4a');m.position.set(-4.9,1.32,sd*(zm+.03));m.rotation.y=sd>0?0:Math.PI;b.g.add(m)}
  const top=[.6,19.5,0];b.g.add(b2Rig([[top,[6.2,1.25,0]],[top,[.2,1.4,3.55]],[top,[.2,1.4,-3.55]],[top,[-6.3,1.25,2.9]],[top,[-6.3,1.25,-2.9]],[[.6,13,2.1],[.2,1.4,3.55]],[[.6,13,-2.1],[.2,1.4,-3.55]]]));
  B2.tris+=geo.attributes.position.count/3}
 /* ---- two cruising catamarans at anchor off Station 3, clear of swimmers, bangkas, dinghies and each other */
 const S3l=sbLabel('Station 3');if(S3l){const p=sbOffshore(S3l.x,S3l.z,3,30);if(p){const cg=[b2CruiserGeo('#2b3a55'),b2CruiserGeo('#8a8f96')],
   cD=sbD(cg[0],{hw:3.4,out:3.6,rr:3,deck:1.3,ry:-.1,bot:-.8,helm:-3.9,dr:1,cf:.43,cr:.035,lf:.06,ls:2,kr:.05,th:2.2});cD.q=Math.max(0,cD.hl-cD.rr);cD.I=cD.hl*cD.hl/3;let n=0;
  for(const o of [60,-60,100,-100,140,-140,180,-180,30,-30])for(const out of [0,30,60]){if(n>=2)break;const x=p[0]+p[3]*o+p[2]*out,z=p[1]-p[2]*o+p[3]*out,d=seaDepth(x,z);
   if(d<2.8||d>9||!dgFree(x,z,24))continue;const b=b2Anchor(cg[n],Object.assign({},cD),x,z,{lab:'catamaran',cat:1,scope:18,cam:[26,9],msg:'Catamaran: big and slow to turn'});n++;break}
  B2.tris+=cg[0].attributes.position.count/3*2}}
 /* ---- anchor lines: one LineSegments for all */
 if(B2.anc.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(B2.anc.length*6),3));
  B2.line=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#2b2622',transparent:true,opacity:.6,depthWrite:false}));B2.line.frustumCulled=false;scene.add(B2.line)}
 /* ---- water taxis */
 try{b2Taxis()}catch(e){console.warn('water taxis',e)}
 B2.ms=performance.now()-t0}
/* a deep-water route from Cagban round the south tip and up the west coast: points well off the coast on rays from the island's middle,
   segments that cross water under 4 m pushed out until clear, then thinned */
function b2Route(from,to){const ML=MAP.labels,C=ML.reduce((a,l)=>[a[0]+l.x/ML.length,a[1]+l.z/ML.length],[0,0]),N=72,ring=[];
 for(let k=0;k<N;k++){const a=k/N*6.283,c=Math.cos(a),s=Math.sin(a);let last=0;for(let r=0;r<4500;r+=20)if(islandElev(C[0]+c*r,C[1]+s*r)>0)last=r;let r=last+180;while(r<last+700&&seaDepth(C[0]+c*r,C[1]+s*r)<7)r+=30;ring.push([C[0]+c*r,C[1]+s*r])}
 const near=p=>{let b=0,bd=1e9;ring.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;b=i}});return b},a=near(from),z=near(to);
 const arc=dir=>{const L=[];for(let i=a;;i=(i+dir+N)%N){L.push(ring[i]);if(i===z)break}return L},S2=sbLabel('Station 2')||{x:C[0]-500,z:C[1]},dS=L=>Math.min(...L.map(p=>Math.hypot(p[0]-S2.x,p[1]-S2.z)));
 const A1=arc(1),A2=arc(-1);let W=dS(A1)<dS(A2)?A1:A2;
 const ok=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/8)||1;for(let k=0;k<=n;k++)if(seaDepth(p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n)<4)return false;return true};
 const fix=(L,dp)=>{const out=[L[0]];for(let i=0;i+1<L.length;i++){const p=L[i],q=L[i+1];if(dp>7||ok(p,q)){out.push(q);continue}
  const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/l,nz=(q[0]-p[0])/l,sd=seaDepth(mx+nx*120,mz+nz*120)>=seaDepth(mx-nx*120,mz-nz*120)?1:-1;let m=[mx,mz];
  for(let s=25;s<1500;s+=25){m=[mx+nx*sd*s,mz+nz*sd*s];if(seaDepth(m[0],m[1])>=7&&ok(p,m)&&ok(m,q))break;if(seaDepth(m[0],m[1])>=9&&s>200)break}
  out.push(...fix([p,m,q],dp+1).slice(1))}return out};
 W=fix(W,0);for(let i=1;i+1<W.length;){if(ok(W[i-1],W[i+1])&&Math.hypot(W[i+1][0]-W[i-1][0],W[i+1][1]-W[i-1][1])<900)W.splice(i,1);else i++}
 return W}
/* the Shangri-La landing: a plank jetty from the beach in front of the hotel out to ~2.3 m of water, a pontoon on its deeper side */
function b2Landing(parts){let H=[-2514,-1608];for(const b of (ISL.D&&ISL.D.buildings)||[])if(b.n&&/shangri/i.test(b.n)){let x=0,z=0;const n=b.p.length/2;for(let i=0;i<n;i++){x+=b.p[2*i];z-=b.p[2*i+1]}H=[x/n,z/n];break}
 const o=sbOffshore(H[0],H[1],2.3,0);if(!o)return null;const ux=o[2],uz=o[3],nx=-uz,nz=ux;let best=null;
 for(const off of [0,15,-15,30,-30,45,-45,60,-60,80,-80]){const bx=H[0]+nx*off,bz=H[1]+nz*off;let sh=-1,en=-1;
  for(let r=0;r<260;r+=1){const x=bx+ux*r,z=bz+uz*r;if(sh<0){if(islandElev(x,z)<.3)sh=r}else if(seaDepth(x,z)>=2.3){en=r;break}}
  if(sh<0||en<0||en-sh>110)continue;const sx=bx+ux*(sh-5),sz=bz+uz*(sh-5);if(blocked(sx,sz)||blocked(bx+ux*(sh-2),bz+uz*(sh-2)))continue;
  let clr=true;for(let i=0;i<BOAT.piers.length&&clr;i+=4)for(let r=sh-5;r<=en+6;r+=4)if(b2Seg(bx+ux*r,bz+uz*r,BOAT.piers[i],BOAT.piers[i+1],BOAT.piers[i+2],BOAT.piers[i+3])<22){clr=false;break}
  if(clr){best={bx,bz,sh,en};break}}
 if(!best)return null;const {bx,bz,sh,en}=best,s0=sh-5,s1=en+5,len=s1-s0,cx=bx+ux*(s0+len/2),cz=bz+uz*(s0+len/2),yaw=Math.atan2(-uz,ux),dy=Math.max(.95,heightAt(bx+ux*s0,bz+uz*s0)+.12);
 parts.push([B(len,.14,2.4),'#a8743f',[cx,dy,cz],[0,yaw,0]],[B(len,.2,.12),'#8a5a32',[cx+nx*1.16,dy+.05,cz+nz*1.16],[0,yaw,0]],[B(len,.2,.12),'#8a5a32',[cx-nx*1.16,dy+.05,cz-nz*1.16],[0,yaw,0]]);
 for(let r=s0+2;r<=s1;r+=4)for(const sd of [1,-1]){const x=bx+ux*r+nx*sd*1.05,z=bz+uz*r+nz*sd*1.05,y0=Math.min(-.6,islandH(x,z)-.2);parts.push([CY(.11,.13,dy-y0,5),'#6b4a2a',[x,(dy+y0)/2,z]])}
 /* a thatched shade at the end */
 const ex=bx+ux*(s1-2.2),ez=bz+uz*(s1-2.2);for(const [a,c] of [[1,1],[1,-1],[-1,1],[-1,-1]])parts.push([CY(.07,.07,2.3,5),'#6b4a2a',[ex+ux*a*1.3+nx*c*1,dy+1.2,ez+uz*a*1.3+nz*c*1]]);
 parts.push([CY(0,2.3,1.1,4),'#c9a560',[ex,dy+2.85,ez],[0,yaw+Math.PI/4,0]]);
 /* which side is deeper: the pontoon and the taxis go there */
 const side=seaDepth(bx+ux*(s1-6)+nx*6,bz+uz*(s1-6)+nz*6)>=seaDepth(bx+ux*(s1-6)-nx*6,bz+uz*(s1-6)-nz*6)?1:-1;
 const pr=[[-1.2,s0],[1.2,s0],[1.2,s1],[-1.2,s1]].map(([l,r])=>[bx+ux*r+nx*l,bz+uz*r+nz*l]);for(let i=0;i<4;i++){const a=pr[i],c=pr[(i+1)%4];BOAT.piers.push(a[0],a[1],c[0],c[1])}
 const pm=s1-6,pcx=bx+ux*pm+nx*side*2.25,pcz=bz+uz*pm+nz*side*2.25;parts.push([B(10,.3,1.8),'#b9b4aa',[pcx,.12,pcz],[0,yaw,0]],[B(10,.06,1.8),'#a8743f',[pcx,.3,pcz],[0,yaw,0]]);
 return {dock:[bx+ux*pm+nx*side*4.55,bz+uz*pm+nz*side*4.55],yaw:Math.atan2(uz,-ux),app:[bx+ux*(s1+60)+nx*side*25,bz+uz*(s1+60)+nz*side*25]}}
/* Cagban: a pontoon on the side of the pier away from the ferries, near the outer end */
function b2Cagban(parts){const J=SB.jetty;if(!J)return null;const sd=-(J.side||1);
 for(let s=J.len-14;s>J.len*.45;s-=4){const i=Math.min(J.off.length-1,Math.round(s/2)),oc=J.off[i]||0;let e=null;
  for(let l=0;l<=10;l+=.25){const x=J.land[0]+J.ux*s+J.nx*(oc+sd*l),z=J.land[1]+J.uz*s+J.nz*(oc+sd*l);if(heightAt(x,z)>-.3)e=l;else if(e!==null)break}if(e===null)e=2;
  /* the pier's collision outline can run wider than its deck (low aprons): moor 3.4 m off whichever edge is outermost */
  const at=w=>[J.land[0]+J.ux*s+J.nx*(oc+sd*(e+w)),J.land[1]+J.uz*s+J.nz*(oc+sd*(e+w))],P=BOAT.piers;let ed=0;
  for(let w=0;w<25;w+=.25){const q=at(w);let dm=1e9;for(let k=0;k<P.length;k+=4)if(Math.abs(P[k]-q[0])<60&&Math.abs(P[k+1]-q[1])<60)dm=Math.min(dm,b2Seg(q[0],q[1],P[k],P[k+1],P[k+2],P[k+3]));if(dm<.5)ed=w;else if(dm>3.4&&w>ed+3)break}
  const d=at(ed+3.4);if(seaDepth(d[0],d[1])<1.3)continue;
  const pc=at(ed+1.05),yaw=Math.atan2(-J.uz,J.ux),yin=Math.atan2(J.uz,-J.ux);parts.push([B(10,.3,1.8),'#b9b4aa',[pc[0],.12,pc[1]],[0,yaw,0]],[B(10,.06,1.8),'#a8743f',[pc[0],.3,pc[1]],[0,yaw,0]]);
  return {dock:d,yaw:yin,app:[J.sea[0]+J.ux*70+J.nx*sd*25,J.sea[1]+J.uz*70+J.nz*sd*25]}}
 return null}
function b2Taxis(){const parts=[],C=b2Cagban(parts),S=b2Landing(parts);
 if(parts.length){const m=new THREE.Mesh(kit(parts),kitMat);m.castShadow=m.receiveShadow=true;scene.add(m);B2.props=m;B2.tris+=m.geometry.attributes.position.count/3}
 if(!C||!S){console.warn('water taxis: no '+(C?'Shangri-La landing':'Cagban pontoon'));return}
 const W=b2Route(C.app,S.app),route=[C.dock,C.app,...W,S.app,S.dock,S.app,...W.slice().reverse(),C.app],n=route.length,iS=W.length+3;
 route.dock={0:C.yaw,[iS]:S.yaw};B2.route=route;
 const G=[b2TaxiGeo('#1f6fd6'),b2TaxiGeo('#1857b8')],D=sbD(G[0],{hw:1.3,out:1.4,rr:1.3,deck:.8,ry:-.05,bot:-.5,helm:-.2,dr:.5,cf:.137,cr:.05,lf:.05,ls:1.8,kr:.07,th:3.6,pl:1});D.q=Math.max(0,D.hl-D.rr);
 const starts=[[0,8],[iS,3],[Math.round(n*.3),0]];
 starts.forEach(([wp,wait],k)=>{const p=route[wp],nx=route[(wp+1)%n],yaw=route.dock[wp]!=null?route.dock[wp]:Math.atan2(-(nx[1]-p[1]),nx[0]-p[0]);
  const b=sbNewBoat(G[k%2],Object.assign({},D),p[0],p[1],yaw,{ai:true,cruise:.7,vmax:15,route,wp,lab:'water taxi',taxi:1,b2:1,fast:1,arrive:35,cam:[15,4.5],waitT:wait,onArrive:b2Dock});B2.taxis.push(b)});
 B2.tris+=G[0].attributes.position.count/3*3}
/* tied up at a pontoon: hold ~15 s alongside, then sound the horn and go */
function b2Dock(B,i,dt){const R=B.route,dy=R.dock[i];if(dy==null)return false;if(!B.waitT)B.waitT=14+Math.random()*4;B.waitT-=dt;B.thr=0;B.rud=0;
 const p=R[i],k=Math.min(1,dt*.9);B.x+=(p[0]-B.x)*k;B.z+=(p[1]-B.z)*k;B.vx*=1-Math.min(1,dt*2.5);B.vz*=1-Math.min(1,dt*2.5);B.r*=1-Math.min(1,dt*3);B.yaw+=wrapA(dy-B.yaw)*Math.min(1,dt*.8);
 if(B.waitT<=0){B.waitT=0;B.wp=(i+1)%R.length;sbHorn(B)}return true}
/* every frame, from sbStep, for each boats2 boat */
function b2Step(b,dt){if(b.dead){if(b.ali!=null&&!b.gone){b.gone=1;b2Line(b,null)}return}
 if(b.man){if(b.anc){b.anc=null;b2Line(b,null)}if(!b.camSet&&MODE&&MODE.B===b){b.camSet=1;MODE.camD=b.cam[0];MODE.camH=b.cam[1];if(b.msg)toast(b.msg,2.2)}return}
 b.camSet=0;
 if(b.taxi&&b.ai){const R=b.route,i=b.wp%R.length,dk=R.dock[i]!=null;b.arrive=dk?6:35;b.slowR=dk?140:(R.dock[(i+1)%R.length]!=null?45:4);
  /* coming alongside: bleed the speed off so she glides in at walking pace */
  if(dk){const p=R[i],d=Math.hypot(p[0]-b.x,p[1]-b.z),v=Math.hypot(b.vx,b.vz),vm=1.2+d*.06;if(v>vm){const k=1-Math.min(1,dt*1.6)*(1-vm/v);b.vx*=k;b.vz*=k}}}
 if(!b.anc||Math.abs(b.x-focus.x)>400||Math.abs(b.z-focus.z)>400)return;
 const A=b.anc,dx=A[0]-b.x,dz=A[1]-b.z,d=Math.hypot(dx,dz);if(d>A[2]){const k=Math.min(1,dt*1.2)*(d-A[2])/d;b.vx+=dx*k;b.vz+=dz*k;b.vx*=1-Math.min(1,dt*.8);b.vz*=1-Math.min(1,dt*.8)}
 const W=BOAT.W,ty=Math.atan2(W.z,-W.x)+Math.sin(t*.09+b.ali*2)*.18;b.r+=wrapA(ty-b.yaw)*dt*.25;b.r*=1-Math.min(1,dt*.6);
 const c=Math.cos(b.yaw),s=Math.sin(b.yaw),a=b.D.cx+b.D.hl*.88,bx=b.x+c*a,bz=b.z-s*a;b2Line(b,[bx,b.D.ry+b.y+.9,bz,A[0],Math.min(-.3,islandH(A[0],A[1])),A[1]])}
