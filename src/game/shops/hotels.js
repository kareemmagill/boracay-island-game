// Hotels on the beach: Henann Regency, Crystal Sands and the building site beside it, The District, Astoria and Jony's.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1250 HENANN

/* Henann Regency's beach entrance at Station 2, from photos: a square gate house of blue-green mosaic tiles with an arched
   opening on every side, a huge spray of bamboo slats (tan, orange, red) bursting from its top, gold ribbons wrapped round it;
   beside it the cream stone sign wall (gold H, HENANN REGENCY, RESORT & SPA, BORACAY) behind a bed of green plants; and
   next door the pale blue Sea Breeze Restaurant sign hung out over the path from a black steel bracket. Anchored on the
   Sea Breeze Cafe in the map data. */
var HENANN={built:false,tries:0,A:[-369.9,1596.4],
 tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t},
 build(){if(this.built)return true;if(++this.tries>40||!ISL.ready||typeof pushOutB!=='function')return false;const T=THREE;
  /* the shopfront line: from the anchor, step toward the sea until clear of buildings and onto the sand */
  let [x,z]=this.A;const gx0=islandElev(x+5,z)-islandElev(x-5,z),gz0=islandElev(x,z+5)-islandElev(x,z-5),gl=Math.hypot(gx0,gz0)||1,ix=gx0/gl,iz=gz0/gl;   // inland
  for(let k=0;k<80&&(pushOutB(x,z,.4)||!(ISL.onSand&&ISL.onSand(x,z)));k++){x-=ix*.5;z-=iz*.5}
  const fx=-ix,fz=-iz;let ux=iz,uz=-ix;if(uz>0){ux=-ux;uz=-uz}   // f: toward the sea; u: along the beach, north
  const yaw=Math.atan2(fx,fz),at=(a,o)=>[x+ux*a+fx*o,z+uz*a+fz*o],G=new T.Group();scene.add(G);this.g=G;
  const put=(o,a,b,y)=>{const [px,pz]=at(a,b);o.position.set(px,Math.max(heightAt(px,pz),.05)+y,pz);o.rotation.y=yaw;G.add(o);return o};
  /* --- the gate house --- */
  const mos=this.tex(128,128,(g,W,H)=>{g.fillStyle='#2a6f86';g.fillRect(0,0,W,H);for(let i=0;i<16;i++)for(let j=0;j<16;j++){const v=Math.random();g.fillStyle=v<.5?'#3f8fa3':v<.8?'#4fa3a8':'#5d8f9e';g.fillRect(i*8+1,j*8+1,6,6)}});
  mos.wrapS=mos.wrapT=T.RepeatWrapping;mos.repeat.set(2,3);const mm=toon({map:mos});
  const gate=new T.Group();put(gate,14,2.6,0);const P=1.0,S=3.6,Hh=3.6,op=2.6;
  for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const m=new T.Mesh(B(P,Hh,P),mm);m.position.set(a*(S-P)/2,Hh/2,b*(S-P)/2);gate.add(m)}
  for(const r of [0,Math.PI/2]){for(const b of [-1,1]){const m=new T.Mesh(B(S-2*P+.02,Hh-op,P),mm);m.position.set(0,op+(Hh-op)/2,b*(S-P)/2);m.rotation.y=0;const w=new T.Group();w.rotation.y=r;w.add(m);gate.add(w);
    /* the round top of each arch: a half disc cut into the lintel */const ar=new T.Mesh(new T.CylinderGeometry((S-2*P)/2,(S-2*P)/2,P*.98,12,1,false,0,Math.PI),mm);ar.rotation.z=Math.PI/2;ar.rotation.y=Math.PI/2;ar.position.set(0,op,b*(S-P)/2);ar.scale.set(1,1,.35);w.add(ar)}}
  const cap=new T.Mesh(B(S,.3,S),mm);cap.position.y=Hh+.15;gate.add(cap);
  /* the bamboo spray: slats fanning out and down from a point above the roof */
  {const K=new T.Group(),cols=['#c99a5a','#d8b27a','#e07a2a','#c8402a','#b8864a','#e8c890'];for(let i=0;i<90;i++){const a=i/90*Math.PI*2+Math.random()*.05,len=3.2+Math.random()*1.6,dr=.6+Math.random()*.35;
    const sl=new T.Mesh(B(.06,.025,len),new T.MeshBasicMaterial({color:cols[i%cols.length]}));const p=new T.Group();p.position.y=Hh+2.4;p.rotation.y=a;sl.position.z=len/2;sl.rotation.x=0;const q=new T.Group();q.rotation.x=dr;q.add(sl);p.add(q);K.add(p)}
   const kg=new T.Mesh(mergeGroup(K),kitMat);kg.castShadow=true;gate.add(kg);const pole=new T.Mesh(CY(.05,.08,2.6,6),new T.MeshBasicMaterial({color:'#9a7448'}));pole.position.y=Hh+1.2;gate.add(new T.Mesh(mergeGroup((()=>{const q=new T.Group();q.add(pole);return q})()),kitMat))}
  /* gold ribbons wrapped round it, printed HENANN GROUP OF RESORTS */
  {const rt=this.tex(512,48,(g,W,H)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#b08a4a');gr.addColorStop(.5,'#d9b56a');gr.addColorStop(1,'#a07a3a');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#fbf3e0';g.font='bold 26px Georgia,serif';g.textAlign='center';g.fillText('HENANN GROUP OF RESORTS',W/2,33)});
   const rm=toon({map:rt,side:T.DoubleSide});for(const [y,rz,side] of [[1.2,.42,1],[2.3,-.38,1],[1.7,.3,-1]]){const r=new T.Mesh(new T.PlaneGeometry(S+.6,.42),rm);r.position.set(0,y,side*(S/2+.03));r.rotation.z=rz;if(side<0)r.rotation.y=Math.PI;gate.add(r)}}
  /* --- the sign wall --- */
  {const st=this.tex(512,224,(g,W,H)=>{g.fillStyle='#e4ddcf';g.fillRect(0,0,W,H);g.strokeStyle='rgba(120,110,95,.25)';for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*W/4,0);g.lineTo(i*W/4,H);g.stroke()}g.beginPath();g.moveTo(0,H/2);g.lineTo(W,H/2);g.stroke();
     g.fillStyle='#c9a45e';g.fillRect(36,28,78,78);g.fillStyle='#f6f1e6';g.font='bold 64px Georgia,serif';g.textAlign='center';g.fillText('H',75,91);
     g.fillStyle='#2f6fb3';g.font='bold 54px Georgia,serif';g.textAlign='left';g.fillText('HENANN',132,76);g.font='bold 34px Georgia,serif';g.fillText('R E G E N C Y',134,118);
     g.fillStyle='#9a7a40';g.font='22px Georgia,serif';g.textAlign='center';g.fillText('R E S O R T  &  S P A',300,154);g.fillRect(120,166,370,2);g.fillText('B O R A C A Y',300,198)});
   const wall=new T.Group();put(wall,8.5,1.4,0);const wm=new T.Mesh(B(4.4,1.9,.45),toon({color:'#e4ddcf'}));wm.position.y=.95;wall.add(wm);
   const face=new T.Mesh(new T.PlaneGeometry(4.3,1.85),toon({map:st}));face.position.set(0,.95,.231);wall.add(face);
   const bed=new T.Group();for(let i=0;i<14;i++){const c=new T.Mesh(new T.ConeGeometry(.16,.55+Math.random()*.25,5),new T.MeshBasicMaterial({color:i%3?'#5fa548':'#7cc04a'}));c.position.set(-2+i*.31,.3,.55+(i%2)*.18);bed.add(c)}
   wall.add(new T.Mesh(mergeGroup(bed),kitMat));this.wall=at(8.5,1.4)}
  /* --- Sea Breeze Restaurant sign, out over the path on a black bracket --- */
  {const sb=this.tex(512,192,(g,W,H)=>{g.fillStyle='#f4f6f2';g.fillRect(0,0,W,H);const r=26;g.fillStyle='#9fd8dc';g.beginPath();g.moveTo(r+6,6);g.arcTo(W-6,6,W-6,H-6,r);g.arcTo(W-6,H-6,6,H-6,r);g.arcTo(6,H-6,6,6,r);g.arcTo(6,6,W-6,6,r);g.fill();
     g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.moveTo(40,110);g.quadraticCurveTo(260,40,480,60);g.quadraticCurveTo(260,90,40,130);g.fill();
     g.fillStyle='#8a7350';g.font='italic 78px Georgia,serif';g.textAlign='center';g.fillText('Sea breeze',W/2,108);g.font='28px Georgia,serif';g.fillText('R E S T A U R A N T',W/2,160)});
   const sg=new T.Group();put(sg,0,.2,0);const post=new T.Mesh(B(.14,4.3,.14),new T.MeshBasicMaterial({color:'#1c1c20'}));post.position.set(0,2.15,-.3);
   const arm=new T.Mesh(B(.1,.1,2.3),new T.MeshBasicMaterial({color:'#1c1c20'}));arm.position.set(0,4.25,.75);const k=new T.Group();k.add(post);k.add(arm);sg.add(new T.Mesh(mergeGroup(k),kitMat));
   const board=new T.Mesh(B(3.0,1.12,.08),toon({color:'#f4f6f2'}));board.position.set(0,3.55,1.4);board.rotation.y=Math.PI/2;sg.add(board);
   const sm=toon({map:sb});for(const s2 of [1,-1]){const f2=new T.Mesh(new T.PlaneGeometry(2.96,1.1),sm);f2.position.set(s2*.045,3.55,1.4);f2.rotation.y=s2*Math.PI/2;sg.add(f2)}}
  /* blue rope barrier posts along the shopfront */{const R=new T.Group();for(let i=0;i<7;i++){const p=new T.Mesh(CY(.05,.06,.9,6),new T.MeshBasicMaterial({color:'#2a5fd0'}));p.position.set(0,.45,0);const w=new T.Group();w.position.set(0,0,0);const [px,pz]=at(-1-i*1.4,.5);
    p.position.set(px-x,.45,pz-z);R.add(p);if(i){const [qx,qz]=at(-1-(i-1)*1.4,.5),rp=new T.Mesh(B(.03,.03,1.4),new T.MeshBasicMaterial({color:'#3a7ae0'}));rp.position.set((px+qx)/2-x,.78,(pz+qz)/2-z);rp.rotation.y=yaw+Math.PI/2;R.add(rp)}}
   const rm=new T.Mesh(mergeGroup(R),kitMat);rm.position.set(x,Math.max(heightAt(x,z),.05),z);G.add(rm)}
  G.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  /* the gate's pillars and the sign wall are solid */this.solid=[...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>{const [px,pz]=at(14+a*(S-P)/2,2.6+b*(S-P)/2);return [px,pz,.55,.55]}),[...this.wall,2.25,.4]];
  this.ux=ux;this.uz=uz;this.fx=fx;this.fz=fz;this.x=x;this.z=z;return this.built=true},
 step(){if(where!=='island'){if(this.g)this.g.visible=false;return}if(!this.built&&!this.build())return;const p=player.position,d=Math.hypot(p.x-this.x,p.z-this.z);this.g.visible=d<400;
  if(car.driving||d>30)return;for(const [sx,sz,hu,hf] of this.solid){const lu=(p.x-sx)*this.ux+(p.z-sz)*this.uz,lf=(p.x-sx)*this.fx+(p.z-sz)*this.fz,ru=hu+.3,rf=hf+.3;
   if(Math.abs(lu)<ru&&Math.abs(lf)<rf){if(ru-Math.abs(lu)<rf-Math.abs(lf)){const o=Math.sign(lu||1)*ru-lu;p.x+=this.ux*o;p.z+=this.uz*o}else{const o=Math.sign(lf||1)*rf-lf;p.x+=this.fx*o;p.z+=this.fz*o}}}}};
