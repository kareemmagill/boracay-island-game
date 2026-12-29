// The beach dogs: what they do, petting them, and the ones that come along.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0460 PET
/* PET: any stray dog can be befriended for free: walk up and tap BEFRIEND (E). From then on it follows you everywhere, sits and
   waits while you drive or ride, and runs to catch up when you are back on foot. Gunshots no longer scare it off. */
/* your pack of dogs: BEFRIEND any stray (free) and it joins you, up to 6. They follow in pairs behind you, go for whoever you hit,
   bite, get hit and shot back, heal out of the fight, and can be killed */
var PET={MAX:6,
 pets(){return typeof DOG!=='undefined'&&DOG.list?DOG.list.filter(d=>d.pet&&!d.dead):[]},
 near(){if(car.driving||MODE||CRIME.state||where!=='island'||typeof DOG==='undefined'||!DOG.list||this.pets().length>=this.MAX||(typeof NIGHT!=='undefined'&&NIGHT.on&&NIGHT.off.dogs))return null;const p=player.position;let b=null,bd=2.8;
  for(const d of DOG.list){if(!d.on||d.dead||d.pet)continue;const dd=Math.hypot(d.x-p.x,d.z-p.z);if(dd<bd){bd=dd;b=d}}return b},
 has(){return this.pets().length>0},
 /* what your pack will run beside: a horse, a skateboard, a bicycle or a pedicab; anything with an engine and they leave you */
 pedal(){return car.driving&&VT[car.type]&&/bicycle|mountain bike|pedicab/.test(VT[car.type].n)},
 motor(){return car.driving?!this.pedal():!!(MODE&&!/^(horse|skate|kite|sup|dragon)$/.test(MODE.name))},
 lead(){const p=player.position;if(MODE&&(MODE.name==='horse'||MODE.name==='skate')&&MODE.focus){const Y=MODE.H?MODE.H.yaw:MODE.S?MODE.S.yaw:MODE.yaw||0;return{x:MODE.focus.x,z:MODE.focus.z,h:Math.atan2(Math.cos(Y),-Math.sin(Y)),ride:true}}
  if(this.pedal())return{x:car.x,z:car.z,h:Math.atan2(Math.cos(car.yaw),-Math.sin(car.yaw)),ride:true};return null},
 leave(L){for(const d of L){d.pet=false;d.atk=null;if(d.bs)d.bs.visible=false;d.cdF=60;try{dogRoam(d)}catch(e){}}
  toast(L.length>1?'Your dogs run off: they will not ride in anything with an engine':'Your dog runs off: it will not ride in anything with an engine',2.8)},
 /* places behind you: two abreast, each pair a step further back */
 slots(L){L.forEach((d,i)=>{const row=Math.floor(i/2);d.fs=(i%2?-1:1)*(1+row*.3);d.pb=1.7+row*1.15})},
 step(dt){if(typeof DOG==='undefined'||!DOG.list)return;
  for(const d of DOG.list)if(d.bs&&(d.dead||!d.pet))d.bs.visible=false;
  const L=this.pets();if(!L.length)return;if(this.motor()&&where==='island'){this.leave(L);return}if(L.length!==this.n){this.n=L.length;this.slots(L)}
  const p=player.position,foot=!car.driving&&!MODE&&where==='island',foes=[];
  if(foot)for(const e of FIGHT.actors){if(e.st==='down'||e.dead)continue;const ch=e.cop&&CRIME.heat>0&&e.cs==='resp'&&e.hp>0;   /* 1.52: an officer after you is always fair game */
   if(!ch&&(e.provT==null||t-e.provT>30))continue;if(Math.hypot(e.x-p.x,e.z-p.z)>28)continue;foes.push(e)}
  for(const d of L){if(d.php==null)d.php=d.php0=60;
   let a=null,bd=26;for(const e of foes){const q=Math.hypot(e.x-d.x,e.z-d.z);if(q<bd){bd=q;a=e}}d.atk=a;
   if(a){const q=Math.hypot(a.x-d.x,a.z-d.z),ux=(a.x-d.x)/(q||1),uz=(a.z-d.z)/(q||1);d.bcd=(d.bcd||0)-dt;
    if(q<1.5&&d.bcd<=0&&a.st!=='down'){d.bcd=.8;GANG._hit=1;try{hitActor(a,{k:'fist',n:'Bite',dmg:11,range:1.5,cone:1,cd:.8},ux,uz)}finally{GANG._hit=0}}
    const rr=a.gun?14:1.8;if(q<rr){d.rcd=(d.rcd==null?1:d.rcd)-dt;if(d.rcd<=0){d.rcd=1.2+Math.random();if(Math.random()<.55)this.hurt(d,a.gun?14:8,-ux,-uz)}}}
   else if(d.hitT==null||t-d.hitT>8)d.php=Math.min(d.php0,d.php+dt*1.5);
   if(d.dead||!d.pet)continue;if(!d.bs){d.bs=GANG.mkBar();d.bs.scale.set(.6,.1,1);scene.add(d.bs)}
   d.bs.position.set(d.x,Math.max(0,heightAt(d.x,d.z))+1.15,d.z);GANG.drawBar(d.bs,d.php/d.php0);if(!foot)d.bs.visible=false}},
 hurt(d,dmg,ux,uz){if(d.dead||!d.pet)return;d.php-=dmg;d.hitT=t;try{spray(d.x,Math.max(0,heightAt(d.x,d.z))+.5,d.z,ux,uz,5,.8)}catch(e){}
  if(d.php<=0){d.pet=false;d.atk=null;try{dmgDogDown(d,ux,uz)}catch(e){d.dead=1}if(d.bs)d.bs.visible=false;const n=this.pets().length;
   toast(n?'One of your dogs has been killed · '+n+' left in your pack':'Your last dog has been killed',2.6)}},
 use(){const d=this.near();if(!d)return false;this.patted=1;
  d.pet=true;d.st='follow';d.t=1e9;d.idle=0;d.php=d.php0=60;try{dogWoof(d)}catch(e){}const n=this.pets().length;this.n=0;
  /* a pat on the head: you bend down to it, it sits in front of you wagging */
  {const p=player.position;pAnim.head=Math.atan2(d.x-p.x,d.z-p.z);pAnim.pat={t0:t,dur:1.6};d.patT=t+1.6}
  toast(n===1?'The dog wags its tail and falls in beside you. It will follow you everywhere':'Another dog joins your pack · '+n+' dogs'+(n>=this.MAX?' (your pack is full)':''),2.6);return true}};
