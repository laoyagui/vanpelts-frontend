"use client";

import { useState } from "react";
import { formatMoment, formatTime } from "../lib/format";
import LineChart from "./LineChart";

const HOUR = 3600000;
const ranges = [
  { id: "6h", label: "Last 6 hours", series: "points", hours: 6, average: "Ten-minute" },
  { id: "24h", label: "Last 24 hours", series: "points", hours: 24, average: "Ten-minute" },
  { id: "7d", label: "Last 7 days", series: "week", hours: 168, average: "Hourly" },
  { id: "30d", label: "Last 30 days", series: "month", hours: 720, average: "Four-hour" },
];

export default function LabCharts({ lab }) {
  const [id, setId] = useState("24h");
  const range = ranges.find((item) => item.id === id);
  const to = Date.parse(lab.generatedAt);
  const from = to - range.hours * HOUR;
  const inRange = lab[range.series].filter((point) => Date.parse(point.t) >= from);
  const points = inRange.length > 0 ? inRange : lab.points.slice(-1);
  const charts = { points, outages: lab.outages, from, to, since: Date.parse(lab.since), range: range.label };
  const stamp = range.hours > 24 ? formatMoment : formatTime;

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Time range" className="inline-flex rounded-lg border border-slate-800 bg-slate-900/40 p-1">
        {ranges.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === id}
            aria-label={item.label}
            onClick={() => setId(item.id)}
            className={`rounded-md px-4 py-1.5 text-sm cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 ${
              item.id === id ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            {item.id}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <LineChart key={`temp-${id}`} title="CPU temperature" unit="°C" field="temp" {...charts} />
        <LineChart key={`cpu-${id}`} title="CPU use" unit="%" field="cpu" {...charts} fromZero />
        <LineChart key={`mem-${id}`} title="Memory use" unit="%" field="mem" {...charts} fromZero />
      </div>

      <details className="text-sm text-slate-400">
        <summary className="cursor-pointer hover:text-slate-200">Show these charts as a table</summary>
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
              {points.toReversed().map((point) => (
                <tr key={point.t} className="border-t border-slate-900">
                  <td className="px-4 py-1.5">{stamp(point.t)}</td>
                  <td className="px-4 py-1.5">{point.temp.toFixed(1)}</td>
                  <td className="px-4 py-1.5">{point.cpu.toFixed(1)}</td>
                  <td className="px-4 py-1.5">{point.mem.toFixed(1)}</td>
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
