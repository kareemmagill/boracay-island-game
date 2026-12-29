// Palms, shade trees and woods: the models, where they grow, the wind and trees on fire.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0180 palm, PALM_ARGS, M.palms, LEAF, M.trees
// coconut palm: a slender trunk that curves along an arc (swollen foot, slight taper, ring bands), a spiral crown of
// arching pinnate fronds (young ones upright, old ones yellowing and drooping, dead brown ones hanging under the crown)
// and coconut clusters. h trunk height, lean how far the top sits out toward +x (the sea, for beach palms), n green
// fronds; o: bend (top angle / foot angle), r (trunk thickness), len (frond length), dead, nuts, wind, young (no
// trunk), clump (a second trunk from the same foot), seed
function palm(h,lean,n,o={}){
 let sd=o.seed||7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const V=THREE.Vector3,P=[],N=[],C=[],cl=new THREE.Color(),CC={},Y=new V(0,1,0),X=new V(1,0,0),tn=new V(),e1=new V(),e2=new V();
 const hue=c=>cl.copy(CC[c]||(CC[c]=new THREE.Color(c)));
 const put=(p,q)=>{P.push(p.x,p.y,p.z);N.push(q.x,q.y,q.z);C.push(cl.r,cl.g,cl.b)};
 let mute=false;const tri=(a,b,c,col)=>{if(mute)return;tn.crossVectors(e1.subVectors(b,a),e2.subVectors(c,a)).normalize();hue(col);put(a,tn);put(b,tn);put(c,tn)};
 const part=(g,col,p)=>{g=g.index?g.toNonIndexed():g;g.translate(p.x,p.y,p.z);const pa=g.attributes.position,na=g.attributes.normal;hue(col);
  for(let i=0;i<pa.count;i++){P.push(pa.getX(i),pa.getY(i),pa.getZ(i));N.push(na.getX(i),na.getY(i),na.getZ(i));C.push(cl.r,cl.g,cl.b)}};
 // a trunk from (x0,z0) leaning toward azimuth az: its angle from vertical runs from a0 at the foot to a0*bend at the top
 const trunk=(h,lean,az,x0,z0,rf,bend)=>{
  const u=new V(Math.cos(az),0,-Math.sin(az)),v=new V().crossVectors(u,Y),K=40,arc=a0=>{let x=0,y=0;for(let i=0;i<K;i++){const a=a0*(1+(bend-1)*(i+.5)/K);x+=Math.sin(a)/K;y+=Math.cos(a)/K}return [x,y]};
  let lo=0,hi=1.5;for(let i=0;i<40;i++){const m=(lo+hi)/2,[x,y]=arc(m);if(x/y<lean/h)lo=m;else hi=m}
  const a0=lo,L=h/arc(a0)[1],seg=o.lo?Math.max(3,Math.round(L/1.6)):Math.max(6,Math.round(L/.45)),S=o.lo?4:7,R=[];let x=0,y=0;
  for(let i=0;i<=seg;i++){const s=i/seg,a=a0*(1+(bend-1)*s);
   R.push({p:new V(x0,0,z0).addScaledVector(u,x).setY(y),t:u.clone().multiplyScalar(Math.sin(a)).setY(Math.cos(a)),r:rf*(.15+.06*(1-s)+.13*Math.exp(-s*L/.6))});
   const am=a0*(1+(bend-1)*(s+.5/seg));x+=Math.sin(am)*L/seg;y+=Math.cos(am)*L/seg}
  const ring=(Q,k)=>{const a=k/S*Math.PI*2,d=new V().crossVectors(v,Q.t).normalize().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));return [Q.p.clone().addScaledVector(d,Q.r),d]};
  for(let i=0;i<seg;i++){hue(i===0?'#5d4c3c':i>=seg-1?'#77703f':i%2?'#8c7a66':'#736250');
   for(let j=0;j<S;j++){const [a,na]=ring(R[i],j),[b,nb]=ring(R[i],j+1),[c,nc]=ring(R[i+1],j+1),[d,nd]=ring(R[i+1],j);put(a,na);put(b,nb);put(c,nc);put(a,na);put(c,nc);put(d,nd)}}
  return R[seg];
 };
 // one frond from c toward azimuth phi: a spine leaving at elevation el and bending down by droop, a bare stalk, then
 // two rows of leaflets hanging below the spine (fold) and swept toward the tip
 const frond=(c,phi,el,droop,L,fold,ll,cols,rib,sparse)=>{
  const w=o.wind||0;if(w){const p=Math.atan2(Math.sin(phi),Math.cos(phi));el+=.4*w*Math.abs(p)/Math.PI;phi=p*(1-.45*w)}
  const h0=new V(Math.cos(phi),0,-Math.sin(phi)),r=new V(-Math.sin(phi),0,-Math.cos(phi)),K=16,sp=[],p=c.clone().addScaledVector(h0,.2);
  for(let k=0;k<=K;k++){const s=k/K,e=el-droop*s**1.5,t=h0.clone().multiplyScalar(Math.cos(e)).setY(Math.sin(e));if(w)t.addScaledVector(X,w*.8*s).normalize();sp.push({p:p.clone(),t});p.addScaledVector(t,L/K)}
  const at=s=>{const f=Math.min(K-1e-6,s*K),k=Math.floor(f),q=f-k;return {p:sp[k].p.clone().lerp(sp[k+1].p,q),t:sp[k].t.clone().lerp(sp[k+1].t,q).normalize()}};
  // the rachis as two crossed ribbons, so it shows from any side
  if(!o.lo)for(let k=0;k<K;k++){const A=sp[k],B2=sp[k+1],wa=.07*(1-k/K)+.02,wb=.07*(1-(k+1)/K)+.02,ra=new V().crossVectors(A.t,r).normalize();
   for(const d of [r,ra]){const a1=A.p.clone().addScaledVector(d,wa),a2=A.p.clone().addScaledVector(d,-wa),b1=B2.p.clone().addScaledVector(d,wb),b2=B2.p.clone().addScaledVector(d,-wb);tri(a1,a2,b2,rib);tri(a1,b2,b1,rib)}}
  // leaflets: a solid inner blade to the shoulder line, then one pointed tip per leaflet, swept toward the frond tip
  const s0=.2,NL=Math.max(6,Math.round(L*2.4)),lf=u=>ll*(.45+.55*Math.sin(Math.PI*Math.min(1,u*1.15+.08))**.6)*(1-.55*u**3);
  const dir=(Q,side)=>{const nn=new V().crossVectors(Q.t,r).normalize();return r.clone().multiplyScalar(side*Math.cos(fold)).addScaledVector(nn,-Math.sin(fold)).addScaledVector(Q.t,.62).normalize()};
  for(const side of [1,-1]){let A=at(s0),Sa=A.p.clone().addScaledVector(dir(A,side),lf(0)*.42),A0=A.p,L0=A.p.clone().addScaledVector(dir(A,side),lf(0)*.7);
   for(let i=0;i<NL;i++){const sb=s0+(1-s0)*(i+1)/NL,u=(i+.5)/NL,B2=at(sb),Mq=at(s0+(1-s0)*u),Sb=B2.p.clone().addScaledVector(dir(B2,side),lf((i+1)/NL)*.42),col=cols[(i+(side>0?0:1))%cols.length];
    if(!(sparse&&rn()<sparse)){const tp=Mq.p.clone().addScaledVector(dir(Mq,side),lf(u)*(.9+rn()*.2));if(!o.lo){tri(A.p,B2.p,Sb,col);tri(A.p,Sb,Sa,col);tri(Sa,Sb,tp,col)}}
    if(o.lo&&(i%6===5||i===NL-1)){const Lb=B2.p.clone().addScaledVector(dir(B2,side),lf((i+1)/NL)*.7);tri(A0,B2.p,Lb,col);tri(A0,Lb,L0,col);A0=B2.p;L0=Lb}
    A=B2;Sa=Sb}}
 };
 const crown=(T,n,len,dead,nuts)=>{
  const c=T.p.clone().addScaledVector(T.t,.2),az0=rn()*6.3;
  part(new THREE.CylinderGeometry(.27,.2,.75,7),'#6e6a3e',c.clone().setY(c.y-.2));
  for(let i=0;i<n;i++){const a=n>1?i/(n-1):0,phi=az0+i*2.39996+(rn()-.5)*.3,q=c.clone().setY(c.y+.15-a*.55);
   const cols=i===0?['#b3d468','#a3c95a']:a<.3?['#79bf48','#69ad40']:a<.8?['#53a03e','#4a9239','#5aa845']:a<.95?['#7fa23c','#70963a']:['#b9a548','#a89442'];
   mute=!!o.lo&&i%2===1;frond(q,phi,i===0?1.4:1.05-1.45*a+(rn()-.5)*.2,.25+1.35*a**1.2+(rn()-.5)*.15,len*(i===0?.6:.7+.3*Math.min(1,a*2.5))*(.92+rn()*.16),.18+.5*a,len*.24*(.7+.3*Math.min(1,a*3)),cols,a<.3?'#a9c560':'#9aa748');mute=false}
  for(let i=0;i<dead;i++){const phi=az0+1.1+i*(6.283/Math.max(1,dead))+(rn()-.5)*.6,q=c.clone().setY(c.y-.45-rn()*.15);
   frond(q,phi,-1.15-rn()*.3,.12,len*(.68+rn()*.12),1.1,len*.17,i%2?['#7d5d3a','#6e5233']:['#8e6c42','#7d5d3a'],'#6e5434',.3)}
  for(let k=0;k<nuts;k++){const ps=az0+.6+k*6.283/nuts+(rn()-.5)*.5,m=c.clone().add(new V(Math.cos(ps)*.55,-.5-rn()*.15,-Math.sin(ps)*.55)),cc=rn()<.6?['#6f902e','#7d9c36']:['#c8a33c','#b8902f'];
   for(let j=0;j<6;j++){const cj=j===4&&rn()<.5?'#7a5a2a':cc[j%2],pj=m.clone().add(new V((rn()-.5)*.45,(rn()-.5)*.35,(rn()-.5)*.45));if(!o.lo||j===0)part(new THREE.IcosahedronGeometry(o.lo?.32:.2,0),cj,pj)}}
 };
 const len=o.len||4.6,rf=o.r||1;
 if(o.young){part(new THREE.CylinderGeometry(.3,.42,.7,7),'#75703f',new V(0,.35,0));part(new THREE.IcosahedronGeometry(.2,0),'#7a5a2a',new V(.4,.12,.25));
  const c=new V(0,.55,0),az0=rn()*6.3;
  for(let i=0;i<n;i++){const a=n>1?i/(n-1):0,phi=az0+i*2.39996+(rn()-.5)*.3;
   frond(c.clone().setY(.6-a*.3),phi,1.55-.85*a+(rn()-.5)*.15,.4+.95*a+(rn()-.5)*.15,len*(.7+.3*Math.min(1,a*2))*(.92+rn()*.16),.2+.4*a,len*.22,a<.2?['#8fcb52','#7fbf48']:a<.85?['#5aa845','#4f9a3c','#63ad47']:['#97a83f','#879a3a'],'#9aa748')}
 }else{
  crown(trunk(h,lean,0,0,0,rf,o.bend==null?.35:o.bend),n,len,o.dead==null?2:o.dead,o.nuts==null?2:o.nuts);
  if(o.clump){const c2=o.clump;part(new THREE.CylinderGeometry(.42,.58,.6,7),'#5d4c3c',new V(-.1,.3,0));crown(trunk(c2.h,c2.lean,c2.az,-.22,.06,rf*.9,c2.bend==null?.4:c2.bend),c2.n||n-1,len*.92,1,1)}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;
}
// eight kinds: medium, tall straight, beach palm leaning out over the sand, young (no trunk), very tall and slim,
// skirted with dead fronds, a double trunk from one foot, wind-swept
const PALM_ARGS=[[8.2,1.2,16,{seed:3}],[10.5,.45,17,{seed:5,nuts:3,bend:.6,len:4.3}],[7.6,4,16,{seed:9,bend:.22,dead:1}],[0,0,14,{young:1,seed:11,len:4.3}],
 [14,1.2,14,{seed:13,r:.8,len:4.2,dead:1}],[6.8,.7,15,{seed:17,dead:8,len:4.4}],[9,1.8,14,{seed:19,clump:{h:6.8,lean:2.4,az:Math.PI+.5,n:14}}],
 [7.6,2.8,16,{seed:23,bend:1.7,wind:1,dead:1}]];
