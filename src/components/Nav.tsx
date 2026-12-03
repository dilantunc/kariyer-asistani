import Link from "next/link";

const links = [
  { href: "/", label: "Ana Sayfa" },
  { href: "/calisma", label: "Günlük Çalışma" },
  { href: "/ilan-analizi", label: "İlan Analizi" },
  { href: "/cv", label: "CV" },
  { href: "/profil", label: "Profil" },
];

export default function Nav() {
  return (
    <nav className="border-b border-neutral-200 dark:border-neutral-800">
      <ul className="mx-auto flex max-w-3xl flex-wrap gap-4 px-4 py-3 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
