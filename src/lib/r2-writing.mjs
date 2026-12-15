/**
 * Cloudflare R2 helpers shared by the app (runtime) and optional pull scripts.
 */
import { S3Client } from '@aws-sdk/client-s3';

export function postFilenameForObjectKey(key, prefix) {
  if (!key.startsWith(prefix) || !key.endsWith('.md')) {
    return null;
  }
  const name = key.slice(prefix.length);
  if (!name || name.includes('/')) {
    return null;
  }
  if (!/^\d{4}-\d{2}-\d{2}\.md$/.test(name)) {
    return null;
  }
  return name;
}

export function objectKeyForSlug(slug, prefix) {
  return `${prefix}${slug}.md`;
}

export function slugForObjectKey(key, prefix) {
  const filename = postFilenameForObjectKey(key, prefix);
  return filename?.slice(0, -'.md'.length) ?? null;
}

export function r2Endpoint(accountId) {
  return `https://${accountId}.r2.cloudflarestorage.com`;
}

export function r2Configured(env = process.env) {
  return Boolean(
    env.R2_ACCOUNT_ID &&
      env.R2_ACCESS_KEY_ID &&
      env.R2_SECRET_ACCESS_KEY &&
      env.R2_BUCKET_NAME,
  );
}

/** R2 needs path-style URLs; virtual-hosted `{bucket}.endpoint` does not resolve. */
export function createR2S3Client(env = process.env) {
  return new S3Client({
    region: 'auto',
    endpoint: env.R2_ENDPOINT ?? r2Endpoint(env.R2_ACCOUNT_ID),
    forcePathStyle: true,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    },
  });
}