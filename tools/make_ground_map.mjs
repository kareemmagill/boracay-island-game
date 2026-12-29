// Works out what the ground is between the buildings (concrete, packed earth, paving, garden, leaf litter, gravel, sand)
// from the OpenStreetMap data alone: how close and how thick the buildings are, what they are, the land use and the roads.
// Usage: node tools/make_ground_map.mjs boracay.json boracay_ground.png [report.json]
import fs from 'fs';import zlib from 'zlib';
const D=JSON.parse(fs.readFileSync(process.argv[2])),OUT=process.argv[3],RES=1.7;
export const K={old:0,concrete:1,earth:2,pavers:3,garden:4,litter:5,gravel:6,sand:7};
// the part of the map with the island on it (the game reads the same four numbers from the PNG's name-free header below)
let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;const isl=D.coast.filter(r=>r.length>200);
let big=null;for(const r of isl){let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=r[j][0]*r[i][1]-r[i][0]*r[j][1];a=Math.abs(a/2);let cy=0;for(const p of r)cy+=p[1]/r.length;if(!big||a>big.a)if(cy>-3600&&cy<3800)big={r,a}}
for(const [x,y] of big.r){X0=Math.min(X0,x);X1=Math.max(X1,x);Y0=Math.min(Y0,y);Y1=Math.max(Y1,y)}
X0=Math.floor(X0);Y1=Math.ceil(Y1);const W=Math.ceil((X1-X0)/RES),H=Math.ceil((Y1-Y0)/RES),N=W*H;
const px=(x,y)=>[(x-X0)/RES,(Y1-y)/RES];
// scanline polygon fill
const fill=(p,f)=>{const n=p.length/2,Q=[];let a=1e9,b=-1e9;for(let i=0;i<n;i++){const [u,v]=px(p[2*i],p[2*i+1]);Q.push([u,v]);a=Math.min(a,v);b=Math.max(b,v)}
 for(let r=Math.max(0,Math.floor(a));r<=Math.min(H-1,Math.ceil(b));r++){const v=r+.5,xs=[];for(let i=0,j=n-1;i<n;j=i++){const A=Q[j],B=Q[i];if((A[1]>v)!==(B[1]>v))xs.push(A[0]+(v-A[1])/(B[1]-A[1])*(B[0]-A[0]))}
  xs.sort((s,t)=>s-t);for(let i=0;i+1<xs.length;i+=2)for(let c=Math.max(0,Math.ceil(xs[i]-.5));c<=Math.min(W-1,Math.floor(xs[i+1]-.5));c++)f(r*W+c)}};
const land=new Uint8Array(N);fill(big.r.flat(),i=>{land[i]=1});
const AK={beach:1,wood:2,scrub:3,grass:4,pitch:5,golf:6,water:7,pool:8,wetland:9,resid:10,comm:11,rock:12,constr:13},area=new Uint8Array(N);
for(const k of ['resid','comm','constr','grass','scrub','wood','golf','pitch','wetland','rock','beach','water','pool'])for(const a of D.areas)if(a.k===k)fill(a.p,i=>{area[i]=AK[k]});
// buildings: which kind, and how much of the ground within about 25 m is built on
const BK={other:1,house:1,hotel:2,shop:3,food:3,commercial:3,civic:4},bld=new Uint8Array(N);
for(const b of D.buildings)if(b.p.length>=6){fill(b.p,i=>{bld[i]=BK[b.k]||1});const [u,v]=px(b.p[0],b.p[1]);if(u>=0&&v>=0&&u<W&&v<H)bld[Math.floor(v)*W+Math.floor(u)]=BK[b.k]||1}
const box=(src,r)=>{const t=new Float32Array(N),o=new Float32Array(N);for(let y=0;y<H;y++){let s=0;for(let x=-r;x<W;x++){if(x+r<W)s+=src[y*W+x+r];if(x-r-1>=0)s-=src[y*W+x-r-1];if(x>=0)t[y*W+x]=s/(2*r+1)}}
 for(let x=0;x<W;x++){let s=0;for(let y=-r;y<H;y++){if(y+r<H)s+=t[(y+r)*W+x];if(y-r-1>=0)s-=t[(y-r-1)*W+x];if(y>=0)o[y*W+x]=s/(2*r+1)}}return o};
