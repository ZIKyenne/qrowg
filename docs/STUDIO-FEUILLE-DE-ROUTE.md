# Studio QRowg — revue complète et feuille de route

*15 décembre 2026, après v512. Rien n'est codé ici : c'est un état des lieux et un plan.*

## 1. Le verdict

Le Studio est **solide dessous et pauvre dessus**. La plomberie (détecter ce qui change sur la page, préparer les fichiers, garder les règles sur l'alcool et les photos, tenir les droits d'équipe) est faite et testée. Ce que le commerçant voit, lui, a l'air d'une maquette : des visuels timides, tous bâtis sur la même grille, et un éditeur où tout passe par des boutons.

L'impression de « croquis » a trois causes, dans cet ordre :

1. **Les visuels.** Une seule mise en page pour 18 styles, aucun élément graphique, des titres petits, des stories à moitié vides.
2. **L'éditeur.** On ne touche pas à l'image : on règle des curseurs à côté.
3. **Le périmètre.** Sept annonces, quatre formats, rien sur la carte, aucune publication.

La feuille de route suit cet ordre. Tant que le visuel n'est pas beau, le reste ne compte pas.

## 2. Comment la revue a été faite

- **Les visuels ont été regardés**, pas déduits : 12 des 18 styles rendus avec leurs 7 annonces et tous leurs formats, plus les écrans du Studio en 390 px et 1440 px. Quelques captures sont dans `docs/captures-studio-revue-15-dec/`.
- **Tout le code a été relu** en trois passes : moteur de rendu et banque de styles, interface et actions, détection et serveur.
- **La production a été lue en chiffres seulement** (requête agrégée, aucune donnée personnelle).
- Les constats repris plus bas ont été revérifiés dans le code. Ceux qui ne l'ont pas été sont marqués « à confirmer ».

### L'usage réel aujourd'hui

| Mesure (production, 15 déc.) | Valeur |
|---|---|
| Comptes en formule Multi-sites | 1 |
| Comptes ayant une création | 1 |
| Créations | 6 (4 soirées, 1 horaires, 1 programme) |
| Fichiers rendus | 29, tous prêts |
| Fichiers téléchargés | 13, plus 8 packs |
| Publications déclarées | 1 |

Le Studio n'a qu'un utilisateur : le bar pilote. Toute décision de priorité doit se lire avec ce chiffre.

## 3. Ce qui tient, et qu'on garde

- **Le déclenchement** : seules une publication ou une fermeture annoncée dans Ma carte lancent le Studio, jamais la sauvegarde automatique.
- **Une seule scène** pour l'aperçu et le fichier : ce qu'on voit est ce qu'on télécharge.
- **Les règles** : mention alcool impossible à retirer, attestation des droits par photo, fichier refusé tant qu'une date n'est pas confirmée.
- **La sécurité** : seul le serveur écrit, rôles d'équipe contrôlés, QR de confiance, stockage privé.
- **Le contraste** : les informations clés restent lisibles dans tous les styles, et un test le garde.
- **Le parcours « À faire »** : il dit quoi faire ensuite, dans le bon ordre.
- **Les états vides et la démonstration** pour un compte sans accès.

## 4. Pourquoi ça ressemble à un croquis

### 4.1 Les visuels

| Constat | Preuve |
|---|---|
| **Une seule structure pour 18 styles** : étiquette, titre, filet, date, texte, pied, empilés et le plus souvent centrés. 13 styles sur 18 sont centrés, 16 mettent la photo en bandeau haut. Néon, Palace, Ardoise, Terroir et Grand cru sont la même affiche avec d'autres couleurs. | `banque/composition.ts:90-98`, planches |
| **Les stories sont à moitié vides.** Le contenu et son cadre tiennent dans une boîte au milieu ; un tiers de l'écran reste un fond nu. La zone réservée à Instagram (31 % de la hauteur) est retirée au décor aussi, alors qu'elle ne devrait l'être qu'au texte. | `scene.ts:39`, `composition.ts:157`, planche Palace |
| **Les titres sont timides.** La largeur d'un texte est estimée, pas mesurée, et l'estimation est prudente : les titres sortent plus petits qu'ils ne pourraient. Lignes non équilibrées, pas de césure, pas d'espaces insécables. | `scene.ts:170-190` |
| **Aucun élément graphique.** Le moteur ne connaît que le texte, le rectangle, la photo et le QR. Pas d'illustration, de pictogramme, de motif, de texture ni de grain. Les emojis sont retirés. | `scene.ts:52` |
| **Le logo du commerce n'est jamais posé.** Le champ existe dans l'identité, aucun modèle ne s'en sert. | `identite.ts:27`, aucun usage dans `lib/studio` |
| **La photo est sous-employée** : une seule par création, deux cadrages, aucun traitement, jamais sur le rappel, et seulement une image déjà publiée sur la page. Pas d'import depuis le téléphone. | `photo.ts:24-50`, `composition.ts:160-173` |
| **Le prix et la date sont du texte comme un autre.** Pas de macaron de prix, pas de bloc « calendrier », pas de bandeau. | planches |
| **Peu de polices** : 9 familles, une seule graisse chacune (sauf une). | `typo.ts:28-41` |
| **Deux générations de modèles.** Les 14 « classiques » sont codés à la main en coordonnées et tirent le niveau vers le bas ; « Encadrée » est encore le style par défaut. | `modeles.ts:177-375` |
| **L'affiche A4 est une image à 200 points par pouce** dans un PDF, sans fonds perdus ni traits de coupe. Le QR, vectoriel dans la scène, sort en pixels. | `rendreFichier.tsx:78-84` |

