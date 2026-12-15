"use client";

import { formatDay, formatDuration, formatMoment, formatTime } from "../lib/format";
import { useRange } from "./RangeFilter";

const groups = [
  ["network", "Network"],
  ["computer", "Computers"],
  ["tv", "TVs"],
  ["phone", "Phones"],
  ["appliance", "Appliances"],
];

// Icon by the equipment's fixed key; the category icon covers anything new.
const icons = [
  ["router-main", "🌐"],
  ["access-point", "📶"],
  ["homelab", "🖥️"],
  ["notebook", "💻"],
  ["tv-", "📺"],
  ["phone-", "📱"],
  ["washer", "🧺"],
];
const categoryIcons = { network: "📡", computer: "💻", tv: "📺", phone: "📱", appliance: "🔌" };
const iconFor = (item) => icons.find(([key]) => item.slot.startsWith(key))?.[1] ?? categoryIcons[item.category] ?? "🔌";

const dot = {
  on: "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]",
  standby: "bg-amber-400",
  off: "bg-slate-600",
  unknown: "border border-dashed border-slate-500",
};

const slot = {
  on: "bg-emerald-500",
  standby: "bg-amber-500/70",
  off: "bg-slate-700/70",
  gap: "bg-[repeating-linear-gradient(135deg,#334155_0_2px,transparent_2px_5px)]",
};

const statusColor = { on: "text-emerald-300", standby: "text-amber-300" };
const stateText = { on: "online", standby: "standby", off: "offline", gap: "no data (not measured yet, or the mini PC was off)" };

const HOUR = 3600000;
const OFFSET = 3 * HOUR; // São Paulo, UTC-3 all year: bars line up with the local clock, like the API.
// Axis marks per range: one every hour (6h), 4 hours (24h), day (7d) or 5 days (30d).
const markEvery = { "6h": HOUR, "24h": 4 * HOUR, "7d": 24 * HOUR, "30d": 5 * 24 * HOUR };

// Standby: plugged in and on the network, but not in use (a TV that is "off").
function status(item, generatedAt) {
  if (item.state === "unknown") return "Not identified yet";
  if (item.detail && item.state === "on") return item.detail;
  if (item.state === "standby" && !item.detail) return item.since ? `Standby since ${formatTime(item.since)}` : "Standby";
  if (item.detail) return item.since ? `${item.detail} since ${formatTime(item.since)}` : item.detail;
  if (!item.since) return item.state === "on" ? "Online" : "Offline for a while";
  const seconds = (Date.parse(generatedAt) - Date.parse(item.since)) / 1000;
  if (item.state === "on") return `Online for ${formatDuration(seconds)}`;
  return seconds < 86400 ? `Offline since ${formatTime(item.since)}` : `Offline for ${formatDuration(seconds)}`;
}

function onlineShare(bars) {
  const known = bars.filter((s) => s !== "gap");
  if (known.length === 0) return null;
  return Math.round((100 * known.filter((s) => s === "on").length) / known.length);
}

// Start of each bar, oldest first: the last one is the bar in progress.
function barStarts(range, generatedAt, count) {
  const last = Math.floor((Date.parse(generatedAt) - OFFSET) / range.bucketMs) * range.bucketMs + OFFSET;
  return Array.from({ length: count }, (_, i) => last - (count - 1 - i) * range.bucketMs);
}

// One axis for every row: marks on round local hours or days, and "now" at the right end.
function TimeAxis({ starts, range }) {
  if (starts.length === 0) return null;
  const every = markEvery[range.id];
  const label = every >= 24 * HOUR ? formatDay : formatTime;
  const marks = starts
    .map((t, i) => ({ t, left: (100 * i) / starts.length }))
    .filter(({ t, left }) => (t - OFFSET) % every === 0 && left > 3 && left < 90);
  return (
    <div aria-hidden="true" className="relative h-4 text-[10px] font-mono leading-none text-slate-500">
      {marks.map(({ t, left }) => (
        <span key={t} className="absolute -translate-x-1/2 border-l border-slate-700 pl-1" style={{ left: `${left}%` }}>
          {label(t)}
        </span>
      ))}
      <span className="absolute right-0">now</span>
    </div>
  );
}

