// Level 2: checking in at Nigi Nigi.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1960 LV2

/* ================= LEVEL 2 · DAY 1: CHECK-IN AT NIGI NIGI =================
   Mike meets Shannon and Tox at the gate, checks them in, then they eat and drink with him in the Nigi Nigi restaurant
   and pick up his tips for the days ahead. Sunset from the table, then bed. No fighting, no rides. */
var LV2={on:false,st:'',t:0,beers:0,tips:{},spent0:0,
 MIKE:{skin:'#c98a5a',top:'#efe4cf',topKind:'shirt',bottom:'#b59a6a',bottomKind:'shorts',hair:'#8d8984',shades:true},
 ROOMS:[['Garden Room',3500],['Deluxe Room',6000],['Pool Suite',12000]],
 W(lx,lz){const H=STORY.HG,c=Math.cos(H.ry),s=Math.sin(H.ry);return [H.cx+lx*c+lz*s,H.cz-lx*s+lz*c]},
 /* the restaurant: an open thatched pavilion on a timber deck in the garden, on the side facing the sea */
 build(){if(this.R)return true;const H=STORY.HG;if(!H)return false;
  let sx=0,sz=0;for(let a=0;a<16;a++){const ang=a/16*Math.PI*2,dx=Math.cos(ang),dz=Math.sin(ang);for(let d=10;d<600;d+=10)if(islandElev(H.cx+dx*d,H.cz+dz*d)<0){sx+=dx/d;sz+=dz/d;break}}
  let sl=Math.hypot(sx,sz)||1;sx/=sl;sz/=sl;this.sea=[sx,sz];
  const RW=11,RD=8,ok=(x,z,fx,fz)=>{const rx=-fz,rz=fx;for(let i=-RW/2;i<=RW/2;i+=1.5)for(let j=-RD/2;j<=RD/2;j+=1.5){const qx=x+rx*i+fx*j,qz=z+rz*i+fz*j;if(islandElev(qx,qz)<.3||pushOutB(qx,qz,.3)||roadTop(qx,qz)>-99||vehPush(qx,qz,.8))return false}return true};
  let P=null;{let dw=0;for(let d=6;d<75;d++)if(islandElev(H.cx+sx*d,H.cz+sz*d)<.3){dw=d;break}   /* on the beachfront first: just back from the water */
   if(dw>15)for(const da of[0,.2,-.2,.4,-.4])for(let d=dw-6;d>=Math.max(9,dw-18)&&!P;d-=1.5){const a=Math.atan2(sz,sx)+da,x=H.cx+Math.cos(a)*d,z=H.cz+Math.sin(a)*d;if(ok(x,z,sx,sz))P=[x,z]}}
  for(const da of[0,.5,-.5,1,-1,1.5,-1.5,2.2,-2.2,Math.PI])for(let d=9;d<=24&&!P;d+=3){const a=Math.atan2(sz,sx)+da,x=H.cx+Math.cos(a)*d,z=H.cz+Math.sin(a)*d;if(ok(x,z,sx,sz))P=[x,z]}
  if(!P){const q=this.W(H.W/2+7,0);P=q}
  const fx=sx,fz=sz,rx=-fz,rz=fx,y=heightAt(P[0],P[1]),g=new THREE.Group(),Mt=c=>toon({color:c}),yaw=Math.atan2(fx,fz);g.position.set(P[0],y,P[1]);g.rotation.y=yaw;
  const bx=(w,h,d,c,x,yy,z)=>{const m=new THREE.Mesh(B(w,h,d),Mt(c));m.position.set(x,yy,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
  /* local frame: +z toward the sea, +x across */
  bx(RW,.14,RD,'#8a6a48',0,.07,0);for(let i=-RW/2+.6;i<RW/2;i+=1.2)bx(.04,.02,RD,'#6e5236',i,.15,0);
  const posts=[[-RW/2+.3,-RD/2+.3],[RW/2-.3,-RD/2+.3],[-RW/2+.3,RD/2-.3],[RW/2-.3,RD/2-.3],[0,-RD/2+.3],[0,RD/2-.3]];
  for(const [x,z] of posts){bx(.28,3.3,.28,'#5a3a24',x,1.65,z);addCirc(P[0]+rx*(-x)+fx*z,P[1]+rz*(-x)+fz*z,.3,0)}
  bx(RW+.4,.25,.3,'#5a3a24',0,3.3,RD/2-.3);bx(RW+.4,.25,.3,'#5a3a24',0,3.3,-RD/2+.3);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(RW*.82,2.8,4).rotateY(Math.PI/4),Mt('#b89a5e'));roof.scale.set(1,1,RD/RW);roof.position.y=4.75;roof.castShadow=true;roof.material.transparent=true;g.add(roof);this.roof=roof;
  /* the bar along the back, bottles on it, and a board over the front */
  bx(4.2,1.1,.7,'#4a2e1c',-2.2,.6,-RD/2+1);bx(4.4,.08,.9,'#d8b56a',-2.2,1.18,-RD/2+1);
  for(let k=0;k<9;k++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,.34,6),Mt(['#3a8a3c','#8a5a24','#d8d2c4'][k%3]));b.position.set(-3.8+k*.4,1.38,-RD/2+.82);g.add(b)}
  const st=STORY.tex(512,96,(c,w,h)=>{c.fillStyle='#3b2a20';c.fillRect(0,0,w,h);c.strokeStyle='#d8b56a';c.lineWidth=6;c.strokeRect(5,5,w-10,h-10);c.fillStyle='#f6e7c2';c.font='bold 44px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('Restaurant & Bar',w/2,h/2+2)});
  const sb=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.64),new THREE.MeshBasicMaterial({map:st,side:THREE.DoubleSide}));sb.position.set(0,3.05,RD/2-.12);g.add(sb);
  /* string lights along the front eave */
  const LM=new THREE.MeshBasicMaterial({color:'#ffe9a8'});for(let i=0;i<14;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.07,6,4),LM);l.position.set(-RW/2+.4+i*(RW-.8)/13,3.05-Math.sin(i/13*Math.PI)*.35,RD/2-.05);g.add(l)}
  /* tables and chairs; ours is the front one by the sea */
  const table=(x,z)=>{bx(1.5,.07,1,'#6e4a2c',x,.78,z);bx(.12,.72,.12,'#4a2e1c',x,.4,z)},chair=(x,z)=>{bx(.46,.06,.46,'#7a5a3a',x,.47,z);for(const q of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])bx(.05,.45,.05,'#4a2e1c',x+q[0],.24,z+q[1])};
  const T=[0,1.6];table(T[0],T[1]);for(const q of[[-1.05,T[1]],[1.05,T[1]],[0,T[1]-.85]])chair(q[0],q[1]);
  for(const [x,z] of[[-3.4,-.6],[3.4,-.6],[3.4,2.2]]){table(x,z);chair(x-1.05,z);chair(x+1.05,z)}
  scene.add(g);this.R={g,P,y,fx,fz,rx:-rx,rz:-rz,yaw};
  /* beach tables with umbrellas out on the sand in front, and a big Nigi Nigi sign facing the beach */
  try{const sand=(x,z)=>{const w=this.L2W(x,z);return islandElev(w[0],w[1])>.05};
   for(const [x,z,c] of[[-3.6,RD/2+2.4,'#e8372c'],[0,RD/2+2.8,'#2f8fd8'],[3.6,RD/2+2.4,'#f2c230'],[-1.8,RD/2+5.2,'#2fa86a'],[1.8,RD/2+5.2,'#e8372c']]){if(!sand(x,z))continue;
    table(x,z);chair(x-1.05,z);chair(x+1.05,z);bx(.06,2.3,.06,'#ddd',x,1.15,z);const u=new THREE.Mesh(new THREE.ConeGeometry(1.25,.55,8),Mt(c));u.position.set(x,2.45,z);u.castShadow=true;g.add(u)}
   const sx2=-RW/2-.6,sz2=RD/2+3.4;if(sand(sx2,sz2)){const nt=STORY.tex(512,160,(c,w,h)=>{c.fillStyle='#3b2a20';c.fillRect(0,0,w,h);c.strokeStyle='#d8b56a';c.lineWidth=8;c.strokeRect(7,7,w-14,h-14);c.fillStyle='#f6e7c2';c.textAlign='center';c.textBaseline='middle';c.font='bold 58px Georgia,serif';c.fillText('Nigi Nigi Nu Noos',w/2,62);c.font='italic 30px Georgia,serif';c.fillText('Beach Resort · Restaurant & Bar',w/2,118)});
    for(const q of[-1.3,1.3])bx(.18,3.2,.18,'#5a3a24',sx2+q,1.6,sz2);const sg=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1),new THREE.MeshBasicMaterial({map:nt,side:THREE.DoubleSide}));sg.position.set(sx2,2.7,sz2+.1);g.add(sg)}}catch(e){console.warn('lv2 beach',e)}
  /* a few guests already eating */
  this.guests=[];for(const [x,z,s,k] of[[-3.4,-.6,-1,3],[-3.4,-.6,1,8],[3.4,-.6,-1,5],[3.4,2.2,1,11]])this.seat(LOOKS[k%LOOKS.length],x+s*1.05,z,x,z,this.guests);
  return true},
 L2W(x,z){const R=this.R;return [R.P[0]+R.rx*x+R.fx*z,R.P[1]+R.rz*x+R.fz*z]},
 /* a seated figure on a chair at local (x,z), facing local (tx,tz) */
 seat(look,x,z,tx,tz,list){const R=this.R,w=this.L2W(x,z),t=this.L2W(tx,tz),S=seatedGroup(look,[0,.62,0],false);S.g.position.set(w[0],R.y+.07,w[1]);S.g.rotation.y=Math.atan2(-(t[1]-w[1]),t[0]-w[0]);
  S.g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.noCut=1}});S.g.userData.M=S.M;scene.add(S.g);if(list)list.push(S.g);return S.g},
 begin(){if(this.on)return;if(!STORY.HG){toast('Level 2 could not find Nigi Nigi: playing free roam',3);return}try{NET.lvStart(this.lvl||2)}catch(e){}this.build();
  this.on=true;PEACE=false;document.body.classList.add('story');STORY.lock=false;this.st='pick';   /* Level 2: fists, knives and police guns are all back on */this.t=0;this.beers=0;this.tips={};
  try{equip(0)}catch(e){}try{setHeat(0)}catch(e){}try{wpClear()}catch(e){}if(CRIME.cash<5000)try{addCash(249850-CRIME.cash)}catch(e){}this.spent0=CRIME.cash;
  if(car.spawned){car.root.visible=false;car.spawned=false;car.driving=false}
  this.setT(1,14);let k=null;try{k=localStorage.getItem('boracay.lead')}catch(e){}
  if(k==='sharon'||k==='tox')this.setup(k);else{STORY.picker();document.querySelectorAll('#storyPick button').forEach(b=>b.onclick=e=>{e.stopPropagation();document.getElementById('storyPick').remove();this.setup(b.dataset.k)})}},
 setT(ph,h){try{TOD.go(ph,true);const H=TOD.H[ph];TOD.t=TOD.LEN[ph]*Math.max(0,Math.min(.999,(h-H[0])/(H[1]-H[0])))}catch(e){}},
 setup(k){this.lead=k;STORY.lead=k;try{localStorage.setItem('boracay.lead',k)}catch(e){}const mk=k==='sharon'?'tox':'sharon';this.mk=mk;
  try{PL3D.look=STORY.lk(k,1);if(PL3D.rebuild)PL3D.rebuild()}catch(e){console.warn('lv2 look',e)}
  const H=STORY.HG,s0=this.W(0,H.gz+5),m0=this.W(0,H.Dp/2+1.6),fc=this.W(0,H.gz+9);
  DEMO._put(s0[0],s0[1],Math.atan2(m0[0]-s0[0],m0[1]-s0[1]));player.visible=true;
  this.mate=sbPerson(STORY.lk(mk),null);Object.assign(this.mate,{x:s0[0]+1,z:s0[1]+.6,st:'walk',hd:0,mk});this.mate.R.mesh.visible=true;STORY.mate=this.mate;
  this.mike=sbPerson(this.MIKE,null);Object.assign(this.mike,{x:m0[0],z:m0[1],hd:Math.atan2(fc[0]-m0[0],fc[1]-m0[1])});this.mike.R.mesh.visible=true;try{CASES.couple(this.mate)}catch(e){}
  const mk2=new THREE.Mesh(new THREE.ConeGeometry(.2,.42,20),new THREE.MeshBasicMaterial({color:'#ffce4a',transparent:true,opacity:.92}));mk2.rotation.x=Math.PI;scene.add(mk2);this.mark=mk2;this.target=null;
  this.st='meet';if(this.lvl===3)this.day3().catch(e=>console.warn('day3',e));else this.run()},
 goTo(p){this.target=p?{x:p[0],z:p[1]}:null;if(this.bc){this.bc.visible=!!p;if(p)this.bc.position.set(p[0],heightAt(p[0],p[1]),p[1])}},
 until(f){return new Promise(r=>{this.wait={f,r}})},
 near(p,d){const q=player.position;return Math.hypot(q.x-p[0],q.z-p[1])<d},
 pay(n){try{addCash(-n)}catch(e){}try{SFX.play&&SFX.play('cash')}catch(e){}},
 talk(on){if(!on&&this.talkOn)this.blend=1.8;this.talkOn=on;STORY.lock=on;if(on)try{TAPGO.stop()}catch(e){}},
 async run(){const D=DLG,L=this.lead,M=this.mk,LN=STORY.C[L].n,MN=STORY.C[M].n,H=STORY.HG,me=L==='sharon'?'my skinny white girl':'my brother from another mother',you=L==='sharon'?'my brother from another mother':'my skinny white girl';
  const mike=this.mike,mp=[mike.x,mike.z];
  /* Level 2 opens where Level 1 left off: Mike checked them in at the gate, and now it's that beer at sunset */
  try{CASES.clear()}catch(e){}const door=this.W(0,H.Dp/2+.9);this.setT(2,15.6);this.talk(true);this.goTo(null);this.sitDown();this.st='dinner';try{wpClear()}catch(e){}this.waiterOn(true);   /* 2.06: no left-over map goal (its ground arrow floated in the sea, bug #20); the waiter is there from the start (bug #16) */
  STORY.card('Level 2 · Sunset beers','You are checked in. Mike has the best table at Nigi Nigi Nu Noos.',1,4);
  await D.line('mike',`There you are! I told you, hey: a cold beer at sunset. Best seat in the house.`);
  await D.line('mike',`Sit, sit! The kitchen here is lekker.`);
  await D.line('waiter',`Good evening ma'am, good evening sir! Here is the menu. What would you like?`);
  const F=[['Grilled fish and rice',450],['Chicken adobo',380],['Wood-fired pizza',520]];a=await D.ask(L,F.map(f=>f[0]+' · ₱'+f[1]));this.pay(F[a][1]);FIGHT.hp=100;this.food(a);
  await D.line(L,`${F[a][0]} for me, please.`);
  await D.line('mike',[`Fish came in off the boats this morning. You'll see, hey.`,`Adobo! Now you're eating like a Filipino.`,`Pizza on a tropical island. Ag, why not.`][a]);
  await D.line('waiter',`And to drink?`);
  const Dk=[['Cold beers all round',270,1],['Mango shakes',240,0],['Cocktails',600,1]];a=await D.ask(L,Dk.map(d=>d[0]+' · ₱'+d[1]));this.pay(Dk[a][1]);this.drink(Dk[a][2]);
  this.waiterOn('back');
  await D.line('mike',[`Cold beers! You're my kind of people.`,`Mango shakes. Very healthy. I'll have a beer, thanks.`,`Cocktails, ooh, fancy. Don't fall in the pool, hey.`][a]);
  const TOP={police:[`What are the police like here?`,[`Eish, the cops here. Don't do anything stupid where they can see you, hey.`,`And if they're after you, lie low. A massage or a sunbed on the beach, and they lose interest. Trust me.`]],
   beach:[`What should we do tomorrow?`,[`Tomorrow, White Beach! Get yourselves proper beach clothes and a hat from the sellers.`,`Looking like a local keeps the cops off your back. And the sunbeds, boet, best place on the island to rest.`]],
   bulabog:[`What's on the other side of the island?`,[`Bulabog. The kite beach. Lekker wind, lekker kites.`,`But stay away from the Habagat Kite Shack. Those okes in the blue bandanas, the Bulabog Bullies? Trouble. Big trouble.`]],
   money:[`Where should we keep all our cash?`,[`Two hundred and fifty thousand pesos in your pocket? Ag no, man.`,`Put it in the bank, my bru. The pickpockets here can smell a tourist a mile away.`]]};
  for(;;){const left=Object.keys(TOP).filter(q=>!this.tips[q]),opts=left.map(q=>TOP[q][0]).concat(this.beers<5&&CRIME.cash>=270?[`Another round, Mike! · ₱270`,`Let's hit the beach!`]:[`Let's hit the beach!`]);   /* five rounds is the limit */
   a=await D.ask(L,opts);
   if(a<left.length){const q=left[a];await D.line(L,TOP[q][0]);for(const s of TOP[q][1])await D.line('mike',s);this.tips[q]=1;continue}
   if(a===left.length&&opts.length-left.length===2){this.pay(270);this.drink(1);await D.line(L,`Another round, Mike!`);
    if(this.beers===3&&!this.mess){this.mess=1;await D.line('mike',`Eish. What a fine mess we got ourselves into.`);await D.line(M,`Don't look at me, it was ${LN}'s idea.`)}
    else if(this.beers>=4)await D.line('mike',`Last one, hey, ${you}. You've got the beach tomorrow.`);else await D.line('mike',`Lekker! Cheers, ${me}!`);continue}
   break}
  await this.evening()},
 /* no sunbeds and no strollers inside the restaurant or between its tables */
 clearSpot(){const R=this.R;if(!R)return;const C=this.L2W(0,3),cx=C[0],cz=C[1],r=11;
  if(typeof LOUNGE!=='undefined')for(const w of LOUNGE.list){if(!w.xs)continue;if(Math.hypot(w.x-cx,w.z-cz)<r+6||w.xs.some(x=>x!=null&&Math.hypot(w.x+w.ux*x-cx,w.z+w.uz*x-cz)<r+4)){w.off=1;w.g.visible=false;w.xs=w.xs.map(()=>null)}}   /* off for good: the frame loop must not show them again */
  const K=ISL.crowd;if(K){const P=K.wAttr.array,A=K.lie.C.array;let ch=0,cl=0;for(let i=0;i<K.walkers.length;i++){if(P[i*4+3]===0)continue;const a=K.walkers[i][0],b=K.walkers[i][1],ex=b[0]-a[0],ez=b[2]-a[2],l2=ex*ex+ez*ez||1;let u=((cx-a[0])*ex+(cz-a[2])*ez)/l2;u=u<0?0:u>1?1:u;if(Math.hypot(a[0]+ex*u-cx,a[2]+ez*u-cz)<r){P[i*4+3]=0;ch=1}}
   for(let i=0;i<A.length/3;i++){if(A[i*3+1]<-500)continue;if(Math.hypot(A[i*3]-cx,A[i*3+2]-cz)<r){A[i*3+1]=-1000;cl=1}}if(ch)K.wAttr.needsUpdate=true;if(cl)K.lie.C.needsUpdate=true}},
 sitDown(){const R=this.R,C=STORY.C;for(const g of this.mikeSeat||[])scene.remove(g);this.mikeSeat=[];this.seated=[];player.visible=false;this.mate.R.mesh.visible=false;this.mike.R.mesh.visible=false;
  this.seat(STORY.lk(this.lead),-1.05,1.6,0,1.6,this.seated);this.seat(STORY.lk(this.mk),1.05,1.6,0,1.6,this.seated);this.seat(this.MIKE,0,.75,0,1.6,this.seated)},
 standUp(){for(const g of this.seated||[])scene.remove(g);this.seated=[];const s=this.L2W(-1.2,2.8),m=this.L2W(1,3);DEMO._put(s[0],s[1],0);player.visible=true;Object.assign(this.mate,{x:m[0],z:m[1]});this.mate.R.mesh.visible=true;
  const mk=this.L2W(0,.75);Object.assign(this.mike,{x:mk[0],z:mk[1]});this.mike.R.mesh.visible=true;this.mikeTo=null},
 /* the Nigi Nigi waiter (blue shirt, like his portrait) stands at the open end of the table while you order */
 /* 2.35 (bug #53): at the table. Everybody rests their hands on it and does one thing at a time: a forkful, a sip, a word with the hands
    going, or just sitting back and listening, looking at whoever is talking. The hands are placed by point (metres in the figure's own
    frame: x to their left, y up, z forward), the elbows follow */
 dine(dt){const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),din=this.st==='dinner'||this.st==='sunset',G=this.guests||[],gn=G[0]&&Math.hypot(G[0].position.x-pcam.position.x,G[0].position.z-pcam.position.z)<32;if(!din&&!gn)return;
  this.sip=Math.max(0,(this.sip||0)-dt);const own=(din?this.seated:this.mikeSeat)||[],who=din?[this.lead,this.mk,'mike']:['mike'],food=!!(this.props&&this.props.length),spk=DLG.typing?DLG.cur:null,E=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const sg=spk==='waiter'&&this.wtr?this.wtr:own[who.indexOf(spk)]||null;
  [...own,...G].forEach((g,i)=>{const M=g.userData.M;if(!M||!M.head)return;const me=i<own.length,k=me?who[i]:'g'+(i-own.length),talk=me?!!spk&&spk===k:(this.t*.19+i*.5)%1<.42&&i-own.length<2;
   let S=M.dn;if(!S){S=M.dn={a:'rest',t:0,d:.6+i*.55,R:[-.2,1.1,.42],L:[.17,1.1,.44],hy:0,hx:0,b:0,ph:i*2.1,n:0};const T=c=>toon({color:c}),hold=(a,geo,c,x,y,z,rx)=>{const m=new THREE.Mesh(geo,T(c));m.position.set(x,y,z);m.rotation.x=rx;m.userData.noCut=1;M.arms[a].elbow.add(m);return m};
    S.fork=hold(0,new THREE.CylinderGeometry(.007,.013,.2,5),'#d9dde2',.02,-.36,.09,1.25);S.cup=hold(1,new THREE.CylinderGeometry(.034,.038,.2,8),i%2?'#8a5a24':'#3a8a3c',-.01,-.37,.06,.5);S.cup.visible=false}
   S.t+=dt;if(S.a!=='talk'&&talk){S.a='talk';S.t=0;S.d=9}else if(S.a==='talk'&&!talk){S.a='rest';S.t=0;S.d=.8+Math.random()}
   else if(me&&this.sip>2.6&&!S.sp&&S.a!=='talk'){S.a='sip';S.t=-i*.25;S.d=2.4;S.sp=1}
   else if(S.t>S.d){S.t=0;const q=Math.random();S.n++;if(S.a!=='rest'){S.a='rest';S.d=1.4+Math.random()*2.6}else if(q<.55&&(food||!me)){S.a='bite';S.d=2.1}else if(q<.78){S.a='sip';S.d=2.4}else{S.a='back';S.d=2.5+Math.random()*2.5}}
   if(this.sip<=0)S.sp=0;const u=Math.max(0,S.t)/S.d,T=this.t+S.ph;let r=[-.2,1.1,.42],l=[.17,1.1,.44],hx=.06,b=.05+.012*Math.sin(T*1.6),sp=9;
   if(S.a==='bite'){const m=E((u-.32)/.2)*(1-E((u-.68)/.24)),d=E(u/.2)*(1-E((u-.3)/.12));r=[-.2+.15*m+.08*d,1.1+.47*m+.03*d,.42-.2*m+.09*d];hx=.2*d+.16*m;b+=.07*d+.05*m}
   else if(S.a==='sip'){const m=E((u-.12)/.26)*(1-E((u-.68)/.24));l=[.17-.13*m,1.12+.42*m,.44-.17*m];hx=.06-.2*m;b-=.05*m}
   else if(S.a==='talk'){const w=Math.sin(T*3.1),v=Math.sin(T*4.3+1);r=[-.27-.05*w,1.24+.07*v,.42+.03*w];if((T*.21)%1<.45)l=[.27+.05*v,1.22+.06*w,.42];hx=.02+.05*v;b+=.03}
   else if(S.a==='back'){r=[-.15,1.02,.27];l=[.13,1.03,.28];b-=.07}
   const q=1-Math.exp(-dt*sp);for(let j=0;j<3;j++){S.R[j]+=(r[j]-S.R[j])*q;S.L[j]+=(l[j]-S.L[j])*q}S.b+=(b-S.b)*q*.6;
   /* eyes on whoever speaks; otherwise the plate, a neighbour, the sea */
   const tg=sg&&sg!==g?sg.position:me?own[(i+1+(S.n>>1)%2)%own.length].position:G[(i-own.length)^1]&&i-own.length<2?G[(i-own.length)^1].position:null;let hy=.35*Math.sin(T*.31);
   if(tg&&tg!==g.position&&(sg||S.a!=='bite'))hy=clamp(wrapA(Math.atan2(tg.x-g.position.x,tg.z-g.position.z)-g.rotation.y-Math.PI/2),-.95,.95)*(sg||talk?1:.6);if(S.a==='bite')hy*=.25;
   S.hy+=(hy-S.hy)*(1-Math.exp(-dt*4));S.hx+=(hx-S.hx)*(1-Math.exp(-dt*7));
   M.body.rotation.x=S.b;M.head.rotation.set(S.hx+(talk?.04*Math.sin(T*5):0),S.hy,0);for(const a of M.arms){a.rotation.set(0,0,0);a.elbow.rotation.set(0,0,0)}
   FIG.reach(M,0,S.R[0],S.R[1],S.R[2],-.75,-.7,-.15,1);FIG.reach(M,1,S.L[0],S.L[1],S.L[2],.75,-.7,-.15,1);S.fork.visible=S.a==='bite';S.cup.visible=S.a==='sip'&&u>.06&&u<.95});
  const W=this.wtrM;if(this.wtr&&W&&din){const wr=!!DLG.el&&!spk?1:0;this.wW=(this.wW||0)+(wr-(this.wW||0))*(1-Math.exp(-dt*6));const k=this.wW,s=Math.sin(this.t*9)*.018*k;for(const a of W.arms){a.rotation.set(0,0,0);a.elbow.rotation.set(0,0,0)}
   FIG.reach(W,1,.13,1.06,.26,.8,-.7,-.2,1);FIG.reach(W,0,-.02-.12*(1-k)+s,1.17-.1*(1-k),.34-.06*(1-k),-.8,-.7,-.2,1);W.head.rotation.set(.1+.26*k,(1-k)*.2*Math.sin(this.t*.6),0);W.body.rotation.x=.03}},
 waiterOn(on){if(this.wtr){scene.remove(this.wtr);this.wtr=null}if(!on)return;const R=this.R,bk=on==='back',w=bk?this.L2W(-2.3,-.2):this.L2W(-.95,.45),t=this.L2W(-.3,1.5);
  const P=personModel({skin:'#9a6a44',top:'#2a5ad0',topKind:'tee',bottom:'#2a2a30',bottomKind:'pants',hair:'#111',hat:null});
  P.g.position.set(w[0],R.y+.02,w[1]);P.g.rotation.y=Math.atan2(t[0]-w[0],t[1]-w[1]);P.still=true;this.wtrM=P;
  const pad=new THREE.Mesh(B(.26,.34,.03),toon({color:'#f2ede0'}));pad.position.set(.10,1.12,.33);pad.rotation.x=-.95;P.g.add(pad);
  P.g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.noCut=1}});scene.add(P.g);this.wtr=P.g},
 food(i){const R=this.R,Mt=c=>toon({color:c});for(const x of[-.5,.5,0]){const w=this.L2W(x,x?1.6:1.25),p=new THREE.Mesh(new THREE.CylinderGeometry(.17,.15,.04,10),Mt('#f4f1ea'));p.position.set(w[0],R.y+.84,w[1]);scene.add(p);(this.props=this.props||[]).push(p);
  const f=new THREE.Mesh(B(.18,.06,.12),Mt(['#d9a066','#6a3a1c','#e8b04a'][i]));f.position.set(w[0],R.y+.88,w[1]);scene.add(f);this.props.push(f)}},
 drink(n){if(n)this.beers+=n;this.sip=3;const R=this.R;for(const x of[-.35,.35,.1]){const w=this.L2W(x+(Math.random()-.5)*.2,1.45+(Math.random()-.5)*.2),b=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.26,6),toon({color:n?'#3a8a3c':'#f2b821'}));b.position.set(w[0],R.y+.95,w[1]);scene.add(b);(this.props=this.props||[]).push(b)}},
 /* ================= THE EVENING (Kareem's plan, 20 Dec): a few beers with Mike, then the beach. Buy hats, bandanas and clothes
    from a seller, skinny-dip (clothes in a pile on the sand: the swimming lesson), rent a paraw for a sunset sail, then a sunbed,
    where they fall asleep, and a Bulabog Bully in a blue bandana takes every peso (and the clothes pile) */
 BULLY:{skin:'#8a5a3a',top:'#1f4fa8',topKind:'tank',bottom:'#2b2b33',bottomKind:'shorts',hair:'#15110f',hat:'bandana',hatC:'#1f5fd0'},
 wear(k,pl,lk){this.out=this.out||{};const o=this.out[k]||(this.out[k]={pl:Object.assign({},STORY.lk(k,true)),lk:Object.assign({},STORY.lk(k))});Object.assign(o.pl,pl||{});Object.assign(o.lk,lk||{});
  try{if(k===this.lead){PL3D.look=Object.assign({},o.pl);for(const q in PL3D.v){const v=PL3D.v[q];player.remove(v.g);v.rig.mesh.geometry.dispose()}PL3D.v={};PL3D.cur=null;PL3D.ok=null}else{const m=this.mate;scene.remove(m.R.mesh);const n=sbPerson(o.lk,null);Object.assign(n,{x:m.x,z:m.z,st:m.st,hd:m.hd,mk:m.mk});n.R.mesh.visible=true;this.mate=STORY.mate=n}}catch(e){console.warn('wear',e)}},
 both(f){for(const k of['sharon','tox'])f(k)},
 zzMake(x,y,z){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.font='900 52px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle='#1b1622';g.strokeText('Z',32,34);g.fillStyle='#fff';g.fillText('Z',32,34);
  const tx=new THREE.CanvasTexture(c),L=[];for(let i=0;i<3;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));sp.renderOrder=998;scene.add(sp);L.push({sp,x,y,z,k:i/3})}return L},
 zzStep(dt){try{if(TOD.ph!==3)this.setT(3,21.5)}catch(e){}for(const q of this.zz||[]){q.k=(q.k+dt*.42)%1;const k=q.k;q.sp.position.set(q.x+Math.sin(k*6+q.y)*.35+k*.6,q.y+k*1.8,q.z);q.sp.scale.setScalar(.35+k*.75);q.sp.material.opacity=k<.15?k/.15:1-(k-.15)/.85}},
 zzClear(){for(const q of this.zz||[])scene.remove(q.sp);this.zz=null},
 async evening(){const D=DLG,L=this.lead,M=this.mk,LN=STORY.C[L].n,MN=STORY.C[M].n,H=STORY.HG,me=L==='sharon'?'my skinny white girl':'my brother from another mother',tc=usedTouch||APP;
  await D.line(L,`Let's hit the beach!`);
  if(this.beers<2){await D.line('mike',`Not before one more round, hey! Cheers!`);this.drink(2-this.beers)}
  await D.line('mike',`Go, go! The sellers are out on the sand and the water is warm.`);
  await D.line('mike',`Me, I'm off to bed. Too old for this. Lekker slaap, ${me}! And look after your money, hey.`);D.close();
  this.standUp();for(const g of this.mikeSeat||[])scene.remove(g);this.mikeSeat=null;if(this.mike)this.mike.R.mesh.visible=false;try{this.waiterOn(false)}catch(e){}this.talk(false);this.beers=Math.max(this.beers,3);this.props=this.props||[];
  const B0=STORY.BEACH||{x:H.cx-70,z:H.cz},sx=this.shoreX(B0.z,B0.x),bz=B0.z;
  /* 1. beach sellers: hats, bandanas and clothes */
  this.setT(2,16.1);const vp=this.land(sx+9,bz-6,1),vend=this.npc(this.VEND,vp[0],vp[1]);this.st='shop';this.talkTo=vend;
  STORY.card('Beach sellers','A few beers in and everything sways! A seller is out on the sand. Go and see what she has.',1,8);this.goTo(vp);
  await this.until(()=>this.near(vp,3));this.talk(true);this.goTo(null);STORY.card(null);
  await D.line('vend',`Hello ma'am, hello sir! Hats, bandanas, beach clothes! Very cheap, very nice!`);
  /* one of each thing at a time: the first goes on whoever is buying, the next of the same kind on the other one */
  const hairOn=k=>STORY.C[k].pl.long?{long:1,curly:STORY.C[k].pl.curly||0,hair:STORY.C[k].pl.hair}:{};   /* Shannon keeps her long blonde hair under any hat */
  const HAT={straw:k=>this.wear(k,Object.assign({nohat:0,tricorn:null,bandana:null,hat:'#e7cf8a',band:'#c0392b',brim:'#e7cf8a'},hairOn(k)),{hat:'straw',hatC:'#e7cf8a'}),
   band:k=>this.wear(k,Object.assign({bandana:'#2fae5e',nohat:1,tricorn:null},hairOn(k)),{hat:'bandana',hatC:'#2fae5e'})};
  /* 2.08 (Kareem): each thing goes to the one who doesn't have that kind yet, starting with the other one from the last thing bought */
  const who={hat:0,shorts:0,neck:0},got={hat:{},shorts:{},neck:{}};let last=null;
  const forWho=c=>{const o=last===L?M:L,s2=o===L?M:L;return !got[c][o]?o:!got[c][s2]?s2:o},next=c=>{const k=forWho(c);who[c]++;got[c][k]=1;last=k;return k},nm=k=>STORY.C[k].n;
  const IT=[{c:'hat',t:k=>`A straw hat for ${nm(k)} · ₱300`,p:300,f:k=>HAT.straw(k),v:`Very nice! Now the sun can't get you.`},
   {c:'hat',t:k=>`A green bandana for ${nm(k)} · ₱150`,p:150,f:k=>HAT.band(k),v:`Green is lucky! Not blue. Never blue here, hmm.`},
   {c:'shorts',t:k=>`Beach shorts for ${nm(k)} · ₱450`,p:450,f:k=>{const c=k==='sharon'?'#f2832c':'#1f8fa8';this.wear(k,{pants:c},{bottom:c,bottomKind:'shorts'})},v:k=>k==='sharon'?`So pretty, ma'am!`:`So handsome! The ladies will look, sir.`},
   {c:'neck',t:k=>`A shell necklace for ${nm(k)} · ₱125`,p:125,f:()=>{},v:`For good luck! Shells from Puka Beach.`}];this.cred=0;let bought=0;
  for(;;){const left=IT.filter(it=>who[it.c]<(it.c==='hat'?4:2)),ks=left.map(it=>forWho(it.c)),a=await D.ask(L,left.map((it,i)=>it.t(ks[i])).concat([bought?`That's all, thank you!`:`No thanks, we're fine.`]));if(a>=left.length)break;
   const it=left[a],k=next(it.c);this.pay(it.p);bought++;if(this.cred<5)this.cred++;it.f(k);await D.line('vend',typeof it.v==='function'?it.v(k):it.v);toast('Beach cred '+'★'.repeat(this.cred),1.6)}
  await D.line('vend',`Salamat! Enjoy the sunset!`);D.close();this.talk(false);this.talkTo=null;this.npcTo(vend,[vp[0]+6,vp[1]-30],1.2);
  /* 2. skinny dipping: the clothes go in a pile, in they go (the swimming lesson) */
  this.setT(2,16.6);const pile=this.edge(sx,bz+8),buoy=this.deep(sx,bz+8);this.pileXZ=pile;this.st='swim';
  STORY.card('Go for a swim','The sea is warm. Walk down to the water\'s edge.',1,8);this.goTo(pile);
  await this.until(()=>this.near(pile,2.6));this.talk(true);this.goTo(null);
  /* the camera locks behind the two of them, looking out to sea, while the dare is made */
  {const p=player.position,ux=buoy[0]-p.x,uz=buoy[1]-p.z,ul=Math.hypot(ux,uz)||1,fx=ux/ul,fz=uz/ul;pAnim.head=Math.atan2(fx,fz);pAnim.walk=false;try{this.mate.hd=Math.atan2(fx,fz);this.mate.x=p.x-fz*1.1;this.mate.z=p.z+fx*1.1}catch(e){}
   const cx=p.x-fz*.55,cz=p.z+fx*.55;this.dipCam={px:cx-fx*4.2,py:heightAt(cx,cz)+2.1,pz:cz-fz*4.2,lx:cx+fx*14,ly:.9,lz:cz+fz*14}}
  await D.line(M,`Skinny dip! Last one in buys the drinks!`);setTimeout(()=>{this.dipCam=null},1600);
  {const g=new THREE.Group(),y=heightAt(pile[0],pile[1]),bx=(w,h,d,c,x,yy,z,r)=>{const m=new THREE.Mesh(B(w,h,d),toon({color:c}));m.position.set(x,yy,z);m.rotation.y=r||0;g.add(m)};
   const o=this.out||{},sc=k=>(o[k]&&o[k].lk&&o[k].lk.bottom)||STORY.lk(k).bottom;
   bx(.7,.12,.5,STORY.lk(L).top||'#1c1a20',0,.06,0,.3);bx(.6,.1,.45,sc(L),.1,.17,.05,-.4);bx(.65,.12,.5,sc(M),-.6,.06,.3,.9);bx(.5,.1,.4,'#e8e2d4',-.5,.17,.25,.2);
   bx(.3,.08,.2,'#5a3a24',.5,.04,-.4,.6);bx(.3,.08,.2,'#5a3a24',.7,.04,-.3,1.1);g.position.set(pile[0],y,pile[1]);scene.add(g);this.pileG=g;this.props.push(g)}
  this.both(k=>this.wear(k,k==='tox'?{bare:1,pants:'#f4f4f4'}:{bare:1,bikini:'#e0457a',pants:'#e0457a'},   /* hats stay on */
    k==='tox'?{topKind:'none',bottom:'#f4f4f4',bottomKind:'trunks'}:{top:'#e0457a',topKind:'bikini',bottom:'#e0457a',bottomKind:'trunks'}));
  await D.line('system',`They leave their clothes in a pile on the sand and run into the sea in their underwear.`);D.close();this.talk(false);
  {const bm=new THREE.Mesh(new THREE.SphereGeometry(.55,12,8),toon({color:'#ff7a1a'}));bm.position.set(buoy[0],.15,buoy[1]);scene.add(bm);this.buoyM=bm;this.props.push(bm)}
  STORY.card('Swimming',tc?'Tap out in the sea and you swim there. Swim out to the orange buoy.':'Walk into the sea and keep going: you swim. Swim out to the orange buoy.<br><b>Watch your BREATH bar</b> (top left): swimming uses it up and if it runs out you go under. Sprinting uses it faster. A lifeguard is watching.',1,12);this.goTo(buoy);
  await this.until(()=>this.near(buoy,4.5));if(this.buoyM){scene.remove(this.buoyM);this.buoyM=null}toast('Lekker swim!',1.6);
  /* 3. a paraw for a sunset sail */
  let par=null,pd=1e9;try{for(const o of PARAWS.list)if(o.pw&&!o.gone){const d=Math.hypot(o.x-buoy[0],o.z-buoy[1]);if(d<pd){pd=d;par=o}}}catch(e){}
  if(par&&pd<400){this.st='sail';if(CRIME.cash<PARAWS.PRICE)addCash(PARAWS.PRICE-CRIME.cash);
   STORY.card('Sunset sail','Swim over to the sailing bangka and '+(tc?'tap RENT':'press E')+' (₱1,500) to take the helm.',1,10);this.goTo([par.x,par.z]);
   await this.until(()=>{if(this.target&&par)this.goTo([par.x,par.z]);return !!MODE});this.goTo(null);this.mate.R.mesh.visible=false;this.setT(2,17.6);this.clockRun=true;document.body.classList.add('lv2clock');this.t=0;
   STORY.card('Sunset sail',(tc?'Steer with the stick and push it up to fill the sail. ':'Steer with A and D, W to trim the sail. ')+'The clock top right runs: watch the sun go down.',1,10);
   await this.until(()=>!MODE||this.t>45);
   if(MODE){STORY.card('Back to the beach','Sail back to the sand and '+(tc?'tap EXIT':'press E')+' to hop off.',1,10);this.goTo(pile);await this.until(()=>!MODE)}
   this.goTo(null);this.clockRun=false;const p=player.position;Object.assign(this.mate,{x:p.x+1,z:p.z+.6});this.mate.R.mesh.visible=true}
  /* 4. a sunbed, sleep, and the Bulabog Bully */
  this.setT(3,20.5);this.night=1;const p=player.position;
  /* the nearest REAL free sunbed (fixed 20 Dec: it could point at empty sand), re-picked if you get there and it does not work */
  const bedNear=(x0,z0)=>{let b=null,bd=400;try{for(const w of LOUNGE.list){if(!w.xs||w.off)continue;for(const x of w.xs){if(x==null)continue;const X=w.x+w.ux*x+w.fx*.75,Z=w.z+w.uz*x+w.fz*.75,d=Math.hypot(X-x0,Z-z0);if(d<bd){bd=d;b=[X,Z]}}}}catch(e){}return b};
  let sb=bedNear(p.x,p.z);if(!sb)sb=this.land(p.x+4,p.z+6,1);this.st='sunbed';this.goTo(sb);
  STORY.card('Rent a sunbed','Night has fallen and you are tired and a little drunk. Rent a sunbed for a rest.',1,10);
  await this.until(()=>{if(LOUNGE.lie)return true;if(this.near(sb,3)&&!LOUNGE.slot()){const q=player.position,nb=bedNear(q.x,q.z);if(nb&&Math.hypot(nb[0]-sb[0],nb[1]-sb[1])>1){sb=nb;this.goTo(sb)}}return !!LOUNGE.slot()});if(!LOUNGE.lie)STORY.card('Rent a sunbed',(tc?'Tap the yellow SUNBATHE button':'Press E')+' to rent the sunbed (₱150) and lie down.',1,10);
  await this.until(()=>!!LOUNGE.lie);this.goTo(null);STORY.card(null);this.talk(true);STORY.lock=true;
  const Lz=LOUNGE.lie,r=Lz.r;let mx=Lz.x+r.ux*1.1,mz=Lz.z+r.uz*1.1;{const j=r.xs[Lz.i+1]!=null?Lz.i+1:Lz.i-1;if(r.xs[j]!=null){mx=r.x+r.ux*r.xs[j]+r.fx*.75;mz=r.z+r.uz*r.xs[j]+r.fz*.75}}
  this.mate.R.mesh.visible=false;{const Mm=personModel(this.out&&this.out[M]?this.out[M].lk:STORY.lk(M)),o=new THREE.Group();Mm.asleep=true;o.add(Mm.g);Mm.g.rotation.x=-Math.PI/2;o.position.set(mx,heightAt(mx,mz)+.5,mz);o.rotation.y=Math.atan2(r.fx,r.fz)+Math.PI;scene.add(o);this.mateBed=o;this.props.push(o)}
  this.zz=[...this.zzMake(Lz.x,heightAt(Lz.x,Lz.z)+.9,Lz.z),...this.zzMake(mx,heightAt(mx,mz)+.9,mz)];this.st='asleep';this.bedCam={x:(Lz.x+mx)/2,z:(Lz.z+mz)/2,ux:r.ux,uz:r.uz,fx:r.fx,fz:r.fz,t0:this.t};try{ORB.a=0}catch(e){}
  STORY.card('Zzz…',LN+' and '+MN+' fall fast asleep on the sunbeds.',0);await this.sleepMs(4200);STORY.card(null);
  const tp=this.land(Lz.x-r.fx*18+r.ux*4,Lz.z-r.fz*18+r.uz*4,1),th=this.npc(this.BULLY,tp[0],tp[1]);this.npcTo(th,[Lz.x+r.ux*.6-r.fx*1.1,Lz.z+r.uz*.6-r.fz*1.1],1.1);
  {const t0=performance.now();await this.until(()=>Math.hypot(th.x-Lz.x,th.z-Lz.z)<2||performance.now()-t0>14000)}
  await this.sleepMs(900);const stolen=Math.max(0,CRIME.cash);if(stolen)addCash(-stolen);try{SFX.play&&SFX.play('cash')}catch(e){}
  if(this.pileG){scene.remove(this.pileG);this.pileG=null}
  await D.line('system',`A man in a blue bandana creeps up to the sunbeds… and goes through their pockets.`);
  await D.line('system',`Every last peso is gone. ₱${stolen.toLocaleString('en-US')}. He takes the pile of clothes too.`);D.close();
  this.npcTo(th,[tp[0]+r.ux*30,tp[1]+r.uz*30],3.2);toast('-₱'+stolen.toLocaleString('en-US')+' · robbed by the Bulabog Bullies',3);
  await this.sleepMs(2600);this.robbed=stolen||1;this.zzClear();try{LOUNGE.getUp()}catch(e){}
  if(this.mateBed){scene.remove(this.mateBed);this.mateBed=null}this.mate.R.mesh.visible=true;this.sleep()},
 sleep(){STORY.card(null);let f=document.getElementById('lv2Fade');if(!f){f=document.createElement('div');f.id='lv2Fade';(document.getElementById('frame')||document.body).appendChild(f)}requestAnimationFrame(()=>f.classList.add('on'));
  setTimeout(()=>{this.day2().catch(e=>console.warn('day2',e))},1800)},
 /* ================= DAY 2 · WHITE BEACH (Kareem's plan): Mike sends them off, a bangka ride along White Beach,
    beach clothes from a seller (beach cred), sunburn and a sunbed to heal, then the police: the partner is taken to jail */
 COP:{skin:'#a86b45',top:'#1d2f5a',topKind:'polo',trim:'#f4efe4',bottom:'#1d2f5a',bottomKind:'pants',hair:'#15110f',hat:'cap',hatC:'#1d2f5a'},
 VEND:{skin:'#9c6440',top:'#e8e2d4',topKind:'long',bottom:'#3b3a46',bottomKind:'pants',hair:'#15110f',hat:'basket'},
 npc(look,x,z){const P=sbPerson(look,null);Object.assign(P,{x,z,hd:0});P.R.mesh.visible=true;(this.npcs=this.npcs||[]).push({P,to:null,sp:1.6});return P},
 npcTo(P,to,sp){const o=(this.npcs||[]).find(q=>q.P===P);if(o){o.to=to;o.sp=sp||1.6}else (this.npcs=this.npcs||[]).push({P,to,sp:sp||1.6})},
 npcStep(dt){const p=player.position;for(const o of this.npcs||[]){const P=o.P;if(!P||!P.R||!P.R.mesh.visible)continue;if(o.to){if(this.walkP(P,o.to[0],o.to[1],dt,o.sp)<.3)o.to=null}else{P.hd=Math.atan2(p.x-P.x,p.z-P.z);sbPose(P,false,true);if(P.R.pose)P.R.pose()}}},
 land(x,z,ux){for(let i=0;i<40;i++){if(islandElev(x,z)>.3&&!pushOutB(x,z,.6))return [x,z];x+=ux}return [x,z]},
 /* 2.06 (bugs #18, #19): the clothes pile just above the waterline (it used to be well up the sand), and the buoy out past
    where the beach crowd wades: water over 2.2 m deep, then 12 m more, at least 32 m out */
 edge(sx,z){let x=sx;for(let i=0;i<60&&islandElev(x,z)<.08;i++)x+=.5;x+=.6;for(let i=0;i<20&&pushOutB(x,z,.6);i++)x+=.5;return [x,z]},
 deep(sx,z){let x=sx;for(let i=0;i<200&&seaDepth(x,z)<2.2;i++)x-=1;return [Math.min(x-12,sx-32),z]},
 shoreX(z,x0){for(let x=x0+80;x>x0-260;x-=1)if(islandElev(x,z)<0)return x;return x0-20},
 fade(on){let f=document.getElementById('lv2Fade');if(!f){f=document.createElement('div');f.id='lv2Fade';(document.getElementById('frame')||document.body).appendChild(f)}requestAnimationFrame(()=>f.classList.toggle('on',on))},
 sleepMs(ms){return new Promise(r=>setTimeout(r,ms))},
 dress(k,col){try{if(k===this.lead){PL3D.look=Object.assign({},PL3D.look,{pants:col});if(PL3D.rebuild)PL3D.rebuild()}else{const o=this.mate,look=Object.assign({},STORY.lk(k),{bottom:col});scene.remove(o.R.mesh);const n=sbPerson(look,null);Object.assign(n,{x:o.x,z:o.z,st:o.st,hd:o.hd,mk:o.mk});n.R.mesh.visible=true;this.mate=STORY.mate=n}}catch(e){console.warn('dress',e)}},
 async day2(){const D=DLG,L=this.lead,M=this.mk,LN=STORY.C[L].n,MN=STORY.C[M].n,H=STORY.HG,me=L==='sharon'?'my skinny white girl':'my brother from another mother',him=M==='tox'?'him':'her',he=M==='tox'?'he':'she';
  this.d2=true;this.beers=0;this.cred=0;for(const g of this.props||[])scene.remove(g);try{this.waiterOn(false)}catch(e){};this.props=[];
  /* morning: out of the room, Mike at the gate */
  const door=this.W(0,H.Dp/2+.9),m0=this.W(0,H.gz+2.5),s0=this.W(0,H.Dp/2+3);this.setT(1,9.5);DEMO._put(s0[0],s0[1],0);player.visible=true;Object.assign(this.mate,{x:s0[0]+1,z:s0[1]+.5});this.mate.R.mesh.visible=true;
  Object.assign(this.mike,{x:m0[0],z:m0[1]});this.mike.R.mesh.visible=true;this.mikeTo=null;this.st='morning';this.talk(false);this.fade(false);
  STORY.card('Day 2 · White Beach',this.robbed?'You wake up on the sunbeds with nothing but your underwear. Mike is waiting at the gate.':'Good morning! Mike is waiting at the gate.',1,6);this.goTo(m0);
  await this.until(()=>this.near(m0,3.6));this.talk(true);this.goTo(null);STORY.card(null);
  if(this.robbed){await D.line(L,`Mike! We fell asleep on the sunbeds and somebody robbed us. All our money. And our clothes!`);
   await D.line('mike',`Eish! A blue bandana? That's the Bulabog Bullies, boet. I told you to put it in the bank.`);
   await D.line('mike',`Here, ten thousand pesos to get you through today. Pay me back, hey. And buy some clothes!`);addCash(10000);toast('+₱10,000 from Mike',2)}
  else await D.line('mike',`Morning, morning! Lekker slaap? You look terrible, ${me}. Ha!`);
  await D.line('mike',`Today is White Beach. My mate Jun has a bangka on the sand out front. He'll take you up the beach to Station One.`);
  await D.line('mike',`Get yourselves proper beach clothes from the sellers, hey. You look like tourists. Tourists get noticed.`);
  await D.line('mike',`And if the sun gets you, lie on a sunbed. Best medicine on the island.`);
  await D.line('mike',`Oh, and stay out of trouble with the police. I mean it.`);
  await D.line(L,`Us? Trouble? Never.`);D.close();this.talk(false);
  /* the bangka waits at the water's edge in front of Nigi Nigi */
  const B0=STORY.BEACH||{x:H.cx-70,z:H.cz},sx0=this.shoreX(B0.z,B0.x),bz=B0.z;const board=this.land(sx0+3,bz,1);
  /* Jun's sailing bangka (paraw): HE hands YOU the helm. Follow the dots out past the moored boats from Station 2 to Station 1, then hop off */
  const obs=[];try{for(const o of PARAWS.list)obs.push([o.x,o.z])}catch(e){}try{for(const Bt of BOAT.free)if(!Bt.dead)obs.push([Bt.x,Bt.z])}catch(e){}
  const path=[[this.shoreX(bz,sx0)-9,bz]];for(let k=0;k<=8;k++){const z=bz-12-k*44,x=this.shoreX(z,sx0)-(k===0?26:k===8?26:48);path.push([x,z])}{const ze=bz-12-8*44-14;path.push([this.shoreX(ze,sx0)-7,ze])}
  for(let it=0;it<4;it++)for(let i=1;i<path.length-1;i++){const q=path[i];for(const o of obs){const dx=q[0]-o[0],dz=q[1]-o[1],d=Math.hypot(dx,dz);if(d<16&&d>.01){q[0]+=dx/d*(16-d);q[1]+=dz/d*(16-d)}}}
  this.bpath=path;const y0=Math.atan2(-(path[1][1]-path[0][1]),path[1][0]-path[0][0]);
  const end=path[path.length-1],drop=this.land(this.shoreX(end[1],end[0]+9)+3,end[1],1);
  const Bt=seaBoat(1,0,path[0][0],path[0][1],y0,0,0);Bt.rented=1;this.sBt=Bt;
  try{Bt.g.children[0].visible=false;if(Bt.sail)Bt.sail.visible=false;if(Bt.flag)Bt.flag.visible=false;const pm=PARAWS.model('LUCKY STAR',false);pm.position.y=-.3;Bt.g.add(pm)}catch(e){}
  const other=this.mate.mk,OM=(()=>{let lk=STORY.lk(other);try{if(this.out&&this.out[other])lk=this.out[other].lk}catch(e){}return personModel(lk)})();Bt.g.add(OM.g);OM.g.position.set(1.4,.05,1.5);OM.g.rotation.y=Math.PI/2;OM.legs[0].rotation.x=OM.legs[1].rotation.x=-1.45;
  {const Jn=personModel({skin:'#8e5a38',top:'#f2f0e8',topKind:'tee',bottom:'#3a3a40',bottomKind:'shorts',hair:'#15110f',hat:'cap',hatC:'#e8372c'});Bt.g.add(Jn.g);Jn.g.position.set(-1.6,.05,-1.5);Jn.g.rotation.y=Math.PI/2;Jn.legs[0].rotation.x=Jn.legs[1].rotation.x=-1.45}
  /* the dots: a trail of glowing floats every 9 m, each one popping as you pass; a ring marks the landing */
  const dots=[],dg=new THREE.SphereGeometry(.55,10,8),dm=new THREE.MeshBasicMaterial({color:'#ffe04a'});
  for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=(i?0:12);d<L;d+=9){const m=new THREE.Mesh(dg,dm);m.position.set(a[0]+(b[0]-a[0])*d/L,.45,a[1]+(b[1]-a[1])*d/L);scene.add(m);dots.push(m)}}
  const ring=new THREE.Mesh(new THREE.TorusGeometry(4,.35,8,28),new THREE.MeshBasicMaterial({color:'#3ce07a'}));ring.rotation.x=Math.PI/2;ring.position.set(drop[0],.4,drop[1]);scene.add(ring);this.sDots={dots,ring};
  const brd=[path[0][0]+6,path[0][1]];this.st='toboat';this.goTo(brd);STORY.card('The paraw','Walk down to the water: Jun\'s sailing bangka is waiting. Get on board.',1,8);
  await this.until(()=>(MODE&&MODE.B===Bt)||this.near(brd,4.5));STORY.card(null);
  if(!(MODE&&MODE.B===Bt)){try{if(MODE&&MODE.exit)MODE.exit(true)}catch(e){}seaTake(Bt,'f')}
  Bt.hintT=0;this.mate.R.mesh.visible=false;STORY.mateKayak=1;this.st='sailme';this.goTo(drop);
  await D.line('jun',`You sail, I relax. Follow the yellow floats, out past the boats. Station One is the green ring.`).catch(()=>{});D.close();
  const tc=usedTouch||APP;STORY.card('Sailing lesson',tc?'Stick left/right steers. Stick up pulls the sail in: faster. Follow the yellow dots round the boats to the green ring at Station 1, then tap GET OUT.':'A / D steers. W trims the sail in for speed, S lets it out. Follow the yellow dots past the moored boats to the green ring at Station 1, then press E to get out.',0);
  let skipped=false;const skip=STORY.btn('SKIP ▸','storySkip',()=>{skipped=true});
  await this.until(()=>{const p=player.position;for(let k=dots.length-1;k>=0;k--){const m=dots[k];if(m.visible&&Math.hypot(m.position.x-p.x,m.position.z-p.z)<8)m.visible=false}ring.rotation.z+=.02;
   if(skipped)return true;if(!MODE&&Math.hypot(p.x-drop[0],p.z-drop[1])<30)return true;
   if(!MODE&&!this.offT){this.offT=1;STORY.card('Sailing lesson','You jumped off! Swim back to the paraw and climb on, or swim to the green ring at Station 1.',0)}if(MODE)this.offT=0;return false});
  STORY.kill('storySkip');STORY.card(null);for(const m of dots)scene.remove(m);scene.remove(ring);this.sDots=null;
  if(skipped||MODE){try{if(MODE&&MODE.exit)MODE.exit(true)}catch(e){}DEMO._put(drop[0],drop[1],Math.PI/2)}
  try{Bt.g.remove(OM.g)}catch(e){}STORY.mateKayak=0;player.visible=true;const pp=player.position;Object.assign(this.mate,{x:pp.x+.8,z:pp.z+1});this.mate.R.mesh.visible=true;toast('Station 1! Nice sailing',2);
  /* a beach seller with a basket */
  const vp=this.land(drop[0]+4,drop[1]-7,1),vend=this.npc(this.VEND,vp[0],vp[1]);this.st='shop';this.talkTo=vend;
  STORY.card('Beach clothes','Station One! A seller is coming your way. Go and see what he has.',1,8);this.goTo(vp);
  await this.until(()=>this.near(vp,3));this.talk(true);this.goTo(null);STORY.card(null);
  await D.line('vend2',`Hello ma'am, hello sir! Beach clothes, sunglasses, very cheap! You look like tourists, I can fix.`);
  const C=L==='sharon'?['#f2832c','#1f8fa8']:['#1f8fa8','#f2832c'];
  const ITEMS=[[`Sunset-orange beach shorts for Shannon · ₱400`,400,'sharon','#f2832c'],[`Hibiscus board shorts for Tox · ₱500`,500,'tox','#1f8fa8'],[`Two shell necklaces · ₱250`,250,null,null]],got={};
  for(;;){const left=ITEMS.filter((it,i)=>!got[i]),opts=left.map(it=>it[0]).concat([this.cred?`That's all, thank you!`:`No thanks, we're fine.`]);const a=await D.ask(L,opts);
   if(a>=left.length)break;const it=left[a],i=ITEMS.indexOf(it);got[i]=1;this.pay(it[1]);this.cred++;if(it[2])this.dress(it[2],it[3]);
   await D.line('vend2',[`Very nice! Now you look like a local!`,`So handsome! The ladies will look, sir.`,`For good luck! Shells from Puka Beach.`][i]);toast('Beach cred '+'★'.repeat(this.cred),1.8)}
  await D.line('vend2',this.cred?`Salamat! Enjoy White Beach!`:`Okay, okay. But the police like to stop tourists, hmm.`);D.close();this.talk(false);this.talkTo=null;this.npcTo(vend,[vp[0]+6,vp[1]-30],1.2);
  /* sunburn, and a sunbed to heal */
  FIGHT.hp=Math.min(FIGHT.hp||100,48);
  /* the nearest real sunbed (rows far away are hidden by distance, so don't skip those: only the ones cleared off) */
  const bedNear=(x0,z0,mn)=>{let b=null,bd=400;try{for(const w of LOUNGE.list){if(!w.xs||w.off)continue;for(const x of w.xs){if(x==null)continue;const X=w.x+w.ux*x+w.fx*.75,Z=w.z+w.uz*x+w.fz*.75,d=Math.hypot(X-x0,Z-z0);if(d<bd&&d>(mn||0)){bd=d;b=[X,Z]}}}}catch(e){}return b};
  const q0=player.position;let sb=bedNear(q0.x,q0.z,0);if(!sb)sb=this.land(drop[0]+3,drop[1]-25,1);this.st='sunbed';this.goTo(sb);
  STORY.card('Sunburnt!','The midday sun is fierce and your health is low. Lie on a sunbed to get it back.',1,8);
  await this.until(()=>{if(this.near(sb,3)&&!LOUNGE.slot()){const q=player.position,nb=bedNear(q.x,q.z,0);if(nb&&Math.hypot(nb[0]-sb[0],nb[1]-sb[1])>1){sb=nb;this.goTo(sb)}}return !!LOUNGE.slot()||!!LOUNGE.lie});if(!LOUNGE.lie)STORY.card('Sunbathe',(usedTouch||APP?'Tap the yellow SUNBATHE button':'Press E')+' to rent the sunbed (₱150) and lie down. Resting brings your health back.',1,10);
  /* 2.35 (bug #57): the yellow marker goes the moment you lie down; getting up early no longer leaves you stuck under it */
  await this.until(()=>!!LOUNGE.lie);this.goTo(null);STORY.card(null);{const l0=performance.now();await this.until(()=>FIGHT.hp>=99||!LOUNGE.lie||performance.now()-l0>3500)}FIGHT.hp=100;this.setT(1,14);STORY.card(null);toast('Health full: lekker!',1.8);this.talk(true);
  /* trouble: a police officer walks up the beach */
  const p=player.position,c1p=this.land(p.x+2,p.z-24,1),cop=this.npc(this.COP,c1p[0],c1p[1]);this.talkTo=cop;this.npcTo(cop,[p.x+.8,p.z-2.2],1.5);this.st='cop';const cT0=performance.now();
  await this.until(()=>{const d=Math.hypot(cop.x-p.x,cop.z-p.z);if(d<2.6)return true;if(performance.now()-cT0>12000){cop.x=p.x+.8;cop.z=p.z-2.2;return true}const o=(this.npcs||[]).find(q=>q.P===cop);if(o&&!o.to&&d>=2.6)o.to=[p.x+.8,p.z-2.2];return false});   /* never wait forever: after 12 s he is simply there */
  try{LOUNGE.getUp()}catch(e){}
  await D.line('cop',`Good afternoon. Is this your sunbed, ${L==='sharon'?'ma\'am':'sir'}?`);
  await D.line('cop',this.cred?`Those clothes. You bought them from an unlicensed seller. That is a five thousand peso fine.`:`Tourists. No ID on the beach is a five thousand peso fine.`);
  await D.line(M,`Five thousand? You're joking, right?`);
  await D.line('cop',`Do I look like I'm joking? You want to make it ten?`);
  const a=await D.ask(L,[`Pay the fine · ₱5,000`,`Argue with him`,`Grab ${MN} and run`]);
  if(a===0){await D.line(L,`Okay, okay. Here. Five thousand.`);this.pay(5000);await D.line('cop',`Good. And your friend with the big mouth? ${he==='he'?'He':'She'} is coming with me.`);await D.line(M,`What?! Get your hands off me!`)}
  else if(a===1){await D.line(L,`This is a scam and you know it.`);await D.line('cop',`A scam? Hands where I can see them.`);await D.line(M,`Don't you touch ${L==='sharon'?'her':'him'}!`);await D.line('system',`${MN} shoves the officer into the sand.`)}
  else{await D.line(L,`${MN}, RUN!`);await D.line('system',`You sprint down the beach... straight into a second officer.`)}
  /* a second officer arrives; the partner is cuffed and led away */
  const c2p=this.land(p.x+3,p.z+14,1),cop2=this.npc(this.COP,c2p[0],c2p[1]);this.npcTo(cop2,[this.mate.x+.9,this.mate.z+.6],2.6);await this.sleepMs(2200);
  await D.line('cop',`${MN}, you are under arrest for assaulting a police officer.`);
  await D.line(L,`${MN}! No! Leave ${him} alone!`);
  await D.line(M,`${LN}! Call Mike! Get me out of here!`);
  await D.line('cop',`Police station, Main Road. Bring ID. And bail money. Lots of it.`);D.close();this.talk(false);this.talkTo=null;
  this.arrest=true;this.st='arrest';const out=this.land(p.x+40,p.z-6,1);this.npcTo(this.mate,[out[0],out[1]],1.4);this.npcTo(cop,[out[0]-.8,out[1]-.8],1.4);this.npcTo(cop2,[out[0]-.8,out[1]+.8],1.4);
  STORY.card('Arrested!',MN+' is being taken to the police station.',0);STORY.lock=true;await this.sleepMs(6500);STORY.lock=false;
  for(const P of[this.mate,cop,cop2])P.R.mesh.visible=false;STORY.card(null);
  DLG.big=true;await D.line('mike',`Eish. ${MN} in the cells? What a fine mess we got ourselves into.`);
  await D.line('mike',`Come back to Nigi Nigi, ${me}. Tomorrow we get the bail money and break ${him} out. The legal way, hey.`);DLG.big=false;D.close();
  this.end2()},
 end2(){this.st='done';PROG.done(2);try{NET.lvDone(2)}catch(e){}try{localStorage.setItem('boracay.story',JSON.stringify({day:2,jailed:this.mk,cred:this.cred,tips:this.tips}))}catch(e){}
  const fe=document.getElementById('fate');if(!fe)return;fe.className='win l1w';fe.querySelector('b').textContent='LEVEL 2 COMPLETE';const sp=Math.max(0,this.spent0-CRIME.cash);
  fe.querySelector('small').innerHTML=STORY.C[this.mk].n+' is in jail!<br>Spent ₱'+sp.toLocaleString('en-US')+' · Beach cred '+(this.cred?'★'.repeat(this.cred):'none')+' · Mike\'s tips '+Object.keys(this.tips).length+' of 4<br><i>Next: get the bail money and break '+STORY.C[this.mk].n+' out</i>'+UNLOCK.html([['bangka','Bangkas'],['paraw','Sailing bangkas']],'Free roam is open too')+'<span class="sBtns"><button id="sNext3">LEVEL 3: BAIL ▸</button><button id="sAgain">PLAY AGAIN</button><button id="sFree">FREE-FOR-ALL ▸</button></span>';
  const tl=document.getElementById('tally');if(tl)tl.hidden=true;fe.hidden=false;
  document.getElementById('sAgain').onclick=e=>{e.stopPropagation();goPage('?level2')};document.getElementById('sNext3').onclick=e=>{e.stopPropagation();goPage('?level3')};document.getElementById('sFree').onclick=e=>{e.stopPropagation();this.free()}},
 rideStep(dt){const m=this.bm,P=this.bpath;if(!m||!P)return;this.rideT+=dt;const T=24,k=Math.min(1,this.rideT/T),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,f=e*(P.length-1),i=Math.min(P.length-2,Math.floor(f)),u=f-i;
  const x=P[i][0]+(P[i+1][0]-P[i][0])*u,z=P[i][1]+(P[i+1][1]-P[i][1])*u;let wv=0;try{wv=seaWave(x,z)*.6}catch(e){}m.position.set(x,-.15+wv,z);const yw=Math.atan2(-(P[i+1][1]-P[i][1]),P[i+1][0]-P[i][0]);this.byaw+=(yw-this.byaw)*Math.min(1,dt*2);m.rotation.set(0,this.byaw,Math.sin(this.rideT*1.1)*.02);
  try{let G=null;m.traverse(o=>{if(!G&&o.isMesh&&o.geometry.attributes.position.count>300)G=o.geometry});const h=this.wkP;if(G&&h&&dt>0){const D=WAKE.dim(G),v=Math.hypot(x-h[0],z-h[1])/dt;WAKE.boat(m,x,z,this.byaw,v,D,D.out)}this.wkP=[x,z]}catch(e){}},
 /* MIKE CALLS: stuck on the same step for a while? Your phone rings: Mike says what to do, and can send you straight there */
 CALL:{shop:'See the beach seller with the hats: walk up to her and have a look.',swim:'Walk down to the water by your clothes pile, then swim out to the buoy.',sail:'Swim over to the sailing bangka and tap RENT to take the helm.',
  sunbed:'Find a free sunbed by the yellow marker and tap the yellow SUNBATHE button.',morning:'I am at the Nigi Nigi gate, boet. Follow the marker.',toboat:'Jun\'s paraw is at the water\'s edge. Walk down and climb on.',
  sailme:'Follow the yellow dots out past the boats to the green ring at Station One, then hop off.'},
 callStep(dt){if(this.st!==this.cSt){this.cSt=this.st;this.cT=0;this.cN=0;this.atT=0;return}this.cT+=dt;{const T=this.target,q=player.position;if(T&&Math.hypot(T.x-q.x,T.z-q.z)<3.5&&!DLG.el){if((this.atT=(this.atT||0)+dt)>8&&this.cT<55+this.cN*75)this.cT=55+this.cN*75}else this.atT=0}const why=this.CALL[this.st];
  if(!why||this.calling||DLG.el||STORY.lock||this.cT<55+this.cN*75)return;if(this.st!=='sailme'&&MODE)return;this.cN++;this.mikeCall(why).catch(e=>{this.calling=0;console.warn('call',e)})},
 async mikeCall(why){this.calling=1;const D=DLG,L=this.lead;toast('📞 Ring ring… Mike is calling',2);try{SFX.P.click()}catch(e){}await this.sleepMs(1200);
  await D.line('mike',`Howzit! Mike here. You look a bit lost, hey. ${why}`);
  const a=await D.ask(L,[`Got it, thanks Mike!`,this.st==='sailme'?`Can you sort it? Get us to Station One`:`Can you get us there?`]);D.close();
  if(a===1){if(this.st==='sailme'){const b=document.getElementById('storySkip');if(b)b.click()}else if(this.target){const T=this.target;DEMO._put(T.x+.6,T.z+.6,0);const q=player.position;Object.assign(this.mate,{x:q.x+1,z:q.z+.6});
    if(this.st==='sunbed')setTimeout(()=>{try{if(!LOUNGE.lie&&LOUNGE.slot())LOUNGE.use()}catch(e){}},300)}toast('Mike sorted it: here you are',2)}
  this.calling=0;this.cT=0},
 free(){try{NET.fr=true;NET.event('ffa')}catch(e){}const fe=document.getElementById('fate');if(fe)fe.hidden=true;const f=document.getElementById('lv2Fade');if(f)f.remove();this.on=false;for(const o of this.npcs||[])try{scene.remove(o.P.R.mesh)}catch(e){}this.npcs=[];if(this.bm){scene.remove(this.bm);this.bm=null}if(this.sDots){for(const m of this.sDots.dots)scene.remove(m);scene.remove(this.sDots.ring);this.sDots=null}this.arrest=false;PEACE=false;STORY.lock=false;DLG.close();
  document.body.classList.remove('story','lv2clock','stickHint');for(const P of[this.mate,this.mike])if(P&&P.R)scene.remove(P.R.mesh);if(this.mark)scene.remove(this.mark);STORY.mate=null;this.mate=this.mike=null;toast('Free roam: the whole island is open',2.5)},
 walkP(P,tx,tz,dt,sp){const dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);const w=d>.25;if(w){const k=Math.min(d,sp*dt);let nx=P.x+dx/d*k,nz=P.z+dz/d*k;const o=P._gh>0?null:pushOutB(nx,nz,.25);if(o){nx+=o[0];nz+=o[1]}const md=Math.hypot(nx-P.x,nz-P.z);if(P._gh>0)P._gh-=dt;else if(md<k*.3){P._sk=(P._sk||0)+dt;if(P._sk>1.5){P._gh=2.5;P._sk=0}}else P._sk=0;P.x=nx;P.z=nz;   /* stuck against a sunbed or a tree: walk through it for a moment */P.hd=Math.atan2(dx,dz);P.ph+=dt*sp*2.6}sbPose(P,w,true);if(P.R&&P.R.pose)P.R.pose();return d},
 step(dt){if(!this.on)return;this.t+=dt;if(this.wait&&this.wait.f()){const w=this.wait;this.wait=null;w.r()}
  if(this.d3)try{this.d3Step(dt)}catch(e){}
  /* 2.08 (Kareem: Shannon lost her hair): the free-roam clothes system can put the player back in the default speedos look
     (short dark hair, no curls). In Level 2 the player always wears the lead character's own look */
  if(this.lead&&!this.d3)try{const o=this.out&&this.out[this.lead],want=o&&o.pl||STORY.lk(this.lead,1),L0=PL3D.look||{};if(L0.hair!==want.hair||!!L0.long!==!!want.long){PL3D.look=Object.assign({},want);for(const q in PL3D.v){const v=PL3D.v[q];player.remove(v.g);v.rig.mesh.geometry.dispose()}PL3D.v={};PL3D.cur=null;PL3D.ok=null}}catch(e){}
  if(FIGHT.w&&['dinner','sunset','sail','sunbed','asleep'].includes(this.st))try{equip(0)}catch(e){}   /* weapons away only at dinner and in the evening scenes */
  try{this.callStep(dt)}catch(e){}
  if(this.st!=='done'&&this.st!=='pick'&&this.st!=='dinner'&&this.st!=='sunset'&&this.st!=='ride'&&!this.arrest){try{STORY.mateStep(dt)}catch(e){}}
  try{this.npcStep(dt)}catch(e){}if(this.zz)try{this.zzStep(dt);try{const fh=this.st==='swim'&&SEA.sw&&!this.fastDone;if(fh&&MOB.sprint)this.fastDone=1;document.body.classList.toggle('fastHint',fh&&!MOB.sprint)}catch(e){}}catch(e){}if(this.st==='ride')try{this.rideStep(dt)}catch(e){}
  if(this.mike&&this.mike.R.mesh.visible){const P=this.mike,p=player.position;if(this.mikeTo&&this.st!=='meet'){if(this.walkP(P,this.mikeTo[0],this.mikeTo[1],dt,1.5)<.3){P.R.mesh.visible=false;if(!this.mikeSeat){this.mikeSeat=[];this.seat(this.MIKE,0,.75,0,1.6,this.mikeSeat)}}   /* Mike sits at the table and waits for you */}else{P.hd=Math.atan2(p.x-P.x,p.z-P.z);sbPose(P,false,true);if(P.R.pose)P.R.pose()}}
  
  /* the little roof over the Nigi Nigi gate fades while you are near it, so the camera can see you */
  try{const gr=STORY.gateRoof;if(gr){const w=(this._gw||(this._gw=gr.getWorldPosition(new THREE.Vector3()))),near=Math.hypot(player.position.x-w.x,player.position.z-w.z)<9,m=gr.material;m.opacity+=((near?0:1)-m.opacity)*Math.min(1,dt*3);gr.visible=m.opacity>.03;m.depthWrite=m.opacity>.9}}catch(e){}
  /* a yellow beacon always stands over where to go next */
  try{if(!this.bc){const g=new THREE.Group(),col=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,40,10,1,true).translate(0,20,0),new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.32,depthWrite:false,fog:false,side:THREE.FrontSide})),
    _c=0;/* one plain see-through yellow cylinder, no glowing core, so you can see the person standing in it */col.renderOrder=3;g.add(col);g.traverse(o=>o.userData.noCut=1);scene.add(g);this.bc=g}
   const T=this.target;this.bc.visible=!!T&&!STORY.lock;if(T)this.bc.position.set(T.x,heightAt(T.x,T.z),T.z)}catch(e){}
  if((this.cT=(this.cT||0)-dt)<=0){this.cT=2;try{this.clearSpot()}catch(e){}}
  /* at dinner they eat and drink: forks up to the mouth, glasses raised after every round */
  try{this.dine(dt)}catch(e){if(!this.dineE){this.dineE=1;console.warn('dine',e)}}
  /* the restaurant roof fades away while you sit and eat, so it never blocks the view */
  if(this.roof){const want=(this.st==='dinner'||this.st==='sunset'||this.st==='eat'&&this.near(this.L2W(0,1.6),9))?.0:1,m=this.roof.material;m.opacity+=(want-m.opacity)*Math.min(1,dt*3);this.roof.visible=m.opacity>.03;m.depthWrite=m.opacity>.9}
  /* the target arrow bobs over where to go */
  if(this.mark){const T=this.target;this.mark.visible=!!T;if(T)this.mark.position.set(T.x,heightAt(T.x,T.z)+2.4+Math.sin(this.t*3)*.25,T.z)}
  /* lost? a big arrow over your head points the way, and a trail of dots on the ground leads there */
  try{const T=this.target||(this.st!=='done'&&!this.d2&&!LOUNGE.lie&&STORY.HG?{x:STORY.HG.cx,z:STORY.HG.cz}:null),q=player.position,dd=T?Math.hypot(T.x-q.x,T.z-q.z):0,show=!!T&&dd>10&&player.visible&&!STORY.lock;
   /* 2.35 (bug #55): a slim folded pointer like a compass needle, light and dark gold with a fine cream edge, instead of the big block arrow */
   if(!this.wayA){const g=new THREE.Group(),mt=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthTest:false,depthWrite:false,fog:false,side:THREE.DoubleSide}),
     half=(s,e)=>{const h=new THREE.Shape();h.moveTo(0,.60+e*1.7);h.quadraticCurveTo(s*(.07+e),.50,s*(.10+e),.38);h.lineTo(s*(.33+e),-.30);h.quadraticCurveTo(s*(.36+e),-.43-e,s*(.24+e*.4),-.38-e);h.lineTo(0,-.23-e);h.closePath();return new THREE.ShapeGeometry(h,8).rotateX(-Math.PI/2).rotateY(Math.PI)},
     add=(geo,m,r)=>{const q=new THREE.Mesh(geo,m);q.renderOrder=r;q.frustumCulled=false;g.add(q)};
    const ed=mt('#fff6dc',.95);add(half(1,.035),ed,998);add(half(-1,.035),ed,998);add(half(1,0),mt('#ffd766',1),999);add(half(-1,0),mt('#f0ac2b',1),999);scene.add(g);this.wayA=g;
    const cv=new THREE.Shape();cv.moveTo(-.2,-.1);cv.lineTo(0,.12);cv.lineTo(.2,-.1);cv.lineTo(.2,-.2);cv.lineTo(0,.02);cv.lineTo(-.2,-.2);cv.closePath();const cg=new THREE.ShapeGeometry(cv).rotateX(-Math.PI/2).rotateY(Math.PI),m=new THREE.MeshBasicMaterial({color:'#ffd766',transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
    this.wayD=[];for(let i=0;i<10;i++){const d=new THREE.Mesh(cg,m);d.renderOrder=5;scene.add(d);this.wayD.push(d)}}
   this.wayA.visible=show;for(const d of this.wayD)d.visible=false;
   if(show){const ux=(T.x-q.x)/dd,uz=(T.z-q.z)/dd;this.wayA.position.set(q.x,q.y+2.75+Math.sin(this.t*2.4)*.05,q.z);
    /* laid flat it points the way; tipped a little toward the camera so its shape shows */
    {const cx=pcam.position.x-q.x,cz=pcam.position.z-q.z,cl=Math.hypot(cx,cz)||1,Q=this.wQ||(this.wQ=new THREE.Quaternion()),A=this.wV||(this.wV=new THREE.Vector3());this.wYw=this.wYw==null?Math.atan2(ux,uz):this.wYw+wrapA(Math.atan2(ux,uz)-this.wYw)*Math.min(1,dt*8);this.wayA.quaternion.setFromAxisAngle(A.set(cz/cl,0,-cx/cl),.62).multiply(Q.setFromAxisAngle(A.set(0,1,0),this.wYw))}
    const n=Math.min(this.wayD.length,Math.floor((dd-3)/3));for(let i=0;i<n;i++){const s2=3+i*3+((this.t*2)%3),x=q.x+ux*s2,z=q.z+uz*s2,d=this.wayD[i];d.position.set(x,heightAt(x,z)+.08,z);d.visible=true;d.rotation.y=Math.atan2(ux,uz);d.scale.setScalar(1.25-i*.07)}}}catch(e){}
  /* stay near the resort tonight */
  const H=STORY.HG,p=player.position;if(H&&this.st!=='done'&&!this.d2&&!['shop','swim','sail','sunbed','asleep'].includes(this.st)){const d=Math.hypot(p.x-H.cx,p.z-H.cz);if(d>85){const k=85/d;p.x=H.cx+(p.x-H.cx)*k;p.z=H.cz+(p.z-H.cz)*k;if(!(this.fT>this.t)){this.fT=this.t+4;toast("Mike's waiting for you at Nigi Nigi: follow the yellow arrow",2)}}}
  /* a few beers: a wobbly walk */
  if(this.beers>=3&&player.visible&&!STORY.lock){const k=(this.beers-2)*.35*dt,hd=pAnim.head||0,s=Math.sin(this.t*2.1);const nx=p.x+Math.cos(hd)*s*k,nz=p.z-Math.sin(hd)*s*k;if(!pushOutB(nx,nz,.3)){p.x=nx;p.z=nz}}
  if(this.clockRun)try{TOD.t+=dt*TOD.LEN[TOD.ph]/40}catch(e){}},
 /* cameras: the dinner table, the sunset over the sea, and a gentle sway after a few drinks */
 cam(dt){if(!this.on)return;const R=this.R;
  if(this.dipCam){const c=this.dipCam;pcam.position.set(c.px,c.py,c.pz);pcam.lookAt(c.lx,c.ly,c.lz);return}
  if(this.st==='ride'&&this.bm){const b=this.bm.position,a=this.byaw+ORB.a,fx=Math.cos(a),fz=-Math.sin(a);pcam.position.set(b.x-fx*13+fz*9,b.y+5.5,b.z-fz*13-fx*9);pcam.lookAt(b.x+fx*4,b.y+1.2,b.z+fz*4);return}
  if((this.st==='dinner'||this.st==='sunset')&&R){const T=this.L2W(0,1.4),y=R.y;
   if(this.st==='dinner'){const c=this.L2W(1.5,4.3),a=ORB.a,ox=c[0]-T[0],oz=c[1]-T[1],ca=Math.cos(a),sa=Math.sin(a);pcam.position.set(T[0]+ox*ca-oz*sa,y+2.1,T[1]+ox*sa+oz*ca);pcam.lookAt(T[0],y+.95,T[1])}
   else{const k=Math.min(1,this.t/6),B0=STORY.BEACH||{x:R.P[0]-70,z:R.P[1]},bx=B0.x+9,gy=Math.max(0,heightAt(bx,B0.z));pcam.position.set(bx,gy+2.4+k*1.2,B0.z+6-k*12);pcam.lookAt(B0.x-200,gy+1-k*3,B0.z)}}   /* a cut to the beach, looking west into the sunset over White Beach */
  /* asleep on the sunbeds: a slow, steady shot from the side and above, so the Zzz and the thief creeping in are both in view */
  else if(this.st==='asleep'&&this.bedCam){const C=this.bedCam,k=Math.min(1,(this.t-C.t0)/8),a=ORB.a,ca=Math.cos(a),sa=Math.sin(a),ox=C.ux*6.5-C.fx*4,oz=C.uz*6.5-C.fz*4,gy=Math.max(0,heightAt(C.x,C.z));
   pcam.position.set(C.x+(ox*ca-oz*sa)*(1.1-k*.2),gy+4.2-k*.8,C.z+(ox*sa+oz*ca)*(1.1-k*.2));pcam.lookAt(C.x-C.fx*1.5,gy+.5,C.z-C.fz*1.5)}
  /* talking with Mike on foot: a side-on shot of everyone, swipe to walk the camera round */
  else if(this.talkOn&&this.st!=='asleep'&&(this.talkTo||this.mike)&&this.st!=='done'){const p=player.position,m=this.talkTo||this.mike,cx=(p.x+m.x)/2,cz=(p.z+m.z)/2,dx=p.x-m.x,dz=p.z-m.z,a0=Math.atan2(dz,-dx),a=a0+ORB.a,gy=Math.max(0,heightAt(cx,cz));
   pcam.position.set(cx+Math.sin(a)*7*ORB.z,gy+2.4*ORB.z,cz+Math.cos(a)*7*ORB.z);pcam.lookAt(cx,gy+1.3,cz)}
  /* after a talk, ease gently back to the follow camera instead of jumping */
  if((this.talkOn||this.st==='dinner'||this.st==='sunset')){(this.cP||(this.cP=new THREE.Vector3())).copy(pcam.position);(this.cQ||(this.cQ=new THREE.Quaternion())).copy(pcam.quaternion)}
  else if(this.blend>0&&this.cP){this.blend=Math.max(0,this.blend-dt);const k0=1-this.blend/1.8,k=k0*k0*(3-2*k0);pcam.position.lerpVectors(this.cP,pcam.position.clone(),k);const q=this.cQ.clone().slerp(pcam.quaternion,k);pcam.quaternion.copy(q)}
  if(this.beers>0&&this.st!=='done'){const b=Math.min(this.beers,5);pcam.rotateZ(Math.sin(this.t*1.1)*.012*b);pcam.rotateX(Math.sin(this.t*.8)*.006*b)}}};
