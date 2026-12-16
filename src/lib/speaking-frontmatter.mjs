/**
 * Frontmatter for speaking register entries stored as Markdown in R2.
 */
import { isCalendarDate } from './post-frontmatter.mjs';

export const SPEAKING_FORMATS = [
  'Panel',
  'Arsenal Lab',
  'Tech session',
  'Roundtable',
  'Fireside chat',
];

const KEYS = ['title', 'format', 'date', 'place', 'desc', 'link'];

export function validateSpeakingFrontmatterData(value, source = 'appearance') {
  if (!isRecord(value)) {
    throw speakingError(source, 'must be a YAML object');
  }

  for (const key of Object.keys(value)) {
    if (KEYS.includes(key)) continue;
    const meant = KEYS.find(
      (known) => known.toLowerCase() === key.toLowerCase(),
    );
    throw speakingError(
      source,
      meant
        ? `"${key}" must be spelled "${meant}"`
        : `"${key}" is not a frontmatter key; use ${KEYS.map((known) => `"${known}"`).join(', ')}`,
    );
  }

  const title = requiredText(value.title, 'title', source);
  const format = requiredText(value.format, 'format', source);
  if (!SPEAKING_FORMATS.includes(format)) {
    throw speakingError(
      source,
      `"format" must be one of ${SPEAKING_FORMATS.map((item) => `"${item}"`).join(', ')}`,
    );
  }
  const date = requiredText(value.date, 'date', source);
  if (!isCalendarDate(date)) {
    throw speakingError(
      source,
      '"date" must be a real calendar date in YYYY-MM-DD format',
    );
  }
  const place = requiredText(value.place, 'place', source);
  const desc = requiredText(value.desc, 'desc', source);
  const link = requiredText(value.link, 'link', source);
  let parsed;
  try {
    parsed = new URL(link);
  } catch {
    throw speakingError(source, '"link" must be an absolute URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw speakingError(source, '"link" must be an http or https URL');
  }

  return { title, format, date, place, desc, link };
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredText(value, field, source) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw speakingError(source, `"${field}" must be a non-empty string`);
  }
  return value.trim();
}

function speakingError(source, message) {
  return new TypeError(`Invalid frontmatter in ${source}: ${message}`);
}