### 4.2 L'éditeur

| Constat | Preuve |
|---|---|
| **On ne manipule pas l'image.** Déplacer un élément de 10 % demande dix touchers sur un bouton. Pas de glisser, pas de pincement, pas de zoom de la photo. | `RetouchesFines.tsx:52-84` |
| **« Enregistrez d'abord » partout** : changer de style, de photo ou de couleurs exige un enregistrement préalable, et ces choix échappent à l'annulation. | `PanneauStyle.tsx:39, 59, 105` |
| **Aucune liberté** : pas de texte libre, de choix de police, de couleur précise, de logo. *(Corrigé : logo v514, le reste v526.)* | `EditeurStudio.tsx:318-343` |
| **La légende Instagram est figée** : en lecture seule, sans mot-dièse ni appel à l'action. *(Corrigé en v525.)* | `EditeurStudio.tsx:624`, `modeles.ts:122-162` |
| **Les fichiers se « préparent » un par un**, sans progression ; l'écran se rafraîchit toutes les 5 secondes. | `EditeurStudio.tsx:383-388` |
| **Pas de suppression, de renommage ni d'historique** ; la duplication est cachée en bas de l'onglet Style. | `actions.ts`, `PanneauStyle.tsx:110` |
| **Finition** : cibles tactiles de 28 à 32 px, boutons radio et cases faits main sans navigation au clavier, 315 styles écrits en ligne, trois fichiers de plus de 700 lignes. | `EditeurStudio.tsx`, `StudioAccueil.tsx` |

### 4.3 Le périmètre

- **Annonces** : soirée, fermeture, programme, horaires, plat, cocktail, recrutement. Manquent la promotion et l'happy hour, le menu du jour à plusieurs lignes, le match retransmis, l'avis client, le jeu concours, la privatisation et l'annonce libre.
- **Formats** : story, story de rappel, post 4:5, affiche A4. Manquent le carré, le paysage 16:9 pour l'écran du bar, A5 et A3, le chevalet de table, les bannières.
- **Détection** : le Studio lit les horaires et les soirées. Il ne voit **rien de la carte** : ni nouveau plat, ni prix changé, ni ardoise du jour, alors que l'ardoise existe déjà dans Ma carte.
- **Publication** : tout est déclaratif. Le commerçant télécharge, poste lui-même, puis dit « c'est publié ».
- **Calendrier** : une frise de huit dates, pas de vue du mois.
- **Accès** : réservé à la formule à 29,90 €. Un compte sans accès voit une démonstration sur un commerce fictif, jamais sur sa propre page.

### 4.4 Ce qui est fragile dessous

| Défaut | Gravité | Preuve |
|---|---|---|
| **Le filet peut se bloquer pour toujours.** Il prend les tâches les plus anciennes, puis ignore celles qui ont épuisé leurs essais : quinze tâches mortes suffisent à masquer toutes les suivantes. Même défaut pour les fichiers. | Haute | `moteur.ts:600-605, 625-633` |
| **Le rappel du jour J n'est lu par aucune tâche planifiée** : il n'existe qu'à l'écran et dans le fichier d'agenda. | Moyenne | aucune lecture de `echeance` hors écran |
| **Une tâche interrompue attend jusqu'à 24 h** si personne n'ouvre le Studio (une seule reprise par jour). | Moyenne | `api/cron/studio-reprise` |
| **Les pannes du moteur sont muettes** : elles n'arrivent pas dans le suivi des erreurs. | Moyenne | `moteur.ts` |
| **Dates lues de travers** (à confirmer par des tests) : une vieille soirée sans année peut revenir comme une soirée de l'an prochain ; « pas annulé » se lit « annulé » ; « tous les jeudis » et « du 12 au 14 » ne sont pas compris. | Moyenne | `soirees.ts:47-110` |
| **Rien n'est purgé** : fichiers, versions et tâches s'accumulent. | Basse | migrations |

## 5. La cible

Un commerçant publie sa page, ouvre le Studio et trouve **une annonce qu'il aurait payé un graphiste pour avoir** : à son nom, avec son logo et sa photo, un titre qui a du poids, une mise en page qui change selon le style. Il la retouche du doigt, et elle part où il veut, sur Instagram, sur l'écran du bar ou chez l'imprimeur.

Trois critères disent si on y est :

1. **Montrée à côté d'une affiche faite par un professionnel, l'annonce ne fait pas « modèle gratuit ».**
2. **De la publication de la page au fichier posté : moins de deux minutes, sans aide.**
3. **Le commerçant revient chaque semaine sans qu'on le relance.**

## 6. La feuille de route

Six étapes. Chacune se termine par une recette visible, pas par du code livré. Les tailles sont relatives : **petit** = un lot, **moyen** = deux à quatre lots, **gros** = cinq lots ou plus.

### Étape 0 — Réparer ce qui peut casser (petit)

À faire d'abord, parce que tout le reste s'appuie dessus.

- Débloquer le filet : filtrer les tâches épuisées dans la requête, leur donner un statut « abandonnée ».
- Passer la reprise d'une fois par jour à une fois par heure, et borner le rendu par temps.
- Envoyer les pannes du moteur au suivi des erreurs.
- Corriger les dates piégées et les couvrir par des tests : vieille entrée re-datée, « pas annulé », jours de la semaine.
- Purger les fichiers des anciennes versions.

