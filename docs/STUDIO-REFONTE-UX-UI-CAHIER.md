# QRowg Studio — cahier des charges UX/UI pour Claude Code

Version consolidée du 11 décembre 2026. Document autonome fondé sur le dossier produit, la vidéo bureau de 3 min 08 et la vidéo mobile de 2 min 09. Les horodatages du corps correspondent à la vidéo mobile et sont approximatifs. Les observations visuelles doivent être confrontées au dépôt courant. La dernière vidéo montre plusieurs améliorations déjà livrées.

## Mission et résultat attendu

Tu es un développeur full-stack senior spécialisé en interfaces mobiles et en design de produits SaaS. Améliore directement le Studio existant pour qu’un gérant de bar puisse préparer, vérifier et récupérer un visuel rapidement entre deux services. Livrer le code, la vérification des parcours et les captures comparatives.

Cette mission porte sur l’UX/UI du Studio, ses interactions et la lisibilité de ses modèles. Les garanties métier suivantes s’appliquent à chaque changement. Les fonctions futures de QR par affiche ou d’analyse de performance restent des chantiers séparés.

## Contexte indispensable

QRowg relie la page publique d’un commerce à des QR et des supports physiques. Le Studio transforme les faits publiés en créations visuelles. Les quatre annonces connectées sont Soirée, Fermeture exceptionnelle, Horaires et Programme. Plat du jour/formule, Cocktail/nouveauté et Recrutement sont saisis manuellement. Les créations manuelles restent indépendantes des publications de page.

Formats existants — Story et rappel 1080 × 1920 PNG, Post 1080 × 1350 PNG, A4 PDF issu d’un rendu 1654 × 2339. Un programme peut avoir plusieurs écrans. Chaque support suit sa version publiée. Une modification ultérieure rend les supports antérieurs obsolètes.

Le Studio comporte Créations, Créer, Modèles, Réglages et un éditeur Publier/Texte/Style. Vingt styles, sélection de page, aperçu agrandissable, brouillon local, Annuler/Rétablir, ZIP avec légende, partage natif, ICS et retouches par format existent déjà. Les abonnés Multi-sites disposent du Studio et les autres formules d’une démonstration.

Stack déclarée — Next.js 16 App Router, React, TypeScript strict, Supabase avec RLS et Storage privé, Vercel, Vitest et Playwright. Vérifier les versions installées.

## Invariants à préserver

- Publication externe effectuée par le gérant, puis déclaration explicite par support.
- Données issues de la page ou de la saisie humaine. Dates et heures lues dans du texte libre à confirmer.
- Le Studio corrige uniquement ses créations. La page publique reste gérée par son éditeur.
- Un échec Studio laisse réussir la publication de page.
- E-mails réels soumis à autorisation explicite. Préserver la désactivation de STUDIO_ENVOI.
- Mention sanitaire et relecture humaine par version pour l’alcool. Une visite d’écran ou une récupération de fichier ne vaut jamais relecture.
- Contrôles de formule, rôle, équipe, page et création côté serveur. Fichiers privés et photos issues des sources autorisées.
- Mesures et logs sans textes d’annonce, photos ni informations personnelles inutiles.
- Français, vouvoiement, noir et or, conseil de style déterministe identifié comme tel.
- Préserver la scène commune à l’aperçu et à l’export, les reprises d’export, le traitement idempotent et l’association des fichiers à leur version.

## Inspection avant toute modification

1. Lire les instructions du dépôt, l’état Git, package.json, le lockfile, les configurations et les scripts de validation. Protéger les modifications utilisateur.
2. Repérer les routes /dashboard/studio et /dashboard/studio/[id], les composants responsive, les tokens, parcours.ts, composer, RenduScene et les primitives d’accessibilité.
3. Tracer sélection de page, format actif, onglet actif, vérifications, état du brouillon, export et déclaration de publication. Repérer l’origine du scroll et des éventuels conteneurs imbriqués.
4. Inspecter les scénarios existants et les fixtures. Confirmer les observations de la vidéo sur l’interface actuelle avec données de test. Une correction déjà présente exige uniquement une vérification.
5. Présenter brièvement les fichiers concernés et l’ordre de réalisation, puis commencer. Continuer les choix réversibles nécessaires au périmètre.

