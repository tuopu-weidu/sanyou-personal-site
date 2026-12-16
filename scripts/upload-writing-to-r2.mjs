/**
 * Upload dated posts from `content/writing/` to Cloudflare R2 (optional mirror).
 * Object keys: `{R2_PREFIX}{YYYY-MM-DD}.md` (default `Writing/`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { PutObjectCommand } from '@aws-sdk/client-s3';

import { listPostFiles } from '../src/lib/post-files.mjs';
import {
  createR2S3Client,
  objectKeyForSlug,
  r2Configured,
} from '../src/lib/r2-writing.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'content/writing');
const rawPrefix = process.env.R2_PREFIX ?? 'Writing/';
const prefix = rawPrefix.endsWith('/') ? rawPrefix : `${rawPrefix}/`;

if (!r2Configured()) {
  console.error(
    'R2 upload skipped (set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME).',
  );
  process.exit(1);
}

const s3 = createR2S3Client();

const files = listPostFiles(sourceDir);
let uploaded = 0;

for (const file of files) {
  const body = fs.readFileSync(file.path);
  const key = objectKeyForSlug(file.slug, prefix);
  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: 'text/markdown; charset=utf-8',
    }),
  );
  uploaded += 1;
  console.log(`Uploaded ${key}`);
}

console.log(
  `Uploaded ${uploaded} post(s) to R2 bucket ${process.env.R2_BUCKET_NAME} under ${prefix}`,
);
