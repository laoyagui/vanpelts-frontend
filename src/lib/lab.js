import { readFile } from "node:fs/promises";
import { cache } from "react";

const FILE = process.env.LAB_SUMMARY_FILE ?? "/data/lab.json";
const STALE_MS = 10 * 60 * 1000;

const isDate = (value) => !Number.isNaN(Date.parse(value));
const isPoint = (p) => isDate(p?.t) && [p.cpu, p.mem, p.temp].every(Number.isFinite);
const isOutage = (o) => isDate(o?.startedAt) && isDate(o?.endedAt);

// A missing or broken summary hides the live section. It must never take the page down.
export const readLab = cache(async () => {
  try {
    const raw = JSON.parse(await readFile(FILE, "utf8"));
    const points = (raw.points ?? []).filter(isPoint);
    if (points.length === 0 || !isDate(raw.generatedAt)) return null;
    return {
      generatedAt: raw.generatedAt,
      since: isDate(raw.since) ? raw.since : points[0].t,
      uptimeSeconds: Number(raw.uptimeSeconds) || 0,
      scans: Number(raw.scans) || 0,
      devices: Number(raw.devices) || 0,
      points,
      outages: (raw.outages ?? []).filter(isOutage),
      stale: Date.now() - Date.parse(raw.generatedAt) > STALE_MS,
    };
  } catch {
    return null;
  }
});
