/**
 * Cloudflare R2 helpers shared by the app (runtime) and optional pull scripts.
 */
import { S3Client } from '@aws-sdk/client-s3';

function normalizePrefix(prefix) {
  if (!prefix) return '';
  return prefix.endsWith('/') ? prefix : `${prefix}/`;
}

/** Escape a string for use inside a RegExp. */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Accept `Writing/2026-12-16.md` or nested keys such as `Writing/2026/2026-12-16.md`.
 */
export function postFilenameForObjectKey(key, prefix) {
  const normalized = normalizePrefix(prefix);
  const dateMatch = /(\d{4}-\d{2}-\d{2})\.md$/i.exec(key);
  if (!dateMatch) {
    return null;
  }

  if (normalized) {
    const underPrefix = new RegExp(`^${escapeRegex(normalized)}`, 'i');
    if (!underPrefix.test(key)) {
      return null;
    }
  } else if (key.includes('/')) {
    return null;
  }

  return `${dateMatch[1]}.md`;
}

/**
 * Any `.md` object under `prefix` (nested paths allowed). Returns the basename.
 */
export function markdownBasenameForObjectKey(key, prefix) {
  const normalized = normalizePrefix(prefix);
  if (!/\.md$/i.test(key)) {
    return null;
  }
  if (normalized) {
    const underPrefix = new RegExp(`^${escapeRegex(normalized)}`, 'i');
    if (!underPrefix.test(key)) {
      return null;
    }
  } else if (key.includes('/')) {
    return null;
  }
  const basename = key.split('/').pop();
  return basename && /\.md$/i.test(basename) ? basename : null;
}

/** Prefix strings to try when listing; R2 object prefixes are case-sensitive. */
export function writingPrefixVariants(prefix) {
  const normalized = normalizePrefix(prefix);
  if (!normalized) return [''];
  const swapped =
    normalized[0] === normalized[0].toUpperCase()
      ? normalized[0].toLowerCase() + normalized.slice(1)
      : normalized[0].toUpperCase() + normalized.slice(1);
  return [...new Set([normalized, swapped])];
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
