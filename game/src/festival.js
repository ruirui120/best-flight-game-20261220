import {FestivalRally} from './rally.js';
import {PilotControls} from './controls.js';
import {ChaseCamera,chaseSettings} from './chase-camera.js';
import {FestivalValley,courses} from './courses.js';
import {RiceTerraces} from './terraces.js';
import {VillageArt} from './village.js';
import {PaintedSky} from './sky.js';
import {LanternFestival,slipstream} from './lanterns.js';
import {drawSunbird} from './sunbird.js';
import {flightDeck,vignette} from './hud.js';
import {FestivalMenus} from './menus.js';
import {PropAndChimes} from './sound.js';
import {gallery,stillView,titleView} from './views.js';
import {c,clamp,rect,max,min,landscapeLayer,sprite,path,oval} from './brush.js';

class SkyFestival{
  cam=new ChaseCamera();
  art=new VillageArt();
  sound=new PropAndChimes();
  menus=new FestivalMenus();
  mode='title';
  help=false;
  lateFrames=0;
  constructor(){
    const query=new URLSearchParams(location.search);
    this.seed=Number(query.get('seed')??42)>>>0;
    const shot=query.get('shot');
    this.still=Object.hasOwn(gallery,shot)?gallery[shot]:null;
    this.t=this.still?.skyTime??4.8;
    this.select(this.still?.course??0);
    this.controls=new PilotControls(this);
    if(this.still?.position){
      this.mode='flight';
      this.fixedCamera=stillView(this.flight,this.still);
    }
    this.draw();
    document.body.dataset.ready='yes';
    this.last=performance.now();
    if(!this.still)requestAnimationFrame(this.frame);
  }
  get active(){return this.mode==='flight'&&!this.help}
  get bestKey(){return 'lantern-drift.score.'+this.id}
  select(id){
    this.backdrop=null;
    this.id=(id+courses.length)%courses.length;
    this.v=new FestivalValley(this.id,this.seed);
    this.sky=new PaintedSky(this.v);
    this.terrain=new RiceTerraces(this.v,this.art);
    this.lights=new LanternFestival(this.v,this.art);
    this.flight=new FestivalRally(this.v,this.sound);
    this.best=0;
    try{this.best=Number(localStorage.getItem(this.bestKey))||0}catch{}
  }
  wake(){
    this.sound.start();
    if(!this.still)return;
    this.still=null;this.fixedCamera=null;
    if(this.active)this.action('fly');
    this.last=performance.now();
    requestAnimationFrame(this.frame);
  }
  action(name){
    if(name==='sound'){
      this.sound.toggle();
      if(this.active)this.flight.report(this.sound.muted?'Sound off':'Sound on',true,.8);
      return;
    }
    this.controls.reset();
    if(name==='help'){this.help=true;return}
    this.help=false;
    if(name==='back')return;
    if(name==='home'){this.mode='title';this.flight=new FestivalRally(this.v,this.sound)}
    if(name==='pause')this.mode='pause';
    if(name==='resume')this.mode='flight';
    if(name==='prev'||name==='next'){
      this.select(this.id+(name==='prev'?-1:1));this.sound.play('select');
    }
    if(name==='advance')this.select(this.id+1);
    if(name==='fly'||name==='advance'){
      this.mode='flight';this.flight=new FestivalRally(this.v,this.sound);
      this.sound.play('start');
    }
    this.last=performance.now();
  }
  finish(){
    const f=this.flight;
    if(!f.cause&&f.score>this.best){
      this.best=f.score;f.record=true;
      try{localStorage.setItem(this.bestKey,String(this.best))}catch{}
    }
    this.controls.reset();this.mode='coast';this.coast=0;
  }
  step(dt){
    if(this.help||this.mode==='pause'||this.mode==='results')return;
    this.t+=dt;
    const f=this.flight;
    if(this.active){
      const stick=this.controls.read();
      // Bound the simulation step independently of display speed so that
      // crossing tests and parachute impacts don't depend on frame rate.
      while(dt>0&&!f.finished){
        const step=min(1/100,dt);
        f.tick(step,stick);dt-=step;
      }
      if(f.finished)this.finish();
    }else if(this.mode==='coast'){
      this.coast+=dt;
      f.updateSparks(dt);
      if(!f.cause){
        const p=f.plane;
        p.y=this.v.strip.y+1.35;p.pitch=0;p.roll=0;
        p.speed=max(0,p.speed-14*dt);
        p.z+=p.speed*dt;
      }
      if(this.coast>(f.cause?.78:1.65))this.mode='results';
    }
  }
  draw(){
    const f=this.flight,p=f.plane,menu=this.mode==='title';
    const look=menu?titleView(p,this.t):this.fixedCamera||chaseSettings(p);
    this.cam.follow(p,look);
    const background=()=>{
      c.save();this.cam.roll();
      this.sky.draw(this.cam,this.t);
      this.terrain.draw(this.cam,this.t);
      c.restore();
    };
    if(menu){
      this.backdrop??=sprite(1280,720,background);
      c.drawImage(this.backdrop,0,0);
    }else{
      this.terrain.fast=this.lateFrames>=9;
      landscapeLayer(this.terrain.fast,background);
    }
    c.save();this.cam.roll();
    if(!menu&&p.clearance<74){
      const spot=this.cam.project(p.x+2,this.v.height(p.x,p.z),p.z);
      if(spot){
        c.save();c.translate(spot.x,spot.y);c.rotate(look.orbit);
        c.scale(spot.scale,spot.scale*.37);
        c.globalAlpha=clamp(.45-p.clearance/170);
        oval(0,0,.75,4.55,'#0b1023');
        path([-7,-1,0,-1.85,7,-1,6.8,1,-6.8,1],'#0b1023');
        oval(0,3.4,2.3,.7,'#0b1023');
        c.restore();
      }
    }
    this.lights.draw(this.cam,f,this.t,menu);
    for(const a of f.pads)if(a.state==='falling'){
      const {x,y,z}=a.parcel,b=this.cam.project(x,y,z);
      if(b)this.art.lantern(b.x,b.y,b.scale*1.45,1);
    }
    c.restore();
    if(!menu)slipstream(f,this.cam,this.t);
    vignette(f);
    drawSunbird(p,look,this.t);
    this.menus.buttons=[];
    if(this.help)this.menus.help();
    else if(menu)this.menus.title(f,this.still?0:this.best,this.sound.muted);
    else if(this.mode==='pause')this.menus.pause(this.sound.muted);
    else if(this.mode==='results')this.menus.result(f,this.best);
    else{
      flightDeck(f,this.cam,this.t);
      if(this.active){
        this.menus.hit('pause',1214,14,62,85);
        this.controls.cursor();
      }
      if(this.mode==='coast')rect(0,0,1280,720,'rgba('+(f.cause?'252,96,48,':'255,225,136,')+clamp(.6-this.coast)+')');
    }
  }
  frame=now=>{
    const dt=clamp((now-this.last)*.001,0,.12);
    if(this.active){
      if(dt>.04)this.lateFrames=min(this.lateFrames+1,22);
      else if(dt<.022)this.lateFrames=max(0,this.lateFrames-1);
    }
    this.last=now;
    const idle=this.help||this.mode==='pause'||this.mode==='results';
    const ui=[this.mode,this.help,this.menus.hover,this.sound.muted].join('/');
    if(!idle||this.lastUI!==ui){
      this.step(dt);
      this.draw();
      this.sound.mix(this.flight.plane,this.active);
      this.lastUI=ui;
    }
    requestAnimationFrame(this.frame);
  };
}

new SkyFestival();
