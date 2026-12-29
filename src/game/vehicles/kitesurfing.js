// Kitesurfing at Bulabog: the riders and your own kite.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0670 KITE, KITE_V, KITE_M, KITE_SD, KITE_wind, KITE_dir, KITE_sd, KITE_SCH, KITE_pt, KITE_geo, …
// ---------- kitesurfing at Bulabog: riders off the beach, kites on the sand, and a kite the player can fly ----------
// One steady wind for the whole game, from the ENE (onshore at Bulabog): KITE.wind = {x,z: unit vector the air moves
// toward, speed: m/s}; KITE_build uses BOAT.wind instead if the boats module made one. A kite sits on its wind window,
// a quarter sphere downwind of the rider: c = clock angle round the window's edge (0 overhead, +-PI/2 at the water on
// the rider's right/left, looking downwind), p = 0..1, how far it has swept in toward straight downwind (more power).
// Kites come in 4 colour schemes (an InstancedMesh each, flying and lying kites together), riders in 2 looks, boards
// in one tinted InstancedMesh, all the lines in one LineSegments; the kite schools' huts, racks and flags are one mesh.
const KITE={wind:{x:-.906,z:.423,speed:9},w:{x:-.906,z:.423,s:9,rx:-.423,rz:-.906},ready:false,vis:true,gk:[],meshes:[],km:[],rm:[],
 P:null,NR:0,LEN:24.5,reach:5.5,focus:new THREE.Vector3(),bar:new THREE.Vector3(0,1.35,0)};
const KITE_V=[0,1,2,3,4,5,6,7].map(()=>new THREE.Vector3()),KITE_M=new THREE.Matrix4(),KITE_SD=[0,0];
function KITE_wind(){const w=KITE.wind,l=Math.hypot(w.x,w.z)||1,o=KITE.w;o.x=w.x/l;o.z=w.z/l;o.s=+w.speed||(l>1.5?l:9);o.rx=-o.z;o.rz=o.x;return o}
// unit vector from the bar to a kite at clock angle c and depth p (into v)
function KITE_dir(c,p,v){const w=KITE.w,q=p*1.26,cq=Math.cos(q),sq=Math.sin(q),s=Math.sin(c)*cq;return v.set(s*w.rx+sq*w.x,Math.cos(c)*cq,s*w.rz+sq*w.z)}
// along-beach position s and distance out from the water's edge d of a point (into o)
function KITE_sd(x,z,o){const Q=KITE,s=(x-Q.cx)*Q.ux+(z-Q.cz)*Q.uz,i=Math.max(0,Math.min(Q.sh.length-1,Math.round((s-Q.s0)/10)));o[0]=s;o[1]=(x-Q.cx)*Q.nx+(z-Q.cz)*Q.nz-Q.sh[i];return o}
// leading-edge inflatable kite: a fat curved tube in front, the canopy arched behind it, struts across. Frame: +y away
// from the rider (the wingtips point at him), +z toward the leading edge, origin at the top of the arc; 8 m tip to tip.
const KITE_SCH=[
 {le:'#1f2a4a',st:'#1f2a4a',cv:(i,j,n)=>i===0||i===n-1?'#1f2a4a':Math.abs(i-(n-1)/2)<2?'#f6d34a':'#f2832c'},
 {le:'#f4f1ea',st:'#f4f1ea',cv:(i,j)=>j===2?'#a8e04a':'#2fc0d8'},
 {le:'#23202a',st:'#23202a',cv:(i,j,n)=>Math.abs(i-(n-1)/2)<1?'#f4f1ea':'#e8372c'},
 {le:'#e0489a',st:'#e0489a',cv:(i,j,n)=>i<2||i>n-3?'#7b4fc9':'#f4f1ea'}];
function KITE_pt(u,f,b){const th=u*1.2,s=Math.sin(th),c=Math.cos(th),ch=2.7*(1-.62*u*u),o=(b||0)+.22*ch*Math.sin(Math.PI*f);return[4.3*s+s*o,4.3*(c-1)+c*o,.9*(1-u*u)-ch*f]}
function KITE_geo(S){
 const P=[],C=[],col=new THREE.Color(),q=(a,b,c,d,h)=>{col.set(h);P.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<6;i++)C.push(col.r,col.g,col.b)};
 const n=12;for(let i=0;i<n;i++)for(let j=0;j<3;j++){const u0=-1+2*i/n,u1=u0+2/n,f0=j/3,f1=f0+1/3;q(KITE_pt(u0,f0),KITE_pt(u1,f0),KITE_pt(u1,f1),KITE_pt(u0,f1),S.cv(i,j,n))}
 const ring=u=>{const th=u*1.2,s=Math.sin(th),c=Math.cos(th),r=.28*(1-.45*u*u),o=KITE_pt(u,0);return[[o[0]+s*r,o[1]+c*r,o[2]],[o[0],o[1],o[2]+r],[o[0]-s*r,o[1]-c*r,o[2]],[o[0],o[1],o[2]-r]]};
 for(let i=0;i<16;i++){const a=ring(-1+i/8),b=ring(-1+(i+1)/8);for(let k=0;k<4;k++)q(a[k],b[k],b[(k+1)%4],a[(k+1)%4],S.le)}
 for(const u of [-.68,-.34,0,.34,.68])for(let j=0;j<3;j++){const f0=j*.27,f1=f0+.27;
  q(KITE_pt(u-.022,f0),KITE_pt(u-.022,f1),KITE_pt(u,f1,.14),KITE_pt(u,f0,.14),S.st);q(KITE_pt(u,f0,.14),KITE_pt(u,f1,.14),KITE_pt(u+.022,f1),KITE_pt(u+.022,f0),S.st)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g}
// twin-tip board along +x (white deck, tinted per instance), and a rider leaning back on the bar, facing +z
function KITE_boardGeo(){return kit([[B(1.22,.07,.44),'#ffffff',[0,.035,0]],[B(.2,.06,.4),'#ffffff',[.68,.06,0],[0,0,.22]],[B(.2,.06,.4),'#ffffff',[-.68,.06,0],[0,0,-.22]],
 [B(.11,.07,.3),'#38343f',[.3,.1,0]],[B(.11,.07,.3),'#38343f',[-.3,.1,0]]])}
