// D'Mall, shop by shop.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0240 DM, inDM, place2, registerLakes, dmWiden, buildDmall

// ---------- D'Mall, rebuilt shop by shop from Street View ----------
// Each shop facing a lane gets its own steep thatched gable with red bargeboards, a glass front, a sign
// and sometimes an awning; the lanes get grey pavers, long stone planters with palms and acacias,
// twin-lantern lamp posts, benches, menu boards, round thatched kiosks and a white tent.
// The lake beside it gets a brick promenade with a railing, potted plants, lamps and an info board.
const DM={x:-470,y:-1200,r:380};
const inDM=(x,y)=>Math.hypot(x-DM.x,y-DM.y)<DM.r;
function place2(geo,list,shadow=true){
 if(!list.length)return null;const im=new THREE.InstancedMesh(geo,kitMat,list.length);
 list.forEach((a,i)=>{_o.position.set(a[0],a[1],a[2]);_o.rotation.set(0,a[3]||0,0);_o.scale.set(a[4]||1,a[5]||1,a[6]||1);_o.updateMatrix();im.setMatrixAt(i,_o.matrix)});instBounds(im,list);
 im.castShadow=shadow;im.receiveShadow=true;scene.add(im);propReg(im);return im;
}
// the lake beside D'Mall is solid to the car, the player and anything placed later
function registerLakes(D){
 for(const a of D.areas){if(a.k!=='water')continue;const p=a.p,n=p.length/2;let cx=0,cy=0;for(let i=0;i<n;i++){cx+=p[2*i]/n;cy+=p[2*i+1]/n}
  if(Math.hypot(cx-DM.x,cy-DM.y)>520)continue;
  const poly=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){const x=p[2*i],z=-p[2*i+1];poly.push(x,z);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  const id=ISL.bl.push({p:poly,x0,x1,z0,z1})-1;for(let gx=Math.floor(x0/32);gx<=Math.floor(x1/32);gx++)for(let gz=Math.floor(z0/32);gz<=Math.floor(z1/32);gz++){const key=gx*100000+gz;(ISL.grid.get(key)||ISL.grid.set(key,[]).get(key)).push(id)}}
}
/* dmall2: more room in D'Mall. Every wall that looks out onto a D'Mall lane is pulled back (before any mesh, roof or
   collider is built, so the shop fronts, roofs and colliders all follow) until the way between it and the wall across is
   about 5.2 m on D'mall Avenue and 4.4 m on the side lanes (each side gives half), never more than 2 m a wall and never so far
   that a block thins out or folds over. Side walls shared between shops are left alone. */
