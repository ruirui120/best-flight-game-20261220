// Sunbird No. 4, the festival's open-cockpit racer. Stations along the main
// spar define the planform. Every rib, paint stripe and wire uses the same
// local projection, right down to the little running lights on the tips.
import {c,sin,cos,TAU,abs,clamp,mix,path,line,oval,dot,gradient,vertical,glow,spark,paint} from './brush.js';

const dark='#2c1926', gold='#ffbf46', cream='#fff3c3', red='#dd311b', ink='#0f3442';

export function drawSunbird(p,view,time){
  const bank=p.roll+view.bank;
  const yaw=-view.orbit+.13*sin(time*.44)*abs(p.roll);
  const pitch=.448+p.pitch*.33;
  const cb=cos(bank),sb=sin(bank),ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch);
  const distance=view.distance;
  const size=785/distance;
  const anchor=view.anchor;
  const center=view.center||640;
  function P(x,y,z){
    const X=x*cb+y*sb, H=y*cb-x*sb, Z=z*ca-X*sa;
    const perspective=785/(distance+Z*cp-H*sp);
    return [center+(X*ca+z*sa)*perspective,anchor-(Z*sp+H*cp)*perspective];
  }
  const shape=(nodes,fill,edge,w=1)=>path(nodes.flatMap(a=>P(...a)),fill,edge,w);
  const wire=(nodes,col,w=1)=>line(nodes.flatMap(a=>P(...a)),col,w);
  const segment=(a,b,...colors)=>gradient(...P(...a),...P(...b),...colors);
  const sides=yaw>0?[-1,1]:[1,-1];
  c.save();c.lineJoin='round';c.lineCap='round';
  // Painted propeller tips trace arcs through a translucent spinning disc.
  const prop=(r,a)=>P(cos(a)*r,.23+sin(a)*r,3.52);
  function rotor(r,a,b,fill,stroke,w){
    const points=[];
    for(let j=0;j<=52;j++)points.push(...prop(r,mix(a,b,j/52)));
    path(points,fill,stroke,w,false);
  }
  rotor(1.56,0,TAU,'#c4e7da35','#fff6c45c',1.4);
  rotor(1.5,0,TAU,null,'#f8eed640',6);
  for(let j=0;j<3;j++){
    const a=(p.prop||time*(37+p.speed*.35))+j*TAU/3;
    rotor(1.55,a,a+1.1,null,'#fff6cecc',2);
    rotor(1.4,a+.18,a+.88,null,'#ffe6aa87',3);
    path([...prop(.08,a),...prop(1.46,a+.6),...prop(1.46,a+.97)],'#39232b32');
  }
  for(let s of sides){
    // Fixed gear, streamlined spats and the underside of the lifting struts.
    wire([[.34*s,-.18,1.6],[.97*s,-1.03,1.1],[.37*s,-.16,-.24]],dark,4);
    wire([[.37*s,-.15,1.5],[.97*s,-1.04,1.1]],gold,1.3);
    const [x,y]=P(s*.96,-1.05,1.05);
    oval(x,y,size*.143,size*.264,'#231c27','#130f1a',1.9,bank+yaw*.3);
    oval(x-1,y-3,size*.136,size*.18,'#a63522',gold,1,bank);
    wire([[s*.35,-.57,.68],[s*4.37,.13,1.12]],dark,4.5);
    wire([[s*.35,-.56,.68],[s*4.37,.14,1.12]],'#e99b44',1.4);
    wire([[s*.35,-.5,.12],[s*4.39,.14,-.35]],dark,3.8);
  }
  // The cambered wing is lofted from its leading spar to its scalloped edge.
  function wing(s){
    function W(u,v,h=0){
      const tip=clamp((u-.9)*10);
      const front=2.04-u*.62-tip*tip*.64;
      const back=-.67-u*.09+u*u*.31+tip*tip*.43;
      return [s*(.28+u*6.64),.02+.47*u*u+.14*sin(v*3.14)+h,mix(front,back,v)];
    }
    function skin(a,b,front,back,color,edge,w){
      const pts=[];
      for(let i=0;i<=24;i++)pts.push(W(mix(a,b,i/24),front));
      for(let i=24;i>=0;i--)pts.push(W(mix(a,b,i/24),back));
      shape(pts,color,edge,w);
    }
    const canvas=segment(W(.46,.01),W(.46,1.09),'#fffacc','#ffdfa0','#fff2c1','#d79752');
    skin(0,1,0,1,canvas,dark,3.2);
    skin(0,1,.84,1,'#daa35f','#653827',1.3);
    skin(.03,.18,0,1,'#ed5924');
    skin(.06,.117,0,1,'#9d231a');
    skin(.8,1,0,1,segment(W(.8,.05),W(.86,1),'#ff9b23','#fc4920','#bc1520'));
    skin(.71,.79,0,1,ink);
    skin(.722,.733,0,1,gold);
    skin(.67,.695,0,1,red);
    skin(.125,.9,.74,.79,'#ba3d1d');
    skin(.174,.92,.12,.154,'#ff932e');
    skin(0,1,0,.075,'#a43913','#6f2918',1);
    skin(.05,.99,.008,.038,'#ffdb70');
    for(let i=1;i<=16;i++){
      const u=i/17;
      const rib=[W(u,.09),W(u,.49),W(u,.98)];
      wire(rib,'#773a254a',1.65);
      wire([W(u+.007,.11),W(u+.007,.48),W(u+.007,.98)],'#fff8c195',1.25);
    }
    wire([W(.31,.81),W(.76,.81),W(.92,.81),W(.92,.99)],'#532332',1.4);
    for(let j=0;j<=2;j++)wire([W(.39+j*.235,.8),W(.39+j*.235,.91)],dark,2.7);
    // A sun with a split plume is painted on the linen on both wings.
    const disk=(r,col)=>{
      const pts=[];
      for(let j=0;j<32;j++)pts.push(W(.547+cos(j*TAU/32)*r,.447+sin(j*TAU/32)*r*3.2));
      shape(pts,col);
    };
    disk(.091,ink);disk(.081,'#ffe286');disk(.065,'#ed3c18');
    shape([W(.444,.39),W(.548,.41),W(.639,.25),W(.571,.47),W(.526,.53)],cream);
    const [tx,ty]=P(...W(.983,.4));
    glow(tx,ty,23,s<0?'#ff2500de':'#28ffcbcb',s<0?'#ff1c0000':'#24efce00');
    dot(tx,ty,3,s<0?'#fffbb7':'#cdffff');spark(tx,ty,7);
    // Vortices follow the tips, opening outwards in the chase camera.
    for(let k=0;k<2;k++){
      let prev;
      for(let j=0;j<15;j++){
        const a=j/14;
        const here=P(s*(6.71+sin(a*4)*.12),.46-a*.54+sin(a*4+time*4)*a*.16,
          -.09-a*(4.8+2*k));
        if(prev)line([...prev,...here],'rgba(255,243,184,'+((1-a)*.46)+')',2.5-k);
        prev=here;
      }
    }
  }
  for(let s of sides)wing(s);
  for(let s of sides){
    const wires=[[s*4.73,.32,1.43],[s*4.85,.285,-.35]];
    for(let tip of wires){
      wire([[0,1.1,1.1],tip],'#311e28',2.45);
      wire([[0,1.12,1.1],[tip[0],tip[1]+.03,tip[2]]],'#ffd581',.9);
      dot(...P(...tip),2.15,'#57262b');
    }
  }
  // Fuselage cross sections. Layered strakes wrap the red lacquer and taper
  // to a brass collar at the rudder post.
  const hull=[[3.44,.27,.22],[3.22,.47,.22],[2.95,.61,.18],[2.63,.664,.16],
    [2.4,.67,.14],[2,.658,.1],[1.3,.638,.07],[.5,.62,.04],[-.3,.58,.032],
    [-.92,.524,.04],[-1.56,.461,.043],[-2.85,.311,.04],[-3.95,.198,.077],[-4.34,.13,.1]];
  function H(i,a){
    const [z,r,y]=hull[i];return [r*sin(a),y+r*cos(a),z];
  }
  function body(a,b,colors){
    const sideR=-bank-.22*yaw;
    const around=(i,j)=>H(i,sideR+mix(-1.82,1.82,j/20));
    const outline=[];
    for(let i=a;i<=b;i++)outline.push(around(i,0));
    for(let j=1;j<=20;j++)outline.push(around(b,j));
    for(let i=b;i>=a;i--)outline.push(around(i,20));
    for(let j=19;j>=0;j--)outline.push(around(a,j));
    shape(outline,segment(around(a,1),around(a,19),...colors),dark,1.9);
    for(let k of [-1,1]){
      const stripe=[];
      for(let i=a;i<=b;i++)stripe.push(H(i,k*1.14));
      wire(stripe,'#ffb943',2);
    }
  }
  const metal=['#27192b','#876644','#ffdd83','#c08540','#432437'];
  body(0,4,metal);
  body(1,3,['#110e21','#3f3243','#84705a','#281f27']);
  body(4,13,['#6c1821','#ec3517','#ff8027','#fd471c','#841821']);
  for(let i of [4,5,10,12]){
    const nodes=[];
    for(let j=-9;j<=9;j++)nodes.push(H(i,j*.16-bank));
    wire(nodes,i===10?cream:gold,i===10?4:1.5);
  }
  for(let s of sides){
    wire([[s*.5,.3,1.53],[0,1.15,1.1],[s*.49,.31,.85]],dark,3.4);
  }
  // Windscreen, cockpit coaming, leather helmet, goggles strap and scarf.
  const [px,py]=P(0,.63,.22);
  c.save();c.translate(px,py);c.rotate(bank);c.scale(size/40,size/40);
  oval(0,-7,21,20,vertical(-30,13,'#d3ffff','#4394a5','#133047'),dark,2.3);
  arcGlass();
  function arcGlass(){
    c.beginPath();c.arc(0,-5,19,3.6,5.79);paint(null,'#fffdd4',2);
  }
  oval(0,8,21,17,'#241928',gold,3);
  oval(0,0,14,16,gradient(-14,0,14,0,'#331f28','#ac5a2b','#6e341c','#3a2020'),dark,1.7);
  line([-13,-3,0,-.2,13,-3],'#301720',4.3);
  for(let i of [-13,13])oval(i,1,3,6,'#b26630','#f3b64f',1.1);
  line([0,-14,0,11],'#e59847',1.1);
  oval(0,13,14,5,'#d32114','#612122',1.1);
  c.restore();
  for(let s of sides){
    const T=(x,z)=>[x*s,.16+x*.056,z];
    shape([T(.06,-3.06),T(1.98,-3.55),T(2.2,-3.8),T(2.18,-4.24),T(2,-4.39),T(.1,-4.55)],
      segment(T(.4,-3.1),T(.6,-4.55),'#ffbc42','#ff5a1c','#b81c22'),dark,2.6);
    shape([T(.38,-3.23),T(1.41,-3.57),T(1.65,-4.32),T(.53,-4.4)],cream);
    shape([T(1.57,-3.59),T(1.79,-3.64),T(1.98,-4.3),T(1.77,-4.3)],ink);
    wire([T(.25,-4.17),T(2.15,-4.08)],'#7c2823',1.2);
    wire([T(.35,-3.29),T(1.97,-3.67)],gold,1.6);
  }
  for(let s of sides){
    shape([[s*.115,.14,-2.49],[s*.085,1.59,-3.72],[s*.068,1.68,-4.15],
      [s*.06,1.48,-4.4],[s*.06,.15,-4.56]],s===sides[0]?'#9e1f1b':red,dark,2);
    shape([[s*.094,1.13,-3.4],[s*.084,1.51,-3.78],[s*.08,1.53,-4.26],[s*.07,1.25,-4.37]],cream);
    wire([[s*.1,.99,-3.3],[s*.07,1.13,-4.39]],ink,2.5);
  }
  wire([[0,.3,-2.65],[0,1.58,-3.72],[0,1.66,-4.15]],gold,2.3);
  dot(...P(0,.19,-4.45),4.5,dark,gold,1.6);
  // Two moving ends of a vermilion scarf stream past the pilot's shoulder.
  for(let j=0;j<2;j++){
    let ribbon=[];
    for(let i=0;i<=16;i++){
      const u=i/16;
      ribbon.push([u*(1.6+j*.41)+u*.15*sin(u*7+time*6),
        .61+u*(.5+sin(time*7+u*8+j)*.14),-.31-u*(2.7+j*.16)]);
    }
    const tail=ribbon.map(([x,y,z])=>[x,y-.14,z-.15]).reverse();
    shape(ribbon.concat(tail),j?'#ff4520':'#ae1b19','#711518',.8);
    wire(ribbon,'#ffb834',1.35);
  }
  c.restore();
}
