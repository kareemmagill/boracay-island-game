// Station 1 shops and restaurants: Starbucks, Serina's, Playa, Willy's, Javaianas, the spa, Watsons and Tapa King.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1890 SBUX
/* SBUX: the beachfront Starbucks at Station 1 (map POI), after a photo: a dark-wood fascia with white letters, grey-and-white
   striped walls, tall black-framed windows with a long counter inside, a glass door with a guard in white, and Gerry's and Serina's
   boutique next door. Real name, no logo and no promo posters. Tap COFFEE: ₱220, +20 health, open in the daytime. */
var SBUX={built:false,err:0,PRICE:220,
 build(){if(this.built)return true;if(typeof RCX==='undefined'||!RCX.built||typeof FRONTS==='undefined'||!FRONTS.built)return false;const F=FRONTS;
  const P=ISL.D.pois,gy=P.filter(p=>/^Gerry/.test(p.n));let q=null,bd=1e9;for(const p of P)if(p.n==='Starbucks'){const d=gy.length?Math.min(...gy.map(o=>Math.hypot(o.x-p.x,o.y-p.y))):0;if(d<bd){bd=d;q=p}}const w=q&&RCX.front(q.x,-q.y);if(!w)return this.built=true;this.w=w;const g=RCX.grp(w.x,w.z,w.nx,w.nz);
  const str=F.tex(64,128,(c,W,H)=>{for(let i=0;i<16;i++){c.fillStyle=i%2?'#9a9c9e':'#e8e8e6';c.fillRect(0,i*8,W,8)}});
  F.plane(13,3.6,str,0,1.8,.02,g);const wood=F.tex(256,64,(c,W,H)=>{c.fillStyle='#6a4028';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=8){c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,y,W,1)}c.fillStyle='#fff';c.font='bold 26px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('STARBUCKS',W*.3,H/2+1)});
  F.box(10.6,1.25,.3,'#6a4028',-.8,4.15,.2,g);F.plane(10.6,1.2,wood,-.8,4.15,.36,g);
  const glass=new THREE.MeshLambertMaterial({color:'#5a7680',transparent:true,opacity:.6});
  const win=(x,wd)=>{F.box(wd+.12,3.2,.06,'#151515',x,1.75,.06,g);const m=new THREE.Mesh(B(wd,3,.04),glass);m.position.set(x,1.75,.1);g.add(m)};
  win(-3.4,3.8);win(1.6,3.2);F.box(3.5,.06,.5,'#8a6a4a',-3.4,1.05,-.2,g);
  try{const P=personModel({skin:'#8a5a3a',top:'#f4f4f2',topKind:'shirt',trim:'#f4f4f2',bottom:'#1c1c22',bottomKind:'pants',hair:'#121010'});P.g.position.set(1.2,0,-.3);g.add(P.g)}catch(e){}
  /* Gerry's and Serina's next door */
  const sg=(t,col,bg,x,y)=>{const tx=F.tex(256,64,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=col;c.font='italic bold 34px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(t,W/2,H/2+2)});F.box(2.4,.62,.08,bg,x,y,.1,g);F.plane(2.3,.56,tx,x,y,.15,g)};
  sg("Gerry's",'#d02a2a','#111',-7.7,3.1);sg("Serina's",'#222','#f4f4f2',-9.9,3.1);
  this.p=new THREE.Vector3(w.x+w.nx*1.8+w.nz*1.6,0,w.z+w.nz*1.8-w.nx*1.6);
  HINTS.unshift(()=>this.near()?'Starbucks: '+(APP||usedTouch?'Tap':'Press E for')+' COFFEE (₱'+this.PRICE+', +20 health)':'');USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near()?'COFFEE':'');return this.built=true},
 near(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return false;const p=player.position;return Math.hypot(p.x-this.p.x,p.z-this.p.z)<3},
 use(){if(!this.near())return false;if(typeof NIGHT!=='undefined'&&NIGHT.on){toast('Starbucks is closed for the night',2);return true}if(CRIME.cash<this.PRICE){toast('Coffee: ₱'+this.PRICE+'. You can\'t afford it',2);return true}
  addCash(-this.PRICE);FIGHT.hp=Math.min(100,FIGHT.hp+20);toast('An iced coffee with a sea view. ₱'+this.PRICE+', +20 health',3);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('sbux',e);if(++this.err>5)this.built=true}}}};
//@@ 2110 SERINA
/* SERINA: Serina's boutique beside the beachfront Starbucks, after a photo: tees on wooden hangers with price tags, a white
   "BORACAY / One Love, One Boracay" tee (₱700) and a sand-coloured sleeveless "Respect The Locals" island-map tee (₱800),
   dream catchers and a rail of sarongs. Unarmed you buy (tap twice quickly for the other shirt); armed you take it. */
var SERINA={built:false,err:0,ii:0,iT:0,IT:[{n:'"BORACAY · One Love, One Boracay" tee',p:700,look:{shirt:'#f6f6f4',print:'#1f4a3a'}},{n:'"Respect The Locals" sleeveless tee',p:800,look:{shirt:'#d9c2a0',print:'#1f4a3a'}}],
 build(){if(this.built)return true;if(typeof SBUX==='undefined'||!SBUX.built)return false;const w=SBUX.w;if(!w)return this.built=true;const F=FRONTS,g=RCX.grp(w.x,w.z,w.nx,w.nz);
  const tee=(bg,ink,lines)=>F.tex(64,80,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=ink;c.fillRect(8,30,48,22);c.fillStyle=bg;c.font='bold 11px Impact,system-ui';c.textAlign='center';c.fillText(lines[0],W/2,46);c.fillStyle=ink;c.font='7px Georgia';c.fillText(lines[1],W/2,62)});
  const t1=tee('#f6f6f4','#1f4a3a',['BORACAY','One Love, One Boracay']),t2=tee('#d9c2a0','#1f4a3a',['RESPECT','THE LOCALS']);
  F.box(2.6,.04,.04,'#222',-9.9,2.35,.7,g);for(const [x,tx] of [[-10.8,t1],[-10.1,t1],[-9.3,t2]]){F.box(.5,.03,.03,'#a8783a',x,2.25,.72,g);F.plane(.6,.75,tx,x,1.85,.74,g)}
  for(let i=0;i<10;i++)F.box(.16,.8,.02,['#c84a3a','#2a2a2a','#e8c070','#5a8a5a','#c8a0c0','#8a4a2a'][i%6],-11+i*.2,.75,.6,g);
  for(const x of [-8.7,-8.3]){const r=new THREE.Mesh(new THREE.TorusGeometry(.14,.012,6,16),toon({color:'#f4f2ea'}));r.position.set(x,2.2,.7);g.add(r);for(let k=0;k<3;k++)F.box(.04,.3,.02,'#f4f2ea',x-.08+k*.08,1.9,.7,g)}
  const L=new THREE.Vector3(-9.9,0,1.8);g.localToWorld(L);this.p=L;
  HINTS.unshift(()=>{if(!this.near())return '';const c=this.cur();return "Serina's: "+(APP||usedTouch?'Tap':'Press E')+' to buy '+c.n+' (₱'+c.p+'). Tap twice quickly for the other one'});USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near()?'BUY':'');return this.built=true},
 cur(){return this.IT[this.ii%this.IT.length]},
 near(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return false;const p=player.position;return Math.hypot(p.x-this.p.x,p.z-this.p.z)<2.6},
 use(){if(!this.near())return false;const now=performance.now();if(now-this.iT<3000){this.ii++;this.iT=now;const c=this.cur();toast('Next: '+c.n+' ₱'+c.p+'. Wait 3 s and tap to buy',2.4);return true}this.iT=now;const c=this.cur();
  if(CRIME.cash<c.p){toast(c.n+': ₱'+c.p+'. You can\'t afford it',2);return true}addCash(-c.p);disguise();CLOTHES.wear('tourist',Object.assign({pants:'#b8935a',hat:'#e3c27a',band:'#1f4a3a',brim:'#d8b56a',nohat:1},c.look));toast("Serina's: "+c.n+', ₱'+c.p+'. "Bagay sa \'yo!"',3);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('serina',e);if(++this.err>5)this.built=true}}}};