//@@ 1830 DISTRICT
/* The District, after a photo from the beach: three storeys in mustard and sandstone, a tall mustard entrance block with a big
   "D" and THE DISTRICT over a glass atrium, glass doors with a second THE DISTRICT sign, a white tent roof on white poles over the
   rooftop, and white umbrellas with grey loungers on the sand in front */
var DISTRICT={built:false,err:0,
 build(){if(this.built)return true;if(typeof FRONTS==='undefined'||!FRONTS.built||typeof NPPL==='undefined'||!NPPL.path)return false;const q=ISL.D.pois.find(p=>p.n==='The District');if(!q)return this.built=true;
  /* its beach front: straight in from the nearest bit of beach path until the building starts */
  const P=FRONTS.nearPath(q.x,-q.y);if(!P)return false;const [px,pz,tx,tz]=P;let lx=tz,lz=-tx;if(Math.hypot(q.x-(px+lx),-q.y-(pz+lz))>Math.hypot(q.x-(px-lx),-q.y-(pz-lz))){lx=-lx;lz=-lz}
  let hit=null;for(let d=0;d<60;d+=.5)if(blocked(px+lx*d,pz+lz*d)){hit=d;break}if(hit==null)return this.built=true;
  const bx=px+lx*(hit+.5),bz=pz+lz*(hit+.5);let a=0,b=0;while(a<30&&blocked(bx+tx*a,bz+tz*a))a+=.5;while(b<30&&blocked(bx-tx*b,bz-tz*b))b+=.5;
  const w={x:px+lx*hit+tx*(a-b)/2,z:pz+lz*hit+tz*(a-b)/2,nx:-lx,nz:-lz,len:a+b};this.w=w;const F=FRONTS,g=new THREE.Group(),W=Math.max(14,Math.min(22,w.len*.95)),MU='#d2b05a',SAND='#c9b48a',GL='#33404a',WH='#f4f4f0';
  g.position.set(w.x+w.nx*.12,Math.max(0,heightAt(w.x+w.nx*2,w.z+w.nz*2)),w.z+w.nz*.12);g.rotation.y=Math.atan2(w.nx,w.nz);scene.add(g);
  const glass=new THREE.MeshLambertMaterial({color:'#5d7480',transparent:true,opacity:.75});
  /* ground floor shop glass and the second floor between mustard pillars */
  F.box(W,3.2,.12,GL,0,1.6,0,g);F.box(W,.25,.4,SAND,0,3.25,.15,g);F.box(W,3,.12,GL,0,4.85,-.3,g);
  for(let k=0;k<=6;k++){const x=-W/2+.4+k*(W-.8)/6;if(Math.abs(x)<3)continue;F.box(.7,3,.6,MU,x,4.85,.2,g)}
  F.box(W,.4,.5,SAND,0,6.55,.2,g);F.box(W,2.8,.12,GL,0,8.1,-.3,g);for(let k=0;k<=6;k++){const x=-W/2+.4+k*(W-.8)/6;if(Math.abs(x)<3)continue;F.box(.7,2.8,.6,SAND,x,8.1,.2,g)}
  F.box(W,.8,1.1,SAND,0,9.9,.35,g);F.box(W,.6,.04,'#cfe0e6',0,10.6,.85,g,glass);
  /* the mustard entrance block */
  F.box(5,10.6,.8,MU,0,5.3,.55,g);F.box(3.8,8.6,.1,'#5d7480',0,4.3,.97,g,glass);F.box(4.6,1.8,1,MU,0,10.2,.6,g);
  F.box(2.4,.9,.3,MU,0,3.05,1.05,g);F.box(2,2.4,.06,'#a9c3cc',0,1.2,1.05,g,glass);F.box(.05,2.4,.08,'#888',0,1.2,1.1,g);
  const sg=(txt,big)=>F.tex(512,big?256:96,(c,w2,h)=>{c.clearRect(0,0,w2,h);if(big){FRONTS.txt(c,'D',w2/2,90,'700 150px Georgia, "Times New Roman", serif','#fbfbf6');FRONTS.txt(c,'THE  DISTRICT',w2/2,205,'700 54px Georgia, "Times New Roman", serif','#fbfbf6')}
   else FRONTS.txt(c,txt,w2/2,h/2+4,'700 58px Georgia, "Times New Roman", serif','#fbfbf6')});
  F.plane(4.2,2.1,sg('',1),0,10.2,1.12,g);F.plane(2.3,.43,sg('THE DISTRICT'),0,3.05,1.22,g);
  /* the tent roof on white poles */
  for(const x of [-2,2]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,5.6,10),toon({color:WH}));p.position.set(x,12.6,1.1);g.add(p)}
  for(const x of [-W/2+.3,W/2-.3]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,4,8),toon({color:WH}));p.position.set(x,12.3,-1);g.add(p)}
  const tg=new THREE.ConeGeometry(1,1,4,1,true);tg.rotateY(Math.PI/4);const tent=new THREE.Mesh(tg,new THREE.MeshLambertMaterial({color:WH,side:THREE.DoubleSide,emissive:'#5a5a58'}));tent.scale.set(W*.74,2.4,7);tent.position.set(0,14.9,.2);g.add(tent);F.box(W,3.4,.1,'#e9e6dc',0,12.2,.25,g);for(let k=0;k<8;k++){const x=-W/2+1.5+k*(W-3)/7;F.box(.8,.05,.8,'#dcdcd8',x,11.05,.6,g);F.box(.06,.75,.06,'#9a9a96',x,10.65,.6,g)}
  F.box(W,.12,.12,WH,0,13.8,1.1,g);
  /* the beach in front: white umbrellas, grey loungers, menu stands, a red lantern by the restaurant on the left */
  const um=new THREE.ConeGeometry(1.7,.6,8);for(const x of [-W/2+2,-W/2+5,W/2-5,W/2-2]){const u=new THREE.Mesh(um,toon({color:WH}));u.position.set(x,2.5,6);g.add(u);F.box(.06,2.4,.06,'#9a8a70',x,1.2,6,g);
   for(const s of [-.7,.7]){F.box(.7,.18,1.9,'#e8e8e4',x+s,.2,7.2,g);const b=F.box(.6,.08,.8,'#b5aa98',x+s,.55,6.5,g);b.rotation.x=-.9;F.box(.62,.06,1.1,'#b5aa98',x+s,.33,7.5,g)}}
  const menu=F.tex(96,200,(c,w2,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w2,h);c.fillStyle='#222';c.fillRect(8,8,w2-16,20);for(let r=0;r<6;r++){c.fillStyle=['#a5402e','#c9853a','#5a7a3a'][r%3];c.fillRect(10,40+r*25,w2-20,18)}});
  for(const x of [-3.2,-2.6]){F.box(.5,1.6,.05,'#2a2a2a',x,.9,1.6,g);F.plane(.44,1.4,menu,x,.95,1.64,g)}
  const lan=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),new THREE.MeshBasicMaterial({color:'#d8262a'}));lan.scale.y=1.4;lan.position.set(-5.5,2.7,1.2);g.add(lan);
  return this.built=true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('district',e);if(++this.err>5)this.built=true}}}};
