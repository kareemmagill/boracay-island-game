// The clock, everything that runs each frame and in what order, the safety net round it, and the first load of the island.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 2470 clock, t, bob, SAFE, loopBody, loop, size(), setView(), loop(), warm-up
const clock=new THREE.Clock();let t=0,bob=0;
/* 2.18 (bugs #38/#41): every world step runs on its own. One that fails is logged (console.error, so it shows in bug reports:
   the first 3 times, then every 300th) and the rest of the frame (the camera, the HUD, the picture) carries on. A failure in the
   people step also clears out any broken entry (null, or a position that is not a number) so it cannot fail again next frame */
var SAFE={n:{},e(k,e){const n=this.n[k]=(this.n[k]||0)+1;if(n<=3||n%300===0)try{console.error('step '+k+' #'+n+': '+(e&&e.message||e)+(e&&e.stack?' | '+String(e.stack).split('\n').slice(0,2).join(' ').slice(0,160):''))}catch(_){}
  if(k==='fight'||k==='crime'||k==='rag'||k==='dmg')try{const A=FIGHT.actors;for(let i=A.length-1;i>=0;i--){const a=A[i];if(!a||typeof a!=='object'||!isFinite(a.x)||!isFinite(a.z))A.splice(i,1)}}catch(_){}}};

