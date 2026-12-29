// The seaplane and the parachute.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0760 s3PlaneGeo
function s3PlaneGeo(){return kit([[B(7.6,1.25,1.25),'#f4f4f0',[0,1.6,0]],[B(7.7,.3,1.27),'#2f6fa8',[0,1.45,0]],[B(1.3,.9,1),'#9fd0ea',[2.2,2.2,0]],[B(1.7,.12,11.5),'#f4f4f0',[1.4,2.4,0]],[B(1.71,.13,.6),'#e8372c',[1.4,2.42,5.5]],[B(1.71,.13,.6),'#e8372c',[1.4,2.42,-5.5]],
  [B(1.1,1.5,.1),'#f4f4f0',[-3.6,2.6,0]],[B(.9,.1,3.4),'#f4f4f0',[-3.6,1.9,0]],[B(.18,1.8,.18),'#2b2d33',[3.9,1.6,0]],
  [B(5.6,.5,.5),'#e8e2d0',[.2,-.25,1.35]],[B(5.6,.5,.5),'#e8e2d0',[.2,-.25,-1.35]],[B(.12,1.5,.12),'#9a9a9a',[1.4,.6,1.2]],[B(.12,1.5,.12),'#9a9a9a',[-.8,.6,1.2]],[B(.12,1.5,.12),'#9a9a9a',[1.4,.6,-1.2]],[B(.12,1.5,.12),'#9a9a9a',[-.8,.6,-1.2]]])}
//@@ 0780 s3PlaneHint, s3PlaneUse, s3PlaneExit, s3Fuel, s3Fly, S3X, s3Stall, s3Fly2, CH, chuteMesh, s3Eject, …
// ---- the seaplane
function s3PlaneHint(){const P=S3.pl;if(!P||P.st==='crashed'||P.st==='ai'||MODE||car.driving)return'';const p=player.position;return Math.hypot(p.x-P.x,p.z-P.z)<8?((usedTouch||APP)?'Tap':'Press E')+' to take the seaplane':''}
function s3PlaneUse(){const P=S3.pl;if(!P||P.st==='crashed'||P.st==='ai'||MODE||car.driving)return false;const p=player.position;if(Math.hypot(p.x-P.x,p.z-P.z)>=8)return false;
 P.st='player';P.thr=0;SEA.sw=false;player.visible=false;pAnim.walk=false;if(CRIME.cash>=20000){addCash(-20000);toast('Plane chartered: ₱20,000. No Heat',2.4)}else if(!(typeof TESTKIT!=='undefined'&&TESTKIT.on)){setHeat(Math.max(CRIME.heat,3));crime('theft',P.x,P.z)}if(typeof SCORE!=='undefined'){SCORE.cars++;SCORE.carV+=30000}
 MODE={name:'plane',focus:new THREE.Vector3(P.x,P.y+1.5,P.z),yaw:P.yaw,camD:24,camH:8,speed:0,hint:'',step:s3PlaneStep,exit:s3PlaneExit};s3Fuel(true);toast((APP||usedTouch)?'Seaplane: hold POWER to take off · stick steers, down climbs, up dives':'Seaplane: W/S power · A/D turn · Shift climb · Space dive · E eject',3.5);return true}
function s3PlaneExit(force){const P=S3.pl;if(!force&&!P.water&&!P.gnd){s3Eject(P);return}if(!force&&P.spd>3){toast('Slow down first',1.2);return}
 MODE=null;player.visible=true;P.st=(!P.water&&!P.gnd)?'ejected':'idle';P.thr=0;s3Fuel(false);s3Stall(false);if(force)return;const c=Math.cos(P.yaw),s=Math.sin(P.yaw);
 if(P.gnd){const f=findClear(P.x-s*3,P.z-c*3,12)||[P.x-s*3,P.z-c*3];player.position.set(f[0],heightAt(f[0],f[1]),f[1]);return}player.position.set(P.x-s*3,0,P.z-c*3);SEA.sw=true}
