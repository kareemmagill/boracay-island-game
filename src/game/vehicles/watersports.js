// Paddleboards, water bikes and kayaks, and the people who rent them out.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1800 SUPS, supStep, supExit
/* ---------- SUP: paddleboard rentals on White Beach, after photos: well-used boards on the sand by the palms (a faded blue one
   stood on its rail with BORACAY hand-painted on it, a pink one with a sunset-and-palms nose, a stack of three), paddles leaning
   on a post, tubs of leashes and fins, and the attendant in an orange rash vest napping on the stack. No brand umbrellas.
   Walk up and tap RENT (₱300): you push off from the water's edge standing on the board. Stick / W paddles, A/D turn,
   S back-paddles; GET OUT / E steps off: onto the sand in the shallows, into the water out deep (the board goes back). */
var SUPS={built:false,tries:0,list:[],edge:[],R:null,PRICE:300,
 tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t},
 /* a board along local z (nose +z), deck up; deck and bottom pictures */
 board(kind,L){L=L||3.2;const g=new THREE.Group(),W=.78,sh=new THREE.Shape();
  sh.moveTo(0,-L/2);sh.bezierCurveTo(W*.62,-L/2,W*.55,-L*.1,W/2,0);sh.bezierCurveTo(W*.5,L*.25,W*.32,L*.46,0,L/2);
  sh.bezierCurveTo(-W*.32,L*.46,-W*.5,L*.25,-W/2,0);sh.bezierCurveTo(-W*.55,-L*.1,-W*.62,-L/2,0,-L/2);
  const ge=new THREE.ExtrudeGeometry(sh,{depth:.11,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:1,curveSegments:10});ge.rotateX(-Math.PI/2);ge.translate(0,-.055,0);
  const col=kind==='pink'?'#f0eeea':kind==='blue'?'#2f7fc8':'#3a5fa8',m=new THREE.Mesh(ge,toon({color:col}));m.castShadow=true;g.add(m);
  const sg=new THREE.ShapeGeometry(sh,10);sg.rotateX(-Math.PI/2);const uv=sg.attributes.uv,pos=sg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/W+.5,-pos.getZ(i)/L+.5);
  const deck=this.tex(128,512,(c,w,h)=>{if(kind==='pink'){c.fillStyle='#f0eeea';c.fillRect(0,0,w,h);c.fillStyle='#c98a96';c.fillRect(14,150,w-28,h-190);c.strokeStyle='#b37680';c.lineWidth=2;for(let y=150;y<h-40;y+=10){c.beginPath();c.moveTo(14,y);c.lineTo(w-14,y+6);c.stroke()}
    c.fillStyle='#2f7fc8';c.fillRect(8,30,w-16,110);c.fillStyle='#f6d34a';c.beginPath();c.arc(w/2+10,90,22,0,7);c.fill();c.fillStyle='#1d5a8a';for(const x of [30,90])c.fillRect(x,50,4,70);c.fillStyle='#111';c.fillRect(w/2-10,h/2,20,6)}
   else{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='#24364f';c.fillRect(16,170,w-32,h-210);c.fillStyle='rgba(255,255,255,.55)';for(let k=0;k<26;k++){c.beginPath();c.arc(Math.random()*w,Math.random()*h,2+Math.random()*7,0,7);c.fill()}}});
  const dm=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({map:deck}));dm.position.y=.077;g.add(dm);
  if(kind==='blue'){const bot=this.tex(128,512,(c,w,h)=>{c.fillStyle='#2f7fc8';c.fillRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.rotate(Math.PI/2);c.scale(-1,1);c.font='900 64px Impact, sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.lineWidth=10;c.strokeStyle='#15131a';c.strokeText('BORACAY',0,4);c.fillStyle='#f4efd8';c.fillText('BORACAY',0,4);c.restore();c.fillStyle='rgba(240,236,220,.8)';for(let k=0;k<30;k++){c.beginPath();c.arc(Math.random()*w,Math.random()*h,2+Math.random()*9,0,7);c.fill()}});
   const sb=sg.clone();sb.rotateX(Math.PI);const bm=new THREE.Mesh(sb,new THREE.MeshBasicMaterial({map:bot}));bm.position.y=-.077;g.add(bm)}
  return g},
 paddle(){const g=new THREE.Group(),sh=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.95,6),toon({color:'#9ab8cc'}));sh.position.y=.975;g.add(sh);
  const bl=new THREE.Mesh(B(.2,.5,.03),toon({color:'#1b1b22'}));bl.position.y=.12;g.add(bl);const tp=new THREE.Mesh(B(.14,.04,.05),toon({color:'#1b1b22'}));tp.position.y=1.96;g.add(tp);return g},
 tub(c){const m=new THREE.Mesh(new THREE.CylinderGeometry(.34,.24,.24,12,1,true),new THREE.MeshLambertMaterial({color:'#e6eef0',transparent:true,opacity:.55,side:THREE.DoubleSide}));m.position.y=.12;const g=new THREE.Group();g.add(m);
  const f=new THREE.Mesh(new THREE.CylinderGeometry(.27,.22,.1,10),toon({color:c}));f.position.y=.08;g.add(f);return g},
 spot(x,z,nx,nz){const g=new THREE.Group(),y=Math.max(0,heightAt(x,z));g.position.set(x,y,z);g.rotation.y=Math.atan2(nx,nz);scene.add(g);   /* local +z: toward the sea */
  const a=this.board('blue',3.3);a.rotation.set(0,Math.PI/2,Math.PI/2);a.position.set(0,.39,-1.2);g.add(a);   /* on its rail, BORACAY toward the path */
  for(const [k,yy] of [['navy',.08],['blue',.22],['navy',.36]]){const b=this.board(k,3.1);b.rotation.y=Math.PI/2+(yy*.3);b.position.set(.1,yy,.1);g.add(b)}
  const p=this.board('pink',3.2);p.rotation.set(-.12,Math.PI/2+.25,.08);p.position.set(-.6,.12,1.6);g.add(p);
  const post=new THREE.Mesh(B(.12,1.4,.12),toon({color:'#7a5a3a'}));post.position.set(1.9,.7,-1.5);g.add(post);
  for(const [r,s] of [[.16,1],[-.12,-1]]){const q=this.paddle();q.position.set(1.9+s*.18,0,-1.38);q.rotation.set(-.2,0,r);g.add(q)}
  const t1=this.tub('#f6c24a');t1.position.set(2.2,0,.9);g.add(t1);const t2=this.tub('#3aa655');t2.position.set(2.5,0,.3);g.add(t2);
  /* the attendant, napping on the stack: orange rash vest, black shorts, a cap, an arm over his eyes */
  const P=personModel({skin:'#8e5a38',top:'#ff7a1a',topKind:'tee',bottom:'#15151a',bottomKind:'shorts',hair:'#15110f',hat:'cap',hatC:'#2a2a30'});
  P.g.rotation.order='YXZ';P.g.rotation.set(-Math.PI/2+.2,Math.PI/2,0);P.g.position.set(1.35,.5,.1);P.arms[0].rotation.set(-2.7,0,.5);P.arms[1].rotation.set(-.2,0,-.3);P.legs[1].rotation.x=-.5;g.add(P.g);
  this.list.push({g,x:x,z:z,nx,nz,P,sx:x+nx*6,sz:z+nz*6})},
 build(){if(this.built)return true;if(++this.tries>60||typeof NPPL==='undefined'||!NPPL.path||!ISL.ready)return false;
  for(const f of [.27,.52,.77]){const [x,z,tx,tz]=NPPL.at(NPPL.plen*f),l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x+nx*8,z+nz*8)>islandElev(x-nx*8,z-nz*8)){nx=-nx;nz=-nz}
   let wet=null;for(let d=4;d<90;d+=1){if(seaDepth(x+nx*d,z+nz*d)>0){wet=d;break}}if(wet==null)continue;
   let d0=Math.max(5,wet-14),px=x+nx*d0,pz=z+nz*d0;for(let k=0;k<8&&pushOutB(px,pz,2.5);k++){d0+=1;px=x+nx*d0;pz=z+nz*d0}this.spot(px,pz,nx,nz)}
  /* the waterfront: boards for rent lying on the wet sand right at the water's edge, nose to the sea, all along White Beach */
  const KINDS=['pink','blue','navy'];let n=0;for(let k=0;k<14;k++){const [x,z,tx,tz]=NPPL.at(NPPL.plen*(k+.5)/14),l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x+nx*8,z+nz*8)>islandElev(x-nx*8,z-nz*8)){nx=-nx;nz=-nz}
   let wet=null;for(let d=4;d<90;d+=.5){if(seaDepth(x+nx*d,z+nz*d)>0){wet=d;break}}if(wet==null)continue;
   for(const off of (k%3===1?[-1.1,1.1]:[0])){const ux=nz,uz=-nx,bx=x+nx*(wet-1.6)+ux*off,bz=z+nz*(wet-1.6)+uz*off;if(pushOutB(bx,bz,1.2))continue;
    const b=this.board(KINDS[n++%3],3.1);b.position.set(bx,Math.max(0,heightAt(bx,bz))+.07,bz);b.rotation.set(0,Math.atan2(nx,nz)+Math.PI,0);b.rotateZ((n%2?1:-1)*.05);scene.add(b);
    this.edge.push({b,x:bx,z:bz,nx,nz,edge:1})}}
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.act());
  return this.built=true},
 near(){if(car.driving||MODE||CRIME.state||where!=='island'||SEA.sw)return null;const p=player.position;let best=null,bd=1e9;for(const o of this.edge)if(o.b){const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<2.6&&d<bd){bd=d;best=o}}if(best)return best;
  for(const o of this.list)if(Math.hypot(o.x-p.x,o.z-p.z)<4)return o;return null},
 tap(){return (APP||usedTouch?'Tap ':'Press E: ')},
 hint(){const o=this.near();if(!o)return '';if(typeof NIGHT!=='undefined'&&NIGHT.on)return 'Paddleboards: closed for the night';return (o.edge?'Paddleboard for rent: ':'Paddleboard rental: ')+this.tap()+'RENT (₱'+this.PRICE+') and go paddling'},
 act(){const o=this.near();return o&&!(typeof NIGHT!=='undefined'&&NIGHT.on)?'RENT':''},
 use(){const o=this.near();if(!o||(typeof NIGHT!=='undefined'&&NIGHT.on))return false;const grab=CRIME.cash<this.PRICE;if(!grab&&CRIME.cash<this.PRICE){toast('Not enough cash: ₱'+this.PRICE+' for a paddleboard',2);return true}
  if(grab)grabHeat();else{addCash(-this.PRICE);try{SFX.play&&SFX.play('cash')}catch(e){}}this.ride(o);toast(grab?'No cash, so you take a paddleboard and push off without paying. Heat up':'Paddleboard: ₱'+this.PRICE+'. Push off: paddle with the stick or W, turn with A/D',3);return true},
 /* start paddling from the water's edge in front of the stand */
 ride(o){let x=o.x,z=o.z;for(let d=0;d<120;d+=1){const qx=o.x+o.nx*d,qz=o.z+o.nz*d;if(seaDepth(qx,qz)>.45){x=qx;z=qz;break}}
  let b;if(o.edge){b=o.b;o.b=null}else{b=this.board(Math.random()<.5?'pink':'blue',3.2);scene.add(b)}const S={o,b,x,z,yaw:Math.atan2(-o.nz,o.nx),v:0,ph:0,side:1,stroke:0,pd:this.paddle()};scene.add(S.pd);
  /* yaw: forward is (cos yaw, -sin yaw), the convention the chase camera takes from MODE.yaw */
  MODE={name:'sup',S,focus:new THREE.Vector3(x,.3,z),yaw:S.yaw,camD:9,camH:3.4,speed:0,hint:'',step:supStep,exit:supExit};SEA.sw=false;pAnim.pose=undefined;pAnim.walk=false;supStep.call(MODE,0)}};
