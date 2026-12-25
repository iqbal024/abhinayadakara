"use client";

import { useEffect, useState } from "react";

/** Bilah progres baca di atas layar. */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const total = rect.height - window.innerHeight;
        setProgress(total <= 0 ? 1 : Math.min(1, Math.max(0, -rect.top / total)));
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [targetId]);
  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent print:hidden" aria-hidden>
      <div className="h-full origin-left bg-gradient-to-r from-brand via-purple-500 to-amber-400" style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}
