// identifiant.ts — la forme d'un identifiant du Studio (projet, page), écrite une
// seule fois (J12 : elle l'était cinq). Volontairement large (toute version
// d'UUID) : `lib/bornes.ts` en a une plus stricte, qui changerait ce qui est
// accepté. Module PUR.

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
