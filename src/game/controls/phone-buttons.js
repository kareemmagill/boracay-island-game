// The phone buttons and the thumb controls.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1550 MOB
// ---------- phone controls (html.app) ----------
// A floating stick in the lower left half (it appears where the thumb lands), context buttons on the right that change
// with what the player is doing, drag anywhere else to look, pinch to zoom; the chase camera swings back behind a vehicle.
// The buttons only press the same keys as the keyboard (K.w gas/throttle/trim, K.s brake/reverse, K[' '] handbrake/cut/jump,
// K.shift sprint) or call the same functions (useKey, attack, openWheel, setCamMode), so driveInput, the walking code and
// every MODE read them unchanged. The stick writes pad.x/pad.y (-1..1, y down), as the old circle pad did.
// Hooks for other modules:
//  MOB.acts.push(fn): fn() returns a short label for the ACTION button ('' for none); it is tried before the on-foot hints.
//   The ACTION button calls useKey() (same as E), so pair it with a USES entry.
//  A HINTS text of the form '... to <verb> [the] <thing>' labels the ACTION button '<VERB> <THING>' (first two words).
//  MOB.ctx: 'foot' | 'swim' | 'drive' | 'boat' | 'sail' | 'kite' | 'kiteland' | 'sunk' | 'mode' | 'none'.
const MOB={ctx:'',acts:[],stick:null,sprint:false,atk:false,lay:'',fix:h=>h,ui(){},step(){}};
{
 const $=id=>document.getElementById(id),zone=$('stz'),base=$('stk'),kn=$('knob'),SR=58,B={};
 for(const b of document.querySelectorAll('#mbt button')){B[b.id]=b;b.addEventListener('contextmenu',e=>e.preventDefault())}
 const fs=()=>{if(APP&&!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})};
 if(APP){for(const ev of ['contextmenu','selectstart'])document.addEventListener(ev,e=>{if(!e.target.closest||!e.target.closest('a'))e.preventDefault()});
  document.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  document.addEventListener('dblclick',e=>e.preventDefault())}
 // the stick: the base sits where the thumb lands and follows it if it slides past the rim
 const place=()=>{};const ctr=()=>{const b=base.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}};
 /* 2.13: where the floating thumb control works: driving, boats, and on foot or swimming (not with a gun out on foot: a tap there aims and shoots) */
 const FLT=(cvTap)=>car.driving||(typeof MODE!=='undefined'&&MODE&&MODE.name==='boat')||((MOB.ctx==='foot'||MOB.ctx==='swim')&&!(cvTap&&FIGHT.w>0&&WEAPONS[FIGHT.w].k==='gun'));
 const smove=e=>{const s=MOB.stick;if(typeof TAP1!=='undefined'&&TAP1.pinch){pad.x=pad.y=0;return}let dx=e.clientX-s.x,dy=e.clientY-s.y,l=Math.hypot(dx,dy);
  if(Math.hypot(e.clientX-s.x0,e.clientY-s.y0)>10)s.moved=true;
  const c=Math.min(1,l/SR),ux=l?dx/l:0,uy=l?dy/l:0,m=c<.14?0:(c-.14)/.86;MOB.rim=s.moved&&l>Math.max(SR*1.45,(s.R||SR)+22);
  s.lx=e.clientX;s.ly=e.clientY;pad.x=ux*m;pad.y=uy*m;kn.style.transform=`translate(${ux*c*SR}px,${uy*c*SR}px)`;if(WHL)WHL.style.transform=`translateY(${uy*c*6}px) rotate(${pad.x*60}deg)`};   /* 2.12 (bug #33): turns half as far (the car steers the same) */
 const WHL=document.getElementById('whl');
 const rest=()=>{MOB.stick=null;MOB.rim=false;base.classList.remove('on');kn.style.transform='';if(WHL)WHL.style.transform='';base.style.translate='';pad.x=pad.y=0};
 zone.addEventListener('pointerdown',e=>{if(MOB.stick){   /* 2.10: driving, a second finger on the steering side turns the view */
   if(e.pointerType!=='mouse'&&e.pointerId!==MOB.stick.id&&FLT(false)){e.preventDefault();pinchConv();cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:e.pointerId,pointerType:e.pointerType,clientX:e.clientX,clientY:e.clientY,isPrimary:false,button:0,buttons:1}))}return}usedTouch=true;fs();const r=frame.getBoundingClientRect(),m=SR+6;
  let C0=ctr();
  /* 2.09 (Kareem watching players): driving, the stick floats. Put a thumb down anywhere on the left side and that spot is the
     centre: drag up to go, down to brake and reverse, sideways to steer. The ring jumps to the thumb and goes home on release */
  const drv=FLT(false);
  if(drv){C0={x:e.clientX,y:e.clientY}}   /* 2.12 (bug #33): the wheel itself stays put at the bottom centre */
  /* 2.06 (bugs #14, #17): the stick only answers a thumb that lands on the ring itself. A touch outside it is a camera
     swipe or a tap, passed on to whatever is underneath (it used to grab the stick and jump straight to SPRINT) */
  {const R0=base.getBoundingClientRect().width/2;if(!drv&&R0>4&&Math.hypot(e.clientX-C0.x,e.clientY-C0.y)>R0+14){try{zone.style.pointerEvents='none';const u=document.elementFromPoint(e.clientX,e.clientY);zone.style.pointerEvents='';if(u&&u!==zone){try{zone.releasePointerCapture(e.pointerId)}catch(_){}u.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:e.pointerId,pointerType:e.pointerType,clientX:e.clientX,clientY:e.clientY,isPrimary:e.isPrimary,button:0,buttons:1}))}}catch(_){zone.style.pointerEvents=''}e.preventDefault();return}}MOB.stick={id:e.pointerId,x:C0.x,y:C0.y,x0:e.clientX,y0:e.clientY,t0:performance.now(),moved:false,R:base.getBoundingClientRect().width/2};
  try{zone.setPointerCapture(e.pointerId)}catch(_){}place(MOB.stick);base.classList.add('on');smove(e);e.preventDefault()});
 zone.addEventListener('pointermove',e=>{if(MOB.stick&&MOB.stick.id===e.pointerId)smove(e)});
 const sup=e=>{const s=MOB.stick;if(!s||s.id!==e.pointerId)return;rest();
  if(e.type==='pointerup'&&!s.moved&&performance.now()-s.t0<300)tapCar(s.x0,s.y0)};   // a quick tap still gets into a car under the thumb
 zone.addEventListener('pointerup',sup);zone.addEventListener('pointercancel',sup);
 /* 2.11: REV and a down arrow over the wheel while the car is rolling backwards */
 setInterval(()=>{try{const fv=car.driving?car.vx*Math.cos(car.yaw)-car.vz*Math.sin(car.yaw):0;const hb=car.driving&&HB.on;base.classList.toggle('rev',car.driving&&(fv<-.4||hb));const rb=document.getElementById('revB');if(rb){const tx=hb?'HANDBRAKE':'REV ⬇';if(rb.textContent!==tx)rb.textContent=tx}}catch(e){}},120);   /* 2.17: the same tag says HANDBRAKE while it is on */
 /* 2.10 (Kareem): driving, a thumb ANYWHERE on the screen is the stick, right side too. A touch on open screen (the game view or
    the tap zone, never a button, the map or a card) is handed to the stick zone, so the ring jumps under that thumb */
 /* 2.13: two fingers put down together are a pinch (zoom), not walking + looking: the first finger is handed to the view */
 function pinchConv(){const s=MOB.stick;if(!s||s.moved||performance.now()-s.t0>400)return false;const id=s.id,x=s.lx??s.x0,y=s.ly??s.y0;rest();try{zone.releasePointerCapture(id)}catch(_){}
  const pe=new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',clientX:x,clientY:y,isPrimary:true,button:0,buttons:1});pe.__pin=1;cv.dispatchEvent(pe);try{cv.setPointerCapture(id)}catch(_){}return true}
 addEventListener('pointerdown',e=>{if(e.__pin)return;if(e.isPrimary&&!e.__stk&&MOB.stick&&e.pointerId!==MOB.stick.id)rest();
  if(MOB.stick&&!e.__stk&&e.pointerType!=='mouse'&&e.pointerId!==MOB.stick.id&&e.target===cv&&pinchConv())return;   /* this finger goes on to the view: a pinch */   /* 2.12 (bugs #27, #32): a stick left held by a lost touch (a bug report, a pop-up) is let go */
  if(e.pointerType==='mouse'||MOB.stick||!e.isTrusted&&e.__stk)return;
  if(!FLT(true))return;if(!zone.offsetParent)return;
  const t=e.target;if(!(t===cv||t.id==='mob'||t.closest&&t.closest('#tz')))return;
  e.stopPropagation();e.preventDefault();try{OPENP.delete(e.pointerId)}catch(_){}   /* a second finger on the screen still turns the view */
  const f=new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:e.pointerId,pointerType:e.pointerType,clientX:e.clientX,clientY:e.clientY,isPrimary:e.isPrimary,button:0,buttons:1});f.__stk=1;zone.dispatchEvent(f)},true);
 // buttons: hold ones press a key while held, tap ones act on the press
 const HOLD={tGas:'w',tBrake:'s',tHand:' ',tUp:'heliup',tDn:'helidn'};/* heli2: UP and DOWN hold buttons */
 const down=(b,e)=>{usedTouch=true;fs();try{b.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();e.stopPropagation();const id=b.id;MOB.pt=performance.now();
  if(HOLD[id]){K[HOLD[id]]=true;b.t0=performance.now();b.classList.add('on');return}
  if(id==='tSnp'){SNIPE.toggle();return}
  if(id==='tBrb'){GANG.bribe();return}
  if(id==='tRob'){if(FIGHT.w)equip(0);if(typeof polPinch==='function'&&!polPinch())toast('Nobody close enough to pickpocket',1);return}
  if(id==='tHit'){if(!(typeof SNIPE!=='undefined'&&SNIPE.on)){if(MOB.fight)equip(3);else if(FIGHT.w<2)equip(1)}if(MOB.fight)MOB.atkT=t;MOB.atk=true;b.classList.add('on');attack();return}
  if(id==='tHol'){equip(0);MOB.atkT=-9;toast('Weapon away: the police go easier on you',1.4);return}
  if(id==='tGet'){if(FIGHT.w)equip(0);useKey();return}
  if(id==='tCam'){CAMX.press(b);return}
  if(id==='tArm'){armToggle();return}
  if(id==='tRun'&&MOB.ctx==='drive'){HONK.go();b.classList.add('on');setTimeout(()=>b.classList.remove('on'),250);return}
  if(id==='tRun'){MOB.sprint=!MOB.sprint;K.shift=MOB.sprint;b.classList.toggle('on',MOB.sprint)}};
 const up=(b,now)=>{const id=b.id;if(id==='tCam')CAMX.release(b);if(id==='tGet'&&b.lp!=null){clearTimeout(b.lp);b.lp=null;if(b.lpOpen){b.lpOpen=0;b.classList.remove('on');if(WHEEL.open&&WHEEL.mode==='flick')closeWheel(true)}else useKey();return}if(id==='tArm'){b.classList.remove('on');if(WHEEL.open&&WHEEL.mode==='flick')closeWheel(true);return}if(HOLD[id]&&b.classList.contains('on')){const d=performance.now()-(b.t0||0);   // a quick tap still lasts a few frames
   if(d<90&&!now){setTimeout(()=>up(b,1),90-d);return}K[HOLD[id]]=false;b.classList.remove('on')}if(id==='tHit'){MOB.atk=false;b.classList.remove('on')}};
 for(const id in B){const b=B[id];b.addEventListener('pointerdown',e=>down(b,e));for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>up(b))}
 window.__releaseMob=()=>releaseMob();const releaseMob=()=>{for(const id in HOLD)up(B[id],1);up(B.tHit);if(MOB.stick)rest();if(MOB.sprint){MOB.sprint=false;K.shift=false;B.tRun.classList.remove('on')}};
 addEventListener('blur',releaseMob);document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseMob()});
 // what the buttons show: [button, slot, label, colour] per context; slot s1 is the big one under the right thumb
 const ATK=['ROB','PUNCH','STAB','SHOOT'];
 const icon=(t,l)=>`<i>${t}</i><span>${l}</span>`;
 /* ONE MAIN BUTTON (s1, bottom right) that is always there and always in the same place: tap, tap, tap. What it does, its
    colour, icon and word follow the situation. When there is a real choice, up to two more appear next to it in other
    colours: the first right above it (s3), the second to its left (s2). HOLSTER (grey) takes the left place while a weapon
    is out. Sprint has no button: push the stick out past its ring. */
 const ATKL=()=>ARMS.any()?['SHOOT',WICON[3]]:ARMS.knife?['STAB',WICON[2]]:['PUNCH',WICON[1]];
 const DRWL=()=>FIGHT.w===3?['SHOOT',WICON[3]]:FIGHT.w===2?['STAB',WICON[2]]:['PUNCH',WICON[1]];
 const HOL=()=>FIGHT.w>=2?['tHol',icon('⤓','HOLSTER'),'k']:null;
 const put=(L,hol)=>{L=L.filter(Boolean);const sl=['s1','s3','s2'],out=[];const n=hol?2:3;L.slice(0,n).forEach((q,i)=>out.push([q[0],sl[i],q[1],q[2]]));if(hol)out.push([hol[0],'s2',hol[1],hol[2]]);return out};
 const LAYS={
  foot:a=>{const F=MOB.fight,k=F?ATKL():DRWL(),A=k[0]==='PUNCH'&&typeof TAPGO!=='undefined'&&TAPGO.on()?null:['tHit',icon(k[1],k[0]),'r'];   /* 1.52: no PUNCH button, tap someone beside you */
   const ic=typeof POPS!=='undefined'&&POPS.on(),act=a?['tGet',icon('✋',a),'g']:null,rob=MOB.robNear&&!ic?['tRob',icon('🤏','PICK-<br>POCKET'),'y']:null,brb=GANG.canBribe()&&!ic?['tBrb',icon('₱','BRIBE<br>₱'+GANG.price().toLocaleString()),'g']:null;   /* POPS: icons do these now */
   /* in a fight: attack first, then a way out. Calm: rob whoever is in reach, else use what is here, else bribe; a punch is
      the main button only when there is nothing else, and an extra only when someone is in reach */
   const L=F?[A,act,brb]:[rob,act,brb,MOB.robNear||!(act||brb)?A:null];return put(L,HOL())},
  prone:()=>[['tHit','s1',icon('⌖','FIRE'),'r'],['tSnp','s3',icon('⤒','GET UP'),'y']],
  swim:a=>put([a?['tGet',icon('✋',a),'y']:null,['tRun',icon('»','SWIM FAST'),'b']]),
  drive:a=>[['tGet','s1',a?icon('🔧',a):icon('⇱','EXIT'),a?'g':'y'],MOB.hk?['tRun','s3',icon('📢','HONK'),'b']:null].filter(Boolean),   /* HONK pops up when traffic is just ahead */   /* no handbrake. The left stick drives: up = gas, down = brake/reverse */
  boat:()=>[['tGet','s1',icon('⇱','GET OUT'),'y']],
  sail:()=>[['tGet','s1',icon('⇱','GET OUT'),'y']],
  kite:()=>[['tHand','s1',icon('⤒','JUMP'),'g'],['tGet','s3',icon('⇱','LET GO'),'y']],
  kiteland:()=>[['tGet','s1',icon('⇱','DROP KITE'),'y']],
  sunk:()=>[['tGet','s1',icon('⇱','GET OUT'),'y']],
  horse:()=>{const off=['tGet',icon('⇱','GET OFF'),'y'];if(MOB.fight){const k=ATKL();return put([['tHit',icon(k[1],k[0]),'r'],off],HOL())}return put([off],HOL())},
  skate:()=>[['tHand','s1',icon('⤒','JUMP'),'g'],['tGet','s3',icon('⇱','GET OFF'),'y']],
  plane:()=>{const P=S3.pl,air=P&&!P.water&&!P.gnd;return [['tGas','s1',icon('▲','POWER'),'g'],['tBrake','s3',icon('▼','POWER'),'w'],['tGet','s2',air?icon('⏏','EJECT'):icon('⇱','GET OUT'),air?'r':'y']]},
  heli:()=>{const air=heliAlt()>=HELI_BAIL;return [['tUp','s1',icon('▲','UP'),'g'],['tDn','s3',icon('▼','DOWN'),'w'],['tGet','s2',air?icon('⏏','BAIL OUT'):icon('⇱','GET OUT'),air?'r':'y']]},
  chute:()=>CH.open?[]:[['tGet','s1',icon('☂','OPEN CHUTE'),'y']],
  mode:()=>[['tGet','s1',icon('⇱','EXIT'),'y']],
  none:()=>[]};
 /* a fight is on: a knife or gun out, your last attack in one under 3 s ago, someone fighting you (or someone you hit) within
    14 m, or police within 25 m while you have Heat */
 MOB.fightNow=()=>{if(FIGHT.w>=2||t-(MOB.atkT==null?-99:MOB.atkT)<3)return true;const pp=player.position;
  for(const a of FIGHT.actors){if(a.st==='down'||a.dead||a.cop&&CRIME.heat<=0)continue;if((a.st==='fight'||a.provT!=null&&t-a.provT<20)&&Math.hypot(a.x-pp.x,a.z-pp.z)<14)return true}
  if(CRIME.heat>0&&typeof POLICE!=='undefined')for(const c of POLICE.cops){if(c.dead||c.st==='down')continue;if(Math.hypot(c.x-pp.x,c.z-pp.z)<25)return true}return false};
 const lab=s=>{const m=/\bto ([a-z][^.,:·!]*)/i.exec(s||'');if(!m)return '';const w=m[1].replace(/\b(the|a|an|your)\b/gi,' ').trim().split(/\s+/).slice(0,2).join(' ');return w.toUpperCase()};
 const ctxNow=()=>{if(CRIME.state||FIGHT.downT>0&&!car.driving&&!MODE)return 'none';if(car.driving)return 'drive';
  if(MODE){const n=MODE.name;if(n==='boat')return MODE.B&&MODE.B.k?'sail':'boat';if(n==='kite')return KITE.P&&KITE.P.st==='land'?'kiteland':'kite';if(n==='sunk')return 'sunk';if(n==='horse'||n==='skate'||n==='plane'||n==='chute'||n==='heli')return n;return 'mode'}
  return typeof SNIPE!=='undefined'&&SNIPE.on?'prone':pAnim.pose==='swim'||SEA.sw?'swim':'foot'};
 MOB.ui=(nv,nvAI,hh)=>{const c=ctxNow();let a='';if(c==='drive'&&typeof SHOPS!=='undefined')a=SHOPS.driveAct();
  if(c==='foot'||c==='swim'){const ic=typeof POPS!=='undefined'&&POPS.on();for(const f of MOB.acts){a=f()||'';if(ic&&a==='BEFRIEND')a='';if(a)break}if(!a&&hh){a=lab(hh)||'ACTION';if(ic&&/BEFRIEND/.test(a))a=''}if(!a&&nv)a=nvAI?'CARJACK':'GET IN'}
  if(c===MOB.ctx&&performance.now()-(MOB.pt||0)<350)return;   /* the thumb is tapping: hold the layout still for a moment */
  MOB.fight=(c==='foot'||c==='horse')&&MOB.fightNow();
  if(c==='foot'){const pp=player.position;MOB.robNear=!!(POLICE.sun||crowdNear(pp.x,pp.z,2.6).some(c=>c.kind==='l'||c.d<2.2));if(FIGHT.w===0&&/ROB|PICK|POCKET|STEAL|PINCH/.test(a)&&!/SUNBATH/.test(a))a=''}
  if(c==='drive')MOB.hk=HONK.near();const key=c+'|'+a+'|'+(c==='drive'&&MOB.hk?'H':'')+'|'+MOB.fight+'|'+(c==='foot'?FIGHT.w+'|'+MOB.robNear+'|'+(ARMS.knife?1:0)+(ARMS.any()?2:0)+(GANG.canBribe()?'b'+GANG.price():''):c==='horse'?FIGHT.w+'|'+(ARMS.knife?1:0)+(ARMS.any()?2:0):c==='plane'?(S3.pl&&(S3.pl.water||S3.pl.gnd)?'w':'a'):c==='heli'?(heliAlt()>=HELI_BAIL?'a':'g'):c==='chute'?CH.open:'');if(key===MOB.lay)return;MOB.lay=key;
  if(c!==MOB.ctx){for(const id in HOLD)up(B[id],1);up(B.tHit);if(c!=='foot'&&c!=='swim'&&c!=='kiteland'&&c!=='horse'&&MOB.sprint){MOB.sprint=false;K.shift=false}MOB.ctx=c}
  for(const id in B)if(id!=='tCam')B[id].className='';
  const was=MOB.slots||{},now={};
  for(const L of LAYS[c](a)){if(!L)continue;const b=B[L[0]];b.className=L[1]+(L[3]?' '+L[3]:'')+(HOLD[L[0]]&&K[HOLD[L[0]]]?' on':'');/* heli2: a held button stays held when the layout changes */if(b.dataset.h!==L[2]){b.innerHTML=L[2];b.dataset.h=L[2]}
   now[L[1]]=L[0]+L[2]+L[3];if(was[L[1]]!==now[L[1]]){void b.offsetWidth;b.classList.add('pop')}}   /* a new job for a button: it pops */
  MOB.slots=now;
  B.tRun.classList.toggle('on',MOB.sprint);document.documentElement.dataset.ctx=c};
 // touch wording in the hints, for these buttons
 const FIX=[[/^Tap GET IN to (\w)/,(m,x)=>x.toUpperCase()],[/^Tap HIT to attack/,'Tap the red button to attack'],[/\bPad: /,'Stick: '],[/BRAKE cuts it/,'CUT stops it'],
  [/BRAKE to jump/,'JUMP to jump'],[/with the pad/,'with the stick'],[/Push up on the pad/,'Push the stick up']];
 MOB.fix=h=>{if(typeof TAP1!=='undefined'&&TAP1.on())return h.replace(/\b[Tt]ap (the )?(red button|[A-Z][A-Z ]*[A-Z])\b/g,'tap the right side').replace(/\b(Pad|pad)\b/g,'stick');for(const [r,s] of FIX)if(r.test(h))h=h.replace(r,s);return h};
 MOB.step=dt=>{try{HONK.step(dt)}catch(e){}if(!APP)return;if(CRIME.heat<=0&&FIGHT.w===3&&MOB.ctx==='foot'&&!MOB.atk){if((MOB.hT=(MOB.hT||0)+dt)>2){MOB.hT=0;equip(0)}}else MOB.hT=0;try{TAP1.step(dt)}catch(e){}
  if(MOB.sprint&&!K.shift){MOB.sprint=false;B.tRun.classList.remove('on')}   // released by blur
  {const ok=!!MOB.stick&&!car.driving&&!(MODE&&/plane|heli|chute/.test(MODE.name))&&!(typeof TAP1!=='undefined'&&TAP1.on()),r=ok&&!!MOB.rim;
   if(r!==!!MOB.rimOn){MOB.rimOn=r;MOB.sprint=r;K.shift=r;B.tRun.classList.toggle('on',r)}base.classList.toggle('sprint',r);
   if(!MOB.tip&&ok&&!r&&Math.hypot(pad.x,pad.y)>.95){MOB.tipT=(MOB.tipT||0)+dt;if(MOB.tipT>2.5){MOB.tip=1;toast('Tip: push the stick out past its ring to sprint',2.8)}}}
  if(MOB.atk)attack();   // held: swings or shoots again as soon as the weapon is ready
  // the chase camera swings back behind a car or boat once nobody is dragging it
  if(camMode==='chase'&&!look&&!gest&&chase.off&&(car.driving||MODE&&MODE.yaw!=null||!MODE&&pAnim.walk)){const o=wrapA(chase.off);chase.off=Math.abs(o)<.01?0:o*(1-Math.min(1,dt*1.4))}};
}
//@@ 2080 TAP1, TAP1.init()
/* TAP1: the phone scheme. Left thumb: a floating stick (push it right out to sprint). Right thumb: up to three round buttons
   that change with what you are doing: GREEN the friendly or main move (get in, rent, buy, jump, get out once stopped),
   YELLOW the other one (put the gun away, handbrake, get off), RED the rough one (draw the gun, rob, shoot). Tapping the
   empty right side does the green move, or with a gun out shoots exactly where you tapped (a person there gets hit).
   Two fingers anywhere, moved apart or together, zoom; twisted, they turn the camera. Plane and helicopter keep their own
   power buttons. ?buttons in the address brings the old layout back. */
