"use client";

import { useEffect, useState } from "react";
import type { StudyEntry } from "@/lib/types";
import { localStudyStore as store } from "@/lib/storage";
import { currentStreak, minutesLast7Days, minutesOn, toDateKey } from "@/lib/streak";
import { fetchCommitDays, GITHUB_USERNAME } from "@/lib/github";

const DAILY_GOAL = 60; // dakika

export default function StudyTracker() {
  const [entries, setEntries] = useState<StudyEntry[]>([]);
  const [date, setDate] = useState(() => toDateKey(new Date()));
  const [minutes, setMinutes] = useState(60);
  const [topic, setTopic] = useState("");
  const [note, setNote] = useState("");
  const [commitDays, setCommitDays] = useState<Record<string, number>>({});
  const [githubError, setGithubError] = useState(false);

  useEffect(() => {
    store.list().then(setEntries);
    fetchCommitDays()
      .then(setCommitDays)
      .catch(() => setGithubError(true));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!topic.trim() || minutes <= 0) return;
    await store.add({ date, minutes, topic: topic.trim(), note: note.trim() || undefined });
    setEntries(await store.list());
    setTopic("");
    setNote("");
  }

  async function handleRemove(id: string) {
    await store.remove(id);
    setEntries(await store.list());
  }

  const todayKey = toDateKey(new Date());
  const today = minutesOn(entries, todayKey);
  const commitsToday = commitDays[todayKey] ?? 0;
  const streak = currentStreak(entries, new Date(), Object.keys(commitDays));
  const studiedToday = today > 0 || commitsToday > 0;
  const week = minutesLast7Days(entries);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Günlük Çalışma</h1>

      <section className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
        <Stat label="Seri" value={`${streak} gün`} />
        <Stat label="Bugün" value={`${today} / ${DAILY_GOAL} dk`} />
        <Stat label="Son 7 gün" value={`${week} dk`} />
        <Stat label="GitHub (bugün)" value={githubError ? "—" : `${commitsToday} commit`} />
      </section>

      <p className="text-xs text-neutral-500">
        Seriye hem buradaki kayıtlar hem de{" "}
        <a href={`https://github.com/${GITHUB_USERNAME}`} className="underline">
          GitHub
        </a>
        &apos;a commit attığın günler sayılır.
        {githubError && " GitHub verisi şu an alınamadı."}
      </p>

      {!studiedToday && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          Bugün henüz kayıt yok. {streak > 0 ? `${streak} günlük serini bozma, ` : ""}küçük bir adım bile sayılır.
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">
            Tarih
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" />
          </label>
          <label className="text-sm">
            Süre (dk)
            <input
              type="number"
              min={1}
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="input"
            />
          </label>
          <label className="text-sm">
            Konu
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="ör. Next.js routing"
              className="input"
              required
            />
          </label>
        </div>
        <label className="block text-sm">
          Not (isteğe bağlı)
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="input" />
        </label>
        <button type="submit" className="rounded-md bg-neutral-900 px-4 py-2 text-sm text-white dark:bg-white dark:text-neutral-900">
          Kaydet
        </button>
      </form>

      <section>
        <h2 className="mb-2 font-medium">Kayıtlar</h2>
        {entries.length === 0 ? (
          <p className="text-sm text-neutral-500">Henüz kayıt yok.</p>
        ) : (
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {entries.map((e) => (
              <li key={e.id} className="flex items-start justify-between gap-4 py-2 text-sm">
                <div>
                  <span className="text-neutral-500">{e.date}</span> · <strong>{e.minutes} dk</strong> · {e.topic}
                  {e.note && <p className="text-neutral-500">{e.note}</p>}
                </div>
                <button onClick={() => handleRemove(e.id)} className="text-xs text-neutral-500 hover:text-red-600">
                  Sil
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}
