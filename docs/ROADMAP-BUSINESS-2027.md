# QRowg — plan d'affaires revu et feuille de route 2027

Écrit le 1er janvier 2027 pour le propriétaire. Tout y est remis en question, y compris ma propre façon de travailler.

---

## 1. Le constat, chiffres réels (base de production, lecture seule, 1er janv. 2027)

| Mesure | Valeur |
|---|---|
| Comptes créés au total | **6** |
| Inscriptions des 30 derniers jours | **0** (3 sur 90 jours) |
| Comptes payants | **2** (1 Essentiel, 1 Multi-sites) |
| Pages | 7 (5 en ligne, 2 brouillons) |
| QR codes | 7 |
| Scans des 30 derniers jours | **0** (32 depuis le début) |

De l'autre côté, le produit compte 195 blocs, 127 modèles, un Studio de visuels, un atelier d'impression, un écran TV, une équipe, une API, plus de 9 000 tests automatiques et plus de 1 600 versions.

**Le verdict, sans détour :** QRowg n'a pas un problème de produit, il a un problème de clients. Depuis des mois, presque tout l'effort est allé dans la finition. Une pastille, un émoji ou un prix mal espacé ne coûte aucun client aujourd'hui, puisque personne ne voit le produit. Continuer ainsi, c'est polir une vitrine dans une rue où personne ne passe.

Ce plan inverse la priorité : **d'abord des établissements qui utilisent QRowg chaque semaine et qui paient, ensuite seulement la perfection**, guidée par ce qu'ils font vraiment.

---

## 2. Ce que je remets en question

1. **La cible.** Le produit parle encore à tout le monde : freelances, créateurs, immobilier, coachs, santé. Une petite équipe ne peut pas gagner sur dix métiers à la fois. **Décision proposée : bars et restaurants uniquement pendant 6 mois**, à commencer par Châlons-en-Champagne puis la Marne. Les autres métiers restent accessibles, mais on ne les pousse plus.
2. **La promesse.** « Changez ce que montre votre QR code » vend un outil que les générateurs gratuits offrent déjà. Un patron de bar n'achète pas un QR code. Il achète **« ma carte, mes soirées et mes réseaux toujours à jour, sans y passer mes soirées »**.
3. **Le nombre de choses.** 195 blocs et 127 modèles, c'est un labyrinthe pour un patron pressé. Il lui faut environ 25 blocs et 8 modèles de son métier. Le reste doit être rangé derrière « Plus de blocs ».
4. **Deux manières de tenir sa page.** « Ma carte » pense en contenu, l'éditeur pense en blocs. Le patron pense en **fiches** : infos, carte, horaires et fermetures, soirées, liens. L'écran d'entrée doit devenir **« Mon établissement »**, et l'éditeur de blocs passe au second plan.
5. **Les fonctions éteintes.** La page créée par l'IA, l'essai du Studio et la publication Instagram sont codés mais éteints. Les fonctions les plus vendeuses sont invisibles.
6. **La grille de prix.** Quatre formules, dont une à 4,90 €, pour 2 clients. La grille se complique avant d'avoir été testée face à de vrais patrons (voir § 4).
7. **L'absence de mesure.** Personne ne sait aujourd'hui combien de visiteurs arrivent sur le site, où ils abandonnent, ni pourquoi les 4 comptes gratuits ne paient pas.
8. **L'absence de vente.** Aucun canal d'acquisition ne tourne : ni terrain, ni partenaires, ni publicité, ni contenu régulier. Les pages « QR code pour restaurant » existent, mais rien ne mesure si Google les montre.
9. **Le cadre légal.** Les mentions légales (`lib/editeur.ts`) sont encore vides. Vendre un abonnement sans identité d'éditeur est un risque juridique. **C'est le premier geste.**
10. **Ma façon de travailler** (voir § 9). Je passais environ 10 minutes de tests complets et 6 minutes de construction du site pour chaque petite retouche. Je choisissais aussi des retouches invisibles plutôt que ce qui fait venir des clients.

---

