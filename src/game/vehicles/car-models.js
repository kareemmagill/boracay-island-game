// How every road vehicle looks. The same list also holds each one's size and handling numbers: those are rules, leave them.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1470 car

// ---------- the car you drive: its shape is put on by dressCar, below ----------
const car={root:new THREE.Group(),body:new THREE.Group(),wheels:[],spawned:false,driving:false};
car.root.add(car.body);car.root.visible=false;scene.add(car.root);
//@@ 1620 notes on VT
// ---------- vehicles: 16 low-poly kinds seen on Boracay Street View, each with its own handling ----------
// Models face +x with the ground at y=0 and the driver's side at -z. P: acc (m/s² from rest), top (m/s), brk,
// steer (max wheel angle), wb (wheelbase), grip (sideways grip), bike (leans into turns instead of out).
//@@ 1640 VT, VT.forEach()
const VT=(()=>{const WH='#f2f1ec';
 return [
 {n:'pickup',wr:.4,ww:.34,len:4.8,wid:2.1,cols:['#f2f1ec','#f2a51c','#2f7fd1'],cw:[7,2,1],wh:[[1.5,.95],[1.5,-.95],[-1.45,.95],[-1.45,-.95]],seat:[-.1,.9,-.45],P:{acc:12,top:34,brk:15,steer:.62,wb:2.95,grip:26}},
 {n:'e-trike',wr:.3,ww:.16,len:3.2,wid:1.45,cols:['#3aa655','#2f86d6','#f2c230'],cw:[5,5,1],wh:[[1.2,0],[-1,.62],[-1,-.62]],seat:[.55,.95,0],pass:[[-.8,1.0,.3]],P:{acc:7.5,top:13.75,brk:10,steer:.7,wb:2.2,grip:16}},
 {n:'tricycle',wr:.28,ww:.12,len:2.6,wid:1.8,cols:['#2f6fd0','#f2c230','#3aa655'],cw:[5,4,1],wh:[[1.0,-.4],[-.3,-.4],[-.1,.78]],seat:[0,.92,-.4],ride:1,pass:[[-.1,.75,.45]],P:{acc:8.75,top:18.75,brk:9,steer:.6,wb:1.3,grip:14}},
 {n:'multicab',wr:.28,ww:.2,len:3.4,wid:1.5,cols:[WH,'#e9e7e2'],wh:[[1.05,.65],[1.05,-.65],[-1.0,.65],[-1.0,-.65]],seat:[.85,.86,-.35],P:{acc:7,top:22,brk:12,steer:.65,wb:2.05,grip:20}},
 {n:'van',wr:.34,ww:.24,len:4.6,wid:1.8,cols:['#f2f1ec','#e4e3df'],wh:[[1.5,.78],[1.5,-.78],[-1.4,.78],[-1.4,-.78]],seat:[.85,1.0,-.4],P:{acc:8,top:28,brk:12,steer:.55,wb:2.9,grip:18}},
 {n:'scooter',wr:.24,ww:.1,len:1.8,wid:.7,bike:1,cols:['#6fc2b8','#e0489a','#f4f1ea'],wh:[[.62,0],[-.6,0]],seat:[-.3,1.0,0],ride:1,P:{acc:10,top:20,brk:14,steer:.7,wb:1.22,grip:22}},
 {n:'motorbike',wr:.3,ww:.1,len:2,wid:.7,bike:1,cols:['#d23b32','#2a2830','#2f7fd1'],wh:[[.68,0],[-.64,0]],seat:[-.25,.98,0],ride:1,P:{acc:14,top:30,brk:16,steer:.68,wb:1.32,grip:24}},
 {n:'bicycle',wr:.33,ww:.05,len:1.7,wid:.6,bike:1,cols:['#2f7fd1','#e8372c','#3aa655'],wh:[[.52,0],[-.52,0]],seat:[-.25,.94,0],ride:1,P:{acc:3.5,top:9,brk:8,steer:.8,wb:1.04,grip:18}},
 {n:'pedicab',wr:.3,ww:.06,len:1.8,wid:1.4,cols:['#e8372c','#2f7fd1'],wh:[[.55,-.35],[-.5,-.35],[-.2,.55]],seat:[-.2,.94,-.35],ride:1,pass:[[-.2,.6,.45]],P:{acc:3,top:7,brk:6,steer:.6,wb:1.05,grip:12}},
 {n:'hatchback',wr:.3,ww:.2,len:3.7,wid:1.62,cols:['#f2f1ec','#e9e7e2','#e8372c','#2f7fd1'],cw:[8,4,1,1],wh:[[1.2,.72],[1.2,-.72],[-1.15,.72],[-1.15,-.72]],seat:[-.05,.58,-.35],P:{acc:11,top:38,brk:16,steer:.65,wb:2.35,grip:28}},
 {n:'SUV',wr:.4,ww:.26,len:4.8,wid:1.95,cols:['#f2f1ec','#e4e3df','#2a2d33'],cw:[7,4,1],wh:[[1.45,.85],[1.45,-.85],[-1.35,.85],[-1.35,-.85]],seat:[.1,1.12,-.42],P:{acc:10,top:36,brk:14,steer:.55,wb:2.8,grip:22}},
 {n:'shuttle',wr:.4,ww:.3,len:6.6,wid:2.1,cols:[WH],wh:[[2.0,.9],[2.0,-.9],[-1.8,.9],[-1.8,-.9]],seat:[2.3,1.45,-.5],pass:[[0,1.5,.5],[-1.5,1.5,-.5]],P:{acc:6,top:25,brk:10,steer:.5,wb:3.8,grip:16}},
 {n:'golf cart',wr:.22,ww:.18,len:2.4,wid:1.2,cols:['#f2f1ec','#3aa655'],wh:[[.85,.5],[.85,-.5],[-.8,.5],[-.8,-.5]],seat:[-.05,.9,-.25],pass:[[-.05,.9,.25]],P:{acc:6,top:10,brk:10,steer:.75,wb:1.65,grip:18}},
 {n:'box truck',wr:.42,ww:.3,len:5.8,wid:2.0,cols:['#f2f1ec','#e9e7e2','#f6d34a'],cw:[6,4,1],wh:[[1.9,.85],[1.9,-.85],[-1.7,.85],[-1.7,-.85]],seat:[2.0,1.15,-.45],P:{acc:5,top:24,brk:9,steer:.48,wb:3.6,grip:14}},
 {n:'ATV',wr:.3,ww:.25,len:1.9,wid:1.2,cols:['#f2832c','#3aa655','#e8372c'],wh:[[.6,.5],[.6,-.5],[-.6,.5],[-.6,-.5]],seat:[-.12,1.0,0],ride:1,P:{acc:13,top:22,brk:14,steer:.75,wb:1.2,grip:30}},
 {n:'jeepney',wr:.4,ww:.3,len:6.4,wid:2.0,cols:['#f2f1ec','#f2f1ec','#2f7fd1'],cw:[4,4,1],wh:[[2.1,.85],[2.1,-.85],[-1.7,.85],[-1.7,-.85]],seat:[1.28,1.36,-.45],pass:[[-1,1.3,.5],[-.2,1.3,-.5]],P:{acc:6,top:22,brk:9,steer:.45,wb:3.8,grip:15}},
 {n:'4x4',wr:.47,ww:.36,len:4.3,wid:1.95,cols:['#f2f1ec','#c9b48a','#3d6b3a','#e4e3df','#2a2d33'],cw:[6,1,1,4,1],wh:[[1.38,.86],[1.38,-.86],[-1.32,.86],[-1.32,-.86]],seat:[-.2,1.25,-.42],P:{acc:11,top:30,brk:14,steer:.6,wb:2.7,grip:24}},
 {n:'trail pickup',wr:.48,ww:.36,len:5.1,wid:2.0,cols:['#f2f1ec','#e4e3df','#e8372c','#2a2d33'],cw:[6,4,1,1],wh:[[1.6,.9],[1.6,-.9],[-1.55,.9],[-1.55,-.9]],seat:[.15,1.24,-.44],P:{acc:12,top:33,brk:14,steer:.58,wb:3.15,grip:25}},
 /* a mountain bike, after a photo on White Beach: black front, white rear triangle, orange fork, fat knobbly tyres, flat bars */
 {n:'mountain bike',wr:.37,ww:.07,len:1.8,wid:.7,bike:1,cols:['#18181c','#18181c','#2a2a30'],wh:[[.56,0],[-.54,0]],seat:[-.27,.98,0],ride:1,P:{acc:4.2,top:11,brk:9,steer:.8,wb:1.1,grip:20}},
 /* an e-bike, the island's commonest rental: step-through frame, battery on the down tube, hub motor, basket and rack */
 {n:'e-bike',wr:.3,ww:.09,len:1.75,wid:.65,bike:1,kerb:1,cols:['#f4f1ea','#6fc2b8','#18181c','#e0489a'],wh:[[.55,0],[-.55,0]],seat:[-.27,.97,0],ride:1,P:{acc:5.5,top:12,brk:10,steer:.78,wb:1.1,grip:19}},
 ]})();
