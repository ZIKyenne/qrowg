# Studio QRowg — spécification UX/UI pour Claude Code

Complément à **QROWG_STUDIO_PROMPT_MAITRE_CLAUDE_CODE.md**. Appliquer ses règles métier, ses protections serveur et ses critères de mise en production. Ce document précise la disposition, la hiérarchie et les interactions du lot P1. Il s’appuie sur la vidéo de 3 min 08 et le dossier Studio. Les repères vidéo sont approximatifs. La vidéo montre le bureau. Les dispositions téléphone ci-dessous sont des spécifications à valider sur appareil.

## 1. Diagnostic vidéo et priorité

| Repère | Observation | Décision |
|---|---|---|
| 00:00–00:47 | Accueil sombre avec prochaines échéances et rangées à traiter. Dans l’éditeur, le visuel occupe la colonne centrale et plusieurs actions sont réparties dans la colonne droite. | Faire du prochain geste la première information de chaque rangée. Dans l’éditeur, rapprocher ce geste du format sélectionné et des éventuels blocages. |
| 00:48–01:04 | La galerie juxtapose trois miniatures par carte. En vue d’ensemble, elles se lisent surtout comme des palettes. | Donner plus de surface au visuel principal. Conserver la comparaison multi-format dans le détail du style. |
| 01:12–01:28 | Programme et Horaires sont montrés dans Créer. Les sept choix forment une rangée dense sur bureau. Un sélecteur de page est visible dans le flux. | Regrouper les choix sans ajouter d’étape et rendre la page source explicite dès l’entrée. Utiliser le sélecteur existant et sa valeur comme référence. |
| 01:36–02:00 | En passant de Publier à Style, le visuel reste au centre. Dans les exemples Horaires, le rouge et le texte très sombre ou petit demandent une vérification de contraste selon le modèle. | Préserver le visuel pendant les changements d’onglet et contrôler séparément la lisibilité des exports sur téléphone et papier. |
| 02:16–02:32 | Le détail du style Pop montre trois aperçus et les types d’annonce dans une fenêtre. | Conserver cette capacité. Sur téléphone, afficher un format à la fois avec un sélecteur de format et un bouton de validation explicite. |
| 02:40–03:04 | Les réglages juxtaposent identité, style et automatisation. Sur bureau, un grand espace latéral subsiste alors que les contrôles sont serrés dans les sections. | Utiliser la largeur pour rendre les colonnes du tableau lisibles. Sur mobile, donner un accordéon par annonce avec l’effet du réglage visible dans son résumé. |

**Priorité d’exécution** : 1. Accueil et accès direct à une tâche. 2. Éditeur, validation et téléchargement sur téléphone. 3. Galerie et Créer. 4. Réglages. Capturer l’existant avant chaque modification et comparer les mêmes données après.

## 2. Direction visuelle

- Reprendre les tokens, icônes et primitives QRowg. Distinguer trois niveaux visibles : fond de page, surface de travail et surface sélectionnée. Sur les écrans très sombres de la vidéo, la séparation doit rester perceptible même si l’utilisateur baisse la luminosité.
- Garder l’or pour l’action principale et le focus lorsque le contraste le permet. Une action dorée pleine par zone. Les onglets sélectionnés utilisent un fond teinté, un trait ou un indicateur clair. Les erreurs et états ont un libellé lisible en plus de la couleur.
- Valeurs de départ à adapter au design system : gouttière mobile 16 px, espace de 12 px entre rangées, 20–24 px entre sections, cibles d’au moins 44 × 44 px. Texte d’action 14–16 px, titres de section 18–20 px, sous-textes limités aux informations utiles. Garder un focus clavier visible et vérifier le contraste texte/surface.
- Préserver les palettes propres aux visuels. L’or de l’interface ne modifie pas l’export. Pour l’aperçu, garder les proportions du format, sans recadrage. Autoriser un mode agrandi au toucher ou au clavier. Afficher le cadre des zones Instagram seulement à la demande.
- Réutiliser la typographie du tableau de bord. Palette, espacement et typo sont à valider par comparaison avec les autres écrans QRowg. Limiter les nouvelles variantes de composants.

## 3. Accueil — mettre la prochaine action au premier écran