//@@ 2140 PLAYA
/* PLAYA: the beachfront restaurant beside Club Tropicana (Station 1), after a photo: a pale yellow two-storey front, a deep
   thatched awning over the ground floor, folding glass doors open, white cushioned sofas on a low coral-stone step, rattan
   side tables, an A-frame menu, a glass balcony above and a dark arched window; next door Club Tropicana's pink neon palm on
   a leafy panel and a purple DANCE poster. Tap EAT: ₱450, +35 health (closed at night). */
var PLAYA={built:false,err:0,PRICE:450,DRINK:300,
 build(){if(this.built)return true;if(typeof RCX==='undefined'||!RCX.built||typeof FRONTS==='undefined'||!FRONTS.built)return false;const F=FRONTS;
  const q=ISL.D.pois.find(p=>p.n==='Club Tropicana');const w=q&&RCX.front(q.x,-q.y);if(!w)return this.built=true;this.w=w;const g=RCX.grp(w.x,w.z,w.nx,w.nz);g.updateMatrixWorld(true);
  const Y='#efe3a2',bx=(a,b,c,col,x,y,z)=>F.box(a,b,c,col,x,y,z,g);
  /* Playa: yellow front, ground floor open */
  bx(13,3.4,.2,Y,-8,5.2,0);bx(.4,3.4,.4,Y,-14.3,1.7,.1);bx(.4,3.4,.4,Y,-1.8,1.7,.1);bx(5.8,2.8,.05,'#2a2420',-11.2,1.6,-.3);bx(5.2,2.8,.05,'#2a2420',-4.6,1.6,-.3);
  bx(5.2,1.3,.06,'#9ab0b8',-11,5.4,.12);bx(5.4,.08,.1,'#d0d0d0',-11,4.8,.4);bx(4,2.4,.06,'#141414',-4.4,5.3,.12);
  const arc=new THREE.Mesh(new THREE.CircleGeometry(2,16,0,Math.PI),toon({color:'#141414'}));arc.position.set(-4.4,6.5,.13);arc.scale.y=.35;g.add(arc);bx(.8,.5,.3,'#f2f2f2',-6.8,4.4,.25);
  /* thatched awning */
  const th=F.tex(128,32,(c,W,H)=>{c.fillStyle='#b89a6a';c.fillRect(0,0,W,H);for(let i=0;i<220;i++){c.strokeStyle=['#8a6a3a','#d8bc88','#a07a48'][i%3];c.beginPath();const x=Math.random()*W;c.moveTo(x,0);c.lineTo(x+(Math.random()-.5)*4,H);c.stroke()}});
  const aw=new THREE.Mesh(new THREE.BoxGeometry(14.5,.5,2.4),new THREE.MeshLambertMaterial({map:th}));aw.position.set(-7.6,3.45,1.1);aw.rotation.x=.28;g.add(aw);
  /* stone step, sofas, tables, menu, sign */
  bx(13,.35,1.4,'#b8b0a0',-8,.17,.8);for(const x of [-11.6,-4.2]){bx(3,.35,.9,'#f4f2ec',x,.55,.7);bx(3,.6,.25,'#f4f2ec',x,.95,.35);bx(.7,.55,.7,'#a8875a',x+1.9,.27,1.8)}
  const pl=F.tex(128,32,(c,W,H)=>{c.fillStyle='#5a4632';c.fillRect(0,0,W,H);c.fillStyle='#efe6d0';c.font='bold 20px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('PLAYA',W/2,H/2+1)});
  F.plane(1.6,.4,pl,-7.6,2.85,.05,g);const am=bx(.6,1.1,.05,'#1a1a1a',-6.8,.75,1.6);am.rotation.x=-.15;
  /* Club Tropicana */
  bx(5,4.5,.2,'#1a1a1c',.8,2.25,-.05);const tr=F.tex(128,128,(c,W,H)=>{c.fillStyle='#2a4a2a';c.fillRect(0,0,W,H);for(let i=0;i<40;i++){c.fillStyle=['#3a7a3a','#5aa04a','#2a6a3a','#e08ab0'][i%4];c.beginPath();c.ellipse(Math.random()*W,Math.random()*H,10,4,Math.random()*3,0,7);c.fill()}
   c.strokeStyle='#ff4a8a';c.lineWidth=4;c.beginPath();c.arc(W/2,48,20,.6,Math.PI*1.7);c.stroke();c.beginPath();c.moveTo(W/2,48);c.lineTo(W/2+4,20);c.stroke();c.fillStyle='#ff6a9a';c.font='bold 16px system-ui';c.textAlign='center';c.fillText('Club',W/2,86);c.fillText('Tropicana',W/2,106)});
  F.plane(2.6,2.6,tr,.8,3.3,.1,g);const ds=F.tex(64,96,(c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#5a2a9a');gr.addColorStop(1,'#c03a8a');c.fillStyle=gr;c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='900 14px Impact,system-ui';c.textAlign='center';c.fillText('DANCE',W/2,20);c.font='6px system-ui';c.fillText('PARTY EVERY NIGHT',W/2,30);c.fillText('FREE ENTRANCE',W/2,88)});
  F.plane(.9,1.4,ds,1.9,.9,.5,g);
  try{const ball=new THREE.Mesh(new THREE.SphereGeometry(.25,10,8),new THREE.MeshLambertMaterial({color:'#d8d8e0',emissive:'#555'}));ball.position.set(-1,3.1,.6);g.add(ball)}catch(e){}
  try{if(typeof BARMUSIC!=='undefined'&&BARMUSIC.bars){const L=new THREE.Vector3(.8,0,1);g.localToWorld(L);BARMUSIC.bars.push({x:L.x,z:L.z,party:1,name:'Club Tropicana',style:'house'})}}catch(e){}
  const P=new THREE.Vector3(-8,0,2.4);g.localToWorld(P);this.p=P;
  /* The Muse Hotel (photo): cream roughcast walls, a deep wood-clad canopy over full-height glass doors, wide pale stone steps
     with a ribbed ramp, potted palms, an A-frame and a menu board, the name in brushed-silver letters (no logo) */
  try{const mq=ISL.D.pois.find(p=>p.n==='The Muse');const mw=mq&&RCX.front(mq.x,-mq.y);if(mw){const h=RCX.grp(mw.x,mw.z,mw.nx,mw.nz);h.updateMatrixWorld(true);this.mw=mw;const C='#ece6d6',b=(a,c,d,col,x,y,z)=>F.box(a,c,d,col,x,y,z,h);
   b(16,7.5,.3,C,0,3.75,-.2);b(4,7.5,1.6,C,-6.5,3.75,.6);b(4.2,7.5,1.2,C,3.4,3.75,.4);
   b(7.6,1.3,2.6,'#9a6436',-1.6,6,1);b(7.4,.08,2.4,'#6a4022',-1.6,5.32,1);for(let i=0;i<4;i++)b(.06,4.6,.06,'#b8bcc0',-4.6+i*2,2.6,.2);b(7,4.6,.04,'#3a4a50',-1.6,2.6,.15);
   for(let i=0;i<4;i++)b(6.4,.22,.5,'#d8d2c4',-.8,.11+i*.22,2.6-i*.45);b(2,.3,2.2,'#3a3a3a',-4.2,.15,2.2);for(let i=0;i<6;i++)b(1.9,.04,.08,'#9a9a9a',-4.2,.32,1.3+i*.35);
   for(const x of [-4.4,1.4]){b(.7,.7,.7,'#e8dcb8',x,.95,.6);const fr=new THREE.Mesh(new THREE.ConeGeometry(.6,1.6,6),toon({color:'#2e7a3a'}));fr.position.set(x,2.1,.6);h.add(fr)}
   b(.9,1.3,.05,'#f2efe8',1,.8,4);b(1,1.8,.06,'#e8eef0',-7.6,1.6,1.45);
   for(let i=0;i<3;i++)b(1,2.4,.05,'#c8d4dc',6+i*1.1,2.5,.1);
   const nm=F.tex(256,96,(c,W,H)=>{c.fillStyle='#ece6d6';c.fillRect(0,0,W,H);c.fillStyle='#8e9298';c.font='italic 20px Georgia';c.textAlign='center';c.fillText('the',W/2-62,26);c.font='300 52px Georgia';c.fillText('múse',W/2,68);c.font='600 13px Georgia';c.fillText('HOTEL BORACAY',W/2+20,88)});
   F.plane(2.8,1.05,nm,3.4,3.4,1.02,h)}}catch(e){console.warn('muse',e)}
  /* night: Playa turns into a packed bar: a dancing crowd on the sand, coloured lights and music */
  this.crowd=[];const SK=['#f1c9a5','#c98e62','#8d5a3c','#e8b48a'],TP=['#e8372c','#2f6fe0','#f2c230','#fff','#1b1b1b','#e0489a'];
  for(let i=0;i<16;i++){const m=personModel({skin:SK[i%4],top:TP[i%6],topKind:i%3?'tee':'tank',bottom:i%2?'#2a3a5a':'#c8b48a',bottomKind:'shorts',hair:['#1b1410','#6a4a2a','#d8b060'][i%3]});const a=i*2.4,r=2+(i%4)*1.3;m.g.position.set(-8+Math.cos(a)*r*1.4,0,4+Math.abs(Math.sin(a))*r);m.g.rotation.y=Math.PI+Math.sin(a);m.g.visible=false;g.add(m.g);this.crowd.push({m,ph:i*.7})}
  this.lights=[];for(let i=0;i<6;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.14,6,5),new THREE.MeshBasicMaterial({color:['#ff3a8a','#3af0ff','#ffd23a'][i%3]}));b.position.set(-14+i*2.4,3.3,2.2);b.visible=false;g.add(b);this.lights.push(b)}
  try{if(typeof BARMUSIC!=='undefined'&&BARMUSIC.bars){const L=new THREE.Vector3(-8,0,3);g.localToWorld(L);BARMUSIC.bars.push({x:L.x,z:L.z,party:1,name:'Playa',style:'house',beach:true,night:1})}}catch(e){}
  HINTS.unshift(()=>this.near()?(NIGHT&&NIGHT.on?(typeof STATUS!=='undefined'&&STATUS.pts>=12?'Playa at night, VIP: your drinks are free. ':'Playa at night: the bar is packed. ')+(APP||usedTouch?'Tap':'Press E to')+' DRINK (₱'+this.DRINK+' cocktail)':'Playa: '+(APP||usedTouch?'Tap':'Press E to')+' EAT on the beach sofas (₱'+this.PRICE+', +35 health)'):'');
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near()?(NIGHT&&NIGHT.on?'DRINK':'EAT'):'');return this.built=true},
 near(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return false;const p=player.position;return Math.hypot(p.x-this.p.x,p.z-this.p.z)<3.5},
 use(){if(!this.near())return false;if(typeof NIGHT!=='undefined'&&NIGHT.on){if(typeof STATUS!=='undefined'&&STATUS.pts>=12){FIGHT.hp=Math.min(100,FIGHT.hp+10);toast('VIP: the barman knows you. "On the house, boss!" A free cocktail at Playa',2.8);return true}if(CRIME.cash<this.DRINK){toast('Playa: cocktails ₱'+this.DRINK+'. You can\'t afford one',2);return true}addCash(-this.DRINK);FIGHT.hp=Math.min(100,FIGHT.hp+10);toast(['A mojito in the crowd at Playa','A rum and coke, the bass thumping','A frozen margarita, everyone dancing on the sand'][Math.random()*3|0]+'. ₱'+this.DRINK,2.6);return true}if(CRIME.cash<this.PRICE){toast('Playa: ₱'+this.PRICE+'. You can\'t afford it',2);return true}addCash(-this.PRICE);FIGHT.hp=Math.min(100,FIGHT.hp+35);
  toast('Playa: grilled fish, garlic rice and a mango shake on the white sofas. ₱'+this.PRICE+', +35 health',3.2);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('playa',e);if(++this.err>5)this.built=true}}
  if(!this.crowd)return;const n=typeof NIGHT!=='undefined'&&NIGHT.on,p=player.position,on=n&&this.p&&Math.hypot(p.x-this.p.x,p.z-this.p.z)<160;
  for(const c of this.crowd){c.m.g.visible=on;if(!on)continue;const b=t*7+c.ph;c.m.g.position.y=Math.abs(Math.sin(b))*.12;if(c.m.arms)for(const [i,a] of c.m.arms.entries())a.rotation.x=-2.4+Math.sin(b+i*1.6)*.6}
  for(const [i,l] of this.lights.entries()){l.visible=on;if(on)l.material.color.setHSL(((t*.3+i*.17)%1),1,.6)}}};
