/* A25 — general privacy information and aggregate opening counts. */
(()=>{'use strict';
const copy = {
  "fr": [
    "Confidentialité",
    "TMT est un outil communautaire gratuit, conçu pour faciliter la préparation des tournois par équipes.",
    "Les données enregistrées sont utilisées pour assurer le fonctionnement de l’outil, notamment le partage des listes d’armée, des estimations et des appariements.",
    "Un compteur totalise les ouvertures de l’outil par jour et par catégorie, sans enregistrer d’identifiant individuel dans les statistiques. L’hébergeur peut conserver des journaux techniques.",
    "Aucun traceur publicitaire n’est utilisé et aucune donnée n’est vendue à des fins commerciales.",
    "Pour toute question concernant vos données ou pour exercer vos droits, vous pouvez contacter l’administration de TMT.",
    "Contact :",
    "Fermer"
  ],
  "en": [
    "Privacy",
    "TMT is a free community tool designed to make it easier to prepare for team tournaments.",
    "Stored data is used to operate the tool, including sharing army lists, match estimates and pairings.",
    "A counter totals tool openings by day and category, without recording individual identifiers in the statistics. The hosting provider may retain technical logs.",
    "No advertising trackers are used, and no data is sold for commercial purposes.",
    "If you have questions about your data or wish to exercise your rights, you can contact the TMT administration.",
    "Contact:",
    "Close"
  ],
  "de": [
    "Datenschutz",
    "TMT ist ein kostenloses Community-Tool, das die Vorbereitung auf Teamturniere erleichtern soll.",
    "Die gespeicherten Daten dienen dem Betrieb des Tools, insbesondere dem Teilen von Armeelisten, Matchup-Einschätzungen und Paarungen.",
    "Ein Zähler erfasst Aufrufe des Tools pro Tag und Kategorie, ohne individuelle Kennungen in der Statistik zu speichern. Der Hostinganbieter kann technische Protokolle speichern.",
    "Es werden keine Werbetracker eingesetzt und keine Daten zu kommerziellen Zwecken verkauft.",
    "Bei Fragen zu Ihren Daten oder zur Ausübung Ihrer Rechte können Sie sich an die TMT-Administration wenden.",
    "Kontakt:",
    "Schließen"
  ],
  "it": [
    "Privacy",
    "TMT è uno strumento gratuito della comunità, pensato per facilitare la preparazione dei tornei a squadre.",
    "I dati registrati sono utilizzati per garantire il funzionamento dello strumento, in particolare la condivisione delle liste degli eserciti, delle stime degli incontri e degli abbinamenti.",
    "Un contatore somma le aperture dello strumento per giorno e categoria, senza registrare identificativi individuali nelle statistiche. Il fornitore di hosting può conservare registri tecnici.",
    "Non vengono utilizzati tracker pubblicitari e nessun dato viene venduto a fini commerciali.",
    "Per qualsiasi domanda sui vostri dati o per esercitare i vostri diritti, potete contattare l’amministrazione di TMT.",
    "Contatto:",
    "Chiudi"
  ],
  "es": [
    "Privacidad",
    "TMT es una herramienta comunitaria gratuita, diseñada para facilitar la preparación de torneos por equipos.",
    "Los datos registrados se utilizan para garantizar el funcionamiento de la herramienta, en particular para compartir listas de ejército, estimaciones de enfrentamientos y emparejamientos.",
    "Un contador suma las aperturas de la herramienta por día y categoría, sin registrar identificadores individuales en las estadísticas. El proveedor de alojamiento puede conservar registros técnicos.",
    "No se utilizan rastreadores publicitarios ni se venden datos con fines comerciales.",
    "Si tiene alguna pregunta sobre sus datos o desea ejercer sus derechos, puede ponerse en contacto con la administración de TMT.",
    "Contacto:",
    "Cerrar"
  ],
  "pl": [
  "Prywatność",
  "TMT to bezpłatne narzędzie społecznościowe, które ułatwia przygotowanie do turniejów drużynowych.",
  "Zapisane dane służą do działania narzędzia, w szczególności do udostępniania rozpisek armii, estymacji meczów i parowań.",
  "Licznik sumuje otwarcia narzędzia według dnia i kategorii, bez zapisywania indywidualnych identyfikatorów w statystykach. Dostawca hostingu może przechowywać dzienniki techniczne.",
  "Nie stosujemy narzędzi śledzących do celów reklamowych ani nie sprzedajemy danych w celach komercyjnych.",
  "W razie pytań dotyczących danych lub chęci skorzystania ze swoich praw możesz skontaktować się z administracją TMT.",
  "Kontakt:",
  "Zamknij"
]
};
const link=document.getElementById('tmtPrivacyLink'), dialog=document.getElementById('tmtPrivacyDialog');
if(!link||!dialog||typeof dialog.showModal!=='function')return;
const lang=window.TMTI18n?.lang||document.documentElement.lang;
const t=copy[lang]||copy.fr;
link.textContent=t[0];
document.getElementById('tmtPrivacyTitle').textContent=t[0];
const body=document.getElementById('tmtPrivacyBody');
for(let i=1;i<=5;i++){const p=document.createElement('p');p.textContent=t[i];body.append(p);}
const demoPrivacy={fr:'Une démonstration crée une session technique anonyme. Les modèles publics sont choisis par l’administration ; les modifications restent dans ta session. Le dernier contact serveur est suivi pour identifier les sessions anciennes.',en:'A demo creates an anonymous technical session. Public templates are selected by the administrator; changes stay in your session. Last server contact is recorded to identify older sessions.',de:'Eine Demo erstellt eine anonyme technische Sitzung. Öffentliche Vorlagen wählt die Administration; Änderungen bleiben in deiner Sitzung. Der letzte Serverkontakt wird zur Erkennung älterer Sitzungen erfasst.',it:'Una demo crea una sessione tecnica anonima. I modelli pubblici sono scelti dall’amministrazione; le modifiche restano nella tua sessione. L’ultimo contatto col server è registrato per individuare le sessioni più vecchie.',es:'Una demo crea una sesión técnica anónima. La administración elige las plantillas públicas; los cambios permanecen en tu sesión. Se registra el último contacto con el servidor para identificar sesiones antiguas.',pl:'Demo tworzy anonimową sesję techniczną. Publiczne szablony wybiera administracja; zmiany pozostają w twojej sesji. Ostatni kontakt z serwerem jest zapisywany w celu identyfikacji starszych sesji.'};const dp=document.createElement('p');dp.textContent=demoPrivacy[lang]||demoPrivacy.en;body.append(dp);
document.querySelector('#tmtPrivacyContact span').textContent=t[6];
document.getElementById('tmtPrivacyClose').textContent=t[7];
link.addEventListener('click',event=>{event.preventDefault();if(!dialog.open)dialog.showModal();});
dialog.addEventListener('close',()=>{link.focus({preventScroll:true});});
link.hidden=false;
})();
