// Makes room to walk: moves or trims buildings that sit on roads, paths, the sea or each other.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0110 openAlleys, MAPFIX

// walking space: any wall within 2.2 m of another building is pulled back so every gap is at least 2.2 m wide
function openAlleys(D,GAP=2.2){
 const B=D.buildings,cell=40,grid=new Map(),key=(i,j)=>i+','+j;
 const box=B.map(b=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<b.p.length;i+=2){x0=Math.min(x0,b.p[i]);x1=Math.max(x1,b.p[i]);y0=Math.min(y0,b.p[i+1]);y1=Math.max(y1,b.p[i+1])}return[x0,y0,x1,y1]});
 box.forEach((q,k)=>{for(let i=Math.floor(q[0]/cell);i<=Math.floor(q[2]/cell);i++)for(let j=Math.floor(q[1]/cell);j<=Math.floor(q[3]/cell);j++){const s=key(i,j);if(!grid.has(s))grid.set(s,[]);grid.get(s).push(k)}});
 const segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/L));return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
 const inside=(px,py,p)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const yi=p[i+1],yj=p[j+1];if((yi>py)!==(yj>py)&&px<(p[j]-p[i])*(py-yi)/(yj-yi)+p[i])c=!c}return c};
 const distTo=(px,py,p)=>{if(inside(px,py,p))return 0;let d=1e9;for(let i=0;i<p.length;i+=2){const j=(i+2)%p.length;d=Math.min(d,segD(px,py,p[i],p[i+1],p[j],p[j+1]))}return d};
 const out=B.map((b,k)=>{
  const p=b.p,n=p.length/2;if(n<3)return p;const q=box[k],nb=new Set();
  for(let i=Math.floor((q[0]-GAP)/cell);i<=Math.floor((q[2]+GAP)/cell);i++)for(let j=Math.floor((q[1]-GAP)/cell);j<=Math.floor((q[3]+GAP)/cell);j++)for(const o of grid.get(key(i,j))||[])if(o!==k){const r=box[o];if(r[0]<q[2]+GAP&&r[2]>q[0]-GAP&&r[1]<q[3]+GAP&&r[3]>q[1]-GAP)nb.add(o)}
  if(!nb.size)return p;
  let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=p[2*i]*p[2*j+1]-p[2*j]*p[2*i+1]}const sg=A>0?1:-1;
  const w=Math.min(q[2]-q[0],q[3]-q[1]),thick=i=>{const j=(i+1)%n,mx=(p[2*i]+p[2*j])/2,my=(p[2*i+1]+p[2*j+1])/2,dx=p[2*j]-p[2*i],dy=p[2*j+1]-p[2*i+1],l=Math.hypot(dx,dy)||1,nx=-dy/l*sg,ny=dx/l*sg;let t0=1e9;for(let e=0;e<n;e++){if(e===i)continue;const e2=(e+1)%n,ex=p[2*e2]-p[2*e],ey=p[2*e2+1]-p[2*e+1],den=nx*ey-ny*ex;if(Math.abs(den)<1e-9)continue;const wx=p[2*e]-mx,wy=p[2*e+1]-my,t=(wx*ey-wy*ex)/den,u=(wx*ny-wy*nx)/den;if(t>1e-3&&u>=0&&u<=1)t0=Math.min(t0,t)}return t0};
  // how far each edge moves in: half the gap, less if a neighbour is already far enough
  const off=[];for(let i=0;i<n;i++){const j=(i+1)%n;let m=1e9;for(const t of [.15,.5,.85]){const x=p[2*i]+(p[2*j]-p[2*i])*t,y=p[2*i+1]+(p[2*j+1]-p[2*i+1])*t;for(const o of nb)m=Math.min(m,distTo(x,y,B[o].p))}
   off.push(m<GAP?Math.min((GAP-m)/2+.05,w*.2,thick(i)*.3):0)}
  if(off.every(v=>!v))return p;
  // move each edge in along its inward normal and meet the neighbours at the corners
  const L=[];for(let i=0;i<n;i++){const j=(i+1)%n,dx=p[2*j]-p[2*i],dy=p[2*j+1]-p[2*i+1],l=Math.hypot(dx,dy)||1,nx=-dy/l*sg,ny=dx/l*sg;L.push([p[2*i]+nx*off[i],p[2*i+1]+ny*off[i],dx,dy])}
  const r=[];for(let i=0;i<n;i++){const a=L[(i+n-1)%n],c=L[i],den=a[2]*c[3]-a[3]*c[2];let x,y;
   if(Math.abs(den)<1e-6){x=c[0];y=c[1]}else{const t=((c[0]-a[0])*c[3]-(c[1]-a[1])*c[2])/den;x=a[0]+a[2]*t;y=a[1]+a[3]*t}
   if(Math.hypot(x-p[2*i],y-p[2*i+1])>GAP*2.5){x=c[0];y=c[1]}r.push(+x.toFixed(2),+y.toFixed(2))}
  let A2=0;for(let i=0;i<n;i++){const j=(i+1)%n;A2+=r[2*i]*r[2*j+1]-r[2*j]*r[2*i+1]}
  const xing=q=>{const m=q.length/2,cr=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);for(let i=0;i<m;i++)for(let e=i+2;e<m;e++){if(i===0&&e===m-1)continue;const a=2*i,b=2*((i+1)%m),c=2*e,d=2*((e+1)%m);if(cr(q[c],q[c+1],q[d],q[d+1],q[a],q[a+1])*cr(q[c],q[c+1],q[d],q[d+1],q[b],q[b+1])<0&&cr(q[a],q[a+1],q[b],q[b+1],q[c],q[c+1])*cr(q[a],q[a+1],q[b],q[b+1],q[d],q[d+1])<0)return true}return false};
  return Math.sign(A2)===sg&&Math.abs(A2)>Math.abs(A)*.35&&!xing(r)?r:p});
 let moved=0;out.forEach((p,k)=>{if(p!==B[k].p){B[k].p=p;moved++}});return moved;
}
/* map fix: buildings that sit on roads, footpaths, the sea or pools, that overlap, sit crooked by a road or leave a gap too
   narrow to walk are moved (shifted up to a few metres, turned square to the road), and only shrunk or removed when no spot
   is free. Works on the footprints (data coords) before any mesh, roof or collider is built, so everything after follows. */
