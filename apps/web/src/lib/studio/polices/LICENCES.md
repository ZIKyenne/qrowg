# Polices du Studio

Toutes sous licence **SIL Open Font License 1.1** (usage commercial, embarquement
et redistribution autorisés). Fichiers `woff`, sous-ensemble « latin » de
[Fontsource](https://fontsource.org) — accents français, œ, € et guillemets compris.

| Fichier | Famille | Auteur |
|---|---|---|
| Cormorant-300/600/600i.woff | Cormorant Garamond | Christian Thalmann |
| DMSans-400/600/900.woff | DM Sans | Colophon Foundry |
| DMSerifDisplay-400(i).woff | DM Serif Display | Colophon Foundry |
| Anton-400.woff | Anton | Vernon Adams |
| ArchivoBlack-400.woff | Archivo Black | Omnibus-Type |
| Caveat-700.woff | Caveat | Impallari Type |
| Pacifico-400.woff | Pacifico | Vernon Adams |
| SpaceMono-700.woff | Space Mono | Colophon Foundry |
| Unbounded-700.woff | Unbounded | NaN |

Ajouter une police : déposer le `.woff`, puis `node scripts/polices-studio.mjs`
(la garde `policesEmbarquees.test.ts` vérifie que le module suit les fichiers),
puis la déclarer dans `lib/studio/typo.ts` (sous un nom de famille À ELLE : le moteur du
fichier choisit par le nom) et dans `app/dashboard/studio/polices.ts` (l'aperçu).
