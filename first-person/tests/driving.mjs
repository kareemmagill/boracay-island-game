import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Scene,Group,PerspectiveCamera,Vector3} from '../vendor/three.module.min.js';
import {geography} from '../geo.js';
import {world} from '../world.js';
import {at,dist,PI} from '../geometry.js';
import {driveStep,canDrive,parking,bayOffset,recoverCar} from '../driving.js';
import {poseVehicle,cockpitView,drivingPitch} from '../vehicle-view.js';

const g=geography(JSON.parse(readFileSync(new URL('../../boracay.json',import.meta.url))));
world(new Scene(),g); // Register the same tree and shop collisions as the game.
const parked=parking.map(z=>g.strip(z,bayOffset));
const home=g.strip(1090,10.54);
const start={...at(home,1.44,5.45),h:home.h-.28};
const car=o=>({...o,steer:0,v:0,blocked:0});
function run(a,seconds,throttle,others=parked,steer=0,brake=false){
  const cars=[a,...others];
  for(let i=0;i<seconds*60;i++)driveStep(g,cars,a,1/60,steer,throttle,brake,false);
}

const player=car(start);
run(player,7,1);
assert.ok(dist(start,player)>135 && player.v>20,'pass the red convertible at full throttle');
run(player,7,1);
assert.ok(player.z<820,'drive through the first courier stop');
run(player,1,1,parked,0,true);
assert.equal(player.v,0,'brake holds even under throttle');
for(const o of parked){
  assert.ok(canDrive(g,parked,o,o),'parking bay must be clear');
  const v=car(o);
  run(v,2,1,parked.filter(b=>b!==o));
  assert.ok(dist(o,v)>9,'pull out of every bay');
}
for(const offset of [9.1,12.9]){
  for(let z=1;z<2300;z++){
    const lane=g.strip(z,offset);
    assert.ok(canDrive(g,parked,lane,lane),'lane blocked at '+z+', offset '+offset);
  }
}
const obstacle=at(g.strip(1090),0,7);
const stopped=car(g.strip(1090));
run(stopped,3,1,[obstacle]);
assert.equal(stopped.v,0,'solid vehicles stop the player');
assert.ok(stopped.blocked>.18,'show the recovery prompt');
run(stopped,.5,0,[obstacle]);
assert.ok(stopped.blocked>.18,'allow time to tap recovery after releasing the throttle');
const contact={...stopped};
run(stopped,1,-1,[obstacle]);
assert.ok(stopped.v<0&&dist(stopped,obstacle)>dist(contact,obstacle)+4,'reverse after collision');
assert.equal(stopped.blocked,0,'hide the prompt after moving away');
const queued=car(g.strip(1090,12.63));
const traffic={...at(queued,0,6),v:0,type:'traffic'};
run(queued,1,1,[traffic]);
assert.ok(queued.v===0&&queued.blocked>.18,'offer recovery behind stopped traffic');
traffic.v=8;
Object.assign(traffic,at(traffic,0,8));
run(queued,.5,1,[traffic]);
assert.ok(queued.v>0&&queued.blocked===0,'resume driving when the lane clears');
const wedged=car(contact);
assert.ok(recoverCar(g,[wedged,obstacle,...parked],wedged));
assert.ok(dist(wedged,contact)>2&&canDrive(g,[obstacle,...parked],wedged,wedged));
const manual=car(start);
run(manual,.45,1,parked,1);
assert.ok(manual.h>start.h+.09,'manual steering overrides lane assistance');
const south=car(g.strip(1060,9.1));
south.h+=PI;
run(south,10,1);
assert.ok(south.z>1200,'southbound lane remains clear');

// Hold the car on the beach slope, then recover onto a flat lane. Both
// turning through 90 degrees and repeated updates used to corrupt the pose.
const camera=new PerspectiveCamera();
const seat=new Vector3(-.442,1.165,.17);
const driver={...car(start),m:new Group()};
function checkView(yaw=0){
  driver.y=g.ground(driver.x,driver.z)+.1;
  poseVehicle(driver,g.ground);
  cockpitView(camera,driver,yaw,drivingPitch);
  const eye=driver.m.worldToLocal(camera.position.clone());
  assert.ok(eye.distanceTo(seat)<1e-8,'camera must stay at the eye point');
  const forward=new Vector3(0,0,-1).applyQuaternion(driver.m.quaternion);
  const {sin,cos}=Math;
  const expected=new Vector3(sin(driver.h)*cos(driver.pitch),sin(driver.pitch),-cos(driver.h)*cos(driver.pitch));
  assert.ok(forward.distanceTo(expected)<1e-8,'vehicle must face the current heading and slope');
  const look=camera.getWorldDirection(new Vector3()).applyQuaternion(driver.m.quaternion.clone().invert());
  const aim=new Vector3(sin(yaw)*cos(drivingPitch),sin(drivingPitch),-cos(yaw)*cos(drivingPitch));
  assert.ok(look.distanceTo(aim)<1e-8,'look direction must be relative to the seat');
}
for(let frame=0;frame<135;frame++){
  for(let i=0;i<3;i++)driveStep(g,[driver,...parked],driver,1/90,frame<65?0:-1,1,false,false);
  checkView();
}
assert.ok(driver.blocked>.18&&Math.abs(driver.pitch)>.1,'reproduce a stop on the beach slope');
for(let i=0;i<300;i++)checkView(i%2 ? .72 : -.8);
assert.ok(recoverCar(g,[driver,...parked],driver));
checkView();
assert.ok(Math.abs(driver.pitch)<.01,'road recovery must clear the previous tilt');
for(const h of [PI/2,-PI/2,PI,PI+.6,-PI-.1,0]){
  driver.h=h;
  for(let i=0;i<5;i++)checkView();
}
console.log('Shore Drive, parking, steering, braking, reverse, recovery and cockpit view passed');
