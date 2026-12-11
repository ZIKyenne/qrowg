# Studio QRowg — compte rendu de livraison P0 → P2, mesures, revue UX/UI, cadrage P3

Livré du 9 au 11 décembre 2026, commits v473 → v481 sur `main`. **État au 11/12 :** poussé par le propriétaire, v480 en production (Vercel READY, aucune erreur d'exécution sur 6 h), migration appliquée (contrainte et index vérifiés en lecture seule), premier événement `date_confirmee` enregistré en production.

---

## 1. Changements livrés par lot

### P0 — Intégrité des données, garde-fous (v473, v474, v478)

| Point | Ce qui est livré | Fichiers principaux |
|---|---|---|
| P0.1 Alcool | La mention sanitaire ne peut plus être vidée sur une annonce qui parle d'alcool (`alcoolApresCorrection`). Une correction qui fait apparaître de l'alcool est repérée et impose une relecture. Le gérant peut aussi déclarer l'alcool lui-même (`declarerAlcool`). | `lib/studio/projets.ts`, `app/dashboard/studio/actions.ts` |
| P0.1 Photos | Une photo exige une attestation : « J'ai les droits » ou « sans photo » (`attesterPhoto`, champ `faits.photo_droits`). Sans elle, le téléchargement est refusé par le serveur (409), y compris en accès direct à la route. | `actions.ts`, `api/studio/fichier`, `api/studio/pack`, `DecisionsDuProjet` |
| P0.2 Versions | `diffusionPossible` contrôle chaque fichier et chaque pack sur une version précise. « C'est publié » porte la version que le gérant a vue, et une version dépassée est refusée avec « La date a changé… » ou « Le visuel a changé… ». La même déclaration répétée ne fait rien. | `projets.ts`, `parcours.ts`, `actions.ts` |
| P0.2 Concurrence (v478) | L'écriture de `marquerSupport` est conditionnelle à la ligne lue. Après l'écriture, la version est relue : si elle a bougé entre-temps, le support repasse « à relire ». Deux déclarations simultanées ne s'écrasent plus. Aucune migration. | `actions.ts`, banc `banc.avantMaj` |
| v474 | Correctif d'un bug antérieur : enregistrer une soirée était refusé parce que des champs posés par le serveur étaient renvoyés inchangés. | `actions.ts` |

### P1 — Parcours du gérant (v475, v477)

- **Ouvrir sur la cible :** chaque étape mène directement à ce qui bloque (`Etape.cible`, `lienDEtape` avec `?ouvrir=`).
- **Confirmation des dates :** le bouton dit ce qu'il confirme (« Confirmer le 11 décembre à 21 h », `libelleDeConfirmation`). L'origine de la date est conservée dans `faits.date_source`.
- **Écarts avec la version publiée :** `resumeDesEcarts` et `ouvrirLaMiseAJour`, alimentés par `studio_versions`.
- **Partage et impression :** un secours si le partage n'est pas disponible ; une ligne « Fond blanc » pour l'A4.
- **Soirée précise (P1.5) :** `soireesDeMaPage` liste les soirées de la page ; `preparerDepuisLaPage(page, "soirees", cle)` prépare celle choisie. Une soirée qui a déjà sa création propose de l'ouvrir au lieu d'en refaire une.
- **Libellés P1.7 :** textes réalignés sur le cahier. Le récapitulatif par e-mail est masqué tant que `STUDIO_ENVOI` n'est pas actif.

### P2 — Réutilisation et retour hebdomadaire (v476, v477, v479)

- **Vue de la semaine :** `resumeDeLaSemaine` et le bouton « Ouvrir la prochaine action ».
- **Annonce J-3 :** `echeanceDeLAnnonce`. Avec « Prévoir pour… » (v479), le gérant choisit lui-même le jour de la story, entre aujourd'hui et la soirée. Ce jour est enregistré dans `studio_supports.echeance` et peut aller dans son agenda (.ics fabriqué par le navigateur).
- **Reprendre :** `dernierBrouillon`, avec « Vérifiez le titre, le prix et la date. ».
- **Appliquer au post :** `appliquerAussiA` reporte l'échelle et l'alignement d'un format à l'autre.
- **Copier la légende.**

### Mesures (v480)

Six événements s'ajoutent dans `studio_evenements`. Ils ne portent aucun contenu, seulement des identifiants, une catégorie et une durée :

| Événement | Origine possible | Rôle |
|---|---|---|
| `fichier_recupere` | téléchargement / partage | point de départ des mesures de récupération |
| `publication_declaree` | première / redéclaration | ce que le gérant déclare, pas une preuve |
| `support_a_relire` | — | départ du délai « page modifiée → redéclaration » |
| `date_confirmee` | bouton / saisie | délai de confirmation |
| `date_corrigee` | — | corrections après confirmation |
| `soiree_choisie` | nouvelle / existante | temps de choix et doublons évités |

Depuis v482, l'origine d'un fichier dit aussi si le gérant est arrivé par le raccourci « À faire » (suffixe `_afaire`, sans migration), et le .zip compte un fichier par support (voie `pack`). Le pilotage compare ainsi « À faire » aux autres entrées à tâche semblable (même usage, même support), comme le demande la première ligne du tableau de mesures.

`mesuresDuParcours` est une fonction pure et testée. Elle est affichée dans `/dashboard/pilotage`, et chaque chiffre est donné avec son échantillon ou son dénominateur.

### Recette automatisée complémentaire (v481)

- Une soirée parmi trois, choisie deux fois en même temps : un seul projet est créé.
- Une heure seule à confirmer : un seul geste la confirme.

### Revue UX/UI (v483 → v489)

Spécification : `docs/STUDIO-UX-UI-SPEC.md`. Captures avant/après à 320, 360, 390, 768 et 1440 px sur 14 écrans du banc : `node scripts/captures-studio.mjs <dossier>`. Le script signale aussi tout défilement horizontal ; il n'en reste aucun.

- **Accueil (v483).** Chaque ligne d'« À faire » porte une raison et un seul bouton, par exemple « Vérifier la date » ou « Relire l'annonce ». Un ancien visuel montre d'abord le changement : « Date changée : … → … ». « Page : … » est affiché en tête. Le suivi après publication est placé sous « À faire ». L'onglet et la page choisis sont retrouvés au retour.
- **Éditeur (v484).**
  - Une seule action dorée, sur le support actif.
  - « Préparer », « Réessayer », le .zip et les autres gestes groupés sont réunis dans « Tous les fichiers ».
  - L'aperçu est compact, avec un bouton « Agrandir l'aperçu » qui rend le focus à la fermeture.
  - Sur téléphone, le premier geste de publication est dans le premier écran.
- **Créer et Modèles (v485).**
  - Créer : les types sont rangés en « Depuis votre page » et « À saisir ». Sur téléphone, le formulaire vient avant l'aperçu.
  - Modèles : une vignette par carte. Le filtre est retenu. Sur téléphone, le détail montre un format à la fois.
- **Réglages (v486).** Sur téléphone, un résumé repliable par annonce. Sur bureau, un tableau.
- **Largeur 320 px (v487).** La primitive d'onglets resserre ses marges au lieu de rogner le dernier onglet. Le libellé du .zip est raccourci.
- **Contraste des visuels (v488).**
  - Constat : l'audit de tous les modèles, formats et écrans a trouvé des jours d'horaires, des dates, des signatures et la mention sanitaire entre 2,75 et 4,4 de contraste. Exemples : rouge sur noir, jaune sur rouge. Il a aussi trouvé une heure de programme « Affiche » en rouge sur le disque rouge du décor (1,0).
  - Correction : la scène partagée (`lisibles`) mesure chaque texte là où il s'écrit et rapproche sa couleur du noir ou du blanc jusqu'à 4,5, ou 3 pour un grand texte, en gardant la teinte.
  - Test : un test exige que plus rien ne reste à corriger dans aucun modèle.
- **États de l'éditeur (v489).**
  - Le banc couvre désormais la relecture alcool, la version ancienne, le conflit et l'annonce retirée, chacun joué en e2e avec le focus attendu.
  - Correction : un fichier se préparait encore un à un pour une annonce retirée. `genererExport` refuse désormais ce cas, et l'éditeur n'offre plus ce geste.

### Cadrage P3 (75cf688a)

Voir `docs/STUDIO-P3-CADRAGE.md`.

---

## 2. Points du dossier déjà présents ou différents dans le dépôt

- **Déjà en place avant P0 :**
  - bucket privé `studio-exports` ;
  - contrôle session + RLS + rôle d'équipe sur chaque mutation (`ouvrir()` → `projetAccessible` + `peutEcrire`) ;
  - idempotence par clé des tâches, exports et événements ;
  - reprise par le cron (`reprendre`, `reprendreExports`) ;
  - scène partagée entre l'aperçu et l'export.
- **Différent du dossier :**
  - L'attestation photo est rangée dans `faits` (`photo_droits`), pas dans une colonne : pas de migration nécessaire.
  - La concurrence est réglée par une mise à jour conditionnelle plutôt qu'une transaction SQL, comme ailleurs dans le dépôt.
  - Le jour prévu de la story est un **jour**, pas une heure : l'agenda le place à 11 h. Stocker une heure demanderait une migration.
- **Doublons de soirée :** déjà impossibles en base grâce à la contrainte unique `(user_id, source_cle, usage)` sur `studio_projets`. Le test de concurrence le confirme.
- **Production au 11/12 (lecture agrégée) :** 5 créations Studio, aucune avec un QR, aucune affiche déclarée. Les mesures resteront maigres tant que le pilote n'a pas tourné.

---

## 3. Commandes exécutées et résultats

| Commande | Résultat |
|---|---|
| `npx vitest run apps/web/src/app/dashboard/studio apps/web/src/lib/studio --exclude "**/studio/rendreFichier*"` | 560 tests passent (v489) |
| `rendreFichier` (rendu réel PNG/PDF) | 76/76, relancé en v488 (les couleurs du rendu ont changé) |
| `npx tsc --noEmit -p .` | 0 erreur |
| `E2E_PORT=3123 npx playwright test e2e/studio.spec.ts` | 57 passent, 1 ignoré volontairement (bureau + mobile émulé, v489) |
| `next build` + `check-jsx-imports` + `budget-page-publique` | OK en v488 ; page publique à 180 Ko gzip pour un plafond de 197 Ko |

**Échecs initiaux, puis corrigés :**

- **Banc v478 :**
  - Problème : les lignes de test n'avaient pas `a_relire`, ce qui faisait échouer 4 tests.
  - Correction : le filtre ne s'applique que si la valeur est un booléen.
- **v479 :**
  - Problème : `Date.parse("2026-02-30")` est accepté par JavaScript, et le mois 13 faisait lever une exception.
  - Correction : validation par aller-retour ISO.
- **v480 :**
  - Problème : un test passait tous les faits à l'enregistrement, ce qui déclenchait la protection de la mention sanitaire.
  - Correction : le test ne passe que le champ modifié. Le comportement du serveur était correct.

---

## 4. Recette physique et déployée

| Vérification | Statut | Raison factuelle |
|---|---|---|
| Matrice d'accès propriétaire / admin / éditeur / lecteur / autre équipe / déconnecté / formule insuffisante | **Réalisé (banc)** | `bancAccesStudio.test.ts` : chaque mutation et chaque route de fichier. Pas encore rejoué avec de vrais comptes sur un environnement déployé. |
| Protection des voies directes (fichier, pack) | **Réalisé (banc)** | 409 si un blocage reste ouvert, 404 pour un autre espace, 401 sans session. |
| Aucun envoi réel | **Réalisé** | `STUDIO_ENVOI` absent ; récapitulatif masqué ; aucun e-mail envoyé pendant la recette. |
| Mention présente sur tous les rendus concernés, relecture invalidée si la version change | **Réalisé (banc + rendu)** | Tests P0.1. Le rendu réel est couvert par `rendreFichier`. |
| Versions : V4 téléchargée avant V5, déclaration périmée rejetée | **Réalisé (banc)** | Tests « C'est publié sur une version dépassée » et les deux tests de course. |
| Traitements dans le désordre, retry, reprise cron | **Réalisé (banc moteur)** | `bancMoteur.test.ts`. |
| Soirée parmi trois, sans doublon en concurrence ; deux pages isolées | **Réalisé (banc)** | Tests v481 et « deux pages du même compte ». |
| Export PNG/PDF sur un environnement déployé isolé (MIME, dimensions, polices empaquetées) | **À effectuer** | Pas d'environnement de préproduction isolé accessible. Le risque historique sur les polices ne se voit que sur la version empaquetée. |
| Partage vers Instagram sur vrai téléphone (iOS et Android) | **À effectuer** | Testé seulement en mobile émulé : l'émulation ne prouve pas la feuille de partage. |
| Ajout à l'agenda (.ics) sur vrai téléphone | **À effectuer** | Même raison. |
| Impression A4 : lisibilité, scan du QR, destination | **À effectuer** | Demande une imprimante et une affiche avec QR. Aucune création avec QR en production à ce jour. |
| Écrans de la revue UX/UI sur vrai téléphone (clavier ouvert, paysage, zoom, luminosité basse) | **À effectuer** | Vérifié en émulation à 320–1440 px. Fiche de recette, section 8. |
| Contraste des visuels | **Réalisé (banc + rendu)**, papier **à effectuer** | Audit de tous les modèles et rendus PNG de Horaires sombre et Snack rouge. Le papier reste à juger : fiche, tests 7.7 et 7.8. |
| Chronométrage Red Fish (accueil → fichier → déclaration), comparé au parcours précédent | **À effectuer** | Demande le gérant et un vrai téléphone. Fiche, test 8.11. Les mesures de parcours (v480, v482) donneront les chiffres en production. |
| Attestation photo, rendu visuel sur téléphone | **À effectuer** | Logique testée ; affichage non vérifié sur un vrai appareil. |
| Texte de la mention sanitaire et formulation du droit à l'image | **À effectuer (juridique)** | Validation produit et juridique au regard des articles L3323-2 et L3323-4 du Code de la santé publique et de la fiche Service Public sur le droit à l'image. |

---

## 5. Migrations, compatibilité, flags, mise en production

- **Migration unique :** `supabase/migrations/20261211090000_studio_evenements_parcours.sql`.
  - Elle est additive : elle élargit la contrainte `nom` de `studio_evenements` et ajoute un index partiel `(projet_id, nom)`.
  - Les lignes existantes restent valides.
  - **Appliquée le 11/12** par le propriétaire : `studio_evenements_nom_check` contient les 11 noms, l'index `studio_evenements_projet` existe (vérifié en lecture seule).
- **Créations existantes :** compatibles. Les champs nouveaux (`date_source`, `photo_droits`, `echeance` de la story) sont facultatifs.
  - **Effet visible :** une création existante qui contient une photo sans attestation n'est plus téléchargeable tant que le gérant n'a pas répondu dans « Avant de publier ». C'est voulu. **Prévenir le pilote.**
- **Flags :**
  - `STUDIO_ENVOI` reste absent exprès : pas de récapitulatif par e-mail.
  - Aucun autre flag n'a été introduit.
- **Conditions de mise en production :**
  1. ~~Pousser `main` (v473 → v481).~~ Fait.
  2. ~~Appliquer la migration dans l'éditeur SQL.~~ Fait.
  3. Faire les recettes physiques ci-dessus.
  4. Valider la mention avec le juriste.
  5. Prévenir le pilote du blocage photo.

---

## 6. Cadrage P3

Le détail est dans `docs/STUDIO-P3-CADRAGE.md`. En résumé :

- **Composants réutilisables :**
  - l'attribution par support existante (`lib/supportProuve`, `?s=`) ;
  - le juge du scan (`lib/ouMeneLeScan`) ;
  - le funnel par support.
- **Modèle envisagé :** une table `studio_tirages` (une affiche imprimée = un QR suivi), proposée mais non créée. Les anciens QR ne sont pas modifiés.
- **Coûts et risques :**
  - plus de QR par compte (sans effet sur le quota : les QR de lien sont illimités) ;
  - une confusion possible entre l'affiche et la page.
- **Incréments :** d'abord le QR par affiche, ensuite les trois extensions chiffrées dans le cadrage.
- **Décision avec le pilote :**
  - le pilote imprime réellement des affiches ;
  - au moins une affiche est scannée ;
  - le gérant consulte les scans par affiche.

  Aujourd'hui : 0 création avec QR, 12 scans sur 30 jours au total. **Pas assez de signal pour décider sans le pilote.**
