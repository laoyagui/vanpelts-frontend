"use client";

import { formatDay, formatMoment, formatTime } from "../lib/format";
import { useRange } from "./RangeFilter";

const PLAN = 1000; // Mbps sold by the ISP
const PORT = 940; // what a gigabit port really carries after protocol overhead
const OFFSET = 3 * 3600000; // São Paulo is UTC-3 all year.

const average = (values) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);
const hourOf = (t) => new Date(Date.parse(t) - OFFSET).getUTCHours();

function Tile({ label, value, unit, note }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-100">
        {value}
        {unit && <span className="text-sm text-slate-400"> {unit}</span>}
      </p>
      {note && <p className="mt-0.5 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

function Chart({ tests, from, to, short }) {
  const x = (t) => ((Date.parse(t) - from) / (to - from)) * 100;
  const y = (v) => 100 - (Math.min(v, PLAN) / PLAN) * 100;
  const line = (field) => tests.map((p, i) => `${i ? "L" : "M"}${x(p.t)} ${y(p[field])}`).join("");
  // Axis marks: every hour mark of a short range, or each day of a long one.
  const span = to - from;
  const unit = short ? (span > 6 * 3600000 ? 4 * 3600000 : 3600000) : 86400000 * (span > 8 * 86400000 ? 5 : 1);
  const offset = 3 * 3600000;
  const marks = [];
  for (let t = Math.ceil((from - offset) / unit) * unit + offset; t < to; t += unit) marks.push(new Date(t).toISOString());
  const days = marks.filter((t) => x(t) > 2 && x(t) < 96);
  const label = short ? formatTime : formatDay;

  return (
    <div>
      <div className="flex gap-2">
        <div className="flex w-10 flex-col justify-between text-right text-[11px] leading-none text-slate-500 tabular-nums">
          <span>1000</span>
          <span>500</span>
          <span>0</span>
        </div>
        <div
          role="img"
          aria-label={`Download and upload in Mbps for each hourly test, ${tests.length} tests`}
          className="relative h-40 flex-1"
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            {[0, 50, 100].map((level) => (
              <line key={level} x1="0" x2="100" y1={level} y2={level} stroke="#1e293b" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
            <line x1="0" x2="100" y1={y(PORT)} y2={y(PORT)} stroke="#475569" strokeDasharray="4 4" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            {tests.length > 1 ? (
              <>
                <path d={line("down")} fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <path d={line("up")} fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </>
            ) : null}
          </svg>
          {tests.map((p) => (
            <span key={p.t} title={`${formatMoment(p.t)}: ${Math.round(p.down)} down / ${Math.round(p.up)} up`}>
              <span className="absolute h-2 w-2 -translate-x-1 -translate-y-1 rounded-full bg-sky-400" style={{ left: `${x(p.t)}%`, top: `${y(p.down)}%` }} />
              <span className="absolute h-2 w-2 -translate-x-1 -translate-y-1 rounded-full bg-violet-400" style={{ left: `${x(p.t)}%`, top: `${y(p.up)}%` }} />
            </span>
          ))}
          <span className="absolute right-0 -translate-y-full text-[10px] font-mono text-slate-500" style={{ top: `${y(PORT)}%` }}>
            gigabit port limit
          </span>
        </div>
      </div>
      <div aria-hidden="true" className="relative ml-12 mt-1 h-4 text-[10px] font-mono text-slate-500">
        {days.map((p) => (
          <span key={p} className="absolute" style={{ left: `${x(p)}%` }}>
            {label(p)}
          </span>
        ))}
      </div>
    </div>
  );
}

function ByHour({ tests }) {
  const hours = Array.from({ length: 24 }, (_, h) => average(tests.filter((p) => hourOf(p.t) === h).map((p) => p.down)));
  const measured = hours.map((v, h) => [h, v]).filter(([, v]) => v !== null);
  if (measured.length < 6) return null;
  const worst = measured.reduce((a, b) => (b[1] < a[1] ? b : a));
  return (
    <div>
      <p className="text-xs text-slate-400">
        Average download by time of day · slowest around <span className="text-slate-200">{String(worst[0]).padStart(2, "0")}:00</span>
      </p>
      <ol className="mt-2 flex h-16 items-end gap-0.5" aria-label="Average download by hour of the day">
        {hours.map((v, h) => (
          <li
            key={h}
            title={v === null ? `${h}:00: not measured yet` : `${h}:00: ${Math.round(v)} Mbps`}
            className={`flex-1 rounded-t-sm ${v === null ? "h-1 bg-slate-800" : h === worst[0] ? "bg-amber-400" : "bg-sky-500/70"}`}
            style={v === null ? undefined : { height: `${Math.max(4, (Math.min(v, PLAN) / PLAN) * 100)}%` }}
          />
        ))}
      </ol>
      <div aria-hidden="true" className="mt-1 flex justify-between text-[10px] font-mono text-slate-500">
        <span>00h</span>
        <span>06h</span>
        <span>12h</span>
        <span>18h</span>
        <span>23h</span>
      </div>
    </div>
  );
}

// Hourly internet speed test from the mini PC, wired straight into the ISP router.
export default function SpeedTests({ tests: all, generatedAt }) {
  const range = useRange();
  if (!all?.length) return null;
  const to = Date.parse(generatedAt);
  const from = to - range.hours * 3600000;
  const tests = all.filter((p) => Date.parse(p.t) >= from);
  const intro = (
    <div>
      <h3 className="font-semibold text-slate-200">What the ISP Actually Delivers</h3>
      <p className="mt-1 text-sm text-slate-400 max-w-3xl">
        Every hour the mini PC, wired to the router, runs a speed test against Cloudflare in São Paulo. The plan says
        1000 Mbps; a gigabit port tops out around {PORT}, so that is the real ceiling here.
      </p>
    </div>
  );
  if (tests.length === 0) {
    return (
      <div className="border border-slate-800 rounded-2xl p-5 bg-slate-900/40 space-y-5">
        {intro}
        <p className="text-sm text-slate-500">No speed tests in the {range.label.toLowerCase()}.</p>
      </div>
    );
  }
  const last = tests.at(-1);
  const down = average(tests.map((p) => p.down));
  const up = average(tests.map((p) => p.up));
  const worst = tests.reduce((a, b) => (b.down < a.down ? b : a));
  const latency = average(tests.map((p) => p.latency).filter(Number.isFinite));

  return (
    <div className="border border-slate-800 rounded-2xl p-5 bg-slate-900/40 space-y-5">
      {intro}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Tile label="Last test" value={Math.round(last.down)} unit="Mbps down" note={`${Math.round(last.up)} up · ${formatMoment(last.t)}`} />
        <Tile label={`Average, ${range.id}`} value={Math.round(down)} unit="Mbps" note={`${Math.round((100 * down) / PORT)}% of the port limit`} />
        <Tile label={`Upload average, ${range.id}`} value={Math.round(up)} unit="Mbps" />
        <Tile
          label={`Worst test, ${range.id}`}
          value={Math.round(worst.down)}
          unit="Mbps"
          note={`${formatMoment(worst.t)}${latency ? ` · latency avg ${Math.round(latency)} ms` : ""}`}
        />
      </div>

      <Chart tests={tests} from={from} to={to} short={range.hours <= 24} />

      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-400">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Download
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-violet-400" /> Upload
        </li>
        <li className="text-slate-500">
          {tests.length} test{tests.length === 1 ? "" : "s"} in the {range.label.toLowerCase()}
        </li>
      </ul>

      <ByHour tests={tests} />
    </div>
  );
}
