// The minimap, the island map and the shop names on it.
// Each //@@ line starts a part; its number is its place in the game. How this works: src/README.md

//@@ 0510 MAP, buildMap, mmEl, mmC, mmX, bmEl, bmC, bmX, mmC.width, mapSelf, SIREN, mapIcon, drawMap, NEAR, …


// ---------- map: a corner radar that turns with the camera; M (or a tap on it) shows the whole island ----------
// MAP.blips: things to show, each {x, z, kind}; kind 'police' flashes red and blue and, when it is off the radar,
// sits on the rim as an arrow pointing at it, and the rim flashes while police are close. The police code pushes its
// officers and cars here; 'heli' and 'car' get their own icons, anything else a yellow dot.
const MAP={blips:[],img:null,s:4,x0:0,z0:0,range:170,open:false,labels:[],flash:0};
function buildMap(D){
 const S=MAP.s,x0=-2950,x1=2350,y0=-4250,y1=3200,W=Math.ceil((x1-x0)/S),Hh=Math.ceil((y1-y0)/S);   // data coordinates: y points north
 MAP.x0=x0;MAP.z0=-y1;
 const c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d');
 const X=x=>(x-x0)/S,Y=y=>(y1-y)/S;
 // the sea, shaded by depth from the terrain (sampled every 12 m, then smoothed)
 const k=3,w=Math.ceil(W/k),h=Math.ceil(Hh/k),sm=document.createElement('canvas');sm.width=w;sm.height=h;const sg=sm.getContext('2d'),id=sg.createImageData(w,h);
 const SH=[127,214,216],DP=[24,78,140];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const e=ISL.elev(x0+(i+.5)*k*S,y1-(j+.5)*k*S),o=(j*w+i)*4;
  if(e>=0){id.data[o]=166;id.data[o+1]=192;id.data[o+2]=108}else{const f=Math.min(1,Math.sqrt(-e/18));for(let q=0;q<3;q++)id.data[o+q]=SH[q]+(DP[q]-SH[q])*f}id.data[o+3]=255}
 sg.putImageData(id,0,0);g.imageSmoothingEnabled=true;g.drawImage(sm,0,0,w*k,h*k);
 const path=p=>{g.beginPath();for(let i=0;i<p.length;i+=2){const px=X(p[i]),py=Y(p[i+1]);i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath()};
 const AC={reef:'rgba(95,192,196,.55)',resid:'#d6cab0',comm:'#e0c6ad',constr:'#cdbd9e',wood:'#6f9f4f',scrub:'#8fae5c',grass:'#a6cf6f',golf:'#b0db7b',pitch:'#88c66a',wetland:'#7fa98a',rock:'#a39d92',beach:'#f4e3b2',water:'#3a9fd2',pool:'#5fdcf0'};
 for(const a of D.areas)if(a.k==='reef'){path(a.p);g.fillStyle=AC.reef;g.fill()}
 g.fillStyle='#a6c06c';for(const ring of D.coast){g.beginPath();ring.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath();g.fill()}
 for(const kk of ['resid','comm','constr','scrub','wood','grass','golf','pitch','wetland','rock','beach','water','pool'])for(const a of D.areas)if(a.k===kk){path(a.p);g.fillStyle=AC[kk];g.fill()}
 g.fillStyle='#a8957a';for(const b of D.buildings){path(b.p);g.fill()}
 // roads: casings first, then the fills, main road widest
 const RW={primary:[4.6,3],secondary:[4.6,3],tertiary:[3.6,2.2],unclassified:[0,1.6],residential:[0,1.6],living_street:[0,1.4],service:[0,1.2],pedestrian:[0,1.2],footway:[0,1],path:[0,1],track:[0,1],steps:[0,1]};
 const RC={primary:'#fff3c4',secondary:'#fff3c4',tertiary:'#fbf1d8',footway:'#ead9ad',path:'#ead9ad',track:'#d9c59a',steps:'#ead9ad',pedestrian:'#efe2c0'};
 g.lineJoin=g.lineCap='round';
 const line=(p,wd,col)=>{g.beginPath();for(let i=0;i<p.length;i+=2){const px=X(p[i]),py=Y(p[i+1]);i?g.lineTo(px,py):g.moveTo(px,py)}g.lineWidth=wd;g.strokeStyle=col;g.stroke()};
 for(const r of D.roads){const q=RW[r.c];if(q&&q[0])line(r.p,q[0],'#6b5a48')}
 for(const pass of [0,1])for(const r of D.roads){const q=RW[r.c];if(!q)continue;const major=q[0]>0;if(major!==!!pass)continue;line(r.p,q[1],RC[r.c]||'#f3ead6')}
 for(const p of D.piers)line(p.p,1.6,'#8b6b4a');
 MAP.img=c;MAP.D=D;
 // names for the island map: beaches, stations, villages and sights
 // most important first: a name that would overlap one already placed moves aside or is left out
 const want=[['White Beach','White Beach',-330],['Boat Station 1','Station 1'],['Boat Station 2','Station 2'],['Boat Station 3','Station 3'],["D'Mall","D'Mall"],['Bulabog Beach','Bulabog'],
  ['Puka Beach','Puka Beach'],['Mount Luho','Mt Luho'],["Willy's Rock","Willy's Rock"],['Diniwid Beach','Diniwid'],['Yapak','Yapak'],['Balabag','Balabag'],['Manoc-Manoc','Manoc-Manoc'],
  ['Tambisaan Beach','Tambisaan'],['Tulubhan Beach','Tulubhan'],['Ilig Iligan Beach','Ilig-Iligan'],['Banyugan Beach','Banyugan'],['Punta Bunga Beach','Punta Bunga'],['Crystal Cove','Crystal Cove'],['Cagban Beach','Cagban']];
 MAP.labels=[];
 for(const [n,show,dx] of want){let at=n==="D'Mall"?[DM.x,DM.y]:null;const a=at?null:D.areas.find(a=>a.n===n);
  if(a){let cx=0,cy=0;const m=a.p.length/2;for(let i=0;i<a.p.length;i+=2){cx+=a.p[i];cy+=a.p[i+1]}at=[cx/m,cy/m]}
  else if(!at){const q=D.pois.find(q=>q.n===n);if(q)at=[q.x,q.y]}
  if(at)MAP.labels.push({n:show,x:at[0]+(dx||0),z:-at[1],beach:/Beach/.test(n)})}
}
const mmEl=document.getElementById('mmap'),mmC=document.getElementById('mmapC'),mmX=mmC.getContext('2d'),bmEl=document.getElementById('bigmap'),bmC=document.getElementById('bigmapC'),bmX=bmC.getContext('2d');
mmC.width=mmC.height=112;
// where the player is and which way they face, whatever they are doing
function mapSelf(){
 if(car.driving)return [car.x,car.z,Math.cos(car.yaw),-Math.sin(car.yaw)];
 if(MODE&&MODE.focus)return [MODE.focus.x,MODE.focus.z,MODE.yaw!=null?Math.cos(MODE.yaw):Math.sin(pAnim.head),MODE.yaw!=null?-Math.sin(MODE.yaw):Math.cos(pAnim.head)];
 return [player.position.x,player.position.z,Math.sin(pAnim.head),Math.cos(pAnim.head)];
}
const SIREN=()=>(t*5|0)%2?'#e8372c':'#2f6fe0';
function mapIcon(X,kind,x,y,s,col){   // a blip in screen space, s = size in pixels
 X.lineWidth=Math.max(1,s*.25);X.strokeStyle='#1b1622';
 if(kind==='police'){X.fillStyle=SIREN();X.beginPath();X.arc(x,y,s*.62,0,7);X.fill();X.stroke()}
 else if(kind==='car'){X.fillStyle='#fffaf0';X.fillRect(x-s*.45,y-s*.32,s*.9,s*.64);X.strokeRect(x-s*.45,y-s*.32,s*.9,s*.64)}
 else if(kind==='heli'){X.fillStyle='#fffaf0';X.beginPath();X.arc(x,y,s*.5,0,7);X.fill();X.stroke();X.fillStyle='#1b1622';X.fillRect(x-s*.28,y-s*.07,s*.56,s*.14);X.fillRect(x-s*.07,y-s*.28,s*.14,s*.56)}
 else if(kind&&kind.startsWith('shop_')){X.fillStyle=col||'#ffd34d';X.lineWidth=Math.max(1,s*.18);X.beginPath();X.arc(x,y,s*.82,0,7);X.fill();X.stroke();X.fillStyle=kind==='shop_garage'?'#1b1622':'#fffaf0';X.font='900 '+Math.round(s*1.15)+'px system-ui';X.textAlign='center';X.textBaseline='middle';X.fillText(kind==='shop_bank'?'B':kind==='shop_clothes'?'C':kind==='shop_garage'?'G':((typeof SHOPS!=='undefined'&&SHOPS.KIND[kind.slice(5)])||{lt:'?'}).lt,x,y+.5)}
 else if(kind&&kind.startsWith('mark_')){X.fillStyle=col||'#16161a';X.beginPath();X.arc(x,y,s*.95,0,7);X.fill();X.strokeStyle='#fffaf0';X.lineWidth=Math.max(1,s*.16);X.stroke();X.font=(s*1.2|0)+'px system-ui';X.textAlign='center';X.textBaseline='middle';X.fillText(kind.slice(5),x,y+s*.05);X.textBaseline='alphabetic'}
else{X.fillStyle=col||'#ffd34d';X.beginPath();X.arc(x,y,s*.45,0,7);X.fill();X.stroke()}
}
function drawMap(dt){wpStep(dt);try{NEAR.step(dt)}catch(e){}try{NPPL.step(dt)}catch(e){if(!NPPL.err){NPPL.err=1;console.warn('nightpeople',e)}}try{TAHO.step(dt)}catch(e){if(!TAHO.err){TAHO.err=1;console.warn('taho',e)}}try{TOUT.step(dt)}catch(e){if(!TOUT.err){TOUT.err=1;console.warn('tout',e)}}try{SANDC.step(dt)}catch(e){if(!SANDC.err){SANDC.err=1;console.warn('sandc',e)}}try{STALL.step(dt)}catch(e){if(!STALL.err){STALL.err=1;console.warn('stall',e)}}try{LOUNGE.step(dt)}catch(e){if(!LOUNGE.err){LOUNGE.err=1;console.warn('lounge',e)}}try{HENANN.step(dt)}catch(e){if(!HENANN.err){HENANN.err=1;console.warn('henann',e)}}try{LIFEG.step(dt)}catch(e){if(!LIFEG.err){LIFEG.err=1;console.warn('lifeg',e)}}
 const show=!!MAP.img&&where==='island';mmEl.hidden=!show;if(!show){if(MAP.open)toggleBigMap(false);return}
 const [px,pz,hx,hz]=mapSelf(),sp=car.driving?Math.hypot(car.vx,car.vz):MODE&&MODE.speed?Math.abs(MODE.speed):0;
 MAP.range+=(Math.min(520,170+Math.max(0,sp-4)*12)-MAP.range)*Math.min(1,dt*1.2);   // see further at speed
 const Rr=56,sc=Rr/MAP.range,lx=-Math.sin(az),lz=-Math.cos(az),phi=0,cs=Math.cos(phi),sn=Math.sin(phi);
 const X=mmX;X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,112,112);X.save();X.beginPath();X.arc(56,56,Rr,0,7);X.clip();X.fillStyle='#184e8c';X.fillRect(0,0,112,112);
 // the island, turned so the camera looks up the radar
 const m=sc*MAP.s,cx=(px-MAP.x0)/MAP.s,cy=(pz-MAP.z0)/MAP.s,hs=MAP.range*1.45/MAP.s;
 X.translate(56,56);X.rotate(phi);X.scale(m,m);X.translate(-cx,-cy);X.imageSmoothingEnabled=true;
 const sx=Math.max(0,cx-hs),sy=Math.max(0,cy-hs),sw=Math.min(MAP.img.width,cx+hs)-sx,sh=Math.min(MAP.img.height,cy+hs)-sy;
 if(sw>0&&sh>0)X.drawImage(MAP.img,sx,sy,sw,sh,sx,sy,sw,sh);
 X.restore();
 MAP.rad={px,pz,phi,sc};const toS=(x,z)=>{const dx=(x-px)*sc,dz=(z-pz)*sc;return [56+dx*cs-dz*sn,56+dx*sn+dz*cs]};
 if(CRIME.heat>0&&CRIME.last&&!CRIME.seen){const [qx,qy]=toS(CRIME.last.x,CRIME.last.z);X.save();X.beginPath();X.arc(56,56,Rr,0,7);X.clip();X.beginPath();X.arc(qx,qy,searchR()*sc,0,7);X.fillStyle=(t*2|0)%2?'rgba(232,55,44,.25)':'rgba(47,111,224,.25)';X.fill();X.restore()}
 // blips: the parked car, anything pushed to MAP.blips; police beyond the rim become flashing arrows on it
 let alert=false;const list=MAP.blips.slice();if(car.spawned&&!car.driving)list.push({x:car.x,z:car.z,kind:'car'});
 for(const b of list){let [bx,by]=toS(b.x,b.z);const dx=bx-56,dy=by-56,d=Math.hypot(dx,dy),pol=b.kind==='police';
  if(pol&&Math.hypot(b.x-px,b.z-pz)<MAP.range*1.6)alert=true;
  if(d>Rr-7){if(!pol&&b.kind!=='car')continue;const u=dx/d,v=dy/d;bx=56+u*(Rr-7);by=56+v*(Rr-7);
   X.save();X.translate(bx,by);X.rotate(Math.atan2(v,u));X.fillStyle=pol?SIREN():'#fffaf0';X.strokeStyle='#1b1622';X.lineWidth=1.2;
   X.beginPath();X.moveTo(5,0);X.lineTo(-4,-4.5);X.lineTo(-4,4.5);X.closePath();X.fill();X.stroke();X.restore();continue}
  mapIcon(X,b.kind,bx,by,pol?8:7,b.col)}
 wpMini(X,toS,Rr);try{SHOPLAB.mini(X,toS,Rr,sp)}catch(e){}try{NEAR.mini(X,toS,Rr)}catch(e){}
 // you: an arrow pointing the way you face (and a ghost of it while you drag yourself somewhere)
 const ax=hx*cs-hz*sn,ay=hx*sn+hz*cs,an=Math.atan2(ay,ax);
 if(MAP.drag&&MAP.drag.which==='mini'&&MAP.drag.moved){const [gx,gy]=MAP.drag.q;X.save();X.globalAlpha=.75;X.setLineDash([3,3]);X.strokeStyle='#fffaf0';X.lineWidth=1.5;X.beginPath();X.moveTo(56,56);X.lineTo(gx,gy);X.stroke();X.setLineDash([]);
  X.translate(gx,gy);X.rotate(an);X.fillStyle='#ffd34d';X.strokeStyle='#1b1622';X.beginPath();X.moveTo(7,0);X.lineTo(-5,-5);X.lineTo(-2.5,0);X.lineTo(-5,5);X.closePath();X.fill();X.stroke();X.restore()}
 {/* youRing: a pulsing ring around you so you are easy to find on the mini map */const ph=(performance.now()%1400)/1400,rr=10+ph*9;X.save();X.lineWidth=2.5;X.strokeStyle='rgba(255,211,77,'+(.95*(1-ph)).toFixed(3)+')';X.beginPath();X.arc(56,56,rr,0,7);X.stroke();
  X.fillStyle='rgba(255,250,240,.38)';X.beginPath();X.arc(56,56,10.5,0,7);X.fill();X.lineWidth=3;X.strokeStyle='#1b1622';X.beginPath();X.arc(56,56,10.5,0,7);X.stroke();X.lineWidth=1.6;X.strokeStyle='#ffd34d';X.beginPath();X.arc(56,56,10.5,0,7);X.stroke();X.restore()}
 X.save();X.translate(56,56);X.rotate(an);X.fillStyle='#ffd34d';X.strokeStyle='#1b1622';X.lineWidth=1.5;
 X.beginPath();X.moveTo(7,0);X.lineTo(-5,-5);X.lineTo(-2.5,0);X.lineTo(-5,5);X.closePath();X.fill();X.stroke();X.restore();
 // rim, north marker; the rim flashes red and blue while police are close
 X.lineWidth=4;X.strokeStyle=alert?SIREN():'#2a2236';X.beginPath();X.arc(56,56,Rr-2,0,7);X.stroke();
 const nx=56+sn*(Rr-7),ny=56-cs*(Rr-7);X.fillStyle='#2a2236';X.beginPath();X.arc(nx,ny,6,0,7);X.fill();X.fillStyle='#fffaf0';X.font='800 9px system-ui';X.textAlign='center';X.textBaseline='middle';X.fillText('N',nx,ny+.5);
 MAP.alert=alert;
 if(MAP.open)drawBigMap();
}
/* drawBigMap and toggleBigMap: see the goal below */
/* NEAR: tick a kind of place (bank, hotel, clothes shop, pharmacy) and the nearest one is highlighted on the minimap
   (a pulsing ring, or an arrow on the rim when it is further than the radar shows) and on the island map, with its name.
   Banks and clothes shops are the game's own enterable ones (SHOPS.list); hotels and pharmacies come from the map's places. */