//@@ 0630 DOG, dogR, dogSS, DOG_CALM

// ---------- beach dogs ----------
// Boracay's friendly short-haired street dogs: most on the White Beach sand and the beach path, some in the lanes and
// on the road verges. The whole pack is ONE skinned mesh (9 bones a dog: body, head, jaw, tail, four legs) plus a dark
// back-face hull pushed out about a pixel for the outline: two draw calls and one shadow draw. Each dog runs a small
// state machine: roam, sniff, sit, lie in a tree's shadow, scratch, zoomies, chase another dog in play, follow the
// player for a while, bark at the player's vehicle, dodge cars, run from gunshots and back off from fights. Dogs left
// far behind move to new spots near the player, out of view. They are not in the crowd lists, so weapons ignore them.
const DOG={N:14,list:[],ready:false,noiseT:null,chk:0,seed:9,px:{value:new THREE.Vector2(.004,.15)},woofs:[],mv:new Float32Array(8*64),nMv:0,cells:[],tg:null,tgN:-1,v:new THREE.Vector3(),nF:0,fx:0,fz:0,fvx:0,fvz:0};
const dogR=()=>{DOG.seed=(DOG.seed*16807)%2147483647;return DOG.seed/2147483647};
const dogSS=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const DOG_CALM={roam:1,sniff:1,sit:1,lie:1,scratch:1};
//@@ 0650 dogSpots, dogLand, dogOK, dogCar, dogPath, dogSeen, dogHide, dogSpawn, dogNext, dogRoam, DOG_TH, …
// places dogs like to be, [x,z,kind]: 0 White Beach sand, 1 other sand, 2 White Beach path, 3 lane or footway verge, 4 main road verge
function dogSpots(D){
 const S=[],R=dogR,sand=ISL.onSand||(()=>false);
 // sand: a band inland of every mapped beach's waterline (White Beach is one long thin polygon, so walk the coast)
 for(const [x,y] of coastPoints(D,5)){if(y<-3600)continue;const z=-y,gx=islandElev(x+4,z)-islandElev(x-4,z),gz=islandElev(x,z+4)-islandElev(x,z-4),gl=Math.hypot(gx,gz);if(gl<1e-3)continue;
  for(let k=0;k<2;k++){const o=2+R()*26,sx=x+gx/gl*o+(R()-.5)*3,sz=z+gz/gl*o+(R()-.5)*3,e=islandElev(sx,sz);if(e>.15&&e<4&&sand(sx,sz))S.push(sx,sz,x<-300&&y>-2650&&y<-40?0:1)}}
 const HW={residential:2.5,unclassified:2.5,living_street:2,service:1.75,track:1.5,tertiary:3.25,secondary:3.75,primary:4,footway:.9,path:.8,pedestrian:2};
 for(const r of D.roads){const hw=HW[r.c],p=r.p;if(hw==null||p[1]<-3600)continue;const foot=r.c==='footway'||r.c==='path',wb=foot&&p[0]<-300&&p[1]>-2650&&p[1]<-40,big=hw>3,step=wb?9:foot?20:big?30:10;let s=R()*step;
  for(let i=0;i<p.length/2-1;i++){const ax=p[2*i],az=-p[2*i+1],dx=p[2*i+2]-ax,dz=-p[2*i+3]-az,L=Math.hypot(dx,dz);if(!L)continue;
   for(;s<L;s+=step){const o=wb?(R()-.5)*1.2:(R()<.5?1:-1)*(hw+(big?1.5:.8)),x=ax+dx*s/L-dz/L*o,z=az+dz*s/L+dx/L*o;if(islandElev(x,z)>.1)S.push(x,z,wb?2:big?4:3)}s-=L}}
 DOG.S=new Float32Array(S);DOG.cs=50;DOG.grid=new Map();
 for(let k=0;k<S.length/3;k++){const key=Math.floor(S[3*k]/50)*100000+Math.floor(S[3*k+1]/50);(DOG.grid.get(key)||DOG.grid.set(key,[]).get(key)).push(k)}
}
// a dog may stand here: on the island, out of buildings, props and vehicles, no deeper than a paddle
function dogLand(x,z){return Math.abs(x)<ISL.SX/2-60&&Math.abs(z)<ISL.SY/2-60&&islandElev(x,z)>-.3&&!pushOutB(x,z,.3)}
function dogOK(x,z){return dogLand(x,z)&&!dogCar(x,z,.3)}
function dogCar(x,z,r){   // the way out of the player's vehicle's footprint, a box (a capsule would leave its corners open)
 if(!car.spawned)return null;const fx=Math.cos(car.yaw),fz=-Math.sin(car.yaw),dx=x-car.x,dz=z-car.z,al=dx*fx+dz*fz,lt=dz*fx-dx*fz,a=car.P.len/2+r-Math.abs(al),b=car.P.wid/2+r-Math.abs(lt);
 if(a<=0||b<=0)return null;const s=a<b?(al<0?-a:a):(lt<0?-b:b);return a<b?[fx*s,fz*s]:[-fz*s,fx*s]}
