import { GetObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';

import { parseFrontmatter } from './frontmatter.mjs';
import {
  prepareR2PostFrontmatter,
  validatePostFrontmatterData,
} from './post-frontmatter.mjs';
import { publishedMarkdown } from './published-markdown.mjs';
import {
  createR2S3Client,
  objectKeyForSlug,
  postFilenameForObjectKey,
  slugForObjectKey,
  writingPrefixVariants,
} from './r2-writing.mjs';

function prefix() {
  const raw = process.env.R2_PREFIX ?? 'Writing/';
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

function parsePost(slug, source, raw) {
  const { data, content } = parseFrontmatter(raw);
  const frontmatter = validatePostFrontmatterData(
    prepareR2PostFrontmatter(data),
    source,
  );
  return {
    ...frontmatter,
    slug,
    content: publishedMarkdown(content),
  };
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
        if (item.Key && postFilenameForObjectKey(item.Key, currentPrefix)) {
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

/** All dated posts under the prefix, parsed and sorted newest first. */
export async function loadPostsFromR2() {
  const keys = await listObjectKeys();
  const posts = await Promise.all(
    keys.map(async (key) => {
      const slug = slugForObjectKey(key, prefix());
      if (!slug) return null;
      try {
        const raw = await fetchRaw(key);
        return parsePost(
          slug,
          `r2://${process.env.R2_BUCKET_NAME}/${key}`,
          raw,
        );
      } catch (error) {
        console.error(`Skipping R2 post ${key}:`, error);
        return null;
      }
    }),
  );
  return posts
    .filter(Boolean)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/** One post by slug, or null when the object is missing. */
export async function loadPostFromR2(slug) {
  const currentPrefix = prefix();
  const keys = await listObjectKeys();
  const fromList = keys.find(
    (key) => slugForObjectKey(key, currentPrefix) === slug,
  );

  const keysToTry = fromList
    ? [fromList]
    : writingPrefixVariants(currentPrefix).map((variant) =>
        objectKeyForSlug(slug, variant),
      );

  for (const key of keysToTry) {
    try {
      const raw = await fetchRaw(key);
      return parsePost(slug, `r2://${process.env.R2_BUCKET_NAME}/${key}`, raw);
    } catch (error) {
      if (
        error?.name === 'NoSuchKey' ||
        error?.$metadata?.httpStatusCode === 404
      ) {
        continue;
      }
      console.error(`Skipping R2 post ${key}:`, error);
      return null;
    }
  }
  return null;
}