function loopBody(){
 if(FPSCAP&&!document.hidden){const n=performance.now();if(n-(loop.last||0)<FPSCAP-3){loop.capped=1;(loop.q=1,requestAnimationFrame(loop));return}loop.last=n}
 if(AO.busy){clock.getDelta();(loop.q=1,requestAnimationFrame(loop));return}   /* 2.25: the shading is being worked out behind the loading screen: drawing the game as well made that ten times slower */
 if(window.__SIDE){clock.getDelta();(loop.q=1,requestAnimationFrame(loop));return}   /* 2.11: device held sideways: paused behind the turn-upright screen */
 if(typeof SVC!=='undefined'&&SVC.hold){clock.getDelta();(loop.q=1,requestAnimationFrame(loop));return}   /* a hotel / hospital / pharmacy card or the check-in fade is up: paused */
 /* 2.35 (bug #49): reporting a bug pauses the game, from the moment the button is held: nobody can cuff you while you type */
 if(typeof BUGREP!=='undefined'&&BUGREP&&BUGREP.hold()){clock.getDelta();const k=R.domElement.width*1e4+R.domElement.height;if(BUGREP.want||k!==BUGREP.rk){BUGREP.rk=k;R.render(scene,curCam());if(BUGREP.want)BUGREP.shot(R.domElement)}(loop.q=1,requestAnimationFrame(loop));return}
 if(MAP.open){clock.getDelta();if(R.domElement.width!==WP.rw){WP.rw=R.domElement.width;R.render(scene,curCam())}drawMap(0);(loop.q=1,requestAnimationFrame(loop));return}   /* paused: only the map runs */
 const rdt0=Math.max(1e-3,Math.min(clock.getDelta(),0.05)),dt=rdt0*(WHEEL.open?.3:1)*PRAG.scale(rdt0)*(typeof POLES!=='undefined'&&POLES.slow||typeof STORY!=='undefined'&&STORY.dying?.35:1);t+=dt;FIG.before();
 if(camMode==='map')az+=(tAz-az)*Math.min(1,dt*8);
 if(MV.lock&&!pad.x&&!pad.y)MV.lock=false;
  /* the stick's frame: caught when you push it, so walking back toward the camera keeps going that way while the camera swings right round behind you;
     pushed forward, it simply follows the camera */
  {const sx=pad.x+(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),sy=pad.y+(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0),sm=Math.hypot(sx,sy);
   if(sm<=.1)MV.hold=false;else if(!MV.hold){MV.hold=true;if(!MV.lock)MV.az=az}
   if(!MV.lock&&(!MV.hold||sy<-.7*sm))MV.az=az}try{COMBAT.step(dt)}catch(e){}try{BMK.step(dt)}catch(e){}try{STORY.step(dt)}catch(e){console.warn('story',e)}try{LV2.step(dt)}catch(e){console.warn('lv2',e)}try{CLOTHES.step(dt)}catch(e){console.warn('clothes',e)}try{TOD.step(rdt0)}catch(e){console.warn('tod',e)}try{FRONTS.step(dt)}catch(e){console.warn('fronts',e)}try{GUARDS.step(dt)}catch(e){console.warn('guards',e)}try{WCRAFT.step(dt)}catch(e){console.warn('wcraft',e)}try{DISTRICT.step(dt)}catch(e){}try{RCX.step(dt)}catch(e){}try{MTBS.step(dt)}catch(e){}try{BEACHBIKE.step(dt)}catch(e){}try{CSANDS.step(dt)}catch(e){}try{HOARD.step(dt)}catch(e){}try{TATTOO.step(dt)}catch(e){}try{SOUVENIR.step(dt)}catch(e){}try{SBUX.step(dt)}catch(e){}try{SERINA.step(dt)}catch(e){}try{PARAWS.step(dt)}catch(e){}try{PRONE.step(dt)}catch(e){}try{PLAYA.step(dt)}catch(e){}try{SEAHIDE.step(dt)}catch(e){}try{BRAID.step(dt)}catch(e){}try{STATUS.step(dt)}catch(e){}try{HENNA.step(dt)}catch(e){}try{WILLY.step(dt)}catch(e){}try{HAVA.step(dt)}catch(e){}try{TAN.step(dt)}catch(e){}try{RUBBLE.step(dt)}catch(e){}try{KNOCK.step(dt)}catch(e){if(!KNOCK.err){KNOCK.err=1;console.warn('knock',e)}}try{SNIPE.step(dt)}catch(e){}try{GANG.step(dt)}catch(e){if(!GANG.err){GANG.err=1;console.warn('gang',e)}}try{BEACHT.step(dt)}catch(e){}try{SPA.step(dt)}catch(e){}try{WATS.step(dt)}catch(e){}try{TAPA.step(dt)}catch(e){}try{ASTO.step(dt)}catch(e){}try{PPOST.step(dt)}catch(e){}try{LADY.step(dt)}catch(e){}try{PONT.step(dt)}catch(e){}try{JONY.step(dt)}catch(e){}try{ROW.step(dt)}catch(e){}try{ROOTS.step(dt)}catch(e){}try{TALISAY.step(dt)}catch(e){}try{SHADEPPL.step(dt)}catch(e){}try{LEANPALM.step(dt)}catch(e){}try{DEAL.step(dt)}catch(e){}try{VOLLEY.step(dt)}catch(e){}try{DRAGON.step(dt)}catch(e){}try{MAINP.step(dt)}catch(e){}try{FRIS.step(dt)}catch(e){if(!FRIS.err){FRIS.err=1;console.warn('fris',e)}}try{lieAvoid()}catch(e){}try{TRACKS.step(dt)}catch(e){}try{HAWK.step(dt)}catch(e){if(!HAWK.err){HAWK.err=1;console.warn('hawk',e)}}try{TAPGO.step(dt)}catch(e){}try{POPS.step(dt)}catch(e){if(!POPS.err){POPS.err=1;console.warn('pops',e)}}try{ARMED.step(dt)}catch(e){}try{if(!SUPS.built&&(SUPS.bT=(SUPS.bT||0)-dt)<=0){SUPS.bT=1;SUPS.build()}}catch(e){console.warn('sup',e)}
 const rx=Math.cos(MV.az),rz=-Math.sin(MV.az),fwx=Math.sin(MV.az),fwz=Math.cos(MV.az);

 if(!car.driving&&!MODE&&FIGHT.downT<=0)try{
  let mx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),my=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);
  if(touch&&!APP){mx+=touch.x;my+=touch.y}
  mx+=pad.x;my+=pad.y;
  if(typeof SNIPE!=='undefined'&&SNIPE.on){SNIPE.aim(mx,my,dt);mx=my=0}
  /* 2.36: first person: sideways turns you, forward and back walk (a tap to go steers by itself) */
  const fp=typeof FPV!=='undefined'&&FPV&&FPV.act()?FPV:null;if(fp){fp.hand=TAPGO.g||TAPGO.c?0:1;if(fp.hand){chase.walkBehind-=Math.sign(mx)*Math.pow(Math.min(1,Math.abs(mx)),1.5)*2.5*dt;mx=0;if(SEA.sw&&my>0)my=0}}
  const m=Math.min(1,Math.hypot(mx,my)),p=player.position;
  // the sea: wade slower as it deepens, swim past about 1.1 m (turning smoothly, gliding on). For the player only,
  // deep water no longer blocks (seaPB: buildings, vehicles and the map edge still do)
  const wd=((typeof PONT!=='undefined'&&PONT.on(p.x,p.z))||(typeof ROCKW!=='undefined'&&ROCKW.on))?0:seaDepth(p.x,p.z),sw=wd>(SEA.sw?1.0:1.2);if(!SEA.sw)SEA.sh=pAnim.head;SEA.sw=sw;
  let dx=0,dz=0,mv=m>0.1;
  if(mv){const ang=Math.atan2(my,mx);dx=Math.cos(ang)*rx+Math.sin(ang)*fwx;dz=Math.cos(ang)*rz+Math.sin(ang)*fwz}
  if(sw){if(mv){const da=wrapA(Math.atan2(dx,dz)-SEA.sh);SEA.sh=wrapA(SEA.sh+Math.max(-3.2*dt,Math.min(3.2*dt,da)));SEA.sv+=((K.shift?4.4:2.2)*m*(.35+.65*Math.max(0,Math.cos(da)))-SEA.sv)*Math.min(1,dt*2.2)}else SEA.sv*=1-Math.min(1,dt*1.1);
   dx=Math.sin(SEA.sh)*SEA.sv*dt;dz=Math.cos(SEA.sh)*SEA.sv*dt;mv=SEA.sv>.03}
  else if(mv){const sp=(K.shift?7:4.5)*m*dt*(typeof ARMS!=='undefined'&&ARMS.spdK?ARMS.spdK():1)*(wd>.15?1-.62*Math.min(1,(wd-.15)/1.05):1);dx*=sp;dz*=sp;SEA.sv=Math.min(2.2,sp/dt)}else SEA.sv=0;
  if(mv&&!sw&&typeof ROCKW!=='undefined'&&ROCKW.move(p,dx,dz)){bob+=dt*11;pAnim.head=Math.atan2(dx,dz)}
  else if(mv){
   if(seaPB(p.x,p.z)){const o=pushOut(p.x,p.z,0.5);if(o&&!seaPB(p.x+o[0],p.z+o[1])){p.x+=o[0];p.z+=o[1]}else if(o||islandElev(p.x+dx,p.z+dz)>=islandElev(p.x,p.z)-.05){p.x+=dx;p.z+=dz}}else{if(!seaPB(p.x+dx,p.z))p.x+=dx;if(!seaPB(p.x,p.z+dz))p.z+=dz}
   /* the camera trails round behind whichever way you walk, even straight back toward it */chase.walkBehind+=wrapA(Math.atan2(-dx,-dz)-chase.walkBehind)*Math.min(1,dt*(fp?fp.hand?0:5:1.8)*m);
   if(car.spawned){const o=capsulePush(p.x,p.z,.45,car.x,car.z,car.yaw,car.P.len,car.P.wid);if(o){p.x+=o[0];p.z+=o[1]}}
   bob+=dt*(sw?1.5+SEA.sv:K.shift?12:8.5);pAnim.head=sw?SEA.sh:Math.atan2(dx,dz);
  }
  if(fp&&fp.hand&&!sw)pAnim.head=fp.yaw+Math.PI;   /* facing where you look, also standing or backing up */
  pAnim.walk=sw?SEA.sv>.35:m>0.1;
  seaFoot(dt,wd,sw,mv);   // boat hulls push him aside, ripples and foam, the swim pose
  p.y=sw?p.y+(.05-p.y)*Math.min(1,dt*5):wd>.05?p.y+(heightAt(p.x,p.z)-p.y)*Math.min(1,dt*10):heightAt(p.x,p.z);if(typeof ROCKW!=='undefined'&&ROCKW.on&&!sw)p.y=ROCKW.py(p,dt,p.y);
 }catch(e){SAFE.e('foot',e)}
 // button
 const bd=Math.hypot(player.position.x-btn.position.x,player.position.z-btn.position.z);
 if(!car.driving&&bd<2.2){if(btnArmed){btnArmed=false;btnPress=1;resetProps();spawnCar()}}else if(bd>3)btnArmed=true;
 btnPress=Math.max(0,btnPress-dt*2.5);btnCap.position.y=0.65-Math.min(btnPress,0.5)*0.5;

 let vF=0;if(car.spawned)try{vF=stepCar(dt)}catch(e){SAFE.e('car',e)}
 try{stepProps(dt)}catch(e){SAFE.e('props',e)}try{stepLife(dt)}catch(e){SAFE.e('life',e)}try{stepVehicles(dt)}catch(e){SAFE.e('veh',e)}try{PEOPLE_T.value=t;PEOPLE_DODGE.value.set(player.position.x,player.position.z,(typeof car!=='undefined'&&car.driving)||MODE?0:1.7,0)}catch(e){SAFE.e('dodge',e)}try{stepFight(dt)}catch(e){SAFE.e('fight',e)}try{stepCrime(dt)}catch(e){SAFE.e('crime',e)}try{if(MODE&&MODE.step)MODE.step(dt)}catch(e){SAFE.e('mode',e)}try{if(typeof ridesStep==='function')ridesStep(dt)}catch(e){SAFE.e('rides',e)}try{stepHeli(dt)}catch(e){SAFE.e('heli',e)}try{stepDogs(dt)}catch(e){SAFE.e('dogs',e)}try{seaStep(dt)}catch(e){SAFE.e('sea',e)}try{WETT.value=t%600;RAIN.step(dt)}catch(e){SAFE.e('rain',e)}try{DAILY.step(dt)}catch(e){SAFE.e('daily',e)}try{treesStep(dt)}catch(e){SAFE.e('trees',e)}try{stepPeople3D(dt)}catch(e){SAFE.e('people3d',e)}try{MOB.step(dt)}catch(e){SAFE.e('mob',e)}try{dmgStep(dt)}catch(e){SAFE.e('dmg',e)}try{if(typeof polesStep==='function')polesStep(dt)}catch(e){SAFE.e('poles',e)}try{if(typeof SARI!=='undefined')SARI.step(dt)}catch(e){SAFE.e('sari',e)}try{RAG.step(dt)}catch(e){SAFE.e('rag',e)}try{policeStep(dt)}catch(e){SAFE.e('police',e)}try{if(typeof SHOPS!=='undefined')SHOPS.step(dt)}catch(e){SAFE.e('shops',e)}try{if(typeof SVC!=='undefined')SVC.step(dt)}catch(e){SAFE.e('svc',e)}

 try{ // hints (2.18: on their own, so a failing hint can never stop the camera)
 let h='';
 let nv=car.driving?null:nearVeh(player.position.x,player.position.z);if((PEACE||typeof LV2!=='undefined'&&LV2.on)&&nv&&nv!==car&&typeof STORY!=='undefined'&&!STORY.okv().includes(nv.ti))nv=null;   /* Level 1: tricycles and motorbikes only */
 const nvName=nv?(nv===car?VT[car.type].n:VT[nv.ti].n):'',nvAI=!PEACE&&nv&&nv!==car&&nv.mode==='ai';   /* Level 1: a driven ride reads GET IN (the driver lets you have it) */
 let hh='';if(!car.driving&&!MODE)for(const f of HINTS){hh=f()||'';if(hh)break}
 if(car.driving)h=typeof SHOPS!=='undefined'?SHOPS.driveHint():'';else if(MODE)h=MODE.hint||'';else if(hh)h=hh;else if(FIGHT.tip>0&&!nv)h=usedTouch||APP?'Tap HIT to attack':'Click or press F to attack';else if(nv)h=(usedTouch||APP?'Tap the '+nvName+' to ':'Press E to ')+(nvAI&&!(PEACE||typeof LV2!=='undefined'&&LV2.on)?'pull the driver out of':'get in')+(usedTouch||APP?'':' the '+nvName);
 else if(where==='track'&&!car.spawned&&Math.hypot(player.position.x-btn.position.x,player.position.z-btn.position.z)<30)h='Step on the red button';
 if(h&&APP)h=MOB.fix(h);hint.style.opacity=h?1:0;if(h&&hint._t!==h){hint._t=h;const pm=/^\u0001(\w+)\u0001/.exec(h);if(pm&&PF_IMG[pm[1]]){hint.innerHTML='<img class="hPf" src="'+PF_IMG[pm[1]]+'" alt="">';hint.appendChild(document.createTextNode(h.slice(pm[0].length)))}else hint.textContent=h}if((h||'')!==hint._was){hint._was=h||'';try{tipStack()}catch(e){}}/* restack the seller's line under a tip that appears, changes or goes */
 if(APP)MOB.ui(nv,nvAI,hh);
 {const ms=car.driving?vF:MODE&&MODE.speed!=null?MODE.speed:null;speedEl.hidden=ms==null;if(ms!=null){const st=Math.round(Math.abs(ms)*2.6)+' mph';if(speedEl.textContent!==st)speedEl.textContent=st}}
 }catch(e){SAFE.e('hints',e)}

 // camera follows the player or the car, snapped to whole low-res pixels
 const target=car.driving?(loop.tg||(loop.tg=new THREE.Vector3())).set(car.x+car.vx*0.38,0,car.z+car.vz*0.38):MODE&&MODE.focus?MODE.focus:player.position;
 const fk=Math.min(1,dt*(car.driving?6:10));
 focus.x+=(target.x-focus.x)*fk;focus.z+=(target.z-focus.z)*fk;focus.y+=(Math.max(0,heightAt(focus.x,focus.z))-focus.y)*Math.min(1,dt*4);
 // area name, like a GTA district label
 placeT-=dt;if(placeT<=0&&where==='island'&&ISL.places){placeT=0.5;let n='',bd=650;for(const q of ISL.places){const d=Math.hypot(q.x-focus.x,q.z-focus.z);if(d<bd){bd=d;n=q.n}}placeEl.textContent=n||'Boracay';}
 if(camMode==='chase'){
  let tx,ty,tz,behind,D,Hh;
  if(car.driving){tx=car.x;tz=car.z;ty=heightAt(tx,tz)+1.3;behind=car.yaw-Math.PI/2;D=10.5;Hh=3.4;chase.walkBehind=behind}
  else if(MODE&&MODE.focus){const p=MODE.focus;tx=p.x;tz=p.z;ty=p.y+1.5;behind=MODE.yaw!=null?MODE.yaw-Math.PI/2:chase.walkBehind;D=MODE.camD||10.5;Hh=MODE.camH||3.6;chase.walkBehind=behind}
  else{const p=player.position;tx=p.x;tz=p.z;ty=p.y+1.5;behind=chase.walkBehind;D=9;Hh=3.4}
  try{CAMX.place(dt,tx,ty,tz,behind)}catch(e){SAFE.e('camx',e)}   // camera presets (V): see CAMX
  try{introCam(dt,tx,ty,tz)}catch(e){SAFE.e('intro',e)}try{TOPV.cam(dt,tx,ty,tz)}catch(e){}try{FPV.cam(dt,behind)}catch(e){SAFE.e('fpv',e)}try{ATTRACT.cam(dt)}catch(e){console.warn('attract',e);ATTRACT.end()}try{STORY.cam(dt)}catch(e){}try{LV2.cam(dt)}catch(e){}try{PRAG.cam(pcam)}catch(e){SAFE.e('pragcam',e)}
  {const sx=tx-Math.sin(az)*40,sz=tz-Math.cos(az)*40;sunAt(sx,ty,sz)}
  try{updateSprite()}catch(e){SAFE.e('sprite',e)}try{STORY.hands()}catch(e){}if(CASES.l.length&&(STORY.on||LV2.on))try{CASES.step(dt)}catch(e){}try{updateSky()}catch(e){SAFE.e('sky',e)}try{drawMap(dt)}catch(e){SAFE.e('map',e)}try{drawBars()}catch(e){SAFE.e('bars',e)}try{drawCrimeHud(dt)}catch(e){SAFE.e('crimehud',e)}try{if(typeof poleCam==='function')poleCam(pcam)}catch(e){SAFE.e('polecam',e)}try{if(typeof SNIPE!=='undefined')SNIPE.cam()}catch(e){SAFE.e('snipecam',e)}try{PROPCULL.refresh(pcam)}catch(e){SAFE.e('cull',e)}try{FIG.after()}catch(e){SAFE.e('figures',e)}R.render(scene,pcam);FMETER.draw();if(BUGREP.want)BUGREP.shot(R.domElement);drawFlare();(loop.q=1,requestAnimationFrame(loop));return;
 }
 const ox=Math.sin(az)*Math.cos(EL),oy=Math.sin(EL),oz=Math.cos(az)*Math.cos(EL);
 const ux=rz*oy,uy=-rz*ox+rx*oz,uz=-rx*oy;
 let fx=focus.x,fy=focus.y,fz=focus.z;
 if(pixel){
  const px=VIEW/LOW_H,c=-(fx*ox+fy*oy+fz*oz);
  const A=Math.round((fx*rx+fz*rz)/px)*px,B=Math.round((fx*ux+fy*uy+fz*uz)/px)*px;
  fx=rx*A+ux*B-ox*c;fy=uy*B-oy*c;fz=rz*A+uz*B-oz*c;
 }
 cam.position.set(fx+ox*DIST,fy+oy*DIST,fz+oz*DIST);dmgShake(cam);cam.lookAt(fx,fy,fz);
 sunAt(focus.x,focus.y,focus.z);
 try{updateSprite()}catch(e){SAFE.e('sprite',e)}try{STORY.hands()}catch(e){}if(CASES.l.length&&(STORY.on||LV2.on))try{CASES.step(dt)}catch(e){}try{updateSky()}catch(e){SAFE.e('sky',e)}try{drawMap(dt)}catch(e){SAFE.e('map',e)}try{drawBars()}catch(e){SAFE.e('bars',e)}try{drawCrimeHud(dt)}catch(e){SAFE.e('crimehud',e)}try{if(typeof poleCam==='function')poleCam(cam)}catch(e){SAFE.e('polecam',e)}try{PROPCULL.refresh(cam)}catch(e){SAFE.e('cull',e)}try{FIG.after()}catch(e){SAFE.e('figures',e)}R.render(scene,cam);FMETER.draw();if(BUGREP.want)BUGREP.shot(R.domElement);
 (loop.q=1,requestAnimationFrame(loop));
}

