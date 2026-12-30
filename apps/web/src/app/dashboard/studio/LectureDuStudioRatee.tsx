"use client"

// Ce que le Studio montre quand il n'a pas pu lire les annonces (v591) : la phrase, et « Réessayer » qui relit la page.

import { useRouter } from "next/navigation"
import { LectureRatee } from "@/components/ui/LectureRatee"
import { PageHeader } from "@/components/ui/PageHeader"
import { PHRASE_LECTURE_RATEE } from "@/lib/studio/lectures"
import { largeurAvecGouttiere } from "@/lib/largeurDesEcrans"

export function LectureDuStudioRatee() {
  const router = useRouter()
  return (
    <div style={{ padding: "var(--qd-gouttiere)", maxWidth: largeurAvecGouttiere("grille"), marginRight: "auto" }}>
      <PageHeader title="Studio" gap={16} />
      <LectureRatee message={PHRASE_LECTURE_RATEE} reessayer={() => router.refresh()} />
    </div>
  )
}
