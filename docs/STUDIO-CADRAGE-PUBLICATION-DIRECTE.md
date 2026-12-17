# Studio QRowg — cadrage : publication directe

*17 décembre 2026, après v542. Rien n'est codé ici. Aucune application n'a été créée chez Meta ou Google, aucun compte n'a été connecté, rien n'a été publié.*

## 1. La réponse courte

- **Commencer par Instagram seul, bouton « Publier sur Instagram », sur clic.** C'est le seul des trois réseaux qu'on peut essayer sur le bar pilote **sans attendre de validation** : tant que l'application ne sert que des comptes que tu gères, l'accès standard de Meta suffit.
- **Ouvrir aux autres commerces demande deux validations chez Meta** (vérification de l'entreprise, puis revue de l'application). C'est là que sont les semaines d'attente, pas dans le code.
- **Google vient en dernier** : il faut demander l'accès à son API avant de pouvoir écrire une seule ligne utile, et il n'existe pas d'environnement d'essai.
- **Le code est un lot moyen** (une migration, une connexion de compte, un envoi, un bouton). Il peut être livré éteint, comme le QR par affiche.

## 2. Ce que chaque réseau exige

| | Instagram | Facebook (page) | Fiche Google |
|---|---|---|---|
| Compte du commerce | Compte **professionnel** (pas un compte personnel) | Une page, dont le gérant est administrateur | Une fiche validée, dont le gérant est propriétaire ou gestionnaire |
| Ce qu'il faut créer | Une application Meta, avec la connexion « Instagram » | La même application, deux permissions de plus | Un projet Google Cloud, puis une **demande d'accès** à l'API |
| Essai sans validation | **Oui**, sur les comptes que tu gères | Oui, sur les pages que tu administres | **Non** : rien avant l'accès accordé, et pas d'environnement d'essai |
| Pour servir d'autres commerces | Vérification de l'entreprise + revue de l'application | Idem, dans la même demande | Accès accordé + vérification de l'écran de connexion Google |
| Délai annoncé | Non chiffré par Meta ; compter des semaines | Idem | Réponse sous 14 jours d'après Google |
| Image | **JPEG seulement**, à une adresse publique au moment de l'envoi | JPEG ou PNG | À une adresse publique |
| Plafond | 100 publications par compte et par 24 h | Large | Non relevé |

