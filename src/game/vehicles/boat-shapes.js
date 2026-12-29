// What the bangkas (outrigger boats) and paraws (sailing outriggers) look like, drawn from photos taken on White Beach.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0197 BSHAPE
/* Both face +x, floats out to the sides. The lengths and widths are rules (boats.js measures these models for steering and crashes):
   a bangka runs from -.498L-.1 to .536L+.12 and is 6.6 m over the floats; a paraw from -4 to 4.15 and is 5 m over the floats. */
const BSHAPE=(()=>{const {pipe,curve,slab,pan,loft,rb,word,kit:kitS}=SHP,BAM='#d9c07c',BAM2='#c3a662',WH='#f3f1ea',WD='#b48a56',DW='#7d5a38',TAR='#26282c';
 const lerp=(T,u)=>{for(let i=1;i<T.length;i++)if(u<=T[i][0]){const a=T[i-1],b=T[i],k=(u-a[0])/(b[0]-a[0]||1);return a.map((v,j)=>v+(b[j]-v)*k)}return T[T.length-1]};
 const SEC=[[0,0],[.1,.5],[.26,.76],[.5,.92],[.75,.985],[1,1]];
 /* a hull from stations [u, half width, keel, rail]; bands [from, to, colour] going up the side */
 function hull(x0,x1,S,bands,us){const P=(u,v,s)=>{const q=lerp(S,u);return[x0+(x1-x0)*u,q[2]+(q[3]-q[2])*v,s*q[1]*lerp(SEC,v)[1]]},L=[];
  for(const [a,b,c] of bands){const vs=[a,...SEC.map(q=>q[0]).filter(v=>v>a+.01&&v<b-.01),b];for(const s of [1,-1])L.push([loft(us.map(u=>vs.map(v=>P(u,v,s))),{open:1,cap:0,deg:60,out:[0,0,s]}),c])}
  return {L,P}}
 /* two bamboo poles side by side, turned up at the front like skis */
 const float=(x0,x1,z,s)=>[[z,.08],[z-.2,.065]].map(([q,r],i)=>[pipe([[x0+i*.2,.24,s*q],[x0+(x1-x0)*.2,.15,s*q],[x0+(x1-x0)*.72,.15,s*q],[x0+(x1-x0)*.9,.26,s*q],[x1-i*.25,.55,s*q]],r,6),i?BAM2:BAM]);
 function bangka(o){const L=o.len,x0=-.4977*L-.097,x1=.5359*L+.118,c=o.stripe,p=[],us=[0,.05,.14,.3,.5,.68,.8,.88,.94,1];
  const H=hull(x0,x1,[[0,.46,.2,1.2],[.05,.56,.02,1.1],[.14,.66,-.08,1.03],[.3,.72,-.12,.98],[.5,.72,-.12,.97],[.68,.62,-.1,1.02],[.8,.46,0,1.16],[.88,.31,.18,1.33],[.94,.17,.5,1.52],[1,.03,1.05,1.78]],[[0,.3,o.low||'#2b5a86'],[.3,.68,WH],[.68,.86,c],[.86,1,WH]],us);p.push(...H.L);
  const X=u=>x0+(x1-x0)*u;for(const s of [1,-1])p.push([pipe(us.map(u=>H.P(u,1,s)),.035,5),c]);
  p.push([loft([.02,.14,.3,.5,.68,.84].map(u=>[1,-1].map(s=>{const q=H.P(u,.86,s);return[q[0],Math.max(.8,q[1]-.12),q[2]*.98]})),{open:1,cap:0,out:[0,1,0]}),WD],[pan([H.P(0,1,1),H.P(0,1,-1),H.P(0,.3,-1),H.P(0,0,1),H.P(0,.3,1)]),c],[loft([.84,.9,.96,1].map(u=>[1,-1].map(s=>H.P(u,.97,s))),{open:1,cap:0,out:[0,1,0]}),c]);
  if(o.name)for(const s of [1,-1]){const q=H.P(.8,.5,s),a=Math.atan2((H.P(.86,.5,s)[2]-H.P(.72,.5,s)[2])*s,H.P(.86,.5,s)[0]-H.P(.72,.5,s)[0]);p.push([word(o.name,.2),'#1f3f78',[q[0]-L*.03,q[1]+.02,q[2]+s*(.05+L*.004)],[0,s>0?-a:Math.PI+a,0]])}
  /* three crossbeams, bowed over the hull and down to the floats, with ties */
  for(const x of [-L*.28,0,L*.28]){p.push([pipe([[x,.3,-3.2],[x,.72,-2.75],[x,1.12,-1.5],[x,1.2,0],[x,1.12,1.5],[x,.72,2.75],[x,.3,3.2]],[.045,.055,.065,.07,.065,.055,.045],6),o.arm||WH]);for(const s of [1,-1])p.push([pipe([[x-.16,.18,s*3.12],[x,.74,s*2.72],[x+.16,.18,s*3.12]],.025,4),BAM2],[rb(.16,.22,.34,.03),TAR,[x,.2,s*3.12]])}
  for(const s of [1,-1])p.push(...float(-.475*L,.475*L,3.22,s));
  if(o.roof){const a=-L*.27,b=L*.23,n=o.len>10?4:3;p.push([slab([[a-.3,.78,2.22,2.27],[a,.9,2.22,2.3],[b,.9,2.22,2.3],[b+.35,.76,2.2,2.25]],.09),o.roof]);
   for(let i=0;i<n;i++)for(const s of [1,-1])p.push([pipe([[a+.1+(b-a-.2)*i/(n-1),.86,s*.62],[a+.1+(b-a-.2)*i/(n-1),2.24,s*.74]],.032,5),WH]);
   for(const s of [1,-1])p.push([pipe([[a,1.5,s*.67],[b,1.5,s*.67]],.022,4),c],[rb(b-a-.5,.07,.34,.03),WD,[(a+b)/2,1.16,s*.4]],[B(b-a+.2,.17,.015),o.trim||c,[(a+b)/2,2.13,s*.88]]);
   for(let i=0;i<5;i++)for(const s of [1,-1])p.push([rb(.26,.34,.1,.03),'#f0641e',[a+.5+i*(b-a-1)/4,1.96,s*.52]]);
   p.push([rb(.7,.42,.62,.05),'#d8d4c8',[a-.55,1.05,0]],[pipe([[a-.55,1.2,.1],[a-.6,1.9,.12]],.04,5),'#55585e'],[pipe([[a-.8,.9,0],[x0+.1,.3,0]],.04,5),'#8e9298'],[pipe([[b+.42,.84,0],[b+.42,1.35,0]],.03,4),DW],[SHP.lathe([[.2,-.02],[.24,0],[.2,.02]],10),DW,[b+.45,1.42,0],[0,Math.PI/2,0]])}
  else p.push([rb(L*.16,.3,.7,.08),'#3c7f74',[-L*.16,.94,0]],[rb(.5,.36,.5,.04),'#e4e2dc',[L*.08,.98,0]],[rb(.44,.3,.44,.04),'#2f6fd0',[L*.2,.95,.05]],[B(.3,.05,1.3),WD,[-L*.3,1.0,0]],[B(.3,.05,1.24),WD,[L*.02,1.0,0]],[pipe([[-L*.32,1.05,.3],[L*.12,1.1,.42]],.02,4),WD]);
  /* mast with stays and a little flag */
  const mx=o.roof?L*.27:L*.24,mh=o.roof?3.5:2.7;p.push([pipe([[mx,.8,0],[mx,mh,0]],[.05,.03],6),BAM],[pan([[mx,mh-.02,0],[mx,mh-.32,0],[mx-.5,mh-.2,.06]]),c]);for(const [x,z] of [[0,2.7],[0,-2.7],[X(.97)-mx,0]])p.push([pipe([[mx,mh-.1,0],[z?L*.28:mx+x,z?.76:1.62,z]],.01,3),'#5a564c']);
  return kitS(p)}
 /* a paraw: slim white hull, bamboo floats, nets to sit on, a tall mast with a three-cornered mainsail on a long boom and a jib in front.
    The mainsail and its boom are the last points in the model, from userData.sail on: a paraw you sail swings them round the mast at x=1 */
 function paraw(o){const p=[],x0=-3.62,x1=4.147,us=[0,.08,.25,.5,.7,.84,.93,1],c=o.band||'#2f6fd0';
  const H=hull(x0,x1,[[0,.2,.38,.92],[.08,.3,.12,.78],[.25,.37,-.01,.66],[.5,.38,-.03,.63],[.7,.33,.02,.7],[.84,.23,.2,.86],[.93,.12,.5,1.02],[1,.02,.92,1.2]],[[0,.34,c],[.34,.84,WH],[.84,1,c]],us);p.push(...H.L);
  for(const s of [1,-1])p.push([pipe(us.map(u=>H.P(u,1,s)),.024,4),WD]);p.push([loft([.02,.25,.5,.7,.9].map(u=>[1,-1].map(s=>{const q=H.P(u,.8,s);return[q[0],Math.max(.53,q[1]),q[2]]})),{open:1,cap:0,out:[0,1,0]}),WD],[pan([H.P(0,1,1),H.P(0,1,-1),H.P(0,0,0)]),WH]);
  if(o.name)for(const s of [1,-1])p.push([word(o.name,.2),'#1d2f52',[-.4,.38,s*.385],[0,s>0?0:Math.PI,0]]);
  for(const x of [-1.5,1.3])p.push([pipe([[x,.22,-2.4],[x,.62,-2.0],[x,.82,-1],[x,.84,0],[x,.82,1],[x,.62,2.0],[x,.22,2.4]],[.035,.042,.05,.055,.05,.042,.035],6),BAM2]);
  for(const s of [1,-1]){p.push(...float(-4,4,2.42,s));for(const z of [.5,.8,1.1,1.4,1.7,2.0])p.push([B(2.8,.012,.028),'#e9e3cf',[-.1,.78-.03*z*z*.5,s*z]]);for(let i=0;i<9;i++)p.push([pan([[-1.45+i*.34,.77,s*.42],[-1.42+i*.34,.77,s*.42],[-1.42+i*.34,.68,s*2.0],[-1.45+i*.34,.68,s*2.0]]),'#e9e3cf']);p.push([pipe([[-1.5,.66,s*2.02],[1.3,.66,s*2.02]],.025,4),BAM])}
  p.push([pipe([[1,.5,0],[1,3.8,0],[1,7.3,0]],[.075,.065,.035],7),BAM]);
  for(const [x,y,z] of [[1.3,.6,2.1],[1.3,.6,-2.1],[4.0,1.12,0],[-3.5,.9,0],[-1.5,.62,2.0],[-1.5,.62,-2.0]])p.push([pipe([[1,7.1,0],[x,y,z]],.009,3),'#4c483f']);
  p.push(...cloth([1.08,6.2],[1.12,1.35],[3.86,1.2],o.jib||WH,o.jib2,.16));
  const n0=kitS(p).attributes.position.count,q=[...cloth([.97,7.0],[.97,1.3],[-3.75,2.0],o.main||'#1f5fc4',o.main2,.3),[pipe([[1.02,1.2,0],[-1.4,1.55,0],[-3.95,1.96,0]],[.05,.055,.035],6),BAM]];
  const g=kitS([...p,...q]);g.userData.sail=n0;return g}
 /* a three-cornered sail with a little belly: head, tack (at the mast), clew. c2: colour of a band across it */
 function cloth(h,a,b,c,c2,belly){const R=[],n=7,m=4;for(let i=0;i<=n;i++){const f=i/n,r=[];for(let j=0;j<=m;j++){const g=j/m,x0=a[0]+(h[0]-a[0])*f,y0=a[1]+(h[1]-a[1])*f,x1=b[0]+(h[0]-b[0])*f,y1=b[1]+(h[1]-b[1])*f;r.push([x0+(x1-x0)*g,y0+(y1-y0)*g,belly*Math.sin(Math.PI*Math.pow(g,.8))*(1-f)*(.55+.9*f)])}R.push(r)}
  const g=loft(R,{open:1,cap:0,deg:80});if(!c2)return[[g,c]];
  const cut=(i0,i1)=>{const o=new THREE.BufferGeometry(),k=m*6*3;for(const q of ['position','normal'])o.setAttribute(q,new THREE.Float32BufferAttribute(g.attributes[q].array.slice(i0*k,i1*k),3));return o};return[[cut(0,2),c],[cut(2,4),c2],[cut(4,n),c]]}
 /* the open passenger bangka of the first scene: no canopy, plank benches to sit on, the bow clear for Shannon and Tox to stand in.
    The floor (.65), the benches (top 1.01) and where they stand are measured by story.js: leave them */
 function open(rows){const L=7.2,c='#1f5fb8',p=[],us=[0,.04,.12,.28,.5,.7,.82,.9,.96,1],x0=-L,x1=L;
  const H=hull(x0,x1,[[0,.5,.4,1.55],[.04,.68,.22,1.38],[.12,.88,.08,1.2],[.28,1.02,.02,1.1],[.5,1.05,.0,1.08],[.7,1.0,.04,1.14],[.82,.8,.14,1.3],[.9,.52,.34,1.55],[.96,.24,.72,1.85],[1,.03,1.25,2.15]],[[0,.3,'#b7352c'],[.3,.72,WH],[.72,.88,c],[.88,1,WH]],us);p.push(...H.L);
  for(const s of [1,-1])p.push([pipe(us.map(u=>H.P(u,1,s)),.05,6),c],[pipe([.12,.3,.5,.7,.84].map(u=>{const q=H.P(u,.8,s);return[q[0],q[1],q[2]*.97]}),.03,4),WD]);
  p.push([loft([.06,.2,.4,.6,.78,.88].map(u=>[1,-1].map(s=>[x0+(x1-x0)*u,.645,s*lerp([[0,.5],[.12,.8],[.28,.95],[.7,.93],[.82,.7],[.9,.36]],u)[1]])),{open:1,cap:0,out:[0,1,0]}),'#a87a4a'],[pan([H.P(0,1,1),H.P(0,1,-1),H.P(0,.3,-1),H.P(0,0,1),H.P(0,.3,1)]),c],[loft([.9,.95,1].map(u=>[1,-1].map(s=>H.P(u,.95,s))),{open:1,cap:0,out:[0,1,0]}),c]);
  for(let i=0;i<9;i++)for(const s of [1,-1]){const u=.12+i*.085,a=H.P(u,.3,s),b=H.P(u,.97,s);p.push([pipe([[a[0],Math.max(.66,a[1]),a[2]*.97],[b[0],b[1],b[2]*.97]],.028,4),DW])}   /* ribs inside */
  for(const x of rows){p.push([rb(.34,.06,1.94,.02),'#c79a62',[x,.98,0]]);for(const s of [1,-1])p.push([B(.07,.34,.07),DW,[x,.79,s*.7]])}
  for(const s of [1,-1]){const q=H.P(.8,.55,s),a=Math.atan2((H.P(.86,.55,s)[2]-H.P(.74,.55,s)[2])*s,H.P(.86,.55,s)[0]-H.P(.74,.55,s)[0]);p.push([word('MB CAGBAN',.22),'#1f3f78',[q[0]-.5,q[1]+.02,q[2]+s*.17],[0,s>0?-a:Math.PI+a,0]])}
  for(const x of [-3.4,.4,3.05])p.push([pipe([[x,.42,-3.42],[x,.86,-2.9],[x,1.24,-1.7],[x,1.3,-1],[x,1.24,0],[x,1.3,1],[x,1.24,1.7],[x,.86,2.9],[x,.42,3.42]],[.05,.06,.07,.075,.075,.075,.07,.06,.05],7),BAM]);
  for(const s of [1,-1]){p.push(...float(-6.3,6.3,3.45,s));for(const x of [-3.4,.4,3.05])p.push([pipe([[x-.2,.22,s*3.4],[x,.86,s*2.95],[x+.2,.22,s*3.4]],.028,4),BAM2],[rb(.18,.26,.36,.03),TAR,[x,.27,s*3.35]])}
  p.push([rb(.95,.5,.85,.06),'#5a6f86',[-5.55,.92,0]],[rb(.4,.16,.5,.04),'#d8d4c8',[-5.5,1.24,0]],[pipe([[-5.8,1.1,.25],[-5.85,1.7,.27],[-6.05,1.78,.27]],.045,5),'#2a2a30'],[pipe([[-6.2,.75,0],[-7.0,.25,0],[-7.45,-.1,0]],.04,5),'#8e9298']);
  for(let i=0;i<7;i++)for(const s of [1,-1])if((i+(s>0?1:0))%2)p.push([rb(.34,.32,.12,.04),'#f0641e',[2.4-i*1.15,.8,s*.82]]);   /* life jackets tucked along the sides */
  p.push([pipe([[6.35,1.5,0],[6.35,3.0,0]],.03,5),BAM],[pan([[6.35,2.98,0],[6.35,2.6,0],[5.75,2.7,.08],[5.75,3.0,.08]]),'#e8372c'],[pipe([[6.35,2.95,0],[3.05,1.3,1.1]],.01,3),'#5a564c'],[pipe([[6.35,2.95,0],[3.05,1.3,-1.1]],.01,3),'#5a564c'],[SHP.lathe([[.17,-.05],[.27,-.05],[.27,.05],[.17,.05]],10),'#c9b48a',[5.6,.72,0]]);
  return kitS(p)}
 return {bangka,paraw,open}})();