function supStep(dt){const S=this.S;if(!S){MODE=null;return}const I=driveInput(),tc=usedTouch||APP;
 const want=I.acc>0?(K.shift?3.1:2.3)*Math.max(.4,I.acc):I.brk>0?-.8:0;S.v+=(want-S.v)*Math.min(1,dt*(want?1.1:.35));S.yaw-=(I.steer||0)*dt*(.9+Math.max(0,1.2-Math.abs(S.v)*.25));
 const fx=Math.cos(S.yaw),fz=-Math.sin(S.yaw);let nx=S.x+fx*S.v*dt,nz=S.z+fz*S.v*dt;const dep=seaDepth(nx,nz);
 if(dep<.3){S.v=0;nx=S.x;nz=S.z;if(!S.grT){S.grT=1;toast('The fin is touching sand: turn back out, or GET OUT to step off',2.2)}}else S.grT=0;
 for(const Bt of (typeof BOAT!=='undefined'?BOAT.free:[]))if(!Bt.dead&&Math.hypot(Bt.x-nx,Bt.z-nz)<3.2){nx=S.x;nz=S.z;S.v*=-.3}
 S.x=nx;S.z=nz;const paddling=Math.abs(want)>.01;if(paddling){S.ph+=dt*(K.shift?6.5:5);if(S.ph>Math.PI*2*3){S.ph-=Math.PI*2*3;S.side=-S.side}}
 const bob=Math.sin(t*1.7+S.x*.3)*.04,roll=Math.sin(t*1.3)*.03+(I.steer||0)*.05;
 S.b.position.set(S.x,.06+bob,S.z);S.b.rotation.set(0,Math.atan2(fx,fz)+Math.PI,0);   /* the board's nose is its local -z */S.b.rotateZ(roll);
 player.position.set(S.x,.14+bob,S.z);player.visible=true;pAnim.head=Math.atan2(fx,fz);pAnim.walk=false;pAnim.pose=undefined;SEA.sw=false;
 /* the paddle: a stroke from the front, down the side, out at the hip; three a side, then switch */
 const u=(S.ph%(Math.PI*2))/(Math.PI*2),rx=-fz*S.side,rz=fx*S.side,reach=paddling?(u<.6?.7-u*1.9:-.44+(u-.6)*2.85):.1,dip=paddling&&u<.6?1:0;
 S.pd.position.set(S.x+rx*.42+fx*reach*.9,.14+bob+.18-dip*.55,S.z+rz*.42+fz*reach*.9);S.pd.rotation.set(0,Math.atan2(fx,fz),0);S.pd.rotateX(.25-reach*.5);S.pd.rotateZ(-.12*S.side);
 this.focus.set(S.x,.3,S.z);this.yaw=S.yaw;this.speed=Math.abs(S.v);
 this.hint=Math.abs(S.v)<.3?(tc?'Stick up: paddle · left/right: turn · GET OUT to step off':'W paddle · A/D turn · S back · Shift harder · E to step off'):'';
 if(paddling&&u<.05&&!S.spl){S.spl=1;try{SFX.P.splash&&SFX.P.splash(S.x+rx*.5,S.z+rz*.5,.4)}catch(e){}}else if(u>.1)S.spl=0}
