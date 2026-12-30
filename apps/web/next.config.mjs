import { frameSrc } from "./src/lib/hotesDeCadre.mjs"

// En DÉVELOPPEMENT seulement (`next dev`) : React reconstruit ses piles d'appels
// avec `eval`. Sans `'unsafe-eval'`, chaque page du dev portait une erreur
// « eval() is not supported » — l'indicateur de Next affichait en permanence
// « 1 Issue », et une vraie erreur s'y serait cachée (relevé du 25 nov.).
// Le build et la production ne passent jamais ici : `next build` pose
// NODE_ENV=production, et la politique servie aux visiteurs reste sans eval
// (garde : politiqueQuiSapplique.test.ts).
const enDeveloppement = process.env.NODE_ENV === "development"
// En-têtes de sécurité appliqués à toutes les réponses. La CSP complète est
// volontairement différée (l'app utilise massivement des styles inline -> il
// faudrait 'unsafe-inline', ce qui affaiblit la CSP ; à durcir en phase 2 avec
// des nonces). Ici : les protections sans risque de casse.
const securityHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  // CSP APPLIQUÉE — uniquement les directives SANS RISQUE de casse (pas de
  // default-src/script-src ici → scripts/styles/connexions restent libres).
  // Gains réels et sûrs : anti-clickjacking, anti-<base>, anti-<object>/<embed>,
  // formulaires bornés à l'app (aucun <form> externe trouvé), upgrade http→https.
  //
  // ── `frame-src`, appliquée au lot v161 ────────────────────────────────────
  //
  // Elle a longtemps attendu, et la raison était bonne : tant que le produit
  // pouvait émettre un hôte dans un ensemble NON BORNÉ, aucun en-tête ne pouvait
  // le décrire. C'était le cas des cartes — `mapEmbedUrl` acceptait `google.fr`,
  // `google.de`, et une CSP ne sait pas écrire `google.*`.
  //
  // Les quatre chemins qui mènent à un `<iframe>` reconstruisent désormais tous
  // une adresse canonique (lots v159 pour Spotify, v161 pour les cartes), ou
  // filtrent sur une liste. L'ensemble est fini, donc écrivable.
  //
  // La liste n'est pas recopiée ici : elle est fabriquée à partir de celle qui
  // FILTRE, dans `src/lib/hotesDeCadre.mjs`. Deux listes finiraient par diverger,
  // et le symptôme serait muet — un cadre vide sur la page d'un client, sans
  // message. C'est ce qui rend cette directive sûre à appliquer.
  // ── Lot v162 : ce que la politique appliquée contient désormais ───────────
  //
  // Mesuré avant d'écrire quoi que ce soit, dans un vrai navigateur, sur douze
  // pages du produit construit : **cinq cent quarante-deux requêtes, toutes en
  // même origine.** Scripts, récupérations, polices, feuilles de style : rien
  // qui vienne d'ailleurs. Il n'y a donc rien à autoriser de plus — et une
  // politique qui n'autorise que ce que le produit demande n'a rien à casser.
  //
  // Ce que chaque directive vaut, dit sans l'enjoliver :
  //
  //   script-src   pas d'`unsafe-eval` : `eval` et consorts sont refusés. Pas de
  //                source externe : un `<script src="https://…">` glissé dans
  //                une page ne charge rien. `'unsafe-inline'` reste, et il faut
  //                le dire — un script EN LIGNE injecté s'exécuterait encore.
  //                Le retirer demande des nonces ; voir la note en bas.
  //   connect-src  c'est la directive qui compte le plus ici : même si un script
  //                s'exécutait, il ne pourrait envoyer ce qu'il a lu qu'à notre
  //                propre origine ou à Supabase. Plus d'exfiltration vers un
  //                serveur choisi par l'attaquant.
  //   style-src    `'unsafe-inline'` est inévitable : le produit pose ses styles
  //                en ligne partout. La directive interdit au moins une feuille
  //                de style distante.
  //   img-src      volontairement large (`https:`) : un commerçant héberge ses
  //                photos où il veut, `safeMediaSrc` accepte tout hôte sûr. La
  //                resserrer casserait des pages en ligne. Même raison pour
  //                `media-src`.
  //
  // `default-src 'self'` ferme tout ce qui n'est pas nommé ci-dessus.
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${enDeveloppement ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "media-src 'self' https: blob:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
      `frame-src ${frameSrc()}`,
      "worker-src 'self' blob:",
      "manifest-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "object-src 'none'",
      "form-action 'self'",
      "upgrade-insecure-requests",
    ].join("; "),
  },
  // CSP OBSERVÉE — ce qui reste à atteindre, et rien d'autre.
  //
  // Elle ne double plus la politique appliquée : elle ne porte QUE la marche
  // suivante, `script-src` sans `'unsafe-inline'`. Tant que cette marche n'est
  // pas franchie, un script injecté en ligne s'exécute ; la franchir demande un
  // nonce par requête.
  //
  // Pourquoi ce n'est pas fait dans ce lot, précisément : un nonce se fabrique
  // par requête, donc dans le middleware, et il ne vaut que pour une page rendue
  // à la demande. Quatre-vingt-dix pages du produit sont PRÉ-RENDUES : leur HTML
  // est écrit une fois pour toutes, sans nonce. Poser l'en-tête sur elles
  // bloquerait leurs propres scripts — la vitrine cesserait de fonctionner.
  //
  // La page qui rend du contenu d'utilisateur, elle, est déjà dynamique : c'est
  // `/[slug]`, et un nonce n'y coûterait rien. Mais le middleware ne sait pas
  // distinguer `/mon-commerce` de `/features` sans recopier la table des routes
  // — et une table recopiée diverge (lots v159, v160, v161). C'est cette
  // distinction qu'il faut résoudre, pas le nonce lui-même.
  {
    key: "Content-Security-Policy-Report-Only",
    value: ["script-src 'self'"].join("; "),
  },
]

