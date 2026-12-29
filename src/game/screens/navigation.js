// Finding the way: the route to your goal, the turn arrows and the goal marker.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0520 NAV_VEH, navMode, navGraph, navCore, navGrid, navNear, navSnap, navAstar, navRoute, navCum, navAt, …

/* ---- the travel network: a graph of the mapped ways (nodes shared where ways meet; a dead end within 3.5 m of another
   way is joined to it), one for vehicles (roads) and one on foot (roads, footpaths, steps, the beach path, lanes) ---- */
const NAV_VEH=new Set(['primary','secondary','tertiary','unclassified','residential','living_street','service','track','trunk','primary_link','secondary_link','tertiary_link']);
function navMode(){if(car.driving)return 'veh';if(MODE&&MODE.focus){const n=MODE.name;return n==='boat'||n==='plane'||n==='heli'||n==='kite'||n==='sunk'?'line':'foot'}return 'foot'}
function navGraph(mode){if(WP.G[mode])return WP.G[mode];const D=MAP.D,veh=mode==='veh',X=[],Z=[],A=[],key=new Map(),ring=new Set(),t0=performance.now();
 const node=(x,z)=>{const k=Math.round(x*2)*1e6+Math.round(z*2);let i=key.get(k);if(i==null){i=X.length;key.set(k,i);X.push(x);Z.push(z);A.push([])}return i};
 const link=(a,b,r)=>{if(a===b)return;for(const e of A[a])if(e.to===b)return;const w=Math.hypot(X[a]-X[b],Z[a]-Z[b]);A[a].push({to:b,w,r});A[b].push({to:a,w,r})};
 const unlink=(a,b)=>{A[a]=A[a].filter(e=>e.to!==b);A[b]=A[b].filter(e=>e.to!==a)};
 D.roads.forEach((r,ri)=>{if(veh&&!NAV_VEH.has(r.c))return;const p=r.p,n=p.length/2;if(n<2)return;
  if(veh){let bad=0;for(let i=0;i<n;i++)if(islandElev(p[2*i],-p[2*i+1])<.3)bad++;if(bad>n*.5)return}   /* a way mostly in the sea is not driven */
  if(n>3&&Math.hypot(p[0]-p[2*n-2],p[1]-p[2*n-1])<.5)ring.add(ri);
  let prev=-1;for(let i=0;i<n;i++){const k=node(p[2*i],-p[2*i+1]);if(prev>=0)link(prev,k,ri);prev=k}});
 const G={X,Z,A,ring,mode};navGrid(G);
 /* dead ends that stop just short of another way: join them (to its nearest node, or split its segment there) */
 const splits=new Map(),joins=[];
 for(let i=0;i<X.length;i++){if(A[i].length!==1)continue;const q=navNear(G,X[i],Z[i],3.5,i);if(!q)continue;const [a,b]=G.segs[q.si];
  const da=Math.hypot(X[a]-q.x,Z[a]-q.z),db=Math.hypot(X[b]-q.x,Z[b]-q.z);
  if(da<1.5)joins.push([i,a]);else if(db<1.5)joins.push([i,b]);else (splits.get(q.si)||splits.set(q.si,[]).get(q.si)).push([q.t,i,q.x,q.z])}
 for(const [si,L] of splits){const [a,b,r]=G.segs[si];unlink(a,b);L.sort((u,v)=>u[0]-v[0]);let prev=a;
  for(const [t,i,x,z] of L){const m=X.length;X.push(x);Z.push(z);A.push([]);link(prev,m,r);link(m,i,r);prev=m}link(prev,b,r)}
 for(const [i,j] of joins)link(i,j,A[i][0]?A[i][0].r:-1);
 navGrid(G);
 /* the biggest connected part: a start or goal near a stray scrap of path snaps to it instead */
 const comp=new Int32Array(X.length).fill(-1),size=[];for(let i=0;i<X.length;i++){if(comp[i]>=0)continue;const c=size.length;let n=0;const st=[i];comp[i]=c;
  while(st.length){const u=st.pop();n++;for(const e of A[u])if(comp[e.to]<0){comp[e.to]=c;st.push(e.to)}}size.push(n)}
 G.comp=comp;G.main=size.indexOf(Math.max(...size));navCore(G);G.ms=performance.now()-t0;return WP.G[mode]=G}