function dmWiden(D){
 const LN=[];for(const r of D.roads){if(r.c!=='pedestrian'||Math.hypot(r.p[0]-DM.x,r.p[1]-DM.y)>=DM.r)continue;const gap=/avenue/i.test(r.n||'')?5.2:4.4;
  for(let i=0;i+3<r.p.length;i+=2)LN.push([r.p[i],r.p[i+1],r.p[i+2],r.p[i+3],gap])}
 if(!LN.length)return 0;
 let lx0=1e9,ly0=1e9,lx1=-1e9,ly1=-1e9;for(const l of LN){lx0=Math.min(lx0,l[0],l[2]);lx1=Math.max(lx1,l[0],l[2]);ly0=Math.min(ly0,l[1],l[3]);ly1=Math.max(ly1,l[1],l[3])}
 const BB=[];D.buildings.forEach((b,k)=>{const p=b.p,n=p.length/2;if(n<3)return;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,p[2*i]);x1=Math.max(x1,p[2*i]);y0=Math.min(y0,p[2*i+1]);y1=Math.max(y1,p[2*i+1])}
  if(x1<lx0-14||x0>lx1+14||y1<ly0-14||y0>ly1+14)return;BB.push({b,k,x0,y0,x1,y1})});
 /* distance along a ray (ox,oy)+(dx,dy)t to a segment, or 1e9 */
 const ray=(ox,oy,dx,dy,ax,ay,bx,by)=>{const ex=bx-ax,ey=by-ay,den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)return 1e9;const wx=ax-ox,wy=ay-oy,t=(wx*ey-wy*ex)/den,u=(wx*dy-wy*dx)/den;return t>1e-3&&u>=0&&u<=1?t:1e9};
 let moved=0,edges=0,rej=0;
 for(const E of BB){const {b,x0,y0,x1,y1}=E,p=b.p,n=p.length/2;
  const lanes=LN.filter(l=>Math.min(l[0],l[2])<x1+8&&Math.max(l[0],l[2])>x0-8&&Math.min(l[1],l[3])<y1+8&&Math.max(l[1],l[3])>y0-8);if(!lanes.length)continue;
  const nbs=BB.filter(o=>o!==E&&o.x0<x1+14&&o.x1>x0-14&&o.y0<y1+14&&o.y1>y0-14);
  let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=p[2*i]*p[2*j+1]-p[2*j]*p[2*i+1]}const sg=A>0?1:-1,w=Math.min(x1-x0,y1-y0);
  const thick=i=>{const j=(i+1)%n,mx=(p[2*i]+p[2*j])/2,my=(p[2*i+1]+p[2*j+1])/2,dx=p[2*j]-p[2*i],dy=p[2*j+1]-p[2*i+1],l=Math.hypot(dx,dy)||1,nx=-dy/l*sg,ny=dx/l*sg;let t0=1e9;for(let e=0;e<n;e++){if(e===i)continue;const e2=(e+1)%n,t=ray(mx,my,nx,ny,p[2*e],p[2*e+1],p[2*e2],p[2*e2+1]);t0=Math.min(t0,t)}return t0};
  const off=[];
  for(let i=0;i<n;i++){const j=(i+1)%n,dx=p[2*j]-p[2*i],dy=p[2*j+1]-p[2*i+1],l=Math.hypot(dx,dy)||1,nx=dy/l*sg,ny=-dx/l*sg;let need=0;   /* (nx,ny): out of the building */
   const ns=Math.min(24,Math.max(3,Math.round(l/1.2)));if(l>=1.2)for(let si=0;si<ns;si++){const t=(si+.5)/ns,x=p[2*i]+dx*t,y=p[2*i+1]+dy*t;
    let tl=1e9,gap=0;for(const L of lanes){const q=ray(x,y,nx,ny,L[0],L[1],L[2],L[3]);if(q<tl){tl=q;gap=L[4]}}if(tl>7)continue;   /* a lane in front */
    let m=1e9;for(const o of nbs){const q=o.b.p,k=q.length/2;for(let e=0;e<k;e++){const e2=(e+1)%k;m=Math.min(m,ray(x,y,nx,ny,q[2*e],q[2*e+1],q[2*e2],q[2*e2+1]))}}
    if(m<gap&&m>tl*.5)need=Math.max(need,(gap-m)/2+.05)}
   off.push(need>.05?Math.min(need,2,w*.3,thick(i)*.4):0)}
  if(off.every(v=>!v))continue;
  const tryOff=f=>{const L=[];for(let i=0;i<n;i++){const j=(i+1)%n,dx=p[2*j]-p[2*i],dy=p[2*j+1]-p[2*i+1],l=Math.hypot(dx,dy)||1,nx=-dy/l*sg,ny=dx/l*sg;L.push([p[2*i]+nx*off[i]*f,p[2*i+1]+ny*off[i]*f,dx,dy])}
   const r=[];for(let i=0;i<n;i++){const a=L[(i+n-1)%n],c=L[i],den=a[2]*c[3]-a[3]*c[2];let x,y;
    if(Math.abs(den)<1e-6){x=c[0];y=c[1]}else{const t=((c[0]-a[0])*c[3]-(c[1]-a[1])*c[2])/den;x=a[0]+a[2]*t;y=a[1]+a[3]*t}
    if(Math.hypot(x-p[2*i],y-p[2*i+1])>5){x=c[0];y=c[1]}r.push(+x.toFixed(2),+y.toFixed(2))}
   let A2=0;for(let i=0;i<n;i++){const j=(i+1)%n;A2+=r[2*i]*r[2*j+1]-r[2*j]*r[2*i+1]}
   const xing=q=>{const m=q.length/2,cr=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);for(let i=0;i<m;i++)for(let e=i+2;e<m;e++){if(i===0&&e===m-1)continue;const a=2*i,b=2*((i+1)%m),c=2*e,d=2*((e+1)%m);if(cr(q[c],q[c+1],q[d],q[d+1],q[a],q[a+1])*cr(q[c],q[c+1],q[d],q[d+1],q[b],q[b+1])<0&&cr(q[a],q[a+1],q[b],q[b+1],q[c],q[c+1])*cr(q[a],q[a+1],q[b],q[b+1],q[d],q[d+1])<0)return true}return false};
   return Math.sign(A2)===sg&&Math.abs(A2)>Math.abs(A)*.45&&!xing(r)?r:null};
  let ok=false;for(const f of [1,.7,.45]){const r=tryOff(f);if(r){b.p=r;moved++;edges+=off.filter(v=>v).length;ok=true;break}}if(!ok)rej++}
 return {buildings:moved,edges,rejected:rej};
}
function buildDmall(D){
 /* dmall2: the spot across the lane (up to 4 m either side of its line) nearest the line with nothing within need metres */
 const dmSpot=(x,z,tx,tz,need)=>{for(const o of [0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,3,-3,3.5,-3.5,4,-4]){const qx=x-tz*o,qz=z+tx*o;if(!pushOutB(qx,qz,need))return[qx,qz]}return null};
 const DMN=buildDmallShops(D),nearNew=(x,z,r)=>DMN.props.some(q=>Math.hypot(q[0]-x,q[1]-z)<r);
 const peds=D.roads.filter(r=>r.c==='pedestrian'&&inDM(r.p[0],r.p[1])).map(r=>{const pts=[];for(let i=0;i<r.p.length/2;i++)pts.push([r.p[2*i],-r.p[2*i+1]]);return pts});
 const laneDist=(x,z)=>{let best=1e9,bx=0,bz=0;for(const L of peds)for(let i=0;i<L.length-1;i++){const [ax,az]=L[i],[cx,cz]=L[i+1],ex=cx-ax,ez=cz-az,l2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/l2;t=t<0?0:t>1?1:t;const px=ax+ex*t,pz=az+ez*t,d=Math.hypot(px-x,pz-z);if(d<best){best=d;bx=px;bz=pz}}return[best,bx,bz]};
 const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length/2-1;i<p.length/2;j=i++){const xi=p[2*i],zi=p[2*i+1],xj=p[2*j],zj=p[2*j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
 let rs=5;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 const G=(x,z)=>Math.max(islandH(x,z),.3);
 const RED='#c8322b',THA='#a07d45',FR=['#d23b32','#f4efe4','#f2c230','#2fa39a','#7b5236','#e8e2d4'];
 // models, local frame: +x = out of the shop, z along the wall, y up
 const gableG=kit([[prism(6,4.7,3.6),'#c09656',[-2.4,0,0]],[prism(6.05,.5,.35),'#8a6a3c',[-2.4,3.35,0]],[(()=>{const s=new THREE.Shape();s.moveTo(-1.9,0);s.lineTo(1.9,0);s.lineTo(0,2.9);s.lineTo(-1.9,0);return new THREE.ShapeGeometry(s)})(),'#f4efe4',[.62,.12,0],[0,Math.PI/2,0]],
  [B(.22,.28,Math.hypot(2.35,3.6)+.3),RED,[.64,1.8,-1.17],[-Math.atan2(3.6,2.35),0,0]],[B(.22,.28,Math.hypot(2.35,3.6)+.3),RED,[.64,1.8,1.17],[Math.atan2(3.6,2.35),0,0]],[B(.3,.3,4.7),RED,[.6,.05,0]]]);
 const front=c=>kit([[B(.1,2.4,3.5),'#2f3a4f',[.06,1.3,0]],[B(.1,.5,3.3),'#8fb3c9',[.08,2.2,0]],[B(.26,2.9,.3),c,[.12,1.45,-1.95]],[B(.26,2.9,.3),c,[.12,1.45,1.95]],[B(.34,.55,4.4),c,[.16,3,0]],[B(.6,.12,4.2),'#c9c2b4',[.3,.06,0]]]);
 const fronts=FR.map(front);
 const awn=c=>kit([[B(1.3,.08,4.1),c,[.75,2.55,0],[0,0,-.35]],[B(1.3,.1,.7),'#f4efe4',[.75,2.56,-1.2],[0,0,-.35]],[B(1.3,.1,.7),'#f4efe4',[.75,2.56,1.2],[0,0,-.35]]]);
 const awns=[awn('#d23b32'),awn('#2f7fd1'),awn('#3aa655')];
 const gL=[],fL=FR.map(()=>[]),aL=awns.map(()=>[]),boardL=[],signQ=[];
 // walls facing a lane become shop bays
 for(const [bi,b] of D.buildings.entries()){
  const p=b.p,n=p.length/2;if(n<3||DMN.blocks.has(bi)||!(b.k==='shop'||b.k==='food'))continue;
  let cx=0,cy=0;for(let i=0;i<n;i++){cx+=p[2*i]/n;cy+=p[2*i+1]/n}if(!inDM(cx,cy))continue;
  const poly=[];for(let i=0;i<n;i++)poly.push(p[2*i],-p[2*i+1]);
  let base=Infinity;for(let i=0;i<n;i++)base=Math.min(base,islandH(p[2*i],-p[2*i+1]));base=Math.max(base,.3);const top=base+b.h;
  for(let i=0;i<n;i++){const j=(i+1)%n,ax=poly[2*i],az=poly[2*i+1],bx=poly[2*j],bz=poly[2*j+1],L=Math.hypot(bx-ax,bz-az);if(L<3.6)continue;
   const tx=(bx-ax)/L,tz=(bz-az)/L;let nx=tz,nz=-tx;const mx=(ax+bx)/2,mz=(az+bz)/2;if(inPoly(poly,mx+nx*.5,mz+nz*.5)){nx=-nx;nz=-nz}
   const [d,lx,lz]=laneDist(mx+nx*2,mz+nz*2);if(d>6||(lx-mx)*nx+(lz-mz)*nz<0)continue;
   const nb=Math.max(1,Math.floor(L/4.4)),w=L/nb,yaw=Math.atan2(-nz,nx);
   for(let k=0;k<nb;k++){const s=(k+.5)*w,x=ax+tx*s,z=az+tz*s,sz=w/4.4;
    gL.push([x,top-.05,z,yaw,1,1,sz]);fL[Math.floor(R()*FR.length)].push([x,base,z,yaw,1,1,sz]);
    if(R()<.35)aL[Math.floor(R()*3)].push([x,base,z,yaw,1,1,sz]);
    if(R()<.3)boardL.push([x+nx*1.3+tx*(R()-.5)*2,base,z+nz*1.3+tz*(R()-.5)*2,yaw+(R()-.5)]);
    signQ.push({x,z,y:base+3,nx,nz,tx,tz,w:Math.min(w*.8,3.4),word:Math.floor(R()*12)})}}
 }
 place2(gableG,gL);fronts.forEach((g,i)=>place2(g,fL[i]));awns.forEach((g,i)=>place2(g,aL[i]));
 place(kit([[B(.06,1.1,.7),'#26252b',[.2,.5,0],[0,0,.18]],[B(.06,1.1,.7),'#26252b',[-.2,.5,0],[0,0,-.18]],[B(.02,.8,.6),'#f4efe4',[.27,.55,0],[0,0,.18]]]),boardL);
 // shop signs: one atlas of words, merged into a single mesh
 // shop signs with the real names of the D'Mall shops
 {const BG=['#f4efe4','#f6d34a','#2a2730','#c8322b','#2f7fd1','#3aa655'],FG=['#c8322b','#2a2730','#f6d34a','#f4efe4','#f4efe4','#f4efe4'],L=[];
  for(const q of signQ){const name=nearestName(D,q.x,q.z,28);if(!name)continue;const c=Math.floor(R()*6);L.push({x:q.x+q.nx*.36,y:q.y,z:q.z+q.nz*.36,tx:q.tx,tz:q.tz,w:q.w,h:.48,name,bg:BG[c],fg:FG[c]})}
  ISL.counts.dmallNames=nameSigns(L)}
 // lanes: long stone planters down the middle, trees, lamps, benches, kiosks
 const plG=kit([[B(7,.6,1.5),'#a9a296',[0,.3,0]],[B(6.8,.08,1.3),'#3f5f34',[0,.62,0]]]);
 const lampG=kit([[CY(.16,.2,.4,8),'#1d1b20',[0,.2,0]],[CY(.06,.08,3.8,8),'#1d1b20',[0,1.9,0]],[B(.06,.06,1.1),'#1d1b20',[0,3.55,0]],...[-.5,.5].map(z=>[B(.28,.42,.28),'#f6efd0',[0,3.25,z]]),...[-.5,.5].map(z=>[new THREE.ConeGeometry(.24,.22,4),'#1d1b20',[0,3.55,z],[0,Math.PI/4,0]])]);
 const benchG=kit([[B(.45,.08,1.7),'#8a5f3a',[0,.45,0]],[B(.06,.4,1.7),'#8a5f3a',[-.22,.72,0]],[B(.4,.45,.06),'#1d1b20',[0,.22,-.75]],[B(.4,.45,.06),'#1d1b20',[0,.22,.75]]]);
 const kioskG=kit([[CY(1.4,1.4,1.1,10),'#7b5236',[0,.55,0]],[CY(1.45,1.45,.08,10),'#c9a57a',[0,1.12,0]],...[0,1,2,3].map(k=>[CY(.07,.07,2.2),'#5a3e26',[Math.cos(k*1.57+.78)*1.2,2.2,Math.sin(k*1.57+.78)*1.2]]),[new THREE.ConeGeometry(2.5,2,10),THA,[0,4,0]],[ICO(.3),'#f4efe4',[.8,1.5,.6]],[ICO(.25),'#e8372c',[-.7,1.45,.7]]]);
 const tentG=kit([...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[CY(.06,.06,2.4),'#ddd',[a*2.6,1.2,b*2.6]]),[new THREE.ConeGeometry(4,1.6,4),'#f4f1ea',[0,3.2,0],[0,Math.PI/4,0]],[B(5.4,.4,.05),'#f4f1ea',[0,2.3,2.7]],[B(5.4,.4,.05),'#f4f1ea',[0,2.3,-2.7]]]);
 const plL=[],trL=[[],[]],paL=[],lmL=[],bnL=[],kiL=[],teL=[];
 for(const L of peds){let carry=5,side=1,lampC=3;
  for(let i=0;i<L.length-1;i++){const [ax,az]=L[i],[bx,bz]=L[i+1],Ls=Math.hypot(bx-ax,bz-az);if(!Ls)continue;const tx=(bx-ax)/Ls,tz=(bz-az)/Ls,yaw=Math.atan2(-tz,tx);
   let s=carry;while(s+3.5<Ls){const q0=dmSpot(ax+tx*(s+3.5),az+tz*(s+3.5),tx,tz,3),x=q0?q0[0]:0,z=q0?q0[1]:0;
    if(q0&&!nearNew(x,z,12)){/* dmall2: in the open part of the lane, a 2.2 m way left past it for a bike or a horse */plL.push([x,G(x,z),z,yaw]);for(const o of [-2.5,0,2.5])addCirc(x+tx*o,z+tz*o,.85,1);
     const r=R();if(r<.35)trL[Math.floor(R()*2)].push([x+tx*(R()-.5)*3,G(x,z)+.6,z+tz*(R()-.5)*3,R()*6,1+R()*.3]);else if(r<.7)paL.push([x-tx*1.5,G(x,z)+.6,z-tz*1.5,R()*6,.9+R()*.3]);
     if(R()<.5){const bx2=x-tz*1.25*side,bz2=z+tx*1.25*side;bnL.push([bx2,G(bx2,bz2),bz2,yaw+Math.PI/2*side])}}
    s+=12}
   carry=s-Ls;
   for(let q=lampC;q<Ls;q+=13){const x=ax+tx*q-tz*3*side,z=az+tz*q+tx*3*side;if(!pushOutB(x,z,.3)&&(pushOutB(x,z,1)||!pushOutB(x,z,2.4))){/* dmall2: by a wall or in the open */lmL.push([x,G(x,z),z,yaw]);addCirc(x,z,.15)}side=-side}lampC=0}
  for(const [a,b] of [[L[L.length-1],L[L.length-2]],[L[0],L[1]]]){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
   for(const o of [8,10,12,14,16,18]){const q0=dmSpot(a[0]+dx/l*o,a[1]+dz/l*o,dx/l,dz/l,3.4);if(q0){/* dmall2: clear of the entrance, room to pass */const kx=q0[0],kz=q0[1];kiL.push([kx,G(kx,kz),kz,R()*6,.75]);addCirc(kx,kz,1.1);break}}}
 }
 if(peds.length){const L=peds[Math.floor(peds.length/2)],m=L[Math.floor(L.length/2)];for(const o of [[4,0],[-4,6]]){const x=m[0]+o[0],z=m[1]+o[1];if(!pushOutB(x,z,5)){teL.push([x,G(x,z),z,0]);for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])addCirc(x+a*2.6,z+b*2.6,.15)}/* dmall2: poles only */}}
 place(plG,plL);trL.forEach((l,i)=>l.forEach(a=>TREES.push([4+i,a[0],a[1],a[2],a[4]||1])));paL.forEach(a=>TREES.push([1,a[0],a[1],a[2],a[4]||1]));KNOCK.reg(place(lampG,lmL),.25,'lamp');KNOCK.reg(place(benchG,bnL),1,'bench');KNOCK.reg(place(kioskG,kiL),1.1,'kiosk');place(tentG,teL);
 // the lake beside D'Mall: brick promenade, railing, pots, lamps and an info board; the water blocks the car
 const RP=[],RC=[],rails=[],potL=[],lL=[];let board=null,bd=1e9;
 for(const a of D.areas){if(a.k!=='water')continue;const p=a.p,n=p.length/2;let cx=0,cy=0;for(let i=0;i<n;i++){cx+=p[2*i]/n;cy+=p[2*i+1]/n}
  if(Math.hypot(cx-DM.x,cy-DM.y)>520)continue;
  const poly=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){const x=p[2*i],z=-p[2*i+1];poly.push(x,z);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  // flat water surface on the lake
  {const pts=[];for(let i=0;i<n;i++)pts.push(new THREE.Vector2(poly[2*i],poly[2*i+1]));let tris=[];try{tris=THREE.ShapeUtils.triangulateShape(pts,[])}catch(e){}
   const wy=G(cx,-cy)+.05,WP=[];for(const t of tris)for(const k of t)WP.push(pts[k].x,0,pts[k].y);let wmin=1e9;for(let i=0;i<n;i++)wmin=Math.min(wmin,G(poly[2*i],poly[2*i+1]));
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(WP,3));g.computeVertexNormals();const m=new THREE.Mesh(g,toon({color:'#3f8fa8'}));m.position.y=wmin+.08;m.receiveShadow=true;scene.add(m)}
  let area=0;for(let i=0,j=n-1;i<n;j=i++)area+=(poly[2*j]-poly[2*i])*(poly[2*j+1]+poly[2*i+1]);const sgn=area>0?1:-1;
  let carry=0,pc=0;
  for(let i=0;i<n;i++){const j=(i+1)%n,ax=poly[2*i],az=poly[2*i+1],bx=poly[2*j],bz=poly[2*j+1],Ls=Math.hypot(bx-ax,bz-az);if(!Ls)continue;const tx=(bx-ax)/Ls,tz=(bz-az)/Ls;
   let ox=tz,oz=-tx;if(inPoly(poly,(ax+bx)/2+ox*.6,(az+bz)/2+oz*.6)){ox=-ox;oz=-oz}
   for(let s=carry;s<Ls;s+=2.5){const x=ax+tx*s,z=az+tz*s;pc++;
    const px=x+ox*.7,pz=z+oz*.7;if(pushOutB(px,pz,.4))continue;
    const y=G(px,pz),qx=x+ox*3.8,qz=z+oz*3.8;
    // a 2.5 m slab of brick paving outside the railing
    const c1=[x+ox*1-tx*1.3,z+oz*1-tz*1.3],c2=[x+ox*1+tx*1.3,z+oz*1+tz*1.3],c3=[x+ox*4.2+tx*1.3,z+oz*4.2+tz*1.3],c4=[x+ox*4.2-tx*1.3,z+oz*4.2-tz*1.3],yy=y+.16+(pc%2)*.006,col=new THREE.Color(pc%2?'#b5654a':'#a95c44');
    for(const c of [c1,c2,c3,c1,c3,c4]){RP.push(c[0],yy,c[1]);RC.push(col.r,col.g,col.b)}
    rails.push(px,y,pz,px,y+1.05,pz);const nx2=px+tx*2.5,nz2=pz+tz*2.5;if(s+2.5<Ls)rails.push(px,y+1.05,pz,nx2,y+1.05,nz2,px,y+.55,pz,nx2,y+.55,nz2);
    if(pc%4===0&&!pushOutB(qx+ox*.6,qz+oz*.6,.4))potL.push([qx+ox*.6,y,qz+oz*.6,0]);
    if(pc%8===2&&!pushOutB(qx,qz,.3)){lL.push([qx,y,qz,Math.atan2(-tz,tx)]);addCirc(qx,qz,.15)}
    const dm=Math.hypot(x-(-416),z-1046);if(dm<bd){bd=dm;board=[x+ox*2.6,y,z+oz*2.6,Math.atan2(-oz,ox)]}
   }
   carry=(carry-Ls)%2.5;if(carry<0)carry+=2.5}
 }
 if(RP.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(RP,3));g.setAttribute('color',new THREE.Float32BufferAttribute(RC,3));g.computeVertexNormals();const m=new THREE.Mesh(g,toon({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-6}));m.receiveShadow=true;scene.add(m)}
 if(rails.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(rails,3));scene.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#f4f1ea'})))}
 KNOCK.reg(place(M.pot,potL),.45,'pot');KNOCK.reg(place(lampG,lL),.25,'lamp');
 if(board){const g=new THREE.Group();g.add(lmMesh(B(.12,1.4,.12),'#6b4b2e',[0,.7,-1.1]),lmMesh(B(.12,1.4,.12),'#6b4b2e',[0,.7,1.1]));g.add(lmMesh(B(.12,1.1,2.6),'#ece6d6',[0,1.35,0],[0,0,.35]));g.add(lmMesh(B(.06,.12,2.8),'#6b4b2e',[.2,1.85,0],[0,0,.35]));
  g.position.set(board[0],board[1],board[2]);g.rotation.y=board[3];scene.add(g)}
 ISL.counts.dmall={shops:gL.length,planters:plL.length,lamps:lmL.length+lL.length,benches:bnL.length,kiosks:kiL.length,signs:signQ.length,lakeRailPosts:rails.length/12|0,pots:potL.length};
}
//@@ 0820 DMX, buildDmallShops

