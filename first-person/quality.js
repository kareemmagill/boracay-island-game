// Coarse input covers iOS browsers which don't report deviceMemory. Constrain
// fill rate, CPU work and geometry separately, leaving the HUD at CSS resolution.
export function phoneProfile(touch, memory, cores){
  return touch || (memory>0 && memory<=2) || (cores>0 && cores<=2);
}

export function pixelRatio(w,h,dpr,low,scale){
  const cap=low ? Math.min(1.25,Math.sqrt(370000/(w*h))) : Math.min(1.5,1920/Math.max(w,h));
  return Math.min(dpr,cap)*scale;
}

// One dropped frame should never resize the drawing buffer. Use slow recovery
// and a dead band to avoid repeated allocations on borderline devices.
export function resolutionGovernor(low){
  let seconds=0,frames=0,fast=0,step=0;
  const levels=low ? [1,.91,.82,.73,.65] : [1,.9,.81,.73];
  return {
    get scale(){return levels[step]},
    sample(dt){
      if(dt<=0||dt>.4){seconds=frames=fast=0;return false}
      seconds+=Math.min(.1,dt);frames++;
      if(seconds<.9||frames<8)return false;
      const mean=seconds/frames;
      seconds=frames=0;
      const previous=step;
      if(mean>(low ? .038 : .029))step=Math.min(step+1,levels.length-1);
      fast=mean<(low ? .026 : .021) ? fast+1 : 0;
      if(fast>=4){step=Math.max(0,step-1);fast=0}
      return step!==previous;
    }
  };
}

// Smooth changes in visibility and depth-buffer precision. In particular,
// neither the 32 m boundary nor each 200 m climb should jump the near plane.
export function flightView(altitude, y){
  const h=Math.max(0,altitude);
  return {
    fog:.000089+.005911/(1+(h/46)**2.6),
    near:Math.hypot(.042,Math.max(0,y)*.001),
    far:Math.min(15000,3200+h*47)
  };
}
