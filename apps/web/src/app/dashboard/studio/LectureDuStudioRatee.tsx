"use client"

// Ce que le Studio montre quand il n'a pas pu lire les annonces (v591) : la phrase, et « Réessayer » qui relit la page.

import { useRouter } from "next/navigation"
import { LectureRatee } from "@/components/ui/LectureRatee"
import { PHRASE_LECTURE_RATEE } from "@/lib/studio/lectures"

export function LectureDuStudioRatee() {
  const router = useRouter()
  return (
    <div style={{ padding: "clamp(16px, 3vw, 32px)", maxWidth: 1180, marginRight: "auto" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, margin: "0 0 16px", color: "var(--text)" }}>Studio</h1>
      <LectureRatee message={PHRASE_LECTURE_RATEE} reessayer={() => router.refresh()} />
    </div>
  )
}
