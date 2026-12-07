// Range expansion in the simulation, measured like the literature: growth of the radius of a circle
// with the same area as the occupied hexes (hex widths per turn). Jumps on, no management.
const NS=+process.argv[2]||200,KM=150;
function front(k){let t=0,c=0;const sp=SPECIES[k];
 for(let n=0;n<NS;n++){const st=newGame(5000+n*7919,0,'i',k,0);st.occ=Array(N).fill(-1);st.occ[st.entry]=1;
  const r=()=>Math.sqrt(count(st)*Math.sqrt(3)/2/Math.PI),r0=r();
  for(let w=1;w<=TURNS;w++)spread(st,w,[],[]);t+=(r()-r0)/TURNS;c+=count(st)}
 return{hex:t/NS,km:t/NS*KM/sp.ypt,final:c/NS}}
if(process.argv[3]!=='tune')SPECIES.forEach((s,k)=>{const f=front(k);console.log(s.id.padEnd(9),'ypt',String(s.ypt).padStart(2),'hex/turn',f.hex.toFixed(2),'=> km/yr',f.km.toFixed(0).padStart(3),' final hexes',f.final.toFixed(1))})
if(process.argv[3]==='tune'){const T=JSON.parse(process.argv[4]);console.log('-- tuning rate to hex/turn goals');
 for(const [id,goal] of Object.entries(T)){const k=SPECIES.findIndex(s=>s.id===id),sp=SPECIES[k];let lo=.05,hi=.95;
  for(let it=0;it<12;it++){sp.rate=(lo+hi)/2;front(k).hex<goal?lo=sp.rate:hi=sp.rate}sp.rate=+((lo+hi)/2).toFixed(2);const f=front(k);
  console.log(id.padEnd(9),'goal',goal,'rate',sp.rate,'hex/turn',f.hex.toFixed(2),'final',f.final.toFixed(1))}}
