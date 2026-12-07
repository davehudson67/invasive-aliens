const fs=require("fs");
let rs=1;const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
const pickR=a=>a[Math.floor(rnd()*a.length)];
const M={
 idle:s=>{},
 random:s=>{let g=0;while(s.ap>0&&g++<40){const t=pickR(['survey','vol','ctrl','sent','cp']),i=pickR(LANDI);if(canAct(s,i,t)==='ok')act(s,i,t)}},
 naive:s=>{let g=0;while(g++<40){const f=s.occ.findIndex((a,i)=>a>=0&&s.mark[i]==='found');if(f>=0&&canAct(s,f,'ctrl')==='ok'){act(s,f,'ctrl');continue}
  const r=s.rep.find(i=>!s.searched.includes(i)&&s.mark[i]!=='found');if(r!==undefined&&canAct(s,r,'survey')==='ok'){act(s,r,'survey');continue}break}},
 smart:s=>{let g=0;const found=()=>s.occ.map((a,i)=>a>=0&&s.mark[i]==='found'?i:-1).filter(i=>i>=0);
  if(s.week===1){const c=LANDI.filter(i=>MAP.city[i]&&hdist(i,s.entry)<6).sort((a,b)=>hdist(a,s.entry)-hdist(b,s.entry))[0];if(c!==undefined&&canAct(s,c,'cp')==='ok')act(s,c,'cp')}
  while(g++<60){const f=found();if(f.length&&canAct(s,f[0],'ctrl')==='ok'){act(s,f[0],'ctrl');continue}
   const r=s.rep.find(i=>!s.searched.includes(i)&&s.mark[i]!=='found'&&canAct(s,i,'survey')==='ok');if(r!==undefined){act(s,r,'survey');continue}
   const hot=[...new Set([...s.rep,...(s.hist?Object.keys(s.hist).map(Number).filter(i=>s.hist[i].some(h=>/found|removed|caught|confirmed/.test(h))):[])].flatMap(i=>LNB[i]))].filter(i=>!s.searched.includes(i)&&s.mark[i]!=='found').sort((a,b)=>s.su[b]-s.su[a]);
   if(hot.length&&s.ap>=2&&canAct(s,hot[0],'vol')==='ok'){act(s,hot[0],'vol');continue}
   if(hot.length&&canAct(s,hot[0],'survey')==='ok'){act(s,hot[0],'survey');continue}break}},
 oracle:s=>{let g=0;while(g++<40){const o=s.occ.map((a,i)=>a>=0?i:-1).filter(i=>i>=0).sort((a,b)=>s.occ[b]-s.occ[a]);if(o.length&&canAct(s,o[0],'ctrl')==='ok'){act(s,o[0],'ctrl');continue}break}}};
const I={
 random:s=>{let g=0;while(s.ap>0&&g++<40){const t=pickR(['grow','grow','hitch','hide']),i=pickR(LANDI);if(canAct(s,i,t)==='ok')act(s,i,t)}},
 greedy:s=>{let g=0;while(g++<40){const c=LANDI.filter(i=>canAct(s,i,'grow')==='ok').sort((a,b)=>s.su[b]-s.su[a]);if(c.length){act(s,c[0],'grow');continue}break}},
 smart:s=>{let g=0;const spotted=s.occ.map((a,i)=>a>=0&&s.mark[i]==='found'?i:-1).filter(i=>i>=0);
  // hide the youngest unspotted populations near spotted ones
  while(g++<60&&s.ap>0){
   if(s.ap>=3&&s.week<=5){const h=LANDI.filter(i=>canAct(s,i,'hitch')==='ok'&&s.su[i]>.6&&s.occ.every((a,j)=>a<0||hdist(i,j)>3)).sort((a,b)=>s.su[b]-s.su[a]);if(h.length&&rnd()<.6){act(s,h[0],'hitch');continue}}
   const c=LANDI.filter(i=>canAct(s,i,'grow')==='ok').sort((a,b)=>(s.su[b]-spotted.filter(j=>hdist(b,j)<2).length*.3)-(s.su[a]-spotted.filter(j=>hdist(a,j)<2).length*.3));
   if(c.length&&s.su[c[0]]>.35){act(s,c[0],'grow');continue}
   const hd=s.occ.map((a,i)=>a>=0?i:-1).filter(i=>i>=0&&canAct(s,i,'hide')==='ok'&&s.mark[i]!=='found');if(hd.length){act(s,hd[0],'hide');continue}
   if(c.length){act(s,c[0],'grow');continue}break}}};
function run(role,bot,spi,seed){const s=newGame(seed,0,role,spi);s.day=0;for(let w=0;w<TURNS&&!s.done;w++){bot(s);endTurn(s)}if(!s.done){s.done=true;finalize(s)}return s}
const NS=+process.argv[2]||40,out={m:{},i:{}};
for(const [nm,bot] of Object.entries(M)){out.m[nm]={};SPECIES.forEach((sp,k)=>{const r={};let fs=0,bs=0;for(let n=0;n<NS;n++){rs=n*31+7;const s=run('m',bot,k,1000+n*7919);r[rating(s)]=(r[rating(s)]||0)+1;fs+=s.imp;bs+=s.bimp}out.m[nm][sp.id]={r,f:(fs/NS).toFixed(1),b:(bs/NS).toFixed(1)}})}
for(const [nm,bot] of Object.entries(I)){out.i[nm]={};SPECIES.forEach((sp,k)=>{const r={};let fs=0;for(let n=0;n<NS;n++){rs=n*31+7;const s=run('i',bot,k,1000+n*7919);r[rating(s)]=(r[rating(s)]||0)+1;fs+=s.imp}out.i[nm][sp.id]={r,f:(fs/NS).toFixed(1)}})}
fs.writeFileSync('/tmp/botres.json',JSON.stringify(out));
const ord={m:['Eradicated','Contained','Slowed','Overrun'],i:['Unstoppable','Established','Hanging on','Wiped out']};
for(const role of['m','i']){console.log('\n==',role==='m'?'MANAGER (% Eradicated/Contained/Slowed/Overrun, mean final hexes, mean unchecked)':'INVADER (% Unstoppable/Established/Hanging on/Wiped out, mean final)');
 for(const [nm,res] of Object.entries(out[role])){let tot={};console.log(' bot:',nm);for(const [sp,v] of Object.entries(res)){const p=ord[role].map(k=>Math.round(100*(v.r[k]||0)/NS));ord[role].forEach(k=>tot[k]=(tot[k]||0)+(v.r[k]||0));console.log('   '+sp.padEnd(9),p.map(x=>String(x).padStart(3)).join(' '),' f',v.f,v.b?' b '+v.b:'')}
  console.log('   ALL      ',ord[role].map(k=>String(Math.round(100*tot[k]/(NS*SPECIES.length))).padStart(3)).join(' '))}}