//@@ 1860 CSANDS, HOARD

/* CSANDS: Henann Crystal Sands on White Beach (Station 1), after a photo. Cream stone sign wall with the resort name, the open
   beach restaurant under a retractable awning, the big entrance between two timber-clad pillars under a white cantilevered floor
   with a glass rooftop rail and palms on the roof, the doorman, the A-frame menu and The Marketplace kiosk on the right. */
var CSANDS={built:false,err:0,
 build(){if(this.built)return true;if(typeof RCX==='undefined'||!RCX.built||typeof FRONTS==='undefined'||!FRONTS.built)return false;const F=FRONTS;
  const q=ISL.D.pois.find(p=>p.n==='Crystal Sand');const w=q&&RCX.front(q.x,-q.y);if(!w)return this.built=true;this.w=w;
  const W=Math.max(16,Math.min(26,w.len*.95)),g=RCX.grp(w.x,w.z,w.nx,w.nz),WH='#f1f1ee',WD='#c9a878',DKW='#4a3a2e',GL='#8fb0b8';this.g=g;
  const glass=new THREE.MeshLambertMaterial({color:GL,transparent:true,opacity:.55});
  /* the white mass behind, so the old block does not show */
  F.box(W,7.2,.3,WH,0,3.6,-.2,g);F.box(W*.55,1.2,.3,'#e4e4e0',W*.12,7.8,-.6,g);
  /* ground floor: dark glass shopfront */
  F.box(W,3.4,.12,'#25292c',0,1.7,.05,g);
  /* left: the open restaurant, awning on dark beams */
  const lx0=-W/2,lx1=-2.6,lw=lx1-lx0,lc=(lx0+lx1)/2;F.box(lw,.12,3.2,'#d9cdb4',lc,3.35,1.7,g);F.box(lw,.35,.15,DKW,lc,3.2,3.3,g);
  for(let x=lx0+.3;x<lx1;x+=2.6)F.box(.12,3.3,.12,DKW,x,1.65,3.25,g);
  for(let x=lx0+1.3;x<lx1-.5;x+=2.2){F.box(.7,.05,.7,'#3a2a20',x,.75,1.6,g);F.box(.06,.75,.06,'#2a2a2a',x,.37,1.6,g)}
  /* the sign wall on the sand in front */
  const st=F.tex(1024,192,(c,ww,hh)=>{c.fillStyle='#e9e1cf';c.fillRect(0,0,ww,hh);c.strokeStyle='rgba(150,135,110,.35)';c.lineWidth=2;for(let x=0;x<ww;x+=128){c.beginPath();c.moveTo(x,0);c.lineTo(x,hh);c.stroke()}c.beginPath();c.moveTo(0,96);c.lineTo(ww,96);c.stroke();
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#2c5f6e';c.font='500 70px Georgia';if(c.letterSpacing!==undefined)c.letterSpacing='6px';c.fillText('HENANN CRYSTAL SANDS',ww/2,64);c.font='500 40px Georgia';if(c.letterSpacing!==undefined)c.letterSpacing='14px';c.fillText('RESORT, BORACAY',ww/2,146)});
  const sw=lw+1.2;F.box(sw,1.5,.5,'#e9e1cf',lc+.3,.75,4.4,g);F.box(sw+.2,.12,.7,'#f4efe4',lc+.3,1.56,4.4,g);F.plane(sw-.2,1.35,st,lc+.3,.8,4.66,g);F.box(sw+.6,.18,1.2,'#f4f2ec',lc+.3,.09,4.3,g);
  /* the entrance: two timber pillars, dark soffit, white cantilever above */
  const ex=1.2,ew=6.6;for(const s of [-1,1])F.box(1.1,4.4,1.1,WD,ex+s*ew/2,2.2,2.6,g);
  F.box(ew+3,.35,5.5,'#2e2a28',ex,4.45,1.9,g);F.box(ew+4.6,1.9,5.8,WH,ex+.6,5.55,2.05,g);F.box(ew+4.6,.1,.1,'#d0d0cc',ex+.6,4.62,4.95,g);
  const gr=new THREE.Mesh(B(ew+4.4,1.1,.06),glass);gr.position.set(ex+.6,7.05,4.85);g.add(gr);const gr2=new THREE.Mesh(B(W,1.1,.06),glass);gr2.position.set(0,7.75,-.3);g.add(gr2);
  F.box(ew,3.6,.08,'#1c1f22',ex,1.8,.6,g);const dg=new THREE.Mesh(B(2.6,2.6,.05),glass);dg.position.set(ex,1.3,.7);g.add(dg);
  const tl=F.tex(256,128,(c,ww,hh)=>{for(let i=0;i<16;i++){c.fillStyle=i%2?'#6d6d6a':'#d8d6d0';c.fillRect(0,i*8,ww,8)}});const fl=new THREE.Mesh(new THREE.PlaneGeometry(ew,4.2),new THREE.MeshLambertMaterial({map:tl}));fl.rotation.x=-Math.PI/2;fl.position.set(ex,.04,2.3);g.add(fl);
  /* the A-frame menu */
  const mt=F.tex(128,192,(c,ww,hh)=>{c.fillStyle='#2b2118';c.fillRect(0,0,ww,hh);c.fillStyle='#f0e6d0';c.fillRect(14,20,100,120);c.fillStyle='#2c5f6e';c.font='bold 16px Georgia';c.textAlign='center';c.fillText('MENU',64,44);c.fillStyle='#8a7a5a';for(let i=0;i<6;i++)c.fillRect(26,60+i*13,76,4)});
  const am=new THREE.Group();F.plane(.7,1.1,mt,0,.6,.02,am);F.box(.74,1.15,.04,'#2b2118',0,.6,-.01,am);am.rotation.x=-.18;am.position.set(ex-2.4,0,4.2);g.add(am);
  /* the doorman in a white uniform */
  try{const P=personModel({skin:'#8a5a3a',top:'#f4f4f2',topKind:'shirt',trim:'#f4f4f2',bottom:'#1c1c22',bottomKind:'pants',hair:'#121010'});P.g.position.set(ex+1.6,0,1.6);g.add(P.g);P.arms[0].rotation.x=P.arms[1].rotation.x=.05}catch(e){}
  /* right: The Marketplace kiosk */
  const kx=ex+ew/2+2.9;F.box(3.6,1.1,1.6,'#e8e8e4',kx,.55,2.6,g);F.box(3.8,.08,1.8,'#cfcfca',kx,1.12,2.6,g);F.box(3.8,.12,2.6,'#e8e8e4',kx,3.0,2.4,g);for(const s of [-1,1])F.box(.1,1.9,.1,'#d6d6d0',kx+s*1.8,2.05,3.6,g);
  const kt=F.tex(256,384,(c,ww,hh)=>{c.fillStyle='#141414';c.fillRect(0,0,ww,hh);c.fillStyle='#e6d6a8';c.textAlign='center';c.font='600 22px Georgia';c.fillText('THE',ww/2,40);c.font='600 30px Georgia';c.fillText('MARKETPLACE',ww/2,76);
   c.fillStyle='#d8c070';c.font='bold 26px system-ui';c.fillText('HAPPY HOUR',ww/2,130);c.fillStyle='#f0f0f0';c.font='18px system-ui';c.fillText('Daily  4PM - 7PM',ww/2,160);
   const C=['#c84a2a','#e0a030','#7a3a20','#d86a40'];for(let i=0;i<4;i++){c.fillStyle=C[i];c.fillRect(30+i*52,200,40,120)}});
  F.plane(1.3,2,kt,kx-1.1,1.5,3.62,g);
  /* rooftop palms */
  if(typeof TREES3D!=='undefined')for(const [x,zz] of [[-W/2+2,-1.4],[-2,-1.6],[3.5,-1.2]]){const t=new THREE.Group(),tr=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,5,6),toon({color:'#6a5a48'}));tr.position.y=2.5;t.add(tr);
   for(let k=0;k<7;k++){const f=new THREE.Mesh(B(2.4,.05,.45),toon({color:'#3e6a32'}));f.geometry.translate(1.2,0,0);f.rotation.set(0,k/7*6.283,-.45);f.position.y=5;t.add(f)}t.position.set(x,8.3,zz);g.add(t)}
  return this.built=true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('csands',e);if(++this.err>5)this.built=true}}}};
