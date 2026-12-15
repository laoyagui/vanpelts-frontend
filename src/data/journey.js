export const layers = [
  {
    title: "Foundation Layer",
    icon: "🌎",
    description: "Starting from residential internet and basic network control.",
    items: [
      "Residential Internet",
      "Public IP Out of CGNAT",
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
    items: ["Uptime Kuma", "Health Checks", "Status Pages", "Service Monitoring", "Speed Tests", "Metrics Agents"],
  },
  {
    title: "Application Layer",
    icon: "⚙️",
    description: "Moving from infrastructure to real software systems.",
    items: ["Next.js", "Spring Boot", "Java 25", "REST APIs", "PostgreSQL"],
  },
];

export const stackLogos = [
  "Debian", "Docker", "Cloudflare", "OpenVPN", "UFW",
  "ClamAV", "Next.js", "Spring Boot", "Java 25", "PostgreSQL", "GitHub"
];

export const homelabTimeline = [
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
    items: [
      "Out of CGNAT: the public IP was shared with other apartments, so port forwarding could never work; a call to the ISP got us one of our own",
      "OpenVPN working",
      "DMZ disabled",
      "UFW adjusted",
      "Fail2ban enabled",
    ],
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
      "Ubuntu Server retired after a break-in (INC-001)",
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
    date: "2026-12-12",
    title: "Everything up to date",
    status: "Done",
    items: [
      "Debian 13 packages and containers updated",
      "One shared database server for every project",
      "PostgreSQL 17 to 18",
    ],
  },
  {
    version: "lab-1.4",
    date: "2026-12-14",
    title: "The house goes live",
    status: "Done",
    items: [
      "Every device at home on one timeline",
      "TVs on, in standby or off, read from the network alone",
      "Guest devices counted hour by hour",
      "Hourly speed test against Cloudflare in São Paulo",
      "Disk, network, containers and router ping",
      "The Windows notebook reporting next to the mini PC",
    ],
  },
  {
    version: "lab-1.5",
    date: "Planned",
    title: "Resilience",
    status: "Planned",
    items: ["Automatic power-on after outages", "Backup and restore routine", "More bots in containers"],
  },
];

export const softwareTimeline = [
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
    date: "2026-12-11",
    title: "What went wrong",
    status: "Done",
    items: ["Public post-mortems", "Before and after numbers", "Architecture overview", "Link preview and new icon"],
  },
  {
    version: "v0.5.0",
    date: "2026-12-11",
    title: "Spring Boot backend",
    status: "Done",
    items: ["Java 21 API", "PostgreSQL with versioned migrations", "Collector reading the network every minute", "Live charts on this page"],
  },
  {
    version: "v0.6.0",
    date: "2026-12-12",
    title: "Time travel and a scoreboard",
    status: "Done",
    items: [
      "Java 21 to 25",
      "Node.js 22 to 26",
      "React 19.2 to 19.3",
      "Time filters on the live charts",
      "Scoreboard: days without someone needing the outlet",
    ],
  },
  {
    version: "v0.7.0",
    date: "2026-12-15",
    title: "Around the House",
    status: "Done",
    items: [
      "One time filter (6h, 24h, 7d, 30d) for every live block",
      "House devices as a timeline, with a standby state",
      "Cable and Wi-Fi shown apart",
      "Guest devices, never with MAC, IP or name",
      "Internet speed history",
      "Notebook metrics through a token-protected agent",
      "Six new database migrations",
    ],
  },
  {
    version: "v0.8.0",
    date: "Planned",
    title: "Home dashboard",
    status: "Planned",
    items: ["Private panel behind a login", "Public demo with sample data"],
  },
];

