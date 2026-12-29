// Known places: Willy's Rock, the church, CityMall, the BORACAY letters, the ferris wheel, Mount Luho, Crocodile Island and more.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0230 signTex, findLandmarkBuildings, frameOf, LMM, lmMesh, prism, buildLandmarks
function signTex(text,bg,fg,w,h){return texCanvas(w||128,h||32,(x,W,Hh)=>{x.fillStyle=bg;x.fillRect(0,0,W,Hh);x.fillStyle=fg;x.font='bold '+Math.floor(Hh*.62)+'px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,W/2,Hh/2+1)})}
function findLandmarkBuildings(D){
 const cen=p=>{let x=0,y=0;const n=p.length/2;for(let i=0;i<n;i++){x+=p[2*i];y+=p[2*i+1]}return[x/n,y/n]},size=p=>{const xs=p.filter((_,i)=>i%2===0),ys=p.filter((_,i)=>i%2);return Math.min(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))};
 const near=(X,Y,minSize)=>{let best=-1,bd=60;D.buildings.forEach((b,i)=>{const c=cen(b.p),d=Math.hypot(c[0]-X,c[1]-Y);if(d<bd&&size(b.p)>=minSize){bd=d;best=i}});return best};
 const church=D.buildings.findIndex(b=>b.n==='Holy Rosary Parish Church');
 return{church,mall:near(-1023,732,25)};
}
// oriented box of a footprint (three.js coords), with +x pointing at the nearest road
function frameOf(D,p,longDepth){
 const n=p.length/2;let best=null;
 for(let i=0;i<n;i++){const j=(i+1)%n,a=Math.atan2(-(p[2*j+1]-p[2*i+1]),p[2*j]-p[2*i]),ux=Math.cos(a),uz=Math.sin(a);
  let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let k=0;k<n;k++){const x=p[2*k],z=-p[2*k+1],u=x*ux+z*uz,v=-x*uz+z*ux;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
  const ar=(u1-u0)*(v1-v0);if(!best||ar<best.ar)best={ar,ux,uz,u:(u0+u1)/2,v:(v0+v1)/2,L:u1-u0,W:v1-v0}}
 const cx=best.u*best.ux-best.v*best.uz,cz=best.u*best.uz+best.v*best.ux;
 let rx=0,rz=0,rd=1e9;for(const r of D.roads){if(!['primary','secondary','tertiary','residential','unclassified'].includes(r.c))continue;for(let i=0;i<r.p.length/2;i++){const x=r.p[2*i],z=-r.p[2*i+1],d=Math.hypot(x-cx,z-cz);if(d<rd){rd=d;rx=x;rz=z}}}
 const dx=rx-cx,dz=rz-cz,alongU=longDepth?best.L>=best.W:Math.abs(dx*best.ux+dz*best.uz)>=Math.abs(-dx*best.uz+dz*best.ux);
 let fx,fz,depth,width;if(alongU){const s=Math.sign(dx*best.ux+dz*best.uz)||1;fx=best.ux*s;fz=best.uz*s;depth=best.L;width=best.W}else{const s=Math.sign(-dx*best.uz+dz*best.ux)||1;fx=-best.uz*s;fz=best.ux*s;depth=best.W;width=best.L}
 return{cx,cz,yaw:Math.atan2(-fz,fx),depth,width};
}
const LMM={};function lmMesh(geo,col,pos,rot,out){const m=new THREE.Mesh(geo,LMM[col]||(LMM[col]=toon({color:col,side:THREE.DoubleSide})));if(pos)m.position.set(...pos);if(rot)m.rotation.set(...rot);m.castShadow=m.receiveShadow=true;if(out!==false)outline(m,20);return m}
function prism(len,w,rise){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,rise);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});g.translate(0,0,-len/2);g.rotateY(Math.PI/2);return g}
function buildLandmarks(D,LMB){
 const add=(g,x,z,yaw,y)=>{g.position.set(x,y==null?Math.max(islandH(x,z),.3):y,z);g.rotation.y=yaw;scene.add(g);return g};
 // Holy Rosary Parish, Balabag: yellow church, a big pointed mosaic gable over a four-column porch
 if(LMB.church>=0){const F=frameOf(D,D.buildings[LMB.church].p,true),g=new THREE.Group(),d=Math.max(F.depth,14),w=Math.max(F.width,9);
  g.add(lmMesh(B(d,7,w),'#e8c35a',[0,3.5,0]));
  g.add(lmMesh(prism(d+1,w+1.4,3.2),'#7d8590',[0,7,0]));
  for(let x=-d/2+2.5;x<d/2-2;x+=3.4)for(const s of [1,-1])g.add(lmMesh(B(1.1,2.6,.1),'#4a6fb0',[x,3.6,s*(w/2+.03)],null,false));
  const star=(sc,col,z)=>{const s=new THREE.Shape(),k=w*.62*sc,pts=[[-1.35,0],[-.6,.18],[-.95,.42],[-.3,.38],[0,1],[.3,.38],[.95,.42],[.6,.18],[1.35,0]];s.moveTo(pts[0][0]*k,7+pts[0][1]*7*sc);for(const q of pts.slice(1))s.lineTo(q[0]*k,7+q[1]*7*sc);s.lineTo(pts[0][0]*k,7);
   const m=lmMesh(new THREE.ExtrudeGeometry(s,{depth:.35,bevelEnabled:false}),col,[d/2+z,0,0],[0,Math.PI/2,0]);return m};
  g.add(star(1,'#d8cfae',.05));g.add(star(.72,'#e8a04a',.25));g.add(star(.42,'#f4f1ea',.45));
  g.add(lmMesh(B(.35,7,w),'#e8c35a',[d/2+.1,3.5,0]));
  for(const z of [-.36,-.12,.12,.36])g.add(lmMesh(B(.7,4.2,.7),'#f1e7c8',[d/2+3,2.1,z*w*1.3]));
  g.add(lmMesh(B(3.6,.45,w*1.05),'#f1e7c8',[d/2+1.7,4.4,0]));
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(w*.8,.7),new THREE.MeshBasicMaterial({map:signTex('HOLY ROSARY PARISH','#f1e7c8','#5a3a22',256,32)}));sign.position.set(d/2+3.52,4.4,0);sign.rotation.y=Math.PI/2;g.add(sign);
  g.add(lmMesh(B(2,.3,w*.7),'#cfc6b4',[d/2+4.6,.15,0]),lmMesh(B(1.2,.6,w*.7),'#cfc6b4',[d/2+3.9,.3,0]));
  g.add(lmMesh(B(.1,2.6,2.4),'#5a3a22',[d/2+.3,1.3,0],null,false));
  add(g,F.cx,F.cz,F.yaw)}
 // CityMall: white two-storey block, red ground-floor panels, a big angled canopy and wide front steps
 if(LMB.mall>=0){const F=frameOf(D,D.buildings[LMB.mall].p),g=new THREE.Group(),d=F.depth,w=F.width;
  g.add(lmMesh(B(d,11,w),'#e7e7e2',[0,5.5,0]));
  g.add(lmMesh(B(d+.2,1.4,w+.2),'#c8322b',[0,3.4,0],null,false));
  g.add(lmMesh(B(.2,3,w*.3),'#2c3a55',[d/2+.05,1.6,0],null,false));
  for(const s of [1,-1])g.add(lmMesh(B(.2,2.2,w*.28),'#c8322b',[d/2+.05,1.6,s*w*.3],null,false));
  g.add(lmMesh(B(.2,3.4,w*.55),'#36445f',[d/2+.06,7.2,0],null,false));
  g.add(lmMesh(B(7,.35,w+3),'#b9bec6',[d/2+2.6,12.2,0],[0,0,.2]));
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(w*.5,1.8),new THREE.MeshBasicMaterial({map:signTex('CityMall','#f4f1ea','#c8322b',192,40)}));sign.position.set(d/2+.2,9.7,0);sign.rotation.y=Math.PI/2;g.add(sign);
  for(let i=0;i<5;i++)g.add(lmMesh(B(1,.3*(i+1),w*.45),'#cfcac0',[d/2+5.2-i*.9,.15*(i+1),0],null,false));
  add(g,F.cx,F.cz,F.yaw)}
 // Willy's Rock: dark volcanic rocks with trees on top, a stone platform and the Virgin Mary in a blue niche
 {const x=-1243,z=483,g=new THREE.Group();
  /* from photos: a long low shelf of dark pitted coral rock, two tall mushroom stacks with scrubby trees on top, and at the
     beach end a stone block with a pebble-faced platform, knobbly grey concrete railings, a curving stair down to the sand,
     a cave under the overhang, a palm and a lamp pole, and the white-arched blue niche with the praying Virgin and flowers */
  const RK='#575049',RK2='#6a645a',CON='#8a857c';
  /* craggy coral limestone: every vertex pushed in or out at random so the faces go jagged and pitted, like the close-up photos */
  let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const crag=r=>{const G=new THREE.IcosahedronGeometry(r,2),P=G.attributes.position,keep={};for(let i=0;i<P.count;i++){const k=P.getX(i).toFixed(3)+','+P.getY(i).toFixed(3)+','+P.getZ(i).toFixed(3);const f=keep[k]||(keep[k]=.72+rnd()*.5);P.setXYZ(i,P.getX(i)*f,P.getY(i)*f,P.getZ(i)*f)}G.computeVertexNormals();return G};
  const rock=(r,px,py,pz,sx,sy,sz,c)=>{const m=lmMesh(crag(r),c||RK,[px,py,pz]);m.scale.set(sx,sy,sz);m.rotation.set(px*.3,px,pz*.2);g.add(m);return m};
  for(let i=0;i<7;i++)rock(2.2,-14+i*3.6,.6,(i%2-.5)*1.4,1.5,.45,1.2,i%2?RK:RK2);          /* the low shelf */
  rock(2.6,-9,3.4,0,.7,1.25,.7);rock(1.9,-9.4,6.2,.2,1.3,.7,1.2);                              /* stack 1 */
  rock(2.8,-3.5,3.6,.3,.75,1.2,.75);rock(2.3,-3.3,6.3,.3,1.35,.6,1.25);                         /* stack 2 */
  for(const [ax,az,ar] of [[-9,0,2],[-3.5,.3,2.2],[-14,0,2.4],[-6,0,2.6],[1,0,2.4]]){const a=lmMesh(CY(ar*1.15,ar*1.3,.5,10),'#5f7a3a',[ax,.25,az],null,false);g.add(a)}   /* green weed round the waterline */
  const bt=lmMesh(CY(.09,.09,.5,6),'#9ad0e8',[-8.4,3.2,1.7],[0,0,1.2],false);g.add(bt);   /* a plastic bottle someone wedged in a hole */
  const tr=(px,py,pz,s)=>{const t=new THREE.Mesh(M.trees[0],kitMat);t.position.set(px,py,pz);t.scale.setScalar(s);g.add(t)};tr(-9.6,7,0,.5);tr(-3.3,7.2,.4,.6);
  rock(3.4,3,2,0,1.25,.75,1.1,RK2);g.add(lmMesh(B(6.4,3.2,5),'#77726a',[3.4,4.4,0]));          /* the shrine block */
  g.add(lmMesh(B(6.6,.25,5.2),'#5e5a55',[3.4,6.1,0]));
  const rail=(x0,z0,x1,z1,y)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(2,Math.round(L/1.1));const r=lmMesh(CY(.13,.13,L,6),CON,[(x0+x1)/2,y+.9,(z0+z1)/2],[0,0,0],false);r.rotation.set(Math.PI/2,0,0);r.rotation.order='YXZ';r.rotation.y=Math.atan2(x1-x0,z1-z0);g.add(r);
   for(let i=0;i<=n;i++){const t=i/n;g.add(lmMesh(CY(.11,.15,.95,6),CON,[x0+(x1-x0)*t,y+.45,z0+(z1-z0)*t],null,false))}};
  rail(.3,-2.5,6.5,-2.5,6.2);rail(.3,-2.5,.3,2.5,6.2);rail(.3,2.5,4.5,2.5,6.2);
  for(let i=0;i<9;i++){const a=i/8*1.4,sx=6.9+Math.sin(a)*1.6,sz=1.2+i*.55;g.add(lmMesh(CY(.75,.85,.32,8),'#9a948a',[sx,5.9-i*.66,sz],null,false));if(i%2===0)g.add(lmMesh(CY(.1,.13,1,6),CON,[sx+.8,6.4-i*.66,sz],null,false))}
  g.add(lmMesh(B(1.6,1.8,.1),'#1a1614',[3.6,1.1,2.55]));                                       /* the cave mouth */
  g.add(lmMesh(B(2.2,3.4,1.3),'#f4f2ec',[4.6,7.9,-1.6]));g.add(lmMesh(CY(1.1,1.1,1.3,12,1,false,0,Math.PI),'#f4f2ec',[4.6,9.6,-1.6],[Math.PI/2,0,Math.PI/2]));
  g.add(lmMesh(B(1.5,2.8,.2),'#2f62b8',[4.6,8,-1]));g.add(lmMesh(CY(.75,.75,.2,12,1,false,0,Math.PI),'#2f62b8',[4.6,9.4,-1],[Math.PI/2,0,Math.PI/2]));
  g.add(lmMesh(CY(.22,.4,1.7,8),'#f4f2ec',[4.6,7.6,-.75],null,false));g.add(lmMesh(B(.16,1,.06),'#3f78d8',[4.6,7.4,-.5],null,false));g.add(lmMesh(ICO(.19),'#f0dcc4',[4.6,8.6,-.75],null,false));g.add(lmMesh(CY(.2,.24,.4,8),'#f4f2ec',[4.6,8.72,-.8],null,false));
  for(const [dx,c] of [[-.6,'#f4f0d8'],[0,'#e8d050'],[.6,'#f4f0d8']])g.add(lmMesh(ICO(.3),c,[4.6+dx,6.6,-.6],null,false));
  const p=new THREE.Mesh(M.palms[1],kitMat);p.position.set(1.8,6.1,-1.2);p.scale.setScalar(.7);g.add(p);
  g.add(lmMesh(CY(.06,.08,5,6),'#9aa0a4',[2.6,8.6,-.6],null,false));g.add(lmMesh(B(.7,.08,.4),'#c8d0d4',[2.9,11.1,-.6],null,false));
  add(g,x,z,0.4,Math.max(islandH(x,z),-.6));for(const [ox,r] of [[-12,3],[-9,3],[-3.5,3.4],[2,3.4],[5,3.4]])addCirc(x+ox*Math.cos(.4),z-ox*Math.sin(.4),r)}
 // D'Mall: a thatched entrance arch on D'mall Avenue and stone planters with trees down the lanes
 {const peds=D.roads.filter(r=>r.c==='pedestrian'&&Math.hypot(r.p[0]+416,r.p[1]+1046)<300);
  let best=null,bd=1e9;
  for(const r of peds)for(const end of [0,r.p.length/2-1]){const x=r.p[2*end],y=r.p[2*end+1];for(const m of D.roads){if(!['secondary','primary','tertiary'].includes(m.c))continue;for(let i=0;i<m.p.length/2;i++){const d=Math.hypot(m.p[2*i]-x,m.p[2*i+1]-y);if(d<bd){bd=d;const o=end?end-1:1;best={x,z:-y,dx:r.p[2*o]-x,dz:-(r.p[2*o+1]-y)}}}}}
  if(best&&bd<40){const g=new THREE.Group(),yaw=Math.atan2(-best.dz,best.dx);
   for(const s of [1,-1])g.add(lmMesh(B(.8,4.6,.8),'#6b4b2e',[0,2.3,s*3.4]));
   g.add(lmMesh(B(1.2,.5,8.4),'#6b4b2e',[0,4.6,0]));g.add(lmMesh(prism(1.8,9.4,2.6),'#a07d45',[0,4.85,0],[0,Math.PI/2,0]));
   const sign=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.1),new THREE.MeshBasicMaterial({map:signTex("D'MALL",'#f4f1ea','#c8322b',128,32),side:THREE.DoubleSide}));sign.position.set(.65,4,0);sign.rotation.y=Math.PI/2;g.add(sign);
   const L=Math.hypot(best.dx,best.dz)||1,ax=best.x+best.dx/L*4,az=best.z+best.dz/L*4;add(g,ax,az,yaw);addCirc(ax-best.dz/L*3.4,az+best.dx/L*3.4,.5);addCirc(ax+best.dz/L*3.4,az-best.dx/L*3.4,.5)}
}
 // Henann resorts: dark-roofed poolside cabanas round the pools
 {const cab=kit([[new THREE.ConeGeometry(2.3,1.4,4),'#3b2f2a',[0,3.1,0],[0,Math.PI/4,0]],...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[CY(.08,.08,2.4),'#f4f1ea',[a*1.3,1.2,b*1.3]]),[B(2.2,.45,2.2),'#f4f1ea',[0,.25,0]]]),list=[];
  const H0=ISL.resorts||[];
  for(const a of D.areas){if(a.k!=='pool')continue;const p=a.p,n=p.length/2;let cx=0,cy=0;for(let i=0;i<n;i++){cx+=p[2*i];cy+=p[2*i+1]}cx/=n;cy/=n;
   if(!H0.some(h=>Math.hypot(h[0]-cx,h[1]-cy)<160))continue;let carry=4;
   for(let i=0;i<n;i++){const j=(i+1)%n,x1=p[2*i],y1=p[2*i+1],x2=p[2*j],y2=p[2*j+1],Ls=Math.hypot(x2-x1,y2-y1);let s=carry;
    while(s<Ls){const ex=(x2-x1)/Ls,ey=(y2-y1)/Ls,x=x1+ex*s+ey*3.4*(Math.sign((x1-cx)*ey-(y1-cy)*ex)||1),y=y1+ey*s-ex*3.4*(Math.sign((x1-cx)*ey-(y1-cy)*ex)||1),z=-y;
     if(!pushOutB(x,z,1.5)&&islandElev(x,z)>.3){list.push([x,Math.max(islandH(x,z),.3),z,0]);addCirc(x,z,1.2)}s+=13}carry=s-Ls}}
  place(cab,list);ISL.counts.cabanas=list.length}
}
//@@ 0430 notes on ROCKW
/* ROCKW: Willy's Rock can be climbed: walk up the curving stone stair from the sand to the railed shrine platform on top.
   The steps and the platform are walkable surfaces in the rock's own frame (origin -1243,483, turned .4); while you are on
   them the rock's collision rings are ignored, and the railings and the platform edge hold you in. */
