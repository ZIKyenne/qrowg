# Studio QRowg — dossier complet pour une revue externe

> **À l'IA qui lit ce document.** Tu vas aider à améliorer un outil réel, en production depuis le 8 décembre 2026. Tout ce qui suit décrit ce qui EXISTE, pas un projet. Lis d'abord en entier, puis réponds aux questions de la section 14, dans le format demandé. Ne propose pas ce qui existe déjà (section 12 liste ce qui a été essayé ou écarté, et pourquoi). Respecte les principes de la section 3 : ils ne sont pas négociables.

---

## Sommaire

1. Le produit QRowg en deux phrases
2. Le Studio en une phrase, et le problème qu'il résout
3. Principes non négociables
4. Qui l'utilise
5. Les notions de base (annonce, création, format, style, support…)
6. Le parcours complet, de la publication de la page au post Instagram
7. Les écrans, un par un
8. Le moteur : ce qui se passe côté serveur
9. Le rendu des visuels
10. Données, sécurité, garde-fous
11. Qualité : tests et bancs d'essai
12. Historique des décisions (ce qui a été fait, essayé, écarté)
13. Limites connues et dettes
14. Ce qu'on te demande

---

## 1. Le produit QRowg en deux phrases

QRowg est une plateforme française qui transforme un support physique (vitrine, table, carte, flyer, affiche) en page web personnalisable, mesurable et reliée à un QR code. La cible prioritaire : les bars, restaurants et commerces de proximité, gérés par des personnes pressées et peu techniques.

Formules : Gratuit, Starter (4,90 €/mois), Établissement (12,90 €/mois), **Multi-sites (29,90 €/mois)**. Le Studio est réservé à **Multi-sites** ; les autres formules voient une démonstration.

Stack : Next.js 16 (App Router, server actions), React, TypeScript strict, Supabase (Postgres + RLS + Storage), Vercel (région Paris), tests Vitest + Playwright.

## 2. Le Studio en une phrase, et le problème qu'il résout

**Quand le gérant publie sa page QRowg, le Studio prépare tout seul ses visuels Instagram et son affiche, à ses couleurs, avec les vraies dates de sa page ; il vérifie, télécharge, publie, puis coche.**

Le problème : un bar annonce une soirée sur sa page, puis doit refaire la même annonce sur Instagram (story, post), puis une affiche pour la vitrine, puis une story de rappel le jour J. C'est 4 visuels par annonce, refaits à la main sur Canva, souvent avec des fautes de date, et souvent oubliés. Le Studio supprime la ressaisie : **la page est la source unique**, les visuels en découlent.

## 3. Principes non négociables

Ces règles ont été posées par le propriétaire du produit ou découvertes à la dure. Toute proposition qui en viole une sera rejetée.

