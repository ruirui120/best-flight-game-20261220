import {c,cos,sin,abs,max,min,floor,round,hash,tint,clamp,mix,path,line,oval,dot,glow,gradient,vertical,rect} from './brush.js';

const spacing=16;
const wall='#142a3c', rim='#928e44', straw='#b58a33';
const stepCount=19;

export class RiceTerraces{
  constructor(valley,art){
    this.v=valley; this.art=art;
  }
  draw(cam,t){
    this.cam=cam;
    this.time=t;
    const v=this.v, sun=cam.azimuth(v.sun);
    this.sun=sun;
    const riverLight=v.id===2?['#4380a8','#ffb5b0','#6fbdd9']:['#ff9771','#fff49e','#ffc773'];
    this.riverPaint=gradient(sun-560,0,sun+560,0,v.paddy,[.34,riverLight[0]],[.47,riverLight[2]],riverLight[1],
      [.56,riverLight[2]],[.69,riverLight[0]],v.paddy);
    this.waterShade=vertical(cam.horizon+50,795,'#29173825','#164d6755','#112b56a9');
    // Paint the two halves of the valley towards the viewer. Inside each
    // cross section the high steps go down first and the river goes last.
    const at=floor(cam.z/spacing)*spacing;
    for(let dir of [1,-1]){
      const extent=dir*cam.k<-.74?128:1344;
      const end=dir<0?at:at+spacing;
      let far=Math.round((end+dir*extent)/64)*64;
      while(far!==end){
        const range=abs(far-end);
        const stride=this.fast?(range>640?112:range>272?48:range>176?32:spacing):
          range>800?64:range>480?48:range>288?32:spacing;
        const seam=((dir*far)%stride+stride)%stride;
        const dz=min(range,seam||stride);
        const z=dir>0?far-dz:far;
        const depth=cam.depth(v.river(z),z);
        if(depth+abs(cam.s)*850>=-35)this.band(z,depth,dz);
        far-=dir*dz;
      }
    }
    this.runway();
    this.drawPads();
  }
  band(z,depth,dz){
    const v=this.v,cam=this.cam,next=z+dz;
    const fog=clamp((depth-102)/1200,0,.95);
    const water=[];
    for(let side of [-1,1]){
      const a=v.bank(z,side), b=v.bank(next,side);
      const A=a.edges,B=b.edges;
      const riverA=cam.project(A[0],0,z),riverB=cam.project(B[0],0,next);
      water.push(riverA,riverB);
      let nearA=cam.project(A[stepCount],a.heights.at(-1),z);
      let nearB=cam.project(B[stepCount],b.heights.at(-1),next);
      for(let j=stepCount-1;j>=0;j--){
        const X=A[j],Y=B[j],y=a.heights[j],h=b.heights[j];
        const farA=nearA,farB=nearB;
        const ta=cam.project(X,y,z),tb=cam.project(Y,h,next);
        nearA=j?cam.project(X,a.heights[j-1],z):riverA;
        nearB=j?cam.project(Y,b.heights[j-1],next):riverB;
        if(!farA||!farB||!ta||!tb||!nearA||!nearB)continue;
        if(min(ta.x,tb.x,farA.x,farB.x)>1410||max(ta.x,tb.x,farA.x,farB.x)<-130||
          min(ta.y,tb.y,farA.y,farB.y)>950||max(nearA.y,nearB.y,farA.y,farB.y)<-120)continue;
        const center=(ta.x+tb.x+farA.x+farB.x)*.25;
        const xf=(X+Y+A[j+1]+B[j+1])*.25;
        const land=v.isAirfield(xf,z,116);
        const group=floor((z+hash(j,side)*222)/176);
        const cell=hash(j*side+side,group+v.seed);
        const wet=!land&&cell<.58;
        const lit=clamp(1-abs(center-this.sun)/605);
        const haze=clamp(fog+j*.009,0,.95);
        const grass=cell>.87?straw:cell>.71?'#798b34':v.grass;
        const bankShade=tint(v.shadow,v.mist,haze*.93);
        const face=tint(wall,v.mist,haze*.9);
        const highlight=tint(v.id===2?'#4c9385':rim,v.mist,haze);
        const top=wet?tint(v.paddy,v.id===2?'#9ea5df':'#ff9764',lit**1.45*.97):grass;
        const bg=tint(top,v.mist,haze*.83);
        const color=land?tint('#203e3f',v.mist,haze*.65):
          v.id===2&&!wet?tint(v.grass,v.mist,haze*.7):bg;
        const poly=[ta.x,ta.y,tb.x,tb.y,farB.x,farB.y,farA.x,farA.y];
        path(poly,color,depth>480?null:color,1);
        if(depth>(this.fast?388:625)){
          path([ta.x,ta.y,tb.x,tb.y,nearB.x,nearB.y,nearA.x,nearA.y],face);
          continue;
        }
        if(!land){
          if(wet&&depth<415){
            // Flecks of reflected sky broken up by the breeze and rice rows.
            const count=this.fast?2:6;
            for(let i=0;i<count;i++){
              const f=hash(i+j,z),u=.08+hash(z+j,i+91)*.82;
              const X=mix(mix(ta.x,farA.x,u),mix(tb.x,farB.x,u),f);
              const Y=mix(mix(ta.y,farA.y,u),mix(tb.y,farB.y,u),f);
              rect(X,Y,clamp(ta.scale*(.5+u*2),1,14),1.16,
                i%3===0?'#fff0ac7a':'#1534526e');
            }
          }
          if(wet&&lit>.35&&depth<580){
            line([mix(ta.x,farA.x,.32),mix(ta.y,farA.y,.32),
              mix(tb.x,farB.x,.32),mix(tb.y,farB.y,.32)],v.id===2?'#ffe2ff45':'#fff0a653',1.3);
          }
          if(!wet&&depth<500){
            for(let u=.25;u<=.75;u+=.25){
              line([mix(ta.x,farA.x,u),mix(ta.y,farA.y,u),
                mix(tb.x,farB.x,u),mix(tb.y,farB.y,u)],'#23383844',1.2);
            }
          }
          line([farA.x,farA.y,farB.x,farB.y],bankShade,clamp(ta.scale*1.1,.55,5));
          if(depth<420)line([ta.x,ta.y,tb.x,tb.y],highlight,clamp(ta.scale*.7,.8,3));
          if(z%128===0 || cell>.9 && z%64===0)line([ta.x,ta.y,farA.x,farA.y],bankShade,clamp(ta.scale*.94,.8,4));
        }
        if((!land||abs(y-(a.heights[j-1]||0))>1)&&side*(X+(cam.z-z)*(Y-X)/dz-cam.x)>0){
          path([ta.x,ta.y,tb.x,tb.y,nearB.x,nearB.y,nearA.x,nearA.y],face);
          line([ta.x,ta.y,tb.x,tb.y],bankShade,clamp(ta.scale*3.2,.7,9));
          line([ta.x,ta.y-1,tb.x,tb.y-1],highlight,clamp(ta.scale*1.36,.5,4.5));
        }
      }
    }
    if(water.every(p=>p)){
      const [a,b,d,e]=water;
      const poly=[a.x,a.y,b.x,b.y,e.x,e.y,d.x,d.y];
      path(poly,this.riverPaint,this.riverPaint,1.3);path(poly,this.waterShade);
      if(depth>30&&depth<1090)this.ripples(z);
    }
    if(depth<955 || abs(cam.s)>.26){
      for(let d=dz-spacing;d>=0;d-=spacing){
        if(depth<(this.fast?330:610)||(z+d)%32===0)this.scenery(z+d,fog);
      }
    }
  }
  ripples(z){
    const cam=this.cam, v=this.v;
    for(let k=0;k<16;k++){
      const w=z+hash(z,k+24)*spacing, u=hash(z,k+1)*2-1;
      const x=v.river(w)+u*v.channel(w)*.96;
      const p=cam.project(x,.15,w);
      if(!p||p.x< -150||p.x>1430||p.y>835)continue;
      const sparkle=abs(this.sun-p.x)<85+65*sin(z+k);
      const width=(.45+hash(z,k+211)*3)*p.scale;
      const color=sparkle?'#fffbb8':(k%2?'#fac5a88c':'#15345661');
      oval(p.x,p.y,width*(1+.27*sin(k+z+this.time*2)),max(.4,width*.052),color);
      if(k===3){
        const r=clamp(1.38*p.scale,1.5,8);
        this.art.light(p.x,p.y,r*3);
        oval(p.x,p.y+r*2,r*.46,r*2,'#ffb34099');
      }
    }
  }
  scenery(z,fog){
    const v=this.v, cam=this.cam, art=this.art;
    const n=z/spacing;
    for(let side of [-1,1]){
      const bank=v.bank(z,side);
      for(let j=0;j<16;j++){
        const village=cos(z*.021+side*2.6)+sin(z*.013+side)+.6*cos(j*.7+z*.006);
        const rng=hash(j*31*side+v.seed,z+side);
        const pagoda=(j===2||j===5)&&(n+side*6+j*7)%36===0;
        const house=pagoda||(village>1.18&&j<9&&rng<.76);
        if(!house&&rng>.31&&j<13)continue;
        if(this.fast&&fog>.25&&!house&&j>7)continue;
        const x=mix(bank.edges[j],bank.edges[j+1],.18+hash(z,j)*.63);
        if((abs(x-v.strip.x)<65&&z>v.strip.z-260&&z<v.strip.z+410)||v.pads.some(a=>abs(a.x-x)<37&&abs(a.z-z)<37))continue;
        const y=bank.heights[j];
        const p=cam.project(x,y,z);
        if(!p||p.depth<16||p.depth>1250||p.x< -135||p.x>1415||p.y< -90||p.y>1050)continue;
        const kind=pagoda?2+(n%2===0?1:0):rng>.47?1:0;
        const tile=house?art.houses[kind]:art.groves[floor(rng*83)%3];
        const w=p.scale*(house?(pagoda?33:14+rng*9):7+hash(j,z)*10);
        const h=w*tile.height/tile.width;
        c.globalAlpha=clamp(1-fog*1.18,.08,1);
        if(w>18){
          oval(p.x-w*.1,p.y,w*.49,w*.115,house?'#19213ac4':'#172e3b89');
          if(house)oval(p.x,p.y,w*.37,w*.083,'#815044');
        }
        c.drawImage(tile,p.x-w/2,p.y-h*.932,w,h);
        if(house && w>9){
          art.light(p.x+w*.16,p.y-h*.28,w*.36);
          if(pagoda)art.light(p.x,p.y-h*.71,w*.37);
        }
        c.globalAlpha=1;
      }
    }
    if((n+6)%35===0)this.bridge(z,fog);
  }
  bridge(z,fog){
    const {v,cam,art}=this,w=v.channel(z)+9;
    let prev;
    c.globalAlpha=clamp(1-fog*1.05);
    for(let i=-12;i<=12;i++){
      const a=i/12,x=v.river(z)+w*a,y=v.step+12-11*a*a;
      const p=cam.project(x,y,z);
      if(!p||p.depth<12)continue;
      if(prev){
        line([prev.x,prev.y,p.x,p.y],'#522138',p.scale*4.7);
        line([prev.x,prev.y-p.scale, p.x,p.y-p.scale],'#e85a26',p.scale*1.4);
        line([prev.x,prev.y-p.scale*3,p.x,p.y-p.scale*3],'#f67225',p.scale*.6);
      }
      if(i%2===0){
        line([p.x,p.y,p.x,p.y-p.scale*6],'#5e2931',p.scale*.64);
        art.light(p.x,p.y-p.scale*6,p.scale*4.5);
      }
      prev=p;
    }
    c.globalAlpha=1;
  }
  runway(){
    const {cam,v,art}=this,s=v.strip;
    if(Math.hypot(s.x-cam.x,s.z+155-cam.z)>1400)return;
    const at=(x,z,h=0)=>cam.project(s.x+x,s.y+.3+h,s.z+z);
    const patch=(x,z,w,l,col)=>{
      const points=[at(x,z),at(x+w,z),at(x+w,z+l),at(x,z+l)];
      if(points.every(p=>p))path(points.flatMap(p=>[p.x,p.y]),col,col,.7);
    };
    // A graded approach with a chevron path and two strings of approach lamps.
    for(let i=0;i<10;i++){
      const z=-i*12-12;
      patch(-30,z,60,12,i%2?'#385657':'#3e5a53');
      for(let side of [-1,1]){
        const a=at(0,z+9),b=at(8*side,z+3);
        const hedge=at(side*55,z,0);
        if(hedge&&hedge.depth>9){
          const w=hedge.scale*(7+hash(i)*6);
          c.drawImage(art.groves[(i+2)%3],hedge.x-w/2,hedge.y-w*1.34,w,w*1.43);
        }
        if(a&&b&&a.depth>3)line([a.x,a.y,b.x,b.y],'#dce085',a.scale*.65);
        const bulb=at(23*side,z+2,.38);
        if(bulb&&bulb.depth>3){
          art.light(bulb.x,bulb.y,bulb.scale*3.3);
          dot(bulb.x,bulb.y,bulb.scale*.42,'#ffebb1');
        }
      }
    }
    // Red festival pennants running along the boundary of the airfield.
    for(let side of [-1,1]){
      let prev;
      for(let z=175;z>=-86;z-=21){
        const p=at(46*side,z,8),base=at(46*side,z);
        if(!p||!base||base.depth<3)continue;
        line([p.x,p.y,base.x,base.y],'#271d32',p.scale*.33);
        const s=p.scale;
        path([p.x,p.y,p.x+s*side*3.3,p.y+s,p.x+side*2*s,p.y+2*s,
          p.x+s*3.1*side,p.y+3*s,p.x,p.y+s*2],'#e64225','#ffa94b',1);
        if(prev){
          const mid=at(46*side,z+10.5,5.1);
          if(mid){
            line([prev.x,prev.y,mid.x,mid.y,p.x,p.y],'#391d35',s*.15);
            art.lantern(mid.x,mid.y,s*2.45,0);
          }
        }
        prev=p;art.light(p.x,p.y,s*3.4);
      }
    }
    const front=cam.k>0;
    for(let i=0;i<68;i++){
      const z=front?335-i*5:i*5;
      patch(-30,z,60,5,'#956352');patch(-27,z,54,5,'#414056');
      for(let side of [-1,1])patch(25*side-.4,z,.8,5,'#f7be61');
      if(z%20<10&&z>50&&z<310)patch(-.65,z,1.3,5,'#fff6d7');
    }
    for(let side of [-1,1]){
      for(let i=0;i<6;i++)patch(side*(4+i*3.5)-1,5,2,13,'#ffefce');
      patch(side*15-2,70,4,22,'#fff3d0');
      patch(side*15-2,145,4,8,'#fff3d0');
      let prev;
      for(let j=17;j>=0;j--){
        const z=j*19+2;
        const p=at(side*29,z),top=at(side*29,z,7);
        if(!p||!top||p.depth<4)continue;
        line([p.x,p.y,top.x,top.y],'#29233c',max(1,p.scale*.35));
        if(prev){
          const mid=at(side*29,z+9.5,5);
          if(mid){
            line([prev.x,prev.y,mid.x,mid.y,top.x,top.y],'#261934',max(1,p.scale*.11));
            art.lantern(mid.x,mid.y,p.scale*1.3,1);
          }
        }
        prev=top;
        art.lantern(top.x,top.y,p.scale*2.4,0);
        art.light(p.x,p.y,p.scale*4);
        const q=at(side*23,z);
        if(q)art.light(q.x,q.y,p.scale*2.7);
      }
    }
    for(let i=-4;i<=4;i++){
      const p=at(i*5,1,.24);
      if(p){dot(p.x,p.y,p.scale*.47,'#afffeb');glow(p.x,p.y,p.scale*3,'#21ffcad9','#0bffe000')}
    }
    patch(-9,28,8,1.8,'#fff6e2');patch(-9,40,8,1.8,'#fff6e2');
    patch(-9,28,1.8,13,'#fff6e2');patch(-3,28,1.8,13,'#fff6e2');
    patch(8,28,1.8,13,'#fff6e2');patch(2,33,7,1.8,'#fff6e2');patch(2,34,1.8,7,'#fff6e2');
    for(let side of [-1,1]){
      const p=at(side*65,204);
      if(p) c.drawImage(art.houses[3],p.x-22*p.scale,p.y-67*p.scale,44*p.scale,72*p.scale);
    }
  }
  drawPads(){
    for(let pad of this.v.pads){
      const p=this.cam.project(pad.x,pad.y,pad.z);
      if(!p||p.depth<3||p.depth>870||p.x<-120||p.x>1400)continue;
      const r=pad.r*p.scale, ry=clamp((this.cam.y-pad.y)/p.depth,.06,1)*r;
      oval(p.x,p.y,r,ry,'#134056dd','#252442',3);
      for(const k of [.92,.74,.38])oval(p.x,p.y,r*k,ry*k,null,'#8affeb',max(1,r*.043));
      path([p.x-r*.29,p.y,p.x,p.y-ry*.29,p.x+r*.29,p.y,p.x,p.y+ry*.29],'#ffdc79');
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        this.art.light(p.x+r*cos(a),p.y+ry*sin(a),r*.16);
      }
    }
  }
}
