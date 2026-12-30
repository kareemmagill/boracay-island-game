// Which levels are open, the skills unlocked, and jumping to a checkpoint.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0020 PROG, UNLOCK
/* PROG: levels go in order. 0 = new player, 1 = Level 1 done, 2 = Level 2 done (all levels: free roam opens).
   ?unlock opens everything (for testing). UNLOCK draws the "Skills unlocked" pictures at the end of each level */
var PROG={get n(){if(/[?&]unlock\b/.test(location.search))return 9;try{return +localStorage.getItem('boracay.prog')||0}catch(e){return 0}},
 done(l){try{if(l>(+localStorage.getItem('boracay.prog')||0))localStorage.setItem('boracay.prog',l)}catch(e){}},
 FREE:2,need(k){return k==='level3'?2:k==='level2'?1:k==='level1'?0:this.FREE},
 why(k){return k==='level3'?'Finish Level 2 to unlock Level 3':k==='level2'?'Finish Level 1 to unlock Level 2':'Finish all the levels to unlock free roam'},
 lockBtn(b,k){if(!b)return false;const L=this.n<this.need(k);b.classList.toggle('locked',L);if(L&&!b.dataset.lk){b.dataset.lk=1;b.insertAdjacentHTML('afterbegin','<i class="lk">🔒</i>')}return L}};
var UNLOCK={
 pic:{
  trike:'<svg viewBox="0 0 96 64"><rect x="40" y="12" width="44" height="5" rx="2" fill="#2d7fd0" stroke="#1b1622" stroke-width="2.5"/><path d="M44 17v18M80 17v18" stroke="#1b1622" stroke-width="2.5"/><path d="M40 34h44l-2 14H42z" fill="#2fae5e" stroke="#1b1622" stroke-width="2.5" stroke-linejoin="round"/><path d="M46 36h14v8H46z" fill="#cdeefd" stroke="#1b1622" stroke-width="2"/><path d="M8 44l10-12h18l4 10" fill="none" stroke="#1b1622" stroke-width="3" stroke-linejoin="round"/><path d="M18 32l-4-8h-6" fill="none" stroke="#1b1622" stroke-width="3" stroke-linecap="round"/><path d="M22 32h14v-4H24z" fill="#e8372c" stroke="#1b1622" stroke-width="2"/><circle cx="12" cy="50" r="8" fill="#2a2333" stroke="#1b1622" stroke-width="2"/><circle cx="12" cy="50" r="3" fill="#bbb"/><circle cx="72" cy="52" r="7" fill="#2a2333" stroke="#1b1622" stroke-width="2"/><circle cx="72" cy="52" r="2.6" fill="#bbb"/></svg>',
  moto:'<svg viewBox="0 0 96 64"><circle cx="22" cy="46" r="11" fill="#2a2333" stroke="#1b1622" stroke-width="2.5"/><circle cx="22" cy="46" r="4" fill="#bbb"/><circle cx="74" cy="46" r="11" fill="#2a2333" stroke="#1b1622" stroke-width="2.5"/><circle cx="74" cy="46" r="4" fill="#bbb"/><path d="M22 46l14-14h22l16 14" fill="none" stroke="#1b1622" stroke-width="3.5" stroke-linejoin="round"/><path d="M34 34c4-8 18-10 26-6l-4 8H36z" fill="#e8372c" stroke="#1b1622" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 30h18l-2-5H30z" fill="#1b1622"/><path d="M60 28l6-12h8" fill="none" stroke="#1b1622" stroke-width="3.5" stroke-linecap="round"/><circle cx="68" cy="22" r="3" fill="#ffd34d" stroke="#1b1622" stroke-width="2"/><path d="M38 40h16" stroke="#9a9aa8" stroke-width="4"/></svg>',
  bangka:'<svg viewBox="0 0 96 64"><path d="M4 30h88" stroke="#c9a26a" stroke-width="3"/><path d="M8 40h80" stroke="#c9a26a" stroke-width="3"/><path d="M28 24v20M48 24v20M68 24v20" stroke="#8a6a3a" stroke-width="2.5"/><path d="M6 26c10 12 74 12 86-4l-4 12c-8 10-70 10-78 0z" fill="#fff" stroke="#1b1622" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 34c10 8 68 8 78-2l-2 4c-8 8-66 8-74 0z" fill="#2d7fd0"/><path d="M12 38c10 6 62 6 72-1" stroke="#e8372c" stroke-width="2.5" fill="none"/><path d="M20 24h3v-5h-3zM40 25h3v-6h-3zM60 25h3v-6h-3z" fill="#5a3a24"/><circle cx="21.5" cy="17" r="3" fill="#f0c39a" stroke="#1b1622" stroke-width="1.5"/><circle cx="41.5" cy="17" r="3" fill="#f0c39a" stroke="#1b1622" stroke-width="1.5"/><circle cx="61.5" cy="17" r="3" fill="#f0c39a" stroke="#1b1622" stroke-width="1.5"/><path d="M0 52c8-4 16 4 24 0s16 4 24 0 16 4 24 0 16 4 24 0" stroke="#6cc6ec" stroke-width="3" fill="none"/></svg>',
  paraw:'<svg viewBox="0 0 96 64"><path d="M44 6v38" stroke="#5a3a24" stroke-width="3"/><path d="M45 8c16 6 30 20 34 34H45z" fill="#ffd34d" stroke="#1b1622" stroke-width="2.5" stroke-linejoin="round"/><path d="M45 18c10 4 20 12 25 22" stroke="#e8372c" stroke-width="3" fill="none"/><path d="M43 12c-10 8-20 20-24 30h24z" fill="#fff" stroke="#1b1622" stroke-width="2.5" stroke-linejoin="round"/><path d="M33 26c-4 4-7 9-9 14" stroke="#2d7fd0" stroke-width="3" fill="none"/><path d="M4 46h88" stroke="#c9a26a" stroke-width="3"/><path d="M16 44c10 8 56 8 66 0l-3 6c-8 6-52 6-60 0z" fill="#2fae5e" stroke="#1b1622" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 56c8-4 16 4 24 0s16 4 24 0 16 4 24 0 16 4 24 0" stroke="#6cc6ec" stroke-width="3" fill="none"/></svg>'},
 html(list,sub){return '<div class="unl"><b>SKILLS UNLOCKED</b>'+(sub?'<i>'+sub+'</i>':'')+'<div class="uc">'+list.map((q,i)=>'<figure style="animation-delay:'+(.4+i*.35)+'s">'+this.pic[q[0]]+'<figcaption>'+q[1]+'</figcaption></figure>').join('')+'</div></div>'}};
