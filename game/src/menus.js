import {c,TAU,cos,sin,round,abs,max,path,line,rect,box,dot,oval,arc,label,paint,glow,spark,gradient,vertical,pad} from './brush.js';
import {paper,amber,jade,dark,scoreText,timer,crest} from './hud.js';

const serif='Georgia, "Times New Roman", serif', body='Arial, sans-serif';
const gold='#fec45b';
export class FestivalMenus{
  buttons=[];
  hover='';
  find(x,y){
    return this.buttons.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)?.action||'';
  }
  hit(action,x,y,w,h){
    this.buttons.push({action,x,y,w,h});
    return this.hover===action;
  }
  button(action,text,x,y,w,h,primary=false){
    const over=this.hit(action,x,y,w,h);
    const bg=primary?vertical(y,y+h,over?'#fff6c1':'#ffe398','#ffb846','#f99029'):
      over?'#39415a':'#152137';
    box(x,y+4,w,h,10,'#080e1a9c');
    box(x,y,w,h,10,bg,primary?'#fff4bd':'#bd9158',1.5);
    if(primary)box(x+4,y+4,w-8,h-8,7,null,'#9c4c2660',1);
    label(text,x+w*.5,y+h*.5+1,primary?19:15,primary?'#341d23':paper,'center',800,body,primary?1.6:.7);
  }
  ornament(x,y,w){
    line([x-w,y,x-11,y],gradient(x-w,y,x-11,y,'#e8842100',amber),1.4);
    line([x+11,y,x+w,y],gradient(x+11,y,x+w,y,amber,'#e8842100'),1.4);
    spark(x,y,8,amber);
    for(let side of [-1,1])dot(x+side*16,y,2,gold);
  }
  masthead(){
    c.save();
    c.translate(304,214);
    c.rotate(-.091);
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    function type(text,x,y,size,sun){
      c.font='italic 900 '+size+'px '+serif;
      c.letterSpacing='-5px';
      c.strokeStyle='#0c142a';c.lineWidth=10;
      c.strokeText(text,x,y+5);
      c.fillStyle='#9f3d18';c.fillText(text,x,y+5);
      c.strokeStyle='#ffac41';c.lineWidth=1.5;c.strokeText(text,x,y+1);
      c.fillStyle=sun?vertical(y-53,y+37,'#fff9ad','#ffd063','#ff8626'):
        vertical(y-42,y+54,'#ffffff','#fff4c8','#ffd878');
      c.fillText(text,x,y);
    }
    type('Lantern',-17,-25,133,false);
    type('Drift',33,73,150,true);
    c.letterSpacing='0px';
    // The lower stroke of the wordmark sweeps into the wake of a little plane.
    c.beginPath();c.moveTo(-174,143);c.bezierCurveTo(-70,111,110,158,242,70);
    c.bezierCurveTo(161,154,-44,124,-174,143);paint('#ffb33f');
    path([227,82,257,53,218,65,231,68],paper,'#63381e',1);
    line([-202,69,-134,69],amber,2);
    line([-182,80,-145,80],gold,1.3);
    spark(-111,68,13);spark(206,-60,12);spark(230,-46,5);
    c.restore();
  }
  title(flight,record,muted){
    const v=flight.v,x=58,y=400;
    rect(0,0,820,720,gradient(0,0,820,0,'#071428e8',[.49,'#171432bf'],'#1e142700'));
    rect(0,380,1280,340,vertical(380,720,'#17223c00','#0e162bba'));
    this.masthead();
    crest(100,70,31);
    label('S K Y   F E S T I V A L',153,71,18,amber,'left',800,body,1);
    this.ornament(282,371,231);
    box(x,y,456,122,14,'#0b172cdd','#e5b771',1.4);
    label('C O U R S E   '+pad(v.id+1)+'   /   03',x+228,y+23,13,amber,'center',700,body,.6);
    label(v.name,x+228,y+57,30,paper,'center',800);
    label(v.difficulty+'    ·    '+v.gates.length+' rings    ·    '+v.pads.length+' drops    ·    '+v.par+' s par',
      x+228,y+94,16,jade);
    for(let i of [-1,1]){
      const a=x+228+i*194;
      const over=this.hit(i<0?'prev':'next',a-28,y+27,56,64);
      dot(a,y+59,20,over?'#6d4234':'#25273a','#ffcf76',1.5);
      line([a-i*3,y+50,a+i*5,y+59,a-i*3,y+68],paper,2.8);
    }
    this.button('fly','TAKE FLIGHT',x,y+141,456,66,true);
    const ax=x+65,ay=y+174;
    path([ax-16,ay+1,ax+15,ay-10,ax+3,ay+13,ax-2,ay+5,ax+7,ay-4,ax-6,ay+3],'#50272b');
    box(x+369,y+161,66,26,6,'#6b352328','#a6652c',1);
    label('ENTER',x+402,y+174,12,'#62321e');
    this.footLink('help','H','Flight guide',x,y+246);
    this.footLink('sound','M',muted?'Sound off':'Sound on',x+267,y+246);
    if(record)chipRecord(record);
    function chipRecord(n){
      box(1010,645,231,43,10,'#081b2ace','#dcab67',1);
      spark(1035,666,8,amber);
      label('BEST   '+scoreText(n),1130,667,18,paper);
    }
  }
  footLink(action,key,text,x,y){
    const over=this.hit(action,x-6,y-21,176,43);
    box(x,y-13,27,26,5,over?'#63362f':'#18263c',amber,1.2);
    label(key,x+13.5,y,14,amber);
    label(text,x+38,y+1,16,over?amber:paper,'left');
  }
  panel(title,subtitle,w,h){
    const x=(1280-w)/2,y=(720-h)/2;
    rect(0,0,1280,720,'#080f22a6');
    box(x,y+8,w,h,23,'#080d1f99');
    box(x,y,w,h,23,vertical(y,y+h,'#20334bf9','#11192cfa'),'#ffc973',2);
    box(x+6,y+6,w-12,h-12,18,null,'#c588535e',1.5);
    this.ornament(640,y+32,140);
    label(title,640,y+81,47,paper,'center','italic 800',serif);
    label(subtitle,640,y+126,17,amber);
    return {x,y};
  }
  pause(muted){
    const {y}=this.panel('Flight paused','The lanterns can wait.',482,477);
    this.button('resume','RESUME',455,y+166,370,57,true);
    this.button('fly','Restart course',455,y+239,370,48);
    this.button('home','Course select',455,y+304,370,48);
    this.footLink('help','H','Guide',464,y+406);
    this.footLink('sound','M',muted?'Sound off':'Sound on',659,y+406);
  }
  help(){
    const {x,y}=this.panel('Flight guide','Bank to turn. Ease off the controls to level your wings.',900,618);
    const keys=[
      ['W / S   or   ↑ / ↓','Climb / dive'],['A / D   or   ← / →','Bank left / right'],['Q / E','Rudder trim'],
      ['Shift / Ctrl','Power up / down'],['Hold left mouse','Steer from centre'],['Mouse wheel','Adjust power'],
      ['Space / right click','Release light'],['P / Esc    ·    M','Pause    ·    Sound'],
    ];
    for(let [i,[key,text]] of keys.entries()){
      const Y=y+181+i*43;
      box(x+44,Y-16,179,32,6,'#0a1629','#6e675a',1);
      label(key,x+134,Y,15,amber);
      label(text,x+239,Y,16,paper,'left',600);
    }
    line([x+439,y+159,x+439,y+506],'#ecbd704a',1);
    const notes=[
      ['01   Thread the rings','Aim the white sight through gold rings.','Chain hits for points. Bullseyes add fuel.'],
      ['02   Light the jade pads','Steer the pointer into the green band.','Release when DROP NOW lights up.'],
      ['03   Land on runway 04','Line up on 040° and set 30% power.','Relax the stick to ride the glide assist.'],
      ['04   Watch the gauges','Touch down at 59–118 km/h, wings level.','Keep sink below 5.7 m/s.'],
    ];
    for(let [i,[head,a,b]] of notes.entries()){
      const top=y+169+i*90;
      label(head,x+472,top,18,i===1?jade:amber,'left',800);
      label(a,x+472,top+26,16,paper,'left',400);
      label(b,x+472,top+47,16,paper,'left',400);
    }
    this.button('back','BACK',501,y+532,278,53,true);
  }
  result(flight,best){
    const fail=!!flight.cause,v=flight.v;
    const {x,y}=this.panel(fail?'Flight ended':'Festival complete',fail?flight.cause:v.name+'    ·    Runway 04',578,566);
    const lx=x+57,rx=x+521;
    const mark=fail?'!':flight.grade;
    dot(lx+55,y+205,49,'#071725','#db8942',3);
    dot(lx+55,y+205,43,null,amber,1);
    label(mark,lx+55,y+207,56,amber,'center','italic 800',serif);
    label(flight.record?'NEW PERSONAL BEST':'SCORE',rx,y+177,14,jade,'right',800,body,1.4);
    label(scoreText(flight.score),rx,y+221,49,paper,'right',800);
    const data=[['Rings   /   Light drops',flight.hits+' of '+v.gates.length+'    /    '+flight.deliveries+' of '+v.pads.length],
      ['Flight time   /   Par',timer(flight.time)+'    /    '+v.par+' s']];
    if(flight.landing){
      const a=flight.landing;
      data.push(['Touchdown',round(a.speed)+' km/h   ·   '+a.sink.toFixed(1)+' m/s']);
    }else data.push(['Airspeed   /   Altitude',round(flight.plane.speed*3.6)+' km/h    /    '+round(flight.plane.y)+' m']);
    data.push(['Course best',best?scoreText(best):'—']);
    for(let [i,[key,value]] of data.entries()){
      const Y=y+292+i*37;
      line([lx,Y-18,rx,Y-18],'#e9c17d44');
      label(key,lx,Y,16,'#d3dcec','left',500);
      label(value,rx,Y,17,amber,'right');
    }
    if(!fail){
      const summary='Landing +'+flight.landingPoints+'     ·     Time +'+flight.timePoints+'     ·     Fuel +'+flight.reservePoints;
      label(summary,640,y+440,15,jade);
    }else{
      let hint='Watch the altimeter and ease back into level flight.';
      if(flight.landing||!flight.target)hint='Line up at 30% power. Release the stick to glide.';
      if(flight.cause==='Outside the valley')hint='Use the compass diamond to return to the route.';
      label(hint,640,y+440,15,jade);
    }
    this.button('home','Courses',lx,y+472,127,51);
    this.button('fly','Retry',lx+141,y+472,119,51,fail);
    this.button(fail?'help':'advance',fail?'Guide':v.id<2?'NEXT FLIGHT':'FIRST COURSE',lx+274,y+472,190,51,!fail);
  }
}
