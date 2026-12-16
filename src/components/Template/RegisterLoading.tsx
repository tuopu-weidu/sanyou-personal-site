import { Localized } from './Language';

/** Shown while a projects-style register loads from R2 or disk. */
export default function RegisterLoading() {
  return (
    <p className="page-prose" role="status">
      <Localized en="Loading entries…">載入中…</Localized>
    </p>
  );
}