//@@ 2200 WILLY, HAVA
/* WILLY: Free Willy Diving and the Tahiti Crepes Bar, Station 1 (photo): a ragged thatch fringe over a dark wood fascia with
   'Free Willy Diving' in white letters, an open front: a wooden bar with bottles, a fruit basket and a menu board, bar stools,
   folding slatted tables and chairs with little potted plants on a blue-painted step, a white pillar with a blue DIVE CENTRE
   banner (no agency logo), and inside, a dive-site map and regulators hanging on the wall. Tap CREPE (₱250, +20 health);
   double-tap to book a fun dive (₱2,500, Status +2). */
var WILLY={built:false,err:0,lastT:-9,
 build(){if(this.built)return true;if(typeof RCX==='undefined'||!RCX.built||typeof FRONTS==='undefined'||!FRONTS.built)return false;const F=FRONTS;
  const q=ISL.D.pois.find(p=>p.n==='Tahiti Crepes Bar');const w=q&&RCX.front(q.x,-q.y);if(!w)return this.built=true;this.w=w;const g=RCX.grp(w.x,w.z,w.nx,w.nz);g.updateMatrixWorld(true);const b=(a,c,d,col,x,y,z)=>F.box(a,c,d,col,x,y,z,g);
  b(12,3.2,.3,'#3a2a1e',0,1.6,-.6);b(12,1.2,.3,'#4a3424',0,3.7,.6);
  const th=F.tex(128,32,(c,W,H)=>{c.fillStyle='#b89a6a';c.fillRect(0,0,W,H);for(let i=0;i<240;i++){c.strokeStyle=['#8a6a3a','#d8bc88','#a07a48'][i%3];c.beginPath();const x=Math.random()*W;c.moveTo(x,0);c.lineTo(x+(Math.random()-.5)*5,H);c.stroke()}});
  const aw=new THREE.Mesh(new THREE.BoxGeometry(8,.4,1.6),new THREE.MeshLambertMaterial({map:th}));aw.position.set(-5.2,4.5,1);aw.rotation.x=.35;aw.scale.x=.55;g.add(aw);
  const nm=F.tex(256,48,(c,W,H)=>{c.fillStyle='#4a3424';c.fillRect(0,0,W,H);c.fillStyle='#f2ece0';c.font='700 26px "Comic Sans MS",system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('Free Willy Diving',W/2,H/2+2)});b(4.9,1,.12,'#4a3424',-3.4,3.6,1.6);F.plane(4.6,.86,nm,-3.4,3.6,1.68,g);
  b(4.2,1.1,.8,'#8a4a24',-3,.75,-.1);for(let i=0;i<6;i++)b(.08,.3,.08,['#2a4a2a','#6a3a1a','#1a1a1a'][i%3],-4.6+i*.35,1.45,-.3);b(.6,.2,.4,'#a8875a',-1.6,1.4,-.2);for(let i=0;i<5;i++)b(.12,.12,.12,'#f2c230',-1.8+i*.1,1.55,-.2);
  const mn=F.tex(64,128,(c,W,H)=>{c.fillStyle='#fbfbf4';c.fillRect(0,0,W,H);c.fillStyle='#2a8a3a';c.font='700 9px system-ui';c.textAlign='center';c.fillText('TAHITI',W/2,12);c.fillText('CREPE BAR',W/2,22);c.fillStyle='#555';for(let i=0;i<18;i++)c.fillRect(6,30+i*5,W-12,1.5)});F.plane(.9,1.8,mn,-5.3,1.9,-.4,g);
  for(let i=0;i<3;i++){b(.35,.05,.35,'#a0602a',-4+i*1.1,.85,.6);b(.05,.85,.05,'#a0602a',-4+i*1.1,.42,.6)}
  b(12,.2,3.8,'#3a7ac8',0,.1,1.4);
  for(const [x,z] of [[-4.6,2.4],[-2.4,2.6],[.6,1.2],[2.8,1.6]]){b(.9,.06,.9,'#b0682a',x,.85,z);for(const dx of [-.3,.3])b(.06,.8,.06,'#a0602a',x+dx,.45,z);b(.18,.18,.18,'#1a1a1a',x,.97,z);b(.1,.18,.1,'#d8e830',x,1.12,z);
   for(const s of [-1,1]){b(.45,.05,.45,'#b0682a',x+s*.8,.5,z);b(.45,.6,.05,'#b0682a',x+s*.8,.8,z-.22)}}
  b(.45,3.6,.45,'#f2f2ee',4.2,1.9,2.6);const ban=F.tex(64,128,(c,W,H)=>{c.fillStyle='#1f3a8a';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='900 13px system-ui';c.textAlign='center';c.fillText('DIVE',W/2,70);c.fillText('CENTRE',W/2,86);c.fillStyle='#3aa0d0';c.beginPath();c.arc(W/2,36,16,0,7);c.fill()});F.plane(.5,1.2,ban,4.2,2.4,2.86,g);
  const mp=F.tex(96,128,(c,W,H)=>{c.fillStyle='#1a4a8a';c.fillRect(0,0,W,H);c.fillStyle='#e8d8a8';c.beginPath();c.ellipse(W/2,H/2,14,44,.3,0,7);c.fill();c.fillStyle='#fff';for(let i=0;i<8;i++)c.fillRect(10+Math.random()*76,10+Math.random()*108,3,3)});F.plane(1.3,1.8,mp,5.2,1.9,-.42,g);
  for(let i=0;i<3;i++){b(.06,1,.06,'#2a2a2a',3.4+i*.3,1.6,-.4);b(.14,.14,.1,'#e8c830',3.4+i*.3,1.05,-.4)}
  for(let i=0;i<3;i++)b(.25,.03,.6,'#2a3a6a',5.2+i*.3,.22,3.3);
  const P=new THREE.Vector3(-1,0,3.2);g.localToWorld(P);this.p=P;try{if(SHOPLAB.list)SHOPLAB.list.push({x:P.x,z:P.z,n:'Free Willy Dive Shop',ic:'🤿',col:'#2f6fe0'});MAP.labels.push({n:'🤿 Free Willy Dive Shop',x:P.x,z:P.z,shop:1})}catch(e){}
  HINTS.unshift(()=>this.near()?(NIGHT&&NIGHT.on?'Free Willy Dive Shop: closed for the night':'Free Willy Dive Shop and Tahiti Crepes Bar: '+(APP||usedTouch?'Tap':'Press E for')+' a CREPE (₱250, +20 health); double-tap to book a fun dive (₱2,500, Status +2)'):'');
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near()&&!(NIGHT&&NIGHT.on)?'CREPE':'');return this.built=true},
 near(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return false;const p=player.position;return Math.hypot(p.x-this.p.x,p.z-this.p.z)<3.5},
 use(){if(!this.near()||(typeof NIGHT!=='undefined'&&NIGHT.on))return false;const now=performance.now()/1000,quick=now-this.lastT<.5;this.lastT=now;
  if(quick){this.lastT=-9;if(this.ate){addCash(250);FIGHT.hp=Math.max(1,FIGHT.hp-20);this.ate=0}if(CRIME.cash<2500){toast('Fun dive: ₱2,500. You can\'t afford it',2);return true}addCash(-2500);try{STATUS.add(2)}catch(e){}
   toast('Fun dive booked: the boat takes you out to the reef, 40 minutes down with turtles and a moray. You come back salty and grinning. ₱2,500, Status +2',4.2);return true}
  if(CRIME.cash<250){toast('Tahiti Crepes Bar: ₱250. You can\'t afford it',2);return true}addCash(-250);FIGHT.hp=Math.min(100,FIGHT.hp+20);this.ate=1;setTimeout(()=>{this.ate=0},1300);
  toast(['A banana and Nutella crepe','A mango crepe with cream','A ham and cheese crepe and an iced coffee'][Math.random()*3|0]+'. ₱250, +20 health',2.6);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('willy',e);if(++this.err>5)this.built=true}}}};
