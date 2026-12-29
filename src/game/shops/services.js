// What hotels, hospitals and pharmacies do for you: sleep, health and Heat.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1420 SVC_REGEN, SVC_GETUP, calmDown
/* ---------- services: hotels (a night's stay clears your Heat and takes you to night, or back to morning), hospitals
   (full treatment for half the cash you carry, Heat cleared) and pharmacies (buy health, Heat stays) ----------
   API: SVC.list [{k:'hotel'|'hosp'|'pharm',x,z,dx,dz,n,price,tier}], SVC.of(k), SVC.step(dt), SVC.hold (true while a card or
   the fade is up: the game is paused), SVC_REGEN (health comes back on its own only up to this; the rest is bought).
   NIGHT.set(!NIGHT.on) is called on check-in (night after a day stay, morning after a night stay). */
var SVC_REGEN=60;var SVC_GETUP=15;   /* Beta 1.52: health creeps back to 60 by itself (2.5 a second, 5 s after your last hurt); above that is bought */
/* a massage or a sunbed (1.52): Heat off, the police stand down, and anyone chasing you (tourists too) calms down */
function calmDown(){try{SVC.lieLow()}catch(e){}try{for(const a of FIGHT.actors)if(!a.cop&&(a.st==='flee'||a.st==='fight')){a.st='calm';a.t=6;a.robbedBy=0;a.provT=null}}catch(e){}}   /* health never refills by itself: only a pharmacy, hospital or hotel (up to 50) restores it; getting up after a knock-down leaves you on 15 */
//@@ 1440 SVC
var SVC={list:[],ready:false,tried:0,near:null,hold:false,card:null,fadeEl:null,visT:0,
 KIND:{hotel:{sign:'HOTEL',col:'#2e2456',fg:'#ffd34d',blip:'#8a5cf0',lt:'H'},hosp:{sign:'HOSPITAL',col:'#f4f1ea',fg:'#d6312b',blip:'#e8372c',lt:'+'},
  pharm:{sign:'PHARMACY',col:'#1f8a4c',fg:'#fffaf0',blip:'#24a65a',lt:'+'}},
 HP_STEP:10,HP_COST:150,
 LUX:/shangri|discovery shores|henann|venpick|crimson|savoy|belmont|\blind\b|nami resort|astoria|two seasons|fairways|newcoast|ambassador/i,
 CHEAP:/hostel|guest ?house|\binn\b|pension|backpack|lodge|homestay|transient|dorm|bunk/i,
 JUNK:/staff|spa\b|cafe|swimming pool|recruitment|room sale|apartment|office|booking|travel|tour|massage|restaurant|bar\b/i,
 of(k){return this.list.filter(o=>o.k===k)},
 hash(s){let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h},
 price(q){const n=q.n,t=q.t||'',h=this.hash(n);
  if(this.LUX.test(n))return {tier:'lux',price:8000+(h%15)*500};
  if(this.CHEAP.test(n)||/guest_house|hostel|bed_and_breakfast|private_lodging|inn|motel/.test(t))return {tier:'cheap',price:800+(h%15)*50};
  return {tier:'mid',price:2500+(h%26)*100}},
 /* the building at or nearest (x,z) within R m, and its clearest way in: a wall point whose outside looks onto a road, a path or the sand */
 door(x,z,R){if(!ISL.grid||!ISL.bl)return null;let best=null,bs=1e9;const seen=new Set();
  for(let cx=Math.floor((x-R)/32);cx<=Math.floor((x+R)/32);cx++)for(let cz=Math.floor((z-R)/32);cz<=Math.floor((z+R)/32);cz++){const L=ISL.grid.get(cx*100000+cz);if(!L)continue;
   for(const id of L){if(seen.has(id))continue;seen.add(id);const b=ISL.bl[id];if(!b||!b.p||b.p.length<6)continue;const w=b.x1-b.x0,h=b.z1-b.z0;if(w<4||h<4||w>140||h>140)continue;
    const dd=Math.hypot(Math.max(b.x0-x,0,x-b.x1),Math.max(b.z0-z,0,z-b.z1));if(dd>R)continue;
    const q=b.p,n=q.length/2,bx=(b.x0+b.x1)/2,bz=(b.z0+b.z1)/2;
    for(let i=0;i<n;i++){const j=(i+1)%n,ax=q[2*i],az=q[2*i+1],ex=q[2*j]-ax,ez=q[2*j+1]-az,l=Math.hypot(ex,ez);if(l<2.5)continue;
     let nx=ez/l,nz=-ex/l;if((ax+ex/2-bx)*nx+(az+ez/2-bz)*nz<0){nx=-nx;nz=-nz}
     for(const k of [.5,.3,.7]){const wx=ax+ex*k,wz=az+ez*k,dx=wx+nx*1.6,dz=wz+nz*1.6;if(blocked(dx,dz)||islandElev(dx,dz)<.2)continue;
      let f=40;for(let s=2;s<=30;s+=2){const px=wx+nx*s,pz=wz+nz*s;if(blocked(px,pz))break;if(roadTop(px,pz)>-50||(ISL.onSand&&ISL.onSand(px,pz))){f=s;break}}
      const sc=f+dd*1.5+Math.hypot(wx-x,wz-z)*.1;if(sc<bs){bs=sc;best={x:dx,z:dz,dx:nx,dz:nz,f,id}}}}}}
  return best},
 signTex(k,name){const K=this.KIND[k],cv=document.createElement('canvas');cv.width=256;cv.height=name?112:84;const g=cv.getContext('2d');
  g.fillStyle=K.col;g.fillRect(0,0,cv.width,cv.height);g.strokeStyle=K.fg;g.lineWidth=6;g.strokeRect(5,5,cv.width-10,cv.height-10);g.fillStyle=K.fg;g.textAlign='center';g.textBaseline='middle';
  let fs=56;g.font='900 '+fs+'px system-ui';const w=g.measureText(K.sign).width;if(w>226){fs=Math.floor(fs*226/w);g.font='900 '+fs+'px system-ui'}g.fillText(K.sign,128,44);
  if(name){let ns=24;g.font='700 '+ns+'px system-ui';const nw=g.measureText(name).width;if(nw>230){ns=Math.max(13,Math.floor(ns*230/nw));g.font='700 '+ns+'px system-ui'}g.fillText(name,128,88,236)}
  const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return [t,cv.width/cv.height]},
 add(k,s,n,extra){const g0=Math.max(islandH(s.x,s.z),.2),[tex,ar]=this.signTex(k,k==='hosp'?'':n),H=1.3,W=H*ar;
  /* the name sits on the roof, a fixed board facing the road (it never turns with the camera, so it never pokes through the walls);
     the emblem is a lit box on a post at the roadside, the same from every side */
  const G=new THREE.Group(),B=s.id!=null&&ISL.bl?ISL.bl[s.id]:null,ry=Math.atan2(s.dx,s.dz);
  {const wx=s.x-s.dx*3.4,wz=s.z-s.dz*3.4,rt=B&&B.top>0?B.top:g0+5,bw=Math.min(W*2.2,B?Math.max(4,Math.min(B.x1-B.x0,B.z1-B.z0)*.9):W*2),bh=bw/ar;
   const bm=new THREE.Mesh(new THREE.PlaneGeometry(bw,bh),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,fog:true}));
   bm.position.set(wx,rt+1.2+bh/2*Math.cos(.5),wz);bm.rotation.order='YXZ';bm.rotation.set(-.5,ry,0);G.add(bm);
   for(const u of [-.4,.4]){const lg=new THREE.Mesh(new THREE.BoxGeometry(.1,1.4,.1),toon({color:'#3a3640'}));lg.position.set(wx+Math.cos(ry)*bw*u,rt+.6,wz-Math.sin(ry)*bw*u);G.add(lg)}}
  {const K=this.KIND[k],cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle=K.col;x.fillRect(0,0,128,128);x.strokeStyle=K.fg;x.lineWidth=8;x.strokeRect(6,6,116,116);x.fillStyle=K.fg;
   if(K.lt==='+'){x.fillRect(50,20,28,88);x.fillRect(20,50,88,28)}else{x.font='900 92px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(K.lt,64,70)}
   const et=new THREE.CanvasTexture(cv),f=Math.max(2.5,Math.min((s.f||6)-1,7)),px=s.x+s.dx*f,pz=s.z+s.dz*f,pg=Math.max(islandH(px,pz),.2),top=3.4;
   const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,top,6),toon({color:'#3a3640'}));pole.position.set(px,pg+top/2,pz);pole.castShadow=true;G.add(pole);
   const em=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.3,1.3),new THREE.MeshBasicMaterial({map:et,fog:true}));em.position.set(px,pg+top+.6,pz);em.rotation.y=ry;G.add(em)}
  const mat=new THREE.Mesh(new THREE.CircleGeometry(.9,20),new THREE.MeshBasicMaterial({color:this.KIND[k].blip,transparent:true,opacity:.55,depthWrite:false}));mat.rotation.x=-Math.PI/2;mat.position.set(s.x,g0+.06,s.z);G.add(mat);
  G.visible=false;scene.add(G);const o=Object.assign({k,x:s.x,z:s.z,dx:s.dx,dz:s.dz,n,G,mat},extra||{});this.list.push(o);
  if(k==='hosp')MAP.blips.push({x:o.x,z:o.z,kind:'shop_hosp',col:this.KIND.hosp.blip});return o},
 init(){if(this.ready||!ISL.ready||!ISL.D||!ISL.grid||!ISL.bl||!MAP.labels||typeof SHOPS==='undefined'||!SHOPS.ready)return;if(++this.tried>3)return;this.ready=true;
  for(const k in this.KIND)SHOPS.KIND[k]=this.KIND[k];   /* for the minimap letters */
  const D=ISL.D,isl=q=>q.y>-3600,far=(L,x,z,r)=>!L.some(o=>Math.hypot(o.x-x,o.z-z)<r);
  /* hospitals */
  for(const [x,z,n] of HOSPITALS){const d=this.door(x,z,45);if(d)this.add('hosp',d,n);else{const c=findClear(x,z,40);if(c)this.add('hosp',{x:c[0],z:c[1],dx:0,dz:1},n)}}
  /* hotels: the big names first, a few cheap places, then ordinary hotels, spread at least 160 m apart, each with a door onto a road, a path or the beach */
  const H=[],seenN=new Set();for(const q of D.pois){if(q.k!=='hotel'||!q.n||!isl(q)||this.JUNK.test(q.n))continue;const key=q.n.toLowerCase().replace(/[^a-z]/g,'').slice(0,14);
   if(seenN.has(key))continue;seenN.add(key);const p=this.price(q);H.push({n:q.n.replace(/\s*[,(].*$/,'').trim(),x:q.x,z:-q.y,tier:p.tier,price:p.price,h:this.hash(q.n)})}
  const PRI=['shangri','discovery','venpick','crimson','henann','lind','fairways','savoy','belmont','nami','astoria','two seasons','newcoast','ambassador'];
  for(const c of H){const i=PRI.findIndex(w=>c.n.toLowerCase().includes(w));c.brand=i<0?'':PRI[i];c.pri=i<0?99:i}
  H.sort((a,b)=>a.tier==='lux'&&b.tier==='lux'?a.pri-b.pri||a.h-b.h:a.h-b.h);const got=[];
  const pass=(tier,max,fmax,R)=>{let n=0;for(const c of H){if(n>=max||got.length>=20)break;if(c.tier!==tier||c.used||!far(got,c.x,c.z,160))continue;
    if(c.brand&&got.some(g=>g.brand===c.brand))continue;
    const d=this.door(c.x,c.z,R||18);if(!d||d.f>fmax)continue;c.used=1;got.push(c);n++;this.add('hotel',d,c.n,{price:c.price,tier:c.tier})}};
  pass('lux',8,30,40);pass('cheap',5,10);pass('mid',20,8);pass('mid',20,30);pass('cheap',20,30);
  /* pharmacies: the same places the minimap's Pharmacy box finds */
  const P=[];for(const q of D.pois){if(!isl(q)||!q.n)continue;const t=q.t||'';if(!(/pharm|drug/i.test(t)||/pharma|farmacia|drugstore|drugmart|botica|watsons|mercury drug|generics/i.test(q.n)))continue;
   const x=q.x,z=-q.y;if(!far(P,x,z,25))continue;const d=this.door(x,z,16);if(!d)continue;P.push({x,z});this.add('pharm',d,q.n.replace(/\s*-\s*Boracay$/i,''))}
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.act());
  if(typeof NEAR!=='undefined')NEAR.src=null;
  const fr=document.getElementById('frame');if(fr){const f=document.createElement('div');f.id='svcFade';f.innerHTML='<div><b></b><small></small></div>';fr.appendChild(f);this.fadeEl=f}
  },
 at(){if(car.driving||MODE)return null;const p=player.position;let b=null,bd=2.4;for(const o of this.list){const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<bd){bd=d;b=o}}return b},
 money(){return CRIME.cash+Math.max(0,Math.round(SHOPS.bank||0))},
 pay(n){const c=Math.min(CRIME.cash,n);CRIME.cash-=c;n-=c;if(n>0){SHOPS.bank=Math.max(0,SHOPS.bank-n);SHOPS.save()}CRIME.shown=CRIME.cash},
 fmt(n){return '₱'+Math.round(n).toLocaleString()},
 key0(){return APP||usedTouch?'Tap ':'Press E · '},
 hint(){if(car.driving||MODE||CRIME.state||this.hold)return '';const o=this.near;if(!o)return '';
  if(o.k==='hotel'){const ok=this.money()>=o.price;return ok?(APP||usedTouch?'Tap CHECK IN · ':'Press E · ')+'Check in at '+o.n+' · '+this.fmt(o.price)+' a night':o.n+' · '+this.fmt(o.price)+' a night · you can’t afford a room here'}
  if(o.k==='hosp')return (APP||usedTouch?'Tap HOSPITAL · ':'Press E · ')+o.n+' — full treatment';
  return (APP||usedTouch?'Tap PHARMACY · ':'Press E · ')+o.n+' — buy health ('+this.fmt(this.HP_COST)+' per '+this.HP_STEP+')'},
 act(){const o=this.near;if(!o||car.driving||CRIME.state||this.hold)return '';return o.k==='hotel'?'CHECK IN':o.k==='hosp'?'HOSPITAL':'PHARMACY'},
 use(){if(this.hold)return true;const o=this.near;if(!o||car.driving||MODE||CRIME.state)return false;
  if(o.k==='hotel'){if(this.money()<o.price){toast('You can’t afford a room here ('+this.fmt(o.price)+')',2.2);return true}
   const bk=Math.round(SHOPS.bank||0);
   this.openCard(o.n,'<p class="big">'+this.fmt(o.price)+' a night</p><p>Cash '+this.fmt(CRIME.cash)+(bk>0?' · bank '+this.fmt(bk)+' (the card covers what the cash can’t)':'')+'</p><p>'+(NIGHT.on?'Sleep through the night: your Heat clears and you wake up to a new morning.':'Lie low in a room: your Heat clears and you come back out at night.')+' A night’s rest brings your health up to 50.</p>',
    [['CHECK IN · '+this.fmt(o.price),()=>this.stay(o)],['NOT NOW',null]]);return true}
  if(o.k==='hosp'){const half=Math.floor(CRIME.cash/2),hp=Math.round(FIGHT.hp);
   this.openCard(o.n,'<p class="big">Full treatment</p><p>They’ll take half your cash ('+this.fmt(half)+') and your Heat comes off. Money in the bank is untouched.</p>'+(hp>=100?'<p>You’re not hurt, but it’s a way to lie low.</p>':'<p>Health '+hp+' / 100</p>')+'<p>Go in?</p>',
    [['YES · '+this.fmt(half),()=>this.treat(o,half)],['NO',null]]);return true}
  this.pharmMenu(o);return true},
 /* ---- cards: the game pauses while one is up */
 openCard(title,html,btns){this.closeCard();const fr=document.getElementById('frame');if(!fr)return;const m=document.createElement('div');m.className='svcCard';
  m.innerHTML='<h3></h3><div class="bd">'+html+'</div><div class="bt"></div>';m.querySelector('h3').textContent=title;const bt=m.querySelector('.bt');
  btns.forEach(([t,f],i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(i===btns.length-1&&btns.length>1)b.className='no';
   const go=ev=>{ev.stopPropagation();ev.preventDefault();if(b.disabled)return;if(f)f();else this.closeCard(true)};b.addEventListener('pointerdown',go);b.addEventListener('touchstart',ev=>ev.stopPropagation(),{passive:true});bt.appendChild(b)});
  m.addEventListener('pointerdown',e=>e.stopPropagation());fr.appendChild(m);this.card={el:m,btns};this.pause(true)},
 closeCard(resume){if(this.card){this.card.el.remove();this.card=null}if(resume)this.pause(false)},
 key(k){const c=this.card;if(!c)return;const B=c.el.querySelectorAll('button');
  if(k==='escape'||k==='backspace')this.closeCard(true);
  else if(k==='enter'||k==='e'||k===' '){if(B[0]&&!B[0].disabled)B[0].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}
  else if(k>='1'&&k<='9'){const b=B[+k-1];if(b&&!b.disabled)b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}},
 pause(on){this.hold=on;document.documentElement.classList.toggle('svcHold',!!on);try{const S=SFX;if(S&&S.master&&S.ctx)S.master.gain.setTargetAtTime(S.on?S.vol*(on?.18:1):0,S.ctx.currentTime,.06)}catch(_){}
  if(on){for(const k in K)K[k]=false;pad.x=pad.y=0}},
 fade(on,title,sub){const f=this.fadeEl;if(!f)return;if(title!=null){f.querySelector('b').textContent=title;f.querySelector('small').textContent=sub||''}f.classList.toggle('on',on)},
 lieLow(){const was=CRIME.heat;CRIME.heat=0;CRIME.pts=0;CRIME.last=null;CRIME.calls.length=0;CRIME.seen=false;CRIME.seenT=0;CRIME.graceT=t+6;
  if(typeof POLICE!=='undefined'&&POLICE.sunCalls){POLICE.sunCalls.length=0;POLICE.disc.length=0}try{polOnRespawn()}catch(e){}if(was)CRIME.emit('heat',0,was);return was},
 outside(o){const x=o.x+o.dx*.6,z=o.z+o.dz*.6;player.position.set(x,heightAt(x,z),z);focus.set(x,Math.max(0,heightAt(x,z)),z);
  const yaw=Math.atan2(o.dx,o.dz);if(typeof chase!=='undefined'){chase.walkBehind=yaw+Math.PI;az=chase.walkBehind;pAnim.head=yaw}},
 stay(o){this.closeCard();if(this.money()<o.price){this.pause(false);toast('You can’t afford a room here ('+this.fmt(o.price)+')',2);return}
  const night=!NIGHT.on&&!NONIGHT;this.fade(true,'\u{1F511} You check in at '+o.n+'…','');
  setTimeout(()=>{if(this.fadeEl)this.fadeEl.querySelector('small').textContent=night?'zzz … you sleep till the sun goes down':'zzz … you sleep through the night'},900);
  setTimeout(()=>{this.pay(o.price);const was=this.lieLow();try{cleanSlate()}catch(e){}FIGHT.hp=Math.max(FIGHT.hp,50);FIGHT.hurtT=0;NIGHT.set(night);if(!night)try{TOD.go(0,true)}catch(e){}this.outside(o);
   setTimeout(()=>{this.fade(false);this.pause(false);toast(night?'Night falls on Boracay — Heat cleared':'Good morning — '+(was?'Heat cleared, ':'')+'a new day on Boracay',4)},350)},2600)},
 treat(o,half){this.closeCard();this.fade(true,'✚ '+o.n,'Stitched up and sent on your way…');
  setTimeout(()=>{const take=Math.min(half,CRIME.cash);CRIME.cash-=take;CRIME.shown=CRIME.cash;FIGHT.hp=100;FIGHT.hurtT=0;const was=this.lieLow();this.outside(o);
   setTimeout(()=>{this.fade(false);this.pause(false);toast('Patched up · paid '+this.fmt(take)+(was?' · Heat cleared':''),3.5)},300)},1700)},
 pharmMenu(o){const hp=Math.round(FIGHT.hp),need=Math.max(0,100-hp),steps=Math.ceil(need/this.HP_STEP),cash=this.money(),can=Math.min(steps,Math.floor(cash/this.HP_COST));
  const st=s=>Math.min(need,s*this.HP_STEP),cost=s=>s*this.HP_COST;
  const B=[];
  if(need<=0)B.push(['You’re at full health',null]);
  else{B.push(['+'+st(1)+' health · '+this.fmt(cost(1)),cash>=cost(1)?()=>this.buyHp(o,1):'x']);
   if(steps>=3)B.push(['+'+st(3)+' health · '+this.fmt(cost(3)),cash>=cost(3)?()=>this.buyHp(o,3):'x']);
   B.push([can>0?'As much as I can afford · +'+st(can)+' · '+this.fmt(cost(can)):'Not enough cash for any',can>0?()=>this.buyHp(o,can):'x'])}
  B.push(['DONE',null]);
  this.openCard(o.n,'<p class="big">Health '+hp+' / 100</p><p>'+this.fmt(this.HP_COST)+' for every '+this.HP_STEP+' health · cash '+this.fmt(CRIME.cash)+((SHOPS.bank||0)>0?' · bank '+this.fmt(SHOPS.bank):'')+'</p><p>Your Heat stays as it is.</p>',B.map(([t,f])=>[t,f==='x'?null:f]));
  const bs=this.card&&this.card.el.querySelectorAll('button');if(bs)B.forEach((b,i)=>{if(b[1]==='x'||(b[1]===null&&i<B.length-1))bs[i].disabled=true})},
 buyHp(o,s){const need=Math.max(0,100-FIGHT.hp),add=Math.min(need,s*this.HP_STEP),c=s*this.HP_COST;if(this.money()<c||add<=0)return;this.pay(c);FIGHT.hp=Math.min(100,FIGHT.hp+add);FIGHT.hurtT=0;
  try{if(typeof SFX!=='undefined'&&SFX.play)SFX.play('cash')}catch(_){}toast('+'+Math.round(add)+' health · paid '+this.fmt(c),1.8);this.pharmMenu(o)},
 step(dt){this.init();if(!this.ready)return;this.near=this.hold?this.near:this.at();
  if((this.visT-=dt)<=0){this.visT=.5;const p=player.position,x=car.driving?car.x:p.x,z=car.driving?car.z:p.z;for(const o of this.list)o.G.visible=where==='island'&&Math.hypot(o.x-x,o.z-z)<170}
  for(const o of this.list)if(o.G.visible)o.mat.material.opacity=.4+.2*Math.sin(t*3+o.x)}};
