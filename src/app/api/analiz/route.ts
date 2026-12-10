import { ApiError, GoogleGenAI } from "@google/genai";
import profile from "@/data/profile.json";
import {
  buildPrompt,
  extractionSchema,
  scoreAnalysis,
  type Extraction,
} from "@/lib/analysis";

// Sırayla denenecek modeller: ana model yoğunsa veya bulunamazsa bir sonrakine geçilir
const MODELS = [
  process.env.GEMINI_MODEL || "gemini-3.8-flash",
  // Yedekler: /api/modeller listesinde (v1) gerçekten bulunan modeller
  "gemini-3.7-flash",
  "gemini-3.5-flash",
  "gemini-2.5-flash",
].filter((m, i, all) => all.indexOf(m) === i);
const MIN_LEN = 100;
const MAX_LEN = 15000;
const RETRY_DELAYS_MS = [2000]; // her model için 503/429 gelirse 1 kez daha dene

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const canFallback = (err: unknown) =>
  err instanceof ApiError &&
  (err.status === 503 || err.status === 429 || err.status === 404);
const isTemporary = (err: unknown) =>
  err instanceof ApiError && (err.status === 503 || err.status === 429);

/** Gemini geçici olarak yoğunsa (503) veya kota anlık dolduysa (429) bekleyip tekrar dener */
async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (!isTemporary(err) || attempt >= RETRY_DELAYS_MS.length) throw err;
      console.warn(
        `Gemini geçici hata (${(err as ApiError).status}), ${attempt + 1}. tekrar deneniyor…`,
      );
      await sleep(RETRY_DELAYS_MS[attempt]);
    }
  }
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      {
        error:
          "GEMINI_API_KEY tanımlı değil (.env.local veya Vercel ayarları).",
      },
      { status: 500 },
    );
  }

  let jobAd: string;
  try {
    const body = (await req.json()) as { jobAd?: unknown };
    jobAd = typeof body.jobAd === "string" ? body.jobAd.trim() : "";
  } catch {
    return Response.json({ error: "Geçersiz istek." }, { status: 400 });
  }
  if (jobAd.length < MIN_LEN) {
    return Response.json(
      { error: `İlan metni çok kısa (en az ${MIN_LEN} karakter).` },
      { status: 400 },
    );
  }
  if (jobAd.length > MAX_LEN) {
    return Response.json(
      { error: `İlan metni çok uzun (en fazla ${MAX_LEN} karakter).` },
      { status: 400 },
    );
  }

  const profileText = JSON.stringify(profile);

  const ai = new GoogleGenAI({ apiKey });
  const contents = buildPrompt(jobAd, profileText);
  let lastError: unknown;

  for (const model of MODELS) {
    try {
      const response = await withRetry(() =>
        ai.models.generateContent({
          model,
          contents,
          config: {
            temperature: 0,
            responseMimeType: "application/json",
            responseJsonSchema: extractionSchema,
          },
        }),
      );
      return handleResponse(response.text, model);
    } catch (err) {
      lastError = err;
      const status = err instanceof ApiError ? err.status : "-";
      console.error(
        `Analiz hatası (model: ${model}, status: ${status}):`,
        err instanceof Error ? err.message : err,
      );
      if (!canFallback(err)) break; // anahtar hatası gibi durumlarda diğer modelleri denemenin anlamı yok
    }
  }

  return errorResponse(lastError);
}

function handleResponse(text: string | undefined, model: string) {
  try {
    const extraction = JSON.parse(text ?? "") as Extraction;
    if (
      !Array.isArray(extraction.requirements) ||
      extraction.requirements.length === 0
    ) {
      return Response.json(
        {
          error:
            "İlanda şart bulunamadı. Metnin tamamını yapıştırdığından emin ol.",
        },
        { status: 422 },
      );
    }

    return Response.json({ ...scoreAnalysis(extraction, profile), model });
  } catch {
    return Response.json(
      { error: "Gemini'den gelen yanıt okunamadı. Tekrar dene." },
      { status: 502 },
    );
  }
}

function errorResponse(err: unknown) {
  const status = err instanceof ApiError ? err.status : undefined;
  let message = "Analiz sırasında bir hata oluştu.";
  if (status === 503)
    message = "Gemini şu an çok yoğun. Birkaç dakika sonra tekrar dene.";
  else if (status === 429)
    message = "Gemini kullanım sınırına ulaşıldı. Biraz bekleyip tekrar dene.";
  else if (status === 404)
    message = "Model bulunamadı. GEMINI_MODEL ayarını kontrol et.";
  else if (status === 400 || status === 403)
    message = "Gemini isteği reddetti. API anahtarını kontrol et.";
  return Response.json({ error: message }, { status: 502 });
}
