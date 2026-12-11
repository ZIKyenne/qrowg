# Studio QRowg — cadrage P3 : QR par affiche

*11 décembre 2026, après v473–v477. Rien n'est codé ici. Aucun QR existant n'a été modifié.*

## 1. Ce que dit le code aujourd'hui

| Élément | Où | Ce qu'il fait | Réutilisable pour P3 |
|---|---|---|---|
| `qr_codes` | `supabase/migrations/20260521200846_initial_schema.sql` | Un QR de page : `short_code` unique (nanoid), `page_id`, `user_id`, `total_scans`, statut (actif / en pause / expiré), `dest_override`, `label` | **Oui** : un QR d'affiche est un `qr_codes` de plus sur la même page |
| `scans` | même migration | Une ligne par scan abouti : `qr_code_id`, `page_id`, appareil, pays, `ip_hash`, `utm_*`, `scanned_at` | **Oui** : « 12 scans de cette affiche » = `count(*) where qr_code_id = …` |
| `/q/[code]` | `app/q/[code]/route.ts` | La redirection. Elle compte le scan dans `after()` et ne bloque jamais la navigation : l'insert est en `.then(() => {}, () => {})`. Le commerçant et les robots ne sont pas comptés, et la fréquence est limitée par IP. | **Oui, tel quel** : la panne de comptage préserve déjà la navigation |
| `ouMeneLeScan` | `lib/ouMeneLeScan.ts` | Juge **unique** et pur de la destination : page publiée, en pause, expirée, override | **Oui** : règles brouillon / supprimée / archivée déjà tranchées |
| `qr_source` + `supportProuve` | `lib/supportProuve.ts`, migration `20260812200000_qr_source_attribution.sql` | Le code du QR, **prouvé par l'URL**, suit la visite jusqu'aux vues, clics et messages | **Oui** : l'attribution par affiche est l'attribution par support, déjà durcie (v418) |
| `supportFunnel` + écran « Par support » | `lib/supportFunnel.ts` | Scans → vues → clics → messages, une ligne par QR nommé | **Oui** : une affiche y apparaîtrait comme un support nommé |
| `destinationDuStudio` | `lib/studio/destination.ts` | Choisit **côté serveur** le QR posé sur l'A4 : le QR QRowg de la page s'il y mène, sinon l'adresse de la page. `qrDeConfiance` refuse au rendu toute origine tierce. | **Oui** : point d'insertion naturel du QR d'affiche |
| Quota | `limite_plan('pages')` (migration du 18 nov.) | QR de page actifs : **illimités en Multi-sites** (`business → null`) | Le Studio est réservé à Multi-sites, donc aucun quota consommé |

**Chiffres de production**, relevés le 11 déc. 2026 par une requête agrégée en lecture seule (aucune donnée personnelle) :

| Mesure | Valeur |
|---|---|
| QR de page | 7 (7 actifs) |
| Pages ayant plus d'un QR | 0 |
| Scans au total | 32 |
| Scans sur 30 jours | 12, sur 2 QR |
| Vues attribuées à un QR (`qr_source`) | 26 |
| Créations Studio | 5 |
| Créations avec QR sur l'A4 | **0** |
| Affiches déclarées « publiées » | **0** |

**Conséquence.** Aucune donnée ne justifie encore de construire P3. Le volume ne permet de comparer ni deux affiches ni deux emplacements. La première preuve à obtenir est d'usage : le pilote imprime-t-il l'A4 avec le QR ?

## 2. Modèle envisagé (socle L : une affiche = un QR)

**Principe.** On réutilise `qr_codes` et on n'invente pas de mécanisme parallèle. On ajoute une table de liaison ; on ne touche à aucune colonne existante.

```sql
-- additive, non appliquée
create table public.studio_tirages (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  projet_id    uuid not null references public.studio_projets(id) on delete cascade,
  version      int  not null,          -- version du tirage (celle du PDF)
  qr_code_id   uuid not null references public.qr_codes(id) on delete restrict,
  emplacement  text not null default 'affiche' check (emplacement in ('affiche','vitrine','tables')),
  exemplaires  int  check (exemplaires is null or exemplaires > 0),
  imprime_le   date,                   -- déclaré par le gérant, sinon null
  cree_le      timestamptz not null default now(),
  unique (projet_id, emplacement)      -- un QR par emplacement et par création, stable entre versions
);
-- RLS : lecture et écriture par l'équipe du compte (même règle que studio_projets).
```

**Décisions et pourquoi.**

