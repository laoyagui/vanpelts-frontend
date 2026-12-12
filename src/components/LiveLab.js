import { formatDuration, formatTime } from "../lib/format";
import { readLab } from "../lib/lab";
import LineChart from "./LineChart";
import PowerLog from "./PowerLog";

export default async function LiveLab() {
  const lab = await readLab();
  if (!lab) return null;

  const stats = [
    { label: "On without a break for", value: formatDuration(lab.uptimeSeconds) },
    { label: "Network scans stored", value: lab.scans.toLocaleString("en-US") },
    { label: "Devices catalogued", value: lab.devices.toLocaleString("en-US") },
  ];
  const charts = { points: lab.points, outages: lab.outages };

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

      <dl className="grid sm:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-slate-800 rounded-2xl p-5 bg-slate-900/40">
            <dt className="text-sm text-slate-400">{stat.label}</dt>
            <dd className="mt-1 text-3xl font-semibold text-slate-100">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid md:grid-cols-3 gap-4">
        <LineChart title="CPU temperature" unit="°C" field="temp" {...charts} />
        <LineChart title="CPU use" unit="%" field="cpu" {...charts} fromZero />
        <LineChart title="Memory use" unit="%" field="mem" {...charts} fromZero />
      </div>

      <PowerLog since={lab.since} generatedAt={lab.generatedAt} outages={lab.outages} />

      <details className="text-sm text-slate-400">
        <summary className="cursor-pointer hover:text-slate-200">Show the last 24 hours as a table</summary>
        <div className="mt-3 max-h-72 overflow-auto border border-slate-800 rounded-xl">
          <table className="w-full text-left tabular-nums">
            <thead className="sticky top-0 bg-slate-950 text-slate-500">
              <tr>
                {["Time", "Temperature (°C)", "CPU (%)", "Memory (%)"].map((head) => (
                  <th key={head} className="px-4 py-2 font-medium">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lab.points.toReversed().map((point) => (
                <tr key={point.t} className="border-t border-slate-900">
                  <td className="px-4 py-1.5">{formatTime(point.t)}</td>
                  <td className="px-4 py-1.5">{point.temp.toFixed(1)}</td>
                  <td className="px-4 py-1.5">{point.cpu.toFixed(1)}</td>
                  <td className="px-4 py-1.5">{point.mem.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-500">Ten-minute averages. Measured every minute, stored in PostgreSQL, served by Spring Boot.</p>
      </details>
    </section>
  );
}
