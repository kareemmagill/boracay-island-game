// Synthesized engine, surf and jet. No sound files or network requests.
export function audio(){
  let a,master,motor,motorGain,wind,filter;
  function start(){
    if(a){if(a.state==='suspended')a.resume();return}
    if(!window.AudioContext)return;
    a=new AudioContext();master=a.createGain();master.gain.value=.28;master.connect(a.destination);
    motor=a.createOscillator();motor.type='triangle';motorGain=a.createGain();motorGain.gain.value=0;
    motor.connect(motorGain).connect(master);motor.start();
    const noise=a.createBuffer(1,a.sampleRate*4,a.sampleRate),samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    const src=a.createBufferSource();src.buffer=noise;src.loop=true;
    wind=a.createGain();wind.gain.value=.09;filter=a.createBiquadFilter();filter.type='lowpass';filter.frequency.value=640;
    src.connect(filter).connect(wind).connect(master);src.start();
  }
  function beep(freq=600,length=.17){
    if(!a)return;
    const s=a.createOscillator(),g=a.createGain();s.frequency.value=freq;g.gain.value=.31;
    g.gain.exponentialRampToValueAtTime(.001,a.currentTime+length);s.connect(g).connect(master);s.start();s.stop(a.currentTime+length);
  }
  function update({p,muted,panel,t,car}){
    if(!a)return;
    const r=a.currentTime;
    master.gain.setTargetAtTime(muted||panel?0:.29,r,.07);
    motorGain.gain.setTargetAtTime(car?.32:p.jet?.07:0,r,.08);
    motor.frequency.setTargetAtTime(car?49+Math.abs(car.v)*3.8+Math.sin(t*12)*2:110+Math.abs(p.vy)*2,r,.05);
    filter.frequency.setTargetAtTime(p.jet?1350+Math.abs(p.vy)*17:618+149*Math.sin(t*1.6),r,.2);
    wind.gain.setTargetAtTime(p.jet?.36:.093+.042*Math.sin(t*1.6),r,.12);
  }
  return {start,beep,update};
}
