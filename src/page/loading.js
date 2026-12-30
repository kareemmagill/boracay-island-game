 /* 2.37 (Kareem): the loading screens say which level is coming, whether it is a reload of the level you were just in, and what you
    will learn in it. Runs before the big game script, so it is there from the first paint. The game asks for the level itself when the
    address does not name one (startReady), and adds the checkpoint's name when you jump to one */
 var LVL={k:null,again:false,sub:'',
  L:{level1:{n:'LEVEL 1 · INTRO',t:'Today you\'ll learn to drive',
     h:[['👆','Drag your thumb up to go, sideways to steer'],['✋','Pull it back to brake and reverse'],['🛺','Tap a tricycle to get in, EXIT to get out']],
     d:[['⌨️','W to go, A and D to steer'],['✋','S to brake and reverse'],['🛺','E to get in and out']]},
    level2:{n:'LEVEL 2 · DAY 1',t:'Today you\'ll learn to deal with beach sellers and sail a paraw',
     h:[['👒','Walk up to a beach seller and tap what you want to buy'],['⛵','Tap RENT to take the helm of the paraw'],['👆','Stick sideways to steer, up to fill the sail']],
     d:[['👒','Walk up to a beach seller and pick what you want to buy'],['⛵','E to take the helm of the paraw'],['⌨️','A and D to steer, W to fill the sail']]},
    level3:{n:'LEVEL 3 · BAIL',t:'Today you\'ll learn to raise bail money',
     h:[['🐾','Tap PET DOG to build your pack'],['✋','Creep up behind a tourist and tap ROB'],['🏦','Bank your cash so nobody can take it']],
     d:[['🐾','Walk up to a dog and press E'],['✋','Creep up behind a tourist and press E'],['🏦','Bank your cash so nobody can take it']]}},
  html(){const q=this.L[this.k];if(!q)return '';const desk=document.documentElement.classList.contains('desk');
   return '<small>'+(this.again?'RELOADING':'LOADING')+'</small><b>'+q.n+'</b>'+(this.sub?'<u>⏭ '+this.sub+'</u>':'')+'<p>'+q.t+'</p><ul>'+(desk?q.d:q.h).map(a=>'<li><i>'+a[0]+'</i><span>'+a[1]+'</span></li>').join('')+'</ul>'},
  draw(){const e=document.getElementById('lvlCard');if(e){e.innerHTML=this.html();e.hidden=!this.L[this.k]}},
  set(k){if(k===this.k||!this.L[k])return;let was=null;try{was=sessionStorage.getItem('boracay.lastLv');sessionStorage.setItem('boracay.lastLv',k)}catch(e){}this.k=k;this.again=was===k;this.draw()},
  jump(s){this.sub=String(s).replace(/[<>&]/g,'');this.draw()}};
 {const m=/[?&](level[123])\b/.exec(location.search);if(m)LVL.set(m[1])}
 // the loading card: a pixel sunset over White Beach with Willy's Rock and paraw sailboats, painted before anything else loads
 (()=>{const c=document.getElementById('loadC'),x=c.getContext('2d'),W=320,H=180,HZ=112;
  const TIPS=['People you punch will punch back'];
  let tip=Math.floor(Math.random()*TIPS.length);const tipEl=document.getElementById('loadTip');tipEl.textContent='Tip: '+TIPS[tip];
  // crisp pixel lettering: draw the text, then snap its alpha to on or off
  function pixText(s,size,y,fill){const o=document.createElement('canvas');o.width=W;o.height=size*2;const q=o.getContext('2d');q.font=`900 ${size}px system-ui,sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillStyle='#fff';q.fillText(s,W/2,size);
   const d=q.getImageData(0,0,W,o.height);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>110?255:0;q.putImageData(d,0,0);
   const sh=document.createElement('canvas');sh.width=W;sh.height=o.height;const r=sh.getContext('2d');r.drawImage(o,0,0);r.globalCompositeOperation='source-in';r.fillStyle='#1b1028';r.fillRect(0,0,W,o.height);
   const f=document.createElement('canvas');f.width=W;f.height=o.height;const g=f.getContext('2d');g.drawImage(o,0,0);g.globalCompositeOperation='source-in';const gr=g.createLinearGradient(0,size*.4,0,size*1.6);fill.forEach((cc,i)=>gr.addColorStop(i/(fill.length-1),cc));g.fillStyle=gr;g.fillRect(0,0,W,o.height);
   return t=>{for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[-2,-2],[2,2],[-2,2],[2,-2],[3,3],[2,3],[3,2]])x.drawImage(sh,dx,y-size+dy);x.drawImage(f,0,y-size)}}
  const T1=pixText('RETRO',22,26,['#fff6c8','#ffd34d','#ff9a3c']),T2=pixText('BORACAY',40,56,['#fff6c8','#ffd34d','#ff7a3c','#e8372c']),
   T3=pixText('GANGSTERS, TOURISTS & ALCOHOL',12,86,['#ffffff','#bff3ff','#5fd3f0']);
  // scenes from the island, each panned slowly behind the title and faded into the next (the low-res canvas pixelates them)
  const PAN=['data:image/jpeg;base64,@@b64:images/loading/sunset.jpg@@','data:image/jpeg;base64,@@b64:images/loading/kite.jpg@@','data:image/jpeg;base64,@@b64:images/loading/jeepney.jpg@@','data:image/jpeg;base64,@@b64:images/loading/beach.jpg@@','data:image/jpeg;base64,@@b64:images/loading/yacht.jpg@@','data:image/jpeg;base64,@@b64:images/loading/tricycle.jpg@@'].map(u=>{const i=new Image();i.src=u;return i}),PD=4.2,FD=.9;
  function scene(i,tt,f,a){if(!i.complete||!i.naturalWidth)return false;const z=W/i.naturalWidth*(1.04+.06*f),w=i.naturalWidth*z,h=i.naturalHeight*z;
   x.globalAlpha=a;x.drawImage(i,(W-w)/2,-(h-H)*(.1+.8*f),w,h);x.globalAlpha=1;return true}
  function panels(tt){const n=Math.floor(tt/PD),f=(tt%PD)/PD,A=PAN[n%PAN.length],B=PAN[(n+1)%PAN.length];
   if(!scene(A,tt,f,1))return false;const e=(tt%PD)-(PD-FD);if(e>0)scene(B,tt,0,e/FD);
   const g=x.createLinearGradient(0,0,0,104);g.addColorStop(0,'rgba(27,16,40,.62)');g.addColorStop(.75,'rgba(27,16,40,.3)');g.addColorStop(1,'rgba(27,16,40,0)');x.fillStyle=g;x.fillRect(0,0,W,104);return true}
  const sky=['#2b1a4a','#3d1d58','#5a2266','#7f2a6e','#a8356f','#cf476c','#ec5f66','#f6825c','#f9a65a','#fbc76a','#fde08a'];
  const palm=(bx,by,lean,h,dir,tt)=>{x.strokeStyle='#1b1028';x.fillStyle='#1b1028';x.lineWidth=3;x.beginPath();x.moveTo(bx,by);const tx=bx+lean,ty=by-h;x.quadraticCurveTo(bx+lean*.2,by-h*.6,tx,ty);x.stroke();
   for(let k=0;k<7;k++){const a=-Math.PI/2+(k-3)*.55+Math.sin(tt*1.3+k+bx)*.05,L=16+(k%2)*5;x.lineWidth=2;x.beginPath();x.moveTo(tx,ty);const mx=tx+Math.cos(a)*L*.6,my=ty+Math.sin(a)*L*.6-3,ex=tx+Math.cos(a)*L,ey=ty+Math.sin(a)*L+6;x.quadraticCurveTo(mx,my,ex,ey);x.stroke();
    for(let s=.3;s<1;s+=.17){const px=tx+(ex-tx)*s,py=ty+(ey-ty)*s-Math.sin(s*Math.PI)*4;x.fillRect(px|0,py|0,2,3)}}
   x.fillStyle='#3a2410';x.fillRect(tx-2,ty,4,3)};
  const paraw=(px,py,s,col,tt)=>{const b=Math.round(Math.sin(tt*1.6+px)*1);x.fillStyle='#1b1028';x.fillRect(px-9*s,py+b,18*s,2);x.fillRect(px-13*s,py+3*s+b,26*s,1);x.fillRect(px,py-16*s+b,1,16*s);
   x.fillStyle=col;x.beginPath();x.moveTo(px+1,py-15*s+b);x.lineTo(px+1,py-1+b);x.lineTo(px+10*s,py-2+b);x.closePath();x.fill();x.beginPath();x.moveTo(px-1,py-13*s+b);x.lineTo(px-1,py-1+b);x.lineTo(px-7*s,py-2+b);x.closePath();x.fill()};
  function sunset(tt){   // the painted fallback while the pictures decode
   for(let y=0;y<HZ;y++){const f=y/HZ*(sky.length-1),i=Math.floor(f),fr=f-i;for(let xx=0;xx<W;xx+=2){x.fillStyle=sky[Math.min(sky.length-1,i+((fr>.5)^((xx+y)%4===0)?1:0))];x.fillRect(xx,y,2,1)}}
   // striped sun on the horizon
   const sx=160,sy=HZ-6,R=30;for(let y=-R;y<=6;y++){const w=Math.sqrt(Math.max(0,R*R-y*y));if(y>-12&&((y+40)%6<(y>-2?3:2)))continue;x.fillStyle=y<-16?'#fff2a8':y<-6?'#ffd34d':'#ffa23c';x.fillRect(sx-w|0,sy+y,w*2|0,1)}
   // sea, with the sun's path glittering
   const sea=['#7a2f6a','#4e3378','#2c4a8a','#1f6496','#1b7aa0','#1d8aa8'];for(let y=HZ;y<150;y++){x.fillStyle=sea[Math.min(sea.length-1,Math.floor((y-HZ)/6.5))];x.fillRect(0,y,W,1)}
   for(let y=HZ+2;y<148;y+=3){const w=8+(y-HZ)*.9,o=Math.sin(tt*2+y)*3;x.fillStyle=(y%2)?'#ffd34d':'#ff9a3c';x.fillRect(sx-w/2+o|0,y,(w*.35)|0,1);x.fillRect(sx+w*.1-o|0,y,(w*.25)|0,1)}
   // Willy's Rock and its little statue
   x.fillStyle='#2a1636';x.beginPath();x.moveTo(214,126);x.lineTo(219,116);x.lineTo(226,111);x.lineTo(235,110);x.lineTo(243,114);x.lineTo(249,121);x.lineTo(252,126);x.closePath();x.fill();
   x.fillStyle='#3a6a3a';x.fillRect(228,108,6,3);x.fillStyle='#f4f1ea';x.fillRect(232,103,2,5);x.fillRect(231,105,4,1);
   paraw(92,128,1,'#f4f1ea',tt);paraw(126,121,.7,'#e8372c',tt);paraw(276,133,1.15,'#2f6fe0',tt);
   // White Beach sand with a lapping foam line
   for(let y=150;y<H;y++){x.fillStyle=y<154?'#d9c094':y<162?'#ead2a4':'#f3dfb6';x.fillRect(0,y,W,1)}
   x.fillStyle='#fffaf0';for(let xx=0;xx<W;xx+=2){const fy=150+Math.round(Math.sin(xx*.07+tt*1.8)*1.5+Math.sin(xx*.023-tt)*1.2);x.fillRect(xx,fy,2,1)}
   palm(22,182,26,92,1,tt);palm(46,182,8,70,1,tt);palm(300,182,-24,98,-1,tt)}
  function draw(ms){if(!document.getElementById('loadC'))return;const tt=ms/1000;
   if(!panels(tt))sunset(tt);/* the cover picture carries the title: no old pixel lettering underneath while it decodes */
   const k=Math.floor(tt/3.5);if(k!==draw.k){draw.k=k;tip=(tip+1)%TIPS.length;tipEl.textContent='Tip: '+TIPS[tip]}
   requestAnimationFrame(draw)}
  requestAnimationFrame(draw)})();
