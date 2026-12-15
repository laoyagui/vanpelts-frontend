"use client";

import { formatMoment, formatTime } from "../lib/format";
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

// Charts for one machine: the mini PC itself, or another one with an agent (the notebook).
// machine: { points, week, month, outages, since }. Each chart keeps only the points that have its value.
export default function LabCharts({ title, note, machine, generatedAt, gapLabels }) {
  const range = useRange();
  const id = range.id;
  const to = Date.parse(generatedAt);
  const from = to - range.hours * HOUR;
  const inRange = machine[range.series].filter((point) => Date.parse(point.t) >= from);
  const points = inRange.length > 0 ? inRange : machine.points.slice(-1);
  const charts = { outages: machine.outages, from, to, since: Date.parse(machine.since), range: range.label, gapLabels };
  const stamp = range.hours > 24 ? formatMoment : formatTime;
  const withData = (list) =>
    list
      .map((chart) => ({ ...chart, points: points.filter((point) => Number.isFinite(point[chart.field])) }))
      .filter((chart) => chart.points.length > 0);
  const first = withData(main);
  const second = withData(extras);
  const shown = columns.filter(([, field]) => points.some((point) => Number.isFinite(point[field])));

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-slate-200">{title}</h3>
        {note && <p className="mt-1 text-sm text-slate-400">{note}</p>}
      </div>

      {first.length > 0 && (
        <div className={`grid gap-4 ${first.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {first.map((chart) => (
            <LineChart key={`${chart.field}-${id}`} {...charts} {...chart} />
          ))}
        </div>
      )}

      {second.length > 0 && (
        <div className={`grid sm:grid-cols-2 gap-4 ${second.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
          {second.map((chart) => (
            <LineChart key={`${chart.field}-${id}`} {...charts} {...chart} />
          ))}
        </div>
      )}

      <details className="text-sm text-slate-400">
        <summary className="cursor-pointer hover:text-slate-200">Show these charts as a table</summary>
        <div className="mt-3 max-h-72 overflow-auto border border-slate-800 rounded-xl">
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
        <p className="mt-2 text-xs text-slate-500">
          {range.average} averages. Measured every minute, stored in PostgreSQL, served by Spring Boot.
        </p>
      </details>
    </div>
  );
}