const KITE_LOOKS=[{skin:'#c98b5e',top:'#f6d34a',topKind:'tank',bottom:'#23202a',bottomKind:'trunks',hair:'#2a1e18',hat:'cap',hatC:'#2f7fd0',shades:true,bare:true},
 {skin:'#e8b48c',top:'#2fa3c8',topKind:'shirt',bottom:'#e8372c',bottomKind:'shorts',hair:'#b9863e',bare:true}];
function KITE_riderGeo(look){
 const M=personModel(look),dk=toon({color:'#23202a'}),h=new THREE.Mesh(B(.46,.17,.29),dk),bar=new THREE.Mesh(B(.62,.05,.05),dk);
 h.position.set(0,1.0,0);bar.position.set(0,1.24,.55);M.body.add(h,bar);
 M.legs.forEach((l,i)=>{l.rotation.z=(i?1:-1)*.3});M.arms.forEach((a,i)=>{a.rotation.x=-1.25;a.rotation.z=(i?-1:1)*.1});
 M.body.rotation.x=-.45;M.g.updateMatrixWorld(true);bar.getWorldPosition(KITE.bar);return mergeGroup(M.g)}
// kite school props: an open bamboo hut with a thatched roof, a board rack, feather flags (plain colours, no lettering)
function KITE_props(){const BM='#c9a46a',WD='#7a5a3a';
 const hut=kit([...[[1.5,1.5],[1.5,-1.5],[-1.5,1.5],[-1.5,-1.5]].map(([x,z])=>[CY(.09,.11,2.6),BM,[x,1.3,z]]),[new THREE.ConeGeometry(2.75,1.5,4),'#a07d45',[0,3.3,0],[0,Math.PI/4,0]],
  [B(3.3,.3,.08),'#2fc0d8',[0,2.45,1.55]],[B(3.3,.3,.08),'#2fc0d8',[0,2.45,-1.55]],[B(2.4,.9,.55),'#8a6a48',[0,.45,1.05]],[B(2.5,.08,.65),BM,[0,.94,1.05]],[B(.9,.45,.5),'#e8e2d4',[-.8,.22,-.9]]]);
 const rack=kit([[B(.1,1.3,.1),WD,[-1.25,.65,0]],[B(.1,1.3,.1),WD,[1.25,.65,0]],[B(2.7,.08,.1),WD,[0,1.25,0]],[B(2.7,.08,.1),WD,[0,.55,0]],
  ...['#f6d34a','#e8372c','#2fc0d8','#a8e04a','#f2832c'].map((c,i)=>[B(.42,1.42,.07),c,[-1+i*.5,.72,.3],[-.28,0,0]])]);
 const flag=c=>{const s=new THREE.Shape();s.moveTo(0,1);s.lineTo(.72,1);s.lineTo(.78,3.4);s.quadraticCurveTo(.62,4.3,0,4.5);s.lineTo(0,1);
  return kit([[CY(.04,.05,4.6),'#d9d6de',[0,2.3,0]],[new THREE.ShapeGeometry(s),c,[.05,0,0]],[B(.08,2.9,.05),'#f4f1ea',[.45,2.55,0]]])};
 return{hut,rack,flags:['#e8372c','#2fc0d8','#f6d34a','#e0489a'].map(flag)}}
// bake [geometry,x,y,z,yaw] placements into one vertex-coloured geometry
function KITE_merge(list){const P=[],N=[],C=[],m=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3();
 for(const [g,x,y,z,yaw] of list){m.makeRotationY(yaw).setPosition(x,y,z);nm.getNormalMatrix(m);const pa=g.attributes.position,na=g.attributes.normal,ca=g.attributes.color;
  for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(ca.getX(i),ca.getY(i),ca.getZ(i))}}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return o}
// a kite lying leading edge down on the sand or the water, facing into the wind, its canopy arched downwind
function KITE_lie(im,j,x,y,z){const w=KITE.w,V=KITE_V,X=V[5].set(w.rx,0,w.rz),Z=V[6].set(-w.x*.342,-.94,-w.z*.342),Y=V[7].crossVectors(Z,X);
 KITE_M.makeBasis(X,Y,Z).setPosition(x,y+1.09,z);im.setMatrixAt(j,KITE_M)}
function KITE_ground(g){const Q=KITE,w=Q.w;KITE_lie(Q.km[g.sc],g.j,g.x,g.y,g.z);g.mx=g.x+w.x*1.37;g.mz=g.z+w.z*1.37;
 _o.position.set(g.bx,g.by,g.bz);_o.rotation.set(0,g.byaw,0);_o.scale.setScalar(1);_o.updateMatrix();Q.bm.setMatrixAt(g.bj,_o.matrix);
 Q.km[g.sc].instanceMatrix.needsUpdate=Q.bm.instanceMatrix.needsUpdate=true}
// a flying kite at kp on line direction L, its leading edge into the apparent wind (the wind less its own velocity vel);
// its two lines run from the ends of the bar (at bx,by,bz across a rider facing yaw ry) to the wingtips, in line slot li.
// Returns the height of its lowest point (a wingtip or the nose).
function KITE_fly(im,j,kp,L,vel,li,bx,by,bz,ry){
 const w=KITE.w,V=KITE_V,F=V[3].set(vel.x-w.x*w.s,vel.y,vel.z-w.z*w.s);F.addScaledVector(L,-F.dot(L));
 if(F.lengthSq()<1e-4)F.set(0,1,0).addScaledVector(L,-L.y);if(F.lengthSq()<1e-6)F.set(-w.x,0,-w.z);
 F.normalize();const X=V[4].crossVectors(L,F);KITE_M.makeBasis(X,L,F).setPosition(kp);im.setMatrixAt(j,KITE_M);
 const A=KITE.lines.geometry.attributes.position.array,cr=Math.cos(ry),sr=Math.sin(ry),s=X.x*cr-X.z*sr>0?4.2:-4.2;
 for(let e=0;e<2;e++){const g=e?-1:1,i=li*12+e*6;A[i]=bx+cr*.3*g;A[i+1]=by;A[i+2]=bz-sr*.3*g;
  A[i+3]=kp.x+X.x*s*g-L.x*2.66-F.x*.5;A[i+4]=kp.y+X.y*s*g-L.y*2.66-F.y*.5;A[i+5]=kp.z+X.z*s*g-L.z*2.66-F.z*.5}
 return Math.min(A[li*12+4],A[li*12+10],kp.y+F.y*.9-.25)}