/* the shape comes from vehicle-shapes.js, made once, the first time it is needed */
VT.forEach(T=>{let q=null,f=null;Object.defineProperty(T,'parts',{get(){return q||(q=VSHAPE[T.n]())}});Object.defineProperty(T,'farParts',{get(){return f||(f=SHP.lite(VSHAPE[T.n]).filter(p=>p[0]))}});T.ride=T.ride||0;T.P.wr=T.wr;T.P.len=T.len;T.P.wid=T.wid;T.P.bike=!!T.bike;T.rideH=T.wr+.288});
//@@ 1660 seatedGroup, _vgeo, vehCi, vehGeo, ORIG_CAR, car.type, car.ci, car.P, _cgeo, CARMAT, carGeo
/* shins and shoes swing down from the knee, so nobody's feet go through the front */
function bendKnees(M,a){if(M.legs[0].knee){for(const l of M.legs)l.knee.rotation.x=a;return}const c=Math.cos(a),s=Math.sin(a);for(const l of M.legs)for(const m of l.children)if(m.position.y<-.4){const y=m.position.y+.35,z=m.position.z;m.position.y=y*c-z*s-.35;m.position.z=y*s+z*c;m.rotation.x=a}}
function seatedGroup(look,seat,ride){if(look.hat==='basket')look={...look,hat:null};   /* nobody drives with a basket on their head */
 const M=personModel(look),g=new THREE.Group(),sc=ride?.92:.85;g.add(M.g);M.g.rotation.y=Math.PI/2;M.g.scale.setScalar(sc);M.g.position.set(seat[0],seat[1]-.92*sc,seat[2]);bendKnees(M,ride?1.2:1.42);
 if(ride){M.legs.forEach((l,i)=>{l.rotation.x=-.95;l.rotation.z=(i?-1:1)*.18});M.arms.forEach(a=>a.rotation.x=-1.05)}else{M.legs.forEach(l=>l.rotation.x=-Math.PI/2);M.arms.forEach(a=>a.rotation.x=-1.2)}
 if(M.head){M.still=M.seated=true;M.arms.forEach(a=>{a.rotation.x=ride?-.6:-.7;a.elbow.rotation.x=ride?-.8:-.85})}   /* the same reach, with bent elbows */
 return {g,M}}
