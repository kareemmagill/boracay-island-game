// The camera: following, top-down, the gunfight view, the presets and zoom.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1050 CAMX
// ---------- camera presets (V), speed zoom with look-ahead, see-through buildings and the 3D player ----------
// CAMX.P: 10 presets; V (Shift+V back) or a tap on CAM cycles them, C keeps its old role (top-down -> chase -> map),
// a long press on CAM opens the map. Every preset backs off with the smoothed speed of whatever you control (measured
// from the camera target, so it works on foot, in cars, boats, on the kite and in the heli) and leads the travel.
// pitch: degrees above the horizon; d: distance at rest; yaw: 'north' | 'head' (behind you) | 'fixed' (az a) | 'orbit';
// fk: field of view factor; sh: shoulder offset (m, to the right); lk: look-at height above the target; zk: zoom per m/s
const CAMX={i:0,az:0,sp:0,vx:0,vz:0,lx:0,lz:0,d:0,pt:0,fv:0,lt:null,orb:0,key:'boracay.cam5',
 P:[{n:'Auto: streets / mall / beach',auto:1,pitch:76,d:17,yaw:'head',zk:1/16},
  {n:'High follow',pitch:55,d:20,yaw:'head',zk:1/18},
  {n:'Follow',pitch:40,d:14,yaw:'head',zk:1/20},
  {n:'High follow 58°',pitch:58,d:22,yaw:'head',zk:1/18},
  {n:'Steep 60° chase',pitch:60,d:19,yaw:'head',zk:1/18},
  {n:'45° isometric',pitch:45,d:30,yaw:'fixed',a:Math.PI/4,zk:1/20,fk:.8},
  {n:'Low 30° chase',pitch:30,d:12.5,yaw:'head',zk:1/20,lk:.7},
  {n:'Close shoulder',pitch:14,d:5.2,yaw:'head',zk:1/26,sh:.75,lk:.55,ld:.4},
  {n:'Far cinematic chase',pitch:21,d:30,yaw:'head',zk:1/24,fk:.62,lk:.5,slow:1},
  {n:'Side view',pitch:12,d:20,yaw:'side',zk:1/22,fk:.8,lk:.5},
  {n:'Drone orbit',pitch:38,d:24,yaw:'orbit',zk:1/20}],
 cut:{P:{value:new THREE.Vector4(0,0,1,0)},PB:{value:new THREE.Vector4(0,0,1,0)},Y:{value:new THREE.Vector2(0,1e9)},W:{value:new THREE.Matrix4()}},cutAmt:0,cutN:0,cutScanT:0,
 init(){CAMX.i=6;chase.top=false},   /* always the low view: no camera choice any more (a saved one from an older version is ignored) */
 set(i,quiet){const n=CAMX.P.length;CAMX.i=((i%n)+n)%n;chase.top=false;chase.off=0;try{localStorage.setItem(CAMX.key,CAMX.i)}catch(_){}
  if(camMode!=='chase')setCamMode('chase');pcam.up.set(0,1,0);if(!quiet)toast('Camera '+(CAMX.i+1)+'/'+n+' · '+CAMX.P[CAMX.i].n,1.6)},
 next(s){if(camMode!=='chase'){setCamMode('chase');CAMX.set(CAMX.i)}else CAMX.set(CAMX.i+(s||1))},
 map(){if(camMode==='map'){setCamMode('chase');CAMX.set(CAMX.i)}else toggleBigMap(true)},
 press(b){b.camLP=0;clearTimeout(b.camT);b.camT=setTimeout(()=>{b.camT=0;b.camLP=1;CAMX.map()},480)},
 release(b){if(b.camT){clearTimeout(b.camT);b.camT=0;camPhone()}},
 // the camera, every frame in chase mode: target (tx,ty,tz), behind = the base chase yaw (car / mode yaw, walking heading)
 place(dt,tx,ty,tz,behind){
  const S=CAMX;if(!S.inited){S.inited=1;S.init()}let p=S.P[S.i];if(typeof COMBAT!=='undefined'&&COMBAT.on){p=COMBAT.P;p.a=COMBAT.a}else if(p.auto)p=S.autoP(dt,tx,ty,tz,behind);const k=1-Math.exp(-dt*2.2);
  /* police shooting at you: blend in the framing (weight S.fw) */
  {const F=!car.driving&&!MODE&&where==='island'&&p.pitch<=80&&p.yaw!=='north'&&typeof COPCAM!=='undefined'?COPCAM.frame(tx,tz):null;S.fw=S.fw||0;S.fw+=((F?1:0)-S.fw)*Math.min(1,dt*(F?2.5:1.2));if(F){S.ffx=F.x;S.ffz=F.z;S.ffar=F.far}}
  // speed and travel direction from the target's own motion (teleports ignored), heavily smoothed: no jitter
  if(S.lt){const dx=tx-S.lt.x,dz=tz-S.lt.z,d=Math.hypot(dx,dz);if(dt>0&&d<dt*80+.5){const vx=dx/dt,vz=dz/dt,kv=1-Math.exp(-dt*3);S.vx+=(vx-S.vx)*kv;S.vz+=(vz-S.vz)*kv}}else S.lt=new THREE.Vector3();
  S.lt.set(tx,ty,tz);
  const v=Math.min(45,Math.hypot(S.vx,S.vz));S.sp+=(v-S.sp)*(1-Math.exp(-dt*(v>S.sp?1.2:.8)));   // ease out a little slower than in
  // look-ahead: up to ~0.55 s of travel, capped, eased
  const la=Math.min(1,S.sp/3)*(p.ld!=null?p.ld:1)*(.5+.25*Math.max(0,Math.min(1,(p.pitch-60)/26.5))),lx=Math.max(-14,Math.min(14,S.vx*la)),lz=Math.max(-14,Math.min(14,S.vz*la));
  S.lx+=(lx-S.lx)*k;S.lz+=(lz-S.lz)*k;
  S.drz(dt,tx,tz);
  let dW=p.d*(1+S.sp*p.zk)*chase.zoom*S.spz;if(S.fw>.01)dW+=(Math.max(dW,Math.min(38,S.ffar*.75+6))-dW)*S.fw;S.d=S.d?S.d+(dW-S.d)*(1-Math.exp(-dt*(p.auto?3:1.6))):dW;
  // yaw
  let want;if(p.yaw==='north')want=0;else if(p.yaw==='fixed')want=p.a+chase.off;else if(p.yaw==='orbit'){S.orb+=dt*.16;want=S.orb+chase.off}
  else if(p.yaw==='side'){want=Math.PI/2+chase.off}else want=behind+chase.off;
  if(S.fw>.01){const fa=Math.atan2(tx-S.ffx,tz-S.ffz);want+=wrapA(fa-want)*S.fw;if(typeof COMBAT!=='undefined'&&COMBAT.on&&S.fw>.5)COMBAT.a=S.az-chase.off}
  {if(S.oc==null){S.oc=0;S.ocTg=0;S.ocP=0;S.ocPT=0;S.bT=0;S.ocK=0;S.manT=0;S.lOff=chase.off}
   if(gest||look||chase.off!==S.lOff){S.manT=3;S.ocTg=0;S.ocPT=0}S.lOff=chase.off;S.manT-=dt;
   S.ocK-=dt;if(S.ocK<=0&&!p.auto&&p.pitch<=80&&p.yaw!=='orbit'&&S.manT<=0&&where==='island'){S.ocK=.2;
    const el=(p.pitch+S.ocPT)*Math.PI/180,h=Math.cos(el)*S.d,vy=Math.sin(el)*S.d,ty0=ty-.6+(p.lk||0);
    const blk=a=>{const sx=Math.sin(a),sz=Math.cos(a);for(let f=.1;f<=1.001;f+=.075){const d=f*h;if(d<2)continue;if(S.roofAt(tx+sx*d,tz+sz*d)>ty0+vy*f+.4)return true}return false};
    const cur=want+S.oc;if(blk(cur)){S.bT+=.2;if(S.bT>=.4){S.bT=0;let got=null;
      for(const o of [25,45,70,95,120])for(const sg of [1,-1]){const a=sg*o*Math.PI/180;if(got==null&&!blk(cur+a))got=a}
      if(got!=null)S.ocTg=wrapA(S.oc+got);else S.ocPT=Math.min(30,S.ocPT+15)}}
    else{S.bT=0;if(S.oc!==0&&!blk(want)&&!blk(want+S.oc*.5))S.ocTg=0;if(S.ocPT>0&&!blk(cur)){const e2=p.pitch*Math.PI/180,h2=Math.cos(e2)*S.d,v2=Math.sin(e2)*S.d,sx=Math.sin(cur),sz=Math.cos(cur);let ok=true;for(let f=.1;f<=1;f+=.075){const d=f*h2;if(d>=2&&S.roofAt(tx+sx*d,tz+sz*d)>ty0+v2*f+.4){ok=false;break}}if(ok)S.ocPT=0}}}
   S.oc+=wrapA(S.ocTg-S.oc)*Math.min(1,dt*1.8);S.ocP+=(S.ocPT-S.ocP)*Math.min(1,dt*1.5);want+=p.auto?(S.aYc||0):S.oc}
  if(p.yaw==='orbit'||gest||look)S.az=S.az+wrapA(want-S.az)*Math.min(1,dt*12);else S.az+=wrapA(want-S.az)*(1-Math.exp(-dt*(p.slow?1.4:car.driving?3:3.6)));
  az=S.az;
  // field of view per preset
  const base=Math.min(88,Math.max(60,2*Math.atan(Math.tan(.524)/ASPECT*.8)*180/Math.PI)),fv=base*(p.fk||1);if(Math.abs(pcam.fov-fv)>.05){pcam.fov+=(fv-pcam.fov)*Math.min(1,dt*5);if(Math.abs(pcam.fov-fv)<.06)pcam.fov=fv;pcam.updateProjectionMatrix()}
  const fsx=S.fw>.01?Math.max(-10,Math.min(10,(S.ffx-tx)*.3))*S.fw:0,fsz=S.fw>.01?Math.max(-10,Math.min(10,(S.ffz-tz)*.3))*S.fw:0;
  const ax=tx+S.lx+fsx,az0=tz+S.lz+fsz,el=Math.min(p.auto?86.5:85,p.pitch+(p.pitch>80||p.auto?0:S.ocP||0))*Math.PI/180,ty0=ty-.6+(p.lk||0);
  if(p.pitch>80&&!p.auto){   // straight down (a hair of tilt so figures read): north up, or turned with you
   const fx=-Math.sin(S.az),fz=-Math.cos(S.az);pcam.up.set(fx,0,fz);
   pcam.position.set(ax-fx*S.d*.06,ty+S.d,az0-fz*S.d*.06);dmgShake(pcam);pcam.lookAt(ax,ty,az0);
  }else{
   const h=Math.cos(el)*S.d,sx=Math.sin(S.az),sz=Math.cos(S.az),sh=p.sh||0;
   /* 2.33: a house in the way no longer turns see-through: the camera tilts up and moves in to the near side of its wall.
      Only where there is no room at all (hard against a wall on every side, or indoors) do the walls still fade */
   const hy=ty+.2,indoor=S.solidAt(tx,tz)>ty+.6,min=car.driving?4.6:2.5,at=e=>{const H=Math.cos(e)*S.d,x=ax+sx*H+sz*sh,z=az0+sz*H-sx*sh;return[x,Math.max(ty0+Math.sin(e)*S.d,heightAt(x,z)+.8),z]};
   S.upK=(S.upK||0)-dt;if(S.upK<=0){S.upK=.1;let e1=0;if(!indoor){const need=Math.max(min,S.d*.5);let bd=-1;for(const a of [0,.22,.44,.7,.95]){const e=Math.min(1.4,el+a),c=at(e),d=S.clear(tx,hy,tz,c[0],c[1],c[2]);if(d>=need){e1=e-el;break}if(d>bd+.8){bd=d;e1=e-el}}}S.upW=e1}
   S.up=(S.up||0)+((S.upW||0)-(S.up||0))*Math.min(1,dt*(S.upW>(S.up||0)?4:1.2));
   const C=at(Math.min(1.45,el+S.up)),cx=C[0],cz=C[2],full=Math.hypot(cx-tx,C[1]-hy,cz-tz)||1,cd=indoor?full:S.clear(tx,hy,tz,cx,C[1],cz),fw=Math.min(1,Math.max(min,cd)/full);
   S.pull=S.pull==null?1:S.pull;S.pull+=(fw-S.pull)*Math.min(1,dt*(fw<S.pull?14:1.8));
   /* a corner standing right in front of him: moving in can't clear it, so the wall fades there. Head and both hips, 8 times a second */
   S.edK=(S.edK||0)-dt;if(S.edK<=0){S.edK=.12;const Q=pcam.position,p=player.position,X=Q.x,Y=Q.y,Z=Q.z,hx=S.inVeh()?tx:p.x,hz=S.inVeh()?tz:p.z,l=Math.hypot(X-hx,Z-hz)||1,ox=(Z-hz)/l*.26,oz=-(X-hx)/l*.26;S.edge=!indoor&&S.hid(hx,hy,hz,X,Y,Z)+S.hid(hx+ox,hy-.55,hz+oz,X,Y,Z)+S.hid(hx-ox,hy-.55,hz-oz,X,Y,Z)>1?1:0}
   S.noRoom=(S.noRoom||0)+((indoor||(car.driving?cd<2.6:S.edge||cd<min-.4)?1:0)-(S.noRoom||0))*Math.min(1,dt*6);
   const cy=hy+(C[1]-hy)*S.pull;let px=tx+(cx-tx)*S.pull,pz=tz+(cz-tz)*S.pull;
   if(S.pt!==S.i){chase.y=cy;S.pt=S.i}chase.y+=(cy-chase.y)*Math.min(1,dt*(S.pull<.98?16:8));if(Math.abs(cy-chase.y)>20)chase.y=cy;
   if(!indoor){const o=S.offWall(px,chase.y,pz,.55);if(o){px+=o[0];pz+=o[1]}}
   pcam.up.set(0,1,0);pcam.position.set(px,chase.y,pz);dmgShake(pcam);{const q=Math.min(1,S.pull*1.25);pcam.lookAt(tx+(ax+sz*sh*.6-tx)*q,ty0,tz+(az0-sx*sh*.6-tz)*q)}
  }
  S.ty=ty;S.cutUpdate(dt,tx,ty,tz);
 },
 // Auto, the context camera, blended over ~0.9 s:
 //  on foot: streets / town = medium 52°, narrow lanes and alleys (walls close both sides) = high 66°, beach / sea / swimming = low 20°
 //  in any vehicle: follow chase (default) or straight-down top-down whose height grows with speed; C (or a tap on the camera button) toggles, saved
 dTop:(()=>{try{return localStorage.getItem('boracay.drivecam')==='top'}catch(_){return false}})(),
 inVeh(){return car.driving||!!(MODE&&!/kite|sunk/.test(MODE.name))},
 hTop:false,onHorse(){return !!(MODE&&MODE.name==='horse')},top(){return false},   /* no top-down camera anywhere (Kareem) */
 toggleDrive(){const S=CAMX;if(S.onHorse()){S.hTop=!S.hTop;toast(S.hTop?'Top-down camera':'Close follow camera',1.4);return}S.dTop=!S.dTop;try{localStorage.setItem('boracay.drivecam',S.dTop?'top':'follow')}catch(_){}toast(S.dTop?'Top-down camera · rises with speed':'Follow camera',1.4)},
 // the narrowest gap through the player: free metres either way along 4 axes, the smallest pair sum
 gap(x,z){let w=99;for(let k=0;k<4;k++){const a=k*Math.PI/4,cx=Math.cos(a),cz=Math.sin(a);let s=0;
   for(const sg of [1,-1]){let r=1;for(;r<=12;r++)if(blocked(x+cx*r*sg,z+cz*r*sg))break;s+=r}if(s<w)w=s}return w},
 zone(x,z){const S=CAMX;if(S.inVeh())return S.top()?4:3;
  if(MODE||SEA.sw||pAnim.pose==='swim')return 2;   // kites, wading, swimming
  if(x>-535&&x<-365&&z>1000&&z<1205&&roadTop(x,z)<-50)return 1;   // D'Mall's lanes
  const g=S.gap(x,z);if(g<(S.zc===1?10:7))return 1;   // hysteresis: in below 7 m, out above 10 m
  if(roadTop(x,z)>-50)return 0;
  for(const [dx,dz] of [[45,0],[-45,0],[0,45],[0,-45],[32,32],[-32,32],[32,-32],[-32,-32]])if(islandElev(x+dx,z+dz)<-.2)return 2;   // the sea is close: beach
  return 0},
 /* AUTO, the rule: slow (standing, creeping) = close; moving = the closest framing on the ladder whose line of sight to the
    player (head and chest) is not cut by a house. Each rung tries the straight-behind view first, then swings round a little
    (wider when slow, very little at driving speed) before it steps out to a higher, farther framing. Trees never count.
    It steps out after 0.25 s blocked (when moving it also checks where you will be in 0.45 s) and comes back in after 1.5 s clear
    (longer in a street that keeps cutting it, never within 1.2 s of its last move); level and yaw both blend, nothing snaps.
    As it steps out it mostly tilts up rather than backing off: a steeper look down from close by sees into a street better than a far one.
    Rows: pitch, distance, zoom-with-speed, shoulder offset, look height, look-ahead, fov factor. */
 AL:{foot:[[14,5.2,1/26,.75,.55,.4,1],[24,6.8,1/24,.45,.6,.6,1],[36,8,1/26,.2,.55,.75,1],[50,9.5,1/28,0,.35,.9,1],[64,11.5,1/30,0,.15,1,1]],
  skate:[[9,3.1,1/60,.3,.45,.5,1],[16,3.8,1/60,.2,.5,.6,1],[28,4.8,1/60,.1,.5,.7,1],[42,6.5,1/50,0,.4,.85,1],[60,9.5,1/40,0,.15,1,1]],/* skateboard: very close behind, low */
  horse:[[12,6.2,1/34,.25,1.1,.55,1],[18,7.2,1/32,.15,1,.65,1],[28,8.4,1/32,0,.8,.8,1],[42,10,1/36,0,.45,1,1],[58,12,1/38,0,.15,1,1]],/* horseCam: close behind the rider */
  veh:[[16,8.5,1/30,0,.6,1,1],[22,11,1/28,0,.7,1,1],[34,11.5,1/34,0,.55,1,1],[48,12.5,1/40,0,.35,1,1],[62,14,1/40,0,.15,1,1]]},
 aR:0,aL:0,aY:0,aYc:0,aSlow:1,aSlT:0,aK:0,aOut:0,aIn:0,aVeh:-1,aN:0,aSw:0,
 zp:{n:'Auto',yaw:'head',pitch:14,d:5.2,zk:1/26,sh:.75,lk:.55,ld:.4,fk:1,auto:1},
 /* can a camera on rung L, swung to yaw, see the player? two rays (head, chest) checked against the roofs every metre, with 30 cm to spare */
 aVis(tx,ty,tz,yaw,L,own){const S=CAMX;S.aN++;
  const d=L[1]*(1+S.sp*L[2])*chase.zoom*(S.spz||1),el=L[0]*Math.PI/180,h=Math.cos(el)*d,sx=Math.sin(yaw),sz=Math.cos(yaw),sh=L[3];
  const cx=tx+S.lx+sx*h+sz*sh,cz=tz+S.lz+sz*h-sx*sh;let cy=ty-.6+L[4]+Math.sin(el)*d;const rc=S.roofAt(cx,cz);if(rc>-1e8)cy=Math.max(cy,rc+1.2);
  for(const hy of [ty+.2,ty-.45]){const dx=tx-cx,dy=hy-cy,dz=tz-cz,dh=Math.hypot(dx,dz),n=Math.max(2,Math.ceil(dh/1));
   for(let i=1;i<n;i++){const f=i/n;if(dh*(1-f)<.9)break;const r=S.roofAt(cx+dx*f,cz+dz*f);if(r>cy+dy*f-.3&&!(own>-1e8&&Math.abs(r-own)<.01))return false}}
  return true},
 /* spz: the driving zoom. Speed (vs the ride's top speed), how straight you've been going and how built-up it is around you
    set how far up and back the chase camera sits: up to 2.3x on a fast open straight, back to 1x when slow, turning or in town */
 spz:1,drzK:0,drzB:0,drzS:0,
 drz(dt,tx,tz){const S=CAMX,on=car.driving&&car.spawned&&!MODE&&where==='island';if(!on){S.spz+=(1-S.spz)*Math.min(1,dt*2);return}
  S.drzK-=dt;if(S.drzK<=0){S.drzK=.3;let n=0;for(let i=0;i<12;i++){const a=i*Math.PI/6,r=i%2?12:20;if(pushOutB(tx+Math.sin(a)*r,tz+Math.cos(a)*r,1.5))n++}S.drzB+=(n/12-S.drzB)*.35}
  const yr=Math.abs(car.yr||0);S.drzS+=((yr<.12?1:0)-S.drzS)*Math.min(1,dt*(yr<.12?.5:2.5));
  const top=Math.max(8,(typeof VT!=="undefined"&&VT[car.type]&&VT[car.type].P&&VT[car.type].P.top)||22),sf=Math.max(0,Math.min(1,(Math.hypot(car.vx||0,car.vz||0)-top*.35)/(top*.55))),open=Math.max(0,Math.min(1,1-(S.drzB-.25)*1.8));
  const want=1+1.3*sf*sf*(3-2*sf)*open*S.drzS;S.spz+=(want-S.spz)*Math.min(1,dt*(want>S.spz?.45:1.1))},
 autoP(dt,tx,ty,tz,behind){const S=CAMX,sk=typeof MODE!=='undefined'&&MODE&&MODE.name==='skate',veh=S.inVeh()&&!sk,hr=S.onHorse(),LD=sk?S.AL.skate:hr?S.AL.horse:veh?S.AL.veh:S.AL.foot,q=S.zp,N=LD.length;
  if(S.oc!=null){S.ocTg=0;S.ocPT=0}
  if(S.aVeh!==+veh){if(S.aVeh>=0){S.aR=veh?1:0;S.aY=0}S.aVeh=+veh;S.aOut=S.aIn=0}
  /* slow or not: own speed, with a hold so a pause at a corner doesn't flip it */
  const v=Math.hypot(S.vx,S.vz),lo=veh?3:2.5,hi=veh?5:3.5;
  if(S.aSlow){if(v>hi){S.aSlT+=dt;if(S.aSlT>.25){S.aSlow=0;S.aSlT=0}}else S.aSlT=0}
  else{if(v<lo){S.aSlT+=dt;if(S.aSlT>.6){S.aSlow=1;S.aSlT=0}}else S.aSlT=0}
  const man=S.manT>0||gest||look;if(man){S.aY=0}
  S.aK-=dt;
  if(veh&&S.top()){S.aR=N-1;S.aY=0;S.aOut=S.aIn=0}
  else if(S.aK<=0){S.aK=.1;
   if(!ISL.ready||where!=='island'){S.aR=0;S.aY=0;S.aOut=S.aIn=0}
   else{const D=Math.PI/180,base=behind+chase.off,own=S.roofAt(tx,tz)>ty?S.roofAt(tx,tz):-1e9;
    const sw=man?[0]:S.aSlow?(veh?[25,50]:[25,50,80,120]):(veh?[15]:[25,50]),ys=[0];
    if(S.aY)ys.push(S.aY);for(const o of sw)ys.push(o*D,-o*D);
    const r0=veh&&!hr&&!S.aSlow?1:0;
    /* moving: the framing must also hold where you will be in 0.45 s, so it steps out before a corner, not after */
    const fx=tx+S.vx*.45,fz=tz+S.vz*.45,fut=!S.aSlow&&Math.hypot(S.vx,S.vz)>4,ok=(y,L)=>S.aVis(tx,ty,tz,y,L,own)&&(!fut||S.aVis(fx,ty,fz,y,L,-1e9));
    const curOK=S.aR>=r0&&ok(base+S.aY,LD[S.aR]);
    const NC=veh?N-1:N;let best=NC-1,by=0;   /* in a vehicle, a blocked view rises to a high follow view, not straight down */
    search:for(let r=r0;r<NC;r++){for(const y of ys)if(ok(base+y,LD[r])){best=r;by=y;break search}if(r>=S.aR&&curOK){best=S.aR;by=S.aY;break}}
    S.aDw=(S.aDw||0)+.1;
    if(!curOK){S.aIn=0;S.aOut+=.1;if(S.aOut>=.25||S.aR<r0){if(S.aR!==best||S.aY!==by){S.aSw++;S.aDw=0;if(best>S.aR)S.aHot=Math.min(3,(S.aHot||0)+1)}S.aR=best;S.aY=by;S.aOut=0}}
    else{S.aOut=0;if(best<S.aR||(best===S.aR&&Math.abs(by)<Math.abs(S.aY)-1e-6)){S.aIn+=.1;if(S.aIn>=1.5+(S.aHot||0)&&S.aDw>=1.2){S.aR=best;S.aY=by;S.aIn=0;S.aSw++;S.aDw=0}}else S.aIn=0}}}
  /* a street that keeps cutting the view in makes it wait longer before it comes back in (up to 4.5 s), cooling off over ~15 s */
  S.aHot=Math.max(0,(S.aHot||0)-dt*.2);
  /* blend: out quickly, in gently; yaw swings at about the old dodge's pace */
  const out=S.aR>S.aL;S.aL+=(S.aR-S.aL)*(1-Math.exp(-dt*(out?4.5:1.3)));if(Math.abs(S.aR-S.aL)<.002)S.aL=S.aR;
  S.aYc+=wrapA(S.aY-S.aYc)*Math.min(1,dt*(man?6:2.4));
  const i0=Math.min(N-1,Math.floor(S.aL)),i1=Math.min(N-1,i0+1),f=S.aL-i0,A=LD[i0],B=LD[i1],m=j=>A[j]+(B[j]-A[j])*f;
  const k=S.aInit?1-Math.exp(-dt*5):1;S.aInit=1;
  q.pitch+=(Math.min(86.5,m(0))-q.pitch)*k;q.d+=(m(1)-q.d)*k;q.zk+=(m(2)-q.zk)*k;q.sh+=(m(3)-q.sh)*k;q.lk+=(m(4)-q.lk)*k;q.ld+=(m(5)-q.ld)*k;q.fk+=(m(6)-q.fk)*k;
  q.auto=1;return q},
 /* the height of the house at a spot, its pitched roof included (garden walls don't count) */
 solidAt(x,z){if(!ISL.ready||where!=='island'||!ISL.grid)return -1e9;const L=ISL.grid.get(Math.floor(x/32)*100000+Math.floor(z/32));if(!L)return -1e9;let top=-1e9;
  for(const j of L){const B=ISL.bl[j];if(B.top===undefined||B.low||x<B.x0-.3||x>B.x1+.3||z<B.z0-.3||z>B.z1+.3)continue;const p=B.p,m=p.length/2;let c=false;
   for(let k=0,q=m-1;k<m;q=k++){const xi=p[2*k],zi=p[2*k+1],xj=p[2*q],zj=p[2*q+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}
   if(c){const h=B.top+(B.rise?B.rise*Math.max(0,1-Math.hypot(x-B.cx,z-B.cz)/B.rad):.3);if(h>top)top=h}}return top},
 /* how far a straight line from the head toward the camera runs before it meets a house (less a little, so the lens stays outside) */
 clear(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz)||1,n=Math.ceil((L+.7)/.45);
  for(let i=1;i<=n;i++){const d=i*.45,f=d/L;if(CAMX.solidAt(ax+dx*f,az+dz*f)>ay+dy*f-.25)return Math.max(.3,d-.95)}return L},
 /* 1 when a house stands anywhere on the line, checked every 20 cm near the player */
 hid(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz)||1;for(let d=.2;d<L-.3;d+=d<5?.2:.4){const f=d/L;if(CAMX.solidAt(ax+dx*f,az+dz*f)>ay+dy*f)return 1}return 0},
 /* push the lens off a wall it would otherwise be touching */
 offWall(x,y,z,r){if(!ISL.ready||where!=='island'||!ISL.grid)return null;const cx=Math.floor(x/32),cz=Math.floor(z/32);let bx=0,bz=0,bd=r;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=ISL.grid.get((cx+a)*100000+cz+b);if(!L)continue;for(const j of L){const B=ISL.bl[j];if(B.top===undefined||B.low||y>B.top+.4||x<B.x0-r||x>B.x1+r||z<B.z0-r||z>B.z1+r)continue;
    const p=B.p,n=p.length/2;for(let k=0,q=n-1;k<n;q=k++){const ex=p[2*q]-p[2*k],ez=p[2*q+1]-p[2*k+1],t=Math.max(0,Math.min(1,((x-p[2*k])*ex+(z-p[2*k+1])*ez)/(ex*ex+ez*ez||1))),qx=x-p[2*k]-ex*t,qz=z-p[2*k+1]-ez*t,d=Math.hypot(qx,qz);if(d<bd&&d>1e-3){bd=d;bx=qx/d*(r-d);bz=qz/d*(r-d)}}}}
  return bd<r?[bx,bz]:null},
 roofAt(x,z){if(!ISL.ready||where!=='island'||!ISL.grid)return -1e9;const L=ISL.grid.get(Math.floor(x/32)*100000+Math.floor(z/32));if(!L)return -1e9;let top=-1e9;
  for(const j of L){const B=ISL.bl[j];if(B.top===undefined||B.low||B.top<=top||x<B.x0||x>B.x1||z<B.z0||z>B.z1)continue;const p=B.p,m=p.length/2;let c=false;
   for(let k=0,q=m-1;k<m;q=k++){const xi=p[2*k],zi=p[2*k+1],xj=p[2*q],zj=p[2*q+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}if(c)top=B.top}return top},
 // ---- see-through: anything nearer the camera than the player, above his feet and inside a screen circle round him is dithered to ~20%
 cutUpdate(dt,tx,ty,tz){
  const S=CAMX,c=S.cut;pcam.updateMatrixWorld();pcam.matrixWorldInverse.copy(pcam.matrixWorld).invert();c.W.value.copy(pcam.matrixWorld);
  const v=S._v||(S._v=new THREE.Vector3());v.set(tx,ty-.5,tz).applyMatrix4(pcam.matrixWorldInverse);const depth=-v.z;
  v.set(tx,ty-.5,tz).project(pcam);const W=R.domElement.width,H=R.domElement.height,rW=car.driving?9:7;
  const rp=rW*H/(2*Math.tan(pcam.fov*Math.PI/360)*Math.max(1,depth));
  const flyIn=typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<INTRO.dur;if(flyIn)S.cutAmt=0;
  S.cutAmt+=((camMode==='chase'&&!flyIn&&!(typeof TOPV!=='undefined'&&TOPV.k>.4)?1:0)-S.cutAmt)*Math.min(1,dt*4);   /* no see-through hole in the top-down view */
  const under=S.roofAt(tx,tz)>ty+.6;S.under+=((under?1:0)-(S.under||0))*Math.min(1,dt*5);
  c.P.value.set((v.x+1)/2*W,(v.y+1)/2*H,Math.max(22,rp*(1.25+1.6*(S.under||0))),S.cutAmt);
  /* 2.35 (bug #48): trees and houses you drive past stay solid; on a ride only a roof right overhead still opens up */
  if(car.driving)c.P.value.w*=S.under||0;
  c.PB.value.copy(c.P.value);c.PB.value.w*=S.top2?1:Math.max(S.noRoom||0,S.under||0);   /* the walls of the houses: only when there is no room */
  c.Y.value.set(depth-(car.driving?2.6:1.1),ty-(car.driving?1.3:1.5)+.35);
  S.cutScanT-=dt;if(S.cutScanT<=0){S.cutScanT=1.5;S.cutScan()}
 },
 cutScan(){const S=CAMX;
  if(typeof P3D!=='undefined'&&P3D.meshes)for(const m of P3D.meshes){m.userData.noCut=1;if(m.children)m.traverse(q=>q.userData.noCut=1)}
  if(typeof POLICE!=='undefined'&&POLICE.mesh)POLICE.mesh.userData.noCut=1;if(typeof DOG!=='undefined'&&DOG.mesh)DOG.mesh.userData.noCut=1;
  scene.traverse(o=>{if(!(o.isMesh||o.isInstancedMesh||o.isLineSegments)||o.userData.noCut||o.material&&o.material.isShaderMaterial)return;
   /* only tall things go see-through (tree foliage, tall buildings): people, cars and small props always stay solid */
   {const g=o.geometry;if(g){if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox,ws=new THREE.Vector3();o.getWorldScale(ws);let raised=false;try{const wb=S._wb||(S._wb=new THREE.Box3());wb.copy(bb).applyMatrix4(o.matrixWorld);const cx=(wb.min.x+wb.max.x)/2,cz=(wb.min.z+wb.max.z)/2;raised=wb.min.y>Math.max(0,heightAt(cx,cz))+2.2&&wb.max.y<60&&!o.isInstancedMesh&&!o.isLineSegments}catch(_){}   /* a roof or canopy over the player's head */
    if(!o.userData.tall&&(!raised&&((bb.max.y-bb.min.y)*Math.abs(ws.y)<3.5||Math.max((bb.max.x-bb.min.x)*Math.abs(ws.x),(bb.max.z-bb.min.z)*Math.abs(ws.z))>70)||o.isSkinnedMesh||o.isInstancedMesh&&o.count>40&&!(bb.max.y-bb.min.y>=4&&bb.max.x-bb.min.x>=3.5&&bb.max.z-bb.min.z>=3.5))){o.userData.noCut=1;return}
    const bigB=o.userData.tall||(bb.max.y-bb.min.y)*Math.abs(ws.y)>=4.5&&Math.max((bb.max.x-bb.min.x)*Math.abs(ws.x),(bb.max.z-bb.min.z)*Math.abs(ws.z))>=12&&!o.parent?.isGroup||o.isInstancedMesh&&bb.max.y-bb.min.y>=4&&bb.max.x-bb.min.x>=3.5&&bb.max.z-bb.min.z>=3.5;   /* a building (the jetty terminal), or one of D'Mall's thatched fronts */
    if((raised||bigB)&&!Array.isArray(o.material)&&o.material&&o.material.userData.noCut){const CM=S.cm||(S.cm=new Map());let c=CM.get(o.material);if(!c){c=o.material.clone();c.userData={};CM.set(o.material,c)}o.material=c}   /* a roof built from the shared never-cut kit material gets its own see-through copy */   /* ground, sea, sand, roads and big instanced sets are never cut away */}}
   {const W=S.csW||(S.csW=new WeakMap());if(W.get(o)===o.material)return;W.set(o,o.material)}   /* each mesh once (until its material changes) */for(const m of [].concat(o.material))S.cutMat(m)})},
 cutMat(m){
  if(!m||m.userData.cut||m.userData.noCut||!(m.isLineBasicMaterial||m.isMeshToonMaterial||m.isMeshBasicMaterial||m.isMeshLambertMaterial||m.isMeshStandardMaterial||m.isMeshPhongMaterial))return;
  m.userData.cut=1;CAMX.cutN++;const prev=m.onBeforeCompile,pk=m.customProgramCacheKey.bind(m),U=CAMX.cut,ps=prev?String(prev):'';
  m.onBeforeCompile=function(s,r){if(prev)prev.call(this,s,r);
   if(s.vertexShader.indexOf('#include <project_vertex>')<0||s.fragmentShader.indexOf('#include <clipping_planes_fragment>')<0)return;
   s.uniforms.uCutP=m.userData.wall?U.PB:U.P;s.uniforms.uCutY=U.Y;s.uniforms.uCutW=U.W;
   s.vertexShader='uniform mat4 uCutW;varying float vCutD;varying float vCutY;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvCutD=-mvPosition.z;vCutY=(uCutW*mvPosition).y;');
   s.fragmentShader='uniform vec4 uCutP;uniform vec2 uCutY;varying float vCutD;varying float vCutY;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',
    'if(uCutP.w>.01&&vCutD<uCutY.x+.5){vec2 cd=(gl_FragCoord.xy-uCutP.xy)/uCutP.z;cd.y*=.8;float cq=length(cd);'+
    'float hole=(1.-smoothstep(.55,1.15,cq))*smoothstep(-.5,1.2,uCutY.x-vCutD)*smoothstep(-.2,.5,vCutY-uCutY.y);float nr=1.-smoothstep(1.,4.,vCutD);'+
    'float ca=mix(1.,1.-max(hole*.96,nr*.85),uCutP.w);vec2 bq=floor(gl_FragCoord.xy);vec2 b1=floor(bq*.5);float bay=fract(b1.x*.5+b1.y*b1.y*.75)*.25+fract(bq.x*.5+bq.y*bq.y*.75);'+
    'if(bay+.0625>ca+.0001)discard;}\n#include <clipping_planes_fragment>')};
  m.customProgramCacheKey=()=>'cut|'+pk()+'|'+ps;m.needsUpdate=true}
};
//@@ 1530 COPCAM, COMBAT
/* COMBAT: police after you (Heat) and a gun out, on foot: a low top-down view that holds its bearing (no swinging), and
   a press of the right thumb (or a click) on the screen fires that way, at the officer nearest the spot, whichever way you
   are running; hold to keep firing */