// built once with the island (init hook): wind, the beach's frame, riders, kites on the sand, the schools' props
function KITE_build(D){try{
 try{if(typeof BOAT!=='undefined'&&BOAT&&BOAT.wind&&isFinite(BOAT.wind.x)&&isFinite(BOAT.wind.z)&&Math.hypot(BOAT.wind.x,BOAT.wind.z)>1e-3)KITE.wind=BOAT.wind}catch(e){}   // the boats' wind, if they have one
 const Q=KITE,w=KITE_wind();let rs=29;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 // Bulabog Beach: the main coastline within 500 m of the place name, fitted with a straight line (U along it, N out to sea)
 const bp=D.pois.find(p=>p.k==='place'&&/bulabog/i.test(p.n))||{x:138,y:-964},px=bp.x,pz=-bp.y,ring=D.coast.reduce((a,b)=>b.length>a.length?b:a),cp=[];
 for(let i=0;i<ring.length-1;i++){const [ax,ay]=ring[i],[ex,ey]=ring[i+1],L=Math.hypot(ex-ax,ey-ay),n=Math.max(1,Math.ceil(L/8));
  for(let k=0;k<n;k++){const x=ax+(ex-ax)*k/n,z=-(ay+(ey-ay)*k/n);if(Math.hypot(x-px,z-pz)<500)cp.push([x,z])}}
 if(cp.length<30)return;
 let cx=0,cz=0;for(const q of cp){cx+=q[0];cz+=q[1]}cx/=cp.length;cz/=cp.length;
 let sxx=0,sxz=0,szz=0;for(const q of cp){const dx=q[0]-cx,dz=q[1]-cz;sxx+=dx*dx;sxz+=dx*dz;szz+=dz*dz}
 const an=.5*Math.atan2(2*sxz,sxx-szz),ux=Math.cos(an),uz=Math.sin(an);let nx=-uz,nz=ux;if(islandElev(cx+nx*90,cz+nz*90)>islandElev(cx-nx*90,cz-nz*90)){nx=-nx;nz=-nz}
 let s0=1e9,s1=-1e9;for(const q of cp){const s=(q[0]-cx)*ux+(q[1]-cz)*uz;s0=Math.min(s0,s);s1=Math.max(s1,s)}
 // where the water's edge is (along N) every 10 m of beach
 const NB=Math.ceil((s1-s0)/10)+1,sh=new Float32Array(NB).fill(-1e9);
 for(const q of cp){const i=Math.round(((q[0]-cx)*ux+(q[1]-cz)*uz-s0)/10),d=(q[0]-cx)*nx+(q[1]-cz)*nz;if(d>sh[i])sh[i]=d}
 for(let i=1;i<NB;i++)if(sh[i]<-1e8)sh[i]=sh[i-1];for(let i=NB-2;i>=0;i--)if(sh[i]<-1e8)sh[i]=sh[i+1];
 Object.assign(Q,{cx,cz,ux,uz,nx,nz,s0,s1,sh});
 const sd=KITE_SD,at=(s,d)=>{const i=Math.max(0,Math.min(NB-1,Math.round((s-s0)/10))),o=sh[i]+d;return[cx+ux*s+nx*o,cz+uz*s+nz*o]};
 // distance to the nearest coast (any island or rock), for keeping riders off the beach and the islet
 const cg=new Map();for(const [x,y] of coastPoints(D,8)){const z=-y;if(Math.abs(x-cx)>1300||Math.abs(z-cz)>1300)continue;const k=Math.floor(x/40)*100000+Math.floor(z/40);(cg.get(k)||cg.set(k,[]).get(k)).push(x,z)}
 const cdist=(x,z)=>{let d2=1e9;const i0=Math.floor(x/40),j0=Math.floor(z/40);for(let i=i0-2;i<=i0+2;i++)for(let j=j0-2;j<=j0+2;j++){const L=cg.get(i*100000+j);if(L)for(let k=0;k<L.length;k+=2)d2=Math.min(d2,(L[k]-x)**2+(L[k+1]-z)**2)}return Math.sqrt(d2)};
 const boats=(life.boats||[]).filter(b=>Math.abs(b.x-cx)<900&&Math.abs(b.z-cz)<900);
 const wet=(x,z,nr)=>{if(islandElev(x,z)>(nr?-.45:-.9)||cdist(x,z)<(nr?11:30))return false;KITE_sd(x,z,sd);return sd[1]<290&&sd[0]>s0+25&&sd[0]<s1-25&&!boats.some(b=>Math.abs(b.x-x)<16&&Math.abs(b.z-z)<16)};
 // riders: each reaches back and forth across the wind on its own lane in the lagoon
 const lanes=[];
 for(let n=0;n<600&&lanes.length<14;n++){
  const nr=lanes.length<5&&n<420,s=s0+60+R()*(s1-s0-120),[x0,z0]=at(s,nr?14+R()*14:35+Math.pow(R(),1.3)*230);let A=nr?40+R()*60:50+R()*90,ok=false;   /* nearShore: five riders cruise just off the beach */
  for(let k=0;k<5;k++){ok=true;for(let f=-1;f<=1.001;f+=.125){const o=Math.abs(f)>.9?6:0;if(!wet(x0+w.rx*A*f+w.x*o,z0+w.rz*A*f+w.z*o,nr)){ok=false;break}}if(ok)break;A*=.78}
  if(!ok||A<30||lanes.some(l=>{const dx=l.x0-x0,dz=l.z0-z0;return Math.abs(dx*w.x+dz*w.z)<(nr?9:14)&&Math.abs(dx*w.rx+dz*w.rz)<l.A+A+10}))continue;
  lanes.push({x0,z0,A,tx:w.rx,tz:w.rz,wx:w.x,wz:w.z,kt:-9,om:(7+R()*4)/A,ph:R()*6.283,c0:.78+R()*.25,ph2:R()*6.283,jn:4+R()*20,j0:-1,jd:2,jh:3,spin:0,sc:lanes.length%4,rl:lanes.length%2,li:lanes.length})}
 // kite schools: the kite places along this beach, grouped; two kites on the dry sand in front of each, a flag between
 // them, and a hut with a board rack behind every other one
 const spots=[];for(const p of D.pois){if(p.k!=='kite')continue;KITE_sd(p.x,-p.y,sd);if(sd[0]<s0+20||sd[0]>s1-20||sd[1]<-260||sd[1]>30)continue;
  const o=spots.find(q=>Math.abs(q.s-sd[0])<36);if(o){o.s=(o.s*o.n+sd[0])/(o.n+1);o.n++}else spots.push({s:sd[0],n:1})}
 if(spots.length<4)for(let s=s0+80;s<s1-80;s+=140)spots.push({s,n:1});
 spots.sort((a,b)=>a.s-b.s);
 const sand=s=>{for(let d=2;d>-30;d-=1){const [x,z]=at(s,d);if(islandElev(x,z)>.42)return d}return null};
 const dry=(x,z,r)=>{const e=islandElev(x,z);return e>.3&&e<1.05&&!pushOutB(x,z,r)};
 const gk=[],props=[],P3=KITE_props(),yawN=Math.atan2(nx,nz),addKite=s=>{const d=sand(s);if(d==null)return false;
  const [lx,lz]=at(s,d-1.5),x=lx+w.x*.31,z=lz+w.z*.31,tip=(k)=>[x+w.rx*4*k+w.x*2.6,z+w.rz*4*k+w.z*2.6];
  if(!dry(lx,lz,1)||!dry(...tip(1),1)||!dry(...tip(-1),1)||!dry(x+w.x*1.4,z+w.z*1.4,1)||gk.some(g=>Math.hypot(g.x-x,g.z-z)<9.5))return false;
  let bx=x+w.rx*5.4+w.x*1.2,bz=z+w.rz*5.4+w.z*1.2;if(!dry(bx,bz,.6)){bx=x+w.x*2.2;bz=z+w.z*2.2}
  const y=islandH(x,z)-.05,by=islandH(bx,bz)+.01,byaw=Math.atan2(-w.z,w.x);gk.push({x,y,z,hx:x,hy:y,hz:z,bx,by,bz,byaw,gbx:bx,gby:by,gbz:bz,gbyaw:byaw,sc:gk.length%4,held:false});return true};
 spots.forEach((sp,i)=>{const a=addKite(sp.s-5.5),b=addKite(sp.s+5.5);if(!a&&!b)return;
  const d=sand(sp.s);if(d!=null){const [fx,fz]=at(sp.s,d-3);if(dry(fx,fz,.5)){props.push([P3.flags[i%4],fx,islandH(fx,fz)-.05,fz,yawN]);addCirc(fx,fz,.12)}}
  if(i%2||d==null)return;
  for(let dd=d-11;dd>d-36;dd-=2){const [hx,hz]=at(sp.s,dd),e=islandElev(hx,hz);if(e<.8||e>1.8||pushOutB(hx,hz,3))continue;
   props.push([P3.hut,hx,islandH(hx,hz)-.05,hz,yawN]);for(const [ox,oz] of [[1.5,1.5],[1.5,-1.5],[-1.5,1.5],[-1.5,-1.5]])addCirc(hx+ox*Math.cos(yawN)+oz*Math.sin(yawN),hz-ox*Math.sin(yawN)+oz*Math.cos(yawN),.2);
   addCirc(hx+nx*1.05,hz+nz*1.05,.6);
   const rx=hx+ux*4.2,rz=hz+uz*4.2;if(!pushOutB(rx,rz,1.6)&&islandElev(rx,rz)>.3){props.push([P3.rack,rx,islandH(rx,rz)-.05,rz,yawN]);addCirc(rx+ux*.8,rz+uz*.8,.55);addCirc(rx-ux*.8,rz-uz*.8,.55)}
   break}});
 for(let s=s0+40;gk.length<16&&s<s1-40;s+=31)addKite(s);   // and more along the rest of the beach
 // meshes: kite schemes hold flying and lying kites alike
 const nK=[0,0,0,0],nR=[0,0];for(const l of lanes){l.kj=nK[l.sc]++;l.rj=nR[l.rl]++}for(const g of gk)g.j=nK[g.sc]++;
 const inst=(geo,n,mt)=>{const im=new THREE.InstancedMesh(geo,mt||kitMat,Math.max(1,n));im.count=n;im.frustumCulled=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.castShadow=false;im.receiveShadow=true;scene.add(im);Q.meshes.push(im);return im};
 Q.km=KITE_SCH.map((S,i)=>inst(KITE_geo(S),nK[i]));Q.rm=KITE_LOOKS.map((L,i)=>inst(KITE_riderGeo(L),nR[i]));
 // the tinted boards get their own material: r128 does not recompile a shared material's shader for instanceColor,
 // so sharing kitMat would leave the boards untinted or turn every other kitMat instanced mesh black
 Q.bm=inst(KITE_boardGeo(),lanes.length+gk.length,kitMat.clone());
 const BC=['#f6d34a','#e8372c','#2fc0d8','#a8e04a','#f2832c','#e0489a','#f4f1ea'].map(c=>new THREE.Color(c));
 lanes.forEach((l,i)=>{l.bj=i;Q.bm.setColorAt(i,BC[i%7])});gk.forEach((g,i)=>{g.bj=lanes.length+i;Q.bm.setColorAt(g.bj,BC[(i+3)%7])});Q.bm.instanceColor.needsUpdate=true;
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array((lanes.length+1)*12),3).setUsage(THREE.DynamicDrawUsage));lg.setDrawRange(0,lanes.length*4);
 Q.lines=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:'#3a3640',transparent:true,opacity:.1,depthWrite:false}));/* kite lines: barely there */Q.lines.frustumCulled=false;scene.add(Q.lines);Q.meshes.push(Q.lines);
 Q.lines.onBeforeRender=()=>{if(where!=='island'){Q.vis=false;for(const m of Q.meshes)m.visible=false}};   // off the island (stepLife stops): hide them
 if(props.length){const m=new THREE.Mesh(KITE_merge(props),kitMat);m.castShadow=m.receiveShadow=true;scene.add(m)}
 Q.gk=gk;Q.NR=lanes.length;gk.forEach(KITE_ground);life.kites.push(...lanes);
 Q.vis=false;for(const m of Q.meshes)m.visible=false;
 USES.push(KITE_use);HINTS.push(KITE_hint);Q.ready=true;
 if(ISL.counts)ISL.counts.kites={riders:lanes.length,onSand:gk.length,props:props.length};
}catch(e){console.warn('kites:',e)}}
// per frame from stepLife (only on the island): show the kites near Bulabog, hide them far away
function KITE_on(dirty){const Q=KITE;if(!Q.ready)return false;const near=Math.abs(focus.x-Q.cx)<1100&&Math.abs(focus.z-Q.cz)<1100||!!(MODE&&MODE.name==='kite');
 if(near!==Q.vis){Q.vis=near;for(const m of Q.meshes)m.visible=near}
 if(!near)return false;KITE_wind();for(const m of Q.km)dirty.add(m);for(const m of Q.rm)dirty.add(m);dirty.add(Q.bm);Q.lines.geometry.attributes.position.needsUpdate=true;return true}
