// Beach frisbee and the beach tennis court.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 2370 notes on VOLLEY
/* VOLLEY: the beach tennis court in front of White House, Station 1, from a photo: two grey poles with red guy ropes,
   a sagging tan net with a dark top band and end flaps, black boundary tape on the sand, a green mesh fence on one side.
   By day two players rally with paddles over the net. */
//@@ 2400 FRIS
/* FRIS: beach frisbee at the water's edge (Kareem's photo: one man on the wet sand, his friend wading knee deep, an orange
   disc between them; outfits only, no real faces). A few pairs along White Beach throw back and forth on their own. Walk
   up and press FRISBEE to join: the one on the sand throws to you. Get under the disc and press CATCH as it comes in (miss
   and it drops: PICK UP), then face your partner and THROW. Throw wide and they run for it. Count your catches in a row. */
var FRIS={built:false,tries:0,pairs:[],play:null,best:0,
 LOOK:[[{skin:'#c99068',bottom:'#1a1f2e'},{skin:'#d8a47a',bottom:'#16181c'}],[{skin:'#8a5a3a',bottom:'#2c5aa0'},{skin:'#6e4630',bottom:'#e0e0d8'}],
  [{skin:'#e8c09a',bottom:'#c83a3a',top:'#c83a3a',topKind:'bikini'},{skin:'#d9a57c',bottom:'#2a6a4a'}],[{skin:'#a8704a',bottom:'#f0a030'},{skin:'#7a4c30',bottom:'#1c1c22'}]],
 DISC:['#ff6a28','#ffd23a','#38c8ff','#ff4fa0'],
 site(x,z){const e=islandElev(x,z);if(e<.25||e>1.1||pushOutB(x,z,1.5))return null;if(ISL.onSand&&!ISL.onSand(x,z))return null;
  for(let a=0;a<6.28;a+=.26){const dx=Math.sin(a),dz=Math.cos(a),bx=x+dx*13,bz=z+dz*13,be=islandElev(bx,bz);
   if(be<-.15&&be>-.6&&islandElev(x+dx*20,z+dz*20)<-.2&&islandElev(x-dx*5,z-dz*5)>e-.05)return{x,z,bx,bz}}return null},
 build(){if(this.built||this.tries>5||!ISL.ready)return;if((this.w=(this.w||0)+1)%45)return;this.tries++;
  const C=[[-1492,96],[-1580,-40],[-1450,260],[-1660,-200],[-1530,180],[-1620,-120]],got=[];
  for(const c of C){if(got.length>=4)break;let s=null;for(let r=0;r<90&&!s;r+=4)for(let a=0;a<6.28&&!s;a+=.5)s=this.site(c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r);
   if(s&&got.every(g=>Math.hypot(g.x-s.x,g.z-s.z)>70))got.push(s)}
  if(!got.length)return;this.built=true;
  got.forEach((s,k)=>{const L=this.LOOK[k%4],mk=(o,x,z)=>{const P=personModel(Object.assign({top:'#ddd',topKind:'none',trim:'#fff',bottomKind:'shorts',hair:'#1a1410',hat:null,bare:true},o));
    P.g.position.set(x,Math.max(-.55,heightAt(x,z)),z);scene.add(P.g);return{P,x,z,hx:x,hz:z}};
   const A=mk(L[0],s.x,s.z),B=mk(L[1],s.bx,s.bz);
   const d=new THREE.Mesh(CY(.14,.14,.035,16),toon({color:this.DISC[k%4]}));scene.add(d);
   this.pairs.push({A,B,M:[A,B],d,hold:0,wait:1+Math.random()*2,fl:null,fetch:null})});
  HINTS.unshift(()=>this.hint());USES.unshift(()=>this.use())},
 hand(m){return{x:m.x,y:(m.P?m.P.g.position.y:player.position.y)+1.25,z:m.z}},
 face(m,x,z){if(m.P)m.P.g.rotation.y=Math.atan2(x-m.x,z-m.z)},
 // throw the disc from m toward (tx,tz): flight time from the distance, a lift in the middle and a gentle curve
 toss(p,m,tx,tz,to){const h=this.hand(m),D=Math.hypot(tx-h.x,tz-h.z);p.fl={x0:h.x,y0:h.y,z0:h.z,tx,tz,T:.45+D/12,u:0,c:(Math.random()-.5)*2.4,to};p.hold=-1;
  if(m.P){this.face(m,tx,tz);m.arm=.35}},
 where(f){const u=f.u/f.T,dx=f.tx-f.x0,dz=f.tz-f.z0,L=Math.hypot(dx,dz)||1,px=-dz/L,pz=dx/L,b=Math.sin(Math.PI*u);
  return{x:f.x0+dx*u+px*b*f.c,z:f.z0+dz*u+pz*b*f.c,y:f.y0+(1.05-f.y0)*u+b*(1+.04*L),u}},
 mover(m,tx,tz,sp,dt){const dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz);if(d<.15)return true;const k=Math.min(1,sp*dt/d);m.x+=dx*k;m.z+=dz*k;
  if(m.P){m.P.g.position.set(m.x,Math.max(-.55,heightAt(m.x,m.z)),m.z);this.face(m,tx,tz);m.walk=(m.walk||0)+dt*sp*2.2}return false},
 // the buttons for the phone scheme; true when the game is on (then nothing else is offered)
 opts(add){if(!this.built)return false;const p=this.play,me=player.position;
  if(!p)return false;   // joining is offered by the phone buttons' own list
  const s=this.state();if(s==='catch')add('g','🥏','CATCH',()=>this.act());else if(s==='hold')add('g','🥏','THROW',()=>this.act());else if(s==='pick')add('g','✋','PICK UP',()=>this.act());
  add('y','⇱','STOP',()=>this.leave('You wave and leave the game'));return true},
 near(r){const me=player.position;for(const p of this.pairs)if(Math.hypot(p.A.x-me.x,p.A.z-me.z)<r||Math.hypot(p.B.x-me.x,p.B.z-me.z)<r)return p;return null},
 state(){const p=this.play;if(!p)return '';if(p.hold===2)return 'hold';const f=p.fl;
  if(f&&f.to===2){const w=this.where(f),me=player.position;if(w.u>.55&&Math.hypot(w.x-me.x,w.z-me.z)<2.4)return 'catch'}
  if(p.hold===-2&&Math.hypot(p.d.position.x-player.position.x,p.d.position.z-player.position.z)<1.8)return 'pick';return ''},
 use(){const s=this.state();if(s){this.act();return true}if(!this.play&&!car.driving&&!MODE){const q=this.near(4);if(q){this.join(q);return true}}return false},
 join(p){if(car.driving||MODE)return;this.play=p;p.streak=0;p.fetch=null;if(p.hold===1||p.hold===-2&&p.fetchBy===p.B){/* B hands it over */}
  p.B.idle=true;toast('You join the game. Watch the disc and press CATCH when it reaches you',3)},
 leave(msg){const p=this.play;if(!p)return;this.play=null;p.B.idle=false;if(p.hold===2||p.fl&&p.fl.to===2){p.fl=null;p.hold=0;p.wait=1.5}if(msg)toast(msg+(p.streak?' · '+p.streak+' in a row':''),2)},
 act(){const p=this.play;if(!p)return;const s=this.state(),me=player.position;
  if(s==='catch'){p.fl=null;p.hold=2;p.streak=(p.streak||0)+1;if(p.streak>this.best)this.best=p.streak;pAnim.atk=.3;toast(p.streak>1?'Caught! '+p.streak+' in a row':'Caught!',1.1);if(p.streak%5===0)try{FIGHT.hp=Math.min(100,FIGHT.hp+5)}catch(_){}return}
  if(s==='pick'){p.hold=2;return}
  if(s==='hold'){const hx=Math.sin(pAnim.head),hz=Math.cos(pAnim.head),D=Math.max(8,Math.min(24,Math.hypot(p.A.x-me.x,p.A.z-me.z)));
   pAnim.atk=.3;this.toss(p,{x:me.x,z:me.z},me.x+hx*D,me.z+hz*D,0);p.fl.y0=me.y+1.25;
   const f=p.fl,run=Math.hypot(f.tx-p.A.x,f.tz-p.A.z);p.A.chase=run<f.T*5.2+1.2?'catch':'fetch'}},
 hint(){if(!this.built||car.driving||MODE)return '';const s=this.state();
  if(this.play)return s==='catch'?'CATCH it now!':s==='hold'?'Face your partner and THROW':s==='pick'?'PICK UP the disc':'Frisbee: watch the disc'+(this.play.streak?' · '+this.play.streak+' in a row':'');
  return this.near(4)?'Beach frisbee: '+(APP?'press FRISBEE':'press E')+' to join in':''},
 step(dt){if(!this.built){this.build();return}const me=player.position;
  if(this.play&&(car.driving||MODE||Math.hypot(this.play.A.x-me.x,this.play.A.z-me.z)>30))this.leave('You wander off from the frisbee');
  for(const p of this.pairs){const pl=this.play===p;
   if(Math.hypot(p.A.x-me.x,p.A.z-me.z)>260){continue}
   for(const m of p.M){if(m.arm>0){m.arm-=dt;m.P.arms[1].rotation.x=-1.6*Math.max(0,m.arm/.35)}else if(!m.up)m.P.arms[1].rotation.x*=.85;
    if(m.up>0){m.up-=dt;m.P.arms[1].rotation.x=-2.6;m.P.arms[0].rotation.x=-2.2}else m.P.arms[0].rotation.x*=.85;
    const sw=Math.sin(m.walk||0)*.5*(m.moving?1:0);m.P.legs[0].rotation.x=sw;m.P.legs[1].rotation.x=-sw;m.moving=false}
   // the disc
   if(p.fl){const f=p.fl;f.u+=dt;const w=this.where(f);p.d.position.set(w.x,w.y,w.z);p.d.rotation.set(.18*Math.sin(f.u*3),f.u*18,.12);
    if(f.to===0||f.to===1){const m=f.to===0?p.A:p.B;
     if(pl&&f.to===0&&p.A.chase){m.moving=!this.mover(m,f.tx,f.tz,5.2,dt)}else m.moving=!this.mover(m,f.tx,f.tz,2.2,dt);this.face(m,w.x,w.z);
     if(f.u>=f.T-.25&&Math.hypot(m.x-f.tx,m.z-f.tz)<1.2&&!(pl&&p.A.chase==='fetch')){m.up=.4;p.fl=null;p.hold=f.to;p.wait=.9+Math.random()*1.4;if(pl)toast('Nice throw',.8)}
     else if(f.u>=f.T){p.fl=null;p.hold=-2;p.fetchBy=m;if(pl&&p.streak){toast('Dropped! '+p.streak+' in a row',1.2);p.streak=0}}}
    else if(f.u>=f.T){p.fl=null;p.hold=-2;p.fetchBy=null;if(pl){toast('Missed! '+(p.streak?p.streak+' in a row · ':'')+'PICK UP the disc',1.6);p.streak=0}}}
   else if(p.hold>=0&&p.hold<2){const m=p.M[p.hold],h=this.hand(m);p.d.position.set(h.x+.25,h.y,h.z);p.d.rotation.set(0,0,0);
    // walk back toward the home spot between throws
    m.moving=!this.mover(m,m.hx,m.hz,1.4,dt)&&false;const o=p.M[1-p.hold];
    if((p.wait-=dt)<=0&&Math.hypot(m.x-m.hx,m.z-m.hz)<4){if(pl&&p.hold===0){const lead=.9;this.toss(p,m,me.x+(Math.random()-.5)*4,me.z+(Math.random()-.5)*4,2)}
     else if(pl&&p.hold===1){this.toss(p,m,p.A.x,p.A.z,0);p.A.chase=null}
     else this.toss(p,m,o.x+(Math.random()-.5)*2.5,o.z+(Math.random()-.5)*2.5,1-p.hold)}
    else this.face(m,pl&&p.hold===0?me.x:o.x,pl&&p.hold===0?me.z:o.z)}
   else if(p.hold===2){const h={x:me.x+Math.sin(pAnim.head)*.3,z:me.z+Math.cos(pAnim.head)*.3};p.d.position.set(h.x,me.y+1.1,h.z);this.face(p.A,me.x,me.z)}
   else if(p.hold===-2){p.d.position.y=Math.max(heightAt(p.d.position.x,p.d.position.z),-.05)+.03;p.d.rotation.set(0,0,0);
    if(p.fetchBy){const m=p.fetchBy;m.moving=true;if(this.mover(m,p.d.position.x,p.d.position.z,3.4,dt)){p.hold=p.M.indexOf(m);p.wait=1.2;p.fetchBy=null}}
    else if(!pl){p.fetchBy=Math.hypot(p.A.x-p.d.position.x,p.A.z-p.d.position.z)<Math.hypot(p.B.x-p.d.position.x,p.B.z-p.d.position.z)?p.A:p.B}}
   // the one left out of a game with you stands and watches; home spots pull them back
   for(const m of p.M)if(!(p.fl&&((p.fl.to===0&&m===p.A)||(p.fl.to===1&&m===p.B)))&&p.fetchBy!==m&&Math.hypot(m.x-m.hx,m.z-m.hz)>.5&&!(p.hold>=0&&p.M[p.hold]===m)){m.moving=!this.mover(m,m.hx,m.hz,2,dt)}
   if(pl&&p.B.idle)this.face(p.B,me.x,me.z)}}};
