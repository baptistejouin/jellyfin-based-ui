const DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const SHORT_DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
const TIME_OF_DAY = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const LANGUAGES = new Intl.DisplayNames(['en'], { type: 'language' });
const DURATION = new Intl.DurationFormat('en', { style: 'narrow' });
const DAYS = new Intl.DurationFormat('en', { style: 'long' });
const COUNTDOWN = new Intl.DurationFormat('en', { style: 'narrow', minutesDisplay: 'always' });
const MONEY = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

function unitFormat(unit: string, maximumFractionDigits = 1) {
  return new Intl.NumberFormat('en', {
    style: 'unit',
    unit,
    unitDisplay: 'short',
    maximumFractionDigits,
  });
}

const BYTE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'].map((unit) =>
  unitFormat(unit),
);
const MEGABITS = unitFormat('megabit-per-second');
const KILOBITS = unitFormat('kilobit-per-second', 0);

export function formatDate(iso: string | undefined): string | undefined {
  return iso ? DATE.format(new Date(iso)) : undefined;
}

export function formatShortDate(iso: string | undefined): string | undefined {
  const ms = iso ? Date.parse(iso) : Number.NaN;
  return Number.isNaN(ms) ? undefined : SHORT_DATE.format(ms);
}

export function localDateMs(iso: string | undefined): number | undefined {
  if (!iso) return undefined;
  const ms = Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T00:00` : iso);
  return Number.isNaN(ms) ? undefined : ms;
}

export function yearsBetween(fromIso: string, toIso?: string): number {
  const from = new Date(fromIso);
  const to = toIso ? new Date(toIso) : new Date();
  const years = to.getUTCFullYear() - from.getUTCFullYear();
  const monthDiff = to.getUTCMonth() - from.getUTCMonth();
  const beforeAnniversary =
    monthDiff < 0 || (monthDiff === 0 && to.getUTCDate() < from.getUTCDate());
  return beforeAnniversary ? years - 1 : years;
}

export function formatBytes(bytes: number | undefined): string | undefined {
  if (!bytes) return undefined;
  const exponent = Math.min(Math.floor(Math.log2(bytes) / 10), BYTE_UNITS.length - 1);
  return BYTE_UNITS[exponent]?.format(bytes / 1024 ** exponent);
}

export function formatBitrate(bitsPerSecond: number | undefined): string | undefined {
  if (!bitsPerSecond) return undefined;
  if (bitsPerSecond >= 1_000_000) return MEGABITS.format(bitsPerSecond / 1_000_000);
  return KILOBITS.format(bitsPerSecond / 1000);
}

export function formatLanguage(code: string | undefined): string | undefined {
  if (!code) return undefined;
  try {
    return LANGUAGES.of(code) ?? code;
  } catch {
    return code;
  }
}

export function formatDuration(minutes: number | undefined): string | undefined {
  return minutes ? formatMinutes(minutes) : undefined;
}

export function formatMinutes(minutes: number): string {
  const total = Math.round(minutes);
  return DURATION.format({ hours: Math.floor(total / 60), minutes: total % 60 });
}

export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export function formatTimeOfDay(timestamp: number): string {
  return TIME_OF_DAY.format(timestamp);
}

export function formatMoney(amount: number | undefined): string | undefined {
  return amount ? MONEY.format(amount) : undefined;
}

export function formatCountdown(targetMs: number, nowMs: number): string {
  const minutes = Math.max(0, Math.ceil((targetMs - nowMs) / 60_000));
  const days = Math.floor(minutes / 1440);
  if (days >= 1) return DAYS.format({ days });
  return COUNTDOWN.format({ hours: Math.floor(minutes / 60), minutes: minutes % 60 });
}
