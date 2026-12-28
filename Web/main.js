import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const $=s=>document.querySelector(s), canvas=$('canvas'),role=$('select');
const icons=[
'<path fill="#9f5333" d="M4 15L23 4L35 12L16 31L4 28Z"/><path fill="#ffd57e" d="M4 15Q20 11 16 31Q1 35 4 15Z"/><path d="M9 20l2 5M18 17L31 8"/>',
'<path fill="#8491ac" d="M2 24L9 10L23 6L34 17L29 30L13 32Z"/><path fill="#d6dfed" d="M2 24L9 10L23 6L19 20L13 32Z"/><path d="M19 20l15-3"/>',
'<path fill="#ffdc8a" d="M6 15L18 5L30 15V32H6Z"/><path fill="#c34b34" d="M1 17L18 2L35 17L31 21L18 10L5 21Z"/><path fill="#78432b" d="M14 32V21H22V32Z"/>',
'<path fill="#ae6737" d="M4 30L24 3L28 7L9 34Z"/><path fill="#bccedf" d="M11 4L32 14L27 26L16 22L18 15L8 9Z"/>',
'<path fill="#b86431" d="M5 30L24 4L28 8L10 34Z"/><path fill="#aac8d4" d="M2 6Q28 0 33 31L22 17L16 14Z"/>'];
const icon=i=>'<svg viewBox="0 0 36 36" stroke="#503024" stroke-width="2" stroke-linejoin="round" fill="none">'+icons[i]+'</svg>';

import {fresh,join,input,step,jobs,nodes,homes,bridges,plots,nearest,dist} from './valley.mjs';
const scene=new T.Scene(),cam=new T.PerspectiveCamera(51,innerWidth/innerHeight,.12,280);
const renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.45));
scene.background=new T.Color(0x94ddfa);scene.fog=new T.FogExp2(0xb3e6fa,.011);
scene.add(new T.HemisphereLight(0xfff7ed,0xceacd7,1.82));
const sun=new T.DirectionalLight(0xffedcb,2.25);sun.position.set(-6,10,4);scene.add(sun);
let seed=312;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const world=new T.Group();scene.add(world);
function group(p,x,y,z){const a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
const mats=new Map();
function shape(p,g,c,x,y,z){
 if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));
 const a=new T.Mesh(g,mats.get(c));a.position.set(x,y,z);p.add(a);return a
}
function box(p,c,x,y,z,w,h,d){return shape(p,new T.BoxGeometry(w,h,d),c,x,y,z)}
function cone(p,c,x,y,z,r,h,b=0,n=8){return shape(p,new T.CylinderGeometry(b,r,h,n),c,x,y,z)}
function gem(p,c,x,y,z,r,h=r,d=r){
 const a=shape(p,new T.DodecahedronGeometry(1),c,x,y,z);a.scale.set(r,h,d);return a
}
function shade(p,x,z,r){return cone(p,0x77a454,x+.15,.013,z,r,.02,r,12)}
// Merge the static landscape into one draw per palette color.
function batch(p){
 p.updateWorldMatrix(true,true);const inv=p.matrixWorld.clone().invert(),bins=new Map();
 p.traverse(a=>{if(!a.isMesh)return;
 const g=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone();
 g.applyMatrix4(inv.clone().multiply(a.matrixWorld));g.deleteAttribute('uv');
 if(!bins.has(a.material))bins.set(a.material,[]);bins.get(a.material).push(g)});
 p.clear();for(const [m,gs] of bins)p.add(new T.Mesh(mergeGeometries(gs),m))
}