## Direction artistique et paramètres de départ

Réutiliser les tokens existants. Pour les valeurs absentes, partir d’une gouttière mobile de 16 px, d’espacements de 8–12 px dans un groupe et 20–24 px entre sections. Prévoir des cibles de 44 × 44 px au minimum comme objectif de confort du projet, et des champs de saisie autour de 16 px. Adapter les valeurs au rendu réel.

Distinguer fond, surface et sélection par des teintes lisibles. Réserver l’or plein à l’action dominante de la zone. Garder les autres boutons suffisamment contrastés. Utiliser un libellé et une icône lorsque la couleur seule serait ambiguë. Conserver un focus visible.

L’aperçu garde les proportions complètes du format. La couleur de l’interface est indépendante de la palette de l’affiche. Les modifications de palette et de taille de texte des modèles passent par le moteur commun.

## Ce qui existe désormais dans la vidéo

La galerie est à deux colonnes avec un aperçu principal par style. Le choix de page est explicite. L’accueil montre des accès directs « Vérifier la date », « Relire l’annonce », « Ouvrir le rappel ». Les annonces de Créer sont réparties en deux groupes. L’éditeur dispose d’un agrandissement d’aperçu. Les réglages montrent que la mention sanitaire est ajoutée d’office. Réutiliser ces changements.

## 1. L’éditeur doit garder l’action accessible

**Constat observé vers 00:40–01:20.** L’en-tête, les deux validations, les onglets, les formats et l’aperçu s’empilent avant les téléchargements. Un message sous l’aperçu demande de remonter « en haut ». L’utilisateur doit donc parcourir la page dans les deux sens.

**Disposition demandée sur téléphone**

1. En-tête compact avec retour, titre et page.
2. Résumé « 2 vérifications » quand il reste des décisions.
3. Onglets Publier, Texte, Style.
4. Format sélectionné et contenu de l’onglet.
5. Action du support courant au voisinage du visuel dans Publier.

Afficher « Vérifier la date » ou « Relire cette version » à la place d’une action d’export tant que ce blocage existe. Ce bouton ouvre la vérification correspondante et place le focus au bon endroit. Après validation, revenir au support précédemment choisi. Remplacer le message « Réglez d’abord… en haut » par cette action directe.

Pour une ouverture depuis « Vérifier la date » dans l’accueil, ouvrir immédiatement le point date. Pour une ouverture dans Style ou Texte, garder le résumé compact tout en rendant les décisions accessibles. La relecture alcool doit permettre de consulter les visuels de la version courante. Une ouverture de l’éditeur ne vaut jamais relecture.

La hauteur doit dépendre du contenu. Éviter les conteneurs fixes qui ajoutent des zones vides ou coupent un bouton. Au clavier mobile ouvert, retirer les éléments collants non indispensables.

**Acceptation**

- Depuis « Ouvrir le rappel », le format Rappel et son action sont atteints directement.
- Une action bloquée permet d’accéder à la vérification sans recherche manuelle.
- Après confirmation, le format, la page et la création restent identifiables.
- Aucun champ ou bouton n’est caché par une navigation fixe.
- Les contrôles côté serveur restent effectifs lorsqu’une route est appelée directement.

## 2. Montrer les réglages du format actif

**Constat observé vers 01:00–01:25.** « Affiche imprimée », fond blanc et QR sont visibles dans Style lorsque Story rappel ou Post est sélectionné. Cela laisse croire que ces options affectent le rendu affiché.

Afficher « Affiche imprimée » uniquement lorsque A4 est actif. Si ces réglages doivent aussi rester accessibles globalement, placer un lien « Régler l’affiche A4 » qui sélectionne A4 avant ouverture. Conserver les préférences lorsque l’utilisateur revient à Story.