//@@ 2430 VOLLEY
var VOLLEY={built:false,tries:0,P:[-1323,184],t:0,
 build(){if(this.built||this.tries>8)return;if((this.wait=(this.wait||0)+1)%90)return;this.tries++;const T=THREE,E=islandElev;
  let best=null,bd=1e9;for(let gx=-150;gx<=150;gx+=4)for(let gz=-150;gz<=150;gz+=4){const cx=this.P[0]+gx,cz=this.P[1]+gz,d=Math.hypot(gx,gz);if(d>=bd)continue;
   const ex=E(cx+3,cz)-E(cx-3,cz),ez=E(cx,cz+3)-E(cx,cz-3),gl=Math.hypot(ex,ez);if(gl<.01)continue;const tx=-ez/gl,tz=ex/gl,nx=ex/gl,nz=ez/gl;let ok=true;
   for(const [u,v] of [[-9,-5],[9,-5],[-9,5],[9,5],[0,0]]){const px=cx+tx*u+nx*v,pz=cz+tz*u+nz*v,e=E(px,pz);if(e<.3||e>1||pushOutB(px,pz,.5)){ok=false;break}}
   if(ok){bd=d;best={cx,cz,yaw:Math.atan2(tx,tz)}}}
  if(!best)return;this.built=true;const g=new T.Group();g.position.set(best.cx,0,best.cz);g.rotation.y=best.yaw;scene.add(g);this.g=g;this.x=best.cx;this.z=best.cz;
  const y0=heightAt(best.cx,best.cz);this.y0=y0;const M=(geo,c,x,y,z)=>{const m=new T.Mesh(geo,toon({color:c}));m.position.set(x,y0+y,z);g.add(m);return m};
  for(const [w,d,x,z] of [[8,.08,0,-8],[8,.08,0,8],[.08,16,-4,0],[.08,16,4,0]])M(B(w,.02,d),'#141414',x,.02,z);
  for(const sd of [-1,1]){M(CY(.05,.05,1.9,8),'#9aa0a6',sd*4.6,.95,0);const r=M(B(.015,2.4,.015),'#c0392b',sd*5.3,.9,0);r.rotation.z=sd*.8}
  M(B(8.6,.1,.03),'#3a3a38',0,1.75,0);M(B(8.6,.03,.02),'#3a3a38',0,.95,0);
  const n=new T.Mesh(new T.PlaneGeometry(8.6,.8),new T.MeshBasicMaterial({color:'#b8ad94',transparent:true,opacity:.45,side:T.DoubleSide}));n.position.set(0,y0+1.33,0);g.add(n);
  for(let i=-21;i<=21;i++)M(B(.012,.8,.012),'#8a8270',i*.2,1.33,0);for(let j=0;j<4;j++)M(B(8.6,.012,.012),'#8a8270',0,1.0+j*.2,0);
  for(const sd of [-1,1])M(B(.5,.85,.04),'#8a7a5a',sd*4.05,1.33,0);
  const fn=new T.Mesh(new T.PlaneGeometry(16,1.1),new T.MeshBasicMaterial({color:'#2f8a4a',transparent:true,opacity:.55,side:T.DoubleSide}));fn.position.set(-5.2,y0+.55,0);fn.rotation.y=Math.PI/2;g.add(fn);
  for(let i=-8;i<=8;i+=2)M(CY(.03,.03,1.2,6),'#d8c8a0',-5.2,.6,i);
  /* two players and a ball (original looks) */
  this.pl=[['#e8c09a','#f4f4f4','#2a5aa0'],['#b07850','#e8582a','#222']].map(([sk,tp,bt],i)=>{const Mo=personModel({skin:sk,top:tp,topKind:'tee',bottom:bt,bottomKind:'shorts',hair:i?'#111':'#6a4a2a',hat:i?'cap':null,hatC:'#f4f4f4',shades:!!i,bare:true});
   const pad=new T.Mesh(B(.26,.34,.04),toon({color:i?'#2a6ad0':'#e8d020'}));pad.position.set(0,-.62,.08);Mo.arms[1].add(pad);const R=rigModel(Mo.g);g.add(R.mesh);return {M:Mo,R,i}});
  this.ball=M(new T.SphereGeometry(.07,10,8),'#f0e020',0,1,0);
  /* necklace and henna stall beside the court, from photos: a bamboo frame lashed with green cord under a blue canopy,
     rails of pendants on silver hooks, a dark wooden counter faced with a wire grid of pink packets, a HENNA TATTOO board,
     a green plastic chair. The seller: black visor, grey long sleeves, navy shorts, white socks and black slides. */
  const st=new T.Group();st.position.set(-8.5,y0,3);st.rotation.y=Math.PI/2;g.add(st);this.stall=st;
  const S=(geo,c,x,y,z)=>{const m=new T.Mesh(geo,toon({color:c}));m.position.set(x,y,z);st.add(m);return m};
  for(const [x,z] of [[-1.3,-.7],[1.3,-.7],[-1.3,.8],[1.3,.8]])S(CY(.06,.06,2.5,8),'#d8b878',x,1.25,z);
  for(const z of [-.7,.8])S(B(2.9,.1,.1),'#d8b878',0,2.45,z);for(const x of [-1.3,1.3])S(B(.1,.1,1.7),'#d8b878',x,2.45,.05);
  S(B(3.2,.06,2.1),'#2a3a9a',0,2.62,.05);for(const z of [-1,1.1])S(B(3.2,.3,.03),'#2a3a9a',0,2.47,z);
  S(B(1.5,.95,.7),'#4a2e1c',-.4,.48,-.9);const pk=S(B(1.5,.9,.02),'#e4b8c0',-.4,.48,-1.26);
  for(let r=0;r<5;r++)for(let c=0;c<9;c++)S(B(.13,.13,.01),c%3?'#6a4a3a':'#e8c060',-1.05+c*.16,.12+r*.17,-1.28);
  /* the counter top, from a close-up: a grey mesh mat with two rows of hand-painted stone pendants on black and tan cords,
     glossy pebbles painted with dragons, scorpions, turtles, hibiscus and tribal swirls in yellow, green, blue, red and cream */
  S(B(1.5,.01,.7),'#8a8a8a',-.4,.965,-.9);
  {const PC=['#e8c040','#6ac08a','#3a7ac8','#d84a3a','#f0e6c8','#c8a050','#e88a3a','#7ac0b8'],cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');x.strokeStyle='#111';x.lineWidth=3;x.beginPath();x.moveTo(6,24);x.bezierCurveTo(10,4,22,28,26,8);x.stroke();const dm=new T.CanvasTexture(cv);
   for(let r=0;r<2;r++)for(let i=0;i<11;i++){const z=-1.18+r*.3;S(B(.012,.006,.2),i%4==1?'#a07a4a':'#151515',-1.08+i*.125,.975,z+.12);
    const p=new T.Mesh(new T.SphereGeometry(.045,8,6),new T.MeshLambertMaterial({color:PC[(i*3+r*5)%PC.length]}));p.scale.set(1,.45,1.35);p.position.set(-1.08+i*.125,.98,z);st.add(p);
    const d=new T.Mesh(new T.PlaneGeometry(.06,.07),new T.MeshBasicMaterial({map:dm,transparent:true}));d.rotation.x=-Math.PI/2;d.position.set(-1.08+i*.125,1.003,z);st.add(d)}}
  for(const y of [1.9,1.35,.85]){S(B(1.3,.07,.07),'#2a2420',.65,y,-.72);for(let i=0;i<9;i++){const c=['#1a1a1a','#a07a4a','#1a1a1a'][i%3];S(B(.015,.5,.015),c,.15+i*.12,y-.27,-.74);S(B(.05,.07,.02),['#7ac0a0','#e8d8b0','#d8a040','#e8e8d8'][i%4],.15+i*.12,y-.55,-.74)}}
  const hb=S(B(.75,1.05,.04),'#f4f4f4',-1.9,.55,-1.4);hb.rotation.x=-.2;try{const cv=document.createElement('canvas');cv.width=128;cv.height=176;const x=cv.getContext('2d');x.fillStyle='#2a2a2a';x.fillRect(0,0,128,176);x.fillStyle='#fff';x.font='bold 22px sans-serif';x.textAlign='center';x.fillText('HENNA',64,28);x.fillText('TATTOO',64,52);for(let i=0;i<12;i++){x.fillStyle=['#c8b8a8','#8a6a5a','#e8d8c8'][i%3];x.fillRect(8+(i%3)*38,62+Math.floor(i/3)*27,34,23)}hb.material=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)})}catch(e){}
  S(B(.45,.05,.45),'#2a7a3a',1.7,.45,-1.2);S(B(.45,.5,.05),'#2a7a3a',1.7,.7,-1.0);
  const SM=personModel({skin:'#a06a44',top:'#5a5c62',topKind:'long',bottom:'#1c2440',bottomKind:'shorts',hair:'#111',hat:'cap',hatC:'#151515',bare:true});
  const sr=rigModel(SM.g);sr.mesh.position.set(.4,0,.1);st.add(sr.mesh);SM.arms[1].rotation.set(-1.3,0,0);sr.pose();
  const sp=new T.Vector3();st.updateMatrixWorld(true);st.localToWorld(sp.set(0,0,-1.6));this.sx=sp.x;this.sz=sp.z;
  addCirc(this.sx,this.sz,0);{const c=new T.Vector3();st.localToWorld(c.set(0,0,0));addCirc(c.x,c.z,1.4)}
  HINTS.unshift(()=>this.near()?'Pendant stall: a hand-painted stone pendant ₱150, or a henna tattoo ₱400 (Status +1 each). '+(APP||usedTouch?'Tap':'Press E:')+' BUY for a necklace, twice quickly for a henna tattoo':'');
  USES.unshift(()=>{if(!this.near())return false;const now=performance.now()/1000;if(this.tap&&now-this.tap<.5){clearTimeout(this.tt);this.tap=0;this.buy('henna');return true}this.tap=now;this.tt=setTimeout(()=>{this.tap=0;this.buy('neck')},520);return true});
  for(const sd of [-1,1])addCirc(best.cx+sd*4.6*Math.cos(best.yaw),best.cz-sd*4.6*Math.sin(best.yaw),.12)},
 near(){return this.sx!==undefined&&!car.driving&&Math.hypot(player.position.x-this.sx,player.position.z-this.sz)<3},
 buy(k){const [p,t]=k==='henna'?[400,'A henna tattoo: a black tribal swirl up your arm. Wash-off in two weeks']:[150,'A hand-painted stone pendant ('+['a black dragon on gold','a scorpion on green','a sea turtle on blue','red hibiscus on cream','a tribal swirl on orange'][Math.random()*5|0]+') on a black cord, tied on for you'];if(CRIME.cash<p){toast('"Next time, my friend!"',2);return}addCash(-p);try{STATUS.add(1)}catch(e){}toast(t+'. ₱'+p+', Status +1',3)},
 step(dt){if(where!=='island')return;if(!this.built){this.build();return}const day=!(typeof NIGHT!=='undefined'&&NIGHT.on);
  const p=player.position,near=Math.hypot(p.x-this.x,p.z-this.z)<120;for(const q of this.pl)q.R.mesh.visible=day&&near;this.ball.visible=day&&near;if(!day||!near)return;
  this.t+=dt;const T=1.6,k=(this.t%(2*T))/T,dir=k<1?1:-1,f=k<1?k:k-1,z0=-5.2*dir,z1=5.2*dir,x=Math.sin(this.t*.37)*1.6;
  this.ball.position.set(x,this.y0+1.1+Math.sin(f*Math.PI)*2.2,z0+(z1-z0)*f);
  this.pl.forEach((q,i)=>{const sd=i?1:-1,M=q.M;const bx=Math.sin((Math.floor(this.t/T)+.5)*T*.37)*1.6;M.g.position.set(x*.6+bx*.4,this.y0,sd*5.6);M.g.rotation.y=sd>0?Math.PI:0;
   const hit=(dir===-sd?1-f:f);M.arms[1].rotation.x=-1.6+Math.max(0,.3-Math.abs(dir===sd?f:1))*4-(dir!==sd&&f>.8?(f-.8)*6:0);M.legs[0].rotation.x=Math.sin(this.t*8)*.2;M.legs[1].rotation.x=-Math.sin(this.t*8)*.2;q.R.pose()})}};