const tau=Math.PI*2;
box(world,0x98ce56,-49,-.6,0,156,1.2,254);
box(world,0xaacf53,83,-.6,0,88,1.2,254);
box(world,0x42b8ce,0,-1.1,0,420,1.32,420);
for(const x of [29,39]){
 box(world,0xffdc8e,x,-.35,0,1.7,.45,254);
 box(world,0xa3f8f4,x+(x===29?1:-1),-.42,0,1,.09,254)
}
for(let i=0;i<160;i++)box(world,0xa0eee9,34+rand()*7-3.5,-.42,rand()*250-125,.09,.04,.5+rand()*2);
for(const z of bridges){
 box(world,0xedc67d,-49,.002,z,156,.018,5);
 box(world,0xedc67d,83,.002,z,88,.018,5);
 for(let i=-9;i<=9;i++)box(world,i%2?0xb77643:0xcb904c,34+i*.62,-.08,z,.6,.26,8);
 for(const k of [-1,1]){
  box(world,0x854332,34,.81,z+k*4,12,.18,.18);
  for(let i=-2;i<=2;i++)box(world,0x6e382b,34+i*2.8,.5,z+k*4,.32,1.4,.32)
 }
}
box(world,0xf3ce82,0,.009,0,4,.02,254);
cone(world,0xe9bc73,0,.02,0,6,.014,6,32);
for(let i=0;i<130;i++){
 let a=rand()*tau,r=145+rand()*48,h=15+rand()*43;
 const x=Math.cos(a)*r,z=Math.sin(a)*r;
 cone(world,0x657ea1,x,h/2-2,z,16,h,0,6);
 cone(world,0xf1f6ff,x,h*.86-1.8,z,4.65,h*.28,0,6);
}
for(let i=0;i<45;i++){
 let a=rand()*tau,x=Math.sin(a)*95,z=Math.cos(a)*95,y=14+rand()*23;
 for(let j=0;j<4;j++)gem(world,0xfffafa,x+j*4,y,z,5,1+rand()*3,3)
}
for(const {x,z,k} of nodes){
 const s=.85+rand()*.7;
 shade(world,x,z,k?1.48:1.95*s);
 if(k){gem(world,0x788397,x,.65,z,1.35,1.15,1.1);gem(world,0xa8b3c4,x-.85,.36,z+.55,.84,.65,.64);
 for(let j=0;j<3;j++)cone(world,0x65edfa,x+j*.34-.45,1.48-j*.14,z,.22,.72,0,5);continue}
 cone(world,0x845338,x,1.35*s,z,.36*s,2.7*s,.23*s,6);
 if(rand()<.56){
 for(let j=0;j<3;j++)cone(world,[0x17624a,0x278457,0x63b83c][j],x,(2.45+j*1.1)*s,z,(1.88-j*.36)*s,3*s,0,8)
 }else{
 const gold=rand()<.27;
 gem(world,gold?0xe78624:0x478e39,x,3.2*s,z,2.14*s,1.8*s,2*s);
 gem(world,gold?0xffc132:0x82bd29,x-.5,4.22*s,z+.2,1.6*s,1.45*s,1.52*s)
 }
}
for(let i=0;i<1600;i++){
 const x=(rand()-.5)*(i<700?56:242),z=(rand()-.5)*(i<700?60:242);
 if(Math.abs(x)<2||Math.abs(x-34)<6||bridges.some(b=>Math.abs(z-b)<2.6))continue;
 if(i%4===0)gem(world,0x61a536,x,.13,z,.6,.45,.46);
 else{
  box(world,0x548c27,x,.16,z,.05,.33,.06);
  gem(world,[0xffc237,0xfff9dc,0xff6937,0xeb95fe,0x81bc2c][i%5],x,.36,z,.145,.13,.13)
 }
}
const mill=group(world,-8,0,-4);
mill.scale.setScalar(2);shade(mill,0,0,1.72);cone(mill,0xffedbd,0,1.7,0,1.48,3.4,1,12);
cone(mill,0xa53b28,0,4.13,0,1.62,1.7,0,12);
cone(mill,0xe56032,0,4.5,0,1,1.15,0,12);
for(const y of [.24,2.6,3.38])cone(mill,0x76412c,0,y,0,1.58-y*.14,.14,1.58-y*.14,12);
box(mill,0x79442f,0,.72,1.32,.82,1.44,.23);gem(mill,0xffb532,.23,.65,1.46,.09);
const sails=group(scene,-8,6.56,-.82);
for(let i=0;i<4;i++){
 const a=group(sails,0,0,0);a.rotation.z=i*tau/4;
 box(a,0x704331,0,1.28,0,.12,2.65,.15);box(a,0xffedbe,.33,1.68,0,.57,1.76,.08);
 for(let j=0;j<5;j++)box(a,0xb86d3a,.31,.87+j*.4,.06,.64,.046,.04)
}
gem(sails,0xf59b30,0,0,.16,.29);batch(sails);sails.scale.setScalar(2);

