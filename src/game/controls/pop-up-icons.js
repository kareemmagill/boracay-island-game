// The round icons over people and things you can act on.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1910 POPS
/* POPS: opportunity icons (Beta 1.50, reworked in 1.51; after the pop-up bubbles of a phone strategy game). A chance pops up
   as a round icon right above whoever or whatever it is about, and moves with it: a purse over a tourist when you are close
   behind them or next to them on the sand, a handshake over someone your money can win over, a paw over a stray dog, the item
   over anything lying on the ground. Each icon is a little clock: its face greys over clockwise like a sweeping hand and the
   number counts the seconds down (3 s for a purse, 4 s for a handshake or a paw, 6 s for an item). Tap it in time and you walk
   over and do it yourself (same rules and pay as before); miss it and it puffs away. At most three at once; an icon that drifts
   over the stick, the thumb buttons or the mini map fades and lets the touch through. In a fight only items show. They replace
   the PICKPOCKET, BRIBE and BEFRIEND buttons on phones. Keys still work. ?noicons in the address turns them off. */
var POPS={list:[],cool:new Map(),sT:0,nT:0,wT:0,n:0,go:null,_v:new THREE.Vector3(),
 DUR:{w:3,h:4,d:1e9,l:6},   /* a dog's 🐾 stays up as long as you are near it: no time limit */
 on(){return !/[?&]noicons\b/.test(location.search)},
 el(){if(this.root)return this.root;const r=document.getElementById('opps');if(!r)return null;return this.root=r},
 ok(){return !PEACE&&STARTED&&where==='island'&&!car.driving&&!MODE&&!CRIME.state&&FIGHT.downT<=0&&!SEA.sw&&pAnim.pose!=='swim'&&!(typeof SNIPE!=='undefined'&&SNIPE.on)&&
  !WHEEL.open&&!MAP.open&&!(typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<INTRO.dur)&&!(typeof ATTRACT!=='undefined'&&ATTRACT.on)},
 id(o){return o._pk||(o._pk=++this.n)},
 /* can your money win this rank over right now? (the same checks GANG.bribe makes, without the messages) */
 canRank(r){const G=GANG,RK=G.RANKS,k=RK[r][0],cost=RK[r][3];if(G.list.length>=G.MAX||CRIME.cash<cost)return false;
  if(r>0&&G.n(RK[r-1][0])<G.PER)return false;if(r===3&&CRIME.heat>0)return false;return G.n(k)<G.PER},
 /* the chances near you. A purse only shows when you are close to someone (any side, 1.53) */
 RW:3.2,
 hid(c){const C=ISL.crowd;return c.kind==='w'&&C.wAttr.array[c.i*4+3]===0||c.kind==='l'&&C.lie.C.array[c.i*3+1]<-500},
 robbed(c){const S=POLICE;return S.robbed.get(c.kind+c.i)>t||c.kind==='l'&&S.sunRobbed.has(c.i)},
 wallets(px,pz){const out=[];if(!ISL.crowd||(typeof LV2!=='undefined'&&LV2.on&&!LV2.d3))return out;   /* Level 2: no pickpocketing yet; Level 3 teaches it */
  for(const c of crowdNear(px,pz,this.RW)){if(this.robbed(c)||this.hid(c)||!polBehind(c,px,pz))continue;
   out.push({key:'w'+c.kind+c.i,ty:'w',c,x:c.x,z:c.z,d:c.d,hy:c.kind==='w'?2.05:.75})}
  return out.sort((a,b)=>a.d-b.d).slice(0,2)},
 recruits(px,pz,RR,all){if((typeof LV2!=='undefined'&&LV2.on))return [];const out=[],R=RR||14,add=(r,o,x,z,reach,hy)=>{const d=Math.hypot(x-px,z-pz);if(d<R&&this.canRank(r))out.push({key:'h'+this.id(o),ty:'h',r,o,x,z,d,reach,hy:hy||2.1})};
  if(GANG.list.length>=GANG.MAX)return out;
  if(typeof TAHO!=='undefined'&&TAHO.list)for(const v of TAHO.list)if(!v.gone&&v.R&&v.R.mesh.visible)add(0,v,v.x,v.z,2.2);
  if(typeof LIFEG!=='undefined'&&LIFEG.list&&!NIGHT.on)for(const c of LIFEG.list)if(c.P.some(q=>!q.gone&&!q.act))add(1,c,c.x,c.z,3.8,3.6);
  if(typeof GUARDS!=='undefined'&&GUARDS.list)for(const g of GUARDS.list)if(!g.gone&&g.st==='post'&&g.P.g.visible)add(2,g,g.x,g.z,2.2);
  for(const c of POLICE.cops)if(!c.dead&&c.st!=='down'&&!c.car&&c.hp>0)add(c.sec?2:3,c,c.x,c.z,c.sec?2.2:2.4);
  /* at a stall: the seller is right here, so the handshake sits over your own head */
  if(!all&&!out.length&&GANG.vendorNear()&&this.canRank(0))out.push({key:'hv',ty:'h',r:0,o:null,me:1,x:px,z:pz,d:0,reach:0,hy:2.15});
  out.sort((a,b)=>a.d-b.d);return all?out:out.slice(0,1)},
 dogs(px,pz){const out=[];if(typeof DOG==='undefined'||!DOG.list||PET.pets().length>=PET.MAX||NIGHT.on&&NIGHT.off.dogs)return out;
  for(const d of DOG.list){if(!d.on||d.dead||d.pet)continue;const e=Math.hypot(d.x-px,d.z-pz);if(e<13)out.push({key:'d'+this.id(d),ty:'d',o:d,x:d.x,z:d.z,d:e,hy:1.05})}
  return out.sort((a,b)=>a.d-b.d).slice(0,1)},
 loot(px,pz){const out=[];for(const q of ARMS.drops){const e=Math.hypot(q.x-px,q.z-pz);if(e<22&&e>1.9)out.push({key:'l'+this.id(q),ty:'l',o:q,x:q.x,z:q.z,d:e,hy:1.15})}
  return out.sort((a,b)=>a.d-b.d).slice(0,2)},
 /* where the target is now ([x,z]), or null once it is gone */
 tgt(o){if(o.ty==='w'){const c=TAPGO.pos(o.c);return [c.x,c.z]}if(o.ty==='l')return ARMS.drops.includes(o.o)?[o.o.x,o.o.z]:null;
  if(o.me)return selfXZ();
  if(o.ty==='d')return o.o.dead||o.o.pet||!o.o.on?null:[o.o.x,o.o.z];if(o.o&&o.o.x!=null)return [o.o.x,o.o.z];return [o.x,o.z]},
 /* still worth showing? A purse goes as soon as you step away or they turn to face you */
 still(o,fight){if(o.ty==='l')return !!this.tgt(o);if(fight)return false;
  if(o.ty==='w'){if(this.robbed(o.c))return false;const [px,pz]=selfXZ(),T=this.tgt(o);return Math.hypot(T[0]-px,T[1]-pz)<this.RW+1&&polBehind(o.c,px,pz)}
  if(o.ty==='h')return this.canRank(o.r)&&(o.me?!!GANG.vendorNear():!(o.o&&(o.o.gone||o.o.dead||o.o.car)));return !!this.tgt(o)},
 look(o){if(o.ty==='w')return['#f2b41c','👛','ROB'];if(o.ty==='h')return['#2fae5e','🤝','₱'+GANG.RANKS[o.r][3].toLocaleString()];if(o.ty==='d')return['#ff8a2a','🐾','PET DOG'];
  const k=o.o.k,G=ARMS.G[k]||ARMS.ARM[k],col=G?G.col:k==='heart'?'#ff4d6d':'#c8ccd4';
  const ico=ARMS.G[k]?WICON[3]:k==='knife'?WICON[2]:k==='heart'?'❤️':k==='helmet'?'⛑️':k==='knees'?'🦵':'🦺';
  return[col,ico,G?G.n.toUpperCase():k==='heart'?'HEALTH':'KNIFE']},
 /* screen spot of the icon's centre: right above the head (or the item), its pointer touching it */
 scr(o){const T=this.tgt(o);if(!T)return null;const v=this._v.set(T[0],heightAt(T[0],T[1])+o.hy,T[1]).project(curCam());
  if(v.z>1||Math.abs(v.x)>1.04||v.y>1.04||v.y<-1.04)return null;return [(v.x+1)/2*FRW,(1-v.y)/2*FRH-46]},
 /* where an icon must not take touches: the stick, the thumb buttons, the mini map (read twice a second) */
 zones(){const now=performance.now();if(this._zr&&now-this._zt<500)return this._zr;const Z=[],F=document.getElementById('frame'),fr=F?F.getBoundingClientRect():{left:0,top:0};
  const add=(e,p)=>{if(!e)return;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return;Z.push([r.left-fr.left-p,r.top-fr.top-p,r.right-fr.left+p,r.bottom-fr.top+p])};
  add(document.getElementById('stk'),44);add(document.getElementById('mmap'),30);for(const b of document.querySelectorAll('#mbt button'))if(b.offsetParent)add(b,34);
  this._zt=now;return this._zr=Z},
 inZone(x,y){return this.zones().some(a=>x>a[0]&&x<a[2]&&y>a[1]&&y<a[3])},
 add(o){const q=this.scr(o);if(!q||this.inZone(q[0],q[1])||this.list.some(p=>Math.hypot(p.sx-q[0],p.sy-q[1])<64))return false;
  const [col,ico,lbl]=this.look(o),b=document.createElement('button');b.type='button';b.className='opp in';b.style.setProperty('--c',col);
  b.innerHTML='<b class="pie"></b><em class="hand"></em><i>'+ico+'</i><span>'+lbl+'</span><u class="sec"></u>';
  Object.assign(o,{b,pie:b.querySelector('.pie'),hand:b.querySelector('.hand'),secEl:b.querySelector('.sec'),sec:-1,tint:/^#[0-9a-f]{6}$/i.test(col)?col+'40':'rgba(255,250,240,0)',
   sx:q[0],sy:q[1],dim:false,dur:this.DUR[o.ty],end:t+this.DUR[o.ty]});
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.pointerType!=='mouse')usedTouch=true;this.take(o)});
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
  this.root.appendChild(b);this.list.push(o);this.draw(o,o.dur);try{SFX.P.tap()}catch(_){}return true},
 /* follow the target, and run the clock: the face greys over clockwise like a sweeping hand, the number counts the seconds down */
 draw(o,left){const q=this.scr(o);if(!q){if(!o.off){o.off=1;o.b.style.visibility='hidden'}}else{if(o.off){o.off=0;o.b.style.visibility=''}
   o.sx=q[0];o.sy=q[1];o.b.style.left=q[0].toFixed(1)+'px';o.b.style.top=q[1].toFixed(1)+'px';const dm=this.inZone(q[0],q[1]);if(dm!==o.dim){o.dim=dm;o.b.classList.toggle('dim',dm)}}
  if(o.dur>1e6){if(!o.noT){o.noT=1;o.pie.style.background=o.tint;o.hand.style.display='none';o.secEl.style.display='none'}return}   /* no countdown on a dog's 🐾 */
   const a=Math.min(360,Math.max(0,(1-left/o.dur)*360)).toFixed(1);o.pie.style.background='conic-gradient(rgba(27,22,34,.3) 0deg '+a+'deg,'+o.tint+' '+a+'deg 360deg)';o.hand.style.transform='rotate('+a+'deg)';
  const s=Math.max(1,Math.ceil(left));if(s!==o.sec){o.sec=s;o.secEl.textContent=s;if(s<=2&&s<o.dur)try{SFX.P.click()}catch(_){}}},
 kill(o,how){const i=this.list.indexOf(o);if(i<0)return;this.list.splice(i,1);o.b.classList.remove('in','end','dim');o.b.classList.add(how);setTimeout(()=>o.b.remove(),340)},
 clear(){for(const o of this.list.slice())this.kill(o,'out')},
 /* tapped in time: walk over and do it */
 take(o){if(this.list.indexOf(o)<0||!this.ok())return;this.kill(o,'got');this.cool.set(o.key,t+10);try{SFX.P.click()}catch(_){}
  if(o.ty==='w'){if(FIGHT.w)equip(0);this.go=null;TAPGO.c=o.c;TAPGO.t=0;return}
  TAPGO.c=null;
  if(o.ty==='h'){if(o.me||!o.o){GANG.bribe();return}this.go={o,r:o.reach,f:()=>GANG.bribe(),t:0};return}
  if(o.ty==='d'){this.go={o,r:1.7,f:()=>{if(!PET.use())toast('The dog wanders off',1.2)},t:0};return}
  this.go={o,r:.5,f:null,t:0}},
 walk(dt){const g=this.go;if(!g)return;g.t+=dt;const p=player.position;
  if(car.driving||MODE||CRIME.state||FIGHT.downT>0||g.t>12||MOB.stick||TAPGO.c||K.w||K.a||K.s||K.d||K.arrowup||K.arrowdown||K.arrowleft||K.arrowright){this.go=null;pAnim.walk=false;return}
  const T=this.tgt(g.o);if(!T){this.go=null;pAnim.walk=false;return}const dx=T[0]-p.x,dz=T[1]-p.z,d=Math.hypot(dx,dz);
  if(d<=g.r){this.go=null;pAnim.walk=false;if(d>.01)pAnim.head=Math.atan2(dx,dz);if(g.f)try{g.f()}catch(e){console.warn('pops',e)}return}
  const sp=(d>4?5.2:2.6)*dt,k=Math.min(1,sp/d),nx=p.x+dx*k,nz=p.z+dz*k;if(!blocked(nx,nz)){p.x=nx;p.z=nz}else{p.x+=dz/d*sp;p.z-=dx/d*sp}pAnim.walk=true;pAnim.head=Math.atan2(dx,dz)},
 step(dt){if(!this.on()||!this.el())return;this.walk(dt);
  const live=this.ok(),fight=live&&MOB.fightNow?MOB.fightNow():false;
  for(const o of this.list.slice()){if(!live||!this.still(o,fight)){this.kill(o,'out');if(live&&o.ty==='w')this.cool.set(o.key,t+1.5);continue}const left=o.end-t;
   if(left<=0){this.kill(o,'out');this.cool.set(o.key,t+(o.ty==='w'?8:12));continue}
   this.draw(o,left);if(left<1&&!o.b.classList.contains('end')){o.b.classList.remove('in');o.b.classList.add('end')}}
  if(!live||(this.sT-=dt)>0)return;this.sT=.2;if(this.list.length>=3||t<this.nT)return;
  if(this.cool.size>60)for(const [k,v] of this.cool)if(v<t)this.cool.delete(k);
  const [px,pz]=selfXZ(),has=ty=>this.list.filter(o=>o.ty===ty).length,C=[];
  if(!fight&&!this.go&&!TAPGO.c&&!POLICE.act&&has('w')<2&&t>=this.wT)C.push(...this.wallets(px,pz));
  if(has('l')<2)C.push(...this.loot(px,pz));
  if(!fight&&!this.go&&!TAPGO.c&&!POLICE.act){if(!has('h'))C.push(...this.recruits(px,pz));if(!has('d'))C.push(...this.dogs(px,pz))}
  for(const o of C){if(this.list.some(q=>q.key===o.key)||(this.cool.get(o.key)||0)>t)continue;if(this.add(o)){this.nT=t+.5;if(o.ty==='w')this.wT=t+1;return}}}};
