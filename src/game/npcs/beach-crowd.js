// Who is on White Beach and where: walkers, swimmers, sunbathers and people in the shade of the trees.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0280 PEOPLE_DODGE, PEOPLE_T, PEOPLE_DIRS, PEOPLE_NEAR
// ---------- people on White Beach: 2.5D sprites ----------
// Walkers on the beach path and the wet sand, sunbathers on towels and swimmers off the beach. Each is a small
// 3D figure rendered once into pixel sprites: walkers from 64 directions in a 6-frame walk,
// swimmers in a 4-frame crawl, sunbathers from straight above so they lie flat on the sand. The walkers and
// swimmers move on the graphics card: each goes back and forth along its own short stretch of beach.
const PEOPLE_DODGE={value:new THREE.Vector4(0,0,0,0)},PEOPLE_T={value:0},PEOPLE_DIRS=64,PEOPLE_NEAR={value:new THREE.Vector4(0,0,0,5)};   // PEOPLE_NEAR: focus x,z, 3D radius, fade band (see initPeople3D)   // viewing angles baked per people sprite (the rows of each sheet)
//@@ 0320 buildPeople
function buildPeople(D){
 let rs=53;const Rn=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 let rl=977;const Rl=()=>{rl=(rl*48271)%2147483647;return rl/2147483647},LF=p=>lookFor(p,Rl);
 const V=LOOKS.length;
 // --- walkers: PEOPLE_DIRS directions x 6 frames for each look; one model per look, re-posed for every cell
 const WH=2.3,WW=WH*40/60,ND=32;   /* 2.28: 32 directions, not 64: these pictures are only seen beyond 45 m now, and it halves their memory */
 const wsc=lightScene(),wcam=new THREE.OrthographicCamera(-WW/2,WW/2,WH*.58,-WH*.42,.1,20),E=.42;wcam.position.set(0,Math.sin(E)*8+WH*.42,Math.cos(E)*8);wcam.lookAt(0,WH*.42,0);
 const wr=LOOKS.map(o=>{const P=personModel(crowdLook(o),0),r=rigModel(P.g,null,1);r.P=P;wsc.add(r.mesh);return r});
 const walkSheet=bakePaged(V,6,ND,32,48,(col,row)=>{
  const v=Math.floor(col/6),f=col%6,P=wr[v].P;wr.forEach((r,i)=>{r.mesh.visible=i===v});P.g.rotation.y=row*Math.PI*2/ND;
  const ph=(f+.5)/6*Math.PI*2;P.legs[0].rotation.x=Math.sin(ph)*.5;P.legs[1].rotation.x=-P.legs[0].rotation.x;P.arms[0].rotation.x=-Math.sin(ph)*.45;P.arms[1].rotation.x=-P.arms[0].rotation.x;P.body.position.y=Math.abs(Math.cos(ph))*.04;P.bake=[Math.sin(ph),Math.cos(ph),P.man];
  wr[v].pose();return [wsc,wcam]});
 // --- people who hit back: guard, punch, reeling from a hit (3 frames per look)
 const fightSheet=bakePaged(V,3,ND,32,48,(col,row)=>{
  const v=Math.floor(col/3),f=col%3,P=wr[v].P;wr.forEach((r,i)=>{r.mesh.visible=i===v});P.g.rotation.y=row*Math.PI*2/ND;
  for(const l of [...P.legs,...P.arms])l.rotation.set(0,0,0);P.body.rotation.set(0,0,0);P.body.position.set(0,0,0);P.bake=null;P.still=true;P.legs[0].knee.rotation.x=.35;P.legs[1].knee.rotation.x=.25;
  const el=(a,b)=>{P.arms[0].elbow.rotation.x=a;P.arms[1].elbow.rotation.x=b};P.legs[0].rotation.set(-.30,0,-.08);P.legs[1].rotation.set(.25,0,.08);
  if(f===0){P.arms[0].rotation.set(-.75,0,.12);P.arms[1].rotation.set(-.75,0,-.12);el(-1.75,-1.75);P.body.rotation.x=.10}
  if(f===1){P.arms[0].rotation.set(-1.62,0,.05);P.arms[1].rotation.set(-.75,0,-.12);el(-.05,-1.75);P.body.rotation.y=-.38;P.body.position.z=.1;P.legs[0].rotation.x=-.45}
  if(f===2){P.body.rotation.x=-.32;P.arms[0].rotation.set(-.5,0,-.6);P.arms[1].rotation.set(-.4,0,.6);el(-.6,-.7);P.legs[0].rotation.x=.2;P.legs[1].rotation.x=-.15}
  wr[v].pose();return [wsc,wcam]});
 disposeScene(wsc);
 // --- swimmers: head and shoulders above the water, 4-frame crawl, two caps
 const SWC=['#e8372c','#f6d34a','#2f7fd1',null,null,null],SH=1.1,SW=1.6;
 const clip=[new THREE.Plane(new THREE.Vector3(0,1,0),0)];
 const swsc=lightScene(),swcam=new THREE.OrthographicCamera(-SW/2,SW/2,SH*.9,-SH*.1,.1,20),SE=.3;swcam.position.set(0,Math.sin(SE)*8,Math.cos(SE)*8);swcam.lookAt(0,0,0);
 const sr=SWC.map((cc,v)=>{const P=personModel(v<3?{skin:['#c98b5e','#e0a77c','#a86b45'][v],top:null,topKind:'none',bottom:'#2f5fa8',bottomKind:'trunks',hair:'#2a1e18',hat:null}:
  {skin:['#efc3a0','#9c6440','#d6a27a'][v-3],top:['#e0489a','#1f8fa8','#f6d34a'][v-3],topKind:'bikini',bottom:'#2f5fa8',bottomKind:'none',hair:['#e6c878','#15110f','#4a2e1c'][v-3],long:true,hat:null},0);P.still=true;
  P.g.position.y=-1.3;P.g.rotation.x=.35;const r=rigModel(P.g,clip);r.P=P;swsc.add(r.mesh);
  r.cap=new THREE.Mesh(new THREE.SphereGeometry(cc?.15:.001,8,6),toon({color:cc||'#000',clippingPlanes:clip}));r.cap.position.set(0,.47,.08);swsc.add(r.cap);return r});
 const ico=ICO(1),spl=[-.32,.32,0].map(x=>{const sp=new THREE.Mesh(ico,new THREE.MeshBasicMaterial({color:'#f4fbff'}));sp.position.set(x,.02,.25);swsc.add(sp);return sp});
 const swimSheet=bakeCells(SWC.length*4,1,40,28,(col)=>{
  const v=Math.floor(col/4),f=col%4,P=sr[v].P;sr.forEach((r,i)=>{r.mesh.visible=r.cap.visible=i===v});
  const a=f/4*Math.PI*2;P.arms[0].rotation.x=Math.PI+Math.sin(a)*1.4;P.arms[1].rotation.x=Math.PI-Math.sin(a)*1.4;sr[v].pose();
  [Math.max(0,Math.sin(a)),Math.max(0,-Math.sin(a)),.5].forEach((s,i)=>{const q=.12+.12*s;spl[i].scale.set(q,q*.35,q)});
  return [swsc,swcam]});
 disposeScene(swsc);
 // --- sunbathers: lying on towels, baked from PEOPLE_DIRS directions at 3 camera elevations (the nearest is drawn),
 // 2.5D like the walkers. Sheet: column = look*NE + elevation, row = direction (48 px cells: 864 x 3072 px).
 const TOW=[['#e8372c','#f4efe4'],['#2f7fd1','#f6d34a'],['#3aa655','#f4efe4'],['#e0489a','#f6d34a'],['#f2832c','#2b2b33'],['#7fc8b8','#f4efe4'],['#6a2ca0','#f2c230'],['#f6d34a','#1f8fa8']],LS=2.8,LELEV=[.36,.78,1.2],NE=LELEV.length;
 const lsc=lightScene(),lkey=lsc.children.find(o=>o.isDirectionalLight),lcam=new THREE.OrthographicCamera(-LS/2,LS/2,LS/2,-LS/2,.1,30);
 const lr=LOOKS.map((L,v)=>{const root=new THREE.Group(),P=personModel(Object.assign({},L,{hat:null}),0),front=v%2===1;P.still=true;
  P.g.rotation.x=front?Math.PI/2:-Math.PI/2;P.g.position.set(0,.13,front?-.95:.95);
  P.arms.forEach((a,i)=>{const s=i?-1:1;a.rotation.z=-.12*s;if(v%3===0){if(front){a.rotation.set(Math.PI*.95,0,0);a.elbow.rotation.z=1.25*s}else{a.rotation.set(-2.5,0,-.55*s);a.elbow.rotation.set(-1.9,0,.5*s)}}});
  if(v%4<2){if(front){P.legs[0].knee.rotation.x=1.5;P.legs[1].knee.rotation.x=1.2}else{P.legs[0].rotation.x=-.85;P.legs[0].knee.rotation.x=1.59}}if(front)P.head.rotation.y=1.1;
  if(v%3===1){P.legs[0].rotation.z=.12;P.legs[1].rotation.z=-.12}
  root.add(P.g);const tc=TOW[v%8];for(let k=0;k<5;k++){const t=new THREE.Mesh(B(.85,.03,.42),toon({color:tc[k%2]}));t.position.set(0,.015,-.84+k*.42);root.add(t)}
  const r=rigModel(root);lsc.add(r.mesh);return r});
 // sitting on the sand, legs out, leaning back on the hands: what most people on White Beach are doing in Street View
 LOOKS.forEach((L,v)=>{const root=new THREE.Group(),P=personModel(Object.assign({},L,{hat:v%2?L.hat:null}),0);
  P.g.position.y=-.79;P.still=true;const [l,m]=P.legs,[a,b]=P.arms;   /* leaning back; one knee up; arms round both knees: as in people-3d.js */
  if(v%3===0){P.body.rotation.x=-.22;l.rotation.x=m.rotation.x=-1.35;a.rotation.set(.75,0,-.15);b.rotation.set(.75,0,.15)}
  else if(v%3===1){P.body.rotation.x=-.18;l.rotation.set(-2.28,0,.05);l.knee.rotation.x=2.11;m.rotation.set(-1.39,0,.08);b.rotation.set(.72,0,.15);a.rotation.set(-1.02,0,.02);a.elbow.rotation.x=-.35}
  else{P.body.rotation.x=.16;for(const q of P.legs){q.rotation.x=-2.62;q.knee.rotation.x=2.11}a.rotation.set(-1.18,0,.05);b.rotation.set(-1.18,0,-.05);a.elbow.rotation.set(-.6,0,.55);b.elbow.rotation.set(-.6,0,-.55)}
  root.add(P.g);if(v%2===0){const tc=TOW[(v+1)%8];for(let k=0;k<3;k++){const t=new THREE.Mesh(B(.85,.03,.42),toon({color:tc[k%2]}));t.position.set(0,.015,-.3+k*.42);root.add(t)}}
  const r=rigModel(root);lsc.add(r.mesh);lr.push(r)});
 // knocked down: on the back, arms flung out, no towel
 LOOKS.forEach((L,v)=>{const root=new THREE.Group(),P=personModel(Object.assign({},crowdLook(L),{hat:null}),0);P.still=true;P.legs[0].rotation.x=-.35;P.legs[0].knee.rotation.x=.65;P.head.rotation.y=.5;P.g.rotation.x=-Math.PI/2;P.g.position.set(0,.13,.95);
  P.arms[0].rotation.z=-1.25;P.arms[1].rotation.z=1.1;P.legs[0].rotation.z=-.18;P.legs[1].rotation.z=.12;root.add(P.g);const r=rigModel(root,null,1);lsc.add(r.mesh);lr.push(r)});
 const LND=32,lieSheet=bakePaged(lr.length,NE,LND,40,40,(col,row)=>{
  const v=Math.floor(col/NE),e=LELEV[col%NE],a=row*Math.PI*2/LND;lr.forEach((r,i)=>{r.mesh.visible=i===v});
  lcam.position.set(Math.sin(a)*Math.cos(e)*10,Math.sin(e)*10,Math.cos(a)*Math.cos(e)*10);lcam.lookAt(0,.2,0);
  /* the lamp goes round with the camera, as it does for the 3D figures: left where it was, people seen from the far side came out grey */
  lcam.updateMatrixWorld();lkey.position.set(-3.33,3.37,8.81).applyQuaternion(lcam.quaternion);return [lsc,lcam]});
 disposeScene(lsc);
 // --- where: the White Beach shore, inland is up the slope
 const grad=(x,z)=>[islandElev(x+4,z)-islandElev(x-4,z),islandElev(x,z+4)-islandElev(x,z-4)];
 const dens=y=>1.6*.3+1.6*.7*Math.exp(-(((y+1200)/380)**2))+1.6*.25*Math.exp(-(((y+2050)/320)**2))+1.6*.15*Math.exp(-(((y+380)/250)**2));
 const shore=[];for(const [x,y] of coastPoints(D,6)){if(!(x<150&&y>-2600&&y<-120))continue;const z=-y,g=grad(x,z),gl=Math.hypot(g[0],g[1]);if(gl<1e-3||g[0]<.3*gl)continue;shore.push([x,z,g[0]/gl,g[1]/gl])}
 const walkers=[],swimmers=[],liers=TOW.slice(0,4).map(()=>[]),sitters=[],H=(x,z)=>Math.max(islandH(x,z),.2);
 const PS=[];for(const r of D.roads){const hw=({footway:.9,path:.8,steps:.9,pedestrian:2,service:1.75,track:1.5,residential:2.5,unclassified:2.5,living_street:2,tertiary:3.25,secondary:3.75,primary:4}[r.c]||1.5)+.9;for(let i=0;i<r.p.length/2-1;i++){const ax=r.p[2*i],bx=r.p[2*i+2];if(ax>-300&&bx>-300)continue;PS.push([ax,-r.p[2*i+1],bx,-r.p[2*i+3],hw])}}
 const onPath=(x,z)=>{for(let i=0;i<PS.length;i++){const s=PS[i],ax=s[0],az=s[1],ex=s[2]-ax,ez=s[3]-az,h=s[4],l2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/l2;t=t<0?0:t>1?1:t;const u=ax+ex*t-x,v=az+ez*t-z;if(u*u+v*v<h*h)return true}return false};
 const sandOK=(x,z)=>{const e=islandElev(x,z);return e>.3&&ISL.elev0(x,z)<4&&!pushOutB(x,z,.8)&&!inDeck(x,z,.5)&&!(ISL.start&&Math.hypot(x-ISL.start.x,z-ISL.start.z)<6)&&!onPath(x,z)&&Math.hypot(x+1377,z-234)>13};/* the beach tennis court near White House stays clear */
 for(let i=0;i<shore.length;i++){const [x,z,gx,gz]=shore[i],tx=-gz,tz=gx,dn=dens(-z),sea=Math.atan2(-gx,-gz);
  // a few sunbathers between the water and the path
  if(Rn()<.4*dn){const o=7+Rn()*16,px=x+gx*o+tx*(Rn()-.5)*4,pz=z+gz*o+tz*(Rn()-.5)*4;if(sandOK(px,pz))liers[Math.floor(Rn()*4)].push([px,H(px,pz)+.04,pz,Math.atan2(gx,gz)+(Rn()-.5)*.6+(Rn()<.5?Math.PI:0),(Rn(),LF(.65))])}
  // small groups sitting on the sand facing the sea, and some in the shade at the top of the beach
  for(const [pr,o0,o1] of [[.75,5,18],[.25,18,30]])if(Rn()<pr*dn){const n=1+Math.floor(Rn()*Rn()*4),cx=x+gx*(o0+Rn()*(o1-o0))+tx*(Rn()-.5)*4,cz=z+gz*(o0+Rn()*(o1-o0))+tz*(Rn()-.5)*4;
   for(let k=0;k<n;k++){const px=cx+tx*(k-(n-1)/2)*.9+(Rn()-.5)*.4,pz=cz+tz*(k-(n-1)/2)*.9+(Rn()-.5)*.4;if(sandOK(px,pz))sitters.push([px,H(px,pz)+.02,pz,sea+(Rn()-.5)*.7,V+(Rn(),LF(.45))])}}
  // people standing knee-deep in the shallows, shifting about
  for(let q=0;q<3;q++)if(Rn()<.5*dn){const o=1+Rn()*22,px=x-gx*o+tx*(Rn()-.5)*5,pz=z-gz*o+tz*(Rn()-.5)*5,e=islandElev(px,pz);if(e<-.08&&e>-.65){const l=.3+Rn()*.8;
   walkers.push([[px,e,pz],[px+tx*l,e,pz+tz*l],[Rn(),.12+Rn()*.15,(Rn(),LF(1)),Rn()<.12?.7:.95+Rn()*.1]])}}
  // walkers along the wet sand
  if(Rn()<.4*dn&&i+7<shore.length){const o=2.5+Rn()*4,j=i+4+Math.floor(Rn()*4),[x2,z2,g2x,g2z]=shore[j];const a=[x+gx*o,0,z+gz*o],b=[x2+g2x*o,0,z2+g2z*o];
   if(Math.hypot(b[0]-a[0],b[2]-a[2])<60&&islandElev(a[0],a[2])>.15&&islandElev(b[0],b[2])>.15){a[1]=H(a[0],a[2]);b[1]=H(b[0],b[2]);walkers.push([a,b,[Rn(),.9+Rn()*.6,(Rn(),LF(.45)),Rn()<.08?.7:.95+Rn()*.1]])}}
  // swimmers off the beach
  if(Rn()<.35*dn){const o=7+Rn()*25,px=x-gx*o,pz=z-gz*o,e=islandElev(px,pz);if(e<-.3&&e>-3.5){const l=3+Rn()*8;swimmers.push([[px,-.04,pz],[px+tx*l,-.04,pz+tz*l],[Rn(),.3+Rn()*.3,(Rn(),Math.floor(Rl()*SWC.length)),1]])}}
 }
 // the other beaches people start on (Puka, Bulabog, Diniwid) get crowds of their own
 const shore2=[];let BUL=null;{const C=['Puka Beach','Bulabog Beach','Diniwid Beach'].map(n=>{const a=D.areas.find(a=>a.n===n);if(!a)return null;let cx=0,cy=0;const m=a.p.length/2;for(let k=0;k<a.p.length;k+=2){cx+=a.p[k];cy+=a.p[k+1]}if(n==='Bulabog Beach')BUL=[cx/m,-cy/m];return[cx/m,cy/m]}).filter(Boolean);
  for(const [x,y] of coastPoints(D,6)){if(!C.some(c=>Math.hypot(c[0]-x,c[1]-y)<300))continue;const z=-y,g=grad(x,z),gl=Math.hypot(g[0],g[1]);if(gl<1e-3)continue;shore2.push([x,z,g[0]/gl,g[1]/gl])}}
 for(let i=0;i<shore2.length;i++){const [x,z,gx,gz]=shore2[i],tx=-gz,tz=gx,dn=1.25,sea=Math.atan2(-gx,-gz),kb=!!BUL&&Math.hypot(x-BUL[0],z-BUL[1])<320;   /* kiteOnly: Bulabog's water is for kitesurfers */
  // a few sunbathers between the water and the path
  if(Rn()<.4*dn){const o=7+Rn()*16,px=x+gx*o+tx*(Rn()-.5)*4,pz=z+gz*o+tz*(Rn()-.5)*4;if(sandOK(px,pz))liers[Math.floor(Rn()*4)].push([px,H(px,pz)+.04,pz,Math.atan2(gx,gz)+(Rn()-.5)*.6+(Rn()<.5?Math.PI:0),(Rn(),LF(.65))])}
  // small groups sitting on the sand facing the sea, and some in the shade at the top of the beach
  for(const [pr,o0,o1] of [[.75,5,18],[.25,18,30]])if(Rn()<pr*dn){const n=1+Math.floor(Rn()*Rn()*4),cx=x+gx*(o0+Rn()*(o1-o0))+tx*(Rn()-.5)*4,cz=z+gz*(o0+Rn()*(o1-o0))+tz*(Rn()-.5)*4;
   for(let k=0;k<n;k++){const px=cx+tx*(k-(n-1)/2)*.9+(Rn()-.5)*.4,pz=cz+tz*(k-(n-1)/2)*.9+(Rn()-.5)*.4;if(sandOK(px,pz))sitters.push([px,H(px,pz)+.02,pz,sea+(Rn()-.5)*.7,V+(Rn(),LF(.45))])}}
  // people standing knee-deep in the shallows, shifting about
  if(!kb)for(let q=0;q<3;q++)if(Rn()<.5*dn){const o=1+Rn()*22,px=x-gx*o+tx*(Rn()-.5)*5,pz=z-gz*o+tz*(Rn()-.5)*5,e=islandElev(px,pz);if(e<-.08&&e>-.65){const l=.3+Rn()*.8;
   walkers.push([[px,e,pz],[px+tx*l,e,pz+tz*l],[Rn(),.12+Rn()*.15,(Rn(),LF(1)),Rn()<.12?.7:.95+Rn()*.1]])}}
  // walkers along the wet sand
  if(Rn()<.4*dn&&i+7<shore2.length){const o=2.5+Rn()*4,j=i+4+Math.floor(Rn()*4),[x2,z2,g2x,g2z]=shore2[j];const a=[x+gx*o,0,z+gz*o],b=[x2+g2x*o,0,z2+g2z*o];
   if(Math.hypot(b[0]-a[0],b[2]-a[2])<60&&islandElev(a[0],a[2])>.15&&islandElev(b[0],b[2])>.15){a[1]=H(a[0],a[2]);b[1]=H(b[0],b[2]);walkers.push([a,b,[Rn(),.9+Rn()*.6,(Rn(),LF(.45)),Rn()<.08?.7:.95+Rn()*.1]])}}
  // swimmers off the beach
  if(!kb&&Rn()<.35*dn){const o=7+Rn()*25,px=x-gx*o,pz=z-gz*o,e=islandElev(px,pz);if(e<-.3&&e>-3.5){const l=3+Rn()*8;swimmers.push([[px,-.04,pz],[px+tx*l,-.04,pz+tz*l],[Rn(),.3+Rn()*.3,(Rn(),Math.floor(Rl()*SWC.length)),1]])}}
 }
 // walkers on the White Beach path
 for(const r of D.roads){if(!(r.c==='footway'||r.c==='path'))continue;const p=r.p;if(!(p[0]<-300&&p[1]>-2650&&p[1]<-40))continue;
  for(let i=0;i<p.length/2-1;i++){const ax=p[2*i],az=-p[2*i+1],bx=p[2*i+2],bz=-p[2*i+3],L=Math.hypot(bx-ax,bz-az);if(L<4)continue;
   const n=Math.floor(L/13*(.6+Rn()*.8)*(.4+1.4*dens(-az)));for(let k=0;k<n;k++){const s0=Rn()*.6,s1=s0+.25+Rn()*.4,lat=(Rn()-.5)*1.2,nx=-(bz-az)/L,nz=(bx-ax)/L;
    const a=[ax+(bx-ax)*s0+nx*lat,0,az+(bz-az)*s0+nz*lat],b=[ax+(bx-ax)*Math.min(1,s1)+nx*lat,0,az+(bz-az)*Math.min(1,s1)+nz*lat];if(islandElev(a[0],a[2])<.2||inDeck(a[0],a[2])||inDeck(b[0],b[2])||inDeck((a[0]+b[0])/2,(a[2]+b[2])/2))continue;
    a[1]=H(a[0],a[2])+.12;b[1]=H(b[0],b[2])+.12;walkers.push([a,b,[Rn(),.8+Rn()*.7,(Rn(),LF(.2)),Rn()<.08?.7:.95+Rn()*.1],.12])}}}
 // nobody walks through anybody: each walker's back-and-forth track must stay clear of every other track and of the people sitting
 // or lying on the sand; a clashing track is shifted sideways onto a free lane, or dropped
 {const G=new Map(),CS=8,key=(i,j)=>i*100000+j,segD=(a,b,c,d)=>{const pd=(p,q,r)=>{const ex=r[0]-q[0],ez=r[1]-q[1],l2=ex*ex+ez*ez||1e-9;let t=((p[0]-q[0])*ex+(p[1]-q[1])*ez)/l2;t=t<0?0:t>1?1:t;return Math.hypot(q[0]+ex*t-p[0],q[1]+ez*t-p[1])};
   const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);if(o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0)return 0;return Math.min(pd(a,c,d),pd(b,c,d),pd(c,a,b),pd(d,a,b))};
  const cells=(a,b,f)=>{for(let i=Math.floor((Math.min(a[0],b[0])-1)/CS);i<=Math.floor((Math.max(a[0],b[0])+1)/CS);i++)for(let j=Math.floor((Math.min(a[1],b[1])-1)/CS);j<=Math.floor((Math.max(a[1],b[1])+1)/CS);j++)f(key(i,j))};
  const add=(a,b)=>{const S=[a,b];cells(a,b,k=>{(G.get(k)||G.set(k,[]).get(k)).push(S)})};
  const clear=(a,b,r)=>{let ok=true;cells(a,b,k=>{if(!ok)return;const L=G.get(k);if(L)for(const S of L)if(segD(a,b,S[0],S[1])<r){ok=false;break}});return ok};
  for(const q of liers.flat().concat(sitters))add([q[0],q[2]],[q[0]+.01,q[2]]);
  const kept=[];let moved=0,dropped=0;
  for(const w of walkers){const A=[w[0][0],w[0][2]],B=[w[1][0],w[1][2]],L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L;let done=false;
   for(const off of [0,.85,-.85,1.7,-1.7,2.6,-2.6]){const a=[A[0]+nx*off,A[1]+nz*off],b=[B[0]+nx*off,B[1]+nz*off];
    if(off&&(islandElev(a[0],a[1])<.15!==islandElev(A[0],A[1])<.15||pushOutB(a[0],a[1],.4)||pushOutB(b[0],b[1],.4)))continue;
    if(clear(a,b,.75)){if(off){w[0]=[a[0],w[0][1],a[1]];w[1]=[b[0],w[1][1],b[1]];moved++}add(a,b);kept.push(w);done=true;break}}
   if(!done)dropped++}
  walkers.length=0;walkers.push(...kept);ISL.counts.walkSep={moved,dropped}}
 try{ISL.counts.daily=dailyLife(walkers,Rl,H)}catch(e){console.warn('daily life',e)}
 const wm=peopleMesh(walkSheet.tex,walkers,{uCols:walkSheet.per,uRows:ND,uFrames:6,uStride:1.5,uFps:0,uW:WW,uH:WH},{},true);
 const am=peopleMesh(walkSheet.tex,Array.from({length:64},()=>[[0,-1000,0],[0,0,1],[0,0,0,0]]),{uCols:walkSheet.per,uRows:ND,uFrames:6,uStride:1.5,uFps:0,uW:WW,uH:WH},{ACTOR:1},true);
 am.geometry.instanceCount=0;for(const k of ['iA','iB','iP'])am.geometry.attributes[k].setUsage(THREE.DynamicDrawUsage);
 const fm=peopleMesh(fightSheet.tex,Array.from({length:32},()=>[[0,-1000,0],[0,0,1],[0,0,0,0]]),{uCols:fightSheet.per,uRows:ND,uFrames:3,uStride:0,uFps:0,uW:WW,uH:WH},{ACTOR:1,POSE:1},true);
 fm.geometry.instanceCount=0;for(const k of ['iA','iB','iP'])fm.geometry.attributes[k].setUsage(THREE.DynamicDrawUsage);
 ISL.swimQ=swimmers;ISL.swimM=peopleMesh(swimSheet.tex,swimmers,{uCols:SWC.length*4,uRows:1,uFrames:4,uStride:0,uFps:3,uW:SW,uH:SH},{SWIM:1},false);
 // sunbathers: camera-facing sprites, nudged towards the camera so the sand never cuts them
 {const Ls=liers.flat().concat(sitters),n=Ls.length,C=new Float32Array(n*3),Y=new Float32Array(n*2);
  Ls.forEach((q,i)=>{C.set([q[0],q[1]+.2,q[2]],i*3);Y.set([q[3],q[4]],i*2)});
  const base=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=base.index;g.attributes.position=base.attributes.position;g.attributes.uv=base.attributes.uv;
  g.setAttribute('iC',new THREE.InstancedBufferAttribute(C,3));g.setAttribute('iY',new THREE.InstancedBufferAttribute(Y,2));g.instanceCount=n;
  const mat=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),pgU(lieSheet.tex),{uCols:{value:lieSheet.per},uS:{value:LS},uNear:PEOPLE_NEAR,uPal:CLOTH.U.uPal}),fog:true,side:THREE.DoubleSide,
   vertexShader:`uniform float uCols,uS;uniform vec4 uNear;attribute vec3 iC;attribute vec2 iY;varying vec2 vUv;varying float vFade;varying float vPg;varying vec3 vTint;
   ${CLOTH.FAR}
   #include <fog_pars_vertex>
   void main(){float sd=fract(iY.y);vTint=sd<.004?vec3(1.):clFar((sd-.01)/.98);float nd=length(iC.xz-uNear.xy);vFade=clamp((uNear.z-nd)/uNear.w,0.,1.);if(vFade>=1.){gl_Position=vec4(0.,0.,2.,1.);return;}vec3 tc=cameraPosition-iC;vec2 n=length(tc.xz)>.001?normalize(tc.xz):vec2(0.,1.);
    float a=atan(n.x,n.y)-iY.x,row=mod(floor(a/${(Math.PI*2/LND).toFixed(8)}+.5)+${LND*64}.,${LND}.),el=atan(tc.y,length(tc.xz)),ei=0.;${LELEV.slice(1).map((e,i)=>`if(el>${((LELEV[i]+e)/2).toFixed(4)})ei=${i+1}.;`).join('')}
    float cc=floor(iY.y)*${NE}.+ei;vPg=floor((cc+.5)/uCols);cc-=vPg*uCols;vUv=vec2((cc+uv.x)/uCols,1.-(row+1.-uv.y)/${LND}.);
    vec4 mvPosition=viewMatrix*vec4(iC,1.);mvPosition.xy+=position.xy*uS;mvPosition.xyz+=(projectionMatrix[2][3]==0.?vec3(0.,0.,1.):normalize(-mvPosition.xyz))*(1.3*clamp((.6-uv.y)*2.,0.,1.));
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
   fragmentShader:`varying vec2 vUv;varying float vFade;varying float vPg;varying vec3 vTint;${pgGLSL(lieSheet.tex)}float p3Ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
   #include <fog_pars_fragment>
   void main(){if(vFade>0.&&p3Ign(gl_FragCoord.xy)<vFade)discard;vec4 c=pg(vUv);if(c.a<.5)discard;gl_FragColor=vec4(c.a<.9?c.rgb*1.11*vTint:c.rgb,1.);
   #include <fog_fragment>
   }`});
  const m=new THREE.Mesh(g,mat);m.frustumCulled=false;scene.add(m);
  const bg=new THREE.InstancedBufferGeometry();bg.index=base.index;bg.attributes.position=base.attributes.position;bg.attributes.uv=base.attributes.uv;
  bg.setAttribute('iC',new THREE.InstancedBufferAttribute(new Float32Array(40*3),3));bg.setAttribute('iY',new THREE.InstancedBufferAttribute(new Float32Array(40*2),2));bg.instanceCount=0;
  const bm=new THREE.Mesh(bg,mat);bm.frustumCulled=false;scene.add(bm);
  ISL.crowd={walkers,wAttr:wm.geometry.attributes.iP,wScale:walkers.map(q=>q[2][3]),V,actorMesh:am,fightMesh:fm,
   lie:{C:g.attributes.iC,Y:g.attributes.iY,n},lieY:Ls.map(q=>q[1]+.2),bodies:{geo:bg,C:bg.attributes.iC,Y:bg.attributes.iY,cap:40}}}
 ISL.counts.people={walkers:walkers.length,swimmers:swimmers.length,sunbathers:liers.flat().length,sitting:sitters.length,sheetBakeMs:Math.round(BAKE_MS)};
}
//@@ 2130 PRONE
/* PRONE: sunbathers lying on their fronts on towels and mats along White Beach, back up, cheek on folded arms,
   feet in the air. Daytime only. */
var PRONE={built:false,err:0,list:[],
 build(){if(this.built)return true;if(typeof NPPL==='undefined'||!NPPL.plen||!ISL.ready)return false;const n=APP?10:18,sk=['#f1c9a5','#e0a878','#c98a5a','#8a5a3a','#f4d2b8'],tw=['#e8372c','#2f7fd1','#f6d34a','#3aa655','#f08ac0','#ffffff','#f2a51c'];
  for(let k=0;k<n;k++){const a=NPPL.at(NPPL.plen*(.05+((k*.618)%1)*.9));if(!a)continue;let [x,z,tx,tz]=a;const l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x+nx*15,z+nz*15)>islandElev(x-nx*15,z-nz*15)){nx=-nx;nz=-nz}
   const back=4+(k%4)*2.5,px=x-nx*back+tx/l*(k%3-1)*2,pz=z-nz*back+tz/l*(k%3-1)*2;if(islandElev(px,pz)<.05||blocked(px,pz))continue;
   const g=new THREE.Group();g.position.set(px,Math.max(0,heightAt(px,pz)),pz);g.rotation.y=Math.atan2(tx,tz)+(k%2?Math.PI:0)+(Math.random()-.5)*.4;scene.add(g);
   const t=new THREE.Mesh(B(.8,.02,1.9),toon({color:tw[k%tw.length]}));t.position.y=.01;g.add(t);
   const fem=k%3!==2,c=['#e04a6a','#2f7fd1','#1a1a1a','#f6d34a'][k%4];
   try{g.add(FIG.person({fem:fem?1:0,skin:sk[k%sk.length],top:c,topKind:fem?(k%2?'swim':'bikini'):'none',bottom:fem?c:'#2a4a8a',bottomKind:fem?'none':'trunks',hair:['#2a1a10','#e8c070','#121010','#8a4a2a'][k%4],style:fem?['bun','pony','braids'][k%3]:''},'front',1))}catch(e){console.warn('prone',e)}
   this.list.push(g)}return this.built=true},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('prone',e);if(++this.err>5)this.built=true}}return}
  const on=!(typeof NIGHT!=='undefined'&&NIGHT.on);if(on!==this.on){this.on=on;for(const g of this.list)g.visible=on}}};
//@@ 2220 BEACHT

/* BEACHT: few people on the sand at 8 am, the beach full by lunchtime, thinning out late in the afternoon.
   Each sunbather has a fixed place in the arrival order; the ones not yet here are kept off the sand.
   Everyone lying or sitting on the sand wears swimwear (speedos, trunks, bikinis, swimsuits). */
var BEACHT={t:0,init:false,mine:null,SW:[2,3,11,13,19,22,24,25,26,27,28,29,30,31,32,33],
 fill(){if(typeof TOD==='undefined')return 1;const [a,b]=TOD.H[TOD.ph],h=a+(b-a)*Math.min(1,TOD.t/TOD.LEN[TOD.ph]);
  if(h<8||h>=19)return .12;if(h<12)return .15+.85*(h-8)/4;if(h<16)return 1;return 1-.6*(h-16)/3},
 step(dt){const C=typeof ISL!=='undefined'&&ISL.crowd;if(!C||!C.lie||!C.lieY)return;const Y=C.lie.Y.array,P=C.lie.C.array,n=C.lieY.length;
  if(!this.init){this.init=true;this.mine=new Uint8Array(n);const V=C.V||1,SW=this.SW;
   for(let i=0;i<n;i++){const v=Y[i*2+1],lk=v%V;if(!SW.includes(lk))Y[i*2+1]=v-lk+SW[(i*7)%SW.length]}C.lie.Y.needsUpdate=true;this.t=0}
  if((this.t-=dt)>0)return;this.t=2;const f=this.fill();let ch=false;
  for(let i=0;i<n;i++){const want=((i*.6180339)%1)<f;
   if(!want&&!this.mine[i]&&P[i*3+1]>-500){P[i*3+1]=-1000;this.mine[i]=1;ch=true}
   else if(want&&this.mine[i]){P[i*3+1]=C.lieY[i];this.mine[i]=0;ch=true}}
  if(ch)C.lie.C.needsUpdate=true}};
//@@ 2310 SHADEPPL
/* SHADEPPL: whenever there's a big bushy tree, there are people under it (Kareem's note from the beach). Under the broadleaf
   shade trees, flame trees and mangoes, a mat or two and people sitting out of the sun: most trees near the beach, some inland.
   Capped, and each group only drawn when you are near, so phones stay smooth. */
var SHADEPPL={built:false,err:0,G:[],
 build(){if(this.built)return true;if(typeof TREES==='undefined'||TREES.length<100||typeof NPPL==='undefined'||!NPPL.path||typeof personModel!=='function')return false;
  const B=[];for(let q=0;q<NPPL.plen;q+=8){const a=NPPL.at(q);B.push([a[0],a[1]])}
  const nearB=(x,z)=>{let d=1e9;for(const b of B){const e=Math.abs(b[0]-x)+Math.abs(b[1]-z);if(e<d)d=e}return d};
  let seed=7;const Rn=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};const cells=new Set();let n=0;
  for(const T of TREES){if(n>=220)break;const t=T[0];if(t<4||t>7)continue;const x=T[1],z=T[3],y=T[2],s=T[4]||1;
   const db=nearB(x,z),pr=db<70?.8:.06;if(Rn()>pr)continue;const ck=Math.floor(x/25)+'_'+Math.floor(z/25);if(cells.has(ck))continue;cells.add(ck);
   const g=new THREE.Group();g.position.set(x,y,z);const k=1+Math.floor(Rn()*3),a0=Rn()*6.28;
   for(let i=0;i<k;i++){const a=a0+i*1.9,r=1.4+Rn()*1.6*s,mx=Math.cos(a)*r,mz=Math.sin(a)*r;
    if(Rn()<.7){const mat=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.9),toon({color:['#3a8ac0','#c84a6a','#e0b040','#6a4ac0','#40a080','#e07a30'][Math.floor(Rn()*6)]}));mat.rotation.x=-Math.PI/2;mat.rotation.z=Rn()*3;mat.position.set(mx,.04,mz);g.add(mat)}
    const pl=FIG.person(Object.assign({},regLook(Math.floor(Rn()*40)),{hat:null}),['lean','knee','hug','knee','hug','back'][Math.floor(Rn()*6)],0);
    pl.position.set(mx,.03,mz);pl.rotation.y=Math.atan2(mx,mz)+(Rn()-.5)*1.6;g.add(pl)}
   g.visible=false;scene.add(g);this.G.push(g);n++}
  return this.built=true},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1.5;try{this.build()}catch(e){console.warn('shadeppl',e);if(++this.err>5)this.built=true}}return}
  if((this.vT=(this.vT||0)-dt)>0)return;this.vT=.5;const p=player.position;for(const g of this.G){const d=Math.abs(g.position.x-p.x)+Math.abs(g.position.z-p.z);g.visible=d<180}}};
//@@ 2390 MAINP

/* MAINP: a "main player", from Kareem's beach photo: a local character who will get a role later. For now he only stands out:
   a tall red-and-yellow striped hat with a pom-pom, a grey T-shirt, black shorts, barefoot. Outfit only, not the real man's face. */
var MAINP={built:false,tries:0,
 build(){if(this.built||this.tries>6)return;if((this.w=(this.w||0)+1)%60)return;this.tries++;let s=null;
  for(let r=0;r<40&&!s;r+=2)for(let a=0;a<6.28&&!s;a+=.4){const x=-1492+Math.cos(a)*r,z=96+Math.sin(a)*r,e=islandElev(x,z);if(e>.35&&e<1.6&&!pushOutB(x,z,.8))s=[x,z]}
  if(!s)return;this.built=true;this.x=s[0];this.z=s[1];
  const P=personModel({skin:'#9a6440',top:'#7a7c80',topKind:'tee',trim:'#e0e0e0',bottom:'#141416',bottomKind:'shorts',hair:'#111',hat:null,bare:true});
  const hg=new THREE.Group();for(let i=0;i<5;i++){const c=new THREE.Mesh(CY(.17-i*.012,.17-i*.01,.14,12),toon({color:i%2?'#f4d040':'#d8282a'}));c.position.y=i*.14;hg.add(c)}
  const br=new THREE.Mesh(CY(.3,.3,.03,16),toon({color:'#d8282a'}));br.position.y=-.06;hg.add(br);
  const pp=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),toon({color:'#f4f4f4'}));pp.position.y=.72;hg.add(pp);
  P.g.updateMatrixWorld(true);let top=0;P.g.traverse(o=>{if(o.isMesh){const bb=new THREE.Box3().setFromObject(o);top=Math.max(top,bb.max.y)}});hg.position.y=top-.02;hg.rotation.z=.12;P.g.add(hg);
  P.g.position.set(s[0],Math.max(0,heightAt(s[0],s[1])),s[1]);scene.add(P.g);this.P=P;
  HINTS.unshift(()=>this.hint())},
 hint(){if(!this.built||car.driving)return '';return Math.hypot(player.position.x-this.x,player.position.z-this.z)<4?'The man in the striped hat looks you over. "Not yet, friend. I\'ll find you when I need you."':''},
 step(dt){if(!this.built){this.build();return}const d=Math.hypot(player.position.x-this.x,player.position.z-this.z);
  if(d<12){const want=Math.atan2(player.position.x-this.x,player.position.z-this.z);let df=want-this.P.g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));this.P.g.rotation.y+=df*Math.min(1,dt*3)}}};
