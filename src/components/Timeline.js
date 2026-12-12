function getStatusStyle(status) {
  if (status === "Done") return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  if (status === "In Progress") return "bg-amber-500/10 text-amber-400 border-amber-500/20";
  return "bg-slate-800 text-slate-400 border-slate-700";
}

export default function Timeline({ title, icon, entries }) {
  return (
    <div className="border border-slate-800/80 rounded-2xl p-6 bg-slate-900/40 backdrop-blur-sm">
      <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
        <span>{icon}</span> {title}
      </h2>

      <div className="space-y-6 relative before:absolute before:inset-y-0 before:left-2 before:w-[1px] before:bg-slate-800">
        {entries.map((entry) => (
          <div key={entry.version} className="relative pl-6 group">
            {/* Timeline dot identifier */}
            <div className="absolute left-[5px] top-[6px] w-2 h-2 rounded-full bg-slate-700 group-hover:bg-blue-400 transition-colors" />
            
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-blue-400 font-mono text-xs font-semibold px-2 py-0.5 rounded bg-blue-500/5 border border-blue-500/10">
                {entry.version}
              </span>
              <span className="text-slate-500 text-xs font-mono">{entry.date}</span>
              <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${getStatusStyle(entry.status)}`}>
                {entry.status}
              </span>
            </div>

            <h3 className="font-semibold text-slate-200 mb-2">{entry.title}</h3>

            <ul className="text-slate-400 text-sm space-y-1.5 list-none">
              {entry.items.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-slate-600 mt-0.5">▪</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