function Bars({ bars, label, range, starts }) {
  const share = onlineShare(bars);
  const period = range.label.toLowerCase();
  const when = range.bucketMs >= 86400000 ? formatDay : formatMoment;
  return (
    <div
      role="img"
      aria-label={share === null ? `${label}: no data for the ${period}` : `${label}: online ${share}% of the ${period}`}
      className="flex h-5 w-full gap-px overflow-hidden rounded"
    >
      {bars.map((state, index) => (
        <span
          key={index}
          title={`${when(starts[index])}${range.bucketMs < 86400000 ? `–${formatTime(starts[index] + range.bucketMs)}` : ""}: ${stateText[state]}`}
          className={`flex-1 ${slot[state]}`}
        />
      ))}
    </div>
  );
}

// Left column of a row: icon, name, state dot and how long it has been like this.
function Label({ item, generatedAt, icon, sub = false }) {
  return (
    <div className={`flex min-w-0 items-center gap-2.5 ${sub ? "pl-9" : ""}`}>
      {icon && (
        <span
          aria-hidden="true"
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-base ${
            item.state === "on"
              ? "border-emerald-500/30 bg-emerald-500/10"
              : item.state === "standby"
                ? "border-amber-500/30 bg-amber-500/5"
                : "border-slate-800 bg-slate-900 grayscale opacity-60"
          }`}
        >
          {icon}
        </span>
      )}
      <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${dot[item.state]}`} />
      <div className="min-w-0 leading-tight">
        <p className={`truncate ${sub ? "text-xs text-slate-300" : "text-sm font-medium text-slate-100"}`}>{item.label}</p>
        <p className={`truncate text-[11px] ${statusColor[item.state] ?? "text-slate-500"}`}>{status(item, generatedAt)}</p>
      </div>
    </div>
  );
}

const row = "grid gap-1.5 md:grid-cols-[15rem_minmax(0,1fr)] md:items-center md:gap-4";

// One row per device; named connections (e.g. notebook "Cable" and "Wi-Fi") get their own rows below it.
function Row({ item, generatedAt, range, starts }) {
  const split = item.links.length > 1;
  return (
    <li className="space-y-1.5 py-1.5">
      <div className={row}>
        <Label item={item} generatedAt={generatedAt} icon={iconFor(item)} />
        {!split && <Bars bars={item.bars[range.id] ?? []} label={item.label} range={range} starts={starts} />}
      </div>
      {split &&
        item.links.map((link) => (
          <div key={link.label} className={row}>
            <Label item={link} generatedAt={generatedAt} sub />
            <Bars bars={link.bars[range.id] ?? []} label={`${item.label}, ${link.label}`} range={range} starts={starts} />
          </div>
        ))}
    </li>
  );
}

export default function HouseDevices({ equipment, generatedAt }) {
  const range = useRange();
  if (!equipment?.length) return null;
  const known = equipment.filter((item) => item.state !== "unknown");
  const online = known.filter((item) => item.state === "on").length;
  const starts = barStarts(range, generatedAt, equipment[0].bars[range.id]?.length ?? 0);

  return (
    <div className="border border-slate-800 rounded-2xl p-5 bg-slate-900/40 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-semibold text-slate-200">Around the House</h3>
          <p className="mt-1 text-sm text-slate-400">
            Everything at home that talks to the network, checked by the mini PC every minute.
          </p>
        </div>
        <p className="text-xs font-mono text-slate-400">
          {online} of {known.length} online now
        </p>
      </div>

      <div className={`${row} sticky top-16 z-10 -mx-2 rounded-md bg-slate-950/80 px-2 py-1 backdrop-blur`}>
        <span className="hidden text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500 md:block">
          {range.bucket} per bar
        </span>
        <TimeAxis starts={starts} range={range} />
      </div>

      {groups.map(([category, title]) => {
        const items = equipment.filter((item) => item.category === category);
        if (items.length === 0) return null;
        return (
          <section key={category} aria-label={title}>
            <h4 className="border-b border-slate-800/70 pb-1 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-500">
              {title}
            </h4>
            <ul className="divide-y divide-slate-800/40">
              {items.map((item) => (
                <Row key={item.label} item={item} generatedAt={generatedAt} range={range} starts={starts} />
              ))}
            </ul>
          </section>
        );
      })}

      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-400">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${slot.on}`} /> Online
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${slot.standby}`} /> Standby (plugged in, not in use)
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${slot.off}`} /> Offline
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${slot.gap}`} /> Mini PC was off, nobody watching
        </li>
        <li className="text-slate-500">
          Bars: {range.label.toLowerCase()}, {range.bucket} each
        </li>
      </ul>
    </div>
  );
}
