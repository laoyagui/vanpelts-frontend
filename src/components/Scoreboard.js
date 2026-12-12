import { formatDuration } from "../lib/format";

const DAY = 86400;

// The classic workplace safety sign, for a server that shares its outlet.
export default function Scoreboard({ uptimeSeconds, recordSeconds }) {
  const days = Math.floor(uptimeSeconds / DAY);
  const record = Math.floor(recordSeconds / DAY);
  const isRecord = days > 0 && uptimeSeconds >= recordSeconds;
  const digits = String(days).padStart(2, "0").split("");

  return (
    <div className="h-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40 flex flex-col">
      <div aria-hidden="true" className="h-3 bg-[repeating-linear-gradient(135deg,#fbbf24_0_14px,#020617_14px_28px)]" />
      <div className="flex flex-1 flex-col sm:flex-row items-center gap-x-8 gap-y-5 p-6">
        <p className="sr-only">This server has been on for {formatDuration(uptimeSeconds)}.</p>
        <div aria-hidden="true" className="flex gap-2">
          {digits.map((digit, index) => (
            <span key={index} className="rounded-lg border border-slate-700 bg-black px-4 py-2 font-mono text-6xl md:text-7xl font-bold tabular-nums text-amber-300">
              {digit}
            </span>
          ))}
        </div>
        <div className="text-center sm:text-left">
          <p aria-hidden="true" className="text-xl md:text-2xl font-bold text-slate-100 text-balance">
            {days === 1 ? "day" : "days"} without someone needing the outlet
          </p>
          <p className="mt-2 text-sm text-slate-400">
            {isRecord ? "That is the record. Please do not vacuum." : `Our record: ${record} ${record === 1 ? "day" : "days"}`}
          </p>
        </div>
      </div>
    </div>
  );
}
