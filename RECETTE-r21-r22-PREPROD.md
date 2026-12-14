# Recette technique r21 / r22 — 14 décembre 2026
Base visuelle r21 acceptée avec réserve esthétique sur les pictogrammes des étapes 1–5. Aucun changement graphique r22.
## Vérifications r21
- 12 scripts contrôlés : syntaxe OK.
- Cache : 66 chemins présents dans le dépôt ; les dépendances des trois documents d'accueil/aperçus figurent dans la liste.
- Moteur : 45 essais élémentaires sur matrices neutres (5 formats × 3 stratégies × 3 phases), tous réussis. Moteur identique à PROD, pas une preuve exhaustive de calcul.
- Guide : 84 384 cas géométriques, 79 170 placements fléchés, 5 214 sans placement direct, 0 écart aux assertions de position des placements obtenus. Le seuil historique >83 000 placements échoue. Le repli dock existe ; sa validation interactive et l'analyse de ce seuil restent ouvertes. Seuil conservé.
- Mise à jour : simulation de clients imbriqués des aperçus r21 : les deux sont comptés comme onglets supplémentaires. Risque conditionnel si le navigateur expose ces clients.
## Correctif r22
Le worker ignore uniquement les clients frameType=nested des deux documents d'aperçu connus. Autres clients, onglets de premier niveau, clients sans frameType : contrôle conservé. Tests de configuration et d'activation exécutés en environnement JS simulé : 5 assertions de périmètre et 9 cas d'activation réussis. Fixtures de configuration des tests actualisées pour remplacer la configuration courante, sans utiliser les identifiants réels.
## Limites / suite
Recette navigateur de r22 déployée, parcours A27/A28, synchronisation et hors ligne sur données de recette, matrices et appariement PC/mobile, puis consolidation R01. Production inchangée. Aucun test serveur réel.