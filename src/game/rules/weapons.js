// The weapons, your guns and armour, the weapon wheel and the sniper rifle.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0340 WEAPONS, FIGHT


// ---------- weapons, fights and blood ----------
// Tab or right mouse (or the ARMED button) toggles between unarmed and the pistol; 1 unarmed, 2 armed.
// Click or F attacks. Bystanders who are hit step out of the crowd as their own figures: most run, some fight back.
const WEAPONS=[{n:'Unarmed',k:'none'},{n:'Fist',k:'fist',range:1.7,dmg:21,cd:.38,cone:1},{n:'Knife',k:'knife',range:1.9,dmg:60,cd:.5,cone:1},{n:'Pistol',k:'gun',range:45,dmg:70,cd:.32,cone:.28}];
const FIGHT={w:0,hp:100,hurtT:0,downT:0,cd:0,tip:0,actors:[],bodies:[],flash:0,noise:null};   // noise: {x,z,r,t} of the last attack, for anyone nearby to react to
//@@ 0420 equip, WICON, WHEEL, buildWheel, armToggle, notes on ARMS
function equip(i){if(PEACE)i=0;if(i===3&&typeof ARMS!=='undefined'&&!ARMS.any())i=ARMS.knife?2:1;if(i===2&&typeof ARMS!=='undefined'&&!ARMS.knife)i=1;FIGHT.w=i;FIGHT.tip=i?4:0;const e=document.getElementById('wName');if(e)e.textContent=WEAPONS[i].n;const ic=document.getElementById('wIcon');if(ic)ic.innerHTML=WICON[i];if(typeof ARMS!=='undefined')ARMS.hud()}
// pixel icons for the wheel and the HUD (16 x 16 grid)
const WICON=[
 '<svg viewBox="0 0 16 16"><path fill="none" stroke="currentColor" stroke-width="2" d="M4 4l8 8M12 4l-8 8"/></svg>',
 '<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="currentColor" d="M3 5h9v1h1v5h-1v2H5v-1H4v-1H3zM2 6h1v3H2z"/><path fill="#2a2236" d="M5 7h1v2H5zM7 7h1v2H7zM9 7h1v2H9z"/></svg>',
 '<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="#d9dee5" d="M2 9h8V8h2v1h1v2H2z"/><path fill="currentColor" d="M10 7h1v5h-1zM11 9h4v2h-4z"/></svg>',
 '<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="currentColor" d="M2 5h12v3H8v1H7v4H4V8H2z"/><path fill="#2a2236" d="M8 8h2v2H8z"/></svg>'];
const WHEEL={open:false,sel:0,cx:0,cy:0,mode:'mouse'};
function buildWheel(){
 const el=document.getElementById('wheel');const SEG=[[1,-90],[2,0],[3,90],[0,180]];   // fist top, knife right, pistol bottom, unarmed left
 let h='<svg viewBox="-100 -100 200 200">';
 for(const [i,a] of SEG){const a0=(a-42)*Math.PI/180,a1=(a+42)*Math.PI/180,R=96,r=40,P=(rr,aa)=>`${(rr*Math.cos(aa)).toFixed(1)} ${(rr*Math.sin(aa)).toFixed(1)}`;
  h+=`<path class="seg" data-i="${i}" d="M${P(r,a0)}L${P(R,a0)}A${R} ${R} 0 0 1 ${P(R,a1)}L${P(r,a1)}A${r} ${r} 0 0 0 ${P(r,a0)}Z"/>`;
  const ix=68*Math.cos(a*Math.PI/180),iy=68*Math.sin(a*Math.PI/180);h+=`<g transform="translate(${(ix-13).toFixed(1)} ${(iy-17).toFixed(1)})" class="ico" data-i="${i}"><svg width="26" height="26">${WICON[i].replace('<svg ','<svg width="26" height="26" ')}</svg></g><text x="${ix.toFixed(1)}" y="${(iy+20).toFixed(1)}" text-anchor="middle">${WEAPONS[i].n}</text>`}
 h+='<circle r="34" class="mid"/></svg>';el.innerHTML=h;
 el.addEventListener('click',e=>{if(WHEEL.mode!=='tap')return;const s=e.target.closest('[data-i]');if(s){equip(+s.dataset.i);closeWheel(false)}else closeWheel(false);e.preventDefault()});
 el.addEventListener('contextmenu',e=>e.preventDefault());
}
function armToggle(){equip(FIGHT.w===3?0:3);toast(FIGHT.w?'Armed':'Unarmed',.9)}   /* armToggle: holding the gun or not */
/* ARMS: your guns and armour. You start with nothing: the first pocket you pick has a knife in it, and police pistols come off the first officer you take down.
   Police carry better guns (and vests) as Heat rises; whatever an officer had drops where he falls, with a coloured
   light beam and a name over it. You always hold the best gun you have; when its ammo runs out you drop back a step. */
//@@ 0440 notes on SNIPE
/* SNIPE: the sniper rifle. Tap PRONE (X on a keyboard) to lie flat on your stomach: the view drops into a zoomed scope with a
   crosshair, the stick (or WASD) swings the aim, and FIRE puts a heavy round into whoever sits under the crosshair, out to 95 m.
   GET UP (or X again) to stand. One rifle waits on the shrine platform on top of Willy's Rock; police at Heat 3+ sometimes drop one. */