//@@ 2090 WICO
/* WICO: tap what you see. Icons hover over the heads of people and over the things near you that you can act on: GREEN to
   buy, use, rent, get in or join in, YELLOW to pinch (rob or pickpocket), RED to shoot. Tap an icon and it happens to that
   person or thing. Red shows over officers and attackers always, and over everyone in range once the gun is out. */
var WICO={els:[],L:[],lt:0,v:new THREE.Vector3(),
 pos(o){if(o.c)TAPGO.pos(o.c);const x=o.c?o.c.x:o.x,z=o.c?o.c.z:o.z;return[x,(o.c?Math.max(0,heightAt(x,z))+(o.c.kind==='l'?1:2.35):o.y),z]},
 shoot(c){const p=player.position;if(!FIGHT.w)armToggle();FIGHT.cd=Math.min(FIGHT.cd,.05);pAnim.head=Math.atan2(c.x-p.x,c.z-p.z);AIMAT={x:c.x,z:c.z,c:c.a?{x:c.x,z:c.z,a:c.a}:c};setTimeout(()=>{AIMAT={x:c.x,z:c.z,c:c.a?{x:c.x,z:c.z,a:c.a}:c};attack();AIMAT=null},FIGHT.w?0:120)},
 list(){const o=[],p=player.position;if(car.driving||MODE||CRIME.state||FIGHT.downT>0||where!=='island'||MAP.open||typeof POLES!=='undefined'&&POLES.pz||typeof STORY!=='undefined'&&STORY.dying)return o;
  if(typeof FRIS!=='undefined'&&FRIS.play)return o;
  const a=TAP1.action();if(a)o.push({k:'g',i:'✋',t:a,x:p.x,y:p.y+2.6,z:p.z,f:()=>useKey()});
  const v=TAP1.veh();if(v&&!a){const x=v.x,z=v.z;o.push({k:'g',i:'⇲',t:'GET IN',x,z,y:Math.max(0,heightAt(x,z))+2.2,f:()=>goGetIn(v)})}
  if(typeof FRIS!=='undefined'&&FRIS.built){const q=FRIS.near(9);if(q)o.push({k:'g',i:'🥏',t:'FRISBEE',x:q.A.x,z:q.A.z,y:Math.max(0,heightAt(q.A.x,q.A.z))+2.4,f:()=>FRIS.join(q)})}
  const W=WEAPONS[FIGHT.w],rr=FIGHT.w?Math.min(30,W.range):7,P=[];
  if(typeof POLICE!=='undefined')for(const c of POLICE.cops)if(c.hp>0&&!c.car){const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<26)P.push({d,c:{a:c,x:c.x,z:c.z,cop:1},red:1})}
  for(const a2 of FIGHT.actors)if(a2.st!=='down'&&a2.hp>0&&!a2.cop){const d=Math.hypot(a2.x-p.x,a2.z-p.z);if(d<(a2.st==='fight'?26:rr))P.push({d,c:{a:a2,x:a2.x,z:a2.z},red:a2.st==='fight'})}
  for(const c of crowdNear(p.x,p.z,rr))P.push({d:c.d,c});
  P.sort((m,n)=>(n.red?1:0)-(m.red?1:0)||m.d-n.d);
  for(const q of P.slice(0,6)){const red=q.red||FIGHT.w>0,c=q.c;
   if(red)o.push({k:'r',i:WICON[3],t:'SHOOT',c,f:()=>this.shoot(TAPGO.pos(c))});
   else if(q.d<6)o.push({k:'y',i:'✋',t:'PINCH',c,f:()=>{TAPGO.c=c;TAPGO.t=0}})}
  return o},
 step(dt){const box=this.box||(this.box=document.getElementById('wico'));if(!box)return;
  if((this.lt-=dt)<=0){this.lt=.15;this.L=this.list();
   while(this.els.length<this.L.length){const b=document.createElement('button');b.type='button';box.appendChild(b);this.els.push(b);
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();usedTouch=true;const o=b.o;if(!o)return;b.classList.add('on');setTimeout(()=>b.classList.remove('on'),150);try{o.f()}catch(err){console.warn('wico',err)}this.lt=0})}}
  const r=box.getBoundingClientRect();
  this.els.forEach((b,k)=>{const o=this.L[k];if(!o){if(b.o){b.o=null;b.style.display='none'}return}
   if(b.o!==o){const h=o.k+o.t;if(b.dataset.h!==h){b.className=o.k;b.innerHTML=`<i>${o.i}</i>${o.t.length>8?'':o.t}`;b.dataset.h=h}b.o=o;b.style.display=''}
   const [x,y,z]=this.pos(o);this.v.set(x,y,z).project(pcam);let vx=this.v.x,vy=this.v.y;if(this.v.z>1){vx=-vx;vy=-1}   // behind the camera: to the bottom edge
   // off screen: pinned to the edge, so it can still be tapped
   const sx=Math.max(30,Math.min(r.width-30,(vx+1)/2*r.width)),sy=Math.max(80,Math.min(r.height-12,(1-vy)/2*r.height));b.style.display='';
   b.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`})}};
