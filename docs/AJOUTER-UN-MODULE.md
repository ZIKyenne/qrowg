# Ajouter un module (un nouvel onglet) au tableau de bord

Écrit pour : la personne, ou la session, qui ajoute un écran à l'espace connecté
(planning, pointeuse, messagerie complète, écran TV, IA…). Version du 30 déc. 2026 (v1375).

Chaque règle ci-dessous est tenue par un test : si vous l'oubliez, `pnpm test`
vous le dira. La colonne « Garde » donne le fichier à lire en cas d'échec.

## 1. Où il se range

| Règle | Garde |
|---|---|
| Une ligne dans `lib/sectionsDuProduit.ts`, dans la section de son **métier** (Pages, QR codes, Visuels, Statistiques, Messages, Équipe, Paramètres). Le menu de l'ordinateur et la feuille « Plus » du téléphone lisent cette liste. | `lib/chaqueEcranASaPlace.test.ts` |
| Un écran sans entrée de menu (ouvert depuis un autre) va dans `HORS_MENU`, avec la raison, et il garde un lien qui y mène. | idem |
| Au plus 6 entrées par section ; une nouvelle section seulement si aucun métier existant ne convient. | idem |
| Dans une section de plusieurs écrans, aucun écran ne porte le nom de la section. Exemple : Équipe accueille le planning, alors « Équipe » devient « Membres ». | idem |
| Le fil d'Ariane se déduit tout seul (`racineDuFil`) : « Équipe › Planning ». Rien à écrire. | idem |
| Le titre de l'écran (`PageHeader title`) est **exactement** son nom dans le menu : un seul nom pour un lieu (menu, fil d'Ariane, titre). Une question ou une explication va dans le sous-titre. | `app/dashboard/titreEgalMenu.test.ts` |
| Un module **pas encore construit** n'apparaît pas : aucune porte vers un écran vide. | règle de conduite |

## 2. La forme de l'écran

| Règle | Garde |
|---|---|
| Le titre passe par `PageHeader` (`components/ui/PageHeader`) : une seule forme, 24 px, calée en haut (le titre est au même endroit avec ou sans sous-titre). Il n'y a pas de variante. | `app/dashboard/colonneDesEcrans.test.ts` |
| La colonne s'ancre à gauche : `maxWidth: …, marginRight: "auto"`, **jamais** `margin: "0 auto"`. Le titre tombe alors sous le fil d'Ariane (240 × 100 px au bureau, 16 × 80 px au téléphone). | idem |
| La largeur se choisit par **genre**, jamais en chiffres (`lib/largeurDesEcrans.ts`) : `formulaire` (680 : on remplit des champs — Compte, Équipe), `liste` (880 : on lit des lignes — Messages, Redirections, Domaines), `grille` (1120 : on parcourt des cartes ou des graphiques — Pages, Médias, Statistiques, Studio, accueil), `atelier` (1320 : plan de travail plein écran). `largeurAvecGouttiere(genre)` si la colonne porte elle-même la gouttière, `largeurDuContenu(genre)` si un parent la porte : deux écrans du même genre ont alors le même bord droit. | `colonneDesEcrans.test.ts` (v1384) |
| Le bouton d’action de l’en-tête mesure 44 px (le plancher du pouce), quelle que soit sa famille (règle CSS `.ui-page-header__actions`). Ne pas lui donner de hauteur en ligne. | mesure |
| Marges : `var(--qd-gouttiere)` en haut et sur les côtés. Jamais de valeur en pixels. | idem (mesure) |
| La police est héritée (Inter). Pas de `fontFamily: "DM Sans"`. | idem |
| Un écran du menu n'a pas de lien retour en accès direct. Le retour n'existe que si l'on vient d'un autre écran (voir `lib/retourDeQrLien.ts`). | revue |
| Des sections dans un écran = la barre commune `Tabs` (`components/ui/Tabs`) : souligné doré, flèches du clavier, rôle `tablist`, nombre facultatif (`compte`). Pas de segmenté maison (Médias en avait un jusqu’à v1385). | `app/dashboard/modelesEtMedias.test.ts` |
| Des filtres de liste = la classe `.qd-filtre` (+ `aria-pressed`, nombre dans `.qd-filtre__compte`) : choisi sur surface, les autres à plat. Pas de pilule maison. | `app/lisibiliteEtCibles.test.ts` |
| Les boutons passent par `Button` ou `ButtonLink` (primary, secondary, ghost, danger). Un seul bouton doré par zone. | `components/ui/unSeulBouton.test.ts` |
| Les champs passent par `.ui-input` / `.ui-textarea` / `.ui-select`. Un menu dans l'en-tête d'un panneau prend `.ui-select--compact` ; un menu court dans une ligne, `.ui-select--ajuste`. Jamais de `background:` en ligne sur un menu (le raccourci efface le chevron) : `backgroundColor`. | `components/ui/menuQuiSeReconnait.test.ts`, `champQuiNeZoomePas.test.ts` |
| Une liste dans une carte : un trait entre deux lignes, pas sous la dernière. | revue |

