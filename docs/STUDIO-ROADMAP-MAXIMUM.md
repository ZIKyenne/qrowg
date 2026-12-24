# Studio QRowg — feuille de route « l'outil poussé à son maximum »



Revue du 20 décembre 2026, faite sur le code en ligne à v587 (plus v588, le programme sur l'écran 16:9).

Ce document remplace, pour la suite du travail, la liste d'étapes de `docs/STUDIO-FEUILLE-DE-ROUTE.md` (dont les six étapes sont codées) : il dit ce qu'il reste à faire pour que l'outil soit compris sans notice, utilisable d'une main sur un téléphone, et sans défaut connu.



---



## 0. Comment cette revue a été faite



**Ce qui a été regardé**



| Quoi | Comment |

|---|---|

| Accueil, création, galerie, calendrier, réglages (`app/dashboard/studio/*`) | lecture intégrale du code + captures téléphone (390 px) et bureau (1440 px) sur le banc `e2e-harness/studio` |

| Éditeur d'une création (`app/dashboard/studio/[id]/*`) | lecture intégrale + captures des trois onglets, téléphone et bureau |

| Serveur : actions, routes `api/studio/**`, écran du bar, cron, moteur, rendu, publication, récapitulatif | lecture intégrale |

| Visuels : 80 styles × 14 annonces × 5 formats | mesures de corps réels (scène) et planches regardées, lots v573 → v588 |



**Ce qui n'a pas été regardé, et qui limite ce document**



- Aucun essai sur un vrai téléphone, une vraie story Instagram, une impression, la télé d'un bar.

- Aucune session d'un vrai gérant observée : les défauts de compréhension sont déduits de l'écran, pas constatés.

- La production n'a pas été interrogée cette nuit (pas de journal, pas de mesure d'usage relue).

- Les constats marqués **[à vérifier]** demandent un écran réel ou l'onglet Réseau en production avant d'être tenus pour vrais.



**Comment lire un chantier**



Chaque ligne porte : un identifiant, le constat (avec le fichier), ce que subit le gérant, la correction, le critère qui dit « c'est fait », une taille (**S** moins d'une demi-journée, **M** une journée, **L** deux à trois jours, **XL** une semaine) et qui décide (**seul** = je peux le faire sans vous ; **vous** = il me faut une décision ou un geste de votre part).



---



## 1. Verdict



### Ce qui est solide (à ne pas casser)



- **Le moteur de visuels.** 80 styles, 14 types d'annonce, 5 formats plus les papiers et le fichier d'imprimeur ; l'aperçu est la même scène que le fichier. C'est l'actif du produit.

- **La sécurité des données.** Toute action passe par le contrôle d'appartenance ; rien n'est cru du navigateur ; les liens signés sont comparés à temps constant ; les fichiers sont privés.

- **Le filet contre la perte.** Brouillon local, enregistrement automatique, conflit de version refusé par le serveur, annuler/rétablir.

- **Les cibles tactiles.** 44 px tenus presque partout.

- **Les drapeaux.** Ce qui est éteint est invisible : pas de bouton mort.

- **« À faire ».** Une action par ligne, la première seule en doré, et l'éditeur s'ouvre sur ce qui bloque.



### Les douze défauts qui comptent le plus



| # | Défaut | Où le voit-on | Chantier |

|---|---|---|---|

| 1 | Les fichiers sont probablement marqués « téléchargés » sans clic en production : les boutons de téléchargement sont des liens que Next précharge, et la route écrit à chaque lecture | Publier | A1 |

| 2 | Changer d'onglet sur l'accueil détruit la saisie en cours (Créer) et les réglages non enregistrés | Accueil | B1 |

| 3 | Quitter l'éditeur par « ← Studio » dans les 2,5 s qui suivent une frappe laisse le texte hors du serveur | Éditeur | B2 |

| 4 | Sur téléphone, la première action de l'éditeur est sous l'écran : en-tête de six étages, aperçu à 30 % de la hauteur | Éditeur | D1 |

| 5 | Six mots pour deux choses : annonce, création, visuel, support, fichier, format ; « Modèles » et « Styles » pour le même onglet ; « publier » pour la page et pour le visuel | Partout | C1 |

| 6 | L'onglet « Publier » ne publie pas ; « C'est publié » se lit comme un ordre | Éditeur | C2 |

| 7 | Un échec (fichier, enregistrement, préparation) ne dit jamais pourquoi, et ne se relance pas seul | Éditeur, accueil | G1-G4 |

| 8 | Une lecture ratée de la base s'affiche comme « vous n'avez rien » | Accueil, écran du bar | A2, A3 |

| 9 | La même création apparaît dans quatre blocs de l'accueil ; la grille des créations arrive en cinquième position ; ni recherche ni filtre | Accueil | E1, E2 |

| 10 | Le jargon d'imprimeur (tracés, CMJN, fonds perdus) et les numéros de version sont montrés au gérant | Éditeur | C4, C5 |

| 11 | La préparation de plusieurs créations se fait dans une fonction sans durée déclarée ; les rendus sont en série | Serveur | J1, J2 |

| 12 | Les onglets, groupes de choix et cartes de la galerie ne sont pas utilisables au clavier ni annoncés correctement | Partout | I1-I3 |



---



## 2. Les principes qui tranchent



Chaque chantier ci-dessous applique l'un de ces huit principes. Quand deux solutions se valent, c'est eux qui décident.



1. **Deux mots, pas six.** Une *annonce* (ce que le gérant veut dire) a des *visuels* (ses images). Tout le reste disparaît de l'interface.

2. **Un écran, une action dorée.** Le gérant ne choisit jamais entre deux boutons de même poids.

3. **L'image d'abord.** Sur téléphone, l'aperçu occupe l'écran ; les réglages viennent par-dessus, pas en dessous.

4. **Rien ne se perd.** Aucune navigation, aucun onglet, aucun échec réseau ne fait disparaître une saisie.

5. **Un échec dit sa cause et son issue.** Jamais « Réessayez. » seul.

6. **Le métier de l'imprimeur reste chez l'imprimeur.** Le gérant lit « Fichier pour votre imprimeur » ; le détail technique est replié.

7. **Ce qui est dit est vrai.** Pas de « vos changements s'enregistrent » pendant qu'ils ne s'enregistrent pas ; pas d'exemple dans l'aperçu qui ne sera pas dans le fichier.

8. **Lisible à trois mètres, lisible au pouce.** Un texte utile ne descend pas sous 24 px sur un visuel de 1080, ni sous 13 px dans l'interface.



---



## 3. Le lexique cible



À appliquer d'un seul geste (chantier C1), avec un banc qui interdit les mots retirés dans les fichiers de l'interface.



| Aujourd'hui | Demain | Pourquoi |

|---|---|---|

| création, projet, annonce | **annonce** | c'est le mot du gérant |

| support, fichier, format, visuel | **visuel** (et « format » seulement pour choisir Story / Post / Affiche) | « support » n'est défini nulle part |

| Modèles (onglet), style, modèle | **Styles** | tout le contenu de l'onglet dit déjà « style » |

| publier (la page) | **mettre à jour ma page** | « publier » reste réservé aux visuels |

