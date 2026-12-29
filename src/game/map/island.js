// The island itself: heights, coast, beaches, roads and buildings from the open map data, cut into tiles so only what is in view is drawn.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0100 ISL, islandElev, islandH, coastPoints, shapeCoast, islandBytes, loadIsland

// ---------- Boracay island, from the Boracay 3D map's open data ----------
// three.js x = metres east, z = metres south (the data's y points north)
const ISL={ready:false};
function islandElev(x,z){return ISL.ready?ISL.elev(x,-z):-5}
function islandH(x,z){const h=islandElev(x,z);return h>0?h:Math.max(h*0.5,-30)}
{const deep=new THREE.Mesh(new THREE.PlaneGeometry(80000,80000),new THREE.MeshBasicMaterial({color:'#1b5f8e'}));
 deep.rotation.x=-Math.PI/2;deep.position.y=-30;scene.add(deep)}

// The height data is about 20 m a cell, so beaches come out as a 10 m step into deep sea.
// Reshape it near the mapped coastline: land rises gently from the waterline, the sea shelves off.
function coastPoints(D,step){const pts=[];for(const ring of D.coast)for(let i=0;i<ring.length-1;i++){const [ax,ay]=ring[i],[bx,by]=ring[i+1],L=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(L/step));for(let k=0;k<n;k++)pts.push([ax+(bx-ax)*k/n,ay+(by-ay)*k/n])}return pts}
function shapeCoast(D,zz,GW,GH,SX,SY){
 const C=160,grid=new Map(),pts=coastPoints(D,10);
 for(const [x,y] of pts){const k=Math.floor(x/C)*100000+Math.floor(y/C);(grid.get(k)||grid.set(k,[]).get(k)).push(x,y)}
 for(let r=0;r<GH;r++)for(let c=0;c<GW;c++){
  const x=(c+.5)/GW*SX-SX/2,y=SY/2-(r+.5)/GH*SY,cx=Math.floor(x/C),cy=Math.floor(y/C);let d2=1e12;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=grid.get((cx+a)*100000+cy+b);if(L)for(let i=0;i<L.length;i+=2){const q=(L[i]-x)**2+(L[i+1]-y)**2;if(q<d2)d2=q}}
  if(d2>=C*C)continue;const d=Math.sqrt(d2),i=r*GW+c,h=zz[i]/10;
  zz[i]=Math.round(10*(h>0?Math.min(h,0.5+d*0.11):Math.max(h,-0.4-d*0.045)));
 }
}
/* the island download, tried 3 times: a weak phone signal can drop it half way */
async function islandBytes(){let err;for(let t=0;t<3;t++){try{
 if(t){loadMsg.textContent='Weak connection: trying again ('+(t+1)+' of 3)…';await new Promise(r=>setTimeout(r,1500*t))}
 const r=await fetch('boracay.json',t?{cache:'reload'}:{});if(!r.ok)throw new Error('download failed (HTTP '+r.status+')');
 const rd=r.body.getReader(),tot=+r.headers.get('content-length')||2.3e6;let got=0;const chunks=[];
 for(;;){const {done,value}=await rd.read();if(done)break;chunks.push(value);got+=value.length;loadMsg.textContent='Loading Boracay… '+(got/1048576).toFixed(1)+' MB';loadBarEl.style.width=Math.min(85,got/tot*85).toFixed(1)+'%'}
 const all=new Uint8Array(got);let o=0;for(const c of chunks){all.set(c,o);o+=c.length}
 return JSON.parse(new TextDecoder().decode(all))}catch(e){err=e;console.warn('island try '+(t+1),e)}}throw err}
async function loadIsland(){
 const D=await islandBytes();LOADSTEP='build';
 loadMsg.textContent='Building the island…';loadBarEl.style.width='92%';await new Promise(r=>setTimeout(r,40));
 buildIsland(D);
}
//@@ 0130 buildIsland
/* rows y0 to y0+n of the ground picture: the height of each dot, looked up in the colours. On its own, so the phone's browser can make it fast
   (inside buildIsland every number it worked out became a thing in memory: 12 million dots, 3 GB of rubbish) */
function groundRows(px,y0,n,TW,TH,zz,GW,GH,C0,FC,LUT){let i=0;
 for(let y=y0;y<y0+n;y++){const r=(y+.5)/TH*GH-.5,r0=Math.floor(r),fr=r-r0,a=Math.min(GH-1,Math.max(0,r0))*GW,b=Math.min(GH-1,Math.max(0,r0+1))*GW;
  for(let x=0;x<TW;x++,i+=4){const c0=C0[x],fc=FC[x],p=c0<0?0:c0>GW-1?GW-1:c0,q=c0+1<0?0:c0+1>GW-1?GW-1:c0+1,h=(zz[a+p]*(1-fc)*(1-fr)+zz[a+q]*fc*(1-fr)+zz[b+p]*(1-fc)*fr+zz[b+q]*fc*fr)/10;
   let l=Math.round((h+30)*10);l=(l<0?0:l>1600?1600:l)*3;px[i]=LUT[l];px[i+1]=LUT[l+1];px[i+2]=LUT[l+2];px[i+3]=255}}}
