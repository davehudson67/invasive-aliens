// Effect of the daily ID check on the manager: smart bot with random dilemma choices, answering right with probability P.
const NS=+process.argv[2]||40,ord=['Eradicated','Contained','Slowed','Overrun'];
for(const P of [-1,.5,.8,1]){const t={};let imp=0;
 SPECIES.forEach((sp,k)=>{if(sp.train)return;for(let n=0;n<NS;n++){rs=n*31+7;const s=newGame(1000+n*7919,0,'m',k);
  for(let w=0;w<TURNS&&!s.done;w++){choose(s,rnd()<.5?0:1);if(P>=0){const r=idPick(s);if(r!==null){const tr=s.occ[r]>=0;idAnswer(s,r,rnd()<P?tr:!tr)}}M.smart(s);endTurn(s)}
  if(!s.done){s.done=true;finalize(s)}const r=rating(s);t[r]=(t[r]||0)+1;imp+=s.imp}});
 const tot=NS*NREAL();console.log(P<0?'no ID check':'right '+P*100+'%',ord.map(x=>x.slice(0,5)+' '+String(Math.round(100*(t[x]||0)/tot)).padStart(3)+'%').join('  '),' mean impact',(imp/tot).toFixed(1))}