/* where your partner sits: the passenger seat, beside the driver, or astride behind them (4th value 1) */
function mateSeat(T){const [x,y,z]=T.seat;if(T.n==='tricycle'||T.n==='pedicab'||T.n==='e-trike'||T.n==='golf cart')return [...T.pass[0],0];return T.wh.length>2&&T.n!=='ATV'?[x,y,-z,0]:[x-.48,y+.03,z,1]}
const _vgeo=new Map(),_vbase=new Map();
/* trikeCols: a type with cw picks its colour by those weights */
function vehCi(ti,r,n){const W=VT[ti]&&VT[ti].cw;if(!W)return Math.floor(r*n);let a=r*W.reduce((p,q)=>p+q,0);for(let i=0;i<W.length;i++){a-=W[i];if(a<0)return i}return W.length-1}
/* the parts of a type in one paint colour; the paint shines a little */
const inPaint=(T,col,far)=>(far?T.farParts:T.parts).map(p=>p[1]==='$'?[p[0],col,p[2],p[3],p[4],.36]:p[1]==='#f4f1ea'&&p[5]==null?[p[0],p[1],p[2],p[3],p[4],.3]:p);
const _wheelG=new Map();
function wheelParts(T,n){const k=T.n+n;let w=_wheelG.get(k);if(!w){const f=()=>SHP.wheel(T.wr,T.ww,VWHEEL[T.n],n);_wheelG.set(k,w=n?f():SHP.lite(f))}return w}
/* a whole vehicle in one piece. far: the light version drawn beyond about 40 m */
/* 2.35: a tricycle that has been ridden has an empty rack: its colour number has BARE added (a multiple of every colour count) */
const BARE=840;
function vehGeo(ti,ci,driver,pass,far){const T=VT[ti],c=ci%T.cols.length,ld=!!VSHAPE.roof[T.n]&&ci<BARE,k=ti+'|'+c+(ci>=BARE?'b':'')+'|'+(driver==null?'-':driver)+'|'+!!(pass&&T.pass)+(far?'f':'');let g=_vgeo.get(k);if(g)return g;
 const parts=inPaint(T,T.cols[c],far).concat(ld?roofLoad(T,c,far):[]);for(const [f,s] of T.wh)parts.push(...SHP.at(wheelParts(T,far?0:12),f,T.wr,s));
 const list=[SHP.kit(parts)];
 if(driver!=null)list.push(mergeGroup(seatedGroup(regLook(driver),T.seat,T.ride).g));
 if(pass&&T.pass)T.pass.forEach((q,i)=>list.push(mergeGroup(seatedGroup(regLook(driver+2+i),q,0).g)));
 g=SHP.pack(SHP.cat(list),driver==null?_vbase:null,ti+(far?'f':'')+(ld?'r'+c:''));_vgeo.set(k,g);return g}
