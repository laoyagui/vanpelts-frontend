import { formatDuration, formatTime } from "../lib/format";
import { readLab } from "../lib/lab";
import GuestDevices from "./GuestDevices";
import HouseDevices from "./HouseDevices";
import LabCharts from "./LabCharts";
import PowerLog from "./PowerLog";
import { RangeProvider, RangeTabs } from "./RangeFilter";
import Scoreboard from "./Scoreboard";
import SpeedTests from "./SpeedTests";

export default async function LiveLab() {
  const lab = await readLab();
  if (!lab) return null;

  const stats = [
    { label: "Network scans stored", value: lab.scans.toLocaleString("en-US") },
    { label: "Devices catalogued", value: lab.devices.toLocaleString("en-US") },
  ];

  return (
    <section id="live" className="space-y-6 scroll-mt-8">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Live from the Closet</h2>
        <p className="text-slate-400 max-w-2xl">
          Real data from the mini PC serving this page. If a chart has a hole in it, the server was off. Usually because
          someone needed the outlet.
        </p>
        <p className="text-xs text-slate-500 font-mono">
          {lab.stale ? "Collector paused. Last reading at" : "Updated at"} {formatTime(lab.generatedAt)}, São Paulo time
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <Scoreboard uptimeSeconds={lab.uptimeSeconds} recordSeconds={lab.recordSeconds} />
        </div>
        <dl className="grid grid-cols-2 md:grid-cols-1 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="border border-slate-800 rounded-2xl p-5 bg-slate-900/40">
              <dt className="text-sm text-slate-400">{stat.label}</dt>
              <dd className="mt-1 text-3xl font-semibold text-slate-100">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <RangeProvider>
      <RangeTabs />

      <HouseDevices equipment={lab.equipment} generatedAt={lab.generatedAt} />

      <GuestDevices bars={lab.guestBars} guests={lab.guests} generatedAt={lab.generatedAt} />

      <SpeedTests tests={lab.speed} generatedAt={lab.generatedAt} />

      {(() => {
        const notebook = lab.hosts[0];
        const asleep = notebook && Date.parse(lab.generatedAt) - Date.parse(notebook.lastSeen) > 5 * 60000;
        const machines = [
          {
            label: "Mini PC",
            color: "#3b82f6",
            machine: { points: lab.points, week: lab.week, month: lab.month, outages: lab.outages, since: lab.since },
          },
          ...lab.hosts.map((host, k) => ({
            label: host.label,
            color: ["#f472b6", "#fbbf24"][k % 2],
            machine: host,
            gapLabels: ["Turned off", "Asleep"],
          })),
        ];
        return (
          <LabCharts
            title={notebook ? `The Mini PC and the ${notebook.label}` : "The Mini PC Itself"}
            note={
              notebook &&
              (asleep
                ? `The ${notebook.label.toLowerCase()} is the everyday Windows machine. Asleep or away since ${formatTime(notebook.lastSeen)}.`
                : `The ${notebook.label.toLowerCase()} is the everyday Windows machine, on for ${formatDuration(notebook.uptimeSeconds)}.`)
            }
            machines={machines}
            generatedAt={lab.generatedAt}
          />
        );
      })()}
      </RangeProvider>

      <PowerLog since={lab.since} generatedAt={lab.generatedAt} outages={lab.outages} />
    </section>
  );
}