- **Une clé stable par création et par emplacement, pas par version.** Le QR imprimé doit survivre à une correction. Une nouvelle version réutilise le même `qr_code_id`, et seul `version` change. C'est le report (extension 1) qui conserve l'ancien.
- **Idempotence.** Le QR est créé au premier export A4, par un `insert … on conflict (projet_id, emplacement) do nothing` suivi d'une relecture. Une reprise du cron ou un double clic ne crée donc jamais deux QR.
- **Destination.** Elle reste celle de la page (`page_id` du `qr_codes`). Le client ne fournit jamais d'adresse : `destinationDuStudio` renvoie `/q/<code du tirage>`, et `qrDeConfiance` le vérifie au rendu.
- **Code inconnu ou supprimé.** `/q/[code]` répond déjà par un mur, sans redirection libre. Le PDF privé reste derrière `/api/studio/fichier` (v473).
- **`on delete restrict` sur `qr_code_id`.** Il empêche la suppression d'un QR imprimé tant que le tirage existe. Le retrait passe par une **mise en pause** (statut déjà géré), jamais par une suppression.
- **Ce qu'on affiche.**
  - « 12 scans de cette affiche » : `count(scans)` par `qr_code_id`, en agrégat.
  - « depuis l'impression » : seulement si `imprime_le` est déclaré.
  - Jamais de portée Instagram, de personnes uniques ni de fréquentation.

**Retrait sans casser un QR imprimé.**
- Pour désactiver : passer `qr_codes.status = 'paused'`. Le scan mène alors au message de pause déjà existant.
- La sortie progressive se fait par un drapeau `STUDIO_QR_TIRAGE` (absent = comportement actuel). Sans le drapeau, `destinationDuStudio` ignore `studio_tirages`.

## 3. Incréments, coûts et risques

| # | Incrément | Effort | Risques principaux | Garde-fou |
|---|---|---|---|---|
| 0 | **Mesurer l'usage actuel** : événement `export_reussi` déjà présent ; ajouter un compteur « A4 avec QR téléchargée » dans `studio_evenements` (catégorie seule) | S | Aucun | Déjà conforme aux règles de mesure |
| 1 | **Socle : QR par affiche** (table, création idempotente, `destinationDuStudio`, ligne « N scans de cette affiche » sur l'A4) | L (≈ 3–4 j) | QR en double sous concurrence ; quota pour un futur plan non illimité ; lisibilité du QR dans le PDF | `unique` + relecture ; quota déjà `null` en Multi-sites ; `qrScannability` déjà juge des QR |
| 2 | **Affiche reportée** : « Ancienne affiche du 12 déc. · 7 scans depuis le changement » + « Télécharger l'affiche du 19 déc. » | M | Borne de date : prendre la révision publiée qui matérialise le report (`studio_sources.revision`, `publie_le`), pas l'horloge locale | L'ancien QR mène à la page actuelle sans rien changer au contenu public |
| 3 | **Vitrine et tables** : « Ajouter un emplacement », deux tirages identiques hors QR | M | Comparaison trompeuse sur des périodes différentes, ou avec un nombre d'exemplaires inconnu | Même fenêtre pour les deux ; « par exemplaire » seulement si `exemplaires > 0` |
| 4 | **Programme A4 : un QR par soirée** | L | Densité : 6 soirées par écran rendent 6 QR illisibles ; multi-écrans | Seuil de taille minimale (`qrScannability`) ; repli sur le QR unique |

## 4. Critères pour décider avec le pilote

On construit l'incrément 1 seulement si les trois conditions suivantes sont réunies sur 4 semaines :

1. Le pilote **imprime l'A4 avec le QR** au moins 2 fois. Aujourd'hui : 0 création avec QR et 0 affiche déclarée.
2. Les scans de la page atteignent un volume qui rend un chiffre par affiche lisible : **au moins 20 scans par mois** sur la page concernée. Aujourd'hui : 12 sur 30 jours, tous QR confondus.
3. Le gérant formule une question à laquelle seul un QR par affiche répond, par exemple « Est-ce que l'affiche de la vitrine sert ? ». La simple curiosité ne suffit pas.

L'incrément 2 (report) se décide sur un **cas réel de report** pendant le pilote. Les incréments 3 et 4 attendent l'incrément 1 en usage.

## 5. Ce qui ne bouge pas dans cette mission

- Aucun QR existant n'est modifié, déplacé ou mis en pause.
- Aucune migration n'est appliquée. Le SQL ci-dessus est un projet.
- `/q/[code]`, `ouMeneLeScan` et `supportProuve` restent les seuls juges : P3 s'y branche sans les dupliquer.