| Publier (onglet de l'éditeur) | **Récupérer** ou **Mes visuels** (à trancher, voir § 7) | l'onglet prépare et télécharge, il ne publie pas |

| C'est publié / Annuler | **Marquer comme publié** / **Remettre à publier** | « Annuler » veut déjà dire défaire une modification |

| Je ne le publie pas | **Je n'utilise pas ce visuel** | plus direct |

| version 3 | *(rien)* ; « Enregistré » | notion interne |

| À trancher | **Deux textes différents : choisir** | dit quoi faire |

| Parle d'alcool : relecture | **Mention alcool à relire** | idem |

| Écran du bar (16:9), Écran 16:9 | **Écran de la salle** | vaut pour un restaurant ou une boutique |

| Story rappel, Story rappel (jour J), rappel | **Story du jour J** | un seul nom |

| Affiche A4, Affiche imprimée | **Affiche** | le papier se choisit ensuite |

| Retouches fines | **Déplacer et redimensionner** | dit le geste |

| Couleur d'accent | **Couleur principale** | mot courant |

| pendant le pilote | *(retiré)* | jargon interne |

| Préparer / Créer (six tournures) | **Préparer** quand la source est la page, **Créer** quand on saisit | deux verbes, deux gestes |



---



## 4. Les chantiers



### Étape A — Corriger ce qui est faux aujourd'hui



Des comportements qui trompent le gérant ou faussent les mesures. À faire avant tout le reste.



**A1 — Les téléchargements ne passent plus par un lien préchargé.** *(S, seul)* — **fait, v589** (reste la confirmation en production)

- Constat : `PanneauPublier.tsx:216, 228, 264` rendent « Télécharger » et « Tout télécharger » avec `ButtonLink`, donc un `<Link>` de Next vers `/api/studio/fichier` et `/api/studio/pack`. La doc de cette version de Next (`link.md`, § prefetch) dit qu'un lien visible est préchargé en production. La route (`api/studio/fichier/route.ts:50-56`) écrit `telecharge_le`, un événement et une mesure à chaque lecture, et télécharge le fichier depuis le stockage.

- Ce que subit le gérant : l'étape dorée peut sauter à « Marquer comme publié » sans qu'il ait rien téléchargé ; vos mesures du parcours comptent des téléchargements qui n'ont pas eu lieu ; chaque ouverture du panneau lit tous les fichiers dans le stockage.

- Correction : `ButtonLink` rend un `<a>` simple pour toute adresse `/api/…` (une route n'est pas une page) ; les deux routes ignorent une requête de préchargement (en-têtes `Next-Router-Prefetch` / `RSC`) ; même chose pour le lien « Relier mon compte Instagram » (`ReglagesDuStudio.tsx:227, 236`).

- Fait quand : un banc rend le panneau et constate des `<a>` sans préchargement ; un banc appelle la route avec l'en-tête de préchargement et constate qu'aucune ligne n'est écrite. **[à confirmer dans l'onglet Réseau en production avant et après]**

- À faire ensuite, par vous ou avec moi : regarder dans les mesures si le taux « fichier récupéré » chute après la correction ; s'il chute, les chiffres d'avant étaient faux.



**A2 — Une lecture ratée ne s'affiche plus comme une liste vide.** *(S, seul)* — **fait, v591**

- Constat : `studio/page.tsx:43, 64` — aucune des sept lectures ne regarde `.error`.

- Ce que subit le gérant : sur une panne passagère, il lit « Vos premières annonces arrivent ici » et croit ses annonces perdues.

- Correction : rendre l'état « lecture ratée » avec « Réessayer » (la primitive `LectureRatee` existe).

- Fait quand : un banc fait échouer la lecture et trouve le message et le bouton.



**A3 — La télé garde ses annonces pendant une panne.** *(S, seul)* — **fait, v592**

- Constat : `app/auth/ecran/page.tsx:39-41` — une erreur donne `scenes = []`, l'écran affiche « Aucune annonce en cours » dix minutes.

- Correction : signaler la panne au composant ; `BoucleEcran` garde sa dernière liste.

- Fait quand : un banc simule l'erreur à la relecture et retrouve les annonces précédentes.



**A4 — Un fichier « prêt » dont l'objet a disparu se refait.** *(S, seul)* — **fait, v600** (la ligne passe en échec à la lecture ratée ; `_relancer` reste sans lecteur, il n'en a plus besoin)

- Constat : `api/studio/fichier/route.ts:49` répond « Relancez l'export », mais `assurerExport` rend la main dès que la ligne est « prêt » et son paramètre `_relancer` n'est lu nulle part (`moteur.ts:356, 374`).

- Ce que subit le gérant : une erreur à chaque téléchargement, jusqu'à ce qu'il modifie l'annonce.

- Correction : sur un échec de lecture, passer la ligne en échec ; brancher `_relancer`.

- Fait quand : un banc retire l'objet du stockage, télécharge, relance, et obtient le fichier.



**A5 — Les réglages cessent de dire « modifié » après un enregistrement réussi.** *(S, seul)* — **fait, v599**

- Constat : `ReglagesDuStudio.tsx:58-59, 69, 128` et `actionsDuCompte.ts:250` — le serveur retire le « @ » du compte Instagram que le champ invite à taper ; l'état local n'est pas resynchronisé.

- Correction : normaliser avant de comparer et resynchroniser après succès.



**A6 — Une copie d'annonce ne s'affiche plus « prête » quand elle ne l'est pas.** *(S, seul)* — **fait, v593**

- Constat : `actions.ts:419-438` écrit l'état « prêt » en dur alors que la date à confirmer et la mention alcool sont recopiées ; pas de plafond de débit.

- Correction : état recalculé, plafond comme pour la création.



**A7 — Une annonce supprimée ne renaît plus quand la page change.** *(M, vous)* — **fait, v716** (« Ne plus suivre cette soirée » : trace gardée, marqueur `NON_SUIVIE`)

- Constat : `actions.ts:468-481`, `moteur.ts:292-333` — supprimer une soirée venue de la page, puis corriger l'heure sur la page, recrée l'annonce.

- Décision attendue : pour une annonce venue de la page, « Supprimer » devient-il « Ne plus suivre cette soirée » (trace gardée), ou la suppression reste-t-elle définitive avec la trace d'une clé supprimée ? Je recommande la première : elle dit ce qui se passe.



**A8 — L'aperçu de « Créer » ne montre plus ce qui ne sera pas dans le fichier.** *(S, seul)* — **fait, v606** (les textes d'exemple ne sont pas estompés : cela demanderait de toucher au rendu)

- Constat : `CreerUneAnnonce.tsx:178-179, 197` — un champ facultatif vide garde son exemple (« Entrée libre ») dans l'aperçu, mais pas dans le fichier.

- Correction : l'exemple ne reste que pour les champs obligatoires ; les textes d'exemple sont estompés, et la légende le dit.



**A9 — Les trois textes sur la mention sanitaire disent la même chose.** *(S, seul)* — **fait, v594 (texte à relire)**

- Constat : `champs.ts:16, 79`, `ecriture.ts:33`, `ReglagesDuStudio.tsx:216-220` se contredisent (« réglable dans les Réglages » contre « ne se retire pas »).



**A10 — Les messages faux hors Instagram.** *(S, seul)* — **fait, v596**

- Constat : `EditeurStudio.tsx:428-432`, `PanneauPublier.tsx:227` — pour l'affiche et l'écran, le partage dit « collez la légende sous la publication » et « ouvrez Instagram ». Le presse-papiers est remplacé avant que le partage réussisse.

- Correction : message selon le visuel ; la légende n'est copiée que pour story, post et carré, et après succès.



---



### Étape B — Ne plus rien perdre



**B1 — Les onglets de l'accueil gardent leur état.** *(M, seul)* — **fait, v605** (onglets gardés montés et masqués ; l'avertissement avant de quitter des réglages modifiés n'a plus d'objet, rien n'étant jeté)

- Constat : `StudioAccueil.tsx:186-189` monte chaque onglet sous condition. Passer de Créer à Styles pour regarder un style, puis revenir, vide le formulaire. Le bouton « Changer de style » des Réglages change d'onglet et jette donc les réglages non enregistrés.

- Correction : remonter la saisie de Créer et l'état des Réglages dans `StudioAccueil` (ou garder les onglets montés et masqués) ; avertir avant de quitter des réglages modifiés.

- Fait quand : un banc saisit, change d'onglet, revient, et retrouve la saisie.



**B2 — Quitter l'éditeur envoie ce qui reste.** *(S, seul)* — **fait, v590 + v681** (le lien de retour attend la fin de l'envoi, ce qui a été tapé pendant un envoi en vol compris)

- Constat : `useSauvegardeAuto.ts:56-65` — le minuteur de 2,5 s est effacé au démontage sans envoi ; la navigation interne (« ← Studio ») ne déclenche ni `beforeunload` ni `visibilitychange`.

- Correction : envoyer au démontage, et faire attendre le lien de retour tant qu'il reste une modification.

- Fait quand : un banc tape, quitte aussitôt, et trouve le texte en base.



**B3 — Changer de style n'écrase plus un texte en attente.** *(S, seul)* — **fait, v609**

- Constat : `EditeurStudio.tsx:165, 287-294`, `PanneauStyle.tsx:75` — pendant l'essai d'un style l'enregistrement est suspendu mais l'onglet Texte reste ouvert ; « Prendre ce style » remet l'état du serveur. Le bouton n'a ni attente ni désactivation.

- Correction : enregistrer avant de changer de style ; état d'attente sur le bouton.



**B4 — Essayer un style ne laisse plus l'aperçu et les fichiers en désaccord.** *(S, seul)* — **fait, v613**

- Constat : `EditeurStudio.tsx:162, 176-178` contre `PanneauPublier.tsx:128, 216` — avec un essai ouvert, on peut aller sur Publier : grand aperçu dans le style essayé, fichiers dans l'ancien.

- Correction : quitter l'onglet Style clôt l'essai (avec la question « Garder ce style ? »).



**B5 — L'enregistrement retente seul, et l'interface dit la vérité.** *(M, seul)* — **fait, v602 (retour du réseau) et v611 (délai croissant, cinq phrases) ; l'en-tête n'a pas de bouton « Réessayer » à côté de « Non enregistré » : le bouton « Enregistrer » en tient lieu**