const roofs=[0xcd4229,0x176780,0xdb6328,0x735095];
function house(parent,x,z,i){
 const p=group(parent,x,0,z);p.rotation.y=x<0?.4:-.4;
 shade(p,0,0,3.16);
 box(p,0xffdb92,0,1.59,0,4.25,3.2,4);
 for(const side of [-1,1]){
  for(const a of [-1,1])box(p,0x7d4025,side*2,1.65,a*2,.25,3.35,.22);
  for(const y of [.25,2.86])box(p,0x804531,0,y,side*2,4.36,.2,.24);
  box(p,roofs[i%4],side*1.3,4,0,3.48,.38,5.05).rotation.z=-side*.68;
  for(let j=0;j<3;j++)box(p,0x783820,side*.88*j,4.98-j*.69,2.44,.26,.3,.26);
  box(p,0x824025,side*2.15,1.64,0,.12,1.53,1.42);
  box(p,0xffc84a,side*2.23,1.64,0,.13,1.2,1.13)
 }
 for(let j=0;j<7;j++)box(p,0xffdc92,0,3.2+.24*j,0,4.12-j*.57,.28,4.12);
 box(p,0x663621,-.64,1.12,2.06,1.34,2.25,.24);
 gem(p,0xffcf48,-.29,1.08,2.23,.11);
 box(p,0x603829,1,1.72,2.08,1.04,1.33,.17);
 box(p,0xffc250,1,1.72,2.2,.83,1.11,.13);
 box(p,0x6c4130,1,1.72,2.29,.09,1.15,.05);
 box(p,0x884a35,1.12,4.59,-.94,.67,2.32,.73);
 if(parent===scene)batch(p)
}
homes.forEach(([x,z],i)=>house(world,x,z,i));
for(let i=-2;i<=2;i++){
 const x=i*10,h=i===0?28:18;
 cone(world,0xc5b9ab,x,h/2,-132,4,h,3.6,10);
 cone(world,0x35628b,x,h+4,-132,4.6,9,0,10);
 box(world,0xd75438,x+1.4,h+8,-132,3,1.5,.12);
 box(world,0xcaba9f,x,5,-132,11,10,4)
}
for(const k of [-1,1])for(let i=0;i<7;i++){
 const z=1-i*7,x=k*5.9;
 box(world,0x7b4932,x,1.85,z,.16,3.7,.16);
 box(world,0x834326,x+k*.63,3.37,z,1.53,.11,.12);
 box(world,k===1?0x276d91:0xc23b2c,x+k*.72,2.48,z,1.14,1.7,.09);
 box(world,0xffce61,x+k*.72,2.5,z+.07,.47,.47,.05).rotation.z=.785;
 gem(world,0xffd360,x,3.8,z,.2)
}
batch(world);

const colors=[0xd5452b,0x198462,0x5147ae,0x7c3262,0xffdd9c];
function avatar(job){
 const p=new T.Group(),body=group(p,0,0,0),c=colors[job];
 for(const k of [-1,1]){
  gem(body,c,k*.39,1,0,.235,.235,.27);
  gem(body,0x632f23,k*.42,.79,.08,.14,.21,.15)
 }
 cone(body,c,0,.76,0,.5,.85,.31);
 cone(body,0xffac34,0,.68,0,.46,.095,.46);
 gem(body,0xffd59b,0,1.49,0,.53,.51,.49);
 gem(body,0x602b21,0,1.54,-.14,.58,.56,.5);
 for(const k of [-1,1])gem(body,0x302037,k*.18,1.48,.425,.055,.116,.06);
 cone(body,0xe94b2a,0,1.14,0,.49,.17,.46);
 box(body,c,0,.94,-.39,.69,1.06,.12).rotation.x=.25;
 if(job===2){
  cone(body,c,0,1.86,0,.85,.14,.8);cone(body,c,0,2.28,0,.65,.89,.08);
  cone(body,0xffbc17,0,2.02,0,.62,.16,.53);
 }else{
  gem(body,c,0,1.86,-.04,.65,.41,.58);
  cone(body,0xffb731,0,1.87,0,.66,.1,.66)
 }
 const staff=job===2||job===4;
 box(body,staff?0x633c28:0xd9edf4,.57,.96,.18,.092,staff?1.88:1.28,.14).rotation.x=.18;
 if(staff)gem(body,0xffc527,.57,1.92,.36,.2,.31,.2);
 else box(body,0xffb51d,.57,.8,.17,.43,.1,.18);
 batch(body);return p
}
const models=colors.map((_,i)=>avatar(i));
const actors=new Map(),enemies=[];
const pools=new Map();
function instance(mesh){
 let pool=pools.get(mesh.geometry);
 if(!pool){
  pool=new T.InstancedMesh(mesh.geometry,mesh.material,280);
  pool.frustumCulled=false;pool.count=0;scene.add(pool);pools.set(mesh.geometry,pool)
 }
 pool.setMatrixAt(pool.count++,mesh.matrixWorld)
}
const marker=cone(scene,0xffcf33,0,0,0,0,.44,.45,4);
marker.material=new T.MeshBasicMaterial({color:0xffd337,depthTest:false,transparent:true});
marker.renderOrder=10;

