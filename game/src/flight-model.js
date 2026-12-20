import {clamp,mix,angle,abs,atan2,sin,cos,max,min,RAD} from './brush.js';

const ease=(current,target,rate,dt)=>mix(current,target,1-Math.exp(-rate*dt));
export const neutral={roll:0,pitch:0,rudder:0,power:0};
export const bearing=p=>(p.yaw/RAD+400)%360;

export function launch(valley){
  return {x:0,y:valley.gates[0].y,z:0,speed:37,throttle:.63,
    pitch:0,roll:0,yaw:0,climb:0,fuel:valley.fuel,clearance:100,
    stalled:false,wind:{east:0,lift:0},gliding:false,prop:0};
}

// Positive pitch climbs. Coordinated turns couple bank to yaw, while the
// pedals can trim the nose without swinging the whole wing through a turn.
export function fly(p,controls,valley,t,dt,target){
  const s=valley.strip, agl=p.y-valley.height(p.x,p.z);
  p.wind=valley.thermal(p.x,p.z,t);
  p.throttle=p.fuel>0?clamp(p.throttle+controls.power*dt*.44):0;
  p.fuel=max(0,p.fuel-dt*(.105+1.02*p.throttle*p.throttle));
  const power=p.fuel?p.throttle:0;
  const handling=clamp(p.speed/26,.45,1);
  const turn=controls.roll,stick=controls.pitch;
  const near=!target&&p.z>s.z-480&&p.z<s.z+s.length;
  const linedUp=near&&abs(p.x-s.x)<78&&abs(angle(p.yaw))<.48;
  p.gliding=linedUp&&power<=.47&&power>=.14;
  const flutter=clamp(agl/33)*p.wind.lift*.008;
  p.roll=ease(p.roll,turn*.98+flutter,turn?3.65:5.65,dt);
  let yawRate=(.60*p.roll+controls.rudder*.36)*handling;
  let aim=stick*(stick>0?.42:.48);
  if(!turn&&!controls.rudder){
    // A light centring force in the last few degrees makes a tap useful.
    if(target){
      const offset=angle(atan2(target.x-p.x,target.z-p.z)-p.yaw);
      if(abs(offset)<.145)yawRate+=offset*(.71-valley.id*.12);
    }else if(linedUp){
      const intercept=clamp((s.x-p.x)/110,-.30,.30);
      yawRate+=clamp((intercept-p.yaw)*.99,-.2,.2);
    }
  }
  p.yaw=angle(p.yaw+yawRate*dt);
  // On short final, trimmed power and a neutral stick capture a shallow
  // descent path. The pilot retains the elevator and throttle throughout.
  if(p.gliding&&!stick){
    const pathHeight=s.y+1.20+max(0,s.z+82-p.z)*.085;
    const descent=clamp((pathHeight-p.y)*.56-p.speed*.077,-4.6,1.5);
    aim=clamp(descent/max(15,p.speed),-.24,.13);
  }
  p.stalled=p.speed<17.5;
  if(p.stalled)aim=min(aim,-.13-(17.5-p.speed)*.024);
  p.pitch=ease(p.pitch,aim+flutter*.35,4.1,dt);
  const drag=abs(p.roll)*2.7;
  const cruise=11.7+power*41-drag;
  p.speed=clamp(p.speed+((cruise-p.speed)*.54-8.7*sin(p.pitch))*dt,10,64);
  const liftLoss=clamp((22-p.speed)/6)*2.4+abs(p.roll)*.93;
  const cushion=p.gliding?.12:clamp(agl/26);
  p.climb=p.speed*sin(p.pitch)-liftLoss+p.wind.lift*cushion;
  const speed=p.speed*cos(p.pitch);
  p.x+=(speed*sin(p.yaw)+p.wind.east*cushion)*dt;
  p.z+=speed*cos(p.yaw)*dt;
  p.y=min(354,p.y+p.climb*dt);
  p.clearance=p.y-valley.height(p.x,p.z);
  p.prop+=dt*(4+power*31+p.speed*.31);
}

export function touchdown(p,strip){
  const offset=abs(p.x-strip.x),align=abs(angle(p.yaw))/RAD;
  const speed=p.speed*3.6, sink=max(0,-p.climb);
  let fault='';
  if(sink>5.7)fault='Hard touchdown';
  else if(speed>118)fault='Too fast on touchdown';
  else if(speed<59)fault='Stalled on approach';
  else if(align>20)fault='Crossed the centreline sideways';
  else if(abs(p.roll)>.36)fault='Wingtip strike';
  else if(offset>24)fault='Wheels outside the lights';
  const quality=clamp(1-sink*.052-offset*.011-align*.011-abs(speed-86)*.004-abs(p.roll)*.3);
  return {offset,align,speed,sink,quality,fault};
}
