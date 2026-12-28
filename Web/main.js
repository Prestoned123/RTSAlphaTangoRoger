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
let save={wood:0,stone:0,built:0,job:2};
try{const s=JSON.parse(localStorage.hearthvale);if(['wood','stone','built','job'].every((k,i)=>Number.isInteger(s[k])&&s[k]>=0&&s[k]<[1000,1000,7,5][i]))save=s}catch{}
role.selectedIndex=save.job;
const colors=[0xbc432b,0x198766,0x4855a5,0x673469,0xffebaa];
let toast;
function hud(message){
 $('aside').innerHTML=[save.wood,save.stone,save.built+'/6'].map((n,i)=>'<span title="'+['Timber','Stone','Cottages'][i]+'">'+icon(i)+n+'</span>').join('');
 $('#hint').textContent=message|| (save.built===6?'Seabell Isle is complete!':'Cottage costs 3 timber + 2 stone');
 clearTimeout(toast);if(message)toast=setTimeout(()=>hud(),1550);
 try{localStorage.hearthvale=JSON.stringify(save)}catch{$('#hint').textContent='Session only · Storage unavailable'}
}
const scene=new T.Scene(),cam=new T.OrthographicCamera(-12,12,9,-9,.1,130);
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
scene.background=new T.Color(0x51c5d1);
scene.add(new T.HemisphereLight(0xfff9ed,0xcba7da,1.89));
const sun=new T.DirectionalLight(0xffedcd,2.16);sun.position.set(-6,10,4);scene.add(sun);
let seed=312;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const world=new T.Group();scene.add(world);
function group(p,x,y,z){const a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
const mats=new Map();
function shape(p,g,c,x,y,z){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:1}));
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
cone(world,0x2eabc3,0,-.65,0,65,.2,65,64);
for(const [i,r] of [10.6,10.05,9.65,9.4,9,8.7].entries())
 cone(world,[0x4dd2d2,0x7ee3d2,0xfff7dc,0xffd084,0xffe2a0,0xa8d658][i],0,-.51+i*.09,0,r+.12,.12,r,36);
for(let i=0;i<540;i++){
 const a=rand()*tau,r=10+rand()*23;
 box(world,i%4?0x62d6df:0xc7fff0,Math.cos(a)*r,-.54,Math.sin(a)*r,.14+rand()*.87,.03,.052)
}
for(let i=0;i<30;i++){
 let x=(rand()-.5)*1.2,z=7.8-i*.44;
 cone(world,0xeeca7d,x,.009,z,.93,.015,.93,9)
}
function pine(x,z,s){
 const p=group(world,x,0,z);p.scale.setScalar(s);
 shade(p,.1,0,.86);cone(p,0x855331,0,.6,0,.21,1.2,.15);
 const c=rand()>.5?[0x156356,0x228659,0x62ab42]:[0x266c59,0x479948,0x8ac448];
 c.forEach((v,i)=>cone(p,v,0,1.29+i*.62,0,1.05-i*.19,1.8-i*.18,0,7))
}
for(let i=0;i<26;i++){
 const a=i/26*tau;
 if(Math.sin(a)<.44 && Math.abs(Math.cos(a))>.22)pine(Math.cos(a)*7.44,Math.sin(a)*7.44,.72+rand()*.69)
}
for(let i=0;i<160;i++){
 const a=rand()*tau,r=2+rand()*6.5,x=r*Math.cos(a),z=r*Math.sin(a);
 if(Math.abs(x)<1)continue;
 if(r>7&&i%3===0){shade(world,x,z,.48);gem(world,0x8996a0,x,.21,z,.5,.45,.57);continue}
 if(i%5===0){gem(world,0x69af43,x,.17,z,.45,.39,.37);gem(world,0x90c734,x+.3,.12,z,.36,.27,.28)}
 else {box(world,0x599943,x,.09,z,.045,.19,.05);gem(world,[0xfff4d0,0xffbe21,0xff744a][i%3],x,.23,z,.092)}
}
for(let i=0;i<11;i++)box(world,0xb47142,0,-.05,8+i*.4,2,.15,.37);
for(const z of [8.4,10,11.9])for(const x of [-.94,.94])cone(world,0x81482e,x,-.12,z,.13,1,.13);
const mill=group(world,-1,0,-4.7);
shade(mill,0,0,1.72);cone(mill,0xffedbd,0,1.7,0,1.48,3.4,1,12);
cone(mill,0xa53b28,0,4.13,0,1.62,1.7,0,12);
cone(mill,0xe56032,0,4.5,0,1,1.15,0,12);
for(const y of [.24,2.6,3.38])cone(mill,0x76412c,0,y,0,1.58-y*.14,.14,1.58-y*.14,12);
box(mill,0x79442f,0,.72,1.32,.82,1.44,.23);gem(mill,0xffb532,.23,.65,1.46,.09);
const sails=group(scene,-1,3.28,-3.11);
for(let i=0;i<4;i++){
 const a=group(sails,0,0,0);a.rotation.z=i*tau/4;
 box(a,0x704331,0,1.28,0,.12,2.65,.15);box(a,0xffedbe,.33,1.68,0,.57,1.76,.08);
 for(let j=0;j<5;j++)box(a,0xb86d3a,.31,.87+j*.4,.06,.64,.046,.04)
}
gem(sails,0xf59b30,0,0,.16,.29);batch(sails);
for(let i=0;i<7;i++){
 const x=-4.6+i*1.24;
 box(world,0x805132,x,.44,-2.8,.16,.93,.16);
 if(i!==3&&i!==4)box(world,0xb47942,x+.62,.54,-2.8,1.24,.14,.11)
}
batch(world);
function cottage(i){
 const p=group(scene,(i%2?1:-1)*3.83,0,Math.floor(i/2)*2.84-2.15);
 p.rotation.y=i%2?-.38:.38;
 shade(p,0,0,1.59);box(p,0xffdf9e,0,.75,0,2.16,1.5,1.85);
 for(const x of [-1,1])box(p,0x804832,x,.75,.93,.16,1.5,.15);
 box(p,0x693c2c,-.38,.56,.95,.64,1.12,.1);box(p,0x784c35,.52,.85,.95,.59,.65,.1);box(p,0xffba37,.52,.85,1.02,.44,.5,.08);
 cone(p,[0xc43e24,0x287884,0x925695][Math.floor(i/2)],0,2.01,0,2,1.28,.63,4).rotation.y=Math.PI/4;
 box(p,0x824432,.67,2.29,-.32,.37,1.21,.38);batch(p)
}
for(let i=0;i<save.built;i++)cottage(i);

