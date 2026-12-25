"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MB, uploadRules, validateUpload, type MediaKind } from "@/config/upload";

type MediaUploadProps = {
  /** Nama field hidden yang dikirim ke server action. */
  name: string;
  kind: MediaKind;
  label: string;
  defaultValue?: string | null;
  error?: string;
  /** Dipanggil setiap URL berubah (upload / hapus), mis. untuk pratinjau langsung. */
  onChange?: (url: string) => void;
};

export function MediaUpload({ name, kind, label, defaultValue, error, onChange }: MediaUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrlState] = useState(defaultValue ?? "");
  const setUrl = (next: string) => {
    setUrlState(next);
    onChange?.(next);
  };
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const rule = uploadRules[kind];
  const Icon = kind === "image" ? ImagePlus : Video;

  async function handleFile(file: File) {
    const invalid = validateUpload(kind, file);
    if (invalid) return setMessage(invalid);

    setMessage(null);
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("kind", kind);
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Upload gagal.");
      setUrl(json.url);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Upload gagal.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <span className="text-xs font-semibold text-ink">{label}</span>
      <input type="hidden" name={name} value={url} />

      {url && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          {kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="Pratinjau" className="max-h-56 w-full object-contain" />
          ) : (
            <video src={url} controls className="max-h-56 w-full" />
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept={rule.mimeTypes.join(",")}
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        <Button type="button" variant="ghost" size="sm" className="border border-slate-200" disabled={uploading} onClick={() => inputRef.current?.click()}>
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Icon className="size-4" />}
          {uploading ? "Mengunggah..." : url ? "Ganti file" : "Pilih file"}
        </Button>
        {url && !uploading && (
          <Button type="button" variant="ghost" size="sm" className="text-red-600" onClick={() => setUrl("")}>
            <Trash2 className="size-4" />Hapus
          </Button>
        )}
        <span className="text-[11px] text-muted">Maks {rule.maxBytes / MB} MB · {rule.label}</span>
      </div>

      {(message || error) && <p className="text-xs text-red-600">{message ?? error}</p>}
    </div>
  );
}