**Fini quand** : une tâche morte ne masque plus les suivantes (test), et une panne de rendu arrive dans le suivi.

**Fait en v513** : filet débloqué (les tâches épuisées sont écartées par la requête ; un rendu raté d'une ancienne version quitte la file), pannes envoyées au suivi des erreurs, fichiers des anciennes versions purgés après 30 jours, dates corrigées (entrée sans année trop lointaine, « pas annulé », « samedi 12 »). **Reste** : la reprise horaire (dépend de la formule Vercel, à décider) et le rendu borné par temps.

### Étape 1 — Des visuels qui ont de l'allure (gros)

Le cœur du chantier. C'est ici que le « croquis » disparaît.

1. **La story pleine hauteur.** Le fond, le décor et la photo occupent tout l'écran ; seul le texte évite les zones d'Instagram. *Petit, effet immédiat.* **Fait en v513** pour le fond, les cadres et les décors des 18 styles et des modèles classiques (`bornesDuCadre`, `cadreClassique`). Reste : la photo en bandeau, les bandes de Snack, et le contenu, toujours de la même taille au milieu — c'est le point 2.
2. **Le texte mesuré pour de vrai.** Largeurs tirées des polices, lignes équilibrées, espaces insécables : les titres peuvent enfin être gros. *Moyen. Débloque tout le reste.* **Fait en v514** : chasses lues dans les fichiers de police (`metriques.ts`, généré), coupe à la largeur, lignes équilibrées, espaces insécables (`chasse.ts`) ; en story le contenu remplit la zone sûre et le titre prend la hauteur libre. Vérifié dans un navigateur : 4 002 lignes, aucune ne dépasse sa boîte. Reste : le crénage n'est pas lu (marge de 1,5 %), les modèles classiques gardent leurs boîtes fixes.
3. **Le logo du commerce**, posé dans le pied ou en tête. *Petit.* **Fait en v514** : l'image de profil de la page (JPEG ou PNG hébergé chez QRowg), dans le pied des 18 styles, en tête des modèles classiques, à côté du nom sur l'affiche avec QR ; interrupteur « Afficher mon logo » dans l'éditeur. Les créations existantes ne changent pas. Reste : choisir une autre image que celle du profil, WebP.
4. **Six à huit mises en page au lieu d'une** : titre géant calé à gauche, photo plein fond avec voile, bloc date en vedette, diagonale, deux colonnes, bandeau latéral. Chaque style choisit la sienne. *Gros.* **Commencé en v515** : le moteur sait écarter la composition (tête en haut, reste en bas), la mettre en deux colonnes sous le titre, poser la date ou le prix dans un bloc plein ou encadré, mettre le titre sur une bande de bord à bord, et passer la date au-dessus du titre d'une soirée. 13 styles sur 18 ont changé de structure ; on en compte 14 distinctes au lieu de 5. Reste : la diagonale, le bandeau latéral (le texte tourné n'est pas contrôlé par les bancs), et Néon, Palace, Salon, Coucher de soleil et Plein cadre, restés empilés. La répartition entre les styles est un premier jet, à valider sur planche.
5. **Des éléments graphiques** : formes libres, motifs, grain, une petite famille de pictogrammes par métier (verre, fourchette, note de musique). *Moyen.* **Fait en v516, sauf le grain** : la scène dessine des tracés vectoriels tirés d'une bibliothèque (`dessins.ts`) — 15 pictogrammes au trait, des formes (étincelle, éclat, rayons) et des motifs calculés (trame de points, vague). Neuf styles posent un pictogramme en tête de l'annonce, choisi d'après ses mots (« karaoké » donne un micro, « spritz » un verre) et, à défaut, d'après son genre ; il disparaît quand une photo est posée, et se masque ou se déplace dans l'éditeur. Néon reçoit des étincelles, Rétro des rayons, Suisse une trame. Le fichier téléchargé les peint comme l'aperçu (vérifié sur de vrais PNG). Reste : le grain et les textures (le moteur du fichier ne sait pas les produire), les pictogrammes dans les lignes d'un programme, et des formes pour les autres styles.
6. **Le prix et la date traités comme des vedettes** : macaron, bloc calendrier, bandeau. *Moyen.* **Fait en v517** : un prix ou une heure courts tiennent dans un macaron, dentelé ou lisse (Snack, Rétro 70, Fournil, Affiche brute, Pop) — un prix long retombe de lui-même sur un bloc ; la date d'une soirée ferme devient une tuile de calendrier, mois, jour et jour de la semaine, l'heure dessous (Affiche brute, Pop, Billet, Suisse) ; Riviera et Plein cadre posent la date ou le prix sur une bande de bord à bord. Une soirée annulée, reportée ou à confirmer garde sa phrase. Reste : la tuile dans les colonnes d'Éditorial et dans les lignes d'un programme, le macaron posé en biais dans un angle (le texte tourné n'est pas contrôlé), et les neuf styles qui n'ont encore ni bloc ni tuile.
7. **La photo mise en valeur** : plein fond, traitement (noir et blanc, teinte du style), plusieurs cadrages, et import depuis le téléphone avec recadrage. *Moyen.* **Fait en v518, sauf l'import** : quatre places pour la photo — en bandeau, en médaillon (permis dans tous les styles), de bord à bord en tête et en fond (dans les styles dont le décor ne la couvre pas) ; trois rendus — en couleurs, noir et blanc, teinte du style ; un zoom dans le cadre, en plus du recadrage. Le gérant choisit place et rendu dans l'onglet Style ; six styles changent de place par défaut (Éditorial et Affiche brute de bord à bord, Salon, Terroir, Fournil et Grand cru en médaillon), Suisse passe en noir et blanc, Néon en teinte. Le fichier téléchargé peint ces rendus comme l'aperçu (vérifié sur de vrais PNG). Corrigé au passage : dans « Coucher de soleil », le ciel opaque recouvrait entièrement la photo choisie. **Import fait en v521** : dans l'onglet Style, « Importer une photo » ouvre la galerie ou l'appareil photo du téléphone ; la photo est réduite à 2000 px et réencodée en JPEG dans le navigateur (une photo de 8 Mo part en 0,4 Mo), envoyée dans le dossier de stockage du compte, puis proposée avec la même attestation de droits qu'une photo de la page. Le serveur ne l'accepte que rangée dans le dossier du propriétaire ou du membre connecté — là où eux seuls peuvent écrire. Une création sans page peut maintenant porter une photo. Les photos déjà importées reviennent dans la liste. Aucune migration. Non couvert : supprimer une photo importée depuis le Studio, et l'essai sur un vrai téléphone (HEIC d'iPhone compris). Reste : la photo sur la story de rappel, plusieurs photos par création, et le recadrage au doigt (étape 2).
8. **Plus de caractère typographique** : graisses supplémentaires, mélange de deux tailles dans un titre. *Moyen.* **Fait en v519** : trois graisses de plus (DM Sans noir, Cormorant léger, Cormorant italique — mêmes source et licence que les autres) ; le titre **en bloc** — sur plusieurs lignes, les lignes courtes grossissent jusqu'à la largeur de la plus longue (Affiche brute, Billet, Snack) ; une **ligne dans une autre police** — la dernière en italique (Grand cru, Salon), la première en romain (Galerie) ; Suisse passe au noir, Salon au léger. Le fichier téléchargé dessine bien ces graisses (vérifié sur de vrais PNG : une police mal déclarée ne plante pas, le moteur en dessine une autre). Reste : un titre d'une seule ligne ne change pas, le gérant ne choisit pas encore sa police (étape 2), et onze styles gardent leur titre d'avant.
9. **Retirer les 14 modèles classiques** en les refaisant dans la banque. Le style par défaut devient un style de la banque. *Moyen.* **Fait en v520** : « Encadrée » et « Directe » sont deux styles de la banque, qui prennent les couleurs ET la police de la page (ni palette ni polices propres). Ils gagnent ce que les classiques n'avaient pas : composition mesurée, places et rendus de la photo, logo et QR posés par le style. « Encadrée » est le style par défaut. Les quatorze anciens identifiants sont LUS comme le style qui les remplace (une création en production en portait un, sans retouche) : aucune migration. Retirés : les quatorze mises en page, le pied QR et le logo communs, le resserrement des blocs. La galerie compte vingt styles. Reste : les retouches de disposition faites sur un ancien modèle ne sont pas reprises (les éléments n'ont plus les mêmes noms) ; ces deux styles n'ont ni bloc de date ni pictogramme.

**Fini quand** : la planche de recette des 18 styles est validée par toi, style par style, à côté de trois affiches de référence que tu auras choisies. Aucun style ne ressemble à un autre quand on enlève la couleur.

### Étape 2 — Un éditeur qu'on a plaisir à utiliser (gros)

1. **Toucher l'image** : glisser un élément, pincer pour agrandir, recadrer la photo du doigt, avec des repères d'alignement. **Fait en v522** : un élément choisi se glisse du doigt (à la souris, on l'attrape directement), des repères bleus l'aimantent au milieu de l'image et aux bords des autres éléments ; un point doré à son coin l'agrandit, deux doigts écartés aussi ; la photo se recadre en glissant et se zoome en pinçant. Un geste entier = un seul cran d'« Annuler ». Au doigt, seul l'élément déjà choisi capte le geste : ailleurs, l'aperçu laisse défiler la page. Corrigé au passage : dans l'aperçu, une photo zoomée restait à la largeur de son cadre (le fichier, lui, était juste). Reste : déplacer aux flèches du clavier (avec la finition, point 7), désélectionner d'un toucher à côté, et l'essai sur un vrai téléphone.
2. **Enregistrement automatique** : plus de « enregistrez d'abord », et une annulation qui couvre tout, style et photo compris. **Fait en v523** : l'éditeur enregistre seul, 2,5 s après la dernière modification et quand l'écran passe en arrière-plan ; un témoin dit « Modifié », « Enregistrement… », « Enregistré » ou « Non enregistré ». Ce qu'on modifie pendant l'envoi n'est plus écrasé par la réponse. Un refus (un champ obligatoire vidé) s'affiche et n'est pas retenté tant que rien ne change ; le bouton « Enregistrer » reste pour forcer. Les choix de style, de photo, de QR et de fond se débloquent d'eux-mêmes une fois l'enregistrement passé. « Annuler » et « Rétablir » couvrent maintenant le style, la photo, le QR, le logo, le fond et les couleurs : l'état visé est redemandé au serveur (`restaurerEtat`), qui revalide tout — photo autorisée et attestée, QR et logo recalculés depuis la page — en une seule version. À savoir : chaque enregistrement crée une version, donc un fichier prêt redevient à préparer et une annonce liée à l'alcool redemande sa relecture, comme après un enregistrement manuel. Non couvert : les décisions (alcool déclaré, conflit tranché, date confirmée) ne s'annulent pas.
3. **Fichiers prêts sans attendre** : préparation en arrière-plan dès l'ouverture, avec une progression. **Fait en v524** : dès que l'onglet « Publier » est affiché et que la création est enregistrée, les fichiers manquants se préparent seuls, l'un après l'autre ; une ligne dit « Préparation des fichiers… 2 sur 4 » avec une barre, et chaque fichier passe à « Télécharger » sans rafraîchir la page. La préparation s'arrête si la création change en route, ne tente chaque fichier qu'une fois par version (un échec ne boucle pas et ne dit rien ; le bouton reste), et a son propre plafond horaire (40), distinct de celui des demandes du gérant (60). Limitée à l'onglet « Publier » exprès : avec l'enregistrement automatique, préparer à chaque retouche remplirait le stockage de versions que personne ne télécharge. Non couvert : la préparation ne continue pas si on quitte la page, et les anciens fichiers des versions dépassées ne sont pas nettoyés.
4. **Légende modifiable**, avec deux ou trois variantes proposées et des mots-dièse du métier. **Fait en v525** : la légende s'écrit dans l'onglet « Publier » ; elle fait partie de la création (enregistrée toute seule, annulable) et c'est elle qui part dans le .zip, l'e-mail récapitulatif, la copie et le partage. Trois départs tirés des mêmes faits (complète, courte, avec une phrase d'invitation) et des mots-dièse du type d'annonce, ajoutés d'un toucher, jamais d'office. Deux prudences : si l'annonce change après coup (date, heure, annulation), sa légende n'est plus utilisée tant qu'il ne l'a pas reprise — la proposée part à sa place et l'éditeur le dit ; sur une annonce qui parle d'alcool, la mention sanitaire revient au bas de sa légende et aucune phrase d'invitation n'est proposée. Changer la seule légende ne crée pas de nouvelle version : les fichiers prêts le restent. Limites : pas de repérage de l'alcool dans le texte de la légende elle-même ; les mots-dièse sont une courte liste fixe par type d'annonce.
5. **Les libertés de base** : un texte libre, le choix de la police parmi celles du style, une couleur d'accent. **Fait en v526.** *Texte libre* : un champ de plus dans l'onglet « Texte » de chaque annonce (40 signes), posé en fin d'annonce dans la police du titre, déplaçable et agrandissable du doigt comme un autre élément ; vide, il n'existe pas ; il compte dans le repérage de l'alcool. *Police du titre* : dans l'onglet « Style », le titre peut prendre une autre des polices du style (deux ou trois choix selon le style ; aucun pour une page sans empattements en « Encadrée » ou « Directe ») ; la composition est re-mesurée avec elle. *Couleur d'accent* : seize teintes proposées, celles de la page en tête, et une roue pour une couleur précise ; elle remplace la couleur vive du style. Une couleur trop proche du fond (rapport inférieur à 2) n'est ni proposée ni acceptée, et si le style change ensuite sous elle, le rendu l'ignore et l'éditeur le dit ; le texte reste corrigé par le contrôle de contraste existant. Les trois s'enregistrent seules et s'annulent comme un texte. Vérifié sur les 20 styles × 7 annonces × 3 formats : rien ne déborde. Limites : une seule ligne de texte libre ; la police se choisit pour le titre seulement, parmi celles du style ; une seule couleur se change (pas le fond).
6. **Gérer ses créations** : supprimer, renommer, dupliquer, revenir à une version précédente. **Fait en v527.** Une fenêtre « Gérer cette création », ouverte depuis la liste (bouton ⋯ de chaque création) et depuis l'éditeur. *Renommer* : un nom de 60 signes au plus, rangé dans les faits (`intitule`) — il passe avant le nom automatique partout où un titre se lit, n'apparaît pas sur le visuel et ne crée pas de version. *Dupliquer* : la copie porte le nom de l'original suivi de « (copie) ». *Supprimer* : en deux temps, réservé au propriétaire et aux administrateurs ; les fichiers partent d'abord, puis la création avec ses versions, ses exports et son suivi (cascade). *Versions* (éditeur seulement) : les douze dernières versions dont des fichiers ont été préparés, avec vignette, date et ce qui différait ; y revenir crée une nouvelle version, après la même validation qu'« Annuler » (photo encore permise, QR et logo recalculés). Aucune migration. Limites : seules les versions préparées sont gardées (pas chaque enregistrement) ; pas de corbeille — une suppression est définitive ; une création née de la page et supprimée est préparée à nouveau si l'annonce change sur la page ; pas de sélection multiple.
7. **Finition** : composants communs du produit à la place des faits main, cibles tactiles de 44 px, raccourcis clavier, découpage des trois gros fichiers. **Fait en v528.** *Clavier* : Ctrl+S enregistre, Ctrl+Z annule, Ctrl+Maj+Z (ou Ctrl+Y) rétablit ; sur l'élément choisi, les flèches le déplacent (Maj : dix fois plus vite), + et − changent sa taille, Échap le lâche ; sur la photo, les flèches recadrent et + / − zooment. Dans un champ de saisie les touches restent au champ, et une fenêtre ouverte garde le clavier. Plusieurs appuis rapprochés font un seul cran d'« Annuler ». Un toucher à côté de l'élément le lâche (reste du point 1). *Cibles* : mesurées à 390 px sur l'accueil (quatre onglets) et l'éditeur (trois onglets, trois cas) — plus aucune sous 44 px ; elles étaient une trentaine, de 16 à 32 px. *Composants communs* : les huit liens-gestes faits main de l'éditeur passent par `LienGeste` (famille `.da-btn-link`), l'interrupteur « Fond blanc » par la primitive `Switch`. *Découpage* : `EditeurStudio.tsx` 770 → 597 lignes (`PanneauPublier.tsx`), `StudioAccueil.tsx` 744 → 463 (`CreerUneAnnonce.tsx`), `actions.ts` 756 → 517 (`actionsDuCompte.ts`). Reste : les pastilles et filtres gardent leur dessin fait main (agrandis, pas remplacés) ; les styles écrits en ligne restent en ligne ; le critère « moins de deux minutes sur téléphone par une personne qui découvre » n'est pas vérifié — il demande un essai réel.

**Fini quand** : une personne qui n'a jamais vu le Studio change le titre, déplace la date, change la photo et télécharge sa story en moins de deux minutes sur téléphone, sans lire d'aide.

### Étape 3 — Plus d'annonces, plus de supports (moyen à gros)

- **Annonces** : promotion et happy hour, menu du jour à plusieurs lignes, match retransmis, avis client, jeu concours, privatisation, annonce libre. **Fait en v529** : les sept s'écrivent à la main depuis « Créer », dans les 20 styles, en post, story et affiche A4, sans migration. Le menu porte jusqu'à six lignes (plat et prix sur la même rangée, une ligne vide n'existe pas) ; le match a une date et passe le lendemain ; l'avis client est cité entre guillemets et le Studio n'en propose aucun (on recopie un avis réellement reçu). Reste à voir sur planche avec toi, comme les autres annonces.
- **Formats** : carré, paysage 16:9 pour l'écran du bar, A5 et A3, chevalet de table. Le paysage demande que les mises en page de l'étape 1 sachent s'y adapter : à prévoir dès leur conception. **Fait en v530.** *Carré* (1080 × 1080) et *écran 16:9* (1920 × 1080) : deux formats de plus pour chaque annonce de chaque style, avec leur onglet dans l'éditeur, leurs retouches et leur fichier ; ils ne sont suivis (« c'est publié ») que si le gérant les retient dans ses réglages. L'écran 16:9 est le carré posé dans l'écran : à droite d'une photo qui prend toute la gauche, ou au centre entre deux marges quand il n'y a pas de photo (ou qu'elle est en médaillon). *A5, A3, chevalet de table* : des tirages de l'affiche A4, à la demande, depuis sa ligne dans « Publier » (« Autres papiers ») — la même scène sur une autre feuille, rien à retoucher à part. Le chevalet est une feuille A4 à couper en deux bandes et à plier : deux chevalets, deux faces A6 chacun, la face du haut retournée pixel pour pixel (`pngTourne.ts`). Limites : sans photo, l'écran 16:9 n'a pas de mise en page propre à chaque style (c'est le carré, centré) ; une annonce très dense descend en petit corps sur le carré ; l'A3 reste à 200 points par pouce et le chevalet n'a ni fond perdu ni rabat de socle (c'est l'objet du point suivant) ; un programme sur plusieurs écrans n'a pas d'autres papiers ; les bannières ne sont pas faites.
- **Impression de qualité** : PDF vectoriel, 300 points par pouce, fonds perdus et traits de coupe pour l'imprimeur. **Fait en v531 ; le texte en tracés en v532.** Sur la ligne de l'affiche, une rangée « Pour l'imprimeur » : A5, A4, A3. Chaque fichier est une page plus grande que le format fini, avec 3 mm de fonds perdus (le fond, les photos et les bandes qui touchaient le bord sont prolongés), huit traits de coupe, et le format fini et le fond perdu déclarés dans le PDF (TrimBox, BleedBox). L'image est rendue à 300 points par pouce en A5 et A4 ; le QR est redessiné par-dessus en tracés, net à toute échelle. Le PDF A4 courant (celui du récapitulatif) ne change pas. **Textes en tracés (v532)** : la bibliothèque `satori` est ajoutée en dépendance directe, figée à la version 0.25.0 — celle que Next embarque pour produire l'image. La scène réduite à ses textes est rendue en contours (crénage et ligatures de la police compris), et chaque ligne est redessinée par-dessus l'image, comme le QR (`sceneDesTextes`, `tracesDuSvg` dans `impression.ts` ; `tracesDesTextes` dans `rendreFichier.tsx`). L'image garde ses textes dessous : un halo ou une ombre y restent, et si les contours manquaient le texte serait toujours là. Restent à l'image seule : un texte tourné, translucide, ou recouvert par un autre élément (aucun style n'en pose aujourd'hui — les 20 styles tracent tous leurs textes). Un test sur le vrai moteur vérifie que chaque contour tombe sur les pixels de l'image à 1,5 px près : **si Next change un jour de version de `satori`, c'est ce test qui le dira, et il faudra alors aligner la version du projet.** **CMJN (v533)** : tout le fichier d'imprimeur est en CMJN — l'image, les textes, le QR. La conversion n'est pas une formule : elle est lue dans une table (`tableCmjn.ts`, 33 points par canal, 144 Ko) calculée une fois par LittleCMS avec le profil de l'offset européen sur papier couché, « ISO Coated v2 300 % (ECI) » (FOGRA39), en colorimétrie relative avec compensation du point noir depuis sRGB — le réglage par défaut des logiciels de mise en page. `scripts/table-cmjn.py` la refabrique (Pillow et le profil ne sont pas des dépendances du projet ; le profil n'est pas dans le dépôt). `cmjn.ts` interpole ; l'écart au moteur de référence, mesuré sur 415 couleurs hors grille, reste sous 3 % d'encre (0,3 % en moyenne) ; jamais plus de 300 % d'encre. Le sombre neutre d'un QR part au noir seul (un noir fait de quatre encres borderait les modules au moindre décalage) ; les traits de coupe sont en couleur de repérage. L'image est posée en quatre encres par pixel, sans perte (jsPDF ne lisant que des images d'écran, un format « CMJN » lui est déclaré). Le fichier nomme son profil dans ses propriétés, mais **n'est pas un PDF/X certifié** (pas d'intention de sortie embarquée). Les teintes très vives (le cyan et le rose du Néon) sortent plus sourdes : la presse ne sait pas les faire, l'aide du fichier le dit. Papier non couché ou autre presse : il faudrait une autre table. Limites : l'A3 reprend les pixels de l'A4 (environ 210 points par pouce) ; un A4 d'imprimeur demande 7 à 17 secondes à préparer selon le style (la page de l'éditeur accepte 60 secondes).

**Fini quand** : une soirée sort en story, post, écran du bar et affiche A3 imprimée chez un imprimeur, sans retouche.

### Étape 4 — Le Studio travaille tout seul (moyen à gros)

- **Lire la carte** : un nouveau plat, un prix changé ou l'ardoise du jour proposent une annonce. C'est le manque le plus visible pour un restaurant. **L'ardoise du jour : fait en v534.** Écrire l'ardoise dans Ma carte (ou la publier depuis l'éditeur) propose l'annonce « Menu du jour » : une ligne par plat avec son prix, le jour en tête. C'est UNE annonce par page (clé `ardoise`), réécrite chaque jour : même projet, nouvelle version, supports à republier. Règles : une ardoise déjà en ligne quand le Studio la découvre n'annonce rien (ni pour une page suivie avant la v534) ; l'ardoise d'hier, que la page ne montre plus, n'est pas un changement ; la ponctuation seule non plus ; l'ardoise d'un autre jour remplace les lignes d'hier, retouches comprises, sans conflit (le titre retouché au Studio est gardé) ; une proposition restée sans réponse est remplacée par celle du lendemain, et une vieille proposition confirmée tard ne ressort pas un vieux menu. Réglage « Menu du jour » dans « Quand vous publiez » (par défaut : me proposer). Ma carte affiche le lien « Voir l'annonce » après le geste. `faits.ts` (`ardoiseDesFaits`), `changements.ts` (`comparerArdoise`), `projets.ts` (`faitsDArdoise`). Aucune migration. **Reste** : nouveau plat et prix changé sur la carte de toujours — à cadrer (un prix qui change n'est pas toujours une nouvelle à annoncer).
  **Nouveau plat et prix changé : fait en v537.** La carte en ligne est retenue produit par produit dans la photo de la page (`lib/studio/nouveautes.ts`, même lecture que Ma carte). *Un produit ajouté* à une carte qui existait déjà propose l'annonce « Nouveau à la carte » (usage `plat` : nom, description, prix ; post et story), trois ajouts au plus par publication — au-delà c'est une carte qu'on refait, rien n'est proposé. Un produit renommé (même rubrique, même prix) n'est pas une nouveauté. *Un prix changé* ne crée JAMAIS d'annonce (personne n'affiche une hausse de prix) : il met à jour l'annonce déjà faite pour ce produit — même projet, nouvelle version, supports à republier ; un prix corrigé au Studio devient un désaccord à trancher. *Un produit retiré* : son annonce attend une décision, rien n'est supprimé. Une proposition confirmée tard porte le prix que la carte affiche à ce moment-là. Règles anti-inondation : une carte déjà en ligne quand le Studio la découvre n'annonce rien, ni pour une page suivie avant la v537 ; une carte de plus de 400 produits n'est pas suivie. Mode par défaut « me proposer » ; réglable (« Nouveau produit à la carte »). Ajouter, corriger, retirer un produit ou changer un prix dans Ma carte prévient le Studio. Aucune migration. Joué au banc du moteur (8 scénarios) ; pas encore vu sur un vrai compte ni dans un navigateur. Limites connues : le repérage se fait au NOM (deux produits du même nom n'en font qu'un) ; une baisse de prix ne propose pas de promotion.
- **Un calendrier éditorial** : la vue du mois, avec ce qui est prêt, ce qui est à publier et ce qui manque. **Fait en v535.** L'accueil du Studio montre le mois (lundi → dimanche, mois précédent / suivant, retour à aujourd'hui). Chaque jour qui porte quelque chose est une case à toucher ; son détail liste ce qui s'y passe (soirée, match, chaque jour d'une fermeture) et ce qu'il y a à y publier (story d'annonce prévue, rappel du jour J). Quatre états, une forme chacun et le mot écrit : **sans annonce** (la page publiée annonce une soirée datée ou une fermeture à venir, aucune création n'existe — bouton « Préparer l'annonce »), **à vérifier** (date à confirmer, relecture, désaccord, retirée de la page), **à publier**, **publiée**. Le résumé du mois compte chaque création une fois (une fermeture de trois jours compte pour une). Les annonces sans date (horaires, menu du jour, programme, recrutement) n'y figurent pas : elles restent dans « À faire ». Le calendrier ne s'affiche que s'il a quelque chose de daté à montrer. Décision dans `lib/studio/calendrier.ts` (pur, 11 tests), dessin dans `CalendrierDuMois.tsx` ; aucune migration (lecture de `studio_sources` côté serveur, bornée au propriétaire et à ses pages publiées). Vu sur le banc (`/e2e-harness/studio?calendrier=1`) à 390 et 1280 px ; pas encore sur un vrai compte ni un vrai téléphone.
- **Des rappels pilotés par le calendrier** : le jour J, trois jours avant, et le programme du mois suivant préparé sans attendre une publication. **Fait en v536.** (1) *Le jour J* existait (rappel à l'échéance de la soirée). (2) *Trois jours avant* : la story d'annonce d'une soirée a désormais un jour même si le gérant n'a rien choisi — J−3 ; si ce jour est passé et que la story n'est pas partie, elle est due « aujourd'hui » chaque jour jusqu'à la veille (le jour même, c'est le rappel). Le jour choisi par le gérant garde la main tant qu'il est valable. Rien n'est écrit en base : le jour se recalcule (`echeanceDAnnonceDuCalendrier`), donc une soirée déplacée déplace son annonce ; il apparaît dans « À faire » (« La soirée approche : story d'annonce à publier »), sur la carte, dans le calendrier et dans l'éditeur (« Conseillé : à publier le…, trois jours avant »). (3) *Le programme du mois suivant* : la tâche quotidienne `cron/studio-reprise` appelle `programmesDuCalendrier` ; dans les sept derniers jours du mois (jour civil du commerce), une page publiée qui annonce au moins deux soirées prévues pour le mois suivant reçoit une tâche d'origine « calendrier » — préparée ou proposée selon le réglage du programme, rien si « à la demande ». Une fois par page et par mois : un programme déjà créé, mis de côté, proposé ou refusé n'est jamais reproposé ; un programme de semaine qui couvre toutes ces soirées suffit. La révision de la photo avance d'un cran (clé d'unicité de la tâche). Aucune migration, aucun e-mail. Joué au banc du moteur (5 scénarios) ; pas encore vu tourner en production (premier passage utile : à partir du 25 décembre) ni regardé dans un navigateur.
- **Le récapitulatif par e-mail**, regroupé et désabonnable. Il reste éteint tant que tu ne l'autorises pas.

**Fini quand** : pendant deux semaines, le bar pilote n'a rien à saisir dans le Studio ; il n'a qu'à relire et poster.

### Étape 5 — Publier et mesurer (gros, avec des décisions)

- **Publication directe ou programmée** vers Instagram, Facebook et la fiche Google. Elle demande une validation par Meta et Google : c'est un chantier administratif autant que technique.
- **Un QR par affiche** et ses scans, pour dire « cette affiche a amené 40 personnes » (cadrage déjà écrit : `docs/STUDIO-P3-CADRAGE.md`).
- **Une boucle pour l'écran du bar** : les annonces en cours qui défilent sur une adresse à ouvrir sur la télé.

**Fini quand** : une annonce part sur Instagram à l'heure choisie sans téléchargement, et l'affiche de la soirée affiche son nombre de scans.

### Étape 6 — Ouvrir le Studio (petit à moyen, décision commerciale)

Avec un seul compte en Multi-sites, le Studio n'a pas de public. Deux pistes à trancher :

- **L'essai sur sa propre page** : tout compte voit ses annonces à lui, avec un filigrane tant qu'il n'a pas la formule.
- **Un accès partiel plus bas dans la grille** : par exemple deux créations par mois en Établissement.

## 7. L'ordre que je recommande

1. **Étape 0**, tout de suite : c'est court et ça évite une panne silencieuse.
2. **Étape 1, points 1 à 3** : story pleine hauteur, texte mesuré, logo. Trois changements qui se voient sur les 18 styles d'un coup.
3. **Étape 1, points 4 à 9**, un style à la fois, avec ta validation sur planche.
4. **Étape 2**.
5. **Étapes 3 et 4**, selon ce que le bar pilote réclame.
6. **Étapes 5 et 6**, après tes décisions.

## 8. Ce que j'attends de toi

| Décision | Pourquoi elle bloque |
|---|---|
| **Trois affiches de référence** que tu trouves réussies | Sans elles, « beau » reste mon avis, pas le tien. |
| **Publication directe : oui ou non ?** | Elle engage une validation par Meta de plusieurs semaines. |
| **Qui a droit au Studio ?** | L'étape 6 change la grille tarifaire. |
| **E-mails du Studio : les allumer ?** | `STUDIO_ENVOI` est éteint à ta demande. |
| **Les tests sur vrai téléphone et l'impression A4** | Toujours en attente depuis le 11 décembre (`docs/STUDIO-FICHE-RECETTE.md`). |
