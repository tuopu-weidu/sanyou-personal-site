import { r2Configured } from './r2-writing.mjs';

/** Daily log bodies are read from R2 at request time, not from the repo or build output. */
export function writingFromR2(env = process.env) {
  return env.WRITING_STORAGE === 'r2' && r2Configured(env);
}
