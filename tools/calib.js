// Per-run outcome quantiles, used to set each species' win thresholds.
const q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(p*a.length))]};
const NC=+process.argv[2]||80,res={};
SPECIES.forEach((sp,k)=>{const r={};for(const [nm,bot] of [['ms',M.smart],['mn',M.naive]]){r[nm]=[];for(let n=0;n<NC;n++){rs=n*31+7;const s=run('m',bot,k,1000+n*7919);r[nm].push(s.final===0?-1:s.imp/Math.max(1,s.bimp))}}
 for(const [nm,bot] of [['is',I.smart],['ig',I.greedy],['ir',I.random]]){r[nm]=[];for(let n=0;n<NC;n++){rs=n*31+7;r[nm].push(run('i',bot,k,1000+n*7919).imp)}}
 // manager: smart bot ~45% contained-or-better, ~10% overrun
 const ms=r.ms,er=ms.filter(x=>x<0).length/NC,c=+q(ms,.45).toFixed(2),s=+q(ms,.9).toFixed(2);
 const ig=r.is,t0=q(ig,.25),t1=q(ig,.65);
 res[sp.id]={erad:Math.round(er*100),mr:[Math.max(.25,c),Math.max(.6,s)],tgt:[t0,t1],naiveOver:Math.round(100*r.mn.filter(x=>x>Math.max(.6,s)).length/NC),greedyUnst:Math.round(100*r.ig.filter(x=>x>=t1).length/NC),randomEst:Math.round(100*r.ir.filter(x=>x>=t0).length/NC)}
 console.log(sp.id.padEnd(9),JSON.stringify(res[sp.id]))});
require('fs').writeFileSync('/tmp/calib.json',JSON.stringify(res));