// Adresse tapée -> page qui y répond. Lu par redirects() ET par le test des adresses réservées.
export const ADRESSES_TAPEES = {
  "/#pricing": ["pricing", "tarifs", "prix"],
  "/#faq": ["faq"],
  "/contact": ["aide", "help", "support"],
  "/auth/login": ["connexion", "login"],
  "/auth/signup": ["inscription", "signup"],
  "/examples": ["exemples", "modeles"],
  "/legal": ["mentions-legales"],
  "/terms": ["cgu", "cgv"],
  "/privacy": ["confidentialite"],
}

const nextConfig = {
  // Verification TypeScript active au build : bloque les regressions de types ET les
  // imports casses (qui crashaient au runtime). Le code typecheck a 0 erreur (2026-07-07).
  typescript: { ignoreBuildErrors: false },
  // Le navigateur ne peut pas savoir si la clé Anthropic existe côté serveur. On
  // lui transmet UN BOOLÉEN au build : sans clé, l'éditeur ne monte même pas le
  // bloc « Générer ma page avec l'IA » (au lieu de laisser rédiger, attendre,
  // puis répondre « arrive très bientôt »). Voir src/lib/generationIa.ts.
  env: { NEXT_PUBLIC_GENERATION_IA: process.env.ANTHROPIC_API_KEY ? "1" : "0" },
  // (Clé `eslint` retirée : non supportée par Next 16 — ESLint n'est pas câblé au build.
  //  La sécurité de type est assurée par `typescript.ignoreBuildErrors: false` ci-dessus.)
  // Optimisation d'images : autorise l'optimisation Next des assets Supabase Storage
  // (prepare la migration <img> -> next/image sur les pages publiques).
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
    formats: ["image/avif", "image/webp"],
  },
  // Tree-shaking cible des gros barrels (bundle par-route allege).
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "react-simple-maps"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
  // Les adresses qu'on tape de soi-même (qrowg.com/tarifs, /aide, /connexion…)
  // menaient à « Page introuvable » (v1426, v1430). Chacune est aussi RÉSERVÉE
  // (lib/adressesReservees) : sans ça, la page d'un commerçant à cette adresse
  // serait masquée par la redirection — un test vérifie les deux listes ensemble.
  async redirects() {
    return Object.entries(ADRESSES_TAPEES).flatMap(([destination, sources]) =>
      sources.map(source => ({ source: "/" + source, destination, permanent: true })))
  },
}
export default nextConfig