// ---------- D'Mall shop fronts from the measured model ----------
// Shop by shop from the D'Mall model (OSM outlines plus Street View, Jan 2019 capture): every shop on the
// mall blocks gets its own steep thatched A-frame with a slatted gable, maroon bargeboards and tie beam,
// a white canopy, a sign band in its own colour and a glass, open, shuttered or timber front; the walkways
// get the measured palms in round planters and the benches beside them. One merged mesh for the shops,
// one outline mesh, one mesh of named signs and three instanced meshes for palms, planters and benches.
// DMX is in game coordinates (x east, z south). Shops: [x,z,ux,uz,w,front,sign,wall,fg,text,accent,nx,nz],
// (ux,uz) along the facade, (nx,nz) out of the shop; front g glass, o open, s shutter, w timber doors.
// Palms [x,z,height,turn], benches [x,z,yaw], blocks [centre x,centre z,corners].
const DMX={"blocks":[[-448.05,1078.06,84],[-483.16,1178.22,18],[-515.56,1166.0,17],[-503.09,1181.51,18],[-455.04,1070.63,94],[-504.98,1151.55,18]],"shops":[[-415.29,1042.32,-0.9846,-0.1748,4.38,"w","#6f5038","#6f5038","#f6f6f3","","",-0.1771,0.9842],[-390.69,1035.09,-0.954,-0.2998,4.31,"g","#f9dd38","#f4efe4","#272727","","",0.3035,-0.9528],[-394.59,1035.52,-0.8651,0.5017,4.27,"g","#f9dd38","#dd3f38","#dd3f38","JULIE\'S BAKESHOP","",-0.5067,-0.8621],[-398.28,1037.65,-0.8651,0.5017,4.27,"s","#f9dd38","#f4efe4","#272727","","",-0.5067,-0.8621],[-401.97,1039.79,-0.8651,0.5017,4.27,"o","#50bc7c","#f4efe4","#272727","","",-0.5067,-0.8621],[-405.65,1041.92,-0.8651,0.5017,4.27,"o","#dd3f38","#f6f6f3","#f6f6f3","RB SOUVENIRS","",-0.5067,-0.8621],[-409.34,1044.06,-0.8651,0.5017,4.27,"o","#b3e159","#b3e159","#f6f6f3","","",-0.5067,-0.8621],[-412.18,1046.94,-0.4848,0.8746,4.15,"g","#50bc7c","#f6f6f3","#f6f6f3","","",-0.8774,-0.4798],[-414.18,1050.56,-0.4848,0.8746,4.15,"g","#50bc7c","#f6f6f3","#f6f6f3","BAHAY KABSA","",-0.8774,-0.4798],[-416.19,1054.16,-0.4848,0.8746,4.15,"g","#f6f6f3","#f6f6f3","#272727","FOOD","",-0.8774,-0.4798],[-418.19,1057.78,-0.4848,0.8746,4.15,"s","#f9dd38","#f4efe4","#272727","","",-0.8774,-0.4798],[-420.98,1060.73,-0.842,0.5395,4.25,"o","#a68159","#a68159","#f6f6f3","SAMAHA","",-0.5447,-0.8386],[-424.55,1063.02,-0.842,0.5395,4.25,"g","#a68159","#f4efe4","#272727","","",-0.5447,-0.8386],[-428.12,1065.31,-0.842,0.5395,4.25,"o","#ed3fb3","#ed3fb3","#f6f6f3","CRAZY CREPES","yf",-0.5447,-0.8386],[-431.69,1067.59,-0.842,0.5395,4.25,"o","#f6f6f3","#f6f6f3","#272727","","",-0.5447,-0.8386],[-435.26,1069.89,-0.842,0.5395,4.25,"g","#f6f6f3","#f4efe4","#272727","","",-0.5447,-0.8386],[-438.83,1072.17,-0.842,0.5395,4.25,"g","#f6f6f3","#dd3f38","#272727","HALOMANGO","",-0.5447,-0.8386],[-442.4,1074.47,-0.842,0.5395,4.25,"g","#f9dd38","#f9dd38","#dd3f38","SUPER SUB","",-0.5447,-0.8386],[-446.14,1076.97,-0.8203,0.5719,4.77,"o","#a68159","#f6f6f3","#f9f3e1","R. ALFRED CRAFTS","",-0.5771,-0.8167],[-450.04,1079.69,-0.8203,0.5719,4.77,"s","#4590d7","#f4efe4","#272727","","",-0.5771,-0.8167],[-453.95,1082.41,-0.8203,0.5719,4.77,"w","#50bc7c","#f6f6f3","#f6f6f3","D\'SPA BORACAY","",-0.5771,-0.8167],[-468.57,1092.3,-0.8391,0.544,4.54,"o","#f9dd38","#f9dd38","#304b89","MONKEY","",-0.5491,-0.8358],[-472.37,1094.77,-0.8391,0.544,4.54,"s","#dd3f38","#bc7c61","#dd3f38","","#dd3f38",-0.5491,-0.8358],[-476.17,1097.23,-0.8391,0.544,4.54,"g","#f6f6f3","#f4efe4","#272727","","",-0.5491,-0.8358],[-479.97,1099.69,-0.8391,0.544,4.54,"o","#4590d7","#bc7c61","#f6f6f3","D\'MALL RESTROOMS","",-0.5491,-0.8358],[-495.89,1113.15,-0.7201,0.6939,5.01,"g","#a68159","#f6f6f3","#f9dd38","COUNTRY JEANS","",-0.6987,-0.7154],[-499.48,1116.62,-0.7201,0.6939,5.01,"g","#dd3f38","#f6f6f3","#f6f6f3","ISLA DENIM","",-0.6987,-0.7154],[-503.08,1120.09,-0.7201,0.6939,5.01,"g","#eadfcb","#bc7c61","#957350","MINI MART","",-0.6987,-0.7154],[-506.67,1123.55,-0.7201,0.6939,5.01,"g","#f9dd38","#eadfcb","#dd3f38","DELI","",-0.6987,-0.7154],[-508.5,1127.76,-0.0101,0.9999,4.98,"o","#f9a638","#f4efe4","#272727","","",-1.0,-0.0099],[-507.18,1131.7,0.6737,0.739,3.99,"s","#f6f6f3","#f4efe4","#272727","","",-0.7435,0.6687],[-472.37,1186.33,-0.8348,0.5505,5.82,"g","#f9dd38","#f4efe4","#272727","","",0.5557,0.8314],[-489.0,1174.74,-0.6505,-0.7595,4.17,"o","#6f5038","#6f5038","#f6f6f3","","",-0.7638,0.6455],[-491.7,1171.59,-0.6505,-0.7595,4.17,"g","#dd3f38","#f4efe4","#272727","","",-0.7638,0.6455],[-494.4,1168.44,-0.6505,-0.7595,4.17,"g","#4590d7","#dd3f38","#f6f6f3","","",-0.7638,0.6455],[-525.53,1171.93,-0.2284,-0.9736,4.23,"s","#b3b5b6","#b3b5b6","#f6f6f3","","",-0.9743,0.2255],[-512.83,1160.86,0.4254,-0.905,5.65,"o","#f9dd38","#a68159","#dd3f38","ISLAND CHICKEN INASAL","",-0.9072,-0.4207],[-508.11,1158.32,0.8697,0.4936,3.14,"s","#a68159","#f4efe4","#272727","","",0.4986,-0.8668],[-493.07,1174.56,0.3984,0.9172,5.88,"s","#b3e159","#b3e159","#f6f6f3","","#dd3f38",0.9191,-0.3939],[-508.14,1186.8,-0.8375,0.5464,4.69,"g","#f6f6f3","#f4efe4","#272727","","",0.5516,0.8341],[-512.06,1189.35,-0.8375,0.5464,4.69,"o","#50bc7c","#f4efe4","#272727","","",0.5516,0.8341],[-515.24,1188.86,-0.566,-0.8244,4.31,"o","#6f5038","#bc7c61","#f6f6f3","","",-0.8279,0.5608],[-517.67,1185.33,-0.566,-0.8244,4.31,"g","#f9dd38","#f4efe4","#272727","","",-0.8279,0.5608],[-520.09,1181.78,-0.566,-0.8244,4.31,"o","#f6f6f3","#f4efe4","#272727","","",-0.8279,0.5608],[-520.18,1118.46,-0.9996,0.0295,6.74,"g","#f9a638","#f4efe4","#272727","","",0.0299,0.9996],[-403.6,1014.48,-0.1606,0.987,5.76,"g","#f9dd38","#f4efe4","#272727","","",0.9874,0.1586],[-405.95,1018.46,-0.8536,0.521,4.44,"s","#f9a638","#f4efe4","#272727","","",0.5261,0.8504],[-409.74,1020.78,-0.8536,0.521,4.44,"g","#272727","#b3b5b6","#f6f6f3","THE LOOP","",0.5261,0.8504],[-413.53,1023.09,-0.8536,0.521,4.44,"g","#272727","#b3b5b6","#f6f6f3","SALON","",0.5261,0.8504],[-424.66,1029.09,-0.9458,0.3248,5.42,"g","#b3b5b6","#f6f6f3","#272727","BLUE HORIZONS TRAVEL & TOURS","",0.3287,0.9444],[-420.74,1042.34,0.5325,0.8464,4.0,"o","#272727","#f6f6f3","#f6f6f3","HAPPY PLANET","",0.8496,-0.5274],[-420.88,1049.29,-0.4984,0.8669,4.86,"o","#272727","#f6f6f3","#f6f6f3","","",0.8698,0.4934],[-429.81,1060.35,-0.8138,0.5811,4.79,"o","#f9a638","#f9dd38","#f6f6f3","","",0.5863,0.8101],[-433.7,1063.12,-0.8138,0.5811,4.79,"o","#f9bc59","#f6f6f3","#dd3f38","M&T","",0.5863,0.8101],[-437.59,1065.9,-0.8138,0.5811,4.79,"g","#f6f6f3","#61ade7","#f9b3d3","FRENCH NAIL","",0.5863,0.8101],[-441.48,1068.67,-0.8138,0.5811,4.79,"s","#50bc7c","#f6f6f3","#f6f6f3","FARMACIA ALENJEN","#f9a638",0.5863,0.8101],[-445.37,1071.46,-0.8138,0.5811,4.79,"s","#b3b5b6","#b3b5b6","#f6f6f3","BELLS & BLOOMS","",0.5863,0.8101],[-449.26,1074.23,-0.8138,0.5811,4.79,"o","#a68159","#a68159","#4590d7","WETSHOP","",0.5863,0.8101],[-458.61,1079.59,-0.8178,0.5755,4.46,"o","#f9dd38","#f6f6f3","#4590d7","MONEY CHANGER","",0.5807,0.8141],[-462.24,1082.14,-0.8178,0.5755,4.46,"g","#4590d7","#4590d7","#f6f6f3","","",0.5807,0.8141],[-465.88,1084.71,-0.8178,0.5755,4.46,"g","#f6f6f3","#f6f6f3","#f9a638","","",0.5807,0.8141],[-469.52,1087.27,-0.8178,0.5755,4.46,"g","#f9b3d3","#f6f6f3","#f6f6f3","","",0.5807,0.8141],[-473.15,1089.82,-0.8178,0.5755,4.46,"g","#272727","#6f5038","#f6f6f3","P&P TATTOO","",0.5807,0.8141],[-492.37,1104.21,-0.7749,0.6321,4.4,"g","#f6f6f3","#f6f6f3","#dd3f38","GORGEOUS","",0.6372,0.7707],[-495.77,1106.99,-0.7749,0.6321,4.4,"o","#f6f6f3","#f4efe4","#272727","","",0.6372,0.7707],[-499.18,1109.77,-0.7749,0.6321,4.4,"g","#f6f6f3","#f6f6f3","#b3b5b6","","",0.6372,0.7707],[-502.58,1112.54,-0.7749,0.6321,4.4,"g","#a68159","#f6f6f3","#f9f3e1","NOTHING BUT H2O","ri",0.6372,0.7707],[-505.98,1115.31,-0.7749,0.6321,4.4,"g","#59cbcb","#6ccece","#f6f6f3","","",0.6372,0.7707],[-510.26,1119.37,-0.8615,0.5078,3.49,"g","#f9a638","#f4efe4","#272727","","",0.5128,0.8585],[-514.28,1119.3,-0.9361,-0.3517,5.4,"g","#272727","#f6f6f3","#edd37c","RUDY PROJECT","",-0.3559,0.9345],[-491.46,1163.38,-0.8674,0.4977,4.28,"s","#a68159","#f4efe4","#272727","","",0.5027,0.8644],[-495.17,1165.5,-0.8674,0.4977,4.28,"g","#dd3f38","#f4efe4","#272727","","",0.5027,0.8644],[-508.56,1155.39,-0.9491,-0.3151,3.69,"o","#6f5038","#6f5038","#dd3f38","WOKERIA CRAB","",-0.3189,0.9478],[-519.72,1141.21,0.2479,-0.9688,3.13,"o","#a68159","#a68159","#f9f3e1","","",-0.9696,-0.2447],[-517.64,1138.27,0.763,-0.6464,4.47,"g","#f6f6f3","#eadfcb","#272727","HAMA","",-0.6515,-0.7587],[-512.78,1135.83,0.9531,-0.3026,6.63,"w","#a68159","#eadfcb","#f9f3e1","","",-0.3063,-0.9519],[-486.07,1105.32,-0.4704,0.8825,4.5,"o","#f6f6f3","#f6f6f3","#dd3f38","CRYSTAL SHACK","",-0.8851,-0.4654],[-489.18,1107.9,-0.4817,0.8763,4.5,"o","#f6f6f3","#50bc7c","#dd3f38","SHOWDOWN","",-0.8791,-0.4767],[-483.59,1095.89,-0.583,0.8125,4.5,"o","#f6f6f3","#f6f6f3","#aa59c4","COCONUT","",0.8162,0.5778],[-482.71,1102.3,-0.5248,0.8512,4.5,"o","#272727","#f6f6f3","#f6f6f3","WIGGLES","",-0.8544,-0.5197],[-462.37,1088.23,-0.9714,0.2374,4.5,"o","#307659","#f6f6f3","#edd37c","SABLES BOUTIQUE","",-0.2404,-0.9707],[-452.46,1075.99,-0.9586,0.2848,4.5,"g","#f6f6f3","#f6f6f3","#304b89","GLOBE","",0.2884,0.9575],[-425.81,1055.71,-0.7802,0.6256,4.5,"g","#4590d7","#e1d7f1","#f6f6f3","BORACAY","",0.6307,0.776],[-509.3,1134.96,0.93,0.3677,4.5,"g","#304b89","#f6f6f3","#f6f6f3","THE TIDES HOTEL","",0.372,-0.9283],[-493.3,1111.11,-0.9264,0.3764,4.5,"o","#dd3f38","#f6f6f3","#f6f6f3","JAG  LEE","",-0.3808,-0.9247],[-466.3,1090.62,-0.6269,0.7791,4.5,"g","#f9b3d3","#dd3f38","#dd3f38","ANNA LIZA","",-0.7832,-0.6217],[-494.88,1170.94,0.567,0.8237,4.5,"o","#f6f6f3","#f6f6f3","#272727","","",0.8273,-0.5618],[-480.55,1182.88,-0.2058,-0.9786,4.5,"g","#a68159","#bc7c61","#f6f6f3","LAMPIRONG","",-0.9791,0.2032],[-478.1,1185.48,-0.2906,-0.9569,4.5,"g","#b3e159","#b3b5b6","#272727","BAMBOO SHADES","",-0.9579,0.287],[-519.54,1165.96,0.984,-0.1784,4.5,"g","#6f5038","#6f5038","#f6f6f3","","",-0.1808,-0.9835],[-490.37,1102.04,-0.3634,0.9316,4.5,"o","#4590d7","#4590d7","#f6f6f3","HEALTHYLICIOUS","",0.9333,0.3592],[-481.11,1094.83,-0.6156,0.788,4.5,"g","#a68159","#f6f6f3","#f9b3d3","","",0.792,0.6105],[-486.65,1099.35,0.7623,-0.6473,4.63,"s","#6f5038","#6f5038","#f6f6f3","D\'AMOUR","#f9b3d3",0.6523,0.7579],[-477.21,1092.2,0.8273,-0.5618,4.89,"g","#f6f6f3","#f4efe4","#272727","","",0.567,0.8237],[-392.46,1030.14,0.857,-0.5153,4.26,"g","#f6f6f3","#f4efe4","#272727","","",0.5204,0.854],[-458.27,1085.28,0.8273,-0.5618,5.57,"g","#f6f6f3","#f4efe4","#272727","","",-0.567,-0.8237],[-412.78,1042.53,-0.8989,0.4382,4.0,"g","#ed593f","#eadfcb","#304b89","BUDGET MART","",0.443,0.8965],[-409.19,1024.99,0.8607,-0.5091,4.0,"g","#4590d7","#4590d7","#f6f6f3","METROBANK","",-0.5142,-0.8577],[-517.0,1146.56,-0.6301,-0.7765,4.0,"o","#dd3f38","#a68159","#f6f6f3","RAMEN","",-0.7807,0.6249],[-515.37,1163.76,0.9659,-0.259,4.0,"o","#f6f6f3","#f6f6f3","#dd3f38","COOK\'S","",-0.2622,-0.965],[-503.24,1159.97,-0.4782,-0.8783,4.0,"g","#f9a638","#f6f6f3","#304b89","AQUAVENTURE WHITETIP DIVE SUPPLY","",-0.8809,0.4732],[-517.88,1190.31,0.5276,0.8495,4.0,"g","#6f5038","#f6f6f3","#f6f6f3","","",0.8527,-0.5224],[-524.05,1179.86,0.3147,0.9492,4.0,"g","#f6f6f3","#f6f6f3","#272727","SHARETEA","",0.9504,-0.3109],[-528.25,1170.34,0.0881,0.9961,4.0,"o","#f6f6f3","#f6f6f3","#50bc7c","LEMONI","",0.9962,-0.0869],[-523.92,1127.33,0.2133,0.977,4.0,"g","#50bc7c","#eadfcb","#f6f6f3","STARBUCKS","",0.9776,-0.2105]],"palms":[[-494.88,1181.07,8.3,0.79],[-509.09,1190.86,10.8,4.11],[-415.65,1025.42,8.8,5.47],[-400.32,1016.52,9.7,3.51],[-492.34,1173.84,8.6,3.02],[-485.36,1181.51,7.8,6.18],[-303.66,1028.22,7.4,3.77],[-311.53,1017.31,9.3,3.37],[-321.87,1002.98,9.5,0.44],[-330.04,991.64,8.5,3.98],[-340.4,977.29,9.4,2.98],[-348.3,966.32,9.0,6.14],[-357.27,953.89,8.2,0.91],[-367.03,940.37,10.0,3.01],[-376.61,927.08,9.1,1.29],[-412.01,969.75,8.4,4.33],[-402.48,984.41,10.0,1.87],[-389.55,1004.19,7.4,5.31],[-381.95,1015.43,10.6,2.23],[-375.07,1025.68,9.2,3.16],[-366.8,1038.54,9.5,4.95],[-357.89,1052.67,7.8,1.5],[-307.22,1040.68,10.2,1.26],[-404.79,940.13,9.9,6.21],[-318.28,1055.15,8.9,1.22],[-362.48,1122.02,8.4,5.08],[-355.04,1137.08,8.4,6.12],[-351.55,1146.55,7.4,2.95],[-350.66,1156.81,8.9,6.19],[-362.86,1171.2,7.0,5.71],[-373.04,1177.66,9.6,5.24],[-384.52,1184.9,8.6,4.47],[-396.33,1192.36,10.6,2.73],[-406.43,1198.97,7.3,5.94],[-420.15,1208.28,8.9,4.67],[-506.11,1118.77,7.6,6.24],[-496.12,1110.28,9.4,2.92],[-483.75,1099.78,9.4,3.74],[-476.02,1094.05,10.7,0.98],[-463.02,1085.23,7.1,5.02],[-449.29,1075.91,7.4,4.71],[-437.98,1068.23,10.9,1.22],[-405.58,1040.6,7.1,1.34],[-392.31,1032.63,10.1,2.05],[-325.53,1107.24,10.3,0.38],[-311.13,1098.84,10.6,4.16]],"benches":[[-497.51,1182.87,-2.538],[-511.72,1192.67,-2.538],[-412.89,1023.82,0.527],[-397.55,1014.92,0.527],[-490.65,1176.55,-1.013],[-482.92,1183.56,-0.697],[-305.53,1025.63,2.195],[-313.4,1014.73,2.195],[-323.73,1000.39,2.195],[-331.91,989.06,2.195],[-342.26,974.71,2.195],[-350.17,963.74,2.195],[-359.14,951.31,2.195],[-368.89,937.78,2.195],[-378.48,924.49,2.195],[-410.28,972.42,-0.994],[-400.74,987.08,-0.994],[-387.78,1006.84,-0.984],[-380.14,1018.06,-0.967],[-373.34,1028.36,-0.994],[-365.1,1041.24,-1.008],[-356.19,1055.36,-1.008],[-304.52,1038.97,0.565],[-407.21,938.06,2.432],[-316.44,1057.75,-0.957],[-361.15,1124.91,-1.138],[-353.5,1139.87,-1.064],[-350.77,1149.64,-1.325],[-350.76,1159.99,-1.602],[-365.56,1172.92,-2.575],[-375.74,1179.36,-2.579],[-387.22,1186.61,-2.579],[-399.04,1194.07,-2.579],[-409.08,1200.76,-2.546],[-422.79,1210.07,-2.546],[-503.68,1116.7,0.704],[-493.69,1108.22,0.704],[-481.32,1097.72,0.704],[-473.38,1092.26,0.596],[-460.38,1083.43,0.596],[-446.65,1074.12,0.596],[-435.34,1066.44,0.596],[-402.84,1038.96,0.541],[-389.57,1030.99,0.541],[-322.77,1105.63,0.529],[-308.37,1097.23,0.529]]};
function buildDmallShops(D){
 const out={blocks:new Set(),props:[]};
 let rs=17;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 const G=(x,z)=>Math.max(islandH(x,z),.3);
 // the mall blocks among the game's buildings: same corner count, centre within 6 m
 const BK=[];
 for(const [bx,bz,bn] of DMX.blocks){let best=-1,bd=6;
  D.buildings.forEach((b,i)=>{const p=b.p,n=p.length/2;if(n!==bn||Math.abs(p[0]-bx)>200||Math.abs(-p[1]-bz)>200)return;let x=0,z=0;for(let k=0;k<n;k++){x+=p[2*k]/n;z-=p[2*k+1]/n}const d=Math.hypot(x-bx,z-bz);if(d<bd){bd=d;best=i}});
  if(best<0||out.blocks.has(best))continue;out.blocks.add(best);
  const b=D.buildings[best],p=b.p,n=p.length/2,poly=[];let base=Infinity;for(let k=0;k<n;k++){poly.push(p[2*k],-p[2*k+1]);base=Math.min(base,islandH(p[2*k],-p[2*k+1]))}base=Math.max(base,.3);
  BK.push({poly,base,top:base+b.h})}
 // colours, cached
 const CC={},col=h=>CC[h]||(CC[h]=new THREE.Color(h));
 /* 2.29: drawn with the walls' own shader: S 9 thatch, 11 plain; pane() puts in a shopfront (2) or a roller shutter (1) from the wall picture */
 const P=[],C=[],U=[],T=[];let F=null,S=11;
 const pane=(u0,u1,n,y0,y1,k,a,b,c,d)=>{const q=[[u0,y0,a,c],[u1,y0,b,c],[u1,y1,b,d],[u0,y0,a,c],[u1,y1,b,d],[u0,y1,a,d]];for(const [u,y,uu,v] of q){const w=pt(u,n,y);P.push(w[0],w[1],w[2]);C.push(1,1,1);U.push(uu,v);T.push(k)}};
 const tri=(a,b,c,k)=>{const q=col(k);U.push(.02,.02,.02,.02,.02,.02);T.push(S,S,S);P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);C.push(q.r,q.g,q.b,q.r,q.g,q.b,q.r,q.g,q.b)};
 const quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k)};
 // a point in the shop's frame: u along the facade, n out of the shop, y up from the block's base
 const pt=(u,n,y)=>[F.x+F.ux*u+F.nx*n,F.b+y,F.z+F.uz*u+F.nz*n];
 const box=(u0,u1,n0,n1,y0,y1,k)=>{const c=[];for(const y of [y0,y1])for(const n of [n0,n1])for(const u of [u0,u1])c.push(pt(u,n,y));
  for(const f of [[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])quad(c[f[0]],c[f[1]],c[f[2]],c[f[3]],k)};
 const segQ=(px,pz,ax,az,bx,bz)=>{const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1;let t=((px-ax)*ex+(pz-az)*ez)/l2;t=t<0?0:t>1?1:t;return[ax+ex*t,az+ez*t]};
 const TH='#a07d45',TH2='#8f6f3d',SLAT='#4a2e1c',SLAT2='#6b4428',MAR='#8e2a1f',CAN='#f1efe8',GLS='#24384a',GLT='#7fa6c4',DARK='#2a2420';
 const names=[],real=new Set(DMX.shops.map(s=>s[9].toUpperCase()).filter(Boolean));let snapped=0,loose=0;
 for(const s of DMX.shops){
  let [x,z,ux,uz,w,front,sign,wall,fg,text,acc,nx,nz]=s;S=11;
  // stand the front on the game's wall (the outline may have been pulled back to open an alley)
  let best=null,bd=5.5,bk=null,nd=1e9;/* dmall2: reach walls pulled back for the wider lanes */
  for(const b of BK){const q=b.poly,n=q.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,ax=q[2*i],az=q[2*i+1],bx=q[2*j],bz=q[2*j+1],L=Math.hypot(bx-ax,bz-az);if(L<.5)continue;
   const [qx,qz]=segQ(x,z,ax,az,bx,bz),d=Math.hypot(qx-x,qz-z);if(d<nd){nd=d;bk=b}
   if(Math.abs(((bx-ax)*ux+(bz-az)*uz)/L)<.8)continue;if(d<bd){bd=d;best=[qx,qz,b]}}}
  if(best){const o=(best[0]-x)*nx+(best[1]-z)*nz;x+=nx*o;z+=nz*o;bk=best[2];snapped++}
  const base=bk?bk.base:G(x,z),E=bk?Math.max(bk.top-bk.base,3.8):4.2;
  // how deep the roof runs back: to the far wall of the block, at most 6 m
  let depth=6;if(bk){const q=bk.poly,n=q.length/2,sx=x-nx*.1,sz=z-nz*.1;let ins=false;
   for(let i=0,j=n-1;i<n;j=i++){const xi=q[2*i],zi=q[2*i+1],xj=q[2*j],zj=q[2*j+1];if((zi>sz)!==(zj>sz)&&sx<(xj-xi)*(sz-zi)/(zj-zi)+xi)ins=!ins;
    const ex=xj-xi,ez=zj-zi,den=(-nx)*ez-(-nz)*ex;if(Math.abs(den)<1e-9)continue;const t=((xi-sx)*ez-(zi-sz)*ex)/den,v=((xi-sx)*(-nz)-(zi-sz)*(-nx))/den;if(t>.4&&v>=0&&v<=1)depth=Math.min(depth,t+.1)}
   if(!ins)loose++}
  F={x,z,ux,uz,nx,nz,b:base};
  const hw=w/2,rw=hw+.15,OV=1.2,back=-Math.max(depth,1.5),rid=E+3.6+R()*.8;
  // wall face of the shop, then the A-frame over it
  box(-hw,hw,0,.05,-.2,E,wall);
  for(const sd of [-1,1]){const a=pt(sd*rw,OV,E-.15),b=pt(sd*rw,back,E-.15),c=pt(0,back,rid),d=pt(0,OV,rid);S=9;quad(a,b,c,d,sd<0?TH:TH2);S=11;
   /* the thick cut edge of the thatch */
   quad(pt(sd*rw,OV,E-.15),pt(sd*rw,back,E-.15),pt(sd*(rw-.12),back,E-.38),pt(sd*(rw-.12),OV,E-.38),'#6a5030')}
  S=9;box(-.25,.25,back,OV+.1,rid-.1,rid+.18,TH2);S=11;
  tri(pt(-hw+.1,OV-.25,E),pt(hw-.1,OV-.25,E),pt(0,OV-.25,rid-.15),SLAT);
  for(const f of [.3,.55,.78]){const y=E+(rid-.15-E)*f,hu=(hw-.1)*(1-f);box(-hu,hu,OV-.27,OV-.22,y-.05,y,SLAT2)}
  tri(pt(-rw,back+.02,E-.15),pt(rw,back+.02,E-.15),pt(0,back+.02,rid),TH2);
  for(const sd of [-1,1]){const du=sd*(rw+.02),dy=rid+.05-(E-.25),L=Math.hypot(du,dy),pu=sd*dy/L*.16,py=Math.abs(du)/L*.16;
   for(const n of [OV+.03,OV-.1]){const a=pt(du,n,E-.25),b=pt(0,n,rid+.05);quad(a,b,[b[0]+F.ux*pu,b[1]+py,b[2]+F.uz*pu],[a[0]+F.ux*pu,a[1]+py,a[2]+F.uz*pu],MAR)}}
  box(-hw,hw,OV-.35,OV-.2,E-.25,E,MAR);
  // canopy on two brackets, the front itself, the sign band
  box(-hw+.05,hw-.05,0,1.25,2.9,3.02,CAN);for(const sd of [-1,1])box(sd*(hw-.25)-.04,sd*(hw-.25)+.04,0,1,2.55,2.9,CAN);
  const u0=-hw+.35,u1=hw-.35;
  if(front==='g'){if(acc==='ri')box(u0,u1,.05,.08,.35,2.5,'#8a2a22');else pane(u0,u1,.09,.05,2.5,2,.04,.96,.005,.735);box(u0,u1,.05,.1,2.5,2.6,'#3a3a40')}
  else if(front==='o'){box(u0,u1,.05,.07,.05,2.5,DARK);box(u0+.2,u1-.2,.05,.5,.05,.9,'#7b5236');
   /* clothes on a rail and goods on the counter */
   const GC=['#e8483a','#f2c230','#2f9fd1','#3aa655','#f4efe4','#e0662e','#c84a8a','#2a4a8a'];box(u0+.1,u1-.1,.3,.33,2.28,2.31,'#8b8f96');for(let u=u0+.25,i=0;u<u1-.3;u+=.34,i++){const c=GC[Math.floor(R()*8)];box(u,u+.26,.27,.35,1.72,2.24,c);box(u-.05,u+.31,.28,.34,2.06,2.2,c)}for(let u=u0+.35;u<u1-.5;u+=.42)box(u,u+.3,.15,.42,.9,1.0+R()*.16,GC[Math.floor(R()*8)])}
  else if(front==='w'){box(u0,u1,.05,.09,.05,2.5,'#5a2c12');box(-.03,.03,.05,.11,.05,2.5,'#3a1a0a')}
  else pane(u0,u1,.09,.05,2.5,1,.08,.92,.005,.64);
  if(acc==='yf')for(const sd of [-1,1])box(sd*(hw-.35)-.12,sd*(hw-.35)+.12,.05,.13,0,2.55,'#f6c41f');
  box(-hw+.3,hw-.3,.07,.15,3.12,3.62,sign);
  // the shop's real name from Street View, else the nearest mapped place, as on the other D'Mall signs
  let name=text;if(!name){const m=nearestName(D,x,z,24);if(m&&!real.has(m.toUpperCase()))name=m}
  if(name){const c=pt(0,.17,3.37);names.push({x:c[0],y:c[1],z:c[2],tx:ux,tz:uz,w:Math.max(w-.8,1.6),h:.44,name,bg:sign,fg})}
 }
 if(P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aSt',new THREE.Float32BufferAttribute(T,1));g.computeVertexNormals();
  const m=new THREE.Mesh(g,ISL.bldMat);m.castShadow=m.receiveShadow=true;scene.add(m)}
 const nNames=names.length?nameSigns(names):0;
 // palms in round planters and benches, where the model has them
 /* 2.29: a light version of the island's own coconut palm, 1 m tall (each one is scaled to its height) */
 const palmG=palm(8.4,.5,10,{seed:23,len:3.6,r:.85,dead:1,nuts:1}).clone().scale(1/8.4,1/8.4,1/8.4);
 const potG=kit([[CY(.95,.95,.45,12),'#b8b2a6',[0,.225,0]],[CY(.86,.86,.04,12),'#4a3524',[0,.45,0]]]);
 const benchG=kit([...[0,1,2,3].map(i=>[B(1.6,.04,.08),'#8a5a32',[0,.44,-.18+i*.11]]),...[0,1,2].map(i=>[B(1.6,.08,.04),'#8a5a32',[0,.59+i*.12,.22]]),
  ...[-.7,.7].flatMap(x=>[[B(.06,.45,.5),'#1d1b20',[x,.22,0]],[B(.06,.45,.07),'#1d1b20',[x,.67,.21]]])]);
 const free=(x,z,r)=>{const d=pushOutB(x,z,r);if(!d)return[x,z];const x2=x+d[0],z2=z+d[1];return pushOutB(x2,z2,r)?null:[x2,z2]};
 /* dmall2: a prop either stands in the open (2.4 m clear all round) or against the wall beside it with a 2.4 m way past */
 const roomy=(x0,z0,r)=>{const q=free(x0,z0,r);if(!q)return null;let [x,z]=q;if(!pushOutB(x,z,r+2.4))return[x,z];
  let lo=r,hi=r+2.4;for(let k=0;k<8;k++){const m=(lo+hi)/2;if(pushOutB(x,z,m))hi=m;else lo=m}
  const d=pushOutB(x,z,hi+.05);if(!d)return null;const l=Math.hypot(d[0],d[1])||1,ux=d[0]/l,uz=d[1]/l,mv=lo-r-.02;
  if(mv>0){x-=ux*mv;z-=uz*mv}if(pushOutB(x,z,r))return null;
  if(pushOutB(x+ux*(r+1.3),z+uz*(r+1.3),1.2))return null;return[x,z]};
 const paL=[],poL=[],beL=[];
 for(const [x0,z0,h,rot] of DMX.palms){const q=roomy(x0,z0,1);if(!q)continue;const [x,z]=q,y=G(x,z);poL.push([x,y,z,rot]);paL.push([x,y+.42,z,rot,h]);addCirc(x,z,1);out.props.push([x,z])}
 for(const [x0,z0,yaw] of DMX.benches){const q=roomy(x0,z0,.8);if(!q)continue;const [x,z]=q,c=Math.cos(yaw),s=-Math.sin(yaw);beL.push([x,G(x,z),z,yaw]);addCirc(x+c*.5,z+s*.5,.45);addCirc(x-c*.5,z-s*.5,.45);out.props.push([x,z])}
 {const pm=place(palmG,paL);if(pm)pm.userData.tall=1}/* 1 m tall, scaled up: tells the camera it may go see-through */KNOCK.reg(place(potG,poL),.5,'pot');KNOCK.reg(place(benchG,beL),1,'bench');
 ISL.counts.dmallModel={blocks:BK.length,shops:DMX.shops.length,snapped,loose,names:nNames,palms:paL.length,benches:beL.length,tris:P.length/9|0};
 return out;
}