Dans Style, ordre conseillé : style actuel, « Changer de style », couleurs/photos applicables, réglages propres au format, « Retouches » replié. La liste de tous les éléments retouchables vue vers 01:20 prend beaucoup de place. Afficher d’abord l’élément sélectionné et un bouton « Choisir un élément ». Ouvrir ensuite la liste existante. Garder la sélection directe dans l’aperçu et le clavier.

**Acceptation** : modifier fond blanc affiche immédiatement A4, changer de format conserve les réglages, un changement de style conserve l’avertissement de perte de retouches et les fonctions Annuler/Rétablir.

## 3. Simplifier la carte d’une tâche

**Constat observé vers 00:05–00:35.** Une rangée contient titre, statut puis un bouton situé sur une seconde ligne. Sur les supports en attente, le texte énumère Post Instagram, Story d’annonce et Story rappel. L’ensemble rend la liste longue.

Disposition à tester : miniature, titre et état à gauche, action courte à droite lorsque la largeur le permet. Sur très petit écran ou titre long, autoriser le retour à la ligne du bouton. Ne pas réduire la cible tactile pour maintenir une seule ligne.

Remplacer les inventaires de formats sur l’accueil par « 3 supports à préparer » ou « 3 supports à publier » selon l’état réel calculé. Le nombre doit exclure les supports écartés. Le détail reste dans l’éditeur. Pour un rappel, garder « À publier aujourd’hui ».

Le résumé de semaine peut devenir « Cette semaine · 2 soirées » avec une seconde information utile « 5 supports à publier », uniquement si le calcul correspond réellement aux supports concernés. Éviter de compter une création et ses supports comme une même unité. Conserver la précision dans le détail.

Le bouton doré principal continue de suivre la priorité métier. Les autres actions doivent conserver un contraste lisible. Vérifier les sous-textes gris sur les surfaces sombres à faible luminosité.

**Acceptation** : titres accessibles entièrement, statuts textuels, cibles tactiles confortables, aucune confusion sur le nombre de tâches, pas de défilement horizontal du document.

## 4. Le formulaire doit commencer par les informations de l’annonce

**Constat observé vers 01:30–01:45.** Après « Plat du jour ou formule », une sélection de styles apparaît avant le nom du plat, la description et le prix. Ces champs se retrouvent plus bas dans la page.

Ouvrir directement « Nom du plat ou de la formule », puis prix et description. Utiliser le style par défaut déjà choisi. Afficher sa miniature compacte avec « Changer de style » après les champs essentiels ou à proximité de l’accès aperçu. Conserver un aperçu consultable sans perdre la saisie.

Supprimer les chiffres décoratifs 1 et 2 si toutes les sections restent affichées simultanément. Conserver des titres utiles « Que voulez-vous annoncer ? » puis « Votre annonce ». Pour un type connecté, garder le choix « Depuis ma page » / « Saisir l’annonce » et la sélection d’événement lorsqu’elle existe.

L’entrée dans la vue de saisie doit amener au début du formulaire, avec une gestion du focus qui évite l’ouverture inopinée du clavier. Lors d’un changement de type après saisie, préserver les données de façon cohérente ou prévenir clairement avant leur perte selon les mécanismes existants.

**Acceptation** : nom et prix accessibles avant un carrousel de styles, brouillon conservé en ouvrant l’aperçu, retour à la sélection sans perte silencieuse.

## 5. Rendre les contrôles reconnaissables

**Constat observé vers 02:00.** Les lignes de mode dans Réglages ressemblent à du texte informatif. Ajouter un chevron et une surface de clic sur toute la ligne. Le résumé affiche « Soirée » et « Me proposer · 3 formats ». Ouvrir les réglages existants au toucher avec aria-expanded et une gestion de focus normale.

Le sélecteur de page doit garder un indicateur visible. Lors d’un changement, montrer une attente locale et empêcher toute confusion entre le nom de la page nouvelle et les résultats de l’ancienne. La vidéo montre brièvement plusieurs noms de page. Elle ne permet pas de confirmer le filtrage réel des créations. Vérifier ce point dans le dépôt et sur deux pages aux données distinctes.

