"use client"

import { useDialogue } from "@/components/ui/useDialogue"
import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import QrowgLogo from "@/components/QrowgLogo"
import { ButtonLink } from "@/components/ui/Button"

// En-tête du site public : le même sur l'accueil et sur Fonctionnalités
// (revue interne du 9 septembre — Fonctionnalités n'avait que Tarifs et Connexion).
// `page` dit où l'on est : sur l'accueil les entrées sont des ancres de la page ;
// ailleurs elles renvoient vers l'accueil, et l'entrée de la page courante est
// marquée `aria-current`.

/**
 * La navigation du site public.
 *
 * ── Ce que le lot v190 a corrigé ─────────────────────────────────────────
 *
 * Elle portait CINQ entrées dont deux disaient la même chose à un visiteur :
 * « Modèles » menait à la section `#templates` de l'accueil, « Exemples » à la
 * section `#examples` — et les deux montraient les mêmes six métiers. Pendant
 * ce temps, la vraie galerie de modèles, `/examples`, n'était dans la
 * navigation sous aucun nom.
 *
 * La section `#templates` a été retirée de l'accueil (elle faisait doublon et
 * montrait de faux aperçus). « Modèles » pointe donc vers la page qui les
 * montre vraiment, et l'entrée « Exemples » disparaît : elle ne nommait qu'une
 * ancre qu'on atteint en faisant défiler.
 *
 * `href` l'emporte sur `id` : une entrée peut viser une page, pas seulement une
 * ancre de l'accueil.
 */
const NAV_LINKS: { label: string; id: string; href?: string }[] = [
  { label: "Fonctionnalités", id: "features"  },
  { label: "Modèles",         id: "templates", href: "/examples" },
  { label: "Tarifs",          id: "pricing"   },
  { label: "FAQ",             id: "faq"       },
]

