import type { StudyEntry } from "./types";

/** Yerel saate göre YYYY-MM-DD */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

/**
 * Üst üste çalışılan gün sayısı.
 * Elle girilen kayıtlar ve extraDays (GitHub commit günleri) birlikte sayılır.
 * Bugün henüz kayıt yoksa seri dünden itibaren sayılır (gün bitmeden seri bozulmaz).
 */
export function currentStreak(
  entries: StudyEntry[],
  today: Date = new Date(),
  extraDays: Iterable<string> = [], // ör. GitHub'a commit atılan günler
): number {
  const days = new Set([...entries.filter((e) => e.minutes > 0).map((e) => e.date), ...extraDays]);
  let cursor = days.has(toDateKey(today)) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(toDateKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function minutesOn(entries: StudyEntry[], dateKey: string): number {
  return entries.filter((e) => e.date === dateKey).reduce((sum, e) => sum + e.minutes, 0);
}

/** Bugün dahil son 7 günün toplam dakikası */
export function minutesLast7Days(entries: StudyEntry[], today: Date = new Date()): number {
  const keys = new Set(Array.from({ length: 7 }, (_, i) => toDateKey(addDays(today, -i))));
  return entries.filter((e) => keys.has(e.date)).reduce((sum, e) => sum + e.minutes, 0);
}
