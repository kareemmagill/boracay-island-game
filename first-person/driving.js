import {at,angle,bearing,clamp,dist,cos,sin,PI} from './geometry.js';
import {dSegment} from './geo.js';

// The lane runs 7–15 m from the shore. Keep parked cars and their clearance
// on the landward side, including the front and rear corners on bends.
export const parking=[1000,780,457,1178,1448,1830,2261,32];
export const bayOffset=16.45;
export const inBay=z=>parking.some(stop=>Math.abs(stop-z)<6);
const probes=[-1.24,0,1.24];

export function clearOfCars(x,z,cars,driver){
  for(const v of cars){
    if(v===driver||Math.abs(v.x-x)>5||Math.abs(v.z-z)>5)continue;
    if(dSegment(x,z,at(v,0,-1.35),at(v,0,1.35))<(driver?1.82:1.16))return false;
  }
  return true;
}

export function canDrive(g,cars,driver,pose){
  for(const u of probes){
    const o=at(pose,0,u);
    if(g.solid(o.x,o.z,.93)||g.ground(o.x,o.z)<-.18||!clearOfCars(o.x,o.z,cars,driver))return false;
  }
  return true;
}

// Only assist straight-ahead throttle on Shore Drive. Steering always takes
// priority. The route coordinate is the shoreline's z, not the car's z.
function laneTarget(g,a){
  const lateral=g.lateral(a.x,a.z);
  if(lateral<7||lateral>17||a.z<0||a.z>2320)return;
  const z=a.z-lateral*sin(g.strip(a.z).h);
  const north=g.strip(z).h;
  const dir=cos(a.h-north)>0?-1:1;
  if(Math.abs(angle(a.h-north-(dir>0?PI:0)))>.39)return;
  const lookAhead=clamp(8+Math.abs(a.v)*.21,8,15);
  return g.strip(z+dir*lookAhead,dir<0?12.63:9.15);
}

export function driveStep(g,cars,a,dt,x,z,brake,boost){
  a.steer+=(x-a.steer)*Math.min(1,dt*6);
  a.manual=(Math.abs(x)>.04||z<0) ? .5 : Math.max(0,(a.manual||0)-dt);
  const target=z>0&&!a.manual&&!brake&&laneTarget(g,a);
  let v=a.v;
  if(!brake)v+=z*dt*(Math.sign(z)!==Math.sign(v)?20:11);
  v*=Math.exp(-dt*(brake ? 8 : z ? .21 : .92));
  if(brake&&Math.abs(v)<.12)v=0;
  const limit=g.roadAt(a.x,a.z).d>.6?13:boost?39:29;
  v=clamp(v,-9,Math.max(limit,v-16*dt));
  let turn=a.steer*clamp(v/5,-1,1)*dt*(1.55-.017*Math.abs(v));
  if(target&&v>.1){
    turn=clamp(angle(bearing(a,target)-a.h),-dt*.8,dt*.8);
    // Follow moving traffic at a safe stopping distance. Steer to pass.
    for(const b of cars){
      if(b===a||b.type!=='traffic'||cos(a.h-b.h)<.75)continue;
      const dx=b.x-a.x,dz=b.z-a.z,forward=dx*sin(a.h)-dz*cos(a.h);
      if(forward<=0||forward>45||Math.abs(dx*cos(a.h)+dz*sin(a.h))>2.35)continue;
      const safeSpeed=Math.sqrt(b.v*b.v+32*Math.max(0,forward-7));
      v=Math.min(v,safeSpeed);
    }
    if(v===0){
      a.v=0;
      a.blocked=(a.blocked||0)+dt;
      return 0;
    }
  }
  // Never rotate the car into the obstacle while rejecting its translation.
  // Try a straight escape when the steering arc clips a wall or bumper.
  let move=at({...a,h:a.h+turn},0,v*dt);
  if(!canDrive(g,cars,a,move)){
    move=turn ? at(a,0,v*dt) : null;
    if(move&&!canDrive(g,cars,a,move))move=null;
  }
  if(move){
    Object.assign(a,move);
    a.v=v;
    // Keep the prompt available while the driver releases the stick to tap it.
    if(Math.abs(v)>.15)a.blocked=0;
    return 0;
  }
  a.v=Math.abs(v)>3?-v*.18:0;
  if(z)a.blocked=(a.blocked||0)+dt;
  return Math.abs(v);
}

// Find the closest usable lane in the current direction, without changing
// missions, passengers, wallet, patrols or any other vehicle.
export function recoverCar(g,cars,a){
  const options=new Set();
  g.roadGrid.near(a.x,a.z,65,r=>{if(r.w>=4)options.add(r)});
  const candidates=[];
  for(const r of options){
    const h=r.h+(cos(r.h-a.h)<0?PI:0);
    const f=clamp((a.x-r.x)*sin(h)-(a.z-r.z)*cos(h),-r.l/2,r.l/2);
    for(const s of [f,0,-r.l/2,r.l/2]){
      const candidate=at({x:r.x,z:r.z,h},r.w>=6?1.55:0,s);
      const d=dist(candidate,a);
      if(d>2&&d<=65)candidates.push({candidate,score:d+(r.c==='drive'?0:8)});
    }
  }
  candidates.sort((a,b)=>a.score-b.score);
  for(const {candidate} of candidates){
    if([0,2,4,-2].every(f=>canDrive(g,cars,a,at(candidate,0,f)))){
      Object.assign(a,candidate,{steer:0,v:0,manual:0,blocked:0});
      return true;
    }
  }
  return false;
}