// one rider on its lane: reaching across the wind with the kite on the side he is heading for; at each end he carves
// round through downwind while the kite goes over the top; now and then mid-run the kite is sent up and he jumps
function KITE_ai(k){if(k.tx===undefined)return;
 if(k.downT>t){const Q=KITE;_o.position.set(k.dx,-.12,k.dz);_o.rotation.set(Math.PI/2,0,k.dr);_o.scale.setScalar(1);_o.updateMatrix();Q.rm[k.rl].setMatrixAt(k.rj,_o.matrix);_o.position.set(k.dx+1,0,k.dz+.5);_o.rotation.set(0,k.dr,0);_o.updateMatrix();Q.bm.setMatrixAt(k.bj,_o.matrix);return}
 const Q=KITE,w=Q.w,V=KITE_V,a=t*k.om+k.ph,sa=Math.sin(a),sd=Math.max(-1,Math.min(1,Math.cos(a)*3)),turn=1-Math.abs(sd);
 let jf=0,spin=0;
 if(k.j0<0&&t>k.jn){const h=Math.abs(Math.sin(k.ph*91.7+t*.37)),jd=1.6+h*1.2;
  if(turn<.01&&Math.cos(a)*Math.cos(a+k.om*jd)>.12){k.j0=t;k.jd=jd;k.jh=2+h*4;k.spin=h*7%1<.35?(sd>0?6.283:-6.283):0;k.jn=t+jd+8+Math.abs(Math.sin(t*1.3+k.ph*7))*22}else k.jn=t+.5}   // only if it lands before the turn
 if(k.j0>=0){const f=(t-k.j0)/k.jd;if(f>=1||f<0)k.j0=-1;else{jf=Math.sin(Math.PI*f);spin=k.spin*f}}
 const x=k.x0+k.tx*k.A*sa+k.wx*6*turn,z=k.z0+k.tz*k.A*sa+k.wz*6*turn,y=.03+Math.sin(t*2.7+k.ph)*.03+jf*k.jh;
 {const D=typeof MODE!=='undefined'&&MODE&&MODE.name==='boat'&&MODE.B;if(D&&Math.abs(D.u||0)>2.5&&jf<.3&&Math.hypot(D.x-x,D.z-z)<2.8){k.downT=t+8;k.dx=x;k.dz=z;k.dr=Math.random()*6;try{seaSplash(x,z,8,1)}catch(e){}try{SFX.P.whistle(x,z)}catch(e){}toast(D.dg?'You plough the dinghy into a kitesurfer. He goes down in a heap of lines!':'You hit a kitesurfer! He goes down',2.4);D.u*=.6}}
 const c=sd*(k.c0+.12*Math.sin(t*1.7+k.ph2))*(1-.85*jf),p=(.2+.2*(.5+.5*Math.sin(t*1.25+k.ph2)))*Math.abs(sd)*(1-jf),L=KITE_dir(c,p,V[0]);
 // he faces downwind, turned a little toward the kite, feet along the board
 const fx=w.x+L.x*.5,fz=w.z+L.z*.5,ry=Math.atan2(fx,fz)+spin,cr=Math.cos(ry),sr=Math.sin(ry),b=Q.bar;
 const bx=x+cr*b.x+sr*b.z,by=y+.08+b.y,bz=z-sr*b.x+cr*b.z,hx=k.tx*sd+k.wx*turn,hz=k.tz*sd+k.wz*turn;
 _o.position.set(x,y+.08,z);_o.rotation.set(0,ry,0);_o.scale.setScalar(1);_o.updateMatrix();Q.rm[k.rl].setMatrixAt(k.rj,_o.matrix);
 _o.position.set(x,y,z);_o.rotation.set(0,Math.atan2(-hz,hx)+spin,0);_o.updateMatrix();Q.bm.setMatrixAt(k.bj,_o.matrix);
 const kp=V[1].set(bx,by,bz).addScaledVector(L,Q.LEN);
 if(t-k.kt<.25&&t>k.kt)V[2].set((kp.x-k.kx)/(t-k.kt),(kp.y-k.ky)/(t-k.kt),(kp.z-k.kz)/(t-k.kt));else V[2].set(0,0,0);   // the kite's velocity, for its heading
 k.kx=kp.x;k.ky=kp.y;k.kz=kp.z;k.kt=t;k.x=x;k.z=z;KITE_fly(Q.km[k.sc],k.kj,kp,L,V[2],k.li,bx,by,bz,ry)}
