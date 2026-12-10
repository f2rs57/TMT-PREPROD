/* A25 — aggregate page openings, no personal JWT or persistent analytics state. */
(()=>{'use strict';
const host=document.getElementById('statsAdmin');if(!host)return;
const T=TMTI18n.t, make=(tag,text,cls)=>el(tag,text,cls), fmt=n=>n==null?'—':new Intl.NumberFormat(TMTI18n.locale).format(n);
// One attempt per document, no retries, no cookies, no user/session ID, no referrer.
let attempted=false;const initialCategory=dynamicDemo?'demo':(inviteToken||teamToken||matrixMode||params.has('t'))?'tournament':null;
const readyBy=Date.now()+10000;
function countOpening(){
 if(attempted||document.prerendering||document.visibilityState!=='visible')return;
 if(!preprodHost()||retiredLocalDemo||localDemo){attempted=true;return;}
 if(!navigator.onLine){attempted=true;return;}
 if(!initialCategory&&session&&!data&&Date.now()<readyBy)return;
 const category=initialCategory||(session&&data&&!data.admin&&context.t?'tournament':'home');
 attempted=true;
 try{void fetch(BASE+'/rest/v1/rpc/tmt_open_count_v162',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({p_category:category}),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(5000)}).catch(()=>{});}catch{}
}
const heading=make('div',null,'row tmt-stats-heading'), title=make('h3',T('Statistiques TMT'),'grow'), refresh=make('button',T('Actualiser'));refresh.type='button';heading.append(title,refresh);
const note=make('p',T('Une ouverture ou un rechargement complet compte pour une visite. Les accès hors connexion ne sont pas mesurés. Il ne s’agit pas de visiteurs uniques.'),'muted tmt-stats-note');
const statusLine=make('p',null,'muted tmt-stats-status');statusLine.setAttribute('role','status');
const cards=make('div',null,'tmt-stats-kpis'),controls=make('div',null,'tmt-stats-controls');
function selectField(label,values){const l=make('label',T(label)),s=make('select');for(const [v,t] of values)s.append(new Option(T(t),v));l.append(s);controls.append(l);return s;}
const scale=selectField('Échelle',[['day','Jour'],['week','Semaine'],['month','Mois'],['year','Année']]);scale.value='month';
const filter=selectField('Fréquentation',[['all','Tous'],['home','Accueil et autres'],['tournament','Tournois'],['demo','Démos']]);
const dateLabel=make('label',T('Période contenant la date')),anchor=make('input');anchor.type='date';dateLabel.append(anchor);controls.append(dateLabel);
const chart=make('div',null,'tmt-stats-graph'),detail=make('div',null,'tmt-stats-content'),history=make('section',null,'tmt-stats-block');history.append(make('h4',T('Historique des ouvertures')),controls,chart);
const supportHistory=make('section',null,'tmt-stats-block tmt-support-history');
host.append(heading,note,statusLine,cards,history,supportHistory,detail);
let owner=null,epoch=0,loading=false,nextStats=0,lastData=null,anchorExplicit=false,selectedDay=null;
const current=()=>session?.user?.id||null;
const admin=()=>!!(current()&&online&&navigator.onLine&&document.visibilityState==='visible'&&!localDemo&&!inviteToken&&!teamToken&&!demoUnavailable&&!recoveryStarting&&data?.admin===true&&!$('app').hidden&&!matrixMode&&!dynamicDemo&&adminTab==='stats');
async function authenticated(body,id){const tok=await token();if(current()!==id||!admin())throw Error('context changed');return request('/rest/v1/rpc/tmt_stats_v163',{method:'POST',body,token:tok});}
const int=n=>Number.isSafeInteger(n)&&n>=0, day=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s);
function validate(d){if(!d||!d.totals||!['today','week','month','all','home','tournament','demo'].every(k=>int(d.totals[k]))||d.totals.all!==d.totals.home+d.totals.tournament+d.totals.demo||typeof d.totals.saturated!=='boolean'||!day(d.today)||!day(d.first_seen)||!Number.isFinite(Date.parse(d.generated_at))||!Array.isArray(d.chart)||d.chart.length!==({day:30,week:12,month:12,year:3}[scale.value])||!d.chart.every(x=>day(x.start_day)&&day(x.end_day)&&(x.openings===null||int(x.openings))&&typeof x.partial==='boolean')||!Array.isArray(d.tournaments)||!Array.isArray(d.demos)||!d.tournaments.every(x=>typeof x.name==='string'&&int(x.activated))||!d.demos.every(x=>typeof x.name==='string'&&int(x.sessions)))throw Error('invalid stats');}
const df=(d,opts)=>new Intl.DateTimeFormat(TMTI18n.locale,{...opts,timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'));
function label(d){return scale.value==='year'?df(d,{year:'numeric'}):scale.value==='month'?df(d,{month:'short'}).replace(/\.$/,''):df(d,{day:'2-digit',month:'2-digit'});}
function render(d){validate(d);lastData=d;anchor.max=d.today;anchor.min=d.first_seen;if(!anchorExplicit)anchor.value=d.today;
 cards.replaceChildren();for(const [l,k] of [['Aujourd’hui','today'],['Cette semaine','week'],['Ce mois-ci','month'],['Depuis le début','all']]){const card=make('div',null,'tmt-stats-kpi');card.append(make('span',T(l)),make('strong',fmt(d.totals[k])));cards.append(card);}
 chart.replaceChildren();chart.append(make('p',T('Début du comptage')+' : '+df(d.first_seen,{dateStyle:'medium'}),'muted'));
 const graph=make('div',null,'tmt-stats-chart');graph.style.setProperty('--cols',d.chart.length);graph.dataset.scale=scale.value;const max=Math.max(1,...d.chart.map(x=>x.openings??0));
 const selection=make('p',null,'tmt-stats-selection');selection.setAttribute('aria-live','polite');
 function describe(x){return df(x.start_day,{dateStyle:'medium'})+' · '+T('Ouvertures')+' : '+fmt(x.openings)+(x.partial?' · '+T('Période partielle'):'');}
 function select(x,col){selectedDay=x.start_day;selection.textContent=describe(x);for(const n of graph.children)n.setAttribute('aria-pressed',String(n===col));}
 for(const x of d.chart){const col=make('button',null,'tmt-stats-day'),track=make('div',null,'tmt-stats-track');col.type='button';if(x.openings===null)track.classList.add('unknown');else{const bar=make('div',null,'tmt-stats-bar');bar.style.height=(100*x.openings/max)+'%';track.append(bar);}col.append(make('strong',fmt(x.openings)),track,make('span',label(x.start_day)+(x.partial?'*':'')));col.title=describe(x);col.setAttribute('aria-label',col.title);col.setAttribute('aria-pressed','false');col.onclick=()=>select(x,col);graph.append(col);}
 chart.append(graph,selection,make('p',T('— : avant le début du comptage. * : période partielle. Le filtre s’applique au graphique.'),'muted tmt-stats-note'));const i=d.chart.findIndex(x=>x.start_day===selectedDay),idx=i<0?d.chart.length-1:i;select(d.chart[idx],graph.children[idx]);if(scale.value==='day')graph.scrollLeft=graph.scrollWidth;
 detail.replaceChildren();const breakdown=make('section',null,'tmt-stats-block'),grid=make('div',null,'tmt-stats-breakdown');breakdown.append(make('h4',T('Répartition depuis le début')),grid);for(const [l,k] of [['Accueil et autres','home'],['Tournois','tournament'],['Démos','demo']]){const cell=make('div',null,'tmt-stats-metric');cell.append(make('span',T(l)),make('strong',fmt(d.totals[k])));grid.append(cell);}detail.append(breakdown);
 function section(name,rows,key,l){const section=make('section',null,'tmt-stats-block');section.append(make('h4',T(name)));if(!rows.length)section.append(make('p',T('Aucune donnée.'),'muted'));for(const x of rows){const row=make('div',null,'tmt-stats-demo'),ident=make('div',null,'tmt-stats-identity'),cell=make('div',null,'tmt-stats-metric');ident.append(make('strong',x.name));cell.append(make('span',T(l)),make('strong',fmt(x[key])));row.append(ident,cell);section.append(row);}return section;}
 detail.append(section('Tournois',d.tournaments,'activated','Accès activés'),section('Démos',d.demos,'sessions','Sessions conservées'));
 renderSupport(d);
 statusLine.textContent=T('Actualisé le')+' '+new Intl.DateTimeFormat(TMTI18n.locale,{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Luxembourg'}).format(new Date(d.generated_at))+' · '+T('Heure du Luxembourg')+(d.totals.saturated?' · '+T('Plafond quotidien atteint pour une catégorie : les valeurs peuvent être sous-estimées.'):'');
}
function renderSupport(d){
 const c=window.TMTSupport?.copy;if(!c)return;supportHistory.replaceChildren(make('h4',c[7]));
 const u=d.support;
 if(!u||!int(u.total)||!day(u.first_seen)||typeof u.saturated!=='boolean'||!Array.isArray(u.chart)||u.chart.length!==d.chart.length||!u.chart.every((x,i)=>day(x.start_day)&&x.start_day===d.chart[i].start_day&&(x.supports===null||int(x.supports))&&typeof x.partial==='boolean')){supportHistory.append(make('p',c[12],'muted'));return;}
 const k=make('div',null,'tmt-stats-kpi');k.append(make('span',c[5]+' · '+c[6]),make('strong',fmt(u.total)));supportHistory.append(k,make('p',c[9]+' : '+df(u.first_seen,{dateStyle:'medium'}),'muted'));
 const g=make('div',null,'tmt-stats-chart');g.style.setProperty('--cols',u.chart.length);g.dataset.scale=scale.value;const max=Math.max(1,...u.chart.map(x=>x.supports??0));
 const sel=make('p',null,'tmt-stats-selection');sel.setAttribute('aria-live','polite');
 function describe(x){return df(x.start_day,{dateStyle:'medium'})+' · '+c[5]+' : '+fmt(x.supports)+(x.partial?' · '+c[10]:'');}
 function select(x,b){sel.textContent=describe(x);for(const n of g.children)n.setAttribute('aria-pressed',String(n===b));}
 for(const x of u.chart){const b=make('button',null,'tmt-stats-day'),track=make('div',null,'tmt-stats-track');b.type='button';if(x.supports===null)track.classList.add('unknown');else{const bar=make('div',null,'tmt-stats-bar');bar.style.height=(100*x.supports/max)+'%';track.append(bar);}b.append(make('strong',fmt(x.supports)),track,make('span',label(x.start_day)+(x.partial?'*':'')));b.title=describe(x);b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed','false');b.onclick=()=>select(x,b);g.append(b);}
 supportHistory.append(g,sel,make('p',c[11]+(u.saturated?' · '+c[8]:''),'muted tmt-stats-note'));if(u.chart.length)select(u.chart.at(-1),g.lastElementChild);if(scale.value==='day')g.scrollLeft=g.scrollWidth;
}
function clear(){cards.replaceChildren();chart.replaceChildren();supportHistory.replaceChildren();detail.replaceChildren();lastData=null;}
function reset(){selectedDay=null;++epoch;owner=null;loading=false;nextStats=0;clear();statusLine.textContent='';refresh.disabled=true;}
async function load(){if(!admin()||loading)return;const id=current(),seq=++epoch,body={p_scale:scale.value,p_anchor:anchorExplicit?anchor.value||null:null,p_filter:filter.value};owner=id;loading=true;nextStats=Date.now()+30000;refresh.disabled=true;if(!lastData)statusLine.textContent=T('Chargement des statistiques…');try{const d=await authenticated(body,id);if(seq===epoch&&admin()&&current()===id)render(d);}catch{if(seq===epoch&&admin()&&current()===id){clear();statusLine.textContent=T('Statistiques indisponibles. Réessaie après connexion.');}}finally{if(seq===epoch){loading=false;refresh.disabled=!admin();}}}
function sync(){countOpening();if(!admin()){if(owner!==null||loading)reset();return;}if(owner!==current()){reset();owner=current();}refresh.disabled=loading;if(Date.now()>=nextStats&&!loading)void load();}
function changed(){selectedDay=null;++epoch;loading=false;nextStats=0;clear();void load();}
scale.onchange=filter.onchange=changed;anchor.onchange=()=>{anchorExplicit=!!anchor.value;changed();};refresh.onclick=changed;
window.addEventListener('offline',sync);window.addEventListener('online',sync);document.addEventListener('visibilitychange',sync);document.addEventListener('prerenderingchange',sync);setInterval(sync,5000);window.TMTStats=Object.freeze({sync});sync();
})();
