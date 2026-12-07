//LOGIC-START
const TURNS=7,MEFF=5,COST={survey:1,vol:2,ctrl:2,sent:3,cp:3,dog:2,edna:2,grow:1,hitch:2,hide:1},BIO=['med','atl','cont','bor','alp'];
const BNAME={med:'Mediterranean',atl:'Atlantic',cont:'Continental',bor:'Boreal',alp:'Alpine'};
const NNSS='https://www.nonnativespecies.org/',DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],SITEW=2,UNDOABLE=['cp','sent','hide'];
const EVENTS=[
 {id:'calm',t:'A quiet year',d:'No special conditions this turn.'},
 {id:'flood',t:'Floods',d:'Rivers burst their banks: spread into river hexes is doubled.',riv:2},
 {id:'trade',t:'Freight boom',d:'Trade is surging: long-distance jumps are twice as likely, and hitch-hiking costs 1.',jump:2,hitch:1},
 {id:'heat',t:'Heatwave',d:'A long, hot summer: spread is 40% faster.',rate:1.4},
 {id:'cold',t:'Harsh winter',d:'A cold winter: spread is halved.',rate:.5},
 {id:'media',t:'In the news',d:'The species is all over the news: public reports double, and so do mistaken ones.',rep:2,fake:2},
 {id:'cut',t:'Budget cut',d:'Funding is cut: managers have 1 less effort this turn.',eff:-1},
 {id:'grant',t:'Emergency grant',d:'New funding arrives: managers get 2 extra effort this turn.',eff:2},
 {id:'vols',t:'Volunteer drive',d:'A citizen-science drive: volunteer campaigns cost 1 this turn.',vol:1},
 {id:'border',t:'Border checks',d:'Inspections at ports and borders: no long-distance jumps this turn.',jump:0}];
