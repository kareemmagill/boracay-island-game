// Run with Node 24 from any directory.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {geography} from '../geo.js';
import {dist} from '../geometry.js';

const map = JSON.parse(readFileSync(new URL('../../boracay.json',import.meta.url)));
const g = geography(map);
assert.deepEqual(g.coords({x:0,z:0}),map.meta.origin);
const [lat,lon] = g.coords(g.strip(1090));
assert.ok(Math.abs(lat-11.962695)<.0001 && Math.abs(lon-121.923625)<.0001);
for(const [n,o] of g.destinations){
  assert.ok(g.ground(o.x,o.z)>0,n+' has to be on land');
  assert.ok(!g.solid(o.x,o.z),n+' must be clear');
}
for(let z=-100;z<2350;z+=5){
  const a=g.strip(z),b=g.strip(z+5);
  assert.ok(dist(a,b)<12,'Shore Drive must be continuous at '+z);
  assert.ok(g.ground(a.x,a.z)>.3,'Shore Drive underwater at '+z);
}
// Crossing a 640 m cache boundary must never substitute a distant elevation.
const beforeWrap=g.ground(-527.05,1170.85);
for(const shift of [-1280,-640,640,1280]){
  g.ground(-527.05+shift,1170.85+shift);
  assert.equal(g.ground(-527.05,1170.85),beforeWrap);
}
console.log('Map conversion, fast travel and shoreline checks passed');
