const APPS={plant:{name:'PlantAlert',url:'https://onestop-project.eu/',what:'Photograph and report invasive plants you spot, so experts can verify them and act early.'},
 flat:{name:'Flatworm app',url:'https://onestop-project.eu/',what:'Check under pots and paving, and report flatworms you find, so their spread can be mapped.'}};
const $=id=>document.getElementById(id),S=()=>SPECIES[st.sp],EN=()=>S().entry[st.ei];
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=new Date(),DN=Math.round((new Date(now.getFullYear(),now.getMonth(),now.getDate())-new Date(2026,10,30))/864e5),WEEK=Math.floor(DN/7)+1,DOW=DN%7;
const yr=t=>st.y0+(t-1)*S().ypt,ylab=y=>S().ypt<1?(y%1?'autumn ':'spring ')+Math.floor(y):`${y}`,span=t=>{const a=yr(t),b=a+S().ypt-1;if(S().ypt<1)return ylab(a);return b>a?`${a}–${String(b).slice(-2)}`:`${a}`},locked=()=>st.kind==='match'?!st.done&&st.phase!==st.me:st.day>0&&!st.done&&st.week>DOW+1;
const KIND=()=>st.kind==='training'?'Training':st.kind==='ghost'?'Ghost challenge':st.kind==='match'?'Match '+st.code:st.day>0?`Week #${st.day}`:'Practice round';
const WKLY=()=>!st.kind&&st.day>0;
let st,sel=null,hab=false,zoom=false;
const SC=20,P=([x,y])=>`${(x*SC).toFixed(1)},${(y*SC).toFixed(1)}`,VW=(HW*(C+.5))*SC,VH=(VS*(R-1)+2*HR)*SC;
const HEX=Array.from({length:6},(_,k)=>{const a=Math.PI/180*(60*k-30);return`${((HR*SC-.5)*Math.cos(a)).toFixed(2)},${((HR*SC-.5)*Math.sin(a)).toFixed(2)}`}).join(' ');
const BCOL={med:'#e2b860',atl:'#73c25e',cont:'#b9d363',bor:'#3b7a57',alp:'#dbe4ea'};
const DECO={med:'<use href="#olive"/>',atl:'<use href="#oak"/>',cont:'<use href="#field"/>',bor:'<use href="#pine"/>',alp:'<use href="#peak"/>'};
// Rivers: one smooth line each along the real course. A river reaching the sea is cut at its last land hex and
// ends at the middle of that hex's edge facing the sea, so every mouth meets the coast squarely.
const RIVERP=(()=>{const ALL=Array.from({length:R*C},(_,k)=>k),at=([x,y])=>{let b=0,bd=1e9;for(const k of ALL){const d=(hx(k)-x)**2+(hy(k)-y)**2;if(d<bd){bd=d;b=k}}return b};
 const d=RIVERS.map(r=>{const q=r.map(p=>toXY(...p));let pts=[];
 for(let k=0;k<q.length-1;k++){const p0=q[Math.max(0,k-1)],p1=q[k],p2=q[k+1],p3=q[Math.min(q.length-1,k+2)];
  for(let t=0;t<1;t+=1/6){const t2=t*t,t3=t2*t,f=(a,b,c,e)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-e)*t2+(-a+3*b-3*c+e)*t3);pts.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}
 pts.push(q[q.length-1]);const hs=pts.map(at);
 let s0=hs.findIndex(h=>MAP.land[h]);if(s0<0)return'';pts=pts.slice(s0);const H=hs.slice(s0);
 let e=H.findIndex(h=>!MAP.land[h]);const last=e<0?H.length-1:e-1,lh=H[last];pts=pts.slice(0,last+1);
 const sea=NB[lh].filter(n=>!MAP.land[n]);if(sea.length){const tgt=e<0?pts[pts.length-1]:[hx(H[e]),hy(H[e])],
  sn=sea.reduce((a,b)=>((hx(a)-tgt[0])**2+(hy(a)-tgt[1])**2)<=((hx(b)-tgt[0])**2+(hy(b)-tgt[1])**2)?a:b),
  mid=[hx(lh)+(hx(sn)-hx(lh))*.47,hy(lh)+(hy(sn)-hy(lh))*.47];while(pts.length>2&&H[pts.length-1]===lh&&Math.hypot(pts[pts.length-1][0]-hx(lh),pts[pts.length-1][1]-hy(lh))>Math.hypot(mid[0]-hx(lh),mid[1]-hy(lh))*.9)pts.pop();pts.push(mid)}
 return'M'+pts.map(P).join('L')}).filter(Boolean);
 const clip=LANDI.map(i=>`<polygon transform="translate(${(hx(i)*SC).toFixed(1)} ${(hy(i)*SC).toFixed(1)})" points="${HEX}"/>`).join('');
 return`<clipPath id="landclip">${clip}</clipPath><g class="rv" clip-path="url(#landclip)">${d.map(x=>`<path d="${x}"/>`).join('')}</g>`})();
const LBLS=LANDI.filter(i=>MAP.city[i]).map(i=>`<text class="lbl" x="${(hx(i)*SC).toFixed(1)}" y="${(hy(i)*SC+15).toFixed(1)}" text-anchor="middle">${MAP.city[i].n}</text>`).join('');
const appOf=sp=>sp.app?APPS[sp.app]:null,KEY=r=>'ia5-'+r;
// career
const RANKS=[[0,'Field Surveyor'],[300,'Regional Officer'],[800,'National Coordinator'],[1600,'EU Biosecurity Lead'],[3000,'OneSTOP Fellow']];
const TOOLS={dog:{r:1,n:'Detector dogs',d:'Search one hex with a trained dog: finds it 9 times in 10, even new arrivals.'},edna:{r:2,n:'eDNA sampling',d:'Sample a hex and its neighbours for DNA traces: tells you if it is in the area, but not exactly where.'}};
const BADGES={erad:['First eradication','Eradicate a weekly alien as manager.'],sites:['Guardian','Finish a week with all three protected sites safe.'],unstop:['Unstoppable','Reach Unstoppable as the invader.'],harl:['Against the odds','Contain or eradicate the harlequin ladybird.'],
 streak7:['Every day counts','Play a turn on 7 days in a row.'],ghost:['Ghostbuster','Contain or eradicate a ghost invader.'],match:['Head to head','Win a match against a friend.'],guide:['Naturalist','Unlock every field guide card.'],season:['Season complete','Finish a full career season.']};
const rankOf=xp=>{let r=0;RANKS.forEach(([x],k)=>{if(xp>=x)r=k});return r};
function car(){let c=get('ia-career',null);if(!c){c={len:4,start:WEEK,season:1,xp:0,sxp:0,rep:50,weeks:{},legacy:{},badges:[],days:{},rev:{}};put('ia-career',c)}return c}
function saveCar(c){put('ia-career',c);hdr();pushCareer()}
function addXP(c,n){const r0=rankOf(c.xp);c.xp+=n;c.sxp=(c.sxp||0)+n;if(rankOf(c.xp)>r0)setTimeout(()=>promo(rankOf(c.xp)),1800);return n}
function badge(c,k){if(!c.badges.includes(k)){c.badges.push(k);setTimeout(()=>say(`Badge earned: ${BADGES[k][0]}!`),2200)}}
const seasonEnd=c=>c.start+c.len-1,seasonOver=c=>WEEK>seasonEnd(c);
const health=c=>Math.max(0,Math.round(100-1.2*Object.values(c.legacy).reduce((t,l)=>t+l.h.length,0)));
const GATE={vol:2,sent:3,cp:4,hitch:2,hide:3};
const NEWB=()=>st&&st.kind==='training';
const unlocked=t=>(!TOOLS[t]||rankOf(car().xp)>=TOOLS[t].r)&&!(NEWB()&&GATE[t]&&st.week<GATE[t]);
const TNEW={vol:'Volunteer campaigns: check a hex and its six neighbours at once, and double public reports nearby for two turns.',sent:'Sentinel traps: they check their hex automatically at the start of every turn.',cp:'Checkpoints: placed on a city, they stop long-distance jumps into or out of it.',hitch:'Hitch-hiking: jump up to 8 hexes from a city, like real invaders moving with trade.',hide:'Lying low: much harder to find, and no public reports from that hex this turn.'};
function newTools(){if(!NEWB())return false;const seenT=get('ia-newtool',[]),fresh=Object.keys(GATE).filter(t=>ACTS[st.role].some(a=>a[0]===t)&&GATE[t]===st.week&&!seenT.includes(t));
 if(!fresh.length)return false;put('ia-newtool',seenT.concat(fresh));open(`<p style="color:var(--mut);margin:0">New today</p><h2>New tool unlocked</h2>${fresh.map(t=>`<div class="real"><p style="margin:0">${TNEW[t]}</p></div>`).join('')}<div class="row"><button class="btn p" data-close>Try it</button></div>`);return true}
function hdr(){const c=car();$('dayl').textContent=st?(WKLY()?`Week #${st.day}`:RANKS[rankOf(c.xp)][1]):''}
const ACTS={m:[['survey','Survey','this hex'],['vol',null,'hex + ring'],['ctrl','Treat','remove'],['dog','Detector dogs','reliable search'],['edna','eDNA','is it nearby?'],['sent','Sentinel trap','checks every turn'],['cp','Checkpoint','city: blocks jumps']],
 i:[['grow','Spread','next to you'],['hitch','Hitch-hike','via a city, up to 8 hexes'],['hide','Lie low','harder to find']]};
function save(){if(WKLY())put(KEY(st.role),st)}
function seen(){if(S().train)return;const s=get('ia-seen',[]);if(!s.includes(S().id)){s.push(S().id);put('ia-seen',s)}if(s.length===SPECIES.length){const c=car();if(!c.badges.includes('guide')){badge(c,'guide');saveCar(c)}}}
const placeName=i=>MAP.city[i]?MAP.city[i].n:`Near ${MAP.city[NEARC[i]].n}`;
const BADGE={survey:'🔍',vol:'🙋',ctrl:'🛡️',sent:'📷',cp:'🚧',dog:'🐕',edna:'🧬',grow:'🌱',hitch:'🚚',hide:'🤫'},AREA={vol:'v',edna:'e',cp:'c'};
const actWk=()=>st.done?0:locked()&&st.kind!=='match'?st.week-1:st.week;
function marks(){const B={},A={},R=(st.rec&&st.rec[actWk()])||[];
 R.forEach(([t,i])=>{(B[i]=B[i]||[]).includes(t)||B[i].push(t);if(AREA[t])[i,...LNB[i]].forEach(j=>{A[j]=A[j]||AREA[t]})});
 if(st.role==='m'&&!st.done)st.cp.forEach(c=>[c,...LNB[c]].forEach(j=>{A[j]=A[j]||'c'}));return{B,A}}
// One colour per hex state, readable even zoomed out: confirmed, reported, recently searched and clear, removed; invader: your populations, spotted.
function tint(i){if(st.done)return st.occ[i]>=0?(st.role==='i'||st.mark[i]==='found'?'found':'miss'):'';const k=st.mark[i];
 if(st.role==='i')return st.occ[i]>=0?(k==='found'?'found':'mine'):'';
 if(k==='found')return'found';if(st.rmW&&st.rmW[i]!==undefined&&st.week-st.rmW[i]<2)return'rm';if(st.rep.includes(i))return'rep';
 const sa=st.sAt?st.sAt[i]:undefined;return sa!==undefined&&st.week-sa<2?'clear':''}
const LABEL={survey:'Survey',vol:'Volunteers',ctrl:'Treat',sent:'Trap',cp:'Checkpoint',dog:'Dog',edna:'eDNA',grow:'Spread',hitch:'Hitch-hike',hide:'Lie low'};
function actsBar(){const el=$('acts'),R=(st.rec&&st.rec[actWk()])||[];el.hidden=!R.length||st.done;if(el.hidden)return;
 el.innerHTML=R.map(([t,i])=>`<button class="chip${i===sel?' on':''}" data-hex="${i}">${BADGE[t]} ${LABEL[t]} · ${placeName(i).replace('Near ','')}</button>`).join('');el.scrollLeft=9999}
