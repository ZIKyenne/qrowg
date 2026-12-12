// instrumentation.ts — toute erreur serveur captée par Next (rendu, route, action)
// passe par `signalerErreur` (lib/erreursProd) : journal, comptage, alerte aux admins.
// Seulement en Node : la base et l'e-mail ne tournent pas dans l'environnement edge.
import type { Instrumentation } from "next"

export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return
  const { signalerErreur } = await import("@/lib/erreursProd")
  const digest = typeof err === "object" && err !== null && "digest" in err ? String((err as { digest: unknown }).digest) : undefined
  await signalerErreur({
    origine: "serveur",
    message: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
    // Le fichier de la route (« /app/[slug] ») plutôt que l'adresse visitée : jamais de requête ni d'identifiant.
    lieu: context.routePath || request.path,
    genre: context.routeType,
    digest,
  })
}
