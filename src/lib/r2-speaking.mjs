import { GetObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';

import { parseFrontmatter } from './frontmatter.mjs';
import {
  createR2S3Client,
  markdownBasenameForObjectKey,
  writingPrefixVariants,
} from './r2-writing.mjs';
import { validateSpeakingFrontmatterData } from './speaking-frontmatter.mjs';

function prefix() {
  const raw = process.env.R2_SPEAKING_PREFIX ?? 'Speaking/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

function client() {
  return createR2S3Client();
}

async function bodyToString(body) {
  if (typeof body === 'string') return body;
  if (body instanceof Uint8Array) return Buffer.from(body).toString('utf8');
  const chunks = [];
  for await (const chunk of body) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

function parseAppearance(key, raw) {
  const source = `r2://${process.env.R2_BUCKET_NAME}/${key}`;
  const { data } = parseFrontmatter(raw);
  return validateSpeakingFrontmatterData(data, source);
}

async function listObjectKeys() {
  const keys = new Set();
  const s3 = client();
  const currentPrefix = prefix();

  for (const listPrefix of writingPrefixVariants(currentPrefix)) {
    let token;
    do {
      const response = await s3.send(
        new ListObjectsV2Command({
          Bucket: process.env.R2_BUCKET_NAME,
          Prefix: listPrefix,
          ContinuationToken: token,
        }),
      );
      for (const item of response.Contents ?? []) {
        if (item.Key && markdownBasenameForObjectKey(item.Key, currentPrefix)) {
          keys.add(item.Key);
        }
      }
      token = response.IsTruncated ? response.NextContinuationToken : undefined;
    } while (token);
  }

  return [...keys];
}

async function fetchRaw(key) {
  const response = await client().send(
    new GetObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
    }),
  );
  return bodyToString(response.Body);
}

/** Public appearances under the Speaking prefix, sorted newest first. */
export async function loadAppearancesFromR2() {
  const keys = await listObjectKeys();
  const appearances = await Promise.all(
    keys.map(async (key) => parseAppearance(key, await fetchRaw(key))),
  );
  return appearances.sort((a, b) => b.date.localeCompare(a.date));
}
