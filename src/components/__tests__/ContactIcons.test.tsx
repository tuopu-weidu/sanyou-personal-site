import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/data/contact', () => {
  const profiles = [
    {
      id: 'github',
      label: 'GitHub',
      link: 'https://example.com/profile',
      icon: { viewBox: '0 0 24 24', path: 'M0 0' },
    },
  ];
  return {
    profiles,
    default: [
      ...profiles,
      {
        id: 'email',
        label: '電子郵件',
        link: 'mailto:test@example.com',
        icon: { viewBox: '0 0 24 24', path: 'M0 0' },
      },
    ],
  };
});

import ContactIcons from '../Contact/ContactIcons';

describe('ContactIcons', () => {
  it('names icon-only links and includes email by default', () => {
    render(<ContactIcons />);
    expect(
      screen.getByRole('link', { name: 'GitHub（在新分頁開啟）' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '電子郵件' })).toHaveAttribute(
      'href',
      'mailto:test@example.com',
    );
  });

  it('names labelled links by their visible text and new-tab warning', () => {
    render(<ContactIcons includeEmail={false} labelled />);
    expect(
      screen.getByRole('link', { name: 'GitHub（在新分頁開啟）' }),
    ).not.toHaveAttribute('aria-label');
  });

  it('omits email when requested', () => {
    render(<ContactIcons includeEmail={false} />);
    expect(
      screen.queryByRole('link', { name: '電子郵件' }),
    ).not.toBeInTheDocument();
  });
});