function dogPath(x0,z0,x1,z1){const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/1.2);for(let i=1;i<=n;i++)if(!dogOK(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n))return false;return true}   // a straight run with nothing in the way
function dogSeen(x,z){const v=DOG.v.set(x,heightAt(x,z)+.4,z).project(curCam());return v.z<1&&Math.abs(v.x)<1.15&&Math.abs(v.y)<1.15}
function dogHide(d){d.on=false;d.B[0].position.set(0,-500,0);d.B[0].scale.setScalar(1e-4);d.B[0].updateMatrixWorld(true)}
// put a dog on a random spot between r0 and r1 from (cx,cz); hide: only where the camera cannot see it (or far off)
function dogSpawn(d,cx,cz,r0,r1,hide){
 const G=DOG.grid,S=DOG.S,cs=DOG.cs,cells=DOG.cells,mv=Math.hypot(DOG.fvx,DOG.fvz);let n=0,tot=0;
 for(let i=Math.floor((cx-r1)/cs);i<=Math.floor((cx+r1)/cs);i++)for(let j=Math.floor((cz-r1)/cs);j<=Math.floor((cz+r1)/cs);j++){const L=G.get(i*100000+j);if(L){cells[n++]=L;tot+=L.length}}
 for(let tr=0;tr<60&&tot;tr++){let q=Math.floor(dogR()*tot),c=0;while(q>=cells[c].length){q-=cells[c].length;c++}
  const k=cells[c][q];if(tr<40&&(S[3*k+2]<3)!==(d.cls===1))continue;   // beach dogs on the beach, lane dogs in the lanes, while there are any
  const x=S[3*k]+(dogR()-.5)*1.5,z=S[3*k+1]+(dogR()-.5)*1.5,dd=Math.hypot(x-cx,z-cz);
  if(dd<r0||dd>r1||islandElev(x,z)<.1||!dogOK(x,z))continue;
  if(hide){if(mv>4&&((x-cx)*DOG.fvx+(z-cz)*DOG.fvz)<0&&dogR()<.75)continue;if(dd<170&&dogSeen(x,z))continue}   // moving: mostly ahead
  if(DOG.list.some(o=>o!==d&&o.on&&Math.abs(o.x-x)<1.2&&Math.abs(o.z-z)<1.2))continue;
  Object.assign(d,{dead:0,on:true,x,z,y:heightAt(x,z),h:dogR()*6.283,v:0,hx:x,hz:z,kind:S[3*k+2],stuck:0,buddy:null,pant:0,rest:0,far:false,farT:0,sit:0,lie:0,side:0,bow:0,sc:0,jaw:0});
  d.B[0].scale.setScalar(d.s);const r=dogR();if(r<.35){d.st='lie';d.lie=1;d.t=5+dogR()*25}else if(r<.45){d.st='sit';d.sit=1;d.t=3+dogR()*8}else dogNext(d);
  dogPose(d,0);return true}
 return false;
}
function dogNext(d){   // pick the next thing to do
 const r=dogR(),sandy=d.kind<3;d.rest=0;
 if(r<.27)return dogRoam(d);
 if(r<.44){d.st='sniff';d.t=1.5+dogR()*3;return}
 if(r<.55){d.st='sit';d.t=4+dogR()*10;return}
 if(r<.75){if(dogShade(d))return;d.st=sandy?'lie':'sit';d.t=10+dogR()*20;return}
 if(r<.8){d.st='scratch';d.t=1.2+dogR()*1.6;d.scs=dogR()<.5?1:-1;return}
 if(r<.86&&sandy&&dogOpen(d.x,d.z)){d.st='zoom';d.t=2.5+dogR()*3;d.turn=(dogR()<.5?1:-1)*(2.3+dogR()*.8);d.ft=.8+dogR();return}
 if(r<.92&&dogPlay(d))return;
 dogRoam(d);
}
function dogRoam(d){   // wander: a nearby spot of its own kind, a random free point, or the water's edge for a paddle
 const S=DOG.S,hd=Math.hypot(d.hx-d.x,d.hz-d.z);
 for(let i=0;i<10;i++){let x,z;const r=dogR();
  if(r<.45){const L=DOG.grid.get(Math.floor((d.x+(dogR()-.5)*40)/50)*100000+Math.floor((d.z+(dogR()-.5)*40)/50));if(!L)continue;const k=L[Math.floor(dogR()*L.length)];x=S[3*k]+(dogR()-.5)*2;z=S[3*k+1]+(dogR()-.5)*2;
   const dd=Math.hypot(x-d.x,z-d.z);if(dd<3||dd>30||(S[3*k+2]<3)!==(d.kind<3)&&dogR()<.8)continue}
  else{let a=dogR()*6.283;if(hd>30&&dogR()<.7)a=Math.atan2(d.hx-d.x,d.hz-d.z)+(dogR()-.5)*1.2;const R=4+dogR()*16;x=d.x+Math.sin(a)*R;z=d.z+Math.cos(a)*R}
  if(r>.88&&d.kind<3){   // down to the waterline
   const g=islandElev(d.x+3,d.z)-islandElev(d.x-3,d.z),h=islandElev(d.x,d.z+3)-islandElev(d.x,d.z-3),l=Math.hypot(g,h);if(l<1e-3)continue;
   for(let s=2;s<45;s+=1.5){x=d.x-g/l*s;z=d.z-h/l*s;if(islandElev(x,z)<.04)break}}
  const e=islandElev(x,z);if(e<(r>.88?-.22:.12)||!dogOK(x,z))continue;
  if(d.kind<3&&e>2.6&&!(ISL.onSand&&ISL.onSand(x,z))&&dogR()<.75)continue;   // beach dogs keep to the sand
  if(!dogPath(d.x,d.z,x,z))continue;
  d.st='roam';d.tx=x;d.tz=z;d.gs=dogR()<.35?.9+dogR()*.5:1.9+dogR()*.8;d.t=25;d.stuck=0;d.pd=1e9;d.pt=0;return}
 d.st='sniff';d.t=1+dogR()*2;
}
const DOG_TH=[8.5,11,7,3.9,5.1,6.5,4.6,4.3,6.5,2.7];   // crown height of each kind of tree (TREES type), for where its shadow falls
function dogShade(d){   // go and lie in the shadow of the nearest tree (the sun throws shadows 0.6 m east and 0.36 m north per metre of height)
 if(DOG.tgN!==TREES.length){DOG.tgN=TREES.length;DOG.tg=new Map();for(const q of TREES){if(q[0]>9)continue;const k=Math.floor(q[1]/24)*100000+Math.floor(q[3]/24);(DOG.tg.get(k)||DOG.tg.set(k,[]).get(k)).push(q)}}
 let best=null,bd=26*26;const cx=Math.floor(d.x/24),cz=Math.floor(d.z/24);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of DOG.tg.get((cx+i)*100000+cz+j)||[]){const dd=(q[1]-d.x)**2+(q[3]-d.z)**2;if(dd<bd){bd=dd;best=q}}
 if(!best)return false;const h=DOG_TH[best[0]]*best[4],x=best[1]+.6*h+(dogR()-.5),z=best[3]-.36*h+(dogR()-.5);
 if(islandElev(x,z)<.12||!dogOK(x,z)||!dogPath(d.x,d.z,x,z))return false;
 d.st='roam';d.tx=x;d.tz=z;d.gs=1+dogR()*.5;d.t=30;d.rest=1;d.stuck=0;d.pd=1e9;d.pt=0;return true;
}
function dogOpen(x,z){for(let a=0;a<6.2;a+=1.571)if(!dogOK(x+Math.sin(a)*4,z+Math.cos(a)*4))return false;return true}
function dogPlay(d){   // invite the nearest idle dog to a game of chase
 let b=null,bd=18;for(const o of DOG.list){if(o===d||!o.on||o.far||!DOG_CALM[o.st])continue;const dd=Math.hypot(o.x-d.x,o.z-d.z);if(dd<bd){bd=dd;b=o}}
 if(!b)return false;d.st=b.st='play';d.t=b.t=7+dogR()*7;d.buddy=b;b.buddy=d;d.ch=true;b.ch=false;d.bowT=.7;b.bowT=0;b.fo=(dogR()-.5)*1.6;return true;
}
function dogUnCar(d){   // never inside the player's vehicle: out by the nearest side of its box that is free ground
 if(!car.spawned)return;const fx=Math.cos(car.yaw),fz=-Math.sin(car.yaw),dx=d.x-car.x,dz=d.z-car.z,al=dx*fx+dz*fz,lt=dz*fx-dx*fz,hl=car.P.len/2+.32,hw=car.P.wid/2+.32;
 if(Math.abs(al)>=hl||Math.abs(lt)>=hw)return;let bx=d.x,bz=d.z,bd=1e9;
 for(let i=0;i<4;i++){const A=i===0?hl:i===1?-hl:al,W=i===2?hw:i===3?-hw:lt,x=car.x+fx*A-fz*W,z=car.z+fz*A+fx*W,c=Math.abs(A-al)+Math.abs(W-lt)+(dogLand(x,z)?0:50);if(c<bd){bd=c;bx=x;bz=z}}
 d.x=bx;d.z=bz;
}
function dogMover(x,z,fx,fz,sp,len,wid,me){if(DOG.nMv>=64)return;const M=DOG.mv,o=8*DOG.nMv++;M[o]=x;M[o+1]=z;M[o+2]=fx;M[o+3]=fz;M[o+4]=sp;M[o+5]=len;M[o+6]=wid;M[o+7]=me}
function dogDanger(d){   // a vehicle coming at the dog: the heading that gets it out of the way, else null
 const M=DOG.mv;
 for(let i=0;i<DOG.nMv;i++){const o=8*i,dx=d.x-M[o],dz=d.z-M[o+1];if(Math.abs(dx)>60||Math.abs(dz)>60)continue;
  if(M[o+7]&&d.pet&&DOG.lead)continue;   /* your pack runs with your bicycle; it doesn't dodge it */
  const fx=M[o+2],fz=M[o+3],sp=M[o+4],hl=M[o+5]/2,hw=M[o+6]/2,al=dx*fx+dz*fz,lt=dz*fx-dx*fz;   // along its way, and to its left
  if(al<-hl-.4||al>hl+1.4+sp*1.3||Math.abs(lt)>hw+1.1)continue;
  let sg=lt>.15?1:lt<-.15?-1:d.pref;d.thx=M[o];d.thz=M[o+1];d.dpv=M[o+7];
  if(!dogOK(d.x-fz*sg*1.6,d.z+fx*sg*1.6)){sg=-sg;if(!dogOK(d.x-fz*sg*1.6,d.z+fx*sg*1.6))return Math.atan2(fx,fz)}   // hemmed in: run on ahead of it
  return Math.atan2(-fz*sg+fx*.15,fx*sg+fz*.15);
 }
 return null;
}
function dogWoof(d){/* no floating WOOF! text: a bark is heard (SFX bark), not written */}
const DOG_GLYPH={W:['X...X','X...X','X.X.X','XX.XX','X...X'],O:['.XX.','X..X','X..X','X..X','.XX.'],F:['XXX','X..','XX.','X..','X..'],'!':['X','X','X','.','X']};
function dogWoofTex(){   // "WOOF!" in a 5-pixel font with a dark outline
 return texCanvas(32,8,x=>{const on=[];let ox=5;for(const ch of 'WOOF!'){const G=DOG_GLYPH[ch];G.forEach((row,y)=>{for(let i=0;i<row.length;i++)if(row[i]==='X')on.push([ox+i,y+2])});ox+=G[0].length+1}
  x.fillStyle='#1b1622';for(const [a,b] of on)x.fillRect(a-1,b-1,3,3);x.fillStyle='#fffaf0';for(const [a,b] of on)x.fillRect(a,b,1,1)});
}
function initDogs(D){
 if(DOG.ready||!ISL.ready)return;
 dogSpots(D);
 const looks=[],bones=[];for(let k=0;k<DOG.N;k++)looks.push(DOG_LOOKS[(k*5+1)%DOG_LOOKS.length]);
 const geo=dogGeo(looks);
 for(let k=0;k<DOG.N;k++){const B=[];for(let b=0;b<9;b++){const o=new THREE.Bone();o.position.fromArray(DOG_J[b]);if(b)B[DOG_PAR[b]].add(o);B.push(o);bones.push(o)}
  B[0].rotation.order=B[2].rotation.order='YXZ';
  DOG.list.push({k,B,det:0,detT:0,pd:1e9,pt:0,cls:k<10?1:2,s:.84+dogR()*.22,pref:dogR()<.5?1:-1,barky:dogR()<.65,on:false,x:0,z:0,y:0,h:0,v:0,st:'sniff',t:0,ph:dogR(),wp:dogR()*6,
   sit:0,lie:0,side:0,bow:0,sc:0,hp:0,hy:0,hr:0,jaw:0,tp:0,wa:.2,bp:0,sd:1,scs:1,lt:0,ly:0,T:{sit:0,lie:0,side:0,bow:0,sc:0,hp:0,hy:0,hr:0,jaw:0,tp:0,wa:0,wf:6,bp:0},
   tx:0,tz:0,hx:0,hz:0,kind:0,gs:1,stuck:0,cdF:0,cdB:0,bk:0,bj:0,bx:0,bz:0,thx:0,thz:0,fs:0,fo:0,melee:false,dh:0,dpv:0,pant:0,idle:0,buddy:null,ch:false,bowT:0,turn:2,ft:1,rest:0,far:false});
  dogHide(DOG.list[k])}
 const skel=new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4())),I=new THREE.Matrix4();
 const hm=new THREE.MeshBasicMaterial({color:'#1b1622',side:THREE.BackSide,skinning:true});
 // outline: the back faces, pushed out along the skinned normal by about one screen pixel
 hm.onBeforeCompile=sh=>{sh.uniforms.uPx=DOG.px;sh.vertexShader='uniform vec2 uPx;\n'+sh.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
  #ifdef USE_SKINNING
  vec3 dN=normalize((boneMatX*vec4(normal,0.)).xyz);
  #else
  vec3 dN=normal;
  #endif
  transformed+=dN*(isOrthographic?uPx.y:uPx.x*distance((modelMatrix*vec4(transformed,1.)).xyz,cameraPosition));`)};
 DOG.mesh=new THREE.SkinnedMesh(geo,toon({vertexColors:true,skinning:true}));DOG.hull=new THREE.SkinnedMesh(geo,hm);
 for(const m of [DOG.mesh,DOG.hull]){m.bind(skel,I);m.frustumCulled=false;scene.add(m)}
 DOG.mesh.castShadow=true;DOG.mesh.receiveShadow=true;   // real sun shadows for dogs
 DOG.hull.material.visible=false;   // the outline shell drew a dark copy of each dog behind it
 {const c=document.createElement('canvas');c.width=c.height=32;const q=c.getContext('2d'),gr=q.createRadialGradient(16,16,2,16,16,16);gr.addColorStop(0,'rgba(27,22,34,.42)');gr.addColorStop(1,'rgba(27,22,34,0)');q.fillStyle=gr;q.fillRect(0,0,32,32);
  const sg=new THREE.PlaneGeometry(1,1);sg.rotateX(-Math.PI/2);DOG.blobs=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}),DOG.N);
  DOG.blobs.frustumCulled=false;DOG.blobs.count=0;scene.add(DOG.blobs);DOG.bm=new THREE.Matrix4()}
 const wm=new THREE.SpriteMaterial({map:dogWoofTex(),alphaTest:.5});
 for(let i=0;i<4;i++){const s=new THREE.Sprite(wm);s.center.set(.5,0);s.scale.set(32*.05,8*.05,1);s.visible=false;s.renderOrder=4;scene.add(s);DOG.woofs.push({s,t:0,x:0,y:0,z:0})}
 // the first dogs: a few right by the start, the rest around it
 const S=ISL.start||focus;DOG.list.forEach((d,k)=>{if(!dogSpawn(d,S.x,S.z,k<3?4:12,k<3?30:95,false))dogSpawn(d,S.x,S.z,4,300,false)});
 DOG.fx=focus.x;DOG.fz=focus.z;DOG.ready=true;
}
function dogThink(d,dt,onFoot,pvx,pvz,pvs){   // the state machine: sets the heading and speed it wants (d.dh, d.ds) and its pose targets (d.T)
 const T=d.T,p=player.position;let dh=d.h,ds=0;if(d.pet&&!d.dead&&d.st!=='follow'&&d.st!=='dodge'){d.st='follow';d.t=1e9;d.idle=0}
 T.sit=T.lie=T.side=T.bow=T.sc=T.jaw=T.hr=T.bp=T.tp=0;T.hp=.05;T.wa=.22;T.wf=6;
 d.lt-=dt;if(d.lt<=0){d.lt=1+dogR()*2.5;d.ly=(dogR()-.5)*1.6}T.hy=d.ly;   // looks around now and then
 // cars first: get out of the way of anything coming at it
 const dg=d.dead?null:dogDanger(d);if(dg!==null){d.st='dodge';d.t=.45;d.dh=dg;d.buddy=null}
 else if(DOG_CALM[d.st]){
  const pd=Math.hypot(p.x-d.x,p.z-d.z);
  // a passing player's vehicle gets barked at; a walker who comes close may get a follower
  if(pvs>3.5&&d.barky&&d.cdB<=0&&Math.hypot(pvx-d.x,pvz-d.z)<22&&dogR()<dt*1.5){d.st='bark';d.t=1.4+dogR()*1.8;d.bk=.15;d.cdB=12+dogR()*14}
  else if(onFoot&&pd<3.5&&d.cdF<=0){if(DOG.nF<2&&dogR()<.6){d.st='follow';d.t=10+dogR()*14;d.fs=d.pref;d.idle=0;DOG.nF++}d.cdF=14+dogR()*10}
 }
 switch(d.st){
  case 'roam':{const dx=d.tx-d.x,dz=d.tz-d.z,dd=Math.hypot(dx,dz);dh=Math.atan2(dx,dz);ds=dd<1.2?Math.max(.5,d.gs*dd/1.2):d.gs;T.hy*=.3;T.hp=.12;T.wa=.25;
   if(dd<d.pd-.5){d.pd=dd;d.pt=0}else d.pt+=dt;   // no headway for a while: give up on that spot
   if(dd<.45||d.t<=0||d.stuck>2||d.pt>3){if(d.rest){d.rest=0;d.st=dogR()<.5?'side':'lie';d.t=15+dogR()*30;d.sd=dogR()<.5?1:-1}else dogNext(d)}break}
  case 'sniff':T.hp=1.25;T.hy=Math.sin(t*1.7+d.k)*.35;T.wa=.3;T.wf=7;if(d.t<=0)dogNext(d);break;
  case 'sit':T.sit=1;T.wa=.12;T.tp=-.3;if(d.t<=0){if(dogR()<.25){d.st='scratch';d.t=1.2+dogR()*1.5;d.scs=dogR()<.5?1:-1}else dogNext(d)}break;
  case 'scratch':T.sit=1;T.sc=1;T.hr=-d.scs*.3;T.hy=d.scs*.45;T.hp=.2;T.wa=0;if(d.t<=0){d.st='sit';d.t=1+dogR()*3}break;
  case 'lie':T.lie=1;T.hp=d.t<6?.05:.9;T.hy*=.4;T.wa=.06;T.wf=4;if(d.t<=0)dogNext(d);break;
  case 'side':T.side=1;T.hp=.25;T.hy=0;T.wa=0;T.jaw=.06;if(d.t<=0){d.st='lie';d.t=3+dogR()*4}break;
  case 'zoom':d.ft-=dt;if(d.ft<=0){d.ft=.8+dogR()*1.2;d.turn=-d.turn}dh=d.h+d.turn*dt;ds=7;T.tp=-.3;T.jaw=.25;T.wa=.3;T.wf=10;T.hy=0;
   if(d.t<=0){d.st='sniff';d.t=2+dogR()*2;d.pant=5}break;
  case 'play':{const b=d.buddy;if(!b||b.st!=='play'||b.buddy!==d||d.t<=0){d.buddy=null;d.st=dogR()<.5?'sniff':'lie';d.t=2+dogR()*4;d.pant=5;break}
   T.wa=.7;T.wf=13;T.jaw=.2;T.hy=0;const dx=b.x-d.x,dz=b.z-d.z,dd=Math.hypot(dx,dz);
   if(d.bowT>0){d.bowT-=dt;T.bow=1;dh=Math.atan2(dx,dz);break}
   if(d.ch){dh=Math.atan2(dx+Math.sin(b.h)*b.v*.3,dz+Math.cos(b.h)*b.v*.3);ds=6.6;if(dd<.85){d.ch=false;b.ch=true;b.bowT=.5;d.fo=(dogR()-.5)*1.6}}
   else{dh=Math.atan2(-dx,-dz)+d.fo+Math.sin(t*2.3+d.k)*.6;ds=b.bowT>0?2.5:6.1;if(dd>14)ds=1.5}
   break}
  case 'follow':{const LD=d.pet&&DOG.lead||null,lx=LD?LD.x:p.x,lz=LD?LD.z:p.z,lh=LD?LD.h:pAnim.head,rid=!!LD,fx=Math.sin(lh),fz=Math.cos(lh),sx=lx-fx*((d.pb||1.7)+(rid?1.4:0))+fz*d.fs*.9,sz=lz-fz*((d.pb||1.7)+(rid?1.4:0))-fx*d.fs*.9,dx=sx-d.x,dz=sz-d.z,dd=Math.hypot(dx,dz),pd=Math.hypot(lx-d.x,lz-d.z);
   T.wa=.75;T.wf=14;T.tp=.1;T.hy=0;T.hp=-.15;
   if(d.pet&&d.patT>t){/* being patted: trot up to just in front of you, sit, wag hard, head up */const qx=p.x+Math.sin(pAnim.head)*.72,qz=p.z+Math.cos(pAnim.head)*.72,ex=qx-d.x,ez=qz-d.z,ed=Math.hypot(ex,ez);
    if(ed>.12){dh=Math.atan2(ex,ez);ds=Math.min(3.5,ed*5)}else{dh=Math.atan2(p.x-d.x,p.z-d.z);T.sit=1}T.wa=.95;T.wf=20;T.hp=.2;T.tp=.6;T.jaw=.2;break}
   if(d.pet&&d.atk&&onFoot){const a=d.atk,ax=a.x-d.x,az2=a.z-d.z,ad=Math.hypot(ax,az2);dh=Math.atan2(ax,az2);ds=ad>1.1?Math.min(9.6,ad*2.5):0;T.jaw=ad<1.7?.6:.25;T.hp=-.35;T.tp=.5;T.wa=.6;T.wf=16;T.hy=0;break}
   if(d.pet){if(!onFoot){dh=Math.atan2(p.x-d.x,p.z-d.z);T.sit=1;break}}
   else if(!onFoot||pd>32||d.t<=0){d.cdF=25+dogR()*25;dogRoam(d);break}
   if(pAnim.walk||dd>1.3||rid&&dd>.5){dh=Math.atan2(dx,dz);ds=Math.min(rid?13:9.6,dd<.7?0:Math.max(1.1,dd*2.2));d.idle=0}
   else{d.idle+=dt;dh=Math.atan2(lx-d.x,lz-d.z);if(d.idle>.8){T.sit=1;T.hp=-.35;T.tp=-.3}}
   break}
  case 'bark':if(pvs>0){d.bx=pvx;d.bz=pvz}dh=Math.atan2(d.bx-d.x,d.bz-d.z);T.hp=-.3;T.tp=.15;T.wa=.15;T.wf=9;T.hy=0;
   d.bk-=dt;if(d.bk<=0){d.bk=.3+dogR()*.25;d.bj=.15;if(dogR()<.55)dogWoof(d)}
   if(d.bj>0){d.bj-=dt;T.jaw=.6;T.hp=-.45}
   if(d.t<=0)dogNext(d);break;
  case 'flee':dh=Math.atan2(d.x-d.thx,d.z-d.thz)+d.fo;ds=d.fs;T.tp=-1.1;T.hp=.2;T.wa=0;T.hy=0;
   if(d.t<=0){if(d.melee){d.st='watch';d.t=2+dogR()*2.5}else dogRoam(d)}break;
  case 'watch':dh=Math.atan2(d.thx-d.x,d.thz-d.z);T.tp=-.7;T.hp=-.1;T.wa=0;T.hy=0;if(d.t<=0)dogNext(d);break;
  case 'dodge':dh=d.dh;ds=9;T.tp=-.9;T.wa=0;T.hy=0;
   if(d.t<=0){if(d.dpv&&dogR()<.6){d.st='bark';d.t=1.2+dogR()*1.5;d.bk=.1;d.bx=d.thx;d.bz=d.thz}else{d.st='watch';d.t=.5+dogR()*.8}}break;
 }
 if(d.pant>0){d.pant-=dt;T.jaw=Math.max(T.jaw,.22+.07*Math.sin(t*15))}
 d.dh=dh;d.ds=ds;
}
function dogMove(d,dt){   // steer round walls, water and vehicles towards the heading it wants, then step
 let dh=d.dh;const ds=d.ds,OK=dogCar(d.x,d.z,.5)?dogLand:dogOK;   // pressed against the car: scramble out any way the ground allows
 if(ds>.3){const la=.7+.15*ds;let ok=false;d.detT-=dt;   // blocked: keep going round the way it picked for a moment, else look for a way round
  if(d.det&&d.detT>0){const a=dh+d.det;if(OK(d.x+Math.sin(a)*la,d.z+Math.cos(a)*la)){dh=a;ok=true}}
  if(!ok&&OK(d.x+Math.sin(dh)*la,d.z+Math.cos(dh)*la)){ok=true;d.det=0}
  for(let i=1;i<10&&!ok;i++){const o=i===9?3.1416:DOG_PROBE[(i+1)>>1]*(i%2?d.pref:-d.pref),a=dh+o;if(OK(d.x+Math.sin(a)*la,d.z+Math.cos(a)*la)){dh=a;d.det=o;d.detT=.6;ok=true}}
  if(!ok)d.stuck+=dt}
 const al=d.st==='dodge'||d.st==='flee',mt=(d.st==='dodge'?24:al?12:4+d.v*.4)*dt,da=Math.atan2(Math.sin(dh-d.h),Math.cos(dh-d.h));d.h+=Math.max(-mt,Math.min(mt,da));   // startled dogs spin on the spot
 if(d.h>Math.PI)d.h-=6.2832;else if(d.h<-Math.PI)d.h+=6.2832;
 const want=ds*Math.max(al?.4:0,Math.cos(da)*.7+.3);d.v+=Math.max(-14*dt,Math.min((al?20:8)*dt,want-d.v));if(d.v<.01)d.v=0;
 if(d.v>0){const nx=d.x+Math.sin(d.h)*d.v*dt,nz=d.z+Math.cos(d.h)*d.v*dt;
  if(OK(nx,nz)){d.x=nx;d.z=nz;d.stuck=Math.max(0,d.stuck-dt)}else if(OK(nx,d.z))d.x=nx;else if(OK(d.x,nz))d.z=nz;else{d.v*=.5;if(Math.abs(da)<.6)d.stuck+=dt}}
 if(d.stuck>2.5&&d.st!=='roam'&&d.st!=='follow'){d.stuck=0;if(d.st==='flee')d.fo=(dogR()<.5?-1:1)*(1+dogR());else if(d.st!=='dodge'){d.buddy=null;dogRoam(d)}}
 // shoved by a vehicle or stranded: step back out
 if(!dogOK(d.x,d.z)){const o=dogCar(d.x,d.z,.32)||pushOutB(d.x,d.z,.32);
  if(o){d.x+=o[0];d.z+=o[1]}else if(islandElev(d.x,d.z)<=-.3){const g=islandElev(d.x+2,d.z)-islandElev(d.x-2,d.z),h=islandElev(d.x,d.z+2)-islandElev(d.x,d.z-2),l=Math.hypot(g,h)||1;d.x+=g/l*3*dt;d.z+=h/l*3*dt}
  d.stuck+=dt*.5}
}
function dogPose(d,dt){   // blend towards the pose targets and set the bones
 const T=d.T,k=Math.min(1,dt*5),kj=Math.min(1,dt*20);
 for(let i=0;i<DOG_PK.length;i++){const q=DOG_PK[i];d[q]+=(T[q]-d[q])*k}d.jaw+=(T.jaw-d.jaw)*kj;
 const v=d.v,B=d.B;d.ph+=v/(.5+.2*v)*dt;d.wp+=T.wf*dt;
 const st=Math.max(0,1-d.sit-d.lie-d.side-d.bow),wR=dogSS(3.4,5.2,v),wT=dogSS(1.2,2.1,v)*(1-wR),wW=Math.min(1,v/.3)*(1-wT-wR),P=d.ph*6.2832,gs=st*(1-d.sc);
 const r=B[0];r.position.set(d.x,d.y,d.z);r.rotation.y=d.h;
 const bob=wW*.008*Math.sin(2*P)+wT*.018*Math.sin(2*P)+wR*.045*Math.sin(P),pit=gs*(wR*.1*Math.cos(P)+d.bp);
 const b=B[1];b.rotation.x=pit-d.sit*.75+d.bow*.4;b.rotation.z=d.side*1.42*d.sd;
 const h=B[2];h.rotation.x=d.hp+gs*((wW*.05+wT*.06)*Math.sin(2*P)+wR*.1*Math.sin(P+1))+d.sit*.6;h.rotation.y=d.hy;h.rotation.z=d.hr;
 B[3].rotation.x=d.jaw;
 const tl=B[4];tl.rotation.x=d.tp-d.sit*.5-wR*.4;tl.rotation.y=Math.sin(d.wp)*d.wa;
 let lift=1;for(let i=0;i<4;i++){const L=B[5+i],sw=gs*(wW*.38*Math.sin(P+DOG_OFF[i]*6.2832)+wT*.55*Math.sin(P+DOG_OFF[4+i]*6.2832)+wR*.9*Math.sin(P+DOG_OFF[8+i]*6.2832))-pit,sg=i%2?-1:1;
  if(i<2){L.rotation.x=sw+d.sit*.75-d.lie*1.45-d.side*(.3-i*.25)-d.bow*1.75;L.rotation.z=0}
  else{const scr=d.sc*(d.scs===sg?1:0);
   L.rotation.x=(sw-d.sit*.7-d.lie*1.35+d.side*(.35-(i-2)*.3)-d.bow*.4)*(1-scr)+scr*(-1.9+.4*Math.sin(t*24));
   L.rotation.z=sg*(d.sit*.3+d.lie*.45)*(1-scr)+scr*sg*.6}
  if(i!==2+(d.scs<0?1:0)||d.sc<.5)lift=Math.min(lift,(i<2?.34:.36)*(1-Math.cos(L.rotation.x+pit)))}
 b.position.y=st*(.36+bob-lift*gs*.9)+d.sit*.045+d.lie*.08+d.side*.12+d.bow*.33;
 r.updateMatrixWorld(true);
}
function stepDogs(dt){
 if(!DOG.ready)return;
 const vis=where==='island';DOG.mesh.visible=DOG.hull.visible=vis;
 if(!vis){for(const w of DOG.woofs){w.t=0;w.s.visible=false}return}
 const ch=cv.height||360;DOG.px.value.set(2*Math.tan(pcam.fov*Math.PI/360)/ch*1.2,VIEW/ch*1.2);   // one screen pixel, per metre of distance / in the map view
 {const k=Math.min(1,dt*2);DOG.fvx+=((focus.x-DOG.fx)/dt-DOG.fvx)*k;DOG.fvz+=((focus.z-DOG.fz)/dt-DOG.fvz)*k;DOG.fx=focus.x;DOG.fz=focus.z}
 // vehicles on the move near the player: the pickup (or whatever the player took) and the traffic
 DOG.nMv=0;if(car.spawned){const sp=Math.hypot(car.vx,car.vz);if(sp>.8)dogMover(car.x,car.z,car.vx/sp,car.vz/sp,sp,car.P.len,car.P.wid,car.driving?1:0)}
 for(const v of VEH)if(v.mode==='ai'&&v.v>.8&&Math.abs(v.x-focus.x)<200&&Math.abs(v.z-focus.z)<200){const T=VT[v.ti];dogMover(v.x,v.z,Math.cos(v.yaw),-Math.sin(v.yaw),v.v,T.len,T.wid,0)}
 // the player's own vehicle (a car, or a boat or helicopter mode), to bark at
 let pvx=0,pvz=0,pvs=0;if(car.driving){pvx=car.x;pvz=car.z;pvs=Math.hypot(car.vx,car.vz)}else if(MODE&&MODE.focus&&MODE.speed){pvx=MODE.focus.x;pvz=MODE.focus.z;pvs=Math.abs(MODE.speed)}
 // a new attack: a gunshot sends every dog in earshot running far, a punch or a stab makes the ones nearby back off
 const N=FIGHT.noise;if(N&&N.t!==DOG.noiseT){DOG.noiseT=N.t;const gun=N.r>=30;
  for(const d of DOG.list){if(!d.on||d.dead||d.pet||Math.hypot(d.x-N.x,d.z-N.z)>(gun?N.r*1.6:N.r*1.25))continue;
   Object.assign(d,{st:'flee',thx:N.x,thz:N.z,t:gun?4+dogR()*3:1+dogR(),fs:gun?7.2+dogR()*1.3:4.2,fo:(dogR()-.5)*.8,melee:!gun,buddy:null,cdF:30})}}
 DOG.chk-=dt;const chk=DOG.chk<=0;if(chk)DOG.chk=.5;let nsp=0;   // at most four moves a check, so a long jump does not cost one big frame
 const p=player.position,onFoot=player.visible&&!car.driving&&!MODE&&FIGHT.downT<=0;DOG.lead=typeof PET!=='undefined'?PET.lead():null;const LD=DOG.lead||{x:p.x,z:p.z,h:pAnim.head||0},runOK=onFoot||!!DOG.lead;
 DOG.nF=0;for(const d of DOG.list)if(d.on&&d.st==='follow')DOG.nF++;
 for(const d of DOG.list){
  if(!d.on){if(chk&&nsp++<4&&!dogSpawn(d,focus.x,focus.z,45,125,true)&&!dogSpawn(d,focus.x,focus.z,30,240,true))dogHide(d);continue}
  if(d.pet&&!d.dead){if(runOK&&Math.hypot(d.x-LD.x,d.z-LD.z)>(DOG.lead?40:30)){const a=LD.h+Math.PI,b=(d.pb||2)+(DOG.lead?3:0),c=(d.fs||0)*.9;d.x=LD.x+Math.sin(a)*b+Math.cos(a)*c;d.z=LD.z+Math.cos(a)*b-Math.sin(a)*c;d.y=heightAt(d.x,d.z);d.stuck=0}
   d.far=false;d.farT=0;d.t-=dt;d.cdF-=dt;d.cdB-=dt;dogThink(d,dt,runOK,pvx,pvz,pvs);dogMove(d,dt);continue}
  const fd=Math.hypot(d.x-focus.x,d.z-focus.z);
  d.farT=fd>130?(d.farT||0)+dt:0;
  if(chk&&nsp<4&&(fd>250||d.farT>8||d.stuck>6&&!dogSeen(d.x,d.z))){nsp++;if(!dogSpawn(d,focus.x,focus.z,45,125,true)&&!dogSpawn(d,focus.x,focus.z,30,240,true))dogHide(d);continue}
  d.far=fd>130;if(d.far)continue;   // too far to matter: frozen until the player comes back or it is moved
  d.t-=dt;d.cdF-=dt;d.cdB-=dt;
  dogThink(d,dt,onFoot,pvx,pvz,pvs);dogMove(d,dt);
 }
 // keep a little room between dogs, and between a dog and the player
 const L=DOG.list;
 for(let i=0;i<L.length;i++){const a=L[i];if(!a.on||a.far)continue;
  if(player.visible&&!car.driving){const dx=a.x-p.x,dz=a.z-p.z,dd=Math.hypot(dx,dz);if(dd<.6&&dd>1e-4&&dogOK(a.x+dx/dd*(.6-dd),a.z+dz/dd*(.6-dd))){a.x+=dx/dd*(.6-dd);a.z+=dz/dd*(.6-dd)}}
  for(let j=i+1;j<L.length;j++){const b=L[j];if(!b.on||b.far)continue;const dx=b.x-a.x,dz=b.z-a.z,m=.34*(a.s+b.s);if(Math.abs(dx)>m||Math.abs(dz)>m)continue;
   const dd=Math.hypot(dx,dz);if(dd>=m||dd<1e-4)continue;const q=(m-dd)/dd*.5;
   if(dogOK(a.x-dx*q,a.z-dz*q)){a.x-=dx*q;a.z-=dz*q}if(dogOK(b.x+dx*q,b.z+dz*q)){b.x+=dx*q;b.z+=dz*q}}}
 let nb=0;for(const d of L)if(d.on&&!d.far){dogUnCar(d);d.y+=(heightAt(d.x,d.z)-d.y)*Math.min(1,dt*15);dogPose(d,dt);
  if(DOG.blobs){const c=Math.cos(d.h),sn=Math.sin(d.h),e=DOG.bm.elements,a=.55*d.s,b=1.05*d.s;   // an oval along the dog's body
   e[0]=c*a;e[1]=0;e[2]=-sn*a;e[3]=0;e[4]=0;e[5]=1;e[6]=0;e[7]=0;e[8]=sn*b;e[9]=0;e[10]=c*b;e[11]=0;e[12]=d.x;e[13]=Math.max(d.y,.05)+.04;e[14]=d.z;e[15]=1;DOG.blobs.setMatrixAt(nb++,DOG.bm)}}
 if(DOG.blobs){DOG.blobs.count=nb;DOG.blobs.instanceMatrix.needsUpdate=true}
 for(const w of DOG.woofs)if(w.t>0){w.t-=dt;w.s.position.set(w.x,w.y+(.8-w.t)*.6,w.z);if(w.t<=0)w.s.visible=false}
}
