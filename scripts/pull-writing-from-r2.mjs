/**
 * Before `next build`, download dated posts from Cloudflare R2 into
 * `content/writing/`. Skips when R2 env vars are unset (local/git CI).
 *
 * Objects: `{R2_PREFIX}{YYYY-MM-DD}.md` (default prefix `posts/`).
 *
 * Vercel env: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
 * R2_BUCKET_NAME, optional R2_PREFIX.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ListObjectsV2Command,
  GetObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

import {
  postFilenameForObjectKey,
  r2Configured,
  r2Endpoint,
} from './lib/r2-writing.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const targetDir = path.join(root, 'content/writing');
const prefix = process.env.R2_PREFIX ?? 'posts/';

async function bodyToString(body) {
  if (typeof body === 'string') return body;
  if (body instanceof Uint8Array) return Buffer.from(body).toString('utf8');
  const chunks = [];
  for await (const chunk of body) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  if (!r2Configured()) {
    console.log(
      'R2 writing pull skipped (set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME to enable).',
    );
    return;
  }

  const client = new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT ?? r2Endpoint(process.env.R2_ACCOUNT_ID),
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
  });

  fs.mkdirSync(targetDir, { recursive: true });

  const keys = [];
  let token;
  do {
    const response = await client.send(
      new ListObjectsV2Command({
        Bucket: process.env.R2_BUCKET_NAME,
        Prefix: prefix,
        ContinuationToken: token,
      }),
    );
    for (const item of response.Contents ?? []) {
      if (item.Key) keys.push(item.Key);
    }
    token = response.IsTruncated ? response.NextContinuationToken : undefined;
  } while (token);

  let pulled = 0;
  for (const key of keys) {
    const filename = postFilenameForObjectKey(key, prefix);
    if (!filename) continue;

    const object = await client.send(
      new GetObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
      }),
    );
    const text = await bodyToString(object.Body);
    fs.writeFileSync(path.join(targetDir, filename), text, 'utf8');
    pulled += 1;
  }

  console.log(
    `Pulled ${pulled} post(s) from R2 bucket ${process.env.R2_BUCKET_NAME} (${prefix}) into content/writing/.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});