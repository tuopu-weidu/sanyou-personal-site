export interface Skill {
  title: string;
  competency: number;
  category: string[];
}
// 知識庫記錄的技術接觸方向。統一標為學習中，不推定熟練程度。
export const skills: Skill[] = [
  { title: 'HTML / CSS / JavaScript', competency: 1, category: ['Web 開發'] },
  { title: 'Next.js / Vue / Vite', competency: 1, category: ['Web 開發'] },
  {
    title: 'Node.js / Python / FastAPI',
    competency: 1,
    category: ['後端開發'],
  },
  {
    title: 'Godot / Unreal Engine / Blender',
    competency: 1,
    category: ['遊戲與 3D'],
  },
  {
    title: 'Git / GitHub / 部署 / DevOps',
    competency: 1,
    category: ['開發與部署'],
  },
  {
    title: 'AI Agent / MCP / 本地模型',
    competency: 1,
    category: ['AI 與自動化'],
  },
  { title: '知識庫 / AI 輔助開發', competency: 1, category: ['AI 與自動化'] },
];

// Display translations only. The JSON resume continues to publish the source.
export const SKILL_CATEGORIES_EN: Readonly<Record<string, string>> = {
  'Web 開發': 'Web development',
  後端開發: 'Backend development',
  '遊戲與 3D': 'Games and 3D',
  開發與部署: 'Development and deployment',
  'AI 與自動化': 'AI and automation',
};

export const SKILL_TITLES_EN: Readonly<Record<string, string>> = {
  'Git / GitHub / 部署 / DevOps': 'Git / GitHub / Deployment / DevOps',
  'AI Agent / MCP / 本地模型': 'AI agents / MCP / Local models',
  '知識庫 / AI 輔助開發': 'Knowledge bases / AI-assisted development',
};