var NEAR={on:{},src:null,best:{},t:0,bar:null,
 K:[{k:'bank',lab:'Bank',lt:'B',col:'#3a78e8'},{k:'hotel',lab:'Hotel',lt:'H',col:'#8a5cf0'},{k:'clothes',lab:'Clothes shop',sh:'Clothes',lt:'C',col:'#e0489a'},{k:'pharm',lab:'Pharmacy',lt:'+',col:'#24a65a'}],
 load(){try{this.on=JSON.parse(localStorage.getItem('boracay.near')||'{}')||{}}catch(_){this.on={}}},
 save(){try{localStorage.setItem('boracay.near',JSON.stringify(this.on))}catch(_){}},
 kind(k){return this.K.find(q=>q.k===k)},
 places(){if(this.src&&(this.svc||typeof SVC==='undefined'||!SVC.ready))return this.src;this.svc=typeof SVC!=='undefined'&&SVC.ready;const D=ISL.D||MAP.D;if(!D||!D.pois||typeof SHOPS==='undefined'||!SHOPS.ready)return null;
  const isl=q=>q.y>-3600,S={bank:[],hotel:[],clothes:[],pharm:[]};
  for(const o of SHOPS.list)if(S[o.k])S[o.k].push({x:o.x,z:o.z,n:o.name||(o.k==='bank'?'Bank':'Clothes shop')});
  for(const q of D.pois){if(!isl(q)||!q.n)continue;const t=q.t||'';
   if(q.k==='hotel')S.hotel.push({x:q.x,z:-q.y,n:q.n});
   else if(/pharm|drug/i.test(t)||/pharma|farmacia|drugstore|drugmart|botica|watsons|mercury drug|generics/i.test(q.n))S.pharm.push({x:q.x,z:-q.y,n:q.n})}
  if(this.svc){S.hotel=SVC.of('hotel');S.pharm=SVC.of('pharm')}
  return this.src=S},
 find(){const S=this.places();if(!S)return;const [px,pz]=mapSelf();
  for(const {k} of this.K){if(!this.on[k]){this.best[k]=null;continue}let b=null,bd=1e9;for(const o of S[k]){const d=Math.hypot(o.x-px,o.z-pz);if(d<bd){bd=d;b=o}}this.best[k]=b?{o:b,d:bd}:null}},
 set(k,v){this.on[k]=!!v;this.save();this.sync();this.find();
  if(v){const b=this.best[k],K=this.kind(k);if(b&&typeof toast==='function')toast('Nearest '+K.lab.toLowerCase()+': '+b.o.n+' · '+(typeof wpFmt==='function'?wpFmt(b.d):Math.round(b.d)+' m')+(b.o.price?' · ₱'+b.o.price.toLocaleString()+' a night':''),3.5);
   else if(!b&&typeof toast==='function')toast('No '+K.lab.toLowerCase()+' found on the island',2.5)}},
 sync(){if(this.bar)for(const b of this.bar.children){const on=!!this.on[b.dataset.k];b.classList.toggle('on',on);b.firstChild.textContent=on?'✓':'';b.setAttribute('aria-pressed',on)}
  const bx=document.querySelector('#bigmap .nearbox');if(bx)for(const i of bx.querySelectorAll('input'))i.checked=!!this.on[i.dataset.k]},
 build(){if(this.bar)return;this.load();
  const bar=document.createElement('div');bar.id='nearBar';bar.hidden=true;
  for(const K of this.K){const b=document.createElement('button');b.type='button';b.dataset.k=K.k;b.title='Show the nearest '+K.lab.toLowerCase();b.style.setProperty('--nc',K.col);
   b.innerHTML='<i></i>'+K.lt;b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();this.set(K.k,!this.on[K.k])});bar.appendChild(b)}
  document.body.appendChild(bar);this.bar=bar;
  const bx=document.createElement('div');bx.className='nearbox';
  for(const K of this.K){const l=document.createElement('label');l.style.setProperty('--nc',K.col);l.innerHTML='<input type="checkbox" data-k="'+K.k+'"><b>'+K.lt+'</b>'+K.lab;
   const i=l.firstChild;i.addEventListener('change',()=>this.set(K.k,i.checked));['pointerdown','pointerup','click','wheel'].forEach(ev=>l.addEventListener(ev,e=>e.stopPropagation()));bx.appendChild(l)}
  bmEl.appendChild(bx);this.sync()},
 place(){const bar=this.bar;if(!bar)return;const show=!mmEl.hidden&&!MAP.open;bar.hidden=!show;if(!show)return;
  const r=mmEl.getBoundingClientRect(),w=Math.max(r.width,112),top=r.top<innerHeight/2;
  bar.style.width=w+'px';bar.style.left=Math.max(4,Math.min(innerWidth-w-4,r.left+r.width/2-w/2))+'px';
  if(top){bar.style.top=(r.bottom+8)+'px';bar.style.bottom=''}else{bar.style.bottom=(innerHeight-r.top+8)+'px';bar.style.top=''}},
 step(dt){this.build();this.t-=dt;if(this.t<=0){this.t=.5;this.find();this.place()}},
 any(){for(const k in this.best)if(this.best[k])return true;return false},
 mini(X,toS,Rr){if(!this.any())return;const tt=performance.now()/1000;
  for(const K of this.K){const b=this.best[K.k];if(!b)continue;let [x,y]=toS(b.o.x,b.o.z);const dx=x-56,dy=y-56,d=Math.hypot(dx,dy);
   if(d>Rr-9){const u=dx/d,v=dy/d;x=56+u*(Rr-9);y=56+v*(Rr-9);
    X.save();X.translate(56+u*(Rr-3),56+v*(Rr-3));X.rotate(Math.atan2(v,u));X.fillStyle=K.col;X.strokeStyle='#1b1622';X.lineWidth=1.2;X.beginPath();X.moveTo(4,0);X.lineTo(-3,-4);X.lineTo(-3,4);X.closePath();X.fill();X.stroke();X.restore()}
   else{X.strokeStyle=K.col;X.lineWidth=2;X.beginPath();X.arc(x,y,7+3*Math.sin(tt*5),0,7);X.stroke()}
   this.badge(X,K,x,y,6)}},
 badge(X,K,x,y,r){X.fillStyle=K.col;X.strokeStyle='#1b1622';X.lineWidth=Math.max(1,r*.25);X.beginPath();X.arc(x,y,r,0,7);X.fill();X.stroke();
  X.fillStyle='#fffaf0';X.font='900 '+Math.round(r*1.35)+'px system-ui';X.textAlign='center';X.textBaseline='middle';X.fillText(K.lt,x,y+r*.08)},
 big(X,toB,dpr){if(!this.any())return;const tt=performance.now()/1000;
  for(const K of this.K){const b=this.best[K.k];if(!b)continue;const [x,y]=toB(b.o.x,b.o.z);
   X.strokeStyle=K.col;X.lineWidth=3*dpr;X.beginPath();X.arc(x,y,(15+5*Math.sin(tt*5))*dpr,0,7);X.stroke();this.badge(X,K,x,y,10*dpr);
   const s=b.o.n+' · '+(typeof wpFmt==='function'?wpFmt(b.d):Math.round(b.d)+' m')+(b.o.price?' · ₱'+b.o.price.toLocaleString():'');X.font='800 '+Math.round(12*dpr)+'px system-ui';X.textAlign='left';X.textBaseline='middle';
   const w=X.measureText(s).width+10*dpr;X.fillStyle='rgba(27,22,34,.85)';X.fillRect(x+14*dpr,y-9*dpr,w,18*dpr);X.fillStyle='#fffaf0';X.fillText(s,x+19*dpr,y+.5)}}};

