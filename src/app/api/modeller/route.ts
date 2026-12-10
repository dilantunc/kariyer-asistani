/**
 * Teşhis: Bu API anahtarıyla kullanılabilen ve metin üretebilen Gemini modellerini listeler.
 * Anahtarın kendisi yanıtta yer almaz.
 */
type ModelInfo = { name: string; supportedGenerationMethods?: string[] };

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return Response.json({ error: "GEMINI_API_KEY tanımlı değil." }, { status: 500 });

  const result: Record<string, string[] | string> = {};
  for (const version of ["v1beta", "v1"]) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/${version}/models?pageSize=200`, {
        headers: { "x-goog-api-key": apiKey },
      });
      if (!res.ok) {
        result[version] = `Hata: ${res.status}`;
        continue;
      }
      const data = (await res.json()) as { models?: ModelInfo[] };
      result[version] = (data.models ?? [])
        .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
        .map((m) => m.name.replace("models/", ""));
    } catch {
      result[version] = "Hata: istek gönderilemedi";
    }
  }
  return Response.json(result);
}