function buildIsland(D){
 /* Ambassador in Paradise courtyard, Station 1: the map's generic blocks are cleared so the round towers and pool stand alone (Kareem) */
 D.buildings.forEach(b=>{const p=b.p,n=p.length/2;if(n<3)return;let x=0,z=0;for(let k=0;k<n;k++){x+=p[2*k]/n;z-=p[2*k+1]/n}if(Math.hypot(x+1411,z-128)<20)b.p=[]});
 ISL.alleys=openAlleys(D);
 const G=D.grid,GW=G.w,GH=G.h,SX=G.sx,SY=G.sy;
 const bin=atob(G.z),zz=new Int16Array(bin.length/2);
 for(let i=0;i<zz.length;i++)zz[i]=(bin.charCodeAt(2*i)|bin.charCodeAt(2*i+1)<<8)<<16>>16;
 const zzR=Int16Array.from(zz);   /* the real heights, before the coast is smoothed: the hills are made from these */
 shapeCoast(D,zz,GW,GH,SX,SY);
 // a flat island: everything above 0.6 m is squeezed into a low plain that tops out about 1.5 m above the sea.
 // The real heights are kept for choosing what grows where.
 const zz0=Int16Array.from(zz);
 for(let i=0;i<zz.length;i++){const v=zz[i]/10;if(v>.6)zz[i]=Math.round((.6+.9*(1-Math.exp(-(v-.6)/4)))*10)}
 const raw0=(c,r)=>zz0[Math.min(GH-1,Math.max(0,r))*GW+Math.min(GW-1,Math.max(0,c))]/10;
 ISL.elev0=(x,z)=>{const c=(x+SX/2)/SX*GW-.5,r=(SY/2+z)/SY*GH-.5;return raw0(Math.round(c),Math.round(r))};
 const raw=(c,r)=>zz[Math.min(GH-1,Math.max(0,r))*GW+Math.min(GW-1,Math.max(0,c))]/10;
 const flat=(x,y)=>{const c=(x+SX/2)/SX*GW-.5,r=(SY/2-y)/SY*GH-.5,c0=Math.floor(c),r0=Math.floor(r),fc=c-c0,fr=r-r0;
  if(c0>=0&&r0>=0&&c0<GW-1&&r0<GH-1){const o=r0*GW+c0;return zz[o]/10*(1-fc)*(1-fr)+zz[o+1]/10*fc*(1-fr)+zz[o+GW]/10*(1-fc)*fr+zz[o+GW+1]/10*fc*fr}
  return raw(c0,r0)*(1-fc)*(1-fr)+raw(c0+1,r0)*fc*(1-fr)+raw(c0,r0+1)*(1-fc)*fr+raw(c0+1,r0+1)*fc*fr};
 {const rawR=(c,r)=>zzR[Math.min(GH-1,Math.max(0,r))*GW+Math.min(GW-1,Math.max(0,c))]/10,HM=makeHills((x,y)=>{const c=(x+SX/2)/SX*GW-.5,r=(SY/2-y)/SY*GH-.5,c0=Math.floor(c),r0=Math.floor(r),fc=c-c0,fr=r-r0;
   return rawR(c0,r0)*(1-fc)*(1-fr)+rawR(c0+1,r0)*fc*(1-fr)+rawR(c0,r0+1)*(1-fc)*fr+rawR(c0+1,r0+1)*fc*fr},flat,GW,GH,SX,SY,D.roads);
  ISL.hill=HM.hill;ISL.hm=HM;ISL.elev=(x,y)=>flat(x,y)+HM.hill(x,-y)}
 Object.assign(ISL,{SX,SY,D,ready:true});
 const H=(x,y)=>islandH(x,-y);           // display height at data coordinates

 // ground texture: sea depth and land colours, then beaches, woods, pools and the coastline
 const TMAX=Math.min(LITE>1?1024:LITE?2048:4096,R.capabilities.maxTextureSize),TW=Math.min(3072,Math.floor(TMAX*SX/SY),Math.floor(Math.sqrt(16e6*SX/SY))),TH=Math.round(TW*SY/SX),cvs=document.createElement('canvas');cvs.width=TW;cvs.height=TH;
 const g=cvs.getContext('2d'),STR=128;let img=g.createImageData(TW,STR),px=img.data;   /* 2.34: painted in strips of 128 rows: one sheet for the whole island was 49 MB more at the worst moment */
 const stops=[[-30,[22,72,122]],[-12,[28,112,160]],[-4,[42,165,192]],[-1.2,[92,206,206]],[-0.3,[152,226,212]],[0.4,[243,227,189]],[0.8,[243,227,189]],[1.15,[140,192,99]],[50,[140,192,99]],[130,[140,192,99]]];
 const LUT=new Uint8Array(1601*3);
 for(let i=0;i<=1600;i++){const h=-30+i*0.1;let c=stops[stops.length-1][1];if(h<=stops[0][0])c=stops[0][1];else for(let k=1;k<stops.length;k++)if(h<=stops[k][0]){const [a,ca]=stops[k-1],[b,cb]=stops[k],t=(h-a)/(b-a);c=ca.map((v,j)=>v+(cb[j]-v)*t);break}
  LUT[i*3]=c[0];LUT[i*3+1]=c[1];LUT[i*3+2]=c[2]}
 const C0=new Int32Array(TW),FC=new Float32Array(TW);for(let x=0;x<TW;x++){const c=(x+.5)/TW*GW-.5;C0[x]=Math.floor(c);FC[x]=c-C0[x]}
 for(let y=0;y<TH;y+=STR){const n=Math.min(STR,TH-y);groundRows(px,y,n,TW,TH,zz,GW,GH,C0,FC,LUT);g.putImageData(img,0,y,0,0,TW,n)}
 img=px=null;
 const tp=(x,y)=>[(x+SX/2)/SX*TW,(SY/2-y)/SY*TH];
 const AREA={beach:'#f6e7c1',wood:'#5f9a48',scrub:'#7fa356',grass:'#9ccb6a',pitch:'#6fbb5e',golf:'#9bd775',water:'#3a9fd2',pool:'#5fdcf0',wetland:'#7aa486',resid:'#ddd0b4',comm:'#e6cbb0',reef:'#5fc8c0',rock:'#a39b8c',constr:'#d0bd98'};
 const ALPHA={reef:.55};
 for(const k of ['resid','comm','constr','grass','scrub','wood','golf','pitch','wetland','rock','reef','beach','water','pool'])
  for(const a of D.areas)if(a.k===k){g.globalAlpha=ALPHA[k]||.95;g.fillStyle=AREA[k];g.beginPath();for(let i=0;i<a.p.length;i+=2){const [u,v]=tp(a.p[i],a.p[i+1]);i?g.lineTo(u,v):g.moveTo(u,v)}g.closePath();g.fill()}
 g.globalAlpha=1;
 /* White Beach: open sand runs from the water, past the palm line and the path, right up to the shopfronts; no grass
    in between. From every few metres of the White Beach coast, walk inland until the first building and paint it sand.
    ISL.wbSand(x,z) answers "is this on that sand" for everything else (vendors, dogs, stalls). */
 try{const BG=new Map(),BL=[];for(const b of D.buildings){const p=b.p,n=p.length/2;if(n<3)continue;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,p[2*i]);x1=Math.max(x1,p[2*i]);y0=Math.min(y0,p[2*i+1]);y1=Math.max(y1,p[2*i+1])}
   if(x0>-250||y1<-2700||y0>0)continue;const k=BL.push({p,n,x0,x1,y0,y1})-1;for(let a=Math.floor(x0/16);a<=Math.floor(x1/16);a++)for(let c=Math.floor(y0/16);c<=Math.floor(y1/16);c++){const key=a*100000+c;(BG.get(key)||BG.set(key,[]).get(key)).push(k)}}
  const inB=(x,y)=>{for(const k of BG.get(Math.floor(x/16)*100000+Math.floor(y/16))||[]){const B=BL[k];if(x<B.x0||x>B.x1||y<B.y0||y>B.y1)continue;const p=B.p,n=B.n;let c=false;for(let i=0,j=n-1;i<n;j=i++){if((p[2*i+1]>y)!==(p[2*j+1]>y)&&x<(p[2*j]-p[2*i])*(y-p[2*i+1])/(p[2*j+1]-p[2*i+1])+p[2*i])c=!c}if(c)return true}return false};
  const E=ISL.elev,ROW=[];for(const [x,y] of coastPoints(D,3)){if(!(x<-350&&y>-2600&&y<-120))continue;let gx=E(x+4,y)-E(x-4,y),gy=E(x,y+4)-E(x,y-4),gl=Math.hypot(gx,gy);if(gl<1e-3||gx<=0)continue;gx/=gl;gy/=gl;
   let s=0;for(let t=1;t<=75;t+=1){if(inB(x+gx*t,y+gy*t))break;s=t}if(s<6)continue;ROW.push([x,y,gx,gy,Math.max(0,s-.6)])}
  g.fillStyle=AREA.beach;g.globalAlpha=1;for(let i=1;i<ROW.length;i++){const a=ROW[i-1],b=ROW[i];if(Math.hypot(a[0]-b[0],a[1]-b[1])>7)continue;
   const q=[[a[0],a[1]],[b[0],b[1]],[b[0]+b[2]*b[4],b[1]+b[3]*b[4]],[a[0]+a[2]*a[4],a[1]+a[3]*a[4]]];g.beginPath();q.forEach(([x,y],k)=>{const [u,v]=tp(x,y);k?g.lineTo(u,v):g.moveTo(u,v)});g.closePath();g.fill()}
  /* a 1 m mask of the same sand for ISL.wbSand */let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;for(const r of ROW){X0=Math.min(X0,r[0],r[0]+r[2]*r[4]);X1=Math.max(X1,r[0],r[0]+r[2]*r[4]);Y0=Math.min(Y0,r[1],r[1]+r[3]*r[4]);Y1=Math.max(Y1,r[1],r[1]+r[3]*r[4])}
  if(ROW.length){X0=Math.floor(X0)-2;Y0=Math.floor(Y0)-2;const MW=Math.ceil(X1-X0)+4,MH=Math.ceil(Y1-Y0)+4,M=new Uint8Array(MW*MH);
   for(const [x,y,gx,gy,s] of ROW)for(let t=0;t<=s;t+=.5)for(const [ox,oy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const c=Math.floor(x+gx*t-X0)+ox,r=Math.floor(y+gy*t-Y0)+oy;if(c>=0&&r>=0&&c<MW&&r<MH)M[r*MW+c]=1}
   ISL.wbSand=(x,z)=>{const c=Math.floor(x-X0),r=Math.floor(-z-Y0);return c>=0&&r>=0&&c<MW&&r<MH&&M[r*MW+c]===1}}
  ISL.wbRows=ROW.length}catch(e){console.warn('wbsand',e)}
 const tex=new THREE.CanvasTexture(cvs);tex.magFilter=THREE.LinearFilter;tex.anisotropy=4;MEMO.now(tex);

 // terrain
 const tg=new THREE.PlaneGeometry(SX,SY,GW-1,GH-1);tg.rotateX(-Math.PI/2);
 const tpos=tg.attributes.position;for(let i=0;i<tpos.count;i++)tpos.setY(i,islandH(tpos.getX(i),tpos.getZ(i)));
 tg.computeVertexNormals();
 /* the plain is lit as if it were level; only the hills have slopes that catch the light */
 {const N=tg.attributes.normal,HM=ISL.hm;for(let i=0;i<N.count;i++)if(!(HM.F[i]>0||HM.ON[i]||HM.ON[i-1]||HM.ON[i-GW]||HM.ON[i-GW-1]))N.setXYZ(i,0,1,0)}
 // our own ground: the area map is read smoothly and snapped to a small palette, so edges are crisp curves instead of
 // 2.5 m blocks; half-metre grain, wet sand and a lapping foam line are drawn on top in the shader
 /* 2.30: what the ground is between the buildings. boracay_ground.png (tools/make_ground_map.mjs, worked out from the OpenStreetMap
    data) says for every 1.7 m: concrete, packed earth, paving, garden, leaf litter, gravel or sand; how each looks is drawn here */
 const GMAP={value:null},GBOX={value:new THREE.Vector4(-2724,-2977,1.7,0)},GSIZE={value:new THREE.Vector2(1,1)};
 {const t=new THREE.DataTexture(new Uint8Array([0]),1,1,THREE.LuminanceFormat);t.needsUpdate=true;GMAP.value=t;
  if(LITE<2)new THREE.TextureLoader().load('boracay_ground.png',q=>{q.format=THREE.LuminanceFormat;q.minFilter=q.magFilter=THREE.NearestFilter;q.generateMipmaps=false;q.flipY=false;q.unpackAlignment=1;GSIZE.value.set(q.image.width,q.image.height);GBOX.value.w=1;GMAP.value=q},undefined,()=>{})}
 ISL.gmap=GMAP;ISL.gbox=GBOX;
 const GFN=`float gh(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 gr(vec2 p){return vec2(p.x*.87-p.y*.49,p.x*.49+p.y*.87);}                                                   /* the town lies at 29 degrees: slabs and bricks follow the streets */
vec3 gConc(vec2 p,float n,float n2,float b,float nf){vec2 q=gr(p)/3.1,f=fract(q),e=min(f,1.-f)*3.1;float j=min(e.x,e.y);
 vec3 c=vec3(.700,.680,.640)*(.94+.10*gh(floor(q)))*(1.+(n-.5)*.16);c*=1.-.20*smoothstep(.52,.72,b);
 c=mix(c,vec3(.70,.59,.44),smoothstep(.60,.80,n*.6+n2*.4)*.55);return c*(1.-.34*nf*(1.-smoothstep(.015,.05,j)));}
vec3 gEarth(vec2 p,float n,float n2,float b,float fi,float df){vec3 c=mix(vec3(.655,.555,.425),vec3(.800,.720,.585),clamp(n2*1.5-.25,0.,1.))*(1.+(n-.5)*.26*df+(fi-.5)*.20*df);
 float g=smoothstep(.57,.62,b+(n-.5)*.30+(fi-.5)*.16);return mix(c,vec3(.455,.585,.285)*(1.+(fi-.5)*.6*df),g*.9);}
vec3 gPave(vec2 p,float n,float n2,float b,float nf){vec2 q=gr(p)/vec2(.44,.22);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),e=min(f,1.-f)*vec2(.44,.22);float j=min(e.x,e.y),t=gh(floor(q));
 vec3 c=mix(vec3(.745,.610,.515),vec3(.725,.690,.635),smoothstep(.40,.60,n2));c*=1.+(n-.5)*.14+(t-.5)*.20*nf;return c*(1.-.30*nf*(1.-smoothstep(.004,.022,j)))*(1.-.12*smoothstep(.55,.75,b));}
vec3 gLitter(vec2 p,float n,float n2,float b,float fi,float df){vec3 c=mix(vec3(.420,.365,.255),vec3(.580,.500,.350),clamp(n*1.3-.1,0.,1.));c=mix(c,vec3(.730,.560,.300),step(.70,fi)*df*.6);
 float g=smoothstep(.40,.52,b+(n-.5)*.42+(fi-.5)*.14);return mix(c,mix(vec3(.330,.490,.235),vec3(.470,.615,.300),n2)*(1.+(fi-.5)*.7*df),g);}
vec3 gGravel(vec2 p,float n,float n2,float b,float fi,float df){vec3 c=vec3(.775,.710,.600)*(1.+(fi-.5)*.42*df+(n-.5)*.16*df+(n2-.5)*.14);float g=smoothstep(.62,.67,b+(n-.5)*.34);return mix(c,vec3(.480,.600,.300),g*.85);}
vec3 gBits(vec3 c,vec2 p,float s,float lng,float dens,vec3 a,vec3 b,float amt){vec2 q=p*s,i=floor(q),f=fract(q)-.5;float h=gh(i),h2=gh(i+17.3),g=h*6.28;f-=(vec2(h2,h)-.5)*.5;   /* one pebble, leaf or shell to a square, some squares empty */
 f=vec2(f.x*cos(g)-f.y*sin(g),f.x*sin(g)+f.y*cos(g));float d=length(f*vec2(1.,lng)),r=.10+.15*h2;return mix(c,mix(a,b,fract(h*7.))*(.85+.3*h2),amt*step(d,r)*step(h,dens));}
`;ISL.GFN=GFN;
 const groundMat=toon({map:tex});
 groundMat.onBeforeCompile=sh=>{sh.uniforms.uT=PEOPLE_T;sh.uniforms.uWv={value:WAVES};sh.uniforms.uGk=GMAP;sh.uniforms.uGb=GBOX;sh.uniforms.uGn=GSIZE;sh.uniforms.uWet=WET;sh.uniforms.uWSky=WSKY;sh.uniforms.uWT=WETT;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying float vUp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvUp=normal.y;vWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying float vUp;uniform float uT;uniform sampler2D uWv,uGk;uniform vec4 uGb;uniform vec2 uGn;\nfloat gk(vec2 q){return floor(texture2D(uGk,(q+.5)/uGn).r*8.+.1);}\n'+WETG+GFN)
   .replace('#include <map_fragment>',`vec3 c=texture2D(map,vUv).rgb;float h=vWP.y,df=clamp(1.0-length(vWP-cameraPosition)/160.0,0.0,1.0);
    vec4 w=texture2D(uWv,vWP.xz*.19);float na=texture2D(uWv,vWP.zx*.87).a,n=w.a+(na-.5)*.75*df*df,n2=texture2D(uWv,vWP.zx*.017).a;   /* fine grain, and broad patches */
    if(h>-0.04){vec3 P[12];P[0]=vec3(.953,.890,.741);P[1]=vec3(.549,.753,.388);P[2]=vec3(.373,.604,.282);P[3]=vec3(.498,.639,.337);P[4]=vec3(.612,.796,.416);P[5]=vec3(.867,.816,.706);
     P[6]=vec3(.902,.796,.690);P[7]=vec3(.639,.608,.549);P[8]=vec3(.816,.741,.596);P[9]=vec3(.435,.733,.369);P[10]=vec3(.373,.863,.941);P[11]=vec3(.478,.643,.525);
     float bd=1e9;int bi=0;for(int i=0;i<12;i++){vec3 d=c-P[i];float e=dot(d,d);if(e<bd){bd=e;bi=i;}}
     for(int i=0;i<12;i++){if(i==bi)c=P[i];}
     /* the kind of ground: the four nearest squares vote, so edges run smooth, and noise makes them wander */
     float kd=0.;if(uGb.w>0.&&bi!=0&&bi!=4&&bi!=7&&bi!=9&&bi!=10){vec2 q0=(vWP.xz-uGb.xy)/uGb.z;float k0=gk(floor(q0));if(df<.45)kd=(q0.x>0.&&q0.y>0.&&q0.x<uGn.x&&q0.y<uGn.y)?k0:0.;else{vec2 q=q0+((w.rg-.5)*1.1+(n-.5)*.35)*((k0==1.||k0==3.||k0==4.)?.12:1.)-.5,f=fract(q),b=floor(q);
      if(b.x>0.&&b.y>0.&&b.x<uGn.x-2.&&b.y<uGn.y-2.){vec4 k=vec4(gk(b),gk(b+vec2(1.,0.)),gk(b+vec2(0.,1.)),gk(b+1.)),v=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);
       vec4 s=vec4(dot(v,vec4(equal(k,k.xxxx))),dot(v,vec4(equal(k,k.yyyy))),dot(v,vec4(equal(k,k.zzzz))),v.w);kd=k.x;float m=s.x;if(s.y>m){m=s.y;kd=k.y;}if(s.z>m){m=s.z;kd=k.z;}if(s.w>m)kd=k.w;}}if(bi==11&&kd!=3.)kd=0.;}
     bool sand=bi==0||kd>6.5;if(kd>6.5)c=P[0];float ns=sand?clamp(1.5-length(vWP-cameraPosition)/11.,0.,1.):0.;
     /* the swash: a wave runs up the sand and drains back, its foam edge broken up by noise, a lacy band of bubbles
        behind it, dark wet sand above it and clear turquoise shallows below */
     float wl=.07+.045*sin(uT*.85+vWP.x*.045+vWP.z*.035)+.02*sin(uT*1.9+vWP.x*.13-vWP.z*.07);
     float fn=texture2D(uWv,vWP.xz*.17+vec2(uT*.02,uT*.013)).a,fw=.014+.022*fn;
     if(sand&&h<wl+.22)c=mix(c,vec3(.80,.73,.56),clamp((wl+.22-h)*4.5,0.0,.8));
     if(h<wl)c=mix(c,vec3(.62,.90,.86),clamp((wl-h)*3.0+.25,0.0,.6));
     if(abs(h-wl)<fw)c=mix(c,vec3(.97,.99,1.0),.92);
     else if(h<wl&&h>wl-.11&&fn>.58)c=mix(c,vec3(.93,.98,1.0),.55);
     if(sand)c=mix(c,vec3(.915,.872,.790),.6)*(1.0+((n-.5)*.17+(w.g-.5)*.10)*df+(n2-.5)*.13),c=ns>0.&&h>.3?gBits(c,vWP.xz,2.6,1.9,.17,vec3(.98,.95,.90),vec3(.68,.54,.36),ns*.85):c;                   // sand: grain, wind ripples, paler and darker stretches
     else if(kd>.5){float b=texture2D(uWv,vWP.xz*.041).a,fi=clamp((texture2D(uWv,gr(vWP.xz)*.71).a+na-1.)*1.25+.5,0.,1.),nf=clamp(1.4-length(vWP-cameraPosition)/38.,0.,1.);
      if(kd<1.5)c=gConc(vWP.xz,n,n2,b,nf);else if(kd<2.5)c=gEarth(vWP.xz,n,n2,b,fi,df);else if(kd<3.5)c=gPave(vWP.xz,n,n2,b,nf);
      else if(kd<4.5)c=vec3(.440,.640,.290)*(1.+(n-.5)*.22*df+(fi-.5)*.30*df+(n2-.5)*.16);else if(kd<5.5)c=gLitter(vWP.xz,n,n2,b,fi,df);else c=gGravel(vWP.xz,n,n2,b,fi,df);
      float nn=clamp(1.5-length(vWP-cameraPosition)/13.,0.,1.);if(nn>0.){if(kd>4.5&&kd<5.5){c=gBits(c,vWP.xz,6.1,2.3,.75,vec3(.42,.30,.17),vec3(.78,.62,.33),nn);}
       else if(kd>1.5&&kd<2.5){c=gBits(c,vWP.xz,5.,1.6,.36,vec3(.86,.81,.71),vec3(.52,.42,.29),nn*.9);}
       else if(kd>5.5){c=gBits(c,vWP.xz,7.5,1.3,.8,vec3(.92,.88,.80),vec3(.60,.55,.47),nn*.85);}
       else if(kd<1.5)c=gBits(c,vWP.xz,1.9,2.2,.10,vec3(.60,.46,.25),vec3(.45,.55,.27),nn*.9);
       else if(kd>3.5)c=gBits(c,vWP.xz,8.5,3.2,.55,vec3(.58,.76,.36),vec3(.36,.55,.22),nn*.6);}}
     else if(bi==5||bi==6||bi==7||bi==8)c*=1.0+(n-.5)*.16*df+(n2-.5)*.10;        // paving, rock, building plots
     else{if(bi==1||bi==4)c=mix(c,vec3(.500,.690,.345),.6);c*=vec3(.93,.90,.86)*(1.0+((n-.5)*.36+(w.r-.5)*.14)*df+(n2-.5)*.24);c=mix(c,c*vec3(1.08,.98,.84),clamp((n2-.42)*1.4,0.0,.6));}
     if(vUp<.965){float rk=smoothstep(.0,.10,.945-vUp+(n-.5)*.09+(n2-.5)*.05);c=mix(c,mix(vec3(.50,.43,.33),vec3(.66,.62,.54),clamp(n*1.3-.1,0.0,1.0))*(.86+.3*w.r),rk*.85);}   /* steep: bare earth and rock */
     if(uWet.x>.001&&h>.1)c=wetC(uWv,c,vWP,vUp,sand?.18:kd>.5&&kd<1.5||kd>2.5&&kd<3.5?.85:kd>1.5&&kd<2.5?1.:kd>5.5?.6:bi>4&&bi<9?.7:.12);   // grass: tufts, and drier patches
    }else{c=mix(c,vec3(.30,.70,.78),clamp(.45-h*.25,0.0,.75));
     /* 1.52: deeper than 1.2 m you swim, so that water is a deeper blue, with a pale lip along the drop-off: wade up to the line.
        The seabed mesh is drawn at half the depth (islandH), so 1.2 m deep is h = -0.6 here */
     float dp=1.0-smoothstep(-.64,-.56,h);c=mix(c,vec3(.10,.42,.66),dp*.66);
     float lp=1.0-smoothstep(0.0,.035,abs(h+.6));c=mix(c,vec3(.80,.96,.99),lp*.5);
     /* sunlight bent by the ripples: a moving net of bright lines on the shallow bottom */
     float ca=1.0-abs(texture2D(uWv,vWP.xz*.12+uT*.015).b-texture2D(uWv,vWP.zx*.17-uT*.019).b)*3.2;ca=max(ca,0.0);ca*=ca*ca*ca;
     c*=1.0+(n-.5)*.14*df+(ca*.34-.06)*df*smoothstep(-1.3,-.12,h);}
    diffuseColor.rgb*=c;`)};
 try{hillFar()}catch(e){console.warn('hillFar',e)}
 const terrain=new THREE.Mesh(tg,groundMat);terrain.receiveShadow=true;scene.add(terrain);
 /* the sea's surface (2.23): one sheet for the pale water near the island (it used to be a sheet of its own) and the deep blue that takes
    over where the map tile ends. On it: ripples in three sizes drifting with the wind, the sky mirrored more the flatter you look
    along the water, and the sun glittering towards you. How deep the water is and how boats move is worked out elsewhere: this is only paint.
    Colours here are already multiplied by how much they cover, so the glitter can add to them */
 {ISL.seaFly={value:0};
  const m=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),SKYU,{uHalf:{value:new THREE.Vector2(SX/2,SY/2)},uFly:ISL.seaFly,uT:PEOPLE_T,uWv:{value:WAVES}}),
   fog:true,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
   vertexShader:'varying vec2 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:`uniform vec2 uHalf;uniform float uFly,uT,uSunI,fogNear,fogFar;uniform vec3 uC[9];uniform vec3 uSunD,uSunC,uTint,fogColor;uniform sampler2D uWv;varying vec2 vW;