//@@ 1990 JUMP, JUMP.hook()
/* ---------- JUMP: test copies only. The 🐞 bug box also lists every level's checkpoints: tap one and the game reloads into that
   level and fast-forwards its story (no dialogue, no waiting, straight to each marker) until that checkpoint starts ---------- */
var JUMP={want:null,ff:false,skip:null,
 L:[{lv:1,n:'Level 1',cps:[['boat','Bangka'],['pick','Pick who'],['walk','Walk to trikes'],['drive','On the trike'],['arrive','Drop-off'],['done','Mike check-in']]},
  {lv:2,n:'Level 2',cps:[['meet','Meet Mike'],['dinner','Dinner'],['shop','Beach shop'],['swim','Swim'],['sail','Paraw'],['sunbed','Sunbed'],['morning','Day 2'],['toboat','To the boat'],['sailme','Sail'],['shop#2','Shop 2'],['sunbed#2','Sunbed 2'],['cop','The cop'],['arrest','Arrest'],['done','End']]},
  {lv:3,n:'Level 3',cps:[['morning3','Morning'],['bank3','Bank'],['dogs3','Dogs'],['pick3','Pickpocket'],['gun3','Nonoy'],['holdup3','Hold-up'],['raise3','Raise bail'],['station3','Station'],['break3','Breakout'],['home3','Home'],['evening3','Evening'],['done','End']]}],
 go(lv,cp){try{sessionStorage.setItem('boracay.jump',JSON.stringify({lv,cp}))}catch(e){}goPage('?level'+lv)},
 ui(d){const w=document.createElement('div');w.style.cssText='margin-top:10px;border-top:2px dashed #1b1622;padding-top:8px';
  /* 2.01: folded away under its own button, and each checkpoint needs two taps, so a stray tap while typing a report can't restart the game */
  w.innerHTML='<button id="jmpOpen" style="width:100%;font:800 13px system-ui;padding:7px;border:2px dashed #1b1622;border-radius:10px;background:#fff;color:#1b1622">⏭ Jump to a checkpoint…</button><div id="jmpList" hidden><div style="font-size:11px;margin:6px 0 4px">Skip ahead: restarts the game at that point. Tap a checkpoint, then tap it again to confirm</div>'+this.L.map(l=>'<div style="margin:5px 0"><div style="font:800 12px system-ui;margin-bottom:3px">'+l.n+'</div><div style="display:flex;flex-wrap:wrap;gap:4px">'+l.cps.map(c=>'<button data-lv="'+l.lv+'" data-cp="'+c[0]+'" style="font:700 12px system-ui;padding:5px 7px;border:2px solid #1b1622;border-radius:8px;background:#fff;color:#1b1622">'+c[1]+'</button>').join('')+'</div></div>').join('')+'</div>';
  const list=w.querySelector('#jmpList'),open=w.querySelector('#jmpOpen');open.onclick=e=>{e.stopPropagation();list.hidden=!list.hidden;open.textContent=list.hidden?'⏭ Jump to a checkpoint…':'⏭ Hide checkpoints'};
  let armed=null,tm=0;const calm=b=>{if(!b)return;b.textContent=b.dataset.t;b.style.background='#fff';b.style.color='#1b1622'};
  w.querySelectorAll('button[data-lv]').forEach(b=>{b.dataset.t=b.textContent;b.onclick=e=>{e.stopPropagation();
   if(armed!==b){calm(armed);armed=b;b.textContent='Restart here?';b.style.background='#e8372c';b.style.color='#fff';clearTimeout(tm);tm=setTimeout(()=>{calm(armed);armed=null},3500);return}
   clearTimeout(tm);try{const n=d.querySelector('#bugNote');if(n)BUGREP.draft(n.value)}catch(_){}b.textContent='…';this.go(+b.dataset.lv,b.dataset.cp)}});
  d.firstElementChild.appendChild(w)},
 label(lv,cp){const l=this.L.find(q=>q.lv===lv),c=l&&l.cps.find(q=>q[0]===cp);return (l?l.n:'Level '+lv)+' · '+(c?c[1]:cp)},
 done(msg){this.ff=false;this.skip=null;try{if(LV2.on&&CRIME.heat>0){CRIME.heat=0;CRIME.seen=0;calmDown()}}catch(e){}   /* land with no police on your tail */
 try{STORY.card(null)}catch(e){}try{toast('⏭ '+(msg||'Jumped to '+this.label(this.want.lv,this.want.cp)),2.5)}catch(e){}},
 /* Level 2 and 3: every change of LV2.st is watched; '#2' means the second time that step comes round */
 onSt(v){if(!this.ff||!this.skip)return;const S=this.skip;if(v==='station3'&&CRIME.cash<LV2.BAIL+2000)try{addCash(LV2.BAIL+2000-CRIME.cash)}catch(e){}
  if(v===S.st&&++S.c>=S.n){const L=LV2,m=L.mate,p=player.position;if(m&&m.R){m.x=p.x+1.2;m.z=p.z+.8}this.done();return}
  if(v==='done')this.done('That checkpoint did not come up this time: you are at the end of the level')},
 /* a wait that will not finish by itself (money for Nonoy, the hold-up, the police still after you): give it what it waits for */
 need(src){const st=LV2.st,top=v=>{if(CRIME.cash<v)addCash(v-CRIME.cash)};
  if(/heat/.test(src)&&CRIME.heat>0){CRIME.heat=0;CRIME.seen=0;calmDown()}
  if(st==='gun3'||st==='pick3')top(6000);if(st==='holdup3')addCash(1600);if(st==='raise3'||st==='station3')top(LV2.BAIL+2000)},
 bed(){if(LOUNGE.lie)return;if(LOUNGE.slot()){const c=CRIME.cash;LOUNGE.use();if(CRIME.cash>c-1)try{addCash(LOUNGE.PRICE)}catch(e){}if(LOUNGE.lie)return}
  const p=player.position;let b=null,bd=1e9;for(const r of LOUNGE.list){if(!r.xs||r.off)continue;r.xs.forEach((x,i)=>{if(x==null)return;const X=r.x+r.ux*x+r.fx*.75,Z=r.z+r.uz*x+r.fz*.75,d=Math.hypot(X-p.x,Z-p.z);if(d<bd){bd=d;b={r,i,x:X,z:Z}}})}
  if(b){LOUNGE.lie={r:b.r,i:b.i,x:b.x,z:b.z,t:0,cool:0};p.x=b.x;p.z=b.z}},
 pick(opts){const t=this.skip&&this.skip.st,want=t==='break3'||t==='run3'?/break/i:/^(Pay|Deal|Got it)/i;let i=opts.findIndex(o=>want.test(o));if(i<0)i=opts.findIndex(o=>/that's all|no thanks/i.test(o));
  if(i<0)i=opts.findIndex(o=>!/another|argue|not yet|later|\brun\b/i.test(o));return Math.max(0,i)},
 hook(){const J=this;
  {const st0=LV2.st;Object.defineProperty(LV2,'st',{configurable:true,get(){return this._st},set(v){this._st=v;try{J.onSt(v)}catch(e){}}});LV2._st=st0}
  {const u=LV2.until;LV2.until=function(f){if(J.ff){const T=this.target;if(T)try{DEMO._put(T.x,T.z,0)}catch(e){}
   /* a step that needs something done (lie on the sunbed…) gets it done for you, then waits a moment for the game to catch up */
   const src=String(f);return new Promise(res=>{let n=0;const tick=()=>{let ok=false;try{if(/LOUNGE/.test(src)&&!LOUNGE.lie)J.bed()}catch(e){}if(n===3)try{J.need(src)}catch(e){}try{ok=!!f()}catch(e){ok=true}
    if(ok||!J.ff||++n>20)return res();setTimeout(tick,100)};tick()})}return u.call(this,f)}}
  {const s=LV2.sleepMs;LV2.sleepMs=function(ms){return J.ff?Promise.resolve():s.call(this,ms)}}
  {const l=DLG.line,a=DLG.ask;DLG.line=function(k,t){return J.ff?Promise.resolve():l.call(this,k,t)};DLG.ask=function(k,o){return J.ff?Promise.resolve(J.pick(o)):a.call(this,k,o)}}
  {const c=STORY.card;STORY.card=function(t){if(J.ff&&t)return;return c.apply(this,arguments)}}
  for(const k of['lvStart','lvRetry','lvDone']){const f=NET[k];NET[k]=function(){if(J.want)return;return f.apply(this,arguments)}}},   /* jumps are not counted as tries in the play stats */
 /* Level 1 is a step machine, not a script: walk it through by hand */
 async l1(cp){const S=STORY,w=ms=>new Promise(r=>setTimeout(r,ms)),till=async(f,n)=>{for(let i=0;i<(n||300)&&!f();i++)await w(100)};
  await till(()=>S.on&&S.st==='boat',1800);if(!(S.on&&S.st==='boat'))return this.done('Jump stopped: the level took too long to load. Try again');if(cp==='boat')return this.done();   /* 2.07 (bug #24): a phone can take more than 30 s to load the level; the jump used to give up and leave you at the start */
  S.land();if(cp==='pick')return this.done();
  const pk=document.getElementById('storyPick');if(pk)pk.remove();let k='tox';try{k=localStorage.getItem('boracay.lead')||'tox'}catch(e){}S.pick(k==='sharon'?'sharon':'tox');
  if(cp==='walk')return this.done();
  if(cp==='done'){S.win();return this.done()}
  await w(300);const v=S.rec||(S.queue||[]).find(q=>VEH.includes(q));if(!v)return this.done('No tricycle found: walk to one');
  DEMO._put(v.x+1.6,v.z,0);S.st='toride';enterVeh(v);await till(()=>S.st==='drive');if(cp==='drive')return this.done();
  await w(400);const rt=WP.rt,D=S.DROP;if(rt&&D){let bs=0,bd=1e9;for(let s=0;s<rt.len;s+=4){const q=navAt(rt,s),d=Math.hypot(q[0]-D.x,q[1]-D.z);if(d<bd){bd=d;bs=s}}
   const q=navAt(rt,Math.max(0,bs-40));placeCar(q[0],q[1],Math.atan2(-q[3],q[2]));car.driving=true;try{S.goal()}catch(e){}}
  this.done()},
 boot(){let j=null;try{j=JSON.parse(sessionStorage.getItem('boracay.jump')||'null');sessionStorage.removeItem('boracay.jump')}catch(e){}
  {const m=/[?&]jump=(\d):([a-z0-9#%]+)/i.exec(location.search);if(m)j={lv:+m[1],cp:decodeURIComponent(m[2])}}   /* or straight from the address: ?level2&jump=2:dinner */
  if(!j||!new RegExp('[?&]level'+j.lv+'\\b').test(location.search))return;this.want=j;this.ff=true;LVL.jump(this.label(j.lv,j.cp).replace(/^Level \d · /,''));
  if(j.lv===1){this.l1(j.cp).catch(e=>{console.warn('jump',e);this.done('Jump stopped: '+e)});return}
  const [st,n]=j.cp.split('#');this.skip={st,n:+(n||1),c:0};if(st==='meet'){this.ff=false;this.skip=null;setTimeout(()=>this.done(),1500)}}};
try{JUMP.hook();JUMP.boot()}catch(e){console.warn('jump',e)}
