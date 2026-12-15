import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import courses from '@/data/resume/courses';
import degrees from '@/data/resume/degrees';
import work from '@/data/resume/work';
import { RESUME_JSON_PATH } from '@/lib/resumeJson';
import ResumePage from '../resume/page';

const language = vi.hoisted(() => ({ english: false }));

vi.mock('@/components/Template/Language', () => ({
  Localized: ({ en, children }: { en: ReactNode; children: ReactNode }) =>
    language.english ? en : children,
  useEnglish: () => language.english,
}));

beforeEach(() => {
  language.english = false;
});

// Identifying links must still mean something in a printed document.
describe('resume link data', () => {
  it('translates the learning resume and printed name while identifying the Chinese JSON download', () => {
    language.english = true;
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    const { container } = render(<ResumePage />);

    expect(
      screen.getByRole('heading', { name: /Learning resume Haoyang Wang/ }),
    ).toBeVisible();
    expect(
      screen.getByText(
        /I’m Haoyang Wang \(SanYou\), a high school student and software developer/,
      ),
    ).toBeVisible();
    expect(
      screen.getByRole('navigation', { name: 'Resume sections' }),
    ).toBeVisible();
    expect(
      screen.getByRole('link', { name: 'Learning interests' }),
    ).toHaveAttribute('href', '#learning');
    expect(
      screen.getByRole('heading', { name: 'Learning interests' }),
    ).toBeVisible();
    const json = screen.getByRole('link', {
      name: 'Resume in JSON format (Traditional Chinese)',
    });
    expect(json).toHaveTextContent('JSON (Chinese)');
    expect(json).toHaveAttribute('href', `..${RESUME_JSON_PATH}`);
    expect(json).toHaveAttribute('hreflang', 'zh-Hant');
    expect(container.querySelector('style')?.textContent).toContain(
      'content:"Haoyang Wang"',
    );
    expect(container.textContent).not.toMatch(/[\u3400-\u9fff]/);

    fireEvent.click(screen.getByRole('button', { name: 'Print / PDF' }));
    expect(print).toHaveBeenCalledOnce();
    print.mockRestore();
  });

  it('gives every company, school and course a lasting absolute URL', () => {
    for (const link of [
      ...work.map((job) => job.url),
      ...degrees.map((degree) => degree.link),
      ...courses.map((course) => course.link),
    ]) {
      const url = new URL(link);
      expect(['http:', 'https:']).toContain(url.protocol);
      expect(url.hostname).not.toBe('');
      expect(link.toLowerCase()).not.toContain('jsessionid');
    }
  });

  it('includes the confirmed email in the printable learning profile alongside the JSON export', () => {
    render(<ResumePage />);

    expect(screen.getByRole('button', { name: /列印/ })).toBeVisible();
    expect(screen.getByRole('link', { name: 'JSON 格式履歷' })).toHaveAttribute(
      'href',
      `..${RESUME_JSON_PATH}`,
    );
    expect(
      screen.getByRole('link', {
        name: 'dannie.nex@hotmail.com',
        hidden: true,
      }),
    ).toHaveAttribute('href', 'mailto:dannie.nex@hotmail.com');
    expect(screen.getByRole('heading', { name: '學習方向' })).toBeVisible();
  });
});