// drag yourself on either map and let go to move there (the nearest clear spot on land); a plain tap opens or closes the island map
function teleportTo(x,z){
 if(where!=='island'||!ISL.ready||CRIME.state)return false;
 if(CRIME.heat>0){toast('No fast travel while the police are after you',2.2);return false}
 const drive=car.driving,at=findClear(x,z,400,drive);
 if(!at)return false;
 if(MODE&&MODE.exit)MODE.exit(true);
 if(drive)placeCar(at[0],at[1],car.yaw);else player.position.set(at[0],heightAt(at[0],at[1]),at[1]);
 focus.set(at[0],Math.max(0,heightAt(at[0],at[1])),at[1]);
 return true;
}
function mapPick(e,which){const el=which==='mini'?mmEl:bmEl,r=el.getBoundingClientRect();
 return which==='mini'?[(e.clientX-r.left)*112/r.width,(e.clientY-r.top)*112/r.height]:[(e.clientX-r.left)*MAP.big.dpr,(e.clientY-r.top)*MAP.big.dpr]}
function mapWorld(which,q){
 if(which==='mini'){const M=MAP.rad,dx=q[0]-56,dy=q[1]-56,c=Math.cos(M.phi),sn=Math.sin(M.phi);return [M.px+(dx*c+dy*sn)/M.sc,M.pz+(-dx*sn+dy*c)/M.sc]}
 const B=MAP.big;return [MAP.x0+(q[0]-B.ox)/B.k*MAP.s,MAP.z0+(q[1]-B.oy)/B.k*MAP.s]}
