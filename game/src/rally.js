import {clamp,abs,sin,cos,sqrt,max,min,hypot,round,randomStream,TAU} from './brush.js';
import {launch,fly,touchdown} from './flight-model.js';

const gear=1.35;
function ringDistance(p,g){
  return (p.x-g.x)*sin(g.yaw)+(p.z-g.z)*cos(g.yaw);
}

export class FestivalRally{
  constructor(valley,sound){
    this.v=valley;
    this.sound=sound;
    this.rand=randomStream(valley.seed*23);
    this.plane=launch(valley);
    this.time=0;this.index=0;this.score=0;this.combo=0;
    this.rings=[];this.pads=valley.pads.map(p=>({...p,state:'open'}));
    this.sparks=[];this.message=null;this.landing=null;this.finished=false;
    this.cause='';this.record=false;this.grade='';
  }
  get target(){return this.v.gates[this.index]}
  get drop(){return this.pads.find(p=>p.state==='open'&&p.after<this.index)}
  get hits(){return this.rings.filter(x=>x>0).length}
  get deliveries(){return this.pads.filter(x=>x.state==='hit').length}
  report(text,positive=true,duration=1.55){
    this.message={text,positive,duration};
  }
  burst(x,y,z,color,count=50){
    for(let i=0;i<count;i++){
      const a=this.rand()*TAU,velocity=this.rand()*18+5;
      this.sparks.push({x,y,z,vx:cos(a)*velocity,vy:sin(a)*velocity,vz:this.rand()*41,
        size:this.rand()*6+1,life:.75+this.rand()*.8,color:i%3?color:'#fff0ad'});
    }
  }
  crossGate(g){
    const p=this.plane;
    const off=hypot((p.x-g.x)*cos(g.yaw)-(p.z-g.z)*sin(g.yaw),p.y-g.y);
    this.index++;
    if(off>g.r){
      this.combo=0;this.rings.push(0);this.sound.play('miss');
      this.report('Missed ring  ·  Chain reset',false);return;
    }
    const accuracy=1-off/g.r;
    this.rings.push(accuracy+.001);
    this.combo++;
    const points=round((250+accuracy*430+clamp((p.speed-25)/27)*220+min(this.combo-1,5)*55)/10)*10;
    this.score+=points;
    const perfect=accuracy>=.79;
    if(perfect)p.fuel=min(this.v.fuel,p.fuel+2);
    this.report((perfect?'Bullseye':accuracy>.48?'Great line':'Ring clear')+'   +'+points+(perfect?'   ·   +2 fuel':''));
    this.burst(p.x,p.y,p.z,'#ffc93e',74);
    this.sound.play('gate',min(this.combo,6));
  }
  // A silk parachute removes part of the horizontal airspeed on release.
  // Prediction and flight use the same acceleration and initial velocity.
  forecast(pad=this.drop){
    if(!pad)return null;
    const p=this.plane;
    const vx=p.speed*sin(p.yaw)*.59+p.wind.east,vz=p.speed*cos(p.yaw)*.59;
    const vy=p.climb*.42,fall=(vy+sqrt(vy*vy+19.62*max(p.y-pad.y,0)))/9.81;
    const x=p.x+vx*fall,z=p.z+vz*fall, miss=hypot(x-pad.x,z-pad.z);
    return {x,z,vx,vy,vz,fall,miss,lead:pad.z-z,ready:miss<pad.r};
  }
  release(){
    const pad=this.drop,f=this.forecast(pad),p=this.plane;
    if(!pad||f.lead>140){
      this.report('Wait for a jade drop zone',false,1.25);return;
    }
    pad.state='falling';
    pad.parcel={x:p.x,y:p.y,z:p.z,vx:f.vx,vy:f.vy,vz:f.vz,remaining:f.fall};
    this.sound.play('release');
    this.report('Light away',true,.8);
  }
  descendParcels(dt){
    for(const pad of this.pads){
      if(pad.state==='open'&&pad.after<this.index&&this.forecast(pad).lead< -pad.r){
        pad.state='miss';this.report('Drop zone passed',false,1.1);
      }
      if(pad.state!=='falling')continue;
      const a=pad.parcel,step=min(dt,a.remaining);
      a.x+=a.vx*step;a.z+=a.vz*step;a.y+=a.vy*step-4.905*step*step;
      a.vy-=9.81*step;a.remaining-=step;
      if(a.remaining>0)continue;
      const error=hypot(a.x-pad.x,a.z-pad.z);
      if(error>pad.r){
        pad.state='miss';this.report('Parcel wide by '+round(error-pad.r)+' m',false);this.sound.play('miss');
      }else{
        pad.state='hit';
        const points=round(80+70*(1-error/pad.r))*10;
        this.score+=points;this.report('Festival lit   +'+points);
        this.burst(pad.x,pad.y,pad.z,'#72ffe1');
        this.sound.play('delivery');
      }
    }
  }
  checkGround(){
    const p=this.plane,s=this.v.strip;
    if(p.clearance<=gear){
      if(this.v.isAirfield(p.x,p.z)&&!this.target){
        this.landing=touchdown(p,s);
        if(this.landing.fault)this.crash(this.landing.fault);
        else this.complete();
      }else if(this.v.height(p.x,p.z)===0)this.crash('River splashdown');
      else if(!this.target&&p.z<s.z&&abs(p.x-s.x)<60)this.crash('Short of the threshold');
      else this.crash('Terrace impact');
    }else if(p.z>s.z+s.length+40)this.crash('Runway overshoot');
    else if(abs(p.x)>537||p.z< -180)this.crash('Outside the valley');
  }
  complete(){
    this.finished=true;
    this.landingPoints=round(500+this.landing.quality*2000);
    this.timePoints=round(clamp((this.v.par+12-this.time)/28)*1200);
    this.reservePoints=round(this.plane.fuel*12);
    this.score+=this.landingPoints+this.timePoints+this.reservePoints;
    const merit=.46*this.hits/this.v.gates.length+.21*this.deliveries/this.pads.length+
      .22*this.landing.quality+.11*clamp(this.v.par/this.time);
    this.grade=merit>.93?'S':merit>.80?'A':merit>.64?'B':merit>.44?'C':'D';
    this.sound.play('finish');
  }
  crash(reason){
    this.cause=reason;this.finished=true;
    const p=this.plane;
    this.burst(p.x,p.y,p.z,p.clearance<2?'#ffa531':'#bbebfc',110);
    this.sound.play('crash');
  }
  updateSparks(dt){
    for(const a of this.sparks){
      a.life-=dt;a.x+=dt*a.vx;a.y+=dt*a.vy;a.z+=dt*a.vz;a.vy-=dt*6;
    }
    this.sparks=this.sparks.filter(a=>a.life>0);
  }
  tick(dt,input){
    this.updateSparks(dt);
    if(this.finished)return;
    this.time+=dt;
    if(this.message&&(this.message.duration-=dt)<=0)this.message=null;
    const p=this.plane,g=this.target;
    fly(p,input,this.v,this.time,dt,g);
    if(g&&(ringDistance(p,g)>=0||p.z>g.z+g.r))this.crossGate(g);
    this.descendParcels(dt);
    this.checkGround();
  }
}
