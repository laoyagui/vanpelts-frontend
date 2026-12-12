// Only publish incidents that are already fixed or harmless to disclose.
export const incidents = [
  {
    id: "INC-001",
    date: "June 2026",
    severity: "Critical",
    title: "The server that let everyone in",
    happened:
      "The first Ubuntu server sat in the router's DMZ, facing the whole internet, with the username ubuntu and the password ubuntu. Someone else found it, and it was compromised.",
    cause: "Me. A default password on a machine exposed directly to the internet.",
    fix: [
      "DMZ disabled",
      "Server wiped and rebuilt from scratch on Debian 13",
      "Website published through a Cloudflare Tunnel, with no open port",
      "Private access through a VPN, the only port left open",
    ],
    lesson: "A DMZ plus a default password is not a server. It is an invitation.",
    status: "Resolved",
  },
  {
    id: "INC-002",
    date: "June to November 2026",
    severity: "Medium",
    title: "The outage with a schedule",
    happened:
      "The lab kept vanishing without a clean shutdown, sometimes for days. Temperature, memory and disk space all looked fine.",
    cause: "Most outages fell on the same day of the week: cleaning day. The server was being unplugged.",
    fix: ["Boot history compared with the calendar", "Automatic power-on is next on the list"],
    lesson: "Before blaming the hardware, check the calendar.",
    status: "Root cause found",
  },
];