function centreOn(i){if(!zoom)return;const b=$('board'),s=$('map');b.scrollTo({left:hx(i)*SC/VW*s.clientWidth-b.clientWidth/2,top:hy(i)*SC/VH*s.clientHeight-b.clientHeight/2,behavior:'smooth'})}
const NAMES={survey:'surveyed',vol:'volunteer campaign',ctrl:'treated',sent:'sentinel trap set',cp:'checkpoint set',dog:'detector dog',edna:'eDNA sample',grow:'tried to spread',hitch:'tried to hitch-hike',hide:'lying low'};
function draw(){const sp=S(),m=$('map'),inv=st.role==='i',ai=st.ai||{found:[],removed:[],survived:[],searched:[]},MK=marks();
 m.setAttribute('viewBox',`0 0 ${VW.toFixed(1)} ${VH.toFixed(1)}`);
 let h=`<rect width="${VW.toFixed(1)}" height="${VH.toFixed(1)}" fill="url(#waves)"/>`,top='',bt='',ol='';
 for(const i of LANDI){const x=(hx(i)*SC).toFixed(1),y=(hy(i)*SC).toFixed(1),b=MAP.bio[i],cty=MAP.city[i];
  const fill=hab?`color-mix(in oklab,#2d4f3c,#ff4d6d ${Math.round(st.su[i]*100)}%)`:BCOL[b];
  h+=`<g class="hx" data-i="${i}" transform="translate(${x} ${y})"><polygon points="${HEX}" fill="${fill}"/></g>`;
  ol+=`<g class="ho${st.treated.includes(i)?' prot':''}" transform="translate(${x} ${y})"><polygon points="${HEX}"/>${hab?'':cty?`<use href="#${cty.cap?'tower':'house'}" transform="scale(.85)"/>`:DECO[b]}</g>`;
  let mk='';const a=st.occ[i],k=st.mark[i],sa=st.sAt?st.sAt[i]:undefined,zn=st.zone?st.zone[i]:undefined;
  const tn=tint(i);if(tn)mk+=`<polygon points="${HEX}" class="tint t-${tn}"/>`;
  if(MK.A[i])mk+=`<polygon points="${HEX}" class="area a-${MK.A[i]}"/>`;
  if(st.sites.includes(i))mk+=`<use href="#site" x="-9" y="-8"/>`;
  if(!inv&&zn&&st.week-zn.w<2&&!st.done)mk+=`<polygon points="${HEX}" class="${zn.p?'zp':'zn'}"/>`;
  if(st.cp.includes(i))mk+='<use href="#cpm" y="11"/>';
  if(st.sent.includes(i))mk+='<use href="#sent" x="-9" y="7" transform="scale(.9)"/>';
  if(inv){if(a>=0)mk+=`<g class="pop"><use href="#alien" y="2"/></g>${k==='found'&&!st.done?'<circle r="12.5" class="spot"/>':''}`;
   else if(ai.removed.includes(i))mk+='<use href="#cross"/>';
   else if(ai.searched.includes(i)&&!st.done)mk+='<use href="#magr" transform="scale(.8)"/>';
   if(st.hide.includes(i))mk+='<use href="#hide" x="9" y="-7" transform="scale(.8)"/>'}
  else if(st.done&&a>=0)mk+=`${k==='found'?'':'<circle r="12" class="miss"/>'}<g class="pop"><use href="#alien" y="2"/></g>`;
  else if(k==='found')mk+='<g class="pop"><use href="#alien" y="2"/></g>';
  else if(st.treated.includes(i))mk+='<use href="#shield"/>';
  else if(st.rmW&&st.rmW[i]!==undefined&&st.week-st.rmW[i]<2&&!st.done)mk+='<use href="#cross"/>';
  else if(sa!==undefined&&st.week-sa<3&&!st.done)mk+=`<use href="#mag" opacity="${[1,.6,.3][st.week-sa]}"/>`;
  if(st.rep.includes(i))mk+='<g class="pop"><use href="#pin" x="8" y="-4"/></g>';
  if(MK.B[i])bt+=`<g transform="translate(${x} ${y})" pointer-events="none"><polygon points="${HEX}" class="acted"/>`+MK.B[i].slice(-2).map((t,n,A)=>`<g class="bdgm" transform="translate(${A.length>1?(n?7:-7):0} -10)"><circle r="7.4"/><text y="3.4" text-anchor="middle">${BADGE[t]}</text></g>`).join('')+'</g>';
  if(i===sel)mk+=`<polygon class="sel" points="${HEX}"/>`;
  if(mk)top+=`<g transform="translate(${x} ${y})" pointer-events="none">${mk}</g>`}
 m.innerHTML=h+RIVERP+`<g class="hol">${ol}</g>`+LBLS+top+bt;hdr();actsBar();
 $('spName').textContent=sp.name;$('spUse').setAttribute('href','#sp-'+sp.id);
 $('bRole').innerHTML=WKLY()?`${inv?'Invader':'Manager'} ⇄`:KIND()+' ▾';$('bRole').classList.toggle('inv',inv);$('bRole').setAttribute('aria-label',WKLY()?`Playing as ${inv?'invader':'manager'}. Switch side`:'Game menu');put('ia-role',st.role);
 const E=evAt(st,st.week),ch=st.dl&&st.dl[st.week];$('evb').classList.toggle('dlp',needDl());$('evb').innerHTML=st.done?'<b>Game over</b> · tap any hex to see its story':needDl()?`<b>Today's dilemma:</b> ${dlAt(st,st.week).t}. Tap to decide.`:`<b>${E.t}</b> · ${E.d}${ch!==undefined&&dlOK(st)?` · <i>You chose: ${dlAt(st,st.week).o[ch].l.toLowerCase()}</i>`:''}`;
 $('wk').hidden=!st.done;$('wk').textContent='Game over';$('tl').innerHTML=tlHTML();
 const eff=st.done||locked()?0:st.ap;$('effn').textContent=eff;$('effl').textContent=`${inv?'growth':'effort'} left`;document.querySelector('.eff').style.display=st.done||locked()?'none':'';$('bEnd').style.flex=st.done||locked()?'1':'';
 $('pips').style.width=Math.min(100,100*eff/(inv?8:MEFF+5))+'%';
 $('bUndo').hidden=!(st.undo&&st.undo.length)||locked()||st.done;
 $('bEnd').textContent=st.done?'Results':locked()?(st.kind==='match'?'Waiting for your opponent':'Done for today · see your rank'):st.kind==='match'?'Send turn':st.week===TURNS?'Final turn':'End turn';
 $('bHab').setAttribute('aria-pressed',hab);$('bZoom').setAttribute('aria-pressed',zoom);$('board').classList.toggle('zoom',zoom);inspect();coach()}
let moreOpen=false;
const KEYS=inv=>`<div class="keyrow" style="font-size:15px;gap:8px 18px">${(inv?[['mine','Your populations'],['found','Spotted by the manager']]:[['found','Confirmed'],['rep','Reported by the public'],['clear','Searched, nothing seen'],['rm','Removed']]).map(([c,l])=>`<span><svg viewBox="-12 -12 24 24"><polygon points="${HEX}" class="tint t-${c}" style="stroke:#0004;stroke-width:1;fill-opacity:.9"/></svg>${l}</span>`).join('')}<span><svg viewBox="-12 -12 24 24"><polygon points="${HEX}" class="acted"/></svg>Done this turn</span>${inv?'':'<span><svg viewBox="-12 -12 24 24"><polygon points="'+HEX+'" class="area a-v"/></svg>Area covered</span>'}<span><svg viewBox="-8 -8 16 16"><use href="#site"/></svg>Protected site</span>${inv?'':'<span><svg viewBox="-7 -8 14 13"><use href="#sent"/></svg>Trap</span><span><svg viewBox="-9 -4 18 8"><use href="#cpm"/></svg>Checkpoint</span>'}</div>`;
function keySheet(){open(`<h2>Map key</h2>${KEYS(st.role==='i')}<p class="fine">What you have done this turn is also listed along the bottom of the map. Tap one to jump to it. <b>Habitat</b> shades the map by how well this alien could live there: redder is better for it.</p><div class="row"><button class="btn p" data-close>OK</button></div>`)}
function inspect(){const el=$('insp'),inv=st.role==='i';el.hidden=sel===null;if(sel===null){el.innerHTML='';return}
 const i=sel,sp=S(),hs=(st.hist[i]||[]).slice(-3),a=st.occ[i],sa=st.sAt?st.sAt[i]:undefined,zn=st.zone?st.zone[i]:undefined;
 let status=inv?(a>=0?(st.mark[i]==='found'?'Yours, and the manager knows':'Yours, undetected'):'Not yours yet'):(st.done?(a>=0?'It was here':'Clear'):st.mark[i]==='found'?'Confirmed population':st.rep.includes(i)?'Sighting reported':'Unknown');
 if(!inv&&!st.done&&st.mark[i]!=='found'&&sa!==undefined)status+=st.week===sa?' · searched this turn':` · searched ${st.week-sa} turn${st.week-sa>1?'s':''} ago`;
 if(!inv&&!st.done&&zn&&st.week-zn.w<2)status+=zn.p?' · eDNA positive nearby':' · eDNA negative';
 const done=(marks().B[i]||[]);if(done.length&&!st.done)status+=` · ${done.map(t=>NAMES[t]).join(', ')}`;
 const T=st.done||locked()?[]:ACTS[st.role].filter(([t])=>unlocked(t)),nm=(t,n)=>n?LABEL[t]:appOf(sp)?appOf(sp).name.replace(' app',''):'Volunteers';
 const acts=T.map(([t,n])=>{const w=canAct(st,i,t),k=cost(st,t);return`<button class="act${w==='ok'?' hot':''}" data-a="${t}" aria-disabled="${w!=='ok'}"><span>${BADGE[t]}</span><b>${nm(t,n)}</b><small>${w==='ok'||w==='Not enough'?`costs ${k}`:w}</small></button>`}).join('');
 el.innerHTML=`<div class="ih"><h3>${placeName(i)}</h3><span>${status}</span><button data-x aria-label="Close">✕</button></div>${acts?`<div class="acts" style="grid-template-columns:repeat(${T.length>5?Math.ceil(T.length/2):T.length},minmax(0,1fr))">${acts}</div>`:''}
 <details class="more"${moreOpen||st.done?' open':''}><summary>Habitat ${Math.round(st.su[i]*100)}% · ${BNAME[MAP.bio[i]]}${MAP.river[i]?' · river':''}${MAP.city[i]?' · city':''}${st.sites.includes(i)?' · ⭐ protected':''}</summary>${st.sites.includes(i)?'<p class="sitenote">Protected nature site: it counts triple if the alien holds it at the end.</p>':''}${hs.length?`<ul class="hist">${hs.map(t=>`<li>${t}</li>`).join('')}</ul>`:'<p>No activity here yet.</p>'}${T.length?`<p>${T.map(([t,n,c])=>`<b>${nm(t,n)}</b>: ${c}`).join(' · ')}</p>`:''}</details>`;el.scrollTop=0;
 el.querySelector('details').addEventListener('toggle',e=>{if(!st.done)moreOpen=e.target.open})}
// Keep the tapped hex in view when the panel opens and the map gets shorter.
function reveal(){if(!zoom||sel===null)return;const b=$('board'),s=$('map'),x=hx(sel)*SC/VW*s.clientWidth-b.scrollLeft,y=hy(sel)*SC/VH*s.clientHeight-b.scrollTop,h=b.clientHeight,w=b.clientWidth;
 if(y>h-80||y<30||x<30||x>w-30)b.scrollTo({left:x<30||x>w-30?b.scrollLeft+x-w/2:b.scrollLeft,top:y>h-80||y<30?b.scrollTop+y-h/2:b.scrollTop,behavior:'smooth'})}
// tutorial
const TUT=['New here? Yellow pins are public sighting reports. Tap a hex that has a pin.','This panel shows the hex: its habitat, its history and what you can do. Tap Survey to search it.','Spend the rest of your effort, and treat anything you find. Then press End turn.','Each turn brings an event (above the map) and the alien spreads. Searched hexes fade as the information ages. Good luck!'];
function coach(){const t=get('ia-tut',0),el=$('coach');if(t>=TUT.length||st.kind!=='training'||st.done){el.hidden=true;return}
 el.hidden=false;el.innerHTML=`<span>${TUT[t]}</span><button data-tut="${t===TUT.length-1?'done':'skip'}">${t===TUT.length-1?'Got it':'Skip'}</button>`}
function tut(step){const t=get('ia-tut',0);if(t===step){put('ia-tut',t+1);coach()}}
$('coach').addEventListener('click',e=>{const b=e.target.closest('[data-tut]');if(b){put('ia-tut',99);coach()}});
function focus(){if(!zoom)return;const b=$('board'),s=$('map'),f=st.occ.map((a,i)=>(st.role==='i'?a>=0:st.mark[i]==='found'||st.rep.includes(i))?i:-1).filter(i=>i>=0),c=f.length?f:[st.entry];
 const fx=c.reduce((t,i)=>t+hx(i),0)/c.length*SC/VW,fy=c.reduce((t,i)=>t+hy(i),0)/c.length*SC/VH;
 b.scrollLeft=fx*s.clientWidth-b.clientWidth/2;b.scrollTop=fy*s.clientHeight-b.clientHeight/2}
let msgT=null;const say=t=>{const m=$('msg');m.textContent=t;m.classList.toggle('on',!!t);clearTimeout(msgT);msgT=setTimeout(()=>m.classList.remove('on'),2500+55*String(t).length)};
$('map').addEventListener('click',e=>{const g=e.target.closest('[data-i]');if(!g)return;const i=+g.dataset.i;sel=sel===i?null:i;if(sel!==null&&st.rep.includes(sel))tut(0);draw();reveal()});
$('insp').addEventListener('click',e=>{if(e.target.closest('[data-x]')){sel=null;draw();return}const b=e.target.closest('[data-a]');if(!b||sel===null)return;
 if(locked()){say(st.kind==='match'?'Waiting for your opponent to move.':`Today's turn is played. Come back tomorrow.`);return}
 const r=act(st,sel,b.dataset.a);if(r&&r.msg)say(r.msg);if(r&&r.ok){tut(0);tut(1)}save();draw()});