// ---------- the player's kite: take one from the sand, walk into the water and ride ----------
function KITE_free(){const Q=KITE;if(!Q.ready||MODE||car.driving||where!=='island'||FIGHT.downT>0||!player.visible)return null;
 const p=player.position;if(Math.abs(p.x-Q.cx)>1500||Math.abs(p.z-Q.cz)>1500)return null;
 let best=null,bd=Q.reach;for(const g of Q.gk){const d=Math.hypot(g.mx-p.x,g.mz-p.z);if(d<bd){bd=d;best=g}}return best}
function KITE_use(){const g=KITE_free();if(!g)return false;KITE_take(g);return true}
function KITE_hint(){return KITE_free()?(usedTouch||APP?'Tap GET IN to take the kite':'Press E to take the kite'):''}
function KITE_take(g){
 const Q=KITE,w=KITE_wind(),p=player.position,e=islandElev(p.x,p.z),side=(g.mx-p.x)*w.rx+(g.mz-p.z)*w.rz>=0?1:-1;
 Q.P={g,x:p.x,z:p.z,y:p.y,vx:0,vz:0,vy:0,c:side*1.3,p:0,side,bs:side*1.75,st:e<-.7?'down':e<-.3?'ride':'land',len:4,rl:0,jp:false,c0:0,rd:false,
  tip:10,sk:0,dir:0,lift:false,ty:9,kx:0,ky:0,kz:0,kv:false,lx:g.x,lz:g.z,cd:10,ch:3.4,fo:0};
 if(Q.P.st==='down'){Q.P.len=Q.LEN;Q.P.c=side*1.5708}else if(Q.P.st==='ride'){Q.P.rd=true;Q.P.c0=.8}
 g.held=true;MODE={name:'kite',step:KITE_step,exit:KITE_exit,focus:Q.focus.copy(p),yaw:null,camD:10,camH:3.4,speed:null,hint:''};
 pAnim.walk=false;KITE_step(0)}
