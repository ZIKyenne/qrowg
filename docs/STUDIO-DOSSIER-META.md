# Studio QRowg — le dossier de validation chez Meta (lot C)

*17 décembre 2026, v544. Rien n'a été déposé chez Meta. Aucune application n'existe encore, aucun appel réel n'a été fait. Ce dossier se dépose **après** l'essai réel sur le bar pilote (lot B), pas avant : Meta exige au moins un appel réussi avant d'examiner une demande.*

## 1. Quand ce dossier sert

- **Pour le bar pilote : jamais.** Un compte Instagram que tu gères et que tu as déclaré dans l'application publie avec l'accès standard, sans examen.
- **Pour ouvrir aux autres commerces : obligatoire.** Publier sur un compte que tu ne gères pas demande l'accès avancé, donc l'examen de l'application. La vérification de l'entreprise (Kbis, justificatif d'adresse) n'est pas décrite dans les pages relues ; le cadrage la tenait pour nécessaire. À confirmer dans le tableau de bord de l'application.

## 2. Ce qui est prêt côté QRowg (v544, éteint)

| Ce que Meta demande | Où c'est | État |
|---|---|---|
| Politique de confidentialité qui dit ce qui est gardé et comment le faire effacer | `https://qrowg.com/privacy#instagram` | Écrit, en ligne après ton prochain envoi |
| Adresse de suppression des données | `https://qrowg.com/api/studio/instagram/suppression` | Codée, répond 404 tant que la publication est éteinte |
| Adresse de retrait d'autorisation | `https://qrowg.com/api/studio/instagram/retrait` | Idem |
| Adresse de retour de la connexion | `https://qrowg.com/api/studio/instagram/retour` | Faite en v543 |
| Bouton de connexion visible | Réglages du Studio, onglet Identité, « Relier mon compte Instagram » | Fait en v543 |

Ce que font les deux nouvelles adresses : Meta y envoie une demande signée quand le gérant retire QRowg depuis Instagram. La signature est vérifiée avec le secret de l'application ; le jeton est effacé tout de suite. Pour une demande de suppression, les identifiants Instagram gardés avec les publications sont effacés aussi, et Meta reçoit une adresse de suivi et un code.

## 3. Les réglages de l'application à remplir

Dans le tableau de bord de l'application, réglages de base :

- **Icône** : 1024 × 1024.
- **Adresse de la politique de confidentialité** : `https://qrowg.com/privacy`
- **Catégorie** : entreprise et pages (ou la plus proche proposée).
- **E-mail de contact professionnel** : le tien.
- **Suppression des données** : choisir l'adresse de rappel et coller celle du tableau ci-dessus. Si le tableau de bord ne propose qu'une adresse d'instructions, mettre `https://qrowg.com/privacy#instagram` : Meta accepte l'une ou l'autre.

Dans le produit Instagram, réglages de la connexion professionnelle : l'adresse de retour, et, si les champs existent, l'adresse de retrait d'autorisation et celle de suppression des données.

**Une variable de plus, peut-être.** La documentation ne dit pas lequel des deux secrets signe ces rappels pour une connexion « Instagram » : celui d'Instagram (déjà prévu, `INSTAGRAM_APP_SECRET`) ou celui de l'application Meta. Si les rappels sont refusés au premier essai, poser aussi `META_APP_SECRET` sur Vercel : le code accepte l'un ou l'autre.

## 4. Les permissions à demander

Deux, et rien d'autre. Demander une permission qu'on n'utilise pas fait refuser le dossier.

- `instagram_business_basic`
- `instagram_business_content_publish` (une page de Meta l'écrit `…_content_publishing` : prendre le nom que le formulaire propose)

## 5. Les textes à coller (en anglais, c'est la langue des examinateurs)

### Ce que fait l'application

> QRowg is a web service for small local businesses (bars, restaurants, shops). The business owner builds a public page for their venue. QRowg Studio turns what they publish on that page (an event, a new dish, a promotion) into ready-made visuals: an Instagram post, a story, a printable poster. With this integration, the owner can publish one of these visuals to their own Instagram professional account directly from QRowg, instead of downloading the file and uploading it by hand.

### `instagram_business_basic`

> We use this permission to identify the Instagram professional account the business owner connects, and to show its username in QRowg so the owner always sees which account a visual will be published to. We read the account ID and username only. We do not read media, followers, comments or messages.

### `instagram_business_content_publish`

> We use this permission to publish a single image (feed post or story) with its caption to the connected account. Publishing only happens when the owner clicks "Publier sur Instagram" on a visual and confirms in a dialog that shows the exact image, the caption and the target account. Nothing is published automatically or on a schedule. Each visual can be published once; a second click does not create a duplicate.

### Comment tester (instructions pour l'examinateur)

> 1. Go to https://qrowg.com/auth/login and sign in with the test credentials provided below.
> 2. Open "Studio" in the left menu, then the "Identité" tab. In the "Instagram" card, click "Relier mon compte Instagram" and log in with an Instagram professional account.
> 3. Back in QRowg, the card shows "Compte relié : @username".
> 4. Open the "Créations" tab and open any creation. In the publishing panel, next to the post, click "Publier sur Instagram".
> 5. A dialog shows the image, the caption and the account. Click "Publier maintenant".
> 6. The post appears on the Instagram account, and QRowg shows the badge "Sur Instagram".
> 7. To disconnect: Studio > Identité > Instagram card > "Retirer ce compte". The access token is deleted immediately.
>
> The interface is in French. The screencast has English captions for each step.

À joindre : l'identifiant et le mot de passe d'un compte QRowg d'essai en formule Multi-sites, avec une page publiée et au moins une création prête. **Ce compte n'existe pas encore : à créer avant le dépôt**, avec une adresse que tu choisis.

### Traitement des données (si le formulaire le demande)

> We store the Instagram account ID, username and the long-lived access token. The token is encrypted at rest (AES-256-GCM), readable by our servers only, and never sent to the browser. Data is deleted immediately when the owner disconnects the account in QRowg, removes the app from Instagram (deauthorize and data deletion callbacks), or deletes their QRowg account. Details: https://qrowg.com/privacy#instagram

## 6. La vidéo à filmer

Une seule prise, sur ordinateur, navigateur en plein écran, deux à trois minutes. Meta veut voir le parcours complet de chaque permission, et le bouton de connexion. Ajouter une légende en anglais à chaque étape (l'interface est en français).

| # | À l'écran | Légende en anglais |
|---|---|---|
| 1 | Connexion à QRowg avec le compte d'essai | Signing in to QRowg as a business owner |
| 2 | Studio, onglet Identité, carte « Instagram » sans compte | The Instagram card: no account connected yet |
| 3 | Clic sur « Relier mon compte Instagram », écran d'Instagram, les deux permissions visibles, acceptation | Instagram Login: the owner grants the two permissions |
| 4 | Retour sur QRowg, « Compte relié : @… » | instagram_business_basic: we show which account is connected |
| 5 | Onglet Créations, ouverture d'une création, panneau de publication | A visual generated by QRowg Studio |
| 6 | Clic sur « Publier sur Instagram », la fenêtre montre l'image, la légende, le compte | Confirmation dialog: exact image, caption and target account |
| 7 | « Publier maintenant », puis le badge « Sur Instagram » | instagram_business_content_publish: the post is published once |
| 8 | Le compte Instagram, ouvert dans un autre onglet : le post y est | The post on the Instagram account |
| 9 | Retour aux réglages, « Retirer ce compte » | Disconnecting deletes the access token immediately |

À ne pas montrer : une vraie adresse e-mail, un vrai mot de passe, le compte du bar si tu ne veux pas qu'il serve d'exemple.

## 7. L'ordre des gestes

1. Créer l'application Meta, y déclarer le compte du bar comme compte d'essai, poser les variables (cadrage, §7).
2. **Lot B** : une publication réelle sur le bar pilote, sur ton accord explicite. C'est aussi « l'appel réussi » que Meta exige avant tout examen.
3. Vérifier à cette occasion les deux rappels : retirer QRowg depuis Instagram, constater que la carte des réglages revient à « aucun compte ».
4. Créer le compte QRowg d'essai pour l'examinateur.
5. Filmer la vidéo (§6).
6. Remplir les réglages (§3), coller les textes (§5), déposer.

## 8. Ce qui n'est pas vérifié

- Aucune demande signée réelle n'a été reçue : la forme vient de la documentation de Meta, relue le 17 décembre 2026. Les demandes des tests sont fabriquées sur ce modèle.
- Lequel des deux secrets signe (§3), et si l'identifiant porté par la demande est bien celui que la connexion nous a donné. S'il différait, la demande serait acceptée mais n'effacerait rien : c'est le point 3 du §7 qui le dira.
- La présence des champs « retrait d'autorisation » et « suppression des données » dans les réglages de la connexion Instagram : la page relue ne les mentionne pas.
- La vérification de l'entreprise, et les délais.

## Sources

Pages de Meta relues le 17 décembre 2026 : rappel de suppression des données (`developers.facebook.com/docs/development/create-an-app/app-dashboard/data-deletion-callback`), connexion professionnelle Instagram (`…/instagram-platform/instagram-api-with-instagram-login/business-login`), examen de l'application (`…/instagram-platform/app-review`), publication de contenu (`…/instagram-api-with-instagram-login/content-publishing`).
