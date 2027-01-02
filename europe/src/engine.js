// Hold the Line: rules. One species a week. Everything the player needs is on the map; the only chance is which of two cities a hitch-hiker reaches.
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],T=7,KEEP=2;let BUD=5,CL=[0,3,5,7],RB=.35,RM=.9,BR=2,NR=1,NN=3,BOFF=3,SW=6,NS0=6,MAIN=8,OUT=5;
const LANDI=[];for(let i=0;i<N;i++)if(MAP.land[i])LANDI.push(i);
const LNB=NB.map(a=>a.filter(j=>MAP.land[j])),hdist=(a,b)=>Math.hypot(hx(a)-hx(b),hy(a)-hy(b))/HW;
const within=(a,r)=>LANDI.filter(j=>hdist(a,j)<r+.3);
function hr(seed,...a){let h=(seed>>>0)^0x9e3779b9;for(let x of a){if(typeof x==='string'){let s=7;for(const ch of x)s=Math.imul(s^ch.charCodeAt(0),16777619);x=s}h=Math.imul(h^((x|0)+0x7f4a7c15),2654435761);h^=h>>>15}h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296}
const suit=(sp,i)=>MAP.land[i]?Math.min(1,sp.b[MAP.bio[i]]+(MAP.river[i]?sp.rv:0)+(MAP.city[i]?sp.cy:0)):0;
const NREAL=()=>SPECIES.filter(s=>!s.train).length,spOf=st=>SPECIES[st.sp],duel=st=>st.kind==='duel';
const EV=[{id:'calm',t:'Quiet day',d:'Nothing unusual.'},{id:'heat',t:'Heatwave',d:'It spreads faster tonight.',i:'2 extra growth.',g:2},{id:'cold',t:'Cold snap',d:'It spreads slower tonight.',i:'2 less growth.',g:-2},
 {id:'flood',t:'Floods',d:'River hexes are far more likely to be invaded tonight.',i:'River hexes cost nothing extra to invade.'},{id:'trade',t:'Freight boom',d:'Hitch-hikers are certain tonight.',i:'Hitch-hiking costs 1.'},{id:'border',t:'Port strike',d:'No freight moves, so nothing can hitch-hike tonight.',i:'No hitch-hiking today.'},
 {id:'grant',t:'Emergency grant',d:'2 extra budget today.',i:'The defender has 2 extra budget.',b:2},{id:'cut',t:'Budget cut',d:'1 less budget today.',i:'The defender has 1 less budget.',b:-1}];
const evAt=(st,d)=>d<2?EV[0]:EV[Math.floor(hr(st.seed,'ev',d)*EV.length)];
const UP={grant:['Regular funding','1 extra budget every day.'],fund:['Emergency fund','5 extra budget, once.'],heal:['Restore habitats','Hexes you clear can never be invaded again.'],
 wide:['Cross-border teams','Response bases reach 1 hex further and cost 1 less.'],app:['School reporting project','Reporting networks cost 1 less and stop 4 arrivals a night, not 3.'],ban:['Trade ban','Hitch-hikers are half as common.'],
 bio:['Biocontrol research','From 2 days on, entrenched populations stop spreading.'],clean:['Check, clean, dry','Nothing can invade a river hex.'],vol:['Trained volunteers','Your first 2 guards each day are free.'],
 early:['Rapid response','Your first clearance of a new arrival each day is free.'],kit:['Specialist equipment','Clearing an entrenched population costs 2 less.']};
