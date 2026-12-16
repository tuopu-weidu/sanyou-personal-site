/**
 * One-off import: dated notes from ~/Documents/sanyou-sql/2026 into content/writing/.
 * Run: node scripts/import-2026-writing.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

import { parseFrontmatter } from '../src/lib/frontmatter.mjs';
import { isCalendarDate } from '../src/lib/post-frontmatter.mjs';

const SOURCE = path.join(process.env.HOME ?? '', 'Documents/sanyou-sql/2026');
const TARGET = path.join(process.cwd(), 'content/writing');

function escapeYaml(value) {
  if (/[:#\n"'[\]{}>&*!?|@`%,]/.test(value) || value.trim() !== value) {
    return JSON.stringify(value);
  }
  return value;
}

function stripMarkdown(text) {
  return text
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstHeadingTitle(body) {
  for (const line of body.split('\n')) {
    const match = /^#\s+(.+)$/.exec(line.trim());
    if (match) return match[1].trim();
  }
  return undefined;
}

/** Share cards need a short description as well as the article excerpt. */
function truncate(text, max = 120) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

function firstReadableLine(block) {
  for (const line of block.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || /^#/.test(trimmed)) continue;
    const text = stripMarkdown(
      trimmed.replace(/^[-*]\s+/, '').replace(/^\d+\.\s+/, ''),
    );
    if (text.length >= 12) return truncate(text);
  }
  return undefined;
}

function descriptionFrom(body, title) {
  const lines = body.split('\n');
  let pastH1 = false;
  const parts = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^#\s/.test(trimmed)) {
      pastH1 = true;
      continue;
    }
    if (!pastH1) continue;
    if (/^##+\s/.test(trimmed)) break;
    if (!trimmed) {
      if (parts.length) break;
      continue;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      parts.push(trimmed.replace(/^[-*]\s+/, ''));
      if (parts.join(' ').length >= 80) break;
      continue;
    }
    parts.push(trimmed);
    if (parts.join(' ').length >= 120) break;
  }

  let text = stripMarkdown(parts.join(' '));
  if (!text || text === title) {
    const section = body.match(/^##\s+[^\n]+\n+([\s\S]*?)(?=\n##\s|\n#\s|$)/m);
    text = section ? firstReadableLine(section[1]) : undefined;
  }
  if (!text) {
    const pipe = title.split('｜')[1] ?? title.split('|')[1];
    text = pipe?.trim() || title;
  }
  return truncate(text);
}

/** Overrides when the source note has no YAML title. */
const TITLE_OVERRIDES = {
  '2026-04-17': '2026-04-17 | Top Dimension founded',
  '2026-12-10': '2026-12-10 | OSSD and game development',
  '2026-12-11': '2026-12-11 | Education and dev planning',
  '2026-12-12': '2026-12-12 | Social tools and Notion',
  '2026-12-13': '2026-12-13 | Tripsy and year in review',
  '2026-12-14': '2026-12-14 | Profile update',
  '2026-12-15': '2026-12-15 | ISIC and site updates',
  '2026-12-16': '2026-12-16 | SanYou mark drafts',
};

/** English summaries for share cards (pinned Latin fonts). */
const DESCRIPTION_OVERRIDES = {
  '2026-04-17':
    'Background notes record Top Dimension (TPD) as founded on 2026-04-17; formal corporate filings still need verification.',
  '2026-12-15':
    'ISIC eligibility, student airfares, OEO full-time status, plus personal site contact, social links, and project list updates.',
};

function yamlBlock({ title, date, description }) {
  return `---
title: ${escapeYaml(title)}
date: ${date}
description: ${escapeYaml(description)}
---

`;
}

function importFile(name) {
  const match = /^(\d{4}-\d{2}-\d{2})\.md$/.exec(name);
  if (!match) return null;

  const date = match[1];
  if (!isCalendarDate(date)) {
    throw new Error(`${name}: not a valid calendar date`);
  }

  const sourcePath = path.join(SOURCE, name);
  const raw = fs.readFileSync(sourcePath, 'utf8');
  let body = raw;
  let metaTitle;
  let metaDate;

  if (raw.startsWith('---')) {
    const parsed = parseFrontmatter(raw);
    metaTitle =
      typeof parsed.data.title === 'string'
        ? parsed.data.title.trim()
        : undefined;
    metaDate =
      typeof parsed.data.date === 'string'
        ? String(parsed.data.date).trim().slice(0, 10)
        : undefined;
    body = parsed.content.replace(/^\n/, '');
  }

  const title =
    TITLE_OVERRIDES[date] ?? metaTitle ?? firstHeadingTitle(body) ?? date;
  const resolvedDate = metaDate ?? date;
  if (resolvedDate !== date) {
    throw new Error(
      `${name}: frontmatter date ${resolvedDate} does not match filename ${date}`,
    );
  }

  const description =
    DESCRIPTION_OVERRIDES[date] ?? descriptionFrom(body, title);
  const out = yamlBlock({ title, date, description }) + body.trimEnd() + '\n';
  const slug = date;
  fs.writeFileSync(path.join(TARGET, `${slug}.md`), out, 'utf8');
  return slug;
}

if (!fs.existsSync(SOURCE)) {
  console.error(`Source not found: ${SOURCE}`);
  process.exit(1);
}
fs.mkdirSync(TARGET, { recursive: true });

const slugs = fs
  .readdirSync(SOURCE)
  .filter((name) => /^\d{4}-\d{2}-\d{2}\.md$/.test(name))
  .sort()
  .map((name) => importFile(name))
  .filter(Boolean);

console.log(
  `Wrote ${slugs.length} posts to content/writing/: ${slugs.join(', ')}`,
);
