"use client";

import { createContext, useContext, useState } from "react";
import { DEFAULT_RANGE, RANGES } from "../lib/ranges";

const RangeContext = createContext(null);

export function RangeProvider({ children }) {
  const [id, setId] = useState(DEFAULT_RANGE);
  return <RangeContext.Provider value={{ id, setId }}>{children}</RangeContext.Provider>;
}

// The selected period, for any block inside the live section.
export function useRange() {
  const { id } = useContext(RangeContext);
  return RANGES.find((range) => range.id === id);
}

// Sticks to the top while scrolling, so it is clear it drives every block below.
export function RangeTabs() {
  const { id, setId } = useContext(RangeContext);
  const range = RANGES.find((item) => item.id === id);
  return (
    <div className="sticky top-2 z-20 flex flex-wrap items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 backdrop-blur">
      <div role="group" aria-label="Time range for every block below" className="inline-flex rounded-lg border border-slate-800 bg-slate-900/40 p-1">
        {RANGES.map((item) => (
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
      <p className="text-xs text-slate-400">
        Showing <span className="text-slate-200">{range.label.toLowerCase()}</span> in every block below.
      </p>
    </div>
  );
}
