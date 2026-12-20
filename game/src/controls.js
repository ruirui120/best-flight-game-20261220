import {canvas,c,clamp,abs,dot,line} from './brush.js';

export class PilotControls{
  keys=new Set();
  steering=false;
  reset(){this.keys.clear();this.steering=false}
  constructor(game){
    const canvasPoint=e=>{
      const b=canvas.getBoundingClientRect();
      this.x=(e.clientX-b.left)*1280/b.width;this.y=(e.clientY-b.top)*720/b.height;
      game.menus.hover=game.menus.find(this.x,this.y);
      canvas.style.cursor=game.menus.hover?'pointer':this.steering?'none':game.active?'crosshair':'default';
    };
    canvas.addEventListener('pointermove',canvasPoint);
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('pointerdown',e=>{
      e.preventDefault();canvasPoint(e);canvas.focus();
      game.wake();
      const action=game.menus.hover;
      if(action){game.action(action);return}
      if(!game.active)return;
      if(e.button===2){game.flight.release();return}
      this.steering=true;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor='none';
    });
    const release=e=>{
      if(e.button===0||e.type==='pointercancel')this.steering=false;
      canvasPoint(e);
    };
    canvas.addEventListener('pointerup',release);
    canvas.addEventListener('pointercancel',release);
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();
      game.wake();
      if(game.active){
        const p=game.flight.plane;
        p.throttle=clamp(p.throttle-Math.sign(e.deltaY)*.055);
      }
    },{passive:false});
    window.addEventListener('keydown',e=>{
      if(e.metaKey||e.altKey||e.code.startsWith('F')&&e.code.length<4)return;
      const code=e.code, key=code.replace(/Left$|Right$/,'');
      if(key==='Control'||key==='Shift'||code.startsWith('Arrow')||code==='Space'||code.startsWith('Key'))e.preventDefault();
      if(e.repeat)return;
      game.wake();
      this.keys.add(code);
      if(code==='KeyM')game.action('sound');
      else if(code==='KeyH'||code==='Slash')game.action(game.help?'back':'help');
      else if(game.help){if(['Enter','Escape','KeyP'].includes(code))game.action('back')}
      else if(game.mode==='title'){
        if(code==='ArrowLeft'||code==='KeyA')game.action('prev');
        if(code==='ArrowRight'||code==='KeyD')game.action('next');
        if(code==='Enter'||code==='Space')game.action('fly');
        if(['Digit1','Digit2','Digit3'].includes(code))game.select(+code.at(-1)-1);
      }else if(code==='KeyR')game.action('fly');
      else if(game.mode==='results'){
        if(code==='Escape')game.action('home');
        if(code==='Enter')game.action(game.flight.cause?'fly':'advance');
      }else if(code==='Escape'||code==='KeyP'||code==='Enter'&&game.mode==='pause'){
        game.action(game.active?'pause':'resume');
      }else if(code==='Space'&&game.active)game.flight.release();
    });
    window.addEventListener('keyup',e=>this.keys.delete(e.code));
    window.addEventListener('blur',()=>{
      this.reset();
      if(game.active&&!game.still)game.action('pause');
    });
  }
  read(){
    const down=(a,b)=>+(this.keys.has(a)||this.keys.has(b));
    const deflect=d=>Math.sign(d)*clamp((abs(d)-14)/205);
    return {
      roll:down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')||(this.steering?deflect(this.x-640):0),
      pitch:down('KeyW','ArrowUp')-down('KeyS','ArrowDown')||(this.steering?deflect(360-this.y):0),
      rudder:down('KeyE')-down('KeyQ'),
      power:(down('ShiftLeft','ShiftRight')||down('Equal'))-(down('ControlLeft','ControlRight')||down('Minus')),
    };
  }
  cursor(){
    if(!this.steering)return;
    line([640,360,this.x,this.y],'#ffffd68c',1.7);
    dot(640,360,6,null,'#ffed99',2);dot(this.x,this.y,11,'#1925428a','#ffea9b',2);
    dot(this.x,this.y,2.5,'#fff9ce');
  }
}
