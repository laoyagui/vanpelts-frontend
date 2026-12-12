function Node({ title, detail, tone = "slate" }) {
  const tones = {
    slate: "border-slate-700 bg-slate-900/60",
    blue: "border-blue-500/40 bg-blue-950/30",
    emerald: "border-emerald-500/40 bg-emerald-950/30",
  };
  return (
    <div className={`flex-1 rounded-xl border px-4 py-3 ${tones[tone]}`}>
      <p className="font-semibold text-slate-200">{title}</p>
      <p className="text-xs text-slate-400 mt-0.5">{detail}</p>
    </div>
  );
}

function Down({ children, tone }) {
  const color = tone === "blue" ? "text-blue-400" : "text-emerald-400";
  return (
    <div className="flex items-center gap-3 py-2 pl-4 text-xs text-slate-400">
      <span aria-hidden="true" className={`text-lg leading-none ${color}`}>↓</span>
      <span>{children}</span>
    </div>
  );
}

function Gate({ title, detail, tone }) {
  const tones = {
    blue: "border-blue-500/40 text-blue-300",
    emerald: "border-emerald-500/40 text-emerald-300",
  };
  return (
    <div className={`rounded-xl border-2 border-dashed px-4 py-3 ${tones[tone]}`}>
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-xs text-slate-400 mt-0.5">{detail}</p>
    </div>
  );
}

function Zone({ children }) {
  return <p className="text-xs font-mono uppercase tracking-[0.2em] text-slate-500 mb-3">{children}</p>;
}

const pipeline = [
  { title: "Collector", detail: "Reads the network and the hardware every minute" },
  { title: "Spring Boot API", detail: "Java 25, reachable only inside the server" },
  { title: "PostgreSQL 18", detail: "Shared server, one database per system, closed to the network" },
  { title: "Public summary", detail: "One read-only file, all this page can see" },
];

export default function Architecture() {
  return (
    <section id="architecture" className="space-y-6 scroll-mt-8">
      <div className="space-y-1">
        <h2 className="text-3xl font-bold tracking-tight">Architecture</h2>
        <p className="text-slate-400">Two ways in. Only one needs an open port, and it is not this website.</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/20 p-5 md:p-6 space-y-8">
        <div className="grid md:grid-cols-2 gap-10 md:gap-6">
          <div>
            <Zone>Public path</Zone>
            <Node title="You" detail="Any browser, over HTTPS" />
            <Down tone="blue">Request goes to Cloudflare, never to my home address</Down>
            <Node title="Cloudflare" detail="DNS, HTTPS and login for private pages" tone="blue" />
            <Down tone="blue">Travels back through a connection my server opened</Down>
            <Gate title="Home router: no open port for the website" detail="The connector dials out, so nothing has to be let in" tone="blue" />
            <Down tone="blue">Cloudflare connector, in a container</Down>
            <div className="flex flex-col sm:flex-row gap-3">
              <Node title="This website" detail="Next.js, not running as root" tone="blue" />
              <Node title="Files" detail="Only after a Cloudflare login" tone="blue" />
            </div>
          </div>

          <div>
            <Zone>Private path</Zone>
            <Node title="My devices" detail="Phone and laptop, away from home" />
            <Down tone="emerald">Encrypted tunnel, one certificate per device</Down>
            <Gate title="Home router: one open port, for the VPN" detail="The only door facing the internet" tone="emerald" />
            <Down tone="emerald">OpenVPN, in a container</Down>
            <Node title="Internal services" detail="Home network or VPN only" tone="emerald" />
            <ul className="mt-3 flex flex-wrap gap-2">
              {["Portainer", "Uptime Kuma", "Samba", "SSH"].map((service) => (
                <li key={service} className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 font-mono text-xs">
                  {service}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6">
          <Zone>Inside the mini PC: where the live charts come from</Zone>
          <ol className="flex flex-col md:flex-row md:items-stretch gap-2">
            {pipeline.map((step, index) => (
              <li key={step.title} className="flex flex-col md:flex-row md:items-center md:flex-1 gap-2">
                <Node title={step.title} detail={step.detail} />
                {index < pipeline.length - 1 && (
                  <span aria-hidden="true" className="text-slate-500 text-center rotate-90 md:rotate-0">→</span>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-slate-500">
            Debian 13 on a mini PC, everything in Docker. Scheduled bots run next to it, with no door of their own.
          </p>
        </div>
      </div>
    </section>
  );
}
