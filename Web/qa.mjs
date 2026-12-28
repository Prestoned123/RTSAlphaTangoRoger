import {WebSocket} from 'ws';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';
import {fresh,join,step,input,clear,dist,plots} from './valley.mjs';
const s=fresh(),p=join(s,1);
input(s,p,{x:1,z:0});for(let i=0;i<8;i++)step(s,.05);
assert(p.x>2);p.x=-3;p.z=10;
for(let i=0;i<5;i++){if(i===3)p.x=3;input(s,p,{a:'gather'});step(s,.55)}
input(s,p,{a:'build'});assert.equal(s.bank.built,1);
assert(!clear(34,12,1));assert(clear(34,0,1));assert(!clear(plots[0].x,plots[0].z,1));
p.job=2;p.x=0;p.z=3;step(s,.5);input(s,p,{a:'fight'});step(s,.8);input(s,p,{a:'fight'});assert(s.bank.kills>=1);
const server=spawn(process.execPath,['Web/stream.mjs'],{env:{...process.env,VALE_PORT:'17639',TWITCH_USER_TOKEN:''},stdio:['pipe','pipe','inherit']});
const sockets=[];
try{
 await once(server.stdout,'data');await wait(400);
 for(let i=0;i<100;i++){
 const c=new WebSocket('ws://127.0.0.1:17639/play',{origin:'http://127.0.0.1:17639'});
 c.frames=0;c.on('message',data=>{const msg=JSON.parse(data);if(msg.players){c.world=msg;c.frames++}});
 sockets.push(c)
 }
 await Promise.all(sockets.map(c=>once(c,'open')));await wait(500);
 const a=sockets[0].world.players;
 assert.equal(a.length,100);
 let min=Infinity;
 for(let i=0;i<a.length;i++)for(let j=0;j<i;j++)min=Math.min(min,Math.hypot(a[i][1]-a[j][1],a[i][2]-a[j][2]));
 assert(min>1.2);
 const wood=sockets[0].world.bank.wood;
 server.stdin.write('!wood\n');
 for(let j=0;j<20;j++){
 for(const c of sockets)c.send(JSON.stringify({x:0,z:1}));
 await wait(100)
 }
 assert(sockets.every(c=>c.world.players.length===100&&c.frames>=14&&c.world.bank.wood===wood+1));
 assert(sockets[1].world.players[0][2]>a[0][2]+4);
 console.log({clients:a.length,minSpawnGap:min,receivedAtLeast:Math.min(...sockets.map(c=>c.frames)),test:'PASS'})
}finally{for(const c of sockets)c.terminate();server.kill()}
