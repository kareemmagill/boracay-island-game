// The bug button and what a report sends.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1980 BUGREP
/* BUG REPORTS (Kareem, 21 Dec): a 🐞 BUG button on every copy except the live website (and the iPhone app). Pressing it
   freezes the moment: a screenshot, the whole game state, and the last 90 seconds of play (where you went, what was said,
   cards, toasts, errors). It is sent to the website's game-bug function so Claude can read it and load that same moment
   with BUGREP.load(report.snap). If sending fails it is kept on the device and can be copied or shared instead. */
var BUGREP={on:false,want:0,shotURL:null,log:[],errs:[],frames:0,fps:0,last:'',
 /* on the website it is hidden from players: open the game once with ?bugs on your own phone and it stays on there (saved on the device); ?nobugs turns it off again */
 flag(){const q=location.search;try{if(/[?&]bugs\b/.test(q))localStorage.setItem('boracay.bugsOn','1');if(/[?&]nobugs\b/.test(q))localStorage.removeItem('boracay.bugsOn');
   if(/[?&](no)?bugs\b/.test(q)){const u=new URL(location.href);u.searchParams.delete('bugs');u.searchParams.delete('nobugs');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash)}}catch(e){}},   /* then drop it from the address, so the game still opens straight into its level */
 show(){return true},   /* 2.00 beta testing: the 🐞 button is there for every player */
 tester(){const h=location.hostname;let on=false;try{on=localStorage.getItem('boracay.bugsOn')==='1'}catch(e){}return on||!(/(^|\.)freedom-kitesurfing\.com$/.test(h)||location.protocol==='app:')},
 /* a report that could not be sent goes out by itself the next time the game starts */
 resend(){try{const L=JSON.parse(localStorage.getItem('boracay.bugs')||'[]');const o=L.find(r=>r.unsent);if(!o)return;const rep=Object.assign({},o);delete rep.unsent;rep.note=(rep.note||'')+' [resent]';
  fetch(NET.base+'game-bug',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(rep)}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(j=>{o.unsent=0;o.shot=null;o.id=j.id;localStorage.setItem('boracay.bugs',JSON.stringify(L));try{toast('🐞 Your saved bug report was sent: #'+(j.id||'?')+'. Tell Claude the number',4)}catch(e){}setTimeout(()=>this.resend(),3000)},()=>{})}catch(e){}},
 init(){if(this.on)return;this.on=true;const self=this;setTimeout(()=>this.resend(),8000);
  addEventListener('error',e=>self.ev('error',(e.message||'')+' @'+(e.lineno||'')));addEventListener('unhandledrejection',e=>self.ev('error','promise: '+String(e.reason&&e.reason.message||e.reason)));
  const ce=console.error.bind(console),cw=console.warn.bind(console);console.error=function(){try{self.ev('error',[...arguments].map(String).join(' ').slice(0,200))}catch(e){}return ce.apply(null,arguments)};
  console.warn=function(){try{self.ev('warn',[...arguments].map(String).join(' ').slice(0,200))}catch(e){}return cw.apply(null,arguments)};
  try{const t0=toast;toast=function(m,s){try{self.ev('toast',String(m))}catch(e){}return t0.apply(this,arguments)}}catch(e){}
  try{const l0=DLG.line.bind(DLG);DLG.line=function(k,txt){try{self.ev('say',((DLG.who[k]&&DLG.who[k].n)||k)+': '+txt)}catch(e){}return l0(k,txt)};const a0=DLG.ask.bind(DLG);DLG.ask=function(k,opts){try{self.ev('ask',opts.join(' | '))}catch(e){}return a0(k,opts).then(i=>{try{self.ev('chose',opts[i])}catch(e){}return i})}}catch(e){}
  try{const c0=STORY.card.bind(STORY);STORY.card=function(h,txt){try{if(h)self.ev('card',h+': '+txt)}catch(e){}return c0.apply(STORY,arguments)}}catch(e){}
  setInterval(()=>{try{self.sample()}catch(e){}},1000);(function f(){self.frames++;requestAnimationFrame(f)})();
  if(this.show())this.btn()},
 ev(k,txt){this.log.push({t:Math.round(performance.now()/100)/10,k,m:String(txt).slice(0,300)});if(this.log.length>260)this.log.splice(0,this.log.length-260);if(k==='error')this.errs.push(String(txt).slice(0,300))},
 lvl(){if(typeof STORY!=='undefined'&&STORY.on)return 'L1 '+STORY.st;if(typeof LV2!=='undefined'&&LV2.on)return 'L'+(LV2.d3?3:2)+' '+LV2.st;return 'free'},
 sample(){this.hz=this.frames;this.frames=0;this.fps=FMETER.now();   /* 2.22: fps is now the frames really drawn; hz is the screen's own refreshes */
  const p=player.position,s=this.lvl();if(s!==this.last){this.ev('step',s);this.last=s}
  this.log.push({t:Math.round(performance.now()/100)/10,k:'at',x:Math.round(p.x*10)/10,z:Math.round(p.z*10)/10,s,fps:this.fps,cash:CRIME.cash,heat:CRIME.heat,
   m:(car.driving?'car ':'')+(typeof MODE!=='undefined'&&MODE?MODE.name+' ':'')+(typeof STORY!=='undefined'&&STORY.lock?'lock ':'')+(FIGHT.downT>0?'down ':'')});
  const cut=performance.now()/1000-90;while(this.log.length&&this.log[0].t<cut)this.log.shift()},
 /* everything about this moment */
 snap(){const p=player.position,L=typeof LV2!=='undefined'?LV2:{},S=typeof STORY!=='undefined'?STORY:{},q=(id)=>{const e=document.getElementById(id);return e&&!e.hidden&&e.offsetParent!==null?e.innerText.slice(0,600):null};
  const o={v:BUILD.v,at:new Date().toISOString(),url:location.href,ua:navigator.userAgent,scr:[innerWidth,innerHeight,devicePixelRatio],fps:FMETER.now(),hz:this.hz|0,perf:(()=>{try{return FMETER.snap()}catch(_){return null}})(),touch:!!(usedTouch||APP),
   level:this.lvl(),lead:L.lead||S.lead||null,where,x:p.x,z:p.z,y:p.y,head:typeof pAnim!=='undefined'?pAnim.head:0,cam:{az:MV.az,zoom:chase.zoom,mode:camMode,fp:typeof FPV!=='undefined'&&FPV?+FPV.on:0},
   tod:{ph:TOD.ph,t:TOD.t,clock:TOD.clock()},cash:CRIME.cash,bank:Math.round((typeof SHOPS!=='undefined'&&SHOPS.bank)||0),heat:CRIME.heat,crime:CRIME.state||null,hp:FIGHT.hp,down:FIGHT.downT,weapon:FIGHT.w,
   mode:typeof MODE!=='undefined'&&MODE?MODE.name:null,car:car.driving?{type:car.type,x:car.x,z:car.z}:null,dogs:(()=>{try{return PET.pets().length}catch(e){return 0}})(),
   lock:!!S.lock,story:S.on?{st:S.st}:null,lv2:L.on?{st:L.st,lvl:L.lvl||2,d2:!!L.d2,d3:!!L.d3,target:L.target||null,talkTo:L.talkTo?[L.talkTo.x,L.talkTo.z]:null,mate:L.mate&&L.mate.R?[L.mate.x,L.mate.z,L.mate.R.mesh.visible]:null,arrest:!!L.arrest,wait:!!L.wait,raised:L.raised?L.raised():null}:null,
   dlg:q('dlg'),card:q('storyCard'),toast:(()=>{const e=document.getElementById('toast');return e&&+getComputedStyle(e).opacity>.1?e.textContent:null})(),fate:q('fate'),
   buttons:[...document.querySelectorAll('button')].filter(b=>b.offsetParent!==null&&b.id!=='bugBtn').map(b=>b.textContent.trim()).filter(Boolean).slice(0,20),
   errors:this.errs.slice(-10),log:this.log.slice(),
   caught:(()=>{try{return {frames:loop.err|0,steps:typeof SAFE!=='undefined'?SAFE.n:{}}}catch(_){return null}})()};   /* 2.18: errors the safety net caught and recovered from */
  return o},
 /* foolproof: hold it down for a full second (it fills up) to report; a tap or a brush past only says so. Nothing is sent until SEND */
 btn(){const b=document.createElement('button');b.id='bugBtn';b.textContent='🐞 HOLD';
  b.style.cssText='position:absolute;left:8px;top:calc(env(safe-area-inset-top,0px) + 92px);z-index:60;font:900 11px system-ui;padding:5px 8px;border:2px solid #1b1622;border-radius:10px;background:#fff;color:#1b1622;box-shadow:2px 2px 0 #1b1622;opacity:.8;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';
  let t0=0,raf=0,snap=null;const HOLD=1000,paint=k=>{b.style.background=k>0?'linear-gradient(90deg,#ff5a5a '+Math.round(k*100)+'%,#fff '+Math.round(k*100)+'%)':'#fff'},
   stop=e=>{e.stopPropagation();e.preventDefault&&e.cancelable&&e.preventDefault()},
   end=done=>{cancelAnimationFrame(raf);const held=t0&&performance.now()-t0;t0=0;this.down=0;paint(0);if(!done&&held>0&&held<HOLD)try{toast('Hold the 🐞 button for a second to report a bug',1.6)}catch(e){}},
   tick=()=>{if(!t0)return;const k=(performance.now()-t0)/HOLD;paint(Math.min(1,k));if(k>=1){end(true);this.press(snap);return}raf=requestAnimationFrame(tick)};
  b.addEventListener('pointerdown',e=>{stop(e);snap=this.snap();t0=performance.now();this.down=1;try{b.setPointerCapture(e.pointerId)}catch(_){}raf=requestAnimationFrame(tick)});
  b.addEventListener('pointerup',e=>{stop(e);end(false)});b.addEventListener('pointercancel',()=>end(true));b.addEventListener('pointerleave',()=>end(true));
  for(const ev of['touchstart','touchend','mousedown','mouseup','click','contextmenu'])b.addEventListener(ev,stop);
  (document.getElementById('frame')||document.body).appendChild(b)},
 /* the canvas is only readable right after it is drawn, so the frame loop calls shot() when want is set */
 shot(cv){this.want=0;try{const w=480,h=Math.round(w*cv.height/cv.width),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(cv,0,0,w,h);this.shotURL=c.toDataURL('image/jpeg',.6)}catch(e){this.shotURL=null}
  if(this.pend){const f=this.pend;this.pend=null;f()}},
 /* true while the button is held or the report is open: the game stands still and goes quiet. Afterwards the police give you 3 seconds */
 hold(){const on=!!(this.down||this.want||this.pend||document.getElementById('bugBox'));if(on!==!!this.hd){this.hd=on;try{const S=SFX;if(S.master&&S.ctx)S.master.gain.setTargetAtTime(on?0:S.on?S.vol:0,S.ctx.currentTime,.05)}catch(e){}
   if(!on){this.rk=0;try{POLICE.arrestT=POLICE.pullT=0;POLICE.graceT=3}catch(e){}}}return on},
 press(s0){if(document.getElementById('bugBox'))return;const s=s0||this.snap();this.want=1;this.pend=()=>this.box(s);setTimeout(()=>{if(this.pend){const f=this.pend;this.pend=null;f()}},600)},
 /* what you typed is kept on the phone until it is sent, so a restart doesn't lose it */
 draft(v){try{if(v&&v.trim())localStorage.setItem('boracay.bugDraft',v);else localStorage.removeItem('boracay.bugDraft')}catch(e){}},
 /* 2.02: say the bug instead of typing it. The phone's own speech-to-text writes it into the box (only text is sent, so reports stay small).
    Tap to start, tap again (or SEND / Cancel) to stop; you can still fix the words with the keyboard before SEND */
 talk(d){const b=d.querySelector('#bugMain'),lbl=d.querySelector('#bugLbl'),n=d.querySelector('#bugNote'),m=d.querySelector('#bugMsg'),SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  let r=null,base='',on=false,heard=false;
  const look=()=>{if(d.busy)return;if(on){lbl.textContent='🔴 LISTENING… tap when done';b.style.background='#e8372c';b.style.color='#fff';return}
   b.style.color='#1b1622';if(n.value.trim()||!SR){lbl.textContent='➤ SEND';b.style.background='#ffd34d'}else{lbl.textContent='🎤 TAP TO TALK';b.style.background='#ffd34d'}};
  const quiet=()=>{on=false;if(r){const q=r;r=null;try{q.stop()}catch(e){}}};this.hush=quiet;
  n.addEventListener('input',look);look();
  if(!SR)m.textContent='To talk: tap the text box, then the keyboard\'s 🎤';
  b.onclick=e=>{e.stopPropagation();if(d.busy)return;
   if(on){quiet();lbl.textContent='…';setTimeout(()=>{if(n.value.trim()){d.go()}else{look();m.textContent='Didn\'t hear anything. Tap TALK and try again, or type it'}},700);return}
   if(n.value.trim()||!SR)return d.go();
   try{r=new SR()}catch(err){m.textContent='Talking isn\'t possible here: please type';return}
   r.lang=navigator.language||'en-US';r.continuous=true;r.interimResults=true;base='';heard=false;on=true;m.textContent='';look();
   r.onresult=ev=>{let t='';for(let i=0;i<ev.results.length;i++)t+=ev.results[i][0].transcript;heard=true;n.value=((base?base+' ':'')+t.trim()).slice(0,500);this.draft(n.value)};
   r.onerror=ev=>{const er=ev&&ev.error;if(er==='aborted'||er==='no-speech')return;quiet();look();m.textContent=er==='not-allowed'||er==='service-not-allowed'?'Microphone blocked: allow it in Safari, or type instead':'Didn\'t catch that ('+er+'). Tap TALK to try again'};
   r.onend=()=>{if(on){on=false;r=null;look()}};
   try{r.start()}catch(err){quiet();look()}}},
 /* 2.03: save the list; if the phone runs out of room, drop the oldest screenshots first, never the words */
 store(L){for(let k=0;k<=L.length;k++){try{localStorage.setItem('boracay.bugs',JSON.stringify(L));return true}catch(e){const o=L.find(q=>q.shot);if(o)o.shot=null;else L.shift()}}return false},
 saved(){try{return JSON.parse(localStorage.getItem('boracay.bugs')||'[]').filter(o=>o.unsent)}catch(e){return []}},
 /* reports that couldn't reach the website: send them all at once through the phone's share sheet (AirDrop to Kareem's Mac, or Messages / WhatsApp) */
 shareSaved(m){const L=this.saved();if(!L.length)return;const stamp=new Date().toISOString().slice(0,16).replace(/[:T]/g,'-'),name='boracay-bugs-'+stamp+'.json',
   txt=JSON.stringify({game:'boracay',sharedAt:new Date().toISOString(),count:L.length,reports:L}),say=t=>{if(m)m.textContent=t};
  const plain=()=>L.map((r,i)=>'#'+(i+1)+' '+r.v+' · '+(r.snap&&r.snap.level||'')+' · '+(r.snap&&r.snap.at||'').slice(0,16)+'\n'+(r.note||'(no words)')).join('\n\n');
  try{const f=new File([txt],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:'Boracay bug reports'}).then(()=>say('📤 Shared '+L.length+' report'+(L.length>1?'s':'')+'. Tell Claude they\'re on the way'),e=>say(e&&e.name==='AbortError'?'Not shared':'Could not share ('+(e&&e.name)+')'))}catch(e){}
  if(navigator.share)return navigator.share({title:'Boracay bug reports',text:plain()}).then(()=>say('📤 Shared (words only)'),()=>say('Not shared'));
  (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>say('📋 Copied: paste it to Claude'),()=>say('Could not share or copy'))},
 box(s){try{window.__releaseMob&&window.__releaseMob()}catch(e){}const d=document.createElement('div');d.id='bugBox';
  d.style.cssText='position:absolute;inset:0;z-index:70;background:#1b1622cc;display:flex;align-items:center;justify-content:center;font:600 14px system-ui;color:#1b1622';
  d.innerHTML='<div style="background:#fff8e7;color:#1b1622;border:3px solid #1b1622;border-radius:14px;padding:12px;width:min(88vw,360px);max-height:88vh;overflow:auto;box-sizing:border-box;box-shadow:4px 4px 0 #1b1622"><b style="font:900 22px system-ui;color:#e8372c">🐞 Report a bug</b>'+
   (this.shotURL?'<img src="'+this.shotURL+'" style="display:block;width:100%;max-height:28vh;object-fit:cover;margin:8px 0;border-radius:8px;border:2px solid #1b1622">':'')+
   '<div style="font-size:13px;margin-bottom:6px">'+s.v+' · '+s.level+' · '+s.tod.clock+'</div><textarea id="bugNote" rows="3" maxlength="500" placeholder="Tap TALK and say what went wrong, or type it here" style="width:100%;box-sizing:border-box;font:18px/1.3 system-ui;border:2px solid #1b1622;border-radius:8px;padding:8px;background:#fff;color:#1b1622;color-scheme:light"></textarea>'+
   '<div style="display:flex;gap:8px;margin-top:8px"><button id="bugMain" style="position:relative;overflow:hidden;flex:1;font:900 18px system-ui;padding:14px 8px;border:2px solid #1b1622;border-radius:12px;background:#ffd34d;color:#1b1622"><i id="bugBar" style="position:absolute;left:0;top:0;bottom:0;width:0;background:#7bd46a;transition:width .25s"></i><span id="bugLbl" style="position:relative">🎤 TAP TO TALK</span></button><button id="bugX" style="font:800 15px system-ui;padding:10px 12px;border:2px solid #1b1622;border-radius:12px;background:#fff;color:#1b1622">✕<br>Cancel</button></div><div id="bugMsg" style="font-size:14px;margin-top:6px"></div></div>';
  const stop=e=>e.stopPropagation();for(const ev of['pointerdown','pointerup','touchstart','touchend','mousedown','click','keydown'])d.addEventListener(ev,stop);
  (document.getElementById('frame')||document.body).appendChild(d);
  try{JUMP.ui(d)}catch(e){}d.querySelector('#bugX').onclick=()=>{this.draft('');try{this.hush&&this.hush()}catch(e){}d.remove()};
  {const n=d.querySelector('#bugNote');try{n.value=localStorage.getItem('boracay.bugDraft')||''}catch(e){}n.addEventListener('input',()=>this.draft(n.value))}
  this.talk(d);
  {const n=this.saved().length;if(n){const w=document.createElement('div');w.style.cssText='margin-top:8px;padding:8px;border:2px solid #1b1622;border-radius:10px;background:#ffe9e6';
   w.innerHTML='<div style="font-size:12px;margin-bottom:6px">'+n+' report'+(n>1?'s':'')+' couldn\'t reach the website and '+(n>1?'are':'is')+' saved on this phone.</div><button id="bugShare" style="width:100%;font:900 14px system-ui;padding:9px;border:2px solid #1b1622;border-radius:10px;background:#fff;color:#1b1622">📤 SEND SAVED REPORTS (AirDrop to the Mac)</button><div id="bugShareMsg" style="font-size:12px;margin-top:4px"></div>';
   const ref=d.querySelector('#bugMsg');ref.parentNode.insertBefore(w,ref.nextSibling);w.querySelector('#bugShare').onclick=e=>{e.stopPropagation();this.shareSaved(w.querySelector('#bugShareMsg'))}}}
  d.go=()=>{const note=d.querySelector('#bugNote').value.trim(),rep={game:'boracay',v:s.v,pid:NET.pid,src:NET.src,note,snap:s,shot:this.shotURL};this.send(rep,d)}},
 send(rep,d){const m=d.querySelector('#bugMsg'),btn=d.querySelector('#bugMain'),lbl=d.querySelector('#bugLbl'),bar=d.querySelector('#bugBar');d.busy=1;btn.style.background='#fff';lbl.textContent='SENDING…';m.textContent='';
  let k=0;const crawl=setInterval(()=>{k=Math.min(90,k+(90-k)*.18);bar.style.width=k+'%'},120),fin=ok=>{clearInterval(crawl);bar.style.width='100%';bar.style.background=ok?'#7bd46a':'#ffb3a8';d.busy=2;btn.onclick=e=>{e.stopPropagation();d.remove()};if(ok)setTimeout(()=>{if(d.isConnected)d.remove()},2600)};
  const keep=()=>{try{const L=JSON.parse(localStorage.getItem('boracay.bugs')||'[]');L.forEach(o=>{if(!o.unsent)o.shot=null});L.push(Object.assign({},rep,{unsent:1}));while(L.length>40)L.shift();BUGREP.store(L)}catch(e){}};
  const post=()=>fetch(NET.base+'game-bug',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(rep)}).then(r=>r.ok?r.json():Promise.reject(r.status));
  post().catch(e=>typeof e==='number'&&e<500?Promise.reject(e):new Promise(ok=>setTimeout(ok,1500)).then(post)).then(j=>{
    fin(true);lbl.textContent='✔ SENT · DONE';m.textContent='Report #'+(j.id||'?')+' reached Claude. Thanks!';this.draft('');this.ev('bug','sent #'+(j.id||'?'))}).catch(err=>{keep();this.draft('');
    fin(false);lbl.textContent='CLOSE';m.innerHTML='Could not send ('+err+'). Saved on this phone: it sends itself next time you open the game. <button id="bugCopy" style="font:800 13px system-ui;border:2px solid #1b1622;border-radius:8px;padding:3px 8px;background:#fff">Copy report</button>';
    d.querySelector('#bugCopy').onclick=()=>{const txt=JSON.stringify(Object.assign({},rep,{shot:null}));(navigator.share?navigator.share({title:'Boracay bug '+rep.v,text:txt}):navigator.clipboard.writeText(txt)).then(()=>m.insertAdjacentText('beforeend',' · copied'),()=>{})}})},
 /* Claude: put the game back where the report was made (position, time of day, cash, Heat, camera). The story step itself is reached with a test script */
 load(s){try{DEMO._put(s.x,s.z,s.head||0)}catch(e){}try{TOD.go(s.tod.ph,true);TOD.t=s.tod.t}catch(e){}try{addCash(s.cash-CRIME.cash)}catch(e){}try{setHeat(s.heat|0)}catch(e){}try{MV.az=s.cam.az;chase.zoom=s.cam.zoom}catch(e){}return 'loaded '+s.level+' @'+Math.round(s.x)+','+Math.round(s.z)}};
//@@ 2030 BUGREP.flag(), later
try{BUGREP.flag()}catch(e){}setTimeout(()=>{try{BUGREP.init()}catch(e){console.warn('bugrep',e)}},0);