const hero=group(scene,0,0,1.3);
shade(hero,0,0,.61);
for(const x of [-.19,.19])box(hero,0x503531,x,.19,0,.29,.38,.35);
const coat=cone(hero,0x414588,0,.67,0,.56,.81,.27);
gem(hero,0xffcc8d,0,1.31,0,.58,.57,.55);
for(const x of [-.17,.17])gem(hero,0x432329,x,1.3,.47,.049,.116,.065);
cone(hero,0xe64b26,0,.94,0,.47,.19,.46);
const brim=cone(hero,0x414588,0,1.68,0,.86,.14,.8);
const cap=cone(hero,0x414588,0,2.12,0,.63,.91,.06);
cone(hero,0xffbc17,0,1.81,0,.62,.16,.53);
box(hero,0x74402c,.58,.78,.22,.085,1.56,.085);
gem(hero,0xffbc19,.58,1.66,.22,.18,.24,.18);
function dress(){for(const part of [coat,cap,brim])part.material.color.setHex(colors[save.job])}
dress();hud();
role.onchange=()=>{save.job=role.selectedIndex;dress();hud(role.value+' selected');role.blur()};
let last=-1000;
function act(i){
 const now=performance.now();if(now-last<200)return;last=now;
 if(i===2){
  if(save.built>=6)return hud('All six cottages built');
  if(save.wood<3||save.stone<2)return hud('Gather 3 timber and 2 stone first');
  cottage(save.built++);save.wood-=3;save.stone-=2;
 }else{
  const key=i?'stone':'wood';if(save[key]>=999)return hud('Storehouse full');save[key]++
 }
 hud(['+1 timber','+1 stone','Cottage built!'][i])
}
const keys=['W','S','B'];
['Chop','Mine','Build'].forEach((label,i)=>{
 const b=document.createElement('button');
 b.innerHTML=icon([3,4,2][i])+label+'<kbd>'+keys[i]+'</kbd>';
 b.onclick=()=>act(i);$('footer').append(b)
});
onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target===role)return;
 const i=keys.indexOf(e.key.toUpperCase());if(i>=0)act(i);
 if(/^[1-5]$/.test(e.key)){role.selectedIndex=+e.key-1;role.onchange()}
};
let angle=.28,zoom=1,drag=null;
function resize(){
 const a=innerWidth/innerHeight,h=Math.max(10.3,10.4/a)*zoom;
 Object.assign(cam,{left:-a*h,right:a*h,top:h,bottom:-h});
 cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)
}
onresize=resize;resize();
canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
canvas.onpointermove=e=>{if(drag!==null){angle-=(e.clientX-drag)*.008;drag=e.clientX}};
canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom+e.deltaY*.001,.55,1.45);resize()};
let previous=-100;
function frame(t){
 requestAnimationFrame(frame);if(t-previous<32)return;previous=t;
 cam.position.set(23*Math.sin(angle),18,23*Math.cos(angle));cam.lookAt(0,.4,0);
 hero.position.y=.03+Math.sin(t*.004)*.025+.35*Math.max(0,Math.sin(Math.min(1,(t-last)/340)*Math.PI));
 hero.rotation.y=angle;sails.rotation.z=-t*.00048-.4;renderer.render(scene,cam)
}
requestAnimationFrame(frame);

if(location.host==='127.0.0.1:17632'){
 const chat=new EventSource('/events');
 chat.onmessage=e=>{if(/^[012]$/.test(e.data))act(Number(e.data))};
 chat.onerror=()=>hud('Local chat bridge disconnected')
}
