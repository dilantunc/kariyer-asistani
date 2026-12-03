import { toDateKey } from "./streak";

export const GITHUB_USERNAME = "dilantunc";

type GitHubEvent = { type: string; created_at: string; repo: { name: string } };

/**
 * Son ~90 günde GitHub'a push yapılan günleri döndürür.
 * Herkese açık "events" API'sini kullanır: token gerekmez, saatte 60 istek sınırı vardır.
 * Sonuç: { "2026-12-03": 2, ... } → o gün kaç kez push yapıldığı.
 */
export async function fetchPushDays(username: string = GITHUB_USERNAME): Promise<Record<string, number>> {
  const days: Record<string, number> = {};
  // API en fazla 3 sayfa x 100 olay döndürür
  for (let page = 1; page <= 3; page++) {
    const res = await fetch(`https://api.github.com/users/${username}/events/public?per_page=100&page=${page}`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) throw new Error(`GitHub API hatası: ${res.status}`);
    const events = (await res.json()) as GitHubEvent[];
    for (const e of events) {
      if (e.type !== "PushEvent") continue;
      const key = toDateKey(new Date(e.created_at)); // UTC → yerel gün
      days[key] = (days[key] ?? 0) + 1;
    }
    if (events.length < 100) break;
  }
  return days;
}
