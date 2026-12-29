// The tattoo, hair-braiding and henna stalls.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1870 TATTOO
/* TATTOO: a tattoo stall at Chukista Ink (Station 2, next to Exit Brew), after a photo: the PERMANENT TATTOO / HENNA TATTOO
   board, a gumball machine on a rusty stool ("MYSTERY TATTOO FOR ONLY 1000"), and the next stall's dry bags, straw beach bags
   and hats. Tap MYSTERY TATTOO (₱1,000): the machine drops a capsule and the artist inks a random design on your forearm. It
   stays on whatever you wear (PL3D.tat). */
var TATTOO={built:false,err:0,PRICE:1000,
 /* the tattoo shops' full menu (from a shop poster): big pieces cost more and lift your Status more */
 SD(){if(this._sd)return this._sd;const k=(n,c,pr,st,where,big)=>({n,pr,st,where,p:big?[[-.2,.06,.12,c],[-.28,.09,.12,c],[-.36,.06,.12,c],[-.44,.05,.11,c]]:[[-.27,.05,.07,c],[-.33,.03,.05,c]]});
  return this._sd=[k('a samurai mask sleeve','#1d2230',9000,6,'whole arm',1),k('a Polynesian tribal sleeve','#14161c',8000,6,'whole arm',1),k('a dragon wrapped round the arm','#1d2a3a',7500,5,'arm',1),
   k('a lion head','#2a2a30',6000,5,'shoulder',1),k('a phoenix in flames','#3a1a12',5500,4,'shoulder',1),k('a compass and rose','#1d2230',4500,4,'upper arm',1),k('a tribal shoulder piece','#14161c',4000,3,'shoulder',1),
   k('a lotus down the spine','#2a2a30',3500,3,'back',0),k('a koi fish','#c05a2a',3500,3,'calf',0),k('flowers on the hip','#3a2a3a',3000,3,'hip',0),k('a vine of butterflies','#1d2230',2500,2,'back',0),k('a fairy','#1d2230',2000,2,'wrist',0),
   k('a little snake','#1d2230',1500,1,'wrist',0),k('a dandelion blowing away','#2a2a30',1500,1,'wrist',0),k('a feather and birds','#1d2230',1500,1,'shoulder blade',0),k('a cartoon character','#2a5ab8',2000,1,'calf',0),k('a lower-back tribal','#14161c',2000,1,'lower back',0)].concat(this.D.map(d=>Object.assign({},d,{pr:2500,st:2})))},
 D:[{n:'a tribal band',p:[[-.22,.05,.11,'#1d2230'],[-.3,.03,.11,'#1d2230'],[-.38,.05,.11,'#1d2230']]},
  {n:'an anchor',p:[[-.3,.16,.018,'#1d2a3a'],[-.24,.012,.06,'#1d2a3a'],[-.38,.018,.07,'#1d2a3a']]},
  {n:'a red rose',p:[[-.28,.06,.05,'#c0283a'],[-.35,.08,.015,'#2a6a2a'],[-.33,.02,.04,'#2a6a2a']]},
  {n:'a sea turtle',p:[[-.3,.07,.06,'#1f5a4a'],[-.25,.03,.025,'#1f5a4a'],[-.3,.02,.09,'#1f5a4a']]},
  {n:'a heart with MOM',p:[[-.29,.06,.06,'#c0283a'],[-.36,.02,.08,'#1d2230']]},
  {n:'a sunset palm',p:[[-.27,.05,.07,'#e8702a'],[-.33,.1,.012,'#3a2a1e'],[-.29,.012,.06,'#2a6a2a']]},
  {n:'a shark',p:[[-.3,.035,.09,'#3a4a5a'],[-.27,.03,.02,'#3a4a5a']]},
  {n:'"BORACY" (spelled wrong)',p:[[-.31,.03,.085,'#1d2230'],[-.36,.008,.09,'#1d2230']]}],
 build(){if(this.built)return true;if(typeof RCX==='undefined'||!RCX.built||typeof FRONTS==='undefined'||!FRONTS.built)return false;const F=FRONTS,pois=ISL.D.pois;
  const q=pois.find(p=>p.n==='Chukista Ink');let w=q&&RCX.front(q.x,-q.y);if(!w)return this.built=true;
  /* keep clear of the Exit Brew stall: slide along the front away from Red Coconut */
  let tx=w.nz,tz=-w.nx;if(RCX.rw&&((RCX.rw.x-w.x)*tx+(RCX.rw.z-w.z)*tz)>0){tx=-tx;tz=-tz}const ew=RCX.ew||RCX.bw;
  let off=0;if(ew){while(off<14&&Math.hypot(w.x+tx*off-ew.x,w.z+tz*off-ew.z)<5.5)off+=.5}
  const x=w.x+tx*off,z=w.z+tz*off;this.w={x,z,nx:w.nx,nz:w.nz};const g=RCX.grp(x,z,w.nx,w.nz);this.g=g;const s=Math.sign(tx*w.nz-tz*w.nx)||1;
  /* the dark doorway and the blue tarp */
  F.box(3.4,2.6,.1,'#141518',0,1.3,.05,g);F.box(1.2,2.4,.05,'#1f3f86',-2.2*s,1.2,.2,g);
  /* the board */
  const bt=F.tex(256,600,(c,W,H)=>{c.fillStyle='#c9d6e6';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.fillRect(8,540,W-16,56);c.fillStyle='#b8f04a';c.fillRect(8,40,W-16,70);
   c.fillStyle='#8a96a6';c.font='20px Georgia';c.textAlign='center';c.fillText('INQUIRE  INSIDE',W/2,28);c.fillStyle='#2a2418';c.font='bold 22px Georgia';c.fillText('PERMANENT',W/2,64);c.font='900 38px Georgia';c.fillText('TATTOO',W/2,102);
   const R=()=>Math.random();for(let r=0;r<3;r++)for(let k=0;k<5;k++){c.fillStyle=['#7a7470','#5a5552','#9a8a80','#6a6a72'][(r+k)%4];c.fillRect(10+k*47,118+r*58,44,54);c.strokeStyle='#2a2622';c.lineWidth=2;c.beginPath();for(let n=0;n<4;n++){c.moveTo(14+k*47+R()*36,122+r*58+R()*46);c.lineTo(14+k*47+R()*36,122+r*58+R()*46)}c.stroke()}
   c.fillStyle='#b8f04a';c.fillRect(8,296,W-16,26);c.fillStyle='#2a2418';c.font='bold 22px Georgia';c.fillText('HENNA',W/2,317);c.fillStyle='#b8f04a';c.fillRect(W/2-22,322,44,216);c.fillStyle='#2a2418';c.font='900 30px Georgia';
   'TATTOO'.split('').forEach((ch,i)=>c.fillText(ch,W/2,352+i*34));for(let r=0;r<5;r++)for(const k of [0,1,3,4]){c.fillStyle=['#d6d2ce','#b8b2ae','#8a8480'][(r+k)%3];c.fillRect(10+k*47-(k>2?-2:0),326+r*42,44,38)}});
  F.box(1,2.35,.05,'#eaeaea',.2*s,1.18,.9,g);F.plane(.96,2.3,bt,.2*s,1.18,.93,g);
  /* the gumball machine on a rusty stool, with its sign */
  const gx=1.05*s;F.box(.05,.75,.05,'#8a8a84',gx,.37,.95,g);F.box(.5,.03,.5,'#7a7a74',gx,.76,.95,g);const ring=new THREE.Mesh(new THREE.TorusGeometry(.22,.015,6,16),toon({color:'#7a6a5a'}));ring.rotation.x=Math.PI/2;ring.position.set(gx,.3,.95);g.add(ring);
  F.box(.24,.12,.24,'#5a5a5a',gx,.84,.95,g);const gl=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),new THREE.MeshLambertMaterial({color:'#dfe8ee',transparent:true,opacity:.35}));gl.position.set(gx,1.08,.95);g.add(gl);
  for(let i=0;i<10;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.04,6,5),toon({color:'#f4f4f2'}));b.position.set(gx+(Math.random()-.5)*.22,.96+Math.random()*.1,.95+(Math.random()-.5)*.22);g.add(b)}
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.06,10),toon({color:'#6a6e72'}));cap.position.set(gx,1.3,.95);g.add(cap);
  const st=F.tex(192,128,(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.strokeStyle='#888';c.lineWidth=4;c.strokeRect(2,2,W-4,H-4);c.fillStyle='#1a1a1a';c.font='bold 24px system-ui';c.textAlign='center';c.fillText('MYSTERY TATTOO',W/2,36);c.fillText('FOR ONLY',W/2,66);c.fillStyle='#d02a2a';c.font='900 34px system-ui';c.fillText('1000',W/2,108)});
  F.plane(.36,.24,st,gx,.92,1.09,g);
  /* the bag stall next door */
  const bx=2.2*s;F.box(.05,2.4,.05,'#c8b89a',bx+.6*s,1.2,1.1,g);F.box(1.5,.05,.05,'#c8b89a',bx,2.2,1.1,g);
  const dry=F.tex(128,192,(c,W,H)=>{c.fillStyle='#f6d020';c.fillRect(0,0,W,H);c.fillStyle='#1a1a1a';c.font='bold 26px system-ui';c.textAlign='center';c.fillText('DRY',W/2,70);c.fillText('BAG',W/2,100);c.font='900 44px system-ui';c.fillText('15',W/2,160)});
  F.box(.42,.6,.2,'#f6d020',bx-.45*s,1.8,1.12,g);F.plane(.4,.58,dry,bx-.45*s,1.8,1.23,g);
  const straw=(x,y,col,str)=>{const t=F.tex(64,64,(c,W,H)=>{c.fillStyle=col;c.fillRect(0,0,W,H);if(str){c.fillStyle=str;for(let i=0;i<4;i++)c.fillRect(0,i*16+4,W,7)}else{c.strokeStyle='rgba(120,90,50,.4)';for(let i=0;i<W;i+=4){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.stroke()}}});
   const m=new THREE.Mesh(B(.5,.45,.2),new THREE.MeshLambertMaterial({map:t}));m.position.set(x,y,1.12);g.add(m);F.box(.04,.25,.03,'#8a5a32',x-.12,y+.32,1.12,g);F.box(.04,.25,.03,'#8a5a32',x+.12,y+.32,1.12,g)};
  straw(bx+.1*s,1.4,'#e8d8a8',null);straw(bx+.55*s,1.05,'#f4f0e8','#e88aa0');straw(bx-.1*s,.95,'#e8d8a8','#f4f0e8');
  F.box(.45,.35,.35,'#f0c8d8',bx+.4*s,.17,1.5,g);const hat=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.03,14),toon({color:'#b08a60'}));hat.position.set(bx+.4*s,.38,1.5);g.add(hat);const crown=new THREE.Mesh(new THREE.CylinderGeometry(.13,.15,.14,10),toon({color:'#b08a60'}));crown.position.set(bx+.4*s,.46,1.5);g.add(crown);
  this.machine=new THREE.Vector3();gl.getWorldPosition(this.machine);
  try{this.shopsBuild()}catch(e){console.warn('tattoo shops',e)}
  HINTS.unshift(()=>{const q=this.shopNear();if(!q)return '';const d=this.SD()[this.pick%this.SD().length];return q.n+': '+(APP||usedTouch?'Tap':'Press E')+' to get '+d.n+' (₱'+(d.pr||this.SHOP_PRICE).toLocaleString()+', Status +'+(d.st||2)+'). Tap again within 3 s for the next design'});
  USES.unshift(()=>{const q=this.shopNear();if(!q)return false;const now=performance.now();if(now-this.pickT<3000){this.pick++;this.pickT=now;toast('Next design: '+this.SD()[this.pick%this.SD().length].n+'. Wait 3 s and tap to get it',2.6);return true}this.pickT=now;
   const d=this.SD()[this.pick%this.SD().length];const pr=d.pr||this.SHOP_PRICE;if(CRIME.cash<pr){toast(d.n+': ₱'+pr.toLocaleString()+'. You can\'t afford it',2);return true}addCash(-pr);PL3D.tat=d;disguise(d.st||2);try{CLOTHES.rebuild()}catch(e){}toast('You go inside '+q.n+'. An hour of buzzing later: '+d.n+' on your '+(d.where||'forearm')+'. ₱'+pr.toLocaleString()+', Status +'+(d.st||2),4);return true});
  if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.shopNear()?'TATTOO':'');
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near()?'TATTOO':'');return this.built=true},
 /* the tattoo shops of the map: stand at the door to pick a design (tap again for the next one), then hold on it to have it done */
 SHOP_PRICE:2500,shops:[],pick:0,pickT:0,
 shopsBuild(){const F=FRONTS;for(const p of ISL.D.pois){if(!/tattoo|\bink\b|inks\b/i.test(p.n))continue;const x=p.x,z=-p.y;if(Math.abs(x)>3000)continue;let w=null;try{w=RCX.front(x,z)}catch(e){}
   if(!w||Math.hypot(w.x-x,w.z-z)>40)continue;if(this.shops.some(q=>Math.hypot(q.x-w.x,q.z-w.z)<6))continue;const g=RCX.grp(w.x,w.z,w.nx,w.nz);
   const t=F.tex(256,64,(c,W,H)=>{c.fillStyle='#111';c.fillRect(0,0,W,H);c.fillStyle='#e8e2d0';c.font='bold 22px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(p.n.replace(/ Boracay| Studio| and Body Piercing| & Body Piercing/g,'').slice(0,22),W/2,H/2)});
   F.box(2.4,.62,.06,'#111',0,2.75,.12,g);F.plane(2.3,.56,t,0,2.75,.16,g);this.shops.push({x:w.x+w.nx*1.2,z:w.z+w.nz*1.2,n:p.n})}},
 shopNear(){if(car.driving||MODE||CRIME.state||where!=='island')return null;const p=player.position;for(const q of this.shops)if(Math.hypot(p.x-q.x,p.z-q.z)<2.4)return q;return null},
 near(){if(!this.machine||car.driving||MODE||CRIME.state||where!=='island')return false;const p=player.position;return Math.hypot(p.x-this.machine.x,p.z-this.machine.z)<2.6},
 hint(){return this.near()?'Tattoo stall: '+(APP||usedTouch?'Tap':'Press E:')+' MYSTERY TATTOO (₱'+this.PRICE.toLocaleString()+'). You get whatever comes out of the machine':''},
 use(){if(!this.near())return false;if(CRIME.cash<this.PRICE){toast('Mystery tattoo: ₱'+this.PRICE.toLocaleString()+'. You can\'t afford it',2);return true}
  addCash(-this.PRICE);let i;do{i=Math.floor(Math.random()*this.D.length)}while(this.D.length>1&&PL3D.tat&&PL3D.tat.n===this.D[i].n);const d=this.D[i];PL3D.tat=d;disguise(3);
  try{CLOTHES.rebuild()}catch(e){}toast('*clunk* The capsule says: '+d.n+'. Twenty minutes and a lot of buzzing later, it\'s on your forearm for good',4.5);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('tattoo',e);if(++this.err>5)this.built=true}}}};