M.palms=PALM_ARGS.map(a=>palm(...a));
/* LEAF (2.29): every tree that is not a palm. A trunk with a root flare, curved limbs, soft lumpy clumps of leaves (light on top,
   dark underneath) and sprays of single leaves standing out of them, so the edge of the crown is ragged like a real one.
   o.lo: the same tree for far away, a few smooth lumps and no sprays. A point counts as leaf when its green beats its red
   (see treesShader: wind and fire); bark, blossom and fruit must not. */
const LEAF=(()=>{
 const V=THREE.Vector3,Y=new V(0,1,0);
 const start=(seed,lo)=>{let sd=seed,lf=0;const P=[],N=[],C=[],F=[],q=new THREE.Color(),CC={},rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},hue=c=>c.isColor?c:CC[c]||(CC[c]=new THREE.Color(c));
  const pt=(p,n,c)=>{P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);C.push(c.r,c.g,c.b);F.push(lf)};
  const mix=(a,b,t)=>q.copy(hue(a)).lerp(hue(b),Math.max(0,Math.min(1,t)));
  /* a bent, tapering limb from a to b; sag lifts or drops its middle */
  const limb=(a,b,r0,r1,n,c,sag,K)=>{K=lo?1:K||3;n=lo?4:n;const R=[];for(let i=0;i<=K;i++){const t=i/K;R.push(a.clone().lerp(b,t).add(new V(0,(sag||0)*Math.sin(t*Math.PI),0)))}
   const u=new V().subVectors(b,a).normalize(),e=new V().crossVectors(u,Math.abs(u.y)>.9?new V(1,0,0):Y).normalize(),g=new V().crossVectors(u,e),ring=(i,k)=>{const w=k/n*Math.PI*2,d=e.clone().multiplyScalar(Math.cos(w)).addScaledVector(g,Math.sin(w)),t=i/K,r=r0+(r1-r0)*t;return[R[i].clone().addScaledVector(d,r),d]};
   for(let i=0;i<K;i++)for(let k=0;k<n;k++){const [p,pn]=ring(i,k),[p2,n2]=ring(i,k+1),[p3,n3]=ring(i+1,k+1),[p4,n4]=ring(i+1,k),h=mix(c,'#2e2219',k%2?.0:.16).clone();pt(p,pn,h);pt(p2,n2,h);pt(p3,n3,h);pt(p,pn,h);pt(p3,n3,h);pt(p4,n4,h)}};
  /* one clump of leaves; o: c centre, r wide, h high, mid crown centre, cols [dark, middle, light], n sprays, ln leaf length, up only sprays above this */
  const clump=o=>{const g=new THREE.IcosahedronGeometry(1,lo?0:o.d||1).toNonIndexed?new THREE.IcosahedronGeometry(1,lo?0:o.d||1):0,pa=(g.index?g.toNonIndexed():g).attributes.position,s=rn()*20,d=new V(),p=new V(),n=new V(),tint=(rn()-.5)*.22;
   const at=()=>{const k=1+(lo?.05:.13)*Math.sin(4.1*d.x+s)+.10*Math.sin(5.3*d.z+2*s)+.07*Math.sin(6.1*d.y+3*s);p.set(d.x*k*o.r,d.y*k*o.h*(d.y<0?.62:1),d.z*k*o.r).add(o.c);
    n.subVectors(p,o.mid);n.y*=1.25;n.normalize().multiplyScalar(.55).add(d).normalize()};
   const shade=(e)=>{const t=.5+.5*n.y+tint+(e||0);return t<.5?mix(o.cols[0],o.cols[1],t*2):mix(o.cols[1],o.cols[2],t*2-1)};
   for(let i=0;i<pa.count;i++){d.set(pa.getX(i),pa.getY(i),pa.getZ(i)).normalize();at();lf=1;pt(p,n,o.flat?mix(o.cols[0],o.cols[2],.5+.4*d.y+tint):shade(0));lf=0}
   if(lo)return;
   for(let i=0;i<(o.n||0);i++){const z=-.45+1.42*rn(),w=rn()*6.283,q2=Math.sqrt(Math.max(0,1-z*z));d.set(Math.cos(w)*q2,z,Math.sin(w)*q2);at();const c0=p.clone(),n0=n.clone(),col=shade((rn()-.35)*.45).clone(),sp=o.spot&&rn()<o.spot[1]&&d.y>(o.spot[2]==null?-1:o.spot[2])?hue(o.spot[0]).clone().multiplyScalar(.88+rn()*.24):col,L=(o.ln||.5)*(.75+rn()*.5);
    /* a spray: three broad leaves lying like shingles, tips down */
    const e=new V().crossVectors(n0,Y);if(e.lengthSq()<.01)e.set(1,0,0);e.normalize();const f=new V().crossVectors(e,n0);
    for(let k=0;k<3;k++){const a=k*2.09+w*3,v=e.clone().multiplyScalar(Math.cos(a)).addScaledVector(f,Math.sin(a)).addScaledVector(n0,.42);v.y-=.3;v.normalize();const b=new V().crossVectors(v,n0).normalize().multiplyScalar(L*(o.wd||.24)),c1=c0.clone().addScaledVector(n0,-.03),m=c0.clone().addScaledVector(v,L*.5),t=c0.clone().addScaledVector(v,L);t.y-=L*.12;
     const m1=m.clone().add(b),m2=m.clone().sub(b);pt(c1,n0,sp);pt(m1,n0,sp);pt(t,n0,sp);pt(c1,n0,sp);pt(t,n0,sp);pt(m2,n0,sp)}}};
  const ball=(c,r,col,n)=>{const g=new THREE.IcosahedronGeometry(r,0),pa=(g.index?g.toNonIndexed():g).attributes.position,p=new V(),d=new V();for(let i=0;i<pa.count;i++){p.set(pa.getX(i),pa.getY(i)*(n||1),pa.getZ(i));d.copy(p).normalize();p.add(c);pt(p,d,hue(col))}};
  const done=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aLf',new THREE.Float32BufferAttribute(F,1));return g};
  return{rn,pt,mix,hue,limb,clump,ball,done}};
 /* a trunk with roots, limbs to every clump, and the clumps. K: [x, y, z, r, h, sprays] */
 const tree=o=>{const T=start(o.seed,o.lo),top=new V(o.lean||0,o.th,0),mid=new V(0,0,0);for(const k of o.K)mid.add(new V(k[0],k[1]-k[4]*.8,k[2]));mid.multiplyScalar(1/o.K.length);
  const fork=top.clone().multiplyScalar(.62);T.limb(new V(0,-.1,0),fork,o.tr*1.15,o.tr*.8,7,o.bark,0,2);if(!o.lo){T.limb(fork,top,o.tr*.8,o.tr*.5,6,o.bark,0,1);for(let i=0;i<5;i++){const a=i*1.257+T.rn()*.4;T.limb(new V(Math.cos(a)*o.tr*2,-.12,Math.sin(a)*o.tr*2),new V(Math.cos(a)*o.tr*.5,o.th*.24,Math.sin(a)*o.tr*.5),o.tr*.22,o.tr*.42,4,o.bark,-.06,1)}}
  o.K.forEach((k,i)=>{if(!o.lo){const to=new V(k[0]*.82,k[1]-k[4]*.25,k[2]*.82),fr=i%2?fork:top;T.limb(fr,to,o.tr*(i%2?.46:.4),o.tr*.13,5,o.bark,(i%2?-.12:.1)*fr.distanceTo(to),2)}
   T.clump({c:new V(k[0],k[1],k[2]),r:k[3],h:k[4],mid,cols:o.cols,n:Math.round((k[5]||20)*(o.dense||1)),ln:o.ln,wd:o.wd,spot:o.spot,d:o.d})});
  if(o.more)o.more(T);return T.done()};
 /* the rain tree's umbrella: a ring of flat clumps round a higher middle one */
 const umbrella=(s,ring,seed)=>{const K=[[0,5.75*s+.55,0,2.0*s,1.05*s,30]];for(let i=0;i<ring;i++){const a=i/ring*6.283+seed,b=(i*37%10)/10;K.push([Math.cos(a)*(1.95+.35*b)*s,(4.55+.55*b)*s+.5,Math.sin(a)*(1.95+.35*b)*s,(1.45+.25*b)*s,(.85+.15*b)*s,24])}return K};
 const kinds={
  rain:lo=>tree({seed:7,lo,th:3.7,tr:.34,bark:'#7a6650',K:umbrella(1,lo?4:6,.3),cols:['#2c5a2a','#4f8f3c','#8fc45a'],ln:.46,dense:.85}),
  rainBig:lo=>tree({seed:19,lo,th:4.6,tr:.44,bark:'#6e5a48',K:umbrella(1.3,lo?5:7,1.1),cols:['#234e24','#3f7f36','#79b04e'],ln:.54,dense:.85}),
  flame:lo=>tree({seed:31,lo,th:3.4,tr:.33,bark:'#86715a',K:[[0,5.6,0,1.9,.85,34],[2.0,5.0,.5,1.5,.7,28],[-1.7,5.1,-1.0,1.55,.7,28],[.4,4.9,2.0,1.45,.68,26],[-.5,4.8,-2.0,1.4,.65,24],[-1.9,4.6,1.1,1.25,.6,20]].slice(0,lo?5:6),cols:['#37702f','#5a9f42','#93c75c'],ln:.38,wd:.26,dense:.9,spot:['#ea4a2c',.7,.1],
   more:T=>{for(const [x,y,z,r] of [[0,6.16,0,1.5],[2.05,5.48,.5,1.2],[-1.75,5.58,-1,1.2],[.4,5.36,2.05,1.1],[-.5,5.26,-2,1.05]])T.clump({c:new V(x,y,z),r,h:.62,mid:new V(0,4,0),cols:['#b8301f','#e2482c','#ff7a3a'],flat:1,n:0})}}),
  mango:lo=>tree({seed:43,lo,th:2.9,tr:.42,bark:'#5e4a38',K:[[0,5.3,0,2.05,1.65,34],[1.5,4.1,.8,1.75,1.45,28],[-1.4,4.2,-.8,1.75,1.45,28],[-.6,4.0,1.6,1.55,1.3,24],[.7,4.0,-1.7,1.55,1.3,24]].slice(0,lo?4:5),cols:['#1d4720','#2f6a2e','#5d9a40'],ln:.52,wd:.17,dense:.9,spot:['#b8763e',.07,.2],
   more:T=>{if(!lo)for(let i=0;i<13;i++){const a=i*2.4,r=1.9+(i%4)*.3,y=3.0+(i%5)*.38;T.ball(new V(Math.cos(a)*r,y,Math.sin(a)*r),.13,i%3?'#e0b03a':'#d8873a',1.45);T.limb(new V(Math.cos(a)*r,y+.15,Math.sin(a)*r),new V(Math.cos(a)*r*.92,y+.75,Math.sin(a)*r*.92),.015,.015,3,'#6a5a3a',0,1)}}}),
  /* sea almond: short leaning trunk, flat tiers reaching out over the sand (to +x), a few leaves turned red */
  talisay:(k,lo)=>{const H=2.4+k*.55,x=-.0,K=[];for(let t=0;t<4;t++){const R=4.3-t*.8,rc=(3-t)*1.2,y=H+.55+t*.85-(3-t)*.2,m=t===3?1:4;for(let i=0;i<m;i++){const a=i*1.571+t*.8+k;K.push([.5+rc+(m>1?Math.cos(a)*R*.55:0),y+(i%2)*.18,m>1?Math.sin(a)*R*.55:0,R*(m>1?.5:.85),.62+t*.06,24])}}
   return tree({seed:61+k*7,lo,th:H,tr:.36,lean:H*.3,bark:'#6a5848',K,cols:['#2e5a2c','#5c8a3e','#a2c05c'],ln:.56,wd:.3,spot:['#c8502e',.06,-.2],dense:.6})}};
 /* agoho: a tall thin trunk with loose grey-green strands hanging from open branches */
 kinds.agoho=lo=>{const T=start(53,lo);T.limb(new V(0,-.1,0),new V(.18,6.2,.05),.24,.14,6,'#85776a',0,2);T.limb(new V(.18,6.2,.05),new V(.42,11.2,.1),.14,.04,5,'#85776a',0,1);const cs=['#4a6a4a','#5c7f58','#7d9c6c'];
  const B=[[1.9,4.9,0],[1.6,5.9,2.1],[2.0,6.8,4.2],[1.6,7.7,1.1],[1.7,8.5,3.2],[1.3,9.3,5.2],[1.1,10.0,.6],[.8,10.7,2.6],[.3,11.3,4]];
  B.forEach(([r,y,a],bi)=>{const x=Math.cos(a)*r+.2,z=Math.sin(a)*r,e=new V(x,y+.35,z);if(!lo)T.limb(new V(.2,y-.35,.05),e,.055,.02,4,'#7a6b5c',.12,2);
   T.clump({c:new V(x*.8,y-.1,z*.8),r:lo?.95+r*.15:.7+r*.1,h:lo?1.2:.55,mid:new V(.2,y-1,0),cols:cs,n:0});
   if(!lo)for(let i=0;i<34;i++){const w=T.rn()*6.283,q=.15+T.rn()*(.75+r*.25),t=T.rn(),px=x*(.45+.55*t)+Math.cos(w)*q*.8,pz=z*(.45+.55*t)+Math.sin(w)*q*.8,py=y+.45-q*.35+T.rn()*.3,L=.8+T.rn()*1.15,n=new V(Math.cos(w),.35,Math.sin(w)).normalize(),s=new V(-Math.sin(w),0,Math.cos(w)).multiplyScalar(.06),c=T.mix(cs[0],cs[2],T.rn()).clone();
    const p0=new V(px,py,pz),p1=new V(px+Math.cos(w)*.28,py-L*.4,pz+Math.sin(w)*.28),p2=new V(px+Math.cos(w)*.36,py-L,pz+Math.sin(w)*.36);T.pt(p0.clone().sub(s),n,c);T.pt(p0.clone().add(s),n,c);T.pt(p1.clone().add(s),n,c);T.pt(p0.clone().sub(s),n,c);T.pt(p1.clone().add(s),n,c);T.pt(p2,n,c)}});return T.done()};
 /* banana: a sheathed green stem, long arching torn leaves, one of them dead, and a bunch with its purple bud */
 kinds.banana=lo=>{const T=start(71,lo);T.limb(new V(0,-.05,0),new V(.06,2.5,0),.27,.17,7,'#8a8f50',0,2);if(!lo)T.limb(new V(.05,.0,.03),new V(.1,1.5,.03),.285,.2,6,'#a0885a',0,1);
  const NL=lo?6:8,S=lo?2:6;for(let k=0;k<NL;k++){const a=k*2.4+.3,dead=k===NL-1,el=dead?-.5:1.15-.09*k,L=dead?1.7:2.5+.35*Math.sin(k*2),h=new V(Math.cos(a),0,Math.sin(a)),r=new V(-Math.sin(a),0,Math.cos(a)),p=new V(.06,2.45-k*.03,0),q=[];let e=el;
   for(let i=0;i<=S;i++){const s=i/S,w=.44*Math.sin(Math.PI*Math.min(1,s*.86+.1))**.7*(i===S?.15:1);q.push([p.clone(),w,e]);p.addScaledVector(h,Math.cos(e)*L/S).addScaledVector(Y,Math.sin(e)*L/S);e-=(dead?.5:1.9)/S}
   const c1=dead?'#a88a4a':'#5da23a',c2=dead?'#8f7340':'#86c94e';
   for(let i=0;i<S;i++)for(const sd of [1,-1]){const [A,wa,ea]=q[i],[B2,wb]=q[i+1],n=new V().copy(Y).multiplyScalar(Math.cos(ea)).addScaledVector(h,-Math.sin(ea)).addScaledVector(r,sd*.35).normalize(),f=-.16,a1=A.clone().addScaledVector(r,sd*wa).add(new V(0,f*wa*2,0)),b1=B2.clone().addScaledVector(r,sd*wb*(i%2&&!lo?.78:1)).add(new V(0,f*wb*2,0)),col=T.mix(c1,c2,(i%2?.65:.2)+(sd>0?.2:0)).clone(),rib=T.mix(c2,dead?'#c0a468':'#c4e07a',.6).clone();
     T.pt(A,n,rib);T.pt(a1,n,col);T.pt(b1,n,col);T.pt(A,n,rib);T.pt(b1,n,col);T.pt(B2,n,rib)}}
  if(!lo){T.limb(new V(.1,2.45,0),new V(.62,1.55,.1),.05,.035,4,'#9a9458',.25,3);for(let j=0;j<3;j++)for(let i=0;i<6;i++){const a=i*1.047+j*.5,c=new V(.5+j*.05+Math.cos(a)*.13,2.12-j*.17,.08+Math.sin(a)*.13);T.ball(c,.07,j?'#8fae3a':'#c9b63c',1.7)}T.ball(new V(.66,1.42,.1),.11,'#7a2a4a',1.6)}return T.done()};
 /* D'Mall's banyan: the crown only, ~24 m across, 13-19 m up; the trunk and hanging roots are in landmarks.js */
 kinds.banyan=()=>{const T=start(97),K=[],mid=new V(0,11,0);for(let k=0;k<12;k++){const a=k/12*6.283+(k%2)*.2,r=7.6+(k%3)*1.3;K.push([Math.cos(a)*r,13.7+(k%4)*.6,Math.sin(a)*r,3.7+(k%3)*.5,2.1])}for(let k=0;k<6;k++){const a=k/6*6.283+.5;K.push([Math.cos(a)*4.4,16.4,Math.sin(a)*4.4,4.4,2.4])}K.push([0,17.7,0,4.8,2.6]);
  for(const k of K)T.clump({c:new V(k[0],k[1],k[2]),r:k[3],h:k[4],mid,cols:['#234a22','#3c7a32','#74a84a'],n:46,ln:.85,wd:.24,d:2});return T.done()};
 /* ---- 2.30: more of what grows on Boracay ---- */
 /* a leaf cut into fingers (papaya) or pleats (anahaw): c centre, d the way it points, n its face, R long, k fingers over an arc */
 const star=(T,c,d,n,R,k,arc,notch,c1,c2,droop)=>{const sd=new V().crossVectors(n,d).normalize(),at=(a,q)=>{const v=c.clone().addScaledVector(d,Math.cos(a)*q).addScaledVector(sd,Math.sin(a)*q);v.y-=(droop||0)*q*q/R;return v};
  for(let i=0;i<k;i++){const a=arc*(i/(k-1)-.5),h=arc/(k-1)/2,L=R*(.72+.28*Math.cos(a)),t=at(a,L),u=at(a-h,L*notch),w=at(a+h,L*notch),A=T.mix(c1,c2,.25+.5*(i%2)).clone(),B=T.mix(c1,c2,.95).clone();T.pt(c,n,B);T.pt(u,n,A);T.pt(t,n,A);T.pt(c,n,B);T.pt(t,n,A);T.pt(w,n,A)}};
 /* a long blade that starts at p, rises at el, bends over by curl and is widest in the middle */
 const blade=(T,p0,az,el,curl,L,w,S,c1,c2)=>{const h=new V(Math.cos(az),0,Math.sin(az)),r=new V(-Math.sin(az),0,Math.cos(az)),p=p0.clone(),q=[];let e=el;for(let i=0;i<=S;i++){const s=i/S;q.push([p.clone(),w*Math.pow(Math.sin(Math.PI*Math.min(1,s*.86+.1)),.7)*(i===S?.15:1),e]);p.addScaledVector(h,Math.cos(e)*L/S).addScaledVector(Y,Math.sin(e)*L/S);e-=curl/S}
  for(let i=0;i<S;i++)for(const sd of [1,-1]){const [A,wa,ea]=q[i],[B,wb]=q[i+1],n=new V().copy(Y).multiplyScalar(Math.cos(ea)).addScaledVector(h,-Math.sin(ea)).addScaledVector(r,sd*.35).normalize(),a1=A.clone().addScaledVector(r,sd*wa),b1=B.clone().addScaledVector(r,sd*wb),col=T.mix(c1,c2,(i%2?.6:.2)+(sd>0?.2:0)).clone(),rib=T.mix(c2,'#c4e07a',.45).clone();a1.y-=wa*.3;b1.y-=wb*.3;
   T.pt(A,n,rib);T.pt(a1,n,col);T.pt(b1,n,col);T.pt(A,n,rib);T.pt(b1,n,col);T.pt(B,n,rib)}};
 const X=(a,q,y)=>new V(Math.cos(a)*q,y,Math.sin(a)*q);
 kinds.papaya=lo=>{const T=start(113,lo),top=new V(.12,3.5,0);T.limb(new V(0,-.1,0),top,.15,.09,6,'#a59a83',0,3);if(!lo){for(let i=1;i<7;i++)T.limb(new V(.017*i,.5*i,0),new V(.018*i,.5*i+.05,0),.155-.008*i,.155-.008*i,6,'#857a64',0,1);for(let i=0;i<9;i++){const a=i*2.4;T.ball(new V(.1+Math.cos(a)*.17,3.2-(i/3|0)*.24,Math.sin(a)*.17),.12,i<2?'#e8a13a':'#6f9a3c',1.5)}}
  const n=lo?7:13;for(let i=0;i<n;i++){const a=i*2.4,k=i/(n-1),e=1.05-1.25*k,L=.75+.45*k,p=top.clone().add(new V(Math.cos(a)*Math.cos(e)*L,.05+Math.sin(e)*L,Math.sin(a)*Math.cos(e)*L)),d=X(a,1,-.25-.35*k).normalize(),nn=X(a,.35,1).normalize();if(!lo)T.limb(top,p,.022,.015,3,'#a9b86a',0,1);star(T,p,d,nn,.8,lo?5:7,4.6,.42,k>.9?'#a9a23c':'#3f8a35',k>.9?'#c9b94a':'#7cbc4c',.35)}return T.done()};
 kinds.bamboo=lo=>{const T=start(127,lo),n=lo?7:17;for(let i=0;i<n;i++){const a=i*2.4,q=.12+.085*Math.sqrt(i)*1.6,h=6.2+T.rn()*3.2,ln=.9+T.rn()*1.9,b=X(a,q,-.05),m=X(a,q+ln*.35,h*.62),t=X(a,q+ln*1.25,h),c=['#8aa04a','#a8a84e','#76913f'][i%3];T.limb(b,m,.055,.045,lo?3:4,c,0,1);T.limb(m,t,.045,.012,3,c,.35,2);
   if(lo){if(i%2)T.clump({c:t.clone().add(new V(0,-.9,0)),r:1.0,h:1.4,mid:new V(0,5,0),cols:['#3f6a2c','#6a9a3f','#a2c45e'],n:0});continue}
   for(let k=0;k<7;k++){const u=.3+k*.115+T.rn()*.05,p=m.clone().lerp(t,u<.62?0:(u-.62)/.38);if(u<.62)p.copy(b).lerp(m,.45+u*.85);for(let j=0;j<4;j++){const w=T.rn()*6.283,L=.62+T.rn()*.4,d=new V(Math.cos(w),-.35-T.rn()*.5,Math.sin(w)).normalize(),sd=new V(-Math.sin(w),0,Math.cos(w)).multiplyScalar(.09),nn=new V(Math.cos(w)*.4,1,Math.sin(w)*.4).normalize(),col=T.mix('#4c7a30','#a8cc62',T.rn()).clone(),mm=p.clone().addScaledVector(d,L*.4);T.pt(p,nn,col);T.pt(mm.clone().add(sd),nn,col);T.pt(p.clone().addScaledVector(d,L),nn,col);T.pt(p,nn,col);T.pt(p.clone().addScaledVector(d,L),nn,col);T.pt(mm.clone().sub(sd),nn,col)}}}return T.done()};
 kinds.langka=lo=>tree({seed:131,lo,th:3.6,tr:.3,bark:'#6b5a48',K:[[0,6.9,0,1.3,1.3,28],[.75,5.6,.5,1.35,1.25,26],[-.8,5.5,-.3,1.35,1.25,26],[.1,4.3,-.95,1.3,1.1,22],[-.2,4.2,1.0,1.3,1.1,22]].slice(0,lo?4:5),cols:['#1f4a24','#34742f','#6aa544'],ln:.42,wd:.32,dense:.85,
   more:T=>{if(!lo)for(const [x,y,z,q] of [[.34,1.6,.1,.24],[-.3,2.2,.18,.27],[.08,2.7,-.36,.22],[-.2,1.1,-.26,.2]])T.ball(new V(x,y,z),q,'#a9a044',1.55)}});
 kinds.ipil=lo=>{const T=start(137,lo),mid=new V(0,2.6,0),cs=['#4f7a3a','#7da653','#b4cf7c'];[[.9,4.6,.3,.95],[-.8,4.9,.5,.9],[.1,5.6,-.5,1.0],[-.3,3.9,-1.0,.75],[1.0,3.7,-.7,.7]].slice(0,lo?3:5).forEach(([x,y,z,q],i)=>{T.limb(new V(x*.08,-.05,z*.08),new V(x*.8,y-.2,z*.8),.075,.025,lo?3:4,'#8a7d68',.2,3);T.clump({c:new V(x,y,z),r:q,h:q*.55,mid,cols:cs,n:lo?0:34,ln:.42,wd:.13});if(!lo)for(let k=0;k<4;k++){const w=T.rn()*6.28;T.limb(new V(x+Math.cos(w)*q*.7,y-.1,z+Math.sin(w)*q*.7),new V(x+Math.cos(w)*q*.75,y-.55,z+Math.sin(w)*q*.75),.025,.012,3,'#7a5230',0,1)}});return T.done()};
 kinds.narra=lo=>tree({seed:139,lo,th:7.2,tr:.36,bark:'#7d6e5c',K:[[0,10.6,0,2.0,1.3,30],[1.9,9.3,.6,1.6,1.05,24],[-1.6,9.5,1.1,1.6,1.05,24],[-.7,9.0,-1.9,1.55,1.0,22],[1.0,8.4,-1.5,1.3,.9,18],[-2.0,8.0,-.4,1.2,.8,16]].slice(0,lo?4:6),cols:['#2b5a2a','#4c8a38','#8cbc52'],ln:.42,wd:.25,dense:.85,spot:['#d9b43a',.10,.35]});
 kinds.mast=lo=>{const T=start(149,lo),mid=new V(0,3.4,0);T.limb(new V(0,-.05,0),new V(0,1.4,0),.12,.09,5,'#75654f',0,1);const n=lo?3:5;for(let i=0;i<n;i++){const k=i/(n-1);T.clump({c:new V(0,1.5+5.4*k,0),r:.86-.5*k,h:lo?1.9-.4*k:1.25-.25*k,mid:new V(0,1+4.6*k,0),cols:['#1f4e26','#34752f','#70ab46'],n:lo?0:20,ln:.62,wd:.13})}return T.done()};
 kinds.traveller=lo=>{const T=start(151,lo),b=new V(0,1.5,0);T.limb(new V(0,-.05,0),b,.2,.22,6,'#8b7a62',0,1);const n=lo?7:13;for(let i=0;i<n;i++){const k=i/(n-1)*2-1,a=k*1.32,dir=new V(Math.sin(a),Math.cos(a),(i%2?.03:-.03)),s=b.clone().add(new V(k*.18,.08*(1-Math.abs(k)),0)),e=s.clone().addScaledVector(dir,1.75);T.limb(s,e,.055,.03,3,'#9fb04e',0,1);
   const q=[],S=lo?2:4,p=e.clone();let ang=a;const L=1.65;for(let j=0;j<=S;j++){q.push([p.clone(),.30*Math.pow(Math.sin(Math.PI*Math.min(1,j/S*.86+.1)),.6)*(j===S?.2:1),ang]);p.add(new V(Math.sin(ang)*L/S,Math.cos(ang)*L/S,0));ang+=k*.55/S+.02}
   for(let j=0;j<S;j++)for(const sd of [1,-1]){const [A,wa,aa]=q[j],[B,wb]=q[j+1],o=new V(Math.cos(aa),-Math.sin(aa),.25*sd),nn=new V(-.2*sd,.35,1).normalize(),c=T.mix('#3c8436','#86c353',(j%2?.65:.25)+(sd>0?.15:0)).clone(),rb=T.mix('#86c353','#d6e88e',.5).clone(),a1=A.clone().addScaledVector(o,sd*wa),b1=B.clone().addScaledVector(o,sd*wb*(j%2?.8:1));T.pt(A,nn,rb);T.pt(a1,nn,c);T.pt(b1,nn,c);T.pt(A,nn,rb);T.pt(b1,nn,c);T.pt(B,nn,rb)}}return T.done()};
 kinds.anahaw=lo=>{const T=start(157,lo),top=new V(.05,2.6,0);T.limb(new V(0,-.05,0),top,.14,.11,5,'#7b6a55',0,2);const n=lo?7:14;for(let i=0;i<n;i++){const a=i*2.4,k=i/(n-1),e=1.25-1.65*k,L=.9+.25*k,p=top.clone().add(new V(Math.cos(a)*Math.cos(e)*L,Math.sin(e)*L,Math.sin(a)*Math.cos(e)*L)),d=new V(Math.cos(a)*Math.cos(e-.5),Math.sin(e-.5),Math.sin(a)*Math.cos(e-.5)),nn=X(a,-Math.sin(e-.5),Math.cos(e-.5)).normalize();if(!lo)T.limb(top,p,.025,.018,3,'#8f9a4e',0,1);star(T,p,d,nn,.92,lo?6:11,4.9,.80,k>.92?'#a08a48':'#2f7432',k>.92?'#c2a95c':'#6fb04a',.22)}return T.done()};
 kinds.frangipani=(lo,fl)=>{const T=start(163+(fl?4:0),lo),E=[];const fork=(p,a,e,L,q,d)=>{const t=p.clone().add(new V(Math.cos(a)*Math.cos(e)*L,Math.sin(e)*L,Math.sin(a)*Math.cos(e)*L));T.limb(p,t,q,q*.72,lo?3:5,'#9a9184',.05,1);if(d===0){E.push([t,a]);return}const m=d===2?3:2;for(let i=0;i<m;i++)fork(t,a+(i-(m-1)/2)*(d===2?2.09:1.15)+T.rn()*.3,Math.max(.25,e-.42+T.rn()*.25),L*.72,q*.72,d-1)};fork(new V(0,-.05,0),.3,1.5,1.05,.13,2);
  E.forEach(([t,a],k)=>{const n=lo?4:9;for(let i=0;i<n;i++)blade(T,t,a+i*2.4,.75-.075*i,.9,.62,.105,lo?1:2,'#2f7a34','#74b54e');if(lo)return;for(let j=0;j<4;j++){const w=j*1.7+k,c=t.clone().add(new V(Math.cos(w)*.13,.2+.05*(j%2),Math.sin(w)*.13)),nn=X(w,.5,1).normalize(),d=new V().crossVectors(nn,new V(Math.sin(w),0,-Math.cos(w))).normalize();star(T,c,d,nn,.12,5,5.03,.5,fl||'#f8f4ea',fl?'#f7b9cd':'#fffdf4',0);T.ball(c.clone().addScaledVector(nn,.015),.028,'#f2c13a')}});return T.done()};
 /* flowering bushes for walls and hedges: 0 bougainvillea, 1 hibiscus, 2 croton with red and yellow leaves */
 kinds.bush=(k,lo)=>{const T=start(167+k*9,lo),mid=new V(0,.1,0),o=[{cols:['#2f6a30','#4a8f3c','#86bb52'],spot:['#d6338a',.72,-.3],ln:.24,wd:.34},{cols:['#23582a','#3a7d34','#74ad48'],spot:['#e2382c',.16,-.2],ln:.28,wd:.32},{cols:['#33481f','#5f7a2e','#a3a63c'],spot:['#c23f2c',.42,-.6],ln:.34,wd:.17}][k];
  for(const [x,y,z,q] of [[0,.52,0,.55],[.42,.38,.16,.38],[-.36,.36,-.14,.36]].slice(0,lo?1:3))T.clump(Object.assign({c:new V(x,y,z),r:q,h:q*1.02,mid,n:lo?0:q>.5?40:20},o));return T.done()};
 /* 2.31 what grows on the ground in the woods: 0 fern, 1 gabi (taro), 2 cogon grass, 3 coconut seedling, 4 red ginger, 5 a dead palm frond with coconuts */
 kinds.under=k=>{const T=start(211+k*7,0),O=new V(0,-.03,0);
  if(k===0)for(let i=0;i<13;i++)blade(T,O,i*2.4,1.15-.055*i,1.5,.85+.15*(i%3),.11,3,i%3?'#2f7030':'#437f35',i%2?'#7db84f':'#96c95e');
  if(k===1)for(let i=0;i<7;i++){const a=i*2.4,h=.42+.09*(i%4),t=new V(Math.cos(a)*(.18+.05*i),h,Math.sin(a)*(.18+.05*i));T.limb(O,t,.018,.012,3,'#6f8f45',0,1);blade(T,t,a,-.15-.05*(i%3),.55,.52,.21,2,'#2c6a34',i%2?'#5fa348':'#7ab957')}
  if(k===2)for(let i=0;i<16;i++)blade(T,new V(Math.cos(i*2.4)*.1,-.03,Math.sin(i*2.4)*.1),i*2.4,1.45-.03*i,.75,.7+.12*(i%4),.022,2,i%4?'#6d8f3c':'#9a8f4a',i%3?'#b9c96a':'#d8c67c');
  if(k===3){T.ball(new V(0,.06,0),.14,'#8a6a42',.9);for(let i=0;i<6;i++)blade(T,new V(0,.1,0),i*2.4,1.42-.13*i,.7,1.15-.06*i,.12,3,'#4c8a34','#a2cc58')}
  if(k===4)for(let i=0;i<6;i++){const a=i*2.4,q=.12+.03*i,b=new V(Math.cos(a)*q,-.03,Math.sin(a)*q),t=new V(Math.cos(a)*q*2,.95+.08*(i%3),Math.sin(a)*q*2);T.limb(b,t,.02,.014,3,'#5f8a3c',0,1);for(let j=1;j<5;j++)blade(T,b.clone().lerp(t,j/5+.1),a+j*2.7,.6,.8,.5,.12,2,'#2a6a30','#69aa48');if(i<3)for(let j=0;j<5;j++)blade(T,t.clone().add(new V(0,j*.035,0)),j*2.4,.9+.1*j,.3,.16,.045,1,'#a81f2a','#ee4a3c')}
  if(k===5){T.limb(new V(-1.1,.04,0),new V(1.0,.07,.12),.035,.012,3,'#a58653',.1,2);for(let i=0;i<9;i++)for(const sd of [1,-1])blade(T,new V(-.7+i*.2,.06,.01*i),sd*(1.25-.05*i),.12,.35,.5-.03*Math.abs(i-4),.035,1,'#8a6a3c',i%2?'#c2a468':'#ab8d55');for(const [x,z,c] of [[.2,.62,'#8a6440'],[-.35,.72,'#7a8a3c'],[.75,-.5,'#94704a']])T.ball(new V(x,.1,z),.125,c,.95)}
  return T.done()};
 kinds.putBanyan=()=>{const b=ISL.banyan;if(!b||kinds.up||!TREES3D.ready)return;kinds.up=1;const g=kinds.banyan(),o=new THREE.Object3D();g.setAttribute('iChar',new THREE.InstancedBufferAttribute(new Float32Array(1),1));const im=new THREE.InstancedMesh(g,TREES3D.mat,1);o.position.set(b[0],b[1],b[2]);o.updateMatrix();im.setMatrixAt(0,o.matrix);im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array([1,1,1]),3);im.customDepthMaterial=TREES3D.depthMat;im.frustumCulled=false;im.castShadow=im.receiveShadow=true;scene.add(im)};
 return kinds})();