const IUP={grow:['Breeding boom','1 extra growth every day.'],tough:['Hard to kill','Clearing you costs 1 more.'],ride:['Frequent traveller','Hitch-hiking costs 1 less.'],adapt:['Adaptable','Poor habitat costs no extra growth.'],hardy:['Bumper year','4 extra growth, once.']};
// One dilemma a day from day 2 (not in duels), the same for everyone that week. e: b/n budget today/tomorrow, rate spread, jump 0 none or 2 certain, c clearing cost, g free guards, x extra damage tonight.
const DIL=[
 {t:'A plant shipment',d:'A nursery wants to import a big batch of potted plants from a region where the {sp} is widespread.',o:[['Order inspections','Costs 2 budget. No hitch-hikers tonight.',{b:-2,jump:0}],['Let it through','1 extra budget tomorrow, but a hitch-hiker is certain tonight.',{n:1,jump:2}]]},
 {t:'Year-end budget',d:'Finance says unspent money must be used now, or carried over at a discount.',o:[['Spend it now','2 extra budget today, 2 less tomorrow.',{b:2,n:-2}],['Carry it over','1 extra budget tomorrow.',{n:1}]]},
 {t:'Dirty machinery',d:'Road and river crews move between sites without cleaning their machines, and the {sp} could ride along.',o:[['Make cleaning compulsory','Costs 1 budget. It spreads 30% slower tonight.',{b:-1,rate:.7}],['Keep it voluntary','The money saved comes to you: 1 extra budget tomorrow.',{n:1}]]},
 {t:'Wary landowners',d:'Landowners near the outbreak do not want your teams on their land.',o:[['Hold a public meeting','Costs 1 budget. With their help, clearing costs 1 less today.',{b:-1,c:-1}],['Work around them','1 extra budget today, but clearing costs 1 more.',{b:1,c:1}]]},
 {t:'A quick fix',d:'A contractor offers blanket spraying. It works fast, but it harms native wildlife too.',o:[['Hire them','Clearing costs 2 less today, but the spray does 4 damage tonight.',{c:-2,x:4}],['Stick to targeted work','No change. Native wildlife thanks you.',{}]]},
 {t:'A school project',d:'A local school wants its pupils to help look for the {sp}.',o:[['Train them','Costs 1 budget today and brings 2 extra tomorrow.',{b:-1,n:2}],['Not now','No change.',{}]]},
 {t:'A neighbour asks for help',d:'A neighbouring region wants to borrow your team to tackle another invader.',o:[['Lend the team','2 less budget today, 3 extra tomorrow when they return the favour.',{b:-2,n:3}],['Stay focused','No change.',{}]]},
 {t:'A viral post',d:'A post claiming the {sp} is everywhere is shared thousands of times.',o:[['Ask for photos in an app','Costs 1 budget. Volunteers turn out: 3 free guards today.',{b:-1,g:3}],['Let it run','Free today, but chasing false alarms costs 1 budget tomorrow.',{n:-1}]]}];
const dilAt=st=>DIL.map((_,k)=>k).sort((a,b)=>hr(st.seed,'dl',a)-hr(st.seed,'dl',b))[(st.day-2+DIL.length)%DIL.length],needDl=st=>!duel(st)&&!st.done&&!st.offer&&st.day>1&&(st.dl||{})[st.day]===undefined;
const dlOK=(st,k)=>st.bud+(DIL[dilAt(st)].o[k][2].b||0)>=0,md=(st,k,d)=>st.md&&st.md.d===st.day&&st.md[k]!==undefined?st.md[k]:d;
function decide(st,k){const e=DIL[dilAt(st)].o[k][2];(st.dl=st.dl||{})[st.day]=k;st.md={d:st.day,...e};st.bud+=e.b||0;st.nap=e.n||0;}
let COST={guard:1,check:2,net:3,base:3};
const has=(st,u)=>st.up.some(x=>x.u===u),ihas=(st,u)=>(st.iup||[]).includes(u);
const nearest1=(lo,la)=>{const[x,y]=toXY(lo,la);return LANDI.reduce((a,b)=>Math.hypot(hx(a)-x,hy(a)-y)<=Math.hypot(hx(b)-x,hy(b)-y)?a:b)};
// Only documented first records are used here: the daily game's invented scenarios are left out.
const MORE={hornet:[{at:'Tetbury, England',real:'2016',lat:51.64,lon:-2.16,txt:'The first Asian hornets in mainland Britain were confirmed here. Inspectors found and destroyed the nest, which shows what early reporting can do.'}],
 racc:[{at:'Wolfshagen, near Berlin',real:'1945',lat:52.65,lon:13.85,txt:'About 25 raccoons escaped from a fur farm here at the end of the war and founded Germany\'s second big population.'}],
 knot:[{at:'Maesteg, Wales',real:'1886',lat:51.61,lon:-3.66,txt:'Japanese knotweed was found growing wild in Britain here for the first time, more than 30 years after gardeners had started planting it.'}],
 nzf:[{at:'Edinburgh',real:'1965',lat:55.96,lon:-3.21,txt:'The New Zealand flatworm was found at the Royal Botanic Garden, two years after Belfast. It had probably travelled in potted plants.'}],
 ambrosia:[{at:'Brandenburg, Germany',real:'1863',lat:52.4,lon:12.9,txt:'One of Europe\'s first records of wild ragweed comes from here. The seeds are thought to have arrived mixed in with red clover from North America.'}]};
