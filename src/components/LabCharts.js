"use client";

import { formatMoment, formatTime } from "../lib/format";
import CompareChart from "./CompareChart";
import LineChart from "./LineChart";
import { useRange } from "./RangeFilter";

const HOUR = 3600000;
// First row: the basics. Second row: measured since December 2026 (and not every machine reports all of them).
const main = [
  { field: "temp", title: "CPU temperature", unit: "°C" },
  { field: "cpu", title: "CPU use", unit: "%", fromZero: true },
  { field: "mem", title: "Memory use", unit: "%", fromZero: true },
];
const extras = [
  { field: "disk", title: "Disk use", unit: "%", fromZero: true },
  { field: "netRx", title: "Network in", unit: "Mbps", fromZero: true, digits: 2 },
  { field: "netTx", title: "Network out", unit: "Mbps", fromZero: true, digits: 2 },
  { field: "containers", title: "Containers running", unit: "", fromZero: true, digits: 0 },
  { field: "gatewayMs", title: "Ping to the router", unit: "ms", fromZero: true },
];
const columns = [
  ["Temperature (°C)", "temp", 1],
  ["CPU (%)", "cpu", 1],
  ["Memory (%)", "mem", 1],
  ["Disk (%)", "disk", 1],
  ["In (Mbps)", "netRx", 2],
  ["Out (Mbps)", "netTx", 2],
  ["Containers", "containers", 0],
  ["Router ping (ms)", "gatewayMs", 1],
];
const optional = (value, digits = 1) => (Number.isFinite(value) ? value.toFixed(digits) : "–");

function Table({ points, stamp }) {
  const shown = columns.filter(([, field]) => points.some((point) => Number.isFinite(point[field])));
  return (
    <div className="mt-2 max-h-72 overflow-auto border border-slate-800 rounded-xl">
      <table className="w-full text-left tabular-nums">
        <thead className="sticky top-0 bg-slate-950 text-slate-500">
          <tr>
            {["Time", ...shown.map(([head]) => head)].map((head) => (
              <th key={head} className="px-4 py-2 font-medium">{head}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {points.toReversed().map((point) => (
            <tr key={point.t} className="border-t border-slate-900">
              <td className="px-4 py-1.5">{stamp(point.t)}</td>
              {shown.map(([head, field, digits]) => (
                <td key={head} className="px-4 py-1.5">{optional(point[field], digits)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Charts for every machine together: one line per machine (mini PC, notebook) where both report the value,
// a single-machine chart where only one does (temperature and containers are mini PC only).
// machines: [{ label, color, machine: { points, week, month, outages, since }, gapLabels }].
export default function LabCharts({ title, note, machines, generatedAt }) {
  const range = useRange();
  const id = range.id;
  const to = Date.parse(generatedAt);
  const from = to - range.hours * HOUR;
  const stamp = range.hours > 24 ? formatMoment : formatTime;
  const inRange = machines.map((m) => {
    const points = m.machine[range.series].filter((point) => Date.parse(point.t) >= from);
    return { ...m, points: points.length > 0 ? points : m.machine.points.slice(-1) };
  });
  const build = (list) =>
    list
      .map((chart) => ({
        ...chart,
        series: inRange
          .map((m) => ({ ...m, points: m.points.filter((point) => Number.isFinite(point[chart.field])), outages: m.machine.outages }))
          .filter((m) => m.points.length > 0),
      }))
      .filter((chart) => chart.series.length > 0);
  const render = (chart) => {
    if (chart.series.length > 1) {
      return <CompareChart key={`${chart.field}-${id}`} {...chart} from={from} to={to} range={range.label} />;
    }
    const [only] = chart.series;
    return (
      <LineChart
        key={`${chart.field}-${id}`}
        {...chart}
        title={machines.length > 1 ? `${chart.title} · ${only.label}` : chart.title}
        points={only.points}
        outages={only.outages}
        since={Date.parse(only.machine.since)}
        gapLabels={only.gapLabels}
        from={from}
        to={to}
        range={range.label}
      />
    );
  };
  const first = build(main);
  const second = build(extras);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-semibold text-slate-200">{title}</h3>
          {note && <p className="mt-1 text-sm text-slate-400">{note}</p>}
        </div>
        {machines.length > 1 && (
          <ul className="flex gap-4 text-xs text-slate-400">
            {machines.map((m) => (
              <li key={m.label} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                {m.label}
              </li>
            ))}
          </ul>
        )}
      </div>

      {first.length > 0 && <div className={`grid gap-4 ${first.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>{first.map(render)}</div>}

      {second.length > 0 && (
        <div className={`grid sm:grid-cols-2 gap-4 ${second.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>{second.map(render)}</div>
      )}

      <details className="text-sm text-slate-400">
        <summary className="cursor-pointer hover:text-slate-200">Show these charts as a table</summary>
        {inRange.map((m) => (
          <div key={m.label} className="mt-3">
            {machines.length > 1 && <p className="text-xs font-mono uppercase tracking-[0.15em] text-slate-500">{m.label}</p>}
            <Table points={m.points} stamp={stamp} />
          </div>
        ))}
        <p className="mt-2 text-xs text-slate-500">
          {range.average} averages. Measured every minute, stored in PostgreSQL, served by Spring Boot.
        </p>
      </details>
    </div>
  );
}
