# A31 — soutien communautaire (PREPROD)
- Paire de boutons du footer, scarabée conservé, séparateur, libellés localisés. Logo dérivé des contours de tmt-logo.webp R01, sans épée ni lettres, cœur doré. Les bords masqués par l'épée sont reconstruits selon la géométrie des cartes ; source raster, pas de vectoriel d'origine disponible.
- Cœur flottant 680 ms (désactivé si préférence mouvement réduit), puis remerciement. Un essai par document, sans stockage ni ID additionnel. Pas de paiement intégré : URL PayPal à fournir et à valider.
- RPC existants vérifiés en lecture seule : tmt_support_count_v163 (anon, plafond quotidien 10000), tmt_stats_v163 (contrôle admin). Aucun changement SQL. Les statistiques mesurent des clics, pas des personnes ni des dons. Plafond seul ne protège pas contre tous les abus.
- Confidentialité actualisée ; nouveau cache PREPROD. Pas de changement PROD, ni de refonte globale du footer.
- Recette à réaliser : rendu mobile et PC, clavier, lecteur d'écran, clic unique par chargement, erreur réseau, réduction d'animation, compteur admin et isolement, six langues, cache et régression R01. Aucune recette navigateur attestée.

## Contribution facultative PayPal
Lien public fourni par le responsable du projet : https://paypal.me/TMTpairing. Bouton externe dans la boîte de remerciement (nouvel onglet, noreferrer/noopener), sans SDK, formulaire, appel de paiement ou suivi des clics PayPal. Les soutiens restent des clics communautaires et ne représentent pas des dons. Information de confidentialité ajoutée en six langues. Vérification du destinataire et recette navigateur à effectuer avant PROD.