SPECIES.forEach(s=>{if(!s.train)s.entry=s.entry.filter(e=>e.real).concat(MORE[s.id]||[])});
// The main population grows from the real entry point; young outposts have just hitch-hiked to cities.
function start(spi,ei,seed,kind){const sp=SPECIES[spi],en=sp.entry[ei]||sp.entry[0],st={v:1,kind:kind||'week',sp:spi,ei,seed,day:1,bud:BUD,S:Array(N).fill(-1),L:Array(N).fill(0),built:{},guard:[],heal:[],up:[],iup:[],dmg:[],used:{g:0,e:0},done:false};
 const su=i=>suit(sp,i),c=nearest1(en.lon,en.lat);st.S[c]=0;st.L[c]=3;const own=()=>LANDI.filter(i=>st.S[i]>=0);
 for(let m=1;m<MAIN;m++){const fr=[...new Set(own().flatMap(i=>LNB[i]))].filter(j=>st.S[j]<0&&su(j)>.15).sort((a,b)=>su(b)*(.5+hr(seed,'st',b))-su(a)*(.5+hr(seed,'st',a)));if(!fr.length)break;st.S[fr[0]]=0;st.L[fr[0]]=2}
 const far=LANDI.filter(i=>st.S[i]<0&&su(i)>.3&&own().every(j=>hdist(i,j)>1.9)).sort((a,b)=>(MAP.city[b]?1:0)*.5+su(b)*.5+hr(seed,'ou',b)-(MAP.city[a]?1:0)*.5-su(a)*.5-hr(seed,'ou',a));let n=0;
 for(const i of far){if(n>=OUT)break;if(own().every(j=>hdist(i,j)>1.9)){st.S[i]=0;st.L[i]=1;n++}}
 st.sites=[];LANDI.filter(i=>st.S[i]<0&&!MAP.city[i]&&LNB[i].length>2&&su(i)>.25&&own().some(j=>hdist(i,j)<4)).sort((a,b)=>hr(seed,'si',a)-hr(seed,'si',b)).forEach(i=>{if(st.sites.length<NS0&&st.sites.every(j=>hdist(i,j)>=1.9)&&own().every(j=>hdist(i,j)>1.2||st.L[j]<2))st.sites.push(i)});
 st.plan={f:[],j:null};return st}