const built=new Float32Array(N);for(let i=0;i<N;i++)built[i]=bld[i]?1:0;const den=box(box(built,9),7);
// distance (m) to the nearest marked cell, and which mark it was
const dist=(mk)=>{const d=new Float32Array(N).fill(1e6),w=new Uint8Array(N),a=RES,b=RES*1.414;for(let i=0;i<N;i++)if(mk[i]){d[i]=0;w[i]=mk[i]}
 const t=(i,j,c)=>{if(d[j]+c<d[i]){d[i]=d[j]+c;w[i]=w[j]}};
 for(let y=1;y<H;y++)for(let x=1;x<W-1;x++){const i=y*W+x;t(i,i-1,a);t(i,i-W,a);t(i,i-W-1,b);t(i,i-W+1,b)}
 for(let y=H-2;y>=0;y--)for(let x=W-2;x>0;x--){const i=y*W+x;t(i,i+1,a);t(i,i+W,a);t(i,i+W+1,b);t(i,i+W-1,b)}return [d,w]};
const [dB,kB]=dist(bld);
const bch=new Uint8Array(N);for(let i=0;i<N;i++)bch[i]=area[i]===1?1:0;const [dS]=dist(bch);
const pl=new Uint8Array(N);for(let i=0;i<N;i++)pl[i]=area[i]===8?1:0;const [dP]=dist(pl);   // swimming pools have a paved deck
// roads: 1 main road, 2 lane, 3 paved footpath, 4 dirt track or path
const HW={primary:4,secondary:3.75,tertiary:3.25,unclassified:2.5,residential:2.5,living_street:2,service:1.75,pedestrian:2,track:1.5,footway:.9,path:.8,steps:.9},SOFT=/unpaved|ground|dirt|gravel|sand|grass|compacted|pebble/;
const rd=new Uint8Array(N);
for(const r of D.roads){const m=/primary|secondary|tertiary/.test(r.c)?1:/unclass|resid|living|service/.test(r.c)?2:/pedestrian|footway|steps/.test(r.c)?3:4,k=SOFT.test(r.s||'')?4:m===4&&/conc|pav|asph/.test(r.s||'')?3:m,hw=HW[r.c]||1.5;
 for(let i=0;i<r.p.length/2-1;i++){const x1=r.p[2*i],y1=r.p[2*i+1],x2=r.p[2*i+2],y2=r.p[2*i+3],L=Math.hypot(x2-x1,y2-y1),n=Math.max(1,Math.ceil(L/RES));for(let s=0;s<=n;s++){const [u,v]=px(x1+(x2-x1)*s/n,y1+(y2-y1)*s/n),q=hw/RES;
  for(let b=Math.floor(v-q);b<=v+q;b++)for(let a=Math.floor(u-q);a<=u+q;a++)if(a>=0&&b>=0&&a<W&&b<H&&Math.hypot(a+.5-u,b+.5-v)<=q){const j=b*W+a;if(!rd[j]||rd[j]>k)rd[j]=k}}}}