1. **Aucune publication automatique sur Instagram ou ailleurs.** QRowg ne publie jamais à la place du gérant. Il prépare les fichiers ; le gérant publie lui-même et coche « C'est publié ».
2. **Rien d'inventé.** Pas de faux avis, pas de faux chiffres, pas de nom de commerce deviné, pas de date inventée. Une date lue dans un texte libre est « devinée » et doit être confirmée par un humain avant toute publication.
3. **La page publique n'est jamais modifiée par le Studio.** Corriger un texte dans le Studio ne change que l'annonce.
4. **Le Studio ne fait jamais échouer une publication de page.** S'il plante, la page est quand même publiée.
5. **Aucun envoi réel sans autorisation explicite.** Les e-mails de récapitulatif sont codés mais désactivés en production (variable `STUDIO_ENVOI` volontairement absente).
6. **Alcool** : toute annonce qui parle d'alcool porte la mention sanitaire légale (loi Évin) et doit être relue par le gérant, version par version, avant d'être déclarée publiée. QRowg signale ; il ne certifie pas la conformité.
7. **Le moins de texte possible, mais compréhensible par tous.** Retour explicite de l'utilisateur : « le moins de blabla possible », « trop d'espace vide ». Chaque phrase doit gagner sa place.
8. **Pas de fausse IA.** Rien n'est présenté comme « IA » si ce n'est pas le cas. Le « conseil de style » est une règle déterministe, et il le dit.
9. **Données minimales.** On ne journalise ni consignes, ni photos, ni adresses complètes quand ce n'est pas nécessaire. Les mesures d'usage ne contiennent aucun contenu.
10. **Tout est en français**, vouvoiement, ton sobre (direction artistique noir et or, une seule couleur d'action dorée par zone).

## 4. Qui l'utilise

- **Le gérant** d'un bar ou d'un restaurant, souvent seul, sur téléphone, entre deux services. Il connaît Instagram, pas le graphisme. Il veut : « ma soirée de vendredi en story, maintenant, sans faute ».
- **Un membre d'équipe** (rôles owner / admin / editor) : l'éditeur peut retoucher et télécharger ; seul l'admin règle l'envoi par e-mail.
- **Le commerce multi-pages** : un même compte peut avoir plusieurs pages publiées (plusieurs établissements, ou un bar et sa cave). Chaque page a ses couleurs ; chaque annonce suit SA page.
- Pilote actuel : un bar (programme de soirées chargé, nombreuses annonces liées à l'alcool).

## 5. Les notions de base

| Notion | Définition |
|---|---|
| **Page** | La page web QRowg du commerce, construite dans un éditeur de blocs (profil, horaires, programme de soirées, timeline, carte…). Elle est « publiée » par un bouton. |
| **Annonce** (usage) | Ce qu'on annonce. 7 types : **Soirée**, **Fermeture exceptionnelle**, **Horaires**, **Programme** (toutes les soirées d'une semaine ou d'un mois) — ces 4 sont lues sur la page — puis **Plat du jour ou formule**, **Cocktail ou nouveauté**, **Recrutement** — ces 3 sont créées à la main (la page n'en donne pas de source structurée). |
| **Création** (projet) | Une annonce précise, par exemple « Soirée années 80/90, samedi 12 décembre ». Elle a une version (incrémentée à chaque modification), un état, un style, des faits (les textes), des retouches de mise en page. |
| **Format** | Story 1080×1920 (PNG), Post 1080×1350 (PNG), Story rappel du jour J 1080×1920 (PNG), Affiche A4 (PDF, rendu 1654×2339). Les formats préparés par annonce se règlent. |
| **Support** | Un format à publier, suivi individuellement : Story d'annonce, Post Instagram, Story rappel (jour J), Affiche imprimée. Chaque support a un statut : à faire, publié (avec la version publiée), « pas publié » (écarté volontairement). Si la création change après publication, le support passe en « publié · ancienne version ». |
| **Style** (collection) | Un habillage complet décliné sur les 7 annonces et tous les formats. 20 styles : 2 classiques aux couleurs de la page (**Encadrée**, **Directe**) + 18 thématiques : Néon, Affiche brute, Palace, Ardoise, Éditorial, Pop, Suisse, Terroir, Coucher de soleil, Rétro 70, Galerie, Plein cadre, Billet, Riviera, Fournil, Grand cru, Snack, Salon. Chaque style a une ambiance (Festif, Élégant, Chaleureux, Minimal, Brut, Rétro, Photo). Un style thématique a sa propre palette mais peut reprendre les couleurs de la page. |
| **Identité** | Ce que le Studio reprend de la page : nom, adresse, compte Instagram, 6 couleurs (fond, surface, texte, primaire, accent, discret), police de titre. |
| **Mode** (par annonce lue sur la page) | **Automatique** : prépare dès la publication (pendant le pilote, seulement pour les comptes activés) ; **Me proposer** (défaut) : propose, rien sans accord ; **À la demande** : ne fait rien seul. |
| **État d'une création** | Par priorité : mise de côté > à trancher (la page et une retouche se contredisent) > retirée de la page > à confirmer (date/heure devinée) > à relire (alcool) > prête. Une création dont la date est passée devient « Passée ». |
| **Légende** | Le texte à coller sous le post Instagram, généré à partir des faits. |

## 6. Le parcours complet

### 6.1 Le chemin principal (annonce lue sur la page)

1. Le gérant ajoute une soirée à sa page (bloc programme, timeline, ou bloc événement) et clique **Publier**.
2. La publication compare les « faits » de la page à la photo précédente (table `studio_sources`). Elle en tire des **changements** : soirée ajoutée, soirée modifiée, soirée retirée, fermeture annoncée, horaires changés, etc.
3. Selon le mode de l'annonce : en **Automatique**, une tâche de préparation part ; en **Me proposer**, une proposition apparaît dans le Studio (« Après votre publication : Soirée ajoutée — Préparer les visuels ») ; en **À la demande**, rien.
4. La préparation crée ou met à jour une **création** par annonce, au style choisi, puis produit les fichiers (PNG/PDF) en arrière-plan. Un filet (cron) relance ce qui a échoué.
5. Si la date a été lue dans un texte libre (« vendredi 11 » dans une description), la création est **à confirmer** : elle apparaît en tête de « À faire » avec le bouton « Confirmer la date ».
6. Si l'annonce parle d'alcool, elle est **à relire** : le gérant clique « J'ai relu la version N ».
7. Le gérant ouvre la création, télécharge les fichiers (un par un, tout d'un coup en .zip avec la légende, ou via la feuille de partage du téléphone), publie sur Instagram ou imprime, puis coche **C'est publié** par support.
8. Le jour J, la story de rappel est à publier ; elle remonte en « À faire » (« Publier le rappel — C'est aujourd'hui »). Le gérant peut aussi l'ajouter à l'agenda de son téléphone (« Me le rappeler », fichier .ics).
9. Si le gérant change la soirée sur sa page et republie, la création suit (nouvelle version) ; les supports déjà publiés passent en « ancienne version ». Si la soirée disparaît de la page, la création passe « retirée de la page » et le gérant choisit : annoncer l'annulation, annoncer un report (nouvelle date), ou ne rien annoncer.
10. Le lendemain de la date, la création quitte « À faire » pour le tiroir « Passées ».

### 6.2 Le chemin « à la main »

Onglet **Créer** : le gérant choisit l'annonce (7 tuiles), puis la source :
- **Reprendre ma page** (pour les annonces lues sur la page) : prépare depuis la page choisie ;
- **L'écrire moi-même** : un formulaire (titre, date, heure, description, tarif, lieu…) avec un **aperçu en direct** du visuel qui se met à jour à chaque frappe ; les champs de signature (nom, adresse, Instagram, mention) sont repliés et pré-remplis depuis la page.

Une création à la main ne suit pas les publications de la page.

### 6.3 Le récapitulatif par e-mail (codé, désactivé)

Après une préparation, un e-mail unique peut partir avec les fichiers et la légende. Une adresse autre que celle du compte doit d'abord être confirmée par un lien signé (la page de confirmation est en lecture seule avec un bouton, parce que les antivirus visitent les liens). Désactivé en production tant que `STUDIO_ENVOI` n'est pas posé.

## 7. Les écrans, un par un

### 7.1 Accueil du Studio (`/dashboard/studio`)

En-tête court : « **Studio** — Vos annonces prêtes à publier, à vos couleurs. » À droite, dès 2 pages publiées : **« Aux couleurs de [page] »** (menu) ; les aperçus, Créer et la galerie suivent la page choisie.

Bloc **« Après votre publication »** (seulement s'il y a des tâches) : une ligne par préparation, avec son état en une phrase et son action (« Préparer les visuels », « En cours… », « Relancer »). Rafraîchissement automatique toutes les 5 s tant qu'une préparation tourne.

4 onglets :

**Créations** (par défaut)
- **À venir** : frise horizontale des prochaines soirées/fermetures, dans l'ordre des dates, avec l'échéance (« Demain », « Dans 3 j »), le jour, le titre et l'état (point de couleur). N'apparaît qu'à partir de 2 dates.
- **À faire · N** : une rangée par création qui attend quelque chose, rangée par priorité (décider > trancher > confirmer > relire > relancer > rappel du jour > publier), puis par date. Chaque rangée : miniature, titre, phrase d'état courte (« Devinée dans votre page : à vérifier. »), bouton principal (le premier en or plein, les suivants en secondaire) + « Corriger ».
- **Prêtes ou publiées** : grille de cartes (miniature, titre, badge d'état, annonce, « tout est publié »).
- **Passées · N** : tiroir replié.
- **Récapitulatifs par e-mail** : tiroir replié (historique).
- Écran vide (aucune création) : 3 étapes illustrées + un exemple de soirée au style du commerce + « Créer une annonce maintenant » / « Voir les styles ».

**Créer** : étape 1 « Que voulez-vous annoncer ? » (7 tuiles ; sur téléphone, le nom seul, la description de la tuile choisie dessous), étape 2 « D'où vient l'annonce ? » (bascule page / à la main), aperçu en direct collant à droite (au-dessus sur téléphone) avec choix du format.

**Modèles** : galerie des 20 styles. Filtres en pastilles par ambiance avec compteurs. Chaque carte : 3 formats côte à côte (story, post, A4) sur une soirée d'exemple aux couleurs du commerce, nom, badge (« Votre style », « Conseillé » avec sa raison, ou l'ambiance), bouton « Choisir ». Clic sur l'image → détail : le style sur chacune des 7 annonces, tous formats. Les styles **conseillés** passent en tête : règle déterministe qui lit le métier dans le nom et le titre de la page (bistrot, cave, boulangerie, snack…), la teinte et la clarté des couleurs, la présence de photos ; sans indice, aucun conseil.

**Réglages**
- **Vos commerces (N)** : chaque page publiée avec ses 6 couleurs ; « repris de chaque page : modifiez-la, vos prochaines annonces suivront » ; compte Instagram (signature).
- **Style des annonces** : le style actuel en miniature + « Changer de style » (renvoie à la galerie, seul endroit où l'on choisit).
- **Quand vous publiez votre page** : tableau, une ligne par annonce lue sur la page : nom, mode (menu), formats préparés (pastilles cochables ; au moins un). L'aide des 3 modes est écrite une seule fois dessous.
- **Choisir le modèle de chaque annonce** (replié) : changer le modèle d'une seule annonce.
- **Annonces liées à l'alcool** : interrupteur « Ajouter la mention sanitaire ».
- **Récapitulatif par e-mail** : adresse, état de confirmation, « L'envoyer automatiquement ».
- Barre d'enregistrement collante qui n'apparaît qu'en cas de modification.

**Démonstration** (formules sans Studio) : onglets « Essayer » (Créer sur un commerce fictif, aucun appel serveur, le bouton final mène à l'offre Multi-sites) et « Les styles ».

### 7.2 Éditeur d'une création (`/dashboard/studio/[id]`)

En-tête : « ← Studio », titre (« Soirée années 80/90 · samedi 12 décembre »), badge d'état, style et version. Boutons Annuler / Rétablir / Enregistrer visibles seulement s'il y a quelque chose à faire. Brouillon local récupérable (« Des changements non enregistrés existent… Les reprendre / Les oublier »).

**« Avant de publier »** (volet replié, seulement s'il reste à décider) : le résumé dit tout en une ligne (« 2 points : confirmer la date · relire (alcool) »). Ouvert : une ligne par point.
- Date/heure devinée : « Date devinée : vendredi 11 décembre · 21h » + « Confirmer cette date » + « Changer » (ouvre l'onglet Texte, curseur dans le champ date).
- Alcool : « relisez texte, mention sanitaire et visuel » + « J'ai relu la version N ».
- Soirée retirée de la page (volet ouvert d'office) : « Annoncer l'annulation », « Annoncer un report » (nouvelle date), « Ne rien annoncer ».
- Conflit page / retouche : « Celle de la page » / « Ma retouche ».

**Colonne aperçu** (collante sur ordinateur) : choix du format (Story, Post, Story rappel, Affiche A4 ; écrans 1/2… pour un programme long), aperçu exact du fichier ; clic sur un élément → le sélectionne pour une retouche fine. Lien « Voir les zones Instagram » : bandes rayées sur les zones que l'interface d'Instagram recouvre (13 % en haut, 18 % en bas de la story). Alertes de lisibilité sous l'aperçu (texte trop long, contraste…), bloquantes ou non.

**Panneau à 3 onglets**

*Publier*
- Progression « 1 sur 3 publié » + barre.
- « Préparer les N fichiers manquants » (un clic pour tout produire).
- « Tout télécharger (N fichiers + légende) » → .zip.
- Une ligne par support : miniature (clic = voir dans l'aperçu), nom, badge, « Je ne le publie pas » (discret) ; puis « Télécharger », « Partager » (si le téléphone sait partager un fichier ; la légende est copiée au passage), « C'est publié » (grisé tant qu'« Avant de publier » n'est pas réglé). Pour le rappel : « À publier le samedi 12 décembre · Me le rappeler » (.ics à 11 h).
- Fichier en échec : « Relancer » ; plusieurs : « Relancer les N fichiers en échec ».
- **Légende Instagram** : texte + « Copier ».

*Texte* : les champs de l'annonce (titre, date, heure, description, tarif, lieu…), champs de signature repliés. Pour un programme : note « Les soirées viennent de votre page : modifiez-la puis publiez, le programme suit. »

*Style* : choix du style de CETTE création (essai visible dans l'aperçu avant de valider, avertissement si des retouches seront perdues) ; option « Couleurs de ma page » pour un style thématique ; affiche : fond blanc (imprimante de bureau, peu d'encre) et QR de la page en bas ; photo de la page (choix parmi les photos publiées) ; **Retouches fines** (replié) : position, taille, alignement de chaque élément, par format ; « Dupliquer cette création ».

## 8. Le moteur (serveur)

- **Déclencheurs uniquement** : publication de la page (`publishPage`) et la fonction « Ma carte » (annoncer une fermeture / rouvrir). Jamais la sauvegarde automatique de l'éditeur de page.
- **Faits** : extraction des données structurées de la page (soirées du bloc programme, timeline, bloc événement ; fermetures ; horaires affichés jour par jour). Une date écrite en texte libre est marquée « lue » → à confirmer.
- **Changements** : comparaison faits publiés / photo précédente. Les horaires se comparent par plages (« fermé » affiché tel quel).
- **Clés stables** : chaque création a une clé source préfixée par la page (deux pages d'un même compte ne se marchent pas dessus). Un programme a une période fixée à sa création (semaine ou mois), 4 soirées par écran en story/post, 8 en A4, plusieurs écrans si besoin.
- **États** calculés, pas stockés au hasard (voir section 5). L'alcool est relu par version ; jamais joint au récap avant relecture.
- **Exports** : file d'exports par (création, version, format, écran), statut en file / en cours / prêt / échec, tentatives bornées ; un rendu bloqué plus de 3 minutes peut être repris. Cron `studio-reprise` : relance les tâches et exports en échec depuis plus de 5 minutes.
- **Photo** : seulement une image publiée sur la page ET stockée dans le bucket QRowg (jamais une URL externe arbitraire — protection SSRF), téléchargée avec limite de taille puis intégrée.
- **QR sur l'affiche** : mène au QR actif de la page s'il existe (les scans sont comptés dans les statistiques), sinon à la page. Décidé par le serveur, jamais par le client.
- **Mesures d'usage** (table `studio_evenements`, aucun contenu) : préparation démarrée, export réussi, export échoué, pack récupéré, seconde création un autre jour. Visibles dans le tableau de pilotage interne.

## 9. Le rendu des visuels

- **Une seule scène** (`composer` → `RenduScene`) sert à l'aperçu dans le navigateur ET au fichier final (PNG via `next/og`/satori ; A4 = PNG haute définition placé dans un PDF compressé). Ce que le gérant voit est ce qu'il télécharge.
- **Gabarit** : chaque modèle déclare ses éléments (id, rôle de couleur, champ, position en fractions du format, taille, nombre de lignes, comportement si vide). Les titres s'auto-réduisent pour tenir (estimation de largeur partagée entre l'aperçu et le moteur).
- **Polices** : 11 polices libres (OFL) embarquées en base64 (Anton, Archivo Black, Caveat, Cormorant, DM Sans, DM Serif Display, Pacifico, Space Mono, Unbounded…).
- **Sécurité du rendu** : couleurs hexadécimales seules, pas d'emoji (satori irait les chercher sur un CDN), pas d'URL externe.
- **Papier clair** (A4) : couleurs recalculées pour rester lisibles sur blanc.
- **Recette visuelle** : une planche par style (7 annonces × tous les formats) à regarder à chaque style ajouté ou retouché.

## 10. Données, sécurité, garde-fous

Tables (Postgres, RLS) : `studio_preferences` (modes, formats, modèles par annonce, destinataire, envoi auto, Instagram), `studio_sources` (photo des faits par page), `studio_jobs` (tâches de préparation), `studio_projets` (créations), `studio_versions` (historique), `studio_exports` (fichiers), `studio_supports` (suivi de publication par support, échéance du rappel), `studio_envois` (récapitulatifs), `studio_evenements` (mesures).

- **Seul le serveur écrit** : les politiques d'écriture côté client ont été retirées ; toutes les écritures passent par des server actions qui contrôlent la formule et le rôle d'équipe.
- Fichiers dans un bucket **privé** ; téléchargement par une route qui vérifie la session et l'accès (`/api/studio/fichier`, `/api/studio/pack`).
- Variables : `STUDIO_PILOTE` (comptes autorisés au mode automatique), `STUDIO_SECRET` (signature des liens de confirmation), `STUDIO_ENVOI` (absente = aucun e-mail).
- Une action qui échoue ne casse jamais la publication de la page.

## 11. Qualité

- ~430 tests unitaires sur le Studio (modules purs : faits, changements, soirées, horaires, parcours, modèles, conseil, papier, agenda, accès…), dont un « banc d'accès » qui joue les routes avec plusieurs comptes (propriétaire, membre d'équipe, étranger, formule insuffisante).
- 26 tests navigateur (ordinateur + téléphone) sur des **bancs d'essai** à données fictives : accueil (`?vide=1`, `?demo=1`, `?taches=1`, `?pages=2`, `?jour=`), éditeur (`?cas=confirmer|programme|pret`), planche de recette par style.
- Typecheck strict ; le build de production échoue sur toute erreur TypeScript.

## 12. Historique des décisions

Pour éviter de reproposer ce qui existe ou a été écarté :

| Version | Décision |
|---|---|
| v434-442 | Moteur publication → visuels, horaires, destinataire confirmé, mesures, revue sécurité (écriture serveur seule). |
| v443 | Polices embarquées en base64 : lire un fichier depuis une server action empaquetée échouait en production (100 % des exports en échec, invisible aux tests). |
| v446-447 | A4 papier clair ; l'heure lue se confirme aussi. **Écarté** : convertir la timeline de la page en blocs structurés (cela modifierait la page publique). |
| v448-450 | `parcours.ts` = source unique des mots (étiquettes, prochaine étape) ; créations passées hors « À faire ». |
| v457-462 | Banque de 18 styles thématiques, galerie, conseil de style déterministe, recette visuelle. |
| v463-467 | Refonte UX : Créer guidé avec aperçu en direct ; un seul endroit pour choisir le style ; « À faire » non répété dans la grille ; .zip ; « Préparer les fichiers manquants » ; une action de poids par fichier. |
| v468-470 | Compactage demandé par l'utilisateur : volet « Avant de publier » replié, en-tête court, multi-pages, galerie sans descriptions, Réglages en tableau, tuiles compactes sur téléphone ; « Partager » ; zones Instagram. |
| v471-472 | Frise « À venir » ; « Me le rappeler » (.ics, aucun serveur). |

Écarté volontairement : publication directe sur Instagram (principe 1) ; génération de texte par IA (en pause produit, pas de « fausse IA ») ; envoi d'e-mails en production (attente d'autorisation) ; notifications push (pas d'infrastructure).

## 13. Limites connues et dettes

- **Non vérifié sur vrai téléphone** : « Partager » vers Instagram, ouverture du .ics, sélecteur de pages avec un vrai compte à 2 pages. Impression A4 réelle non recettée.
- Les dates en texte libre restent devinées : tant que le gérant écrit « vendredi » dans une description, il doit confirmer.
- Le récap e-mail n'a jamais tourné en production.
- Aucune mesure d'impact réel (portée Instagram, scans du QR de l'affiche par création) : on sait que les fichiers sont produits et récupérés, pas s'ils ont rapporté.
- Un seul gérant pilote : peu de retours terrain.
- La légende Instagram est un assemblage des faits : correcte, mais plate (pas de hashtags, pas de variation de ton).
- Les retouches fines sont par format : une retouche faite sur la story n'est pas reportée sur le post.
- Pas de programmation (« publier vendredi à 18 h ») puisque rien n'est publié automatiquement : le rappel repose sur le .ics.

## 14. Ce qu'on te demande

Réponds en français, de façon concrète, en tenant compte des principes (section 3) et de ce qui existe (sections 7 et 12).

1. **Les 10 meilleures améliorations**, classées par valeur pour un gérant de bar pressé ÷ effort. Pour chacune : le problème réel qu'elle résout, ce que voit l'utilisateur (écran, bouton, texte exact), l'effort estimé (S/M/L), le risque, et comment mesurer qu'elle marche.
2. **Ce qui est encore trop compliqué** : quels écrans, mots ou étapes un gérant non technique risque de ne pas comprendre ? Propose la formulation ou la disposition de remplacement (texte exact, le plus court possible).
3. **Ce qui manque pour qu'un gérant revienne chaque semaine** (rétention) sans jamais publier à sa place.
4. **3 idées de fonctionnalités différenciantes** qu'aucun outil comme Canva ou Buffer n'offre, rendues possibles par le fait que QRowg connaît la page, les dates et les scans du QR.
5. **Les risques** que tu vois (juridiques — alcool, droit à l'image des photos —, produit, technique), et comment les couvrir.
6. **Ce que tu supprimerais** : fonctionnalités ou textes qui ajoutent de la complexité sans valeur.

Format de réponse attendu : des titres numérotés 1 à 6, des listes courtes, et pour la question 1 un tableau (Amélioration | Problème | Ce que voit l'utilisateur | Effort | Risque | Mesure). Pas de généralités (« améliorer l'UX », « ajouter de l'IA ») : chaque proposition doit pouvoir être codée telle quelle.