// riding: the kite pulls along its line (hardest deep in the window, while it is being swept, gusty past the reef);
// the board grips sideways and glides along its heading; A/D move the kite round the window, W/S point the board
// upwind/downwind, Space sends the kite up to jump; a wingtip in the water drops it (hold W to relaunch)
function KITE_step(dt){
 const Q=KITE,P=Q.P;if(!P||!P.g){MODE=null;return}
 const g=P.g,w=KITE_wind(),V=KITE_V,pl=player.position,I=driveInput(),s=I.steer;
 P.len=Math.min(Q.LEN,P.len+dt*16);
 KITE_sd(P.x,P.z,KITE_SD);const out=P.st==='land'?0:Math.max(0,KITE_SD[1]-330,KITE_SD[0]-(Q.s1+80),Q.s0-80-KITE_SD[0]);
 const gust=out>0?.3+.7*Math.abs(Math.sin(t*2.3)*Math.sin(t*5.9+1)):1;
 if(P.st==='land'){
  // on the sand: walk (a little slower than on foot) with the kite parked overhead, down to the water
  let mx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),my=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);if(touch&&!APP){mx+=touch.x;my+=touch.y}mx+=pad.x;my+=pad.y;
  const m=Math.min(1,Math.hypot(mx,my));P.vx=P.vz=0;
  if(m>.1&&dt>0){const an=Math.atan2(my,mx),sp=(K.shift?9:5.5)*m*dt,rx=Math.cos(az),rz=-Math.sin(az),fx=Math.sin(az),fz=Math.cos(az),
    dx=(Math.cos(an)*rx+Math.sin(an)*fx)*sp,dz=(Math.cos(an)*rz+Math.sin(an)*fz)*sp,e0=islandElev(P.x,P.z),ok=(x,z)=>{const e=islandElev(x,z);return!blocked(x,z)&&(e<1.05||e<e0)};
   if(ok(P.x+dx,P.z))P.x+=dx;if(ok(P.x,P.z+dz))P.z+=dz;
   if(car.spawned){const o=capsulePush(P.x,P.z,.45,car.x,car.z,car.yaw,car.P.len,car.P.wid);if(o){P.x+=o[0];P.z+=o[1]}}
   if(my<.2)chase.walkBehind+=wrapA(Math.atan2(-dx,-dz)-chase.walkBehind)*Math.min(1,dt*1.6*m);
   bob+=dt*(K.shift?16:11);pAnim.head=Math.atan2(dx,dz);P.vx=dx/dt;P.vz=dz/dt}
  pAnim.walk=m>.1;P.y=heightAt(P.x,P.z);P.c-=P.c*Math.min(1,dt*1.2);P.p-=P.p*Math.min(1,dt*2);
  if(islandElev(P.x,P.z)<-.35){P.st='ride';P.y=.05;P.side=P.vx*w.rx+P.vz*w.rz<0?-1:1;P.bs=P.side*1.75;P.rd=true;P.c0=.8}   // afloat: the kite goes to the side he walked toward
 }else{
  if(P.st==='down'){
   // kite in the water at the edge of the window: hold W (stick up) to relaunch it
   P.c+=((P.c<0?-1:1)*1.5708-P.c)*Math.min(1,dt*2);P.p=0;P.rl=I.acc>.5?P.rl+dt:Math.max(0,P.rl-dt*2);
   if(P.rl>1.4){P.st='ride';P.rl=0;P.c=(P.c<0?-1:1)*1.2;P.side=P.c<0?-1:1;P.kv=false;P.ty=9}
   const k=Math.exp(-dt*1.2);P.vx*=k;P.vz*=k;P.y=.05;
  }else if(P.st==='air'){
   P.c*=Math.exp(-dt*3);P.p-=P.p*Math.min(1,dt*3);
   const L=KITE_dir(P.c,P.p,V[0]);P.vy-=(9.8-3.6*Math.max(0,L.y))*dt;P.y+=P.vy*dt;const k=Math.exp(-dt*.08);P.vx*=k;P.vz*=k;
   if(P.y<=.05&&P.vy<0){P.y=.05;P.vy=0;P.st='ride';P.vx*=.85;P.vz*=.85;P.rd=true}
  }else{
   // D sends the kite down toward the water ahead (power); A lifts it and, held on, over the top to the same height on
   // the other side (the board turns round under it). The way it moves is fixed when the key goes down.
   P.tip=Math.max(0,P.tip-dt);const sk=Math.abs(s)>.1?Math.sign(s):0;if(sk&&sk!==P.sk){P.dir=sk*P.side;P.lift=P.dir*P.c<=0;P.rd=false}P.sk=sk;
   if(P.rd){const d=P.side*Math.max(.7,Math.abs(P.c0))-P.c;P.c+=Math.sign(d)*Math.min(Math.abs(d),dt*1.6);if(Math.abs(d)<.02)P.rd=false}
   else if(sk){P.c=Math.max(-1.5708,Math.min(1.5708,P.c+P.dir*Math.abs(s)*.9*dt));if(P.lift&&P.dir*P.c>.8)P.c=P.dir*.8}
   const dive=sk&&P.dir*P.c>0&&Math.abs(P.c)>.1;   // diving sweeps it through the power zone
   P.p+=((dive?.78:sk?.1:.22)-P.p)*Math.min(1,dt*2.2);
   if(P.c>.12)P.side=1;else if(P.c<-.12)P.side=-1;
   const sp=Math.hypot(P.vx,P.vz);if(I.hand&&!P.jp&&sp>4&&P.len>=Q.LEN){P.st='air';P.vy=Math.min(6.6,2.5+.36*sp);P.c0=P.c;P.y=.1}
  }
  P.jp=I.hand;
  const L=KITE_dir(P.c,P.p,V[0]);
  if(P.st!=='down'&&P.len>=Q.LEN&&(P.ty<.1||P.y+1.25+P.len*L.y<1.5)){P.st='down';P.rl=0;P.vy=0;P.y=.05;P.kv=false}   // a wingtip touched the water
  const hx=Math.cos(P.bs)*w.x+Math.sin(P.bs)*w.rx,hz=Math.cos(P.bs)*w.z+Math.sin(P.bs)*w.rz;
  if(P.st!=='down'){
   const pw=(.42+.58*Math.sin(P.p*1.26)**2+(P.sk&&!P.rd?.25*Math.abs(s):0))*gust*P.len/Q.LEN;let ax=18*pw*L.x,az2=18*pw*L.z;
   if(P.st==='ride'){
    const bt=P.side*(1.75+(I.acc>.3?.33:0)-(I.brk>.3?.5:0));P.bs+=Math.max(-dt*2.2,Math.min(dt*2.2,bt-P.bs));   // a little upwind of across the wind by default
    const nx=-hz,nz=hx;let va=P.vx*hx+P.vz*hz,vs=P.vx*nx+P.vz*nz;
    va+=(ax*hx+az2*hz-.035*va*Math.abs(va)-.25*va)*dt;vs=(vs+(ax*nx+az2*nz)*dt)*Math.exp(-6*dt);P.vx=va*hx+vs*nx;P.vz=va*hz+vs*nz;
   }else{P.vx+=ax*.15*dt;P.vz+=az2*.15*dt}
  }
  P.x+=P.vx*dt;P.z+=P.vz*dt;
  if(out>0){const e=Math.min(3,Math.max(0,KITE_SD[1]-330)*.04),u=Math.min(3,Math.max(0,Q.s0-80-KITE_SD[0])*.04)-Math.min(3,Math.max(0,KITE_SD[0]-Q.s1-80)*.04);P.x+=(Q.ux*u-Q.nx*e)*dt;P.z+=(Q.uz*u-Q.nz*e)*dt}   // a current sets him back toward Bulabog
  const o=pushOutB(P.x,P.z,.6);if(o){P.x+=o[0];P.z+=o[1];const l=Math.hypot(o[0],o[1])||1,ox=o[0]/l,oz=o[1]/l,vn=P.vx*ox+P.vz*oz;if(vn<0){P.vx-=vn*ox;P.vz-=vn*oz}}
  if(P.st!=='air'&&islandElev(P.x,P.z)>-.02){P.st='land';P.vx=P.vz=0;P.y=heightAt(P.x,P.z)}   // ran up the beach
  MODE.yaw=Math.atan2(-hz,hx);
 }
 if(!isFinite(P.x+P.z+P.y+P.vx+P.vz)){KITE_exit(true);return}
 // the player, his board, the kite and its lines
 const ride=P.st==='ride'||P.st==='air',land=P.st==='land',L=KITE_dir(P.c,P.p,V[0]);
 pl.set(P.x,land?P.y:ride?P.y+.09:.05,P.z);player.visible=true;pAnim.pose=ride?'kite':P.st==='down'?'swim':undefined;
 if(!land){pAnim.walk=false;const fx=L.x+w.x*.3,fz=L.z+w.z*.3;if(fx*fx+fz*fz>1e-4)pAnim.head=Math.atan2(fx,fz)}
 const hd=pAnim.head,bx=pl.x+Math.sin(hd)*.3,by=pl.y+(P.st==='down'?.3:1.15),bz=pl.z+Math.cos(hd)*.3,im=Q.km[g.sc],A=Q.lines.geometry.attributes.position.array;
 if(P.st==='down'){
  const kx=pl.x+L.x*(P.len-3),kz=pl.z+L.z*(P.len-3),ky=islandElev(kx,kz)>0?islandH(kx,kz)-.05:-.3;P.lx=kx;P.lz=kz;KITE_lie(im,g.j,kx,ky,kz);   // floating, or on the sand
  for(let e=0;e<2;e++){const sg=e?-1:1,i=Q.NR*12+e*6;A[i]=bx;A[i+1]=by;A[i+2]=bz;A[i+3]=kx+w.rx*4*sg+w.x*2.6;A[i+4]=ky+.55;A[i+5]=kz+w.rz*4*sg+w.z*2.6}
 }else{
  const kp=V[1].set(bx,by,bz).addScaledVector(L,P.len);
  if(P.kv&&dt>0)V[2].set((kp.x-P.kx)/dt,(kp.y-P.ky)/dt,(kp.z-P.kz)/dt);else V[2].set(0,0,0);
  P.kx=kp.x;P.ky=kp.y;P.kz=kp.z;P.kv=dt>0;P.ty=KITE_fly(im,g.j,kp,L,V[2],Q.NR,bx,by,bz,hd)}
 const hx=Math.cos(P.bs)*w.x+Math.sin(P.bs)*w.rx,hz=Math.cos(P.bs)*w.z+Math.sin(P.bs)*w.rz;
 if(land)_o.position.set(P.x,-50,P.z);else if(ride)_o.position.set(P.x,P.y,P.z);else _o.position.set(P.x-hz*.9,.02,P.z+hx*.9);
 _o.rotation.set(0,Math.atan2(-hz,hx),0);_o.scale.setScalar(land?0:1);_o.updateMatrix();Q.bm.setMatrixAt(g.bj,_o.matrix);_o.scale.setScalar(1);
 im.instanceMatrix.needsUpdate=Q.bm.instanceMatrix.needsUpdate=true;Q.lines.geometry.setDrawRange(0,(Q.NR+1)*4);Q.lines.geometry.attributes.position.needsUpdate=true;
 // camera: a walking view on the sand. On the water it stays 4.5 m up behind the board and tilts up (and pulls back
 // when the kite is high) so the rider and the kite are both in frame (the chase camera looks at focus.y+2.1 from camH above it)
 let cd=10,ch=3.4,fo=0;
 if(!land){const zm=chase.zoom||1,Dz=P.cd*zm,ah=P.st==='down'?(P.lx-pl.x)*hx+(P.lz-pl.z)*hz:(P.kx-pl.x)*hx+(P.kz-pl.z)*hz,ky=P.st==='down'?.5:P.ky,
   bk=Math.atan2(ky-4.5,Dz+Math.max(-.6*Dz,ah)),br=Math.atan2(pl.y+1-4.5,Dz),al=Math.max(-.15,Math.min(.4,(bk+br)/2,br+.45)),hz2=.6-Math.tan(al)*(Dz+2.5);
  cd=15+6*Math.max(0,Math.min(1,(L.y-.45)/.45));ch=hz2/(.6+.4*zm);fo=4.5-1.5-hz2-pl.y}
 const k=Math.min(1,dt*2.5);P.cd+=(cd-P.cd)*k;P.ch+=(ch-P.ch)*k;P.fo+=(fo-P.fo)*k;
 MODE.camD=P.cd;MODE.camH=P.ch||.01;Q.focus.set(P.x,pl.y+P.fo,P.z);if(land)MODE.yaw=null;MODE.speed=land?null:Math.hypot(P.vx,P.vz);
 const tc=usedTouch||APP;
 MODE.hint=P.st==='down'?(tc?'Kite down! Hold the stick up to relaunch':'Kite down! Hold W to relaunch'):out>0?'Gusty past the reef: head back to Bulabog':
  land?(tc?'Walk into the water to ride · GET OUT drops the kite':'Walk into the water to ride · E to drop the kite'):P.tip>4?(tc?'Stick right dives the kite for power, left lifts it over to turn':'A/D steer the kite: D dives it for power, A lifts it over to turn'):
  P.tip>0?(tc?'Stick up/down: upwind/downwind · BRAKE to jump · GET OUT lets go':'W/S upwind/downwind · Space to jump · E to let go'):''}
