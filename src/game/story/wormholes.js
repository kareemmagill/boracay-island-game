// The wormholes that shorten the long empty roads in Level 1.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 2010 WORM
/* 2.11 WORMHOLES (Kareem: players take too long on the long empty roads to Nigi Nigi). When the Level 1 ride starts, the route is
   sampled every 10 m. Long straights (no turn sharper than ~30 degrees) get swirling portals across the road, each skipping up to
   500 m (never into or past the busy town centre, never the first 120 m or the last 200 m). Drive (or walk) through and you come
   out further along the route, facing on, at the same speed. The 3 longest skips are used. The map itself is unchanged.  WORM.dbg: the route length, quiet stretches, gates */
var WORM={g:[],dbg:null,tex:null,
 dens(x,z){let n=0;const G=ISL.grid,B=ISL.bl;if(!G||!B)return 9;for(let i=Math.floor((x-40)/32);i<=Math.floor((x+40)/32);i++)for(let j=Math.floor((z-40)/32);j<=Math.floor((z+40)/32);j++){const L=G.get(i*100000+j);if(L)for(const b of L){const q=B[b],cx=(q.x0+q.x1)/2,cz=(q.z0+q.z1)/2;if((cx-x)*(cx-x)+(cz-z)*(cz-z)<1600)n++}}return n},
 setup(){if(this.g.length||/[?&]noworm\b/.test(location.search))return;const rt=WP.rt;if(!rt||!rt.len||rt.line)return;const L=rt.len,st=10,n=Math.floor(L/st),busy=[];
  for(let k=0;k<=n;k++){const q=navAt(rt,k*st);busy.push(this.dens(q[0],q[1]))}
  /* the long straights are what drag: every 10 m, a turn sharper than ~30 degrees ends one */
  const hd=k=>{const a=navAt(rt,k*st-st),b=navAt(rt,k*st+st);return Math.atan2(b[1]-a[1],b[0]-a[0])},turns=[0];
  for(let k=2;k<n-1;k++){let d=Math.abs(hd(k+1)-hd(k-1));if(d>Math.PI)d=2*Math.PI-d;if(d>.5)turns.push(k*st)}turns.push(L);
  const cand=[];for(let q=0;q+1<turns.length;q++){const s0=Math.max(turns[q]+80,450),s1=Math.min(turns[q+1]-120,L-200);   /* 2.12 (bug #34): none near the jetty */let c=s0;
   while(c+200<=s1){while(c<s1&&busy[Math.round(c/st)]>=30)c+=st;let e=Math.min(c+500,s1);   /* never skip the busy town centre */
    for(let x=c;x<=e;x+=st)if(busy[Math.round(x/st)]>=30){e=x-20;break}
    if(e-c>=200){cand.push([c,e]);c=e+180}else c+=st*5}}
  cand.sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]));for(const r of cand.slice(0,3).sort((p,q)=>p[0]-q[0]))this.make(rt,r[0],r[1]);
  const runs=cand;
  this.dbg={L:Math.round(L),busy,runs,gates:this.g.map(g=>[Math.round(g.sa),Math.round(g.sb)])}},
 swirl(){if(this.tex)return this.tex;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.35,'rgba(140,110,255,.75)');g.addColorStop(.8,'rgba(40,200,255,.45)');g.addColorStop(1,'rgba(40,200,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=5;for(let k=0;k<5;k++){x.beginPath();for(let a=0;a<5.5;a+=.1){const r=6+a*10.5,ang=a+k*1.2566;x.lineTo(64+Math.cos(ang)*r,64+Math.sin(ang)*r)}x.stroke()}
  return this.tex=new THREE.CanvasTexture(c)},
 ring(x,z,dx,dz,exit){const G=new THREE.Group(),R=4.3,y=gy(x,z);
  const tor=new THREE.Mesh(new THREE.TorusGeometry(R,.42,10,40),new THREE.MeshBasicMaterial({color:exit?0x7fe8ff:0xb48cff,transparent:true,opacity:exit?.45:1}));
  const disc=new THREE.Mesh(new THREE.CircleGeometry(R-.2,40),new THREE.MeshBasicMaterial({map:this.swirl(),transparent:true,opacity:exit?.3:.85,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
  G.add(tor);G.add(disc);G.position.set(x,y+R-.3,z);G.rotation.y=Math.atan2(dx,dz);scene.add(G);return {G,disc}},
 make(rt,sa,sb){const A=navAt(rt,sa),A2=navAt(rt,sa+5),B=navAt(rt,sb),B2=navAt(rt,sb+5);let ax=A2[0]-A[0],az=A2[1]-A[1],al=Math.hypot(ax,az)||1,bx=B2[0]-B[0],bz=B2[1]-B[1],bl=Math.hypot(bx,bz)||1;
  const g={sa,sb,a:[A[0],A[1]],b:[B[0],B[1]],da:[ax/al,az/al],db:[bx/bl,bz/bl],cd:0};g.ra=this.ring(A[0],A[1],g.da[0],g.da[1],false);g.rb=this.ring(B[0],B[1],g.db[0],g.db[1],true);this.g.push(g)},
 step(dt){if(!this.g.length)return;const veh=car.driving&&car.spawned,p=player.position,x=veh?car.x:p.x,z=veh?car.z:p.z;
  for(const g of this.g){g.ra.disc.rotation.z-=dt*2.6;g.rb.disc.rotation.z+=dt*1.4;g.cd=Math.max(0,g.cd-dt);
   if(g.cd>0)continue;const dx=x-g.a[0],dz=z-g.a[1];if(dx*dx+dz*dz<4.6*4.6)this.warp(g,veh)}},
 /* 2.35 (bug #52): nothing to run into on the far side: traffic is taken off the road 80 m ahead of the exit and 35 m behind, anything
    left standing in the lane too, and no new traffic turns up there for 6 seconds */
 clearExit(ox,oz,ux,uz){let n=0;for(const v of VEH.slice()){if(v===car||v.pol||v.story)continue;const dx=v.x-ox,dz=v.z-oz,al=dx*ux+dz*uz,la=Math.abs(dz*ux-dx*uz);
   if(v.mode==='ai'?al>-35&&al<80&&la<14:!v.wk&&al>-5&&al<32&&la<2){removeVeh(v);n++}}TRAF.quiet={x:ox+ux*25,z:oz+uz*25,r:70,t:t+6};return n},
 warp(g,veh){g.cd=4;const [x,z]=g.b,[ux,uz]=g.db,ox=x+ux*6,oz=z+uz*6;try{this.cleared=this.clearExit(ox,oz,ux,uz)}catch(e){console.warn('worm exit',e)}
  if(veh){const sp=Math.max(4,Math.hypot(car.vx,car.vz));car.x=ox;car.z=oz;car.yaw=Math.atan2(-uz,ux);car.yr=0;car.vx=ux*sp;car.vz=uz*sp}
  else{player.position.x=ox;player.position.z=oz;try{TAPGO.stop()}catch(e){}}
  try{const f=document.createElement('div');f.style.cssText='position:fixed;inset:0;z-index:40;pointer-events:none;background:radial-gradient(circle,#fff 0%,#c9b6ff 45%,#5fd3f0 100%);opacity:.95;transition:opacity .7s';document.body.appendChild(f);requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.opacity='0'}));setTimeout(()=>f.remove(),900)}catch(e){}
  try{SFX.P.worm()}catch(e){}toast('WORMHOLE! '+Math.round(g.sb-g.sa)+' m of empty road skipped',2.4)},
 clear(){for(const g of this.g)for(const r of [g.ra,g.rb]){scene.remove(r.G);r.G.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}this.g.length=0}};
