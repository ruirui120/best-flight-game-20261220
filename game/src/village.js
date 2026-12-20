import {c,randomStream,sprite,rect,path,line,paint,oval,dot,glow,spark,box,vertical,gradient,sin,cos,TAU} from './brush.js';

function tiledRoof(x,y,w,h,accent){
  c.save();c.translate(x,y);c.scale(w/100,h/50);
  c.beginPath(); c.moveTo(-100,22);
  c.bezierCurveTo(-57,27,-52,-3,-16,-24);
  c.lineTo(18,-24); c.bezierCurveTo(42,-7,68,27,100,21);
  c.quadraticCurveTo(27,47,-100,22);
  paint('#271931','#301d34',3);
  c.beginPath();c.moveTo(-100,15);c.quadraticCurveTo(-66,25,-24,-27);c.lineTo(24,-27);
  c.quadraticCurveTo(54,20,100,15);c.quadraticCurveTo(44,42,-100,15);
  paint(vertical(-20,33,'#27233e',accent,'#261d38'),'#382137',2);
  for(let i=-8;i<9;i++){
    c.beginPath();c.moveTo(i*3,-24);c.quadraticCurveTo(i*6,9,i*11,24-i*i*.1);
    paint(null,'#231e38aa',1.7);
  }
  c.beginPath();c.moveTo(-102,13);c.quadraticCurveTo(-18,37,102,13);
  paint(null,'#ffb459',2.3);
  line([-31,-30,-23,-25,23,-25,32,-30],'#ffbd64',3);
  c.restore();
}
function house(kind){
  const floors=[1,2,4,5][kind],top=73,w=190,h=top+floors*64;
  return sprite(256,h+25,()=>{
    c.translate(128,0);
    oval(0,h,94,12,'#2117378a');
    if(kind>1){
      line([0,2,0,65],'#281d3a',5);
      for(let j=0;j<5;j++)dot(0,8+j*8,2+j,'#ffd75e','#44243e',1);
    }
    for(let i=0;i<floors;i++){
      const span=w-i*19,y=h-i*64;
      const a=span*.34;
      rect(-a,y-70,a*2,69,'#461e2b');
      rect(-a+5,y-44,a*1.52,38,'#bc5c41');
      rect(-a+5,y-44,a*1.52,27,vertical(y-44,y-17,'#f99232','#ffec96'));
      for(let j=0;j<9;j++)rect(-a+5+j*a*.184,y-49,3,41,'#542a35');
      for(let j=0;j<3;j++)rect(.66*a+j*.118*a,y-38,3,19,'#ffae51');
      for(let j=0;j<2;j++)rect(-a,y-35+j*9,1.6*a,2,'#af4c33');
      for(let j=0;j<4;j++)rect(-a+j*2*a/3,y-62,6,59,'#7b2b29');
      if(!i){
        rect(-a*.39,y-35,23,34,'#301d34');rect(-a*.39,y-34,5,31,'#ffb345');
        rect(-a-3,y-5,a*2+8,7,'#30213a');
      }else{
        rect(-a-10,y-7,a*2+20,7,'#311930');
        rect(-a-10,y-13,a*2+20,3,'#f49147');
        for(let j=0;j<=7;j++)rect(-a-7+j*(a+7)*2/7,y-17,3,13,'#8e3828');
      }
      for(let xx of [-a-7,a+7]){
        line([xx,y-52,xx,y-30],'#321932',2);
        oval(xx,y-30,6,9,'#ff5823');dot(xx,y-29,4,'#ffd567');glow(xx,y-29,26,'#ff7c1a99');
      }
      glow(-a*.32,y-30,a,'#ff891c60');
      tiledRoof(0,y-72,span*.59,kind>1?48:62,kind%2?'#88404b':'#45506b');
    }
  });
}
function grove(seed,bamboo){
  const rand=randomStream(seed);
  return sprite(150,215,()=>{
    oval(76,200,63,9,'#10193055');
    if(bamboo){
      for(let i=0;i<17;i++){
        const x=35+rand()*79,y=10+rand()*80;
        line([x,202,x-6,y+15],'#273843',3);
        for(let j=0;j<7;j++){
          const a=y+j*16,w=6+rand()*20;
          path([x-5,a-10,x-w,a+29,x-6,a+19,x-16,a+39,x+3,a+27,x+w,a+35],
            ['#193e48','#255653','#39705b','#243849'][i%4]);
          path([x-5,a-9,x+w,a+35,x+2,a+13],'#abc56170');
        }
      }
    }else{
      for(let i=0;i<8;i++){
        const x=26+rand()*95,y=rand()*91+19;
        line([x,205,x+6,y+30],'#2a2940',6);
        for(let j=0;j<24;j++){
          const a=rand()*TAU,r=rand()*34;
          const X=x+cos(a)*r,Y=y+33+sin(a)*r*1.4;
          dot(X,Y,10+rand()*14,Y>y+22?'#163a46':(j%2?'#2e5c50':'#39785f'));
          if(Y<y+10)oval(X+4,Y-9,12,7,'#9dba6170');
        }
      }
    }
  });
}

// Each lantern is painted once onto a transparent tile. The little gold
// flower, ribs, caps and trailing silk remain visible when one drifts close.
function paperLantern(style){
  return sprite(240,300,()=>{
    c.translate(120,126);
    glow(0,4,119,style?'#ffb13499':'#ff601bc4');
    const w=style?31:42;
    line([0,47,0,86],'#6e2a29',2);dot(0,73,4,'#ffde74');
    for(let i=-3;i<=3;i++)line([i,78,i*2+5,103,i*1.6,127+i%3*4],i%2?'#df3924':'#ff7840',2);
    for(const y of [-58,50]){
      box(-21,y,42,11,3,'#432038','#f9a442',2);
      rect(-20,y+4,40,2,'#d57b39');
    }
    box(-w,-52,w*2,104,style?15:35,vertical(-54,53,style?'#e54b1f':'#bf1731',
      style?'#ffad38':'#fa4815','#ffbe29','#ffef8b','#ff8021'),'#ffc14c',2);
    for(let i=-4;i<5;i++){
      const y=i*10,dx=w-(i*i*.42);
      c.beginPath();c.moveTo(-dx,y);c.quadraticCurveTo(0,y+5,dx,y);
      paint(null,'#91241c63',1.5);
    }
    for(let i=-2;i<3;i++){
      c.beginPath();c.moveTo(i*7,-51);c.quadraticCurveTo(i*w*.8,0,i*7,52);
      paint(null,'#ffeca561',1.3);
    }
    glow(0,15,47,'#fff590df');
    spark(0,9,15,'#fffad0');dot(0,9,18,null,'#fffdbaac',1.8);
    line([-14,-55,0,-65,14,-55],'#eb9944',2);
  });
}

export class VillageArt{
  constructor(){
    this.houses=[0,1,2,3].map(house);
    this.groves=[grove(15,true),grove(71,false),grove(25,true)];
    this.lights=[paperLantern(false),paperLantern(true)];
    this.halo=sprite(96,96,()=>{
      glow(48,48,47,'#ff7c2a8c');glow(48,48,19,'#ffbd40a5');dot(48,48,6,'#fff3ac');
    });
  }
  light(x,y,size){
    c.drawImage(this.halo,x-size,y-size,size*2,size*2);
  }
  lantern(x,y,size,style,tilt=0){
    if(size<4){this.light(x,y,size*2.1);return}
    c.save();c.translate(x,y);c.rotate(tilt);
    c.drawImage(this.lights[style],-size*1.2,-size*1.26,size*2.4,size*3);
    c.restore();
  }
}
