import {sin} from './brush.js';
import {chaseSettings} from './chase-camera.js';

export function titleView(p,t){
  p.x=92;p.z=654;p.y=117;
  p.roll=-.01+.044*sin(t*.42);
  p.yaw=.55;
  return {anchor:385+9*sin(t*.77),center:879,distance:16.65,dip:.06,orbit:-.53,bank:.048};
}

// Frozen flight moments for the gallery. All views share the same camera,
// flight deck, course geometry, weather and aircraft renderer as a live run.
export const gallery={
  cover:{course:0,time:18.7,index:2,score:3120,combo:2,skyTime:7,
    position:{x:123,y:101,z:690,yaw:.236,pitch:0,roll:-.56,speed:41,throttle:.73},
    camera:{orbit:-.258,distance:17.7,anchor:456,dip:.108}},
  title:{course:0,skyTime:4.8},
  ring:{course:2,time:44.3,index:7,score:7530,combo:4,skyTime:12.7,
    position:{x:141,y:150,z:1742,yaw:-.046,pitch:.08,roll:.50,speed:46,throttle:.84},
    camera:{orbit:.18,anchor:456,distance:19.9,dip:.066}},
  landing:{course:1,time:76.8,index:10,score:11620,combo:5,skyTime:8,
    position:{x:146,y:72,z:2848,yaw:.042,pitch:-.1,roll:-.09,speed:24.7,climb:-2.5,throttle:.31,gliding:true},
    camera:{orbit:-.095,dip:.191,anchor:482,distance:22}},
};
export function stillView(flight,data){
  const p=flight.plane;
  Object.assign(p,data.position);
  const {time,index,score,combo}=data;
  p.fuel=flight.v.fuel-time*.54;
  p.clearance=p.y-flight.v.height(p.x,p.z);
  Object.assign(flight,{time,index,score,combo,rings:Array(index).fill(.83)});
  for(let a of flight.pads)if(a.after<index)a.state='hit';
  return {...chaseSettings(p),...data.camera};
}