/* COPCAM: officers who have fired at you in the last 4 s (within 45 m). While there are any and you are on foot, the camera
   swings round to the far side of you from them and pulls back, so you and the shooters are in the same shot */
var COPCAM={L:new Map(),
 shot(c){this.L.set(c,t);try{if(STORY.on&&STORY.les)STORY.les.shotAt=1}catch(e){}},
 frame(px,pz){let sx=0,sz=0,n=0,far=0;for(const [c,tt] of this.L){if(t-tt>4||c.dead||c.st==='down'){this.L.delete(c);continue}const d=Math.hypot(c.x-px,c.z-pz);if(d>45)continue;sx+=c.x;sz+=c.z;n++;far=Math.max(far,d)}
  return n?{x:sx/n,z:sz/n,far}:null}};
var COMBAT={on:false,skip:false,a:0,aim:null,P:{n:'Gunfight',pitch:66,d:15,yaw:'fixed',a:0,zk:0,ld:.25},ray:null,
 want(){if(CRIME.heat<=0)this.skip=false;return !this.skip&&typeof WEAPONS!=='undefined'&&FIGHT.w>0&&WEAPONS[FIGHT.w].k==='gun'&&CRIME.heat>0&&!car.driving&&!MODE&&where==='island'&&!CRIME.state&&camMode==='chase'},
 near(g){for(const a of FIGHT.actors)if(a.st!=='down'&&a.hp>0&&Math.hypot(a.x-g.x,a.z-g.z)<6)return true;if(typeof POLICE!=='undefined')for(const c of POLICE.cops)if(c.hp>0&&Math.hypot(c.x-g.x,c.z-g.z)<6)return true;return false},
 ground(cx,cy){const r=cv.getBoundingClientRect(),v=new THREE.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1);this.ray=this.ray||new THREE.Raycaster();this.ray.setFromCamera(v,pcam);
  const o=this.ray.ray.origin,d=this.ray.ray.direction,py=player.position.y+1;if(Math.abs(d.y)<1e-3)return null;const k=(py-o.y)/d.y;if(k<0)return null;return{x:o.x+d.x*k,z:o.z+d.z*k}},
 step(dt){const w=this.want()&&!(typeof FPV!=='undefined'&&FPV&&FPV.on);if(w&&!this.on){this.on=true;this.a=CAMX.az||az;toast('Gunfight view: '+(APP?'press':'click')+' on an officer to shoot that way',2.4)}else if(!w&&this.on){this.on=false;this.aim=null}
  if(!this.on||!this.aim||FIGHT.cd>0||FIGHT.downT>0)return;const p=player.position,A=this.aim;let tx=A.x,tz=A.z,bd=5;
  for(const a of FIGHT.actors)if(a.st!=='down'&&a.hp>0){const e=Math.hypot(a.x-A.x,a.z-A.z);if(e<bd){bd=e;tx=a.x;tz=a.z}}
  pAnim.head=Math.atan2(tx-p.x,tz-p.z);attack()}};
