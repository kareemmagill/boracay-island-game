// Beach sellers and their calls: taho, tours, sunglasses and hats.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1180 TAHO_MP3, notes on TAHO
/* the taho call, recorded on White Beach (Kareem's video, 2.45 s, mono MP3) */
const TAHO_MP3='@@b64:sounds/taho-seller.mp3@@';
/* taho: 3 taho vendors walk White Beach by day, a bamboo pole on the shoulder with an aluminium pot hanging at each end (a tall one
   in front, a wide one behind with a stack of paper cups on the lid), stopping now and then to call "Tahooo!". Path: NPPL.mkPath. */
//@@ 1200 TAHO, TOUT_MP3, TOUT
var TAHO={list:[],tries:0,built:false,N:3,
 /* "Tahooo!" is a breakfast call: heard only in the morning and up to lunchtime (until about 2 pm) */
 calling(){try{if(typeof TOD==='undefined')return true;const P=TOD.ph,H=TOD.H[P],k=Math.min(1,Math.max(0,(TOD.t||0)/TOD.LEN[P])),h=H[0]+(H[1]-H[0])*k;return P===0||P===1&&h<14}catch(e){return true}},
 look:{skin:'#9c6440',top:'#f2efe8',topKind:'tee',bottom:'#23232b',bottomKind:'shorts',hair:'#15110f',hat:'cap',hatC:'#2a2d3a'},
 model(){const T=THREE,M=personModel(this.look),b=M.body,al=toon({color:'#8e959c'}),lid=toon({color:'#a9b0b6'}),rope=toon({color:'#d8d2c0'});
  const add=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);b.add(m);return m};
  const line=(a,c,w,mat)=>{const d=new T.Vector3().subVectors(c,a),m=new T.Mesh(B(w,d.length(),w),mat);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());b.add(m);return m};
  const X=.2,pole=(z)=>1.47+(z+.9)*.17;   /* the pole rests on the right shoulder and rises to the front hand */
  line(new T.Vector3(X,pole(-.95),-.95),new T.Vector3(X,pole(1),1),.05,toon({color:'#7a5a34'}));
  /* front: a tall narrow pot; back: a wide one with cups on the lid and a cloth over the side */
  for(const [z,r,h,yb] of [[.88,.15,.44,.36],[-.85,.2,.3,.42]]){const yt=yb+h;add(CY(r,r*.93,h,14),al,X,yb+h/2,z);add(CY(r*1.04,r*1.04,.04,14),lid,X,yt+.02,z);add(B(.1,.03,.03),lid,X,yt+.06,z);
   for(const s of [-1,1])line(new T.Vector3(X+s*r*.98,yt-.04,z),new T.Vector3(X,pole(z),z),.016,rope);
   for(const s of [-1,1])add(B(.03,.05,.05),lid,X+s*r,yt-.07,z)}
  add(CY(.05,.04,.24,10),toon({color:'#d9c49a'}),X,.42+.3+.16,-.85);add(B(.03,.16,.13),toon({color:'#4a3a30'}),X+.2,.58,-.85);
  const R=rigModel(M.g);R.mesh.castShadow=true;scene.add(R.mesh);
  /* the right hand holds the pole up in front, the left swings */
  M.arms[1].rotation.set(-2.15,0,.12);return {M,R}},
 build(){if(this.built)return true;if(++this.tries>30||typeof NPPL==='undefined')return false;
  if(!NPPL.path){const S2=NPPL.lab('Station 2');if(!S2)return false;NPPL.mkPath(S2);if(!NPPL.path)return false}
  for(let i=0;i<this.N;i++){const v=Object.assign(this.model(),{s:NPPL.plen*(.18+.32*i)+Math.random()*30,dir:i%2?1:-1,sp:.8+Math.random()*.2,off:3+Math.random()*4,
   ph:Math.random()*6,t:6+Math.random()*10,stop:0,x:0,z:0,yaw:0,rate:.93+i*.06});v.R.mesh.visible=false;this.list.push(v)}
  return this.built=true},
 /* starter: one more vendor 4 m from where the game puts you, pacing up and down that stretch of sand (up to 35 m each way)
    and calling soon after you arrive. Any beach, day or night. */
 st:null,stKey:null,
 sand(x,z){return ISL.onSand?ISL.onSand(x,z):(islandElev(x,z)>.15&&islandElev(x,z)<1.6)},
 atStart(x,z){if(!this.st){this.st=Object.assign(this.model(),{rate:1.02,ph:0,sp:.85})}const v=this.st,[ix,iz]=rideShore(x,z),tx=-iz,tz=ix;
  let bx=x+tx*4,bz=z+tz*4;if(!this.sand(bx,bz)||pushOutB(bx,bz,.4)){bx=x-tx*4;bz=z-tz*4}if(!this.sand(bx,bz)){bx=x+ix*3;bz=z+iz*3}
  Object.assign(v,{x:bx,z:bz,ox:bx,oz:bz,tx,tz,dir:Math.random()<.5?1:-1,t:3.5,stop:0,yaw:0});v.R.mesh.visible=true},
 stStep(dt,px,pz){const v=this.st;if(!v)return;
  if(v.stop>0)v.stop-=dt;else{const nx=v.x+v.tx*v.dir*v.sp*dt,nz=v.z+v.tz*v.dir*v.sp*dt,far=Math.hypot(nx-v.ox,nz-v.oz)>35;
   if(far||!this.sand(nx,nz)||pushOutB(nx,nz,.4)){v.dir=-v.dir;const[ix,iz]=rideShore(v.x,v.z);v.tx=-iz;v.tz=ix}else{v.x=nx;v.z=nz}v.ph+=dt*v.sp*5.2}
  v.yaw=Math.atan2(v.tx*v.dir,v.tz*v.dir);const d=Math.hypot(v.x-px,v.z-pz),vis=d<160;v.R.mesh.visible=vis;
  if((v.t-=dt)<=0){v.t=10+Math.random()*10;if(d<90){v.stop=2.6;if(TAHO.calling())try{SFX.P.taho(v.x,v.z,v.rate)}catch(e){}}}
  if(vis)this.pose(v)},
 pose(v){const M=v.M;M.g.position.set(v.x,Math.max(heightAt(v.x,v.z),.05),v.z);M.g.rotation.y=v.yaw;
  const w=v.stop>0?0:Math.sin(v.ph);M.legs[0].rotation.x=w*.4;M.legs[1].rotation.x=-w*.4;M.arms[0].rotation.x=-w*.35;M.body.position.y=v.stop>0?0:Math.abs(Math.cos(v.ph))*.03;
  M.body.rotation.z=v.stop>0?0:Math.sin(v.ph)*.025;M.body.rotation.y=v.stop>0?Math.sin(v.t*2)*.08:0;v.R.pose()},
 step(dt){const p=player.position,px=car.driving?car.x:p.x,pz=car.driving?car.z:p.z;
  if(where==='island'&&typeof RSTART!=='undefined'&&RSTART&&this.stKey!==RSTART){this.stKey=RSTART;this.atStart(RSTART.x,RSTART.z)}
  if(where==='island')this.stStep(dt,px,pz);else if(this.st)this.st.R.mesh.visible=false;
  const day=where==='island'&&!(typeof NIGHT!=='undefined'&&NIGHT.on);if(!day){for(const v of this.list)v.R.mesh.visible=false;return}
  if(!this.built&&!this.build())return;
  for(const v of this.list){if(v.gone){v.R.mesh.visible=false;continue}
   if(v.stop>0)v.stop-=dt;else{v.s+=v.dir*v.sp*dt;if(v.s<2||v.s>NPPL.plen-2){v.dir=-v.dir;v.s=Math.max(2,Math.min(NPPL.plen-2,v.s))}v.ph+=dt*v.sp*5.2}
   const [x,z,tx,tz]=NPPL.at(v.s),l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x+nx*6,z+nz*6)<islandElev(x-nx*6,z-nz*6)){nx=-nx;nz=-nz}
   let ox=x+nx*v.off,oz=z+nz*v.off;if(pushOutB(ox,oz,.4)){ox=x;oz=z}v.x+=(ox-v.x)*Math.min(1,dt*3)||0;v.z+=(oz-v.z)*Math.min(1,dt*3)||0;if(!v.x){v.x=ox;v.z=oz}
   v.yaw=Math.atan2(tx/l*v.dir,tz/l*v.dir);
   const d=Math.hypot(v.x-px,v.z-pz),vis=d<160;v.R.mesh.visible=vis;
   if((v.t-=dt)<=0){v.t=9+Math.random()*12;if(d<90){v.stop=2.6;if(TAHO.calling())try{SFX.P.taho(v.x,v.z,v.rate)}catch(e){}}}
   if(vis)this.pose(v)}}};

