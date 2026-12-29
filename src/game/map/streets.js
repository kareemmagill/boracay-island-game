// Street names, shop signs, pavements and zebra crossings.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0270 NAMES, nearestName, nameSigns, buildZebras, buildStreetscape

// ---------- streetscape from Street View: raised pavements with painted kerbs, compound walls, shopfronts ----------
// The main road has concrete pavements about 1.8 m wide behind a kerb painted in yellow and black stripes, with
// manhole covers. Empty lots sit behind painted walls covered in posters and murals; shopfronts have
// box signs, awnings and planters.
// ---------- real shop names ----------
// Every shop sign takes the name of the nearest named shop, restaurant, bar, hotel or service in the map data
// (OpenStreetMap and Overture places), each place used once. A sign with no named place near it gets no name.
const NAMES={grid:null,used:new Set()};
function nearestName(D,x,z,maxD){
 if(!NAMES.grid){NAMES.grid=new Map();const add=(n,px,pz,k)=>{if(!n||n.length>34)return;const key=Math.floor(px/32)*100000+Math.floor(pz/32);(NAMES.grid.get(key)||NAMES.grid.set(key,[]).get(key)).push([px,pz,n,k])};
  for(const q of D.pois)if(['food','shop','hotel','service','sport'].includes(q.k))add(q.n,q.x,-q.y,q.k);
  for(const b of D.buildings)if(b.n){let cx=0,cy=0;const n=b.p.length/2;for(let i=0;i<n;i++){cx+=b.p[2*i]/n;cy+=b.p[2*i+1]/n}add(b.n,cx,-cy,'b')}}
 let best=null,bd=maxD;const r=Math.ceil(maxD/32);
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(const q of NAMES.grid.get((Math.floor(x/32)+i)*100000+Math.floor(z/32)+j)||[]){if(NAMES.used.has(q))continue;const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;best=q}}
 if(!best)return null;NAMES.used.add(best);return best[2];
}
// one mesh of sign faces with their names drawn in, from a list of {x,y,z,tx,tz,w,h,name,bg,fg}
function nameSigns(list){
 const CW=256,CH=32,COLS=4,PER=COLS*Math.floor(4096/CH);
 for(let a=0;a<list.length;a+=PER){const part=list.slice(a,a+PER),rows=Math.ceil(part.length/COLS),H2=2**Math.ceil(Math.log2(Math.max(rows*CH,32)));
  const tex=texCanvas(CW*COLS,H2,x=>{x.textAlign='center';x.textBaseline='middle';part.forEach((s,i)=>{const u=(i%COLS)*CW,v=Math.floor(i/COLS)*CH;x.fillStyle=s.bg;x.fillRect(u,v,CW,CH);
   let f=21;x.font='bold '+f+'px system-ui,sans-serif';while(f>10&&x.measureText(s.name).width>CW-14){f--;x.font='bold '+f+'px system-ui,sans-serif'}x.fillStyle=s.fg;x.fillText(s.name,u+CW/2,v+CH/2+1)})});
  tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
  const P=[],U=[];part.forEach((s,i)=>{const u0=(i%COLS)/COLS,u1=u0+1/COLS,v1=1-Math.floor(i/COLS)*CH/H2,v0=v1-CH/H2,hw=s.w/2,h=s.h/2;
   // two one-sided faces back to back, so the name reads the right way round from both sides
   const c=[[s.x-s.tx*hw,s.y-h,s.z-s.tz*hw,u0,v0],[s.x+s.tx*hw,s.y-h,s.z+s.tz*hw,u1,v0],[s.x+s.tx*hw,s.y+h,s.z+s.tz*hw,u1,v1],[s.x-s.tx*hw,s.y+h,s.z-s.tz*hw,u0,v1]];
   const d=[[c[1][0],c[1][1],c[1][2],u0,v0],[c[0][0],c[0][1],c[0][2],u1,v0],[c[3][0],c[3][1],c[3][2],u1,v1],[c[2][0],c[2][1],c[2][2],u0,v1]];
   for(const q of [c,d])for(const k of [0,1,2,0,2,3]){P.push(q[k][0],q[k][1],q[k][2]);U.push(q[k][3],q[k][4])}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  scene.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex})))}
 return list.length;
}

