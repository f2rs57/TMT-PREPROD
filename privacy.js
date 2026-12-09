/* A24 RC6 — PREPROD test notice. No tracking or network calls. */
(()=>{'use strict';
const copy = {
  "fr": [
    "Confidentialité",
    "Statistiques de fréquentation",
    "Notice de test — PREPROD",
    "TMT mesure la fréquentation pour comprendre l’utilisation de l’outil et orienter son développement.",
    "Pour compter les utilisateurs en ligne sans doublons, le serveur conserve temporairement un identifiant pseudonymisé, le contexte d’utilisation et l’heure du dernier signal. Une présence expire après trois minutes ; la purge est programmée toutes les cinq minutes.",
    "Les relevés agrégés de fréquentation sont effectués toutes les cinq minutes et conservés pendant 24 mois. Aucun historique individuel de fréquentation n’est enregistré. Le module statistique ne stocke pas d’adresse IP ni n’utilise de traceur publicitaire externe.",
    "Les statistiques sont réservées à l’administration TMT. Cette notice concerne uniquement le module statistique de test ; elle ne décrit pas l’ensemble des traitements de TMT.",
    "Contact — Administration TMT (Bref le Pépin) :",
    "Fermer"
  ],
  "en": [
    "Privacy",
    "Usage statistics",
    "Test notice — PREPROD",
    "TMT measures usage to understand how the tool is used and guide its development.",
    "To count online users without duplicates, the server temporarily stores a pseudonymised identifier, the usage context and the time of the last signal. Presence expires after three minutes; deletion is scheduled every five minutes.",
    "Aggregated usage measurements are taken every five minutes and retained for 24 months. No individual usage history is recorded. The statistics module does not store IP addresses or use external advertising trackers.",
    "Statistics are restricted to TMT administration. This notice covers only the test statistics module; it does not describe all TMT data processing.",
    "Contact — TMT administration (Bref le Pépin):",
    "Close"
  ],
  "de": [
    "Datenschutz",
    "Nutzungsstatistik",
    "Testhinweis — PREPROD",
    "TMT misst die Nutzung, um die Verwendung des Werkzeugs zu verstehen und seine Weiterentwicklung zu unterstützen.",
    "Zur Vermeidung von Doppelzählungen speichert der Server vorübergehend eine pseudonymisierte Kennung, den Nutzungskontext und den Zeitpunkt des letzten Signals. Die Anwesenheit endet nach drei Minuten; die Löschung ist alle fünf Minuten vorgesehen.",
    "Aggregierte Nutzungsmessungen erfolgen alle fünf Minuten und werden 24 Monate aufbewahrt. Es wird kein individueller Nutzungsverlauf gespeichert. Das Statistikmodul speichert keine IP-Adressen und verwendet keine externen Werbetracker.",
    "Die Statistiken sind ausschließlich der TMT-Administration zugänglich. Dieser Hinweis betrifft nur das Statistikmodul im Testbetrieb und beschreibt nicht alle Datenverarbeitungen von TMT.",
    "Kontakt — TMT-Administration (Bref le Pépin):",
    "Schließen"
  ],
  "it": [
    "Privacy",
    "Statistiche di utilizzo",
    "Informativa di test — PREPROD",
    "TMT misura l’utilizzo per comprendere come viene usato lo strumento e orientarne lo sviluppo.",
    "Per contare gli utenti online senza duplicati, il server conserva temporaneamente un identificatore pseudonimizzato, il contesto di utilizzo e l’ora dell’ultimo segnale. La presenza scade dopo tre minuti; la cancellazione è programmata ogni cinque minuti.",
    "Le rilevazioni aggregate vengono effettuate ogni cinque minuti e conservate per 24 mesi. Non viene registrata alcuna cronologia individuale di utilizzo. Il modulo statistico non memorizza indirizzi IP e non utilizza tracker pubblicitari esterni.",
    "Le statistiche sono riservate all’amministrazione di TMT. Questa informativa riguarda soltanto il modulo statistico di test e non descrive tutti i trattamenti di dati di TMT.",
    "Contatto — Amministrazione TMT (Bref le Pépin):",
    "Chiudi"
  ],
  "es": [
    "Privacidad",
    "Estadísticas de uso",
    "Aviso de prueba — PREPROD",
    "TMT mide el uso para comprender cómo se utiliza la herramienta y orientar su desarrollo.",
    "Para contar usuarios en línea sin duplicados, el servidor conserva temporalmente un identificador seudonimizado, el contexto de uso y la hora de la última señal. La presencia caduca tras tres minutos; la eliminación se programa cada cinco minutos.",
    "Las mediciones agregadas se realizan cada cinco minutos y se conservan durante 24 meses. No se registra ningún historial individual de uso. El módulo estadístico no almacena direcciones IP ni utiliza rastreadores publicitarios externos.",
    "Las estadísticas están reservadas a la administración de TMT. Este aviso se refiere únicamente al módulo estadístico de prueba y no describe todos los tratamientos de datos de TMT.",
    "Contacto — Administración TMT (Bref le Pépin):",
    "Cerrar"
  ]
};
const link=document.getElementById('tmtPrivacyLink'), dialog=document.getElementById('tmtPrivacyDialog');
if(!link||!dialog||typeof dialog.showModal!=='function')return;
const lang=window.TMTI18n?.lang||document.documentElement.lang;
const t=copy[lang]||copy.fr;
link.textContent=t[0];
document.getElementById('tmtPrivacyTitle').textContent=t[1];
const body=document.getElementById('tmtPrivacyBody');
for(let i=2;i<=6;i++){const p=document.createElement('p');if(i===2)p.className='tmt-privacy-test';p.textContent=t[i];body.append(p);}
document.querySelector('#tmtPrivacyContact span').textContent=t[7];
document.getElementById('tmtPrivacyClose').textContent=t[8];
link.addEventListener('click',event=>{event.preventDefault();if(!dialog.open)dialog.showModal();});
dialog.addEventListener('close',()=>{link.focus({preventScroll:true});});
link.hidden=false;
})();