for(const [el,which] of [[mmEl,'mini']]){
 el.addEventListener('pointerdown',e=>{if(!MAP.img||(which==='mini'&&!MAP.rad)||(which==='big'&&!MAP.big))return;const q=mapPick(e,which);
  let grab;if(which==='mini')grab=Math.hypot(q[0]-56,q[1]-56)<26;
  else{const [px,pz]=mapSelf(),B=MAP.big,mx=B.ox+(px-MAP.x0)/MAP.s*B.k,my=B.oy+(pz-MAP.z0)/MAP.s*B.k;grab=Math.hypot(q[0]-mx,q[1]-my)<24*B.dpr}
  if(!grab)return;MAP.drag={which,q,x0:e.clientX,y0:e.clientY,moved:false,id:e.pointerId};try{el.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();e.stopPropagation()});
 el.addEventListener('pointermove',e=>{const D=MAP.drag;if(!D||D.which!==which||D.id!==e.pointerId)return;D.q=mapPick(e,which);if(Math.hypot(e.clientX-D.x0,e.clientY-D.y0)>22)D.moved=true/* mmpause: a wobbly thumb is still a tap */});
 const up=e=>{const D=MAP.drag;if(!D||D.which!==which||D.id!==e.pointerId)return;MAP.drag=null;if(e.type==='pointercancel')return;if(!D.moved){if(which==='mini'){MAP.skipClick=true;setTimeout(()=>{MAP.skipClick=false},450);toggleBigMap(true)}return}
  MAP.skipClick=true;setTimeout(()=>{MAP.skipClick=false},450);const [x,z]=mapWorld(which,D.q);if(teleportTo(x,z)&&which==='big')toggleBigMap(false)};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
}
mmEl.addEventListener('click',()=>{if(MAP.skipClick){MAP.skipClick=false;return}toggleBigMap(true)});
/* mmpause: a touch anywhere on the minimap opens the paused island map */
mmEl.addEventListener('touchend',e=>{if(MAP.open||MAP.skipClick||MAP.drag)return;e.preventDefault();MAP.skipClick=true;setTimeout(()=>{MAP.skipClick=false},450);toggleBigMap(true)},{passive:false});
/* the island map no longer closes on a tap: a tap sets the goal; it closes with its ✕ button, M or Escape */
/* ---------- the goal: the island map pauses the game; zoom and pan it, tap to set one goal (tap it again to remove it).
   A route is worked out along what you can travel on: roads in a vehicle, roads and footpaths on foot (beach path, D'Mall
   lanes), a straight line in a boat or aircraft. In play the next junction is announced with a turn arrow and the distance,
   chevrons are painted on the road into the right exit, a beacon stands at the goal, and reaching it (8 m on foot, 15 m in
   a vehicle) clears it with a chime. Leave the route (or switch between foot and vehicle) and it is worked out again.
   The goal is kept across lives. ---------- */
const WP={goal:null,beam:null,grp:null,arrow:null,el:document.getElementById('navPanel'),msgT:0,view:null,tgt:null,lastT:0,key:'',layer:null,rw:0,
 G:{},rt:null,mode:'',offT:0,reT:0,lx:null,lz:null,sp:0,chev:null,ui:'',top:-1,lastTurn:null};
function wpHintText(){return APP?'Tap: set goal · tap the goal: remove · drag: move · pinch: zoom':'Click: set goal · click the goal: remove · drag: move · wheel: zoom · M: close'}
function wpMsg(m){const h=bmEl.querySelector('.mhint');if(h){h.textContent=m;WP.msgT=performance.now()+2200}}
function wpFmt(d){return d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km'}
function wpSync(){const c=bmEl.querySelector('.wptitle small'),g=WP.goal,rt=WP.rt;
 if(c)c.textContent=g?'Goal · '+wpFmt(rt?Math.max(0,rt.len-(rt.s||0)):Math.hypot(g.x-mapSelf()[0],g.z-mapSelf()[1]))+(rt&&rt.line?' straight':' by '+(WP.mode==='veh'?'road':'road & path')):(APP?'Tap':'Click')+' the map to set your goal';
 const b=bmEl.querySelector('.wpbar .clr');if(b)b.style.opacity=g?1:.45;WP.key=''}
/* the map view: centre (cx, cz) in world metres and zoom z (1 = the whole island fits) */
function wpZMax(){const B=MAP.big;return B&&B.kf?Math.max(2,(MAP.s/.6)*B.dpr/B.kf):12}   /* down to about 0.6 m a screen pixel */
function wpHome(){const I=MAP.img;return {cx:MAP.x0+I.width*MAP.s/2,cz:MAP.z0+I.height*MAP.s/2,z:1}}
function wpClamp(v){const I=MAP.img,h=wpHome();v.z=Math.max(1,Math.min(wpZMax(),v.z));const f=Math.min(1,(v.z-1)*4);
 v.cx=Math.max(MAP.x0,Math.min(MAP.x0+I.width*MAP.s,v.cx));v.cz=Math.max(MAP.z0,Math.min(MAP.z0+I.height*MAP.s,v.cz));
 v.cx=h.cx+(v.cx-h.cx)*f;v.cz=h.cz+(v.cz-h.cz)*f;return v}
function wpApply(){const B=MAP.big,v=WP.view;wpClamp(v);B.k=B.kf*v.z;B.ox=B.W/2-(v.cx-MAP.x0)/MAP.s*B.k;B.oy=B.H/2-(v.cz-MAP.z0)/MAP.s*B.k}
function wpPan(dx,dy){const B=MAP.big,v=WP.view;if(!B||!v)return;v.cx-=dx/B.k*MAP.s;v.cz-=dy/B.k*MAP.s;wpApply()}
function wpZoomAt(qx,qy,f){const B=MAP.big,v=WP.view;if(!B||!v)return;const [wx,wz]=mapWorld('big',[qx,qy]);v.z*=f;wpClamp(v);const k=B.kf*v.z;
 v.cx=wx-(qx-B.W/2)/k*MAP.s;v.cz=wz-(qy-B.H/2)/k*MAP.s;wpApply()}
function wpZoomBtn(f){if(!WP.view)return;const b=WP.tgt||WP.view;WP.tgt=wpClamp({cx:b.cx,cz:b.cz,z:b.z*f})}
//@@ 0530 wpTap, wpClear, wpPause, wpBB, wpPaintStatic, wpPin, wpRouteLine, drawBigMap, toggleBigMap
function wpTap(q){const B=MAP.big,d=B.dpr,g=WP.goal;
 if(g){const x=B.ox+(g.x-MAP.x0)/MAP.s*B.k,y=B.oy+(g.z-MAP.z0)/MAP.s*B.k;if(Math.hypot(q[0]-x,q[1]-(y-17*d))<16*d||Math.hypot(q[0]-x,q[1]-y)<12*d){wpClear();wpMsg('Goal removed');return}}
 const [x,z]=mapWorld('big',q),I=MAP.img;if(x<MAP.x0||z<MAP.z0||x>MAP.x0+I.width*MAP.s||z>MAP.z0+I.height*MAP.s)return;
 WP.goal={x,z};const [px,pz]=mapSelf();WP.rt=navRoute(px,pz);WP.offT=0;WP.reT=performance.now();WP.lastTurn=null;wpSync();
 wpMsg('Goal set · '+wpFmt(WP.rt.len)+(WP.rt.line?' straight there':' by '+(WP.mode==='veh'?'road':'road and path')));try{SFX.P.way()}catch(_){}}
function wpClear(){WP.goal=null;WP.rt=null;WP.lastTurn=null;wpSync()}
function wpPause(on){
 try{const S=SFX;if(S&&S.master&&S.ctx)S.master.gain.setTargetAtTime(S.on?S.vol*(on?.18:1):0,S.ctx.currentTime,.06)}catch(_){}
 if(on){const ts=document.getElementById('toast');if(ts){ts.style.opacity=0;CRIME.toastT=0}for(const k in K)K[k]=false;pad.x=pad.y=0;MAP.drag=null;WP.tgt=null;if(WP.el)WP.el.style.display='none';const h=bmEl.querySelector('.mhint');if(h)h.textContent=wpHintText();WP.msgT=0;
  if(WP.goal){const [px,pz]=mapSelf();WP.rt=navRoute(px,pz)}wpSync()}
}
/* the static part of the island map (picture, detail, names): repainted only when the view moves */
function wpBB(o,p,yflip){if(o._bb)return o._bb;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<p.length;i+=2){const x=p[i],z=yflip?-p[i+1]:p[i+1];if(x<a)a=x;if(x>b)b=x;if(z<c)c=z;if(z>d)d=z}return o._bb=[a,b,c,d]}
function wpPaintStatic(W,H){
 const c=WP.layer||(WP.layer=document.createElement('canvas'));if(c.width!==W||c.height!==H){c.width=W;c.height=H}
 const X=c.getContext('2d'),B=MAP.big,{ox,oy,k,dpr}=B,I=MAP.img,S=MAP.s;X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,W,H);
 const sx=Math.max(0,-ox/k),sy=Math.max(0,-oy/k),ex=Math.min(I.width,(W-ox)/k),ey=Math.min(I.height,(H-oy)/k);
 X.imageSmoothingEnabled=true;if(ex>sx&&ey>sy)X.drawImage(I,sx,sy,ex-sx,ey-sy,ox+sx*k,oy+sy*k,(ex-sx)*k,(ey-sy)*k);
 const D=MAP.D,ppm=k/S;
 if(D&&k/dpr>1.6){   /* close in: redraw land use, buildings and roads as shapes so streets stay sharp */
  const wx0=MAP.x0-ox/k*S-20,wx1=MAP.x0+(W-ox)/k*S+20,wz0=MAP.z0-oy/k*S-20,wz1=MAP.z0+(H-oy)/k*S+20,vis=b=>b[1]>wx0&&b[0]<wx1&&b[3]>wz0&&b[2]<wz1;
  const PX=x=>ox+(x-MAP.x0)*ppm,PZ=z=>oy+(z-MAP.z0)*ppm;
  const poly=(p,yflip)=>{X.beginPath();for(let i=0;i<p.length;i+=2){const x=PX(p[i]),y=PZ(yflip?-p[i+1]:p[i+1]);i?X.lineTo(x,y):X.moveTo(x,y)}X.closePath()};
  const AC={resid:'#d6cab0',comm:'#e0c6ad',constr:'#cdbd9e',wood:'#6f9f4f',scrub:'#8fae5c',grass:'#a6cf6f',golf:'#b0db7b',pitch:'#88c66a',wetland:'#7fa98a',rock:'#a39d92',beach:'#f4e3b2',water:'#3a9fd2',pool:'#5fdcf0'};
  for(const kk of ['resid','comm','constr','scrub','wood','grass','golf','pitch','wetland','rock','beach','water','pool'])for(const a of D.areas)if(a.k===kk&&vis(wpBB(a,a.p,1))){poly(a.p,1);X.fillStyle=AC[kk];X.fill()}
  const BL=typeof ISL!=='undefined'&&ISL.bl&&ISL.bl.length?ISL.bl:null;X.fillStyle='#a8957a';X.strokeStyle='#76644f';X.lineWidth=Math.max(1,ppm*.35);
  if(BL){for(const b of BL)if(b.x1>wx0&&b.x0<wx1&&b.z1>wz0&&b.z0<wz1){poly(b.p,0);X.fill();if(k/dpr>3)X.stroke()}}
  else for(const b of D.buildings)if(vis(wpBB(b,b.p,1))){poly(b.p,1);X.fill()}
  const RWm={primary:9,secondary:8,tertiary:6.5,unclassified:5,residential:5,living_street:4.5,service:3.5,pedestrian:3.5,footway:1.8,path:1.6,track:3,steps:1.6};
  const RC={primary:'#fff3c4',secondary:'#fff3c4',tertiary:'#fbf1d8',footway:'#ead9ad',path:'#ead9ad',track:'#d9c59a',steps:'#ead9ad',pedestrian:'#efe2c0'};
  X.lineJoin=X.lineCap='round';const line=p=>{X.beginPath();for(let i=0;i<p.length;i+=2){const x=PX(p[i]),y=PZ(-p[i+1]);i?X.lineTo(x,y):X.moveTo(x,y)}};
  const RS=D.roads.filter(r=>RWm[r.c]&&vis(wpBB(r,r.p,1)));
  for(const r of RS){const w=RWm[r.c];if(w<5)continue;line(r.p);X.lineWidth=Math.max(2.4*dpr,w*ppm+2*dpr);X.strokeStyle='#6b5a48';X.stroke()}
  for(const pass of [0,1])for(const r of RS){const w=RWm[r.c];if((w>=5)!==!!pass)continue;line(r.p);X.lineWidth=Math.max(1.2*dpr,w*ppm);X.strokeStyle=RC[r.c]||'#f3ead6';X.stroke()}
  for(const p of D.piers||[])if(vis(wpBB(p,p.p,1))){line(p.p);X.lineWidth=Math.max(1.5*dpr,2*ppm);X.strokeStyle='#8b6b4a';X.stroke()}
 }
 if(WP.view.z<1.05){X.strokeStyle='#fffaf0';X.lineWidth=2*dpr;X.strokeRect(ox,oy,I.width*k,I.height*k)}
 const fs=13*dpr;X.font=`800 ${fs}px system-ui`;X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';const placed=[];
 for(const L of MAP.labels){if(L.shop&&WP.view.z<2.5)continue;const x=ox+(L.x-MAP.x0)/S*k,y=oy+(L.z-MAP.z0)/S*k;if(x<-80*dpr||x>W+80*dpr||y<-20*dpr||y>H+20*dpr)continue;const w=X.measureText(L.n).width+6*dpr,h=fs+3*dpr;let at=null;
  for(const [ddx,ddy] of [[0,0],[0,-h],[0,h],[w*.55,0],[-w*.55,0]]){const r=[x+ddx-w/2,y+ddy-h/2,w,h];if(!placed.some(q=>r[0]<q[0]+q[2]&&r[0]+r[2]>q[0]&&r[1]<q[1]+q[3]&&r[1]+r[3]>q[1])){at=r;break}}
  if(!at)continue;placed.push(at);const tx=at[0]+w/2,ty=at[1]+h/2;
  X.lineWidth=3*dpr;X.strokeStyle='rgba(27,22,34,.85)';X.strokeText(L.n,tx,ty);X.fillStyle=L.beach?'#ffe9a8':'#fffaf0';X.fillText(L.n,tx,ty)}
}
/* the goal flag on the island map */
function wpPin(X,x,y,d){X.save();X.lineJoin='round';X.strokeStyle='#1b1622';X.lineWidth=4*d;X.beginPath();X.moveTo(x,y);X.lineTo(x,y-26*d);X.stroke();X.strokeStyle='#fffaf0';X.lineWidth=1.8*d;X.stroke();
 X.fillStyle='#ffd34d';X.lineWidth=2*d;X.strokeStyle='#1b1622';X.beginPath();X.moveTo(x+1*d,y-26*d);X.lineTo(x+17*d,y-26*d);X.lineTo(x+13*d,y-21*d);X.lineTo(x+17*d,y-16*d);X.lineTo(x+1*d,y-16*d);X.closePath();X.fill();X.stroke();
 X.fillStyle='#1b1622';X.beginPath();X.arc(x,y,3.2*d,0,7);X.fill();X.restore()}