$('bUndo').addEventListener('click',()=>{if(undo(st)){say('Undone.');save();draw()}});
$('evb').addEventListener('click',()=>{if(needDl()){dilemma();return}const E=evAt(st,st.week);open(`<h2>${E.t}</h2><p>${E.d}</p><p class="fine">Every player gets the same events on the same day. They are drawn from: ${EVENTS.map(e=>e.t.toLowerCase()).join(', ')}.</p><div class="row"><button class="btn p" data-close>OK</button></div>`)});
$('bHab').addEventListener('click',()=>{hab=!hab;draw()});
$('bZoom').addEventListener('click',()=>{zoom=!zoom;draw();focus()});
$('acts').addEventListener('click',e=>{const c=e.target.closest('[data-hex]');if(!c)return;sel=+c.dataset.hex;if(!zoom){zoom=true}draw();centreOn(sel)});
$('mX').addEventListener('click',modes);$('bRole').addEventListener('click',()=>WKLY()?switchRole(st.role==='m'?'i':'m'):modes());$('bKey').addEventListener('click',keySheet);$('bSp').addEventListener('click',aboutSp);
$('bEnd').addEventListener('click',()=>{if(st.done){result();return}if(st.kind==='match'){if(locked())say('Waiting for your opponent to move.');else matchSubmit();return}if(locked()){waiting();return}
 if(needDl()){dilemma();return}const t0=st.week,ch=st.dl?st.dl[t0]:undefined;logE('turn',{wk:WEEK,role:st.role,kind:st.kind||(WKLY()?'week':'practice'),turn:t0,secs:Math.round(st.tt||0),acts:(st.log[t0-1]||[]).length,dl:ch??null,id:st.idq&&st.idq[t0]?+st.idq[t0].ok:null});st.tt=0;(st.dd=st.dd||{})[t0]=DN;
 const ev=endTurn(st);if(WKLY())postDay(t0);if(WKLY())st.ld=DN;streak();save();post();sel=null;tut(2);draw();
 if(st.done){finish();if(st.role==='i'&&WKLY())postGhost();say(`It is ${ylab(yr(TURNS)+S().ypt)}. ${st.role==='m'?'Here is where it really got to.':`Final count: ${st.final} hexes.`}`);setTimeout(result,1500);return}
 newTools();const E=evAt(st,st.week),head=`${span(st.week)}, ${E.t.toLowerCase()}. `;
 if(st.role==='i'&&ev)say(head+`The manager searched ${ev.searched.length} hex${ev.searched.length===1?'':'es'}, spotted ${ev.found.length} and removed ${ev.removed.length}. You have ${st.ap} growth.`)
 else say(head+`${st.rep.length} sighting report${st.rep.length===1?'':'s'}${ev&&ev.length?`, and a sentinel trap caught it in ${ev.map(placeName).join(', ')}`:''}. You have ${st.ap} effort.`);
 if(WKLY()&&locked())setTimeout(()=>dayCard(t0,ev),900);else if(needDl())setTimeout(dilemma,900)});
const needDl=()=>!!st&&dlOK(st)&&!!st.rel&&!st.done&&!locked()&&!(st.dl&&st.dl[st.week]!==undefined);
function dilemma(){const D=dlAt(st,st.week),f=t=>t.replace('{sp}',nl(S()));
 open(`<p style="color:var(--mut);margin:0">${st.role==='m'?'Manager':'Invader'} · ${WKLY()?DAYS[st.week-1]:'Turn '+st.week} · today's dilemma</p><h2>${D.t}</h2><p>${f(D.d)}</p>
 <div class="dlo">${D.o.map((o,k)=>`<button class="btn" data-do="dl${k}"><b>${o.l}</b><span>${o.x}</span></button>`).join('')}</div>
 <p class="fine">Every player faces the same dilemma today. You can decide later, but before you end the turn.</p>`)}
const PACE=['Losing ground','Level with it','Slowing it','Ahead of it','Well ahead'];
function pace(t){if(!st.bc||!st.bc[t-1])return null;const r=count(st)/Math.max(1,st.bc[t-1]);return r<=.3?4:r<=.55?3:r<=.8?2:r<=1?1:0}
const todayT=t=>{const T=Object.keys(st.dd||{}).map(Number).filter(k=>st.dd[k]===DN).sort((a,b)=>a-b);return T.length?T:[t]};
const dayLog=t=>todayT(t).flatMap(k=>st.log[k-1]||[]),dayName=t=>{const T=todayT(t);return T.length>1?`${DAYS[T[0]-1]}–${DAYS[T[T.length-1]-1]}`:DAYS[t-1]};
// Daily leaderboard. Every weekly player faces the same outbreak, so each day is a fair race.
// Manager: hexes saved = unchecked spread at this turn minus hexes held now. Invader: hexes taken.
const dayLuck=t=>{const W={e:0,g:0,n:0};todayT(t).forEach(k=>{const x=st.lu&&st.lu[k];if(x){W.e+=x.e;W.g+=x.g;W.n+=x.n}});if(!W.n)return null;const d=W.g-W.e;
 return{d,txt:d>=.7?'🍀 <b>Things went your way today.</b>':d<=-.7?'😬 <b>Not your day.</b> A few things that should have worked didn\'t. That\'s fieldwork: it evens out.':'',em:d>=.7?'🍀':d<=-.7?'😬':''}};
const dayV=t=>st.role==='m'?(st.bc&&st.bc[t-1]!==undefined?st.bc[t-1]-count(st):null):count(st);
const DUNIT=()=>st.role==='m'?'hexes saved':'hexes taken',RNAME=r=>r==='m'?'managers':'invaders';
let POSTING=Promise.resolve();
// Send any finished weekly turns the server has not had yet (also catches turns played offline).
function postDay(t){const v=dayV(t);(st.dv=st.dv||{})[t]=v;(st.pq=st.pq||{})[t]={v,r:(st.log[t-1]||[]).filter(x=>x==='🟩').length};save();return flushDays(st)}
function flushDays(g){if(!ONLINE||!g||!g.pq||g.day!==WEEK)return POSTING;return POSTING=POSTING.then(async()=>{for(const t of Object.keys(g.pq)){const q=g.pq[t];if(q.v===null){delete g.pq[t];continue}
  try{await ensureMe();await rpc('ia_post_day',{...auth(),p_wk:g.day,p_role:g.role,p_turn:+t,p_v:q.v,p_removed:q.r});const f=st&&WKLY()&&st.role===g.role?st:get(KEY(g.role),g);if(f.pq)delete f.pq[t];delete g.pq[t];put(KEY(g.role),f)}catch(e){return}}})}
// Points league: every player gets their own place. Results decide it; early finishers win ties.
async function league(turn,role=null,wk=WEEK){if(!ONLINE)return null;try{await POSTING;return await rpc('ia_league',{p_wk:wk,p_turn:turn,p_role:role,p_id:ME?ME.id:null,p_today:wk<WEEK?7:Math.min(TURNS,DOW+1)})}catch(e){return null}}
const nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),medal=n=>['🥇','🥈','🥉'][n-1]||n,num=n=>(+n).toLocaleString('en-GB');
const mineIn=R=>R&&R.rows.find(r=>r.me);
function moveH(r){if(!r.was||r.was===r.r)return'';const d=r.was-r.r;return` <span class="${d>0?'up':'dn'}">${d>0?'▲':'▼'}${Math.abs(d)}</span>`}
function rowH(r){const d=[r.mv===null||r.mv===undefined?'':`${r.mv>0?'+':''}${r.mv} saved`,r.iv===null||r.iv===undefined?'':`${r.iv} taken`,r.mr?`manager: ${esc(r.mr)}`:'',r.ir?`invader: ${esc(r.ir)}`:''].filter(Boolean);
 if(!d.length)d.push(`${r.days} day${r.days>1?'s':''} played`);return`<li class="${r.me?'me':''}"><span>${medal(r.r)}</span><span><b>${esc(r.nick)}${r.me?' (you)':''}</b>${moveH(r)}<small>${d.join(' · ')}</small></span><b>${num(r.p)} pts</b></li>`}
function leagueH(R,brief){if(!R||(!R.rows.length&&!R.waiting))return'<p class="fine">Nobody is on this board yet. Finish your turn to be the first.</p>';
 let rows=R.rows;const me=mineIn(R);if(brief)rows=rows.filter(r=>r.r<=(me&&me.r>3?1:3)||(me&&Math.abs(r.r-me.r)<=1));
 let last=0,h='';rows.forEach(r=>{if(r.r>last+1)h+='<li class="gp">···</li>';h+=rowH(r);last=r.r});
 if(!brief)h+=(R.wait||[]).map(w=>`<li class="wt"><span>·</span><span>${esc(w.nick)}${w.me?' (you)':''}</span><small>still to play</small></li>`).join('');
 return`<ol class="lg">${h}</ol>`}
function gapH(R){const me=mineIn(R);if(!me)return'';const up=R.rows.find(r=>r.r===me.r-1),dn=R.rows.find(r=>r.r===me.r+1),pt=n=>`${num(n)} point${n===1?'':'s'}`;
 return up?(up.p===me.p?`Level with <b>${esc(up.nick)}</b>, who got there first.`:`<b>${pt(up.p-me.p)}</b> behind ${esc(up.nick)}.`):dn?`You lead <b>${esc(dn.nick)}</b> by ${pt(me.p-dn.p)}.`:'You are the first on the board.'}
function rankCard(D,W){const d=mineIn(D),w=mineIn(W);if(!d&&!w)return'<p class="fine">Your score will join the leaderboard when you are back online.</p>';
 return`<div class="rkh">${d?`<div class="w"><span>Today</span><b>${nth(d.r)}</b><span>of ${D.total} · ${num(d.p)} pts</span></div>`:''}${w?`<div><span>This week${moveH(w)}</span><b>${nth(w.r)}</b><span>of ${W.total} · ${num(w.p)} pts</span></div>`:''}</div>
 <p class="gap">${gapH(d?D:W)}${D&&D.waiting?` ${D.waiting} player${D.waiting>1?'s':''} still to finish today, so this can change.`:''}</p>${leagueH(d?D:W,true)}`}
function fillRank(t){READY.then(async()=>{const[D,W]=await Promise.all([league(t),league(null)]),el=$('drank');if(D){(st.dr=st.dr||{})[t]={total:D.total,rank:D.rank};save()}if(W)badgeRank(W);if(el)el.innerHTML=ONLINE?rankCard(D,W):'<p class="fine">You are offline. Your score will join the leaderboard when you reconnect.</p>'})}
// The trophy shows your place this week. If someone passes you, say so.
function badgeRank(W){const me=mineIn(W),b=$('rkb');b.hidden=!me;if(!me)return;b.textContent=nth(me.r);$('bBoard').setAttribute('aria-label',`Leaderboard. You are ${nth(me.r)} of ${W.total} this week`);
 const o=get('ia-rk',{}),up=W.rows.find(r=>r.r===me.r-1);put('ia-rk',{wk:WEEK,r:me.r});if(o.wk===WEEK&&me.r>o.r&&up)say(`${up.nick} has passed you. You are now ${nth(me.r)} this week.`)}
const refreshRank=()=>{if(ONLINE&&!document.hidden)league(null).then(W=>W&&badgeRank(W))};
setInterval(refreshRank,120000);document.addEventListener('visibilitychange',refreshRank);
// What to do once today's turn is in.
const otherOpen=()=>{const o=st.role==='m'?'i':'m',s=get(KEY(o),null);return!(s&&s.day===WEEK&&(s.done||s.week>DOW+1))};
function nextUp(){const inv=st.role==='i',m=get('ia-match',null),C=(i,t,x,b,hi='',id='')=>`<div class="nxc${hi}"${id}><span>${i}</span><div><b>${t}</b><small>${x}</small></div>${b}</div>`;
 setTimeout(()=>READY.then(async()=>{if(!ONLINE||!$('nxg'))return;try{const g=(await rpc('ia_get_ghosts',{p_wk:WEEK,p_id:ME.id})||[]).filter(x=>x.acts&&!x.me);if(g.length&&$('nxg'))$('nxg').hidden=false}catch(e){}}),50);
 return`<h3>Keep playing</h3><div class="nx">${WKLY()&&otherOpen()?C(inv?'🛡️':'👾',`Now play the ${inv?'manager':'invader'}`,'Same outbreak, other side. It adds to your points today.','<button class="btn p" data-do="other">Play</button>',' hi'):''}
 ${m?C('⚔️',`Your match, code ${esc(m.code)}`,'Pick up where you left off.','<button class="btn" data-do="resume">Resume</button>'):''}
 ${C('🤝','Challenge a friend','One invades, one defends. Send them a link.','<div class="two"><button class="btn" data-do="newm">Defend</button><button class="btn" data-do="newi">Invade</button></div>')}
 <div class="nxc" id="nxg" hidden><span>👻</span><div><b>Beat a ghost</b><small>Defend against another player's real invasion from this week.</small></div><button class="btn" data-do="ghost">Face it</button></div>
 ${C('🎲','Practice round','A random alien, all seven turns now.','<button class="btn" data-do="practice">Go</button>')}</div>`}
const pctOf=R=>R&&R.total>=20?Math.round(100*(R.total-R.rank)/(R.total-1)):null;
function shareOut(t,b){if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({text:t}).catch(()=>{});return}
 navigator.clipboard.writeText(t).then(()=>{b.textContent='Copied'},()=>{b.insertAdjacentHTML('afterend','<textarea class="cp" readonly></textarea>');const ta=b.nextElementSibling;ta.value=t;ta.select()})}
