// Banks, clothes shops, garages, and the roadside mechanics who buy the vehicle you are in.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1390 notes on SHOPS
// ---------- banks, clothes shops and garages along the main road ----------
// BANK: deposit carried cash (Heat 0 only); the balance survives arrests and is saved; death ends the run, the savings
//  count on the score card and the balance starts again at 0. CLOTHES: a new look clears Heat 1-3 (₱500 × Heat) when no
//  officer is watching; ₱200 at Heat 0. GARAGE: drive in and stop, then handling (₱1,500), engine (₱2,500) or a free
//  respray; upgrades stay with that vehicle (car.up / parked v.up).
// API: SHOPS.list [{k,x,z,dx,dz,name,area}], SHOPS.bank (balance), SHOPS.step(dt), SHOPS.driveHint(), SHOPS.driveAct(),
//  SHOPS.driveUse(), SHOPS.buy(id), SHOPS.applyUp(), SHOPS.closeMenu().
//@@ 1410 SHOPS, enterVeh (more)
const SHOPS={list:[],ready:false,bank:+(localStorage.getItem('boracay.bank')||0),look:0,near:null,menu:null,
 save(){try{localStorage.setItem('boracay.bank',Math.round(this.bank))}catch(_){}},
 KIND:{bank:{sign:'BANK',col:'#1f4f8c',fg:'#fffaf0',blip:'#3a78e8',lt:'B'},clothes:{sign:'CLOTHES',col:'#c2366e',fg:'#fffaf0',blip:'#ec6a95',lt:'C'},
  garage:{sign:'GARAGE',col:'#2a2830',fg:'#ffd34d',blip:'#ffd34d',lt:'G'}},
 // the main road (primary/secondary/trunk), sampled every 8 m, sorted north to south
 mainPts(){const D=ISL.D,P=[];for(const r of D.roads){if(!/^(primary|secondary|trunk)/.test(r.c))continue;const hw=/^secondary/.test(r.c)?3.75:4,q=r.p;
   for(let i=0;i+3<q.length;i+=2){const a=q[i],b=-q[i+1],c=q[i+2],d=-q[i+3],L=Math.hypot(c-a,d-b);for(let s=0;s<L;s+=8){const k=s/L;P.push({x:a+(c-a)*k,z:b+(d-b)*k,tx:(c-a)/L,tz:(d-b)/L,hw})}}}
  P.sort((p,q)=>p.z-q.z);return P},
 // a roadside building next to main-road sample p: nearest wall point, the door a step outside it towards the road
 site(p,used){let best=null,bd=1e9;
  for(let cx=Math.floor((p.x-30)/32);cx<=Math.floor((p.x+30)/32);cx++)for(let cz=Math.floor((p.z-30)/32);cz<=Math.floor((p.z+30)/32);cz++){const L=ISL.grid.get(cx*100000+cz);if(!L)continue;
   for(const id of L){if(used.has(id))continue;const b=ISL.bl[id];if(!b||!b.p||b.p.length<6)continue;const w=b.x1-b.x0,h=b.z1-b.z0;if(w<5||h<5||w>45||h>45)continue;
    const q=b.p,n=q.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,ax=q[2*i],az=q[2*i+1],ex=q[2*j]-ax,ez=q[2*j+1]-az,l2=ex*ex+ez*ez;if(l2<4)continue;
     const k=Math.max(.2,Math.min(.8,((p.x-ax)*ex+(p.z-az)*ez)/l2)),wx=ax+ex*k,wz=az+ez*k,d=Math.hypot(p.x-wx,p.z-wz);
     if(d<p.hw+1.2||d>p.hw+12||d>=bd)continue;const ux=(p.x-wx)/d,uz=(p.z-wz)/d,dx=wx+ux*1.5,dz=wz+uz*1.5;
     if(blocked(dx,dz)||ISL.roadClr&&ISL.roadClr(dx,-dz)<.2||islandElev(dx,dz)<.3)continue;bd=d;best={id,wx,wz,x:dx,z:dz,dx:ux,dz:uz}}}}
  return best},
 area(x,z){let n='',bd=1e9;for(const l of MAP.labels||[]){const d=Math.hypot(l.x-x,l.z-z);if(d<bd){bd=d;n=l.n}}return n},
 signTex(k,name){const K=this.KIND[k],cv=document.createElement('canvas');cv.width=256;cv.height=name?112:84;const g=cv.getContext('2d');
  g.fillStyle=K.col;g.fillRect(0,0,cv.width,cv.height);g.strokeStyle=K.fg;g.lineWidth=6;g.strokeRect(5,5,cv.width-10,cv.height-10);g.fillStyle=K.fg;g.textAlign='center';g.textBaseline='middle';
  g.font='900 '+(k==='clothes'?46:56)+'px system-ui';g.fillText(K.sign,128,name?44:44);if(name){g.font='700 24px system-ui';g.fillText(name,128,88)}
  const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return [t,cv.width/cv.height]},
 add(k,s,name){const g0=Math.max(islandH(s.x,s.z),.2),[tex,ar]=this.signTex(k,name),H=k==='bank'?1.6:1.3,W=H*ar;
  // a pole sign beside the door; the board always turns to the camera so it reads from any angle
  const px=s.x+s.dz*1.6,pz=s.z-s.dx*1.6,pg=Math.max(islandH(px,pz),.2),top=k==="bank"?6.4:5.6;
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,top,6),toon({color:'#3a3640'}));pole.position.set(px,pg+top/2,pz);pole.castShadow=true;scene.add(pole);
  const sm=new THREE.SpriteMaterial({map:tex,fog:true});const m=new THREE.Sprite(sm);m.center.set(.5,0);m.scale.set(W*1.9,H*1.9,1);m.position.set(px,pg+top-.2,pz);scene.add(m);
  // a lit doormat so the way in is easy to find
  const mat=new THREE.Mesh(new THREE.CircleGeometry(.9,20),new THREE.MeshBasicMaterial({color:this.KIND[k].blip,transparent:true,opacity:.55,depthWrite:false}));mat.rotation.x=-Math.PI/2;mat.position.set(s.x,g0+.06,s.z);scene.add(mat);
  const o={k,x:s.x,z:s.z,dx:s.dx,dz:s.dz,name:name||'',area:this.area(s.x,s.z),sign:m,mat};this.list.push(o);
  MAP.blips.push({x:o.x,z:o.z,kind:'shop_'+k,col:this.KIND[k].blip});return o},
 init(){if(this.ready||!ISL.ready||!ISL.D||!ISL.grid||!MAP.labels)return;this.ready=true;
  const P=this.mainPts();if(!P.length)return;const used=new Set(),placed=[];
  const pick=(k,f,name)=>{const c=Math.floor(f*(P.length-1));for(let o=0;o<P.length/6;o++)for(const sg of [1,-1]){const i=c+sg*o;if(i<0||i>=P.length)continue;const p=P[i];
    if(placed.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<60))continue;const s=this.site(p,used);if(!s)continue;used.add(s.id);placed.push(s);return this.add(k,s,name)}return null};
  [['bank',.18,'BDO'],['bank',.38,'BPI'],['bank',.58,'Metrobank'],['bank',.8,'Landbank'],['clothes',.28],['clothes',.68],['garage',.1],['garage',.48],['garage',.88]].forEach(a=>pick(...a));
  // one clothes shop at D'Mall, on the nearest open shopfront to the plaza
  const dm=MAP.labels.find(l=>l.n==="D'Mall");if(dm){let s=null;for(let r=6;r<70&&!s;r+=6)for(let a=0;a<12&&!s;a++){const p={x:dm.x+Math.cos(a*.52)*r,z:dm.z+Math.sin(a*.52)*r,hw:-1};if(!blocked(p.x,p.z))s=this.site(p,used)}if(s){used.add(s.id);this.add('clothes',s)}}
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.act());
  const ce=document.getElementById('cash');if(ce){const b=document.createElement('b');b.id='bankHud';b.style.cssText='font:800 13px system-ui;color:#9cc8ff;margin-left:8px;text-shadow:1px 1px 0 #1b1622';ce.after(b);
   const u=document.createElement('b');u.id='tuneHud';u.style.cssText='font:800 11px system-ui;color:#1b1622;background:#ffd34d;border-radius:4px;padding:1px 5px;margin-left:6px;display:none';ce.parentNode.appendChild(u)}},
 at(k){const p=player.position,x=car.driving?car.x:p.x,z=car.driving?car.z:p.z;for(const o of this.list)if((!k||o.k===k)&&Math.hypot(o.x-x,o.z-z)<(car.driving?5:2.2))return o;return null},
 seenByCop(){if(CRIME.seen)return true;for(const c of POLICE.cops)if(c.sees&&c.hp>0)return true;return false},
 tap(){return APP||usedTouch?'Tap the yellow button to ':'Press E to '},
 hint(){if(car.driving||MODE||CRIME.state)return '';const o=this.near;if(!o||o.k==='garage')return o&&o.k==='garage'?'Drive a vehicle in here to tune it':'';
  if(o.k==='bank'){if(CRIME.heat>0)return "The bank won't serve you while police are after you";return CRIME.cash>0?this.tap()+'deposit ₱'+CRIME.cash.toLocaleString()+' (banked ₱'+Math.round(this.bank).toLocaleString()+')':'Bank: nothing to deposit · banked ₱'+Math.round(this.bank).toLocaleString()}
  const h=CRIME.heat;if(h>=4)return 'Too hot to shop';const cost=h?500*h:200;return this.tap()+'change your outfit (₱'+cost.toLocaleString()+(h?', loses the police':'')+')'},
 act(){const o=this.near;if(!o||car.driving||CRIME.state)return '';if(o.k==='bank')return CRIME.heat?'':CRIME.cash>0?'DEPOSIT':'';if(o.k==='clothes')return CRIME.heat>=4?'':'CHANGE';return ''},
 use(){const o=this.near;if(!o||car.driving||MODE||CRIME.state)return false;
  if(o.k==='bank'){if(CRIME.heat>0){toast("The bank won't serve you while police are after you",2);return true}if(CRIME.cash<=0){toast('Nothing to deposit',1.4);return true}
   const n=CRIME.cash;this.bank+=n;CRIME.cash=0;CRIME.shown=0;this.save();toast(o.name+' bank: deposited ₱'+n.toLocaleString()+' · balance ₱'+Math.round(this.bank).toLocaleString(),2.6);
   if(typeof SFX!=='undefined'&&SFX.play)try{SFX.play('cash')}catch(_){}return true}
  if(o.k==='clothes'){const h=CRIME.heat;if(h>=4){toast('Too hot to shop',1.6);return true}
   if(h&&this.seenByCop()){toast('An officer is watching: lose them first',1.8);return true}const cost=h?500*h:200;
   if(CRIME.cash<cost){toast('A new look costs ₱'+cost.toLocaleString(),1.6);return true}CRIME.cash-=cost;this.restyle();
   if(h){const was=CRIME.heat;CRIME.heat=0;CRIME.pts=0;CRIME.last=null;CRIME.calls.length=0;CRIME.emit('heat',0,was);toast('New look: the police lose you · '+CLOTHES.desc(),3.6)}else toast('New look: '+CLOTHES.desc(),3.6);return true}
  return false},
 restyle(){CLOTHES.shopNext()},
 // ---- garage, from the driving seat
 driveAt(){if(!car.driving||MODE||CRIME.state)return null;const o=this.at('garage');return o&&Math.hypot(car.vx,car.vz)<1.2?o:null},
 driveHint(){if(this.menu)return '';const o=this.driveAt();if(o)return (APP||usedTouch?'Tap TUNE':'Press E')+' to tune this '+VT[car.type].n;
  const g=this.at('garage');return g&&car.driving?'Stop in the garage to tune':''},
 driveAct(){return this.driveAt()&&!this.menu?'TUNE':''},
 driveUse(){if(this.menu){this.closeMenu();return true}const o=this.driveAt();if(!o)return false;this.openMenu();return true},
 applyUp(){const base=VT[car.type].P,u=car.up;if(!u||!(u.h||u.e)){car.P=base}else{const h=u.h?1:0,e=u.e?1:0;
   car.P=Object.assign({},base,{grip:base.grip*(1+.38*h),steer:base.steer*(1+.22*h),brk:base.brk*(1+.15*h),acc:base.acc*(1+.45*e),top:base.top*(1+.22*e)})}car.P=l1P(car.P);
  const b=document.getElementById('tuneHud');if(b){const on=car.driving&&u&&(u.h||u.e);b.style.display=on?'':'none';if(on)b.textContent='TUNED'+(u.h?' · GRIP':'')+(u.e?' · ENGINE':'')}},
 openMenu(){const fr=document.getElementById('frame');if(!fr)return;const m=document.createElement('div');this.menu=m;
  m.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:40;background:#1b1622ee;border:3px solid #ffd34d;border-radius:10px;padding:12px 14px;color:#fffaf0;font:700 14px system-ui;min-width:240px;text-align:center';
  const u=car.up||{},row=(id,t,dis)=>`<button data-b="${id}" ${dis?'disabled':''} style="display:block;width:100%;margin:6px 0;padding:10px;font:800 15px system-ui;border-radius:8px;border:2px solid #1b1622;background:${dis?'#555':'#ffd34d'};color:#1b1622">${t}</button>`;
  m.innerHTML='<div style="font:900 18px system-ui;color:#ffd34d;margin-bottom:4px">GARAGE</div><div style="opacity:.8;margin-bottom:6px">'+VT[car.type].n+' · cash ₱'+CRIME.cash.toLocaleString()+'</div>'+
   row('h',u.h?'Handling ✓':'Handling · ₱1,500',u.h)+row('e',u.e?'Engine ✓':'Engine · ₱2,500',u.e)+row('c','Respray · free')+row('x','Done');
  for(const b of m.querySelectorAll('button')){const f=ev=>{ev.stopPropagation();ev.preventDefault();this.buy(b.dataset.b)};b.addEventListener('pointerdown',f);b.addEventListener('touchstart',ev=>ev.stopPropagation(),{passive:true})}
  fr.appendChild(m)},
 closeMenu(){if(this.menu){this.menu.remove();this.menu=null}},
 buy(id){if(id==='x'){this.closeMenu();return}const u=car.up||(car.up={});
  if(id==='h'||id==='e'){const cost=id==='h'?1500:2500;if(u[id])return;if(CRIME.cash<cost){toast('Not enough cash: ₱'+cost.toLocaleString(),1.6);return}CRIME.cash-=cost;u[id]=1;this.applyUp();toast(id==='h'?'Handling upgraded: more grip, sharper steering':'Engine upgraded: faster and quicker',2)}
  if(id==='c'){const T=VT[car.type],hp=car.hp;setCarType(car.type,(car.ci+1)%T.cols.length);car.hp=hp;this.applyUp();toast('Fresh paint',1.4)}
  this.closeMenu();if(id!=='c'||1)this.openMenu()},
 step(dt){this.init();if(!this.ready)return;this.near=car.driving?null:this.at();
  if(this.menu&&!this.driveAt())this.closeMenu();
  const b=document.getElementById('bankHud');if(b){const s=this.bank>0?'Bank ₱'+Math.round(this.bank).toLocaleString():'';if(b.textContent!==s)b.textContent=s}
  const tb=document.getElementById('tuneHud');if(tb){const u=car.up,on=car.driving&&u&&(u.h||u.e);if((tb.style.display!=='none')!==!!on)this.applyUp()}
  for(const o of this.list)if(o.mat)o.mat.material.opacity=.4+.2*Math.sin(t*3+o.x)}
};
// upgrades travel with the vehicle: the one you leave keeps them, the one you take brings its own
{const ev=enterVeh;enterVeh=function(v){const old=car.up||null,before=new Set(VEH),same=v===car,nu=v&&v.up||null;const r=ev.apply(this,arguments);
  if(!same&&car.driving){for(const q of VEH)if(!before.has(q)&&q.mode==='parked'){q.up=old;break}car.up=nu;SHOPS.applyUp()}return r}}
