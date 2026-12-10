/**
 * İlan analizi: tipler, Gemini'ye gönderilen şema ve puan hesabı.
 * Puanı Gemini değil, bu dosyadaki kod hesaplar (aynı girdi → aynı puan).
 */

export type Requirement = {
  skill: string; // ilandaki şart, ör. "React", "2+ yıl deneyim"
  kind: "required" | "preferred";
  matched: boolean; // profilde karşılığı var mı
  evidence: string | null; // profilden birebir alıntı (yoksa null)
  note: string; // kısa açıklama: neden var/yok, eksikse ne kadar önemli
};

export type Extraction = {
  jobTitle: string;
  company: string | null;
  seniority: string | null; // ör. "Junior", "Mid", belirtilmemişse null
  requirements: Requirement[];
  summary: string; // ilanın 1-2 cümlelik özeti
};

export type Recommendation = "apply" | "apply-carefully" | "skip";

export type AnalysisResult = Extraction & {
  score: number; // 0-100
  requiredScore: number; // 0-100
  preferredScore: number | null; // tercih edilen şart yoksa null
  recommendation: Recommendation;
  rejectedEvidence: string[]; // profilde bulunamadığı için reddedilen eşleşmeler
  model?: string; // yanıtı veren Gemini modeli
};

export const WEIGHTS = { required: 0.7, preferred: 0.3 } as const;

/** Gemini'den istenen JSON yapısı */
export const extractionSchema = {
  type: "object",
  properties: {
    jobTitle: { type: "string" },
    company: { type: ["string", "null"] },
    seniority: { type: ["string", "null"] },
    summary: { type: "string" },
    requirements: {
      type: "array",
      items: {
        type: "object",
        properties: {
          skill: { type: "string" },
          kind: { type: "string", enum: ["required", "preferred"] },
          matched: { type: "boolean" },
          evidence: { type: ["string", "null"] },
          note: { type: "string" },
        },
        required: ["skill", "kind", "matched", "evidence", "note"],
      },
    },
  },
  required: ["jobTitle", "company", "seniority", "summary", "requirements"],
} as const;

export function buildPrompt(jobAd: string, profileText: string): string {
  return `Sen bir kariyer danışmanısın. Aşağıdaki iş ilanını, adayın profiliyle karşılaştır.

KURALLAR:
1. İlandaki her şartı ayrı bir madde yap (teknik beceri, deneyim yılı, eğitim, dil, araç vb.).
   Görev tanımlarını ("ekiple çalışacak" gibi) şart sayma; yalnızca adaydan beklenen nitelikleri al.
2. kind: İlanda "aranan nitelikler / gereksinimler / must" altındaysa "required";
   "tercih sebebi / artı / nice to have / tercihen" ise "preferred". Belirsizse "required".
3. matched: Yalnızca profilde açıkça karşılığı varsa true. Tahmin yürütme, abartma.
   Yakın ama aynı olmayan beceriyi (ör. Vue yerine React) eşleşmiş sayma.
4. evidence: matched true ise profilden BİREBİR kopyalanmış kısa bir alıntı (en fazla 15 kelime). false ise null.
5. note: Türkçe, tek cümle. Eksikse bu şartın başvuru için ne kadar kritik olduğunu söyle.
6. summary: İlanın Türkçe 1-2 cümlelik özeti.
7. Sadece JSON döndür.

PROFİL (JSON):
${profileText}

İLAN:
${jobAd}`;
}

/** Profildeki tüm metin değerlerini tek bir düz metinde birleştirir (alıntı doğrulaması için) */
export function flattenStrings(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(flattenStrings).join(" \n ");
  if (value && typeof value === "object") return Object.values(value).map(flattenStrings).join(" \n ");
  return "";
}

/** Karşılaştırma için metni sadeleştir: küçük harf, Türkçe karakter ve noktalama farklarını yok say */
export function normalize(s: string): string {
  return s
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9+#]+/g, " ")
    .trim();
}

/**
 * Gemini'nin sonucunu doğrular ve puanlar.
 * Profilde geçmeyen bir alıntıyla "eşleşti" denmişse eşleşme iptal edilir.
 */
export function scoreAnalysis(extraction: Extraction, profile: unknown): AnalysisResult {
  const profileNorm = normalize(flattenStrings(profile));
  const rejectedEvidence: string[] = [];

  const requirements = extraction.requirements.map((r) => {
    if (!r.matched) return { ...r, evidence: null };
    const ev = r.evidence ? normalize(r.evidence) : "";
    if (ev.length > 0 && profileNorm.includes(ev)) return r;
    rejectedEvidence.push(r.skill);
    return { ...r, matched: false, evidence: null, note: "Profilde doğrulanabilir bir karşılığı bulunamadı." };
  });

  const ratio = (kind: Requirement["kind"]) => {
    const list = requirements.filter((r) => r.kind === kind);
    return list.length === 0 ? null : (list.filter((r) => r.matched).length / list.length) * 100;
  };

  const req = ratio("required");
  const pref = ratio("preferred");

  // Bir grup yoksa ağırlığın tamamı diğerine geçer
  let score: number;
  if (req !== null && pref !== null) score = req * WEIGHTS.required + pref * WEIGHTS.preferred;
  else score = req ?? pref ?? 0;

  const requiredScore = req ?? 100;
  const recommendation: Recommendation =
    score >= 70 && requiredScore >= 60 ? "apply" : score >= 50 ? "apply-carefully" : "skip";

  return {
    ...extraction,
    requirements,
    score: Math.round(score),
    requiredScore: Math.round(requiredScore),
    preferredScore: pref === null ? null : Math.round(pref),
    recommendation,
    rejectedEvidence,
  };
}