// v955 : le MÊME en-tête sur toutes les pages publiques (guides, outils,
// générateurs, usages, offres…). Chacune avait le sien — un seul bouton ici,
// deux là, jamais les mêmes : on ne retrouvait pas le menu d'une page à l'autre.
// `cta` garde l'appel propre à une page (« Créer ma carte » sur la page bars) ;
// `reserve` pose sous l'en-tête fixe la hauteur qu'il occupe.
export default function EnTeteSite({ page = "accueil", cta, reserve = false }: {
  page?: "accueil" | "features" | "templates" | "autre"
  cta?: { href: string; label: string }
  reserve?: boolean
}) {
  const accueil = page === "accueil"
  const hrefDe = (id: string) => {
    const lien = NAV_LINKS.find(l => l.id === id)
    if (lien?.href) return lien.href
    return (page === "features" && id === "features") ? "/features" : accueil ? `#${id}` : `/#${id}`
  }

  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  // Il s'annonçait « dialog » sans en être un : ni Échap, ni tabulation retenue,
  // ni focus rendu au bouton qui l'ouvre (lot v122).
  const fermerMenu = useCallback(() => setMenuOpen(false), [])
  const { ref: refMenu, props: propsMenu } = useDialogue(menuOpen, fermerMenu, { label: "Menu mobile" })
  const [active,   setActive]   = useState("")
  const [authed,   setAuthed]   = useState(false)
  useEffect(() => {
    // Header conscient de la connexion : un utilisateur connecté voit « Mon espace »
    // au lieu de « Connexion / Commencer » (sinon il croit être anonyme).
    createClient().auth.getUser().then(({ data }) => setAuthed(!!data.user)).catch(() => {})
  }, [])
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", fn, { passive: true })
    return () => window.removeEventListener("scroll", fn)
  }, [])
  useEffect(() => {
    if (!accueil) return
    const ids = NAV_LINKS.map(l => l.id)
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id) }),
      { rootMargin: "-40% 0px -55% 0px" }
    )
    ids.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el) })
    // v924 : revenu en haut (au-dessus de la première section), plus aucun lien
    // n'est souligné — « Fonctionnalités » restait allumé sur le haut de l'accueil.
    const enHaut = () => {
      const premier = ids.map(id => document.getElementById(id)).filter(Boolean).map(el => el!.getBoundingClientRect().top).sort((x, y) => x - y)[0]
      if (premier !== undefined && premier > window.innerHeight * 0.45) setActive("")
    }
    window.addEventListener("scroll", enHaut, { passive: true })
    return () => { obs.disconnect(); window.removeEventListener("scroll", enHaut) }
  }, [accueil])
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [menuOpen])
  return (
    <>
      {reserve && <div aria-hidden style={{ height: "calc(68px + env(safe-area-inset-top))" }} />}
      <style>{`
        .nl::after{content:"";position:absolute;bottom:-2px;left:0;right:0;height:1.5px;
          background:var(--accent);transform:scaleX(0);
          transform-origin:left;transition:transform 0.25s ease;border-radius:2px;}
        .nl:hover::after,.nl.act::after{transform:scaleX(1);}
        .nl:hover{color:var(--ink) !important;}
        .nl:focus-visible,.nct:focus-visible{outline:2px solid rgba(201,168,76,0.6);outline-offset:4px;border-radius:4px;}
        .ml{display:block;color:var(--muted);text-decoration:none;font-size:18px;padding:16px 0;
          border-bottom:1px solid rgba(201,168,76,0.08);transition:color 0.2s;}
        .ml:hover,.ml.act{color:var(--ink);}
        @keyframes slideMenu{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
        @media(max-width:900px){.dNav{display:none !important;}.brg{display:flex !important;}}
        @media(min-width:901px){.brg{display:none !important;}#mobileMenu{display:none !important;}}
        @media(max-width:640px){.navWrap{padding:env(safe-area-inset-top) 20px 0 !important;}}
        @media(prefers-reduced-motion:reduce){.nl::after{transition:none;}}
      `}</style>
      <nav aria-label="Navigation principale" className="navWrap qf-entete" style={{
        position:"fixed",top:0,left:0,right:0,zIndex:200,
        display:"flex",alignItems:"center",justifyContent:"space-between",
        padding:"env(safe-area-inset-top) 48px 0",height:"calc(68px + env(safe-area-inset-top))",
        // Mesuré en capture le 27 septembre : à 0,9 d'opacité, le contenu se LIT
        // derrière l'en-tête pendant le défilement — on déchiffrait « ODÈLES » à
        // travers le logo. Le flou adoucit, il ne masque pas.
        background:scrolled?"rgba(8,8,8,0.97)":"rgba(8,8,8,0.97)",
        backdropFilter:"blur(28px)",WebkitBackdropFilter:"blur(28px)",
        borderBottom:scrolled?"1px solid rgba(201,168,76,0.2)":"1px solid rgba(201,168,76,0.07)",
        boxShadow:scrolled?"0 4px 32px rgba(0,0,0,0.5)":"none",
        transition:"background 0.3s,border-color 0.3s,box-shadow 0.3s",
      }}>
        <Link href="/" aria-label="QRowg — accueil" style={{textDecoration:"none",display:"inline-flex",transition:"transform 0.2s var(--mo-ease-spring)"}}
          onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.transform="scale(1.04)"}}
          onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.transform="none"}}>
          <QrowgLogo size={22} />
        </Link>
        <div className="dNav" role="menubar" style={{display:"flex",alignItems:"center",gap:32}}>
          {NAV_LINKS.map(({label,id})=>{
            const href=hrefDe(id); const isAct=accueil ? active===id : page===id
            return(<Link key={id} href={href} role="menuitem" aria-current={isAct?"page":undefined}
              className={"nl"+(isAct?" act":"")}
              style={{color:isAct?"var(--ink)":"var(--muted)",textDecoration:"none",fontSize:14,
                fontWeight:isAct?600:400,position:"relative",paddingBottom:2,transition:"color 0.2s"}}>{label}</Link>)
          })}
        </div>
        <div className="dNav" style={{display:"flex",alignItems:"center",gap:16}}>
          {authed ? (
            <ButtonLink href="/dashboard" className="nct" size="sm">Mon espace</ButtonLink>
          ) : (<>
            <Link href="/auth/login" className="nl"
              style={{color:"var(--muted)",textDecoration:"none",fontSize:14,position:"relative",paddingBottom:2,transition:"color 0.2s"}}>Connexion</Link>
            {cta ? <ButtonLink href={cta.href} className="nct" size="sm">{cta.label}</ButtonLink>
              : <ButtonLink href="/creer" className="nct" size="sm">Composer ma page</ButtonLink>}
          </>)}
        </div>
        {/* Burger — sibling direct de <nav> (hors .dNav, sinon masqué par display:none parent en mobile) */}
        <button onClick={()=>setMenuOpen(o=>!o)} aria-label={menuOpen?"Fermer le menu":"Ouvrir le menu"}
          aria-expanded={menuOpen} aria-controls="mobileMenu" className="brg"
          style={{display:"none",background:menuOpen?"rgba(255,255,255,0.10)":"rgba(255,255,255,0.05)",
            border:"1px solid rgba(255,255,255,0.14)",borderRadius:12,cursor:"pointer",
            width:44,height:44,flexDirection:"column",gap:5,alignItems:"center",justifyContent:"center",
            transition:"background 0.2s,border-color 0.2s"}}>
          {[
            {tf:menuOpen?"rotate(45deg) translate(5px,5px)":"none",op:1},
            {tf:"none",op:menuOpen?0:1},
            {tf:menuOpen?"rotate(-45deg) translate(5px,-5px)":"none",op:1},
          ].map((s,i)=>(
            <span key={i} style={{display:"block",width:22,height:2,background:"var(--ink, #F1F1E9)",
              borderRadius:2,transform:s.tf,opacity:s.op,transition:"transform 0.25s,opacity 0.2s"}}/>
          ))}
        </button>
      </nav>
      {menuOpen&&(
        <div id="mobileMenu" ref={refMenu} {...propsMenu} style={{
          position:"fixed",top:"calc(68px + env(safe-area-inset-top))",left:0,right:0,bottom:0,zIndex:199,
          background:"rgba(8,8,8,0.97)",backdropFilter:"blur(20px)",
          padding:"32px",display:"flex",flexDirection:"column",
          animation:"slideMenu 0.25s ease",overflowY:"auto",
        }}>
          {NAV_LINKS.map(({label,id})=>(
            <Link key={id} href={hrefDe(id)}
              className={"ml"+((accueil ? active===id : page===id)?" act":"")}
              onClick={()=>setMenuOpen(false)}>{label}</Link>
          ))}
          <div style={{marginTop:32,display:"flex",flexDirection:"column",gap:12}}>
            {authed ? (
              <ButtonLink href="/dashboard" onClick={()=>setMenuOpen(false)} size="lg" fullWidth>Mon espace</ButtonLink>
            ) : (<>
              <ButtonLink href="/auth/login" onClick={()=>setMenuOpen(false)} variant="ghost" size="lg" fullWidth>Connexion</ButtonLink>
              {cta ? <ButtonLink href={cta.href} onClick={()=>setMenuOpen(false)} size="lg" fullWidth>{cta.label}</ButtonLink>
                : <ButtonLink href="/creer" onClick={()=>setMenuOpen(false)} size="lg" fullWidth>Composer ma page</ButtonLink>}
            </>)}
          </div>
        </div>
      )}
    </>
  )
}