/*SPECIES*/
const LANDI=[];for(let i=0;i<N;i++)if(MAP.land[i])LANDI.push(i);
const LNB=NB.map(a=>a.filter(j=>MAP.land[j]));
function nearLand(lon,lat){const[x,y]=toXY(lon,lat);let b=LANDI[0],bd=1e9;for(const i of LANDI){const d=Math.hypot(hx(i)-x,hy(i)-y);if(d<bd){bd=d;b=i}}return b}
const NEARC=Array.from({length:N},(_,i)=>{let b=null,bd=1e9;for(let j=0;j<N;j++)if(MAP.city[j]){const d=Math.hypot(hx(i)-hx(j),hy(i)-hy(j));if(d<bd){bd=d;b=j}}return b});
const hdist=(a,b)=>Math.hypot(hx(a)-hx(b),hy(a)-hy(b))/HW;
function hr(seed,...a){let h=(seed>>>0)^0x9e3779b9;for(let x of a){if(typeof x==='string'){let s=7;for(const ch of x)s=Math.imul(s^ch.charCodeAt(0),16777619);x=s}h=Math.imul(h^((x|0)+0x7f4a7c15),2654435761);h^=h>>>15}h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function suitOf(sp,i){if(!MAP.land[i])return 0;return Math.min(1,sp.b[MAP.bio[i]]+(MAP.river[i]?sp.rv:0)+(MAP.city[i]?sp.cy:0))}
function pick(w,u){const tot=w.reduce((a,b)=>a+b,0);u*=tot;for(let i=0;i<w.length;i++){u-=w[i];if(u<=0)return i}return w.length-1}
const SPP=st=>SPECIES[st.sp],count=st=>st.occ.filter(a=>a>=0).length;
const evAt=(st,t)=>t<=1?EVENTS[0]:EVENTS[Math.floor(hr(st.es,'ev',t)*EVENTS.length)];
const cost=(st,t)=>{const E=evAt(st,st.week);return t==='vol'&&E.vol?E.vol:t==='hitch'&&E.hitch?E.hitch:COST[t]};
const impOf=st=>count(st)+SITEW*st.sites.filter(i=>st.occ[i]>=0).length;
const lab=st=>st.day>0&&!st.kind?DAYS[st.week-1]:'Turn '+st.week;
function note(st,i,t){(st.hist[i]=st.hist[i]||[]).push(lab(st)+': '+t)}
function spread(st,wk,prot,cp){const sp=SPP(st),E=evAt(st,wk),add=new Set(),blk=j=>cp.some(c=>c===j||LNB[c].includes(j)),jm=E.jump??1;
 st.occ.forEach((a,i)=>{if(a<1)return;
  LNB[i].forEach(j=>{if(st.occ[j]<0&&hr(st.seed,'s',wk,i,j)<sp.rate*(E.rate||1)*(MAP.river[j]?E.riv||1:1)*st.su[j])add.add(j)});
  if(!blk(i)&&hr(st.seed,'j',wk,i)<sp.jump*jm){const near=LANDI.filter(j=>hdist(i,j)<6);
   const j=near[pick(near.map(j=>st.su[j]*(MAP.city[j]?4:1)),hr(st.seed,'jt',wk,i))];if(st.occ[j]<0&&!blk(j))add.add(j)}});
 st.occ=st.occ.map(a=>a<0?a:a+1);add.forEach(j=>{if(!prot.includes(j))st.occ[j]=0})}
function baseline(st){const b={seed:st.seed,es:st.es,sp:st.sp,su:st.su,sites:st.sites,occ:[...st.occ]};for(let w=1;w<=TURNS;w++)spread(b,w,[],[]);return b}
function reports(st,wk){const sp=SPP(st),E=evAt(st,wk),out=new Set(),occd=[],hid=st.hide||[],aw=st.aware||[];
 st.occ.forEach((a,i)=>{if(a<0)return;occd.push(i);if(hid.includes(i))return;
  const boost=(aw.some(w=>w.u>=wk&&hdist(w.c,i)<2.6)?2:1)*(E.rep||1);
  if(hr(st.seed,'r',wk,i)<Math.min(.85,(.12+.1*a)*sp.vis*boost))out.add(hr(st.seed,'rl',wk,i)<.25&&LNB[i].length?LNB[i][Math.floor(hr(st.seed,'rn',wk,i)*LNB[i].length)]:i)});
 if(st.role==='m'&&wk===1&&occd.length){const i=occd[Math.floor(hr(st.seed,'r1')*occd.length)];out.add(hr(st.seed,'r1b')<.6||!LNB[i].length?i:LNB[i][0])}
 for(let f=0;f<(E.fake||1);f++)if(hr(st.seed,'f',wk,f)<.45&&occd.length){const o=occd[0],near=LANDI.filter(j=>hdist(o,j)<5);out.add(near[Math.floor(hr(st.seed,'fc',wk,f)*near.length)])}
 return[...out]}
function pickSites(st){const c=LANDI.filter(i=>!MAP.city[i]&&hdist(i,st.entry)>=2.5&&hdist(i,st.entry)<=8&&st.su[i]>=.45).sort((a,b)=>hr(st.es,'site',a)-hr(st.es,'site',b)),out=[];
 for(const i of c){if(out.every(j=>hdist(i,j)>=3))out.push(i);if(out.length===3)break}return out}
function finalize(st){st.final=count(st);st.imp=impOf(st);st.slost=st.sites.filter(i=>st.occ[i]>=0).length}
function setBase(st,b){st.base=count(b);st.bimp=impOf(b)}
const NREAL=()=>SPECIES.filter(s=>!s.train).length;
function newGame(seed,day,role,spi,eii){const si=spi??(day>0?(day*3)%NREAL():Math.floor(hr(seed,'sp')*NREAL())),sp=SPECIES[si];
 const ei=eii??Math.floor(hr(seed,'ent')*sp.entry.length),en=sp.entry[ei],e=nearLand(en.lon,en.lat),su=Array.from({length:N},(_,i)=>+suitOf(sp,i).toFixed(3));
 const st={v:5,role,es:seed,seed:role==='m'?seed:seed+29,day,sp:si,ei,entry:e,y0:+((en.real||'').match(/\d{4}/)||[2026])[0],su,occ:Array(N).fill(-1),mark:Array(N).fill(''),
  hist:{},rep:[],searched:[],sAt:{},zone:{},treated:[],sent:[],cp:[],aware:[],hide:[],ai:null,week:1,ap:role==='m'?MEFF:3,k:0,bonus:0,log:[[]],fn:false,fp:false,jumps:0,hides:0,removed:0,done:false};
 st.sites=pickSites(st);st.occ[e]=1;
 if(role==='m'){spread(st,-1,[],[]);spread(st,0,[],[]);if(count(st)<2&&LNB[e].length){const j=LNB[e].reduce((b,j)=>su[j]>su[b]?j:b,LNB[e][0]);st.occ[j]=0}
  st.rep=reports(st,1)}
 setBase(st,baseline(st));return st}
const pd=(st,a,i)=>Math.min(.95,SPP(st).det+.12*a)*(i!==undefined&&(st.hide||[]).includes(i)?.25:1);
const hitchOK=(st,i)=>st.occ.some((a,j)=>a>=0&&(MAP.city[j]||LNB[j].some(c=>MAP.city[c]))&&hdist(i,j)<8);
const grow=st=>Math.min(8,3+Math.floor(count(st)/4));
function canAct(st,i,t){if(st.done||!MAP.land[i])return'';const o=st.occ[i];
 if(st.role==='m'){if(t==='cp'&&!MAP.city[i])return'Cities only';if(t==='cp'&&st.cp.includes(i))return'Already set';if(t==='sent'&&st.sent.includes(i))return'Already here'}
 else{if(t==='grow'){if(o>=0)return'Already yours';if(!LNB[i].some(j=>st.occ[j]>=0))return'Not next to you'}
  if(t==='hitch'){if(o>=0)return'Already yours';if(!hitchOK(st,i))return'No city route'}
  if(t==='hide'){if(o<0)return'Not yours';if(st.hide.includes(i))return'Already hidden'}}
 return st.ap<cost(st,t)?'Not enough':'ok'}
function act(st,i,t){const why=canAct(st,i,t);if(why!=='ok')return{msg:why?why+'.':''};
 if(UNDOABLE.includes(t)){const c=JSON.parse(JSON.stringify(st));delete c.undo;(st.undo=st.undo||[]).push(c)}else st.undo=[];
 st.ap-=cost(st,t);st.rec=st.rec||{};(st.rec[st.week]=st.rec[st.week]||[]).push([t,i]);const sp=SPP(st),a=st.occ[i],k=st.k++,u=hr(st.seed,'a',st.week,i,k),L=st.log[st.week-1];let msg;
 const miss=()=>{if(a>=0)st.fn=true;if(st.rep.includes(i)&&[i,...LNB[i]].every(j=>st.occ[j]<0))st.fp=true;st.searched.push(i);st.sAt[i]=st.week};
 if(t==='survey'){if(a>=0&&u<pd(st,a,i)){st.mark[i]='found';note(st,i,'surveyed and found it');msg='Found it! A confirmed population.';L.push('🟨')}
  else{miss();note(st,i,'surveyed, nothing seen');msg='Nothing seen here. That is not proof it is absent.';L.push('⬜')}}
 else if(t==='dog'){if(a>=0&&u<.9*((st.hide||[]).includes(i)?.5:1)){st.mark[i]='found';note(st,i,'detector dog found it');msg='The dog found it! A confirmed population.';L.push('🟨')}
  else{miss();note(st,i,'detector dog, nothing found');msg='The dog found nothing. Dogs are rarely wrong.';L.push('⬜')}}
 else if(t==='edna'){const area=[i,...LNB[i]],pos=area.some(j=>st.occ[j]>=0)&&u<.85;area.forEach(j=>st.zone[j]={w:st.week,p:pos});
  note(st,i,pos?'eDNA positive in this area':'eDNA negative in this area');msg=pos?'eDNA positive: it is somewhere in this hex or its neighbours.':'eDNA negative: probably nothing in this hex or its neighbours.';L.push(pos?'🧪':'⬜')}
 else if(t==='vol'){let f=0;[i,...LNB[i]].forEach((j,n)=>{const b=st.occ[j];if(b>=0&&hr(st.seed,'v',st.week,j,k,n)<.5*pd(st,b,j)){st.mark[j]='found';note(st,j,'confirmed by volunteers');f++}});
  st.aware.push({c:i,u:st.week+2});note(st,i,`volunteer campaign, ${f} found`);msg=(f?`Volunteers confirmed ${f} population${f>1?'s':''}.`:'Volunteers saw nothing.')+' Public reports nearby will double for 2 turns.';L.push(f?'🟨':'⬜')}
 else if(t==='ctrl'){st.treated.push(i);if(a>=0&&u<sp.ctrl){st.occ[i]=-1;st.mark[i]='';st.removed++;st.bonus++;(st.rmv=st.rmv||[]).push(i);note(st,i,'treated, population removed');msg='Removed! The board gives you +1 effort next turn.';L.push('🟩')}
  else if(a>=0){st.mark[i]='found';note(st,i,'treated, but it survived');msg='It survived treatment.';L.push('🟧')}
  else{note(st,i,'treated, nothing obvious there');msg='Treated. Nothing obvious was there.';L.push('⬜')}}
 else if(t==='sent'){st.sent.push(i);note(st,i,'sentinel trap installed');msg='Sentinel trap installed. It checks this hex at the start of every turn.';L.push('📷')}
 else if(t==='cp'){st.cp.push(i);note(st,i,'biosecurity checkpoint set up');msg='Checkpoint set up. No jumps into or out of this city and its neighbours.';L.push('🚧')}
 else if(t==='grow'){if(u<.15+.65*st.su[i]){st.occ[i]=0;note(st,i,'you spread here');msg='Established! A new population.';L.push('🟥')}else{note(st,i,'tried to spread, failed');msg='Could not establish. The habitat is too poor.';L.push('⬜')}}
 else if(t==='hitch'){st.jumps++;if(u<.15+.6*st.su[i]){st.occ[i]=0;note(st,i,'arrived by hitch-hiking');msg='You hitched a ride and established here!';L.push('🚚')}else{note(st,i,'hitch-hike failed');msg='The ride came, but you did not survive here.';L.push('⬜')}}
 else if(t==='hide'){st.hide.push(i);st.hides++;note(st,i,'lying low');msg='Lying low: harder to find and no public reports from here this turn.';L.push('🤫')}
 return{msg,ok:true}}
function undo(st){const u=st.undo||[];if(!u.length)return false;const prev=u.pop();Object.keys(st).forEach(k=>delete st[k]);Object.assign(st,prev,{undo:u});return true}
function aiTurn(st){const sp=SPP(st),E=evAt(st,st.week),ev={found:[],removed:[],survived:[],searched:[]};let b=Math.max(2,Math.min(24,5+3*(st.week-1))+2*(E.eff||0));
 const rep=reports(st,st.week);st.rep=rep;
 const known=st.occ.map((a,i)=>a>=0&&st.mark[i]==='found'?i:-1).filter(i=>i>=0).sort((x,y)=>(st.sites.includes(y)-st.sites.includes(x))||st.occ[y]-st.occ[x]);
 for(const i of known){if(b<2)break;b-=2;st.treated.push(i);if(hr(st.seed,'ai',st.week,i)<sp.ctrl){st.occ[i]=-1;st.mark[i]='';ev.removed.push(i);st.lost=(st.lost||0)+1;note(st,i,'manager removed you')}else{ev.survived.push(i);note(st,i,'survived treatment')}}
 const cand=[...new Set([...rep,...st.sites,...known.flatMap(i=>LNB[i]),...ev.removed.flatMap(i=>LNB[i])])];
 for(const c of cand){if(b<1)break;b--;ev.searched.push(c);const a=st.occ[c];
  if(a>=0&&st.mark[c]!=='found'&&hr(st.seed,'as',st.week,c)<pd(st,a)*(st.hide.includes(c)?.25:1)){st.mark[c]='found';ev.found.push(c);note(st,c,'spotted by the manager')}}
 return ev}
function sentinels(st,t){const ev=[];st.sent.forEach(i=>{const a=st.occ[i];if(a>=0&&st.mark[i]!=='found'&&hr(st.seed,'sn',t,i)<pd(st,a)+.15){st.mark[i]='found';note(st,i,'sentinel trap caught it');ev.push(i)}});return ev}
function endTurn(st){let ev=null;const left=st.ap;st.undo=[];
 if(st.role==='i')ev=aiTurn(st);
 spread(st,st.week,st.treated,st.cp);st.treated=[];st.searched=[];st.hide=[];st.week++;
 if(st.role==='i')st.ai=ev;
 if(st.week>TURNS||count(st)===0&&st.role==='i'){st.done=true;st.week=TURNS;finalize(st);st.rep=[];return ev}
 st.log.push([]);const E=evAt(st,st.week);
 if(st.role==='m'){st.ap=Math.max(1,MEFF+Math.min(3,left)+Math.min(2,st.bonus)+(E.eff||0));st.bonus=0;if(st.ghost)ghostMoves(st,st.week);ev=sentinels(st,st.week);st.rep=reports(st,st.week)}
 else st.ap=grow(st);
 return ev}
const tg=st=>SPP(st).tgt||[20,35];
function rating(st){const f=st.imp,b=Math.max(1,st.bimp);const T=tg(st);if(st.kind==='match')return f>=T[0]?'Invader wins':'Manager wins';
 const R=SPP(st).mr||[.25,.6];if(st.role==='m')return st.final===0?'Eradicated':f<=b*R[0]?'Contained':f<=b*R[1]?'Slowed':'Overrun';
 return st.final===0?'Wiped out':f>=T[1]?'Unstoppable':f>=T[0]?'Established':'Hanging on'}
function ghostMoves(st,t){((st.ghost.acts||{})[t]||[]).forEach(([a,i],n)=>{const u=hr(st.seed,'g',t,i,n);
 if(a==='hide'){if(st.occ[i]>=0)st.hide.push(i);return}if(st.occ[i]>=0)return;
 if(a==='grow'&&LNB[i].some(j=>st.occ[j]>=0)&&u<.15+.65*st.su[i])st.occ[i]=0;
 if(a==='hitch'&&hitchOK(st,i)&&u<.15+.6*st.su[i])st.occ[i]=0})}
function ghostBase(st){const b={seed:st.seed,es:st.es,sp:st.sp,su:st.su,sites:st.sites,occ:Array(N).fill(-1),hide:[],ghost:st.ghost};b.occ[st.entry]=1;ghostMoves(b,1);
 for(let w=1;w<=TURNS;w++){spread(b,w,[],[]);b.hide=[];if(w<TURNS)ghostMoves(b,w+1)}return b}
function newGhost(seed,spi,ei,g){const st=newGame(seed,0,'m',spi,ei);st.kind='ghost';st.ghost=g;st.occ=Array(N).fill(-1);st.occ[st.entry]=1;st.mark=Array(N).fill('');
 ghostMoves(st,1);st.rep=reports(st,1);setBase(st,ghostBase(st));return st}
function replay(md,me){const st=newGame(md.seed,0,'m',md.sp,md.ei);Object.assign(st,{kind:'match',code:md.code,me,occ:Array(N).fill(-1),phase:'i'});st.occ[st.entry]=1;st.base=0;st.bimp=1;
 const A=md.acts||{};let carry=0,bon=0;
 for(let t=1;t<=TURNS;t++){st.week=t;const E=evAt(st,t);st.role='i';st.ap=grow(st);const ia=(A.i||{})[t];if(!ia){st.phase='i';break}
  ia.forEach(([a,i])=>act(st,i,a));st.undo=[];st.role='m';st.rep=reports(st,t);st.ap=Math.max(1,MEFF+carry+bon+(E.eff||0));st.rmv=[];
  const ma=(A.m||{})[t];if(!ma){st.phase='m';break}
  ma.forEach(([a,i])=>act(st,i,a));st.undo=[];carry=Math.min(3,st.ap);bon=Math.min(2,st.bonus);st.bonus=0;st.ai={found:[],removed:st.rmv.slice(),survived:[],searched:st.searched.slice()};
  spread(st,t,st.treated,st.cp);st.treated=[];st.searched=[];st.hide=[];if(t<TURNS)sentinels(st,t+1);
  st.log.push([]);if(t===TURNS){st.done=true;finalize(st);st.phase='done'}}
 st.role=me;if(st.phase!==me)st.ap=0;st.rec={};return st}
//LOGIC-END
