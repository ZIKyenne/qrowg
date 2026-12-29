"use client";

/**
 * SubscribeButton — bouton d'abonnement.
 *
 * v957 : il jouait une séquence « scan QR » avant d'ouvrir le paiement (repli en
 * carré, faisceau, flash vert, étincelles), avec une durée MINIMALE imposée :
 * au moins trois secondes d'attente artificielle au moment exact où le client
 * décide de payer. Il ne fait plus qu'une chose : il dit qu'il travaille, puis
 * il ouvre le paiement dès que la session est prête.
 *
 * `onSubscribe` renvoie une string (URL) => redirection immédiate.
 */

import React, { useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";

export type SubscribeButtonProps = {
  /**
   * Libellé du bouton au repos. OBLIGATOIRE.
   *
   * Il était optionnel, avec « Passer à Business » pour défaut : une carte qui
   * oubliait de le passer vendait donc le plan le plus cher en silence. C'est
   * arrivé à la carte Starter à 4,90 euros, deux jours durant. Un libellé
   * manquant doit casser la compilation, pas choisir un plan.
   */
  label: string;
  /**
   * Action déclenchée au clic (création de la session de paiement).
   * Si elle renvoie une string, le composant y redirige aussitôt.
   */
  onSubscribe?: () => Promise<string | void> | string | void;
  /** Texte affiché pendant la préparation du paiement. */
  successLabel?: string;
  /** Couleur d'accent (or par défaut). */
  accent?: string;
  /** Largeur du bouton. */
  width?: number | string;
  /** Hauteur du bouton. */
  height?: number;
  /** Appelé si `onSubscribe` échoue — le bouton revient à l'état initial. */
  onError?: (error: unknown) => void;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  /** « primary » : or plein (une seule formule par grille). « secondary » : contour. */
  variant?: "primary" | "secondary";
};

export default function SubscribeButton({
  // PAS de valeur par défaut. Elle valait « Passer à Business », et une carte
  // qui oubliait de passer son libellé se mettait donc à vendre le plan le plus
  // cher sans que rien ne le signale — c'est exactement ce qui est arrivé à la
  // carte Starter à 4,90 €. Un libellé manquant doit casser la compilation, pas
  // choisir un plan à la place du commerçant.
  label,
  onSubscribe,
  successLabel = "Redirection vers le paiement",
  accent = "#D4AF45",
  width = "100%",
  height = 48,
  onError,
  className,
  style,
  disabled = false,
  variant = "primary",
}: SubscribeButtonProps) {
  const [busy, setBusy] = useState(false);

  const run = useCallback(async () => {
    if (busy || disabled) return;
    setBusy(true);
    try {
      const redirectTo = await onSubscribe?.();
      if (typeof redirectTo === "string") { window.location.assign(redirectTo); return; }
      setBusy(false);
    } catch (err) {
      setBusy(false);
      onError?.(err);
    }
  }, [busy, disabled, onSubscribe, onError]);

  return (
    <Button
      type="button"
      onClick={run}
      disabled={disabled}
      loading={busy}
      variant={variant}
      fullWidth={width === "100%"}
      className={className}
      style={{
        height, width: width === "100%" ? undefined : width,
        // L'or du bouton de paiement, à plat.
        ...(variant === "primary" ? { background: accent } : null),
        boxShadow: "none",
        ...style,
      }}
    >
      {busy ? `${successLabel}…` : label}
    </Button>
  );
}