function s3Fuel(show){let el=document.getElementById('fuel');if(!el){el=document.createElement('div');el.id='fuel';el.style.cssText='position:absolute;left:60px;top:52px;z-index:6;padding:4px 8px;border-radius:6px;background:rgba(27,22,34,.8);color:#fffaf0;font:700 12px system-ui;display:none';(document.getElementById('frame')||document.body).appendChild(el)}
 el.style.display=show?'block':'none';S3.fuelEl=el}
// shared flight model for the plane; I = {thr (0..1), turn (-1..1, + = right), dive}
function s3Fly(P,I,dt){if(P.st==='ejected'&&!P.water)return s3Fly2(P,I,dt);/* plane3: you fly the forgiving arcade model, not plane2 */const fuel=P.fuel>0&&!(P.st==='player'&&P.engOff);P.thr+=((fuel?I.thr:0)-P.thr)*Math.min(1,dt*1.5);
 const tgt=P.thr*(P.water?30:52);P.spd+=Math.max(-5*dt,Math.min((P.water?5:7)*dt,tgt-P.spd));if(!fuel&&!P.water)P.spd=Math.max(P.spd,20);
 if(P.st==='player'||P.st==='ai'){P.fuel-=dt*(P.water?(P.spd>2?.15:0):1)}
 const tr=P.water?.6*Math.min(1,P.spd/6):.75;P.yaw=wrapA(P.yaw-I.turn*tr*dt);P.roll+=((P.water?0:I.turn*.55)-P.roll)*Math.min(1,dt*3);
 const gnd=Math.max(0,islandH(P.x,P.z)),roof=CAMX&&CAMX.roofAt?CAMX.roofAt(P.x,P.z):0;
 if(P.water){if(P.spd>24&&!I.dive){P.water=false;P.vy=3}else P.vy=0}
 else{const pl=P.st==='player';let want;
  if(pl){P.stall=0;/* plane3: stick released = level flight; stick down climbs, up dives; mild stall below 16 m/s (nose drops, recovers); engine off = a gentle glide */
   const pu=+I.pull||0,dv=+I.dive||0;want=pu*7-dv*8+(P.y<12&&!dv?2.5:0);if(P.spd<16)want=Math.min(want,-4);if(!fuel)want=Math.min(want-2.5,pu?-1.2:-2.5);
   if(!fuel&&!P.water)P.spd=Math.max(P.spd-dt*.4,20)}
  else want=I.dive?-9:!fuel?-3.5:P.spd<18?-7:Math.max(-4,Math.min(8,(P.spd-22)*.5+(P.y<25?3:0)))+(I.climb||0);P.vy+=(want-P.vy)*Math.min(1,dt*1.5);
  if(P.y>220)P.vy=Math.min(P.vy,0)}
 P.x+=Math.cos(P.yaw)*P.spd*dt;P.z-=Math.sin(P.yaw)*P.spd*dt;P.y=Math.max(0,P.y+P.vy*dt);
 P.pitch+=((P.water?0:Math.atan(P.vy/Math.max(8,P.spd)))-P.pitch)*Math.min(1,dt*3);
 const over=islandElev(P.x,P.z)>.15;
 if(!P.water){if(P.y<=gnd+.6&&over||roof>0&&P.y<roof)return s3Crash(P);if(P.y<=.05&&!over){if(P.vy<-(P.st==='player'?11:5)||Math.abs(P.roll)>(P.st==='player'?.95:.45))return s3Crash(P);/* plane3: a wide landing window on water */P.water=true;P.y=0;P.vy=0;seaSplash(P.x,P.z,14,2)}}
 else if(over&&gnd>.4)return s3Crash(P);
 P.g.position.set(P.x,P.water?seaWave(P.x,P.z)-.1:P.y,P.z);P.g.rotation.set(P.roll,P.yaw,P.pitch,'YXZ');P.g.rotation.order='YXZ';P.pr.rotation.x+=dt*P.thr*60;
 if(P.water&&P.spd>4&&Math.random()<dt*10)seaFx(SEA_FX.disc,P.x-Math.cos(P.yaw)*3,.07,P.z+Math.sin(P.yaw)*3,0,0,0,1.5,1,5);return true}