const [dR,kR]=dist(rd);
// soft noise, so edges wander and one yard differs from the next
const hs=(x,y)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const ns=(x,y,s)=>{x/=s;y/=s;const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hs(a,b)*(1-u)+hs(a+1,b)*u)*(1-v)+(hs(a,b+1)*(1-u)+hs(a+1,b+1)*u)*v};
const out=new Uint8Array(N),cnt={};
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!land[i])continue;const A=area[i];if(A===8){out[i]=K.pavers;continue}if(A===1||A===4||A===5||A===6||A===7||A===8||A===9||A===12)continue;
 const mx=x*RES,my=y*RES,n1=ns(mx,my,9),n2=ns(mx+500,my,28),n3=ns(mx,my+900,4),d=den[i],b=dB[i],kb=kB[i],r=dR[i],kr=kR[i],e=(n1-.5)*2;let k;
 if(dP[i]<4.2){out[i]=K.pavers;continue}
 const settled=d>.05||b<9+e*3;
 if(A===13)k=n2>.62?K.gravel:K.earth;
 else if(kr===1&&r<2.6+e)k=d>.22?K.concrete:K.gravel;                              // beside the main road: concrete aprons in town, sandy gravel outside it
 else if(!settled){k=K.litter;if(kr<=2&&r<1.6+e)k=K.gravel;else if(kr===4&&r<1+e)k=K.earth}
 else if(kb===2||A===11){                                                            // hotels and resorts: paving by the walls and paths, clipped garden between
  k=b<2.2+n3?K.pavers:kr>=1&&r<1.4?K.pavers:n2>.36?K.garden:K.pavers;if(b>18+e*4&&d<.12)k=K.litter;if(dS[i]<45&&k===K.garden)k=K.sand}
 else if(dS[i]<55+e*10)k=b<1.6&&d>.2?K.concrete:K.sand;                               // yards behind the beaches
 else if(kb>=3)k=b<5+e*2?K.concrete:d>.2?K.concrete:K.earth;                          // shops, schools, offices: concrete forecourts
 else if(d>.36)k=n2>.74&&b>1.8?K.earth:K.concrete;                                    // packed villages: what is left between the walls is a concrete alley
 else if(d>.17)k=b<1.7+e*.6||(kr<=3&&r<1.6)?K.concrete:n2>.60?K.concrete:K.earth;     // houses with yards
 else if(d>.05)k=b<1+n3?K.concrete:b<7+e*3||r<2?K.earth:n2>.55?K.litter:K.earth;
 else k=b<6+e*3?K.earth:K.litter;
 if(k===K.litter&&A===0&&n2>.80&&n1>.45&&b>14)k=K.old;                                 // a few open grassy patches
 out[i]=k;if(!bld[i]&&!rd[i]){cnt[k]=(cnt[k]||0)+1;if(d>.17)cnt['town'+k]=(cnt['town'+k]||0)+1}}
// write an 8-bit grey PNG: value = kind * 32
const raw=Buffer.alloc(H*(W+1));for(let y=0;y<H;y++)for(let x=0;x<W;x++)raw[y*(W+1)+1+x]=out[y*W+x]*32;
const T=new Int32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c}),crc=b=>{let c=-1;for(const v of b)c=T[(c^v)&255]^(c>>>8);return(c^-1)>>>0};
const ch=(t,d)=>{const b=Buffer.alloc(12+d.length);b.writeUInt32BE(d.length,0);b.write(t,4,'latin1');d.copy(b,8);b.writeUInt32BE(crc(b.subarray(4,8+d.length)),8+d.length);return b};
const hd=Buffer.alloc(13);hd.writeUInt32BE(W,0);hd.writeUInt32BE(H,4);hd[8]=8;hd[9]=0;
fs.writeFileSync(OUT,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',hd),ch('IDAT',zlib.deflateSync(raw,{level:9})),ch('IEND',Buffer.alloc(0))]));
const nm=Object.fromEntries(Object.entries(K).map(([a,b])=>[b,a])),tot=p=>Object.entries(cnt).filter(([k])=>k.startsWith('town')===p).reduce((s,[,v])=>s+v,0),rp={};for(const [k,v] of Object.entries(cnt)){const t=k.startsWith('town');rp[(t?'town ':'all ')+nm[k.replace('town','')]]=(v/tot(t)*100).toFixed(1)+'%'}
console.log(JSON.stringify({W,H,X0,Y1,RES,bytes:fs.statSync(OUT).size}),rp);