void main(){vec2 dd=uHalf-abs(vW);float ae=max(uFly,1.-smoothstep(-200.,2600.,min(dd.x,dd.y)));
 vec3 to=cameraPosition-vec3(vW.x,.07,vW.y);float dist=length(to);vec3 V=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):to/dist;
 vec4 a=texture2D(uWv,vW*.093+uT*vec2(-.021,.013)),b=texture2D(uWv,vW.yx*.031+uT*vec2(.004,-.011)),d=texture2D(uWv,vW*.0053+uT*vec2(-.0011,.0006));
 vec2 s=(a.rg-.5)*.34+(b.rg-.5)*.34+(d.rg-.5)*.10;vec3 N=normalize(vec3(-s.x,1.,-s.y));
 vec3 deep=vec3(.106,.373,.557)*uTint,pale=vec3(.22,.77,.84)*uTint;
 vec3 c=mix(pale*.30,deep,ae);float A=mix(.30,1.,ae);                                  // the two old sheets in one
 float h=(a.b+b.b-1.)*.8+(d.a-.5)*.7,k=clamp(abs(h),0.,.5)*(h>0.?.30:.42);              // lighter crests, darker troughs
 c=mix(c,h>0.?mix(uC[1],pale,.45)*uTint:deep*.8,k);A=1.-(1.-A)*(1.-k);
 float F=.02+.80*pow(1.-clamp(dot(N,V),0.,1.),5.);float ry=clamp(reflect(-V,N).y/.6,0.,1.);
 vec3 sky=mix(mix(uC[1],uC[3],smoothstep(0.,.16,ry)),uC[6],smoothstep(.1,.9,ry));c=mix(c,sky,F);A=1.-(1.-A)*(1.-F);
 float g=max(dot(N,normalize(V+uSunD)),0.);g=pow(g,260.)*1.5+pow(g,40.)*.10;c+=uSunC*g*uSunI;
 float ff=max(smoothstep(fogNear,fogFar,dist),.2*smoothstep(fogNear*.12,fogNear*1.3,dist));c=mix(c,fogColor*A,ff);gl_FragColor=vec4(c,A);}`});
  const edge=new THREE.Mesh(new THREE.PlaneGeometry(80000,80000),m);edge.rotation.x=-Math.PI/2;edge.position.y=.07;edge.renderOrder=-1;   /* first of the see-through things, so foam, splashes and wakes lie on top of it */
  scene.add(edge);ISL.seaEdge=edge}

 // roads and piers as ribbons that follow the ground
 const ROADW={primary:[8,'#8f8a94'],secondary:[7.5,'#8f8a94'],tertiary:[6.5,'#9a95a0'],unclassified:[5,'#a7a1a8'],residential:[5,'#a7a1a8'],living_street:[4,'#a7a1a8'],service:[3.5,'#b3adb2'],pedestrian:[4,'#d9cfc0'],track:[3,'#c9b38a'],footway:[1.8,'#e6d3ac'],path:[1.6,'#e0cb9e'],steps:[1.8,'#d4c29e'],cycleway:[2,'#bfe0b8']};
 // road surfaces: one pixel texture, a column per kind of road (4 px to the metre across, repeating along the road)
 const RS={primary:0,secondary:1,tertiary:2,unclassified:3,residential:3,living_street:3,service:4,dmall:5,pedestrian:6,steps:6,footway:7,path:7,track:8,cycleway:9,pier:10};
 const RLIFT=[.17,.16,.15,.13,.125,.13,.12,.115,.115,.115,0,.115,.125,.115];
 const NC=14,CW=32,RTH=64,REP=16;   // texture height = 16 m of road
 const roadTex=texCanvas(NC*CW,RTH,(x)=>{
  let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const px=(c,X,Y,col)=>{x.fillStyle=col;x.fillRect(c*CW+X,Y,1,1)};
  const fill=(c,col,spk)=>{x.fillStyle=col;x.fillRect(c*CW,0,CW,RTH);for(let i=0;i<CW*RTH*.18;i++)px(c,Math.floor(rn()*CW),Math.floor(rn()*RTH),spk[Math.floor(rn()*spk.length)])};
  const vline=(c,X,col,dash)=>{for(let y=0;y<RTH;y++)if(!dash||Math.floor(y/16)%2===0)px(c,X,y,col)};
  const joints=(c,col,every)=>{for(let y=0;y<RTH;y+=every)for(let X=0;X<CW;X++)if(rn()>.08)px(c,X,y,col)};
  const wheels=(c,col)=>{for(const X0 of [5,22])for(let y=0;y<RTH;y++)for(let X=X0;X<X0+5;X++)if(rn()<.35)px(c,X,y,col)};
  // 0 primary: concrete, wheel tracks, joints every 4 m, white edge lines, dashed yellow centre line
  fill(0,'#b4afa9',['#a7a29c','#c1bcb5','#9d9892']);joints(0,'#8f8a85',16);wheels(0,'#a19c96');vline(0,1,'#f2efe6');vline(0,30,'#f2efe6');vline(0,15,'#f0c23a',1);vline(0,16,'#f0c23a',1);
  // 1 secondary: the same with a dashed white centre
  fill(1,'#b0aba5',['#a39e98','#bdb8b1','#99948e']);joints(1,'#8d8883',16);wheels(1,'#9d9892');vline(1,1,'#f2efe6');vline(1,30,'#f2efe6');vline(1,15,'#f2efe6',1);vline(1,16,'#f2efe6',1);
  // 2 tertiary: concrete, dashed white centre, no edge lines
  fill(2,'#aca7a1',['#9f9a94','#bab5ae','#96918b']);joints(2,'#8a8580',16);wheels(2,'#9b9690');vline(2,15,'#ece8de',1);vline(2,16,'#ece8de',1);
  // 3 residential: older concrete, patched, cracked, no lines
  fill(3,'#a39e98',['#96918b','#b0aba4','#8c8782']);joints(3,'#7f7a75',21);
  for(let i=0;i<5;i++){const X=Math.floor(rn()*24),Y=Math.floor(rn()*56);x.fillStyle=rn()<.5?'#8f8a85':'#b5b0a8';x.fillRect(3*CW+X,Y,4+Math.floor(rn()*6),3+Math.floor(rn()*6))}
  for(let i=0;i<3;i++){let X=Math.floor(rn()*CW),Y=Math.floor(rn()*RTH);for(let k=0;k<12;k++){px(3,(X+CW)%CW,(Y+RTH)%RTH,'#77726d');X+=Math.round(rn()*2-1);Y++}}
  // 4 service: narrow concrete with oil stains
  fill(4,'#aaa59f',['#9d9892','#b6b1aa']);joints(4,'#86817c',16);for(let i=0;i<4;i++){x.fillStyle='#8e8984';x.fillRect(4*CW+10+Math.floor(rn()*10),Math.floor(rn()*58),3,4)}
  // 5 D'Mall pavers: grey bricks in running bond
  fill(5,'#8f877f',[]);for(let Y=0;Y<RTH;Y+=3)for(let X=-((Y/3)%2)*2;X<CW;X+=4){x.fillStyle=['#b9b2a9','#aca49b','#c2bbb1'][Math.floor(rn()*3)];x.fillRect(5*CW+Math.max(0,X),Y,Math.min(3,3+X,CW-X),2)}
  // 6 pedestrian: beige square pavers
  fill(6,'#b9a98f',[]);for(let Y=0;Y<RTH;Y+=4)for(let X=0;X<CW;X+=4){x.fillStyle=['#dccbaa','#d2c09d','#e3d4b6'][Math.floor(rn()*3)];x.fillRect(6*CW+X,Y,3,3)}
  // 7 footway: packed sand with footprints
  fill(7,'#e2cfa6',['#d6c193','#ecdcb9','#cdb688']);
  // 8 track: dirt with two ruts and grass down the middle
  fill(8,'#c3a77c',['#b49a70','#cfb48a','#a88e66']);for(const X0 of [6,22])for(let y=0;y<RTH;y++)for(let X=X0;X<X0+4;X++)if(rn()<.6)px(8,X,y,'#a58b63');for(let y=0;y<RTH;y++)for(let X=14;X<18;X++)if(rn()<.5)px(8,X,y,'#7f9a52');
  // 9 cycleway: green surface, white edges
  fill(9,'#8fbf83',['#84b478','#9cc98f']);vline(9,1,'#eef2ea');vline(9,30,'#eef2ea');
  // 10 pier: wooden planks across the walkway
  for(let Y=0;Y<RTH;Y+=3){x.fillStyle=['#a8794c','#9a6d44','#b2845a'][Math.floor(rn()*3)];x.fillRect(10*CW,Y,CW,2);x.fillStyle='#5e432b';x.fillRect(10*CW,Y+2,CW,1)}
  for(const X of [2,29])for(let Y=0;Y<RTH;Y+=6)px(10,X,Y,'#3b2a1c');
  // 11 concrete footpath: poured in short lengths, darker damp edges
  fill(11,'#b3ada3',['#a59f95','#bfb9af','#9c968c']);joints(11,'#8b867d',5);for(const X of [0,1,30,31])for(let y=0;y<RTH;y++)if(rn()<.6)px(11,X,y,'#8f8b7c');
  // 12 dirt lane: coral gravel with two worn wheel tracks
  fill(12,'#c6b592',['#b5a37f','#d6c8a8','#a8966f']);for(const X0 of [5,21])for(let y=0;y<RTH;y++)for(let X=X0;X<X0+6;X++)if(rn()<.55)px(12,X,y,'#ddd0b2');for(let i=0;i<9;i++){x.fillStyle='#ab9870';x.fillRect(12*CW+4+Math.floor(rn()*22),Math.floor(rn()*60),3,3)}
  // 13 dirt path: trodden earth, grass creeping in at the edges
  fill(13,'#b39a72',['#a38a63','#c3ab84','#947c57']);for(const X of [0,1,2,3,28,29,30,31])for(let y=0;y<RTH;y++)if(rn()<.42)px(13,X,y,rn()<.5?'#7f9a52':'#8a8a55');
 });
 roadTex.wrapS=THREE.ClampToEdgeWrapping;roadTex.wrapT=THREE.RepeatWrapping;roadTex.minFilter=THREE.NearestMipmapLinearFilter;roadTex.anisotropy=4;
 const RP=[],RU=[];
 /* on a hill a piece of road is cut along the triangles of the ground, so it lies on the slope exactly and nothing pokes through */
 const HCX=ISL.hm.CX,HCZ=ISL.hm.CZ,clip=(P,a,b,c)=>{const o=[];for(let i=0;i<P.length;i++){const A=P[i],Bq=P[(i+1)%P.length],da=a*A[0]+b*A[1]+c,db=a*Bq[0]+b*Bq[1]+c;if(da>=0)o.push(A);if(da>=0!==db>=0){const t=da/(da-db);o.push(A.map((v,k)=>v+(Bq[k]-v)*t))}}return o};
 const drape=(q,lift)=>{const P=[q[0],q[1],q[3],q[2]].map(v=>[(v[0]+SX/2)/HCX,(v[2]+SY/2)/HCZ,v[3],v[4]]);let i0=1e9,i1=-1e9,j0=1e9,j1=-1e9;for(const v of P){i0=Math.min(i0,v[0]);i1=Math.max(i1,v[0]);j0=Math.min(j0,v[1]);j1=Math.max(j1,v[1])}
  for(let i=Math.floor(i0);i<=Math.floor(i1);i++)for(let j=Math.floor(j0);j<=Math.floor(j1);j++){let C=clip(clip(clip(clip(P,1,0,-i),-1,0,i+1),0,1,-j),0,-1,j+1);if(C.length<3)continue;
   for(const s of [1,-1]){const T=clip(C,-s,-s,s*(i+j+1));if(T.length<3)continue;for(let k=1;k<T.length-1;k++)for(const v of [T[0],T[k],T[k+1]]){const x=v[0]*HCX-SX/2,z=v[1]*HCZ-SY/2;RP.push(x,Math.max(islandH(x,z),.2)+lift,z);RU.push(v[2],v[3])}}}};
 function ribbon(p,w,style,flat){
  const n=p.length/2,u0=(style*CW+.5)/(NC*CW),u1=(style*CW+CW-.5)/(NC*CW),lift=RLIFT[style]+(RP.length/18%3)*.0015;let d=0;
  const nr=j=>{const ex=p[2*j+2]-p[2*j],ey=p[2*j+3]-p[2*j+1],l=Math.hypot(ex,ey)||1;return[-ey/l,ex/l]},mit=j=>{const A=nr(Math.max(0,j-1)),Bn=nr(Math.min(n-2,j));let mx=A[0]+Bn[0],my=A[1]+Bn[1];const l=Math.hypot(mx,my);if(l<1e-6){mx=Bn[0];my=Bn[1]}else{mx/=l;my/=l}const k=w/2/Math.max(.35,mx*A[0]+my*A[1],mx*Bn[0]+my*Bn[1]);return[mx*k,my*k]};
  for(let i=0;i<n-1;i++){const x1=p[2*i],y1=p[2*i+1],x2=p[2*i+2],y2=p[2*i+3];let dx=x2-x1,dy=y2-y1;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;
   const [oxa,oya]=mit(i),[oxb,oyb]=mit(i+1),steps=Math.max(1,Math.ceil(L/6));
   for(let s=0;s<steps;s++){const a=s/steps,b=(s+1)/steps,ax=x1+(x2-x1)*a,ay=y1+(y2-y1)*a,bx=x1+(x2-x1)*b,by=y1+(y2-y1)*b;
    const ha=flat!=null?Math.max(flat,H(ax,ay)+.12):Math.max(H(ax,ay),0.2)+lift,hb=flat!=null?Math.max(flat,H(bx,by)+.12):Math.max(H(bx,by),0.2)+lift,va=d/REP,vb=(d+L/steps)/REP;d+=L/steps;
    const ox=oxa+(oxb-oxa)*a,oy=oya+(oyb-oya)*a,ox2=oxa+(oxb-oxa)*b,oy2=oya+(oyb-oya)*b,v=[[ax+ox,ha,-(ay+oy),u0,va],[ax-ox,ha,-(ay-oy),u1,va],[bx+ox2,hb,-(by+oy2),u0,vb],[bx-ox2,hb,-(by-oy2),u1,vb]];
    if(flat==null&&v.some(q=>ISL.hill(q[0],q[2])>0)){drape(v,lift);continue}
    for(const k of [0,1,2,2,1,3]){RP.push(v[k][0],v[k][1],v[k][2]);RU.push(v[k][3],v[k][4])}}}
 }
 /* 2.30: what a road is made of: what OpenStreetMap says (r.s), or else what is usual there: concrete among houses, sand by the beach, dirt in the woods */
 const HC=new Map();for(const b of D.buildings)if(b.p.length>5){const k=Math.floor(b.p[0]/24)*100000+Math.floor(b.p[1]/24);HC.set(k,(HC.get(k)||0)+1)}
 const homes=(x,y)=>{let n=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)n+=HC.get((Math.floor(x/24)+a)*100000+Math.floor(y/24)+b)||0;return n};
 const surf=r=>{const c=r.c,s=r.s||'',base=RS[c]??RS.footway,foot=c==='footway'||c==='path'||c==='steps'||c==='pedestrian'||c==='track';if(base<3||c==='cycleway')return base;
  if(/paving|pebble/.test(s))return foot?RS.pedestrian:base;if(s==='sand')return foot?RS.footway:12;if(/unpaved|ground|dirt|gravel|compacted|grass/.test(s))return c==='track'?RS.track:foot?13:12;if(/concrete|paved|asphalt/.test(s))return c==='pedestrian'?RS.pedestrian:foot?11:base;
  if(c==='footway'||c==='path'||c==='steps'){const p=r.p,m=(p.length>>2)*2,x=p[m],y=p[m+1];if(ISL.wbSand&&ISL.wbSand(x,-y))return RS.footway;return homes(x,y)>=4||c==='steps'?11:13}return base};
 for(const r of D.roads){const dm=r.c==='pedestrian'&&Math.hypot(r.p[0]+470,r.p[1]+1200)<380,w=dm?7.5:(ROADW[r.c]||[3])[0],st=dm?RS.dmall:surf(r);ribbon(r.p,w,st);roadSegs(r.p,w/2,RLIFT[st])}
 for(const p of D.piers)ribbon(p.p,4,RS.pier,.7);
 {const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(RP,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(RU,2));RP.length=RU.length=0;geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,toon({map:roadTex,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}));m.receiveShadow=true;m.userData.road=1;scene.add(m)}

 // buildings, merged into one mesh with black outlines, plus a grid for collisions.
 // Walls carry a window texture (a floor every 3 m); small houses and shops get pitched tin roofs,
 // the shops and restaurants around D'Mall steep thatched ones, flat roofs water tanks and AC units.
 const BC={hotel:'#f3a24a',shop:'#ec6a95',food:'#f5d04a',house:'#f2ece0',civic:'#9a8ee0',commercial:'#bccbdc',other:'#e2d9c8'};
 const TIN=['#b5473a','#3f6fae','#4f8f5a','#8b9299','#a7613a','#c9c2b4'],THATCH='#a07d45';
 const PAINT=['#f2ece0','#f2ece0','#c3dfc6','#b4d6e2','#f3cfa9','#eebfb6','#f1dfa0','#d3c8e2','#8fc9c1','#ddb56c','#b9b4aa','#c4bfb4','#d09a78','#e7e2d4','#a9c69a','#e6d3ac'],LTO=[];
 /* 2.33: painted shop signs, every name made up: places to eat, places to stay, offices, shops. Two columns of 512 x 64 */
 const SIGNS={L:[["Tatay Dodong's Grill",'ihaw-ihaw · cold drinks'],['The Salty Carabao','kitchen & bar'],['Kusina ni Lola Biday','lutong bahay'],['Two Coconuts','cafe'],['Mang Isko Lechon','manok · liempo'],['Sleepy Gecko Bar','happy hour all day'],['Halo-Halo Corner','ice cold'],['Isla Panaderia','hot pandesal'],['Barefoot Noodles','mami · lomi · pancit'],['Lucky Crab','seafood by the kilo'],
   ['Casa Bulan','rooms'],['Tarsier Inn','aircon · hot shower'],['Palm Shadow Lodge',''],['Little Bangka Hostel','beds & hammocks'],['Villa Santol','rooms for rent'],['Sea Grape House','vacancy'],['Kubo Kubo Resort',''],['Monsoon Rooms','day & night'],
   ['Big Wave Money Changer','best rate'],['Island Paperworks','print · photocopy'],['Dizon & Dalisay','notary'],['JM Travel Desk','ferry · van · air'],['Reef Realty','lots & houses'],['Coral Clinic','walk in'],
   ["Aling Puring's Store",'load · ice · eggs'],['Three Sisters Sari-Sari','cold softdrinks'],['Jun-Jun Vulcanizing','24 hrs'],['Bubbles Laundry','per kilo · same day'],['Mermaid Souvenirs','shirts · magnets'],['Snap Barber','gupit 80'],['Dive Buddy Rentals','masks & fins'],['Nena Tailoring','repair · alterations'],['Pedal Pirate','bike rental'],['Hilot ni Manang Fe','massage'],['Kap Toto Hardware','semento · yero'],['Bigasan ni Ambo','rice · feeds'],['Sunny Mango Fruits','per kilo'],['Cellphone Doctor','repair'],['Tito Boy Scooters','rent · parts'],['Shell & String','bracelets']],
  at:[0,10,18,24,40],rows:20,
  tex(){const q=LITE?.5:1,X=512*q,Y=64*q,C=[['#f2c230','#2a2730','#c8322b'],['#2a2730','#ffd34d','#e0662e'],['#2f7fd1','#ffffff','#f6d34a'],['#1f8a80','#fff6c8','#f2a63a'],['#f4efe4','#b8322a','#2f7fd1'],['#f4efe4','#1f5f86','#e0662e'],['#c8322b','#ffffff','#f2c230'],['#3a7d44','#fdf6d8','#f2c230'],['#7b5236','#ffe9b0','#2a1a10'],['#e9e4d6','#2a2730','#3a9a62']],F=['900 $ system-ui,sans-serif','italic 800 $ Georgia,serif','800 $ Georgia,serif','900 $ Trebuchet MS,sans-serif','italic 900 $ Trebuchet MS,sans-serif'];
   const st=texCanvas(X*2,Y*this.rows,x=>{let sd=9;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;this.L.forEach(([a,b],i)=>{const u=(i&1)*X,v=(i>>1)*Y,c=C[(i*7+3)%C.length],hf=b?.5:.62;x.save();x.beginPath();x.rect(u,v,X,Y);x.clip();x.fillStyle=c[0];x.fillRect(u,v,X,Y);
     if(i%3===0){x.fillStyle=c[2];x.fillRect(u,v+Y*.86,X,Y*.14)}else if(i%3===1){x.strokeStyle=c[2];x.lineWidth=4*q;x.strokeRect(u+5*q,v+5*q,X-10*q,Y-10*q)}else{x.fillStyle=c[2];x.fillRect(u,v,X*.045,Y);x.fillRect(u+X*.955,v,X*.045,Y)}
     x.textAlign='center';x.textBaseline='middle';x.fillStyle=c[1];let fs=Y*hf;const f=F[i%F.length];x.font=f.replace('$',fs+'px');const w=x.measureText(a).width;if(w>X*.86){fs*=X*.86/w;x.font=f.replace('$',fs+'px')}x.fillText(a,u+X/2,v+Y*(b?.36:.48));
     if(b){x.font='700 '+Y*.24+'px system-ui,sans-serif';x.globalAlpha=.9;x.fillText(b,u+X/2,v+Y*.72);x.globalAlpha=1}
     for(let k=0;k<14;k++){x.fillStyle=k%3?'rgba(70,50,30,.10)':'rgba(255,255,255,.10)';x.fillRect(u+rn()*X,v,(1+rn()*3)*q,Y*(.3+rn()*.7))}x.restore()})});
   st.wrapS=st.wrapT=THREE.ClampToEdgeWrapping;st.magFilter=THREE.LinearFilter;st.minFilter=THREE.LinearMipmapLinearFilter;st.generateMipmaps=true;st.anisotropy=LOWQ?2:4;st.needsUpdate=true;return st}};
 let WB=new WallBuf(1<<21);const LP={push(){}};   /* 2.29: no black edge lines on the buildings */ ISL.bl=[];ISL.grid=new Map();
 const tanks=[[],[],[]],acs=[],huts=[],APR=[];
 var BLDX={sg:[],aw:0,bal:0,awMax:LOWQ?1600:3200,balMax:LOWQ?6000:16000,rf:0,rfMax:LOWQ?1800:5000};ISL.bldx=BLDX;
 let bseed=3;const br=()=>{bseed=(bseed*16807)%2147483647;return bseed/2147483647};
 // roads that carry vehicles, in data coords (x,y); a 24 m grid of segments with their half widths
 {const VC={primary:1,secondary:1,tertiary:1,unclassified:1,residential:1,living_street:1,service:1,track:1,trunk:1,primary_link:1,secondary_link:1,tertiary_link:1};
  const RG=new Map(),C=24,put=(k,v)=>{(RG.get(k)||RG.set(k,[]).get(k)).push(v)};
  for(const r of D.roads){if(!VC[r.c])continue;const hw=(ROADW[r.c]||[5])[0]/2,q=r.p;for(let i=0;i+3<q.length;i+=2){const a=q[i],b=q[i+1],c=q[i+2],d=q[i+3],sg=[a,b,c,d,hw];
   for(let gx=Math.floor((Math.min(a,c)-hw-2)/C);gx<=Math.floor((Math.max(a,c)+hw+2)/C);gx++)for(let gy=Math.floor((Math.min(b,d)-hw-2)/C);gy<=Math.floor((Math.max(b,d)+hw+2)/C);gy++)put(gx*100000+gy,sg)}}
  // signed clearance from (x,y) to the nearest carriageway edge (negative: on the road)
  ISL.roadClr=(x,y)=>{const L=RG.get(Math.floor(x/C)*100000+Math.floor(y/C));if(!L)return 99;let m=99;for(let i=0;i<L.length;i++){const s=L[i],a=s[0],b=s[1],ex=s[2]-a,ey=s[3]-b,l2=ex*ex+ey*ey||1,t=Math.max(0,Math.min(1,((x-a)*ex+(y-b)*ey)/l2)),u=x-a-ex*t,v=y-b-ey*t,q=Math.sqrt(u*u+v*v)-s[4];if(q<m)m=q}return m};
  const LM0=findLandmarkBuildings(D);let shr=0,drop=0;
  const hits=q=>{const n=q.length/2;let cx=0,cy=0;for(let i=0;i<n;i++){cx+=q[2*i];cy+=q[2*i+1]}cx/=n;cy/=n;
   // sample the outline every ~1 m plus the centroid; any sample within 0.5 m of a carriageway is a hit
   if(ISL.roadClr(cx,cy)<.5)return true;
   for(let i=0;i<n;i++){const j=(i+1)%n,ax=q[2*i],ay=q[2*i+1],bx=q[2*j],by=q[2*j+1],k=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)));for(let s=0;s<k;s++){const t=s/k;if(ISL.roadClr(ax+(bx-ax)*t,ay+(by-ay)*t)<.5)return true}}
   // a road running through the middle
   const ins=(x,y)=>{let c=false;for(let i=0,j=n-1;i<n;j=i++){const xi=q[2*i],yi=q[2*i+1],xj=q[2*j],yj=q[2*j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
   let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,q[2*i]);x1=Math.max(x1,q[2*i]);y0=Math.min(y0,q[2*i+1]);y1=Math.max(y1,q[2*i+1])}
   for(let x=x0+1;x<x1;x+=2)for(let y=y0+1;y<y1;y+=2)if(ins(x,y)&&ISL.roadClr(x,y)<0)return true;return false};
  for(const [bi,b] of D.buildings.entries()){if(bi===LM0.church||bi===LM0.mall)continue;const q=b.p,n=q.length/2;if(n<3||!hits(q))continue;
   let cx=0,cy=0;for(let i=0;i<n;i++){cx+=q[2*i];cy+=q[2*i+1]}cx/=n;cy/=n;let ok=null;
   if(ISL.roadClr(cx,cy)>2)for(const f of [.85,.72,.6]){const r=q.map((v,i)=>i%2?cy+(v-cy)*f:cx+(v-cx)*f);if(!hits(r)){ok=r;break}}
   if(ok){b.p0=q;b.p=ok;shr++}else{b.p0=q;b.p=[];drop++}}
  ISL.offRoad={shrunk:shr,dropped:drop}}
 try{ISL.mapfix=MAPFIX(D,H,ROADW,findLandmarkBuildings(D));const m=Object.assign({},ISL.mapfix);delete m.list;console.log('mapfix',JSON.stringify(m))}catch(e){console.warn('mapfix',e)}
 try{ISL.dmWide=dmWiden(D)}catch(e){console.warn('dmWiden',e)}   /* dmall2: wider D'Mall lanes */
 const LMB=findLandmarkBuildings(D);ISL.lmb=LMB;
 ISL.resorts=D.pois.filter(q=>q.k==='hotel'&&/henann|regency/i.test(q.n)&&q.y>-3600).map(q=>[q.x,q.y]);
 for(const [bi,b] of D.buildings.entries()){
  const p=b.p,n=p.length/2;if(n<3)continue;
  {let h=Math.imul(bi^0x9e3779b9,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;bseed=(h>>>1)%2147483646+1}
  if(bi===LMB.church||bi===LMB.mall){const poly=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){const x=p[2*i],z=-p[2*i+1];poly.push(x,z);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
   const id=ISL.bl.push({p:poly,x0,x1,z0,z1})-1;for(let cx=Math.floor(x0/32);cx<=Math.floor(x1/32);cx++)for(let cz=Math.floor(z0/32);cz<=Math.floor(z1/32);cz++){const key=cx*100000+cz;(ISL.grid.get(key)||ISL.grid.set(key,[]).get(key)).push(id)}continue}
  let base=-Infinity,lo=Infinity;
  {const sm=(x,y)=>{const h=H(x,y);if(h>base)base=h;if(h<lo)lo=h};let bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9;
   for(let i=0;i<n;i++){const j=(i+1)%n,x=p[2*i],y=p[2*i+1];sm(x,y);sm((x+p[2*j])/2,(y+p[2*j+1])/2);bx0=Math.min(bx0,x);bx1=Math.max(bx1,x);by0=Math.min(by0,y);by1=Math.max(by1,y)}
   const ins=(x,y)=>{let c=false;for(let i=0,j=n-1;i<n;j=i++){const xi=p[2*i],yi=p[2*i+1],xj=p[2*j],yj=p[2*j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
   const stp=Math.max(2.5,Math.max(bx1-bx0,by1-by0)/7);for(let x=bx0+stp/2;x<bx1;x+=stp)for(let y=by0+stp/2;y<by1;y+=stp)if(ins(x,y))sm(x,y)}
  base=Math.max(base+.06,0.3);lo=Math.min(lo,base);
  let c0x=0,c0y=0;for(let i=0;i<n;i++){c0x+=p[2*i]/n;c0y+=p[2*i+1]/n}
  const resort=(b.k==='hotel'||b.k==='other')&&ISL.resorts.some(h=>Math.hypot(h[0]-c0x,h[1]-c0y)<120);
  const inDmall=Math.hypot(c0x+470,c0y+1200)<380&&(b.k==='shop'||b.k==='food');
  /* 2.33: no two houses alike: a colour of its own, more or less faded and stained (hr: its own dice, so nothing else on the island moves) */
  let hq=(Math.imul(bi+77,0x9e3779b1)>>>0)%2147483646+1;const hr=()=>(hq=(hq*48271)%2147483647)/2147483647;for(let i=0;i<4;i++)hr();
  const home=(b.k==='house'||b.k==='other')&&!resort,wr=.02+.40*(home?.15+.85*hr():resort||inDmall?hr()*.2:hr()*.6);
  const top=base+b.h,col=home&&hr()<.86?new THREE.Color(PAINT[Math.floor(hr()*PAINT.length)]):new THREE.Color(resort?'#efe3c8':inDmall?(br()<.5?'#d23b32':'#f4efe4'):(BC[b.k]||BC.other)),wall0=col.clone().multiplyScalar(0.92);
  // facade style, from Street View: 0 plain windows, 1 louvred windows over roll-up shutters, 2 balconies over glass shopfronts,
  // 3 plank house with teal trim, 4 grey hollow block, 5 resort wood shutters over an arcade, 6 glass offices, 7 house with window grilles
  const hs=br(),st=inDmall?2:resort?(hs<.6?5:2):b.k==='hotel'?(hs<.5?2:1):(b.k==='shop'||b.k==='food')?(hs<.5?1:2):b.k==='house'?(b.h<=6.5&&hs<.45?3:hs<.75?7:0):b.k==='commercial'?(hs<.5?6:1):b.k==='civic'?(hs<.5?6:0):(hs<.3?4:hs<.6?7:0);
  /* what the wall shader draws: st 0-7 for a wall in that style; S overrides it: 8 tin roof, 9 thatch, 10 flat concrete roof, 11 plain, 12 balcony railing, 13 clay tiles */
  let S=-1;const push=(x,y,z,c,u,v)=>WB.add(x,y,z,c.r,c.g,c.b,u,v,(S<0?st:S)+wr);
  let per=0;
  for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[2*i],az=-p[2*i+1],bx=p[2*j],bz=-p[2*j+1],L=Math.hypot(bx-ax,bz-az),u0=per/3.4,u1=(per+L)/3.4;per+=L;
   const v0=-1/3,v1=b.h/3;const wall=inDmall?new THREE.Color(i%3===0?'#f4efe4':'#d23b32'):wall0;
   const yb=lo-.8,vb=(yb-base)/3;push(ax,yb,az,wall,u0,vb);push(bx,yb,bz,wall,u1,vb);push(ax,top,az,wall,u0,v1);push(ax,top,az,wall,u0,v1);push(bx,yb,bz,wall,u1,vb);push(bx,top,bz,wall,u1,v1);
   LP.push(ax,top,az,bx,top,bz);
   // vertical outline only at real corners, not at every small bend of a curved wall
   const h=(i+n-1)%n,e1x=ax-p[2*h],e1z=az+p[2*h+1],e2x=bx-ax,e2z=bz-az,cr=Math.abs(e1x*e2z-e1z*e2x)/((Math.hypot(e1x,e1z)*Math.hypot(e2x,e2z))||1);
   if(cr>0.42||e1x*e2x+e1z*e2z<0)LP.push(ax,base,az,ax,top,az)}
  S=11;
  // --- detail: awnings + sign boards over shopfronts, balconies on upper floors, parapets on flat roofs
  {const q=(a,b,c,d,cl)=>{push(a[0],a[1],a[2],cl,.02,.02);push(b[0],b[1],b[2],cl,.02,.02);push(c[0],c[1],c[2],cl,.02,.02);push(c[0],c[1],c[2],cl,.02,.02);push(b[0],b[1],b[2],cl,.02,.02);push(d[0],d[1],d[2],cl,.02,.02)};
   /* a balcony railing 1 m high: the bars are cut out by the wall shader */
   const qr=(a,b,w,cl)=>{S=12;const g=(v,h,u)=>push(v[0],v[1]+h,v[2],cl,u,h);g(a,0,0);g(b,0,w);g(a,1,0);g(a,1,0);g(b,0,w);g(b,1,w);S=11};
   const inG=(x,z)=>{let c=false;for(let i=0,j=n-1;i<n;j=i++){const xi=p[2*i],zi=-p[2*i+1],xj=p[2*j],zj=-p[2*j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
   const shopK=b.k==='shop'||b.k==='food'||(b.k==='hotel'&&b.h<=9)||b.k==='commercial',fl=Math.floor(b.h/3+.01),balK=(b.k==='hotel'||b.k==='house'||b.k==='other'||resort)&&fl>=2&&!inDmall;
   const AW=['#d23b32','#2f7fd1','#3aa655','#f2c230','#e0662e','#8a4fb0'],aw=new THREE.Color(AW[Math.floor(br()*AW.length)]),aw2=new THREE.Color('#f4efe4'),rail=new THREE.Color(br()<.5?'#f4efe4':'#4a4048'),slab=wall0.clone().multiplyScalar(.8);
   let nAw=0,nBal=0,nSign=0;const order=[...Array(n).keys()].map(i=>{const j=(i+1)%n;return[i,Math.hypot(p[2*j]-p[2*i],p[2*j+1]-p[2*i+1])]}).sort((a,c)=>c[1]-a[1]);
   for(const [i,L] of order){if(L<3)break;const j=(i+1)%n,ax=p[2*i],az=-p[2*i+1],bx=p[2*j],bz=-p[2*j+1],ex=(bx-ax)/L,ez=(bz-az)/L;
    let nx=ez,nz=-ex;const mx=(ax+bx)/2,mz=(az+bz)/2;if(inG(mx+nx*.4,mz+nz*.4)){nx=-nx;nz=-nz}if(inG(mx+nx*.4,mz+nz*.4))continue;   // both sides inside: skip
    if(shopK&&nAw<3&&!inDmall&&BLDX.aw<BLDX.awMax&&ISL.roadClr(mx+nx*1.3,-(mz+nz*1.3))>.3){nAw++;BLDX.aw++;
     // striped awning sloping out from 2.75 m to 2.35 m, 1.1 m deep, with a valance
     const s0=.1*L,s1=.9*L,nb=Math.max(1,Math.min(8,Math.round((s1-s0)/1.6))),y1=base+2.75,y0=base+2.35,o=.06,D=1.1;
     for(let k=0;k<nb;k++){const t0=s0+(s1-s0)*k/nb,t1=s0+(s1-s0)*(k+1)/nb,c=k%2?aw2:aw,P=(t,d,y)=>[ax+ex*t+nx*d,y,az+ez*t+nz*d];
      q(P(t0,o,y1),P(t1,o,y1),P(t0,D,y0),P(t1,D,y0),c);q(P(t0,D,y0),P(t1,D,y0),P(t0,D,y0-.22),P(t1,D,y0-.22),c)}
     LP.push(ax+ex*s0+nx*1.1,y0,az+ez*s0+nz*1.1,ax+ex*s1+nx*1.1,y0,az+ez*s1+nz*1.1);
     // sign board above it (word from the kind of place), in the sign mesh
     if(nSign<1&&b.h>=3.4){nSign++;const W=Math.min(L*.7,4.4),c0=(s0+s1)/2-W/2,c1=c0+W,ys=base+2.85,yt=base+3.4,d=.08,rx=nz,rz=-nx;
      const K=b.k==='food'?0:b.k==='hotel'?1:b.k==='commercial'?2:3,w=SIGNS.at[K]+Math.floor(hr()*(SIGNS.at[K+1]-SIGNS.at[K])),v0=1-((w>>1)+1)/SIGNS.rows,v1=1-(w>>1)/SIGNS.rows;br();
      // u runs left to right as seen from outside
      const A=[ax+ex*c0+nx*d,ax+ex*c1+nx*d],Z=[az+ez*c0+nz*d,az+ez*c1+nz*d],flip=(ex*rx+ez*rz)<0,ua=((w&1)+(flip?1:0))/2,ub=((w&1)+(flip?0:1))/2;
      BLDX.sg.push(A[0],ys,Z[0],ua,v0, A[1],ys,Z[1],ub,v0, A[0],yt,Z[0],ua,v1, A[0],yt,Z[0],ua,v1, A[1],ys,Z[1],ub,v0, A[1],yt,Z[1],ub,v1)}}
    if(balK&&nBal<2&&L>=3.5&&BLDX.bal<BLDX.balMax){nBal++;
     const W=Math.min(L*.6,4.2),c0=L/2-W/2,c1=L/2+W/2,D=.95,P=(t,d,y)=>[ax+ex*t+nx*d,y,az+ez*t+nz*d];
     for(let k=1;k<Math.min(fl,5);k++){BLDX.bal++;const y=base+3*k;
      q(P(c0,0,y),P(c1,0,y),P(c0,D,y),P(c1,D,y),slab);q(P(c0,D,y),P(c1,D,y),P(c0,D,y-.16),P(c1,D,y-.16),slab);
      qr(P(c0,D,y),P(c1,D,y),W,rail);qr(P(c0,0,y),P(c0,D,y),D,rail);qr(P(c1,0,y),P(c1,D,y),D,rail);
      q(P(c0,D+.05,y+1),P(c1,D+.05,y+1),P(c0,D-.05,y+1),P(c1,D-.05,y+1),rail);
      const a=P(c0,D,y+1),bb=P(c1,D,y+1);LP.push(a[0],a[1],a[2],bb[0],bb[1],bb[2])}}}
  }
  const pts=[];for(let i=0;i<n;i++)pts.push(new THREE.Vector2(p[2*i],p[2*i+1]));
  let area=0,cx=0,cy=0;for(let i=0,j=n-1;i<n;j=i++){const f=p[2*j]*p[2*i+1]-p[2*i]*p[2*j+1];area+=f;cx+=(p[2*j]+p[2*i])*f;cy+=(p[2*j+1]+p[2*i+1])*f}
  area/=2;if(Math.abs(area)>1e-3){cx/=6*area;cy/=6*area}else{cx=p[0];cy=p[1]}area=Math.abs(area);
  const dmall=Math.hypot(cx+470,cy+1200)<380&&(b.k==='shop'||b.k==='food');
  const pitched=resort?(area<1600&&n<=8):(dmall||['house','other','food','shop'].includes(b.k))&&area<320&&b.h<=10.5&&n<=10&&area>12&&!(home&&b.h>=5.5&&area>45&&(hr()<.36));
  const unf=home&&!pitched&&area>40&&b.h<=13&&hr()<.72;   /* the top floor was never finished: bare columns, steel rods, a wall half built */
  let tris=[];try{tris=THREE.ShapeUtils.triangulateShape(pts,[])}catch(e){}
  const RFC=['#a9a39a','#9d968c','#b9b0a2','#8e9690','#b08a74','#7d93a3','#a7a08f'],flatR=!pitched&&area>40&&!inDmall,topCol=inDmall?new THREE.Color('#6e5433'):flatR?new THREE.Color(RFC[Math.floor(br()*RFC.length)]).multiplyScalar(.92+br()*.12):col;
  S=pitched?11:10;for(const t of tris)for(const k of t)push(pts[k].x,pitched?top-.2:top,-pts[k].y,topCol,.02,.02);
  let roofR=null;if(pitched){
   // hip roof to the middle, with a small overhang
   const rc=new THREE.Color(dmall?THATCH:resort?'#b85a3a':TIN[Math.floor(br()*TIN.length)]),rd=rc.clone().multiplyScalar(.82);
   let rad=0;for(let i=0;i<n;i++)rad+=Math.hypot(p[2*i]-cx,p[2*i+1]-cy)/n;
   const ov=1+(dmall?.9:.55)/Math.max(rad,1),rise=resort?Math.min(5,Math.max(2,.16*Math.sqrt(area))):dmall?Math.min(6,Math.max(2,.62*Math.sqrt(area))):Math.min(3.6,Math.max(1.1,.26*Math.sqrt(area)));
   roofR=[rise,rad+.6];const ex=i=>cx+(p[2*i]-cx)*ov,ey=i=>cy+(p[2*i+1]-cy)*ov,ay=top+rise;
   const fc=rc.clone().multiplyScalar(.55),sf=new THREE.Color(resort||dmall?'#7a5638':'#d8d0c2').multiplyScalar(.7);
   for(let i=0;i<n;i++){const j=(i+1)%n,c2=i%2?rc:rd,E=(k,d)=>[ex(k),top-.15-d,-ey(k)],W0=k=>[p[2*k],top-.36,-p[2*k+1]],qd=(a,b,c,d,cl)=>{for(const v of [a,b,c,c,b,d])push(v[0],v[1],v[2],cl,.02,.02)};
    /* the edge of the roof and the boards under the eaves */
    S=11;qd(E(i,0),E(j,0),E(i,.2),E(j,.2),fc);qd(E(i,.2),E(j,.2),W0(i),W0(j),sf);S=resort?13:dmall?9:8;
    push(ex(i),top-.15,-ey(i),c2,.02,.02);push(ex(j),top-.15,-ey(j),c2,.02,.02);push(cx,ay,-cy,c2,.02,.02);
    LP.push(ex(i),top-.15,-ey(i),ex(j),top-.15,-ey(j));if(n<=6)LP.push(ex(i),top-.15,-ey(i),cx,ay,-cy)}
  S=11;}else if(area>40){S=11;
   // parapet with a darker cap round the flat roof
   {const pc=wall0.clone().multiplyScalar(.86),ph=unf?.12:.55;for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[2*i],az=-p[2*i+1],bx=p[2*j],bz=-p[2*j+1];
     push(ax,top,az,pc,.02,.02);push(bx,top,bz,pc,.02,.02);push(ax,top+ph,az,pc,.02,.02);push(ax,top+ph,az,pc,.02,.02);push(bx,top,bz,pc,.02,.02);push(bx,top+ph,bz,pc,.02,.02);
     LP.push(ax,top+ph,az,bx,top+ph,bz)}}
   // flat roof: water tank, air-con units, a stair hut on taller blocks
   const tx=cx+(p[0]-cx)*.55,ty=cy+(p[1]-cy)*.55;
   if(br()<.6)tanks[Math.floor(br()*3)].push([tx,top,-ty,br()*6]);
   if(b.k==='hotel'||b.k==='commercial'||br()<.3){const m=1+Math.floor(br()*3);for(let k=0;k<m;k++){const ux=cx+(p[2*((k+1)%n)]-cx)*.45,uy=cy+(p[2*((k+1)%n)+1]-cy)*.45;acs.push([ux,top,-uy,br()*6])}}
   if(b.h>9&&br()<.45)huts.push([cx,top,-cy,br()*6]);
   if(BLDX.rf<BLDX.rfMax){BLDX.rf++;
    const inR=(x,y)=>{let c=false;for(let i=0,j=n-1;i<n;j=i++){const xi=p[2*i],yi=p[2*i+1],xj=p[2*j],yj=p[2*j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
    // a box in data coords (x,y = map, h up), turned by a; no bottom face
    const bx=(x,y,y0,w,h,d,a,c)=>{const ca=Math.cos(a),sa=Math.sin(a),P=(u,v,yy)=>[x+u*ca-v*sa,yy,-(y+u*sa+v*ca)],W=w/2,D=d/2,C=[[-W,-D],[W,-D],[W,D],[-W,D]],cs=c.clone().multiplyScalar(.78);
     const q=(A,B,Cc,Dd,cc)=>{for(const v of [A,B,Cc,A,Cc,Dd])push(v[0],v[1],v[2],cc,.02,.02)};
     q(P(C[0][0],C[0][1],y0+h),P(C[1][0],C[1][1],y0+h),P(C[2][0],C[2][1],y0+h),P(C[3][0],C[3][1],y0+h),c);
     for(let i=0;i<4;i++){const j=(i+1)%4;q(P(C[i][0],C[i][1],y0),P(C[j][0],C[j][1],y0),P(C[j][0],C[j][1],y0+h),P(C[i][0],C[i][1],y0+h),i%2?c:cs)}};
    const flat=(x,y,w,d,a,c,yy)=>{const ca=Math.cos(a),sa=Math.sin(a),P=(u,v)=>[x+u*ca-v*sa,yy,-(y+u*sa+v*ca)],W=w/2,D=d/2,A=P(-W,-D),B=P(W,-D),Cc=P(W,D),Dd=P(-W,D);for(const v of [A,B,Cc,A,Cc,Dd])push(v[0],v[1],v[2],c,.02,.02)};
    const ang=Math.atan2(p[3]-p[1],p[2]-p[0]),rnd=(r)=>{for(let k=0;k<8;k++){const x=cx+(br()-.5)*2*r,y=cy+(br()-.5)*2*r;if(inR(x,y)&&inR(x+1.2,y)&&inR(x-1.2,y)&&inR(x,y+1.2)&&inR(x,y-1.2))return[x,y]}return null},R0=Math.sqrt(area)*.42;
    // coping along the parapet top
    if(!unf){const cp=wall0.clone().lerp(new THREE.Color('#efe9dc'),.55);for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[2*i],ay=p[2*i+1],ex=p[2*j]-ax,ey=p[2*j+1]-ay,L=Math.hypot(ex,ey);if(L<.8)continue;bx(ax+ex/2,ay+ey/2,top+.55,L+.1,.08,.32,Math.atan2(ey,ex),cp)}}
    /* 2.33: an unfinished top: a stump of concrete with four rusty rods at each corner, and hollow blocks laid part of the way along a side */
    if(unf){const cc=new THREE.Color('#a8a298'),rod=new THREE.Color('#7a4128'),bk=new THREE.Color('#aca79c');let nc=0;
     for(let i=0;i<n&&nc<7;i++){const j=(i+1)%n,h=(i+n-1)%n,e1x=p[2*i]-p[2*h],e1y=p[2*i+1]-p[2*h+1],e2x=p[2*j]-p[2*i],e2y=p[2*j+1]-p[2*i+1],l1=Math.hypot(e1x,e1y)||1,l2=Math.hypot(e2x,e2y)||1;if(Math.abs(e1x*e2y-e1y*e2x)/(l1*l2)<.4)continue;nc++;
      const k=Math.hypot(p[2*i]-cx,p[2*i+1]-cy)||1,x=p[2*i]+(cx-p[2*i])/k*.3,y=p[2*i+1]+(cy-p[2*i+1])/k*.3,H0=.35+hr()*1.5;bx(x,y,top,.3,H0,.3,ang,cc);
      for(const [u,v] of [[-.09,-.09],[.09,-.09],[.09,.09],[-.09,.09]]){const q=.75+hr()*.55,lx=(hr()-.5)*.16,ly=(hr()-.5)*.16,a=[x+u,top+H0-.05,-(y+v)],t=[x+u+lx,top+H0+q,-(y+v+ly)],w=.02;for(const [ox,oz] of [[w,0],[0,w]])for(const g of [[a,-1],[a,1],[t,-1],[t,-1],[a,1],[t,1]])push(g[0][0]+ox*g[1],g[0][1],g[0][2]+oz*g[1],rod,.02,.02)}
      if(hr()<.5&&l2>2.5){S=14;const m=.35+hr()*.6,st0=2+Math.floor(hr()*3);for(let s=0;s<st0;s++){const f0=m*s/st0,f1=m*(s+1)/st0,hh=.4*(st0-s)+.2*Math.floor(hr()*2),mx=p[2*i]+e2x*(f0+f1)/2,my=p[2*i+1]+e2y*(f0+f1)/2,g=Math.hypot(mx-cx,my-cy)||1;bx(mx+(cx-mx)/g*.12,my+(cy-my)/g*.12,top,l2*(f1-f0),hh,.16,Math.atan2(e2y,e2x),bk)}S=11}}
     if(hr()<.6){const q=rnd(R0*.6);if(q){S=14;bx(q[0],q[1],top,1.2,.45,.5,ang+hr(),bk);S=11}}}
    // stains and a faint tile grid
    {const st0=topCol.clone().multiplyScalar(.8),k=2+Math.floor(br()*4);for(let i=0;i<k;i++){const q=rnd(R0);if(q)flat(q[0],q[1],1.5+br()*3.5,1.2+br()*3,br()*3,st0,top+.015+i*.002)}
     if(br()<.45&&area<900){const gl=topCol.clone().multiplyScalar(.88),sx=Math.sqrt(area)*.8;for(let g=-3;g<=3;g++){const ox=Math.cos(ang),oy=Math.sin(ang);for(const [u,v,w,d] of [[g*sx/7,0,.08,sx],[0,g*sx/7,sx,.08]]){const x=cx+u*ox-v*oy,y=cy+u*oy+v*ox;if(inR(x,y))flat(x,y,w,d,ang,gl,top+.012)}}}}
    // solar panels in a tilted row
    if(br()<.35){const q=rnd(R0*.7);if(q){const m=2+Math.floor(br()*4),pc=new THREE.Color('#24345c'),fr=new THREE.Color('#c9ccd2');for(let i=0;i<m;i++){const u=(i-(m-1)/2)*1.15,x=q[0]+u*Math.cos(ang),y=q[1]+u*Math.sin(ang);if(!inR(x,y))continue;bx(x,y,top,1.05,.35,.1,ang,fr);bx(x,y,top+.35,1.0,.06,1.6,ang,pc)}}}
    // stair or access housing
    if(area>110&&br()<.5){const q=rnd(R0*.6);if(q){const hc=wall0.clone().multiplyScalar(.95);bx(q[0],q[1],top,2.4,2.3,2.8,ang,hc);bx(q[0],q[1],top+2.3,2.7,.15,3.1,ang,wall0.clone().multiplyScalar(.75));bx(q[0]+Math.cos(ang)*1.21,q[1]+Math.sin(ang)*1.21,top,.05,2,1,ang,new THREE.Color('#5b4636'))}}
    // satellite dish on a post, and a thin antenna mast
    if(br()<.3){const q=rnd(R0);if(q){const dc=new THREE.Color('#e8e6e0');bx(q[0],q[1],top,.08,.9,.08,0,dc);bx(q[0],q[1],top+.9,.12,.75,.7,ang+.6,dc)}}
    if(br()<.3){const q=rnd(R0);if(q){const ac=new THREE.Color('#5c5f66');bx(q[0],q[1],top,.06,3+br()*3,.06,0,ac);bx(q[0],q[1],top+2.6,1.2,.05,.05,ang,ac)}}
    // a second round water tank (instanced) on a steel stand
    if(br()<.4){const q=rnd(R0);if(q){const sc=new THREE.Color('#6a6d72');for(const [u,v] of [[-.45,-.45],[.45,-.45],[.45,.45],[-.45,.45]])bx(q[0]+u,q[1]+v,top,.08,1.1,.08,0,sc);bx(q[0],q[1],top+1.1,1.1,.08,1.1,0,sc);tanks[Math.floor(br()*3)].push([q[0],top+1.18,-q[1],br()*6])}}}
  }
  const poly=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(let i=0;i<n;i++){const x=p[2*i],z=-p[2*i+1];poly.push(x,z);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  if(home&&hr()<.32)LTO.push([p,hr(),hr(),hr(),wall0]);
  const id=ISL.bl.push(pitched?{p:poly,x0,x1,z0,z1,top,rise:roofR[0],rad:roofR[1],cx,cz:-cy}:{p:poly,x0,x1,z0,z1,top})-1;if(b.k!=='hotel'&&LITE<2)APR.push(poly);
  for(let cx=Math.floor(x0/32);cx<=Math.floor(x1/32);cx++)for(let cz=Math.floor(z0/32);cz<=Math.floor(z1/32);cz++){const key=cx*100000+cz;(ISL.grid.get(key)||ISL.grid.set(key,[]).get(key)).push(id)}
 }
 /* 2.33: lean-to kitchens: block walls and a rusty tin roof against a side of the house that looks on neither road nor path */
 {const rcl=ISL.mapfix&&ISL.mapfix.rc,far=(x,z)=>{const c=rcl?rcl(x,-z):[ISL.roadClr(x,-z),99];return Math.min(c[0],c[1])};let made=0;
  const tri=(st,uv,c,...v)=>{for(const q of v)WB.add(q[0],q[1],q[2],c.r,c.g,c.b,uv,uv,st)},quad=(st,c,a,b,d,e)=>tri(st,.02,c,a,b,d,d,b,e);
  if(LITE<2)for(const [p,h1,h2,h3,wc] of LTO){const n=p.length/2;let best=null;
   for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[2*i],az=-p[2*i+1],bx=p[2*j],bz=-p[2*j+1],L=Math.hypot(bx-ax,bz-az);if(L<3.4)continue;const ex=(bx-ax)/L,ez=(bz-az)/L,W=Math.min(L-.6,2.3+h1*1.6),D=1.5+h2*.7,mx=(ax+bx)/2+ex*(L-W-.4)*(h3-.5),mz=(az+bz)/2+ez*(L-W-.4)*(h3-.5);
    for(const s of [1,-1]){const nx=ez*s,nz=-ex*s;let ok=!pushOutB(mx+nx*1.2,mz+nz*1.2,1);if(ok)for(const u of [-W/2-.2,0,W/2+.2])for(const d of [1.15,D+1.35]){const x=mx+ex*u+nx*d,z=mz+ez*u+nz*d;if(pushOutB(x,z,1.05)||far(x,z)<1||islandElev(x,z)<.6||ISL.hill(x,z)>0||ISL.wbSand&&ISL.wbSand(x,z)){ok=false;break}}
     if(ok){const f=Math.min(far(mx+nx*D,mz+nz*D),30);if(!best||f>best.f)best={f,mx,mz,ex,ez,nx,nz,W,D}}}}
   if(!best)continue;made++;const {mx,mz,ex,ez,nx,nz,W,D}=best,y=Math.max(islandH(mx+nx*D,mz+nz*D),.2)-.3,hh=y+2.35,P=(u,d,q)=>[mx+ex*u+nx*d,q,mz+ez*u+nz*d],
     bw=h1<.6,c=bw?new THREE.Color('#aaa59b'):wc.clone().multiplyScalar(.96),s=bw?14.3:11.3,rc=new THREE.Color(['#9a6a4c','#8b9299','#7d5a48','#a8a59e'][Math.floor(h2*4)]),dk=new THREE.Color('#4a3524');
   quad(s,c,P(-W/2,0,y),P(-W/2,D,y),P(-W/2,0,hh+.35),P(-W/2,D,hh));quad(s,c,P(W/2,0,y),P(W/2,D,y),P(W/2,0,hh+.35),P(W/2,D,hh));quad(s,c,P(-W/2,D,y),P(W/2,D,y),P(-W/2,D,hh),P(W/2,D,hh));
   quad(11.1,dk,P(-W*.36,D+.03,y+.3),P(-W*.36+.8,D+.03,y+.3),P(-W*.36,D+.03,y+2.15),P(-W*.36+.8,D+.03,y+2.15));quad(11.1,new THREE.Color('#23262e'),P(W*.08,D+.03,y+1.35),P(W*.4,D+.03,y+1.35),P(W*.08,D+.03,y+1.95),P(W*.4,D+.03,y+1.95));
   quad(8.42,rc,P(-W/2-.25,-.05,hh+.42),P(W/2+.25,-.05,hh+.42),P(-W/2-.25,D+.45,hh-.06),P(W/2+.25,D+.45,hh-.06));
   const poly=[P(-W/2,-.1,0),P(W/2,-.1,0),P(W/2,D,0),P(-W/2,D,0)].flatMap(q=>[q[0],q[2]]),X=poly.filter((v,i)=>!(i&1)),Z=poly.filter((v,i)=>i&1),B={p:poly,x0:Math.min(...X),x1:Math.max(...X),z0:Math.min(...Z),z1:Math.max(...Z),top:hh},id=ISL.bl.push(B)-1;
   for(let a=Math.floor(B.x0/32);a<=Math.floor(B.x1/32);a++)for(let q=Math.floor(B.z0/32);q<=Math.floor(B.z1/32);q++){const k=a*100000+q;(ISL.grid.get(k)||ISL.grid.set(k,[]).get(k)).push(id)}}
  ISL.leanto=made}
 /* 2.30: a strip of concrete round the foot of each house, as wide as a step, following its walls */
 {const V=[],I=[];APR.forEach((q,bi)=>{const n=q.length/2;let a=0;for(let i=0,j=n-1;i<n;j=i++)a+=q[2*j]*q[2*i+1]-q[2*i]*q[2*j+1];if(Math.abs(a)<16||q[1]>3600||ISL.hill(q[0],q[1])>0||ISL.hill(q[n&~1],q[(n&~1)+1])>0)return;
   const s=a>0?1:-1,w=.55+((bi*7919)%97)/97*.75,b0=V.length/3;
   for(let i=0;i<n;i++){const p=(i+n-1)%n,x=(i+1)%n;let ax=q[2*i]-q[2*p],az=q[2*i+1]-q[2*p+1],bx=q[2*x]-q[2*i],bz=q[2*x+1]-q[2*i+1];const la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1;ax/=la;az/=la;bx/=lb;bz/=lb;
    let mx=az+bz,mz=-ax-bx;const l=Math.hypot(mx,mz)||1;mx/=l;mz/=l;const k=s*w/Math.max(.45,mx*az-mz*ax),X=q[2*i],Z=q[2*i+1],ox=X+mx*k,oz=Z+mz*k;
    V.push(X,Math.max(islandH(X,Z),.2)+.075,Z,ox,Math.max(islandH(ox,oz),.2)+.065,oz);const c=b0+2*i,d=b0+2*x;if(s>0)I.push(c,d,c+1,d,d+1,c+1);else I.push(c,c+1,d,d,c+1,d+1)}});
  const g=new THREE.BufferGeometry(),N=new Float32Array(V.length);for(let i=1;i<N.length;i+=3)N[i]=1;g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(I);
  const m=toon({color:'#ffffff',side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  m.onBeforeCompile=sh=>{sh.uniforms.uWv={value:WAVES};sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=position;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform sampler2D uWv;\n'+GFN).replace('#include <map_fragment>',`float gd=length(vWP-cameraPosition),gf=clamp(1.-gd/160.,0.,1.),n=texture2D(uWv,vWP.xz*.19).a+(texture2D(uWv,vWP.zx*.87).a-.5)*.75*gf*gf;
    diffuseColor.rgb*=gConc(vWP.xz,n,texture2D(uWv,vWP.zx*.017).a,texture2D(uWv,vWP.xz*.041).a,clamp(1.4-gd/38.,0.,1.))*1.05;`)};
  m.customProgramCacheKey=()=>'apron';const a=new THREE.Mesh(g,m);a.receiveShadow=true;a.userData.road=1;scene.add(a);ISL.aprons=I.length/3}
 {/* 2.29: the walls. One picture of 8 styles side by side, 128 px for a 3.4 m bay, upper floor above ground floor. What is drawn with
     F and G takes the colour of the house (light greys only); what is drawn with O keeps its own colour. Glass must stay dark and
     bluish: fire looks for texels darker than .36, the night lights for blue ones darker than .55. */
  const wt=(()=>{const N=128,WW=N*8,HH=N*2,mk=()=>{const c=document.createElement('canvas');c.width=WW;c.height=HH;return c.getContext('2d',{willReadFrequently:true})},x=mk(),m=mk();
  let sd=11;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const F=(c,X,Y,w,h)=>{x.fillStyle=c;x.fillRect(X,Y,w,h);m.fillStyle='#fff';m.fillRect(X,Y,w,h)},O=(c,X,Y,w,h)=>{x.fillStyle=c;x.fillRect(X,Y,w,h);m.fillStyle='#000';m.fillRect(X,Y,w,h)},
   A=(a,X,Y,w,h,c)=>{x.fillStyle=`rgba(${c||'0,0,0'},${a})`;x.fillRect(X,Y,w,h)},
   G=(X,Y,w,h,a0,a1)=>{const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,`rgba(40,34,26,${a0})`);g.addColorStop(1,`rgba(40,34,26,${a1})`);x.fillStyle=g;x.fillRect(X,Y,w,h)},
   glass=(X,Y,w,h)=>{const g=x.createLinearGradient(X,Y,X+w*.4,Y+h);g.addColorStop(0,'#1d2a44');g.addColorStop(.5,'#34486a');g.addColorStop(1,'#22304c');O('#26344f',X,Y,w,h);x.fillStyle=g;x.fillRect(X,Y,w,h);
    x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle='rgba(120,160,210,.28)';x.beginPath();x.moveTo(X+w*.2,Y+h);x.lineTo(X+w*.55,Y);x.lineTo(X+w*.8,Y);x.lineTo(X+w*.45,Y+h);x.fill();x.restore();A(.42,X,Y,w,Math.min(6,h*.12));A(.25,X,Y,3,h)},
   /* a window: surround, frame, panes, sill and the dirt that runs down from it */
   win=(X,Y,w,h,fr,nx,ny,sill)=>{F('#f6f3ee',X-6,Y-6,w+12,h+10);A(.16,X-6,Y+h+3,w+12,1);A(.10,X-7,Y-6,1,h+10);O(fr,X,Y,w,h);const t=3,pw=(w-t*(nx+1))/nx,ph=(h-t*(ny+1))/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)glass(Math.round(X+t+i*(pw+t)),Math.round(Y+t+j*(ph+t)),Math.round(pw),Math.round(ph));A(.3,X,Y,w,2);
    if(sill!==0){F('#ffffff',X-9,Y+h+2,w+18,5);A(.30,X-8,Y+h+7,w+16,3);A(.12,X-8,Y+h+10,w+16,3);for(let i=0;i<5;i++)G(X-7+Math.floor(rn()*(w+10)),Y+h+10,2+Math.floor(rn()*3),12+rn()*14,.14,0)}},
   door=(X,Y,w,h,c,c2)=>{F('#f3efe8',X-4,Y-4,w+8,h+4);O(c,X,Y,w,h);for(const [dy,dh] of [[.07,.36],[.52,.40]]){O(c2,X+w*.14,Y+h*dy,w*.72,h*dh);A(.35,X+w*.14,Y+h*dy,w*.72,2);A(.35,X+w*.14,Y+h*dy,2,h*dh);A(.16,X+w*.86-2,Y+h*dy,2,h*dh,'255,240,210')}O('#e8c060',X+w*.84,Y+h*.5,4,4);A(.3,X,Y,w,3)};
  F('#fbfaf7',0,0,WW,HH);
  for(let k=0;k<8;k++){const u=k*N,g=N;x.save();m.save();for(const c of [x,m]){c.beginPath();c.rect(u,0,N,HH);c.clip()}
   for(let i=0;i<26;i++)A(.012+rn()*.02,u+rn()*N-14,rn()*HH-10,14+rn()*40,8+rn()*30);          // uneven plaster
   if(k!==3&&k!==4&&k!==6){F('#eeeae2',u,N-7,N,7);A(.28,u,g,N,3);A(.12,u,g+3,N,4);for(let i=0;i<7;i++)G(u+rn()*N,g+4,2+rn()*4,14+rn()*22,.13,0)}   // floor slab and its shadow
   if(k===0){win(u+30,26,68,60,'#f4f1ea',2,1);win(u+30,g+26,68,60,'#f4f1ea',2,1)}
   if(k===1){win(u+26,24,76,66,'#6b4a30',2,1);for(let y=28;y<88;y+=6)for(const X of [29,67])A(.30,u+X,y+4,33,2),A(.14,u+X,y,33,1,'190,215,245');
     F('#f1ede4',u,g+8,N,24);A(.22,u,g+32,N,2);O('#6d7078',u+6,g+34,N-12,11);A(.3,u+6,g+44,N-12,2);O('#a3a6ad',u+10,g+46,N-20,82);for(let y=g+46;y<g+N;y+=6){A(.34,u+10,y+4,N-20,2);A(.22,u+10,y,N-20,1,'255,255,255')}A(.3,u+10,g+46,4,82);A(.35,u+10,g+46,N-20,5);O('#5a5d64',u+10,g+121,N-20,4);O('#33353b',u+58,g+112,12,5);for(let i=0;i<6;i++)G(u+14+rn()*96,g+56,3+rn()*5,60,.02,.22)}
   if(k===2){win(u+34,14,60,88,'#ece7dc',2,1,0);O('#3a2f2a',u+6,74,N-12,3);for(let X=8;X<N-8;X+=8)O('#3a2f2a',u+X,77,2,30);O('#3a2f2a',u+6,106,N-12,3);
     F('#f1ede4',u,g+8,N,22);A(.25,u,g+30,N,3);O('#2c2a30',u+5,g+33,N-10,95);glass(u+9,g+37,46,66);glass(u+78,g+37,41,66);O('#54402e',u+9,g+105,46,19);O('#54402e',u+78,g+105,41,19);glass(u+59,g+37,16,87);
     for(const X of [12,24,36,82,94,106])O(['#a05a3a','#3f8a7a','#c09a3a','#8a4a6a','#5a7a3a','#b0713a'][X%6],u+X,g+84+X%7,8,18-X%7);A(.25,u+9,g+84,46,18);A(.25,u+78,g+84,41,18);O('#d8c48a',u+71,g+80,2,14)}
   if(k===3){for(let y=0;y<HH;y+=11){A(.05+rn()*.06,u,y,N,11);A(.34,u,y+9,N,2);A(.5,u+Math.floor(rn()*N),y,1,9)}win(u+36,24,56,62,'#2f8f86',2,2,0);O('#2f8f86',u+30,86,68,6);A(.3,u+30,92,68,3);
     O('#2f8f86',u+20,g+26,52,102);door(u+25,g+31,42,97,'#8a5a3a','#74482c');win(u+86,g+40,30,42,'#2f8f86',1,2,0)}
   if(k===4){F('#cfccc5',u,0,N,HH);for(let y=0;y<HH;y+=16)for(let X=(y/16)%2?0:-16;X<N;X+=32){A(rn()*.09,u+X,y,31,15);A(.26,u+X,y+14,32,2);A(.2,u+X+30,y,2,15);A(.10,u+X,y,31,1,'255,255,255')}F('#d9d6cf',u,N-10,N,12);A(.25,u,g+2,N,3);
     win(u+38,28,52,54,'#3a3740',2,1);for(let X=42;X<90;X+=8)O('#8d8a90',u+X,28,2,54);O('#8d8a90',u+38,52,52,2);O('#2a2422',u+38,g+34,52,94);door(u+42,g+38,44,90,'#6f5136','#5c412a');for(let i=0;i<8;i++)G(u+rn()*N,g+6,3+rn()*5,30+rn()*40,.16,0)}
   if(k===5){win(u+42,18,44,74,'#5a3d25',2,1,0);for(const X of [20,88]){O('#7a5232',u+X,18,20,74);for(let y=22;y<88;y+=5){A(.36,u+X+3,y+3,14,2);A(.12,u+X+3,y,14,1,'255,220,170')}A(.3,u+X+18,18,2,74)}O('#5a3d25',u,96,N,4);for(let X=4;X<N;X+=10)O('#5a3d25',u+X,100,4,22);O('#5a3d25',u,120,N,3);
     const ar=(c,X,w,t)=>{for(const [q,cc] of [[x,c],[m,'#000']]){q.fillStyle=cc;q.beginPath();q.moveTo(u+X,g+N);q.lineTo(u+X,g+56-t);q.arc(u+64,g+56-t,w/2,Math.PI,0);q.lineTo(u+X+w,g+N);q.fill()}};ar('#cdb48c',16,96,0);ar('#2b2430',22,84,0);G(u+22,g+80,84,48,0,.0);O('#54402e',u+46,g+62,36,66);glass(u+50,g+66,28,40);A(.18,u+24,g+120,80,8,'230,190,130')}
   if(k===6){O('#c9ced4',u,0,N,HH);for(const [Y,h] of [[4,92],[g+12,116]])for(const X of [3,67]){glass(u+X,Y,58,h*.72);glass(u+X,Y+h*.72+3,58,h*.28-3)}F('#f4f3f0',u,100,N,28);A(.22,u,100,N,2);A(.3,u,g,N,4);O('#3a4250',u+63,0,2,97);O('#3a4250',u+63,g+10,2,118);O('#dfe3e6',u+57,g+70,2,24);O('#dfe3e6',u+69,g+70,2,24)}
   if(k===7){win(u+34,22,60,62,'#efeade',2,1);for(let X=38;X<94;X+=8)O('#2f2b30',u+X,22,2,62);for(const Y of [22,42,62,82])O('#2f2b30',u+34,Y,60,2);O('#8a5c38',u+26,14,76,5);A(.3,u+26,19,76,3);
     door(u+16,g+30,44,98,'#7a4a28','#643a1e');win(u+76,g+44,40,42,'#efeade',2,1);for(let X=80;X<116;X+=8)O('#2f2b30',u+X,g+44,2,42);O('#2f2b30',u+76,g+64,40,2)}
   G(u,g+96,N,32,0,.20);if(k!==1&&k!==2&&k!==6)A(.10,u,g+116,N,12);
   x.restore();m.restore()}
  /* colour and "takes the house colour" (alpha) in one texture, with smaller copies for far walls */
  const c0=x.getImageData(0,0,WW,HH).data,m0=m.getImageData(0,0,WW,HH).data,px=new Uint8Array(WW*HH*4);for(let y=0;y<HH;y++)for(let X=0;X<WW;X++){const a=((HH-1-y)*WW+X)*4,b=(y*WW+X)*4;px[a]=c0[b];px[a+1]=c0[b+1];px[a+2]=c0[b+2];px[a+3]=m0[b]}
  const wt=new THREE.DataTexture(px,WW,HH,THREE.RGBAFormat);wt.wrapS=wt.wrapT=THREE.ClampToEdgeWrapping;wt.magFilter=THREE.LinearFilter;wt.minFilter=THREE.LinearMipmapLinearFilter;wt.generateMipmaps=true;wt.anisotropy=LOWQ?1:4;wt.needsUpdate=true;return wt})();
  const wallTris=WB.tris(),geo=WB.geo();WB=null;
  /* fire on the facades: per burning building its box (A), height range + char + glow (B), and the spread front (C):
     ignition point, radius reached, height reached. Window openings (dark texels) inside the front glow orange. */
  {const V4=()=>new THREE.Vector4(-1e9,-1e9,-1e9,-1e9),L6=()=>[V4(),V4(),V4(),V4(),V4(),V4()];
   ISL.ch={u:{uChA:{value:L6()},uChB:{value:L6()},uChC:{value:L6()},uChN:{value:0},uChT:{value:0},uCrA:{value:[V4(),V4(),V4(),V4(),V4(),V4(),V4(),V4()]},uCrB:{value:[V4(),V4(),V4(),V4(),V4(),V4(),V4(),V4()]}},
    U:'uniform vec4 uChA[6];uniform vec4 uChB[6];uniform vec4 uChC[6];uniform float uChN;uniform float uChT;varying vec3 vChW;uniform vec4 uCrA[8];uniform vec4 uCrB[8];',
    F:`