M.trees=[LEAF.rain(),LEAF.rainBig()];
//@@ 0260 TREES, TK, treeModels, plantForest, buildTreeSprites

// ---------- trees ----------
// Sixteen kinds of tree (eight of them coconut palms) are small low-poly 3D models (treeModels()), drawn as instances
// by the 3D trees module (TREES3D, buildTrees3D). Trees go wherever the tree map (boracay_trees.png) is green, plus the palms and shade
// trees placed along roads and beaches; a palm's yaw turns its lean, so the leaning ones lean out toward the sea.
const TREES=[];   // [type,x,y,z,scale,yaw]: yaw (palms only, optional) turns the palm's +x lean that way
const TK=['palm','palm tall','palm leaning','young palm','rain tree','big rain tree','flame tree','mango','agoho pine','banana','bush','bougainvillea','palm slim','palm skirt','palm clump','palm windswept','papaya','bamboo','langka','ipil-ipil','narra','mast tree',"traveller's palm",'anahaw','kalachuchi','pink kalachuchi','manila palm'];
const MANILA=[5.2,.2,11,{seed:29,len:2.3,r:.62,dead:0,nuts:2,bend:.2}];
/* 2.30: what grows where. A tree keeps its place; which kind it is depends on the spot: garden trees round the hotels, fruit trees and
   bamboo round the houses, tall narra in the woods. The beach keeps its palms, agoho and talisay */
