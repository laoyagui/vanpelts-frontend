"use client";

import { useState } from "react";
import { formatDay, formatDuration, formatTime } from "../lib/format";

const DAY = 86400000;
const OFFSET = 3 * 3600000; // São Paulo is UTC-3 all year.
const styles = {
  up: "bg-emerald-500",
  off: "bg-amber-400",
  paused: "bg-slate-500",
  none: "bg-slate-800",
};

function buildDays({ since, generatedAt, outages }) {
  const now = Date.parse(generatedAt);
  const today = Math.floor((now - OFFSET) / DAY) * DAY + OFFSET;
  return Array.from({ length: 30 }, (_, i) => {
    const from = today - (29 - i) * DAY;
    const to = Math.min(from + DAY, now);
    if (!since || to <= Date.parse(since)) return { from, state: "none", text: "not measured yet" };
    const lost = (powerOff) =>
      outages
        .filter((outage) => outage.powerOff === powerOff)
        .reduce((sum, o) => sum + Math.max(0, Math.min(to, Date.parse(o.endedAt)) - Math.max(from, Date.parse(o.startedAt))), 0);
    const off = lost(true);
    const paused = lost(false);
    if (off > 0) return { from, state: "off", text: `off for ${formatDuration(off / 1000)}` };
    if (paused > 0) return { from, state: "paused", text: `no data for ${formatDuration(paused / 1000)}` };
    return { from, state: "up", text: "on the whole time" };
  });
}

export default function PowerLog({ since, generatedAt, outages }) {
  const [active, setActive] = useState(null);
  const days = buildDays({ since, generatedAt, outages });
  const offs = outages.filter((outage) => outage.powerOff);

  return (
    <div className="border border-slate-800 rounded-2xl p-5 bg-slate-900/40">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold text-slate-200">Is it plugged in?</h3>
        <p className="text-xs font-mono text-slate-400">
          {active === null ? "Last 30 days" : `${formatDay(days[active].from)}: ${days[active].text}`}
        </p>
      </div>

      <ol className="mt-4 flex gap-0.5 sm:gap-1" onPointerLeave={() => setActive(null)}>
        {days.map((item, index) => (
          <li
            key={item.from}
            tabIndex={0}
            aria-label={`${formatDay(item.from)}: ${item.text}`}
            onPointerEnter={() => setActive(index)}
            onPointerDown={() => setActive(index)}
            onFocus={() => setActive(index)}
            onBlur={() => setActive(null)}
            className={`h-10 flex-1 rounded-sm ${styles[item.state]} ${active === index ? "brightness-125" : ""} focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400`}
          />
        ))}
      </ol>

      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-400">
        {[["up", "On"], ["off", "Went off"], ["paused", "On, but not measuring"], ["none", "Not measured yet"]].map(([state, label]) => (
          <li key={state} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${styles[state]}`} />
            {label}
          </li>
        ))}
      </ul>

      <div className="mt-5 border-t border-slate-800 pt-4 text-sm text-slate-400">
        {offs.length === 0 ? (
          <p>No power cuts since {formatDay(since)}. Nobody has needed the outlet yet.</p>
        ) : (
          <ul className="space-y-1.5">
            {offs.slice(0, 5).map((outage) => (
              <li key={outage.startedAt} className="flex flex-wrap gap-x-3">
                <span className="text-slate-200">
                  Off for {formatDuration((Date.parse(outage.endedAt) - Date.parse(outage.startedAt)) / 1000)}
                </span>
                <span>
                  {formatDay(outage.startedAt)} {formatTime(outage.startedAt)} to {formatDay(outage.endedAt)} {formatTime(outage.endedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
