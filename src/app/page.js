import React from 'react';

export default function Home() {
  const layers = [
    {
      title: "Foundation Layer",
      icon: "🌎",
      description: "Starting from residential internet and basic network control.",
      items: [
        "Residential Internet",
        "Router Configuration",
        "Port Forwarding",
        "DMZ Disabled",
        "Cloudflare DNS",
      ],
    },
    {
      title: "Server Layer",
      icon: "🖥️",
      description: "A Linux server hardened for self-hosting.",
      items: [
        "Debian 13",
        "SSH",
        "User Hardening",
        "UFW Firewall",
        "IPv6 Disabled",
        "ClamAV",
      ],
    },
    {
      title: "Container Layer",
      icon: "🐳",
      description: "Self-hosted services running in Docker.",
      items: ["Docker", "Docker Compose", "Portainer", "Docker Networks", "Volumes"],
    },
    {
      title: "Remote Access Layer",
      icon: "🔐",
      description: "Private access without exposing internal services.",
      items: ["OpenVPN", "VPN Certificates", "Cloudflare Tunnel", "Private Access"],
    },
    {
      title: "Observability Layer",
      icon: "📈",
      description: "Monitoring and service visibility.",
      items: ["Uptime Kuma", "Health Checks", "Status Pages", "Service Monitoring"],
    },
    {
      title: "Application Layer",
      icon: "⚙️",
      description: "Moving from infrastructure to real software systems.",
      items: ["Next.js", "Spring Boot", "Java 21", "REST APIs", "PostgreSQL"],
    },
  ];

    const stackLogos = [
    "Debian", "Docker", "Cloudflare", "OpenVPN", "UFW",
    "ClamAV", "Next.js", "Spring Boot", "Java 21", "PostgreSQL", "GitHub"
  ];

  const homelabTimeline = [
    {
      version: "lab-0.1",
      date: "2026-06-02",
      title: "Mini PC baseline",
      status: "Done",
      items: ["Ubuntu Server installed", "Disk expanded", "Docker installed"],
    },
    {
      version: "lab-0.2",
      date: "2026-06-03",
      title: "Self-hosted services",
      status: "Done",
      items: ["Portainer", "FileBrowser", "Samba", "Uptime Kuma"],
    },
    {
      version: "lab-0.3",
      date: "2026-06-08",
      title: "Remote access and hardening",
      status: "Done",
      items: ["OpenVPN working", "DMZ disabled", "UFW adjusted", "Fail2ban enabled"],
    },
    {
      version: "lab-0.4",
      date: "2026-06-09",
      title: "Health and maintenance",
      status: "Done",
      items: ["ClamAV enabled", "Automatic updates enabled", "NVMe health checked"],
    },
    {
      version: "lab-1.0",
      date: "2026-06-12",
      title: "Goodbye Ubuntu, hello Debian",
      status: "Done",
      items: [
        "Ubuntu Server retired",
        "Clean install of Debian 13",
        "All services redeployed with Docker Compose in one day",
        "Cloudflare Tunnel publishing the website",
      ],
    },
    {
      version: "lab-1.1",
      date: "2026-06-13",
      title: "The lab starts talking",
      status: "Done",
      items: ["Daily health report on Telegram", "SSH login alerts", "Public IP change alerts", "Startup notifications"],
    },
    {
      version: "lab-1.2",
      date: "2026-12-11",
      title: "Checkup and first bot",
      status: "Done",
      items: [
        "Full server health review",
        "First automation bot moved from Windows to a container",
        "Hourly runs without a desktop or a browser",
      ],
    },
    {
      version: "lab-1.3",
      date: "Planned",
      title: "Resilience",
      status: "Planned",
      items: ["Automatic power-on after outages", "Backup and restore routine", "More bots in containers"],
    },
  ];

  const softwareTimeline = [
    {
      version: "v0.1.0",
      date: "2026-06-09",
      title: "Initial frontend setup",
      status: "Done",
      items: ["Next.js project created", "Tailwind CSS configured", "First homepage structure"],
    },
    {
      version: "v0.2.0",
      date: "2026-06-09",
      title: "Layered journey layout",
      status: "Done",
      items: ["Replace generic focus cards", "Add homelab journey", "Add software timeline"],
    },
    {
      version: "v0.3.0",
      date: "2026-12-11",
      title: "Faster, lighter, safer",
      status: "Done",
      items: [
        "Next.js 16.2 to 16.5",
        "Zero known vulnerabilities in npm audit",
        "Container no longer runs as root",
        "Image size from 1.1 GB to 332 MB",
        "Memory from 146 MB to 41 MB",
        "Logo from 1.4 MB to 17 KB",
      ],
    },
    {
      version: "v0.4.0",
      date: "Planned",
      title: "Spring Boot backend",
      status: "Planned",
      items: ["Create Java 21 API", "Add health endpoint", "Connect frontend to backend"],
    },
  ];



  function getStatusStyle(status) {
    if (status === "Done") return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    if (status === "In Progress") return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    return "bg-slate-800 text-slate-400 border-slate-700";
  }

  function Timeline({ title, icon, entries }) {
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

  return (
    <main className="min-h-screen bg-slate-950 text-white px-6 py-12 selection:bg-blue-500/30 selection:text-blue-200">
      <div className="max-w-5xl mx-auto space-y-16">
        
        {/* HEADER / LOGO REGION */}
        <header className="flex items-center justify-between pt-6 border-b border-slate-900 pb-6">
          <div className="flex items-center gap-3 group cursor-pointer">
            {/* Logo Icono Simbólico: Camadas + Caixa (Lab/Server) */}
            <div className="relative w-9 h-9 flex flex-col justify-between p-1.5 border border-blue-500/40 rounded bg-blue-950/20 group-hover:border-blue-400 transition-colors">
              <div className="h-[2px] w-full bg-blue-400/40 group-hover:bg-blue-400 rounded-full transition-colors" />
              <div className="h-[2px] w-3/4 bg-blue-400 group-hover:bg-blue-300 rounded-full transition-colors" />
              <div className="h-[2px] w-1/2 bg-blue-500/60 group-hover:bg-blue-400 rounded-full transition-colors" />
              <div className="absolute right-1.5 bottom-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.35em] text-blue-400 block font-bold">
                Vanpelts
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate-500 block -mt-0.5">
                Infrastructure Lab
              </span>
            </div>
          </div>
          
          <div className="text-xs font-mono text-slate-500 bg-slate-900/50 px-3 py-1.5 rounded-full border border-slate-800/60">
            ping: <span className="text-emerald-400 font-bold">online</span>
          </div>
        </header>

        {/* HERO SECTION */}
        <section className="pt-4 space-y-6">
          <div className="flex flex-col items-center text-center gap-8">

  <img
    src="/vanpelts-logo.webp"
    alt="Vanpelts Lab"
    className="w-56 md:w-80"
  />

  <div>
    <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
      Lyniker A. Aoyagui
    </h1>

    <p className="mt-4 text-lg md:text-xl text-slate-400 max-w-3xl">
      Technical Innovation Leader building secure, scalable and modern
      solutions across cloud, infrastructure and software engineering.
    </p>
  </div>

</div>


          <div className="border border-blue-500/20 rounded-2xl p-5 bg-gradient-to-br from-blue-500/5 to-transparent text-slate-300 max-w-3xl backdrop-blur-sm">
            <p className="text-xs font-mono uppercase tracking-[0.25em] text-blue-400 mb-2 font-bold">
              Low Budget Datacenter
            </p>
            <p className="text-sm md:text-base text-slate-400 leading-relaxed">
              Enterprise mindset. Closet-sized datacenter. Powered by residential
              internet, a mini PC, Docker, Linux and a questionable amount of curiosity.
            </p>
          </div>
        </section>

        {/* LAYERS ARCHITECTURE */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">Infrastructure Blueprint</h2>
            <p className="text-sm text-slate-500 font-mono">The architectural stack layer-by-layer.</p>
          </div>
          
          <div className="grid gap-4">
            {layers.map((layer) => (
              <div
                key={layer.title}
                className="border border-slate-800 rounded-2xl p-6 bg-slate-900/20 hover:bg-slate-900/40 hover:border-slate-700/80 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xl group-hover:scale-110 transition-transform">{layer.icon}</span>
                  <h3 className="text-lg font-semibold text-slate-200 group-hover:text-blue-400 transition-colors">
                    {layer.title}
                  </h3>
                </div>

                <p className="text-sm text-slate-400 mb-4 max-w-2xl">{layer.description}</p>

                <div className="flex flex-wrap gap-2">
                  {layer.items.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 font-mono text-xs transition-colors hover:border-slate-700 hover:text-slate-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* TIMELINES */}
        <section className="grid md:grid-cols-2 gap-6">
          <Timeline title="Homelab Journey" icon="🏠" entries={homelabTimeline} />
          <Timeline title="Software Journey" icon="💻" entries={softwareTimeline} />
        </section>

        {/* STACK & TOOLS */}
        <section className="border border-slate-800/60 rounded-2xl p-6 bg-slate-900/30">
          <h2 className="text-base font-mono uppercase tracking-wider text-slate-400 mb-4">Tech Stack Index</h2>

          <div className="flex flex-wrap gap-2">
            {stackLogos.map((item) => (
              <span
                key={item}
                className="px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300 font-mono text-xs hover:bg-slate-800/40 transition-colors"
              >
                {item}
              </span>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="text-slate-600 font-mono text-xs flex flex-wrap items-center justify-between border-t border-slate-900 pt-8 pb-4 gap-4">
          <div>
            Built with curiosity, coffee and a mini PC hidden somewhere in São Paulo.
          </div>
          <div className="text-slate-700">
            &copy; {new Date().getFullYear()} vanpelts.com.br
          </div>
        </footer>
      </div>
    </main>
  );
}