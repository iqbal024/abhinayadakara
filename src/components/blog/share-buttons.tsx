"use client";

import { useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/** Ikon merek sederhana (lucide v1 tidak lagi menyertakan logo merek). */
function glyph(text: string) {
  function Glyph({ className }: { className?: string }) {
    return <span className={cn("text-[13px] font-black leading-none", className)}>{text}</span>;
  }
  return Glyph;
}
const FacebookIcon = glyph("f");
const XIcon = glyph("𝕏");
const LinkedinIcon = glyph("in");

export function ShareButtons({ title, vertical }: { title: string; vertical?: boolean }) {
  const [copied, setCopied] = useState(false);
  const share = (build: (url: string, text: string) => string) => () => {
    window.open(build(encodeURIComponent(window.location.href), encodeURIComponent(title)), "_blank", "noopener,noreferrer,width=640,height=560");
  };
  const items = [
    { label: "WhatsApp", icon: MessageCircle, onClick: share((u, t) => `https://wa.me/?text=${t}%20${u}`) },
    { label: "Facebook", icon: FacebookIcon, onClick: share((u) => `https://www.facebook.com/sharer/sharer.php?u=${u}`) },
    { label: "X", icon: XIcon, onClick: share((u, t) => `https://twitter.com/intent/tweet?url=${u}&text=${t}`) },
    { label: "LinkedIn", icon: LinkedinIcon, onClick: share((u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}`) },
    {
      label: copied ? "Tersalin" : "Salin tautan",
      icon: copied ? Check : Link2,
      onClick: () =>
        navigator.clipboard.writeText(window.location.href).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }),
    },
  ];
  return (
    <div className={cn("flex gap-2", vertical && "flex-col")}>
      {items.map(({ label, icon: Icon, onClick }) => (
        <button
          key={label}
          type="button"
          onClick={onClick}
          title={label}
          aria-label={`Bagikan via ${label}`}
          className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:-translate-y-0.5 hover:border-navy-900 hover:bg-navy-900 hover:text-white"
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  );
}