/* tour sellers: 4 on White Beach, as on the real beach: red cap, neon tee, a bag across the chest, a laminated card of
   activities (island hopping, parasailing...) in one hand and a phone in the other. Walking, they call "Island hopping?" every
   12-25 s (heard within 60 m). They hang about the lounger line; come
   within 9 m and one walks up, holds the card out and makes his pitch (recorded on White Beach), following you for up to
   12 s before giving up for a while. The card is generic: no real name or number. */
const TOUT_MP3='@@b64:sounds/tour-seller.mp3@@';
var TOUT={list:[],tries:0,built:false,N:4,cardTex:null,
 LOOKS:[{cap:'#e8c84a',tee:'#6cf03a',shorts:'#6d7179'},{cap:'#2f6fc0',tee:'#ff8a2a',shorts:'#2b2c33'},{cap:'#e8e2d4',tee:'#2de0b0',shorts:'#5a5f6a'},{cap:'#1b1622',tee:'#ffe14d',shorts:'#3a4a6a'}],
 card(){if(this.cardTex)return this.cardTex;const cv=document.createElement('canvas');cv.width=96;cv.height=64;const X=cv.getContext('2d');
  X.fillStyle='#f4f8ff';X.fillRect(0,0,96,64);X.fillStyle='#e8372c';X.fillRect(3,3,44,8);X.fillStyle='#1d6fd1';X.fillRect(49,3,44,8);
  const C=['#1fa0e0','#f2a030','#2fc06a','#e85a8a','#3ad0e0','#f6d34a','#7a4dff','#ff7a2e','#22b0a0','#4da0ff','#e0603a','#60c040'];
  for(let r=0;r<3;r++)for(let k=0;k<4;k++){X.fillStyle=C[(r*4+k)%C.length];X.fillRect(4+k*22,14+r*13,20,11)}
  X.fillStyle='#1b1622';X.fillRect(18,55,60,5);const T=new THREE.CanvasTexture(cv);T.magFilter=THREE.NearestFilter;return this.cardTex=T},
 model(L){const T=THREE,M=personModel({skin:'#8a5a3a',top:L.tee,topKind:'tee',bottom:L.shorts,bottomKind:'shorts',hair:'#1b1514',hat:'cap',hatC:L.cap,bare:true}),b=M.body;
  const add=(geo,c,x,y,z,p=b)=>{const m=new T.Mesh(geo,toon({color:c}));m.position.set(x,y,z);p.add(m);return m};
  /* a strap from the left shoulder to the right hip, the bag on the hip, glasses hooked on the collar */
  const st=add(B(.05,.62,.02),'#1b1622',0,1.2,.125);st.rotation.z=.62;add(B(.2,.16,.09),'#8a6a4a',.2,.92,.1);add(B(.12,.04,.01),'#1b1622',.03,1.3,.13);
  /* right hand: the card (laminated: a clear edge); left hand: the phone */
  const card=new T.Mesh(new T.PlaneGeometry(.22,.15),new T.MeshBasicMaterial({map:this.card(),side:T.DoubleSide}));
  const R=rigModel(M.g);R.mesh.castShadow=true;scene.add(R.mesh);
  const cg=new T.Group();cg.add(card);const edge=new T.Mesh(B(.235,.165,.006),toon({color:'#dfe8ee'}));edge.position.z=-.005;cg.add(edge);scene.add(cg);
  const fone=new T.Mesh(B(.08,.15,.012),toon({color:'#111318'}));scene.add(fone);
  return {M,R,cg,fone}},
 build(){if(this.built)return true;if(++this.tries>30||typeof NPPL==='undefined'||!NPPL.path)return false;
  for(let i=0;i<this.N;i++){const v=Object.assign(this.model(this.LOOKS[i%4]),{s:NPPL.plen*(.12+.25*i)+Math.random()*20,dir:i%2?1:-1,sp:.55+Math.random()*.2,off:7+Math.random()*5,
   ph:Math.random()*6,st:'walk',t:0,cool:0,x:0,z:0,yaw:0,said:0,rate:.96+i*.03,arm:0,call:4+i*5+Math.random()*6});this.hide(v);this.list.push(v)}
  return this.built=true},
 hide(v){v.R.mesh.visible=false;v.cg.visible=false;v.fone.visible=false},
 step(dt){const day=where==='island'&&!(typeof NIGHT!=='undefined'&&NIGHT.on);if(!day){for(const v of this.list)this.hide(v);return}
  if(!this.built&&!this.build())return;
  /* decode both beach recordings as soon as sound is on (calling far away plays nothing), so the first pitch is heard */
  if(!this.pre&&typeof SFX!=='undefined'&&SFX.ready&&SFX.ctx){this.pre=1;try{SFX.P.clip('tout',TOUT_MP3,1e6,1e6);SFX.P.taho(1e6,1e6)}catch(e){}}
  const p=player.position,onFoot=!car.driving&&!(typeof MODE!=='undefined'&&MODE&&MODE.name),px=car.driving?car.x:p.x,pz=car.driving?car.z:p.z;
  const busy=this.list.some(v=>v.st==='pitch');
  for(const v of this.list){if(v.cool>0)v.cool-=dt;
   const dpx=px-v.x,dpz=pz-v.z,dp=Math.hypot(dpx,dpz);
   if(v.st==='walk'&&onFoot&&!busy&&v.cool<=0&&dp<9&&!CRIME.state&&!(CRIME.heat>0)){v.st='pitch';v.t=12;v.said=.4}
   if(v.st==='pitch'){v.t-=dt;if(v.t<=0||dp>16||!onFoot||CRIME.state){v.st='walk';v.cool=45}
    else{v.yaw=Math.atan2(dpx,dpz);if(dp>1.7){const m=Math.min(dp-1.7,1.5*dt);v.x+=dpx/dp*m;v.z+=dpz/dp*m;v.ph+=dt*7.5}
     if((v.said-=dt)<=0){v.said=4.5+Math.random()*1.5;let ok=false;try{ok=SFX.P.clip('tout',TOUT_MP3,v.x,v.z,v.rate,1.3)}catch(e){}
      if(!this.told||performance.now()-this.told>25000){this.told=performance.now();toast('Tour seller: "Island hopping?"',2.6)}}}}
   else{if((v.call-=dt)<=0){v.call=12+Math.random()*13;if(dp<60)try{SFX.P.clip('tout',TOUT_MP3,v.x,v.z,v.rate,1.4)}catch(e){}}
    v.s+=v.dir*v.sp*dt;if(v.s<2||v.s>NPPL.plen-2){v.dir=-v.dir;v.s=Math.max(2,Math.min(NPPL.plen-2,v.s))}v.ph+=dt*v.sp*5.2;
    const [x,z,tx,tz]=NPPL.at(v.s),l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x+nx*6,z+nz*6)<islandElev(x-nx*6,z-nz*6)){nx=-nx;nz=-nz}
    let ox=x+nx*v.off,oz=z+nz*v.off;if(pushOutB(ox,oz,.4)){ox=x+nx*3;oz=z+nz*3}if(!v.x){v.x=ox;v.z=oz}const k=Math.min(1,dt*1.2);v.x+=(ox-v.x)*k;v.z+=(oz-v.z)*k;
    v.yaw=Math.atan2(tx/l*v.dir,tz/l*v.dir)}
   const vis=dp<140;v.R.mesh.visible=vis;v.cg.visible=vis;v.fone.visible=vis;if(!vis)continue;
   const M=v.M;M.g.position.set(v.x,Math.max(heightAt(v.x,v.z),.05),v.z);M.g.rotation.y=v.yaw;const pitch=v.st==='pitch',mv=!pitch||dp>1.75;
   v.arm+=((pitch?1:0)-v.arm)*Math.min(1,dt*5);const w=mv?Math.sin(v.ph):0;
   M.legs[0].rotation.x=w*.4;M.legs[1].rotation.x=-w*.4;M.body.rotation.set(0,0,0);M.body.position.y=0;
   M.arms[1].rotation.set(-.25-1.05*v.arm-(1-v.arm)*w*.3,0,-.12*v.arm);M.arms[0].rotation.set(-.2-.75*v.arm+(1-v.arm)*w*.3,0,.15*v.arm);
   if(pitch&&!mv)M.arms[1].rotation.x+=Math.sin(performance.now()/260)*.06;
   v.R.pose();M.g.updateMatrixWorld(true);
   /* card in the right hand, face out; phone in the left */
   const hR=new THREE.Vector3(0,-.62,.02).applyMatrix4(M.arms[1].matrixWorld),hL=new THREE.Vector3(0,-.6,.02).applyMatrix4(M.arms[0].matrixWorld);
   v.cg.position.copy(hR);v.cg.rotation.set(-.35*v.arm,v.yaw,0,'YXZ');v.cg.position.y+=.06;
   v.fone.position.copy(hL);v.fone.rotation.set(-1.1*v.arm,v.yaw,0,'YXZ')}}};
