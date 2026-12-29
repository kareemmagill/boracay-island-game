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
  return raw(c0,r0)*(1-fc)*(1-fr)+raw(c0+1,r0)*fc*(1-fr)+raw(c0,r0+1)*(1-fc)*fr+raw(c0+1,r0+1)*fc*fr};
 {const rawR=(c,r)=>zzR[Math.min(GH-1,Math.max(0,r))*GW+Math.min(GW-1,Math.max(0,c))]/10,HM=makeHills((x,y)=>{const c=(x+SX/2)/SX*GW-.5,r=(SY/2-y)/SY*GH-.5,c0=Math.floor(c),r0=Math.floor(r),fc=c-c0,fr=r-r0;
   return rawR(c0,r0)*(1-fc)*(1-fr)+rawR(c0+1,r0)*fc*(1-fr)+rawR(c0,r0+1)*(1-fc)*fr+rawR(c0+1,r0+1)*fc*fr},flat,GW,GH,SX,SY,D.roads);
  ISL.hill=HM.hill;ISL.hm=HM;ISL.elev=(x,y)=>flat(x,y)+HM.hill(x,-y)}
 Object.assign(ISL,{SX,SY,ready:true});
 const H=(x,y)=>islandH(x,-y);           // display height at data coordinates

 // ground texture: sea depth and land colours, then beaches, woods, pools and the coastline
 const TMAX=Math.min(LITE>1?1024:LITE?2048:4096,R.capabilities.maxTextureSize),TW=Math.min(3072,Math.floor(TMAX*SX/SY),Math.floor(Math.sqrt(16e6*SX/SY))),TH=Math.round(TW*SY/SX),cvs=document.createElement('canvas');cvs.width=TW;cvs.height=TH;
 const g=cvs.getContext('2d'),img=g.createImageData(TW,TH),px=img.data;
 const stops=[[-30,[22,72,122]],[-12,[28,112,160]],[-4,[42,165,192]],[-1.2,[92,206,206]],[-0.3,[152,226,212]],[0.4,[243,227,189]],[0.8,[243,227,189]],[1.15,[140,192,99]],[50,[140,192,99]],[130,[140,192,99]]];
 const LUT=new Uint8Array(1601*3);
 for(let i=0;i<=1600;i++){const h=-30+i*0.1;let c=stops[stops.length-1][1];if(h<=stops[0][0])c=stops[0][1];else for(let k=1;k<stops.length;k++)if(h<=stops[k][0]){const [a,ca]=stops[k-1],[b,cb]=stops[k],t=(h-a)/(b-a);c=ca.map((v,j)=>v+(cb[j]-v)*t);break}
  LUT[i*3]=c[0];LUT[i*3+1]=c[1];LUT[i*3+2]=c[2]}
 const C0=new Int32Array(TW),FC=new Float32Array(TW);for(let x=0;x<TW;x++){const c=(x+.5)/TW*GW-.5;C0[x]=Math.floor(c);FC[x]=c-C0[x]}
 for(let y=0;y<TH;y++){const r=(y+.5)/TH*GH-.5,r0=Math.floor(r),fr=r-r0;
  for(let x=0;x<TW;x++){const c0=C0[x],fc=FC[x];
   const h=raw(c0,r0)*(1-fc)*(1-fr)+raw(c0+1,r0)*fc*(1-fr)+raw(c0,r0+1)*(1-fc)*fr+raw(c0+1,r0+1)*fc*fr;
   const li=Math.max(0,Math.min(1600,Math.round((h+30)*10)))*3,i=(y*TW+x)*4;
   px[i]=LUT[li];px[i+1]=LUT[li+1];px[i+2]=LUT[li+2];px[i+3]=255}}
 g.putImageData(img,0,0);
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
 const tex=new THREE.CanvasTexture(cvs);tex.magFilter=THREE.LinearFilter;tex.anisotropy=4;

 // terrain
 const tg=new THREE.PlaneGeometry(SX,SY,GW-1,GH-1);tg.rotateX(-Math.PI/2);
 const tpos=tg.attributes.position;for(let i=0;i<tpos.count;i++)tpos.setY(i,islandH(tpos.getX(i),tpos.getZ(i)));
 tg.computeVertexNormals();
 /* the plain is lit as if it were level; only the hills have slopes that catch the light */
 {const N=tg.attributes.normal,HM=ISL.hm;for(let i=0;i<N.count;i++)if(!(HM.F[i]>0||HM.ON[i]||HM.ON[i-1]||HM.ON[i-GW]||HM.ON[i-GW-1]))N.setXYZ(i,0,1,0)}
 // our own ground: the area map is read smoothly and snapped to a small palette, so edges are crisp curves instead of
 // 2.5 m blocks; half-metre grain, wet sand and a lapping foam line are drawn on top in the shader
 const groundMat=toon({map:tex});
 groundMat.onBeforeCompile=sh=>{sh.uniforms.uT=PEOPLE_T;sh.uniforms.uWv={value:WAVES};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying float vUp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvUp=normal.y;vWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying float vUp;uniform float uT;uniform sampler2D uWv;')
   .replace('#include <map_fragment>',`vec3 c=texture2D(map,vUv).rgb;float h=vWP.y,df=clamp(1.0-length(vWP-cameraPosition)/160.0,0.0,1.0);
    vec4 w=texture2D(uWv,vWP.xz*.19);float n=w.a+(texture2D(uWv,vWP.zx*.87).a-.5)*.75*df*df,n2=texture2D(uWv,vWP.zx*.017).a;   /* fine grain, and broad patches */
    if(h>-0.04){vec3 P[12];P[0]=vec3(.953,.890,.741);P[1]=vec3(.549,.753,.388);P[2]=vec3(.373,.604,.282);P[3]=vec3(.498,.639,.337);P[4]=vec3(.612,.796,.416);P[5]=vec3(.867,.816,.706);
     P[6]=vec3(.902,.796,.690);P[7]=vec3(.639,.608,.549);P[8]=vec3(.816,.741,.596);P[9]=vec3(.435,.733,.369);P[10]=vec3(.373,.863,.941);P[11]=vec3(.478,.643,.525);
     float bd=1e9;int bi=0;for(int i=0;i<12;i++){vec3 d=c-P[i];float e=dot(d,d);if(e<bd){bd=e;bi=i;}}
     for(int i=0;i<12;i++){if(i==bi)c=P[i];}
     bool sand=bi==0;
     /* the swash: a wave runs up the sand and drains back, its foam edge broken up by noise, a lacy band of bubbles
        behind it, dark wet sand above it and clear turquoise shallows below */
     float wl=.07+.045*sin(uT*.85+vWP.x*.045+vWP.z*.035)+.02*sin(uT*1.9+vWP.x*.13-vWP.z*.07);
     float fn=texture2D(uWv,vWP.xz*.17+vec2(uT*.02,uT*.013)).a,fw=.014+.022*fn;
     if(sand&&h<wl+.22)c=mix(c,vec3(.80,.73,.56),clamp((wl+.22-h)*4.5,0.0,.8));
     if(h<wl)c=mix(c,vec3(.62,.90,.86),clamp((wl-h)*3.0+.25,0.0,.6));
     if(abs(h-wl)<fw)c=mix(c,vec3(.97,.99,1.0),.92);
     else if(h<wl&&h>wl-.11&&fn>.58)c=mix(c,vec3(.93,.98,1.0),.55);
     if(sand)c=mix(c,vec3(.915,.872,.790),.6)*(1.0+((n-.5)*.17+(w.g-.5)*.10)*df+(n2-.5)*.13);                   // sand: grain, wind ripples, paler and darker stretches
     else if(bi==5||bi==6||bi==7||bi==8)c*=1.0+(n-.5)*.16*df+(n2-.5)*.10;        // paving, rock, building plots
     else{c*=vec3(.93,.90,.86)*(1.0+((n-.5)*.36+(w.r-.5)*.14)*df+(n2-.5)*.24);c=mix(c,c*vec3(1.20,1.02,.78),clamp((n2-.42)*1.4,0.0,.6));}
     if(vUp<.965){float rk=smoothstep(.0,.10,.945-vUp+(n-.5)*.09+(n2-.5)*.05);c=mix(c,mix(vec3(.50,.43,.33),vec3(.66,.62,.54),clamp(n*1.3-.1,0.0,1.0))*(.86+.3*w.r),rk*.85);}   /* steep: bare earth and rock */   // grass: tufts, and drier patches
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
 const RLIFT=[.17,.16,.15,.13,.125,.13,.12,.115,.115,.115,0];
 const NC=11,CW=32,RTH=64,REP=16;   // texture height = 16 m of road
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
 for(const r of D.roads){const dm=r.c==='pedestrian'&&Math.hypot(r.p[0]+470,r.p[1]+1200)<380,w=dm?7.5:(ROADW[r.c]||[3])[0];ribbon(r.p,w,dm?RS.dmall:RS[r.c]??RS.footway);roadSegs(r.p,w/2,RLIFT[dm?RS.dmall:RS[r.c]??RS.footway])}
 for(const p of D.piers)ribbon(p.p,4,RS.pier,.7);
 {const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(RP,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(RU,2));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,toon({map:roadTex,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}));m.receiveShadow=true;m.userData.road=1;scene.add(m)}

 // buildings, merged into one mesh with black outlines, plus a grid for collisions.
 // Walls carry a window texture (a floor every 3 m); small houses and shops get pitched tin roofs,
 // the shops and restaurants around D'Mall steep thatched ones, flat roofs water tanks and AC units.
 const BC={hotel:'#f3a24a',shop:'#ec6a95',food:'#f5d04a',house:'#f2ece0',civic:'#9a8ee0',commercial:'#bccbdc',other:'#e2d9c8'};
 const TIN=['#b5473a','#3f6fae','#4f8f5a','#8b9299','#a7613a','#c9c2b4'],THATCH='#a07d45';
 const BP=[],BCOL=[],BUV=[],BST=[],LP=[];ISL.bl=[];ISL.grid=new Map();
 const tanks=[[],[],[]],acs=[],huts=[];
 var BLDX={sg:[],aw:0,bal:0,awMax:LOWQ?1600:3200,balMax:LOWQ?6000:16000,rf:0,rfMax:LOWQ?1800:5000};ISL.bldx=BLDX;
 let bseed=3;const br=()=>{bseed=(bseed*16807)%2147483647;return bseed/2147483647};
 // roads that carry vehicles, in data coords (x,y); a 24 m grid of segments with their half widths
 {const VC={primary:1,secondary:1,tertiary:1,unclassified:1,residential:1,living_street:1,service:1,track:1,trunk:1,primary_link:1,secondary_link:1,tertiary_link:1};
  const RG=new Map(),C=24,put=(k,v)=>{(RG.get(k)||RG.set(k,[]).get(k)).push(v)};
  for(const r of D.roads){if(!VC[r.c])continue;const hw=(ROADW[r.c]||[5])[0]/2,q=r.p;for(let i=0;i+3<q.length;i+=2){const a=q[i],b=q[i+1],c=q[i+2],d=q[i+3],sg=[a,b,c,d,hw];
   for(let gx=Math.floor((Math.min(a,c)-hw-2)/C);gx<=Math.floor((Math.max(a,c)+hw+2)/C);gx++)for(let gy=Math.floor((Math.min(b,d)-hw-2)/C);gy<=Math.floor((Math.max(b,d)+hw+2)/C);gy++)put(gx*100000+gy,sg)}}
  // signed clearance from (x,y) to the nearest carriageway edge (negative: on the road)
  ISL.roadClr=(x,y)=>{const L=RG.get(Math.floor(x/C)*100000+Math.floor(y/C));if(!L)return 99;let m=99;for(const [a,b,c,d,hw] of L){const ex=c-a,ey=d-b,l2=ex*ex+ey*ey||1,t=Math.max(0,Math.min(1,((x-a)*ex+(y-b)*ey)/l2)),q=Math.hypot(x-a-ex*t,y-b-ey*t)-hw;if(q<m)m=q}return m};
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
  const top=base+b.h,col=new THREE.Color(resort?'#efe3c8':inDmall?(br()<.5?'#d23b32':'#f4efe4'):(BC[b.k]||BC.other)),wall0=col.clone().multiplyScalar(0.92);
  // facade style, from Street View: 0 plain windows, 1 louvred windows over roll-up shutters, 2 balconies over glass shopfronts,
  // 3 plank house with teal trim, 4 grey hollow block, 5 resort wood shutters over an arcade, 6 glass offices, 7 house with window grilles
  const hs=br(),st=inDmall?2:resort?(hs<.6?5:2):b.k==='hotel'?(hs<.5?2:1):(b.k==='shop'||b.k==='food')?(hs<.5?1:2):b.k==='house'?(b.h<=6.5&&hs<.45?3:hs<.75?7:0):b.k==='commercial'?(hs<.5?6:1):b.k==='civic'?(hs<.5?6:0):(hs<.3?4:hs<.6?7:0);
  const push=(x,y,z,c,u,v)=>{BP.push(x,y,z);BCOL.push(c.r,c.g,c.b);BUV.push(u,v);BST.push(st)};
  let per=0;
  for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[2*i],az=-p[2*i+1],bx=p[2*j],bz=-p[2*j+1],L=Math.hypot(bx-ax,bz-az),u0=per/3.4,u1=(per+L)/3.4;per+=L;
   const v0=-1/3,v1=b.h/3;const wall=inDmall?new THREE.Color(i%3===0?'#f4efe4':'#d23b32'):wall0;
   const yb=lo-.8,vb=(yb-base)/3;push(ax,yb,az,wall,u0,vb);push(bx,yb,bz,wall,u1,vb);push(ax,top,az,wall,u0,v1);push(ax,top,az,wall,u0,v1);push(bx,yb,bz,wall,u1,vb);push(bx,top,bz,wall,u1,v1);
   LP.push(ax,top,az,bx,top,bz);
   // vertical outline only at real corners, not at every small bend of a curved wall
   const h=(i+n-1)%n,e1x=ax-p[2*h],e1z=az+p[2*h+1],e2x=bx-ax,e2z=bz-az,cr=Math.abs(e1x*e2z-e1z*e2x)/((Math.hypot(e1x,e1z)*Math.hypot(e2x,e2z))||1);
   if(cr>0.42||e1x*e2x+e1z*e2z<0)LP.push(ax,base,az,ax,top,az)}
  // --- detail: awnings + sign boards over shopfronts, balconies on upper floors, parapets on flat roofs
  {const q=(a,b,c,d,cl)=>{push(a[0],a[1],a[2],cl,.02,.02);push(b[0],b[1],b[2],cl,.02,.02);push(c[0],c[1],c[2],cl,.02,.02);push(c[0],c[1],c[2],cl,.02,.02);push(b[0],b[1],b[2],cl,.02,.02);push(d[0],d[1],d[2],cl,.02,.02)};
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
      const words=b.k==='food'?[6,1,7]:b.k==='hotel'?[2,9,10]:b.k==='commercial'?[4,8,11]:[0,3,4,5,8,11],w=words[Math.floor(br()*words.length)],v0=1-(w+1)/12,v1=1-w/12;
      // u runs left to right as seen from outside
      const A=[ax+ex*c0+nx*d,ax+ex*c1+nx*d],Z=[az+ez*c0+nz*d,az+ez*c1+nz*d],flip=(ex*rx+ez*rz)<0,ua=flip?1:0,ub=flip?0:1;
      BLDX.sg.push(A[0],ys,Z[0],ua,v0, A[1],ys,Z[1],ub,v0, A[0],yt,Z[0],ua,v1, A[0],yt,Z[0],ua,v1, A[1],ys,Z[1],ub,v0, A[1],yt,Z[1],ub,v1)}}
    if(balK&&nBal<2&&L>=3.5&&BLDX.bal<BLDX.balMax){nBal++;
     const W=Math.min(L*.6,4.2),c0=L/2-W/2,c1=L/2+W/2,D=.95,P=(t,d,y)=>[ax+ex*t+nx*d,y,az+ez*t+nz*d];
     for(let k=1;k<Math.min(fl,5);k++){BLDX.bal++;const y=base+3*k;
      q(P(c0,0,y),P(c1,0,y),P(c0,D,y),P(c1,D,y),slab);q(P(c0,D,y),P(c1,D,y),P(c0,D,y-.16),P(c1,D,y-.16),slab);
      q(P(c0,D,y),P(c1,D,y),P(c0,D,y+1),P(c1,D,y+1),rail);q(P(c0,0,y),P(c0,D,y),P(c0,0,y+1),P(c0,D,y+1),rail);q(P(c1,0,y),P(c1,D,y),P(c1,0,y+1),P(c1,D,y+1),rail);
      const a=P(c0,D,y+1),bb=P(c1,D,y+1);LP.push(a[0],a[1],a[2],bb[0],bb[1],bb[2])}}}
  }
  const pts=[];for(let i=0;i<n;i++)pts.push(new THREE.Vector2(p[2*i],p[2*i+1]));
  let area=0,cx=0,cy=0;for(let i=0,j=n-1;i<n;j=i++){const f=p[2*j]*p[2*i+1]-p[2*i]*p[2*j+1];area+=f;cx+=(p[2*j]+p[2*i])*f;cy+=(p[2*j+1]+p[2*i+1])*f}
  area/=2;if(Math.abs(area)>1e-3){cx/=6*area;cy/=6*area}else{cx=p[0];cy=p[1]}area=Math.abs(area);
  const dmall=Math.hypot(cx+470,cy+1200)<380&&(b.k==='shop'||b.k==='food');
  const pitched=resort?(area<1600&&n<=8):(dmall||['house','other','food','shop'].includes(b.k))&&area<320&&b.h<=10.5&&n<=10&&area>12;
  let tris=[];try{tris=THREE.ShapeUtils.triangulateShape(pts,[])}catch(e){}
  const RFC=['#a9a39a','#9d968c','#b9b0a2','#8e9690','#b08a74','#7d93a3','#a7a08f'],flatR=!pitched&&area>40&&!inDmall,topCol=inDmall?new THREE.Color('#6e5433'):flatR?new THREE.Color(RFC[Math.floor(br()*RFC.length)]).multiplyScalar(.92+br()*.12):col;
  for(const t of tris)for(const k of t)push(pts[k].x,pitched?top-.2:top,-pts[k].y,topCol,.02,.02);
  if(pitched){
   // hip roof to the middle, with a small overhang
   const rc=new THREE.Color(dmall?THATCH:resort?'#b85a3a':TIN[Math.floor(br()*TIN.length)]),rd=rc.clone().multiplyScalar(.82);
   let rad=0;for(let i=0;i<n;i++)rad+=Math.hypot(p[2*i]-cx,p[2*i+1]-cy)/n;
   const ov=1+(dmall?.9:.55)/Math.max(rad,1),rise=resort?Math.min(5,Math.max(2,.16*Math.sqrt(area))):dmall?Math.min(6,Math.max(2,.62*Math.sqrt(area))):Math.min(3.6,Math.max(1.1,.26*Math.sqrt(area)));
   const ex=i=>cx+(p[2*i]-cx)*ov,ey=i=>cy+(p[2*i+1]-cy)*ov,ay=top+rise;
   for(let i=0;i<n;i++){const j=(i+1)%n,c2=i%2?rc:rd;
    push(ex(i),top-.15,-ey(i),c2,.02,.02);push(ex(j),top-.15,-ey(j),c2,.02,.02);push(cx,ay,-cy,c2,.02,.02);
    LP.push(ex(i),top-.15,-ey(i),ex(j),top-.15,-ey(j));if(n<=6)LP.push(ex(i),top-.15,-ey(i),cx,ay,-cy)}
  }else if(area>40){
   // parapet with a darker cap round the flat roof
   {const pc=wall0.clone().multiplyScalar(.86),ph=.55;for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[2*i],az=-p[2*i+1],bx=p[2*j],bz=-p[2*j+1];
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
    {const cp=wall0.clone().lerp(new THREE.Color('#efe9dc'),.55);for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[2*i],ay=p[2*i+1],ex=p[2*j]-ax,ey=p[2*j+1]-ay,L=Math.hypot(ex,ey);if(L<.8)continue;bx(ax+ex/2,ay+ey/2,top+.55,L+.1,.08,.32,Math.atan2(ey,ex),cp)}}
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
  const id=ISL.bl.push({p:poly,x0,x1,z0,z1,top})-1;
  for(let cx=Math.floor(x0/32);cx<=Math.floor(x1/32);cx++)for(let cz=Math.floor(z0/32);cz<=Math.floor(z1/32);cz++){const key=cx*100000+cz;(ISL.grid.get(key)||ISL.grid.set(key,[]).get(key)).push(id)}
 }
 {// window tile: plain wall, one dark window per floor per 3.4 m bay
  const wt=texCanvas(128,32,x=>{const F=(c,X,Y,w,h)=>{x.fillStyle=c;x.fillRect(X,Y,w,h)};F('#fff',0,0,128,32);
   for(let k=0;k<8;k++){const u=k*16,g=16;   // upper floor tile at y 0-15, ground floor tile at y 16-31
    if(k===0||k===7){F('#4a5878',u+4,3,8,7);F('#8a9cc0',u+4,3,8,2);F('#d9d4cc',u+3,10,10,1)}
    if(k===0){F('#4a5878',u+4,g+3,8,7);F('#8a9cc0',u+4,g+3,8,2);F('#d9d4cc',u+3,g+10,10,1)}
    if(k===1){F('#6b5a48',u+3,3,10,8);for(let y=4;y<10;y++)F(y%2?'#7c8794':'#bcc4cc',u+4,y,8,1);F('#d9d4cc',u+3,11,10,1);
     F('#e9e5dc',u,g+1,16,3);F('#9a9aa2',u+1,g+5,14,11);for(let y=g+6;y<g+16;y+=2)F('#7a7a84',u+1,y,14,1)}
    if(k===2){F('#3e4a66',u+5,2,6,8);F('#6f86ad',u+5,2,6,2);F('#2e2a33',u,9,16,1);for(let X=1;X<16;X+=3)F('#2e2a33',u+X,10,1,4);F('#cfc8be',u,14,16,2);
     F('#e9e5dc',u,g+1,16,3);F('#3d5a78',u+1,g+5,14,11);F('#6f94b8',u+2,g+6,4,2);F('#2a2730',u+1,g+5,1,11);F('#2a2730',u+8,g+5,1,11);F('#2a2730',u+14,g+5,1,11)}
    if(k===3){for(let y=0;y<32;y+=3)F('#ddd6c9',u,y,16,1);F('#4fa398',u+4,3,8,8);F('#3e4a66',u+5,4,6,6);F('#4fa398',u+4,g+4,7,12);F('#8a5a3a',u+5,g+5,5,11);F('#e0b050',u+9,g+10,1,1)}
    if(k===4){F('#c9c7c2',u,0,16,32);for(let y=0;y<32;y+=4){F('#aeaba5',u,y,16,1);for(let X=(y/4)%2?0:4;X<16;X+=8)F('#aeaba5',u+X,y,1,4)}
     F('#2a2730',u+5,4,6,6);for(let X=6;X<11;X+=2)F('#77737c',u+X,4,1,6);F('#2a2730',u+5,g+6,6,10);F('#fff',u,g+15,1,1)}
    if(k===5){F('#6b4b2e',u+3,2,10,9);F('#3e4a66',u+6,3,4,7);F('#8a5a3a',u+4,3,2,7);F('#8a5a3a',u+10,3,2,7);F('#6b4b2e',u,12,16,1);for(let X=1;X<16;X+=4)F('#6b4b2e',u+X,13,1,3);
     F('#3a3036',u+3,g+5,10,11);F('#3a3036',u+4,g+4,8,1);F('#3a3036',u+5,g+3,6,1);F('#c9a46a',u+2,g+15,12,1)}
    if(k===6){F('#6f8fb4',u+1,0,15,13);F('#9fc0e0',u+3,2,2,2);F('#9fc0e0',u+5,4,2,2);F('#3a4250',u+8,0,1,13);F('#e6e6e6',u,13,16,3);
     F('#3d5a78',u+1,g+2,15,14);F('#6f94b8',u+3,g+4,2,2);F('#3a4250',u+8,g+2,1,14)}
    if(k===7){for(let X=5;X<12;X+=2)F('#2a2730',u+X,3,1,7);F('#9a6b43',u+3,2,10,1);
     F('#7a4a28',u+2,g+5,5,11);F('#e0b050',u+6,g+10,1,1);F('#3e4a66',u+9,g+6,5,5);for(let X=10;X<14;X+=2)F('#2a2730',u+X,g+6,1,5);F('#d9d4cc',u+9,g+11,5,1)}
    F(k===4?'#c9c7c2':'#fff',u,g+15,1,1)}});
  wt.wrapS=wt.wrapT=THREE.ClampToEdgeWrapping;wt.magFilter=wt.minFilter=THREE.NearestFilter;wt.generateMipmaps=false;
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(BP,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(BCOL,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(BUV,2));geo.setAttribute('aSt',new THREE.Float32BufferAttribute(BST,1));geo.computeVertexNormals();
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
  fm.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aSt;varying float vSt;varying vec3 vChW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSt=aSt;vChW=(modelMatrix*vec4(transformed,1.)).xyz;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSt;'+ISL.ch.U).replace('#include <map_fragment>','float fl=floor(vUv.y);vec2 f=clamp(fract(vUv),vec2(.5/16.),vec2(15.5/16.));\nvec4 texelColor=texture2D(map,vec2((floor(vSt+.5)+f.x)/8.0,(fl<.5?0.0:0.5)+f.y*.5));if(fl>.5&&fract(vUv.y)<.035)texelColor.rgb*=.8;diffuseColor*=texelColor;').replace('#include <color_fragment>','#include <color_fragment>\nif(vUv.y<0.)diffuseColor.rgb=vec3(.62,.58,.53)*(vUv.y>-.035?.78:1.);'+ISL.ch.F);Object.assign(sh.uniforms,ISL.ch.u)};
  if(typeof NIGHT!=='undefined'){const ob=fm.onBeforeCompile;fm.onBeforeCompile=sh=>{ob(sh);NIGHT.winShader(sh)}}ISL.bldMat=fm;
  const m=new THREE.Mesh(geo,fm);m.castShadow=m.receiveShadow=true;scene.add(m);
  if(BLDX.sg.length){const W=['SARI-SARI','BAR','RESORT','DIVE SHOP','RENTALS','MASSAGE','CAFE','GRILL','SOUVENIRS','HOSTEL','INN','LAUNDRY'],BG=['#f2c230','#2a2730','#2f7fd1','#2fa39a','#e0662e','#8a4fb0','#7b5236','#c8322b','#3aa655','#f4efe4','#d23b32','#bfe9ff'],FG=['#2a2730','#ffd34d','#fff','#fff','#fff','#fff','#fff6c8','#fff','#fff','#2a2730','#fff','#2a2730'];
   const st=texCanvas(256,384,x=>{for(let k=0;k<12;k++){x.fillStyle=BG[k];x.fillRect(0,k*32,256,32);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,k*32+29,256,3);x.fillStyle=FG[k];x.font='900 22px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(W[k],128,k*32+16)}});
   st.magFilter=THREE.LinearFilter;const sa=BLDX.sg,N=sa.length/5,P=new Float32Array(N*3),U=new Float32Array(N*2);for(let i=0;i<N;i++){P.set([sa[5*i],sa[5*i+1],sa[5*i+2]],3*i);U.set([sa[5*i+3],sa[5*i+4]],2*i)}
   const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(P,3));sg.setAttribute('uv',new THREE.BufferAttribute(U,2));sg.computeVertexNormals();
   const sm=new THREE.Mesh(sg,toon({map:st,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));sm.receiveShadow=true;scene.add(sm);BLDX.signs=N/6;BLDX.sg=null}
  ISL.counts=ISL.counts||{};ISL.counts.bldTris=BP.length/9;
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(LP,3));scene.add(new THREE.LineSegments(lg,lineMat))}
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
 let treesUp=false;const treesDone=()=>{if(treesUp)return;treesUp=true;try{buildTreeSprites()}catch(e){console.warn(e)}try{randomStart()}catch(e){console.warn(e)}try{chunkStatic()}catch(e){console.warn('chunk',e)}/* the shading is worked out (or read back) while the loading screen is still up */aoRun().then(()=>{/* 2.25: the first frames are slow (things set themselves up, the phone readies its drawing programs): they stay behind the loading screen too, for 3 s at most */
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
  o.layers.set(31);o.userData.chunked=1;made++}

 ISL.chunk={meshes:made,tiles,ms:Math.round(performance.now()-T0)};
}
