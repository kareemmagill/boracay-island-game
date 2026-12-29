// Station 2: souvenir stalls and arcade, the two photo shopfronts with the massage sellers, and the Red Coconut stretch.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1220 STALL

/* souvenir stalls on the White Beach path: a bamboo frame hung top to bottom with "Boracay" tote bags, dry bags, hats, flip-flops,
   bracelets and T-shirts ("T-SHIRT 100 EACH"), two sellers sat in front on stools, one on his phone. ₱100 buys a Boracay T-shirt. */
var STALL={list:[],tries:0,built:false,FR:[.2,.4,.6,.84],PRICE:100,
 TEES:[{shirt:'#8fd07a',print:'#2f6b2a'},{shirt:'#f4f1ea',print:'#2a6fc0'},{shirt:'#ff9f7a',print:'#7a2f1a'},{shirt:'#4fb3d9',print:'#ffffff'}],tee:0,
 wallTex(){if(this.tex)return this.tex;const pal=['#c9a77a','#8a8f96','#6fa9a0','#b23a3a','#1c2430','#e9e2d0','#d6c08f','#2f6fc0','#7bd94a','#e0b0c0','#5a4a3a','#f2f2ee'];
  this.tex=texCanvas(768,300,(x,W,H)=>{x.fillStyle='#3b2d22';x.fillRect(0,0,W,H);let r=7;const R=()=>{r=(r*16807)%2147483647;return r/2147483647};
   /* two rows of totes, many printed "Boracay" */for(let row=0;row<2;row++)for(let i=0;i<15;i++){const bx=i*51+(row?24:2)+R()*6,by=4+row*58,bw=44,bh=52,c=pal[Math.floor(R()*pal.length)];
    x.strokeStyle='#ddd';x.lineWidth=2;x.beginPath();x.arc(bx+bw/2,by+8,9,Math.PI,0);x.stroke();x.fillStyle=c;x.fillRect(bx,by+8,bw,bh-8);
    if(R()<.35){x.fillStyle='rgba(255,255,255,.55)';x.fillRect(bx,by+30,bw,7);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(bx,by+40,bw,6)}
    if(R()<.6){x.fillStyle=(c==='#1c2430'||c==='#b23a3a'||c==='#2f6fc0'||c==='#5a4a3a')?'#f5f0e6':'#20181a';x.font='italic 11px Georgia,serif';x.textAlign='center';x.fillText('Boracay',bx+bw/2,by+30)}}
   /* left: stacked cream totes "BORACAY" */for(let i=0;i<3;i++){x.fillStyle='#eae3cf';x.fillRect(6+i*62,124,56,74);x.fillStyle='#1a1a1a';x.font='bold 12px Arial';x.textAlign='center';x.fillText('BORACAY',34+i*62,166)}
   x.fillStyle='#f2efe6';x.fillRect(6,206,120,80);x.fillStyle='#1a1a1a';x.font='bold 11px Arial';x.fillText('BORACAY',66,250);
   /* keyrings and magnets */for(let i=0;i<40;i++){x.fillStyle=pal[Math.floor(R()*pal.length)];x.fillRect(196+(i%5)*14,128+Math.floor(i/5)*18,10,12)}
   /* flip-flops */for(let i=0;i<24;i++){const fx=272+(i%4)*24,fy=126+Math.floor(i/4)*27;x.fillStyle=['#e8e8e8','#f0a0b8','#3a3a40','#2f8f6f','#c84a4a'][Math.floor(R()*5)];
    x.beginPath();x.ellipse(fx+5,fy+11,4,10,0,0,7);x.ellipse(fx+14,fy+11,4,10,0,0,7);x.fill()}
   /* bracelets and shell necklaces */for(let i=0;i<70;i++){x.strokeStyle=pal[Math.floor(R()*pal.length)];x.lineWidth=2;x.beginPath();x.arc(380+(i%7)*13,132+Math.floor(i/7)*15,5,0,7);x.stroke()}
   /* T-shirts, and the signs */const tee=(tx,ty,c,pc)=>{x.fillStyle=c;x.fillRect(tx+8,ty,34,46);x.fillRect(tx,ty,50,14);x.fillStyle=pc;x.font='italic 9px Georgia,serif';x.textAlign='center';x.fillText('Boracay',tx+25,ty+24)};
   const T=[['#8fd07a','#2f6b2a'],['#ff9f7a','#7a2f1a'],['#f4f1ea','#2a6fc0'],['#f4f1ea','#d0602a'],['#4fb3d9','#fff'],['#f4f1ea','#1a1a1a'],['#e8d8f0','#6a3a8a'],['#f4f1ea','#2a6fc0']];
   T.forEach((t,i)=>tee(478+(i%4)*72,128+Math.floor(i/4)*80,t[0],t[1]));
   const sign=(sx,sy,a,b)=>{x.fillStyle='#fff';x.fillRect(sx,sy,82,34);x.fillStyle='#111';x.font='bold 12px Arial';x.textAlign='center';x.fillText(a,sx+41,sy+15);x.fillText(b,sx+41,sy+29)};
   sign(500,170,'T-SHIRT','100 EACH');sign(660,96,'SALE SANDO','2 FOR 180')});
  return this.tex},
 stallGeo(){const T=THREE,G=new T.Group(),m=(geo,c,x,y,z,rz)=>{const o=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}));o.position.set(x,y,z);if(rz)o.rotation.z=rz;G.add(o);return o};
  /* bamboo frame */for(const px of [-3,-1,1,3])m(CY(.05,.06,2.9,6),'#a88a55',px,1.45,.55);m(B(6.3,.08,.08),'#a88a55',0,2.75,.55);m(B(6.2,2.6,.15),'#3b2d22',0,1.4,-.1);
  /* a front row of hanging bags for depth (the wall picture shows the rest) */const pal=['#c9a77a','#8a8f96','#6fa9a0','#b23a3a','#1c2430','#e9e2d0','#2f6fc0','#7bd94a','#e0b0c0'];
  for(let i=0;i<13;i++){const bx=-2.9+i*.48;m(B(.36,.38,.1),pal[(i*5)%pal.length],bx,2.38,.5);m(B(.02,.2,.02),'#ddd',bx,2.65,.5)}
  /* caps on a hanger at the right end */for(let i=0;i<5;i++)m(CY(.1,.11,.08,8),['#d83030','#e8f040','#d83030','#e85050','#202020'][i],2.2+i*.17,2.5,.52);
  /* stack of straw hats, left front */for(let i=0;i<9;i++){m(CY(.32,.34,.03,10),i%3?'#d9c49a':'#6a6560',-2.55,.3+i*.06,.95);m(CY(.15,.17,.05,10),'#cdb586',-2.55,.33+i*.06,.95)}
  m(B(.5,.3,.5),'#e8e8e8',-2.55,.15,.95);
  /* beach toys: buckets and spades */for(let i=0;i<6;i++)m(CY(.1,.08,.14,8),['#ff70c0','#40c0e0','#f0d040','#ff8a40','#60d060','#b070ff'][i],.6+i*.2,.07,.85+((i%2)*.15));
  /* stools for the sellers */m(B(.32,.35,.32),'#e6e6e6',-.1,.175,1.25);m(B(.32,.35,.32),'#4a8ac0',-2.6,.175,1.6);
  /* shirts hung out front on the right */for(let i=0;i<4;i++)m(B(.42,.55,.04),['#8fd07a','#f4f1ea','#ff9f7a','#f4f1ea'][i],1.35+i*.48,1.15,.42);
  return mergeGroup(G)},
 seller(L){const M=personModel({skin:'#9a6a48',top:L.top,topKind:L.kind||'tee',bottom:L.bottom,bottomKind:L.bk||'pants',hair:'#15110f',hat:L.hat||null,hatC:L.hatC});
  const R=rigModel(M.g);R.mesh.castShadow=true;scene.add(R.mesh);return {M,R}},
 build(){if(this.built)return true;if(++this.tries>30||typeof NPPL==='undefined'||!NPPL.path)return false;const geo=this.stallGeo(),wm=toon({map:this.wallTex()});
  for(const fr of this.FR){const [x0,z0,tx,tz]=NPPL.at(NPPL.plen*fr),l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x0+nx*6,z0+nz*6)<islandElev(x0-nx*6,z0-nz*6)){nx=-nx;nz=-nz}
   /* back from the walkers' line, on open sand clear of buildings */let off=0;for(let o=12;o<=34;o+=2){const qx=x0+nx*o,qz=z0+nz*o;let ok=!blocked(qx,qz);
    for(const a of [-3.3,0,3.3])for(const b of [-1,1.8]){const px=qx+(tx/l)*a+nx*b*-1,pz=qz+(tz/l)*a+nz*b*-1;if(blocked(px,pz)||pushOutB(px,pz,.6))ok=false}
    if(ok)for(let a=-3.4;a<=3.4&&ok;a+=.85)for(const b of [-.6,.4,1.4,2.4]){const px=qx+(tx/l)*a+nx*b*-1,pz=qz+(tz/l)*a+nz*b*-1;if(trunkAt(px,pz,.6)){ok=false;break}}if(ok){off=o;break}}
   if(!off)continue;const x=x0+nx*off,z=z0+nz*off,y=Math.max(heightAt(x,z),.05),yaw=Math.atan2(-nx,-nz);
   const g=new THREE.Mesh(geo,kitMat);g.position.set(x,y,z);g.rotation.y=yaw;g.castShadow=g.receiveShadow=true;scene.add(g);
   const w=new THREE.Mesh(new THREE.PlaneGeometry(6.2,2.42),wm);w.position.set(x+Math.sin(yaw)*-.02,y+1.42,z+Math.cos(yaw)*-.02);w.rotation.y=yaw;scene.add(w);
   const c={x,z,y,yaw,ux:Math.cos(yaw),uz:-Math.sin(yaw),fx:Math.sin(yaw),fz:Math.cos(yaw),g,w,T:Math.random()*9,offer:0,
    S:[this.seller({top:'#e9d8c4',bottom:'#1e1e24',kind:'tee'}),this.seller({top:'#2a3340',bottom:'#5a5f6a',kind:'jersey'})]};this.list.push(c)}
  try{HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.act())}catch(e){}
  return this.built=true},
 near(){if(car.driving||(typeof MODE!=='undefined'&&MODE)||CRIME.state||where!=='island')return null;const p=player.position;
  for(const c of this.list){const lx=(p.x-c.x)*c.ux+(p.z-c.z)*c.uz,lz=(p.x-c.x)*c.fx+(p.z-c.z)*c.fz;if(Math.abs(lx)<3.6&&lz>-.5&&lz<4)return c}return null},
 hint(){const c=this.near();if(!c)return '';return (APP||usedTouch?'Tap the yellow button to ':'Press E to ')+'buy a Boracay T-shirt (₱'+this.PRICE+')'},
 act(){return this.near()?'BUY':''},
 use(){const c=this.near();if(!c)return false;if(CRIME.cash<this.PRICE){toast('Seller: "T-shirt ₱'+this.PRICE+' each, sir." You can\'t afford it.',2.4);return true}
  addCash(-this.PRICE);disguise();const t=this.TEES[this.tee++%this.TEES.length],L=Object.assign({},PL3D.look||PL_LOOKS[0],{shirt:t.shirt,print:t.print,bare:0});if(typeof CLOTHES!=='undefined')CLOTHES.cur='tourist';
  PL3D.look=L;for(const k in PL3D.v){const v=PL3D.v[k];player.remove(v.g);v.rig.mesh.geometry.dispose()}PL3D.v={};PL3D.cur=null;PL3D.ok=null;
  try{SFX.play&&SFX.play('cash')}catch(e){}toast('New souvenir T-shirt from Boracay: ₱'+this.PRICE+'. "Salamat, sir!"',2.8);return true},
 step(dt){const vis0=where==='island';if(!vis0){for(const c of this.list){c.g.visible=c.w.visible=false;for(const s of c.S)s.R.mesh.visible=false}return}
  if(!this.built&&!this.build())return;const p=player.position,drv=car.driving;
  for(const c of this.list){const d=Math.hypot((drv?car.x:p.x)-c.x,(drv?car.z:p.z)-c.z),vis=d<260;c.g.visible=c.w.visible=vis;
   /* solid: walkers stop at the counter line */const lx=(p.x-c.x)*c.ux+(p.z-c.z)*c.uz,lz=(p.x-c.x)*c.fx+(p.z-c.z)*c.fz;
   if(!drv&&Math.abs(lx)<3.15&&lz<.75&&lz>-.4){const o=.75-lz;p.x+=c.fx*o;p.z+=c.fz*o}
   if(c.offer>0)c.offer-=dt;if(!drv&&d<8&&!(c.offer>0)&&!CRIME.state){c.offer=60;toast('Seller: "Sir, T-shirt ₱'+this.PRICE+' each! Bags, hats, look lang!"',2.6)}
   c.T+=dt;const T=c.T;
   c.S.forEach((s,i)=>{const M=s.M;s.R.mesh.visible=vis&&d<140;if(!s.R.mesh.visible)return;const [a,o]=i?[-2.6,1.6]:[-.1,1.25];
    const wx=c.x+c.ux*a+c.fx*o,wz=c.z+c.uz*a+c.fz*o;M.g.position.set(wx,Math.max(heightAt(wx,wz),.05),wz);M.g.rotation.y=c.yaw+(i?.5:0);
    const b=M.body;b.rotation.set(0,0,0);for(const L of M.legs)L.rotation.set(0,0,0);for(const A of M.arms)A.rotation.set(0,0,0);
    /* sat on the stool */b.position.y=-.5;M.legs[0].rotation.x=M.legs[1].rotation.x=-1.45;
    if(i===0){/* head down over his phone */b.rotation.x=.3;M.arms[0].rotation.x=M.arms[1].rotation.x=-1.05;M.arms[0].rotation.z=-.3;M.arms[1].rotation.z=.3;M.arms[1].rotation.x+=Math.sin(T*2.3)*.06}
    else{/* watching the beach, elbow on knee */b.rotation.x=.15;M.arms[0].rotation.x=-.7;M.arms[1].rotation.x=-.4+Math.sin(T*.6)*.1}
    s.R.pose()})}}};