/* 2.18 (bugs #38/#41): a safety net round each frame. Any error inside a frame used to stop the frames for good: the picture froze
   while the sound, the horn and the buttons carried on. Now the error is still logged (and shows in bug reports), and the game keeps going */
function loop(){if(window.LEAVING)return;loop.q=loop.capped=FMETER.drew=0;const f0=performance.now();try{loopBody();FMETER.end(f0,loop.capped)}catch(e){loop.err=(loop.err|0)+1;if(loop.err<=5)setTimeout(()=>{throw e},0);try{R.render(scene,curCam())}catch(_){}}if(!loop.q)requestAnimationFrame(loop)}
size();setView(48);loop();
// warm-up, a vehicle type per idle moment once the island is up, so taking one later does not stall a frame
setTimeout(function warm(){if(!ISL.ready){setTimeout(warm,2000);return}let ti=0;const idle=window.requestIdleCallback||(f=>setTimeout(f,120));
 const next=()=>idle(()=>{if(ti>=VT.length){try{R.compile(scene,pcam)}catch(_){}return}try{for(let ci=0;ci<(LOWQ?1:VT[ti].cols.length);ci++){vehGeo(ti,ci,null,false);if(!LOWQ)carGeo(ti,ci)}   /* 2.34: a phone makes one colour of each ahead of time, not all of them: 60 MB less */}catch(_){}ti++;next()});next()},12000);
//@@ 2530 loadIsland()

loadIsland().catch(e=>{console.error('island',e);ISLAND_FAIL=1;const mem=LOADSTEP==='build'||/memory|allocation|RangeError/i.test(String(e&&(e.name+e.message)));
 const box=document.createElement('div');box.id='loadFail';box.innerHTML='<b>The island didn\'t load</b><p>'+(mem?'Your phone ran out of memory building Boracay. Close some other browser tabs and apps, then tap TRY AGAIN.':'The download dropped out. Check your Wi-Fi or mobile data, then tap TRY AGAIN.')+'</p><button>TRY AGAIN</button><small>'+String(e&&e.message||e).replace(/[<>&]/g,'').slice(0,160)+'</small>';
 box.querySelector('button').onclick=()=>location.reload();(loadEl||document.body).appendChild(box)});