//@@ 1500 MECH, timer
/* ---------- MECH: roadside mechanics who buy the vehicle you drive into their bay ----------
   Four open-front workshops on the main road (Manoc-Manoc, D'Mall, Balabag, Yapak): a MECHANIC sign, a two-post lift over
   a marked bay, a tyre stack and an oil drum. Stop a road vehicle on the bay and E / SELL sells it: value for its kind x its
   condition x what that mechanic pays (40-60%), knocked down while the police are after you; refused while they can see you,
   or when it is on fire. One car per workshop every 90 s. API: MECH.list, MECH.price(o), MECH.sell(), MECH.at(). */
var MECH={list:[],ready:false,tried:0,coolS:90,
 VAL:{'pickup':36000,'e-trike':18000,'tricycle':16000,'multicab':24000,'van':40000,'scooter':10000,'motorbike':14000,'bicycle':1600,'mountain bike':4500,'pedicab':2400,
  'hatchback':32000,'SUV':52000,'shuttle':44000,'golf cart':12000,'box truck':48000,'ATV':18000,'jeepney':40000,'4x4':60000,'trail pickup':56000},
 SPOTS:[['Manoc-Manoc Motors',1397,3455,.6],["D'Mall Auto Repair",null,null,.45,"D'Mall"],['Balabag Vulcanizing & Repair',-1085,453,.5],['Yapak Garage',-1497,-2178,.4]],
 init(){if(this.ready||typeof SHOPS==='undefined'||!SHOPS.ready||!ISL.grid||!ISL.bl||!MAP.labels)return;if(++this.tried>3)return;this.ready=true;
  const P=SHOPS.mainPts();if(!P.length)return;const used=new Set(),taken=[].concat(SHOPS.list,typeof SVC!=='undefined'&&SVC.list||[]);
  for(const [n,ax,az,rate,lab] of this.SPOTS){let x=ax,z=az;if(lab){const L=MAP.labels.find(l=>l.n===lab);if(!L)continue;x=L.x;z=L.z}
   const near=P.map(p=>[Math.hypot(p.x-x,p.z-z),p]).filter(q=>q[0]<700).sort((a,b)=>a[0]-b[0]);let s=null;
   for(const [,p] of near){if(taken.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<55)||this.list.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<200))continue;s=SHOPS.site(p,used);if(s)break}
   if(s){used.add(s.id);this.add(n,s,rate)}}
  const H=SHOPS.driveHint,A=SHOPS.driveAct,U=SHOPS.driveUse;
  SHOPS.driveHint=function(){return MECH.hint()||H.call(this)};SHOPS.driveAct=function(){return MECH.act()||A.call(this)};SHOPS.driveUse=function(){return MECH.use()||U.call(this)}},
 add(n,s,rate){const g0=Math.max(islandH(s.x,s.z),.2),G=new THREE.Group(),tx=s.dz,tz=-s.dx,yaw=Math.atan2(s.dx,s.dz);
  const at=(o,a,b,y)=>{o.position.set(s.x+tx*a-s.dx*b,g0+y,s.z+tz*a-s.dz*b);o.rotation.y=yaw;o.castShadow=true;G.add(o);return o};
  const M=c=>toon({color:c});
  /* the bay: a dark pad with yellow edge stripes, under a two-post lift */
  const pad=new THREE.Mesh(new THREE.PlaneGeometry(3.6,5.2),new THREE.MeshBasicMaterial({map:this.padTex(),transparent:true,opacity:.85,depthWrite:false}));
  pad.rotation.set(-Math.PI/2,0,yaw);pad.position.set(s.x-s.dx*.4,g0+.05,s.z-s.dz*.4);pad.renderOrder=1;G.add(pad);
  for(const sg of [-1,1]){at(new THREE.Mesh(new THREE.BoxGeometry(.22,2.6,.22),M('#f2c21b')),sg*2,1.2,1.3);at(new THREE.Mesh(new THREE.BoxGeometry(.9,.08,.16),M('#3a3640')),sg*1.55,1.2,.5)}
  at(new THREE.Mesh(new THREE.BoxGeometry(4.2,.18,.2),M('#f2c21b')),0,1.2,2.62);
  /* a shade roof over the bay: four thin posts and a corrugated sheet */
  for(const a of [-2.4,2.4])for(const b of [-1.6,2.6])at(new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,3.4,5),M('#5a5560')),a,b,1.7);
  at(new THREE.Mesh(new THREE.BoxGeometry(5.2,.08,4.8),M('#8fa3ad')),0,.5,3.42);
  /* tyres and a drum */
  for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.32,.13,6,10),M('#1e1c22'));t.rotation.x=Math.PI/2;t.position.set(s.x+tx*3.3+s.dx*.3,g0+.13+i*.25,s.z+tz*3.3+s.dz*.3);t.castShadow=true;G.add(t)}
  at(new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.9,10),M('#c8322b')),-3.2,.4,.45);at(new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.9,10),M('#2f6fe0')),-3.25,-.3,.45);
  /* the sign on a pole beside the bay */
  const [tex,ar]=this.signTex(n),Hs=1.25,Ws=Hs*ar,px=s.x+tx*3.4-s.dx*.6,pz=s.z+tz*3.4-s.dz*.6,pg=Math.max(islandH(px,pz),.2);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,5.6,6),M('#3a3640'));pole.position.set(px-tx*.9+s.dx*.6,pg+2.8,pz-tz*.9+s.dz*.6);pole.castShadow=true;G.add(pole);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,fog:true}));sp.center.set(.5,0);sp.scale.set(Ws*1.9,Hs*1.9,1);sp.position.set(pole.position.x,pg+5.4,pole.position.z);G.add(sp);
  scene.add(G);const o={n,x:s.x-s.dx*.4,z:s.z-s.dz*.4,dx:s.dx,dz:s.dz,rate,G,pad,cool:0};this.list.push(o);
  MAP.blips.push({x:o.x,z:o.z,kind:'shop_mech',col:'#ff8a3a'});if(SHOPS.KIND&&!SHOPS.KIND.mech)SHOPS.KIND.mech={sign:'MECHANIC',col:'#c8322b',fg:'#fffaf0',blip:'#ff8a3a',lt:'M'};return o},
 padTex(){const c=document.createElement('canvas');c.width=64;c.height=96;const g=c.getContext('2d');g.fillStyle='#2a2830';g.fillRect(0,0,64,96);
  g.fillStyle='#f2c21b';for(let i=-96;i<96;i+=16){g.save();g.beginPath();g.rect(0,0,64,6);g.rect(0,90,64,6);g.rect(0,0,5,96);g.rect(59,0,5,96);g.clip();g.translate(i,0);g.rotate(.5);g.fillRect(0,-20,7,140);g.restore()}
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;return t},
 signTex(n){const cv=document.createElement('canvas');cv.width=256;cv.height=112;const g=cv.getContext('2d');g.fillStyle='#c8322b';g.fillRect(0,0,256,112);
  g.strokeStyle='#fffaf0';g.lineWidth=6;g.strokeRect(5,5,246,102);g.fillStyle='#fffaf0';g.textAlign='center';g.textBaseline='middle';g.font='900 44px system-ui';g.fillText('MECHANIC',128,42,232);
  g.font='700 20px system-ui';g.fillText(n,128,88,232);const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return [t,256/112]},
 /* the workshop whose bay the car is on */
 at(){if(!car.driving||!car.spawned||MODE||CRIME.state)return null;for(const o of this.list)if(Math.hypot(o.x-car.x,o.z-car.z)<4.2)return o;return null},
 vname(){return (typeof VT!=='undefined'&&VT[car.type]&&VT[car.type].n)||'vehicle'},
 /* what this mechanic pays for the car you are in, or a reason not to */
 price(o){if(car.burnT!=null)return {no:"It's on fire: nobody's buying that"};
  if(CRIME.heat>0&&typeof SHOPS.seenByCop==='function'&&SHOPS.seenByCop())return {no:'Too hot — lose the cops first'};
  if(o.cool>performance.now())return {no:'Come back later — the bay is full ('+Math.ceil((o.cool-performance.now())/1000)+' s)'};
  const nm=this.vname(),mx=typeof dmgMax==='function'?dmgMax(car):100,base=this.VAL[nm]||mx*200,hp=car.hp==null?mx:car.hp,cond=Math.max(.15,Math.min(1,hp/mx));
  const up=car.up?(car.up.h?750:0)+(car.up.e?1250:0):0,hot=CRIME.heat>0?Math.max(.4,1-.12*CRIME.heat):1;
  return {v:Math.max(100,Math.round((base*cond*o.rate+up)*hot/50)*50),cond,hot:hot<1}},
 tap(){return APP||usedTouch?'Tap SELL':'Press E'},
 hint(){const o=this.at();if(!o)return '';const q=this.price(o),sp=Math.hypot(car.vx,car.vz);if(q.no)return q.no;
  if(sp>1.5)return 'Stop on the bay to sell this '+this.vname()+' to '+o.n;
  return this.tap()+' · Sell this '+this.vname()+' to the mechanic · ₱'+q.v.toLocaleString()+(q.cond<.95?' ('+Math.round(q.cond*100)+'% condition)':'')+(q.hot?' · hot car, low offer':'')},
 act(){const o=this.at();if(!o||Math.hypot(car.vx,car.vz)>1.5)return '';return this.price(o).no?'':'SELL'},
 use(){const o=this.at();if(!o)return false;const q=this.price(o);if(q.no){toast(q.no,2);return true}
  if(Math.hypot(car.vx,car.vz)>1.5){toast('Stop on the bay first',1.4);return true}
  this.sell(o,q.v);return true},
 sell(o,v){const nm=this.vname();exitCar();car.spawned=false;car.root.visible=false;car.vx=car.vz=0;car.hp=null;car.burnT=null;car.up=null;
  if(typeof SHOPS.applyUp==='function')try{SHOPS.applyUp()}catch(_){}
  addCash(v,o.x,o.z);if(typeof SCORE!=='undefined'){SCORE.cash-=v;SCORE.sold=(SCORE.sold||0)+1;SCORE.soldV=(SCORE.soldV||0)+v}
  o.cool=performance.now()+this.coolS*1000;toast('Sold the '+nm+' to '+o.n+' · +₱'+v.toLocaleString(),3);
  if(typeof SFX!=='undefined'&&SFX.play)try{SFX.play('cash')}catch(_){}},
 step(){if(!this.ready)this.init()}};
setInterval(()=>{try{MECH.step()}catch(e){console.warn('mech',e)}},500);
