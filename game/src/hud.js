import {c,sin,cos,clamp,abs,atan2,angle,hypot,max,min,round,floor,TAU,RAD,pad,dot,oval,arc,line,path,paint,label,spark,box,sprite,rect,vertical,gradient,glow} from './brush.js';
import {instrumentPanel,routeScope,throttleQuadrant} from './instruments.js';
import {bearing} from './flight-model.js';

export const paper='#fff6dc',amber='#ffd077',jade='#7af6de',dark='#101b2c';
const font='Arial, sans-serif';
export const scoreText=n=>n.toLocaleString('en-US');
export const timer=t=>pad(floor(t/60))+':'+pad(floor(t%60))+'.'+floor(t*10)%10;

let glass;
function shadeEdges(){
  const g=c.createRadialGradient(640,334,247,640,334,798);
  g.addColorStop(0,'#23122c00');g.addColorStop(.62,'#160d2b1c');g.addColorStop(1,'#050b21ac');
  rect(0,0,1280,720,g);
  rect(0,0,1280,140,vertical(0,140,'#0a132e86','#0a113000'));
  rect(0,546,1280,174,vertical(546,720,'#130c2200','#0a0f25a6'));
}
export function vignette(flight){
  glass??=sprite(1280,720,shadeEdges);
  c.drawImage(glass,0,0);
  if(flight.plane.stalled)rect(0,0,1280,80,vertical(0,80,'#ff372764','#ff380000'));
}

export function crest(x,y,r){
  c.save();c.translate(x,y);c.scale(r/30,r/30);
  for(let sign of [-1,1]){
    c.save();c.scale(sign,1);
    for(let j=0;j<3;j++){
      const yy=j*7;
      path([12,yy-9,36-4*j,yy-18+j*2,30-j*4,yy-9+j*2,13,yy-4],gradient(12,0,34,0,'#ffa338','#ffe4a0'));
    }
    c.restore();
  }
  path([0,-25,13,-12,13,8,0,22,-13,8,-13,-12],dark,'#ffc868',1.5);
  box(-10,-14,20,27,8,vertical(-14,14,'#d62326','#ff7727','#ffe068'),amber,1.1);
  line([-6,-17,6,-17],amber,3);line([-6,16,6,16],amber,2);
  line([0,17,0,24],amber,2);dot(0,25,2,amber);
  spark(0,0,8);c.restore();
}