//@@ 2280 LADY1_MP3, LADY2_MP3, WS3_MP3, WS4_MP3, LADY
var LADY1_MP3='@@b64:sounds/tour-coordinator-1.mp3@@',LADY2_MP3='@@b64:sounds/tour-coordinator-2.mp3@@',WS3_MP3='@@b64:sounds/watersports-3.mp3@@',WS4_MP3='@@b64:sounds/watersports-4.mp3@@';
/* LADY: tour coordinators on the White Beach path, from Kareem's photo and recordings: women in a grey staff tee over dark
   striped long sleeves, a black cap, olive jeans, black clogs and a crossbody bag (an original look, not the real person's face),
   who come up to you by day and pitch water activities with the recorded call ("Good morning sir, water activities? We have
   helmet diving..." / "We also have parasailing, it's like flying in the air..."). Tap TOURS to hear the next offer, double-tap to book. */
var LADY={built:false,err:0,list:[],sel:0,lastT:-9,
 O:[['Helmet diving',1800,0,1],['Parasailing, like flying in the air',2500,0,2],['Scuba try dive',3500,0,2],['Island hopping with snorkelling',1500,10,1],['Banana boat ride',600,0,0],['Glass-bottom boat tour',1200,0,1]],
 build(){if(this.built)return true;if(typeof NPPL==='undefined'||!NPPL.path||typeof personModel!=='function')return false;const L=NPPL.plen;
  for(const f of [.12,.31,.52,.74,.9]){const [x,z]=NPPL.at(L*f);const P=personModel({skin:['#9c6440','#a86b45','#8e5a38'][this.list.length%3],top:'#b9b9b5',topKind:'shirt',bottom:'#5b5a3c',bottomKind:'pants',hair:'#15110f',hat:'cap',hatC:'#17171b'});
   for(const a of P.arms){const sl=new THREE.Mesh(B(.115,.36,.125),toon({color:'#26262c'}));sl.position.set(0,-.36,0);a.add(sl);for(let i=0;i<3;i++){const st=new THREE.Mesh(B(.12,.025,.13),toon({color:'#d8d8d8'}));st.position.set(0,-.24-i*.1,0);a.add(st)}}
   const strap=new THREE.Mesh(B(.05,.62,.25),toon({color:'#3a2a22'}));strap.position.set(0,1.22,0);strap.rotation.z=.75;P.body.add(strap);const bag=new THREE.Mesh(B(.2,.18,.08),toon({color:'#5a4232'}));bag.position.set(.2,.98,.06);P.body.add(bag);
   P.g.position.set(x,Math.max(0,heightAt(x,z)),z);scene.add(P.g);this.list.push({P,hx:x,hz:z,x,z,call:0,clip:0,rate:[1,.96,1.04,.98,1.02][this.list.length%5]})}
  HINTS.unshift(()=>{const T=this.near(2.2);if(!T)return '';const o=this.O[this.sel];return '"Water activities, sir?" '+o[0]+' ₱'+o[1].toLocaleString()+(o[3]?', Status +'+o[3]:'')+'. '+(APP||usedTouch?'Tap':'Press E:')+' TOURS for the next offer, double-tap to book'});
  USES.unshift(()=>this.use());if(typeof MOB!=='undefined'&&MOB.acts)MOB.acts.unshift(()=>this.near(3)?'TOURS':'');return this.built=true},
 can(){return !car.driving&&!MODE&&!CRIME.state&&where==='island'&&!(CRIME.heat>0)&&!(typeof NIGHT!=='undefined'&&NIGHT.on)},
 near(r){if(!this.can())return null;const p=player.position;return this.list.find(T=>Math.hypot(p.x-T.x,p.z-T.z)<r)||null},
 use(){if(!this.near(3))return false;const now=performance.now()/1000,quick=now-this.lastT<.5;this.lastT=now;
  if(!quick){this.sel=(this.sel+1)%this.O.length;const o=this.O[this.sel];toast('"We also have '+o[0].toLowerCase()+'!" ₱'+o[1].toLocaleString()+(o[3]?', Status +'+o[3]:'')+'. Double-tap TOURS to book',2.6);return true}
  this.lastT=-9;const [n,pr,hp,st]=this.O[this.sel];if(CRIME.cash<pr){toast(n+': ₱'+pr.toLocaleString()+'. You can\'t afford it',2);return true}
  addCash(-pr);if(hp)FIGHT.hp=Math.min(100,FIGHT.hp+hp);if(st){try{STATUS.add(st)}catch(e){}}toast('Booked: '+n+'. "Thank you sir, enjoy!" ₱'+pr.toLocaleString()+(st?', Status +'+st:''),3.2);return true},
 step(dt){if(!this.built){if((this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('lady',e);if(++this.err>5)this.built=true}}return}
  const p=player.position,day=!(typeof NIGHT!=='undefined'&&NIGHT.on),ok=this.can();
  if(!this.pre&&typeof SFX!=='undefined'&&SFX.ready&&SFX.ctx){this.pre=1;try{SFX.P.clip('lady1',LADY1_MP3,1e6,1e6);SFX.P.clip('lady2',LADY2_MP3,1e6,1e6)}catch(e){}}
  for(const T of this.list){T.P.g.visible=day;if(!day)continue;const d=Math.hypot(p.x-T.x,p.z-T.z);if(d>60)continue;
   let tx=T.hx,tz=T.hz;if(ok&&d<14){const k=Math.max(0,d-2.2)/d;tx=T.x+(p.x-T.x)*k;tz=T.z+(p.z-T.z)*k;if(Math.hypot(tx-T.hx,tz-T.hz)>10){tx=T.x;tz=T.z}}
   const mx=tx-T.x,mz=tz-T.z,m=Math.hypot(mx,mz);if(m>.05){const s=Math.min(m,dt*1.3);T.x+=mx/m*s;T.z+=mz/m*s;T.P.g.rotation.y=Math.atan2(mx,mz)}else if(d<14)T.P.g.rotation.y=Math.atan2(p.x-T.x,p.z-T.z);
   T.P.g.position.set(T.x,Math.max(0,heightAt(T.x,T.z)),T.z);
   if(ok&&d<12&&(T.call-=dt)<=0){T.call=9+Math.random()*5;T.clip=(typeof TOD!=='undefined'&&TOD.ph===0)?T.clip^1:1;   /* "Good morning sir..." only in the morning; later she leads with the parasailing line */try{SFX.P.clip(T.clip?'lady2':'lady1',T.clip?LADY2_MP3:LADY1_MP3,T.x,T.z,T.rate,1.5)}catch(e){}}
   if(d>16)T.call=Math.min(T.call,.5)}}};
