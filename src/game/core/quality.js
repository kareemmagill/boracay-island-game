// Turns detail down when frames run slow, and back up when there is room.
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
  if(document.hidden||CRIME.state||(typeof WHEEL!=='undefined'&&WHEEL.open)||(typeof INTRO!=='undefined'&&INTRO.t>=0&&INTRO.t<INTRO.dur))return;
  this.acc+=dt;this.n++;if((this.t+=dt)<2)return;const ms=this.acc/this.n*1000;this.acc=this.n=this.t=0;
  if(ms>(FPSCAP?42:24)){if(++this.slow>=2){this.slow=0;this.fast=0;this.drops=this.drops||{};this.drops[this.lv]=(this.drops[this.lv]||0)+1;this.set(this.lv+1)}}else this.slow=0;
  if(ms<(FPSCAP?36:18.5)&&this.lv>0&&!((this.drops||{})[this.lv-1]>=2)){if(++this.fast>=10){this.fast=0;this.set(this.lv-1)}}else this.fast=0;   // 20 s of smooth 60 fps: try one level better
  try{localStorage.setItem('boracay.qual',this.lv)}catch(_){}}};
