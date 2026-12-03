import profileData from "@/data/profile.json";
import type { Profile } from "@/lib/types";

const profile = profileData as Profile;

function period(start: string, end: string | null) {
  return `${start} – ${end ?? "Devam ediyor"}`;
}

export default function ProfilPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">{profile.name}</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          {profile.headline} · {profile.location}
        </p>
        <p className="mt-2 text-xs text-neutral-500">
          Bu bilgiler <code>src/data/profile.json</code> dosyasından geliyor. İlan analizi ve CV uyarlama yalnızca
          buradaki bilgileri kullanır.
        </p>
      </header>

      {profile.summary && (
        <Section title="Hakkında">
          <p className="whitespace-pre-line text-sm">{profile.summary}</p>
        </Section>
      )}

      <Section title="Deneyim">
        {profile.experience.map((x) => (
          <div key={`${x.company}-${x.start}`} className="mb-4">
            <div className="font-medium">
              {x.title} — {x.company}
            </div>
            <div className="text-xs text-neutral-500">
              {period(x.start, x.end)} · {x.type}
              {x.location && ` · ${x.location}`}
            </div>
            {x.bullets.length > 0 && (
              <ul className="mt-1 list-disc pl-5 text-sm">
                {x.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </Section>

      <Section title="Eğitim">
        {profile.education.map((e) => (
          <div key={e.school} className="mb-2 text-sm">
            <span className="font-medium">{e.school}</span> — {e.degree}{" "}
            <span className="text-neutral-500">({period(e.start, e.end)})</span>
          </div>
        ))}
      </Section>

      <Section title="Projeler">
        {profile.projects.length === 0 && <p className="text-sm text-neutral-500">Henüz proje eklenmedi.</p>}
        {profile.projects.map((p) => (
          <div key={p.name} className="mb-2 text-sm">
            <span className="font-medium">{p.name}</span>: {p.description}{" "}
            <span className="text-neutral-500">({p.tech.join(", ")})</span>
          </div>
        ))}
      </Section>

      <Section title="Sertifikalar">
        <ul className="list-disc pl-5 text-sm">
          {profile.certifications.map((c) => (
            <li key={c.name}>
              {c.name} — {c.issuer} ({c.date})
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Beceriler">
        <p className="text-sm">{[...profile.skills.technical, ...profile.skills.tools, ...profile.skills.soft].join(" · ")}</p>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 border-b border-neutral-200 pb-1 font-medium dark:border-neutral-800">{title}</h2>
      {children}
    </section>
  );
}
