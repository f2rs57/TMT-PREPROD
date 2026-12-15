# TMT — Team Matchup Tool | PREPROD

**Beta 0.17.6 — R36 (candidat PREPROD)** · environnement de recette, distinct de la production.

[Ouvrir PREPROD](https://f2rs57.github.io/TMT-PREPROD/) · [Ouvrir PROD](https://t9a.tmt-pairing.com/)

Outil communautaire de préparation des tournois par équipes de The 9th Age : listes d'armée, matrices d'estimations, appariements, recommandations stratégiques et synchronisation des équipes.

## R36 — aperçu administrateur
- 0.17.6 : rétablit le contexte autonome de l’aperçu d’appariement public, sans modifier la logique de l’application.
- Administration → Démos → Tester un profil : tournoi, équipe, joueur ; rôle réel identifié depuis le snapshot administrateur.
- Nouvel onglet, copie limitée des données du tournoi en sessionStorage, sans jeton serveur ni écriture Supabase. Scénarios de base du tournoi ; les éventuelles surcharges de scénario par équipe non disponibles dans le snapshot administrateur ne sont pas importées.
- Les actions de lien/révocation sont désactivées. L'aperçu est un test d'interface, pas une authentification/RLS réelle.
- Anciennes démos et démos publiques inchangées. Retour R35 : commit `92e9826c4a743c6963a26b92d113ca67f14ebdcb`.

## R35 — navigation équipe / ronde

- Capitaine : Équipe, Ronde, Estimations, Matrice, Appariement si autorisé.
- Joueur : Équipe, Ronde (lecture), Estimations, Matrice.
- Gestion des accès existante intégrée à Équipe, sans nouveau droit ni renouvellement automatique. Un ancien lien partagé n’est pas récupéré par une nouvelle API.
- Guide et cache PWA adaptés. Qualification navigateur R35 à vérifier dans Actions avant promotion.
- Référence de retour : PREPROD R34, commit `a5eee51581bb4879fe5bf60b9ad2144eb198c07c`. Aucun changement SQL.

## État de la recette — 14 décembre 2026

- Six langues : FR, EN, DE, IT, ES, PL ; formats 3, 4, 5, 6 et 8 joueurs.
- Guide interactif, démonstrations, statistiques, soutien communautaire et notice A32 provisoire.
- PWA, récupération hors connexion, isolation de l'environnement de test. La recette r24 du navigateur a été validée.
- Base de test indépendante de PROD. Ne jamais utiliser un lien, jeton ou paramètre privé de production en PREPROD.

## Utilisation et maintenance

La branche `main` est la seule branche de travail. Les modifications sont d'abord testées ici ; le passage en PROD nécessite une validation distincte. Ne pas effacer le stockage du navigateur pour actualiser l'application. Fermer les autres onglets PREPROD après synchronisation et utiliser [Actualiser](actualiser.html) uniquement dans cet environnement si un ancien cache persiste.

Les notes historiques et scripts SQL de maintenance ont été archivés dans le dépôt privé. Les licences, ressources graphiques et tests actifs sont conservés.

Made by Bref le Pépin.
