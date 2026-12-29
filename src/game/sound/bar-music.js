// The music at bars and beach parties.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1280 BARMUSIC, timer

/* BARMUSIC: every bar and beach party plays its own procedural music (WebAudio through SFX.master, no files, original loops).
   Bars = the bar storefronts of the town (ISL.tillQ style 2, grouped per building) + the NIGHT beach parties. The style is picked from
   a hash of the bar's name (nearest map label) and position: house, reggae, bossa, boom-bap, ballad, dembow, lounge or rock.
   Only the nearest 3 within 80 m play; volume and a low-pass fall off with distance, walls in between muffle it, it pans with the camera.
   Night: loud with extra bass. Day: only beach bars, quietly, and only the chill styles. Mute and the map-pause duck come from SFX.master.
   It replaces the old single party beat (NIGHT.music). BARMUSIC.stats() for checks. */
var BARMUSIC={bars:null,nP:-1,slots:[],R:80,MAX:3,t:0,noop(){},
 STY:['house','reggae','bossa','boombap','ballad','dembow','lounge','rock'],
 hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0},
 build(){const B=[],P=(typeof NIGHT!=='undefined'&&NIGHT.party)||[],L=(typeof MAP!=='undefined'&&MAP.labels)||[];
  const nameAt=(x,z)=>{let n='',d=60;for(const l of L){const e=Math.hypot(l.x-x,l.z-z);if(e<d){d=e;n=l.n}}return n};
  for(const q of (typeof ISL!=='undefined'&&ISL.tillQ)||[]){if(q[7]!==2)continue;const x=q[0]+q[3]*3,z=q[2]+q[4]*3;if(B.some(b=>!b.party&&Math.hypot(b.x-x,b.z-z)<14))continue;B.push({x,z,party:false})}
  for(const p of P)B.push({x:p.x,z:p.z,party:true});
  for(const b of B){b.name=nameAt(b.x,b.z);b.style=b.party&&B.indexOf(b)===B.length-P.length?'house':this.STY[this.hash(b.name+'|'+Math.round(b.x/10)+','+Math.round(b.z/10))%this.STY.length];
   let beach=b.party;if(!beach&&typeof seaDepth==='function')for(let k=0;k<8&&!beach;k++){const a=k*.785;if(seaDepth(b.x+Math.cos(a)*45,b.z+Math.sin(a)*45)>.3)beach=true}b.beach=beach}
  this.bars=B;this.nP=P.length},
 /* ---- instruments: each makes a few short-lived nodes into the slot's input */
 nf(m){return 440*Math.pow(2,(m-69)/12)},
 env(c,g,t,a,v,len){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+len)},
 kick(S,t,v,lo){const c=S.c,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(lo?120:150,t);o.frequency.exponentialRampToValueAtTime(lo?38:44,t+.15);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(g);g.connect(S.inp);o.start(t);o.stop(t+.34)},
 noise(S,t,v,type,f,len,q){const F=SFX;if(!F.noise)return;const c=S.c,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=F.noise;b.type=type;b.frequency.value=f;if(q)b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b);b.connect(g);g.connect(S.inp);s.start(t,Math.random()*1.5);s.stop(t+len+.02)},
 snare(S,t,v){this.noise(S,t,v,'bandpass',1800,.16,.7);const c=S.c,o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(140,t+.08);this.env(c,g,t,.003,v*.5,.1);o.connect(g);g.connect(S.inp);o.start(t);o.stop(t+.12)},
 hat(S,t,v,len){this.noise(S,t,v,'highpass',7500,len||.05)},
 rim(S,t,v){const c=S.c,o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=1650;this.env(c,g,t,.001,v,.03);o.connect(g);g.connect(S.inp);o.start(t);o.stop(t+.05)},
 tone(S,t,m,len,v,type,cut,att,dest){const c=S.c,o=c.createOscillator(),g=c.createGain();o.type=type||'triangle';o.frequency.value=this.nf(m);let n=o;if(cut){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(Math.max(120,cut*.25),t+len);o.connect(f);n=f}
  this.env(c,g,t,att||.006,v,len);n.connect(g);g.connect(dest||S.inp);o.start(t);o.stop(t+len+.05)},
 chord(S,t,r,q,len,v,type,cut,att,dest){for(const i of this.Q[q])this.tone(S,t,r+i,len,v,type,cut,att,dest)},
 Q:{m:[0,3,7,10],M:[0,4,7,11],D:[0,4,7],d:[0,3,7],p:[0,7,12]},
 /* ---- the styles: bpm, a 4-bar progression [root, quality], and what happens on each 16th */
 S:{
  house:{bpm:124,pr:[[57,'m'],[53,'M'],[55,'D'],[52,'m']],step(M,S,t,b,r,q,st){if(b%4===0)M.kick(S,t,.9);if(b%4===2)M.hat(S,t,.22);if(b===4||b===12)M.noise(S,t,.3,'bandpass',1400,.14,.8);
   if(b%4===2)M.tone(S,t,r-12,st*1.6,.26,'sawtooth',900);if(b===3||b===10)M.chord(S,t,r+12,q,st*1.2,.06,'sawtooth',2600)}},
  reggae:{bpm:76,pr:[[55,'D'],[60,'D'],[62,'D'],[60,'D']],step(M,S,t,b,r,q,st){if(b===8){M.kick(S,t,.8,1);M.rim(S,t,.18)}if(b%2===0)M.hat(S,t,.07,.04);
   if(b===4||b===12)M.chord(S,t,r,q,st*.7,.07,'square',1800);const BL=[0,0,null,7,null,12,10,null,7,null,5,null,4,null,2,null];if(BL[b]!=null)M.tone(S,t,r-24+BL[b],st*1.7,.3,'sine')}},
  bossa:{bpm:132,pr:[[62,'m'],[55,'M'],[60,'M'],[57,'m']],step(M,S,t,b,r,q,st){if(b===0||b===6||b===8||b===14)M.tone(S,t,b%8?r-17:r-24,st*2.5,.25,'sine');
   if([0,3,6,10,12].includes(b))M.rim(S,t,.09);if(b%2===0)M.hat(S,t,.04,.03);if([0,3,6,8,11,14].includes(b))M.chord(S,t,r,q,st*1.6,.045,'triangle',2200,.004)}},
  boombap:{bpm:90,pr:[[57,'m'],[57,'m'],[53,'M'],[52,'m']],step(M,S,t,b,r,q,st){if(b===0||b===7||b===10)M.kick(S,t,.95,1);if(b===4||b===12)M.snare(S,t,.45);if(b%2===0)M.hat(S,t,b%4?.08:.14,.04);
   if(b===0||b===10)M.tone(S,t,r-24,st*3,.32,'sine');if(b===0||b===6)M.chord(S,t,r,q,st*2.5,.05,'triangle',1600,.003)}},
  ballad:{bpm:72,pr:[[60,'D'],[55,'D'],[57,'d'],[53,'D']],step(M,S,t,b,r,q,st){if(b===0||b===10)M.kick(S,t,.5,1);if(b===4||b===12)M.snare(S,t,.22);
   if(b===0)M.chord(S,t,r-12,q,st*15,.035,'triangle',1400,.25);if(b===0||b===8)M.tone(S,t,r-24,st*7,.22,'sine');
   const MEL=[7,null,4,null,2,null,4,7,9,null,7,null,4,null,null,null],mm=MEL[(b+S.bar*5)%16];if(mm!=null&&b%2===0)M.tone(S,t,r+12+mm,st*1.8,.08,'square',2400,.02)}},
  dembow:{bpm:96,pr:[[57,'m'],[53,'M'],[60,'M'],[55,'D']],step(M,S,t,b,r,q,st){if(b%4===0)M.kick(S,t,.9);if(b===3||b===6||b===11||b===14)M.snare(S,t,.32);if(b%2===1)M.hat(S,t,.06,.03);
   if(b%4===0)M.tone(S,t,r-24,st*2,.3,'sawtooth',700);if(b===0||b===3||b===6||b===10||b===12)M.tone(S,t,r+12+[0,3,7,10,7][[0,3,6,10,12].indexOf(b)],st*.8,.06,'square',3000)}},
  lounge:{bpm:100,pr:[[62,'m'],[55,'M'],[60,'M'],[57,'m']],step(M,S,t,b,r,q,st){if(b===0||b===8)M.kick(S,t,.45,1);if(b%2===0)M.noise(S,t,.04,'bandpass',5000,.12,.5);
   if(b===0||b===10)M.chord(S,t,r,q,st*6,.05,'sine',3000,.03);if(b===0||b===6||b===8||b===12)M.tone(S,t,r-24+(b===6?7:b===12?5:0),st*2.5,.22,'sine')}},
  rock:{bpm:128,pr:[[52,'p'],[60,'p'],[55,'p'],[50,'p']],step(M,S,t,b,r,q,st){if(b===0||b===8||b===10)M.kick(S,t,.9);if(b===4||b===12)M.snare(S,t,.5);if(b%2===0)M.hat(S,t,.12,.05);
   if(b%2===0)M.chord(S,t,r-12,q,st*1.8,.07,'sawtooth',2400,.004,S.dist);if(b%2===0)M.tone(S,t,r-24,st*1.8,.24,'sawtooth',500)}}},
 CHILL:{reggae:1,bossa:1,lounge:1,ballad:1},
 mkSlot(c){const F=SFX,S={c,bar:null,nt:0,step:0,bar:0},g=c.createGain(),sh=c.createBiquadFilter(),lp=c.createBiquadFilter(),pn=c.createStereoPanner?c.createStereoPanner():null;
  g.gain.value=0;sh.type='lowshelf';sh.frequency.value=160;lp.type='lowpass';lp.frequency.value=900;S.inp=c.createGain();S.inp.gain.value=.55;
  S.inp.connect(sh);sh.connect(lp);lp.connect(g);if(pn){g.connect(pn);pn.connect(F.master)}else g.connect(F.master);
  const ws=c.createWaveShaper(),cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cv[i]=Math.tanh(x*4)}ws.curve=cv;const wg=c.createGain();wg.gain.value=.5;ws.connect(wg);wg.connect(S.inp);S.dist=ws;
  Object.assign(S,{g,sh,lp,pn,b:null});return S},
 wall(x,z){if(typeof blocked!=='function')return false;const p=player.position;for(let i=1;i<6;i++){const f=i/6,qx=p.x+(x-p.x)*f,qz=p.z+(z-p.z)*f;if(blocked(qx,qz))return true}return false},
 step(){const F=typeof SFX!=='undefined'&&SFX;if(!F||!F.ctx||!F.master||typeof player==='undefined'||typeof ISL==='undefined'||!ISL.ready)return;const c=F.ctx,now=c.currentTime;
  if(typeof NIGHT!=='undefined'&&NIGHT.music!==this.noop){NIGHT.music=this.noop;try{if(NIGHT.bus)NIGHT.bus.gain.setTargetAtTime(0,now,.05)}catch(e){}}
  const night=typeof NIGHT!=='undefined'&&NIGHT.on,P=(typeof NIGHT!=='undefined'&&NIGHT.party)||[];if(!this.bars||P.length!==this.nP)this.build();
  while(this.slots.length<this.MAX)this.slots.push(this.mkSlot(c));
  const px=player.position.x,pz=player.position.z,ok=typeof where==='undefined'||where==='island';
  const want=ok?this.bars.filter(b=>(night||b.beach)&&Math.abs(b.x-px)<this.R&&Math.abs(b.z-pz)<this.R).map(b=>[b,Math.hypot(b.x-px,b.z-pz)]).filter(a=>a[1]<this.R).sort((a,b)=>a[1]-b[1]).slice(0,this.MAX).map(a=>a[0]):[];
  for(const S of this.slots)if(S.b&&!want.includes(S.b)){S.g.gain.setTargetAtTime(0,now,.25);S.b=null;S.free=now+1}
  for(const b of want)if(!this.slots.some(S=>S.b===b)){const S=this.slots.find(S=>!S.b&&(!S.free||S.free<now));if(S){S.b=b;S.step=0;S.bar=0;S.nt=now+.08;S.sty=night?b.style:(this.CHILL[b.style]?b.style:'lounge')}}
  let cx=0,cz=-1;try{const v=new THREE.Vector3();camera.getWorldDirection(v);const l=Math.hypot(v.x,v.z)||1;cx=v.x/l;cz=v.z/l}catch(e){}
  for(const S of this.slots){if(!S.b)continue;const b=S.b,d=Math.hypot(b.x-px,b.z-pz),k=Math.max(0,1-d/this.R),w=(this.t%4===0)?(S.w=this.wall(b.x,b.z)):S.w;
   const v=(night?.62:.22)*k*k*(w?.55:1);S.g.gain.setTargetAtTime(v,now,.2);S.lp.frequency.setTargetAtTime((300+k*k*6500)*(w?.3:1),now,.2);S.sh.gain.setTargetAtTime(night?6:0,now,.3);
   if(S.pn){const dx=(b.x-px)/(d||1),dz=(b.z-pz)/(d||1);S.pn.pan.setTargetAtTime(Math.max(-.8,Math.min(.8,(dx*-cz+dz*cx)*.8)),now,.2)}
   const Y=this.S[S.sty],st=60/Y.bpm/4;if(S.nt<now-.2)S.nt=now+.05;
   if(v<.003){S.nt=now+.05;continue}
   while(S.nt<now+.3){const b16=S.step%16,ch=Y.pr[S.bar%Y.pr.length];try{Y.step(this,S,S.nt+(S.sty==='boombap'&&b16%2?st*.18:0),b16,ch[0],ch[1],st)}catch(e){}S.nt+=st;S.step++;if(S.step%16===0)S.bar++}}
  this.t++},
 stats(){return{bars:this.bars?this.bars.length:0,styles:this.bars?[...new Set(this.bars.map(b=>b.style))]:[],playing:this.slots.filter(S=>S.b).map(S=>({style:S.sty,name:S.b.name,d:+Math.hypot(S.b.x-player.position.x,S.b.z-player.position.z).toFixed(1),gain:+S.g.gain.value.toFixed(3)}))}}};
setInterval(()=>{try{BARMUSIC.step()}catch(e){}},100);
