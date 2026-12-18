// Appended by mobile.py to main.js at test time. Both builds run their actual
// render loop and receive the same input poses, independent of host GPU speed.
{
  const snap=document.createElement('canvas');
  snap.width=480;snap.height=234;
  const ctx=snap.getContext('2d',{willReadFrequently:true});
  const gl=renderer.software?null:renderer.getContext();
  const start=geo.strip(1090,10.54),end=geo.strip(600,9);
  let last=null;
  const round=n=>Math.round(n*100)/100;
  window.replay={
    profile:{renderer:gl?'webgl':'software',touch,cores:navigator.hardwareConcurrency,
      memory:navigator.deviceMemory,dpr:devicePixelRatio,screen:[innerWidth,innerHeight],
      buffer:[canvas.width,canvas.height],low:typeof lowResource==='boolean'&&lowResource},
    async step(stage,alt){
      await new Promise(requestAnimationFrame);
      const pos=stage==='up'?start:end;
      Object.assign(p,pos,{jet:true,land:false,auto:0,alt,y:geo.ground(pos.x,pos.z)+alt,
        h:pos.h+.26,pitch:-.82,vy:0,vx:0,vz:0});
      const before=performance.now();
      frame(previous+1000/30);
      const submitted=performance.now();
      if(gl?.isContextLost())throw Error('Lost WebGL context');
      // Read pixels in the same JS turn, before the drawing buffer is cleared.
      // The synchronization time includes this readback and is not a phone FPS.
      ctx.drawImage(canvas,0,0,snap.width,snap.height);
      const pixels=ctx.getImageData(40,20,400,150).data;
      const synced=performance.now();
      let change=null;
      if(stage==='down'){
        if(last){
          let total=0;
          for(let i=0;i<pixels.length;i+=4){
            for(let c=i;c<i+3;c++)total+=Math.abs(pixels[c]-last[c]);
          }
          change=round(total/(400*150*3*255)*100);
        }
        last=pixels;
      }
      const info=renderer.info?.render;
      return {stage,alt,update:round(window.renderStart-before),submit:round(submitted-before),
        synchronized:round(synced-before),triangles:info?.triangles??null,calls:info?.calls??null,
        heapMiB:Math.round(performance.memory.usedJSHeapSize/1048576),change,
        shot:stage==='down'||stage==='low'?snap.toDataURL('image/jpeg',.90):null};
    }
  };
}
