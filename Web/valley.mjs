export const jobs=['Cleave','Longshot','Starfire','Flurry','Radiance'];
export const plots=Array.from({length:36},(_,i)=>({x:(i%2?1:-1)*(12+Math.floor(i/12)*6),z:Math.floor(i%12/2)*7+4}));
export const homes=[[-13,-10],[12,-12],[-19,-18],[19,-22],[-12,-26],[12,-32],[-25,-9],[48,8],[53,17],[61,12],[-48,40],[-55,46],[-61,40]];
export const bridges=[-60,0,60];
let seed=17;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
export const nodes=[{x:-4,z:10,k:0},{x:4,z:10,k:1},{x:-8,z:4,k:0},{x:8,z:3,k:1}];
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
for(let i=0;i<740;i++){
 const n={x:random()*248-124,z:random()*248-124,k:random()<.24?1:0};
 if(Math.abs(n.x)<5||Math.abs(n.x-34)<8||Math.abs(n.z)<4||Math.abs(n.x)<30&&Math.abs(n.z)<46||nodes.some(a=>dist(n,a)<4)||homes.some(([x,z])=>dist(n,{x,z})<6))continue;
 nodes.push(n)
}
const blocks=[...homes.map(([x,z])=>({x,z,r:2.95})),{x:-8,z:-4,r:2.9},...nodes.map(n=>({...n,r:n.k?1.1:.75}))];
export function clear(x,z,built){
 if(Math.max(Math.abs(x),Math.abs(z))>126||Math.abs(x-34)<5.4&&!bridges.some(b=>Math.abs(z-b)<3.6))return false;
 for(const b of blocks)if(Math.abs(x-b.x)<b.r&&Math.hypot(z-b.z,x-b.x)<b.r)return false;
 for(let i=0;i<built;i++)if(dist(plots[i],{x,z})<2.95)return false;
 return true
}
export function fresh(save={}){
 const bank={wood:0,stone:0,built:0,kills:0};
 for(const key in bank)if(Number.isSafeInteger(save[key])&&save[key]>=0)bank[key]=Math.min(save[key],key==='built'?plots.length:999999);
 const mobs=[[0,-3],[6,-9],[-3,-12],[0,-23],[1,-38],[21,0],[47,0],[-26,0],[-38,5],[63,0],[75,0],[0,52],[0,65],[0,-57],[0,-72],[0,-90]].map(([x,z],i)=>({x,z,sx:x,sz:z,hp:i===4?30:7,max:i===4?30:7,cd:0}));
 return {bank,mobs,players:[],time:0}
}
export function join(s,id){
 let x=0,z=12;
 for(let i=0;i<1800;i++){
  const r=3.2*Math.sqrt(i);
  x=Math.cos(i*2.4)*r;z=12+Math.sin(i*2.4)*r;
  if(z<7||x>27)continue;
  if(clear(x,z,s.bank.built)&&!plots.some(p=>dist({x,z},p)<3)&&s.players.every(p=>dist(p,{x,z})>1.25))break
 }
 const p={id,x,z,hp:100,job:id%5,dx:0,dz:0,yaw:Math.PI,cd:0,hit:0,skill:0,info:'',until:0};
 s.players.push(p);return p
}
export function donate(s,k){
 const b=s.bank;
 if(k===2){
  if(b.built>=plots.length)return 'Village complete';
  if(b.wood<3||b.stone<2)return 'Need 3 wood and 2 stone';
  if(s.players.some(p=>dist(p,plots[b.built])<3))return 'Clear the building plot';
  b.wood-=3;b.stone-=2;b.built++;return 'Cottage raised!'
 }
 if(k===0||k===1){const key=k?'stone':'wood';b[key]=Math.min(9999,b[key]+1);return k?'+1 stone':'+1 timber'}
}
export function nearest(p,list,range=Infinity){
 let a;for(const n of list){const d=dist(p,n);if(d<range){a=n;range=d}}return a
}
export function input(s,p,m){
 if(!m||typeof m!=='object')return;
 if(Number.isFinite(m.x)&&Number.isFinite(m.z)){
  const l=Math.max(1,Math.hypot(m.x,m.z));p.dx=m.x/l;p.dz=m.z/l;p.stop=s.time+.5;p.run=!!m.run
 }
 if(Number.isInteger(m.job)&&jobs[m.job])p.job=m.job;
 if(!['fight','gather','build'].includes(m.a)||p.cd>0)return;
 p.tx=p.tz=null;p.cd=.28;p.until=s.time+1.4;
 if(m.a==='build'){p.info=donate(s,2);return}
 if(m.a==='gather'){
  const n=nearest(p,nodes,3.3);
  p.info=n?donate(s,n.k):'Move closer to a tree or rock';
  if(n){p.yaw=Math.atan2(n.x-p.x,n.z-p.z);p.skill++;p.cd=.45}
  return
 }
 const j=p.job,reach=[4,16,12,3.6,8][j];
 p.cd=[.56,.55,.7,.25,.82][j];p.skill++;
 const enemies=s.mobs.filter(n=>n.hp>0),target=nearest(p,enemies,reach);
 if(j===4)for(const ally of s.players)if(dist(p,ally)<9)ally.hp=Math.min(100,ally.hp+12);
 if(!target){p.info=j===4?'Nearby allies healed':'No foe in range';return}
 p.yaw=Math.atan2(target.x-p.x,target.z-p.z);
 p.info=jobs[j];p.tx=target.x;p.tz=target.z;
 for(const n of enemies){
  if(n!==target&&!(j===0&&dist(n,p)<4)&&!(j===2&&dist(n,target)<3))continue;
  n.hp-= [4,3,4,2,2][j];n.hit=.2;
  if(n.hp<=0){s.bank.kills++;s.bank.wood++;s.bank.stone++;n.cd=24;p.info='Defeated! +1 timber & stone'}
 }
}
export function step(s,dt){
 s.time+=dt;
 for(const p of s.players){
  p.cd-=dt;p.hit-=dt;
  if(s.time>p.stop)p.dx=p.dz=0;
  if(s.time>p.until)p.info='';
  const v=dt*(p.run?10:6),x=p.x+p.dx*v,z=p.z+p.dz*v;
  if(p.dx||p.dz){
   p.yaw=Math.atan2(p.dx,p.dz);
   if(clear(x,p.z,s.bank.built))p.x=x;
   if(clear(p.x,z,s.bank.built))p.z=z;
  }
 }
 for(const n of s.mobs){
  n.cd-=dt;n.hit=(n.hit||0)-dt;
  if(n.hp<=0){if(n.cd<=0){n.hp=n.max;n.x=n.sx;n.z=n.sz}continue}
  const p=nearest(n,s.players,9);
  if(p&&dist(p,n)<1.6){
   if(n.cd<=0){p.hp-=n.max>10?22:9;p.hit=.26;n.cd=1.2;
    if(p.hp<=0){p.x=0;p.z=12;p.hp=100;p.info='Revived at the green';p.until=s.time+2}
   }
  }else{
   const dest=p||{x:n.sx,z:n.sz},d=dist(dest,n);
   if(d>.2){const x=n.x+(dest.x-n.x)*dt*2.4/d,z=n.z+(dest.z-n.z)*dt*2.4/d;
    if(clear(x,z,s.bank.built)){n.x=x;n.z=z}}
  }
 }
}