function supExit(force){const S=this.S;MODE=null;if(!S)return;scene.remove(S.pd);
 /* a waterfront board goes back to its place on the sand; a stand's board back on the stack */
 if(S.o.edge){S.o.b=S.b;S.b.position.set(S.o.x,Math.max(0,heightAt(S.o.x,S.o.z))+.07,S.o.z);S.b.rotation.set(0,Math.atan2(S.o.nx,S.o.nz)+Math.PI,0)}else scene.remove(S.b);pAnim.pose=undefined;
 const dep=seaDepth(S.x,S.z);player.position.set(S.x,0,S.z);player.visible=true;if(!force&&typeof chase!=='undefined')chase.walkBehind=pAnim.head+Math.PI;
 if(dep>1.2&&!force){if(typeof CLOTHES!=='undefined'){CLOTHES.dry=null;CLOTHES.wasSw=true}   /* you went out on the board: your things are with you */
  SEA.sw=true;pAnim.pose='swim';player.position.y=.05;toast('You slide off into the water. The board drifts back to the stand',2.6)}
 else if(!force)toast('You step off and hand the board back',2)}
//@@ 1820 WS1_MP3, WS2_MP3, WCRAFT, wcStep, wcExit
/* Water sports on White Beach, after photos: inflatable water bikes (two blue-and-white pontoons, a white frame with a seat,
   handlebars and a life vest hung on them, a little propeller under the back), clear kayaks with aluminium rails, a red
   paddle and an orange vest inside. Rent one from the sellers and go out on the water. Also: the green algae that washes
   up along the wet sand, and the red-and-yellow swim flags. The sellers' calls are recorded on White Beach. */
