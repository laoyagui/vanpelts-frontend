import Architecture from "../components/Architecture";
import BeforeAfter from "../components/BeforeAfter";
import LiveLab from "../components/LiveLab";
import PostMortems from "../components/PostMortems";
import Timeline from "../components/Timeline";
import { homelabTimeline, layers, softwareTimeline, stackLogos } from "../data/journey";
import { formatDuration } from "../lib/format";
import { readLab } from "../lib/lab";

// The live section reads a fresh file on every visit.
export const dynamic = "force-dynamic";

const nav = [
  ["Live", "#live"],
  ["Architecture", "#architecture"],
  ["What went wrong", "#post-mortems"],
  ["Journey", "#journey"],
];

export default async function Home() {
  const lab = await readLab();

  return (
    <main className="min-h-screen bg-slate-950 text-white px-6 py-8 selection:bg-blue-500/30 selection:text-blue-200">
      <div className="max-w-5xl mx-auto space-y-24">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <a href="#top" className="flex items-center gap-3">
            <svg viewBox="0 0 36 36" className="w-9 h-9" aria-hidden="true">
              <rect x="1" y="1" width="34" height="34" rx="6" fill="#0b1530" stroke="#3b82f6" strokeWidth="1.5" />
              <path d="M8 11h20M8 18h15M8 25h10" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="27" cy="25" r="2.5" fill="#10b981" />
            </svg>
            <span className="font-semibold tracking-tight">Vanpelts Lab</span>
          </a>
          <nav aria-label="Sections" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400">
            {nav.map(([label, href]) => (
              <a key={href} href={href} className="hover:text-white">{label}</a>
            ))}
          </nav>
        </header>

        <section id="top" className="grid md:grid-cols-[1.4fr_1fr] items-center gap-10">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-balance">Lyniker A. Aoyagui</h1>
            <p className="text-lg md:text-xl text-slate-300 leading-relaxed">
              Technical Innovation Leader building secure, scalable and modern solutions across cloud, infrastructure and
              software engineering.
            </p>
            <p className="text-slate-400 leading-relaxed">
              This page runs in my closet: residential internet, a mini PC, Docker, Linux and a questionable amount of
              curiosity.
            </p>
            {lab && !lab.stale && (
              <a href="#live" className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300 hover:border-emerald-400/60">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-400" />
                Still plugged in after {formatDuration(lab.uptimeSeconds)}
              </a>
            )}
          </div>
          <img
            src="/vanpelts-logo.webp"
            alt="Vanpelts Lab logo: a kid looking at a server"
            width="640"
            height="640"
            className="w-64 md:w-full mx-auto mix-blend-lighten [mask-image:radial-gradient(circle,black_55%,transparent_72%)]"
          />
        </section>

        <LiveLab />

        <Architecture />

        <PostMortems />

        <BeforeAfter />

        <section id="journey" className="space-y-6 scroll-mt-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">The Journey</h2>
            <p className="text-slate-400">Newest first.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6 items-start">
            <Timeline title="Homelab" icon="🏠" entries={homelabTimeline.toReversed()} />
            <Timeline title="Software" icon="💻" entries={softwareTimeline.toReversed()} />
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-3xl font-bold tracking-tight">Layer by Layer</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {layers.map((layer) => (
              <div key={layer.title}>
                <h3 className="font-semibold text-slate-200">
                  <span aria-hidden="true">{layer.icon}</span> {layer.title}
                </h3>
                <p className="mt-1 text-sm text-slate-400">{layer.description}</p>
                <p className="mt-2 text-sm text-slate-500">{layer.items.join(", ")}</p>
              </div>
            ))}
          </div>
          <ul aria-label="Tech stack" className="flex flex-wrap gap-2 pt-4">
            {stackLogos.map((item) => (
              <li key={item} className="px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300 text-sm">{item}</li>
            ))}
          </ul>
        </section>

        <footer className="text-slate-500 text-sm flex flex-wrap justify-between border-t border-slate-900 pt-8 pb-4 gap-4">
          <p>Built with curiosity, coffee and a mini PC hidden somewhere in São Paulo.</p>
          <p>&copy; {new Date().getFullYear()} vanpelts.com.br</p>
        </footer>
      </div>
    </main>
  );
}