/* ---- plane2: a proper (still arcade) flight model for the player's seaplane, stalls, an engine you can kill, eject and a parachute ----
   Lift = c * V^2 * CL(angle of attack); past the critical angle (or below stall speed) the wing stalls: the nose drops, a wing drops,
   the horn sounds and STALL shows, until the nose is down and the speed is back. Engine off: no thrust and no prop wash over the wing
   (lift x0.6): it glides only by diving, and sinks fast. Banking tilts the lift: turns need speed and cost height. Land on water, or on
   flat ground at a gentle sink. E / EJECT in the air fires you out; the chute opens after about a second (or on E / OPEN CHUTE). */
var S3X={ac:null,g:null,lab:null,zw:false};
function s3Stall(on){
 if(!S3X.lab){const d=document.createElement('div');d.id='stallLab';d.textContent='STALL';d.style.cssText='position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:7;padding:4px 16px;border:3px solid #1b1622;border-radius:10px;background:#e8372c;color:#fffaf0;font:900 clamp(22px,5vw,40px) system-ui;letter-spacing:.08em;display:none;pointer-events:none;box-shadow:3px 4px 0 rgba(0,0,0,.35)';(document.getElementById('frame')||document.body).appendChild(d);S3X.lab=d}
 S3X.lab.style.display=on?'block':'none';if(on)S3X.lab.style.opacity=(performance.now()/250|0)%2?'1':'.55';
 try{if(on&&!S3X.ac){const AC=window.AudioContext||window.webkitAudioContext;if(AC){const c=S3X.ac=new AC(),o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain(),m=c.createGain();
   o.type='square';o.frequency.value=520;l.type='square';l.frequency.value=5;lg.gain.value=.5;m.gain.value=.5;l.connect(lg);lg.connect(m.gain);o.connect(m);m.connect(g);g.gain.value=0;g.connect(c.destination);o.start();l.start();S3X.g=g}}
  if(S3X.g){const mute=typeof SFX!=='undefined'&&SFX.on===false;S3X.g.gain.value=on&&!mute?.05:0;if(on&&S3X.ac.state==='suspended')S3X.ac.resume()}}catch(e){}}