La navigation basse possède un bouton global « Créer », alors que Studio possède son propre onglet « Créer ». Vérifier la destination du bouton global avant toute modification. Dans le contexte Studio, rendre sa destination explicite si elle reste globale, par exemple « Créer une page » dans le menu d’action concerné. Dans l’éditeur, privilégier les actions de la création et le retour Studio, comme le comportement déjà visible. Éviter un changement de destination silencieux d’un même bouton.

## 6. Améliorer les visuels eux-mêmes

**Constat observé sur Trilogie de whisky.** Le nom du commerce, la composition et le bas du visuel paraissent très petits dans les aperçus. La date rouge ressort peu sur fond bordeaux sombre. La Story comporte de grands espaces entre les informations.

Vérifier le PNG exporté à sa taille réelle puis à une taille d’affichage de téléphone. L’enregistrement est compressé et ne permet pas de mesurer précisément le contraste du fichier final.

Pour les modèles concernés, travailler dans le composer commun à l’aperçu et à l’export :

- Donner la priorité au titre, à la date et à l’heure lorsqu’elle existe.
- Agrandir la date et rapprocher les blocs de contenu lorsque la description est courte.
- Adapter la couleur secondaire pour garder la date lisible sur le fond choisi.
- Donner au commerce et à la mention sanitaire une taille lisible à l’usage réel.
- Conserver les proportions, les zones Instagram et l’intégralité de la mention.
- Tester un titre court, un titre long, une description absente et un programme multi-écrans.

Préserver la personnalité des styles. Valider chaque modification sur sa planche de recette et sur les formats Story, Post, Rappel et A4 concernés. Aucune valeur de date, d’heure ou de prix ne doit être ajoutée pour remplir l’espace.

## 7. Ordre de livraison et validation

| Ordre | Chantier | Effort indicatif | Vérification principale |
|---|---|---|---|
| 1 | Vérifications compactes et action contextuelle | M | Parcours date → relecture → récupération sans renvoi manuel en haut |
| 2 | Réglages limités au format actif | S | A4 uniquement, préférences préservées |
| 3 | Formulaire avant style | S/M | Premier champ utile immédiatement accessible |
| 4 | Cartes de tâches plus compactes | S/M | Temps pour trouver et ouvrir une tâche |
| 5 | Contrôles de Réglages et contexte de page | S/M | Deux pages distinctes, clics et clavier |
| 6 | Lisibilité des modèles | M | PNG/PDF et planches visuelles réelles |

Capturer avant/après sur les mêmes données à 360 et 390 px, puis contrôler la non-régression sur bureau. Tester également une petite largeur, du texte agrandi et le clavier ouvert. Adapter ces tailles au viewport CSS réel du téléphone, distinct des 512 pixels du fichier vidéo.

Exécuter les vérifications existantes appropriées et ajouter uniquement les tests utiles aux comportements modifiés. Vérifier le contrôle des exports sur version courante, le retour arrière, le changement de format, le partage indisponible et le brouillon. Une capture ne démontre pas le bon fonctionnement d’Instagram, du presse-papiers ou de l’impression. Décrire précisément les essais exécutés.

Livrer les fichiers modifiés, les captures comparatives, le résultat des contrôles, et les vérifications physiques encore nécessaires. Ne pas présenter une cause supposée comme un diagnostic confirmé.


## 8. Galerie, bureau et erreurs à couvrir

La galerie mobile à deux colonnes et son aperçu principal existent. Vérifier le détail d’un style avec sélection d’annonce et de format, le retour au même filtre et à la même position, ainsi que l’identification du style actuel. Une sélection ne doit être appliquée qu’au périmètre annoncé, création courante ou style par défaut. Préserver la confirmation existante si des retouches seraient perdues.

Sur bureau, conserver l’aperçu et le panneau en regard lorsque la largeur le permet. Basculer en une colonne selon le contenu. Aucun changement mobile ne doit réduire artificiellement la largeur des contrôles sur grand écran.

