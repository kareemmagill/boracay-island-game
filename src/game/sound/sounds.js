// The sound effects, all made in code.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1360 SFX

// ---------- sound: everything synthesised in WebAudio (no files). N or the speaker button mutes; saved in localStorage 'boracay.sfx' ----------
var SFX=(function(){
 const S={ctx:null,on:true,vol:.8,n:0,cap:16,master:null,noise:null,brown:null,L:{},t:0,slow:0,prevSp:0,prevVa:null,stepAcc:0,lastP:null,
  sirD:null,crowdG:0,waveG:0,introDone:false,tackle:0,lastTick:0,heat:0,ready:false};
 try{const q=JSON.parse(localStorage.getItem('boracay.sfx')||'null');if(q){S.on=q.on!==false;if(typeof q.vol==='number')S.vol=q.vol}}catch(_){}
 const save=()=>{try{localStorage.setItem('boracay.sfx',JSON.stringify({on:S.on,vol:S.vol}))}catch(_){}};
 const rnd=(a,b)=>a+Math.random()*(b-a);
 function init(){
  if(S.ctx){if(S.ctx.state==='suspended')S.ctx.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  let c;try{c=S.ctx=new AC()}catch(_){return}
  S.master=c.createGain();S.master.gain.value=S.on?S.vol:0;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.2;
  S.master.connect(comp);comp.connect(c.destination);
  const len=c.sampleRate*2;
  const b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;S.noise=b;
  const b2=c.createBuffer(1,len,c.sampleRate),d2=b2.getChannelData(0);let l=0;for(let i=0;i<len;i++){l=(l+.02*(Math.random()*2-1))/1.02;d2[i]=l*3.5}S.brown=b2;
  loops();S.ready=true;if(c.state==='suspended')c.resume()}
 ['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,init,{capture:true,passive:true}));
 // where the ears are: the player (or the car / boat)
 function ear(){if(typeof car!=='undefined'&&car.driving)return[car.x,car.z];if(typeof MODE!=='undefined'&&MODE&&MODE.focus)return[MODE.focus.x,MODE.focus.z];const p=player.position;return[p.x,p.z]}
 function place(x,z,R){if(x==null)return{g:1,p:0};const e=ear(),dx=x-e[0],dz=z-e[1],d=Math.hypot(dx,dz);R=R||120;if(d>R)return null;
  let p=0;if(d>1&&typeof pcam!=='undefined'){const m=pcam.matrixWorld.elements;p=Math.max(-1,Math.min(1,(dx*m[0]+dz*m[2])/d*Math.min(1,d/8)))}
  return{g:1/(1+d/10)*(1-d/R)*(1-d/R)+.0,p}}
 // a one-shot: returns the node to feed, or null when muted, too far, or too many playing
 function out(x,z,vol,dur,R){if(!S.ready||!S.on||S.n>=S.cap)return null;const q=place(x,z,R);if(!q||q.g*vol<.003)return null;
  const c=S.ctx,g=c.createGain();g.gain.value=q.g*vol;let tail=g;
  if(c.createStereoPanner&&q.p){const pn=c.createStereoPanner();pn.pan.value=q.p;g.connect(pn);tail=pn}
  tail.connect(S.master);S.n++;setTimeout(()=>{S.n--;try{tail.disconnect()}catch(_){}} ,(dur+.1)*1000);return g}
 function env(p,t0,a,peak,dec,end){p.setValueAtTime(0.0001,t0);p.exponentialRampToValueAtTime(Math.max(.0002,peak),t0+a);p.exponentialRampToValueAtTime(.0001,t0+a+dec);if(end)p.setValueAtTime(0,t0+a+dec+.01)}
 function tone(o,type,f0,f1,dur,v,dly){if(!o)return;const c=S.ctx,t0=c.currentTime+(dly||0),s=c.createOscillator(),g=c.createGain();s.type=type;s.frequency.setValueAtTime(f0,t0);
  if(f1&&f1!==f0)s.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t0+dur);env(g.gain,t0,.004,v,dur);s.connect(g);g.connect(o);s.start(t0);s.stop(t0+dur+.05)}
 function nz(o,dur,v,ft,f0,f1,Q,dly,brown,atk){if(!o)return;const c=S.ctx,t0=c.currentTime+(dly||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  s.buffer=brown?S.brown:S.noise;s.loop=dur>1.8;s.playbackRate.value=rnd(.9,1.1);f.type=ft||'lowpass';f.frequency.setValueAtTime(f0,t0);if(f1&&f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t0+dur);f.Q.value=Q||.7;
  env(g.gain,t0,atk||.003,v,dur);s.connect(f);f.connect(g);g.connect(o);s.start(t0,Math.random()*1.5);s.stop(t0+dur+.05)}
 // ---- the sounds
 const P={
  /* power poles: the crack of an arc, the hum of a live wire, the snap of the pole going over, a scream, catching fire, flames */
  /* taho vendor's call: "Ta-hooo!", a sung voice through vowel formants, the long "hooo" falling away */
  /* clip: a short recording kept in the page (base64 MP3), decoded the first time it is asked for; silent until then */
  clip(key,b64,x,z,rate,vol){rate=rate||1;const c=S.ctx;if(!c)return;S.clips=S.clips||{};const C=S.clips[key]||(S.clips[key]={buf:null,req:0});
   if(!C.req&&typeof b64==='string'){C.req=1;try{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);c.decodeAudioData(u.buffer,b=>{C.buf=b},()=>{})}catch(e){}}
   if(!C.buf)return false;const o=out(x,z,vol||1.3,C.buf.duration/rate+.1,60);if(!o)return true;const b=c.createBufferSource();b.buffer=C.buf;b.playbackRate.value=rate;b.connect(o);b.start();return true},
  /* a lifeguard's pea whistle: two sharp trilled blasts */
  whistle(x,z){const c=S.ctx,o=out(x,z,1.3,1.3,160);if(!o)return;const t0=c.currentTime;
   for(const [st,dur] of [[0,.38],[.55,.6]]){const s=c.createOscillator(),g=c.createGain(),tr=c.createOscillator(),tg=c.createGain();s.type='square';s.frequency.value=2900;
    tr.frequency.value=34;tg.gain.value=260;tr.connect(tg);tg.connect(s.frequency);g.gain.setValueAtTime(0,t0+st);g.gain.linearRampToValueAtTime(.16,t0+st+.02);g.gain.setValueAtTime(.16,t0+st+dur-.05);g.gain.linearRampToValueAtTime(0,t0+st+dur);
    s.connect(g);g.connect(o);s.start(t0+st);tr.start(t0+st);s.stop(t0+st+dur+.02);tr.stop(t0+st+dur+.02)}},
  taho(x,z,rate){rate=rate||1;const c=S.ctx;
   if(S.tahoBuf){const o=out(x,z,1.5,S.tahoBuf.duration/rate+.1,120);if(!o)return;const b=c.createBufferSource();b.buffer=S.tahoBuf;b.playbackRate.value=rate;b.connect(o);b.start();return}
   if(!S.tahoReq&&typeof TAHO_MP3==='string'){S.tahoReq=1;try{const bin=atob(TAHO_MP3),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    c.decodeAudioData(u.buffer,buf=>{S.tahoBuf=buf},()=>{})}catch(e){}}
   const o=out(x,z,1.1,1.7,90);if(!o)return;const t0=c.currentTime,f0=rnd(270,330)*rate;
   const voice=(st,dur,fa,fb,v,fr,fe)=>{const s=c.createOscillator(),g=c.createGain();s.type='sawtooth';s.frequency.setValueAtTime(fr,t0+st);s.frequency.exponentialRampToValueAtTime(fe,t0+st+dur);
    const vib=c.createOscillator(),vg=c.createGain();vib.frequency.value=5.5;vg.gain.value=fr*.012;vib.connect(vg);vg.connect(s.frequency);
    g.gain.setValueAtTime(.0001,t0+st);g.gain.exponentialRampToValueAtTime(v,t0+st+.04);g.gain.setValueAtTime(v,t0+st+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t0+st+dur);s.connect(g);
    for(const [ff,q,k] of [[fa,6,1],[fb,8,.5]]){const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=ff;bp.Q.value=q;const kg=c.createGain();kg.gain.value=k;g.connect(bp);bp.connect(kg);kg.connect(o)}
    s.start(t0+st);vib.start(t0+st);s.stop(t0+st+dur+.05);vib.stop(t0+st+dur+.05)};
   nz(o,.03,.25,'highpass',3500,3500,1);voice(.02,.2,800,1250,.9,f0*1.12,f0*1.1);   /* "ta" */
   nz(o,.14,.12,'bandpass',1200,900,1.2,.22);voice(.3,1.25,360,800,1.1,f0*1.12,f0*.84)},  /* "hooo" */
  zap(x,z,k){const o=out(x,z,.9*(k||1),.5,120);nz(o,.12,.9,'highpass',2500,6000,1.2);tone(o,'sawtooth',120,60,.25,.25);nz(o,.3,.45,'bandpass',1800,900,3,.05)},
  buzz(x,z,k){const o=out(x,z,.5*(k||1),.7,60);tone(o,'sawtooth',60,60,.6,.16);tone(o,'square',120,120,.6,.07);nz(o,.5,.14,'bandpass',3000,3000,4)},
  snap(x,z){const o=out(x,z,1.3,1.4,200);nz(o,.25,1.2,'highpass',1500,5000,1);tone(o,'sine',110,40,.6,.8);nz(o,1.1,.5,'lowpass',900,120,.7,.05,true)},
  scream(x,z,k){const o=out(x,z,1.1*(k||1),1.5,90);if(!o)return;const c=S.ctx,t0=c.currentTime,b=rnd(.8,1.35),s=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),f=c.createBiquadFilter(),f2=c.createBiquadFilter(),g=c.createGain();
   s.type='sawtooth';s.frequency.setValueAtTime(480*b,t0);s.frequency.linearRampToValueAtTime(900*b,t0+.16);s.frequency.linearRampToValueAtTime(780*b,t0+.9);s.frequency.exponentialRampToValueAtTime(360*b,t0+1.3);
   l.frequency.value=rnd(6,10);lg.gain.value=30*b;l.connect(lg);lg.connect(s.frequency);f.type='bandpass';f.frequency.value=1000*b;f.Q.value=3;f2.type='bandpass';f2.frequency.value=2700*b;f2.Q.value=5;
   g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.55,t0+.06);g.gain.linearRampToValueAtTime(.4,t0+1);g.gain.exponentialRampToValueAtTime(.0001,t0+1.35);
   s.connect(f);s.connect(f2);f.connect(g);f2.connect(g);g.connect(o);s.start(t0);l.start(t0);s.stop(t0+1.4);l.stop(t0+1.4);nz(o,1.1,.1,'bandpass',3200,2200,2)},
  ignite(x,z,k){const o=out(x,z,1.2*(k||1),1.2,120);nz(o,.9,1,'lowpass',300,2600,.8,0,true,.06);nz(o,.6,.35,'highpass',2000,4000,1,.1)},
  burn(x,z){const o=out(x,z,.6,.6,50);nz(o,.5,.3,'bandpass',900,1400,1.5,0,true);nz(o,.08,.4,'highpass',3000,3000,2,.12);nz(o,.06,.35,'highpass',3500,3500,2,.3)},
  /* rides: hoof clops (softer on sand, a splash in the shallows), a whinny, skateboard wheels and the board's clack */
  clop(x,z,sand,wet,v){const o=out(x,z,1,.2,60);if(!o)return;const k=Math.min(1,.45+v*.03);
   if(wet){nz(o,.14,.18*k,'bandpass',1300,500,1.2);return}
   if(sand){nz(o,.07,.16*k,'lowpass',520,260,.7);tone(o,'sine',95,60,.07,.16*k);return}
   tone(o,'square',1150,720,.025,.07*k);tone(o,'triangle',420,260,.06,.2*k);nz(o,.035,.08*k,'bandpass',2600,1800,1.5)},
  neigh(x,z){const o=out(x,z,1,1.2,90);if(!o)return;tone(o,'sawtooth',820,1350,.14,.06);tone(o,'sawtooth',1300,760,.45,.055,.13);tone(o,'sawtooth',760,520,.4,.04,.58);nz(o,.5,.05,'bandpass',900,600,1,.1)},
  roll(x,z,v,road){const o=out(x,z,1,.2,40);if(!o)return;nz(o,.15,Math.min(.16,.04+v*.007),'lowpass',(road?260:170)+v*25,(road?240:150)+v*20,.8,0,true,.03)},
  clack(x,z,k){const o=out(x,z,1,.15,60);if(!o)return;tone(o,'square',300,150,.05,.16*k);nz(o,.05,.16*k,'bandpass',2000,1100,2)},
  step(x,z,sand){const o=out(x,z,1,.12,30);nz(o,sand?.07:.05,sand?.09:.12,sand?'lowpass':'bandpass',sand?600:1900,sand?300:1200,sand?.7:1.2)},
  punch(x,z){const o=out(x,z,1,.25);nz(o,.07,.55,'lowpass',1400,300);tone(o,'sine',150,55,.12,.6)},
  swing(x,z){const o=out(x,z,1,.25);nz(o,.13,.22,'bandpass',600,2200,1.6,0,false,.03)},
  swish(x,z){const o=out(x,z,1,.3);nz(o,.18,.35,'bandpass',900,4200,2.2,0,false,.03)},
  stab(x,z){const o=out(x,z,1,.25);nz(o,.09,.4,'bandpass',500,250,1.5);tone(o,'sine',110,60,.1,.35)},
  /* each gun its own voice: pistol a crisp crack; shotgun a deep blast and the pump; Uzi a short thin rattle; sniper a hard crack rolling
     away across the island and the bolt; grenade launcher a hollow thoomp; flamethrower a roaring whoosh */
  shot(x,z,cop,k){k=k||'pistol';const v=(cop?.85:1)*(k==='uzi'?.72:k==='sniper'?1.25:k==='shotgun'?1.15:1);
   const o=out(x,z,v,k==='sniper'?2:k==='shotgun'?1:.75,k==='sniper'?260:k==='shotgun'?190:160);if(!o)return;
   if(k==='shotgun'){nz(o,.2,1.3,'lowpass',3800,300,.7);tone(o,'sine',110,38,.24,.8);nz(o,.7,.5,'lowpass',500,90,.7,.04,true);nz(o,.05,.3,'bandpass',2400,1700,3,.42);nz(o,.05,.32,'bandpass',1500,1100,3,.56);return}
   if(k==='uzi'){nz(o,.05,.85,'highpass',2600,1500,.8);tone(o,'square',520,180,.035,.25);nz(o,.12,.16,'lowpass',1600,500,.7,.02,true);return}
   if(k==='sniper'){nz(o,.06,1.5,'highpass',3500,1800,.7);tone(o,'square',300,40,.09,.55);nz(o,1.6,.45,'lowpass',900,70,.6,.08,true,.02);nz(o,.9,.18,'bandpass',600,250,.8,.55,true,.05);nz(o,.04,.22,'bandpass',2200,1600,4,1.05);nz(o,.05,.25,'bandpass',1300,900,4,1.25);return}
   if(k==='gl'){tone(o,'sine',190,55,.22,.9);nz(o,.18,.5,'lowpass',700,150,.8);tone(o,'triangle',420,160,.08,.18,.02);return}
   if(k==='flame'){nz(o,.55,.7,'bandpass',300,1400,.9,0,false,.05);nz(o,.6,.5,'lowpass',260,120,.7,0,true,.08);return}
   nz(o,.12,1.1,'lowpass',6000,900);tone(o,'square',220,45,.07,.5);nz(o,.55,.4,'lowpass',700,120,.7,.03,true)},
  impact(x,z){const o=out(x,z,1,.15,60);nz(o,.04,.35,'highpass',2600,1800,1)},
  boom(x,z){const o=out(x,z,1.6,2.6,240);nz(o,2.2,1.4,'lowpass',1100,50,.6,0,true,.01);tone(o,'sine',75,26,1.4,1.1);nz(o,.35,.9,'lowpass',4500,500);nz(o,1.2,.25,'highpass',2500,4000,.7,.2,false,.05)},
  thud(x,z,v){const o=out(x,z,v||1,.5);tone(o,'sine',95,38,.3,.8);nz(o,.18,.5,'lowpass',500,120)},
  crash(x,z,k){const o=out(x,z,Math.min(1.4,.4+k*.08),.9);nz(o,.45,.9,'lowpass',2600,200,.8);tone(o,'sine',80,35,.35,.8);nz(o,.6,.3,'highpass',3000,5000,2,.05)},
  /* 2.35 (bug #52): through a wormhole: sucked in, a rising warble, a thump as you come out, and a shimmer dying away */
  worm(){const o=out(null,null,1.3,1.9);if(!o)return;nz(o,.55,.75,'bandpass',260,4200,2.4,0,false,.32);tone(o,'sine',80,920,.52,.42,0);tone(o,'triangle',121,1390,.52,.2,.02);tone(o,'sine',560,46,.42,.85,.5);nz(o,.8,.55,'lowpass',4600,220,1,.5);[1568,2093,2637,3136].forEach((f,i)=>tone(o,'sine',f,f*.99,.5,.11,.58+i*.08))},
  way(){const o=out(null,null,.8,1);tone(o,'triangle',1319,1319,.12,.24,0);tone(o,'triangle',1976,1976,.22,.22,.09)},
coin(n){const o=out(null,null,.8,1);const f=[1568,2093,2637];const k=n>300?3:n>80?2:1;for(let i=0;i<k;i++)tone(o,'triangle',f[i],f[i],.16,.28,i*.07);nz(o,.05,.08,'highpass',6000,6000,1)},
  till(){const o=out(null,null,1,1.4);nz(o,.12,.4,'bandpass',900,400,1.2);tone(o,'triangle',2093,2093,.5,.35,.12);tone(o,'triangle',2637,2637,.7,.3,.2);for(let i=0;i<5;i++)tone(o,'triangle',rnd(1800,3200),0,.08,.12,.3+i*.05)},
  cuff(){const o=out(null,null,1,.6);for(const d of[0,.1,.22]){nz(o,.025,.5,'highpass',3500,3500,2,d);tone(o,'square',2800,2200,.03,.12,d)}},
  heat(){const o=out(null,null,1,.6);tone(o,'square',660,660,.09,.12);tone(o,'square',880,880,.14,.12,.11)},
  arrested(){const o=out(null,null,1,1.6);tone(o,'sawtooth',196,196,.45,.25);tone(o,'sawtooth',147,147,.8,.28,.4);tone(o,'square',98,98,.9,.12,.4)},
  dead(){const o=out(null,null,1,2);[392,311,262,196].forEach((f,i)=>tone(o,'sawtooth',f,f*.98,.5,.22,i*.32));nz(o,1.4,.15,'lowpass',800,100,.7,1)},
  bangLine(){const o=out(null,null,1,.8);nz(o,.45,.9,'lowpass',3000,150,.8,0,true,.005);tone(o,'sine',120,40,.35,.9);nz(o,.15,.4,'highpass',2000,4000,1)},
  tick(p){const o=out(null,null,.6,.1);tone(o,'square',500+p*900,0,.03,.07)},
  fanfare(){const o=out(null,null,1,2.4);[523,659,784,1047].forEach((f,i)=>tone(o,'triangle',f,f,.22,.3,i*.11));[523,659,784,1047].forEach(f=>tone(o,'sawtooth',f,f,1.2,.09,.48));nz(o,.6,.5,'lowpass',2400,200,.7,.44,true)},
  click(){const o=out(null,null,1,.1);tone(o,'square',1700,1300,.025,.12)},
  tap(){const o=out(null,null,1,.1);tone(o,'sine',950,700,.035,.12)},
  bark(x,z){const o=out(x,z,1,.6,70);const f=rnd(330,480);for(const d of[0,.17]){tone(o,'sawtooth',f,f*.65,.11,.25,d);nz(o,.08,.2,'bandpass',f*2,f*1.2,3,d)}},
  /* 2.33: the island's own noises, all made here: a rooster, clucking hens, dogs a few yards off, sparrows, a tokay gecko, thunder */
  crow(x,z){const o=out(x,z,1.5,2.2,190);if(!o)return;const c=S.ctx,t0=c.currentTime,b=rnd(.88,1.14),s=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter(),f2=c.createBiquadFilter(),h=c.createGain(),L=rnd(.7,1.15);s.type='sawtooth';
   f.type='bandpass';f.frequency.value=1150*b;f.Q.value=2.2;f2.type='bandpass';f2.frequency.value=2500*b;f2.Q.value=3;h.gain.value=.6;s.connect(f);s.connect(f2);f.connect(g);f2.connect(h);h.connect(g);g.connect(o);
   const F=s.frequency,G=g.gain,N=[[0,.15,430,560,.5],[.2,.12,620,700,.6],[.36,.22,640,820,.7],[.62,L,900,560,.9]];G.setValueAtTime(.0001,t0);
   for(const [a,d,f0,f1,v] of N){const q=t0+a;F.setValueAtTime(f0*b,q);if(d>.5){F.linearRampToValueAtTime(960*b,q+.14);F.setValueAtTime(950*b,q+d*.55);F.exponentialRampToValueAtTime(f1*b,q+d)}else F.exponentialRampToValueAtTime(f1*b,q+d);
    G.setValueAtTime(.0001,q);G.exponentialRampToValueAtTime(v*.5,q+.03);G.setValueAtTime(v*.5,q+d*.7);G.exponentialRampToValueAtTime(.0001,q+d)}s.start(t0);s.stop(t0+2)},
  cluck(x,z){const o=out(x,z,.7,.7,26);if(!o)return;const n=1+(Math.random()*3|0);for(let i=0;i<n;i++){const f=rnd(520,680);tone(o,'sawtooth',f,f*.7,.06,.26,i*.17);nz(o,.05,.22,'bandpass',1500,1000,3,i*.17)}},
  yap(x,z){const o=out(x,z,1.5,2,190);if(!o)return;const c=S.ctx,lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1100;lp.connect(o);const f=rnd(260,460),n=2+(Math.random()*4|0);for(let i=0;i<n;i++){const d=i*rnd(.24,.34);tone(lp,'sawtooth',f*rnd(.95,1.08),f*.6,.12,.7,d);nz(lp,.09,.45,'bandpass',f*2,f*1.2,3,d)}},
  chirp(x,z){const o=out(x,z,.5,.9,45);if(!o)return;const f=rnd(2900,4300),n=2+(Math.random()*5|0);for(let i=0;i<n;i++)tone(o,'sine',f*rnd(.95,1.05),f*rnd(1.12,1.35),.05,.12,i*rnd(.09,.13))},
  gecko(x,z){const o=out(x,z,1.1,4.4,70);if(!o)return;const n=4+(Math.random()*3|0);for(let i=0;i<n;i++){const d=i*.62;tone(o,'square',720,560,.09,.07,d);nz(o,.05,.10,'bandpass',1600,1200,4,d);tone(o,'sawtooth',400,300,.17,.11,d+.17)}},
  thunder(){const o=out(null,null,1.1,6);nz(o,4.6,1.1,'lowpass',190,45,.7,0,true,.5);nz(o,2.2,.5,'lowpass',420,70,.6,.7,true,.2);tone(o,'sine',52,30,2.6,.22,.3)},
  horn(){const o=out(null,null,1,.6);tone(o,'square',392,392,.45,.18);tone(o,'square',494,494,.45,.15)},
  whoosh(dur){const o=out(null,null,1,dur+.5);if(!o)return;const c=S.ctx,t0=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=S.noise;s.loop=true;f.type='bandpass';f.Q.value=.9;
   f.frequency.setValueAtTime(250,t0);f.frequency.exponentialRampToValueAtTime(700,t0+dur*.35);f.frequency.exponentialRampToValueAtTime(2600,t0+dur*.62);f.frequency.exponentialRampToValueAtTime(300,t0+dur);
   g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.12,t0+dur*.3);g.gain.exponentialRampToValueAtTime(.55,t0+dur*.62);g.gain.exponentialRampToValueAtTime(.08,t0+dur*.85);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
   s.connect(f);f.connect(g);g.connect(o);s.start(t0);s.stop(t0+dur+.05)}
 };
 // ---- continuous sounds: built once, their gains follow the game every frame
 function loop(name,mk){const c=S.ctx,g=c.createGain();g.gain.value=0;let tail=g;if(c.createStereoPanner){const p=c.createStereoPanner();g.connect(p);tail=p;S.L[name+'P']=p}tail.connect(S.master);S.L[name]=Object.assign({g},mk(g))}
 function src(buf,ft,f,Q,to){const c=S.ctx,s=c.createBufferSource(),fl=c.createBiquadFilter();s.buffer=buf;s.loop=true;fl.type=ft;fl.frequency.value=f;fl.Q.value=Q||.7;s.connect(fl);fl.connect(to);s.start(0,Math.random()*1.9);return{s,f:fl}}
 function osc(type,f,to,v){const c=S.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.value=v==null?1:v;o.connect(g);g.connect(to);o.start();return{o,g}}
 function loops(){const c=S.ctx;
  loop('eng',g=>{const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.Q.value=2;lp.connect(g);const a=osc('sawtooth',50,lp,.6),b=osc('square',25,lp,.4),n=src(S.brown,'lowpass',400,.7,lp);return{lp,a,b}});
  loop('boat',g=>{const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;lp.connect(g);const a=osc('sawtooth',38,lp,.7),b=osc('square',76,lp,0);src(S.noise,'bandpass',300,.8,lp);return{a,b,lp}});   /* dinghy2: b = the outboard's whine */
  /* ev: electric motors (e-trike, golf cart) hardly make a sound: a faint whine that rises with speed over tyre hum; pedal vehicles get only the tyres */
  loop('ev',g=>{const a=osc('sine',180,g,.35),b=osc('triangle',360,g,.08),t=src(S.brown,'lowpass',260,.7,g);return{a,b,t}});
  loop('wind',g=>({n:src(S.noise,'bandpass',520,.6,g)}));
  loop('skid',g=>({n:src(S.noise,'bandpass',1300,4,g)}));
  loop('fire',g=>{const crack=c.createGain();crack.connect(g);src(S.noise,'highpass',1800,.7,crack);src(S.brown,'lowpass',380,.7,g);return{crack}});
  loop('siren',g=>{const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.8;bp.connect(g);const a=osc('triangle',700,bp,1),b=osc('square',700,bp,.15);return{a,b}});
  loop('heli',g=>{const am=c.createGain();am.gain.value=.5;am.connect(g);const n=src(S.brown,'lowpass',260,.9,am);const lfo=c.createOscillator(),lg=c.createGain();lfo.type='square';lfo.frequency.value=17;lg.gain.value=.5;lfo.connect(lg);lg.connect(am.gain);lfo.start();return{lfo}});
  loop('waves',g=>({n:src(S.brown,'lowpass',700,.6,g)}));
  loop('rain',g=>{const a=src(S.noise,'bandpass',2100,.5,g),l=c.createGain();l.gain.value=.9;l.connect(g);src(S.brown,'lowpass',520,.7,l);return{a}});
  loop('palm',g=>({n:src(S.noise,'bandpass',2300,.55,g)}));
  loop('cicada',g=>{const am=c.createGain();am.gain.value=.55;am.connect(g);src(S.noise,'bandpass',5400,9,am);osc('sawtooth',5150,am,.025);const l=c.createOscillator(),lg=c.createGain();l.type='triangle';l.frequency.value=62;lg.gain.value=.45;l.connect(lg);lg.connect(am.gain);l.start();return{am}});
  loop('cricket',g=>{const am=c.createGain();am.gain.value=.5;am.connect(g);osc('sine',4380,am,.6);osc('sine',4610,am,.35);const l=c.createOscillator(),lg=c.createGain();l.type='square';l.frequency.value=27;lg.gain.value=.5;l.connect(lg);lg.connect(am.gain);l.start();const p=c.createOscillator(),pg=c.createGain();p.frequency.value=1.35;pg.gain.value=.4;p.connect(pg);pg.connect(am.gain);p.start();return{am}});
  loop('kara',g=>{const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.Q.value=.5;lp.connect(g);return{lp}});
  loop('crowd',g=>{const n=src(S.noise,'bandpass',650,1.4,g);const m=src(S.noise,'bandpass',1100,2,g);return{n,m}});
 }
 const set=(L,v,k)=>{if(!L)return;const c=S.ctx;L.g.gain.setTargetAtTime(S.on?Math.max(0,v):0,c.currentTime,k||.08)};
 const pan=(name,x,z)=>{const p=S.L[name+'P'];if(!p)return;const q=place(x,z,999);if(q)p.pan.setTargetAtTime(q.p*.8,S.ctx.currentTime,.1)};
 /* 2.33: somebody's videoke machine a few houses away. The tune is made up here, note by note, from the spot's own number: four chords round and
    round, a bass, a tinny beat, and a neighbour who slides up to the notes and does not always get there */
 const kdN=d=>Math.max(0,Math.min(1,(d-4)/81));
 function kNote(type,m,t0,d,v,sing){const c=S.ctx,s=c.createOscillator(),g=c.createGain(),f=440*Math.pow(2,(m-69)/12);s.type=type;const off=sing?Math.pow(2,rnd(-.45,.35)/12):1;
  if(sing){s.frequency.setValueAtTime(f*off*.93,t0);s.frequency.linearRampToValueAtTime(f*off,t0+Math.min(.14,d*.4));const w=c.createOscillator(),wg=c.createGain();w.frequency.value=5.6;wg.gain.setValueAtTime(0,t0);wg.gain.linearRampToValueAtTime(f*.017,t0+d);w.connect(wg);wg.connect(s.frequency);w.start(t0);w.stop(t0+d+.1)}else s.frequency.value=f;
  g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+(sing?.05:.012));g.gain.setValueAtTime(v*.8,t0+d*.7);g.gain.linearRampToValueAtTime(.0001,t0+d);s.connect(g);
  if(sing)for(const [q,k] of [[780,1],[1250,.7]]){const b=c.createBiquadFilter(),h=c.createGain();b.type='bandpass';b.frequency.value=q;b.Q.value=2.5;h.gain.value=k;g.connect(b);b.connect(h);h.connect(S.L.kara.lp)}else g.connect(S.L.kara.lp);s.start(t0);s.stop(t0+d+.05)}
 function kBeat(sd,n,t0){const b=.36,rs=k=>{const x=Math.sin(sd*12.9898+k*78.233)*43758.5453;return x-Math.floor(x)},root=45+Math.floor(rs(1)*6),PR=[[0,5,9,7],[0,9,5,7],[9,5,0,7],[0,4,5,7]][Math.floor(rs(2)*4)],bar=Math.floor(n/8),e=n%8,ch=PR[bar%4],mi=ch===9||ch===4;
  if(e===0||e===5)kNote('triangle',root+ch-(ch>6?12:0),t0,b*2.4,.5);if(e%2===0)for(const q of [0,mi?3:4,7])kNote('triangle',root+12+ch+q,t0,b*1.5,.07);
  {const c=S.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=S.noise;f.type='bandpass';f.frequency.value=e%4===2?1500:e%4===0?240:5200;g.gain.setValueAtTime(e%2?.05:.22,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+.1);s.connect(f);f.connect(g);g.connect(S.L.kara.lp);s.start(t0,rnd(0,1.5));s.stop(t0+.12)}
  const ph=bar%8,line=ph===6||ph===7?20+ph:ph%4,PT=[0,2,4,7,9,12,14];   /* the line comes back every four bars, with a different end; one bar in eight she takes a breath */
  if(ph!==7||e<3){const r=rs(line*8+e+10);if(r<.62||e===0){const deg=Math.max(0,Math.min(6,Math.round(2+2.4*Math.sin(line*1.7+e*.8+sd)+rs(line*8+e+90)*2)));kNote('sawtooth',root+24+PT[deg],t0+rnd(0,.05),b*(r<.2?2.6:1.25),.42,true)}}}
 /* everything that lives and blows round you, twice a second: each where it belongs and at its own time of day */
 function island(ex,ez,el){const A=ISL.anch,ph=typeof NIGHT!=='undefined'&&NIGHT.on?3:typeof TOD!=='undefined'?TOD.ph:1,rk=WET.value.y,q=S.amb||(S.amb={cock:3,dog:9,chirp:2,gek:12,cl:1}),tick=(k,a,b)=>{if((q[k]-=.5)>0)return false;q[k]=rnd(a,b);return true};
  let tr=0,pm=0,T=null;if(typeof TREES3D!=='undefined'&&TREES3D.cells)treesNear(ex,ez,20,i=>{if(PALM.T.includes(TREES[i][0]))pm++;else tr++;if(Math.random()<.2)T=TREES[i]});
  S.palmG=Math.min(.055,(pm*.006+tr*.0025))*(1+rk*.8);S.cicG=ph<3&&rk<.15?Math.min(.030,Math.max(0,tr-5)*.0022)*(ph===1?1:.6):0;S.criG=ph>1&&rk<.3&&el>1.2?(ph===3?.030:.016)*Math.min(1,.35+tr*.08):0;
  S.rainG=rk*(typeof RAIN!=='undefined'&&RAIN.in_?.09:.16);
  if(T&&ph<3&&rk<.1&&tick('chirp',1.2,5))P.chirp(T[1],T[3]);if(!A)return;
  const pick=(L,r0,r1)=>{let b=null,n=0;for(const a of L){const d=Math.hypot(a[0]-ex,a[2]-ez);if(d>r0&&d<r1&&Math.random()<1/++n)b=a}return b};
  if(rk<.25){let a;if(tick('cock',ph===0?5:16,ph===0?14:46)&&(a=pick(A.hen,4,170)))P.crow(a[0],a[2]);if(ph<3&&tick('cl',1.5,4)&&(a=pick(A.hen,0,18)))P.cluck(a[0],a[2])}
  if(tick('dog',11,34)){let a=null;if(typeof DOG!=='undefined'&&DOG.list){const L=DOG.list.filter(d=>d.on&&!d.dead&&Math.hypot(d.x-ex,d.z-ez)<150);if(L.length)a=L[Math.random()*L.length|0]}if(a)P.yap(a.x,a.z);else{const b=pick(A.sweep,25,150);if(b)P.yap(b[0],b[2])}}
  if(ph>1&&tick('gek',14,40)){const a=pick(A.sweep.concat(A.bench),2,55);if(a)P.gecko(a[0],a[2])}
  /* videoke: at sunset and night everywhere, by day at every other house, never in the morning */
  let k=null,kd=85;if(ph>0)A.kara.forEach((a,i)=>{if(ph===1&&i%2)return;const d=Math.hypot(a[0]-ex,a[2]-ez);if(d<kd){kd=d;k=[a,i]}});S.karD=k?kd:null;S.kar=k}
 // ---- the per-frame part
 function step(dt){if(!S.ready||!dt)return;const c=S.ctx,now=c.currentTime;S.t+=dt;const e=ear(),ex=e[0],ez=e[1];
  // car engine, skids, crashes
  const drv=typeof car!=='undefined'&&car.driving;let sp=0;
  const vn=drv&&typeof VT!=='undefined'&&VT[car.type]?VT[car.type].n:'',elec=vn==='e-trike'||vn==='golf cart'||vn==='e-bike',pedal=vn==='bicycle'||vn==='pedicab'||vn==='mountain bike';
  if(drv&&(elec||pedal)){sp=Math.hypot(car.vx,car.vz);set(S.L.eng,0,.15);const E=S.L.ev;
   if(E){const w=elec?Math.min(1,sp/3):0;E.a.g.gain.setTargetAtTime(.35*w,now,.1);E.b.g.gain.setTargetAtTime(.08*w,now,.1);
    E.a.o.frequency.setTargetAtTime(170+sp*48,now,.08);E.b.o.frequency.setTargetAtTime(2*(170+sp*48)+7,now,.08);E.t.f.frequency.setTargetAtTime(180+sp*25,now,.1);
    set(E,sp<.4?0:Math.min(elec?.075:.05,.012+sp*.006))}
   const va=sp>2?Math.atan2(car.vx,car.vz):null;let turn=0;if(va!=null&&S.prevVa!=null){let d=va-S.prevVa;d=Math.atan2(Math.sin(d),Math.cos(d));turn=Math.abs(d)/dt}S.prevVa=va;
   set(S.L.skid,sp>6&&(K[' ']||turn>1.1)?Math.min(.15,.04+sp*.005):0,.05);if(S.prevSp-sp>4.5)P.crash(car.x,car.z,S.prevSp-sp);S.prevSp=sp}
  else if(drv){if(S.L.ev)set(S.L.ev,0,.15);sp=Math.hypot(car.vx,car.vz);const bike=car.P&&car.P.bike,gear=Math.min(4,Math.floor(sp/9)),r=(sp-gear*9)/9,base=bike?62:42,f=base*(1+gear*.22+r*.9);
   const L=S.L.eng;L.a.o.frequency.setTargetAtTime(f,now,.05);L.b.o.frequency.setTargetAtTime(f/2,now,.05);L.lp.frequency.setTargetAtTime(500+sp*40+(bike?600:0),now,.1);
   const thr=(K.w||K.arrowup||(typeof driveInput==='function'&&driveInput().acc>0))?1:0;set(L,(bike?.09:.13)+thr*.07+Math.min(.06,sp*.003));
   const va=sp>2?Math.atan2(car.vx,car.vz):null;let turn=0;if(va!=null&&S.prevVa!=null){let d=va-S.prevVa;d=Math.atan2(Math.sin(d),Math.cos(d));turn=Math.abs(d)/dt}S.prevVa=va;
   const skid=sp>6&&(K[' ']||turn>1.1)?Math.min(.22,.06+sp*.006):0;set(S.L.skid,skid,.05);
   if(S.prevSp-sp>4.5)P.crash(car.x,car.z,S.prevSp-sp);S.prevSp=sp}
  else{set(S.L.eng,0,.15);if(S.L.ev)set(S.L.ev,0,.15);set(S.L.skid,0,.05);S.prevSp=0;S.prevVa=null}
  // boats: motor, or wind for a sail
  const B=typeof MODE!=='undefined'&&MODE&&MODE.name==='boat'&&MODE.B;
  if(B){const u=Math.abs(B.u||0);if(B.k){set(S.L.boat,0);set(S.L.wind,.05+Math.min(.15,u*.025))}else{const dw=B.dg?52+u*4.5+Math.abs(B.thr||0)*10:0;S.L.boat.a.o.frequency.setTargetAtTime(B.dg?dw:B.fast?44+u*8:34+u*6,now,.08);S.L.boat.lp.frequency.setTargetAtTime(B.dg?380+u*45:B.fast?460+u*120:300+u*90,now,.1);/* dinghy2: a screaming two-stroke, revs climb with speed and throttle */if(S.L.boat.b){S.L.boat.b.o.frequency.setTargetAtTime(B.dg?dw*1.5:76,now,.08);S.L.boat.b.g.gain.setTargetAtTime(B.dg?.05+Math.min(.05,u*.003):0,now,.1)}set(S.L.boat,B.dg?.09+Math.min(.1,u*.008):.08+Math.min(.12,u*.02));set(S.L.wind,Math.min(.06,u*.008))}}
  else{set(S.L.boat,0,.2);if(!(typeof KITE!=='undefined'&&MODE&&MODE.name==='kite'))set(S.L.wind,0,.3);else set(S.L.wind,.12)}
  // footsteps
  const p=player.position,foot=!drv&&!(typeof MODE!=='undefined'&&MODE)&&pAnim.pose!=='swim';
  if(foot&&S.lastP){const m=Math.hypot(p.x-S.lastP[0],p.z-S.lastP[1]);if(m<3){S.stepAcc+=m;const stride=m/dt>4.5?1.05:.75;if(S.stepAcc>stride){S.stepAcc=0;P.step(p.x,p.z,islandElev(p.x,p.z)<2.6)}}}
  S.lastP=[p.x,p.z];
  // tackled
  if(typeof POLICE!=='undefined'){const tk=POLICE.tackleT>0;if(tk&&!S.tackle)P.thud(null,null,1.1);S.tackle=tk}
  // fire near you: burning cars, trees and buildings
  let fire=0;const add=(x,z,w)=>{const d=Math.hypot(x-ex,z-ez);if(d<70)fire+=w*(1-d/70)*(1-d/70)};
  if(typeof VEH!=='undefined')for(const v of VEH)if(v&&v.burnT!=null)add(v.x,v.z,1);if(drv&&car.burnT!=null)fire+=1;
  if(typeof BFIRE!=='undefined')for(const o of BFIRE.on)add(o.x,o.z,2.2);
  if(typeof TREES3D!=='undefined'&&TREES3D.burnN)for(let k=0;k<8;k++)if(TREES3D.BI[k]>=0)add(TREES3D.BX[k],TREES3D.BZ[k],.8);
  set(S.L.fire,Math.min(.35,fire*.16),.2);if(fire>0)S.L.fire.crack.gain.setTargetAtTime(Math.random()<.25?1.6:.35,now,.02);
  // sirens: the nearest police car chasing you while there is Heat (pitch bends as it closes or pulls away)
  let sd=1e9,sx=0,sz=0;const sirOff=typeof CRIME!=='undefined'&&!!CRIME.state||(S.gf||(S.gf=[document.getElementById('gover'),document.getElementById('fate')])).some(e=>e&&!e.hidden)||typeof MAP!=='undefined'&&MAP.open;
  if(!sirOff&&typeof POLICE!=='undefined'&&typeof CRIME!=='undefined'&&CRIME.heat>0)for(const v of POLICE.cars){if(!v||v.mode==='wreck')continue;const d=Math.hypot(v.x-ex,v.z-ez);if(d<sd){sd=d;sx=v.x;sz=v.z}}
  if(sd<170){const L=S.L.siren,wail=Math.sin(S.t*2*Math.PI*.42),rv=S.sirD==null?0:(sd-S.sirD)/dt,dop=Math.max(.85,Math.min(1.15,1-rv/340*2.2)),f=(720+330*wail)*dop;
   L.a.o.frequency.setTargetAtTime(f,now,.03);L.b.o.frequency.setTargetAtTime(f,now,.03);set(L,.13*(1-sd/170)*(1-sd/170),.1);pan('siren',sx,sz);S.sirD=sd}else{set(S.L.siren,0,sirOff?.05:.3);S.sirD=null}
  // helicopter rotor
  if(typeof HELI!=='undefined'&&HELI.on){const d=Math.hypot(HELI.x-ex,HELI.z-ez,(HELI.y||0)*.5);set(S.L.heli,d<260?.3*(1-d/260)*(1-d/260):0,.2);pan('heli',HELI.x,HELI.z);S.L.heli.lfo.frequency.setTargetAtTime(15+Math.min(6,Math.hypot(HELI.vx||0,HELI.vz||0)*.1),now,.2)}else set(S.L.heli,0,.3);
  // ambience twice a second: waves near the shore, the murmur of a crowd
  if((S.slow-=dt)<=0){S.slow=.5;let w=0,l=0;for(let k=0;k<8;k++){const a=k*Math.PI/4,el=islandElev(ex+Math.cos(a)*28,ez+Math.sin(a)*28);if(el<0)w++;else l++}
   S.waveG=w&&l?.16:w?.07:(islandElev(ex,ez)<4&&w?.08:0);let n=0;try{n=crowdNear(ex,ez,26).length}catch(_){}S.crowdG=Math.min(.1,n*.0035)}
  if((S.isl=(S.isl||0)-dt)<=0){S.isl=.5;if(typeof ISL!=='undefined'&&ISL.ready)try{island(ex,ez,islandElev(ex,ez))}catch(e){if(!S.iErr){S.iErr=1;console.warn('island sounds',e)}}}
  {const gu=.62+.3*Math.sin(S.t*.43)+.18*Math.sin(S.t*1.13+1)+.1*Math.sin(S.t*2.9);set(S.L.palm,(S.palmG||0)*Math.max(.15,gu),.4);set(S.L.cicada,(S.cicG||0)*(.6+.4*Math.sin(S.t*.21)),.8);set(S.L.cricket,S.criG||0,1);set(S.L.rain,S.rainG||0,.5);
   const K=S.kar;if(K&&!S.introDone0){const v=(1-kdN(S.karD))**2;set(S.L.kara,.34*v,.5);S.L.kara.lp.frequency.setTargetAtTime(420+1900*v*v,now,.3);pan('kara',K[0][0],K[0][2]);if(S.kSd!==K[1]){S.kSd=K[1];S.kN=S.kN||0}
    if(!S.kT||S.kT<now-1)S.kT=now+.1;while(S.kT<now+.6){kBeat(K[1]+3,S.kN++,S.kT);S.kT+=.36}}else{set(S.L.kara,0,.6);S.kT=0}}
  set(S.L.waves,S.waveG*(.75+.25*Math.sin(S.t*.9)+.1*Math.sin(S.t*2.3)),.3);set(S.L.crowd,S.crowdG,.4);
  // the opening fly-in
  if(typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<(INTRO.dur||9)-1.5&&!S.introDone){S.introDone=true;P.whoosh((INTRO.dur||9)-INTRO.t)}
 }
 // ---- the speaker button (and N)
 function ui(){if(!S.on){S.on=true;try{save()}catch(e){}}return;/* no speaker button any more: sound stays on (N still mutes on a keyboard) */const fr=document.getElementById('frame');if(!fr||document.getElementById('sfxBtn'))return;const b=document.createElement('button');b.id='sfxBtn';b.type='button';
  b.style.cssText='position:absolute;left:12px;top:max(56px,calc(env(safe-area-inset-top) + 56px));z-index:35;width:34px;height:34px;border-radius:50%;border:2px solid #1b1028;background:rgba(255,250,240,.88);font:16px system-ui;line-height:1;padding:0;cursor:pointer;pointer-events:auto;box-shadow:2px 2px 0 #1b1028';
  const draw=()=>{b.textContent=S.on?'🔊':'🔇';b.title=S.on?'Sound on (N to mute)':'Sound off (N to unmute)'};draw();
  b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();toggle();draw()});fr.appendChild(b);S.draw=draw;
  // sit just under the weapon/health panel, whatever size the screen is
  const pos=()=>{const h=document.getElementById('hud'),F=fr.getBoundingClientRect();if(!h||!h.offsetParent)return;const r=h.getBoundingClientRect();b.style.top=Math.round(r.bottom-F.top+6)+'px';b.style.left=Math.round(r.left-F.left)+'px'};
  pos();addEventListener('resize',pos);setInterval(pos,1500)}
 function toggle(){S.on=!S.on;save();init();if(S.master)S.master.gain.setTargetAtTime(S.on?S.vol:0,S.ctx.currentTime,.05);if(S.draw)S.draw()}
 addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.repeat)return;const k=(e.key||'').toLowerCase();if(k==='n')toggle();if(k==='h'&&typeof car!=='undefined'&&car.driving){if(typeof HONK!=='undefined')HONK.go();else P.horn()}});
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',ui);else ui();
 return Object.assign(S,{P,step,init,toggle,ui})})();