//@@ 0490 ROCKW
/* prone aiming is off for now (Kareem): the sniper rifle is an ordinary gun */
var ROCKW={X:-1243,Z:483,A:.4,on:false,y:0,y0:null,
 loc(x,z){const c=Math.cos(this.A),s=Math.sin(this.A),dx=x-this.X,dz=z-this.Z;return [dx*c-dz*s,dx*s+dz*c]},
 h(x,z){if(Math.abs(x-this.X)>20||Math.abs(z-this.Z)>20)return null;if(this.y0==null)this.y0=Math.max(islandH(this.X,this.Z),-.6);
  const [lx,lz]=this.loc(x,z);let b=null;
  if(lx>.55&&lx<6.6&&lz>-2.25&&lz<2.25)b=6.23;
  if(lx>4.5&&lx<6.9&&lz>=2.25&&lz<2.6)b=6.23;
  for(let i=0;i<9;i++){const a=i/8*1.4,sx=6.9+Math.sin(a)*1.6,sz=1.2+i*.55;if(Math.hypot(lx-sx,lz-sz)<.95){const t=6.06-i*.66;if(b==null||t>b)b=t}}
  return b==null?null:this.y0+b},
 /* true when the rock handled this step (moved you or held you) */
 move(p,dx,dz){const nx=p.x+dx,nz=p.z+dz;if(Math.abs(nx-this.X)>20||Math.abs(nz-this.Z)>20){this.on=false;return false}
  const cur=this.on?this.y:heightAt(p.x,p.z),hn=this.h(nx,nz);
  if(hn!=null&&hn-cur<(this.on?.8:1.75)&&(this.on||hn-cur>-.8)){p.x=nx;p.z=nz;if(!this.on){toast("Climbing Willy's Rock",1.6);this.cy=null}this.on=true;this.y=hn;return true}
  if(!this.on)return false;
  if(hn==null&&this.y-this.y0<1.6){this.on=false;return false}
  for(const [ax,az] of [[dx,0],[0,dz]]){const h2=this.h(p.x+ax,p.z+az);if(h2!=null&&Math.abs(h2-this.y)<.8){p.x+=ax;p.z+=az;this.y=h2;break}}
  return true},
 py(p,dt,g){if(!this.on)return g;if(Math.abs(p.x-this.X)>20||Math.abs(p.z-this.Z)>20){this.on=false;return g}if(this.cy==null||Math.abs(this.cy-this.y)>3)this.cy=g;this.cy+=(this.y-this.cy)*Math.min(1,dt*14);return this.cy}};
