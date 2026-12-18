import assert from 'node:assert/strict';
import {phoneProfile,pixelRatio,resolutionGovernor,flightView} from '../quality.js';

assert.equal(phoneProfile(true,undefined,8),true);
assert.equal(phoneProfile(false,2,8),true);
assert.equal(phoneProfile(false,undefined,8),false);
for(const [w,h,dpr] of [[740,360,2],[390,844,3],[1440,810,3],[320,640,1]]){
  const r=pixelRatio(w,h,dpr,true,1);
  assert.ok(w*h*r*r<=370001 && r<=dpr);
}
const governor=resolutionGovernor(true);
function feed(n,dt){for(let i=0;i<n;i++)governor.sample(dt)}
feed(25,1/30);feed(1,.22);feed(160,1/30);
assert.equal(governor.scale,1,'ignore isolated pauses');
feed(100,.06);
assert.equal(governor.scale,.65,'bounded floor for sustained slow frames');
feed(150,1/60);
assert.equal(governor.scale,.65,'avoid immediate bounce back');
feed(850,1/60);
assert.equal(governor.scale,1,'gradual recovery under sustained headroom');
let last=flightView(0,0);
for(let i=1;i<=58500;i++){
  const y=i/10,next=flightView(y,y);
  assert.ok(next.fog<=last.fog && next.fog/last.fog>.99);
  assert.ok(next.near>=last.near && next.near-last.near<.00011);
  assert.ok(next.far>=last.far && next.far-last.far<5);
  assert.ok(next.near<Math.max(1,y*.0078)*.22,'jet controls stay in view');
  last=next;
}
console.log('Mobile profile, resolution stability, fog and projection passed');
