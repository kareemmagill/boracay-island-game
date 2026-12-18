import {PI,TAU,cos,sin,clamp,abs,dist,angle,bearing} from './geometry.js';
export const $=id=>document.getElementById(id);
const icon=id=>'<svg><use href="#'+id+'"/></svg>';
function dot(c,x,y,r,color,stroke,width=2){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function text(c,t,x,y,s,col='white'){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.font='700 '+s+'px Barlow, sans-serif';c.fillText(t,x,y);
}
const green='#64ffd3',gold='#ffca44',black='#122334';
function compass(p,target){
  const c=$('compass').getContext('2d');
  c.clearRect(0,0,700,106);
  c.fillStyle='white';
  for(let i=0;i<96;i++){
    const a=i*TAU/96,d=angle(a-p.h),x=350+d*356;
    if(abs(d)>.965)continue;
    c.globalAlpha=clamp((.97-abs(d))*4);
    const h=i%3===0?17:9;
    c.fillRect(x-1.55,65-h,3.1,h);
    if(i%12===0)text(c,['N','NE','E','SE','S','SW','W','NW'][i/12],x,26,26);
  }
  c.globalAlpha=1;
  c.fillStyle=gold;c.beginPath();c.moveTo(350,68);c.lineTo(340,83);c.lineTo(360,83);c.fill();
  if(target){
    c.save();c.translate(350+clamp(angle(bearing(p,target)-p.h),-.9,.9)*356,46);c.rotate(PI/4);c.fillRect(-8,-8,16,16);c.restore();
  }
}
function drawMap(c,g,state,full=false){
  const {p,vehicles,heat,goal}=state;
  const w=c.canvas.width,h=c.canvas.height,min=Math.min(w,h);
  const radius=full?Math.max(2820,3670*w/h):Math.min(5280,154+p.alt*1.8);
  const origin=full?{x:-240,z:400,h:0}:p,k=w/(radius*2);
  c.fillStyle=full?'#10394c':'#17788e';c.fillRect(0,0,w,h);
  c.save();c.translate(w/2,h/2);c.rotate(-origin.h);c.scale(k,k);c.translate(-origin.x,-origin.z);
  c.lineJoin=c.lineCap='round';
  for(const ring of g.coast){
    c.beginPath();
    for(const [x,y]of ring)c.lineTo(x,-y);
    c.closePath();c.fillStyle=full?'#43645a':'#425661';
    c.strokeStyle=full?'#3fafa8':'#48babc';c.lineWidth=(full?10:26)/k;c.stroke();
    c.strokeStyle=full?'#e0cba2':'#ffda97';c.lineWidth=(full?5:12)/k;c.stroke();c.fill();
  }
  if(!full&&p.alt<240){
    const seen=new Set();
    c.fillStyle='#243541';c.beginPath();
    g.blocks.near(p.x,p.z,radius+30,b=>{
      if(seen.has(b))return;seen.add(b);
      for(let i=0;i<b.p.length;i+=2)i?c.lineTo(b.p[i],b.p[i+1]):c.moveTo(b.p[i],b.p[i+1]);
      c.closePath();
    });c.fill();
  }
  const rds=full||radius>600?g.roads:new Set();
  if(rds!==g.roads)g.roadGrid.near(p.x,p.z,radius+17,r=>rds.add(r));
  // Batch strokes by road width instead of drawing thousands of tiny paths.
  const roads=[new Path2D(),new Path2D(),new Path2D()];
  for(const r of rds){
    if(full&&r.w<2.4)continue;
    const line=roads[r.c==='drive'||r.w>=6?2:r.w<3?0:1];
    line.moveTo(r.a.x,r.a.z);line.lineTo(r.b.x,r.b.z);
  }
  const widths=full?[1.2,1.2,2.65]:[3.2,5.4,10];
  for(const outline of [true,false]){
    roads.forEach((line,i)=>{
      c.strokeStyle=outline?'#24323f':['#9aaeb5','#e0e3d5','#fff8e0'][i];
      c.lineWidth=widths[i]*(outline?1.55:1)/k;
      c.stroke(line);
    });
  }
  c.restore();
  function toScreen(o,edge=false){
    const x=o.x-origin.x,z=o.z-origin.z,d=dist(o,origin);
    const scale=edge?Math.min(k,(w*.452)/Math.max(d,1)):k;
    return [w/2+(x*cos(origin.h)+z*sin(origin.h))*scale,h/2+(z*cos(origin.h)-x*sin(origin.h))*scale];
  }
  if(!full){
    for(const [n,o] of [['+ ',g.strip(1030,41)],['₱',g.strip(1151,37)],['⚑',g.strip(992,10)],['H',g.strip(1231,45)],['✦',g.strip(1070,-43)]]){
      const [x,y]=toScreen(o);dot(c,x,y,16,n==='₱'?green:n==='⚑'?gold:n==='✦'?'#48c8f0':'#fb6683',black,3);text(c,n.trim(),x,y,22,black);
    }
    if(!state.car&&dist(p,vehicles.hero)>12){
      const [x,y]=toScreen(vehicles.hero,true);dot(c,x,y,15,gold,black,2);text(c,'V',x,y,19,black);
    }
    for(const a of vehicles.police)if(a.m.visible)dot(c,...toScreen(a,true),9,Math.sin(state.t*13)>0?'#ff4141':'#3c6aff','white',3);
  }else{
    for(const [n,o] of g.destinations){
      const [x,y]=toScreen(o);dot(c,x,y,5,green,black);
      if(n==='Station 2'||n==='D’Mall')continue;
      c.shadowColor='black';c.shadowBlur=5;text(c,n,x+(n==='Station 1'?-41:n==='Bulabog Beach'?41:0),y-21,Math.max(15,w*.028));c.shadowBlur=0;
    }
  }
  if(goal){
    const [x,y]=toScreen(goal,!full);
    c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle=gold;c.strokeStyle=black;c.lineWidth=3;c.fillRect(-11,-11,22,22);c.strokeRect(-11,-11,22,22);c.restore();
  }
  c.save();c.translate(...toScreen(p));if(full)c.rotate(p.h);
  c.beginPath();c.moveTo(0,-25);c.lineTo(17,18);c.lineTo(0,10);c.lineTo(-17,18);c.closePath();
  c.strokeStyle='#08243c';c.lineWidth=6;c.stroke();c.fillStyle='white';c.fill();c.restore();
  if(!full){
    const a=-p.h,x=w/2+sin(a)*(w/2-26),y=h/2-cos(a)*(h/2-26);
    dot(c,x,y,21,black,'#ffffffaa',2);text(c,'N',x,y+1,24);
  }
  return (x,y)=>({x:origin.x+(x-w/2)/k,z:origin.z+(y-h/2)/k});
}
const help=[
 ['Move / drive','W A S D'],['Drive','Arrow keys'],['Look around','Mouse drag'],['Reposition stopped car','F'],['Jump / brake','Space'],['Sprint / boost','Shift'],
 ['Enter / exit vehicle','E'],['Launch / land jetpack','J'],['Climb / descend','Space / Ctrl or Q'],['Start / cancel courier job','G'],
 ['Island map','M'],['Pause / resume','Esc or P'],['Toggle sound','N'],['Reset to beach','R']
];
const keyLabel=key=>'<kbd>'+key+'</kbd>';
export function interfaceFor(g,state,action){
  const ui=$('hud'),panel=$('panel'),content=$('content');
  function toast(msg,duration=3){$('toast').textContent=msg;$('toast').hidden=false;state.toastEnd=state.t+duration}
  function modal(page){
    if(document.pointerLockElement)document.exitPointerLock();
    state.keys.clear();state.panel=page;
    panel.hidden=!page;ui.hidden=!!page;
    if(!page)return;
    const {p}=state;
    const [lat,lon]=g.coords(p).map(x=>x.toFixed(6));
    const street='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+'%2C'+lon+'&heading='+Math.round((p.h*180/PI+360)%360);
    const reference='<a target="_blank" rel="noopener noreferrer" href="'+street+'">Street View '+icon('external')+'</a>';
    $('heading').textContent=page==='m'?'Island map':page==='h'?'Controls':'Paused';
    for(const b of panel.querySelectorAll('footer button'))b.hidden=b.dataset.action===page;
    if(page==='h'){
      content.innerHTML='<div class="keys">'+help.map(([v,k])=>'<div class="line">'+v+keyLabel(k)+'</div>').join('')+'</div><p>Click the scene for mouse look. Arrow keys steer while driving and look around on foot. Esc releases the pointer. On touch, use the stick to move and swipe to look. Use the arrows to change altitude and » to boost.</p><p>Enter the yellow convertible or explore on foot. Hold altitude by releasing both flight keys. Stay clear of traffic and lose any pursuit before a delivery.</p>';
    }else if(page==='m'){
      content.innerHTML=`<div class="overview"><canvas id="island" aria-label="Map of Boracay"></canvas><div class="stops"><small>Fast travel</small>${g.destinations.map(([n],i)=>'<button data-action="travel'+i+'">'+n+'</button>').join('')}<button data-action="clear">Clear waypoint</button></div></div>
        <div class="caption">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · Overture Maps · AWS Terrain Tiles</div>
        <p>Tap the map to mark a waypoint. Fast travel ends your current job.</p>
        <div class="line"><span>${lat}° N &nbsp; ${lon}° E</span>${reference}</div>`;
      const map=$('island'),rect=map.getBoundingClientRect();map.width=rect.width*2;map.height=rect.height*2;
      const screen=drawMap(map.getContext('2d'),g,state,true);
      map.onclick=e=>{const o=map.getBoundingClientRect();action('point',screen((e.clientX-o.left)*2,(e.clientY-o.top)*2))};
    }else{
      content.innerHTML=`<div class="line"><button data-action="g">${state.job?'Cancel':'Start'} courier job</button><button data-action="j">${p.jet?'Land':'Launch'} jetpack</button><button data-action="n">Sound ${state.muted?'off':'on'}</button></div>
        <p>Deliver parcels along White Beach to earn pesos. Borrowing a stranger’s car or hitting traffic attracts the patrol. Evade them until your stars disappear.</p>
        <p>Shore Drive and the waterfront stalls are fictional. Open ${reference} at your current position for nearby Google panoramas where available.</p>
        <p>Based on <a href="https://github.com/kareemmagill/boracay-island-game" target="_blank" rel="noopener">Boracay Island Game</a> · <a href="../index.html">Classic mode</a> · <a href="./credits.txt" target="_blank">Credits</a></p>`;
    }
  }
  let cache='',lastMap=-1,stars=-1,gauge='',heading='',cash=-1;
  function draw(){
    const {p,car,near,job,heat,goal,t}=state;
    if(t>state.toastEnd)$('toast').hidden=true;
    $('life').style.transform='scaleX('+state.hp/100+')';
    $('stamina').style.transform='scaleX('+state.energy/100+')';
    const title=car?'Exit vehicle':near?'Enter '+near.name:'';
    $('recover').hidden=!car||Math.abs(car.v)>=1||car.blocked<.18;
    $('interact').hidden=!title||p.jet;
    $('action').textContent=title;
    for(const id of ['interact','gauge','toast'])$(id).classList.toggle('driving',!!car);
    $('jetLabel').textContent=p.jet?'Land':'Jetpack';
    $('gauge').hidden=!p.jet&&!car;
    if(p.jet||car){
      const label=p.jet?`<small>JETPACK &nbsp; / &nbsp; ${p.land?'LANDING':p.rising?'CLIMB':p.fall?'DESCENT':'HOVER'}</small>${Math.round(p.alt)}<span>M</span>`:
        `<small>${car.name} &nbsp; / &nbsp; ${car.v<-.1?'R':'D'}</small>${Math.round(abs(car.v)*3.6)}<span>KM/H</span>`;
      if(gauge!==label){gauge=label;$('gauge').innerHTML=label}
    }
    if(stars!==heat){
      $('stars').innerHTML=Array.from({length:5},(_,i)=>'<svg class="'+(i<heat?'active':'')+'"><use href="#star"/></svg>').join('');stars=heat;
    }
    if(cash!==state.money){cash=state.money;$('cash').textContent='₱'+cash.toLocaleString('en-US')}
    const place=g.area(p);
    $('district').textContent=place[0];$('area').textContent=place[1];
    const hash=[Math.round(p.x),Math.round(p.z),Math.round(p.h*200),Math.round(p.alt),goal?.x,heat].join();
    if(heading!==hash){heading=hash;compass(p,goal)}
    if((hash!==cache&&t-lastMap>=(state.lowResource ? .09 : .045))||heat&&t-lastMap>.2){
      cache=hash;lastMap=t;
      drawMap($('map').getContext('2d'),g,state);
    }
    $('job').hidden=!goal;$('target').hidden=true;
    if(goal){
      const d=Math.round(dist(p,goal)),f=angle(bearing(p,goal)-p.h);
      const label=d>1000?(d/1000).toFixed(1)+' km':d+' m';
      $('job').innerHTML=job?'<small>COURIER &nbsp; '+(job.i+1)+'/3 &nbsp; · &nbsp; ₱1,500</small>'+goal.name+' · '+label:'<small>Waypoint</small>'+label+' away';
      if(abs(f)<.82){
        $('target').hidden=false;$('target').style.left=(50+Math.tan(f)*41)+'%';$('target').textContent=label;
      }
    }
  }
  return {modal,toast,draw};
}