/* the search runs on junctions only: each stretch of way between two junctions (or a dead end) is one chain */
function navCore(G){const {X,Z,A}=G,N=X.length,isJ=new Uint8Array(N),used=new Set(),CH=[],CA=Array.from({length:N},()=>[]),seg=new Map();
 for(let i=0;i<N;i++)if(A[i].length!==2)isJ[i]=1;
 const walk=(u,e0)=>{const n=[u],c=[0],r=[];let prev=u,e=e0;
  for(;;){const v=e.to,k=prev<v?prev*N+v:v*N+prev;if(used.has(k))return;used.add(k);n.push(v);c.push(c[c.length-1]+e.w);r.push(e.r);if(isJ[v])break;const nx=A[v][0].to===prev&&A[v].length>1?A[v][1]:A[v][0];prev=v;e=nx}
  const id=CH.length,ch={n,c,r,L:c[c.length-1]};CH.push(ch);for(let k=0;k+1<n.length;k++){const a=n[k],b=n[k+1];seg.set(a<b?a*N+b:b*N+a,[id,k])}
  const a=n[0],b=n[n.length-1];if(a!==b){CA[a].push({to:b,w:ch.L,ch:id,d:0});CA[b].push({to:a,w:ch.L,ch:id,d:1})}};
 for(let i=0;i<N;i++)if(isJ[i])for(const e of A[i])walk(i,e);
 for(let i=0;i<N;i++)if(!isJ[i]&&A[i].length&&!used.has(i<A[i][0].to?i*N+A[i][0].to:A[i][0].to*N+i)){isJ[i]=1;for(const e of A[i])walk(i,e)}   /* loops with no junction */
 G.CH=CH;G.CA=CA;G.seg=seg;G.isJ=isJ;G.gS=new Float64Array(N);G.st=new Int32Array(N);G.dn=new Int32Array(N);G.prV=new Int32Array(N);G.prC=new Int32Array(N);G.prD=new Int8Array(N);G.gen=0}
function navGrid(G){const {X,Z,A}=G,C=16,SG=new Map(),segs=[];
 for(let a=0;a<X.length;a++)for(const e of A[a])if(e.to>a)segs.push([a,e.to,e.r]);
 segs.forEach((s,si)=>{const [a,b]=s,x0=Math.floor(Math.min(X[a],X[b])/C),x1=Math.floor(Math.max(X[a],X[b])/C),z0=Math.floor(Math.min(Z[a],Z[b])/C),z1=Math.floor(Math.max(Z[a],Z[b])/C);
  for(let gx=x0;gx<=x1;gx++)for(let gz=z0;gz<=z1;gz++){const k=gx*1e5+gz;(SG.get(k)||SG.set(k,[]).get(k)).push(si)}});
 G.segs=segs;G.SG=SG;G.C=C}
/* the nearest point on the network to (x, z) within maxD (skip ways at node skip; only the main part if main) */
function navNear(G,x,z,maxD,skip,main){const {X,Z,segs,SG,C}=G;let best=null,bd=maxD;
 const g0=Math.floor((x-maxD)/C),g1=Math.floor((x+maxD)/C),h0=Math.floor((z-maxD)/C),h1=Math.floor((z+maxD)/C),seen=new Set();
 for(let gx=g0;gx<=g1;gx++)for(let gz=h0;gz<=h1;gz++){const L=SG.get(gx*1e5+gz);if(!L)continue;for(const si of L){if(seen.has(si))continue;seen.add(si);const [a,b]=segs[si];
  if(a===skip||b===skip)continue;if(main&&G.comp&&G.comp[a]!==G.main)continue;
  const dx=X[b]-X[a],dz=Z[b]-Z[a],L2=dx*dx+dz*dz||1;let t=((x-X[a])*dx+(z-Z[a])*dz)/L2;t=t<0?0:t>1?1:t;const px=X[a]+dx*t,pz=Z[a]+dz*t,d=Math.hypot(x-px,z-pz);
  if(d<bd){bd=d;best={si,a,b,t,x:px,z:pz,d}}}}return best}
function navSnap(G,x,z){let q=null;for(const R of [40,150,500]){q=navNear(G,x,z,R);if(q)break}if(!q)return null;
 if(G.comp[q.a]!==G.main){let m=null;for(const R of [q.d+40,q.d+150]){m=navNear(G,x,z,R,-1,true);if(m)break}if(m&&m.d<q.d+40)q=m}return q}
/* A* from snap s to snap g over the junctions; returns the node list (start side first), [] when both lie on one stretch
   with nothing between, null if there is no way */
