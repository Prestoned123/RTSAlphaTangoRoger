import {WebSocketServer} from 'ws';
import {fresh,step,input,join,donate} from './valley.mjs';
import {existsSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';

const port=Number(process.env.VALE_PORT||17632),host='127.0.0.1:'+port, last=new Map(),seen=new Set();
mkdirSync('Saved',{recursive:true});
const path='Saved/valley-'+port+'.json';
const state=fresh(existsSync(path)?JSON.parse(readFileSync(path,'utf8')):{});
let saved='';
function persist(){
 const data=JSON.stringify(state.bank);
 if(data!==saved){writeFileSync(path+'.tmp',data);renameSync(path+'.tmp',path);saved=data}
}
const files=new Map([['/',readFileSync('docs/index.html')],['/game.js',readFileSync('docs/game.js')]]);
const http=createServer((req,res)=>{
 if(req.headers.host!==host||req.method!=='GET'){res.writeHead(403).end();return}
 if(files.has(req.url)){
  res.writeHead(200,{'Content-Type':req.url==='/'?'text/html; charset=utf-8':'application/javascript','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'"}).end(files.get(req.url));return
 }

 res.writeHead(404).end()
});
const ws=new WebSocketServer({server:http,path:'/play',maxPayload:256,verifyClient:({origin,req})=>origin==='http://'+host&&req.headers.host===host&&state.players.length<128});
let serial=0,frame=0;
ws.on('connection',socket=>{
 const p=join(state,++serial);
 socket.send(JSON.stringify({id:p.id}));
 let count=0,t=Date.now();
 socket.on('error',()=>socket.terminate());
 socket.on('message',raw=>{
  if(Date.now()-t>1000){t=Date.now();count=0}
  if(++count>65)return;
  try{input(state,p,JSON.parse(raw.toString()))}catch{socket.close(1003)}
 });
 socket.on('close',()=>{state.players=state.players.filter(x=>x!==p)})
});
http.listen(port,'127.0.0.1',()=>console.log('Hearthvale http://'+host+'/'));
setInterval(()=>{
 step(state,.05);
 if(++frame%5===0)persist();
 if(frame%2||!state.players.length)return;
 const payload=JSON.stringify({bank:state.bank,mobs:state.mobs,players:state.players.map(p=>[p.id,p.x,p.z,p.yaw,p.job,p.hp,p.skill,p.hit>0,p.info,p.tx,p.tz])},(k,v)=>typeof v==='number'?Math.round(v*100)/100:v);
 for(const c of ws.clients)if(c.readyState===1&&c.bufferedAmount<65536)c.send(payload)
},50);
let next=0;
function command(text,user,id){
 const action=['!wood','!mine','!build'].indexOf(text.trim().toLowerCase());
 const now=Date.now();
 if(action<0||!state.players.length||seen.has(id)||now<next||now<(last.get(user)||0))return;
 seen.add(id);if(seen.size>2048)seen.delete(seen.values().next().value);
 last.set(user,now+(user==='console'?250:1800));next=now+250;
 donate(state,action);persist()
}
setInterval(()=>{for(const [user,t] of last)if(t<Date.now())last.delete(user)},60000);
createInterface({input:process.stdin}).on('line',s=>command(s,'console',crypto.randomUUID()));
const token=process.env.TWITCH_USER_TOKEN;
async function start(){
 const response=await fetch('https://id.twitch.tv/oauth2/validate',{headers:{Authorization:'OAuth '+token}});
 if(!response.ok)throw Error('Twitch validation failed');
 const {user_id,client_id,scopes}=await response.json();
 if(!user_id||!client_id||!scopes?.includes('user:read:chat'))throw Error('Broadcaster token requires user:read:chat');
 function connect(url='wss://eventsub.wss.twitch.tv/ws',old=null){
  const ws=new WebSocket(url);
  let watchdog,timeout=15000,retired=false;
  ws.onmessage=async({data})=>{
   const {metadata:m,payload:p}=JSON.parse(data);
   clearTimeout(watchdog);
   if(m.message_type==='session_welcome'){
    timeout=(p.session.keepalive_timeout_seconds+5)*1000;
    if(old)old();
    else {
     const r=await fetch('https://api.twitch.tv/helix/eventsub/subscriptions',{method:'POST',
      headers:{Authorization:'Bearer '+token,'Client-Id':client_id,'Content-Type':'application/json'},
      body:JSON.stringify({type:'channel.chat.message',version:'1',condition:{broadcaster_user_id:user_id,user_id},transport:{method:'websocket',session_id:p.session.id}})}).catch(()=>null);
     if(!r?.ok){console.error('Subscription failed',r?.status);retired=true;ws.close();return}
     console.log('Twitch chat connected')
    }
   }else if(m.message_type==='session_reconnect'){
    const nextURL=new URL(p.session.reconnect_url);
    if(nextURL.protocol==='wss:'&&nextURL.hostname.endsWith('.twitch.tv'))connect(nextURL.href,()=>{retired=true;ws.close()});
   }else if(m.message_type==='notification'&&m.subscription_type==='channel.chat.message'){
    command(p.event.message.text,p.event.chatter_user_id,m.message_id)
   }else if(m.message_type==='revocation'){retired=true;ws.close();console.error('Chat access revoked');return}
   watchdog=setTimeout(()=>ws.close(),timeout)
  };
  ws.onclose=()=>{clearTimeout(watchdog);if(!retired)setTimeout(()=>start().catch(e=>console.error(e.message)),5000)};
  ws.onerror=()=>console.error('Twitch socket error');
 }
 connect()
}
if(token){
 start().catch(e=>console.error(e.message));
 setInterval(async()=>{try{const r=await fetch('https://id.twitch.tv/oauth2/validate',{headers:{Authorization:'OAuth '+token}});if(!r.ok)process.exit(1)}catch{console.error('Twitch validation unavailable')}},3600000)
}else console.log('Rehearsal mode. Type !wood, !mine or !build.');