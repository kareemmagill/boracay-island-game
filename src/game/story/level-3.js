// Level 3: bail.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1970 Object.assign(), DLG.who.nonoy

/* ================= LEVEL 3 · DAY 3 · BAIL (Kareem's plan, 21 Dec): the partner is in the cells and bail is ₱30,000.
   Mike teaches the gangster's way: bank your money (pocket cash gets stolen or confiscated), pat beach dogs into a pack,
   pick pockets, buy a pistol from Nonoy, hold up a restaurant till, bank the takings, then pay the bail, bribe the desk,
   or break your partner out round the back. Evening: back together at Nigi Nigi, and a Bulabog Bully wearing your partner's hat */
Object.assign(LV2,{BAIL:30000,
 NONOY:{skin:'#9a6440',top:'#2b2b33',topKind:'tee',bottom:'#4a4a52',bottomKind:'shorts',hair:'#15110f',hat:'cap',hatC:'#1b1622'},
 begin3(){if(this.on)return;this.lvl=3;this.begin()},
 /* what you have raised today: pocket cash plus what you banked since the morning */
 raised(){return Math.max(0,CRIME.cash)+Math.max(0,Math.round((SHOPS.bank||0)-(this.bank0||0)))},
 meter(on){let e=document.getElementById('bailM');if(!on){if(e)e.remove();return}if(!e){e=document.createElement('div');e.id='bailM';
   e.style.cssText='position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 58px);transform:translateX(-50%);z-index:30;pointer-events:none;font:800 13px system-ui;color:#fff;text-shadow:1px 1px 0 #1b1622;text-align:center;width:min(62vw,260px)';
   e.innerHTML='<div class="bmT"></div><div style="height:9px;border:2px solid #1b1622;border-radius:6px;background:#ffffff55;margin-top:2px;overflow:hidden"><i style="display:block;height:100%;width:0;background:#ffd34d"></i></div>';(document.getElementById('frame')||document.body).appendChild(e)}
  const r=this.raised(),b=Math.max(0,Math.round((SHOPS.bank||0)-(this.bank0||0)));e.querySelector('.bmT').textContent='BAIL ₱'+Math.min(r,this.BAIL).toLocaleString('en-US')+' / ₱'+this.BAIL.toLocaleString('en-US');
  e.querySelector('i').style.width=Math.min(100,r/this.BAIL*100)+'%'},
 d3Step(dt){if(this.st!=='done')try{this.meter(this.mOn)}catch(e){}
  if(this.dogT&&this.st==='dogs3'){if((this.dogT-=dt)<=0){this.dogT=.5;const d=this.dogNear();if(d)this.goTo([d.x,d.z])}}
  if(this.st==='pick3'){const c=CRIME.cash;if(c>this.lastC)this.picked=(this.picked||0)+(c-this.lastC);this.lastC=c}},
 dogNear(){const p=player.position;let b=null,bd=1e9;try{for(const d of DOG.list){if(d.pet||d.dead)continue;const q=Math.hypot(d.x-p.x,d.z-p.z);if(q<bd){bd=q;b=d}}}catch(e){}return b},
 bankNear(){const p=player.position;let b=null,bd=1e9;for(const o of SHOPS.list||[]){if(o.k!=='bank')continue;const q=Math.hypot(o.x-p.x,o.z-p.z);if(q<bd){bd=q;b=o}}return b},
 tillNear(kinds){const p=player.position,S=POLICE;let b=null,bd=1e9;for(let i=0;i<S.tills.length;i++){const q=S.tills[i];if(!kinds.includes(q.kind)||S.robbed.get('t'+i)>t)continue;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;b=q}}return b},
 /* walk to a bank and deposit: the marker sits on the nearest bank door */
 async bankIt(card){const b=this.bankNear();if(!b)return;const at=[b.x+(b.dx||0)*1.2,b.z+(b.dz||0)*1.2];this.st='bank3';this.goTo(at);STORY.card('The bank',card,1,10);
  const b0=SHOPS.bank||0;await this.until(()=>(SHOPS.bank||0)>b0+1||CRIME.cash<=0);this.goTo(null);STORY.card(null)},
 async day3(){const D=DLG,L=this.lead,M=this.mk,LN=STORY.C[L].n,MN=STORY.C[M].n,H=STORY.HG,me=L==='sharon'?'my skinny white girl':'my brother from another mother',him=M==='tox'?'him':'her',he=M==='tox'?'he':'she',He=M==='tox'?'He':'She',tc=usedTouch||APP;
  this.d2=true;this.d3=true;this.arrest=true;this.mate.R.mesh.visible=false;STORY.mate=null;this.robbed=0;
  try{equip(0)}catch(e){}try{setHeat(0)}catch(e){}try{addCash(0-CRIME.cash)}catch(e){}
  const m0=this.W(0,H.gz+2.5),s0=this.W(0,H.Dp/2+3);this.setT(1,8.5);DEMO._put(s0[0],s0[1],0);Object.assign(this.mike,{x:m0[0],z:m0[1]});this.mike.R.mesh.visible=true;this.mikeTo=null;
  this.st='morning3';this.talk(false);this.fade(false);STORY.card('Level 3 · Bail',MN+' spent the night in the cells. Mike is waiting at the Nigi Nigi gate.',1,6);this.goTo(m0);
  await this.until(()=>this.near(m0,3.6));this.talk(true);this.goTo(null);STORY.card(null);
  await D.line('mike',`Morning, ${me}. I phoned the station. Bail for ${MN} is thirty thousand pesos.`);
  await D.line(L,`Thirty thousand? We've got nothing, Mike. The Bullies took it all.`);
  await D.line('mike',`I said the legal way, hey. Ag, forget the legal way. This is Boracay.`);
  await D.line('mike',`Here's three thousand to start you off. Lesson one: money in your pocket gets nicked. Money in the bank stays yours.`);addCash(3000);toast('+₱3,000 from Mike',2);
  await D.line('mike',`The police take your cash if they catch you, and the Bullies take it while you sleep. So bank it, boet. Every time.`);D.close();this.talk(false);
  this.bank0=SHOPS.bank||0;this.mOn=true;
  /* 1. the bank */
  await this.bankIt('Walk into the bank by the yellow marker and '+(tc?'tap DEPOSIT':'press E')+' to bank Mike\'s ₱3,000. Banked money is safe.');
  toast('Banked: the police and the Bullies can\'t touch it',2.6);
  /* 2. a pack of beach dogs */
  this.talk(true);await D.line('mike',`📞 Lekker. Lesson two: every gangster needs a crew. The beach dogs follow anyone who gives them a pat.`);
  await D.line('mike',`📞 Get yourself three of them. They watch your back, and they bite anyone who hits you.`);D.close();this.talk(false);
  this.st='dogs3';this.dogT=.01;const n0=PET.pets().length;STORY.card('Your pack',(tc?'Walk up to a dog and tap the 🐾 PET DOG icon':'Walk up to a dog and press E')+' to pat it. Three dogs for your pack.',1,10);
  await this.until(()=>PET.pets().length>=Math.min(PET.MAX,n0+3)||PET.pets().length>=3);this.dogT=0;this.goTo(null);STORY.card(null);toast('Three dogs in your pack!',2.2);
  /* 3. picking pockets */
  this.talk(true);await D.line('mike',`📞 Now the tourists. Sneak up behind one and lift the wallet. Sunbathers on their fronts are easiest.`);
  await D.line('mike',`📞 Five thousand. Then I know a man who sells, ah, protection.`);D.close();this.talk(false);
  this.st='pick3';this.picked=0;this.lastC=CRIME.cash;STORY.card('Pickpocket',(tc?'Creep up behind a tourist and tap ROB':'Creep up behind a tourist and press E')+' to lift a wallet, or kneel by a sunbather. Steal ₱5,000. Don\'t let the police see you.',1,10);
  await this.until(()=>(this.picked||0)>=5000||CRIME.cash>=5000);STORY.card(null);toast('₱5,000 lifted. Sneaky!',2);
  /* 4. a pistol from Nonoy */
  const sh=this.tillNear(['shop'])||this.tillNear(['bar','restaurant']),np=sh?this.land(sh.x+(sh.nx||0)*7,sh.z+(sh.nz||0)*7,1):this.land(player.position.x+20,player.position.z+20,1);
  const nonoy=this.npc(this.NONOY,np[0],np[1]);this.st='gun3';this.goTo(np);STORY.card('Nonoy','Mike\'s man Nonoy sells guns, no questions asked. Find him by the yellow marker.',1,10);
  await this.until(()=>this.near(np,3.2));this.goTo(null);STORY.card(null);this.talk(true);this.talkTo=nonoy;
  await D.line('nonoy',`Mike's friend? Shh. Not so loud.`);
  for(;;){await D.line('nonoy',`One pistol. Five thousand pesos. Cash. No receipts.`);
   if(CRIME.cash>=5000){const a=await D.ask(L,[`Deal · ₱5,000`,`Not yet`]);if(a===0)break;D.close();this.talk(false);STORY.card('Nonoy','Come back with ₱5,000 when you are ready.',1,6);await this.until(()=>!this.near(np,6));await this.until(()=>this.near(np,3.2));this.talk(true);continue}
   await D.line(L,`I've only got ₱${CRIME.cash.toLocaleString('en-US')}.`);await D.line('nonoy',`Then go and get more, friend. I wait here.`);D.close();this.talk(false);
   this.st='pick3';this.lastC=CRIME.cash;STORY.card('Pickpocket','Nonoy wants ₱5,000 in cash. Lift some more wallets, then go back to him.',1,8);await this.until(()=>CRIME.cash>=5000);
   this.st='gun3';this.goTo(np);await this.until(()=>this.near(np,3.2));this.goTo(null);this.talk(true)}
  this.pay(5000);try{ARMS.give('pistol',0);equip(3)}catch(e){}
  await D.line('nonoy',`Careful, it is loaded. You did not get it from me.`);D.close();this.talk(false);this.talkTo=null;this.npcTo(nonoy,[np[0]+30,np[1]+30],1.4);toast('Pistol: tap ARMED / UNARMED to put it away',2.6);
  /* 5. hold up a restaurant */
  this.talk(true);await D.line('mike',`📞 Got it? Now we do business. Walk into a restaurant with the gun out and empty the till.`);
  await D.line('mike',`📞 The police come quick after a hold-up. Lose them, then bank it before they catch you.`);D.close();this.talk(false);
  const tl=this.tillNear(['restaurant'])||this.tillNear(['bar','shop']);this.st='holdup3';const c0=CRIME.cash;
  if(tl){this.goTo([tl.x,tl.z]);STORY.card('Hold-up','Gun out, stand at the restaurant till by the yellow marker and '+(tc?'hold ROB TILL':'hold E')+' until it is empty.',1,10)}
  await this.until(()=>{if(FIGHT.w!==3&&tl&&this.near([tl.x,tl.z],4)&&!this.armT){this.armT=1;toast(tc?'Tap ARMED to get the gun out':'Press Q to get the gun out',2)}return CRIME.cash>=c0+1500||(this.raised()>=this.BAIL)});this.goTo(null);
  STORY.card(null);toast('Till emptied!',2);
  /* 6. bank it: the bank won't serve you with police after you */
  if(CRIME.heat>0){this.st='heat3';STORY.card('Lose the police','The bank won\'t serve you while police are after you. Run, change your look at a clothes shop, or lie low on a sunbed.',1,10);await this.until(()=>CRIME.heat<=0);STORY.card(null)}
  if(CRIME.cash>0)await this.bankIt('Bank the money before the police or the Bullies get it: '+(tc?'tap DEPOSIT':'press E')+' at the bank by the yellow marker.');
  /* 7. the rest of the bail, your way */
  if(this.raised()<this.BAIL){this.talk(true);await D.line('mike',`📞 Lekker, ${me}! You're a natural. Now raise the rest your way: wallets, hold-ups, tills. Bank it as you go.`);
   await D.line('mike',`📞 Thirty thousand and you meet me at the police station on Main Road.`);D.close();this.talk(false);
   this.st='raise3';STORY.card('Raise the bail','Rob tills and tourists, hold people up, and bank it as you go. The bar at the top shows your bail. Short of it? Go to the police station anyway.',1,12);
   const sd=this.land(STATIONS[0][0]+6,STATIONS[0][1],1);await this.until(()=>this.raised()>=this.BAIL||this.near(sd,8));STORY.card(null)}
  await this.station()},
 /* the police station: pay the bail, slip the desk officer something, or break the partner out round the back */
 async station(){const D=DLG,L=this.lead,M=this.mk,LN=STORY.C[L].n,MN=STORY.C[M].n,him=M==='tox'?'him':'her',tc=usedTouch||APP;
  const S=STATIONS[0],door=this.land(S[0]+6,S[1],1);this.st='station3';this.goTo(door);STORY.card('Police station',MN+' is in the cells at '+S[2]+'. Go in by the yellow marker.',1,10);
  await this.until(()=>this.near(door,3.4)&&CRIME.heat<=0);this.goTo(null);STORY.card(null);try{equip(0)}catch(e){}
  const dsk=this.npc(this.COP,door[0]+1.4,door[1]+1.4);this.talkTo=dsk;this.talk(true);
  await D.line('cop',`Yes? You are here for the loud one? ${MN}?`);await D.line('cop',`Bail is thirty thousand pesos.`);
  let how=null;
  for(;;){const r=this.raised(),opts=[],act=[];if(r>=this.BAIL){opts.push(`Pay the bail · ₱30,000`);act.push('pay')}
   if(r>=15000){opts.push(`Slip him ₱15,000 under the desk`);act.push('bribe')}opts.push(`Break ${MN} out round the back`);act.push('break');opts.push(`Come back later`);act.push('later');
   const a=act[await D.ask(L,opts)];
   const take=n=>{const c=Math.min(CRIME.cash,n);if(c>0)addCash(-c);const rest=n-c;if(rest>0)SHOPS.bank=Math.max(0,(SHOPS.bank||0)-rest);try{SHOPS.save()}catch(e){}try{SFX.play&&SFX.play('cash')}catch(e){}};
   if(a==='pay'){await D.line(L,`Thirty thousand. Count it.`);take(this.BAIL);await D.line('cop',`All in order. Wait here.`);how='bail';break}
   if(a==='bribe'){await D.line(L,`Maybe this makes the paperwork quicker?`);take(15000);
    if(Math.random()<.6){await D.line('cop',`...I see nothing. The cells are unlocked for five minutes. Go.`);how='bribe';break}
    await D.line('cop',`Bribing an officer? I keep this, and the bail is still thirty thousand. Now get out.`);D.close();this.talk(false);this.talkTo=null;scene.remove(dsk.R.mesh);
    this.goSt=0;this.st='raise3';STORY.card('Raise the bail','He kept your ₱15,000. Raise the rest and come back, or break '+MN+' out.',1,10);await this.until(()=>{if(!this.near(door,8))this.goSt=1;if(this.raised()>=this.BAIL&&!this.target){this.goSt=1;this.goTo(door);STORY.card('Police station','You have the bail money now. Back to the station by the yellow marker.',1,8)}return this.goSt&&this.near(door,3.4)&&CRIME.heat<=0});this.goTo(null);
    const d2=this.npc(this.COP,door[0]+1.4,door[1]+1.4);this.talkTo=d2;this.talk(true);await D.line('cop',`You again.`);continue}
   if(a==='break'){how='break';break}
   D.close();this.talk(false);this.talkTo=null;scene.remove(dsk.R.mesh);this.st='raise3';STORY.card('Raise the bail','Raise ₱30,000 and come back. Bank it as you go.',1,8);
   let gone=0;await this.until(()=>{if(!this.near(door,8))gone=1;if(this.raised()>=this.BAIL&&!this.target){gone=1;this.goTo(door)}return gone&&this.near(door,3.4)&&CRIME.heat<=0});this.goTo(null);this.talk(true);continue}
  D.close();this.talk(false);this.talkTo=null;try{scene.remove(dsk.R.mesh)}catch(e){}this.mOn=false;this.meter(false);this.how=how;
  const q=player.position;
  if(how==='break'){const back=this.land(S[0]-10,S[1]-10,-1);this.st='break3';this.goTo(back);STORY.card('Breakout','Round the back of the station: the cell window is by the yellow marker.',1,10);
   await this.until(()=>this.near(back,3.4));this.goTo(null);Object.assign(this.mate,{x:back[0]+1,z:back[1]+.6});this.mate.R.mesh.visible=true;this.arrest=false;STORY.mate=this.mate;
   this.talk(true);await D.line(M,`${LN}! Pull! The bars are rusty!`);await D.line('system',`The bars come away. ${MN} squeezes out and drops into the alley.`);await D.line(M,`Run!`);D.close();this.talk(false);
   try{setHeat(3)}catch(e){}const g=this.W(0,STORY.HG.gz+2.5);this.st='run3';this.goTo(g);STORY.card('Run!','The whole station is after you. Get back to Nigi Nigi with '+MN+'.',1,10);
   await this.until(()=>this.near(g,6));try{setHeat(0)}catch(e){}}
  else{Object.assign(this.mate,{x:q.x+1.2,z:q.z+.8});this.mate.R.mesh.visible=true;this.arrest=false;STORY.mate=this.mate;this.talk(true);
   await D.line(M,how==='bribe'?`${LN}! The guard just... opened the door and walked off?`:`${LN}! You actually paid it? Where did you get thirty thousand?`);
   await D.line(L,`Don't ask. Let's get out of here before they change their minds.`);D.close();this.talk(false);
   const g=this.W(0,STORY.HG.gz+2.5);this.st='home3';this.goTo(g);STORY.card('Back to Nigi Nigi','Head back to Nigi Nigi with '+MN+'. Mike is buying.',1,10);await this.until(()=>this.near(g,6))}
  this.goTo(null);await this.evening3()},
 async evening3(){const D=DLG,L=this.lead,M=this.mk,LN=STORY.C[L].n,MN=STORY.C[M].n,me=L==='sharon'?'my skinny white girl':'my brother from another mother';
  this.setT(3,19.5);this.st='evening3';const q=player.position;Object.assign(this.mike,{x:q.x+1.6,z:q.z-1.2});this.mike.R.mesh.visible=true;this.mikeTo=null;this.talk(true);
  await D.line('mike',`There they are! The jailbird and the getaway driver. Beers on me tonight, hey.`);
  await D.line(M,`Mike, I'm never doing anything stupid ever again.`);await D.line('mike',`Ha! Famous last words, boet.`);
  await D.line('system',`Fire dancers spin on the sand in front of Nigi Nigi. Somebody walks past with a familiar hat on.`);
  await D.line(M,`Wait. That guy in the blue bandana... he's wearing MY hat!`);
  await D.line('mike',`Eish. The Bulabog Bullies. That, ${me}, is tomorrow's problem.`);D.close();this.talk(false);this.end3()},
 end3(){this.st='done';this.mOn=false;this.meter(false);PROG.done(3);try{NET.lvDone(3)}catch(e){}
  const fe=document.getElementById('fate');if(!fe)return;fe.className='win l1w';fe.querySelector('b').textContent='LEVEL 3 COMPLETE';
  const how={bail:'paid the bail',bribe:'bribed the desk officer',break:'broke '+STORY.C[this.mk].n+' out'}[this.how]||'got '+STORY.C[this.mk].n+' out';
  fe.querySelector('small').innerHTML=STORY.C[this.mk].n+' is free: you '+how+'.<br>Dogs in your pack '+PET.pets().length+' · Banked ₱'+Math.round(SHOPS.bank||0).toLocaleString('en-US')+'<br><i>Next: the Bulabog Bullies</i><p class="ffa" style="margin:.6em 0;color:#ffe9a8;font-size:.95em"><b>No Level 4 yet.</b> The island is yours: a free-for-all, at your own risk.</p><span class="sBtns"><button id="sAgain">PLAY AGAIN</button><button id="sFree">FREE-FOR-ALL ▸</button></span>';
  const tl=document.getElementById('tally');if(tl)tl.hidden=true;fe.hidden=false;
  document.getElementById('sAgain').onclick=e=>{e.stopPropagation();location.search='?level3'};document.getElementById('sFree').onclick=e=>{e.stopPropagation();this.free()}}
});
Object.assign(LV2.CALL,{morning3:'I am at the Nigi Nigi gate, boet. Follow the marker.',bank3:'Walk into the bank by the yellow marker and tap DEPOSIT.',dogs3:'Walk up to a beach dog and give it a pat. Three of them.',
 pick3:'Creep up behind a tourist and lift the wallet. Sunbathers on their fronts are easiest.',gun3:'Nonoy is by the yellow marker. Five thousand cash for the pistol.',holdup3:'Gun out, stand at the restaurant till and hold ROB TILL.',
 heat3:'Lose the police first: run, change clothes at a clothes shop, or lie on a sunbed.',raise3:'Rob tills and wallets and bank it. Or go to the police station on Main Road and see what they say.',station3:'The police station is by the yellow marker. Lose any police first.',
 break3:'The cell window is round the back, by the marker.',run3:'Run back to Nigi Nigi with your partner.',home3:'Back to Nigi Nigi: follow the marker.'});
DLG.who.nonoy={n:'Nonoy',f:[160,210],w:'sawtooth'};