Trois points à confirmer sur la documentation en ligne le jour où on code, parce que ces règles bougent : la durée de vie du jeton Instagram (60 jours, renouvelable, d'après ce que je connais ; la page consultée ne le redit pas), le plafond de 100 (une ancienne page de Meta dit 50), et le fait que les publications Google passent encore par l'ancienne version de leur API.

## 3. Ce que le Studio a déjà, et ce qui manque

**Déjà là, réutilisable :**

- Les fichiers au bon format : post 1080 × 1350, carré 1080 × 1080, story 1080 × 1920. Ce sont les tailles qu'Instagram accepte.
- La légende, par une seule porte (`legendeFinale`), mention sanitaire comprise.
- Le verrou de diffusion (`diffusionPossible`) : une annonce dont la date attend une vérification ou qui porte un conflit ne se télécharge pas. Il servira tel quel avant un envoi.
- Le suivi par support (`studio_supports`, statut « publié » et version publiée) : une publication réussie le renseigne, comme le fait aujourd'hui le bouton « C'est publié ».
- Le plafond par compte (`dansLeDebit`), le suivi des pannes (`signaler`), le secret du Studio pour signer un lien.

**Ce qui manque :**

| Manque | Pourquoi | Taille |
|---|---|---|
| Une table des comptes connectés | Garder le jeton du commerce, **chiffré**, lisible du serveur seul | Une migration |
| La connexion du compte | Aller chez Instagram, revenir avec un code, l'échanger contre un jeton long | Deux routes |
| Le renouvellement du jeton | Un jeton non renouvelé meurt : le cron du Studio le prolonge, et prévient s'il a expiré | Petit |
| **Un JPEG** | Le Studio produit des PNG ; Instagram les refuse | Petit (`sharp` est déjà au projet ; à vérifier qu'il tourne sur Vercel) |
| **Une adresse publique d'un instant** | Les fichiers sont dans un stockage privé, exprès. Une adresse signée de quelques minutes, donnée à Meta seulement | Petit |
| L'envoi en deux temps | Créer le « conteneur », attendre qu'il soit prêt, publier ; ne jamais publier deux fois | Moyen |
| Le bouton et sa confirmation | « Publier sur Instagram » à côté de « Télécharger », avec l'image et la légende sous les yeux | Moyen |
| La déconnexion | Le gérant retire l'accès quand il veut ; le jeton est effacé | Petit |

## 4. Les risques

1. **Publier, c'est irréversible vu du Studio.** Un post parti est public ; le Studio ne sait pas le retirer (l'API ne supprime pas tout). D'où : jamais d'envoi automatique à la première version, toujours un clic et une confirmation qui montre l'image et la légende.
2. **Le doublon.** Un double clic, une reprise après une panne de réseau : deux posts identiques. Il faut une clé par (création, version, support) inscrite **avant** l'appel, et un envoi interrompu qui se vérifie avant de se rejouer.
3. **Le jeton est un moyen d'accès.** Il donne le droit de publier au nom du commerce. Chiffré en base, jamais rendu au navigateur, jamais écrit dans un journal, effacé à la déconnexion et à la suppression du compte. La table se classe dans `lib/donneesDuCompte.ts` (garde `rendreCeQuOnGarde`).
4. **L'alcool.** Une annonce qui parle d'alcool passe déjà par une relecture ; la publication directe doit exiger cette relecture, pas seulement la proposer.
5. **La story n'est pas un post.** Une story publiée par l'API n'a ni lien cliquable ni autocollant : c'est l'image seule. Le gérant qui veut un lien continuera de passer par son téléphone.
6. **La revue de Meta peut refuser.** Elle demande une vidéo du parcours, une politique de confidentialité à jour, une page de suppression des données. Un refus se corrige et se redemande, mais le délai repart.
7. **L'essai avec filigrane (v541).** Un compte en essai ne doit pas pouvoir publier un fichier barré « ESSAI · QROWG » sur son Instagram : la publication directe reste à la formule Multi-sites.

## 5. Ce que je propose de construire

**Lot A — Instagram, sur clic, éteint (drapeau `STUDIO_PUBLICATION` absent).** Connexion du compte dans les réglages du Studio ; bouton « Publier sur Instagram » sur le post, le carré et la story ; confirmation ; suivi « publié » renseigné tout seul ; déconnexion. Tout l'envoi passe par un double de l'API au banc d'essai : aucun appel réel à Meta tant que tu n'as pas posé les identifiants.

**Lot B — l'essai réel, sur le bar pilote seulement.** Tu crées l'application, tu y ajoutes le compte du bar comme compte d'essai, tu poses les variables. On publie une vraie annonce, une fois, sur ton accord explicite — c'est la première chose de toute cette feuille de route qui sort réellement du Studio.

**Lot C — la demande de validation.** Je prépare ce que Meta demande (texte de la demande, parcours à filmer, page de suppression des données) ; tu la déposes.

**Plus tard, si le lot B convainc :** programmer un jour et une heure, puis Facebook (même application), puis Google.

## 6. Ce que j'attends de toi

| Décision ou geste | Quand |
|---|---|
| **Le lot A : oui ou non ?** | Maintenant. Il ne publie rien et ne demande rien à Meta. |
| Créer l'application Meta (developers.facebook.com, avec ton compte) et y déclarer le compte du bar | Avant le lot B |
| Lever la consigne du pilote (« aucune publication directe sur Instagram ») pour **une** publication d'essai | Avant le lot B, par un accord explicite |
| Lancer la vérification de l'entreprise chez Meta (Kbis, justificatif d'adresse) | Dès que possible si tu veux ouvrir aux autres commerces : c'est le délai le plus long, et il ne dépend pas du code |
| Appliquer la migration des comptes connectés | À la livraison du lot A |

