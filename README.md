# TMT — Team Matchup Tool | PREPROD

**Beta 0.17.17 — R47 (candidat PREPROD)** · environnement de recette, distinct de la production.

[Ouvrir PREPROD](https://f2rs57.github.io/TMT-Preproduction/) · [Ouvrir PROD](https://t9a.tmt-pairing.com/)

Outil communautaire de préparation des tournois par équipes de The 9th Age : listes d'armée, matrices d'estimations, appariements, recommandations stratégiques et synchronisation des équipes.

## R47 — validation et passage de ronde
- Validation commune de l'adversaire et des deux scénarios, avec les mécanismes de sauvegarde existants ; indication de validation locale si synchronisation en attente.
- Passage à la ronde suivante avec confirmation et conservation des rencontres, scénarios, estimations et appariements précédents. Aucun reset destructif.
- Formulaires de ronde alignés, suppression des commandes et séparateurs redondants. Retour R46 : `2fa3ca1405314c54b187a05f99552283c0a35ef9`.

## R46 — accès équipe et alignements
- Profil, commandes et lien commun alignés dans le panneau Équipe, une seule séparation entre la composition et les accès ; suppression des bordures finales redondantes.
- Médaillons : mention « Accès activé » sur les profils attribués visibles dans le snapshot autorisé ; aucun statut de présence en ligne déduit.
- Aperçu capitaine : lien fictif example.invalid préaffiché, renouvellement/désactivation purement locaux, aucun jeton ni appel serveur. Retour R45 : `a1ffc8b38972aaf6ee06a764dab054767278feff`.

## R45 — progression des rondes et étoile du capitaine
- Titre numéroté, prochaine ronde ouverte par le capitaine après enregistrement de la rencontre actuelle ; navigation limitée aux rencontres enregistrées et ronde de configuration active non sélectionnable.
- Notification interne joueur à la synchronisation d'une nouvelle rencontre ; ouverture volontaire, acquittement local par compte/tournoi/équipe. Pas de notification push, pas de modification SQL.
- Étoile centrée verticalement sur le pseudonyme, sans déplacement horizontal. Retour R44 : `79d1042fc42e30b036a238ae2aaad735c16247ad`.

## R44 — roster trois colonnes
- Trois médaillons de largeur égale sur grand écran dans les limites du bandeau des onglets ; deux sur tablette et un sur téléphone. Axe R43 conservé.
- Retour R43 : `1e678b5ddf3774e30cbe43c5622db657f496405d`.

## R43 — axe commun des onglets et roster deux colonnes
- Panneaux Équipe et Ronde sur les mêmes limites latérales que le bandeau d'onglets ; largeur maximale 1120 px.
- Roster : deux colonnes à 6/8 joueurs, une sur téléphone ; alignement interne, hauteurs et étoile conservés.
- Matrice, estimations, appariement et mode focus inchangés. Retour R42 : `5be41bf33296b0c7dbdb35c1e82e2234a224fb62`.

## R42 — hiérarchie du cache, import et hauteurs mobiles
- Total du cache seul en gras ; détails en poids normal, valeurs alignées à droite.
- Grille d’import en deux colonnes égales, contrôle fichiers sur le même axe que les champs, repli sur une colonne mobile.
- Médaillons de hauteur uniforme également en affichage mobile. Retour R41 : `5384c8e0ea7475a4482a6b83f87fe25d26e8bef2`.

## R41 — médaillons équipe et libellé du cache
- Médaillons alignés à gauche, dimensions uniformes sur ordinateur, pseudonymes et emblèmes agrandis, étoile hors du flux, grille équilibrée à 6/8 joueurs.
- Accès équipe aligné sur la largeur du roster ; clarification de la lecture seule dans l'aperçu local. Pas de modification des droits ni de la matrice.
- Légende : « Données locales mises en cache », mesure R40 inchangée. Retour R40 : `402f87869e656ea748d4f4a0adfbfe0c03a205b6`.

## R40 — sélecteur et taille du cache
- Test de profil : uniquement les tournois sources ; pseudonyme seul, rôle simulé indépendant.
- Légende R02 : volume estimé des réponses Cache Storage dans le namespace et le chemin de l'environnement courant, plus l'instantané du profil actif ; mesure locale à chaque ouverture, sans jetons, données des autres comptes, sauvegardes redondantes ou frais de stockage.
- Compatible avec les namespaces distincts PROD et PREPROD ; promotion PROD non effectuée. Retour R39 : `52abf9425ad0aad080158c49951cbc68215b4141`.

## R39 — ronde en lecture seule pour le joueur et légende de connexion
- Clic sur le témoin R02 : légende des cinq symboles existants, état courant et export des saisies conservés ; aucune nouvelle iconographie.
- Adversaire, déploiement et objectif présentés sous forme de texte, avec état explicite des informations manquantes.
- Sélection de ronde conservée. Si plusieurs rencontres existent, navigation entre rencontres enregistrées uniquement.
- Formulaires capitaine et droits serveur inchangés. Retour R38 : `306de483e7b94cc7d724528c4f8fedc7c6371edd`.

## R38 — recette des profils et hauteur des champs
- Sélecteur de test : tournois sources et démonstrations hébergées (numéro distinctif), capitaines identifiés par une étoile.
- Rôle simulé modifiable, sans changement du rôle réel ; appariement accessible au capitaine dans la copie locale de test.
- Champs monolignes et listes déroulantes alignés sur la hauteur des actions standard (34px, 32px en mobile), exceptions fonctionnelles préservées. Aucune modification du pied de page.
- Retour R37 : commit `3d13bbb96dac1a8a45939e69291ed26ef9444cea`. Aucun changement SQL.

## R37 — en-tête, connexion et actualisation
- Axe médian de l’identité et des commandes sur ordinateur ; position fixe du pictogramme R02 indépendamment du cadenas.
- Connexion : validation native des champs, bouton accessible avant autoremplissage, retour d’erreur dans le formulaire.
- Actualisation : prise en compte du clic pendant une vérification automatique, retour explicite en cas de blocage et suppression du faux blocage par les champs de connexion masqués. Les protections des saisies et des autres onglets sont conservées.
- Retour R36 : commit `3b402b98729eb31e140f5344daf9f392e0552ccd`. Aucun changement SQL.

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
