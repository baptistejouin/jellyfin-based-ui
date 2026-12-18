type Cue = { start: number; end: number; text: string };

const DRAWING_TAG = /\{[^}]*\\p[1-9][^}]*\}/;

function parseTime(value: string): number | undefined {
  const match = /^(\d+):(\d{2}):(\d{2})[.:](\d{2})$/.exec(value.trim());
  if (!match) return undefined;
  const [, h, m, s, cs] = match;
  return Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(cs) / 100;
}

function formatTime(seconds: number): string {
  const ms = Math.round(seconds * 1000);
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const pad = (value: number, size = 2) => String(value).padStart(size, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms % 1000, 3)}`;
}

function cleanText(raw: string): string {
  return raw
    .replace(/\{[^}]*\}/g, '')
    .replace(/\\[Nn]/g, '\n')
    .replace(/\\h/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}

function parseEvents(source: string): Cue[] {
  const cues: Cue[] = [];
  let inEvents = false;
  let fields: string[] = [];

  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.startsWith('[')) {
      inEvents = trimmed.toLowerCase() === '[events]';
      continue;
    }
    if (!inEvents) continue;
    if (trimmed.startsWith('Format:')) {
      fields = trimmed
        .slice('Format:'.length)
        .split(',')
        .map((field) => field.trim().toLowerCase());
      continue;
    }
    const textIndex = fields.indexOf('text');
    if (!trimmed.startsWith('Dialogue:') || textIndex < 0) continue;

    const values = trimmed.slice('Dialogue:'.length).split(',');
    const raw = values.slice(textIndex).join(',');
    if (DRAWING_TAG.test(raw)) continue;

    const start = parseTime(values[fields.indexOf('start')] ?? '');
    const end = parseTime(values[fields.indexOf('end')] ?? '');
    const text = cleanText(raw);
    if (start === undefined || end === undefined || end <= start || !text) continue;
    cues.push({ start, end, text });
  }

  return cues.sort((a, b) => a.start - b.start);
}

export function assToVtt(source: string): string {
  const body = parseEvents(source)
    .map((cue) => `${formatTime(cue.start)} --> ${formatTime(cue.end)}\n${cue.text}`)
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}