function treeKind(t,x,z){if(ISL.wbSand&&ISL.wbSand(x,z))return t;const V=treeKind;
 if(!V.G){V.G=new Map();V.H=new Map();for(const b of ISL.D.buildings)if(b.p.length>5){const m=b.k==='hotel'?V.H:V.G,k=Math.floor(b.p[0]/22)*100000+Math.floor(-b.p[1]/22);m.set(k,(m.get(k)||0)+1)}}
 const nr=m=>{let n=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)n+=m.get((Math.floor(x/22)+a)*100000+Math.floor(z/22)+b)||0;return n},h=PALM.hash(x*1.7+3,z*.9),pal=PALM.T.includes(t),pick=s=>s[Math.floor(h*s.length)],o=pick;
 if(t===10||t===11)return t;
 if(nr(V.H)>=1)return pal?(h<.62?t:o([26,26,26,23])):o([t,t,24,25,22,22,21,21,26,23,6,24]);
 if(nr(V.G)>=2)return pal?(h<.82?t:o([26,16,16,23,19])):t===9?o([9,9,16,16,16,17]):o([t,t,t,18,18,7,16,19,24,6,17]);
 return pal?t:t===9?o([9,9,9,16,17]):t===8?o([8,8,19,20]):o([t,t,t,20,20,18,19,17])}
