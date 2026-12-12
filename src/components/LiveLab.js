import { formatTime } from "../lib/format";
import { readLab } from "../lib/lab";
import LabCharts from "./LabCharts";
import PowerLog from "./PowerLog";
import Scoreboard from "./Scoreboard";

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

      <LabCharts lab={lab} />

      <PowerLog since={lab.since} generatedAt={lab.generatedAt} outages={lab.outages} />
    </section>
  );
}
