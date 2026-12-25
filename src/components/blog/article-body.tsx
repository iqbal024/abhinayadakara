import { Fragment } from "react";

/**
 * Render isi artikel dari teks biasa dengan format ringan (tanpa HTML mentah):
 * "## " subjudul, "### " sub-subjudul, "> " kutipan, "- " / "* " daftar, "1. " daftar bernomor,
 * **tebal**, *miring*, dan baris kosong = paragraf baru.
 */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) =>
        part.length > 4 && part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>
        ) : part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
          <em key={i}>{part.slice(1, -1)}</em>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export function ArticleBody({ content }: { content: string }) {
  const blocks = content.replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  // Huruf besar (drop cap) hanya di paragraf biasa pertama.
  const isSpecial = (b: string) => {
    const lines = b.split("\n");
    return /^#{2,3} /.test(b) || lines.every((l) => l.startsWith(">")) || lines.every((l) => /^[-*]\s/.test(l)) || lines.every((l) => /^\d+[.)]\s/.test(l));
  };
  const firstParagraph = blocks.findIndex((b) => !isSpecial(b));

  return (
    <div className="space-y-6 text-[17px] leading-[1.85] text-slate-700">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (block.startsWith("### ")) return <h3 key={i} className="pt-2 font-display text-2xl font-semibold text-ink">{block.slice(4)}</h3>;
        if (block.startsWith("## ")) return <h2 key={i} className="pt-4 font-display text-3xl font-semibold leading-tight text-ink">{block.slice(3)}</h2>;
        if (lines.every((l) => l.startsWith(">"))) {
          return (
            <blockquote key={i} className="relative my-10 border-l-4 border-amber-400 pl-6 font-display text-2xl italic leading-snug text-navy-900">
              <Inline text={lines.map((l) => l.replace(/^>\s?/, "")).join(" ")} />
            </blockquote>
          );
        }
        if (lines.every((l) => /^[-*]\s/.test(l))) {
          return (
            <ul key={i} className="space-y-2 pl-1">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3"><span className="mt-3 size-1.5 shrink-0 rounded-full bg-amber-500" /><span><Inline text={l.replace(/^[-*]\s/, "")} /></span></li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\d+[.)]\s/.test(l))) {
          return (
            <ol key={i} className="space-y-2">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">{j + 1}</span>
                  <span><Inline text={l.replace(/^\d+[.)]\s/, "")} /></span>
                </li>
              ))}
            </ol>
          );
        }
        const dropCap = i === firstParagraph;
        return (
          <p key={i} className={dropCap ? "whitespace-pre-line first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-7xl first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-navy-900" : "whitespace-pre-line"}>
            <Inline text={block} />
          </p>
        );
      })}
    </div>
  );
}

/** Perkiraan waktu baca (200 kata/menit). */
export function readingMinutes(content: string) {
  return Math.max(1, Math.round(content.trim().split(/\s+/).length / 200));
}
