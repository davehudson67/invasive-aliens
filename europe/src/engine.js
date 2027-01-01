// Hold the Line: rules. Everything the player needs is on the map; the only chance is which of two cities a hitch-hiker reaches.
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],T=7,KEEP=2;let BUD=6,CL=[0,2,4,6],RB=.35,RM=.9,BR=2,NR=1,NN=2,BOFF=3,SW=5,NS0=5;
const LANDI=[];for(let i=0;i<N;i++)if(MAP.land[i])LANDI.push(i);
const LNB=NB.map(a=>a.filter(j=>MAP.land[j])),hdist=(a,b)=>Math.hypot(hx(a)-hx(b),hy(a)-hy(b))/HW;
const within=(a,r)=>LANDI.filter(j=>hdist(a,j)<r+.3);
function hr(seed,...a){let h=(seed>>>0)^0x9e3779b9;for(let x of a){if(typeof x==='string'){let s=7;for(const ch of x)s=Math.imul(s^ch.charCodeAt(0),16777619);x=s}h=Math.imul(h^((x|0)+0x7f4a7c15),2654435761);h^=h>>>15}h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296}
const SP=id=>SPECIES.find(s=>s.id===id),suit=(sp,i)=>MAP.land[i]?Math.min(1,sp.b[MAP.bio[i]]+(MAP.river[i]?sp.rv:0)+(MAP.city[i]?sp.cy:0)):0;
// Each week: one alien arriving, one spreading, one established. harm = damage per hex per night.
const SCEN=[
 {t:'Three fronts',s:[['popillia',8.7,45.6,1,3],['hornet',.3,44.4,5,2],['harl',5,51,11,1]]},
 {t:'Wheels and water',s:[['obama',-1.5,47.2,1,2],['aedes',8.9,44.4,5,3],['knot',-1.5,52.5,11,1]]},
 {t:'The eastern flank',s:[['nzf',-3.2,55.9,1,3],['racc',9,51.1,5,2],['ambrosia',20,47,11,1]]}];
const EV=[{id:'calm',t:'Quiet day',d:'Nothing unusual.'},{id:'heat',t:'Heatwave',d:'Everything spreads faster tonight.'},{id:'cold',t:'Cold snap',d:'Everything spreads slower tonight.'},
 {id:'flood',t:'Floods',d:'River hexes are far more likely to be invaded tonight.'},{id:'trade',t:'Freight boom',d:'Every alien tries to hitch-hike tonight.'},{id:'border',t:'Port strike',d:'No freight moves, so nothing can hitch-hike tonight.'},
 {id:'grant',t:'Emergency grant',d:'2 extra budget today.',b:2},{id:'cut',t:'Budget cut',d:'1 less budget today.',b:-1}];
const evAt=(st,d)=>d<2?EV[0]:EV[Math.floor(hr(st.seed,'ev',d)*EV.length)];
const UP={grant:['Regular funding','1 extra budget every day.'],fund:['Emergency fund','5 extra budget tomorrow, once.'],heal:['Restore habitats','Hexes you clear can never be invaded again.'],
 wide:['Cross-border teams','Response bases reach 1 hex further and cost 1 less.'],app:['School reporting project','Reporting networks cost 1 less and catch 3 arrivals a night, not 2.'],ban:['Trade ban','The {j} can no longer hitch-hike.'],
 bio:['Biocontrol research','In 2 days, the {e} stops spreading and does half the damage.'],clean:['Check, clean, dry','Nothing can invade a river hex.'],vol:['Trained volunteers','Your first 2 guards each day are free.'],
 early:['Rapid response','Your first clearance of a new arrival each day is free.'],kit:['Specialist equipment','Clearing an entrenched population costs 2 less.']};
