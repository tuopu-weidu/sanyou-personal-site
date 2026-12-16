/**
 * Print dated post keys in R2 and which ones the site would publish.
 * Usage: copy Vercel R2 env into `.env.local`, then `npm run writing:list`.
 */
import { ListObjectsV2Command } from '@aws-sdk/client-s3';

import {
  createR2S3Client,
  postFilenameForObjectKey,
  r2Configured,
  writingPrefixVariants,
} from '../src/lib/r2-writing.mjs';

const rawPrefix = process.env.R2_PREFIX ?? 'Writing/';
const prefix = rawPrefix.endsWith('/') ? rawPrefix : `${rawPrefix}/`;

if (!r2Configured()) {
  console.error(
    'Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME.',
  );
  process.exit(1);
}

const client = createR2S3Client();
const allKeys = [];

for (const listPrefix of writingPrefixVariants(prefix)) {
  let token;
  do {
    const response = await client.send(
      new ListObjectsV2Command({
        Bucket: process.env.R2_BUCKET_NAME,
        Prefix: listPrefix,
        ContinuationToken: token,
      }),
    );
    for (const item of response.Contents ?? []) {
      if (item.Key) allKeys.push(item.Key);
    }
    token = response.IsTruncated ? response.NextContinuationToken : undefined;
  } while (token);
}

const publishable = allKeys.filter((key) =>
  postFilenameForObjectKey(key, prefix),
);
const skipped = allKeys.filter((key) => !postFilenameForObjectKey(key, prefix));

console.log(`Bucket: ${process.env.R2_BUCKET_NAME}`);
console.log(`R2_PREFIX for publish check: ${prefix || '(bucket root)'}`);
console.log(`\nAll objects under prefix variant(s): ${allKeys.length}`);
for (const key of allKeys.sort()) {
  console.log(`  ${key}`);
}

console.log(`\nPublishable (YYYY-MM-DD.md): ${publishable.length}`);
for (const key of publishable.sort()) {
  console.log(`  ✓ ${key}`);
}

if (skipped.length) {
  console.log(`\nSkipped (wrong name or path): ${skipped.length}`);
  for (const key of skipped.sort()) {
    console.log(`  ✗ ${key}`);
  }
}