## 3. Le plan d'affaires revu

### 3.1 Le client

Le patron (ou le gérant) d'un bar, d'un restaurant, d'un snack, d'une pizzeria ou d'un café, avec une équipe de 1 à 15 personnes.

- Il n'a pas le temps.
- Il change souvent sa carte, ses prix, ses soirées et ses horaires.
- Il publie sur Instagram quand il peut, rarement bien.
- Il a souvent un écran dans la salle qui passe des vidéos sans rapport.

### 3.2 Ce qu'on lui vend

**Un seul endroit pour tenir à jour tout ce que ses clients voient :**

- la **page** que montre le QR code sur les tables (carte, horaires, soirées, avis, réservation) ;
- les **visuels Instagram** prêts à publier, tirés de cette même carte ;
- l'**écran TV** de la salle, qui affiche la carte et les soirées du moment ;
- les **supports imprimés** : chevalets, affiches, stickers avec le QR.

Il change un prix une fois, et la page, l'écran et le prochain visuel suivent. **C'est l'avantage qu'aucun menu PDF ni générateur gratuit n'offre.**

### 3.3 La concurrence (sans chiffres inventés)

- **Menus PDF avec un QR gratuit** : gratuits, mais figés et illisibles sur téléphone.
- **Générateurs de QR gratuits** : rien à tenir à jour.
- **Pages « lien en bio »** : génériques, pas pensées pour une carte.
- **Solutions de commande à table ou de caisse** : plus chères, plus lourdes, pas de visuels ni d'écran.
- **Canva** : des visuels, mais tout à la main et sans lien avec la carte.

**Notre place : plus simple que les solutions de commande, plus vivant qu'un PDF, et relié du QR jusqu'à l'écran TV.**

### 3.4 Les prix (proposition à tester, pas à imposer)

| Formule | Aujourd'hui | Proposition |
|---|---|---|
| Gratuit | 1 page | Inchangé : une page avec carte et horaires, la marque « Créé avec QRowg » |
| Essentiel | 4,90 € / mois | **À fusionner ou retirer** : trop proche du gratuit, il brouille le choix |
| Établissement | 12,90 € / mois | **Formule principale, « Bar & Restaurant »** : page, Ma carte, Studio, écran TV d'une salle, impression. Tester 14,90 € puis 19,90 € auprès des 20 premiers patrons |
| Multi-sites | 29,90 € / mois | Plusieurs établissements, plusieurs écrans, équipe |

**Règle :** on ne touche au code des prix qu'après 20 entretiens avec des patrons. D'ici là, on propose une offre de lancement : **3 mois offerts pour les 20 premiers établissements pilotes**, puis le prix normal.

### 3.5 Les objectifs chiffrés

| Échéance | Établissements actifs* | Payants | Revenu mensuel récurrent visé |
|---|---|---|---|
| Fin janvier 2027 | 10 | 2 (ceux d'aujourd'hui) | — |
| Fin mars 2027 | 30 | 10 | ≈ 150 € |
| Fin juin 2027 | 80 | 40 | ≈ 600 € |
| Fin décembre 2027 | 300 | 150 | ≈ 2 200 € (à 14,90 €) |

\* **Actif** = une page en ligne, un QR imprimé posé dans la salle et au moins 20 scans sur les 30 derniers jours.

Ces objectifs sont volontairement modestes et vérifiables. Sans les 10 établissements actifs de fin janvier, rien d'autre ne compte.

### 3.6 Ce que coûte un client (à mesurer, pas à deviner)

À relever chaque mois :

- les factures Vercel, Supabase, Resend et Upstash ;
- les appels à l'IA (page créée par l'IA, légendes) ;
- les frais Stripe.

Le coût par établissement doit rester sous 2 € par mois. Le seul poste variable qui peut grimper est l'IA : il faut la plafonner par compte avant de l'allumer.

---

## 4. La feuille de route

Chaque ligne indique **qui** la fait : **toi** (geste de propriétaire, terrain, décision) ou **moi** (code). Chaque phase a un **critère de réussite** : tant qu'il n'est pas atteint, on ne passe pas à la suivante.

