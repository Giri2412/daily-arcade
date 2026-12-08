import {day,puzzle,score} from './engine.mjs';
const games=['echo','chromashift','infinite-descent'];
const offset=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
export function service(store){return async function handle(action,game,user,body={},date=day()){
 if(!games.includes(game))throw Error('Unknown game'); if(!user?.id)throw Error('Sign in to play');
 const key=d=>`arcade:${game}:${d}`, get=async d=>JSON.parse(await store.get(key(d),user.id)||'null');
 const entries=async d=>Object.values(await store.all(key(d))).map(JSON.parse);
 async function streak(){let n=0,d=date;if(!await get(d))d=offset(d,-1);while(n<366&&await get(d)){n++;d=offset(d,-1);}return n;}
 function votes(rows){const v=Array.from({length:5},()=>[0,0]);for(const r of rows)for(let i=0;i<5;i++)v[i][r.moves[i*2]]++;return v;}
 function ranked(rows){const v=game==='echo'?votes(rows):null;return rows.map(r=>({id:r.id,name:r.name,points:v?v.reduce((s,x,i)=>s+(x[0]!==x[1]&&r.moves[i*2+1]===(x[0]>x[1]?0:1)?20:0),0):r.points}));}
 const top=rows=>rows.sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name)).slice(0,10).map(({name,points})=>({name,points}));
 if(action==='state'){const p=puzzle(game,date);delete p.answer;return {date,p,result:await get(date),streak:await streak()};}
 if(action==='submit'){if(body.date!==date)throw Error('Daily challenge changed; reload');const existing=await get(date);if(existing)return {...existing,streak:await streak()};const points=score(game,puzzle(game,date),body.moves);const r={id:user.id,name:user.name,points,moves:body.moves};await store.putOnce(key(date),user.id,JSON.stringify(r));return {...await get(date),streak:await streak()};}
 if(action==='community'){const rows=await entries(date);return {players:rows.length,votes:game==='echo'?votes(rows):[]};}
 if(action==='ranks'){const daily=ranked(await entries(date)),sum=new Map();for(let i=0;i<7;i++)for(const r of ranked(await entries(offset(date,-i)))){const old=sum.get(r.id);sum.set(r.id,{...r,points:r.points+(old?.points||0)});}return {'Daily top 10':top(daily),'Rolling 7-day top 10':top([...sum.values()])};}
 throw Error('Unknown action');
};}