/* HAVA: Javaianas, a flip-flop and shoe shop, Station 1 (photo): a white front, the name in plain red letters (not the brand's lettering),
   a ragged thatch strip over a wide open doorway, walls of flip-flops on racks inside, an oval red display table, a giant wooden
   flip-flop stand, ceiling light panels, and outside two blue Adirondack chairs and a rack of green, yellow and navy pairs.
   Tap FLIP-FLOPS for the next pair, double-tap to buy: a new look and a little Status. */
var HAVA={built:false,err:0,sel:0,lastT:-9,
 OPT:[['classic navy flip-flops',1200,1],['sunshine yellow flip-flops',1200,1],['Brazil green flip-flops',1300,1],['floral print flip-flops',1600,2],['gold metallic flip-flops',1900,2],['chunky slides',1800,2],['leather strap sandals',2500,2],['woven espadrilles',2800,2],['reef water shoes',1500,1],['canvas sneakers',3200,3],['white platform sneakers',4500,3],['designer leather loafers',6500,4]],
 build(){if(this.built)return true;if(typeof RCX==='undefined'||!RCX.built||typeof FRONTS==='undefined'||!FRONTS.built)return false;const F=FRONTS;
  const q=ISL.D.pois.find(p=>p.n==='Havaianas');const w=q&&RCX.front(q.x,-q.y);if(!w)return this.built=true;this.w=w;const g=RCX.grp(w.x,w.z,w.nx,w.nz);g.updateMatrixWorld(true);const b=(a,c,d,col,x,y,z)=>F.box(a,c,d,col,x,y,z,g);
  b(10,1.6,.3,'#f6f6f2',0,4.2,.4);b(.6,3.4,.6,'#f6f6f2',-4.7,1.7,.3);b(.6,3.4,.6,'#f6f6f2',4.7,1.7,.3);b(8.8,3.4,.1,'#ece6dc',0,1.7,-2.4);b(8.8,.06,3,'#e8e4dc',0,.03,-.9);
  for(let i=0;i<6;i++)b(1.2,.06,.5,'#f8f8f8',-3+i*1.2,3.35,-1);
  const nm=F.tex(256,56,(c,W,H)=>{c.fillStyle='#f6f6f2';c.fillRect(0,0,W,H);c.fillStyle='#d03a4a';c.font='700 40px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('javaianas',W/2,H/2+2)});F.plane(5,1.1,nm,0,4.25,.58,g);
  const th=F.tex(128,16,(c,W,H)=>{c.fillStyle='#b8a890';c.fillRect(0,0,W,H);for(let i=0;i<200;i++){c.strokeStyle=['#8a7a60','#d8ccb0','#a09070'][i%3];c.beginPath();const x=Math.random()*W;c.moveTo(x,0);c.lineTo(x+(Math.random()-.5)*6,H);c.stroke()}});
  const aw=new THREE.Mesh(new THREE.BoxGeometry(10,.25,1),new THREE.MeshLambertMaterial({map:th}));aw.position.set(0,3.45,.8);aw.rotation.x=.25;g.add(aw);
  const rk=F.tex(128,96,(c,W,H)=>{c.fillStyle='#e8e0d4';c.fillRect(0,0,W,H);const cs=['#3a1a2a','#1d1d24','#f2f2ee','#e8d890','#8a2a2a','#2a4a8a','#e86a2a','#3a7a3a','#f2c230'];for(let r=0;r<6;r++)for(let k=0;k<11;k++){c.fillStyle=cs[(r*3+k+(r>2?4:0))%9];c.beginPath();c.ellipse(6+k*11.5,9+r*15.5,3.5,6.5,0,0,7);c.fill()}});
  F.plane(4,2.6,rk,-2.2,1.8,-2.32,g);F.plane(4,2.6,rk,2.2,1.8,-2.32,g);const sr=F.plane(2.2,2.6,rk,-4.3,1.8,-1.2,g);sr.rotation.y=Math.PI/2;const sr2=F.plane(2.2,2.6,rk,4.3,1.8,-1.2,g);sr2.rotation.y=-Math.PI/2;
  const ov=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.7,16),toon({color:'#d84a30'}));ov.scale.x=1.7;ov.position.set(-1.4,.35,-.8);g.add(ov);b(1.8,.12,1,'#d8b888',-1.4,.76,-.8);
  const ff=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.08,14),toon({color:'#a8784a'}));ff.scale.z=2.4;ff.rotation.x=Math.PI/2;ff.position.set(1.8,1.3,-.6);g.add(ff);
  for(let i=0;i<8;i++)b(.18,.3,.04,['#f2c230','#e8a0b8','#e86a2a','#3a8ad0'][i%4],1.62+(i%2)*.36,.7+(i>>1)*.3,-.53);
  for(const x of [-3.6,-2.6]){b(.75,.08,.7,'#2a6ad0',x,.45,1.2);b(.75,.9,.08,'#2a6ad0',x,.85,.9);for(const dx of [-.35,.35])b(.08,.5,.6,'#2a6ad0',x+dx,.6,1.2)}
  for(let r=0;r<3;r++)for(let k=0;k<6;k++)b(.22,.04,.45,['#2a8a3a','#f2c230','#1d2a5a'][r],-4.3+k*.27,.3+r*.32,2.2);b(1.8,1,.08,'#2a6ad0',-3.6,.6,2.45);
  g.traverse(o=>{if(o.isMesh)o.userData.tall=1});/* its walls may go see-through, so you never lose sight of the player inside */
  const P=new THREE.Vector3(0,0,-.6);g.localToWorld(P);this.p=P;for(const lx of [-2.4,0,2.4]){const Q=new THREE.Vector3(lx,0,-.9);g.localToWorld(Q);WALKIN.push({x:Q.x,z:Q.z,r:2})}{const Q=new THREE.Vector3(0,0,.6);g.localToWorld(Q);WALKIN.push({x:Q.x,z:Q.z,r:1.6})}
  try{if(SHOPLAB.list)SHOPLAB.list.push({x:P.x,z:P.z,n:'Javaianas',ic:'🩴',col:'#d03a4a'});MAP.labels.push({n:'🩴 Javaianas',x:P.x,z:P.z,shop:1})}catch(e){}
  HINTS.unshift(()=>{if(!this.near())return '';if(NIGHT&&NIGHT.on)return 'Javaianas: closed for the night';const o=this.OPT[this.sel];return 'Javaianas shoe shop: '+o[0]+', ₱'+o[1].toLocaleString()+', Status +'+o[2]+'. '+(APP||usedTouch?'Tap':'Press E:')+' SHOES for the next pair, double-tap to buy'});
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near()&&!(NIGHT&&NIGHT.on)?'SHOES':'');return this.built=true},
 near(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return false;const p=player.position;return Math.hypot(p.x-this.p.x,p.z-this.p.z)<3.5},
 use(){if(!this.near()||(typeof NIGHT!=='undefined'&&NIGHT.on))return false;const now=performance.now()/1000,quick=now-this.lastT<.5;this.lastT=now;
  if(!quick){this.sel=(this.sel+1)%this.OPT.length;const o=this.OPT[this.sel];toast(o[0][0].toUpperCase()+o[0].slice(1)+' (₱'+o[1].toLocaleString()+', Status +'+o[2]+'). Double-tap to buy',2.4);return true}
  this.lastT=-9;const [n,pr,st]=this.OPT[this.sel];if(CRIME.cash<pr){toast(n+': ₱'+pr.toLocaleString()+'. You can\'t afford them',2);return true}
  addCash(-pr);disguise(st);toast('You try on a few pairs inside and walk out in new '+n+'. ₱'+pr.toLocaleString()+', Status +'+st,3);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('hava',e);if(++this.err>5)this.built=true}}}};
