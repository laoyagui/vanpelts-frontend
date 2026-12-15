"use client";

import { useState } from "react";
import { formatMoment, formatTime } from "../lib/format";

function domain(values, fromZero) {
  const max = Math.max(...values);
  if (fromZero) return [0, [2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((step) => step >= max * 1.1) ?? Math.ceil(max / 1000) * 1000];
  const min = Math.min(...values);
  return [Math.floor((min - 2) / 5) * 5, Math.ceil((max + 2) / 5) * 5];
}

// One chart, one line per machine (e.g. the mini PC and the notebook), each in its own color.
// series: [{ label, color, points, outages }]. A line breaks where its own machine had no data.
export default function CompareChart({ title, unit, range, series, field, from, to, fromZero = false, digits = 1 }) {
  const [hover, setHover] = useState(null);
  const lines = series.map((s) => {
    const times = s.points.map((p) => Date.parse(p.t));
    const values = s.points.map((p) => p[field]);
    const gaps = s.outages
      .map((o) => ({ start: Date.parse(o.startedAt), end: Date.parse(o.endedAt) }))
      .filter((g) => g.end > from && g.start < to);
    return { ...s, times, values, gaps };
  });
  const [low, high] = domain(lines.flatMap((l) => l.values), fromZero);
  const long = to - from > 86400000;
  const stamp = long ? formatMoment : formatTime;
  const at = (ms) => Math.min(100, Math.max(0, ((ms - from) / (to - from)) * 100));
  const y = (v) => 100 - ((v - low) / (high - low)) * 100;

  // Never draw a line through a period without data of that machine.
  const paths = lines.map((l) => {
    const runs = [];
    l.times.forEach((t, i) => {
      const broken = i > 0 && l.gaps.some((g) => g.start >= l.times[i - 1] && g.end <= t);
      if (i === 0 || broken) runs.push([]);
      runs[runs.length - 1].push(i);
    });
    return runs.map((run) => `M${at(l.times[run[0]])} ${y(l.values[run[0]])}` + run.map((i) => `L${at(l.times[i])} ${y(l.values[i])}`).join(""));
  });

  // The reading of each machine closest to the pointer, unless that machine was off there.
  const reading = (l, t) => {
    if (l.times.length === 0) return null;
    if (t !== null && l.gaps.some((g) => t > g.start && t < g.end)) return { off: true };
    let best = l.times.length - 1;
    if (t !== null) for (let i = 0; i < l.times.length; i++) if (Math.abs(l.times[i] - t) < Math.abs(l.times[best] - t)) best = i;
    return { i: best, value: l.values[best], t: l.times[best] };
  };
  const readings = lines.map((l) => reading(l, hover));

  function onPointer(event) {
    const box = event.currentTarget.getBoundingClientRect();
    setHover(from + ((event.clientX - box.left) / box.width) * (to - from));
  }

  return (
    <figure className="border border-slate-800 rounded-2xl p-5 bg-slate-900/40">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-slate-400">{title}</span>
        <span className="text-xs font-mono text-slate-500">{hover === null ? "latest" : stamp(hover)}</span>
      </figcaption>
      <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {lines.map((l, k) => (
          <div key={l.label} className="flex items-baseline gap-1.5">
            <dt className="sr-only">{l.label}</dt>
            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: l.color }} />
            <dd className="text-xl font-semibold text-slate-100">
              {readings[k] === null ? "–" : readings[k].off ? <span className="text-sm text-slate-400">off</span> : readings[k].value.toFixed(digits)}
              {readings[k] && !readings[k].off && <span className="text-sm text-slate-400"> {unit}</span>}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 flex gap-2">
        <div className="flex flex-col justify-between text-right text-[11px] leading-none text-slate-500 tabular-nums w-8">
          <span>{high}</span>
          <span>{low}</span>
        </div>
        <div
          className="relative h-28 flex-1 cursor-crosshair touch-pan-y rounded-sm"
          role="img"
          aria-label={`${title}, ${range}. ${lines
            .map((l, k) => `${l.label}: latest ${readings[k]?.value ?? "no data"} ${unit}`)
            .join("; ")}.`}
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setHover(null)}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            {[0, 50, 100].map((level) => (
              <line key={level} x1="0" x2="100" y1={level} y2={level} stroke="#1e293b" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
            {lines.map((l, k) =>
              paths[k].map((d, r) => (
                <path key={`${l.label}-${r}`} d={d} fill="none" stroke={l.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              )),
            )}
            {hover !== null && (
              <line x1={at(hover)} x2={at(hover)} y1="0" y2="100" stroke="#64748b" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            )}
          </svg>
          {lines.map((l, k) =>
            readings[k] && !readings[k].off ? (
              <span
                key={l.label}
                aria-hidden="true"
                className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-slate-950"
                style={{ left: `${at(readings[k].t)}%`, top: `${y(readings[k].value)}%`, backgroundColor: l.color }}
              />
            ) : null,
          )}
        </div>
      </div>
      <div className="mt-2 ml-10 flex justify-between text-[11px] text-slate-500 tabular-nums">
        <span>{stamp(from)}</span>
        <span>{stamp(to)}</span>
      </div>
    </figure>
  );
}
