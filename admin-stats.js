/* A24 r2 — optional telemetry; isolated from estimation/recovery operations. */
(()=>{'use strict';
const host=document.getElementById('statsAdmin');if(!host)return;
const T=TMTI18n.t, make=(tag,text,cls)=>el(tag,text,cls), fmt=n=>n==null?'—':new Intl.NumberFormat(TMTI18n.locale).format(n);
const heading=make('div',null,'row tmt-stats-heading'), title=make('h3',T('Statistiques TMT'),'grow'), refresh=make('button',T('Actualiser'));refresh.type='button';heading.append(title,refresh);
const statusLine=make('p',null,'muted tmt-stats-status');statusLine.setAttribute('role','status');
const cards=make('div',null,'tmt-stats-kpis');
const controls=make('div',null,'tmt-stats-controls');
function selectField(label,values){const l=make('label',T(label)),s=make('select');for(const [v,t] of values)s.append(new Option(T(t),v));l.append(s);controls.append(l);return s;}
const scale=selectField('Échelle',[['day','Jour'],['week','Semaine'],['month','Mois'],['year','Année']]);scale.value='month';
const filter=selectField('Fréquentation',[['all','Tous'],['tournament','Tournois'],['demo','Démos']]);
const dateLabel=make('label',T('Période contenant la date')), anchor=make('input');anchor.type='date';dateLabel.append(anchor);controls.append(dateLabel);
const chart=make('div',null,'tmt-stats-graph'), detail=make('div',null,'tmt-stats-content');
const note=make('p',T('En ligne : onglet visible signalé depuis moins de 3 min. Les comptes distincts peuvent utiliser plusieurs contextes. Les anciens clients et les visiteurs non authentifiés ne sont pas mesurés.'),'muted tmt-stats-note');
const history=make('section',null,'tmt-stats-block');history.append(make('h4',T('Historique de fréquentation')),controls,chart);
host.append(heading,note,statusLine,cards,history,detail);
let lastKey='',lastPing=0,pinging=false,owner=null,epoch=0,loading=false,nextStats=0,lastData=null,anchorExplicit=false;
const current=()=>session?.user?.id||null;
const connected=()=>!!current()&&online&&navigator.onLine&&document.visibilityState==='visible'&&!localDemo&&!inviteToken&&!teamToken&&!demoUnavailable&&!recoveryStarting&&!!data&&!$('app').hidden;
const admin=()=>!!(connected()&&data.admin===true&&!matrixMode&&!dynamicDemo&&adminTab==='stats');
function pingContext(){if(!connected())return null;if(data.admin)return {id:current(),t:null};const t=context.t||null;if(dynamicDemo&&(!t||demoDenied()))return null;return {id:current(),t};}
// Token acquisition can await a refresh; do not send a stale-context request with a new account.
async function authenticated(name,body,id,valid){const tok=await token();if(current()!==id||!valid())throw Error('context changed');return request('/rest/v1/rpc/'+name,{method:'POST',body,token:tok});}
async function ping(){const c=pingContext();if(!c||pinging)return;const key=c.id+':'+c.t;if(key===lastKey&&Date.now()-lastPing<60000)return;lastKey=key;lastPing=Date.now();pinging=true;
 try{await authenticated('tmt_presence_ping_v161',{p_tournament:c.t},c.id,()=>{const p=pingContext();return !!p&&p.id===c.id&&p.t===c.t;});}catch{/* Optional telemetry must never break application functions. */}finally{pinging=false;}}
const int=n=>Number.isSafeInteger(n)&&n>=0, maybe=n=>n===null||int(n), day=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s);
function validate(d){if(!d||!d.totals||!['online','tournament','demo','admin','lobby'].every(k=>int(d.totals[k]))||!day(d.today)||!day(d.cutoff)||!day(d.period_start)||!day(d.period_end)||!(d.first_seen===null||day(d.first_seen))||!Array.isArray(d.chart)||d.chart.length!==({day:30,week:12,month:12,year:3}[scale.value])||!d.chart.every(x=>day(x.start_day)&&day(x.end_day)&&maybe(x.users)&&typeof x.partial==='boolean')||!Array.isArray(d.tournaments)||!Array.isArray(d.demos)||!d.tournaments.every(x=>typeof x.name==='string'&&int(x.activated)&&maybe(x.active)&&int(x.online))||!d.demos.every(x=>typeof x.name==='string'&&typeof x.enabled==='boolean'&&int(x.sessions)&&maybe(x.active)&&int(x.online)))throw Error('invalid stats');}
const df=(d,opts)=>new Intl.DateTimeFormat(TMTI18n.locale,{...opts,timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'));
function label(d){return scale.value==='year'?df(d,{year:'numeric'}):scale.value==='month'?df(d,{month:'short'}).replace(/\.$/,''):df(d,{day:'2-digit',month:'2-digit'});}
function render(d){validate(d);lastData=d;anchor.max=d.today;anchor.min=d.cutoff;if(!anchorExplicit)anchor.value=d.today;
 cards.replaceChildren();for(const [l,k] of [['Utilisateurs en ligne','online'],['En tournoi','tournament'],['En démonstration','demo'],['Administration','admin'],['Hors tournoi','lobby']]){const card=make('div',null,'tmt-stats-kpi');card.append(make('span',T(l)),make('strong',fmt(d.totals[k])));cards.append(card);}
 chart.replaceChildren();const info=make('p',d.first_seen?T('Premier relevé conservé')+' : '+df(d.first_seen,{dateStyle:'medium'}):T('Aucune fréquentation mesurée pour le moment.'),'muted');chart.append(info);
 const graph=make('div',null,'tmt-stats-chart');graph.style.setProperty('--cols',d.chart.length);graph.dataset.scale=scale.value;const max=Math.max(1,...d.chart.map(x=>x.users||0));
 for(const x of d.chart){const col=make('div',null,'tmt-stats-day'),track=make('div',null,'tmt-stats-track'),bar=make('div',null,'tmt-stats-bar');if(x.users===null)track.classList.add('unknown');else{bar.style.height=(100*x.users/max)+'%';track.append(bar);}const lab=label(x.start_day)+(x.partial?'*':'');col.append(make('strong',fmt(x.users)),track,make('span',lab));col.title=df(x.start_day,{dateStyle:'medium'})+' : '+fmt(x.users);col.setAttribute('aria-label',col.title);graph.append(col);}
 chart.append(graph,make('p',T('Comptes distincts par période. — : historique indisponible. * : période partielle.'),'muted tmt-stats-note'));if(scale.value==='day')graph.scrollLeft=graph.scrollWidth;
 detail.replaceChildren();const caption=make('p',T('Actifs pendant la période')+' : '+df(d.period_start,{dateStyle:'medium'})+' – '+df(new Date(Date.parse(d.period_end+'T00:00:00Z')-86400000).toISOString().slice(0,10),{dateStyle:'medium'}),'muted');detail.append(caption);
 function section(name,rows,firstKey,firstLabel){const section=make('section',null,'tmt-stats-block');section.append(make('h4',T(name)));if(!rows.length)section.append(make('p',T('Aucune donnée.'),'muted'));for(const x of rows){const row=make('div',null,'tmt-stats-demo'),ident=make('div',null,'tmt-stats-identity');ident.append(make('strong',x.name));if(x.enabled===false)ident.append(make('small',T('Désactivé'),'muted'));row.append(ident);for(const [key,l] of [[firstKey,firstLabel],['active','Actifs'],['online','En ligne']]){const cell=make('div',null,'tmt-stats-metric');cell.append(make('span',T(l)),make('strong',fmt(x[key]),key==='online'&&x[key]>0?'tmt-stats-online':''));row.append(cell);}section.append(row);}return section;}
 detail.append(section('Tournois',d.tournaments,'activated','Accès activés'),section('Démos',d.demos.filter(x=>x.enabled),'sessions','Sessions conservées'));
 statusLine.textContent=T('Actualisé le')+' '+new Intl.DateTimeFormat(TMTI18n.locale,{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Luxembourg'}).format(new Date(d.generated_at))+' · '+T('Heure du Luxembourg');
}
function clear(){cards.replaceChildren();chart.replaceChildren();detail.replaceChildren();lastData=null;}
function reset(){++epoch;owner=null;loading=false;nextStats=0;clear();statusLine.textContent='';refresh.disabled=true;}
async function load(){if(!admin()||loading)return;const id=current(),seq=++epoch,body={p_scale:scale.value,p_anchor:anchorExplicit?anchor.value||null:null,p_filter:filter.value};owner=id;loading=true;nextStats=Date.now()+30000;refresh.disabled=true;if(!lastData)statusLine.textContent=T('Chargement des statistiques…');
 try{const d=await authenticated('tmt_stats_v161',body,id,admin);if(seq===epoch&&admin()&&current()===id)render(d);}
 catch{if(seq===epoch&&admin()&&current()===id){clear();statusLine.textContent=T('Statistiques indisponibles. Réessaie après connexion ou vérifie la migration SQL A24.');}}
 finally{if(seq===epoch){loading=false;refresh.disabled=!admin();}}
}
function sync(){void ping();if(!admin()){if(owner!==null||loading)reset();if(data?.admin===true&&adminTab==='stats'&&!connected())statusLine.textContent=T('Connecte-toi au serveur pour consulter les statistiques.');return;}if(owner!==current()){reset();owner=current();}refresh.disabled=loading;if(Date.now()>=nextStats&&!loading)void load();}
function changed(){++epoch;loading=false;nextStats=0;clear();void load();}
scale.onchange=filter.onchange=changed;anchor.onchange=()=>{anchorExplicit=!!anchor.value;changed();};refresh.onclick=changed;
window.addEventListener('offline',sync);window.addEventListener('online',sync);document.addEventListener('visibilitychange',sync);setInterval(sync,5000);window.TMTStats=Object.freeze({sync});sync();
})();