/* HOARD: the construction site next to Henann Crystal Sands, after photos: a long wall of corrugated sheet, pale below and
   a rusty patchwork above, blue and red tarps tied over the top, a white glass-railed block peeking out behind, a solar street
   lamp, graffiti and stickers. In front, under the palms, the white tent of the Tourist Information Desk with three staff in
   green-and-yellow polos: tap ASK for a tip. */
var HOARD={built:false,err:0,tipI:0,
 TIPS:['"Bikes on the beach? The police will whistle, but nobody will chase you."','"Exit Bar is where everyone ends up after dark. Red Coconut next door has a live band."',
  '"Kayaks and water bikes are for rent all along the beach. ₱500 to ₱600."','"Swim between the flags. The lifeguards whistle if you go out too far."',
  '"Keep your wallet in front of you in D\'Mall. Pickpockets are quick."','"Sunset is the best time on White Beach. Paraws sail until dark."','"Lost? Station 1 is this end, D\'Mall and Station 2 are that way."','"Tours from this desk: island hopping, parasailing, party boat, sunset cruise, banana boat, helmet diving. Book with an accredited guide."'],
 cv(w,h,draw){return FRONTS.tex(w,h,draw)},
 corr(c,w,h,base,rust){c.fillStyle=base;c.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){c.fillStyle='rgba(0,0,0,.09)';c.fillRect(x,0,3,h);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x+4,0,2,h)}
  for(let i=0;i<rust;i++){const x=Math.random()*w,y=Math.random()*h;c.fillStyle='rgba(120,55,20,'+(.25+Math.random()*.4)+')';c.fillRect(x,y,1+Math.random()*3,4+Math.random()*30)}},
 tent(par,x,y,z,ry){const F=FRONTS;
  /* the Tourist Information Desk: a square white gazebo with the name on all four valances, a brown shade cloth on the sea
     side, a folding table, a roll-up TOURS / ACTIVITIES banner, white plastic chairs and accredited guides in green-and-yellow polos */
  const T=new THREE.Group();T.position.set(x,y||0,z);T.rotation.y=ry||0;par.add(T);const staff=[];const H=2.35,S2=1.55;for(const [x,z] of [[-S2,-S2],[S2,-S2],[-S2,S2],[S2,S2]])F.box(.05,H,.05,'#a8a8a8',x,H/2,z,T);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(S2*1.414+.05,.75,4,1,true),toon({color:'#f3f3f0',side:THREE.DoubleSide}));roof.rotation.y=Math.PI/4;roof.position.y=H+.36+.02;T.add(roof);
  const val=this._val||(this._val=this.cv(1024,110,(c,ww,hh)=>{c.fillStyle='#f3f3f0';c.fillRect(0,0,ww,hh);c.fillStyle='rgba(0,0,0,.06)';c.fillRect(0,hh-8,ww,8);c.fillStyle='#2f62a8';c.font='bold 62px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('TOURIST INFORMATION DESK',ww/2+40,hh/2+4)}));
  for(let k=0;k<4;k++){const a=k*Math.PI/2,v=new THREE.Group();v.rotation.y=a;T.add(v);F.box(S2*2+.06,.36,.03,'#f3f3f0',0,H-.02,S2+.01,v);F.plane(S2*2,.34,val,0,H-.02,S2+.035,v)}
  /* brown shade cloth tied along the sea side, sagging */
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(S2*2,.9,6,2),new THREE.MeshLambertMaterial({color:'#7a5a40',side:THREE.DoubleSide,transparent:true,opacity:.92}));const P=m.geometry.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i)/(S2*2)+.5;P.setZ(i,Math.sin(u*Math.PI)*.25*(P.getY(i)<0?1:.2))}m.geometry.computeVertexNormals();m.position.set(S2+.02,H-.6,0);m.rotation.y=Math.PI/2;T.add(m)}
  /* the folding table and leaflets */
  F.box(1.8,.05,.75,'#f4f4f2',-.6,.76,-.6,T);for(const [x,z] of [[-1.4,-.9],[.2,-.9],[-1.4,-.3],[.2,-.3]])F.box(.05,.76,.05,'#e8e8e6',x,.38,z,T);
  F.box(.5,.02,.32,'#cfd8e8',-1,.8,-.6,T);F.box(.3,.02,.22,'#e8e0c8',-.3,.8,-.7,T);F.box(.25,.25,.04,'#3a6ab0',-1.3,.9,-.85,T);
  /* the roll-up banner: tours and activities */
  const bn=this._bn||(this._bn=this.cv(160,400,(c,ww,hh)=>{const gr=c.createLinearGradient(0,0,0,hh);gr.addColorStop(0,'#2a6fb8');gr.addColorStop(1,'#56b8e0');c.fillStyle=gr;c.fillRect(0,0,ww,hh);
   c.fillStyle='#ffd23a';c.font='bold 22px system-ui';c.textAlign='center';c.fillText('TOURS /',ww/2,30);c.fillText('ACTIVITIES',ww/2,54);c.fillStyle='#fff';c.font='bold 11px system-ui';c.fillText('TARIFF RATES',ww/2,72);
   const A=['ISLAND HOPPING','PARASAILING','PARTY BOAT','SUNSET CRUISE','BANANA BOAT','HELMET DIVING','PADDLE BOARD','ATV RIDE'],C=['#3aa0d8','#f0a030','#d84a6a','#f07a30','#f2d040','#2a8ac0','#40b0a0','#a06a3a'];
   A.forEach((t,i)=>{const y=84+i*39,x=i%2?84:6;c.fillStyle='#fff';c.fillRect(6,y,148,34);c.fillStyle=C[i];c.fillRect(i%2?110:10,y+4,40,26);c.fillStyle='#1c3a6a';c.font='bold 10px system-ui';c.textAlign='left';c.fillText(t,i%2?12:56,y+16);c.font='9px system-ui';c.fillText('per pax',i%2?12:56,y+28)})}));
  const BR=new THREE.Group();BR.position.set(.55,0,S2+.25);BR.rotation.y=-.15;T.add(BR);F.box(.85,.08,.2,'#8a8a8a',0,.04,0,BR);F.box(.03,2.1,.03,'#8a8a8a',0,1.05,-.04,BR);F.plane(.8,2,bn,0,1.1,.02,BR);
  /* white plastic chairs */
  const chair=(x,z,r)=>{const c=new THREE.Group();F.box(.44,.05,.42,'#f6f6f4',0,.45,0,c);for(const [a,b] of [[-.19,-.18],[.19,-.18],[-.19,.18],[.19,.18]])F.box(.05,.45,.05,'#efefec',a,.22,b,c);F.box(.44,.5,.05,'#f6f6f4',0,.72,-.2,c);c.position.set(x,0,z);c.rotation.y=r;T.add(c)};
  chair(1.0,-1.1,.3);chair(1.55,-.55,-.4);
  /* the guides and a vendor in a white long-sleeve top */
  for(const [x,z,r,top,trim,hat] of [[-.9,.05,Math.PI,'#f0a820','#7cc63a',0],[-.1,.1,Math.PI+.4,'#f0a820','#7cc63a',1],[.3,-1.1,0,'#f0a820','#7cc63a',0],[1.3,.6,-1.9,'#f2f2f0','#c83a3a',0]]){try{
   const P=personModel({skin:'#8a5a3a',top,topKind:'polo',trim,bottom:'#2a2a30',bottomKind:top==='#f2f2f0'?'shorts':'pants',hair:'#121010',hat:hat?'cap':null,hatC:'#2a3a6a'});
   P.g.position.set(x,0,z);P.g.rotation.y=r;P.body&&(P.body.rotation.x=.12);P.arms[0].rotation.x=P.arms[1].rotation.x=-.5;T.add(P.g);staff.push(P)}catch(e){}}
  const p=new THREE.Vector3();T.updateMatrixWorld(true);T.getWorldPosition(p);return {T,staff,p}},
 rng(n){let t=n*2654435761>>>0;return ()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296}},
 wall(g,L,v){  /* the wall: pale lower sheets, a rusty band, then the patchwork */
  const R=this.rng(v+1),self=this,F=FRONTS,TG=['#2b5fae','#2f66b8','#2a5aa6','#b8392f','#2b5fae','#c8c8c0'];
  const low=this.cv(1024,256,(c,ww,hh)=>{self.corr(c,ww,hh,'#c9cbc4',260);c.fillStyle='rgba(110,50,20,.55)';c.fillRect(0,0,ww,10);
   for(let i=0;i<3;i++){c.fillStyle='#e8e23a';c.fillRect(180+i*310,120+i*7,10,14)}
   /* graffiti: chunky white bubble shapes with a black outline (no tag) */
   if(v===0||R()<.8){c.save();c.translate(120+R()*600,165+R()*20);c.rotate((R()-.5)*.15);const sc=.8+R()*.7;c.scale(sc,sc);c.lineWidth=7;c.strokeStyle='#151515';c.fillStyle='#f2f2f2';const GB=[[0,0,22,44,-.1],[34,-6,20,50,.08],[64,4,24,40,-.05],[96,-4,18,46,.12],[124,6,22,38,0]];for(const q of GB){c.beginPath();c.ellipse(q[0],q[1],q[2],q[3],q[4],0,7);c.fill();c.stroke()}c.fillStyle='#151515';for(const q of GB){c.fillRect(q[0]-3,q[1]-q[3]*.4,6,q[3]*.6)}c.restore()}
   if(v>0){c.font='bold 30px Georgia';c.fillStyle=['#1a1a1a','#a02020','#2050a0'][Math.floor(R()*3)];c.save();c.translate(R()*900,60+R()*60);c.rotate(-.1);c.fillText(['NO PARKING','KEEP OUT','BAWAL UMIHI DITO'][Math.floor(R()*3)],0,0);c.restore()}
   if(v>0&&R()<.6){c.lineWidth=5;c.strokeStyle=['#c03070','#2a2a2a','#2080c0'][Math.floor(R()*3)];c.beginPath();let x=R()*800,y=140;c.moveTo(x,y);for(let k=0;k<10;k++){x+=12+R()*14;y=120+R()*60;c.lineTo(x,y)}c.stroke()}});
  const top=this.cv(1024,128,(c,ww,hh)=>{let x=0,i=0;const C=['#a9a59a','#c8b46a','#8a6a4a','#b8b8b0','#9a5a30','#c9c2a0','#7a7a74'];while(x<ww){const pw=30+R()*40,y0=R()*20;c.fillStyle=C[(i*5+3)%C.length];c.fillRect(x,y0,pw,hh-y0);
    for(let k=0;k<pw;k+=6){c.fillStyle='rgba(0,0,0,.1)';c.fillRect(x+k,y0,2,hh)}for(let r=0;r<10;r++){c.fillStyle='rgba(120,50,15,'+(.3+R()*.5)+')';c.fillRect(x+R()*pw,y0+R()*(hh-y0),2+R()*6,5+R()*30)}x+=pw;i++}
   c.fillStyle='rgba(110,45,15,.8)';c.fillRect(0,hh-12,ww,12)});
  F.box(L,7.6,.1,'#b9bab3',0,3.8,-.1,g);F.plane(L,5,low,0,2.5,.0,g);F.plane(L,2.6,top,0,6.3,.0,g);
  /* tarps over the top, and the white block behind */
  const tarp=(x,ww,col,sag)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(ww,2.2,6,2),new THREE.MeshLambertMaterial({color:col,side:THREE.DoubleSide}));const P=m.geometry.attributes.position;for(let i=0;i<P.count;i++){const u=P.getX(i)/ww+.5;P.setZ(i,Math.sin(u*Math.PI*3)*.12+(P.getY(i)<0?.25:0));P.setY(i,P.getY(i)-Math.sin(u*Math.PI)*sag*(P.getY(i)<0?1:.3))}m.geometry.computeVertexNormals();m.rotation.x=-.5;m.position.set(x,7.9,.1);g.add(m)};
  if(v===0){tarp(-6,6,'#2b5fae',.5);tarp(0,7,'#2f66b8',.35);tarp(5.5,5,'#2a5aa6',.6);tarp(-9.4,2.6,'#b8392f',.25)}else{let x=-L/2+1;while(x<L/2-2){const ww=2+R()*5;if(R()<.8)tarp(x+ww/2,ww,TG[Math.floor(R()*TG.length)],ww>3?.15+R()*.4:.1);x+=ww+R()*2}}
  if(v===0||R()<.5){const gl=new THREE.Mesh(B(10,1,.05),new THREE.MeshLambertMaterial({color:'#9fc0c8',transparent:true,opacity:.5}));gl.position.set(3,10.6,-1);g.add(gl);F.box(10,3,6,'#f2f2ef',3,8.6,-4,g)}
  /* solar street lamp */
  if(v===0||R()<.6){const lx=v===0?4.5:(R()-.5)*L*.7;F.box(.12,6,.12,'#f4f4f2',lx,3,.3,g);F.box(.35,.12,.8,'#2a2d33',lx,6.05,.6,g);F.box(.25,.06,.6,'#9aa0a8',lx,5.97,.6,g)}
 },
 build(){if(this.built)return true;if(typeof CSANDS==='undefined'||!CSANDS.built||!CSANDS.w)return false;const F=FRONTS,cs=CSANDS.w;
  let tx=cs.tx,tz=cs.tz;if(typeof RCX!=='undefined'&&RCX.rw&&((RCX.rw.x-cs.x)*tx+(RCX.rw.z-cs.z)*tz)>0){tx=-tx;tz=-tz}
  let w=null;for(const d of [24,28,32,20]){const q=RCX.front(cs.x+tx*d-cs.nx*3,cs.z+tz*d-cs.nz*3);if(q&&Math.hypot(q.x-cs.x,q.z-cs.z)>14){w=q;break}}if(!w)return this.built=true;this.w=w;
  const L=22,g=RCX.grp(w.x,w.z,w.nx,w.nz),self=this;this.g=g;
  this.wall(g,L,0);
  {const D=this.tent(g,-6.5,0,5.6,0);this.staff=D.staff;this.desks=[D]}
  try{this.moreDesks()}catch(e){console.warn('desks',e)}
  this.desk=this.desks[0].p;
  try{this.more()}catch(e){console.warn('hoard more',e)}
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near()?(this.has()?'CLAIM':'ASK'):'');
  return this.built=true},
 /* more hoardings along White Beach: building fronts with no named business near them, away from the places built from photos */
 more(){if(!NPPL.plen)return;const pois=ISL.D.pois,keep=[];const add=o=>{if(o&&o.x!=null)keep.push([o.x,o.z])};
  add(this.w);for(const o of [typeof RCX!=='undefined'&&RCX.rw,typeof RCX!=='undefined'&&RCX.bw,typeof CSANDS!=='undefined'&&CSANDS.w,typeof DISTRICT!=='undefined'&&DISTRICT.w,typeof GUARDS!=='undefined'&&GUARDS.epicW,typeof GUARDS!=='undefined'&&GUARDS.jamW,typeof GUARDS!=='undefined'&&GUARDS.sign])add(o);
  if(typeof GUARDS!=='undefined'&&GUARDS.posts)for(const P of GUARDS.posts)add(P);if(typeof LIFEG!=='undefined')for(const c of LIFEG.list)add(c);
  const C=this.dbg={elev:0,nofront:0,far:0,short:0,keep:0,named:0};const named=(x,z)=>pois.some(p=>(p.k==='food'||p.k==='shop'||p.k==='hotel'||p.k==='service'||p.k==='sight')&&Math.hypot(p.x-x,-p.y-z)<10);
  this.extra=[];const want=LOWQ?6:9;for(let k=0;k<160&&this.extra.length<want;k++){const f=.04+((k*.6180339)%1)*.92,[x,z,tx,tz]=NPPL.at(NPPL.plen*f),l=Math.hypot(tx,tz)||1;
   const ns=(sd)=>{for(let d=5;d<140;d+=5)if(islandElev(x-tz/l*sd*d,z+tx/l*sd*d)<0)return d;return 999},land=ns(1)<ns(-1)?-1:1;
   for(const dd of [30,45,60]){const sd=land,qx=x-tz/l*sd*dd,qz=z+tx/l*sd*dd;if(islandElev(qx,qz)<.15){C.elev++;continue}const w=RCX.front(qx,qz);if(!w){C.nofront++;continue}if(w.hit>30){C.far++;continue}{const L2=10;let bad=false;for(const u of [-1,0,1]){const bx=w.x+w.nz*u*L2-w.nx*8,bz=w.z-w.nx*u*L2-w.nz*8;if(seaDepth(bx,bz)>0||islandElev(bx,bz)<.15)bad=true}const toSea=(sx)=>{for(let d=5;d<160;d+=5)if(islandElev(w.x+w.nx*d*sx,w.z+w.nz*d*sx)<0)return d;return 999};const sea=toSea(1)<=toSea(-1);if(bad||!sea){C.short++;continue}}
    if(keep.some(q=>Math.hypot(q[0]-w.x,q[1]-w.z)<(q[2]?55:36))||Math.hypot(w.x+284,w.z-1713)<110){C.keep++;continue}   /* none near Nigi Nigi */if(named(w.x,w.z)||((ISL.tillQ||[]).some(t=>Math.hypot(t[0]-w.x,t[2]-w.z)<16))){C.named++;continue}const L=Math.round(12+this.rng(k+7)()*12),g=RCX.grp(w.x,w.z,w.nx,w.nz);this.wall(g,L,this.extra.length+1);
    keep.push([w.x,w.z,1]);this.extra.push({x:w.x,z:w.z,nx:w.nx,nz:w.nz,L});break}}},
 /* lost and found: clothes a kid ran off with and half the cash of a wallet lifted from the sand get handed in at the desks */
 lq:{clothes:null,cash:0},
 lost(c){this.lq.clothes=c},lostCash(n){this.lq.cash+=Math.round(n*.5)},
 has(){return !!(this.lq.clothes||this.lq.cash>0)},
 near(){if(!this.desks||car.driving||MODE||CRIME.state||where!=='island'||(typeof NIGHT!=='undefined'&&NIGHT.on))return null;const p=player.position;for(const D of this.desks)if(Math.hypot(p.x-D.p.x,p.z-D.p.z)<3.4)return D;return null},
 hint(){if(!this.near())return '';const t=APP||usedTouch?'Tap':'Press E to';return this.has()?'Tourist Information Desk: '+t+' CLAIM your things from the lost and found':'Tourist Information Desk: '+t+' ASK for a tip'},
 use(){if(!this.near())return false;if(this.has()){const q=this.lq,m=[];if(q.clothes){CLOTHES.wear(q.clothes.cur,q.clothes.look);m.push('your clothes')}if(q.cash>0){addCash(q.cash);m.push('₱'+q.cash.toLocaleString()+' of your cash')}
   this.lq={clothes:null,cash:0};toast('Lost and found: a guide checks the box. Someone handed in '+m.join(' and ')+'. "Lucky, sir! Keep your things with you next time"',4.5);return true}
  toast('Info desk: '+this.TIPS[this.tipI++%this.TIPS.length],4.5);return true},
 /* more desks on the sand along White Beach, under the palms, facing the sea */
 moreDesks(){if(!NPPL.plen)return;for(const f of [.2,.5,.8]){for(let tr=0;tr<16;tr++){const ff=f+tr*.01,[x,z,tx,tz]=NPPL.at(NPPL.plen*ff),l=Math.hypot(tx,tz)||1,nx=-tz/l,nz=tx/l;
   const sea=(sd)=>{for(let d=4;d<120;d+=4)if(islandElev(x+nx*d*sd,z+nz*d*sd)<0)return d;return 999},sd=sea(1)<sea(-1)?1:-1,cx=x-nx*sd*6,cz=z-nz*sd*6;
   if(pushOutB(cx,cz,2.4)||islandElev(cx,cz)<.15||this.desks.some(D=>Math.hypot(D.p.x-cx,D.p.z-cz)<120))continue;
   const D=this.tent(scene,cx,Math.max(0,heightAt(cx,cz)),cz,Math.atan2(nx*sd,nz*sd));this.desks.push(D);break}}},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('hoard',e);if(++this.err>5)this.built=true}}return}
  if(this.g){const day=!(typeof NIGHT!=='undefined'&&NIGHT.on);for(const D of this.desks||[])for(const P of D.staff)P.g.visible=day}}};