// ---- hooks into the game (wrapping existing functions, so nothing else changes)
{const P=SFX.P;
 const _attack=attack;attack=function(){const cd=FIGHT.cd,w=FIGHT.w;const r=_attack.apply(this,arguments);if(FIGHT.cd>cd+.01&&w>0){const p=player.position,k=WEAPONS[w].k;if(k==='gun')P.shot(p.x,p.z,false,typeof ARMS!=='undefined'&&ARMS.cur||'pistol');else if(k==='knife')P.swish(p.x,p.z);else P.swing(p.x,p.z)}return r};
 const _hit=hitActor;hitActor=function(a,W){if(a&&W){if(W.k==='fist')P.punch(a.x,a.z);else if(W.k==='knife')P.stab(a.x,a.z);else if(W.k==='gun')P.impact(a.x,a.z)}return _hit.apply(this,arguments)};
 const _hurt=hurtPlayer;hurtPlayer=function(d){if(d>0&&!CRIME.state){const p=player.position;P.thud(p.x,p.z,Math.min(1,.35+d*.02))}return _hurt.apply(this,arguments)};
 const _pf=polFire;polFire=function(sx,sy,sz){if(typeof POLICE!=='undefined'&&!POLICE.shotAt)return;P.shot(sx,sz,true,POLICE.fw||'pistol');POLICE.fw=null;return _pf.apply(this,arguments)};
 const _cash=addCash;addCash=function(n){if(n>0&&!CRIME.state)P.coin(n);return _cash.apply(this,arguments)};
 const _eq=equip;equip=function(i){if(i!==FIGHT.w)P.click();return _eq.apply(this,arguments)};
 const _mw=markWheel;let lastSel=-1;markWheel=function(){if(WHEEL.open&&WHEEL.sel!==lastSel){lastSel=WHEEL.sel;P.tap()}return _mw.apply(this,arguments)};
 const _woof=dogWoof;dogWoof=function(d){if(d)P.bark(d.x,d.z);return _woof.apply(this,arguments)};
 const _ts=treesStep;treesStep=function(dt){try{SFX.step(dt)}catch(e){if(!SFX.err){SFX.err=1;console.warn('sfx',e)}}return _ts.apply(this,arguments)};
 CRIME.on('crime',k=>{if(k==='till')P.till()});
 CRIME.on('heat',h=>{if(h>SFX.heat)P.heat();SFX.heat=h});
 CRIME.on('busted',()=>{P.cuff();setTimeout(()=>P.arrested(),250)});
 CRIME.on('died',()=>P.dead());
 const hookD=setInterval(()=>{if(typeof DMG==='undefined'||!DMG.on)return;clearInterval(hookD);DMG.on('boom',(x,z)=>P.boom(x,z))},300);
 addEventListener('pointerdown',e=>{const b=e.target&&e.target.closest&&e.target.closest('#mbt button');if(b)P.tap()},{capture:true,passive:true});
 // the score card: a bang for every line that slams in, ticks while the total rolls, a fanfare for the title
 const tl=document.getElementById('tally');if(tl&&window.MutationObserver)new MutationObserver(ms=>{for(const m of ms){
  for(const nd of m.addedNodes){if(nd.nodeType!==1)continue;if(nd.classList.contains('bang')){if(nd.classList.contains('rank'))P.fanfare();else P.bangLine()}}
  if(m.type==='characterData'||m.target&&m.target.tagName==='EM'){const now=performance.now();if(now-SFX.lastTick>55){SFX.lastTick=now;const em=tl.querySelector('.tot em'),v=em?+em.textContent.replace(/[^0-9]/g,''):0;P.tick(Math.min(1,Math.log10(v+1)/6))}}}})
  .observe(tl,{childList:true,subtree:true,characterData:true});
}
