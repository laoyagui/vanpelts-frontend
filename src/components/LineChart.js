"use client";

import { useState } from "react";
import { formatMoment, formatTime } from "../lib/format";

function domain(values, fromZero) {
  const max = Math.max(...values);
  if (fromZero) return [0, [2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((step) => step >= max * 1.1) ?? Math.ceil(max / 1000) * 1000];
  const min = Math.min(...values);
  return [Math.floor((min - 2) / 5) * 5, Math.ceil((max + 2) / 5) * 5];
}

export default function LineChart({ title, unit, range, points, outages, field, from, to, since, fromZero = false, digits = 1, gapLabels = ["Unplugged", "No data"] }) {
  const [active, setActive] = useState(null);
  const times = points.map((point) => Date.parse(point.t));
  const values = points.map((point) => point[field]);
  const [low, high] = domain(values, fromZero);
  const last = points.length - 1;
  const long = to - from > 86400000;
  const stamp = long ? formatMoment : formatTime;
  const at = (ms) => Math.min(100, Math.max(0, ((ms - from) / (to - from)) * 100));
  const x = (i) => at(times[i]);
  const y = (i) => 100 - ((values[i] - low) / (high - low)) * 100;

  const gaps = outages
    .map((outage) => ({ ...outage, start: Date.parse(outage.startedAt), end: Date.parse(outage.endedAt) }))
    .filter((gap) => gap.end > from && gap.start < to);

  // Never draw a line through a period with no data.
  const runs = [];
  points.forEach((_, i) => {
    const broken = i > 0 && gaps.some((gap) => gap.start >= times[i - 1] && gap.end <= times[i]);
    if (i === 0 || broken) runs.push([]);
    runs[runs.length - 1].push(i);
  });
  const line = (run) => `M${x(run[0])} ${y(run[0])}` + run.map((i) => `L${x(i)} ${y(i)}`).join("");

  function onPointer(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const target = ((event.clientX - box.left) / box.width) * 100;
    const gap = gaps.find((item) => target > at(item.start) && target < at(item.end));
    if (gap) return setActive({ gap });
    let best = 0;
    for (let i = 1; i <= last; i++) if (Math.abs(x(i) - target) < Math.abs(x(best) - target)) best = i;
    setActive({ i: best });
  }

  function onKeyDown(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((current) => ({ i: Math.min(last, Math.max(0, (current?.i ?? last) + step)) }));
  }

  const shown = Math.min(active?.i ?? last, last);
  const gap = active?.gap;

  return (
    <figure className="border border-slate-800 rounded-2xl p-5 bg-slate-900/40">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-slate-400">{title}</span>
        <span className="text-xs font-mono text-slate-500">
          {gap ? `${stamp(gap.start)} to ${stamp(gap.end)}` : active ? stamp(times[shown]) : "latest"}
        </span>
      </figcaption>
      <p className="mt-1 text-2xl font-semibold text-slate-100">
        {gap ? (gap.powerOff ? gapLabels[0] : gapLabels[1]) : values[shown].toFixed(digits)}
        {!gap && <span className="text-base text-slate-400"> {unit}</span>}
      </p>

      <div className="mt-4 flex gap-2">
        <div className="flex flex-col justify-between text-right text-[11px] leading-none text-slate-500 tabular-nums w-6">
          <span>{high}</span>
          <span>{low}</span>
        </div>
        <div
          className="relative h-28 flex-1 cursor-crosshair touch-pan-y rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
          tabIndex={0}
          role="img"
          aria-label={`${title}, ${range}. Latest ${values[last]} ${unit}, lowest ${Math.min(...values)}, highest ${Math.max(...values)}. Periods without data: ${gaps.length}.`}
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setActive(null)}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
        >
          {at(since) > 25 && (
            <p className="absolute inset-y-0 left-0 z-10 flex items-center justify-center text-[11px] text-slate-400" style={{ width: `${at(since)}%` }}>
              <span className="bg-slate-950 px-1.5 py-0.5 rounded">Not measured yet</span>
            </p>
          )}
          {gaps.map((item) => {
            const width = at(item.end) - at(item.start);
            return (
              <div
                key={item.startedAt}
                className="absolute inset-y-0 z-10 flex items-center justify-center overflow-hidden bg-[repeating-linear-gradient(135deg,#1e293b_0_2px,transparent_2px_8px)]"
                style={{ left: `${at(item.start)}%`, width: `${width}%` }}
              >
                {width > 12 && (
                  <span className="bg-slate-950 px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-300">
                    {item.powerOff ? "OFF" : "NO DATA"}
                  </span>
                )}
              </div>
            );
          })}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            {[0, 50, 100].map((level) => (
              <line key={level} x1="0" x2="100" y1={level} y2={level} stroke="#1e293b" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
            {runs.map((run) => (
              <g key={run[0]}>
                <path d={`${line(run)}L${x(run[run.length - 1])} 100L${x(run[0])} 100Z`} fill="#3b82f6" fillOpacity="0.1" />
                <path d={line(run)} fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </g>
            ))}
            {active && !gap && (
              <line x1={x(shown)} x2={x(shown)} y1="0" y2="100" stroke="#64748b" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            )}
          </svg>
          {!gap && (
            <span
              aria-hidden="true"
              className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500 ring-2 ring-slate-950"
              style={{ left: `${x(shown)}%`, top: `${y(shown)}%` }}
            />
          )}
        </div>
      </div>
      <div className="mt-2 ml-8 flex justify-between text-[11px] text-slate-500 tabular-nums">
        <span>{stamp(from)}</span>
        <span>{stamp(to)}</span>
      </div>
    </figure>
  );
}
