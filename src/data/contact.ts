export type ContactId =
  | 'linkedin'
  | 'github'
  | 'x'
  | 'wellfound'
  | 'instagram'
  | 'facebook'
  | 'email';
interface ContactItem {
  id: ContactId;
  link: string;
  label: string;
  icon: { viewBox: string; path: string };
}
// 只刊登本人已確認可公開的聯絡方式。
// X glyph: Font Awesome Free 7.3.1 (CC BY 4.0, https://fontawesome.com/license/free).
const data: ContactItem[] = [
  {
    id: 'github',
    link: 'https://github.com/tuopu-weidu',
    label: 'GitHub',
    // GitHub mark from Octicons (MIT).
    icon: {
      viewBox: '0 0 16 16',
      path: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z',
    },
  },
  {
    id: 'x',
    link: 'https://x.com/wnghoshui3',
    label: 'X',
    icon: {
      viewBox: '0 0 448 512',
      path: 'M357.2 48L427.8 48 273.6 224.2 455 464 313 464 201.7 318.6 74.5 464 3.8 464 168.7 275.5-5.2 48 140.4 48 240.9 180.9 357.2 48zM332.4 421.8l39.1 0-252.4-333.8-42 0 255.3 333.8z',
    },
  },
];
export const profiles = data.filter((item) => item.id !== 'email');
export default data;
