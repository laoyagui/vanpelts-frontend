"use client";

import { formatDay, formatDuration, formatMoment, formatTime } from "../lib/format";
import { useRange } from "./RangeFilter";

// Devices that are not part of the house. Only a generic kind and times: never MAC, IP or name.
export default function GuestDevices({ bars, guests: all, generatedAt }) {
  const range = useRange();
  const hours = bars?.[range.id] ?? [];
  if (!hours.length) return null;
  const from = Date.parse(generatedAt) - range.hours * 3600000;
  const guests = all.filter((g) => g.online || Date.parse(g.lastSeen) >= from);
  const short = range.hours <= 24;
  const max = Math.max(1, ...hours.map((h) => h.count ?? 0));
  const now = guests.filter((g) => g.online).length;
  const peak = hours.reduce((best, h) => ((h.count ?? -1) > (best?.count ?? -1) ? h : best), null);
  // Short ranges label the hours; long ones label the days.
  const step = Math.max(1, Math.round(hours.length / 6));
  const marks = short
    ? hours.filter((h, i) => i > 0 && i % step === 0)
    : hours.filter((h, i) => i > 0 && formatDay(h.t) !== formatDay(hours[i - 1].t));
  const label = short ? formatTime : formatDay;
  const every = range.hours > 168 ? Math.ceil(marks.length / 8) : 1;
  const left = (h) => (100 * (Date.parse(h.t) - Date.parse(hours[0].t))) / (hours.length * range.bucketMs);
  const when = range.bucketMs >= 86400000 ? formatDay : formatMoment;

  return (
    <div className="border border-slate-800 rounded-2xl p-5 bg-slate-900/40 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-semibold text-slate-200">Guest Devices</h3>
          <p className="mt-1 text-sm text-slate-400">
            Anything on the network that is not one of the house devices above. {range.label}, {range.bucket} per bar.
          </p>
        </div>
        <p className="text-xs font-mono text-slate-400">
          {now} on the network now
          {peak?.count > 0 && ` · peak ${peak.count} on ${when(peak.t)}`}
        </p>
      </div>

      <div>
        <ol
          aria-label={`Guest devices per ${range.bucket}, ${range.label.toLowerCase()}, up to ${max} at the same time`}
          className={`flex ${hours.some((h) => h.count > 0) ? "h-28" : "h-8"} items-end gap-px rounded-lg bg-slate-950/40 px-1 pt-2`}
        >
          {hours.map((h) => (
            <li
              key={h.t}
              title={`${when(h.t)}: ${h.count === null ? "mini PC was off" : `${h.count} guest device${h.count === 1 ? "" : "s"}`}`}
              className={`flex-1 rounded-t-sm ${
                h.count === null
                  ? "h-full bg-[repeating-linear-gradient(135deg,#334155_0_2px,transparent_2px_5px)]"
                  : "bg-violet-400/80"
              }`}
              style={h.count === null ? undefined : { height: `${Math.max(h.count ? 6 : 0, (100 * h.count) / max)}%` }}
            />
          ))}
        </ol>
        <div aria-hidden="true" className="relative mt-1 h-4 text-[10px] font-mono text-slate-500">
          {marks.filter((h, i) => i % every === 0 && left(h) < 92).map((h) => (
            <span
              key={h.t}
              className="absolute"
              style={{ left: `${left(h)}%` }}
            >
              {label(h.t)}
            </span>
          ))}
        </div>
      </div>

      {guests.length === 0 && <p className="text-sm text-slate-500">No guest devices in this period.</p>}
      {guests.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Guest devices seen in the {range.label.toLowerCase()}</caption>
            <thead>
              <tr className="text-left text-xs font-mono uppercase tracking-[0.15em] text-slate-500">
                <th className="py-2 pr-4 font-normal">Device</th>
                <th className="py-2 pr-4 font-normal">First seen</th>
                <th className="py-2 pr-4 font-normal">Last seen</th>
                <th className="py-2 font-normal text-right">Time on network (30 days)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {guests.map((g, index) => (
                <tr key={index} className="text-slate-300">
                  <td className="py-2 pr-4">
                    <span
                      aria-hidden="true"
                      className={`mr-2 inline-block h-2 w-2 rounded-full ${g.online ? "bg-violet-400" : "bg-slate-600"}`}
                    />
                    {g.kind}
                  </td>
                  <td className="py-2 pr-4 text-slate-400">{formatMoment(g.firstSeen)}</td>
                  <td className="py-2 pr-4 text-slate-400">{g.online ? "Here now" : formatMoment(g.lastSeen)}</td>
                  <td className="py-2 text-right font-mono text-slate-400">{formatDuration(g.seconds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="sr-only">Updated {formatMoment(generatedAt)}</p>
    </div>
  );
}