//@@ 0730 LM, lmXZ, lmDM, lmClear, lmFind, lmB, lmC, lmR, lmS, lmStick, lmPalm, LM_GLYPH, lmGlyph, lmPut, lmInit, …
// ---------- landmarks from the Street View session: I ♥ BORACAY letters, leaning palm, Cujo's Keyhole arch, Mt Luho view deck,
// Crocodile Island, D'Mall ferris wheel / gazebo / fountain / banyan, boat station markers, Station 0 cliff path, Bat Cave,
// D'Talipapa market sheds, Diniwid grotto, a pirate beach bar, the mangrove boardwalk, Station 1 sandcastles, Puka shell stalls ----------
// Positions come from that session's lat/lon, mapped with a fit on the map's own point labels (boat stations, Willy's Rock,
// Mt Luho, Puka Beach: under 6 m off); each piece then slides to the nearest spot clear of roads and buildings.
var MONU=[736.3,2647];   /* the middle of the Outpost Roundabout */
var LM={on:false,list:[],tris:0,draws:0,wheel:null,ms:0};
function lmXZ(lat,lon){const u=(lon-121.925)*1e4,v=(lat-11.965)*1e4;return[10.874*u+.0272*v-543.58,-.0894*u-11.0688*v+827.64]}
function lmDM(e,n){return lmXZ(11.9628+n/111320,121.926+e/(111320*Math.cos(11.9628*Math.PI/180)))}
function lmClear(x,z,r,mode){if(ISL.roadClr(x,-z)<r+1.5||pushOutB(x,z,r))return false;const e=islandElev(x,z);return mode==='land'?e>.3:mode==='shore'?e>-1.5:true}
function lmFind(x,z,r,mode,far){if(lmClear(x,z,r,mode))return[x,z,0];for(let d=3;d<=(far||45);d+=3){const n=Math.ceil(d*2.2);for(let i=0;i<n;i++){const a=i/n*6.283,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(lmClear(px,pz,r,mode))return[px,pz,d]}}return null}
// parts: [geo,col,[x,y,z],[rx,ry,rz],[sx,sy,sz]] as kit() takes; helpers put boxes and cylinders on their base
const lmB=(w,h,d,c,x,y,z,ry,rx,rz)=>[new THREE.BoxGeometry(w,h,d),c,[x,y+h/2,z],[rx||0,ry||0,rz||0]];
const lmC=(r1,r2,h,c,x,y,z,s,rx,rz)=>[new THREE.CylinderGeometry(r1,r2,h,s||8),c,[x,y+h/2,z],[rx||0,0,rz||0]];
const lmR=(r,c,x,y,z,sx,sy,sz,ry)=>[new THREE.DodecahedronGeometry(r,0),c,[x,y,z],[.3,ry||0,.2],[sx||1,sy||1,sz||1]];
const lmS=(r,c,x,y,z,sx,sy,sz)=>[new THREE.IcosahedronGeometry(r,0),c,[x,y,z],[0,0,0],[sx||1,sy||1,sz||1]];
// a stick from a to b
function lmStick(a,b,r,c,s){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz),g=new THREE.CylinderGeometry(r,r,L,s||6);
 const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L)),e=new THREE.Euler().setFromQuaternion(q);
 return[g,c,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[e.x,e.y,e.z]]}
// a coconut palm: curved trunk leaning along local +x by lean (0..1.2 rad), fronds at the top
function lmPalm(P,x,z,h,lean,ry,seed){let px=x,py=0,pz=z;const n=6,ca=Math.cos(ry||0),sa=Math.sin(ry||0);
 for(let i=0;i<n;i++){const a=lean*(.35+.65*i/n),l=h/n,nx=px+Math.sin(a)*l*ca,ny=py+Math.cos(a)*l,nz=pz-Math.sin(a)*l*sa;P.push(lmStick([px,py,pz],[nx,ny,nz],.22-.012*i,'#8a7458',5));px=nx;py=ny;pz=nz}
 for(let k=0;k<7;k++){const a=k/7*6.283+(seed||0),d=2.6;P.push(lmStick([px,py,pz],[px+Math.cos(a)*d,py-.9-(k%2)*.4,pz+Math.sin(a)*d],.16,k%2?'#3f8a2c':'#2f7424',3))}
 P.push(lmS(.45,'#6b4a20',px,py-.3,pz))}
