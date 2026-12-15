const HOUR = 3600000;

// One time filter for the whole live section. bucket: size of each bar in the house and guest blocks (same as the API).
export const RANGES = [
  { id: "6h", label: "Last 6 hours", hours: 6, series: "points", average: "Ten-minute", bucket: "15 minutes", bucketMs: HOUR / 4 },
  { id: "24h", label: "Last 24 hours", hours: 24, series: "points", average: "Ten-minute", bucket: "30 minutes", bucketMs: HOUR / 2 },
  { id: "7d", label: "Last 7 days", hours: 168, series: "week", average: "Hourly", bucket: "4 hours", bucketMs: 4 * HOUR },
  { id: "30d", label: "Last 30 days", hours: 720, series: "month", average: "Four-hour", bucket: "1 day", bucketMs: 24 * HOUR },
];

export const DEFAULT_RANGE = "24h";
export const RANGE_IDS = RANGES.map((range) => range.id);