var TAP1={lt:0,opts:[],sig:'',g2:null,ptr:new Map(),pinch:false,
 on(){return APP&&/[?&]tap\b/.test(location.search)},
 init(){if(!this.on())return;document.documentElement.classList.add('tap1');try{if(CAMX.i!==0)CAMX.set(0,true)}catch(_){}
  const z=document.getElementById('tz'),ring=document.getElementById('tzr'),bx=document.getElementById('tzb');this.bx=bx;
  const flash=(x,y)=>{const r=z.getBoundingClientRect();ring.style.left=(x-r.left)+'px';ring.style.top=(y-r.top)+'px';ring.className='';void ring.offsetWidth;ring.className='tap';setTimeout(()=>{ring.className=''},180)};
  const fs=()=>{if(document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{})};
  // buttons
  bx.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();usedTouch=true;fs();try{b.setPointerCapture(e.pointerId)}catch(_){}
   const o=this.opts[+b.dataset.k];if(!o)return;b.classList.add('on');if(o.hold){K[o.hold]=true;b.held=o.hold}else{try{o.f()}catch(err){console.warn('tap1',err)}}this.lt=0});
  const bup=e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;b.classList.remove('on');if(b.held){K[b.held]=false;b.held=null}};
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])bx.addEventListener(ev,bup);
  // the empty right side
  let d=null;
  z.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;usedTouch=true;e.preventDefault();fs();d={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()}});
  z.addEventListener('pointerup',e=>{if(!d||d.id!==e.pointerId)return;const q=d;d=null;if(this.pinch||performance.now()-q.t>400||Math.hypot(e.clientX-q.x,e.clientY-q.y)>18)return;flash(q.x,q.y);try{this.tap(q.x,q.y)}catch(err){console.warn('tap1',err)}});
  z.addEventListener('pointercancel',()=>{d=null});
  // two fingers on the open screen (not the stick or buttons): pinch to zoom only
  const P=this.ptr,two=()=>{const [a,b]=[...P.values()];return{d:Math.hypot(b.x-a.x,b.y-a.y)||1,a:Math.atan2(b.y-a.y,b.x-a.x)}};
  addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.target.closest&&e.target.closest('button,#stk,#stz,#mbt,#wico,#gHint,#dlg,#storyCard'))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===2){const f=two();this.g2={d0:f.d,z0:chase.zoom,la:f.a,turn:0,off0:chase.off,moved:0}}},true);
  addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;const g=this.g2;if(!g||P.size<2)return;const f=two();
   let da=f.a-g.la;da=Math.atan2(Math.sin(da),Math.cos(da));g.la=f.a;g.turn+=da;
   if(!this.pinch&&Math.abs(f.d-g.d0)>22){this.pinch=true;pad.x=pad.y=0;g.d0=f.d;g.z0=chase.zoom;g.turn=0;g.off0=chase.off}
   if(this.pinch){chase.zoom=Math.max(.45,Math.min(3.4,g.z0*g.d0/f.d));pad.x=pad.y=0}},true);
  const pend=e=>{P.delete(e.pointerId);if(P.size<2){this.g2=null;if(this.pinch&&P.size===0)this.pinch=false}};
  addEventListener('pointerup',pend,true);addEventListener('pointercancel',pend,true)},
 threat(){const p=player.position,W=WEAPONS[FIGHT.w];let b=null,bd=(W?W.range:40)+2;
  if(typeof POLICE!=='undefined')for(const c of POLICE.cops)if(c.hp>0&&!c.car){const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<bd){bd=d;b={x:c.x,z:c.z,a:c}}}
  for(const a of FIGHT.actors)if(a.st==='fight'&&a.hp>0){const d=Math.hypot(a.x-p.x,a.z-p.z);if(d<bd){bd=d;b={x:a.x,z:a.z,a}}}
  return b},
 // the officer or attacker to deal with first (any distance up to 25 m, gun out or not)
 threat2(){const p=player.position;let b=null,bd=25;
  if(typeof POLICE!=='undefined'&&CRIME.heat>0)for(const c of POLICE.cops)if(c.hp>0&&!c.car){const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<bd){bd=d;b={x:c.x,z:c.z,a:c,cop:1}}}
  for(const a of FIGHT.actors)if(a.st==='fight'&&a.hp>0){const d=Math.hypot(a.x-p.x,a.z-p.z);if(d<bd){bd=d;b={x:a.x,z:a.z,a}}}return b},
 // the person most in front of you within r m (for shooting with the gun out)
 front(r){const p=player.position,hx=Math.sin(pAnim.head),hz=Math.cos(pAnim.head);let b=null,bs=1e9;
  const look=c=>{const dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz);if(d>r||d<.3)return;const ang=Math.acos(Math.max(-1,Math.min(1,(dx*hx+dz*hz)/d)));if(ang>.75)return;const sc=d*(1+ang*3);if(sc<bs){bs=sc;b=c}};
  for(const a of FIGHT.actors)if(a.st!=='down'&&a.hp>0)look({x:a.x,z:a.z,a});for(const c of crowdNear(p.x,p.z,r))look(c);return b},
 robTarget(){const p=player.position;let b=null,bd=3;for(const c of crowdNear(p.x,p.z,3))if(c.d<bd){bd=c.d;b=c}
  for(const a of FIGHT.actors)if(a.st==='calm'&&!a.cop){const d=Math.hypot(a.x-p.x,a.z-p.z);if(d<bd){bd=d;b={x:a.x,z:a.z,a}}}return b},
 shootAt(c){if(c.kind==='w'||c.a)TAPGO.pos(c);const p=player.position,go=()=>{pAnim.head=Math.atan2(c.x-p.x,c.z-p.z);AIMAT={x:c.x,z:c.z,c:c.a?{x:c.x,z:c.z,a:c.a}:c};FIGHT.cd=0;attack();AIMAT=null};
  if(!FIGHT.w){armToggle();setTimeout(go,120)}else go()},
 fire(){const th=this.threat(),p=player.position;if(th){pAnim.head=Math.atan2(th.x-p.x,th.z-p.z);AIMAT={x:th.x,z:th.z,c:th}}attack();AIMAT=null},
 veh(){const p=player.position;let b=null,bd=7;for(const v of VEH){if(v.mode==='wreck')continue;const d=Math.hypot(p.x-v.x,p.z-v.z)-VT[v.ti].len/2;if(d<bd){bd=d;b=v}}
  if(car.spawned&&!car.driving){const d=Math.hypot(p.x-car.x,p.z-car.z)-car.P.len/2;if(d<bd)b=car}return b},
 action(){try{for(const f of MOB.acts){const a=f();if(a)return a}}catch(_){}return ''},
 robbable(){const p=player.position;return !!((typeof POLICE!=='undefined'&&POLICE.sun)||crowdNear(p.x,p.z,2.2).length)},
 use(){if(this.action()||nearVeh(player.position.x,player.position.z)){useKey();return}const v=this.veh();if(v)goGetIn(v);else useKey()},
 // the buttons for right now: [colour, icon, label, what it does, key held while pressed]
 list(){const o=[],add=(c,i,t,f,hold)=>o.push({c,i,t,f,hold});this.T=null;this.TS=[];
  if(CRIME.state||MAP.open)return o;
  if(car.driving){const sp=Math.hypot(car.vx,car.vz),a=typeof SHOPS!=='undefined'&&SHOPS.driveAct();
   if(sp<3.5)add('g','⇱',a||'GET OUT',()=>useKey());else if(a)add('g','🔧',a,()=>useKey());
   if(sp>=3.5)add('r','⇱','JUMP OUT',()=>exitCar());return o}
  if(MODE){const n=MODE.name;
   if(n==='horse'){add('g','»',MOB.sprint?'TROT':'GALLOP',()=>{MOB.sprint=!MOB.sprint;K.shift=MOB.sprint});add('y','⇱','GET OFF',()=>useKey());
    add('r',WICON[3],FIGHT.w?'SHOOT':'DRAW GUN',()=>{if(FIGHT.w)this.fire();else armToggle()});return o}
   if(n==='skate'||n==='kite'&&!(KITE.P&&KITE.P.st==='land')){add('g','⤒','JUMP',null,' ');add('y','⇱',n==='kite'?'LET GO':'GET OFF',()=>useKey());return o}
   if(n==='plane'||n==='heli')return o;
   if(n==='chute'){if(!CH.open)add('g','☂','OPEN CHUTE',()=>useKey());return o}
   add('y','⇱','GET OUT',()=>useKey());return o}
  if(FIGHT.downT>0)return o;
  if(typeof FRIS!=='undefined'&&FRIS.opts(add))return o;
  const me=player.position,th=this.threat2(),a=this.action(),v=nearVeh(me.x,me.z)||this.veh(),fq=typeof FRIS!=='undefined'&&FRIS.built&&FRIS.near(7);
  // every useful move right now, most urgent first; the top two get buttons (the first is the big one)
  const C=[];
  if(th)C.push(['r',WICON[3],'SHOOT',()=>this.shootAt(th),th]);
  if(a)C.push(['g','✋',a,()=>useKey(),null]);
  if(v&&!a)C.push(['g','⇲','GET IN',()=>{if(nearVeh(me.x,me.z))toggleCar();else goGetIn(v)},{x:v.x,z:v.z,veh:1}]);
  if(fq)C.push(['g','🥏','FRISBEE',()=>FRIS.join(fq),{x:fq.A.x,z:fq.A.z}]);
  if(FIGHT.w&&!th){const t0=this.front(Math.min(30,WEAPONS[FIGHT.w].range));C.push(['r',WICON[3],'SHOOT',()=>{if(t0)this.shootAt(t0);else attack()},t0])}
  if(!FIGHT.w){const r=this.robTarget();if(r)C.push(['y','✋','ROB',()=>{TAPGO.c=r;TAPGO.t=0},r])}
  const T=C.length?C[0][4]:null;this.TS=[];for(const c of C.slice(0,2)){add(c[0],c[1],c[2],c[3]);if(c[4])this.TS.push({c:c[4],k:c[0]})}
  const prim=o.length;if(FIGHT.w)add('y','✋','PUT AWAY',()=>armToggle());else add('r',WICON[3],'GUN',()=>armToggle());o[o.length-1].side=1;
  this.T=T&&prim?{x:T.x,z:T.z,c:T,k:o[0].c}:null
  return o},
 // a tap on the empty right side
 tap(cx,cy){if(WHEEL.open){closeWheel(true);return}if(MAP.open||CRIME.state)return;
  const g=this.opts.find(o=>!o.side);if(g){if(g.hold)this.pulseK(g.hold);else g.f();this.lt=0}},
 // a coloured ring on the ground under whatever the big button will act on
 ring(dt){const P=this.rgs||(this.rgs=[]),L=(car.driving||MODE)?[]:(this.TS||[]);this.rt=(this.rt||0)+dt;
  while(P.length<L.length){const m=new THREE.Mesh(new THREE.RingGeometry(.55,.75,28),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.renderOrder=5;scene.add(m);P.push(m)}
  this.rg=P[0];
  P.forEach((m,k)=>{const T=L[k];if(!T){m.visible=false;return}const c=T.c;if(c.kind==='w'||c.kind==='l'||c.a)TAPGO.pos(c);
   m.visible=true;m.position.set(c.x,Math.max(0,heightAt(c.x,c.z))+.06+k*.01,c.z);const dd=Math.hypot(c.x-player.position.x,c.z-player.position.z);m.scale.setScalar((c.veh?2.4:Math.max(1,dd/9))*(1+.08*Math.sin(this.rt*6+k*1.7)));
   m.material.color.set(T.k==='r'?'#ff4a3a':T.k==='y'?'#ffd23a':'#5fe05a')})},
 pulseK(k){K[k]=true;setTimeout(()=>{K[k]=false},180)},
 step(dt){if(!this.on())return;try{this.ring(dt)}catch(e){}
  if(MOB.stick&&!car.driving&&!MODE){const sp=Math.hypot(pad.x,pad.y)>.9;if(sp!==!!K.shift){K.shift=sp;MOB.sprint=sp}}
  if((this.lt-=dt)>0)return;this.lt=.2;const L=this.list(),sig=L.map(o=>o.c+o.t).join('|');
  if(sig===this.sig){this.opts=L;return}
  for(const b of this.bx.querySelectorAll('button'))if(b.held)K[b.held]=false;   // a held button that vanishes lets go
  this.sig=sig;this.opts=L;let n=0;this.bx.innerHTML=L.map((o,k)=>`<button type="button" class="${o.c} p${o.side?1:(n++?2:0)}" data-k="${k}"><i>${o.i}</i><span>${o.t}</span></button>`).join('')}};
try{TAP1.init()}catch(e){console.warn('tap1 init',e)}
