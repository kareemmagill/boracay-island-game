import {at,clamp} from './geometry.js';

export const drivingPitch=-.08;

// Rebuild the whole transform from the current wheel contacts. Applying a
// relative rotation here would integrate the slope even while parked.
export function poseVehicle(car,ground){
  const front=at(car,0,1.42),rear=at(car,0,-1.42);
  const rise=ground(front.x,front.z)-ground(rear.x,rear.z);
  car.pitch=clamp(Math.atan2(rise,2.84),-.31,.31);
  car.m.position.set(car.x,car.y,car.z);
  car.m.rotation.set(car.pitch,-car.h,0,'YXZ');
}

// Both objects are direct scene children. Transform the eye and look angles
// from the driver's seat using the very same orientation as the chassis.
export function cockpitView(camera,car,yaw,pitch){
  const body=car.m;
  camera.position.set(-.442,1.165,.17).applyQuaternion(body.quaternion).add(body.position);
  camera.rotation.set(pitch,-yaw,-.022*car.steer*car.v/20,'YXZ');
  camera.quaternion.premultiply(body.quaternion);
}