function MAPFIX(D,H,ROADW,LMB){
 const T0=performance.now(),B=D.buildings,N=B.length,PI=Math.PI;
 const VC={primary:1,secondary:1,tertiary:1,unclassified:1,residential:1,living_street:1,service:1,track:1,trunk:1,primary_link:1,secondary_link:1,tertiary_link:1};
 const C=24,RG=new Map();
 for(const r of D.roads){const veh=!!VC[r.c],hw=(ROADW[r.c]||[veh?5:1.6])[0]/2,q=r.p;
  for(let i=0;i+3<q.length;i+=2){const a=q[i],b=q[i+1],c=q[i+2],d=q[i+3],sg=[a,b,c,d,hw,veh?1:0];
   for(let gx=Math.floor((Math.min(a,c)-hw-4)/C);gx<=Math.floor((Math.max(a,c)+hw+4)/C);gx++)for(let gy=Math.floor((Math.min(b,d)-hw-4)/C);gy<=Math.floor((Math.max(b,d)+hw+4)/C);gy++){const k=gx*100000+gy;(RG.get(k)||RG.set(k,[]).get(k)).push(sg)}}}
 const RR={v:99,p:99,sv:null,sp:null};
 function rc(x,y){RR.v=99;RR.p=99;RR.sv=RR.sp=null;const L=RG.get(Math.floor(x/C)*100000+Math.floor(y/C));if(!L)return RR;
  for(const s of L){const a=s[0],b=s[1],ex=s[2]-a,ey=s[3]-b,l2=ex*ex+ey*ey||1,t=Math.max(0,Math.min(1,((x-a)*ex+(y-b)*ey)/l2)),q=Math.hypot(x-a-ex*t,y-b-ey*t)-s[4];
   if(s[5]){if(q<RR.v){RR.v=q;RR.sv=s}}else if(q<RR.p){RR.p=q;RR.sp=s}}return RR}
 const inP=(q,x,y)=>{let c=false;const n=q.length/2;for(let i=0,j=n-1;i<n;j=i++){const xi=q[2*i],yi=q[2*i+1],xj=q[2*j],yj=q[2*j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const bb=q=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<q.length;i+=2){if(q[i]<x0)x0=q[i];if(q[i]>x1)x1=q[i];if(q[i+1]<y0)y0=q[i+1];if(q[i+1]>y1)y1=q[i+1]}return[x0,y0,x1,y1]};
 const cen=q=>{const n=q.length/2;let x=0,y=0;for(let i=0;i<n;i++){x+=q[2*i];y+=q[2*i+1]}return[x/n,y/n]};
 const area=q=>{const n=q.length/2;let a=0;for(let i=0,j=n-1;i<n;j=i++)a+=q[2*j]*q[2*i+1]-q[2*i]*q[2*j+1];return Math.abs(a/2)};
 /* worst road and footpath clearance: outline every metre, the centroid, an interior grid */
 function clr(q){let mv=99,mp=99,sv=null,sp=null;const n=q.length/2;
  const t=(x,y)=>{rc(x,y);if(RR.v<mv){mv=RR.v;sv=RR.sv}if(RR.p<mp){mp=RR.p;sp=RR.sp}};
  for(let i=0;i<n;i++){const j=(i+1)%n,ax=q[2*i],ay=q[2*i+1],bx=q[2*j],by=q[2*j+1],k=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)));for(let s=0;s<k;s++)t(ax+(bx-ax)*s/k,ay+(by-ay)*s/k)}
  const c=cen(q);t(c[0],c[1]);const b=bb(q);
  if(b[2]-b[0]>4||b[3]-b[1]>4)for(let x=b[0]+1;x<b[2];x+=2)for(let y=b[1]+1;y<b[3];y+=2)if(inP(q,x,y)){rc(x,y);if(RR.v<0&&RR.v<mv){mv=RR.v;sv=RR.sv}if(RR.p<0&&RR.p<mp){mp=RR.p;sp=RR.sp}}
  return{v:mv,p:mp,sv,sp}}
 /* the same test, stopping at the first sample closer than mv to a carriageway or mp to a footpath */
 function clrOK(q,mv,mp){const n=q.length/2;
  for(let i=0;i<n;i++){const j=(i+1)%n,ax=q[2*i],ay=q[2*i+1],bx=q[2*j],by=q[2*j+1],k=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)));for(let s=0;s<k;s++){rc(ax+(bx-ax)*s/k,ay+(by-ay)*s/k);if(RR.v<mv||RR.p<mp)return false}}
  const c=cen(q);rc(c[0],c[1]);if(RR.v<mv||RR.p<mp)return false;const b=bb(q);
  if(b[2]-b[0]>4||b[3]-b[1]>4)for(let x=b[0]+1;x<b[2];x+=2)for(let y=b[1]+1;y<b[3];y+=2)if(inP(q,x,y)){rc(x,y);if(RR.v<0||RR.p<0)return false}
  return true}
 /* pools, ponds and beach sand */
 const WG=new Map();for(const a of D.areas)if(a.k==='pool'||a.k==='water'||a.k==='beach'){const b=bb(a.p),e=[a.p,b];for(let gx=Math.floor(b[0]/64);gx<=Math.floor(b[2]/64);gx++)for(let gy=Math.floor(b[1]/64);gy<=Math.floor(b[3]/64);gy++){const k=gx*100000+gy;(WG.get(k)||WG.set(k,[]).get(k)).push(e)}}
 const wet=(x,y)=>{const L=WG.get(Math.floor(x/64)*100000+Math.floor(y/64));if(L)for(const [p,b] of L)if(x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]&&inP(p,x,y))return true;return false};
 function dry(q){const n=q.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,mx=(q[2*i]+q[2*j])/2,my=(q[2*i+1]+q[2*j+1])/2;if(H(q[2*i],q[2*i+1])<.25||H(mx,my)<.25||wet(q[2*i],q[2*i+1])||wet(mx,my))return false}const c=cen(q);return H(c[0],c[1])>=.25&&!wet(c[0],c[1])}
 const segX=(ax,ay,bx,by,cx,cy,dx,dy)=>{const d1=(dx-cx)*(ay-cy)-(dy-cy)*(ax-cx),d2=(dx-cx)*(by-cy)-(dy-cy)*(bx-cx),d3=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax),d4=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax);return((d1>0)!==(d2>0))&&((d3>0)!==(d4>0))};
 /* gap between two footprints (negative: overlap), and the direction from B's nearest point to A's */
 const GV=[0,0];
 function gap(A,Bq){const n=A.length/2,m=Bq.length/2,a=bb(A),b=bb(Bq),apart=a[0]>b[2]||a[2]<b[0]||a[1]>b[3]||a[3]<b[1];
  if(!apart){for(let i=0;i<n;i++){const i2=(i+1)%n;for(let j=0;j<m;j++){const j2=(j+1)%m;if(segX(A[2*i],A[2*i+1],A[2*i2],A[2*i2+1],Bq[2*j],Bq[2*j+1],Bq[2*j2],Bq[2*j2+1]))return -1}}
  if(inP(Bq,A[0],A[1])||inP(A,Bq[0],Bq[1]))return -1}
  let g=1e9;const pd=(x,y,Q,s)=>{const k=Q.length/2;for(let j=0;j<k;j++){const j2=(j+1)%k,ax=Q[2*j],ay=Q[2*j+1],ex=Q[2*j2]-ax,ey=Q[2*j2+1]-ay,l2=ex*ex+ey*ey||1,t=Math.max(0,Math.min(1,((x-ax)*ex+(y-ay)*ey)/l2)),px=ax+ex*t,py=ay+ey*t,d=Math.hypot(x-px,y-py);if(d<g){g=d;GV[0]=(x-px)*s/(d||1);GV[1]=(y-py)*s/(d||1)}}};
  for(let i=0;i<n;i++)pd(A[2*i],A[2*i+1],Bq,1);for(let j=0;j<m;j++)pd(Bq[2*j],Bq[2*j+1],A,-1);return g}
 function inFrac(A,Bq){const b=bb(Bq);let t=0,k=0;const s=Math.max(.5,Math.max(b[2]-b[0],b[3]-b[1])/12);for(let x=b[0]+s/2;x<b[2];x+=s)for(let y=b[1]+s/2;y<b[3];y+=s)if(inP(Bq,x,y)){t++;if(inP(A,x,y))k++}return t?k/t:0}
 const xf=(q,c,a,dx,dy,f=1)=>{const co=Math.cos(a)*f,si=Math.sin(a)*f,r=[];for(let i=0;i<q.length;i+=2){const x=q[i]-c[0],y=q[i+1]-c[1];r.push(Math.round((c[0]+x*co-y*si+dx)*100)/100,Math.round((c[1]+x*si+y*co+dy)*100)/100)}return r};
 /* how far a footprint is turned from the road beside it, radians in (-pi/4, pi/4] */
 function skew(q,s){const n=q.length/2;let best=0,a=0;for(let i=0;i<n;i++){const j=(i+1)%n,L=Math.hypot(q[2*j]-q[2*i],q[2*j+1]-q[2*i+1]);if(L>best){best=L;a=Math.atan2(q[2*j+1]-q[2*i+1],q[2*j]-q[2*i])}}
  const ra=Math.atan2(s[3]-s[1],s[2]-s[0]);let d=((a-ra)%(PI/2)+PI)%(PI/2);if(d>PI/4)d-=PI/2;return d}
 /* away from a road segment */
 const away=(s,x,y)=>{const ex=s[2]-s[0],ey=s[3]-s[1],l2=ex*ex+ey*ey||1,t=Math.max(0,Math.min(1,((x-s[0])*ex+(y-s[1])*ey)/l2)),dx=x-s[0]-ex*t,dy=y-s[1]-ey*t,l=Math.hypot(dx,dy);return l>1e-6?[dx/l,dy/l]:[-ey/Math.sqrt(l2),ex/Math.sqrt(l2)]};
 const uphill=(x,y)=>{const gx=H(x+3,y)-H(x-3,y),gy=H(x,y+3)-H(x,y-3),l=Math.hypot(gx,gy);return l>1e-6?[gx/l,gy/l]:null};
 /* the result is kept in localStorage, keyed by a hash of the input footprints, the roads and this code: a phone pays the
    second or so of searching once */
 let sig=2166136261;const hv=v=>{sig=Math.imul(sig^(Math.round(v*100)|0),16777619)};
 for(const b of B){hv(b.p.length);for(const v of b.p)hv(v);if(b.p0){hv(-1);for(const v of b.p0)hv(v)}}
 hv(D.roads.length);for(const r of D.roads)hv(r.p.length);{const src=MAPFIX.toString()+(typeof openAlleys==='function'?openAlleys.toString():'');for(let k=0;k<src.length;k++)hv(src.charCodeAt(k)/100)}
 sig=(sig>>>0).toString(36);const KEY='boracay.mapfix';
 try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&c.sig===sig&&c.ch){for(const [i,q] of c.ch)B[i].p=q;
  return Object.assign(c.st,{cached:1,list:[],rc:(x,y)=>{rc(x,y);return[RR.v,RR.p]},ms:Math.round(performance.now()-T0)})}}catch(e){}
 const PS=B.map(b=>b.p);
 /* building grid */
 const GC=32,BG=new Map(),BB=B.map(b=>b.p.length>=6?bb(b.p):null);
 const cells=(b,f)=>{for(let a=Math.floor(b[0]/GC);a<=Math.floor(b[2]/GC);a++)for(let c=Math.floor(b[1]/GC);c<=Math.floor(b[3]/GC);c++)f(a*100000+c)};
 BB.forEach((b,i)=>{if(b)cells(b,k=>{(BG.get(k)||BG.set(k,new Set()).get(k)).add(i)})});
 function setP(i,q){if(BB[i])cells(BB[i],k=>BG.get(k).delete(i));B[i].p=q;BB[i]=q.length>=6?bb(q):null;if(BB[i])cells(BB[i],k=>{(BG.get(k)||BG.set(k,new Set()).get(k)).add(i)})}
 function near(b,pad,skip){const out=new Set();cells([b[0]-pad,b[1]-pad,b[2]+pad,b[3]+pad],k=>{const S=BG.get(k);if(S)for(const j of S)if(j!==skip){const o=BB[j];if(o[0]<=b[2]+pad&&o[2]>=b[0]-pad&&o[1]<=b[3]+pad&&o[3]>=b[1]-pad)out.add(j)}});return out}
 const DMB=[-575,-1235,-345,-975],inDMB=q=>{const c=cen(q);return c[0]>DMB[0]&&c[0]<DMB[2]&&c[1]>DMB[1]&&c[1]<DMB[3]};
 const locked=i=>i===LMB.church||i===LMB.mall||(B[i].p.length>=6&&inDMB(B[i].p))||(B[i].p0&&inDMB(B[i].p0));
 const WANT=2.5;
 /* a footprint for building i is fine where it clears carriageways by .8 m, footpaths by .3 m, is on dry land, overlaps
    nothing, and leaves every neighbour at least the gap it had (or 2.5 m). Returns how many gaps are under 2.5 m, or -1. */
 function fits(i,q,need,nb){const b=bb(q);let sl=0;
  for(const j of nb){const o=BB[j];if(!o||o[0]>b[2]+WANT||o[2]<b[0]-WANT||o[1]>b[3]+WANT||o[3]<b[1]-WANT)continue;const g=gap(q,B[j].p);if(g<.05)return -1;const r=need.has(j)?need.get(j):WANT;if(g<Math.min(r,WANT)-.01)return -1;if(g<WANT)sl++}
  if(!clrOK(q,.8,.3)||!dry(q))return -1;return sl}
 function needOf(i,q,R){const m=new Map();if(B[i].p.length>=6)for(const j of near(bb(B[i].p),R+WANT+1,i))m.set(j,gap(B[i].p,B[j].p));return m}
 const DIR16=[...Array(16).keys()].map(k=>[Math.cos(k*PI/8),Math.sin(k*PI/8)]),DIR8=DIR16.filter((_,k)=>k%2===0);
 const fan=(d,w)=>{const o=[d];for(const a of w){const c=Math.cos(a),s=Math.sin(a);o.push([d[0]*c-d[1]*s,d[1]*c+d[0]*s],[d[0]*c+d[1]*s,d[1]*c-d[0]*s])}return o};
 /* nearest spot: shifts up to R metres (preferred directions first), each rotation in rots; a spot with no narrow gaps wins at once */
 function search(i,q0,R,pref,rots,need,maxSl,narrow){const c=cen(q0);need=need||needOf(i,q0,R);let best=null,bs=1e9;const b0=bb(q0),ex=Math.max(b0[2]-b0[0],b0[3]-b0[1])*.3,nb=[...near(b0,R+WANT+ex,i)];
  const P=(pref||[]).filter(Boolean),dirs=P.length?P.flatMap(d=>fan(d,[.5,1])).concat(narrow?[]:DIR8):DIR16,rad=[0,.4,.8,1.2,1.6,2,2.5,3,4,5,6,8].filter(r=>r<=R);
  for(const r of rad){for(const a of rots)for(const d of (r?dirs:[[0,0]])){const q=xf(q0,c,a,d[0]*r,d[1]*r),s=fits(i,q,need,nb);if(s<0)continue;if(s===0)return q;if(s<bs&&s<=maxSl){bs=s;best=q}}
   if(best&&r>=1.5)return best}return best}
 const ST={restored:0,restoredSmaller:0,unshrunk:0,offPath:0,pathLeft:0,offSea:0,offWet:0,wetLeft:0,dup:0,overlapMoved:0,overlapShrunk:0,overlapDropped:0,
  squared:0,gapsWidened:0,gapsLeft:0,dropped:0,stillDropped:0,stillShrunk:0,list:[]};
 const mark=(i,why,q0)=>{const a=q0&&q0.length>=6?cen(q0):null,b=B[i].p.length>=6?cen(B[i].p):null;ST.list.push([i,why,a&&a.map(v=>+v.toFixed(1)),b&&b.map(v=>+v.toFixed(1))])};
 const alignRot=(q,s)=>{if(!s)return[0];const d=skew(q,s);return Math.abs(d)>.03&&Math.abs(d)<.45?[-d,0]:[0]};
 /* 1. put back what the road pass shrank or removed: the full footprint moved clear of the road, else a smaller one */
 for(let i=0;i<N;i++){const b=B[i];if(!b.p0||locked(i))continue;const q0=b.p0,c=cen(q0),k=clr(q0),pd=k.sv?away(k.sv,c[0],c[1]):null,rots=alignRot(q0,k.sv);
  if(b.p.length<6){let q=search(i,q0,8,[pd],rots,new Map(),0);let sm=false;
   if(!q)for(const f of [.85,.72]){q=search(i,xf(q0,c,0,0,0,f),6,[pd],rots,new Map(),0);if(q){sm=true;break}}
   if(q){setP(i,q);sm?ST.restoredSmaller++:ST.restored++;mark(i,sm?'restored-smaller':'restored',q0)}else ST.stillDropped++}
  else{const q=search(i,q0,4,[pd],rots,null,9,!!pd);if(q){setP(i,q);ST.unshrunk++;mark(i,'unshrunk',q0)}else ST.stillShrunk++}}
 /* 2. off footpaths, out of the sea, out of pools and off the sand */
 const pathNear=b=>{for(let gx=Math.floor((b[0]-1)/C);gx<=Math.floor((b[2]+1)/C);gx++)for(let gy=Math.floor((b[1]-1)/C);gy<=Math.floor((b[3]+1)/C);gy++){const L=RG.get(gx*100000+gy);if(L)for(const s of L)if(!s[5])return true}return false};
 for(let i=0;i<N;i++){const q0=B[i].p;if(q0.length<6||locked(i))continue;const onPath=pathNear(BB[i])&&!clrOK(q0,-99,.3),isDry=dry(q0);if(!onPath&&isDry)continue;const k=clr(q0);
  const c=cen(q0),pref=[k.sp&&onPath?away(k.sp,c[0],c[1]):null,uphill(c[0],c[1])];
  let q=search(i,q0,8,pref,alignRot(q0,k.sv),null,9),sm=false;
  if(!q)for(const f of [.85,.72]){q=search(i,xf(q0,c,0,0,0,f),5,pref,[0],null,9);if(q){sm=true;break}}
  if(q){setP(i,q);if(onPath)ST.offPath++;else if(H(c[0],c[1])<.25)ST.offSea++;else ST.offWet++;mark(i,onPath?'off-path':'off-wet'+(sm?'-smaller':''),q0)}
  else if(!isDry&&H(c[0],c[1])<.25){setP(i,[]);ST.dropped++;mark(i,'dropped-sea',q0)}else{onPath?ST.pathLeft++:ST.wetLeft++}}
 /* 3. overlapping footprints: a copy inside another goes; otherwise the smaller one moves, shrinks, or as a last resort goes */
 for(let i=0;i<N;i++){if(B[i].p.length<6)continue;for(const j of near(BB[i],0,i)){if(j<i||B[j].p.length<6||B[i].p.length<6)continue;const A=B[i].p,Bq=B[j].p;if(gap(A,Bq)>=.05)continue;
  const ai=area(A),aj=area(Bq),[s,l]=ai<=aj?[i,j]:[j,i],S0=B[s].p;
  if(locked(s)&&locked(l))continue;
  if(!locked(s)&&inFrac(B[l].p,S0)>.6){setP(s,[]);ST.dup++;mark(s,'duplicate',S0);continue}
  let done=false;for(const m of [s,l]){if(locked(m))continue;const Q=B[m].p,o=B[m===s?l:s].p,c=cen(Q),co=cen(o),dl=Math.hypot(c[0]-co[0],c[1]-co[1])||1,need=needOf(m,Q,6);need.set(m===s?l:s,WANT);
   const q=search(m,Q,6,[[(c[0]-co[0])/dl,(c[1]-co[1])/dl]],[0],need,9);if(q){setP(m,q);ST.overlapMoved++;mark(m,'overlap-moved',Q);done=true;break}}
  if(done||locked(s))continue;const c=cen(S0),need=needOf(s,S0,4);need.set(l,WANT);
  for(const f of [.85,.72]){const q=search(s,xf(S0,c,0,0,0,f),4,null,[0],need,9);if(q){setP(s,q);ST.overlapShrunk++;mark(s,'overlap-shrunk',S0);done=true;break}}
  if(!done){setP(s,[]);ST.overlapDropped++;mark(s,'overlap-dropped',S0)}}}
 /* 4. square to the road: anything within 3 m of a carriageway and turned 2-25 degrees off it */
 for(let i=0;i<N;i++){const q0=B[i].p;if(q0.length<6||locked(i))continue;const k=clr(q0);if(k.v>3||!k.sv)continue;const d=skew(q0,k.sv);if(Math.abs(d)<.035||Math.abs(d)>.44)continue;
  const c=cen(q0),q=search(i,q0,1.5,[away(k.sv,c[0],c[1])],[-d],null,9);if(q){setP(i,q);ST.squared++;mark(i,'squared',q0)}}
 /* 5. narrow gaps: the smaller of the two steps away until the gap is 2.5 m, or the larger does */
 let pairs=[];for(let i=0;i<N;i++){if(B[i].p.length<6)continue;for(const j of near(BB[i],WANT,i)){if(j<i||B[j].p.length<6)continue;const g=gap(B[i].p,B[j].p);if(g>=.15&&g<WANT-.05)pairs.push([i,j])}}
 ST.gaps0=pairs.length;
 for(let pass=0;pass<2;pass++){const L=[];
  let left=0;for(const [i,j] of pairs){if(B[i].p.length<6||B[j].p.length<6)continue;const g0=gap(B[i].p,B[j].p);if(g0<.15||g0>=WANT-.05)continue;
   const [s,l]=area(B[i].p)<=area(B[j].p)?[i,j]:[j,i];let ok=false;
   for(const m of [s,l]){if(locked(m))continue;const o=m===s?l:s,Q=B[m].p,g=gap(Q,B[o].p),dir=[GV[0],GV[1]],need=needOf(m,Q,WANT-g+.6);need.set(o,WANT);
    const q=search(m,Q,Math.min(4,WANT-g+.6),[dir],[0],need,9,true);
    if(q){setP(m,q);ST.gapsWidened++;mark(m,'gap-widened',Q);ok=true;break}}
   if(!ok){left++;L.push([i,j])}}
  ST.gapsLeft=left;pairs=L}
 /* 6. what is still narrower than 2.5 m: pull those walls back a little (the same pass that opened the alleys at 2.2 m) */
 const P0=B.map(b=>b.p);ST.inset=openAlleys(D,WANT);
 const chg=[];for(let i=0;i<N;i++)if(B[i].p!==P0[i]){const q=B[i].p;B[i].p=P0[i];setP(i,q);chg.push(i)}
 for(const i of chg)for(const j of near(BB[i],.1,i))if(gap(B[i].p,B[j].p)<.05&&gap(P0[i],B[j].p)>=.05){setP(i,P0[i]);ST.inset--;break}
 /* road and footpath clearance at a point, for the street dressing */
 ST.rc=(x,y)=>{rc(x,y);return[RR.v,RR.p]};
 ST.ms=Math.round(performance.now()-T0);
 try{const ch=[];for(let i=0;i<N;i++)if(B[i].p!==PS[i])ch.push([i,B[i].p]);const st=Object.assign({},ST);delete st.list;delete st.rc;localStorage.setItem(KEY,JSON.stringify({sig,ch,st}));ST.saved=ch.length}catch(e){ST.saved=0}
 return ST;
}