//@@ 1780 notes on FRONTS
/* ---------- FRONTS: two real shopfronts on the White Beach path at Station 2, after photos (real names, no brand ads,
   no Christmas decorations, no real people): Real Coffee (orange front, purple door frame, thatch awning on bamboo,
   "Real Coffee is upstairs" board, Home of the Calamansi Muffins) and the 10/10 MiniMart next door (white front, downlit
   canopy, unbranded drinks fridges, a bead-necklace rack). Each is placed on its building's wall that faces the path.
   Coffee and a calamansi muffin: ₱180, +30 health. Cold water: ₱40, +15 health and a full breath for swimming.
   MASSAGE: touts in white along the beach path offer an hour's massage (₱500): full health, Heat down by one if nobody
   is watching, an hour of the day gone. They come up to you by day; not at night, and not while police are after you. */
//@@ 1810 MASSAGE_MP3, FRONTS
/* "Sir, massage?": a massage tout's call, recorded on White Beach (0.95 s); each tout plays it at his own pitch */
const MASSAGE_MP3='@@b64:sounds/massage-seller.mp3@@';
var FRONTS={built:false,tries:0,list:[],touts:[],PTS:null,cool:0,
 tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t},
 plane(w,h,tex,x,y,z,g){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(x,y,z);g.add(m);return m},
 box(w,h,d,c,x,y,z,g,rx,ry,rz){const m=new THREE.Mesh(B(w,h,d),toon({color:c}));m.position.set(x,y,z);if(rx||ry||rz)m.rotation.set(rx||0,ry||0,rz||0);m.castShadow=true;g.add(m);return m},
 txt(g,s,x,y,font,fill,stroke,lw){g.font=font;g.textAlign='center';g.textBaseline='middle';if(stroke){g.lineWidth=lw||6;g.strokeStyle=stroke;g.strokeText(s,x,y)}g.fillStyle=fill;g.fillText(s,x,y)},
 path(){if(this.PTS)return this.PTS;const P=[];for(const r of ISL.D.roads){if(!(r.c==='footway'||r.c==='path'))continue;const p=r.p;if(!(p[0]<-300&&p[1]>-2650&&p[1]<-40))continue;
   for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=-p[i+1],bx=p[i+2],bz=-p[i+3],L=Math.hypot(bx-ax,bz-az);if(L<.5)continue;for(let s=0;s<L;s+=3)P.push([ax+(bx-ax)*s/L,az+(bz-az)*s/L,(bx-ax)/L,(bz-az)/L])}}
  return this.PTS=P},
 nearPath(x,z){let b=null,bd=1e9;for(const q of this.path()){const d=(q[0]-x)**2+(q[1]-z)**2;if(d<bd){bd=d;b=q}}return b},
 /* the wall of the building at (x,z) that faces the path: its middle, outward normal and length */
 wall(x,z){const pp=this.nearPath(x,z);if(!pp)return null;let best=null,bs=1e9;
  for(let cx=Math.floor((x-40)/32);cx<=Math.floor((x+40)/32);cx++)for(let cz=Math.floor((z-40)/32);cz<=Math.floor((z+40)/32);cz++){const L=ISL.grid.get(cx*100000+cz);if(!L)continue;
   for(const id of L){const b=ISL.bl[id];if(!b||!b.p||b.p.length<6)continue;const q=b.p,n=q.length/2;let mx=0,mz=0;for(let i=0;i<n;i++){mx+=q[2*i]/n;mz+=q[2*i+1]/n}
    for(let i=0;i<n;i++){const j=(i+1)%n,ax=q[2*i],az=q[2*i+1],ex=q[2*j]-ax,ez=q[2*j+1]-az,l=Math.hypot(ex,ez);if(l<3.5)continue;
     let nx=ez/l,nz=-ex/l;const cx2=ax+ex/2,cz2=az+ez/2;if((cx2-mx)*nx+(cz2-mz)*nz<0){nx=-nx;nz=-nz}
     const tp=(pp[0]-cx2)*nx+(pp[1]-cz2)*nz;if(tp<1)continue;const d=Math.hypot(cx2-x,cz2-z);if(d>28)continue;const sc=d+tp*.3;if(sc<bs){bs=sc;best={x:cx2,z:cz2,nx,nz,len:l}}}}}
  return best},
 coffee(g,W){const f=this,H=3.3;f.box(W,H,.12,'#f2a51c',0,H/2,0,g);
  for(const [w,h,x,y] of [[.14,2.5,-1.05,1.25],[.14,2.5,1.05,1.25],[2.24,.14,0,2.5]])f.box(w,h,.16,'#6a2c6e',x,y,.06,g);
  f.box(1.96,2.43,.05,'#3a2418',0,1.215,.04,g);f.box(1.7,1.05,.3,'#c9a15e',.35,.6,-.2,g);   /* the dark hallway and a woven counter inside */
  f.plane(W*.86,.62,f.tex(512,96,(c,w,h)=>{c.fillStyle='#f6b62c';c.fillRect(0,0,w,h);f.txt(c,'REAL COFFEE',w/2,h/2+4,'900 74px Georgia, serif','#8a1e22','#f8d35a',8)}),0,2.88,.08,g);
  f.box(W+1.4,.28,2.1,'#b89a62',0,3.42,1,g,-.12);f.box(W+1.5,.1,.12,'#8a6a3a',0,3.3,2.04,g);
  for(const sx of [-1,1]){f.box(.16,3.4,.16,'#d9c27a',sx*(W/2+.45),1.7,1.95,g);for(let k=0;k<4;k++)f.box(.18,.04,.18,'#a8924a',sx*(W/2+.45),.5+k*.8,1.95,g)}
  const up=f.tex(256,220,(c,w,h)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.strokeStyle='#cfc8b8';c.lineWidth=4;c.strokeRect(2,2,w-4,h-4);
   f.txt(c,'REAL COFFEE',w/2,40,'900 36px Impact, sans-serif','#c8262c');f.txt(c,'IS UPSTAIRS',w/2,82,'900 30px Impact, sans-serif','#c8262c');
   c.strokeStyle='#15131a';c.lineWidth=10;c.beginPath();c.moveTo(70,190);c.lineTo(100,190);c.lineTo(100,165);c.lineTo(130,165);c.lineTo(130,140);c.lineTo(160,140);c.stroke();
   c.beginPath();c.moveTo(110,180);c.lineTo(190,108);c.stroke();c.beginPath();c.moveTo(160,104);c.lineTo(196,102);c.lineTo(192,138);c.stroke()});
  f.plane(1.15,1,up,-(W/2+.45)+.62,1.9,2.05,g);
  const mu=f.tex(160,420,(c,w,h)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);f.txt(c,'WELCOME TO',w/2,24,'800 16px system-ui','#8a1e22');f.txt(c,'REAL COFFEE',w/2,52,'900 24px Impact, sans-serif','#c8262c');
   f.txt(c,'& TEA CAFE',w/2,80,'900 18px Impact, sans-serif','#c8262c');c.fillStyle='#f6d34a';c.beginPath();c.ellipse(w/2,150,46,34,0,0,7);c.fill();c.fillStyle='#4a9a2a';for(const [x,y] of [[50,200],[100,205],[78,232]]){c.beginPath();c.arc(x,y,17,0,7);c.fill()}
   f.txt(c,'Home of the',w/2,280,'italic 700 18px Georgia, serif','#8a1e22');f.txt(c,'CALAMANSI',w/2,310,'900 24px Impact, sans-serif','#c8262c');f.txt(c,'MUFFINS',w/2,338,'900 24px Impact, sans-serif','#c8262c');
   f.txt(c,'Est. 1996',w/2,400,'700 15px Georgia, serif','#15131a')});
  f.plane(.62,1.65,mu,W/2+.45-.42,1.45,2.05,g);
  if(!this.pcDone){this.pcDone=1;const pc=f.tex(64,320,(c,w,h)=>{c.fillStyle='#15131a';c.fillRect(0,0,w,h);'PIERCING'.split('').forEach((ch,i)=>f.txt(c,ch,w/2,26+i*37,'900 32px system-ui','#fffaf0'))});
  f.plane(.42,2.1,pc,-W/2-.6,1.9,.1,g)}
  f.box(1.6,.03,.6,'#7a3a2a',0,.02,.7,g);
  return {sx:0,sz:1.6}},
 mart(g,W){const f=this,H=3.4;f.box(W,H,.12,'#f2f0ea',0,H/2,0,g);f.box(W+.6,.32,1.3,'#f2f0ea',0,3.15,.65,g);
  const ins=f.tex(256,256,(c,w,h)=>{c.fillStyle='#d8dce0';c.fillRect(0,0,w,h);c.fillStyle='#2a2830';c.fillRect(0,190,w,66);
   for(let r=0;r<5;r++){c.fillStyle='#f4f4f0';c.fillRect(150,30+r*34,106,4);for(let k=0;k<8;k++){c.fillStyle=['#e8372c','#2f7fd1','#f6d34a','#3aa655','#f2832c','#6a2ca0'][(r*3+k)%6];c.fillRect(152+k*13,14+r*34,10,16)}}
   c.fillStyle='#f4f4f0';c.fillRect(10,120,110,70);c.fillStyle='#e8372c';c.fillRect(10,150,40,40);c.fillStyle='#8fc3e6';c.fillRect(60,20,60,90)});
  f.plane(2.3,2.6,ins,0,1.32,.08,g);
  f.plane(W*.82,.62,f.tex(512,96,(c,w,h)=>{c.fillStyle='#fbfbfa';c.fillRect(0,0,w,h);c.strokeStyle='#2a3a9a';c.lineWidth=4;c.strokeRect(3,3,w-6,h-6);
   f.txt(c,'10/10',118,52,'900 64px system-ui','#2a3a9a','#fff',6);
   c.fillStyle='#e8372c';c.fillRect(214,26,62,58);c.strokeStyle='#e8372c';c.lineWidth=7;c.beginPath();c.arc(245,28,18,Math.PI,0);c.stroke();f.txt(c,'M',245,58,'900 44px system-ui','#fff');
   f.txt(c,'iniMart',382,54,'900 58px system-ui','#f2643a','#fff',6)}),0,3.15,1.31,g);
  for(const x of [-1.3,0,1.3]){const l=new THREE.Mesh(new THREE.CircleGeometry(.1,10),new THREE.MeshBasicMaterial({color:'#fffbe6'}));l.rotation.x=Math.PI/2;l.position.set(x,2.985,.9);g.add(l)}
  const fr=(x,c,glass)=>{f.box(.82,1.95,.72,c,x,.975,.75,g);f.plane(.62,1.5,f.tex(64,160,(cc,w,h)=>{cc.fillStyle=glass;cc.fillRect(0,0,w,h);for(let r=0;r<5;r++)for(let k=0;k<4;k++){cc.fillStyle=r%2?'#e8f4fb':'#d7372c';cc.fillRect(6+k*14,8+r*30,9,22)}}),x,1.1,1.115,g)};
  fr(-W/2+.55,'#c8262c','#3a1a1a');fr(W/2-.55,'#9aa3ad','#bcd6e6');
  f.box(.06,1.8,.06,'#b8b8c0',-W/2-.4,.9,1.2,g);f.box(.7,.06,.06,'#b8b8c0',-W/2-.4,1.78,1.2,g);
  for(let k=0;k<9;k++)f.box(.03,.9,.03,['#e8372c','#f2832c','#6a2ca0','#3aa655','#2f7fd1','#f6d34a'][k%6],-W/2-.7+k*.075,1.32,1.2,g);
  f.box(W,.18,.9,'#3a3a40',0,.09,.45,g);
  return {sx:0,sz:1.6}},
 /* the map has no building between Shenna's Resort and Summer Place, where both shops are listed: build a two-storey block there,
   3 m back from the beach path and facing it, the MiniMart on the left and Real Coffee (its cafe upstairs) on the right, and
   make it solid (ISL.bl and ISL.grid, like the map's own buildings) */
 add(){const a=ISL.D.pois.find(p=>/^Real Coffee$/.test(p.n)),b=ISL.D.pois.find(p=>/^10 10 minimart$/i.test(p.n));if(!a||!b)return;
  const mx=(a.x+b.x)/2,mz=-(a.y+b.y)/2,pp=this.nearPath(mx,mz);if(!pp)return;const tx=pp[2],tz=pp[3];let nx=-tz,nz=tx;if((pp[0]-mx)*nx+(pp[1]-mz)*nz<0){nx=-nx;nz=-nz}
  const W=4.4,gap=1.6,HW=W+gap/2,D=8,fx=pp[0]-nx*3,fz=pp[1]-nz*3,rx=nz,rz=-nx;
  const ok=(sx,sd)=>{for(let u=-1;u<=1;u+=.25)for(let v=0;v<=1;v+=.25)if(pushOutB(fx+rx*u*sx-nx*v*sd,fz+rz*u*sx-nz*v*sd,.2))return false;return true};
  let sx=HW+.6;if(!ok(sx,D)){sx=HW;if(!ok(sx,D-2))console.warn('fronts: tight fit')}
  const root=new THREE.Group(),y0=Math.max(0,heightAt(fx+nx*1.5,fz+nz*1.5));root.position.set(fx,y0,fz);root.rotation.y=Math.atan2(nx,nz);scene.add(root);
  /* the block: ground floor shops, upstairs the cafe with a balcony, a tin roof */
  this.box(2*HW+1,6.6,D,'#e8dcc4',0,3.3,-D/2-.05,root);this.box(HW+.5,3.2,D,'#f2f0ea',-(HW+.5)/2,1.6,-D/2-.02,root);
  this.box(2*HW+1.4,.2,D+.6,'#8a4a2a',0,6.7,-D/2+.2,root,.08);
  this.box(2*HW+1,.12,1.4,'#8a6a3a',0,3.55,.6,root);for(let k=0;k<13;k++)this.box(.05,.9,.05,'#6a4a2a',-HW-.4+k*(2*HW+.8)/12,4.05,1.25,root);this.box(2*HW+1,.06,.06,'#6a4a2a',0,4.5,1.25,root);
  for(const x of [-HW+1.2,-1.4,1.4,HW-1.2]){this.box(1.3,1.5,.06,'#3a2a24',x,4.9,.04,root);this.box(1.42,.1,.1,'#f6b62c',x,5.7,.06,root)}
  this.plane(3.2,.5,this.tex(384,60,(c,w,h)=>{c.fillStyle='#8a1e22';c.fillRect(0,0,w,h);this.txt(c,'Breakfast with a View · upstairs',w/2,h/2,'italic 700 24px Georgia, serif','#f8d35a')}),W/2+gap/2,6.05,.06,root);
  for(const [kind,o] of [['mart',-(W/2+gap/2)],['coffee',W/2+gap/2]]){const g=new THREE.Group();g.position.set(o,0,0);root.add(g);this[kind](g,W);
   const cx=fx+rx*o,cz=fz+rz*o;this.list.push({k:kind,g,x:cx+nx*1.6,z:cz+nz*1.6,nx,nz,n:kind==='coffee'?'Real Coffee':'10/10 MiniMart'})}
  const P=[];for(const [u,v] of [[-1,0],[1,0],[1,1],[-1,1]])P.push(fx+rx*u*(HW+.5)-nx*v*D,fz+rz*u*(HW+.5)-nz*v*D);
  const xs=P.filter((_,i)=>i%2===0),zs=P.filter((_,i)=>i%2===1),bl={p:P,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),top:6.8,h:6.8,fronts:1};
  const id=ISL.bl.length;ISL.bl.push(bl);for(let i=Math.floor(bl.x0/32);i<=Math.floor(bl.x1/32);i++)for(let j=Math.floor(bl.z0/32);j<=Math.floor(bl.z1/32);j++){const k=i*100000+j;(ISL.grid.get(k)||ISL.grid.set(k,[]).get(k)).push(id)}
  this.block={fx,fz,nx,nz}},
 tout(home){const P=personModel({skin:['#a86b45','#9c6440','#b07548','#8e5a38'][this.touts.length%4],top:'#f6f6f2',topKind:'tee',bottom:'#f2f2ee',bottomKind:'pants',hair:'#15110f',hat:null});
  const fly=this.box(.3,.42,.02,'#fffaf0',0,-.55,.14,P.arms[1]);fly.material=new THREE.MeshBasicMaterial({map:this.tex(96,128,(c,w,h)=>{c.fillStyle='#f4f8ff';c.fillRect(0,0,w,h);
   c.fillStyle='#2a4aa8';c.fillRect(0,0,w,18);this.txt(c,'MASSAGE',w/2,10,'900 12px system-ui','#fff');for(let r=0;r<4;r++)for(let k=0;k<3;k++){c.fillStyle=['#7a9a5a','#c89a6a','#5a7aa8','#a8705a'][(r+k)%4];c.fillRect(6+k*30,24+r*25,26,21)}})});
  scene.add(P.g);this.touts.push({P,home,s:0,dir:Math.random()<.5?1:-1,x:home[0],z:home[1],ph:Math.random()*6,st:'walk',told:-99,sp:.9+Math.random()*.3,
   rate:[1,.92,1.07,.96,1.03,.89][this.touts.length%6],call:3+Math.random()*12,said:0})},
 build(){if(this.built)return true;if(++this.tries>90||!ISL.ready||!ISL.D||!ISL.grid)return false;
  if(typeof NPPL==='undefined'||!NPPL.path){if(this.tries<60)return false}   /* wait up to a minute for the beach path */
  try{this.add()}catch(e){console.warn('fronts',e)}
  if(typeof NPPL!=='undefined'&&NPPL.path)   /* they are everywhere on White Beach: spread evenly along the beach path the crowd walks (Station 1 to 3), one by Real Coffee */
  {const N=LOWQ?10:16,L=NPPL.plen,home=s=>{const [x,z,tx,tz]=NPPL.at(s),l=Math.hypot(tx,tz)||1;return [x,z,tx/l,tz/l]};
   const near=this.list[0]?this.nearPath(this.list[0].x,this.list[0].z):null;if(near)this.tout(near);
   for(let k=0;k<N;k++){const h=home(L*(k+.5)/N);if(near&&Math.hypot(h[0]-near[0],h[1]-near[1])<60)continue;this.tout(h)}}
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.act());
  return this.built=true},
 can(){return !car.driving&&!MODE&&!CRIME.state&&where==='island'},
 nearShop(){if(!this.can())return null;const p=player.position;for(const o of this.list)if(Math.hypot(o.x-p.x,o.z-p.z)<2.6)return o;return null},
 nearTout(){if(!this.can()||(typeof NIGHT!=='undefined'&&NIGHT.on)||CRIME.heat>0&&CRIME.seen)return null;const p=player.position;for(const T of this.touts)if(Math.hypot(T.x-p.x,T.z-p.z)<3)return T;return null},
 tap(){return (APP||usedTouch?'Tap ':'Press E: ')},
 hint(){const o=this.nearShop();if(o)return o.k==='coffee'?'Real Coffee: '+this.tap()+'COFFEE for coffee and a calamansi muffin (₱180, +30 health)':'10/10 MiniMart: '+this.tap()+'BUY for cold water (₱40, +15 health, full breath)';
  const T=this.nearTout();if(T)return '"Sir, massage?" '+this.tap()+'MASSAGE: one hour ₱500, full health';return ''},
 act(){const o=this.nearShop();if(o)return o.k==='coffee'?'COFFEE':'BUY';return this.nearTout()?'MASSAGE':''},
 pay(n){if(CRIME.cash<n){toast('Not enough cash: ₱'+n+' needed',1.8);return false}addCash(-n);try{SFX.play&&SFX.play('cash')}catch(e){}return true},
 use(){const o=this.nearShop();if(o){if(o.k==='coffee'){if(this.pay(180)){FIGHT.hp=Math.min(100,FIGHT.hp+30);toast('Real Coffee: a hot coffee and a calamansi muffin. "Salamat po!" +30 health',2.8)}}
   else if(this.pay(40)){FIGHT.hp=Math.min(100,FIGHT.hp+15);if(typeof S3!=='undefined')S3.sta=1;toast('10/10 MiniMart: ice-cold water. +15 health, full breath',2.4)}return true}
  const T=this.nearTout();if(!T)return false;if(!this.pay(500))return true;
  const fr=document.getElementById('frame'),c=document.createElement('div');c.style.cssText='position:absolute;inset:0;z-index:60;background:#0b0a12;display:flex;align-items:center;justify-content:center;color:#ffd34d;font:900 clamp(20px,4.5vw,38px) system-ui;text-shadow:2px 3px 0 #000;opacity:0;transition:opacity .5s;pointer-events:none';
  c.textContent='One hour later…';fr.appendChild(c);requestAnimationFrame(()=>c.style.opacity=1);
  setTimeout(()=>{FIGHT.hp=100;let m='Massage done: you feel brand new. Full health';if(CRIME.heat>0&&!CRIME.seen){setHeat(CRIME.heat-1);m+=' · off the street for an hour, Heat down'}
   if(typeof TOD!=='undefined'&&TOD.ph<3)TOD.t+=TOD.LEN[TOD.ph]*.2;toast(m,3);c.style.opacity=0;setTimeout(()=>c.remove(),600)},1500);T.told=t+120;T.st='walk';return true},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1;this.build()}return}
  const p=player.position,day=!(typeof NIGHT!=='undefined'&&NIGHT.on),foot=this.can();
  if(!this.pre&&typeof SFX!=='undefined'&&SFX.ready&&SFX.ctx){this.pre=1;try{SFX.P.clip('massage',MASSAGE_MP3,1e6,1e6)}catch(e){}}
  for(const T of this.touts){const far=Math.hypot(T.x-p.x,T.z-p.z);T.P.g.visible=day&&far<220&&where==='island';if(!T.P.g.visible)continue;
   const want=foot&&far<10&&t>T.told&&!(CRIME.heat>0)&&!SEA.sw;let tx,tz,sp=0;
   if(want){if(T.st!=='pitch'){T.st='pitch';T.told=t;T.said=0;toast('Massage tout: "Sir, massage?"',2.4)}tx=p.x;tz=p.z;sp=far>2.2?1.6:0;
    if((T.said-=dt)<=0){T.said=4+Math.random()*2;try{SFX.P.clip('massage',MASSAGE_MP3,T.x,T.z,T.rate,1.4)}catch(e){}}}
   else if((T.call-=dt)<=0){T.call=10+Math.random()*12;if(far<55)try{SFX.P.clip('massage',MASSAGE_MP3,T.x,T.z,T.rate,1.2)}catch(e){}}
   if(!want){if(T.st==='pitch'){T.st='walk';T.told=t+60}T.s+=T.dir*T.sp*dt;if(Math.abs(T.s)>26){T.dir=-T.dir;T.s=Math.sign(T.s)*26}const h=T.home;tx=h[0]+h[2]*T.s;tz=h[1]+h[3]*T.s;sp=T.sp}
   const dx=tx-T.x,dz=tz-T.z,d=Math.hypot(dx,dz);if(d>.05){const m=Math.min(d,(sp||T.sp)*dt*(T.st==='pitch'?1:3));if(T.st!=='pitch'||sp){T.x+=dx/d*m;T.z+=dz/d*m}}
   if(T.st==='pitch')T.P.g.rotation.y=Math.atan2(p.x-T.x,p.z-T.z);else if(d>.05)T.P.g.rotation.y=Math.atan2(dx,dz);
   const moving=T.st==='walk'||sp>0;T.ph+=dt*(moving?8:0);const sw=moving?Math.sin(T.ph)*.5:0;T.P.legs[0].rotation.x=sw;T.P.legs[1].rotation.x=-sw;T.P.arms[0].rotation.x=-sw*.6;
   T.P.arms[1].rotation.x=T.st==='pitch'?-1.35:-.5;T.P.g.position.set(T.x,Math.max(0,heightAt(T.x,T.z)),T.z)}}};