function s3Fly2(P,I,dt){
 const G=9.8,fuel=P.fuel>0,eng=fuel&&!P.engOff,c=.0207,aCrit=.27;
 P.thr+=((eng?I.thr:0)-P.thr)*Math.min(1,dt*1.5);if(P.st==='player')P.fuel-=dt*(.25+P.thr*.9);
 const over=islandElev(P.x,P.z)>.15,gnd=Math.max(0,islandH(P.x,P.z));
 if(P.gnd){/* rolling on the ground: floats on sand or road; throttle to take off at 24 m/s */
  P.roll*=1-Math.min(1,dt*6);P.pitch*=1-Math.min(1,dt*6);P.vy=0;P.stall=0;
  P.spd=Math.max(0,P.spd+((eng?P.thr*9:0)-.012*P.spd*P.spd-(P.thr<.05?4:1.2))*dt);
  P.yaw=wrapA(P.yaw-I.turn*.6*Math.min(1,P.spd/6)*dt);
  const nx=P.x+Math.cos(P.yaw)*P.spd*dt,nz=P.z-Math.sin(P.yaw)*P.spd*dt;
  if(blocked(nx,nz)){if(P.spd>9)return s3Crash(P);P.spd=0}else{P.x=nx;P.z=nz}
  if(islandElev(P.x,P.z)<=.15){P.gnd=false;P.water=true;P.y=0}else P.y=Math.max(0,islandH(P.x,P.z));
  if(P.spd>24&&!I.dive){P.gnd=false;P.vy=3}
  P.g.position.set(P.x,P.water?seaWave(P.x,P.z)-.1:P.y,P.z);P.g.rotation.order='YXZ';P.g.rotation.set(P.roll,P.yaw,P.pitch);P.pr.rotation.x+=dt*P.thr*60;
  if(P.spd>6&&Math.random()<dt*8&&typeof dmgDust==='function')try{dmgDust(P.x,P.z)}catch(e){}return true}
 let V=Math.max(.5,Math.hypot(P.spd,P.vy)),gam=Math.atan2(P.vy,Math.max(.1,P.spd));
 const lf=eng?1:.6,ge=P.y-gnd<6?1.12:1,cr=Math.max(.35,Math.cos(P.roll));
 /* the stick asks for an angle of attack; centred, it trims for level flight (never past the stall) */
 const need=G*Math.cos(gam)/Math.max(.5,c*V*V*cr*lf*ge),aTrim=Math.max(-.08,Math.min(.2,(need-.25)/5.5));
 let aCmd=I.pull>0?aTrim+(.6-aTrim)*I.pull:I.dive>0?aTrim-(aTrim+.32)*I.dive:aTrim-.18*gam;   /* centred, it also eases back toward level */
 if(P.st==='ejected')aCmd=aTrim-.14;
 if(P.stall)aCmd=Math.min(aCmd,-.16);
 const dp=((gam+aCmd)-P.pitch)*Math.min(1,dt*2.2);P.pitch=Math.max(-1.1,Math.min(1.3,P.pitch+Math.max(-.9*dt,Math.min(.9*dt,dp))));
 const a=P.pitch-gam;P.stT=Math.max(0,(P.stT||0)-dt);
 if(!P.stall&&(a>aCrit||V<15)){P.stall=1;P.stT=1.6;P.drop=Math.random()<.5?-1:1}else if(P.stall&&P.stT<=0&&a<.12&&V>19&&!(I.pull>0))P.stall=0;
 let CL=a<aCrit?.25+5.5*a:Math.max(.35,.25+5.5*aCrit-(a-aCrit)*4);if(P.stall)CL=Math.min(CL,.5);CL=Math.max(-.6,CL);
 const L=c*V*V*CL*lf*ge;
 const rT=P.stall?P.drop*.95:I.turn*.75;P.roll+=(rT-P.roll)*Math.min(1,dt*(P.stall?1.1:2.5));
 const T=eng?P.thr*9.5:0,D=.0046*V*V+.0025*V*V*CL*CL;
 V=Math.max(3,V+(T-D-G*Math.sin(gam))*dt);
 gam=Math.max(-1.45,Math.min(1.2,gam+(L*Math.cos(P.roll)-G*Math.cos(gam))/V*dt));
 P.yaw=wrapA(P.yaw-2.2*L*Math.sin(P.roll)/V*dt);
 P.spd=V*Math.cos(gam);P.vy=V*Math.sin(gam);if(P.y>400)P.vy=Math.min(P.vy,0);
 P.x+=Math.cos(P.yaw)*P.spd*dt;P.z-=Math.sin(P.yaw)*P.spd*dt;P.y+=P.vy*dt;
 const roof=CAMX&&CAMX.roofAt?CAMX.roofAt(P.x,P.z):0;
 if(roof>0&&P.y<roof)return s3Crash(P);
 if(over&&P.y<=gnd+.3){if(P.vy<-4.5||Math.abs(P.roll)>.35||P.pitch<-.25||blocked(P.x,P.z))return s3Crash(P);
  P.gnd=true;P.y=gnd;P.vy=0;P.stall=0;if(P.st==='player')toast('Touchdown',1.4)}
 else if(!over&&P.y<=.05){if(P.vy<-5||Math.abs(P.roll)>.45)return s3Crash(P);P.water=true;P.y=0;P.vy=0;P.stall=0;seaSplash(P.x,P.z,14,2)}
 P.g.position.set(P.x,P.water?seaWave(P.x,P.z)-.1:P.y,P.z);P.g.rotation.order='YXZ';P.g.rotation.set(P.roll,P.yaw,P.pitch);P.pr.rotation.x+=dt*P.thr*60;
 return true}
