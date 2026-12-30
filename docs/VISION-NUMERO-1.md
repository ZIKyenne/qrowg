# QRowg — plan pour devenir le n°1

Écrit le 30 décembre 2026, après une revue très sévère du produit (18 écrans relus par un regard extérieur) et un inventaire complet du code.

## La vision (demandée par le propriétaire)

Le meilleur outil du marché pour un commerce :

1. créer une page en quelques minutes, avec l'aide de l'IA ;
2. un design magnifique ;
3. gérer le contenu de sa page ;
4. ses réseaux sociaux ;
5. l'écran TV publicitaire du commerce ;
6. la gestion de l'entreprise (équipe, plusieurs établissements) ;
7. une pointeuse pour l'équipe ;
8. une messagerie.

## Où on en est, axe par axe

| Axe | Ce qui existe | État | Ce qui manque pour être n°1 |
|---|---|---|---|
| 1. Page par IA | Génération de page complète (`app/api/generate-page`, panneau dans l'éditeur), garde-fou « rien d'inventé » | **Codée mais éteinte** : pas de clé `ANTHROPIC_API_KEY` en production | L'allumer ; réécrire un bloc, régénérer une section ; importer depuis une photo de menu, une fiche Google ou un site |
| 2. Design | 195 blocs, 127 modèles, thèmes assortis au Studio | Actif | Vraies photos dans les modèles, une seule typographie de marque, vignettes de galerie qui se distinguent |
| 3. Contenu | Brouillon séparé, Ma carte (épuisé, prix, allergènes, ardoise), congés automatiques, QR modifiables | Actif | Historique des versions, contenu selon l'heure (menu midi/soir), un écran « Mon établissement » qui centralise infos, carte, horaires et soirées |
| 4. Réseaux sociaux | Le Studio : 136 styles, story, post, affiche, calendrier du mois, légendes | Actif **mais réservé à Multi-sites** ; publication Instagram codée mais éteinte | Ouvrir le Studio aux autres formules (essai avec filigrane déjà codé) ; publication programmée ; Facebook et Google Business ; légendes proposées par l'IA |
| 5. Écran TV | Boucle plein écran à adresse secrète, se met à jour seule toutes les 10 min | Actif (Multi-sites) | Carte et prix en direct à l'écran, promos à l'heure (happy hour), plusieurs écrans, vidéo, état « écran en ligne » |
| 6. Entreprise | Équipe (5 membres, rôles), domaines, statistiques complètes | Actif | Une vraie notion d'établissement (plusieurs sites, statistiques par site), journal d'activité |
| 7. Pointeuse | **Rien** | Inexistant | Tout : employés, badgeage par QR affiché sur place ou code sur tablette, plannings, feuilles d'heures, export paie |
| 8. Messagerie | Boîte des demandes, **réponse par e-mail depuis QRowg avec fil** (v1251), **alerte sur tous les écrans** (v1252 : « Table 4 : L'addition ») | Réponse en attente d'une migration | Notifications sur le téléphone même appli fermée (demande une bibliothèque et des clés : à décider), réponses du client reçues dans QRowg (demande une adresse de réception) |

## Fonctions déjà codées qui n'attendent qu'un geste de ta part

Ce sont des réglages à faire chez Vercel ou des migrations à appliquer. Je ne les fais pas moi-même : c'est la production.

1. **Génération de page par IA** : poser `ANTHROPIC_API_KEY` dans Vercel, puis redéployer. Le code utilise un ancien modèle (`claude-opus-4-8`) ; avant d'allumer, je le passerai à un modèle actuel. C'est un coût par génération, à décider.
2. **Connexion avec Google** à l'inscription : la variable `NEXT_PUBLIC_GOOGLE_AUTH` existe déjà dans Vercel ; vérifier qu'elle vaut `1` et que le réglage Google est fait dans Supabase.
3. **Essai du Studio pour toutes les formules** (14 jours, filigrane) : `STUDIO_ESSAI=1`.
4. **Durée réglable de l'écran TV et couleur de marque du Studio** : appliquer les migrations `20261225100000_studio_ecran.sql` et `20261225090000_studio_marque.sql`.
5. **Recherche de photos** dans l'éditeur : `UNSPLASH_ACCESS_KEY` existe déjà dans Vercel (rien à faire si la clé est bonne).
6. **Répondre aux messages depuis QRowg** : appliquer la migration `20261230090000_lead_reponses.sql`. Sans elle, l'écran Messages garde le bouton « Écrire » d'avant.
7. **L'éditeur redessiné** n'est pas allumé en production (`NEXT_PUBLIC_BUILDER_REDESIGN` absente) : c'est l'éditeur actuel que voient les clients, et c'est lui qui a été perfectionné (v1241).

## Ce que la revue sévère a corrigé (v1235 à v1237)

- Les boutons secondaires sont neutres partout : l'or ne sert plus qu'à l'action principale.
- Le cœur « favori » des modèles a été retiré : rien ne relisait le choix.
- « Épuisé » est en rouge discret, et les catégories de la carte sont en vrais titres.
- L'accroche de l'accueil passe à deux phrases, « Page offerte 30 jours, sans carte bancaire » est écrit partout, et les sous-titres de remplissage ont disparu.
- Les descriptions de l'atelier d'impression sont réécrites, et le jargon du QR Studio est retiré.

Deux remarques de la revue étaient fausses (des pièges de capture d'écran), je les ai vérifiées et écartées : « 9 modèles conseillés pour 8 affichés » et la barre collante de l'accueil.

## Ce qui reste de la revue sévère (par impact)

1. **Page publique** : elle ressemble à un « lien en bio ». Ajouter une photo d'en-tête, une barre « Appeler · Réserver · Y aller » collée en bas, et réserver le rouge à « Fermé ».
2. **Visuel de l'accueil** : montrer un téléphone avec une vraie page, pas une carte crème avec un QR dessiné.
3. **Éditeur sur téléphone** : retirer les émojis de la liste des blocs, ajouter un aperçu, passer à 4 onglets et mettre « Publier » en bouton doré dans l'en-tête.
4. **Tarifs** : un seul texte pour l'accueil et la page Tarifs, les mêmes lignes dans le même ordre sur les 4 cartes, sans jargon (« 3 pages en ligne » au lieu de « 3 QR de page actifs »).
5. **Une seule typographie de marque** : aujourd'hui, titres à empattement sur le site, sans empattement dans l'application, et une troisième police sur les pages publiques.
6. **Statistiques** : une seule période pour tous les chiffres (30 jours par défaut, avec l'évolution en %). Le bloc « Pages les plus vues » doit suivre la période choisie.
7. **Lignes de pages** : un seul gabarit (miniature, nom, « En ligne · 384 vues », Modifier, ⋯) pour l'accueil et « Mes pages ».
8. **Atelier d'impression** : des vignettes noir et or, à la même échelle.
9. **Parcours d'arrivée** : 6 choix au lieu de 9, sans phrase sous chaque titre.

## Où en est l'étape 1 (30 déc., v1238 à v1252)

Faits : accueil (nouvelle promesse et visuel), barre « Appeler · Réserver · Itinéraire » sur les modèles de restauration, éditeur sur téléphone (barre d'actions sous le bloc choisi, plus d'émojis), tarifs (un seul texte pour l'accueil, la page Tarifs et la page d'abonnement), statistiques (une seule période), lignes de pages identiques, atelier d'impression, QR Studio (un seul or), Ma carte, tableau de bord (scans du mois).

## La navigation, prête pour les prochains modules

Toute la navigation (barre latérale sur ordinateur, barre du bas et feuille « Plus » sur téléphone) vient d'**un seul fichier** : `lib/sectionsDuProduit.ts`. Les sections suivent les métiers : Accueil, Pages, QR codes, Visuels (Studio, impression, écran TV), Statistiques, Messages, Équipe, Paramètres. Ajouter un module = ajouter une entrée au bon endroit : la pointeuse et les plannings iront sous **Équipe**, la messagerie grandit sous **Messages**, plusieurs établissements iront sous **Paramètres** puis dans leur propre section. Rien n'apparaît dans le menu avant d'être construit.

## Ordre de bataille proposé

**Étape 1 — finir la perfection de ce qui existe (2 à 3 semaines).**
Les 9 points ci-dessus, en commençant par la page publique (1) et l'éditeur sur téléphone (3) : c'est ce que voient les clients du commerçant et le commerçant lui-même chaque jour.

**Étape 2 — allumer ce qui dort (quelques jours, surtout des réglages).**
L'IA de création de page, la connexion Google, l'essai du Studio pour tous.

**Étape 3 — l'écran TV et les réseaux, nos meilleurs atouts.**
Carte et prix en direct à l'écran, promos à l'heure, publication programmée, Facebook et Google Business.

**Étape 4 — la messagerie.**
Répondre depuis QRowg, temps réel, notifications sur le téléphone. L'appel en salle devient instantané.

**Étape 5 — la pointeuse et l'établissement.**
Une nouvelle brique complète : employés, badgeage par QR sur place, plannings, export des heures, puis plusieurs établissements par compte.

## Les décisions qui t'appartiennent

1. **Le positionnement de l'accueil** : tout le discours parle du QR code (« Changez ce que montre votre QR code »). Pour viser la vision complète, il faut une promesse plus large, du type « Votre commerce en ligne, sur les écrans et sur les réseaux — tenu à jour en un geste ». À valider.
2. **L'ordre des étapes 3 à 5**, surtout : la pointeuse passe-t-elle avant ou après la messagerie ?
3. **Les gestes de production** listés plus haut (clés et migrations).
4. **Le Studio pour toutes les formules**, ou seulement en essai.