const bioOn=st=>st.up.some(x=>x.u==='bio'&&st.day>=x.d+2);
const reach=st=>({base:BR+(has(st,'wide')?1:0),net:NR,check:2});
const cover=(st,t,i)=>Object.entries(st.built).some(([b,k])=>k===t&&hdist(+b,i)<reach(st)[t]+.3);
const sources=st=>LANDI.filter(i=>st.S[i]>=0&&st.L[i]>=2&&!(st.L[i]===3&&bioOn(st)));
const nearOwn=(st,j)=>LANDI.filter(i=>st.S[i]>=0).reduce((a,b)=>a===null||hdist(b,j)<hdist(a,j)?b:a,null);
// Tonight's forecast: 'front' targets are certain, 'jump' gives two cities and one of them is hit. In a duel the invader's plan is the forecast.
function forecast(st){const sp=spOf(st),E=evAt(st,st.day).id,out=[],src=sources(st),fr=new Set(src.flatMap(i=>LNB[i])),taken=new Set();
 const F=j=>{taken.add(j);out.push({j,k:'front',from:src.find(i=>LNB[i].includes(j)),stop:stopped(st,j,'front')})};
 const J=(j,hit)=>{taken.add(j);out.push({j,k:'jump',hit,from:nearOwn(st,j),stop:stopped(st,j,'jump')})};
 if(duel(st)){st.plan.f.forEach(j=>{if(fr.has(j)&&st.S[j]<0)F(j)});const q=st.plan.j;if(q!==null&&st.S[q]<0&&nearOwn(st,q)!==null){const d=decoy(st,q);if(hr(st.seed,'do',st.day)<.5){J(q,true);if(d!==null)J(d,false)}else{if(d!==null)J(d,false);J(q,true)}}return out}
 const rate=(RB+RM*sp.rate)*(E==='heat'?1.5:E==='cold'?.45:1)*md(st,'rate',1),jm=md(st,'jump',1);
 [...fr].sort((a,b)=>a-b).forEach(j=>{if(st.S[j]<0&&hr(st.seed,'f',st.day,j)<rate*suit(sp,j)*(E==='flood'&&MAP.river[j]?2.2:1))F(j)});
 for(let n=0;n<2;n++){if(E==='border'||jm===0||!((E==='trade'||jm===2)&&n===0||hr(st.seed,'jn',st.day,n)<(.3+1.6*sp.jump)*(has(st,'ban')?.5:1)))continue;
  const c=LANDI.filter(j=>MAP.city[j]&&st.S[j]<0&&!taken.has(j)&&suit(sp,j)>.25&&nearOwn(st,j)!==null&&hdist(nearOwn(st,j),j)<6).sort((a,b)=>hr(st.seed,'jc',st.day,n,a)-hr(st.seed,'jc',st.day,n,b)).slice(0,2);
  c.forEach((j,k)=>J(j,c.length===1||(hr(st.seed,'jw',st.day,n)<.5)===(k===0)))}
 return out}
function decoy(st,q){const c=LANDI.filter(j=>j!==q&&MAP.city[j]&&st.S[j]<0&&!st.plan.f.includes(j)&&suit(spOf(st),j)>.15&&hdist(nearOwn(st,j),j)<6).sort((a,b)=>hr(st.seed,'dc',st.day,a)-hr(st.seed,'dc',st.day,b));return c.length?c[0]:null}
function stopped(st,j,k){return st.guard.includes(j)?'guard':st.heal.includes(j)?'heal':has(st,'clean')&&MAP.river[j]?'clean':k==='jump'&&cover(st,'check',j)?'check':''}
function cost(st,t,i){if(t==='guard')return st.used.g<(has(st,'vol')?2:0)+md(st,'g',0)?0:1;if(t==='base')return COST.base-(has(st,'wide')?1:0);if(t==='net')return COST.net-(has(st,'app')?1:0);if(t==='check')return COST.check;
 const L=st.L[i];if(L===1&&has(st,'early')&&!st.used.e)return 0;return Math.max(1,CL[L]+(spOf(st).ctrl<.35?1:0)+(ihas(st,'tough')?1:0)-(cover(st,'base',i)?BOFF:0)-(L===3&&has(st,'kit')?2:0)+md(st,'c',0))}
function can(st,t,i){if(st.done)return'Finished';const o=st.S[i];if(t==='clear'){if(o<0)return'Nothing here'}else if(t==='guard'){if(o>=0)return'Already invaded';if(st.guard.includes(i))return'Guarded'}
 else{if(st.built[i])return'Already built';if(t==='check'&&!MAP.city[i])return'Cities only'}
 return cost(st,t,i)>st.bud?'Too expensive':''}
function act(st,t,i){if(can(st,t,i))return false;st.bud-=cost(st,t,i);if(t==='clear'){if(st.L[i]===1&&has(st,'early')&&!st.used.e)st.used.e=1;st.S[i]=-1;st.L[i]=0;if(has(st,'heal')&&!st.heal.includes(i))st.heal.push(i)}
 else if(t==='guard'){st.guard.push(i);st.used.g++}else st.built[i]=t;return true}
