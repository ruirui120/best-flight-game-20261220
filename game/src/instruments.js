import {c,TAU,cos,sin,clamp,round,floor,abs,dot,line,rect,arc,oval,path,paint,gradient,vertical,glow,box,label,spark,pad} from './brush.js';
import {bearing} from './flight-model.js';

const cream='#fff5cc',gold='#ffcb69',jade='#75f5d7',ink='#0c1928';
const bold='Arial, sans-serif';
function bezel(x,y,r){
  dot(x+2,y+3,r+3,'#050a10','#070e18',3);
  dot(x,y,r,vertical(y-r,y+r,'#fff4ad','#a97736','#674024','#db9a50','#f9d894'),'#352027',1.5);
  dot(x,y,r-4,'#392c28','#ffe299',.9);
  dot(x,y,r-7,vertical(y-r,y+r,'#081325','#203640','#0a151e'),'#0c1019',2);
  dot(x,y,r-9,null,'#d89e53',.9);
}
function screw(x,y){
  dot(x,y,3.8,'#221722','#b39466',1);
  dot(x-.3,y-.8,2.6,'#97785b');
  line([x-1.6,y+1,x+1.6,y-2],'#37272b',1.5);
}
function gauge(x,y,value,limit,isAlt){
  const r=55;
  bezel(x,y,r);
  c.save();c.translate(x,y);
  const start=TAU*.374,sweep=TAU*.752;
  const a=u=>start+u*sweep;
  const unit=(r,a)=>[r*cos(a),r*sin(a)];
  arc(0,0,42,start,a(1),'#556164',2);
  arc(0,0,42,start,a(isAlt?.06:.28),'#f55939',3);
  arc(0,0,42,a(isAlt?.06:.28),a(isAlt?.86:.66),jade,3);
  arc(0,0,42,a(.86),a(1),gold,3);
  for(let i=0;i<=40;i++){
    const ang=a(i/40),big=i%5===0;
    line([...unit(big?33:37,ang),...unit(43,ang)],cream,big?1.9:.85);
    if(big)label(round(limit*i/40),...unit(25.6,ang),9,cream);
  }
  const needle=a(clamp(value/limit));
  c.save();c.rotate(needle);
  path([-9,-3,40,0,-9,3],'#ff6b35','#ffc36a',1);
  c.restore();
  dot(0,0,6,'#7e401f','#ffda70',1.5);dot(0,0,2.3,cream);
  label(isAlt?'METRES':'KM/H',0,30,8,gold,'center',800,bold,1);
  c.restore();
}
function horizon(x,y,p){
  bezel(x,y,68);
  c.save();c.translate(x,y);
  const heading=bearing(p);
  c.save();
  dot(0,0,42,ink);c.clip();
  c.rotate(-p.roll);
  c.translate(0,p.pitch*72);
  rect(-90,-90,180,90,vertical(-50,0,'#23628b','#6de1e2'));
  rect(-90,0,180,90,vertical(0,52,'#d98040','#7b361e'));
  line([-95,0,95,0],cream,2.5);
  for(let k=-3;k<=3;k++){
    if(!k)continue;
    const span=k%2?10:18;
    line([-span,k*9,span,k*9],'#fffcedcc',1.3);
  }
  c.restore();
  dot(0,0,42,null,'#ffc87f',1);
  for(let i=0;i<72;i++){
    const a=(i*5-heading)*TAU/360-TAU/4;
    if(i%9===0){
      label(['N','NE','E','SE','S','SW','W','NW'][i/9],cos(a)*51,sin(a)*51,10,i===0?'#ff8f54':cream);
    }else line([cos(a)*(i%3?54:51),sin(a)*(i%3?54:51),cos(a)*57,sin(a)*57],cream,i%3?1:1.9);
  }
  path([-6,-59,0,-49,6,-59],'#ff7932');
  const bug=[-34,0,-13,0,-8,5,0,-2,8,5,13,0,34,0];
  line(bug,'#481e18',5);line(bug,'#ffde60',3);
  dot(0,0,2,cream);
  c.restore();
}
function readout(x,k,v,unit,warning){
  box(x-70,623,140,74,9,'#071826','#645440',1.5);
  box(x-67,626,134,68,7,vertical(626,694,'#24333b','#0e202b','#0e1820'));
  label(k,x,640,14,'#ffc969','center',800,bold,2.4);
  c.save();
  c.shadowBlur=8;c.shadowColor=warning?'#ff4a33aa':'#ffbf444c';
  label(v,x+32,672,37,warning?'#ff7254':cream,'right',800);
  c.restore();
  label(unit,x+38,678,12,'#ffda87','left');
}
export function instrumentPanel(flight){
  const p=flight.plane;
  c.save();c.lineJoin='round';
  // A walnut dashboard with a brushed brass lip and recessed glass.
  const shape=[220,738,250,662,273,627,305,610,520,610,559,602,591,587,615,577,
    666,577,691,587,721,602,760,610,975,610,1007,627,1030,662,1060,738];
  path(shape,vertical(583,715,'#563833','#412933','#221c28'),'#100e1b',7);
  path(shape,null,vertical(594,720,'#ffe39a','#ab6438','#cf8a4d'),2.6);
  c.translate(0,6);
  path(shape,vertical(600,729,'#35404a','#162535','#101a28','#152637'),'#110e18',3);
  c.translate(0,-6);
  for(let s of [-1,1]){
    for(let i=0;i<4;i++){
      let x=640+s*(95-i*4);
      line([x,639+i*6,x+s*(18+i*4),639+i*6],'#07131d',3);
      line([x,641+i*6,x+s*(18+i*4),641+i*6],'#667073',1);
    }
    for(let [x,y] of [[110,622],[115,695],[241,623],[363,687]])screw(640+s*x,y);
  }
  gauge(338,661,p.speed*3.6,200,false);
  readout(471,'SPEED',round(p.speed*3.6),'km/h',p.stalled);
  gauge(942,661,p.y,320,true);
  readout(809,'ALTITUDE',round(p.y),'m',p.clearance<18&&flight.target);
  horizon(640,651,p);
  c.restore();
}