**Ordre téléphone** : titre « Studio », sélecteur « Page : The Red Fish », onglets, « À faire », prochaines dates si utiles, créations, passées. Sur bureau, garder le sélecteur dans l’en-tête et donner la largeur aux rangées. Une préparation en cours reste visible, mais une tâche actionnable passe devant un suivi d’arrière-plan quand les deux coexistent. Conserver les erreurs de préparation et leur action « Réessayer ».

Chaque rangée contient une miniature secondaire, le titre, une seule raison courte et un bouton. Exemple : **« Trilogie de whisky · Sam. 19 déc. »**, **« Date à vérifier »**, **« Vérifier la date »**. Mettre la date dans le texte si elle distingue deux annonces. Lorsque le titre occupe plusieurs lignes, garder le bouton visible et afficher le titre complet à l’ouverture.

- Date ambiguë → **« Vérifier la date »**, focus sur la confirmation ou la correction.
- Alcool → **« Relire l’annonce »**, ouvre le volet et le visuel concerné.
- Jour J → **« Ouvrir le rappel »**, sélectionne et localise la Story rappel.
- Ancien visuel → **« Ouvrir l’affiche mise à jour »** ou nom du support concerné. Montrer la différence de date en premier si elle existe.
- Retour depuis l’éditeur : conserver l’onglet, la page choisie et la position utile lorsque le contexte est encore valide. En cas de page devenue inaccessible, utiliser le comportement sûr du routeur existant.

## 4. Éditeur — dissocier vérifier, télécharger et déclarer

### Bureau

Conserver deux colonnes : aperçu à gauche et panneau Publier/Texte/Style à droite. Sur grand écran, viser environ 55/45 si la largeur du panneau permet de lire ses actions. En largeur intermédiaire, basculer en une colonne dès que les libellés se chevauchent ou que le panneau exige une coupure artificielle. Garder le format actif visible, y compris l’écran d’un programme.

### Téléphone

Ordre initial : retour « Studio », titre et page, bloc de validation s’il y en a un, onglets, zone du format actif, puis liste des supports. Une ouverture depuis « À faire » amène directement à la tâche. L’aperçu compact ne doit pas repousser le premier geste de publication. Prévoir **« Agrandir l’aperçu »** pour relire le visuel entier et fermer avec restauration du focus. Dans Texte, éviter qu’un aperçu collant réduise la fenêtre de saisie lorsque le clavier est ouvert.

Si une barre basse est ajoutée, elle reproduit uniquement l’action principale du support courant. Tenir compte de la barre basse existante et de la zone sûre. Ne pas masquer le dernier champ, le bouton précédent ou le clavier. Supprimer ce doublon lorsque l’action principale est déjà visible dans le viewport.

### États et libellés

| État | Action principale | Retour visuel |
|---|---|---|
| Date à vérifier | **Vérifier la date** | Extrait exact de la version publiée si disponible. « Corriger » focalise le premier champ en cause. |
| Relecture alcool | **Relire l’annonce** | Ouvrir les éléments nécessaires à la relecture sans contourner les validations de version. |
| Export manquant | **Préparer le fichier** | **« Préparation en cours… »**. Éviter de redéclencher la même action pendant son exécution. |
| Export échoué | **Réessayer** | Conserver le nom du support et l’état des autres exports. |
| Export prêt | **Partager** si disponible, sinon **Télécharger** | Garder l’autre voie accessible si elle est disponible. Légende copiable séparément pour le post. |
| Fichier récupéré et support actif | **C’est publié** ou **C’est affiché** | Une action explicite reste nécessaire pour déclarer le support. |
| Version devenue ancienne | **Ouvrir le visuel mis à jour** | Afficher le changement concret si connu, puis les supports touchés. |

Préserver préparer tous les fichiers manquants, relance groupée et ZIP. Les placer ensemble dans Publier sous un libellé **« Tous les fichiers »** si un regroupement est nécessaire pour éviter la concurrence visuelle avec le support actif. Les états de copie, de chargement et d’échec sont annoncés de façon accessible. L’annulation du partage reste silencieuse.

## 5. Créer, Modèles et Réglages

### Créer