// Invader side (duels): growth is spent on neighbouring hexes, or on one hitch-hike a day to a city within reach.
const GB=3,GD=5,count=st=>st.S.filter(s=>s>=0).length,growth=st=>Math.max(1,GB+Math.floor(count(st)/GD)+(evAt(st,st.day).g||0)+(ihas(st,'grow')?1:0)+(st.boost||0));
function icost(st,t,j){if(t==='ride')return Math.max(1,(evAt(st,st.day).id==='trade'?1:3)-(ihas(st,'ride')?1:0));return suit(spOf(st),j)<.4&&!ihas(st,'adapt')&&!(evAt(st,st.day).id==='flood'&&MAP.river[j])?2:1}
const spent=st=>st.plan.f.reduce((t,j)=>t+icost(st,'grow',j),0)+(st.plan.j!==null?icost(st,'ride',st.plan.j):0);
function ican(st,t,j){if(st.S[j]>=0)return'Already yours';if(st.heal.includes(j)||has(st,'clean')&&MAP.river[j])return'Protected habitat';const left=growth(st)-spent(st);
 if(t==='grow'){if(st.plan.f.includes(j)||st.plan.j===j)return'Planned';if(!sources(st).some(i=>LNB[i].includes(j)))return'Not next to a settled population';if(suit(spOf(st),j)<.12)return'You cannot live here'}
 else{if(!MAP.city[j])return'Cities only';if(st.plan.j!==null)return'One ride a day';if(st.plan.f.includes(j))return'Planned';if(evAt(st,st.day).id==='border')return'No freight today';const o=nearOwn(st,j);if(o===null||hdist(o,j)>=6)return'Too far';if(suit(spOf(st),j)<.12)return'You cannot live here'}
 return icost(st,t,j)>left?'Not enough growth':''}
function iact(st,t,j){if(ican(st,t,j))return false;if(t==='grow')st.plan.f.push(j);else st.plan.j=j;return true}
const harmAt=(st,i)=>st.S[i]<0?0:st.sites.includes(i)?SW:1,damage=st=>LANDI.reduce((t,i)=>t+harmAt(st,i),0);
function night(st){const F=forecast(st),ev={in:[],stop:[],net:[],miss:[],dmg:0},nets=Object.entries(st.built).filter(([,k])=>k==='net').map(([i])=>({i:+i,n:NN+(has(st,'app')?1:0)}));
 const arr=F.filter(f=>{if(f.k==='jump'&&!f.hit)return false;if(f.stop){ev.stop.push(f);return false}return true}).sort((a,b)=>st.sites.includes(b.j)-st.sites.includes(a.j));
 for(const i of LANDI)if(st.S[i]>=0)st.L[i]=Math.min(3,st.L[i]+1);
 arr.forEach(f=>{const n=nets.find(n=>n.n>0&&hdist(n.i,f.j)<NR+.3);if(n){n.n--;ev.net.push(f);return}st.S[f.j]=0;st.L[f.j]=1;ev.in.push(f)});
 ev.dmg=damage(st)+md(st,'x',0);st.dmg.push(ev.dmg);st.guard=[];st.used={g:0,e:0};st.plan={f:[],j:null};st.boost=0;
 if(st.day===T)st.done=true;else{st.offer=offers(st);if(duel(st))st.ioffer=Object.keys(IUP).filter(u=>u==='hardy'||!ihas(st,u)).sort((a,b)=>hr(st.seed,'iu',st.day,a)-hr(st.seed,'iu',st.day,b)).slice(0,3);const keep=Math.min(KEEP,st.bud);st.day++;st.bud=BUD+keep+(evAt(st,st.day).b||0)+(has(st,'grant')?1:0)+(st.nap||0);st.nap=0}return ev}
