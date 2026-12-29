// Lives, the score card, the words on the end screens, and the online scoreboard.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0010 death word
/* DEATH WORD: whenever the screen goes grey (you died or got caught), a big red funny word pops up */
(()=>{const W={electrocuted:[['ELECTROCUTION<br>THERAPY','Stay away from fallen wires'],['DON\'T PLAY WITH<br>ELECTRICITY','Mum was right all along'],['SHOCKING!','Absolutely shocking behaviour'],['LIGHTS OUT','That wire was live. You were not'],['ZAPPED!','Now in 240 volts'],['WATT HAPPENED?','Ohm my god'],['FRIED!','Extra crispy, no sauce'],['CURRENT AFFAIRS','You were the news tonight'],['NO REFUNDS','Boracay Electric thanks you'],['RE-WIRED','Assembly required']],
  arrested:[['NICKED!','The police got you'],['CUFFED!','Should have lost them sooner'],['GOTCHA!','Those cops were quick']],
  any:[['THAT SUCKED','Well, that didn\'t go to plan'],['OUCH!','That\'s gonna leave a mark'],['OOF.','Holiday insurance, anyone?'],['NOPE!','Let\'s pretend that never happened'],['YIKES!','Try that again, but better']]};
 let el=null;const show=on=>{if(!el){el=document.createElement('div');el.id='deathW';document.body.appendChild(el)}
  if(on){let c='any';try{const d=STORY&&STORY.dying;if(d&&d.cause==='arrested')c='arrested';else if(d&&d.cause==='electrocuted'||typeof POLES!=='undefined'&&POLES.pz)c='electrocuted'}catch(e){}
   const L=W[c],q=L[Math.random()*L.length|0];el.innerHTML=q[0]+'<small>'+q[1]+'</small>';el.classList.toggle('yel',c==='electrocuted');requestAnimationFrame(()=>el.classList.add('on'))}else el.classList.remove('on')};
 let was=false;new MutationObserver(()=>{const g=document.documentElement.classList.contains('zapBW');if(g!==was){was=g;show(g)}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']})})();
//@@ 0590 NET, NET.init(), NET.opened(), timer, NET.pt, NET.ptFlush, on visibilitychange, on pagehide, GAME, …
// cash counter, Heat sirens and the floating +₱ numbers; called every frame before the render
// ---------- a game is 3 lives: Heat resets every life, the bank carries over, and at the end
// FINAL SCORE = score from all lives x pesos banked over all lives. Top 10 kept in localStorage with a name.
/* NET: the shared island scoreboard and play counter on freedom-kitesurfing.com (Netlify functions). A name and score
   are sent only when the player saves one; a play is an anonymous count. Offline, everything stays on this device. */
const NET={base:'https://freedom-kitesurfing.com/.netlify/functions/',plat:location.protocol==='app:'?'ios':'web',top:null,
 pid:(()=>{try{let v=localStorage.getItem('boracay.pid');if(!v){v=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem('boracay.pid',v)}return v}catch(e){return ''}})(),   /* a random anonymous player id kept on this device: counts different players, nothing personal */
 src:location.protocol==='app:'?'app':/freedom-kitesurfing/.test(location.hostname)?'site':/github\.io/.test(location.hostname)?'github':/claude/.test(location.hostname)?'claude':'other',
 evs:{},event(ev,x){if(this.off||this.evs[ev])return;this.evs[ev]=1;try{this.post('game-event',Object.assign({ev},x||{})).catch(()=>{})}catch(_){}},
 ls(k,d){try{if(d===undefined)return +localStorage.getItem('boracay.'+k)||0;localStorage.setItem('boracay.'+k,d)}catch(e){}return 0},
 lvStart(n){this.ls('try'+n,this.ls('try'+n)+1);this.event('l'+n+'start',{tries:this.ls('try'+n)})},   /* attempts: every start of a level on this device, until it is finished */
 lvRetry(n){this.ls('rt'+n,this.ls('rt'+n)+1)},
 lvDone(n){if(this.evs['l'+n+'done'])return;this.event('l'+n+'done',{tries:Math.max(1,this.ls('try'+n)),retries:this.ls('rt'+n)});this.ls('try'+n,0);this.ls('rt'+n,0)},
 ffaS:0,ffaFlush(){const n=this.ffaS|0;if(this.off||n<5)return;this.ffaS=0;try{this.post('game-event',{ev:'ffatime',secs:n}).catch(()=>{})}catch(_){}},   /* seconds in free roam, sent every 5 minutes and when the page is hidden or closed */   /* l1start, l1done, l2start, l2done, ffa: once per visit each */plays:null,err:false,at:0,
 init(){const q=new URLSearchParams(location.search).get('scorebase'),loc=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);if(q&&loc)this.base=q.replace(/\/?$/,'/');this.off=loc&&!q},
 post(path,body){return fetch(this.base+path,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(Object.assign({game:'boracay',platform:this.plat,pid:this.pid,src:this.src,v:(typeof BUILD!=='undefined'?BUILD.v:'')},body)),keepalive:true})},
 opened(){if(this.off||this._o)return;this._o=1;try{this.post('game-load',{}).catch(()=>{})}catch(_){}},
 play(){if(this.off)return;try{this.post('game-play',{}).catch(()=>{})}catch(_){}},
 load(force){if(this.off){this.err=true;return}if(!force&&this.at&&performance.now()-this.at<(this.top?30000:60000))return;   /* at most every 30 s, a minute after a failure */this.at=performance.now();
  fetch(this.base+'game-scores?game=boracay').then(r=>r.ok?r.json():Promise.reject(r.status)).then(j=>{this.top=Array.isArray(j.scores)?j.scores:[];this.plays=j.plays||null;this.err=false;GAME.refresh()}).catch(()=>{this.err=true;GAME.refresh()})},
 loadLife(){if(this.off)return;fetch(this.base+'game-stats?game=boracay&days=1').then(r=>r.json()).then(j=>{this.lifeLive=!!(j&&'life_scores' in j);if(this.lifeLive&&GAME.pendLife)GAME.sendLife()}).catch(()=>{});fetch(this.base+'game-scores?game=boracay&board=life').then(r=>r.ok?r.json():Promise.reject(r.status)).then(j=>{this.topLife=Array.isArray(j.scores)?j.scores:[];GAME.refresh()}).catch(()=>{})},
 submit(name,score,dur,board){if(this.off)return Promise.reject('off');return this.post('game-scores',Object.assign({name,score,duration_s:dur},board?{board}:{})).then(r=>r.ok?r.json():r.json().catch(()=>({})).then(j=>Promise.reject(r.status===429?'busy':j&&j.error==='name'?'name':'bad')))}};
NET.init();NET.opened();
setInterval(()=>{try{const nw=performance.now(),wd=Math.min(30,(nw-(NET.ffaL||nw))/1000);NET.ffaL=nw;if(STARTED&&NET.fr&&GAME.started&&!document.hidden&&!(typeof ATTRACT!=='undefined'&&ATTRACT.on)&&!(typeof STORY!=='undefined'&&STORY.on)&&!(typeof LV2!=='undefined'&&LV2.on)){NET.ffaS+=wd;NET.event('ffa');if(NET.ffaS>=300)NET.ffaFlush()}}catch(e){}},1000);   /* seconds in free roam, by the clock */
/* minutes played in total (any mode), split by where: l1, l2, l3 or free. Sent every 5 minutes and when the page is hidden or closed (Kareem, 21 Dec) */
NET.pt={};NET.ptFlush=function(){if(this.off)return;for(const m in this.pt){const n=this.pt[m]|0;if(n<5)continue;this.pt[m]=0;try{this.post('game-event',{ev:'playtime',mode:m,secs:n}).catch(()=>{})}catch(_){}}};
setInterval(()=>{try{const nw=performance.now(),wd=Math.min(30,(nw-(NET.ptL||nw))/1000);NET.ptL=nw;if(!STARTED||!GAME.started||document.hidden||(typeof ATTRACT!=='undefined'&&ATTRACT.on))return;
 const m=(typeof STORY!=='undefined'&&STORY.on)?'l1':(typeof LV2!=='undefined'&&LV2.on)?'l'+(LV2.lvl||2):'free';NET.pt[m]=(NET.pt[m]||0)+wd;let t=0;for(const k in NET.pt)t+=NET.pt[k];if(t>=300)NET.ptFlush()}catch(e){}},1000);
addEventListener('visibilitychange',()=>{NET.ffaL=0;NET.ptL=0;if(document.hidden){NET.ffaFlush();NET.ptFlush()}});addEventListener('pagehide',()=>{NET.ffaFlush();NET.ptFlush()});
const GAME={lives:3,max:3,score:0,lifeAt:0,lifeT:0,tab:'all',
 name(){try{return localStorage.getItem('boracay.name')||''}catch(_){return ''}},
 clean:raw=>String(raw||'').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,12).toUpperCase(),
 bestLife(){try{return +(localStorage.getItem('boracay.bestLife')||0)}catch(_){return 0}},
 /* a life just ended: its score is what was earned since it began. A new personal best goes to the BEST LIFE board under the saved name */
 lifeEnd(){const ls0=Math.max(0,this.score-this.lifeAt);(this.lifeS=this.lifeS||[]).push(ls0);setTimeout(()=>toast('Day '+this.lifeS.length+' score: '+this.fmt(ls0),2.6),900);const ls=ls0,dur=Math.round((performance.now()-(this.lifeT||performance.now()))/1000);this.lifeAt=this.score;this.lifeT=performance.now();
  if(ls>0&&dur>=10&&ls>this.bestLife()){try{localStorage.setItem('boracay.bestLife',ls)}catch(_){}this.pendLife={s:ls,d:dur};this.sendLife();if(this.name())setTimeout(()=>toast('New best day!',2.4),3600)}
  if(!this.name()&&!this.asked)setTimeout(()=>{if(this.lives>0)this.ask()},1400)},   /* 2.21: once the holiday is over, the end screen asks for the name instead */
 sendLife(){const n=this.name(),p=this.pendLife;if(!n||!p||!NET.lifeLive)return;this.pendLife=null;NET.submit(n,p.s,p.d,'life').then(()=>NET.loadLife()).catch(()=>{})},
 /* the first time you die on this device: ask for a name once, then every new best is saved under it */
 ask(force){if(!force&&(this.asked||this.name())||document.getElementById('nameAsk'))return;this.asked=true;const d=document.createElement('div');d.id='nameAsk';
  d.innerHTML='<b>'+(force?'Change your name':'What\'s your name?')+'</b><p>Your best day and your best 3-day holiday go on the island scoreboard under it, automatically.</p><form><input maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="NAME"><button type="submit">SAVE</button><button type="button" class="no">Not now</button></form>';
  (document.getElementById('frame')||document.body).appendChild(d);const inp=d.querySelector('input');inp.value=this.name();for(const ev of ['keydown','keyup','keypress'])inp.addEventListener(ev,e=>e.stopPropagation());
  d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const n=this.clean(inp.value);if(!n)return;try{localStorage.setItem('boracay.name',n)}catch(_){}d.remove();toast('Saved as '+n+': new high scores go up under your name',3.5);this.sendLife()});
  d.querySelector('.no').onclick=()=>d.remove();if(!(APP||typeof usedTouch!=='undefined'&&usedTouch))setTimeout(()=>inp.focus(),50)},t0:0,net:null,fin:0,done:false,started:false,told:false,saved:false,me:-1,intro:0,
 fmt:n=>Math.round(n).toLocaleString('en-US'),
 esc:t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
 hi(){try{const L=JSON.parse(localStorage.getItem('boracay.hiscores2')||'[]');return Array.isArray(L)?L.filter(e=>e&&typeof e.n==='string'&&isFinite(e.s)).sort((a,b)=>b.s-a.s).slice(0,10):[]}catch(_){return []}},
 saveHi(L){try{localStorage.setItem('boracay.hiscores2',JSON.stringify(L.slice(0,10).map(e=>({n:e.n,s:e.s}))))}catch(_){}},
 banked(){return typeof SHOPS!=='undefined'?Math.max(0,Math.round(SHOPS.bank)):0},
 add(n){this.score+=Math.max(0,Math.round(n||0))},
 hud(){const e=document.getElementById('lives');if(e)e.innerHTML='<em>DAYS</em>'+Array.from({length:this.max},(_,i)=>'<i class="'+(i<this.lives?'on':'')+'">♥</i>').join('')},
 lose(all){if(this.lives<=0)return;const gone=this.max-this.lives;this.lives=all?0:this.lives-1;this.hud();   /* 2.21: lose(true) takes every day that is left */const f=document.getElementById('fate'),sm=f&&f.lastChild;
  if(!f||!sm)return;const old=f.querySelector('.lx');if(old)old.remove();
  /* big hearts: those lost earlier already crossed out, the one lost now gets slashed, then the count slams in */
  const lx=document.createElement('div'),lost=this.max-this.lives;lx.className='lx';
  lx.innerHTML=Array.from({length:this.max},(_,i)=>'<i class="'+(i<gone?'gone':i<lost?'cut':'')+'">♥</i>').join('')+
   '<em class="'+(this.lives<=1?'last':'')+'">'+(this.lives?this.lives+(this.lives>1?' DAYS LEFT':' DAY LEFT'):'NO DAYS LEFT')+'</em>';
  f.insertBefore(lx,sm);
  setTimeout(()=>{if(!lx.isConnected)return;const fr=document.getElementById('frame');if(fr){fr.classList.remove('shake','shakeB');void fr.offsetWidth;fr.classList.add('shakeB');setTimeout(()=>fr.classList.remove('shakeB'),700)}},1000)},
 tick(dt){if(!this.started&&where==='island'){this.started=true;this.lifeS=[];ARMS.reset();this.t0=this.lifeT=performance.now();this.lifeAt=0;NET.play();NET.load();NET.loadLife();if(typeof SHOPS!=='undefined'){SHOPS.bank=0;SHOPS.save()}this.hud()}
  if(this.started&&!this.told){this.intro+=dt;if(this.intro>14&&!CRIME.state){this.told=true}}},
 end(){if(this.done)return;this.done=true;this.saved=false;this.me=-1;this.fin=Math.round(this.score*(1+this.banked()/100));   // multiplier = 1 + pesos banked ÷ 100
  const f=document.getElementById('fate');if(f)f.hidden=true;const n=this.name();if(n&&this.fin>0)this.save(n);else this.show(true)},
 refresh(){const g=document.getElementById('gover');if(g&&!g.hidden&&!(g.querySelector('#hiName')&&document.activeElement===g.querySelector('#hiName')))this.show(this.done)},
 show(final){const g=document.getElementById('gover');if(!g)return;const L=this.hi(),b=this.banked(),f=this.fin,F=this.fmt,T=NET.top;NET.load();
  const qual=final&&!this.saved&&f>0&&(L.length<10||f>L[L.length-1].s||!T||T.length<10||f>T[T.length-1].score);let h='';
  if(final){h+='<b>HOLIDAY OVER</b><div class="sum">'+(this.lifeS||[]).map((v,i)=>'<div><span>Day '+(i+1)+' score</span><em>'+F(v)+'</em></div>').join('')+'<div class="fin"><span>HOLIDAY SCORE</span><em>'+F(f)+'</em></div></div>';
   if(qual)h+='<form id="hiForm"><label>New high score! Type your name</label><input id="hiName" value="'+this.esc(this.name())+'" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="NAME"><button type="submit">SAVE</button></form>'}
  
  const N=this.net,off=!T||NET.err&&!T.length,mine=N&&N.rank&&N.rank<=10?N.rank-1:-1;
  if(final&&N&&N.rank)h+='<p class="ok">You\'re #'+F(N.rank)+' on the island!</p>';else if(final&&N&&N.err==='name')h+='<p>That name isn\'t allowed: try another</p>';
  if(this.name())h+='<p class="dim">Playing as '+this.esc(this.name())+' · <a href="#" id="hiRename" style="color:#ffd34d">change name</a></p>';
  h+='<b class="hs">ISLAND SCOREBOARD</b>';
  const rows=off?L.map((e,i)=>({n:e.n,s:e.s,me:i===this.me})):T.map((e,i)=>({n:e.name,s:e.score,me:i===mine}));
  h+='<ol>'+(rows.length?rows.slice(0,10).map((e,i)=>'<li class="'+(e.me?'me':'')+'"><span>'+(i+1)+'. '+this.esc(e.n)+'</span><em>'+F(e.s)+'</em></li>').join(''):'<li><span>No scores yet: be the first</span></li>')+'</ol>';
  h+=final?'<button id="hiAgain" type="button">PLAY AGAIN</button>':'<button id="hiClose" type="button">CLOSE</button>';
  g.innerHTML=h;g.hidden=false;this.open=!final;
  const fm=g.querySelector('#hiForm');if(fm){const inp=fm.querySelector('input');
   for(const ev of ['keydown','keyup','keypress'])inp.addEventListener(ev,e=>e.stopPropagation());
   fm.addEventListener('submit',e=>{e.preventDefault();this.save(inp.value)});if(!(APP||typeof usedTouch!=='undefined'&&usedTouch))setTimeout(()=>inp.focus(),50)}
  for(const tb of g.querySelectorAll('.tabs button'))tb.onclick=()=>{this.tab=tb.dataset.t;this.show(final)};
  const a=g.querySelector('#hiAgain');if(a)a.onclick=()=>this.again();const rn=g.querySelector('#hiRename');if(rn)rn.onclick=e=>{e.preventDefault();this.ask(true)};const c=g.querySelector('#hiClose');if(c)c.onclick=()=>this.close()},
 save(raw){if(this.saved)return;const n=this.clean(raw)||'ANON';if(n!=='ANON'&&!this.name()){try{localStorage.setItem('boracay.name',n)}catch(_){}this.sendLife()}
  const L=this.hi(),e={n,s:this.fin};L.push(e);L.sort((a,b)=>b.s-a.s);this.saveHi(L);this.me=L.slice(0,10).indexOf(e);this.saved=true;
  const dur=Math.round((performance.now()-(this.t0||performance.now()))/1000);this.net={sending:1};this.tab='all';
  NET.submit(n,this.fin,dur).then(j=>{this.net={rank:j.rank|0};if(Array.isArray(j.scores))NET.top=j.scores;if(j.plays)NET.plays=j.plays;NET.at=performance.now();this.show(true)},er=>{this.net={err:typeof er==='string'?er:'off'};if(er==='name'){this.saved=false;try{localStorage.removeItem('boracay.name')}catch(_){}}this.show(true)});
  this.show(true)},
 close(){const g=document.getElementById('gover');if(g&&!this.done){g.hidden=true;g.innerHTML=''}this.open=false},
 toggle(){if(this.done)return;if(this.open)this.close();else{this.me=-1;this.show(false)}},
 again(){this.lives=this.max;this.score=0;this.lifeS=[];this.lifeAt=0;this.lifeT=performance.now();this.fin=0;this.done=false;this.saved=false;this.me=-1;this.told=true;this.net=null;this.t0=performance.now();NET.play();
  if(typeof SHOPS!=='undefined'){SHOPS.bank=0;SHOPS.save()}const g=document.getElementById('gover');if(g){g.hidden=true;g.innerHTML=''}this.open=false;
  CRIME.cash=0;if(CRIME.state)respawn();CRIME.cash=2000;CRIME.shown=2000;try{CLOTHES.reset()}catch(e){}if(typeof SCORE!=='undefined')SCORE.reset();ARMS.reset();this.hud();setTimeout(()=>toast('New 3-day holiday · bank your cash to multiply your score!',4.5),4800)}};