function navAstar(G,s,g){const {X,Z,CH,CA,gS,st,dn,prV,prC,prD}=G,N=X.length,gen=++G.gen,HF=[],HI=[];
 const push=(f,i)=>{HF.push(f);HI.push(i);let k=HF.length-1;while(k){const p=(k-1)>>1;if(HF[p]<=f)break;HF[k]=HF[p];HI[k]=HI[p];k=p}HF[k]=f;HI[k]=i};
 const pop=()=>{const top=HI[0],lf=HF.pop(),li=HI.pop(),n=HF.length;if(n){let k=0;for(;;){const l=2*k+1;if(l>=n)break;const m=l+1<n&&HF[l+1]<HF[l]?l+1:l;if(HF[m]>=lf)break;HF[k]=HF[m];HI[k]=HI[m];k=m}HF[k]=lf;HI[k]=li}return top};
 const at=q=>{const N2=N,k=q.a<q.b?q.a*N2+q.b:q.b*N2+q.a,v=G.seg.get(k);if(!v)return null;const [id,i]=v,ch=CH[id];return {id,i,ch,p:ch.c[i]+Math.hypot(q.x-X[ch.n[i]],q.z-Z[ch.n[i]])}};
 const S=at(s),T=at(g);if(!S||!T)return null;const gx=g.x,gz=g.z,h=i=>Math.hypot(X[i]-gx,Z[i]-gz);
 const tA=T.ch.n[0],tB=T.ch.n[T.ch.n.length-1],eA=T.p,eB=T.ch.L-T.p;
 const seed=(i,d,side)=>{if(st[i]!==gen||d<gS[i]){st[i]=gen;gS[i]=d;prV[i]=-1;prC[i]=side;push(d+h(i),i)}};
 seed(S.ch.n[0],S.p,0);seed(S.ch.n[S.ch.n.length-1],S.ch.L-S.p,1);
 let best=Infinity,bn=-1,bside=0;if(S.id===T.id){best=Math.abs(S.p-T.p);bn=-3}
 while(HF.length){const f=HF[0],u=pop();if(dn[u]===gen)continue;dn[u]=gen;if(f>=best)break;const gu=gS[u];
  if(u===tA&&gu+eA<best){best=gu+eA;bn=u;bside=0}if(u===tB&&gu+eB<best){best=gu+eB;bn=u;bside=1}
  for(const e of CA[u]){if(G.blockCh&&G.blockCh.has(e.ch))continue;const v=e.to,nd=gu+e.w;if(st[v]!==gen||nd<gS[v]){st[v]=gen;gS[v]=nd;prV[v]=u;prC[v]=e.ch;prD[v]=e.d;push(nd+h(v),v)}}}
 if(bn===-1)return null;const out=[];
 if(bn===-3){const n=S.ch.n;if(T.p>=S.p)for(let k=S.i+1;k<=T.i;k++)out.push(n[k]);else for(let k=S.i;k>T.i;k--)out.push(n[k]);return out}
 /* back from the goal side to the start side */
 const tail=[];{const n=T.ch.n;if(bside===0)for(let k=0;k<=T.i;k++)tail.push(n[k]);else for(let k=n.length-1;k>T.i;k--)tail.push(n[k])}
 const mid=[];let u=bn;while(prV[u]>=0){const n=CH[prC[u]].n,seq=prD[u]===0?n:n.slice().reverse();for(let k=seq.length-1;k>0;k--)mid.push(seq[k]);u=prV[u]}
 const head=[];{const n=S.ch.n;if(prC[u]===0)for(let k=S.i;k>=0;k--)head.push(n[k]);else for(let k=S.i+1;k<n.length;k++)head.push(n[k])}
 /* head ends at the start junction u, mid runs from the goal junction back to (not including) u */
 return head.concat(mid.reverse(),tail.slice(1))}