for(int i=0;i<8;i++){vec4 Q=uCrA[i];if(vChW.x>Q.x&&vChW.x<Q.z&&vChW.z>Q.y&&vChW.z<Q.w&&vChW.y>uCrB[i].x)discard;}
for(int i=0;i<6;i++){if(float(i)>=uChN)break;vec4 A=uChA[i],B=uChB[i],C=uChC[i];
 if(vChW.x>A.x&&vChW.x<A.z&&vChW.z>A.y&&vChW.z<A.w&&vChW.y>B.x&&vChW.y<B.y){
  float sk=1.-abs(fract(vUv.x)-.5)*2.;float k=B.z*(.74+.26*sk*fract(max(vUv.y,0.)));
  float lum=dot(texelColor.rgb,vec3(.3,.59,.11));
  if(B.w>0.&&lum<.36&&vUv.y>.05&&length(vChW.xz-C.xy)<C.z&&vChW.y<C.w){
   vec2 wc=floor(vUv);float fl=(.62+.38*fract(sin(dot(wc,vec2(12.9898,78.233)))*43758.5))*(.75+.25*sin(uChT*11.+wc.x*1.7+wc.y*2.3)*sin(uChT*6.7+wc.x*.9));
   diffuseColor.rgb*=.15;totalEmissiveRadiance+=mix(vec3(.55,.12,.02),vec3(1.,.5,.1),B.w)*B.w*fl*1.4;
  }else diffuseColor.rgb*=1.-.86*k;
 }}`}}
  const fm=toon({vertexColors:true,map:wt,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  /* the blotches and grain on walls and roofs: 64 x 64 random values smoothed into a 256 px picture that repeats (looked up, not worked out per pixel) */
  const nz=(()=>{const R=new Float32Array(4096),px=new Uint8Array(65536*4);let q=5;for(let i=0;i<4096;i++){q=(q*16807)%2147483647;R[i]=q/2147483647}const e=t=>t*t*(3-2*t);
   for(let y=0;y<256;y++)for(let X=0;X<256;X++){const a=X>>2,b=y>>2,u=e((X&3)/4),v=e((y&3)/4),g=(i,j)=>R[(j&63)*64+(i&63)],n=(g(a,b)*(1-u)+g(a+1,b)*u)*(1-v)+(g(a,b+1)*(1-u)+g(a+1,b+1)*u)*v,k=(y*256+X)*4;px[k]=px[k+1]=px[k+2]=n*255;px[k+3]=255}
   const T=new THREE.DataTexture(px,256,256,THREE.RGBAFormat);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.needsUpdate=true;return T})();
  fm.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aSt;varying float vSt;varying vec3 vChW;varying vec3 vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSt=aSt*.0625;vWn=normal;vChW=(modelMatrix*vec4(transformed,1.)).xyz;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying float vSt;varying vec3 vWn;
uniform sampler2D uNz;float wh(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
#define wn(p) texture2D(uNz,(p)*.015625).r
`+ISL.ch.U).replace('#include <map_fragment>',`float sT=floor(vSt+.5);vec4 texelColor=vec4(1.);vec3 wN=normalize(vWn);vec2 wA=normalize(vec2(-wN.z,wN.x)+1e-5);float wT=dot(vChW.xz,wA),wF=fwidth(wT)+fwidth(vChW.y);
float fl=floor(vUv.y),wr=clamp((vSt-sT)*2.4,0.,1.);if(sT<8.){vec2 f=clamp(fract(vUv),vec2(.5/128.),vec2(127.5/128.)),sc=vec2(.125,.5);
 vec2 gx=dFdx(vUv)*sc,gy=dFdy(vUv)*sc;float gm=max(length(gx),length(gy));if(gm>.03){gx*=.03/gm;gy*=.03/gm;}
 texelColor=texture2DGradEXT(map,vec2((sT+f.x)*.125,(fl<.5?0.:.5)+f.y*.5),gx,gy);
 float own=1.-texelColor.a,gl=own*step(texelColor.r+.05,texelColor.b)*step(dot(texelColor.rgb,vec3(.3,.59,.11)),.5);texelColor.a=1.;
 float k=1.-smoothstep(.02,.35,wF);
 vec3 wall=diffuseColor.rgb*(.93+.13*wn(vec2(wT*.45,vChW.y*.35))-.10*k*smoothstep(.55,.95,wn(vec2(wT*3.1,vChW.y*.28)))+.05*k*(wn(vec2(wT,vChW.y)*14.)-.5));
 /* 2.33: paint fades, mud splashes up the foot of the wall, and where the paint has come off the cement shows */
 float hu=vUv.y*3.,pn=wn(vec2(wT*.75,vChW.y*.9)+3.)*.62+wn(vec2(wT*2.9,vChW.y*3.3))*.38;wall=mix(wall,vec3(dot(wall,vec3(.33)))*1.03,wr*.32);
 wall=mix(wall,vec3(.66,.635,.59)*(.9+.2*wn(vec2(wT,vChW.y)*7.)),smoothstep(.66,.70,pn+wr*.17-.06*k)*step(.25,wr)*.9);wall*=mix(vec3(1.),vec3(.70,.62,.52),wr*(1.-smoothstep(.1,.55+.8*wn(vec2(wT*1.3,2.)),hu)));wall*=1.-.22*wr*smoothstep(.5,.9,wn(vec2(wT*1.9,vChW.y*.16+5.)));
 diffuseColor.rgb=mix(wall*texelColor.rgb,texelColor.rgb,own);
 if(gl>.5){vec2 id=floor(vec2(vUv.x*2.,vUv.y));float h=wh(id+floor(vChW.xz*.05));vec3 V=normalize(vChW-cameraPosition),R=reflect(V,wN);float fr=pow(1.-min(1.,abs(dot(V,wN))),3.);
  diffuseColor.rgb*=.75+.6*h;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.50,.55,.50),mix(vec3(.72,.82,.90),vec3(.28,.52,.82),clamp(R.y*1.6,0.,1.)),smoothstep(-.02,.06,R.y+.05*wn(vec2(wT,vChW.y)*.7))),.14+.6*fr);}
}else if(sT<8.5){float k=1.-smoothstep(.02,.13,wF),r=wn(vec2(wT*.7,vChW.y*1.3)+vChW.xz*.11);diffuseColor.rgb*=1.+.20*k*sin(wT*24.);diffuseColor.rgb*=.90+.16*r;
 float sh2=fract(vChW.y*1.1+.13*floor(wT*.95));diffuseColor.rgb*=1.-.25*(1.-smoothstep(.0,.05,sh2))*k;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.24,.15),(.45+.35*wr)*smoothstep(.62-.24*wr,.86-.18*wr,wn(vec2(wT*.5,vChW.y*.6)+7.)*.6+.45*wn(vec2(wT*2.6,vChW.y*.9))));
 {vec2 pi=vec2(floor(wT*.95)+floor(vWn.x*9.)*7.,floor(vChW.y*1.1+.13*floor(wT*.95))+floor(vChW.x*.03));float ph=wh(pi+.5);if(ph<.02+.26*wr){vec3 pc=ph<.012+.12*wr?vec3(.47,.29,.19):ph<.016+.2*wr?vec3(.67,.68,.68):diffuseColor.rgb*vec3(.72,.74,.78);diffuseColor.rgb=pc*(.82+.3*r)*(1.+.18*k*sin(wT*24.));}}   /* sheets that were replaced */
}else if(sT<9.5){float k=1.-smoothstep(.03,.25,wF),j=wn(vec2(wT*3.,vChW.y*2.)),l=fract(vChW.y*2.6+.35*j);diffuseColor.rgb*=.80+.34*l*mix(.6,1.,k)+.28*k*(wn(vec2(wT*26.,vChW.y*3.))-.5)+.16*(wn(vec2(wT*.8,vChW.y))-.5);
}else if(sT<10.5){diffuseColor.rgb*=.86+.22*wn(vChW.xz*.5)+.08*wn(vChW.xz*4.);
}else if(sT>11.5&&sT<12.5){float k=smoothstep(.04,.12,fwidth(vUv.x));if(vUv.y<.92&&vUv.y>.07){if(k<.5&&fract(vUv.x*7.)>.36)discard;diffuseColor.rgb*=mix(1.,.72,k);}
}else if(sT>14.5){float u=vUv.x*8.,id=floor(u),k=smoothstep(.05,.16,fwidth(vUv.x)),q=wh(vec2(id,3.7));bool rail=abs(vUv.y-.28)<.035||abs(vUv.y-.74)<.035;if(!rail&&(vUv.y>.88+.12*q||(k<.5&&fract(u)>.80)))discard;diffuseColor.rgb*=(.74+.42*q)*(rail?.8:1.)*(1.-.12*step(.5,fract(vUv.y*4.+q))*(1.-k));
}else if(sT>13.5){float ln=vChW.y*5.,k=1.-smoothstep(.02,.10,wF);vec2 bq=vec2(wT*2.5+.5*mod(floor(ln),2.),ln),bf=fract(bq);float j=1.-smoothstep(.0,.05,min(min(bf.x,1.-bf.x)*2.,min(bf.y,1.-bf.y)));diffuseColor.rgb*=(.86+.2*wn(vec2(wT,vChW.y)*1.4)+.14*(wh(floor(bq))-.5))*(1.-.26*k*j)*(1.-.25*wr*wn(vec2(wT*2.,vChW.y*.3)));
}else if(sT>12.5){float k=1.-smoothstep(.03,.16,wF);diffuseColor.rgb*=.86+.24*wn(vec2(wT*1.2,vChW.y*2.));diffuseColor.rgb*=1.+k*(.20*sin(wT*21.)-.34*smoothstep(.75,1.,fract(-vChW.y*4.)));}`).replace('#include <color_fragment>','if(vUv.y<0.)diffuseColor.rgb=vec3(.62,.58,.53)*(vUv.y>-.035?.78:1.)*(.88+.2*wn(vec2(wT,vChW.y)*1.7));'+ISL.ch.F);Object.assign(sh.uniforms,ISL.ch.u,{uNz:{value:nz}});
   sh.fragmentShader=sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( diffuse*vColor, opacity );')};
  if(typeof NIGHT!=='undefined'){const ob=fm.onBeforeCompile;fm.onBeforeCompile=sh=>{ob(sh);NIGHT.winShader(sh)}}ISL.bldMat=fm;fm.userData.wall=1;
  const m=new THREE.Mesh(geo,fm);m.castShadow=m.receiveShadow=true;scene.add(m);
  if(BLDX.sg.length){const st=SIGNS.tex();
   const sa=BLDX.sg,N=sa.length/5,P=new Float32Array(N*3),U=new Float32Array(N*2);for(let i=0;i<N;i++){P.set([sa[5*i],sa[5*i+1],sa[5*i+2]],3*i);U.set([sa[5*i+3],sa[5*i+4]],2*i)}
   const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(P,3));sg.setAttribute('uv',new THREE.BufferAttribute(U,2));sg.computeVertexNormals();
   const sm=new THREE.Mesh(sg,toon({map:st,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));sm.receiveShadow=true;sm.name='shopsigns';scene.add(sm);BLDX.signs=N/6;BLDX.sg=null}
  ISL.counts=ISL.counts||{};ISL.counts.bldTris=wallTris;
 }
 ISL.roofs={tanks,acs,huts};

 // named places for the area label
 ISL.places=D.pois.filter(p=>p.k==='place'||(p.k==='sight'&&/beach/i.test(p.n))||p.k==='kite').map(p=>({n:p.n,x:p.x,z:-p.y}));
 // start on the main road by Station 2, White Beach
 let best=null,bd=1e18;
 for(const r of D.roads){if(!['primary','secondary','tertiary'].includes(r.c))continue;for(let i=0;i<r.p.length/2-1;i++){const x=r.p[2*i],y=r.p[2*i+1],d=(x+470)**2+(y+1200)**2;if(d<bd){bd=d;best={x,y,dx:r.p[2*i+2]-x,dy:r.p[2*i+3]-y}}}}
 ISL.start={x:best.x,z:-best.y,yaw:Math.atan2(best.dy,best.dx)};
 registerLakes(D);buildDetails(D,H);buildLandmarks(D,ISL.lmb);buildDmall(D);buildBeachfront(D);buildStreetscape(D);try{ISL.zebras=buildZebras(D)}catch(e){console.warn('zebras',e)}
 try{ISL.dress=buildMapDress(D);console.log('dress',JSON.stringify(ISL.dress))}catch(e){console.warn('dress',e)}
 {const wb=whiteBeachStart(D);if(wb)ISL.start=wb}
 buildPeople(D);
 buildVehicles(D);
 // boracay_trees.png, drawn from the OpenStreetMap land use, tells the planter where the woods are
 // the loading screen stays up until the forest is planted and built, so the trees never pop in after everything else
 let treesUp=false;const treesDone=()=>{if(treesUp)return;treesUp=true;try{buildTreeSprites()}catch(e){console.warn(e)}try{if(LITE<2)scene.traverse(o=>{if(o.isMesh&&o.userData.road&&o.material&&o.material!==groundMat)wetWrap(o.material,.85)})}catch(e){console.warn('wet',e)}try{randomStart()}catch(e){console.warn(e)}try{chunkStatic()}catch(e){console.warn('chunk',e)}/* the shading is worked out (or read back) while the loading screen is still up */aoRun().then(()=>{/* 2.25: the first frames are slow (things set themselves up, the phone readies its drawing programs): they stay behind the loading screen too, for 3 s at most */
   let n=0;const t0=performance.now(),go=()=>{if(++n<6||!ROW.built&&performance.now()-t0<3000)requestAnimationFrame(go);else startReady()};requestAnimationFrame(go)})};
 if(loadMsg)loadMsg.textContent='Planting the palm trees…';if(loadBarEl)loadBarEl.style.width='96%';
 new THREE.TextureLoader().load('boracay_trees.png',t=>{ISL.sat=true;try{plantForest(D,t.image)}catch(e){console.warn(e)}treesDone();t.dispose()},undefined,()=>treesDone());
 setTimeout(treesDone,15000);initFight();buildWheel();equip(0);buildMap(D);initHeli(D);initDogs(D);KITE_build(D);seaInit(D);initPeople3D();initDmg(D);initPolice(D);
 MAP.blips.push({kind:'heli',get x(){return HELI.x},get z(){return HELI.z}});
 goIsland();
}
//@@ 0300 chunkStatic
// Big merged island meshes (terrain, all buildings, their outlines...) cover the whole map in one bounding sphere, so three.js
// can never cull them. Split each into ~700 m tiles that share the original GPU buffers (only a per-tile index is new); the
// original stays in the scene on a hidden layer as the tiles' parent, so anything that hides it hides the tiles too.
function chunkStatic(){const T0=performance.now(),TILE=700,I=new THREE.Matrix4();let made=0,tiles=0;
 const list=scene.children.filter(o=>{if(o.userData.chunked||o.isInstancedMesh||o.isSkinnedMesh||!(o.isMesh||o.isLineSegments))return false;
  const g=o.geometry;if(!g||g.isInstancedBufferGeometry||!g.attributes||!g.attributes.position||Array.isArray(o.material)||g.groups.length>1)return false;
  if(g.morphAttributes&&Object.keys(g.morphAttributes).length)return false;if(g.drawRange.start!==0||g.drawRange.count!==Infinity)return false;
  if((g.index?g.index.count:g.attributes.position.count)<45000)return false;o.updateMatrixWorld();return o.matrixWorld.equals(I)});
 for(const o of list){const g=o.geometry,P=g.attributes.position,X=P.array,st=P.itemSize,id=g.index?g.index.array:null,n=id?id.length:P.count,k=o.isLineSegments?2:3,np=n/k|0;
  // pass 1: a tile number per primitive and a count per tile; pass 2: fill one typed index array per tile
  const tileOf=new Int32Array(np),cnt=new Map();
  for(let p=0,i=0;p<np;p++,i+=k){let x=0,z=0;for(let q=0;q<k;q++){const v=id?id[i+q]:i+q;x+=X[v*st];z+=X[v*st+2]}
   const key=Math.floor(x/k/TILE)*8192+Math.floor(z/k/TILE);tileOf[p]=key;cnt.set(key,(cnt.get(key)||0)+k)}
  if(cnt.size<2)continue;
  const big=P.count>65535,arr=new Map(),fill=new Map();for(const [key,c] of cnt){arr.set(key,big?new Uint32Array(c):new Uint16Array(c));fill.set(key,0)}
  for(let p=0,i=0;p<np;p++,i+=k){const key=tileOf[p],A=arr.get(key);let f=fill.get(key);for(let q=0;q<k;q++)A[f++]=id?id[i+q]:i+q;fill.set(key,f)}
  for(const a of arr.values()){const ng=new THREE.BufferGeometry();for(const nm in g.attributes)ng.setAttribute(nm,g.attributes[nm]);
   ng.setIndex(new THREE.BufferAttribute(a,1));
   let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(let j=0;j<a.length;j++){const v=a[j],x=X[v*st],y=X[v*st+1],z=X[v*st+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
   ng.boundingBox=new THREE.Box3(new THREE.Vector3(x0,y0,z0),new THREE.Vector3(x1,y1,z1));ng.boundingSphere=ng.boundingBox.getBoundingSphere(new THREE.Sphere());
   const t=o.isLineSegments?new THREE.LineSegments(ng,o.material):new THREE.Mesh(ng,o.material);
   t.castShadow=o.castShadow;t.receiveShadow=o.receiveShadow;t.renderOrder=o.renderOrder;t.customDepthMaterial=o.customDepthMaterial;t.customDistanceMaterial=o.customDistanceMaterial;
   t.onBeforeRender=o.onBeforeRender;t.onAfterRender=o.onAfterRender;Object.assign(t.userData,o.userData,{tile:1});t.matrixAutoUpdate=false;t.updateMatrix();o.add(t);tiles++}
  if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingSphere)g.computeBoundingSphere();
  if(o.isMesh){for(const t of o.children)if(t.userData.tile)MEMO.keep(t);if(g.index){g.index._up=1;MEMO.L.push(g.index)}}   /* the whole-island index is never drawn: only its tiles are */
  o.layers.set(31);o.userData.chunked=1;made++}

 ISL.chunk={meshes:made,tiles,ms:Math.round(performance.now()-T0)};
}