CRIME.on('busted',()=>{GAME.lifeEnd();GAME.lose()});CRIME.on('died',c=>{const all=c==='electrocuted';   /* 2.21 (Kareem): in free roam a live wire ends the whole holiday: no days are left, so the end screen comes next, not a new day on a beach */
 if(typeof PRAG!=='undefined'&&PRAG.fq){PRAG.after=()=>{GAME.lifeEnd();GAME.lose(all)};return}GAME.lifeEnd();GAME.lose(all)});   /* a blast death shows its screen later: score the day after it */
CRIME.on('respawn',()=>{ARMS.newLife();if(GAME.done)return;const n=GAME.max-GAME.lives+1;if(n>1)setTimeout(()=>{if(!CRIME.state&&!GAME.done)toast('Day '+n+' of '+GAME.max+' · Heat cleared',3)},4700)});
addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;if((e.key||'').toLowerCase()==='l')GAME.toggle()});
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#lives');if(b)GAME.toggle()});
//@@ 1070 SCORE, SCORE.reset(), addCash (more), on crime, on heat, scoreHook, SCORE_FUNNY, DEATH_FUNNY, …
// ---------- the rap sheet: on every arrest or death, tally this life's damage one line at a time, multiply by Heat, give a title ----------
const SCORE={dur:0,best:+(localStorage.getItem('boracay.best')||0),reset(){Object.assign(SCORE,{cash:0,cars:0,carV:0,kills:0,cops:0,copHit:0,prop:0,trees:0,dogs:0,heat:0,sold:0,soldV:0,
  t0:(typeof DMG!=='undefined'&&DMG.stats)?DMG.stats.topple:0,tr0:(typeof DMG!=='undefined'&&DMG.stats)?DMG.stats.trees||0:0,tv0:(typeof DMG!=='undefined'&&DMG.stats)?DMG.stats.treeV||0:0,tp0:(typeof DMG!=='undefined'&&DMG.stats)?DMG.stats.tip||0:0,d0:(typeof DMG!=='undefined'&&DMG.stats)?DMG.stats.dogs:0,b0:(typeof TREES3D!=='undefined'&&TREES3D.burned)||0,p0:(typeof POLES!=='undefined'&&POLES.stats)?POLES.stats.down:0})}};
