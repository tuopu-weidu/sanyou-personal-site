/**
 * Next's route segment analyser accepts only a string literal for `dynamic`,
 * not a conditional or imported binding. Set it from WRITING_STORAGE at build time.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const mode =
  process.env.WRITING_STORAGE === 'r2' ? 'force-dynamic' : 'force-static';
const replacement = `export const dynamic = '${mode}';`;

const targets = [
  'app/page.tsx',
  'app/stats/page.tsx',
  'app/writing/[[...slug]]/page.tsx',
  'app/speaking/page.tsx',
  'app/feed.xml/route.ts',
  'app/llms.txt/route.ts',
  'app/sitemap.ts',
];

for (const relative of targets) {
  const file = path.join(root, relative);
  const text = fs.readFileSync(file, 'utf8');
  if (
    !text.includes("export const dynamic = 'force-static'") &&
    !text.includes("export const dynamic = 'force-dynamic'")
  ) {
    throw new Error(`${relative}: missing writing dynamic export to configure`);
  }
  fs.writeFileSync(
    file,
    text.replace(
      /export const dynamic = '(?:force-static|force-dynamic)';/,
      replacement,
    ),
  );
}