const WS1_MP3='@@b64:sounds/watersports-1.mp3@@',WS2_MP3='@@b64:sounds/watersports-2.mp3@@';
var WCRAFT={built:false,list:[],sellers:[],flags:[],PRICE:{bike:600,kayak:500,ikayak:500},NAME:{bike:'Water bike',kayak:'Clear kayak',ikayak:'Kayak'},
 tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t},
 box(w,h,d,col,x,y,z,g,o){const m=new THREE.Mesh(B(w,h,d),o||toon({color:col}));m.position.set(x,y,z);g.add(m);return m},
 cyl(r,h,col,x,y,z,g,ax){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),toon({color:col}));m.position.set(x,y,z);if(ax==='x')m.rotation.z=Math.PI/2;if(ax==='z')m.rotation.x=Math.PI/2;g.add(m);return m},
 /* nose is local +z; the pontoons' bottoms are at y=0 */
 bike(vest){const g=new THREE.Group(),BL='#2c63c6',WH='#f3f5f7',PAD='#7cc0ec',FR='#eef0f2',BK='#1c1d21';
  for(const sx of [-.78,.78]){this.box(.5,.17,2.7,BL,sx,.085,0,g);this.box(.5,.17,2.7,WH,sx,.255,0,g);this.box(.4,.02,1.1,PAD,sx,.35,-.2,g);this.box(.3,.02,.18,PAD,sx,.35,1.05,g);
   for(const ez of [-1.35,1.35]){this.cyl(.25,.17,BL,sx,.085,ez,g);this.cyl(.25,.17,WH,sx,.255,ez,g)}this.box(.2,.03,.05,BK,sx,.36,1.25,g)}
  for(const z of [-.75,.75])this.cyl(.035,1.7,'#d9dde2',0,.42,z,g,'x');
  this.cyl(.06,.5,FR,0,.55,-.75,g);this.cyl(.06,.5,FR,0,.55,.75,g);
  const dt=this.box(.16,.16,1.25,FR,0,.78,.05,g);dt.rotation.x=-.32;this.box(.2,.75,.2,FR,0,1.02,-.45,g);this.box(.32,.1,.3,BK,0,1.44,-.5,g);this.cyl(.03,.2,BK,0,1.33,-.5,g);
  const hp=this.box(.12,.75,.12,FR,0,1.22,.5,g);hp.rotation.x=.3;this.cyl(.025,.62,BK,0,1.58,.62,g,'x');
  this.box(.44,.5,.14,vest,0,1.32,.7,g);this.box(.44,.07,.15,'#20232a',0,1.2,.7,g);
  this.cyl(.12,.06,BK,0,.78,.12,g,'x');for(const s of [-1,1])this.box(.14,.04,.24,BK,s*.16,.78,.12+s*.08,g);
  this.box(.06,.75,.06,'#e6e8ea',0,.15,-.9,g);const pr=new THREE.Group();pr.position.set(0,-.2,-1.0);g.add(pr);for(const a of [0,Math.PI]){const bl=this.box(.08,.32,.02,BK,0,0,0,pr);bl.position.set(Math.sin(a)*.12,Math.cos(a)*.12,0);bl.rotation.z=-a}
  g.userData.prop=pr;return g},
 kayak(){const g=new THREE.Group(),L=3.3,W=.82,sh=new THREE.Shape();sh.moveTo(0,-L/2);sh.bezierCurveTo(W*.55,-L*.32,W/2,L*.2,0,L/2);sh.bezierCurveTo(-W/2,L*.2,-W*.55,-L*.32,0,-L/2);
  const ge=new THREE.ExtrudeGeometry(sh,{depth:.36,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:2,curveSegments:14});ge.rotateX(-Math.PI/2);ge.translate(0,.06,0);
  const hull=new THREE.Mesh(ge,new THREE.MeshLambertMaterial({color:'#e4f2f6',transparent:true,opacity:.3,depthWrite:false}));g.add(hull);
  const AL='#c9ced4';for(const s of [-1,1]){const r=this.box(.035,.035,2.1,AL,s*.31,.46,0,g)}for(const z of [-1.05,1.05])this.box(.66,.035,.035,AL,0,.46,z,g);this.box(.02,.32,.02,AL,0,.3,1.08,g);
  this.box(.5,.1,.4,'#f06a3a',0,.12,.35,g);this.box(.3,.08,.3,'#2a2a2e',.05,.18,.25,g);const bag=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),toon({color:'#f2b23a'}));bag.scale.set(1.3,.8,1);bag.position.set(0,.2,.75);g.add(bag);
  const pd=this.paddle();pd.rotation.set(0,.25,0);pd.position.set(.05,.5,-.2);g.add(pd);g.userData.pd=pd;return g},
 paddle(col){const g=new THREE.Group();this.cyl(.022,2.2,col?'#c9ced4':'#2a2c30',0,0,0,g,'x');for(const s of [-1,1]){const b=this.box(.42,.02,.17,col||'#e0302e',s*1.2,0,0,g)}return g},
 /* the white inflatable two-seat kayak: side tubes with a blue stripe, a black bottom, two blue paddles and orange vests inside */
 ikayak(){const g=new THREE.Group(),WH='#eef0ef';this.box(.8,.12,2.9,'#1d1f24',0,.07,0,g);
  for(const sx of [-.43,.43]){const tb=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,2.9,12),toon({color:WH}));tb.rotation.x=Math.PI/2;tb.position.set(sx,.26,0);g.add(tb);
   for(const ez of [-1.45,1.45]){const e=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),toon({color:WH}));e.scale.set(1,1,1.4);e.position.set(sx,.34,ez);g.add(e)}
   this.box(.02,.07,2.1,'#2a6fd0',sx*1.5,.2,-.1,g);this.box(.03,.06,.12,'#2a2c30',sx*1.5,.3,.9,g)}
  for(const ez of [-1.55,1.55])this.box(.9,.32,.32,WH,0,.36,ez,g);for(const z of [-.55,.6])this.cyl(.12,.62,WH,0,.24,z,g,'x');
  this.box(.5,.1,.38,'#f06a2a',0,.18,.05,g);this.box(.45,.1,.3,'#f47a2a',0,.2,1.05,g);
  const p1=this.paddle('#2f6fe0');p1.rotation.set(0,Math.PI/2-.12,0);p1.position.set(-.18,.5,0);g.add(p1);const p2=this.paddle('#2f6fe0');p2.rotation.set(0,Math.PI/2+.2,0);p2.position.set(.62,.42,-.1);g.add(p2);
  g.userData.pd=p1;return g},
 /* the "KAYAK FOR RENT" flag on an orange pole, stuck in the sand beside it */
 rentFlag(x,z,fx,fz){const g=new THREE.Group();g.position.set(x,Math.max(0,heightAt(x,z)),z);g.rotation.y=Math.atan2(fx,fz);scene.add(g);this.cyl(.022,1.9,'#e8501e',0,.95,0,g);
  const tx=this.tex(200,220,(c,w,h)=>{c.fillStyle='#f6f6f2';c.fillRect(0,0,w,h);c.fillStyle='#4fb3e8';c.beginPath();c.arc(w/2,92,78,0,7);c.fill();c.fillStyle='#f6b21e';c.beginPath();c.arc(w/2,78,30,Math.PI,0);c.fill();
   c.fillStyle='#1a5e9e';c.fillRect(20,100,w-40,30);c.fillStyle='#163a52';c.fillRect(42,40,5,55);for(let a=0;a<5;a++){c.save();c.translate(44,42);c.rotate(-2.6+a*.6);c.fillRect(0,-3,26,6);c.restore()}
   c.save();c.translate(w/2,118);c.rotate(-.05);FRONTS.txt(c,'KAYAK',0,0,'900 46px Impact, system-ui','#fff','#123',6);c.restore();c.fillStyle='#f6c81e';c.fillRect(46,140,w-92,34);FRONTS.txt(c,'FOR RENT',w/2,158,'900 24px Impact, system-ui','#163a52');
   c.fillStyle='#2a8fd0';c.beginPath();c.moveTo(20,192);for(let i=0;i<=8;i++)c.quadraticCurveTo(20+i*20+10,180,20+(i+1)*20,192);c.lineTo(w-20,210);c.lineTo(20,210);c.fill()});
  for(const sg of [1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.55,.6),new THREE.MeshBasicMaterial({map:tx}));m.position.set(-.29,1.6,sg*.01);if(sg<0)m.rotation.y=Math.PI;g.add(m)}},
 seller(i){const pink=i%2;const P=personModel({skin:pink?'#9a6440':'#7e5233',top:pink?'#f4a9c9':'#ff8a1e',topKind:'jersey',trim:pink?'#f4a9c9':'#ff8a1e',bottom:pink?'#1c2230':'#6e2038',bottomKind:'shorts',hair:'#121010',hat:'cap',hatC:'#f4f4f2',shades:!!pink});return P},
 build(){if(this.built)return true;if(typeof NPPL==='undefined'||!NPPL.path||!NPPL.plen||typeof SUPS==='undefined'||!SUPS.built)return false;
  const at=(s)=>{const [x,z,tx,tz]=NPPL.at(s),l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x+nx*8,z+nz*8)>islandElev(x-nx*8,z-nz*8)){nx=-nx;nz=-nz}
   let wet=null;for(let d=4;d<90;d+=.5){if(seaDepth(x+nx*d,z+nz*d)>0){wet=d;break}}return wet==null?null:{x,z,nx,nz,ux:nz,uz:-nx,wet}};
  const VESTS=['#ff6a1e','#1f3f8a','#ff6a1e','#1f3f8a','#ff6a1e'];
  /* four rental spots along the beach, away from the paddleboard stands */
  [.16,.40,.63,.88].forEach((f,ci)=>{const A=at(NPPL.plen*f);if(!A)return;const row=[];
   for(let k=0;k<7;k++){const kind=k<5?'bike':'kayak',off=(k-3)*2.15+(kind==='kayak'?.6:0),bx=A.x+A.nx*(A.wet-.6)+A.ux*off,bz=A.z+A.nz*(A.wet-.6)+A.uz*off;if(pushOutB(bx,bz,1.4))continue;
    const m=kind==='bike'?this.bike(VESTS[k]):this.kayak();m.position.set(bx,Math.max(0,heightAt(bx,bz))+(kind==='bike'?.0:.02),bz);m.rotation.y=Math.atan2(A.nx,A.nz);scene.add(m);
    const o={kind,m,x:bx,z:bz,nx:A.nx,nz:A.nz,ci};this.list.push(o);row.push(o)}
   for(let s=0;s<2;s++){const P=this.seller(ci*2+s),x=A.x+A.nx*(A.wet-3.4)-A.ux*(9+s*1.2),z=A.z+A.nz*(A.wet-3.4)-A.uz*(9+s*1.2);P.g.position.set(x,Math.max(0,heightAt(x,z)),z);P.g.rotation.y=Math.atan2(-A.nx,-A.nz)+(s?.9:-.4);
    P.arms[1].rotation.z=.9;P.arms[1].rotation.x=-.2;scene.add(P.g);this.sellers.push({P,x,z,call:2+ci*3+s*4,clip:s,rate:.94+((ci*2+s)%4)*.04,told:0})}
   this.flag(A.x+A.nx*(A.wet-5)+A.ux*12,A.z+A.nz*(A.wet-5)+A.uz*12)});
  /* inflatable kayaks on their own, each with its for-rent flag */
  [.07,.33,.57,.81,.95].forEach((f,ci)=>{const A=at(NPPL.plen*f);if(!A)return;const bx=A.x+A.nx*(A.wet-.4),bz=A.z+A.nz*(A.wet-.4);if(pushOutB(bx,bz,1.4))return;
   const m=this.ikayak();m.position.set(bx,Math.max(0,heightAt(bx,bz))+.02,bz);m.rotation.y=Math.atan2(A.nx,A.nz)+.35;scene.add(m);this.list.push({kind:'ikayak',m,x:bx,z:bz,nx:A.nx,nz:A.nz,ci:10+ci,rot:.35});
   this.rentFlag(bx+A.nx*1.7+A.ux*1.1,bz+A.nz*1.7+A.uz*1.1,-A.nx,-A.nz)});
  /* the green algae on the wet sand */
  const LOW=typeof LOWQ!=='undefined'&&LOWQ,N=LOW?22:44,tex=this.tex(128,512,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<190;i++){const y=Math.random()*h,x=w/2+(Math.random()-.5)*w*.85*Math.min(1,Math.sin(y/h*Math.PI)*1.6),e=Math.sin(y/h*Math.PI)*Math.pow(1-Math.abs(x-w/2)/(w/2),.6)*(Math.random()<.35?.25:1);
    c.fillStyle='rgba('+(110+Math.random()*40|0)+','+(150+Math.random()*30|0)+','+(40+Math.random()*25|0)+','+(.55+Math.random()*.4)*e+')';c.beginPath();c.ellipse(x,y,2+Math.random()*6,4+Math.random()*12,(Math.random()-.5)*.6,0,7);c.fill()}});
  const amat=new THREE.MeshLambertMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  for(let i=0;i<N;i++){const A=at(NPPL.plen*(i+.5+(Math.random()-.5)*.6)/N);if(!A)continue;const W=3+Math.random()*3.5,Lg=10+Math.random()*12,d=A.wet-1.2-W*.5;
   const ge=new THREE.PlaneGeometry(W,Lg);ge.rotateX(-Math.PI/2);const m=new THREE.Mesh(ge,amat);const x=A.x+A.nx*d,z=A.z+A.nz*d;m.position.set(x,Math.max(0,heightAt(x,z))+.03,z);m.rotation.y=Math.atan2(A.ux,A.uz);m.renderOrder=1;scene.add(m)}
  for(const f of [.05,.29,.52,.76,.97]){const A=at(NPPL.plen*f);if(A)this.flag(A.x+A.nx*(A.wet-4),A.z+A.nz*(A.wet-4))}
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.act());
  return this.built=true},
 /* the red-over-yellow swim flag on a steel pole */
 flag(x,z){const g=new THREE.Group(),y=Math.max(0,heightAt(x,z));g.position.set(x,y,z);scene.add(g);this.cyl(.03,3.6,'#c8ccd0',0,1.8,0,g);
  const tx=this.tex(256,180,(c,w,h)=>{c.fillStyle='#f2b81e';c.fillRect(0,0,w,h);c.fillStyle='#b8182a';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(0,h);c.fill();
   c.save();c.translate(70,62);c.rotate(-.6);c.fillStyle='#fff';c.font='900 34px system-ui';c.textAlign='center';c.fillText('SWIM',0,0);c.restore()});
  const ge=new THREE.PlaneGeometry(1.15,.8,10,1);ge.translate(.575,0,0);const m=new THREE.Mesh(ge,new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide}));m.position.set(0,3.15,0);g.add(m);
  this.flags.push({g,m,x,z,p0:ge.attributes.position.array.slice(),ph:Math.random()*6})},
 can(){return !(car.driving||MODE||CRIME.state||where!=='island'||SEA.sw)},
 near(){if(!this.can())return null;const p=player.position;let best=null,bd=1e9;for(const o of this.list)if(o.m){const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<2.4&&d<bd){bd=d;best=o}}return best},
 night(){return typeof NIGHT!=='undefined'&&NIGHT.on},
 tap(){return (APP||usedTouch?'Tap ':'Press E: ')},
 hint(){const o=this.near();if(!o)return '';if(this.night())return this.NAME[o.kind]+'s: closed for the night';return this.NAME[o.kind]+' for rent: '+this.tap()+'RENT (₱'+this.PRICE[o.kind]+')'+(o.kind==='bike'?' and pedal out':' and paddle out')},
 act(){const o=this.near();return o&&!this.night()?'RENT':''},
 use(){const o=this.near();if(!o||this.night())return false;const pr=this.PRICE[o.kind];const grab=CRIME.cash<pr;if(!grab&&CRIME.cash<pr){toast('Not enough cash: ₱'+pr+' for a '+this.NAME[o.kind].toLowerCase(),2);return true}
  if(grab)grabHeat();else{addCash(-pr);try{SFX.play&&SFX.play('cash')}catch(e){}}this.ride(o);toast(grab?'No cash, so you take a '+this.NAME[o.kind].toLowerCase()+' and go without paying. Heat up':this.NAME[o.kind]+': ₱'+pr+(o.kind==='bike'?'. Pedal with the stick or W, turn with A/D':'. Paddle with the stick or W, turn with A/D'),3);return true},
 ride(o){let x=o.x,z=o.z;for(let d=0;d<120;d+=1){const qx=o.x+o.nx*d,qz=o.z+o.nz*d;if(seaDepth(qx,qz)>.5){x=qx;z=qz;break}}
  const S={o,m:o.m,kind:o.kind,x,z,yaw:Math.atan2(-o.nz,o.nx),v:0,ph:0};o.m=null;
  if(S.kind!=='bike'){S.pd=S.m.userData.pd;S.pr={p:S.pd.position.clone(),r:S.pd.rotation.clone()}}
  MODE={name:S.kind==='bike'?'wbike':'kayak',S,focus:new THREE.Vector3(x,.3,z),yaw:S.yaw,camD:S.kind==='bike'?10:9,camH:3.6,speed:0,hint:'',step:wcStep,exit:wcExit};SEA.sw=false;pAnim.walk=false;wcStep.call(MODE,0)},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1;this.build()}return}
  const p=player.position,day=!this.night();
  if(!this.pre&&typeof SFX!=='undefined'&&SFX.ready&&SFX.ctx){this.pre=1;try{SFX.P.clip('ws1',WS1_MP3,1e6,1e6);SFX.P.clip('ws2',WS2_MP3,1e6,1e6);if(typeof WS3_MP3!=='undefined'){SFX.P.clip('ws3',WS3_MP3,1e6,1e6);SFX.P.clip('ws4',WS4_MP3,1e6,1e6)}}catch(e){}}
  for(const F of this.flags){const d=Math.hypot(F.x-p.x,F.z-p.z);if(d>90)continue;F.ph+=dt*5;const a=F.m.geometry.attributes.position;for(let i=0;i<a.count;i++){const x0=F.p0[i*3];a.array[i*3+2]=Math.sin(x0*4-F.ph)*.09*x0}a.needsUpdate=true;F.m.rotation.y=Math.sin(F.ph*.13)*.25-.4}
  for(const S of this.sellers){const far=Math.hypot(S.x-p.x,S.z-p.z);S.P.g.visible=day&&far<220&&where==='island';if(!S.P.g.visible)continue;
   if(far<14&&this.can()){S.P.g.rotation.y=Math.atan2(p.x-S.x,p.z-S.z);if(t>S.told){S.told=t+90;toast('Water-sports guy: water bikes and clear kayaks for rent. Walk up to one and tap RENT',3)}}
   if((S.call-=dt)<=0){S.call=7+Math.random()*7;if(far<45&&!(CRIME.heat>0)){S.clip=(S.clip+1)%4;try{const W=[WS1_MP3,WS2_MP3,typeof WS3_MP3!=='undefined'?WS3_MP3:WS1_MP3,typeof WS4_MP3!=='undefined'?WS4_MP3:WS2_MP3];SFX.P.clip('ws'+(S.clip+1),W[S.clip],S.x,S.z,S.rate,1.35)}catch(e){}S.P.arms[0].rotation.x=-1.1;S.wave=1.2}}
   if(S.wave>0&&(S.wave-=dt)<=0)S.P.arms[0].rotation.x=0}}};
