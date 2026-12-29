// Tap the ground to walk there, tap a person to act on them.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1900 TAPGO, taps on the picture
/* TAPGO: tap (or click) on anyone on screen. Unarmed: you walk round behind them and pick their pocket. Armed: you turn and
   fire (or stab or punch) at them. A tap on empty ground with a weapon fires that way. Moving the stick cancels the walk. */
var TAPGO={c:null,g:null,v:new THREE.Vector3(),
 /* tap to go (Beta 1.52): on a phone there is no stick on foot or in the water. Tap the ground and you walk there, tap far off
    and you run, tap again to change your mind; a small ring marks the spot. A person under your finger: you walk up to them
    (robbing stays on the purse icon). ?stick in the address brings the old thumb stick back */
 on(){return APP&&!/[?&]stick\b/.test(location.search)&&!(typeof TAP1!=='undefined'&&TAP1.on())},
 ground(cx,cy){const r=R.domElement.getBoundingClientRect(),ray=this.ray||(this.ray=new THREE.Raycaster());ray.setFromCamera({x:(cx-r.left)/r.width*2-1,y:-(cy-r.top)/r.height*2+1},pcam);
  const o=ray.ray.origin,d=ray.ray.direction,p=player.position,far=()=>{const l=Math.hypot(d.x,d.z)||1;return {x:p.x+d.x/l*60,z:p.z+d.z/l*60}};
  if(typeof ROCKW!=='undefined'){const kc=(ROCKW.X-o.x)*d.x+(ROCKW.Z-o.z)*d.z;if(kc>0&&kc<260)for(let k=Math.max(0,kc-30);k<kc+30;k+=.2){const x=o.x+d.x*k,z=o.z+d.z*k,h=ROCKW.h(x,z);if(h!=null&&o.y+d.y*k<=h+.05)return {x,z}}}   /* a tap on Willy's Rock */
  if(ISL.hill&&(ISL.hill(p.x,p.z)||ISL.hill(o.x+d.x*60,o.z+d.z*60)||ISL.hill(o.x+d.x*30,o.z+d.z*30))){const k=hillRay(o,d);if(k==null)return far();const x=o.x+d.x*k,z=o.z+d.z*k,dx=x-p.x,dz=z-p.z,L=Math.hypot(dx,dz);return L>70?{x:p.x+dx/L*70,z:p.z+dz/L*70}:{x,z}}   /* hills: follow the finger's line to the slope */
  if(d.y>-.02)return far();let y=p.y,x=p.x,z=p.z;   /* the sky or the far horizon: walk off that way */
  for(let i=0;i<3;i++){const k=(y-o.y)/d.y;if(k<0)return far();x=o.x+d.x*k;z=o.z+d.z*k;y=Math.max(heightAt(x,z),0)}
  const dx=x-p.x,dz=z-p.z,L=Math.hypot(dx,dz);if(L>70){x=p.x+dx/L*70;z=p.z+dz/L*70}return {x,z}},
 goVeh(v){this.go(v.x,v.z,true);if(this.g)this.g.veh=v},
 /* a punch (or a stab with the knife out) at someone you tapped right beside you */
 punch(q){const p=player.position;if(FIGHT.w<2)equip(1);MOB.atkT=t;pAnim.head=Math.atan2(q.x-p.x,q.z-p.z);AIMAT={x:q.x,z:q.z,c:q.a?{x:q.x,z:q.z,a:q.a}:q};try{attack()}finally{AIMAT=null}},
 go(x,z,near){const p=player.position;this.c=null;if(typeof POPS!=='undefined')POPS.go=null;
  let pts=null;try{pts=this.rockRoute(p.x,p.z,x,z)||this.route(p.x,p.z,x,z)}catch(e){console.warn('route',e)}if(!pts||!pts.length)pts=[[x,z]];
  const L=pts.reduce((a,q,i)=>a+Math.hypot(q[0]-(i?pts[i-1][0]:p.x),q[1]-(i?pts[i-1][1]:p.z)),0),E=pts[pts.length-1];
  this.g={x:E[0],z:E[1],near,pts,k:0,best:1e9,bt:t,rp:0,run:false,L};this.mark(E[0],E[1])},   /* no sprinting on a tap: the normal pace (1.52) */
 /* a way round walls: A* over a 1 m grid round you and the spot (seaPB: buildings, walls, posts and the map edge; deep water
    costs more than sand, so he keeps to land), then the corners are pulled tight so he walks straight lines between them.
    A spot inside a building moves to the nearest open ground; a spot he cannot reach: as close as he can get */
 /* Willy's Rock: up by its curved stair (the foot of the stair, every step, the top) and down the same way */
 rockRoute(sx,sz,gx,gz){if(typeof ROCKW==='undefined')return null;const R=ROCKW,on=R.on,tg=R.h(gx,gz)!=null;if(!on&&!tg)return null;
  const c=Math.cos(R.A),s=Math.sin(R.A),W=(lx,lz)=>[R.X+lx*c+lz*s,R.Z-lx*s+lz*c],st=[];for(let i=0;i<=8;i++){const a=i/8*1.4;st.push(W(6.9+Math.sin(a)*1.6,1.2+i*.55))}
  const B=W(8.5,6.7),T=W(6,1);let k=0,bd=1e9;st.forEach((q,i)=>{const d=Math.hypot(q[0]-sx,q[1]-sz);if(d<bd){bd=d;k=i}});
  if(!on){let r=null;try{r=this.route(sx,sz,B[0],B[1])}catch(e){}return (r||[B]).concat(st.slice().reverse(),[T,[gx,gz]])}
  if(tg)return bd<1.1?st.slice(0,k).reverse().concat([T,[gx,gz]]):[[gx,gz]];   /* on the stair: on up to the top */
  let r=null;try{r=this.route(B[0],B[1],gx,gz)}catch(e){}return (bd>1.1?[T]:[]).concat(st.slice(k),[B],r||[[gx,gz]])},
 /* walls for a walker r m wide (seaPB is r = .5): routes are planned with room to spare */
 wall(x,z,r){if(inTrack(x,z)||!ISL.ready)return seaPB(x,z);return Math.abs(x)>ISL.SX/2-50||Math.abs(z)>ISL.SY/2-50||!!pushOutB(x,z,r)},
 los(ax,az,bx,bz,r){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.35);for(let i=1;i<=n;i++){const k=i/n;if(this.wall(ax+(bx-ax)*k,az+(bz-az)*k,r))return false}return true},
 route(sx,sz,gx,gz){if(!this.wall(gx,gz,.5)&&this.los(sx,sz,gx,gz,.55))return [[gx,gz]];
  const a=this.plan(sx,sz,gx,gz,.8);if(a&&a.full)return a.pts;const b=this.plan(sx,sz,gx,gz,.5);if(b&&b.full)return b.pts;return (b||a||{}).pts||null},
 plan(sx,sz,gx,gz,R){
  const M=22,ox=Math.min(sx,gx)-M,oz=Math.min(sz,gz)-M,W=Math.ceil(Math.max(sx,gx)+M-ox),H=Math.ceil(Math.max(sz,gz)+M-oz),N=W*H;
  const B=new Uint8Array(N),G=new Float32Array(N).fill(1e9),P=new Int32Array(N).fill(-1),S=new Uint8Array(N),cx=i=>ox+i%W+.5,cz=i=>oz+Math.floor(i/W)+.5;
  const st=i=>{if(!B[i]){const x=cx(i),z=cz(i);B[i]=this.wall(x,z,R)?1:seaDepth(x,z)>1.1?3:2}return B[i]},bl=i=>st(i)===1;   /* 1 wall, 2 open, 3 sea */
  const at=(x,z)=>Math.floor(z-oz)*W+Math.floor(x-ox),s=at(sx,sz);let e=at(gx,gz);
  if(bl(e)){const ex=e%W,ez=Math.floor(e/W);let f=-1,fd=1e9;
   for(let r=1;r<=10&&f<0;r++)for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){if(Math.max(Math.abs(u),Math.abs(v))!==r)continue;const jx=ex+u,jz=ez+v;if(jx<0||jz<0||jx>=W||jz>=H)continue;
    const j=jz*W+jx;if(bl(j))continue;const dd=u*u+v*v+.01*((cx(j)-sx)**2+(cz(j)-sz)**2);if(dd<fd){fd=dd;f=j}}
   if(f<0)return null;e=f;gx=cx(e);gz=cz(e)}
  const h=i=>{const a=Math.abs(cx(i)-gx),b=Math.abs(cz(i)-gz);return Math.max(a,b)+.414*Math.min(a,b)};
  const HF=[],HI=[],push=(f,i)=>{let k=HF.length;HF.push(f);HI.push(i);while(k){const q=(k-1)>>1;if(HF[q]<=f)break;HF[k]=HF[q];HI[k]=HI[q];k=q}HF[k]=f;HI[k]=i},
   pop=()=>{const r=HI[0],lf=HF.pop(),li=HI.pop();if(HF.length){let k=0;for(;;){let c=2*k+1;if(c>=HF.length)break;if(c+1<HF.length&&HF[c+1]<HF[c])c++;if(HF[c]>=lf)break;HF[k]=HF[c];HI[k]=HI[c];k=c}HF[k]=lf;HI[k]=li}return r};
  G[s]=0;push(h(s),s);let n=0,bi=s,bh=h(s);
  while(HF.length){const i=pop();if(S[i])continue;S[i]=1;if(i===e)break;if(++n>7000)break;const hi=h(i);if(hi<bh){bh=hi;bi=i}
   const ix=i%W,iz=Math.floor(i/W);
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const jx=ix+dx,jz=iz+dz;if(jx<0||jz<0||jx>=W||jz>=H)continue;const j=jz*W+jx;if(S[j]||bl(j))continue;
    if(dx&&dz&&(bl(iz*W+jx)||bl(jz*W+ix)))continue;   /* no cutting a corner */
    const g=G[i]+(dx&&dz?1.414:1)*(st(j)===3?2.5:1);if(g<G[j]){G[j]=g;P[j]=i;push(g+h(j),j)}}}
  const full=!!S[e],end=full?e:bi;this.rn=n;if(end===s)return null;
  const pts=[];for(let i=end;i>=0&&i!==s;i=P[i])pts.push([cx(i),cz(i)]);pts.reverse();if(full)pts[pts.length-1]=[gx,gz];
  /* pull the corners tight: from each turn, straight on to the furthest point of the route in clear sight (real walls, with room) */
  const out=[];let ax=sx,az=sz,k=0;while(k<pts.length){let j=k;while(j+1<pts.length&&this.los(ax,az,pts[j+1][0],pts[j+1][1],Math.min(R,.6)))j++;out.push(pts[j]);ax=pts[j][0];az=pts[j][1];k=j+1}
  return {pts:out,full}},
 stop(){if(!this.g)return;this.g=null;pad.x=pad.y=0;if(this.sh){this.sh=false;K.shift=false}if(this.mk)this.mk.userData.out=t},
 mark(x,z){let m=this.mk;if(!m){m=new THREE.Group();const mat=new THREE.MeshBasicMaterial({color:'#ffd34d',transparent:true,opacity:.9,depthWrite:false});
   m.add(new THREE.Mesh(new THREE.RingGeometry(.42,.6,28).rotateX(-Math.PI/2),mat),new THREE.Mesh(new THREE.CircleGeometry(.13,14).rotateX(-Math.PI/2),mat));
   m.renderOrder=5;m.userData.mat=mat;scene.add(m);this.mk=m}
  const rh=typeof ROCKW!=='undefined'?ROCKW.h(x,z):null;m.position.set(x,Math.max(heightAt(x,z),0,rh==null?-9:rh)+.06,z);m.visible=true;m.userData.t0=t;m.userData.out=null},
 mstep(){const m=this.mk;if(!m||!m.visible)return;const u=m.userData,a=t-u.t0;let s=a<.25?1.8-.8*a/.25:1+.08*Math.sin(a*6),op=.9;
  if(u.out!=null){const k=(t-u.out)/.3;op=.9*(1-k);s*=1+k*.6;if(k>=1)m.visible=false}m.scale.setScalar(s);u.mat.opacity=Math.max(0,op)},
 walkTo(){const g=this.g,p=player.position;
  if(car.driving||MODE||CRIME.state||FIGHT.downT>0||where!=='island'||WHEEL.open||(typeof MAP!=='undefined'&&MAP.open)||this.c||(typeof POPS!=='undefined'&&POPS.go)||MOB.stick||
   K.w||K.a||K.s||K.d||K.arrowup||K.arrowdown||K.arrowleft||K.arrowright||(typeof SNIPE!=='undefined'&&SNIPE.on)){this.stop();return}
  if(g.veh){const v=g.veh,vl=v===car?car.P.len:(VT[v.ti]||{len:4}).len,vd=Math.hypot(v.x-p.x,v.z-p.z);   /* walking to a ride: get in when you reach it */
   if(v===car?!car.spawned:VEH.indexOf(v)<0||v.mode==='wreck'){this.stop();return}
   if(vd<vl/2+1.6){this.stop();enterVeh(v);return}
   if(vd>70){this.stop();toast('It got away',1.4);return}
   if(Math.hypot(v.x-g.x,v.z-g.z)>3&&t-(g.vt||0)>.6){g.vt=t;let q=null;try{q=this.route(p.x,p.z,v.x,v.z)}catch(e){}if(q&&q.length){g.pts=q;g.k=0;g.x=q[q.length-1][0];g.z=q[q.length-1][1];g.best=1e9;g.bt=t}}}
  if(g.hit){const h=g.hit;try{if(!h.st)this.pos(h)}catch(e){}g.x=h.x;g.z=h.z;g.pts[g.pts.length-1]=[h.x,h.z]}   /* stepping in for a punch: keep after them */
  const fd=Math.hypot(g.x-p.x,g.z-p.z);if(!g.veh&&fd<(g.near?1.3:SEA.sw?1.4:.5)||fd>90){const h=fd<=90&&g.hit;this.stop();if(h)this.punch(h);return}
  let w=g.pts[g.k],last=g.k===g.pts.length-1,dx=w[0]-p.x,dz=w[1]-p.z,d=Math.hypot(dx,dz);
  /* round the corner: on to the next turn once you are at this one, or the next one is in clear sight already */
  let nx=!last&&d<.5;if(!last&&!nx&&t-(g.lt||0)>.2){g.lt=t;const q=g.pts[g.k+1];nx=!(typeof ROCKW!=='undefined'&&(ROCKW.on||ROCKW.h(q[0],q[1])!=null))&&this.los(p.x,p.z,q[0],q[1],.55)}   /* on Willy's Rock: every step in turn */
  if(nx){g.k++;g.best=1e9;g.bt=t;w=g.pts[g.k];last=g.k===g.pts.length-1;dx=w[0]-p.x;dz=w[1]-p.z;d=Math.hypot(dx,dz)}
  if(d<g.best-.2){g.best=d;g.bt=t}else if(t-g.bt>.8){   /* held up (a post, a parked car, a crowd): find another way, three times, then give up */
   if(g.rp>=3){this.stop();return}let q=null;try{q=this.rockRoute(p.x,p.z,g.x,g.z)||this.route(p.x,p.z,g.x,g.z)}catch(e){}if(!q||!q.length){this.stop();return}g.pts=q;g.k=0;g.best=1e9;g.bt=t;g.rp++;return}
  if(d<.01)return;
  /* the walking code reads the stick in its frame MV.az (right = (cos,-sin), down = (sin,cos)): point the same input at the next turn */
  const ux=dx/d,uz=dz/d,A=MV.az,m=last&&d<1.5?Math.max(.5,d/1.5):1;
  pad.x=(ux*Math.cos(A)-uz*Math.sin(A))*m;pad.y=(ux*Math.sin(A)+uz*Math.cos(A))*m;
  const run=g.run&&fd>2.5;if(run!==!!this.sh){this.sh=run;K.shift=run}},
 /* a red cross where your finger fired */
 cross(cx,cy){const e=document.createElement('div');e.className='tapx';e.style.left=cx+'px';e.style.top=cy+'px';document.body.appendChild(e);setTimeout(()=>e.remove(),650)},
 /* a stick still held as you step out of a ride: let it go, the stick is hidden on foot */
 unstick(){if(MOB.ctx==='foot'||MOB.ctx==='swim'){if(MOB.stick&&this.g)this.stop();return}   /* 2.13: the thumb walks you; it is never cut off on foot */   /* the stick walks too once it is on screen: a push on it cancels a tap-walk */
  if(MOB.stick&&(MOB.ctx==='foot'||MOB.ctx==='swim')){MOB.stick=null;MOB.rim=false;pad.x=pad.y=0;const b=document.getElementById('stk'),k=document.getElementById('knob');if(b)b.classList.remove('on','sprint');if(k)k.style.transform=''}},
 tipStep(dt){if(this.tip||!STARTED||MOB.ctx!=='foot'||(typeof ATTRACT!=='undefined'&&ATTRACT.on)||(typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<INTRO.dur))return;
  if((this.tipT=(this.tipT||0)+dt)>4){this.tip=1;if(!PEACE&&!(typeof LV2!=='undefined'&&LV2.on))toast('Drag your thumb anywhere to walk, further to run. Tap a car or bike to get on. A second finger turns the view',5)}},
 pos(c){if(c.kind==='w'&&ISL.crowd){const w=crowdWalker(c.i);c.x=w.x;c.z=w.z;c.dx=w.dx;c.dz=w.dz}if(c.a){c.x=c.a.x;c.z=c.a.z}return c},
 face(c){if(c.kind==='w')return [c.dx||0,c.dz||1];if(c.kind==='l'&&ISL.crowd){const y=ISL.crowd.lie.Y.array[c.i*2];return [Math.sin(y),Math.cos(y)]}if(c.a&&c.a.dx!=null)return [c.a.dx,c.a.dz];return null},
 pick(cx,cy,rad){const r=R.domElement.getBoundingClientRect(),[px,pz]=selfXZ(),L=[];for(const c of crowdNear(px,pz,40))L.push(c);
  for(const a of FIGHT.actors)if(a.st!=='down')L.push({a,x:a.x,z:a.z,cop:a.cop});if(typeof POLICE!=='undefined')for(const c of POLICE.cops)if(c.hp>0&&!c.car)L.push({a:c,x:c.x,z:c.z,cop:1});
  let best=null,bd=rad||48;for(const c of L){this.v.set(c.x,(c.kind==='l'?.5:1.1)+(heightAt?heightAt(c.x,c.z):0),c.z).project(pcam);if(this.v.z>1)continue;const sx=r.left+(this.v.x+1)/2*r.width,sy=r.top+(1-this.v.y)/2*r.height,d=Math.hypot(sx-cx,sy-cy);if(d<bd){bd=d;best=c}}return best},
 tap(cx,cy){if(performance.now()-(this.ate||0)<450)return;   /* that tap got you into a car */
  if(typeof STORY!=='undefined'&&STORY.lock)return;
  const onH=!!(MODE&&MODE.name==='horse'),tg=this.on()&&!onH,gun=FIGHT.w>0&&WEAPONS[FIGHT.w].k==='gun';
  if(FIGHT.w>0&&!car.driving&&(!MODE||onH)&&FIGHT.downT<=0&&where==='island'&&!WHEEL.open){if(!tg){this.shoot(cx,cy);return}
   if(gun){if(performance.now()-(COMBAT.pt||0)<600)return;   /* that press fired in a gunfight */
    if(this.pick(cx,cy,44)){this.shoot(cx,cy);return}}}   /* a gun out: a person under your finger gets shot, open ground is somewhere to go */
  if(car.driving||MODE||CRIME.state||FIGHT.downT>0||where!=='island'||WHEEL.open)return;
  if(tg){const q=this.pick(cx,cy,44);
   /* no gun out (1.52, the PUNCH button is gone): tap someone right beside you to punch them, or stab with the knife out */
   if(q&&!gun&&!PEACE){const p=player.position,d=Math.hypot(q.x-p.x,q.z-p.z);if(d<1.6){this.stop();this.c=null;this.punch(q);return}if(d<3.2){this.go(q.x,q.z,true);if(this.g)this.g.hit=q;return}}
   const g=q?{x:q.x,z:q.z}:this.ground(cx,cy);if(g)this.go(g.x,g.z,!!q);return}
  const c=this.pick(cx,cy);const [px,pz]=selfXZ();
  if(!c){toast('Tap on someone to rob them',1.2);return}if(c.cop){toast('Not a police officer!',1.4);return}this.c=c;this.t=0},
 /* point and shoot: fire exactly at the spot under your finger or cursor, or at the person drawn there */
 shoot(cx,cy){this.cross(cx,cy);const c=this.pick(cx,cy,44),p=player.position;let g=c?{x:c.x,z:c.z}:COMBAT.ground(cx,cy);
  if(!g){const r=R.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera({x:(cx-r.left)/r.width*2-1,y:-(cy-r.top)/r.height*2+1},pcam);const d=ray.ray.direction,l=Math.hypot(d.x,d.z);if(l<.05)return;g={x:p.x+d.x/l*40,z:p.z+d.z/l*40}}
  if(!c){const dx=g.x-p.x,dz=g.z-p.z,d=Math.hypot(dx,dz);if(d<1.5&&d>.01){g.x=p.x+dx/d*1.5;g.z=p.z+dz/d*1.5}}
  pAnim.head=Math.atan2(g.x-p.x,g.z-p.z);if(MODE&&MODE.name==='horse'){pAnim.hAim=pAnim.head;pAnim.hAimUntil=t+1.5}
  AIMAT={x:g.x,z:g.z,c:c?(c.a?{x:c.x,z:c.z,a:c.a}:c):null};attack();AIMAT=null},
 step(dt){this.mstep();if(this.on()){this.unstick();this.tipStep(dt)}if(this.g)this.walkTo();const c=this.c;if(!c)return;this.t+=dt;if(car.driving||MODE||CRIME.state||FIGHT.downT>0||FIGHT.w>0||this.t>14||MOB.stick||K.w||K.a||K.s||K.d||K.arrowup||K.arrowdown){this.c=null;pAnim.walk=false;return}
  this.pos(c);const p=player.position,dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz);   /* 1.53: straight to the nearest side of them, no circling round behind */
  if(d<1.15){this.c=null;pAnim.walk=false;pAnim.head=Math.atan2(dx,dz);polPinch();return}
  const sp=(d>4?5.2:2.6)*dt,k=Math.min(1,sp/d),nx=p.x+dx*k,nz=p.z+dz*k;if(!blocked(nx,nz)){p.x=nx;p.z=nz}else{p.x+=dz/d*sp;p.z-=dx/d*sp}pAnim.walk=true;pAnim.head=Math.atan2(dx,dz)}};
if(TAPGO.on())document.documentElement.classList.add('tapgo');
(function(){let d0=null;addEventListener('pointerdown',e=>{if(e.target.tagName!=='CANVAS'||e.target.id!==R.domElement.id&&e.target!==R.domElement)return;if(e.pointerType==='mouse'&&(e.button!==0||FIGHT.w>0))return;d0={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId}});
 addEventListener('pointerup',e=>{if(!d0||e.pointerId!==d0.id)return;const q=d0;d0=null;if(performance.now()-q.t>350||Math.hypot(e.clientX-q.x,e.clientY-q.y)>14)return;try{TAPGO.tap(e.clientX,e.clientY)}catch(err){console.warn('tap',err)}})})();