/* the route from (px, pz) to the goal: points [x, z, node or -1], running distances, and the turns to announce */
function navRoute(px,pz){const g=WP.goal,mode=navMode(),t0=performance.now();WP.mode=mode;
 const line=()=>{const rt={pts:[[px,pz,-1],[g.x,g.z,-1]],line:true};navCum(rt);rt.turns=[];return rt};
 if(mode==='line'||!MAP.D)return line();
 /* Level 1 on foot: follow the roads too, so the arrows never lead through a roadworks closure */
 const G=navGraph(mode==='foot'&&PEACE&&typeof STORY!=='undefined'&&STORY.on?'veh':mode),s=navSnap(G,px,pz),e=navSnap(G,g.x,g.z);if(!s||!e)return line();
 const ns=navAstar(G,s,e);if(!ns)return line();
 const P=[[px,pz,-1]],add=(x,z,id)=>{const q=P[P.length-1];if(Math.hypot(q[0]-x,q[1]-z)>.3){P.push([x,z,id]);return}if(id>=0&&q[2]<0)P[P.length-1]=[x,z,id]};
 add(s.x,s.z,-1);for(const id of ns)add(G.X[id],G.Z[id],id);add(e.x,e.z,-1);add(g.x,g.z,-1);
 const rt={pts:P,G,mode,line:false,ms:0};navCum(rt);rt.turns=navTurns(rt);rt.ms=performance.now()-t0;return rt}
function navCum(rt){const P=rt.pts,c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));rt.cum=c;rt.len=c[c.length-1];rt.i=0;rt.s=0}
function navAt(rt,s){const P=rt.pts,c=rt.cum;s=Math.max(0,Math.min(rt.len,s));let i=1;while(i<P.length-1&&c[i]<s)i++;const L=c[i]-c[i-1]||1,f=(s-c[i-1])/L;
 return [P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f,(P[i][0]-P[i-1][0])/L,(P[i][1]-P[i-1][1])/L]}
/* every junction on the route (a node where three or more ways meet) gets an instruction; junctions a few metres apart
   are read as one. Angles: + is to the right (x east, z south, seen from above with north up). */
function navTurns(rt){const {G,pts:P,cum}=rt,veh=rt.mode==='veh',D=MAP.D,T=[],gap=veh?14:7,K=[];
 for(let k=1;k<P.length-1;k++){const id=P[k][2];if(id>=0&&G.A[id].length>=3)K.push(k)}
 const roadOf=(a,b)=>{if(a<0||b<0)return -1;for(const e of G.A[a])if(e.to===b)return e.r;return -1};
 const dirTo=(id,to)=>{let x0=G.X[id],z0=G.Z[id],prev=id,cur=to,L=0,x=G.X[to],z=G.Z[to];   /* follow a way out of a junction ~8 m */
  for(let n=0;n<20;n++){L+=Math.hypot(G.X[cur]-G.X[prev],G.Z[cur]-G.Z[prev]);x=G.X[cur];z=G.Z[cur];if(L>8||G.A[cur].length!==2)break;const nx=G.A[cur][0].to===prev?G.A[cur][1].to:G.A[cur][0].to;prev=cur;cur=nx}
  const d=Math.hypot(x-x0,z-z0)||1;return [(x-x0)/d,(z-z0)/d]};
 for(let j=0;j<K.length;){let j1=j;while(j1+1<K.length&&cum[K[j1+1]]-cum[K[j1]]<gap)j1++;
  const k0=K[j],k1=K[j1],s0=cum[k0],s1=cum[k1],a=navAt(rt,s0-8),b=navAt(rt,s1+8),c=P[k0];
  const ix=c[0]-a[0],iz=c[1]-a[1],ox=b[0]-P[k1][0],oz=b[1]-P[k1][1],il=Math.hypot(ix,iz)||1,ol=Math.hypot(ox,oz)||1;
  const ang=Math.atan2((ix*oz-iz*ox)/il/ol,(ix*ox+iz*oz)/il/ol)*180/Math.PI,aa=Math.abs(ang),side=ang>0?'right':'left';
  const rin=roadOf(P[k0-1][2],P[k0][2]),rout=roadOf(P[k1][2],P[k1+1][2]),ringIn=G.ring.has(rin),ringOut=G.ring.has(rout);
  /* other ways out heading roughly the same way: then a small bend is "keep left/right" */
  let other=null;{const id=P[k0][2],used=new Set([P[k0-1][2],P[k0+1]?P[k0+1][2]:-1]);for(const e of G.A[id]){if(used.has(e.to))continue;const [dx,dz]=dirTo(id,e.to),oa=Math.atan2((ix*dz-iz*dx)/il,(ix*dx+iz*dz)/il)*180/Math.PI;if(Math.abs(oa)<55&&(other==null||Math.abs(oa)<Math.abs(other)))other=oa}}
  let kind,txt;
  if(ringOut&&!ringIn){kind='round';txt='Enter the roundabout'}
  else if(ringIn&&ringOut){kind=aa<25?'straight':'slight';txt='Stay on the roundabout'}
  else if(ringIn&&!ringOut){kind=aa<25?'straight':aa<60?'slight':'turn';txt='Take the exit'+(aa<25?'':' '+side)}
  else if(aa<25&&other!=null&&Math.abs(other-ang)<55&&Math.abs(other)>8){kind='keep';txt='Keep '+(other>ang?'left':'right')}
  else if(aa<25){kind='straight';txt='Straight on'}
  else if(aa<55){kind=other!=null&&Math.abs(other)<aa?'keep':'slight';txt=(kind==='keep'?'Keep ':'Slight ')+side}
  else if(aa<130){kind='turn';txt='Turn '+side}
  else if(aa<165){kind='sharp';txt='Sharp '+side}
  else{kind='uturn';txt='U-turn'}
  const lr=kind==='keep'&&txt.endsWith('left')||kind!=='keep'&&ang<0?-1:1,nm=rout>=0&&D.roads[rout]&&D.roads[rout].n,nin=rin>=0&&D.roads[rin]&&D.roads[rin].n;
  T.push({s:s0,x:c[0],z:c[1],k0,k1,ang,kind,lr,txt,name:nm&&nm!==nin?'onto '+nm:''});j=j1+1}
 return T}