## 3. Le ton et la couleur

| Règle | Garde |
|---|---|
| L'or reste au bouton principal, aux cases cochées, aux interrupteurs, aux pastilles de couleur, au souligné d'un onglet plat et aux données d'un graphique. Une sélection est grise : `var(--surface-2)` et un bord encre à 45 %. | `app/orDecoratif.test.ts` |
| Les couleurs d'état passent par leurs jetons : `var(--success)`, `var(--warning)`, `var(--danger)`. Une teinte transparente s'écrit `color-mix(in srgb, var(--success) 12%, transparent)` — **jamais** `${couleur}15` (collé derrière un jeton, ça ne marche pas et le fond disparaît). Exception : une couleur **enregistrée dans une page** (thème, palette proposée, nuancier) reste en hexadécimal, la page publique ne connaît pas les jetons. | `app/couleursDEtatParJeton.test.ts` |
| Pas d'émoji, de « ⚠ » ni de « ... » dans le texte : des icônes au trait (lucide) et « … ». Une flèche, un chevron, une croix de fermeture ou une coche d'interface est une icône (`ArrowRight`, `ChevronLeft`, `X`, `Check`), jamais un caractère tapé (← › ✕ ✓). | `lib/messagesSansPictogramme.test.ts`, `lib/pointsDeSuspension.test.ts`, `app/glyphesEnIcones.test.ts` |
| Pas de petit sur-titre au-dessus d'un titre, pas de majuscules décoratives, pas de lueur. | `orDecoratif`, revue |
| Le vocabulaire : on dit « formule », jamais « plan ». L'écran du compte s'appelle « Compte ». Au téléphone, on ne dit pas « cliquez ». | revue |
| Un état vide propose **un seul** geste ; le bouton d'en-tête reste masqué tant que la liste est vide. | revue |
| Une erreur serveur passe par `messageDeRoute` : jamais de détail technique à l'écran. | `lib/erreurQuiNeTrahitPas.test.ts` |

## 4. Avant d'enregistrer

1. `npx tsc --noEmit -p apps/web`
2. La suite complète :

   ```
   npx vitest run apps/web/src/app apps/web/src/lib apps/web/src/components --exclude "**/lib/studio/**" --exclude "**/dashboard/studio/**"
   ```

3. Le test de navigateur `e2e/libellesQuiTiennent.spec.ts` vérifie qu'aucun libellé du menu n'est coupé à 621, 768, 860 et 1280 px.
4. Après un **renommage**, cherchez l'ancien texte dans `e2e/`. Vitest ne voit pas les tests de navigateur, et plusieurs sont tombés ainsi (« plan gratuit », « Coller ma carte », « Corriger »).
5. Si l'écran touche la page publique (`[slug]`), lancez `npm run build` : le budget est de 197 Ko compressés.

## Dette connue (30 déc.)

Les tests de navigateur de l'atelier d'impression sont périmés. Il s'agit de
`atelierChoixDuModele`, `atelierDisposition`, `atelierQrQuiAboutit`,
`editeurAPlat`, `modeleQuiRemplace` et `print-handoff`. Ils cherchent encore un
bouton « Styles » et des supports « Sticker de table » ou « Sticker vitrine »,
qui ont disparu avec la refonte de l'atelier. Ils sont à réécrire.