/* zebras: white-striped crossings on the main roads. The ones mapped in OpenStreetMap (four on the island, by D'Mall and
   Station 1), then wherever a footpath, beach path or pedestrian street meets a main road, at least 45 m apart and
   clear of junctions with other roads. Stripes run along the road, 3 m long, across its full width. */
function buildZebras(D){
 const HW={primary:4,secondary:3.75,tertiary:3.25},FOOT={footway:1,path:1,pedestrian:1,steps:1},CAR={unclassified:1,residential:1,living_street:1,service:1};
 const M=[],G=new Map(),gk=(x,z)=>Math.floor(x/24)*100000+Math.floor(z/24);
 D.roads.forEach((r,ri)=>{const hw=HW[r.c];if(!hw)return;const p=r.p;for(let i=0;i<p.length/2-1;i++){const s={ax:p[2*i],az:-p[2*i+1],bx:p[2*i+2],bz:-p[2*i+3],hw,ri};M.push(s);
  for(let a=Math.floor(Math.min(s.ax,s.bx)/24)-1;a<=Math.floor(Math.max(s.ax,s.bx)/24)+1;a++)for(let b=Math.floor(Math.min(s.az,s.bz)/24)-1;b<=Math.floor(Math.max(s.az,s.bz)/24)+1;b++){const k=a*100000+b;(G.get(k)||G.set(k,[]).get(k)).push(s)}}});
 const near=(x,z,lim)=>{let best=null,bd=lim;for(const s of G.get(gk(x,z))||[]){const dx=s.bx-s.ax,dz=s.bz-s.az,L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-s.ax)*dx+(z-s.az)*dz)/L)),px=s.ax+dx*t,pz=s.az+dz*t,d=Math.hypot(x-px,z-pz);
   if(d<bd){const l=Math.sqrt(L);bd=d;best={x:px,z:pz,tx:dx/l,tz:dz/l,hw:s.hw,ri:s.ri,t,l}}}return best};
 // other car roads, to keep crossings out of junctions
 const OS=[];D.roads.forEach((r,ri)=>{if(!(CAR[r.c]||HW[r.c]))return;const p=r.p;for(let i=0;i<p.length/2-1;i++)OS.push([p[2*i],-p[2*i+1],p[2*i+2],-p[2*i+3],ri])});
 const junction=(x,z,ri)=>{for(const s of OS){if(s[4]===ri)continue;if(Math.abs(s[0]-x)>40&&Math.abs(s[2]-x)>40)continue;const dx=s[2]-s[0],dz=s[3]-s[1],L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/L));if(Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)<11)return true}return false};
 const out=[],take=(q,src)=>{if(!q||out.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<(src==='osm'?8:45)))return;if(src!=='osm'&&junction(q.x,q.z,q.ri))return;
  if(q.l>4&&(q.t*q.l<2||(1-q.t)*q.l<2)&&src!=='osm'){/* at a bend: fine, the stripes follow the local direction */}
  out.push(Object.assign(q,{src}))};
 for(const [x,z] of [[-384,1028],[-394,1013],[-331,1110],[-942,-1270]])take(near(x,z,14),'osm');
 // where a path meets or crosses a main road: its ends, and any of its points on the road
 for(const r of D.roads){if(!FOOT[r.c])continue;const p=r.p,n=p.length/2;for(let i=0;i<n;i++){const end=i===0||i===n-1,x=p[2*i],z=-p[2*i+1];const q=near(x,z,end?6.5:4.5);if(!q)continue;
  // a path that only runs along the road (beside it, both neighbours close too) is a pavement, not a crossing
  if(!end){const pr=near(p[2*i-2],-p[2*i-1],q.hw+1),nx=near(p[2*i+2],-p[2*i+3],q.hw+1);if(pr&&nx)continue}
  take(q,'path')}}
 // build: one mesh of white quads laid on the road surface
 const P=[],SW=.5,GAP=.5,LEN=3;
 for(const c of out){const ax=-c.tz,az=c.tx,w=c.hw-.35,n=Math.floor((2*w+GAP)/(SW+GAP)),off=-(n*(SW+GAP)-GAP)/2;
  for(let k=0;k<n;k++){const o0=off+k*(SW+GAP),o1=o0+SW,cs=[[o0,-LEN/2],[o1,-LEN/2],[o1,LEN/2],[o0,LEN/2]].map(([o,l])=>{const x=c.x+ax*o+c.tx*l,z=c.z+az*o+c.tz*l;return[x,Math.max(roadTop(x,z),heightAt(x,z))+.035,z]});
   for(const j of [0,2,1,0,3,2])P.push(...cs[j])}}
 if(P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();
  const m=toon({color:'#f1ede4',side:THREE.DoubleSide});m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;const mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;scene.add(mesh)}
 return out.map(c=>({x:Math.round(c.x),z:Math.round(c.z),src:c.src}))}