/* the route as a line: a dark casing under a bright sat-nav yellow; from the progress point on */
function wpRouteLine(X,toS,w,dash){const rt=WP.rt;if(!rt)return;const P=rt.pts,i0=Math.min(rt.i||0,P.length-2),q=navAt(rt,rt.s||0);
 X.save();X.lineJoin=X.lineCap='round';for(const [lw,col] of [[w+2.6*(w>4?1.4:1),'rgba(27,22,34,.85)'],[w,'#ffd34d']]){X.setLineDash(dash&&col!=='#ffd34d'?[]:dash||[]);X.lineWidth=lw;X.strokeStyle=col;X.beginPath();
  let [x,y]=toS(q[0],q[1]);X.moveTo(x,y);for(let i=i0+1;i<P.length;i++){[x,y]=toS(P[i][0],P[i][1]);X.lineTo(x,y)}X.stroke()}X.restore()}
function drawBigMap(){
 const r=bmEl.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*dpr),Hh=Math.round(r.height*dpr);if(!W||!Hh)return;
 if(bmC.width!==W||bmC.height!==Hh){bmC.width=W;bmC.height=Hh}
 const I=MAP.img,now=performance.now(),rdt=WP.lastT?Math.min(.1,(now-WP.lastT)/1000):0;WP.lastT=now;
 MAP.big=Object.assign(MAP.big||{},{dpr,W,H:Hh,kf:Math.min((W*.94)/I.width,(Hh*.9)/I.height)});
 if(!WP.view)WP.view=wpHome();
 if(WP.tgt){const g=wpClamp(WP.tgt),v=WP.view,f=Math.min(1,rdt*9);v.cx+=(g.cx-v.cx)*f;v.cz+=(g.cz-v.cz)*f;v.z=Math.exp(Math.log(v.z)+(Math.log(g.z)-Math.log(v.z))*f);
  if(Math.abs(g.z/v.z-1)<.003&&Math.hypot(g.cx-v.cx,g.cz-v.cz)<.5){Object.assign(v,g);WP.tgt=null}}
 wpApply();const B=MAP.big,{ox,oy,k}=B;
 const key=W+','+Hh+','+k.toFixed(5)+','+ox.toFixed(1)+','+oy.toFixed(1);if(WP.key!==key){WP.key=key;wpPaintStatic(W,Hh)}
 if(WP.msgT&&now>WP.msgT){WP.msgT=0;const h=bmEl.querySelector('.mhint');if(h)h.textContent=wpHintText()}
 const X=bmX;X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,W,Hh);X.drawImage(WP.layer,0,0);
 const toB=(x,z)=>[ox+(x-MAP.x0)/MAP.s*k,oy+(z-MAP.z0)/MAP.s*k];
 const [px,pz,hx,hz]=mapSelf(),tt=now/1000;
 if(CRIME.heat>0&&CRIME.last&&!CRIME.seen){const [qx,qy]=toB(CRIME.last.x,CRIME.last.z);X.beginPath();X.arc(qx,qy,searchR()/MAP.s*k,0,7);X.fillStyle=(tt*2|0)%2?'rgba(232,55,44,.28)':'rgba(47,111,224,.28)';X.fill()}
 for(const b of MAP.blips){const [x,y]=toB(b.x,b.z);mapIcon(X,b.kind,x,y,9*dpr,b.col)}
 if(car.spawned&&!car.driving){const [x,y]=toB(car.x,car.z);mapIcon(X,'car',x,y,8*dpr)}
 try{NEAR.big(X,toB,dpr)}catch(e){}
 const [x,y]=toB(px,pz),pul=1+.35*Math.sin(tt*6);
 if(WP.goal&&WP.rt)wpRouteLine(X,toB,Math.max(5*dpr,Math.min(11*dpr,4*k/MAP.s)),WP.rt.line?[8*dpr,7*dpr]:null);
 if(MAP.drag&&MAP.drag.which==='big'&&MAP.drag.moved){const [gx,gy]=MAP.drag.q;X.save();X.setLineDash([5*dpr,4*dpr]);X.strokeStyle='#fffaf0';X.lineWidth=2*dpr;X.beginPath();X.moveTo(x,y);X.lineTo(gx,gy);X.stroke();X.setLineDash([]);
  X.fillStyle='rgba(255,211,77,.85)';X.strokeStyle='#1b1622';X.beginPath();X.arc(gx,gy,8*dpr,0,7);X.fill();X.stroke();X.restore()}
 X.strokeStyle='#ffd34d';X.lineWidth=2*dpr;X.beginPath();X.arc(x,y,9*dpr*pul,0,7);X.stroke();
 X.save();X.translate(x,y);X.rotate(Math.atan2(hz,hx));X.fillStyle='#ffd34d';X.strokeStyle='#1b1622';X.lineWidth=1.5*dpr;const q=dpr*1.3;
 X.beginPath();X.moveTo(7*q,0);X.lineTo(-5*q,-5*q);X.lineTo(-2.5*q,0);X.lineTo(-5*q,5*q);X.closePath();X.fill();X.stroke();X.restore();
 if(WP.goal){const [a,b]=toB(WP.goal.x,WP.goal.z);wpPin(X,a,b,dpr)}
}
function toggleBigMap(on){const was=MAP.open;MAP.open=on==null?!MAP.open:on;if(MAP.open&&(!MAP.img||where!=='island'))MAP.open=false;bmEl.hidden=!MAP.open;
 if(MAP.open!==was)wpPause(MAP.open);if(MAP.open){WP.lastT=0;drawBigMap()}}