/* eject and parachute */
var CH={g:null,can:null,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,t:0,open:0,oa:0,col:0,lean:0};
function chuteMesh(){if(CH.g)return CH.g;const g=new THREE.Group(),geo=new THREE.SphereGeometry(1,18,5,0,Math.PI*2,0,Math.PI*.32),pa=geo.attributes.position,cols=[];
 const A=new THREE.Color('#e8372c'),B=new THREE.Color('#fffaf0'),Y=new THREE.Color('#ffd34d');
 for(let i=0;i<pa.count;i++){const k=Math.floor((Math.atan2(pa.getZ(i),pa.getX(i))+Math.PI)/(Math.PI*2)*9)%3,col=k===0?A:k===1?B:Y;cols.push(col.r,col.g,col.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 const m=toon({vertexColors:true});m.side=THREE.DoubleSide;m.userData.noCut=1;const can=new THREE.Mesh(geo,m);can.scale.set(2.2,1.5,4.2);can.position.y=4.8;can.castShadow=true;can.userData.noCut=1;g.add(can);
 const P=[];for(const [x,z] of [[1.6,2.8],[-1.6,2.8],[1.6,-2.8],[-1.6,-2.8],[0,4],[0,-4]])P.push(x,4.2,z,0,1.45,0);
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const ln=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:'#2a2236'}));g.add(ln);
 g.visible=false;scene.add(g);CH.g=g;CH.can=can;CH.ln=ln;return g}
function s3Eject(P){const c=Math.cos(P.yaw),s=Math.sin(P.yaw);chuteMesh();
 P.st='ejected';s3Fuel(false);s3Stall(false);
 Object.assign(CH,{x:P.x,y:P.y+2.5,z:P.z,vx:c*P.spd*.6,vz:-s*P.spd*.6,vy:Math.max(P.vy,0)*.5+15,yaw:P.yaw,t:0,open:0,oa:0,col:0,lean:0});
 player.visible=true;pAnim.walk=false;SEA.sw=false;
 if(typeof SFX!=='undefined'&&SFX.P)try{SFX.P.boom(P.x,P.z)}catch(e){}
 if(typeof spray==='function')try{spray(P.x,P.y+2,P.z,0,0,10,1.2)}catch(e){}
 MODE={name:'chute',focus:new THREE.Vector3(CH.x,CH.y,CH.z),yaw:P.yaw,camD:9,camH:3,speed:0,hint:'',step:chuteStep,exit:chuteExit};
 toast('EJECT! '+((APP||usedTouch)?'Tap OPEN CHUTE, or it opens by itself':'Press E to open the chute, or it opens by itself'),2.2)}
function chuteOpen(){if(CH.open)return;CH.open=1;CH.oa=.05;chuteMesh().visible=true;toast((APP||usedTouch)?'Chute open: stick steers, pull down to brake':'Chute open: A/D steer, S brakes, W runs',2.4)}
function chuteStep(dt){const I=driveInput();CH.t+=dt;
 if(!CH.open){CH.vy-=9.8*dt;CH.vx*=1-.25*dt;CH.vz*=1-.25*dt;if(CH.t>1.1)chuteOpen()}
 else{CH.oa=Math.min(1,CH.oa+dt*2.2);CH.yaw=wrapA(CH.yaw-I.steer*.75*dt);CH.lean+=(I.steer*.3-CH.lean)*Math.min(1,dt*3);
  const br=I.brk>.2,ru=I.acc>.2&&!br,fwd=br?5:ru?11:9,sink=br?6.8:ru?5.6:5,c=Math.cos(CH.yaw),s=Math.sin(CH.yaw),k=Math.min(1,dt*1.6);
  CH.vx+=(c*fwd-CH.vx)*k;CH.vz+=(-s*fwd-CH.vz)*k;CH.vy+=(-sink-CH.vy)*Math.min(1,dt*(CH.oa<1?4:1.6))}
 CH.x+=CH.vx*dt;CH.y+=CH.vy*dt;CH.z+=CH.vz*dt;
 const over=islandElev(CH.x,CH.z)>.15,gy=over?Math.max(0,heightAt(CH.x,CH.z)):0,roof=over&&CAMX&&CAMX.roofAt?CAMX.roofAt(CH.x,CH.z):0;
 if(CH.y<=Math.max(gy,roof>0?roof:-1)+.05)return chuteLand(over,gy,roof>0);
 player.position.set(CH.x,CH.y,CH.z);pAnim.walk=false;pAnim.head=Math.atan2(Math.cos(CH.yaw),-Math.sin(CH.yaw));
 if(CH.g){CH.g.position.set(CH.x,CH.y,CH.z);CH.g.rotation.order='YXZ';CH.g.rotation.set(CH.lean,CH.yaw,0);const o=CH.oa;CH.can.scale.set(2.2*(.3+.7*o),1.5*o,4.2*(.15+.85*o));CH.can.position.y=1.6+3.2*o;CH.ln.visible=o>.4}
 this.focus.set(CH.x,CH.y+1,CH.z);this.yaw=CH.yaw;this.speed=Math.hypot(CH.vx,CH.vz);this.camD=CH.open?12:8;this.camH=CH.open?5:2.5;
 this.hint=CH.open?'':((APP||usedTouch)?'Tap OPEN CHUTE':'Press E to open the chute')}
