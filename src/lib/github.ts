import { toDateKey } from "./streak";

export const GITHUB_USERNAME = "dilantunc";

const API = "https://api.github.com";
const DAYS_BACK = 90;

type Repo = { name: string; pushed_at: string; fork: boolean };
type Commit = { commit: { author: { date: string } } };

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error(`GitHub API hatası: ${res.status}`);
  return (await res.json()) as T;
}

/**
 * Son 90 günde commit atılan günleri döndürür: { "2026-12-03": 2, ... }
 *
 * 1. Herkese açık repolarını listeler (1 istek).
 * 2. Son 90 günde push almış olanların, sana ait commit'lerini çeker (repo başına 1 istek).
 *
 * Token gerekmez; GitHub token'sız kullanımda saatte 60 istek izin verir.
 */
export async function fetchCommitDays(username: string = GITHUB_USERNAME): Promise<Record<string, number>> {
  // Sayfa her yenilendiğinde istek limitini harcamamak için sonucu 10 dakika sakla
  const cacheKey = `kariyer-asistani:commit-days:${username}`;
  try {
    const cached = JSON.parse(sessionStorage.getItem(cacheKey) ?? "null");
    if (cached && Date.now() - cached.at < 10 * 60 * 1000) return cached.days;
  } catch {
    // önbellek okunamazsa API'den devam et
  }

  const since = new Date(Date.now() - DAYS_BACK * 24 * 60 * 60 * 1000);
  const repos = await getJson<Repo[]>(`${API}/users/${username}/repos?per_page=100&sort=pushed`);
  const active = repos.filter((r) => !r.fork && new Date(r.pushed_at) >= since);

  const days: Record<string, number> = {};
  for (const repo of active) {
    const commits = await getJson<Commit[]>(
      `${API}/repos/${username}/${repo.name}/commits?author=${username}&since=${since.toISOString()}&per_page=100`,
    );
    for (const c of commits) {
      const key = toDateKey(new Date(c.commit.author.date)); // UTC → yerel gün
      days[key] = (days[key] ?? 0) + 1;
    }
  }

  try {
    sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), days }));
  } catch {
    // önbelleğe yazılamazsa sorun değil
  }
  return days;
}
