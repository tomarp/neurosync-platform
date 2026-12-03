// Time-of-day stratum of a session start (no DOM).

/** Local hour (with fractional minutes and seconds) of `date` in `timeZone`. */
export function localHour(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return get("hour") + get("minute") / 60 + get("second") / 3600;
}

/** "HH:MM" as decimal hours. */
export function parseClock(text) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(text));
  if (!m || Number(m[2]) > 59 || Number(m[1]) > 24) throw new Error(`invalid time "${text}" (expected HH:MM)`);
  return Number(m[1]) + Number(m[2]) / 60;
}

/** Id of the time cluster containing `date` (start inclusive, end exclusive), or "" when none matches. */
export function timeClusterFor(date, session) {
  const clusters = session?.timeClusters ?? [];
  if (clusters.length === 0) return "";
  const hour = localHour(date, session.timezone || "UTC");
  const match = clusters.find((c) => hour >= parseClock(c.start) && hour < parseClock(c.end));
  return match ? match.id : "";
}
