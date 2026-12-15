import {
  GetObjectCommand,
  ListObjectsV2Command,
  S3Client,
} from '@aws-sdk/client-s3';

import { parseFrontmatter } from './frontmatter.mjs';
import { validatePostFrontmatterData } from './post-frontmatter.mjs';
import { publishedMarkdown } from './published-markdown.mjs';
import {
  objectKeyForSlug,
  postFilenameForObjectKey,
  r2Endpoint,
  slugForObjectKey,
} from './r2-writing.mjs';

function prefix() {
  return process.env.R2_PREFIX ?? 'posts/';
}

function client() {
  return new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT ?? r2Endpoint(process.env.R2_ACCOUNT_ID),
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
  });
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
  const frontmatter = validatePostFrontmatterData(data, source);
  return {
    ...frontmatter,
    slug,
    content: publishedMarkdown(content),
  };
}

async function listObjectKeys() {
  const keys = [];
  let token;
  const s3 = client();
  do {
    const response = await s3.send(
      new ListObjectsV2Command({
        Bucket: process.env.R2_BUCKET_NAME,
        Prefix: prefix(),
        ContinuationToken: token,
      }),
    );
    for (const item of response.Contents ?? []) {
      if (item.Key && postFilenameForObjectKey(item.Key, prefix())) {
        keys.push(item.Key);
      }
    }
    token = response.IsTruncated ? response.NextContinuationToken : undefined;
  } while (token);
  return keys;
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
      const raw = await fetchRaw(key);
      return parsePost(slug, `r2://${process.env.R2_BUCKET_NAME}/${key}`, raw);
    }),
  );
  return posts
    .filter(Boolean)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/** One post by slug, or null when the object is missing. */
export async function loadPostFromR2(slug) {
  const key = objectKeyForSlug(slug, prefix());
  try {
    const raw = await fetchRaw(key);
    return parsePost(slug, `r2://${process.env.R2_BUCKET_NAME}/${key}`, raw);
  } catch (error) {
    if (error?.name === 'NoSuchKey' || error?.$metadata?.httpStatusCode === 404) {
      return null;
    }
    throw error;
  }
}