- Constat : `useSauvegardeAuto.ts:8, 57` — après une coupure réseau, rien n'est retenté tant que le gérant ne modifie rien ; cinq phrases continuent d'affirmer « vos changements s'enregistrent » (`PanneauPublier.tsx:67`, `PanneauStyle.tsx:66, 121`, `DecisionsDuProjet.tsx:40`, `EditeurStudio.tsx:549`).

- Correction : retenter au retour du réseau puis avec un délai croissant ; ces phrases lisent l'état réel ; un indicateur permanent dans l'en-tête (« Enregistré » / « Enregistrement… » / « Non enregistré — Réessayer »).

- Fait quand : un banc coupe le réseau, le rétablit, et voit l'enregistrement partir seul.



**B6 — Trois gestes destructeurs demandent confirmation ou offrent « Annuler ».** *(S, seul)* — **fait, v615**

- `LegendeDuProjet.tsx:41, 54` : une pastille remplace toute la légende écrite à la main.

- `ChoixDeLaPhoto.tsx:97` : refuser une photo proposée retire aussi la photo en place.

- `CreerUneAnnonce.tsx:285-286` : « Reprendre votre dernière annonce » écrase ce qui est tapé.

- `GalerieDesStyles.tsx:118-126` : « Choisir » remplace les styles choisis annonce par annonce.

- `ReglagesDuStudio.tsx:237-242` : « Retirer ce compte » agit au premier toucher.

- Correction : un toast avec « Annuler » (geste réversible) ou une confirmation en deux temps (geste irréversible), la même partout.



**B7 — « Cette annonce concerne de l'alcool » explique ce qu'elle entraîne.** *(S, seul)* — **fait, v614**

- Constat : `EditeurStudio.tsx:362-364` — irréversible, agit au premier clic.

- Correction : une confirmation qui dit : mention ajoutée sur le visuel, relecture à chaque modification, ne se retire pas.



**B8 — Un compte sans Studio ne tape plus dans le vide.** *(S, seul)* — **fait, v612** (textes et aperçu ; les réglages de l'onglet Style étaient déjà figés)

- Constat : `EditeurStudio.tsx:347-348, 524` — champs modifiables, rien ne s'enregistre, et l'écran dit le contraire.

- Correction : lecture seule, avec la raison et le lien vers la formule.



**B9 — « Annuler » ne défait plus lettre par lettre.** *(S, seul)* — **fait, v610**

- Constat : `EditeurStudio.tsx:204-208` — chaque frappe empile un état (50 au plus) : une phrase tapée chasse de l'historique le changement de style.

- Correction : regrouper les frappes d'un même champ, comme les gestes le sont déjà (`memeGeste`).



**B10 — Les écritures sans numéro de version ne s'écrasent plus.** *(S, seul)* — **fait, v616** (second verrou sur `maj_le`, sans migration)

- Constat : renommer depuis la liste pendant l'enregistrement d'une légende perd l'un des deux (`actions.ts:454`, `ecriture.ts:136`).



---



### Étape C — Comprendre sans notice



**C1 — Le lexique, d'un seul geste.** *(L, vous pour les mots, seul pour l'exécution)* — **fait, v723** (tableau du § 3 appliqué, `FORMATS` forme courte/longue, banc `lexique.test.ts`)

- Appliquer le tableau du § 3 dans tous les fichiers de l'interface, les messages du serveur et les e-mails.

- Ranger tous les libellés de format dans une seule table (`FORMATS`), avec une forme courte et une forme longue : aujourd'hui `scene.ts:40-46` et `projets.ts:95` en donnent deux jeux.

- Banc : une liste de mots interdits dans les fichiers de l'interface (« support », « création », « modèle », « pilote », « version N »…).

- Décision attendue : valider le tableau, en particulier le nom de l'onglet « Publier » (§ 7, question 1).



**C2 — L'onglet « Publier » dit ce qu'il fait.** *(M, vous)* — **fait, v743** (les trois temps écrits sous chaque visuel ; « Marquer comme publié » reste un bouton, pas une case)

- Constat : il prépare des fichiers et note ce que le gérant déclare avoir publié.

- Proposition : trois temps écrits en clair pour chaque visuel — **1. Préparé · 2. Téléchargé · 3. Publié** — avec une seule action dorée, celle du temps en cours. « Marquer comme publié » devient une case que l'on coche, pas un bouton doré. Un visuel écarté peut être repris (« Remettre à publier » manque aujourd'hui, `PanneauPublier.tsx:118-134`).



**C3 — Un premier usage guidé, en trois phrases.** *(M, seul)* — **fait, v666-667**

- Constat : ni l'accueil ni l'éditeur ne disent quoi faire à la première visite (`EditeurStudio.tsx:515, 572-588`).

