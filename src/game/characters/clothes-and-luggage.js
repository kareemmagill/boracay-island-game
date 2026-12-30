// What you wear and what it does, your tan, your standing on the beach, and the suitcases behind the pair.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1400 PL_LOOKS
const PL_LOOKS=[{shirt:'#2fa39a',pants:'#c8b07a',hat:'#e3c27a',band:'#c8322b',brim:'#d8b56a',print:'#f6d34a'},
 {shirt:'#e8452c',pants:'#2b3a5c',hat:'#f4efe4',band:'#15131a',brim:'#e8e2d4',print:'#ffffff'},
 {shirt:'#f2f0e8',pants:'#3a6b3a',hat:'#5a3a24',band:'#d8b56a',brim:'#4a2f1d',print:'#2f7fd1'},
 {shirt:'#7a3fb0',pants:'#1e1e24',hat:'#e8c84a',band:'#7a3fb0',brim:'#d9b83c',print:'#ff9ac0'},
 {shirt:'#f2a51c',pants:'#5a4632',hat:'#2a2830',band:'#f2a51c',brim:'#2a2830',print:'#2a2830'}];
//@@ 1940 CASES
/* CASES: wheeled suitcases pulled along behind the couple */
var CASES={l:[],
 make(c){const g=new THREE.Group(),M=x=>toon({color:x}),add=(m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m};
  add(new THREE.Mesh(B(.4,.54,.22),M(c)),0,.34,0);add(new THREE.Mesh(B(.42,.05,.24),M('#1b1622')),0,.34,0);for(const x of[-.12,.12])add(new THREE.Mesh(B(.06,.08,.23),M('#1b1622')),x,.62,0);
  for(const x of[-.1,.1])add(new THREE.Mesh(B(.025,.5,.025),M('#a0a0aa')),x,.86,.09);add(new THREE.Mesh(B(.26,.045,.05),M('#1b1622')),0,1.11,.09);
  for(const x of[-.14,.14]){const w=add(new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.05,8),M('#1b1622')),x,.055,-.09);w.rotation.z=Math.PI/2}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.noCut=1}});scene.add(g);return g},
 set(list){this.clear();for(const [c,get] of list)this.l.push({g:this.make(c),get,x:null,z:null})},
 clear(){for(const o of this.l)scene.remove(o.g);this.l=[];if(this.rm)this.rm.visible=false},
 /* 2.35 (bug #51): up on the tricycle's rack while they ride, back in their hands the moment they get off */
 roof(){const T=VT[car.type],at=VSHAPE.guestAt[T.n];let m=this.rm;if(!(at&&car.driving&&car.spawned)){if(m)m.visible=false;return}
  if(!m||m.parent!==car.body||this.rt!==T.n){if(m&&m.parent)m.parent.remove(m);const G=this.rg||(this.rg={});m=this.rm=new THREE.Mesh(G[T.n]||(G[T.n]=SHP.pack(SHP.kit(VSHAPE.guest(...at)))),vehMat);m.position.y=-T.rideH;m.castShadow=true;this.rt=T.n;car.body.add(m)}m.visible=true},
 /* 2.34 (bug #46): the case hangs on the hand like a trailer on its hook: always the same arm's length away, swinging round behind in a
    turn, never trailing after. Each on its owner's outer side. Tipped onto its wheels while they walk, stood up when they stop */
 step(dt){this.roof();for(const o of this.l){let s=null;try{s=o.get()}catch(e){}o.g.visible=!!s;if(!s){o.a=null;continue}
  const sd=s.sd||1,hx=s.x+Math.cos(s.hd)*.27*sd,hz=s.z-Math.sin(s.hd)*.27*sd,v=o.hx==null?0:Math.hypot(hx-o.hx,hz-o.hz)/Math.max(dt,1e-3);o.hx=hx;o.hz=hz;
  if(o.a==null)o.a=s.hd;o.a+=wrapA(s.hd-o.a)*(1-Math.exp(-dt*(v>.3?7:3)));o.k=(o.k||0)+((v>.3?1:0)-(o.k||0))*(1-Math.exp(-dt*8));
  const L=.24+.34*o.k,x=hx-Math.sin(o.a)*L,z=hz-Math.cos(o.a)*L;o.g.position.set(x,Math.max(0,heightAt(x,z)),z);o.g.rotation.set(0,o.a,0);o.g.rotateX(.5*o.k)}},
 /* the couple: the lead (the player) and the partner */
 couple(mate){this.set([['#e8372c',()=>player.visible&&!car.driving?{x:player.position.x,z:player.position.z,hd:pAnim.head||0,sd:1}:null],['#2f6fb0',()=>mate&&mate.R&&mate.R.mesh.visible?{x:mate.x,z:mate.z,hd:mate.hd||0,sd:-1}:null]])}};