### Phase 0 — Remettre la maison en ordre (semaine 1 : du 2 au 9 janvier)

| # | Tâche | Qui | Détail |
|---|---|---|---|
| 0.1 | **Mentions légales** | toi | Me donner : nom ou raison sociale, adresse, SIRET, directeur de publication. Je remplis `lib/editeur.ts`. Sans ça, on ne vend pas. |
| 0.2 | Vérifier Stripe | toi + moi | Le produit « Starter » doit s'appeler « Essentiel », et un paiement test de bout en bout doit passer. |
| 0.3 | Allumer l'essai du Studio | toi | Variable `STUDIO_ESSAI=1` dans Vercel. Je te guide clic par clic. |
| 0.4 | Allumer la page par IA, avec un plafond | moi puis toi | Je passe au modèle actuel et j'ajoute un plafond par compte. Toi, tu poses la clé `ANTHROPIC_API_KEY`. |
| 0.5 | **Mesurer le parcours** | moi | Un tableau hebdomadaire dans l'espace admin : visites du site, inscriptions, première page publiée, premier QR imprimé, premier scan, passage payant. Sources : les tables existantes, plus un comptage des visites du site. |
| 0.6 | Nettoyer les comptes de test | toi | Savoir lesquels des 6 comptes sont de vrais clients, pour que les chiffres ne mentent pas. |

**Critère :** mentions légales en ligne, paiement test réussi, tableau du parcours visible.

### Phase 1 — Un produit « bar & restaurant » (semaines 1 à 4)

| # | Tâche | Qui | Détail |
|---|---|---|---|
| 1.1 | **Accueil recentré** | moi | Titre pour les bars et restaurants, un téléphone qui montre une vraie page de bar, puis les trois preuves (page, visuel Instagram, écran TV) tirées de la même carte. Les autres métiers passent en bas. |
| 1.2 | **Inscription en 3 minutes** | moi | Nom de l'établissement → coller ou photographier la carte (l'import existe déjà : `coller-carte`) → horaires → page en ligne → QR à imprimer. Pas de choix de modèle au départ : un bon modèle par défaut. |
| 1.3 | **« Mon établissement »** | moi | Nouvel écran d'accueil du compte avec cinq fiches : Infos, Carte, Horaires et fermetures, Soirées, Liens. Chaque fiche montre ce qui manque (« Ajoutez vos horaires du dimanche »). L'éditeur de blocs devient « Mise en page avancée ». |
| 1.4 | **Bibliothèque réduite** | moi | Pour un bar, environ 25 blocs visibles ; le reste derrière « Plus de blocs ». 8 modèles mis en avant pour la restauration. |
| 1.5 | **Kit de démarrage** | moi | Après la première publication : un PDF prêt à imprimer (chevalet de table, affiche de vitrine, sticker de caisse) et une fiche « comment poser vos QR ». |
| 1.6 | Le Red Fish comme vitrine | toi | Autorisation du bar pour montrer sa page (ou une copie anonymisée) en démonstration. Sinon, je fabrique une démonstration fictive clairement marquée comme telle. |

**Critère :** un patron qui n'a jamais vu QRowg publie sa page et imprime son QR en moins de 10 minutes, sans aide. On le vérifie avec 3 personnes réelles.

### Phase 2 — Aller chercher les 20 premiers établissements (semaines 3 à 8)

