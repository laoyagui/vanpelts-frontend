import { readFile } from "node:fs/promises";
import { cache } from "react";
import { RANGE_IDS } from "./ranges";

const FILE = process.env.LAB_SUMMARY_FILE ?? "/data/lab.json";
const STALE_MS = 10 * 60 * 1000;

const isDate = (value) => !Number.isNaN(Date.parse(value));
const isPoint = (p) => isDate(p?.t) && [p.cpu, p.mem].every(Number.isFinite);
const isOutage = (o) => isDate(o?.startedAt) && isDate(o?.endedAt);
const EQUIPMENT_STATES = ["on", "standby", "off", "unknown"];
const SLOT_STATES = ["on", "standby", "off", "gap"];
const isGuestHour = (h) => isDate(h?.t) && (h.count === null || Number.isFinite(h.count));
const isGuest = (g) => typeof g?.kind === "string" && isDate(g.firstSeen) && isDate(g.lastSeen);
const isSpeed = (p) => isDate(p?.t) && Number.isFinite(p.down) && Number.isFinite(p.up);
const isEquipment = (e) =>
  typeof e?.label === "string" && EQUIPMENT_STATES.includes(e.state) && RANGE_IDS.every((id) => Array.isArray(e.bars?.[id]));
const toBars = (bars) =>
  Object.fromEntries(RANGE_IDS.map((id) => [id, bars[id].map((slot) => (SLOT_STATES.includes(slot) ? slot : "gap"))]));
const isLink = (l) =>
  typeof l?.label === "string" && ["on", "off"].includes(l.state) && RANGE_IDS.every((id) => Array.isArray(l.bars?.[id]));
const toEquipment = (e) => ({
  slot: typeof e.slot === "string" ? e.slot : "",
  label: e.label,
  category: e.category,
  state: e.state,
  since: isDate(e.since) ? e.since : null,
  detail: typeof e.detail === "string" ? e.detail.slice(0, 60) : null,
  bars: toBars(e.bars),
  // Named connections of one device (e.g. "Cable" and "Wi-Fi"), each with its own state and bars.
  links: (Array.isArray(e.links) ? e.links : []).filter(isLink).map((l) => ({
    label: l.label.slice(0, 20),
    state: l.state,
    since: isDate(l.since) ? l.since : null,
    bars: toBars(l.bars),
  })),
});

// Long averages end at the newest reading, so every range shows the same "latest" value.
function longSeries(raw, newest) {
  const points = (raw ?? []).filter(isPoint);
  return points.length > 0 && Date.parse(points.at(-1).t) < Date.parse(newest.t) ? [...points, newest] : points;
}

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
      recordSeconds: Number(raw.recordSeconds) || 0,
      scans: Number(raw.scans) || 0,
      devices: Number(raw.devices) || 0,
      points,
      week: longSeries(raw.week, points.at(-1)),
      month: longSeries(raw.month, points.at(-1)),
      outages: (raw.outages ?? []).filter(isOutage),
      equipment: (raw.equipment ?? []).filter(isEquipment).map(toEquipment),
      speed: (raw.speed ?? []).filter(isSpeed).map((p) => ({
        t: p.t,
        down: p.down,
        up: p.up,
        latency: Number.isFinite(p.latency) ? p.latency : null,
      })),
      guestBars: Object.fromEntries(
        RANGE_IDS.map((id) => [id, (raw.guestBars?.[id] ?? []).filter(isGuestHour).map((h) => ({ t: h.t, count: h.count }))]),
      ),
      guests: (raw.guests ?? []).filter(isGuest).map((g) => ({
        kind: g.kind.slice(0, 60),
        firstSeen: g.firstSeen,
        lastSeen: g.lastSeen,
        online: g.online === true,
        seconds: Number(g.seconds) || 0,
      })),
      // Other machines with an agent (the notebook): same series as the mini PC, plus when it last reported.
      hosts: (Array.isArray(raw.hosts) ? raw.hosts : [])
        .filter((h) => typeof h?.label === "string" && isDate(h.lastSeen) && Array.isArray(h.points))
        .map((h) => {
          const points = h.points.filter(isPoint);
          return points.length === 0
            ? null
            : {
                id: String(h.id ?? ""),
                label: h.label.slice(0, 30),
                lastSeen: h.lastSeen,
                uptimeSeconds: Number(h.uptimeSeconds) || 0,
                points,
                week: longSeries(h.week, points.at(-1)),
                month: longSeries(h.month, points.at(-1)),
                outages: (h.outages ?? []).filter(isOutage),
                since: points[0].t,
              };
        })
        .filter(Boolean),
      stale: Date.now() - Date.parse(raw.generatedAt) > STALE_MS,
    };
  } catch {
    return null;
  }
});