let COST={guard:1,check:2,net:3,base:3};
const has=(st,u)=>st.up.some(x=>x.u===u);
function start(k,seed){const sc=SCEN[k],sp=sc.s.map(([id,,,,h])=>({...SP(id),harm:h})),st={k,seed,day:1,bud:BUD,S:Array(N).fill(-1),L:Array(N).fill(0),built:{},guard:[],heal:[],up:[],dmg:[],used:{g:0,e:0},done:false};
 const order=sc.s.map((x,s)=>s).reverse();
 order.forEach(s=>{const[,lo,la,n]=sc.s[s],su=LANDI.map(i=>suit(sp[s],i)),c=LANDI.reduce((a,b)=>{const q=i=>{const[x,y]=toXY(lo,la);return Math.hypot(hx(i)-x,hy(i)-y)};return q(a)<=q(b)?a:b});
  const put=i=>{st.S[i]=s;st.L[i]=n===1?1:n>6?3:2};put(c);let m=1,g=0;while(m<n&&g++<60){const fr=[...new Set(LANDI.filter(i=>st.S[i]===s).flatMap(i=>LNB[i]))].filter(j=>st.S[j]<0&&suit(sp[s],j)>.2).sort((a,b)=>suit(sp[s],b)*(.5+hr(seed,'st',s,b))-suit(sp[s],a)*(.5+hr(seed,'st',s,a)));if(!fr.length)break;put(fr[0]);m++}});
 st.sites=[];LANDI.filter(i=>st.S[i]<0&&!MAP.city[i]&&LNB[i].length>3&&LNB[i].some(j=>LNB[j].some(k=>st.S[k]>=0))).sort((a,b)=>hr(seed,'si',a)-hr(seed,'si',b)).forEach(i=>{if(st.sites.length<NS0&&st.sites.every(j=>hdist(i,j)>=2.9))st.sites.push(i)});
 return st}
const spp=st=>st._sp||(Object.defineProperty(st,'_sp',{value:SCEN[st.k].s.map(([id,,,,h])=>({...SP(id),harm:h})),enumerable:false}),st._sp);
const bioOn=st=>st.up.some(x=>x.u==='bio'&&st.day>=x.d+2);
const reach=st=>({base:BR+(has(st,'wide')?1:0),net:NR,check:2});
const cover=(st,t,i)=>Object.entries(st.built).some(([b,k])=>k===t&&hdist(+b,i)<reach(st)[t]+.3);
// Tonight's forecast: 'front' targets are certain, 'jump' gives two cities and one of them is hit.
function forecast(st){const P=spp(st),E=evAt(st,st.day).id,out=[],taken={};
 P.forEach((sp,s)=>{if(s===2&&bioOn(st))return;const src=LANDI.filter(i=>st.S[i]===s&&st.L[i]>=2),rate=(RB+RM*sp.rate)*(E==='heat'?1.5:E==='cold'?.45:1),front=new Set(src.flatMap(i=>LNB[i]));
  front.forEach(j=>{if(st.S[j]>=0||taken[j]!==undefined)return;const su=suit(sp,j);if(hr(st.seed,'f',st.day,s,j)<rate*su*(E==='flood'&&MAP.river[j]?2.2:1)){taken[j]=s;out.push({s,j,k:'front',from:src.find(i=>LNB[i].includes(j)),stop:stopped(st,j,'front')})}});
  const on=E==='border'||(has(st,'ban')&&s===banned(st))?false:E==='trade'||hr(st.seed,'jn',st.day,s)<.25+1.6*sp.jump;
  if(on&&LANDI.some(i=>st.S[i]===s)&&(src.length||st.day>1)){const c=LANDI.filter(j=>MAP.city[j]&&st.S[j]<0&&taken[j]===undefined&&suit(sp,j)>.3&&LANDI.some(i=>st.S[i]===s&&hdist(i,j)<6)).sort((a,b)=>hr(st.seed,'jc',st.day,s,a)-hr(st.seed,'jc',st.day,s,b)).slice(0,2);
   c.forEach((j,n)=>{taken[j]=s;out.push({s,j,k:'jump',hit:c.length===1||(hr(st.seed,'jw',st.day,s)<.5)===(n===0),from:LANDI.filter(i=>st.S[i]===s).reduce((a,b)=>hdist(a,j)<=hdist(b,j)?a:b),stop:stopped(st,j,'jump')})})}});
 return out}