//@@ 2250 SPA, WATS, TAPA
/* SPA: Casa Fiesta Spa, Station 1 (photo): a white front under a teal corrugated awning, glass doors and windows with the spa's
   service posters, black tufted leather foot-spa chairs inside, a steel railing in front, a weathered wooden CASA FIESTA plaque,
   a potted rubber plant, a striped doormat and a big menu board with the real prices (no phone numbers; the parol lanterns of
   the photo are left out, as the game has no Christmas decorations). Tap SPA to see the next treatment, double-tap to book.
   Massages restore health; scrubs, manicures and waxing are grooming: a little Status. */
var SPA={built:false,err:0,sel:0,lastT:-9,
 OPT:[['Foot massage, 60 min',500,'hp',30,0],['Swedish massage, 60 min',500,'hp',35,0],['Hilot (Filipino massage), 60 min',600,'hp',40,0],['Thai massage, 60 min',700,'hp',40,0],['Fiesta combination massage, 60 min',700,'hp',45,0],
  ['Deep tissue massage, 60 min',800,'hp',50,0],['Stone massage, 120 min',1500,'hp',100,0],['Manicure and pedicure',600,'st',0,1],['Foot spa with massage',700,'hp',25,1],['Body scrub with massage',1500,'hp',30,2],['Body scrub with stone massage, 120 min',1800,'hp',60,2],['Chest waxing',900,'st',0,1],['Back waxing',900,'st',0,1]],
 build(){if(this.built)return true;if(typeof RCX==='undefined'||!RCX.built||typeof FRONTS==='undefined'||!FRONTS.built||typeof WILLY==='undefined'||!WILLY.built||typeof HAVA==='undefined'||!HAVA.built)return false;const F=FRONTS;
  const q=ISL.D.pois.find(p=>p.n==='Casa Fiesta');if(!q)return this.built=true;const keep=[WILLY.w,HAVA.w,PLAYA.w,PLAYA.mw].filter(Boolean);let w=null;
  for(const off of [0,12,-12,24,-24,36,-36]){const c=RCX.front(q.x+off,-q.y);if(c&&!keep.some(o=>Math.hypot(o.x-c.x,o.z-c.z)<13)){w=c;break}}if(!w)return this.built=true;this.w=w;
  const g=RCX.grp(w.x,w.z,w.nx,w.nz);g.updateMatrixWorld(true);const b=(a,c,d,col,x,y,z)=>F.box(a,c,d,col,x,y,z,g);
  b(9,3.6,.25,'#f6f6f2',0,1.8,-.4);b(9.6,.12,1.6,'#4aa89a',0,3.35,.5);for(let i=0;i<8;i++)b(.04,.14,1.6,'#e8f2ee',-4.2+i*1.2,3.42,.5);b(9.6,.25,.08,'#f6f6f2',0,3.2,1.3);
  for(const [x,wd] of [[-3,2],[1.6,1.6],[3.6,1.2]]){b(wd,2.4,.05,'#9ab4bc',x,1.5,-.25);b(wd+.1,.06,.08,'#e8e8e8',x,2.72,-.24);b(.06,2.4,.08,'#e8e8e8',x-wd/2,1.5,-.24)}
  b(1.4,2.5,.05,'#3a3a3a',-.6,1.25,-.3);for(const x of [-1,-.2]){b(.7,.5,.6,'#1a1a1c',x,.45,-1);b(.7,.7,.15,'#1a1a1c',x,.95,-1.3);b(.35,.25,.1,'#c08a4a',x,.85,-1.18)}
  const pst=F.tex(64,96,(c,W,H)=>{c.fillStyle='#f2f2ee';c.fillRect(0,0,W,H);c.fillStyle='#5a4a3a';c.font='700 8px Georgia';c.textAlign='center';c.fillText('CASA FIESTA SPA',W/2,10);c.fillText('SERVICES',W/2,20);for(let i=0;i<6;i++){c.fillStyle=['#d8b8a0','#c8a888','#e8c8b0'][i%3];c.fillRect(4+(i%2)*30,26+(i>>1)*22,26,18)}});
  F.plane(.9,1.3,pst,-3.4,1.8,-.2,g);F.plane(.9,1.3,pst,1.6,1.8,-.2,g);
  const mn=F.tex(256,128,(c,W,H)=>{c.fillStyle='#f4ead8';c.fillRect(0,0,W,H);c.fillStyle='#c0603a';c.font='italic 700 22px Georgia';c.textAlign='center';c.fillText('Casa Fiesta Spa',W/2,24);c.font='700 9px system-ui';c.fillStyle='#3a2a1a';c.textAlign='left';
   c.fillText('MASSAGE SERVICE',10,42);c.fillText('BODY GLOW SCRUB',134,42);const L=[['Fiesta Massage','₱700'],['Deep Tissue','₱800'],['Swedish','₱500'],['Hilot','₱600'],['Thai Massage','₱700'],['Foot Massage','₱500'],['Stone Massage','₱1,500']],R=[['Foot Spa','₱700'],['Body Scrub','₱1,500'],['Scrub + Stone','₱1,800'],['Mani & Pedi','₱600'],['BODY WAXING',''],['Chest','₱900'],['Back','₱900']];
   c.font='8px system-ui';L.forEach((r,i)=>{c.fillText(r[0],10,55+i*10);c.fillText(r[1],95,55+i*10)});R.forEach((r,i)=>{c.fillText(r[0],134,55+i*10);c.fillText(r[1],215,55+i*10)})});
  b(.05,1.6,.05,'#888',.2,.8,2.4);b(.05,1.6,.05,'#888',2.4,.8,2.4);F.plane(2.4,1.2,mn,1.3,1.1,2.45,g);
  for(const z of [2.2]){b(8,.05,.05,'#c8ccd0',-.4,1,z);b(8,.05,.05,'#c8ccd0',-.4,.55,z);for(let i=0;i<5;i++)b(.05,1,.05,'#c8ccd0',-4.4+i*2,.5,z)}
  const pl=F.tex(128,48,(c,W,H)=>{c.fillStyle='#5a5448';c.fillRect(0,0,W,H);c.fillStyle='#d8c890';c.font='700 16px Georgia';c.textAlign='center';c.fillText('CASA FIESTA',W/2,22);c.font='8px Georgia';c.fillText('BORACAY ISLAND',W/2,38)});F.plane(1.6,.7,pl,3.6,1.2,-.2,g);
  b(.5,.5,.5,'#9a9a9a',-4,.25,.6);const pt=new THREE.Mesh(new THREE.ConeGeometry(.45,1.3,6),toon({color:'#2e6a3a'}));pt.position.set(-4,1.1,.6);g.add(pt);
  for(let i=0;i<6;i++)b(.25,.01,1,i%2?'#1a1a1a':'#9a9a9a',-1.3+i*.25,.02,.6);b(9.6,.06,2.6,'#f2f2f2',0,.03,1);
  const P=new THREE.Vector3(-.6,0,1);g.localToWorld(P);this.p=P;
  try{if(SHOPLAB.list)SHOPLAB.list.push({x:P.x,z:P.z,n:'Casa Fiesta Spa',ic:'💆',col:'#40c0a0'});MAP.labels.push({n:'💆 Casa Fiesta Spa',x:P.x,z:P.z,shop:1})}catch(e){}
  HINTS.unshift(()=>{if(!this.near())return '';if(NIGHT&&NIGHT.on)return 'Casa Fiesta Spa: closed for the night';const o=this.OPT[this.sel];return 'Casa Fiesta Spa: '+o[0]+', ₱'+o[1].toLocaleString()+(o[3]?', +'+o[3]+' health':'')+(o[4]?', Status +'+o[4]:'')+'. '+(APP||usedTouch?'Tap':'Press E:')+' SPA for the next treatment, double-tap to book'});
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near()&&!(NIGHT&&NIGHT.on)?'SPA':'');return this.built=true},
 near(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return false;const p=player.position;return Math.hypot(p.x-this.p.x,p.z-this.p.z)<3.5},
 use(){if(!this.near()||(typeof NIGHT!=='undefined'&&NIGHT.on))return false;const now=performance.now()/1000,quick=now-this.lastT<.5;this.lastT=now;
  if(!quick){this.sel=(this.sel+1)%this.OPT.length;const o=this.OPT[this.sel];toast(o[0]+' (₱'+o[1].toLocaleString()+(o[3]?', +'+o[3]+' health':'')+(o[4]?', Status +'+o[4]:'')+'). Double-tap SPA to book',2.4);return true}
  this.lastT=-9;const [n,pr,,hp,st]=this.OPT[this.sel];if(CRIME.cash<pr){toast(n+': ₱'+pr.toLocaleString()+'. You can\'t afford it',2);return true}
  addCash(-pr);if(hp){FIGHT.hp=Math.min(100,FIGHT.hp+hp);calmDown()}if(st){try{STATUS.add(st)}catch(e){}}
  toast('Casa Fiesta Spa: '+n+'. You float back out onto the beach. ₱'+pr.toLocaleString()+(hp?', +'+hp+' health. Heat gone, nobody is after you':'')+(st?', Status +'+st:''),3.4);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('spa',e);if(++this.err>5)this.built=true}}}};