//@@ 2440 HAWK
/* HAWK: walking sellers on White Beach by day, from photos. Two sunglasses men (olive cap, tan tee, black arm sleeves, sling bag,
   a yellow wire rack of shades in bags held out at the side) and two hat men (a tower of hats stacked on the head: wide straw
   brims, an orange one, a cowboy on top; black face gaiter and shades, grey long sleeves, waist bag, a pink bucket hat held out,
   a cream sun hat under the arm). Come close and they offer: double-tap E to buy. A new hat or shades is a disguise: it clears Heat. */
var HAWK={list:[],built:false,tries:0,cool:0,
 model(kind){const T=THREE,hat=kind==='hat';
  const M=personModel(hat?{skin:'#8a5a3a',top:'#8a8a92',topKind:'long',bottom:'#2a2a30',bottomKind:'shorts',hair:'#111',hat:null,shades:true}:{skin:'#9a6440',top:'#c88a52',topKind:'tee',bottom:'#e4c4b8',bottomKind:'pants',hair:'#111',hat:'cap',hatC:'#6a6a32',shades:true}),b=M.body;
  const add=(geo,c,x,y,z)=>{const m=new T.Mesh(geo,toon({color:c}));m.position.set(x,y,z);b.add(m);return m};
  if(hat){add(B(.24,.16,.24),'#16161a',0,1.56,0);add(B(.26,.1,.09),'#2a4a8a',0,.98,.12);
   const H=[['#efe6cc',.36],['#2a3a5a',.34],['#d8c8a0',.33],['#5a3a7a',.3],['#e8582a',.27],['#c8a888',.2]];H.forEach(([c,r],i)=>add(CY(r,r,.05,12),c,0,1.86+i*.07,0));add(CY(.13,.15,.16,10),'#c8a888',0,2.36,0);
   add(CY(.16,.2,.16,10),'#ef9aac',-.42,1.2,.25);add(CY(.3,.3,.04,14),'#f2ecd8',.26,.95,.18).rotation.z=1.2}
  else{const st=add(B(.05,.62,.02),'#1b1622',0,1.2,.125);st.rotation.z=-.62;add(B(.24,.2,.1),'#2a2826',-.18,.95,.12);for(const s of [-1,1])add(B(.08,.36,.08),'#1a1a1e',s*.28,1.12,0);
   const rk=new T.Group();rk.position.set(.42,.9,.12);b.add(rk);const w=toon({color:'#e8d020'});for(const [x,y] of [[-.15,0],[.15,0]]){const p=new T.Mesh(B(.02,.62,.02),w);p.position.set(x,y,0);rk.add(p)}
   for(let r=0;r<7;r++)for(let c=0;c<2;c++){const g=new T.Mesh(B(.13,.05,.02),toon({color:r===1&&c===0?'#5ab0f0':r===4&&c===1?'#e8d020':'#141418'}));g.position.set(-.07+c*.14,.26-r*.08,.03);rk.add(g)}}
  const R=rigModel(M.g);R.mesh.castShadow=true;scene.add(R.mesh);if(!hat)M.arms[1].rotation.set(-.5,0,-.35);else M.arms[0].rotation.set(-1.2,0,.3);return {M,R,kind}},
 build(){if(this.built)return true;if(++this.tries>40||typeof NPPL==='undefined'||!NPPL.path)return false;
  ['shades','hat','shades','hat'].forEach((k,i)=>{const v=Object.assign(this.model(k),{s:NPPL.plen*(.1+.22*i)+Math.random()*30,dir:i%2?1:-1,sp:.6+Math.random()*.2,off:5+Math.random()*5,ph:Math.random()*6,x:0,z:0,yaw:0,stop:0});v.R.mesh.visible=false;this.list.push(v)});
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use());return this.built=true},
 ITEMS:{shades:['Polarised sunglasses, "same same original, sir!"',200],hat:['A straw sun hat, "for you, special price"',250]},
 near(){if(car.driving)return null;const p=player.position;let b=null,bd=3;for(const v of this.list)if(v.R.mesh.visible){const d=Math.hypot(v.x-p.x,v.z-p.z);if(d<bd){bd=d;b=v}}return b},
 hint(){const v=this.near();if(!v)return '';const it=this.ITEMS[v.kind];return (v.kind==='hat'?'\u0001vend\u0001Hat seller':'\u0001vend2\u0001Sunglasses seller')+': '+it[0]+' ₱'+it[1]+', Status +1'+(CRIME.heat>0?', and a new look loses your Heat':'')+'. '+(APP||usedTouch?'Tap':'Press E:')+' BUY twice to buy'},
 use(){const v=this.near();if(!v)return false;const now=performance.now()/1000;if(!this.tap||now-this.tap>.5){this.tap=now;toast('Double-tap to buy',1.2);return true}this.tap=0;
  const it=this.ITEMS[v.kind];if(CRIME.cash<it[1]){toast('"Aww, next time, sir!"',2);return true}addCash(-it[1]);try{STATUS.add(1)}catch(e){}const had=CRIME.heat>0;if(had){const was=CRIME.heat;CRIME.heat=0;CRIME.pts=0;CRIME.last=null;CRIME.emit('heat',0,was)}
  toast((v.kind==='hat'?'New hat on, head down':'New shades on')+(had?': a new look and nobody knows you. Heat gone. ':'. ')+'₱'+it[1]+', Status +1',3.2);v.stop=3;return true},
 step(dt){const day=where==='island'&&!(typeof NIGHT!=='undefined'&&NIGHT.on);if(!day){for(const v of this.list)v.R.mesh.visible=false;return}
  if(!this.built&&!this.build())return;const p=player.position,px=car.driving?car.x:p.x,pz=car.driving?car.z:p.z;this.cool-=dt;
  for(const v of this.list){const dp=Math.hypot(v.x-px,v.z-pz);if(dp<5&&!car.driving)v.stop=Math.max(v.stop,.5);
   if(v.stop>0)v.stop-=dt;else{v.s+=v.dir*v.sp*dt;if(v.s<2||v.s>NPPL.plen-2){v.dir=-v.dir;v.s=Math.max(2,Math.min(NPPL.plen-2,v.s))}v.ph+=dt*v.sp*5.2}
   const [x,z,tx,tz]=NPPL.at(v.s),l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(x+nx*6,z+nz*6)<islandElev(x-nx*6,z-nz*6)){nx=-nx;nz=-nz}
   let ox=x+nx*v.off,oz=z+nz*v.off;if(pushOutB(ox,oz,.4)){ox=x;oz=z}if(!v.x){v.x=ox;v.z=oz}v.x+=(ox-v.x)*Math.min(1,dt*3);v.z+=(oz-v.z)*Math.min(1,dt*3);
   v.yaw=dp<5?Math.atan2(px-v.x,pz-v.z):Math.atan2(tx/l*v.dir,tz/l*v.dir);const vis=dp<150;v.R.mesh.visible=vis;
   if(dp<8&&this.cool<=0&&!car.driving){this.cool=25;toast(v.kind==='hat'?'"Hat, ma\'am? Hat, sir? Very cheap!"':'"Sunglasses, sir? Polarised!"',2.2)}
   if(vis){const M=v.M;M.g.position.set(v.x,Math.max(heightAt(v.x,v.z),.05),v.z);M.g.rotation.y=v.yaw;const w=v.stop>0?0:Math.sin(v.ph);M.legs[0].rotation.x=w*.4;M.legs[1].rotation.x=-w*.4;M.body.position.y=v.stop>0?0:Math.abs(Math.cos(v.ph))*.03;v.R.pose()}}}};