function dayText(t){const sp=S(),L=dayLog(t),p=pace(t),u=location.protocol==='https:'?'\n'+location.origin+location.pathname:'';
 const v=st.dv&&st.dv[t],R=st.dr&&st.dr[t],pc=pctOf(R);
 return`Invasive Aliens · Week #${st.day} · ${dayName(t)} · ${st.role==='m'?'Manager':'Invader'}\n${sp.name}\n${L.join('')||'💤'}\n`+(v===undefined||v===null?'':`${v>0&&st.role==='m'?'+':''}${v} ${DUNIT()}`)+((dayLuck(t)||{}).em?' '+dayLuck(t).em:'')+(R&&R.rank&&R.total>1?` · 🏆 ${nth(R.rank)} of ${R.total}${pc!==null&&pc>=50?` (top ${Math.max(1,100-pc)}%)`:''}`:'')+u}
function dayCard(t,ev){const L=dayLog(t),n=c=>L.filter(x=>x===c).length,inv=st.role==='i',v=st.dv&&st.dv[t];
 const lines=inv?[`You now hold <b>${count(st)}</b> hexes. Established at ${tg(st)[0]} impact, Unstoppable at ${tg(st)[1]}.`,ev?`Overnight the manager searched ${ev.searched.length} hex${ev.searched.length===1?'':'es'}, spotted ${ev.found.length} and removed ${ev.removed.length}.`:'']
  :[`You confirmed <b>${n('🟨')}</b> population${n('🟨')===1?'':'s'} and removed <b>${n('🟩')}</b>.`];
 {const lk=dayLuck(t);if(lk&&lk.txt&&!inv)lines.push(lk.txt)}todayT(t).forEach(k=>{const c=st.dl&&st.dl[k];if(c!==undefined)lines.push(`${todayT(t).length>1?DAYS[k-1]+'\'s dilemma':'Your dilemma'}: ${dlAt(st,k).o[c].l.toLowerCase()}.`)});
 open(`<p style="color:var(--mut);margin:0">${KIND()} · ${S().name} · ${inv?'Invader':'Manager'}</p><h2>${dayName(t)} done</h2>
 <div id="drank"><p class="fine">Checking your place…</p></div>
 <div class="row"><button class="btn p" data-do="copyday" data-t="${t}">Share score</button><button class="btn" data-do="board">Leaderboard</button></div>
 ${nextUp()}
 <h3>Your day</h3><div class="dayrow">${L.join('')||'💤'}</div>${v===undefined||v===null?'':`<div class="dscore"><b>${v>0&&!inv?'+':''}${v}</b><span>${DUNIT()} so far${inv?'':'<small>compared with doing nothing</small>'}</span></div>`}<ul class="brief">${lines.filter(Boolean).map(l=>`<li>${l}</li>`).join('')}</ul>
 ${get('ia-push',{}).on?'':remindBox('d')}<p class="fine">Tomorrow's turn opens in ${nextIn()}. ${t<TURNS?`${TURNS-t} turn${TURNS-t>1?'s':''} to go.`:''}</p>
 <div class="row"><button class="btn" data-close>Back to the map</button></div>`);fillRank(t)}
let LASTI=0;document.addEventListener('pointerdown',()=>{const n=Date.now();if(st&&!st.done&&!locked()&&LASTI)st.tt=(st.tt||0)+Math.min(60,(n-LASTI)/1000);LASTI=n},true);
const needId=()=>!!st&&dlOK(st)&&st.role==='m'&&!!st.rel&&!st.done&&!locked()&&st.ido!==st.week&&idPick(st)!==null;
const an=sp=>(/^[aeiou]/i.test(nl(sp))?'an ':'a ')+nl(sp);
const photo=(k,id)=>`<div class="idph"><svg viewBox="-50 -50 100 100" role="img" aria-label="Photo from the report"><use href="#${k}-${id}"/></svg></div>`;
function idCheck(){const r=idPick(st),sp=S();if(r===null)return;st.ido=st.week;save();const tr=st.occ[r]>=0;
 open(`<p style="color:var(--mut);margin:0">Photo report · ${placeName(r)} · 20-second check</p><h2>Is this ${an(sp)}?</h2>${photo(tr?'sp':'lk',sp.id)}
 <p>A member of the public sent this photo, sure it's ${an(sp)}. Many reports are look-alikes. Get it right and you save yourself a survey.</p>
 <div class="row"><button class="btn p" data-do="idy" data-r="${r}">Yes, it's real</button><button class="btn" data-do="idn" data-r="${r}">No, it's something else</button></div>`)}
function idResult(r,R){const sp=S(),L=LOOK[sp.id],ap=appOf(sp);
 open(`<p style="color:var(--mut);margin:0">Photo report · ${placeName(r)}</p><h2>${R.ok?'Well spotted!':'Not quite'}</h2>${photo(R.real?'sp':'lk',sp.id)}
 <p><b>It was ${R.real?`a real ${nl(sp)}`:L.n}.</b> ${R.ok?(R.real?'The population is now confirmed on your map: no survey needed.':'The report is cleared from your map, so no effort is wasted on it.'):'The report stays on your map, unverified.'}</p>
 <p><b>How to tell:</b> ${L.tip}</p>${ap?`<p class="idapp">Seen one for real? Report it with <a href="${ap.url}" target="_blank" rel="noopener">${ap.name}</a>, so experts can verify it.</p>`:''}
 <div class="row"><button class="btn p" data-close>Back to the map</button></div>`)}
function switchRole(r){if(st&&st.role===r&&WKLY())return;if(unsub){unsub();unsub=null}st=loadWeekly(r);sel=null;catchUp();seen();save();draw();if(st.done)result();else if(!st.rel)release();else daily()}
function streak(){if(!WKLY()||st.day!==WEEK)return;const s=get('ia-stats',{});if(s.lastDN!==DN){s.streak=s.lastDN===DN-1?(s.streak||0)+1:1;s.best=Math.max(s.best||0,s.streak);s.lastDN=DN;put('ia-stats',s)}
 const c=car(),k=DN+st.role;if(!c.days[k]){c.days[k]=1;addXP(c,10);if(s.streak>=7)badge(c,'streak7');saveCar(c)}}
function waiting(){dayCard(st.week-1)}
const XPR={m:{Eradicated:100,Contained:70,Slowed:40,Overrun:15},i:{Unstoppable:100,Established:70,'Hanging on':30,'Wiped out':10}},REP={Eradicated:15,Contained:8,Slowed:-4,Overrun:-12};
function finish(){const rt=rating(st),c=car();
 if(st.kind==='training'){logE('train_done',{});if(!get('ia-trained',0)){put('ia-trained',1);st.xp=addXP(c,50);saveCar(c)}return}
 if(st.kind==='ghost'){if(['Eradicated','Contained'].includes(rt))badge(c,'ghost');st.xp=addXP(c,['Eradicated','Contained'].includes(rt)?30:10);saveCar(c);return}
 if(st.kind==='match'){const won=(rt==='Invader wins')===(st.me==='i');if(won)badge(c,'match');st.xp=addXP(c,won?60:20);saveCar(c);return}
 if(!WKLY()||st.day!==WEEK)return;const s=get('ia-stats',{}),k='lw'+st.role;if(s[k]===WEEK)return;s.played=(s.played||0)+1;if(st.role==='m'&&st.final===0)s.erad=(s.erad||0)+1;s[k]=WEEK;put('ia-stats',s);
 const safe=st.sites.length-st.slost;let xp=XPR[st.role][rt]+(st.role==='m'?20*safe:10*st.slost);
 (c.weeks[WEEK]=c.weeks[WEEK]||{sp:S().id})[st.role]={rt,imp:st.imp,bimp:st.bimp};
 if(st.role==='m'){c.rep=Math.max(0,Math.min(100,c.rep+REP[rt]));c.legacy[WEEK]={sp:S().id,h:st.occ.map((a,i)=>a>=0?i:-1).filter(i=>i>=0)};
  if(rt==='Eradicated')badge(c,'erad');if(safe===st.sites.length)badge(c,'sites');if(S().id==='harl'&&['Eradicated','Contained'].includes(rt))badge(c,'harl')}
 else if(rt==='Unstoppable')badge(c,'unstop');
 st.xp=addXP(c,xp);saveCar(c);logE('finish',{wk:WEEK,role:st.role,sp:S().id,rt})}
function shareText(){const rt=rating(st),sp=S();
 return`Invasive Aliens ${KIND()} · ${st.role==='m'?'Manager':'Invader'} · ${sp.name}\n${rt}: impact ${st.imp}${st.role==='m'?` (unchecked: ${st.bimp}), ${st.sites.length-st.slost}/${st.sites.length} sites safe`:`, ${st.slost} sites taken`}\n`+st.log.map((w,k)=>(WKLY()?DAYS[k]+' ':'')+(w.join('')||'💤')).join('\n')}
function lesson(){const sp=S(),ap=appOf(sp);
 if(st.role==='i'){if(st.jumps>0&&st.final>0)return['People move invaders','Your hitch-hikes did what natural spread could not. Real invasions jump along roads, ports and the plant trade, which is why managers set checkpoints and watch transport hubs.'];
  if(st.hides>0)return['Staying hidden works','Lying low cut your chances of being found. Small, new populations are the hardest to detect, which is why early-warning traps and public reports matter so much.'];
  return['Habitat decides success',`Your spread succeeded where habitat suited the ${nl(sp)}. Managers use the same habitat models to decide where to look first.`]}
 if(st.fn)return['A clean survey is not proof of absence','At least once you searched an occupied hex and saw nothing. Real monitoring repeats visits and models detection probability, because one negative can easily be wrong.'];
 if(st.slost>0)return['Protect what matters most',`The alien reached ${st.slost} protected site${st.slost>1?'s':''}. Real managers rank sites by value and risk, and put extra surveillance where an invasion would do most harm.`];
 if(st.fp)return['Not every report is real',`Some sighting reports were misidentifications. Verified photo records${ap?', like those collected through '+ap.name+',':''} stop survey effort going to waste.`];
 if(st.final===0)return['Early detection pays','You caught it while it was small. The first years after arrival are the cheapest and most effective time to stop an invasion.'];
 if(st.imp>st.bimp*.6)return['Invasions accelerate','Every new population seeds more. Past a certain size, managers switch from eradication to containment. This is the invasion curve.'];
 return['Habitat predicts spread',`It spread fastest through the most suitable habitat. Real projects use habitat niche models to aim surveillance where the ${nl(sp)} is most likely to establish.`]}