//@@ 2180 STATUS
/* STATUS: your social standing on the beach, built from your look: braids, tattoos, new shirts. Shown under your cash.
   Ranks: Fresh off the boat → Tourist → Beach regular → Island style → Boracay legend. The higher it is, the more people
   accept you as one of them: police pick you out of the crowd from closer (spotK), your Heat cools faster (coolK), and
   street sellers greet you as a regular. It fades slowly (a point every 10 minutes of play) unless you keep your look fresh. */
var STATUS={pts:0,el:null,fadeT:0,RANK:[[0,'Fresh off the boat'],[3,'Tourist'],[7,'Beach regular'],[12,'Island style'],[18,'Boracay legend']],
 load(){try{this.pts=+localStorage.getItem('boracay.status')||0}catch(e){}},save(){try{localStorage.setItem('boracay.status',this.pts)}catch(e){}},
 rank(){let r=this.RANK[0];for(const q of this.RANK)if(this.pts>=q[0])r=q;return r},
 add(n,why){const was=this.rank()[1];this.pts=Math.min(25,Math.max(0,this.pts+n));this.save();this.show();const now=this.rank()[1];if(now!==was&&n>0)setTimeout(()=>toast('Status up: '+now+'! People on the beach treat you like one of them',3),2600)},
 spot(){return Math.max(.7,1-this.pts*.014)},cool(){return 1+this.pts*.03},
 show(){if(!this.el){const c=document.getElementById('cash');if(!c)return;this.el=document.createElement('div');this.el.id='statusTag';this.el.style.cssText='display:none;font:700 11px system-ui;color:#ffe9a8;text-shadow:0 1px 2px #000;margin-top:2px;pointer-events:none';c.insertAdjacentElement('afterend',this.el)}
  const r=this.rank(),n=this.RANK.find(q=>q[0]>this.pts);this.el.textContent='Status: '+r[1]+(n?' ('+this.pts+'/'+n[0]+')':'')},
 step(dt){if(!this.loaded){this.loaded=1;this.load()}this.show();if(this.pts>0&&(this.fadeT+=dt)>600){this.fadeT=0;this.pts--;this.save()}}};
//@@ 2210 notes on TAN
/* TAN: you arrive pale and tan on the sunbeds. While you lie on a rented sunbed in daylight your skin darkens step by step
   (about four minutes from pale to deep tan); each quarter of the way is +1 Status. A new game starts you pale again. */