//@@ 1740 VIEW, cam, pcam, camMode, chase, CAM_PH, camLabel, camPhone, timer, camCycle

// ---------- camera ----------
let VIEW=48;
const cam=new THREE.OrthographicCamera(-VIEW*16/9/2,VIEW*16/9/2,VIEW/2,-VIEW/2,1,2000);
// third-person chase camera: sits behind and above the car or the walker
const pcam=new THREE.PerspectiveCamera(60,16/9,0.4,760);
let camMode='chase';const chase={off:0,zoom:1,d:12,y:0,walkBehind:0,top:true,th:30,sp:0};
// C / CAM: top-down (the default, north up, rising with speed) -> chase behind -> island map
// phone CAM button: on foot a tap steps through a short list of views (Auto, low chase, high, top-down, close shoulder);
// in a vehicle it swaps follow <-> top-down; a long press is the map. The button shows the current view's name.
const CAM_PH=[[0,'AUTO'],[6,'LOW'],[7,'CLOSE']];   /* HIGH removed (Kareem) */
function camLabel(){const b=document.getElementById('tCam');if(!b)return;if(camMode==='chase'&&!CAMX.inVeh()&&CAMX.i===3)CAMX.set(6,true);let t='MAP';if(camMode==='chase'){if(CAMX.inVeh()&&CAMX.i===0)t=CAMX.top()?'TOP':'FOLLOW';else{const e=CAM_PH.find(q=>q[0]===CAMX.i);t=e?e[1]:'VIEW '+(CAMX.i+1)}}
 const sp=b.querySelector('span');if(sp&&sp.textContent!==t)sp.textContent=t}