function buildStreetscape(D){
 let rs=91;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 const BIG={primary:1,secondary:1,tertiary:1},PW={footway:.9,path:.8,steps:.9,track:1.5,cycleway:1},HW={primary:4,secondary:3.75,tertiary:3.25,unclassified:2.5,residential:2.5,living_street:2,service:1.75,pedestrian:2};
 // other roads, so pavements stop at junctions
 const segs=[],SG=new Map(),sk=(x,z)=>Math.floor(x/20)*100000+Math.floor(z/20);
 D.roads.forEach((r,ri)=>{const hw=HW[r.c]||PW[r.c];if(!hw)return;const p=r.p;for(let i=0;i<p.length/2-1;i++){const s=[p[2*i],-p[2*i+1],p[2*i+2],-p[2*i+3],hw,ri];segs.push(s);
  for(let a=Math.floor(Math.min(s[0],s[2])/20)-1;a<=Math.floor(Math.max(s[0],s[2])/20)+1;a++)for(let b=Math.floor(Math.min(s[1],s[3])/20)-1;b<=Math.floor(Math.max(s[1],s[3])/20)+1;b++){const k=a*100000+b;(SG.get(k)||SG.set(k,[]).get(k)).push(s)}}});
 const crossing=(x,z,ri,tx,tz)=>{for(const s of SG.get(sk(x,z))||[]){if(s[5]===ri)continue;const dx=s[2]-s[0],dz=s[3]-s[1],L=dx*dx+dz*dz||1;if(tx!=null&&Math.abs(dx*tx+dz*tz)>.9*Math.sqrt(L))continue;const t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/L));if(Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)<s[4]+.8)return true}return false};
 // texture: 0 pavement, 1 pavement with a manhole, 2 striped kerb, 3 grey kerb, 4-7 walls
 const NC=8,CW=16,TH=32;
 const tex=texCanvas(NC*CW,TH,(x)=>{let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
  /* 2.30: interlocking paving bricks between two concrete edges, as along the real main road */
  for(const c of [0,1]){x.fillStyle='#97877c';x.fillRect(c*CW,0,CW,TH);const T=['#bfa595','#b59a89','#c8b1a1','#b8a79b','#c4aa97'];for(let y=0;y<TH;y+=2)for(let X=-(y>>1)%2*2;X<CW;X+=4){x.fillStyle=T[Math.floor(r()*5)];const a=Math.max(0,X),b=Math.min(CW,X+3);if(b>a){x.globalAlpha=1;x.fillRect(c*CW+a,y,b-a,2);x.globalAlpha=.35;x.fillStyle='#8d7c70';x.fillRect(c*CW+a,y,b-a,1);x.globalAlpha=1}}
   x.fillStyle='#c6c0b6';x.fillRect(c*CW,0,1,TH);x.fillRect(c*CW+CW-1,0,1,TH)}
  x.fillStyle='#5a5660';x.beginPath();x.arc(CW+8,16,5,0,7);x.fill();x.fillStyle='#77737c';x.beginPath();x.arc(CW+8,16,4,0,7);x.fill();x.fillStyle='#5a5660';for(let i=-3;i<=3;i+=2)x.fillRect(CW+5,16+i,7,1);
  for(let y=0;y<TH;y++){x.fillStyle=Math.floor(y/4)%2?'#f2c230':'#25222a';x.fillRect(2*CW,y,CW,1)}
  x.fillStyle='#a8a29a';x.fillRect(3*CW,0,CW,TH);x.fillStyle='#c4beb6';x.fillRect(3*CW,0,CW,2);
  const walls=[['#efe4c8','#d8cba8'],['#6fc2b8','#4fa398'],['#f4f1ea','#d9d4cc'],['#c9c7c2','#aeaba5']];
  walls.forEach(([a,b],k)=>{const c=4+k;x.fillStyle=a;x.fillRect(c*CW,0,CW,TH);x.fillStyle=b;x.fillRect(c*CW,0,CW,3);x.fillRect(c*CW,TH-2,CW,2);
   for(let i=0;i<60;i++){x.fillStyle=b;x.fillRect(c*CW+Math.floor(r()*CW),3+Math.floor(r()*(TH-5)),1,1)}
   // posters, or a palm mural on the white wall
   if(k===3){for(let y=3;y<TH-2;y+=4){x.fillStyle=b;x.fillRect(c*CW,y,CW,1);for(let X=(y>>2)%2?0:4;X<CW;X+=8)x.fillRect(c*CW+X,y,1,4)}}
   else if(k===2){x.fillStyle='#2f7fd1';x.fillRect(c*CW,20,CW,3);x.fillStyle='#3aa655';x.fillRect(c*CW+7,9,2,12);x.fillRect(c*CW+3,8,10,2);x.fillRect(c*CW+4,6,3,2);x.fillRect(c*CW+10,6,3,2);x.fillStyle='#e8372c';x.fillRect(c*CW+2,12,3,1)}
   else for(const [px,py,pc] of [[2,7,'#ffffff'],[9,9,'#e8372c'],[5,17,'#f6d34a']]){x.fillStyle=pc;x.fillRect(c*CW+px,py,5,7);x.fillStyle='#2a2730';x.fillRect(c*CW+px+1,py+1,3,1);x.fillRect(c*CW+px+1,py+3,2,1)}});
 });
 tex.wrapS=THREE.ClampToEdgeWrapping;tex.wrapT=THREE.RepeatWrapping;
 const P=[],U=[],uc=(c,f)=>(c*CW+.5+f*(CW-1))/(NC*CW);
 const quad=(a,b,c,d,col,v0,v1)=>{const q=[[a,0,v0],[b,1,v0],[c,0,v1],[d,1,v1]];for(const k of [0,1,2,2,1,3]){P.push(...q[k][0]);U.push(uc(col,q[k][1]),q[k][2])}};
 const bOnly=(x,z,r)=>{const c=ISL.circ;ISL.circ=null;const v=pushOutB(x,z,r);ISL.circ=c;return v},W=1.8,KH=.16,STEP=3,L={named:[],planter:[],signs:[[],[],[],[]],awn:[[],[],[]],grate:[]};let walls=0,pave=0;
 const G=(x,z)=>Math.max(islandH(x,z),.2);
 D.roads.forEach((r,ri)=>{if(!BIG[r.c]||r.p[1]<-3600)return;const hw=HW[r.c],striped=r.c!=='tertiary',p=r.p;
  for(const side of [1,-1]){let wallRun=-1,wcol=4,v=0;
   for(let i=0;i<p.length/2-1;i++){const x1=p[2*i],z1=-p[2*i+1],x2=p[2*i+2],z2=-p[2*i+3],dx=x2-x1,dz=z2-z1,Ls=Math.hypot(dx,dz);if(Ls<.5)continue;
    const tx=dx/Ls,tz=dz/Ls,nx=-tz*side,nz=tx*side,n=Math.max(1,Math.round(Ls/STEP));
    for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n,ax=x1+dx*a,az=z1+dz*a,bx=x1+dx*b,bz=z1+dz*b,mx=(ax+bx)/2,mz=(az+bz)/2,sl=Ls/n;
     const cx=mx+nx*(hw+W/2),cz=mz+nz*(hw+W/2);
     if(islandElev(cx,cz)<.25||crossing(cx,cz,ri,tx,tz)||crossing(cx-tx*sl*.35,cz-tz*sl*.35,ri,tx,tz)||crossing(cx+tx*sl*.35,cz+tz*sl*.35,ri,tx,tz)){wallRun=-1;v+=sl/8;continue}
     const ya=G(ax,az)+.16,yb=G(bx,bz)+.16,ta=ya+KH,tb=yb+KH,o0=hw,o1=hw+W;
     const A=[ax+nx*o0,ta,az+nz*o0],Bq=[ax+nx*o1,ta,az+nz*o1],C=[bx+nx*o0,tb,bz+nz*o0],Dq=[bx+nx*o1,tb,bz+nz*o1];
     const v0=v/(TH/8),v1=(v+sl)/(TH/8);
     quad(A,Bq,C,Dq,R()<.06?1:0,v0,v1);roadSegs([ax+nx*(hw+W/2),-(az+nz*(hw+W/2)),bx+nx*(hw+W/2),-(bz+nz*(hw+W/2))],W/2,.32);
     quad([ax+nx*o0,ya-.05,az+nz*o0],A,[bx+nx*o0,yb-.05,bz+nz*o0],C,striped?2:3,v0*2,v1*2);quad([ax+nx*o1,ya-.3,az+nz*o1],Bq,[bx+nx*o1,yb-.3,bz+nz*o1],Dq,3,v0*2,v1*2);
     pave++;
     // behind the pavement: a shopfront, an empty lot behind a wall, or nothing
     const bk=hw+W,fx=mx+nx*(bk+1.2),fz=mz+nz*(bk+1.2);
     if(bOnly(fx,fz,1.2)){wallRun=-1;
      if(k%2===0){let f=bk+.4;while(f<bk+7&&!bOnly(mx+nx*f,mz+nz*f,.05))f+=.4;
       if(f<bk+7){const sx=mx+nx*(f-.1),sz=mz+nz*(f-.1),yaw=Math.atan2(nx,nz),gy=G(sx,sz);
        if(R()<.55){const c=Math.floor(R()*4),name=nearestName(D,sx,sz,18);L.signs[c].push([sx,gy+3.1,sz,yaw]);if(name)L.named.push({c,name,x:sx,y:gy+3.1,z:sz,yaw})}
        if(R()<.4)L.awn[Math.floor(R()*3)].push([sx,gy+2.6,sz,yaw]);
        if(R()<.35&&f>bk+1.4){const px=mx+nx*(bk+.5),pz=mz+nz*(bk+.5);L.planter.push([px,G(px,pz)+.32,pz,yaw])}}}}
     else if(r.c!=='tertiary'&&!pushOutB(mx+nx*(bk+6),mz+nz*(bk+6),4)&&islandElev(mx+nx*(bk+6),mz+nz*(bk+6))>.3){
      if(wallRun<0){wallRun=0;wcol=4+Math.floor(R()*4)}
      if(R()<.08){wallRun=-1;v+=sl/8;continue}   // a gate
      const wo=bk+.25,wy0=G(ax+nx*wo,az+nz*wo),wy1=G(bx+nx*wo,bz+nz*wo),h=1.9;
      const a0=[ax+nx*wo,wy0,az+nz*wo],b0=[bx+nx*wo,wy1,bz+nz*wo],a1=[a0[0],wy0+h,a0[2]],b1=[b0[0],wy1+h,b0[2]];
      const vv0=v/3,vv1=(v+sl)/3;   // wall texture: one 16 px column = 3 m along
      // face towards the road, back face, and the top
      for(const off of [0,.2]){const s0=[a0[0]+nx*off,a0[1],a0[2]+nz*off],s1=[b0[0]+nx*off,b0[1],b0[2]+nz*off],t0=[s0[0],a1[1],s0[2]],t1=[s1[0],b1[1],s1[2]];
       const q=[[s0,0,0],[s1,1,0],[t0,0,1],[t1,1,1]];for(const kk of [0,1,2,2,1,3]){P.push(...q[kk][0]);U.push(uc(wcol,q[kk][1]),q[kk][2]*(TH/TH))}}
      {const t0=[a1[0],a1[1],a1[2]],t1=[b1[0],b1[1],b1[2]],u0=[a1[0]+nx*.2,a1[1],a1[2]+nz*.2],u1=[b1[0]+nx*.2,b1[1],b1[2]+nz*.2];const q=[[t0,0,0],[t1,1,0],[u0,0,.06],[u1,1,.06]];for(const kk of [0,1,2,2,1,3]){P.push(...q[kk][0]);U.push(uc(wcol,q[kk][1]),q[kk][2])}}
      for(let k2=0,m2=Math.max(1,Math.ceil(sl/.6));k2<=m2;k2++){const s=sl*k2/m2;addCirc(ax+nx*(wo+.1)+tx*s,az+nz*(wo+.1)+tz*s,.3)}
      walls++;wallRun++}
     else wallRun=-1;
     v+=sl}}}});
 /* 2.34: no pavement and no walls in the middle of the Outpost Roundabout: the monument stands there (MONU, map/landmarks.js) */
 {let w=0;for(let i=0;i<P.length;i+=9){if(Math.hypot((P[i]+P[i+3]+P[i+6])/3-MONU[0],(P[i+2]+P[i+5]+P[i+8])/3-MONU[1])<4.3)continue;const u=i/3*2;if(w!==i){for(let k=0;k<9;k++)P[w+k]=P[i+k];for(let k=0;k<6;k++)U[w/3*2+k]=U[u+k]}w+=9}P.length=w;U.length=w/3*2}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,toon({map:tex,side:THREE.DoubleSide}));mesh.receiveShadow=true;mesh.castShadow=true;scene.add(mesh);
 // shopfront kits
 const SIGN=['#e8372c','#2f7fd1','#f6d34a','#3aa655'];
 SIGN.forEach((c,i)=>place(kit([[B(3.2,.9,.18),c,[0,0,-.09]],[B(2.4,.28,.2),i===2?'#2a2730':WHITE,[0,.05,-.1]],[B(3.3,.08,.2),'#e9e5dc',[0,-.47,-.1]]]),L.signs[i]));
 // the shop's real name over the white bar, on the street face
 const nmd=nameSigns(L.named.map(q=>{const fx=-Math.sin(q.yaw),fz=-Math.cos(q.yaw);return{x:q.x+fx*.215,y:q.y+.05,z:q.z+fz*.215,tx:Math.cos(q.yaw),tz:-Math.sin(q.yaw),w:3,h:.6,name:q.name,bg:SIGN[q.c],fg:q.c===2?'#2a2730':'#fff'}}));
 ['#e8372c','#2f7fd1','#3aa655'].forEach((c,i)=>place(kit([[B(3.4,.06,1.5),c,[0,0,-.7],[.32,0,0]],[B(3.4,.3,.04),WHITE,[0,-.38,-1.42]],[B(.05,.05,1.5),'#6d6a72',[-1.6,-.12,-.7],[.32,0,0]],[B(.05,.05,1.5),'#6d6a72',[1.6,-.12,-.7],[.32,0,0]]]),L.awn[i]));
 place(kit([[B(1.4,.62,.6),'#c9c3ba',[0,0,0]],[B(1.3,.06,.5),'#5a3a24',[0,.3,0]],[CY(.06,.08,1.2,5),'#7f8a4a',[0,.9,0]],[B(1,.05,.3),'#6aae40',[.35,1.5,0],[0,0,.5]],[B(1,.05,.3),'#7cc04a',[-.35,1.5,0],[0,0,-.5]]]),L.planter);
 L.planter.forEach(q=>addCirc(q[0],q[2],.6,1));
 ISL.counts.street={pavement:pave,walls,signs:L.signs.flat().length,namedSigns:nmd,awnings:L.awn.flat().length,planters:L.planter.length};
}