const banned=st=>spp(st).map((p,s)=>[p.jump*p.harm,s]).sort((a,b)=>b[0]-a[0])[0][1];
function stopped(st,j,k){return st.guard.includes(j)?'guard':st.heal.includes(j)?'heal':has(st,'clean')&&MAP.river[j]?'clean':k==='jump'&&cover(st,'check',j)?'check':''}
function cost(st,t,i){if(t==='guard')return has(st,'vol')&&st.used.g<2?0:1;if(t==='base')return COST.base-(has(st,'wide')?1:0);if(t==='net')return COST.net-(has(st,'app')?1:0);if(t==='check')return COST.check;
 const sp=spp(st)[st.S[i]],L=st.L[i];if(L===1&&has(st,'early')&&!st.used.e)return 0;return Math.max(1,CL[L]+(sp.ctrl<.35?1:0)-(cover(st,'base',i)?BOFF:0)-(L===3&&has(st,'kit')?2:0))}
function can(st,t,i){if(st.done)return'Finished';const o=st.S[i];if(t==='clear'){if(o<0)return'Nothing here'}else if(t==='guard'){if(o>=0)return'Already invaded';if(st.guard.includes(i))return'Guarded'}
 else{if(st.built[i])return'Already built';if(t==='check'&&!MAP.city[i])return'Cities only'}
 return cost(st,t,i)>st.bud?'Too expensive':''}
function act(st,t,i){if(can(st,t,i))return false;st.bud-=cost(st,t,i);if(t==='clear'){if(st.L[i]===1&&has(st,'early')&&!st.used.e)st.used.e=1;st.S[i]=-1;st.L[i]=0;if(has(st,'heal')&&!st.heal.includes(i))st.heal.push(i)}
 else if(t==='guard'){st.guard.push(i);st.used.g++}else st.built[i]=t;return true}
const harmAt=(st,i)=>{const s=st.S[i];return s<0?0:spp(st)[s].harm*(s===2&&bioOn(st)?.5:1)*(st.sites.includes(i)?SW:1)};
function night(st){const F=forecast(st),ev={in:[],stop:[],net:[],dmg:0},P=spp(st),nets=Object.entries(st.built).filter(([,k])=>k==='net').map(([i])=>({i:+i,n:NN+(has(st,'app')?1:0)}));
 const arr=F.filter(f=>{if(f.k==='jump'&&!f.hit)return false;if(f.stop){ev.stop.push(f);return false}return true}).sort((a,b)=>P[b.s].harm*(st.sites.includes(b.j)?SW:1)-P[a.s].harm*(st.sites.includes(a.j)?SW:1));
 for(const i of LANDI)if(st.S[i]>=0)st.L[i]=Math.min(3,st.L[i]+1);
 arr.forEach(f=>{const n=nets.find(n=>n.n>0&&hdist(n.i,f.j)<NR+.3);if(n){n.n--;ev.net.push(f);return}st.S[f.j]=f.s;st.L[f.j]=1;ev.in.push(f)});
 ev.dmg=Math.round(LANDI.reduce((t,i)=>t+harmAt(st,i),0));st.dmg.push(ev.dmg);st.guard=[];st.used={g:0,e:0};
 if(st.day===T)st.done=true;else{st.carry=Math.min(KEEP,st.bud);st.offer=offers(st);st.day++;st.bud=BUD+st.carry+(evAt(st,st.day).b||0)+(has(st,'grant')?1:0)}return ev}
function offers(st){return Object.keys(UP).filter(u=>!has(st,u)&&!(u==='bio'&&st.day>3)&&!(u==='grant'&&st.day>5)).sort((a,b)=>hr(st.seed,'up',st.day,a)-hr(st.seed,'up',st.day,b)).slice(0,3)}
function choose(st,u){st.up.push({u,d:st.day});st.offer=null;if(u==='fund')st.bud+=5;if(u==='grant')st.bud+=1}
const copy=st=>{const c=JSON.parse(JSON.stringify(st));return c},total=st=>st.dmg.reduce((a,b)=>a+b,0);
function unchecked(k,seed){const s=start(k,seed);while(!s.done){night(s);s.offer=null}return s.dmg}
