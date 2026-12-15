import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { skills } from '@/data/resume/skills';
import { buildJsonResume } from '@/lib/resumeJson';

import Skills from '../../Resume/Skills';

const language = vi.hoisted(() => ({ english: false }));

vi.mock('@/components/Template/Language', () => ({
  Localized: ({ en, children }: { en: ReactNode; children: ReactNode }) =>
    language.english ? en : children,
}));

beforeEach(() => {
  language.english = false;
});

// Out of order, so a list that merely echoed its input could not pass for one
// that sorts.
const mockSkills = [
  { title: 'React', competency: 3, category: ['Web'] },
  { title: 'JavaScript', competency: 4, category: ['Lang', 'Web'] },
  { title: 'PyTorch', competency: 4, category: ['ML'] },
  { title: 'TypeScript', competency: 5, category: ['Lang', 'Web'] },
  { title: 'Python', competency: 5, category: ['Lang', 'ML'] },
];

/** Each group's heading, then its skills. The tier in a tag is visually hidden. */
function groupsIn(container: HTMLElement) {
  return [...container.querySelectorAll('.skill-group')].map((group) => ({
    name: group.querySelector('h3')?.textContent,
    skills: [...group.querySelectorAll('.skill-tag')].map(
      (tag) => tag.firstChild?.textContent,
    ),
  }));
}

describe('Skills', () => {
  it('translates every learning category, tag, and tier without changing the Chinese JSON export', () => {
    const chineseJson = buildJsonResume();
    language.english = true;
    const { container } = render(<Skills skills={skills} />);

    expect(
      screen.getByRole('heading', { name: 'Skills', level: 2 }),
    ).toBeVisible();
    expect(
      screen
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual([
      'AI and automation',
      'Web development',
      'Backend development',
      'Games and 3D',
      'Development and deployment',
    ]);
    expect(
      screen.getAllByRole('listitem').map((tag) => tag.textContent),
    ).toEqual([
      'AI agents / MCP / Local models, Still learning',
      'Knowledge bases / AI-assisted development, Still learning',
      'HTML / CSS / JavaScript, Still learning',
      'Next.js / Vue / Vite, Still learning',
      'Node.js / Python / FastAPI, Still learning',
      'Godot / Unreal Engine / Blender, Still learning',
      'Git / GitHub / Deployment / DevOps, Still learning',
    ]);
    expect(container.textContent).not.toMatch(/[\u3400-\u9fff]/);
    expect(buildJsonResume()).toEqual(chineseJson);
  });

  it('states the deeper tiers in English for assistive technology', () => {
    language.english = true;
    render(
      <Skills
        skills={mockSkills
          .filter(
            (skill) =>
              skill.category.length === 1 || skill.title === 'TypeScript',
          )
          .map((skill) => ({ ...skill, category: ['Web'] }))}
      />,
    );

    expect(
      screen.getAllByRole('listitem').map((tag) => tag.textContent),
    ).toEqual([
      'TypeScript, Deep knowledge',
      'PyTorch, Working knowledge',
      'React, Still learning',
    ]);
  });

  it('lists each skill under each of its categories, deepest first', () => {
    const { container } = render(<Skills skills={mockSkills} />);

    expect(groupsIn(container)).toEqual([
      { name: 'Lang', skills: ['Python', 'TypeScript', 'JavaScript'] },
      { name: 'ML', skills: ['Python', 'PyTorch'] },
      { name: 'Web', skills: ['TypeScript', 'JavaScript', 'React'] },
    ]);
  });

  it('states the tier of every tag as text', () => {
    const web = mockSkills
      .filter((skill) => skill.category.includes('Web'))
      .map((skill) => ({ ...skill, category: ['Web'] }));
    const { container } = render(<Skills skills={web} />);

    expect(
      [...container.querySelectorAll('.skill-tag')].map(
        (tag) => tag.textContent,
      ),
    ).toEqual([
      'TypeScript，深入掌握',
      'JavaScript，可實際運用',
      'React，持續學習中',
    ]);
  });

  // `/resume.json` publishes the same list, and the résumé must not disagree
  // with itself.
  it('lists the real data in the groups and order /resume.json publishes', () => {
    const { container } = render(<Skills skills={skills} />);

    expect(groupsIn(container)).toEqual(
      buildJsonResume().skills.map((group) => ({
        name: group.name,
        skills: group.keywords,
      })),
    );
  });
});
