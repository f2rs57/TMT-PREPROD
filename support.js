/* A26 — explicit aggregate support, one attempt per document. */
(()=>{
'use strict';
const copy={"fr": ["Vous appréciez TMT ? Faites-le savoir !", "Merci pour votre soutien !", "Envoi…", "Soutien non confirmé. Réessayez lors d’une prochaine ouverture.", "Connexion nécessaire.", "Coups de cœur", "Depuis le lancement", "Historique des coups de cœur", "Plafond quotidien atteint.", "Début du comptage", "Période partielle", "— : avant le début du comptage. * : période partielle.", "Soutiens non disponibles."], "en": ["Enjoy TMT? Show your appreciation!", "Thank you for your support!", "Sending…", "Support not confirmed. Try again on your next visit.", "Connection required.", "Likes", "Since launch", "Like history", "Daily limit reached.", "Counting started", "Partial period", "—: before counting began. *: partial period.", "Likes unavailable."], "de": ["Gefällt dir TMT? Zeig es uns!", "Danke für deine Unterstützung!", "Wird gesendet…", "Unterstützung nicht bestätigt. Versuche es beim nächsten Aufruf erneut.", "Verbindung erforderlich.", "Gefällt mir", "Seit dem Start", "Verlauf der Unterstützung", "Tageslimit erreicht.", "Beginn der Zählung", "Teilzeitraum", "—: vor Beginn der Zählung. *: Teilzeitraum.", "Unterstützungsdaten nicht verfügbar."], "it": ["Ti piace TMT? Faccelo sapere!", "Grazie per il tuo sostegno!", "Invio…", "Sostegno non confermato. Riprova alla prossima apertura.", "Connessione necessaria.", "Mi piace", "Dal lancio", "Cronologia dei mi piace", "Limite giornaliero raggiunto.", "Inizio del conteggio", "Periodo parziale", "—: prima dell’inizio del conteggio. *: periodo parziale.", "Dati di sostegno non disponibili."], "es": ["¿Te gusta TMT? ¡Hazlo saber!", "¡Gracias por tu apoyo!", "Enviando…", "Apoyo no confirmado. Inténtalo en la próxima apertura.", "Se necesita conexión.", "Me gusta", "Desde el lanzamiento", "Historial de me gusta", "Límite diario alcanzado.", "Inicio del recuento", "Periodo parcial", "—: antes del inicio del recuento. *: periodo parcial.", "Datos de apoyo no disponibles."]};
const c=copy[window.TMTI18n?.lang||document.documentElement.lang]||copy.fr;
window.TMTSupport=Object.freeze({copy:Object.freeze(c)});
const b=document.getElementById('tmtSupport');if(!b)return;
if(!preprodHost()||BASE!=='https://extzlmrdendohfsyutbl.supabase.co')return;
let attempted=false;
const message=document.createElement('span');message.className='tmt-support-message';message.setAttribute('role','status');message.setAttribute('aria-live','polite');
b.parentElement.after(message);b.title=c[0];b.setAttribute('aria-label',c[0]);b.setAttribute('aria-disabled','false');b.hidden=false;
// Preserve the approved bitmap: animate clipped copies, never redraw the knights.
const original=b.querySelector('img');
if(original){
 original.classList.add('tmt-support-original');
 for(const part of ['left','right','heart']){
  const layer=original.cloneNode(false);layer.className='tmt-support-layer tmt-support-'+part;layer.setAttribute('aria-hidden','true');b.append(layer);
 }
}
function tell(s,state=''){message.textContent=s;message.dataset.state=state;}
tell(c[0]);
function celebrate(){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 b.classList.add('tmt-support-clink');
 setTimeout(()=>b.classList.remove('tmt-support-clink'),400);
 const r=b.getBoundingClientRect();
 const heart=document.createElement('span');heart.className='tmt-support-flight';heart.setAttribute('aria-hidden','true');
 heart.style.left=(r.left+r.width/2)+'px';heart.style.top=(r.top+5)+'px';
 heart.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.8 13A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 20.2 13Z" fill="#d42e40" stroke="#98252e" stroke-width="1.1"/><path d="M5.2 8.3Q5.5 5.4 8.2 6.2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
 document.body.append(heart);heart.addEventListener('animationend',()=>heart.remove(),{once:true});setTimeout(()=>heart.remove(),1400);
}
b.addEventListener('click',async()=>{
 if(attempted)return;
 if(!navigator.onLine){tell(c[4],'error');return;}
 attempted=true;b.setAttribute('aria-disabled','true');b.setAttribute('aria-busy','true');tell(c[2]);
 try{
  const res=await fetch(BASE+'/rest/v1/rpc/tmt_support_count_v163',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:'{}',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(5000)});
  if(!res.ok)throw Error('support');const accepted=await res.json();
  if(accepted===true){b.classList.add('tmt-support-sent');b.title=c[1];b.setAttribute('aria-label',c[1]);tell(c[1],'success');celebrate();}
  else if(accepted===false){tell(c[8],'error');}else throw Error('support response');
 }catch{tell(c[3],'error');}finally{b.removeAttribute('aria-busy');}
});
})();
