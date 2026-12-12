const timeZone = "America/Sao_Paulo";
const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone });
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone });

export const formatTime = (value) => clock.format(new Date(value));
export const formatDay = (value) => day.format(new Date(value));
export const formatMoment = (value) => `${formatDay(value)} ${formatTime(value)}`;

export function formatDuration(seconds) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return hours > 0 && days < 7 ? `${days} d ${hours} h` : `${days} ${days === 1 ? "day" : "days"}`;
  return hours > 0 ? `${hours} h ${minutes % 60} min` : `${minutes} min`;
}