function chuteLand(over,gy,roof){const hard=!CH.open||CH.vy<-11;MODE=null;player.visible=true;
 let x=CH.x,z=CH.z;if(roof){const f=findClear(x,z,30);if(f){x=f[0];z=f[1]}gy=Math.max(0,heightAt(x,z))}
 if(!over){player.position.set(x,0,z);SEA.sw=true;seaSplash(x,z,6,1.2);toast('Splashdown',1.6)}
 else{player.position.set(x,gy,z);if(hard){CH.col=1.4;if(CH.g)CH.g.visible=false;die('fall');return}toast(roof?'Landed on a roof and climbed down':'Touchdown · the chute folds away',1.8)}
 CH.col=1.4;CH.open=0}
function chuteExit(force){if(force||MODE&&MODE.name!=='chute'){if(MODE&&MODE.name==='chute')MODE=null;CH.open=0;CH.col=0;if(CH.g)CH.g.visible=false;player.visible=true;return}
 if(!CH.open)chuteOpen()}
function chuteIdle(dt){if(CH.col>0&&CH.g){CH.col-=dt;const k=Math.max(0,CH.col/1.4);CH.can.scale.y=1.5*k;CH.can.position.y=.4+4.4*k;CH.ln.visible=false;CH.g.position.y-=dt*1.5;if(CH.col<=0)CH.g.visible=false}}

function s3Crash(P){P.st='crashed';P.spd=0;dmgBoom(P.x,P.z,null);if(typeof SFX!=='undefined'&&SFX.P)try{SFX.P.boom(P.x,P.z)}catch(e){}
 if(MODE&&MODE.name==='plane'){s3Fuel(false);MODE=null;player.visible=true;player.position.set(P.x,Math.max(0,islandH(P.x,P.z)),P.z);die('blast')}
 P.g.visible=false;P.back=90;return false}
function s3PlaneStep(dt){const P=S3.pl,I=driveInput(),ta=APP?((K.w?1:0)-(K.s?1:0)):(I.acc-I.brk),py=APP&&Math.abs(pad.y)>.2?pad.y:0;
 const pull=APP?Math.max(0,py):(K.shift?1:0),dive=APP?Math.max(0,-py):(I.hand?1:0);
 if(K.z&&!S3X.zw){P.engOff=!P.engOff;toast(P.engOff?'Engine off: no thrust and no prop wash: the wing loses lift, glide down':'Engine on',2.2)}S3X.zw=!!K.z;
 if(!s3Fly(P,{thr:Math.max(0,Math.min(1,P.thrW=Math.max(0,Math.min(1,(P.thrW||0)+ta*dt*.8)))),turn:I.steer,dive:P.water?(I.hand?1:0):dive,pull},dt)){s3Stall(false);return}
 s3Stall(!!P.stall&&!P.water&&!P.gnd);
 player.position.set(P.x,P.y+1.6,P.z);this.focus.set(P.x,P.y+1.5,P.z);this.yaw=P.yaw;this.speed=P.spd;this.camD=P.water?18:30;this.camH=P.water?6:10;
 if(S3.fuelEl){const f=Math.max(0,P.fuel/90);S3.fuelEl.textContent='FUEL '+'▮'.repeat(Math.ceil(f*10))+'▯'.repeat(10-Math.ceil(f*10))+' · '+Math.round(Math.hypot(P.spd,P.vy||0)*1.94)+' kn · '+Math.round(P.y)+' m'+(P.engOff?' · ENGINE OFF':'');S3.fuelEl.style.color=f<.2?'#ff7a7a':'#fffaf0'}
 if(P.fuel<=0&&!P.told){P.told=1;toast(P.water?'Out of fuel':'Out of fuel! Glide down onto the water',2.5)}
 this.hint=P.water||P.gnd?(P.spd>24?'':'Hold POWER to take off'):P.spd<16?'Too slow: power up':'';
 // the police helicopter comes after an aircraft at Heat 3+
if(P.water&&HELI.mode==='polAir')HELI.mode=CRIME.heat>=5?'police':'polLeave';
 if(!P.water&&CRIME.heat>=3&&HELI.on&&HELI.mode!=='player'&&HELI.mode!=='polAir'&&HELI.mode!=='pdown'){polHeliPaint(true);HELI.mode='polAir';HELI.th=null;toast('Police helicopter on your tail',2)}}