## 7. Lot A : fait en v543, éteint

Construit le 17 décembre, après ton accord. **Aucun appel réel à Meta n'a été fait** : tout est joué contre un double de l'API. Les adresses de l'API viennent de la documentation relue ce jour-là ; elles restent à confirmer au premier appel réel (lot B).

Ce qui existe :

- **Réglages du Studio**, carte « Instagram » : relier le compte, voir lequel est relié et jusqu'à quand, le retirer. Réservé au propriétaire et aux administrateurs.
- **Éditeur**, à côté de « Télécharger » : « Publier sur Instagram » sur le post, le carré, la story et la story rappel. Une fenêtre montre l'image, la légende et le compte ; rien ne part sans « Publier maintenant ».
- **Jamais deux fois** : une ligne par création, version, support et écran, inscrite avant tout appel. Une publication interrompue est vérifiée chez Instagram avant d'être rejouée.
- **Les verrous de « C'est publié »** s'appliquent : date à confirmer, conflit, alcool non relu, photo sans attestation, création modifiée depuis l'ouverture.
- **Multi-sites seulement** ; un fichier d'essai à filigrane ne part jamais.
- **Le jeton** est chiffré avant d'être écrit, lisible par le serveur seul, retiré de l'export des données, prolongé par le cron du Studio.
- **Le JPEG** : un encodeur écrit pour le Studio (`lib/studio/jpeg.ts`), sans dépendance ajoutée. Vérifié en faisant décoder ses fichiers par un navigateur.

Pour l'allumer (lot B), dans cet ordre :

1. Appliquer la migration `supabase/migrations/20261219090000_studio_publication_directe.sql`.
2. Créer l'application Meta, lui ajouter le produit Instagram, et y déclarer l'adresse de retour : `https://qrowg.com/api/studio/instagram/retour`.
3. Y ajouter le compte Instagram du bar comme compte d'essai.
4. Poser trois variables sur Vercel : `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET`, `STUDIO_PUBLICATION=1`. `STUDIO_SECRET` y est déjà.

Sans les quatre, rien n'apparaît à l'écran et les deux routes répondent 404.

Limites connues :

- Aucun essai réel : ni la connexion chez Instagram, ni un envoi, ni l'acceptation de nos JPEG par Meta n'ont été vus.
- L'adresse signée de l'image vit dix minutes ; si Instagram met plus longtemps à la télécharger, la publication échoue et se rejoue.
- Le Studio ne sait pas retirer une publication ni voir qu'elle a été supprimée depuis Instagram : le support reste « publié ».
- Si le secret du Studio change, les comptes reliés doivent l'être de nouveau.

## 8. Lot C : préparé en v544, éteint

Le dossier est dans `docs/STUDIO-DOSSIER-META.md`. Côté code : `/api/studio/instagram/retrait` et `/api/studio/instagram/suppression` reçoivent la demande signée de Meta quand le gérant retire QRowg depuis Instagram, et effacent le jeton tout de suite (`lib/studio/retraitInstagram.ts`, 14 tests). La politique de confidentialité dit ce qui est gardé et comment le faire effacer (`/privacy#instagram`). Aucune demande réelle n'a été reçue ; le dépôt chez Meta vient après le lot B.

## Sources

- [Meta — publier du contenu sur Instagram](https://developers.facebook.com/docs/instagram-platform/content-publishing/)
- [Meta — plafond de publication](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit)
- [Meta — revue de l'application pour Instagram](https://developers.facebook.com/docs/instagram-platform/app-review)
- [Meta — connexion professionnelle Instagram](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login)
- [Google — questions fréquentes de l'API Business Profile](https://developers.google.com/my-business/content/faq)
- [Google — prérequis et demande d'accès](https://developers.google.com/my-business/content/prereqs)
- [Google — créer des publications](https://developers.google.com/my-business/content/posts-data)