//@@ 2260 ASTO, JONY
/* ASTORIA: the Astoria Boracay beachfront (photo): a white hotel front with big blue capital letters, sliding glass doors, a lobby bar with a blue marble counter, a Happy Hour Bundle board at the real ₱915, a glass balcony above and stone pavers in the sand. Left out: the triangle logo, the Christmas trees and lights, the people. BAR: drinks and food at the lobby bar; ROOM: a day pass or a night (full health). */
var ASTO={built:false,err:0,
 SH:{BAR:{sel:0,lastT:-9,who:'Astoria lobby bar',O:[['Happy hour bundle: a bucket of beers and bar chow',915,25,1],['Calamansi mojito',380,10,0],['Mango shake',220,15,0],['Club sandwich and fries',520,35,0]]},
  ROOM:{sel:0,lastT:-9,who:'Astoria Boracay',O:[['Day pass: pool and beach loungers',1500,30,1],['Night in a deluxe room',9500,100,2],['Night in a beachfront suite',18000,100,4]]}},
 build(){if(this.built)return true;if(typeof RCX==='undefined'||!RCX.built||typeof FRONTS==='undefined'||!FRONTS.built||typeof TAPA==='undefined'||!TAPA.built)return false;const F=FRONTS;
  let w=null;
  const sw0=SPA.w,q=ISL.D.pois.find(p=>p.n==='Astoria Boracay'),keep=[WATS.w,TAPA.w,SPA.w,WILLY.w,HAVA.w,PLAYA.w,PLAYA.mw].filter(Boolean);let bd=1e9;if(sw0&&q)for(let off=-150;off<=150;off+=6){const c=RCX.front(sw0.px+sw0.tx*off-sw0.nx*6,sw0.pz+sw0.tz*off-sw0.nz*6);if(!c||c.hit>=16||c.nx*sw0.nx+c.nz*sw0.nz<.6||keep.some(o=>Math.hypot(o.x-c.x,o.z-c.z)<16))continue;const d=Math.hypot(c.x-q.x,c.z+q.y);if(d<bd){bd=d;w=c}}if(!w)return this.built=true;this.w=w;const g=RCX.grp(w.x+w.nx*1.6,w.z+w.nz*1.6,w.nx,w.nz);g.updateMatrixWorld(true);const b=(a,c,d,col,x,y,z)=>F.box(a,c,d,col,x,y,z,g);
  b(16,5.6,1.8,'#f4f4f0',0,2.8,-1.3);b(16,.5,1.2,'#f8f8f6',0,3.5,.3);b(16,2.6,.1,'#cfd8dc',0,5.5,-.3);b(16,.08,.08,'#bbb',0,6.1,.2);for(let i=0;i<9;i++)b(.06,1,.06,'#ccc',-7.5+i*1.9,5.6,.2);
  const as=F.tex(512,64,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#1f3fae';c.font='700 46px system-ui';c.textAlign='center';c.fillText('ASTORIA BORACAY',W/2,50)});F.plane(11,1.4,as,.8,4.3,.95,g);
  for(const [x,wd] of [[-4.6,3.4],[.6,3.4]]){b(wd,2.7,.06,'#e8eef0',x,1.45,-.36);b(wd-.4,2.5,.05,'#8aa4ae',x,1.4,-.3)}
  b(1.8,2.5,.05,'#3a3a3a',-4.6,1.3,-.33);b(1.6,1.1,.6,'#1e4060',-4.4,.55,-1.1);b(2.6,1.1,.6,'#24507a',.6,.55,-.9);b(2.6,.06,.7,'#ddd',.6,1.12,-.9);
  const hh=F.tex(64,96,(c,W,H)=>{c.fillStyle='#1f3fae';c.fillRect(0,0,W,H);c.fillStyle='#f0d060';c.fillRect(4,4,W-8,26);c.fillStyle='#1f3fae';c.font='700 9px system-ui';c.textAlign='center';c.fillText('Happy Hour',W/2,15);c.fillText('Bundle!',W/2,26);c.fillStyle='#fff';c.font='8px system-ui';c.fillText('₱915',W/2,50);for(let i=0;i<4;i++)c.fillRect(10,58+i*7,44,2)});
  b(.05,1.6,.05,'#999',2.6,.8,1.2);b(.05,1.6,.05,'#999',3.4,.8,1.2);F.plane(.9,1.3,hh,3,1.2,1.25,g);
  b(3.2,2.7,.06,'#e8eef0',5.6,1.45,-.36);b(2.8,2.5,.05,'#8aa4ae',5.6,1.4,-.3);
  for(let i=0;i<8;i++)b(1.3,.04,.7,'#e4e4e0',-6+i*1.6,.02,.7);
  const sg=1;
  const P=new THREE.Vector3(.6,0,1.4),Q=new THREE.Vector3(-4.6,0,1.4);g.localToWorld(P);g.localToWorld(Q);this.p={BAR:P,ROOM:Q};
  try{if(SHOPLAB.list){SHOPLAB.list.push({x:P.x,z:P.z,n:'Astoria Boracay',ic:'🏨',col:'#1f3fae'});0}MAP.labels.push({n:'🏨 Astoria Boracay',x:P.x,z:P.z,shop:1})}catch(e){}
  const lab=k=>{const s=this.SH[k],o=s.O[s.sel];return o[0]+', ₱'+o[1]+(o[2]?', +'+o[2]+' health':'')+(o[3]?', Status +'+o[3]:'')};
  HINTS.unshift(()=>{const k=this.at();if(!k)return '';return this.SH[k].who+': '+lab(k)+'. '+(APP||usedTouch?'Tap':'Press E:')+' '+k+' for the next item, double-tap to buy'});
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.at()||'');this.lab=lab;return this.built=true},
 at(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return '';const p=player.position;for(const k in this.p)if(Math.hypot(p.x-this.p[k].x,p.z-this.p[k].z)<2.6)return k;return ''},
 use(){const k=this.at();if(!k)return false;const s=this.SH[k],now=performance.now()/1000,quick=now-s.lastT<.5;s.lastT=now;
  if(!quick){s.sel=(s.sel+1)%s.O.length;toast(s.who+': '+this.lab(k)+'. Double-tap '+k+' to buy',2.4);return true}
  s.lastT=-9;const [n,pr,hp,st]=s.O[s.sel];if(CRIME.cash<pr){toast(n+': ₱'+pr+'. You can\'t afford it',2);return true}
  addCash(-pr);if(hp)FIGHT.hp=Math.min(100,FIGHT.hp+hp);if(st){try{STATUS.add(st)}catch(e){}}
  toast(s.who+': '+n+'. ₱'+pr+(hp?', +'+hp+' health':'')+(st?', Status +'+st:''),3);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('astoria',e);if(++this.err>5)this.built=true}}}};
