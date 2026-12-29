// What you can't walk or drive through, and how you are pushed out of it.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0140 WALKIN, pushOutB

// push a point out of any building it is in or too close to
/* WALKIN: shop floors you can walk into (open-fronted shops): inside one, building walls don't push you out */
var WALKIN=[];
function pushOutB(x,z,r){
 if(!ISL.ready)return null;
 for(const q of WALKIN)if((x-q.x)**2+(z-q.z)**2<q.r*q.r)return null;
 if(ISL.circ){const d=pushOutDetail(x,z,r);if(d)return d}
 const cx=Math.floor(x/32),cz=Math.floor(z/32);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=ISL.grid.get((cx+a)*100000+(cz+b));if(!L)continue;
  for(let s=0;s<L.length;s++){const i=L[s],B=ISL.bl[i];if(x<B.x0-r||x>B.x1+r||z<B.z0-r||z>B.z1+r)continue;
   const p=B.p,n=p.length/2;let inside=false,best=1e9,qx=0,qz=0;
   for(let k=0,j=n-1;k<n;j=k++){const xi=p[2*k],zi=p[2*k+1],xj=p[2*j],zj=p[2*j+1];
    if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside;
    const ex=xj-xi,ez=zj-zi,L2=ex*ex+ez*ez||1;let t=((x-xi)*ex+(z-zi)*ez)/L2;t=t<0?0:t>1?1:t;
    const px=xi+ex*t,pz=zi+ez*t,d=(px-x)**2+(pz-z)**2;if(d<best){best=d;qx=px;qz=pz}}
   const d=Math.sqrt(best);
   if(inside){const ux=(qx-x)/(d||1),uz=(qz-z)/(d||1);return[qx-x+ux*r,qz-z+uz*r]}
   if(d<r){const ux=(x-qx)/(d||1),uz=(z-qz)/(d||1);return[ux*(r-d),uz*(r-d)]}
  }}
 return null;
}
//@@ 0220 pushOutDetail, addCirc
// trikes and fixed props block the car and the player
function pushOutDetail(x,z,r){
 {const o=vehPush(x,z,r);if(o)return o}
 /* 2.34: plain counting loops and a cheap first test: this runs millions of times while the island is built, and the tidy way of writing it made 3.6 GB of rubbish */
 {const T=life.traffic,R1=r+1.1,R2=R1*R1+1e-6;for(let i=0;i<T.length;i++){const t=T[i];if(t.x==null)continue;const dx=x-t.x,dz=z-t.z;if(dx*dx+dz*dz>R2)continue;const d=Math.hypot(dx,dz);if(d<R1&&d>1e-3)return[dx/d*(R1-d),dz/d*(R1-d)]}}
 if(!ISL.circ)return null;const L=ISL.circ.get(Math.floor(x/32)*100000+Math.floor(z/32));
 if(L)for(let i=0;i<L.length;i++){const c=L[i],dx=x-c[0],dz=z-c[1],q=r+c[2];if(q<=0||dx*dx+dz*dz>q*q+1e-6||c[3]&&r<=.6)continue;const d=Math.hypot(dx,dz);if(d<q&&d>1e-3)return[dx/d*(q-d),dz/d*(q-d)]}
 return null;
}

// ---------- landmarks, modelled from Street View and Google Maps photos ----------
function addCirc(x,z,r,low){const C=ISL.circ,m=r+3;for(let i=Math.floor((x-m)/32);i<=Math.floor((x+m)/32);i++)for(let j=Math.floor((z-m)/32);j<=Math.floor((z+m)/32);j++){const k=i*100000+j;(C.get(k)||C.set(k,[]).get(k)).push([x,z,r,low?1:0])}}
//@@ 1600 pushOut, blocked

function pushOut(x,z,r){
 if(!inTrack(x,z))return pushOutB(x,z,r);
 for(const s of solids){
  if(x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r){
   const dl=x-(s.x0-r),dr=(s.x1+r)-x,dt=z-(s.z0-r),db=(s.z1+r)-z,m=Math.min(dl,dr,dt,db);
   if(m===dl)return[-dl,0];if(m===dr)return[dr,0];if(m===dt)return[0,-dt];return[0,db];
  }
 }
 return null;
}
function blocked(x,z){
 if(inTrack(x,z))return Math.abs(x-TX)>TR-2||Math.abs(z-TZ)>TR-2;
 if(!ISL.ready||Math.abs(x)>ISL.SX/2-50||Math.abs(z)>ISL.SY/2-50)return true;
 return islandElev(x,z)<-0.7||!!pushOutB(x,z,0.5);    // wade only into shallow water
}
//@@ 1700 capsulePush, vehPush
function capsulePush(x,z,r,vx,vz,yaw,len,wid){const fx=Math.cos(yaw),fz=-Math.sin(yaw),q=Math.max(0,len/2-wid/2),rr=wid/2,dx=x-vx,dz=z-vz;
 if(Math.abs(dx)>len/2+r+1||Math.abs(dz)>len/2+r+1)return null;let s=dx*fx+dz*fz;s=Math.max(-q,Math.min(q,s));
 const ex=dx-fx*s,ez=dz-fz*s,d=Math.hypot(ex,ez);if(d>=r+rr)return null;if(d<1e-4)return[-fz*(r+rr),fx*(r+rr)];return[ex/d*(r+rr-d),ez/d*(r+rr-d)]}
function vehPush(x,z,r){if(DMG.skipVeh)return null;for(let i=0;i<VEH.length;i++){const v=VEH[i],T=VT[v.ti],m=T.len/2+r+1;if(v.x-x>m||x-v.x>m||v.z-z>m||z-v.z>m)continue;const o=capsulePush(x,z,r,v.x,v.z,v.yaw,T.len,T.wid);if(o)return o}return null}
//@@ 2410 lieAvoid
/* lieAvoid: on foot you walk round people lying or sitting on the sand instead of through them (Kareem) */
function lieAvoid(){const C=ISL.crowd;if(!C||!C.lie||MODE||(typeof car!=='undefined'&&car.driving)||(typeof NIGHT!=='undefined'&&NIGHT.on&&NIGHT.off.crowd))return;const G=crowdGrid(),A=C.lie.C.array,p=player.position,i=Math.floor(p.x/G.S),j=Math.floor(p.z/G.S);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=G.L.get(G.k(i+a,j+b));if(L)for(const n of L){const dx=p.x-A[n*3],dz=p.z-A[n*3+2],d=Math.hypot(dx,dz),r=1.05;if(d<r&&Math.abs(p.y-A[n*3+1])<1.5){const u=d>.01?1/d:0;p.x=A[n*3]+(d>.01?dx*u:1)*r;p.z=A[n*3+2]+(d>.01?dz*u:0)*r}}}}