//@@ 0550 wpMini
/* the minimap: the route sat-nav style, the goal flag, and an arrow on the rim when the goal is off the radar */
function wpMini(X,toS,Rr){const g=WP.goal;if(!g)return;
 X.save();X.beginPath();X.arc(56,56,Rr-2,0,7);X.clip();if(WP.rt)wpRouteLine(X,toS,2.6,WP.rt.line?[4,3]:null);X.restore();
 let [x,y]=toS(g.x,g.z);const dx=x-56,dy=y-56,d=Math.hypot(dx,dy);
 if(d>Rr-8){const u=dx/d,v=dy/d;x=56+u*(Rr-8);y=56+v*(Rr-8);X.save();X.translate(x,y);X.rotate(Math.atan2(v,u));X.fillStyle='#ffd34d';X.strokeStyle='#1b1622';X.lineWidth=1.4;
  X.beginPath();X.moveTo(6,0);X.lineTo(-4,-5);X.lineTo(-4,5);X.closePath();X.fill();X.stroke();X.restore();return}
 wpPin(X,x,y,.55)}
/* island map input: drag to pan, pinch or wheel to zoom, a short tap sets (or removes) the goal; dragging yourself still fast-travels */
{const P=new Map();let G=null;
 bmEl.addEventListener('pointerdown',e=>{if(e.target.closest('.wpbar')||!MAP.big||!WP.view)return;e.preventDefault();try{bmEl.setPointerCapture(e.pointerId)}catch(_){}
  P.set(e.pointerId,{x:e.clientX,y:e.clientY});WP.tgt=null;const q=mapPick(e,'big'),B=MAP.big;
  if(P.size===1){const [px,pz]=mapSelf(),mx=B.ox+(px-MAP.x0)/MAP.s*B.k,my=B.oy+(pz-MAP.z0)/MAP.s*B.k;
   if(Math.hypot(q[0]-mx,q[1]-my)<16*B.dpr){MAP.drag={which:'big',q,x0:e.clientX,y0:e.clientY,moved:false,id:e.pointerId};G=null;return}
   G={id:e.pointerId,x0:e.clientX,y0:e.clientY,t0:performance.now(),moved:false,pinch:false}}
  else if(P.size===2){MAP.drag=null;const [a,b]=[...P.values()];G={pinch:true,d0:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2}}});
 bmEl.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p||!MAP.big)return;const D=MAP.drag,dpr=MAP.big.dpr;
  if(D&&D.id===e.pointerId){D.q=mapPick(e,'big');if(Math.hypot(e.clientX-D.x0,e.clientY-D.y0)>5)D.moved=true;p.x=e.clientX;p.y=e.clientY;return}
  const ddx=e.clientX-p.x,ddy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(G&&G.pinch){if(P.size<2)return;const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,r=bmEl.getBoundingClientRect();
   wpPan((mx-G.mx)*dpr,(my-G.my)*dpr);if(G.d0>8&&d>8)wpZoomAt((mx-r.left)*dpr,(my-r.top)*dpr,d/G.d0);G.d0=d;G.mx=mx;G.my=my;return}
  if(G&&G.id===e.pointerId){if(!G.moved&&Math.hypot(e.clientX-G.x0,e.clientY-G.y0)>8){G.moved=true;wpPan((e.clientX-G.x0-ddx)*dpr,(e.clientY-G.y0-ddy)*dpr)}if(G.moved)wpPan(ddx*dpr,ddy*dpr)}});
 const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);const D=MAP.drag;
  if(D&&D.id===e.pointerId){MAP.drag=null;if(D.moved&&e.type!=='pointercancel'){const [x,z]=mapWorld('big',D.q);if(teleportTo(x,z))toggleBigMap(false)}return}
  if(G&&G.pinch){if(P.size===1){const [id,q]=[...P.entries()][0];G={id,x0:q.x,y0:q.y,t0:0,moved:true,pinch:false}}else if(!P.size)G=null;return}
  if(G&&G.id===e.pointerId){const g=G;G=null;if(e.type==='pointerup'&&!g.moved&&performance.now()-g.t0<600&&MAP.big)wpTap(mapPick(e,'big'))}};
 bmEl.addEventListener('pointerup',up);bmEl.addEventListener('pointercancel',up);
 bmEl.addEventListener('wheel',e=>{if(!MAP.big||!WP.view)return;e.preventDefault();WP.tgt=null;const q=mapPick(e,'big'),dy=e.deltaY*(e.deltaMode===1?30:1);
  wpZoomAt(q[0],q[1],Math.exp(-Math.max(-150,Math.min(150,dy))*(e.ctrlKey?.01:.0022)))},{passive:false});
 const btn=(c,f)=>{const b=bmEl.querySelector('.wpbar .'+c);if(b)b.addEventListener('click',e=>{e.stopPropagation();f()})};
 btn('x',()=>toggleBigMap(false));btn('zin',()=>wpZoomBtn(1.8));btn('zout',()=>wpZoomBtn(1/1.8));
 btn('me',()=>{const [px,pz]=mapSelf(),v=WP.view;if(v)WP.tgt=wpClamp({cx:px,cz:pz,z:Math.max(v.z,wpZMax()*.35)})});
 btn('fit',()=>{WP.tgt=wpHome()});
 btn('clr',()=>{if(!WP.goal)return;wpClear();wpMsg('Goal removed')});
}