| # | Tâche | Qui | Détail |
|---|---|---|---|
| 2.1 | **Liste de 60 établissements** | toi | Châlons puis Reims et Épernay. Un tableau : nom, type, contact, date de visite, résultat. |
| 2.2 | **Script de visite** | moi | Une page A4 : 3 questions sur ce qui leur fait perdre du temps, une démonstration de 2 minutes sur téléphone, l'offre pilote. |
| 2.3 | **Offre pilote** | toi (décision) + moi (code) | 3 mois offerts, installation faite avec eux sur place, QR imprimés fournis. Code promo Stripe ou essai prolongé par compte. |
| 2.4 | **Visites terrain** | toi | 5 visites par semaine, aux heures creuses (15 h – 17 h). |
| 2.5 | **Entretien à 7 jours** | toi | « Qu'avez-vous changé ? Qu'est-ce qui vous a bloqué ? Combien seriez-vous prêt à payer ? » Les réponses dans le tableau. |
| 2.6 | **Mes corrections hebdomadaires** | moi | Chaque lundi, je corrige ce qui a bloqué les patrons de la semaine, et rien d'autre. |
| 2.7 | Parrainage entre patrons | moi | Le parrainage existe déjà. Je le rends visible après la première publication : « Un confrère ? Un mois offert à tous les deux. » |

**Critère :** 20 établissements pilotes installés, dont 10 actifs au sens du § 3.5.

### Phase 3 — Garder les clients (mois 2 et 3)

| # | Tâche | Qui | Détail |
|---|---|---|---|
| 3.1 | **Rapport du lundi** | moi | Un e-mail court : scans de la semaine, plat le plus vu, rappel de ce qui manque (« Vos horaires de fêtes ? »). La base existe (rapports par e-mail). |
| 3.2 | **Studio pour la formule principale** | toi (décision) + moi | Le Studio est le meilleur argument : il ne doit plus être réservé à Multi-sites. |
| 3.3 | **Rappels utiles** | moi | Fermeture exceptionnelle, soirée à annoncer, prix pas mis à jour depuis 3 mois. Jamais plus d'un e-mail par semaine. |
| 3.4 | **Passage au payant** | moi | 15 jours avant la fin de l'offre pilote : un récapitulatif de ce que QRowg leur a apporté (scans, visuels créés), puis le paiement en deux clics. |
| 3.5 | **Prix testés** | toi | Avec les réponses des entretiens, choisir le prix de la formule principale. Je mets la grille à jour en un seul lot. |

**Critère :** au moins 50 % des pilotes passent au payant à la fin de l'offre.

### Phase 4 — Ce qui nous rend uniques (mois 3 à 6)

| # | Tâche | Qui | Détail |
|---|---|---|---|
| 4.1 | **Écran TV relié à la carte** | moi | La carte et les prix en direct à l'écran, les promos à l'heure (happy hour), plusieurs écrans, un état « écran en ligne ». |
| 4.2 | **Publication programmée** | toi (accord) + moi | Instagram d'abord (le code existe, éteint), puis Facebook. Rien ne part sans ton accord explicite et des comptes de test d'abord. |
| 4.3 | **Fiche Google** | moi | Horaires et fermetures poussés vers la fiche Google de l'établissement. Demande un accès Google : à cadrer avant. |
| 4.4 | **Carte importée d'une photo** | moi | Le patron photographie sa carte papier, l'IA la lit, il relit et publie. |
| 4.5 | **Réservations** | moi | La demande de réservation devient une vraie réservation (date, heure, nombre), avec confirmation au client. |
| 4.6 | Notifications sur le téléphone | toi (décision) + moi | « Table 4 : l'addition » sur le téléphone du serveur. Demande une bibliothèque et des clés : à décider. |

**Critère :** 80 établissements actifs, 40 payants, et au moins un avantage cité spontanément par les patrons en entretien (écran, visuels ou mise à jour en un geste).

### Phase 5 — Grandir (mois 6 à 12)

| # | Tâche | Qui | Détail |
|---|---|---|---|
| 5.1 | **Plusieurs établissements par compte** | moi | Statistiques par site, équipe par site. |
| 5.2 | **Pointeuse et plannings** | moi | Badgeage par QR affiché sur place, plannings, export des heures. Seulement si les patrons la demandent en entretien. |
| 5.3 | **Partenaires** | toi | Imprimeurs locaux, distributeurs de boissons (ils équipent déjà les bars en supports), comptables, CCI. Commission ou offre groupée. |
| 5.4 | **Expansion** | toi | Grand Est, puis les villes moyennes de la même taille que Châlons : la méthode terrain s'y reproduit. |
| 5.5 | **Contenu** | moi + toi | Un guide par mois (« Bien poser ses QR en terrasse », « Une carte lisible sur téléphone »), relié aux pages de métier existantes. |