//@@ 0480 SNIPE
var SNIPE={on:false,yaw:0,pitch:0,el:null,
 place(){const R=ROCKW;if(R.y0==null)R.h(R.X,R.Z);const c=Math.cos(R.A),s=Math.sin(R.A),lx=2.2,lz=1.2,x=R.X+lx*c+lz*s,z=R.Z-lx*s+lz*c;
  ARMS.drop('sniper',x,z,'SNIPER RIFLE',true);const d=ARMS.drops[ARMS.drops.length-1];d.g.position.y=R.y0+6.23},
 can(){return ARMS.has.sniper&&(ARMS.ammo.sniper||0)>0&&!car.driving&&!MODE&&!CRIME.state&&FIGHT.downT<=0&&!(SEA&&SEA.sw)},
 toggle(){if(this.on){this.stop();return}if(!ARMS.has.sniper){toast('You need a sniper rifle. One is said to be up on Willy\'s Rock',2.4);return}
  if(!this.can()){toast(ARMS.has.sniper&&!(ARMS.ammo.sniper>0)?'No sniper rounds left':'You cannot lie down here',1.6);return}
  this.on=true;this.yaw=pAnim.head||0;this.pitch=0;this.ui(true);toast('Prone: steer the crosshair with the stick, FIRE to shoot, GET UP to stand',2.6)},
 stop(){this.on=false;this.ui(false)},
 ui(on){if(!this.el){const e=document.createElement('div');e.id='scope';e.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:4;display:none;background:radial-gradient(circle at 50% 50%,transparent 0,transparent 34%,rgba(0,0,0,.88) 35%)';
   e.innerHTML='<div style="position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:rgba(0,0,0,.75)"></div><div style="position:absolute;top:50%;left:0;right:0;height:2px;margin-top:-1px;background:rgba(0,0,0,.75)"></div><div style="position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border-radius:50%;border:2px solid #ff3b3b"></div><div id="scopeN" style="position:absolute;left:50%;bottom:22%;transform:translateX(-50%);color:#fff;font:800 13px system-ui;text-shadow:0 1px 2px #000"></div>';
   (document.getElementById('frame')||document.body).appendChild(e);this.el=e}this.el.style.display=on?'block':'none';if(typeof MOB!=='undefined')MOB.lay=''},
 aim(mx,my,dt){this.yaw-=mx*dt*.9;this.pitch=Math.max(-.35,Math.min(.25,this.pitch-my*dt*.5));pAnim.head=this.yaw;pAnim.walk=false},
 step(dt){if(!this.on)return;if(!this.can()){this.stop();return}const n=document.getElementById('scopeN');if(n)n.textContent='SNIPER · '+(ARMS.ammo.sniper||0)+' rounds'+(FIGHT.cd>0?' · reloading':'')},
 cam(){if(!this.on)return;const p=player.position,hx=Math.sin(this.yaw),hz=Math.cos(this.yaw);
  pcam.position.set(p.x+hx*.9,p.y+.55,p.z+hz*.9);pcam.up.set(0,1,0);pcam.lookAt(p.x+hx*60,p.y+.55+Math.tan(this.pitch)*60,p.z+hz*60);
  if(Math.abs(pcam.fov-16)>.01){pcam.fov=16;pcam.updateProjectionMatrix()}},
 /* the round: the person closest to the crosshair line, within reach (walls still stop it, in attack) */
 fire(){if(FIGHT.cd>0)return;if(!(ARMS.ammo.sniper>0)){toast('No sniper rounds left',1.4);this.stop();return}
  const p=player.position,hx=Math.sin(this.yaw),hz=Math.cos(this.yaw);let best=null,bs=1e9;
  const look=o=>{const rx=o.x-p.x,rz=o.z-p.z,al=rx*hx+rz*hz;if(al<1||al>95)return;const off=Math.abs(rx*hz-rz*hx);if(off>.5+al*.012)return;if(off/al<bs){bs=off/al;best=o}};
  for(const a of FIGHT.actors)if(a.st!=='down')look({x:a.x,z:a.z,a});for(const c of crowdNear(p.x,p.z,95))look(c);
  const W=WEAPONS[3],keep={n:W.n,dmg:W.dmg,cd:W.cd,range:W.range,cone:W.cone},cur=ARMS.cur,w=FIGHT.w,G=ARMS.G.sniper;
  Object.assign(W,{n:G.n,dmg:G.dmg,cd:G.cd,range:G.range,cone:G.cone});ARMS.cur='sniper';FIGHT.w=3;
  AIMAT={x:best?best.x:p.x+hx*95,z:best?best.z:p.z+hz*95,c:best?(best.a?{x:best.x,z:best.z,a:best.a}:best):null};
  try{attack()}finally{Object.assign(W,keep);ARMS.cur=cur;FIGHT.w=w;FIGHT.cd=G.cd;AIMAT=null}
  pAnim.head=this.yaw;if(!(ARMS.ammo.sniper>0)){ARMS.has.sniper=false;toast('Sniper rifle empty',1.6);this.stop()}}};
