"use client";

import { useEffect, useRef } from "react";

/** Définit le titre du fichier PDF suggéré et ouvre la boîte d'impression / PDF une fois les polices prêtes. */
export function AutoPrint({ title }: { title: string }) {
  const fired = useRef(false);

  useEffect(() => {
    document.title = title;
    if (fired.current) return;
    fired.current = true;

    let cancelled = false;
    const trigger = () => {
      if (!cancelled) {
        setTimeout(() => {
          if (!cancelled) window.print();
        }, 200);
      }
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(trigger).catch(trigger);
    } else {
      trigger();
    }

    return () => {
      cancelled = true;
    };
  }, [title]);

  return null;
}
