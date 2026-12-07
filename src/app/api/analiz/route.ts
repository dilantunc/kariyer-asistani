import { GoogleGenAI } from "@google/genai";
import profile from "@/data/profile.json";
import { buildPrompt, extractionSchema, scoreAnalysis, type Extraction } from "@/lib/analysis";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const MIN_LEN = 100;
const MAX_LEN = 15000;

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "GEMINI_API_KEY tanımlı değil (.env.local veya Vercel ayarları)." }, { status: 500 });
  }

  let jobAd: string;
  try {
    const body = (await req.json()) as { jobAd?: unknown };
    jobAd = typeof body.jobAd === "string" ? body.jobAd.trim() : "";
  } catch {
    return Response.json({ error: "Geçersiz istek." }, { status: 400 });
  }
  if (jobAd.length < MIN_LEN) {
    return Response.json({ error: `İlan metni çok kısa (en az ${MIN_LEN} karakter).` }, { status: 400 });
  }
  if (jobAd.length > MAX_LEN) {
    return Response.json({ error: `İlan metni çok uzun (en fazla ${MAX_LEN} karakter).` }, { status: 400 });
  }

  const profileText = JSON.stringify(profile);

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: buildPrompt(jobAd, profileText),
      config: {
        temperature: 0,
        responseMimeType: "application/json",
        responseJsonSchema: extractionSchema,
      },
    });

    const extraction = JSON.parse(response.text ?? "") as Extraction;
    if (!Array.isArray(extraction.requirements) || extraction.requirements.length === 0) {
      return Response.json({ error: "İlanda şart bulunamadı. Metnin tamamını yapıştırdığından emin ol." }, { status: 422 });
    }

    return Response.json(scoreAnalysis(extraction, profile));
  } catch (err) {
    console.error("Analiz hatası:", err);
    const message = err instanceof Error && /429|quota/i.test(err.message)
      ? "Gemini kullanım sınırına ulaşıldı. Biraz bekleyip tekrar dene."
      : "Analiz sırasında bir hata oluştu.";
    return Response.json({ error: message }, { status: 502 });
  }
}
