const results = [
  { label: "Container image", before: "1.1 GB", after: "332 MB" },
  { label: "Memory in use", before: "146 MB", after: "41 MB" },
  { label: "Logo file", before: "1.4 MB", after: "17 KB" },
];

export default function BeforeAfter() {
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-3xl font-bold tracking-tight">Before and After</h2>
        <p className="text-slate-400">This website, measured on 2026-12-11.</p>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {results.map((result) => (
          <div key={result.label} className="border border-slate-800 rounded-2xl p-6 bg-slate-900/20">
            <p className="text-sm text-slate-400">{result.label}</p>
            <p className="mt-3 text-3xl font-bold text-emerald-400">{result.after}</p>
            <p className="mt-1 text-sm font-mono text-slate-500">
              was <span className="line-through">{result.before}</span>
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
