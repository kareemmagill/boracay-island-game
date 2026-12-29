// Turns detail down when frames run slow, and back up when there is room. Also the frame meter.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 1370 QUAL
// ---------- automatic quality: if frames run slow for a few seconds, step detail down (and back up when there is headroom) ----------
// level 0 = full; 1 = fewer 3D people and shorter tree detail; 2 = also tree shadows close in; 3 = no sun shadows at all
var QUAL={lv:0,acc:0,n:0,t:0,slow:0,fast:0,base:null,hist:[],
 set(l){l=Math.max(0,Math.min(3,l));if(l===this.lv)return;this.lv=l;const B=this.base;
  if(typeof P3D!=='undefined'){P3D.budget=Math.round(B.p3d*[1,.7,.5,.4][l]);P3D.R=B.p3dR*[1,.8,.65,.55][l]}
  if(typeof TREES3D!=='undefined'){TREES3D.nearR=B.near*[1,.75,.55,.45][l];TREES3D.shR=B.sh*[1,.7,.45,.3][l];TREES3D.refresh&&TREES3D.refresh(true)}
  if(!(typeof NIGHT!=='undefined'&&NIGHT.on))sun.castShadow=l<3&&LITE<2;   /* level 3: no sun shadows at all */
  {const m=(LITE?512:LOWQ?1024:2048)>>(l>=3?1:0);if(sun.shadow.mapSize.x!==m){sun.shadow.mapSize.set(m,m);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}}this.hist.push([Math.round(performance.now()/1000),l])},
 step(dt){if(!this.base){if(typeof P3D==='undefined'||typeof TREES3D==='undefined'||!TREES3D.nearR)return;this.base={p3d:P3D.budget,p3dR:P3D.R,near:TREES3D.nearR,sh:TREES3D.shR};
   try{const v=+localStorage.getItem('boracay.qual');if(LITE)this.set(LITE>1?3:Math.max(2,Math.min(3,v)));else if(v>0)this.set(Math.min(1,v))}catch(_){}}
  if(FMETER.left||document.hidden||CRIME.state||(typeof WHEEL!=='undefined'&&WHEEL.open)||(typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<INTRO.dur))return;
  this.acc+=dt;this.n++;if((this.t+=dt)<2)return;const ms=this.acc/this.n*1000;this.acc=this.n=this.t=0;
  if(ms>(FPSCAP?42:24)){if(++this.slow>=2){this.slow=0;this.fast=0;this.drops=this.drops||{};this.drops[this.lv]=(this.drops[this.lv]||0)+1;this.set(this.lv+1)}}else this.slow=0;
  if(ms<(FPSCAP?36:18.5)&&this.lv>0&&!((this.drops||{})[this.lv-1]>=2)){if(++this.fast>=10){this.fast=0;this.set(this.lv-1)}}else this.fast=0;   // 20 s of smooth 60 fps: try one level better
  try{localStorage.setItem('boracay.qual',this.lv)}catch(_){}}};
//@@ 1375 FMETER
/* FRAME METER (2.22): counts the frames the game really draws (not screen refreshes) and the time each one takes.
   fps: frames drawn a second, over the last second of play; pauses (map, cards, phone sideways, tab hidden) don't count.
   work: the game code's own time per frame. The graphics chip works on after that, unseen, and phones are held to 30 a second,
   so both can look fine right up to the point where it gets slow. test() shows the whole cost: for 150 frames it waits for the
   graphics chip to finish each one. That is the number to compare before and after a change of looks (same place, same view) */
var FMETER={fps:0,work:0,slow:0,late:0,n:0,sum:0,wk:0,mx:0,last:0,at:0,drew:0,calls:0,tris:0,secs:[],left:0,skip:0,cost:[],res:null,px:new Uint8Array(4),
 budget(){return FPSCAP||1000/60},
 /* the main loop calls this right after it draws the world */
 draw(){this.drew=1;this.calls=R.info.render.calls;this.tris=R.info.render.triangles},
 /* ...and this at the end of every pass, f0 being when it began */
 end(f0,capped){if(!this.drew){if(!capped)this.last=0;return}this.drew=0;const n=performance.now();
  if(this.left){const g=R.getContext();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,this.px);   /* reading one dot back waits until the picture is finished */
   if(this.skip)this.skip--;else{this.cost.push(performance.now()-f0);if(!--this.left)this.done()}}
  const gap=f0-this.last,was=this.last;this.last=f0;this.at=n;if(!was)return;
  this.n++;this.sum+=gap;this.wk+=n-f0;if(gap>this.mx)this.mx=gap;if(gap>this.budget()*1.5)this.late++;
  if(this.sum>=1000){this.fps=Math.round(this.n*1000/this.sum);this.work=Math.round(this.wk/this.n*10)/10;this.slow=Math.round(this.mx);
   this.secs.push([this.fps,this.slow]);if(this.secs.length>60)this.secs.shift();this.n=this.sum=this.wk=this.mx=0}},
 now(){return performance.now()-this.at>1500?0:this.fps},   /* nothing drawn lately: 0 */
 test(){if(this.left)return;this.cost=[];this.skip=5;this.left=150},
 done(){const c=this.cost.slice().sort((a,b)=>a-b),r=v=>Math.round(v*10)/10,p=player.position;this.cost=[];
  this.res={ms:r(c.reduce((a,b)=>a+b,0)/c.length),high:r(c[Math.floor(c.length*.95)]),of:r(this.budget()),detail:QUAL.lv,x:Math.round(p.x),z:Math.round(p.z),calls:this.calls,tris:this.tris,v:BUILD.v};
  try{BUGREP.ev('frametest',JSON.stringify(this.res))}catch(e){}
  const m=Math.round(this.res.ms),o=Math.round(this.res.of);toast(m<=o?'Frame test: each frame takes '+m+' of the '+o+' ms it can have':'Frame test: each frame takes '+m+' ms, over the '+o+' it can have',5)},
 text(){const r=this.res,d=4-QUAL.lv;return this.left?'testing '+Math.ceil(this.left/30)+'…':this.now()+' fps'+(d<4?' · detail '+d+'/4':r?' · '+Math.round(r.ms)+'/'+Math.round(r.of)+' ms':'')},   /* one short line: it has to fit under the mini-map, with the speed below it */
 col(){const f=this.now()/(FPSCAP?30:60);return this.left?'#fff':f>=.93?'#8df08a':f>=.75?'#ffd34d':'#ff8a7a'},
 /* for bug reports */
 snap(){return {fps:this.now(),work:this.work,slow:this.slow,late:this.late,cap:FPSCAP?30:0,detail:QUAL.lv,steps:QUAL.hist.slice(-8),lite:LITE,cut:CUT,heap:MEMO.freed>>20,size:[R.domElement.width,R.domElement.height],calls:this.calls,tris:this.tris,gpu:GPU_NAME,shade:[AO.ready?1:0,AO.cached?1:0,AO.abort?1:0,Math.round(AO.ms.total||0)],test:this.res,secs:this.secs.slice()}}};
document.addEventListener('visibilitychange',()=>{FMETER.last=0});
