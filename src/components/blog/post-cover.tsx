import { cn } from "@/lib/utils";

/** Sampul artikel; jika kosong, tampilkan latar navy bergradasi dengan nama kategori. */
export function PostCover({ src, alt, category, className, imgClassName }: { src: string | null; alt: string; category: string; className?: string; imgClassName?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-navy-900", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" className={cn("size-full object-cover", imgClassName)} />
      ) : (
        <div className="flex size-full items-end bg-[radial-gradient(circle_at_80%_10%,rgba(251,191,36,0.25),transparent_45%),radial-gradient(circle_at_10%_90%,rgba(59,130,246,0.35),transparent_55%)] p-5">
          <span className="font-display text-3xl font-semibold italic text-white/15">{category}</span>
        </div>
      )}
    </div>
  );
}
