const pickUp=(st,f)=>{if(!st.offer)return;choose(st,f?f(st):st.offer[0])};
const near=st=>{const s=new Set();LANDI.forEach(i=>{if(st.S[i]>=0){s.add(i);LNB[i].forEach(j=>s.add(j))}});return[...s]};
// naive: clears the cheapest first, then guards
const naive=st=>{for(let g=0;g<20;g++){const c=LANDI.filter(i=>st.S[i]>=0&&!can(st,'clear',i)).sort((a,b)=>cost(st,'clear',a)-cost(st,'clear',b)||a-b);if(c.length){act(st,'clear',c[0]);continue}const f=forecast(st).find(f=>!f.stop&&!can(st,'guard',f.j));if(!f)break;act(st,'guard',f.j)}};
const greedy=expert;
const DM=process.argv[5]||'best',play=(st,f,u)=>{while(!st.done){if(DM==='best')settle(st);else if(DM==='rand'&&needDl(st)){const k=hr(st.seed,'rk',st.day)<.5?0:1;decide(st,dlOK(st,k)?k:1-k)}f(st);night(st);pickUp(st,u)}return total(st)},roll=st=>play(copy(st),steady);
function planner(kinds){return{f:st=>{if(st.day<=5){let best=null,bv=roll(st)-2;const spots=near(st);kinds.forEach(t=>spots.forEach(i=>{if(can(st,t,i))return;const c=copy(st);act(c,t,i);const v=roll(c);if(v<bv){bv=v;best=[t,i]}}));if(best)act(st,...best)}greedy(st)},
 u:st=>st.offer.map(u=>{const c=copy(st);choose(c,u);return[roll(c),u]}).sort((a,b)=>a[0]-b[0])[0][1]}}
const NS=+process.argv[2]||3,mode=process.argv[3]||'m',mean=a=>a.reduce((x,y)=>x+y,0)/a.length,sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))},ALL={};
const add=(R,n,v)=>{(R[n]=R[n]||[]).push(v);(ALL[n]=ALL[n]||[]).push(v)},fmt=R=>Object.entries(R).map(([n,a])=>`${n} ${mean(a).toFixed(0)}±${sd(a).toFixed(0)}`).join(' | ');
for(let k=0;k<NREAL();k++){const R0={};for(let n=0;n<NS;n++){const seed=1000+n*7919+k*31,ei=n%SPECIES[k].entry.length;
 if(mode==='m'){const bs=unchecked(k,ei,seed),b=bs.reduce((a,x)=>a+x,0),all=planner(['check','net','base']),go=(nm,f,u)=>add(R0,nm,100*(b-play(start(k,ei,seed),f,u))/b);
  add(R0,'base',b);add(R0,'spread',bs[6]);go('rookie',rookie);go('naive',naive);go('steady',steady);go('greedy',greedy,all.u);go('planner',all.f,all.u);if(process.argv[4])for(const t of['check','net','base'])go('only '+t,planner([t]).f,all.u)}
 else for(const[nm,f]of[['v.rookie',rookie],['v.steady',steady],['v.greedy',greedy]]){const s=start(k,ei,seed,'duel');while(!s.done){if(s.ioffer)ichoose(s,s.ioffer[0]);if(s.offer)choose(s,s.offer[0]);sprawl(s);f(s);night(s)}add(R0,nm,total(s))}}
 console.log(SPECIES[k].id.padEnd(9),fmt(R0))}console.log('ALL',fmt(ALL));