//@@ 2170 BRAID
/* BRAID: a hair-braiding stall on the sand by the souvenir arcade (photo): a tall white HAIRBRAID poster on two stakes with a grid of
   braid styles, a braider standing behind a customer on a plastic stool, a chair, and a blue island-hopping tour board beside it.
   No real names, phone numbers or faces: the poster shows drawn braid patterns. Tap BRAID: ₱800, a new look (Heat lost). */
var BRAID={built:false,err:0,PRICE:800,STY:[['Two Dutch braids',600,1],['Fishtail',600,1],['Cornrows',800,2],['Box braids',1200,3],['Zigzag cornrows',1000,2],['Heart braid',900,2],['Crown braid',900,2],['Coloured box braids',1500,4],['Braids with beads',1300,3],['Full-head cornrows with a bun',1600,4]],sel:0,lastT:-9,
 build(){if(this.built)return true;if(typeof SOUVENIR==='undefined'||!SOUVENIR.built)return false;const w=SOUVENIR.w;if(!w)return this.built=true;const F=FRONTS;
  const ux=w.nz,uz=-w.nx,x=w.x+ux*-10+w.nx*4,z=w.z+uz*-10+w.nz*4;const g=RCX.grp(x,z,w.nx,w.nz);g.updateMatrixWorld(true);const b=(a,c,d,col,X,Y,Z)=>F.box(a,c,d,col,X,Y,Z,g);
  const po=F.tex(128,192,(c,W,H)=>{c.fillStyle='#fbfbf8';c.fillRect(0,0,W,H);c.strokeStyle='#c03030';c.strokeRect(3,3,W-6,H-6);c.fillStyle='#222';c.font='900 19px Impact,system-ui';c.textAlign='center';c.fillText('HAIRBRAID',W/2,24);
   const hc=['#1b1410','#3a2414','#d8b060','#1b1410','#8a5a2a','#1b1410'];for(let r=0;r<6;r++)for(let k=0;k<5;k++){const X=8+k*23,Y=34+r*25;c.fillStyle=['#d8e4ec','#ece0d4','#dfe8d8'][(r+k)%3];c.fillRect(X,Y,21,23);c.fillStyle=hc[(r*5+k)%6];c.beginPath();c.ellipse(X+10.5,Y+11,8,9,0,0,7);c.fill();
    c.strokeStyle=(r+k)%4===0?'#e0489a':'rgba(255,255,255,.55)';c.lineWidth=1;for(let s=-2;s<=2;s++){c.beginPath();for(let t=0;t<8;t++){const yy=Y+4+t*2.2;c.lineTo(X+10.5+s*2.8+(t%2?1:-1),yy)}c.stroke()}}});
  b(.08,2.6,.08,'#a8875a',-.65,1.3,0);b(.08,2.6,.08,'#a8875a',.65,1.3,0);F.plane(1.5,2.2,po,0,1.6,.06,g);
  const tb=F.tex(128,160,(c,W,H)=>{c.fillStyle='#1f3a7a';c.fillRect(0,0,W,H);c.fillStyle='#d8ecf6';c.fillRect(6,6,W-12,H-12);c.fillStyle='#c0302a';c.font='900 14px system-ui';c.textAlign='center';c.fillText('ISLAND HOPPING',W/2,22);
   for(let i=0;i<6;i++){const X=10+(i%2)*56,Y=30+(i/2|0)*40;c.fillStyle='#3aa0d0';c.fillRect(X,Y,52,34);c.fillStyle='#f4f4f2';c.fillRect(X+8,Y+20,36,6)}c.fillStyle='#c0302a';c.font='700 9px system-ui';c.fillText('ATV · KAYAK · CLIFF DIVING',W/2,H-10)});
  F.plane(1.6,2,tb,1.6,1.2,-.1,g);
  try{const br=personModel({skin:'#c98e62',top:'#7a5ab8',topKind:'tee',bottom:'#e8b8c8',bottomKind:'long',hair:'#121010'});br.g.position.set(-1.9,0,-.4);br.g.rotation.y=Math.PI*.5;g.add(br.g);if(br.arms)for(const a of br.arms)a.rotation.x=-1.2;
   const cu=personModel({skin:'#c98e62',top:'#f4f2ec',topKind:'tank',bottom:'#1b1b1b',bottomKind:'shorts',hair:'#121010'});cu.g.position.set(-1.2,.2,-.4);cu.g.rotation.y=Math.PI*.5;if(cu.legs)for(const l of cu.legs)l.rotation.x=-1.5;g.add(cu.g);this.ppl=[br.g,cu.g]}catch(e){}
  b(.45,.4,.45,'#3a2a24',-1.2,.2,-.4);b(.5,.05,.5,'#f2f2ee',-2.6,.45,-1);b(.5,.5,.05,'#f2f2ee',-2.6,.7,-1.25);
  const P=new THREE.Vector3(-.5,0,1.4);g.localToWorld(P);this.p=P;
  HINTS.unshift(()=>this.near()?(NIGHT&&NIGHT.on?'Hair braiding: closed for the night':'Hair braiding: '+this.STY[this.sel][0]+', ₱'+this.STY[this.sel][1].toLocaleString()+', Status +'+this.STY[this.sel][2]+'. '+(APP||usedTouch?'Tap':'Press E to')+' BRAID to see the next style; double-tap to sit down'):'');
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near()&&!(NIGHT&&NIGHT.on)?'BRAID':'');return this.built=true},
 near(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return false;const p=player.position;return Math.hypot(p.x-this.p.x,p.z-this.p.z)<3.5},
 use(){if(!this.near()||(typeof NIGHT!=='undefined'&&NIGHT.on))return false;const now=performance.now()/1000,quick=now-this.lastT<.5;this.lastT=now;
  if(!quick){this.sel=(this.sel+1)%this.STY.length;const q=this.STY[this.sel];toast('Hair braiding: '+q[0]+' (₱'+q[1].toLocaleString()+', Status +'+q[2]+'). Double-tap BRAID to get it',2.4);return true}
  this.lastT=-9;const [n,pr,st]=this.STY[this.sel];if(CRIME.cash<pr){toast('Hair braiding: '+n+' is ₱'+pr.toLocaleString()+'. You can\'t afford it',2);return true}
  addCash(-pr);disguise(st);toast('You sit on the little stool for an hour. '+n+', done! ₱'+pr.toLocaleString()+'. Status +'+st,3.4);
  return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('braid',e);if(++this.err>5)this.built=true}}
  if(this.ppl){const v=!(typeof NIGHT!=='undefined'&&NIGHT.on);for(const q of this.ppl)q.visible=v}}};