//@@ 1840 RCX
/* Station 2 beach front, after photos: Red Coconut (homemade ice cream under a red-and-white awning, a carved balcony with
   crossed sticks, a tribal frieze, tall tiki statues at the hotel door and its carved sign), Exit Brew's coffee stall with its
   chalkboard, and the open bamboo beach bar with wooden benches next door */
var RCX={built:false,err:0,shops:[],
 front(qx,qz,far=60,P=FRONTS.nearPath(qx,qz)){if(!P)return null;const [px,pz,tx,tz]=P;let lx=tz,lz=-tx;if(Math.hypot(qx-(px+lx),qz-(pz+lz))>Math.hypot(qx-(px-lx),qz-(pz-lz))){lx=-lx;lz=-lz}
  let hit=null;for(let d=0;d<far;d+=.5)if(blocked(px+lx*d,pz+lz*d)){hit=d;break}if(hit==null)return null;
  const bx=px+lx*(hit+.5),bz=pz+lz*(hit+.5);let a=0,b=0;while(a<30&&blocked(bx+tx*a,bz+tz*a))a+=.5;while(b<30&&blocked(bx-tx*b,bz-tz*b))b+=.5;
  return {x:px+lx*hit+tx*(a-b)/2,z:pz+lz*hit+tz*(a-b)/2,nx:-lx,nz:-lz,len:a+b,px,pz,tx,tz,hit}},
 grp(x,z,nx,nz){const g=new THREE.Group();g.position.set(x+nx*.12,Math.max(0,heightAt(x+nx*2,z+nz*2)),z+nz*.12);g.rotation.y=Math.atan2(nx,nz);scene.add(g);return g},
 tiki(g,x,z,h,col,big){const F=FRONTS,t=F.tex(128,256,(c,w,hh)=>{c.fillStyle=col;c.fillRect(0,0,w,hh);c.strokeStyle='rgba(60,30,15,.6)';c.lineWidth=3;for(let i=0;i<9;i++){c.beginPath();c.moveTo(0,i*30);c.lineTo(w,i*30+8);c.stroke()}
   c.fillStyle='#3a2414';c.fillRect(20,60,36,12);c.fillRect(72,60,36,12);c.fillStyle='#e8c040';c.fillRect(26,62,24,8);c.fillRect(78,62,24,8);c.fillStyle='#5a3418';c.fillRect(54,72,20,70);
   c.fillStyle='#4a2a14';c.beginPath();c.ellipse(64,170,34,big?16:22,0,0,7);c.fill();if(!big){c.fillStyle='#f0e6d0';c.fillRect(40,164,48,8)}});
  const m=new THREE.Mesh(B(h*.32,h,h*.3),[toon({color:col}),toon({color:col}),toon({color:col}),toon({color:col}),new THREE.MeshLambertMaterial({map:t}),toon({color:col})]);m.position.set(x,h/2,z);g.add(m);
  if(big){F.box(h*.34,h*.1,h*.32,'#f2ede0',x,h*1.02,z,g)}return m},
 bush(g,x,z,r){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(r,0),toon({color:'#3d6a38'}));b.scale.y=.6;b.position.set(x,r*.5,z);g.add(b)},
 posts(g,x0,x1,z){const F=FRONTS;for(let x=x0;x<=x1+.01;x+=(x1-x0)/3){F.box(.1,1,.1,'#1d1d1f',x,.5,z,g);F.box(.3,.1,.3,'#3a3a3a',x,.05,z,g)}F.box(x1-x0,.04,.04,'#c9b48a',(x0+x1)/2,.8,z,g)},
 build(){if(this.built)return true;if(typeof FRONTS==='undefined'||!FRONTS.built||typeof NPPL==='undefined'||!NPPL.path)return false;const F=FRONTS,pois=ISL.D.pois;
  /* Red Coconut */
  const rq=pois.find(p=>p.n==='Red Coconut Restaurant')||pois.find(p=>p.n==='Red Coconut');const rw=rq&&this.front(rq.x,-rq.y);
  if(rw){this.rw=rw;const W=Math.max(12,Math.min(17,rw.len*.95)),g=this.grp(rw.x,rw.z,rw.nx,rw.nz),BR='#5a3a24',CR='#efe6d2';
   F.box(W,3.2,.12,'#2a221c',0,1.6,0,g);F.box(5,2.7,.1,'#1a1714',-.4,1.35,.1,g);for(const x of [-W/2,-W/2+4.4,-2.9,2.1,W/2])F.box(.16,3.2,.2,BR,x,1.6,.12,g);
   const glass=new THREE.MeshLambertMaterial({color:'#6f8a94',transparent:true,opacity:.6});F.box(4.2,2.6,.06,'#6f8a94',-W/2+2.2,1.35,.14,g,glass);
   F.plane(1.6,1.6,F.tex(200,200,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(100,100,90,0,7);c.stroke();FRONTS.txt(c,'HOMEMADE',100,48,'900 24px Georgia','#fff');
    FRONTS.txt(c,'Red Coconut',100,100,'italic 700 28px Georgia','#fff');FRONTS.txt(c,'ICE CREAM',100,150,'900 26px Georgia','#fff')}),-W/2+2.6,1.9,.2,g);
   for(let r=0;r<4;r++)for(let k=0;k<5;k++)F.box(.12,.1,.12,['#f4d6e0','#f7f0c8','#d8f0e8','#e8d0b0'][r],-W/2+1.4+k*.35,.35+r*.25,.25,g);
   const aw=new THREE.Mesh(B(4.6,.06,1.3),new THREE.MeshLambertMaterial({map:F.tex(256,32,(c,w,h)=>{for(let i=0;i<16;i++){c.fillStyle=i%2?'#fff':'#d4202a';c.fillRect(i*16,0,16,h)}})}));aw.position.set(-W/2+2.3,3,.75);aw.rotation.x=.35;g.add(aw);
   F.box(1.2,.9,.6,'#c8a46a',-1.6,.45,.6,g);F.box(.5,3.2,.5,'#8a6a4a',.2,1.6,-1.5,g);
   F.plane(W,.6,F.tex(512,40,(c,w,h)=>{c.fillStyle=CR;c.fillRect(0,0,w,h);c.fillStyle='#4a2c1a';for(let i=0;i<26;i++){const x=i*20;c.beginPath();c.ellipse(x+8,20,7,11,i%2?.7:-.7,0,7);c.fill();c.fillRect(x+14,17,8,4)}}),0,3.5,.3,g);
   F.box(W,.12,1.6,BR,0,3.85,.8,g);for(let k=0;k<=4;k++){const x=-W/2+.3+k*(W-.6)/4;const p=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,1.3,8),toon({color:'#6a4028'}));p.position.set(x,4.55,1.4);g.add(p)}
   F.box(W,.12,.12,'#6a4a30',0,5.1,1.4,g);for(let k=0;k<Math.floor(W/1.1);k++){const x=-W/2+.8+k*1.1;for(const s of [-1,1]){const st=F.box(.06,1.25,.06,'#8a5a38',x,4.5,1.4,g);st.rotation.z=s*.62}}
   F.box(W,2.6,.1,'#3a2a20',0,5.1,-.8,g);const rf=F.box(W+.4,.08,4,'#4a5258',0,6.6,.2,g);rf.rotation.x=-.12;for(const x of [-W/2+.3,W/2-.3])F.box(.1,2.6,.1,'#2a2a2a',x,5.3,1.9,g);
   const ring=F.tex(200,200,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#f4f2ec';c.beginPath();c.arc(100,100,98,0,7);c.fill();c.fillStyle='#c01e2a';c.beginPath();c.arc(100,100,76,0,7);c.fill();
    FRONTS.txt(c,'HOMEMADE',100,52,'800 18px Georgia','#fff');FRONTS.txt(c,'Red',100,90,'italic 700 34px Georgia','#fff');FRONTS.txt(c,'Coconut',100,124,'italic 700 34px Georgia','#fff');FRONTS.txt(c,'ICE CREAM',100,160,'800 16px Georgia','#fff')});
   for(const s of [1,-1]){const m=F.plane(1.3,1.3,ring,-W/2-.1,4.3,.9+s*.02,g);m.rotation.y=s>0?Math.PI/2:-Math.PI/2}
   /* the hotel door on the right: carved sign, tiki statues, plants, buffet board */
   const ex=W/2-2.8;F.box(2.4,2.7,.08,'#20180f',ex,1.35,.15,g);F.plane(3.6,.9,F.tex(400,100,(c,w,h)=>{c.fillStyle='#6a4a32';c.fillRect(0,0,w,h);c.strokeStyle='#3a2414';c.lineWidth=6;c.strokeRect(4,4,w-8,h-8);
     FRONTS.txt(c,'Red Coconut',w/2,40,'italic 900 44px Georgia','#e86070','#5a1010',4);FRONTS.txt(c,'BEACH HOTEL BORACAY',w/2,80,'800 18px system-ui','#f2c8c8')}),ex,3.05,.3,g);
   this.tiki(g,ex-1.9,1.1,2.9,'#a86a3e',true);this.tiki(g,ex+1.8,1.1,2.6,'#9a6236',false);this.tiki(g,ex-2.9,1.3,1.1,'#7a5a40',false);this.tiki(g,ex+2.6,1.4,.9,'#8a6a48',false);
   this.tiki(g,-W/2+.3,1.3,1.8,'#8a4a2a',false);this.bush(g,ex-1.9,1.6,1.1);this.bush(g,ex+1.8,1.6,.8);
   const tr=new THREE.Mesh(new THREE.CylinderGeometry(.3,.4,6,8),toon({color:'#5a4a3a'}));tr.position.set(ex-1,3,-.3);g.add(tr);for(const [x,y,z,r] of [[-1,6.4,.5,2.4],[-2.5,5.8,1.2,1.8],[.6,6,1,1.9],[-1.2,7.4,-.4,1.8]]){const l=new THREE.Mesh(new THREE.IcosahedronGeometry(r,0),toon({color:'#4f8a3a'}));l.position.set(ex+x,y,z);g.add(l)}
   const ab=F.tex(128,180,(c,w,h)=>{c.fillStyle='#4a3020';c.fillRect(0,0,w,h);c.fillStyle='#222';c.fillRect(8,8,w-16,h-16);FRONTS.txt(c,'Buffet',64,46,'italic 26px "Comic Sans MS", cursive','#eee');FRONTS.txt(c,'Breakfast',64,82,'italic 24px "Comic Sans MS", cursive','#eee');
    FRONTS.txt(c,'for Only',64,116,'italic 20px "Comic Sans MS", cursive','#eee');FRONTS.txt(c,'544.00',64,150,'italic 26px "Comic Sans MS", cursive','#eee')});
   const fb=F.plane(.7,1,ab,ex+3.6,.62,2.2,g);fb.rotation.x=-.2;this.posts(g,-W/2+.4,ex-3.2,2.6);
   const lx=-W/2+2.3;this.shops.push({k:'ice',x:rw.x+rw.nx*2.5+rw.nz*lx,z:rw.z+rw.nz*2.5-rw.nx*lx,name:'Red Coconut'})}
  /* Exit Brew and the bamboo bar beside it */
  const eq=pois.find(p=>p.n==='Exit Bar');const ew=eq&&this.front(eq.x,-eq.y);
  if(ew){this.ew=ew;const g=this.grp(ew.x,ew.z,ew.nx,ew.nz);F.box(3.6,2.8,.1,'#7a6a5a',0,1.4,-.4,g);F.box(.8,3,.8,'#9a8a76',-2.4,1.5,.3,g);
   F.box(3,1.05,.7,'#1d1c1e',0,.52,.6,g);F.box(.6,.7,.5,'#26252a',-.6,1.4,.4,g);F.box(.4,.5,.4,'#d8d8d8',.5,1.3,.45,g);F.box(.18,.22,.18,'#9ad47a',-.6,1.85,.4,g);
   const aw=new THREE.Mesh(B(3.8,.05,1.6),toon({color:'#f2efe4'}));aw.position.set(0,2.65,1);aw.rotation.x=.28;g.add(aw);for(let i=0;i<12;i++){const sc=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.05,10,1,false,0,Math.PI),toon({color:'#f2efe4'}));sc.rotation.set(Math.PI/2,0,Math.PI/2);sc.position.set(-1.75+i*.32,2.42,1.78);g.add(sc)}
   const cb=F.tex(180,260,(c,w,h)=>{c.fillStyle='#141414';c.fillRect(0,0,w,h);c.strokeStyle='#eee';c.lineWidth=3;c.strokeRect(36,14,108,64);FRONTS.txt(c,'Boracay',90,26,'italic 16px Georgia','#eee');
    c.beginPath();c.moveTo(40,46);c.lineTo(140,46);c.lineTo(152,46);c.stroke();c.fillStyle='#eee';c.beginPath();c.arc(56,46,11,0,7);c.fill();FRONTS.txt(c,'EXIT',104,46,'900 26px system-ui','#eee');FRONTS.txt(c,'Brew',90,66,'italic 16px Georgia','#eee');
    ['ESPRESSO BAR','MATCHA','FRESH JUICES','PASTRIES'].forEach((t2,i)=>{FRONTS.txt(c,t2,100,100+i*28,'800 17px "Arial Narrow", system-ui','#eee');c.fillStyle='#eee';c.fillRect(30,108+i*28,124,1.5)});
    FRONTS.txt(c,'OPEN DAILY',90,218,'800 11px system-ui','#eee');FRONTS.txt(c,'6AM-5PM',90,240,'900 20px system-ui','#eee')});
   const sx=1.2,sz=3.6;for(const s of [1,-1]){const m=F.plane(1,1.45,cb,sx,1.35,sz+s*.03,g);if(s<0)m.rotation.y=Math.PI}F.box(.08,2.1,.08,'#151515',sx-.55,1.05,sz,g);F.box(.08,2.1,.08,'#151515',sx+.55,1.05,sz,g);F.box(.5,.08,.4,'#151515',sx-.55,.04,sz,g);F.box(.5,.08,.4,'#151515',sx+.55,.04,sz,g);
   F.box(.14,1.1,.14,'#2a2420',-1.9,.55,3.2,g);
   this.shops.push({k:'coffee',x:ew.x+ew.nx*2.6,z:ew.z+ew.nz*2.6,name:'Exit Brew'});
   /* the bamboo bar: a corrugated roof on bamboo posts, a bar with a tiled strip, benches on concrete legs, a carved post */
   const sd=this.rw&&((this.rw.x-ew.x)*ew.tx+(this.rw.z-ew.z)*ew.tz)<0?-1:1,bx=ew.x+ew.tx*7.5*sd,bz=ew.z+ew.tz*7.5*sd,bf=this.front(bx-ew.nx*2,bz-ew.nz*2)||{x:bx,z:bz,nx:ew.nx,nz:ew.nz};const h=this.grp(bf.x,bf.z,ew.nx,ew.nz),BB='#a88a58';
   for(const [x,z] of [[-3.4,.2],[3.4,.2],[-3.4,3.8],[-.2,3.8],[.05,3.8],[3.4,3.8]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.11,.12,3,8),toon({color:BB}));p.position.set(x,1.5,z);g===h;h.add(p)}
   for(const s of [-1,1]){const r=new THREE.Mesh(B(7.6,.06,2.6),toon({color:'#4a3c32'}));r.position.set(0,3.25-(s>0?0:.4),2+s*.9);r.rotation.x=s*.32;h.add(r)}
   const rr=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,7.8,8),toon({color:'#7a6648'}));rr.rotation.z=Math.PI/2;rr.position.set(0,3.6,2);h.add(rr);
   F.box(6,.12,.7,'#6a4a2e',0,1.1,.6,h);F.box(6,1.05,.1,BB,0,.55,.95,h);F.plane(6,.14,F.tex(256,12,(c,w,hh)=>{for(let i=0;i<32;i++){c.fillStyle=i%2?'#1a1a1a':'#f2f2f2';c.fillRect(i*8,0,8,hh)}}),0,1.25,.25,h);
   for(const [x,z,r] of [[-1.6,2.6,0],[1.6,2.6,0],[2.6,4.6,Math.PI/2]]){const b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=r;h.add(b);F.box(2.2,.08,.45,'#7a3e1e',0,.5,0,b);F.box(2.2,.5,.06,'#7a3e1e',0,.85,-.24,b);F.box(.3,.46,.4,'#b8b4aa',-.8,.23,0,b);F.box(.3,.46,.4,'#b8b4aa',.8,.23,0,b)}
   const tb=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.06,14),toon({color:'#4a3022'}));tb.position.set(-2.8,.75,5.2);h.add(tb);F.box(.12,.75,.12,'#3a2818',-2.8,.37,5.2,h);
   const cp=new THREE.Mesh(new THREE.CylinderGeometry(.18,.24,3.2,7),toon({color:'#8a4e2a'}));cp.position.set(-4.2,1.6,5.4);h.add(cp);this.bw=bf}
  try{this.nightBuild()}catch(e){console.warn('rcx night',e);this.nb=1}if(this.shops.length){HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.act())}
  return this.built=true},
 near(){if(car.driving||MODE||CRIME.state||where!=='island'||SEA.sw)return null;const p=player.position;for(const s of this.shops)if(Math.hypot(s.x-p.x,s.z-p.z)<3.2)return s;return null},
 open(s){if(s.k==='coffee'){const h=typeof TOD!=='undefined'?TOD.hour&&TOD.hour():null;return !(typeof NIGHT!=='undefined'&&NIGHT.on)}return true},
 hint(){const s=this.near();if(!s)return '';const tp=(APP||usedTouch?'Tap ':'Press E: ');if(!this.open(s))return 'Exit Brew: open daily 6am to 5pm';
  return s.k==='ice'?'Red Coconut: '+tp+'ICE CREAM for homemade ice cream (₱120, +10 health)':'Exit Brew: '+tp+'COFFEE for an espresso and a pastry (₱150, +20 health)'},
 act(){const s=this.near();return s&&this.open(s)?(s.k==='ice'?'ICE CREAM':'COFFEE'):''},
 use(){const s=this.near();if(!s||!this.open(s))return false;const pr=s.k==='ice'?120:150;if(CRIME.cash<pr){toast('Not enough cash: ₱'+pr+' needed',1.8);return true}addCash(-pr);try{SFX.play&&SFX.play('cash')}catch(e){}
  FIGHT.hp=Math.min(100,FIGHT.hp+(s.k==='ice'?10:20));toast(s.k==='ice'?'Red Coconut: a scoop of homemade coconut ice cream. +10 health':'Exit Brew: a flat white and a pastry. +20 health',2.6);return true},
 /* ---- night: Exit Bar is the island's busiest club, Red Coconut has a live band ---- */
 L2W(w,lx,lz){return [w.x+w.nz*lx+w.nx*lz,w.z-w.nx*lx+w.nz*lz]},
 nightBuild(){const F=FRONTS,bw=this.bw,rw=this.rw;this.nb=1;this.glows=[];
  if(bw){const g=new THREE.Group();g.position.set(bw.x,Math.max(0,heightAt(bw.x+bw.nx*2,bw.z+bw.nz*2)),bw.z);g.rotation.y=Math.atan2(bw.nx,bw.nz);scene.add(g);this.exitG=g;
   const sg=F.tex(256,64,(c,w,h)=>{c.fillStyle='#0b0b10';c.fillRect(0,0,w,h);c.shadowColor='#ff3fa4';c.shadowBlur=14;FRONTS.txt(c,'EXIT BAR',w/2,h/2+2,'900 40px system-ui','#ff6ac0')});
   const s=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.8),new THREE.MeshBasicMaterial({map:sg}));s.position.set(0,4.2,3.6);g.add(s);this.exitSign=s;
   const day=F.tex(256,64,(c,w,h)=>{c.fillStyle='#5a3a22';c.fillRect(0,0,w,h);FRONTS.txt(c,'EXIT BAR',w/2,h/2+2,'900 38px Georgia','#f2e2c2')});this.exitDay=day;this.exitNight=sg;
   const COLS=['#ff3fa4','#3ff2ff','#b44bff','#7dff5a','#ffd23f'];for(let i=0;i<22;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.09,6,5),new THREE.MeshBasicMaterial({color:COLS[i%5]}));m.position.set(-3.6+i*.34,2.85-Math.sin(i/21*Math.PI)*.25,3.9);g.add(m);this.glows.push({m,c:new THREE.Color(COLS[i%5]),ph:i*.7})}
   for(let k=0;k<3;k++){const m=new THREE.Mesh(new THREE.ConeGeometry(.9,7,12,1,true),new THREE.MeshBasicMaterial({color:COLS[k],transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
    m.geometry.translate(0,-3.5,0);m.position.set(-2.4+k*2.4,3.2,3.6);g.add(m);this.glows.push({m,beam:1,ph:k*2})}
   this.club=new THREE.PointLight('#ff4fb0',0,22,2);this.club.position.set(0,2.6,6);g.add(this.club)}
  if(rw){const g=new THREE.Group();g.position.set(rw.x,Math.max(0,heightAt(rw.x+rw.nx*2,rw.z+rw.nz*2)),rw.z);g.rotation.y=Math.atan2(rw.nx,rw.nz);scene.add(g);this.bandG=g;
   F.box(6,.3,2.6,'#3a2a1e',0,.15,4,g);const band=this.band=[];const mk=(lx,lz,top,kind)=>{const P=personModel({skin:['#8a5a3a','#a86b45','#6e4a30','#9a6440'][band.length%4],top,topKind:'shirt',trim:top,bottom:'#1c1c22',bottomKind:'pants',hair:'#121010'});
    P.g.position.set(lx,.3,lz);g.add(P.g);const b={P,kind,ph:band.length*1.3};band.push(b);return b};
   const gtr=(col)=>{const q=new THREE.Group();F.box(.38,.12,.5,col,0,0,0,q);F.box(.06,.05,.75,'#3a2414',0,.02,.6,q);return q};
   const s1=mk(0,4.4,'#c01e2a','sing');const mic=new THREE.Group();F.box(.03,1.5,.03,'#222',0,.75,0,mic);F.box(.07,.12,.07,'#444',0,1.55,-.02,mic);mic.position.set(0,.3,4.85);g.add(mic);
   const g1=mk(-1.9,4.2,'#f2f2ee','guitar');const G1=gtr('#b85a1e');G1.position.set(.05,1.0,.28);G1.rotation.set(0,-.6,.5);g1.P.g.add(G1);
   const b1=mk(1.9,4.2,'#2a4a8a','bass');const B1=gtr('#1a1a1a');B1.position.set(.05,1.0,.28);B1.rotation.set(0,-.6,.5);b1.P.g.add(B1);
   const d1=mk(0,3,'#1e1e22','drums');d1.P.g.position.y=-.05;F.box(.4,.45,.4,'#2a2a2a',0,.5,3.05,g);for(const [x,z,r] of [[0,3.65,.32],[-.6,3.55,.2],[.6,3.55,.2]]){const d=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.3,14),toon({color:'#c8c8cc'}));d.position.set(x,.65,z);g.add(d)}
   const cy=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.02,14),toon({color:'#d8b440'}));cy.position.set(.8,1.45,3.7);g.add(cy);
   for(const x of [-2.8,2.8]){F.box(.6,.9,.5,'#151515',x,.75,4.4,g)}
   this.band.forEach(b=>b.P.g.rotation.y=0);
   this.stageL=new THREE.PointLight('#ffb060',0,16,2);this.stageL.position.set(0,3.4,6);g.add(this.stageL)}
},
 /* crowds: added to the night people as spots, so the night crowd system animates them */
 crowd(){const bw=this.bw,rw=this.rw;this.cr=1;{const sp=NPPL.spots,rnd=(a,b)=>a+Math.random()*(b-a),K=['dance','dance','dance','dance','drink','dance','chat','dance'];
   const fill=(w,n,cx,cz0,cz1,fx,fz,kinds)=>{let k=0;for(let a=0;a<n*8&&k<n;a++){const lx=rnd(-cx,cx),lz=rnd(cz0,cz1),[x,z]=this.L2W(w,lx,lz);if(pushOutB(x,z,.3)||islandElev(x,z)<.15)continue;
     if(sp.some(q=>Math.hypot(q.x-x,q.z-z)<.7))continue;const [tx,tz]=this.L2W(w,fx,fz),kd=kinds[k%kinds.length];sp.push({x,z,yaw:Math.atan2(tx-x,tz-z)+rnd(-.5,.5),k:kd,ph:rnd(0,6.3),z0:'club'});k++}};
   if(bw)fill(bw,LOWQ?26:44,5,2.5,13,0,1.5,K);
   if(rw)fill(rw,LOWQ?14:24,4.5,6.5,13,0,4,['dance','stand','dance','drink','dance','chat'])}},
 night(dt){const on=typeof NIGHT!=='undefined'&&NIGHT.on&&where==='island';if(on&&!this.nb&&!this.nbs){this.nbs=1;try{this.nightBuild()}catch(e){console.warn('rcx night',e);this.nb=1}}if(!this.nb)return;
  const p=player.position;
  if(this.exitG){for(const o of this.glows)o.m.visible=on;if(this.exitSign){const want=on?this.exitNight:this.exitDay;if(this.exitSign.material.map!==want){this.exitSign.material.map=want;this.exitSign.material.needsUpdate=true}}}
  if(this.bandG)this.bandG.visible=on;
  if(on&&!this.cr&&typeof NPPL!=='undefined'&&NPPL.built)try{this.crowd()}catch(e){console.warn('rcx crowd',e)}
  if(!on){if(this.club)this.club.intensity=0;if(this.stageL)this.stageL.intensity=0;return}
  const T=performance.now()/1000,beat=T*128/60*Math.PI;
  for(const o of this.glows){if(o.beam){o.m.rotation.z=Math.sin(T*.9+o.ph)*.55;o.m.rotation.x=Math.cos(T*.7+o.ph)*.35}else{const k=.5+.5*Math.sin(T*4+o.ph);o.m.material.color.copy(o.c).multiplyScalar(.4+k*.9)}}
  if(this.club){this.club.intensity=1.6+Math.sin(beat)*.6;this.club.color.setHSL((T*.08)%1,1,.6)}if(this.stageL)this.stageL.intensity=1.4;
  if(this.band)for(const b of this.band){const P=b.P,ph=T*5+b.ph;P.legs[0].rotation.x=P.legs[1].rotation.x=0;
   if(b.kind==='sing'){P.arms[1].rotation.x=-1.4+Math.sin(T*2)*.1;P.arms[0].rotation.x=-.3+Math.sin(T*1.3)*.5;P.body&&(P.body.rotation.z=Math.sin(T*2.2)*.08)}
   else if(b.kind==='drums'){P.arms[0].rotation.x=-1+Math.sin(ph*1.6)*.5;P.arms[1].rotation.x=-1-Math.sin(ph*1.6)*.5}
   else{P.arms[0].rotation.x=-.9;P.arms[1].rotation.x=-.7+Math.sin(ph*1.8)*.35;P.g.rotation.y=Math.sin(T*.8+b.ph)*.25}}
  /* the music: Exit Bar plays club house, Red Coconut's band plays rock */
  if(typeof BARMUSIC!=='undefined'&&BARMUSIC.bars&&!BARMUSIC.bars.some(b=>b.rcx)){if(this.bw)BARMUSIC.bars.push({x:this.bw.x+this.bw.nx*3,z:this.bw.z+this.bw.nz*3,party:true,name:'Exit Bar',style:'house',beach:true,rcx:1});
   if(this.rw)BARMUSIC.bars.push({x:this.rw.x+this.rw.nx*4,z:this.rw.z+this.rw.nz*4,party:true,name:'Red Coconut',style:'rock',beach:true,rcx:1})}
  const ne=this.bw&&Math.hypot(this.bw.x-p.x,this.bw.z-p.z)<20,nr=this.rw&&Math.hypot(this.rw.x-p.x,this.rw.z-p.z)<18;
  if(ne&&!this.tE){this.tE=1;toast('Exit Bar: the busiest club on the island. Everyone ends up here',3)}else if(!ne&&this.bw&&Math.hypot(this.bw.x-p.x,this.bw.z-p.z)>40)this.tE=0;
  if(nr&&!ne&&!this.tR){this.tR=1;toast('Red Coconut: live band tonight',2.6)}else if(!nr&&this.rw&&Math.hypot(this.rw.x-p.x,this.rw.z-p.z)>40)this.tR=0},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('rcx',e);if(++this.err>5)this.built=true}}if(this.built)this.night(dt)}};
