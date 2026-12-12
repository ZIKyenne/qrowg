# Studio — livraison du cahier UX/UI du 11 décembre

Cahier : `docs/STUDIO-REFONTE-UX-UI-CAHIER.md`. Commits v493 (§1-§2), v494 (§3-§5), v495 (§6).

## Ce qui a changé

| § | Constat vérifié sur la version d'avant | Correction |
|---|---|---|
| 1 | « Réglez d'abord… en haut » + Télécharger grisé : renvoi manuel en haut de page | `blocageDeLaCreation` (parcours.ts) nomme le blocage ; l'action (« Vérifier la date », « Relire la version N »…) est posée là où on télécharge ; après la décision, retour automatique au support d'origine (focus sur Télécharger). Barre fixe masquée clavier ouvert. Aperçu agrandi : choix du visuel affiché + version. |
| 2 | « Affiche imprimée » affichée sur la Story | `PanneauStyle` : réglages A4 seulement sur A4, sinon un lien « Régler l'affiche A4 » ; style courant nommé, galerie repliée. |
| 3 | Cartes « À publier : Story, Post, Story rappel… » | « N supports à publier · N à préparer » ; semaine en une ligne comptée. |
| 4 | Carrousel de styles avant le premier champ ; pastilles numérotées ; changer de type effaçait la saisie | Champs d'abord, « Style : Nom » + Changer de style ensuite ; saisie gardée par type. |
| 5 | Lignes de Réglages illisibles comme dépliables ; le choix « Page » ne filtrait que les couleurs | Ligne à chevron (52 px, focus visible) ; « Page » trie créations et tâches, nomme les autres pages ; soirées vidées + « Lecture des soirées de … » au changement de page ; « Une annonce (Studio) » en tête de la feuille Créer. |
| 6 | Date rouge sur fond sombre à 3,35:1 ; mention 7,9 px et nom 8,4 px affichés (360 px) | Infos clés (date, heure, prix, réouverture…) toujours à 4,5:1, y compris sur dégradé (`teintesSous`) ; mention 0,026 (écran ; A4 inchangé) ; nom ≥ 0,028 même quand la composition se réduit. Mesuré sur 258 infos clés et tous les modèles : 0 sous 4,5:1 ; nom ≥ 10,1 px, mention ≥ 9,4 px affichés. |

## Essais exécutés

- tsc 0 erreur ; vitest complet (gardes de classe comprises) ; e2e Studio (mobile + bureau) ; build + budget page publique.
- Tests ajoutés : `retourAuSupport.test.tsx` (jsdom), `parcours.test.ts` (blocage, comptes), `lisibiliteDesInfosCles.test.ts`, e2e §4 (saisie gardée) et §5 (filtre par page, chevron). Mutants : 3/3, 1/1, 5/5 détectés.
- Rendus PNG réels par le moteur d'export (satori), avant/après, Story/Post/Rappel, titres court/long, description absente, programme.
- Captures avant/après 320/360/390/768/1440 : 85 + 85, aucun défilement horizontal.
- « Rapprocher les blocs » (v497) : aussi sur les modèles classiques à positions fixes (soirée affiche/message, fermeture affiche/message). Les blocs `serre` d'un groupe remontent du vide d'un champ masqué ou d'un texte plus court que sa boîte, avec 0,4 corps d'air de chaque côté ; le pied (nom, mention) ne bouge pas. `resserrement.test.ts` : 5 tests, 4/4 mutants détectés ; rendus PNG avant/après vérifiés.

## Restent à faire sur appareil réel

- Clavier iOS/Android : masquage de la barre fixe (`visualViewport`) et champ visible.
- Partage Instagram, presse-papiers, tirage A4 imprimé (mention et QR).
- Contraste perçu sur un écran réel en plein soleil ; texte agrandi du système.
