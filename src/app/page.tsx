import Link from "next/link";

const cards = [
  { href: "/calisma", title: "Günlük Çalışma", text: "Bugün ne çalıştığını kaydet, serini koru.", ready: true },
  { href: "/ilan-analizi", title: "İlan Analizi", text: "İlanı yapıştır, eşleşme oranını ve eksiklerini gör.", ready: false },
  { href: "/cv", title: "CV Uyarlama", text: "İlana göre ATS uyumlu CV üret, DOCX indir.", ready: false },
  { href: "/profil", title: "Profil", text: "Tüm çıktıların beslendiği ana profil bilgileri.", ready: true },
];

export default function Home() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Kariyer Asistanı</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="rounded-lg border border-neutral-200 p-4 hover:border-neutral-400 dark:border-neutral-800"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-medium">{c.title}</h2>
              {!c.ready && <span className="text-xs text-neutral-500">yakında</span>}
            </div>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{c.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