**Critère :** 300 établissements actifs et 150 payants fin 2027.

---

## 5. Le produit : ce qu'on arrête, ce qu'on garde, ce qu'on finit

**On arrête** jusqu'à nouvel ordre :

- la finition pixel par pixel des écrans peu vus (retouches de 11 à 12 px, pastilles, marges) ;
- les nouveaux blocs et les nouveaux modèles hors restauration ;
- les refontes d'écrans sans retour d'un patron.

**On garde tel quel** : l'éditeur, le QR Studio, l'atelier d'impression, l'équipe, l'API, les domaines. Ils fonctionnent, et aucun client ne les réclame aujourd'hui.

**On finit en priorité**, parce qu'un patron les voit chaque semaine :

- la page publique (vitesse, lisibilité au soleil, barre « Appeler · Réserver · Y aller ») ;
- Ma carte ;
- le Studio ;
- l'écran TV ;
- l'inscription.

---

## 6. Les indicateurs du lundi

Un seul tableau, relu chaque lundi matin (tâche 0.5) :

1. Visites du site vitrine (et d'où elles viennent).
2. Inscriptions.
3. **Activation** : page publiée, QR imprimé et premier scan sous 7 jours.
4. Établissements actifs (au moins 20 scans sur 30 jours).
5. Passages au payant, résiliations.
6. Revenu mensuel récurrent.
7. Visites terrain faites et résultats (ton tableau).

Si un chiffre baisse deux semaines de suite, la semaine suivante lui est consacrée.

---

## 7. Les risques

| Risque | Parade |
|---|---|
| Les patrons n'ont pas le temps d'installer | Installation faite avec eux sur place pendant la phase pilote ; inscription en 3 minutes (1.2) |
| Le QR sur table n'est pas scanné | Kit de pose (1.5), conseils de placement, statistiques de scans par support (déjà codées) |
| Le prix est jugé trop cher | Entretiens avant de fixer le prix (3.5) ; la valeur mesurée mise en avant (3.4) |
| Dépendance à Meta pour Instagram | La publication reste un plus : le visuel prêt à télécharger marche sans Meta |
| Coût de l'IA | Plafond par compte avant l'allumage (0.4) |
| Un seul développeur et un seul vendeur | Le plan est séquentiel exprès : une phase à la fois |

---

## 8. Les décisions qui t'appartiennent (avec ma recommandation)

1. **Se concentrer sur bars et restaurants pendant 6 mois.** Recommandé : oui.
2. **Offre pilote de 3 mois offerts pour les 20 premiers.** Recommandé : oui.
3. **Retirer ou fusionner la formule Essentiel à 4,90 €.** Recommandé : décider après les entretiens, pas avant.
4. **Studio dans la formule principale.** Recommandé : oui, c'est l'argument de vente.
5. **Nouvelle promesse de l'accueil**, par exemple : « Votre carte, vos soirées et vos réseaux, toujours à jour. » Recommandé : oui.
6. **Notifications sur le téléphone** (nouvelle bibliothèque et clés) : à trancher en phase 4.
7. **Pointeuse** : seulement si au moins 5 patrons la demandent en entretien.

---

## 9. Ma nouvelle façon de travailler

- **Des lots plus gros et moins de cérémonie.** Pour chaque lot, je lance les tests de la zone touchée (quelques secondes). La suite complète (≈ 10 min) et la construction du site (≈ 6 min) tournent une seule fois, avant de te rendre une série de lots, pas après chaque retouche.
- **Chaque lot sert un chiffre du § 6.** Si je ne peux pas dire quel indicateur il fait bouger, il attend.
- **Plus de retouches invisibles** tant que la phase 2 n'est pas réussie.
- **Un point court chaque semaine** : ce qui est fait, ce que ça change pour les patrons, ce que j'attends de toi, en clics simples.
