"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type RevealProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Jeda animasi dalam ms (untuk efek stagger). */
  delay?: number;
  direction?: "up" | "left" | "right" | "zoom";
};

/** Memunculkan anak elemen dengan animasi saat masuk viewport (sekali saja). */
export function Reveal({ delay = 0, direction = "up", className, style, children, ...props }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-dir={direction} className={cn("reveal", className)} style={{ transitionDelay: `${delay}ms`, ...style }} {...props}>
      {children}
    </div>
  );
}
