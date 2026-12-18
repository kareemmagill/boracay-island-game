import {driveStep,clearOfCars,recoverCar} from './driving.js';
import {cockpitView,drivingPitch} from './vehicle-view.js';
import {phoneProfile,pixelRatio,resolutionGovernor,flightView} from './quality.js';
import {createRenderer} from './software.js';
import * as T from './vendor/three.module.min.js';
import {at,PI,TAU,cos,sin,hypot,abs,dist,angle,bearing,clamp,locate} from './geometry.js';
import {geography,inside} from './geo.js';
import {atmosphere} from './atmosphere.js';
import {world} from './world.js';
import {population} from './life.js';
import {interfaceFor,$} from './hud.js';
import {jetControls} from './flight.js';
import {audio} from './audio.js';

const canvas=$('game');
const scene=new T.Scene();
const touch=matchMedia('(pointer:coarse)').matches;
const limited=phoneProfile(touch,navigator.deviceMemory,navigator.hardwareConcurrency);
const renderer=createRenderer(canvas,limited);
const lowResource=limited||!!renderer.software;
const resolution=resolutionGovernor(lowResource);
const camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.045,3200);
scene.add(camera);
const controls=jetControls(camera);
const [data]=await Promise.all([
  fetch('../boracay.json').then(r=>r.json()),document.fonts.ready
]);
const geo=geography(data);
const atmosphereStep=atmosphere(scene,renderer,geo,lowResource);
const terrain=world(scene,geo,renderer.software,lowResource);
const vehicles=population(scene,geo,lowResource);
const sfx=audio();
const keys=new Set();
const p={...vehicles.home,y:1.25,alt:0,pitch:-.056,vy:0,jet:false,land:false,vx:0,vz:0};
const state={p,lowResource,t:0,keys,vehicles,car:null,near:vehicles.hero,job:null,goal:null,money:2500,heat:0,hp:100,energy:100,muted:false,panel:null};
const ui=interfaceFor(geo,state,action);
const joy={x:0,z:0};
let hitCooldown=0,lastCrime=0,walk=0,lookTimer=0,yaw=0,drag=null,stick=null,force=true;
const ground=(o)=>Math.max(-1.35,geo.ground(o.x,o.z));
const held=k=>keys.has(k)?1:0;
const pointer=()=>document.pointerLockElement===canvas;
function resize(){
  const w=innerWidth,h=innerHeight;
  const ratio=pixelRatio(w,h,devicePixelRatio,lowResource,resolution.scale);
  renderer.setDrawingBufferSize(w,h,ratio);
  camera.aspect=w/h;
  camera.fov=clamp(Math.atan(.63/Math.min(1.1,camera.aspect*.74))*360/PI,60,99);
  camera.updateProjectionMatrix();force=true;
}
resize();
addEventListener('resize',()=>resize());
function show(page){
  stick=null;drag=null;joy.x=joy.z=0;$('stick').firstElementChild.style.transform='';
  ui.modal(page);sfx.update(state);force=true;
}
function reset(o=vehicles.home){
  const hero=vehicles.hero;
  if(state.car){state.car.v=0;state.car=null}
  if(o===vehicles.home){
    Object.assign(hero,vehicles.start,{v:0,steer:0,manual:0,blocked:0});
    for(const other of vehicles.cars){
      if(other===hero||dist(other,hero)>5)continue;
      if(recoverCar(geo,vehicles.cars,other)&&other.type==='traffic'){
        other.route=other.z-(other.dir===1?9.1:12.9)*sin(geo.strip(other.z).h);
      }
    }
  }
  Object.assign(p,o,{jet:false,land:false,pitch:-.056,alt:0,vy:0,y:ground(o),vx:0,vz:0});
  Object.assign(state,{hp:100,energy:100,heat:0,job:null,goal:null});
  force=true;show(null);
}
function centerDriver(car){
  yaw=0;lookTimer=0;drag=null;
  Object.assign(p,{x:car.x,z:car.z,y:ground(car),h:car.h,pitch:drivingPitch,alt:0,vx:0,vy:0,vz:0});
  force=true;
}
function takeCar(){
  if(p.jet)return;
  const a=state.car;
  if(a){
    let exit;
    exitSearch:for(const side of [-1,1])for(const f of [0,-1,1,-2.4]){
      const o=at(a,side*1.76,f);
      if(!geo.solid(o.x,o.z)){exit=o;break exitSearch}

    }
    if(!exit){ui.toast('Move to a clear spot to exit');return}
    Object.assign(p,exit,{pitch:-.05,vy:0,alt:0,y:ground(exit)});
    state.car=null;a.v=0;state.near=a;
  }else if(state.near){
    const v=state.near;
    if(!v.owned){crime(2);v.owned=true;ui.toast('Vehicle reported stolen. Lose the patrol.')}
    v.type='parked';v.v=0;v.steer=0;
    v.manual=0;v.blocked=0;
    state.car=v;state.near=null;
    centerDriver(v);
    if(v===vehicles.hero)ui.toast(touch?'Use the stick to drive  ·  ↓ brake':'WASD or arrows to drive  ·  Space to brake',3);
  }
  force=true;
}
function jet(){
  if(state.car){takeCar();if(state.car)return}
  if(p.jet&&!p.land){
    p.land=true;p.auto=0;
    ui.toast('Landing • Press J to hover');
  }else{
    p.auto=p.jet?0:19;
    p.land=false;p.jet=true;p.vy=p.auto?11:0;p.y=Math.max(p.y,.25);
    if(p.auto)p.pitch=Math.min(p.pitch,-.32);
    ui.toast(touch?'Jetpack  •  ↑ climb  /  ↓ descend  /  » boost':'Jetpack  •  Space to climb  /  Q to descend  /  Shift to boost',3);
  }
  sfx.beep(415);
}
function crime(level=1){
  state.heat=Math.min(5,state.heat+level);lastCrime=state.t;
}
function action(key,value){
  sfx.start();
  if(key==='n'){
    state.muted=!state.muted;
    $('soundButton').innerHTML='<svg><use href="#'+(state.muted?'mute':'sound')+'"/></svg>';
    if(state.panel)show(state.panel);sfx.update(state);return;
  }
  if(key==='resume'||key==='escape'||key==='p'){show(state.panel||key==='resume'?null:'pause');return}
  if(key==='m'||key==='h'){show(state.panel===key?null:key);return}
  if(key==='r'){reset();ui.toast('Back at White Beach');return}
  if(key.startsWith('travel')){
    const [name,o]=geo.destinations[Number(key.slice(6))];
    reset(o);ui.toast(name);return;
  }
  if(key==='point'||key==='clear'){
    state.goal=key==='point'?value:null;state.job=null;show(null);ui.toast(state.goal?'Waypoint marked':'Waypoint cleared');return;
  }
  if(state.panel&&key!=='j'&&key!=='g')return;
  if(key==='j'){show(null);jet()}
  if(key==='e')takeCar();
  if(key==='f'&&state.car&&Math.abs(state.car.v)<1){
    if(recoverCar(geo,vehicles.cars,state.car)){
      centerDriver(state.car);ui.toast('Back on the road');
    }else ui.toast('No clear lane nearby. Use R to return to White Beach.');
  }
  if(key==='space'&&!state.car&&!p.jet&&p.alt<.09)p.vy=5;
  if(key==='g'){
    show(null);
    if(state.job){state.goal=null;state.job=null;ui.toast('Job canceled');return}
    const stops=[[820,'Station 1'],[500,'Willy’s Rock'],[1100,'Station 2']].map(([z,name])=>({...geo.strip(z),name}));
    state.job={i:0,stops};state.goal=stops[0];ui.toast('Courier job • Reach all three stops to earn ₱1,500');
  }
}
function goalStep(){
  if(!state.goal||p.alt>6||dist(p,state.goal)>11)return;
  if(state.job&&state.heat){if($('toast').hidden)ui.toast('Lose the patrol before delivery');return}
  if(state.job){
    if(++state.job.i<state.job.stops.length){
      state.goal=state.job.stops[state.job.i];ui.toast('Parcel delivered  •  Next stop '+state.goal.name);sfx.beep(730);return;
    }
    state.money+=1500;state.job=null;ui.toast('Deliveries complete  +₱1,500');
  }else ui.toast('Waypoint reached');
  state.goal=null;sfx.beep(830,.5);
}
function input(e){
  if(e.metaKey||e.altKey)return;
  if(e.ctrlKey&&e.key!=='Control'){
    if(!p.jet||!['w','a','s','d'].includes(e.key.toLowerCase()))return;
    e.preventDefault();
  }
  const key=e.key===' '?'space':e.key.toLowerCase();
  if(e.target.closest?.('button,a')&&key==='enter')return;
  if(['arrowup','arrowdown','arrowleft','arrowright','space'].includes(key))e.preventDefault();
  if(!e.repeat){sfx.start();action(key)}
  if(!state.panel)keys.add(key);
}
addEventListener('keydown',input);
addEventListener('keyup',e=>keys.delete(e.key===' '?'space':e.key.toLowerCase()));
addEventListener('blur',()=>{keys.clear();joy.x=joy.z=0;drag=null;stick=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!state.panel)show('pause')});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');
  if(b){action(b.dataset.action);b.blur()}
});
function look(dx,dy){
  if(state.panel)return;
  lookTimer=state.t+1.2;
  if(state.car)yaw=clamp(yaw+dx,-1.74,1.74);else p.h=angle(p.h+dx);
  p.pitch=clamp(p.pitch-dy,-1.55,1.43);
}
canvas.addEventListener('pointerdown',e=>{
  if(state.panel)return;
  sfx.start();
  if(pointer()){if(state.near)action('e');return}
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
  if(pointer()){look(e.movementX*.0023,e.movementY*.0023);return}
  if(!drag||drag.id!==e.pointerId)return;
  const k=e.pointerType==='touch'?.005:.0036;
  look((e.clientX-drag.x)*k,(e.clientY-drag.y)*k);
  drag.x=e.clientX;drag.y=e.clientY;drag.moved=true;
});
canvas.addEventListener('pointerup',e=>{
  if(drag&&e.pointerId===drag.id){
    if(!drag.moved&&e.pointerType==='mouse'&&canvas.requestPointerLock){
      try{canvas.requestPointerLock()?.catch(()=>ui.toast('Drag to look around'))}catch{ui.toast('Drag to look around')}
    }
    drag=null;
  }
});
canvas.addEventListener('pointercancel',()=>drag=null);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const pad=$('stick');
function steer(e){
  if(e.pointerId!==stick)return;
  const r=pad.getBoundingClientRect(),x=(e.clientX-r.x-53)/38,z=(r.y+53-e.clientY)/38,m=Math.max(1,hypot(x,z));
  joy.x=x/m;joy.z=z/m;pad.firstElementChild.style.transform='translate('+joy.x*36+'px,'+(-joy.z*36)+'px)';
}
pad.onpointerdown=e=>{sfx.start();pad.setPointerCapture(e.pointerId);stick=e.pointerId;steer(e)};
pad.onpointermove=steer;
pad.onlostpointercapture=()=>{joy.x=joy.z=0;pad.firstElementChild.style.transform='';stick=null};
for(const b of document.querySelectorAll('[data-hold]')){
  const k=b.dataset.hold;
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(k);action(k)};
  b.onlostpointercapture=()=>keys.delete(k);
}
function free(x,z){
  return !geo.solid(x,z,.27)&&clearOfCars(x,z,vehicles.cars,null);
}
function crash(speed){
  if(state.t<hitCooldown||speed<5)return;
  hitCooldown=state.t+1.4;state.hp-=Math.min(38,speed*1.12);
  if(speed>=10){crime();ui.toast('Reckless driving • Evade the patrol')}
  sfx.beep(66,.45);
}
function drive(dt,a,x,z,boost){
  const impact=driveStep(geo,vehicles.cars,a,dt,x,z,held('space')||held('control'),boost);
  if(impact)crash(impact);
  if(lookTimer<state.t){yaw*=Math.exp(-dt*3.4);p.pitch+=(drivingPitch-p.pitch)*dt*3}
  p.x=a.x;p.z=a.z;p.y=ground(a);p.h=a.h+yaw;
  for(const o of vehicles.people)if(o.m.visible&&abs(a.v)>4&&hypot(a.x-o.x,a.z-o.zWorld)<1.55&&state.t>hitCooldown){
    a.v*=.38;crime();hitCooldown=state.t+1.4;ui.toast('Watch the pedestrians!');
  }
}
function floorAt(x,z){
  let f=Math.max(0,geo.ground(x,z));
  geo.blocks.near(x,z,1,o=>{if(inside(x,z,o.p))f=Math.max(f,geo.ground(o.x,o.z)+o.h+.25)});
  const u=geo.lateral(x,z);
  if(u>18.3&&u<25&&z<2340&&z>0)f=Math.max(f,6.47);
  return f;
}
function fly(dt,x,z,boost){
  const up=held('space'),down=held('control')||held('q');
  if(up||down){p.auto=0;if(up)p.land=false}
  if(p.auto&&p.alt>=p.auto)p.auto=0;
  if(p.land&&p.alt<25&&lookTimer<state.t){
    const level=clamp(1-p.alt/25);
    p.pitch+=(clamp(p.pitch,-.38,.4)-p.pitch)*(1-Math.exp(-dt*6*level));
  }
  if(p.alt>32&&up&&lookTimer<state.t){
    const view=-.47-clamp(p.alt/2200)*.92;
    if(p.pitch>view)p.pitch+=(view-p.pitch)*dt*1.3;
  }
  p.rising=!!(up||p.auto);p.fall=!!down;
  const speed=boost?143:39,vertical=(boost?76:23)*(1+clamp(p.alt/400,0,4.8));
  const dir=at({x:0,z:0,h:p.h},x,z);
  p.vx+=(dir.x*speed-p.vx)*Math.min(1,dt*5);
  p.vz+=(dir.z*speed-p.vz)*Math.min(1,dt*5);
  p.vy+=((p.land?-clamp(p.alt*2,4,470):p.rising?vertical:down?-vertical:0)-p.vy)*Math.min(1,dt*6);
  const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;
  const floor=floorAt(nx,nz);
  if(p.y+1>floor||p.rising&&p.y+.42>floor){
    p.x=nx;p.z=nz;
  }
  const y=floorAt(p.x,p.z);
  p.y=clamp(p.y+p.vy*dt,y,5850);
  p.alt=p.y-Math.max(0,geo.ground(p.x,p.z));
  if((p.land||down)&&p.y<=y+.055){
    if(free(p.x,p.z)&&p.alt<.3){
      p.jet=false;p.alt=p.vy=p.vx=p.vz=0;p.land=false;p.pitch=clamp(p.pitch,-.42,.45);ui.toast('Jetpack off');
    }else if(p.land){
      p.land=false;p.vy=4;ui.toast('Move to clear ground to land');
    }
  }
}
function foot(dt,x,z,boost){
  const wet=geo.ground(p.x,p.z)<-.55;
  const speed=wet?(boost?5:3):(boost?10:5.2);
  const o=at(p,x*speed*dt,z*speed*dt);
  if(free(o.x,p.z))p.x=o.x;
  if(free(p.x,o.z))p.z=o.z;
  walk+=(x||z)?dt*(boost?15:10):0;
  const y=ground(p);
  p.vy-=dt*14;p.alt=Math.max(0,p.alt+dt*p.vy);
  if(p.alt===0)p.vy=0;
  p.y=y+p.alt;
  let min=6.6;state.near=null;
  for(const a of vehicles.cars){
    const d=dist(a,p);
    if(d<min){state.near=a;min=d}
  }
}
function physics(dt){
  state.t+=dt;
  const dx=held('d')-held('a')+joy.x,dz=held('w')-held('s')+joy.z,m=Math.max(1,hypot(dx,dz));
  const k=held('arrowright')-held('arrowleft'),l=held('arrowdown')-held('arrowup');
  if(!state.car&&(k||l))look(k*dt*1.9,l*dt*1.45);
  const boost=held('shift')&&state.energy>1&&!state.tired;
  if(boost&&(dx||dz||(state.car&&(k||l))||held('space')||held('control')||held('q')))state.energy=clamp(state.energy-dt*7,0,100);
  else state.energy=clamp(state.energy+dt*10,0,100);
  if(state.energy<=1)state.tired=true;else if(state.energy>30)state.tired=false;
  if(state.car)drive(dt,state.car,clamp(dx+k,-1,1),clamp(dz-l,-1,1),boost);
  else if(p.jet)fly(dt,dx/m,dz/m,boost);
  else foot(dt,dx/m,dz/m,boost);
  if(abs(p.x)>3650||p.z>4300||p.z< -4100){reset();ui.toast('Returned to White Beach');return}
  if(state.heat){
    const cop=vehicles.police.find(a=>a.m.visible&&dist(a,p)<4.8);
    if(cop&&p.alt<4)state.hp-=dt*17;
    if(state.t-lastCrime>(p.alt>20?4:12)&&!cop){state.heat--;lastCrime=state.t;if(!state.heat)ui.toast('Patrol evaded')}
  }
  if(state.hp<=0){state.money=Math.max(0,state.money-300);reset();ui.toast('Patrol fine  −₱300')}
  goalStep();
}
function cameraStep(){
  if(state.car){
    cockpitView(camera,state.car,yaw,p.pitch);
  }else{
    const bob=!p.jet&&p.alt<.1?.026*sin(walk*2):0;
    camera.position.set(p.x,p.y+1.79+bob,p.z);
    camera.rotation.set(p.pitch,-p.h,0,'YXZ');
  }
  controls(p,state.t,held("shift"));
  const {fog,far,near}=flightView(p.alt,p.y);
  scene.fog.density=fog;
  if(camera.far!==far||near!==camera.near){camera.far=far;camera.near=near;camera.updateProjectionMatrix()}
}
let previous=performance.now();
function frame(now){
  const elapsed=(now-previous)/1000;previous=now;
  if(!state.panel){
    const dt=clamp(elapsed,.001,.15);
    for(let todo=dt;todo>0;todo-=.016)physics(Math.min(.016,todo));
    vehicles.tick(dt,state.t,p,state.car,state.heat);
    terrain(p,p.alt,state.t);
    cameraStep();
    atmosphereStep(camera.position,state.t,force);
    sfx.update(state);ui.draw();
    if(resolution.sample(elapsed))resize();
    renderer.render(scene,camera);
    force=false;
  }
  requestAnimationFrame(frame);
}
frame(previous);$('loader').remove();$('hud').hidden=false;