function treeModels(){if(treeModels.c)return treeModels.c;
 const bush=(c1,c2,c3)=>kit([[ICO(1.05),c1,[0,.85,0]],[ICO(.85),c2,[.75,.65,.3]],[ICO(.8),c3,[-.7,.7,-.25]],[ICO(.7),c2,[.1,1.35,-.4]]]);
 return treeModels.c=[M.palms[0],M.palms[1],M.palms[2],M.palms[3],M.trees[0],M.trees[1],LEAF.flame(),LEAF.mango(),LEAF.agoho(),LEAF.banana(),bush('#4f9a40','#5fb04c','#3f8a3c'),bush('#4f9a40','#e0489a','#d23b8a'),...M.palms.slice(4),
  LEAF.papaya(),LEAF.bamboo(),LEAF.langka(),LEAF.ipil(),LEAF.narra(),LEAF.mast(),LEAF.traveller(),LEAF.anahaw(),LEAF.frangipani(),LEAF.frangipani(0,'#f29ac0'),palm(...MANILA)];
}
// the tree map says where things grow: plant a tree or a bush on most green pixels
function plantForest(D,image){
 const W=1024,Hh=Math.round(W*image.height/image.width),c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d');x.drawImage(image,0,0,W,Hh);
 const px=x.getImageData(0,0,W,Hh).data,SX=ISL.SX,SY=ISL.SY;
 // road edges, so nothing grows on a road
 const RHW={primary:4,secondary:3.75,tertiary:3.25,unclassified:2.5,residential:2.5,service:1.75,pedestrian:3.5,footway:.9,path:.8,track:1.5},RG=new Map();
 for(const r of D.roads){const hw=(RHW[r.c]||1.5)+(r.c==='primary'||r.c==='secondary'||r.c==='tertiary'?2.3:1.4);for(let i=0;i<r.p.length/2-1;i++){const a=[r.p[2*i],-r.p[2*i+1]],b=[r.p[2*i+2],-r.p[2*i+3]];
  for(let gx=Math.floor((Math.min(a[0],b[0])-hw)/32);gx<=Math.floor((Math.max(a[0],b[0])+hw)/32);gx++)for(let gz=Math.floor((Math.min(a[1],b[1])-hw)/32);gz<=Math.floor((Math.max(a[1],b[1])+hw)/32);gz++){const k=gx*100000+gz;(RG.get(k)||RG.set(k,[]).get(k)).push([a[0],a[1],b[0],b[1],hw])}}}
 const onRoad=(x,z)=>{const L=RG.get(Math.floor(x/32)*100000+Math.floor(z/32));if(!L)return false;for(const [ax,az,bx,bz,hw] of L){const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1;let t=((x-ax)*ex+(z-az)*ez)/l2;t=t<0?0:t>1?1:t;if(Math.hypot(ax+ex*t-x,az+ez*t-z)<hw)return true}return false};
 let rs=29;const Rn=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 ISL.onRoad=onRoad;
 const pick=coast=>{const r=Rn();return coast?(r<.55?PALM.T[PALM.pick(PALM.mix.coast,Rn())]:r<.7?8:r<.85?10:r<.92?11:9):(r<.28?PALM.T[PALM.pick(PALM.mix.wood,Rn())]:r<.42?4+Math.floor(Rn()*2):r<.54?7:r<.58?6:r<.62?8:r<.7?9:r<.9?10:11)};
 const cw=SX/W,ch=SY/Hh;let n=0;
 for(let row=0;row<Hh;row++)for(let col=0;col<W;col++){const i=(row*W+col)*4,r=px[i],g=px[i+1],b=px[i+2];
  if(!(g>r*1.04&&g>b*1.02&&g>45&&g<215))continue;
  if(Rn()>.42)continue;   // about one plant per 130 m² of green, enough to read as woods without swamping a phone
  for(let k=0;k<1;k++){
   const xw=-SX/2+(col+Rn())*cw,zw=-SY/2+(row+Rn())*ch;if(zw>3600)continue;
   const e=islandElev(xw,zw);if(e<.5)continue;
   if(pushOutB(xw,zw,1.6)||onRoad(xw,zw)||inDeck(xw,zw,1))continue;
   const t=treeKind(k===1?(Rn()<.7?10:11):pick(ISL.elev0(xw,zw)<4),xw,zw);
   {const s=Rn();TREES.push(PALM.T.includes(t)?[t,xw,islandH(xw,zw),zw,.8+s*.45,PALM.yaw(xw,zw,PALM.hash(xw,zw))]:[t,xw,islandH(xw,zw),zw,(t>20?.85:.75)+s*.5])}n++;if(t<10||t>11)addCirc(xw,zw,.35)}}
 ISL.counts.forest=n;
}
function buildTreeSprites(){   // (name kept for the loader) the trees are 3D instances now: see TREES3D
 // no bushes anywhere: drop the two bush kinds wherever they were planted
 for(let i=TREES.length-1;i>=0;i--)if(TREES[i][0]===10||TREES[i][0]===11)TREES.splice(i,1);
 buildTrees3D();try{buildUnder()}catch(e){console.warn(e)}
}
/* 2.31: ferns, gabi, cogon grass, coconut seedlings, ginger and fallen fronds under the trees, away from walls, roads, decks and beaches.
   You walk and drive straight through them; only what is near the camera is drawn (PROPCULL) */
function buildUnder(){if(typeof LITE!=='undefined'&&LITE>1||!ISL.onRoad)return;const K=[0,1,2,3,4,5].map(LEAF.under),L=K.map(()=>[]);let rs=733,n=0;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 for(const t of TREES){if(n>=60000)break;const x0=t[1],z0=t[3],pal=PALM.T.includes(t[0]);if(z0>3600||islandElev(x0,z0)<1.2||ISL.wbSand&&ISL.wbSand(x0,z0))continue;
  /* in patches: a few plants of mostly one kind together, then bare ground, as it is in real woods */
  const m=R(),c=m<.38?4+Math.floor(R()*4):m<.7?1:0,a0=R()*6.283,d0=1+R()*2.6,cx=x0+Math.cos(a0)*d0,cz=z0+Math.sin(a0)*d0,q0=R(),k0=q0<.42?0:q0<.62?1:q0<.9?2:4;
  for(let i=0;i<c;i++){const a=i*2.4+a0,d=i?.55+.42*Math.sqrt(i)+R()*.5:0,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d,q=R();
   if(pushOutB(x,z,1.5)||ISL.onRoad(x,z)||inDeck(x,z,1)||ISL.wbSand&&ISL.wbSand(x,z))continue;
   const k=pal&&!i&&q<.45?(q<.27?5:3):q<.8?k0:q<.9?0:2;L[k].push([x,islandH(x,z),z,R()*6.3,k===5?.9+R()*.4:.95+R()*.8]);n++}}
 K.forEach((g,i)=>{const im=place(g,L[i],false);if(im)im.userData.far=[70,75,60,85,80,55][i]});ISL.counts.under=L.map(l=>l.length)}
//@@ 0610 PALM

// ---------- palms: kinds, planting mixes and facing (the models are palm() and M.palms in the street-detail kit) ----------
// the palm kinds: the TREES type of each M.palms entry, how many viewing directions are baked per palm, and planting
// mixes (M.palms indices, one character per 5%) for the beach row, beach sand, the coastal woods and inland woods/gardens
const PALM={T:[0,1,2,3,12,13,14,15],ND:8,mix:{row:'22222222777000661133',sand:'22222200007733661155',coast:'22220000733366111554',wood:'11114440000555333662'},
 pick:(m,r)=>+m[Math.min(m.length-1,Math.floor(r*m.length))],hash:(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)},
 // facing (yaw) that leans a palm toward the sea on sloping ground near the coast, r in 0..1 jitters it; elsewhere any way
 yaw:(x,z,r)=>{const gx=islandElev(x+4,z)-islandElev(x-4,z),gz=islandElev(x,z+4)-islandElev(x,z-4);return Math.hypot(gx,gz)>.05&&ISL.elev0(x,z)<4?Math.atan2(gz,-gx)+(r-.5)*1.2:r*6.283}};
