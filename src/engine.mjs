const day = () => new Date().toISOString().slice(0,10);
function rng(s){let x=2166136261;for(const c of s)x=Math.imul(x^c.charCodeAt(0),16777619);return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
const pick=(r,n)=>Math.floor(r()*n);
function puzzle(kind,date){const r=rng(kind+date);switch(kind){
case 'glitch': {const cells=Array.from({length:16},(_,i)=>({shape:pick(r,4),bad:false}));const ids=[];while(ids.length<5){const i=pick(r,16);if(!ids.includes(i)){ids.push(i);cells[i].bad=true;}}return {cells,answer:ids};}
case 'fracture': {const target=Array.from({length:6},()=>pick(r,2));const start=target.map(x=>x);for(let i=0;i<5;i++){const j=pick(r,6);start[j]^=1;start[(j+1)%6]^=1;}return {start,target};}
case 'zero-signal': {const alphabet='ABCDEFGH';const shift=1+pick(r,7);const answer=Array.from({length:5},()=>alphabet[pick(r,8)]).join('');return {alphabet,shift,signal:[...answer].map(c=>alphabet[(alphabet.indexOf(c)+shift)%8]).join(''),answer};}
case 'chromashift': {const target=Array.from({length:9},()=>pick(r,3));const start=[...target];for(let i=0;i<6;i++)rotate(start,pick(r,9));return {start,target};}
case 'echo': {const pool=[['A free year of travel','A free year of food'],['Pause time','Teleport anywhere'],['Live underwater','Live in orbit'],['Never need sleep','Never need to commute'],['Perfect memory','Perfect creativity'],['Explore the past','Explore the future'],['A tiny home anywhere','A huge home in one city'],['Unlimited books','Unlimited concerts']];const questions=[...pool];for(let i=questions.length-1;i>0;i--){const j=pick(r,i+1);[questions[i],questions[j]]=[questions[j],questions[i]];}return {questions:questions.slice(0,5)};}
case 'infinite-descent': {const path=[pick(r,4)];for(let i=1;i<7;i++)path.push(Math.max(0,Math.min(3,path[i-1]+pick(r,3)-1)));const grid=path.map(p=>Array.from({length:4},(_,i)=>i===p||r()<.32));return {grid};}
}}
function rotate(a,i){const x=i%3,y=Math.floor(i/3);for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<3&&yy>=0&&yy<3){const j=yy*3+xx;a[j]=(a[j]+1)%3;}}}
function score(kind,p,m){if(!Array.isArray(m)||m.length>40||m.some(x=>!Number.isInteger(x)))throw Error('Invalid moves');switch(kind){
case 'glitch': if(m.length>8||m.some(x=>x<0||x>15)||new Set(m).size!==m.length)throw Error('Invalid scan');return Math.max(0,20*m.filter(x=>p.answer.includes(x)).length-10*m.filter(x=>!p.answer.includes(x)).length);
case 'fracture': {if(m.some(x=>x<0||x>5))throw Error('Invalid move');const a=[...p.start];for(const i of m){a[i]^=1;a[(i+1)%6]^=1;}return a.every((x,i)=>x===p.target[i])?Math.max(10,100-3*m.length):0;}
case 'zero-signal': if(m.length!==5||m.some(x=>x<0||x>7))throw Error('Invalid code');return m.reduce((s,x,i)=>s+(p.alphabet[x]===p.answer[i]?20:0),0);
case 'chromashift': {if(m.some(x=>x<0||x>8))throw Error('Invalid move');const a=[...p.start];m.forEach(i=>rotate(a,i));return a.every((x,i)=>x===p.target[i])?Math.max(10,100-2*m.length):0;}
case 'echo': if(m.length!==10||m.some(x=>x!==0&&x!==1))throw Error('Invalid votes');return null;
case 'infinite-descent': if(m.length>7||m.some(x=>x<0||x>3))throw Error('Invalid path');{let n=0;for(let i=0;i<m.length;i++){if(!p.grid[i][m[i]]||(i&&Math.abs(m[i]-m[i-1])>1))break;n++;}return Math.round(n/7*100);}
}}


export {day,puzzle,score,rotate};
