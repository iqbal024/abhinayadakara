/**
 * Klien AI di sisi server. API key hanya dibaca dari env, tidak pernah dikirim ke browser.
 *
 * AI_PROVIDER=anthropic (default) memakai Anthropic Messages API.
 * AI_PROVIDER=openai memakai endpoint kompatibel OpenAI (/chat/completions):
 * OpenAI, Gemini (OpenAI-compatible), Groq, OpenRouter, dll. via AI_BASE_URL.
 */

import dns from "node:dns";

// Di Windows/jaringan tertentu IPv6 macet sehingga fetch ke API menggantung sampai timeout.
dns.setDefaultResultOrder("ipv4first");

export type ChatTurn = { role: "user" | "assistant"; content: string };

export class AiError extends Error {}

/** Batas waktu per percobaan. Bisa diubah lewat AI_TIMEOUT_MS. */
const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS) || 40_000;
const RETRIES = 1;

function config() {
  const provider = (process.env.AI_PROVIDER ?? "anthropic").toLowerCase();
  const apiKey = process.env.AI_API_KEY ?? (provider === "anthropic" ? process.env.ANTHROPIC_API_KEY : process.env.OPENAI_API_KEY);
  if (!apiKey) throw new AiError("AI belum dikonfigurasi. Isi AI_API_KEY di file .env server.");
  const model = process.env.AI_MODEL ?? (provider === "anthropic" ? "claude-sonnet-5-5" : "gpt-4o-mini");
  const baseUrl = (process.env.AI_BASE_URL ?? (provider === "anthropic" ? "https://api.anthropic.com/v1" : "https://api.openai.com/v1")).replace(/\/$/, "");
  return { provider, apiKey, model, baseUrl };
}

export function isAiConfigured() {
  return Boolean(process.env.AI_API_KEY ?? process.env.ANTHROPIC_API_KEY ?? process.env.OPENAI_API_KEY);
}

/**
 * Model "thinking" (mis. Gemini 3.x) lambat jika dibiarkan berpikir panjang.
 * AI_REASONING_EFFORT (none|minimal|low|medium|high) membatasinya. Default "low" hanya untuk Gemini.
 */
function reasoningEffort(baseUrl: string) {
  const env = process.env.AI_REASONING_EFFORT?.trim();
  if (env) return env.toLowerCase() === "off" ? undefined : env;
  return baseUrl.includes("generativelanguage.googleapis.com") ? "low" : undefined;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Kirim percakapan ke model, kembalikan teks jawaban. */
export async function generateText({ system, messages, maxTokens = 1200 }: { system: string; messages: ChatTurn[]; maxTokens?: number }) {
  const { provider, apiKey, model, baseUrl } = config();
  let effort = reasoningEffort(baseUrl);
  let tokenField: "max_tokens" | "max_completion_tokens" = "max_tokens";

  const post = () =>
    provider === "anthropic"
      ? fetch(`${baseUrl}/messages`, {
          method: "POST",
          signal: AbortSignal.timeout(TIMEOUT_MS),
          headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
          body: JSON.stringify({ model, system, max_tokens: maxTokens, messages }),
        })
      : fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          signal: AbortSignal.timeout(TIMEOUT_MS),
          headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model,
            [tokenField]: maxTokens,
            ...(effort ? { reasoning_effort: effort } : {}),
            messages: [{ role: "system", content: system }, ...messages],
          }),
        });

  let res: Response | undefined;
  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    if (attempt > 0) await sleep(1500);
    const started = Date.now();
    try {
      res = await post();
      // Parameter yang tidak didukung model: sesuaikan lalu ulangi tanpa menghitung sebagai gagal.
      if (res.status === 400 && provider !== "anthropic") {
        const body = await res.clone().text();
        if (effort && body.includes("reasoning_effort")) {
          effort = undefined;
          res = await post();
        } else if (tokenField === "max_tokens" && body.includes("max_completion_tokens")) {
          tokenField = "max_completion_tokens";
          res = await post();
        }
      }
    } catch (e) {
      lastError = e;
      console.error(`[ai] percobaan ${attempt + 1} gagal setelah ${Date.now() - started}ms`, e instanceof Error ? e.name : e);
      res = undefined;
      continue;
    }
    // 429/5xx sering sementara: coba sekali lagi.
    if ((res.status === 429 || res.status >= 500) && attempt < RETRIES) {
      console.error(`[ai] status ${res.status}, mengulang`);
      continue;
    }
    break;
  }

  if (!res) {
    console.error("[ai] request gagal", lastError);
    throw new AiError("AI Tutor tidak dapat dihubungi (timeout/jaringan). Periksa koneksi internet server, VPN, atau proxy.");
  }

  if (!res.ok) {
    const body = (await res.text()).slice(0, 500);
    console.error(`[ai] ${provider} ${baseUrl} model=${model} status=${res.status}`, body);
    if (res.status === 429) throw new AiError("AI Tutor sedang sibuk atau kuota habis. Coba lagi beberapa saat.");
    if (res.status === 401 || res.status === 403) throw new AiError("AI_API_KEY ditolak provider. Periksa key dan AI_PROVIDER.");
    if (res.status === 404) throw new AiError("Model atau AI_BASE_URL tidak ditemukan. Periksa AI_MODEL dan AI_BASE_URL.");
    throw new AiError(`AI Tutor gagal memproses permintaan (status ${res.status}). Lihat log server.`);
  }

  const data = await res.json();
  const text: string | undefined =
    provider === "anthropic"
      ? data?.content?.filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("")
      : data?.choices?.[0]?.message?.content;

  if (!text?.trim()) throw new AiError("AI Tutor tidak memberikan jawaban. Coba lagi.");
  return text.trim();
}