function wcStep(dt){const S=this.S;if(!S){MODE=null;return}const I=driveInput(),tc=usedTouch||APP,bk=S.kind==='bike';
 const top=bk?(K.shift?4.8:3.6):(K.shift?3.4:2.6),want=I.acc>0?top*Math.max(.4,I.acc):I.brk>0?(bk?-1.2:-.8):0;S.v+=(want-S.v)*Math.min(1,dt*(want?(bk?.9:1.1):.3));
 S.yaw-=(I.steer||0)*dt*(bk?.7:.95)*(.8+Math.max(0,1.2-Math.abs(S.v)*.2));
 const fx=Math.cos(S.yaw),fz=-Math.sin(S.yaw);let nx=S.x+fx*S.v*dt,nz=S.z+fz*S.v*dt;const dep=seaDepth(nx,nz);
 if(dep<(bk?.4:.25)){S.v=0;nx=S.x;nz=S.z;if(!S.grT){S.grT=1;toast(bk?'The propeller is touching sand: turn back out, or GET OUT to step off':'The kayak has run onto the sand: turn back out, or GET OUT to step off',2.2)}}else S.grT=0;
 for(const Bt of (typeof BOAT!=='undefined'?BOAT.free:[]))if(!Bt.dead&&Math.hypot(Bt.x-nx,Bt.z-nz)<3.4){nx=S.x;nz=S.z;S.v*=-.3}
 S.x=nx;S.z=nz;const moving=Math.abs(want)>.01;if(moving)S.ph+=dt*(K.shift?7:5.5);
 const bob=Math.sin(t*1.6+S.x*.3)*.035,roll=Math.sin(t*1.2)*.025+(I.steer||0)*.04;
 S.m.position.set(S.x,(bk?-.14:-.12)+bob,S.z);S.m.rotation.set(0,Math.atan2(fx,fz),0);S.m.rotateZ(roll);
 if(bk&&S.m.userData.prop)S.m.userData.prop.rotation.z+=dt*S.v*6;
 player.position.set(S.x-fx*(bk?.5:-.05),(bk?.78:-.42)+bob,S.z-fz*(bk?.5:-.05));player.visible=true;pAnim.head=Math.atan2(fx,fz);pAnim.walk=false;pAnim.pose=bk?'wbike':'boat';pAnim.pedal=moving?S.ph:pAnim.pedal||0;SEA.sw=false;
 if(!bk&&S.pd){/* the double paddle swings from side to side */const sw=moving?Math.sin(S.ph):0;S.pd.position.set(0,.95+Math.abs(sw)*-.15,.15);S.pd.rotation.set(0,0,sw*.55)}
 /* story partner: sits in the back seat and paddles too, out of step with you */
 if(!bk){const ST=typeof STORY!=='undefined'?STORY:null,mt=ST&&ST.mate,on=mt&&(ST.on||typeof LV2!=='undefined'&&LV2.on);
  if(on&&!S.mm){try{const lk=(typeof LV2!=='undefined'&&LV2.on&&LV2.out&&LV2.out[mt.mk]&&LV2.out[mt.mk].lk)||ST.C[mt.mk].look,M=personModel(lk);M.g.position.set(0,-.33,-1.05);M.legs[0].rotation.x=M.legs[1].rotation.x=-1.45;M.arms[0].rotation.x=M.arms[1].rotation.x=-1.2;S.m.add(M.g);
    const pd2=WCRAFT.paddle(S.kind==='ikayak'?'#2f6fe0':null);S.m.add(pd2);S.mm={M,pd:pd2};mt.R.mesh.visible=false;ST.mateKayak=1}catch(e){console.warn('kayak mate',e);S.mm=1}}
  if(S.mm&&S.mm.pd){const sw2=moving?Math.sin(S.ph+Math.PI):0;S.mm.pd.position.set(0,.88+Math.abs(sw2)*-.15,-.9);S.mm.pd.rotation.set(0,0,sw2*.55);const a=sw2*.5;S.mm.M.arms[0].rotation.x=-1.2+a;S.mm.M.arms[1].rotation.x=-1.2-a}}
 this.focus.set(S.x,.3,S.z);this.yaw=S.yaw;this.speed=Math.abs(S.v);
 this.hint=Math.abs(S.v)<.3?(tc?'Stick up: '+(bk?'pedal':'paddle')+' · left/right: turn · GET OUT to step off':'W '+(bk?'pedal':'paddle')+' · A/D turn · S back · Shift harder · E to step off'):'';
 if(!bk&&moving&&Math.abs(Math.sin(S.ph))>.97&&!S.spl){S.spl=1;try{SFX.P.splash&&SFX.P.splash(S.x,S.z,.35)}catch(e){}}else if(Math.abs(Math.sin(S.ph))<.8)S.spl=0}