for(const el of [mmEl,bmEl])el.addEventListener('contextmenu',e=>e.preventDefault());
//@@ 2150 SHOPLAB
/* SHOPLAB: every shop along White Beach named on the minimap (and on the island map when zoomed in), with a small icon by
   kind: clothes, jewellery, souvenirs and gifts, hat stalls, tattoo, convenience store, massage and the rest. */
var SHOPLAB={list:null,
 icon(q){const t=(q.t||'')+' '+q.n;if(/hat/i.test(q.n))return ['🧢','#f2c230'];if(/jewel|accessor|pearl|silver|gold/i.test(t))return ['💍','#c8a0ff'];if(/cloth|fashion|apparel|boutique|tailor|second_hand|wear|shirt/i.test(t))return ['👕','#e0489a'];
  if(/gift|souvenir|pasalubong/i.test(t))return ['🎁','#ff8a3a'];if(/tattoo|ink/i.test(t))return ['✒','#9aa0a8'];if(/convenience|mart|supermarket|grocer|7-eleven|variety/i.test(t))return ['🛒','#3ab0e0'];if(/massage|spa/i.test(t))return ['💆','#40c0a0'];if(/dive|scuba|sport|surf/i.test(t))return ['🤿','#2f6fe0'];return ['🛍','#e8e0c8']},
 build(){if(this.list||typeof NPPL==='undefined'||!NPPL.plen||!ISL.D)return;const L=[],pts=[];for(let s=0;s<NPPL.plen;s+=15)pts.push(NPPL.at(s));
  const nearB=(x,z)=>pts.some(a=>Math.hypot(a[0]-x,a[1]-z)<90);
  for(const q of ISL.D.pois){if(q.k!=='shop'&&!/tattoo|souvenir|boutique/i.test(q.n))continue;const x=q.x,z=-q.y;if(!nearB(x,z))continue;const [ic,col]=this.icon(q);L.push({x,z,n:q.n.replace(/ Boracay| Store| Shop$/g,'').slice(0,18),ic,col})}
  const add=(o,n,ic,col)=>{if(o&&o.x!=null)L.push({x:o.x,z:o.z,n,ic,col})};
  try{add(SOUVENIR.p,'Beach shop','🧢','#f2c230');add(SERINA.p,"Serina's",'👕','#e0489a');add(TATTOO.machine,'Tattoo stall','✒','#9aa0a8');if(STALL.list)for(const o of STALL.list)add(o,'Tee & hat stall','🧢','#f2c230')}catch(e){}
  this.list=L;try{for(const o of L)MAP.labels.push({n:o.ic+' '+o.n,x:o.x,z:o.z,shop:1})}catch(e){}},
 mini(X,toS,Rr,sp){if(!this.list){this.build();if(!this.list)return}if(sp>7)return;X.save();X.font='700 7px system-ui';X.textAlign='left';X.textBaseline='middle';X.lineJoin='round';const placed=[];
  for(const o of this.list){const [x,y]=toS(o.x,o.z);if(Math.hypot(x-56,y-56)>Rr-6)continue;X.font='8px system-ui';X.fillText(o.ic,x-4,y);X.font='700 7px system-ui';const w=X.measureText(o.n).width+3,r=[x+5,y-4,w,8];
   if(placed.some(q=>r[0]<q[0]+q[2]&&r[0]+r[2]>q[0]&&r[1]<q[1]+q[3]&&r[1]+r[3]>q[1]))continue;placed.push(r);X.lineWidth=2;X.strokeStyle='rgba(27,22,34,.85)';X.strokeText(o.n,x+5,y);X.fillStyle=o.col;X.fillText(o.n,x+5,y)}X.restore()}};