/* what is tied to a tricycle's roof rack: goes by the colour, so not every one carries the same */
const _roofG=new Map();function roofLoad(T,c,far){const k=T.n+c+(far?'f':'');let L=_roofG.get(k);if(!L){const f=()=>VSHAPE.roof[T.n](c);L=(far?SHP.lite(f):f()).filter(p=>p&&p[0]);_roofG.set(k,L)}return L}
// the player's vehicle: swap the model and handling on the shared physics object
car.type=0;car.ci=0;car.P=VT[0].P;
const _cgeo=new Map();
function carGeo(ti,ci){const T=VT[ti],k=ti+'|'+(ci%T.cols.length);let G=_cgeo.get(k);if(G)return G;
 const W=_cgeo.get('w'+ti)||{w:SHP.pack(SHP.kit(wheelParts(T,18)).rotateX(-Math.PI/2)),d:mergeGroup(seatedGroup(PLAYER_LOOK,[T.seat[0],T.seat[1]-T.rideH,T.seat[2]],T.ride).g)};_cgeo.set('w'+ti,W);
 G={body:SHP.pack(SHP.kit(inPaint(T,T.cols[ci%T.cols.length])),_vbase,'c'+ti),drv:W.d,wg:W.w};_cgeo.set(k,G);return G}
/* at the wheel sits whoever you are playing, in what they are wearing: called when you get in, builds only when that has changed */
function dressDriver(){const T=VT[car.type],d=car.driver,k=car.type+JSON.stringify(PL3D.look||0)+(typeof TAN!=='undefined'?TAN.step10:0);if(!d||d.userData.k===k)return;d.userData.k=k;
 const g=mergeGroup(seatedGroup(FIG.fromPlayer(PL3D.look),[T.seat[0],T.seat[1]-T.rideH,T.seat[2]],T.ride).g);if(d.userData.own)d.geometry.dispose();d.geometry=g;d.userData.own=1}
//@@ 1680 dressCar, setCarType
/* put a type's shape on the vehicle you drive. The roof stays on every one of them: everybody sits under it (2.24) */
function dressCar(ti,ci){const T=VT[ti];
 // models come ready-built from carGeo (one per type and colour, kept), so swapping cars builds nothing and frees nothing
 for(const w of car.wheels)car.root.remove(w);car.wheels=[];while(car.body.children.length)car.body.remove(car.body.children[0]);
 const G=carGeo(ti,ci),m=new THREE.Mesh(G.body,vehMat);m.position.y=-T.rideH;m.castShadow=m.receiveShadow=true;car.body.add(m);
 const d=new THREE.Mesh(G.drv,kitMat);d.castShadow=true;d.visible=false;car.body.add(d);car.driver=d;
 for(const [f,s] of T.wh){const w=new THREE.Group(),t=new THREE.Mesh(G.wg,vehMat),h=new THREE.Object3D();t.rotation.x=h.rotation.x=Math.PI/2;t.castShadow=true;w.add(t,h);w.userData={f,s,spin:0};car.root.add(w);car.wheels.push(w)}
}
dressCar(0,0);
/* the two tricycles lurch in corners */
const TRIKES={1:1,2:1};
function setCarType(ti,ci){const T=VT[ti];if(VSHAPE.roof[T.n])ci=ci%BARE+BARE;car.type=ti;car.ci=ci;car.P=T.P;car.P=l1P(car.P);car.trike=!!TRIKES[ti];dressCar(ti,ci)}