| Situation | Comportement attendu |
|---|---|
| Préparation en cours | État explicite, action protégée contre le double déclenchement |
| Échec de fichier | Réessayer pour le support concerné, autres supports accessibles |
| Partage annulé | Retour silencieux au même support |
| Partage indisponible | Télécharger accessible, légende copiable séparément |
| Copie refusée | Texte sélectionnable et retour d’erreur compréhensible |
| Enregistrement échoué | Saisie conservée, possibilité de réessayer |
| Page changée pendant chargement | Données cohérentes avec la page affichée |
| Version changée pendant publication | Recalcul des validations et des actions sur la version courante |
| Fermeture de l’aperçu agrandi | Focus et position restaurés au déclencheur |
| Programme multi-écrans | Écran actif identifiable, accès à tous les fichiers |
| Date passée ou annonce retirée | Parcours métier existant préservé |
| Démonstration | Interaction fictive et isolation des mutations réelles préservées |

## 9. Parcours de recette et définition de terminé

Exécuter les parcours suivants sur des données de test représentatives.

- Depuis À faire, ouvrir une soirée avec date à confirmer, vérifier l’extrait lorsqu’il existe, corriger ou confirmer, relire la version concernée, puis récupérer le support.
- Depuis À faire, ouvrir le rappel du jour et récupérer ce format sans sélectionner manuellement un autre format.
- Créer une formule en renseignant nom et prix avant de consulter les styles, ouvrir l’aperçu puis revenir à la saisie.
- Modifier le style du Post, sélectionner A4, changer son fond et revenir au Post. Vérifier le périmètre de chaque changement.
- Changer entre deux pages aux données distinctes, puis revenir depuis une création. Vérifier les titres, couleurs, sources et actions.
- Consulter les modes d’une annonce, modifier un format, enregistrer puis vérifier la persistance.
- Ouvrir une création dont un support a été déclaré sur une ancienne version. Vérifier l’écart affiché et l’action proposée.

Captures avant/après sur données identiques à 360 et 390 px, contrôle à 320 px et sur bureau à 1440 px. Vérifier aussi une largeur intermédiaire, texte agrandi, focus clavier, safe area et clavier mobile. Les résolutions vidéo servent de référence visuelle uniquement.

Mesurer le nombre d’actions et de défilements sur le parcours principal avant/après. Fournir les temps uniquement lorsqu’ils ont été réellement mesurés dans des conditions comparables. L’émulation permet de vérifier la disposition. Les essais physiques iOS/Android, le partage Instagram et le tirage A4 sont consignés selon leur réalisation effective.

Faire passer typecheck, tests pertinents et build selon les commandes du dépôt et l’environnement disponible. Ajouter des tests ciblés aux transitions modifiées qui pourraient provoquer une perte de saisie, une confusion de page/format/version ou un contournement de validation. Pour les changements visuels simples, privilégier la vérification des écrans et des interactions existantes.

Terminé signifie que les corrections du périmètre ont été réalisées ou qu’un blocage concret est décrit, que les comportements existants sont préservés, et que les contrôles exécutés sont documentés. Indiquer clairement tout essai physique restant.

## 10. Livraison demandée à Claude Code

Fournir un compte rendu court avec les changements visibles, les chemins des fichiers modifiés, les captures avant/après disponibles, les commandes de validation et leurs résultats. Identifier les éventuels écarts avec le dossier et les décisions prises. Un défaut supposé doit être présenté comme restant à reproduire.

Travailler sur les fichiers du projet avec les outils disponibles et des données de test. La mise en production et les publications réelles suivent les autorisations explicites de la session.

## Prompt de lancement

Lis intégralement @QROWG_STUDIO_REFONTE_UX_UI_COMPLETE.md. Agis comme un développeur full-stack senior spécialisé en UX/UI mobile. Inspecte d’abord l’architecture, package.json, les instructions et les composants existants. Confirme les défauts sur la version actuelle, puis réalise les corrections des sections 1 à 6 dans l’ordre du tableau de la section 7. Applique aussi les contrôles des sections 8 et 9. Réutilise les mécanismes déjà présents, protège les brouillons et les règles métier. Poursuis jusqu’à une implémentation vérifiée. Termine par les modifications livrées, les captures comparatives et les résultats des contrôles, avec les éventuels blocages précis.
