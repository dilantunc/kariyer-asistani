"use client";

import { useState } from "react";
import type { AnalysisResult, Recommendation, Requirement } from "@/lib/analysis";
import { WEIGHTS } from "@/lib/analysis";

const RECOMMENDATION: Record<Recommendation, { label: string; className: string }> = {
  apply: { label: "Başvur", className: "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200" },
  "apply-carefully": {
    label: "Dikkatli başvur",
    className: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  },
  skip: { label: "Başvurma", className: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200" },
};

export default function IlanAnaliziPage() {
  const [jobAd, setJobAd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  async function analyze() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/analiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobAd }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Bilinmeyen hata");
      setResult(data as AnalysisResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Bilinmeyen hata");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">İlan Analizi</h1>

      <div className="space-y-2">
        <textarea
          value={jobAd}
          onChange={(e) => setJobAd(e.target.value)}
          rows={10}
          placeholder="İlan metninin tamamını buraya yapıştır…"
          className="input"
        />
        <div className="flex items-center gap-3">
          <button
            onClick={analyze}
            disabled={loading || jobAd.trim().length < 100}
            className="rounded-md bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-40 dark:bg-white dark:text-neutral-900"
          >
            {loading ? "Analiz ediliyor…" : "Analiz et"}
          </button>
          <span className="text-xs text-neutral-500">{jobAd.trim().length} karakter</span>
        </div>
      </div>

      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-900 dark:bg-red-950 dark:text-red-200">{error}</p>}

      {result && <Result result={result} />}
    </div>
  );
}

function Result({ result }: { result: AnalysisResult }) {
  const rec = RECOMMENDATION[result.recommendation];
  const required = result.requirements.filter((r) => r.kind === "required");
  const preferred = result.requirements.filter((r) => r.kind === "preferred");

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold">
          {result.jobTitle}
          {result.company && <span className="font-normal text-neutral-500"> · {result.company}</span>}
        </h2>
        {result.seniority && <p className="text-sm text-neutral-500">Seviye: {result.seniority}</p>}
        <p className="mt-2 text-sm">{result.summary}</p>
      </header>

      <section className="flex flex-wrap items-center gap-4">
        <div className="text-4xl font-bold">%{result.score}</div>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${rec.className}`}>{rec.label}</span>
      </section>

      <p className="text-xs text-neutral-500">
        Hesap: zorunlu şartlar %{result.requiredScore} × {WEIGHTS.required}
        {result.preferredScore !== null && <> + tercih edilenler %{result.preferredScore} × {WEIGHTS.preferred}</>}
        {result.preferredScore === null && " (tercih edilen şart yok, ağırlığın tamamı zorunlulara verildi)"}
      </p>

      <RequirementList title="Zorunlu şartlar" items={required} />
      {preferred.length > 0 && <RequirementList title="Tercih sebepleri" items={preferred} />}

      {result.rejectedEvidence.length > 0 && (
        <p className="text-xs text-neutral-500">
          Doğrulanamadığı için eksik sayılanlar: {result.rejectedEvidence.join(", ")}
        </p>
      )}

      {result.model && <p className="text-xs text-neutral-500">Model: {result.model}</p>}
    </div>
  );
}

function RequirementList({ title, items }: { title: string; items: Requirement[] }) {
  const matched = items.filter((r) => r.matched).length;
  return (
    <section>
      <h3 className="mb-2 border-b border-neutral-200 pb-1 font-medium dark:border-neutral-800">
        {title} <span className="text-sm font-normal text-neutral-500">({matched}/{items.length})</span>
      </h3>
      <ul className="space-y-2">
        {items.map((r) => (
          <li key={r.skill} className="text-sm">
            <span className={r.matched ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}>
              {r.matched ? "✓" : "✗"}
            </span>{" "}
            <strong>{r.skill}</strong>
            <p className="ml-5 text-neutral-600 dark:text-neutral-400">{r.note}</p>
            {r.evidence && <p className="ml-5 text-xs italic text-neutral-500">Profilde: “{r.evidence}”</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