function s3PlaneAI(P,dt){// sightseeing: take off, a lap round the island at 150 m, back down by the mooring
 const C=S3.ctr||(S3.ctr=MAP.labels.reduce((a,l)=>[a[0]+l.x/MAP.labels.length,a[1]+l.z/MAP.labels.length],[0,0]));
 if(!P.ap){P.ap=[];for(let k=0;k<8;k++){const a=k/8*6.283;P.ap.push([C[0]+Math.cos(a)*2200,C[1]+Math.sin(a)*2200])}P.ap.push([P.home[0]+Math.cos(P.home[2])*-700,P.home[1]-Math.sin(P.home[2])*-700]);P.wp=0}
 const w=P.wp<P.ap.length?P.ap[P.wp]:[P.home[0],P.home[1]],dx=w[0]-P.x,dz=w[1]-P.z,d=Math.hypot(dx,dz),e=wrapA(Math.atan2(-dz,dx)-P.yaw);
 if(d<(P.wp<P.ap.length?120:20))P.wp++;const landing=P.wp>=P.ap.length;
 const I={thr:landing?(P.water?(d>30?.25:0):.45):1,turn:Math.max(-1,Math.min(1,-e*1.5)),dive:false,climb:landing?-3:(P.y<150?0:-((P.y-150)*.1))};
 s3Fly(P,I,dt);if(landing&&P.water&&d<20&&P.spd<1){P.st='moored';P.next=200+Math.random()*120;P.wp=0;P.fuel=90}}
function s3PlaneStepIdle(dt){const P=S3.pl;if(!P)return;
 if(HELI.mode==='polAir'&&!(MODE&&MODE.name==='plane'&&!P.water))HELI.mode=CRIME.heat>=5?'police':'polLeave';
 chuteIdle(dt);if(P.st==='ejected'){if(P.water||P.gnd){P.st='idle';P.thr=0}else s3Fly(P,{thr:.35,turn:.2,dive:0,pull:0},dt);return}
 if(P.st==='crashed'){if((P.back-=dt)<=0&&Math.hypot(P.home[0]-focus.x,P.home[1]-focus.z)>200){Object.assign(P,{gnd:false,stall:0,engOff:false,st:'moored',x:P.home[0],z:P.home[1],yaw:P.home[2],y:0,water:true,spd:0,fuel:90,told:0});P.g.visible=true}return}
 if(P.st==='moored'){P.t+=dt;P.g.position.set(P.x,seaWave(P.x,P.z)-.1,P.z);P.g.rotation.set(0,P.yaw,0);if(P.t>P.next){P.t=0;P.st='ai';P.wp=0}}
 else if(P.st==='ai')s3PlaneAI(P,dt);
 else if(P.st==='idle'){P.spd*=1-Math.min(1,dt);P.g.position.y=P.gnd?P.y:seaWave(P.x,P.z)-.1;if(Math.hypot(P.x-focus.x,P.z-focus.z)>500){Object.assign(P,{st:'moored',x:P.home[0],z:P.home[1],yaw:P.home[2],fuel:90,told:0,t:0,gnd:false,water:true,y:0,stall:0,engOff:false})}}
 if(HELI.mode==='polAir'&&CRIME.heat>=3&&(POLICE.violent||polArmed())&&(S3.hs=(S3.hs||0)-dt)<=0){S3.hs=1.8+Math.random();const d=Math.hypot(HELI.x-P.x,HELI.z-P.z);if(d<60){POLICE.fw='uzi';polFire(HELI.x,HELI.y-1.2,HELI.z,d*.6,true,12)}}}
