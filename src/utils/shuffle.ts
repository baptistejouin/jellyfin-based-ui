function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function swap<T>(list: T[], i: number, j: number) {
  const a = list.slice(i, i + 1);
  const b = list.slice(j, j + 1);
  list.splice(i, 1, ...b);
  list.splice(j, 1, ...a);
}

export function seededShuffle<T>(items: T[], seed: number): T[] {
  const next = random(seed);
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    swap(pool, i, j);
  }
  return pool;
}

function pick<T>(items: T[], count: number, period: string): T[] {
  return seededShuffle(items, hash(period)).slice(0, count);
}

export function dailyPick<T>(items: T[], count: number, date = new Date()): T[] {
  return pick(items, count, date.toDateString());
}

export function hourlyPick<T>(items: T[], count: number, date = new Date()): T[] {
  return pick(items, count, `${date.toDateString()} ${date.getHours()}h`);
}

export function newSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}
