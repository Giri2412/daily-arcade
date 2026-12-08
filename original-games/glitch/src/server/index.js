import express from 'express';
import {createServer,context,redis} from '@devvit/web/server';
import {day,puzzle,score} from '../shared/engine.mjs';
import {kind} from '../shared/config.mjs';
const app=express();app.use(express.json({limit:'8kb'}));
app.get('/api/state',async(req,res)=>{try{const date=day(),user=context.userId;const raw=user?await redis.get(`${date}:${user}`):null;const p=puzzle(kind,date);delete p.answer;const totals=JSON.parse(await redis.get(`${date}:totals`)||'{}');res.json({date,p,result:raw?JSON.parse(raw):null,totals});}catch(e){res.status(500).json({error:'Could not load challenge'});}});
app.post('/api/submit',async(req,res)=>{try{const user=context.userId,date=day();if(!user)return res.status(401).json({error:'Sign in to play'});if(req.body.date!==date)return res.status(409).json({error:'New challenge available; reload'});const key=`${date}:${user}`,p=puzzle(kind,date),m=req.body.moves;let points=score(kind,p,m);const result={points,moves:m};const saved=await redis.set(key,JSON.stringify(result),{nx:true});if(!saved){const old=await redis.get(key);return res.json(JSON.parse(old));}await redis.incrBy(`${date}:players`,1);if(kind==='echo'){for(let i=0;i<5;i++)await redis.incrBy(`${date}:vote:${i}:${m[i*2]}`,1);}res.json(result);}catch(e){res.status(400).json({error:'Submission could not be accepted'});}});
app.get('/api/community',async(req,res)=>{const date=day();const players=Number(await redis.get(`${date}:players`)||0);const votes=await Promise.all(Array.from({length:5},async(_,i)=>Promise.all([0,1].map(async j=>Number(await redis.get(`${date}:vote:${i}:${j}`)||0)))));res.json({players,votes});});
createServer(app).listen(3000);