function camPhone(){if(COMBAT.on){COMBAT.skip=true;COMBAT.on=false;COMBAT.aim=null;CAMX.set(CAMX.i,true);toast('Camera · '+CAMX.P[CAMX.i].n.replace(/:.*/,''),1.3);camLabel();return}
 if(camMode!=='chase'){setCamMode('chase');CAMX.set(6,true);toast('Low camera',1.2)}
 else{const k=CAM_PH.findIndex(q=>q[0]===CAMX.i),n=CAM_PH[(k+1)%CAM_PH.length];CAMX.set(n[0],true);toast('Camera · '+CAMX.P[n[0]].n.replace(/:.*/,''),1.3)}
 camLabel()}
setInterval(()=>{try{camLabel()}catch(_){}},400);
function camCycle(){if(camMode!=='chase'){setCamMode('chase');CAMX.set(6,true);toast('Low camera',1.2)}else if(CAMX.i!==6){CAMX.set(6,true);toast('Low camera',1.2)}else{setCamMode('map');toast('Map',1)}}   // C: in a vehicle follow <-> top-down; on foot Auto <-> map; V cycles every preset
//@@ 1760 curCam, setCamMode, setView, wrapA, camBlock, az, tAz, camReady, EL, DIST, placeT, focus
const curCam=()=>camMode==='chase'?pcam:cam;
function setCamMode(m){if(m==='map'&&camMode!=='map')tAz=az+wrapA(tAz-az);camMode=m;scene.fog.near=m==='chase'?260:1e5;scene.fog.far=m==='chase'?720:2e5;setView(VIEW);const b=document.getElementById('tCam');if(b)b.classList.toggle('on',m==='map')}
function setView(v){VIEW=Math.max(18,Math.min(160,v));Object.assign(cam,{left:-VIEW*ASPECT/2,right:VIEW*ASPECT/2,top:VIEW/2,bottom:-VIEW/2});cam.updateProjectionMatrix();
 const s=camMode==='chase'?76:VIEW*1.15;Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:1,far:600});sun.shadow.camera.updateProjectionMatrix()}
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
function camBlock(tx,ty,tz,cx,cy,cz){   // fraction of the way to the camera that is clear of buildings
 if(!ISL.ready||where!=='island')return 1;const n=14;
 for(let i=1;i<=n;i++){const f=i/n,x=tx+(cx-tx)*f,z=tz+(cz-tz)*f,y=ty+(cy-ty)*f,L=ISL.grid.get(Math.floor(x/32)*100000+Math.floor(z/32));if(!L)continue;
  for(const j of L){const B=ISL.bl[j];if(B.top===undefined||B.low||y>B.top+.5||x<B.x0||x>B.x1||z<B.z0||z>B.z1)continue;
   const p=B.p,m=p.length/2;let c=false;for(let k=0,q=m-1;k<m;q=k++){const xi=p[2*k],zi=p[2*k+1],xj=p[2*q],zj=p[2*q+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}
   if(c)return Math.max(.12,(i-1.6)/n)}}
 return 1}
let az=Math.PI/4+0.25,tAz=az;var camReady=true;const EL=0.78,DIST=400;let placeT=0;   // az sits on the snapAz grid: 0.25 + k·45°
const focus=new THREE.Vector3().copy(player.position);
//@@ 2060 TOPV, FPV
/* zoom right out and the follow camera tips over into a straight-down view, handy in narrow alleys */
var TOPV={k:0,ZMAX:3.4,
 cam(dt,tx,ty,tz){if(typeof chase==='undefined'||camMode!=='chase'||where!=='island'||MODE&&MODE.name!=='horse'||(typeof ATTRACT!=='undefined'&&ATTRACT.on))return void(this.k=0);
  const want=Math.max(0,Math.min(1,(chase.zoom-1.15)/.9));this.k+=(want-this.k)*Math.min(1,dt*4);const k=this.k*this.k*(3-2*this.k);if(k<.01)return;
  const p=pcam.position,dx=p.x-tx,dz=p.z-tz,dh=Math.hypot(dx,dz)||1,H=8+chase.zoom*8,back=Math.max(H*.18,(1-k)*dh);
  const gx=tx+dx/dh*back,gz=tz+dz/dh*back,gy=ty+H;p.set(p.x+(gx-p.x)*k,p.y+(gy-p.y)*k,p.z+(gz-p.z)*k);pcam.lookAt(tx,ty,tz)}};
/* 2.36 (Kareem: "Can we add a first-person view?"): through your own eyes. The VIEW button (or V) swaps, and the choice is kept.
   On foot the eyes are in your head: the thumb forward and back walks, sideways turns you; a tap still walks you there and you look
   where you are going. Driving, the eyes are at the driver's seat, or just past the windscreen in anything with a closed cab, and they
   pitch and roll with the ride. Dialogues, cutscenes, arrests, boats, horses and lying down keep their own cameras: it blends out and
   back by itself. What is closer than 40 cm is not drawn, so your own head is never in the way */
var FPV={on:false,k:0,yaw:0,hand:0,ey:new Map(),p:new THREE.Vector3(),d:new THREE.Vector3(),v:new THREE.Vector3(),q:new THREE.Quaternion(),q2:new THREE.Quaternion(),
 init(){try{this.on=localStorage.getItem('boracay.fpv')==='1'}catch(e){}const b=this.b=document.createElement('button');b.id='fpvBtn';
  b.style.cssText='position:absolute;left:8px;top:calc(env(safe-area-inset-top,0px) + 134px);z-index:59;font:900 11px system-ui;min-height:34px;padding:5px 8px;border:2px solid #1b1622;border-radius:10px;background:#fff;color:#1b1622;box-shadow:2px 2px 0 #1b1622;opacity:.8;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';
  const stop=e=>{e.stopPropagation();if(e.cancelable)e.preventDefault()};b.addEventListener('pointerdown',e=>{stop(e);this.set(!this.on)});
  for(const ev of['pointerup','touchstart','touchend','mousedown','mouseup','click','contextmenu'])b.addEventListener(ev,stop);(document.getElementById('frame')||document.body).appendChild(b);this.lab()},
 lab(){this.b.textContent='\u{1F441} VIEW';this.b.style.background=this.on?'#ffd34d':'#fff';this.b.setAttribute('aria-label',this.on?'First-person view is on':'First-person view is off')},
 set(on){this.on=on;try{localStorage.setItem('boracay.fpv',on?'1':'0')}catch(e){}this.lab();toast(on?(this.ok()?'First-person view':'First-person view: on foot and driving'):'Third-person view',1.4);chase.off=0},
 /* when it can be used at all */
 ok(){return camMode==='chase'&&where==='island'&&!MODE&&!CRIME.state&&!(FIGHT.downT>0)&&!STORY.dying&&!ORB.on&&!(typeof LOUNGE!=='undefined'&&LOUNGE.lie)&&!(typeof SNIPE!=='undefined'&&SNIPE.on)&&!(typeof ATTRACT!=='undefined'&&ATTRACT.on)&&!(typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<INTRO.dur)},
 act(){return this.k>.5},
 /* the driver's eyes in the body's own frame (x ahead, y up, z right). A closed cab: just past the furthest bit of windscreen in front of the face */
 eye(){const T=VT[car.type];let e=this.ey.get(car.type);if(e)return e;const two=T.wh.length<3,open=two||TRIKES[car.type]||/ATV|pedicab/.test(T.n);e=[T.seat[0]+(two?-.06:.1),T.seat[1]+(two?.78:.74)-T.rideH,T.seat[2]];
  const m=car.body.children[0];if(!open&&m&&m.isMesh){const R=new THREE.Raycaster(),g=new THREE.Mesh(m.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));g.position.copy(m.position);g.updateMatrixWorld(true);let far=-9;
   for(const dy of[.12,0,-.14,-.28]){R.set(new THREE.Vector3(e[0],e[1]+dy,e[2]),new THREE.Vector3(1,0,0));R.far=3.2;for(const h of R.intersectObject(g))far=Math.max(far,h.point.x)}g.material.dispose();if(far>-9)e[0]=Math.max(e[0],far-.34)}
  this.ey.set(car.type,e);return e},
 cam(dt,behind){const S=CAMX,go=this.on&&this.ok();if(!go&&this.k<=0){this.hand=0;return}
  const k0=this.k;this.k=go?Math.min(1,this.k+dt*3.2):Math.max(0,this.k-dt*3.2);const e=this.k*this.k*(3-2*this.k),P=this.p,D=this.d,V=this.v,want=behind+chase.off;
  if(k0<=0||(!!car.driving)!==this.wasD)this.yaw=k0<=0?S.az:this.yaw;this.wasD=!!car.driving;
  this.yaw+=wrapA(want-this.yaw)*(1-Math.exp(-dt*(car.driving?11:this.hand?30:7)));
  const sx=-Math.sin(this.yaw),sz=-Math.cos(this.yaw);
  if(car.driving&&car.spawned){const a=this.eye();car.body.updateWorldMatrix(true,false);P.set(a[0],a[1],a[2]).applyMatrix4(car.body.matrixWorld);V.set(1,0,0).transformDirection(car.body.matrixWorld);this.sl=(this.sl||0)+(Math.max(-.5,Math.min(.5,V.y))-(this.sl||0))*Math.min(1,dt*9);D.set(sx,this.sl-(VT[car.type].wh.length<3||VT[car.type].n==='ATV'?.24:.09),sz)}
  else{const p=player.position,sw=SEA.sw,h=sw?.42:1.62+(pAnim.walk?Math.sin(bob*2)*.022:0);this.hy=this.hy==null||k0<=0?h:this.hy+(h-this.hy)*Math.min(1,dt*(sw?5:14));P.set(p.x+sx*(sw?1.1:.06),p.y+this.hy,p.z+sz*(sw?1.1:.06));D.set(sx,-.1,sz);this.sl=0}
  /* the view itself, blended from the follow camera */
  this.q.copy(pcam.quaternion);V.copy(pcam.position);pcam.up.set(0,1,0);pcam.position.copy(P);dmgShake(pcam);P.copy(pcam.position);pcam.lookAt(P.x+D.x,P.y+D.y,P.z+D.z);
  if(e<1){this.q2.copy(pcam.quaternion);pcam.quaternion.copy(this.q).slerp(this.q2,e);pcam.position.lerpVectors(V,P,e)}
  pcam.fov+=((car.driving?74:78)-pcam.fov)*e;pcam.updateProjectionMatrix();
  if(this.k>.5){az=S.az=this.yaw;MV.az=this.yaw;S.cut.P.value.w=S.cut.PB.value.w=0;chase.y=pcam.position.y}
  /* the pointer that floats over your head moves in front of you */
  if(typeof LV2!=='undefined'&&LV2.wayA){const A=LV2.wayA;if(A.visible&&e>.5){A.position.set(P.x+sx*3.4,P.y+.95,P.z+sz*3.4);A.scale.setScalar(.6)}else A.scale.setScalar(1)}
  if(WP.arrow&&WP.arrow.visible&&e>.5)WP.arrow.scale.multiplyScalar(car.driving?.62:.8)}};
try{FPV.init()}catch(e){console.warn('fpv',e)}