function headingRibbon(p,objective){
  const hdg=bearing(p);
  const fade=gradient(421,0,859,0,'#0b192600','#0c1729b3','#0c1729b3','#0b192600');
  rect(421,0,438,49,fade);
  rect(421,48,438,1,gradient(421,0,859,0,'#ffdda200',amber,'#ffdda200'));
  for(let j=-46;j<=46;j++){
    const at=round(hdg)+j;
    if(at%5)continue;
    const x=640+(at-hdg)*4.6;
    const deg=(at+360)%360;
    c.globalAlpha=clamp((216-abs(640-x))/46);
    if(at%15===0)label(deg%45===0?['N','NE','E','SE','S','SW','W','NW'][deg/45]:pad(deg,3),x,19,14,deg%45?paper:amber);
    line([x,at%15===0?31:38,x,45],paper,1.6);
  }
  c.globalAlpha=1;
  const delta=angle(atan2(objective.x-p.x,objective.z-p.z)-p.yaw);
  const x=640+clamp(delta/RAD*4.6,-209,209);
  path([x-6,31,x,24,x+6,31,x,38],amber,'#733818',1.5);
  path([582,43,628,43,640,34,652,43,698,43,692,76,588,76],dark,'#ffda85',1.5);
  label('HDG',607,60,12,amber);
  label(pad(round(hdg)%360,3)+'°',657,60,26,paper);
}
function scoreHeader(flight){
  const {v}=flight;
  c.save();c.lineJoin='round';
  path([23,20,331,20,345,34,345,80,331,94,23,94,15,86,15,28],
    vertical(21,96,'#0f1c33f2','#101a2edb'),'#e4bc77',1.35);
  crest(57,58,27);
  line([99,33,99,81],'#e8ba6f88',1);
  label(v.name,114,43,23,paper,'left',800);
  dot(122,74,7,null,amber,2.5);spark(128,68,4);
  label('RINGS',137,74,12,amber,'left',800,font,.6);
  label(flight.hits+'/'+v.gates.length,188,74,17,paper,'left');
  line([227,66,227,82],'#e8ba6f77',1);
  path([240,74,248,66,256,74,248,82],null,jade,2);
  label('DROPS',263,74,11,jade,'left',800,font,.5);
  label(flight.deliveries+'/'+v.pads.length,322,74,16,paper);
  path([955,20,1256,20,1265,29,1265,86,1256,94,955,94,941,80,941,34],
    vertical(21,96,'#0f1c33f2','#101a2edb'),'#e4bc77',1.35);
  label('SCORE',1023,39,13,amber,'center',800,font,2.6);
  label(scoreText(flight.score),1023,69,28,paper,'center',800);
  line([1091,33,1091,81],'#e8ba6f88',1);
  label('TIME',1155,39,13,amber,'center',800,font,2.6);
  label(timer(flight.time),1154,69,24,paper);
  line([1218,33,1218,81],'#e8ba6f88',1);
  for(let x of [1234,1244])box(x,47,5,20,1.5,amber);
  c.restore();
}
function chip(x,y,text,col=amber,size=16){
  c.font='700 '+size+'px Arial';
  const w=round(c.measureText(text).width)+32;
  x=clamp(x,w/2+9,1271-w/2);
  box(x-w/2,y-16,w,32,9,'#0a172bed',col,1.25);
  label(text,x,y+.8,size,col);
}
function velocityMarker(p,cam,distance){
  const speed=p.speed*cos(p.pitch);
  const lead=clamp(distance/max(1,speed),.3,5.5);
  const tail=cam.project(p.x+(speed*sin(p.yaw)+p.wind.east)*lead,
    p.y+p.climb*lead,p.z+speed*cos(p.yaw)*lead);
  const q=cam.screen(tail);
  if(!q||q.y>540||q.y<101)return;
  c.save();c.translate(q.x,q.y);c.rotate(p.roll+cam.bank);
  for(let [color,w] of [['#192135ac',4.5],['#fffbe1',2]]){
    dot(0,0,6,null,color,w);
    line([-19,0,-6,0],color,w);line([6,0,19,0],color,w);
    line([0,-6,0,-14],color,w);
  }
  c.restore();
}
function targetMarker(flight,cam,t){
  const p=flight.plane,g=flight.target;
  if(!g)return;
  const distance=hypot(g.x-p.x,g.z-p.z);
  velocityMarker(p,cam,distance);
  const v=cam.project(g.x,g.y,g.z);
  const top=cam.screen(cam.project(g.x,g.y+g.r,g.z));
  const center=cam.screen(v);
  const dx=g.x-p.x,dz=g.z-p.z;
  const turn=angle(atan2(dx,dz)-p.yaw);
  if(center&&top&&center.x>58&&center.x<1222&&center.y<570&&center.y>73){
    const x=clamp(top.x,80,1200),y=clamp(top.y-44,112,536);
    if(distance>46&&!(flight.drop&&abs(x-640)<210&&y<184)){
      chip(x,y,round(distance)+' m',paper);
      const a=y+22+sin(t*4)*2;
      path([x-11,a-1,x,a+3,x+11,a-1,x,a+11],amber,'#6d371d',1.5);
    }
    const r=v.scale*g.r;
    if(r<70){
      const size=clamp(29-r*.17,13,29);
      for(let side of [-1,1]){
        const x=center.x+side*(r+19);
        path([x,center.y,x+side*size*.55,center.y-size*.52,x+side*size*.55,center.y+size*.52],
          amber,'#62342c',1.4);
      }
    }
  }else{
    if(center&&abs(turn)<.56){
      const above=center.y<73;
      chip(640,above?169:518,(above?'CLIMB':'DESCEND')+'   '+round(abs(g.y-p.y))+' m');
      return;
    }
    const side=turn>0?1:-1;
    const x=640+side*527;
    chip(x,308,round(distance)+' m');
    path([x+side*47,293,x+side*69,308,x+side*47,323],amber,dark,2);
  }
}
// Plan view of the landing zone, with the same east and downstream axes
// used by the release predictor. Keep tracking the parcel under the plane.
function dropScope(flight){
  const flying=flight.pads.find(a=>a.state==='falling');
  const a=flying||flight.drop;
  if(!a)return;
  const sight=flying?a.parcel:flight.forecast(a);
  c.save();c.translate(107,430);
  box(-81,-100,162,196,16,'#0c1b2bed','#d0aa68',1.4);
  label(flying?'LIGHT AWAY':'DROP SIGHT',0,-78,12,jade,'center',800,font,1.4);
  dot(0,0,62,'#081728','#537778',1.5);
  for(let r of [18,38,53])dot(0,0,r,r===38?'#42ffcf28':null,r===38?jade:'#346066',1.5);
  for(let j=0;j<4;j++){
    line([0,9,0,58],'#b2fbe35c',1);
    c.rotate(TAU/4);
  }
  const scale=38/a.r,dx=sight.x-a.x,dz=a.z-sight.z;
  const k=min(scale,55/max(1,hypot(dx,dz)));
  const X=k*dx,Y=k*dz;
  if(flying){
    const ex=dx+sight.vx*sight.remaining,ez=dz-sight.vz*sight.remaining;
    const end=min(scale,55/max(1,hypot(ex,ez)));
    line([X,Y,ex*end,ez*end],paper,1);
    spark(ex*end,ez*end,7,jade);
    glow(X,Y,19,'#ff7f26bd');
    box(X-5,Y-8,10,15,3,amber,paper,1);
    line([X-4,Y-11,X+4,Y-11],amber,1.5);
  }else{
    path([X,Y-7,X+7,Y,X,Y+7,X-7,Y],sight.ready?jade:amber,dark,1.2);
  }
  const readout=flying?sight.remaining.toFixed(1)+' s to impact':round(sight.miss)+' m off centre';
  label(readout,0,78,13,paper);
  c.restore();
}
function dropDisplay(flight,cam){
  const a=flight.drop,f=flight.forecast(a);
  if(!a)return;
  const p=cam.screen(cam.project(a.x,a.y,a.z));
  if(p&&p.y<595){
    const y=min(p.y,550);
    path([p.x,y-45,p.x+11,y-34,p.x,y-23,p.x-11,y-34],jade,dark,2);
  }
  const dx=a.x-f.x;
  const prompt=f.ready?'DROP NOW    ·    SPACE':abs(dx)>a.r*.7?
    'Aim '+round(abs(dx))+' m '+(dx>0?'right':'left'):'Drop in '+max(0,round(f.lead))+' m';
  chip(640,125,prompt,jade,17);
  const x=640+clamp(-dx*1.4,-100,100);
  box(542,145,196,6,2,'#112131d9');
  box(640-a.r*1.4,145,a.r*2.8,6,2,jade);
  path([x-6,156,x,147,x+6,156],paper,dark,1);
}
function landingDisplay(flight){
  const {plane:p,v}=flight,s=v.strip;
  const delta=s.x-p.x,distance=s.z-p.z;
  const guide=abs(delta)>24?round(abs(delta))+' m '+(delta>0?'RIGHT':'LEFT'):
    p.throttle>.47||p.throttle<.14?'SET 30% THROTTLE':p.gliding?'GLIDE ASSIST':'ALIGN 040°';
  chip(640,121,'RWY 04    /    '+(distance>0?round(distance)+' m    ·    ':'')+guide,p.gliding?jade:amber,16);
  const y=152;
  line([536,y,744,y],dark,4);
  for(let i=-5;i<=5;i++)line([640+i*20,y-3,640+i*20,y+3],paper,1.4);
  const x=640+clamp(delta*1.87,-102,102);
  path([x-7,y,x,y-7,x+7,y,x,y+7],jade,dark,1);
  chip(166,137,'SINK   '+max(0,-p.climb).toFixed(1)+' m/s',p.climb< -5.7?'#ff7957':paper,15);
  chip(1116,137,'FIELD   +'+round(p.y-s.y)+' m',paper,15);
}
export function flightDeck(flight,cam,t){
  const p=flight.plane;
  scoreHeader(flight);headingRibbon(p,flight.target||flight.v.strip);
  if(flight.target)targetMarker(flight,cam,t);
  else landingDisplay(flight);
  dropScope(flight);dropDisplay(flight,cam);
  if(flight.combo>=2&&flight.target){
    const chain='×'+flight.combo+'  CHAIN';
    chip(1023,118,chain,amber,13);
  }
  let warning='';
  if(p.stalled)warning='STALL   ·   POWER UP';
  else if(p.clearance<19&&flight.target)warning='PULL UP';
  else if(abs(p.x)>430||p.z< -75)warning='TURN BACK';
  else if(!p.fuel)warning='EMPTY   ·   GLIDING';
  else if(!flight.target&&p.speed*3.6>118&&p.z>flight.v.strip.z-130)warning='TOO FAST';
  if(warning)chip(640,535,warning,'#ff9367',18);
  else if(flight.message)chip(640,553,flight.message.text,flight.message.positive?jade:'#ff9265',16);
  routeScope(flight);instrumentPanel(flight);throttleQuadrant(flight);
}