//@@ 0500 ARMS, openWheel, closeWheel, markWheel, wheelMove
var ARMS={kits:new Map(),dmgK:0,
 G:{pistol:{n:'Pistol',dmg:70,cd:.32,range:45,cone:.28,col:'#ffd34d'},
  shotgun:{n:'Shotgun',dmg:120,cd:.85,range:24,cone:.45,add:8,col:'#ff9a3c'},
  uzi:{n:'Uzi',dmg:30,cd:.1,range:32,cone:.35,add:45,col:'#7dd3ff'},
  gl:{n:'Grenade launcher',dmg:0,cd:1.2,range:40,cone:.5,add:4,col:'#9dff6a'},
  flame:{n:'Flamethrower',dmg:22,cd:.12,range:9,cone:.6,add:80,col:'#ff5a2a'},
  sniper:{n:'Sniper rifle',dmg:260,cd:1.1,range:95,cone:.22,add:10,col:'#e8e8ff'}},
 ARM:{vest:{n:'Vest',v:50,col:'#4aa8ff'},heavy:{n:'Army vest',v:100,col:'#8fae4a'},helmet:{n:'Helmet',col:'#ffd84a'},knees:{n:'Knee pads',col:'#ff9ad0'}},
 wear:{},gearG:null,gearKey:'',
 ORDER:['pistol','shotgun','uzi','gl','flame','sniper'],
 has:{},ammo:{},cur:null,armour:0,drops:[],nades:[],burst:0,inBurst:false,tags:new Map(),told:false,
 /* the gang bandana, in the body's own frame (head 1.52-1.80 m, eyes at 1.69): a red cloth over the crown, its front edge
    above the brows and sloping down to the knot at the back, two tails hanging. Fixed to the body, so it moves with the head */
 band(){const g=new THREE.Group(),m=this._bm||(this._bm=new THREE.MeshLambertMaterial({color:'#e3122b'})),m2=this._bm2||(this._bm2=new THREE.MeshLambertMaterial({color:'#b80c20'}));m.userData.noCut=1;m2.userData.noCut=1;const
   b=(w,h,d,x,y,z,rx,mt)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt||m);q.position.set(x,y,z);q.rotation.x=rx||0;g.add(q)};
  b(.3,.09,.3,0,1.845,-.005);b(.3,.13,.3,0,1.765,-.02,-.3);b(.31,.05,.06,0,1.76,-.16,0,m2);b(.07,.2,.04,-.04,1.63,-.18,.15,m2);b(.07,.17,.04,.05,1.64,-.18,-.1,m2);
  g.traverse(o=>{o.userData.noCut=1;o.castShadow=true});return g},
 /* the player's: the rig has no head bone to hang it on, so copy the body's matrix each frame (like the handcuffs) */
 bandStep(){if(typeof PL3D==='undefined'||!PL3D.ok||!PL3D.cur)return;const L=PL3D.look||{},un=!!L.tricorn||(!L.nohat&&!L.bandana);let B=this.bandG;if(!B||B.userData.un!==un){if(B){player.remove(B);B.geometry.dispose()}B=this.bandG=new THREE.Mesh(FIG.scarf('#e3122b',un),this._pm||(this._pm=toon({vertexColors:true})));this._pm.userData.noCut=1;B.userData={noCut:1,un};B.castShadow=true;B.matrixAutoUpdate=false;player.add(B)}   /* a full scarf, or a band under the hat */
  const M=PL3D.cur;
  B.visible=!PEACE&&!this.wear.helmet&&player.visible;   /* no bandana in Level 1 */if(!B.visible)return;if(M.fig.worn!==B){M.fig.worn=B;if(M.fig.headW)B.matrix.copy(M.fig.headW)}},
 spdK(){const w=this.wear||{};return (w.vest==='heavy'?.88:1)*(w.knees?1.15:1)},
 /* the gear you have on, on your own body */
 gear(){const w=this.wear;this.bandStep();const key=(w.vest||'')+'|'+(w.helmet?1:0)+'|'+(w.knees?1:0);
  if(!this.gearG){this.gearG=new THREE.Group();player.add(this.gearG)}const G=this.gearG;
  if(key!==this.gearKey){this.gearKey=key;while(G.children.length)G.remove(G.children[0]);
   if(w.vest){const v=this.model(w.vest);v.scale.setScalar(.72);v.position.set(0,1.0,.0);G.add(v)}
   if(w.helmet){const h=this.model('helmet');h.scale.setScalar(.8);h.position.set(0,1.78,0);G.add(h)}
   if(w.knees){const k=this.model('knees');k.scale.setScalar(.75);k.position.set(0,.5,.08);G.add(k)}
   G.traverse(o=>{o.userData.noCut=1})}
  const ps=typeof pAnim!=='undefined'?pAnim.pose:'';G.rotation.y=typeof pAnim!=='undefined'?pAnim.head||0:0;
  G.visible=!!key.replace(/[|0]/g,'')&&!car.driving&&!MODE&&FIGHT.downT<=0&&!['swim','kite','boat','horse','wbike','lie'].includes(ps)&&!(pAnim.pick&&t<pAnim.pick.t0+pAnim.pick.dur)},   /* knee pads hide while kneeling */
 any(){return this.ORDER.some(k=>this.has[k])},
 best(){for(let i=this.ORDER.length-1;i>=0;i--){const k=this.ORDER[i];if(this.has[k])return k}return null},
 /* hold the best gun: copy its numbers into the gun slot the rest of the game already uses */
 pick(){const k=this.best();this.cur=k;if(!k){if(FIGHT.w===3)equip(0);this.hud();return}const G=this.G[k],W=WEAPONS[3];W.n=G.n;W.dmg=G.dmg;W.cd=G.cd;W.range=G.range;W.cone=G.cone;this.hud()},
 hud(){const e=document.getElementById('wName');if(!e)return;const k=this.cur;
  if(FIGHT.w===3&&k)e.textContent=this.G[k].n+(k==='pistol'?'':' · '+this.ammo[k]);else e.textContent=WEAPONS[FIGHT.w].n},
 give(k,n){if(PEACE&&k!=='heart')return;const had=this.has[k];this.has[k]=true;if(k!=='pistol')this.ammo[k]=(this.ammo[k]||0)+n;const was=this.cur;this.pick();
  if(this.cur===k&&FIGHT.w!==3&&CRIME.heat>0)equip(3);this.hud();
  toast((had?'+ ':'')+this.G[k].n.toUpperCase()+(k==='pistol'?'':' · '+n+(k==='flame'?' fuel':k==='shotgun'?' shells':k==='gl'?' grenades':' rounds'))+(was!==k&&this.cur===k&&was?' · now your best gun':''),2.2)},
 /* one shot spent: ammo down, and a gun that runs dry is dropped for the next best */
 spent(){const k=this.cur;if(!k||k==='pistol')return;if(--this.ammo[k]<=0){this.ammo[k]=0;this.has[k]=false;this.burst=0;toast(this.G[k].n+' empty',1.4);this.pick()}else this.hud();
  if(k==='uzi'&&!this.inBurst)this.burst=3},
 /* damage for the gun in hand at distance d: the shotgun is brutal close and weak far */
 hitW(W,d){if(this.cur!=='shotgun')return W;return Object.assign({},W,{dmg:d<6?130:Math.max(25,130-(d-6)*6)})},
 /* grenade launcher and flamethrower don't fire bullets: handled here (true = done) */
 fire(hx,hz,best){const k=this.cur,p=player.position;
  /* the shotgun (Beta 1.52): 8 pellets fanned over about 36 degrees, each stopped by the first person, wall or tree in its way, so
     one blast can drop two or three people standing close together. Every pellet that lands adds damage (fewer far away). It kicks:
     you are shoved back about 0.7 m and the view shakes */
  if(k==='shotgun'){const W=WEAPONS[FIGHT.w],Rg=W.range||24,SP=.31,N=8,y0=p.y+1.38;
   if(best){const dx=best.x-p.x,dz=best.z-p.z,d=Math.hypot(dx,dz);if(d>.3){hx=dx/d;hz=dz/d}}pAnim.head=Math.atan2(hx,hz);
   const L=[];for(const a of FIGHT.actors)if(a.st!=='down'&&a.hp>0)L.push(a);for(const c of crowdNear(p.x,p.z,Rg))L.push(c);
   const hit=new Map(),seg=[];
   for(let i=0;i<N;i++){const j=(i/(N-1)-.5)*2*SP+(Math.random()-.5)*.06,cj=Math.cos(j),sj=Math.sin(j),ux=hx*cj-hz*sj,uz=hx*sj+hz*cj;
    let e=Rg*(.85+Math.random()*.15);for(let q=1;q<e;q+=.7)if(pushOutB(p.x+ux*q,p.z+uz*q,.05)){e=q;break}
    let tb=null;for(const o of L){const rx=o.x-p.x,rz=o.z-p.z,al=rx*ux+rz*uz;if(al<.3||al>e)continue;if(Math.abs(rx*uz-rz*ux)<.5){tb=o;e=al}}
    if(tb)hit.set(tb,(hit.get(tb)||0)+1);seg.push(p.x+ux*.55,y0,p.z+uz*.55,p.x+ux*e,tb?gy(p.x+ux*e,p.z+uz*e)+1.1:y0-.3*e/Rg,p.z+uz*e)}
   try{dmgShot(p.x,p.z,hx,hz,Rg*.6)}catch(_){}   /* the middle of the blast still hits a car in the way */
   for(const [o,n] of hit){const d=Math.hypot(o.x-p.x,o.z-p.z)||1,a=o.st?o:promote(o);if(!a)continue;const w=this.hitW(W,d);hitActor(a,Object.assign({},w,{dmg:w.dmg*Math.min(1,.4+.2*n)}),(o.x-p.x)/d,(o.z-p.z)/d)}
   this.pellets(seg);if(!car.driving&&!MODE)this.kick={x:-hx,z:-hz,t:.16,v:4.5};DMG.shake=Math.max(DMG.shake||0,.32);
   this.spent();this.noise(p);return true}
  if(k==='gl'){let d=best?Math.hypot(best.x-p.x,best.z-p.z):25;d=Math.min(d,this.G.gl.range);for(let s=1;s<d;s+=.8)if(pushOutB(p.x+hx*s,p.z+hz*s,.05)){d=s;break}
   this.lob(p.x+hx*.6,p.y+1.4,p.z+hz*.6,p.x+hx*d,p.z+hz*d,true);this.spent();this.noise(p);return true}
  if(k==='flame'){let n=0;const L=[];for(const a of FIGHT.actors)if(a.st!=='down')L.push(a);for(const c of crowdNear(p.x,p.z,9))L.push(c);
   for(const o of L){if(n>=4)break;const dx=o.x-p.x,dz=o.z-p.z,d=Math.hypot(dx,dz);if(d>9||d<.2)continue;if((dx*hx+dz*hz)/d<.8)continue;const a=o.st?o:promote(o);if(!a)continue;hitActor(a,WEAPONS[3],dx/d,dz/d);n++}
   try{GANG.cone(p.x,p.z,hx,hz,9)}catch(e){}
   for(let s=2;s<=8;s+=2)try{RUBBLE.burn(p.x+hx*s,p.z+hz*s)}catch(e){}
   this.flameFx(p.x+hx*.6,p.y+1.3,p.z+hz*.6,hx,hz,9);this.spent();this.noise(p);return true}
  return false},
 pellets(seg){let m=this.pel;if(!m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(48),3));
   m=this.pel=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#ffd27a',transparent:true,opacity:.85}));m.frustumCulled=false;scene.add(m)}
  const a=m.geometry.attributes.position;for(let i=0;i<16;i++)a.setXYZ(i,seg[i*3],seg[i*3+1],seg[i*3+2]);a.needsUpdate=true;m.visible=true;this.pelT=.07},
 noise(p){FIGHT.noise={x:p.x,z:p.z,r:45,t};if(t-CRIME.gunT>4){CRIME.gunT=t;crime('gunfire',p.x,p.z)}scare(p.x,p.z,30,26,10)},
 flameFx(x,y,z,hx,hz,r){for(let i=0;i<7;i++){const s=r*(.9+Math.random()*.5),j=(Math.random()-.5)*.35;dmgFx(x,y,z,(hx+(-hz)*j)*s,.6+Math.random()*1.2,(hz+hx*j)*s,.5+Math.random()*.3,.25,1.4,1,.85,.3,.9,.2,.05,-1.5)}},
 lob(x,y,z,tx,tz,byP){const d=Math.hypot(tx-x,tz-z),T=.55+d/40,g=gy(tx,tz);
  const m=this._nm||(this._nm=new THREE.MeshLambertMaterial({color:'#2f3a26'})),mesh=new THREE.Mesh(this._ng||(this._ng=new THREE.SphereGeometry(.14,8,6)),m);mesh.position.set(x,y,z);scene.add(mesh);
  this.nades.push({x,y,z,vx:(tx-x)/T,vz:(tz-z)/T,vy:(g-y)/T+4.9*T,t:0,T,byP,mesh})},
 boom(x,z,byP){const y=gy(x,z);try{GANG.blast(x,z)}catch(e){}
  for(let i=0;i<14;i++){const a=Math.random()*6.28,s=1+Math.random()*4;dmgFx(x,y+.8,z,Math.cos(a)*s,1.5+Math.random()*3,Math.sin(a)*s,.5+Math.random()*.4,.7,2.4,1,.95,.6,.55,.12,.05,-1.5)}
  for(let i=0;i<12;i++){const a=Math.random()*6.28,s=2+Math.random()*2;dmgFx(x,y+1,z,Math.cos(a)*s,2+Math.random()*2,Math.sin(a)*s,1.8,.8,2.2,.08,.07,.07,.3,.28,.27,-1)}
  dmgSpark(x,y+1,z,12);const fd=Math.hypot(focus.x-x,focus.z-z);DMG.flash=Math.max(DMG.flash,.6*Math.max(0,1-fd/80));DMG.shake=Math.max(DMG.shake,.9*Math.max(0,1-fd/60));
  FIGHT.noise={x,z,r:60,t};const R=6;
  if(ISL.crowd&&where==='island'){for(const c of crowdNear(x,z,R)){const a=promote(c);if(a)dmgBlast(a,x,z)}
   for(let i=FIGHT.actors.length-1;i>=0;i--){const a=FIGHT.actors[i];if(a&&a.st!=='down'&&!(a.cop&&!byP)&&Math.hypot(a.x-x,a.z-z)<R)dmgBlast(a,x,z)}scare(x,z,40,28,12)}
  if(player.visible&&!car.driving&&!(MODE&&MODE.name!=='horse'&&MODE.name!=='skate')){const p=MODE&&MODE.focus?MODE.focus:player.position,d=Math.hypot(p.x-x,p.z-z);
   if(d<R){const k0=this.dmgK;if(!byP)this.dmgK=this.wear.vest==='heavy'?.7:1.7;hurtPlayer((1-d/R)*(byP?55:40),(p.x-x)/(d||1),(p.z-z)/(d||1),'blast');this.dmgK=k0}}
  for(let i=VEH.length-1;i>=0;i--){const v=VEH[i];if(v.wk)continue;const d=Math.hypot(v.x-x,v.z-z);if(d<R)try{dmgHit(v,(byP?200:90)*(1-d/R),1)}catch(_){}}
  if(byP){try{RUBBLE.hit(x,z)}catch(e){}}
  if(byP&&t-CRIME.gunT>2){CRIME.gunT=t;crime('gunfire',x,z)}},
 /* ---- police loadouts: better guns and vests the higher the Heat ---- */
 copKit(c){const h=CRIME.heat||0,r=Math.random(),q=Math.random();let w='pistol',a=0;
  if(h>=5)w=r<.15?'flame':r<.3?'gl':r<.6?'uzi':r<.85?'shotgun':'pistol';else if(h>=4)w=r<.1?'gl':r<.4?'uzi':r<.7?'shotgun':'pistol';else if(h>=3)w=r<.35?'shotgun':'pistol';
  if(h>=5)a=q<.4?2:q<.7?1:0;else if(h>=4)a=q<.25?2:q<.6?1:0;else if(h>=3)a=q<.3?1:0;
  /* never a bigger gun than your own best (a pistol at least) */{const O=['pistol','shotgun','uzi','gl','flame'];let m=0;for(let i=0;i<O.length;i++)if(this.has&&this.has[O[i]])m=i;if(O.indexOf(w)>m)w=O[m]}
  c.wp=w;c.armK=a?(a===2?'heavy':'vest'):null;c.arm=a===2?.6:a===1?.4:0},
 /* an armed officer's shot at you, by what he carries; true = he fired */
 copFire(c,d,heat){if(!POLICE.shotAt)return false;const w=c.wp||'pistol',inCar=car.driving;POLICE.fw=w;
  /* the armour you need against it: a vest for a shotgun or Uzi, heavy armour for a grenade launcher or flamethrower */
  {const need={shotgun:50,uzi:50,gl:100,flame:100}[w]||0;const tier=this.wear.vest==='heavy'?100:this.wear.vest==='vest'?50:0;this.dmgK=need?(tier>=need?.7:1.7):0;clearTimeout(this.dkT);this.dkT=setTimeout(()=>{this.dmgK=0},50)}
  if(w==='flame'){if(d>8)return false;c.cool=.25;if((c.fsT=(c.fsT||0)-1)<=0){c.fsT=3;try{SFX.P.shot(c.x,c.z,true,'flame')}catch(_){}}const px=player.position.x,pz=player.position.z,dx=px-c.x,dz=pz-c.z,l=Math.hypot(dx,dz)||1;this.flameFx(c.x+dx/l*.6,c.y+1.3,c.z+dz/l*.6,dx/l,dz/l,8);
   if(inCar)try{dmgHit(car,6,1)}catch(_){}else hurtPlayer(8,dx/l,dz/l,'burnt');return true}
  if(w==='gl'){if(d>22||d<5)return false;c.cool=3+Math.random()*1.5;try{SFX.P.shot(c.x,c.z,true,'gl')}catch(_){}const p=car.driving?car:player.position,a=Math.random()*6.28,s=1+Math.random()*3;this.lob(c.x,c.y+1.5,c.z,p.x+Math.cos(a)*s,p.z+Math.sin(a)*s,false);return true}
  if(w==='shotgun'){if(d>12)return false;c.cool=1.3+Math.random()*.5;polFire(c.x,c.y+1.35,c.z,d*.6,inCar,d<6?20:11);return true}
  if(w==='uzi'){c.bn=(c.bn||0)+1;if(c.bn>=4){c.bn=0;c.cool=1.1+Math.random()*.5}else c.cool=.12;polFire(c.x,c.y+1.35,c.z,d*1.15,inCar,5);return true}
  c.cool=(heat>=4?.55:.85)+Math.random()*.7;polFire(c.x,c.y+1.35,c.z,d,inCar);return true},
 /* an officer down: his gun and vest on the ground (a pistol only if you have no gun yet) */
 copDrop(c){if(PEACE)return;const w=c.wp||'pistol';if(w!=='pistol'||!this.has.pistol)this.drop(w,c.x-.5,c.z+.4);if(c.armK)this.drop(c.armK,c.x+.6,c.z-.3);if(CRIME.heat>=3&&!this.has.sniper&&Math.random()<.3)this.drop('sniper',c.x+.8,c.z+.6);if(!this.wear.helmet&&(c.armK==='heavy'||Math.random()<.35))this.drop('helmet',c.x-.4,c.z-.7);else if(!this.wear.knees&&Math.random()<.35)this.drop('knees',c.x+.3,c.z+.8)},
 label(txt,col,big){const cv=document.createElement('canvas'),W=256,H=64;cv.width=W;cv.height=H;const g=cv.getContext('2d');g.font='900 '+(big?34:30)+'px system-ui';g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=8;g.strokeStyle='#1b1622';g.strokeText(txt,W/2,H/2);g.fillStyle=col;g.fillText(txt,W/2,H/2);const tx=new THREE.CanvasTexture(cv);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true}));s.scale.set(big?6:5,(big?6:5)/4,1);s.renderOrder=999;return s},
 /* each weapon or vest is built once and copied (shared shapes and colours): officers' kits no longer leak */
 model(k){const C=this._mc||(this._mc={});return (C[k]||(C[k]=this._model(k))).clone()},
 _model(k){const g=new THREE.Group(),B=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x||0,y||0,z||0);g.add(m);return m};
  if(k==='pistol'){B(.5,.14,.12,'#2b2b30',0,0,0);B(.12,.26,.1,'#3a2a20',-.16,-.16,0)}
  else if(k==='shotgun'){B(1.3,.12,.12,'#2b2b30',.2,0,0);B(.5,.16,.14,'#7a4a2a',-.55,-.04,0);B(.3,.1,.14,'#7a4a2a',.35,-.1,0)}
  else if(k==='uzi'){B(.6,.18,.14,'#2f3036',0,0,0);B(.12,.38,.1,'#1e1f24',.05,-.26,0);B(.2,.06,.06,'#1e1f24',.38,.04,0)}
  else if(k==='gl'){B(.9,.26,.26,'#3f5a2e',.1,0,0);B(.3,.3,.3,'#2f3a26',-.2,0,0);B(.12,.3,.1,'#222',-.2,-.26,0)}
  else if(k==='flame'){B(.34,.7,.34,'#b03020',-.3,.15,0);B(.34,.7,.34,'#b03020',-.3,.15,.38);B(.9,.1,.1,'#555',.3,-.05,.18)}
  else if(k==='sniper'){B(1.7,.1,.1,'#26282c',.25,0,0);B(.55,.16,.13,'#5a4630',-.6,-.03,0);B(.5,.12,.12,'#111',.15,.13,0);B(.06,.3,.04,'#26282c',.55,-.18,.08);B(.06,.3,.04,'#26282c',.55,-.18,-.08)}
  else if(k==='bandana'){B(.54,.3,.56,'#e3122b',0,.1,-.01);B(.5,.06,.5,'#e3122b',0,.27,-.01);B(.56,.04,.58,'#ffffff',0,-.04,-.01);B(.18,.15,.1,'#e3122b',0,-.02,-.32);B(.08,.3,.05,'#c20e24',-.05,-.2,-.35);B(.08,.26,.05,'#c20e24',.06,-.18,-.35)}
  else if(k==='knife'){B(.62,.05,.12,'#d9dde6',.2,0,0);B(.06,.05,.2,'#8a8f9a',-.12,0,0);B(.32,.09,.09,'#3a2618',-.32,0,0)}
  else if(k==='heart'){const r='#ff2d55';B(.2,.2,.12,r,-.11,.08,0);B(.2,.2,.12,r,.11,.08,0);B(.42,.12,.12,r,0,-.04,0);B(.28,.1,.12,r,0,-.14,0);B(.14,.1,.12,r,0,-.23,0);B(.06,.06,.13,'#ffd0da',-.14,.12,.01);g.scale.setScalar(1.2);return g}
  else if(k==='helmet'){B(.42,.2,.46,'#4d5a2c',0,0,0);B(.34,.08,.38,'#4d5a2c',0,.13,0);B(.46,.04,.5,'#3c4622',0,-.1,0)}
  else if(k==='knees'){B(.22,.24,.12,'#24262b',-.14,0,0);B(.22,.24,.12,'#24262b',.14,0,0)}
  else{const c=k==='heavy'?'#3f5a1e':'#2a5c9a';B(.7,.8,.3,c,0,.1,0);B(.18,.3,.32,c,-.26,.6,0);B(.18,.3,.32,c,.26,.6,0);if(k==='heavy'){B(.22,.2,.08,'#3f4a2a',-.18,0,.18);B(.22,.2,.08,'#3f4a2a',.18,0,.18);B(.6,.1,.32,'#3f4a2a',0,-.32,0)}}
  g.scale.setScalar(1.5);return g},
 drop(k,x,z,txt,keep){const G=this.G[k]||this.ARM[k]||(k==='heart'?{n:'Health',col:'#ff4d6d'}:{n:'Knife',col:'#e9edf5'}),col=G.col,g=new THREE.Group(),y=gy(x,z);
  const m=this.model(k);m.position.y=.7;g.add(m);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,7,10,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}));beam.position.y=3.5;g.add(beam);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.7,1,24),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.8,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.06;g.add(ring);
  const lb=this.label(txt||G.n.toUpperCase(),col,!!txt);lb.position.y=2.3;g.add(lb);
  g.position.set(x,y,z);scene.add(g);this.drops.push({k,x,z,g,m,life:keep?1e9:90})},
 clearDrops(){for(const d of this.drops)scene.remove(d.g);this.drops.length=0},
 /* start of a holiday: empty-handed, and a pistol on the sand a few steps ahead */
 reset(){CRIME.copK=0;this.has={};this.ammo={};this.armour=0;this.wear={};this.knife=false;this.burst=0;this.clearDrops();try{SNIPE.place()}catch(e){}try{GANG.clear()}catch(e){}this.pick();if(FIGHT.w===3)equip(0);
 },
 /* a new life: keep the pistol, lose the rest and the armour */
 newLife(){CRIME.copK=0;const p=!!this.has.pistol;this.has={pistol:p};this.ammo={};this.armour=0;this.wear={};try{if(GANG.list.length)toast('A new day: your gang has gone home'+(PET.pets().length>1?'. Only your dogs are still with you':PET.has()?'. Only your dog is still with you':''),2.6);GANG.clear()}catch(e){}this.burst=0;this.pick()},
 step(dt){if(this.pelT>0&&(this.pelT-=dt)<=0&&this.pel)this.pel.visible=false;
  if(this.kick){const k=this.kick,p=player.position,st=Math.min(dt,k.t)*k.v;k.t-=dt;if(!car.driving&&!MODE){const nx=p.x+k.x*st,nz=p.z+k.z*st;if(!seaPB(nx,p.z))p.x=nx;if(!seaPB(p.x,nz))p.z=nz}if(k.t<=0)this.kick=null}   /* the shotgun's kick */
  if(this.burst>0&&FIGHT.cd<=0&&FIGHT.w===3&&this.cur==='uzi'&&!car.driving){this.burst--;this.inBurst=true;FIGHT.cd=0;attack();this.inBurst=false;FIGHT.cd=.08}
  for(let i=this.nades.length-1;i>=0;i--){const n=this.nades[i];n.t+=dt;n.vy-=9.8*dt;n.x+=n.vx*dt;n.y+=n.vy*dt;n.z+=n.vz*dt;n.mesh.position.set(n.x,n.y,n.z);
   if(n.t>=n.T||n.y<gy(n.x,n.z)+.1&&n.t>.15){scene.remove(n.mesh);this.nades.splice(i,1);this.boom(n.x,n.z,n.byP)}}
  const p=player.position,foot=!car.driving&&!MODE&&!CRIME.state;

  for(let i=this.drops.length-1;i>=0;i--){const d=this.drops[i];d.life-=dt;d.m.rotation.y+=dt*1.8;d.m.position.y=.7+Math.sin(t*3+i)*.15;
   if(d.life<=0){scene.remove(d.g);this.drops.splice(i,1);continue}
   if(foot&&Math.hypot(p.x-d.x,p.z-d.z)<1.8){scene.remove(d.g);this.drops.splice(i,1);
    if(this.ARM[d.k]){const A=this.ARM[d.k],M={vest:'soaks up hits',heavy:'soaks up big hits, even grenades and flames, but you move a bit slower',helmet:'every hit hurts a quarter less',knees:'you run faster'};
     if(A.v){this.armour=Math.max(this.armour,A.v);this.wear.vest=d.k}else this.wear[d.k]=1;toast('You put on the '+A.n.toLowerCase()+': '+M[d.k],2.8)}
    else if(d.k==='knife'){this.knife=true;this.koN=0;if(FIGHT.w===1)equip(2);toast('You pick up the KNIFE: now you can STAB',2.6)}
    else if(d.k==='heart'){const was=FIGHT.hp;FIGHT.hp=Math.min(100,FIGHT.hp+35);toast(FIGHT.hp>was?'+'+Math.round(FIGHT.hp-was)+' health':'A heart: you are already at full health',1.6)}
    else this.give(d.k,d.k==='pistol'?0:this.G[d.k].add);if(typeof SFX!=='undefined'&&SFX.play)try{SFX.play('coin')}catch(_){}}}
  /* what each officer wears and carries, on his body: the vest on his chest, the gun in his hands */
  for(const [c,g] of this.kits)if(!POLICE.cops.includes(c)||c.st==='down'||c.dead){scene.remove(g);this.kits.delete(c)}
  for(const c of POLICE.cops){if(c.st==='down'||c.dead)continue;const key=(c.wp||'pistol')+'|'+(c.armK||'');let g=this.kits.get(c);
   if(!g||g.userData.key!==key){if(g)scene.remove(g);g=new THREE.Group();g.userData.key=key;
    if(c.armK){const v=this.model(c.armK);v.scale.setScalar(.78);v.position.set(0,1.02,.02);g.add(v)}
    const w=this.model(c.wp||'pistol');w.scale.setScalar(c.wp==='flame'?.7:.85);w.rotation.y=-Math.PI/2;w.position.set(.22,1.12,.42);g.add(w);
    g.traverse(o=>{o.userData.noCut=1});scene.add(g);this.kits.set(c,g)}
   const yaw=c.dx!=null&&(c.dx||c.dz)?Math.atan2(c.dx,c.dz):(c.yaw||0);g.position.set(c.x,(c.y!=null?c.y:gy(c.x,c.z)),c.z);g.rotation.y=yaw;g.visible=!c.car}
  /* a name tag over officers carrying something better than a pistol, or a vest */
  for(const [c,s] of this.tags)if(!POLICE.cops.includes(c)||c.st==='down'){scene.remove(s);this.tags.delete(c)}
  for(const c of POLICE.cops){if(c.st==='down'||true)continue;const txt=(c.wp&&c.wp!=='pistol'?this.G[c.wp].n.toUpperCase():'')+(c.armK?(c.wp&&c.wp!=='pistol'?' + ':'')+(c.armK==='heavy'?'ARMY VEST':'VEST'):'');if(!txt)continue;
   let s=this.tags.get(c);if(!s){s=this.label(txt,c.wp&&c.wp!=='pistol'?this.G[c.wp].col:this.ARM[c.armK].col);s.scale.multiplyScalar(1.1);scene.add(s);this.tags.set(c,s)}s.position.set(c.x,(c.y||gy(c.x,c.z))+2.5,c.z)}
  this.gear();const ab=document.getElementById('arBar');if(ab){ab.parentNode.style.display=this.armour>0?'':'none';ab.style.width=Math.round(this.armour)+'%'}}};
function openWheel(mode){if(car.driving&&mode!=='tap'){}WHEEL.open=true;WHEEL.mode=mode;WHEEL.sel=FIGHT.w;const el=document.getElementById('wheel'),r=document.getElementById('frame').getBoundingClientRect();WHEEL.cx=r.left+r.width/2;WHEEL.cy=r.top+r.height/2;el.hidden=false;markWheel()}
function closeWheel(pick){if(!WHEEL.open)return;WHEEL.open=false;document.getElementById('wheel').hidden=true;if(pick)equip(WHEEL.sel)}
function markWheel(){for(const s of document.querySelectorAll('#wheel .seg'))s.classList.toggle('on',+s.dataset.i===WHEEL.sel)}
function wheelMove(x,y){if(!WHEEL.open||WHEEL.mode==='tap')return;const dx=x-WHEEL.cx,dy=y-WHEEL.cy;if(Math.hypot(dx,dy)<(WHEEL.mode==='flick'?14:24))return;const a=Math.atan2(dy,dx)*180/Math.PI,q=Math.round(a/90);WHEEL.sel=[2,3,0,1][((q%4)+4)%4];markWheel()}