//@@ 1880 SOUVENIR
/* SOUVENIR: a souvenir arcade on the beach path near the d*mall sign, after a photo: a rusty corrugated roof, walls of hanging
   tote bags, flip-flops, dry bags, beach balls and toys, stacks of straw hats, a sunglasses tower, and T-shirts "2 FOR 250".
   Tap BUY T-SHIRT (₱125): a Boracay souvenir tee, which gets you out of your Speedos. */
var SOUVENIR={built:false,err:0,PRICE:125,n:0,
 build(){if(this.built)return true;if(typeof GUARDS==='undefined'||!GUARDS.sign||typeof RCX==='undefined'||!RCX.built||typeof HOARD==='undefined'||!HOARD.built)return false;const F=FRONTS,sg=GUARDS.sign;
  let w=null;const keep=[RCX.rw,RCX.bw,CSANDS&&CSANDS.w,HOARD.w,GUARDS.epicW,GUARDS.jamW,typeof TATTOO!=='undefined'&&TATTOO.w].concat(HOARD.extra||[]).filter(Boolean);
  for(const r of [14,20,26,32,10,38])for(let k=0;k<8&&!w;k++){const a=k/8*6.283,q=RCX.front(sg.x+Math.cos(a)*r,sg.z+Math.sin(a)*r);if(q&&q.hit<25&&!keep.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<16))w=q}
  if(!w)return this.built=true;this.w=w;const g=RCX.grp(w.x,w.z,w.nx,w.nz);
  const corr=F.tex(256,64,(c,W,H)=>{c.fillStyle='#9a9a94';c.fillRect(0,0,W,H);for(let x=0;x<W;x+=6){c.fillStyle='rgba(255,255,255,.15)';c.fillRect(x,0,2,H)}for(let i=0;i<40;i++){c.fillStyle='rgba(120,60,20,.4)';c.fillRect(Math.random()*W,Math.random()*H,3,8)}});
  F.box(12,3,.1,'#ddd8cc',0,1.5,0,g);F.box(4,2.4,.05,'#2a2a2a',0,1.2,.08,g);const roof=new THREE.Mesh(new THREE.PlaneGeometry(12.6,2.4),new THREE.MeshLambertMaterial({map:corr,side:THREE.DoubleSide}));roof.rotation.x=-Math.PI/2+.22;roof.position.set(0,2.85,1.1);g.add(roof);
  const R=()=>Math.random(),C=['#e8d8b0','#f4f0e8','#d8b890','#2a2a2a','#e04a6a','#3a6ad8','#f6d020','#f08ac0','#40b0a0','#c84a2a'];
  /* hanging bags along the eave */
  for(let x=-5.8;x<5.8;x+=.28){if(Math.abs(x)<1.6&&R()<.5)continue;const h=.35+R()*.35;F.box(.22,h,.06,C[Math.floor(R()*C.length)],x,2.4-h/2,1.9+R()*.15,g)}
  /* flip-flop wall (left) and hats */
  for(let r=0;r<6;r++)for(let k=0;k<10;k++)F.box(.12,.05,.26,C[(r*3+k)%C.length],-5.2+k*.26,.4+r*.28,.3,g).rotation.x=-1.2;
  for(const [x,n] of [[-2,9],[3.2,7]])for(let i=0;i<n;i++){const h=new THREE.Mesh(new THREE.CylinderGeometry(.24,.26,.03,12),toon({color:i%2?'#e6d2a6':'#d8c090'}));h.position.set(x,.1+i*.05,1.3);g.add(h)}
  /* beach balls on the right, sunglasses tower */
  for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),toon({color:['#f06a9a','#f4f4f2','#e86a30','#3a6ad8','#f08ac0'][i%5]}));b.position.set(3.4+(i%5)*.28,2.0+Math.floor(i/5)*.27,1.6);g.add(b)}
  F.box(.35,1.4,.35,'#1a1a1a',2.4,.7,1.3,g);for(let i=0;i<6;i++)F.box(.3,.06,.02,['#40c0e0','#e0e040','#c040c0'][i%3],2.4,.3+i*.2,1.48,g);
  /* T-shirts and the 2 FOR 250 sign */
  const tee=F.tex(64,64,(c,W,H)=>{c.fillStyle='#f6f6f4';c.fillRect(0,0,W,H);c.fillStyle='#2a6ab0';c.fillRect(16,20,32,6);c.fillStyle='#e8702a';c.beginPath();c.arc(32,38,9,0,7);c.fill();c.fillStyle='#2a6a2a';c.fillRect(31,28,2,16)});
  for(const [x,z] of [[-.5,1.0],[.5,1.0],[4.2,.5],[4.8,.5],[5.4,.5]])F.plane(.5,.6,tee,x,1.3,z,g);
  const sgn=F.tex(128,64,(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle='#c02020';c.font='bold 15px system-ui';c.textAlign='center';c.fillText('WHITE T-SHIRT',W/2,22);c.font='900 24px system-ui';c.fillText('2 FOR 250',W/2,52)});
  F.plane(.6,.3,sgn,0,1.75,1.02,g);
  this.p=new THREE.Vector3(w.x+w.nx*2.2,0,w.z+w.nz*2.2);
  HINTS.unshift(()=>{if(!this.near())return '';const c=this.cur();return 'Beach shop: '+(APP||usedTouch?'Tap':'Press E')+' to buy '+c.n+' (₱'+c.p+'). Tap twice quickly for the next item'+(this.bag?' · you have a dry bag':'')});USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near()?'BUY':'');
  return this.built=true},
 near(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return false;const p=player.position;return Math.hypot(p.x-this.p.x,p.z-this.p.z)<2.6},
 /* the shop's goods: tap again within 3 s for the next one, wait and tap to buy */
 IT:[{k:'tee',n:'Boracay T-shirt',p:125},{k:'bag',n:'Dry bag (your wallet swims with you)',p:350},{k:'towel',n:'Beach towel',p:300},{k:'hat',n:'Straw hat',p:200},
  {k:'sarong',n:'Sarong',p:250},{k:'shades',n:'Sunglasses',p:150},{k:'neck',n:'Shell necklace',p:100},{k:'toy',n:'Kids\' bucket and spade',p:80}],ii:0,iT:0,got:{},
 cur(){return this.IT[this.ii%this.IT.length]},
 use(){if(!this.near())return false;const now=performance.now();if(now-this.iT<3000){this.ii++;this.iT=now;const c=this.cur();toast('Next: '+c.n+' ₱'+c.p+'. Wait 3 s and tap to buy',2.4);return true}this.iT=now;
  const it=this.cur();if(it.k!=='tee'){if(it.k==='bag'&&this.bag){toast('You already have a dry bag',2);return true}if(CRIME.cash<it.p){toast(it.n+': ₱'+it.p+'. You can\'t afford it',2);return true}addCash(-it.p);this.got[it.k]=1;
   if(it.k==='bag'){this.bag=true;toast('Dry bag, ₱350. Now your wallet comes swimming with you: nobody can lift it off the sand',4);return true}
   toast({towel:'A beach towel. Very soft, very orange',hat:'A straw hat. Very Boracay',sarong:'A sarong. "Many ways to wear, sir!"',shades:'Sunglasses. Instantly cooler',neck:'A shell necklace. It already smells of the sea',toy:'A bucket and spade. For building sand castles, obviously'}[it.k]+' (₱'+it.p+')',3);return true}
  const price=this.PRICE;if(CRIME.cash<price){toast('T-shirt: ₱'+price+'. You can\'t afford it',2);return true}addCash(-price);this.n++;
  disguise();const cols=['#f6f6f4','#f6f6f4','#f2e8c8','#cfe6f4'];CLOTHES.wear('tourist',{shirt:cols[this.n%cols.length],pants:'#2a4a8a',hat:'#e3c27a',band:'#2a6ab0',brim:'#d8b56a',print:'#2a6ab0',nohat:1});
  toast(this.n%2?'A white BORACAY tee, ₱125. "Two for 250, sir! Get one more"':'Second tee: that\'s two for ₱250. You look like every other tourist on the beach',3.5);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('souv',e);if(++this.err>5)this.built=true}}}};