//@@ 1080 TREES3D, treesShader, treeModelsLo, buildTrees3D, treesNear, TREES3D.refresh, TREES3D.burn, …
// ---------- 3D trees: instanced low-poly toon trees with wind, LOD and fire ----------
// Every TREES entry is drawn as an instance of its kind's 3D model (treeModels(): the palms of the street kit, rain trees,
// flame tree, mango, agoho, banana...). Three tiers per kind, each one InstancedMesh refilled from a 64 m cell grid when
// the camera has moved 4 m: only cells inside the view frustum (widened for movement and shadows); full model,
// shadow-casting if also inside the sun's shadow box (round sun.target, capped by TREES3D.shR), to TREES3D.nearR (90 m,
// 70 on phones; everything in view for the map camera), a reduced model without shadow (treeModelsLo(): palms with fewer, coarser fronds) out to the fog.
// Wind sway and the burnt look are done in the vertex shader (the same code in the shadow depth material).
// API: TREES3D.burn(i) sets TREES[i] alight (false if it can't), TREES3D.burning() count, TREES3D.burned (trees burnt out so far, for the score screen), TREES3D.stats,
//  TREES3D.refresh(true) to force a refill. Toppling (DMG): t.sg/t.si still exist; writing t.sg.attributes.iSize.needsUpdate
//  (what dmgTopple does) refills the instances, and a tree with t.down is left out. t[5] holds every tree's yaw.
var TREES3D={   // var: other modules test typeof TREES3D before this line runs
 ready:false,nearR:LOWQ?70:90,shR:LOWQ?110:180,ly:0,cull:true,_d:new THREE.Vector3(),cell:64,maxBurn:8,wind:{value:0},M:[],gen:0,lx:1e9,lz:1e9,lf:0,dirty:true,refreshMs:0,
 BI:new Int32Array(8).fill(-1),BT:new Float32Array(8),BD:new Float32Array(8),BX:new Float32Array(8),BY:new Float32Array(8),BZ:new Float32Array(8),BR:new Float32Array(8),
 BE:new Float32Array(8),BS:new Float32Array(8),BQ:new Float32Array(8),burnN:0,burned:0,stats:{trees:0,near:0,shadow:0,far:0,burned:0,spread:0,drawn:0},
 burning(){return this.burnN}};
function treesShader(depth){
 return s=>{s.uniforms.uWind=TREES3D.wind;s.uniforms.uWet=WET;
  s.vertexShader=(depth?'#ifndef USE_COLOR\nattribute vec3 color;\n#endif\n':'')+'attribute float iChar;uniform float uWind;uniform vec4 uWet;\n'+(depth?'varying vec3 vDp;\n':'attribute float aLf;varying vec4 vLf;\n')+s.vertexShader.replace('#include <begin_vertex>',(depth?'':'vLf=vec4(position,aLf);\n')+
`vec3 transformed=vec3(position);float tLeaf=step(color.r*1.03,color.g);
#ifdef USE_INSTANCING
vec2 tIP=vec2(instanceMatrix[3].x,instanceMatrix[3].z);
#else
vec2 tIP=vec2(0.);
#endif
float tH=max(position.y,0.),tPh=uWind*1.1+tIP.x*.045+tIP.y*.06,tSw=(sin(tPh)+.45*sin(tPh*2.3+1.7))*.0016*tH*tH*(1.-.6*iChar);
transformed.x+=tSw;transformed.z+=tSw*.5;
float tFl=tLeaf*sin(uWind*3.1+position.x*1.7+position.z*1.3+tIP.x)*.012*min(tH,8.);transformed.y+=tFl;transformed.x+=tFl*.6;
#if __VERSION__>=300
if(iChar>.7&&tLeaf>.5&&fract(sin(floor(float(gl_VertexID)/3.)*12.9898)*43758.55)<(iChar-.7)*3.)transformed=vec3(0.,-60.,0.);
#endif
`);
  /* 2.33: dappled light: the leaves let spots of sun through. The spots are worked out where the ray meets the ground, so a hole goes
     right through the crown, and they drift a little with the wind */
  if(depth&&!LITE){s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 dw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\ndw=instanceMatrix*dw;\n#endif\nvDp=vec3(dw.x+.6*dw.y,dw.z-.36*dw.y,tLeaf*step(1.6,position.y));}');
   s.fragmentShader='varying vec3 vDp;uniform float uWind;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 if(vDp.z>.5){vec2 q=vDp.xy+vec2(sin(uWind*1.1+vDp.y*.21),cos(uWind*.83+vDp.x*.17))*.16;vec2 i=floor(q*1.55),f=fract(q*1.55)-.5;vec3 h=fract(vec3(i.xyx)*vec3(.1031,.1030,.0973));h+=dot(h,h.yzx+33.33);vec3 k=fract((h.xxy+h.yzz)*h.zyx);
  if(length((f-(k.xy-.5)*.5)*vec2(1.,.8+.5*k.x))<.17+.26*k.z&&k.y>.22)discard;}`)}
  if(!depth)s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb=mix(vColor.rgb,vec3(.1,.085,.075),clamp(iChar*(color.g>color.r*1.03?1.3:.8),0.,1.));\nvColor.rgb=mix(vColor.rgb,vec3(dot(vColor.rgb,vec3(.3,.59,.11))),uWet.z*.22)*(1.-.24*uWet.z);');
  /* 2.29: leaves on the clumps of the shade trees (aLf): a dapple of light and dark, and a ragged edge; both melt away with distance */
  if(!depth)s.fragmentShader='varying vec4 vLf;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(vLf.w>.5){vec3 q=vLf.xyz;float w=length(fwidth(q)),k=1.-smoothstep(.05,.22,w);q*=1.25;float a=sin(q.x*7.+2.*sin(q.y*5.))*sin(q.y*8.+2.*sin(q.z*6.))*sin(q.z*7.5+2.*sin(q.x*5.5)),b=sin(q.x*17.+3.*sin(q.z*9.))*sin(q.y*19.+3.*sin(q.x*8.))*sin(q.z*18.+3.*sin(q.y*10.)),n=a*.7+b*.75;
  float rim=abs(dot(normalize(vNormal),normalize(vViewPosition)));if(k>.1&&rim<.34+.5*n*k)discard;
  diffuseColor.rgb*=1.+k*(.15*smoothstep(.02,.16,n)-.26*smoothstep(.02,.18,-n))-.03;}`)}
}
// the reduced models for the far tier: palms rebuilt with lo (half the fronds, each a few flat blades, a four-sided trunk)
function treeModelsLo(){if(treeModelsLo.c)return treeModelsLo.c;const f=treeModels(),P=PALM_ARGS.map(a=>palm(a[0],a[1],a[2],Object.assign({},a[3],{lo:1})));
 const L={4:LEAF.rain(1),5:LEAF.rainBig(1),6:LEAF.flame(1),7:LEAF.mango(1),8:LEAF.agoho(1),9:LEAF.banana(1),16:LEAF.papaya(1),17:LEAF.bamboo(1),18:LEAF.langka(1),19:LEAF.ipil(1),20:LEAF.narra(1),21:LEAF.mast(1),22:LEAF.traveller(1),23:LEAF.anahaw(1),24:LEAF.frangipani(1),25:LEAF.frangipani(1,'#f29ac0'),
  26:palm(MANILA[0],MANILA[1],MANILA[2],Object.assign({},MANILA[3],{lo:1}))};
 return treeModelsLo.c=f.map((g,t)=>{const k=PALM.T.indexOf(t);return k<0?L[t]||g:P[k]})}