SCORE.reset();
{const ac=addCash;addCash=function(n,x,z){if(n>0&&!CRIME.state)SCORE.cash+=Math.round(n);return ac(n,x,z)}}
CRIME.on('crime',k=>{if(k==='murder')SCORE.kills++;else if(k==='copmurder'){SCORE.kills++;SCORE.cops++}else if(k==='copassault')SCORE.copHit++;else if(k==='vandal'||k==='explosion'||k==='till')SCORE.prop++});
CRIME.on('heat',h=>{if(h>SCORE.heat)SCORE.heat=h});
function scoreHook(){if(SCORE.hooked||typeof DMG==='undefined'||!DMG.on)return;SCORE.hooked=1;
 DMG.on('wreck',v=>{if(v===car&&car.driving)return;SCORE.cars++;SCORE.carV+=Math.round(((typeof dmgMax==='function'?dmgMax(v):100)||100)*80/50)*50})}
{const iv=setInterval(()=>{scoreHook();if(SCORE.hooked)clearInterval(iv)},500)}
/* funny: a random title from the pool for each score tier */
const SCORE_FUNNY=[[["Sunburnt Nobody", "Go back to your sun lounger."], ["Professional Napper", "You peaked at the hotel breakfast buffet."], ["Lost Flip-Flop", "Nobody noticed you were here. Not even the dogs."], ["Mild Inconvenience", "A sandcastle did more damage."], ["Tourist Trap Victim", "You paid ₱500 for a coconut and called it a day."], ["Hammock Hazard", "Your greatest crime was snoring near a family."], ["Spilled Mango Shake", "Sticky. Forgettable. Gone."], ["Lobster Without a Cause", "All burn, no crime."], ["Background Extra", "You were in someone's selfie. That's your legacy."], ["Wet Towel", "Limp, damp, and quickly forgotten."]], [["Beach Bum Bandit", "The sunbathers will remember you."], ["Sandal Snatcher", "Petty, but persistent."], ["Happy Hour Hooligan", "Two-for-one cocktails, one-for-all chaos."], ["Banana Boat Bandit", "Wanted for crimes against inflatables."], ["Coconut Kleptomaniac", "No palm tree is safe."], ["Sunscreen Smuggler", "SPF 50 felony."], ["Henna Tattoo Thug", "Looks tough. Washes off in a week."], ["Jeepney Jumper", "Never once paid the fare."], ["Selfie-Stick Scoundrel", "Ruined 400 sunset photos."], ["Karaoke Criminal", "Your 'My Way' is a war crime."]], [["White Beach Menace", "Station 2 is locking its tills."], ["Halo-Halo Hoodlum", "Shaved ice, shady deeds."], ["Tricycle Terror", "The drivers have a group chat about you."], ["Fire-Dancer Felon", "You were the fire. Everything was the dance floor."], ["Tiki Bar Tyrant", "Last call was your call."], ["Mango Shake Mobster", "Blended, not stirred."], ["Bucket-Drink Bandit", "Three straws, zero remorse."], ["Hostel Hazard", "The dorm voted you off the island."], ["Pedicab Predator", "Pedalled into infamy."], ["Sandbar Scallywag", "Low tide, high crimes."]], [["Bulabog Bad News", "The kitesurfers are talking about you."], ["Kiteboard Kingpin", "Gone with the wind, and the wallets."], ["Bangka Buccaneer", "Yo ho ho and a bottle of Tanduay."], ["Reef Wrecker", "The fish have filed a complaint."], ["Paraw Pirate", "Hoisted the sails, hoisted the loot."], ["Sunset Saboteur", "You ruined golden hour for everyone."], ["Island-Hopping Hooligan", "Three islands, three warrants."], ["Night Market Nightmare", "The barbecue stalls close early now."], ["Puka Shell Pirate", "Necklaces, wallets, dignity: all taken."], ["Typhoon in Flip-Flops", "PAGASA issued a warning about you."]], [["Scourge of D'Mall", "Every shopkeeper knows your face."], ["The Bulalo Boss", "Hot soup, cold heart."], ["Godfather of Grilled Squid", "Make them an offer they can't refuse. With rice."], ["Sultan of Station 1", "The tide answers to you now."], ["Lechon Lord", "They roast the pig in your honour."], ["Marina Mafioso", "Every bangka pays protection."], ["Typhoon Signal No. 5", "Schools are closed because of you."], ["Duty-Free Don", "Tax-free, rule-free."], ["Baron of the Buffet", "Ate everything, robbed everyone."], ["Prince of Puka", "The shells whisper your name."]], [["Boracay's Most Wanted", "Your face is on every jeepney."], ["Public Enemy Number Sun", "The police have stopped taking holidays."], ["Tsunami in Board Shorts", "They had to rebuild the beach."], ["Kraken of the Visayas", "Sailors pray before passing you."], ["The Calamansi Cartel", "Small, sour, and everywhere."], ["Mayor Mayhem", "You didn't run for office. You ran over it."], ["Walking Travel Advisory", "Embassies issued warnings."], ["Coast Guard Nemesis", "They named a boat after your arrest attempts."]], [["Legend of the Island", "They'll be telling this story at sunset for years. Notorious."], ["The Sunset That Never Was", "Even the sun was afraid to set."], ["Island Mythology", "Grandmothers use your name to scare children."], ["Natural Disaster", "Insurance companies list you by name."], ["The Boracay Apocalypse", "Closed for rehabilitation. Again."], ["Final Boss of the Visayas", "Thanks for playing. Please never come back."]]];
const DEATH_FUNNY={"shot": ["Shot down", "Ventilated", "Caught a bullet instead of a tan", "Lead poisoning, rapid onset", "Should've packed a vest, not a speedo", "Became a colander"], "blast": ["Caught in the blast", "Exploded. Thoroughly.", "Became confetti", "Went out with a bang. Literally.", "Scattered across three resorts", "Now a firework show"], "hit": ["Hit by a vehicle", "Became a speed bump", "Jaywalking: 0, Jeepney: 1", "Flattened like a pancake", "Tricycle'd", "Forgot to look both ways"], "drown": ["Drowned", "Swam with the fishes. Permanently.", "The sea said no", "Forgot humans need air", "Fed the reef", "Sank like a Tanduay bottle"], "fall": ["Hit the ground without a chute", "Gravity: undefeated", "Tried to fly. Couldn't.", "Found the ground. Quickly.", "Skydiving, minus the chute", "Pancaked"], "electrocuted": ["Electrocuted", "Extra crispy", "Lit up like the Christmas lights", "Took 10,000 volts to the face", "Now glows in the dark", "Shocking. Simply shocking."], "beaten": ["Beaten unconscious", "Lost the fight. And the teeth.", "Knocked into next week", "Punched into a coma", "Slept on the sand. Involuntarily.", "Got slapped by a fish vendor"]};
function deathLine(c){const L=DEATH_FUNNY[c]||DEATH_FUNNY.beaten;return L[Math.floor(Math.random()*L.length)]}
const SCORE_RANKS=[[0,'Sunburnt Nobody','Go back to your sun lounger.'],[5000,'Beach Bum Bandit','The sunbathers will remember you.'],[25000,'White Beach Menace','Station 2 is locking its tills.'],
 [80000,'Bulabog Bad News','The kitesurfers are talking about you.'],[200000,'Scourge of D\'Mall','Every shopkeeper knows your face.'],[600000,'Boracay\'s Most Wanted','Your face is on every jeepney.'],
 [1500000,'Legend of the Island','They\'ll be telling this story at sunset for years. Notorious.']];
