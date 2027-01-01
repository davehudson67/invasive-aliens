const pickUp=(st,f)=>{if(!st.offer)return;choose(st,f?f(st):st.offer[0])};
const acts=st=>{const A=[],F=forecast(st);LANDI.forEach(i=>{if(st.S[i]>=0&&!can(st,'clear',i))A.push(['clear',i])});F.forEach(f=>{if(!f.stop&&!can(st,'guard',f.j))A.push(['guard',f.j])});return A};
const near=st=>{const s=new Set();LANDI.forEach(i=>{if(st.S[i]>=0){s.add(i);LNB[i].forEach(j=>s.add(j))}});return[...s]};
// naive: clear the cheapest things first, then guard. random-ish upgrade (first offered).
const naive=st=>{for(let g=0;g<20;g++){const c=LANDI.filter(i=>st.S[i]>=0&&!can(st,'clear',i)).sort((a,b)=>cost(st,'clear',a)-cost(st,'clear',b)||a-b);if(c.length){act(st,'clear',c[0]);continue}const f=forecast(st).find(f=>!f.stop&&!can(st,'guard',f.j));if(!f)break;act(st,'guard',f.j)}};
const casual=st=>{for(let g=0;g<20;g++){const c=LANDI.filter(i=>st.S[i]>=0&&!can(st,'clear',i));const f=forecast(st).filter(f=>!f.stop&&!can(st,'guard',f.j));const A=[...c.map(i=>['clear',i]),...f.map(x=>['guard',x.j])];if(!A.length)break;act(st,...A[Math.floor(hr(st.seed,'cz',st.day,g)*A.length)])}};
// greedy: best drop in tomorrow's damage per budget
const nxt=s=>{const c=copy(s);night(c);return c.dmg[c.dmg.length-1]+forecast(c).filter(f=>!f.stop).reduce((t,f)=>t+spp(c)[f.s].harm*(c.sites.includes(f.j)?SW:1)*(f.k==='jump'?.5:1),0)};
const greedy=st=>{for(let g=0;g<14;g++){const b=nxt(st);let best=null,bv=.01;acts(st).forEach(a=>{const c=copy(st),k=cost(st,...a);act(c,...a);const v=(b-nxt(c))/Math.max(.4,k);if(v>bv){bv=v;best=a}});if(!best)break;act(st,...best)}};
const play=(st,f,u)=>{while(!st.done){f(st);night(st);pickUp(st,u)}return total(st)};
// planner: each build option is judged by playing the week out with the greedy policy
const roll=(st,bot)=>{const c=copy(st);return play(c,bot)};
function planner(kinds){const f=st=>{if(st.day<=5){const b0=roll(st,lite);let best=null,bv=b0-2;const spots=near(st).filter((i,n)=>n%2===0||MAP.city[i]);kinds.forEach(t=>spots.forEach(i=>{if(can(st,t,i))return;const c=copy(st);act(c,t,i);const v=roll(c,lite);if(v<bv){bv=v;best=[t,i]}}));if(best)act(st,...best)}greedy(st)};
 return{f,u:st=>st.offer.map(u=>{const c=copy(st);choose(c,u);return[roll(c,lite),u]}).sort((a,b)=>a[0]-b[0])[0][1]}}
// lite: quick stand-in for greedy used inside rollouts
const lite=st=>{const P=spp(st),v=i=>{const s=st.S[i];return(P[s].harm*(st.sites.includes(i)?SW:1)*(1+.5*LNB[i].filter(j=>st.S[j]<0).length*suit(P[s],i)))/Math.max(.5,cost(st,'clear',i))};
 for(let g=0;g<14;g++){const c=LANDI.filter(i=>st.S[i]>=0&&!can(st,'clear',i)).sort((a,b)=>v(b)-v(a))[0];if(c===undefined)break;act(st,'clear',c)}forecast(st).filter(f=>!f.stop).forEach(f=>act(st,'guard',f.j))};
const NS=+process.argv[2]||5,mean=a=>a.reduce((x,y)=>x+y,0)/a.length,sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))};
if(process.argv[3]==='map'){let s='';for(let r=0;r<R;r++){s+=r&1?' ':'';for(let c=0;c<C;c++){const i=r*C+c;s+=MAP.land[i]?(MAP.city[i]?'@':MAP.bio[i][0]):'.';s+=' '}s+='\n'}console.log(s,LANDI.length,'land');process.exit()}
const all=planner(['check','net','base']);
for(let k=0;k<SCEN.length;k++){const R0={};for(let n=0;n<NS;n++){const seed=1000+n*7919,b=unchecked(k,seed).reduce((a,x)=>a+x,0);const go=(nm,v)=>{(R0[nm]=R0[nm]||[]).push(100*(b-v)/b)};
  go('base',0);R0.base[R0.base.length-1]=b;go('casual',play(start(k,seed),casual));go('naive',play(start(k,seed),naive));go('lite',play(start(k,seed),lite));go('greedy',play(start(k,seed),greedy));
  go('greedy+plan up',play(start(k,seed),greedy,all.u));go('planner',play(start(k,seed),all.f,all.u));
  for(const t of['check','net','base'])go('only '+t,play(start(k,seed),planner([t]).f,all.u))}
 console.log(SCEN[k].t,'|',Object.entries(R0).map(([n,a])=>`${n} ${mean(a).toFixed(0)}±${sd(a).toFixed(0)}`).join(' | '))}
