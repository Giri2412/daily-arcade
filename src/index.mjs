import express from 'express';
import {context,redis,reddit,createServer,getServerPort} from '@devvit/web/server';
import {service} from './service.mjs';
const store={get:(k,u)=>redis.hGet(k,u),all:k=>redis.hGetAll(k),putOnce:async(k,u,v)=>{ // NX on a per-player lock; hash write is idempotent on retry only after lock expiry.
 const lock=`${k}:lock:${u}`;const ok=await redis.set(lock,'1',{nx:true,expiration:new Date(Date.now()+15000)});if(!ok)return;try{if(!await redis.hGet(k,u))await redis.hSet(k,{[u]:v});}finally{await redis.del(lock);}}};
const handle=service(store),app=express();app.use(express.json({limit:'8kb'}));
app.all('/api/:action',async(req,res)=>{try{if((req.params.action==='submit')!==(req.method==='POST'))return res.status(405).json({error:'Method not allowed'});const id=context.userId;if(!id)return res.status(401).json({error:'Sign in to play'});const user=await reddit.getCurrentUser();res.json(await handle(req.params.action,String(req.query.game),{id,name:user?.username||id},req.body));}catch(e){res.status(400).json({error:e.message});}});
async function post(){return reddit.submitCustomPost({title:'Daily Arcade • '+new Date().toISOString().slice(0,10)});}
app.post('/internal/menu/new',async(req,res)=>{try{const p=await post();res.json({navigateTo:`https://www.reddit.com/comments/${p.id.replace('t3_','')}`});}catch(e){res.status(500).json({error:e.message});}});
app.post('/internal/daily',async(req,res)=>{try{const k='arcade:posted:'+new Date().toISOString().slice(0,10);if(!await redis.get(k)){const p=await post();await redis.set(k,p.id);}res.json({status:'ok'});}catch(e){res.status(500).json({error:e.message});}});
createServer(app).listen(getServerPort());
