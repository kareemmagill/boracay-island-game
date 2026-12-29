// The night scene: people dancing, drinking and partying.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1270 NPPL

/* nightpeople: people for the night scene. Crowds dancing, drinking and chatting at the beach-bar parties (NIGHT.party),
   small groups at hotel doors (the White Beach ones first), a few sitting or standing under the palms at the top of the beach,
   and 3-5 couples strolling hand in hand along White Beach. Nobody in the water, nobody else on the open sand.
   Spots are plain data (about 200); a pool of rigged 3D people (personModel + rigModel, as on the jetty: 36 on phones, 60
   elsewhere, made a couple a frame) stands on the spots nearest you. Shots or a blast nearby send them running. Day: all hidden. */
var NPPL={built:false,tries:0,spots:[],pool:[],N:LOWQ?45:80,couples:[],mug:[],gang:[],want:20,cap:LOWQ?45:80,dT:0,path:null,plen:0,T:0,aT:0,stats:null,
 gh(x,z){return Math.max(typeof islandH==='function'?islandH(x,z):0,.05)},
 dry(x,z){return islandElev(x,z)>.15},
 sand(x,z){return typeof rideSand==='function'?rideSand(x,z):false},
 lab(n){return MAP.labels&&MAP.labels.find(l=>l.n===n)},
 look(){const L=LOOKS[Math.floor(Math.random()*LOOKS.length)];return L},
 build(){if(this.built)return true;if(++this.tries>40)return false;
  if(typeof NIGHT==='undefined'||!NIGHT.ready||!NIGHT.party||typeof SVC==='undefined'||!SVC.ready||!TREES.length||!this.lab('Station 2'))return false;
  this.built=true;const S2=this.lab('Station 2'),sp=this.spots,rnd=(a,b)=>a+Math.random()*(b-a),free=(x,z)=>this.dry(x,z)&&!pushOutB(x,z,.3);
  const K=['dance','dance','dance','dance','dance','drink','drink','chat','chat','stand'];
  /* the parties: a dense crowd round the bar, the dancers in front of it */
  for(const p of NIGHT.party){const n=LOWQ?34:46,cx=p.x-p.nx*1.5,cz=p.z-p.nz*1.5;let k=0;
   for(let a=0;a<n*6&&k<n;a++){const r=rnd(1.2,11),t=rnd(0,6.283),x=cx+Math.cos(t)*r,z=cz+Math.sin(t)*r;if(!free(x,z))continue;
    if(sp.some(q=>Math.hypot(q.x-x,q.z-z)<.75))continue;const kd=K[k%K.length];
    sp.push({x,z,yaw:kd==='dance'?Math.atan2(p.x-p.nx*4-x,p.z-p.nz*4-z)+rnd(-.6,.6):rnd(0,6.283),k:kd,ph:rnd(0,6.3),z0:'club'});k++}}
  /* hotel doors: the 18 nearest Station 2, two to four people each */
  const H=SVC.list.filter(o=>o.k==='hotel').sort((a,b)=>Math.hypot(a.x-S2.x,a.z-S2.z)-Math.hypot(b.x-S2.x,b.z-S2.z))/* nightpeople: more hotels, so nights fill to about half the day crowd */.slice(0,60);
  for(const o of H){const m=2+Math.floor(Math.random()*4),dl=Math.hypot(o.dx||0,o.dz||1)||1,ux=(o.dx||0)/dl,uz=(o.dz||1)/dl,cx=o.x+ux*2.6,cz=o.z+uz*2.6;
   for(let i=0;i<m;i++){const t=i/m*6.283+rnd(-.3,.3),x=cx+Math.cos(t)*.8,z=cz+Math.sin(t)*.8;if(!free(x,z))continue;
    sp.push({x,z,yaw:Math.atan2(cx-x,cz-z),k:i===0&&Math.random()<.5?'drink':'chat',ph:rnd(0,6.3),z0:'hotel'})}}
  /* palms at the top of White Beach: dry, with the sea within 30 m, at least 12 m apart */
  const PT=new Set(PALM.T),pal=[];
  for(const e of TREES){if(!PT.has(e[0]))continue;const x=e[1],z=e[3];if(Math.hypot(x-S2.x,z-S2.z)>1500||!this.dry(x,z))continue;
   const [ix,iz]=rideShore(x,z);let w=0;for(let d=4;d<=30;d+=2)if(islandElev(x-ix*d,z-iz*d)<0){w=d;break}if(!w||w<7)continue;
   if(pal.some(q=>Math.hypot(q[0]-x,q[1]-z)<12))continue;pal.push([x,z,ix,iz])}
  pal.sort(()=>Math.random()-.5);this.mkMug(pal.slice(this.N>40?26:18));
  for(const [x0,z0,ix,iz] of pal.slice(0,this.N>40?26:18)){const x=x0+ix*1.1,z=z0+iz*1.1;if(!free(x,z))continue;
   sp.push({x,z,yaw:Math.atan2(-ix,-iz)+rnd(-.5,.5),k:Math.random()<.65?'sit':'stand',ph:rnd(0,6.3),z0:'palm'});
   if(Math.random()<.4){const x2=x+(-iz)*.7,z2=z+ix*.7;if(free(x2,z2))sp.push({x:x2,z:z2,yaw:Math.atan2(-ix,-iz),k:'sit',ph:rnd(0,6.3),z0:'palm'})}}
  /* couples: a path along White Beach, 9 m up from the waterline, from Station 2 both ways */
  this.mkPath(S2);const nc=this.N>40?5:3;
  if(this.path)for(let i=0;i<nc;i++){const c={s:Math.random()*this.plen,dir:Math.random()<.5?1:-1,sp:rnd(.75,1),ph:rnd(0,6.3),L:[this.look(),this.look()]};this.couples.push(c);
   for(const side of [-1,1])sp.push({c,side,k:'walk',x:0,z:0,yaw:0,ph:c.ph+(side>0?Math.PI:0),z0:'couple'})}
  this.mkGang();
  this.stats=sp.reduce((a,q)=>(a[q.z0]=(a[q.z0]||0)+1,a),{});
  CRIME.on('crime',(k,x,z)=>{if(!NIGHT.on||!/gunfire|shooting|murder|copmurder|explosion|copassault/.test(k))return;for(const q of this.spots)if(!q.c&&Math.hypot(q.x-x,q.z-z)<45){q.flee=8+Math.random()*3;q.fx=x;q.fz=z}});
  return true},
 mkPath(S2){const P=[],step=3;const water=(x,z,ix,iz)=>{for(let d=0;d<60;d+=1){if(islandElev(x-ix*d,z-iz*d)<0)return [x-ix*d,z-iz*d]}return null};
  const fix=(x,z)=>{const [ix,iz]=rideShore(x,z),w=water(x,z,ix,iz);if(!w)return null;return [w[0]+ix*9,w[1]+iz*9,ix,iz]};
  const st=fix(S2.x,S2.z);if(!st)return;
  for(const sgn of [1,-1]){let [x,z,ix,iz]=st,tx=-iz*sgn,tz=ix*sgn,miss=0;const L=[];
   for(let i=0;i<220&&miss<6;i++){const nx=x+tx*step,nz=z+tz*step,f=fix(nx,nz);if(!f||!this.dry(f[0],f[1])){miss++;x=nx;z=nz;continue}
    const ntx=-f[3]*sgn,ntz=f[2]*sgn;if(ntx*tx+ntz*tz<.6){miss++;x=nx;z=nz;continue}miss=0;x=f[0];z=f[1];tx=ntx;tz=ntz;if(!pushOutB(x,z,.6))L.push([x,z])}
   if(sgn>0)P.push(...L.reverse());else P.push(...L);if(sgn>0)P.push([st[0],st[1]])}
  if(P.length<20)return;const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  this.path=P;this.cum=cum;this.plen=cum[cum.length-1]},
 at(s){const P=this.path,C=this.cum;s=Math.max(0,Math.min(this.plen-.01,s));let lo=0,hi=C.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(C[m]<=s)lo=m;else hi=m}
  const f=(s-C[lo])/((C[hi]-C[lo])||1),a=P[lo],b=P[hi];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,b[0]-a[0],b[1]-a[1]]},
 /* night muggers: 4-6 in flashy party outfits, hidden in the palm shadows along White Beach. Walk within 6 m and one darts out,
    lifts 10-25% of the cash you carry and runs. Catch up, hit or shoot them and the cash drops to pick up. 60 s before the same one tries again. */
 MUGLOOK:[{top:'#ff3fb4',bottom:'#d8d8e8',hair:'#ff7ad9'},{top:'#ffd34d',bottom:'#1b1622',hair:'#4de1ff'},{top:'#c0c0d0',bottom:'#ff3fb4',hair:'#ffe14d'},
  {top:'#7a4dff',bottom:'#ffd34d',hair:'#ff4d6d'},{top:'#2de0b0',bottom:'#c0c0d0',hair:'#ffffff'},{top:'#ff7a2e',bottom:'#7a4dff',hair:'#b84dff'}],
 mkMug(L){const n=Math.min(L.length,5);for(let i=0;i<n;i++){const [x0,z0,ix,iz]=L[i],x=x0+ix*.6,z=z0+iz*.6;if(!this.dry(x,z))continue;
   const b=LOOKS[i%LOOKS.length],o=this.MUGLOOK[i%this.MUGLOOK.length],P=sbPerson(Object.assign({},b,{top:o.top,topKind:'shirt',bottom:o.bottom,bottomKind:'pants',hair:o.hair,hat:null}));
   P.R.mesh.castShadow=false;P.R.mesh.visible=false;this.mug.push({P,hx:x,hz:z,x,z,yaw:Math.atan2(-ix,-iz),st:'hide',t:0,cd:0,loot:0,ph:Math.random()*6})}
  if(this.mug.length){const a0=attack;attack=function(){try{NPPL.mugHit(2.4)}catch(e){}return a0.apply(this,arguments)};
   CRIME.on('crime',(k,x,z)=>{if(/gunfire|shooting/.test(k))NPPL.mugHit(40,true)})}},
 /* a hit: melee reach, or a shot at one in view and in range */
 mugHit(r,shot){if(!NIGHT.on)return;const p=player.position;for(const m of this.mug){if(m.st!=='run'||!m.loot)continue;const d=Math.hypot(m.x-p.x,m.z-p.z);if(d>r)continue;
   if(shot&&Math.random()<.35)continue;this.mugDrop(m,shot?'Shot the pickpocket: grab your cash!':'Got the pickpocket: grab your cash!');return}},
 mugDrop(m,msg){if(typeof POLICE!=='undefined'&&POLICE.cash&&typeof polDropCash==='function')polDropCash(m.x,m.z,m.loot);else addCash(m.loot,m.x,m.z);
  m.loot=0;m.st='down';m.t=3;toast(msg,1.6)},
 mugStep(dt){const p=player.position,px=p.x,pz=p.z,onFoot=!car.driving&&!(typeof MODE!=='undefined'&&MODE)&&!CRIME.state;
  for(const m of this.mug){m.cd-=dt;m.t-=dt;const dx=px-m.x,dz=pz-m.z,d=Math.hypot(dx,dz);
   if(m.st==='hide'){m.x=m.hx;m.z=m.hz;if(onFoot&&d<6&&m.cd<=0&&CRIME.cash>0){m.st='grab';m.t=1.2}}
   else if(m.st==='grab'){const v=6.5*dt;if(d>.9){m.x+=dx/d*Math.min(v,d-.9);m.z+=dz/d*Math.min(v,d-.9)}m.yaw=Math.atan2(dx,dz);m.ph+=dt*12;
    if(d<1.3){const n=Math.round(CRIME.cash*(.1+Math.random()*.15));m.loot=n;m.cd=60;if(n>0){addCash(-n,px,pz);toast('Pickpocketed! ₱'+n.toLocaleString()+' gone',1.8)}m.st='run';m.t=14}
    else if(m.t<=0||!onFoot){m.st='back';m.cd=20}}
   else if(m.st==='run'){const l=d||1,nx=m.x-dx/l*6.2*dt,nz=m.z-dz/l*6.2*dt;if(this.dry(nx,nz)&&!pushOutB(nx,nz,.3)){m.x=nx;m.z=nz}else{const sx=m.x+dz/l*6.2*dt,sz=m.z-dx/l*6.2*dt;if(this.dry(sx,sz)&&!pushOutB(sx,sz,.3)){m.x=sx;m.z=sz}}
    m.yaw=Math.atan2(-dx,-dz);m.ph+=dt*13;if(m.loot&&d<1.2&&onFoot&&m.t<12.8)/* a moment's head start */this.mugDrop(m,'Caught the pickpocket: grab your cash!');else if(m.t<=0||d>80){m.loot=0;m.st='back'}}
   else if(m.st==='down'){if(m.t<=0)m.st='back'}
   else if(m.st==='back'){const bx=m.hx-m.x,bz=m.hz-m.z,bd=Math.hypot(bx,bz);if(bd<.4)m.st='hide';else{const v=Math.min(bd,2.4*dt);m.x+=bx/bd*v;m.z+=bz/bd*v;m.yaw=Math.atan2(bx,bz);m.ph+=dt*6}}
   /* draw it when near */
   const M=m.P.M,vis=d<110;m.P.R.mesh.visible=vis;if(!vis)continue;M.g.position.set(m.x,this.gh(m.x,m.z),m.z);M.g.rotation.y=m.st==='hide'?m.yawH||(m.yawH=m.yaw):m.yaw;const b=M.body;b.rotation.set(0,0,0);b.position.y=0;
   for(const L of M.legs)L.rotation.set(0,0,0);for(const A of M.arms)A.rotation.set(0,0,0);
   if(m.st==='hide'){b.position.y=-.38;M.legs[0].rotation.x=M.legs[1].rotation.x=-.9;b.rotation.x=.35;M.arms[0].rotation.x=M.arms[1].rotation.x=-.7}
   else if(m.st==='down'){b.rotation.x=-1.4;b.position.y=-.75}
   else{const s=Math.sin(m.ph)*(m.st==='back'?.45:.95);M.legs[0].rotation.x=s;M.legs[1].rotation.x=-s;M.arms[0].rotation.x=-s;M.arms[1].rotation.x=m.st==='grab'?-1.4:s}
   m.P.R.pose()}},
 /* night gangsters: groups of 2-4 at club entrances and on the streets nearby. Now and then one shoves or punches a bystander
    (who runs). Come within 4 m, or keep looking at them from close by for 3 s, and the group turns on you: fists, some a knife,
    the odd pistol. Hit or shoot them back; downed ones drop a little cash. Hitting them is a crime like any other (police as normal). */
 mkGang(){const rnd=(a,b)=>a+Math.random()*(b-a),sp=[];
  for(const p of NIGHT.party){const x=p.x-p.nx*9,z=p.z-p.nz*9;sp.push([x,z])}
  const H=SVC.list.filter(o=>o.k==='hotel');for(let i=0;i<40&&sp.length<(LOWQ?7:10);i++){const o=H[Math.floor(Math.random()*H.length)];if(!o)break;
   for(let k=0;k<10;k++){const x=o.x+rnd(-25,25),z=o.z+rnd(-25,25);if(roadTop(x,z)>-50&&!pushOutB(x,z,.5)&&!sp.some(q=>Math.hypot(q[0]-x,q[1]-z)<60)){sp.push([x,z]);break}}}
  const tough=['#1b1622','#2a2a33','#5a1a1a','#1f2f5a','#3b3a40'];
  for(const [cx,cz] of sp){if(!this.dry(cx,cz))continue;const n=2+Math.floor(Math.random()*3);
   for(let i=0;i<n;i++){const t=i/n*6.283,x=cx+Math.cos(t)*.9,z=cz+Math.sin(t)*.9;if(!this.dry(x,z)||pushOutB(x,z,.3))continue;
    const b=LOOKS[Math.floor(Math.random()*LOOKS.length)],r=Math.random(),wp=r<.15?'gun':r<.45?'knife':'fist',M=personModel(Object.assign({},b,{top:tough[i%tough.length],topKind:'shirt',bottom:'#22222a',bottomKind:'pants',hat:Math.random()<.5?'cap':null,hatC:'#111'}));
    /* the knife or pistol goes in the hand before the figure is merged, or it is never drawn */if(wp!=='fist'){const m=new THREE.Mesh(B(.06,wp==='gun'?.22:.28,wp==='gun'?.12:.03),toon({color:wp==='gun'?'#1b1a1f':'#c8ccd4'}));m.position.set(0,-.7,.06);M.arms[1].add(m)}
    const RG=rigModel(M.g);scene.add(RG.mesh);const P={M,R:RG,x:0,z:0,y:0,ph:Math.random()*6,path:null,i:0,sp:1.3,st:'hide',vis:true};P.R.mesh.castShadow=false;P.R.mesh.visible=false;
    this.gang.push({P,hx:x,hz:z,x,z,yaw:Math.atan2(cx-x,cz-z),gx:cx,gz:cz,st:'idle',t:rnd(8,30),hp:45,wp,cool:0,stun:0,punch:0,look:0,ph:Math.random()*6,tgt:null})}}
  const a0=attack;attack=function(){try{NPPL.gangHit(2.4,false)}catch(e){}return a0.apply(this,arguments)};
  CRIME.on('crime',(k)=>{if(/gunfire|shooting/.test(k))NPPL.gangHit(40,true)})},
 gangHit(r,shot){if(!NIGHT.on)return;const p=player.position,fa=typeof pAnim!=='undefined'&&pAnim.head!=null?pAnim.head:0;let best=null,bd=r;
  for(const g of this.gang){if(g.st==='down'||!g.P.R.mesh.visible)continue;const dx=g.x-p.x,dz=g.z-p.z,d=Math.hypot(dx,dz);if(d>bd)continue;
   if(shot){let da=Math.atan2(dx,dz)-fa;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>.45)continue}best=g;bd=d}
  if(!best)return;best.hp-=shot?55:30;best.stun=.35;this.gangAngry(best);
  if(best.hp<=0){best.st='down';best.t=1e9;if(typeof polDropCash==='function'&&typeof POLICE!=='undefined')polDropCash(best.x,best.z,50+Math.random()*250);if(!shot&&typeof crime==='function')crime('assault',best.x,best.z)}},
 gangAngry(g0){for(const g of this.gang)if(g.st!=='down'&&Math.hypot(g.gx-g0.gx,g.gz-g0.gz)<3){g.st='hostile';g.t=25}},
 gangStep(dt){const p=player.position,px=p.x,pz=p.z,alive=!CRIME.state&&!car.driving;let cam=null;try{cam=curCam()}catch(e){}
  const fw=cam?new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion):null;
  for(const g of this.gang){g.t-=dt;g.cool-=dt;if(g.stun>0)g.stun-=dt;const dx=px-g.x,dz=pz-g.z,d=Math.hypot(dx,dz);
   if(g.st==='idle'||g.st==='back'){
    if(alive&&d<4)this.gangAngry(g);
    else if(alive&&d<14&&fw&&cam){const vx=g.x-cam.position.x,vz=g.z-cam.position.z,vl=Math.hypot(vx,vz)||1;if((fw.x*vx+fw.z*vz)/vl>.97){g.look+=dt;if(g.look>3)this.gangAngry(g)}else g.look=Math.max(0,g.look-dt)}
    if(g.st==='idle'&&g.t<=0&&this.spots.length){/* trouble: go for a bystander within 15 m */let v=null,vd=15;for(const q of this.spots)if(!q.c&&q.F){const e=Math.hypot(q.x-g.x,q.z-g.z);if(e<vd){vd=e;v=q}}
     if(v){g.st='bully';g.tgt=v;g.t=6}else g.t=10+Math.random()*20}
    if(g.st==='back'){const bx=g.hx-g.x,bz=g.hz-g.z,bd=Math.hypot(bx,bz);if(bd<.3){g.st='idle';g.t=15+Math.random()*25}else{const v=Math.min(bd,1.6*dt);g.x+=bx/bd*v;g.z+=bz/bd*v;g.yaw=Math.atan2(bx,bz);g.ph+=dt*6}}}
   else if(g.st==='bully'){const q=g.tgt,ex=q.x-g.x,ez=q.z-g.z,e=Math.hypot(ex,ez);g.yaw=Math.atan2(ex,ez);
    if(e>1)this.gangMove(g,ex/e,ez/e,2.2*dt);else if(g.cool<=0){g.cool=.7;g.punch=.3;q.flee=8;q.fx=g.x;q.fz=g.z;g.st='back'}
    if(g.t<=0)g.st='back'}
   else if(g.st==='hostile'){if(!alive||g.t<=0||d>40){g.st='back';continue}g.yaw=Math.atan2(dx,dz);
    if(g.wp==='gun'&&d<14&&d>3){if(g.cool<=0){g.cool=1.6;g.punch=.25;if(Math.random()<.4)hurtPlayer(12,dx/d,dz/d,'shot')}}
    else if(d>1.3){if(g.stun<=0)this.gangMove(g,dx/d,dz/d,5.2*dt);g.ph+=dt*12}
    else if(g.cool<=0&&g.stun<=0){g.cool=1.4+Math.random()*.6;g.punch=.3;hurtPlayer(g.wp==='knife'?5:3,dx/d,dz/d,g.wp==='knife'?'stabbed':'beaten')}}
   if(g.punch>0)g.punch-=dt;
   const M=g.P.M,vis=Math.hypot(g.x-px,g.z-pz)<110;g.P.R.mesh.visible=vis;if(!vis)continue;
   M.g.position.set(g.x,this.gh(g.x,g.z),g.z);M.g.rotation.y=g.yaw;const b=M.body;b.rotation.set(0,0,0);b.position.y=0;for(const L of M.legs)L.rotation.set(0,0,0);for(const A of M.arms)A.rotation.set(0,0,0);
   if(g.st==='down'){b.rotation.x=-1.5;b.position.y=-.8}
   else{const mv=g.st==='hostile'&&d>1.3||g.st==='back'||g.st==='bully';if(mv){const s=Math.sin(g.ph)*.8;M.legs[0].rotation.x=s;M.legs[1].rotation.x=-s;M.arms[0].rotation.x=-s}
    else{M.arms[0].rotation.x=-.3+Math.sin(g.ph+this.T)*.1;b.rotation.y=Math.sin(this.T*.5+g.ph)*.2}
    if(g.punch>0||g.st==='hostile'&&g.wp==='gun')M.arms[1].rotation.x=-1.55;else if(g.st==='hostile')M.arms[1].rotation.x=-.9}
   g.P.R.pose()}},
 gangMove(g,ux,uz,v){const nx=g.x+ux*v,nz=g.z+uz*v;if(this.dry(nx,nz)&&!pushOutB(nx,nz,.3)){g.x=nx;g.z=nz}g.ph+=v*3},
 mk(){const P=sbPerson(this.look());P.R.mesh.castShadow=false;P.R.mesh.visible=false;return {P,q:null}},
 hideAll(){for(const m of this.mug)m.P.R.mesh.visible=false;for(const g of this.gang)g.P.R.mesh.visible=false;for(const F of this.pool){F.P.R.mesh.visible=false;if(F.q)F.q.F=null;F.q=null}},
 step(dt){if(typeof NIGHT==='undefined'||!NIGHT.on||where!=='island'){if(this.vis){this.vis=false;this.hideAll();/* runners go back to their spots for the next night */for(const q of this.spots)if(q.hx!=null){q.x=q.hx;q.z=q.hz;q.yaw=q.hy;q.flee=0}}return}
  if(!this.built&&!this.build())return;this.vis=true;this.T+=dt;const T=this.T;
  /* half the daytime crowd near you (the day crowd's data is still there at night, only hidden) */
  if(!this.dIv)this.dIv=setInterval(()=>{/* the day crowd near you, every 2 s */if(!NIGHT.on)return;try{const p=player.position,o=NIGHT.off.crowd;NIGHT.off.crowd=false;/* the night switch blanks crowdNear: look at the day crowd through it */let dc=0;try{dc=crowdNear(car.driving?car.x:p.x,car.driving?car.z:p.z,110).length}finally{NIGHT.off.crowd=o}this.dayN=dc;this.want=Math.max(10,Math.min(this.cap,Math.round(dc*.5)))}catch(e){}},2000);
  if(this.pool.length<this.want){for(let i=0;i<2&&this.pool.length<this.want;i++)this.pool.push(this.mk())}
  /* couples stroll; at a path end they turn round */
  for(const c of this.couples){c.s+=c.dir*c.sp*dt;if(c.s<0||c.s>this.plen){c.dir=-c.dir;c.s=Math.max(0,Math.min(this.plen,c.s))}c.ph+=dt*c.sp*5.2;
   const [x,z,dx,dz]=this.at(c.s),l=Math.hypot(dx,dz)||1;c.yaw=Math.atan2(dx/l*c.dir,dz/l*c.dir);c.x=x;c.z=z}
  this.mugStep(dt);this.gangStep(dt);
  /* runners */
  for(const q of this.spots)if(q.flee>0){if(q.hx==null){q.hx=q.x;q.hz=q.z;q.hy=q.yaw}q.flee-=dt;const dx=q.x-q.fx,dz=q.z-q.fz,l=Math.hypot(dx,dz)||1,nx=q.x+dx/l*4.2*dt,nz=q.z+dz/l*4.2*dt;
   if(this.dry(nx,nz)&&!pushOutB(nx,nz,.3)){q.x=nx;q.z=nz}q.yaw=Math.atan2(dx,dz);q.ph+=dt*11}
  /* who stands where: the spots nearest you, every 0.3 s */
  if((this.aT-=dt)<=0){this.aT=.3;const p=player.position,px=car.driving?car.x:p.x,pz=car.driving?car.z:p.z,R=110;
   const pos=q=>q.c?[q.c.x+Math.cos(q.c.yaw)*.32*q.side,q.c.z-Math.sin(q.c.yaw)*.32*q.side]:[q.x,q.z];
   const W=[];for(const q of this.spots){const [x,z]=pos(q),d=Math.hypot(x-px,z-pz);if(d<R)W.push([d,q])}
   W.sort((a,b)=>a[0]-b[0]);const want=new Set(W.slice(0,Math.min(this.pool.length,this.want)).map(w=>w[1]));
   for(const F of this.pool)if(F.q&&!want.has(F.q)){F.q.F=null;F.q=null;F.P.R.mesh.visible=false}
   for(const q of want)if(!q.F){const F=this.pool.find(f=>!f.q);if(!F)break;F.q=q;q.F=F}}
  for(const F of this.pool){const q=F.q;if(!q){continue}const M=F.P.M;let x=q.x,z=q.z,yaw=q.yaw,ph=q.ph+T*(q.k==='dance'?4.2:1);
   if(q.c){yaw=q.c.yaw;x=q.c.x+Math.cos(yaw)*.32*q.side;z=q.c.z-Math.sin(yaw)*.32*q.side;ph=q.c.ph+(q.side>0?Math.PI:0)}
   M.g.position.set(x,this.gh(x,z),z);M.g.rotation.y=yaw;const b=M.body;b.position.y=0;b.rotation.set(0,0,0);
   for(const L of M.legs)L.rotation.set(0,0,0);for(const A of M.arms)A.rotation.set(0,0,0);
   const k=q.flee>0?'run':q.k;
   if(k==='dance'){b.position.y=Math.abs(Math.sin(ph))*.09;b.rotation.y=Math.sin(ph*.5)*.35;M.arms[0].rotation.x=-2.5+Math.sin(ph)*.5;M.arms[1].rotation.x=-2.5-Math.sin(ph)*.5;M.legs[0].rotation.x=Math.sin(ph)*.25;M.legs[1].rotation.x=-Math.sin(ph)*.25}
   else if(k==='drink'){M.arms[1].rotation.x=-1.9+Math.sin(ph*.7)*.3;M.arms[1].rotation.z=-.35;M.arms[0].rotation.x=-.3}
   else if(k==='chat'){M.arms[0].rotation.x=-.6+Math.sin(ph*2.2)*.35;M.arms[1].rotation.x=-.2+Math.sin(ph*1.3)*.15;b.rotation.y=Math.sin(ph*.4)*.15}
   else if(k==='sit'){b.position.y=-.72;M.legs[0].rotation.x=M.legs[1].rotation.x=-1.5;M.arms[0].rotation.x=M.arms[1].rotation.x=-.5}
   else if(k==='walk'||k==='run'){const a=k==='run'?.9:.45,s=Math.sin(ph)*a;M.legs[0].rotation.x=s;M.legs[1].rotation.x=-s;M.arms[0].rotation.x=-s*.8;M.arms[1].rotation.x=s*.8;
    if(q.c){/* holding hands: the inner arm reaches to the partner */if(q.side<0){M.arms[1].rotation.set(-.15,0,.38)}else{M.arms[0].rotation.set(-.15,0,-.38)}b.position.y=Math.abs(Math.sin(ph))*.03}}
   else{M.arms[0].rotation.x=Math.sin(ph*.6)*.05}
   F.P.R.mesh.visible=true;F.P.R.pose()}}};
