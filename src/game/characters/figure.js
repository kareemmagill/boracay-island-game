// Makes people: rounded bodies with faces, hair, hats, clothes and tattoos, bending knees and elbows, a head that turns,
// and the small things that give somebody character (how they stand, walk and look about).
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0285 FIG
/* FIG.model(o) -> {g, body, head, legs, arms, ...}: the same skeleton personModel always had (hips at .92, shoulders at 1.42, facing +z),
   plus legs[i].knee, arms[i].elbow, head and lids. One mesh per joint, colours in the points, one shared material.
   o is a look (see LOOKS): skin, top/topKind, bottom/bottomKind, hair, hat ... and for a main character hero:'tox' | 'shannon'.
   FIG.live(M) runs inside rigModel's pose(): it bends the knees and elbows to suit the swing of the limbs and adds the idling,
   then puts everything back, so whoever poses the figure never notices. */
const FIG=(()=>{
 const TAU=Math.PI*2,V3=THREE.Vector3,DEG=Math.PI/180,sin=Math.sin,cos=Math.cos,mix=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>x<a?a:x>b?b:x,ease=k=>k*k*(3-2*k);
 /* main characters never dissolve when they come between you and the camera; other people do, like the scenery */
 const mat=toon({vertexColors:true}),matN=toon({vertexColors:true});mat.userData.keep=matN.userData.keep=mat.userData.noCut=1;
 const KNEE=-.43,ELB=-.27,HEAD=1.5;   /* where the joints are: down the leg, down the arm, up the body */
 /* ---- collecting the points of each joint ---- */
 let G,at,col=new THREE.Color();
 const NAMES=['body','head','hat','lids','leg0','leg1','knee0','knee1','arm0','arm1','el0','el1'],OFF={head:HEAD,hat:HEAD,lids:HEAD,knee0:KNEE,knee1:KNEE,el0:ELB,el1:ELB};
 const to=k=>{at=G[k]||(G[k]={P:[],N:[],C:[],F:[],I:[],M:[],dy:OFF[k]||0})};
 /* cloth: the points of a shirt, dress or swimsuit carry what it is and how bright its colour was, so that CLOTH (npcs/people-models.js) can print on it.
    1 T-shirt or vest, 2 holiday shirt, 3 polo or long sleeves, 4 dress, 5 swimsuit, 6 swimming trunks; +8 on a sleeve */
 let cl=0;const KIND={tee:1,tank:1,shirt:2,polo:3,long:3,dress:4,bikini:5,swim:5},cloth=(k,c,sl)=>{if(!k||!c){cl=0;return}const q=new THREE.Color(c);cl=k+(sl?8:0)+.9*Math.min(.99,Math.max(.03,q.r,q.g,q.b))};
 const pt=(p,n,c)=>{at.P.push(p[0],p[1]-at.dy,p[2]);at.N.push(n[0],n[1],n[2]);at.C.push(c.r,c.g,c.b);at.F.push(cl)};
 /* a sheet of points f(i/nu, j/nv) -> [x,y,z], smooth. wrap: the sides join. Turned the right way out by its volume, or to face o.out */
 function sheet(f,nu,nv,c,o){o=o||{};const W=o.wrap!==false,m=W?nu:nu+1,Q=[],N=[],I=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<m;i++){Q.push(f(i/nu,j/nv));N.push([0,0,0])}
  let v=0;const cx=[0,0,0];for(const q of Q)for(let k=0;k<3;k++)cx[k]+=q[k]/Q.length;
  const tri=(a,b,d)=>{const A=Q[a],B=Q[b],D=Q[d],e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],g=[D[0]-A[0],D[1]-A[1],D[2]-A[2]],n=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];
   if(Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2])<1e-9)return;for(const k of [a,b,d]){N[k][0]+=n[0];N[k][1]+=n[1];N[k][2]+=n[2]}
   v+=o.out?n[0]*o.out[0]+n[1]*o.out[1]+n[2]*o.out[2]:n[0]*(A[0]-cx[0])+n[1]*(A[1]-cx[1])+n[2]*(A[2]-cx[2]);I.push(a,b,d)};
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=W?(i+1)%nu:i+1,a=j*m+i,b=j*m+k,d=(j+1)*m+k,e=(j+1)*m+i;tri(a,b,d);tri(a,d,e)}
  const s=v<0?-1:1,b0=at.P.length/3,cc=typeof c==='function'?null:new THREE.Color(c);
  for(let k=0;k<Q.length;k++){const n=N[k],l=(Math.hypot(n[0],n[1],n[2])||1)*s;pt(Q[k],[n[0]/l,n[1]/l,n[2]/l],cc||col.set(c((k%m)/nu,Math.floor(k/m)/nv)))}
  const i0=at.I.length;for(let i=0;i<I.length;i+=3)s>0?at.I.push(b0+I[i],b0+I[i+1],b0+I[i+2]):at.I.push(b0+I[i],b0+I[i+2],b0+I[i+1]);if(!o.fine)for(let i=i0;i<at.I.length;i++)at.M.push(at.I[i])}
 /* an ordinary box, for weapons and small things */
 function box(w,h,d,c,x,y,z,rx){const g=B(w,h,d);if(rx)g.rotateX(rx);g.translate(x,y,z);const p=g.attributes.position,n=g.attributes.normal,b0=at.P.length/3;col.set(c);for(let i=0;i<p.count;i++)pt([p.getX(i),p.getY(i),p.getZ(i)],[n.getX(i),n.getY(i),n.getZ(i)],col);for(const i of g.index.array)at.I.push(b0+i);g.dispose()}
 /* a rounded lump */
 const ball=(x,y,z,rx,ry,rz,c,n)=>sheet((u,v)=>{const a=u*TAU,b=(v-.5)*Math.PI;return[x+sin(a)*cos(b)*rx,y+sin(b)*ry,z+cos(a)*cos(b)*rz]},n||8,Math.max(3,(n||8)*.6|0),c,{fine:Math.max(rx,ry,rz)<.035});
 /* a body part from rings [y, half width, half depth, z of its middle, squareness]: S(a, y) is the point of its surface at angle a (0 = front, + towards +x) */
 const sg=(c,p)=>Math.sign(c)*Math.pow(Math.abs(c),2/p);
 function shape(R,grow){const up=R[R.length-1][0]>R[0][0],q=up?R:R.slice().reverse(),gr=grow||0;
  const S=(a,y,d)=>{let i=0;while(i<q.length-2&&y>q[i+1][0])i++;const A=q[i],Z=q[i+1],k=clamp((y-A[0])/((Z[0]-A[0])||1),0,1),e=gr+(d||0),p=mix(A[4]||2,Z[4]||2,k);
   return[sg(sin(a),p)*(mix(A[1],Z[1],k)+e),y,mix(A[3]||0,Z[3]||0,k)+sg(cos(a),p)*(mix(A[2],Z[2],k)+e)]};
  S.ys=q.map(r=>r[0]);return S}
 /* skin or cloth over a shape, from y0 to y1 (the rings inside that range), closed at the ends when they shrink */
 const skin=(S,c,n,y0,y1,d)=>{let Y=S.ys;if(y0!=null){Y=[y0,...Y.filter(y=>y>y0+.004&&y<y1-.004),y1]}sheet((u,v)=>S(u*TAU,Y[Math.round(v*(Y.length-1))],d),n,Y.length-1,c)};
 /* paint on a shape: a flat patch through [angle in degrees, y] points, lifted a hair off the surface */
 const patch=(S,pts,c,lift)=>{const L=lift||.004,q=pts.map(p=>S(p[0]*DEG,p[1],L)),m=pts.reduce((s,p)=>[s[0]+p[0]/pts.length,s[1]+p[1]/pts.length],[0,0]),o=S(m[0]*DEG,m[1],L),n=[sin(m[0]*DEG),0,cos(m[0]*DEG)],b0=at.P.length/3;col.set(c);
  pt(o,n,col);for(const p of q)pt(p,n,col);const e=(q[1][0]-o[0])*0,A=q[0],Z=q[1],cr=(A[1]-o[1])*(Z[2]-o[2])-(A[2]-o[2])*(Z[1]-o[1]),cy=(A[2]-o[2])*(Z[0]-o[0])-(A[0]-o[0])*(Z[2]-o[2]),cz=(A[0]-o[0])*(Z[1]-o[1])-(A[1]-o[1])*(Z[0]-o[0]),f=cr*n[0]+cy*n[1]+cz*n[2]>=0;
  for(let i=0;i<q.length;i++){const j=(i+1)%q.length;f?at.I.push(b0,b0+1+i,b0+1+j):at.I.push(b0,b0+1+j,b0+1+i)}};
 /* an oval patch, r degrees wide and h tall */
 const spot=(S,a,y,r,h,c,n,lift,tilt)=>{const P=[];n=n||6;for(let i=0;i<n;i++){const q=i/n*TAU,x=cos(q)*r,z=sin(q)*h;P.push([a+x+(tilt||0)*z/h*r,y+z])}patch(S,P,c,lift)};
 /* a painted ring, or part of one (a0 to a1 in degrees) */
 const band=(S,y0,y1,c,a0,a1,n,lift)=>{const full=a0==null,L=lift||.0035;a0=a0||0;a1=full?360:a1;sheet((u,v)=>S(mix(a0,a1,u)*DEG,mix(y0,y1,v),L),n||10,1,c,{fine:1,wrap:full,out:full?null:[sin((a0+a1)/2*DEG),0,cos((a0+a1)/2*DEG)]})};
 /* a brush stroke along [angle, y, width] points */
 const stroke=(S,p,c,lift)=>{const m=p[p.length>>1][0]*DEG;sheet((u,v)=>{const q=p[Math.round(u*(p.length-1))];return S(q[0]*DEG,q[1]+(v-.5)*q[2],lift||.005)},p.length-1,1,c,{fine:1,wrap:false,out:[sin(m),0,cos(m)]})};
 /* rows of shark teeth, the backbone of Polynesian patterns */
 const teeth=(S,y0,y1,c,a0,a1,n,lift)=>{for(let i=0;i<n;i++){const w=(a1-a0)/n,a=a0+w*i;patch(S,[[a+w*.08,y0],[a+w*.92,y0],[a+w*.5,y1]],c,lift||.0035)}};
 /* a tapering strand through points, r from r0 through r1 to the tip */
 function strand(p,r0,r1,r2,c,n){const Q=p.map(a=>new V3(...a)),T=Q.map((q,i)=>Q[Math.min(Q.length-1,i+1)].clone().sub(Q[Math.max(0,i-1)]).normalize()),E=[];let u=Math.abs(T[0].x)<.9?new V3(1,0,0):new V3(0,0,1);
  for(let i=0;i<Q.length;i++){const t=T[i];u=u.clone().sub(t.clone().multiplyScalar(u.dot(t))).normalize();E.push([u,new V3().crossVectors(t,u)])}
  sheet((s,v)=>{const j=Math.round(v*(Q.length+1)),i=clamp(j-1,0,Q.length-1),k=i/(Q.length-1),r=j===0||j===Q.length+1?.001:k<.4?mix(r0,r1,k/.4):mix(r1,r2,(k-.4)/.6),a=s*TAU,[e,w]=E[i];
   return[Q[i].x+(e.x*cos(a)+w.x*sin(a))*r,Q[i].y+(e.y*cos(a)+w.y*sin(a))*r,Q[i].z+(e.z*cos(a)+w.z*sin(a))*r]},n||5,Q.length+1,c,{fine:r1<.02})}
 /* at midday sun and sky add up to about 1.3 times full brightness: skin and hair lighter than this came out chalk white */
 const sun=(c,m)=>{if(!c)return c;const q=new THREE.Color(c),k=m/Math.max(q.r,q.g,q.b);return k<1?'#'+q.multiplyScalar(k).getHexString():c};
 const shade=(c,k)=>{const q=new THREE.Color(c);k<1?q.multiplyScalar(k):q.lerp(new THREE.Color('#ffffff'),k-1);return '#'+q.getHexString()};
 let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

 /* ---- the body itself ---- */
 const BODY={
  m:{pel:[[.83,.03,.03,0,2],[.845,.10,.075,0,2.2],[.89,.158,.102,0,2.4],[.95,.166,.108,0,2.4]],
   tor:[[.92,.160,.104,0,2.4],[1.0,.154,.099,0,2.4],[1.08,.154,.098,0,2.4],[1.17,.170,.107,.002,2.5],[1.26,.188,.121,.006,2.6],[1.33,.198,.122,.005,2.5],[1.385,.203,.108,0,2.3],[1.42,.184,.092,-.005,2.1],[1.447,.120,.076,-.008,2],[1.475,.066,.062,-.006,2],[1.56,.056,.058,-.002,2]],
   sh:.243,hip:.092,arm:1,leg:1},
  f:{pel:[[.83,.03,.03,0,2],[.845,.10,.08,0,2.2],[.89,.164,.108,0,2.3],[.95,.168,.112,0,2.3]],
   tor:[[.92,.166,.110,0,2.3],[1.0,.150,.100,0,2.2],[1.08,.132,.090,0,2.2],[1.16,.138,.095,.002,2.3],[1.24,.152,.110,.007,2.4],[1.30,.158,.109,.006,2.4],[1.36,.172,.094,0,2.3],[1.400,.178,.080,-.005,2.1],[1.424,.148,.068,-.007,2],[1.445,.086,.058,-.008,2],[1.462,.053,.053,-.006,2],[1.56,.046,.049,-.002,2]],
   sh:.202,hip:.086,arm:.78,leg:.9}};
 /* builds: rounder, thinner, older, broader. b = belly, a and l = arms and legs, u = chest */
 const BUILD={heavy:{w:1.09,d:1.10,b:.055,a:1.16,l:1.13,s:.018},slim:{w:.93,d:.94,b:0,a:.86,l:.88,s:-.014},old:{w:.96,d:.98,b:.020,a:.86,l:.88,s:-.008},strong:{w:1.02,d:1.05,b:0,a:1.24,l:1.08,s:.022,u:1.07}},_bod={};
 function bodyOf(o){const f=o.fem?'f':'m',k=f+(o.build||''),Q=BODY[f],K=BUILD[o.build];if(!K)return Q;if(_bod[k])return _bod[k];
  const ring=r=>{const e=K.b*ease(clamp(1-Math.abs(r[0]-1.07)/.19,0,1)),nk=r[0]>1.43?.25:1,up=K.u&&r[0]>1.2&&r[0]<1.43?K.u:1;return[r[0],r[1]*mix(1,K.w*up,nk)+e*.6,r[2]*mix(1,K.d,nk)+e*.6,(r[3]||0)+e*.75,r[4]]};
  return _bod[k]={pel:Q.pel.map(ring),tor:Q.tor.map(ring),sh:Q.sh+K.s,hip:Q.hip*Math.sqrt(K.w),arm:Q.arm*K.a,leg:Q.leg*K.l}}
 const FACE={m:[[1.498,.004,.004,.060],[1.504,.040,.040,.062],[1.525,.078,.080,.036],[1.560,.106,.112,.014],[1.610,.121,.127,.002],[1.660,.127,.133,-.003],[1.710,.128,.136,-.006],[1.760,.121,.130,-.009],[1.800,.098,.106,-.011],[1.826,.054,.060,-.012],[1.836,.004,.004,-.012]],
  f:[[1.503,.004,.004,.064],[1.509,.030,.032,.064],[1.530,.064,.070,.040],[1.563,.094,.104,.016],[1.610,.114,.123,.002],[1.660,.123,.131,-.003],[1.710,.125,.135,-.006],[1.760,.119,.130,-.009],[1.800,.097,.106,-.011],[1.826,.054,.060,-.012],[1.836,.004,.004,-.012]]};
 const ARM=[[.020,.010,.010],[.012,.036,.038],[-.012,.056,.060],[-.035,.063,.066],[-.07,.062,.066],[-.13,.055,.060],[-.20,.050,.054],[-.255,.045,.047],[-.29,.036,.036],[-.305,.01,.01]];
 const FORE=[[-.235,.012,.012],[-.25,.036,.036],[-.28,.046,.047],[-.34,.047,.049,.003],[-.42,.038,.041,.002],[-.49,.030,.034],[-.515,.029,.034],[-.545,.034,.046,.004],[-.59,.032,.049,.007],[-.625,.026,.040,.010],[-.645,.008,.014,.012]];
 const THIGH=[[.05,.02,.02],[.03,.060,.066],[-.03,.083,.092],[-.12,.084,.094],[-.24,.073,.081],[-.35,.060,.066],[-.42,.054,.058,.004],[-.455,.044,.046,.004],[-.475,.01,.01]];
 const SHIN=[[-.385,.012,.012],[-.40,.042,.044],[-.44,.050,.053],[-.50,.053,.058,-.008],[-.57,.052,.060,-.013],[-.66,.042,.048,-.010],[-.76,.032,.037,-.004],[-.83,.031,.036],[-.86,.034,.040,.004],[-.875,.02,.02,.004]];
 const fat=(R,k,ks)=>k===1?R:R.map(r=>[r[0],r[1]*k,r[2]*k,(r[3]||0)*k,r[4]]);

 /* ---- faces ---- */
 function face(o,F,q){const S=o.skin,h=o.hero,fem=o.fem,dk='#1b1622';skin(F,S,q>1?14:10);
  const br=o.brow||(o.hair==='#c9c6c0'?'#9a968e':shade(o.hair||'#2a1e18',.8)),lip=o.lip||(fem?'#c05a55':shade(S,.72));
  for(const s of [-1,1]){
   if(q>1||q===1){ball(s*.126,1.652,-.008,.017,.030,.022,shade(S,.93),6)}
   if(q){/* the eye: white, coloured iris, dark pupil, a lash line over it */
    spot(F,s*22,1.671,8.4,fem?.0130:.0115,'#fbf7f0',8,.003);spot(F,s*21.5,1.672,4.2,.0125,o.eye||'#3a2416',7,.005);spot(F,s*21.5,1.672,1.9,.0062,'#0d0a0c',5,.0065);if(q>1)spot(F,s*21.5+1.6,1.677,.9,.003,'#ffffff',4,.0078);
    stroke(F,[[s*11.5,1.676,.003],[s*15.5,1.6825,.006],[s*21,1.6855,.0075],[s*27,1.684,.007],[s*32,1.678,.005],[s*(fem?36:34),fem?1.6815:1.675,.002]],dk,.0072);
    const f=o.frown||0,bw=o.browW||(fem?.0075:.0125);stroke(F,[[s*8,1.7095-f*.010,bw*.75],[s*13,1.7135-f*.004,bw],[s*20,1.718,bw],[s*27,1.7165,bw*.8],[s*34,1.708,bw*.3]],br,.0068)}
   else{spot(F,s*22,1.672,6,.010,'#1b1622',4,.004)}}
  if(q>1){to('lids');for(const s of [-1,1])spot(F,s*22,1.673,10.5,.0165,shade(S,.94),8,.0092);to('head')}
  /* nose: bridge, tip and wings */
  const nw=o.nose||(fem?.0165:.0205);sheet((u,v)=>{const a=(u-.5)*Math.PI,y=mix(1.622,1.690,v),k=Math.pow(1-v,.8),w=mix(.006,nw,k*k),z=F(0,y)[2];return[sin(a)*w,y+(v===0?.004:0),z-.012+cos(a)*(.012+(v===0?.002:mix(.004,.030,k)))]},q>1?6:4,q>1?4:2,shade(S,1.03),{fine:1,wrap:false,out:[0,0,1]});
  if(o.old&&q){for(const s of [-1,1]){stroke(F,[[s*14,1.612,.003],[s*21,1.598,.005],[s*24,1.580,.003]],shade(S,.74),.0035);stroke(F,[[s*35,1.668,.002],[s*42,1.664,.004],[s*48,1.656,.002]],shade(S,.76),.0035)}for(const y of [1.735,1.747])stroke(F,[[-22,y,.002],[-8,y+.003,.004],[8,y+.003,.004],[22,y,.002]],shade(S,.80),.0035)}
  if(!q)return;
  if(o.smile==='grin'){stroke(F,[[-25,1.590,.002],[-19,1.5835,.012],[-10,1.5765,.022],[0,1.5735,.026],[10,1.5765,.022],[19,1.5835,.012],[25,1.590,.002]],'#6a2a24',.0045);stroke(F,[[-21,1.5865,.004],[-15,1.582,.010],[-8,1.578,.0145],[0,1.5765,.016],[8,1.578,.0145],[15,1.582,.010],[21,1.5865,.004]],'#fffaf0',.0062)}
  else{const m=o.smile==='flat'?0:.0055;patch(F,[[-15,1.577+m],[-7,1.5795],[0,1.578],[7,1.5795],[15,1.577+m],[8,1.5665],[0,1.563],[-8,1.5665]],lip,.004);patch(F,[[-16,1.5785+m],[0,1.5715],[16,1.5785+m],[0,1.5735]],shade(lip,.55),.0055)}
  if(q>1&&fem)for(const s of [-1,1])spot(F,s*37,1.630,10,.013,'#'+new THREE.Color(S).lerp(new THREE.Color('#e8806a'),.22).getHexString(),9,.002)}
 /* long hair: one full wavy mass from the crown's edge down past the shoulders, its waves lit and shaded, with loose locks breaking the outline.
    L: a0 where it starts beside the face, side/back how long, n how many locks, wave how deep, freq how curly, out how far it stands off */
 function locks(o,L,q){const dk=new THREE.Color(shade(o.hair,L.dk)),md=new THREE.Color(o.hair),lt=new THREE.Color(shade(o.hair,L.lt)),cc=new THREE.Color();seed=L.seed||7;
  const at=(u,v,inn)=>{const w=u*L.n*TAU,bk=(1-cos(mix(L.a0,360-L.a0,u)*DEG))/2,len=mix(L.side,L.back,ease(clamp(bk*1.15-.15,0,1)))*(1+.045*sin(w)+.03*sin(u*17)),y=1.778-len*v,k=Math.min(1,v*3.2),ph=v*L.freq+sin(u*13)*1.6+u*5;
   const a=(mix(L.a0,360-L.a0,u)+(inn?0:L.sway*k*sin(ph)))*DEG,g=sin(w+.9*sin(ph)),p=L.F(a,Math.max(1.60,y),.010),low=Math.max(0,1.50-y),eg=mix(.30,1,ease(Math.min(1,Math.min(u,1-u)*7)));
   const f=inn?.004:eg*L.out*Math.sin(Math.min(1,v*1.35)*Math.PI/2)*(1-.30*v*v*v)+eg*L.wave*k*(.55+.45*g+.40*sin(ph*1.0+w*.5));
   return{x:p[0]+sin(a)*f,y,z:p[2]+cos(a)*f*(cos(a)<0?.9:.5)-low*(cos(a)<-.2?.10:.55),g,s:sin(ph)}};
  const N=q>1?L.n*5:q?14:7,M=q>1?14:q?6:3;
  sheet((u,v)=>{const p=at(u,v);return[p.x,p.y,p.z]},N,M,(u,v)=>{const p=at(u,v),k=clamp(.5+.38*p.g+.30*p.s*Math.min(1,v*3),0,1);return '#'+(k<.5?cc.copy(dk).lerp(md,k*2):cc.copy(md).lerp(lt,k*2-1)).getHexString()},{wrap:false,out:[0,0,-1]});
  if(q)sheet((u,v)=>{const p=at(u,v,1);return[p.x,p.y,p.z]},q>1?18:8,q>1?6:3,shade(o.hair,L.dk),{wrap:false,out:[0,0,1]});
  if(q>1)for(let i=0;i<L.free;i++){const t=(i+.5)/L.free,P=[],v0=.12+rnd()*.1,m=8,am=L.curl;for(let j=0;j<=m;j++){const v=v0+(1.05-v0)*j/m,p=at(t,Math.min(1,v)),a=mix(L.a0,360-L.a0,t)*DEG,h=v*L.freq*1.25+i*2.1;P.push([p.x+sin(a)*.004+cos(a)*cos(h)*am,p.y-(v>1?.025:0),p.z+cos(a)*.004-sin(a)*cos(h)*am+sin(h)*am*.6*cos(a)])}strand(P,.010,L.r,.006,i%3?o.hair:shade(o.hair,L.lt),5)}}
 /* short hair: a cap that follows the head, with a parting and rough edge */
 /* short hair: a hairline that goes back at the temples, comes down in front of the ears, over them and low into the neck; cut shorter
    at the edge, strands lighter and darker, and lifted a little over the forehead when there is no hat on it */
 const LINE=[[0,1.753],[22,1.764],[42,1.757],[53,1.715],[62,1.628],[74,1.622],[84,1.690],[106,1.684],[122,1.600],[150,1.566],[180,1.560]],LINE0=[[0,1.753],[42,1.757],[60,1.630],[86,1.690],[122,1.600],[180,1.560]];
 function crop(o,F,q){const c=o.hair;if(!o.hero){const H=q?LINE:LINE0,N=H.length-1,Q=[...H,...H.slice(1,N).reverse().map(([a,y])=>[360-a,y])],n=Q.length,m=q?4:3,up=!q?.014:o.hat||o.flat?0:o.fem?.004:.016,fade=o.fem?c:'#'+new THREE.Color(c).lerp(new THREE.Color(o.skin),.38).getHexString();
   sheet((u,v)=>{const i=Math.round(u*n)%n,ad=Q[i][0],e=o.fem&&Math.abs(180-ad)>95?Math.max(Q[i][1],1.688):Q[i][1],a=ad*DEG,b=v*Math.PI/2,fr=Math.max(0,cos(a)),T=1.858+up*(.4+fr*(1+.5*sin(a+.6))),y=e+(T-e)*sin(b),p=F(a,clamp(y,e,1.70),(v?(q?.013:.021)+up*.35*fr:q?.006:.012)+(i%2?.002:0)),r=y<1.70?1:Math.pow(Math.max(0,1-Math.pow((y-1.70)/(T-1.70),2)),.5);return[p[0]*r,y,-.011*(1-r)+p[2]*r]},n,m,(u,v)=>v<.01?fade:(Math.round(u*n)%2?shade(c,1.07):c));return}
  const n=q>1?14:10;sheet((u,v)=>{const a=u*TAU,f=(1+cos(a))/2,e=mix(1.562,1.752+.006*sin(a*7),Math.pow(f,.72)),b=v*Math.PI/2,y=e+(1.858-e)*sin(b),p=F(a,clamp(y,e,1.70),.010),r=y<1.70?1:Math.pow(Math.max(0,1-Math.pow((y-1.70)/.158,2)),.5);return[p[0]*r,y,-.011*(1-r)+p[2]*r]},q?n:8,q>1?5:q?3:2,c)}

 /* long hair of other people: straight, a bob, or dreadlocks */
 const LOCK=(o,F)=>o.style==='bob'?{F,a0:58,side:.25,back:.27,n:7,wave:.010,freq:5,sway:2,out:.022,free:0,curl:0,r:.01,dk:.74,lt:1.15}:o.style==='dreads'?{F,a0:66,side:.36,back:.42,n:11,wave:.040,freq:4,sway:3,out:.040,free:0,curl:0,r:.01,dk:.45,lt:1.25}:{F,a0:64,side:.34,back:.44,n:7,wave:.014,freq:6,sway:2,out:.018,free:5,curl:.006,r:.014,dk:.74,lt:1.15};
 function hairTop(o,F,q){const c=o.hair,st=o.style;if(!c)return;
  if(st==='bald'){sheet((u,v)=>F(mix(66,294,u)*DEG,mix(1.580,1.725,v),[.010,.016,.001][Math.round(v*2)]),q?10:6,2,c,{wrap:false,out:[0,0,-1]});return}
  if(st==='afro'){sheet((u,v)=>{const a=u*TAU,f=(1+cos(a))/2,e=mix(1.575,1.755,Math.pow(f,.7)),b=v*Math.PI/2,y=e+(1.925-e)*sin(b),p=F(a,clamp(y,e,1.70),.012+.062*sin(Math.min(1,v*2.4)*Math.PI/2)),r=y<1.74?1:Math.sqrt(Math.max(0,1-Math.pow((y-1.74)/.185,2)));return[p[0]*r,y,-.011*(1-r)+p[2]*r]},q?12:8,q?5:3,c);return}
  crop(o,o.hat==='tricorn'?(a,y,d)=>F(a,y,(d||0)*.5):F,q);
  if(st==='bun'&&o.hat!=='cap')ball(0,1.795,-.140,.052,.050,.046,shade(c,.92),q?8:5);
  /* hair combed back: strands lying over the sides and nape toward the tie (2.29) */
  if((st==='pony'||st==='braids')&&q)sheet((u,v)=>{const a=mix(88,272,u)*DEG,bk=(1-cos(a))/2,lo=mix(1.655,1.572,ease(clamp(bk*1.6-.55,0,1))),y=mix(lo,1.745,v);return F(a,y,[.010,.021,.012][Math.round(v*2)]+(Math.round(u*14)%2?.003:0))},14,2,(u,v)=>shade(c,Math.round(u*14)%2?1.10:.96),{wrap:false,out:[0,0,-1]});
  if(st==='pony'){strand(q?[[0,1.728,-.126],[.002,1.738,-.158],[.005,1.722,-.192],[.009,1.665,-.212],[.010,1.595,-.208],[.004,1.525,-.190],[0,1.470,-.176]]:[[0,1.745,-.128],[.004,1.735,-.185],[.010,1.62,-.205],[0,1.49,-.170]],.024,.036,.008,shade(c,1.04),q?7:4);if(q){strand([[-.024,1.700,-.190],[-.014,1.640,-.236],[-.006,1.560,-.226],[-.004,1.500,-.196]],.008,.013,.004,shade(c,1.12),4);if(!o.hat)ball(0,1.764,-.074,.074,.056,.066,c,8);ball(0,1.736,-.150,.030,.030,.014,o.tieC||'#d8485a',6)}}
  if(st==='braids')for(const s of [-1,1]){const P=[[s*.120,1.64,-.03],[s*.140,1.56,.02],[s*.125,1.46,.085],[s*.110,1.36,.125]];strand(P,q?.013:.020,q?.013:.020,.010,shade(c,.92),q?4:3);
   if(q)for(let k=0;k<8;k++){const t=k/7*2.9,m=Math.min(2,Math.floor(t)),f=t-m,w=mix(.023,.015,k/7);ball(mix(P[m][0],P[m+1][0],f),mix(P[m][1],P[m+1][1],f),mix(P[m][2],P[m+1][2],f),w,.021,w,k===7?o.tieC||'#d8485a':shade(c,k%2?1.14:.98),4)}}
  if(st==='quiff'&&!o.hat)ball(.010,1.838,.050,.088,.034,.064,c,q?8:5)}
 /* the straps of a backpack, down over the chest */
 const straps=(Z,c)=>{for(const s of [-1,1])sheet((u,v)=>{const y=mix(1.06,1.452,v);return Z(s*mix(mix(54,30,Math.min(1,v*2)),42,Math.max(0,v*2-1))*DEG+(u-.5)*.22,y,.030)},1,5,shade(c,.7),{fine:1,wrap:false,out:[0,.2,1]})};
 /* things people carry and wear */
 function extras(o,T,F,ak,q){const X=o.x||[],Z=shape(T),has=k=>X.includes(k),n=q?6:4;
  if(has('camera')){to('body');if(q){const P=[];for(let i=0;i<=10;i++){const a=i/10*TAU,y=1.445-.24*Math.pow((1+cos(a))/2,1.5);P.push(Z(a,y,.018))}strand(P,.006,.006,.006,'#1b1a1f',3)}const z=Z(0,1.17)[2]+.045;box(.12,.08,.055,'#26252b',0,1.17,z);ball(0,1.168,z+.040,.028,.028,.030,'#4a4a55',n)}
  if(has('sling')){to('body');const c=o.bagC||'#c4562a',P=[];for(let i=0;i<=8;i++){const a=(-50+i*45)*DEG,k=(1-cos((a+50*DEG)))/2;P.push(Z(a,mix(1.40,1.0,k),.020))}if(q)strand(P,.012,.012,.012,shade(c,.7),3);const p=Z(110*DEG,.98,.05);box(.10,.19,.22,c,p[0]+.02,.94,p[2]+.04)}
  if(has('towel')){to('body');const c=o.towelC||'#2fa3c8',Y=[1.12,1.30,1.41,1.462,1.41,1.30,1.10];for(let g=0;g<6;g++)sheet((u,v)=>{const j=g+Math.round(v),a=(j<3?mix(26,52,u):j===3?90:mix(154,128,u))*DEG,x=mix(.075,.165,u),p=Z(a,Math.min(1.42,Y[j]),.030);return[x,Y[j]-(j===3?u*.02:0),j===3?0:p[2]]},1,1,g%2?'#f4efe4':c,{wrap:false,out:g<2?[.2,.2,1]:g>3?[.2,.2,-1]:[.2,1,0]})}
  if(has('phone')){to('el0');box(.062,.012,.115,'#15131a',0,-.605,.055);box(.052,.004,.100,'#bfe6ff',0,-.612,.055)}
  if(has('beer')){to('el0');strand([[0,-.590,-.045],[0,-.590,.055],[0,-.590,.075],[0,-.590,.125]],.027,.027,.010,o.drinkC||'#7a4a14',q?6:4)}
  if(has('coconut')){to('el0');ball(0,-.600,.045,.068,.068,.062,'#6fae3a',q?8:5);strand([[0,-.585,.09],[.02,-.56,.17]],.006,.006,.006,'#ff5a7a',3)}
  if(has('phones')){to('hat');for(const s of [-1,1])ball(s*.142,1.655,-.006,.026,.044,.040,o.gearC||'#e8372c',n);strand([[-.146,1.68,-.006],[-.130,1.80,-.006],[-.070,1.872,-.008],[.0,1.892,-.008],[.070,1.872,-.008],[.130,1.80,-.006],[.146,1.68,-.006]],.012,.012,.012,'#26252b',3)}
  if(has('mask')){to('hat');const c=o.gearC||'#2fa3c8';band(F,1.762,1.782,'#1b1a1f',null,null,q?10:6,.012);for(const s of [-1,1])ball(s*.045,1.785,.128,.048,.034,.022,'#bfe6f2',n);strand([[.150,1.62,.02],[.158,1.76,-.01],[.150,1.93,-.03]],.012,.012,.012,c,4)}
  if(has('flower')){to('head');for(let i=0;i<5;i++){const a=i/5*TAU;ball(.136+.008,1.715+sin(a)*.026,.045+cos(a)*.026,.008,.019,.019,o.flowerC||'#ff6fa8',4)}ball(.152,1.715,.045,.008,.010,.010,'#f6d34a',4)}
  if(has('glasses')&&q){to('head');for(const s of [-1,1]){const P=[];for(let i=0;i<=8;i++){const a=i/8*TAU;P.push(F((s*22+cos(a)*9)*DEG,1.672+sin(a)*.019,.012))}strand(P,.0032,.0032,.0032,'#2a2420',3)}band(F,1.676,1.681,'#2a2420',-96,96,8,.011)}
  if(has('zinc')){to('head');const z=F(0,1.640)[2];ball(0,1.640,z+.012,.0165,.024,.016,'#ffffff',q?6:4)}
  if(has('socks'))for(const i of [0,1]){to('knee'+i);const H=shape(fat(SHIN,bodyOf(o).leg),.004);skin(H,'#f4f1ea',q?7:5,-.868,-.690);if(q)band(H,-.712,-.700,'#c23a2c',null,null,7)}
  if(has('sleeves')){for(const i of [0,1]){to('el'+i);const E=shape(fat(FORE,ak));skin(E,'#26262c',q?7:5,-.575,-.25,.008);for(const y of [-.34,-.42,-.50])band(E,y,y+.024,'#d8d8d8',null,null,q?7:5,.011)}}
  if(has('watch')){to('el1');band(shape(fat(FORE,ak)),-.508,-.482,'#1b1a1f',null,null,q?8:5,.007)}
  if(has('vest')){to('body');const c=o.vestC||'#d8f52a';skin(Z,c,q?10:8,.955,1.375,.030);for(const s of [-1,1])for(const f of [0,180])band(Z,1.36,1.462,c,(f?180-s*38:s*38)-15,(f?180-s*38:s*38)+15,2,.028);for(const y of [1.06,1.225])band(Z,y,y+.045,'#e8e6dc',null,null,q?10:8,.034);if(q)band(Z,.96,1.37,shade(c,.5),-2,2,1,.036)}
  if(has('belt')){to('body');band(Z,.950,1.000,'#141318',null,null,q?10:8,.024);if(q)patch(Z,[[-11,.955],[11,.955],[11,.996],[-11,.996]],'#c9ccd2',.030)}
  if(o.badgeC){to('body');spot(Z,34,1.325,11,.030,o.badgeC,q?6:4,has('vest')?.036:.020)}
  if(has('chain')){to('body');const P=[];for(let i=0;i<=8;i++){const a=i/8*TAU;P.push(Z(a,1.448-.09*Math.pow((1+cos(a))/2,1.5),.016))}strand(P,.007,.007,.007,'#f2c230',3)}
  if(has('ink')&&q){for(const [k,R] of [['arm0',ARM],['el0',FORE]]){to(k);const E=shape(fat(R,ak)),y=k==='arm0'?-.13:-.38;band(E,y-.05,y-.036,'#2a2a34',null,null,7);teeth(E,y-.030,y+.020,'#2a2a34',0,360,6);band(E,y+.026,y+.040,'#2a2a34',null,null,7)}}
  if(has('tan')){/* the T-shirt he should not have taken off: a pale shape where it was */to('body');const c=shade('#f7dcc6',1);skin(Z,c,q?10:8,.93,1.335,q?.002:.007);if(q)for(const s of [-1,1])for(const f of [0,180])band(Z,1.32,1.43,c,(f?180-s*38:s*38)-13,(f?180-s*38:s*38)+13,2)}}
 /* a figure for the crowd: the same person in about a fifth of the triangles */
 function lite(o){G={};o.skin=sun(o.skin,.83);o.hair=sun(o.hair,.86);const Bd=bodyOf(o),T=Bd.tor,ak=(o.ak=Bd.arm),lk=Bd.leg,S=o.skin,F=shape(FACE[o.fem?'f':'m']),k=o.topKind,c=o.top,b=o.bottomKind,Z=shape(T);
  const tube=(R,Y,n,col,d,cap)=>sheet((u,v)=>{const y=Y[Math.round(v*(Y.length-1))];return cap&&v===1?[0,y,0]:R(u*TAU,y,d)},n,Y.length-1,col);
  to('body');const full=['shirt','polo','tee','long','rash'].includes(k),half=['tank','jersey','dress','swim'].includes(k),lo=o.bottomKind==='skirt'?.985:k==='swim'||k==='dress'?.93:.915;
  const kd=KIND[k]||0;if(full){cloth(kd,c);tube(Z,[lo,1.0,1.10,1.26,1.385,1.447,1.470],10,c,.012);cloth();tube(Z,[1.455,1.545],6,S)}
  else{tube(Z,half?[1.26,1.385,1.447,1.475,1.545]:[.92,1.0,1.10,1.26,1.385,1.447,1.475,1.545],8,S);if(half){cloth(kd,c);tube(Z,[lo,1.0,1.10,1.26,1.335],10,c,.012);for(const s of [-1,1])for(const f of [0,180])band(Z,1.32,1.425,c,(f?180-s*36:s*36)-12,(f?180-s*36:s*36)+12,1,.012);cloth()}
   if(k==='bikini'){cloth(kd,c);tube(Z,[1.232,1.305],8,c,.006);cloth();for(const s of [-1,1])band(Z,1.30,1.41,c,s*30-5,s*30+5,1)}}
  if(o.trim&&(half||k==='polo'))band(Z,k==='polo'?1.42:.95,k==='polo'?1.462:1.0,o.trim,null,null,8,.016);
  if(o.print&&full)for(const [a,y] of [[35,1.30],[-40,1.12],[150,1.25],[215,1.08],[90,1.08],[-100,1.28]])spot(Z,a,y,15,.034,o.print,5,.017);
  if(k==='jersey')patch(Z,[[-14,1.16],[14,1.16],[14,1.29],[-14,1.29]],o.trim||'#f4efe4',.014);
  const clad=b&&b!=='none',pc=clad?o.bottom:k==='bikini'?o.bottom||c:k==='swim'?c:S;tube(shape(Bd.pel),[.83,.87,.95],8,pc,clad?.016:.005);if(clad)band(Z,.93,.985,o.bottom,null,null,8,full?.004:.013);
  const flare=(y0,y1,r0,r1,col)=>sheet((u,v)=>{const a=u*TAU,e=mix(r1,r0,v);return[sin(a)*e*1.12,mix(y1,y0,v),cos(a)*e*.86]},9,2,col);
  if(b==='skirt')flare(.99,.56,.155,.245,o.bottom);if(b==='sarong')flare(.99,.24,.155,.215,o.bottom);if(k==='dress'){cloth(kd,c);flare(1.02,.50,.140,.255,c);cloth()}
  for(const i of [0,1]){to('leg'+i);const L=shape(fat(THIGH,lk)),long=b==='pants'||b==='long',e=b==='trunks'?-.17:-.31;if(long)tube(L,[-.475,-.42,-.24,-.03,.05],6,o.bottom,.012);else{const sh=b==='shorts'||b==='trunks';tube(L,sh?[-.475,-.42,e+.03]:[-.475,-.42,-.24,-.03,.05],6,S);if(sh){if(b==='trunks')cloth(6,o.bottom);tube(L,[e,-.03,.05],6,o.bottom,.024);cloth()}}
   to('knee'+i);tube(shape(fat(SHIN,lk)),[-.875,-.76,-.55,-.44,-.388],6,long?o.bottom:S,long?.012:0);const fc=long&&!o.bare?'#2a2226':S,w=.045*lk+.004;sheet((u,v)=>{const a=u*TAU,j=Math.round(v*2),z=[-.055,.05,.16][j],r=[.7,1.05,.5][j],h=[.05,.042,.014][j];return[sin(a)*w*r,-.892+h*.5+cos(a)*h*.55,z]},5,2,fc);if(!long&&!o.bare)box(w*2.3,.016,.225,o.sole||'#3a2a20',0,-.900,.052)
   to('arm'+i);const A=shape(fat(ARM,ak)),ls=k==='long'||k==='rash';if(ls||full){cloth(kd,c,1);tube(A,ls?[-.303,-.20,-.05,.012,.024]:[-.19,-.05,.012,.024],7,c,.013,1);cloth()}if(!ls)tube(A,full?[-.303,-.255,-.16]:[-.303,-.20,-.05,.012,.021],6,S,0,!full);
   to('el'+i);const E=shape(fat(FORE,ak));if(ls){cloth(kd,c,1);tube(E,[-.49,-.34,-.24],6,c,.011);cloth();tube(E,[-.643,-.59,-.47],5,S)}else tube(E,[-.643,-.59,-.51,-.34,-.24],5,S)}
  if(o.pack){to('body');box(.29,.40,.15,o.pack,0,1.19,-.20);straps(Z,o.pack)}
  to('head');tube(F,[1.500,1.535,1.63,1.73,1.80,1.836],8,S);const dk='#1b1622';
  if(o.shades){for(const s of [-1,1])patch(F,[[s*7,1.690],[s*38,1.692],[s*36,1.660],[s*10,1.658]],'#15131a',.013)}else for(const s of [-1,1]){spot(F,s*22,1.672,6,.011,dk,4,.004);patch(F,[[s*10,1.711],[s*32,1.706],[s*31,1.713],[s*10,1.721]],shade(o.hair||'#2a1e18',.8),.004)}
  patch(F,[[-9,1.612],[9,1.612],[0,1.680]],shade(S,.90),.012);patch(F,[[-15,1.580],[15,1.580],[8,1.566],[-8,1.566]],o.lip||(o.fem?'#c05a55':shade(S,.68)),.004);
  if(o.beard){to('head');patch(F,[[-40,1.60],[-16,1.592],[16,1.592],[40,1.60],[34,1.530],[0,1.508],[-34,1.530]],o.beard,.010)}if(o.tache)patch(F,[[-20,1.588],[0,1.604],[20,1.588],[0,1.594]],o.tache,.010);
  if(o.long)locks(o,LOCK(o,F),0);hairTop(o,F,0);if(o.hat&&HATS[o.hat]){to('hat');HATS[o.hat](o,F,0)}extras(o,T,F,ak,0);
  const R=G;G=null;return R}

 /* ---- hats ---- */
 /* a brim: a flat ring, w wide, its edge dy lower, both sides */
 const brim=(F,e,w,dy,c,n,d)=>sheet((u,v)=>{const a=u*TAU,j=Math.round(v*2),p=F(a,e,(d||.010)),l=Math.hypot(p[0],p[2])||1,o=j===1?w(a):0;return[p[0]*(1+o/l),e+[.008,dy(a),-.004][j],p[2]*(1+o/l)]},n,2,c);
 const dome=(F,ef,top,d,c,n,m,pw)=>sheet((u,v)=>{const a=u*TAU,e=ef(a),b=v*Math.PI/2,p=F(a,e,d),r=v===1?.01:Math.pow(cos(b),pw||.72);return[p[0]*r,e+(top-e)*sin(b),-.012*(1-r)+p[2]*r]},n,m,c);
 const HATS={
  /* a scarf tied round the head: printed cloth, a rolled edge, a knot and two tails at the back */
  bandana(o,F,q){const c=o.hatC||'#151318',ef=a=>1.738-.070*Math.pow((1-cos(a))/2,1.2),S=(a,y,l)=>{const e=ef(a),b=Math.asin(clamp((y-e)/(1.862-e),0,1)),p=F(a,e,.017+(l||0)),r=Math.pow(Math.max(.02,cos(b)),.72);return[p[0]*r,y+(l||0)*sin(b),-.012*(1-r)+p[2]*r]};
   dome(F,ef,1.862,.017,c,q>1?16:10,q>1?5:3);
   if(q>1){const K=o.hero?['#f0953f','#7c2016','#f6c46a','#a82a18']:[shade(c,1.35),shade(c,.6)];seed=11;for(let i=0;i<30;i++){const a=i*137.5%360,y=1.752+rnd()*.075-.045*(1-cos(a*DEG))/2,w=5+rnd()*8,h=.005+rnd()*.007,t=(rnd()-.5)*2.6;patch(S,[[a-w,y-h*t],[a-w*.3,y+h],[a+w*.5,y+h*(.6+t*.4)],[a+w,y+h*t],[a+w*.2,y-h*.9]],K[i%K.length],.003)}}
   sheet((u,v)=>{const a=u*TAU,b=v*TAU,p=F(a,ef(a),.018+cos(b)*.007);return[p[0],ef(a)+sin(b)*.011,p[2]]},q>1?16:8,4,shade(c,.78));
   ball(0,1.655,-.160,.034,.026,.024,shade(c,.85),6);for(const s of [-1,1])sheet((u,v)=>{const w=mix(.012,.030,v)*(v===1?.55:1),a=u*TAU;return[s*(.012+v*.040)+cos(a)*w,1.650-v*.150,-.168-.030*sin(v*2.4)+sin(a)*.006]},5,4,s>0?c:shade(c,.85))},
  /* Tox's hat: soft worn leather, the brim rolled up in front and behind, a long point drooping at each side */
  tricorn(o,F,q){const c=o.hatC||'#1b1622',d=shade(c,.62),l=shade(c,1.18),e0=1.752,tilt=(x,y,z)=>[x,y+x*.13-z*.06,z];
   const R=a=>F(a,e0,.013);sheet((u,v)=>{const a=u*TAU,b=v*Math.PI/2,p=R(a),r=v===1?.01:Math.pow(cos(b),.6);return tilt(p[0]*r,e0+(1.905-e0)*sin(b)+.010*sin(a*3+1)*v,-.012+(p[2]+.012)*r)},14,5,c);
   const pk=(a,m,w)=>{let x=Math.abs(((a-m)%TAU+TAU+Math.PI)%TAU-Math.PI);return Math.exp(-x*x/(w*w))},brim=(a,v,in_)=>{const k=Math.max(pk(a,82*DEG,.42),pk(a,-82*DEG,.42),pk(a,Math.PI,.36)*.6),p=R(a),rl=Math.hypot(p[0],p[2])||1,out=mix(.055,.185,k)*Math.pow(v,mix(1.6,.9,k)),up=mix(.135,.040,k)*Math.pow(v,1.25)-(k>.5?.030*v*v*(k-.5)*2:0),t=in_?-.012*(1-k*.4):.004;
     return tilt(p[0]+p[0]/rl*(out+t),e0+up+(in_?.010:0)+.006*sin(a*5)*v,p[2]+p[2]/rl*(out+t))};
   const cl=(u,v)=>{const n=sin(u*41+v*7)+sin(u*23-v*11+2);return n>1.05?d:n<-1.15?l:c};
   sheet((u,v)=>{const w=v*6,j=Math.round(w),a=u*TAU;return j<=3?brim(a,j/3,false):brim(a,(6-j)/3,true)},32,6,cl);
   seed=5;const S=(a,y,li)=>brim(a,clamp(y,0,1),false).map((x,i)=>i===1?x:x*(1+(li||0)*3));for(let i=0;i<26;i++){const a=i*137.5%360,y=.25+rnd()*.6,w=2.5+rnd()*4;patch(S,[[a-w,y],[a,y+.10+rnd()*.06],[a+w,y+.03],[a+w*.3,y-.10]],i%3?d:l,.003)}},
  straw(o,F,q){const c=o.hatC&&o.hat==='straw'?o.hatC:'#e3c27a',b=o.brimC||shade(c,.92),bd=o.bandC||'#c8322b',e=1.762,n=q>1?18:10;
   sheet((u,v)=>{const a=u*TAU,j=Math.round(v*4),p=F(a,e,.012),y=[0,.055,.105,.128,.118][j],r=[1.02,.98,.90,.62,.02][j];return[p[0]*r,e+y*(j===4?1-.10*Math.abs(sin(a)):1),-.012+(p[2]+.012)*r]},n,4,c);
   band((a,y,l)=>{const p=F(a,e,.013+(l||0));return[p[0]*(1.02-(y-e)*.9),y,p[2]*(1.02-(y-e)*.9)]},e+.004,e+.036,bd,null,null,n);
   sheet((u,v)=>{const a=u*TAU,j=Math.round(v*4),k=[0,.6,1,1,.0][j]*1,p=F(a,e,.010),l=Math.hypot(p[0],p[2])||1,w=.155*k,dn=-.020*k*k*(1+.8*cos(2*a))+(j===3?.010:j===4?.010:0);return[p[0]+p[0]/l*w,e+.002+dn,p[2]+p[2]/l*w]},n,4,q>1?(u,v)=>(Math.round(u*n*2)+Math.round(v*4))%2?b:shade(b,.93):b)},
  sunhat(o,F,q){const c=o.hatC||'#f4efe4',e=1.768,n=q?14:8;dome(F,()=>e,1.890,.012,c,n,q?4:2,.5);band((a,y,l)=>F(a,e,.013+(l||0)).map((x,i)=>i===1?y:x*(1-(y-e)*.4)),e+.004,e+.036,o.bandC||'#e8372c',null,null,n);
   brim(F,e,a=>.215+.015*sin(a*2),a=>-.030+.026*sin(a*3+1),c,q?18:9)},
  cap(o,F,q){const c=o.hatC||'#2f5fa8',n=q?12:8,A=o.hatBack?Math.PI:0;dome(F,()=>1.745,1.868,.013,c,n,q?4:2,.6);
   sheet((u,v)=>{const a=mix(-52,52,u)*DEG,j=Math.round(v*2),p=F(a+A,1.746,.010),l=j===1?.110*Math.pow(cos((u-.5)*Math.PI*.92),.45):0;return[p[0]+sin(A)*l,1.752-[0,.022,.012][j]-(j===1?.012*Math.pow(2*u-1,2):0),p[2]+cos(A)*l]},q?6:4,2,o.peakC||shade(c,.86),{wrap:false,out:[0,1,0]});
   sheet((u,v)=>{const a=mix(-52,52,u)*DEG,p=F(a+A,1.746,.010),l=v?.110*Math.pow(cos((u-.5)*Math.PI*.92),.45):0;return[p[0]+sin(A)*l,1.738-(v?.012+.012*Math.pow(2*u-1,2):0),p[2]+cos(A)*l]},q?6:4,1,shade(c,.6),{fine:1,wrap:false,out:[0,-1,0]});
   if(q&&o.badge)spot((a,y,l)=>F(a,1.745,.020+(l||0)-(y-1.745)*.10).map((x,i)=>i===1?y:x),o.hatBack?180:0,1.785,11,.022,o.badge,6,.006)},
  bucket(o,F,q){const c=o.hatC||'#e8e2d4',e=1.760,n=q?12:8;dome(F,()=>e,1.868,.014,c,n,q?4:2,.35);brim(F,e,()=>.070,()=>-.052,shade(c,.93),n,.012)},
  scarf(o,F,q){const c=o.hatC||'#f6d34a',n=q?12:8;dome(F,a=>1.735-.05*(1-cos(a))/2,1.862,.017,c,n,q?4:2);
   sheet((u,v)=>{const a=mix(52,308,u)*DEG,y=mix(1.780,1.455,v),p=F(a,Math.max(1.60,y),.018+.030*v*v+.004*sin(u*37)*v);return[p[0],y,p[2]-.035*v*v]},q?14:7,q?5:2,(u,v)=>v>.9?shade(c,.75):c,{wrap:false,out:[0,0,-1]});sheet((u,v)=>{const a=mix(52,308,u)*DEG,y=mix(1.76,1.455,v),p=F(a,Math.max(1.60,y),.010+.030*v*v);return[p[0],y,p[2]-.035*v*v]},6,2,shade(c,.7),{fine:1,wrap:false,out:[0,0,1]})},
  /* sarongs, bracelets and mangoes, carried on the head on a rolled cloth */
  basket(o,F,q){const w='#b8863e',n=q?12:8;HATS.scarf(Object.assign({},o,{hatC:o.hatC||'#f4efe4'}),F,q);sheet((u,v)=>{const a=u*TAU,j=Math.round(v*3),r=[.02,.165,.235,.215][j];return[sin(a)*r,[1.866,1.868,1.985,1.985][j],cos(a)*r-.01]},n,3,(u,v)=>v>.6?shade(w,1.15):w);
   const C=['#e0489a','#2fa3c8','#f6d34a','#f2832c','#3aa655'];for(let i=0;i<5;i++){const a=i/5*TAU;ball(sin(a)*.115,1.998,cos(a)*.115-.01,.070,.040,.070,C[i],q?6:4)}ball(0,2.030,-.01,.075,.040,.075,'#ffb13a',q?6:4)},
  headband(o,F,q){band(F,1.728,1.760,o.hatC||'#e8372c',null,null,q?12:8,.013)}};

 /* ---- clothes ---- */
 function top(o,T,A,D,q){const k=o.topKind,c=o.top,n=q>1?16:10,S=o.skin,G2=shape(T,.012);
  if(k==='none'||!k)return;const kd=q<2&&KIND[k]||0;
  if(k==='offshoulder'){/* Shannon: a soft black top worn off the shoulders, gathered in folds */
   skin(G2,c,n,.945,1.300);
   sheet((u,v)=>{const a=u*TAU,j=Math.round(v*4),y=[1.232,1.262,1.300,1.330,1.322][j],e=[.024,.036,.034,.018,.004][j]+.005*sin(a*9+j)*(j<3?1:.3),p=shape(T)(a,y,e);return[p[0]*(1+.10*Math.abs(sin(a))),y+.006*sin(a*5)-(j<2?.010*Math.abs(sin(a)):0),p[2]]},q>1?22:12,4,(u,v)=>v>.3&&v<.7&&sin(u*TAU*9+2)>.3?shade(c,1.10):c);
   for(const i of [0,1]){to('arm'+i);const R=shape(fat(ARM,o.ak||1),.016);sheet((u,v)=>{const a=u*TAU,j=Math.round(v*4),y=[-.205,-.185,-.120,-.078,-.082][j],e=[.012,.020,.014,.004,-.010][j]+.004*sin(a*6+j*1.7)*(j<3?1:0);return R(a,y,e).map((x,m)=>m===1?y+.008*sin(a*2+1):x)},q>1?12:8,4,c)}to('body');return}
  if(k==='bikini'||k==='swim'){cloth(kd,c);if(k==='swim')skin(shape(T,.006),c,n,.93,1.300);else band(shape(T,.004),1.232,1.305,c,null,null,n);cloth();for(const s of [-1,1])band(shape(T,.004),1.295,1.41,c,s*30-4,s*30+4,1);if(o.trim&&k==='swim')band(shape(T,.008),1.06,1.10,o.trim,null,null,n);return}
  const shirt=k==='shirt'||k==='polo'||k==='tee'||k==='long'||k==='rash',open=k==='shirt'&&o.open;
  if(open){/* an unbuttoned holiday shirt: hangs open, the collar turned back */
   const op=y=>mix(15,34,clamp((y-1.0)/.40,0,1)),Y=[.905,.96,1.04,1.12,1.20,1.27,1.33,1.385,1.42,1.45];
   sheet((u,v)=>{const y=Y[Math.round(v*9)],a=mix(op(y),360-op(y),u)*DEG,e=.020+(y<1.1?.016*(1.1-y)/.2:0)+.003*sin(u*31);return shape(T)(a,Math.max(.925,y),e).map((x,m)=>m===1?y:x)},18,9,c,{wrap:false,out:[0,0,-1]});
   for(const s of [-1,1]){sheet((u,v)=>{const y=mix(1.452,1.315,v),a=s*mix(op(y)-3,op(y)+mix(26,4,v),u)*DEG;return shape(T)(a,y,.029+.006*(1-u))},2,3,shade(c,1.12),{wrap:false,out:[0,.2,1]});
    sheet((u,v)=>{const y=mix(.905,1.31,v),a=s*(op(y)+mix(-1.5,2.5,u))*DEG;return shape(T)(a,Math.max(.925,y),.026+(y<1.1?.016*(1.1-y)/.2:0)).map((x,m)=>m===1?y:x)},1,4,shade(c,.72),{wrap:false,out:[0,0,1]})}
   print(o,(a,y,l)=>shape(T)(a,Math.max(.925,y),.022+(y<1.1?.016*(1.1-y)/.2:0)+(l||0)),[48,312],q)}
  else if(k==='tank'||k==='jersey'){cloth(kd,c);skin(G2,c,n,.915,1.335);for(const s of [-1,1])for(const f of [0,180])band(G2,1.32,1.43,c,(f?180-s*38:s*38)-13,(f?180-s*38:s*38)+13,2);cloth();if(k==='jersey'){band(shape(T,.014),.918,.95,o.trim||'#f4efe4',null,null,n);patch(shape(T,.012),[[-14,1.17],[14,1.17],[14,1.28],[-14,1.28]],o.trim||'#f4efe4')}}
  else if(k==='dress'){cloth(kd,c);skin(G2,c,n,.99,1.335);for(const s of [-1,1])for(const f of [0,180])band(G2,1.32,1.43,c,(f?180-s*34:s*34)-8,(f?180-s*34:s*34)+8,2);cloth()}
  else{const lo=o.bottomKind==='skirt'?.985:k==='tee'||k==='shirt'?.905:.93;cloth(kd,c);sheet((u,v)=>{const Y=[lo,1.0,1.08,1.17,1.26,1.33,1.385,1.42,1.452],y=Y[Math.round(v*8)],a=u*TAU;return shape(T)(a,Math.max(.925,y),k==='rash'?.007:.014+(y<1.1&&k!=='polo'?.012*(1.1-y)/.2:0)).map((x,m)=>m===1?y:x)},n,8,c);
   if(k==='shirt'){band(shape(T,.020),.915,1.40,shade(c,.86),-3,3,1);for(const s of [-1,1])patch(shape(T,.018),[[s*4,1.375],[s*30,1.455],[s*42,1.43],[s*22,1.365]],shade(c,1.14),.006);print(o,(a,y,l)=>shape(T)(a,Math.max(.925,y),.016+(y<1.1?.012*(1.1-y)/.2:0)+(l||0)),[14,346],q)}
   if(k==='polo'){for(const s of [-1,1])patch(shape(T,.018),[[s*2,1.40],[s*34,1.458],[s*48,1.435],[s*20,1.38]],o.trim||shade(c,1.14),.006);band(shape(T,.016),1.32,1.40,o.trim||shade(c,.86),-3,3,1)}
   if(k==='tee')band(shape(T,.016),1.440,1.456,shade(c,.82),null,null,n);cloth()}
  if(shirt)for(const i of [0,1]){to('arm'+i);const R=shape(fat(ARM,o.ak||1),k==='rash'?.006:.013),lg=k==='long'||k==='rash',e=lg?-.27:open?-.215:-.185;cloth(kd,c,1);skinSleeve(R,c,q,e,k);cloth();if(o.print&&q>1){const P=(a,y,l)=>R(a,y,.006+(l||0));for(const [a,y] of [[70,-.05],[190,-.11],[300,-.15],[20,-.15]])flower(P,a,y,13,.022,o.print,shade(o.print,.6))}
   if(lg){to('el'+i);cloth(kd,c,1);skinSleeve(shape(fat(FORE,o.ak||1),k==='rash'?.006:.011),c,q,-.49,k,-.245);cloth()}}to('body')}
 const skinSleeve=(R,c,q,e,k,t)=>{const Y=t==null?[e,e+.01,mix(e,-.02,.35),mix(e,-.02,.7),-.02,.013,.021]:[e,mix(e,t,.3),mix(e,t,.6),t-.01,t];sheet((u,v)=>{const j=Math.round(v*(Y.length-1)),y=Y[j];return t==null&&j===Y.length-1?[0,y,0]:R(u*TAU,y,t==null&&j<2&&k!=='rash'?.008:0)},q>1?12:7,Y.length-1,(u,v)=>v<.01?shade(c,.8):c)};
 /* big hibiscus flowers printed on the cloth */
 const flower=(P,a,y,r,h,c,m)=>{for(let i=0;i<5;i++){const q=i/5*TAU+a,x=cos(q),z=sin(q);patch(P,[[a,y],[a+(x*.7-z*.42)*r,y+(z*.7+x*.42)*h],[a+x*1.08*r,y+z*1.08*h],[a+(x*.7+z*.42)*r,y+(z*.7-x*.42)*h]],c,.004)}spot(P,a,y,r*.28,h*.28,m,5,.0055)};
 const print=(o,P,lim,q)=>{if(!o.print||!q)return;const L=q>1?[[52,1.33],[80,1.16],[58,1.01],[118,1.28],[105,1.03],[150,1.12],[172,1.31],[180,.99],[208,1.14],[236,1.29],[252,1.02],[284,1.17],[304,1.34],[300,1.00]]:[[32,1.27],[42,1.05],[92,1.14],[158,1.30],[190,1.10],[225,1.28],[268,1.05],[318,1.17],[335,1.33],[340,1.00]];
  for(const [a,y] of L)if(a>lim[0]&&a<lim[1])flower(P,a,y,14,.036,o.print,shade(o.print,.62))};
 function bottom(o,Bd,T,q,lk){const k=o.bottomKind,c=o.bottom||o.skin,n=q>1?16:10,S=o.skin,P=shape(Bd.pel),W=shape(T);
  const clad=k&&k!=='none',pc=clad||o.topKind==='bikini'||o.topKind==='swim'?(k==='none'||!k?(o.topKind==='bikini'?o.bottom||o.top:o.top):c):S;
  skin(shape(Bd.pel,clad&&k!=='brief'?.014:.005),pc,n);
  if(k==='shorts'||k==='pants'||k==='trunks'||k==='skirt'||k==='sarong'){band(shape(T,.010),.925,o.high?1.03:.985,c,null,null,n,.004);band(shape(T,.014),o.high?1.005:.962,o.high?1.034:.988,shade(c,.84),null,null,n,.004)}
  else if(pc!==S)band(shape(T,.004),.925,.965,pc,null,null,n);
  if((k==='shorts'||k==='trunks')&&q>1&&(o.open||!o.topKind||o.topKind==='none'||o.topKind==='bikini'))for(const s of [-1,1])patch(shape(T,.018),[[s*1,.978],[s*4,.980],[s*7,.915],[s*4.5,.913]],'#f4efe4',.004);
  const flare=(y0,y1,r0,r1,m)=>sheet((u,v)=>{const a=u*TAU,y=mix(y1,y0,v),e=mix(r1,r0,v);return[sin(a)*e*1.12*(1+.05*sin(a*7)*(1-v)),y,cos(a)*e*.86*(1+.05*sin(a*7)*(1-v))]},n,m,c);
  if(k==='skirt')flare(.99,.56,.155,.245,3);if(k==='sarong')flare(.99,.24,.155,.215,4);if(o.topKind==='dress'){if(q<2)cloth(4,o.top);sheet((u,v)=>{const a=u*TAU,y=mix(.50,1.02,v),e=mix(.255,.140,v);return[sin(a)*e*1.1*(1+.05*sin(a*7)*(1-v)),y,cos(a)*e*.84*(1+.05*sin(a*7)*(1-v))]},n,4,o.top);cloth()}
  for(const i of [0,1]){to('leg'+i);const L=shape(fat(THIGH,lk));
   if(k==='shorts'||k==='trunks'){const e=k==='trunks'?-.17:o.high?-.20:-.31;skin(L,S,q>1?10:7,-.475,Math.min(-.1,e+.06));if(q<2&&k==='trunks')cloth(6,c);sheet((u,v)=>{const Y=[e,e+.012,mix(e,.03,.33),mix(e,.03,.66),.03,.055],j=Math.round(v*5);return L(u*TAU,Math.min(.05,Y[j]),[.026,.028,.022,.016,.014,.004][j]).map((x,m)=>m===1?Y[j]:x)},q>1?12:8,5,(u,v)=>v<.01?shade(c,.78):c);cloth();
    if(o.flowers&&q>1)for(const [a,y] of [[i?60:-60,-.10],[i?100:-100,-.23],[i?20:-20,-.21],[180,-.16]])flower((a2,y2,l)=>L(a2,y2,.024+(l||0)),a,y,15,.034,o.flowers,shade(o.flowers,.6))}
   else if(k==='pants')skin(shape(fat(THIGH,lk),.012),c,q>1?10:7);else skin(L,S,q>1?10:7);
   to('knee'+i);const H=shape(fat(SHIN,lk),k==='pants'?.012:0);if(k==='pants'){skin(H,c,q>1?10:7);band(H,-.862,-.835,shade(c,.8),null,null,8)}else skin(H,S,q>1?10:7);
   foot(o,q,lk)}to('body')}
 /* feet in flip-flops (or bare, or shoes) */
 function foot(o,q,lk){const S=o.skin,w=.040*lk+.006,sh=o.shoes||(o.bottomKind==='pants'&&!o.bare?'#2a2226':null),F=(u,v)=>{const j=Math.round(v*5),z=[-.052,-.045,0,.075,.130,.158][j],r=[.35,.8,.9,1.08,.95,.45][j],h=[.030,.050,.052,.036,.022,.014][j],a=u*TAU;return[sin(a)*w*r,-.886+h*.5+cos(a)*h*.5*(cos(a)<0?.9:1),z]};
  sheet(F,8,5,sh||S);if(!o.bare){const c=sh?shade(sh,.5):(o.sole||'#3a2a20');sheet((u,v)=>{const a=u*TAU,j=Math.round(v*3),r=[.02,1,1,.02][j];return[sin(a)*w*1.16*r,[-.908,-.908,-.888,-.888][j],.052+cos(a)*.118*r]},q>1?12:8,3,c);
   if(!sh&&q>1){const st=o.strap||'#c8322b';for(const s of [-1,1])strand([[s*w*.95,-.878,.030],[s*w*.62,-.846,.070],[0,-.857,.118]],.007,.008,.007,st,4)}}}

 /* ---- the two of them ---- */
 /* Tox's tattoos: a Polynesian sleeve down his right arm and over that side of his chest. The pattern is our own, not a copy */
 function tattoo(c,T,ak,chest,skinC){const m=shade(skinC,.62);to('arm0');const R=shape(fat(ARM,ak));band(R,-.250,-.236,c);teeth(R,-.236,-.205,c,0,360,9);band(R,-.200,-.190,c);band(R,-.186,-.150,m);teeth(R,-.186,-.150,c,0,360,8,.0055);band(R,-.146,-.138,c);
  for(let i=0;i<6;i++)patch(R,[[i*60+4,-.132],[i*60+30,-.100],[i*60+56,-.132],[i*60+30,-.116]],c);band(R,-.096,-.086,c);teeth(R,-.050,-.082,c,0,360,8);band(R,-.047,-.040,c);
  spot(R,-90,-.004,34,.024,m,8);spot(R,-90,-.004,22,.016,c,8,.0055);
  to('el0');const E=shape(fat(FORE,ak));band(E,-.300,-.288,c);teeth(E,-.334,-.304,c,0,360,9);band(E,-.346,-.338,c);for(let i=0;i<7;i++)patch(E,[[i*51.4+3,-.352],[i*51.4+48,-.352],[i*51.4+48,-.366],[i*51.4+18,-.366],[i*51.4+18,-.384],[i*51.4+3,-.384]],c);
  band(E,-.398,-.390,c);teeth(E,-.402,-.436,c,0,360,8);band(E,-.450,-.440,c);teeth(E,-.482,-.456,c,0,360,8);band(E,-.496,-.486,c);to('body');
  if(chest){const S=shape(T);/* the big half-circle over the chest, in rings */
   const arc=(r0,r1,cc,l)=>{const n=12,a0=-44,y0=1.285;for(let i=0;i<n;i++){const p=i/n*TAU,q=(i+1)/n*TAU,f=(r,t)=>[a0+cos(t)*r*560*.9,y0+sin(t)*r];patch(S,[f(r0,p),f(r1,p),f(r1,q),f(r0,q)],cc,l)}};
   arc(.074,.085,c,.004);arc(.052,.072,m,.0035);arc(.040,.050,c,.004);arc(.001,.030,m,.0035);for(let i=0;i<10;i++){const p=(i+.5)/10*TAU,f=(r,t)=>[-44+cos(t)*r*504,1.285+sin(t)*r];patch(S,[f(.053,p-.22),f(.071,p),f(.053,p+.22)],c,.0055)}for(let i=0;i<5;i++){const y=1.268+i*.009;patch(S,[[-54,y],[-44,y+.008],[-34,y],[-44,y+.004]],c,.006)}
   band(S,1.383,1.394,c,-86,-22,5);teeth(S,1.398,1.422,c,-86,-24,6)}}
 function build(o,q){G={};o.skin=sun(o.skin,.83);o.hair=sun(o.hair,.86);const fem=!!o.fem,Bd=bodyOf(o),T=Bd.tor,ak=(o.ak=Bd.arm),lk=Bd.leg,S=o.skin,F=shape(FACE[fem?'f':'m']);
  const cov=q<2&&['shirt','polo','tee','long','rash'].includes(o.topKind)&&!o.open,half=q<2&&['tank','jersey','dress','swim'].includes(o.topKind),slv=q<2&&(o.topKind==='long'||o.topKind==='rash');
  to('body');cov?skin(shape(T),S,8,1.40,1.56):half?skin(shape(T),S,10,1.24,1.56):skin(shape(T),S,q>1?16:10);
  if(q>1&&(!o.topKind||o.topKind==='none'||o.open)&&!fem){const Z=shape(T),d=shade(S,.82);band(Z,1.225,1.231,d,-62,-10,4,.002);band(Z,1.225,1.231,d,10,62,4,.002);band(Z,1.03,1.21,d,-1.6,1.6,2,.002);for(const y of [1.07,1.12])band(Z,y,y+.005,d,-22,22,3,.002);spot(Z,0,1.02,2.5,.006,shade(S,.6),5,.002)}
  for(const i of [0,1]){to('arm'+i);if(!slv)cov?skin(shape(fat(ARM,ak)),S,7,-.303,-.16):skin(shape(fat(ARM,ak)),S,q>1?10:7);to('el'+i);slv?skin(shape(fat(FORE,ak)),S,7,-.643,-.47):skin(shape(fat(FORE,ak)),S,q>1?10:7);const s=i?-1:1;if(q){/* thumb */strand([[s*.020*ak,-.535,.030],[s*.024*ak,-.565,.052],[s*.016*ak,-.592,.058]],.012*ak,.012*ak,.007,S,4)}}
  to('body');bottom(o,Bd,T,q,lk);to('body');top(o,T,Bd,F,q);
  if(o.tribal)tattoo(o.tribal,T,ak,!o.topKind||o.topKind==='none'||!!o.open,S);
  to('body');if(o.hero==='tox'&&(o.open||!o.topKind||o.topKind==='none'))for(const p of [[36,1.285,'S'],[44,1.285,'L'],[52,1.285,'T']]){const Z=shape(T),c='#2a2024',[a,y]=p,r=(x0,y0,x1,y1)=>patch(Z,[[a+x0,y+y0],[a+x1,y+y0],[a+x1,y+y1],[a+x0,y+y1]],c,.004);if(p[2]==='S'){r(-2.6,.012,2.6,.017);r(-2.6,0,-1,.012);r(-2.6,-.003,2.6,.002);r(1,-.014,2.6,-.003);r(-2.6,-.017,2.6,-.012)}else if(p[2]==='L'){r(-2.6,-.017,-1,.017);r(-1,-.017,2.6,-.012)}else{r(-2.8,.012,2.8,.017);r(-.8,-.017,.8,.012)}}
  if(o.neck){const Z=shape(T),n=16,P=[];for(let i=0;i<=n;i++){const a=i/n*TAU,y=1.445-.085*Math.pow((1+cos(a))/2,1.6);P.push(Z(a,y,.010))}strand(P,.0055,.0055,.0055,o.neck,4);const p=Z(0,1.352,.014);ball(p[0],p[1]-.012,p[2],.011,.018,.008,'#e8dcc0',6)}
  if(o.shells){const Z=shape(T);for(let i=0;i<14;i++){const a=i/14*TAU,p=Z(a,1.448-.055*Math.pow((1+cos(a))/2,1.5),.012);ball(p[0],p[1],p[2],.012,.010,.010,i%2?'#fff6e6':'#f0c9a4',5)}}
  if(o.bracelet){to('el1');band(shape(fat(FORE,ak)),-.505,-.488,o.bracelet,null,null,10,.007)}
  if(o.pack){to('body');sheet((u,v)=>{const a=u*TAU,j=Math.round(v*4),r=[.02,.9,1,.9,.02][j];return[sg(sin(a),3)*.145*r,[.99,1.0,1.18,1.37,1.40][j],-.20+sg(cos(a),3)*.075*r]},10,4,o.pack);straps(shape(T),o.pack)}
  to('head');face(o,F,q);
  const hat=o.hat;
  if(o.long)locks(o,o.hero==='tox'?{F,a0:66,side:.47,back:.56,n:9,wave:.032,freq:14,sway:5,out:.072,free:11,curl:.016,r:.019,dk:.55,lt:1.13,seed:9}:o.curly?{F,a0:60,side:.40,back:.46,n:9,wave:.030,freq:17,sway:6,out:.034,free:12,curl:.017,r:.017,dk:.66,lt:1.30,seed:4}:LOCK(o,F),q);
  hairTop(o,F,q);
  if(o.curly&&!hat||o.curly&&hat==='bandana')for(const s of [-1,1])strand([[s*.088,1.742,.100],[s*.112,1.705,.092],[s*.124,1.662,.086],[s*.118,1.618,.094],[s*.128,1.575,.082],[s*.120,1.535,.086]],.009,.011,.004,shade(o.hair,1.12),5);   /* loose curls by the face */
  if(o.beard){const c=o.beard;/* moustache, chin beard, stubble along the jaw */
   if(q>1)band(F,1.520,1.560,shade(S,.66),-74,74,8,.0022);
   sheet((u,v)=>{const j=Math.round(v*4),y=[1.503,1.512,1.530,1.545,1.552][j],w=[14,34,38,27,12][j],e=[.004,.015,.015,.010,.001][j];return F(mix(-w,w,u)*DEG,y,e)},8,4,c,{wrap:false,out:[0,-.3,1]});patch(F,[[-3,1.548],[3,1.548],[2.4,1.561],[-2.4,1.561]],c,.007);
   for(const s of [-1,1])strand([[s*.003,1.602,F(0,1.602)[2]+.004],[s*.022,1.600,F(s*10*DEG,1.600)[2]+.005],[s*.040,1.586,F(s*19*DEG,1.586)[2]+.003],[s*.047,1.562,F(s*24*DEG,1.562)[2]+.001]],.006,.0085,.004,c,5);
   if(o.braid){/* the thin braid that hangs from his chin, with a bead */for(let i=0;i<6;i++)ball((i%2?1:-1)*.0035,1.494-i*.0185,.105+Math.min(i,3)*.004,.0105-i*.0008,.0125,.0105-i*.0008,i%2?c:shade(c,1.12),5);ball(0,1.380,.117,.009,.009,.009,'#c8642a',6);ball(0,1.366,.117,.006,.012,.006,shade(c,1.3),5)}}
  if(o.tache)for(const s of [-1,1])strand([[s*.003,1.602,F(0,1.602)[2]+.004],[s*.022,1.600,F(s*10*DEG,1.600)[2]+.005],[s*.040,1.588,F(s*19*DEG,1.588)[2]+.003]],.007,.009,.004,o.tache,5);
  if(o.stubble){const c=shade(S,.80);band(F,1.519,1.566,c,-78,78,10,.005);for(const s of [-1,1])patch(F,[[s*24,1.566],[s*78,1.566],[s*78,1.612],[s*50,1.592]],c,.005)}
  if(o.shades){const c='#15131a';for(const s of [-1,1])patch(F,[[s*8,1.690],[s*22,1.694],[s*38,1.690],[s*36,1.662],[s*22,1.652],[s*11,1.660]],c,.013);band(F,1.681,1.689,c,-100,100,10,.011)}
  if(hat&&HATS[hat]){to(o.hero?'head':'hat');HATS[hat](o,F,q);to('head')}
  extras(o,T,F,ak,q);to('head');
  if(o.earring)for(const s of [-1,1])ball(s*.132,1.618,-.004,.006,.010,.006,o.earring,5);
  const R=G;G=null;return R}
 /* finished shapes are kept: the partner, the driver and the character you play share them */
 const store=new Map();
 function parts(o,q){const k=q+JSON.stringify(o);let r=store.get(k);if(!r){r=q?build(Object.assign({},o),q):lite(Object.assign({},o));for(const n in r){const p=r[n];if(p&&Array.isArray(p.P)){for(const a of ['P','N','C','F'])p[a]=new Float32Array(p[a]);for(const a of ['I','M'])p[a]=new Uint16Array(p[a])}}   /* 2.34: kept as small numbers, a quarter of the memory of ordinary lists */store.set(k,r);if(store.size>40)store.delete(store.keys().next().value)}return r}
 const geoOf=L=>{let n=0,m=0;for(const p of L){n+=p.P.length;m+=p.I.length}const g=new THREE.BufferGeometry(),P=new Float32Array(n),N=new Float32Array(n),C=new Float32Array(n),K=new Float32Array(n/3),I=new Uint16Array(m);let a=0,b=0;
  for(const p of L){P.set(p.P,a);N.set(p.N,a);C.set(p.C,a);K.set(p.F,a/3);for(let i=0;i<p.I.length;i++)I[b+i]=p.I[i]+a/3;a+=p.P.length;b+=p.I.length}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('aCl',new THREE.BufferAttribute(K,1));g.setIndex(new THREE.BufferAttribute(I,1));return g};
 /* add(box, to) may add more to a joint: weapons in the hand */
 function model(o,q,more){q=q==null?2:q;const R=parts(o,q),Bd=bodyOf(o);let X=null;if(more){G={};more(to,box,ball,strand);X=G;G=null}
  const grp=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g},g=new THREE.Group(),body=grp(g,0,0,0),head=grp(body,0,HEAD,0),lids=q>1?grp(head,0,0,0):null;
  const legs=[-1,1].map(s=>{const l=grp(body,s*Bd.hip,.92,0);l.knee=grp(l,0,KNEE,0);return l}),arms=[-1,1].map(s=>{const l=grp(body,s*Bd.sh,1.42,0);l.elbow=grp(l,0,ELB,0);return l});
  const J={body,head,hat:head,lids,leg0:legs[0],leg1:legs[1],knee0:legs[0].knee,knee1:legs[1].knee,arm0:arms[0],arm1:arms[1],el0:arms[0].elbow,el1:arms[1].elbow};
  for(const k of NAMES){if(!J[k])continue;const L=[R[k],X&&X[k]].filter(p=>p&&p.I.length);if(!L.length)continue;const m=new THREE.Mesh(geoOf(L),o.hero?mat:matN);m.userData.fig=1;if(o.hero)m.userData.noCut=1;J[k].add(m)}
  if(lids){lids.visible=false;lids.userData.hide=1}
  const M={g,body,head,lids,legs,arms,look:o,man:o.man||0,hero:o.hero||null,fem:!!o.fem,L:{t:0,x:0,amp:0,idle:0,seen:0,bl:2,k:[0,0],w:0,ph:Math.random()*20}};g.userData.fig=M;
  /* a figure put straight into the world (not rigged) idles by itself: each frame it is drawn, it takes its pose back and moves on */
  const bm=body.children.find(c=>c.isMesh);if(bm)bm.onBeforeRender=o.hero?()=>{undo(M);live(M)}:(r,sc,cam)=>{if(sc!==scene||!cam.isPerspectiveCamera)return;const e=bm.matrixWorld.elements,c=cam.matrixWorld.elements;if(Math.abs(e[12]-c[12])+Math.abs(e[14]-c[14])<45)ACT.set(M,performance.now())};return M}
 /* everybody else who is not rigged (staff, guards, the gang) and was on screen near you in the last frame: 'before' gives them back the pose
    their own code set, 'after' that code has run they get their knees, elbows and manner */
 const ACT=new Map();
 function before(){for(const M of ACT.keys())undo(M)}
 function after(){const n=performance.now();for(const [M,s] of ACT)if(n-s>400)ACT.delete(M);else live(M)}
 /* things hung on the arms, shins or head from outside (bags, clipboards, caps) move with the forearm or the head */
 function adopt(M){for(const a of M.arms)for(const c of a.children.slice())if(c!==a.elbow&&!c.userData.fig&&c.position.y<-.34){a.elbow.add(c);c.position.y-=ELB}
  for(const c of M.body.children.slice())if(c.isMesh&&!c.userData.fig&&c.position.y>1.54){M.head.add(c);c.position.y-=HEAD}}

 /* ---- manners: how somebody walks and what their arms do. One table for the people the game moves itself and for the crowd on the graphics card (people-3d.js).
    [arm 0: x, z, elbow x, elbow z], [arm 1], [stoop, head down, arm swing, step], [how much the pose replaces the swing: arm 0, arm 1, sway, bounce] */
 const MAN=[
  [[0,0,0,0],[0,0,0,0],[0,0,1,1],[0,0,.6,0]],                                     /* 0 stroll */
  [[0,-.10,-.2,0],[0,.10,-.2,0],[-.02,-.03,.8,.85],[.2,.2,1.7,.2]],              /* 1 light on the feet */
  [[0,-.27,-.42,0],[0,.27,-.42,0],[-.05,-.04,1.25,1.05],[.45,.45,-1.8,.1]],     /* 2 swagger */
  [[.42,.05,-.15,1.15],[.42,-.05,-.15,-1.15],[.15,-.02,.2,.55],[1,1,.4,0]],     /* 3 old: hands behind the back */
  [[0,0,-.5,0],[0,0,-.5,0],[0,-.03,1.3,1.15],[.2,.2,.5,1]],                     /* 4 bouncy */
  [[-.62,.08,-1.40,.30],[0,0,0,0],[.04,.36,.8,.7],[1,0,.4,0]],                  /* 5 reading the phone */
  [[0,0,0,0],[0,0,0,0],[.15,.20,.7,.75],[0,0,1,0]],                             /* 6 worn out */
  [[-.35,-.18,-1.55,.25],[-.35,.18,-1.55,-.25],[0,.05,1,.9],[.8,.8,1.9,1.7]],   /* 7 dancing to the headphones */
  [[-2.72,-.22,-.50,.30],[0,.05,-.1,0],[-.02,0,.6,.75],[1,0,.9,0]],             /* 8 steadying a load on the head */
  [[-.30,-.10,-1.42,.12],[0,0,0,0],[-.03,-.02,1,.85],[1,0,.9,0]],               /* 9 a drink in the hand */
  [[-.18,-.22,-2.25,.30],[-.18,.22,-2.25,-.30],[.11,-.03,.2,.9],[1,1,.6,.3]],   /* 10 thumbs in the straps */
  [[-1.42,-.30,-.30,0],[0,.10,-.2,0],[-.04,-.12,.6,.5],[1,.3,.9,0]],            /* 11 filming with the phone */
  [[.18,-.62,-.25,1.50],[.18,.62,-.25,-1.50],[-.02,0,0,.3],[1,1,.5,0]],         /* 12 standing: hands on hips */
  [[-.50,.10,-1.45,.95],[-.42,-.10,-1.30,-.95],[0,.02,0,.3],[1,1,.4,0]],        /* 13 standing: arms folded */
  [[-1.75,0,-2.0,.50],[.05,.08,-.15,0],[0,-.04,0,.3],[1,1,.4,0]],               /* 14 standing: a hand against the sun */
  [[0,-.06,-.12,0],[0,.06,-.12,0],[0,0,.3,.3],[.5,.5,.6,0]]];                   /* 15 standing: at ease */
 /* the manner of figure M at step position s (-1..1), w how much of it, onto a pose that is already set */
 function manner(M,id,s,w,T){const K=MAN[id]||MAN[0],[A,Z,C,D]=K,{arms,body,head}=M;
  for(const i of [0,1]){const a=arms[i],P=i?Z:A,k=D[i]*w;if(Math.abs(a.rotation.x)>.75||Math.abs(a.rotation.z)>.4||a.elbow.rotation.z)continue;a.rotation.x*=mix(1,C[2],w);if(k){a.rotation.x+=(P[0]-a.rotation.x)*k;a.rotation.z+=(P[1]-a.rotation.z)*k;a.elbow.rotation.x+=(P[2]-a.elbow.rotation.x)*k;a.elbow.rotation.z=P[3]*k}}
  body.rotation.x+=C[0]*w;body.rotation.y-=s*.07*C[2]*w;body.rotation.z+=s*.032*D[2]*w;body.position.y+=.022*D[3]*Math.abs(s)*w;head.rotation.x+=(C[1]-C[0]*.7)*w;head.rotation.y+=s*.07*C[2]*w+.16*sin(T*.4)*w;head.rotation.z-=s*.030*D[2]*w}

 /* ---- moving ---- */
 const _u=new V3(),_f=new V3(),_d=new V3(),_p=new V3(),DN=new V3(0,-1,0),_q=new THREE.Quaternion(),_r=new THREE.Quaternion(),_e=new THREE.Euler();
 /* reach: hand of arm i to a point on the body frame, the elbow out towards pole; k blends from the pose it had */
 function reach(M,i,x,y,z,px,py,pz,k){const A=M.arms[i],E=A.elbow,a=-ELB,b=.335;_d.set(x-A.position.x,y-A.position.y,z-A.position.z);const D=clamp(_d.length(),.12,a+b-.004);_d.normalize();_p.set(px,py,pz);_p.addScaledVector(_d,-_p.dot(_d)).normalize();
  const c=clamp((a*a+D*D-b*b)/(2*a*D),-1,1),s=Math.sqrt(1-c*c);_u.copy(_d).multiplyScalar(c).addScaledVector(_p,s);_f.copy(_d).multiplyScalar(D).addScaledVector(_u,-a).normalize();
  _q.setFromUnitVectors(DN,_u);_r.copy(_q).invert();_f.applyQuaternion(_r);A.quaternion.slerp(_q,k);_q.setFromUnitVectors(DN,_f);E.quaternion.slerp(_q,k)}
 /* stand: foot i on a point of the ground (the figure's own frame) whatever the body is doing, the knee bending forward to suit */
 const _m=new THREE.Matrix4();
 function stand(M,i,x,y,z){const L=M.legs[i],E=L.knee,a=-KNEE,b=.478;M.body.updateMatrix();_d.set(x,y,z).applyMatrix4(_m.copy(M.body.matrix).invert()).sub(L.position);const D=clamp(_d.length(),.3,a+b-.002);_d.normalize();_p.set(0,.15,1).addScaledVector(_d,-(_d.z+.15*_d.y)).normalize();
  const c=clamp((a*a+D*D-b*b)/(2*a*D),-1,1),s=Math.sqrt(1-c*c);_u.copy(_d).multiplyScalar(c).addScaledVector(_p,s);_f.copy(_d).multiplyScalar(D).addScaledVector(_u,-a).normalize();
  L.quaternion.setFromUnitVectors(DN,_u);_r.copy(L.quaternion).invert();_f.applyQuaternion(_r);E.quaternion.setFromUnitVectors(DN,_f)}
 /* how people sit, lie and stand about when nothing moves them: applied to a model */
 const POSE={
  lean:M=>{M.body.rotation.x=-.22;for(const l of M.legs)l.rotation.x=-1.35;M.arms[0].rotation.set(.75,0,-.15);M.arms[1].rotation.set(.75,0,.15);M.body.position.y=-.79},
  knee:M=>{POSE.lean(M);M.body.rotation.x=-.18;M.legs[0].rotation.set(-2.28,0,.05);M.legs[0].knee.rotation.x=2.11;M.legs[1].rotation.set(-1.39,0,.08);M.arms[0].rotation.set(-1.02,0,.02);M.arms[0].elbow.rotation.x=-.35},
  hug:M=>{M.body.position.y=-.79;M.body.rotation.x=.16;for(const l of M.legs){l.rotation.x=-2.62;l.knee.rotation.x=2.11}M.arms.forEach((a,i)=>{const s=i?-1:1;a.rotation.set(-1.18,0,.05*s);a.elbow.rotation.set(-.6,0,.55*s)})},
  back:M=>{M.g.rotation.x=-Math.PI/2;M.body.position.set(0,0,0);M.g.position.set(0,.13,.95);M.legs[0].rotation.x=-.85;M.legs[0].knee.rotation.x=1.59;M.arms.forEach((a,i)=>{const s=i?-1:1;a.rotation.set(-2.5,0,-.55*s);a.elbow.rotation.set(-1.9,0,.5*s)})},
  front:M=>{M.g.rotation.x=Math.PI/2;M.g.position.set(0,.13,-.95);M.head.rotation.y=1.1;M.legs[0].knee.rotation.x=1.45;M.legs[1].knee.rotation.x=1.1;M.arms.forEach((a,i)=>{const s=i?-1:1;a.rotation.set(2.98,0,0);a.elbow.rotation.z=1.25*s})},
  chair:M=>{for(const l of M.legs){l.rotation.x=-1.48;l.knee.rotation.x=1.48}M.arms.forEach((a,i)=>{const s=i?-1:1;a.rotation.set(-.55,0,.08*s);a.elbow.rotation.set(-.95,0,.35*s)})},
  stand:M=>{manner(M,M.man>2&&M.man<12?M.man:12+((M.look.top||'').length+(M.look.hair||'').charCodeAt(1)||0)%4,0,1,0)}};
 const pose=(M,k)=>POSE[k](M);
 /* a picture on somebody's back, over a vest: bent to the body like the vest itself */
 function back(M,mat){const Z=shape(bodyOf(M.look).tor),n=6,P=[],U=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=4;j++){const u=i/n,v=j/4,p=Z((180-38+76*u)*DEG,1.0+.36*v,.038);P.push(...p);U.push(u,v)}
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){const k=i*5+j;I.push(k,k+5,k+6,k,k+6,k+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();mat.side=THREE.DoubleSide;const m=new THREE.Mesh(g,mat);M.body.add(m);return m}
 const posed=new Map();
 function still(o,pose,q){const k=(q||0)+pose+JSON.stringify(o);let g=posed.get(k);if(!g){const M=personModel(o,q||0);POSE[pose](M);if(pose==='stand')M.legs[0].rotation.z=-.05;g=mergeGroup(M.g);disposeScene(M.g);posed.set(k,g)}return g}
 const person=(o,pose,q)=>{const m=new THREE.Mesh(still(o,pose,q),matN);m.castShadow=true;return m};
 /* called with the figure posed for this frame; returns after changing it, undo() puts it back */
 function live(M){const L=M.L,keep=M.keep||(M.keep=[]),now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-L.seen)),{legs,arms,head,body}=M;L.seen=now;if(!keep.length)for(const n of [legs[0],legs[1],legs[0].knee,legs[1].knee,arms[0],arms[1],arms[0].elbow,arms[1].elbow,head,body])keep.push(n,n.quaternion.clone(),n.position.y);else for(let i=0;i<keep.length;i+=3){keep[i+1].copy(keep[i].quaternion);keep[i+2]=keep[i].position.y}
  if(M.bake){/* one frame of the flat pictures: s and c are the sine and cosine of the step */const [s,c,id]=M.bake;for(const i of [0,1]){legs[i].knee.rotation.x=.06+Math.max(0,i?c:-c)*.72*MAN[id][2][3];legs[i].rotation.x*=MAN[id][2][3];arms[i].elbow.rotation.x=-(.18+.30*Math.max(0,i?-s:s))}manner(M,id,s,1,0);return}
  if(M.still){if(M.lids)M.lids.visible=!!M.asleep;if(M.seated&&M.hero){/* riding along: blinks and looks about */L.t+=dt;L.bl-=dt;if(L.bl<-.11)L.bl=1.6+Math.random()*3.4;if(M.lids)M.lids.visible=L.bl<0;if(M.dn)return;const T=L.t+L.ph;head.rotation.y+=clamp(sin(T*.37)*.6+sin(T*.83)*.35,-.8,.8);head.rotation.x+=.04*sin(T*.6)}return}
  const x=legs[0].rotation.x,dx=x-L.x;L.x=x;const mv=Math.abs(dx)>1e-4&&Math.abs(x+legs[1].rotation.x)<.02;L.amp=Math.max(Math.abs(x),L.amp*Math.pow(.2,dt));L.w+=((mv?1:0)-L.w)*Math.min(1,dt*9);
  /* knees: the leg coming forward bends, the one on the ground is straight */
  for(const i of [0,1]){const l=legs[i],kn=l.knee;if(kn.rotation.x)continue;const s=i?-dx:dx,a=l.rotation.x,pk=Math.sqrt(Math.max(0,L.amp*L.amp-a*a)),want=mv?(s<0?.10+pk*1.45:.06+Math.max(0,a)*.35):0;L.k[i]+=(want-L.k[i])*Math.min(1,dt*22);if(L.k[i]>.003)kn.rotation.x=L.k[i]}
  for(const i of [0,1]){const a=arms[i],e=a.elbow;if(e.rotation.x||e.rotation.z)continue;const r=Math.abs(a.rotation.x),w=1-ease(clamp((r-.75)/.35,0,1));e.rotation.x=-(.16+.75*Math.max(0,-a.rotation.x)+.25*L.amp*L.w)*w}
  if(!M.hero){/* everybody else: their manner while they walk, and something to do with themselves while they stand */
   L.t+=dt;const T=L.t+L.ph,id=M.man|0;if(M.busy)return;
   if(L.w>.02)manner(M,id>11?2:id,x/(L.amp||1),L.w*Math.min(1,L.amp*2.4),T);
   const rest=!mv&&Math.abs(arms[0].rotation.x)+Math.abs(arms[1].rotation.x)<.12&&Math.abs(legs[0].rotation.x)+Math.abs(legs[1].rotation.x)<.05&&Math.abs(body.rotation.x)<.06&&body.position.y>-.05&&Math.abs(M.g.rotation.x)+Math.abs(M.g.rotation.z)<.1;L.idle=rest?L.idle+dt:0;const k=ease(clamp((L.idle-.3)/.6,0,1));
   if(k>0){const D=MAN[id][3],st=D[0]+D[1]>.9?id:12+((L.ph*7.3+Math.floor(T/9))|0)%4,q=(T/9)%1,on=D[0]+D[1]>.9?1:ease(clamp(q*14,0,1))*ease(clamp((1-q)*14,0,1)),a=sin(T*.55);manner(M,st,0,k*on,T);
    body.position.y+=.003*sin(T*1.7)*k;const ln=.035*sin(T*.21)*k;body.rotation.z+=ln;for(const i of [0,1])legs[i].rotation.z-=ln*1.05;head.rotation.y+=(.45*sin(T*.43)+.25*sin(T*.91+1))*k;head.rotation.x+=.03*sin(T*.7)*k;if(id===7){body.position.y-=.015*Math.abs(sin(T*4))*k;head.rotation.x+=.12*sin(T*8)*k;for(const i of [0,1])legs[i].knee.rotation.x+=.10*Math.abs(sin(T*4))*k}}
   return}
  const free=Math.abs(arms[0].rotation.x)+Math.abs(arms[1].rotation.x)<.12&&Math.abs(legs[0].rotation.x)+Math.abs(legs[1].rotation.x)<.05&&Math.abs(body.rotation.x)+Math.abs(body.rotation.y)<.06&&body.position.y>-.05&&M.g.matrixWorld.elements[5]>.7&&!M.busy;   /* upright, limbs at rest */
  L.idle=free&&!mv?L.idle+dt:0;L.t+=dt;const T=L.t+L.ph;
  /* blinking */
  if(M.lids){L.bl-=dt;if(L.bl<-.11)L.bl=1.6+Math.random()*3.4;M.lids.visible=!!M.asleep||L.bl<0}
  const tox=M.hero==='tox';
  if(L.w>.02&&!M.busy){/* how they walk: he rolls his shoulders, she is light on her feet */const s=x/(L.amp||1),w=L.w*Math.min(1,L.amp*2.4);
   if(tox){body.rotation.z+=.050*s*w;body.rotation.y+=.07*s*w;arms[0].rotation.z-=.15*w;arms[1].rotation.z+=.15*w;head.rotation.z-=.045*s*w;head.rotation.y-=.09*s*w}
   else{body.rotation.z-=.030*s*w;body.position.y+=.012*w*Math.abs(cos(s*1.5));arms[0].rotation.z-=.09*w;arms[1].rotation.z+=.09*w;head.rotation.z+=.045*s*w;head.rotation.y-=.05*s*w}}
  const k0=ease(clamp((L.idle-.35)/.6,0,1));
  if(k0>0&&!M.busy){const br=sin(T*1.7),look=sin(T*.43)*.5+sin(T*.91+1)*.3;body.position.y+=.003*br*k0;head.rotation.y+=(look*.55+(M.lookY||0))*k0;head.rotation.x+=(.03*sin(T*.7)-(tox?.02:0))*k0;
   /* weight on one leg, hips out, shoulders level */const lean=(tox?.030:.045)*sin(T*.21)*k0;
   body.rotation.z+=lean;for(const i of [0,1]){legs[i].rotation.z-=lean*1.05;legs[i].rotation.z+=(i?1:-1)*(tox?.075:.035)*k0}legs[sin(T*.21)>0?0:1].knee.rotation.x+=.10*k0;head.rotation.z+=(-lean*1.1+(tox?0:.06*sin(T*.3)))*k0;
   const c=(L.idle+(tox?0:3))%17,on=(a,b)=>ease(clamp((c-a)/.45,0,1))*ease(clamp((b-c)/.45,0,1));
   if(tox){const f=on(2.2,8.2)*k0,h=on(10,13.2)*k0;
    if(f>0){reach(M,0,.110,1.215,.205,-1,-.55,.1,f);reach(M,1,-.105,1.165,.195,1,-.55,.1,f)}   /* arms folded */
    if(h>0){const n=on(10.6,12.2);reach(M,1,.150,1.765+.012*n,.165,1,-.35,.35,h);head.rotation.x+=.20*n;head.rotation.y*=1-h;reach(M,0,.020,1.10,.170,-1,-.5,0,h*.0)}}   /* tips his hat */
   else{const h=on(1.2,8.6)*k0,r=on(10.2,12.8)*k0;
    if(h>0)reach(M,1,.172,1.005,.050,1,.1,-.55,h);   /* hand on her hip */
    if(r>0){const n=sin((c-10.6)*3.2)*.5+.5;reach(M,0,-.150,1.665-.10*n,.055-.05*n,-1,-.25,.35,r);head.rotation.z-=.08*r}}}   /* runs a hand through her curls */
 }
 function undo(M){const keep=M.keep||[];for(let i=0;i<keep.length;i+=3){keep[i].quaternion.copy(keep[i+1]);keep[i].position.y=keep[i+2]}}
 /* the look of the character you play, as a look personModel understands */
 function fromPlayer(K){K=K||{shirt:'#2fa39a',pants:'#c8b07a',hat:'#e3c27a',band:'#c8322b',brim:'#d8b56a',print:'#f6d34a'};const o={skin:K.skin||(typeof TAN!=='undefined'?TAN.col():'#c98b5e'),hair:K.hair||'#3b2a20',bottom:K.pants};
  if(K.bare){o.topKind=K.bikini?'bikini':'none';if(K.bikini)o.top=K.bikini;o.bottomKind=K.brief||K.bikini||!K.hero?'brief':'shorts'}else{o.top=K.shirt;o.topKind=K.topKind||'shirt';o.bottomKind='shorts';if(K.print&&K.print!==K.shirt)o.print=K.print}
  for(const k of ['long','curly','beard','neck','tribal','spots','hero','fem','open','high','braid','bracelet','eye','brow','smile','frown','lip','earring','flowers','shells','strap','sole','shoes'])if(K[k])o[k]=K[k];
  if(K.tricorn){o.hat='tricorn';o.hatC=K.tricorn}else if(K.bandana){o.hat='bandana';o.hatC=K.bandana}else if(!K.nohat){o.hat='straw';o.hatC=K.hat;o.brimC=K.brim;o.bandC=K.band}
  if(!K.noshades)o.shades=true;return o}
 /* paint for tattoos bought in the shops: [y, height, width, colour] on the arms */
 const ink=(P,fem)=>(to,box)=>{const ak=BODY[fem?'f':'m'].arm;for(const [y,h,w,c] of P)for(const i of [0,1]){const lo=y<-.255,S=shape(fat(lo?FORE:ARM,ak));to((lo?'el':'arm')+i);const H=Math.min(h*1.5,.24)/2,y0=Math.max(y-H,lo?-.5:-.25),y1=Math.min(y+H,lo?-.26:.0),W=Math.min(w*900,90);band(S,y0,y1,c,(i?90:-90)-W,(i?90:-90)+W,6,.005)}};
 return {before,after,model,person,still,pose,back,parts,bodyOf,MAN,adopt,live,undo,reach,stand,mat,fromPlayer,ink,shape,FACE,HATS,shade,KNEE,ELB,HEAD,
  /* the gang's red scarf, over the hair or as a band under a hat */
  scarf(c,under){G={};to('head');const F=shape(FACE.m);if(under){const ef=a=>1.752-.075*Math.pow((1-cos(a))/2,1.3);sheet((u,v)=>{const a=u*TAU,j=Math.round(v*3),p=F(a,ef(a),[.016,.024,.024,.016][j]);return[p[0],ef(a)+[-.020,-.016,.016,.020][j],p[2]]},16,3,c);ball(0,1.665,-.170,.032,.026,.024,shade(c,.8),6);for(const s of [-1,1])strand([[s*.014,1.66,-.178],[s*.035,1.60,-.192],[s*.046,1.53,-.186]],.012,.018,.012,s>0?c:shade(c,.8),4)}else HATS.bandana({hatC:c},(a,y,d)=>F(a,y,(d||0)+.015),1);const g=geoOf([G.head]);G=null;return g}}})();