- Grouper les sept types en **« Depuis votre page »** et **« À saisir »** uniquement si cette présentation rend la distinction plus claire avec les parcours actuels. Un type connecté garde le choix de saisie manuelle. Garder le type sélectionné visible pendant le formulaire.
- Pour une annonce connectée, afficher la page résolue et utiliser un seul contrôle de changement de source par étape. Quand plusieurs soirées existent, afficher titre, date et état de la création correspondante. Pour les trois annonces manuelles, commencer directement par les champs utiles.
- Mobile : ordre formulaire puis aperçu, avec accès **« Voir l’aperçu »** dès qu’il devient utile, et garder l’action de préparation accessible. Bureau : aperçu en regard. Préserver les champs de signature repliés et la prévisualisation en direct.

### Modèles

- Sur la carte, mettre en avant un format principal commun à toutes les cartes pour faciliter la comparaison. Garder le nom, l’indicateur **« Votre style »** et une action **« Voir le style »**. Dans le détail, conserver les sept annonces et tous les formats. Afficher la raison du conseil à la demande.
- Détail sur téléphone : une prévisualisation visible à la fois, sélecteur Story/Post/A4 selon les formats disponibles, accès aux annonces, puis **« Choisir ce style »**. Conserver le retour à la même position de galerie sans effacer le filtre. À largeur étroite, choisir une ou deux colonnes selon la lisibilité réelle. Éviter la troncature de l’état sélectionné.

### Réglages

- Regrouper **« Vos pages »**, **« Style par défaut »** et **« Quand vous publiez votre page »**. Sur bureau, aligner nom d’annonce, mode et formats dans un tableau. Sur téléphone, un résumé par annonce, par exemple **« Soirée · Me proposer les visuels »**, s’ouvre sur mode et formats. Préserver une validation claire si un dernier format ne peut être retiré.
- La barre d’enregistrement n’apparaît qu’en cas de modification. Son message d’échec conserve les valeurs saisies. Le mode automatique et l’e-mail suivent leur disponibilité réelle selon le compte et les flags. Le style global et le style de la création restent deux réglages distincts.

## 6. Recette pour Claude Code

1. Inspecter les composants et scénarios Playwright du prompt maître. Utiliser les bancs existants. Capturer avant/après à 360, 390, 768 et 1440 px avec exemples identiques. Vérifier aussi 320 px pour les cas limites, l’agrandissement du texte et le clavier physique.
2. Tester l’accueil vide, deux pages, rappel du jour, date à confirmer, alcool, conflit, annonce retirée, partage indisponible, export en échec, version obsolète, programme multi-écrans, réglages non enregistrés et démo.
3. Critères : aucun défilement horizontal de la page, aucun bouton recouvert, action terrain visible ou atteignable directement depuis « À faire », nom de la page identifiable, ordre du focus cohérent. Vérifier clavier ouvert, orientation, zoom, retour arrière et fermeture des fenêtres de détail.
4. Recette Red Fish : partir de l’accueil, ouvrir un rappel prêt, récupérer le fichier, puis déclarer le support. Comparer clics et temps avec le parcours précédent. Faire un deuxième essai avec date à confirmer, puis un troisième avec une affiche mise à jour. Documenter les gestes observés. Effectuer le partage réel sur un compte de test avec iOS et Android lorsque les appareils sont accessibles.
5. Contrôler au moins un visuel Horaires sombre et un visuel Snack rouge sur mobile et A4. Vérifier les horaires longs, la couleur du texte, la mention sanitaire et le QR sur papier. Corriger les associations de couleurs des modèles au niveau de la scène partagée si une faiblesse est confirmée.
6. Livrer la liste des composants modifiés, les captures comparatives disponibles, les tests exécutés et les vérifications physiques restantes. Préserver le comportement métier des exports, les validations, les droits d’accès et l’indépendance de la publication de la page.

## Commande de démarrage

> Lis @QROWG_STUDIO_PROMPT_MAITRE_CLAUDE_CODE.md puis @QROWG_STUDIO_UX_UI_CLAUDE_CODE.md. Explore le dépôt et vérifie les lots P0 concernés. Capture l’interface actuelle à données de test. Implémente ensuite les améliorations UX/UI de l’accueil et de l’éditeur, puis de Créer, Modèles et Réglages. Réutilise les composants existants. Termine avec les captures comparatives, les résultats des tests et les points de recette physique qui restent à vérifier.