/* JONY: Jony's Beach Resort, Station 1 (photos): a white two-storey building with glass balconies and a thatched eave, an open
   restaurant terrace behind a low bamboo-pole fence with steps up from the sand, thatched umbrellas over wooden tables, rattan ball
   lanterns hanging from a big talisay tree, the wooden JONY'S sign and a fruit-shakes board on the sand. Known for its shakes. */
var JONY={built:false,err:0,
 SH:{SHAKE:{sel:0,lastT:-9,who:'Jony\'s fruit shakes',O:[['Mango shake',180,15,0],['Banana-peanut butter shake',190,18,0],['Avocado shake',200,18,0],['Mango-calamansi shake',190,15,0],['Chicken burrito',380,35,0],['Nachos to share',340,25,0],['Fish tacos',360,30,0]]},
  ROOM:{sel:0,lastT:-9,who:'Jony\'s Beach Resort',O:[['Night in a garden room',5500,100,1],['Night in a beachfront room with a balcony',8500,100,2]]}},
 build(){if(this.built)return true;if(typeof RCX==='undefined'||!RCX.built||typeof FRONTS==='undefined'||!FRONTS.built||typeof ASTO==='undefined'||!ASTO.built)return false;const F=FRONTS;
  let w=null;
  const sw0=SPA.w,q=ISL.D.pois.find(p=>p.n==="Jony's Beach Resort"),keep=[WATS.w,TAPA.w,SPA.w,ASTO.w,WILLY.w,HAVA.w,PLAYA.w,PLAYA.mw].filter(Boolean);let bd=1e9;if(sw0&&q)for(let off=-400;off<=400;off+=6){const c=RCX.front(sw0.px+sw0.tx*off-sw0.nx*6,sw0.pz+sw0.tz*off-sw0.nz*6);if(!c||c.hit>=16||c.nx*sw0.nx+c.nz*sw0.nz<.6||keep.some(o=>Math.hypot(o.x-c.x,o.z-c.z)<16))continue;const d=Math.hypot(c.x-q.x,c.z+q.y);if(d<bd){bd=d;w=c}}if(!w)return this.built=true;this.w=w;const g=RCX.grp(w.x+w.nx*1.6,w.z+w.nz*1.6,w.nx,w.nz);g.updateMatrixWorld(true);const b=(a,c,d,col,x,y,z)=>F.box(a,c,d,col,x,y,z,g);
  /* building: white, two storeys, glass balcony, thatched eave */
  b(15,6.4,5,'#f2f2ee',0,3.2,-4.2);b(15,.25,1.4,'#e8e8e4',0,3.4,-1.2);b(15,1,.05,'#bcd4dc',0,4.1,-.55);b(15.6,.5,2.4,'#9a7a52',0,3.1,-1.6);
  for(let i=0;i<4;i++)b(2.6,2.2,.05,'#6a8a94',-5.4+i*3.6,1.3,-1.68);b(14,.1,.05,'#ddd',0,2.5,-1.66);
  /* the terrace: raised deck, tables, umbrellas */
  b(15,.6,5,'#d8d2c4',0,.3,.8);for(const x of [-5,-1,3,6])for(const z of [0,1.8]){b(1.3,.06,.8,'#c89a60',x,1.35,z);b(.08,.75,.08,'#9a7448',x,.95,z)}
  for(const x of [-4,2.5,6]){b(.08,2.6,.08,'#a08060',x,1.9,.9);const u=new THREE.Mesh(new THREE.ConeGeometry(1.9,.8,10),toon({color:'#b8955e'}));u.position.set(x,3.3,.9);g.add(u)}
  /* bamboo-pole fence with steps up from the sand */
  for(let i=0;i<46;i++){const x=-7.4+i*.3;if(x>3.4&&x<4.8)continue;b(.12,.95+(i%3)*.06,.12,i%7?'#c8bca4':'#8a7a62',x,.48,3.35)}b(13,.25,.4,'#b8b2a6',0,.12,3.6);
  for(let k=0;k<3;k++)b(1.3,.2,.4,'#c8c0b0',4.1,.1+k*.2,4.3-k*.4);
  const js=F.tex(256,96,(c,W,H)=>{c.fillStyle='#6a5442';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='900 52px Georgia,serif';c.textAlign='center';c.fillText("JONY'S",W/2,54);c.font='italic 18px Georgia,serif';c.fillText('Beach Resort',W/2,76);c.font='italic 14px Georgia,serif';c.fillText('Boracay',W/2,92)});
  b(.15,1.6,.15,'#6a5442',-7.6,.8,3.4);F.plane(2.4,.9,js,-6.3,1.2,3.5,g);
  const sk=F.tex(64,96,(c,W,H)=>{c.fillStyle='#bfe6f2';c.fillRect(0,0,W,H);c.fillStyle='#14365a';c.font='700 12px Georgia,serif';c.textAlign='center';c.fillText("Jony's",W/2,16);c.font='8px system-ui';c.fillText('Fruitshakes',W/2,26);for(const [x,y,col] of [[18,60,'#f0a020'],[34,56,'#f6d65a'],[48,64,'#e05030'],[26,78,'#78b040']]){c.fillStyle=col;c.beginPath();c.arc(x,y,8,0,7);c.fill()}});
  b(.04,1.1,.04,'#333',2.4,.55,4.4);F.plane(.75,1.05,sk,2.4,.6,4.45,g);
  /* the big tree over the terrace with rattan ball lanterns */
  b(.6,5,.6,'#7a6a58',-1.5,2.5,2.6);for(const [x,y,z,r,c] of [[-1.5,6.6,1.5,4.2,'#4f8a3a'],[2.5,6.2,1.2,3.6,'#5f9a44'],[-5,6,1,3.4,'#4a8236'],[5.5,6.4,.8,3.2,'#5a9440']]){const m=new THREE.Mesh(new THREE.SphereGeometry(1,9,6),toon({color:c}));m.scale.set(r,1.4,r*.8);m.position.set(x,y,z);g.add(m)}
  for(let i=0;i<9;i++){const x=-6+i*1.5,y=3.8+(i%3)*.5;b(.02,6-y,.02,'#555',x,(6+y)/2,1.6+(i%2)*.8);const l=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),toon({color:'#e0cfa0'}));l.position.set(x,y,1.6+(i%2)*.8);g.add(l)}
  const sg=1;
  const P=new THREE.Vector3(4.1,0,5),Q=new THREE.Vector3(-3,0,5);g.localToWorld(P);g.localToWorld(Q);this.p={SHAKE:P,ROOM:Q};
  try{if(SHOPLAB.list){SHOPLAB.list.push({x:P.x,z:P.z,n:"Jony's",ic:'🥭',col:'#6a5442'});0}MAP.labels.push({n:"🥭 Jony's Beach Resort",x:P.x,z:P.z,shop:1})}catch(e){}
  const lab=k=>{const s=this.SH[k],o=s.O[s.sel];return o[0]+', ₱'+o[1]+(o[2]?', +'+o[2]+' health':'')+(o[3]?', Status +'+o[3]:'')};
  HINTS.unshift(()=>{const k=this.at();if(!k)return '';return this.SH[k].who+': '+lab(k)+'. '+(APP||usedTouch?'Tap':'Press E:')+' '+k+' for the next item, double-tap to buy'});
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.at()||'');this.lab=lab;return this.built=true},
 at(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return '';const p=player.position;for(const k in this.p)if(Math.hypot(p.x-this.p[k].x,p.z-this.p[k].z)<2.6)return k;return ''},
 use(){const k=this.at();if(!k)return false;const s=this.SH[k],now=performance.now()/1000,quick=now-s.lastT<.5;s.lastT=now;
  if(!quick){s.sel=(s.sel+1)%s.O.length;toast(s.who+': '+this.lab(k)+'. Double-tap '+k+' to buy',2.4);return true}
  s.lastT=-9;const [n,pr,hp,st]=s.O[s.sel];if(CRIME.cash<pr){toast(n+': ₱'+pr+'. You can\'t afford it',2);return true}
  addCash(-pr);if(hp)FIGHT.hp=Math.min(100,FIGHT.hp+hp);if(st){try{STATUS.add(st)}catch(e){}}
  toast(s.who+': '+n+'. ₱'+pr+(hp?', +'+hp+' health':'')+(st?', Status +'+st:''),3);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('jony',e);if(++this.err>5)this.built=true}}}};
