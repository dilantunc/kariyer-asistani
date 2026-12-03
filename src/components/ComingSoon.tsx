export default function ComingSoon({ title, plan }: { title: string; plan: string[] }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-sm text-neutral-500">Bu bölüm henüz yapım aşamasında. Planlanan özellikler:</p>
      <ul className="list-disc pl-5 text-sm">
        {plan.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  );
}