// 5x7 pixel glyphs for the letter sign and the station numbers
const LM_GLYPH={I:['11111','00100','00100','00100','00100','00100','11111'],H:['01010','11111','11111','11111','01110','00100','00000'],
 B:['11110','10001','10001','11110','10001','10001','11110'],O:['01110','10001','10001','10001','10001','10001','01110'],R:['11110','10001','10001','11110','10100','10010','10001'],
 A:['01110','10001','10001','11111','10001','10001','10001'],C:['01111','10000','10000','10000','10000','10000','01111'],Y:['10001','10001','01010','00100','00100','00100','00100'],
 1:['00100','01100','00100','00100','00100','00100','01110'],2:['01110','10001','00001','00110','01000','10000','11111'],3:['11110','00001','00001','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],V:['10001','10001','10001','10001','01010','01010','00100'],E:['11111','10000','10000','11110','10000','10000','11111']};
// tilt leans the letters back so they read from the overhead camera too
function lmGlyph(P,ch,c,x0,y0,z0,px,dep,tilt){const t=tilt||0,ct=Math.cos(t),st=Math.sin(t);const G=LM_GLYPH[ch];for(let r=0;r<7;r++){const row=G[r];let s=-1;for(let i=0;i<=5;i++){if(row[i]==='1'){if(s<0)s=i}else if(s>=0){const w=(i-s)*px;const h=(6.5-r)*px;P.push([new THREE.BoxGeometry(w,px,dep),c,[x0+s*px+w/2,y0+h*ct,z0-h*st],[-t,0,0]]);s=-1}}}}
function lmPut(name,parts,x,z,yaw,opt){opt=opt||{};const g=kit(parts);g.computeBoundingSphere();const m=new THREE.Mesh(g,kitMat);
 m.position.set(x,opt.y!=null?opt.y:Math.max(0,islandH(x,z)),z);m.rotation.y=yaw||0;m.castShadow=m.receiveShadow=true;if(!opt.plain)outline(m,35);m.matrixAutoUpdate=false;m.updateMatrix();scene.add(m);
 const c=Math.cos(yaw||0),s=Math.sin(yaw||0);for(const [lx,lz,r,low] of (opt.col||[])){addCirc(x+lx*c+lz*s,z-lx*s+lz*c,r,low)}
 const tris=g.attributes.position.count/3;LM.tris+=tris;LM.draws+=2;LM.list.push({n:name,x:Math.round(x),z:Math.round(z),tris,moved:opt.moved||0});
 if(opt.label)MAP.labels.push({n:opt.label,x,z});return m}
function lmInit(){if(LM.on)return;LM.on=true;const t0=performance.now(),seaYaw=b=>Math.atan2(Math.sin(b*Math.PI/180),-Math.cos(b*Math.PI/180)),leanYaw=b=>Math.atan2(Math.cos(b*Math.PI/180),Math.sin(b*Math.PI/180));
 // seaYaw(b): local +z points along compass bearing b; leanYaw(b): local +x does
 /* lmClear: fell (hide) the generated trees within r of x,z, the way a car topples one, so a landmark stands on its own */
 const lmClearTrees=(x,z,r)=>{let n=0;if(typeof TREES3D==='undefined'||!TREES3D.ready){(LM.clearQ||(LM.clearQ=[])).push([x,z,r]);return 0}treesNear(x,z,r,i=>{const t=TREES[i];if(t.down)return;t.down=1;n++;
   if(t.sg){const a=t.sg.attributes.iSize;a.array[t.si*3]=0;a.array[t.si*3+1]=0;a.needsUpdate=true}
   const C=ISL.circ;for(let a=Math.floor((t[1]-1)/32);a<=Math.floor((t[1]+1)/32);a++)for(let b=Math.floor((t[3]-1)/32);b<=Math.floor((t[3]+1)/32);b++){const L=C.get(a*100000+b);if(L)for(const c of L)if(c[0]===t[1]&&c[1]===t[3])c[2]=-100}});
  if(n)TREES3D.dirty=true;return n};LM.clr=lmClearTrees;
 /* the yaw that turns local +z towards the lowest ground (the sea) round x,z */
 const toSea=(x,z,R)=>{let best=0,be=1e9;for(let k=0;k<24;k++){const a=k/24*6.283,e=islandElev(x+Math.sin(a)*(R||30),z+Math.cos(a)*(R||30));if(e<be){be=e;best=a}}return best};
 const go=(name,lat,lon,r,mode,fn,far)=>{const p=Array.isArray(lat)?lat:lmXZ(lat,lon),f=lmFind(p[0],p[1],r,mode,far);if(!f){LM.list.push({n:name,skip:'no clear spot'});return}try{fn(f[0],f[1],f[2])}catch(e){console.warn('lm '+name,e);LM.list.push({n:name,skip:String(e)})}};
 // 2.34 (bug #45): the monument in the middle of the Outpost Roundabout, Manoc-Manoc: a round planter, polished steel ribs swelling and
 // closing like a lantern, a dark band with the island's name on four sides, and a sun over the waves on top that reads from every road
 try{const [x,z]=MONU,P=[],T=[],near=(a,b,r)=>Math.hypot(a-x,b-z)<r;
  for(const L of ISL.circ.values())for(let i=L.length-1;i>=0;i--)if(near(L[i][0],L[i][1],4.3))L.splice(i,1);
  for(const L of RSEG.values())for(let i=L.length-1;i>=0;i--)if(L[i][5]===.32&&near(L[i][0],L[i][1],4.3)&&near(L[i][2],L[i][3],4.3))L.splice(i,1);
  P.push(lmC(2,2.06,.62,'#a9a59c',0,-.1,0,24),lmC(2.1,2.1,.14,'#f3f1ea',0,.5,0,24),lmC(1.82,1.82,.1,'#6b4d33',0,.56,0,20));
  for(let k=0;k<11;k++){const a=k*2.4,r=.35+(k%4)*.4;P.push(lmS(.34+(k%3)*.05,['#4f9a35','#3c8330','#68ad3f'][k%3],Math.cos(a)*r,.72,Math.sin(a)*r,1,.7,1))}
  for(let k=0;k<12;k++){const a=k/12*6.283+.2;P.push(lmS(.13,['#e23b5a','#f6c22e','#f07aa8'][k%3],Math.cos(a)*1.66,.78,Math.sin(a)*1.66))}
  /* the ribs: a flat polished bar bent along the profile; bright outside, darker on its edges */
  const pr=new THREE.CatmullRomCurve3([[1.12,.5],[1.42,1.45],[1.46,2.35],[1.2,3.35],[.82,4.3],[.66,5.05]].map(q=>new THREE.Vector3(q[0],q[1],0))).getPoints(12),F=[[],[]];
  for(let k=0;k<8;k++){const a=k/8*6.283+.39,c=Math.cos(a),s=Math.sin(a),pt=(q,d,w)=>[(q.x+d)*c-w*s,q.y,(q.x+d)*s+w*c];
   for(let i=0;i<12;i++){const A=pr[i],B2=pr[i+1],w0=.17-.005*i,w1=w0-.005,o=[pt(A,.05,-w0),pt(A,.05,w0),pt(A,-.05,w0),pt(A,-.05,-w0)],p=[pt(B2,.05,-w1),pt(B2,.05,w1),pt(B2,-.05,w1),pt(B2,-.05,-w1)];
    for(let e=0;e<4;e++){const f=(e+1)%4;F[e%2].push(...o[e],...p[e],...p[f],...o[e],...p[f],...o[f])}}}
  F.forEach((f,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(f,3));g.computeVertexNormals();P.push([g,i?'#8d99a5':'#e4ebf0',[0,0,0]])});
  for(const [r,y] of [[1.44,1.9],[1.04,3.8]])P.push([new THREE.TorusGeometry(r,.055,5,24),'#c3ccd4',[0,y,0],[Math.PI/2,0,0]]);
  P.push(lmC(.1,.14,4.5,'#aab4bd',0,.6,0,8));
  /* the band: a square dark box, white letters on all four faces */
  P.push(lmB(3.3,.16,3.3,'#dfe5ea',0,5,0),lmB(3.1,.86,3.1,'#1b2430',0,5.12,0),lmB(3.3,.12,3.3,'#dfe5ea',0,5.96,0));
  for(let f=0;f<4;f++){const Q=[],px=.066;let lx=-1.47;for(const ch of 'BORACAY'){lmGlyph(Q,ch,'#ffd23c',lx,5.32,1.57,px,.05);lx+=.435}
   const c=Math.cos(f*Math.PI/2),s=Math.sin(f*Math.PI/2);for(const q of Q){const X=q[2][0],Z=q[2][2];q[2]=[X*c+Z*s,q[2][1],Z*c-X*s];q[3]=[0,f*Math.PI/2,0];T.push(q)}}
  /* the emblem: a disc with a sun and three waves, the same on both faces */
  const cy=7.12,disc=(r,t,c)=>[new THREE.CylinderGeometry(r,r,t,28),c,[0,cy,0],[Math.PI/2,0,0]];
  P.push(lmC(.16,.22,.3,'#c3ccd4',0,6.02,0,8),disc(1.06,.2,'#eef2f4'),disc(.94,.25,'#1f6fc4'));
  for(const s of [1,-1]){const zz=s*.14,half=(r,c,d)=>{const g=new THREE.CircleGeometry(r,18,0,Math.PI);return[g,c,[0,cy-.08,zz+s*d]]};T.push(half(.42,'#ffc928',.004));
   for(let k=0;k<7;k++){const a=(k+.5)/7*Math.PI;T.push([new THREE.BoxGeometry(.24,.075,.02),'#ffc928',[Math.cos(a)*.62,cy-.08+Math.sin(a)*.62,zz],[0,0,a]])}
   [['#f4fbff',-.14,.86],['#38b6d8',-.32,.84],['#f4fbff',-.5,.72],['#38b6d8',-.67,.52]].forEach(([c,y,w])=>{for(let i=0;i<8;i++){const u0=-w+i*w/4,m=u0+w/8;T.push([new THREE.BoxGeometry(w/4+.03,.085,.02),c,[m,cy+y+(i%2?.025:-.025),zz],[0,0,i%2?-.16:.16]])}})}
  lmPut('Outpost Roundabout monument',P,x,z,.55,{y:Math.max(.2,islandH(x,z))+.12,col:[[0,0,2.05]],label:'Outpost Roundabout'});lmPut('Outpost Roundabout letters',T,x,z,.55,{y:Math.max(.2,islandH(x,z))+.12,plain:1});
  /* and no tree standing in the lanes round it */
  for(let k=0;k<16;k++){const a=k/16*6.283;for(const r of [5.2,9,12]){const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(ISL.roadClr(px,-pz)<-.6)lmClearTrees(px,pz,1.6)}}
 }catch(e){console.warn('lm roundabout',e)}
 // I ♥ BORACAY: block letters on a white plinth at Bulabog, reading from the land (west) with the sea behind, as in the photos
 go('I ♥ BORACAY sign',11.96567,121.92868,7,'land',(x,z,d)=>{const P=[],cols={I:'#1d57c8',H:'#d81a26',B:'#1d57c8',O:'#f1bd12',R:'#d82020',A:'#1f9e4c',C:'#f07312',Y:'#9a37b0'},px=.34;let lx=-7.4;
  P.push(lmB(16.2,.35,1.3,'#ecebe4',0,0,0));for(const ch of 'IHBORACAY'){lmGlyph(P,ch,cols[ch],lx,.35,.5,px,.45,0);/* letters stand upright */lx+=ch==='I'?2.05:1.85}
  for(const [a,b] of [[-6,-4],[-9,3],[6,-5],[9,4]])lmPalm(P,a,b,9+(a&1),.25,0,a);
  lmPut('I ♥ BORACAY sign',P,x,z,-Math.PI/2,{col:[[0,0,8,1],[-6,-4,.6],[-9,3,.6],[6,-5,.6],[9,4,.6]],moved:d,label:'I ♥ Boracay'})});
 // the leaning coconut palm over the Bulabog sand, coral rubble at its foot
 go('Leaning Coconut Tree',11.96489,121.9293,3,'land',(x,z,d)=>{const P=[],tk='#9a7f5c';
  /* the trunk: a thick curved stem leaning ~55 degrees along local +x, rising again near the crown */
  let px=0,py=0;const seg=[[.95,2.2],[.98,2.4],[1.0,2.4],[.96,2.3],[.85,2.1],[.6,1.8]];const pts=[[0,0]];
  for(let i=0;i<seg.length;i++){const [a,l]=seg[i],nx=px+Math.sin(a)*l,ny=py+Math.cos(a)*l;P.push(lmStick([px,py,0],[nx,ny,0],.42-.04*i,i%2?tk:'#8a7050',7));for(let r=1;r<4;r++){const f=r/4;P.push(lmC(.44-.04*i,.44-.04*i,.12,'#6f5a40',px+(nx-px)*f,py+(ny-py)*f-.06,0,7,0,-a))}px=nx;py=ny;pts.push([px,py])}
  for(let k=0;k<9;k++){const a=k/9*6.283+.3,dd=3.4;const f1=lmStick([px,py,0],[px+Math.cos(a)*dd,py+.5-(k%2)*.9-.8,Math.sin(a)*dd],.2,k%2?'#3f8a2c':'#2f7424',4),f2=lmStick([px+Math.cos(a)*dd,py-.3-(k%2)*.9,Math.sin(a)*dd],[px+Math.cos(a)*(dd+1.8),py-1.7-(k%2)*.6,Math.sin(a)*(dd+1.8)],.16,k%2?'#4a9a34':'#36802a',4);f1.push([3.2,1,.3]);f2.push([2.6,1,.3]);P.push(f1,f2)}
  for(const [a,b,c] of [[.5,-.7,.3],[-.3,-.8,-.4],[.1,-.6,.5],[-.5,-.9,.1]])P.push(lmS(.42,'#7a5a24',px+a,py+b,c));
  P.push(lmC(1,1.4,.5,'#8a7050',0,0,0,8));for(let j=0;j<7;j++)P.push(lmR(.45,'#d8d2c2',-1.4+(j%3)*.9,.12,-1.6+j*.5,1,.55,1,j));
  /* a rope swing off the second bend, a plank seat over the sand */
  const sx=pts[3][0],sy=pts[3][1];for(const zz of [-.45,.45])P.push(lmStick([sx,sy-.2,zz],[sx,.75,zz],.035,'#e8dcc0',4));P.push(lmB(.5,.1,1.2,'#7a4f2a',sx,.65,0));
  lmPut('Leaning Coconut Tree',P,x,z,leanYaw(80),{col:[[0,0,1]],moved:d,label:'Leaning Palm'});LM.leanFelled=lmClearTrees(x,z,8)+lmClearTrees(x+Math.cos(leanYaw(80))*7,z-Math.sin(leanYaw(80))*7,6)},30);
 // Cujo's Keyhole: dark limestone headland with a round hole through it, yellow posts and rope along the walk
 go("Cujo's Keyhole arch",11.981991,121.9296897,9,'shore',(x,z,d)=>{const P=[],st='#857b6e',st2='#958b7d',HY=7,HR=3.8;
  /* the wall: an extruded limestone slab, a round hole cut through it */
  const sh=new THREE.Shape(),o=[[-12.2,-.5],[-12.8,3],[-11.5,6.5],[-12,9],[-9.5,11],[-8,13.8],[-5,14.2],[-3.5,16],[0,15.4],[2.5,16.6],[5.5,14.5],[8,13.5],[9.5,10.5],[11.8,8.5],[11.6,5],[12.8,2],[12.2,-.5]];sh.moveTo(o[0][0],o[0][1]);for(const q of o.slice(1))sh.lineTo(q[0],q[1]);sh.lineTo(o[0][0],o[0][1]);
  const ho=new THREE.Path();ho.absarc(0,HY,HR,0,Math.PI*2,true);sh.holes.push(ho);
  const wg=new THREE.ExtrudeGeometry(sh,{depth:5,bevelEnabled:true,bevelThickness:.7,bevelSize:.7,bevelSegments:1,curveSegments:16});wg.translate(0,0,-2.5);P.push([wg,st,[0,0,0]]);
  /* a pale worn rim round the hole, front and back, so the hole reads from far off */
  for(const zz of [-3.25,3.25])P.push([new THREE.TorusGeometry(HR+.3,.3,5,20),'#b3a998',[0,HY,zz]]);
  /* boulders at the foot and a green cap on top */
  for(const [a,b,r] of [[-9,3.6,2.2],[-6.5,-3.8,1.8],[8.6,-3.4,2.4],[10.5,3,1.6],[-11.5,-1.5,2],[4.6,4,1.4]])P.push(lmR(r,st2,a,r*.5,b,1.1,.8,1,a));
  for(const [a,y,r] of [[-6.5,14.6,2.2],[-2,16.4,2.4],[2.4,17,2.2],[6.4,15,2],[-10,11.6,1.6],[10.4,10.8,1.8]])P.push(lmS(r,'#3f7a2a',a,y,0,1.3,.6,1.5));
  for(const [a,y,r] of [[-10.5,7,2],[10.8,6,2.2],[-4,15,1.6],[4.6,15.2,1.5]])P.push(lmR(r,st2,a,y,(a>0?1:-1)*1.2,1,1,1.3,a));
  /* the walk: pale boardwalk through the hole's shadow, yellow posts and rope */
  P.push(lmB(26,.12,3,'#d4ccba',0,0,-8));for(let i=0;i<13;i++){const t=-12+i*2;P.push(lmC(.09,.09,1,'#f0cb10',t,0,-6.6));if(i<12)P.push(lmB(2,.06,.06,'#8c7350',t+1,.8,-6.6))}
  const yw=toSea(x,z,40);
  lmPut("Cujo's Keyhole arch",P,x,z,yw,{col:[-9,-5,-1,3,7,10].map(u=>[u,0,3.2]).concat([[-9,3.6,2],[8.6,-3.4,2.2]]),moved:d,label:"Keyhole"});lmClearTrees(x,z,16)},40);
 // Mount Luho view deck: three stacked concrete decks with railings and a stair
 go('Mt Luho view deck',[-119,-486],0,8,'land',(x,z,d)=>{const P=[],cn='#a19b90',mt='#2a2d2d';for(const [w,y] of [[12,0],[10,4.5],[8,9]]){P.push(lmB(w,.4,w,cn,0,y+4,0));
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])P.push(lmC(.3,.3,y?4.4:13.4,cn,a*(w/2-.6),y?y-.4:-9.4,b*(w/2-.6)));   /* the lowest posts go down into the slope */
   for(let s=0;s<4;s++){const a=s*Math.PI/2;P.push(lmB(.08,.08,w,mt,Math.cos(a)*(w/2-.1),y+5.3,Math.sin(a)*(w/2-.1),a))}}
  P.push([new THREE.BoxGeometry(2,.3,26),cn,[8.5,-.94,5.11],[.55,0,0]]);P.push(lmB(.15,3,2.2,'#2d5aa8',-6.5,0,6.5));
  lmPut('Mt Luho view deck',P,x,z,0,{col:[[0,0,6.5]],moved:d,label:'Luho View Deck'})},60);
 // Crocodile Island: a chain of grey rocks with a scrubby back, snout to the ENE
 go('Crocodile Island rocks',[2341,2500],0,1,'any',(x,z,d)=>{const P=[],ax=60*Math.PI/180,ux=Math.sin(ax),uz=-Math.cos(ax);
  const seg=[[-28,8,3],[-14,9,4.5],[0,10,5.5],[14,8,4.5],[26,6,6],[34,4,3.5]];for(const [u,r,h] of seg)P.push(lmR(r,'#55504a',u*ux,h-r*.5,u*uz,1.1,.7,.9,u));
  for(let j=0;j<16;j++){const u=-26+j*3.5;P.push(lmS(1.6+(j%3)*.5,j%2?'#2e6a1c':'#3b7d22',u*ux+(j%3-1)*2,(u>20?9:7)+(j%2),u*uz+(j%2?1.5:-1.5),1,.6,1))}
  lmPut('Crocodile Island rocks',P,x,z,0,{y:-.6,col:seg.map(([u,r])=>[u*ux,u*uz,r*.9]),moved:d})},5);
 // D'Mall plaza: kiddie ferris wheel (turning), brick gazebo, white fountain, the big banyan
 go("D'Mall ferris wheel",lmDM(-91.4,-83.5),0,6,'land',(x,z,d)=>{const P=[],red='#b31f10',R=3.8,H=5.2;
  for(const s of [-1,1])for(const l of [-1,1])P.push(lmStick([l*2.6,0,s*1.2],[0,H,s*1.2],.13,red));P.push(lmC(5.4,5.4,.15,'#a19b90',0,0,0,20));
  for(let k=0;k<20;k++){const a=k/20*6.283;P.push(lmC(.04,.04,1,'#1c3591',Math.cos(a)*5.5,0,Math.sin(a)*5.5,4))}
  const base=lmPut("D'Mall ferris wheel",P,x,z,.52,{col:[[0,0,5.6]],moved:d});
  const W=[],pods=['#f2cc1a','#3399d9','#d93380','#4db34d','#f2801a','#804dcc','#e6e6e6','#1a8066'];W.push([new THREE.CylinderGeometry(.15,.15,2.6,8),red,[0,0,0],[Math.PI/2,0,0]]);
  for(let k=0;k<8;k++){const a=k/8*6.283,ex=Math.cos(a)*R,ey=Math.sin(a)*R;W.push(lmStick([0,0,0],[ex,ey,0],.06,red,4));W.push(lmStick([ex,ey,0],[Math.cos(a+.785)*R,Math.sin(a+.785)*R,0],.05,red,4));W.push(lmC(.55,.55,.9,pods[k],ex,-1.3,0,8));W.push(lmS(.58,pods[k],ex,-.3,0,1,.9,1))}
  const wm=new THREE.Mesh(kit(W),kitMat);wm.castShadow=true;outline(wm,35);wm.position.set(0,H,0);base.add(wm);base.matrixAutoUpdate=true;LM.wheel=wm;LM.tris+=wm.geometry.attributes.position.count/3;LM.draws+=2});
 go("D'Mall gazebo",lmDM(-89.6,-87.3),0,3,'land',(x,z,d)=>{const P=[];for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])P.push(lmB(.4,2.6,.4,'#b31f10',a*2,0,b*2));
  for(let s=0;s<4;s++){const a=s*Math.PI/2;P.push(lmB(.3,.9,4,'#8c4026',Math.cos(a)*2,0,Math.sin(a)*2,a))}P.push([new THREE.ConeGeometry(3.6,1.6,4),'#a62e1a',[0,3.4,0],[0,Math.PI/4,0]]);
  lmPut("D'Mall gazebo",P,x,z,0,{col:[[0,0,2.8]],moved:d})});
 go("D'Mall fountain",lmDM(-60.2,-124.4),0,4,'land',(x,z,d)=>{const P=[],s='#dad5c8';P.push(lmC(4,4,.6,s,0,0,0,20));P.push(lmC(3.7,3.7,.55,'#4d8c99',0,.12,0,20));P.push(lmC(.5,.5,1.6,s,0,0,0,10));P.push(lmC(1.3,.6,.3,s,0,1.6,0,14));P.push(lmC(.25,.25,.8,s,0,1.9,0,8));
  lmPut("D'Mall fountain",P,x,z,0,{col:[[0,0,4.1,1]],moved:d,label:'Fountain'})});
 go("D'Mall banyan",lmDM(-73,-58),0,3.5,'land',(x,z,d)=>{const P=[],bk='#6a5a48',bk2='#5a4b3a',rt='#7a6a56';
  /* the trunk: a cluster of fused stems with buttress roots */
  P.push(lmC(1.6,2.6,12,bk,0,0,0,10));for(let k=0;k<5;k++){const a=k/5*6.283+.4;P.push(lmC(.6,.9,10,bk2,Math.cos(a)*1.5,0,Math.sin(a)*1.5,7))}
  for(let k=0;k<7;k++){const a=k/7*6.283;P.push(lmStick([Math.cos(a)*1.4,2.4,Math.sin(a)*1.4],[Math.cos(a)*3.6,0,Math.sin(a)*3.6],.35,bk2,5))}
  /* limbs out to the canopy edge */
  for(let k=0;k<8;k++){const a=k/8*6.283+.2,r=9+(k%2)*2;P.push(lmStick([0,10,0],[Math.cos(a)*r*.6,13.5,Math.sin(a)*r*.6],.55,bk,6));P.push(lmStick([Math.cos(a)*r*.6,13.5,Math.sin(a)*r*.6],[Math.cos(a)*r,13,Math.sin(a)*r],.35,bk,5))}
  /* aerial roots hanging from the limbs, a few thickened into props */
  for(let k=0;k<40;k++){const a=k*2.399,r=3.5+(k*37%75)/10,L=k%5===0?13:11+((k*13)%3)*.6-1-(k%4)*1.6;P.push(lmC(k%5===0?.22:.07,k%5===0?.22:.07,L,rt,Math.cos(a)*r,13-L,Math.sin(a)*r,4))}
  /* the canopy is drawn with the island trees' leaves (LEAF.banyan, put up by TALISAY.build or here, whichever comes last) */
  /* a stone ring bench round the trunk */
  P.push(lmC(4.2,4.2,.5,'#d6cfbf',0,0,0,16));P.push(lmC(3.6,3.6,.52,'#b7ae9c',0,0,0,16));
  lmPut("D'Mall banyan",P,x,z,0,{col:[[0,0,4.2,1],[0,0,2.6]],moved:d,label:'Banyan'});ISL.banyan=[x,Math.max(0,islandH(x,z)),z];LEAF.putBanyan();lmClearTrees(x,z,13)},20);
 // boat station markers: a tall white post with a blue board and the number, a buoy line offshore
 [['1',11.9648,121.9222],['2',11.95998,121.92518],['3',11.95201,121.92978]].forEach(([n,la,lo])=>go('Boat Station '+n+' marker',la,lo,1.2,'shore',(x,z,d)=>{const P=[];
  P.push(lmB(.8,.5,.8,'#dcd8cc',-1.3,0,0));P.push(lmB(.8,.5,.8,'#dcd8cc',1.3,0,0));P.push(lmC(.2,.2,8.2,'#f2f1ea',-1.3,0,0));P.push(lmC(.2,.2,8.2,'#f2f1ea',1.3,0,0));P.push(lmB(3.6,3.4,.22,'#1d4fa8',0,4.6,0));P.push(lmB(3.9,.26,.3,'#f2f1ea',0,8.1,0));P.push(lmB(3.9,.2,.3,'#f2f1ea',0,4.45,0));
  lmGlyph(P,n,'#ffffff',-1.05,4.85,.16,.42,.1);{const Q=[];lmGlyph(Q,n,'#ffffff',-1.05,4.85,-.16,.42,.1);for(const q of Q){q[2][0]=-q[2][0];P.push(q)}}/* the back face mirrored so it reads from the sea too */
  const yb=Math.max(.2,islandH(x,z));for(let i=0;i<14;i++)P.push(lmS(.35,i%2?'#f2f2f2':'#e8541a',-30+i*4.6,.15-yb,45,1,.8,1));
  // local +z points out to sea: buoys float 45 m out, past the swimmers
  lmPut('Boat Station '+n+' marker',P,x,z,seaYaw(250),{y:yb,col:[[-1.3,0,.45],[1.3,0,.45]],moved:d});lmClearTrees(x,z,9)},25));
 // Station 1 sandcastles: three sculpted sand castles on the beach near the station marker
 go('Station 1 sandcastles',lmXZ(11.9655,121.92195),0,3,'shore',(x,z,d)=>{const P=[],sd='#e3cf9c',sd2='#d4bd86';
  for(const [ox,s] of [[-4,1],[0,1.35],[4.5,.9]]){P.push(lmB(2.6*s,.8*s,2.6*s,sd2,ox,0,0));P.push(lmB(1.8*s,.9*s,1.8*s,sd,ox,.8*s,0));
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])P.push(lmC(.35*s,.4*s,2.1*s,sd,ox+a*.95*s,0,b*.95*s,6));P.push([new THREE.ConeGeometry(.6*s,1.1*s,6),sd2,[ox,2.25*s,0],[0,0,0]])}
  lmPut('Station 1 sandcastles',P,x,z,seaYaw(250),{col:[[-4,0,1.6,1],[0,0,2,1],[4.5,0,1.4,1]],moved:d,label:'Sandcastles'})},30);
 // Station 0 / Diniwid path: concrete walk along a rock face, with a rail
 go('Station 0 cliff path',[-2449,-1305],0,4,'shore',(x,z,d)=>{const P=[],pv='#e6e0d2',rl='#fafaf5';/* moved ~65 m west, out from between the flats onto the open shore */
  /* the walk climbs 6 m over 44 m in flights of steps and landings; local +x points to the sea */
  /* up over the headland and down the far side: four flights up, a top landing, four down */
  let y=0;for(let j=0;j<11;j++){const u=j*4,dir=j<5?1:j>5?-1:0,land=!dir||j===2||j===8;
   if(land)P.push(lmB(2.6,y+.3,4,pv,0,0,u+2));else for(let k=0;k<5;k++)P.push(lmB(2.6,.3+(dir>0?y+k*.18:y-(k+1)*.18),.8,pv,0,0,u+k*.8+.4));
   if(!land)y+=dir*.9;
   P.push(lmB(.5,y+.4,4,'#b9b2a2',1.55,0,u+2));
   P.push(lmC(.07,.07,1.1,rl,1.55,y+.3,u+.2,5));P.push([new THREE.BoxGeometry(.1,.1,4.1),rl,[1.55,y+1.35,u+2]]);P.push([new THREE.BoxGeometry(.07,.07,4.1),rl,[1.55,y+.85,u+2]]);
   P.push(lmR(4.6,j%2?'#8a8073':'#7b7266',-5,Math.max(y,1.8)+2.4,u+2,1,1.5,1.1,j));if(j%2)P.push(lmS(2.2,'#3f7a2a',-5.5,y+6.4,u+1,1.2,.6,1.2))}
  P.push(lmC(.07,.07,1.1,rl,1.55,y+.3,44,5));
  /* a pale sign post at the foot: STATION 0 is on the map label */
  P.push(lmC(.12,.12,2.6,rl,2.2,0,-1.2,6));P.push(lmB(.15,.9,1.8,'#1d4fa8',2.2,1.7,-1.2));
  const yw=toSea(x,z,25)-Math.PI/2;
  lmPut('Station 0 cliff path',P,x,z,yw,{col:[0,1,2,3,4,5,6,7,8,9,10].map(j=>[-5,j*4+2,4]),moved:d,label:'Station 0'});
  for(let j=0;j<6;j++){const u=j*9;lmClearTrees(x+Math.sin(yw)*u,z+Math.cos(yw)*u,9)}},40);
 // Bat Cave: a limestone cliff with a dark cave mouth, facing the shore
 go('Bat Cave',11.99812,121.92637,10,'shore',(x,z,d)=>{const P=[],st='#8f8679',st2='#7e7569',MW=6.5,MH=9;
  /* the cliff face: an extruded slab with an arched opening; local +z faces the sea */
  const sh=new THREE.Shape(),o=[[-16,-.5],[-16.5,6],[-14,12],[-9,16.5],[-3,18.5],[4,18],[10,15.5],[14.5,11],[16.6,5],[16,-.5]];sh.moveTo(o[0][0],o[0][1]);for(const q of o.slice(1))sh.lineTo(q[0],q[1]);sh.lineTo(o[0][0],o[0][1]);
  const ho=new THREE.Path();ho.moveTo(-MW,-.5);ho.lineTo(-MW,MH-MW*.6);ho.quadraticCurveTo(-MW,MH+.6,0,MH+.6);ho.quadraticCurveTo(MW,MH+.6,MW,MH-MW*.6);ho.lineTo(MW,-.5);ho.lineTo(-MW,-.5);sh.holes.push(ho);
  const cg=new THREE.ExtrudeGeometry(sh,{depth:3,bevelEnabled:true,bevelThickness:.6,bevelSize:.6,bevelSegments:1,curveSegments:10});cg.translate(0,0,1.5);P.push([cg,st,[0,0,0]]);
  /* the cave inside: black walls, roof and back so the mouth reads as a deep hole */
  P.push(lmB(MW*2+1,MH+2,.4,'#0a0908',0,-.2,-9));P.push(lmB(.4,MH+2,11,'#0d0c0b',-MW-.3,-.2,-3.5));P.push(lmB(.4,MH+2,11,'#0d0c0b',MW+.3,-.2,-3.5));P.push(lmB(MW*2+1,.4,11,'#0d0c0b',0,MH+.6,-3.5));P.push(lmB(MW*2+1,.1,11,'#1a1714',0,.02,-3.5));
  /* the cliff runs back over the cave */
  for(const [a,b,r,h] of [[-15.5,-6,8,7],[15.5,-6,8,7],[0,-18,9,10],[-9,-17,7,6],[9,-17,7,6],[0,-4,6,16.5]])P.push(lmR(r,st2,a,h,b,1.1,1,1,a));
  /* hanging teeth along the top of the mouth */
  for(let i=0;i<9;i++){const u=-MW+.7+i*(MW*2-1.4)/8,top=MH+.6-Math.pow(Math.abs(u)/MW,2)*MW*.65,L=1.1+((i*7)%4)*.35;P.push([new THREE.ConeGeometry(.42,L*1.3,5),'#d8cfbb',[u,top-L*.65+.3,3.6],[Math.PI,0,0]])}
  for(let i=0;i<4;i++){const u=-MW+1.4+i*2.8;P.push([new THREE.ConeGeometry(.3,1+(i%2)*.5,5),'#cfc6b2',[u,(1+(i%2)*.5)/2,3.2]])}
  /* the board: BAT CAVE on two posts in front of the mouth, to one side */
  const bx=MW+5,bz=7;for(const s of [-2.9,2.9])P.push(lmC(.16,.16,4.8,'#6b4a2a',bx+s,0,bz));P.push(lmB(6.6,2,.2,'#f1e7c8',bx,2.5,bz));P.push(lmB(6.9,.2,.28,'#6b4a2a',bx,4.5,bz));
  let lx=bx-3;for(const ch of 'BAT CAVE'){if(ch!==' ')for(const f of [1,-1])lmGlyph(P,ch,'#3a2414',lx,2.98,bz+f*.12,.14,.08,0);lx+=ch===' '?.4:.82}
  const yw=toSea(x,z,40);
  lmPut('Bat Cave',P,x,z,yw,{col:[[-12,2,5],[12,2,5],[-12,-6,6],[12,-6,6],[0,-14,8],[-MW-.4,-3,1],[MW+.4,-3,1],[0,-10,5]],moved:d,label:'Bat Cave'});lmClearTrees(x+Math.sin(yw)*8,z+Math.cos(yw)*8,16);lmClearTrees(x+Math.sin(yw)*22,z+Math.cos(yw)*22,12);
  /* bats: small black wings wheeling in front of the mouth */
  const W=[];for(let k=0;k<9;k++){const a=k/9*6.283,r=4+(k%3)*1.6,y=(k%4)*.9,cx=Math.cos(a)*r,cz=Math.sin(a)*r;W.push([new THREE.ConeGeometry(.55,.12,3),'#141210',[cx,y,cz],[0,-a,Math.PI/2],[1,1,2.2]])}
  const bm=new THREE.Mesh(kit(W),kitMat);bm.castShadow=true;const by=Math.max(0,islandH(x,z))+MH+2;bm.position.set(x+Math.sin(yw)*7,by,z+Math.cos(yw)*7);bm.matrixAutoUpdate=false;bm.updateMatrix();scene.add(bm);LM.bats={m:bm,t:0,y:by}},60);
 // D'Talipapa: tin-roofed market sheds over rows of tiled fish stalls
 go("D'Talipapa market sheds",11.95805,121.92863,11,'land',(x,z,d)=>{const P=[];for(let r=0;r<2;r++){const zr=r*8-4;P.push(lmB(22,.2,7,'#8d9294',0,3.6,zr,0,0,r?.06:-.06));
   for(let k=0;k<6;k++){P.push(lmC(.1,.1,3.6,'#8d9294',-10+k*4,0,zr+3.3,5));P.push(lmC(.1,.1,3.6,'#8d9294',-10+k*4,0,zr-3.3,5));P.push(lmB(3.4,.9,1.4,k%2?'#d8e0e6':'#c6d2da',-10+k*4,0,zr))}}
  lmPut("D'Talipapa market sheds",P,x,z,0,{col:[-10,-6,-2,2,6,10].flatMap(a=>[[a,-4,1],[a,4,1]]),moved:d,label:"D'Talipapa"})},45);
 // Diniwid grotto: white arched shrine with a blue niche on a rock at the shoreline
 go('Diniwid grotto',11.97451,121.91257,3,'shore',(x,z,d)=>{const P=[];P.push(lmR(3,'#4a443c',0,1,0,1.2,.6,1));P.push(lmB(2.2,3,1.2,'#f2f1ea',0,2,0));P.push(lmC(1.1,1.1,1.2,'#f2f1ea',0,4.4,0,10,Math.PI/2));
  P.push(lmB(1.2,1.8,.3,'#2659bf',0,2.6,.5));P.push(lmC(.18,.25,1.2,'#ffffff',0,2.7,.62,6));P.push(lmS(.15,'#f0dcc0',0,4,.62));
  lmPut('Diniwid grotto',P,x,z,seaYaw(270),{col:[[0,0,3]],moved:d,label:'Grotto'})},30);
 // a bamboo pirate-flag beach bar at Station 3
 go('Pirate beach bar',11.94845,121.93162,5,'land',(x,z,d)=>{const P=[],bb='#b08a4a';for(const [a,b] of [[-3,-2.5],[3,-2.5],[3,2.5],[-3,2.5]])P.push(lmC(.15,.15,3,bb,a,0,b,5));
  P.push([new THREE.ConeGeometry(5.2,2.4,4),'#c9a560',[0,4.2,0],[0,Math.PI/4,0]]);P.push(lmB(5,1.1,.6,'#7a5a30',0,0,2.2));P.push(lmC(.08,.08,8,'#3a2e22',4.5,0,-3,4));P.push(lmB(2.2,1.4,.05,'#111111',5.6,6.4,-3));
  P.push(lmS(.25,'#ffffff',5.4,7.1,-2.96,1,1,.3));for(let i=0;i<4;i++)P.push(lmC(.35,.35,.6,'#7a5a30',-2+i*1.3,0,3.6,6));
  lmPut('Pirate beach bar',P,x,z,seaYaw(250),{col:[[0,0,3.6],[4.5,-3,.3]],moved:d})},45);
 // mangrove boardwalk: a zig-zag plank walk on stilts through mangrove clumps
 go('Mangrove boardwalk',11.95639,121.93451,3,'any',(x,z,d)=>{const P=[];let px=0,pz=0;const col=[];for(let i=0;i<8;i++){const a=i%2?.5:-.3,nx=px+Math.sin(a)*8,nz=pz+Math.cos(a)*8;
   P.push([new THREE.BoxGeometry(2,.15,8.2),'#8a6a42',[(px+nx)/2,1.1,(pz+nz)/2],[0,a,0]]);for(const s of [-1,1])P.push(lmC(.1,.1,1.1,'#5a4630',px+s*Math.cos(a),0,pz-s*Math.sin(a),4));px=nx;pz=nz}
  for(let j=0;j<14;j++){const t=j/14*64,sx=(j%2?-1:1)*(4+j%3);P.push(lmS(1.8+(j%3)*.5,j%2?'#1f4d1a':'#2a6020',sx,1.6,t,1.2,.7,1.2));P.push(lmC(.1,.3,1.4,'#4a3a2a',sx,0,t,4))}
  lmPut('Mangrove boardwalk',P,x,z,0,{col:col,moved:d,label:'Mangroves'})},40);
 // Puka Beach shell stalls: a row of bamboo stalls with shell strings and sarongs, behind the sand
 go('Puka shell stalls',[-1156,-2690],0,9,'land',(x,z,d)=>{const P=[],bb='#b08a4a',cl=['#e0405a','#2f8fd0','#f0b020','#40a060','#9050c0'];
  for(let k=0;k<5;k++){const ox=-8+k*4;for(const [a,b] of [[-1.6,-1.2],[1.6,-1.2],[1.6,1.2],[-1.6,1.2]])P.push(lmC(.08,.08,2.4,bb,ox+a,0,b,4));P.push(lmB(3.6,.12,3,'#c9a560',ox,2.4,0,0,.12));
   P.push(lmB(3.2,.8,.8,'#8a6a42',ox,0,1));P.push(lmB(1.1,1.4,.04,cl[k],ox-.9,.9,-1.2));for(let s=0;s<4;s++)P.push(lmC(.03,.03,1,'#f2efe4',ox+.2+s*.35,1.3,-1.2,3))}
  lmPut('Puka shell stalls',P,x,z,0,{col:[-8,-4,0,4,8].map(a=>[a,0,1.8]),moved:d,label:'Shell Stalls'})},60);
 LM.ms=performance.now()-t0}
function lmStep(dt){if(LM.wheel)LM.wheel.rotation.z-=dt*.35;if(LM.clearQ&&typeof TREES3D!=='undefined'&&TREES3D.ready){const q=LM.clearQ;LM.clearQ=null;for(const c of q)LM.clr(...c)}if(LM.bats){const b=LM.bats;b.t+=dt;b.m.rotation.y=b.t*.9;b.m.position.y=b.y+Math.sin(b.t*1.7)*.8;b.m.updateMatrix()}}
