import { cache } from 'react';

import { loadAppearancesFromR2 } from '@/lib/r2-speaking.mjs';
import { writingFromR2 } from '@/lib/writing-storage.mjs';

export type AppearanceFormat =
  | 'Panel'
  | 'Arsenal Lab'
  | 'Tech session'
  | 'Roundtable'
  | 'Fireside chat';

export interface Appearance {
  title: string;
  format: AppearanceFormat;
  date: string;
  place: string;
  desc: string;
  link: string;
}

const appearances: Appearance[] = [];

const loadFromR2 = cache(
  async (): Promise<Appearance[]> =>
    (await loadAppearancesFromR2()) as Appearance[],
);

export async function getAppearances(): Promise<Appearance[]> {
  if (writingFromR2()) {
    return loadFromR2();
  }
  return [...appearances].sort((a, b) => b.date.localeCompare(a.date));
}
