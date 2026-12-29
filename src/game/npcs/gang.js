// Your gang, and the green badges over people your money can win over.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0450 notes on GANG
/* GANG: bribe the island's vendors and workers to join your gang (the G in the title). Stand at any stall, shop, desk or seller
   (anywhere the ACTION button offers to buy, rent or book) and tap BRIBE (B on a keyboard): ₱1,000 and they drop their goods on
   the sand and fall in behind you, up to four. They follow you on foot, pile in when you fight (going for whoever is fighting you,
   and for the police once you have Heat), and they go for spare guns and vests lying on the ground: a gun they shoot with, a vest
   they wear. They wait out of sight while you drive or ride, and catch up when you are back on foot. */
//@@ 0470 GANG, GANG._act, on keydown
var GANG={list:[],props:[],dying:[],COST:1000,HP:[60,80,100,120,150],MAX:25,PER:5,
 /* the ladder: 5 of a rank in your gang right now and the next rank will take your money (soldiers come later, at full Heat) */
 RANKS:[['worker','worker','workers',1000],['guard','lifeguard','lifeguards',2000],['sec','security guard','security guards',3000],['cop','police officer','police officers',5000],['army','soldier','soldiers',8000]],
 rank(k){return this.RANKS.findIndex(r=>r[0]===k)},
 /* life bars: a small bar over the head, shown once someone is hurt */
 mkBar(){const c=document.createElement('canvas');c.width=64;c.height=10;const tx=new THREE.CanvasTexture(c);tx.minFilter=THREE.LinearFilter;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false,transparent:true}));s.scale.set(.8,.125,1);s.renderOrder=999;s.userData.c=c;s.userData.f=-1;return s},
 drawBar(s,f){f=Math.max(0,Math.min(1,f));s.visible=f<.995;if(Math.abs(f-s.userData.f)<.004)return;s.userData.f=f;const c=s.userData.c,x=c.getContext('2d');
  x.clearRect(0,0,64,10);x.fillStyle='rgba(10,10,14,.8)';x.fillRect(0,0,64,10);x.fillStyle=f>.5?'#4cd05a':f>.25?'#f2c230':'#e8402e';x.fillRect(2,2,Math.round(60*f),6);s.material.map.needsUpdate=true},
 bar(m){if(!m.bs){m.bs=this.mkBar();m.bs.position.set(0,2.25,0);m.g.add(m.bs)}this.drawBar(m.bs,m.hp/m.hp0)},
 /* hit back by whoever they are fighting: a vest takes 40% off */
 hurt(m,dmg,ux,uz){if(m.hp<=0)return;m.hp-=dmg*(m.vest?.6:1);m.hitT=t;try{spray(m.x,heightAt(m.x,m.z)+1.2,m.z,ux||0,uz||0,5,.9)}catch(e){}},
 /* down for good: their gun and armour go with them, and they no longer count toward the next rank */
 die(m){if(m.seat){m.seat.g.parent&&m.seat.g.parent.remove(m.seat.g);m.seat=null;m.x=car.x+1.5;m.z=car.z}m.fireD=m.burn>0;m.burn=0;const i=this.list.indexOf(m);if(i>=0)this.list.splice(i,1);if(m.kit){m.g.remove(m.kit);m.kit=null}m.gun=null;m.vest=false;if(m.bs)m.bs.visible=false;
  m.dieT=0;this.dying.push(m);const r=this.RANKS[Math.max(0,this.rank(m.kind))];toast('Your '+r[1]+(m.fireD?' burned to death':' is down')+' · '+this.list.length+' left in your gang',2.6)},
 dyingStep(dt){for(let i=this.dying.length-1;i>=0;i--){const m=this.dying[i],P=m.P;m.dieT+=dt;
   if(m.fireD&&m.dieT<4&&Math.random()<dt*(14-m.dieT*3))try{dmgFire(m.x+(Math.random()-.5)*.9,heightAt(m.x,m.z)+.25,m.z+(Math.random()-.5)*.9,1)}catch(e){}const k=Math.min(1,m.dieT*2.2);
   P.body.rotation.set(-k*Math.PI/2,0,0);P.body.position.set(0,.16*k,0);for(const l of [...P.legs,...P.arms])l.rotation.set(0,0,0);
   m.g.visible=!car.driving&&where==='island';if(m.dieT>9){scene.remove(m.g);this.dying.splice(i,1)}}},
 /* a security guard within reach: one of the pairs posted at D'Mall, or a patrolling guard */
 sec(){if(car.driving||MODE||CRIME.state)return null;const p=player.position;let b=null,bd=2.8;
  if(typeof GUARDS!=='undefined')for(const G of GUARDS.list){if(G.gone||G.st!=='post'||!G.P.g.visible)continue;const d=Math.hypot(G.x-p.x,G.z-p.z);if(d<bd){bd=d;b={G}}}
  if(typeof POLICE!=='undefined'&&POLICE.cops)for(const c of POLICE.cops){if(!c.sec||c.dead||c.st==='down'||c.car)continue;const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<bd){bd=d;b={c}}}return b},
 target(){const tv=this.taho();if(tv)return{r:0,tv};const lg=this.guard();if(lg)return{r:1,lg};const sg=this.sec();if(sg)return{r:2,sg};const cp=this.cop();if(cp)return{r:3,cp};return this.vendorNear()?{r:0}:null},
 price(){const t=this.target();return t?this.RANKS[t.r][3]:this.COST},
 secVest(P){if(typeof GUARDS!=='undefined'&&GUARDS.vtex)FIG.back(P,new THREE.MeshLambertMaterial({map:GUARDS.vtex}))},
 n(k){return this.list.filter(m=>m.kind===k).length},
 cop(){if(typeof POLICE==='undefined'||!POLICE.cops||car.driving||MODE||CRIME.state)return null;const p=player.position;let b=null,bd=3;for(const c of POLICE.cops){if(c.dead||c.st==='down'||c.car||c.sec)continue;const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<bd){bd=d;b=c}}return b},
 LOOKS:[{skin:'#8e5a38',top:'#ff7a1a',topKind:'tee',bottom:'#15151a',bottomKind:'shorts',hair:'#15110f',hat:'cap',hatC:'#2a2a30'},
  {skin:'#b07a52',top:'#2f8f5a',topKind:'tee',bottom:'#2b2f3a',bottomKind:'shorts',hair:'#1a1410'},
  {skin:'#7a4a2c',top:'#f2f0ea',topKind:'tee',bottom:'#3a3d46',bottomKind:'shorts',hair:'#0f0c0a',hat:'cap',hatC:'#2f7fd0'},
  {skin:'#c08a5e',top:'#3a6fd8',topKind:'tee',bottom:'#1e1f24',bottomKind:'shorts',hair:'#241a12'},
  {skin:'#9a6440',top:'#e8c84a',topKind:'tee',bottom:'#5a4630',bottomKind:'shorts',hair:'#15110f',hat:'cap',hatC:'#1d2a44'}],
 /* a vendor or worker within reach: whatever the ACTION button would offer at a stall, shop or desk */
 vendorNear(){if(car.driving||MODE||CRIME.state||FIGHT.downT>0||(typeof SNIPE!=='undefined'&&SNIPE.on)||(SEA&&SEA.sw))return '';
  if(typeof MOB==='undefined'||!MOB.acts)return '';for(const f of MOB.acts){if(f===this._act)continue;let a='';try{a=f()||''}catch(e){}if(a&&!/GET IN|CARJACK|SUNBATHE|HIDE|CLAIM|ASK|PICK|ROB|POCKET|BEFRIEND|GET UP/.test(a))return a}return ''},
 taho(){if(typeof TAHO==='undefined'||!TAHO.list||car.driving||MODE||CRIME.state)return null;const p=player.position;let b=null,bd=2.8;for(const v of TAHO.list){if(v.gone||!v.R||!v.R.mesh.visible)continue;const d=Math.hypot(v.x-p.x,v.z-p.z);if(d<bd){bd=d;b=v}}return b},
 /* a lifeguard station within reach by day, with someone still on duty */
 guard(){if(typeof LIFEG==='undefined'||!LIFEG.list||car.driving||MODE||CRIME.state||(typeof NIGHT!=='undefined'&&NIGHT.on))return null;const p=player.position;
  for(const c of LIFEG.list){if(Math.hypot(c.x-p.x,c.z-p.z)>4.5)continue;const q=c.P.find(q=>!q.gone&&!q.act);if(q)return {c,q}}return null},
 canBribe(){return this.list.length<this.MAX&&!!this.target()},
 bribe(){const t=this.target();if(!t){toast('Stand at a stall, shop or seller to bribe a worker',1.8);return}
  const RK=this.RANKS,r=t.r,[k,n1,nP,cost]=RK[r],P5=this.PER;
  if(r>0){const bk=RK[r-1],have=this.n(bk[0]);if(have<P5){toast(['','The lifeguard laughs: "Come back with a real gang."','The guard shakes his head.','The officer looks straight through you.'][r]+' You need '+P5+' '+bk[2]+' in your gang first (you have '+have+')',3);return}}
  if(r===3&&CRIME.heat>0){toast('Not while the police are after you: lose your Heat first',2.4);return}
  if(this.n(k)>=P5){toast('You already have '+P5+' '+nP+': that is the most of one rank',2);return}
  if(this.list.length>=this.MAX){toast('Your gang is full ('+this.MAX+')',1.6);return}
  if(CRIME.cash<cost){toast('You need ₱'+cost.toLocaleString()+' to bribe a '+n1,1.8);return}
  addCash(-cost);const p=player.position,a=(pAnim.head||0)+Math.PI*(.5+Math.random());let x=p.x+Math.sin(a)*1.6,z=p.z+Math.cos(a)*1.6,msg='the worker drops their goods and joins your gang';
  const unCop=c=>{x=c.x;z=c.z;try{if(c.beat&&c.beat.cops){const i=c.beat.cops.indexOf(c);if(i>=0)c.beat.cops.splice(i,1)}}catch(e){}dropCop(c)};
  if(t.tv){const tv=t.tv;tv.gone=true;tv.R.mesh.visible=false;x=tv.x;z=tv.z;this.buckets(x,z);this.add(x,z,TAHO.look,'worker',1);msg='the taho vendor drops the pots and joins your gang'}
  else if(t.lg){t.lg.q.gone=true;t.lg.q.R.mesh.visible=false;this.goods(x,z);this.add(x,z,{skin:'#8a5a3a',top:'#f4dc22',topKind:'polo',trim:'#d8323a',bottom:'#ff5a1f',bottomKind:'shorts',hair:'#111'},'guard',1);msg='the lifeguard climbs down and joins your gang'}
  else if(t.sg){if(t.sg.G){const G=t.sg.G;G.gone=true;G.P.g.visible=false;x=G.x;z=G.z}else unCop(t.sg.c);this.add(x,z,{skin:'#a86b45',top:'#15151a',topKind:'tee',bottom:'#15151a',bottomKind:'pants',hair:'#15110f'},'sec',1);msg='the security guard takes it and joins your gang'}
  else if(t.cp){const cp=t.cp,vest=!!cp.armK;unCop(cp);const m=this.add(x,z,COP_LOOK,'cop',1);m.gun='pistol';m.vest=vest;this.kit(m);msg='the officer pockets it and joins your gang, gun and all'}
  else{this.goods(x,z);this.add(x,z,null,'worker',1)}
  toast('₱'+cost.toLocaleString()+': '+msg+' · '+RK.slice(0,4).map(q=>this.n(q[0])+' '+(this.n(q[0])===1?q[1]:q[2])).filter(q=>q[0]!=='0').join(', '),3.2);
  if(typeof MOB!=='undefined')MOB.lay=''},
 /* what they were selling, dropped on the sand: a crate, a basket and a few loose things */
 /* a taho vendor's two aluminium pots and the bamboo pole, dropped on the sand */
 buckets(x,z){const g=new THREE.Group(),y=heightAt(x,z),M=c=>new THREE.MeshLambertMaterial({color:c});
  for(const [ox,r,h] of [[-.5,.22,.42],[.55,.28,.32]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.92,h,12),M('#c9ced6'));c.position.set(ox,h/2,0);g.add(c);const l=new THREE.Mesh(new THREE.CylinderGeometry(r*1.03,r*1.03,.03,12),M('#aeb4bc'));l.position.set(ox,h+.015,0);g.add(l)}
  const pole=new THREE.Mesh(new THREE.BoxGeometry(1.7,.05,.05),M('#c8a85a'));pole.position.set(0,.03,.35);pole.rotation.y=.2;g.add(pole);
  g.position.set(x,y,z);g.rotation.y=Math.random()*6;scene.add(g);this.props.push({g,life:120})},
 goods(x,z){const g=new THREE.Group(),y=heightAt(x,z),B=(w,h,d,c,px,py,pz,ry)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(px,py,pz);m.rotation.y=ry||0;g.add(m)};
  B(.6,.35,.45,'#a0784a',0,.18,0,.3);B(.5,.25,.5,'#d8b060',.6,.13,.3,-.5);for(let i=0;i<5;i++)B(.18,.12,.14,['#e84a4a','#f2d040','#3aa0d8','#ffffff','#6ac46a'][i],-.5+Math.random(),.06,-.5+Math.random()*.9,Math.random()*3);
  g.position.set(x,y,z);scene.add(g);this.props.push({g,life:120});if(this.props.length>8){scene.remove(this.props[0].g);this.props.shift()}},
 add(x,z,look,kind,join){const lk=Object.assign({},look||this.LOOKS[(this.list.length+Math.floor(Math.random()*5))%this.LOOKS.length],{hat:null,flat:1},kind==='sec'?{x:['vest','belt']}:{}),P=personModel(lk);   /* hat off: only the gang bandana shows */const g=new THREE.Group();g.add(P.g);g.position.set(x,heightAt(x,z),z);scene.add(g);
  const band=ARMS.band();band.visible=!join;P.head.add(band);if(kind==='sec')this.secVest(P);   /* own materials, never see-through: the camera's tree cut must not fade your gang */
  g.traverse(o=>{if(!o.isMesh)return;o.userData.noCut=1;o.material=[].concat(o.material).map(q=>{const c=q.clone();c.userData={noCut:1};return c});if(o.material.length===1)o.material=o.material[0]});
  const m={look:lk,band,join:join?2:0,kind:kind||'worker',g,P,x,z,yaw:0,ph:Math.random()*6,gun:null,vest:false,cd:0,tgt:null,think:0,slot:this.list.length,kit:null};this.list.push(m);m.hp=m.hp0=this.HP[Math.max(0,this.rank(m.kind))];this.kit(m);   /* top ranks walk nearest you */
  this.list.sort((a,b)=>this.rank(b.kind)-this.rank(a.kind));return m},
 /* you lie down: each member takes the nearest free sunbed (within 30 m); anyone without one stands and waits */
 beds(){this.sunOn=true;const L=LOUNGE,me=L.lie,p=player.position,c=[];for(const r of L.list||[])r.xs.forEach((x,i)=>{if(x==null||me&&me.r===r&&me.i===i)return;const bx=r.x+r.ux*x,bz=r.z+r.uz*x,d=Math.hypot(bx-p.x,bz-p.z);if(d<30)c.push({r,x,bx,bz,d})});
  c.sort((a,b)=>a.d-b.d);this.list.forEach((m,k)=>{const b=c[k];m.bed=b?{x:b.bx+b.r.fx*.9,z:b.bz+b.r.fz*.9,yaw:Math.atan2(b.r.fx,b.r.fz)}:null;m.lying=false});
  const n=Math.min(c.length,this.list.length);if(this.list.length)toast(n>=this.list.length?'Your gang grabs the sunbeds around you':'Your gang grabs '+n+' sunbed'+(n===1?'':'s')+'; the rest stand and wait',2.4)},
 /* just bribed: put the goods down (bend), tie the bandana on (hands up behind the head), then fall in */
 joinStep(m,dt,p){const P=m.P,j=m.join-=dt,u=2-j;m.yaw=Math.atan2(p.x-m.x,p.z-m.z);
  for(const l of P.legs)l.rotation.set(0,0,0);P.body.position.set(0,0,0);P.body.rotation.set(0,0,0);
  if(u<.7){const k=Math.sin(Math.min(1,u/.7)*Math.PI);P.body.rotation.x=.55*k;P.body.position.y=-.12*k;P.arms[0].rotation.set(-.9*k,0,0);P.arms[1].rotation.set(-.9*k,0,0)}
  else if(u<1.7){const k=Math.min(1,(u-.7)*4,(1.7-u)*4),w=Math.sin(u*18)*.12*k;P.arms[0].rotation.set(-2.7*k+w,0,.5*k);P.arms[1].rotation.set(-2.7*k-w,0,-.5*k);if(u>1)m.band.visible=true}
  else{P.arms[0].rotation.set(0,0,0);P.arms[1].rotation.set(0,0,0)}
  if(j<=0){m.join=0;m.band.visible=true;P.body.rotation.set(0,0,0);P.body.position.set(0,0,0)}
  m.g.position.set(m.x,heightAt(m.x,m.z),m.z);m.g.rotation.y=m.yaw},
 /* loose rows behind you, up to five abreast, top ranks in the front row. Returns [metres back, metres to the side] */
 slot(i,n){const W=5,r=Math.floor(i/W),inRow=Math.min(W,n-r*W),col=i%W-(inRow-1)/2;return[2.3+r*1.5,col*1.45]},
 /* tree trunks near a point (palms and trees, not bushes), from a grid built once */
 tree(x,z,r){const G=this.tg||(this.tg=(()=>{const M=new Map();if(typeof TREES==='undefined')return M;for(const q of TREES){if(q[0]===10||q[0]===11)continue;const k=Math.floor(q[1]/8)*100000+Math.floor(q[3]/8);(M.get(k)||M.set(k,[]).get(k)).push(q)}return M})());
  if(this.tgN!==(typeof TREES==='undefined'?0:TREES.length)){this.tgN=TREES.length;this.tg=null;return this.tree(x,z,r)}
  const cx=Math.floor(x/8),cz=Math.floor(z/8);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=G.get((cx+a)*100000+cz+b);if(L)for(const q of L){const rr=r+.28*(q[4]||1);if((q[1]-x)**2+(q[3]-z)**2<rr*rr)return q}}return null},
 /* a little smart: head for the slot, and if a wall, the water or a trunk is in the way, bend left or right round it (keeping to one side) */
 steer(m,ux,uz,sp){const look=Math.max(.9,sp*5);
  const ok=a=>{const c=Math.cos(a),s=Math.sin(a),vx=ux*c+uz*s,vz=-ux*s+uz*c,nx=m.x+vx*sp,nz=m.z+vz*sp,ax=m.x+vx*look,az=m.z+vz*look;
   if(typeof blocked==='function'&&(blocked(nx,nz)||blocked(ax,az)))return null;if(this.tree(nx,nz,.3)||this.tree(ax,az,.45))return null;return[nx,nz,vx,vz]};
  const sd=m.side||1;for(const a of [0,.5,-.5,1,-1,1.5,-1.5,2.1,-2.1]){const r=ok(a*sd);if(r){if(a)m.side=a*sd>0?1:-1;else if(Math.random()<.01)m.side=Math.random()<.5?1:-1;return r}}
  /* boxed in: just slide, so nobody freezes */const nx=m.x+ux*sp,nz=m.z+uz*sp;return typeof blocked==='function'&&blocked(nx,nz)?null:[nx,nz,ux,uz]},
 /* vehicles: who can ride with you. Seats in the vehicle's own frame (x forward, z to the side), next to the driver's seat; 4th value 1 = astride */
 seats(T){const [x,y,z]=T.seat,n=T.n,P=(a,b,c,r)=>[a,b,c,r?1:0];
  if(/bicycle|mountain bike/.test(n))return[];
  if(/scooter|motorbike|e-bike|ATV/.test(n))return[P(x-.45,y+.04,z,1)];
  if(n==='tricycle')return[P(x+.08,y-.22,-z+.05),P(x-.4,y-.22,-z+.05),P(x-.45,y-.02,z,1)];
  if(n==='pedicab')return[P(x+.3,y-.15,-z),P(x-.3,y-.15,-z)];
  if(n==='e-trike')return[P(x-.85,y-.1,-.35),P(x-.85,y-.1,.35),P(x-1.45,y-.1,0)];
  if(n==='box truck')return[P(x,y,-z),P(x,y,0)];
  const yb=n==='jeepney'||n==='shuttle'?y:n==='hatchback'?y-.06:y-.12,rows=n==='jeepney'?3:n==='shuttle'?5:n==='van'||n==='multicab'?2:1,out=[P(x,y,-z)];
  for(let r=0;r<rows;r++){const bx=x-(n==='hatchback'?.68:1)-r*.9;out.push(P(bx,yb,z),P(bx,yb,-z));if(rows===1)out.push(P(bx,yb,0))}return out},
 /* getting in: the top ranks take the free seats (bandanas on), everyone else runs after you; getting out: they climb off beside the vehicle */
 rideSync(drive){const key=drive?car.type:null;if(this.rideKey===key)return;
  for(const m of this.list)if(m.seat){if(m.seat.g.parent)m.seat.g.parent.remove(m.seat.g);m.seat=null;const a=Math.random()*6.283;m.x=car.x+Math.cos(a)*2;m.z=car.z+Math.sin(a)*2;m.g.visible=true;m.hid=false}
  this.rideKey=key;if(!drive)return;const T=VT[car.type],mt=typeof STORY!=='undefined'&&STORY.mate?mateSeat(T):null,seats=this.seats(T).filter(q=>!mt||Math.hypot(q[0]-mt[0],q[2]-mt[2])>.42);let k=0,left=0;
  for(const m of this.list){if(m.wait||m.join>0||m.hp<=0||m.burn>0)continue;if(k>=seats.length){left++;continue}const q=seats[k++];
   const S=seatedGroup(m.kind==='sec'?Object.assign({},m.look||this.LOOKS[0],{x:['vest','belt']}):m.look||this.LOOKS[0],[q[0],q[1]-(T.rideH||0),q[2]],q[3]);S.M.head.add(ARMS.band());if(m.kind==='sec')this.secVest(S.M);
   S.g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.noCut=1}});car.body.add(S.g);m.seat=S;m.g.visible=false}
  if(k)toast((k===1?'One of your gang hops on with you':k+' of your gang pile in with you')+(left?'. The rest run after you':''),2.4);else if(left)toast('No room for your gang: they run after you',2)},
 /* fire: a gang member caught by flames or a blast burns until it kills them, running about wildly (Kareem: "they run crazy until they die") */
 ignite(m,s){if(m.hp<=0)return;if(!(m.burn>0)&&m.seat==null)toast('One of your gang is on fire!',1.6);m.burn=Math.max(m.burn||0,s||5)},
 burnStep(m,dt){if(!(m.burn>0)){if((m.bck=(m.bck||0)-dt)<=0){m.bck=.5;if(!m.seat&&this.nearFire(m.x,m.z))this.ignite(m,5)}return}
  m.burn=Math.max(m.burn,1);m.hp-=12*dt;m.hitT=t;if((m.bfx=(m.bfx||0)-dt)<=0){m.bfx=.06;try{const y=m.seat?car.y+.6:heightAt(m.x,m.z);dmgFire(m.x+(Math.random()-.5)*.4,y+.3+Math.random()*1.4,m.z+(Math.random()-.5)*.4,1.1)}catch(e){}}},
 nearFire(x,z){if(car.spawned&&car.burnT!=null&&Math.hypot(car.x-x,car.z-z)<2.6)return true;
  if(typeof VEH!=='undefined')for(const v of VEH)if(v.burnT!=null&&Math.abs(v.x-x)<3&&Math.abs(v.z-z)<3)return true;return false},
 blast(x,z){try{for(const d of PET.pets()){const q=Math.hypot(d.x-x,d.z-z);if(q<5)PET.hurt(d,(5-q)*16,(d.x-x)/(q||1),(d.z-z)/(q||1))}}catch(e){}for(const m of this.list){if(m.seat)continue;const d=Math.hypot(m.x-x,m.z-z);if(d<5){this.hurt(m,(5-d)*16,(m.x-x)/(d||1),(m.z-z)/(d||1));if(d<4)this.ignite(m,4)}}},
 cone(px,pz,hx,hz,r){for(const m of this.list){if(m.seat)continue;const dx=m.x-px,dz=m.z-pz,d=Math.hypot(dx,dz);if(d>r||d<.2)continue;if((dx*hx+dz*hz)/d<.8)continue;this.ignite(m,5)}},
 /* a lifeguard in the water: straight for the spot, only buildings and boats' piers in the way */
 swimMove(m,ux,uz,sp){const nx=m.x+ux*sp,nz=m.z+uz*sp;if(typeof pushOutB==='function'&&pushOutB(nx,nz,.4))return this.steer(m,ux,uz,sp);return[nx,nz,ux,uz]},
 /* sunbeds are solid: step round them, not through */
 bedPush(m){if(typeof LOUNGE==='undefined'||!LOUNGE.list)return;for(const r of LOUNGE.list){if(Math.abs(r.x-m.x)>40||Math.abs(r.z-m.z)>40)continue;
   const dx=m.x-r.x,dz=m.z-r.z,u=dx*r.ux+dz*r.uz,f=dx*r.fx+dz*r.fz;if(f<-1.35||f>1.3)continue;
   for(const x of r.xs){if(x==null)continue;const du=u-x;if(Math.abs(du)>.68)continue;
    const pu=.68-Math.abs(du),pf1=f+1.35,pf2=1.3-f,mn=Math.min(pu,pf1,pf2);
    if(mn===pu){const s=du<0?-1:1;m.x+=r.ux*s*pu;m.z+=r.uz*s*pu}else if(mn===pf1){m.x-=r.fx*pf1;m.z-=r.fz*pf1}else{m.x+=r.fx*pf2;m.z+=r.fz*pf2}return}}},
 sunStep(m,dt,p){const P=m.P,b=m.bed;
  if(b&&!m.lying){const dx=b.x-m.x,dz=b.z-m.z,d=Math.hypot(dx,dz);if(d>.25){const sp=Math.min(d,5*dt);m.x+=dx/d*sp;m.z+=dz/d*sp;m.yaw=Math.atan2(dx,dz);m.ph+=dt*11;const s=Math.sin(m.ph);P.legs[0].rotation.x=s*.6;P.legs[1].rotation.x=-s*.6;P.arms[0].rotation.x=-s*.5;P.arms[1].rotation.x=s*.5}else{m.lying=true;m.x=b.x;m.z=b.z;m.yaw=b.yaw}}
  if(m.lying){P.body.rotation.set(-Math.PI/2,0,0);P.body.position.set(0,.5,0);for(const l of P.legs)l.rotation.set(0,0,0);P.arms[0].rotation.set(0,0,.15);P.arms[1].rotation.set(0,0,-.15)}
  else if(!b){m.yaw=Math.atan2(p.x-m.x,p.z-m.z);for(const l of [...P.legs,...P.arms])l.rotation.x=0}
  m.g.position.set(m.x,heightAt(m.x,m.z),m.z);m.g.rotation.y=m.yaw},
 clear(){this.sunOn=false;for(const m of this.list)if(m.seat&&m.seat.g.parent)m.seat.g.parent.remove(m.seat.g);this.rideKey=null;for(const m of this.dying)scene.remove(m.g);this.dying.length=0;try{for(const v of TAHO.list)v.gone=false;for(const c of LIFEG.list)for(const q of c.P)q.gone=false;for(const G of GUARDS.list)G.gone=false}catch(e){}for(const m of this.list)scene.remove(m.g);this.list.length=0;for(const q of this.props)scene.remove(q.g);this.props.length=0},
 kit(m){if(m.kit)m.g.remove(m.kit);const k=new THREE.Group();
  if(m.vest){const v=ARMS.model('vest');v.scale.setScalar(.72);v.position.set(0,1.0,0);k.add(v)}
  if(m.gun){const w=ARMS.model(m.gun);w.scale.setScalar(m.gun==='flame'?.6:.8);w.rotation.y=-Math.PI/2;w.position.set(.22,1.12,.42);k.add(w)}
  k.traverse(o=>{if(o.isMesh){o.userData.noCut=1;o.material.userData.noCut=1}});m.g.add(k);m.kit=k},
 enemy(m){const p=player.position;let best=null,bd=1e9;
  for(const a of FIGHT.actors){if(a.st==='down'||a.dead)continue;/* only someone you have hit yourself in the last 30 s */const hostile=a.provT!=null&&t-a.provT<30;if(!hostile)continue;
   if(Math.hypot(a.x-p.x,a.z-p.z)>28)continue;const d=Math.hypot(a.x-m.x,a.z-m.z);if(d<bd){bd=d;best=a}}
  return best},
 loot(m){let best=null,bd=25;for(const d of ARMS.drops){const gun=!!ARMS.G[d.k]&&d.k!=='sniper',vest=d.k==='vest'||d.k==='heavy';if(!(gun&&!m.gun||vest&&!m.vest))continue;
   if(this.list.some(o=>o!==m&&o.tgt===d))continue;const dd=Math.hypot(d.x-m.x,d.z-m.z);if(dd<bd){bd=dd;best=d}}return best},
 step(dt){if(!this._reg){this._reg=1;try{USES.unshift(()=>PET.use());MOB.acts.unshift(()=>PET.near()?'BEFRIEND':'');HINTS.unshift(()=>PET.near()&&(PET.tipS=(PET.tipS||0)+1/60)<6&&!PET.patted?((APP||usedTouch)?(typeof POPS!=='undefined'&&POPS.on()?'Tap the 🐾 PET DOG icon over a dog to pet it':'Tap BEFRIEND this dog'):'Press E to BEFRIEND this dog')+': free, and it joins your pack':'')}catch(e){console.warn('pet',e)}}
  for(let i=this.props.length-1;i>=0;i--){const q=this.props[i];if((q.life-=dt)<=0){scene.remove(q.g);this.props.splice(i,1)}}
  try{PET.step(dt)}catch(e){if(!PET.err){PET.err=1;console.warn('pet',e)}}
  for(const m of this.list.filter(m=>m.hp<=0))this.die(m);this.dyingStep(dt);
  if(!this.list.length){this.rideKey=null;return}const drive=car.driving&&where==='island',p=drive?{x:car.x,y:0,z:car.z}:player.position,away=!!MODE||where!=='island';
  this.rideSync(drive);
  const sun=typeof LOUNGE!=='undefined'&&!!LOUNGE.lie;if(sun&&!this.sunOn)this.beds();if(!sun&&this.sunOn){this.sunOn=false;for(const m of this.list){m.bed=null;if(m.lying){m.lying=false;m.P.body.rotation.set(0,0,0);m.P.body.position.set(0,0,0)}}}
  /* you swim: only your lifeguards swim after you; the rest hang about on the beach where they were, and fall back in when you come close again */
  const swimP=!!(typeof SEA!=='undefined'&&SEA.sw)&&!away;
  if(swimP&&!this.swOn){this.swOn=true;let n=0;for(const m of this.list)if(m.kind!=='guard'&&!m.wait&&!m.hid&&m.join<=0){m.wait={x:m.x,z:m.z,t:0};n++}
   if(n)toast(this.n('guard')?'Only your lifeguards swim after you. The rest of the gang waits on the beach':'Your gang waits on the beach till you come back',2.6)}
  if(!swimP)this.swOn=false;
  const fl=this.list.filter(o=>!o.wait&&!o.seat);
  /* the flock turns smoothly with you, not snapping round each time you change direction */
  {const hh=drive?Math.atan2(Math.cos(car.yaw),-Math.sin(car.yaw)):pAnim.head||0,mov=drive?Math.hypot(car.vx,car.vz)>1:pAnim.walk;if(this.fh==null)this.fh=hh;if(mov)this.fh+=wrapA(hh-this.fh)*Math.min(1,dt*2.4)}
  const back0=drive?VT[car.type].len/2+1.2:0;
  for(const m of this.list){
   /* healing: slowly once out of the fight for 8 s, quickly lying on a sunbed */
   if(m.hitT==null||t-m.hitT>8)m.hp=Math.min(m.hp0,m.hp+dt*(this.sunOn&&m.lying?6:1.2));this.bar(m);
   this.burnStep(m,dt);
   if(m.seat){m.x=car.x;m.z=car.z;continue}   /* riding with you */
   if(away){m.g.visible=false;m.hid=true;continue}
   if(this.sunOn&&!m.hid){m.g.visible=true;this.sunStep(m,dt,p);continue}
   if(m.wait&&!swimP&&!away&&Math.hypot(m.x-p.x,m.z-p.z)<9)m.wait=null;
   /* left far behind (or back from a boat or a horse): they turn up behind you, out of the way; while you drive, still running after you */
   if(m.hid||!m.wait&&Math.hypot(m.x-p.x,m.z-p.z)>(drive?130:60)){m.wait=null;const a=this.fh+Math.PI+(Math.random()-.5)*.6,r=drive?35:2.5+back0;m.x=p.x+Math.sin(a)*r;m.z=p.z+Math.cos(a)*r;m.hid=false}
   m.g.visible=true;m.cd-=dt;
   if(m.join>0){this.joinStep(m,dt,p);continue}
   const ox0=m.x,oz0=m.z;
   if(!m.wait&&(m.think-=dt)<=0){m.think=.4;const e=this.enemy(m);if(e)m.tgt=e;else{const l=this.loot(m);m.tgt=l||null}}
   let tx,tz,stop,run=false,fol=false;const T=m.tgt;
   if(m.burn>0){/* on fire: running about wildly, zig-zagging, until they drop */if(m.pa==null)m.pa=Math.random()*6.283;if((m.pt=(m.pt||0)-dt)<=0){m.pt=.2+Math.random()*.4;m.pa+=(Math.random()-.5)*2.8}
    tx=m.x+Math.sin(m.pa)*4;tz=m.z+Math.cos(m.pa)*4;if(typeof blocked==='function'&&blocked(m.x+Math.sin(m.pa)*1.2,m.z+Math.cos(m.pa)*1.2)){m.pa+=Math.PI*(.6+Math.random()*.8);m.pt=.3}stop=0;run=true;m.tgt=null}
   else if(m.wait){/* waiting on the beach: wander a few metres round where they stopped */const W=m.wait;m.tgt=null;W.t-=dt;
    if(W.t<=0||W.tx==null){W.t=3+Math.random()*6;const a=Math.random()*6.283,r=Math.random()*5;W.tx=W.x+Math.cos(a)*r;W.tz=W.z+Math.sin(a)*r;if(typeof blocked==='function'&&blocked(W.tx,W.tz)){W.tx=W.x;W.tz=W.z}}
    tx=W.tx;tz=W.tz;stop=.4}
   else if(T&&T.g&&ARMS.drops.includes(T)){tx=T.x;tz=T.z;stop=.6;run=true;
    if(Math.hypot(T.x-m.x,T.z-m.z)<1.2){scene.remove(T.g);ARMS.drops.splice(ARMS.drops.indexOf(T),1);if(ARMS.G[T.k]){m.gun=T.k;toast('Your gang picks up the '+ARMS.G[T.k].n.toLowerCase(),1.8)}else{m.vest=true;toast('Your gang puts on the vest',1.8)}this.kit(m);m.tgt=null}}
   else if(T&&T.st&&T.st!=='down'&&!T.dead){const d=Math.hypot(T.x-m.x,T.z-m.z),rng=m.gun?(m.gun==='flame'?6:16):1.3;tx=T.x;tz=T.z;stop=rng*.85;run=true;
    /* and they hit back: fists up close, a gun from range, a flamethrower sets them alight */{if(T.wp==='flame'&&d<7&&Math.random()<dt*.6)this.ignite(m,5);const rr=T.gun?14:1.8;if(d<=rr){m.rcd=(m.rcd==null?1:m.rcd)-dt;if(m.rcd<=0){m.rcd=1.1+Math.random()*.8;if(Math.random()<.65)this.hurt(m,T.gun?16:9,(m.x-T.x)/(d||1),(m.z-T.z)/(d||1))}}}
    if(d<=rng&&m.cd<=0){const fx=(T.x-m.x)/(d||1),fz=(T.z-m.z)/(d||1);m.yaw=Math.atan2(fx,fz);
     if(m.gun){m.cd=m.gun==='uzi'?.35:m.gun==='shotgun'?1.1:.8;this._hit=1;try{hitActor(T,{k:'gun',n:'Gun',dmg:m.gun==='shotgun'?60:m.gun==='gl'?80:32,range:rng,cone:.3,cd:m.cd},fx,fz)}finally{this._hit=0}
      try{const a=FIGHT.tracer.geometry.attributes.position;a.setXYZ(0,m.x+fx*.5,heightAt(m.x,m.z)+1.3,m.z+fz*.5);a.setXYZ(1,T.x,gy(T.x,T.z)+1.2,T.z);a.needsUpdate=true;FIGHT.tracer.visible=true;FIGHT.tracerT=.06}catch(e){}}
     else{m.cd=.9;m.punch=.3;this._hit=1;try{hitActor(T,{k:'fist',n:'Fist',dmg:16,range:1.3,cone:1,cd:.9},fx,fz)}finally{this._hit=0}}}}
   else{m.tgt=null;fol=true;const [bk0,sd]=this.slot(fl.indexOf(m),fl.length),bk=bk0+back0,h=this.fh,fx=Math.sin(h),fz=Math.cos(h);
    /* real people, not a drill: each has their own loose spot round the arrowhead that wanders every few seconds, the back rows fan out wider,
       and standing about they only drift near it and look around */
    if(m.jT==null){m.jT=0;m.jx=m.jz=0;m.ja=Math.random()*6;m.lz=.35+Math.random()*.6}
    if((m.jT-=dt)<=0){m.jT=4+Math.random()*7;m.jbx=(Math.random()-.5)*1.4;m.jbz=(Math.random()-.5)*(1.3+bk*.12);m.lz=.35+Math.random()*.7}
    m.jx+=(m.jbx-m.jx)*Math.min(1,dt*.6);m.jz+=(m.jbz-m.jz)*Math.min(1,dt*.6);
    const fan=1+Math.max(0,bk-2.3)*.03,b2=bk+m.jx+Math.sin(t*.37+m.ja)*.25,s2=sd*fan+m.jz+Math.sin(t*.29+m.ja*1.7)*.3;
    tx=p.x-fx*b2+fz*s2;tz=p.z-fz*b2-fx*s2;stop=pAnim.walk?.15:m.lz;
    if(!pAnim.walk&&Math.hypot(tx-m.x,tz-m.z)<m.lz+.3){m.ly=(m.ly==null?0:m.ly);if(Math.random()<dt*.25)m.ly=(Math.random()-.5)*1.6;m.yaw+=wrapA(h+m.ly-m.yaw)*Math.min(1,dt*2.5)}}
   const dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz);let mv=false;
   if(d>stop){/* in formation: as fast as it takes to hold the slot (they keep pace with you, and sprint to catch up); otherwise walk or run */
    const wet=m.kind==='guard'&&(swimP||seaDepth(m.x,m.z)>.5),lim=m.burn>0?1:m.hp<m.hp0*.4?.55:1;let v=m.burn>0?8.5:fol?Math.min(drive?9.5:pAnim.walk&&K.shift?15:12,Math.max(1.2,(d-stop)*3.2)):(run?7.5:4.6);if(wet&&seaDepth(m.x,m.z)>1)v=Math.min(v,3.6);if(fol)run=v>6.5;
    const sp=Math.min(d-stop,v*lim*dt),r=wet?this.swimMove(m,dx/d,dz/d,sp):this.steer(m,dx/d,dz/d,sp);if(r){m.x=r[0];m.z=r[1];m.yaw+=wrapA(Math.atan2(r[2],r[3])-m.yaw)*Math.min(1,dt*12)}mv=!!r}
   /* personal space: a metre from every other gang member, and from you */
   for(const o of this.list){if(o===m||o.hid)continue;const ex=m.x-o.x,ez=m.z-o.z,e=Math.hypot(ex,ez);if(e<1&&e>1e-4){const k=(1-e)*.5;m.x+=ex/e*k;m.z+=ez/e*k;o.x-=ex/e*k;o.z-=ez/e*k}else if(e<=1e-4){m.x+=.5}}
   {const ex=m.x-p.x,ez=m.z-p.z,e=Math.hypot(ex,ez);if(e<.9&&e>1e-4){m.x=p.x+ex/e*.9;m.z=p.z+ez/e*.9}}
   this.bedPush(m);{const q=this.tree(m.x,m.z,.3);if(q){const ex=m.x-q[1],ez=m.z-q[3],e=Math.hypot(ex,ez)||1,rr=.3+.28*(q[4]||1);m.x=q[1]+ex/e*rr;m.z=q[3]+ez/e*rr}}
   const P=m.P;m.g.position.set(m.x,heightAt(m.x,m.z),m.z);m.g.rotation.y=m.yaw;
   /* walk only when really moving: the speed over this frame, smoothed */
   m.spd=(m.spd||0)+((Math.hypot(m.x-ox0,m.z-oz0)/Math.max(dt,1e-3))-(m.spd||0))*Math.min(1,dt*8);mv=m.spd>.6;run=run&&m.spd>4;
   if(mv){m.ph+=dt*(run?14:9);const s=Math.sin(m.ph);P.legs[0].rotation.x=s*.6;P.legs[1].rotation.x=-s*.6;P.arms[0].rotation.x=-s*.5;P.arms[1].rotation.x=s*.5}
   else{P.legs[0].rotation.x=P.legs[1].rotation.x=0;P.arms[0].rotation.x=P.arms[1].rotation.x=0}
   P.body.rotation.z=mv&&m.hp<m.hp0*.4?Math.sin(m.ph)*.14:0;
   /* a gun is held in both hands, at the hip */
   if(m.gun){m.armed=1;P.arms[1].rotation.set(-.4,0,.02);P.arms[1].elbow.rotation.set(-1.12,0,0);P.arms[0].rotation.set(-.55,0,.34);P.arms[0].elbow.rotation.set(-.8,0,.55)}
   else if(m.armed){m.armed=0;for(const a of P.arms){a.rotation.z=0;a.elbow.rotation.set(0,0,0)}}
   if(m.burn>0){P.arms[0].rotation.set(-2.6+Math.sin(t*14)*.4,0,.3);P.arms[1].rotation.set(-2.6-Math.sin(t*14)*.4,0,-.3)}
   /* swimming: face down, crawl stroke, kicking; back on their feet in the shallows */
   {const dep=seaDepth(m.x,m.z);if(dep>1){m.swim=true;m.ph+=dt*(mv?5:2);P.body.rotation.set(1.42,0,0);P.body.position.set(0,.05,0);m.g.position.y=-.12;
     P.arms[0].rotation.set(-m.ph,0,.2);P.arms[1].rotation.set(-m.ph-Math.PI,0,-.2);P.legs[0].rotation.x=Math.sin(m.ph*2.4)*.35;P.legs[1].rotation.x=-Math.sin(m.ph*2.4)*.35}
    else if(m.swim){m.swim=false;P.body.rotation.set(0,0,0);P.body.position.set(0,0,0);for(const l of [...P.arms,...P.legs])l.rotation.set(0,0,0)}}
   if(m.punch>0){m.punch-=dt;P.arms[0].rotation.x=-1.6*Math.sin(Math.min(1,1-m.punch/.3)*Math.PI)-.2}}}};
