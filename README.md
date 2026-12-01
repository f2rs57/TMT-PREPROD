# TMT v0.14.0 R5.7.1 — PREPROD

Frontend de recette uniquement. Projet Supabase : `extzlmrdendohfsyutbl`. Les fichiers SQL, le moteur serveur et les sauvegardes ne sont pas inclus.

La démonstration locale utilise 12 profils et listes fictifs ; la matrice guidée est conservée. Les listes sont des données de test, pas des listes réglementaires. Sessions, cache et préférences distincts de la production.

Publication GitHub Pages depuis `main`, racine `/`. Le site de test reste à valider fonctionnellement. Ne pas importer de listes réelles ni publier de liens de démonstration réels sans autorisation.

R3 : correctifs ergonomiques (consentement, logo, en-tête, infobulles, signalements, langue, onglets), sans migration SQL ni modification du moteur privé.

R4 : bornage des infobulles sur les quatre bords de la fenêtre et alignement Version / séparateur / Made by. Aucun changement SQL ou moteur.

R4 : bornage des infobulles, axe de la ligne version/signature, alignement des panneaux de ronde et dimensions communes des boutons de pied de page. Aucun changement SQL ou moteur privé.

R5 : onglets PC à gauche ; panneaux de ronde équilibrés, séparateur central, actions à droite, espacements des libellés et du trait horizontal. Styles des boutons conservés. Aucun changement SQL ni moteur.

R5.1 : bornage renforcé des infobulles en coordonnées physiques, prise en compte du zoom CSS et contrôle après rendu, cache distinct. Aucun changement de design, SQL ou moteur. Validation sur site réel encore nécessaire.

R5.2 : correction du numéro affiché dans index.html, ouverture des infobulles des en-têtes de ligne vers l’intérieur de la matrice, bornage sur la fenêtre conservé. Aucun changement SQL ou moteur.

R5.4 : fioritures à 15 px des bords du viewport ; infobulles ancrées au pointeur à l’ouverture, repositionnées aux bords. Boutons T1 champagne soutenu, T4 rouge brun et filtres de statut des signalements T5 : Lato normal (A), règles communes à tous les rôles et modes d’affichage. Autres familles inchangées. Démonstration historique préservée. Aucun changement SQL ou moteur.

R5.4.1 : dé de langue réduit visuellement de 9 %, bordure SVG 2,7 au lieu de 2,3 ; zone cliquable, scarabée, menu et autres styles inchangés. Cache renouvelé.

R5.4.2 : opacité du dessin D6 à 76 %, conteneur transparent et sans contour carré ; focus clavier arrondi sur le SVG, zone cliquable et scarabée inchangés. Cache renouvelé.

R5.5 — recette corrective PREPROD, points 1 à 20 du 01/12/2026 :
- Fioritures solidaires du document, marge optique de 15 px, masquées en plein écran de jeu ; plus de superposition pendant le défilement.
- Connexion : champs et bouton à 44 px ; en-tête de dimensions réservées dès la première peinture.
- Démonstrations : formulaire à deux colonnes sur PC/tablette et une sur smartphone, actions compactes, liens désactivés dans une section repliée, nettoyage des résultats de liens devenus obsolètes. Pas de suppression de données. Liens collaboratifs masqués dans les démos isolées.
- Une séparation avant le pied de page ; notification de démo aérée ; retour à la palette des boutons R5.3, Lato normal pour les actions textuelles courantes ; filtres des signalements conservés, sans menu de filtrage redondant. Menu de modification individuelle du statut conservé.
- Infobulles : ancrage au pointeur, bornage sur la fenêtre visible, retour à la ligne si nécessaire ; panneau de décision non flottant en mode tablette normal pour ne pas recouvrir la matrice.
- Scénario : mise à jour ciblée après confirmation serveur au lieu d'un rafraîchissement complet.
- Appariement : titre en plein écran PC, noms d'équipe en Libertine Bold, progression centrée et soulignée, emblèmes et codes de faction agrandis. D6 R5.4.2 inchangé.
- Tests locaux Chromium avec données fictives, aucune connexion à Supabase : quatre dimensions 1440×900, 1024×768, 820×1180, 390×844, 24 survols des deux matrices, 2 tests de lignes longues, 12 contrôles admin, sauvegarde scénario simulée. Safari/iPad réels, serveur PREPROD et données utilisateur non testés. Ne pas considérer la recette E close avant la validation réelle.

R5.6 — suite de la recette : S01–S04 / O21 / C01–C04
- Boutons de ronde alignés à droite sur smartphone.
- Sélecteur unique de ronde déplacé dans le contexte en haut à droite sur smartphone, conservé dans la navigation sur ordinateur.
- Pied de page de connexion solidaire du document, en bas de la fenêtre lorsque le contenu est court.
- Réserve de hauteur pour les ornements en haut sur smartphone et tablette.
- Plein écran sans fioritures, croix en haut à gauche.
- Les 20 corrections R5.5 sont conservées. Aucune modification du moteur, de la base ni des autorisations.

Déploiement R5.6 : le patch cumulatif est calculé par rapport à R5.4.2 (7 fichiers), et peut aussi remplacer les fichiers correspondants de R5.5. Le ZIP complet comporte les 44 fichiers frontend. Recette réelle E et sauvegarde/audit PROD obligatoires avant migration.

R5.7 — bandeau secondaire et en-tête smartphone
- Sous les onglets : déploiement, scénario, ronde (sélecteur unique), alignés à droite ; valeurs non renseignées affichées « n.c. ».
- En-tête smartphone : emplacements latéraux symétriques et texte centré ; place du compte réservée dès la connexion.
- Remplace le placement au-dessus des onglets prévu en S02 de R5.6.
- Aucun changement des données, du moteur ni des autorisations.


R5.7.1 — restauration de la géométrie compacte de l’en-tête smartphone : logo et compte sur un axe commun au niveau des fioritures, titre et signature centrés. Bandeau de ronde et corrections précédentes conservés. Version du cache actualisée.