function buildTrees3D(){
 const S=TREES3D,N=TREES.length,full=treeModels(),lo=treeModelsLo(),NT=full.length;
 const mat=toon({vertexColors:true,side:THREE.DoubleSide});mat.onBeforeCompile=treesShader(false);try{CAMX.cutMat(mat)}catch(e){}
 const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});dm.onBeforeCompile=treesShader(true);
 S.mat=mat;S.depthMat=dm;
 S.MAT=new Float32Array(N*16);S.COL=new Float32Array(N*3);S.CHAR=new Float32Array(N);S.TY=new Uint8Array(N);S.GEN=new Int32Array(N);S.LOC=new Int16Array(N);S.LSL=new Int32Array(N);
 S.cells=new Map();S.cy=new Map();const cnt=new Int32Array(NT),o=new THREE.Object3D();o.rotation.order='YXZ';
 let rs=41;const Rn=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
 const stub={attributes:{iSize:{array:new Float32Array(N*3+3),set needsUpdate(v){S.dirty=true}}}};
 for(let i=0;i<N;i++){const t=TREES[i],ty=t[0];if(t[5]==null)t[5]=Rn()*6.283;const pal=PALM.T.includes(ty),s=t[4];
  o.position.set(t[1],t[2]-.05,t[3]);o.rotation.set((Rn()-.5)*(pal?.03:.09),t[5],(Rn()-.5)*(pal?.03:.09));{const v=PALM.hash(t[1],t[3]*1.3),w=pal?1:.9+v*.24;o.scale.set(s*w,s*(.94+Rn()*.12)*(pal?1:1.09-v*.2),s*w)}o.updateMatrix();o.matrix.toArray(S.MAT,i*16);
  const k=Rn()*2-1,b=.93+Rn()*.12;{const u=pal?1:.9+.2*PALM.hash(t[3],t[1]);S.COL[i*3]=b*u*(1+.10*k);S.COL[i*3+1]=b*u*(1+.02*k);S.COL[i*3+2]=b*u*(1-.12*k)}
  S.TY[i]=ty;cnt[ty]++;t.sg=stub;t.si=i;const ck=Math.floor(t[1]/S.cell)*100000+Math.floor(t[3]/S.cell);(S.cells.get(ck)||S.cells.set(ck,[]).get(ck)).push(i);
  const yr=S.cy.get(ck);if(!yr)S.cy.set(ck,[t[2],t[2]+22*s]);else{yr[0]=Math.min(yr[0],t[2]);yr[1]=Math.max(yr[1],t[2]+22*s)}}
 // the centre and spread of each kind's foliage (where its fire burns)
 S.CR=full.map(g=>{const p=g.attributes.position,c=g.attributes.color;let x=0,y=0,z=0,n=0,r=0;for(let i=0;i<p.count;i++)if(c.getY(i)>c.getX(i)*1.03){x+=p.getX(i);y+=p.getY(i);z+=p.getZ(i);n++}
  n=n||1;x/=n;y/=n;z/=n;for(let i=0;i<p.count;i++)if(c.getY(i)>c.getX(i)*1.03)r+=Math.hypot(p.getX(i)-x,p.getZ(i)-z);return [x,y,z,Math.max(.6,r/n)]});
 const mk=(src,cap,shadow,recv)=>{const g=new THREE.BufferGeometry();for(const a of ['position','normal','color','aLf'])if(src.attributes[a])g.setAttribute(a,src.attributes[a]);
  g.setAttribute('iChar',new THREE.InstancedBufferAttribute(new Float32Array(cap),1).setUsage(THREE.DynamicDrawUsage));
  const m=new THREE.InstancedMesh(g,mat,cap);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3).setUsage(THREE.DynamicDrawUsage);
  m.count=0;m.visible=false;m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=recv;if(shadow)m.customDepthMaterial=dm;scene.add(m);return m};
 S.M=[0,1,2].map(tier=>full.map((g,t)=>cnt[t]?mk(tier===2?lo[t]:g,cnt[t],tier===0,tier<2):null));
 S.CNT=new Int32Array(3*NT);S.NT=NT;S.ready=true;S.stats.trees=N;
 S.tris=full.map(g=>g.attributes.position.count/3|0);S.trisLo=lo.map(g=>g.attributes.position.count/3|0);
 if(ISL.counts)ISL.counts.trees3d={trees:N,kinds:cnt.filter(n=>n).length};
 if(typeof DMG!=='undefined')DMG.on('boom',(x,z)=>treesNear(x,z,9,i=>{TREES3D.burn(i)}));
 TREES3D.refresh(true);
}
function treesNear(x,z,r,f){const S=TREES3D,C=S.cell;for(let a=Math.floor((x-r)/C);a<=Math.floor((x+r)/C);a++)for(let b=Math.floor((z-r)/C);b<=Math.floor((z+r)/C);b++){const L=S.cells.get(a*100000+b);if(L)for(const i of L){const t=TREES[i];if(Math.abs(t[1]-x)<r&&Math.abs(t[3]-z)<r&&Math.hypot(t[1]-x,t[3]-z)<r)f(i)}}}
TREES3D.refresh=function(force){
 // the camera being drawn with: the chase camera, or the overhead / map camera (then distances are taken from its focus)
 let cm='chase';try{cm=camMode}catch(_){}   // camMode is declared further down the script
 const vc=cm!=='chase'?cam:pcam,orth=!!vc.isOrthographicCamera,fo=orth?sun.target.position:vc.position;
 const S=this,cp=vc.position,cx=fo.x,cz=fo.z,ff=scene.fog&&scene.fog.far<1e4?scene.fog.far+20:1100,d=vc.getWorldDirection(S._d),yw=Math.atan2(d.x,d.z),zm=orth?(vc.right-vc.left)/vc.zoom:vc.fov*vc.aspect;
 let dy=yw-S.ly;dy=Math.abs(Math.atan2(Math.sin(dy),Math.cos(dy)));
 const tg=sun.target.position,tx=tg.x,tz=tg.z;
 if(!force&&!S.dirty&&Math.abs(cx-S.lx)<4&&Math.abs(cz-S.lz)<4&&Math.abs(cp.y-S.lcy)<4&&Math.abs(d.y-S.ldy)<.12&&zm===S.lzm&&ff===S.lf&&dy<.12&&Math.abs(tx-S.ltx)<4&&Math.abs(tz-S.ltz)<4&&sun.castShadow===S.lsc)return;
 // cells outside the view frustum are skipped (widened for moving 4 m / turning 0.12 rad before the next refill, and for
 // shadows falling into view); only trees inside the sun's shadow box (its half-width x 1.24 + 10 m round the target) cast shadows
 vc.updateMatrixWorld();S._pm=S._pm||new THREE.Matrix4();S._fr=S._fr||new THREE.Frustum();S._bx=S._bx||new THREE.Box3();
 S._pm.multiplyMatrices(vc.projectionMatrix,vc.matrixWorldInverse);S._fr.setFromProjectionMatrix(S._pm);const FR=S._fr,BX=S._bx,cull=S.cull;
 const shc=sun.shadow.camera,sR=Math.min(S.shR,(shc.right-shc.left)*.62+10),sR2=sun.castShadow?sR*sR:-1;S.ly=yw;S.ltx=tx;S.ltz=tz;S.lsc=sun.castShadow;S.lcy=cp.y;S.ldy=d.y;S.lzm=zm;
 const t0=performance.now();S.lx=cx;S.lz=cz;S.lf=ff;S.dirty=false;const g=++S.gen,NT=S.NT,CNT=S.CNT,C=S.cell,nr2=S.nearR*S.nearR,ff2=ff*ff,MAT=S.MAT,COL=S.COL,CH=S.CHAR;CNT.fill(0);
 for(let a=Math.floor((cx-ff)/C);a<=Math.floor((cx+ff)/C);a++){const dx=Math.max(0,Math.abs((a+.5)*C-cx)-C/2);
  for(let b=Math.floor((cz-ff)/C);b<=Math.floor((cz+ff)/C);b++){const dz=Math.max(0,Math.abs((b+.5)*C-cz)-C/2);if(dx*dx+dz*dz>ff2)continue;const ck=a*100000+b,L=S.cells.get(ck);if(!L)continue;
   if(cull){const yr=S.cy.get(ck),m=orth?16:10+Math.sqrt(dx*dx+dz*dz)*.13;BX.min.set(a*C-m,yr[0]-m,b*C-m);BX.max.set((a+1)*C+m,yr[1]+m,(b+1)*C+m);if(!FR.intersectsBox(BX))continue}
   for(let q=0;q<L.length;q++){const i=L[q],t=TREES[i];if(t.down)continue;const ex=t[1]-cx,ez=t[3]-cz,d2=ex*ex+ez*ez;if(d2>ff2)continue;
    const sx=t[1]-tx,sz=t[3]-tz,near=orth||d2<nr2,tier=near&&sx*sx+sz*sz<sR2?0:near?1:2,ty=S.TY[i],m=S.M[tier][ty],ci=tier*NT+ty,n=CNT[ci]++,A=m.instanceMatrix.array,o=n*16,p=i*16;
    for(let k=0;k<16;k++)A[o+k]=MAT[p+k];const Cc=m.instanceColor.array;Cc[n*3]=COL[i*3];Cc[n*3+1]=COL[i*3+1];Cc[n*3+2]=COL[i*3+2];m.geometry.attributes.iChar.array[n]=CH[i];
    S.GEN[i]=g;S.LOC[i]=ci;S.LSL[i]=n}}}
 let nn=0,sh=0,fa=0,dr=0;
 for(let tier=0;tier<3;tier++)for(let ty=0;ty<NT;ty++){const m=S.M[tier][ty];if(!m)continue;const n=CNT[tier*NT+ty];m.count=n;m.visible=n>0;if(n)dr++;
  if(n){m.instanceMatrix.updateRange.count=n*16;m.instanceMatrix.needsUpdate=true;m.instanceColor.updateRange.count=n*3;m.instanceColor.needsUpdate=true;const ic=m.geometry.attributes.iChar;ic.updateRange.count=n;ic.needsUpdate=true}
  if(tier===0)sh+=n;else if(tier===1)nn+=n;else fa+=n}
 Object.assign(S.stats,{shadow:sh,near:nn,far:fa,drawn:dr});S.refreshMs=performance.now()-t0;
};
// ---- fire: an explosion (DMG 'boom') lights the trees within 9 m; a burning tree flames and smokes for 12-20 s, its
// leaves char and drop, it may light trees within 4 m (never more than maxBurn at once), scorches parked vehicles and
// sends people next to it running. Ends as a bare charred trunk (collision kept). Uses the damage module's particles.
TREES3D.burn=function(i){
 const S=this,t=TREES[i];if(!S.ready||!t||t.down||S.CHAR[i]>.05||S.burnN>=S.maxBurn)return false;
 for(let k=0;k<8;k++)if(S.BI[k]===i)return false;let k=0;while(k<8&&S.BI[k]>=0)k++;if(k>=8)return false;
 const m=S.MAT,p=i*16,c=S.CR[S.TY[i]];S.BI[k]=i;S.BT[k]=0;S.BD[k]=12+Math.random()*8;S.BE[k]=S.BS[k]=0;S.BQ[k]=Math.random();
 S.BX[k]=m[p]*c[0]+m[p+4]*c[1]+m[p+8]*c[2]+m[p+12];S.BY[k]=m[p+1]*c[0]+m[p+5]*c[1]+m[p+9]*c[2]+m[p+13];S.BZ[k]=m[p+2]*c[0]+m[p+6]*c[1]+m[p+10]*c[2]+m[p+14];S.BR[k]=c[3]*t[4];
 S.CHAR[i]=.06;S.burnN++;S.stats.burned++;return true};
function treesSetChar(i){const S=TREES3D;if(S.GEN[i]!==S.gen)return;const NT=S.NT,ci=S.LOC[i],m=S.M[ci/NT|0][ci%NT];if(!m)return;const a=m.geometry.attributes.iChar;a.array[S.LSL[i]]=S.CHAR[i];a.needsUpdate=true}
function treesFire(dt){
 const S=TREES3D;if(!S.burnN)return;
 for(let k=0;k<8;k++){const i=S.BI[k];if(i<0)continue;const t=TREES[i];S.BT[k]+=dt;const f=S.BT[k]/S.BD[k];
  if(f>=1||t.down){if(!t.down)S.burned++;S.CHAR[i]=t.down?S.CHAR[i]:1;t.burnt=1;S.BI[k]=-1;S.burnN--;treesSetChar(i);continue}
  S.CHAR[i]=Math.max(S.CHAR[i],Math.min(1,f*1.15));treesSetChar(i);
  const fi=f<.08?f/.08:f<.65?1:Math.max(0,(1-f)/.35),x=S.BX[k],y=S.BY[k]-1.2*f,z=S.BZ[k],r=S.BR[k],sz=1.2+r*.25;
  if(typeof dmgFire==='function'){if(typeof bfxTongues==='function')bfxTongues(1+i*.618%40,x,y-.5,z,r*.9,3,2.2+r*.45,fi);S.BE[k]+=dt*4*fi;while(S.BE[k]>=1){S.BE[k]-=1;dmgFire(x+dmgRnd(r*1.4),y+dmgRnd(1.4),z+dmgRnd(r*1.4),sz)}
   S.BS[k]+=dt*(3+4*f);while(S.BS[k]>=1){S.BS[k]-=1;dmgSmoke(x+dmgRnd(r),y+.8,z+dmgRnd(r),true,1.3+r*.3)}}
  // once a second: spread, scorch parked vehicles, scatter people
  S.BQ[k]+=dt;if(S.BQ[k]<1)continue;S.BQ[k]-=1;if(fi<.5)continue;const tx=t[1],tz=t[3];
  if(S.burnN<S.maxBurn)treesNear(tx,tz,4,j=>{if(j!==i&&S.burnN<S.maxBurn&&S.CHAR[j]<.05&&Math.random()<.12&&S.burn(j))S.stats.spread++});
  if(typeof VEH!=='undefined'&&typeof dmgHit==='function')for(const v of VEH)if(v.mode==='parked'&&Math.abs(v.x-tx)<4.5&&Math.abs(v.z-tz)<4.5)dmgHit(v,20,3+Math.random()*2);
  if(typeof FIGHT!=='undefined')for(const a of FIGHT.actors)if(a&&a.st==='calm'&&Math.abs(a.x-tx)<2&&Math.abs(a.z-tz)<2){a.st='flee';a.t=5+Math.random()*3}
  if(typeof scare==='function'&&ISL.crowd)scare(tx,tz,2.5,6,6)}
}
function treesStep(dt){QUAL.step(dt);bfireStep(dt);bfxStep(dt);const S=TREES3D;S.wind.value+=dt;if(!S.ready)return;S.refresh(false);treesFire(dt)}
//@@ 2300 TALISAY
/* TALISAY: the stretch of White Beach at Station 1 just before Willy's Rock (photo): a wall of big talisay (sea almond) trees
   right on the sand, short leaning trunks and wide, tiered, dark-green canopies that meet overhead, coconut palms leaning out
   over the beach among them, coral rocks at their feet and deep shade underneath where people lie out of the sun. No shop fronts. */
