/**
 * Map an R2 object key under the writing prefix to `content/writing/` filename.
 * Returns null for keys that are not publishable posts.
 */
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