GANG._act=()=>GANG.canBribe()?'':'';
addEventListener('keydown',e=>{if((e.key==='b'||e.key==='B')&&!e.repeat&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){try{GANG.bribe()}catch(_){}}});
//@@ 1920 notes on BMK
/* BMK (Beta 1.53): a small green handshake badge bobbing over everyone your money can win over right now (the taho sellers
   walking the beach first, then lifeguards, guards and police as your gang grows), seen from up to 90 m and through trees so
   they are easy to spot. It hides while the handshake icon for that person is up, in a fight, in a ride or in the water */
//@@ 2070 BMK
var BMK={sp:[],tex:null,T:0,L:[],
 sprite(i){if(this.sp[i])return this.sp[i];if(!this.tex){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
   g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(66,50,42,0,7);g.fill();
   g.fillStyle='#2fae5e';g.beginPath();g.moveTo(48,80);g.lineTo(80,80);g.lineTo(64,124);g.closePath();g.fill();
   g.beginPath();g.arc(64,47,42,0,7);g.fill();g.lineWidth=7;g.strokeStyle='#ffffff';g.stroke();
   g.font='48px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('\u{1F91D}',64,50);
   this.tex=new THREE.CanvasTexture(c)}
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.tex,transparent:true,depthTest:false,depthWrite:false,sizeAttenuation:false}));
  m.center.set(.5,0);m.scale.set(.088,.088,1);m.renderOrder=30;m.visible=false;m.frustumCulled=false;scene.add(m);return this.sp[i]=m},
 step(dt){const P=typeof POPS!=='undefined'?POPS:null;
  const on=P&&P.on()&&P.ok()&&!(MOB.fightNow&&MOB.fightNow())&&!P.go;
  if(on&&(this.T-=dt)<=0){this.T=.3;const [px,pz]=selfXZ();this.L=P.recruits(px,pz,90,true).filter(o=>!o.me).slice(0,6)}
  const L=on?this.L:[];let n=0;
  for(const o of L){if(P.list.some(q=>q.key===o.key))continue;const T=P.tgt(o);if(!T)continue;
   const m=this.sprite(n++);m.visible=true;m.position.set(T[0],heightAt(T[0],T[1])+o.hy+.45+Math.sin(t*3+n)*.12,T[1])}
  for(let i=n;i<this.sp.length;i++)this.sp[i].visible=false}};
