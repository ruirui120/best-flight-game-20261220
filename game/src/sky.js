import {panoramaWidth,skyScale} from './chase-camera.js';
import {c,sin,cos,abs,max,min,clamp,hash,randomStream,tint,sprite,path,line,rect,oval,dot,spark,glow,vertical,paint,TAU} from './brush.js';

function cloud(seed,night){
  const rand=randomStream(seed);
  return sprite(520,160,()=>{
    const color=night?['#d29abe','#6d649e','#283767']:['#ffe8ad','#ffac84','#bc6885'];
    const edge=[];
    for(let i=0;i<30;i++){
      const x=24+i*15;
      const size=9+sin(i/30*3.14)*(14+rand()*28);
      edge.push([x,118-sin(i*.24)*12-size*.6,size]);
    }
    for(let j=0;j<2;j++){
      let fill=vertical(16,132,color[j],color[j+1]);
      for(let [x,y,r] of edge)oval(x-j*6+12,y+j*6,r*1.23,r*.93,fill);
    }
    for(let i=0;i<30;i++){
      const x=rand()*401+60;
      oval(x,114+rand()*33,8+rand()*min(x,500-x)*.5,1+rand()*3,color[rand()<.32?0:1]+'9a');
    }
  });
}

export class PaintedSky{
  constructor(valley){
    this.v=valley;
    this.clouds=Array.from({length:5},(_,i)=>cloud(valley.seed+119*i,valley.id===2));
    this.stars=[];
    const rand=randomStream(valley.seed+9);
    for(let i=0;i<1100;i++)this.stars.push([rand()*TAU,rand()*825,rand()]);
  }
  draw(cam,t){
    // A cylindrical panorama wraps through north, even in a full orbit.
    // Compose it once per valley. Birds, wisps and fireworks move above it.
    const half=panoramaWidth/2;
    if(!this.panorama){
      const virtual=Object.create(cam);
      virtual.yaw=0;virtual.horizon=0;
      this.panorama=sprite(panoramaWidth,1080,()=>{
        c.translate(half-640,650);
        this.paintSky(virtual,0);
      });
    }
    const left=640-half-cam.yaw*skyScale;
    const blit=x=>c.drawImage(this.panorama,x,cam.horizon-650);
    blit(left);
    if(left> -170)blit(left-panoramaWidth);
    if(left+panoramaWidth<1450)blit(left+panoramaWidth);
    const v=this.v,h=cam.horizon;
    for(let i=0;i<19;i++){
      const x=cam.azimuth(i*.332+t*.0031);
      if(x< -420||x>1440)continue;
      c.globalAlpha=.24*clamp((abs(x+152-cam.azimuth(v.sun))-70)/231);
      c.drawImage(this.clouds[i%5],x,h-115-hash(i)*220,304,41);
    }
    c.globalAlpha=1;
    if(v.id!==2){
      for(let i=0;i<9;i++){
        const x=cam.azimuth(v.sun-.78+sin(i*3.8)*.143+t*.009);
        const y=h-145+cos(i*4.5)*18+sin(t+i)*5;
        const r=3+hash(i)*4, flap=sin(t*3+i*2)*4;
        path([x-r,y-flap,x-r*.47,y-1,x,y+1,x+r*.45,y-2,x+r,y-flap-2,x+r*.39,y,x,y+3,x-r*.39,y+1],'#442b4cba');
      }
    }
    if(v.id>0)this.fireworks(cam,t);
  }
  paintSky(cam,t){
    const v=this.v, h=cam.horizon, sx=cam.azimuth(v.sun),night=v.id===2;
    const sy=h-(night?135:v.id===1?65:98);
    const [top,blue,pink,amber,peach]=v.sky;
    rect(640-panoramaWidth/2,-650,panoramaWidth,1080,vertical(h-390,h+23,top,[.34,blue],[.64,pink],[.84,amber],peach));
    for(const [yaw,y,r] of this.stars){
      const x=cam.azimuth(yaw);
      if(y<(night?78:175))continue;
      c.globalAlpha=clamp((y-110)/135+(night?.5:0))*(.6+.35*cos(t*2+x));
      if(r>.95)spark(x,h-y,2.9,'#fff8d9');
      else dot(x,h-y,.25+r,'#fffaec');
    }
    c.globalAlpha=1;
    if(sx>-900 && sx<2150){
      c.save();
      c.globalCompositeOperation='lighter';
      glow(sx,sy,night?240:480,night?'#558bff55':'#ff7827aa');
      glow(sx,sy,150,night?'#83bbff55':'#ff9e38cc');
      c.restore();
      const r=night?34:49;
      dot(sx,sy,r,night?'#fffce5':'#ffffe8');
      if(night){
        dot(sx-11,sy+6,9,'#c5d4dc55');dot(sx+17,sy-9,6,'#c5d4dc52');dot(sx+12,sy-21,3,'#c5d4dc55');
      }else{
        for(let i=0;i<16;i++){
          const a=i*TAU/16+.13;
          path([sx+cos(a)*40,sy+sin(a)*40,sx+cos(a-.05)*360,sy+sin(a-.05)*360,
            sx+cos(a+.04)*360,sy+sin(a+.04)*360],'#fff5b20a');
        }
        oval(sx,sy,141,1,'#ffffd894');
      }
    }
    const rand=randomStream(v.seed*7);
    for(let i=0;i<76;i++){
      const x=cam.azimuth(i*.083+sin(i)*.043+t*.0014);
      const y=h-60-rand()**2*274;
      const width=105+rand()**2*397;
      if(abs(x+width*.5-sx)<width*.54+55 && abs(y-sy)<90)continue;
      c.globalAlpha=(.28+rand()*.49)*clamp((h-y)/130,.37,1);
      c.drawImage(this.clouds[i%5],x,y-width*.15,width,width*(.09+rand()*.18));
    }
    c.globalAlpha=1;
    for(let i=0;i<54;i++){
      const x=cam.azimuth(i*.116+t*.0006),dy=hash(i,7)*154+53;
      oval(x,h-dy,30+hash(i)*130,hash(i,1)*1.9,night?'#faacd32a':'#fff9b751',-.0,1,-.016);
    }
    if(!night)dot(sx,sy,49,'#ffffde');
    this.ridges(cam,sx);
  }
  ridges(cam,sun){
    const {id,seed}=this.v,night=id===2;
    const ridgeColors=night?['#886899','#674f8f','#464779','#28335f']:
      id===1?['#e1858a','#b4648b','#734c81','#393b69']:['#ed9380','#c26d80','#87547a','#484270'];
    const base=cam.horizon;
    for(let k=0;k<4;k++){
      const row=[], light=[];
      const offset=k*13+seed*.008;
      for(let x=640-panoramaWidth/2;x<=640+panoramaWidth/2;x+=3){
        const theta=(x-640)/skyScale;
        const n=theta*805;
        const nearSun=clamp(abs(x-sun)/352);
        const mass=(.51+.38*cos(n*.014+offset)+.18*cos(.037*n+offset*2)+.078*sin(.107*n)+.038*cos(.237*n+1));
        const rough=hash(Math.floor(n*.45),k)*4;
        const ht=(51+mass*(84+k*4))*(.39+nearSun*.74);
        const y=base+7+k*37-ht+rough+(id===1?-23:0);
        row.push(x,y);
        light.push(x+29+60*(k%2),y+34+mass*71);
      }
      const col=ridgeColors[k];
      path([...row,640+panoramaWidth/2,base+530,640-panoramaWidth/2,base+530],vertical(base-128+k*31,base+77+k*17,
        col,tint(col,this.v.mist,.67)));
      c.save();c.clip();
      for(let i=6;i<row.length;i+=6){
        const a=row[i-5],b=row[i+1];
        if(b-a<1)continue;
        path([row[i-6],a,...row.slice(i-4,i+2),light[i],light[i+1]],night?'#ffc2de0b':'#ffd79618');
      }
      c.restore();
      if(k===3){
        for(let i=0;i<row.length;i+=2){
          const x=row[i], y=row[i+1]+1;
          path([x-3,y+3,x,y-hash(i,4)*12,x+4,y+3],col+'96');
        }
      }
    }
    if(!night)glow(sun,base-80,304,'#ffc35538');
  }
  fireworks(cam,t){
    for(let j=0;j<6;j++){
      const age=(t*.47+j*.39)%1, n=48;
      const x=cam.azimuth((j-2.5)*.27+cos(j)*.11);
      const y=cam.horizon-133-hash(j,5)*112;
      if(x< -150||x>1430||age>.94)continue;
      const col=['#ffca73','#ff7693','#93eaff'][j%3];
      glow(x,y,125,'#ff99661b');
      const r=(1-(1-age)**3)*(85+hash(j)*76);
      for(let i=0;i<n;i++){
        const a=i*TAU/n, b=r*(.48+.52*hash(i,j));
        const u=x+cos(a)*b,w=y+sin(a)*b+age*age*38;
        c.globalAlpha=clamp(1-age*age*1.2);
        line([x+cos(a)*b*.72,y+sin(a)*b*.72+age*age*19,u,w],col+'82',1.2);
        dot(u,w,2.1,col);dot(u,w,1.1,'#fffce3');
      }
      c.globalAlpha=1;
    }
  }
}