function offers(st){return Object.keys(UP).filter(u=>!has(st,u)&&!(u==='bio'&&st.day>3)&&!(u==='grant'&&st.day>5)&&!(u==='ban'&&duel(st))).sort((a,b)=>hr(st.seed,'up',st.day,a)-hr(st.seed,'up',st.day,b)).slice(0,3)}
function choose(st,u){if(!(st.offer||[]).includes(u))return;st.up.push({u,d:st.day});st.offer=null;if(u==='fund')st.bud+=5;if(u==='grant')st.bud+=1}
function ichoose(st,u){if(!(st.ioffer||[]).includes(u))return;if(u==='hardy')st.boost=4;else st.iup.push(u);st.ioffer=null}
const copy=st=>JSON.parse(JSON.stringify(st)),total=st=>st.dmg.reduce((a,b)=>a+b,0);
function unchecked(spi,ei,seed){const s=start(spi,ei,seed);while(!s.done){night(s);s.offer=null}return s.dmg}
// Computer players. rookie and steady set the pace on the leaderboard; steady also defends against a solo invader, and sprawl attacks.
const rookie=st=>{for(let g=0;g<20;g++){const A=[...LANDI.filter(i=>st.S[i]>=0&&!can(st,'clear',i)).map(i=>['clear',i]),...forecast(st).filter(f=>!f.stop&&!can(st,'guard',f.j)).map(x=>['guard',x.j])];if(!A.length)break;act(st,...A[Math.floor(hr(st.seed,'cz',st.day,g)*A.length)])}};
const steady=st=>{const sp=spOf(st),v=i=>((st.sites.includes(i)?SW:1)*(1+.5*LNB[i].filter(j=>st.S[j]<0).length*suit(sp,i)))/Math.max(.5,cost(st,'clear',i));
 forecast(st).filter(f=>!f.stop&&st.sites.includes(f.j)).forEach(f=>act(st,'guard',f.j));
 for(let g=0;g<14;g++){const c=LANDI.filter(i=>st.S[i]>=0&&!can(st,'clear',i)).sort((a,b)=>v(b)-v(a))[0];if(c===undefined)break;act(st,'clear',c)}forecast(st).filter(f=>!f.stop).forEach(f=>act(st,'guard',f.j))};
const sprawl=st=>{const sp=spOf(st),v=j=>((st.sites.includes(j)?4:1)+.35*LNB[j].filter(k=>st.S[k]<0).length+.3*hr(st.seed,'sw',st.day,j))/icost(st,'grow',j);const r=LANDI.filter(j=>!ican(st,'ride',j)).sort((a,b)=>LNB[b].length*suit(sp,b)-LNB[a].length*suit(sp,a))[0];if(r!==undefined&&growth(st)>=5)iact(st,'ride',r);
 for(let g=0;g<20;g++){const c=LANDI.filter(j=>!ican(st,'grow',j)).sort((a,b)=>v(b)-v(a))[0];if(c===undefined)break;iact(st,'grow',c)}};
// expert: the best next step for the money, found by trying each one. Also the solo defender.
const acts=st=>{const A=[],F=forecast(st);LANDI.forEach(i=>{if(st.S[i]>=0&&!can(st,'clear',i))A.push(['clear',i])});F.forEach(f=>{if(!f.stop&&!can(st,'guard',f.j))A.push(['guard',f.j])});return A};
const nxt=s=>{const c=copy(s);night(c);return c.dmg[c.dmg.length-1]+(duel(c)?sources(c).length*.6:forecast(c).filter(f=>!f.stop).reduce((t,f)=>t+(c.sites.includes(f.j)?SW:1)*(f.k==='jump'?.5:1),0))};
const expert=st=>{for(let g=0;g<14;g++){const b=nxt(st);let best=null,bv=.01;acts(st).forEach(a=>{const c=copy(st),k=cost(st,...a);act(c,...a);const v=(b-nxt(c))/Math.max(.4,k);if(v>bv){bv=v;best=a}});if(!best)break;act(st,...best)}};
// what the invader must beat in a duel, and a good planner's score
const PAR={hornet:94,popillia:113,aedes:99,racc:124,harl:120,ambrosia:134,balsam:105,knot:135,nzf:105,obama:119},GOOD={aedes:76};
// how the computers decide: the affordable option with the lower damage two nights on
const settle=st=>{if(!needDl(st))return;const v=k=>{if(!dlOK(st,k))return 1e9;const c=copy(st);decide(c,k);for(let n=0;n<2&&!c.done;n++){steady(c);night(c);c.offer=null}return sum0(c.dmg)},a=v(0),b=v(1);decide(st,a<b?0:1)},sum0=a=>a.reduce((x,y)=>x+y,0);