/* WATS: Watsons Pharmacy with Icebergs next door (photo): a teal fascia with the white and green shop name and a red cross,
   sunset-painted upper windows, a glass front with shelves of bottles, a sunscreen stand, a surfboard mirror and a white
   lifeguard chair, then Icebergs' red front with a yellow script sign, a "takeout" board and a dessert menu.
   Left out: the ad banner with its people and QR code, and the product brand logos. Tap MEDS or DESSERT to browse, double-tap to buy. */
var WATS={built:false,err:0,
 SH:{MEDS:{sel:0,lastT:-9,who:'Watsons',O:[['Pain relievers',120,15,0],['Rehydration salts',90,10,0],['Aloe after-sun gel',280,10,0],['Sunscreen SPF 50',450,0,1],['First-aid kit',350,40,0]]},
  DESSERT:{sel:0,lastT:-9,who:'Icebergs',O:[['Halo-halo',195,20,0],['Mango sundae',160,15,0],['Chocolate milkshake',180,15,0],['Banana split',220,20,0]]}},
 build(){if(this.built)return true;if(typeof RCX==='undefined'||!RCX.built||typeof FRONTS==='undefined'||!FRONTS.built||typeof SPA==='undefined'||!SPA.built)return false;const F=FRONTS;
  const keep=[WILLY.w,HAVA.w,PLAYA.w,PLAYA.mw,SPA.w].filter(Boolean);let w=null;
  const sw0=SPA.w;if(sw0)for(let k=1;k<=30&&!w;k++){const off=(k%2?1:-1)*Math.ceil(k/2)*12;const c=RCX.front(sw0.px+sw0.tx*off-sw0.nx*6,sw0.pz+sw0.tz*off-sw0.nz*6);if(c&&c.hit<16&&c.nx*sw0.nx+c.nz*sw0.nz>.6&&!((typeof SHOPLAB!=='undefined'&&SHOPLAB.list)||[]).some(o=>Math.hypot(o.x-c.x,o.z-c.z)<11)&&!keep.some(o=>Math.hypot(o.x-c.x,o.z-c.z)<14)){w=c;break}}
  if(!w)return this.built=true;this.w=w;const g=RCX.grp(w.x+w.nx*1.6,w.z+w.nz*1.6,w.nx,w.nz);g.updateMatrixWorld(true);const b=(a,c,d,col,x,y,z)=>F.box(a,c,d,col,x,y,z,g);
  b(14,5.6,1.8,'#f0f0ea',0,2.8,-1.3);
  const fs=F.tex(256,32,(c,W,H)=>{c.fillStyle='#1f8c95';c.fillRect(0,0,W,H);c.font='700 20px system-ui';c.textAlign='left';c.fillStyle='#fff';c.fillText('watsons',40,23);c.fillStyle='#8cc63f';c.fillText('pharmacy',125,23);c.fillStyle='#d83a3a';c.fillRect(222,6,20,20);c.fillStyle='#fff';c.fillRect(229,9,6,14);c.fillRect(225,13,14,6)});
  F.plane(9,1.1,fs,-2.5,4.4,-.1,g);
  const sw=F.tex(128,48,(c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#f6c94a');gr.addColorStop(1,'#e88a2a');c.fillStyle=gr;c.fillRect(0,0,W,H);c.fillStyle='#f05a28';c.beginPath();c.arc(64,48,16,Math.PI,0);c.fill()});
  for(const x of [-5.5,-1.5]) F.plane(3.6,1,sw,x,3.3,-.2,g);
  b(9,.08,.9,'#7fbfb0',-2.5,2.7,.3);
  b(8,2.3,.05,'#a8c4cc',-2.5,1.2,-.22);for(const x of [-6.5,-4.5,-2.5,-.5,1.5])b(.08,2.4,.1,'#ccc',x,1.2,-.2);
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)b(.15,.3,.15,['#e05050','#5080e0','#f0f0f0','#60c060','#f0c040'][(i+j)%5],-6+j*.35,.4+i*.45,-.6);
  b(1.2,.9,.5,'#f2e040',-.6,.45,.5);for(let i=0;i<6;i++)b(.12,.3,.12,['#f0a020','#20a0d0','#f0e050'][i%3],-1.05+i*.18,1.05,.5);
  const sb=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.06,12),toon({color:'#e8e070'}));sb.scale.set(1,1,3);sb.rotation.x=Math.PI/2;sb.position.set(1.1,1.1,.4);g.add(sb);
  b(.06,1.3,.06,'#fff',2,.65,.6);b(.06,1.3,.06,'#fff',2.7,.65,.6);b(.8,.06,.6,'#fff',2.35,.9,.6);b(.8,.6,.06,'#fff',2.35,1.3,.3);
  b(5,3.2,.1,'#d8584a',4.6,1.6,-.25);b(5,.4,.9,'#e8e0d0',4.6,3.4,.2);
  const ic=F.tex(128,48,(c,W,H)=>{c.clearRect(0,0,W,H);c.font='italic 900 30px Georgia';c.textAlign='center';c.lineWidth=6;c.strokeStyle='#c8202a';c.strokeText('icebergs',W/2,34);c.fillStyle='#f8d030';c.fillText('icebergs',W/2,34)});
  F.plane(3.4,1.3,ic,4.8,4.3,-.1,g);
  const tk=F.tex(96,24,(c,W,H)=>{c.fillStyle='#2a2a2a';c.fillRect(0,0,W,H);c.fillStyle='#f0c030';c.font='700 16px system-ui';c.textAlign='center';c.fillText('takeout',W/2,18)});F.plane(1.6,.4,tk,3.4,2.9,-.15,g);
  const mn=F.tex(64,96,(c,W,H)=>{c.fillStyle='#fff8ee';c.fillRect(0,0,W,H);c.fillStyle='#c8202a';c.font='700 8px system-ui';c.textAlign='center';c.fillText('ICEBERGS',W/2,10);for(let i=0;i<12;i++){c.fillStyle=['#a06030','#e0a040','#9060a0','#f0d0a0'][i%4];c.fillRect(6+(i%3)*18,16+(i/3|0)*19,14,14)}});
  b(.05,1.2,.05,'#888',3.6,.6,1.3);F.plane(1,1.5,mn,3.6,1.1,1.35,g);
  try{const v=new THREE.Vector3(),own=new Set();g.traverse(o=>own.add(o));const inb=()=>{const dx=v.x-w.x,dz=v.z-w.z,al=dx*w.tx+dz*w.tz,ou=dx*w.nx+dz*w.nz;return Math.abs(al)<8&&ou>-2&&ou<5&&v.y>.8&&v.y<6.5};
   scene.traverse(o=>{if(!o.isMesh||own.has(o)||o.userData.chunked||!o.material||!o.material.map||!o.geometry||!o.geometry.attributes.position||!o.geometry.attributes.position.array.length)return;const ps=o.geometry.attributes.position,ix=o.geometry.index;o.updateMatrixWorld(true);
    if(ps.count<=8){o.getWorldPosition(v);if(inb())o.visible=false;return}
    const n=ix?ix.count:ps.count,id=k=>ix?ix.getX(k):k;let ch=0;for(let t=0;t<n;t+=3){let all=true;for(let q=0;q<3&&all;q++){v.fromBufferAttribute(ps,id(t+q)).applyMatrix4(o.matrixWorld);all=inb()}if(all){if(ix)for(let q=0;q<3;q++)ix.setX(t+q,0);else for(let q=0;q<3;q++)ps.setY(id(t+q),-200);ch=1}}if(ch&&ix)ix.needsUpdate=true;else if(ch){ps.needsUpdate=true;o.geometry.computeBoundingSphere()}})}catch(e){console.warn('wats sign',e)}
  const P=new THREE.Vector3(-1.5,0,1.2),Q=new THREE.Vector3(5.2,0,1.2);g.localToWorld(P);g.localToWorld(Q);this.p={MEDS:P,DESSERT:Q};
  try{if(SHOPLAB.list){SHOPLAB.list.push({x:P.x,z:P.z,n:'Watsons',ic:'💊',col:'#1f8c95'});SHOPLAB.list.push({x:Q.x,z:Q.z,n:'Icebergs',ic:'🍨',col:'#c8202a'})}MAP.labels.push({n:'💊 Watsons',x:P.x,z:P.z,shop:1},{n:'🍨 Icebergs',x:Q.x,z:Q.z,shop:1})}catch(e){}
  const lab=k=>{const s=this.SH[k],o=s.O[s.sel];return o[0]+', ₱'+o[1]+(o[2]?', +'+o[2]+' health':'')+(o[3]?', Status +'+o[3]:'')};
  HINTS.unshift(()=>{const k=this.at();if(!k)return '';return this.SH[k].who+': '+lab(k)+'. '+(APP||usedTouch?'Tap':'Press E:')+' '+k+' for the next item, double-tap to buy'});
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.at()||'');this.lab=lab;return this.built=true},
 at(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return '';const p=player.position;for(const k in this.p)if(Math.hypot(p.x-this.p[k].x,p.z-this.p[k].z)<2.6)return k;return ''},
 use(){const k=this.at();if(!k)return false;const s=this.SH[k],now=performance.now()/1000,quick=now-s.lastT<.5;s.lastT=now;
  if(!quick){s.sel=(s.sel+1)%s.O.length;toast(s.who+': '+this.lab(k)+'. Double-tap '+k+' to buy',2.4);return true}
  s.lastT=-9;const [n,pr,hp,st]=s.O[s.sel];if(CRIME.cash<pr){toast(n+': ₱'+pr+'. You can\'t afford it',2);return true}
  addCash(-pr);if(hp)FIGHT.hp=Math.min(100,FIGHT.hp+hp);if(st){try{STATUS.add(st)}catch(e){}}
  toast(s.who+': '+n+'. ₱'+pr+(hp?', +'+hp+' health':'')+(st?', Status +'+st:''),3);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('wats',e);if(++this.err>5)this.built=true}}}};