var TALISAY={built:false,err:0,
 build(){if(this.built)return true;if(!ISL.ready||typeof seaDepth!=='function')return false;
  const W=[-1243.3,483.3],S1=[-863,851.2],near=pt=>{let bs=0,bd=1e9;for(let q=0;q<NPPL.plen;q+=2){const a=NPPL.at(q),d=Math.hypot(a[0]-pt[0],a[1]-pt[1]);if(d<bd){bd=d;bs=q}}return bs};
  const ux0=S1[0]-W[0],uz0=S1[1]-W[1],UL=Math.hypot(ux0,uz0),ux=ux0/UL,uz=uz0/UL;
  if(!TREES3D.ready)return false;LEAF.putBanyan();const TM=[0,1,2,3].map(k=>LEAF.talisay(k)),TL=[[],[],[],[]],o0=new THREE.Object3D();const n=[];let id=0;this.mid=null;
  for(let d=25;d<190;d+=5.5){const cx=W[0]+ux*d,cz=W[1]+uz*d;let pnx=-uz,pnz=ux,edge=null;
   for(let e=-80;e<=80;e+=1){const w0=seaDepth(cx+pnx*e,cz+pnz*e)>0,w1=seaDepth(cx+pnx*(e+1),cz+pnz*(e+1))>0;if(w0!==w1){if(edge==null||Math.abs(e)<Math.abs(edge.e))edge={e,landPlus:w0}}}
   if(!edge)continue;let nx=edge.landPlus?pnx:-pnx,nz=edge.landPlus?pnz:-pnz;const x=cx+pnx*(edge.e+.5)+nx*11,z=cz+pnz*(edge.e+.5)+nz*11,tx=ux,tz=uz,l=1;if(!this.mid&&d>90)this.mid=[x,z];
   for(const back of [3.5+(id%3),9+(id%2)*2]){id++;const bx=x+nx*back+(tx/l)*((id*1.7)%3-1.5),bz=z+nz*back+(tz/l)*((id*1.3)%3-1.5);if(typeof pushOutB==='function'&&pushOutB(bx,bz,1.2))continue;
    const y0=Math.max(0,heightAt(bx,bz));o0.position.set(bx,y0-.05,bz);o0.rotation.set(0,Math.atan2(nz,-nx)+((id%5)-2)*.16,0);o0.scale.setScalar(.94+(id%3)*.07);o0.updateMatrix();TL[id%4].push(o0.matrix.clone());n.push({position:new THREE.Vector3(bx,y0,bz)});
    if(id%4===0){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(.5+(id%3)*.2),toon({color:'#b8b2a2'}));r.position.set(bx-nx*1.8,y0+.15,bz-nz*1.8);r.scale.y=.5;scene.add(r)}}
   if(typeof personModel==='function'&&(id%3)===1){const mx=x-nx*1.5+tx*((id%5)-2),mz=z-nz*1.5+tz*((id%5)-2),my=Math.max(0,heightAt(mx,mz));
    const mat=new THREE.Mesh(new THREE.PlaneGeometry(1.4,2),toon({color:['#3a8ac0','#c84a6a','#e0b040','#6a4ac0','#40a080'][id%5]}));mat.rotation.x=-Math.PI/2;mat.rotation.z=id;mat.position.set(mx,my+.03,mz);scene.add(mat);
    for(let k=0;k<1+(id%2);k++){const P=personModel({skin:['#a86b45','#d8a880','#8e5a38','#c89068'][(id+k)%4],top:['#f4f4f2','#e05050','#222','#3a6ac0'][(id+k)%4],topKind:'tee',bottom:['#2a3a5a','#1c1c22','#c8b890'][(id+k)%3],bottomKind:'shorts',hair:'#15110f',hat:null});
     for(const L of P.legs){L.rotation.x=-1.45}P.g.position.set(mx+tx*(k*.7-.35),my-.5,mz+tz*(k*.7-.35));P.g.rotation.y=Math.atan2(-nx,-nz)+((id+k)%3-1)*.5;scene.add(P.g)}}
   if(id%2===0){const al=new THREE.Mesh(new THREE.CircleGeometry(2.6+(id%3),10),new THREE.MeshBasicMaterial({color:'#8ab84a',transparent:true,opacity:.55,depthWrite:false}));al.rotation.x=-Math.PI/2;al.scale.set(1.8,.7,1);al.rotation.z=Math.atan2(tx,tz)+Math.PI/2;const ax=x-nx*9,az=z-nz*9;al.position.set(ax,Math.max(0,heightAt(ax,az))+.025,az);scene.add(al)}
   /* deep shade on the sand under the canopy */
   const sh=new THREE.Mesh(new THREE.PlaneGeometry(9,12),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.2,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.rotation.z=Math.atan2(tx,tz);sh.position.set(x+nx*2,Math.max(0,heightAt(x+nx*2,z+nz*2))+.03,z+nz*2);scene.add(sh)}
  TL.forEach((L,k)=>{if(!L.length)return;const im=new THREE.InstancedMesh(TM[k],TREES3D.mat,L.length);L.forEach((m,i)=>im.setMatrixAt(i,m));
   im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(L.length*3).map((v,i)=>.92+((i*37)%17)/100),3);TM[k].setAttribute('iChar',new THREE.InstancedBufferAttribute(new Float32Array(L.length),1));im.customDepthMaterial=TREES3D.depthMat;im.frustumCulled=false;im.castShadow=im.receiveShadow=true;scene.add(im)});   /* one drawing per kind, not eight per tree */
  this.list=n;try{if(this.mid)MAP.labels.push({n:'🌳 Talisay shade',x:this.mid[0],z:this.mid[1]})}catch(e){}return this.built=true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('talisay',e);if(++this.err>5)this.built=true}}}};
//@@ 2320 LEANPALM
/* LEANPALM: the tall coconut palms of Station 1 that hang far out over the beach (photo): 16-20 m trunks rooted at the back of
   the sand, curving out toward the sea at 30-45 degrees so their crowns stand over the walkers, every few metres, in among the trees. */
var LEANPALM={built:false,err:0,
 build(){if(this.built)return true;if(typeof NPPL==='undefined'||!NPPL.path||typeof palm!=='function'||typeof kitMat==='undefined')return false;
  const G=[palm(16,8,16,{seed:31,bend:1.3}),palm(18.5,10.5,17,{seed:37,bend:1.6,nuts:3}),palm(14,6,15,{seed:41,bend:1,dead:1}),palm(20,12,16,{seed:43,bend:1.8})];
  const o0=new THREE.Object3D();  const L=[[],[],[],[]];const S1=[-863,851.2];let s1=0,bd=1e9;for(let q=0;q<NPPL.plen;q+=2){const a=NPPL.at(q),d=Math.hypot(a[0]-S1[0],a[1]-S1[1]);if(d<bd){bd=d;s1=q}}
  const dir=s1>NPPL.plen/2?-1:1;let id=0;
  for(let s=s1;Math.abs(s-s1)<650&&s>=0&&s<=NPPL.plen;s+=dir*(9+(id%3)*3)){id++;const a=NPPL.at(s);const [px,pz,tx,tz]=a,l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(px+nx*15,pz+nz*15)<islandElev(px-nx*15,pz-nz*15)){nx=-nx;nz=-nz}
   const back=4+(id%4)*1.5,x=px+nx*back+(tx/l)*((id*7)%5-2),z=pz+nz*back+(tz/l)*((id*7)%5-2);if(typeof pushOutB==='function'&&pushOutB(x,z,.8))continue;
   const k=id%4;L[k].push([x,Math.max(0,heightAt(x,z))-.2,z,Math.atan2(nz,-nx)+((id%5)-2)*.12,.9+(id%3)*.08]);if(id%3===0)(this.rings=this.rings||[]).push([x,Math.max(0,heightAt(x,z)),z])}
  /* from the photo: some palms stand in a low ring of grey stone blocks with sand piled inside */
  if(this.rings&&this.rings.length){const rg=new THREE.CylinderGeometry(1.25,1.3,.4,9,1,true),rm=toon({color:'#a8a49a',side:THREE.DoubleSide,flatShading:true}),ri=new THREE.InstancedMesh(rg,rm,this.rings.length),sg=new THREE.CylinderGeometry(1.2,1.25,.3,9),si=new THREE.InstancedMesh(sg,toon({color:'#efe6d2'}),this.rings.length);
   this.rings.forEach((p,i)=>{o0.position.set(p[0],p[1]+.15,p[2]);o0.rotation.set(0,i,0);o0.scale.setScalar(1);o0.updateMatrix();ri.setMatrixAt(i,o0.matrix);o0.position.y=p[1]+.12;o0.updateMatrix();si.setMatrixAt(i,o0.matrix)});ri.castShadow=true;scene.add(ri);scene.add(si);this.nRings=this.rings.length}
  const o=new THREE.Object3D();this.n=0;
  L.forEach((arr,k)=>{if(!arr.length)return;const im=new THREE.InstancedMesh(G[k],kitMat,arr.length);arr.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.rotation.set(0,p[3],0);o.scale.setScalar(p[4]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;im.castShadow=true;scene.add(im);this.n+=arr.length});
  /* the grove opposite Willy's Rock (photo): a tight clump of tall coconut palms, some straight and some leaning out, over the
     sand right across from the rock, with talisay trees behind them */
  {const W=[-1243.3,483.3];let best=null,bd=1e9;for(let a=0;a<360;a+=4)for(let r=16;r<120;r+=2){const x=W[0]+Math.cos(a*Math.PI/180)*r,z=W[1]+Math.sin(a*Math.PI/180)*r;if(islandElev(x,z)>.6){if(r<bd){bd=r;best=[x,z]}break}}
   if(best){const ux=(best[0]-W[0])/bd,uz=(best[1]-W[1])/bd,vx=-uz,vz=ux,GL=[[],[],[],[]];this.grove=0;
    for(let i=0;i<14;i++){const along=(i-6.5)*2.6+((i*13)%5-2),back=14+((i*7)%6)*1.8,x=best[0]+ux*back+vx*along,z=best[1]+uz*back+vz*along;if(typeof pushOutB==='function'&&pushOutB(x,z,.8))continue;
     GL[i%4].push([x,Math.max(0,heightAt(x,z))-.2,z,Math.atan2(-uz,ux)+((i%5)-2)*.35,i%3?1.05+(i%4)*.08:.85]);this.grove++;if(typeof addCirc==='function')addCirc(x,z,.45)}
    GL.forEach((arr,k)=>{if(!arr.length)return;const im=new THREE.InstancedMesh(G[k],kitMat,arr.length);arr.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.rotation.set(0,p[3],0);o.scale.setScalar(p[4]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;im.castShadow=true;scene.add(im)})}}
  return this.built=true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('leanpalm',e);if(++this.err>5)this.built=true}}}};
//@@ 2340 rootBall, ROOTS
function rootBall(x,y,z,sc,seed,par){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=seed*1.7;const geo=new THREE.IcosahedronGeometry(1,1),pa=geo.attributes.position;for(let i=0;i<pa.count;i++){const k=.75+((i*37+seed*11)%9)/18;pa.setXYZ(i,pa.getX(i)*k,pa.getY(i)*k,pa.getZ(i)*k)}geo.computeVertexNormals();
 const rb=new THREE.Mesh(geo,toon({color:'#4a3e34',flatShading:true}));rb.scale.set(1.3*sc,.9*sc,1.1*sc);rb.position.y=.55*sc;rb.rotation.set(.3,0,.2);g.add(rb);
 for(let k=0;k<7;k++){const c=new THREE.Mesh(new THREE.DodecahedronGeometry((.25+(k%3)*.08)*sc),toon({color:k%2?'#c8c6be':'#9a9890'}));const a2=k*1.05+seed;c.position.set(Math.cos(a2)*1.05*sc,(.6+(k%3)*.3)*sc,Math.sin(a2)*.85*sc);g.add(c)}
 const st=new THREE.Mesh(new THREE.CylinderGeometry(.35*sc,.4*sc,1.1*sc,8),toon({color:'#7a5a3a'}));st.rotation.z=Math.PI/2;st.position.set(1.4*sc,.45*sc,0);g.add(st);
 for(let k=0;k<10;k++){const f=new THREE.Mesh(new THREE.CylinderGeometry(.02,.03,.9*sc,3),toon({color:'#3a3028'}));f.position.set(Math.cos(k)*1.2*sc,.35*sc,Math.sin(k)*sc);f.rotation.set(Math.cos(k*2)*1.2,0,Math.sin(k*3)*1.2);g.add(f)}
 (par||scene).add(g);return g}
/* ROOTS: the big lumps left by fallen palms, scattered over the Station 1 sand (photo): solid, you walk round them */
var ROOTS={built:false,err:0,n:0,
 build(){this.built=true;return true;   /* removed (Kareem, 20 Dec): no root-ball lumps on the beach */
  if(typeof LEANPALM==='undefined'||!LEANPALM.built||typeof NPPL==='undefined'||!NPPL.path)return false;
  const S1=[-863,851.2];let s1=0,bd=1e9;for(let q=0;q<NPPL.plen;q+=2){const a=NPPL.at(q),d=Math.hypot(a[0]-S1[0],a[1]-S1[1]);if(d<bd){bd=d;s1=q}}const dir=s1>NPPL.plen/2?-1:1;
  let id=0;for(let s=s1;Math.abs(s-s1)<700&&s>=0&&s<=NPPL.plen;s+=dir*(18+(id*7)%15)){id++;const a=NPPL.at(s);const [px,pz,tx,tz]=a,l=Math.hypot(tx,tz)||1;let nx=-tz/l,nz=tx/l;if(islandElev(px+nx*15,pz+nz*15)<islandElev(px-nx*15,pz-nz*15)){nx=-nx;nz=-nz}
   const off=-(2+(id*5)%9),x=px+nx*off+(tx/l)*((id*3)%5),z=pz+nz*off+(tz/l)*((id*3)%5);if(typeof seaDepth==='function'&&seaDepth(x,z)>0)continue;if(typeof pushOutB==='function'&&pushOutB(x,z,1.5))continue;
   const sc=1.3+(id%4)*.25;rootBall(x,Math.max(0,heightAt(x,z))-.15,z,sc,id);if(typeof addCirc==='function')addCirc(x,z,1.3*sc);this.n++}
  return this.built=true},
 step(dt){if(!this.built&&(this.bT=(this.bT||0)-dt)<=0){this.bT=1;try{this.build()}catch(e){console.warn('roots',e);if(++this.err>5)this.built=true}}}};