function scoreShow(){scoreHook();const S=SCORE,D=(typeof DMG!=='undefined'&&DMG.stats)?DMG.stats:{topple:0,dogs:0};
 const bn=((typeof TREES3D!=='undefined'&&TREES3D.burned)||0)-S.b0;S.trees=((D.trees||0)-(S.tr0||0))+bn;S.treeV=((D.treeV||0)-(S.tv0||0))+bn*800;S.tips=(D.tip||0)-(S.tp0||0);   /* 2.20: trees you felled (by size) and burned, and rides you tipped over, apart */S.dogs=D.dogs-S.d0;
 const P=n=>'₱'+Math.round(n).toLocaleString('en-US'),L=[];
 if(S.cash)L.push(['Cash stolen','',P(S.cash),S.cash]);
 if(S.sold)L.push(['Cars sold to mechanics',S.sold+' × '+P(S.soldV/S.sold),P(S.soldV),S.soldV]);if(S.cars)L.push(['Vehicles destroyed',S.cars+' × '+P(S.carV/S.cars),P(S.carV),S.carV]);
 if(S.kills)L.push(['People taken out',S.kills+' × ₱2,500',P(S.kills*2500),S.kills*2500]);
 if(S.cops)L.push(['Police taken out',S.cops+' × ₱10,000',P(S.cops*10000),S.cops*10000]);
 if(S.copHit)L.push(['Police assaulted',S.copHit+' × ₱1,000',P(S.copHit*1000),S.copHit*1000]);
 if(S.prop)L.push(['Property trashed',S.prop+' × ₱1,500',P(S.prop*1500),S.prop*1500]);
 if(S.trees)L.push(['Trees felled',S.trees+' × '+P(S.treeV/S.trees),P(S.treeV),S.treeV]);if(S.tips>0)L.push(['Rides tipped over',S.tips+' × ₱800',P(S.tips*800),S.tips*800]);
 {const pn=((typeof POLES!=='undefined'&&POLES.stats)?POLES.stats.down:0)-(S.p0||0);if(pn>0)L.push(['Power poles downed',pn+' × ₱2,000',P(pn*2000),pn*2000])}
 if(S.dogs)L.push(['Dogs',S.dogs+' × ₱300',P(S.dogs*300),S.dogs*300]);

 S.heat=Math.max(S.heat,CRIME.heat|0);const sub=L.reduce((a,l)=>a+l[3],0),mult=1+S.heat*.5,hh=S.heat,fin=Math.round(sub*mult);
 const el=document.getElementById('tally');el.innerHTML='';document.getElementById('fate').classList.remove('tal');if(!L.length){S.dur=0;el.hidden=true;S.reset();return}
 el.hidden=false;document.getElementById('fate').classList.add('tal');const rows=document.createElement('div'),tot=document.createElement('div');rows.className='rows';tot.className='tot';tot.innerHTML='<span>SCORE</span><em>0</em>';el.append(rows,tot);
 const te=tot.lastChild,fmt=n=>Math.round(n).toLocaleString('en-US');let shown=0;
 const roll=(to,sec)=>{const from=shown,t0=performance.now();const f=()=>{if(el.hidden)return;const k=Math.min(1,(performance.now()-t0)/(sec*1000));shown=from+(to-from)*(1-Math.pow(1-k,3));te.textContent=fmt(shown);
   tot.classList.toggle('run',k<1);if(k<1)requestAnimationFrame(f)};f()};
 const bang=(h,cls,big)=>{const r=document.createElement('div');r.className='bang '+(cls||'');r.innerHTML='<s></s>'+h;rows.appendChild(r);
   fitT();const fr=document.getElementById('frame');fr.classList.remove('shake','shakeB');void fr.offsetWidth;fr.classList.add(big?'shakeB':'shake');setTimeout(()=>fr.classList.remove('shake','shakeB'),big?700:450)};
 const fitT=()=>{/* keep the lines full size: when the card runs out of room, the oldest lines slide away so the newest line and the total stay in view (no scrolling: the burst sparks inflate scrollHeight) */
  el.style.transform='';rows.style.maxHeight='';rows.classList.remove('scr');const F=document.getElementById('fate').getBoundingClientRect();
  let over=el.getBoundingClientRect().bottom-(F.bottom-8),shift=0;
  while(over>0&&rows.children.length>1){const c=rows.firstElementChild,h=c.getBoundingClientRect().height+4;c.remove();shift+=h;over-=h}
  if(shift&&rows.animate)rows.animate([{transform:`translateY(${shift}px)`},{transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.8,.3,1)'});
  const k=Math.min(1,(F.width-12)/el.offsetWidth);if(k<1)el.style.transform=`scale(${k.toFixed(3)})`};
 let d=.9,run=0;const at=(fn,dd)=>setTimeout(fn,dd*1000);
 for(const l of L){const v=l[3];at(()=>{bang(`<span>${l[0]}</span>${l[1]?`<i>${l[1]}</i>`:''}<em>${l[2]}</em>`);run+=v;roll(run,.55)},d);d+=.95}
 at(()=>{bang(`<span>HEAT ×${mult.toFixed(1)}</span><i>Heat ${hh}</i>`,'mul');roll(fin,1.8)},d);d+=2.1;
 const rk0=SCORE_RANKS.filter(r=>fin>=r[0]).pop(),ti=SCORE_RANKS.indexOf(rk0),fp=SCORE_FUNNY[ti]||[[rk0[1],rk0[2]]],fq=fp[Math.floor(Math.random()*fp.length)],rk=[rk0[0],fq[0],fq[1]],nb=fin>S.best;if(nb){S.best=fin;try{localStorage.setItem('boracay.best',fin)}catch(_){}}
 at(()=>{tot.classList.add('final');bang(`<b>${rk[1]}</b><small>${rk[2]}${nb?' · NEW ISLAND RECORD!':' · Best: '+fmt(S.best)}</small>`,'rank',1)},d);d+=.4;
 S.dur=Math.max(4.2,d+3.4);if(typeof GAME!=='undefined')GAME.add(fin);S.reset()}
//@@ 1190 scroll-down hint
/* end screens: when LESSONS LEARNED runs past the bottom of the screen, a bouncing SCROLL DOWN button shows until you reach the end */
setInterval(()=>{const f=document.getElementById('fate');let b=document.getElementById('fateDn');
 const need=f&&!f.hidden&&f.classList.contains('l1w')&&f.scrollHeight-f.clientHeight>12&&f.scrollTop+f.clientHeight<f.scrollHeight-12;
 if(!b){if(!need)return;b=document.createElement('button');b.id='fateDn';b.type='button';b.textContent='▼ SCROLL DOWN';b.onclick=e=>{e.stopPropagation();const g=document.getElementById('fate');g.scrollBy({top:g.clientHeight*.7,behavior:'smooth'})};(document.getElementById('frame')||document.body).appendChild(b)}
 b.hidden=!need},300);
