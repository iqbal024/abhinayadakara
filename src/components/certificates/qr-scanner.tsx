"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import jsQR from "jsqr";
import { Camera, CameraOff, ImageUp, Loader2, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Ambil kode verifikasi dari isi QR: URL .../verify/KODE atau kode mentah. */
export function extractCertificateCode(text: string) {
  const raw = text.trim();
  const fromUrl = raw.match(/\/verify\/([A-Z0-9]{8,32})(?:[/?#]|$)/i);
  if (fromUrl) return fromUrl[1].toUpperCase();
  if (/^[A-Z0-9]{8,32}$/i.test(raw)) return raw.toUpperCase();
  return null;
}

type Status = "idle" | "starting" | "scanning" | "found" | "error";

/**
 * Pemindai QR sertifikat lewat kamera (jsQR, jalan di semua browser modern termasuk iPhone)
 * atau dari foto/gambar yang diunggah.
 */
export function QrScanner() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number>(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);

  const stop = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => stop, [stop]);

  const handleResult = useCallback(
    (text: string) => {
      const code = extractCertificateCode(text);
      if (!code) {
        setMessage("QR terbaca, tetapi bukan QR sertifikat Abhinaya Dakara Indonesia.");
        return false;
      }
      stop();
      setStatus("found");
      router.push(`/verify/${code}`);
      return true;
    },
    [router, stop],
  );

  function decode(source: CanvasImageSource, width: number, height: number) {
    const canvas = canvasRef.current!;
    // Perkecil gambar besar agar cepat; QR tetap terbaca.
    const scale = Math.min(1, 1000 / Math.max(width, height));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
  }

  async function start() {
    setMessage(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("error");
      setMessage("Browser tidak mendukung kamera. Gunakan unggah foto QR atau verifikasi manual.");
      return;
    }
    setStatus("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      setStatus("scanning");

      let last = 0;
      const tick = (t: number) => {
        if (!streamRef.current) return;
        // ~8 kali per detik cukup dan hemat baterai.
        if (t - last > 120 && video.readyState === video.HAVE_ENOUGH_DATA) {
          last = t;
          const result = decode(video, video.videoWidth, video.videoHeight);
          if (result?.data && handleResult(result.data)) return;
        }
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
    } catch (e) {
      stop();
      setStatus("error");
      const name = e instanceof DOMException ? e.name : "";
      setMessage(
        name === "NotAllowedError"
          ? "Izin kamera ditolak. Izinkan akses kamera di pengaturan browser, atau unggah foto QR."
          : name === "NotFoundError"
            ? "Kamera tidak ditemukan. Unggah foto QR atau gunakan verifikasi manual."
            : "Kamera tidak dapat dibuka. Pastikan situs dibuka lewat HTTPS, atau unggah foto QR.",
      );
    }
  }

  function stopScan() {
    stop();
    setStatus("idle");
  }

  async function onFile(file: File) {
    setMessage(null);
    try {
      const bitmap = await createImageBitmap(file);
      const result = decode(bitmap, bitmap.width, bitmap.height) ?? null;
      bitmap.close();
      if (!result?.data) setMessage("QR tidak ditemukan pada gambar. Pastikan QR terlihat jelas dan tidak terpotong.");
      else handleResult(result.data);
    } catch {
      setMessage("Gambar tidak dapat dibaca.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const active = status === "starting" || status === "scanning";

  return (
    <div className="space-y-4">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-navy-950">
        <video ref={videoRef} playsInline muted className={active ? "size-full object-cover" : "hidden"} />
        {!active && (
          <div className="flex size-full flex-col items-center justify-center gap-3 p-6 text-center text-slate-300">
            {status === "found" ? <Loader2 className="size-10 animate-spin text-emerald-400" /> : <ScanLine className="size-12 text-blue-400" />}
            <p className="text-sm">{status === "found" ? "QR terbaca, membuka hasil verifikasi..." : "Arahkan kamera ke QR code pada sertifikat"}</p>
          </div>
        )}
        {active && (
          <>
            <div className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(6,11,26,0.55)]" />
            <div className="pointer-events-none absolute inset-x-[18%] h-0.5 animate-[scanline_2.2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-blue-400 to-transparent" />
            {status === "starting" && <Loader2 className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 animate-spin text-white" />}
          </>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />

      <div className="flex flex-wrap gap-2">
        {active ? (
          <Button variant="ghost" className="flex-1 border border-slate-200" onClick={stopScan}><CameraOff className="size-4" />Hentikan Kamera</Button>
        ) : (
          <Button variant="brand" className="flex-1" onClick={start} disabled={status === "found"}><Camera className="size-4" />Pindai dengan Kamera</Button>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
        <Button variant="ghost" className="flex-1 border border-slate-200" onClick={() => fileRef.current?.click()} disabled={status === "found"}>
          <ImageUp className="size-4" />Unggah Foto QR
        </Button>
      </div>
      {message && <p role="alert" className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">{message}</p>}
    </div>
  );
}
