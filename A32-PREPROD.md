# A32 — confidentialité, PREPROD uniquement

14/12/2026 — Page autonome privacy.html, six langues, lien pied de page, retour accueil, ouverture dans un autre onglet si une session est active, pas de transmission des invitations par URL ou referrer. Aucun script applicatif, ni appel Supabase, ni compteur de fréquentation sur la page elle-même. Cache PWA versionné et navigation hors ligne prévue. Aucun changement de base de données ou de production. A31 soutien et pied de page reportés.

Sources : privacy.js antérieur, admin-stats.js, off02-storage.js, schéma et RPC statistiques PREPROD (lecture seule), RGPD articles 12–14 et 15–22. La mention PREPROD reste explicite : identité juridique du responsable, bases légales, délais de rétention/purge, traitement des journaux et transferts doivent être confirmés avant PROD. Pas de nouvelle collecte ni de consentement ajouté.

Recette à faire : navigation depuis accueil, démo et tournoi, lien retour, FR/EN/DE/IT/ES/PL, largeur 320/390/768/1440, clavier et lecteur d’écran, cache hors ligne et mise à jour ancienne version, pas de requête vers Supabase depuis privacy.html. Relecture linguistique et juridique avant PROD.