function wcExit(force){const S=this.S;MODE=null;if(!S)return;if(S.mm&&S.mm!==1){S.m.remove(S.mm.M.g);S.m.remove(S.mm.pd);S.mm=null;try{const ST=STORY;ST.mateKayak=0;if(ST.mate){const p=player.position;ST.mate.x=p.x+1.2;ST.mate.z=p.z+.8;ST.mate.R.mesh.visible=true}}catch(e){}}const o=S.o;o.m=S.m;S.m.position.set(o.x,Math.max(0,heightAt(o.x,o.z))+(S.kind==='bike'?0:.02),o.z);S.m.rotation.set(0,Math.atan2(o.nx,o.nz)+(o.rot||0),0);
 if(S.pd&&S.pr){S.pd.rotation.copy(S.pr.r);S.pd.position.copy(S.pr.p)}pAnim.pose=undefined;
 const dep=seaDepth(S.x,S.z);player.position.set(S.x,0,S.z);player.visible=true;if(!force&&typeof chase!=='undefined')chase.walkBehind=pAnim.head+Math.PI;
 if(dep>1.2&&!force){if(typeof CLOTHES!=='undefined'){CLOTHES.dry=null;CLOTHES.wasSw=true}SEA.sw=true;pAnim.pose='swim';player.position.y=.05;toast('You hop off into the water. The '+(S.kind==='bike'?'water bike':'kayak')+' goes back to the beach',2.6)}
 else if(!force)toast('You step off and hand it back',2)}
