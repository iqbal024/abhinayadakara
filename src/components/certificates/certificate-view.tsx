import { formatDateRange } from "@/lib/certificate-format";
import { cn } from "@/lib/utils";

export type CertificateViewData = {
  recipientName: string;
  nip: string | null;
  role: string;
  predicate: string | null;
  trainingTitle: string;
  trainingSubtitle: string | null;
  organizer: string;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  signerName: string;
  signerTitle: string;
  signatureImage: string | null;
  number: string | null;
  status: "DRAFT" | "ISSUED" | "REVOKED";
};

/** Ukuran relatif lebar sertifikat (cqw) agar tampilan sama di layar maupun cetak. */
const cq = (n: number) => `${n}cqw`;

function nameSize(name: string) {
  if (name.length > 42) return cq(2.6);
  if (name.length > 32) return cq(3.1);
  if (name.length > 24) return cq(3.6);
  return cq(4.1);
}

function Laurel({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 40 80" className={cn("h-full w-auto scale-x-150", flip && "-scale-x-150")} aria-hidden>
      <path d="M30 76 C12 62 8 36 18 6" fill="none" stroke="#c9971c" strokeWidth="2.4" strokeLinecap="round" />
      {[10, 20, 30, 40, 50, 60].map((y, i) => (
        <g key={y} fill="url(#leaf)">
          <ellipse cx={14 + i * 0.6} cy={y + 4} rx="4" ry="8" transform={`rotate(${-38 + i * 4} ${14 + i * 0.6} ${y + 4})`} />
          <ellipse cx={26 - i * 0.3} cy={y + 8} rx="3.4" ry="7" transform={`rotate(${40 - i * 3} ${26 - i * 0.3} ${y + 8})`} />
        </g>
      ))}
      <defs>
        <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7d774" />
          <stop offset="1" stopColor="#b8860b" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Lengkung navy + emas di sudut (dipakai kiri-atas, diputar 180° untuk kanan-bawah). */
function CornerSwoosh({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={cn("absolute", className)} aria-hidden preserveAspectRatio="none">
      <defs>
        <linearGradient id="navySwoosh" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0a1a5c" />
          <stop offset="1" stopColor="#1e40af" />
        </linearGradient>
        <linearGradient id="goldSwoosh" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b8860b" />
          <stop offset="0.5" stopColor="#f7e08a" />
          <stop offset="1" stopColor="#c9971c" />
        </linearGradient>
      </defs>
      <path d="M0 0 H330 C230 30 120 90 0 210 Z" fill="url(#navySwoosh)" />
      <path d="M0 236 C110 110 230 40 400 0 L372 0 C220 34 104 98 0 212 Z" fill="url(#goldSwoosh)" />
    </svg>
  );
}

type Props = { data: CertificateViewData; qrSvg: string; className?: string };

/**
 * Sertifikat A4 landscape. Seluruh ukuran memakai unit container (cqw),
 * jadi komponen ini menskala sendiri di pratinjau dashboard, halaman verifikasi, dan cetak.
 */
export function CertificateView({ data, qrSvg, className }: Props) {
  const dateText = formatDateRange(data.startDate, data.endDate);
  return (
    <div className={cn("certificate-sheet @container relative aspect-[297/210] w-full overflow-hidden bg-white text-navy-900", className)}>
      {/* Latar & ornamen */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_45%,rgba(59,130,246,0.12),transparent_45%),radial-gradient(ellipse_at_10%_80%,rgba(201,151,28,0.08),transparent_40%)]" />
      <div className="absolute right-[3%] top-[18%] h-[52%] w-[16%] bg-[linear-gradient(90deg,rgba(59,130,246,0.10)_1px,transparent_1px),linear-gradient(rgba(59,130,246,0.10)_1px,transparent_1px)] bg-[size:12%_9%] [mask-image:linear-gradient(to_left,black,transparent)]" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo.png" alt="" className="absolute left-1/2 top-1/2 w-[38%] -translate-x-1/2 -translate-y-1/2 opacity-[0.035]" />
      <CornerSwoosh className="left-0 top-0 h-[28%] w-[30%]" />
      <CornerSwoosh className="bottom-0 right-0 h-[28%] w-[30%] rotate-180" />
      <div className="absolute inset-[1.6%] border-[0.25cqw] border-[#d4a72c]" />
      <div className="absolute inset-[2.3%] border-[0.08cqw] border-[#d4a72c]/70" />

      {data.status !== "ISSUED" && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <span className="-rotate-12 rounded-[1cqw] border-[0.4cqw] px-[3cqw] py-[0.6cqw] font-black uppercase tracking-widest opacity-25" style={{ fontSize: cq(7), color: data.status === "REVOKED" ? "#dc2626" : "#64748b", borderColor: "currentColor" }}>
            {data.status === "REVOKED" ? "Dicabut" : "Draf"}
          </span>
        </div>
      )}

      {/* Isi */}
      <div className="relative z-10 flex h-full flex-col items-center px-[11%] pt-[3.6%] text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo.png" alt="Abhinaya Dakara Indonesia" className="h-auto w-[22%]" />
        <h1 className="mt-[1.2%] font-serif font-bold leading-none tracking-[0.08em]" style={{ fontSize: cq(6.2) }}>SERTIFIKAT</h1>
        <div className="mt-[0.8%] flex w-[64%] items-center gap-[2cqw]">
          <span className="h-[0.25cqw] flex-1 bg-gradient-to-r from-transparent to-[#d4a72c]" />
          <span className="font-semibold tracking-[0.35em]" style={{ fontSize: cq(1.45) }}>DIBERIKAN KEPADA</span>
          <span className="h-[0.25cqw] flex-1 bg-gradient-to-l from-transparent to-[#d4a72c]" />
        </div>

        <div className="mt-[1.6%] w-[76%] rounded-[1.6cqw] bg-gradient-to-r from-[#e11d48] via-[#f59e0b] to-[#facc15] p-[0.22cqw]">
          <div className="flex min-h-[6.4cqw] items-center justify-center rounded-[1.4cqw] bg-white px-[2cqw] py-[0.6cqw]">
            <p className="font-serif font-bold leading-tight text-[#0b1f7a]" style={{ fontSize: nameSize(data.recipientName) }}>{data.recipientName}</p>
          </div>
        </div>

        {data.nip && (
          <div className="mt-[1%] w-[40%] rounded-full bg-gradient-to-r from-[#e11d48] via-[#f59e0b] to-[#facc15] p-[0.18cqw]">
            <p className="rounded-full bg-white px-[2cqw] py-[0.35cqw] font-semibold" style={{ fontSize: cq(1.5) }}>NIP : {data.nip}</p>
          </div>
        )}

        <p className="mt-[1.2%] text-slate-700" style={{ fontSize: cq(1.45) }}>
          atas partisipasinya sebagai <span className="font-bold text-navy-900" style={{ fontSize: cq(1.75) }}>{data.role}</span> dalam pelatihan
        </p>
        <h2 className="mt-[0.6%] font-serif font-bold leading-tight text-[#0b1f9a]" style={{ fontSize: cq(data.trainingTitle.length > 60 ? 2.4 : 3) }}>{data.trainingTitle}</h2>
        {data.trainingSubtitle && <p className="font-serif font-bold leading-tight text-[#0b1f9a]" style={{ fontSize: cq(2.2) }}>{data.trainingSubtitle}</p>}

        {data.predicate && (
          <div className="mt-[1.2%] flex h-[5.2cqw] items-center gap-[1cqw]">
            <Laurel />
            <div className="rounded-full bg-gradient-to-r from-[#f5c84b] via-[#fde68a] to-[#d4a72c] p-[0.22cqw]">
              <p className="min-w-[30cqw] rounded-full bg-white px-[2.4cqw] py-[0.45cqw] text-left font-bold" style={{ fontSize: cq(1.9) }}>
                Predikat : <span className="text-[#0b1f7a]">{data.predicate}</span>
              </p>
            </div>
            <Laurel flip />
          </div>
        )}

        <p className="mt-[1%] text-[#0b1f7a]" style={{ fontSize: cq(1.35) }}>
          Diselenggarakan oleh {data.organizer}, {dateText}
          {data.location && <>, <strong>{data.location}</strong></>}
        </p>
      </div>

      {/* Footer: QR, nomor, tanda tangan */}
      <div className="absolute inset-x-[15%] bottom-[6.5%] z-10 flex items-end justify-between gap-[2cqw]">
        <div className="flex items-center gap-[1.4cqw]">
          <div className="rounded-[0.8cqw] border-[0.25cqw] border-[#d4a72c] bg-white p-[0.6cqw]">
            <div className="size-[8.4cqw] [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          </div>
          <div className="h-[9cqw] w-[0.25cqw] bg-[#d4a72c]" />
          <div className="max-w-[30cqw] text-left" style={{ fontSize: cq(1.15) }}>
            <p className="font-bold text-[#0b1f7a]">
              Nomor Sertifikat : <span className="font-mono">{data.number ?? "— (belum diterbitkan)"}</span>
            </p>
            <p className="mt-[0.5cqw] leading-snug text-slate-700">
              Sertifikat ini sah apabila nama beserta nomor sertifikat ini terdaftar di website resmi Yayasan Abhinaya Dakara Indonesia. Pindai QR untuk verifikasi.
            </p>
          </div>
          <div className="h-[9cqw] w-[0.25cqw] bg-[#d4a72c]" />
        </div>
        <div className="w-[26cqw] text-center">
          <p className="font-bold leading-tight" style={{ fontSize: cq(1.35) }}>{data.signerTitle}</p>
          <div className="flex h-[5.4cqw] items-center justify-center">
            {data.signatureImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={data.signatureImage} alt="Tanda tangan" className="max-h-full max-w-[70%] object-contain" />
            ) : null}
          </div>
          <div className="border-t-[0.15cqw] border-navy-900 pt-[0.3cqw]">
            <p className="font-bold text-[#0b1f7a]" style={{ fontSize: cq(1.55) }}>{data.signerName}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
