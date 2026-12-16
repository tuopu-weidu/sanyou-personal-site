import profile from '@/data/profile.json';
import { DISPLAY_NAME_ZH } from '@/lib/utils';

export const ENGLISH_DISPLAY_NAME = profile.displayName.en;
export const ENGLISH_ROLE = 'High school student and software developer';

export interface Route {
  label: string;
  en: string;
  path: string;
  index?: boolean;
  primary?: boolean;
}

const routes: Route[] = [
  {
    index: true,
    label: DISPLAY_NAME_ZH,
    en: ENGLISH_DISPLAY_NAME,
    path: '/',
  },
  {
    label: '關於',
    en: 'About',
    path: '/about',
  },
  {
    label: '履歷',
    en: 'Résumé',
    path: '/resume',
  },
  {
    label: '專案',
    en: 'Projects',
    path: '/projects',
  },
  {
    label: '每日日誌',
    en: 'Daily log',
    path: '/writing',
  },
  {
    label: '分享',
    en: 'Speaking',
    path: '/speaking',
  },
  {
    label: '統計',
    en: 'Stats',
    path: '/stats',
    primary: false,
  },
  {
    label: '聯絡',
    en: 'Contact',
    path: '/contact',
  },
];

export function routeForPath(path: string): Route {
  const route = routes.find((entry) => entry.path === path);
  if (!route) {
    throw new Error(`Missing route ${path}`);
  }
  return route;
}

/** `/writing` nav entry; typed explicitly so page modules never see `undefined`. */
export const writingRoute: Route = routeForPath('/writing');

export default routes;
