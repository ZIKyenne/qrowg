import { lienEmail } from "@/lib/lienDeContact"

// L'adresse e-mail publique de QRowg, en un seul endroit.
//
// 31 déc. : le site en affichait six (contact@, support@, partners@, hello@,
// privacy@ et bonjour@qrowg.com) et aucune n'existait. Le propriétaire n'en
// relève qu'une. Toute page qui donne une adresse à écrire la lit ici ; la garde
// `adresseDeContact.test.ts` refuse une adresse en dur ailleurs.
export const ADRESSE_DE_CONTACT = "qrowg.supp@gmail.com"

/** Le lien `mailto:` de cette adresse, fabriqué par le seul atelier des liens de contact. */
export const LIEN_DE_CONTACT: string = lienEmail(ADRESSE_DE_CONTACT) ?? ""
