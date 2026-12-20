// The sky, the ship and the instrument bezels share a 1280 by 720 drawing space.
export const canvas = document.querySelector('#flight');
export let c = canvas.getContext('2d',{alpha:false});
export const TAU = Math.PI*2, RAD = Math.PI/180;
export const {sin,cos,sqrt,abs,min,max,round,floor,hypot,atan2} = Math;
export const clamp = (n,a=0,b=1) => min(b,max(a,n));
export const mix = (a,b,t) => a+(b-a)*t;
export const angle = r => atan2(sin(r),cos(r));
export const pad = (n,len=2) => String(n).padStart(len,'0');

export function randomStream(seed){
  let s=seed|0;
  return () => {
    s=(Math.imul(s,1664525)+1013904223)>>>0;
    return s/4294967296;
  };
}
export function hash(i,j=0){
  let k=Math.imul(i,1597334677)^Math.imul(j,3812015801);
  k=Math.imul(k^(k>>>16),0x45d9f3b);
  return ((k^(k>>>16))>>>0)/4294967296;
}
const colors=new Map();
export function tint(a,b,t){
  t=round(clamp(t)*64);
  const key=a+b+t;
  let color=colors.get(key);
  if(!color){
    let u=parseInt(a.slice(1),16),v=parseInt(b.slice(1),16);
    const lerp=s=>round(mix((u>>s)&255,(v>>s)&255,t/64));
    color='#'+((1<<24)+(lerp(16)<<16)+(lerp(8)<<8)+lerp(0)).toString(16).slice(1);
    colors.set(key,color);
  }
  return color;
}
export function sprite(w,h,paint){
  const tile=document.createElement('canvas'), save=c;
  tile.width=w; tile.height=h;
  c=tile.getContext('2d');
  paint();
  c=save;
  return tile;
}
export function paint(fill,stroke,weight=1){
  if(fill){ c.fillStyle=fill; c.fill() }
  if(stroke){ c.lineWidth=weight; c.strokeStyle=stroke; c.stroke() }
}
export function path(points,fill,stroke,weight,close=true){
  c.beginPath(); c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(close)c.closePath();
  paint(fill,stroke,weight);
}
export const line=(p,col,w=1)=>path(p,null,col,w,false);
export function rect(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h);
}
export function box(x,y,w,h,r,fill,stroke,width){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,stroke,width);
}
export function oval(x,y,rx,ry,fill,stroke,width=1,rot=0){
  c.beginPath();c.ellipse(x,y,abs(rx),abs(ry),rot,0,TAU);paint(fill,stroke,width);
}
export const dot=(x,y,r,col,s,w)=>oval(x,y,r,r,col,s,w);
export function arc(x,y,r,a,b,col,w){
  c.beginPath();c.arc(x,y,r,a,b);paint(null,col,w);
}
export function gradient(x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y);
  colors.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(colors.length-1),s));
  return g;
}
export const vertical=(a,b,...colors)=>gradient(0,a,0,b,...colors);
export function glow(x,y,r,color,outer='#ff7e1800'){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,outer);
  rect(x-r,y-r,r*2,r*2,g);
}
export function spark(x,y,r,col='#fff9cf'){
  path([x,y-r*1.5,x+r*.18,y-r*.16,x+r,y,x+r*.18,y+r*.16,
    x,y+r*1.5,x-r*.18,y+r*.16,x-r,y,x-r*.18,y-r*.16],col);
}
export function label(text,x,y,size,color,align='center',weight=700,font='Arial, sans-serif',space=0){
  c.font=weight+' '+size+'px '+font;
  c.textAlign=align;c.textBaseline='middle';
  c.fillStyle=color;c.letterSpacing=space+'px';
  c.fillText(text,x,y);c.letterSpacing='0px';
}

// Only scenery is downsampled on a software canvas that misses the frame
// budget. The instruments and aircraft are always drawn at native resolution.
let buffer;
export function landscapeLayer(reduce,draw){
  if(!reduce){draw();return}
  buffer??=sprite(800,450,()=>{});
  const output=c;
  c=buffer.getContext('2d');
  c.setTransform(.625,0,0,.625,0,0);
  draw();
  c=output;
  c.drawImage(buffer,0,0,1280,720);
}
