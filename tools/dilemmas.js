// Do dilemma choices unbalance the game? Smart bots that always pick A, always B, or pick at random.
const NS=+process.argv[2]||40,ord={m:['Eradicated','Contained','Slowed','Overrun'],i:['Unstoppable','Established','Hanging on','Wiped out']};
for(const role of ['m','i'])for(const pol of ['none','A','B','rand']){const t={};let imp=0;
 SPECIES.forEach((sp,k)=>{if(sp.train)return;for(let n=0;n<NS;n++){rs=n*31+7;const s=newGame(1000+n*7919,0,role,k);
  for(let w=0;w<TURNS&&!s.done;w++){if(pol!=='none')choose(s,pol==='A'?0:pol==='B'?1:(rnd()<.5?0:1));(role==='m'?M.smart:I.smart)(s);endTurn(s)}
  if(!s.done){s.done=true;finalize(s)}const r=rating(s);t[r]=(t[r]||0)+1;imp+=s.imp}});
 const tot=NS*NREAL();console.log(role,pol.padEnd(5),ord[role].map(x=>x.slice(0,5)+' '+String(Math.round(100*(t[x]||0)/tot)).padStart(3)+'%').join('  '),' mean impact',(imp/tot).toFixed(1))}