function nextIn(){const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),d=m-n;return`${Math.floor(d/36e5)}h ${Math.floor(d%36e5/6e4)}m`}
function open(html){$('card').innerHTML='<button class="ib x" data-close aria-label="Close"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'+html;$('sheet').classList.add('on');$('card').scrollTop=0}
const close=()=>$('sheet').classList.remove('on');
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet')||e.target.closest('[data-close]'))close();
 const b=e.target.closest('[data-do]');if(!b)return;const d=b.dataset.do;
 if(d==='copy'||d==='copyrec'){logE('share',{wk:WEEK});const t=d==='copy'?shareText():recordText();navigator.clipboard.writeText(t).then(()=>{b.textContent='Copied'},()=>{b.insertAdjacentHTML('afterend','<textarea class="cp" readonly></textarea>');const ta=b.nextElementSibling;ta.value=t;ta.select()})}
 if(d==='train'){setNick(($('wnick')||{}).value);startTraining()}
 if(d==='pushon'){const sel=$('rh'+b.dataset.w);pushOn(sel?+sel.value:8,b)}
 if(d==='pushoff')pushOff(b);
 if(d==='inext'||d==='iprev'){const el=$('intro'),k=Math.round(el.scrollLeft/el.clientWidth),n=k+(d==='inext'?1:-1);
  if(n>=INTRO.length){put('ia-intro',1);if(b.dataset.first==='1')welcome();else close();return}el.scrollTo({left:Math.max(0,n)*el.clientWidth,behavior:'smooth'})}
 if(d==='intro')intro(false);
 if(d==='nick'){setNick($('nick').value).then(()=>{b.textContent='Saved'})}
 if(d==='copyme'&&ME){const t=ME.id+'.'+ME.secret;navigator.clipboard.writeText(t).then(()=>{b.textContent='Copied'},()=>{$('tcode').value=t;$('tcode').select()})}
 if(d==='restore'){const v=($('tcode').value||'').trim(),[id,sec]=v.split('.');if(id&&sec){const old=ME;ME={id,secret:sec,nick:''};pullCareer().then(ok=>{if(ok){put('ia-me',ME);say('Progress restored.');close();draw()}else{ME=old;say('That transfer code did not work.')}})}}
 if(d==='privacy'){e.preventDefault();privacy()}
 if(d==='deleteme'&&ME){rpc('ia_delete_me',auth()).then(()=>{['ia-me','ia-career','ia-stats','ia-seen','ia-trained','ia-nick','ia5-m','ia5-i','ia-match','ia-tut','ia-newtool'].forEach(k=>{try{localStorage.removeItem(k)}catch(x){}});location.reload()}).catch(()=>say('Could not delete right now. Try again shortly.'))}
 if(d==='skiptrain'){setNick(($('wnick')||{}).value);put('ia-trained',1);close();switchRole('m')}
 if(d==='practice'||d==='pm'||d==='pi'){if(unsub){unsub();unsub=null}const r=d==='pm'?'m':d==='pi'?'i':st.role;st=newGame(Math.floor(Math.random()*1e9),0,r);st.rel=1;sel=null;seen();close();zoom=true;draw();focus();say('Practice round: all seven turns, no waiting.')}
 if(d==='week'){close();switchRole(st.role)}
 if(d==='dl0'||d==='dl1'){const O=choose(st,+d[2]);save();close();draw();say(`${O.l}. ${O.x}`);if(needId())setTimeout(idCheck,700)}
 if(d==='idy'||d==='idn'){const r=+b.dataset.r,R=idAnswer(st,r,d==='idy');save();draw();idResult(r,R)}
 if(d==='brief'){close();if(needDl())setTimeout(dilemma,300)}
 if(d==='key')keySheet();if(d==='asm'||d==='asi'){close();switchRole(d[2])}
 if(d==='invite')shareOut(`Play me at Invasive Aliens! Tap to join my match (code ${b.dataset.code}):\n${LIVE}?join=${b.dataset.code}`,b);
 if(d==='copyday'){logE('share',{wk:WEEK,day:1});shareOut(dayText(+b.dataset.t),b)}
 if(d==='go'){st.rel=1;st.ld=DN;save();post();close();zoom=true;draw();focus();if(needDl())setTimeout(dilemma,1200);say(st.role==='m'?`${span(st.week)}. Sighting reports are coming in around ${EN().at}. Tap a hex to act.`:`${span(st.week)}. You have arrived in ${EN().at}. Tap a neighbouring hex and spread.`)}
 if(d==='other'){close();switchRole(st.role==='m'?'i':'m')}
 if(d==='board')board();if(d==='guide')guide();if(d==='help')help();if(d==='modes')modes();if(d==='career')career();if(d==='review')review();
 if(d==='len4'||d==='len12'){const c=car();c.len=d==='len4'?4:12;saveCar(c);career()}
 if(d==='newseason4'||d==='newseason12'){const c=car();Object.assign(c,{len:d==='newseason4'?4:12,start:WEEK,season:(c.season||1)+1,sxp:0,rep:50,legacy:{},weeks:{}});saveCar(c);close();if(!st.rel)release()}
 if(d==='ghost')ghostStart();if(d==='newm')matchNew('m');if(d==='newi')matchNew('i');
 if(d==='join'){const c=($('jcode').value||'').trim().toUpperCase();if(c)matchJoin(c)}
 if(d==='resume'){const m=get('ia-match',null);if(m)enterMatch(m.code,m.me)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
document.addEventListener('click',e=>{const a=e.target.closest('.real a[href^="http"],.idapp a');if(a)logE('click_app',{app:a.textContent.slice(0,30),sp:st&&S().id})});
const griisH=sp=>{const g=GRIIS[sp.id];if(!g)return'';const L=g.split(',');return`<details class="sci"><summary><b>On ${L.length} national lists</b> of introduced species in Europe</summary><p>${L.join(', ')}.</p><p class="fine">From each country's <a href="${GRIIS_URL}" target="_blank" rel="noopener">Global Register of Introduced and Invasive Species</a> (GRIIS), via GBIF, December 2026. Lists can lag behind new records, so a missing country does not mean the species is absent.</p></details>`};
const sciH=sp=>{const x=SCI[sp.id];if(!x)return'';return`<details class="sci"><summary><b>The science</b> · confidence: ${x.c}</summary><p>${x.sp}</p><p>${x.ct}</p><p class="fine">Sources: ${x.r.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(' · ')}</p></details>`};
const hardH=sp=>sp.ctrl<=.3?`<p><b>A hard one:</b> in real life treatment rarely works on the ${nl(sp)}, and the same goes here. Winning means finding it early, slowing it and keeping it out of the protected sites.</p>`:'';
// Timeline: the week's turns and the real years they stand for.
const short=t=>{const sp=S();if(sp.ypt<1){const y=yr(t);return(y%1?'Aut ':'Spr ')+String(Math.floor(y)).slice(-2)}return span(t).replace(/^(\d{4})–(\d\d)$/,"$1–$2")};
const scaleTxt=()=>{const sp=S(),y=sp.ypt,tot=y*TURNS;return y<1?'half a year':y===1?'one year':`${y} years`};
const totTxt=()=>{const tot=S().ypt*TURNS;return tot===3.5?'three and a half years':tot%1?`${tot} years`:`${tot} years`};
function tlHTML(stat){const N=TURNS,lab=k=>WKLY()?DAYS[k-1]:'T'+k;
 return`<ol class="tls">${Array.from({length:N},(_,k)=>{const t=k+1,done=!stat&&(t<st.week||st.done),now=!stat&&t===st.week&&!st.done,L=st.log[t-1]||[];
  return`<li class="${done?'done':''}${now?' now':''}"><b>${lab(t)}</b><span>${short(t)}</span>${done?`<i>${L.slice(-1)[0]||'✓'}</i>`:now?'<i>▲</i>':''}</li>`}).join('')}</ol>`}
const MADE='<p class="fine"><b>This start is invented.</b> The species and its biology are real, but this arrival is not. The years ahead are a what-if.</p>';
function storyLine(){const sp=S(),a=span(1),z=span(TURNS);return`${EN().real?'The story starts':'Imagine it starts'} in <b>${sp.ypt<1?ylab(yr(1)):yr(1)}</b>. Each ${WKLY()?'day of this week':'turn'} is <b>${scaleTxt()}</b> in the real world: ${WKLY()?'Monday':'turn 1'} is ${a}, ${WKLY()?'Sunday':'turn '+TURNS} is ${z}. By the end, ${totTxt()} will have passed.`}
function release(){const sp=S(),en=EN(),inv=st.role==='i';
 open(`<p style="color:var(--mut);margin:0">${WKLY()?'This week\'s alien · #'+st.day:'Practice round'}</p><div class="rel"><svg class="pic" viewBox="-50 -50 100 100" role="img" aria-label="${sp.name}"><use href="#sp-${sp.id}"/></svg><div><h2>${sp.name}</h2><div style="font-style:italic;color:var(--mut)">${sp.latin}</div></div></div>
 ${en.real?'':'<p style="margin:10px 0 0"><span class="tag sc">Made-up scenario</span></p>'+MADE}<h3>${en.real?'Released':'What if'}: ${en.at}</h3><div class="tlbox"><p>${storyLine()}</p>${tlHTML(1)}</div><p>${en.real?`<span class="tag">Real history, ${en.real}</span> `:''}${en.txt}</p>
 <p><b>Native to:</b> ${sp.native}. <b>How it travels:</b> ${sp.spread}</p> ${griisH(sp)}${inv?'':hardH(sp)}
 <p>${inv?`<b>You are the invader.</b> Spread through good habitat, hitch-hike via cities and lie low while a manager hunts you. Your impact is hexes held plus 2 for each of the 3 protected sites you take. Reach <b>${tg(st)[0]}</b> to be Established, <b>${tg(st)[1]}</b> to be Unstoppable.`:`<b>You are the manager.</b> ${MEFF} effort a turn to survey, rally volunteers, treat, place sentinel traps and set up checkpoints. Guard the 3 starred protected sites: each one the alien holds at the end counts triple.`}</p>
 <p>${WKLY()?`One turn a day, Monday to Sunday. Each day brings an event that every player shares. Miss a day and it plays out without you.`:`${TURNS} turns, no waiting.`}${WKLY()&&DOW>0&&st.week===1?` <b>You're joining late:</b> you can play the missed turns today to catch up.`:''}</p>
 <div class="row"><button class="btn p" data-do="go">${inv?'Start spreading':'Start managing'}</button><button class="btn" data-do="other">Play the ${inv?'manager':'invader'} instead</button><button class="btn" data-do="help">How to play</button></div>`)}
const pct=()=>Math.max(0,Math.round(100*(1-st.imp/Math.max(1,st.bimp))));
function result(){const sp=S(),rt=rating(st),[lt,lb]=lesson(),ap=appOf(sp),s=get('ia-stats',{}),inv=st.role==='i',c=car();
 const good=st.kind==='match'?(rt==='Invader wins')===(st.me==='i'):['Eradicated','Contained','Unstoppable','Established'].includes(rt),col=good?'var(--ok)':['Overrun','Wiped out'].includes(rt)?'var(--red)':'var(--yel)';
 const nums=inv?`<div><b>${st.imp}</b><span>impact (${st.final} hexes)</span></div><div><b>${st.slost}/${st.sites.length}</b><span>protected sites taken</span></div><div><b>${st.lost||0}</b><span>removed by the manager</span></div>`:`<div><b>${st.imp}</b><span>impact (${st.final} hexes)</span></div><div><b>${st.sites.length-st.slost}/${st.sites.length}</b><span>protected sites safe</span></div><div><b>${pct()}%</b><span>impact prevented</span></div>`;
 const wk=SPECIES[(WEEK*3)%NREAL()],extra=st.kind==='training'?`<div class="real"><h3 style="margin-top:0">Training complete</h3><p>Now the real thing. This week's alien is the <b>${wk.name}</b>. One turn a day until Sunday, every tool available, and the invader side to try too.</p><div class="row"><button class="btn p" data-do="week">Play this week's alien</button></div></div>`:st.kind==='ghost'?`<p>You faced ${esc(st.ghost.name)} invasion route. Against the AI manager it reached ${+st.ghost.final} hexes.</p>`:st.kind==='match'?`<p>The target was an impact of ${tg(st)[0]}. It ended at ${st.imp}.</p>`:'';
 open(`<div class="big" style="color:${col}">${rt}</div><p>${inv?'Invader':'Manager'} · ${sp.name} from ${EN().at}, ${st.y0} to ${yr(TURNS)+sp.ypt}.</p>${extra}
 <div class="nums">${nums}</div>${WKLY()&&st.day===WEEK?'<div id="drank"><p class="fine">Checking your place…</p></div>':''}${st.xp?`<p class="xpline">+${st.xp} career XP · ${RANKS[rankOf(c.xp)][1]}</p>`:''}
 <pre class="share">${shareText()}</pre><div class="row"><button class="btn p" data-do="copy">Copy result</button><button class="btn" data-do="career">Your career</button>${WKLY()?'':'<button class="btn" data-do="week">This week\'s game</button>'}</div>
 ${nextUp()}
 <div class="lesson"><h3 style="margin-top:0">${lt}</h3><p>${lb}</p></div>
 <h3>About the ${nl(sp)}</h3><p>${sp.why} ${sp.spread}</p><p><a href="${NNSS}" target="_blank" rel="noopener">Learn more on the GB Non-Native Species Secretariat site</a></p>
 ${ap?`<div class="real"><h3 style="margin-top:0">Do this for real</h3><p>${ap.what}</p><a href="${ap.url}" target="_blank" rel="noopener">Open ${ap.name}</a></div>`:''}
 <div class="nums"><div><b>${s.played||0}</b><span>games finished</span></div><div><b>${s.streak||0}</b><span>day streak</span></div><div><b>${s.erad||0}</b><span>eradications</span></div></div>
 <p class="fine">${WKLY()?'A new alien arrives on Monday. ':''}Part of <a href="https://onestop-project.eu/" target="_blank" rel="noopener">OneSTOP</a>, funded by the European Union.</p><div class="osfoot">${OSL(14)}</div>`);if(WKLY()&&st.day===WEEK)fillRank(TURNS)}
function aboutSp(){const sp=S();if(sp.train){keySheet();return}const en=EN();open(`<div class="rel"><svg class="pic" viewBox="-50 -50 100 100" role="img" aria-label="${sp.name}"><use href="#sp-${sp.id}"/></svg><div><h2>${sp.name}</h2><div style="font-style:italic;color:var(--mut)">${sp.latin}</div></div></div><p>${en.real?`<b>Real history: ${en.at}, ${en.real}.</b>`:`<span class="tag sc">Made-up scenario</span> <b>${en.at}.</b>`} ${en.txt}</p>${en.real?'':MADE}<div class="tlbox"><p>${storyLine()}</p></div><p><b>Native to:</b> ${sp.native}. <b>How it travels:</b> ${sp.spread}</p><p><b>Why it matters:</b> ${sp.why}</p>${griisH(sp)}${sciH(sp)}<div class="row"><button class="btn p" data-close>Back to the map</button><button class="btn" data-do="guide">Field guide</button></div>`)}
function promo(r){const t=Object.entries(TOOLS).filter(([,v])=>v.r===r);open(`<p style="color:var(--mut);margin:0">Promotion</p><h2>${RANKS[r][1]}</h2><p>Your work has been noticed. You are now a ${RANKS[r][1]}.</p>${t.map(([,v])=>`<div class="real"><h3 style="margin-top:0">New tool: ${v.n}</h3><p>${v.d}</p></div>`).join('')}<div class="row"><button class="btn p" data-close>Back to work</button><button class="btn" data-do="career">Your career</button></div>`)}
function miniMap(c){const W=VW,H=VH,cols=['#ff4d6d','#ffb020','#b45cff','#2bb5c4','#ff7ab6','#8bd450','#ff8a3d','#5c9cff','#e0e060','#c08050'];const lw=Object.entries(c.legacy);
 let s='';for(const i of LANDI){let f='#2d4f3c';lw.forEach(([w,l],n)=>{if(l.h.includes(i))f=cols[SPECIES.findIndex(x=>x.id===l.sp)%cols.length]});s+=`<polygon transform="translate(${(hx(i)*SC).toFixed(1)} ${(hy(i)*SC).toFixed(1)})" points="${HEX}" fill="${f}" stroke="#173d2a" stroke-width="1.5"/>`}
 return`<svg class="mini" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Your Europe this season">${s}</svg><div class="keyrow">${lw.length?lw.map(([w,l])=>{const sp=SPECIES.find(x=>x.id===l.sp);return`<span><i class="dot" style="background:${cols[SPECIES.indexOf(sp)%cols.length]}"></i>Week ${w}: ${sp.name}, ${l.h.length} hex${l.h.length===1?'':'es'} left</span>`}).join(''):'<span>No invaders left behind yet this season.</span>'}</div>`}
function recordText(){const c=car(),wk=Object.entries(c.weeks);return`Invasive Aliens · service record\n${RANKS[rankOf(c.xp)][1]} · season ${c.season||1} · ecosystem health ${health(c)}%\n`+wk.map(([w,v])=>`Week ${w} ${SPECIES.find(x=>x.id===v.sp).name}: ${v.m?v.m.rt:'-'} / ${v.i?v.i.rt:'-'}`).join('\n')+`\n${c.badges.length} badge${c.badges.length===1?'':'s'} · A OneSTOP game`}
function career(){const c=car(),r=rankOf(c.xp),nx=RANKS[r+1],wk=Object.entries(c.weeks).sort((a,b)=>b[0]-a[0]),over=seasonOver(c),h=health(c);
 const boardMsg=c.rep>=70?'The board is delighted with your work.':c.rep>=40?'The board is watching your results closely.':'The board is worried. They need results.';
 open(`<p style="color:var(--mut);margin:0">Your career</p><h2>${RANKS[r][1]}</h2>
 <div class="bar"><i style="width:${nx?Math.round(100*(c.xp-RANKS[r][0])/(nx[0]-RANKS[r][0])):100}%"></i></div><p class="fine" style="margin-top:4px">${c.xp} XP${nx?` · ${nx[0]-c.xp} to ${nx[1]}`:' · top rank'}</p>
 ${over?`<div class="real"><h3 style="margin-top:0">Season ${c.season||1} is complete</h3><p>Time for your season review.</p><div class="row"><button class="btn p" data-do="review">See your review</button></div></div>`:''}
 <h3>Season ${c.season||1}: week ${Math.min(c.len,WEEK-c.start+1)} of ${c.len}</h3>
 <div class="nums"><div><b>${h}%</b><span>ecosystem health</span></div><div><b>${c.rep}</b><span>board confidence</span></div><div><b>${c.sxp||0}</b><span>XP this season</span></div></div><p>${boardMsg}</p>
 ${WEEK===c.start&&!wk.length?`<p>Season length: <button class="btn${c.len===4?' p':''}" data-do="len4">4 weeks</button> <button class="btn${c.len===12?' p':''}" data-do="len12">12 weeks</button></p>`:''}
 <h3>Your Europe</h3><p class="fine" style="margin-top:0">Every week you don't eradicate leaves a population behind. They stay on your map, and lower ecosystem health, for the rest of the season.</p>${miniMap(c)}
 <h3>This season</h3>${wk.length?`<table class="tbl"><thead><tr><th>Week</th><th>Species</th><th>Manager</th><th>Invader</th></tr></thead><tbody>${wk.map(([w,v])=>`<tr><td>${w}</td><td>${SPECIES.find(x=>x.id===v.sp).name}</td><td>${v.m?v.m.rt:'–'}</td><td>${v.i?v.i.rt:'–'}</td></tr>`).join('')}</tbody></table>`:'<p class="fine">Finish a weekly game to start your record.</p>'}
 <h3>Tools</h3>${Object.values(TOOLS).map(v=>`<p><b>${v.n}</b> ${rankOf(c.xp)>=v.r?'<span class="tag">Unlocked</span>':`<span class="tag sc">${RANKS[v.r][1]}</span>`}<br>${v.d}</p>`).join('')}
 <h3>Badges</h3><div class="badges">${Object.entries(BADGES).map(([k,[n,d]])=>`<div class="bdg${c.badges.includes(k)?' on':''}"><b>${n}</b><small>${d}</small></div>`).join('')}</div>
 ${playerBox()}
 <p class="fine">Weekly results earn XP: up to 100 for a top rating, plus bonuses for protected sites, and 10 for every day you play a turn. Career progress is backed up online.</p>
 <div class="row"><button class="btn" data-do="copyrec">Copy service record</button><button class="btn p" data-close>Back to the game</button></div>`);}
function review(){const c=car(),wk=Object.entries(c.weeks),ms=wk.filter(([,v])=>v.m),best=ms.sort((a,b)=>(b[1].m.bimp-b[1].m.imp)-(a[1].m.bimp-a[1].m.imp))[0];
 if(!c.badges.includes('season'))badge(c,'season');c.rev=c.rev||{};c.rev[c.season||1]=1;saveCar(c);
 open(`<p style="color:var(--mut);margin:0">Season ${c.season||1} review</p><h2>${health(c)>=70?'Europe held up well':health(c)>=40?'A tough season':'Europe is struggling'}</h2>
 <div class="nums"><div><b>${wk.length}</b><span>weeks played</span></div><div><b>${health(c)}%</b><span>ecosystem health</span></div><div><b>${c.sxp||0}</b><span>XP earned</span></div></div>
 ${best?`<p><b>Best week:</b> week ${best[0]}, ${SPECIES.find(x=>x.id===best[1].sp).name} (${best[1].m.rt}).</p>`:''}${miniMap(c)}
 <pre class="share">${recordText()}</pre><div class="row"><button class="btn" data-do="copyrec">Copy service record</button></div>
 <h3>Start your next season</h3><p>Your rank, tools and badges carry over. Europe and the board start fresh.</p><div class="row"><button class="btn p" data-do="newseason4">4-week season</button><button class="btn" data-do="newseason12">12-week season</button></div>`)}
function guide(){const s=get('ia-seen',[]);
 open(`<h2>Field guide</h2><p>Meet an alien in play to unlock its card. ${s.length} of ${SPECIES.filter(x=>!x.train).length} found.</p><div class="gl">${SPECIES.filter(x=>!x.train).map(sp=>s.includes(sp.id)?`<div class="scd"><svg class="pic" viewBox="-50 -50 100 100" role="img" aria-label="${sp.name}"><use href="#sp-${sp.id}"/></svg><h3>${sp.name}</h3><div class="lat">${sp.latin}</div><p><b>From:</b> ${sp.native}</p><p><b>How it spreads:</b> ${sp.spread}</p><p><b>Why it matters:</b> ${sp.why}</p>${sp.entry.filter(e=>e.real).map(e=>`<p><b>${e.real}, ${e.at}:</b> ${e.txt}</p>`).join('')}<div class="bars">${BIO.map(b=>`<span>${BNAME[b]}</span><i style="width:${Math.round(sp.b[b]*100)}%"></i>`).join('')}${sp.rv?`<span>Near rivers</span><i style="width:${Math.round(sp.rv*100)}%;background:#4fb3ea"></i>`:''}${sp.cy?`<span>Cities</span><i style="width:${Math.round(sp.cy*100)}%;background:var(--yel)"></i>`:''}</div>${griisH(sp)}${sciH(sp)}<a href="${NNSS}" target="_blank" rel="noopener">Learn more</a>${sp.app?` · <a href="${APPS[sp.app].url}" target="_blank" rel="noopener">${APPS[sp.app].name}</a>`:''}</div>`:`<div class="scd lock"><h3>Undiscovered</h3><p>Keep playing to meet this alien.</p></div>`).join('')}</div>
 <p class="fine">Bars show how suitable each European biome is in the game (rivers and cities add a bonus), a simplified stand-in for a habitat niche model. Spread speeds, detection and control come from published studies where they exist: open <b>The science</b> on a card for the sources and how confident they are. Species pictures are cartoons.</p>`)}
function help(){open(`<h2>How to play</h2><p>Each week one real invasive species arrives in Europe. Play one turn a day, Monday to Sunday, as the manager, the invader, or both. Tap any hex to see its habitat, its history and what you can do there.</p><p><button class="btn" data-do="intro">Why invasive species matter</button></p>
 <h3>Every day</h3><ol class="steps"><li><b>An event</b> shown above the map changes the rules for that turn, like floods, a freight boom or a budget cut. Everyone gets the same events.</li>
 <li><b>Three starred protected sites</b> count triple if the alien holds them at the end. Your impact score is hexes held plus 2 for each site taken.</li></ol>
 <h3>Manager: stop it</h3><ol class="steps"><li><b>Yellow pins are public sighting reports.</b> Most are near the real thing, and some are mistakes.</li>
 <li><b>${MEFF} effort a turn.</b> Survey a hex (1); run a volunteer campaign over a hex and its neighbours, which also doubles nearby reports for two turns (2); treat a hex (2); install a sentinel trap that checks its hex every turn (3); or set up a checkpoint on a city to block long-distance jumps (3). Promotions unlock detector dogs and eDNA sampling.</li>
 <li><b>A magnifier means searched, nothing seen.</b> It fades over three turns because old information goes out of date. A shield means treated: that hex is protected until next turn.</li>
 <li><b>Unspent effort carries over</b> (up to 3), and each removal earns +1 next turn (up to 2). Placing traps or checkpoints can be undone within the turn.</li></ol>
 <h3>Invader: spread it</h3><ol class="steps"><li><b>Growth points grow with you</b>: 3 plus 1 for every 4 hexes you hold, up to 8.</li>
 <li><b>Spread</b> into a neighbouring hex (1), <b>hitch-hike</b> up to 8 hexes away from a city (2), or <b>lie low</b> in a hex so you are much harder to find (1). Good habitat makes success more likely.</li>
 <li><b>The manager responds each turn</b> with a growing budget. It follows sightings, guards protected sites, and treats what it has spotted (red ring).</li></ol>
 <h3>Your career</h3><p>Open <b>Your career</b> from the menu. Weekly results and daily play earn XP for promotions and new tools. Choose a 4- or 12-week season. Every invader you fail to eradicate stays on your map and lowers ecosystem health until the season ends.</p>
 <div class="row"><button class="btn p" data-close>Got it</button><button class="btn" data-do="guide">Field guide</button></div>
 <p class="fine">Each hex is roughly 150 km across. Biomes, rivers and suitability scores are simplified for play; the evidence behind them is being checked against published studies. A <a href="https://onestop-project.eu/" target="_blank" rel="noopener">OneSTOP</a> game, funded by the European Union.</p><p class="fine" style="display:flex;align-items:center;gap:8px;margin-top:14px">${OSL(16)} Made for OneSTOP, an EU Horizon Europe project on invasive alien species.</p>`)}
$('bBoard').addEventListener('click',board);
// ---- Shared data: Supabase (Sentinel Gardens project, ia_ tables, no Supabase Auth) ----
const SB={url:'https://chaxbmdyvbzmzrlbbrfy.supabase.co',key:'sb_publishable_zgYeu8JJHMFWx69k5h6O_w_TM7Ggir_'};
let ONLINE=false,ME=get('ia-me',null),lastP={},unsub=null,lbRole='',carT=null,mVer='';
async function rpc(fn,args){const r=await fetch(`${SB.url}/rest/v1/rpc/${fn}`,{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify(args||{})});
 if(!r.ok){let m='';try{m=(await r.json()).message||''}catch(e){}throw new Error(m||'HTTP '+r.status)}const t=await r.text();return t?JSON.parse(t):null}
const NA=['Hornet','Beetle','Balsam','Knotweed','Ladybird','Raccoon','Ragweed','Flatworm','Mosquito'],NB2=['Hunter','Watcher','Ranger','Scout','Warden','Tracker'];
const randNick=()=>`${NA[Math.floor(Math.random()*NA.length)]} ${NB2[Math.floor(Math.random()*NB2.length)]} ${Math.floor(10+Math.random()*90)}`;
const auth=()=>({p_id:ME.id,p_secret:ME.secret});
async function ensureMe(){if(ME)return ME;const n=get('ia-nick',null)||randNick();const r=await rpc('ia_register',{p_nick:n});ME={id:r.id,secret:r.secret,nick:n};put('ia-me',ME);put('ia-nick',n);return ME}
let READY=Promise.resolve();
function initShared(){return READY=init0().then(()=>{['m','i'].forEach(r=>flushDays(st&&WKLY()&&st.role===r?st:get(KEY(r),null)));refreshRank()})}
async function init0(){try{await ensureMe();ONLINE=true;post();logE('start',{wk:WEEK,dow:DOW});const c=get('ia-career',null);if(!c||!c.xp)pullCareer();else pushCareer()}catch(e){ONLINE=false}}
function logE(kind,data){if(ONLINE&&ME)rpc('ia_log',{...auth(),p_kind:kind,p_data:data||null}).catch(()=>{})}
async function setNick(n){n=(n||'').trim();if(!n)return;put('ia-nick',n);if(!ONLINE)return;try{ME.nick=await rpc('ia_set_nick',{...auth(),p_nick:n});put('ia-me',ME)}catch(e){}}
function summ(g){if(!g||g.day!==WEEK||!g.rel)return null;const b=Math.max(1,g.bimp);return{turn:Math.min(g.week-(g.done?0:1),TURNS),done:!!g.done,final:g.done?g.imp:-1,base:g.bimp,score:g.done?(g.role==='m'?Math.max(0,Math.round(100*(1-g.imp/b))):g.imp):-1,rt:g.done?rating(g):''}}
function post(){if(!ONLINE||!st||!WKLY()||st.day!==WEEK)return;const g=summ(st);if(!g)return;const k=JSON.stringify(g);if(lastP[st.role]===k)return;lastP[st.role]=k;
 rpc('ia_post_score',{...auth(),p_wk:WEEK,p_role:st.role,p_sp:S().id,p_turn:g.turn,p_done:g.done,p_impact:g.final,p_base:g.base,p_score:g.score,p_rating:g.rt}).catch(()=>{lastP[st.role]=''})}
function pushCareer(){if(!ONLINE)return;clearTimeout(carT);carT=setTimeout(()=>rpc('ia_save_career',{...auth(),p_data:{career:get('ia-career',null),stats:get('ia-stats',{}),seen:get('ia-seen',[]),trained:get('ia-trained',0)}}).catch(()=>{}),1500)}
async function pullCareer(){try{const d=await rpc('ia_load_career',auth());if(d&&d.career){put('ia-career',d.career);put('ia-stats',d.stats||{});put('ia-seen',d.seen||[]);if(d.trained)put('ia-trained',1);hdr();return true}}catch(e){}return false}
let lbView='day',lbDay=null;
const LIVE='https://davehudson67.github.io/invasive-aliens/';
async function board(){const today=Math.min(TURNS,DOW+1);lbDay=lbDay||today;const last=lbView==='last',wk=last?WEEK-1:WEEK,B=(a,k,v,l,c='')=>`<button ${a}="${k}" class="${c}" aria-pressed="${v===k}">${l}</button>`;
 open(`<h2>Leaderboard</h2><p style="margin:0">${SPECIES[(wk*3)%NREAL()].name}, week #${wk}</p><div class="mode" style="margin:8px 0 4px;grid-template-columns:repeat(${WEEK>1?3:2},1fr)">${B('data-lv','day',lbView,'Today')}${B('data-lv','week',lbView,'This week')}${WEEK>1?B('data-lv','last',lbView,'Last week'):''}</div>
 ${lbView==='day'?`<div class="daychips">${Array.from({length:today},(_,k)=>`<button class="chip${k+1===lbDay?' on':''}" data-ld="${k+1}">${DAYS[k]}</button>`).join('')}</div>`:''}
 <div class="mode" style="margin:8px 0;grid-template-columns:repeat(3,1fr)">${B('data-lb','',lbRole,'Everyone')}${B('data-lb','m',lbRole,'Managers')}${B('data-lb','i',lbRole,'Invaders','inv')}</div><div id="lb"><p class="fine">Loading…</p></div>
 <p class="fine">Points come from hexes saved as manager and hexes taken as invader, every day you play. Play both sides and both count. Ties go to whoever finished first. Your nickname and results are visible to other players.</p>`);
 const on=(k,f)=>document.querySelectorAll(`[data-${k}]`).forEach(b=>b.addEventListener('click',()=>{f(b.dataset[k]);board()}));on('lv',v=>lbView=v);on('ld',v=>lbDay=+v);on('lb',v=>lbRole=v);
 await READY;const key=lbView+lbDay+lbRole,R=await league(lbView==='day'?lbDay:null,lbRole||null,wk),el=$('lb');if(!el||key!==lbView+lbDay+lbRole)return;
 if(last&&R)R.rows.forEach(r=>r.was=null);
 el.innerHTML=!ONLINE?'<p class="fine">The leaderboard needs an internet connection.</p>':!R?'<p class="fine">The leaderboard can\'t be reached right now.</p>':(mineIn(R)&&R.total>1&&!last?`<p class="gap">You are ${nth(R.rank)} of ${R.total}. ${gapH(R)}</p>`:'')+(last&&R.rows.length?`<p class="gap">🏆 Champion: ${esc(R.rows[0].nick)}</p>`:'')+leagueH(R)}
function modes(){const m=get('ia-match',null);
 const w=WKLY(),T=(d,i,l,c='')=>`<button class="tile${c}" data-do="${d}"><span>${i}</span>${l}</button>`;
 open(`<h2>Invasive Aliens</h2><h3 style="margin-top:8px">This week's game</h3><div class="tiles">${T('asm','🛡️','Manager',w&&st.role==='m'?' on':'')}${T('asi','👾','Invader',w&&st.role==='i'?' on':'')}${T('board','🏆','Leaderboard')}${T('career','🎖️','Your career')}${T('guide','📖','Field guide')}${T('help','❓','How to play')}</div>
 <h3>Practice</h3><p>All seven turns now, no waiting, a random species.</p><div class="row"><button class="btn" data-do="pm">Practice as manager</button><button class="btn" data-do="pi">Practice as invader</button></div>
 <h3>Ghost challenge</h3><p>Defend Europe against a real player's invasion route from this week. Their spreads, hitch-hikes and hiding replay against your management. If nobody else has finished yet, you face your own.</p><div class="row"><button class="btn" data-do="ghost">Face a ghost invader</button></div>
 <h3>Challenge a friend</h3><p>One of you invades, the other manages. Each turn the invader moves first, then the manager. Play at your own pace. The invader wins by reaching the species' Established target after ${TURNS} turns.</p>
 <div class="row"><button class="btn" data-do="newm">Start as manager</button><button class="btn" data-do="newi">Start as invader</button></div>
 <div class="row"><label for="jcode" style="align-self:center">Join with a code</label><input id="jcode" class="inp" maxlength="5" autocomplete="off" placeholder="ABCDE"><button class="btn" data-do="join">Join</button></div>
 ${m?`<div class="row"><button class="btn" data-do="resume">Resume match ${esc(m.code)}</button></div>`:''}
 <p class="fine">Ghosts and matches need an internet connection.</p>
 <div class="row"><button class="btn p" data-do="week">Back to this week's game</button></div>`)}
const needDB=()=>{if(ONLINE)return true;open('<h2>You are offline</h2><p>Ghosts and matches need an internet connection. The weekly game still works offline.</p><div class="row"><button class="btn p" data-close>OK</button></div>');return false};
function postGhost(){if(ONLINE)rpc('ia_post_ghost',{...auth(),p_wk:WEEK,p_sp:S().id,p_acts:st.rec||{},p_final:st.final}).catch(()=>{})}
async function ghostStart(){if(!needDB())return;open('<h2>Ghost challenge</h2><p id="gmsg">Finding a ghost invader…</p>');
 try{const gs=(await rpc('ia_get_ghosts',{p_wk:WEEK,p_id:ME.id})||[]).filter(g=>g.acts),others=gs.filter(g=>!g.me),pool=others.length?others:gs;
  if(!pool.length){$('gmsg').textContent='No invader has finished this week yet. Finish your own invader game to face your own ghost, or check back later.';return}
  const g=pool[Math.floor(Math.random()*pool.length)],nm=g.me?'your own':`${g.nick}'s`,w=loadWeekly('m');
  if(unsub){unsub();unsub=null}st=newGhost(w.es+101,w.sp,w.ei,{name:nm,acts:g.acts,final:+g.final||0});st.rel=1;sel=null;seen();close();zoom=true;draw();focus();logE('ghost',{wk:WEEK});
  say(`Ghost challenge: ${nm} invasion is under way. All seven turns, no waiting.`)}
 catch(e){$('gmsg').textContent='Ghosts can\'t be reached right now. Try again shortly.'}}
function mkCode(){const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let c='';for(let k=0;k<5;k++)c+=a[Math.floor(Math.random()*a.length)];return c}
async function matchNew(role){if(!needDB())return;const code=mkCode(),w=loadWeekly('m');
 try{const md=await rpc('ia_match_create',{...auth(),p_code:code,p_sp:w.sp,p_ei:w.ei,p_seed:Math.floor(Math.random()*1e9),p_role:role});logE('match',{new:1});enterMatch(code,role,true,md)}catch(e){say('Could not create the match. Try again shortly.')}}
async function matchJoin(code){if(!needDB())return;try{const md=await rpc('ia_match_join',{...auth(),p_code:code});if(!md){say(`No match found with code ${code}.`);return}logE('match',{join:1});enterMatch(code,md.me,false,md)}
 catch(e){say(/full/.test(e.message)?'That match already has two players.':'Could not join that match. Try again shortly.')}}
function onMatch(md,me){const v=JSON.stringify([md.acts,md.players]);if(v===mVer&&st&&st.kind==='match'&&st.code===md.code)return;
 const ns=replay(md,me);ns.opp=!!(md.players||{})[me==='m'?'i':'m'];
 if(st&&st.kind==='match'&&st.code===md.code&&!locked()&&ns.week===st.week&&ns.phase===st.phase&&Object.keys(st.rec||{}).length){mVer=v;st.opp=ns.opp;return}
 mVer=v;const turned=!st||st.kind!=='match'||st.phase!==ns.phase,was=st&&st.kind==='match'&&st.code===md.code&&st.done;st=ns;sel=null;zoom=true;draw();if(turned)focus();
 if(st.done){if(unsub){unsub();unsub=null}if(!was)finish();result();return}
 say(!st.opp?`Waiting for a friend to join with code ${md.code}.${st.phase===me?' You can move now.':''}`:st.phase===me?`Your move: turn ${st.week}, ${span(st.week)}.`:'Waiting for your opponent to move.')}
function enterMatch(code,me,fresh,md0){if(!needDB())return;put('ia-match',{code,me});if(unsub)unsub();close();mVer='';
 const poll=async()=>{if(document.hidden)return;try{const md=await rpc('ia_match_get',{p_code:code,p_id:ME.id});if(md)onMatch(md,me)}catch(e){}};
 if(md0)onMatch(md0,me);else poll();const iv=setInterval(poll,5000);unsub=()=>clearInterval(iv);
 if(fresh)open(`<h2>Match created</h2><p>Send this code to a friend. They tap your link to join, or enter the code in the game menu.</p><p class="code">${code}</p><p class="fine">You are the ${me==='m'?'manager':'invader'}. The invader moves first each turn.</p><div class="row"><button class="btn p" data-do="invite" data-code="${code}">Send invite link</button><button class="btn" data-close>Start</button></div>`)}
async function matchSubmit(){const t=st.week,list=(st.rec&&st.rec[t])||[];try{const md=await rpc('ia_match_submit',{...auth(),p_code:st.code,p_turn:t,p_acts:list});say('Turn sent. Waiting for your opponent.');onMatch(md,st.me)}catch(e){say('Could not send your turn. Try again.')}}
// Daily reminders by web push. The public key is safe to ship; the private one stays in the Supabase vault.
const VAPID='BExgyJUwf9X4MbsDfsMI6kI3xqmy51tqIRnX1z_vg4L44lEiCs8z6h86UVRbpPW2T62yCygxTUCVoL1-QkcjyMU';
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&window.isSecureContext&&location.protocol!=='file:'&&window.top===window;
const iosTab=()=>/iP(hone|ad|od)/.test(navigator.userAgent)&&!navigator.standalone;
const u8=b=>{const s=atob((b+'='.repeat((4-b.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(s,c=>c.charCodeAt(0))};
const hourSel=(id,h)=>`<select id="${id}" class="inp" style="width:auto;letter-spacing:0">${Array.from({length:17},(_,k)=>k+6).map(x=>`<option value="${x}"${x===h?' selected':''}>${String(x).padStart(2,'0')}:00</option>`).join('')}</select>`;
function remindBox(where){const P=get('ia-push',null);
 if(P&&P.on)return`<div class="remind"><b>🔔 Daily reminder on</b> at ${String(P.hour).padStart(2,'0')}:00. ${hourSel('rh'+where,P.hour)} <button class="btn" data-do="pushon" data-w="${where}">Change</button> <button class="btn" data-do="pushoff">Turn off</button></div>`;
 if(pushOK()&&!iosTab())return`<div class="remind"><b>🔔 Remind me each morning</b> when my turn is ready, at ${hourSel('rh'+where,8)} <button class="btn p" data-do="pushon" data-w="${where}">Turn on</button></div>`;
 if(iosTab())return`<div class="remind"><b>🔔 Want a daily reminder?</b> On iPhone, add the game to your home screen first (Share, then Add to Home Screen), open it from there, and turn reminders on.</div>`;
 return''}
async function pushOn(hour,btn){try{if(await Notification.requestPermission()!=='granted'){say('Notifications are blocked for this site. You can allow them in your browser settings.');return}
 btn.textContent='Turning on…';const reg=await navigator.serviceWorker.ready;const sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID)});
 const j=sub.toJSON();await ensureMe();const ok=await rpc('ia_push_save',{...auth(),p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_hour:hour,p_tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/London'});
 if(!ok)throw new Error('not saved');put('ia-push',{on:1,hour,ep:j.endpoint});logE('install',{push:hour});
 reg.showNotification('Reminders are on',{body:`We'll nudge you at ${String(hour).padStart(2,'0')}:00 when a new turn is ready.`,icon:'icons/icon-192.png',tag:'ia-turn'}).catch(()=>{});
 btn.closest('.remind').outerHTML=remindBox('x')}catch(e){btn.textContent='Try again';say('Could not turn reminders on. Check you are online and try again.')}}
async function pushOff(btn){try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();const P=get('ia-push',{});
 if(ME)await rpc('ia_push_delete',{...auth(),p_endpoint:(sub&&sub.endpoint)||P.ep||''});if(sub)await sub.unsubscribe()}catch(e){}put('ia-push',{on:0});btn.closest('.remind').outerHTML=remindBox('x')}
function playerBox(){return`<h3>Your player</h3><div class="row"><label for="nick" style="align-self:center">Nickname</label><input id="nick" class="inp" style="width:12em;text-transform:none;letter-spacing:0" maxlength="20" value="${esc((ME&&ME.nick)||get('ia-nick','')||'')}"><button class="btn" data-do="nick">Save</button></div>${remindBox('p')}
 <p class="fine">Playing on another device? Copy your transfer code here and paste it there. Keep it private: it is the key to your progress.</p>
 <div class="row"><button class="btn" data-do="copyme">Copy transfer code</button></div><div class="row"><input id="tcode" class="inp" style="width:14em;text-transform:none;letter-spacing:0" placeholder="Paste a transfer code" autocomplete="off"><button class="btn" data-do="restore">Restore</button></div>
 <p class="fine"><a href="#" data-do="privacy">Privacy and your data</a></p>`}
function privacy(){open(`<h2>Privacy and your data</h2><p>Invasive Aliens stores as little as possible.</p><ul class="brief"><li><b>Stored:</b> a random player ID, the nickname you choose, and, only if you turn on daily reminders, your browser's notification address with your chosen time and time zone, your daily and weekly results and when you finished them, your career progress, and simple play events such as starting a game, finishing a week or opening a reporting app.</li><li><b>Not stored:</b> your name, email, location or IP address.</li><li><b>Shown to others:</b> your nickname and weekly results on the leaderboard, and your invader moves if someone faces your ghost.</li><li><b>Where:</b> a database hosted in the EU (Frankfurt) by Supabase.</li><li><b>Why:</b> to run the leaderboard and matches, and to help the OneSTOP project understand how the game is used.</li><li><b>Who:</b> the game is run by Dave Hudson at the University of Exeter for the OneSTOP project. For questions about your data, or to ask for it to be deleted, email <a href="mailto:d.hudson2@exeter.ac.uk">d.hudson2@exeter.ac.uk</a>.</li></ul><p class="fine">You can also delete everything yourself with the button below. It cannot be undone.</p><div class="row"><button class="btn" data-do="deleteme">Delete my data</button><button class="btn p" data-close>OK</button></div>`)}
function loadWeekly(r){const s=get(KEY(r),null);return s&&s.v===5&&s.day===WEEK&&s.role===r?s:newGame(WEEK*7919+13,WEEK,r,undefined,undefined,1+Math.floor(Math.random()*2147483646))}
function catchUp(){let n=0;if(!WKLY()||st.day!==WEEK||!st.rel||st.ld===DN)return 0;st.ld=DN;while(!st.done&&st.week<DOW+1){endTurn(st);n++}if(st.done)finish();if(n)say(`While you were away, ${n} turn${n>1?'s':''} played out without you.`);return n}
async function briefing(){const inv=st.role==='i',E=evAt(st,st.week),s=get('ia-stats',{}),known=st.mark.filter((m,i)=>m==='found'&&st.occ[i]>=0).length;
 const lines=inv?[`You hold <b>${count(st)}</b> hexes and have <b>${st.ap}</b> growth to spend.`,`The manager has spotted <b>${known}</b> of your populations${st.ai&&st.ai.removed.length?` and removed ${st.ai.removed.length} overnight`:''}.`,`The public reported you in <b>${st.rep.length}</b> place${st.rep.length===1?'':'s'}.`]
  :[`<b>${st.rep.length}</b> new sighting report${st.rep.length===1?'':'s'} came in overnight.`,`You have <b>${known}</b> confirmed population${known===1?'':'s'} to deal with and <b>${st.ap}</b> effort.`,st.sites.some(i=>st.mark[i]==='found')?'<b>Warning:</b> the alien has been confirmed at a protected site.':'No confirmed populations at protected sites so far.'];
 open(`<p style="color:var(--mut);margin:0">Morning briefing · ${DAYS[st.week-1]} · ${span(st.week)}</p><h2>${inv?'Your invasion':'The outbreak'}, day ${st.week}</h2><div class="evb" style="margin:8px 0"><b>${E.t}</b> · ${E.d}</div><ul class="brief">${lines.map(l=>`<li>${l}</li>`).join('')}</ul>
 <p id="yrank" class="fine"></p><p id="brank" class="fine">${s.streak?`Day streak: ${s.streak}. `:''}</p><div class="row"><button class="btn p" data-do="brief">${inv?'Start spreading':'Get to work'}</button></div>`);
 READY.then(async()=>{const[Y,W]=await Promise.all([st.week>1?league(st.week-1):null,league(null)]),el=$('yrank'),y=mineIn(Y),w=mineIn(W);if(!el||(!y&&!w))return;
  el.className='gap';el.innerHTML=`🏆 ${y&&Y.total>1?`Yesterday: <b>${nth(y.r)} of ${Y.total}</b>. `:''}${w?`This week: <b>${nth(w.r)} of ${W.total}</b>${moveH(w)}. ${gapH(W)}`:''}`})}
function daily(){if(!WKLY()||!st.rel||st.done||locked())return false;if(newTools())return true;if(st.week>1&&st.brief!==DN){st.brief=DN;save();briefing();return true}return false}
function startTraining(){if(unsub){unsub();unsub=null}const ti=SPECIES.findIndex(x=>x.train);st=newGame(4242,0,'m',ti,0);st.kind='training';st.rel=1;sel=null;hab=false;close();zoom=true;draw();focus();
 say('Training: a made-up species near Antwerp. Seven turns, no waiting. Follow the tips.')}
const OSL=(h,c='')=>`<a class="osla ${c}" href="https://onestop-project.eu/" target="_blank" rel="noopener"><img class="osl" src="__OSLOGO__" alt="OneSTOP" style="height:${h}px"></a>`;
// First-run explainer: what invasive aliens are, why they matter, why early action counts, how the game works, real-world help.
const pics=ids=>`<div class="ipics">${ids.map(k=>`<svg viewBox="-50 -50 100 100" aria-hidden="true"><use href="#sp-${k}"/></svg>`).join('')}</div>`;
const hexP=(c,extra='')=>`<g><polygon points="${HEX}" fill="#73c25e"/>${c?`<polygon points="${HEX}" class="tint t-${c}"/>`:''}${extra}</g>`;
const INTRO=[
 {t:'Meet the aliens',h:pics(['hornet','harl','balsam','racc']),p:['People move plants and animals around the world without meaning to: in plant pots, on lorries, in pet shops and gardens.','Most newcomers never cause trouble. A few take over. Those are <b>invasive alien species</b>, and every one in this game is real.']},
 {t:'Why they matter',h:`<div class="istat"><div><b>60%</b><span>of recorded plant and animal extinctions had invasive species as a key cause</span></div><div><b>$423bn</b><span>a year: what they cost the world in 2019, and costs have quadrupled every decade since 1970</span></div></div>`,
  p:['They eat crops, spread disease, block rivers and crowd out native wildlife.'],src:'Source: IPBES global assessment of invasive alien species, 2023.'},
 {t:'Early is everything',h:`<svg class="icurve" viewBox="0 0 300 130" aria-hidden="true"><path d="M20 112C120 108 150 90 190 55S250 14 285 12" fill="none" stroke="#ff4d6d" stroke-width="4" stroke-linecap="round"/><g font-size="11" fill="#cfe3d6" text-anchor="middle"><text x="45" y="126">Keep it out</text><text x="120" y="126">Find it early</text><text x="195" y="126">Wipe it out</text><text x="262" y="126">Live with it</text></g><text x="20" y="16" font-size="11" fill="#9db8a8">Cost and effort</text><g fill="#ffe14d"><circle cx="45" cy="111" r="5"/><circle cx="120" cy="104" r="5"/></g></svg>`,
  p:['The sooner an invader is found, the cheaper and easier it is to stop. Once it is everywhere, all anyone can do is manage it, forever.','That is the game: <b>find it while it is small.</b>']},
 {t:'How to play',h:`<svg class="ihex" viewBox="-60 -26 120 52" aria-hidden="true">${[[-36,0,'rep','<use href="#pin" x="6" y="-4"/>'],[-12,-14,'found','<use href="#alien" transform="scale(.7)"/>'],[12,0,'clear',''],[36,-14,'rm','']].map(([x,y,c,e])=>`<g transform="translate(${x} ${y}) scale(.95)">${hexP(c,e)}</g>`).join('')}<g transform="translate(12 0) scale(.95)"><polygon points="${HEX}" class="acted"/></g></svg>`,
  p:['Each week brings one real species, from a real starting point. You get <b>one turn a day</b>, Monday to Sunday.','Public sightings come in (orange). Survey them, confirm the invader (red), treat it and turn the hex green, and keep it out of the protected sites. Or switch sides and play the invader.']},
 {t:'Help for real',h:pics(['nzf','ambrosia']),p:['The same skills work in real life. If you spot an invader, report it with a photo. Experts check every record, and early reports are what stop invasions.','OneSTOP\'s free apps make that easy: PlantAlert for plants and the flatworm app for flatworms.']}];
function intro(first){if(!first)put('ia-intro',1);open(`<div class="intro" id="intro">${INTRO.map((c,k)=>`<section class="islide"><p class="istep">${k+1} of ${INTRO.length}</p><h2>${c.t}</h2>${c.h}${c.p.map(x=>`<p>${x}</p>`).join('')}${c.src?`<p class="fine">${c.src}</p>`:''}</section>`).join('')}</div>
 <div class="idots">${INTRO.map((_,k)=>`<i data-k="${k}"></i>`).join('')}</div>
 <div class="row"><button class="btn" data-do="iprev">Back</button><button class="btn p" data-do="inext" data-first="${first?1:0}">Next</button></div>`);
 const el=$('intro'),upd=()=>{const k=Math.round(el.scrollLeft/el.clientWidth);document.querySelectorAll('.idots i').forEach((d,j)=>d.classList.toggle('on',j===k));
  const n=document.querySelector('[data-do=inext]');n.textContent=k===INTRO.length-1?(first?"Let's play":'Done'):'Next';document.querySelector('[data-do=iprev]').disabled=k===0};
 el.addEventListener('scroll',()=>requestAnimationFrame(upd));upd();if(first){const x=document.querySelector('.sheet.on [data-close]');if(x)x.hidden=true}}
function welcome(){open(`<p style="color:var(--mut);margin:0">Welcome</p><div class="rel"><svg class="pic" viewBox="-50 -50 100 100" aria-hidden="true"><use href="#alien"/></svg><div><h2>Invasive Aliens</h2><div style="color:var(--mut);display:flex;align-items:center;gap:6px;margin-top:3px">${OSL(18)} game</div></div></div>
 <p>Each week a real invasive species arrives somewhere in Europe. You play one turn a day to find it and stop it, or switch sides and try to spread it.</p>
 <p>First, a quick <b>training round</b> on a made-up species: all seven turns in a few minutes, with tips along the way.</p>
 <div class="row"><label for="wnick" style="align-self:center">Your nickname</label><input id="wnick" class="inp" style="width:12em;text-transform:none;letter-spacing:0" maxlength="20" value="${esc(get('ia-nick','')||randNick())}"></div>
 <p class="fine">Shown on leaderboards. No email or sign-up needed. <a href="#" data-do="privacy">Privacy</a></p>
 <div class="row"><button class="btn p" data-do="train">Start training</button><button class="btn" data-do="skiptrain">Skip to this week's alien</button></div>`)}
function start(data){const J=/^[A-Z0-9]{5}$/i.exec(new URLSearchParams(location.search).get('join')||'');
 if(J){st=loadWeekly('m');draw();history.replaceState(null,'',location.pathname);say('Joining your friend\'s match…');initShared().then(()=>matchJoin(J[0].toUpperCase()));return}
 const r=get('ia-role','m');st=data&&data.st&&(data.st.v===5)?data.st:loadWeekly(r);
 if(!get('ia-trained',0)&&!(data&&data.st)){draw();window.claude?.hot?.snapshot?.(()=>({st}));initShared();setTimeout(get('ia-intro',0)?welcome:()=>intro(true),200);return}catchUp();seen();save();draw();
 window.claude?.hot?.snapshot?.(()=>({st}));initShared();const c=car();
 if(seasonOver(c)&&!(c.rev||{})[c.season||1])setTimeout(review,300);else if(st.done)setTimeout(result,300);else if(!st.rel)release();else if(locked())setTimeout(waiting,300);else setTimeout(daily,300)}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