// E: let go. The kite drops where it is (on the sand or floating) and the board stays by the rider; both can be taken
// again. force (travel/reset): both go back to their spot on the beach.
function KITE_exit(force){
 const Q=KITE,P=Q.P,g=P&&P.g,pl=player.position;
 if(g){if(force){g.x=g.hx;g.y=g.hy;g.z=g.hz;g.bx=g.gbx;g.by=g.gby;g.bz=g.gbz;g.byaw=g.gbyaw}
  else{const w=Q.w;let kx=P.st==='down'?P.lx:P.kx+w.x*3,kz=P.st==='down'?P.lz:P.kz+w.z*3;if(!P.kv&&P.st!=='down'){kx=P.x+w.x*3;kz=P.z+w.z*3}
   for(let i=0;i<4;i++){const o=pushOutB(kx,kz,2);if(!o)break;kx+=o[0];kz+=o[1]}
   const e=islandElev(kx,kz),eb=islandElev(P.x,P.z);g.x=kx;g.z=kz;g.y=e>0?islandH(kx,kz)-.05:-.3;
   g.bx=P.x;g.bz=P.z;g.by=eb>0?islandH(P.x,P.z)+.01:.02;g.byaw=Math.atan2(-(Math.cos(P.bs)*w.z+Math.sin(P.bs)*w.rz),Math.cos(P.bs)*w.x+Math.sin(P.bs)*w.rx)}
  g.held=false;KITE_ground(g)}
 Q.P=null;if(Q.lines)Q.lines.geometry.setDrawRange(0,Q.NR*4);
 player.visible=true;pAnim.walk=false;
 if(force)pAnim.pose=undefined;else if(islandElev(pl.x,pl.z)<-.7){pl.y=.05;pAnim.pose='swim'}else{pAnim.pose=undefined;pl.y=heightAt(pl.x,pl.z)}
 MODE=null}
