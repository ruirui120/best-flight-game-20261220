import {c,sin,cos,abs,clamp,angle} from './brush.js';

export const panoramaWidth=5184;
export const skyScale=panoramaWidth/(Math.PI*2);

export class ChaseCamera {
  follow(p,look){
    this.f=785;
    this.cx=640;
    this.cy=360;
    this.yaw=p.yaw+look.orbit;
    this.s=sin(this.yaw);this.k=cos(this.yaw);
    this.dip=look.dip;
    this.d=sin(this.dip);this.e=cos(this.dip);
    this.bank=look.bank;
    this.horizon=this.cy-this.f*this.d/this.e;
    const back=look.distance;
    this.x=p.x-back*this.s;
    this.z=p.z-back*this.k;
    this.y=p.y+back*Math.tan(this.dip+Math.atan((look.anchor-360)/this.f));
    this.cosBank=cos(this.bank);this.sinBank=sin(this.bank);
  }
  // Draw the entire view in the rolled frame. Only the overlay uses screen().
  roll(){
    c.translate(640,360); c.rotate(this.bank); c.translate(-640,-360);
  }
  depth(x,z){return (x-this.x)*this.s+(z-this.z)*this.k}
  project(x,y,z){
    const dx=x-this.x,dy=this.y-y,dz=z-this.z;
    const front=dx*this.s+dz*this.k;
    const depth=front*this.e+dy*this.d;
    if(depth<1.2) return null;
    const scale=this.f/depth;
    return {x:this.cx+(dx*this.k-dz*this.s)*scale,
      y:this.cy+(dy*this.e-front*this.d)*scale,scale,depth};
  }
  screen(v){
    if(!v)return null;
    const x=v.x-640,y=v.y-360;
    return {x:640+x*this.cosBank-y*this.sinBank,y:360+y*this.cosBank+x*this.sinBank};
  }
  azimuth(bearing){
    const a=angle(bearing-this.yaw);
    return 640+skyScale*a;
  }
}
export function chaseSettings(p){
  return {anchor:446, distance:20.5, dip:clamp(.125-p.pitch*.76,-.18,.48),
    bank:-p.roll*.26,orbit:-p.roll*.13};
}