const blobs=new T.MeshBasicMaterial({color:0x263029,transparent:true,opacity:.23,depthWrite:false});
const shadowShape=new T.CircleGeometry(.66,14);shadowShape.rotateX(-Math.PI/2);
const footShape=new T.BoxGeometry(.27,.42,.36),leather=new T.MeshLambertMaterial({color:0x462c27});
function player(p){
 let a=actors.get(p.id);
 if(!a){
  const g=group(scene,p.x,0,p.z);
  const feet=[-1,1].map(k=>{const f=new T.Mesh(footShape,leather);g.add(f);f.position.set(k*.195,.24,0);return f});
  const shade=new T.Mesh(shadowShape,blobs);g.add(shade);shade.position.y=.07;
  actors.set(p.id,a={g,feet,skill:p.skill})
 }
 if(a.job!==p.job){
  if(a.model)a.g.remove(a.model);
  a.model=models[p.job].clone();a.g.add(a.model);a.job=p.job
 }
 return a
}
function slime(n){
 const g=group(scene,n.x,0,n.z),b=group(g,0,0,0);
 gem(b,n.max>10?0x9f214b:0x8446c3,0,.68,0,1,.85,1);
 for(let k of [-1,1]){
  gem(b,0xffee94,k*.32,.81,.78,.13,.18,.13);
  cone(b,0xffbe39,k*.5,1.42,0,.23,.71)
 }
 if(n.max>10)b.scale.setScalar(1.85);batch(b);
 const bar=group(g,0,n.max>10?3.8:2.2,0);
 box(bar,0x492135,0,0,0,1.68,.21,.045);
 const fill=box(bar,0xff5351,0,0,.035,1.56,.12,.05);
 return {g,b,bar,fill}
}
const ring=new T.Mesh(new T.RingGeometry(.83,.92,32),new T.MeshBasicMaterial({color:0xfff2aa,side:T.DoubleSide}));scene.add(ring);ring.rotation.x=-Math.PI/2;
const burst=new T.Mesh(new T.TorusGeometry(1,.045,6,28),new T.MeshBasicMaterial({color:0xffdf66}));scene.add(burst);burst.rotation.x=Math.PI/2;
const local=location.hostname==='127.0.0.1'&&['17632','17633'].includes(location.port);
let me=1,state=fresh(),socket,online=false,placed=0,angle=0,zoom=1,fx=-1;
const keys=new Set(),stick={x:0,z:0};let pointer,drag,held;
const net=$('#net'),hint=$('#hint'),task=$('#task');
let cls=2;
try{cls=Number(localStorage.valeClass??2);if(!jobs[cls])cls=2}catch{}
role.selectedIndex=cls;
function send(m){
 if(local){if(online&&socket.readyState===1)socket.send(JSON.stringify(m))}
 else input(state,state.players[0],m)
}
function connect(){
 net.textContent='Connecting…';
 socket=new WebSocket('ws://'+location.host+'/play');
 socket.onmessage=e=>{
  const msg=JSON.parse(e.data);
  if(msg.id){me=msg.id;online=true;send({job:cls});return}
  msg.players=msg.players.map(([id,x,z,yaw,job,hp,skill,hit,info,tx,tz])=>({id,x,z,yaw,job,hp,skill,hit,info,tx,tz}));
  state=msg
 };
 socket.onclose=()=>{online=false;net.textContent='Reconnecting…';setTimeout(connect,1800)}
}
if(local)connect();
else{
 try{state=fresh(JSON.parse(localStorage.valeBank||localStorage.hearthvale||'{}'))}catch{}
 join(state,me).job=cls;
 net.textContent='Solo adventure'
}
role.onchange=()=>{cls=role.selectedIndex;send({job:cls});role.blur();try{localStorage.valeClass=cls}catch{}};
function vector(){
 let x=Number(keys.has('d'))-Number(keys.has('a'))+stick.x;
 let z=Number(keys.has('s'))-Number(keys.has('w'))+stick.z;
 return {x:x*Math.cos(angle)+z*Math.sin(angle),z:z*Math.cos(angle)-x*Math.sin(angle),run:keys.has('shift')||Math.hypot(stick.x,stick.z)>.85}
}
function controls(){
 const a=held||(keys.has(' ')?'fight':keys.has('e')?'gather':undefined);
 send({...vector(),a})
}
setInterval(controls,80);
onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target===role||e.repeat)return;
 const k=e.key.toLowerCase();
 if([' ','w','a','s','d','e','b'].includes(k))e.preventDefault();
 keys.add(k);
 if(k==='b')send({a:'build'});
 if(/^[1-5]$/.test(k)){role.selectedIndex=+k-1;role.onchange()}
 controls()
};
onkeyup=e=>{keys.delete(e.key.toLowerCase());controls()};
onblur=()=>{keys.clear();held=drag=pointer=null;stick.x=stick.z=0;controls()};
scene.children.filter(o=>o.isLight).forEach(l=>l.layers.enable(1));
const actions=['fight','gather','build'];
['Attack','Gather','Build'].forEach((label,i)=>{
 const b=document.createElement('button');
 b.innerHTML=icon([3,4,2][i])+label+'<kbd>'+['Space','E','B'][i]+'</kbd>';
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(i<2)held=actions[i];send({a:actions[i]})};
 b.onlostpointercapture=b.onpointerup=()=>{held=null};
 b.onclick=e=>{if(!e.detail)send({a:actions[i]});b.blur()};
 $('footer').append(b)
});
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);
 if(e.pointerType==='touch'&&e.clientX<innerWidth*.49)pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
 else drag={id:e.pointerId,x:e.clientX}
};
canvas.onpointerup=canvas.onpointercancel=e=>{
 if(pointer?.id===e.pointerId){pointer=null;stick.x=stick.z=0;controls()}
 if(drag?.id===e.pointerId)drag=null
};
canvas.onpointermove=e=>{
 if(pointer?.id===e.pointerId){stick.x=(e.clientX-pointer.x)/52;stick.z=(e.clientY-pointer.y)/52}
 if(drag?.id===e.pointerId){angle-=(e.clientX-drag.x)*.007;drag.x=e.clientX}
};
canvas.onwheel=e=>zoom=T.MathUtils.clamp(zoom+e.deltaY*.0009,.55,2.45);
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)};onresize();
let hudKey='',bankKey='',prev=0;
function update(p){
 const b=state.bank,str=JSON.stringify(b);
 if(bankKey!==str){
  bankKey=str;
  $('aside').innerHTML=[b.wood,b.stone,b.built+'/36'].map((v,i)=>'<span>'+icon(i)+v+'</span>').join('');
  if(!local)try{localStorage.valeBank=str}catch{}
 }
 if(local&&online)net.textContent='Co-op  •  '+state.players.length+' online';
 $('#health').style.width=p.hp+'%';
 const n=nearest(p,nodes,3.3),foe=nearest(p,state.mobs.filter(q=>q.hp>0),[4,16,12,3.6,8][p.job]);
 const target=nearest(p,state.mobs.filter(q=>q.hp>0));
 const msg=p.info||(foe?jobs[p.job]+'  ·  '+Math.ceil(dist(foe,p))+' m':n?(n.k?'Mine crystal stone':'Chop timber'):'Cottage  ·  3 timber + 2 stone');
 if(msg!==hudKey){hint.textContent=msg;hudKey=msg}
 task.textContent=(b.kills<5?'Defeat slimes   '+b.kills+' / 5':b.built<3?'Raise cottages   '+b.built+' / 3':'Valley guard   ·   '+b.kills+' slain')+(target?'     ◆   '+Math.round(dist(p,target))+' m':'');
}
function render(t){
 requestAnimationFrame(render);
 if(t-prev<16)return;
 const dt=Math.min(.1,(t-prev)*.001);prev=t;
 if(!local)step(state,dt);
 const p=state.players.find(x=>x.id===me);if(!p)return;
 while(placed<state.bank.built){const n=plots[placed++];house(scene,n.x,n.z,placed)}
 for(const [id,a] of actors)if(!state.players.some(v=>v.id===id)){scene.remove(a.g);actors.delete(id)}
 for(const pool of pools.values())pool.count=0;
 for(const o of state.players){
  const a=player(o),g=a.g;
  g.visible=o.id===me;
  const moving=Math.hypot(o.x-g.position.x,o.z-g.position.z)>.04;
  g.position.lerp(new T.Vector3(o.x,0,o.z),1-Math.exp(-dt*(local?13:25)));g.rotation.y=o.yaw;
  const walk=moving?Math.sin(t*.015):0;
  a.feet.forEach((f,i)=>{f.position.z=walk*(i?.22:-.22);f.position.y=.24+Math.max(0,f.position.z)*.46});
  a.model.position.y=Math.abs(walk)*.12+Math.sin(t*.004)*.022;
  a.model.rotation.z=o.hit>0?.23:0;
  if(o.skill!==a.skill){a.skill=o.skill;a.swing=t;if(o===p)fx=t}
  a.model.rotation.x=a.swing?Math.max(0,1-(t-a.swing)/280)*.47:0;
 }
 const pos=actors.get(me).g.position;
 for(const o of state.players){
  if(o.id===me||dist(o,p)>82)continue;
  const g=actors.get(o.id).g;
  g.updateMatrixWorld(true);g.traverse(mesh=>{if(mesh.isMesh)instance(mesh)})
 }
 for(const pool of pools.values())pool.instanceMatrix.needsUpdate=true;
 marker.position.set(pos.x,3.18+.115*Math.sin(t*.004),pos.z);
 marker.rotation.y=t*.001;marker.visible=state.players.length>1;
 
 ring.position.set(pos.x,.08,pos.z);
 burst.visible=fx>=0&&t-fx<310;
 if(burst.visible){burst.position.set(p.tx??p.x,.8,p.tz??p.z);burst.scale.setScalar(.4+(t-fx)/120)}
 sails.rotation.z=-t*.00052;
 const d=zoom*(cam.aspect<1?1.32:1.12)*(state.players.length>15?1.37:1);
 cam.position.set(pos.x+Math.sin(angle)*10*d,1.5+5.6*d*d,pos.z+Math.cos(angle)*10*d);
 cam.lookAt(pos.x-Math.sin(angle)*3,1.46,pos.z-Math.cos(angle)*3);
 state.mobs.forEach((n,i)=>{
  const a=enemies[i]??=slime(n);a.g.visible=n.hp>0;
  a.g.position.set(n.x,0,n.z);a.g.rotation.y=Math.atan2(p.x-n.x,p.z-n.z);
  a.b.position.y=Math.abs(Math.sin(t*.004+i))*.39;
  a.b.rotation.z=n.hit>0?.32:0;
  a.fill.scale.x=Math.max(0,n.hp/n.max);a.bar.visible=dist(n,p)<21;
  a.bar.lookAt(cam.position)
 });
 update(p);
 // Composite the controlled avatar over foreground obstructions.
 const self=actors.get(me).g;
 self.visible=false;renderer.autoClear=true;renderer.render(scene,cam);
 self.visible=true;self.traverse(m=>m.layers.set(1));
 cam.layers.set(1);renderer.autoClear=false;renderer.clearDepth();
 const sky=scene.background;scene.background=null;
 renderer.render(scene,cam);scene.background=sky;cam.layers.set(0)
}
requestAnimationFrame(render);
