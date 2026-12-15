export interface Project {
  title: string;
  subtitle?: string;
  en?: {
    title: string;
    subtitle?: string;
    desc: string;
  };
  link?: string;
  sourceWork?: string;
  sourceRepository?: string;
  image?: string;
  date?: string;
  endDate?: string;
  ongoing?: boolean;
  desc: string;
  tech?: string[];
  status: 'shipped' | 'archive' | 'exploring';
}
// 來源為本人知識庫。日期、公開連結與發布狀態未確認時省略。
const data: Project[] = [
  {
    title: '《加拿大模擬器》',
    en: {
      title: 'Canada Simulator',
      subtitle: 'A game I’m making for myself',
      desc: 'I couldn’t find a game with the Canadian setting I wanted to play, so I started making one for myself. I’m building it for my own enjoyment.',
    },
    subtitle: '做給自己玩的遊戲',
    desc: '市面上沒有我想玩的加拿大題材遊戲，所以我決定自己做一個。這是我做給自己玩的遊戲，主要是滿足自己的興趣。',
    status: 'exploring',
  },
  {
    title: 'TypeSub',
    en: {
      title: 'TypeSub',
      subtitle: 'Cross-platform software project',
      desc: 'This project explores building the same software for Windows and Linux.',
    },
    subtitle: '跨平台軟體專案',
    desc: '這個專案探索如何在 Windows 和 Linux 上建置同一套軟體。',
    link: 'https://github.com/CoreNym/TypeSub',
    status: 'exploring',
  },
  {
    title: 'CoreNym Digest CLI',
    en: {
      title: 'CoreNym Digest CLI',
      subtitle: 'Local knowledge base tool · Planning stage',
      desc: 'I want to review a day, week, month, or year of notes with a single command. The tool would summarize material across directories and file formats, with references to the original sources.',
    },
    subtitle: '本地知識庫工具 · 規劃階段',
    desc: '我想用一條指令回顧一天、一週、一個月或一年的筆記。工具會從不同目錄與檔案格式中整理摘要，並附上原始資料的出處。',
    link: 'https://github.com/CoreNym/CoreNym-Digest-CLI',
    status: 'exploring',
  },
];
export default data;
export const shipped = data.filter((project) => project.status === 'shipped');
export const archive = data.filter((project) => project.status === 'archive');
export const exploring = data.filter(
  (project) => project.status === 'exploring',
);