- Correction : un bandeau refermable, mémorisé : « 1. Vérifiez le texte · 2. Choisissez un style · 3. Récupérez vos visuels ». Sur l'accueil vide, proposer d'abord les soirées que la page annonce déjà (`StudioAccueil.tsx:260-302` n'utilise pas `manques`).

- Fait quand : un banc ouvre l'éditeur pour la première fois, voit le bandeau, le ferme, ne le revoit plus.



**C4 — Le fichier d'imprimeur sans jargon.** *(S, seul)* — **fait, v665**

- Constat : `AutresPapiers.tsx:45-58` — deux rangées aux mêmes libellés (« Autres papiers : A5 A3 Chevalet », « Pour l'imprimeur : A5 A4 A3 ») ; l'explication (tracés, 300 points par pouce, fonds perdus, CMJN) est dans une infobulle, invisible au doigt, et n'arrive qu'après le geste.

- Correction : une question d'abord — « Qui imprime ? Moi / Un imprimeur » — puis le papier. Une phrase avant le clic : « Fichier à envoyer tel quel à votre imprimeur. » Le détail technique replié sous « Ce que contient ce fichier ».



**C5 — Les numéros de version sortent de l'interface.** *(S, seul)* — **fait, v663** (sauf la relecture des annonces d'alcool, liée à la question J13)

- `PanneauPublier.tsx:120`, `DecisionsDuProjet.tsx:121`, `EditeurStudio.tsx:172, 313`. Ils restent dans « Versions… ».



**C6 — Les libellés obscurs, un par un.** *(S, seul)* — **fait, v669 + v738** (« Mettre à jour le QR » v669 ; les cinq autres libellés v738, gardés par le banc du lexique)

- « le titre peut prendre la voix d'une autre », « Teinte du style », « Vérifier » sans objet (`PanneauPublier.tsx:235`), « créée à la main » (`StudioAccueil.tsx:248`), « Prêtes ou publiées » qui couvre aussi les annonces mises de côté.

- Le QR périmé demande un contournement manuel (`PanneauStyle.tsx:110`) : un bouton « Mettre à jour le QR ».



**C7 — Les champs disent s'ils sont facultatifs et combien il reste.** *(S, seul)* — **fait, v662**

- `EditeurStudio.tsx:347-348` : `facultatif` existe dans `champs.ts` mais n'est pas affiché ; `maxLength` coupe sans rien dire.



**C8 — Les réglages ne proposent que ce qui fonctionne.** *(S, seul)* — **fait, v664**

- `ReglagesDuStudio.tsx:32, 50` : le mode « Préparer à la publication (pendant le pilote, seulement si activé pour vous) » peut être choisi sans effet. Le griser avec « bientôt », ou le retirer tant que la fonction est éteinte.

- Un format décoché est barré et en pointillés (`:99-100`) : se lit « en erreur ». Pastille neutre, coche seule.



**C9 — Une aide en contexte, pas un manuel.** *(M, seul)* — **fait, v668**

- Un « ? » par onglet de l'éditeur, qui ouvre trois lignes : à quoi sert l'onglet, le geste le plus courant, le raccourci. L'aide clavier n'existe aujourd'hui que sous l'aperçu.



---



### Étape D — L'éditeur sur téléphone



C'est le chantier qui change le plus le ressenti. À faire avec vos yeux : je livre un avant/après sur banc, vous validez avant le lot suivant.



**D1 — Un en-tête d'une ligne, l'aperçu en grand.** *(L, vous sur maquette)*

- Constat (capture 390 × 844) : avant le premier bouton s'empilent le retour, le titre sur deux lignes, le badge, la page, « Renommer, dupliquer, versions… », le bandeau « Avant de publier », les onglets, les formats, l'aperçu (30 % de la hauteur), « Agrandir l'aperçu », « Voir les zones Instagram ». L'action dorée est collée en bas, à moitié sous la barre.

- Cible :

  - une barre d'une ligne : ← · titre tronqué · état d'enregistrement · menu ⋯ (renommer, dupliquer, versions, supprimer) ;

  - les formats en pastilles sur l'aperçu lui-même, le format actif ramené en vue ;

  - l'aperçu prend toute la hauteur libre ; « Agrandir » et « zones Instagram » deviennent deux icônes posées dessus ;

  - les trois onglets deviennent une feuille qui monte du bas (poignée, trois hauteurs : fermée, mi-hauteur, pleine) ;

  - l'action dorée dans une barre fixe, toujours visible, au-dessus de la zone sûre.

- Fait quand : sur 390 × 844 et 360 × 640, l'aperçu fait au moins 55 % de la hauteur et l'action dorée est entièrement visible sans défilement (mesuré par le relevé mobile instrumenté).



**D2 — Toucher l'aperçu ne fait plus sauter la page.** *(S, seul)* — **fait, v658** (à essayer au doigt)

- Constat : `EditeurStudio.tsx:471-473, 324` — depuis Publier ou Texte, un toucher bascule sur Style, ouvre « Retouches fines » et change la hauteur de l'aperçu.

- Correction : hors de l'onglet Style, un toucher agrandit ; un toucher sur un texte, dans l'onglet Texte, met le focus dans son champ (c'est le geste attendu : « je touche ce que je veux changer »).



**D3 — Une sortie visible quand un élément est choisi.** *(S, seul)* **[à vérifier sur téléphone]** — **fait, v674**

- Constat : `ApercuTactile.tsx:125-127` — quand la photo de fond est choisie, la prise couvre tout l'aperçu : on ne peut plus faire défiler, et il n'y a pas de bouton « Terminé ». La poignée d'agrandissement, posée à −22 px, est rognée par le conteneur pour un bloc en bord d'image.

- Correction : un bouton « Terminé » dès qu'un élément est choisi ; la poignée reste dans le cadre.



**D4 — « Partager » fonctionne sur iPhone.** *(S, seul)* **[à vérifier sur iPhone]** — **fait, v675** (préchargement non compté, partage noté à part)

- Constat : `EditeurStudio.tsx:420-436` — la feuille de partage est appelée après un téléchargement et une écriture au presse-papiers ; l'autorisation du geste peut avoir expiré.

- Correction : précharger le fichier dès qu'il est prêt, pour que le toucher appelle le partage directement.



**D5 — Les formats ne défilent plus hors de vue sans indice.** *(S, seul)* — **fait pour le Studio, v659-660 + v678** (fondu de bord, format ramené en vue ; textes du Studio à 13 px au moins en v678 ; le `Badge` partagé est passé à 13 px en v699 : D5 complet, vérifié le 24 déc.)

- `EditeurStudio.tsx:454-457` : fondu de bord, format actif ramené en vue. Textes de l'interface à 13 px au moins (aujourd'hui 11 et 12 px à plusieurs endroits, badges compris : `Badge.tsx:19`).



**D6 — Le clavier ne cache plus l'état.** *(S, seul)* — **fait, v660** (à essayer sur téléphone)

- `EditeurStudio.tsx:519-521, 532, 582` : la barre du bas, seul endroit où l'on lit « Enregistré », disparaît quand le clavier est ouvert ; l'alerte de refus est en haut, hors écran. Réglé par l'indicateur de B5 et par des toasts.



**D7 — Les réglages et « Créer » sur téléphone.** *(M, seul)* — **fait, v661** (barre « Enregistrer » : rien à corriger, pas de barre de navigation en bas ; calendrier à 360 px : à mesurer sur téléphone)

- `ReglagesDuStudio.tsx:273` : la barre « Enregistrer » est probablement cachée sous la barre de navigation **[à vérifier]** ; la remonter de la hauteur de la barre.

- `CreerUneAnnonce.tsx:231-239` : l'aperçu est après tout le formulaire ; on tape sans voir. Une vignette collante qui s'ouvre en feuille.

- `ReglagesDuStudio.tsx:68, 183` : le tableau « Quand vous publiez » est trop étroit entre 640 et 900 px.

- Le calendrier (`globals.css:857-859`) : cases d'environ 40 px de large à 360 px **[à vérifier]**.



---



### Étape E — L'accueil



**E1 — Une seule liste, dans le bon ordre.** *(L, vous sur maquette)*

- Constat (capture) : la même annonce apparaît dans « À faire », la frise « À venir », le calendrier, puis la grille. Sur téléphone, « Vos créations » est à plus de trois écrans.

- Cible :

  1. **À faire** (inchangé dans son principe, vignettes plus grandes : aujourd'hui 38 px de large, illisibles) ;

  2. **Mes annonces** : la grille, avec recherche et filtres (E2) ;

  3. **Calendrier** : replié par défaut sur téléphone, la frise « À venir » fondue dedans.

- « Vérifier la date » répété sur trois lignes devient une action groupée : « Vérifier les 3 dates » ouvre les trois à la suite.



**E2 — Retrouver une annonce.** *(M, seul)* — **fait, v648** (recherche dès 6 créations, pastilles type/état, « Tout afficher » au-delà de 60 ; non vu à l'écran)

- Constat : `StudioAccueil.tsx:199-405` — ni recherche, ni tri, ni filtre ; 60 annonces au plus, sans mention (`page.tsx:43`).

- Correction : un champ de recherche, des pastilles par type et par état, « Voir plus » au-delà de 60.



**E3 — Le calendrier sert à créer.** *(M, seul)* — **fait, v647** (jour libre à venir → « Créer » avec sa date ; rendez-vous → nom, date, style ; paramètres consommés une fois ; non vu à l'écran)

- Constat : `CalendrierDuMois.tsx:84` — un jour libre est inerte ; « Rendez-vous du mois → Créer l'annonce » ne transmet que le style (`:129`), ni le nom de la fête ni sa date, et le style reste imposé à tous les types choisis ensuite.

- Correction : toucher un jour à venir ouvre « Créer » avec la date ; un rendez-vous préremplit titre, date et style, puis le paramètre est consommé.



**E4 — Revenir de l'éditeur ramène sur ses annonces.** *(S, seul)* — **fait, v595**

- Constat : `StudioAccueil.tsx:110-123` — après une création, « ← Studio » ramène sur l'onglet Créer, vide.



**E5 — Un seul sélecteur de page.** *(S, seul)* — **fait, v626** (en saisie à la main, « Aux couleurs de » reste pour offrir « Aucune page », synchronisé avec l'en-tête)

- Constat : `StudioAccueil.tsx:137`, `CreerUneAnnonce.tsx:73, 183-188` — deux sélecteurs qui ne se suivent pas.



**E6 — Les états qui durent disent qu'ils durent.** *(S, seul)* — **fait, v598 (relecture qui s'arrête) et v631 (cause d'un échec, « Écrivez-nous » après une relance)**

- `StudioAccueil.tsx:416-421` : la relecture automatique s'arrête après deux minutes sans rien dire, « En cours… » reste affiché. Après le délai : « Plus long que prévu — Actualiser ».

- `StudioAccueil.tsx:463` : un échec dit « La préparation a échoué. Relancez » sans cause, même répété. Au deuxième échec, une issue : « Écrivez-nous ».



**E7 — Gérer une annonce depuis la liste.** *(S, seul)* — **en partie, v622 et v625** (refus sous son bouton, « Supprimer » masqué sans le droit ; « dupliquer pour une autre date » fait en v625 ; « mettre de côté / reprendre » fait en v712, `miseDeCote.ts`) — **fait**

- Ajouter à la fenêtre « ⋯ » : mettre de côté / reprendre, et « Dupliquer pour une autre date » (la copie garde aujourd'hui l'ancienne date).

- Masquer « Supprimer » à qui n'en a pas le droit (`GererLaCreation.tsx:128`, `actions.ts:472`) ; afficher un refus sous le bouton qui l'a provoqué.



**E8 — Un squelette à la forme du Studio.** *(S, seul)* — **fait, v621** (non vu à l'écran)

- Le Studio hérite du squelette du tableau de bord (deux grandes cartes). Un `loading` propre : onglets et lignes.



**E9 — La démonstration ne finit pas en cul-de-sac.** *(S, vous)* — **fait, v699** (« Créer avec ce style — formule Multi-sites » dans le détail d'un style en démonstration)

- `GalerieDesStyles.tsx:195` : en démonstration, le détail d'un style n'a aucune action. Y mettre le lien vers la formule. Décision : quel texte, quelle formule.



---



### Étape F — Créer une annonce



**F1 — « Depuis ma page » dit ce qu'elle a trouvé.** *(S, seul)* — **fait, v619**

- Constat : `CreerUneAnnonce.tsx:86, 134, 263-277` — si la page n'annonce aucune soirée, il reste un bouton doré qui échoue avec un long message ; une erreur de lecture est avalée.

- Correction : après lecture, « Aucune soirée datée sur votre page » avec « Saisir l'annonce » ; l'échec de lecture est dit.



**F2 — « Préparer toutes les soirées » annonce ce qu'elle va faire.** *(S, seul)* — **fait, v619**

- Constat : `CreerUneAnnonce.tsx:277` — jusqu'à 30 annonces créées sans confirmation ; la liste n'est pas relue ensuite.

- Correction : « Préparer les 5 soirées et le programme ? », liste relue après succès.



**F3 — Sans page en ligne, les annonces « depuis votre page » mènent quelque part.** *(S, seul)* — **fait, v620**

- `CreerUneAnnonce.tsx:250-256, 288` : tuiles grisées avec la raison, et un bouton vers « Mes pages ».



**F4 — Une date passée prévient.** *(S, seul)* — **fait, v618**

- `CreerUneAnnonce.tsx:175` : une soirée saisie hier part aussitôt dans le tiroir « Passées ».



**F5 — Choisir le style en créant.** *(M, vous)* — **fait, v721, derrière `STUDIO_STYLE_EN_CREANT=1`** (six styles conseillés visibles, « Tous les styles » ouvre le choix entier ; reste à mesurer)

- Aujourd'hui l'annonce naît dans le style par défaut ; on le change ensuite dans l'éditeur. Proposition : sous l'aperçu de « Créer », une rangée de six styles conseillés pour ce type d'annonce et ce métier (le moteur `conseil.ts` existe). Décision : est-ce un choix de plus qui ralentit, ou celui qui donne envie ? Je recommande de l'essayer derrière un drapeau et de mesurer.



**F6 — Créer depuis une photo.** *(L, vous)* — **fait, v749** (dans « Créer », « Partir d'une photo » pour toute annonce qui porte une photo : importée du téléphone, vue dans l'aperçu, posée à la création avec l'attestation des droits ; sans page aussi. Pas d'écran à part : un bloc facultatif dans la saisie à la main)

- Le geste le plus naturel sur téléphone : « J'ai une photo du plat, fais-moi l'annonce. » L'import existe (`photoImportee.ts`) mais seulement dans l'éditeur. Proposition : une entrée « Partir d'une photo » dans Créer.



---



### Étape G — Fichiers et états



**G1 — Un échec de fichier dit sa raison.** *(S, seul)* — **fait, v623** (traduction par familles : les phrases réelles d'erreur restent à relire sur des échecs de production)

- Constat : `PanneauPublier.tsx:232-233`, `useFichiers.ts:15-16, 72-76` — la cause est chargée mais jamais affichée ; un échec de la préparation automatique est muet.

- Correction : la cause en clair sous la ligne, traduite (photo illisible, délai dépassé, plafond atteint).



**G2 — Une photo que le serveur ne peut pas lire fait échouer le fichier, pas disparaître la photo.** *(M, seul)* — **fait, v623 pour l'échec + v680 pour le poids relu par le serveur à l'import**

- Constat : `rendreFichier.tsx:48-62, 71` — photo de plus de 6 Mo ou stockage lent : l'aperçu la montre, le fichier sort sans elle, marqué « prêt ».

- Correction : échec avec la phrase « La photo n'a pas pu être chargée » ; contrôle du poids à l'import, côté serveur aussi.



**G3 — « En cours ailleurs » n'est plus compté comme un échec.** *(S, seul)* — **fait, v601**

- `moteur.ts:377`, `useFichiers.ts:79` : après un rendu coupé, « Préparer » ne fait rien pendant trois minutes et affiche « n'ont pas pu être préparés ».



**G4 — Le plafond de préparation se dit.** *(S, seul)* — **fait, v607** (« reprend dans l'heure » : l'heure exacte de reprise n'est pas connue du navigateur)

- `actions.ts:314`, `useFichiers.ts:72-76` : 40 rendus par heure ; au-delà, plus rien ne se prépare, sans message. « Préparation en pause, reprise à 14 h 20. »



**G5 — Les actions ont un état d'attente.** *(S, seul)* — **fait, v597 (« Dupliquer ») et v604 (« C'est publié », « Annuler », « Garder le texte de la page », « Garder ma correction »)  ; « Je ne le publie pas » montre son attente en v692**

- « Marquer comme publié », « Je n'utilise pas ce visuel », « Garder le texte de la page », « Dupliquer » (deux touchers font deux copies) : `EditeurStudio.tsx:255-266, 296-300`, `PanneauPublier.tsx:120-137`.



**G6 — Un message de panne réseau unique et utile.** *(S, seul)* — **fait, v603** (phrase retenue : « La connexion n'a pas répondu. Vérifiez qu'elle est revenue, puis réessayez. » — elle ne promet pas que rien n'a été enregistré, la réponse ayant pu se perdre après l'écriture)

- Sept endroits disent « Réessayez. » seul. Une constante : « Connexion interrompue : rien n'a été enregistré. Réessayez. »



**G7 — L'import de photo montre où il en est.** *(S, seul)* — **fait, v627 + v676** (étapes et annulation ; « Retirer de mes photos » en v676, refusé au serveur si une création ou une version la porte)

- `ChoixDeLaPhoto.tsx:44-52` : « Préparation de la photo… » puis « Envoi… », annulable ; une photo importée peut être retirée de la liste.



**G8 — Le conflit entre deux écrans dit ce qui diffère.** *(M, seul)* — **fait, v628** (les écarts sont nommés ; ils ne sont pas montrés valeur par valeur)

- `EditeurStudio.tsx:168, 533-538` : « Des changements non enregistrés existent » ne dit ni lesquels ni ce que « reprendre » écrase. `ecartsEntre` (`parcours.ts`) sait nommer les champs.



**G9 — Les papiers se téléchargent comme le reste.** *(S, seul)* — **fait, v617**

- `AutresPapiers.tsx:38` : `window.location.assign` vers le PDF peut remplacer l'éditeur sur téléphone, et le fichier n'est pas compté.



---



### Étape H — Les visuels



Le moteur est le point fort ; il reste des défauts connus, tous mesurables.



**H1 — Programme à l'écran : fait (v588).** Heures à la même hauteur d'une colonne à l'autre : **fait, v687** (posées sous le nom le plus haut de la rangée ; jusqu'à 74 px d'écart avant). Reste : le nom d'une soirée est deux fois plus petit que le titre ; la tuile calendrier et le pictogramme de ligne ne sont pas posés dans les colonnes. *(M, vous à l'œil)*



**H2 — L'écran de la salle, pensé pour la salle.** *(L, vous)* — **fait : essayé v724 sur six styles, étendu v725 à tous, gardé v726 contre un texte posé sur un motif, vichy raccordé v727 ; accents dégagés v728, tous formats ; panneau creux refusé v729 ; petit ornement sous un texte effacé v730 ; écran inversé et damiers raccordés v731 ; Régence en deux v732 (refusent encore : Bento, Grand cru) ; raccords de décor revus sur 730 écrans v733 ; titre sans perte suffit, 959 écrans en deux v734 ; nouveaux écrans relus, vagues et cassette v735 ; anneau sous un texte effacé v736 ; texte d'un cadre à sa marge v737, tous formats** (tête à gauche sur 44 %, reste à droite ; gardé seulement s'il vaut mieux ; couture traitée en général : motif à cheval effacé, frises recopiées, dégradés étendus ; refusé par Grand cru, Bento, Régence ; menu et programme gardent leurs colonnes ; quatre soirées par écran : non tranché)

- Aujourd'hui l'écran est le carré posé dans un 16:9, élargi pour les listes. Une vraie composition d'écran — le titre à gauche sur toute la hauteur, le contenu à droite — donnerait des corps deux fois plus gros. C'est une refonte du format, à faire sur six styles d'abord, avec planche avant/après (votre méthode de v573).

- À décider aussi : quatre soirées par écran au lieu de trois (change le découpage de la boucle).



**H3 — Les stories calées en haut.** *(M, vous à l'œil)* — **mesuré, 23 déc.** Le constat « tiers bas vide » ne tient pas tel quel : les compositions sont centrées et le pied (nom, mention) est accroché en bas. Avec les annonces denses du banc, 23 cas sur 1 040 ont un vide de plus d'un quart de la zone utile ; avec des annonces courtes (sans description), 390 cas sur 1 040, en haut de la zone (334, dont 123 habillés par le décor) ou entre le corps et le pied (56), **jamais tout en bas**. Planche des 80 styles en story à regarder : deux annonces courtes, zones Instagram en pointillés. Décision : remonter le corps vers le haut quand l'annonce est courte, ou garder le centrage.

- Certains styles (Marée…) laissent le tiers bas vide en story. Mesurer les 80 styles, puis centrer ou étirer ceux qui laissent plus d'un quart de la zone utile vide.



**H4 — Les plats au nom très long.** *(M, seul puis vous)* — **fait, v657 (conseil) et v702 (coupe au corps des voisins, décision du 23 déc.)**

- Un plat long s'écrit plus petit que ses voisins. Deux essais abandonnés (même corps pour tous : 55 cas perdants ; trois lignes : 57 titres sous 95 %). Piste restante : tronquer proprement à deux lignes avec une alerte dans l'éditeur (« Ce nom est long : il s'écrit plus petit ») — le défaut devient un conseil.



**H5 — Un plancher de lisibilité, vérifié par un banc.** *(M, seul)* — **fait, v652 + v654** (informations v652 ; colonnes de liste — dates, jours, plats, heures, prix — v654 ; à valider à l'œil)

- Relevé : les textes secondaires descendent à 20-22 px sur un post de 1080 (« Entrée libre », heure d'un programme, étiquette). Fixer 24 px comme plancher pour toute information utile, par la règle « la meilleure des deux » (jamais au prix de plus de 5 % du titre, votre décision du 18 déc.).

- Un banc sur 80 styles × 14 annonces × 5 formats qui échoue sous le plancher : le défaut ne peut plus revenir.



**H6 — Alerte de lisibilité dans l'éditeur.** *(M, seul)* — **fait, v649** (sous 20 px ramenés à 1080 ; conseil à part des contrôles ; seuil à revoir avec H5)

- Le moteur connaît le corps réel de chaque texte. L'éditeur peut le dire : « Ce texte fera 18 px : trop petit pour une story. Raccourcissez-le. » C'est le conseil que donnerait un graphiste.



**H7 — Les oddités relevées, à trancher une par une.** *(S chacune, vous à l'œil)* — **une corrigée, v685** : les vagues de Marée, Plage et Égée passaient sous le nom et la mention sanitaire, dans le FICHIER seulement (Tropique et les grilles de points étaient étirés aussi) (le rendu du fichier étirait tout tracé non carré ; l'aperçu, non). Le fichier dessine maintenant ce que montre l'aperçu, et un banc le vérifie sur tous les modèles.

- Kraft en A4 : grand vide entre la tête et la liste. *(revu le 23 déc. : pas reproduit avec un menu de six plats ; à revoir avec un menu court.)*

- Affiche brute en A4 : le titre touche le disque rouge du coin. *(revu le 23 déc. : la fin de la première ligne du titre vient au ras du disque, sans le chevaucher ; à trancher sur l'image.)*

- L'exemple « Match en direct » montré aux métiers sans bar.

- Les textes et prix d'exemple des métiers (v580, v582) sont de ma main : à relire.



**H8 — Grain et textures.** *(L, vous)* Non codé. À décider : trois textures (papier, ardoise, toile) comme option du style, ou rien.



**H9 — La planche de référence.** *(M, vous)* Vous deviez fournir trois affiches de référence : elles serviraient d'étalon pour H2 et H8.



---



### Étape I — Accessibilité



**I1 — Les onglets complets.** *(M, seul)* — **fait, v635** `components/ui/Tabs.tsx:17-27` : pas de panneau lié, pas de flèches, pas de focus tournant. Corriger la primitive profite à toute l'application. Les formats de l'éditeur l'utilisent aussi (aujourd'hui « onglets » d'un côté, boutons pressés de l'autre).



**I2 — Les groupes de choix au clavier.** *(M, seul)* — **fait, v636** Les 14 tuiles de « Créer », les pastilles de la galerie et celles de `LibertesDuStyle.tsx:43-48` sont 14 arrêts de tabulation sans flèches. Une primitive « choix unique » partagée (elle manque au système : tuiles, pastilles et « ⋯ » sont faits main à quatre endroits).



**I3 — Le focus visible dans la galerie.** *(S, seul)* — **fait, v632** **[à confirmer au clavier]** `GalerieDesStyles.tsx:156, 171` : `all: unset` efface le contour de focus sur toutes les cartes.



**I4 — Les annonces d'état.** *(S, seul)* — **fait, v633** Un `role="status"` par ligne de tâche relu toutes les cinq secondes (`StudioAccueil.tsx:480`) ; des `role="alert"` dans un volet fermé (`DecisionsDuProjet.tsx:61-127`) ; la confirmation de suppression qui perd le focus (`GererLaCreation.tsx:128-130`).



**I5 — Les contrastes.** *(S, seul)* — **fait, v634** Cartes passées à 60 % d'opacité avec un texte de 12 px (environ 3,5:1) : estomper la vignette, pas le texte. Couleurs en dur de la sélection et des repères (`ApercuTactile.tsx:128, 135`) à vérifier sur un style doré ou clair : contour à double trait clair et sombre.



**I6 — Les noms.** *(S, seul)* — **fait, v632** Pastilles de couleur lues « Couleur #a1b2c3 » ; `aria-label` sur un `span` sans rôle ; un titre dans un `span`.



**I7 — Les raccourcis ne restent pas actifs hors de vue.** *(S, seul)* — **fait, v630** `EditeurStudio.tsx:234-248` : la sélection survit au changement d'onglet ; les flèches déplacent un élément qu'on ne voit plus.



---



### Étape J — Performance et robustesse du serveur



**J1 — Une durée déclarée partout où l'on rend des fichiers.** *(S, seul)* — **fait, v608 pour la durée, v643 pour les rendus par appel (budget de 40 s, le reste à l'ouverture)** **vérifié le 23 déc.** : tout ce qui fabrique des fichiers vit sous un segment qui déclare 60 s (les deux pages du Studio pour leurs actions, le cron de reprise) ; `/api/studio/fichier` ne fait que servir un fichier déjà fait. Le réglage par défaut du projet ne s'applique donc à aucun rendu.

- `maxDuration = 60` n'existe que sur la page d'une annonce et le cron. « Préparer depuis ma page » (cinq soirées × quatre formats = vingt rendus) part de l'accueil, sans durée déclarée. Une coupure laisse la tâche « en cours » dix minutes, sans message.

- Correction : déclarer la durée ; borner le nombre de rendus par appel et laisser la suite à la reprise.



**J2 — Deux ou trois rendus à la fois.** *(M, seul)* — **fait, v645 (serveur) et v650 (éditeur : deux fichiers par action — la doc de Next 16 confirme qu'un navigateur envoie ses actions une à la fois)** `moteur.ts:428-430`, `useFichiers.ts:66` : tout est en série. Six formats attendent l'un derrière l'autre.



**J3 — Un seul rechargement par lot.** *(S, seul)* — **fait, v629** (gain non mesuré en conditions réelles) `actions.ts:316` : chaque fichier préparé recharge toute la page (six formats = six rechargements d'une dizaine de requêtes).



**J4 — Un enregistrement automatique léger.** *(M, seul)* — **fait, v646** (formule lue une fois au lieu de trois, supports une fois au lieu de deux ; gain non mesuré sur la vraie base) Dix à douze allers-retours en base toutes les 2,5 s de frappe (`espace.ts:31-57`, `ecriture.ts:42-157`) ; la formule du compte est lue jusqu'à trois fois par action.



**J5 — Un accueil qui ne charge que ce qu'il montre.** *(M, seul)* — **fait, v644** (deux vagues de lectures, fichiers des seules annonces montrées ; gain non mesuré en conditions réelles) `page.tsx:42-97` : jusqu'à 1 000 lignes de fichiers, 60 annonces complètes, lectures en série.



**J6 — La reprise passe plus d'une fois par jour.** *(S, vous)* — **tranché le 23 déc. (point 7) : la reprise reste quotidienne**, le Studio reprend aussi à l'ouverture de son écran ; rien à coder. Le cron tourne à 6 h 45 ; une préparation coupée attend jusqu'à 24 h si personne n'ouvre le Studio. Décision : un passage par heure (coût Vercel à regarder).



**J7 — Le cron ne perd plus sa fin.** *(M, seul)* — **fait, v642** `api/cron/studio-reprise/route.ts:26-33` : tout est en série dans 60 s ; un arriéré de rendus coupe avant les e-mails groupés, la purge et la trace. Un budget de temps par étape, les étapes légères d'abord.



**J8 — Le stockage ne grossit plus sans fin.** *(M, seul)* — **en partie, v656** (purge qui avance, suppression ligne d'abord ; photos importées : 90 jours sans usage, v714, migration 20261224090000 à appliquer ; copies gardées pour Instagram retirées le lendemain, v748 — J8 complet)

- Chaque enregistrement fait une version ; la purge retire 40 fichiers par jour, tous comptes confondus (`ecriture.ts:147`, `moteur.ts:701`).

- Les photos importées ne sont jamais supprimées ; les copies JPEG de publication échappent à la purge (`importerPhoto.ts:81`, `publication.ts:206, 253`).

- La suppression d'une annonce retire les fichiers avant la ligne : si la base échoue, il reste une annonce sans fichiers (`actions.ts:476-478`).



**J9 — Les échecs laissent une trace.** *(M, seul)* — **fait, v655** `declencheur.ts:29`, les quatre `catch` du cron, `publication.ts:249`, l'écran du bar : tout est avalé. Brancher `signalerErreur` (votre suivi maison, v498) ; une alerte quand une tâche atteint son nombre maximal de tentatives. **[à vérifier]** qu'une erreur du fournisseur d'e-mails ne recopie pas l'adresse du destinataire dans l'alerte (`envoiDuRecap.ts:159, 221`).



**J10 — Les droits tiennent quand la formule change.** *(M, seul)* — **fait, v638** `actions.ts:70-92, 219-229` : trois actions créent une version sans vérifier la formule ; un compte repassé au gratuit peut ainsi rendre ses fichiers introuvables, contre la promesse écrite dans `espace.ts:49-51`.



**J11 — Le choix de l'espace pour un membre de plusieurs équipes.** *(M, vous)* `espace.ts:39-42` prend le premier. Décision : un sélecteur d'espace, ou une règle (la sienne d'abord). — **fait, v711** (la sienne d'abord, puis toujours le même Studio d'équipe)



**J12 — Le ménage du code.** *(S, seul)* — **fait, v639 (code mort, identifiant, `demandeDe`), v640 (`moteur.ts` découpé : `socle.ts`, `rendus.ts`) et v641 (règles photo/QR/logo : `medias.ts`)** Code mort (`_relancer` une fois branché en A4, `mentionAlcool`, `CHAMPS_DU_SITE`, `projetTermine`, `copierLien`) ; doublons (expression d'identifiant écrite quatre fois, `demandeDe` copié, contrôle photo/QR/logo écrit deux fois). `moteur.ts` est à 734 lignes sur 800 : sortir les exports avant le prochain ajout.



**J13 — La légende est relue comme le reste.** *(S, seul)* — **fait, v637** `actions.ts:63-64`, `projets.ts:203-210` : la légende échappe au repérage alcool alors qu'elle part sur Instagram.



---



### Étape K — Ce qui est éteint : les conditions pour l'allumer



| Drapeau | Ce qui manque dans le code | Ce qui manque de votre côté |

|---|---|---|

| `STUDIO_ENVOI` (récapitulatif par e-mail) | ~~Un double clic peut lancer deux envois ; un envoi groupé coupé reste « en cours » pour toujours~~ **corrigés, v682** (début d'envoi noté, reprise réclamée une fois, envoi coupé rendu au message groupé le matin) ; J7 | Un essai réel des pièces jointes (8 Mo) et du lien de désabonnement ; votre accord |

| `STUDIO_QR_TIRAGE` (un QR par affiche) | ~~Supprimer une page qui a un tirage échouerait ; l'aperçu montre le QR de la page ; au plafond, le repli n'est pas dit~~ **corrigés, v683** (contrainte en `cascade` + migration `20261223090000` rejouable ; aperçu au QR du tirage ; phrase « porte le QR de votre page ») | Appliquer `20261218090000` puis `20261223090000` ; dire si un QR d'affiche compte dans le quota après suppression de l'annonce |

| `STUDIO_ESSAI` (essai avec filigrane) | L'essai n'a ni durée ni plafond d'annonces ; dépend de J1, J8 et du plafond de débit (qui repose sur Upstash : sans ses deux variables, il ne plafonne presque rien **[à vérifier]**) | La durée de l'essai, le nombre d'annonces offertes |

| `STUDIO_PUBLICATION` (Instagram sur clic) | Aucun appel réel n'a jamais été fait ; ~~jeton expiré non signalé, copie retirée trop tôt, pire cas au-delà de 60 s, messages en anglais~~ **corrigés, v684** (compte noté expiré, copie gardée pendant la préparation, budget de 45 s, refus traduits — codes à confirmer au lot B) | L'application Meta, sa revue, votre accord explicite pour le lot B |



---



### Étape L — Ce que l'outil ne fait pas encore



Rangé par valeur pour un gérant, de la plus forte à la plus faible. Chacun demande votre accord : ce sont des fonctions, pas des corrections.



**L1 — Voir tous les visuels d'un coup.** *(M)* — **fait, v740** (« Voir tous les visuels » : planche à hauteur égale, `planche.ts`) Une planche : story, post, carré, affiche, écran côte à côte, en grand. Aujourd'hui : des vignettes de 40 à 56 px et une fenêtre un format à la fois. C'est le moment où le gérant voit ce qu'il a fabriqué : celui qui donne envie de publier.



**L2 — Voir le visuel en situation.** *(M)* — **fait, v740** (téléphone, fil, mur, écran : `EnSituation.tsx`) La story dans un cadre de téléphone avec les bandeaux d'Instagram, l'affiche sur une vitrine, l'écran dans une salle. Les zones Instagram existent déjà ; il manque le cadre.



**L3 — Comparer deux styles.** *(M)* — **fait, v741** (côte à côte pendant l'essai, pas en glissant) Avant/après en glissant, ou deux styles côte à côte sur la même annonce.



**L4 — Refaire une annonce pour une autre date.** *(S)* — **fait, v625 + v742** (depuis « Gérer » v625 ; un toucher depuis la liste des passées v742, au même jour de la semaine qui vient) « La même soirée, vendredi prochain » : un toucher depuis la liste (voir E7).



**L5 — Une série.** *(L)* — **fait, v747** (« Refaire chaque semaine » dans « Gérer » ; le lendemain de la soirée, le passage quotidien prépare la suivante au même jour, date à confirmer ; drapeau dans les faits, passé de l'une à l'autre, aucune migration) « Tous les jeudis, soirée quiz » : l'annonce se prépare seule chaque semaine, à valider d'un toucher. Le calendrier et les rappels existent ; il manque la récurrence.



**L6 — Zoomer dans l'aperçu agrandi, et y agir.** *(S)* — **fait, v740** (zoom 1×/2×/3× par boutons et double-clic, pas au pincement ; Télécharger et Partager dans la fenêtre) Pincer pour zoomer ; « Télécharger » et « Partager » dans la fenêtre.



**L7 — Sa marque en un réglage.** *(M)* — **fait, v744, migration 20261225090000 à appliquer** (couleur principale + couleurs de la page, posées sur chaque annonce neuve) Logo, deux couleurs, une police : un « kit » appliqué à tous les styles. Les libertés existent par annonce (`libertes.ts`) ; il manque le réglage une fois pour toutes.



**L8 — Écrire à sa place.** *(L, en pause comme la génération de page)* Proposer trois titres et une légende à partir de deux mots. La génération par IA du reste du produit est dormante : même décision ici.



**L9 — Les favoris de la galerie.** *(S)* — **fait, v739** (cinq au plus, dans le navigateur ; filtre « Favoris » et favoris devant dans le choix du style) Garder ses cinq styles ; 80 styles, c'est beaucoup à reparcourir.



**L10 — Un lien de partage à relire.** *(M)* — **fait, v746** (lien signé, une annonce, 7 jours, `/auth/apercu` ; pas en essai) Envoyer l'aperçu à un associé avant de publier, sans compte.



**L11 — La boucle de l'écran, réglable.** *(M)* — **fait, v745, migration 20261225100000 à appliquer** (durée 8/12/20 s, pause par annonce ; pas d'ordre à la main) Durée par annonce, ordre, pause d'une annonce ; aujourd'hui la boucle prend tout ce qui est en cours.



---



### Étape M — Mesurer et valider pour de vrai



Sans cela, « parfait » reste mon avis.



**M1 — La recette terrain, en une heure.** *(vous, je prépare la fiche)* — **fiche prête, 23 déc.** (`docs/STUDIO-FICHE-RECETTE.md`, sections 9 à 14 ajoutées, minutage) Un téléphone Android, un iPhone, une vraie story avec les bandeaux, une affiche A4 imprimée au bureau, un fichier envoyé à un imprimeur, la télé d'une salle. Une fiche à cocher par appareil (`docs/STUDIO-FICHE-RECETTE.md` existe : à mettre à jour).



**M2 — Cinq gérants, vingt minutes chacun.** *(vous)* — **protocole prêt, 23 déc.** (`docs/STUDIO-SEANCES-GERANTS.md` : consignes, cinq tâches, grille, test des mots, synthèse) Leur demander de faire une annonce sans rien expliquer ; noter où ils hésitent. C'est la seule façon de valider l'étape C. Je prépare le scénario et la grille d'observation.



**M3 — Le parcours mesuré.** *(M, seul)* — **fait, v670** (sans événement « éditeur ouvert » : la naissance de la création → premier fichier en tient lieu) Les mesures existent (`mesures.ts`, v480). Après A1 (qui les fausse peut-être), un tableau : annonces créées → visuels préparés → téléchargés → marqués publiés, par semaine, et le temps entre l'ouverture de l'éditeur et le premier téléchargement.



**M4 — Le relevé mobile instrumenté étendu au Studio.** *(M, seul)* — **fait, v671** (mesure, pas garde : D1 n'est pas fait ; aperçu à 30 % sur 390 × 844, 11 % sur 360 × 640, action dorée coupée sur le programme ; voisins < 8 px relevés sur l'accueil et les réglages — corrigés en v672, sauf les cases du calendrier) Votre commande de relevé mobile mesure les cibles, les débordements et les corps : y ajouter l'accueil, Créer et les trois onglets de l'éditeur, avec les seuils de D1 et D5.



**M5 — Le banc des mots.** *(S, seul)* Voir C1. — **fait avec C1, v723** (`lexique.test.ts` : mots retirés absents de l'interface, étendu en v738 par C6)



**M6 — Le banc de lisibilité des visuels.** *(M, seul)* Voir H5. — **fait, v677** (cliquet par format sur les 6 formats ; le carré porte 447 informations sous 24 px, dont 312 noms et prix de plats d'un menu dense : combien de plats un carré peut montrer : tranché le 23 déc., v702 — l'affiche en porte 6 au plus, le reste de l'ardoise est écrit sous le menu)



---



## 5. L'ordre proposé



Cinq vagues. Chaque lot est vérifié comme d'habitude (mesure ou capture regardée, types, tests ciblés, suite complète, build), committé seul, noté dans `docs/ROADMAP-PERFECTION.md`.



| Vague | Contenu | Taille | Ce qu'il me faut de vous |

|---|---|---|---|

| **1 — Le vrai** | A1 à A6, A8 à A10, B2, B3, B5, G1, G3, G4, G6, J1 | 4 à 5 jours | rien ; un regard sur l'onglet Réseau pour A1 |

| **2 — Rien ne se perd, tout se comprend** | B1, B4, B6 à B10, C1 à C8, E4 à E8, F1 à F4, G5, G7, G9 | 6 à 8 jours | valider le lexique (§ 3) et le nom de l'onglet « Publier » |

| **3 — Le téléphone** | D1 à D7, E1 à E3, C9, I1 à I7, M4 | 8 à 10 jours | valider deux maquettes sur banc : l'éditeur (D1) et l'accueil (E1) |

| **4 — Le socle** | J2 à J13, G2, G8, A7, conditions de l'étape K | 6 à 8 jours | les décisions J6, J11, A7 ; les essais réels de l'étape K |

| **5 — Le maximum** | H2 à H9, L1 à L11 dans l'ordre que vous choisirez, M1 à M3 | ouvert | choisir les fonctions ; la recette terrain ; les cinq gérants |



Les tailles sont des estimations de travail en autonomie, pas des engagements : la vague 3 dépend du nombre d'allers-retours sur les maquettes.



**Si vous ne deviez garder que dix lots**, dans l'ordre : A1, B1, B2, C1, D1, C2, G1, E1, L1, M1.



---



## 6. Ce que je ne recommande pas



- **Ajouter des styles.** Il y en a 80 ; le prochain gain est dans la façon de les trouver (favoris, conseil par métier), pas dans leur nombre.

- **Un éditeur libre façon logiciel de dessin.** La force du Studio est qu'on ne peut pas rater son visuel. Les libertés actuelles (texte libre, police du titre, couleur, déplacer) suffisent ; au-delà, on fabrique un outil qu'il faut apprendre.

- **Allumer la publication directe avant la vague 1.** A1 fausse la mesure qui dira si elle sert.



---



## 7. Les décisions que j'attends

**Tranché le 23 déc. au soir, par délégation du propriétaire (« tranche toi-même ») : mes recommandations sont adoptées.** 1 onglet « Publier » gardé · 2 lexique validé tel quel · 3 « Écran de la salle » · 4 « Ne plus suivre cette soirée » · 5 F5 derrière un drapeau · 6 H2 tenté sur six styles avec planche · 7 reprise quotidienne gardée (le cron Vercel reste à une passe) · 8 L1, L4, L2, L9, L7 · 10 J13 « non », sauf mot d'alcool dans la légende · 11 carré : 8 plats + « … et N autres » · 12 calendrier laissé · 13 Badge 13 px · 14 troncature à deux lignes · 15 mis de côté = hors rappels et hors écran · 16 photos 90 jours sans usage · 17 QR d'affiche en pause, hors quota · 18 essai 14 jours / 3 annonces · 19 « son espace d'abord » · 20 « Créer avec ce style — formule Multi-sites ». Hors Studio : la couleur atténuée des thèmes prédéfinis passe au-dessus de 4,5:1. Restent au propriétaire : les deux migrations, les drapeaux, Meta, les essais sur appareils et les séances.



1. **Le nom de l'onglet « Publier »** de l'éditeur : « Récupérer », « Mes visuels », ou le garder ?

2. **Le lexique** du § 3 : validé tel quel, ou avec vos mots ?

3. **« Écran de la salle »** à la place d'« Écran du bar » ?

4. **A7** : pour une annonce venue de la page, « Supprimer » devient-il « Ne plus suivre cette soirée » ?

5. **F5** : choisir le style dès la création, à l'essai derrière un drapeau ?

6. **H2** : je tente la vraie composition d'écran sur six styles, avec planche avant/après ?

7. **J6** : la reprise toutes les heures au lieu d'une fois par jour ?

8. **Étape L** : quelles fonctions, dans quel ordre ? Ma recommandation : L1, L4, L2, L9, L7.

9. Toujours en attente : les deux migrations, les drapeaux `STUDIO_*`, l'application Meta, l'accord pour le lot B, les trois affiches de référence, le compte d'essai Multi-sites.



**Apparues depuis le 20 décembre** (mise à jour du 23) — chacune avec ma recommandation :



10. **J13 — Légende seule sur une annonce d'alcool déjà relue** : faut-il relire de nouveau ? *Aujourd'hui : non.* Je recommande de garder « non » tant que la légende ne contient pas elle-même un mot d'alcool repéré (le repérage la lit déjà, v637).

11. **M6 — Combien de plats un carré peut montrer.** Le carré porte 447 informations sous 24 px, dont 312 noms et prix d'un menu dense. *Je recommande* : au-delà de 8 plats, le carré montre les 8 premiers et « … et N autres sur la carte » ; l'affiche et la story gardent tout.

12. **Cases du calendrier à 4 px l'une de l'autre** (seul écart sous 8 px du Studio). Les écarter ferait passer les cases sous 44 px à 360 px. *Je recommande* de les laisser, et de trancher avec la maquette E1.

13. **D5 — Le `Badge` partagé à 11 px.** Il sert dans six fichiers du Studio, deux blocs des pages publiques (horaires, carte illustrée) et la démonstration de l'interface. **Mesuré le 23 déc.** (relevé de 54 vues, à 11 puis à 13 px) : à 13 px, aucun débordement, aucune cible ni aucun voisin de plus ; l'aperçu de l'éditeur perd un point de hauteur (33 → 32 % en 390 × 844). *Je recommande* 13 px. Vu au passage, hors Studio et sans lien avec le Badge : le banc des blocs publics compte 195 textes sous 11 px et 5 cibles sous 44 px.

14. **H4 — Plats au nom très long** : tronquer à deux lignes (avec le conseil déjà affiché), ou laisser le corps baisser ? *Je recommande* la troncature, le nom entier restant dans l'éditeur.

15. **E7 — « Mettre de côté / reprendre » une annonce** : une annonce mise de côté sort-elle des rappels et de l'écran de la salle ? *Je recommande* oui pour les deux, sans rien supprimer.

16. **J8 — Les photos importées** : les retirer seules au bout de combien de temps sans usage ? *Je recommande* 90 jours sans création ni version qui les porte (le gérant peut déjà les retirer à la main, v676).

17. **K2 — Un QR d'affiche compte-t-il dans le quota** après suppression de l'annonce ? *Je recommande* non : il passe en pause et ne compte plus. — **fait, v713**

18. **K3 — L'essai avec filigrane** : durée et nombre d'annonces offertes. *Je recommande* 14 jours et 3 annonces. — **fait, v715** (`essai.ts`)

19. **J11 — Un membre de plusieurs équipes** : sélecteur d'espace, ou « son espace d'abord » ? *Je recommande* la règle (simple), le sélecteur seulement si un vrai cas se présente.

20. **E9 — Fin de la démonstration** : quel texte et quelle formule sous un style ? *Je recommande* « Créer avec ce style — formule Multi-sites » vers la page des tarifs.

21. **À essayer sur appareils** (fiche M1, sections 9 à 14) et **cinq séances avec des gérants** (protocole M2) : prêts.



---



## Annexe — d'où viennent les constats



- Les constats des étapes A à G et I à K viennent de trois lectures intégrales du code (accueil et création, éditeur, serveur), faites le 20 décembre. J'ai revérifié moi-même dans le code ceux qui portent les lots A1, A4, B1 et B2 ; les autres sont cités avec leur fichier et leur ligne pour être revérifiés au moment du lot.

- Les constats de l'étape D et de E1 sont confirmés par les captures du banc (390 × 844 et 1440 × 900).

- Les chiffres de l'étape H viennent des mesures de corps réels faites lot par lot (v573 → v588), consignées dans `docs/ROADMAP-PERFECTION.md`.

- Les numéros de ligne sont ceux du code à v588 : ils bougeront.

