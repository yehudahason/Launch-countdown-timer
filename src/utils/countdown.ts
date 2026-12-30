export const TIME_UNITS = [
  { key: "days", label: "Days", maximum: 30, seconds: 86400 },
  { key: "hours", label: "Hours", maximum: 23, seconds: 3600 },
  { key: "minutes", label: "Minutes", maximum: 59, seconds: 60 },
  { key: "seconds", label: "Seconds", maximum: 59, seconds: 1 },
] as const;

export type TimeUnitKey = (typeof TIME_UNITS)[number]["key"];
export type Duration = Record<TimeUnitKey, number>;

export const INITIAL_DURATION: Duration = {
  days: 9,
  hours: 0,
  minutes: 0,
  seconds: 0,
};

export function toSeconds(duration: Duration): number {
  return TIME_UNITS.reduce(
    (total, unit) => total + duration[unit.key] * unit.seconds,
    0,
  );
}

export function isValidDuration(duration: Duration): boolean {
  return TIME_UNITS.every(({ key, maximum }) => {
    const value = duration[key];
    return Number.isInteger(value) && value >= 0 && value <= maximum;
  });
}

export function getRemainingSeconds(endTime: number, now: number): number {
  return Math.max(0, Math.ceil((endTime - now) / 1000));
}

export function splitDuration(totalSeconds: number): Duration {
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function formatDuration(duration: Duration): string {
  return TIME_UNITS.map(({ key }) => {
    const value = duration[key];
    return `${value} ${value === 1 ? key.slice(0, -1) : key}`;
  }).join(", ");
}
