import { incidents } from "../data/incidents";

const severityStyle = {
  Critical: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  Medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

function Label({ children }) {
  return <p className="text-xs font-mono uppercase tracking-[0.2em] text-slate-500 mb-1.5">{children}</p>;
}

export default function PostMortems() {
  return (
    <section id="post-mortems" className="space-y-6 scroll-mt-8">
      <div className="space-y-1">
        <h2 className="text-3xl font-bold tracking-tight">What Went Wrong</h2>
        <p className="text-slate-400">Real incidents, real causes, no excuses.</p>
      </div>

      <div className="grid gap-4">
        {incidents.map((incident) => (
          <article key={incident.id} className="border border-slate-800 rounded-2xl p-6 bg-slate-900/20 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3 text-xs font-mono">
                <span className="text-blue-400 font-semibold px-2 py-0.5 rounded bg-blue-500/5 border border-blue-500/10">
                  {incident.id}
                </span>
                <span className="text-slate-500">{incident.date}</span>
                <span className={`px-2 py-0.5 rounded-full border ${severityStyle[incident.severity]}`}>
                  {incident.severity}
                </span>
                <span className="px-2 py-0.5 rounded-full border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                  {incident.status}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-slate-200">{incident.title}</h3>
            </div>

            <div className="grid md:grid-cols-2 gap-x-8 gap-y-5 text-sm text-slate-400 leading-relaxed">
              <div>
                <Label>What happened</Label>
                <p>{incident.happened}</p>
              </div>
              <div>
                <Label>Root cause</Label>
                <p>{incident.cause}</p>
              </div>
              <div>
                <Label>What changed</Label>
                <ul className="space-y-1.5">
                  {incident.fix.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-slate-600">▪</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Label>Lesson</Label>
                <p className="text-slate-200 text-base">{incident.lesson}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
