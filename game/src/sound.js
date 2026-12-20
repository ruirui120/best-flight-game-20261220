// All voices run in one audio graph. The propeller pair beats slightly
// against itself. Turbulence opens a filter on a loop of generated noise.
export class PropAndChimes {
  muted=false;
  start(){
    if(this.ctx){
      if(this.ctx.state==='suspended')this.ctx.resume();
      return;
    }
    const ctx=this.ctx=new AudioContext();
    const gain=(value,out)=>{
      const n=ctx.createGain();n.gain.value=value;n.connect(out);return n;
    };
    this.master=gain(this.muted?0:.45,ctx.destination);
    this.motor=gain(0,this.master);
    this.wind=gain(0,this.master);
    this.voices=['triangle','sine','triangle'].map((type,i)=>{
      const o=ctx.createOscillator();
      o.type=type;o.connect(gain([.66,.44,.24][i],this.motor));o.start();return o;
    });
    const waves=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const data=waves.getChannelData(0);
    let prev=0;
    for(let k=0;k<data.length;k++){
      prev=prev*.86+.14*(Math.random()*2-1);
      data[k]=prev;
    }
    const wind=ctx.createBufferSource();wind.buffer=waves;wind.loop=true;
    this.air=ctx.createBiquadFilter();this.air.type='lowpass';
    wind.connect(this.air).connect(this.wind);wind.start();
    this.alertAt=0;
  }
  toggle(){
    this.start();
    this.muted=!this.muted;
    this.master.gain.setTargetAtTime(this.muted?0:.45,this.ctx.currentTime,.035);
    this.play('select');
  }
  mix(p,active){
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    this.voices.forEach((o,i)=>{
      const speed=24+p.throttle*50+p.speed*.22;
      o.frequency.setTargetAtTime(speed*[1,2.03,4.06][i],t,.11);
    });
    this.motor.gain.setTargetAtTime(active&&p.fuel?.14+p.throttle*.16:0,t,.09);
    this.wind.gain.setTargetAtTime(active?.08+p.speed/110:0,t,.2);
    this.air.frequency.setTargetAtTime(310+p.speed*23+Math.abs(p.roll)*500,t,.1);
    if(active&&p.stalled&&t>this.alertAt){
      this.play('stall');this.alertAt=t+.89;
    }
  }
  play(cue,combo=0){
    if(!this.ctx||this.muted)return;
    const notes={
      select:[740],gate:[523,784,1047],release:[988,659],delivery:[659,880,1175,1568],
      finish:[392,523,659,784,988,1047,1568],miss:[294,196],crash:[98,74,49,36],
      stall:[220,220],start:[392,523,784],
    }[cue];
    const ctx=this.ctx;
    notes.forEach((hz,i)=>{
      const t=ctx.currentTime+i*(cue==='finish'?.145:.093),decay=cue==='stall'?.19:.78;
      const o=ctx.createOscillator(),envelope=ctx.createGain();
      o.type=cue==='crash'?'sawtooth':cue==='stall'?'triangle':'sine';
      o.frequency.value=hz*2**(combo/12);
      envelope.gain.setValueAtTime(0,t);
      envelope.gain.linearRampToValueAtTime(.22,t+.012);
      envelope.gain.exponentialRampToValueAtTime(.0001,t+decay);
      o.connect(envelope).connect(this.master);o.start(t);o.stop(t+decay+.03);
    });
  }
}