/* ---- the arrow pictures for the instruction panel (drawn as right turns and mirrored for left) ---- */
function navSvg(kind,lr,rot){const S={straight:[[24,44],[24,9]],slight:[[19,44],[19,27],[33,12]],keep:[[19,44],[19,27],[33,12]],turn:[[15,44],[15,22],[39,22]],
  sharp:[[15,44],[15,13],[35,33]],uturn:[[31,44],[31,21],[29,14],[23,11],[17,14],[15,21],[15,33]],round:[[24,44],[24,32],[33,22],[41,22]],goal:null,line:[[24,44],[24,9]]};
 let body='',P=S[kind];
 if(kind==='goal')body='<path d="M15 44V7" stroke="#1b1622" stroke-width="7" stroke-linecap="round"/><path d="M15 44V7" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"/>'+
  '<path d="M16 8h22l-5 7 5 7H16z" fill="#ffd34d" stroke="#1b1622" stroke-width="3" stroke-linejoin="round"/><path d="M21 8v14M27 8v14" stroke="#1b1622" stroke-width="2.4" opacity=".55"/>';
 else{const pl=P.map(p=>p.join(' ')).join(' L '),n=P.length,a=P[n-2],b=P[n-1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,
   tip=[b[0]+ux*7,b[1]+uy*7],c1=[b[0]-ux*3+uy*9,b[1]-uy*3-ux*9],c2=[b[0]-ux*3-uy*9,b[1]-uy*3+ux*9],hd=`M${tip.join(' ')} L${c1.join(' ')} L${c2.join(' ')} Z`;
  if(kind==='keep')body+='<path d="M19 27 L19 8" stroke="#fffaf0" stroke-opacity=".35" stroke-width="6" stroke-linecap="round" fill="none"/>';
  if(kind==='round')body+='<circle cx="22" cy="20" r="9" fill="none" stroke="#1b1622" stroke-width="8"/><circle cx="22" cy="20" r="9" fill="none" stroke="#fffaf0" stroke-opacity=".6" stroke-width="3.5"/>';
  body+=`<path d="M${pl}" fill="none" stroke="#1b1622" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="${hd}" fill="#1b1622" stroke="#1b1622" stroke-width="5" stroke-linejoin="round"/>`+
   `<path d="M${pl}" fill="none" stroke="#ffd34d" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${hd}" fill="#ffd34d"/>`}
 const tf=rot!=null?`rotate(${rot.toFixed(1)} 24 26)`:lr<0&&kind!=='uturn'||lr>0&&kind==='uturn'?'translate(48 0) scale(-1 1)':'';
 return `<svg viewBox="0 0 48 48"><g transform="${tf}">${body}</g></svg>`}
//@@ 0540 wpBeams, wpStep
/* in play: the goal beacon, chevrons at the next junction, the ground arrow by you */
function wpBeams(){
 if(!WP.grp){WP.grp=new THREE.Group();scene.add(WP.grp);
  WP.colG=new THREE.CylinderGeometry(1.9,1.9,110,10,1,true);WP.colG.translate(0,55,0);WP.coreG=new THREE.CylinderGeometry(.5,.5,110,8,1,true);WP.coreG.translate(0,55,0);
  WP.ringG=new THREE.RingGeometry(2.4,3.4,28);WP.ringG.rotateX(-Math.PI/2);WP.gemG=new THREE.OctahedronGeometry(1.3);
  const core=new THREE.Mesh(WP.coreG,new THREE.MeshBasicMaterial({color:0xfff6c8,transparent:true,opacity:.9,depthWrite:false,fog:false})),
   col=new THREE.Mesh(WP.colG,new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.6,depthWrite:false,fog:false,side:THREE.DoubleSide})),
   ring=new THREE.Mesh(WP.ringG,new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.85,depthWrite:false,fog:false})),
   gem=new THREE.Mesh(WP.gemG,new THREE.MeshBasicMaterial({color:0xffd34d,fog:false})),gol=new THREE.Mesh(WP.gemG,new THREE.MeshBasicMaterial({color:0x1b1622,side:THREE.BackSide,fog:false}));
  gol.scale.setScalar(1.2);gem.add(gol);gem.position.y=6;ring.position.y=.2;core.renderOrder=col.renderOrder=ring.renderOrder=3;WP.beam=new THREE.Group();WP.beam.add(core,col,ring,gem);WP.beam.userData.gem=gem;WP.grp.add(WP.beam);
  const sh=new THREE.Shape();sh.moveTo(0,1.7);sh.lineTo(1.3,-.1);sh.lineTo(.48,-.1);sh.lineTo(.48,-1.2);sh.lineTo(-.48,-1.2);sh.lineTo(-.48,-.1);sh.lineTo(-1.3,-.1);sh.closePath();
  const yel=new THREE.MeshBasicMaterial({color:0xffd34d,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),
   drk=new THREE.MeshBasicMaterial({color:0x1b1622,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const flat=(g,s)=>{g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,yel),o=new THREE.Mesh(g,drk);o.scale.setScalar(s);o.position.z=.1;m.renderOrder=9;o.renderOrder=8;m.add(o);m.frustumCulled=o.frustumCulled=false;return m};
  WP.arrow=flat(new THREE.ShapeGeometry(sh),1.22);WP.arrow.visible=false;scene.add(WP.arrow);
  /* chevrons painted on the road into the exit to take: a thick V pointing the way */
  const cv=new THREE.Shape();cv.moveTo(-1.4,-.5);cv.lineTo(0,.9);cv.lineTo(1.4,-.5);cv.lineTo(1.4,-1.15);cv.lineTo(0,.25);cv.lineTo(-1.4,-1.15);cv.closePath();
  const cg=new THREE.ShapeGeometry(cv);WP.chev=[];for(let i=0;i<4;i++){const m=flat(cg.clone(),1.2);m.visible=false;scene.add(m);WP.chev.push(m)}}
 const g=WP.goal,on=!!g&&where==='island'&&!MAP.open,B=WP.beam,tt=performance.now()/1000;B.visible=on;
 if(on){B.position.set(g.x,Math.max(0,heightAt(g.x,g.z)),g.z);const gm=B.userData.gem;gm.rotation.y=tt*1.6;gm.position.y=6+Math.sin(tt*2)*.4}
}
function wpStep(dt){
 if(typeof scene==='undefined')return;wpBeams();
 const el=WP.el,g=WP.goal,fate=document.getElementById('fate'),on=!!g&&where==='island'&&!MAP.open&&ISL.ready&&!(typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<INTRO.dur);
 const hideAll=()=>{if(el&&el.style.display!=='none')el.style.display='none';if(WP.arrow)WP.arrow.visible=false;if(WP.chev)for(const c of WP.chev)c.visible=false};
 if(!on){hideAll();return}
 const [px,pz,hx,hz]=mapSelf(),mode=navMode(),veh=mode!=='foot',now=performance.now();
 /* speed (for how early to announce), and a jump (respawn, fast travel) means a fresh route */
 let jump=false;if(WP.lx!=null&&dt>0){const d=Math.hypot(px-WP.lx,pz-WP.lz);if(d>60)jump=true;else WP.sp+=(d/dt-WP.sp)*Math.min(1,dt*3)}WP.lx=px;WP.lz=pz;
 const dg=Math.hypot(g.x-px,g.z-pz);
 if(dg<(veh?15:8)){wpClear();hideAll();try{SFX.P.way()}catch(_){}toast('Goal reached',2.6);return}
 let rt=WP.rt;
 if(!rt||jump||mode!==WP.mode&&now-WP.reT>400){rt=WP.rt=navRoute(px,pz);WP.reT=now;WP.offT=0;WP.lastTurn=null}
 /* where you are along the route */
 {const P=rt.pts,i0=Math.max(0,rt.i-3),i1=Math.min(P.length-1,rt.i+60);let bd=1e9,bi=rt.i,bs=rt.s;
  for(let i=i0;i<i1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1;let t=((px-a[0])*dx+(pz-a[1])*dz)/L2;t=t<0?0:t>1?1:t;const d=Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t);if(d<bd-.01){bd=d;bi=i;bs=rt.cum[i]+Math.sqrt(L2)*t}}
  rt.i=bi;rt.s=bs;rt.off=bd}
 /* off the route for 2 s: work it out again (at most once a second) */
 if(!rt.line&&rt.off>(veh?25:15)){WP.offT+=dt;if(WP.offT>2&&now-WP.reT>1000){rt=WP.rt=navRoute(px,pz);WP.reT=now;WP.offT=0;WP.lastTurn=null}}else WP.offT=0;   /* re-routes quietly: no pop-up */
 if(rt.line&&now-WP.reT>1500){rt=WP.rt=navRoute(px,pz);WP.reT=now}
 const left=Math.max(0,rt.len-rt.s),sp=Math.min(WP.sp,40),ann=veh?Math.max(40,sp*3.2):20,chevD=veh?Math.max(70,sp*4.5):32;
 /* T: the next junction; S: the next one where you leave the straight line (turn, fork, roundabout) */
 let T=null,S=null;for(const q of rt.turns)if(q.s>rt.s-2){if(!T)T=q;if(q.kind!=='straight'){S=q;break}}
 const toT=T?Math.max(0,T.s-rt.s):left,toS=S?Math.max(0,S.s-rt.s):left;
 /* chevrons on the road, just past the next junction, along the way to take */
 const C=WP.chev,csp=veh?5.6:2.1;let o0=T?T.s+(rt.pts[T.k1]?rt.cum[T.k1]-rt.cum[T.k0]:0)+(veh?3.5:1.2):0,showC=!!T&&!rt.line&&toT<(T.kind==='straight'?chevD*.4:chevD);
 /* keep the chevrons you are driving over until you are past the last one, instead of jumping on to the next junction */
 if(showC&&veh){const qa=navAt(rt,o0),qb=navAt(rt,o0+3*csp+6),la=Math.hypot(qa[2],qa[3])||1,lb=Math.hypot(qb[2],qb[3])||1;if((qa[2]*qb[2]+qa[3]*qb[3])/(la*lb)<.96)showC=false}   /* no chevrons on a bend */
 const H=WP.cHold;if(H&&H.rt===rt&&rt.s<H.o0+3*csp+3&&rt.s>H.o0-chevD&&(!showC||Math.abs(o0-H.o0)>1)){o0=H.o0;showC=true}else if(showC)WP.cHold={rt,o0};else WP.cHold=null;
 /* drive over a chevron: a speed boost the way it points */
 if(veh&&showC&&typeof car!=='undefined'&&car.driving){const rel=rt.s-o0;if(rel>-2.5&&rel<3*csp+2.5){const q=navAt(rt,rt.s+2),bl=Math.hypot(q[2],q[3])||1,dx=q[2]/bl,dz=q[3]/bl,v=Math.hypot(car.vx,car.vz);if(v>7&&!(WP.bT>now))WP.bCap=Math.min(42,v*1.2);const cap=WP.bCap||v;   /* a boost adds 20% to the speed you hit it at */if(v>7&&v<cap-.3&&(car.vx*dx+car.vz*dz)>-1){car.vx+=dx*22*dt;car.vz+=dz*22*dt}if(v>7&&!(WP.bT>now)){WP.bT=now+1500;try{SFX.P.way()}catch(_){}}}}
 for(let i=0;i<C.length;i++){const m=C[i];m.visible=showC;if(!showC)continue;const sp=csp,o=o0+i*sp,q=navAt(rt,o);
  m.position.set(q[0],Math.max(0,heightAt(q[0],q[1]))+(veh?.32:.18),q[1]);m.rotation.y=Math.atan2(-q[2],-q[3]);const ph=(now/1000*2.2-i*.28)%1,pul=1+.18*Math.max(0,Math.sin(ph*Math.PI));m.scale.setScalar((veh?2.1:.7)*pul)}
 /* the ground arrow by you, along the route a few metres ahead (off when the chevrons are up) */
 const A=WP.arrow,aq=navAt(rt,rt.s+(veh?14:6)),ax=aq[0]-px,az2=aq[1]-pz,al=Math.hypot(ax,az2)||1,ux=ax/al,uz=az2/al,rr=veh?6:2.8,qx=px+ux*rr,qz=pz+uz*rr;
 const Cm=curCam(),cf=WP.cf||(WP.cf=new THREE.Vector3());Cm.getWorldDirection(cf);const ch=Math.hypot(cf.x,cf.z);
 A.visible=!showC&&left>(veh?18:9)&&(ch<.3||(ux*cf.x+uz*cf.z)/ch>-.35);A.position.set(qx,(veh?Math.max(0,heightAt(qx,qz))+.1:Math.max(.05,player.position.y))+.25,qz);A.rotation.y=Math.atan2(-ux,-uz);A.scale.setScalar(veh?1.35:.62);
 /* the instruction panel */
 if(!el)return;if(fate&&!fate.hidden){if(el.style.display!=='none')el.style.display='none';return}
 let svg,big,dist,txt,sub,kk;
 if(rt.line){const b=Math.atan2(g.z-pz,g.x-px)-Math.atan2(hz,hx),rel=((b*180/Math.PI+540)%360)-180;
  kk='line'+Math.round(rel/5);svg=navSvg('line',1,rel);big=true;dist=wpFmt(dg);txt='Head for the goal';sub=mode==='line'&&MODE&&MODE.name==='boat'?'straight across the water':'straight line'}
 else if(S&&toS<=ann){big=true;dist=wpFmt(toS);txt=S.txt;sub=S.name;kk=S.kind+S.lr;svg=navSvg(S.kind,S.lr);T=S}
 else if(!S&&left<=ann){big=true;dist=wpFmt(left);txt='Goal ahead';sub='';kk='goal';svg=navSvg('goal',1);T=null}
 else{big=false;dist=wpFmt(toS);txt='Straight on';kk='str';svg=navSvg('straight',1);
  sub=T&&T!==S&&toT<=ann?'straight '+(rt.G.A[rt.pts[T.k0][2]].length>3?'across':'past')+' the junction in '+wpFmt(toT):S?'then '+S.txt.replace(/^Turn /,'turn ').replace(/^(Keep|Slight|Sharp|Enter|Take|Stay)/,m=>m.toLowerCase()):'to the goal';T=null}
 if(el.style.display!=='flex')el.style.display='flex';
 const ui=kk+'|'+big+'|'+txt+'|'+sub;
 if(WP.ui!==ui){const turnNow=big&&T&&WP.lastTurn!==T&&!rt.line;WP.ui=ui;el.classList.toggle('mini',!big);el.querySelector('.na').innerHTML=svg;el.querySelector('.nt span').textContent=txt;
  const sm=el.querySelector('.nt small');sm.textContent=sub;sm.style.display=sub?'':'none';
  if(turnNow){WP.lastTurn=T;const a=el.querySelector('.na');a.classList.remove('pop');void a.offsetWidth;a.classList.add('pop');try{SFX.P.way()}catch(_){}}}
 const b=el.querySelector('.nt b');if(b.textContent!==dist)b.textContent=dist;
 const em=el.querySelector('em'),st1=typeof STORY!=='undefined'&&STORY.on,gt='Goal '+wpFmt(rt.line?dg:left)+(st1&&STORY.runOn?'<br><span class="gtm">⏱ '+STORY.runFmt(STORY.runT)+'</span>':'');el.classList.toggle('goalOnly',!!st1);if(em.innerHTML!==gt)em.innerHTML=gt;   /* Level 1: just the goal and the timer under it, no turn-by-turn */
 /* keep it under the tips at the top of the screen */
 {const nw=performance.now();if(nw>=(WP.topN||0)){WP.topN=nw+250;   /* 4 times a second: these reads force a layout */
 const fr=bmEl.parentNode.getBoundingClientRect();let top=APP?(innerHeight>innerWidth?124:6):12;
 for(const id of ['hint','toast']){const h=document.getElementById(id);if(!h||!(+h.style.opacity>0)||!h.textContent.trim()||getComputedStyle(h).visibility==='hidden')continue;const r=h.getBoundingClientRect();if(r.height)top=Math.max(top,r.bottom-fr.top+6)}
 top=Math.round(top);if(WP.top!==top){WP.top=top;el.style.top=top+'px'}}}
}
