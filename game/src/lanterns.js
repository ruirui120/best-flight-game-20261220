import {c,sin,cos,abs,max,min,clamp,hash,randomStream,dot,line,oval,path,glow,rect,spark,TAU} from './brush.js';

function gateCurve(cam,g,ratio,steps=76){
  const pts=[];
  for(let i=0;i<steps;i++){
    const a=TAU*i/steps,dx=ratio*g.r*cos(a);
    const p=cam.project(g.x+dx*cos(g.yaw),g.y+ratio*g.r*sin(a),g.z-dx*sin(g.yaw));
    if(!p)return [];
    pts.push(p.x,p.y);
  }
  return pts;
}

function festivalGate(cam,g,lit,t,art){
  const center=cam.project(g.x,g.y,g.z);
  if(!center || center.depth<5 || center.depth>1340)return;
  const r=center.scale*g.r;
  if(center.x<-r-120 || center.x>1400+r||center.y<-r-110||center.y>830+r)return;
  const pts=gateCurve(cam,g,1);
  if(!pts.length)return;
  c.save();
  c.lineJoin='round';
  if(!lit){
    c.globalAlpha=clamp(1.32-center.depth/700,.15,.78);
    path(pts,null,'#ff7a24',clamp(.1*r,2,9));
    path(pts,null,'#ffe994',clamp(.057*r,1,6));
    c.restore();return;
  }
  const w=clamp(r*.052,2.5,22);
  path(pts,'#ffe6550d','#d13e09',w*1.67);
  for(let [scale,col] of [[7,'#ff831220'],[4,'#ff991c55'],[2.5,'#ff8d1be3'],[1.46,'#ffdf40'],[.69,'#ffffd0']]){
    path(pts,null,col,w*scale);
  }
  c.setLineDash([r*.59,r*.044]);
  for(let k of [.921,1.079]){
    c.lineDashOffset=t*18*(k>1?1:-1);
    path(gateCurve(cam,g,k),null,'#ffeb70',max(1,w*.18));
  }
  c.setLineDash([]);
  c.globalCompositeOperation='lighter';
  for(let i=0;i<14;i++){
    const k=2*Math.floor(i/14*76);
    glow(pts[k],pts[k+1],w*(5+sin(t*5+i)),'#ff842451');
  }
  c.globalCompositeOperation='source-over';
  // Four brass lozenges and their paired silk streamers identify the live hoop.
  for(let i=0;i<8;i++){
    const a=i*TAU/8;
    const p=cam.project(g.x+g.r*cos(a)*cos(g.yaw),g.y+g.r*sin(a),g.z-g.r*cos(a)*sin(g.yaw));
    const s=clamp(w*(i%2?.84:1.64),3.5,20),x=p.x,y=p.y;
    c.save();c.translate(x,y);c.rotate(-a);
    path([-s,0,0,-s*1.35,s,0,0,s*1.35],'#b83b13','#fff082',max(1,w*.26));
    path([-s*.6,0,0,-s*.82,s*.6,0,0,s*.82],'#ffcb35');
    spark(0,0,s*.46);c.restore();
    if(i===0||i===4){
      art.lantern(x,y+s*2.7,s*1.94,0);
      const flick=sin(t*3+i)*s*.64;
      for(const j of [-1,1]){
        const u=x+j*s*.39;
        path([u-s*.25,y+s*3.4,u+s*.2,y+s*3.4,u+flick+s*.24,y+s*6.8,
          u+flick,y+6.3*s,u+flick-s*.23,y+7.4*s],j===1?'#d42714':'#ff9a13');
      }
    }
  }
  for(let i=0;i<82;i++){
    const a=hash(i,7)*TAU+t*.13, rad=g.r*(.79+hash(i,4)*.49);
    const dx=rad*cos(a),p=cam.project(g.x+dx*cos(g.yaw),g.y+rad*sin(a),g.z-dx*sin(g.yaw));
    if(!p)continue;
    const d=clamp(w*.4,1.5,4.5)*(.6+.45*sin(5*t+i));
    if(i%5===0)spark(p.x,p.y,d*1.8);
    else dot(p.x,p.y,d*.8,i%3?'#ffed77':'#fff8c8');
  }
  c.restore();
}

