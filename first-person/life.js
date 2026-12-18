import {parking,bayOffset,inBay,canDrive} from './driving.js';
import * as T from './vendor/three.module.min.js';
import {Batch,PI,TAU,at,rng,clamp,cos,sin,hypot,dist,abs,locate,contact,angle,bearing} from './geometry.js';
import {carModel,distantCar} from './motor.js';

const skin=['#a25631','#d89160','#b8683c','#79432c','#fcc084'];
const clothes=['#ffc122','#ff5230','#30cec4','#2381ba','#e93157','#1b3952','#f9f7e3'];
function walker(id){
  const person=new T.Group(),b=new Batch(),t=skin[id%skin.length],shirt=clothes[id%7],shorts=['#233d60','#fffde7','#5081ad'][id%3];
  b.box(0,1.151,0,.34,.53,.228,shirt,.444,.255);
  b.box(0,.862,0,.347,.151,.23,shorts);
  b.box(0,1.446,0,.157,.178,.182,t);
  b.box(0,1.581,-.018,.233,.267,.236,t,.249,.255);
  b.box(0,1.689,-.003,.27,.128,.283,'#362526',.235,.228);
  b.box(0,1.602,-.146,.242,.057,.022,'#1b1823');
  if(id%3===0){
    b.rod([0,1.697,0],[0,1.725,0],.232,'#ffd57c',.222,10,true);
    b.rod([0,1.715,0],[0,1.808,0],.157,'#efaa42',.134,10,true);
  }else if(id%3===1)b.box(0,1.554,.102,.28,.31,.151,'#46261a');
  person.add(b.mesh());
  const limbs=[];
  for(const s of [-1,1]){
    const leg=new Batch(),arm=new Batch();
    leg.box(0,-.419,0,.113,.733,.134,t,.142,.158);
    leg.box(0,-.165,0,.155,.339,.203,shorts);
    leg.box(0,-.816,-.048,.141,.093,.227,'#fbf4e8');
    arm.rod([0,0,0],[s*.035,-.585,-.033],.073,t,.052,6,true);
    arm.rod([0,.04,0],[s*.025,-.156,0],.091,shirt,.082,6,true);
    const l=leg.mesh(),a=arm.mesh();
    l.position.set(s*.094,.855,0);a.position.set(s*.252,1.354,0);
    person.add(l,a);limbs.push(l,a);
  }
  const simple=new Batch();
  simple.box(0,1.15,0,.43,.61,.24,shirt);
  simple.box(0,1.59,0,.24,.28,.26,t);
  simple.box(0,.46,0,.26,.85,.17,shorts);
  const distant=simple.mesh(undefined,false);
  person.userData={limbs,distant,parts:person.children.slice()};
  person.add(distant);
  return person;
}
export function population(scene,g,lowResource=false){
  const random=rng(297),people=[];
  for(let i=0;i<32;i++){
    const m=walker(i);scene.add(m);
    people.push({m,side:i%2?2.08+random()*1.3:16.88+random()*.97,z:1090+(i-16)*7.8,d:i%3===2?1:-1,v:.66+random()*.62,k:i*.41});
    m.scale.setScalar(.92+random()*.13);
  }
  const cars=[],police=[];
  const create=(o,type,color,name,owned=false)=>{
    const m=new T.Group(),detail=carModel(color,type!=='traffic',type==='police');
    const distant=type==='police' ? null : distantCar(color);
    m.add(detail);if(distant)m.add(distant);
    scene.add(m);
    const shadow=contact(scene,o,1.371,3.3,6.21);
    const a={...o,type,color,name,owned,m,detail,distant,shadow,v:0,steer:0,snooze:0};
    (type==='police'?police:cars).push(a);
    return a;
  };
  for(let j=0;j<3;j++){
    const p=create(g.strip(1120),'police','#192233','Patrol');
    p.m.visible=p.shadow.visible=false;
  }
  const home=g.strip(1090,10.54),start={...at(home,1.44,5.45),h:home.h-.28};
  const hero=create(start,'parked','#ffad03','Isla GT',true);
  for(const [i,z]of parking.entries()){
    const o=g.strip(z,bayOffset);
    create(o,'parked',['#ef3523','#13acbc','#247bff','#fcf4d8'][i%4],'Isla GT');
  }
  for(let j=0;j<10;j++){
    const a=create(g.strip(1000),'traffic',['#00a19c','#d62a2b','#f3eae7','#4783ee'][j%4],'Isla GT');
    a.route=1090+(j%2?1:-1)*(65+Math.floor(j/2)*85);a.dir=j%2?1:-1;
    Object.assign(a,g.strip(a.route,a.dir===1?9.1:12.9));
    if(a.dir===1)a.h+=PI;
  }
  const bays=parking.map(z=>g.strip(z,bayOffset));
  function pose(a){
    const y=g.ground(a.x,a.z),k=g.roadAt(a.x,a.z);
    const bay=bays.some(o=>dist(a,o)<3.4);
    a.y=y+(bay?.142:k.d<.38?(k.r.c==='drive'?.101:.061):.01);
    const f=at(a,0,1.42),b=at(a,0,-1.42);
    a.pitch=clamp(Math.atan2(g.ground(f.x,f.z)-g.ground(b.x,b.z),2.84),-.31,.31);
    locate(a.m,a,a.y);a.m.rotateX(a.pitch);a.shadow.position.set(a.x,a.y+.031,a.z);
    a.shadow.rotation.set(-PI/2,-a.h,0,'YXZ');
    if(a.detail.userData.wheel)a.detail.userData.wheel.rotation.z=-a.steer*1.7;
  }
  function tick(dt,t,p,car,heat){
    const nearBeach=abs(g.lateral(p.x,p.z))<135;
    for(const a of people){
      if(abs(a.z-p.z)>136)a.z=p.z-Math.sign(a.z-p.z)*(85+random()*49);
      a.z+=a.d*dt*a.v;
      a.m.visible=a.z>-130&&a.z<2350&&nearBeach&&p.alt<105;
      if(!a.m.visible)continue;
      const side=a.side>15&&inBay(a.z)?18.32:a.side;
      const o=g.strip(a.z,side+.23*cos(t*.7+a.k)),k=sin(t*4.65+a.k);
      a.x=o.x;a.zWorld=o.z;
      const distance=hypot(o.x-p.x,o.z-p.z,p.alt);
      if(distance>105){a.m.visible=false;continue}
      const {limbs,parts,distant}=a.m.userData;
      distant.visible=distance>(lowResource?24:50);
      for(const part of parts)part.visible=!distant.visible;
      if(a.d>0)o.h+=PI;
      locate(a.m,o,g.ground(o.x,o.z)+.07+abs(k)*.046);
      if(!distant.visible)limbs.forEach((m,i)=>m.rotation.x=k*(i===0||i===3?.46:-.46));
    }
    for(const a of cars){
      if(a.type==='traffic'){
        const route=a.route+dt*a.dir*8*abs(cos(a.h));
        const recycle=abs(route-p.z)>440;
        const next=recycle?clamp(p.z-Math.sign(route-p.z)*365,1,2299):clamp(route,1,2299);
        const dir=next===1?1:next===2299?-1:a.dir;
        const o=g.strip(next,dir===1?9.1:12.9);
        if(dir===1)o.h+=PI;
        // Never let a traffic update put a new obstacle inside the player's car.
        const stop=p.alt<3&&dist(o,p)<5.8&&abs(angle(bearing(o,p)-o.h))<1.35;
        if(!stop&&canDrive(g,cars,a,o)){
          a.v=8;a.route=next;a.dir=dir;Object.assign(a,o);
        }else a.v=0;
      }
      const distance=hypot(a.x-p.x,a.z-p.z,p.alt);
      a.m.visible=a===car||distance<160;
      a.shadow.visible=distance<85;
      if(a.m.visible){
        a.detail.visible=a===car||distance<(lowResource?32:62);
        a.distant.visible=!a.detail.visible;
        pose(a);
      }
    }
    for(const [i,a] of police.entries()){
      if(i>=heat||p.alt>48){a.m.visible=a.shadow.visible=false;continue}
      if(!a.m.visible||dist(a,p)>165){
        const pos=at({...p,h:car?car.h:p.h},i*3,-38-i*16);
        Object.assign(a,pos);a.m.visible=a.shadow.visible=true;
      }
      const d=dist(a,p);
      a.h+=clamp(angle(bearing(a,p)-a.h),-dt*2,dt*2);
      a.v=d>3.2?10+heat*2:0;
      Object.assign(a,at(a,0,a.v*dt));pose(a);
    }
  }
  return {hero,cars,tick,home,start,police,people,pose};
}