//@@ 2240 TAN
var TAN={lvl:0,step10:0,PALE:[0xf3,0xd3,0xbd],DEEP:[0x8d,0x58,0x38],
 col(){const a=this.step10/10,c=this.PALE.map((p,i)=>Math.round(p+(this.DEEP[i]-p)*a));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')},
 reset(){this.lvl=0;this.step10=0},
 step(dt){if(typeof LOUNGE==='undefined'||!LOUNGE.lie||(typeof NIGHT!=='undefined'&&NIGHT.on)||this.lvl>=1)return;
  const was=this.lvl;this.lvl=Math.min(1,this.lvl+dt/120);const s=Math.floor(this.lvl*10+1e-6);
  if(s!==this.step10){this.step10=s;try{CLOTHES.rebuild()}catch(e){}}
  for(const q of [.25,.5,.75,1])if(was<q&&this.lvl>=q){try{STATUS.add(1)}catch(e){}toast(q<1?'You\'re getting a tan ('+Math.round(q*100)+'%). Status +1':'Deep island tan! You look like you live here. Status +1',2.6)}}};
//@@ 2460 CLOTHES, CLOTHES.wear(), on respawn
/* ---------- CLOTHES: what you wear and what it does; the pile you leave on the sand when you swim ----------
   You start in Speedos. Each outfit has an effect (OUT[].fx). Walk into the sea past wading depth and your clothes
   and wallet stay on the sand where you went in: come back for them. Stay away and a kid runs out of the trees for
   the clothes (chase him down to get them back), and later the wallet goes too. Bank your cash before a swim. */
var CLOTHES={cur:'speedos',piles:[],dry:null,wasSw:false,spotK:1,coolK:1,beach:true,bT:0,told:{},fast:0,
 OUT:{speedos:{n:'Speedos',fx:'fine on the sand and in the sea; off the beach people stare and police spot you from further away',
   L:{shirt:'#c98b5e',pants:'#1d3fa0',hat:'#e3c27a',band:'#c8322b',brim:'#d8b56a',print:'#c98b5e',bare:1,nohat:1}},
  tourist:{n:'Holiday shirt',fx:'the classic tourist: nobody looks twice',L:null},
  local:{n:'Local tee and board shorts',fx:'you blend in with the locals: police have to get closer to spot you',
   L:{shirt:'#46505c',pants:'#26303a',hat:'#2a2830',band:'#46505c',brim:'#2a2830',print:'#46505c',nohat:1}},
  smart:{n:'Smart linen',fx:'you look respectable: Heat cools off faster',
   L:{shirt:'#f2f0e8',pants:'#d9cfb8',hat:'#f2f0e8',band:'#3a3640',brim:'#e8e2d4',print:'#f2f0e8'}}},
 SHOP:['tourist','local','smart'],si:0,ti:0,
 rebuild(){for(const k in PL3D.v){const v=PL3D.v[k];player.remove(v.g);v.rig.mesh.geometry.dispose()}PL3D.v={};PL3D.cur=null;PL3D.ok=null},
 wear(id,look){this.cur=id;const o=this.OUT[id];PL3D.look=Object.assign({},look||(o.L||PL_LOOKS[this.ti%PL_LOOKS.length]));this.rebuild()},
 desc(){const o=this.OUT[this.cur];return o.n+' ('+o.fx+')'},
 shopNext(){let id=this.SHOP[this.si++%this.SHOP.length];if(id===this.cur&&id!=='tourist')id=this.SHOP[this.si++%this.SHOP.length];if(id==='tourist')this.ti++;this.wear(id)},
 reset(){this.clear();this.ti=0;this.told={};try{TAN.reset()}catch(e){}this.wear('speedos')},
 clear(){for(const p of this.piles){scene.remove(p.g);if(p.kid&&p.kid.P)scene.remove(p.kid.P.g)}this.piles.length=0},
 pileMesh(p){const g=new THREE.Group(),m=c=>toon({color:c}),bx=(w,h,d,c,x,y,z,ry)=>{const o=new THREE.Mesh(B(w,h,d),m(c));o.position.set(x,y,z);if(ry)o.rotation.y=ry;g.add(o);return o};
  bx(1.5,.02,.75,'#e8452c',0,.01,0);bx(1.5,.021,.18,'#f4efe4',0,.011,.12);
  const L=p.look||{};p.cl=new THREE.Group();g.add(p.cl);
  if(p.clothes){const a=bx(.42,.08,.32,L.shirt||'#2fa39a',-.3,.06,0,.2),b=bx(.36,.07,.26,L.pants||'#c8b07a',-.25,.13,.02,-.1);p.cl.add(a,b);
   if(!L.nohat){const h=new THREE.Mesh(CY(.3,.3,.03,12),m(L.brim||'#d8b56a'));h.position.set(.3,.04,-.15);p.cl.add(h);const c=new THREE.Mesh(CY(.15,.17,.14,10),m(L.hat||'#e3c27a'));c.position.set(.3,.12,-.15);p.cl.add(c)}}
  p.wal=bx(.13,.035,.1,'#5a3a24',.25,.04,.2,.4);p.wal.visible=p.cash>0;
  bx(.11,.03,.27,'#2a2830',.55,.02,.22,.1);bx(.11,.03,.27,'#2a2830',.7,.02,.2,-.15);
  g.position.set(p.x,Math.max(0,heightAt(p.x,p.z))+.02,p.z);g.rotation.y=Math.random()*6.28;scene.add(g);return g},
 drop(x,z){if(typeof LV2!=='undefined'&&LV2.on)return;   /* Level 2 makes its own clothes pile for the skinny dip */const bag=typeof SOUVENIR!=='undefined'&&SOUVENIR.bag,has=this.cur!=='speedos',cash=bag?0:CRIME.cash;if(bag&&CRIME.cash>0&&!this.bagTold){this.bagTold=1;toast('Your wallet goes in the dry bag and swims with you',2.6)}if(!has&&cash<=0)return;
  const p={x,z,cur:this.cur,look:Object.assign({},PL3D.look),clothes:has,cash,t:0,kidT:35+Math.random()*35,kid:null};p.walT=p.kidT+20+Math.random()*25;if(this.fast){p.kidT=8;p.walT=45;this.fast=0}
  p.g=this.pileMesh(p);this.piles.push(p);if(cash>0){CRIME.cash=0;CRIME.shown=0}if(has)this.wear('speedos');
  toast('You leave '+(has?'your clothes':'')+(has&&cash>0?' and ':'')+(cash>0?'your wallet (₱'+cash.toLocaleString()+')':'')+' on the sand. Come back for '+(has&&cash>0?'them':'it')+'!',3.6)},
 kidSpawn(p){let bx=null,bd=1e9;for(const q of TREES){const d=Math.hypot(q[1]-p.x,q[3]-p.z);if(d>12&&d<45&&d<bd&&seaDepth(q[1],q[3])<=0){bd=d;bx=[q[1]+.8,q[3]+.8]}}
  if(!bx){let ux=0,uz=0;for(let a=0;a<8;a++){const dx=Math.cos(a*.785),dz=Math.sin(a*.785);if(seaDepth(p.x+dx*20,p.z+dz*20)>0){ux-=dx;uz-=dz}}const l=Math.hypot(ux,uz)||1;bx=[p.x+ux/l*28,p.z+uz/l*28]}
  const P=personModel({skin:'#8a5a3a',top:['#e8452c','#f2a51c','#2f7fd1'][Math.floor(Math.random()*3)],topKind:'tee',bottom:'#2b3a5c',bottomKind:'shorts',hair:'#1a1410',hat:null});P.g.scale.setScalar(.62);
  P.g.position.set(bx[0],Math.max(0,heightAt(bx[0],bx[1])),bx[1]);scene.add(P.g);p.kid={P,x:bx[0],z:bx[1],hx:bx[0],hz:bx[1],st:'in',t:0,ph:0,got:false};
  const pl=player.position;if(Math.hypot(pl.x-p.x,pl.z-p.z)<220)toast('A kid has run out of the trees for your clothes!',2.6)},
 kidStep(p,dt){const k=p.kid,pl=player.position,pd=Math.hypot(pl.x-k.x,pl.z-k.z),onFoot=!car.driving&&!MODE&&!SEA.sw;k.t+=dt;
  let tx,tz,sp;if(k.st==='in'){tx=p.x;tz=p.z;sp=5;if(onFoot&&pd<7){k.st='out';toast('The kid sees you coming and runs off',2)}}
  else if(k.st==='grab'){sp=0;if(k.t>.6){k.st='out';k.got=true;p.clothes=false;k.P.g.add(p.cl);p.cl.position.set(0,1.5,.3);p.cl.rotation.set(0,0,0);p.cl.scale.setScalar(1.4);
    if(Math.hypot(pl.x-p.x,pl.z-p.z)<220)toast('The kid grabbed your clothes! Catch him, or buy new ones at a CLOTHES shop',3.2)}}
  else{tx=k.hx;tz=k.hz;sp=6.2}
  if(sp){const dx=tx-k.x,dz=tz-k.z,d=Math.hypot(dx,dz);if(d<.6){if(k.st==='in'){k.st='grab';k.t=0}else{scene.remove(k.P.g);if(k.got){p.kid='gone';try{HOARD.lost({cur:p.cur,look:p.look})}catch(e){}toast('Your clothes are gone. Someone may hand them in at a Tourist Information Desk, or buy new ones at a CLOTHES shop',3.6)}else{p.kid=null;p.kidT=p.t+30}return}}
   else{const s=Math.min(d,sp*dt);k.x+=dx/d*s;k.z+=dz/d*s;k.P.g.rotation.y=Math.atan2(dx,dz)}}
  k.ph+=dt*(sp?13:0);const sw=Math.sin(k.ph)*.7;k.P.legs[0].rotation.x=sw;k.P.legs[1].rotation.x=-sw;k.P.arms[0].rotation.x=-sw;k.P.arms[1].rotation.x=sw;
  k.P.g.position.set(k.x,Math.max(0,heightAt(k.x,k.z)),k.z);
  if(k.got&&onFoot&&pd<1.6){scene.remove(k.P.g);p.kid='gone';this.wear(p.cur,p.look);toast('Caught him! You get your clothes back',2.6)}},
 step(dt){const pl=player.position,foot=!car.driving&&!MODE&&where==='island'&&!CRIME.state;
  if(foot&&seaDepth(pl.x,pl.z)<=0)this.dry={x:pl.x,z:pl.z};
  if(foot&&SEA.sw&&!this.wasSw&&this.dry&&Math.hypot(this.dry.x-pl.x,this.dry.z-pl.z)<40){const dx=this.dry.x-pl.x,dz=this.dry.z-pl.z,l=Math.hypot(dx,dz)||1;let x=this.dry.x+dx/l*3,z=this.dry.z+dz/l*3;if(blocked(x,z)||seaDepth(x,z)>0){x=this.dry.x;z=this.dry.z}this.drop(x,z)}this.wasSw=SEA.sw;
  if((this.bT-=dt)<=0){this.bT=.5;let b=seaDepth(pl.x,pl.z)>0;for(let a=0;a<8&&!b;a++)if(seaDepth(pl.x+Math.cos(a*.785)*45,pl.z+Math.sin(a*.785)*45)>0)b=true;this.beach=b;
   this.spotK=this.cur==='speedos'&&!b?1.4:this.cur==='local'?.72:1;this.coolK=this.cur==='smart'?1.45:1;if(typeof STATUS!=='undefined'){this.spotK*=STATUS.spot();this.coolK*=STATUS.cool()}
   }
  for(let i=this.piles.length-1;i>=0;i--){const p=this.piles[i],d=Math.hypot(pl.x-p.x,pl.z-p.z);
   if(p.kid&&p.kid!=='gone')this.kidStep(p,dt);
   if(foot&&!SEA.sw&&d<2.4&&(!p.kid||p.kid==='gone'||p.kid.st==='in')){if(p.kid&&p.kid!=='gone'){scene.remove(p.kid.P.g);p.kid=null}
    const m=[];if(p.clothes&&this.cur==='speedos'){this.wear(p.cur,p.look);m.push('clothes back on')}else if(p.clothes)m.push('your old clothes');if(p.cash>0){addCash(p.cash,p.x,p.z);m.push('wallet ₱'+p.cash.toLocaleString())}
    if(m.length)toast('Picked up: '+m.join(' · '),2.4);scene.remove(p.g);this.piles.splice(i,1);continue}
   if(d>25)p.t+=dt;
   if(p.clothes&&!p.kid&&p.t>p.kidT)this.kidSpawn(p);
   if(p.cash>0&&p.t>p.walT){toast('Your wallet has gone from the beach: ₱'+p.cash.toLocaleString()+' lost. Try a Tourist Information Desk, someone may hand it in',3.6);try{HOARD.lostCash(p.cash)}catch(e){}p.cash=0;p.wal.visible=false}
   if(!p.clothes&&p.cash<=0&&(!p.kid||p.kid==='gone')){scene.remove(p.g);this.piles.splice(i,1)}}}};
CLOTHES.wear('speedos');
CRIME.on('respawn',()=>{if(CLOTHES.piles.some(p=>p.cash>0||p.clothes))setTimeout(()=>toast('Whatever you left on the beach is gone',2.6),3500);CLOTHES.clear()});
