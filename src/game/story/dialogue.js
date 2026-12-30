// The conversation box and its portraits.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1950 MIKE_IMG, SHARON_IMG, TOX_IMG, SHARON_CARD, TOX_CARD, PF_IMG, DLG

/* ================= DLG: the conversation box: a portrait with a moving mouth, typed text with a blip voice, and answer buttons =================
   Mike's real voice clips can replace the blips later (DLG.voice[k] = an array of audio URLs). */
var MIKE_IMG='data:image/webp;base64,@@b64:images/portraits/mike.webp@@';const SHARON_IMG='data:image/webp;base64,@@b64:images/portraits/shannon.webp@@',TOX_IMG='data:image/webp;base64,@@b64:images/portraits/tox.webp@@',SHARON_CARD='data:image/webp;base64,@@b64:images/portraits/shannon-card.webp@@',TOX_CARD='data:image/webp;base64,@@b64:images/portraits/tox-card.webp@@';
var PF_IMG={vend:'data:image/jpeg;base64,@@b64:images/portraits/hat-seller.jpg@@',vend2:'data:image/jpeg;base64,@@b64:images/portraits/sunglasses-seller.jpg@@',waiter:'data:image/jpeg;base64,@@b64:images/portraits/waiter.jpg@@',guard:'data:image/jpeg;base64,@@b64:images/portraits/beach-guard.jpg@@'};   /* Kareem's portraits: hat seller, sunglasses seller, waiter with a menu, beach security */
var DLG={el:null,typing:null,next:null,voice:{},
 who:{mike:{n:'Mike',f:[150,210],w:'square'},sharon:{n:'Shannon',f:[360,440],w:'sine'},tox:{n:'Tox',f:[230,290],w:'triangle'},vend:{n:'Beach seller',f:[380,460],w:'sine'},vend2:{n:'Beach seller',f:[200,260],w:'triangle'},waiter:{n:'Waiter',f:[180,240],w:'triangle'},guard:{n:'Beach security',f:[140,190],w:'square'},jun:{n:'Jun',f:[170,230],w:'triangle'},cop:{n:'Police officer',f:[120,170],w:'sawtooth'},system:{n:'',f:[0,0],w:'sine'}},
 face(k){if(k==='mike')return '<div class="dPf"><img src="'+MIKE_IMG+'" alt="Mike"><i class="dMouth"></i></div>';
  if(k==='system')return '';if(PF_IMG[k])return '<div class="dPf"><img src="'+PF_IMG[k]+'" alt="'+k+'"><i class="dMouth" style="left:40%;top:56%;width:20%"></i></div>';if(k==='sharon'||k==='tox')return '<div class="dPf"><img src="'+(k==='sharon'?SHARON_IMG:TOX_IMG)+'" alt="'+k+'"><i class="dMouth" style="'+(k==='sharon'?'left:45%;top:64%;width:17%':'left:38%;top:60%;width:22%')+'"></i></div>';const fem=k==='sharon'||k==='vend';return '<div class="dPf dSil" style="background:'+(k==='cop'?'#9fb3d9':k==='vend'?'#f6e0a8':fem?'#f7c7d2':'#bfe0f5')+'"><svg viewBox="0 0 120 130"><path d="M20 128 C20 96 40 86 60 86 C80 86 100 96 100 128 Z" fill="#fff8e8" stroke="#1b1622" stroke-width="5"/><ellipse cx="60" cy="52" rx="24" ry="29" fill="#fff8e8" stroke="#1b1622" stroke-width="5"/>'+
   (fem?'<path d="M34 50 C30 20 90 20 86 50 C92 72 96 92 86 104 M34 50 C28 72 24 92 34 104" fill="none" stroke="#1b1622" stroke-width="5" stroke-linecap="round"/>':'<path d="M36 44 C36 22 84 22 84 44 C76 36 50 34 36 44 Z" fill="#1b1622"/>')+'</svg><i class="dMouth"></i></div>'},
 /* while a line waits, a tap anywhere on the screen moves it on (not just on the box) */
 any(e){if(!this.el||e.target.closest&&(e.target.closest('#dlg')||e.target.closest('button')))return;if(this.typing){this.typing();return}if(this.next){const f=this.next;this.next=null;f()}},
 open(){if(this.el)return this.el;if(!this._any){this._any=1;document.addEventListener('click',e=>this.any(e),true)}const d=document.createElement('div');d.id='dlg';const stop=e=>e.stopPropagation();for(const ev of['pointerdown','pointerup','touchstart','touchend','mousedown'])d.addEventListener(ev,stop);
  d.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('button'))return;if(this.typing){this.typing();return}if(this.next){const f=this.next;this.next=null;f()}});
  (document.getElementById('frame')||document.body).appendChild(d);this.el=d;return d},
 close(){this.cur=null;if(this.el)this.el.remove();this.el=null;this.typing=this.next=null},
 blip(k){try{const S=SFX;if(!S||!S.on||!S.ctx)return;const c=S.ctx,W=this.who[k]||this.who.mike,o=c.createOscillator(),g=c.createGain(),t0=c.currentTime;o.type=W.w;o.frequency.value=W.f[0]+Math.random()*(W.f[1]-W.f[0]);
  g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.05,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+.07);o.connect(g);g.connect(S.master||c.destination);o.start(t0);o.stop(t0+.08)}catch(e){}},
 /* one line: resolves when the player taps after the text has finished typing */
 line(k,txt){this.cur=k;const d=this.open(),W=this.who[k]||{n:k};
  d.classList.toggle('dBig',!!this.big);d.innerHTML=this.face(k)+'<div class="dBody"><b>'+W.n+'</b><p></p><em class="dNext">NEXT ▶</em></div>';const p=d.querySelector('p'),m=d.querySelector('.dMouth'),em=d.querySelector('em');em.style.visibility='hidden';
  return new Promise(res=>{let i=0;const iv=setInterval(()=>{i++;p.textContent=txt.slice(0,i);if(m)m.classList.toggle('o',i%4<2&&/[a-z]/i.test(txt[i-1]||''));if(i%3===1&&/\S/.test(txt[i-1]||''))this.blip(k);if(i>=txt.length)done()},30);
   const done=()=>{clearInterval(iv);p.textContent=txt;if(m)m.classList.remove('o');this.typing=null;em.style.visibility='visible';this.next=res};this.typing=done})},
 /* answer buttons under the last line: resolves with the index picked */
 ask(k,opts){this.cur=null;const d=this.open();d.classList.toggle('dBig',!!this.big);d.innerHTML=this.face(k)+'<div class="dBody"><b>'+((this.who[k]||{}).n||'')+'</b><div class="dOpts"></div></div>';const o=d.querySelector('.dOpts');
  return new Promise(res=>{opts.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=e=>{e.stopPropagation();this.blip(k);res(i)};o.appendChild(b)})})}};