export function throttleQuadrant(flight){
  const p=flight.plane;
  c.save();c.translate(1081,599);
  box(-3,-3,179,106,16,'#101829d9','#d6ae69',1.4);
  box(1,1,171,98,13,null,'#fff5d42f',1);
  for(let j=0;j<2;j++){
    const n=j?p.fuel/flight.v.fuel:p.throttle,y=17+j*43;
    const col=j?(n>.18?jade:'#ff5e37'):gold;
    label(j?'FUEL':'THROTTLE',13,y,13,cream,'left',700,bold,1.3);
    label(round(n*100)+'%',157,y,16,col,'right',800);
    box(13,y+12,145,10,2,'#080f19');
    for(let i=0;i<22;i++){
      rect(15+i*6.5,y+13,4.8,8,i/22<n?col:'#2a3e4b');
    }
  }
  c.restore();
}

export function routeScope(flight){
  const {plane:p,v}=flight;
  const x=105,y=623,r=72;
  c.save();c.translate(x,y);
  dot(0,0,r+2,'#0e1a2bef','#191523',4);
  dot(0,0,r,null,'#dcc081',1.6);
  dot(0,0,r-5,null,'#98876d',1);
  c.save();dot(0,0,r-6,'#102938');c.clip();
  const scale=.138;
  c.translate(0,24);c.rotate(-p.yaw);
  const P=a=>[(a.x-p.x)*scale,(p.z-a.z)*scale];
  const shore=[];
  for(let i=-37;i<=37;i++){
    const z=p.z+i*20;
    shore.push(...P({x:v.river(z),z}));
  }
  line(shore,'#3f929c',11);line(shore,'#286775',8);
  for(let j=1;j<=3;j++)dot(0,0,j*29,null,'#94fbf239',1);
  const waypoints=v.gates.concat(v.strip);
  c.setLineDash([4,4]);
  line(waypoints.flatMap(P),'#ffd352bb',1.6);c.setLineDash([]);
  for(let i=0;i<v.gates.length;i++){
    const [X,Y]=P(v.gates[i]);
    dot(X,Y,i===flight.index?5:3,ink,i<flight.index?'#73848d':gold,2);
    if(i===flight.index)glow(X,Y,12,'#ffa73e9a');
  }
  for(let a of flight.pads){
    const [X,Y]=P(a);
    path([X,Y-4,X+4,Y,X,Y+4,X-4,Y],jade,ink,1.2);
  }
  const [run,top]=P(v.strip);
  rect(run-4,top-v.strip.length*scale,8,v.strip.length*scale,cream);
  line([run,top,run,top-v.strip.length*scale],ink,2);
  c.restore();
  const a=-(bearing(p)/360)*TAU;
  label('N',sin(a)*(r-14),-cos(a)*(r-14),12,gold);
  path([0,9,9,34,0,30,-9,34],cream,'#132433',1.5);
  for(let j=0;j<4;j++){
    c.rotate(TAU/4);
    line([0,66,0,73],gold,2);
  }
  c.restore();
}