export class LanternFestival{
  constructor(v,art){
    this.v=v;
    this.art=art;
    this.lanterns=[];
    const rand=randomStream(v.seed+v.id*501);
    for(let i=0;i<2220;i++){
      const z=rand()*(v.strip.z+1900)-430;
      const x=(rand()-.5)*1120+v.river(z);
      const y=rand()*213+6;
      if(y<v.height(x,z)+16||v.isAirfield(x,z,45)&&y<132)continue;
      this.lanterns.push({x,y,z,r:1.9+rand()*3.5,key:i});
    }
    // Lanterns released by the audience at the Willow Bridge.
    this.lanterns.push({x:95,y:105,z:720,r:4.6,key:3},
      {x:158,y:117,z:732,r:4.7,key:2},{x:65,y:98,z:741,r:2.9,key:6});
  }
  draw(cam,flight,t,menu){
    const list=[];
    for(const l of this.lanterns){
      const dz=l.z-cam.z;
      if(abs(dz)>1050)continue;
      const x=l.x+sin(.24*t+l.key)*3.7;
      const y=l.y+sin(.49*t+l.z)*1.89;
      const p=cam.project(x,y,l.z);
      if(!p||p.depth<12||p.depth>990||p.x< -108||p.x>1390||p.y< -104||p.y>810)continue;
      const size=min(122,p.scale*l.r);
      const sun=cam.azimuth(this.v.sun);
      const sunY=cam.horizon-[98,65,135][this.v.id];
      if(size<20&&Math.hypot(sun-p.x,sunY-p.y)<55)continue;
      if(size>40&&p.y<size*1.3)continue;
      if(size>12&&abs(p.x-640)<size*1.8+128 && abs(p.y-350)<size*1.8+135)continue;
      list.push({...p,size,key:l.key});
    }
    if(!menu)for(let j=flight.index+3;j>=flight.index;j--){
      const g=this.v.gates[j];
      if(g)list.push({g,depth:cam.depth(g.x,g.z),lit:j===flight.index});
    }
    list.sort((a,b)=>b.depth-a.depth);
    for(let l of list){
      if(l.g){festivalGate(cam,l.g,l.lit,t,this.art);continue}
      c.globalAlpha=clamp(1.25-l.depth/926,.21,1)*clamp((l.depth-12)/20);
      const tilt=sin(t*.8+l.key)*.14;
      this.art.lantern(l.x,l.y,l.size,l.key%3===1?1:0,tilt);
      if(l.size>14)for(let i=0;i<5;i++){
        const rise=(hash(i,l.key)+t*.23)%1;
        dot(l.x+l.size*(hash(l.key,i)-.5+rise*tilt),l.y-l.size*(.41+rise),1.5*(1-rise),'#ffda75');
      }
      c.globalAlpha=1;
    }
  }
}

export function slipstream(flight,cam,t){
  const {plane:p}=flight;
  const fast=clamp((p.speed-28)/21);
  for(let i=0;i<44;i++){
    const a=hash(i,6)*TAU, along=(hash(i,77)+t*.78)%1;
    const r=175+along*along*585;
    const len=(3+along*32)*fast;
    const x=640+cos(a)*r,y=368+sin(a)*r*.72;
    c.globalAlpha=sin(along*3.14)*fast*.51;
    line([x,y,x+len*cos(a),y+len*sin(a)*.72],'#ffefbd',1.4);
    c.globalAlpha=1;
  }
  for(let s of flight.sparks){
    const loc=cam.screen(cam.project(s.x,s.y,s.z));
    if(!loc)continue;
    c.globalAlpha=clamp(s.life*2);
    spark(loc.x,loc.y,s.size,s.color);
    c.globalAlpha=1;
  }
}
