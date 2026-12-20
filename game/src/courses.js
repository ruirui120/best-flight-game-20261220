import {sin,cos,clamp,mix,hash,abs,atan2} from './brush.js';

// Waypoints are metres east, elevation, metres along the valley. The last two
// gates in each rally line the pilot up with the lights of the same ridge.
const routes=[
  [[0,108,210],[46,118,480],[108,102,824],[58,92,1120],[-45,118,1430],
   [18,132,1750],[139,116,2050],[150,90,2320]],
  [[0,131,196],[-80,147,464],[-150,119,714],[-64,106,971],[69,116,1250],
   [92,157,1484],[-30,137,1760],[-43,113,2013],[116,119,2344],[150,89,2600]],
  [[0,118,180],[74,140,378],[142,161,609],[26,124,884],[-121,130,1111],[-94,91,1350],
   [36,110,1563],[152,151,1780],[50,127,2020],[-64,153,2255],[73,121,2500],[150,86,2775]]
];

export const courses=[
  {name:'Dusk Terraces',difficulty:'Gentle',par:86, fuel:55, radius:24, wind:1.3,
   sky:['#172a58','#635789','#e48792','#ffb073','#ffe298'], sun:.375,
   mist:'#f9a594', shadow:'#273456', grass:'#476939', paddy:'#326f83', step:6,
   dropAfter:[1,4]},
  {name:'Lantern Gorge',difficulty:'Sport',par:91, fuel:56, radius:21, wind:2.4,
   sky:['#12163e','#393679','#915385','#f38172','#ffbd80'],sun:-.31,
   mist:'#cf8299', shadow:'#20244e', grass:'#537862',paddy:'#4586a1', step:8,
   dropAfter:[1,4,6]},
  {name:'Midnight Revel',difficulty:'Expert',par:94,fuel:56,radius:18,wind:3.8,
   sky:['#040d2a','#101e50','#323678','#705696','#e292a7'],sun:.32,
   mist:'#8466a2',shadow:'#151b42',grass:'#285451',paddy:'#306687', step:7,
   dropAfter:[0,3,5,8]},
];

export class FestivalValley {
  constructor(id,seed){
    Object.assign(this,courses[id]);
    this.id=id;this.seed=seed;
    this.gates=routes[id].map(([x,y,z],i,list)=>{
      const prev=list[i-1]||[0,y,0],next=list[i+1]||[150,50,z+450];
      return {x,y,z,yaw:atan2(next[0]-prev[0],next[2]-prev[2]),r:this.radius};
    });
    this.strip={x:150,y:48,z:this.gates.at(-1).z+360,width:54,length:338};
    this.banks=new Map();
    this.pads=this.dropAfter.map(i=>{
      const a=this.gates[i],b=this.gates[i+1];
      const x=mix(a.x,b.x,.69),z=mix(a.z,b.z,.69);
      return {x,z,y:this.height(x,z)+2.5,r:35-3*id,after:i};
    });
  }
  river(z){
    const shift=clamp((z-this.strip.z+680)/480);
    const turns=sin((z-710)*.0083+this.id*.8)*85+sin(z*.0039-1.8)*47;
    return mix(32+turns,-53+sin(z*.005)*33,shift);
  }
  channel(z){return 34+7*sin(z*.012)+4*cos(z*.029)}
  // Each bank is a family of nested contours, sampled by both scenery and
  // collision detection. A bend compresses the steps on its outside edge.
  bank(z,side){
    const key=z*2+(side>0?1:0);
    if(this.banks.has(key))return this.banks.get(key);
    const river=this.river(z),heights=[],edges=[river+side*this.channel(z)];
    let w=0;
    const flat=clamp((z-this.strip.z+540)/238)*clamp((this.strip.z+666-z)/240);
    for(let j=0;j<19;j++){
      const phase=z*(.009+this.id*.0009)+side*1.6+j*.28;
      w+= (31+16*sin(phase)+7*cos(z*.032+side*j*.35)+9*sin(z*.017-side*4+j*.19))*(this.id===1?.87:1);
      const x=edges[0]+side*w;
      edges.push(x);
      const swell=clamp((j-10)/8);
      const y=(j+1)*this.step+swell*(24*sin(z*.011+side*2)+9*sin(.034*z));
      const mid=(x+edges[j])/2;
      const blend=flat*clamp((193-abs(mid-150))/98);
      heights.push(mix(y,48,blend));
    }
    const result={edges,heights};
    if(Number.isInteger(z))this.banks.set(key,result);
    return result;
  }
  height(x,z){
    const s=this.strip;
    if(abs(x-s.x)<71 && z>s.z-110 && z<s.z+s.length+100)return s.y;
    const side=x>this.river(z)?1:-1;
    const {edges,heights}=this.bank(z,side);
    if((x-edges[0])*side<0)return 0;
    const index=heights.findIndex((_,j)=>(x-edges[j+1])*side<0);
    return heights[index<0?heights.length-1:index];
  }
  isAirfield(x,z,margin=0){
    const s=this.strip;
    return abs(x-s.x)<s.width/2+margin && z>=s.z-margin && z<=s.z+s.length+margin;
  }
  thermal(x,z,t){
    const ridge=sin(z*.017+t*.38)*cos(x*.021-t*.46);
    return {east:this.wind*(.58*sin(z*.013)+.55*cos(t*.65+x*.007)),
      lift:this.wind*(ridge+.34*sin(t*1.5+z*.035))};
  }
}