/* TAPA: Tapa King and Cha Tuk Chak, next to Watsons on White Beach (photo): Tapa King's maroon fascia with white serif lettering, wooden ceiling slats, a dark glass front and a white railing with wooden diagonals, a menu stand; Cha Tuk Chak's stone-framed front with a wood-grain sign, an order window and an open folding door. Left out: the brand mascot statue and logos. */
var TAPA={built:false,err:0,
 SH:{TAPA:{sel:0,lastT:-9,who:'Tapa King',O:[['Tapsilog (beef tapa, garlic rice, egg)',295,35,0],['Tocilog (sweet pork, rice, egg)',265,30,0],['Longsilog (sausage, rice, egg)',255,30,0],['Bangsilog (milkfish, rice, egg)',285,30,0],['Tapa King family platter',890,70,1]]},
  MILKTEA:{sel:0,lastT:-9,who:'Cha Tuk Chak',O:[['Thai milk tea',130,10,0],['Thai green milk tea',140,10,0],['Pistachio chocolate royale',190,15,1],['Mango sticky rice',180,20,0],['Butterfly pea lemonade',150,10,0]]}},
 build(){if(this.built)return true;if(typeof RCX==='undefined'||!RCX.built||typeof FRONTS==='undefined'||!FRONTS.built||typeof WATS==='undefined'||!WATS.built)return false;const F=FRONTS;
  let w=null;
  const sw0=WATS.w;if(sw0)for(const off of [14.5,-14.5,26,-26]){const c=RCX.front(sw0.x+sw0.tx*off-sw0.nx*2,sw0.z+sw0.tz*off-sw0.nz*2);if(c&&c.hit<16&&c.nx*sw0.nx+c.nz*sw0.nz>.6&&Math.hypot(c.x-sw0.x,c.z-sw0.z)>11){w=c;break}}if(!w)return this.built=true;this.w=w;const g=RCX.grp(w.x+w.nx*1.6,w.z+w.nz*1.6,w.nx,w.nz);g.updateMatrixWorld(true);const b=(a,c,d,col,x,y,z)=>F.box(a,c,d,col,x,y,z,g);
  b(14,5.6,1.8,'#f2f2ee',0,2.8,-1.3);
  const tk=F.tex(256,64,(c,W,H)=>{c.fillStyle='#8e1e26';c.fillRect(0,0,W,H);c.font='900 34px Georgia';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#3a0a0e';c.strokeText('Tapa King',W/2,44);c.fillStyle='#f4f0ea';c.fillText('Tapa King',W/2,44)});
  b(6.6,1.6,.4,'#8e1e26',-3.4,4.3,0);F.plane(6.4,1.5,tk,-3.4,4.3,.22,g);b(6.4,.1,1.4,'#e8e4dc',-3.4,3.4,.6);for(const x of [-5.2,-3.4,-1.6])b(.25,.12,1.4,'#b88a4a',x,3.3,.6);
  b(5.6,2.9,.06,'#2a3036',-3.6,1.6,-.36);b(5.4,2.7,.05,'#7a96a4',-3.6,1.6,-.32);
  b(3.2,.9,.1,'#f6f6f2',-2.6,.6,1);b(.15,.9,.1,'#f6f6f2',-4.15,.6,1);b(.15,.9,.1,'#f6f6f2',-1.05,.6,1);for(const y of [.4,.75])b(3,.05,.05,'#b88a4a',-2.6,y,1.05);
  const mt=F.tex(48,80,(c,W,H)=>{c.fillStyle='#f4ead6';c.fillRect(0,0,W,H);c.fillStyle='#8e1e26';c.font='700 7px system-ui';c.textAlign='center';c.fillText('Tapa King',W/2,9);c.fillStyle='#5a4030';for(let i=0;i<10;i++)c.fillRect(6,16+i*6,36,2)});
  b(.05,1.3,.05,'#8a6a4a',-6,.65,1.4);F.plane(.8,1.3,mt,-6,1,1.45,g);
  b(.5,5,1.2,'#d8ccb4',.25,2.5,-.2);b(6.4,.5,1,'#d8ccb4',3.6,5.2,-.2);b(.6,5,1.2,'#d8ccb4',6.8,2.5,-.2);
  const ck=F.tex(256,48,(c,W,H)=>{c.fillStyle='#a88a68';c.fillRect(0,0,W,H);for(let x=0;x<W;x+=6){c.fillStyle='rgba(60,40,20,.15)';c.fillRect(x,0,2,H)}c.fillStyle='#fff';c.font='300 26px system-ui';c.textAlign='center';c.fillText('CHA TUK CHAK',W/2,33)});
  b(6.2,1.4,.3,'#a88a68',3.6,4.2,0);F.plane(6,1.3,ck,3.6,4.2,.17,g);
  b(3.4,1.5,.05,'#7a96a4',2.4,2.4,-.3);b(3.4,1.1,.2,'#c8b494',2.4,.9,-.2);b(3.4,.08,.4,'#eee',2.4,1.5,0);b(1.6,3,.05,'#e8d8b8',5.2,1.5,-.5);b(.06,3,.6,'#ddd',6,1.5,.1);
  const tb=new THREE.Mesh(new THREE.CylinderGeometry(.09,.07,.25,8),toon({color:'#c89058'}));tb.position.set(2.4,1.68,0);g.add(tb);
  {const sd=(WATS.w.x-w.x)*w.tx+(WATS.w.z-w.z)*w.tz;if(sd<0)for(const o of g.children)o.position.x=-o.position.x}const sg=((WATS.w.x-w.x)*w.tx+(WATS.w.z-w.z)*w.tz)<0?-1:1;
  const P=new THREE.Vector3(-3.4*sg,0,1.8),Q=new THREE.Vector3(3*sg,0,1.4);g.localToWorld(P);g.localToWorld(Q);this.p={TAPA:P,MILKTEA:Q};
  try{if(SHOPLAB.list){SHOPLAB.list.push({x:P.x,z:P.z,n:'Tapa King',ic:'🍳',col:'#8e1e26'});SHOPLAB.list.push({x:Q.x,z:Q.z,n:'Cha Tuk Chak',ic:'🧋',col:'#a88a68'})}MAP.labels.push({n:'🍳 Tapa King',x:P.x,z:P.z,shop:1},{n:'🧋 Cha Tuk Chak',x:Q.x,z:Q.z,shop:1})}catch(e){}
  const lab=k=>{const s=this.SH[k],o=s.O[s.sel];return o[0]+', ₱'+o[1]+(o[2]?', +'+o[2]+' health':'')+(o[3]?', Status +'+o[3]:'')};
  HINTS.unshift(()=>{const k=this.at();if(!k)return '';return this.SH[k].who+': '+lab(k)+'. '+(APP||usedTouch?'Tap':'Press E:')+' '+k+' for the next item, double-tap to buy'});
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.at()||'');this.lab=lab;return this.built=true},
 at(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return '';const p=player.position;for(const k in this.p)if(Math.hypot(p.x-this.p[k].x,p.z-this.p[k].z)<2.6)return k;return ''},
 use(){const k=this.at();if(!k)return false;const s=this.SH[k],now=performance.now()/1000,quick=now-s.lastT<.5;s.lastT=now;
  if(!quick){s.sel=(s.sel+1)%s.O.length;toast(s.who+': '+this.lab(k)+'. Double-tap '+k+' to buy',2.4);return true}
  s.lastT=-9;const [n,pr,hp,st]=s.O[s.sel];if(CRIME.cash<pr){toast(n+': ₱'+pr+'. You can\'t afford it',2);return true}
  addCash(-pr);if(hp)FIGHT.hp=Math.min(100,FIGHT.hp+hp);if(st){try{STATUS.add(st)}catch(e){}}
  toast(s.who+': '+n+'. ₱'+pr+(hp?', +'+hp+' health':'')+(st?', Status +'+st:''),3);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('tapa',e);if(++this.err>5)this.built=true}}}};