//@@ 2190 HENNA
/* HENNA: a henna and tattoo stall beside the hair braiding (photo): a tall black poster on stakes, TEMPORARY HENNA TATTOO /
   PERMANENT TATTOO with a Korean and a Chinese line (henna lasts two weeks), a grid of designs: sleeves, tribal, lion, dragon,
   phoenix, lotus, butterflies, henna hands; white plastic chairs and a tour-photo banner behind. Tap HENNA to see the next
   design, double-tap to get it. Henna: brown, cheap, Status +1, fades after a while. Permanent: inked, ₱2,500, Status +3. */
var HENNA={built:false,err:0,sel:0,lastT:-9,fadeT:0,
 OPT:[['Henna lotus','#7a3a1a',500,1,0],['Henna hand flowers','#7a3a1a',500,1,0],['Henna butterflies','#7a3a1a',500,1,0],['Henna fairy','#7a3a1a',600,1,0],['Henna tribal band','#7a3a1a',600,1,0],
  ['Permanent tribal sleeve','#1d2230',2500,3,1],['Permanent lion','#1d2230',2500,3,1],['Permanent dragon','#1d2a3a',2500,3,1],['Permanent phoenix','#3a1a1a',2500,3,1],['Permanent compass','#1d2230',2500,3,1]],
 des(o){const c=o[1];return {n:o[0].replace(/^(Henna|Permanent) /,'a ').replace('a hand','hand'),henna:!o[4],p:[[-.22,.05,.11,c],[-.3,.08,.06,c],[-.38,.04,.1,c]]}},
 build(){if(this.built)return true;if(typeof BRAID==='undefined'||!BRAID.built||!BRAID.p)return false;const w=SOUVENIR.w,F=FRONTS;const ux=w.nz,uz=-w.nx,x=BRAID.p.x+ux*-5,z=BRAID.p.z+uz*-5;const g=RCX.grp(x,z,w.nx,w.nz);g.updateMatrixWorld(true);const b=(a,c,d,col,X,Y,Z)=>F.box(a,c,d,col,X,Y,Z,g);
  const po=F.tex(128,224,(c,W,H)=>{c.fillStyle='#1a1a1a';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='900 10px system-ui';c.textAlign='center';c.fillText('TEMPORARY HENNA TATTOO',W/2,14);c.font='900 12px system-ui';c.fillText('PERMANENT TATTOO',W/2,28);c.font='9px system-ui';c.fillText('헤나 문신 2주 유지   指甲花紋身 保持兩周',W/2,41);
   for(let r=0;r<8;r++)for(let k=0;k<5;k++){const X=6+k*23.5,Y=48+r*21.5;c.fillStyle=r<4?'#d8c8b8':'#ece4dc';c.fillRect(X,Y,21,19.5);c.strokeStyle=r>5&&k>2?'#7a3a1a':'#1d1d24';c.lineWidth=1.6;c.beginPath();
    const kd=(r*5+k)%5;if(kd===0){for(let i=0;i<4;i++){c.moveTo(X+3,Y+4+i*4);c.lineTo(X+18,Y+2+i*4)}}else if(kd===1){c.arc(X+10.5,Y+10,6,0,7);c.moveTo(X+4.5,Y+10);c.lineTo(X+16.5,Y+10)}else if(kd===2){c.moveTo(X+10,Y+3);c.quadraticCurveTo(X+20,Y+10,X+10,Y+17);c.quadraticCurveTo(X+2,Y+10,X+10,Y+3)}else if(kd===3){c.moveTo(X+3,Y+15);c.bezierCurveTo(X+6,Y+2,X+14,Y+18,X+18,Y+4)}else{c.moveTo(X+10.5,Y+3);c.lineTo(X+10.5,Y+17);c.moveTo(X+5,Y+8);c.lineTo(X+16,Y+8)}c.stroke()}});
  b(.08,2.9,.08,'#a8875a',-.7,1.45,0);b(.08,2.9,.08,'#a8875a',.7,1.45,0);F.plane(1.6,2.6,po,0,1.75,.06,g);
  const ban=F.tex(128,96,(c,W,H)=>{c.fillStyle='#e8eef0';c.fillRect(0,0,W,H);for(let i=0;i<12;i++){c.fillStyle=['#3aa0d0','#2f7ab0','#d8e4ec','#f2c230'][i%4];c.fillRect(4+(i%4)*31,4+(i/4|0)*30,28,26)}});
  F.plane(2.6,1.9,ban,-2.4,1.6,-.6,g);b(1.2,.8,.6,'#8a6a4a',-2.4,.4,-.3);
  for(const X of [-1.4,1.4]){b(.55,.06,.55,'#f2f2ee',X,.45,-.2);b(.55,.55,.06,'#f2f2ee',X,.72,-.45);for(const dx of [-.22,.22])b(.05,.45,.05,'#f2f2ee',X+dx,.22,-.2)}
  try{const m=personModel({skin:'#a8704a',top:'#f4f4f4',topKind:'tank',bottom:'#3a5a8a',bottomKind:'shorts',hair:'#121010'});m.g.position.set(-1.4,.25,-.2);m.g.rotation.y=Math.PI;if(m.legs)for(const l of m.legs)l.rotation.x=-1.5;if(m.arms)m.arms[0].rotation.x=-2.6;g.add(m.g);this.man=m.g}catch(e){}
  const P=new THREE.Vector3(0,0,1.4);g.localToWorld(P);this.p=P;
  HINTS.unshift(()=>{if(!this.near())return '';if(NIGHT&&NIGHT.on)return 'Henna and tattoo stall: closed for the night';const o=this.OPT[this.sel];return o[0]+': ₱'+o[2].toLocaleString()+', Status +'+o[3]+(o[4]?'':' (fades)')+'. '+(APP||usedTouch?'Tap':'Press E:')+' HENNA for the next design, double-tap to get it'});
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near()&&!(NIGHT&&NIGHT.on)?'HENNA':'');return this.built=true},
 near(){if(!this.p||car.driving||MODE||CRIME.state||where!=='island')return false;const p=player.position;return Math.hypot(p.x-this.p.x,p.z-this.p.z)<3},
 use(){if(!this.near()||(typeof NIGHT!=='undefined'&&NIGHT.on))return false;const now=performance.now()/1000,quick=now-this.lastT<.5;this.lastT=now;
  if(!quick){this.sel=(this.sel+1)%this.OPT.length;const o=this.OPT[this.sel];toast(o[0]+' (₱'+o[2].toLocaleString()+', Status +'+o[3]+'). Double-tap HENNA to get it',2.4);return true}
  this.lastT=-9;const o=this.OPT[this.sel];if(CRIME.cash<o[2]){toast(o[0]+': ₱'+o[2].toLocaleString()+'. You can\'t afford it',2);return true}
  addCash(-o[2]);PL3D.tat=this.des(o);this.fadeT=o[4]?0:900;disguise(o[3]);try{CLOTHES.rebuild()}catch(e){}
  toast(o[4]?o[0]+', inked for life. ₱'+o[2].toLocaleString()+'. Status +'+o[3]:o[0]+' in brown henna, drying in the sun. It lasts a while, then fades. ₱'+o[2]+'. Status +'+o[3],3.4);return true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('henna',e);if(++this.err>5)this.built=true}}
  if(this.man)this.man.visible=!(typeof NIGHT!=='undefined'&&NIGHT.on);
  if(this.fadeT>0&&(this.fadeT-=dt)<=0&&PL3D.tat&&PL3D.tat.henna){PL3D.tat=null;try{CLOTHES.rebuild()}catch(e){}toast('Your henna has faded away',2.4)}}};
